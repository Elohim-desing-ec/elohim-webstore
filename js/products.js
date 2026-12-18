/* =========================================================
   ELOHIM · CATÁLOGO DE PRODUCTOS
   ---------------------------------------------------------
   CÓMO EDITAR:
   1) BASES      → tipo de camiseta (tela, cuidados, tallas, guía de medidas).
                   Se escribe una vez y la usan todos los diseños.
   2) PRODUCTS   → cada diseño. Campos:
      - id:         texto único sin espacios (va en la URL)
      - name:       nombre que se ve
      - base:       NO se pone en camisetas: el tipo se reparte solo (ver ROTACIÓN abajo)
                    y el cliente elige Algodón / Regular / Oversize / Acid Wash en la ficha.
                    Solo se pone en otras prendas, ej: base: "gorra"
      - collection: reino | identidad | gracia | luz | fe
      - price:      déjalo en null: el precio sale del tipo de camiseta (BASES)
      - colors:     claves de COLORS
      - sizes:      tallas disponibles
      - sizesByColor (opcional): tallas distintas para un color
      - stock:      true = disponible · false = agotado
      - images:     foto por color: { negro: ["assets/img/productos/x.jpg"] }
                    Puedes poner 2 fotos: [frente, espalda]
   ========================================================= */
(function () {
  const COLORS = {
    negro:   { name: "Negro",        hex: "#1c1c1c", ink: "#f5f0e6" },
    blanco:  { name: "Blanco",       hex: "#fafaf7", ink: "#171717" },
    crema:   { name: "Crema",        hex: "#efe7d6", ink: "#171717" },
    beige:   { name: "Beige",        hex: "#b7a58a", ink: "#171717" },
    oliva:   { name: "Oliva",        hex: "#52634f", ink: "#f5f0e6" },
    gris:    { name: "Gris",         hex: "#a3a3a0", ink: "#171717" },
    azul:    { name: "Azul",         hex: "#123499", ink: "#dfe3f5" },
    hielo:   { name: "Blanco hielo", hex: "#dfe3f5", ink: "#00072d" },
    azulrey: { name: "Azul rey",     hex: "#1f45a6", ink: "#ffffff" },
    verde:   { name: "Verde",        hex: "#1f4d3d", ink: "#ffffff" },
    rojo:    { name: "Rojo",         hex: "#d8232a", ink: "#ffffff" }
  };

  const CATEGORIES = {
    oversize:   "Oversize",
    regular:    "Regular Fit",
    acidwash:   "Acid Wash",
    algodon:    "Algodón 100%",
    buzos:      "Buzos y hoodies",
    accesorios: "Accesorios"
  };

  /* Prendas de la lista de precios que aún no tienen fotos: salen como "Próximamente".
     Cuando tengas fotos, crea el producto normal y bórralo de aquí. */
  const SOON = [
    { name: "Buzo cuello redondo", cat: "buzos", price: 28, pricePersonal: 32 },
    { name: "Hoodie Oversize", cat: "buzos", price: 35, pricePersonal: 40 },
    { name: "Hoodie Premium 450 g", cat: "buzos", price: 55, pricePersonal: 62 },
    { name: "Taza", cat: "accesorios", price: 7.5, pricePersonal: 9.5 }
  ];

  /* ---------- Tipos de camiseta (datos de confección) ---------- */
  const CARE = [
    "Lavadora en ciclo delicado y agua fría",
    "No usar blanqueador",
    "No planchar sobre el estampado",
    "No retorcer",
    "Secar a la sombra"
  ];
  const BASES = {
    algodon: {
      name: "Camiseta Algodón 100%",
      short: "Algodón 100%",
      price: 15, pricePersonal: 18.5,
      category: "algodon",
      fit: "Corte clásico y cómodo",
      fabric: "Algodón 100%",
      details: ["Manga corta", "Cuello redondo", "Corte clásico y cómodo", "Estampado con tintas plastisol de alta fijación", "Hecho en Ecuador"],
      care: CARE,
      sizes: ["S", "M", "L", "XL"],
      guide: null, // ⚠️ falta la guía de tallas de esta camiseta
      guideNote: ""
    },
    oversize: {
      name: "Camiseta Oversize",
      short: "Oversize",
      price: 20, pricePersonal: 24,
      category: "oversize",
      fit: "Oversize (corte amplio y relajado)",
      fabric: "Algodón esmerilado de 195 g",
      details: ["Manga corta", "Cuello redondo", "Corte oversize", "Estampado con tintas plastisol de alta fijación", "Hecho en Ecuador"],
      care: CARE,
      sizes: ["S", "M", "L", "XL"],
      guide: { S: [71, 58], M: [73, 60], L: [75, 62], XL: [77, 64] },
      guideImg: "assets/img/guia-oversize.jpg",
      guideNote: ""
    },
    regular: {
      name: "Camiseta Regular Fit",
      short: "Regular Fit",
      price: 17, pricePersonal: 20.5,
      category: "regular",
      fit: "Regular fit",
      fabric: "Algodón esmerilado de 195 g",
      details: ["Manga corta", "Cuello redondo", "Regular fit", "Estampado con tintas plastisol de alta fijación", "Hecho en Ecuador"],
      care: CARE,
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      guide: { XS: [64, 47], S: [67, 49], M: [70, 51], L: [73, 54], XL: [76, 56], XXL: [79, 59] },
      guideImg: "assets/img/guia-regular.jpg",
      guideNote: ""
    },
    acidwash: {
      name: "Camiseta Oversize Acid Wash",
      short: "Acid Wash",
      price: 24, pricePersonal: 29,
      category: "acidwash",
      fit: "Oversize con lavado Acid Wash",
      fabric: "Algodón de 240 g con proceso de lavandería Acid Wash",
      details: ["Manga corta", "Cuello redondo", "Corte oversize", "Acabado Acid Wash (cada prenda es única)", "Hecho en Ecuador"],
      care: CARE,
      sizes: ["S", "M", "L", "XL"],
      guide: { S: [69, 58], M: [71, 59], L: [73, 60], XL: [75, 61] },
      guideImg: "assets/img/guia-acid-wash.jpg",
      guideNote: "Medidas con variación de +/- 1 cm."
    },
    gorra: {
      name: "Gorra bordada",
      short: "Gorra",
      price: 14, pricePersonal: 18,
      category: "accesorios",
      fit: "Talla única ajustable",
      fabric: "[Material por confirmar]",
      details: ["Bordado en alto relieve", "Visera curva", "Cierre ajustable atrás", "Talla única"],
      care: ["Lavar a mano con agua fría", "No usar blanqueador", "No meter a la secadora", "Secar a la sombra para que no pierda la forma"],
      sizes: ["Única"],
      guide: null,
      guideNote: ""
    }
  };

  /* Cada diseño viene en los 4 tipos de camiseta (mismo diseño, distinto precio).
     En la tienda se reparten en este orden para que se vean variadas:
     1.º diseño Oversize, 2.º Regular Fit, 3.º Acid Wash, 4.º Algodón, y vuelve a empezar. */
  const TEE_TYPES = ["algodon", "regular", "oversize", "acidwash"]; // orden en la ficha (de menor a mayor precio)
  const ROTATION = ["oversize", "regular", "acidwash", "algodon"];

  const COLLECTIONS = [
    { id: "reino",     name: "REINO",     tagline: "Una colección sobre representar al Rey.",           verse: "Colosenses 3:17",   art: "hoodie",   color: "negro" },
    { id: "identidad", name: "IDENTIDAD", tagline: "Prendas inspiradas en quiénes somos en Cristo.",    verse: "Romanos 12:2",      art: "oversize", color: "crema" },
    { id: "gracia",    name: "GRACIA",    tagline: "Diseños sobre amor, perdón y misericordia.",       verse: "Gálatas 2:20",      art: "tee",      color: "blanco" },
    { id: "luz",       name: "LUZ",       tagline: "Mensajes de esperanza y testimonio.",              verse: "Mateo 5:16",        art: "tee",      color: "beige" },
    { id: "fe",        name: "FE",        tagline: "Prendas inspiradas en confiar y caminar con Dios.", verse: "Proverbios 3:5–6", art: "oversize", color: "oliva" }
  ];

  const IMG = "assets/img/productos/";
  const S4 = ["S", "M", "L", "XL"];
  const BACK = "Diseño pequeño al frente y estampado grande en la espalda.";
  const LIFE = "assets/img/lifestyle/";

  /* ---------- Diseños (DROP 001) · ⚠️ precios por confirmar ---------- */
  const PRODUCTS = [

    /* ---------- NEW COLLECTION ---------- */
    { id: "desbordamiento", tags: ["nueva"], name: "Desbordamiento", collection: "gracia", price: null,
      colors: ["blanco", "negro"], sizes: S4, sizesByColor: { negro: ["S", "M", "XL"] }, stock: true, isNew: true, print: "DESBORDA",
      verse: "", message: "Un corazón que se desborda de Su amor.",
      description: "Corazón ilustrado con tipografía DESBORDAMIENTO estilo collage. " + BACK,
      images: { blanco: [IMG + "desbordamiento-blanco.jpg"], negro: [IMG + "desbordamiento-negro.jpg"] } },

    { id: "isaias-41-10", tags: ["nueva"], name: "Isaías 41:10", collection: "fe", price: null,
      colors: ["azulrey"], sizes: ["S", "M", "XL"], stock: true, isNew: true, print: "ISAIAS",
      verse: "Isaías 41:10", message: "No temas, porque yo estoy contigo.",
      description: "Tipografía ISAÍAS en contorno blanco sobre azul con el versículo completo. " + BACK,
      images: { azulrey: [IMG + "isaias-41-10-azulrey.jpg"] } },

    { id: "en-las-aguas-del-espiritu", tags: ["nueva"], name: "En las aguas del Espíritu", collection: "fe", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: true, print: "AGUAS",
      verse: "", message: "Sumergido en las aguas del Espíritu.",
      description: "Ilustración de paloma y olas en azul con el texto EN LAS AGUAS DEL ESPÍRITU. " + BACK,
      images: { blanco: [IMG + "en-las-aguas-del-espiritu-blanco.jpg"] } },

    { id: "dios-es-bueno", tags: ["nueva"], name: "Dios es Bueno", collection: "luz", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: true, print: "BUENO",
      verse: "", message: "Dios es bueno, en todo tiempo.",
      description: "Ilustración floral en verde y lila con el mensaje DIOS ES BUENO. " + BACK,
      images: { blanco: [IMG + "dios-es-bueno-blanco.jpg"] } },

    { id: "el-fruto-del-espiritu", tags: ["nueva"], name: "El fruto del Espíritu", collection: "gracia", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: true, print: "FRUTO",
      verse: "Gálatas 5:22-23", message: "Amor, gozo, paz, paciencia, benignidad, bondad, fe, mansedumbre y templanza.",
      description: "Los nueve frutos del Espíritu ilustrados en azul. " + BACK,
      images: { blanco: [IMG + "el-fruto-del-espiritu-blanco.jpg"] } },

    { id: "jesus-es-la-llave", tags: ["nueva"], name: "Jesús es la llave", collection: "reino", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: true, print: "LLAVE",
      verse: "", message: "Solo Jesús salva. Él es la llave a la eternidad.",
      description: "Llave dorada con rosa y mariposa, y el mensaje JESÚS ES LA LLAVE. " + BACK,
      images: { blanco: [IMG + "jesus-es-la-llave-blanco.jpg"] } },

    { id: "aim-for-jesus", tags: ["nueva"], name: "Aim For Jesus", collection: "identidad", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: true, print: "AIM",
      verse: "", message: "Apunta a Jesús.",
      description: "Emblema AIM FOR JESUS con corona de espinas y detalles dorados. " + BACK,
      images: { blanco: [IMG + "aim-for-jesus-blanco.jpg"] } },

    /* ---------- NAVIDAD ---------- */
    { id: "ha-nacido-nuestro-salvador", tags: ["navidad"], name: "Ha nacido nuestro Salvador", collection: "luz", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: true, print: "NAVIDAD",
      verse: "Lucas 2:11", message: "Os ha nacido hoy, en la ciudad de David, un Salvador, que es Cristo el Señor.",
      description: "Corona navideña en rojo con el mensaje HA NACIDO NUESTRO SALVADOR. Diseño al frente.",
      images: { blanco: [IMG + "ha-nacido-nuestro-salvador-blanco.jpg"] } },

    { id: "navidad", tags: ["navidad"], name: "Navidad", collection: "luz", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: true, print: "NAVIDAD",
      verse: "", message: "Jesús es el mejor regalo.",
      description: "Adornos navideños en rojo y verde con frases como JESÚS ME AMA y HA NACIDO EL REY. Diseño al frente.",
      images: { blanco: [IMG + "navidad-blanco.jpg"] } },

    /* ---------- ACCESORIOS ---------- */
    { id: "gorra-god-is-good", tags: ["nueva"], name: "Gorra God is Good", base: "gorra", collection: "luz", price: null,
      colors: ["crema"], sizes: ["Única"], stock: true, isNew: true, print: "GOOD",
      verse: "", message: "God is good, all the time.",
      description: "Gorra crema con visera azul marino y bordado GOD IS GOOD all the time.",
      images: { crema: [IMG + "gorra-god-is-good-crema.jpg"] } },
    { id: "jesus-is-king", name: "Jesus is King", collection: "reino", price: null,
      colors: ["negro", "crema", "blanco"], sizes: S4, stock: true, isNew: true, print: "JESUS",
      verse: "", message: "Jesús es Rey. Una declaración para llevar todos los días.",
      description: "Una de nuestras prendas insignia. " + BACK,
      images: { negro: [IMG + "jesus-is-king-negro.jpg"], crema: [IMG + "jesus-is-king-crema.jpg"], blanco: [IMG + "jesus-is-king-blanco.jpg"] } },

    { id: "la-llama-no-se-va-a-apagar", name: "La llama no se va a apagar", collection: "luz", price: null,
      colors: ["negro", "blanco"], sizes: S4, sizesByColor: { blanco: ["S", "M", "L"] }, stock: true, isNew: true, print: "LLAMA",
      verse: "Levítico 6:13", message: "El fuego arderá continuamente en el altar; no se apagará.",
      description: "Diseño con corazón en llamas. " + BACK,
      images: { negro: [IMG + "la-llama-negro.jpg"], blanco: [IMG + "la-llama-blanco.jpg"] } },

    { id: "chosen", tags: ["mujer"], name: "Chosen", collection: "identidad", price: null,
      colors: ["negro", "blanco"], sizes: S4, stock: true, isNew: true, print: "CHOSEN",
      verse: "", message: "Escogido. Tu identidad está en Cristo.",
      description: "Tipografía CHOSEN en grande con detalle floral. " + BACK,
      images: { negro: [IMG + "chosen-negro.jpg"], blanco: [IMG + "chosen-blanco.jpg"] } },

    { id: "he-is-risen", tags: ["mujer"], name: "He is risen", collection: "gracia", price: null,
      colors: ["negro", "blanco"], sizes: S4, stock: true, isNew: true, print: "RISEN",
      verse: "Mateo 28:6", message: "No está aquí, ha resucitado.",
      description: "Un recordatorio de la resurrección. " + BACK,
      images: { negro: [IMG + "he-is-risen-negro.jpg"], blanco: [IMG + "he-is-risen-blanco.jpg"] } },

    { id: "romanos-8-18", tags: ["mujer"], name: "Romanos 8:18", collection: "gracia", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: true, print: "8:18",
      verse: "Romanos 8:18", message: "Las aflicciones del tiempo presente no son comparables con la gloria venidera.",
      description: "Ilustración floral con el texto de Romanos 8:18 y el mensaje GOD IS GOOD. " + BACK,
      images: { blanco: [IMG + "romanos-8-18-blanco.jpg"] } },

    { id: "peace", tags: ["mujer"], name: "Peace", collection: "luz", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: true, print: "PEACE",
      verse: "", message: "La paz que sobrepasa todo entendimiento.",
      description: "Tipografía PEACE en azul con una rama ilustrada. " + BACK,
      images: { blanco: [IMG + "peace-blanco.jpg"] } },

    { id: "salmos-23-4", name: "Salmos 23:4", collection: "fe", price: null,
      colors: ["verde"], sizes: S4, stock: true, isNew: true, print: "23:4",
      verse: "Salmos 23:4", message: "No temeré mal alguno, porque tú estarás conmigo.",
      description: "Logo GOD'S CHILD al frente y el versículo completo en la espalda.",
      images: { verde: [IMG + "salmos-23-4-verde.jpg"] } },

    { id: "god-is-good", name: "God is Good", collection: "luz", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: false, print: "GOOD",
      verse: "", message: "Dios es bueno, todo el tiempo.",
      description: "Lettering GOD IS GOOD en celeste. " + BACK,
      images: { blanco: [IMG + "god-is-good-blanco.jpg"] } },

    { id: "clean-heart", tags: ["mujer"], name: "Clean Heart", collection: "gracia", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: false, print: "HEART",
      verse: "Salmos 51:10", message: "Crea en mí, oh Dios, un corazón limpio.",
      description: "Ilustración de corazón con el mensaje CREATE IN ME A CLEAN HEART. " + BACK,
      images: { blanco: [IMG + "clean-heart-blanco.jpg"] } },

    { id: "todo-lo-haces-nuevo", name: "Todo lo haces nuevo", collection: "gracia", price: null,
      colors: ["negro"], sizes: S4, stock: true, isNew: false, print: "NUEVO",
      verse: "Apocalipsis 21:5", message: "He aquí, yo hago nuevas todas las cosas.",
      description: "Tipografía en blanco sobre negro. " + BACK,
      images: { negro: [IMG + "todo-lo-haces-nuevo-negro.jpg"] } },

    { id: "lion-of-judah", name: "Lion of Judah", collection: "reino", price: null,
      colors: ["blanco"], sizes: ["S", "M", "L"], stock: true, isNew: false, print: "JUDAH",
      verse: "Apocalipsis 5:5", message: "El León de la tribu de Judá ha vencido.",
      description: "Ilustración de león con tipografía LION OF JUDAH. " + BACK,
      images: { blanco: [IMG + "lion-of-judah-blanco.jpg"] } },

    { id: "king-of-kings", name: "King of Kings", collection: "reino", price: null,
      colors: ["negro"], sizes: ["S", "M", "XL"], stock: true, isNew: false, print: "KING",
      verse: "Apocalipsis 19:16", message: "Rey de reyes y Señor de señores.",
      description: "Diseño KING OF KINGS en blanco sobre negro. " + BACK,
      images: { negro: [IMG + "king-of-kings-negro.jpg"] } },

    { id: "adonai", name: "Adonai", collection: "reino", price: null,
      colors: ["rojo"], sizes: ["S", "M", "XL"], stock: true, isNew: false, print: "ADONAI",
      verse: "", message: "Adonai: mi Señor.",
      description: "Tipografía ADONAI · MI SEÑOR en blanco sobre rojo. " + BACK,
      images: { rojo: [IMG + "adonai-rojo.jpg"] } },

    { id: "to-god-be-the-glory", name: "To God be the Glory", collection: "reino", price: null,
      colors: ["negro"], sizes: S4, stock: true, isNew: false, print: "GLORY",
      verse: "", message: "A Dios sea la gloria.",
      description: "YESHUA al frente y TO GOD BE THE GLORY en la espalda.",
      images: { negro: [IMG + "to-god-be-the-glory-negro.jpg"] } },

    { id: "never-look-back", name: "Never Look Back", collection: "identidad", price: null,
      colors: ["negro"], sizes: S4, stock: true, isNew: false, print: "NEVER",
      verse: "", message: "Lo que quedó atrás, atrás se queda.",
      description: "Tipografía NEVER LOOK BACK en blanco. " + BACK,
      images: { negro: [IMG + "never-look-back-negro.jpg"] } },

    { id: "cristo-vive-en-mi", name: "Cristo vive en mí", collection: "identidad", price: null,
      colors: ["negro"], sizes: S4, stock: true, isNew: false, print: "CRISTO",
      verse: "Gálatas 2:20", message: "Ya no vivo yo, mas vive Cristo en mí.",
      description: "Diseño CRISTO VIVE EN MÍ en celeste. " + BACK,
      images: { negro: [IMG + "cristo-vive-en-mi-negro.jpg"] } },

    { id: "tu-siervo-escucha", name: "Tu siervo escucha", collection: "fe", price: null,
      colors: ["azulrey"], sizes: S4, stock: true, isNew: false, print: "HABLA",
      verse: "1 Samuel 3:10", message: "Habla, Señor, que tu siervo escucha.",
      description: "Lettering HABLA SEÑOR, TU SIERVO ESCUCHA en blanco sobre azul. " + BACK,
      images: { azulrey: [IMG + "tu-siervo-escucha-azulrey.jpg"] } },

    { id: "ecuador", name: "Ecuador", collection: "identidad", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: false, print: "ECUADOR",
      verse: "", message: "Ecuador para Cristo.",
      description: "Bandera al frente y diseño ECUADOR en la espalda.",
      images: { blanco: [IMG + "ecuador-blanco.jpg"] } },

    { id: "argentina", name: "Argentina", collection: "identidad", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: false, print: "ARG",
      verse: "", message: "Argentina para Cristo.",
      description: "Bandera al frente y diseño ARGENTINA en la espalda.",
      images: { blanco: [IMG + "argentina-blanco.jpg"] } },

    { id: "el-salvador", name: "El Salvador", collection: "identidad", price: null,
      colors: ["blanco"], sizes: S4, stock: true, isNew: false, print: "SV",
      verse: "", message: "El Salvador para Cristo.",
      description: "Bandera al frente y diseño EL SALVADOR en la espalda.",
      images: { blanco: [IMG + "el-salvador-blanco.jpg"] } }
  ];

  // Completa datos que vienen del tipo de camiseta
  let turn = 0;
  PRODUCTS.forEach((p) => {
    if (!p.base) { p.base = ROTATION[turn++ % ROTATION.length]; p.types = TEE_TYPES.slice(); }
    else p.types = p.types || [p.base];
    const b = BASES[p.base];
    p.category = p.category || b.category;
    if (p.price === null || p.price === undefined) p.price = b.price;
    p.details = p.details || { tela: b.fabric, corte: b.fit, cuidados: b.care.join(" · ") };
    p.tags = p.tags || [];
  });

  /* ---------- Ilustraciones SVG automáticas (mientras no hay fotos) ---------- */
  const SHAPES = {
    tee:
      '<path d="M80 22C92 34 148 34 160 22L206 44L232 96L196 112L186 92V238H54V92L44 112L8 96L34 44Z"/>' +
      '<path class="ln" d="M80 22C92 42 148 42 160 22"/>',
    oversize:
      '<path d="M72 22C90 38 150 38 168 22L216 38L238 122L200 130L192 98L194 242H46L48 98L40 130L2 122L24 38Z"/>' +
      '<path class="ln" d="M72 22C90 44 150 44 168 22"/>',
    hoodie:
      '<path d="M72 44L28 62L10 192L44 198L56 112V246H184V112L196 198L230 192L212 62L168 44Z"/>' +
      '<path d="M72 46C66 2 174 2 168 46C150 74 90 74 72 46Z"/>' +
      '<path class="ln" d="M86 46C100 66 140 66 154 46"/><path class="ln" d="M110 64V96M130 64V96"/>' +
      '<path class="ln" d="M84 190H156L168 232H72Z"/>',
    cap:
      '<path d="M52 158C48 82 192 82 188 158Z"/>' +
      '<path d="M40 156C96 144 174 146 228 168C204 188 118 182 40 166Z"/>' +
      '<path class="ln" d="M120 86V156M86 98C96 120 100 140 100 156M154 98C144 120 140 140 140 156"/>' +
      '<circle cx="120" cy="86" r="5"/>',
    tote:
      '<path class="ln ln--thick" d="M88 84C88 26 152 26 152 84"/>' +
      '<path d="M48 84H192L202 244H38Z"/>'
  };
  const SHAPE_BY_CAT = { algodon: "tee", regular: "tee", oversize: "oversize", acidwash: "oversize", buzos: "hoodie", accesorios: "tee" };

  function shapeFor(p) {
    if (p.shape) return p.shape;
    if (p.id.indexOf("gorra") === 0) return "cap";
    if (p.id.indexOf("tote") === 0) return "tote";
    return SHAPE_BY_CAT[p.category] || "tee";
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* Dibuja la prenda. view: "front" | "back" */
  function art(shape, colorKey, print, view, verse) {
    const c = COLORS[colorKey] || COLORS.negro;
    const light = c.ink === "#171717";
    const stroke = light ? "rgba(0,0,0,.14)" : "rgba(255,255,255,.06)";
    const txt = esc(print || "ELOHIM");
    const len = Math.max(txt.length, 2);
    let printSvg = "";

    if (shape === "cap") {
      printSvg = '<text x="120" y="138" text-anchor="middle" font-size="30" font-weight="800" fill="' + c.ink + '" font-family="Montserrat,sans-serif">' + txt + "</text>";
    } else if (shape === "tote") {
      printSvg = '<text x="120" y="172" text-anchor="middle" font-size="' + Math.min(46, 200 / len) + '" font-weight="800" fill="' + c.ink + '" font-family="Montserrat,sans-serif" letter-spacing="2">' + txt + "</text>" +
        '<text x="120" y="196" text-anchor="middle" font-size="9" fill="' + c.ink + '" font-family="Montserrat,sans-serif" letter-spacing="3">ELOHIM</text>';
    } else if (view === "back") {
      const size = Math.min(62, 230 / len);
      printSvg =
        '<text x="120" y="112" text-anchor="middle" font-size="9" fill="' + c.ink + '" font-family="Montserrat,sans-serif" letter-spacing="4" opacity=".8">ELOHIM</text>' +
        '<text x="120" y="' + (128 + size * 0.75) + '" text-anchor="middle" font-size="' + size + '" font-weight="800" fill="' + c.ink + '" font-family="Montserrat,sans-serif" letter-spacing="-1">' + txt + "</text>" +
        '<text x="120" y="' + (150 + size) + '" text-anchor="middle" font-size="10" font-style="italic" fill="' + c.ink + '" font-family="Playfair Display,serif" opacity=".85">' + esc(verse || "Representa al Rey") + "</text>";
    } else {
      const size = Math.min(30, 120 / len);
      const y = shape === "hoodie" ? 134 : 104;
      printSvg =
        '<text x="120" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="800" fill="' + c.ink + '" font-family="Montserrat,sans-serif" letter-spacing="1">' + txt + "</text>" +
        '<path d="M108 ' + (y + 10) + 'H132" stroke="' + c.ink + '" stroke-width="1" opacity=".6"/>';
    }

    const lnColor = light ? "rgba(0,0,0,.18)" : "rgba(255,255,255,.14)";
    const body = SHAPES[shape]
      .replace(/class="ln ln--thick"/g, 'fill="none" stroke="' + c.hex + '" stroke-width="9" stroke-linecap="round"')
      .replace(/class="ln"/g, 'fill="none" stroke="' + lnColor + '" stroke-width="1.4"');
    const shade = SHAPES[shape].replace(/class="ln[^"]*"/g, 'fill="none"');

    return (
      '<svg viewBox="0 0 240 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs><linearGradient id="eg-shade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>' +
      '<g fill="' + c.hex + '" stroke="' + stroke + '" stroke-width="1.2" stroke-linejoin="round">' + body + "</g>" +
      '<g fill="url(#eg-shade)">' + shade + "</g>" +
      printSvg +
      "</svg>"
    );
  }

  /* Devuelve <img> si hay foto real, si no, la ilustración */
  function media(p, colorKey, index) {
    const color = colorKey || p.colors[0];
    const photos = (p.images && p.images[color]) || [];
    if (photos[index] || photos[0]) {
      return '<img class="is-photo" src="' + esc(photos[index] || photos[0]) + '" alt="' + esc(p.name) + ", color " + esc(COLORS[color].name) + ', de ELOHIM" loading="lazy">';
    }
    return art(shapeFor(p), color, p.print, index === 1 ? "back" : "front", p.verse);
  }

  function money(n) {
    if (n === null || n === undefined) return "Precio por confirmar";
    return "$" + Number(n).toFixed(2);
  }

  /* Tallas de un producto para un color (algunas prendas tienen tallas distintas por color) */
  function sizesFor(p, color) {
    return (p.sizesByColor && p.sizesByColor[color]) || p.sizes;
  }

  /* Precio de un producto según el tipo de camiseta elegido */
  function priceOf(p, type) {
    const b = BASES[type || p.base];
    return b && b.price != null ? b.price : p.price;
  }

  /* Primer tipo del producto que pertenece a una categoría (para filtros de la tienda) */
  function typeIn(p, cat) {
    return p.types.find((t) => BASES[t].category === cat) || p.base;
  }

  function getProduct(id) {
    return PRODUCTS.find((p) => p.id === id);
  }

  /* Tarjeta de producto (se usa en Inicio, Tienda y Relacionados) */
  /* Tarjeta "Próximamente" (prendas de la lista de precios sin fotos todavía) */
  function soonCard(item, delay, dark) {
    const msg = "Hola ELOHIM, me interesa el " + item.name + " (" + money(item.price) + "). ¿Cuándo estará disponible?";
    const wa = window.waLink ? window.waLink(msg) : "contacto.html";
    return (
      '<article class="pcard pcard--soon' + (dark ? " pcard--soon-dark" : "") + '" data-reveal style="--d:' + (delay || 0) + 's">' +
        '<div class="pcard__top"><a class="pcard__media soon-media" href="' + wa + '" target="_blank" rel="noopener" aria-label="Preguntar por ' + esc(item.name) + ' en WhatsApp">' +
          '<span class="badge badge--soon">Próximamente</span><i class="soon-media__flame" aria-hidden="true"></i>' +
          '<span class="soon-media__name" aria-hidden="true">' + esc(item.name) + "</span>" +
        "</a></div>" +
        '<div class="pcard__info">' +
          '<span class="pcard__cat">' + esc(CATEGORIES[item.cat] || "") + "</span>" +
          '<h3 class="pcard__name"><a href="' + wa + '" target="_blank" rel="noopener">' + esc(item.name) + "</a></h3>" +
          '<div class="pcard__row"><span class="price">' + money(item.price) + '</span><span class="pcard__soon-note">Personalizado ' + money(item.pricePersonal) + "</span></div>" +
        "</div>" +
      "</article>"
    );
  }

  function card(p, delay, type) {
    const t = type || p.base;
    const href = "producto.html?id=" + p.id + (t !== p.base ? "&tipo=" + t : "");
    const sizes = p.stock
      ? sizesFor(p, p.colors[0]).map((s) => '<button type="button" data-add="' + p.id + '" data-type="' + t + '" data-size="' + esc(s) + '" data-color="' + p.colors[0] + '">' + esc(s) + "</button>").join("")
      : "";
    const swatches = p.colors.map((k) => '<span class="swatch" style="background:' + COLORS[k].hex + '" title="' + COLORS[k].name + '"></span>').join("");
    const badge = !p.stock
      ? '<span class="badge badge--soldout">Agotado</span>'
      : p.isNew ? '<span class="badge">Nuevo</span>' : "";

    return (
      '<article class="pcard" data-reveal style="--d:' + (delay || 0) + 's">' +
        '<div class="pcard__top">' +
        '<button class="pcard__fav' + (window.Favs && window.Favs.has(p.id) ? " is-fav" : "") + '" type="button" data-fav="' + p.id + '" aria-label="Guardar en favoritos">' +
          '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/></svg></button>' +
        '<a class="pcard__media" href="' + href + '" aria-label="' + esc(p.name) + '">' +
          badge +
          '<div class="pcard__img pcard__img--front">' + media(p, p.colors[0], 0) + "</div>" +
          '<div class="pcard__img pcard__img--back">' + media(p, p.colors[0], 1) + "</div>" +
        "</a>" +
        (p.stock
          ? '<button class="pcard__plus" type="button" aria-label="Elegir talla" data-quick-toggle>+</button>' +
            '<div class="pcard__quick"><p>Elegir talla</p><div class="pcard__quick-sizes">' + sizes + "</div></div>"
          : "") +
        "</div>" +
        '<div class="pcard__info">' +
          '<span class="pcard__cat">' + esc(BASES[t].name) + "</span>" +
          '<h3 class="pcard__name"><a href="' + href + '">' + esc(p.name) + "</a></h3>" +
          '<div class="pcard__row"><span class="price">' + money(priceOf(p, t)) + '</span><span class="swatches">' + swatches + "</span></div>" +
        "</div>" +
      "</article>"
    );
  }

  window.ELOHIM = { COLORS, CATEGORIES, SOON, COLLECTIONS, PRODUCTS, BASES, TEE_TYPES, priceOf, typeIn, sizesFor, art, media, money, getProduct, card, soonCard, esc, shapeFor };
})();
