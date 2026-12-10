export function scrubTalosScene(
  root: HTMLElement,
  update: (progress: number) => void,
) {
  const stationary = matchMedia(
    '(max-height: 560px), (prefers-reduced-motion: reduce)',
  );
  const figure = root.querySelector('figure');
  if (!figure) return;
  const stage = figure;
  root.dataset.scrub = 'ready';

  let frame = 0;
  function paint() {
    frame = 0;
    const bounds = root.getBoundingClientRect();
    const travel = Math.max(1, bounds.height - stage.offsetHeight);
    const start = 90;
    let progress = Math.min(1, Math.max(0, (start - bounds.top) / travel));
    if (stationary.matches) progress = 0;
    update(progress);
  }

  function requestPaint() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  window.addEventListener('scroll', requestPaint, { passive: true });
  window.addEventListener('resize', requestPaint);
  window.addEventListener('pageshow', requestPaint);
  stationary.addEventListener('change', requestPaint);
  paint();
}
