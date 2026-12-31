/**
 * Builds the curated editorial monograph spreads dynamically from public/content/projects.json.
 * Adding any new published project with inBook !== false automatically registers it in
 * the Contents index and appends its own spread.
 */

function findSheet(project, code) {
  if (!project) return null;
  if (code === 'cover') return project.cover || null;
  return project.gallery?.find(item => item.sheet === code || item.src?.includes(code)) || null;
}

export function buildBookData(projects = [], site = {}) {
  const published = projects.filter(p => p.status !== 'draft');
  const choq = published.find(p => p.id === 'choquequirao-saruykuy');
  const vivacc = published.find(p => p.id === 'vivacc-acceso-universal');
  const cap = published.find(p => p.id === 'cap-regional-piura');
  const anka = published.find(p => p.id === 'anka-vivienda-unifamiliar');
  const prog = published.find(p => p.id === 'vivienda-progresiva-2024');
  const lurin = published.find(p => p.id === 'parque-del-agua-lurin');
  const modulAi = published.find(p => p.id === 'modul-ai');
  const arquiFacil = published.find(p => p.id === 'arqui-facil');
  const enEstudio = published.find(p => p.id === 'proyecto-en-estudio');

  const curatedIds = new Set([
    'choquequirao-saruykuy',
    'vivacc-acceso-universal',
    'cap-regional-piura',
    'anka-vivienda-unifamiliar',
    'vivienda-progresiva-2024',
    'parque-del-agua-lurin',
    'modul-ai',
    'arqui-facil',
    'proyecto-en-estudio',
  ]);

  const extraProjects = published.filter(p => p.inBook !== false && !curatedIds.has(p.id));
  const heroProject = choq || anka || published[0] || null;

  const indexEntries = [];
  const spreads = [];

  // Spread 0: Contents Index (left) + Featured Cover Showcase (right — SARUYKUY Choquequirao)
  spreads.push({
    id: 'contents',
    title: 'Índice y Portada',
    projectId: heroProject?.id || null,
    left: {
      kind: 'contents',
      eyebrow: 'PORTAFOLIO · VOL. 01',
      title: 'Contenido',
      author: `${site.name || 'Yhovel Alex'} ${site.surname || 'Merma Ari'}`.trim(),
      role: site.role || 'Arquitectura · BIM · Tecnología',
      entries: indexEntries,
      footer: 'Clic en capítulo o borde de hoja · Teclas ← →',
    },
    right: {
      kind: 'feature-cover',
      number: '01',
      category: heroProject?.bookCategory || 'CONCURSO ARCHLAND',
      title: heroProject?.title || 'SARUYKUY · Lodge-Museum Choquequirao',
      subtitle: [heroProject?.location || 'Choquequirao, Perú', heroProject?.year || '2025'].join(' · '),
      caption: 'Arquitectura en tierra, terrazas de piedra y estructura modular de madera · Revit + D5 Render',
      image: heroProject?.cover || null,
      projectId: heroProject?.id || null,
    },
  });

  // [01] SARUYKUY · Choquequirao (2 high-impact spreads)
  if (choq) {
    const startIdx = spreads.length;
    indexEntries.push({
      code: '01',
      title: 'SARUYKUY · Choquequirao',
      category: 'CONCURSO ARCHLAND',
      spreadIndex: startIdx,
      projectId: choq.id,
    });
    spreads.push({
      id: 'choquequirao-concepto',
      title: 'SARUYKUY · Choquequirao',
      projectId: choq.id,
      left: {
        kind: 'case-study',
        number: '01',
        badge: 'CONCURSO ARCHLAND · 2025',
        category: 'ARQUITECTURA EN TIERRA',
        title: 'SARUYKUY Lodge-Museum',
        subtitle: `${choq.location || 'Choquequirao, Perú'} · ${choq.year}`,
        meta: [
          ['CONCURSO', 'Archland (equipo)'],
          ['AÑO', choq.year],
          ['ROL', 'Modelado, diseño y D5 Render'],
          ['ENTREGABLE', '9 láminas de concurso'],
        ],
        blocks: [
          ['CONCEPTO', choq.concept || choq.description],
          ['PROCESO', choq.process || 'Modelado arquitectónico en Revit, integración topográfica y visualización en D5 Render.'],
        ],
        image: findSheet(choq, 'lamina-01'),
        sheetTag: 'L-01 · VISTA DIURNA, IMPLANTACIÓN Y LOBBY',
        photoMode: 'cover',
      },
      right: {
        kind: 'sheets-duo',
        number: '01 / B',
        heading: 'Integración andina y espacialidad',
        lead: 'Pabellones escalonados en tierra y madera dialogando con el cañón del Apurímac y la cosmovisión andina.',
        images: [
          findSheet(choq, 'lamina-02'),
          findSheet(choq, 'lamina-04'),
        ].filter(Boolean),
        photoMode: 'cover',
        footerNote: '9 láminas en alta resolución con zoom 4× en el caso de estudio',
      },
    });
    spreads.push({
      id: 'choquequirao-tectonica',
      title: 'SARUYKUY · Planimetría y Tectónica',
      projectId: choq.id,
      left: {
        kind: 'visual-bleed',
        number: '01 / C',
        category: 'PLANIMETRÍA GENERAL 1:250',
        title: 'Implantación y recorridos',
        caption: 'Distribución escalonada sobre andenes articulando hospedaje, museo, zonas comunes y miradores.',
        image: findSheet(choq, 'lamina-03'),
        photoMode: 'contain',
        footerNote: 'SARUYKUY · PLANIMETRÍA GENERAL',
      },
      right: {
        kind: 'sheets-duo',
        number: '01 / D',
        heading: 'Sistema constructivo y mirador',
        lead: 'Axonométrica de estructura modular de madera, andenes y plataforma mirador en equilibrio sobre el valle.',
        images: [
          findSheet(choq, 'lamina-06'),
          findSheet(choq, 'lamina-07'),
        ].filter(Boolean),
        footerNote: 'Abre el caso de estudio para explorar las 9 láminas con zoom',
      },
    });
  }

  // [02] VIVACC · 1er Lugar Construye para Crecer 2025 (2 high-impact spreads)
  if (vivacc) {
    const startIdx = spreads.length;
    indexEntries.push({
      code: '02',
      title: 'VIVACC · Acceso Universal',
      category: '★ 1ER LUGAR · 2025',
      spreadIndex: startIdx,
      projectId: vivacc.id,
    });
    spreads.push({
      id: 'vivacc-portada',
      title: 'VIVACC · 1er Lugar 2025',
      projectId: vivacc.id,
      left: {
        kind: 'case-study',
        number: '02',
        badge: '★ 1ER LUGAR · CONSTRUYE PARA CRECER',
        category: 'VIVIENDA ACCESIBLE · BIM',
        title: 'Dualidad Habitada · VIVACC',
        subtitle: `${vivacc.location || 'San Martín de Porres, Lima'} · ${vivacc.year}`,
        meta: [
          ['PREMIO', '1er Lugar Nacional'],
          ['LOTE', '120 m² (8 × 15 m)'],
          ['ROL', 'Diseño, modelado y coord.'],
          ['ENTREGABLE', '14 láminas + renders'],
        ],
        blocks: [
          ['CONCEPTO', vivacc.concept || 'Prototipo de vivienda de acceso universal que articula accesibilidad física, visual y auditivo-olfativa.'],
          ['ROL Y PROCESO', vivacc.process || 'Diseño arquitectónico, modelado BIM y coordinación integral de especialidades en equipo.'],
        ],
        image: vivacc.cover,
        sheetTag: 'PROTOTIPO DE VIVIENDA DE ACCESO UNIVERSAL',
        photoMode: 'cover',
      },
      right: {
        kind: 'visual-bleed',
        number: '02 / B',
        badge: 'VISTA INTERIOR ACCESIBLE',
        category: 'ESPACIO INTERIOR · INCLUSIÓN',
        title: 'Cocina y estar sin barreras',
        caption: 'Circulaciones amplias para silla de ruedas, celosías sensoriales, patio iluminado y mobiliario accesible a doble altura.',
        image: findSheet(vivacc, 'interior-accesible') || findSheet(vivacc, 'lamina-07'),
        photoMode: 'cover',
        footerNote: 'VIVACC · RENDER INTERIOR Y FACHADA ACCESIBLE',
      },
    });
    spreads.push({
      id: 'vivacc-tecnica',
      title: 'VIVACC · Normativa y Estructuras',
      projectId: vivacc.id,
      left: {
        kind: 'visual-bleed',
        number: '02 / C',
        category: 'NORMATIVA A.120 Y MOBILIARIO',
        title: 'Criterios interiores aplicados',
        caption: 'Guiado táctil, muro llorón auditivo, vegetación aromática y detalles constructivos de mobiliario retráctil.',
        image: findSheet(vivacc, 'lamina-06'),
        photoMode: 'contain',
        footerNote: 'LÁMINA A-04 · NORMATIVA APLICADA',
      },
      right: {
        kind: 'sheets-duo',
        number: '02 / D',
        heading: 'Bioclimática y casco estructural',
        lead: 'Simulación energética, control solar y coordinación estructural BIM en zapatas, vigas y losa aligerada H=20 cm.',
        images: [
          findSheet(vivacc, 'lamina-09'),
          findSheet(vivacc, 'lamina-14'),
        ].filter(Boolean),
        footerNote: '15 vistas técnicas y renders disponibles con zoom 4×',
      },
    });
  }

  // [03] SUM · CAP Regional Piura (2 high-impact spreads + video notice)
  if (cap) {
    const startIdx = spreads.length;
    indexEntries.push({
      code: '03',
      title: 'SUM · CAP Regional Piura',
      category: 'CONCURSO · VIDEO',
      spreadIndex: startIdx,
      projectId: cap.id,
    });
    spreads.push({
      id: 'cap-piura-fachada',
      title: 'SUM · CAP Regional Piura',
      projectId: cap.id,
      left: {
        kind: 'case-study',
        number: '03',
        badge: 'VIDEO RECORRIDO EN CASO DE ESTUDIO',
        category: 'CONCURSO CAP REGIONAL · 2025',
        title: 'Memoria y Resiliencia',
        subtitle: `${cap.location || 'Av. Grau, Piura, Perú'} · ${cap.year}`,
        meta: [
          ['PROGRAMA', 'SUM 202,48 m² (180 pers.)'],
          ['LOTE / TECH.', '609 m² / 450 m²'],
          ['ROL', 'Modelado y coordinación'],
          ['RECURSOS', '4 láminas A1 + Video'],
        ],
        blocks: [
          ['CONCEPTO', cap.concept || 'Refugio climático para el verano piurano con concreto pigmentado Vicús, Steel Deck y fachada activa de carrizo.'],
          ['PARTIDO', cap.process || 'Auditorio divisible en dos salas con mamparas acústicas móviles, elevado sobre cámara de aire frente a lluvias.'],
        ],
        image: cap.cover,
        sheetTag: 'FACHADA ACTIVA · CELOSÍAS DE CARRIZO Y ACERO',
        photoMode: 'cover',
      },
      right: {
        kind: 'sheets-duo',
        number: '03 / B',
        heading: 'Planteamiento y versatilidad',
        lead: 'Diálogo entre arquitectura bioclimática, iconografía Vicús y transformación del auditorio para eventos paralelos.',
        images: [
          findSheet(cap, 'lamina-01'),
          findSheet(cap, 'lamina-02'),
        ].filter(Boolean),
        footerNote: 'Abre el caso de estudio para reproducir el video recorrido',
      },
    });
    spreads.push({
      id: 'cap-piura-constructivo',
      title: 'CAP Piura · Cortes y Constructivo',
      projectId: cap.id,
      left: {
        kind: 'visual-bleed',
        number: '03 / C',
        category: 'PLANIMETRÍA Y BIOCLIMÁTICA',
        title: 'Planta, techos y corte B-B',
        caption: 'Estrategias pasivas: cubierta ventilada en zigzag, ventilación cruzada, muros oblicuos y captación pluvial.',
        image: findSheet(cap, 'lamina-03'),
        photoMode: 'contain',
        footerNote: 'LÁMINA 03 · ESCALAS 1:75 Y 1:50',
      },
      right: {
        kind: 'visual-bleed',
        number: '03 / D',
        category: 'DETALLES CONSTRUCTIVOS',
        title: 'Axonométrica explotada y Steel Deck',
        caption: 'Despiece estructural de cubierta metálica, fachada activa de carrizo, losa colaborante Steel Deck y secciones.',
        image: findSheet(cap, 'lamina-04'),
        photoMode: 'contain',
        footerNote: 'LÁMINA 04 · SECCIONES CONSTRUCTIVAS',
      },
    });
  }

  // [04] ANKA Studio · BIM Multidisciplinar (4 spreads preserved with higher-impact framing)
  if (anka) {
    const startIdx = spreads.length;
    indexEntries.push({
      code: '04',
      title: 'ANKA · Vivienda BIM',
      category: 'MODELADO BIM · 15 PDF',
      spreadIndex: startIdx,
      projectId: anka.id,
    });
    spreads.push({
      id: 'anka-arquitectura',
      title: 'ANKA · Arquitectura',
      projectId: anka.id,
      left: {
        kind: 'case-study',
        number: '04',
        category: 'ARQUITECTURA · BIM',
        title: 'Vivienda unifamiliar',
        subtitle: `ANKA Studio · ${anka.location || 'Lima, Perú'} · ${anka.year}`,
        meta: [
          ['UBICACIÓN', anka.location || 'Lima, Perú'],
          ['TIPO', 'Curso de BIM'],
          ['FLUJO', 'CAD → 95% Revit'],
          ['ENTREGABLE', '22 láminas + 15 PDF'],
        ],
        blocks: [
          ['PROBLEMA', anka.problem],
          ['PROCESO', anka.process],
        ],
        image: anka.cover,
        sheetTag: 'A-108 · VISTA INTERIOR DE COCINA (PORTADA)',
        photoMode: 'cover',
      },
      right: {
        kind: 'sheets-duo',
        number: '04 / B',
        heading: 'Planta, corte y detalle',
        lead: 'Planta del primer nivel (A-101), corte longitudinal A–A (A-103) y detalle constructivo de cocina (A-105).',
        images: [
          findSheet(anka, 'A-101'),
          findSheet(anka, 'A-105'),
        ].filter(Boolean),
        footerNote: '22 láminas técnicas y 15 PDFs disponibles con zoom 4×',
      },
    });
    spreads.push({
      id: 'anka-estructuras',
      title: 'ANKA · Estructuras',
      projectId: anka.id,
      left: {
        kind: 'sheet-focus',
        number: '04 / C',
        category: 'ESPECIALIDAD ESTRUCTURAS',
        title: 'Cimentación y losas',
        description: 'Modelado estructural coordinado con arquitectura: cimientos corridos, cuadro de columnas y losa aligerada con armado.',
        bullets: [
          'E-101 · Planta de cimentación y cortes',
          'E-102 · Losa aligerada e isometría de armado',
          'E-103 · Zapatas con tablas de metrados',
        ],
        image: findSheet(anka, 'E-101'),
        sheetTag: 'E-101 · PLANTA DE CIMENTACIÓN',
      },
      right: {
        kind: 'sheets-duo',
        number: '04 / D',
        heading: 'Losa aligerada y zapatas',
        lead: 'Vistas de concreto, encofrado, acero de refuerzo y cuadros de metrados generados directamente desde Revit.',
        images: [
          findSheet(anka, 'E-102'),
          findSheet(anka, 'E-103'),
        ].filter(Boolean),
        footerNote: '3 láminas estructurales en alta resolución',
      },
    });
    spreads.push({
      id: 'anka-sanitarias',
      title: 'ANKA · Inst. Sanitarias',
      projectId: anka.id,
      left: {
        kind: 'sheet-focus',
        number: '04 / E',
        category: 'INSTALACIONES SANITARIAS · MEP',
        title: 'Redes de agua y desagüe',
        description: 'Documentación sanitaria integral en tres niveles: agua fría y caliente, desagüe, ventilación, cisterna y tanque elevado.',
        bullets: [
          'IS101–IS104 · Abastecimiento e isometría con metrados',
          'IS105–IS108 · Desagüe, conexiones y corte fugado',
          'IS109–IS111 · Detalles de baño, cisterna y tanque',
        ],
        image: findSheet(anka, 'IS104'),
        sheetTag: 'IS104 · ISOMETRÍA DE ABASTECIMIENTO',
      },
      right: {
        kind: 'sheets-duo',
        number: '04 / F',
        heading: 'Isometrías y cisterna',
        lead: 'Cada lámina sanitaria cuenta con su plano técnico descargable en PDF desde la ficha del proyecto.',
        images: [
          findSheet(anka, 'IS107'),
          findSheet(anka, 'IS110'),
        ].filter(Boolean),
        footerNote: '11 láminas sanitarias + 11 PDFs descargables',
      },
    });
    spreads.push({
      id: 'anka-electricas',
      title: 'ANKA · Inst. Eléctricas',
      projectId: anka.id,
      left: {
        kind: 'sheet-focus',
        number: '04 / G',
        category: 'INSTALACIONES ELÉCTRICAS · MEP',
        title: 'Alumbrado y fuerza',
        description: 'Coordinación eléctrica del modelo BIM vinculando alumbrado, tomacorrientes y tablero general en planta e isometría.',
        bullets: [
          'IE101 · Planta eléctrica del primer nivel y tablero',
          'IE102 · Isometría de alumbrado y tomacorrientes',
          'IE103–IE104 · Vistas 3D y detalle técnico de sala',
        ],
        image: findSheet(anka, 'IE102'),
        sheetTag: 'IE102 · ISOMETRÍA ELÉCTRICA',
      },
      right: {
        kind: 'sheets-duo',
        number: '04 / H',
        heading: 'Tablero general y detalle 3D',
        lead: 'Lectura simultánea de planimetría, isometría y cortes para validar recorridos eléctricos.',
        images: [
          findSheet(anka, 'IE101'),
          findSheet(anka, 'IE104'),
        ].filter(Boolean),
        footerNote: '4 láminas eléctricas + 4 PDFs descargables',
      },
    });
  }

  // [05] Vivienda Progresiva · Módulo Base 2024
  if (prog) {
    const startIdx = spreads.length;
    indexEntries.push({
      code: '05',
      title: 'Vivienda Progresiva',
      category: 'MODULACIÓN · 2024',
      spreadIndex: startIdx,
      projectId: prog.id,
    });
    spreads.push({
      id: 'vivienda-progresiva-2024',
      title: 'Vivienda Progresiva · 2024',
      projectId: prog.id,
      left: {
        kind: 'case-study',
        number: '05',
        category: 'VIVIENDA PROGRESIVA · 2024',
        title: 'Sistema de Poli-cubos',
        subtitle: `Módulo Base 27,36 m² · Frente 8 m · ${prog.year}`,
        meta: [
          ['MÓDULO BASE', '27,36 m²'],
          ['FRENTE', '8,00 m'],
          ['SISTEMA', 'Poli-cubos (2 etapas)'],
          ['ENFOQUE', 'Bioclimática + Bambú'],
        ],
        blocks: [
          ['CONCEPTO', prog.concept || 'Distribución espacial basada en poli-cubos para crecer por etapas sin perder iluminación ni ventilación.'],
          ['BIOCLIMÁTICA', prog.process || 'Ventilación pasiva y cruzada por bloque central, cubierta inclinada y revestimiento de bambú.'],
        ],
        image: findSheet(prog, 'modulo-base-a01'),
        sheetTag: 'A-01 · PLANTA, ELEVACIÓN Y ETAPAS',
      },
      right: {
        kind: 'visual-bleed',
        number: '05 / B',
        category: 'DISEÑO BIOCLIMÁTICO · B-02',
        title: 'Ventilación pasiva y confort térmico',
        caption: 'Corte bioclimático de la segunda etapa mostrando extracción de aire caliente, ventilación cruzada y muros termo-aislantes.',
        image: findSheet(prog, 'diseno-bioclimatico-b02'),
        photoMode: 'contain',
        footerNote: 'LÁMINA B-02 · VIVIENDA PROGRESIVA 2DA ETAPA',
      },
    });
  }

  // [06] Parque del Agua en Lurín (clean cropped sheets, no title block)
  if (lurin) {
    const startIdx = spreads.length;
    indexEntries.push({
      code: '06',
      title: 'Parque del Agua · Lurín',
      category: 'PLANIMETRÍA BIM · 2024',
      spreadIndex: startIdx,
      projectId: lurin.id,
    });
    spreads.push({
      id: 'parque-del-agua-lurin',
      title: 'Parque del Agua · Lurín',
      projectId: lurin.id,
      left: {
        kind: 'case-study',
        number: '06',
        category: 'EQUIPAMIENTO RECREATIVO · 2024',
        title: 'Parque del Agua en Lurín',
        subtitle: `${lurin.location || 'Lurín, Lima'} · ${lurin.year}`,
        meta: [
          ['UBICACIÓN', 'Lurín, Lima'],
          ['AÑO', lurin.year],
          ['ESPECIALIDAD', 'Arquitectura + Estructuras'],
          ['ENTREGABLE', '11 láminas técnicas'],
        ],
        blocks: [
          ['ENFOQUE', lurin.concept || 'Conjunto recreativo de geometría radial curva articulando espejos de agua, pabellones acristalados y circulaciones peatonales.'],
          ['DOCUMENTACIÓN', lurin.process || 'Desarrollo de planimetría arquitectónica por zonas y planos estructurales con grilla radial de zapatas y vigas.'],
        ],
        image: findSheet(lurin, 'planta-general-a101'),
        sheetTag: 'A-101 · PLANTA GENERAL DE DISTRIBUCIÓN',
      },
      right: {
        kind: 'sheets-duo',
        number: '06 / B',
        heading: 'Pabellones radiales y estructuras',
        lead: 'Zona de restaurante con cubierta acristalada curva e isometría estructural de zapatas y vigas en ejes radiales.',
        images: [
          findSheet(lurin, 'zona-restaurante-a106'),
          findSheet(lurin, 'zapatas-radiales-e01'),
        ].filter(Boolean),
        footerNote: '11 planos arquitectónicos y estructurales con zoom 4×',
      },
    });
  }

  // [07] MODUL-AI · Top 7 Mejores Proyectos AECODE Becarios
  if (modulAi) {
    const startIdx = spreads.length;
    const modCode = String(indexEntries.length + 1).padStart(2, '0');
    indexEntries.push({
      code: modCode,
      title: 'MODUL-AI',
      category: '★ TOP 7 · AECODE',
      spreadIndex: startIdx,
      projectId: modulAi.id,
    });
    spreads.push({
      id: 'modul-ai-plataforma',
      title: 'MODUL-AI · Top 7 AECODE',
      projectId: modulAi.id,
      left: {
        kind: 'case-study',
        number: modCode,
        badge: '★ TOP 7 · CURSO AECODE BECARIOS',
        category: 'PLATAFORMA GENERATIVA · 2D / 3D',
        title: 'MODUL-AI',
        subtitle: 'Estudio web de vivienda modular · modul-ai-theta.vercel.app',
        meta: [
          ['RECONOCIMIENTO', 'Top 7 AECODE Becarios'],
          ['ENTORNO', 'Planta 2D + Modelo 3D'],
          ['ALTERNATIVAS', 'Equilibrio · Privacidad · Serv.'],
          ['EXPORTACIÓN', 'SVG · PNG · CSV · JSON'],
        ],
        blocks: [
          ['CÓMO FUNCIONA', 'Define frente, fondo, módulo constructivo y programa para generar tres tipologías editables con circulación adaptable y reserva de ampliación.'],
          ['DESPIECE Y METRADOS', 'Personaliza celosías plegables y pintura en 3D, activa el despiece axonométrico (0–100 %) y cuantifica muros, puertas y pisos en vivo.'],
        ],
        image: findSheet(modulAi, 'vista-dividida-2d-3d') || modulAi.cover,
        sheetTag: 'MOD-01 · VISTA DIVIDIDA 2D + 3D Y ALTERNATIVAS GENERATIVAS',
        photoMode: 'contain',
      },
      right: {
        kind: 'sheets-duo',
        number: `${modCode} / B`,
        heading: 'Despiece axonométrico y acabados 3D',
        lead: 'Exploración del modelo con losa flotante al 45 %, celosías plegables de madera y cuadro automático de metrados conceptuales.',
        images: [
          findSheet(modulAi, 'despiece-axonometrico-3d'),
          findSheet(modulAi, 'perspectiva-3d-acabados'),
        ].filter(Boolean),
        footerNote: '4 capturas reales con zoom 4× y enlace directo a la plataforma',
      },
    });
  }

  // [08] ARQUI-FÁCIL · Top 7 Mejores Proyectos AECODE Becarios
  if (arquiFacil) {
    const startIdx = spreads.length;
    const arqCode = String(indexEntries.length + 1).padStart(2, '0');
    indexEntries.push({
      code: arqCode,
      title: 'ARQUI-FÁCIL',
      category: '★ TOP 7 · AECODE',
      spreadIndex: startIdx,
      projectId: arquiFacil.id,
    });
    spreads.push({
      id: 'arqui-facil-plataforma',
      title: 'ARQUI-FÁCIL · Top 7 AECODE',
      projectId: arquiFacil.id,
      left: {
        kind: 'case-study',
        number: arqCode,
        badge: '★ TOP 7 · CURSO AECODE BECARIOS',
        category: 'PROGRAMACIÓN ARQUITECTÓNICA · WEB',
        title: 'ARQUI-FÁCIL',
        subtitle: 'Del programa a la forma en 6 módulos conectados',
        meta: [
          ['RECONOCIMIENTO', 'Top 7 AECODE Becarios'],
          ['FLUJO', '06 Módulos sincronizados'],
          ['DIAGRAMAS', 'Matriz · Metaball · Recorridos'],
          ['SALIDA', 'Láminas A4/A3/A2 · PDF 300 ppp'],
        ],
        blocks: [
          ['CÓMO FUNCIONA', 'Importa desde Excel o estructura recintos por macrozonas; pondera vínculos directos e indirectos en una matriz triangular interactiva.'],
          ['TOPOLOGÍA Y LÁMINAS', 'Simula burbujas con fusión orgánica Metaball, traza relaciones ortogonales con recorridos, genera esquemas en planta y exporta láminas PDF.'],
        ],
        image: findSheet(arquiFacil, 'topologia-metaball') || arquiFacil.cover,
        sheetTag: 'AF-03 · TOPOLOGÍA METABALL POR MACROZONAS FUNCIONALES',
        photoMode: 'contain',
      },
      right: {
        kind: 'sheets-duo',
        number: `${arqCode} / B`,
        heading: 'Matriz Bauhaus y diagrama de recorridos',
        lead: 'Transición directa desde la matriz de ponderación con sumatoria Σ hacia el diagrama ortogonal con circulaciones y láminas A3.',
        images: [
          findSheet(arquiFacil, 'matriz-funcional-bauhaus'),
          findSheet(arquiFacil, 'diagrama-relaciones-recorridos'),
        ].filter(Boolean),
        footerNote: '6 módulos capturados en vivo con zoom 4× y acceso directo',
      },
    });
  }

  // Dynamically append any future real projects added to projects.json
  for (const project of extraProjects) {
    const spreadIdx = spreads.length;
    const code = String(indexEntries.length + 1).padStart(2, '0');
    indexEntries.push({
      code,
      title: project.title,
      category: (project.bookCategory || project.category || 'PROYECTO').toUpperCase(),
      spreadIndex: spreadIdx,
      projectId: project.id,
    });
    spreads.push({
      id: `project-${project.id}`,
      title: project.title,
      projectId: project.id,
      left: {
        kind: 'case-study',
        number: code,
        badge: project.award || project.badge || '',
        category: (project.bookCategory || project.category || 'PROYECTO').toUpperCase(),
        title: project.title,
        subtitle: [project.location, project.year].filter(Boolean).join(' · '),
        meta: [
          ['CATEGORÍA', project.category],
          ['AÑO', project.year],
          ['LUGAR', project.location || 'Perú'],
          ['HERRAMIENTAS', (project.tools || []).slice(0, 2).join(' · ') || 'BIM'],
        ],
        blocks: [
          ['ENFOQUE', project.problem || project.description],
          ['PROCESO', project.process || project.concept || project.result || ''],
        ].filter(([, v]) => Boolean(v)),
        image: project.gallery?.[0] || project.cover || null,
        sheetTag: project.gallery?.[0]?.sheet || project.title,
      },
      right: {
        kind: 'sheets-duo',
        number: `${code} / B`,
        heading: project.type || 'Documentación y vistas',
        lead: project.result || project.description,
        images: [project.cover, ...(project.gallery || []).slice(1, 2)].filter(Boolean),
        footerNote: `${(project.gallery || []).length} láminas en el caso de estudio`,
      },
    });
  }

  // Final spread: Proyecto en estudio + Colophon
  const endSpreadIndex = spreads.length;
  const endCode = String(indexEntries.length + 1).padStart(2, '0');
  if (enEstudio) {
    indexEntries.push({
      code: endCode,
      title: 'Proyecto en estudio',
      category: 'EN DESARROLLO',
      spreadIndex: endSpreadIndex,
      projectId: enEstudio.id,
    });
  }

  spreads.push({
    id: 'en-estudio-y-colofon',
    title: 'En desarrollo y Contacto',
    projectId: enEstudio?.id || heroProject?.id || null,
    left: {
      kind: 'in-progress',
      number: endCode,
      badge: 'EN DESARROLLO',
      category: 'EXPLORACIÓN VISUAL',
      title: enEstudio?.title || 'Proyecto en estudio',
      description: enEstudio?.description || 'Prototipo editorial inmersivo para un próximo proyecto de arquitectura.',
      note: 'Las imágenes actuales pertenecen al ejercicio ANKA como referencia provisional.',
      image: enEstudio?.cover || anka?.cover || null,
      url: enEstudio?.url || '/proyectos/en-estudio/',
      projectId: enEstudio?.id || null,
    },
    right: {
      kind: 'colophon',
      eyebrow: 'COLOFÓN · CONTACTO',
      title: 'Construyamos con precisión.',
      author: `${site.name || 'Yhovel Alex'} ${site.surname || 'Merma Ari'}`.trim(),
      affiliation: 'Estudiante de Arquitectura y Urbanismo · Universidad Nacional del Altiplano · Puno, Perú',
      specialties: [
        'Autodesk Revit · Modelado BIM Multidisciplinar',
        'Dynamo & Automatización · D5 Render',
        'Concursos de Arquitectura y Diseño Bioclimático',
        'Interfaces Web & Herramientas Digitales',
      ],
      email: site.email || '',
      github: site.github || 'https://github.com/yhovelalex-lgtm',
      linkedin: site.linkedin || '',
      instagram: site.instagram || '',
      note: 'Disponible para prácticas profesionales, oficinas BIM y colaboración en proyectos de arquitectura + tecnología.',
    },
  });

  return { spreads, indexEntries };
}
