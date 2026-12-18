/* =========================================================
   ELOHIM · ANIMACIONES (sin librerías externas)
   1. Pantalla de carga       6. Scroll horizontal (valores)
   2. Texto dividido          7. Slider del hero
   3. Aparición al scroll     8. Botones magnéticos
   4. Texto que se ilumina    9. Cursor personalizado
   5. Parallax               10. Barra de progreso
   Respeta "reducir movimiento" del sistema (iPhone/Android/Mac).
   ========================================================= */
(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- 1. Pantalla de carga (solo index.html) ---------- */
  const pre = document.querySelector(".preloader");
  if (pre) {
    let seen = false;
    try { seen = sessionStorage.getItem("elohim_pre") === "1"; sessionStorage.setItem("elohim_pre", "1"); } catch (e) {}
    if (seen || reduce) {
      pre.classList.add("is-gone");
      root.classList.remove("has-preloader");
      root.classList.add("is-loaded");
    } else {
      const start = performance.now();
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        const wait = Math.max(0, 2350 - (performance.now() - start)); // tiempo para ver el logo
        setTimeout(() => {
          root.classList.add("is-loaded");
          setTimeout(() => pre.classList.add("is-gone"), 850);
        }, wait);
      };
      if (document.readyState === "complete") finish();
      else window.addEventListener("load", finish);
      setTimeout(finish, 3500); // por si alguna imagen tarda demasiado
    }
  } else {
    root.classList.add("is-loaded");
  }

  /* ---------- 2. Texto dividido en palabras ---------- */
  function splitWords(el) {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "split-w";
            const inner = document.createElement("span");
            inner.style.setProperty("--i", i++);
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          walk(n);
        }
      });
    };
    walk(el);
  }
  document.querySelectorAll("[data-split]").forEach(splitWords);

  /* ---------- 3. Aparición al hacer scroll ---------- */
  // Los bloques con efecto "cortina" (data-reveal="clip") empiezan recortados a área cero,
  // y Chrome los mide así: por eso basta con que toquen la pantalla (ratio 0) para mostrarlos.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const clip = en.target.dataset.reveal === "clip";
      if (en.isIntersecting && (clip || en.intersectionRatio >= 0.12)) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    });
  }, { threshold: [0, 0.12], rootMargin: "0px 0px -6% 0px" });

  function refresh() {
    document.querySelectorAll("[data-reveal]:not(.is-in), [data-split]:not(.is-in):not([data-split-manual])").forEach((el) => {
      if (reduce) el.classList.add("is-in"); else io.observe(el);
    });
  }
  refresh();
  window.ElohimAnim = { refresh };

  /* ---------- 4. Texto que se ilumina palabra por palabra ---------- */
  const scrubs = [...document.querySelectorAll(".scrub-text")].map((el) => {
    const words = [];
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const s = document.createElement("span");
            s.className = "sw"; s.textContent = part;
            words.push(s); frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    return { el, words };
  });

  /* ---------- 5. Parallax ---------- */
  const parallax = [...document.querySelectorAll("[data-parallax]")];

  /* ---------- 6. Scroll horizontal ---------- */
  const hs = document.querySelector(".hscroll");
  const hsTrack = hs && hs.querySelector(".hscroll__track");
  const isDesktop = () => window.innerWidth > 860;
  function sizeHS() {
    if (!hs) return;
    if (!isDesktop()) { hs.style.height = ""; return; }
    const dist = hsTrack.scrollWidth - window.innerWidth;
    hs.style.height = window.innerHeight + Math.max(0, dist) + "px";
  }
  sizeHS();
  window.addEventListener("resize", sizeHS);
  window.addEventListener("load", sizeHS);

  /* ---------- 10. Barra de progreso + bucle de scroll ---------- */
  const bar = document.querySelector(".scroll-progress");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      if (bar) bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";

      if (!reduce) {
        parallax.forEach((el) => {
          const r = el.parentElement.getBoundingClientRect();
          const speed = parseFloat(el.dataset.parallax) || 0.15;
          const offset = (r.top + r.height / 2 - vh / 2) * speed;
          el.style.transform = "translate3d(0," + (-offset).toFixed(1) + "px,0)";
        });
      }

      scrubs.forEach(({ el, words }) => {
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
        const lit = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle("is-lit", i < lit || reduce));
      });

      if (hs && isDesktop()) {
        const r = hs.getBoundingClientRect();
        const dist = hsTrack.scrollWidth - window.innerWidth;
        const p = Math.min(1, Math.max(0, -r.top / (hs.offsetHeight - vh)));
        hsTrack.style.transform = "translate3d(" + (-p * dist).toFixed(1) + "px,0,0)";
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- 7. Slider del hero ---------- */
  const hero = document.querySelector("[data-hero]");
  if (hero) {
    const slides = [...hero.querySelectorAll(".hero__slide")];
    const bars = hero.querySelector(".hero__bars");
    const countEl = hero.querySelector("[data-hero-count]");
    const TIME = 6500;
    hero.style.setProperty("--slide-time", TIME + "ms");
    bars.innerHTML = slides.map((_, i) => '<button class="hero__bar" type="button" aria-label="Ir a la diapositiva ' + (i + 1) + '" data-go="' + i + '"><i></i></button>').join("");
    const barEls = [...bars.children];
    let idx = 0, timer;

    function go(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => {
        s.classList.toggle("is-active", i === idx);
        s.setAttribute("aria-hidden", i !== idx);
        const title = s.querySelector("[data-split]");
        if (title) title.classList.toggle("is-in", i === idx);
      });
      barEls.forEach((b, i) => {
        b.classList.remove("is-active");
        b.classList.toggle("is-done", i < idx);
      });
      void bars.offsetWidth; // reinicia la animación de la barra
      barEls[idx].classList.add("is-active");
      countEl.textContent = String(idx + 1).padStart(2, "0");
      clearTimeout(timer);
      if (!reduce) timer = setTimeout(() => go(idx + 1), TIME);
    }
    hero.querySelectorAll("[data-split]").forEach((t) => t.setAttribute("data-split-manual", ""));
    hero.addEventListener("click", (e) => {
      const b = e.target.closest("[data-go]");
      if (b) go(Number(b.dataset.go));
      if (e.target.closest("[data-prev]")) go(idx - 1);
      if (e.target.closest("[data-next]")) go(idx + 1);
    });
    // Deslizar con el dedo en celular
    let x0 = null;
    hero.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    // Arranca cuando termina la pantalla de carga
    const preloading = pre && !pre.classList.contains("is-gone");
    setTimeout(() => go(0), preloading ? 2100 : 450);

    // La prenda sigue un poco al mouse
    if (finePointer && !reduce) {
      hero.addEventListener("mousemove", (e) => {
        const dx = (e.clientX / window.innerWidth - 0.5) * 30;
        const dy = (e.clientY / window.innerHeight - 0.5) * 30;
        hero.querySelectorAll(".hero__art-mouse").forEach((m) => {
          m.style.transform = "translate3d(" + dx + "px," + dy + "px,0) rotate(" + dx * 0.15 + "deg)";
        });
      });
    }
  }

  /* ---------- 8. Botones magnéticos + 9. Cursor (solo PC) ---------- */
  if (finePointer && !reduce) {
    document.addEventListener("mousemove", (e) => {
      const b = e.target.closest(".btn, .hero__arrow, .icon-btn, .wa-float");
      document.querySelectorAll(".is-magnet").forEach((m) => {
        if (m !== b) { m.style.transform = ""; m.classList.remove("is-magnet"); }
      });
      if (!b) return;
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.25;
      const y = (e.clientY - r.top - r.height / 2) * 0.35;
      b.classList.add("is-magnet");
      b.style.transform = "translate(" + x + "px," + y + "px)";
    });

    root.classList.add("has-cursor");
    const dot = document.querySelector(".cursor");
    const ring = document.querySelector(".cursor-ring");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
      const hot = e.target.closest("a, button, [data-cursor], select, input, label");
      ring.classList.toggle("is-hover", !!hot && !e.target.closest("input, select, textarea"));
    });
    document.addEventListener("mouseleave", () => ring.classList.add("is-hidden"));
    document.addEventListener("mouseenter", () => ring.classList.remove("is-hidden"));
    (function loop() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.transform = "translate(" + rx + "px," + ry + "px)";
      requestAnimationFrame(loop);
    })();
  }
})();
