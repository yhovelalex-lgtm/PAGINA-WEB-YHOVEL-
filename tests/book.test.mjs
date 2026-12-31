import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildBookData } from '../src/components/book/bookData.js';

const projects = JSON.parse(fs.readFileSync('public/content/projects.json', 'utf8'));
const site = JSON.parse(fs.readFileSync('public/content/site.json', 'utf8'));

test('construye el libro editorial con ANKA, herramientas y proyecto en estudio', () => {
  const { spreads, indexEntries } = buildBookData(projects, site);
  assert.ok(spreads.length >= 6);
  assert.equal(spreads[0].left.kind, 'contents');
  assert.equal(spreads[0].right.kind, 'feature-cover');
  assert.ok(indexEntries.some(e => e.title.includes('ANKA')));
  assert.ok(indexEntries.some(e => e.title === 'MODUL-AI'));
  assert.ok(indexEntries.some(e => e.title === 'ARQUI-FÁCIL'));
  assert.ok(indexEntries.some(e => e.category === 'EN DESARROLLO'));
});

import { parseProjectSlug } from '../src/hooks/useProjectDetail.js';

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
  assert.equal(parseProjectSlug('/proyectos/anka-vivienda-unifamiliar', ''), 'anka-vivienda-unifamiliar');
  assert.equal(parseProjectSlug('/', '?proyecto=modul-ai'), 'modul-ai');
  assert.equal(parseProjectSlug('/proyectos/en-estudio/', ''), null);
});
