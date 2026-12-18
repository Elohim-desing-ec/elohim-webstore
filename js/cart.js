/* =========================================================
   ELOHIM · CARRITO DE COMPRAS
   Guarda el carrito en el navegador del cliente y arma el
   pedido para enviarlo por WhatsApp.
   (Cuando tengas pasarela de pago, se conecta aquí.)
   ========================================================= */
(function () {
  const { getProduct, money, media, COLORS, BASES, priceOf, esc } = window.ELOHIM;
  // Tipo de camiseta de una línea del carrito (los carritos viejos no lo tenían)
  const typeOf = (i) => i.type || getProduct(i.id).base;
  const KEY = "elohim_cart_v1";
  const root = document.documentElement;

  /* ---------- Guardar / leer (con protección por si el navegador lo bloquea) ---------- */
  let memory = [];
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return memory; }
  }
  function save(items) {
    memory = items;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* modo privado */ }
    render();
  }

  const Cart = {
    items: () => load().filter((i) => getProduct(i.id)),
    count: () => Cart.items().reduce((n, i) => n + i.qty, 0),
    // Si algún producto aún no tiene precio, el subtotal queda "por confirmar" (null)
    subtotal: () => Cart.items().reduce((s, i) => {
      const price = priceOf(getProduct(i.id), typeOf(i));
      return s === null || price === null ? null : s + price * i.qty;
    }, 0),

    add(id, size, color, qty, type) {
      const p = getProduct(id);
      if (!p || !p.stock) return;
      type = p.types.includes(type) ? type : p.base;
      const items = load();
      const key = id + "|" + type + "|" + size + "|" + color;
      const found = items.find((i) => i.key === key);
      if (found) found.qty += qty || 1;
      else items.push({ key, id, type, size, color, qty: qty || 1 });
      save(items);
      toast("¡Listo! Tu prenda se agregó al carrito.");
      const badge = document.querySelector("[data-cart-count]");
      if (badge) { badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump"); }
    },
    setQty(key, qty) {
      const items = load();
      const it = items.find((i) => i.key === key);
      if (!it) return;
      it.qty = Math.max(1, Math.min(20, qty));
      save(items);
    },
    remove(key) { save(load().filter((i) => i.key !== key)); },
    clear() { save([]); },

    /* Mensaje de pedido para WhatsApp */
    orderMessage(customer) {
      const lines = Cart.items().map((i) => {
        const p = getProduct(i.id);
        return "• " + i.qty + " x " + p.name + " (" + BASES[typeOf(i)].name + ") — Talla " + i.size + ", " + COLORS[i.color].name + " — " + money(lineTotal(i));
      });
      let msg = "Hola ELOHIM 👋, quiero hacer este pedido:\n\n" + lines.join("\n") + "\n\nSubtotal: " + money(Cart.subtotal());
      if (customer) {
        msg += "\n\nNombre: " + customer.name + "\nCiudad: " + customer.city;
        if (customer.note) msg += "\nNota: " + customer.note;
      }
      return msg + "\n\n¿Me confirman disponibilidad, envío y forma de pago? ¡Gracias!";
    },

    open() { root.classList.add("cart-open"); document.body.classList.add("no-scroll"); setAria(true); },
    close() { root.classList.remove("cart-open"); document.body.classList.remove("no-scroll"); setAria(false); }
  };
  window.Cart = Cart;

  function setAria(open) {
    const d = document.getElementById("cart-drawer");
    if (d) d.setAttribute("aria-hidden", !open);
  }

  /* ---------- Aviso emergente ---------- */
  let toastTimer;
  function toast(text) {
    const t = document.querySelector(".toast");
    if (!t) return;
    t.querySelector("[data-toast-text]").textContent = text;
    t.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-visible"), 2600);
  }
  window.toast = toast;

  function lineTotal(i) { const price = priceOf(getProduct(i.id), typeOf(i)); return price === null ? null : price * i.qty; }
  window.cartTypeOf = typeOf;

  /* ---------- HTML de una línea del carrito ---------- */
  function itemHTML(i) {
    const p = getProduct(i.id);
    return (
      '<div class="cart-item">' +
        '<a class="cart-item__img" href="producto.html?id=' + p.id + '">' + media(p, i.color, 0) + "</a>" +
        "<div>" +
          "<h4>" + esc(p.name) + "</h4>" +
          '<p class="cart-item__meta">' + esc(BASES[typeOf(i)].short) + " · Talla " + esc(i.size) + " · " + COLORS[i.color].name + "</p>" +
          '<div class="qty"><button type="button" aria-label="Restar" data-qty="' + i.key + '" data-step="-1">−</button><span>' + i.qty + '</span><button type="button" aria-label="Sumar" data-qty="' + i.key + '" data-step="1">+</button></div>' +
          '<div><button class="cart-item__remove" type="button" data-remove="' + i.key + '">Eliminar</button></div>' +
        "</div>" +
        '<div class="cart-item__price">' + money(lineTotal(i)) + "</div>" +
      "</div>"
    );
  }
  window.cartItemHTML = itemHTML;

  const emptyHTML =
    '<div class="empty-state">' + window.ELOHIM_ICONS.bag +
    "<p>Tu carrito está esperando una prenda con propósito. Explora nuestra colección.</p>" +
    '<a class="btn" href="tienda.html">Ver colección</a></div>';
  window.cartEmptyHTML = emptyHTML;

  /* ---------- Pintar carrito lateral + contador ---------- */
  function render() {
    const items = Cart.items();
    const count = Cart.count();
    document.querySelectorAll("[data-cart-count]").forEach((b) => {
      b.textContent = count;
      b.classList.toggle("has-items", count > 0);
    });
    const body = document.querySelector("[data-cart-items]");
    const foot = document.querySelector("[data-cart-foot]");
    if (body) body.innerHTML = items.length ? items.map(itemHTML).join("") : emptyHTML;
    if (foot) foot.style.display = items.length ? "" : "none";
    const sub = document.querySelector("[data-cart-subtotal]");
    if (sub) sub.textContent = money(Cart.subtotal());
    document.dispatchEvent(new CustomEvent("cart:change"));
  }
  Cart.render = render;

  /* ---------- Clics (delegación de eventos) ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target;
    const add = t.closest("[data-add]");
    if (add) {
      Cart.add(add.dataset.add, add.dataset.size, add.dataset.color, 1, add.dataset.type);
      const card = add.closest(".pcard");
      if (card) card.classList.remove("is-open");
      return;
    }
    const toggle = t.closest("[data-quick-toggle]");
    if (toggle) { toggle.closest(".pcard").classList.toggle("is-open"); return; }
    if (t.closest("[data-cart-open]")) { Cart.open(); return; }
    if (t.closest("[data-cart-close]")) { Cart.close(); return; }
    const q = t.closest("[data-qty]");
    if (q) {
      const it = load().find((i) => i.key === q.dataset.qty);
      if (it) Cart.setQty(it.key, it.qty + Number(q.dataset.step));
      return;
    }
    const r = t.closest("[data-remove]");
    if (r) Cart.remove(r.dataset.remove);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") Cart.close(); });

  // Sincroniza si el cliente tiene la tienda abierta en dos pestañas
  window.addEventListener("storage", (e) => { if (e.key === KEY) render(); });

  render();
})();
