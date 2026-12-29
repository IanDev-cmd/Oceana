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
let installed = false;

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

export const canInstall = () => !installed && !isStandalone();

export function markup(label) {
  if (!canInstall()) return '';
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

function finished() {
  installed = true;
  window.aetherInstallPrompt = null;
  document.getElementById('inst')?.remove();
  const g = document.getElementById('instg');
  if (!g) return;
  if (document.getElementById('open')) { g.textContent = 'Installed. Open Aether & Soul from your Home Screen.'; g.hidden = false; }
  else g.remove();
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
      if (outcome === 'accepted') {
        if (!installed) showGuide('<p>Installing… The Aether &amp; Soul icon will appear on your Home Screen in a moment.</p>');
        return;
      }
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
  const b = document.getElementById('inst'), g = document.getElementById('instg');
  if (!b) return;
  wireCopy(g);
  b.onclick = () => { sound?.(); install(onReveal); };
}

window.addEventListener('appinstalled', finished);
window.addEventListener('aether-install-ready', () => {
  const b = document.getElementById('inst'), g = document.getElementById('instg');
  if (b && g && !b.disabled) { b.hidden = false; g.hidden = true; b.setAttribute('aria-expanded', 'false'); }
});
