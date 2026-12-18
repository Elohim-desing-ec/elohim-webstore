/* =========================================================
   ELOHIM · SECCIONES DEL INICIO (solo index.html)
   - Nueva colección: destacado + 3 prendas nuevas
   - Cifras con conteo (salen del catálogo, nada inventado)
   - Accesorios + "Próximamente" en carrusel
   - Cuenta regresiva del próximo lanzamiento (fecha en js/config.js → drop)
   - Lookbook a pantalla completa ("Abrir lookbook")
   ========================================================= */
(function () {
  const E = window.ELOHIM;
  const CFG = window.ELOHIM_CONFIG || {};
  if (!E) return;
  const { PRODUCTS, BASES, TEE_TYPES, SOON, card, soonCard, priceOf, money, getProduct } = E;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isAcc = (p) => BASES[p.base].category === "accesorios";

  /* ---------- 1. Nueva colección ---------- */
  const feature = document.querySelector("[data-feature]");
  const newcol = document.querySelector("[data-newcol]");
  let featId = null;
  if (feature) {
    const p = getProduct(new URLSearchParams(feature.getAttribute("href").split("?")[1]).get("id"));
    if (p) {
      featId = p.id;
      feature.querySelector("[data-feature-label]").textContent = "Comprar " + p.name + " · " + money(priceOf(p, p.base));
    }
  }
  if (newcol) {
    const list = PRODUCTS.filter((p) => p.tags && p.tags.includes("nueva") && p.id !== featId && !isAcc(p)).slice(0, 3);
    newcol.innerHTML = list.map((p, i) => card(p, i * 0.08)).join("");
  }

  /* ---------- 2. Cifras con conteo ---------- */
  const tees = PRODUCTS.filter((p) => !isAcc(p));
  const desde = Math.min.apply(null, TEE_TYPES.map((t) => BASES[t].price));
  const values = { designs: tees.length, types: TEE_TYPES.length, from: desde };
  const counters = [...document.querySelectorAll("[data-count]")];
  const paint = (el, v) => { el.textContent = (el.dataset.prefix || "") + v; };
  counters.forEach((el) => paint(el, reduce ? values[el.dataset.count] : 0));
  if (!reduce && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        const el = en.target, end = values[el.dataset.count], t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / 1400);
          paint(el, Math.round(end * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  } else counters.forEach((el) => paint(el, values[el.dataset.count]));

  /* ---------- 3. Accesorios + próximamente ---------- */
  const acc = document.querySelector("[data-acc]");
  if (acc) {
    const items = PRODUCTS.filter(isAcc).map((p, i) => card(p, i * 0.08))
      .concat(SOON.map((x, i) => soonCard(x, 0.08 + i * 0.08, true)));
    acc.innerHTML = items.join("");
    const by = (dir) => {
      const c = acc.firstElementChild;
      acc.scrollBy({ left: dir * (c ? c.getBoundingClientRect().width + 20 : 300), behavior: reduce ? "auto" : "smooth" });
    };
    const prev = document.querySelector("[data-acc-prev]");
    const next = document.querySelector("[data-acc-next]");
    if (prev) prev.addEventListener("click", () => by(-1));
    if (next) next.addEventListener("click", () => by(1));
  }

  /* ---------- 4. Cuenta regresiva del próximo lanzamiento ---------- */
  const drop = document.querySelector("[data-drop]");
  if (drop) {
    const info = CFG.drop || {};
    const name = info.name || "Próximo drop";
    const target = new Date(info.date || "").getTime();
    drop.querySelector("[data-drop-name]").textContent = name;
    const wa = drop.querySelector("[data-drop-wa]");
    if (wa && window.waLink) wa.href = window.waLink("Hola ELOHIM 🙌 Quiero enterarme antes que todos del " + name + ".");
    const dateEl = drop.querySelector("[data-drop-date]");
    if (dateEl && !isNaN(target)) {
      const txt = new Date(target).toLocaleString("es-EC", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "America/Guayaquil" });
      dateEl.textContent = txt.charAt(0).toUpperCase() + txt.slice(1);
    }
    const el = {};
    ["d", "h", "m", "s"].forEach((k) => { el[k] = drop.querySelector('[data-cd="' + k + '"]'); });
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      let left = isNaN(target) ? 0 : Math.max(0, target - Date.now());
      const d = Math.floor(left / 864e5); left -= d * 864e5;
      const h = Math.floor(left / 36e5); left -= h * 36e5;
      const m = Math.floor(left / 6e4); left -= m * 6e4;
      const s = Math.floor(left / 1e3);
      const v = { d: pad(d), h: pad(h), m: pad(m), s: pad(s) };
      Object.keys(v).forEach((k) => {
        if (el[k] && el[k].textContent !== v[k]) {
          el[k].textContent = v[k];
          el[k].classList.remove("is-tick"); void el[k].offsetWidth; el[k].classList.add("is-tick");
        }
      });
      if (!isNaN(target) && target <= Date.now()) drop.classList.add("is-live");
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- 5. Lookbook a pantalla completa ---------- */
  const NOMBRES = {
    "corazon-limpio": "Dichosos los de corazón limpio", "el-amor-de-cristo": "El amor de Cristo está en ti",
    "gorras-god-is-good": "Gorra God is Good", "jesus-is-king": "Jesus is King", "jesus-loves-you": "Jesus loves you",
    "la-llama": "La llama no se va a apagar", "never-look-back": "Never Look Back", "rompan-el-techo": "Rompan el techo",
    "to-god-be-the-glory": "To God be the Glory", "yeshua": "Yeshua"
  };
  const FOTOS = [
    "la-llama-columpio", "yeshua-escaleras", "la-llama-espalda", "corazon-limpio-cafe", "jesus-is-king-verde-caminando",
    "to-god-be-the-glory-espalda", "la-llama-mirador", "el-amor-de-cristo-espalda", "never-look-back-espalda", "yeshua-lectura",
    "jesus-loves-you-espalda", "rompan-el-techo-espalda", "jesus-is-king-verde-espalda", "to-god-be-the-glory-cesped",
    "gorras-god-is-good", "yeshua-sentada", "la-llama-frente", "corazon-limpio-espalda", "el-amor-de-cristo-frente",
    "jesus-is-king-verde-retrato", "never-look-back-percha", "jesus-is-king-verde-frente"
  ].map((f) => {
    const key = Object.keys(NOMBRES).find((k) => f.indexOf(k) === 0);
    return { src: "assets/img/lifestyle/" + f + ".jpg", name: key ? NOMBRES[key] : "ELOHIM" };
  });

  const openBtn = document.querySelector("[data-lookbook-open]");
  if (openBtn) {
    document.body.insertAdjacentHTML("beforeend",
      '<div class="lb" role="dialog" aria-modal="true" aria-label="Lookbook ELOHIM" hidden>' +
        '<div class="lb__top"><span class="lb__brand">Lookbook · Diario de fe</span><span class="lb__count" data-lb-count></span>' +
          '<button class="lb__close" type="button" data-lb-close aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
        '<figure class="lb__stage"><img data-lb-img alt=""><figcaption data-lb-cap></figcaption></figure>' +
        '<button class="lb__nav lb__nav--prev" type="button" data-lb-prev aria-label="Foto anterior"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>' +
        '<button class="lb__nav lb__nav--next" type="button" data-lb-next aria-label="Foto siguiente"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>' +
        '<div class="lb__thumbs" data-lb-thumbs>' +
          FOTOS.map((f, i) => '<button type="button" data-lb-go="' + i + '" aria-label="Foto ' + (i + 1) + '"><img src="' + f.src + '" alt="" loading="lazy"></button>').join("") +
        "</div>" +
      "</div>");
    const lb = document.querySelector(".lb");
    const img = lb.querySelector("[data-lb-img]");
    const cap = lb.querySelector("[data-lb-cap]");
    const cnt = lb.querySelector("[data-lb-count]");
    const thumbs = [...lb.querySelectorAll("[data-lb-go]")];
    let idx = 0, lastFocus = null;

    const show = (i) => {
      idx = (i + FOTOS.length) % FOTOS.length;
      const f = FOTOS[idx];
      img.classList.remove("is-in");
      img.onload = () => img.classList.add("is-in");
      img.src = f.src;
      img.alt = "Lookbook ELOHIM: " + f.name;
      if (img.complete) img.classList.add("is-in");
      cap.textContent = f.name;
      cnt.textContent = String(idx + 1).padStart(2, "0") + " / " + String(FOTOS.length).padStart(2, "0");
      thumbs.forEach((t, k) => t.classList.toggle("is-active", k === idx));
      thumbs[idx].scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" });
    };
    const open = (i) => {
      lastFocus = document.activeElement;
      lb.hidden = false;
      document.documentElement.classList.add("lb-open");
      requestAnimationFrame(() => lb.classList.add("is-open"));
      show(i || 0);
      lb.querySelector("[data-lb-close]").focus();
    };
    const close = () => {
      lb.classList.remove("is-open");
      document.documentElement.classList.remove("lb-open");
      setTimeout(() => { lb.hidden = true; }, 400);
      if (lastFocus) lastFocus.focus();
    };

    openBtn.addEventListener("click", () => open(0));
    // Las fotos del collage también abren el lookbook en esa foto
    document.querySelectorAll(".lookbook__photos img").forEach((im) => {
      const i = FOTOS.findIndex((f) => im.getAttribute("src") === f.src);
      if (i < 0) return;
      const fig = im.closest("figure");
      fig.classList.add("is-zoomable");
      fig.addEventListener("click", () => open(i));
    });
    lb.addEventListener("click", (e) => {
      if (e.target.closest("[data-lb-close]")) close();
      else if (e.target.closest("[data-lb-prev]")) show(idx - 1);
      else if (e.target.closest("[data-lb-next]")) show(idx + 1);
      else if (e.target.closest("[data-lb-go]")) show(+e.target.closest("[data-lb-go]").dataset.lbGo);
      else if (e.target === lb) close();
    });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "ArrowRight") show(idx + 1);
    });
    let sx = null;
    lb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  if (window.ElohimAnim) window.ElohimAnim.refresh();
})();
