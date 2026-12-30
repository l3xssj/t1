# Seguridad

## De qué protegemos

| Riesgo | Qué se hace |
|---|---|
| Que un consejo rompa un PC | Sin comandos para pegar, sin cambios automáticos. Pasos reversibles, avisos y cuándo pedir ayuda |
| Que un archivo manipulado ejecute código | El lector trata el archivo como texto, con límite de tamaño. Nada de lo que contiene se pinta como HTML |
| Que se filtren datos de la ficha | No hay servidor. La versión completa tiene prohibida la red por su propia política de seguridad |
| Que un informe identifique a alguien | Se descartan el nombre del equipo, el del usuario y los identificadores. La persona revisa antes de compartir |
| Que alguien crea que ve una web de Microsoft | Las ventanas son dibujos y así se dice. Sin logotipos ajenos |
| Que se cobre sin los datos legales | La construcción falla si falta algo |

## Medidas en la web

- Política de contenido estricta: solo se ejecuta código propio.
- Sin librerías de terceros en línea, sin tipografías externas y sin cookies.
- La copia de seguridad se comprueba antes de importarla.

## Secretos

El proyecto no necesita ninguna clave. **Nunca** pongas en el repositorio contraseñas, claves de Payhip o Stripe ni archivos `.env`. `config.json` solo lleva datos que van a ser públicos.

## Límites conocidos

- Quien use el mismo navegador y usuario de Windows puede ver la ficha.
- El archivo de la versión completa se puede copiar. Es una decisión, no un descuido.
- No se ha hecho una auditoría externa.

## Si alguien avisa de un fallo

1. Contesta en 48 horas y da las gracias.
2. Reproduce el fallo con la muestra que mande, nunca con datos personales suyos.
3. Corrige, pasa `npm run comprobar`, publica y apúntalo en el [registro de cambios](../CHANGELOG.md).
