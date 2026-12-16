// Default sector, summary, and scope metadata for portfolio projects when optional JSON fields are omitted.
const porDefecto = {
  'martin-alpirez': {
    sector: 'salud',
    resumen: 'Sitio web médico bilingüe diseñado para presentar con claridad la trayectoria y especialidades quirúrgicas del Dr. Martín Alpírez Díaz. La estructura prioriza la confianza del paciente mediante un flujo directo e intuitivo para agendar consultas médicas.',
    resumenEn: 'Bilingual medical website designed to clearly present Dr. Martín Alpírez Díaz’s surgical background and specialties. The layout prioritizes patient trust with a direct, intuitive path to book consultations.',
    alcance: ['Diseño web', 'Agenda de citas', 'Responsive'],
    alcanceEn: ['Web design', 'Appointment booking', 'Responsive'],
  },
  'elite-cellular': {
    sector: 'tecnologia',
    resumen: 'Sitio corporativo bilingüe para un distribuidor mayorista de tecnología enfocado en Latinoamérica. Destaca el catálogo, los canales de contacto directo y la confianza comercial para compradores internacionales.',
    resumenEn: 'Bilingual corporate website for a wholesale technology distributor serving Latin America. Highlights product lines, direct contact channels, and commercial credibility for international buyers.',
    alcance: ['Web corporativa', 'Bilingüe ES/EN', 'Conversión B2B'],
    alcanceEn: ['Corporate website', 'Bilingual ES/EN', 'B2B conversion'],
  },
  'oscar-dleon': {
    sector: 'musica',
    resumen: 'Web oficial diseñada para el repertorio, fechas y presencia internacional de Oscar D’León. Combina impacto visual escénico con navegación rápida hacia conciertos, historia y contacto de contratación.',
    resumenEn: 'Official website showcasing Oscar D’León’s legacy, tour dates, and international presence. Pairs stage-ready visuals with fast navigation to shows, biography, and booking contacts.',
    alcance: ['Diseño editorial', 'Presencia artística', 'Responsive'],
    alcanceEn: ['Editorial design', 'Artist presence', 'Responsive'],
  },
  'annae-torrealba': {
    sector: 'musica',
    resumen: 'Sitio web artístico para presentar lanzamientos musicales, prensa y trayectoria de Annaé Torrealba. Pensado para destacar su identidad visual y facilitar el contacto con medios y promotores.',
    resumenEn: 'Artist website presenting Annaé Torrealba’s music releases, press highlights, and career milestones. Built to showcase her visual identity and streamline media and booking inquiries.',
    alcance: ['Web artística', 'Identidad digital', 'Responsive'],
    alcanceEn: ['Artist website', 'Digital identity', 'Responsive'],
  },
  'difusion-latina': {
    sector: 'musica',
    resumen: 'Plataforma digital de radio y contenidos creada para escuchar emisiones y descubrir programación sin fricciones. Estructura clara orientada a retener audiencia desde móvil y escritorio.',
    resumenEn: 'Digital radio and content platform built for effortless listening and show discovery. Structured cleanly to keep listeners engaged across mobile and desktop.',
    alcance: ['Radio y contenidos', 'Experiencia móvil', 'Arquitectura web'],
    alcanceEn: ['Radio & content', 'Mobile experience', 'Web architecture'],
  },
  tuplatto: {
    sector: 'gastronomia',
    resumen: 'Sitio web gastronómico enfocado en presentar propuestas culinarias con fotografía de alto impacto y navegación directa. Optimizado para descubrir el menú y contactar con rapidez desde cualquier dispositivo.',
    resumenEn: 'Hospitality website focused on showcasing culinary offerings with high-impact visuals and direct navigation. Optimized for effortless menu discovery and quick inquiries on any device.',
    alcance: ['Diseño gastronómico', 'Dirección visual', 'Responsive'],
    alcanceEn: ['Hospitality design', 'Visual direction', 'Responsive'],
  },
  'pilot-burger': {
    sector: 'gastronomia',
    resumen: 'Landing de demostración para restauración diseñada con estética vibrante, carta visual y llamadas a la acción claras. Muestra cómo una marca local puede convertir visitas en pedidos o reservas.',
    resumenEn: 'Restaurant demo landing page built with vibrant visual hierarchy, scannable menu highlights, and clear calls to action. Demonstrates how a local food brand converts visits into orders or bookings.',
    alcance: ['Landing page', 'Concepto demo', 'Conversión rápida'],
    alcanceEn: ['Landing page', 'Demo concept', 'Fast conversion'],
  },
  'claudia-rivas': {
    sector: 'moda',
    resumen: 'Portfolio editorial de moda concebido para dar protagonismo a la fotografía y a las colecciones de Claudia Rivas. Diseño limpio, ritmo visual cuidado y contacto directo para colaboraciones.',
    resumenEn: 'Editorial fashion portfolio crafted to put Claudia Rivas’s photography and collections front and center. Clean layout, deliberate pacing, and direct contact for collaborations.',
    alcance: ['Portfolio visual', 'Dirección de arte', 'Responsive'],
    alcanceEn: ['Visual portfolio', 'Art direction', 'Responsive'],
  },
};

export const etiquetasSector = {
  salud: { es: 'Salud', en: 'Health', key: 'work.sector.salud' },
  tecnologia: { es: 'Tecnología', en: 'Technology', key: 'work.sector.tecnologia' },
  musica: { es: 'Música y medios', en: 'Music & media', key: 'work.sector.musica' },
  gastronomia: { es: 'Gastronomía', en: 'Hospitality', key: 'work.sector.gastronomia' },
  moda: { es: 'Moda', en: 'Fashion', key: 'work.sector.moda' },
  otros: { es: 'Otros', en: 'Other', key: 'work.sector.otros' },
};

export function inferirSector(id, proyecto) {
  if (proyecto.sector) return proyecto.sector;
  if (porDefecto[id]?.sector) return porDefecto[id].sector;
  const texto = `${proyecto.descripcion || ''} ${proyecto.descripcionEn || ''}`.toLowerCase();
  if (/médic|medic|salud|health|clínic|clinic|dental|cirug/.test(texto)) return 'salud';
  if (/tecnolog|tech|distribu/.test(texto)) return 'tecnologia';
  if (/músic|music|radio|artista|artist/.test(texto)) return 'musica';
  if (/gastronom|restaur|food|burger/.test(texto)) return 'gastronomia';
  if (/moda|fashion|portfolio/.test(texto)) return 'moda';
  return 'otros';
}

export function metadatosProyecto(id, proyecto) {
  const base = porDefecto[id] || {};
  const sector = inferirSector(id, proyecto);
  const resumen = proyecto.resumen || base.resumen || `${proyecto.nombre}: ${proyecto.descripcion}.`;
  const resumenEn = proyecto.resumenEn || base.resumenEn || `${proyecto.nombre}: ${proyecto.descripcionEn || proyecto.descripcion}.`;
  const alcance = proyecto.alcance?.length ? proyecto.alcance : (base.alcance || ['Diseño web', 'Responsive']);
  const alcanceEn = proyecto.alcanceEn?.length ? proyecto.alcanceEn : (base.alcanceEn || ['Web design', 'Responsive']);
  return { sector, resumen, resumenEn, alcance, alcanceEn };
}
