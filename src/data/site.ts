import type { ImageMetadata } from 'astro';

// Íconos de la barra de categorías
import iconSyringe from '../assets/img/iconos/syringe.png';
import iconFindClinic from '../assets/img/iconos/find-clinic.png';
import iconScalpel from '../assets/img/iconos/scalpel.png';
import iconTools from '../assets/img/iconos/tools.png';
import iconMask from '../assets/img/iconos/protection-mask.png';
import iconGlucometer from '../assets/img/iconos/glucometer.png';
import iconRh from '../assets/img/iconos/rh.png';
import iconPill from '../assets/img/iconos/pill.png';
import iconEcg from '../assets/img/iconos/ecg.png';

// Fotos de "Nuestros Servicios"
import imgDispositivos from '../assets/img/home/servicios/dispositivos-medicos.jpg';
import imgDivision from '../assets/img/servicios/division-hospitalaria.png';
import imgServicioTecnico from '../assets/img/home/servicios/servicio-tecnico.jpg';
import imgCirugia from '../assets/img/servicios/cirugia.png';
import imgHemoterapia from '../assets/img/servicios/hemoterapia.png';
import imgDialisis from '../assets/img/home/servicios/dialisis.jpg';
import imgMedicamentos from '../assets/img/servicios/medicamentos.jpg';
import imgEquipo from '../assets/img/servicios/equipo-medico.png';
import imgUT from '../assets/img/home/servicios/ut-unidad-tratamiento.jpg';

// Redes del footer
import iconInstagram from '../assets/img/home/redes/instagram.png';
import iconLinkedin from '../assets/img/home/redes/linkedin.png';
import iconGmail from '../assets/img/home/redes/gmail.png';

export const SITE = {
  name: 'Salud Renal',
  url: 'https://saludrenal.com.ar',
  locale: 'es_AR',
  title: 'Equipamiento médico e insumos hospitalarios | Salud Renal',
  description:
    'Empresa cordobesa de equipamiento médico, insumos hospitalarios, medicamentos, diálisis y servicio técnico para hospitales, clínicas y sanatorios.',
  // Pendientes (no inventar): si se completan, el JSON-LD y los enlaces de contacto los incluyen; si están vacíos se omiten.
  email: '',
  telefono: '',
  // Dirección tomada del diseño (sección "Dónde nos encontramos")
  direccion: { calle: 'Blvd. Rivadavia 4088', ciudad: 'Córdoba', provincia: 'Córdoba', cp: 'X5147', pais: 'AR' },
};

// Destinos de los enlaces. Absolutos para que funcionen igual desde la home y desde las páginas internas.
export const LINKS = {
  inicio: '/#inicio',
  nosotros: '/#nosotros',
  ubicacion: '/#ubicacion',
  contacto: '/#contacto',
  servicios: '/#servicios',
  trabaja: '/trabaja-con-nosotros',
};

export const NAV = [
  { label: 'Inicio', href: LINKS.inicio, key: 'inicio' },
  { label: 'Nosotros', href: LINKS.nosotros, key: 'nosotros' },
  { label: 'Ubicación', href: LINKS.ubicacion, key: 'ubicacion' },
  { label: 'Contactanos', href: LINKS.contacto, key: 'contacto' },
];

// Barra de categorías del hero. x = posición absoluta en el frame de 1920px (Figma).
export type Categoria = { label: string; icon: ImageMetadata; labelX: number; iconX: number; href: string };
export const CATEGORIAS: Categoria[] = [
  { label: 'Dispositivos médicos', icon: iconSyringe, labelX: 167, iconX: 225, href: '/dispositivos-medicos' },
  { label: 'División hospitalaria', icon: iconFindClinic, labelX: 394, iconX: 441, href: '/division-hospitalaria' },
  { label: 'Cirugía', icon: iconScalpel, labelX: 624, iconX: 624, href: '/cirugia' },
  { label: 'Servicio Técnico', icon: iconTools, labelX: 745, iconX: 781, href: '/servicio-tecnico' },
  { label: 'Ropa Descartable', icon: iconMask, labelX: 945, iconX: 984, href: LINKS.servicios },
  { label: 'Hemoterapia', icon: iconGlucometer, labelX: 1156, iconX: 1173, href: '/hemoterapia' },
  { label: 'Diálisis', icon: iconRh, labelX: 1325, iconX: 1326, href: '/dialisis' },
  { label: 'Medicamentos', icon: iconPill, labelX: 1445, iconX: 1477, href: '/medicamentos' },
  { label: 'Equipo Médico', icon: iconEcg, labelX: 1631, iconX: 1662, href: '/equipos-medicos' },
];

export const STATS: { value: string; label: string; valueX: number; labelX: number; row: 0 | 1; labelW?: number; center?: boolean }[] = [
  { value: '+15 años', label: 'Acompañando a empresas líderes', valueX: 1079, labelX: 1087, row: 0 },
  { value: '+1500', label: 'Equipos medicos instalados', valueX: 1530, labelX: 1514, row: 0 },
  { value: '+150', label: 'Clientes', valueX: 1153, labelX: 1204, row: 1 },
  { value: '+2500', label: 'Productos comercializados SKU', valueX: 1523, labelX: 1495, row: 1, labelW: 295, center: true },
];

// Tarjetas de servicios. x/y = posición absoluta en el frame HOME de Figma (1920px).
// Los textos y sus posiciones (en %) son los del estado hover ("Variante2") de cada tarjeta.
export type Servicio = {
  id: string;
  title: string[]; // líneas del título tal cual el diseño
  desc: string;
  img: ImageMetadata;
  alt: string;
  x: number;
  y: number;
  titleRight?: number; // % (por defecto 13.75)
  titleInset?: [number, number]; // top, bottom (%) si difiere del resto (UT)
  href: string; // página interna del servicio
  desc_inset: [number, number, number]; // top, right, bottom (%)
};
export const SERVICIOS: Servicio[] = [
  { id: 'dispositivos-medicos', href: '/dispositivos-medicos', title: ['Dispositivos Médicos'], desc: 'Comercialización de dispositivos destinados al diagnóstico, tratamiento y monitoreo de pacientes.', img: imgDispositivos, alt: 'Paciente internada junto a una bomba de infusión', x: 393, y: 2734, desc_inset: [78.05, 17.77, 12.79] },
  { id: 'division-hospitalaria', href: '/division-hospitalaria', title: ['División hospitalaria'], desc: 'Insumos, equipamiento y soporte especializado.', img: imgDivision, alt: 'Pasillo de hospital moderno', x: 782, y: 2734, desc_inset: [79.58, 17.77, 14.31] },
  { id: 'servicio-tecnico', href: '/servicio-tecnico', title: ['Servicio ', 'Técnico'], desc: 'Instalación, mantenimiento preventivo y correctivo de equipamiento médico.', img: imgServicioTecnico, alt: 'Técnico realizando mantenimiento de un equipo médico', x: 1171, y: 2738, desc_inset: [79.58, 17.77, 14.31] },
  { id: 'hemoterapia', href: '/hemoterapia', title: ['Hemoterapia'], desc: 'Insumos y equipamiento para bancos de sangre y servicios de hemoterapia. ', img: imgHemoterapia, alt: 'Profesional de la salud asistiendo el brazo de un paciente', x: 393, y: 3302, desc_inset: [77.86, 17.77, 16.03] },
  { id: 'dialisis', href: '/dialisis', title: ['Diálisis'], desc: 'Equipamiento, insumos y soporte técnico para terapias de reemplazo renal.', img: imgDialisis, alt: 'Paciente recibiendo tratamiento de diálisis', x: 782, y: 3302, desc_inset: [76.34, 17.77, 14.5] },
  { id: 'equipo-medico', href: '/equipos-medicos', title: ['Equipamiento', 'médico'], desc: ' Venta y alquiler de equipos médicos para diferentes especialidades. ', img: imgEquipo, alt: 'Equipos médicos de monitoreo en un consultorio', x: 1171, y: 3302, desc_inset: [78.24, 17.77, 15.65] },
  { id: 'ut', href: '/ut', title: ['UT'], desc: 'Centro de diálisis con equipos de alta gama ', img: imgUT, alt: 'Sala de diálisis con sillones y equipos', x: 393, y: 3870, titleInset: [61.26, 29.77], desc_inset: [77.1, 47.28, 16.79] },
  { id: 'medicamentos', href: '/medicamentos', title: ['Medicamentos'], desc: 'Distribución y provisión de medicamentos para instituciones de salud.', img: imgMedicamentos, alt: 'Farmacéutica seleccionando medicamentos de una estantería', x: 782, y: 3866, titleRight: 5.73, desc_inset: [76.34, 11.75, 17.56] },
  { id: 'cirugia', href: '/cirugia', title: ['Cirugía'], desc: 'Insumos destinados a cirugías de diversos tipos y a procedimientos de alta complejidad.', img: imgCirugia, alt: 'Cirujano con cofia y barbijo en el quirófano', x: 1171, y: 3866, desc_inset: [76.34, 17.77, 14.5] },
];

// Redes del footer (posición x en el frame de 1920px). LinkedIn y Gmail no tienen destino en el diseño.
export const SOCIALS: { name: string; icon: ImageMetadata; x: number; href?: string }[] = [
  { name: 'Instagram', icon: iconInstagram, x: 1414, href: 'https://www.instagram.com/saludrenal_?dlrf=MWx3cWZ3cDdscXE3NA==' },
  { name: 'LinkedIn', icon: iconLinkedin, x: 1480 }, // TODO: URL de LinkedIn
  { name: 'Gmail', icon: iconGmail, x: 1546 }, // TODO: mailto: cuando exista SITE.email
];

// Campos del formulario de contacto (placeholders del diseño)
export const CAMPOS_CONTACTO = [
  { name: 'nombre', label: 'Nombre y Apellido', type: 'text', autocomplete: 'name' },
  { name: 'email', label: 'Mail', type: 'email', autocomplete: 'email' },
  { name: 'telefono', label: 'Nº de Tel.', type: 'tel', autocomplete: 'tel' },
  { name: 'consulta', label: 'Consulta', type: 'text', autocomplete: 'off' },
] as const;
