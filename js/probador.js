/* =========================================================
   ELOHIM · PROBADOR VIRTUAL 3D  (probador.html)
   ---------------------------------------------------------
   - Maniquí 3D estilizado (mujer / hombre), siempre vestido.
   - Se gira 360° con el dedo o el mouse (Three.js).
   - La camiseta se construye con las MEDIDAS REALES de la guía
     de tallas (products.js → BASES), así el cliente ve si le
     queda ajustada, ideal u holgada según su estatura y contextura.
   - Preparado para sumar zapatos y accesorios en el futuro
     (ver SLOTS más abajo).
   ========================================================= */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const E = window.ELOHIM;
const { COLORS, BASES, COLLECTIONS, money, media, esc, sizesFor } = E;
// En el probador solo prendas (las gorras y accesorios no se prueban en el maniquí)
const PRODUCTS = E.PRODUCTS.filter((p) => p.category !== "accesorios");
const root = document.querySelector("[data-vt]");

/* ---------------------------------------------------------
   ESTADO
   --------------------------------------------------------- */
const params = new URLSearchParams(location.search);
const first = PRODUCTS.find((p) => p.id === params.get("id")) || PRODUCTS.find((p) => p.stock) || PRODUCTS[0];
const state = {
  gender: params.get("g") === "hombre" ? "hombre" : "mujer",
  productId: first.id,
  color: first.colors.includes(params.get("color")) ? params.get("color") : first.colors[0],
  size: null,
  height: params.get("g") === "hombre" ? 174 : 162,
  build: "media",
  chest: null,       // contorno de pecho en cm (opcional)
  heightTouched: false,
  query: ""
};
const product = () => E.getProduct(state.productId);
const base = () => BASES[product().base] || BASES.oversize;

/* ---------------------------------------------------------
   MEDIDAS Y TALLA RECOMENDADA
   --------------------------------------------------------- */
const BUILD_ADJ = { delgada: -7, media: 0, robusta: 9 };
function chestCm() {
  if (state.chest && state.chest > 60 && state.chest < 160) return state.chest;
  return Math.round((state.gender === "hombre" ? 0.53 : 0.52) * state.height + BUILD_ADJ[state.build]);
}
// Holgura ideal (cm de tela extra alrededor del pecho)
const EASE = { oversize: [16, 34], acidwash: [16, 34], regular: [6, 16] };
function fitFor(sizeKey) {
  const g = base().guide[sizeKey];
  if (!g) return null;
  const garment = g[1] * 2;                 // ancho × 2 = contorno de la prenda
  const ease = garment - chestCm();
  const [lo, hi] = EASE[product().base] || EASE.oversize;
  const label = ease < lo ? "Ajustada" : ease > hi ? "Holgada" : "Ideal";
  return { largo: g[0], ancho: g[1], garment, ease, label, lo, hi };
}
function recommended() {
  const sizes = sizesFor(product(), state.color);
  const [lo] = EASE[product().base] || EASE.oversize;
  return sizes.find((s) => { const f = fitFor(s); return f && f.ease >= lo; }) || sizes[sizes.length - 1];
}

/* ---------------------------------------------------------
   ESCENA 3D
   --------------------------------------------------------- */
const stage = root.querySelector("[data-vt-stage]");
const canvasWrap = root.querySelector("[data-vt-canvas]");
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch (e) {
  root.querySelector("[data-vt-fallback]").hidden = false;
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
canvasWrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
camera.position.set(0, 1.0, 4.6);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 2.2;
controls.maxDistance = 6;
// Pudor: la cámara no puede bajar por debajo del horizonte ni mirar desde abajo
controls.minPolarAngle = Math.PI * 0.36;
controls.maxPolarAngle = Math.PI * 0.52;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.6;
controls.addEventListener("start", () => setAutoRotate(false));

// Luces
scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c2e6, 1.15));
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(2.2, 4, 3);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.left = -1.2; key.shadow.camera.right = 1.2;
key.shadow.camera.top = 2.4; key.shadow.camera.bottom = -0.2;
key.shadow.bias = -0.0005;
scene.add(key);
const rim = new THREE.DirectionalLight(0x5b7cff, 1.4);
rim.position.set(-3, 2.5, -3);
scene.add(rim);
const fill = new THREE.DirectionalLight(0xdfe3f5, 0.6);
fill.position.set(-2.5, 1.5, 2.5);
scene.add(fill);

// Pedestal giratorio
const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(0.62, 0.66, 0.07, 64),
  new THREE.MeshStandardMaterial({ color: 0xf7f8fc, roughness: 0.35, metalness: 0.05 })
);
pedestal.position.y = -0.035;
pedestal.receiveShadow = true;
scene.add(pedestal);
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(0.645, 0.006, 8, 96),
  new THREE.MeshStandardMaterial({ color: 0x1336f0, emissive: 0x1336f0, emissiveIntensity: 0.6 })
);
ring.rotation.x = Math.PI / 2;
ring.position.y = 0.002;
scene.add(ring);

const figure = new THREE.Group();   // maniquí + ropa
scene.add(figure);

/* ---------------------------------------------------------
   MATERIALES
   --------------------------------------------------------- */
const MAT = {
  skin: new THREE.MeshStandardMaterial({ color: 0xcdd3e6, roughness: 0.5, metalness: 0.08 }),
  pants: new THREE.MeshStandardMaterial({ color: 0x1b2340, roughness: 0.92 }),
  shoes: new THREE.MeshStandardMaterial({ color: 0xf4f5f9, roughness: 0.6 }),
  sole: new THREE.MeshStandardMaterial({ color: 0x1336f0, roughness: 0.6 })
};

/* ---------------------------------------------------------
   MANIQUÍ (estilizado, sin rostro ni anatomía)
   --------------------------------------------------------- */
const ELLIPSE = 0.72; // el torso es ovalado (más ancho que profundo)
let body = null;      // datos del cuerpo actual

function bodyProfile(g, h, rc) {
  const m = g === "hombre";
  const P = (fy, fr) => [fy * h, fr * rc];
  return [
    P(0.455, m ? 0.80 : 0.86), P(0.50, m ? 0.95 : 1.04), P(0.53, m ? 0.97 : 1.06),
    P(0.61, m ? 0.86 : 0.80), P(0.67, m ? 0.94 : 0.89), P(0.72, m ? 1.0 : 0.96),
    P(0.75, m ? 1.0 : 0.94), P(0.785, m ? 0.93 : 0.86), P(0.805, m ? 0.74 : 0.68),
    P(0.822, m ? 0.46 : 0.42), P(0.835, m ? 0.31 : 0.29)
  ];
}
function radiusAt(profile, y) {
  if (y <= profile[0][0]) return profile[0][1];
  for (let i = 1; i < profile.length; i++) {
    const [y1, r1] = profile[i];
    const [y0, r0] = profile[i - 1];
    if (y <= y1) return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0);
  }
  return profile[profile.length - 1][1];
}
function lathe(profile, segments, phiStart) {
  const curve = new THREE.SplineCurve(profile.map(([y, r]) => new THREE.Vector2(r, y)));
  return new THREE.LatheGeometry(curve.getPoints(70), segments || 72, phiStart || 0, Math.PI * 2);
}
/* Lathe con puntos repartidos parejo en altura: así la textura (estampado)
   cae exactamente a la altura que calculamos. */
function evenLathe(profile, n, segments, phiStart) {
  const y0 = profile[0][0], y1 = profile[profile.length - 1][0];
  let pts = [];
  for (let i = 0; i < n; i++) {
    const y = y0 + ((y1 - y0) * i) / (n - 1);
    pts.push([y, radiusAt(profile, y)]);
  }
  // Suaviza las esquinas del perfil
  for (let pass = 0; pass < 3; pass++) {
    pts = pts.map((p, i) => (i === 0 || i === pts.length - 1) ? p : [p[0], (pts[i - 1][1] + p[1] * 2 + pts[i + 1][1]) / 4]);
  }
  return new THREE.LatheGeometry(pts.map(([y, r]) => new THREE.Vector2(r, y)), segments, phiStart, Math.PI * 2);
}
function mesh(geo, mat, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}
function disposeGroup(g) {
  g.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material && o.material.map) o.material.map.dispose();
  });
}

let mannequin = null;
function buildMannequin() {
  if (mannequin) { figure.remove(mannequin); disposeGroup(mannequin); }
  const g = state.gender;
  const m = g === "hombre";
  const h = state.height / 100;
  const chest = chestCm() / 100;
  const rc = chest / (Math.PI * (1 + ELLIPSE));
  const profile = bodyProfile(g, h, rc);
  const grp = new THREE.Group();

  // Torso
  const torso = mesh(lathe(profile), MAT.skin);
  torso.scale.z = ELLIPSE;
  grp.add(torso);

  // Jean (cadera + piernas)
  const hipPts = profile.filter(([y]) => y <= 0.625 * h).map(([y, r]) => [y, r + 0.006]);
  const pantsTop = mesh(lathe(hipPts), MAT.pants);
  pantsTop.scale.z = ELLIPSE + 0.02;
  grp.add(pantsTop);
  const legX = rc * (m ? 0.47 : 0.5);
  const legTop = 0.49 * h, legBottom = 0.055 * h;
  [-1, 1].forEach((side) => {
    const leg = mesh(new THREE.CylinderGeometry(rc * (m ? 0.5 : 0.52), rc * 0.31, legTop - legBottom, 28), MAT.pants);
    leg.position.set(side * legX, (legTop + legBottom) / 2, 0);
    grp.add(leg);
    const shoe = mesh(new THREE.CapsuleGeometry(0.045 * (h / 1.7), 0.12 * (h / 1.7), 8, 18), MAT.shoes);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(side * legX, 0.045, 0.035);
    grp.add(shoe);
    const sole = mesh(new THREE.BoxGeometry(0.095 * (h / 1.7), 0.014, 0.22 * (h / 1.7)), MAT.sole);
    sole.position.set(side * legX, 0.008, 0.035);
    grp.add(sole);
  });

  // Brazos (en grupos que salen del hombro)
  const shoulderX = rc * (m ? 1.04 : 0.98);
  const shoulderY = 0.79 * h;
  const armR = rc * (m ? 0.27 : 0.24);
  const arms = [];
  [-1, 1].forEach((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * shoulderX, shoulderY, 0);
    arm.rotation.z = side * 0.2;
    const upper = mesh(new THREE.CapsuleGeometry(armR, 0.15 * h, 8, 18), MAT.skin);
    upper.position.y = -0.09 * h;
    const fore = mesh(new THREE.CapsuleGeometry(armR * 0.84, 0.14 * h, 8, 18), MAT.skin);
    fore.position.y = -0.25 * h;
    const hand = mesh(new THREE.SphereGeometry(armR * 1.05, 18, 14), MAT.skin);
    hand.scale.set(0.8, 1.35, 0.55);
    hand.position.y = -0.355 * h;
    arm.add(upper, fore, hand);
    grp.add(arm);
    arms.push(arm);
  });

  // Cuello y cabeza (sin rostro)
  const neck = mesh(new THREE.CylinderGeometry(rc * 0.26, rc * 0.29, 0.05 * h, 24), MAT.skin);
  neck.position.y = 0.852 * h;
  grp.add(neck);
  const head = mesh(new THREE.SphereGeometry(0.064 * h, 40, 30), MAT.skin);
  head.scale.set(0.88, 1.12, 0.98);
  head.position.y = 0.925 * h;
  grp.add(head);
  if (!m) {
    const bun = mesh(new THREE.SphereGeometry(0.03 * h, 24, 18), MAT.skin);
    bun.position.set(0, 0.952 * h, -0.052 * h);
    grp.add(bun);
  }

  figure.add(grp);
  mannequin = grp;
  body = { h, rc, chest, profile, arms, armR, shoulderY };
  controls.target.set(0, h * (isNarrow() ? 0.45 : 0.52), 0);
}
// En pantallas angostas (celular) la cámara se aleja para que entre todo el cuerpo
const isNarrow = () => camera.aspect < 0.8;
function homeView() {
  const narrow = isNarrow();
  controls.target.set(0, body.h * (narrow ? 0.45 : 0.52), 0);
  camera.position.set(0, body.h * (narrow ? 0.56 : 0.6), narrow ? 6.1 : 4.6);
  controls.maxDistance = narrow ? 7.5 : 6;
}

/* ---------------------------------------------------------
   CAMISETA (con medidas reales de la guía)
   --------------------------------------------------------- */
let shirt = null;
const logoImg = new Image();
logoImg.src = window.ELOHIM_CONFIG.logo || "";
logoImg.onload = () => buildShirt(false);

function shirtTexture(p, colorKey, map) {
  const c = COLORS[colorKey] || COLORS.blanco;
  const W = 2048, H = 1024;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = c.hex;
  ctx.fillRect(0, 0, W, H);
  // Textura de tela (puntitos muy suaves)
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.035)";
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  }
  const ink = c.ink;
  const vy = (y) => (1 - (y - map.hemY) / (map.collarY - map.hemY)) * H;
  const print = (p.print || "ELOHIM").toUpperCase();

  // FRENTE: diseño pequeño en el pecho (u = 0.75 es el frente)
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "800 40px Montserrat, Arial, sans-serif";
  const fx = W * 0.805, fy = vy(map.chestY);
  ctx.fillText(print, fx, fy, 170);
  ctx.fillRect(fx - 24, fy + 30, 48, 3);

  // ESPALDA: diseño grande (u = 0.25 es la espalda)
  const bx = W * 0.25;
  const by = vy(map.backY);
  let size = 170;
  ctx.font = "800 " + size + "px Montserrat, Arial, sans-serif";
  const bw = ctx.measureText(print).width;
  if (bw > 560) { size = Math.floor(size * 560 / bw); ctx.font = "800 " + size + "px Montserrat, Arial, sans-serif"; }
  ctx.fillText(print, bx, by);
  if (p.verse) {
    ctx.font = "italic 36px 'Playfair Display', Georgia, serif";
    ctx.fillText(p.verse, bx, by + size * 0.62 + 26);
  }
  // Logo ELOHIM bajo el cuello (teñido al color de la tinta)
  if (logoImg.complete && logoImg.naturalWidth) {
    const lw = 190, lh = lw * (logoImg.naturalHeight / logoImg.naturalWidth);
    const tmp = document.createElement("canvas");
    tmp.width = lw; tmp.height = lh;
    const t = tmp.getContext("2d");
    t.drawImage(logoImg, 0, 0, lw, lh);
    t.globalCompositeOperation = "source-in";
    t.fillStyle = ink;
    t.fillRect(0, 0, lw, lh);
    ctx.globalAlpha = 0.9;
    ctx.drawImage(tmp, bx - lw / 2, vy(map.collarY) + 40);
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

function buildShirt(animate = true) {
  if (!body) return;
  if (shirt) {
    figure.remove(shirt.torso);
    shirt.sleeves.forEach((s) => s.parent && s.parent.remove(s));
    disposeGroup(shirt.torso);
    shirt.sleeves.forEach(disposeGroup);
  }
  const p = product();
  const fit = fitFor(state.size) || fitFor(recommended());
  const { h, rc, profile } = body;
  const over = p.base !== "regular";
  const garmentCirc = fit.garment / 100;
  const rs = Math.max(garmentCirc / (Math.PI * (1 + 0.74)), rc * 1.03);
  const neckR = rc * 0.3;
  const collarY = 0.832 * h;
  const shoulderTopY = 0.812 * h;
  const hemY = Math.max(0.36 * h, shoulderTopY + 0.02 - fit.largo / 100);
  const R = (y, k) => Math.max(rs * k, radiusAt(profile, y) + 0.012);
  const pts = [
    [hemY, R(hemY, 0.985)],
    [(hemY + 0.66 * h) / 2, R((hemY + 0.66 * h) / 2, 0.98)],
    [0.66 * h, R(0.66 * h, 0.99)],
    [0.72 * h, R(0.72 * h, 1)],
    [0.755 * h, R(0.755 * h, 1)],
    [0.785 * h, over ? R(0.785 * h, 0.96) : R(0.785 * h, 0.88)],
    [0.805 * h, over ? Math.max(rs * 0.8, radiusAt(profile, 0.805 * h) + 0.014) : radiusAt(profile, 0.805 * h) + 0.014],
    [0.822 * h, radiusAt(profile, 0.822 * h) + 0.015],
    [collarY, neckR * 1.22]
  ];
  const map = { hemY, collarY, chestY: 0.75 * h, backY: 0.68 * h };
  const mat = new THREE.MeshStandardMaterial({
    map: shirtTexture(p, state.color, map), roughness: 0.82, metalness: 0, side: THREE.DoubleSide
  });
  const plain = new THREE.MeshStandardMaterial({ color: (COLORS[state.color] || COLORS.blanco).hex, roughness: 0.85, side: THREE.DoubleSide });

  const torso = new THREE.Group();
  // phiStart = π/2 → el frente queda en u = 0.75 y la espalda en u = 0.25
  const tm = mesh(evenLathe(pts, 90, 96, Math.PI / 2), mat);
  tm.scale.z = 0.76;
  torso.add(tm);
  const collar = mesh(new THREE.TorusGeometry(neckR * 1.22, 0.009, 10, 60), plain);
  collar.rotation.x = Math.PI / 2;
  collar.scale.y = 0.78;
  collar.position.y = collarY;
  torso.add(collar);
  const hem = mesh(new THREE.TorusGeometry(pts[0][1], 0.005, 8, 80), plain);
  hem.rotation.x = Math.PI / 2;
  hem.scale.y = 0.76;
  hem.position.y = hemY + 0.004;
  torso.add(hem);
  figure.add(torso);

  // Mangas (van dentro del grupo de cada brazo)
  const ratio = THREE.MathUtils.clamp(garmentCirc / body.chest, 0.95, 1.5);
  const sleeveLen = (over ? 0.25 : 0.19) * Math.sqrt(fit.ancho / 58);
  const rTop = body.armR + (over ? 0.03 : 0.016) * ratio;
  const rBot = rTop * (over ? 0.95 : 0.86);
  const sleeves = body.arms.map((arm) => {
    const s = new THREE.Group();
    const tube = mesh(new THREE.CylinderGeometry(rTop, rBot, sleeveLen, 32, 1, true), plain);
    tube.position.y = -sleeveLen / 2;
    // Hombro suave (media esfera aplanada para que no se vea "inflado")
    const cap = mesh(new THREE.SphereGeometry(rTop, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), plain);
    cap.scale.y = 0.45;
    const cuff = mesh(new THREE.TorusGeometry(rBot, 0.004, 8, 40), plain);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -sleeveLen + 0.002;
    s.add(tube, cap, cuff);
    arm.add(s);
    return s;
  });

  shirt = { torso, sleeves };

  // Animación: la camiseta "cae" sobre el maniquí
  if (animate) {
    const start = performance.now();
    const items = [torso, ...sleeves];
    items.forEach((o) => { o.userData.y0 = o.position.y; });
    (function drop(t) {
      const k = Math.min(1, (t - start) / 550);
      const e = 1 - Math.pow(1 - k, 3);
      items.forEach((o) => {
        o.position.y = o.userData.y0 + (1 - e) * 0.18;
        o.scale.setScalar(1 + (1 - e) * 0.06);
      });
      if (k < 1) requestAnimationFrame(drop);
    })(start);
  }
}

/* ---------------------------------------------------------
   PRÓXIMAMENTE: zapatos y accesorios
   Cada "slot" tendrá su propia función build (como buildShirt).
   --------------------------------------------------------- */
const SLOTS = { camiseta: true, zapatos: false, accesorios: false };

/* ---------------------------------------------------------
   RENDER LOOP + TAMAÑO
   --------------------------------------------------------- */
function resize() {
  const r = canvasWrap.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / Math.max(1, r.height);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvasWrap);
resize();

let visible = true;
new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(stage);
renderer.setAnimationLoop(() => {
  if (!visible) return;
  controls.update();
  renderer.render(scene, camera);
});

/* ---------------------------------------------------------
   CONTROLES DEL VISOR
   --------------------------------------------------------- */
const autoBtn = root.querySelector("[data-vt-auto]");
function setAutoRotate(on) {
  controls.autoRotate = on;
  autoBtn.classList.toggle("is-on", on);
  autoBtn.setAttribute("aria-pressed", on);
}
function viewFrom(angle) {
  setAutoRotate(false);
  const dist = camera.position.distanceTo(controls.target);
  const startA = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
  let delta = angle - startA;
  delta = Math.atan2(Math.sin(delta), Math.cos(delta));
  const y = camera.position.y;
  const t0 = performance.now();
  (function step(t) {
    const k = Math.min(1, (t - t0) / 700);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const a = startA + delta * e;
    camera.position.set(controls.target.x + Math.sin(a) * dist, y, controls.target.z + Math.cos(a) * dist);
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}
root.addEventListener("click", (e) => {
  const b = e.target.closest("[data-vt-action]");
  if (!b) return;
  const a = b.dataset.vtAction;
  if (a === "auto") setAutoRotate(!controls.autoRotate);
  if (a === "front") viewFrom(0);
  if (a === "back") viewFrom(Math.PI);
  if (a === "reset") {
    homeView();
    setAutoRotate(true);
  }
  if (a === "soon") window.toast && window.toast("Próximamente: " + b.dataset.label + " 👟");
});

/* ---------------------------------------------------------
   INTERFAZ (paneles)
   --------------------------------------------------------- */
const $ = (s) => root.querySelector(s);

function renderList() {
  const q = state.query.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const list = PRODUCTS.filter((p) => !q || (p.name + " " + p.collection).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(q));
  $("[data-vt-list]").innerHTML = list.map((p) =>
    '<div class="vt-item' + (p.id === state.productId ? " is-active" : "") + '">' +
      '<button class="vt-item__pick" type="button" data-vt-pick="' + p.id + '" aria-label="Probar ' + esc(p.name) + '">' +
        '<span class="vt-item__img">' + media(p, p.colors[0], 0) + "</span>" +
        '<span class="vt-item__txt"><small>' + (COLLECTIONS.find((c) => c.id === p.collection) || {}).name + "</small><strong>" + esc(p.name) + "</strong><em>" + money(p.price) + "</em></span>" +
      "</button>" +
      '<button class="pcard__fav' + (window.Favs && window.Favs.has(p.id) ? " is-fav" : "") + '" type="button" data-fav="' + p.id + '" aria-label="Guardar en favoritos"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/></svg></button>' +
    "</div>"
  ).join("") || '<p class="muted" style="padding:20px 4px">No encontramos esa prenda.</p>';
}

function renderLook() {
  const p = product();
  const rec = recommended();
  if (!state.size || !sizesFor(p, state.color).includes(state.size)) state.size = rec;
  const fit = fitFor(state.size);

  $("[data-vt-look-img]").innerHTML = media(p, state.color, 0);
  $("[data-vt-look-col]").textContent = (COLLECTIONS.find((c) => c.id === p.collection) || {}).name + " · " + base().name;
  $("[data-vt-look-name]").textContent = p.name;
  $("[data-vt-look-price]").textContent = money(p.price);
  $("[data-vt-look-link]").href = "producto.html?id=" + p.id;

  // Colores (en el panel y junto al visor)
  const swatch = (c) => '<button class="color-btn' + (c === state.color ? " is-active" : "") + '" type="button" data-vt-color="' + c + '" aria-label="' + COLORS[c].name + '"><span style="background:' + COLORS[c].hex + '"></span></button>';
  $("[data-vt-colors]").innerHTML = p.colors.map(swatch).join("");
  $("[data-vt-stage-colors]").innerHTML = p.colors.map(swatch).join("");
  $("[data-vt-color-name]").textContent = COLORS[state.color].name;

  // Tallas
  $("[data-vt-sizes]").innerHTML = sizesFor(p, state.color).map((s) =>
    '<button class="size-btn' + (s === state.size ? " is-active" : "") + '" type="button" data-vt-size="' + s + '">' + s +
    (s === rec ? '<i class="vt-rec">Tu talla</i>' : "") + "</button>"
  ).join("");

  // Resultado de "¿Me queda?"
  $("[data-vt-rec]").textContent = rec;
  $("[data-vt-fit-label]").textContent = fit.label;
  $("[data-vt-fit-label]").dataset.fit = fit.label;
  // Medidor: zona verde = holgura ideal para este tipo de camiseta
  const span = fit.hi + 22;
  const pct = (v) => THREE.MathUtils.clamp((v + 6) / span * 100, 2, 98);
  const meter = $("[data-vt-meter]");
  meter.style.setProperty("--pos", pct(fit.ease) + "%");
  meter.style.setProperty("--lo", pct(fit.lo) + "%");
  meter.style.setProperty("--hi", pct(fit.hi) + "%");
  const hipRatio = (0.812 * state.height + 2 - fit.largo) / state.height;
  const length = hipRatio > 0.55 ? "a la cintura" : hipRatio > 0.47 ? "a la cadera" : "debajo de la cadera (largo oversize)";
  $("[data-vt-fit-text]").textContent =
    "Talla " + state.size + ": " + fit.ancho + " cm de ancho × " + fit.largo + " cm de largo. " +
    "Te queda " + fit.label.toLowerCase() + " (" + (fit.ease >= 0 ? "+" : "") + Math.round(fit.ease) + " cm de holgura en el pecho) y te llega " + length + ".";
  $("[data-vt-chest-est]").textContent = state.chest ? "" : "Pecho estimado: " + chestCm() + " cm";

  // Botones de compra
  const addBtn = $("[data-vt-add]");
  addBtn.disabled = !p.stock;
  addBtn.textContent = p.stock ? "Agregar al carrito" : "Agotado";
  $("[data-vt-buy]").disabled = !p.stock;

  // Recomendados
  const recs = PRODUCTS.filter((x) => x.id !== p.id && (x.collection === p.collection || x.colors.includes(state.color))).slice(0, 3);
  $("[data-vt-recs]").innerHTML = recs.map((x) =>
    '<button class="vt-rec-item" type="button" data-vt-pick="' + x.id + '"><span>' + media(x, x.colors[0], 0) + "</span><strong>" + esc(x.name) + "</strong><small>" + money(x.price) + "</small></button>"
  ).join("");
}

function update(rebuildBody) {
  if (rebuildBody) buildMannequin();
  buildShirt(true);
  renderLook();
}

/* Eventos de la interfaz */
root.addEventListener("click", (e) => {
  const pick = e.target.closest("[data-vt-pick]");
  if (pick) {
    const p = E.getProduct(pick.dataset.vtPick);
    state.productId = p.id;
    state.color = p.colors[0];
    state.size = null;
    renderList();
    update(false);
    if (window.innerWidth < 1000) stage.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const col = e.target.closest("[data-vt-color]");
  if (col) { state.color = col.dataset.vtColor; update(false); return; }
  const sz = e.target.closest("[data-vt-size]");
  if (sz) { state.size = sz.dataset.vtSize; update(false); return; }
  const g = e.target.closest("[data-vt-gender]");
  if (g) {
    state.gender = g.dataset.vtGender;
    root.querySelectorAll("[data-vt-gender]").forEach((x) => x.classList.toggle("is-active", x === g));
    if (!state.heightTouched) { state.height = state.gender === "hombre" ? 174 : 162; syncHeight(); }
    state.size = null;
    update(true);
    return;
  }
  const b = e.target.closest("[data-vt-build]");
  if (b) {
    state.build = b.dataset.vtBuild;
    root.querySelectorAll("[data-vt-build]").forEach((x) => x.classList.toggle("is-active", x === b));
    state.size = null;
    update(true);
  }
});

const heightInput = $("[data-vt-height]");
const heightOut = $("[data-vt-height-out]");
function syncHeight() { heightInput.value = state.height; heightOut.textContent = state.height + " cm"; }
let ht;
heightInput.addEventListener("input", () => {
  state.height = Number(heightInput.value);
  state.heightTouched = true;
  heightOut.textContent = state.height + " cm";
  clearTimeout(ht);
  ht = setTimeout(() => { state.size = null; update(true); }, 120);
});
$("[data-vt-chest]").addEventListener("change", (e) => {
  state.chest = Number(e.target.value) || null;
  state.size = null;
  update(true);
});
$("[data-vt-search]").addEventListener("input", (e) => { state.query = e.target.value.trim(); renderList(); });

$("[data-vt-add]").addEventListener("click", () => { window.Cart.add(state.productId, state.size, state.color, 1); window.Cart.open(); });
$("[data-vt-buy]").addEventListener("click", () => { window.Cart.add(state.productId, state.size, state.color, 1); location.href = "checkout.html"; });

/* Inicio */
root.querySelectorAll("[data-vt-gender]").forEach((x) => x.classList.toggle("is-active", x.dataset.vtGender === state.gender));
syncHeight();
renderList();
buildMannequin();
homeView();
renderLook();
buildShirt(true);
document.fonts && document.fonts.ready.then(() => buildShirt(false));
root.classList.add("is-ready");
