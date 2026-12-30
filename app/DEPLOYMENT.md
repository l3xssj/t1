# Publicar y actualizar

## Qué está publicado hoy

En `https://l3xssj.github.io/cuadrantia/roofyear/` está la **web nueva**, publicada el 29 de diciembre de 2026 (cambio `dab5cff` de `cuadrantia`). Tiene la versión gratis y avisa de que la completa todavía no está a la venta.

La web vive en la carpeta `roofyear/` del repositorio público `cuadrantia`. La portada de Cuadrantia está en ese mismo repositorio y no se toca.

## Activar la venta

1. Rellenar en `config.json`: `buyUrl` y `seller` (nombre, correo, dirección y NIF). Opcional: `goatcounter`.
2. Poner la fecha de hoy en `updated`.
3. Ejecutar:

```bash
npm run release
```

```bash
npm test && npm run test:browser
```

Si falta el vendedor, no genera nada y explica por qué. Al activarla cambian solos la portada, las condiciones, la privacidad, la comparativa y el formulario de desistimiento.

## Publicar la web

Copiar el contenido de `dist/site/` en la carpeta `roofyear/` del repositorio `cuadrantia` y subir el cambio. GitHub Pages tarda uno o dos minutos. Puedo hacerlo yo si me das permiso.

Comprobar después: portada, planificador, botón de compra y `sitemap.xml`.

**Nunca copiar `dist/paid/`.**

## Actualizar el producto

1. Subir el número en `version`, en `config.json` y en `package.json`.
2. Apuntar el cambio en CHANGELOG.md.
3. Generar y pasar las pruebas.
4. En Payhip, abrir el producto y reemplazar el ZIP.
5. Si afecta a los números, avisar con el correo de `marketing/EMAILS.md`.

## Volver atrás

La web: deshacer el último cambio en `cuadrantia`. El producto: volver a subir el ZIP anterior, que queda en el historial de este repositorio.
