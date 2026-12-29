// Local reminders. They fire only while the app is open.
const KEY = 'aetherReminders';
export const INTERVALS = [[30, 'Every 30 minutes'], [60, 'Every hour'], [180, 'Every 3 hours']];
const PROMPTS = [
  'Take a moment to tell your partner something you adore.',
  'Check in with your partner: how is their day going?',
  'A small kindness today goes a long way.',
  'Reflect on one thing you want to grow in this week.',
];

let state = { on: false, every: 60 };
try { state = { ...state, ...JSON.parse(localStorage[KEY] || '{}') }; } catch {}
let timer = null, n = 0;

const persist = () => { try { localStorage[KEY] = JSON.stringify(state); } catch {} };

export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isStandalone = () => navigator.standalone === true
  || ['standalone', 'minimal-ui'].some((m) => matchMedia(`(display-mode: ${m})`).matches)
  || document.referrer.startsWith('android-app://org.chromium.webapk');
export const launchedAsApp = () => isStandalone() || new URLSearchParams(location.search).get('source') === 'pwa';
export const supported = () => 'serviceWorker' in navigator && 'Notification' in window;
export const settings = () => ({ ...state, on: state.on && supported() && Notification.permission === 'granted' });

async function show(body) {
  const registration = await navigator.serviceWorker.ready;
  await registration.showNotification('Aether & Soul', { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'aether-reminder' });
}

function schedule() {
  clearInterval(timer);
  timer = null;
  if (!settings().on) return;
  timer = setInterval(() => {
    if (!settings().on) return schedule();
    show(PROMPTS[n++ % PROMPTS.length]).catch(() => {});
  }, state.every * 60_000);
}

// Call only from a tap handler.
export async function enable(every) {
  if (!supported()) return 'unsupported';
  const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  if (permission !== 'granted') return permission;
  await show('Reminders are on while Aether & Soul is open.');
  state = { on: true, every: Number(every) || 60 };
  persist();
  schedule();
  return 'granted';
}

export function setEvery(every) {
  state.every = Number(every) || 60;
  persist();
  schedule();
}

export async function disable() {
  state.on = false;
  persist();
  schedule();
  try {
    const registration = await navigator.serviceWorker.ready;
    for (const note of await registration.getNotifications()) note.close();
  } catch {}
}

export function start() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' }).then((reg) => { reg.update().catch(() => {}); schedule(); }).catch(() => {});
  }
}
