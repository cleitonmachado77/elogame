import { CATEGORIES, DEFAULT_MATERIALS, IMPACTS, MATERIAL_CLASSES, sampleMaterials, summarize, upgradeCatalog, youtubeId } from './domain.mjs';
import {
  FARM_CHANNELS, FARM_CATALOG_NOTE, availableOffers, basketTotals, channelOffer, createFarmMatch,
  evaluateBasket, reserveForRemaining,
} from './agriculture.mjs';

const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const category = (id) => CATEGORIES.find((item) => item.id === id);
const materialClass = (id) => MATERIAL_CLASSES.find((item) => item.id === id);
const format = (number) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(number);
const money = (number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(number);
const KEY = 'ecoescolha-data-v1';
const AUTH_KEY = 'ecoescolha-admin-v1';
const clone = (value) => structuredClone(value);
let data;
let current = [];
let answers = [];
let selected = null;
let editingId = null;
let loggedIn = false;
let muted = false;
let audio;
let farmMatch = null;
let selectedFarmProduct = null;
const FARM_STATS_KEY = 'ecoescolha-family-stats-v1';

function validImpactFactors(value) {
  if (value === undefined) return true;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.entries(value).every(([classId, config]) => materialClass(classId) &&
    config && typeof config === 'object' && !Array.isArray(config) &&
    typeof config.source === 'string' && config.factors && typeof config.factors === 'object' &&
    !Array.isArray(config.factors) &&
    Object.entries(config.factors).every(([key, factor]) =>
      Object.hasOwn(IMPACTS, key) && Number.isFinite(factor) && factor >= 0 && factor <= 1000000) &&
    (!Object.keys(config.factors).length || config.source.trim()));
}

function loadData() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return { materials: clone(DEFAULT_MATERIALS), video: '', impactFactors: {}, catalogVersion: 3 };
  const saved = JSON.parse(raw);
  if (!Array.isArray(saved.materials) || saved.materials.length < 10 || typeof saved.video !== 'string' ||
      saved.materials.some((m) => !m || typeof m.id !== 'string' || typeof m.name !== 'string' ||
        !category(m.category) || !Number.isFinite(m.weight) || m.weight <= 0 || m.weight > 100000 ||
        typeof m.explanation !== 'string' || typeof m.icon !== 'string' || typeof m.image !== 'string' ||
        (m.materialClass !== undefined && !materialClass(m.materialClass))) ||
      !validImpactFactors(saved.impactFactors) ||
      new Set(saved.materials.map((m) => m.id)).size !== saved.materials.length || youtubeId(saved.video) === null) {
    throw new Error('Os dados salvos estão inválidos. Não foram substituídos; procure o responsável pelo dispositivo.');
  }
  const upgraded = upgradeCatalog(saved);
  if (upgraded !== saved) {
    try {
      localStorage.setItem(KEY, JSON.stringify(upgraded));
    } catch (error) {
      throw new Error(`Não foi possível adicionar os novos materiais: ${error.message}. Os dados anteriores foram preservados.`);
    }
  }
  return upgraded;
}

function saveData(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    data = next;
    return true;
  } catch (error) {
    adminMessage(`Não foi possível salvar neste navegador: ${error.message}. Verifique o espaço disponível.`);
    return false;
  }
}

function adminMessage(message) { $('#admin-message').textContent = message; }
let toastTimer;
function toast(message) {
  const element = $('#toast');
  element.textContent = message;
  element.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove('visible'), 2600);
}

function sound(frequency = 540) {
  if (muted) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume().catch(() => {
      muted = true;
      updateSoundButton();
      toast('Som indisponível neste navegador.');
    });
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.055, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.12);
  } catch {
    muted = true;
    updateSoundButton();
    toast('Som indisponível neste navegador.');
  }
}
function updateSoundButton() {
  $('#sound-toggle').setAttribute('aria-pressed', String(muted));
  $('#sound-toggle span').textContent = muted ? 'Som desligado' : 'Som ligado';
}
function screen(name) {
  document.querySelectorAll('.screen').forEach((el) => { el.hidden = el.id !== name; });
  window.scrollTo(0, 0);
}
function itemVisual(material) {
  return material.image
    ? `<img src="${escapeHtml(material.image)}" alt="">`
    : `<span aria-hidden="true">${escapeHtml(material.icon || '♻')}</span>`;
}
function start() {
  try {
    current = sampleMaterials(data.materials);
    answers = [];
    selected = null;
    renderGame();
    screen('game');
    sound();
  } catch (error) { toast(error.message); }
}

function showWelcome() {
  screen('welcome');
}

function startFamilyGame() {
  farmMatch = createFarmMatch(Date.now());
  selectedFarmProduct = null;
  renderFamilyGame();
  screen('family-game');
  sound();
}

function renderFamilyGame() {
  if (!farmMatch) return;
  const totals = basketTotals(farmMatch.products, farmMatch.choices);
  const balance = farmMatch.budget - totals.spending;
  const reserve = reserveForRemaining(farmMatch.products, farmMatch.choices);
  const remaining = farmMatch.products.length - totals.count;
  $('#farm-balance').textContent = money(balance);
  $('#farm-balance').classList.toggle('farm-balance-negative', balance < 0);
  $('#farm-budget').textContent = `de ${money(farmMatch.budget)}`;
  $('#farm-count').textContent = `${totals.count} / ${farmMatch.products.length} itens`;
  $('#farm-reserve').textContent = remaining
    ? `Reserve pelo menos ${money(reserve)} para os ${remaining} restantes`
    : 'Todos os produtos foram escolhidos';
  $('#farm-selection-label').textContent = selectedFarmProduct
    ? `selecionado: ${farmMatch.products.find((product) => product.id === selectedFarmProduct)?.name}`
    : 'toque em um produto';
  $('#farm-products').innerHTML = farmMatch.products.map((product) => {
    const offer = farmMatch.choices[product.id] ? channelOffer(product, farmMatch.choices[product.id]) : null;
    const channel = offer ? FARM_CHANNELS.find((entry) => entry.id === offer.channelId) : null;
    return `<div class="farm-product-card"><button class="farm-product ${selectedFarmProduct === product.id ? 'selected' : ''} ${offer ? 'chosen' : ''}" data-farm-product="${product.id}" aria-pressed="${selectedFarmProduct === product.id}">
      <span class="farm-product-icon">${product.icon}</span><strong>${product.name}</strong><small>${product.unit}</small>
      ${offer ? `<span class="farm-choice-channel">${channel.icon}</span><small>${money(offer.price)}</small>` : ''}
    </button>${offer ? `<button class="remove-farm-choice" data-remove-farm="${product.id}" aria-label="Limpar escolha de ${product.name}"><span aria-hidden="true">↻</span><small>Limpar</small></button>` : ''}</div>`;
  }).join('');
  if (!selectedFarmProduct) {
    $('#farm-offers').innerHTML = '<div class="farm-offer-placeholder">Toque num produto para ver onde comprá-lo.</div>';
  } else {
    const product = farmMatch.products.find((entry) => entry.id === selectedFarmProduct);
    const currentChoice = farmMatch.choices[product.id];
    $('#farm-offers').innerHTML = FARM_CHANNELS.map((channel) => {
      const offer = channelOffer(product, channel.id);
      if (!offer.available) return `<button class="farm-offer unavailable" disabled><span class="farm-offer-header"><span>${channel.icon}</span><span>${channel.shortName}</span></span><strong>Indisponível</strong><small>${offer.reason}</small></button>`;
      const readonly = currentChoice ? 'disabled' : '';
      return `<button class="farm-offer ${currentChoice === channel.id ? 'current' : ''}" data-farm-offer="${channel.id}" ${readonly}>
        <span class="farm-offer-header"><span>${channel.icon}</span><span>${channel.shortName}</span></span>
        <strong>${money(offer.price)}</strong><small>${format(offer.distanceKm)} km de viagem</small>
        <span class="farm-seals">${channel.familyFarming ? '<span>Familiar</span>' : ''}${channel.organic ? '<span>Orgânico</span>' : ''}</span>
      </button>`;
    }).join('');
    if (currentChoice) $('#farm-offers').insertAdjacentHTML('beforeend', '<div class="farm-offer-placeholder">Para trocar esta escolha, toque em “Limpar” no produto.</div>');
  }
  const canFinish = totals.count === farmMatch.products.length && balance >= 0;
  $('#finish-family-game').disabled = !canFinish;
  $('#farm-finish-message').textContent = totals.count === farmMatch.products.length && balance < 0
    ? `Faltam ${money(Math.abs(balance))}: limpe e troque alguma escolha.`
    : '';
}

function chooseFarmProduct(id) {
  selectedFarmProduct = id;
  renderFamilyGame();
}

function chooseFarmOffer(channelId) {
  if (!selectedFarmProduct) return;
  const product = farmMatch.products.find((entry) => entry.id === selectedFarmProduct);
  const offer = channelOffer(product, channelId);
  if (!offer.available) return;
  farmMatch.choices[product.id] = channelId;
  selectedFarmProduct = null;
  renderFamilyGame();
  sound(480);
}

function updateFarmStats(producerIncome) {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const previous = JSON.parse(localStorage.getItem(FARM_STATS_KEY) || '{}');
  const contributionChanged = farmMatch.statsRecorded && farmMatch.statsDate === date;
  const previousContribution = contributionChanged ? farmMatch.statsContribution : 0;
  const incomeDelta = producerIncome - previousContribution;
  const stats = {
    date,
    dailyMatches: previous.date === date ? (previous.dailyMatches || 0) + (farmMatch.statsRecorded ? 0 : 1) : 1,
    dailyIncome: previous.date === date ? Math.max(0, (previous.dailyIncome || 0) + incomeDelta) : producerIncome,
    totalMatches: (previous.totalMatches || 0) + (farmMatch.statsRecorded ? 0 : 1),
    totalIncome: Math.max(0, (previous.totalIncome || 0) + incomeDelta),
  };
  localStorage.setItem(FARM_STATS_KEY, JSON.stringify(stats));
  farmMatch.statsRecorded = true;
  farmMatch.statsDate = date;
  farmMatch.statsContribution = producerIncome;
  return stats;
}

function showFamilyResults() {
  const result = evaluateBasket(farmMatch.products, farmMatch.choices, farmMatch.budget);
  const stats = updateFarmStats(result.totals.producerIncome);
  $('#family-results').innerHTML = `<div class="results-hero">
    <div><div class="eyebrow"><span>✦</span> A CESTA DA DONA ROSA ESTÁ PRONTA</div><h1>Uma compra que faz diferença. <span>✳</span></h1></div>
    <p class="result-guidance">Toque em um indicador para descobrir como melhorar sua cesta.</p>
  </div>
  <div class="results-layout family-results-single">
    <div class="impact-card"><div class="eyebrow">O IMPACTO DA SUA CESTA</div><h2>Do campo para a mesa</h2>
      <p>Você gastou ${money(result.totals.spending)} de ${money(farmMatch.budget)}.</p>
      <div class="metrics family-metrics">
        <button class="metric metric-button" data-family-metric="producerIncome"><span>Renda ao produtor <b>ⓘ</b></span><strong>${money(result.totals.producerIncome)}</strong><small>de até ${money(result.possible.producerIncome.totals.producerIncome)} possíveis</small></button>
        <button class="metric metric-button" data-family-metric="fieldHours"><span>Trabalho remunerado no campo <b>ⓘ</b></span><strong>${format(result.totals.fieldHours)} <small>horas</small></strong><small>de até ${format(result.possible.producerIncome.totals.fieldHours)} horas possíveis</small></button>
        <button class="metric metric-button" data-family-metric="regionalMoney"><span>Dinheiro na região <b>ⓘ</b></span><strong>${money(result.totals.regionalMoney)}</strong><small>${format(result.totals.regionalPercent)}% do gasto · até ${money(result.possible.regionalMoney.totals.regionalMoney)} possíveis</small></button>
        <button class="metric metric-button" data-family-metric="familiesSupported"><span>Famílias apoiadas <b>ⓘ</b></span><strong>${result.totals.familiesSupported}</strong><small>${result.possible.familiesSupported.totals.familiesSupported} possíveis dentro do orçamento</small></button>
        <button class="metric metric-button" data-family-metric="organicItems"><span>Itens orgânicos <b>ⓘ</b></span><strong>${result.totals.organicItems} <small>de 10</small></strong><small>${result.possible.organicItems.totals.organicItems} possíveis dentro do orçamento</small></button>
        <button class="metric metric-button" data-family-metric="distanceKm"><span>Distância percorrida <b>ⓘ</b></span><strong>${format(result.totals.distanceKm)} <small>km</small></strong><small>mínimo possível: ${format(result.possible.distanceKm.totals.distanceKm)} km</small></button>
      </div>
      <p class="family-total-note">Projeção semanal: ${money(result.annualProducerIncome)} por ano para a agricultura familiar.</p>
      <p class="family-total-note">Hoje, ${stats.dailyMatches} cestas levaram ${money(stats.dailyIncome)} (simulados) aos agricultores. Total geral: ${stats.totalMatches} cestas e ${money(stats.totalIncome)} simulados.</p>
    </div>
  </div>
  <div class="results-actions"><button class="secondary-button" id="adjust-family-basket">Voltar e ajustar a cesta</button><button class="primary-button" id="new-family-game">Nova partida →</button></div>
  <p class="local-note">ⓘ &nbsp;${FARM_CATALOG_NOTE}</p>`;
  $('#family-results').querySelectorAll('[data-family-metric]').forEach((button) => {
    button.addEventListener('click', () => showFamilyMetricDetail(button.dataset.familyMetric, result));
  });
  $('#adjust-family-basket').addEventListener('click', () => { screen('family-game'); renderFamilyGame(); });
  $('#new-family-game').addEventListener('click', () => $('#new-family-dialog').showModal());
  screen('family-results');
}

function showFamilyMetricDetail(key, result) {
  const titles = {
    producerIncome: 'Renda ao produtor',
    fieldHours: 'Trabalho remunerado no campo',
    regionalMoney: 'Dinheiro na região',
    familiesSupported: 'Famílias apoiadas',
    organicItems: 'Itens orgânicos',
    distanceKm: 'Distância percorrida',
  };
  const possible = result.possible[key === 'fieldHours' ? 'producerIncome' : key];
  const optimizedChoices = possible.choices;
  const suggestions = farmMatch.products.flatMap((product) => {
    const currentId = farmMatch.choices[product.id];
    const suggestedId = optimizedChoices[product.id];
    if (currentId === suggestedId) return [];
    const current = channelOffer(product, currentId);
    const suggested = channelOffer(product, suggestedId);
    const currentChannel = FARM_CHANNELS.find((channel) => channel.id === currentId);
    const suggestedChannel = FARM_CHANNELS.find((channel) => channel.id === suggestedId);
    const priceDifference = suggested.price - current.price;
    return [{ product, currentChannel, suggestedChannel, priceDifference }];
  });
  const improvements = suggestions.length
    ? `<div class="family-plan"><p><strong>Melhor combinação dentro do orçamento:</strong></p><ul class="family-suggestions">${suggestions.map(({ product, currentChannel, suggestedChannel, priceDifference }) =>
      `<li><strong>${escapeHtml(product.icon)} ${escapeHtml(product.name)}</strong>: trocar ${escapeHtml(currentChannel.shortName)} por ${escapeHtml(suggestedChannel.shortName)} ${priceDifference === 0 ? '(mesmo preço)' : `(${priceDifference > 0 ? '+' : '−'} ${money(Math.abs(priceDifference))})`}.</li>`).join('')}</ul>
      <p class="family-plan-total">Gasto final desta combinação: <strong>${money(possible.totals.spending)}</strong> de ${money(farmMatch.budget)} — dentro do orçamento.</p></div>`
    : '<p>Sua cesta já alcançou o melhor resultado possível para este indicador dentro do orçamento.</p>';
  const descriptions = {
    producerIncome: `Sua cesta direcionou <strong>${money(result.totals.producerIncome)}</strong>. Com este orçamento, é possível chegar a <strong>${money(possible.totals.producerIncome)}</strong>.`,
    fieldHours: `Sua cesta remunera cerca de <strong>${format(result.totals.fieldHours)} horas</strong>. O melhor arranjo dentro do orçamento chega a <strong>${format(possible.totals.fieldHours)} horas</strong>.`,
    regionalMoney: `Você manteve <strong>${money(result.totals.regionalMoney)}</strong> na região. É possível chegar a <strong>${money(possible.totals.regionalMoney)}</strong> com este orçamento.`,
    familiesSupported: `Você apoiou <strong>${result.totals.familiesSupported}</strong> famílias. Neste sorteio e orçamento, é possível apoiar até <strong>${possible.totals.familiesSupported}</strong>.`,
    organicItems: `Sua cesta tem <strong>${result.totals.organicItems}</strong> itens orgânicos. Neste sorteio e orçamento, <strong>${possible.totals.organicItems}</strong> dos 10 itens podem ser orgânicos.`,
    distanceKm: `Os alimentos escolhidos percorrem <strong>${format(result.totals.distanceKm)} km</strong>. O menor total possível, respeitando o orçamento, é <strong>${format(possible.totals.distanceKm)} km</strong>.`,
  };
  $('#detail-label').textContent = 'POSSÍVEL MELHORAR';
  $('#detail-title').textContent = titles[key];
  $('#detail-body').innerHTML = `<p>${descriptions[key]}</p>${improvements}<p class="detail-tip">As trocas formam um conjunto: siga a combinação completa para manter o orçamento.</p>`;
  $('#detail-pagination').hidden = true;
  $('#detail-dialog').showModal();
}
function renderGame() {
  $('#progress-label').innerHTML = `${answers.length} <small>/ 10</small>`;
  $('#progress-fill').style.width = `${answers.length * 10}%`;
  $('#undo-choice').disabled = answers.length === 0;
  $('#selection-label').textContent = selected ? `Selecionado: ${current.find((item) => item.id === selected).name}` : 'toque para selecionar';
  $('#items').innerHTML = current.map((item) => {
    const done = answers.some((answer) => answer.material.id === item.id);
    return `<button class="item-card ${selected === item.id ? 'selected' : ''} ${done ? 'done' : ''}" data-item="${escapeHtml(item.id)}" ${done ? 'disabled' : ''} aria-pressed="${selected === item.id}">
      <span class="item-visual">${itemVisual(item)}</span><span class="item-name">${escapeHtml(item.name)}</span>${done ? '<span class="item-check">✓</span>' : ''}</button>`;
  }).join('');
  $('#bins').innerHTML = CATEGORIES.map((item) => `<button class="bin-card ${item.color}" data-bin="${item.id}" aria-label="${item.name}: ${item.detail}">
    <span class="bin-icon">${item.icon}</span><strong>${item.name}</strong><small>${item.detail}</small><span class="bin-arrow">↗</span></button>`).join('');
}
function undoChoice() {
  const last = answers.pop();
  if (!last) return;
  selected = last.material.id;
  renderGame();
  screen('game');
  $('#items .selected').focus({ preventScroll: true });
  sound(520);
}
$('#undo-choice').addEventListener('click', undoChoice);
$('#restart-game').addEventListener('click', () => $('#restart-dialog').showModal());
$('#cancel-restart').addEventListener('click', () => $('#restart-dialog').close());
$('#confirm-restart').addEventListener('click', () => { $('#restart-dialog').close(); start(); });
$('#items').addEventListener('click', (event) => {
  const button = event.target.closest('[data-item]');
  if (!button) return;
  selected = button.dataset.item;
  renderGame();
  sound(620);
});
$('#bins').addEventListener('click', (event) => {
  const button = event.target.closest('[data-bin]');
  if (!button) return;
  if (!selected) { toast('Primeiro, escolha um objeto.'); return; }
  const material = current.find((item) => item.id === selected);
  answers.push({ material, selected: button.dataset.bin });
  selected = null;
  sound(440);
  if (answers.length === 10) showResults();
  else renderGame();
});

function showResults() {
  const result = summarize(answers, data.impactFactors);
  const impactHtml = Object.entries(result.impacts).map(([key, impact]) =>
    `<div class="metric"><span>${escapeHtml(IMPACTS[key].label)}</span><strong>${format(impact.value)} <small>${IMPACTS[key].unit}</small></strong><small>${impact.count} de ${result.correct} acertos com fator · <button class="source-button" data-source="${key}">Fontes</button></small></div>`).join('');
  const videoId = youtubeId(data.video);
  $('#results').innerHTML = `<div class="results-hero">
    <div><div class="eyebrow"><span>✦</span> VOCÊ FEZ A SUA PARTE</div>
    <h1>Boa escolha! <span>✳</span></h1></div>
    <div class="score"><strong>${result.correct}<small> / ${result.total}</small></strong><span>ACERTOS<br>NA SUA JORNADA</span></div>
  </div>
  <div class="results-layout">
    <div class="impact-card"><div class="eyebrow">UM HÁBITO QUE TRANSFORMA</div><h2>E se você fizesse isso todos os dias?</h2>
      <p>Se você separar corretamente esta mesma quantidade de resíduos todos os dias durante um ano, poderá contribuir para:</p>
      <div class="metrics"><div class="metric"><span>Resíduos separados corretamente</span><strong>${format(result.annualKg)} <small>kg / ano</small></strong></div>
      ${impactHtml || '<p class="impact-empty">Outros indicadores aparecerão quando houver fatores e fontes cadastrados pelo administrador.</p>'}
      </div>
      <p class="source-note">Projeção: peso dos acertos × fator cadastrado × 365. Separar não garante coleta, reciclagem ou compostagem; impactos são estimados.</p>
    </div>
    <div class="review-card"><div class="eyebrow">REVEJA SUAS ESCOLHAS</div><h2>Como você se saiu</h2><p class="review-hint">Toque em um item para ver os detalhes.</p><div class="review-list">${answers.map(({ material, selected: chosen }, index) => {
      const correct = material.category === chosen;
      return `<button class="review-row ${correct ? '' : 'incorrect'}" data-review="${index}" aria-label="${escapeHtml(material.name)}: ${correct ? 'acertou' : 'errou'}, ver detalhes"><span class="review-icon">${correct ? '✓' : '!'}</span><span class="review-name"><strong>${escapeHtml(material.name)}</strong><small>${correct ? 'Acertou' : 'Ver resposta correta'}</small></span></button>`;
    }).join('')}</div></div>
  </div>
  <div class="results-actions"><button class="primary-button" id="play-again">Jogar novamente →</button>${videoId ? '<button class="secondary-button" id="watch-video">▶ Assistir ao vídeo</button>' : ''}</div>
  <p class="local-note">ⓘ &nbsp;As regras de coleta e compostagem variam por município. Consulte o serviço local.</p>`;
  $('#play-again').addEventListener('click', start);
  $('#results').querySelectorAll('[data-review]').forEach((button) => button.addEventListener('click', () => {
    const answer = answers[Number(button.dataset.review)];
    const correct = answer.material.category === answer.selected;
    $('#detail-label').textContent = correct ? 'VOCÊ ACERTOU' : 'VAMOS APRENDER';
    $('#detail-title').textContent = answer.material.name;
    $('#detail-body').innerHTML = `<p>Você escolheu: <strong>${escapeHtml(category(answer.selected).name)}</strong></p>
      <p>Destino correto: <strong>${escapeHtml(category(answer.material.category).name)}</strong></p>
      <p>${escapeHtml(answer.material.explanation)}</p>`;
    $('#detail-pagination').hidden = true;
    $('#detail-dialog').showModal();
  }));
  $('#results').querySelectorAll('[data-source]').forEach((button) => button.addEventListener('click', () => {
    const key = button.dataset.source;
    const sources = result.impacts[key].sources;
    let index = 0;
    const renderSource = () => {
      $('#detail-body').textContent = sources[index];
      $('#detail-count').textContent = `${index + 1} / ${sources.length}`;
      $('#detail-previous').disabled = index === 0;
      $('#detail-next').disabled = index === sources.length - 1;
    };
    $('#detail-label').textContent = 'FONTES E CENÁRIOS';
    $('#detail-title').textContent = IMPACTS[key].label;
    $('#detail-pagination').hidden = sources.length < 2;
    $('#detail-previous').onclick = () => { index--; renderSource(); };
    $('#detail-next').onclick = () => { index++; renderSource(); };
    renderSource();
    $('#detail-dialog').showModal();
  }));
  if (videoId) $('#watch-video').addEventListener('click', () => {
    $('#video-player').src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&controls=0&disablekb=1&fs=0&playsinline=1&rel=0`;
    $('#video-dialog').showModal();
  });
  screen('results');
}

$('#close-detail').addEventListener('click', () => $('#detail-dialog').close());
$('#detail-done').addEventListener('click', () => $('#detail-dialog').close());
$('#close-video').addEventListener('click', () => $('#video-dialog').close());
$('#video-done').addEventListener('click', () => $('#video-dialog').close());
$('#video-dialog').addEventListener('close', () => { $('#video-player').removeAttribute('src'); });

async function passwordHash(password, salt) {
  if (!window.crypto?.subtle) throw new Error('Este navegador precisa de uma conexão segura ou endereço localhost para configurar a senha.');
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: encoder.encode(salt), iterations: 100000, hash: 'SHA-256' }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
function showAdmin() {
  loggedIn = false;
  $('#admin-auth').hidden = false;
  $('#admin-content').hidden = true;
  $('#auth-form').reset();
  const configured = localStorage.getItem(AUTH_KEY) !== null;
  $('#auth-description').textContent = configured ? 'Digite a senha configurada neste dispositivo.' : 'Primeiro acesso: crie uma senha para este navegador.';
  $('#auth-submit').textContent = configured ? 'Entrar →' : 'Criar senha →';
  adminMessage('');
  $('#admin-dialog').showModal();
}
$('#auth-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = $('#auth-submit');
  button.disabled = true;
  adminMessage('');
  try {
    const password = $('#admin-password').value;
    const existing = localStorage.getItem(AUTH_KEY);
    if (existing) {
      const auth = JSON.parse(existing);
      if (!auth.salt || !auth.hash) throw new Error('Os dados da senha estão inválidos.');
      if (await passwordHash(password, auth.salt) !== auth.hash) throw new Error('Senha incorreta.');
    } else {
      const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(AUTH_KEY, JSON.stringify({ salt, hash: await passwordHash(password, salt) }));
    }
    loggedIn = true;
    $('#admin-password').value = '';
    $('#admin-auth').hidden = true;
    $('#admin-content').hidden = false;
    $('#video-url').value = data.video;
    resetForm();
    renderAdmin();
    renderFactorSettings();
  } catch (error) { adminMessage(error.message); }
  finally { button.disabled = false; }
});
function resetForm() {
  editingId = null;
  $('#material-form').reset();
  $('#form-title').textContent = 'Novo material';
}
function renderAdmin() {
  $('#catalog-count').textContent = `(${data.materials.length})`;
  $('#admin-list').innerHTML = data.materials.map((item) => `<div class="admin-item"><span>${itemVisual(item)}</span><div><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(category(item.category).name)} · ${escapeHtml(materialClass(item.materialClass).name)} · ${format(item.weight)} g</small></div><button class="text-button" data-edit="${escapeHtml(item.id)}">Editar</button><button class="delete-button" data-delete="${escapeHtml(item.id)}" aria-label="Excluir ${escapeHtml(item.name)}">×</button></div>`).join('');
}
function renderFactorSettings() {
  $('#impact-factor-list').innerHTML = MATERIAL_CLASSES.map((type) => {
    const saved = data.impactFactors[type.id] || { factors: {}, source: '' };
    const inputs = Object.entries(IMPACTS).map(([key, impact]) => `<div>
      <label for="factor-${type.id}-${key}">${escapeHtml(impact.label)} <span>(${impact.factorUnit})</span></label>
      <input id="factor-${type.id}-${key}" type="number" min="0" max="1000000" step="any" value="${escapeHtml(saved.factors[key] ?? '')}">
    </div>`).join('');
    return `<details class="factor-group">
      <summary>${escapeHtml(type.name)}</summary>
      <div class="factor-fields">${inputs}</div>
      <label for="factor-${type.id}-source">Fonte e cenário</label>
      <textarea id="factor-${type.id}-source" maxlength="1000" rows="2" placeholder="Estudo, local, ano e comparação utilizada">${escapeHtml(saved.source)}</textarea>
    </details>`;
  }).join('');
}
$('#admin-list').addEventListener('click', (event) => {
  if (!loggedIn) return;
  const edit = event.target.closest('[data-edit]');
  const remove = event.target.closest('[data-delete]');
  if (edit) {
    const item = data.materials.find((entry) => entry.id === edit.dataset.edit);
    editingId = item.id;
    $('#form-title').textContent = 'Editar material';
    $('#material-name').value = item.name;
    $('#material-category').value = item.category;
    $('#material-class').value = item.materialClass;
    $('#material-weight').value = item.weight;
    $('#material-icon').value = item.icon;
    $('#material-image').value = '';
    $('#remove-image').checked = false;
    $('#material-explanation').value = item.explanation;
    adminMessage('');
    $('#material-name').focus();
  }
  if (remove) {
    if (data.materials.length <= 10) { adminMessage('O catálogo precisa manter pelo menos 10 materiais para o jogo.'); return; }
    const item = data.materials.find((entry) => entry.id === remove.dataset.delete);
    if (!confirm(`Excluir "${item.name}" do catálogo?`)) return;
    if (saveData({ ...data, materials: data.materials.filter((entry) => entry.id !== item.id) })) {
      if (editingId === item.id) resetForm();
      renderAdmin(); adminMessage('Material excluído.');
    }
  }
});
function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type) || file.size > 200 * 1024) {
      reject(new Error('Escolha uma imagem PNG, JPEG, WebP ou GIF de até 200 KB.')); return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.readAsDataURL(file);
  });
}
$('#material-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!loggedIn) return;
  adminMessage('');
  try {
    const name = $('#material-name').value.trim();
    const explanation = $('#material-explanation').value.trim();
    const weight = Number($('#material-weight').value);
    const selectedMaterialClass = $('#material-class').value;
    if (!name || !explanation || !Number.isFinite(weight) || weight <= 0 || weight > 100000 ||
        !category($('#material-category').value) || !materialClass(selectedMaterialClass)) {
      throw new Error('Preencha nome, recipiente, classe de material, peso e explicação válidos.');
    }
    const original = data.materials.find((item) => item.id === editingId);
    const file = $('#material-image').files[0];
    const image = file ? await readImage(file) : ($('#remove-image').checked ? '' : original?.image || '');
    const item = { id: editingId || crypto.randomUUID(), name, category: $('#material-category').value, materialClass: selectedMaterialClass, weight, icon: $('#material-icon').value.trim(), image, explanation };
    const materials = original ? data.materials.map((old) => old.id === editingId ? item : old) : [...data.materials, item];
    if (saveData({ ...data, materials })) { resetForm(); renderAdmin(); adminMessage('Material salvo neste dispositivo.'); }
  } catch (error) { adminMessage(error.message); }
});
$('#video-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (!loggedIn) return;
  const video = $('#video-url').value.trim();
  if (youtubeId(video) === null) { adminMessage('Informe um link HTTPS válido de um vídeo do YouTube.'); return; }
  if (saveData({ ...data, video })) adminMessage('Vídeo atualizado neste dispositivo.');
});
$('#impact-factor-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (!loggedIn) return;
  adminMessage('');
  try {
    const impactFactors = {};
    for (const type of MATERIAL_CLASSES) {
      const factors = {};
      for (const key of Object.keys(IMPACTS)) {
        const input = $(`#factor-${type.id}-${key}`);
        if (input.value !== '') {
          const value = Number(input.value);
          if (!Number.isFinite(value) || value < 0 || value > 1000000) {
            throw new Error(`Os fatores de ${type.name} devem estar entre 0 e 1.000.000.`);
          }
          factors[key] = value;
        }
      }
      const source = $(`#factor-${type.id}-source`).value.trim();
      if (Object.keys(factors).length && !source) {
        throw new Error(`Informe a fonte e o cenário dos fatores de ${type.name}.`);
      }
      if (Object.keys(factors).length || source) impactFactors[type.id] = { factors, source };
    }
    if (saveData({ ...data, impactFactors })) adminMessage('Fatores ambientais atualizados neste dispositivo.');
  } catch (error) { adminMessage(error.message); }
});
$('#new-material').addEventListener('click', () => { resetForm(); $('#material-name').focus(); });
$('#cancel-edit').addEventListener('click', resetForm);
$('#logout-admin').addEventListener('click', () => { $('#admin-dialog').close(); });
$('#admin-dialog').addEventListener('close', () => { loggedIn = false; $('#admin-password').value = ''; });
document.querySelector('[data-close-dialog]').addEventListener('click', () => $('#admin-dialog').close());
$('#open-admin').addEventListener('click', () => { try { showAdmin(); } catch (error) { toast(`Não foi possível abrir a administração: ${error.message}`); } });
$('#sound-toggle').addEventListener('click', () => { muted = !muted; updateSoundButton(); if (!muted) sound(); });
$('#start-game').addEventListener('click', start);
$('#choose-separation').addEventListener('click', () => screen('separation-home'));
$('#choose-family').addEventListener('click', () => screen('family-home'));
$('#start-family-game').addEventListener('click', startFamilyGame);
$('#restart-family-game').addEventListener('click', () => $('#new-family-dialog').showModal());
$('#farm-products').addEventListener('click', (event) => {
  const remove = event.target.closest('[data-remove-farm]');
  if (remove) {
    delete farmMatch.choices[remove.dataset.removeFarm];
    selectedFarmProduct = remove.dataset.removeFarm;
    renderFamilyGame();
    return;
  }
  const product = event.target.closest('[data-farm-product]');
  if (product) chooseFarmProduct(product.dataset.farmProduct);
});
$('#farm-offers').addEventListener('click', (event) => {
  const offer = event.target.closest('[data-farm-offer]');
  if (offer) chooseFarmOffer(offer.dataset.farmOffer);
});
$('#finish-family-game').addEventListener('click', showFamilyResults);
$('#cancel-new-family').addEventListener('click', () => $('#new-family-dialog').close());
$('#confirm-new-family').addEventListener('click', () => {
  $('#new-family-dialog').close();
  startFamilyGame();
});
$('.brand').addEventListener('click', (event) => { event.preventDefault(); showWelcome(); });
$('#material-category').innerHTML = CATEGORIES.map((item) => `<option value="${item.id}">${item.name}</option>`).join('');
$('#material-class').innerHTML = MATERIAL_CLASSES.map((item) => `<option value="${item.id}">${item.name}</option>`).join('');
try {
  data = loadData();
} catch (error) {
  $('#start-game').disabled = true;
  $('#open-admin').disabled = true;
  const warning = document.createElement('p');
  warning.className = 'fatal-error';
  warning.textContent = `Não foi possível carregar o catálogo: ${error.message}`;
  $('.hero-copy').append(warning);
}
