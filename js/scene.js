'use strict';
// 世界坐标与屏幕坐标分离。天体、轨道、点击区域和文字锚点共用同一相机。
window.createScene = function createScene(canvas, state) {
  const ctx = canvas.getContext('2d');

  let painted = '',
    ready = false;
  Planets.ready.then((ok) => {
    ready = ok;
  });

  const tau = Math.PI * 2;
  const { sin, cos, min, max, hypot } = Math;
  const clamp = (x, a, b) => max(a, min(b, x));
  let w, h, dpr, portrait, cx, cy, unit;
  let hits = [],
    hoverGlow = 0,
    seed = 25710;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const stars = Array.from({ length: 290 }, () => [random(), random(), random(), random() * tau]);
  const belt = Array.from({ length: 860 }, () => [
    random() * tau,
    0.492 + random() * 0.069,
    random(),
  ]);
  const camera = { x: 0, y: 0, z: 1 };

  function resize() {
    painted = '';
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    portrait = w <= h || (w <= 740 && h >= 510);
    dpr = min(window.devicePixelRatio || 1, 2, Math.sqrt(4500000 / (w * h)));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    cx = w * (portrait ? 0.5 : 0.607);
    cy = h * (portrait ? 0.425 : 0.497);
    unit = portrait ? min(w * 0.45, h * (h < 670 ? 0.218 : 0.254)) : min(w * 0.34, h * 0.657);
    constrain();
  }

  function constrain() {
    camera.x = clamp(camera.x, -unit * camera.z - w * 0.12, unit * camera.z + w * 0.12);
    camera.y = clamp(camera.y, -unit * camera.z * 0.74 - h * 0.12, unit * camera.z * 0.74 + h * 0.12);
  }
  function reset() {
    Object.assign(camera, { x: 0, y: 0, z: 1 });
  }
  function pan(dx, dy) {
    camera.x += dx;
    camera.y += dy;
    constrain();
  }
  function zoom(factor, x = cx, y = cy) {
    const next = clamp(camera.z * factor, 0.35, 8);
    camera.x = x - cx - ((x - cx - camera.x) * next) / camera.z;
    camera.y = y - cy - ((y - cy - camera.y) * next) / camera.z;
    camera.z = next;
    constrain();
  }

  function light(c, x, y, r, rgb, alpha) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')');
    g.addColorStop(0.42, 'rgba(' + rgb + ',' + alpha * 0.32 + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function ring(x, y, rx, ry, color, width = 1, start = 0, end = tau, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, start, end);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function sky(t, flash) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [u, v, size, phase] of stars) {
      const depth = 0.02 + size * 0.12;
      const x = u * w + cos(t * 0.07 + phase) * 7 + camera.x * depth;
      const y = v * h + sin(t * 0.06 + phase) * 5 + camera.y * depth;
      const alpha = (0.7 + 0.29 * sin(phase + t * (0.55 + size))) * (0.3 + size * 0.7);
      ctx.fillStyle = 'rgba(208,232,255,' + alpha + ')';
      const r = 0.55 + size * size * 1.35;
      ctx.fillRect(x, y, r, r);
      if (size > 0.924) {
        light(ctx, x, y, 4 + size * 9, phase > 4 ? '237,175,100' : '90,177,255', alpha * 0.55);
        ctx.fillRect(x - 3, y + 0.6, 8, 0.65);
        ctx.fillRect(x + 0.6, y - 4, 0.65, 10);
      }
      if (flash > 0.01) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (x - cx) * flash * 0.34 * size, y + (y - cy) * flash * 0.34 * size);
        ctx.strokeStyle = 'rgba(164,224,255,' + alpha * flash * 0.9 + ')';
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 后续调用的标记优先命中。椭圆命中区域使用旋转的逆变换。
  function add(id, x, y, r, opts = {}) {
    const target = {
      id,
      x: cx + camera.x + x * camera.z,
      y: cy + camera.y + y * camera.z,
      rx: r * camera.z,
      ry: (opts.ry || r) * camera.z,
      angle: opts.angle || 0,
      below: (opts.below ?? r) * camera.z + 6,
      kind: opts.kind || '',
    };
    hits.push(target);
  }
  function hit(x, y) {
    let nearest = null,
      best = 1;
    for (const item of hits) {
      const a = item.angle,
        dx = x - item.x,
        dy = y - item.y;
      const dist = hypot(
        (dx * cos(a) + dy * sin(a)) / max(17, item.rx),
        (dy * cos(a) - dx * sin(a)) / max(17, item.ry)
      );
      if (dist <= best) {
        nearest = item.id;
        best = dist;
      }
    }
    return nearest;
  }

  // 宇宙网在远处缓慢漂移。几层深度不同的星系和粒子对缩放、平移作不同幅度的响应。
  const art = SpaceArt;
  const entries = Array.from({ length: 1380 }, () => [
    random() * 2 - 1,
    random() * 2 - 1,
    random(),
    random(),
  ]);
  const localMap = {
    cosmos: [
      [0, 0],
      [-0.58, 0.58],
      [0.6, 0.87],
      [0.53, -0.62],
      [-0.5, -0.84],
      [0.87, 0.12],
      [-0.82, -0.23],
    ],
    web: [
      [0, 0],
      [0.53, -0.62],
      [-0.58, 0.58],
      [-0.51, -0.76],
      [0.7, 0.57],
      [-0.92, -0.02],
    ],
    laniakea: [
      [0.11, 0.03],
      [0.66, -0.65],
      [-0.53, 0.62],
      [-0.57, -0.57],
      [0.69, 0.66],
      [-0.9, 0.02],
    ],
    local: [
      [0.06, -0.02, 0.42],
      [-0.57, -0.56, 0.32],
      [0.68, 0.5, 0.25],
      [-0.58, 0.53, 0.17],
      [0.65, -0.62, 0.135],
    ],
    virgo: [
      [0, 0.02, 0.43],
      [-0.62, -0.55, 0.18],
      [0.65, 0.34, 0.21],
    ],
    coma: [
      [-0.38, -0.32, 0.4],
      [0.49, 0.31, 0.36],
    ],
    fornax: [
      [-0.43, 0.27, 0.4],
      [0.48, -0.29, 0.42],
    ],
    milky: [
      [0.48, -0.05],
      [0, 0],
      [-0.47, -0.48],
      [-0.65, 0.28],
      [0.25, -0.62],
      [-0.21, 0.57],
      [0.56, 0.46],
      [-0.36, 0.01],
      [0.71, -0.5],
    ],
    m31: [
      [0, 0],
      [-0.64, -0.37],
      [0.66, 0.34],
      [0.38, -0.37],
    ],
    m33: [[0.41, 0.34]],
    m87: [[0, 0]],
    lmc: [[0.17, -0.31]],
    crab: [[0, 0]],
    tarantula: [[0, 0]],
    whirlpool: [[0.635, -0.55]],
  };
  function background(t) {
    const img = art.sources.sky;
    ctx.fillStyle = '#030816';
    ctx.fillRect(0, 0, w, h);
    if (img.naturalWidth) {
      const scale = max(w / img.width, h / img.height) * 1.13 * (1 + Math.log(camera.z) * 0.025);
      const W = img.width * scale,
        H = img.height * scale;
      ctx.save();
      ctx.globalAlpha = state.id === 'cosmos' ? 0.34 : 0.82;
      ctx.drawImage(img, (w - W) / 2 + camera.x * 0.009, (h - H) / 2 + camera.y * 0.009, W, H);
      ctx.restore();
    }
    if (['cosmos', 'web', 'laniakea'].includes(state.id)) {
      const img = art.sources.web;
      if (img.naturalWidth) {
        const scale =
          (state.id === 'laniakea' ? 1.49 : state.id === 'web' ? 1.22 : 1.05) * (portrait ? 1.54 : 1);
        const W = max(w, h * 1.78) * scale * max(1, Math.pow(camera.z, 0.26)),
          H = W * 0.5625;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = state.id === 'laniakea' ? 0.4 : 0.81;
        ctx.drawImage(
          img,
          clamp(cx - 0.618 * W + camera.x * 0.27 + sin(t * 0.06) * 4, w - W, 0),
          clamp(cy - 0.489 * H + camera.y * 0.27 + cos(t * 0.06) * 4, h - H, 0),
          W,
          H
        );
        ctx.restore();
      }
    }
  }
  function depths(t) {
    const big = state.id === 'cosmos' || state.id === 'web' || state.id === 'laniakea';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < (big ? 1380 : 560); j++) {
      const [a, b, v, s] = entries[j];
      const depth = 0.14 + v * 0.85,
        scale = camera.z ** depth;
      const x = cx + a * w * scale + camera.x * depth + sin(t * 0.04 + v * 7) * depth * 9;
      const y = cy + b * h * scale + camera.y * depth + cos(t * 0.04 + s * 6) * depth * 9;
      if (x < -90 || x > w + 90 || y < -80 || y > h + 80) continue;
      const r = 0.48 + v * scale * (0.6 + s * 0.77);
      ctx.globalAlpha = (0.25 + 0.61 * s) * (0.83 + 0.17 * cos(t + v * 73));
      if (s > 0.83 && big && v > 0.25) {
        const size = r * (3.5 + v * 6);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a * 30);
        ctx.scale(1, 0.24 + s * 0.49);
        ctx.globalAlpha *= 0.78;
        const img = art.sources['milky-way'];
        if (img.naturalWidth) ctx.drawImage(img, -size, -size, 2 * size, 2 * size);
        ctx.restore();
      } else {
        ctx.fillStyle = s > 0.58 ? '#ffd7a2' : '#bcd6ff';
        ctx.fillRect(x, y, r, r);
      }
    }
    ctx.restore();
  }
  function point(id, x, y, r, kind = 'tagged', below = r, ry = r) {
    if (state.hover === id) {
      light(ctx, x, y, r * 1.55 + 12, '83,230,255', 0.32);
      const edge = max(r, 12) + 6 / camera.z;
      ring(x, y, edge, edge, '#9dfaffb3', 1.2 / camera.z);
    }
    add(id, x, y, r, { ry, below, kind });
  }
  function overview(id, t) {
    const grid = localMap[id],
      group = ['cosmos', 'web', 'laniakea'].includes(id);
    const map = Catalog.children(id);
    const k = portrait ? min(unit * 1.17, h * 0.22) : min(unit * 0.69, h * 0.322);
    const stretch = portrait ? 0.86 : 1.02;
    if (!group && id !== 'local') {
      art.paint(ctx, id, 0, 0, unit * (id === 'virgo' ? 1.29 : 1.15), t);
    }
    if (id === 'local') {
      ctx.save();
      ctx.globalAlpha = 0.3;
      art.starfield(ctx, 'local', unit * 1.21);
      ctx.restore();
    }
    map.forEach((child, n) => {
      let [dx, dy, scale] = grid[n];
      if (portrait && id === 'cosmos') {
        [dx, dy] = [
          [0, 0.015],
          [-0.56, 0.53],
          [0.55, 0.7],
          [0.5, -0.62],
          [-0.49, -0.78],
          [0.77, 0.01],
          [-0.81, -0.13],
        ][n];
      }
      const x = dx * unit * stretch,
        y = dy * k;
      const r = scale ? scale * unit : unit * (n === 0 ? 0.137 : 0.081);
      if (group) {
        ctx.save();
        if (id === 'laniakea' && ['whirlpool', 'm81', 'm104'].includes(child)) {
          art.paint(ctx, child, x, y, r * 1.73, t);
        } else {
          ctx.globalCompositeOperation = 'lighter';
          light(ctx, x, y, r * 1.58, n === 0 ? '97,230,255' : '248,176,98', n === 0 ? 0.68 : 0.54);
          ctx.translate(x, y);
          ctx.rotate(0.13 * n + t * 0.004);
          if (child !== 'quasar') art.starfield(ctx, child, r * 1.26);
          else art.paint(ctx, child, 0, 0, r * 1.43, t);
        }
        ctx.restore();
        point(child, x, y, max(21, r * 0.87), n === 0 ? 'beacon lead' : 'beacon', 3);
      } else {
        art.paint(ctx, child, x, y, r, t);
        point(
          child,
          x,
          y,
          r * 0.8,
          'tagged' + (!n ? ' lead' : ''),
          r * (child === 'm31' ? 0.52 : child === 'milky' ? 0.55 : 0.6)
        );
      }
    });
  }
  function galaxyView(id, t) {
    const map = Catalog.children(id);
    const r = unit * (id === 'milky' ? 1.22 : 1.04),
      k = portrait ? unit * 1.02 : min(unit * 0.84, h * 0.392);
    ctx.save();
    if (id === 'milky') ctx.globalAlpha = 0.87;
    art.paint(ctx, id, 0, 0, r, t);
    ctx.restore();
    for (const [n, child] of map.entries()) {
      const [dx, dy] = localMap[id][n];
      const x = dx * unit * (portrait ? 0.98 : 1.09),
        y = dy * k;
      const size = clamp(unit * 0.074, 12, 54);
      if (['m32', 'm110'].includes(child)) art.paint(ctx, child, x, y, size * 1.7, t);
      if (art.compact.includes(child)) {
        light(ctx, x, y, size * 1.18, '9,9,18', 0.87);
        art.paint(ctx, child, x, y, size * 1.2, t);
      } else if (id === 'milky' && !['solar', 'proxima', 'trappist'].includes(child))
        art.paint(ctx, child, x, y, size, t);
      else light(ctx, x, y, size * 0.98, '125,247,255', 0.85);
      point(
        child,
        x,
        y,
        max(16, size),
        'beacon' + (!n ? ' lead' : '') + (art.compact.includes(child) ? ' exotic' : ''),
        3
      );
    }
  }
  function tour(id, t) {
    const nodes = Catalog.children(id);
    const rows = Math.ceil(nodes.length / 3);
    const rowH = min(portrait ? unit * 0.74 : h * (rows === 3 ? 0.227 : 0.326), unit * 0.78);
    for (let i = 0; i < nodes.length; i++) {
      const cols = min(nodes.length - 3 * Math.floor(i / 3), 3);
      const x = ((i % 3) - (cols - 1) / 2) * unit * (portrait ? 0.72 : 0.694);
      const y = (Math.floor(i / 3) - (rows - 1) / 2) * rowH - (portrait ? 17 : 20);
      const item = nodes[i];
      const r = min(rowH * 0.389, unit * 0.291);
      const isStar = ['sirius', 'proxima', 'trappist', 'betelgeuse', 'eta', 'andromedastar'].includes(
        item
      );
      art.paint(ctx, item, x, y, r * (isStar ? 0.44 : 1), t);
      point(item, x, y, r * 0.86, 'tagged feature', r * 0.68);
    }
  }
  // 卫星或系外行星的轨迹按投影深度分为前后两半，过境时保持合理遮挡。
  const systems = {
    mars: [
      ['phobos', 0.64, 0.057, 13],
      ['deimos', 0.94, 0.043, 31],
    ],
    jupiter: [
      ['io', 0.48, 0.045, 15],
      ['europa', 0.625, 0.04, 26],
      ['ganymede', 0.785, 0.064, 44],
      ['callisto', 0.956, 0.055, 78],
    ],
    saturn: [
      ['enceladus', 0.73, 0.046, 19],
      ['titan', 0.972, 0.078, 52],
    ],
    uranus: [['miranda', 0.86, 0.113, 29]],
    neptune: [['triton', 0.875, 0.12, -36]],
    pluto: [['charon', 0.841, 0.175, 28]],
    sirius: [['siriusb', 0.78, 0.078, 30]],
    proxima: [['proximal', 0.826, 0.129, 32]],
    trappist: [1.5, 2.4, 4, 6.1, 9.2, 12.4, 18.8].map((d, i) => [
      'trap' + 'bcdefgh'[i],
      0.29 + 0.115 * i,
      [0.044, 0.041, 0.032, 0.039, 0.041, 0.045, 0.034][i],
      d * 6,
    ]),
  };
  function companions(id, t) {
    const main =
      unit *
      ({ saturn: 0.255, trappist: 0.112, pluto: 0.305, sirius: 0.237, proxima: 0.245 }[id] || 0.329);
    const k = portrait ? 0.79 : min(0.713, (h * 0.33) / unit);
    const items = [];
    for (const [i, [child, d, s, p]] of systems[id].entries()) {
      const a = 0.26 + i * 2.46 - (t * tau) / p,
        D = d * unit,
        x = cos(a) * D,
        y = sin(a) * D * k;
      ring(0, 0, D, D * k, child === state.hover ? '#92fbff' : '#adcde055', 1 / camera.z);
      items.push({ child, x, y, r: s * unit });
    }
    const body = ({ child, x, y, r }) => {
      art.paint(
        ctx,
        child,
        x,
        y,
        r,
        t,
        id === 'trappist' || id === 'proxima' ? { light: Math.atan2(-y, -x) } : {}
      );
      point(child, x, y, r, 'tagged', r);
    };
    for (const p of items) if (p.y < 0) body(p);
    art.paint(ctx, id, 0, 0, main, t);
    add(id, 0, 0, main, { kind: 'self' });
    for (const p of items) if (p.y >= 0) body(p);
  }
  function closeUp(id, t) {
    const isCompact = art.compact.includes(id);
    const category = Catalog.objects[id].cat;
    const frame = min(unit, portrait ? h * 0.219 : h * 0.409);
    let r = frame * 1.03;
    if (['太阳系', '卫星与小天体', '恒星与星骸', '系外行星'].includes(category) && !isCompact)
      r = frame * 0.638;
    if (id === 'comet') r = frame * 0.277;
    if (id === 'core') r = frame * 1.46;
    if (id === 'smacs' || id === 'bullet' || id === 'cmb' || id === 'm104' || id === 'm81')
      r = frame * 1.16;
    if (id === 'sgr' || id === 'm31bh' || id === 'imblack') r = min(unit * 1.04, frame * 1.32);
    if (id === 'comet') {
      art.paint(ctx, id, -r * 0.9, -r * 0.58, r, t, { tail: 4.5 });
      add(id, -r * 0.9, -r * 0.58, r, { kind: 'self' });
    } else {
      art.paint(ctx, id, 0, 0, r, t);
      add(id, 0, 0, r * 0.86, { kind: 'self' });
    }
  }
  function render(id, t) {
    if (Catalog.tours[id]) tour(id, t);
    else if (['cosmos', 'laniakea', 'web', 'local', 'virgo', 'fornax', 'coma'].includes(id))
      overview(id, t);
    else if (localMap[id]) galaxyView(id, t);
    else if (systems[id]) companions(id, t);
    else if (id === 'pair') earthMoon(t);
    else if (id === 'solar') solarSystem(t);
    else closeUp(id, t);
  }
  function globe(id, x, y, r, angle, options) {
    const selected = state.hover === id;
    const isEarth = id === 'earth' && state.id === 'solar';
    if (selected || isEarth) {
      const pad = (selected ? 10 : 6) / camera.z;
      light(ctx, x, y, r + pad * 3, '71,229,255', selected ? 0.6 : 0.34);
      ring(x, y, r + pad, r + pad, selected ? '#92fcff' : '#8efafa99', 1.2 / camera.z);
    }
    Planets.draw(ctx, id, x, y, r, angle, options);
    add(id, x, y, id === 'saturn' ? r * 1.55 : r, { below: r });
  }

  function solarSystem(t) {
    const a = unit * (portrait ? 0.965 : 1.018);
    const k = portrait ? 0.96 : min(0.72, (h * 0.34) / a);
    const factor = clamp(a / 456, 0.46, 1.46);
    const positions = [];
    for (const orbit of Atlas.orbits) {
      const { id, radius, size, phase, period } = orbit;
      const r = a * radius,
        phi = phase - (t * tau) / period;
      const x = cos(phi) * r,
        y = sin(phi) * r * k;
      const color = state.hover === id ? '#93edfacc' : id === 'earth' ? '#93efff87' : '#bcd7ff4d';
      ring(0, 0, r, r * k, color, (id === 'earth' ? 1.25 : 1) / camera.z);
      positions.push({ id, x, y, r: size * factor });
    }
    for (const [angle, d, z] of belt) {
      ctx.fillStyle = 'rgba(211,217,231,' + (0.13 + z * 0.47) + ')';
      ctx.fillRect(
        a * d * cos(angle - t * 0.06),
        k * a * d * sin(angle - t * 0.06),
        0.45 + z * factor,
        0.45 + z * factor
      );
    }
    const extras = [
      ['ceres', 0.532, 2.74, 6, 74],
      ['pluto', 1.065, 5.61, 8, 288],
      ['asteroid', 0.53, 4.935, 5, 82],
      ['comet', 0.86, 1.3, 6, 112],
    ];
    for (const [id, d, b, size, period] of extras) {
      const angle = b - (t * tau) / period,
        x = cos(angle) * a * d,
        y = sin(angle) * a * d * k;
      const r = size * factor;
      art.paint(ctx, id, x, y, r, t, { light: Math.atan2(-y, -x), tail: 6 });
      point(id, x, y, r, 'tagged', r);
    }
    globe('sun', 0, 0, min(48 * factor, a * 0.138), t * 0.07);
    for (const { id, x, y, r } of positions.sort((u, v) => u.y - v.y)) {
      globe(id, x, y, r, t * 0.3 * (id === 'venus' || id === 'uranus' ? -1 : 1), {
        light: Math.atan2(-y, -x),
      });
    }
  }

  // 下半圈靠近观察者。以同一相位控制公转和球面经度，保证每绕行一周也自转一周。
  const moonPhase = (seconds) => -0.4 - (seconds * tau) / 32;
  function earthMoon(t) {
    const a = unit * 0.923,
      b = a * (portrait ? 0.64 : 0.465),
      r = unit * 0.332,
      rm = r * 0.273;
    const phase = moonPhase(t);
    const facing = state.locked ? phase + Math.PI : state.fixed;
    const x = a * cos(phase),
      y = b * sin(phase);
    const moon = () => globe('moon', x, y, rm, -facing + Math.PI / 2, { tilt: 0 });
    const earth = () => globe('earth', 0, 0, r, (t * tau) / 9);
    const color = '#bfd4ff73';
    ring(0, 0, a, b, color, 1.15 / camera.z, Math.PI, tau);
    if (y < 0) moon();
    earth();
    ring(0, 0, a, b, color, 1.15 / camera.z, 0, Math.PI);
    if (y >= 0) moon();
    if (!state.experiment) return;
    const dx = cos(facing),
      dy = (sin(facing) * b) / a;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(dy, dx));
    const length = rm + min(76, unit * 0.24);
    ctx.lineWidth = 2.4 / camera.z;
    ctx.strokeStyle = state.locked ? '#84fffa' : '#ffcd87';
    ctx.shadowBlur = 5;
    ctx.shadowColor = '#000';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(length, 0);
    ctx.moveTo(length - 9, -6);
    ctx.lineTo(length, 0);
    ctx.lineTo(length - 9, 6);
    ctx.stroke();
    ctx.restore();
  }

  function tick(flight, elapsed) {
    const t = state.time;
    hoverGlow = clamp(hoverGlow + (state.hover ? 1 : -1) * elapsed * 4, 0, 1);
    // 暂停、查看图鉴或开启减少动态效果时，只在内容改变时重画。
    if (!flight && state.frozen) {
      const key = [
        t,
        state.id,
        state.hover,
        state.experiment,
        state.locked,
        state.fixed,
        camera.x,
        camera.y,
        camera.z,
        hoverGlow,
        art.version,
        ready,
      ].join('/');
      if (painted === key) return hits;
      painted = key;
    } else painted = '';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    background(t);
    depths(t);
    sky(t, flight ? sin(Math.PI * flight.progress) : 0);
    ctx.save();
    if (flight) {
      const { out, forward, p, anchor } = flight;
      const scale = out
        ? forward
          ? 1 + 5 * p * p
          : 1 - p * 0.75
        : forward
          ? 0.36 + 0.64 * p
          : 1 + 3 * (1 - p) ** 2;
      const base = out ? anchor : { x: cx, y: cy };
      const tx = (cx - base.x) * (out ? p : 0),
        ty = (cy - base.y) * (out ? p : 0);
      ctx.translate(base.x + tx, base.y + ty);
      ctx.scale(scale, scale);
      ctx.translate(-base.x, -base.y);
      ctx.globalAlpha = out ? 1 - p ** 3 : 1 - (1 - p) ** 3;
    }
    ctx.translate(cx + camera.x, cy + camera.y);
    ctx.scale(camera.z, camera.z);
    hits = [];
    render(state.id, t);
    ctx.restore();
    return hits;
  }

  function thumbnail(el, id) {
    const c = el.getContext('2d'),
      x = el.width / 2,
      y = el.height / 2;
    c.clearRect(0, 0, el.width, el.height);
    const size = min(x, y);
    const scale = art.compact.includes(id)
      ? 1.12
      : id === 'saturn'
        ? 0.44
        : ['太阳系', '卫星与小天体', '系外行星', '恒星与星骸'].includes(Catalog.objects[id].cat)
          ? 0.72
          : 0.99;
    art.paint(c, id, x, y, size * scale, 1.2);
  }

  resize();
  return {
    resize,
    reset,
    pan,
    zoom,
    hit,
    tick,
    thumbnail,
    camera,
    moonPhase,
    get portrait() {
      return portrait;
    },
    get center() {
      return { x: cx, y: cy };
    },
    get hits() {
      return hits;
    },
  };
};
