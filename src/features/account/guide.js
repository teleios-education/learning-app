export function mountGuide(narration) {
  const guide = document.querySelector('#guide');
  guide.addEventListener('close', narration.stop);
  document.querySelector('#grown').addEventListener('click', () => {
    narration.stop();
    if (narration.available) narration.updateVoicePicker();
    guide.showModal();
  });
  const install = document.querySelector('#install');
  let installPrompt;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    install.hidden = false;
  });
  install.addEventListener('click', async () => {
    if (!installPrompt) return;
    const result = await installPrompt.prompt().catch(() => null);
    installPrompt = null;
    install.hidden = true;
    if (result?.outcome === 'accepted') guide.close();
  });
}
