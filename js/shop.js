/* =========================================================
   ELOHIM · TIENDA
   - Inicio: "Nuevos lanzamientos" con pestañas
   - tienda.html: catálogo con búsqueda, filtros y orden
   ========================================================= */
(function () {
  const { PRODUCTS, CATEGORIES, SOON, COLLECTIONS, COLORS, BASES, typeIn, card, soonCard, priceOf } = window.ELOHIM;
  // Un diseño entra en una categoría si alguno de sus tipos de camiseta pertenece a ella
  const inCat = (p, cat) => cat === "all" || p.types.some((t) => BASES[t].category === cat);
  const cardIn = (p, cat, d) => card(p, d, cat === "all" ? null : typeIn(p, cat));
  const refresh = () => window.ElohimAnim && window.ElohimAnim.refresh();

  /* ---------- INICIO: pestañas de productos ---------- */
  const homeGrid = document.querySelector("[data-home-grid]");
  const homeTabs = document.querySelector("[data-home-tabs]");
  if (homeGrid && homeTabs) {
    const used = Object.entries(CATEGORIES).filter(([k]) => PRODUCTS.some((p) => inCat(p, k)));
    const tabs = [["all", "Todo"]].concat(used.map(([k, v]) => [k, v]));
    homeTabs.innerHTML = tabs.map(([k, v], i) => '<button class="tab' + (i === 0 ? " is-active" : "") + '" type="button" role="tab" data-tab="' + k + '">' + v + "</button>").join("");

    const show = (cat) => {
      const list = PRODUCTS.filter((p) => inCat(p, cat)).slice(0, 8);
      homeGrid.innerHTML = list.map((p, i) => cardIn(p, cat, (i % 4) * 0.08)).join("");
      refresh();
    };
    homeTabs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tab]");
      if (!b) return;
      homeTabs.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-active", t === b));
      show(b.dataset.tab);
    });
    show("all");
  }

  /* ---------- TIENDA: catálogo con filtros ---------- */
  const shop = document.querySelector("[data-shop]");
  if (!shop) return;

  const params = new URLSearchParams(location.search);
  const state = {
    cat: params.get("cat") || "all",
    col: params.get("col") || "all",
    size: "all",
    color: "all",
    sort: "featured",
    q: params.get("q") || "",
    tag: params.get("tag") || "all" // campañas: mujer, nueva, navidad
  };

  const grid = shop.querySelector("[data-shop-grid]");
  const cats = shop.querySelector("[data-shop-cats]");
  const count = shop.querySelector("[data-shop-count]");
  const fSize = shop.querySelector("[data-filter-size]");
  const fColor = shop.querySelector("[data-filter-color]");
  const fCol = shop.querySelector("[data-filter-col]");
  const fSort = shop.querySelector("[data-filter-sort]");
  const fQ = shop.querySelector("[data-filter-q]");

  // Opciones de filtros generadas desde el catálogo
  cats.innerHTML = [["all", "Todo"]].concat(Object.entries(CATEGORIES).filter(([k]) => PRODUCTS.some((p) => inCat(p, k)) || SOON.some((x) => x.cat === k)))
    .map(([k, v]) => '<button class="chip' + (state.cat === k ? " is-active" : "") + '" type="button" data-cat="' + k + '">' + v + "</button>").join("");
  const allSizes = [...new Set(PRODUCTS.flatMap((p) => p.sizes))];
  fSize.innerHTML += allSizes.map((s) => '<option value="' + s + '">' + s + "</option>").join("");
  const usedColors = [...new Set(PRODUCTS.flatMap((p) => p.colors))];
  fColor.innerHTML += usedColors.map((c) => '<option value="' + c + '">' + COLORS[c].name + "</option>").join("");
  fCol.innerHTML += COLLECTIONS.map((c) => '<option value="' + c.id + '">' + c.name + "</option>").join("");
  fCol.value = state.col;
  fQ.value = state.q;

  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  function apply() {
    let list = PRODUCTS.filter((p) =>
      inCat(p, state.cat) &&
      (state.col === "all" || p.collection === state.col) &&
      (state.tag === "all" || p.tags.includes(state.tag)) &&
      (state.size === "all" || p.sizes.includes(state.size)) &&
      (state.color === "all" || p.colors.includes(state.color)) &&
      (!state.q || norm(p.name + " " + p.collection + " " + CATEGORIES[p.category] + " " + p.print).includes(norm(state.q)))
    );
    const priceIn = (p) => priceOf(p, state.cat === "all" ? p.base : typeIn(p, state.cat));
    if (state.sort === "price-asc") list.sort((a, b) => (priceIn(a) ?? 1e9) - (priceIn(b) ?? 1e9));
    if (state.sort === "price-desc") list.sort((a, b) => (priceIn(b) ?? -1) - (priceIn(a) ?? -1));
    if (state.sort === "new") list.sort((a, b) => b.isNew - a.isNew);
    // Los agotados siempre al final
    list.sort((a, b) => b.stock - a.stock);

    // Prendas "Próximamente" (solo sin filtros extra)
    const plain = state.col === "all" && state.tag === "all" && state.size === "all" && state.color === "all" && !state.q;
    const soon = plain ? SOON.filter((x) => state.cat === "all" || x.cat === state.cat) : [];

    count.textContent = !list.length && soon.length ? soon.length + " próximamente" : list.length + (list.length === 1 ? " producto" : " productos") + (soon.length ? " · " + soon.length + " próximamente" : "");
    grid.innerHTML = list.length || soon.length
      ? list.map((p, i) => cardIn(p, state.cat, (i % 4) * 0.07)).join("") + soon.map((x, i) => soonCard(x, (i % 4) * 0.07)).join("")
      : '<div class="empty-state" style="grid-column:1/-1"><p>No encontramos prendas con esos filtros.</p><button class="btn btn--outline" type="button" data-reset>Ver toda la tienda</button></div>';
    refresh();

    // Mantiene los filtros en la URL (se puede compartir el enlace)
    const u = new URLSearchParams();
    if (state.cat !== "all") u.set("cat", state.cat);
    if (state.col !== "all") u.set("col", state.col);
    if (state.q) u.set("q", state.q);
    if (state.tag !== "all") u.set("tag", state.tag);
    history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : ""));
  }

  cats.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    state.cat = b.dataset.cat;
    cats.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === b));
    apply();
  });
  fSize.addEventListener("change", () => { state.size = fSize.value; apply(); });
  fColor.addEventListener("change", () => { state.color = fColor.value; apply(); });
  fCol.addEventListener("change", () => { state.col = fCol.value; apply(); });
  fSort.addEventListener("change", () => { state.sort = fSort.value; apply(); });
  let t;
  fQ.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { state.q = fQ.value.trim(); apply(); }, 220); });

  shop.addEventListener("click", (e) => {
    if (!e.target.closest("[data-reset]")) return;
    Object.assign(state, { cat: "all", col: "all", size: "all", color: "all", q: "", tag: "all" });
    fSize.value = fColor.value = fCol.value = "all";
    fQ.value = "";
    cats.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c.dataset.cat === "all"));
    apply();
  });

  apply();
})();
