# Publicar

La web está en el repositorio público [l3xssj/patilla-uno](https://github.com/l3xssj/patilla-uno), rama `main`, desde el 30 de diciembre de 2026. **Falta un paso tuyo:** en [Settings → Pages](https://github.com/l3xssj/patilla-uno/settings/pages), elige *Deploy from a branch*, rama `main`, carpeta `/ (root)` y pulsa *Save*. Un par de minutos después abre en https://l3xssj.github.io/patilla-uno/.

## Dónde

Un repositorio público solo para esta web, con GitHub Pages. Cuesta 0 €. El código está aparte, en `t1`, que también es público desde el 30 de diciembre de 2026.

## Pasos para publicar un cambio

1. La dirección está en `config.json`, en `web`. Sin barra al final.
2. Construye y comprueba:

```bash
npm ci
```

```bash
npm run comprobar
```

3. Copia **solo** el contenido de `dist/web/` a `patilla-uno` y súbelo a `main`. Conserva allí `README.md` y `.nojekyll`. No subas `dist/producto/`: es lo que se vende.
4. Espera un par de minutos.
5. Abre la dirección y prueba la portada, la aplicación, una guía y el móvil.
6. Regenera los textos de los vídeos para que incluyan los enlaces, desde `marketing/short-form/`:

```bash
node herramientas/paquete.mjs --textos
```

7. Search Console: pega el código en `verificacionGoogle`, construye, sube y envía `sitemap.xml`.

El mapa del sitio y las direcciones canónicas solo se generan cuando `web` está relleno.

## Activar la venta

Solo cuando el gestor te haya dicho que sí. En `config.json`:

- `titular`: nombre, NIF, domicilio y correo.
- `venta.enlace`: la dirección del producto en Payhip.
- `venta.activa`: `true`.

Si falta algo, la construcción se detiene y dice qué es. Después, sube a Payhip `dist/producto/Patilla-Uno.zip`, ponlo a 14,90 € con IVA incluido y haz **una compra de prueba con el cupón del 100 %** antes de anunciarlo.

## Volver atrás

Cada publicación es un cambio en Git. Para deshacer, vuelve a subir la versión anterior. Las fichas de los usuarios no se pierden: están en sus navegadores.

## Cambiar el nombre

1. `src/marca/marca.ts`, en `MARCA.nombre`.
2. Buscar el nombre viejo en `src/`, `sitio/`, `producto/`, `herramientas/`, `pruebas/` y los documentos, y cambiarlo. También el nombre de los archivos `Patilla-Uno`.
3. Los guiones 29 y 30, donde la voz dice el nombre. El rótulo de los vídeos cambia solo.
4. Construir y volver a generar los vídeos: unos 10 minutos de máquina. **Hazlo antes de publicar el primero.**
