# Lo que tienes que hacer tú

Son los pasos que no puedo hacer yo porque necesitan tu identidad, tu banco o tu permiso. En total, entre 2 y 3 horas. No hace falta saber programar.

## Paso 0. Pregunta a un gestor (30 min)

Copia las seis preguntas de [LEGAL_CHECKLIST.md](LEGAL_CHECKLIST.md) y mándalas. Puedes preparar los pasos 1 a 4 mientras esperas. **No actives la venta hasta tener respuesta.**

## Paso 1. Un correo solo para Roofyear (5 min)

1. Abre [accounts.google.com/signup](https://accounts.google.com/signup).
2. Crea una cuenta con un nombre como `roofyear.help` o parecido.
3. Activa la verificación en dos pasos.

Será el correo que verán los clientes. No uses el personal.

## Paso 2. Descarga el producto (2 min)

1. Abre [el ZIP en GitHub](https://github.com/l3xssj/t1/blob/claude/nifty-johnson-12u1mu/dist/paid/Roofyear-1.0.0.zip).
2. Pulsa el botón de descarga, con una flecha hacia abajo (**Download raw file**).
3. Descomprímelo y haz doble clic en `Roofyear.html`. Mira que se abre bien.
4. Abre también `Example/Juniper Court.xlsx` **en Excel**, si lo tienes. Yo lo he comprobado con LibreOffice, no con Excel. Si sale cualquier aviso, dímelo antes de vender.

## Paso 3. Crea la tienda en Payhip (40 min)

1. Abre [payhip.com](https://payhip.com) y regístrate con el correo del paso 1. Elige el plan gratis.
2. Arriba a la derecha pulsa **Account → Settings**. Pon **Roofyear** como nombre de la tienda y **USD** como moneda.
3. En **Settings → Payment Details**, busca Stripe y pulsa **Connect**. Si no tienes cuenta, pulsa **Signup for Stripe** y sigue los pasos. Te pedirá DNI y cuenta bancaria: hazlo tú, no me los envíes.
4. En **Settings → Taxes**, deja marcadas las casillas que ya vienen. Así Payhip se ocupa del IVA digital.
5. Ve a **Products → Add new product → Digital Product**.
6. Pulsa **Upload product file** y sube `Roofyear-1.0.0.zip`.
7. Copia el título, el precio y la descripción de [marketing/STORE_LISTING.md](../marketing/STORE_LISTING.md).
8. Sube las imágenes de `marketing/images/` en orden. La portada es `1-cover.png`.
9. Pulsa **Add Product** al final de la página.

## Paso 4. Haz una compra de prueba (10 min)

1. En Payhip crea un cupón del 100 % para un solo uso.
2. Abre la página del producto en una ventana privada y pulsa **Buy Now**.
3. Pon otro correo tuyo, aplica el cupón y termina.
4. Comprueba que llega el correo, que el ZIP se descarga y que el programa se abre.
5. Borra o desactiva el cupón.

Esto prueba la entrega, no el cobro. El cobro solo se comprueba con la primera venta real.

## Paso 5. Dame los datos y publico yo (5 min)

Pégame esto relleno:

```text
Enlace del producto en Payhip:
Correo de Roofyear:
Nombre que debe salir como vendedor:
Dirección que se puede publicar:
NIF:
El gestor ha dicho que puedo vender: sí / no
```

Estos datos **saldrán en la web pública**, porque la ley lo pide. Con eso activo el botón de compra, paso las pruebas y actualizo la web cuando me lo confirmes.

## Paso 6. Que Google la encuentre (15 min)

Puedes hacerlo **ya**, sin esperar a los pasos anteriores. Cuanto antes, antes empieza a contar.

1. Abre [search.google.com/search-console](https://search.google.com/search-console) y elige **Prefijo de la URL**.
2. Pega `https://l3xssj.github.io/cuadrantia/roofyear/`.
3. Elige **Archivo HTML**, descárgalo y pásamelo. Lo subo yo.
4. Cuando esté verificada, entra en **Sitemaps** y añade `sitemap.xml`.

## Paso 7. Estadísticas sin cookies (5 min, opcional)

1. Abre [goatcounter.com](https://www.goatcounter.com) y crea una cuenta con el código `roofyear`.
2. Dime el código que te han dado. Yo activo el contador y cambio la página de privacidad.

## Qué no debes hacer

- Pasarme contraseñas, claves de Stripe, tu DNI o tu número de cuenta.
- Publicar en GitHub la carpeta `dist/paid`. Es el producto de pago. Este repositorio es privado: que siga así.
- Comprar seguidores, reseñas o listas de correos.
