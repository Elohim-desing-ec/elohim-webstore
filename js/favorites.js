/* =========================================================
   ELOHIM · FAVORITOS (♡)
   El cliente guarda prendas para verlas después (favoritos.html).
   Se guarda en el navegador del cliente.
   ========================================================= */
(function () {
  const { getProduct, card } = window.ELOHIM;
  const KEY = "elohim_favs_v1";
  let memory = [];

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return memory; } };
  const save = (list) => {
    memory = list;
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* modo privado */ }
    render();
  };

  const Favs = {
    list: () => load().filter((id) => getProduct(id)),
    has: (id) => load().includes(id),
    toggle(id) {
      const list = load();
      const i = list.indexOf(id);
      if (i >= 0) { list.splice(i, 1); window.toast && window.toast("Quitado de favoritos"); }
      else { list.push(id); window.toast && window.toast("♡ Guardado en favoritos"); }
      save(list);
    }
  };
  window.Favs = Favs;

  function render() {
    const list = Favs.list();
    document.querySelectorAll("[data-fav-count]").forEach((b) => {
      b.textContent = list.length;
      b.classList.toggle("has-items", list.length > 0);
    });
    document.querySelectorAll("[data-fav]").forEach((b) => {
      const on = list.includes(b.dataset.fav);
      b.classList.toggle("is-fav", on);
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", on ? "Quitar de favoritos" : "Guardar en favoritos");
    });

    // Página favoritos.html
    const grid = document.querySelector("[data-fav-grid]");
    if (grid) {
      grid.innerHTML = list.length
        ? list.map((id, i) => card(getProduct(id), (i % 4) * 0.06)).join("")
        : '<div class="empty-state" style="grid-column:1/-1">' + window.ELOHIM_ICONS.heart +
          "<p>Aún no tienes favoritos. Toca el ♡ en cualquier prenda para guardarla aquí.</p>" +
          '<a class="btn" href="tienda.html">Explorar la tienda</a></div>';
      window.ElohimAnim && window.ElohimAnim.refresh();
    }
  }
  Favs.render = render;

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fav]");
    if (!b) return;
    e.preventDefault();
    Favs.toggle(b.dataset.fav);
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  });
  window.addEventListener("storage", (e) => { if (e.key === KEY) render(); });

  render();
})();
