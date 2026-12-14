(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- темы ---------- */
const TH = {};
const rgb = v => v.split(',').map(Number);
function readTheme() {
  const cs = getComputedStyle(document.documentElement), g = n => cs.getPropertyValue(n).trim();
  TH.dot = rgb(g('--dot-rgb')); TH.dot2 = rgb(g('--dot2-rgb')); TH.hot = rgb(g('--hot-rgb'));
  TH.dotA = parseFloat(g('--dot-a')) || 1; TH.cl = rgb(g('--cl-rgb')); TH.text = g('--text-rgb');
  TH.cats = g('--cats').split('|').map(rgb);
  TH.pal = g('--pal').split('|').map(rgb); TH.tintK = parseFloat(g('--tint-k')) || 0;
}
/* ---------- общий градиент: медленно переливается по всей ширине, частицы окрашиваются им ---------- */
function palAt(x, y, W, H, t) {
  let u = x / W * .8 + y / H * .3 + t * .035 + Math.sin(y / H * 3 + t * .3) * .08;
  u -= Math.floor(u);
  const P = TH.pal, p = u * P.length, i = Math.floor(p), f = p - i, s = f * f * (3 - 2 * f);
  const A = P[i], B = P[(i + 1) % P.length];
  return [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, A[2] + (B[2] - A[2]) * s];
}
function dotColor(x, y, W, H, t, depth, lift) {
  // у курсора цвет «проворачивается» по палитре — частицы под мышью меняют оттенок
  const p = palAt(x + lift * W * .45, y, W, H, t), b = TH.dot, k = Math.min(1, TH.tintK * (.15 + depth * .85) + lift * .5);
  return Math.round(b[0] + (p[0] - b[0]) * k) + ',' + Math.round(b[1] + (p[1] - b[1]) * k) + ',' + Math.round(b[2] + (p[2] - b[2]) * k);
}
readTheme();
document.querySelectorAll('[data-soon]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
/* ---------- кейсы: слайдер ---------- */
(function () {
  const track = document.getElementById('casesTrack');
  if (!track) return;
  const cards = [...track.querySelectorAll('.case')];
  const dotsBox = document.getElementById('casesDots'), cur = document.getElementById('casesCur');
  const prev = document.getElementById('casesPrev'), next = document.getElementById('casesNext');
  const pad = n => String(n).padStart(2, '0');
  let active = 0;
  const dots = cards.map((c, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', 'Кейс ' + (i + 1));
    b.onclick = () => go(i);
    dotsBox.appendChild(b); return b;
  });
  const snapLeft = i => cards[i].offsetLeft - cards[0].offsetLeft;
  function go(i) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    track.scrollTo({ left: snapLeft(i), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function update() {
    const x = track.scrollLeft, max = track.scrollWidth - track.clientWidth;
    let best = 0, d = Infinity;
    cards.forEach((c, i) => { const dd = Math.abs(snapLeft(i) - x); if (dd < d) { d = dd; best = i; } });
    if (x >= max - 4) best = cards.length - 1;
    active = best;
    cards.forEach((c, i) => c.classList.toggle('on', i === best));
    dots.forEach((b, i) => b.setAttribute('aria-current', i === best));
    cur.textContent = pad(best + 1);
    prev.disabled = x <= 4; next.disabled = x >= max - 4;
  }
  prev.onclick = () => go(active - 1);
  next.onclick = () => go(active + 1);
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
  });
  let raf = 0;
  track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update);

  // перетаскивание мышью
  let down = null, moved = false;
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('a,button')) return;
    down = { x: e.clientX, left: track.scrollLeft, i: active }; moved = false;
  });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add('drag'); }
    if (moved) track.scrollLeft = down.left - dx;
  });
  addEventListener('pointerup', e => {
    if (!down) return;
    const dx = e.clientX - down.x, start = down.i; down = null;
    if (!moved) return;
    track.classList.remove('drag');
    go(Math.abs(dx) > 60 ? start + (dx < 0 ? 1 : -1) : start);
  });
  update();
})();


const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.12, rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ---------- spotlight ---------- */
document.querySelectorAll('.card.spot, .sol .item').forEach(el => {
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* ---------- visibility helper ---------- */
function whenVisible(el, cb) {
  const o = new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), {threshold:0});
  o.observe(el);
}

/* ---------- dot field: живое полотно частиц ---------- */
let particleClickCount = 0;

// Общая волна частиц на первом экране и у формы.
const waveSpeed = .72;
function waveColumn(u, t) {
  const bend = Math.sin(6 * u - t);
  return {
    crest: .36 + .23 * bend + .09 * Math.cos(12 * u + t),
    trough: .64 + .19 * Math.cos(7 * u + t * .8)
  };
}
function waveDensity(crest, trough, v, warp) {
  const a = (v - crest + warp) * 11;
  const b = (v - trough - warp) * 16;
  return 1 / (1 + a*a) + .75 / (1 + b*b);
}

// Slight tilt, uneven lobes and a rounded tip. The shape fades back to a circle.
function heartScale(x, y, tilt) {
  const down = y * Math.cos(tilt) - x * Math.sin(tilt);
  const square = down * down;
  const pole = square * square * square * square;
  return 1 - .16 * down + (down < 0 ? -.53 : .27) * pole
    + .06 * x * down + .035 * x * (4 * square - 1);
}

document.querySelectorAll('#heroNet, #ctaNet').forEach(canvas => {
  const section = canvas.parentElement;
  const contact = canvas.id === 'ctaNet';
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ripples = [];
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, strength: 0, active: false };
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let width, height, visible = false, frame = 0, last = 0, time = 0;

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = document.documentElement.dataset.theme === 'light' ? '#242331' : '#fff';
    const mobile = width < 760;
    const step = mobile ? 7 : 8;
    const radius = mobile ? 115 : 225;
    const t = time * waveSpeed;
    for (let col = 0, x = step / 2; x < width; col++, x += step) {
      const u = x / width;
      // Two drifting curves with a broad, softer field between them.
      const {crest, trough} = waveColumn(u, t);
      // Keep the strongest part of the wave visible beside the contact form.
      const emphasis = contact ? Math.min(1, (u - .23) ** 2 * 13) : Math.min(1, u ** 2 * 1.65);
      const weight = mobile ? .39 + .36 * (2 * u - 1) ** 2 : .32 + .68 * emphasis;
      for (let row = 0, y = step / 2; y < height; row++, y += step) {
        const v = y / height;
        const warp = .07 * Math.sin(9 * v + 5 * u + t);
        const density = waveDensity(crest, trough, v, warp);
        const dx = x - pointer.x, dy = y - pointer.y;
        const near = pointer.strength * Math.max(0, 1 - (dx*dx + dy*dy) / (radius*radius)) ** 3;
        // Push dots outward and reveal sparse areas along the moving ring.
        let shiftX = 0, shiftY = 0, lift = 0;
        for (const wave of ripples) {
          const rx = x - wave.x, ry = y - wave.y;
          const distance = Math.sqrt(rx * rx + ry * ry);
          let front = wave.radius;
          if (wave.heart && distance > 0) {
            const scale = heartScale(rx / distance, ry / distance, wave.tilt);
            front *= 1 + (scale - 1) * (1 - (wave.radius / wave.range) ** 2);
          }
          const offset = (distance - front) / 32;
          if (Math.abs(offset) > 2.5) continue;
          const strength = Math.exp(-offset * offset) * (1 - wave.radius / wave.range);
          const push = 22 * strength / Math.max(distance, 1);
          shiftX += rx * push;
          shiftY += ry * push;
          lift = Math.max(lift, strength);
        }
        const threshold = (bayer[(row % 4) * 4 + col % 4] + .5) / 16;
        const amount = Math.min(1, (density + near * .6 + lift * .9 - threshold) * 5 + .5);
        if (amount <= 0) continue;
        const fade = Math.min(1, v * 9, (1 - v) * 5);
        const alpha = weight * (.25 + .31 * Math.min(1.25, density)) + near * .36 + lift * .36;
        ctx.globalAlpha = fade * amount * Math.min(1, alpha);
        ctx.beginPath();
        const drift = Math.sin(8 * u + 5 * v - 2 * t);
        ctx.arc(x + dx * near * .36 + 5 * drift + shiftX, y + dy * near * .36 + 100 * warp * drift + shiftY,
                1.2 + 1.05 * Math.min(1, density) + near + lift * .8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / 64) return;
    const dt = Math.min(now - last, 80);
    last = now;
    time += dt / 1000;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const wave = ripples[i];
      wave.radius += dt * .54;
      if (wave.radius >= wave.range) ripples.splice(i, 1);
    }
    const follow = 1 - Math.exp(-dt / 85);
    pointer.x += (pointer.tx - pointer.x) * follow;
    pointer.y += (pointer.ty - pointer.y) * follow;
    pointer.strength += (Number(pointer.active) - pointer.strength) * (1 - Math.exp(-dt / 160));
    draw();
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !motion.matches) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else {
      ripples.length = 0;
      pointer.strength = 0;
      pointer.active = false;
      if (visible) draw();
    }
  }

  section.addEventListener('click', e => {
    if (motion.matches || e.target.closest('a, button, form')) return;
    const rect = canvas.getBoundingClientRect();
    if (ripples.length >= 4) ripples.shift();
    ripples.push({
      x: e.clientX - rect.left, y: e.clientY - rect.top,
      radius: 0, range: Math.min(900, rect.width * 1.3),
      heart: ++particleClickCount % 3 === 0,
      tilt: (Math.random() - .5) * .32
    });
  });
  section.addEventListener('pointermove', e => {
    if (motion.matches || e.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    pointer.tx = e.clientX - rect.left;
    pointer.ty = e.clientY - rect.top;
    if (pointer.strength < .01) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }
    pointer.active = true;
  });
  section.addEventListener('pointerleave', () => { pointer.active = false; });
  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  }).observe(canvas);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  whenVisible(canvas, on => { visible = on; sync(); });
});

/* ---------- свечение тянется за курсором: два пятна с разной инерцией, цвета смешиваются ---------- */
(function glowFollow() {
  if (reduce || !matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll('.hero, .cta').forEach(sec => {
    const gs = [...sec.querySelectorAll(':scope > .glow')];
    const st = gs.map((g, i) => ({g, x: 0, y: 0, tx: 0, ty: 0, k: i ? .045 : .02, amp: i ? .55 : .28}));
    let running = false, on = false;
    sec.addEventListener('pointermove', e => {
      const r = sec.getBoundingClientRect();
      st.forEach(s => {
        const gr = s.g.getBoundingClientRect(), cx = gr.left + gr.width / 2 - s.x, cy = gr.top + gr.height / 2 - s.y;
        s.tx = (e.clientX - cx) * s.amp; s.ty = (e.clientY - cy) * s.amp;
      });
      on = true;
    }, {passive: true});
    sec.addEventListener('pointerleave', () => { on = false; st.forEach(s => { s.tx = 0; s.ty = 0; }); });
    function frame() {
      if (!running) return;
      st.forEach(s => {
        s.x += (s.tx - s.x) * s.k; s.y += (s.ty - s.y) * s.k;
        s.g.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`;
      });
      requestAnimationFrame(frame);
    }
    whenVisible(sec, v => { if (v && !running) { running = true; requestAnimationFrame(frame); } else if (!v) running = false; });
  });
})();

/* ---------- фигуры из частиц в карточках ---------- */
(function dotShapes() {
  // фигуры рисуются в квадрате 100×100; толщина линий задаёт «тело» фигуры
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const line = (c, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); };
  const SHAPES = {
    analysis(c) {
      c.beginPath(); c.arc(42, 42, 32, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 13;
      line(c, 65, 65, 89, 89);
      c.lineWidth = 7;
      line(c, 29, 51, 29, 45);
      line(c, 42, 51, 42, 37);
      line(c, 55, 51, 55, 30);
    },
    design(c) {
      c.lineWidth = 9;
      line(c, 50, 33, 50, 66);
      line(c, 17, 66, 17, 50, 83, 50, 83, 66);
      rr(c, 30, 8, 40, 26, 6); c.fill();
      for (const x of [17, 50, 83]) { rr(c, x - 13, 66, 26, 26, 5); c.fill(); }
    },
    deployment(c) {
      c.stroke(new Path2D('M30 74H25A19 19 0 0 1 23 36A27 27 0 0 1 76 34A20 20 0 0 1 75 74H70'));
      line(c, 50, 90, 50, 44);
      line(c, 34, 60, 50, 44, 66, 60);
    },
    savings(c) {
      c.beginPath(); c.arc(50, 50, 42, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 8;
      line(c, 42, 75, 42, 25, 55, 25);
      c.beginPath(); c.arc(55, 38, 13, -Math.PI / 2, Math.PI / 2); c.stroke();
      line(c, 31, 51, 55, 51); line(c, 31, 63, 58, 63);
    },
    controls(c) {
      for (const [x, y] of [[35, 20], [68, 50], [42, 80]]) {
        line(c, 9, y, x - 10, y); line(c, x + 10, y, 91, y);
        dot(c, x, y, 13);
      }
    },
    shield(c) {
      c.beginPath(); c.moveTo(50, 7); c.quadraticCurveTo(68, 18, 87, 21);
      c.bezierCurveTo(87, 60, 82, 75, 50, 93);
      c.bezierCurveTo(18, 75, 13, 60, 13, 21);
      c.quadraticCurveTo(32, 18, 50, 7); c.stroke();
      line(c, 32, 47, 45, 60, 68, 36);
    },
    choice(c) {
      line(c, 50, 90, 50, 54, 15, 19);
      line(c, 50, 54, 85, 19);
      line(c, 13, 43, 13, 17, 39, 17);
      line(c, 61, 17, 87, 17, 87, 43);
    },
    agents(c) {            // робот
      rr(c, 20, 32, 60, 46, 12); c.stroke();
      dot(c, 39, 52, 6); dot(c, 61, 52, 6);
      line(c, 40, 66, 60, 66);
      line(c, 50, 32, 50, 18); dot(c, 50, 13, 6);
      line(c, 20, 55, 10, 55); line(c, 80, 55, 90, 55);
    },
    kb(c) {                // раскрытая книга
      c.beginPath(); c.moveTo(50, 30); c.quadraticCurveTo(32, 18, 10, 24); c.lineTo(10, 78); c.quadraticCurveTo(32, 72, 50, 84);
      c.quadraticCurveTo(68, 72, 90, 78); c.lineTo(90, 24); c.quadraticCurveTo(68, 18, 50, 30); c.closePath(); c.stroke();
      line(c, 50, 30, 50, 84);
      c.lineWidth = 4; line(c, 20, 38, 40, 40); line(c, 20, 50, 40, 52); line(c, 20, 62, 36, 64);
      line(c, 60, 40, 80, 38); line(c, 60, 52, 80, 50); line(c, 60, 64, 76, 62);
    },
    tickets(c) {           // диалог
      rr(c, 8, 16, 62, 44, 12); c.stroke();
      c.beginPath(); c.moveTo(22, 60); c.lineTo(16, 76); c.lineTo(36, 60); c.stroke();
      c.lineWidth = 5; line(c, 20, 32, 58, 32); line(c, 20, 44, 46, 44);
      c.lineWidth = 8; rr(c, 52, 52, 40, 30, 10); c.stroke();
      dot(c, 64, 67, 3.5); dot(c, 72, 67, 3.5); dot(c, 80, 67, 3.5);
    },
    reports(c) {           // столбцы и линия тренда
      c.fillRect(12, 58, 13, 26); c.fillRect(32, 44, 13, 40); c.fillRect(52, 52, 13, 32); c.fillRect(72, 28, 13, 56);
      line(c, 6, 88, 94, 88);
      c.lineWidth = 5; line(c, 14, 40, 36, 26, 56, 34, 84, 12);
    },
    saas(c) {              // окно приложения с консолью
      rr(c, 8, 16, 84, 66, 9); c.stroke();
      line(c, 8, 31, 92, 31);
      dot(c, 18, 24, 3); dot(c, 27, 24, 3); dot(c, 36, 24, 3);
      line(c, 22, 46, 32, 55, 22, 64); line(c, 40, 64, 58, 64);
    },
    catalog(c) {           // слои
      const r = y => { c.beginPath(); c.moveTo(50, y); c.lineTo(90, y + 16); c.lineTo(50, y + 32); c.lineTo(10, y + 16); c.closePath(); };
      r(10); c.fill();
      c.beginPath(); c.moveTo(10, 46); c.lineTo(50, 62); c.lineTo(90, 46); c.stroke();
      c.beginPath(); c.moveTo(10, 64); c.lineTo(50, 80); c.lineTo(90, 64); c.stroke();
    }
  };

  function shapeField(canvas) {
    const ctx = canvas.getContext('2d'), card = canvas.closest('.item, .pr') || canvas.parentElement;
    const grid = canvas.closest('.sol, .cooperation-list') || card;
    const stages = canvas.closest('#process')?.querySelector('.project-flow');
    let shape = SHAPES[canvas.dataset.shape];
    const compact = card.matches('.pr');
    const opacity = compact ? .96 : TH.dotA;
    let w, h, dots = [], running = false, gx = 0, gy = 0, GW = 1, GH = 1, born = false, scale = 1;
    const m = {x:-1e4, y:-1e4, tx:-1e4, ty:-1e4, on:0, want:0};

    function build() {
      const dpr = Math.min(devicePixelRatio || 1, 2), r = canvas.getBoundingClientRect(), g = grid.getBoundingClientRect();
      w = r.width; h = r.height; if (!w || !h) return;
      gx = r.left - g.left; gy = r.top - g.top; GW = g.width; GH = g.height;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mk = () => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
      const sharp = mk(), sc = sharp.getContext('2d');
      const s = Math.min(w, h) / (stages ? 112 : 100);
      sc.translate((w - 100 * s) / 2, (h - 100 * s) / 2); sc.scale(s, s);
      sc.strokeStyle = sc.fillStyle = '#000'; sc.lineWidth = 10; sc.lineCap = sc.lineJoin = 'round';
      shape(sc);
      // размытая копия — «тело» фигуры: в середине линий частицы крупнее, к краю мельче
      const soft = mk(), so = soft.getContext('2d');
      so.filter = 'blur(' + (3.5 * s) + 'px)'; so.drawImage(sharp, 0, 0);
      const A = sc.getImageData(0, 0, sharp.width, sharp.height).data, B = so.getImageData(0, 0, soft.width, soft.height).data;
      scale = stages ? Math.max(.75, h / 250) : compact ? Math.max(.44, h / 132) : 1;
      const gap = 4.6 * scale;
      dots = [];
      for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) {
        const k = (Math.round(y) * sharp.width + Math.round(x)) * 4 + 3;
        const a = A[k] / 255, b = B[k] / 255;
        if (a < .5 && b < .45) continue;
        if (stages) {
          const depth = Math.min(1, a * .4 + b * .75);
          const color = dotColor(x, y, w, h, 0, depth, 0);
          dots.push({x, y, radius: (.5 + depth * 1.25) * scale,
            color: `rgba(${color},${(.22 + depth * .78) * opacity})`,
            phase: Math.random() * Math.PI * 2});
          continue;
        }
        const bx = x + (Math.random() - .5) * .6, by = y + (Math.random() - .5) * .6;
        // до первого показа частицы разбросаны и потом собираются в фигуру
        const sx = born ? 0 : (Math.random() - .5) * w * .9, sy = born ? 0 : (Math.random() - .5) * h * 1.2;
        dots.push({bx, by, v: Math.min(1, a * .4 + b * .75), ox: sx, oy: sy, vx: 0, vy: 0, seed: Math.random() * 6.28});
      }
    }

    if (stages) {
      const icons = {analysis: 'analysis', design: 'design', development: 'saas', deployment: 'deployment', results: 'reports'};
      const motion = matchMedia('(prefers-reduced-motion: reduce)');
      let active, raf, visible = false, hover = false, strength = 0, last = 0;
      let start = -Infinity, from = [], current = [];

      function render(now) {
        const elapsed = motion.matches ? Infinity : now - start;
        const moving = elapsed < 640;
        const step = Math.min(1, (now - last) / 220);
        last = now;
        strength = motion.matches ? 0 : Math.max(0, Math.min(1, strength + (hover ? step : -step)));
        const t = now / 1000;
        ctx.clearRect(0, 0, w, h);
        const count = moving ? Math.max(from.length, dots.length) : dots.length;
        current.length = count;
        for (let i = 0; i < count; i++) {
          const point = dots[i % dots.length];
          let {x, y, radius, phase, color} = point;
          // У собранной фигуры меняется только радиус. Даже крупные точки не сливаются.
          if (strength) {
            const wave = Math.sin(13 * x / w + 6 * y / h - 3 * t + 1.5 * Math.sin(9 * y / h + t));
            const sparkle = Math.sin(phase + t * (4 + Math.cos(phase) * 2));
            radius *= 1 + strength * (-.13 + .25 * wave + .16 * sparkle);
          }
          if (moving) {
            const origin = from[i % from.length];
            const k = Math.max(0, Math.min(1, (elapsed - i * 73 % 160) / 480));
            const f = k * k * (3 - 2 * k);
            const arc = 4 * f * (1 - f) * h * .14;
            x = origin.x + (x - origin.x) * f + arc * Math.cos(phase);
            y = origin.y + (y - origin.y) * f + arc * Math.sin(phase);
            radius = (i < from.length ? origin.radius : 0) * (1 - f) + (i < dots.length ? radius : 0) * f;
            if (f < .5) color = origin.color;
          }
          const pos = current[i] ??= {};
          pos.x = x; pos.y = y; pos.radius = radius; pos.color = color;
          ctx.fillStyle = color;
          dot(ctx, x, y, radius);
        }
        if (!moving) from = [];
        if (visible && !document.hidden && !motion.matches && (moving || hover || strength > 0)) {
          raf = requestAnimationFrame(render);
        }
      }

      function refresh() {
        cancelAnimationFrame(raf);
        render(performance.now());
      }
      function highlight(on) {
        hover = on;
        last = performance.now();
        refresh();
      }
      function select(stage) {
        if (stage !== active) {
          active?.classList.remove('active');
          active = stage;
          active.classList.add('active');
          shape = SHAPES[icons[stage.dataset.stage]];
          // При быстром наведении берём позиции текущего кадра.
          from = current;
          current = [];
          start = from.length ? performance.now() : -Infinity;
          build();
        }
        highlight(true);
      }
      for (const stage of stages.children) {
        stage.tabIndex = 0;
        stage.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') select(stage); });
        stage.addEventListener('focus', () => select(stage));
        stage.addEventListener('click', () => select(stage));
      }
      stages.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') highlight(false); });
      stages.addEventListener('focusout', e => { if (!stages.contains(e.relatedTarget)) highlight(false); });
      canvas.addEventListener('pointerenter', () => highlight(true));
      canvas.addEventListener('pointerleave', () => highlight(false));
      select(stages.firstElementChild);
      highlight(false);
      new ResizeObserver(() => {
        if (canvas.clientWidth === Math.round(w) && canvas.clientHeight === Math.round(h)) return;
        start = -Infinity;
        build();
        refresh();
      }).observe(canvas);
      motion.addEventListener('change', refresh);
      document.addEventListener('visibilitychange', refresh);
      whenVisible(canvas, on => { visible = on; refresh(); });
      return;
    }

    function frame(now) {
      if (!running) return;
      const t = now / 1000;
      m.x += (m.tx - m.x) * .16; m.y += (m.ty - m.y) * .16; m.on += (m.want - m.on) * .06;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        // то же «дыхание», что у полотна на главном экране, только мельче
        const n = (Math.sin(d.bx * .05 + t * 1.1) + Math.sin(d.by * .06 - t * .8 + d.seed * .3) + Math.sin((d.bx + d.by) * .03 + t * .6)) / 3;
        let tx = Math.cos(n * 3 + d.seed) * .6, ty = n * 1.5, lift = 0;
        if (m.on > .01) {
          const dx = d.bx - m.x, dy = d.by - m.y, d2 = dx * dx + dy * dy;
          if (d2 < 9000) {
            const dd = Math.sqrt(d2) || 1, f = Math.exp(-d2 / 1400) * m.on;
            tx += dx / dd * f * 22 - dy / dd * f * 6; ty += dy / dd * f * 22 + dx / dd * f * 6; lift = f;
          }
        }
        d.vx += (tx - d.ox) * .06; d.vy += (ty - d.oy) * .06; d.vx *= .85; d.vy *= .85;
        d.ox += d.vx; d.oy += d.vy;
        const z = (n + 1) / 2, depth = Math.min(1, d.v * .75 + z * .35 + lift * .8);
        const rad = (.5 + depth * 1.25) * scale, a = (.22 + depth * .78) * opacity;
        const c = dotColor(gx + d.bx, gy + d.by, GW, GH, t, depth, lift);
        ctx.fillStyle = `rgba(${c},${Math.min(1, a)})`;
        const x = d.bx + d.ox * scale, y = d.by + d.oy * scale;
        if (rad < 1.05) ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        else { ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.283); ctx.fill(); }
      }
      requestAnimationFrame(frame);
    }
    const setMouse = e => { const r = canvas.getBoundingClientRect(); m.tx = e.clientX - r.left; m.ty = e.clientY - r.top; if (m.x < -5000) { m.x = m.tx; m.y = m.ty; } m.want = 1; };
    card.addEventListener('pointermove', setMouse, {passive: true});
    card.addEventListener('pointerleave', () => { m.want = 0; });
    if (reduce) born = true;
    build();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { born = true; build(); if (reduce) drawStill(); }, 150); });
    function drawStill() { running = true; frame(0); running = false; }
    if (reduce) { drawStill(); return; }
    whenVisible(canvas, v => { if (v && !running) { born = true; running = true; requestAnimationFrame(frame); } else if (!v) running = false; });
  }
  document.querySelectorAll('canvas.shape-dots').forEach(canvas => {
    if (!canvas.closest('[hidden]')) shapeField(canvas);
  });
})();

/* ---------- cluster: chaos -> structure ---------- */
(function cluster() {
  const c = document.getElementById('cluster'), ctx = c.getContext('2d');
  const cats = [
    {name:'Обувь'}, {name:'Одежда'}, {name:'Электроника'}, {name:'Дом и сад'}
  ];
  const ph1 = document.getElementById('ph1'), ph2 = document.getElementById('ph2');
  let w, h, dots = [], centers = [], running = false, t0 = performance.now();
  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, 2), r = c.getBoundingClientRect();
    w = r.width; h = r.height; c.width = w*dpr; c.height = h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    const cols = w > 520 ? 4 : 2, rows = cols === 4 ? 1 : 2;
    centers = cats.map((_, i) => ({x: w * ((i % cols) + .5) / cols, y: h * (Math.floor(i / cols) + .5) / rows + (cols===4?10:0)}));
    const rad = Math.min(w / cols, h / rows) * .32;
    const n = Math.min(220, Math.floor(w * h / 1300));
    dots = Array.from({length:n}, (_, i) => {
      const k = i % 4, ang = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * rad;
      return {k, hx:Math.random()*w, hy:Math.random()*h, ph:Math.random()*6.28, sp:.4+Math.random()*.6,
        tx:centers[k].x + Math.cos(ang)*rr, ty:centers[k].y + Math.sin(ang)*rr, r:1.3+Math.random()*1.4};
    });
  }
  const ease = x => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3) / 2;
  const clamp = x => Math.max(0, Math.min(1, x));
  function frame(now) {
    if (!running) return;
    const T = 8, t = ((now - t0) / 1000) % T, time = now / 1000;
    let p = t < 2.2 ? 0 : t < 4.4 ? ease(clamp((t - 2.2) / 2.2)) : t < 6.8 ? 1 : 1 - ease(clamp((t - 6.8) / 1.2));
    ph1.classList.toggle('on', p < .5); ph2.classList.toggle('on', p >= .5);
    ctx.clearRect(0,0,w,h);
    const pos = dots.map(d => {
      const cx = d.hx + Math.sin(time*d.sp + d.ph) * 18, cy = d.hy + Math.cos(time*d.sp*.8 + d.ph) * 14;
      const jx = Math.sin(time*1.3 + d.ph) * 1.5 * p;
      return {x: cx + (d.tx - cx) * p + jx, y: cy + (d.ty - cy) * p};
    });
    // links within clusters
    if (p > .05) {
      ctx.lineWidth = .6;
      for (let i = 0; i < dots.length; i++) for (let j = i+1; j < dots.length; j++) {
        if (dots[i].k !== dots[j].k) continue;
        const dx = pos[i].x - pos[j].x, dy = pos[i].y - pos[j].y, d2 = dx*dx + dy*dy;
        if (d2 < 900) { const col = TH.cats[dots[i].k]; ctx.strokeStyle = `rgba(${col},${(1 - d2/900) * .45 * p})`; ctx.beginPath(); ctx.moveTo(pos[i].x,pos[i].y); ctx.lineTo(pos[j].x,pos[j].y); ctx.stroke(); }
      }
    }
    dots.forEach((d, i) => {
      const col = TH.cats[d.k], g = TH.cl;
      const rgb = g.map((v, j) => Math.round(v + (col[j] - v) * p));
      ctx.fillStyle = `rgba(${rgb},${.55 + .4*p})`;
      ctx.beginPath(); ctx.arc(pos[i].x, pos[i].y, d.r, 0, 7); ctx.fill();
    });
    if (p > .01) {
      ctx.font = '500 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      centers.forEach((cn, i) => {
        const rad = Math.min(w / (w > 520 ? 4 : 2), h) * .32;
        ctx.fillStyle = `rgba(${TH.text},${p})`;
        ctx.fillText(cats[i].name, cn.x, cn.y + rad + 22);
        ctx.strokeStyle = `rgba(${TH.cats[i]},${.35*p})`; ctx.setLineDash([3,4]);
        ctx.beginPath(); ctx.arc(cn.x, cn.y, rad + 8, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      });
    }
    requestAnimationFrame(frame);
  }
  layout(); addEventListener('resize', layout);
  whenVisible(c, v => { if (v && !running) { running = true; requestAnimationFrame(frame); } else if (!v) running = false; });
})();

/* ---------- labeling demo ---------- */
(function demo() {
  const items = [
    {raw:'Кроссовки муж NIKE Air Zoom черн. р.42 сетка', conf:.97, attrs:[['Категория','Обувь / Кроссовки'],['Бренд','Nike'],['Пол','Мужской'],['Цвет','Чёрный'],['Размер','42'],['Материал','Текстиль']]},
    {raw:'Платье миди жен. зел. хлопок 100% р-р 46', conf:.95, attrs:[['Категория','Одежда / Платья'],['Пол','Женский'],['Длина','Миди'],['Цвет','Зелёный'],['Материал','Хлопок'],['Размер','46 (RU)']]},
    {raw:'Смартфон 6,1" 128гб синий 2SIM 5G', conf:.98, attrs:[['Категория','Электроника / Смартфоны'],['Диагональ','6.1″'],['Память','128 ГБ'],['Цвет','Синий'],['SIM','2'],['Сеть','5G']]},
  ];
  const raw = document.getElementById('raw'), chips = document.getElementById('chips'),
        bar = document.getElementById('confBar'), val = document.getElementById('confVal'),
        st = document.getElementById('demoStatus'), cnt = document.getElementById('demoCount');
  let started = false;
  async function run() {
    let i = 0;
    for (;;) {
      const it = items[i % items.length];
      cnt.textContent = `${i % items.length + 1} / ${items.length}`;
      chips.innerHTML = ''; bar.style.width = '0'; val.textContent = '—'; st.textContent = 'Чтение';
      raw.innerHTML = '<span></span><span class="caret"></span>';
      const s = raw.firstChild;
      for (const ch of it.raw) { s.textContent += ch; await sleep(reduce ? 0 : 26); }
      await sleep(350); st.textContent = 'Извлечение атрибутов';
      for (const [k, v] of it.attrs) {
        const el = document.createElement('div');
        el.className = 'chip'; el.innerHTML = `<span class="k">${k}</span><span class="v">${v}</span>`;
        chips.appendChild(el);
        requestAnimationFrame(() => el.classList.add('in', 'fresh'));
        setTimeout(() => el.classList.remove('fresh'), 700);
        await sleep(240);
      }
      st.textContent = 'Готово';
      bar.style.width = (it.conf * 100) + '%'; val.textContent = it.conf.toFixed(2);
      await sleep(3200);
      i++;
    }
  }
  whenVisible(document.querySelector('.console'), v => { if (v && !started) { started = true; run(); } });
})();

/* ---------- search compare ---------- */
(function search() {
  const q = document.getElementById('q'), box = document.querySelector('.search');
  const bad = box.querySelectorAll('[data-g="1"]'), good = box.querySelectorAll('[data-g="2"]');
  const cb = document.getElementById('cntBad'), cg = document.getElementById('cntGood');
  const text = 'зелёное платье из хлопка';
  let started = false;
  async function run() {
    for (;;) {
      q.textContent = ''; cb.textContent = '—'; cg.textContent = '—';
      [...bad, ...good].forEach(e => e.classList.remove('in'));
      await sleep(500);
      for (const ch of text) { q.textContent += ch; await sleep(reduce ? 0 : 55); }
      await sleep(450);
      cb.textContent = '1 товар'; bad.forEach((e, i) => setTimeout(() => e.classList.add('in'), i * 150));
      await sleep(500);
      cg.textContent = '37 товаров'; good.forEach((e, i) => setTimeout(() => e.classList.add('in'), i * 170));
      await sleep(6000);
    }
  }
  whenVisible(box, v => { if (v && !started) { started = true; run(); } });
})();

})();
