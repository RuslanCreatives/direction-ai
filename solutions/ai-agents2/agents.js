(() => {
  const steps = [...document.querySelectorAll('.step-list button')];
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const count = document.getElementById('count');
  let current = 0;

  const toggle = document.getElementById('autoplay');
  const stage = document.querySelector('.scene-stage');
  const progress = document.querySelector('.progress-fill').animate(
    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    { duration: 8000, fill: 'both' }
  );
  let inView = false;
  let autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  function syncPlayback() {
    if (autoplay && inView && !document.hidden) progress.play();
    else progress.pause();
    stage.setAttribute('aria-live', autoplay ? 'off' : 'polite');
    toggle.setAttribute('aria-label', autoplay ? 'Приостановить показ' : 'Запустить показ');
    toggle.querySelector('path').setAttribute('d', autoplay ? 'M8 5v14M16 5v14' : 'M6 4l13 8-13 8Z');
  }

  toggle.addEventListener('click', () => {
    autoplay = !autoplay;
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncPlayback();
  }, { threshold: 0.3 }).observe(document.querySelector('.story-scene'));
  syncPlayback();

  function showStep(index) {
    progress.currentTime = 0;
    syncPlayback();
    current = index;
    steps.forEach((button, i) => {
      button.setAttribute('aria-pressed', i === index);
      document.getElementById(button.getAttribute('aria-controls')).hidden = i !== index;
    });
    prev.disabled = index === 0;
    count.textContent = (index + 1) + ' из ' + steps.length;
    next.textContent = index === steps.length - 1 ? 'Сначала ↺' : 'Дальше →';
  }

  steps.forEach((button, index) => button.addEventListener('click', () => showStep(index)));
  prev.addEventListener('click', () => showStep(current - 1));
  const advance = () => showStep((current + 1) % steps.length);
  next.addEventListener('click', advance);
  progress.onfinish = advance;

  // Волна из макета. Рисуем только при изменении размера иллюстрации.
  const canvas = document.querySelector('.order-flow canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function drawWave() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.scale(ratio, ratio);
    const color = ctx.createLinearGradient(0, 0, w, 0);
    color.addColorStop(0, '#b29ccf');
    color.addColorStop(0.35, '#d381b1');
    color.addColorStop(0.6, '#935880');
    color.addColorStop(1, '#b29ccf');
    ctx.fillStyle = color;
    const columns = Math.min(164, Math.round(w / 4));
    for (let j = 0; j < 44; j++) {
      const v = j / 43;
      const weight = Math.sin(v * Math.PI);
      const radius = (0.45 + 1.12 * weight ** 2) * Math.min(w / 730, 1.18);
      for (let i = 0; i <= columns; i++) {
        const u = i / columns;
        const y = h * (0.49 + 0.16 * Math.sin(7.3 * u - 1.9 + v * 1.95)
          + 0.18 * Math.sin(5.2 * u + 1.1) + 0.29 * (v - 0.5) + 0.05 * Math.cos(12 * u + v * 3));
        ctx.globalAlpha = Math.sin(u * Math.PI) ** 0.7 * (0.33 + 0.63 * weight ** 0.6);
        ctx.beginPath();
        ctx.arc(u * w, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  new ResizeObserver(drawWave).observe(canvas);
})();
