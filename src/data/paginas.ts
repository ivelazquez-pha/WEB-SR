import type { ImageMetadata } from 'astro';

// ---- Dispositivos médicos
import dmHero from '../assets/img/paginas/dispositivos-medicos/hero.jpg';
import dmG1 from '../assets/img/paginas/dispositivos-medicos/g1.jpg';
import dmG2 from '../assets/img/paginas/dispositivos-medicos/g2.jpg';
import dmG3 from '../assets/img/paginas/dispositivos-medicos/g3.jpg';
import dmG4 from '../assets/img/paginas/dispositivos-medicos/g4.jpg';
// ---- Servicio técnico
import stHero from '../assets/img/paginas/servicio-tecnico/hero.jpg';
import stC1 from '../assets/img/paginas/servicio-tecnico/c1.jpg';
import stC2 from '../assets/img/paginas/servicio-tecnico/c2.jpg';
import stC3 from '../assets/img/paginas/servicio-tecnico/c3.jpg';
import stC4 from '../assets/img/paginas/servicio-tecnico/c4.jpg';
import stC5 from '../assets/img/paginas/servicio-tecnico/c5.jpg';
// ---- Hemoterapia
import heHero from '../assets/img/paginas/hemoterapia/hero.jpg';
import heG1 from '../assets/img/paginas/hemoterapia/g1.jpg';
import heG2 from '../assets/img/paginas/hemoterapia/g2.jpg';
import heG3 from '../assets/img/paginas/hemoterapia/g3.jpg';
import heG4 from '../assets/img/paginas/hemoterapia/g4.jpg';
// ---- Cirugía
import ciHero from '../assets/img/paginas/cirugia/hero.jpg';
import ciG1 from '../assets/img/paginas/cirugia/g1.jpg';
import ciG2 from '../assets/img/paginas/cirugia/g2.jpg';
import ciG3 from '../assets/img/paginas/cirugia/g3.jpg';
import ciG4 from '../assets/img/paginas/cirugia/g4.jpg';
// ---- Diálisis
import diHero from '../assets/img/paginas/dialisis/hero.jpg';
import diG1 from '../assets/img/paginas/dialisis/g1.jpg';
import diG2 from '../assets/img/paginas/dialisis/g2.jpg';
import diG3 from '../assets/img/paginas/dialisis/g3.jpg';
import diG4 from '../assets/img/paginas/dialisis/g4.jpg';
// ---- Medicamentos
import meHero from '../assets/img/paginas/medicamentos/hero.jpg';
import meWide from '../assets/img/paginas/medicamentos/wide.jpg';
// ---- Equipos médicos
import eqHero from '../assets/img/paginas/equipos-medicos/hero.jpg';
// ---- UT
import utHero from '../assets/img/paginas/ut/hero.jpg';
import utLogo from '../assets/img/paginas/ut/logo.png';
// ---- División hospitalaria
import dvHero from '../assets/img/paginas/division-hospitalaria/hero.jpg';
import dvG1 from '../assets/img/paginas/division-hospitalaria/g1.jpg';
import dvG2 from '../assets/img/paginas/division-hospitalaria/g2.jpg';
import dvG3 from '../assets/img/paginas/division-hospitalaria/g3.jpg';
import dvG4 from '../assets/img/paginas/division-hospitalaria/g4.jpg';

/** Fragmento de texto. Un objeto { b } es énfasis (Inter SemiBold #2f5198, o Medium con w: 500). */
export type Run = string | { b: string; w?: 500 };
export type Parrafo = Run[];
/** fill: Figma estira la imagen completa al recuadro (sin recorte); se replica con object-fit: fill */
export type Foto = { img: ImageMetadata; alt: string; fill?: boolean };

export type Galeria =
  | { tipo: 'grid'; top: number; left: number; fotos: Foto[] } // 4 tarjetas 361x552, radio 50, separación 40
  | { tipo: 'carrusel'; top: number; left: number; width: number; height: number; fotos: Foto[] } // 473x527, radio 51, scroll horizontal
  | { tipo: 'ancha'; top: number; left: number; width: number; height: number; foto: Foto } // radio 65
  | { tipo: 'ninguna' };

/**
 * Posiciones en px del frame de Figma de 1920 (coordenada Y absoluta del frame de la página; el header ocupa 0–175,
 * la plantilla las convierte a relativas a la sección principal).
 */
export type Pagina = {
  ruta: string; // /slug
  /** Nombre legible para el JSON-LD y las migas de pan (por defecto, el h1 unido) */
  nombre?: string;
  metaTitle: string;
  metaDescription: string;
  h1: string[]; // líneas del título (una por renglón del diseño)
  h1Top: number;
  h1Width: number;
  logo?: { img: ImageMetadata; alt: string; left: number; top: number; width: number; height: number }; // UT
  lead: string;
  leadLeft: number;
  leadTop: number;
  leadWidth: number;
  leadLeading?: number; // 40 por defecto
  btnLeft: number;
  btnTop: number;
  hero: { img: ImageMetadata; alt: string; fill?: boolean; fadeLeft?: number; fadeTop?: number }; // fade: x/y relativos al diseño (por defecto 0 / 170)
  bodyLeft: number;
  bodyTop: number;
  bodyWidth: number;
  body: Parrafo[];
  formTop: number; // Y del título "Contactanos para más info."
  galeria: Galeria;
  footerTop: number; // Y donde empieza el footer azul en el frame
};

export const PAGINAS = {
  'dispositivos-medicos': {
    ruta: '/dispositivos-medicos',
    metaTitle: 'Dispositivos médicos e insumos | Salud Renal',
    metaDescription: 'Dispositivos e insumos médicos para procedimientos y atención sanitaria, con asesoramiento personalizado para hospitales, clínicas y sanatorios de Córdoba.',
    h1: ['Dispositivos', 'médicos'],
    h1Top: 422,
    h1Width: 439,
    lead: 'Dispositivos e insumos médicos destinados a acompañar distintos procedimientos y necesidades de atención sanitaria.',
    leadLeft: 127,
    leadTop: 593,
    leadWidth: 533,
    btnLeft: 127,
    btnTop: 745,
    hero: { img: dmHero, alt: 'Bomba de infusión sobre un pie de suero', fill: true },
    bodyLeft: 114,
    bodyTop: 1309,
    bodyWidth: 704,
    body: [
      ['En Salud Renal ofrecemos una propuesta de ', { b: 'dispositivos e insumos médicos' }, ' orientada a responder a las necesidades de los profesionales e instituciones de salud.'],
      ['Comprendemos la importancia de contar con productos adecuados para cada procedimiento y entorno asistencial. Por eso, trabajamos desde un enfoque que integra conocimiento del sector, asesoramiento personalizado y atención a los requerimientos de cada institución.'],
      ['Nuestro compromiso es ', { b: 'facilitar el acceso a soluciones' }, ' que acompañen el trabajo cotidiano de los equipos de salud.'],
    ],
    formTop: 1309,
    galeria: {
      tipo: 'grid', top: 1983, left: 178,
      fotos: [
        { img: dmG1, alt: 'Equipo de tratamiento de agua con manómetros' },
        { img: dmG2, alt: 'Equipo médico naranja montado en un soporte' },
        { img: dmG3, alt: 'Bomba de infusión en un pie de suero', fill: true },
        { img: dmG4, alt: 'Bombas de infusión apiladas en un soporte', fill: true },
      ],
    },
    footerTop: 2632,
  },

  'servicio-tecnico': {
    ruta: '/servicio-tecnico',
    metaTitle: 'Servicio técnico de equipos médicos | Salud Renal',
    metaDescription: 'Instalación, puesta en marcha, mantenimiento preventivo y correctivo, repuestos y asesoramiento técnico para equipamiento médico en Córdoba y todo el país.',
    h1: ['Servicio', 'Técnico'],
    h1Top: 408,
    h1Width: 439,
    lead: 'Instalación, mantenimiento y soporte especializado para acompañar el funcionamiento del equipamiento médico.',
    leadLeft: 127,
    leadTop: 593,
    leadWidth: 533,
    btnLeft: 127,
    btnTop: 745,
    hero: { img: stHero, alt: 'Sala de servicio técnico con equipos de diálisis y un sillón' },
    bodyLeft: 114,
    bodyTop: 1332,
    bodyWidth: 704,
    body: [
      ['El respaldo de un equipo médico no termina con su entrega. Su correcto funcionamiento requiere ', { b: 'atención especializada y acompañamiento' }, ' a lo largo del tiempo.'],
      ['En Salud Renal contamos con una propuesta de servicio técnico orientada a brindar soporte durante las distintas etapas de utilización del equipamiento médico.'],
      ['A través de servicios de instalación, puesta en marcha, mantenimiento preventivo y correctivo, provisión de repuestos y asesoramiento técnico, ', { b: 'buscamos responder a las necesidades de cada institución.' }],
    ],
    formTop: 1332,
    galeria: {
      tipo: 'carrusel', top: 1960, left: 114, width: 1623, height: 600,
      fotos: [
        { img: stC1, alt: 'Técnico operando un equipo de diálisis' },
        { img: stC2, alt: 'Mano con un celular junto al panel de un equipo médico' },
        { img: stC3, alt: 'Profesional ajustando una bomba de infusión' },
        { img: stC4, alt: 'Técnico de Salud Renal trabajando con equipamiento médico' },
        { img: stC5, alt: 'Equipamiento médico durante una tarea de mantenimiento' },
      ],
    },
    footerTop: 2632,
  },

  hemoterapia: {
    ruta: '/hemoterapia',
    metaTitle: 'Hemoterapia: insumos y equipamiento | Salud Renal',
    metaDescription: 'Productos e insumos especializados para hemoterapia y medicina transfusional, con asesoramiento y atención personalizada para bancos de sangre e instituciones.',
    h1: ['Hemoterapia'],
    h1Top: 408,
    h1Width: 439,
    lead: 'Productos e insumos especializados para acompañar los procesos de hemoterapia y medicina transfusional.',
    leadLeft: 124,
    leadTop: 534,
    leadWidth: 439,
    btnLeft: 127,
    btnTop: 745,
    hero: { img: heHero, alt: 'Profesional con guantes azules asistiendo el brazo de un paciente' },
    bodyLeft: 114,
    bodyTop: 1332,
    bodyWidth: 653,
    body: [
      ['En Salud Renal ofrecemos ', { b: 'productos e insumos ' }, 'destinados a acompañar las actividades de esta especialidad, comprendiendo las necesidades de los profesionales y las instituciones que trabajan en el área.'],
      ['Nuestra propuesta combina soluciones especializadas con ', { b: 'asesoramiento y atención personalizada' }, ', buscando responder a los requerimientos propios de los procesos de hemoterapia y medicina transfusional.'],
    ],
    formTop: 1332,
    galeria: {
      tipo: 'grid', top: 1954, left: 160,
      fotos: [
        { img: heG1, alt: 'Profesional colocando una vía en el brazo de un paciente' },
        { img: heG2, alt: 'Tubos de extracción de sangre y materiales sobre una mesa', fill: true },
        { img: heG3, alt: 'Profesional de la salud explicando una planilla a una paciente' },
        { img: heG4, alt: 'Set de infusión sobre una superficie', fill: true },
      ],
    },
    footerTop: 2632,
  },

  cirugia: {
    ruta: '/cirugia',
    metaTitle: 'Insumos y soluciones para cirugía | Salud Renal',
    metaDescription: 'Insumos y soluciones especializadas para el entorno quirúrgico: respuestas a las necesidades de los equipos profesionales y las instituciones de salud.',
    h1: ['Cirugía'],
    h1Top: 408,
    h1Width: 439,
    // \n = salto de línea forzado del diseño
    lead: 'Insumos y soluciones especializadas para acompañar los procedimientos y\nlas necesidades del entorno quirúrgico.',
    leadLeft: 124,
    leadTop: 534,
    leadWidth: 470,
    btnLeft: 127,
    btnTop: 745,
    hero: { img: ciHero, alt: 'Cirujano con lupas operando en el quirófano' },
    bodyLeft: 124,
    bodyTop: 1306,
    bodyWidth: 628,
    body: [
      ['El ámbito quirúrgico requiere productos específicos y una atención cuidadosa de las necesidades de cada procedimiento.'],
      ['En Salud Renal ofrecemos ', { b: 'soluciones destinadas a acompañar el trabajo de los profesionales y equipos ' }, 'que intervienen en las distintas etapas de la actividad quirúrgica.'],
      ['Trabajamos para brindar respuestas acordes a los requerimientos de las instituciones y sus equipos profesionales.'],
    ],
    formTop: 1321,
    galeria: {
      tipo: 'grid', top: 1954, left: 160,
      fotos: [
        { img: ciG1, alt: 'Manos del equipo quirúrgico con instrumental' },
        { img: ciG2, alt: 'Cirujano colocándose el equipo de protección' },
        { img: ciG3, alt: 'Profesional colocándose una bata quirúrgica' },
        { img: ciG4, alt: 'Profesional con barbijo y camisolín azul' },
      ],
    },
    footerTop: 2632,
  },

  dialisis: {
    ruta: '/dialisis',
    metaTitle: 'Diálisis: máquinas e insumos | Salud Renal',
    metaDescription: 'Máquinas, productos e insumos para tratamientos de diálisis y centros especializados, con asesoramiento y acompañamiento comercial para instituciones de salud.',
    h1: ['Diálisis'],
    h1Top: 408,
    h1Width: 439,
    lead: 'Productos, insumos y máquinas para los tratamientos de diálisis y la actividad de los centros especializados.',
    leadLeft: 124,
    leadTop: 534,
    leadWidth: 460,
    btnLeft: 124,
    btnTop: 721,
    hero: { img: diHero, alt: 'Filtro de diálisis y paciente recibiendo tratamiento' },
    bodyLeft: 124,
    bodyTop: 1311,
    bodyWidth: 605,
    body: [
      ['Los tratamientos de diálisis requieren soluciones específicas y una provisión adecuada de los insumos y máquinas necesarias para su desarrollo.'],
      ['Entendemos la importancia de contar con un proveedor que conozca las particularidades de esta especialidad. '],
      ['Por eso, priorizamos el ', { b: 'asesoramiento, la atención personalizada y el acompañamiento comercial,' }, ' construyendo relaciones de confianza con las instituciones que trabajan en el cuidado de la salud renal.'],
    ],
    formTop: 1332,
    galeria: {
      tipo: 'grid', top: 1981, left: 160,
      fotos: [
        { img: diG1, alt: 'Máquina de hemodiálisis con monitor' },
        { img: diG2, alt: 'Set de tubuladuras para hemodiálisis' },
        { img: diG3, alt: 'Equipo de tratamiento de agua con manómetros' },
        { img: diG4, alt: 'Insumos de diálisis en bolsas' },
      ],
    },
    footerTop: 2632,
  },

  medicamentos: {
    ruta: '/medicamentos',
    metaTitle: 'Distribución de medicamentos | Salud Renal',
    metaDescription: 'Comercialización y distribución de medicamentos para hospitales, clínicas y sanatorios, con atención personalizada y abastecimiento adaptado a cada institución.',
    h1: ['Medicamentos'],
    h1Top: 408,
    h1Width: 460,
    lead: 'Comercialización y distribución de medicamentos para hospitales, clínicas, sanatorios y otras instituciones de salud.',
    leadLeft: 124,
    leadTop: 534,
    leadWidth: 495,
    btnLeft: 124,
    btnTop: 721,
    hero: { img: meHero, alt: 'Depósito con estanterías de cajas de medicamentos' },
    bodyLeft: 124,
    bodyTop: 1304,
    bodyWidth: 615,
    body: [
      ['En Salud Renal estamos en la ', { b: 'comercialización y distribución ' }, 'de medicamentos destinados al abastecimiento de instituciones de salud.'],
      ['Ofrecemos una propuesta orientada a responder a las necesidades de hospitales, clínicas y sanatorios, facilitando el acceso a medicamentos para distintas áreas y especialidades médicas.'],
      ['Combinamos nuestra experiencia en el sector con ', { b: 'atención personalizada y asesoramiento comercial,' }, ' brindando soluciones de abastecimiento adaptadas a los requerimientos de cada institución.'],
    ],
    formTop: 1325,
    galeria: {
      tipo: 'ancha', top: 2018, left: 124, width: 1613, height: 511,
      foto: { img: meWide, alt: 'Farmacéutica tomando una caja de medicamento de la estantería' },
    },
    footerTop: 2632,
  },

  'equipos-medicos': {
    ruta: '/equipos-medicos',
    metaTitle: 'Venta y alquiler de equipos médicos | Salud Renal',
    metaDescription: 'Venta y alquiler de equipos médicos para distintas especialidades, con asesoramiento personalizado y respaldo técnico especializado para instituciones de salud.',
    h1: ['Equipos médicos'],
    h1Top: 408,
    h1Width: 534,
    lead: 'Venta y alquiler de equipos médicos para diferentes especialidades, con asesoramiento personalizado y respaldo técnico especializado.',
    leadLeft: 124,
    leadTop: 523,
    leadWidth: 534,
    leadLeading: 34,
    btnLeft: 124,
    btnTop: 721,
    hero: { img: eqHero, alt: 'Máquina de hemodiálisis con pantalla táctil', fadeLeft: 6, fadeTop: 172 },
    bodyLeft: 124,
    bodyTop: 1304,
    bodyWidth: 672,
    body: [
      ['Soluciones de ', { b: 'venta y alquiler de equipamiento ' }, 'médico destinadas a instituciones de salud, contemplando las necesidades de distintas especialidades y entornos asistenciales.'],
      ['Nuestra propuesta permite acceder a equipos médicos mediante diferentes modalidades de contratación, adaptándonos a los requerimientos operativos de cada institución.'],
      ['Complementamos este servicio con ', { b: 'asesoramiento especializado y acompañamiento técnico', w: 500 }, ', brindando respaldo durante las distintas etapas de utilización del equipamiento.'],
    ],
    formTop: 1325,
    galeria: { tipo: 'ninguna' },
    footerTop: 2074,
  },

  ut: {
    ruta: '/ut',
    nombre: 'UT - Unidad de Tratamiento',
    metaTitle: 'UT, Unidad de Tratamiento y diálisis | Salud Renal',
    metaDescription: 'Unidad de Tratamiento: espacio de atención especializada con centro de diálisis y equipos de alta gama para pacientes que requieren cuidados específicos.',
    h1: ['UT'],
    h1Top: 408,
    h1Width: 439,
    logo: { img: utLogo, alt: 'Centro Modelo Renal Córdoba', left: 206, top: 401, width: 275, height: 88 },
    lead: 'Un espacio de atención especializada, orientado a brindar tratamientos y acompañamiento a pacientes que requieren cuidados específicos.',
    leadLeft: 124,
    leadTop: 534,
    leadWidth: 570,
    btnLeft: 124,
    btnTop: 721,
    hero: { img: utHero, alt: 'Sala de diálisis con sillones azules y equipos' },
    bodyLeft: 124,
    bodyTop: 1340,
    bodyWidth: 616,
    body: [
      ['La Unidad de Tratamiento es un ', { b: 'espacio de atención sanitaria ' }, 'que brinda servicios especializados, con un enfoque centrado en las necesidades de cada paciente.'],
      ['Su actividad se orienta a ofrecer un entorno de atención profesional, donde el conocimiento médico, los recursos asistenciales y el acompañamiento forman parte del proceso de cuidado.'],
      ['Un espacio dedicado a contribuir al bienestar de las personas.'],
    ],
    formTop: 1332,
    galeria: { tipo: 'ninguna' },
    footerTop: 2056,
  },

  'division-hospitalaria': {
    ruta: '/division-hospitalaria',
    metaTitle: 'División hospitalaria: insumos y soluciones | Salud Renal',
    metaDescription: 'Insumos, equipamiento y soporte especializado para el funcionamiento diario de hospitales, clínicas y sanatorios. Atención cercana y asesoramiento comercial.',
    h1: ['División', 'hospitalaria'],
    h1Top: 408,
    h1Width: 439,
    lead: 'Insumos y soluciones para acompañar las necesidades operativas y asistenciales de las instituciones de salud.',
    leadLeft: 127,
    leadTop: 593,
    leadWidth: 491,
    btnLeft: 127,
    btnTop: 745,
    hero: { img: dvHero, alt: 'Pasillo de hospital con personal de salud' },
    bodyLeft: 114,
    bodyTop: 1332,
    bodyWidth: 624,
    body: [
      ['El funcionamiento de una institución sanitaria requiere una ', { b: 'respuesta constante a múltiples necesidades' }, ' de abastecimiento y atención.'],
      ['Nuestra División Hospitalaria reúne soluciones destinadas a acompañar la actividad diaria de hospitales, clínicas y sanatorios, contemplando las particularidades de sus diferentes áreas y servicios.'],
      ['En Salud Renal buscamos establecer relaciones comerciales cercanas, ofreciendo ', { b: 'asesoramiento y una atención orientada' }, ' a facilitar la gestión de los requerimientos institucionales.'],
    ],
    formTop: 1332,
    galeria: {
      tipo: 'grid', top: 1963, left: 160,
      fotos: [
        { img: dvG1, alt: 'Profesionales de la salud chocando las manos' },
        { img: dvG2, alt: 'Médica sosteniendo la mano de un paciente' },
        { img: dvG3, alt: 'Profesional con cofia y barbijo colocándose el camisolín' },
        { img: dvG4, alt: 'Profesional con estetoscopio y los brazos cruzados' },
      ],
    },
    footerTop: 2632,
  },
} satisfies Record<string, Pagina>;

export type PaginaId = keyof typeof PAGINAS;
