// Loaded before the app module so an early install prompt is never missed.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.aetherInstallPrompt = e;
  window.dispatchEvent(new Event('aether-install-ready'));
});
