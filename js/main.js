/* La Plata Dev · interacción (scroll nativo del navegador) */
(() => {
  const D = window.LPT;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isReal = (u) => u && u !== "#";
  const ext = (u) => (isReal(u) && /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : "");

  document.documentElement.classList.add("js");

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
  const PD = window.PLANO;
  const svg = $("#planSvg");
  if (PD && svg) {
    const [x0, y0, x1, y1] = PD.box;
    const pts = (a) => a.map((p) => p.join(",")).join(" ");
    const dPath = (a) => "M" + a.map((p) => p.join(",")).join("L");
    const W_ = { st: 17, av: 36, dg: 34 };
    let g = `<rect class="ground" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`;
    g += `<g class="open">${(PD.open || []).map((r) => `<polygon points="${pts(r)}"/>`).join("")}</g>`;
    g += `<g class="streets">${PD.streets.map((s) => `<path d="${dPath(s.p)}" stroke-width="${W_[s.k]}"/>`).join("")}</g>`;
    g += `<g class="parks">${PD.parks.map((p) => `<polygon class="park${p.m ? " park--moreno" : ""}" points="${pts(p.p)}"/>`).join("")}</g>`;
    svg.setAttribute("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.innerHTML = g;
  }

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

  /* ---------- Canales ---------- */
  const realCh = D.channels.filter((c) => isReal(D.links[c.key]));
  $("#canales").hidden = realCh.length < 2;
  $$('a[href="#canales"]').forEach((a) => (a.hidden = realCh.length < 2));
  $("#channels").innerHTML = realCh.map((c) => {
    const u = D.links[c.key];
    return `<a class="channel reveal ${c.main ? "channel--main" : ""}" href="${esc(u || "#")}"${ext(u)}>
      ${c.main ? '<span class="channel__tag">Canal principal</span>' : ""}
      <span class="channel__arrow" aria-hidden="true">↗</span>
      <span class="channel__name">${esc(c.name)}</span>
      <p>${esc(c.desc)}</p>
    </a>`;
  }).join("");

  /* ---------- Miembros: cinta infinita de izquierda a derecha ---------- */
  const members = (D.members || []).filter((m) => m.x).map((m) => ({ x: m.x.replace(/^@/, "") }));
  $("#miembros").hidden = !members.length;
  $$('a[href="#miembros"]').forEach((a) => (a.hidden = !members.length));
  if (members.length) {
    const item = (m, hide) => `<a class="member" href="https://x.com/${encodeURIComponent(m.x)}" target="_blank" rel="noopener"${hide ? ' tabindex="-1" aria-hidden="true"' : ""}>
      <span class="member__photo" data-ini="${esc(m.x[0].toUpperCase())}"><img src="assets/img/miembros/${encodeURIComponent(m.x)}.jpg" alt="" loading="lazy" onerror="this.remove()"></span>
      <span class="member__x">@${esc(m.x)}</span>
    </a>`;
    const list = members.map((m) => item(m)).join("");
    const copy = members.map((m) => item(m, true)).join("");
    $("#members").innerHTML = `<div class="marquee__track" style="--n:${members.length}">${list}${copy}</div>`;
  }

  /* ---------- Preguntas ---------- */
  $("#faq").innerHTML = D.faq.map(([q, a], i) => `<details class="reveal"${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");

  /* ---------- Nav ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const burger = $(".nav__burger"), menu = $("#mobileMenu");
  const setMenu = (open) => { burger.setAttribute("aria-expanded", open); menu.hidden = !open; document.body.style.overflow = open ? "hidden" : ""; };
  burger.addEventListener("click", () => setMenu(menu.hidden));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });

  const links = $$(".nav__links a");
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  links.forEach((a) => { const s = $(a.getAttribute("href")); if (s) io.observe(s); });

  /* ---------- Animaciones ---------- */
  if (reduce || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  document.fonts.ready.then(() => {
    // Hero
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".kicker", { y: 12, opacity: 0, duration: 0.8 })
      .from(".hero__title .line", { yPercent: 60, opacity: 0, duration: 1.1, stagger: 0.1 }, 0.05)
      .from(".hero__note", { opacity: 0, x: -10, duration: 0.8 }, 0.5)
      .from(".hero__lead, .hero__ctas, .hero__meta", { y: 16, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.4)
      .from(".plan", { y: 30, opacity: 0, duration: 1.1 }, 0.2)
      .from("#planSvg .streets, #planSvg .casco", { opacity: 0, duration: 1 }, 0.4)
      .from("#planSvg .diags path", { strokeDasharray: (i, el) => el.getTotalLength(), strokeDashoffset: (i, el) => el.getTotalLength(), duration: 1.3, ease: "power2.inOut" }, 0.7)
      .from("#planSvg .park, #planSvg .bosque", { opacity: 0, duration: 0.6, stagger: 0.01 }, 1.1)
      .from("#planSvg .lbl, #planSvg .ann, #planSvg .compass, #planSvg .scale", { opacity: 0, duration: 0.6, stagger: 0.02 }, 1.4);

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
