# Atención al cliente

Solo por correo, en inglés. Objetivo: responder en 2 días laborables y no pasar de 1 hora por semana.

## Cómo tratar cada caso

| Caso | Qué hacer |
|---|---|
| Pide el dinero en los primeros 30 días | Devolverlo sin discutir. En Stripe: **Payments** → los tres puntos del pago → **Refund payment** |
| Usa el formulario de desistimiento | Contestar confirmando la fecha en que llegó y devolver |
| No le llega la descarga | Buscar el pedido en Payhip y reenviarlo |
| No se le abre | Casi siempre lo abre desde dentro del ZIP |
| Los números no le cuadran | Pedir el archivo `.roofyear.json` y pasármelo sin nombres |
| Pide consejo legal, técnico o de hipoteca | No darlo. Usar la respuesta 5 |
| Pide una función nueva | Apuntarla en ROADMAP.md. No prometer fecha |

## Respuestas para copiar

**1. It does not open**
> Hi, thanks for writing. The usual cause is opening the program from inside the ZIP. Please right-click the ZIP file, choose Extract All, move the folder to Documents, and double-click Roofyear.html there. If it still does not open, tell me which browser you use and what you see on the screen.

**2. Refund**
> Hi, I have sent your refund today. Banks usually take 5 to 10 days to show it. If you have a minute, what was missing for you? It helps me decide what to fix.

**3. The download email did not arrive**
> Hi, sorry about that. I have sent the download again to this address. Please check the spam folder too. If you used a different email to buy, tell me which one.

**4. Withdrawal received**
> Hi, I received your withdrawal from the purchase of Roofyear on [date and time]. I have refunded the full price today. You do not need to do anything else.

**5. Professional advice**
> Hi, I can help with how Roofyear works, but I cannot tell you what your state, your documents or a lender requires. A reserve specialist or your association's attorney can. The page on state rules links to the official sources: https://l3xssj.github.io/cuadrantia/roofyear/reserve-study-rules-by-state/

**6. A number looks wrong**
> Hi, thanks for telling me. Could you send me the saved plan (the file that ends in .roofyear.json) and say which number you expected? You can change the association's name first. If it is my mistake, I will fix it and send you the corrected version.

**7. Several associations**
> Hi, one license covers one association. If you manage several, tell me how many and I will answer with a price.

## Si alguien encuentra un error de cálculo

1. Deja de contestar otras cosas y pásamelo.
2. Lo reproduzco con una prueba automática y lo corrijo.
3. Se sube el ZIP nuevo a Payhip y se avisa a los compradores con el correo de actualización de `marketing/EMAILS.md`.
