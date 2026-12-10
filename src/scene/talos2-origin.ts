const originCaptions = [
  'Talos 1: 16 neurons on a 1×1 tile with hardcoded, locked connections.',
  'Detour: almost built a conventional dense NPU before realizing it wasn’t neuromorphic.',
  '2×2 tile = 4× the silicon area → scaled from 16 to 64 neurons.',
  'Programmable ternary synapses (+1 / −1 / 0), INT16 membranes, and external SRAM.',
];

export function startTalos2Origin() {
  const match = document.querySelector<HTMLElement>('[data-talos2-origin]');
  if (!match) return;
  const root: HTMLElement = match;
  const steps = [...root.querySelectorAll<HTMLElement>('[data-origin-step]')];
  const panels = [...root.querySelectorAll<SVGGElement>('[data-origin-panel]')];
  const quads = [...root.querySelectorAll<SVGRectElement>('[data-tile-quad]')];
  const ternaryNodes = [
    ...root.querySelectorAll<SVGGElement>('[data-ternary-node]'),
  ];
  const stamp = root.querySelector<SVGGElement>('[data-detour-stamp]');
  const caption = root.querySelector<HTMLElement>('[data-origin-caption]');
  const telemetry = root.querySelector<HTMLElement>('[data-origin-telemetry]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let frame = 0;
  let active = -1;

  function draw() {
    frame = 0;
    const narrow = matchMedia('(max-width: 700px)').matches;
    const readingLine = narrow
      ? Math.min(innerHeight - 90, 380)
      : innerHeight * 0.48;

    let index = 0;
    steps.forEach((step, i) => {
      if (step.getBoundingClientRect().top <= readingLine) index = i;
    });

    const rect = steps[index].getBoundingClientRect();
    const progress = Math.max(
      0,
      Math.min(1, (readingLine - rect.top) / Math.max(1, rect.height)),
    );

    if (index !== active) {
      active = index;
      root.dataset.stage = String(index);
      if (caption) caption.textContent = originCaptions[index];
    }

    root.style.setProperty(
      '--scene-progress',
      String((index + progress) / steps.length),
    );
    const blend =
      reduced.matches || index === steps.length - 1
        ? 0
        : Math.max(0, (progress - 0.8) / 0.2);
    panels.forEach((panel) => {
      const scene = Number(panel.dataset.originPanel);
      const visible = scene === index || (scene === index + 1 && blend > 0);
      panel.style.display = visible ? '' : 'none';
      panel.style.opacity = String(scene === index ? 1 - blend : blend);
      panel.style.setProperty(
        '--scene-scale',
        String(
          reduced.matches
            ? 1
            : scene === index
              ? 1 + progress * 0.13
              : 0.94 + blend * 0.06,
        ),
      );
    });

    // Stage 1: stamp slams in as you scroll into the confession
    if (stamp) {
      const showStamp = index === 1 && (reduced.matches || progress > 0.22);
      stamp.style.opacity = showStamp ? '1' : '0.18';
    }

    // Stage 2: light up the 4 quadrants of the 2x2 tile sequentially
    if (index === 2) {
      const lit = reduced.matches
        ? 4
        : Math.min(4, Math.floor(progress * 4.5) + 1);
      quads.forEach((q, i) => q.classList.toggle('is-active', i < lit));
    }

    // Stage 3: cycle highlight across +1, -1, 0 social interaction cards
    if (index === 3) {
      const activeTernary = reduced.matches ? -1 : Math.floor(progress * 6) % 3;
      ternaryNodes.forEach((node) => {
        node.classList.toggle(
          'is-active',
          activeTernary === -1 ||
            Number(node.dataset.ternaryNode) === activeTernary,
        );
      });
    }

    if (telemetry) {
      if (index === 0) {
        telemetry.textContent =
          'Act 1/4 · Talos 1 · 16 fixed neurons · 1×1 tile';
      } else if (index === 1) {
        telemetry.textContent =
          'Act 2/4 · Accidental dense NPU detour · ~1 week lost';
      } else if (index === 2) {
        const n = reduced.matches
          ? 64
          : Math.min(64, (Math.floor(progress * 4) + 1) * 16);
        telemetry.textContent = `Act 3/4 · 2×2 tile · ${n} neurons (4× area)`;
      } else {
        telemetry.textContent =
          'Act 4/4 · 512 programmable ternary slots (+1 / −1 / 0)';
      }
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  reduced.addEventListener('change', schedule);
  draw();
}
