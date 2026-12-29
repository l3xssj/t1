import type { IdFuente } from './fuentes.ts';
/** Artículos largos de la web. `h` es un subtítulo; `p`, párrafo; `l`, lista; `n`, pasos numerados; `a`, aviso; `t`, tabla. */
export type Parte = { h: string } | { p: string } | { l: string[] } | { n: string[] } | { a: string } | { t: string[][] };
export interface Articulo { id: string; titulo: string; resumen: string; fecha: string; app: [string, string]; fuentes: IdFuente[]; partes: Parte[] }
const F = '2026-12-29';
export const ARTICULOS: Articulo[] = [
  {
    id: 'como-mejorar-mi-pc', titulo: 'Cómo mejorar tu PC sin comprar lo que no hace falta', fecha: F, app: ['mejorar', 'Ver qué mejoraría primero en tu PC'], fuentes: ['ms-rendimiento', 'ms-inicio', 'ms-hz', 'kingston-ddr'],
    resumen: 'Un orden para decidir: qué se arregla gratis, cómo se encuentra la pieza que limita y cuándo merece la pena gastar.',
    partes: [
      { p: 'La mayoría de mejoras que se compran no arreglan el problema que tenía la persona. Se cambia la gráfica cuando sobraba con mover un cable, o se dobla la memoria de un equipo que nunca la llenaba. Este es el orden que evita eso.' },
      { h: 'Primero, lo que no cuesta nada' },
      { l: ['**Quita programas del arranque.** Es la causa más barata de un inicio lento.', '**Libera espacio en C:.** Con el disco casi lleno, Windows trabaja peor y las actualizaciones fallan.', '**Pon el monitor a sus hercios.** Windows deja muchos monitores de 144 Hz a 60 y no avisa.', '**Limpia el polvo.** Un equipo que se calienta se frena solo.'] },
      { h: 'Después, busca la pieza que hace esperar a las demás' },
      { p: 'Haz lo que te molesta, sea abrir un programa o jugar, con el Administrador de tareas en la pestaña Rendimiento. Fíjate en qué se queda cerca del 100 %.' },
      { t: [['Lo que está al límite', 'Lo que suele significar', 'Qué probar antes de comprar'], ['Disco, durante minutos', 'Windows está en un disco duro', 'Quitar programas del arranque'], ['Memoria, por encima del 85 %', 'No cabe lo que tienes abierto', 'Cerrar pestañas y programas de fondo'], ['Gráfica, jugando', 'Es lo normal: marca los FPS', 'Bajar sombras y texturas'], ['Procesador, jugando', 'Muchos personajes o muchos FPS', 'Cerrar lo que haya de fondo'], ['Nada', 'No es falta de potencia', 'Mirar temperaturas, red o el propio programa']] },
      { h: 'Entonces sí, la pieza' },
      { l: ['**De disco duro a SSD.** En un equipo que por lo demás funciona, es el cambio que más se nota a diario.', '**Memoria,** solo si la llenas. A finales de 2026 está muy cara: 16 GB de DDR4 costaban entre 119 y 166 € en tiendas españolas el 27 de diciembre. Compruébalo hoy, porque cambia mucho.', '**Gráfica,** si juegas y ya has probado a bajar ajustes. Mide la caja y mira la fuente antes.', '**Procesador,** casi siempre lo último. Suele arrastrar placa base y memoria.'] },
      { h: 'La prueba de la semana' },
      { p: 'Apunta la pieza, el precio y el motivo en una frase. Espera siete días. Si la molestia sigue y el motivo también, cómprala. Ahorra más dinero que cualquier oferta.' },
    ],
  },
  {
    id: 'que-ssd-es-compatible', titulo: 'Qué SSD es compatible con tu PC: SATA, M.2 y NVMe', fecha: F, app: ['mejorar/compatible', 'Comprobar un SSD con tu placa'], fuentes: ['kingston-m2', 'ms-almacenamiento', 'msi-z390'],
    resumen: 'M.2 es la forma y NVMe el idioma. Confundirlos es el error más habitual al comprar un SSD.',
    partes: [
      { p: 'Hay dos preguntas distintas y casi todas las fichas de producto las mezclan. Una es si el SSD cabe. La otra es si la placa lo entiende.' },
      { h: 'Los tres tipos que vas a encontrar' },
      { t: [['En la caja pone', 'Cómo es', 'Qué necesitas'], ['SATA 2,5"', 'Una cajita con dos cables', 'Un puerto SATA y un cable de corriente libres'], ['M.2 SATA', 'Una tarjeta alargada', 'Una ranura M.2 que admita SATA'], ['M.2 NVMe o PCIe', 'La misma tarjeta alargada', 'Una ranura M.2 que admita PCIe']] },
      { p: 'Las dos últimas se parecen tanto que se compran cambiadas. Un SSD NVMe en una ranura solo SATA no funciona, aunque entre.' },
      { h: 'Cómo saber qué admite tu placa' },
      { n: ['Abre Inicio, escribe **msinfo32** y apunta **Producto de placa base**.', 'Busca ese modelo en la web del fabricante y descarga el manual.', 'Ve al apartado M.2. Dirá PCIe, SATA o los dos, y el largo que cabe. El más común es 2280.', 'Lee la letra pequeña: en muchas placas, usar una ranura M.2 apaga uno o dos puertos SATA.'] },
      { p: 'Un ejemplo real: en la MSI MPG Z390 GAMING PLUS las dos ranuras admiten NVMe y SATA, pero al ocupar la segunda dejan de funcionar los puertos SATA5 y SATA6. Quien tenía ahí un disco cree que se le ha roto.' },
      { h: '¿Se nota NVMe frente a SATA?' },
      { p: 'Copiando archivos grandes, mucho. Encendiendo el equipo o abriendo un juego, bastante menos de lo que sugieren los números. Si vienes de un disco duro, cualquiera de los dos es un salto enorme. Elige por compatibilidad y precio.' },
      { h: 'Si tienes un portátil' },
      { p: 'Mira el manual de servicio de tu modelo exacto. Algunos aceptan un segundo disco, otros solo permiten cambiar el que llevan y unos cuantos lo tienen soldado.' },
    ],
  },
  {
    id: 'como-instalar-un-ssd', titulo: 'Cómo instalar un SSD paso a paso', fecha: F, app: ['mejorar/compatible', 'Comprobar antes si es compatible'], fuentes: ['kingston-instalar', 'ms-discos', 'corsair-cables'],
    resumen: 'M.2 o de 2,5 pulgadas, con lo que hay que mirar antes, el montaje y qué hacer cuando Windows no lo ve.',
    partes: [
      { a: 'Haz una copia de seguridad de lo que no puedas perder y comprueba que se abre. Y trabaja siempre con el equipo apagado y desenchufado.' },
      { h: 'Antes de abrir' },
      { l: ['Confirma que tu placa admite ese tipo de SSD.', 'Ten a mano un destornillador de estrella pequeño y, si es SATA, un cable de datos SATA. No suele venir en la caja.', 'Decide si vas a clonar tu disco actual o a instalar Windows de cero.'] },
      { h: 'Si es M.2' },
      { n: ['Apaga, desenchufa y mantén pulsado el botón de encendido cinco segundos.', 'Quita el panel lateral. Toca una parte metálica de la caja antes de coger el SSD.', 'Localiza la ranura M.2. Puede estar debajo de una chapa metálica con uno o dos tornillos.', 'Introduce el SSD inclinado, haciendo coincidir la muesca. Entra sin fuerza.', 'Bájalo con el dedo y sujétalo con el tornillo. Sin apretar de más.', 'Si la chapa lleva una lámina adhesiva, retira el plástico protector antes de volver a ponerla.'] },
      { h: 'Si es de 2,5 pulgadas' },
      { n: ['Apaga y desenchufa.', 'Fija el SSD en su bahía. Pesa poco: si no hay bahía, no pasa nada por sujetarlo a la bandeja.', 'Conecta el cable fino de datos a la placa y el ancho de corriente a la fuente. Los dos entran en una sola posición.'] },
      { a: 'Usa solo cables de tu fuente. Los de otra marca pueden encajar y quemar el disco.' },
      { h: 'Primera vez que enciendes' },
      { p: 'Un SSD nuevo viene vacío y no aparece en el Explorador. Es normal. Haz clic derecho en el botón Inicio, entra en **Administración de discos** y busca el que ponga **No asignado** con el tamaño del nuevo.' },
      { n: ['Si te pide inicializarlo, elige GPT.', 'Clic derecho en **No asignado**, **Nuevo volumen simple**, y acepta lo que propone.', 'Ya sale en **Este PC** con su letra.'] },
      { a: 'Comprueba dos veces que es el disco nuevo. Si formateas otro, pierdes lo que tenga.' },
      { h: 'Llevar Windows al SSD' },
      { p: 'Muchos fabricantes ofrecen un programa gratuito para clonar. Descárgalo de su web, conecta los dos discos y sigue sus pasos. Mientras no compruebes que el equipo arranca bien desde el SSD, no borres el disco antiguo.' },
    ],
  },
  {
    id: 'diferencia-ssd-y-hdd', titulo: 'Diferencia entre SSD y disco duro, y cuál poner', fecha: F, app: ['diagnostico/pc-lento', 'Averiguar si el disco es lo que te frena'], fuentes: ['ms-almacenamiento', 'kingston-m2'],
    resumen: 'Uno tiene piezas que se mueven y el otro no. De ahí salen todas las diferencias que notas.',
    partes: [
      { p: 'Un disco duro guarda los datos en platos que giran y los lee con una aguja. Un SSD los guarda en chips. Cuando Windows arranca pide miles de archivos pequeños repartidos por todo el disco: la aguja tiene que ir a buscarlos uno a uno; el chip, no.' },
      { t: [['', 'Disco duro (HDD)', 'SSD'], ['Encender y abrir programas', 'Lento', 'Rápido'], ['Precio por giga', 'Más barato', 'Más caro'], ['Ruido', 'Se oye', 'Silencioso'], ['Golpes', 'Le sientan mal', 'Aguanta mejor'], ['Para qué va bien', 'Copias, fotos, vídeos', 'Windows, programas, juegos']] },
      { h: 'Cuál poner' },
      { l: ['**Solo cabe uno:** SSD.', '**Caben dos:** SSD para Windows y programas, disco duro para guardar.', '**Tienes un disco duro que funciona:** no lo tires. Sirve de segundo disco o para copias de seguridad.'] },
      { h: 'Cómo saber cuál tienes' },
      { p: 'Pulsa **Ctrl**, **Mayús** y **Esc**, entra en **Rendimiento** y mira la columna de la izquierda. Debajo de cada disco pone SSD o HDD.' },
      { h: 'Lo que ninguno hace' },
      { p: 'Ninguno es una copia de seguridad. Los discos duros suelen avisar antes de morir, con ruidos o lentitud. Los SSD a veces se apagan sin más. Lo que no tengas en dos sitios, dalo por perdido algún día.' },
    ],
  },
];
