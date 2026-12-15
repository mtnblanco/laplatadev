/* Bolsa de trabajo: recibe el formulario de /laburo/publicar y lo manda al canal
   privado #moderación-laburo de Discord para revisarlo antes de publicarlo.
   La URL del webhook vive solo en la variable DISCORD_WEBHOOK_LABURO de Vercel.

   Protección contra bots y abuso, en este orden:
   1. BotID de Vercel (invisible, sin captcha).
   2. Origen: solo se aceptan envíos hechos desde el mismo sitio.
   3. Campo trampa y tiempo mínimo: un bot completa campos ocultos o manda en menos de 3 s.
   4. Límite por IP: 5 envíos cada 10 minutos (en memoria; el tope duro va en el Firewall de Vercel).
   Además nada se publica solo: todo pasa por moderación. */
import { checkBotId } from "botid/server";

const SENIORITY = ["Pasantía", "Trainee", "Junior", "Semi senior", "Senior"];
const MODALIDAD = ["Remoto", "Híbrido", "Presencial"];
const PLAZOS = [7, 15, 30, 60];
const MAX = { empresa: 100, sitio: 200, puesto: 100, zona: 100, salario: 100, descripcion: 500, postulacion: 200, mail: 200 };
const TIEMPO_MINIMO = 3000;

const VENTANA = 10 * 60 * 1000, TOPE = 5;
const envios = new Map();
const limitado = (ip) => {
  const ahora = Date.now();
  const lista = (envios.get(ip) || []).filter((t) => ahora - t < VENTANA);
  lista.push(ahora);
  envios.set(ip, lista);
  return lista.length > TOPE;
};

const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const texto = (v, max) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const mailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const urlOk = (v) => { try { return ["http:", "https:"].includes(new URL(v).protocol); } catch { return false; } };

// el navegador manda Origin en todo POST con fetch; tiene que ser el mismo host que recibe el pedido
function mismoOrigen(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}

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

export async function POST(request) {
  const webhook = process.env.DISCORD_WEBHOOK_LABURO;
  if (!webhook) return json({ ok: false, error: "El formulario todavía no está configurado." }, 500);

  const { isBot } = await checkBotId();
  if (isBot) return json({ ok: false, error: "No pudimos verificar el envío. Recargá la página y probá de nuevo." }, 403);

  if (!mismoOrigen(request)) return json({ ok: false, error: "Envío no permitido." }, 403);

  let b;
  try { b = await request.json(); } catch { return json({ ok: false, error: "Datos inválidos." }, 400); }
  if (!b || typeof b !== "object") return json({ ok: false, error: "Datos inválidos." }, 400);

  // campo trampa o enviado demasiado rápido: se responde como si nada, para no darle pistas al bot
  if (b.web || !(Number(b.ms) >= TIEMPO_MINIMO)) return json({ ok: true });

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (limitado(ip)) return json({ ok: false, error: "Mandaste varias búsquedas seguidas. Probá de nuevo en unos minutos." }, 429);

  const { d, errores } = validar(b);
  if (Object.keys(errores).length) return json({ ok: false, errores }, 400);

  try {
    const r = await fetch(webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(mensaje(d)) });
    if (!r.ok) throw new Error(`Discord respondió ${r.status}`);
  } catch (e) {
    console.error("laburo:", e.message);
    return json({ ok: false, error: "No se pudo enviar. Probá de nuevo en un rato." }, 502);
  }
  return json({ ok: true });
}
