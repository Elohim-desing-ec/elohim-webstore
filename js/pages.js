/* =========================================================
   ELOHIM · FUNCIONES DE PÁGINAS
   - Acordeón (FAQ y producto)
   - Formulario de contacto
   - Página del carrito (pedido por WhatsApp)
   - Menú de políticas
   ========================================================= */
(function () {
  const { money, art } = window.ELOHIM;

  /* ---------- Ilustraciones decorativas: data-art="forma|color|texto|vista|versículo" ----------
     Formas: tee, oversize, hoodie, cap, tote · Colores: ver COLORS en products.js
     Cuando tengas fotos, reemplaza el elemento por una <img>. */
  document.querySelectorAll("[data-art]").forEach((el) => {
    const [shape, color, print, view, verse] = el.dataset.art.split("|");
    el.innerHTML = art(shape, color, print, view, verse);
  });

  /* ---------- Datos de contacto desde config.js ---------- */
  const CFG = window.ELOHIM_CONFIG;
  document.querySelectorAll("[data-cfg]").forEach((el) => {
    const k = el.dataset.cfg;
    el.textContent = k === "whatsapp" ? CFG.whatsappDisplay : CFG[k];
  });
  document.querySelectorAll("[data-wa-link]").forEach((a) => { a.href = window.waLink(); });
  // Número de WhatsApp escrito en los textos (abre el chat al tocarlo)
  document.querySelectorAll("[data-wa-num]").forEach((el) => {
    el.innerHTML = '<a href="' + window.waLink() + '" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:600;white-space:nowrap">' + CFG.whatsappDisplay + "</a>";
  });
  document.querySelectorAll("[data-mail-link]").forEach((a) => { a.href = "mailto:" + CFG.email; });

  /* ---------- Acordeón ---------- */
  document.querySelectorAll(".accordion").forEach((acc) => {
    acc.addEventListener("click", (e) => {
      const btn = e.target.closest(".acc-btn");
      if (!btn) return;
      const item = btn.closest(".acc-item");
      const open = !item.classList.contains("is-open");
      if (acc.hasAttribute("data-single")) acc.querySelectorAll(".acc-item").forEach((i) => { i.classList.remove("is-open"); i.querySelector(".acc-btn").setAttribute("aria-expanded", "false"); });
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open);
    });
  });

  /* ---------- Validación simple de formularios ---------- */
  function validate(form) {
    let ok = true;
    form.querySelectorAll("[required]").forEach((input) => {
      const field = input.closest(".field") || input.closest(".check");
      const errEl = field && field.querySelector(".field__error");
      let msg = "";
      if (input.type === "checkbox" && !input.checked) msg = "Debes aceptar para continuar.";
      else if (!input.value.trim()) msg = "Este campo es obligatorio.";
      else if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) msg = "Revisa el correo electrónico.";
      else if (input.type === "tel" && !input.checkValidity()) msg = "Escribe un número válido (ej: 0991234567).";
      if (field) field.classList.toggle("has-error", !!msg);
      if (errEl) errEl.textContent = msg;
      if (msg) ok = false;
    });
    return ok;
  }
  window.ElohimValidate = validate;

  /* ---------- Formulario de contacto ----------
     Sin servidor todavía: abre WhatsApp con el mensaje listo.
     Si luego usas Formspree, Netlify Forms, etc., cambia esta parte. */
  const contact = document.querySelector("[data-contact-form]");
  if (contact) {
    contact.addEventListener("submit", (e) => {
      e.preventDefault();
      if (contact.querySelector(".hp").value) return; // bot detectado
      if (!validate(contact)) return;
      const d = new FormData(contact);
      const msg =
        "Hola ELOHIM, les escribo desde la web.\n\n" +
        "Nombre: " + d.get("nombre") + "\n" +
        "Contacto: " + d.get("contacto") + "\n" +
        "Asunto: " + d.get("asunto") + "\n\n" +
        d.get("mensaje");
      window.open(window.waLink(msg), "_blank", "noopener");
      contact.reset();
      const ok = document.querySelector("[data-form-success]");
      ok.classList.add("is-visible");
    });
  }

  /* ---------- Página del carrito ---------- */
  const cartPage = document.querySelector("[data-cart-page]");
  if (cartPage) {
    const list = cartPage.querySelector("[data-cart-page-items]");
    const summary = cartPage.querySelector("[data-cart-summary]");
    const sub = cartPage.querySelector("[data-cart-page-subtotal]");
    const units = cartPage.querySelector("[data-cart-page-units]");

    const draw = () => {
      const items = window.Cart.items();
      list.innerHTML = items.length ? items.map(window.cartItemHTML).join("") : window.cartEmptyHTML;
      summary.style.display = items.length ? "" : "none";
      sub.textContent = money(window.Cart.subtotal());
      units.textContent = window.Cart.count();
    };
    document.addEventListener("cart:change", draw);
    draw();

    const form = cartPage.querySelector("[data-checkout]");
    if (form) form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validate(form)) return;
      const d = new FormData(form);
      const msg = window.Cart.orderMessage({ name: d.get("nombre"), city: d.get("ciudad"), note: d.get("nota") });
      window.open(window.waLink(msg), "_blank", "noopener");
    });
  }

  /* ---------- Políticas: resalta la sección visible ---------- */
  const pnav = document.querySelector(".policy__nav");
  if (pnav) {
    const links = [...pnav.querySelectorAll("a")];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) links.forEach((l) => l.classList.toggle("is-active", l.hash === "#" + en.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".policy__content section").forEach((s) => io.observe(s));
  }
})();
