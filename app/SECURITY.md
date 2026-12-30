# Seguridad

## Por diseño

- No hay cuentas, contraseñas ni servidor. No hay nada que robar de forma remota.
- El programa lleva una política (CSP) que impide cargar o enviar datos fuera. Una prueba comprueba que no contacta con ningún servidor.
- Los pagos ocurren en Payhip y Stripe. Nunca vemos un número de tarjeta.
- Los nombres y textos que escribe el usuario se muestran como texto. Una prueba intenta colar código malicioso en un plan y comprueba que no se ejecuta.
- En el Excel, lo que empieza como una fórmula se guarda como texto.

## Reglas para este repositorio

- [x] No hay claves, contraseñas ni archivos `.env`. `.gitignore` los excluye.
- [x] `config.json` no guarda secretos. Los datos del vendedor que lleva son los que la web debe mostrar.
- [ ] Mantener el repositorio **privado**: `dist/paid/` contiene el producto de pago.
- [ ] Verificación en dos pasos en GitHub, Payhip, Stripe y el correo. La activas tú.

## Lo que un comprador podría hacer

Copiar el archivo a otra persona. No hay protección contra copias, y es a propósito: las licencias con activación molestan a quien paga y necesitan servidor. Si aparece una copia publicada, se pide su retirada.

## Si pasa algo

| Caso | Qué hacer |
|---|---|
| Se publica por error `dist/paid/` | Avísame. Se quita y se genera una versión nueva |
| Alguien entra en una cuenta | Cambiar la contraseña, cerrar sesiones y revisar la cuenta bancaria de Stripe |
| Un cliente manda datos de más | Borrarlos y contestar que no hacen falta |
