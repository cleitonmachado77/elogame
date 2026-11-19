import { CATEGORIES, DEFAULT_MATERIALS, IMPACTS, sampleMaterials, summarize, upgradeCatalog, youtubeId } from './domain.mjs';

const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const category = (id) => CATEGORIES.find((item) => item.id === id);
const format = (number) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(number);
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

function loadData() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return { materials: clone(DEFAULT_MATERIALS), video: '', catalogVersion: 2 };
  const saved = JSON.parse(raw);
  if (!Array.isArray(saved.materials) || saved.materials.length < 10 || typeof saved.video !== 'string' ||
      saved.materials.some((m) => !m || typeof m.id !== 'string' || typeof m.name !== 'string' ||
        !category(m.category) || !Number.isFinite(m.weight) || m.weight <= 0 || m.weight > 100000 ||
        typeof m.explanation !== 'string' || typeof m.icon !== 'string' || typeof m.image !== 'string' ||
        !m.impacts || typeof m.impacts !== 'object' || typeof m.source !== 'string' ||
        Object.values(m.impacts).some((n) => !Number.isFinite(n) || n < 0 || n > 1000000)) ||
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
  const result = summarize(answers);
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
      <p class="source-note">Projeção: acertos × 365, com pesos aproximados. Separar não garante coleta, reciclagem ou compostagem; impactos são estimados.</p>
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
  $('#admin-list').innerHTML = data.materials.map((item) => `<div class="admin-item"><span>${itemVisual(item)}</span><div><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(category(item.category).name)} · ${format(item.weight)} g</small></div><button class="text-button" data-edit="${escapeHtml(item.id)}">Editar</button><button class="delete-button" data-delete="${escapeHtml(item.id)}" aria-label="Excluir ${escapeHtml(item.name)}">×</button></div>`).join('');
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
    $('#material-weight').value = item.weight;
    $('#material-icon').value = item.icon;
    $('#material-image').value = '';
    $('#remove-image').checked = false;
    $('#material-explanation').value = item.explanation;
    for (const key of Object.keys(IMPACTS)) $(`#impact-${key}`).value = item.impacts[key] ?? '';
    $('#material-source').value = item.source;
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
    const source = $('#material-source').value.trim();
    const impacts = {};
    for (const key of Object.keys(IMPACTS)) {
      const input = $(`#impact-${key}`).value;
      if (input !== '') {
        const value = Number(input);
        if (!Number.isFinite(value) || value < 0 || value > 1000000) throw new Error('Os impactos devem estar entre 0 e 1.000.000 por unidade.');
        impacts[key] = value;
      }
    }
    if (!name || !explanation || !Number.isFinite(weight) || weight <= 0 || weight > 100000 || !category($('#material-category').value)) throw new Error('Preencha nome, categoria, peso e explicação válidos.');
    if (Object.keys(impacts).length && !source) throw new Error('Informe a fonte e o cenário dos impactos cadastrados.');
    const original = data.materials.find((item) => item.id === editingId);
    const file = $('#material-image').files[0];
    const image = file ? await readImage(file) : ($('#remove-image').checked ? '' : original?.image || '');
    const item = { id: editingId || crypto.randomUUID(), name, category: $('#material-category').value, weight, icon: $('#material-icon').value.trim(), image, explanation, impacts, source };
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
$('#new-material').addEventListener('click', () => { resetForm(); $('#material-name').focus(); });
$('#cancel-edit').addEventListener('click', resetForm);
$('#logout-admin').addEventListener('click', () => { $('#admin-dialog').close(); });
$('#admin-dialog').addEventListener('close', () => { loggedIn = false; $('#admin-password').value = ''; });
document.querySelector('[data-close-dialog]').addEventListener('click', () => $('#admin-dialog').close());
$('#open-admin').addEventListener('click', () => { try { showAdmin(); } catch (error) { toast(`Não foi possível abrir a administração: ${error.message}`); } });
$('#sound-toggle').addEventListener('click', () => { muted = !muted; updateSoundButton(); if (!muted) sound(); });
$('#start-game').addEventListener('click', start);
$('.brand').addEventListener('click', (event) => { event.preventDefault(); screen('welcome'); });
$('#material-category').innerHTML = CATEGORIES.map((item) => `<option value="${item.id}">${item.name}</option>`).join('');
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
