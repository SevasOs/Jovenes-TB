# Cómo cambiar el aspecto

Todo está en `frontend/src`. Con `npm run dev` encendido, al guardar se actualiza el navegador.

## Colores: un archivo por pantalla (`theme/pages/`)

| Pantalla | Archivo |
|---|---|
| Menú y barra superior (común a todas) | `menu.css` |
| Inicio de sesión | `login.css` |
| Registro | `registro.css` |
| Tratamiento de datos | `privacidad.css` |
| Inicio del joven | `inicio.css` |
| Retos del joven | `retos.css` |
| Ranking | `ranking.css` |
| Muro | `muro.css` |
| Mi cuenta | `cuenta.css` |
| Comité: panel | `comite-panel.css` |
| Comité: retos | `comite-retos.css` |
| Comité: revisar envíos | `comite-revisar.css` |
| Comité: puntos | `comite-puntos.css` |
| Comité: jóvenes | `comite-jovenes.css` |

Cada color tiene su propio valor: cambiar `--tarjeta-fondo` en `inicio.css` no afecta a ninguna otra pantalla.
Dentro de cada archivo los colores están agrupados:

| Nombre | Qué pinta |
|---|---|
| `--fondo`, `--titulo`, `--texto`, `--texto-suave` | la página, fuera de las tarjetas |
| `--tarjeta-…` | los recuadros |
| `--boton-…`, `--boton2-…` | botón principal y secundario |
| `--campo-…` | cajas donde se escribe |
| `--marcador-…`, `--barra-…` | (inicio) el recuadro de puntos y la barra de progreso |
| `--podio1-…`, `--mi-fila-…` | (ranking) podio y tu fila |
| `--tipo-…`, `--moneda-…`, `--estado-…` | (retos) tipos, puntos y etiquetas |

## Menú

- En computador se abre y se cierra con la **flecha del borde** (o tocando el logo); la app recuerda cómo lo dejaste.
- Abierto, mide lo que ocupa el nombre completo. Contraído, muestra el logo y los iconos.
- Colores: `theme/pages/menu.css`, donde `--menu-ancho-contraido` cambia el ancho cerrado.
- Hover, flecha y velocidad de la animación: `theme/menu-efectos.css`.
- En celular el menú es la barra de abajo.

## Lo demás

| Qué | Dónde |
|---|---|
| Letras y esquinas redondeadas | `theme/general.css` (y `theme/fonts.js`) |
| Nombre, frase de entrada, logo, textos e iconos del menú | `theme/config.js` |
| Tamaños y disposición | `styles/` (un archivo por zona; `desktop.css` manda en computador) |

## Consejo

Comprueba que el texto se lea sobre su fondo en <https://webaim.org/resources/contrastchecker/> (mínimo 4.5).
