/* La Plata Dev · interacción (scroll nativo del navegador) */
(() => {
  const D = window.LPT;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isReal = (u) => u && u !== "#";
  const ext = (u) => (isReal(u) && /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : "");


  /* ---------- Links ---------- */
  $$("[data-link]").forEach((a) => {
    const u = D.links[a.dataset.link];
    if (isReal(u)) { a.href = u; if (/^https?:/.test(u)) { a.target = "_blank"; a.rel = "noopener"; } }
    else a.hidden = true;
  });
  // columnas del pie que quedaron sin enlaces
  $$(".footer__grid > div").forEach((col) => { const ls = $$("a", col); if (ls.length && ls.every((l) => l.hidden)) col.hidden = true; });
  // llamado final: si ya hay un canal, el texto invita a entrar
  // Sin canal todavía: los botones "Sumate" no llevan a ningún lado, así que se ocultan.
  const hasChannel = isReal(D.links.discord) || isReal(D.links.whatsapp) || isReal(D.links.email);
  if (hasChannel) $("#finalLead").textContent = "Entrá, presentate y enterate de los encuentros.";
  else $$('a[href="#sumate"]').forEach((a) => (a.hidden = true));

  /* ---------- Plano de La Plata ----------
     Geometría real del casco urbano tomada de OpenStreetMap (js/plano-data.js).
     Norte arriba, coordenadas en metros desde Plaza Moreno. */
  const svg = $("#planSvg");
  // Los datos (unos 200 KB) se bajan y se dibujan solo si el plano se ve: en mobile está oculto por CSS.
  const wide = matchMedia("(min-width: 901px)");
  let loading = null;
  const loadPlano = () => loading || (loading = new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = svg.dataset.src; s.onload = ok; s.onerror = fail;
    document.head.appendChild(s);
  }));
  const drawPlan = async () => {
    if (!wide.matches || svg.childElementCount) return;
    try { await loadPlano(); } catch { return; }
    const PD = window.PLANO;
    if (!PD || svg.childElementCount) return;
    const [x0, y0, x1, y1] = PD.box;
    // Un <path> por tipo en vez de uno por calle: mismo dibujo, ~3.900 nodos menos.
    const sub = (a, close) => "M" + a.map((p) => p.join(",")).join("L") + (close ? "Z" : "");
    // Anillos todos en el mismo sentido: si se pisan, se suman en vez de abrir huecos.
    const ring = (a) => {
      let area = 0;
      for (let i = 0, n = a.length; i < n; i++) { const [xa, ya] = a[i], [xb, yb] = a[(i + 1) % n]; area += xa * yb - xb * ya; }
      return sub(area < 0 ? a.slice().reverse() : a, true);
    };
    const W_ = { st: 17, av: 36, dg: 34 };
    const streets = { st: [], av: [], dg: [] };
    PD.streets.forEach((s) => streets[s.k].push(sub(s.p)));
    const parks = PD.parks.filter((p) => !p.m).map((p) => ring(p.p)).join("");
    const moreno = PD.parks.filter((p) => p.m).map((p) => ring(p.p)).join("");
    let g = `<rect class="ground" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`;
    g += `<g class="open"><path d="${(PD.open || []).map(ring).join("")}"/></g>`;
    g += `<g class="streets">${Object.keys(streets).map((k) => `<path d="${streets[k].join("")}" stroke-width="${W_[k]}"/>`).join("")}</g>`;
    g += `<g class="parks"><path class="park" d="${parks}"/><path class="park park--moreno" d="${moreno}"/></g>`;
    svg.setAttribute("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.innerHTML = g;
    svg.classList.add("is-ready");
  };
  if (svg) { drawPlan(); wide.addEventListener("change", drawPlan); }

  /* ---------- Encuentros ---------- */
  const ICONS = {
    talk: '<path d="M4 5h16v10H9l-5 4V5z"/>',
    laptop: '<path d="M5 6h14v9H5zM2 18h20"/>',
    bolt: '<path d="M13 2 5 13h6l-1 9 8-11h-6l1-9z"/>',
    table: '<path d="M3 9h18M5 9v10M19 9v10M8 5h8v4H8z"/>',
  };
  $("#formats").innerHTML = D.formats.map((f) => `
    <article class="format reveal">
      <span class="format__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICONS[f.icon] || ""}</svg></span>
      <h3>${esc(f.name)}</h3>
      <p>${esc(f.desc)}</p>
    </article>`).join("");

  /* ---------- Miembros: cinta infinita de izquierda a derecha ---------- */
  const members = (D.members || []).filter((m) => m.x).map((m) => ({ x: m.x.replace(/^@/, "") }));
  $("#miembros").hidden = !members.length;
  $$('a[href="#miembros"]').forEach((a) => (a.hidden = !members.length));
  if (members.length) {
    const item = (m, hide) => `<a class="member" href="https://x.com/${encodeURIComponent(m.x)}" target="_blank" rel="noopener"${hide ? ' tabindex="-1" aria-hidden="true"' : ""}>
      <span class="member__photo" data-ini="${esc(m.x[0].toUpperCase())}"><img src="assets/img/miembros/${encodeURIComponent(m.x)}.webp" alt="" width="240" height="240" loading="lazy" decoding="async" onerror="this.remove()"></span>
      <span class="member__x">@${esc(m.x)}</span>
    </a>`;
    const list = members.map((m) => item(m)).join("");
    const copy = members.map((m) => item(m, true)).join("");
    // copia, tanda real y copia: la real arranca a la vista y siempre hay continuidad a los dos lados
    $("#members").innerHTML = `<div class="marquee__track" style="--n:${members.length}">${copy}${list}${copy}</div>`;
    if (!reduce) marquee($("#members"), members.length);
  }

  /* ---------- Preguntas ---------- */
  $("#faq").innerHTML = D.faq.map(([q, a], i) => `<details class="reveal"${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");

  /* ---------- Nav ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const burger = $(".nav__burger"), menu = $("#mobileMenu");
  const setMenu = (open, returnFocus = true) => {
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    // con el menú abierto, la página de atrás no recibe foco
    $$("main, footer").forEach((el) => (el.inert = open));
    if (open) $("a", menu).focus();
    else if (returnFocus) burger.focus();
  };
  burger.addEventListener("click", () => setMenu(menu.hidden));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false, false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });
  // si la ventana se agranda con el menú abierto, se cierra (en escritorio no hay botón para cerrarlo)
  matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches && !menu.hidden) setMenu(false, false); });

  const links = $$(".nav__links a");
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  links.forEach((a) => { const s = $(a.getAttribute("href")); if (s) io.observe(s); });

  /* ---------- Cinta: avanza sola y se puede arrastrar ----------
     Se mueve de izquierda a derecha. Con el mouse o el dedo se arrastra para ir
     más rápido (o para atrás); al soltar sigue con impulso y vuelve sola a su
     velocidad. El trackpad horizontal también la mueve. Con el mouse encima se
     frena para poder hacer clic, y fuera de pantalla no se anima. */
  function marquee(box, n) {
    const track = box.firstElementChild;
    $$("a, img", track).forEach((el) => el.setAttribute("draggable", "false"));
    let w = track.scrollWidth / 3;                 // ancho de una tanda
    const base = () => w / (n * 3.2);             // px/s, el mismo ritmo que antes
    let x = -w, v = base(), last = performance.now();
    let hover = false, focused = false, drag = null, visible = true, moved = 0;
    const wrap = () => { x = ((x % w) + w) % w - 2 * w; };   // siempre entre -2w y -w (se ve la tanda real)
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!drag && !focused) {
        const target = hover ? 0 : base();
        v += (target - v) * (1 - Math.exp(-dt * 2.5));   // el impulso se apaga suave
        x += v * dt; wrap();
      }
      track.style.transform = `translate3d(${x}px,0,0)`;
      if (visible) requestAnimationFrame(tick);
    };
    const start = () => { last = performance.now(); requestAnimationFrame(tick); };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) start(); }).observe(box);
    }
    addEventListener("resize", () => { w = track.scrollWidth / 3; wrap(); });

    box.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
    box.addEventListener("pointerleave", () => { hover = false; });
    // con teclado también se frena, para que el enlace con foco no se escape
    box.addEventListener("focusin", (e) => {
      focused = true; v = 0;
      const a = e.target.closest(".member");
      if (!a) return;
      // centra el perfil con foco (puede quedar fuera del rango de wrap: a la izquierda hay una copia)
      const left = a.getBoundingClientRect().left - track.getBoundingClientRect().left;
      x = box.clientWidth / 2 - left - a.offsetWidth / 2;
      track.style.transform = `translate3d(${x}px,0,0)`;
    });
    box.addEventListener("focusout", () => { focused = false; });
    box.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, t: performance.now() }; moved = 0; v = 0;
      box.classList.add("is-drag");
    });
    box.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, now = performance.now(), dt = Math.max(1, now - drag.t) / 1000;
      moved += Math.abs(dx);
      if (moved > 6 && !box.hasPointerCapture(e.pointerId)) box.setPointerCapture(e.pointerId);
      x += dx; wrap();
      v = v * 0.6 + (dx / dt) * 0.4;                 // velocidad del gesto, suavizada
      drag.x = e.clientX; drag.t = now;
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (performance.now() - drag.t > 120) v = 0;   // si frenó antes de soltar, no hay impulso
      v = Math.max(-2500, Math.min(2500, v));         // tope para que un gesto brusco no la dispare
      drag = null; box.classList.remove("is-drag");
    };
    box.addEventListener("pointerup", end);
    box.addEventListener("pointercancel", end);
    // si se arrastró, el soltar no abre el perfil
    box.addEventListener("click", (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    // trackpad o rueda horizontal
    box.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      x -= e.deltaX; wrap(); v = Math.max(-2500, Math.min(2500, -e.deltaX * 8));
    }, { passive: false });
    start();
  }

  /* ---------- Animaciones ----------
     La portada arranca oculta desde el <head> (clase .intro) y acá se revela sin volver a
     ocultarse. Si GSAP no está o se pidió menos movimiento, se muestra todo sin animar. */
  const root = document.documentElement;
  if (reduce || !window.gsap) { root.classList.remove("intro"); return; }
  root.classList.add("js");   // habilita el estado inicial de .reveal
  gsap.registerPlugin(ScrollTrigger, SplitText);

  // no esperar la fuente más de 300 ms para la entrada
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 300))]).then(() => {
    const show = { opacity: 1, x: 0, y: 0, yPercent: 0 };
    const tl = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: () => root.classList.remove("intro") });
    tl.fromTo(".kicker", { y: 12, opacity: 0 }, { ...show, duration: 0.8 })
      .fromTo(".hero__title .line", { yPercent: 60, opacity: 0 }, { ...show, duration: 1.1, stagger: 0.1 }, 0.05)
      .fromTo(".hero__note", { opacity: 0, x: -10 }, { ...show, duration: 0.8 }, 0.5)
      .fromTo(".hero__lead, .hero__ctas, .hero__meta", { y: 16, opacity: 0 }, { ...show, duration: 0.9, stagger: 0.08 }, 0.4)
      .from(".plan", { y: 30, opacity: 0, duration: 1.1 }, 0.2);

    // Títulos de sección, línea por línea
    $$("[data-split]").forEach((el) => {
      const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "split-line" });
      gsap.from(split.lines, {
        yPercent: 100, duration: 1, ease: "expo.out", stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
        onComplete: () => split.revert(),
      });
    });

    ScrollTrigger.batch(".reveal", {
      start: "top 90%", once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.07, overwrite: true }),
    });
  });
})();
