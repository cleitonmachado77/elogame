export const CATEGORIES = [
  { id: 'recyclable', name: 'Recicláveis', detail: 'Papel, plástico e metal', icon: '♻', color: 'blue' },
  { id: 'glass', name: 'Vidro', detail: 'Garrafas e potes', icon: '♧', color: 'green' },
  { id: 'organic', name: 'Orgânicos', detail: 'Restos de alimentos', icon: '✿', color: 'orange' },
  { id: 'waste', name: 'Rejeitos', detail: 'Sem reciclagem comum', icon: '✕', color: 'gray' },
  { id: 'electronics', name: 'Eletrônicos', detail: 'Ponto de entrega', icon: '⌁', color: 'purple' },
];

export const MATERIAL_CLASSES = [
  { id: 'aluminum', name: 'Alumínio' },
  { id: 'paper', name: 'Papel e papelão' },
  { id: 'plastic', name: 'Plástico' },
  { id: 'steel', name: 'Aço/metais ferrosos' },
  { id: 'glass', name: 'Vidro' },
  { id: 'organic', name: 'Orgânicos/compostáveis' },
  { id: 'waste', name: 'Rejeitos/outros' },
  { id: 'electronics', name: 'Eletrônicos' },
];

const entries = [
  ['Garrafa PET', 'recyclable', 'plastic', 25, '🍶', 'Esvazie a garrafa e encaminhe para a coleta seletiva.'],
  ['Lata de alumínio', 'recyclable', 'aluminum', 15, '🥫', 'Esvazie a lata antes de colocá-la na coleta seletiva.'],
  ['Caixa de papelão', 'recyclable', 'paper', 150, '📦', 'Dobre a caixa e mantenha o papelão seco.'],
  ['Jornal', 'recyclable', 'paper', 100, '📰', 'Papel limpo e seco pode ir para a coleta seletiva.'],
  ['Pote plástico', 'recyclable', 'plastic', 35, '🧴', 'Esvazie e retire os resíduos de alimento antes de separar.'],
  ['Lata de conserva', 'recyclable', 'steel', 80, '🥫', 'Retire os restos de alimento e proteja as bordas cortantes.'],
  ['Garrafa de vidro', 'glass', 'glass', 400, '🍾', 'Esvazie a garrafa. Vidro quebrado deve ser embalado e identificado.'],
  ['Pote de vidro', 'glass', 'glass', 250, '🫙', 'Esvazie o pote e siga as orientações locais para o vidro.'],
  ['Casca de banana', 'organic', 'organic', 50, '🍌', 'Cascas podem ser compostadas, se houver serviço ou estrutura adequada.'],
  ['Restos de legumes', 'organic', 'organic', 100, '🥕', 'Restos vegetais podem ser compostados quando houver essa opção.'],
  ['Maçã', 'organic', 'organic', 120, '🍎', 'Restos de frutas podem ser compostados quando houver essa opção.'],
  ['Borra de café', 'organic', 'organic', 30, '☕', 'A borra pode ser compostada; consulte as orientações locais.'],
  ['Papel higiênico usado', 'waste', 'waste', 15, '🧻', 'Papel sanitário usado é rejeito e não deve ir à coleta seletiva.'],
  ['Fralda descartável', 'waste', 'waste', 150, '👶', 'Fraldas usadas são rejeitos e não devem ir à coleta seletiva.'],
  ['Esponja de cozinha', 'waste', 'waste', 10, '🧽', 'Em geral, esponjas usadas são rejeitos; consulte programas específicos.'],
  ['Celular antigo', 'electronics', 'electronics', 180, '📱', 'Leve a um ponto de coleta de eletrônicos. Apague seus dados antes da entrega.'],
  ['Mouse antigo', 'electronics', 'electronics', 90, '🖱️', 'Encaminhe o equipamento a um ponto de coleta de eletrônicos.'],
  ['Teclado antigo', 'electronics', 'electronics', 500, '⌨️', 'Encaminhe o equipamento a um ponto de coleta de eletrônicos.'],
  ['Cabo eletrônico', 'electronics', 'electronics', 50, '🔌', 'Cabos devem ser entregues em pontos de coleta de eletrônicos.'],
  ['Fone de ouvido', 'electronics', 'electronics', 30, '🎧', 'Encaminhe o acessório a um ponto de coleta de eletrônicos.'],
  ['Envelope de papel', 'recyclable', 'paper', 10, '✉️', 'Envelope de papel limpo e seco pode ir para a coleta seletiva.'],
  ['Garrafa de suco de vidro', 'glass', 'glass', 350, '🍾', 'Esvazie a garrafa e siga as orientações locais para o vidro.'],
  ['Casca de laranja', 'organic', 'organic', 80, '🍊', 'Cascas de frutas podem ser compostadas, conforme as orientações locais.'],
  ['Guardanapo usado', 'waste', 'waste', 5, '🧻', 'Guardanapo sujo é rejeito na coleta comum; consulte orientações locais para compostagem.'],
  ['Controle remoto antigo', 'electronics', 'electronics', 100, '🎮', 'Retire as pilhas e leve o controle e as pilhas aos pontos de coleta adequados.'],
];

export const DEFAULT_MATERIALS = entries.map(([name, category, materialClass, weight, icon, explanation], index) => ({
  id: `default-${index + 1}`, name, category, materialClass, weight, icon, explanation, image: '',
}));

export function upgradeCatalog(saved) {
  let next = saved;
  if (saved.catalogVersion < 2 || saved.catalogVersion === undefined) {
    const ids = new Set(saved.materials.map((item) => item.id));
    const names = new Set(saved.materials.map((item) => item.name.trim().toLocaleLowerCase('pt-BR')));
    const additions = DEFAULT_MATERIALS.slice(20).filter((item) =>
      !ids.has(item.id) && !names.has(item.name.trim().toLocaleLowerCase('pt-BR')));
    next = { ...saved, materials: [...saved.materials, ...additions], catalogVersion: 2 };
  }
  if (next.catalogVersion >= 3) return next;
  const ids = new Set(saved.materials.map((item) => item.id));
  const defaultClasses = new Map(DEFAULT_MATERIALS.map((item) => [item.id, item.materialClass]));
  return {
    ...next,
    materials: next.materials.map((item) => {
      const materialClass = item.materialClass || defaultClasses.get(item.id) ||
        (ids.has(item.id) && item.category === 'recyclable' ? 'waste' : item.category);
      return { ...item, materialClass };
    }),
    impactFactors: next.impactFactors || {},
    catalogVersion: 3,
  };
}

export const IMPACTS = {
  carbon: { label: 'CO₂e potencialmente evitado', unit: 'kg CO₂e', factorUnit: 'kg CO₂e/kg' },
  energy: { label: 'Energia potencialmente economizada', unit: 'kWh', factorUnit: 'kWh/kg' },
  water: { label: 'Água potencialmente economizada', unit: 'L', factorUnit: 'L/kg' },
  trees: { label: 'Árvores-equivalentes poupadas', unit: 'árvores-eq.', factorUnit: 'árvores-eq./kg' },
  rawMaterial: { label: 'Matéria-prima potencialmente poupada', unit: 'kg', factorUnit: 'kg/kg' },
};

export function sampleMaterials(materials, count = 10, random = Math.random) {
  if (materials.length < count) throw new Error(`O catálogo precisa ter ao menos ${count} materiais.`);
  const shuffled = [...materials];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

export function summarize(answers, impactFactors = {}) {
  const correct = answers.filter(({ material, selected }) => material.category === selected);
  const impacts = {};
  for (const key of Object.keys(IMPACTS)) {
    const covered = correct.filter(({ material }) =>
      Number.isFinite(impactFactors[material.materialClass]?.factors?.[key]));
    if (covered.length) impacts[key] = {
      value: covered.reduce((sum, { material }) =>
        sum + material.weight / 1000 * impactFactors[material.materialClass].factors[key] * 365, 0),
      count: covered.length,
      sources: [...new Set(covered.map(({ material }) =>
        impactFactors[material.materialClass].source).filter(Boolean))],
    };
  }
  return { correct: correct.length, total: answers.length, annualKg: correct.reduce((sum, { material }) => sum + material.weight, 0) * 365 / 1000, impacts };
}

export function youtubeId(value) {
  if (!value.trim()) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return null;
    let id = '';
    if (url.hostname === 'youtu.be') id = url.pathname.slice(1);
    else if (['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v') || '';
      else if (/^\/(embed|shorts)\//.test(url.pathname)) id = url.pathname.split('/')[2];
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}
