/* ─────────────────────────────────────────────────────────────
   FILE HASH CALCULATOR — MAIN JAVASCRIPT
───────────────────────────────────────────────────────────── */

'use strict';

/* ══ DOM Refs ══════════════════════════════════════════════ */
const dropZone        = document.getElementById('dropZone');
const browseBtn       = document.getElementById('browseBtn');
const fileInput       = document.getElementById('fileInput');

const resultsSection  = document.getElementById('resultsSection');
const progressOverlay = document.getElementById('progressOverlay');
const progressSub     = document.getElementById('progressSub');

const infoFilename    = document.getElementById('infoFilename');
const infoSize        = document.getElementById('infoSize');
const infoTimestamp   = document.getElementById('infoTimestamp');

const hashMd5         = document.getElementById('hashMd5');
const hashSha1        = document.getElementById('hashSha1');
const hashSha256      = document.getElementById('hashSha256');
const hashSha512      = document.getElementById('hashSha512');

const exportBtn       = document.getElementById('exportBtn');
const clearBtn        = document.getElementById('clearBtn');
const newFileBtn      = document.getElementById('newFileBtn');

const verifyAlgo      = document.getElementById('verifyAlgo');
const verifyInput     = document.getElementById('verifyInput');
const verifyInputClear= document.getElementById('verifyInputClear');
const verifyBtn       = document.getElementById('verifyBtn');
const verifyResult    = document.getElementById('verifyResult');
const verifyResultInner = document.getElementById('verifyResultInner');
const verifyResultIcon  = document.getElementById('verifyResultIcon');
const verifyResultTitle = document.getElementById('verifyResultTitle');
const verifyResultSub   = document.getElementById('verifyResultSub');

const toastStack      = document.getElementById('toastStack');
const bgParticles     = document.getElementById('bgParticles');

/* ══ State ═════════════════════════════════════════════════ */
let currentData = null;   // Last successful API response

/* ══ Particle Background ══════════════════════════════════ */
(function spawnParticles() {
  const count = 22;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 3 + 1;
    p.style.cssText = [
      `width:${size}px`, `height:${size}px`,
      `left:${Math.random() * 100}%`,
      `top:${100 + Math.random() * 20}%`,
      `animation-duration:${8 + Math.random() * 16}s`,
      `animation-delay:${Math.random() * 12}s`,
      `opacity:0`,
      `background:${['#6366f1','#a855f7','#06b6d4'][Math.floor(Math.random()*3)]}`,
    ].join(';');
    bgParticles.appendChild(p);
  }
})();

/* ══ Drop Zone ═════════════════════════════════════════════ */
browseBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  fileInput.click();
});
dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
});

fileInput.addEventListener('change', () => {
  if (fileInput.files.length) processFile(fileInput.files[0]);
});

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('drag-over');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) processFile(file);
});

/* ══ Process File ═══════════════════════════════════════════ */
async function processFile(file) {
  showProgress();

  const formData = new FormData();
  formData.append('file', file);

  try {
    progressSub.textContent = `Hashing "${truncate(file.name, 28)}"…`;

    const response = await fetch('/api/hash', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `Server error ${response.status}`);
    }

    const data = await response.json();
    currentData = data;
    renderResults(data);
    hideProgress();
    showResults();
    toast('✅ Hashes computed successfully!', 'success');

  } catch (err) {
    hideProgress();
    toast(`❌ ${err.message}`, 'error');
    console.error(err);
  }
}

/* ══ Render ═════════════════════════════════════════════════ */
function renderResults(data) {
  infoFilename.textContent  = data.filename;
  infoSize.textContent      = data.size;
  infoTimestamp.textContent = data.timestamp;

  setHash(hashMd5,    data.hashes.md5);
  setHash(hashSha1,   data.hashes.sha1);
  setHash(hashSha256, data.hashes.sha256);
  setHash(hashSha512, data.hashes.sha512);

  // Reset verify panel
  verifyInput.value = '';
  verifyResult.hidden = true;
  verifyResult.className = 'verify-result';
}

function setHash(el, value) {
  el.textContent = value;
  el.classList.remove('loading');
}

function showResults() {
  resultsSection.hidden = false;
  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ══ Copy Buttons ═══════════════════════════════════════════ */

/**
 * Copies text to clipboard.
 * Tries the modern Clipboard API first; falls back to the legacy
 * execCommand approach which works on plain HTTP (non-HTTPS) origins.
 */
async function copyToClipboard(text) {
  // 1️⃣ Modern Clipboard API (works on HTTPS / localhost)
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Fall through to legacy method
    }
  }

  // 2️⃣ Legacy fallback — works on HTTP without permission
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (ok) return true;
  } catch (_) { /* ignore */ }

  return false;
}

document.querySelectorAll('.copy-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const target = document.getElementById(btn.dataset.target);
    const text   = target?.textContent?.trim();
    if (!text || text === 'Computing…') return;

    const ok = await copyToClipboard(text);
    if (ok) {
      btn.classList.add('copied');
      toast('📋 Hash copied to clipboard!', 'success');
      setTimeout(() => btn.classList.remove('copied'), 2200);
    } else {
      toast('❌ Could not copy — please copy manually', 'error');
    }
  });
});

/* ══ Clear ══════════════════════════════════════════════════ */
clearBtn.addEventListener('click', resetAll);
newFileBtn.addEventListener('click', () => {
  resetAll();
  fileInput.value = '';
  dropZone.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

function resetAll() {
  resultsSection.hidden = true;
  currentData = null;
  [hashMd5, hashSha1, hashSha256, hashSha512].forEach((el) => {
    el.textContent = 'Computing…';
    el.classList.add('loading');
  });
  verifyInput.value = '';
  verifyResult.hidden = true;
  verifyInputClear.hidden = true;
  document.querySelectorAll('.copy-btn').forEach((b) => b.classList.remove('copied'));
}

/* ══ Verify ═════════════════════════════════════════════════ */
verifyInput.addEventListener('input', () => {
  verifyInputClear.hidden = verifyInput.value.length === 0;
});
verifyInputClear.addEventListener('click', () => {
  verifyInput.value = '';
  verifyInputClear.hidden = true;
  verifyInput.focus();
  verifyResult.hidden = true;
});

verifyBtn.addEventListener('click', async () => {
  if (!currentData) {
    toast('⚠️ Please select a file first', 'error');
    return;
  }

  const knownHash = verifyInput.value.trim();
  if (!knownHash) {
    toast('⚠️ Enter the expected hash', 'error');
    verifyInput.focus();
    return;
  }

  const algo      = verifyAlgo.value;
  const computed  = currentData.hashes[algo];

  const match = knownHash.toLowerCase() === computed.toLowerCase();

  verifyResult.hidden = false;
  verifyResult.className = `verify-result ${match ? 'match' : 'mismatch'}`;

  if (match) {
    verifyResultIcon.textContent  = '✅';
    verifyResultTitle.textContent = 'Hash Verified — Integrity Confirmed';
    verifyResultSub.textContent   = `The ${algo.toUpperCase()} hash matches. The file has not been tampered with.`;
  } else {
    verifyResultIcon.textContent  = '❌';
    verifyResultTitle.textContent = 'Hash Mismatch — Integrity Compromised';
    verifyResultSub.textContent   = `The ${algo.toUpperCase()} hashes do not match. The file may have been altered or corrupted.`;
  }

  verifyResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

/* ══ Export ═════════════════════════════════════════════════ */
exportBtn.addEventListener('click', async () => {
  if (!currentData) {
    toast('⚠️ No results to export', 'error');
    return;
  }

  try {
    exportBtn.disabled = true;
    exportBtn.textContent = 'Generating…';

    const response = await fetch('/api/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename:  currentData.filename,
        size:      currentData.size,
        hashes:    currentData.hashes,
        timestamp: currentData.timestamp,
      }),
    });

    if (!response.ok) throw new Error('Export failed');

    const blob = await response.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');

    // Get filename from Content-Disposition header
    const cd = response.headers.get('Content-Disposition') || '';
    const match = cd.match(/filename="?([^"]+)"?/);
    a.download = match ? match[1] : 'hash_report.txt';
    a.href = url;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast('📄 Report exported!', 'success');
  } catch (err) {
    toast(`❌ ${err.message}`, 'error');
  } finally {
    exportBtn.disabled = false;
    exportBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
           stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
      Export Report`;
  }
});

/* ══ Progress ════════════════════════════════════════════════ */
function showProgress() { progressOverlay.hidden = false; }
function hideProgress() { progressOverlay.hidden = true;  }

/* ══ Toast ══════════════════════════════════════════════════ */
function toast(message, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  const icon = document.createElement('span');
  icon.className = 'toast-icon';
  icon.textContent = type === 'success' ? '✔' : '⚠';
  const label = document.createElement('span');
  label.textContent = message;
  el.append(icon, label);
  toastStack.appendChild(el);

  setTimeout(() => {
    el.classList.add('fade-out');
    el.addEventListener('animationend', () => el.remove(), { once: true });
  }, 3000);
}

/* ══ Helpers ════════════════════════════════════════════════ */
function truncate(str, max) {
  return str.length > max ? str.slice(0, max - 1) + '…' : str;
}
