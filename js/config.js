/* =========================================================
   ELOHIM · CONFIGURACIÓN GENERAL
   ⚠️ Completa estos datos antes de publicar la web.
   ========================================================= */
const WHATSAPP_DISPLAY = "+593 93 976 6804"; // tu número tal como se ve escrito

window.ELOHIM_CONFIG = {
  brand: "ELOHIM",
  slogan: "Representa al Rey.",

  // WhatsApp con código de país, solo números (Ecuador = 593). Ej: "593987654321"
  whatsapp: "593939766804",
  whatsappDisplay: WHATSAPP_DISPLAY,

  email: "modacristiana2025@gmail.com",
  instagram: "_elohim_ec",
  instagramUrl: "https://www.instagram.com/_elohim_ec/",

  // Redes sociales (si dejas una vacía "", no se muestra)
  social: {
    instagram: "https://www.instagram.com/_elohim_ec/",
    tiktok:    "https://www.tiktok.com/@_elohim_ec",
    facebook:  "https://www.facebook.com/profile.php?id=61575254834690",
    youtube:   "https://www.youtube.com/channel/UCJAni2oiWHH9Dns8I7NuE1Q"
  },

  city: "Envíos a todo Ecuador 🇪🇨",
  // Barra superior de anuncios (déjala vacía "" para ocultarla)
  announcement: "🚚 ENVÍOS A TODO ECUADOR",

  // PRÓXIMO LANZAMIENTO (cuenta regresiva del inicio).
  // ⚠️ Fecha de ejemplo: cámbiala por la real. Formato: "AAAA-MM-DDTHH:MM:00-05:00" (hora de Ecuador).
  drop: { name: "Drop 002", date: "2027-01-17T19:00:00-05:00" },
  hours: "[días y horas de atención]",

  currency: "USD",
  // Texto que se muestra sobre el envío en el carrito
  shippingNote: "El costo de envío se confirma por WhatsApp (" + WHATSAPP_DISPLAY + ") antes de cerrar tu pedido.",

  /* ---------------------------------------------------------
     PEDIDOS (checkout)
     Cada pedido te llega por WhatsApp y por correo.
     --------------------------------------------------------- */
  // Correo donde recibes los pedidos (servicio gratuito FormSubmit.co).
  // La 1.ª vez llega un correo de activación a esta dirección: ábrelo y pulsa "Activate".
  orderEmail: "modacristiana2025@gmail.com",
  orderPrefix: "ELH", // los pedidos se numeran así: ELH-261103-4821

  // Formas de entrega. price: número en USD · null = "se confirma por WhatsApp" · 0 = gratis
  shipping: [
    { id: "domicilio", name: "Envío a domicilio", detail: "A todo Ecuador. [Empresa de envío y tiempo: ej. Servientrega, 2 a 4 días hábiles]", price: null },
    { id: "entrega",   name: "Entrega personal",  detail: "[Ciudad y punto de encuentro]", price: 0 }
  ],
  // Envío gratis desde este monto (null = no hay envío gratis)
  freeShippingFrom: null,

  // Formas de pago. enabled: true = se muestra · false = oculto
  payments: [
    { id: "transferencia", name: "Transferencia o depósito bancario", detail: "Al confirmar te mostramos los datos bancarios. Envíanos el comprobante por WhatsApp al " + WHATSAPP_DISPLAY + ".", enabled: true },
    { id: "tarjeta",       name: "Tarjeta de crédito o débito",       detail: "Te enviamos un link de pago seguro por WhatsApp desde el " + WHATSAPP_DISPLAY + ".", enabled: false },
    { id: "efectivo",      name: "Pago contra entrega",               detail: "Pagas en efectivo al recibir (solo entrega personal).", enabled: false }
  ],
  // ⚠️ Datos para transferencias (completa con los reales)
  bank: {
    banco: "[Banco]",
    tipo: "[Ahorros / Corriente]",
    numero: "[Número de cuenta]",
    titular: "[Nombre del titular]",
    cedula: "[Cédula o RUC]"
  },

  // Logo: cuando tengas el archivo, ponlo en assets/img/ y escribe la ruta aquí.
  // Ej: "assets/img/logo-blanco.svg". Si está vacío, se muestra el texto ELOHIM.
  logo: "assets/img/logo-blanco.png"
};
