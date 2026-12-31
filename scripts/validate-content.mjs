import fs from 'node:fs';
import path from 'node:path';
import { validateProjects, validateApps, safeUrl } from '../src/lib/content.js';

const read = name => JSON.parse(fs.readFileSync(`public/content/${name}.json`, 'utf8'));

try {
  const projects = validateProjects(read('projects'));
  const apps = validateApps(read('apps'));
  const site = read('site');
  if (!site.name || !site.surname || !site.role || !safeUrl(site.github) || !safeUrl(site.repository)) {
    throw Error('Perfil incompleto o enlaces inválidos');
  }
  if (site.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email)) {
    throw Error('Email inválido');
  }
  if (site.linkedin && !safeUrl(site.linkedin)) {
    throw Error('Enlace de LinkedIn inválido');
  }
  if (site.instagram && !safeUrl(site.instagram)) {
    throw Error('Enlace de Instagram inválido');
  }
  for (const project of projects) {
    for (const image of [project.cover, ...project.gallery].filter(Boolean)) {
      if (image.src.startsWith('/media/') && !fs.existsSync(path.join('public', image.src))) {
        throw Error(`Falta la imagen ${image.src}`);
      }
      if (image.pdf?.startsWith('/media/') && !fs.existsSync(path.join('public', image.pdf))) {
        throw Error(`Falta el PDF ${image.pdf}`);
      }
    }
    if (project.video?.src?.startsWith('/media/') && !fs.existsSync(path.join('public', project.video.src))) {
      throw Error(`Falta el video ${project.video.src}`);
    }
    if (project.video?.poster?.startsWith('/media/') && !fs.existsSync(path.join('public', project.video.poster))) {
      throw Error(`Falta el póster ${project.video.poster}`);
    }
  }
  for (const app of apps) {
    if (app.cover?.src?.startsWith('/media/') && !fs.existsSync(path.join('public', app.cover.src))) {
      throw Error(`Falta la portada de app ${app.cover.src}`);
    }
  }
  console.log(`Contenido válido: ${projects.length} proyectos (${projects.filter(p => p.status === 'published').length} visibles), ${apps.length} aplicaciones.`);
} catch (e) {
  console.error('ERROR DE CONTENIDO:', e.message);
  process.exitCode = 1;
}
