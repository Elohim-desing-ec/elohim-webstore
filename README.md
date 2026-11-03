# ELOHIM · Tienda web

## Cómo abrirla
Doble clic en `index.html`, o mejor, desde esta carpeta en la Terminal:
```
python3 -m http.server 8000
```
y abre http://localhost:8000

## Estructura (cada cosa en su archivo)

| Archivo | Qué contiene |
|---|---|
| **Páginas** | |
| `index.html` | Inicio: slider, lanzamientos, colecciones, propósito, versículo, valores, Instagram |
| `tienda.html` | Catálogo con búsqueda, filtros y orden |
| `producto.html` | Ficha de producto (`producto.html?id=...`) |
| `colecciones.html` | Reino, Identidad, Gracia, Luz, Fe |
| `nosotros.html` | Quiénes somos, historia, misión, visión, valores |
| `contacto.html` | Canales y formulario (abre WhatsApp) |
| `faq.html` | Preguntas frecuentes |
| `carrito.html` | Resumen del carrito |
| `checkout.html` | Finalizar compra (datos, entrega, pago) |
| `pedido.html` | Confirmación del pedido y "Mis pedidos" |
| `favoritos.html` | Prendas guardadas con ♡ |
| `probador.html` | Probador virtual 3D (mujer/hombre, 360°, talla ideal) |
| `politicas.html` | Envíos, cambios, privacidad, términos |
| **Estilos (css/)** | |
| `variables.css` | Colores, tipografías y medidas de la marca |
| `base.css` | Reset y estilos generales |
| `header-footer.css` | Menú, menú de celular, footer, botón WhatsApp |
| `components.css` | Botones, tarjetas de producto, carrito, formularios… |
| `animations.css` | Pantalla de carga, transiciones, apariciones, cursor |
| `pages.css` | Estilos específicos de cada página |
| `glass.css` | Efecto vidrio estilo iPhone |
| `checkout.css` | Checkout, pedidos y favoritos |
| `probador.css` | Probador 3D |
| **Lógica (js/)** | |
| `config.js` | ⚠️ WhatsApp, correo, horarios, logo |
| `products.js` | ⚠️ Productos, precios, tallas, colores, colecciones |
| `layout.js` | Header, menú y footer comunes a todas las páginas |
| `cart.js` | Carrito y mensaje de pedido |
| `shop.js` | Pestañas del inicio y filtros de la tienda |
| `product.js` | Ficha de producto |
| `pages.js` | FAQ, formularios, carrito, políticas |
| `animations.js` | Todas las animaciones |
| `favorites.js` | Favoritos ♡ |
| `checkout.js` | Checkout y envío del pedido (WhatsApp + correo) |
| `probador.js` | Probador 3D (Three.js) |

## Pendiente por completar
1. `js/config.js`: número de WhatsApp real (593…), correo, ciudad, horario.
2. `js/products.js`: productos **reales** (los actuales son de ejemplo).
3. Fotos: ponlas en `assets/img/` y agrégalas en `images` de cada producto.
4. Logo: ruta en `logo` de `config.js`.
5. Todo lo que esté entre `[corchetes]` (historia, envíos, pagos, políticas, guía de tallas).
