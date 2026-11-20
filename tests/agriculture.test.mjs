import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FARM_CATEGORIES, FARM_PRODUCTS, availableOffers, basketTotals, calculateBudget,
  channelOffer, createFarmMatch, evaluateBasket, reserveForRemaining, sampleFarmProducts,
  validateFarmCatalog,
} from '../agriculture.mjs';

test('catálogo contém 36 produtos e sorteio respeita as cotas sem repetição', () => {
  assert.equal(FARM_PRODUCTS.length, 36);
  const products = sampleFarmProducts(1234);
  assert.equal(products.length, 10);
  assert.equal(new Set(products.map((product) => product.id)).size, 10);
  for (const category of FARM_CATEGORIES) {
    assert.equal(products.filter((product) => product.categoryId === category.id).length, category.drawCount);
  }
  assert.deepEqual(sampleFarmProducts(1234).map((product) => product.id), products.map((product) => product.id));
});

test('oferta exige preço e parâmetros da categoria', () => {
  const strawberry = FARM_PRODUCTS.find((product) => product.name === 'Morango');
  assert.equal(channelOffer(strawberry, 'feira').available, false);
  assert.equal(channelOffer(strawberry, 'supermercado').available, true);
  const salt = FARM_PRODUCTS.find((product) => product.name === 'Sal');
  assert.equal(channelOffer(salt, 'feira').available, false);
  assert.equal(channelOffer(salt, 'cooperativa').available, false);
  assert.equal(channelOffer(salt, 'supermercado').available, true);
});

test('orçamento cobre a cesta mínima e não alcança a ideal', () => {
  for (const seed of [1, 42, 2026, 999999]) {
    const match = createFarmMatch(seed);
    assert.ok(match.budget >= match.minimum);
    assert.ok(match.budget < match.ideal);
    assert.equal(match.budget % 5, 0);
  }
});

test('saldo, reserva e remoção são calculados com centavos inteiros', () => {
  const products = sampleFarmProducts(7);
  const choices = {};
  const first = availableOffers(products[0])[0];
  choices[products[0].id] = first.channelId;
  const totals = basketTotals(products, choices);
  assert.equal(totals.count, 1);
  assert.equal(totals.spending, Math.round(first.price * 100) / 100);
  const reserve = reserveForRemaining(products, choices);
  const expectedReserve = products.slice(1).reduce((sum, product) =>
    sum + Math.min(...availableOffers(product).map((offer) => offer.price)), 0);
  assert.ok(Math.abs(reserve - expectedReserve) < 1e-10);
});

test('indicadores da cesta usam os parâmetros das ofertas', () => {
  const products = sampleFarmProducts(77);
  const choices = Object.fromEntries(products.map((product) => {
    const offer = availableOffers(product)[0];
    return [product.id, offer.channelId];
  }));
  const result = evaluateBasket(products, choices);
  assert.equal(result.totals.count, 10);
  assert.equal(result.totals.organicItems, 10 - products.filter((product) => product.categoryId === 'mercearia').length);
  assert.ok(result.totals.producerIncome > 0);
  assert.ok(result.totals.fieldHours >= 0);
  assert.ok(result.annualProducerIncome === result.totals.producerIncome * 52);
  assert.ok(result.best);
});

test('possibilidades respeitam o orçamento da cesta', () => {
  const match = createFarmMatch(2026);
  const cheapest = Object.fromEntries(match.products.map((product) => [
    product.id,
    availableOffers(product).sort((a, b) => a.price - b.price)[0].channelId,
  ]));
  const result = evaluateBasket(match.products, cheapest, match.budget);
  for (const possibility of Object.values(result.possible)) {
    assert.ok(possibility.totals.spending <= match.budget);
  }
  assert.ok(result.possible.producerIncome.totals.producerIncome >= result.totals.producerIncome);
  assert.ok(result.possible.organicItems.totals.organicItems >= result.totals.organicItems);
  assert.ok(result.possible.distanceKm.totals.distanceKm <= result.totals.distanceKm);
  assert.ok(Object.values(result.possible).every((option) =>
    option.totals.spending >= 0 && option.totals.spending <= match.budget));
});

test('catálogo inicial passa validações bloqueantes e sinaliza fontes ilustrativas', () => {
  const validation = validateFarmCatalog();
  assert.deepEqual(validation.errors, []);
  assert.ok(validation.warnings.some((warning) => warning.includes('fonte ilustrativa')));
});
