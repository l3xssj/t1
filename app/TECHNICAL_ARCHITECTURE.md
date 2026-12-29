# Cómo está hecho

Sin servidor, sin base de datos y sin librerías. Todo son archivos.

## Mapa

```text
config.json            precio, enlace de compra y datos del vendedor
build.mjs              genera la web, la versión gratis y la de pago
app/src/
  engine.js            los cálculos. No sabe nada de pantallas
  library.js           39 componentes con coste, vida útil y fuente
  xlsx.js              crea el Excel. Solo entra en la versión de pago
  app.js, style.css, shell.html
app/tests/             pruebas
site/                  portada, artículos, estilos e imágenes
product/               guía rápida y licencia del ZIP
tools/                 crea los PDF, el ejemplo, el ZIP y las capturas
dist/site/             web lista para publicar          (pública)
dist/paid/             producto y ZIP para la tienda    (NO publicar)
```

## Órdenes

Hace falta Node 22 o posterior. Para `release` y las pruebas también hacen falta Playwright con Chromium, Python con openpyxl y LibreOffice.

| Orden | Qué hace |
|---|---|
| `npm run build` | Genera la web y los dos programas |
| `npm run release` | Lo anterior, más los PDF, el ejemplo, el ZIP y las imágenes |
| `npm test` | 12 pruebas de cálculos y Excel |
| `npm run test:browser` | 21 pruebas con un navegador real |

## Decisiones técnicas

- **Un solo HTML.** El comprador hace doble clic y funciona. Dentro de diez años seguirá abriéndose.
- **Gratis y completa salen del mismo código.** El generador de Excel no se incluye en la gratis, así que no se puede activar cambiando un valor. El límite de 8 componentes y la marca de agua sí están en el navegador: alguien con conocimientos podría saltárselos. Es un riesgo aceptado para este precio.
- **El Excel lleva fórmulas vivas.** Las pruebas lo recalculan con LibreOffice y comparan los 30 años con el motor.
- **Los planes se guardan en el navegador** (`localStorage`) y en un archivo `.roofyear.json`.

## Cálculos

- Coste futuro = coste de hoy × (1 + inflación) ^ años.
- Desgaste acumulado = coste × años usados ÷ vida útil. El porcentaje financiado es el saldo entre la suma de desgastes.
- Saldo de fin de año = saldo inicial + aportación + derramas + intereses − gastos.
- La cuota recomendada se busca probando valores hasta dar con el mínimo que cumple el objetivo.
- Comprobación del 15 %: la aportación entre las cuotas **ya subidas**, no entre las actuales.

## Límites conocidos

- El Excel está comprobado con LibreOffice y con los esquemas oficiales del formato, **no con Microsoft Excel**.
- Probado en Chromium. Firefox, Safari y Edge no se han probado en esta máquina.
- `robots.txt` solo funciona en la raíz del dominio, que está en otro repositorio. Sin él, los buscadores rastrean la web con normalidad.
