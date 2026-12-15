import { SITE, SERVICIOS, SOCIALS, type Servicio } from '../data/site';

/** Nombre legible de un servicio (títulos con saltos de línea: 'Servicio ' + 'Técnico' → 'Servicio Técnico') */
export const nombreServicio = (s: Servicio) => s.title.join(' ').replace(/\s+/g, ' ').trim();

export interface Crumb { name: string; path: string }
export interface ServicioLd { name: string; description: string; path: string }

interface Opts {
  canonical: string;
  title: string;
  description: string;
  /** URL absoluta de la imagen principal */
  image: string;
  crumbs?: Crumb[];
  service?: ServicioLd;
}

const abs = (path: string) => new URL(path, SITE.url).href;

function organizacion(image: string) {
  const org: Record<string, unknown> = {
    '@type': ['Organization', 'LocalBusiness'],
    '@id': `${SITE.url}/#organization`,
    name: SITE.name,
    url: `${SITE.url}/`,
    logo: { '@type': 'ImageObject', url: abs('/logo-salud-renal.png'), width: 1008, height: 159 },
    image,
    description: SITE.description,
    slogan: 'Soluciones integrales para la salud',
    areaServed: { '@type': 'Country', name: 'Argentina' },
    knowsAbout: ['Equipamiento médico', 'Insumos hospitalarios', 'Dispositivos médicos', 'Diálisis', 'Hemoterapia', 'Cirugía', 'Medicamentos', 'Servicio técnico de equipos médicos'],
    // Sin parámetros de seguimiento (?dlrf=...)
    sameAs: SOCIALS.filter((s) => s.href).map((s) => { const u = new URL(s.href!); return u.origin + u.pathname; }),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Servicios de Salud Renal',
      itemListElement: SERVICIOS.map((s, i) => ({
        '@type': 'Offer',
        position: i + 1,
        itemOffered: { '@type': 'Service', name: nombreServicio(s), description: s.desc.trim(), url: abs(s.href) },
      })),
    },
  };
  // Datos opcionales: si no están definidos en SITE, se omiten (nunca se inventan)
  if (SITE.email) org.email = SITE.email;
  if (SITE.telefono) org.telephone = SITE.telefono;
  if (SITE.direccion.calle) {
    org.address = {
      '@type': 'PostalAddress',
      streetAddress: SITE.direccion.calle,
      addressLocality: SITE.direccion.ciudad,
      addressRegion: SITE.direccion.provincia,
      postalCode: SITE.direccion.cp,
      addressCountry: SITE.direccion.pais,
    };
  }
  return org;
}

/** Grafo JSON-LD: Organization/LocalBusiness + WebSite + WebPage (+ BreadcrumbList + Service en páginas internas) */
export function jsonLd({ canonical, title, description, image, crumbs, service }: Opts) {
  const orgId = `${SITE.url}/#organization`;
  const graph: Record<string, unknown>[] = [
    organizacion(image),
    { '@type': 'WebSite', '@id': `${SITE.url}/#website`, url: `${SITE.url}/`, name: SITE.name, inLanguage: 'es-AR', publisher: { '@id': orgId } },
  ];

  const page: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    inLanguage: 'es-AR',
    isPartOf: { '@id': `${SITE.url}/#website` },
    about: { '@id': orgId },
    primaryImageOfPage: { '@type': 'ImageObject', url: image },
  };

  if (crumbs?.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: [{ name: 'Inicio', path: '/' }, ...crumbs].map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: abs(c.path),
      })),
    });
    page.breadcrumb = { '@id': `${canonical}#breadcrumb` };
  }

  if (service) {
    graph.push({
      '@type': 'Service',
      '@id': `${canonical}#service`,
      name: service.name,
      serviceType: service.name,
      description: service.description,
      url: abs(service.path),
      image,
      provider: { '@id': orgId },
      areaServed: { '@type': 'Country', name: 'Argentina' },
    });
    page.mainEntity = { '@id': `${canonical}#service` };
  }

  graph.push(page);
  return { '@context': 'https://schema.org', '@graph': graph };
}
