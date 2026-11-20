import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, DEFAULT_MATERIALS, MATERIAL_CLASSES, sampleMaterials, summarize, upgradeCatalog, youtubeId } from '../domain.mjs';

test('sorteio contém 10 itens distintos do catálogo sem alterá-lo', () => {
  const before = DEFAULT_MATERIALS.map((item) => item.id);
  const selected = sampleMaterials(DEFAULT_MATERIALS, 10, () => 0.5);
  assert.equal(selected.length, 10);
  assert.equal(new Set(selected.map((item) => item.id)).size, 10);
  assert.deepEqual(DEFAULT_MATERIALS.map((item) => item.id), before);
  assert.throws(() => sampleMaterials(DEFAULT_MATERIALS.slice(0, 9)), /ao menos 10/);
});

test('catálogo inicial inclui as cinco categorias sem fatores inventados', () => {
  assert.equal(DEFAULT_MATERIALS.length, 25);
  assert.deepEqual(new Set(DEFAULT_MATERIALS.map((item) => item.category)), new Set(CATEGORIES.map((item) => item.id)));
  assert.ok(DEFAULT_MATERIALS.every((item) =>
    item.weight > 0 && MATERIAL_CLASSES.some((type) => type.id === item.materialClass)));
});

test('atualiza catálogo antigo sem substituir edições nem reintroduzir itens removidos', () => {
  const old = DEFAULT_MATERIALS.slice(1, 20).map((item) => ({ ...item }));
  old[0] = { ...old[0], name: 'Lata personalizada', weight: 99 };
  old.push({ ...DEFAULT_MATERIALS[20], id: 'custom-item', name: ' envelope de papel ' });
  const original = { materials: old, video: 'https://youtu.be/abcdefghijk' };
  const upgraded = upgradeCatalog(original);
  assert.equal(upgraded.materials.length, 24);
  assert.equal(upgraded.materials[0].name, 'Lata personalizada');
  assert.equal(upgraded.materials[0].weight, 99);
  assert.equal(upgraded.video, original.video);
  assert.ok(!upgraded.materials.some((item) => item.id === 'default-1'));
  assert.ok(!upgraded.materials.some((item) => item.id === 'default-21'));
  assert.ok(upgraded.materials.some((item) => item.id === 'default-25'));
  assert.equal(original.materials.length, 20);
  const afterDeletion = { ...upgraded, materials: upgraded.materials.filter((item) => item.id !== 'default-25') };
  assert.strictEqual(upgradeCatalog(afterDeletion), afterDeletion);
});

test('projeção anual usa peso, fatores por classe e informa cobertura', () => {
  const first = { category: 'glass', materialClass: 'glass', weight: 50 };
  const second = { category: 'organic', materialClass: 'organic', weight: 100 };
  const wrong = { category: 'electronics', materialClass: 'electronics', weight: 200 };
  const impactFactors = {
    glass: { factors: { carbon: 0.4, water: 0 }, source: 'Estudo A' },
    electronics: { factors: { carbon: 10 }, source: 'Estudo B' },
  };
  const result = summarize([
    { material: first, selected: 'glass' },
    { material: second, selected: 'organic' },
    { material: wrong, selected: 'waste' },
  ], impactFactors);
  assert.equal(result.correct, 2);
  assert.equal(result.total, 3);
  assert.equal(result.annualKg, 54.75);
  assert.equal(result.impacts.carbon.count, 1);
  assert.ok(Math.abs(result.impacts.carbon.value - 7.3) < 1e-12);
  assert.deepEqual(result.impacts.carbon.sources, ['Estudo A']);
  assert.deepEqual(result.impacts.water, { value: 0, count: 1, sources: ['Estudo A'] });
  assert.equal(result.impacts.energy, undefined);
});

test('migra produtos existentes para classes sem inventar fatores', () => {
  const old = DEFAULT_MATERIALS.slice(0, 2).map(({ materialClass, ...item }) => ({ ...item, impacts: {}, source: '' }));
  old.push(...DEFAULT_MATERIALS.slice(2, 20).map(({ materialClass, ...item }) => item));
  const upgraded = upgradeCatalog({ materials: old, video: '', catalogVersion: 2 });
  assert.equal(upgraded.catalogVersion, 3);
  assert.equal(upgraded.materials[0].materialClass, 'plastic');
  assert.equal(upgraded.materials[1].materialClass, 'aluminum');
  assert.deepEqual(upgraded.impactFactors, {});
});

test('sem acertos não apresenta impactos estimados', () => {
  assert.deepEqual(summarize([{ material: DEFAULT_MATERIALS[0], selected: 'waste' }]), { correct: 0, total: 1, annualKg: 0, impacts: {} });
});

test('aceita somente links HTTPS válidos de vídeos do YouTube', () => {
  assert.equal(youtubeId(''), '');
  assert.equal(youtubeId('https://www.youtube.com/watch?v=abcdefghijk&t=5'), 'abcdefghijk');
  assert.equal(youtubeId('https://youtu.be/abcdefghijk'), 'abcdefghijk');
  assert.equal(youtubeId('https://www.youtube.com/shorts/abcdefghijk'), 'abcdefghijk');
  assert.equal(youtubeId('https://youtube.com.evil.example/watch?v=abcdefghijk'), null);
  assert.equal(youtubeId('http://youtu.be/abcdefghijk'), null);
  assert.equal(youtubeId('https://youtube.com/watch?v=short'), null);
});
