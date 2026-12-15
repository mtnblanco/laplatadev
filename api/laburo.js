/* Bolsa de trabajo: recibe el formulario de /laburo/publicar y lo manda al canal
   privado #moderación-laburo de Discord para revisarlo antes de publicarlo.
   La URL del webhook vive solo en la variable DISCORD_WEBHOOK_LABURO de Vercel. */

const SENIORITY = ["Pasantía", "Trainee", "Junior", "Semi senior", "Senior"];
const MODALIDAD = ["Remoto", "Híbrido", "Presencial"];
const PLAZOS = [7, 15, 30, 60];
const MAX = { empresa: 100, sitio: 200, puesto: 100, zona: 100, salario: 100, descripcion: 500, postulacion: 200, mail: 200 };

// Límite por IP, en memoria: alcanza para frenar envíos repetidos, no es un bloqueo duro.
const VENTANA = 10 * 60 * 1000, TOPE = 5;
const envios = new Map();
const limitado = (ip) => {
  const ahora = Date.now();
  const lista = (envios.get(ip) || []).filter((t) => ahora - t < VENTANA);
  lista.push(ahora);
  envios.set(ip, lista);
  return lista.length > TOPE;
};

const texto = (v, max) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const mailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const urlOk = (v) => { try { return ["http:", "https:"].includes(new URL(v).protocol); } catch { return false; } };

function validar(b) {
  const d = {};
  for (const k of Object.keys(MAX)) d[k] = texto(b[k], MAX[k]);
  if (typeof b.descripcion === "string") d.descripcion = b.descripcion.trim().slice(0, MAX.descripcion);
  d.seniority = SENIORITY.includes(b.seniority) ? b.seniority : "";
  d.modalidad = MODALIDAD.includes(b.modalidad) ? b.modalidad : "";
  d.plazo = PLAZOS.includes(Number(b.plazo)) ? Number(b.plazo) : 0;

  const errores = {};
  if (!d.empresa) errores.empresa = "Falta el nombre de la empresa.";
  if (d.sitio && !urlOk(d.sitio)) errores.sitio = "Tiene que ser un link que empiece con https://";
  if (!d.puesto) errores.puesto = "Falta el puesto.";
  if (!d.seniority) errores.seniority = "Elegí el seniority.";
  if (!d.modalidad) errores.modalidad = "Elegí la modalidad.";
  if (!d.postulacion) errores.postulacion = "Falta cómo postularse.";
  else if (!urlOk(d.postulacion) && !mailOk(d.postulacion)) errores.postulacion = "Tiene que ser un link (https://…) o un mail.";
  if (!d.plazo) errores.plazo = "Elegí cuánto tiempo queda publicada.";
  if (!mailOk(d.mail)) errores.mail = "Revisá el mail.";
  if (b.confirma !== true) errores.confirma = "Confirmá que la búsqueda es real y está abierta.";
  return { d, errores };
}

function mensaje(d) {
  const campo = (name, value, inline = true) => ({ name, value: value || "—", inline });
  return {
    username: "La Plata Dev",
    content: "**Nueva búsqueda para revisar**",
    allowed_mentions: { parse: [] },
    embeds: [{
      color: 0xc2462a,
      title: `${d.puesto} · ${d.empresa}`.slice(0, 256),
      fields: [
        campo("Empresa", d.empresa),
        campo("Puesto", d.puesto),
        campo("Seniority", d.seniority),
        campo("Modalidad", d.modalidad),
        campo("Zona", d.zona),
        campo("Rango salarial", d.salario),
        campo("Tiempo publicada", `${d.plazo} días`),
        campo("Sitio de la empresa", d.sitio, false),
        campo("Cómo postularse", d.postulacion, false),
        campo("Descripción", d.descripcion, false),
        campo("Mail de contacto (no se publica)", d.mail, false),
      ],
    }],
  };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ ok: false }); }

  const webhook = process.env.DISCORD_WEBHOOK_LABURO;
  if (!webhook) return res.status(500).json({ ok: false, error: "El formulario todavía no está configurado." });

  const b = req.body && typeof req.body === "object" ? req.body : {};
  // Campo trampa: las personas no lo ven; si viene completo, es un bot. Se responde como si nada.
  if (b.web) return res.status(200).json({ ok: true });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "local";
  if (limitado(ip)) return res.status(429).json({ ok: false, error: "Mandaste varias búsquedas seguidas. Probá de nuevo en unos minutos." });

  const { d, errores } = validar(b);
  if (Object.keys(errores).length) return res.status(400).json({ ok: false, errores });

  try {
    const r = await fetch(webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(mensaje(d)) });
    if (!r.ok) throw new Error(`Discord respondió ${r.status}`);
  } catch (e) {
    console.error("laburo:", e.message);
    return res.status(502).json({ ok: false, error: "No se pudo enviar. Probá de nuevo en un rato." });
  }
  return res.status(200).json({ ok: true });
};
