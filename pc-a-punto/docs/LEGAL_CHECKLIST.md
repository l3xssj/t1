# Lista legal y fiscal

**No soy abogado ni gestor.** Esto es lo que encontré a 29 de diciembre de 2026 y lo que tiene que confirmar un profesional. Que los documentos estén preparados no significa que ya puedas vender.

## Antes de cobrar el primer euro

### 1. Hacienda y Seguridad Social (gestor)

- El **modelo 036** se presenta antes de empezar la actividad. No hay un mínimo de ventas.
- El alta en **autónomos** depende de que la actividad sea **habitual**. Una tienda abierta todo el año suele considerarse habitual.
- «Si gano menos del salario mínimo no hace falta» **no es una regla**: el Tribunal Supremo (sentencias 941/2025 y 162/2026) lo trata como un indicio.
- La cuota reducida para nuevos autónomos sigue en 80 € al mes en 2027.

Preguntas para copiar:

> 1. Vendo por internet una aplicación descargable de 14,90 € a particulares, sobre todo en España. ¿Cuándo tengo que presentar el 036 y darme de alta en autónomos?
> 2. ¿Qué epígrafe del IAE corresponde? ¿Cambia si también ingreso por vídeos en TikTok, YouTube o Instagram?
> 3. Payhip dice que se encarga del IVA digital en la UE y en el Reino Unido. ¿A quién hago la factura y con qué IVA? ¿Necesito el ROI?
> 4. Tengo otros productos digitales (Cuadrantia, Roofyear y Ko-fi). ¿Va todo en la misma alta?
> 5. ¿Qué dirección puedo publicar para no poner la de mi casa?

### 2. Quién vende

La web debe mostrar nombre, NIF, domicilio y correo ([LSSI, artículo 10](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758)). Sin esos datos en `config.json`, el programa **no deja activar la venta**. Serán públicos.

### 3. El nombre

Se llama **Patilla Uno**. No encontré a nadie que lo use ([detalle](MARKET_RESEARCH.md#el-nombre)), pero **no he podido consultar el registro de marcas**. Mira [TMview](https://tmdn.org/tmview/) y el localizador de la OEPM antes de vender. Si hay una marca igual o parecida en las clases 9, 35, 37 o 42, hay que cambiarlo.

## Qué está preparado

| Tema | Dónde | Estado |
|---|---|---|
| Aviso legal | `aviso-legal.html` | Listo. Se completa con tus datos |
| Condiciones de venta y licencia | `condiciones.html`, `producto/LICENCIA.txt` | Listo para revisar |
| Privacidad | `privacidad.html` | Listo. Sin cookies y sin envío de datos |
| Devolución de 14 días | Condiciones | Listo |
| Desistimiento en línea | Página que aparece al activar la venta | Listo. Obligatorio desde el **25 de enero de 2027** ([RDL 44/2026](https://boe.es/buscar/act.php?id=BOE-A-2026-24702)) |
| Precio final con IVA | Página de la versión completa | Listo |
| Banner de cookies | — | No hace falta: no hay cookies. Si añades GoatCounter tampoco las usa |

La ley permite perder el derecho a devolución en contenido digital si el comprador lo acepta expresamente al descargar ([TRLGDCU, artículo 103 m](https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555)). **No se usa:** dar 14 días es más sencillo y genera confianza.

## Lo que debe mirar un profesional

- [ ] Alta, IVA, facturas e IRPF.
- [ ] Si el desistimiento de la web basta o si Payhip necesita su propio botón, porque el contrato se cierra allí.
- [ ] Condiciones de venta y límite de responsabilidad.
- [ ] Registro de actividades de tratamiento: solo tratas el correo y el pedido de cada comprador.

## Licencias de lo que usamos

| Pieza | Licencia |
|---|---|
| Archivo (tipografía) | SIL OFL 1.1, incluida en la web |
| Preact, signals, idb-keyval, Vite, TypeScript | MIT y Apache 2.0 |
| Voz es_ES-davefx-medium | Datos CC0 |
| Dibujos, iconos, ventanas y sonidos | Propios |

Windows, NVIDIA, AMD, Intel, MSI, Kingston, Kioxia y el resto son marcas de sus dueños. Se nombran para informar. No se usan sus logotipos y no hay relación con ellos.

## Publicidad y redes

- Si algún día usas afiliados o te pagan por un vídeo, dilo al principio: «publicidad».
- Activa la etiqueta de IA en Instagram: la voz es sintética.
- Sin música comercial. Una cuenta de empresa solo puede usar la biblioteca comercial de cada red.
