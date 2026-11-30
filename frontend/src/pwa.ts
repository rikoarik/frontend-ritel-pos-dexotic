import { registerSW } from 'virtual:pwa-register';
import { commonCopy } from './copy';

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    if (document.visibilityState === 'hidden') {
      void updateSW(true);
      return;
    }
    showUpdatePrompt();
  },
  onRegisteredSW(swUrl, registration) {
    void registration?.update();
    void swUrl;
  },
  onRegisterError() {
    // Gagal registrasi service worker tidak mengubah perilaku aplikasi.
  },
});

function showUpdatePrompt() {
  const existing = document.querySelector('.rp-pwa-update');
  if (existing) return;

  const banner = document.createElement('div');
  banner.className = 'rp-pwa-update';
  banner.setAttribute('role', 'status');

  const text = document.createElement('span');
  text.textContent = commonCopy.pwa.updateAvailable;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'rp-pwa-update-button';
  button.textContent = commonCopy.pwa.reload;
  button.addEventListener('click', () => {
    void updateSW(true);
  });

  banner.append(text, button);
  document.body.append(banner);
  button.focus();
}
