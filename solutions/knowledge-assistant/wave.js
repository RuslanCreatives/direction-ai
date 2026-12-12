(() => {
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
