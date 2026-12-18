/* =========================================================
   ELOHIM · CHECKOUT Y PEDIDOS
   - checkout.html: datos del cliente, entrega y pago
   - pedido.html:   confirmación del pedido y "Mis pedidos"

   Al confirmar un pedido:
     1. Se guarda en el navegador del cliente (Mis pedidos)
     2. Te llega un CORREO con todos los datos (FormSubmit.co)
     3. Se abre WHATSAPP con el pedido listo para enviarte
   ========================================================= */
(function () {
  const CFG = window.ELOHIM_CONFIG;
  const { getProduct, COLORS, money, media, esc, BASES, priceOf } = window.ELOHIM;
  const ORDERS_KEY = "elohim_orders_v1";

  const PROVINCIAS = ["Azuay", "Bolívar", "Cañar", "Carchi", "Chimborazo", "Cotopaxi", "El Oro", "Esmeraldas", "Galápagos", "Guayas", "Imbabura", "Loja", "Los Ríos", "Manabí", "Morona Santiago", "Napo", "Orellana", "Pastaza", "Pichincha", "Santa Elena", "Santo Domingo de los Tsáchilas", "Sucumbíos", "Tungurahua", "Zamora Chinchipe"];

  /* ---------- Pedidos guardados en el navegador ---------- */
  function loadOrders() { try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch (e) { return []; } }
  function saveOrder(o) {
    const list = loadOrders().filter((x) => x.number !== o.number);
    list.unshift(o);
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(list.slice(0, 30))); } catch (e) {}
  }
  function newNumber() {
    const d = new Date();
    const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    return CFG.orderPrefix + "-" + ymd + "-" + Math.floor(1000 + Math.random() * 9000);
  }

  /* ---------- Cálculo de totales ---------- */
  function shippingCost(method, subtotal) {
    if (!method) return null;
    if (CFG.freeShippingFrom !== null && subtotal !== null && subtotal >= CFG.freeShippingFrom) return 0;
    return method.price;
  }
  const shipLabel = (cost) => cost === null ? "Se confirma por WhatsApp" : cost === 0 ? "Gratis" : money(cost);
  const sum = (a, b) => (a === null || b === null ? null : a + b);

  /* ---------- Texto del pedido (WhatsApp y correo) ---------- */
  function itemsText(o) {
    return o.items.map((i) => "• " + i.qty + " x " + i.name + " — Talla " + i.size + ", " + i.colorName + " — " + money(i.price === null ? null : i.price * i.qty)).join("\n");
  }
  function waMessage(o) {
    const c = o.customer;
    return (
      "🛍️ *NUEVO PEDIDO " + o.number + "*\n\n" +
      "*Productos:*\n" + itemsText(o) + "\n\n" +
      "Subtotal: " + money(o.subtotal) + "\n" +
      "Envío: " + shipLabel(o.shippingCost) + "\n" +
      "*Total: " + money(o.total) + "*\n\n" +
      "*Cliente:* " + c.nombre + "\n" +
      "Teléfono: " + c.telefono + "\n" +
      "Correo: " + c.email + "\n" +
      (c.cedula ? "Cédula/RUC: " + c.cedula + "\n" : "") + "\n" +
      "*Entrega:* " + o.shipping + "\n" +
      (o.shippingId === "domicilio" ? "Dirección: " + c.direccion + ", " + c.ciudad + ", " + c.provincia + "\n" + (c.referencia ? "Referencia: " + c.referencia + "\n" : "") : "Ciudad: " + c.ciudad + ", " + c.provincia + "\n") +
      "\n*Pago:* " + o.payment + "\n" +
      (c.notas ? "\nNotas: " + c.notas + "\n" : "") +
      "\n¿Me confirman disponibilidad y el total? ¡Gracias! 🙌"
    );
  }

  /* Envía el pedido a tu correo (no bloquea al cliente si falla) */
  function sendEmail(o) {
    if (!CFG.orderEmail) return;
    const c = o.customer;
    const body = {
      _subject: "🛍️ Nuevo pedido " + o.number + " — " + c.nombre,
      _template: "table",
      _captcha: "false",
      _replyto: c.email,
      _autoresponse: "¡Gracias por tu compra en ELOHIM! Recibimos tu pedido " + o.number + ". Te escribiremos por WhatsApp para confirmar disponibilidad, envío y pago. Representa al Rey.",
      email: c.email,
      Pedido: o.number,
      Fecha: new Date(o.date).toLocaleString("es-EC"),
      Productos: itemsText(o),
      Subtotal: money(o.subtotal),
      Envio: o.shipping + " · " + shipLabel(o.shippingCost),
      Total: money(o.total),
      Pago: o.payment,
      Cliente: c.nombre,
      Telefono: c.telefono,
      Cedula_RUC: c.cedula || "—",
      Provincia: c.provincia,
      Ciudad: c.ciudad,
      Direccion: c.direccion || "—",
      Referencia: c.referencia || "—",
      Notas: c.notas || "—"
    };
    try {
      fetch("https://formsubmit.co/ajax/" + CFG.orderEmail, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
        keepalive: true // se envía aunque el cliente cambie de página
      }).catch(() => {});
    } catch (e) { /* sin conexión */ }
  }

  /* =========================================================
     CHECKOUT
     ========================================================= */
  const co = document.querySelector("[data-checkout-page]");
  if (co) {
    const form = co.querySelector("[data-checkout-form]");
    const shipWrap = co.querySelector("[data-ship-options]");
    const payWrap = co.querySelector("[data-pay-options]");
    const prov = co.querySelector("#co-provincia");
    const addressBlock = co.querySelector("[data-address]");

    prov.innerHTML = '<option value="">Selecciona tu provincia</option>' + PROVINCIAS.map((p) => "<option>" + p + "</option>").join("");

    const option = (name, o, i) =>
      '<label class="co-option">' +
        '<input type="radio" name="' + name + '" value="' + o.id + '"' + (i === 0 ? " checked" : "") + ">" +
        '<span class="co-option__dot"></span>' +
        '<span class="co-option__text"><strong>' + esc(o.name) + "</strong><small>" + esc(o.detail) + "</small></span>" +
        (name === "envio" ? '<span class="co-option__price">' + shipLabel(o.price) + "</span>" : "") +
      "</label>";
    shipWrap.innerHTML = CFG.shipping.map((o, i) => option("envio", o, i)).join("");
    const payments = CFG.payments.filter((p) => p.enabled);
    payWrap.innerHTML = payments.map((o, i) => option("pago", o, i)).join("");

    const getShip = () => CFG.shipping.find((s) => s.id === (form.querySelector('[name="envio"]:checked') || {}).value);
    const getPay = () => payments.find((s) => s.id === (form.querySelector('[name="pago"]:checked') || {}).value);

    function toggleAddress() {
      const home = (getShip() || {}).id === "domicilio";
      addressBlock.hidden = !home;
      addressBlock.querySelectorAll("[data-home-required]").forEach((i) => { i.required = home; });
    }

    function drawSummary() {
      const items = window.Cart.items();
      const empty = co.querySelector("[data-co-empty]");
      const layout = co.querySelector("[data-co-layout]");
      empty.hidden = items.length > 0;
      layout.hidden = items.length === 0;
      if (!items.length) return;

      co.querySelector("[data-co-items]").innerHTML = items.map((i) => {
        const p = getProduct(i.id);
        const t = window.cartTypeOf(i), price = priceOf(p, t);
        return '<div class="co-item"><div class="co-item__img">' + media(p, i.color, 0) + '<span class="co-item__qty">' + i.qty + "</span></div>" +
          '<div class="co-item__info"><strong>' + esc(p.name) + "</strong><small>" + esc(BASES[t].short) + " · Talla " + esc(i.size) + " · " + COLORS[i.color].name + "</small></div>" +
          '<span class="co-item__price">' + money(price === null ? null : price * i.qty) + "</span></div>";
      }).join("");
      const sub = window.Cart.subtotal();
      const ship = shippingCost(getShip(), sub);
      co.querySelector("[data-co-sub]").textContent = money(sub);
      co.querySelector("[data-co-ship]").textContent = shipLabel(ship);
      co.querySelector("[data-co-total]").textContent = money(sum(sub, ship));
      co.querySelector("[data-co-count]").textContent = window.Cart.count();
    }

    form.addEventListener("change", (e) => {
      if (e.target.name === "envio") { toggleAddress(); drawSummary(); }
    });
    document.addEventListener("cart:change", drawSummary);
    toggleAddress();
    drawSummary();

    // Recuerda los datos del cliente para su próxima compra (solo en su navegador)
    const SAVED = "elohim_customer_v1";
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED)) || {};
      Object.entries(saved).forEach(([k, v]) => { const el = form.elements[k]; if (el && el.type !== "checkbox" && el.type !== "radio") el.value = v; });
    } catch (e) {}

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (form.querySelector(".hp").value) return; // anti-spam
      const tel = form.elements.telefono;
      tel.setCustomValidity(/^\+?[\d\s-]{9,15}$/.test(tel.value.trim()) ? "" : "x");
      // Términos (la casilla está en el resumen, fuera del formulario)
      const terms = co.querySelector("[data-terms]");
      const termsField = terms.closest(".check");
      termsField.classList.toggle("has-error", !terms.checked);
      termsField.querySelector(".field__error").textContent = terms.checked ? "" : "Debes aceptar para continuar.";
      const valid = window.ElohimValidate(form);
      if (!valid || !terms.checked) {
        const err = form.querySelector(".has-error");
        if (err) err.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      const items = window.Cart.items();
      if (!items.length) return;

      const d = Object.fromEntries(new FormData(form));
      const ship = getShip();
      const pay = getPay();
      const subtotal = window.Cart.subtotal();
      const shipCost = shippingCost(ship, subtotal);
      const order = {
        number: newNumber(),
        date: Date.now(),
        items: items.map((i) => {
          const p = getProduct(i.id);
          const t = window.cartTypeOf(i);
          return { id: p.id, name: p.name + " (" + BASES[t].name + ")", type: t, size: i.size, color: i.color, colorName: COLORS[i.color].name, qty: i.qty, price: priceOf(p, t) };
        }),
        subtotal, shippingCost: shipCost, total: sum(subtotal, shipCost),
        shipping: ship.name, shippingId: ship.id,
        payment: pay ? pay.name : "Por coordinar", paymentId: pay ? pay.id : "",
        customer: {
          nombre: d.nombre.trim(), telefono: d.telefono.trim(), email: d.email.trim(), cedula: (d.cedula || "").trim(),
          provincia: d.provincia, ciudad: d.ciudad.trim(), direccion: (d.direccion || "").trim(), referencia: (d.referencia || "").trim(), notas: (d.notas || "").trim()
        }
      };

      try {
        const { nombre, telefono, email, cedula, provincia, ciudad, direccion, referencia } = order.customer;
        localStorage.setItem(SAVED, JSON.stringify({ nombre, telefono, email, cedula, provincia, ciudad, direccion, referencia }));
      } catch (err) {}

      saveOrder(order);
      sendEmail(order);
      window.open(window.waLink(waMessage(order)), "_blank", "noopener"); // abre WhatsApp con el pedido
      window.Cart.clear();
      location.href = "pedido.html?n=" + encodeURIComponent(order.number);
    });
  }

  /* =========================================================
     CONFIRMACIÓN / MIS PEDIDOS
     ========================================================= */
  const op = document.querySelector("[data-order-page]");
  if (op) {
    const n = new URLSearchParams(location.search).get("n");
    const orders = loadOrders();
    const order = n && orders.find((o) => o.number === n);
    const ok = op.querySelector("[data-order-ok]");
    const hist = op.querySelector("[data-order-history]");

    if (order) {
      ok.hidden = false;
      op.querySelector("[data-o-number]").textContent = order.number;
      op.querySelector("[data-o-name]").textContent = order.customer.nombre.split(" ")[0];
      op.querySelector("[data-o-email]").textContent = order.customer.email;
      op.querySelector("[data-o-items]").innerHTML = order.items.map((i) => {
        const p = getProduct(i.id) || { name: i.name, images: {}, colors: [i.color], id: i.id, print: "", category: "oversize" };
        return '<div class="co-item"><div class="co-item__img">' + media(p, i.color, 0) + '<span class="co-item__qty">' + i.qty + "</span></div>" +
          '<div class="co-item__info"><strong>' + esc(i.name) + "</strong><small>Talla " + esc(i.size) + " · " + esc(i.colorName) + "</small></div>" +
          '<span class="co-item__price">' + money(i.price === null ? null : i.price * i.qty) + "</span></div>";
      }).join("");
      op.querySelector("[data-o-sub]").textContent = money(order.subtotal);
      op.querySelector("[data-o-ship]").textContent = shipLabel(order.shippingCost);
      op.querySelector("[data-o-total]").textContent = money(order.total);
      op.querySelector("[data-o-delivery]").textContent = order.shipping + (order.customer.direccion ? " · " + order.customer.direccion + ", " + order.customer.ciudad : " · " + order.customer.ciudad);
      op.querySelector("[data-o-pay]").textContent = order.payment;

      const bank = op.querySelector("[data-o-bank]");
      if (order.paymentId === "transferencia") {
        bank.hidden = false;
        const b = CFG.bank;
        bank.querySelector("[data-bank-rows]").innerHTML =
          [["Banco", b.banco], ["Tipo de cuenta", b.tipo], ["Número", b.numero], ["Titular", b.titular], ["Cédula / RUC", b.cedula], ["Valor", money(order.total)], ["Referencia", order.number]]
            .map(([k, v]) => "<div><span>" + k + "</span><strong>" + esc(v) + "</strong></div>").join("");
      }
      const wa = op.querySelector("[data-o-wa]");
      wa.href = window.waLink(waMessage(order));
    } else {
      hist.hidden = false;
      const list = hist.querySelector("[data-history-list]");
      list.innerHTML = orders.length
        ? orders.map((o) =>
            '<a class="history-row" href="pedido.html?n=' + encodeURIComponent(o.number) + '">' +
              "<div><strong>" + o.number + "</strong><small>" + new Date(o.date).toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric" }) + "</small></div>" +
              "<span>" + o.items.reduce((s, i) => s + i.qty, 0) + " prenda(s)</span>" +
              "<strong>" + money(o.total) + "</strong></a>").join("")
        : '<div class="empty-state">' + window.ELOHIM_ICONS.bag + "<p>Aún no has hecho pedidos desde este dispositivo.</p><a class=\"btn\" href=\"tienda.html\">Ir a la tienda</a></div>";
    }
  }
})();
