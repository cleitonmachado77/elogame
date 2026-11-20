export const FARM_CHANNELS = [
  { id: 'feira', name: 'Feira orgânica do produtor', shortName: 'Feira', icon: '🧺', familyFarming: true, organic: true, description: 'Venda direta do agricultor familiar, com certificação orgânica', order: 1 },
  { id: 'cooperativa', name: 'Cooperativa da agricultura familiar', shortName: 'Cooperativa', icon: '🤝', familyFarming: true, organic: false, description: 'Produção familiar convencional, vendida pela cooperativa', order: 2 },
  { id: 'supermercado', name: 'Supermercado', shortName: 'Mercado', icon: '🏬', familyFarming: false, organic: false, description: 'Produto convencional, de origem distante e com mais intermediários', order: 3 },
];

const categoryRows = [
  ['verduras', 'Verduras', 1, [0.95, 15, 0.75, 40, 0.3, 120], 'Muito perecíveis: feira competitiva no preço e muito mais perto'],
  ['legumes', 'Legumes', 2, [0.95, 20, 0.75, 50, 0.3, 350], 'Preços cruzados: cooperativa e mercado disputam o mais barato'],
  ['frutas', 'Frutas', 2, [0.95, 30, 0.7, 80, 0.25, 800], 'Sazonalidade: fruta fora da safra só no mercado'],
  ['raizes', 'Raízes e tubérculos', 1, [0.95, 25, 0.75, 60, 0.3, 400], 'Alimentos típicos da produção familiar'],
  ['ovos', 'Ovos e laticínios', 1, [0.9, 30, 0.65, 90, 0.3, 500], 'Familiar mais caro, mas com muita renda ao produtor'],
  ['graos', 'Grãos e farinhas', 1, [0.9, 40, 0.6, 150, 0.25, 1500], 'Básicos: supermercado mais barato'],
  ['artesanais', 'Artesanais', 1, [0.9, 25, 0.65, 70, null, null], 'Só com o produtor ou a cooperativa: impede a cesta toda no mercado'],
  ['mercearia', 'Mercearia', 1, [null, null, null, null, 0.2, 2500], 'Não produzidos na região: nem tudo é local'],
];

const channelKeys = ['feira', 'cooperativa', 'supermercado'];
export const FARM_CATEGORIES = categoryRows.map(([id, name, drawCount, values, role]) => ({
  id, name, drawCount, role, source: 'Ilustrativo', channels: Object.fromEntries(channelKeys.map((key, index) => [
    key, { producerShare: values[index * 2], distanceKm: values[index * 2 + 1] },
  ])),
}));

const productRows = [
  ['verduras','Alface','🥬','1 pé',0.3,4,3,3.5,''],
  ['verduras','Couve','🥬','1 maço',0.3,4,3,4.5,''],
  ['verduras','Rúcula','🌿','1 maço',0.2,5,3.5,4.5,''],
  ['verduras','Cheiro-verde','🌿','1 maço',0.1,3,2.5,3.5,''],
  ['legumes','Tomate','🍅','1 kg',1,12,8.5,7.9,''],
  ['legumes','Cenoura','🥕','1 kg',1,8,5.5,5,''],
  ['legumes','Abobrinha','🥒','1 kg',1,9,6,5.9,''],
  ['legumes','Chuchu','🥒','1 kg',1,6,4,4.5,''],
  ['legumes','Beterraba','🟣','1 kg',1,8,5.5,5.5,''],
  ['legumes','Pimentão','🫑','500 g',0.5,8,5.5,6,''],
  ['frutas','Banana','🍌','1 kg',1,8,5.5,6.5,''],
  ['frutas','Laranja','🍊','1 kg',1,7,4.5,5,''],
  ['frutas','Mamão','🥭','1 unidade',1.2,9,6.5,7,''],
  ['frutas','Abacaxi','🍍','1 unidade',1.5,10,7,8,''],
  ['frutas','Maracujá','🟡','500 g',0.5,9,6,7.5,''],
  ['frutas','Morango','🍓','Bandeja 250 g',0.25,null,null,12.9,'Feira e cooperativa: fora da safra na região'],
  ['raizes','Mandioca','🟤','1 kg',1,7,5,6.5,''],
  ['raizes','Batata-doce','🍠','1 kg',1,7,4.5,5.5,''],
  ['raizes','Inhame','🟤','1 kg',1,9,6.5,8.5,''],
  ['raizes','Batata','🥔','1 kg',1,8,5.5,4.9,''],
  ['ovos','Ovos','🥚','1 dúzia',0.7,16,12,10.9,''],
  ['ovos','Queijo minas frescal','🧀','500 g',0.5,28,22,19.9,''],
  ['ovos','Leite','🥛','1 litro',1,7,5.5,4.99,''],
  ['ovos','Iogurte natural','🥣','500 g',0.5,14,9,8.5,''],
  ['graos','Feijão','🫘','1 kg',1,14,9.5,7.9,''],
  ['graos','Arroz','🍚','1 kg',1,12,7.5,5.9,''],
  ['graos','Fubá','🌽','1 kg',1,8,5,4.5,''],
  ['graos','Farinha de mandioca','🌾','500 g',0.5,9,6,5.5,''],
  ['artesanais','Mel','🍯','500 g',0.5,35,28,null,'Supermercado: versão artesanal vendida só pelo produtor ou pela cooperativa'],
  ['artesanais','Doce de leite','🍮','400 g',0.4,22,16,null,'Supermercado: versão artesanal vendida só pelo produtor ou pela cooperativa'],
  ['artesanais','Geleia','🫙','300 g',0.3,20,15,null,'Supermercado: versão artesanal vendida só pelo produtor ou pela cooperativa'],
  ['artesanais','Pão caseiro','🍞','500 g',0.5,15,11,null,'Supermercado: versão artesanal vendida só pelo produtor ou pela cooperativa'],
  ['mercearia','Azeite de oliva','🫒','500 ml',0.5,null,null,39.9,'Feira e cooperativa: não produzido na região'],
  ['mercearia','Macarrão','🍝','500 g',0.5,null,null,5.5,'Feira e cooperativa: não produzido na região'],
  ['mercearia','Sal','🧂','1 kg',1,null,null,3.5,'Feira e cooperativa: não produzido na região'],
  ['mercearia','Aveia','🌾','250 g',0.25,null,null,6.5,'Feira e cooperativa: não produzido na região'],
];

const slug = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const FARM_PRODUCTS = productRows.map(([categoryId, name, icon, unit, weightKg, feira, cooperativa, supermercado, unavailableReason]) => ({
  id: slug(name), categoryId, name, icon, unit, weightKg,
  prices: { feira, cooperativa, supermercado },
  unavailableReason, source: 'Ilustrativo', active: true,
}));

export const FARM_PARAMETERS = {
  itemsPerMatch: 10,
  budgetFactor: 0.6,
  budgetRounding: 5,
  hourlyWorkValue: 12,
  transportCo2Factor: 0.1,
  impactSeconds: 2,
  character: 'Dona Rosa',
};

export function seededRandom(seed = Date.now()) {
  let value = seed >>> 0;
  return () => {
    value += 0x6D2B79F5;
    let result = value;
    result = Math.imul(result ^ result >>> 15, result | 1);
    result ^= result + Math.imul(result ^ result >>> 7, result | 61);
    return ((result ^ result >>> 14) >>> 0) / 4294967296;
  };
}

function shuffled(values, random) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export function sampleFarmProducts(seed = Date.now()) {
  const random = seededRandom(seed);
  const products = FARM_CATEGORIES.flatMap((category) =>
    shuffled(FARM_PRODUCTS.filter((product) => product.active && product.categoryId === category.id), random)
      .slice(0, category.drawCount));
  return shuffled(products, random);
}

export function categoryById(id) {
  return FARM_CATEGORIES.find((category) => category.id === id);
}

export function channelOffer(product, channelId) {
  const channel = FARM_CHANNELS.find((entry) => entry.id === channelId);
  const params = categoryById(product.categoryId)?.channels[channelId];
  const price = product.prices[channelId];
  const available = Number.isFinite(price) && Number.isFinite(params?.producerShare) && Number.isFinite(params?.distanceKm);
  return available ? {
    productId: product.id, channelId, available: true, price, producerShare: params.producerShare,
    distanceKm: params.distanceKm, familyFarming: channel.familyFarming, organic: channel.organic,
  } : { productId: product.id, channelId, available: false, price: null, reason: product.unavailableReason || 'Não disponível nesta categoria' };
}

export function availableOffers(product) {
  return FARM_CHANNELS.map((channel) => channelOffer(product, channel.id)).filter((offer) => offer.available);
}

export function calculateBudget(products, factor = FARM_PARAMETERS.budgetFactor, multiple = FARM_PARAMETERS.budgetRounding) {
  const offers = products.map(availableOffers);
  const minimum = offers.reduce((sum, values) => sum + Math.min(...values.map((offer) => offer.price)), 0);
  const ideal = offers.reduce((sum, values) => sum + values[0].price, 0);
  let budget = Math.ceil((minimum + factor * (ideal - minimum)) / multiple) * multiple;
  if (budget >= ideal && ideal > minimum) {
    const lower = Math.floor((ideal - 0.01) / multiple) * multiple;
    if (lower >= minimum) budget = lower;
  }
  return { minimum, ideal, budget };
}

const toCents = (value) => Math.round(value * 100);
const fromCents = (value) => value / 100;

export function basketTotals(products, choices) {
  const selectedOffers = products.flatMap((product) => {
    const channelId = choices[product.id];
    return channelId ? [channelOffer(product, channelId)] : [];
  });
  const spending = fromCents(selectedOffers.reduce((sum, offer) => sum + toCents(offer.price), 0));
  const producerIncome = fromCents(selectedOffers.reduce((sum, offer) => sum + Math.round(toCents(offer.price) * offer.producerShare), 0));
  const regionalMoney = fromCents(selectedOffers.filter((offer) => offer.familyFarming).reduce((sum, offer) => sum + toCents(offer.price), 0));
  return {
    spending, producerIncome,
    fieldHours: Math.round(producerIncome / FARM_PARAMETERS.hourlyWorkValue * 2) / 2,
    regionalMoney,
    regionalPercent: spending ? regionalMoney / spending * 100 : 0,
    familiesSupported: selectedOffers.filter((offer) => offer.familyFarming).length,
    organicItems: selectedOffers.filter((offer) => offer.organic).length,
    distanceKm: selectedOffers.reduce((sum, offer) => sum + offer.distanceKm, 0),
    transportCo2: selectedOffers.reduce((sum, offer) => {
      const product = products.find((entry) => entry.id === offer.productId);
      return sum + product.weightKg / 1000 * offer.distanceKm * FARM_PARAMETERS.transportCo2Factor;
    }, 0),
    count: selectedOffers.length,
    offers: selectedOffers,
  };
}

export function reserveForRemaining(products, choices) {
  return fromCents(products.filter((product) => !choices[product.id]).reduce((sum, product) =>
    sum + Math.min(...availableOffers(product).map((offer) => toCents(offer.price))), 0));
}

function possibleWithinBudget(products, budget) {
  const offersByProduct = products.map(availableOffers);
  const best = {
    producerIncome: { score: -Infinity, choices: {}, totals: null },
    regionalMoney: { score: -Infinity, choices: {}, totals: null },
    familiesSupported: { score: -Infinity, choices: {}, totals: null },
    organicItems: { score: -Infinity, choices: {}, totals: null },
    distanceKm: { score: Infinity, choices: {}, totals: null },
  };
  const choices = {};
  const visit = (index, cents) => {
    if (index === products.length) {
      const totals = basketTotals(products, choices);
      const candidates = {
        producerIncome: totals.producerIncome,
        regionalMoney: totals.regionalMoney,
        familiesSupported: totals.familiesSupported,
        organicItems: totals.organicItems,
        distanceKm: totals.distanceKm,
      };
      for (const [key, score] of Object.entries(candidates)) {
        const improves = key === 'distanceKm' ? score < best[key].score : score > best[key].score;
        if (improves) best[key] = { score, choices: { ...choices }, totals };
      }
      return;
    }
    const product = products[index];
    for (const offer of offersByProduct[index]) {
      const nextCents = cents + toCents(offer.price);
      if (nextCents > toCents(budget)) continue;
      choices[product.id] = offer.channelId;
      visit(index + 1, nextCents);
      delete choices[product.id];
    }
  };
  visit(0, 0);
  return best;
}

export function evaluateBasket(products, choices, budget = Infinity) {
  const totals = basketTotals(products, choices);
  const possible = possibleWithinBudget(products, budget);
  const bestOffer = [...totals.offers].sort((a, b) =>
    b.price * b.producerShare - a.price * a.producerShare)[0];
  return {
    totals, possible,
    annualProducerIncome: totals.producerIncome * 52,
    best: bestOffer ? { product: products.find((product) => product.id === bestOffer.productId), offer: bestOffer, income: bestOffer.price * bestOffer.producerShare } : null,
  };
}

export function createFarmMatch(seed = Date.now()) {
  const products = sampleFarmProducts(seed);
  return { seed, products, ...calculateBudget(products), choices: {} };
}

export const FARM_CATALOG_NOTE = 'Catálogo inicial com preços, percentuais e distâncias ilustrativos. Substitua-os por dados locais com fonte antes de uma apresentação pública.';

export function validateFarmCatalog() {
  const errors = [];
  const warnings = [];
  const quota = FARM_CATEGORIES.reduce((sum, category) => sum + category.drawCount, 0);
  if (quota !== FARM_PARAMETERS.itemsPerMatch) errors.push(`As cotas somam ${quota}, mas a partida tem ${FARM_PARAMETERS.itemsPerMatch} itens.`);
  for (const category of FARM_CATEGORIES) {
    const active = FARM_PRODUCTS.filter((product) => product.active && product.categoryId === category.id).length;
    if (active < category.drawCount) errors.push(`${category.name}: cota ${category.drawCount}, só ${active} produto ativo.`);
  }
  for (const product of FARM_PRODUCTS) {
    const offers = availableOffers(product);
    if (!offers.length) errors.push(`${product.name}: nenhum canal disponível.`);
    if (!Object.values(product.prices).every(Number.isFinite) && !product.unavailableReason) {
      errors.push(`${product.name}: informe o motivo da indisponibilidade.`);
    }
  }
  if (FARM_PRODUCTS.filter((product) => product.active).length < 25) warnings.push('Poucos produtos: as partidas vão se repetir.');
  const missingSources = FARM_PRODUCTS.filter((product) => !product.source || product.source === 'Ilustrativo').length;
  if (missingSources) warnings.push(`${missingSources} produtos estão com fonte ilustrativa.`);
  return { errors, warnings };
}
