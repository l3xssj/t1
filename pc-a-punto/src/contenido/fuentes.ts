/** Documentación consultada. La fecha es la última vez que se leyó. */
export interface Fuente { titulo: string; quien: string; url: string; consultado: string }
const D = '2026-12-29';
const ms = (titulo: string, url: string): Fuente => ({ titulo, quien: 'Microsoft', url: url.startsWith('http') ? url : 'https://support.microsoft.com/es-es/windows/' + url, consultado: D });
export const FUENTES = {
  'ms-espacio': ms('Liberar espacio en unidades de disco en Windows', 'liberar-espacio-en-unidades-de-disco-en-windows-85529ccb-c365-490d-b548-831022bc9b32'),
  'ms-tpm': ms('Habilitar TPM 2.0 en el equipo', 'habilitar-tpm-2-0-en-el-equipo-1fd5a332-360d-4f46-a1e7-ae6b0c90645c'),
  'ms-controladores': ms('Actualizar controladores con el Administrador de dispositivos', 'hardware/drivers/update-drivers-through-device-manager-in-windows'),
  'ms-controladores-wu': ms('Obtener automáticamente controladores recomendados', 'obtener-autom%C3%A1ticamente-controladores-de-hardware-recomendados-y-actualizados-0549a8d9-4842-8acb-75fa-a6faadb62507'),
  'ms-copia': ms('Copias de seguridad de Windows', 'realizar-copias-de-seguridad-y-restaurar-con-copias-de-seguridad-de-windows-87a81f8a-78fa-456e-b521-ac0560e32338'),
  'ms-seguro': ms('Habilitar el arranque seguro', 'security/secure-boot-enablement-guide'),
  'ms-dispositivos': ms('Abrir el Administrador de dispositivos', 'abrir-el-administrador-de-dispositivos-a7f2db46-faaf-24f0-8b7b-9e4a6032fc8c'),
  'ms-inicio': ms('Configurar las aplicaciones de inicio en Windows', 'configurar-aplicaciones-de-inicio-en-windows-115a420a-0bff-4a6f-90e0-1934c844e473'),
  'ms-w11': ms('Requisitos del sistema de Windows 11', 'experience/compatibility/windows-11-system-requirements'),
  'ms-cpu-intel': ms('Procesadores Intel compatibles con Windows 11', 'https://learn.microsoft.com/es-es/windows-hardware/design/minimum/supported/windows-11-supported-intel-processors'),
  'ms-cpu-amd': ms('Procesadores AMD compatibles con Windows 11', 'https://learn.microsoft.com/es-es/windows-hardware/design/minimum/supported/windows-11-supported-amd-processors'),
  'ms-rendimiento': ms('Sugerencias para mejorar el rendimiento del PC', 'experience/performance-optimization/tips-to-improve-pc-performance-in-windows'),
  'ms-discos': ms('Administración de discos en Windows', 'administraci%C3%B3n-de-discos-en-windows-ad88ba19-f0d3-0809-7889-830f63e94405'),
  'ms-update': ms('Solucionar problemas de actualización de Windows', 'solucionar-problemas-de-actualizaci%C3%B3n-de-windows-188c2b0f-10a7-d72f-65b8-32d177eb136c'),
  'ms-update-sol': ms('Solucionador de problemas de Windows Update', 'solucionador-de-problemas-de-windows-update-19bc41ca-ad72-ae67-af3c-89ce169755dd'),
  'ms-estado': ms('Usar la aplicación Comprobación de estado del PC', 'experience/compatibility/how-to-use-the-pc-health-check-app'),
  'ms-almacenamiento': ms('Configuración de almacenamiento en Windows', 'experience/storage-filemanagement/storage-settings-in-windows'),
  'ms-herramientas': ms('Herramientas de configuración del sistema', 'experience/system-configuration-tools-in-windows'),
  'ms-msinfo': ms('Descripción de Información del sistema (msinfo32)', 'https://support.microsoft.com/es-ES/Windows/Experience/description-of-microsoft-system-information-msinfo32-exe-tool'),
  'ms-hz': ms('Cambiar la frecuencia de actualización del monitor', 'hardware/display-graphics/change-the-refresh-rate-on-your-monitor-in-windows'),
  'ms-esu': ms('Actualizaciones de seguridad extendidas de Windows 10', 'https://www.microsoft.com/es-es/windows/extended-security-updates'),
  'ms-clickfix': ms('Análisis de la técnica de engaño ClickFix (en inglés)', 'https://www.microsoft.com/en-us/security/blog/2025/08/21/think-before-you-clickfix-analyzing-the-clickfix-social-engineering-technique'),
  'kingston-m2': { titulo: '2 tipos de SSD M.2: SATA y NVMe', quien: 'Kingston', url: 'https://www.kingston.com/es/blog/pc-performance/two-types-m2-vs-ssd', consultado: D },
  'kingston-ddr': { titulo: 'DDR4 y DDR5: diferencias y compatibilidad', quien: 'Kingston', url: 'https://www.kingston.com/es/blog/pc-performance/ddr-memory-generation-differences', consultado: D },
  'kingston-canales': { titulo: 'Reglas de ocupación de memorias DDR4 y DDR5', quien: 'Kingston', url: 'https://www.kingston.com/es/memory/memory-population-rules', consultado: D },
  'kingston-instalar': { titulo: 'Cómo instalar un SSD NVMe M.2', quien: 'Kingston', url: 'https://www.kingston.com/es/blog/personal-storage/install-m2-ssd', consultado: D },
  'corsair-ranuras': { titulo: '¿Qué ranuras de memoria RAM debo utilizar?', quien: 'Corsair', url: 'https://www.corsair.com/es/es/explorer/diy-builder/memory/which-ram-slots-should-i-use', consultado: D },
  'corsair-cables': { titulo: '¿Qué cables de la fuente van dónde?', quien: 'Corsair', url: 'https://www.corsair.com/es/es/explorer/diy-builder/power-supply-units/which-psu-cables-go-where', consultado: D },
  'nvidia-dlss': { titulo: 'Tecnología DLSS y gráficas compatibles', quien: 'NVIDIA', url: 'https://www.nvidia.com/en-us/geforce/technologies/dlss', consultado: D },
  'amd-fsr': { titulo: 'Tecnologías AMD FSR y requisitos', quien: 'AMD', url: 'https://www.amd.com/es/products/graphics/technologies/fidelityfx/super-resolution.html', consultado: D },
  'msi-z390': { titulo: 'MPG Z390 GAMING PLUS, especificaciones y manual', quien: 'MSI', url: 'https://www.msi.com/Motherboard/mpg-z390-gaming-plus/Specification', consultado: D },
  'msi-tpm': { titulo: 'Activar TPM en placas MSI', quien: 'MSI', url: 'https://www.msi.com/blog/How-to-Enable-TPM-on-MSI-Motherboards-Featuring-TPM-2-0', consultado: D },
} satisfies Record<string, Fuente>;
export type IdFuente = keyof typeof FUENTES;
