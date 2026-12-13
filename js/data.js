/* =========================================================
   CONTENIDO EDITABLE · La Plata Dev
   Todo lo marcado TODO es de ejemplo: reemplazar por datos reales.
   ========================================================= */
window.LPT = {
  links: {
    whatsapp: "#",   // TODO: https://chat.whatsapp.com/...
    discord: "https://discord.gg/JUj3E2jKgs",
    instagram: "#",  // TODO: https://instagram.com/...
    github: "#",     // TODO: https://github.com/...
    linkedin: "#",   // TODO
    luma: "#",       // TODO: https://luma.com/...
    email: "#",      // TODO: mailto:hola@...
  },

  // Encuentros: qué es cada uno. Sin frecuencias ni detalles que no estén decididos.
  formats: [
    { name: "Meetups", desc: "Charlas cortas de gente de la comunidad y tiempo para conocerse.", icon: "talk" },
    { name: "Talleres", desc: "Práctica guiada sobre un tema concreto, con la compu abierta.", icon: "laptop" },
    { name: "Hackatones", desc: "Equipos que arman un prototipo en poco tiempo y lo muestran al final.", icon: "bolt" },
    { name: "Cowork days", desc: "Un día de trabajo compartido para quienes trabajan remoto y extrañan tener compañeros.", icon: "table" },
  ],

  channels: [
    { key: "whatsapp", name: "WhatsApp", desc: "El grupo principal: avisos de encuentros, preguntas y búsquedas laborales.", main: true },
    { key: "discord", name: "Discord", desc: "Canales por tema y ayuda técnica." },
    { key: "instagram", name: "Instagram", desc: "Fotos de los encuentros." },
    { key: "github", name: "GitHub", desc: "El código de este sitio. Mandá tu PR." },
    { key: "linkedin", name: "LinkedIn", desc: "Novedades y oportunidades." },
  ],


  // Miembros: usuario de X. La foto se baja con tools/fetch_avatars.sh a assets/img/miembros/.
  members: [
    { x: "msbsblanco" },
    { x: "gmaronok" },
    { x: "bautid_22" },
    { x: "AgusPaturlanne" },
    { x: "nanull0x" },
    { x: "silvajnicolas" },
    { x: "candelac92" },
    { x: "Facundofuente7" },
    { x: "usiriczman" },
    { x: "KevBarrenia" },
    { x: "agustinmancini_" },
    { x: "Nicomlopez" },
    { x: "agustnmsnt" },
  ],

  faq: [
    ["¿Tengo que saber programar?", "No. Es para devs, diseñadores, estudiantes y curiosos. Se viene a aprender."],
    ["¿Cuánto cuesta?", "Nada. Los encuentros son gratuitos."],
    ["¿Cómo puedo ayudar?", "Organizando, diseñando o consiguiendo un espacio para los encuentros."],
  ],
};
