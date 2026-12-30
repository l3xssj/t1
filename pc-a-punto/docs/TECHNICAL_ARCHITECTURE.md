# Cómo está hecho

## En una frase

Un código en TypeScript que genera dos aplicaciones y una web de archivos sueltos. No hay servidor, base de datos ni nada que pagar.

```
src/nucleo/      Reglas: leer archivos, diagnosticar, compatibilidad, Windows 11, informe
src/contenido/   Textos: glosario, guías, diagnósticos, artículos, fuentes con fecha
src/marca/       Nombre, colores, logotipo y el dibujo de la placa
src/app/         Pantallas (Preact)
sitio/           Generador de la web comercial y de las páginas para buscadores
herramientas/    Construir, iconos, capturas y la calculadora económica
pruebas/         Pruebas del núcleo, del contenido, de la venta y con navegador
marketing/short-form/   Sistema de vídeo
```

## Qué sale al construir

| Salida | Qué es |
|---|---|
| `dist/web/` | La web y la aplicación gratis (en `app/`), listas para subir |
| `dist/producto/Patilla-Uno.html` | La versión completa en un solo archivo que funciona sin conexión |
| `dist/producto/Patilla-Uno.zip` | Lo que descarga quien compra |

## Piezas

Vite 8, TypeScript 7, Preact 11 con *signals*, `idb-keyval` para IndexedDB y la tipografía Archivo. Node 22 ejecuta los `.ts` sin compilar.

## Decisiones que importan

- **La gratis no contiene el código de pago.** Una prueba lo comprueba en cada construcción.
- **La completa no hace ninguna petición de red.** También se prueba.
- **La venta tiene un interruptor.** Con `venta.activa` en `true`, la construcción se niega a terminar si falta el enlace, el nombre, el NIF, el domicilio o el correo.
- **Un solo sitio para el nombre:** `src/marca/marca.ts`.

## Límites de lo gratuito

- **GitHub Pages** solo sirve archivos: no puede cobrar, guardar datos ni enviar correos. Su documentación pone un límite orientativo de 1 GB por sitio y 100 GB de tráfico al mes, y no permite usarlo como tienda en línea. La tienda vive en Payhip. **Confirma las condiciones al publicar.**
- **Los datos viven en el navegador.** Si la persona borra los datos de navegación, se pierden. Por eso existe «Guardar una copia».
- **Un archivo HTML no se puede proteger contra copias.** No se intenta: molestaría a quien paga.

## Pruebas

`npm run comprobar` pasa los tipos, las 27 pruebas del núcleo, la construcción y las 36 comprobaciones en navegador.
