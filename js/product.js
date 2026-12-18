/* =========================================================
   ELOHIM · FICHA DE PRODUCTO (producto.html?id=...)
   ========================================================= */
(function () {
  const root = document.querySelector("[data-pdp]");
  if (!root) return;

  const { getProduct, PRODUCTS, COLORS, CATEGORIES, COLLECTIONS, BASES, priceOf, money, media, card, esc, sizesFor } = window.ELOHIM;
  const id = new URLSearchParams(location.search).get("id");
  const p = getProduct(id) || PRODUCTS[0];
  const col = COLLECTIONS.find((c) => c.id === p.collection);
  // Tipo de camiseta: el mismo diseño viene en Algodón, Regular Fit, Oversize y Acid Wash (cambia el precio)
  const tipoParam = new URLSearchParams(location.search).get("tipo");
  let type = p.types.includes(tipoParam) ? tipoParam : p.base;
  let base = BASES[type];

  let color = p.colors[0];
  let size = sizesFor(p, color).length === 1 ? sizesFor(p, color)[0] : null;
  let qty = 1;
  let view = 0;

  // SEO: título y descripción de la página
  document.title = p.name + " | ELOHIM · Ropa Cristiana con Propósito";
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", p.description);

  const $ = (s) => root.querySelector(s);

  $("[data-crumb]").textContent = p.name;
  $("[data-crumb-cat]").textContent = CATEGORIES[p.category];
  $("[data-crumb-cat]").href = "tienda.html?cat=" + p.category;
  $("[data-name]").textContent = p.name;
  $("[data-desc]").textContent = p.description;
  $("[data-msg]").textContent = p.message;
  $("[data-verse]").textContent = p.verse ? "Mensaje del diseño · " + p.verse : "Mensaje del diseño";

  /* ---------- Tipo de camiseta: precio, detalle, cuidados y guía de tallas ---------- */
  const typesEl = $("[data-types]");
  if (p.types.length > 1) {
    typesEl.innerHTML = p.types.map((t) =>
      '<button class="type-btn" type="button" data-type="' + t + '"><span>' + esc(BASES[t].short) + "</span><b>" + money(priceOf(p, t)) + "</b></button>"
    ).join("");
    typesEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-type]");
      if (!b) return;
      type = b.dataset.type;
      renderType();
      history.replaceState(null, "", "?id=" + p.id + (type !== p.base ? "&tipo=" + type : ""));
    });
  } else {
    $("[data-types-wrap]").hidden = true;
  }

  function renderType() {
    base = BASES[type];
    const price = priceOf(p, type);
    $("[data-price]").textContent = money(price);
    $(".pdp__price small").textContent = price === null ? "Consúltanos por WhatsApp" : "USD · envío no incluido";
    typesEl.querySelectorAll(".type-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.type === type));
    $("[data-type-name]").textContent = base.name;
    $("[data-personal]").textContent = base.pricePersonal
      ? "¿La quieres con tu propio diseño o versículo? " + base.short + " personalizada: " + money(base.pricePersonal) + " (bajo pedido, con 50% de anticipo)."
      : "";
    // Detalle del producto · Composición y cuidados (vienen del tipo de camiseta en BASES)
    $("[data-details]").innerHTML =
      "<strong>" + esc(base.name) + "</strong><br>" +
      base.details.map((d) => "· " + esc(d)).join("<br>") + "<br><br>" +
      "Colores: " + p.colors.map((c) => COLORS[c].name).join(", ") + "<br>" +
      "Colección: " + (col ? col.name : "—");
    $("[data-care]").innerHTML =
      "<strong>" + esc(base.fabric) + "</strong><br>" +
      base.care.map((c) => "· " + esc(c)).join("<br>");
    // Guía de tallas del tipo elegido (sin guía, se oculta el botón)
    document.querySelectorAll("[data-size-guide]").forEach((b) => (b.hidden = !base.guide));
    document.querySelector("[data-guide-name]").textContent = base.name;
    document.querySelector("[data-guide-body]").innerHTML = Object.entries(base.guide || {})
      .map(([t, [largo, ancho]]) => "<tr><td>" + t + "</td><td>" + largo + "</td><td>" + ancho + "</td></tr>").join("");
    document.querySelector("[data-guide-note]").textContent = base.guideNote;
    const guideImg = document.querySelector("[data-guide-img]");
    if (guideImg) { guideImg.hidden = !base.guideImg; if (base.guideImg) { guideImg.src = base.guideImg; guideImg.alt = "Guía de tallas " + base.name; } }
    const st = document.querySelector("[data-pdp-sticky] strong");
    if (st) st.textContent = money(price);
  }

  /* ---------- Galería ---------- */
  const main = $("[data-main]");
  const thumbs = $("[data-thumbs]");
  function renderGallery() {
    main.innerHTML = "<div>" + media(p, color, view) + "</div>";
    // Con fotos reales: una miniatura por foto. Sin fotos: frente y espalda dibujados.
    const photos = (p.images && p.images[color]) || [];
    const views = photos.length ? photos.map((_, i) => i) : [0, 1];
    if (view >= views.length) view = 0;
    thumbs.style.display = views.length > 1 ? "" : "none";
    thumbs.parentElement.classList.toggle("is-single", views.length <= 1);
    thumbs.innerHTML = views.map((i) =>
      '<button class="pdp__thumb' + (i === view ? " is-active" : "") + '" type="button" data-view="' + i + '" aria-label="Foto ' + (i + 1) + '">' + media(p, color, i) + "</button>"
    ).join("");
  }
  thumbs.addEventListener("click", (e) => {
    const b = e.target.closest("[data-view]");
    if (!b) return;
    view = Number(b.dataset.view);
    renderGallery();
  });
  // Zoom al pasar el mouse / tocar
  main.addEventListener("mousemove", (e) => {
    const r = main.getBoundingClientRect();
    main.style.setProperty("--zx", ((e.clientX - r.left) / r.width) * 100 + "%");
    main.style.setProperty("--zy", ((e.clientY - r.top) / r.height) * 100 + "%");
  });
  main.addEventListener("click", () => main.classList.toggle("is-zoom"));
  main.addEventListener("mouseleave", () => main.classList.remove("is-zoom"));

  /* ---------- Colores ---------- */
  const colorsEl = $("[data-colors]");
  const colorName = $("[data-color-name]");
  colorsEl.innerHTML = p.colors.map((c) =>
    '<button class="color-btn' + (c === color ? " is-active" : "") + '" type="button" data-color="' + c + '" aria-label="' + COLORS[c].name + '"><span style="background:' + COLORS[c].hex + '"></span></button>'
  ).join("");
  colorName.textContent = COLORS[color].name;
  colorsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-color]");
    if (!b) return;
    color = b.dataset.color;
    colorsEl.querySelectorAll(".color-btn").forEach((x) => x.classList.toggle("is-active", x === b));
    colorName.textContent = COLORS[color].name;
    renderGallery();
    renderSizes();
  });

  /* ---------- Tallas ---------- */
  const sizesEl = $("[data-sizes]");
  const err = $("[data-error]");
  function renderSizes() {
    const list = sizesFor(p, color);
    if (size && !list.includes(size)) size = null;
    sizesEl.innerHTML = list.map((s) =>
      '<button class="size-btn' + (s === size ? " is-active" : "") + '" type="button" data-size="' + esc(s) + '">' + esc(s) + "</button>"
    ).join("");
  }
  renderSizes();
  sizesEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-size]");
    if (!b) return;
    size = b.dataset.size;
    err.textContent = "";
    sizesEl.querySelectorAll(".size-btn").forEach((x) => x.classList.toggle("is-active", x === b));
  });

  /* ---------- Cantidad ---------- */
  const qtyInput = $("[data-qty-input]");
  root.addEventListener("click", (e) => {
    const s = e.target.closest("[data-qty-step]");
    if (!s) return;
    qty = Math.max(1, Math.min(20, qty + Number(s.dataset.qtyStep)));
    qtyInput.value = qty;
  });
  qtyInput.addEventListener("change", () => {
    qty = Math.max(1, Math.min(20, parseInt(qtyInput.value, 10) || 1));
    qtyInput.value = qty;
  });

  /* ---------- Stock y botones de compra ---------- */
  const stock = $("[data-stock]");
  const addBtns = document.querySelectorAll("[data-pdp-add]");
  const wa = $("[data-pdp-wa]");
  if (!p.stock) {
    stock.classList.add("is-out");
    stock.querySelector("span").textContent = "Por ahora esta prenda no está disponible. Síguenos para conocer los próximos lanzamientos.";
    addBtns.forEach((b) => { b.disabled = true; b.textContent = "Agotado"; });
  }
  // El corazón de la ficha guarda este producto
  const favBtn = $(".pdp__fav");
  if (favBtn) { favBtn.dataset.fav = p.id; window.Favs && window.Favs.render(); }

  function addToCart(openDrawer) {
    if (!size) {
      err.textContent = "Elige una talla para continuar.";
      sizesEl.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 300 });
      sizesEl.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    window.Cart.add(p.id, size, color, qty, type);
    if (openDrawer !== false) window.Cart.open();
    return true;
  }
  addBtns.forEach((b) => b.addEventListener("click", () => addToCart(true)));
  // Comprar ahora: agrega y va directo a pagar
  const buyBtn = $("[data-pdp-buy]");
  if (!p.stock) { buyBtn.disabled = true; }
  buyBtn.addEventListener("click", () => { if (addToCart(false)) location.href = "checkout.html"; });
  // Probador 3D con esta camiseta y el color elegido
  const try3d = document.querySelector("[data-pdp-3d]");
  if (try3d) try3d.addEventListener("click", (e) => { e.preventDefault(); location.href = "probador.html?id=" + p.id + "&color=" + color; });

  wa.addEventListener("click", () => {
    const msg = "Hola ELOHIM, me interesa: " + p.name + " — " + base.name + " (" + COLORS[color].name + (size ? ", talla " + size : "") + "). ¿Está disponible?";
    window.open(window.waLink(msg), "_blank", "noopener");
  });

  // Barra fija para comprar en celular (aparece al bajar)
  const sticky = document.querySelector("[data-pdp-sticky]");
  if (sticky) {
    sticky.querySelector("strong").textContent = money(priceOf(p, type));
    const mainBtn = $(".pdp__buy");
    new IntersectionObserver(([en]) => {
      const show = !en.isIntersecting && en.boundingClientRect.top < 0;
      sticky.classList.toggle("is-visible", show);
      document.body.classList.toggle("has-pdp-sticky", show);
    }).observe(mainBtn);
  }

  /* ---------- Guía de tallas (modal) ---------- */
  const modal = document.querySelector("[data-size-modal]");
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-size-guide]")) modal.classList.add("is-open");
    if (e.target.closest("[data-modal-close]") || e.target === modal) modal.classList.remove("is-open");
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.classList.remove("is-open"); });

  /* ---------- Relacionados ---------- */
  const related = PRODUCTS.filter((x) => x.id !== p.id && (x.collection === p.collection || x.category === p.category)).slice(0, 4);
  document.querySelector("[data-related]").innerHTML = related.map((x, i) => card(x, i * 0.08)).join("");

  renderType();
  renderGallery();
})();
