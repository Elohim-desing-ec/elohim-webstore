/* =========================================================
   ELOHIM · VITRINA DEL INICIO (hero con variantes)
   Inspirado en la referencia "NIX": prenda recortada al centro,
   logo gigante detrás, lista de variantes a la derecha y una
   ráfaga de neblina + partículas de luz al cambiar de prenda.

   Para cambiar las prendas edita la lista VARIANTES:
     id     → id del producto en js/products.js
     color  → color del producto que se agrega al carrito
     img    → archivo en assets/img/recortes/ (PNG sin fondo)
     title  → nombre corto y grande (como BREA / HIELO en NIX)
     tone   → "light" (texto oscuro) o "dark" (texto claro)
     bg     → color de fondo de la vitrina
     glow   → color de la luz detrás de la prenda
   ========================================================= */
(function () {
  const root = document.querySelector("[data-vitrina]");
  const E = window.ELOHIM;
  if (!root || !E) return;

  const VARIANTES = [
    { id: "jesus-is-king", color: "negro", img: "jesus-is-king-negro", title: "Jesus is King", tone: "light", bg: "#e9edf2", glow: "rgba(255,255,255,0.9)" },
    { id: "chosen", color: "blanco", img: "chosen-blanco", title: "Chosen", tone: "light", bg: "#c7d2e0", glow: "rgba(255,255,255,0.75)" },
    { id: "la-llama-no-se-va-a-apagar", color: "negro", img: "la-llama-negro", title: "La llama", tone: "dark", bg: "#0d1626", glow: "rgba(255,90,31,0.30)" },
    { id: "tu-siervo-escucha", color: "azulrey", img: "tu-siervo-escucha-azulrey", title: "Habla Señor", tone: "dark", bg: "#7d96b7", glow: "rgba(238,241,245,0.55)" },
    { id: "jesus-es-la-llave", color: "blanco", img: "jesus-es-la-llave-blanco", title: "La llave", tone: "light", bg: "#e2e7ed", glow: "rgba(255,255,255,0.9)" },
    { id: "el-fruto-del-espiritu", color: "blanco", img: "el-fruto-del-espiritu-blanco", title: "El fruto", tone: "dark", bg: "#16243a", glow: "rgba(159,180,207,0.35)" }
  ].filter((v) => {
    const p = E.getProduct(v.id);
    return p && p.stock && p.colors.includes(v.color);
  });
  if (!VARIANTES.length) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const TIME = 7000;
  const info = root.querySelector("[data-vitrina-info]");
  const stage = root.querySelector("[data-vitrina-stage]");
  const list = root.querySelector("[data-vitrina-list]");
  const esc = E.esc || ((t) => String(t));
  const html = document.documentElement;
  let index = 0;
  let size = null;
  let timer = null;
  let paused = false;
  let visible = true;

  const productOf = (v) => E.getProduct(v.id);
  const priceText = (p) => E.money(E.priceOf(p, p.base));
  const collectionName = (p) => {
    const c = (E.COLLECTIONS || []).find((x) => x.id === p.collection);
    return c ? "Colección " + c.name.charAt(0) + c.name.slice(1).toLowerCase() : "ELOHIM";
  };
  const arrow = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ---------- Lista de variantes (derecha) ---------- */
  list.innerHTML = VARIANTES.map((v, i) => {
    const p = productOf(v);
    return '<li><button class="vitrina__pill" type="button" data-go="' + i + '" aria-label="Ver ' + esc(p.name) + '">' +
      '<span class="vitrina__thumb"><img src="assets/img/recortes/' + v.img + '.png" alt="" loading="lazy"></span>' +
      '<span class="vitrina__pill-txt"><b>' + esc(v.title) + "</b><small>" + priceText(p) + "</small></span>" +
      '<i class="vitrina__pill-bar"></i></button></li>';
  }).join("");
  const pills = [...list.querySelectorAll(".vitrina__pill")];

  /* ---------- Texto de la izquierda ---------- */
  function chars(text) {
    let n = 0;
    return text.split(" ").map((w) =>
      '<span class="vt-w">' + [...w].map((ch) => '<span class="vt-c" style="--i:' + n++ + '">' + esc(ch) + "</span>").join("") + "</span>"
    ).join(" ");
  }
  function renderInfo(v, first) {
    const p = productOf(v);
    const sizes = E.sizesFor(p, v.color);
    if (!size || !sizes.includes(size)) size = sizes.includes("M") ? "M" : sizes[0];
    const base = E.BASES[p.base];
    info.innerHTML =
      '<p class="vitrina__eyebrow">' + esc(collectionName(p)) + " · " + esc(base.name) + (p.verse ? " · " + esc(p.verse) : "") + "</p>" +
      (first ? "<h1" : "<h2") + ' class="vitrina__title" aria-label="' + esc(p.name) + '">' + chars(v.title) + (first ? "</h1>" : "</h2>") +
      '<p class="vitrina__msg">' + esc(p.message || "") + "</p>" +
      '<div class="vitrina__sizes" role="group" aria-label="Talla"><span>Talla</span>' +
        sizes.map((s) => '<button type="button" class="' + (s === size ? "is-active" : "") + '" data-size="' + s + '">' + s + "</button>").join("") +
      "</div>" +
      '<div class="vitrina__buy">' +
        '<button class="vitrina__add" type="button" data-add="' + p.id + '" data-size="' + size + '" data-color="' + v.color + '" data-type="' + p.base + '">' +
          "Agregar <span>" + priceText(p) + "</span><i>" + arrow + "</i></button>" +
        '<a class="vitrina__more" href="producto.html?id=' + p.id + "&color=" + v.color + '">Ver detalles de la prenda ' + arrow + "</a>" +
      "</div>";
    info.classList.remove("is-in");
    void info.offsetWidth;
    info.classList.add("is-in");
  }

  info.addEventListener("click", (e) => {
    const b = e.target.closest("[data-size]");
    if (!b || b.classList.contains("vitrina__add")) return;
    size = b.dataset.size;
    info.querySelectorAll(".vitrina__sizes button").forEach((x) => x.classList.toggle("is-active", x === b));
    info.querySelector(".vitrina__add").dataset.size = size;
  });

  /* ---------- Prenda al centro (con cruce de neblina) ---------- */
  function renderShirt(v) {
    const p = productOf(v);
    const old = stage.querySelectorAll(".vitrina__shirt");
    const img = new Image();
    img.className = "vitrina__shirt is-entering";
    img.alt = "Camiseta " + p.name + " de ELOHIM, frente y espalda";
    img.src = "assets/img/recortes/" + v.img + ".png";
    stage.appendChild(img);
    old.forEach((o) => { o.classList.remove("is-current", "is-entering"); o.classList.add("is-leaving"); setTimeout(() => o.remove(), 1000); });
    requestAnimationFrame(() => requestAnimationFrame(() => { img.classList.remove("is-entering"); img.classList.add("is-current"); }));
  }

  /* ---------- Cambiar de variante ---------- */
  function go(i, first) {
    index = (i + VARIANTES.length) % VARIANTES.length;
    const v = VARIANTES[index];
    root.style.setProperty("--v-bg", v.bg);
    root.style.setProperty("--v-glow", v.glow);
    root.dataset.tone = v.tone;
    root.classList.toggle("is-first", !!first);
    html.dataset.heroTone = v.tone;
    pills.forEach((b, k) => { b.classList.toggle("is-active", k === index); b.setAttribute("aria-current", k === index ? "true" : "false"); });
    renderInfo(v, first);
    const pill = pills[index];
    if (list.scrollWidth > list.clientWidth + 4) {
      list.scrollTo({ left: pill.parentElement.offsetLeft - 16, behavior: first || reduce ? "auto" : "smooth" });
    }
    if (!first) {
      renderShirt(v);
      root.classList.remove("is-mist");
      void root.offsetWidth;
      root.classList.add("is-mist");
      dust.burst();
    }
    restart();
  }

  /* ---------- Avance automático (se pausa con el mouse encima) ---------- */
  function restart() {
    clearTimeout(timer);
    pills.forEach((b) => b.style.removeProperty("--t"));
    if (reduce) return;
    root.style.setProperty("--vt-time", TIME + "ms");
    root.classList.remove("is-timing");
    void root.offsetWidth;
    if (paused || !visible) return;
    root.classList.add("is-timing");
    timer = setTimeout(() => go(index + 1), TIME);
  }
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]");
    if (b && +b.dataset.go !== index) go(+b.dataset.go);
  });
  if (fine) {
    root.addEventListener("mouseenter", () => { paused = true; restart(); });
    root.addEventListener("mouseleave", () => { paused = false; restart(); });
  }
  root.addEventListener("focusin", () => { paused = true; restart(); });
  root.addEventListener("focusout", () => { paused = false; restart(); });

  // Deslizar con el dedo en celular
  let x0 = null;
  root.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  root.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50 && !e.target.closest(".vitrina__list")) go(index + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  // Pausa cuando la vitrina no se ve o la pestaña está oculta
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; restart(); }, { threshold: 0.2 }).observe(root);
  }
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; restart(); });

  /* ---------- Movimiento con el mouse (logo y prenda) ---------- */
  if (fine && !reduce) {
    let raf = null;
    root.addEventListener("mousemove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = root.getBoundingClientRect();
        root.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        root.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
        raf = null;
      });
    });
  }

  /* ---------- Partículas de luz (como la nieve de NIX) ---------- */
  const dust = (function () {
    const canvas = root.querySelector(".vitrina__dust");
    const api = { burst() {} };
    if (!canvas || reduce) return api;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, boost = 0, parts = [];
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = root.clientWidth; h = root.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, (w * h) / 16000));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 0.6 + Math.random() * 1.8, s: 0.15 + Math.random() * 0.45,
        d: Math.random() * Math.PI * 2, a: 0.25 + Math.random() * 0.55
      }));
    }
    function tick() {
      if (visible) {
        ctx.clearRect(0, 0, w, h);
        const light = root.dataset.tone === "light";
        ctx.fillStyle = light ? "rgba(74,106,149,1)" : "rgba(238,241,245,1)";
        boost *= 0.95;
        for (const p of parts) {
          p.d += 0.01;
          p.y += p.s * (1 + boost * 6);
          p.x += Math.sin(p.d) * 0.3 + boost * 4 * (p.x > w / 2 ? 1 : -1) * 0.4;
          if (p.y > h + 4) { p.y = -4; p.x = Math.random() * w; }
          if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
          ctx.globalAlpha = p.a * (light ? 0.45 : 0.8);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(tick);
    }
    size();
    window.addEventListener("resize", size);
    requestAnimationFrame(tick);
    api.burst = () => { boost = 1; };
    return api;
  })();

  /* ---------- Inicio ---------- */
  // Precarga las demás prendas para que el cambio sea instantáneo
  VARIANTES.forEach((v) => { const im = new Image(); im.src = "assets/img/recortes/" + v.img + ".png"; });
  const firstImg = stage.querySelector(".vitrina__shirt");
  const v0 = VARIANTES[0];
  if (firstImg) firstImg.src = "assets/img/recortes/" + v0.img + ".png";
  go(0, true);
})();
