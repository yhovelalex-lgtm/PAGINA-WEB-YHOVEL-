import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildBookData } from '../src/components/book/bookData.js';
import { parseProjectSlug } from '../src/hooks/useProjectDetail.js';

const projects = JSON.parse(fs.readFileSync('public/content/projects.json', 'utf8'));
const site = JSON.parse(fs.readFileSync('public/content/site.json', 'utf8'));

test('construye el libro editorial con Choquequirao en portada, VIVACC 1er Lugar, CAP Piura, ANKA, Progresiva, Lurín y apps Top 7 AECODE', () => {
  const { spreads, indexEntries } = buildBookData(projects, site);
  assert.ok(spreads.length >= 16);
  assert.equal(spreads[0].left.kind, 'contents');
  assert.equal(spreads[0].right.kind, 'feature-cover');
  assert.equal(spreads[0].right.projectId, 'choquequirao-saruykuy');
  assert.ok(indexEntries.some(e => e.projectId === 'choquequirao-saruykuy'));
  assert.ok(indexEntries.some(e => e.projectId === 'vivacc-acceso-universal' && e.category.includes('1ER LUGAR')));
  assert.ok(indexEntries.some(e => e.projectId === 'cap-regional-piura'));
  assert.ok(indexEntries.some(e => e.projectId === 'anka-vivienda-unifamiliar'));
  assert.ok(indexEntries.some(e => e.projectId === 'vivienda-progresiva-2024'));
  assert.ok(indexEntries.some(e => e.projectId === 'parque-del-agua-lurin'));
  assert.ok(indexEntries.some(e => e.title === 'MODUL-AI' && e.category.includes('TOP 7')));
  assert.ok(indexEntries.some(e => e.title === 'ARQUI-FÁCIL' && e.category.includes('TOP 7')));
  assert.ok(indexEntries.some(e => e.category === 'EN DESARROLLO'));
});

test('agregar un proyecto nuevo en projects.json lo añade automáticamente al libro', () => {
  const extra = {
    id: 'centro-cultural-puno',
    title: 'Centro Cultural Altiplano',
    category: 'Arquitectura',
    year: '2026',
    location: 'Puno, Perú',
    description: 'Propuesta cultural.',
    tools: ['Revit', 'Dynamo'],
    status: 'published',
    inBook: true,
    demo: false,
    cover: null,
    gallery: [],
  };
  const base = buildBookData(projects, site);
  const next = buildBookData([...projects, extra], site);
  assert.equal(next.spreads.length, base.spreads.length + 1);
  assert.ok(next.indexEntries.some(e => e.projectId === 'centro-cultural-puno'));
});

test('parseProjectSlug resuelve /proyectos/<slug>, ?proyecto= e ignora en-estudio', () => {
  assert.equal(parseProjectSlug('/proyectos/choquequirao-saruykuy', ''), 'choquequirao-saruykuy');
  assert.equal(parseProjectSlug('/', '?proyecto=vivacc-acceso-universal'), 'vivacc-acceso-universal');
  assert.equal(parseProjectSlug('/proyectos/en-estudio/', ''), null);
});
