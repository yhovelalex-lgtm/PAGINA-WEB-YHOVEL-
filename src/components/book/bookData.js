/**
 * Builds the editorial monograph spreads dynamically from public/content/projects.json.
 * Adding a new published project with inBook !== false automatically adds it to the
 * Contents index and appends its dedicated spread to the 3D/2D book.
 */

function findSheet(project, code) {
  if (!project) return null;
  if (code === 'cover') return project.cover || null;
  return project.gallery?.find(item => item.sheet === code) || null;
}

export function buildBookData(projects = [], site = {}) {
  const published = projects.filter(p => p.status !== 'draft');
  const anka = published.find(p => p.id === 'anka-vivienda-unifamiliar');
  const modulAi = published.find(p => p.id === 'modul-ai');
  const arquiFacil = published.find(p => p.id === 'arqui-facil');
  const enEstudio = published.find(p => p.id === 'proyecto-en-estudio');

  const curatedIds = new Set([
    'anka-vivienda-unifamiliar',
    'modul-ai',
    'arqui-facil',
    'proyecto-en-estudio',
  ]);

  const extraProjects = published.filter(p => p.inBook !== false && !curatedIds.has(p.id));

  const indexEntries = [];
  const spreads = [];

  // Placeholder for spread 0 (Contents + Featured Cover); indexEntries populated below
  spreads.push({
    id: 'contents',
    title: 'Índice y Portada',
    projectId: anka?.id || published[0]?.id || null,
    left: {
      kind: 'contents',
      eyebrow: 'PORTAFOLIO · VOL. 01',
      title: 'Contenido',
      author: `${site.name || 'Yhovel Alex'} ${site.surname || 'Merma Ari'}`.trim(),
      role: site.role || 'Arquitectura · BIM · Tecnología',
      entries: indexEntries,
      footer: 'Haz clic en un capítulo o en el borde de la hoja · Teclas ← →',
    },
    right: {
      kind: 'feature-cover',
      number: '01',
      category: anka?.bookCategory || 'MODELADO BIM',
      title: anka?.title || 'Vivienda unifamiliar · ANKA Studio',
      subtitle: `${anka?.location || 'Lima, Perú'} · ${anka?.year || '2024–2025'}`,
      caption: 'Migración CAD → 95% Revit · Arquitectura, Estructuras y MEP',
      image: anka?.cover || null,
      projectId: anka?.id || null,
    },
  });

  if (anka) {
    const archSpreadIndex = spreads.length;
    indexEntries.push({
      code: '01',
      title: 'ANKA · Arquitectura',
      category: 'MODELADO BIM',
      spreadIndex: archSpreadIndex,
      projectId: anka.id,
    });
    spreads.push({
      id: 'anka-arquitectura',
      title: 'ANKA · Arquitectura',
      projectId: anka.id,
      left: {
        kind: 'case-study',
        number: '01',
        category: 'ARQUITECTURA · BIM',
        title: 'Vivienda unifamiliar',
        subtitle: 'ANKA Studio · Lima, Perú · 2024–2025',
        meta: [
          ['UBICACIÓN', anka.location || 'Lima, Perú'],
          ['TIPO', 'Curso de BIM'],
          ['FLUJO', 'CAD → 95% Revit'],
          ['ENTREGABLE', '22 láminas + 15 PDF'],
        ],
        blocks: [
          ['PROBLEMA', anka.problem || 'Desarrollar una vivienda unifamiliar completa en entorno BIM.'],
          ['PROCESO', anka.process || 'Migración de planos CAD a un modelo 95% en Revit coordinando todas las especialidades.'],
        ],
        image: findSheet(anka, 'A-101'),
        sheetTag: 'A-101 · PLANTA PRIMER NIVEL',
      },
      right: {
        kind: 'sheets-duo',
        number: '01 / B',
        heading: 'Cortes y detalle interior',
        lead: 'El corte longitudinal A–A ordena niveles y circulaciones; el detalle A-105 vincula los planos técnicos con la vista interior de cocina.',
        images: [
          findSheet(anka, 'A-103'),
          findSheet(anka, 'A-105'),
        ].filter(Boolean),
        footerNote: 'Abre el caso de estudio para inspeccionar cada plano con zoom 4×.',
      },
    });

    const estSpreadIndex = spreads.length;
    indexEntries.push({
      code: '02',
      title: 'ANKA · Estructuras',
      category: 'ESTRUCTURAS BIM',
      spreadIndex: estSpreadIndex,
      projectId: anka.id,
    });
    spreads.push({
      id: 'anka-estructuras',
      title: 'ANKA · Estructuras',
      projectId: anka.id,
      left: {
        kind: 'sheet-focus',
        number: '02',
        category: 'ESPECIALIDAD ESTRUCTURAS',
        title: 'Cimentación y losas',
        description: 'Modelado estructural coordinado con arquitectura: cimientos corridos, cuadro de columnas y losa aligerada con isometría de armado.',
        bullets: [
          'E-101 · Planta de cimentación y cortes',
          'E-102 · Losa aligerada y detalle constructivo',
          'E-103 · Zapatas con tablas de metrados',
        ],
        image: findSheet(anka, 'E-101'),
        sheetTag: 'E-101 · PLANTA DE CIMENTACIÓN',
      },
      right: {
        kind: 'sheets-duo',
        number: '02 / B',
        heading: 'Losa aligerada y zapatas',
        lead: 'Vistas de concreto, encofrado, refuerzo de acero y cuadros de metrados generados directamente desde el modelo en Revit.',
        images: [
          findSheet(anka, 'E-102'),
          findSheet(anka, 'E-103'),
        ].filter(Boolean),
        footerNote: '3 láminas estructurales en alta resolución',
      },
    });

    const sanSpreadIndex = spreads.length;
    indexEntries.push({
      code: '03',
      title: 'ANKA · Inst. Sanitarias',
      category: 'MEP · 11 PDFS',
      spreadIndex: sanSpreadIndex,
      projectId: anka.id,
    });
    spreads.push({
      id: 'anka-sanitarias',
      title: 'ANKA · Instalaciones Sanitarias',
      projectId: anka.id,
      left: {
        kind: 'sheet-focus',
        number: '03',
        category: 'INSTALACIONES SANITARIAS · MEP',
        title: 'Redes de agua y desagüe',
        description: 'Documentación sanitaria completa en los tres niveles: agua fría y caliente, redes de desagüe, ventilación, cisterna y tanque elevado.',
        bullets: [
          'IS101–IS104 · Abastecimiento e isometría con metrados',
          'IS105–IS108 · Desagüe, conexiones y corte fugado',
          'IS109–IS111 · Detalles de baño, cisterna y tanque elevado',
        ],
        image: findSheet(anka, 'IS104'),
        sheetTag: 'IS104 · ISOMETRÍA DE ABASTECIMIENTO',
      },
      right: {
        kind: 'sheets-duo',
        number: '03 / B',
        heading: 'Plantas e isometrías sanitarias',
        lead: 'Cada lámina sanitaria cuenta con su plano técnico descargable en PDF desde la ficha del proyecto.',
        images: [
          findSheet(anka, 'IS107'),
          findSheet(anka, 'IS110'),
        ].filter(Boolean),
        footerNote: '11 láminas sanitarias + 11 PDFs descargables',
      },
    });

    const elecSpreadIndex = spreads.length;
    indexEntries.push({
      code: '04',
      title: 'ANKA · Inst. Eléctricas',
      category: 'MEP · 4 PDFS',
      spreadIndex: elecSpreadIndex,
      projectId: anka.id,
    });
    spreads.push({
      id: 'anka-electricas',
      title: 'ANKA · Instalaciones Eléctricas',
      projectId: anka.id,
      left: {
        kind: 'sheet-focus',
        number: '04',
        category: 'INSTALACIONES ELÉCTRICAS · MEP',
        title: 'Alumbrado y fuerza',
        description: 'Coordinación eléctrica del modelo BIM relacionando alumbrado, circuitos de tomacorrientes y tablero general en planta e isometría.',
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
        number: '04 / B',
        heading: 'Tablero general y detalle 3D',
        lead: 'Lectura simultánea de planimetría, isometría y cortes para validar recorridos de tuberías y salidas eléctricas.',
        images: [
          findSheet(anka, 'IE101'),
          findSheet(anka, 'IE104'),
        ].filter(Boolean),
        footerNote: '4 láminas eléctricas + 4 PDFs descargables',
      },
    });
  }

  if (modulAi || arquiFacil) {
    const toolsSpreadIndex = spreads.length;
    if (modulAi) {
      indexEntries.push({
        code: String(indexEntries.length + 1).padStart(2, '0'),
        title: modulAi.title,
        category: 'HERRAMIENTAS BIM / TECH',
        spreadIndex: toolsSpreadIndex,
        projectId: modulAi.id,
      });
    }
    if (arquiFacil) {
      indexEntries.push({
        code: String(indexEntries.length + 1).padStart(2, '0'),
        title: arquiFacil.title,
        category: 'HERRAMIENTAS BIM / TECH',
        spreadIndex: toolsSpreadIndex,
        projectId: arquiFacil.id,
      });
    }
    spreads.push({
      id: 'herramientas-bim',
      title: 'MODUL-AI & ARQUI-FÁCIL',
      projectId: modulAi?.id || arquiFacil?.id,
      secondaryProjectId: arquiFacil?.id || null,
      left: {
        kind: 'tool-sheet',
        number: '05',
        category: 'HERRAMIENTAS BIM / TECNOLOGÍA',
        title: modulAi?.title || 'MODUL-AI',
        year: modulAi?.year || '2026',
        description: modulAi?.description || 'Exploración de diseño generativo para vivienda modular.',
        problem: modulAi?.problem || '',
        result: modulAi?.result || '',
        tools: modulAi?.tools || ['React', 'Diseño generativo'],
        url: modulAi?.url || '',
        diagram: 'modul-ai',
        projectId: modulAi?.id || null,
      },
      right: {
        kind: 'tool-sheet',
        number: '06',
        category: 'HERRAMIENTAS BIM / TECNOLOGÍA',
        title: arquiFacil?.title || 'ARQUI-FÁCIL',
        year: arquiFacil?.year || '2026',
        description: arquiFacil?.description || 'Herramienta para programa arquitectónico y relaciones funcionales.',
        problem: arquiFacil?.problem || '',
        result: arquiFacil?.result || '',
        tools: arquiFacil?.tools || ['React', 'Programación arquitectónica'],
        url: arquiFacil?.url || '',
        diagram: 'arqui-facil',
        projectId: arquiFacil?.id || null,
      },
    });
  }

  // Dynamically append any new real projects added later to projects.json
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
        image: project.gallery?.[0] || null,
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

  // Final spread: Proyecto en estudio (En desarrollo) + Colophon & Contact
  const endSpreadIndex = spreads.length;
  if (enEstudio) {
    indexEntries.push({
      code: String(indexEntries.length + 1).padStart(2, '0'),
      title: 'Proyecto en estudio',
      category: 'EN DESARROLLO',
      spreadIndex: endSpreadIndex,
      projectId: enEstudio.id,
    });
  }

  spreads.push({
    id: 'en-estudio-y-colofon',
    title: 'En desarrollo y Contacto',
    projectId: enEstudio?.id || anka?.id || null,
    left: {
      kind: 'in-progress',
      number: String(indexEntries.length).padStart(2, '0'),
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
      specialties: ['Autodesk Revit · BIM', 'Dynamo & Automatización', 'Documentación Multidisciplinar', 'Interfaces Web & React'],
      github: site.github || 'https://github.com/yhovelalex-lgtm',
      note: 'Disponible para prácticas profesionales, colaboración en oficinas BIM y proyectos de arquitectura + tecnología.',
    },
  });

  return { spreads, indexEntries };
}
