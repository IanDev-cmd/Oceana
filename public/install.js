import { isIOS, isStandalone } from './reminders.js';

const ua = navigator.userAgent;
export const isAndroid = () => /Android/i.test(ua);

const IN_APP = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Line\/|MicroMessenger|Snapchat|TikTok|musical_ly|BytedanceWebview|Twitter|LinkedInApp|Pinterest|GSA\/|WhatsApp|Telegram|Discord|Slack|KAKAOTALK|wv\)/i;

// Embedded WebViews and known in-app browsers cannot install PWAs.
export const isInApp = () => !isStandalone() && (IN_APP.test(ua) || (isIOS() && !/Safari\//.test(ua)));

export function chromeIntent() {
  const u = new URL('./', location.href);
  return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=${u.protocol.slice(0, -1)};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(u.href)};end`;
}

const promptEvent = () => window.aetherInstallPrompt || null;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const copyBtn = '<button class="b" data-copy>Copy link</button>';
const chromeBtn = () => `<a class="b link" data-chrome href="${esc(chromeIntent())}">Open in Chrome</a>`;

export function inAppGuide() {
  if (isIOS()) return `<p>This in-app browser can’t add apps to your Home Screen. Tap its menu and choose <b>Open in Safari</b>, or copy the link and paste it into Safari.</p>${copyBtn}`;
  return `<p>This in-app browser can’t install apps. Open the page in Chrome, then tap <b>Install on Phone</b> there.</p>${chromeBtn()}<p><small>If Chrome doesn’t open, use this browser’s ⋮ menu and choose Open in Chrome or Open in browser.</small></p>${copyBtn}`;
}

function guide() {
  if (isInApp()) return inAppGuide();
  if (isIOS()) return '<p>On iPhone: open this page in Safari, tap the Share button, choose Add to Home Screen, then tap Add.</p>';
  if (isAndroid()) {
    const menu = /SamsungBrowser/i.test(ua) ? 'Samsung Internet’s ☰ menu and choose Add page to, then Home screen' : 'Chrome’s ⋮ menu and choose Install app or Add to Home screen';
    return `<p>If you see an ✕ at the top left, this page is open inside another app, which can’t install it. Open it in Chrome first.</p>${chromeBtn()}<p>Already in Chrome? Tap ${menu}.</p>`;
  }
  return '<p>On your phone, open this page in Chrome or Safari. On a computer, use the install icon in Chrome’s address bar or the browser menu.</p>';
}

let state = 'idle'; // idle | pending | installed | unconfirmed
let poll = null;

const statusHtml = () => ({
  pending: '<p><b>Chrome is installing Aether &amp; Soul.</b> This can take up to a minute. Keep this page open and stay online.</p>',
  installed: '<p><b>Installed.</b> Open Aether &amp; Soul from your Home Screen or app drawer.</p>',
  unconfirmed: '<p><b>Chrome started the installation.</b> Look for the Aether &amp; Soul icon on your Home Screen or in your app drawer.</p><p><small>If no icon appears, reload this page and try again on a stable connection.</small></p>',
}[state] || '');

export const canInstall = () => !isStandalone();

export function markup(label) {
  if (!canInstall()) return '';
  if (state !== 'idle') return `<div class="box" id="instg" role="status">${statusHtml()}</div>`;
  const inApp = isInApp();
  return `<button class="inst" id="inst" aria-expanded="${inApp}" aria-controls="instg"${inApp ? ' hidden' : ''}>${label}</button><div class="box" id="instg" role="status"${inApp ? '' : ' hidden'}>${inApp ? inAppGuide() : ''}</div>`;
}

function showGuide(html) {
  const g = document.getElementById('instg'), b = document.getElementById('inst');
  if (!g) return;
  g.innerHTML = html;
  g.hidden = false;
  b?.setAttribute('aria-expanded', 'true');
  wireCopy(g);
}

function wireCopy(g) {
  const c = g.querySelector('[data-copy]');
  if (c) c.onclick = async () => {
    const link = new URL('./', location.href).href;
    try { await navigator.clipboard.writeText(link); c.textContent = 'Link copied'; }
    catch { c.textContent = link; }
  };
}

function setState(next) {
  state = next;
  window.aetherInstallPrompt = null;
  document.getElementById('inst')?.remove();
  showGuide(statusHtml());
}

async function isInstalled() {
  if (!navigator.getInstalledRelatedApps) return null;
  try { return (await navigator.getInstalledRelatedApps()).some((a) => a.platform === 'webapp'); }
  catch { return null; }
}

// On Android, appinstalled fires when the user accepts, before the app package exists.
function begin() {
  if (state !== 'idle') return;
  setState('pending');
  const started = Date.now();
  poll = setInterval(async () => {
    const yes = await isInstalled();
    if (state !== 'pending') return;
    if (yes) { clearInterval(poll); setState('installed'); }
    else if (yes === null || Date.now() - started > 60000) { clearInterval(poll); setState('unconfirmed'); }
  }, 2000);
}

async function install(onReveal) {
  const g = document.getElementById('instg'), b = document.getElementById('inst');
  const e = promptEvent();
  if (e) {
    window.aetherInstallPrompt = null;
    b.disabled = true;
    try {
      await e.prompt();
      const { outcome } = await e.userChoice;
      if (outcome === 'accepted') { begin(); return; }
      showGuide(`<p>Installation was cancelled. Tap the button again to retry.</p>${guide()}`);
    } catch {
      showGuide(guide());
    } finally {
      b.disabled = false;
    }
    return;
  }
  if (!g.hidden) { g.hidden = true; b.setAttribute('aria-expanded', 'false'); return; }
  showGuide(guide());
  onReveal?.(g);
}

export function wire(onReveal, sound) {
  const g = document.getElementById('instg'), b = document.getElementById('inst');
  if (g) wireCopy(g);
  if (b) b.onclick = () => { sound?.(); install(onReveal); };
}

window.addEventListener('appinstalled', begin);
window.addEventListener('aether-install-ready', () => {
  if (state !== 'idle') return;
  const b = document.getElementById('inst'), g = document.getElementById('instg');
  if (b && g && !b.disabled) { b.hidden = false; g.hidden = true; b.setAttribute('aria-expanded', 'false'); }
});

if (!isStandalone()) isInstalled().then((yes) => { if (yes && state === 'idle') setState('installed'); });
