import { MARCA } from '../marca/marca.ts';
const euros = MARCA.precio.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
export const FAQ: { grupo: string; q: [string, string][] }[] = [
  { grupo: 'Usarla', q: [
    ['¿Tengo que instalar algo?', 'No. La versión gratuita se abre en el navegador. Si quieres tenerla como una aplicación, tu navegador te dejará instalarla desde el menú. La completa es un archivo que se abre con doble clic.'],
    ['¿Funciona en el móvil?', 'Sí. Va bien para mirar una guía mientras tienes el PC abierto. Para leer el archivo de Windows es más cómodo el propio PC.'],
    ['¿Cómo relleno mi ficha sin saber qué tengo?', 'Escribe dxdiag en el menú Inicio, espera a que termine y pulsa «Guardar toda la información». En Patilla Uno pulsa «Leer un archivo de Windows» y elige ese archivo. Verás lo que ha encontrado antes de guardar nada.'],
    ['¿Por qué no sale mi fuente de alimentación?', 'Porque Windows no puede verla. La fuente, la caja y el disipador no se comunican con el sistema. Están en la factura o en la etiqueta de la pieza.'],
    ['¿Sirve para Mac o Linux?', 'El glosario y la ficha sí. Las guías y los diagnósticos están escritos para Windows 10 y 11.'],
  ] },
  { grupo: 'Fiarse', q: [
    ['¿Qué hacéis con mis datos?', 'Nada, porque no llegan. No hay cuentas ni servidor: lo que escribes se guarda en tu navegador. Puedes desconectar internet y seguir usándolo.'],
    ['¿El diagnóstico acierta siempre?', 'No, y por eso no lo dice. Ordena las causas posibles según lo que respondes y te da una comprobación para cada una. La respuesta la tiene la comprobación.'],
    ['¿Qué significa «compatibilidad probable»?', 'Que encaja por el tipo de pieza, pero falta un dato para asegurarlo. «Comprobada» solo sale cuando los datos los has confirmado tú o vienen de la documentación del fabricante. Si falta algo importante, dice que no se puede saber.'],
    ['¿Por qué no me pide pegar un comando? En otros sitios lo hacen.', 'Porque hay una estafa muy extendida que funciona justo así: una web te pide abrir Ejecutar y pegar algo, y con eso instalas un programa que roba contraseñas. No queremos que te acostumbres.'],
    ['¿Ganáis dinero si compro una pieza?', 'No. No hay enlaces de afiliado ni marcas que paguen por aparecer.'],
  ] },
  { grupo: 'Versión completa', q: [
    ['¿Qué añade?', 'Varios PC, plan de mejora con precios y presupuesto, historial, informe con tu título, ficha para vender y cuatro guías más. Todo lo gratuito sigue siendo gratuito, y los avisos de seguridad también.'],
    ['¿Es una suscripción?', `No. Se paga una vez, ${euros} con IVA incluido, y el archivo es tuyo.`],
    ['¿Y si no me convence?', 'Tienes 14 días para pedir la devolución. Escribe al correo que aparece en las condiciones y se devuelve por el mismo medio de pago.'],
    ['¿Puedo usarla para ayudar a otras personas o en mi taller?', 'Sí. La licencia es para una persona, en todos los equipos que use, también para trabajar con PC de clientes. Lo que no puedes es revender el archivo.'],
  ] },
];
