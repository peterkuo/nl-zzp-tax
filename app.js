'use strict';

const el = id => document.getElementById(id);
const storageKey = 'nl-zzp-tax.language';
const stateKey = 'nl-zzp-tax.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  year: '2026',
  revenue: 48000,
  costs: 6000,
  hoursMet: true,
  starter: false
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(amount, signed = false) {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded).toLocaleString('en-US');
  if (signed) {
    if (rounded > 0) return '+€' + abs;
    if (rounded < 0) return '−€' + abs;
    return '€0';
  }
  return (rounded < 0 ? '−€' : '€') + abs;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'nl-zzp-tax', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('taxCurveSvg');
  if (!svg) return;
  const W = 600;
  const H = 185;
  const pad = { top: 20, right: 18, bottom: 26, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const maxVal = CURVE_MAX_PROFIT;

  const xOf = p => pad.left + (Math.min(maxVal, Math.max(0, p)) / maxVal) * plotW;
  const yOf = n => pad.top + (1 - Math.min(maxVal, Math.max(0, n)) / maxVal) * plotH;

  const nodes = [];

  // Gridlines
  for (let v = 0; v <= maxVal; v += 30000) {
    const y = yOf(v);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 10.5
    }, '€' + (v / 1000) + 'k'));
  }

  // X-axis labels
  for (let v = 0; v <= maxVal; v += 30000) {
    nodes.push(svgEl('text', {
      x: xOf(v), y: H - 7, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 10.5
    }, '€' + (v / 1000) + 'k'));
  }

  // 100% profit reference diagonal
  nodes.push(svgEl('line', {
    x1: xOf(0), y1: yOf(0), x2: xOf(maxVal), y2: yOf(maxVal),
    stroke: '#b7b4a6', 'stroke-width': 1.2, 'stroke-dasharray': '4 4'
  }));

  // Zvw max threshold marker
  const zvwCap = result.params.zvw.maxIncome;
  nodes.push(svgEl('line', {
    x1: xOf(zvwCap), y1: pad.top, x2: xOf(zvwCap), y2: H - pad.bottom,
    stroke: '#c6c3b6', 'stroke-width': 1, 'stroke-dasharray': '3 3'
  }));
  nodes.push(svgEl('text', {
    x: xOf(zvwCap), y: 12, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 10
  }, 'Zvw cap'));

  // Net keep-home polyline
  const pts = result.curve.map(pt => `${xOf(pt.profit).toFixed(1)},${yOf(pt.net).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: pts
  }));

  // Current Gross Profit dot
  const clampedP = Math.min(maxVal, result.grossProfit);
  const clampedRes = result.grossProfit <= maxVal
    ? result
    : evaluateProfit(maxVal, state.year, state.hoursMet, state.starter);
  const cx = xOf(clampedP);
  const cy = yOf(clampedRes.netIncome);
  nodes.push(svgEl('line', {
    x1: cx, y1: pad.top, x2: cx, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1, 'stroke-opacity': 0.25
  }));
  nodes.push(svgEl('circle', {
    cx, cy, r: 5.5,
    fill: '#2f5746', stroke: '#fffef9', 'stroke-width': 2
  }));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateZzpTax(state);
  state = res.config;

  // R130/R196 non-blocking law review banner (calculator stays open after LAW_META.reviewDue).
  const reviewBanner = el('reviewNotice');
  if (reviewBanner) {
    const dueInfo = typeof getLawReviewNotice === 'function' ? getLawReviewNotice() : res.reviewNotice;
    if (dueInfo && dueInfo.due) {
      reviewBanner.textContent = t.reviewNotice.replace('{date}', LAW_META.reviewDue);
      reviewBanner.hidden = false;
    } else {
      reviewBanner.hidden = true;
    }
  }

  // Hero card
  const effPill = el('effRatePill');
  effPill.textContent = t.effRateBadge.replace('{pct}', res.effectiveRate.toFixed(1));
  effPill.dataset.status = res.effectiveRate >= 30 ? 'near' : 'safe';

  el('netAnnualValue').textContent = formatEur(res.netIncome);
  el('netMonthlyValue').textContent = formatEur(res.monthlyNet) + ' ' + t.monthlySuffix;

  // Allocation bar
  if (res.grossProfit > 0) {
    const pNet = (res.netIncome / res.grossProfit) * 100;
    const pIb = (res.incomeTax / res.grossProfit) * 100;
    const pZvw = Math.max(0, 100 - pNet - pIb);
    el('barNet').style.width = pNet.toFixed(2) + '%';
    el('barIb').style.width = pIb.toFixed(2) + '%';
    el('barZvw').style.width = pZvw.toFixed(2) + '%';
  } else {
    el('barNet').style.width = '100%';
    el('barIb').style.width = '0%';
    el('barZvw').style.width = '0%';
  }

  // KOR card inside hero
  const korPill = el('korStatusPill');
  korPill.dataset.status = res.korStatus;
  korPill.textContent = res.korStatus === 'over'
    ? t.korStatusOver
    : res.korStatus === 'near'
      ? t.korStatusNear
      : t.korStatusEligible;
  const korFill = el('korFill');
  korFill.dataset.status = res.korStatus;
  korFill.style.width = res.korPct.toFixed(1) + '%';

  el('korDelta').textContent = res.korHeadroom >= 0
    ? t.korHeadroom.replace('{amt}', formatEur(res.korHeadroom))
    : t.korOver.replace('{amt}', formatEur(Math.abs(res.korHeadroom)));
  el('korHint').textContent = res.korStatus === 'over'
    ? t.korHintOver
    : res.korStatus === 'near'
      ? t.korHintNear
      : t.korHintEligible;

  // Year & deduction buttons
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.year === state.year));
  }
  el('hoursToggle').setAttribute('aria-pressed', String(state.hoursMet));
  el('hoursToggleSub').textContent = t.hoursToggleSub.replace('{amt}', formatEur(res.params.zelfstandigenaftrek));

  const starterBtn = el('starterToggle');
  starterBtn.disabled = !state.hoursMet;
  starterBtn.setAttribute('aria-pressed', String(state.hoursMet && state.starter));
  el('starterToggleSub').textContent = t.starterToggleSub.replace('{amt}', formatEur(res.params.startersaftrek));

  // Inputs sync
  const revInput = el('revenue');
  if (document.activeElement !== revInput) revInput.value = String(state.revenue);
  syncAmountRange(el('revenueRange'), state.revenue, 0, 150000, 500);

  const costInput = el('costs');
  if (document.activeElement !== costInput) costInput.value = String(state.costs);
  el('costsRange').value = String(Math.min(60000, state.costs));

  // Chart & delta note
  renderChart(res);
  el('yearDeltaNote').textContent = state.hoursMet
    ? t.yearDelta2026.replace('{delta}', formatEur(res.delta2026vs2025, true))
    : t.yearDeltaSame.replace('{delta}', formatEur(res.delta2026vs2025, true));

  // Breakdown & waterfall
  el('bdProfit').textContent = formatEur(res.grossProfit);
  el('bdDeductions').textContent = '−' + formatEur(res.totalDeductions);
  el('bdIncomeTax').textContent = formatEur(res.incomeTax);
  el('bdZvw').textContent = formatEur(res.zvw);

  el('wfProfit').textContent = formatEur(res.grossProfit);
  el('wfZelfstandigen').textContent = '−' + formatEur(res.zelfstandigenaftrek);
  el('wfStarter').textContent = '−' + formatEur(res.startersaftrek);
  el('wfMkb').textContent = '−' + formatEur(res.mkbVrijstelling);
  el('wfTaxable').textContent = formatEur(res.taxableProfit);
  el('wfBox1Gross').textContent = formatEur(res.box1Gross + res.aftrekBeperking);
  el('wfCredits').textContent = '−' + formatEur(res.totalCredits);
  el('wfNetIb').textContent = formatEur(res.incomeTax);
  el('wfZvw').textContent = formatEur(res.zvw);
  el('wfNetKeep').textContent = formatEur(res.netIncome);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, year: btn.dataset.year });
    saveState();
    render();
  };
}

function updateRevenue(next) {
  state = normalizeConfig({ ...state, revenue: next });
  saveState();
  render();
}

function updateCosts(next) {
  state = normalizeConfig({ ...state, costs: next });
  saveState();
  render();
}

el('revDown').onclick = () => updateRevenue(state.revenue - 1000);
el('revUp').onclick = () => updateRevenue(state.revenue + 1000);
el('revenue').oninput = () => {
  const v = Number(el('revenue').value);
  if (Number.isFinite(v) && v >= 0) updateRevenue(v);
};
el('revenue').onblur = () => { el('revenue').value = String(state.revenue); };
el('revenueRange').oninput = () => updateRevenue(Number(el('revenueRange').value));

el('costDown').onclick = () => updateCosts(state.costs - 500);
el('costUp').onclick = () => updateCosts(state.costs + 500);
el('costs').oninput = () => {
  const v = Number(el('costs').value);
  if (Number.isFinite(v) && v >= 0) updateCosts(v);
};
el('costs').onblur = () => { el('costs').value = String(state.costs); };
el('costsRange').oninput = () => updateCosts(Number(el('costsRange').value));

el('hoursToggle').onclick = () => {
  const nextHours = !state.hoursMet;
  state = normalizeConfig({ ...state, hoursMet: nextHours, starter: nextHours ? state.starter : false });
  saveState();
  render();
};

el('starterToggle').onclick = () => {
  if (!state.hoursMet) return;
  state = normalizeConfig({ ...state, starter: !state.starter });
  saveState();
  render();
};

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateZzpTax(state);
  const korLabel = res.korStatus === 'over'
    ? t.korStatusOver + ' (' + t.korOver.replace('{amt}', formatEur(Math.abs(res.korHeadroom))) + ')'
    : t.korStatusEligible + ' (' + t.korHeadroom.replace('{amt}', formatEur(res.korHeadroom)) + ')';
  const text = t.summaryTemplate
    .replace('{year}', state.year)
    .replace('{revenue}', formatEur(state.revenue))
    .replace('{costs}', formatEur(state.costs))
    .replace('{profit}', formatEur(res.grossProfit))
    .replace('{deductions}', formatEur(res.totalDeductions))
    .replace('{tax}', formatEur(res.incomeTax))
    .replace('{zvw}', formatEur(res.zvw))
    .replace('{net}', formatEur(res.netIncome))
    .replace('{monthly}', formatEur(res.monthlyNet))
    .replace('{pct}', res.effectiveRate.toFixed(1))
    .replace('{kor}', korLabel);
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Anchor the original step at the accepted amount. Keep the window while
// dragging so the opposite arrow can return to the starting amount.
function syncAmountRange(range, value, low, high, step) {
  const ticks = n => Math.floor(n / step + 1e-8);
  const offset = (value - Number(range.min)) / step;
  if (Number(range.step) !== step || value < Number(range.min) ||
      value > Number(range.max) || Math.abs(offset - Math.round(offset)) > 1e-8) {
    range.step = String(step);
    range.min = String(+(value - Math.max(0, ticks(value - low)) * step).toFixed(8));
    range.max = String(+(value + Math.max(0, ticks(high - value)) * step).toFixed(8));
  }
  range.value = String(value);
}

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
