'use strict';
// 世界坐标与屏幕坐标分离。天体、轨道、点击区域和文字锚点共用同一相机。
window.createScene = function createScene(canvas, state) {
  const ctx = canvas.getContext('2d');
  const galaxy = new Image();
  let painted = '',
    ready = false;
  Planets.ready.then((ok) => {
    ready = ok;
  });
  galaxy.src = 'assets/space/milky-way.png';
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
    const next = clamp(camera.z * factor, 0.55, 3);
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
  function disc(c, x, y, r, angle, tilt, spin, alpha, bright = false) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(1, tilt);
    c.rotate(spin);
    c.globalAlpha *= alpha;
    c.globalCompositeOperation = 'lighter';
    light(c, 0, 0, r * 1.15, '57,116,234', bright ? 0.32 : 0.18);
    light(c, 0, 0, r * 0.5, '255,154,89', bright ? 0.22 : 0.095);
    if (galaxy.naturalWidth) {
      c.drawImage(galaxy, -r, -r, r * 2, r * 2);
      if (bright) {
        c.globalAlpha *= 0.25;
        c.drawImage(galaxy, -r, -r, r * 2, r * 2);
      }
    }
    c.restore();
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

  function deepSky(t) {
    const r = unit * (portrait ? 1.04 : 0.91),
      a = -0.385,
      tilt = 0.538;
    const neighbors = portrait
      ? [
          ['m31', -0.62, -0.75, 0.29, 0.38, 0.31],
          ['m33', 0.63, 0.68, 0.21, 0.8, -0.61],
        ]
      : [
          ['m31', -0.68, -0.435, 0.208, 0.32, 0.36],
          ['m33', 0.735, 0.394, 0.146, 0.75, -0.59],
        ];
    // 远处的星系采用不同倾角、朝向和亮度，构成深度参照。
    for (let j = 0; j < 22; j++) {
      const [u, v, s, p] = stars[j];
      const x = (u - 0.61) * w * 1.13,
        y = (v - 0.5) * h;
      if (hypot(x / (r * 1.12), y / (r * 0.83)) > 1 && (x > -0.36 * w || Math.abs(y) > 0.19 * h))
        disc(ctx, x, y, r * (0.016 + s * 0.046), p, 0.2 + 0.55 * s, p + t * 0.003, 0.19 + 0.27 * s);
    }
    for (const [id, dx, dy, scale, k, angle] of neighbors) {
      const x = dx * unit,
        y = dy * (portrait ? unit : h * 0.67),
        size = scale * unit;
      disc(ctx, x, y, size, angle, k, t * 0.012 + dx * 3, 0.94, state.hover === id);
      add(id, x, y, size, { ry: size * k, angle, below: size * (k + 0.09), kind: 'minor' });
    }
    const glow = state.hover === 'milky' ? hoverGlow : 0;
    ctx.save();
    ctx.rotate(a);
    ctx.scale(1, tilt);
    light(ctx, 0, 0, r * 1.28, '30,96,214', 0.18 + glow * 0.25);
    ctx.restore();
    disc(ctx, 0, 0, r, a, tilt, t * 0.018 - 0.13, 1, state.hover === 'milky');
    light(ctx, 0, 0, r * 0.18, '255,206,140', 0.11);
    if (glow > 0) {
      ring(
        0,
        0,
        r * 1.015,
        r * tilt * 1.045,
        'rgba(144,242,255,' + 0.5 * glow + ')',
        1 / camera.z,
        0,
        tau,
        a
      );
      ring(
        0,
        0,
        r * 1.035,
        r * tilt * 1.08,
        'rgba(144,242,255,' + 0.18 * glow + ')',
        1 / camera.z,
        0,
        tau,
        a
      );
    }
    add('milky', 0, 0, r, { ry: r * tilt, angle: a, kind: 'major' });
  }

  function milkyWay(t) {
    const r = unit * (portrait ? 1.44 : 1.32),
      a = -0.31,
      k = portrait ? 0.85 : 0.747,
      s = t * 0.015;
    disc(ctx, 0, 0, r, a, k, s, 0.91, state.hover === 'core');
    const d = r * 0.48;
    ctx.save();
    ctx.rotate(a);
    ring(0, 0, d, d * k, '#b9edff4a', 1 / camera.z);
    ctx.restore();
    add('core', 0, 0, r * 0.14, { below: r * 0.053, kind: 'minor' });
    const u = d * cos(s + 0.42),
      v = d * k * sin(s + 0.42);
    const x = u * cos(a) - v * sin(a),
      y = u * sin(a) + v * cos(a);
    light(ctx, x, y, state.hover === 'solar' ? 78 : 42, '105,251,255', 0.86);
    if (state.hover === 'solar') ring(x, y, 37, 37, '#9cf2f4bb', 1.4 / camera.z);
    add('solar', x, y, 39, { kind: 'major' });
  }

  function globe(id, x, y, r, angle, options) {
    const selected = state.hover === id;
    const isEarth = id === 'earth' && state.level === 2;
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
        state.level,
        state.hover,
        state.experiment,
        state.locked,
        state.fixed,
        camera.x,
        camera.y,
        camera.z,
        hoverGlow,
        galaxy.naturalWidth,
        ready,
      ].join('/');
      if (painted === key) return hits;
      painted = key;
    } else painted = '';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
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
    [deepSky, milkyWay, solarSystem, earthMoon][state.level](t);
    ctx.restore();
    return hits;
  }

  function thumbnail(el, id) {
    const c = el.getContext('2d'),
      x = el.width / 2,
      y = el.height / 2;
    c.clearRect(0, 0, el.width, el.height);
    c.save();
    c.translate(x, y);
    if (['milky', 'm31', 'm33', 'core'].includes(id)) {
      disc(
        c,
        0,
        0,
        min(x, y * 1.55) * (id === 'core' ? 2 : 1),
        -0.32,
        id === 'm31' ? 0.34 : 0.6,
        id === 'm33' ? 1.8 : 0,
        1
      );
    } else if (id === 'solar') {
      Planets.draw(c, 'sun', 0, 0, y * 0.35, 0.6);
      for (let j = 0; j < 4; j++) {
        const r = y * (0.62 + j * 0.19);
        c.strokeStyle = '#abcdff77';
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(0, 0, r, 0.55 * r, 0, 0, tau);
        c.stroke();
        Planets.draw(c, Atlas.orbits[j].id, r * cos(j * 4), r * 0.55 * sin(j * 4), y * 0.09, 0.4);
      }
    } else {
      const r = min(y * 0.8, x * (id === 'saturn' ? 0.46 : 0.83)) * (id === 'sun' ? 0.7 : 1);
      Planets.draw(c, id, 0, 0, r, 0);
    }
    c.restore();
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
