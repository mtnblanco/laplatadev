/* La Plata Dev · bolsa de trabajo (/laburo y /laburo/publicar) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Nav: igual que en la portada ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const burger = $(".nav__burger"), menu = $("#mobileMenu");
  const setMenu = (open, returnFocus = true) => {
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    $$("main, footer").forEach((el) => (el.inert = open));
    if (open) $("a", menu).focus();
    else if (returnFocus) burger.focus();
  };
  burger.addEventListener("click", () => setMenu(menu.hidden));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false, false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });
  matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches && !menu.hidden) setMenu(false, false); });

  /* ---------- /laburo: lista de búsquedas ---------- */
  const list = $("#jobs");
  if (list) {
    const DIA = 864e5;
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const desde = (j) => new Date(j.publicada + "T00:00:00");
    // se muestra desde el día en que se publicó y durante los días elegidos
    const abiertas = (window.LPT_LABURO || [])
      .filter((j) => j.empresa && j.puesto && j.publicada && !isNaN(desde(j)) && (/^https?:\/\//.test(j.postular) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(j.postular)))
      .filter((j) => hoy - desde(j) >= 0 && hoy - desde(j) < (Number(j.dias) || 30) * DIA)
      .sort((a, b) => desde(b) - desde(a));

    const link = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "mailto:" + v : v);
    const externo = (v) => /^https?:/.test(v);
    const item = (j) => {
      const empresa = j.sitio && externo(j.sitio) ? `<a href="${esc(j.sitio)}" target="_blank" rel="noopener">${esc(j.empresa)}</a>` : esc(j.empresa);
      const lugar = j.modalidad + (j.zona && j.modalidad !== "Remoto" ? " · " + j.zona : "");
      const href = link(j.postular);
      return `<article class="job" data-modalidad="${esc(j.modalidad)}">
        <div>
          <h3>${esc(j.puesto)}</h3>
          <p class="job__meta">${empresa}${j.salario ? ` · <span>${esc(j.salario)}</span>` : ""}</p>
          ${j.descripcion ? `<p class="job__desc">${esc(j.descripcion)}</p>` : ""}
        </div>
        <div class="pills"><span class="pill">${esc(lugar)}</span><span class="pill pill--b">${esc(j.seniority)}</span></div>
        <a class="job__go" href="${esc(href)}"${externo(href) ? ' target="_blank" rel="noopener"' : ""}>Postularme <span aria-hidden="true">→</span><span class="sr-only"> a ${esc(j.puesto)} en ${esc(j.empresa)}</span></a>
      </article>`;
    };

    const count = $("#jobsCount");
    const pintar = (js) => {
      list.innerHTML = js.length
        ? js.map(item).join("")
        : `<div class="empty"><h3>Por ahora no hay búsquedas abiertas</h3><p>Cuando una empresa publique una, aparece acá.</p></div>`;
    };
    count.textContent = abiertas.length === 1 ? "1 búsqueda abierta" : `${abiertas.length} búsquedas abiertas`;
    count.hidden = !abiertas.length;
    pintar(abiertas);

    // con más de 10 búsquedas aparece el filtro por modalidad
    const filtros = $("#jobsFilter");
    if (abiertas.length > 10) {
      const ms = ["Remoto", "Híbrido", "Presencial"].filter((m) => abiertas.some((j) => j.modalidad === m));
      filtros.innerHTML = ["Todas", ...ms].map((m, i) => `<button type="button" class="chip" aria-pressed="${i === 0}">${m}</button>`).join("");
      filtros.hidden = false;
      filtros.addEventListener("click", (e) => {
        const b = e.target.closest(".chip"); if (!b) return;
        $$(".chip", filtros).forEach((c) => c.setAttribute("aria-pressed", c === b));
        const m = b.textContent;
        const js = m === "Todas" ? abiertas : abiertas.filter((j) => j.modalidad === m);
        pintar(js);
        count.textContent = js.length === 1 ? "1 búsqueda abierta" : `${js.length} búsquedas abiertas`;
      });
    }
  }

  /* ---------- /laburo/publicar: formulario ---------- */
  const form = $("#jobForm");
  if (form) {
    const desc = form.elements.descripcion, cuenta = $("#descCount");
    const contar = () => (cuenta.textContent = `${desc.value.length} / 500`);
    desc.addEventListener("input", contar); contar();

    const MENSAJES = {
      empresa: "Falta el nombre de la empresa.",
      sitio: "Tiene que ser un link que empiece con https://",
      puesto: "Falta el puesto.",
      seniority: "Elegí el seniority.",
      modalidad: "Elegí la modalidad.",
      postulacion: "Falta cómo postularse.",
      mail: "Revisá el mail.",
      confirma: "Confirmá que la búsqueda es real y está abierta.",
    };
    const errorEl = (name) => $(`#err-${name}`);
    const marcar = (name, msg) => {
      const el = form.elements[name], err = errorEl(name);
      if (!el || !err) return;
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      err.textContent = msg || "";
      err.hidden = !msg;
    };
    const validarCampo = (el) => {
      if (!el.name || !MENSAJES[el.name]) return true;
      let msg = el.checkValidity() ? "" : MENSAJES[el.name];
      // cómo postularse: un link o un mail
      if (!msg && el.name === "postulacion" && !/^https?:\/\/\S+\.\S+/.test(el.value.trim()) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim())) msg = "Tiene que ser un link (https://…) o un mail.";
      marcar(el.name, msg);
      return !msg;
    };
    // se valida al salir del campo y, si ya tenía error, mientras se corrige
    form.addEventListener("focusout", (e) => { if (e.target.value || e.target.type === "checkbox") validarCampo(e.target); });
    form.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid") === "true") validarCampo(e.target); });
    form.addEventListener("change", (e) => { if (e.target.type === "checkbox" || e.target.tagName === "SELECT") validarCampo(e.target); });

    const estado = $("#formStatus"), btn = $("button[type=submit]", form);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      estado.hidden = true;
      const malos = [...form.elements].filter((el) => !validarCampo(el));
      if (malos.length) { malos[0].focus(); return; }

      const f = form.elements;
      const datos = {
        empresa: f.empresa.value, sitio: f.sitio.value, puesto: f.puesto.value,
        seniority: f.seniority.value, modalidad: f.modalidad.value, zona: f.zona.value,
        salario: f.salario.value, descripcion: f.descripcion.value, postulacion: f.postulacion.value,
        plazo: Number(f.plazo.value), mail: f.mail.value, confirma: f.confirma.checked, web: f.web.value,
        ms: Math.round(performance.now()),   // tiempo desde que se abrió la página
      };
      btn.disabled = true; btn.firstChild.textContent = "Enviando… ";
      try {
        const r = await fetch("/api/laburo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.ok) {
          $("#pub").hidden = true;
          const ok = $("#ok"); ok.hidden = false;
          scrollTo(0, 0);
          $("h1", ok).focus();
          return;
        }
        if (j.errores) {
          Object.entries(j.errores).forEach(([k, v]) => marcar(k, v));
          const primero = Object.keys(j.errores)[0];
          if (f[primero]) f[primero].focus();
        } else {
          estado.textContent = j.error || "No se pudo enviar. Probá de nuevo en un rato.";
          estado.hidden = false;
        }
      } catch {
        estado.textContent = "No se pudo enviar. Revisá tu conexión y probá de nuevo.";
        estado.hidden = false;
      } finally {
        btn.disabled = false; btn.firstChild.textContent = "Enviar para revisión ";
      }
    });
  }
})();
