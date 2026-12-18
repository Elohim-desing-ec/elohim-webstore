/* =========================================================
   ELOHIM · ESTRUCTURA COMÚN (header, menú, footer, carrito)
   Se escribe UNA sola vez aquí y aparece en todas las páginas.
   Para cambiar el menú, edita el arreglo NAV.
   ========================================================= */
(function () {
  const CFG = window.ELOHIM_CONFIG;

  // side: "left" (izquierda del logo) · "right" (derecha) · sin side = solo en el menú del celular
  const NAV = [
    { href: "index.html",          label: "Inicio" },
    { href: "tienda.html",         label: "Tienda",      side: "left" },
    { href: "colecciones.html",    label: "Colecciones", side: "left" },
    { href: "probador.html",       label: "Probador 3D", side: "left" },
    { href: "index.html#lookbook", label: "Lookbook",    side: "left" },
    { href: "nosotros.html",       label: "Nosotros",    side: "right" },
    { href: "faq.html",            label: "Ayuda",       side: "right" },
    { href: "contacto.html",       label: "Contacto" }
  ];

  const ICONS = {
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    instagram: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2.2 4.4 5 4.6"/></svg>',
    facebook: '<svg viewBox="0 0 24 24"><path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H7v3.5h2V21h3.5v-8.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3Z"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>',
    cross: '<svg viewBox="0 0 24 24"><path d="M12 2v20M6 8h12"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 12 12 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>'
  };
  window.ELOHIM_ICONS = ICONS;

  /* Enlace de WhatsApp con mensaje */
  window.waLink = function (message) {
    return "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(message || "Hola ELOHIM, quisiera más información.");
  };

  /* Íconos de redes sociales (desde config.js) */
  const SOCIAL_LABELS = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook", youtube: "YouTube" };
  const socialLinks = Object.entries(CFG.social || {}).filter(([, url]) => url)
    .map(([k, url]) => '<a href="' + url + '" target="_blank" rel="noopener" aria-label="' + SOCIAL_LABELS[k] + '">' + ICONS[k] + "</a>").join("");
  window.ELOHIM_SOCIAL = socialLinks;

  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const isActive = (href) => href === current || (current === "producto.html" && href === "tienda.html");
  const logoHTML = CFG.logo ? '<img src="' + CFG.logo + '" alt="ELOHIM">' : "ELOHIM";

  /* ---------- HTML del header + menú + buscador ---------- */
  const header =
    (CFG.announcement ? '<div class="announce" role="note"><a href="politicas.html#envios">' + CFG.announcement + '</a></div>' : "") +
    '<div class="scroll-progress" aria-hidden="true"></div>' +
    '<a href="#main" class="sr-only">Saltar al contenido</a>' +
    '<header class="header" id="header">' +
      '<div class="container header__inner">' +
        '<nav class="header__nav" aria-label="Principal">' +
          NAV.filter((n) => n.side === "left").map((n) => '<a class="header__link' + (isActive(n.href) ? " is-active" : "") + '" href="' + n.href + '">' + n.label + "</a>").join("") +
        "</nav>" +
        '<button class="header__burger" type="button" aria-label="Abrir menú" aria-expanded="false" data-menu-toggle><span></span><span></span></button>' +
        '<a class="header__logo" href="index.html" aria-label="ELOHIM, inicio">' + logoHTML + "</a>" +
        '<div class="header__actions">' +
          '<nav class="header__nav header__nav--right" aria-label="Secundario">' +
            NAV.filter((n) => n.side === "right").map((n) => '<a class="header__link' + (isActive(n.href) ? " is-active" : "") + '" href="' + n.href + '">' + n.label + "</a>").join("") +
          "</nav>" +
          '<button class="icon-btn" type="button" aria-label="Buscar" data-search-open>' + ICONS.search + "</button>" +
          '<a class="icon-btn" href="favoritos.html" aria-label="Favoritos">' + ICONS.heart + '<span class="cart-count" data-fav-count>0</span></a>' +
          '<button class="icon-btn" type="button" aria-label="Abrir carrito" data-cart-open>' + ICONS.bag + '<span class="cart-count" data-cart-count>0</span></button>' +
        "</div>" +
      "</div>" +
    "</header>" +
    '<div class="mmenu" id="mmenu" aria-hidden="true">' +
      '<nav class="mmenu__links">' +
        NAV.map((n) => '<a href="' + n.href + '"' + (isActive(n.href) ? ' class="is-active"' : "") + "><span>" + n.label + "</span></a>").join("") +
      "</nav>" +
      '<div class="mmenu__foot">' +
        Object.entries(CFG.social || {}).filter(([, u]) => u).map(([k, u]) => '<a href="' + u + '" target="_blank" rel="noopener">' + SOCIAL_LABELS[k] + "</a>").join("") +
        '<a href="' + window.waLink() + '" target="_blank" rel="noopener">WhatsApp</a></div>' +
    "</div>" +
    '<div class="search-overlay" id="search" role="dialog" aria-modal="true" aria-label="Buscar">' +
      '<button class="icon-btn search-overlay__close" type="button" aria-label="Cerrar" data-search-close>' + ICONS.close + "</button>" +
      '<form action="tienda.html" method="get">' +
        '<label class="eyebrow" for="search-input">¿Qué estás buscando?</label>' +
        '<input id="search-input" name="q" type="search" placeholder="Camiseta, hoodie, Luz…" autocomplete="off">' +
      "</form>" +
    "</div>";

  /* ---------- HTML del carrito lateral, aviso y extras ---------- */
  const extras =
    '<div class="drawer-backdrop" data-cart-close></div>' +
    '<aside class="drawer" id="cart-drawer" aria-label="Carrito" aria-hidden="true">' +
      '<div class="drawer__head"><h3>Tu carrito</h3><button class="icon-btn" type="button" aria-label="Cerrar carrito" data-cart-close>' + ICONS.close + "</button></div>" +
      '<div class="drawer__body" data-cart-items></div>' +
      '<div class="drawer__foot" data-cart-foot>' +
        '<div class="drawer__total"><span>Subtotal</span><span data-cart-subtotal>$0.00</span></div>' +
        '<p class="drawer__note">' + CFG.shippingNote + "</p>" +
        '<a class="btn btn--olive btn--block" href="checkout.html">Finalizar compra ' + ICONS.arrow + "</a>" +
        '<a class="btn btn--outline btn--block" href="carrito.html">Ver carrito</a>' +
      "</div>" +
    "</aside>" +
    '<div class="toast" role="status" aria-live="polite"><span class="toast__icon">✓</span><span data-toast-text></span></div>' +
    '<a class="wa-float" href="' + window.waLink() + '" target="_blank" rel="noopener" aria-label="Consultar por WhatsApp">' + ICONS.whatsapp + "</a>" +
    '<div class="page-transition" aria-hidden="true"><div class="page-transition__inner">' +
      (CFG.logo ? '<img class="page-transition__logo" src="' + CFG.logo + '" alt="">' : "<span>ELOHIM</span>") +
      '<i class="page-transition__bar"></i></div></div>' +
    '<div class="cursor" aria-hidden="true"></div><div class="cursor-ring" aria-hidden="true"></div>';

  /* ---------- HTML del footer ---------- */
  const year = new Date().getFullYear();
  const footer =
    '<footer class="footer">' +
      '<div class="container footer__news">' +
        '<div><span class="eyebrow">Entérate antes que todos</span>' +
        '<p class="footer__news-title">Nuevos drops, reposiciones y mensajes, primero a ti.</p></div>' +
        '<div class="footer__news-actions">' +
          '<a class="footer__pill footer__pill--dark" href="' + window.waLink("Hola ELOHIM, quiero enterarme de los próximos lanzamientos 🙌") + '" target="_blank" rel="noopener">Avísame por WhatsApp ' + ICONS.arrow + "</a>" +
          '<a class="footer__pill" href="' + CFG.instagramUrl + '" target="_blank" rel="noopener">Seguir @' + CFG.instagram + "</a>" +
        "</div>" +
      "</div>" +
      '<div class="container">' +
        '<div class="footer__top">' +
          '<div class="footer__brand">' +
            (CFG.logo ? '<img class="footer__logo" src="' + CFG.logo + '" alt="ELOHIM">' : "") +
            '<p class="footer__slogan">' + CFG.slogan + "</p>" +
            "<p>ELOHIM es una marca de ropa cristiana que une la moda y la fe en una misma identidad. Moda con propósito, fe con identidad.</p>" +
            '<div class="footer__social">' +
              socialLinks +
              '<a href="' + window.waLink() + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + ICONS.chat + "</a>" +
              '<a href="contacto.html" aria-label="Contacto">' + ICONS.mail + "</a>" +
            "</div>" +
          "</div>" +
          "<div><h4>Tienda</h4><ul>" +
            '<li><a href="tienda.html">Toda la tienda</a></li>' +
            '<li><a href="tienda.html?cat=oversize">Camisetas Oversize</a></li>' +
            '<li><a href="tienda.html?cat=regular">Camisetas Regular Fit</a></li>' +
            '<li><a href="tienda.html?cat=acidwash">Camisetas Acid Wash</a></li>' +
            '<li><a href="tienda.html?cat=algodon">Camisetas Algodón 100%</a></li>' +
            '<li><a href="tienda.html?cat=buzos">Buzos y hoodies <small>próximamente</small></a></li>' +
            '<li><a href="tienda.html?cat=accesorios">Accesorios</a></li>' +
          "</ul></div>" +
          "<div><h4>Ayuda</h4><ul>" +
            '<li><a href="pedido.html">Mis pedidos</a></li>' +
            '<li><a href="favoritos.html">Favoritos</a></li>' +
            '<li><a href="faq.html">Preguntas frecuentes</a></li>' +
            '<li><a href="politicas.html#envios">Envíos</a></li>' +
            '<li><a href="politicas.html#cambios">Cambios y devoluciones</a></li>' +
            '<li><a href="contacto.html">Contacto</a></li>' +
          "</ul></div>" +
          "<div><h4>ELOHIM</h4><ul>" +
            '<li><a href="nosotros.html">Nosotros</a></li>' +
            '<li><a href="colecciones.html">Colecciones</a></li>' +
            '<li><a href="probador.html">Probador 3D</a></li>' +
            '<li><a href="index.html#lookbook">Lookbook</a></li>' +
            '<li><a href="' + CFG.instagramUrl + '" target="_blank" rel="noopener">@' + CFG.instagram + "</a></li>" +
            '<li><a href="' + window.waLink() + '" target="_blank" rel="noopener">WhatsApp ' + CFG.whatsappDisplay + "</a></li>" +
          "</ul></div>" +
        "</div>" +
      "</div>" +
      '<div class="container footer__bottom">' +
        "<span>© " + year + " ELOHIM · Ropa cristiana con propósito</span>" +
        '<nav><a href="politicas.html#privacidad">Privacidad</a><a href="politicas.html#terminos">Términos</a><a href="politicas.html#envios">Envíos</a></nav>' +
      "</div>" +
    "</footer>";

  document.body.insertAdjacentHTML("afterbegin", header);
  document.body.insertAdjacentHTML("beforeend", footer + extras);

  const root = document.documentElement;
  const headerEl = document.getElementById("header");
  if (CFG.announcement) root.classList.add("has-announce");

  /* ---------- Header: cambia al bajar y se esconde/muestra ---------- */
  let lastY = 0;
  function onScroll() {
    const y = window.scrollY;
    headerEl.classList.toggle("is-scrolled", y > 40);
    root.classList.toggle("page-scrolled", y > 40);
    const hide = y > 400 && y > lastY && !root.classList.contains("menu-open");
    headerEl.classList.toggle("is-hidden", hide);
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  const burger = document.querySelector("[data-menu-toggle]");
  const mmenu = document.getElementById("mmenu");
  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    document.body.classList.toggle("no-scroll", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    mmenu.setAttribute("aria-hidden", !open);
  }
  burger.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));

  /* ---------- Buscador ---------- */
  const search = document.getElementById("search");
  const searchInput = document.getElementById("search-input");
  function setSearch(open) {
    search.classList.toggle("is-open", open);
    document.body.classList.toggle("no-scroll", open);
    if (open) setTimeout(() => searchInput.focus(), 100);
  }
  document.querySelector("[data-search-open]").addEventListener("click", () => setSearch(true));
  document.querySelector("[data-search-close]").addEventListener("click", () => setSearch(false));

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    setSearch(false);
    setMenu(false);
  });

  /* ---------- Transición entre páginas ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const href = a.getAttribute("href");
    if (a.target === "_blank" || href.startsWith("#") || /^(mailto|tel|https?):/i.test(href)) return;
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname && url.search === location.search) return; // mismo archivo (solo cambia el #)
    e.preventDefault();
    root.classList.add("is-leaving");
    if (root.classList.contains("menu-open")) setTimeout(() => setMenu(false), 600);
    // Deja ver el logo antes de cambiar (un poco más rápido en celular)
    const wait = window.innerWidth <= 760 ? 680 : 780;
    setTimeout(() => { location.href = url.href; }, wait);
  });
  // Al volver con el botón "atrás" del navegador
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    root.classList.remove("is-leaving");
    setMenu(false);
  });
})();
