import type { IdFuente } from './fuentes.ts';
import type { Tema } from './glosario.ts';

/** `**texto**` marca lo que se lee literalmente en pantalla. `w10` es la ruta en Windows 10 cuando cambia. */
export interface Paso { t: string; w10?: string }
export interface Guia {
  id: string; titulo: string; resumen: string; tema: Tema; dificultad: 'Fácil' | 'Media' | 'Delicada'; minutos: number;
  aviso?: string; pasos: Paso[]; resultado: string; siNo: string; fuentes: IdFuente[]; revisada: string; terminos: string[];
  /** Pregunta tal y como se escribe en el buscador. */
  busqueda: string; video?: string;
}
const R = '2026-12-29';

export const GUIAS: Guia[] = [
  {
    id: 'identificar-componentes', titulo: 'Saber qué componentes tiene tu PC', busqueda: 'Cómo saber qué componentes tiene mi PC', tema: 'hardware', dificultad: 'Fácil', minutos: 5, revisada: R,
    resumen: 'Procesador, gráfica, memoria, discos y placa base, sin abrir el equipo ni instalar nada.',
    pasos: [
      { t: 'Pulsa a la vez **Ctrl**, **Mayús** y **Esc**. Se abre el Administrador de tareas.' },
      { t: 'Entra en **Rendimiento**. A la izquierda aparecen CPU, Memoria, Disco y GPU. Pulsa cada uno y apunta el nombre que sale arriba a la derecha.', w10: 'Si solo ves una lista pequeña, pulsa primero **Más detalles**.' },
      { t: 'Para la placa base, abre el menú Inicio, escribe **msinfo32** y pulsa Intro. Busca **Fabricante de placa base** y **Producto de placa base**.' },
      { t: 'Para tenerlo todo en un archivo, escribe **dxdiag** en Inicio y pulsa **Guardar toda la información**. Patilla Uno puede leer ese archivo y rellenar tu ficha.' },
    ],
    resultado: 'Tienes apuntado el procesador, la gráfica, los GB de memoria, los discos y la placa.',
    siNo: 'La fuente, la caja y el disipador no aparecen en Windows porque no se comunican con él. Míralos en la factura o en la etiqueta de la pieza, con el equipo apagado y desenchufado.',
    fuentes: ['ms-herramientas', 'ms-msinfo'], terminos: ['cpu', 'gpu', 'ram', 'placa', 'dxdiag'], video: 'PCA-015',
  },
  {
    id: 'liberar-espacio', titulo: 'Liberar espacio sin romper nada', busqueda: 'Cómo liberar espacio en el disco C', tema: 'almacenamiento', dificultad: 'Fácil', minutos: 10, revisada: R,
    resumen: 'Con lo que ya trae Windows. Sin limpiadores y sin borrar carpetas a ciegas.',
    aviso: 'No borres nada a mano dentro de la carpeta Windows ni en Archivos de programa. Si dudas de un archivo, déjalo.',
    pasos: [
      { t: 'Abre **Configuración**, **Sistema**, **Almacenamiento**. Verás en qué se va el espacio.' },
      { t: 'Entra en **Recomendaciones de limpieza**. Marca lo que quieras quitar y pulsa el botón de limpiar.', w10: 'En Windows 10 entra en **Archivos temporales**, marca lo que quieras y pulsa **Quitar archivos**.' },
      { t: 'Antes de aceptar, comprueba si está marcada la carpeta **Descargas**. Suele contener cosas que sí quieres.' },
      { t: 'En **Aplicaciones instaladas**, ordena por tamaño y desinstala los juegos y programas que no uses.', w10: 'En Windows 10 se llama **Aplicaciones y características**.' },
      { t: 'Vacía la papelera. Hasta que no lo haces, el espacio no vuelve.' },
    ],
    resultado: 'La barra de la unidad C: baja. Intenta dejar libre al menos una décima parte del disco.',
    siNo: 'Si el espacio vuelve a desaparecer en unos días, mira en Almacenamiento qué categoría crece. Suele ser una carpeta sincronizada, grabaciones de juegos o la versión anterior de Windows, que se borra sola a los diez días.',
    fuentes: ['ms-espacio', 'ms-almacenamiento'], terminos: ['ssd', 'particion', 'windows-update'], video: 'PCA-017',
  },
  {
    id: 'ssd-o-hdd', titulo: 'Saber si tienes un SSD o un disco duro', busqueda: 'Cómo saber si tengo SSD o HDD', tema: 'almacenamiento', dificultad: 'Fácil', minutos: 1, revisada: R,
    resumen: 'Un minuto, sin instalar nada. Es el dato que más dice sobre la velocidad de un PC.',
    pasos: [
      { t: 'Pulsa **Ctrl**, **Mayús** y **Esc** para abrir el Administrador de tareas.' },
      { t: 'Entra en **Rendimiento** y mira la columna de la izquierda.' },
      { t: 'Debajo de cada disco pone **SSD** o **HDD**, y al lado la letra: C:, D:…' },
      { t: 'Fíjate en el que lleva la **C:**. Ahí está Windows, y es el que marca la rapidez al encender.' },
    ],
    resultado: 'Sabes si Windows está en un SSD (rápido) o en un disco duro (lento para esto).',
    siNo: 'Si no pone nada, pulsa sobre el disco, copia el modelo que sale arriba a la derecha y búscalo en la web del fabricante.',
    fuentes: ['ms-rendimiento', 'ms-almacenamiento'], terminos: ['ssd', 'hdd', 'sata'], video: 'PCA-001',
  },
  {
    id: 'identificar-nvme', titulo: 'Saber si tu SSD es NVMe o SATA', busqueda: 'Cómo saber si mi SSD es NVMe o SATA', tema: 'almacenamiento', dificultad: 'Fácil', minutos: 3, revisada: R,
    resumen: 'Dos SSD con la misma forma pueden no ser compatibles con la misma ranura. Así se distinguen.',
    aviso: 'Si vas a mirar dentro del equipo, apágalo, desenchúfalo y toca un metal antes de acercar la mano a las piezas.',
    pasos: [
      { t: 'Abre **Configuración**, **Sistema**, **Almacenamiento**, **Configuración de almacenamiento avanzada**, **Discos y volúmenes**. Pulsa **Propiedades** en tu disco y busca **Tipo de bus**.', w10: 'En Windows 10 abre el Administrador de tareas, **Rendimiento**, pulsa el disco y copia el modelo que sale arriba a la derecha. Búscalo en la web del fabricante.' },
      { t: 'Si pone **NVMe**, es NVMe. Si pone **SATA**, es SATA.' },
      { t: 'Para saber qué admite tu placa, busca su modelo en la web del fabricante, abre el manual y ve al apartado M.2. Fíjate en si dice PCIe, SATA o los dos.' },
      { t: 'Mira ahí mismo el largo que cabe (2280 es el habitual) y si al usar esa ranura se apaga algún puerto SATA.' },
    ],
    resultado: 'Sabes qué tipo de SSD tienes y qué tipo puedes comprar.',
    siNo: 'Las muescas del conector dan una pista: una sola suele ser NVMe y dos suelen ser SATA. Es orientativo; manda la ficha del fabricante.',
    fuentes: ['kingston-m2', 'ms-almacenamiento'], terminos: ['nvme', 'm2', 'sata', 'placa'], video: 'PCA-004',
  },
  {
    id: 'comprobar-ram', titulo: 'Ver cuánta memoria tienes y si te falta', busqueda: 'Cómo saber cuánta RAM tengo y si necesito más', tema: 'hardware', dificultad: 'Fácil', minutos: 5, revisada: R,
    resumen: 'Cantidad, velocidad, ranuras libres y lo más importante: si de verdad la llenas.',
    pasos: [
      { t: 'Abre los programas que usas siempre, o juega un rato. La prueba solo vale con el PC trabajando.' },
      { t: 'Pulsa **Ctrl**, **Mayús** y **Esc**, entra en **Rendimiento** y luego en **Memoria**.' },
      { t: 'Arriba a la derecha está el total. Abajo, **Ranuras usadas** te dice cuántas ocupas, por ejemplo 2 de 4.' },
      { t: 'La **velocidad** ayuda a saber el tipo: entre 2133 y 3600 suele ser DDR4, y de 4800 en adelante, DDR5.' },
      { t: 'Mira el porcentaje en uso. Por debajo del 80 %, más memoria no va a acelerar nada.' },
    ],
    resultado: 'Sabes cuánta tienes, qué tipo es y si merece la pena ampliarla.',
    siNo: 'Si pasa del 85 % a menudo, cierra pestañas y programas de fondo antes de comprar. Si sigue igual, ampliar tiene sentido.',
    fuentes: ['ms-rendimiento', 'kingston-ddr', 'corsair-ranuras'], terminos: ['ram', 'ddr', 'doble-canal', 'xmp'], video: 'PCA-005',
  },
  {
    id: 'identificar-placa', titulo: 'Averiguar el modelo de tu placa base', busqueda: 'Cómo saber qué placa base tengo', tema: 'hardware', dificultad: 'Fácil', minutos: 2, revisada: R,
    resumen: 'El dato que decide qué procesador, memoria y SSD puedes poner. Se ve sin abrir el equipo.',
    pasos: [
      { t: 'Abre el menú Inicio, escribe **msinfo32** y pulsa Intro.' },
      { t: 'En la primera pantalla busca **Fabricante de placa base** y **Producto de placa base**.' },
      { t: 'Escribe esas dos cosas juntas en un buscador y entra en la página del fabricante, no en la de una tienda.' },
      { t: 'Descarga el manual en PDF. Ahí están las ranuras, los puertos y las memorias admitidas.' },
    ],
    resultado: 'Tienes el modelo exacto y su manual.',
    siNo: 'Si aparece un código raro o «No disponible», mira la factura o el nombre impreso en la propia placa, casi siempre cerca del procesador o de la ranura de la gráfica. Con el equipo apagado y desenchufado.',
    fuentes: ['ms-msinfo'], terminos: ['placa', 'socket', 'chipset', 'm2'], video: 'PCA-019',
  },
  {
    id: 'tpm', titulo: 'Comprobar si tienes TPM 2.0', busqueda: 'Cómo saber si tengo TPM 2.0', tema: 'bios', dificultad: 'Fácil', minutos: 2, revisada: R,
    resumen: 'Mirarlo es seguro y tarda un minuto. Activarlo se hace en la BIOS y pide más cuidado.',
    aviso: 'Antes de cambiar nada en la BIOS, haz copia de seguridad y ten a mano la clave de recuperación de BitLocker si tu disco está cifrado. Cambia solo el ajuste del TPM.',
    pasos: [
      { t: 'Abre el menú Inicio, escribe **tpm.msc** y pulsa Intro.' },
      { t: 'Si pone que el TPM está listo para usarse, mira abajo **Versión de especificación**. Tiene que decir **2.0**.' },
      { t: 'Si pone que no encuentra un TPM compatible, no significa que no lo tengas: muchas veces está apagado.' },
      { t: 'Para activarlo, busca en la web de tu placa o tu portátil cómo se hace en tu modelo. En Intel suele llamarse **PTT** y en AMD, **fTPM**.' },
    ],
    resultado: 'Sabes si tu equipo cumple ese requisito de Windows 11.',
    siNo: 'Si tu equipo es anterior a 2016 es normal que no lo tenga. No compres un módulo TPM suelto sin confirmar en el manual que tu placa lo admite.',
    fuentes: ['ms-tpm', 'ms-w11', 'msi-tpm'], terminos: ['tpm', 'uefi', 'bios'], video: 'PCA-007',
  },
  {
    id: 'secure-boot', titulo: 'Ver si el arranque seguro está activado', busqueda: 'Cómo saber si Secure Boot está activado', tema: 'bios', dificultad: 'Media', minutos: 2, revisada: R,
    resumen: 'Se comprueba desde Windows en un minuto. Si está apagado, aquí tienes qué mirar antes de tocar.',
    aviso: 'Activarlo en un equipo que arranca en modo heredado puede hacer que Windows no arranque. Comprueba primero el modo de BIOS.',
    pasos: [
      { t: 'Abre el menú Inicio, escribe **msinfo32** y pulsa Intro.' },
      { t: 'Busca **Modo de BIOS**. Debe poner **UEFI**.' },
      { t: 'Busca **Estado de arranque seguro**. Dirá Activado o Desactivado.' },
      { t: 'Si está en UEFI y desactivado, sigue las instrucciones del fabricante de tu equipo para tu modelo exacto. El menú cambia de una marca a otra.' },
    ],
    resultado: 'Sabes en qué modo arranca tu equipo y si la protección está puesta.',
    siNo: 'Si pone **Heredado**, no actives el arranque seguro. Pasar a UEFI implica convertir el disco: es un trabajo para hacer con copia de seguridad y con alguien que ya lo haya hecho.',
    fuentes: ['ms-seguro', 'ms-msinfo'], terminos: ['secure-boot', 'uefi', 'bios'], video: 'PCA-018',
  },
  {
    id: 'controladores', titulo: 'Actualizar controladores sin programas raros', busqueda: 'Cómo actualizar los controladores en Windows', tema: 'windows', dificultad: 'Fácil', minutos: 10, revisada: R,
    resumen: 'Dos sitios fiables y ningún «actualizador» de pago.',
    aviso: 'No descargues controladores de anuncios ni de webs de terceros. Windows y el fabricante ya los dan gratis.',
    pasos: [
      { t: 'Abre **Configuración**, **Windows Update** y pulsa **Buscar actualizaciones**. Instala lo que salga y reinicia.', w10: 'En Windows 10 está en **Configuración**, **Actualización y seguridad**.' },
      { t: 'Entra en **Opciones avanzadas**, **Actualizaciones opcionales**. Si hay controladores para la pieza que te falla, instálalos.', w10: 'En Windows 10 el enlace **Ver actualizaciones opcionales** está en la propia página de Windows Update.' },
      { t: 'Para la tarjeta gráfica, descarga el controlador en la web de NVIDIA, AMD o Intel según tu modelo.' },
      { t: 'Para sonido, red o chipset, ve a la página de soporte de tu placa o de tu portátil.' },
    ],
    resultado: 'La pieza funciona y en el Administrador de dispositivos no aparece ningún triángulo amarillo.',
    siNo: 'Si algo empeoró justo después de actualizar, abre el Administrador de dispositivos, haz doble clic en la pieza y, en **Controlador**, pulsa el botón de **Revertir**. Y si todo funciona bien, no hace falta actualizar por actualizar.',
    fuentes: ['ms-controladores', 'ms-controladores-wu', 'ms-dispositivos'], terminos: ['driver', 'gpu', 'windows-update'], video: 'PCA-020',
  },
  {
    id: 'copia-seguridad', titulo: 'Hacer una copia de seguridad que sirva', busqueda: 'Cómo hacer una copia de seguridad en Windows', tema: 'seguridad', dificultad: 'Fácil', minutos: 30, revisada: R,
    resumen: 'Antes de cambiar un disco, actualizar Windows o abrir el PC. Si algo sale mal, no pierdes nada.',
    pasos: [
      { t: 'Conecta un disco externo con espacio suficiente.' },
      { t: 'Copia **Documentos**, **Imágenes**, **Escritorio**, **Descargas** y **Vídeos**. Están dentro de **C:**, **Usuarios** y tu nombre.' },
      { t: 'Piensa en lo que vive fuera de ahí: partidas guardadas, marcadores del navegador, proyectos y contraseñas.' },
      { t: 'Si usas cuenta de Microsoft, la aplicación **Copias de seguridad de Windows** guarda carpetas y ajustes en OneDrive. La parte gratuita es de 5 GB, así que no suele caber todo.' },
      { t: 'Abre dos o tres archivos desde el disco externo. Una copia que no has probado no es una copia.' },
      { t: 'Desconecta el disco y guárdalo. Si se queda enchufado, un virus puede cifrarlo también.' },
    ],
    resultado: 'Tus archivos están en dos sitios y has comprobado que se abren.',
    siNo: 'Si el disco original hace ruidos extraños o tarda minutos en abrir carpetas, copia primero lo que no puedas perder y deja de usarlo.',
    fuentes: ['ms-copia'], terminos: ['copia', 'hdd', 'ssd'], video: 'PCA-027',
  },
  {
    id: 'preparar-actualizacion', titulo: 'Preparar el PC antes de una actualización grande', busqueda: 'Qué hacer antes de actualizar a Windows 11', tema: 'windows', dificultad: 'Media', minutos: 40, revisada: R,
    resumen: 'Para pasar a Windows 11 o a una versión nueva sin sustos.',
    aviso: 'No apagues el equipo a mitad de la actualización, aunque la pantalla se quede quieta un buen rato. En portátil, con el cargador puesto.',
    pasos: [
      { t: 'Haz una copia de seguridad y comprueba que se abre.' },
      { t: 'Pasa la aplicación **Comprobación de estado del PC** de Microsoft. Es la que dice si tu equipo es apto.' },
      { t: 'Libera espacio. Windows 11 pide un disco de 64 GB o más, y conviene tener 25 GB libres para trabajar con holgura.' },
      { t: 'Si tu disco está cifrado, localiza la clave de recuperación de BitLocker en tu cuenta de Microsoft, apartado Dispositivos.' },
      { t: 'Instala las actualizaciones pendientes y reinicia. Muchas actualizaciones grandes fallan por esto.' },
      { t: 'Desconecta discos externos, memorias USB y accesorios que no necesites.' },
    ],
    resultado: 'La actualización se instala y, si algo falla, puedes volver atrás.',
    siNo: 'Si no te gusta el resultado, tienes 10 días para volver a la versión anterior en **Configuración**, **Sistema**, **Recuperación**. Pasado ese plazo la opción desaparece.',
    fuentes: ['ms-w11', 'ms-estado', 'ms-espacio'], terminos: ['windows-update', 'copia', 'tpm'],
  },
  {
    id: 'acelerar-arranque', titulo: 'Quitar programas del arranque', busqueda: 'Mi ordenador tarda mucho en encender', tema: 'rendimiento', dificultad: 'Fácil', minutos: 3, revisada: R,
    resumen: 'Gratis, reversible y se nota la próxima vez que enciendas.',
    pasos: [
      { t: 'Pulsa **Ctrl**, **Mayús** y **Esc** y entra en **Aplicaciones de inicio** (en algunas versiones pone «de arranque»).', w10: 'En Windows 10 es la pestaña **Inicio**. Si no ves pestañas, pulsa **Más detalles**.' },
      { t: 'Ordena por **Impacto de inicio** pulsando en el título de la columna.' },
      { t: 'Haz clic derecho en lo que no necesites al encender y elige **Deshabilitar**. No se borra: solo deja de abrirse solo.' },
      { t: 'Deja el antivirus, el audio y lo que lleve el nombre de tu portátil si no sabes qué es.' },
      { t: 'Reinicia y compara.' },
    ],
    resultado: 'El escritorio responde antes y hay menos iconos junto al reloj.',
    siNo: 'Si sigue lento y Windows está en un disco duro, el límite es el disco. Compruébalo con la guía de SSD o disco duro.',
    fuentes: ['ms-inicio', 'ms-rendimiento'], terminos: ['segundo-plano', 'administrador-tareas', 'ssd'], video: 'PCA-006',
  },
  {
    id: 'hercios', titulo: 'Poner el monitor a sus hercios de verdad', busqueda: 'Mi monitor de 144 Hz va a 60 Hz', tema: 'gaming', dificultad: 'Fácil', minutos: 2, revisada: R,
    resumen: 'Windows deja muchos monitores rápidos a 60 Hz y no avisa.',
    pasos: [
      { t: 'Haz clic derecho en el escritorio y entra en **Configuración de pantalla**.' },
      { t: 'Baja hasta **Pantalla avanzada**.', w10: 'En Windows 10 se llama **Configuración de pantalla avanzada**.' },
      { t: 'En **Elige una frecuencia de actualización**, selecciona el número más alto. Si lleva un asterisco, también cambiará la resolución.' },
      { t: 'Si tienes dos monitores, elige arriba cuál quieres cambiar y repite.' },
    ],
    resultado: 'El puntero se mueve más suave y la pantalla dice los hercios que compraste.',
    siNo: 'Si no aparece el número, revisa el cable y la entrada del monitor. Un HDMI antiguo no llega; DisplayPort suele resolverlo. Comprueba también que el cable va a la tarjeta gráfica y no a la placa base.',
    fuentes: ['ms-hz'], terminos: ['hz', 'fps', 'hdmi-dp'], video: 'PCA-008',
  },
  {
    id: 'windows-10-parches', titulo: 'Seguir en Windows 10 con parches', busqueda: 'Windows 10 sigue recibiendo actualizaciones de seguridad', tema: 'windows', dificultad: 'Fácil', minutos: 5, revisada: R,
    resumen: 'El soporte normal terminó en octubre de 2025, pero hay un programa que alarga los parches hasta octubre de 2027.',
    pasos: [
      { t: 'Comprueba que tienes la versión 22H2: escribe **winver** en el menú Inicio.' },
      { t: 'Abre **Configuración**, **Actualización y seguridad**, **Windows Update** e instala todo lo pendiente.' },
      { t: 'En esa misma pantalla, busca el enlace para inscribirte en las **actualizaciones de seguridad extendidas** (ESU).' },
      { t: 'Inicia sesión con una cuenta de Microsoft que sea administradora del equipo. En España y el resto del Espacio Económico Europeo no se paga.' },
    ],
    resultado: 'Windows Update muestra que el equipo está inscrito. Recibirás parches hasta el 12 de octubre de 2027.',
    siNo: 'Si el enlace no aparece, instala antes todas las actualizaciones y reinicia. El programa solo da parches de seguridad: ni funciones nuevas ni soporte técnico.',
    fuentes: ['ms-esu'], terminos: ['esu', 'windows-update', 'tpm'], video: 'PCA-010',
  },
];
export const guia = (id: string) => GUIAS.find((g) => g.id === id);
