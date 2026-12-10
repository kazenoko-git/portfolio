const captions = [
  'The host writes a 16-bit input frame and step command over SPI Mode 0.',
  'A frozen 64-bit snapshot of last step’s spikes feeds recurrence evenly to every neuron.',
  'No on-chip cache: every neuron’s graph, parameters, and state travel over 4-wire QSPI from external SRAM.',
  'One pipelined LIF engine (Leak → Sum → Fire) visits neurons 0–63 one by one and writes each membrane back.',
  'After all 64 updates finish, the chip raises an interrupt and the host reads 8 bytes of spike bits.',
];

// Deterministic sample of "previous step" firing neurons for Stage 1 visual clarity
const prevSpikes = new Set([2, 7, 11, 18, 25, 29, 34, 41, 46, 52, 58, 61]);

export function startTalos2Story() {
  const match = document.querySelector<HTMLElement>('[data-talos2-story]');
  if (!match) return;
  const root: HTMLElement = match;
  const steps = [
    ...root.querySelectorAll<HTMLElement>('[data-architecture-step]'),
  ];
  const neurons = [...root.querySelectorAll<SVGGElement>('[data-neuron]')];
  const blocks = [...root.querySelectorAll<SVGGElement>('[data-block]')];
  const pipeStages = [...root.querySelectorAll<SVGGElement>('[data-pipe]')];
  const cursor = root.querySelector<SVGGElement>('[data-scan-cursor]');
  const inputSignal = root.querySelector<SVGPathElement>('[data-input-signal]');
  const outputSignal = root.querySelector<SVGPathElement>(
    '[data-output-signal]',
  );
  const feedback = root.querySelector<SVGGElement>('[data-recurrence]');
  const qspiBus = root.querySelector<SVGGElement>('[data-qspi-bus]');
  const noCache = root.querySelector<SVGGElement>('[data-no-cache]');
  const caption = root.querySelector<HTMLElement>('[data-diagram-caption]');
  const telemetry = root.querySelector<HTMLElement>('[data-diagram-telemetry]');
  const camera = root.querySelector<SVGSVGElement>('.architecture-desktop');
  const focusPoints = ['25% 15%', '58% 40%', '84% 45%', '52% 60%', '72% 85%'];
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
      blocks.forEach((block) =>
        block.classList.toggle(
          'is-active',
          Number(block.dataset.block) === index,
        ),
      );
      feedback?.classList.toggle('is-active', index === 1);
      qspiBus?.classList.toggle('is-active', index === 2 || index === 3);
      noCache?.classList.toggle('is-active', index === 2);
      if (caption) caption.textContent = captions[index];
    }

    root.style.setProperty(
      '--scene-progress',
      String((index + progress) / steps.length),
    );
    if (camera) {
      camera.style.transformOrigin = focusPoints[index];
      camera.style.scale = reduced.matches
        ? '1'
        : String(1 + Math.sin(progress * Math.PI) * 0.24);
    }

    const neuron = Math.min(63, Math.floor(progress * 64));
    const pipeStage = Math.floor(progress * 18) % 3;

    neurons.forEach((node) => {
      const id = Number(node.dataset.neuron);
      const isActive =
        (index === 1 && prevSpikes.has(id)) ||
        (index === 2 && id < 8) ||
        (index === 3 && id === neuron) ||
        (index === 4 && (id % 5 === 0 || id % 7 === 0));
      const isVisited = index === 3 && id < neuron;
      node.classList.toggle('is-active', isActive);
      node.classList.toggle('is-visited', isVisited);
    });

    pipeStages.forEach((stageEl) => {
      stageEl.classList.toggle(
        'is-active',
        index === 3 &&
          (reduced.matches || Number(stageEl.dataset.pipe) === pipeStage),
      );
    });

    if (cursor) {
      cursor.style.display = index !== 3 || reduced.matches ? 'none' : '';
      const col = neuron % 8;
      const row = Math.floor(neuron / 8);
      cursor.setAttribute('transform', `translate(${col * 24} ${row * 21})`);
    }

    if (inputSignal) {
      inputSignal.style.strokeDashoffset = String(
        reduced.matches ? 0 : 100 - progress * 100,
      );
      inputSignal.style.opacity = index === 0 ? '1' : '0';
    }

    if (outputSignal) {
      outputSignal.style.strokeDashoffset = String(
        reduced.matches ? 0 : 100 - progress * 100,
      );
      outputSignal.style.opacity = index === 4 ? '1' : '0';
    }

    if (telemetry) {
      if (index === 0) {
        telemetry.textContent = 'Stage 1/5 · SPI Mode 0 · 16-bit event frame';
      } else if (index === 1) {
        telemetry.textContent = 'Stage 2/5 · 64-bit frozen snapshot (t − 1)';
      } else if (index === 2) {
        telemetry.textContent =
          'Stage 3/5 · QSPI 4-bit bus · 1,152 B image · cache: OFF';
      } else if (index === 3) {
        const padded = String(neuron).padStart(2, '0');
        const cycles = Math.round(((neuron + 1) / 64) * 23296).toLocaleString();
        telemetry.textContent = `Stage 4/5 · neuron ${padded}/63 · ~${cycles} / 23,296 cycles`;
      } else {
        telemetry.textContent =
          'Stage 5/5 · IRQ ready · 8-byte spike vector readout';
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
