/**
 * "View on your wall" dialog (src/components/ViewOnWall.astro). On a phone it
 * loads model-viewer and shows the painting with an "Open camera" button; on
 * a computer it shows the QR code. A visit with ?ar=1 (from the QR code)
 * opens the dialog on arrival.
 */

const isPhone = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

let viewer: Promise<unknown> | null = null;
const loadViewer = () => (viewer ??= import('@google/model-viewer'));

interface ModelViewer extends HTMLElement {
  canActivateAR: boolean;
}

async function showModel(dialog: HTMLDialogElement) {
  const box = dialog.querySelector<HTMLElement>('[data-wall-model]');
  if (!box || box.querySelector('model-viewer')) return;
  await loadViewer();

  const mv = document.createElement('model-viewer') as ModelViewer;
  mv.setAttribute('src', dialog.dataset.model!);
  mv.setAttribute('alt', `${dialog.dataset.title} in 3D`);
  mv.setAttribute('ar', '');
  mv.setAttribute('ar-modes', 'webxr scene-viewer quick-look');
  mv.setAttribute('ar-placement', 'wall');
  mv.setAttribute('ar-scale', 'fixed');
  mv.setAttribute('camera-controls', '');
  mv.setAttribute('disable-zoom', '');
  mv.setAttribute('interaction-prompt', 'none');
  mv.setAttribute('shadow-intensity', '0.6');

  const button = document.createElement('button');
  button.type = 'button';
  button.slot = 'ar-button';
  button.className = 'btn btn-solid wall-ar-button';
  button.textContent = 'Open camera';
  button.dataset.umamiEvent = 'AR camera opened';
  // Hide model-viewer's loading bar; the model is small.
  const progress = document.createElement('div');
  progress.slot = 'progress-bar';
  mv.append(button, progress);

  const unsupported = dialog.querySelector<HTMLElement>('[data-wall-unsupported]');
  // model-viewer shows the slotted button only where AR works; its AR checks
  // finish a little after the model loads, so look again shortly after.
  const checkAR = () => {
    if (unsupported) unsupported.hidden = mv.canActivateAR;
  };
  mv.addEventListener('load', () => [0, 1000, 3000].forEach((ms) => setTimeout(checkAR, ms)));
  mv.addEventListener('ar-status', (e) => {
    if ((e as CustomEvent<{ status: string }>).detail.status === 'failed' && unsupported) unsupported.hidden = false;
  });
  box.append(mv);
}

function open(dialog: HTMLDialogElement) {
  const phone = isPhone();
  dialog.querySelector<HTMLElement>('[data-wall-phone]')!.hidden = !phone;
  dialog.querySelector<HTMLElement>('[data-wall-desktop]')!.hidden = phone;
  dialog.showModal();
  if (phone) showModel(dialog).catch((err) => console.error('[view-on-wall]', err));
}

document.addEventListener('astro:page-load', () => {
  const dialog = document.querySelector<HTMLDialogElement>('[data-wall-dialog]');
  if (!dialog) return;
  document.querySelector('[data-wall-open]')?.addEventListener('click', () => open(dialog));
  dialog.querySelector('[data-wall-close]')?.addEventListener('click', () => dialog.close());
  // A click on the backdrop (outside the panel) closes it.
  dialog.addEventListener('click', (e) => {
    const r = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
  });
  if (new URLSearchParams(location.search).get('ar') === '1' && isPhone()) open(dialog);
});
