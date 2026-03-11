const STORAGE_KEY = 'life_strategy_os_data_v1';
let data = null;
let defaultData = null;
let editMode = false;

const pageTitle = () => document.getElementById('page-title');
const dataMeta = () => document.getElementById('data-meta');

async function loadDefaultData() {
  try {
    const res = await fetch('./data/life-strategy-os.json');
    if (!res.ok) throw new Error('Failed to load JSON data');
    return await res.json();
  } catch (error) {
    if (window.LIFE_OS_DEFAULT_DATA) {
      return deepClone(window.LIFE_OS_DEFAULT_DATA);
    }
    throw error;
  }
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function saveToLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  data.updatedAt = new Date().toLocaleString('id-ID');
  refreshMeta('Data tersimpan ke localStorage.');
}

function loadFromLocal(defaultObj) {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return deepClone(defaultObj);
  try {
    return JSON.parse(raw);
  } catch {
    return deepClone(defaultObj);
  }
}

function resetToDefault() {
  if (!confirm('Reset data ke default JSON? Data lokal yang sudah diedit akan hilang.')) return;
  data = deepClone(defaultData);
  localStorage.removeItem(STORAGE_KEY);
  renderAll();
  refreshMeta('Data di-reset ke default JSON.');
}

function exportJson() {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'life-strategy-os-data.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importJson(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      data = JSON.parse(e.target.result);
      saveToLocal();
      renderAll();
      refreshMeta('Import JSON berhasil.');
    } catch {
      alert('File JSON tidak valid.');
    }
  };
  reader.readAsText(file);
}

function refreshMeta(message = '') {
  dataMeta().textContent = `Owner: ${data.owner} • Updated: ${data.updatedAt}${message ? ' • ' + message : ''}`;
  document.getElementById('sidebar-mode').textContent = data.overview?.kpis?.[3]?.value || 'Build';
}

function card(title, body) {
  return `<article class="card"><h3>${title}</h3>${body}</article>`;
}

function renderEditableArray(items, path, placeholder) {
  if (!editMode) return `<ul class="list">${items.map(v => `<li>${v}</li>`).join('')}</ul>`;
  return `
    <div class="editor-grid">
      <textarea class="textarea" data-path="${path}" placeholder="${placeholder}">${items.join('\n')}</textarea>
      <div class="muted">Satu item per baris.</div>
    </div>`;
}

function renderOverview() {
  const kpis = data.overview.kpis.map((k, idx) => `
    <article class="card">
      <span class="eyebrow">${k.title}</span>
      ${editMode ? `<input class="input" data-path="overview.kpis.${idx}.value" value="${k.value}">` : `<div class="stat-value">${k.value}</div>`}
      <div class="muted">${k.hint}</div>
    </article>`).join('');

  const progress = data.overview.focus90Days.map((item, idx) => `
    <div class="progress-item">
      <div class="progress-meta"><span>${item.label}</span><span>${item.progress}%</span></div>
      <div class="progress-bar"><span style="width:${item.progress}%"></span></div>
      ${editMode ? `<input class="input" type="number" min="0" max="100" data-path="overview.focus90Days.${idx}.progress" value="${item.progress}">` : ''}
    </div>`).join('');

  const northStar = editMode
    ? `<textarea class="textarea" data-path="overview.northStar">${data.overview.northStar}</textarea>`
    : `<div class="quote-box big-text">${data.overview.northStar}</div>`;

  return `
    <div class="kpi-row">${kpis}</div>
    <div class="grid cols-2" style="margin-top:18px;">
      ${card('North Star', northStar)}
      ${card('90-Day Focus Progress', `<div class="progress-wrap">${progress}</div>`)}
    </div>
    <div class="grid cols-2" style="margin-top:18px;">
      ${card('Current Operating Rules', renderEditableArray(data.overview.currentRules, 'overview.currentRules', 'Satu aturan per baris'))}
      ${card('System Output', `<p class="big-text">Versi ini adalah <strong>private operating dashboard</strong> untuk menata arah hidup, menguji fokus, mengelola money engine, dan menjaga ritme eksekusi tetap jernih. Datanya dapat diedit langsung dari UI, disimpan lokal, diexport ke JSON, dan disiapkan untuk GitHub Pages.</p><p class="footer-note">Mode edit sekarang: <span class="status-pill">${editMode ? 'ON' : 'OFF'}</span></p>`)}
    </div>`;
}

function renderIdentity() {
  const who = editMode ? `<textarea class="textarea" data-path="identity.who">${data.identity.who}</textarea>` : `<div class="big-text">${data.identity.who}</div>`;
  return `
    <div class="grid cols-2">
      ${card('Who I Am Building', `${who}<div class="tag-row" style="margin-top:16px;">${data.identity.values.map(v => `<span class="tag">${v}</span>`).join('')}</div>${editMode ? `<textarea class="textarea" data-path="identity.values" style="margin-top:16px;">${data.identity.values.join('\n')}</textarea>` : ''}`)}
      ${card('What I Refuse To Become', renderEditableArray(data.identity.antiIdentity, 'identity.antiIdentity', 'Satu item per baris'))}
    </div>`;
}

function renderVision() {
  return `
    <div class="grid cols-2">
      ${card('1-Year Vision', renderEditableArray(data.vision.oneYear, 'vision.oneYear', 'Satu target per baris'))}
      ${card('Desired Lifestyle', renderEditableArray(data.vision.lifestyle, 'vision.lifestyle', 'Satu item per baris'))}
    </div>`;
}

function renderMoney() {
  return `
    <div class="grid cols-2">
      ${card('Potential Money Engines', renderEditableArray(data.money.now, 'money.now', 'Satu engine per baris'))}
      ${card('Next Moves', renderEditableArray(data.money.nextMoves, 'money.nextMoves', 'Satu langkah per baris'))}
    </div>`;
}

function renderSkills() {
  const rows = data.skills.map((item, idx) => `
    <div class="table-row">
      <div>${editMode ? `<input class="input" data-path="skills.${idx}.name" value="${item.name}">` : `<strong>${item.name}</strong>`}</div>
      <div>${editMode ? `<input class="input" data-path="skills.${idx}.level" value="${item.level}">` : item.level}</div>
      <div>${editMode ? `<input class="input" data-path="skills.${idx}.use" value="${item.use}">` : item.use}</div>
    </div>`).join('');
  return card('Skill Leverage Map', `<div class="table-like"><div class="table-row header"><div>Skill</div><div>Priority</div><div>Use</div></div>${rows}</div>`);
}

function renderExecution() {
  return `
    <div class="grid cols-2">
      ${card('Weekly System', renderEditableArray(data.execution.weeklySystem, 'execution.weeklySystem', 'Satu langkah per baris'))}
      ${card('Daily Rules', renderEditableArray(data.execution.dailyRules, 'execution.dailyRules', 'Satu rule per baris'))}
    </div>`;
}

function renderReview() {
  return card('Weekly Review Prompts', `${renderEditableArray(data.review.prompts, 'review.prompts', 'Satu prompt per baris')}<p class="footer-note">Review menjaga OS tetap relevan. Tanpa review, dashboard mudah berubah menjadi dekorasi yang terlihat bagus tapi tidak mengubah hidup.</p>`);
}

function renderIntegrations() {
  const items = Object.entries(data.integrations).map(([key, val]) => `
    <article class="card integration-card">
      <span class="eyebrow">${key}</span>
      <div class="integration-state ${val.status}">${val.status}</div>
      ${editMode ? `<input class="input" data-path="integrations.${key}.status" value="${val.status}"><textarea class="textarea" data-path="integrations.${key}.use">${val.use}</textarea>` : `<div class="big-text">${val.use}</div>`}
    </article>`).join('');
  return `<div class="grid cols-3">${items}</div><p class="footer-note">Integrasi tahap berikutnya: reminder Telegram, weekly review prompt dari Evaa, dan sinkronisasi dashboard online.</p>`;
}

const renderers = { overview: renderOverview, identity: renderIdentity, vision: renderVision, money: renderMoney, skills: renderSkills, execution: renderExecution, review: renderReview, integrations: renderIntegrations };

function renderAll() {
  Object.entries(renderers).forEach(([id, fn]) => {
    document.getElementById(id).innerHTML = fn();
  });
  bindEditors();
  refreshMeta();
}

function setByPath(obj, path, value) {
  const parts = path.split('.');
  let current = obj;
  while (parts.length > 1) {
    const part = parts.shift();
    current = current[part];
  }
  const last = parts[0];
  if (Array.isArray(current[last])) {
    current[last] = String(value).split('\n').map(v => v.trim()).filter(Boolean);
  } else if (typeof current[last] === 'number') {
    current[last] = Number(value);
  } else {
    current[last] = value;
  }
  data.updatedAt = new Date().toLocaleString('id-ID');
}

function bindEditors() {
  document.querySelectorAll('[data-path]').forEach(el => {
    el.addEventListener('input', (e) => {
      setByPath(data, e.target.dataset.path, e.target.value);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      refreshMeta('Autosaved');
      if (e.target.tagName === 'INPUT' && e.target.type === 'number') {
        renderAll();
      }
    });
  });
}

function bindNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const sectionEls = document.querySelectorAll('.section');
  navLinks.forEach(btn => {
    btn.addEventListener('click', () => {
      navLinks.forEach(x => x.classList.remove('active'));
      sectionEls.forEach(x => x.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.section).classList.add('active');
      pageTitle().textContent = btn.textContent;
    });
  });
}

function bindActions() {
  document.getElementById('toggle-edit').addEventListener('click', () => {
    editMode = !editMode;
    document.getElementById('toggle-edit').textContent = `Edit mode: ${editMode ? 'ON' : 'OFF'}`;
    renderAll();
  });
  document.getElementById('save-local').addEventListener('click', saveToLocal);
  document.getElementById('reset-default').addEventListener('click', resetToDefault);
  document.getElementById('export-json').addEventListener('click', exportJson);
  document.getElementById('import-json').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) importJson(file);
  });
}

(async function init() {
  try {
    defaultData = await loadDefaultData();
    data = loadFromLocal(defaultData);
    renderAll();
    bindNavigation();
    bindActions();
  } catch (error) {
    console.error(error);
    dataMeta().textContent = 'Gagal memuat data dashboard.';
  }
})();
