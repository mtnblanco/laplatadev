/* =========================================================
   BOLSA DE TRABAJO · La Plata Dev
   Búsquedas aprobadas en #moderación-laburo. Se cargan a mano, una por objeto.
   Cada una se muestra desde "publicada" durante "dias" (7, 15, 30 o 60) y después
   se oculta sola. Para volver a publicarla, se actualiza "publicada".

   {
     empresa: "Nombre",                       // obligatorio
     sitio: "https://…",                      // opcional
     puesto: "Desarrollador/a frontend",      // obligatorio
     seniority: "Semi senior",                // Pasantía, Trainee, Junior, Semi senior o Senior
     modalidad: "Híbrido",                    // Remoto, Híbrido o Presencial
     zona: "La Plata",                        // opcional
     salario: "ARS … a …",                    // opcional
     descripcion: "…",                        // opcional, hasta 500 caracteres
     postular: "https://… o mail@…",          // obligatorio
     publicada: "AAAA-MM-DD",                 // día en que se aprobó
     dias: 30,
   },
   ========================================================= */
window.LPT_LABURO = [];
