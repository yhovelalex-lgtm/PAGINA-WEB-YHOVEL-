import test from 'node:test';
import assert from 'node:assert/strict';
import { validateProjects, validateApps, safeUrl } from '../src/lib/content.js';

const project = {
  id: 'test',
  title: 'Proyecto',
  category: 'Arquitectura',
  description: 'Descripción',
  status: 'published',
};

test('catálogo válido y valores normalizados', () => {
  const [p] = validateProjects([project]);
  assert.equal(p.status, 'published');
  assert.deepEqual(p.gallery, []);
  assert.equal(typeof p.year, 'string');
  assert.equal(p.inBook, true);
});

test('rechaza IDs duplicados y estados desconocidos', () => {
  assert.throws(() => validateProjects([project, project]));
  assert.throws(() => validateProjects([{ ...project, status: 'pubished' }]));
});

test('bloquea protocolos ejecutables y rutas externas ambiguas', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,x', '//example.com', 'https://user:pass@example.com']) {
    assert.equal(safeUrl(url), false);
  }
  assert.equal(safeUrl('/media/../secret', { local: true }), false);
  assert.equal(safeUrl('/proyectos/en-estudio/', { internal: true }), true);
  assert.equal(safeUrl('/proyectos/../secret', { internal: true }), false);
  assert.throws(() => validateProjects([{ ...project, url: 'javascript:alert(1)' }]));
});

test('galerías exigen texto alternativo, URL segura y PDFs válidos', () => {
  assert.throws(() => validateProjects([{ ...project, cover: { src: '/media/image.webp', alt: '' } }]));
  assert.throws(() => validateProjects([{ ...project, gallery: [{ src: 'http://example.com/a', alt: 'Render' }] }]));
  assert.throws(() => validateProjects([{ ...project, gallery: [{ src: '/media/a.webp', alt: 'Plano', pdf: 'javascript:alert(1)' }] }]));
  assert.equal(validateProjects([{ ...project, cover: { src: '/media/projects/test/cover.webp', alt: 'Render' } }]).length, 1);
});

test('conserva campos opcionales de caso de estudio, video, premio y rutas internas', () => {
  const [p] = validateProjects([{
    ...project,
    location: 'Piura, Perú',
    type: 'Concurso CAP Regional',
    award: '1er Lugar',
    problem: 'Refugio climático',
    url: '/proyectos/en-estudio/',
    video: { src: '/media/projects/cap/demo.mp4', poster: '/media/projects/cap/poster.webp' },
    inBook: true,
  }]);
  assert.equal(p.location, 'Piura, Perú');
  assert.equal(p.award, '1er Lugar');
  assert.equal(p.video.src, '/media/projects/cap/demo.mp4');
  assert.throws(() => validateProjects([{ ...project, video: { src: 'javascript:alert(1)' } }]));
});

test('permite catálogo vacío y borradores explícitos', () => {
  assert.deepEqual(validateProjects([]), []);
  assert.equal(validateProjects([{ ...project, status: 'draft' }])[0].status, 'draft');
});

test('las apps deben tener enlaces seguros, portadas válidas e IDs únicos', () => {
  const app = {
    id: 'a',
    name: 'App',
    description: 'Demo',
    url: 'https://example.com',
    cover: { src: '/media/projects/modul-ai/vista.webp', alt: 'Vista' },
  };
  assert.equal(validateApps([app]).length, 1);
  assert.throws(() => validateApps([app, app]));
  assert.throws(() => validateApps([{ ...app, url: 'file:///secret' }]));
  assert.throws(() => validateApps([{ ...app, cover: { src: 'javascript:alert(1)', alt: 'x' } }]));
});
