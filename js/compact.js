'use strict';
// 致密天体的科普插画。光线弯折采用球对称近似，颜色、物质分布、尺寸及时间为艺术示意。
window.Compact = (() => {
  const { PI, cos, sin, exp, sqrt, floor, min, max, atan2, abs } = Math;
  const tau = PI * 2;
  const clamp = (x) => max(0, min(1, x));
  const bell = (x) => exp(-x * x);
  const fract = (x) => x - floor(x);
  const make = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const cache = new Map();
  function series(seed) {
    return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  }
  function glow(c, x, y, r, rgb, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')');
    g.addColorStop(0.24, 'rgba(' + rgb + ',' + a * 0.38 + ')');
    g.addColorStop(0.62, 'rgba(' + rgb + ',' + a * 0.071 + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function ball(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  // 以史瓦西半径为单位。平面光路方程 u'' = 1.5u² − u，u 为径向距离倒数。
  // 先按视线的冲量参数 b 积分。所有吸积盘复用一份二维表，不在动画帧内求解。
  const N = 1280,
    M = 224,
    step = 13 / N,
    half = M / 2,
    critical = 1.5 * sqrt(3);
  let rays, clouds;
  function trace() {
    rays = Array.from({ length: M + 1 }, () => new Float32Array(N + 1));
    const h = tau / M,
      f = (u) => 1.5 * u * u - u;
    for (let i = 0; i <= N; i++) {
      let u = 0,
        v = 1 / max(0.05, i * step),
        done = false;
      for (let j = 1; j <= M; j++) {
        if (!done) {
          const du = v * h,
            dv = f(u) * h;
          const du2 = (v + dv / 2) * h,
            dv2 = f(u + du / 2) * h;
          const du3 = (v + dv2 / 2) * h,
            dv3 = f(u + du2 / 2) * h;
          const du4 = (v + dv3) * h,
            dv4 = f(u + du3) * h;
          u += (du + 2 * du2 + 2 * du3 + du4) / 6;
          v += (dv + 2 * dv2 + 2 * dv3 + dv4) / 6;
          if (u <= 0 || u >= 1) {
            done = true;
            u = clamp(u);
          }
        }
        rays[j][i] = u;
      }
    }
    // 极坐标纹理。径向细丝、不同尺度的涡流和明暗相间的气团。
    const rng = series(8034),
      w = 256,
      hTex = 1024;
    clouds = new Float32Array(w * hTex);
    for (let j = 0; j < hTex; j++) {
      const r = j / hTex,
        ring = 1 + 0.21 * sin(232 * r + 4 * sin(49 * r)) + 0.16 * sin(511 * r) + 0.16 * (rng() - 0.5);
      for (let i = 0; i < w; i++) {
        const a = (i * tau) / w + r * 7;
        const z =
          r +
          0.0019 * sin(7 * a + 31 * r) +
          0.004 * sin(3 * a - 19 * r) +
          0.002 * sin(4 * a + 58 * r);
        const fine = sin(920 * z + 3 * sin(4 * a + z * 130)) + sin(355 * z + 6 * sin(6 * a + z * 37));
        const swirl =
          sin(5 * a + 56 * z) * sin(19 * a - z * 137) + sin(3 * a + 198 * z) + sin(13 * a - 101 * z);
        clouds[j * w + i] = max(0.04, ring + 0.24 * fine + 0.24 * swirl + 0.15 * (rng() - 0.5));
      }
    }
  }
  const profiles = {
    // 盘的屏幕旋转角、视线与盘面仰角、视野半径、发光色调、相对尺度、喷流强度
    sgr: [-0.15, 0.115, 10.6, [1, 0.42, 0.155], 1, 0],
    m87bh: [0.58, 0.59, 9.5, [1, 0.34, 0.095], 0.73, 1],
    cygx1: [-0.27, 0.21, 9.2, [1, 0.56, 0.235], 0.6, 0.58],
    imblack: [0.38, 0.35, 10.8, [0.48, 0.59, 1], 1, 0],
    m31bh: [-0.48, 0.43, 10.3, [0.99, 0.56, 0.33], 1, 0],
    quasar: [-0.47, 0.21, 11.6, [0.22, 0.62, 1], 0.9, 0.91],
    far: [0.42, 0.41, 9.9, [1, 0.34, 0.48], 0.87, 0.74],
  };
  // 计算某条视线与吸积盘近侧、远侧和次级像的交点；中心黑影保持不透明。
  function disk(profile, n) {
    if (!rays) trace();
    const [, elevation, span, tint] = profile,
      c0 = cos(elevation),
      s0 = sin(elevation);
    const h = Math.ceil(n * 0.78),
      w = 2 * n,
      H = 2 * h,
      el = make(w, H),
      c = el.getContext('2d');
    const pixels = c.createImageData(w, H),
      raw = pixels.data;
    const base = span / n,
      inner = 2.72,
      outer = span * 0.97;
    const width = max(base * 0.62, 0.012),
      gap = max(base, 0.03);
    const pal = new Uint8ClampedArray(4096 * 4);
    for (let i = 0; i < 4096; i++) {
      const v = i / 500;
      for (let k = 0; k < 3; k++) {
        const hue = tint[k],
          response = hue * v + 0.075 * v * v;
        pal[4 * i + k] = 255 * (1 - exp(-response));
      }
      pal[4 * i + 3] = 255 * clamp(1 - exp(-v * 2.25));
    }
    for (let j = 0; j < H; j++)
      for (let i = 0; i < w; i++) {
        const x = (i + 0.5 - n) * base,
          y = (j + 0.5 - h) * base,
          b = sqrt(x * x + y * y);
        if (b > span) continue;
        const ax = x / b,
          ay = y / b;
        const phi = atan2(s0, c0 * ay),
          p = (phi * half) / PI,
          row = floor(p),
          v = p - row;
        const fi = b / step,
          col = floor(fi),
          u = fi - col;
        const R = rays[row],
          S = rays[row + 1],
          R2 = rays[row + half],
          S2 = rays[row + half + 1];
        const inv =
          (R[col] * (1 - u) + R[col + 1] * u) * (1 - v) + (S[col] * (1 - u) + S[col + 1] * u) * v;
        const inv2 =
          (R2[col] * (1 - u) + R2[col + 1] * u) * (1 - v) + (S2[col] * (1 - u) + S2[col + 1] * u) * v;
        const phase = atan2(ay, s0 * ax);
        let intensity = 0,
          opacity = 0;
        for (let k = 1; k >= 0; k--) {
          const dist = 1 / (k ? inv2 : inv);
          if (dist < inner || dist > outer) continue;
          const rr = (dist - inner) / (outer - inner);
          const az = phase + (k ? PI : 0);
          const grain = clouds[floor(1023 * rr) * 256 + (floor((az * 256) / tau) & 255)];
          const brightness = (1 - 0.57 * ax) * (1 - 0.26 * ax);
          const fade = clamp((dist - inner) * 3.1) * clamp((outer - dist) * 0.49);
          const flow = fade * (0.23 + 0.72 * grain) * brightness * (10.8 / (dist - 1) - 0.59);
          const bright = flow * (k ? 0.65 : 0.86);
          intensity = intensity * (1 - 0.85 * fade) + bright;
          opacity = max(opacity, fade);
        }
        const d = b - critical;
        const arc = 0.93 - 0.46 * ax;
        // 主像之外，贴近临界光线的高阶像收敛为一圈窄而亮的光。
        intensity +=
          arc * (5.8 * bell(d / width) + 0.85 * bell(d / (gap * 2.4)) + 0.29 * exp(-abs(d) * 3.2));
        intensity += max(0, 0.11 * (1 - 0.68 * ax)) * exp(-abs(d) * 0.85);
        intensity *= clamp((span - b) * 1.5);
        if (intensity < 0.001 && b > critical) continue;
        const a = 4 * (j * w + i),
          idx = min(4095, floor(intensity * 500)) * 4;
        raw[a] = pal[idx];
        raw[a + 1] = pal[idx + 1];
        raw[a + 2] = pal[idx + 2];
        raw[a + 3] = b <= critical ? 255 : max(pal[idx + 3], opacity * 90);
      }
    c.putImageData(pixels, 0, 0);
    // 缩小后回采出一层柔和的弥散光，避免每帧重复执行昂贵的模糊滤镜。
    const scatter = make(84, 64);
    const s = scatter.getContext('2d');
    s.imageSmoothingQuality = 'high';
    s.drawImage(el, 0, 0, 84, 64);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.13;
    c.drawImage(scatter, 0, 0, w, H);
    c.restore();
    return el;
  }

  // 反向查表，将运动中的气体沿同一条弯曲光路投到画布上。
  function place(az, r, elev, span) {
    const s = sin(az),
      x = cos(az),
      y = s * sin(elev),
      length = sqrt(x * x + y * y);
    const phi = (atan2(length, s * cos(elev)) * half) / PI;
    const j = floor(phi),
      A = rays[j],
      B = rays[j + 1],
      v = phi - j;
    let a = 0,
      b = N;
    const sample = (i) => A[i] * (1 - v) + B[i] * v;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (sample(m) > 1 / r) a = m;
      else b = m;
    }
    const z = clamp((sample(a) - 1 / r) / (sample(a) - sample(b) || 1));
    const scale = ((a + z) * step) / (length * span);
    return [x * scale, y * scale];
  }
  function flow(c, t, profile) {
    const rng = series(620),
      [, e, span, tint] = profile;
    const rgb = tint.map((n) => floor(85 + 170 * n)).join(',');
    c.save();
    c.lineCap = 'round';
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 112; i++) {
      const r = 3.02 + (span * 0.83 - 3.02) * rng(),
        start = rng() * tau + (t * 5) / r,
        len = 0.08 + 0.29 * rng();
      const a = (0.12 + 0.39 * rng()) * (0.65 + 0.35 * sin(start * 2 + i * 3.2));
      c.lineWidth = 0.0018 + 0.0033 * rng();
      c.strokeStyle = 'rgba(' + rgb + ',' + a + ')';
      c.beginPath();
      for (let j = 0; j <= 7; j++) {
        const p = place(start + (j * len) / 7, r + (0.04 * j) / 7, e, span);
        if (j === 0) c.moveTo(...p);
        else c.lineTo(...p);
      }
      c.stroke();
      if (i % 6 === 0) glow(c, ...place(start + len, r, e, span), 0.057, rgb, a * 0.92);
    }
    // 最内层沿盘面旋转的热点，靠近暗侧时更容易和背景区分。
    for (let i = 0; i < 9; i++) {
      const r = 3.15 + 4.3 * rng(),
        phase = rng() * tau + (t * 5) / r;
      const [x, y] = place(phase, r, e, span);
      const power = 0.42 + 0.22 * cos(phase * 3);
      glow(c, x, y, 0.095, rgb, power);
      glow(c, x, y, 0.019, '255,251,228', power);
    }
    c.restore();
  }
  // 喷流中的移动亮结、束流外壳和末端稀薄的光晕。
  function jets(c, t, strength, from, color, spread = 0.095, small = false) {
    const rng = series(628);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const side of [-1, 1]) {
      c.save();
      c.scale(1, side);
      c.globalAlpha *= strength * (side > 0 ? 0.52 : 1);
      const len = 1.06 - from;
      const g = c.createLinearGradient(0, from, 0, from + len);
      for (const [d, a] of [
        [0, 0],
        [0.07, 0.72],
        [0.21, 0.49],
        [0.46, 0.3],
        [0.76, 0.15],
        [1, 0],
      ])
        g.addColorStop(d, 'rgba(' + color + ',' + a + ')');
      c.save();
      c.globalAlpha *= 0.56;
      for (let i = 0; i < 10; i++) {
        const w = spread * (1 - 0.095 * i);
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(-0.021, from);
        c.lineTo(-w, from + len);
        c.lineTo(w, from + len);
        c.lineTo(0.021, from);
        c.fill();
      }
      c.restore();
      if (small) {
        c.restore();
        continue;
      }
      for (let i = 0; i < 79; i++) {
        const p = fract(rng() + t * (0.26 + rng() * 0.4)),
          x = (0.024 + p * spread) * (rng() - 0.5) * 1.76;
        const y = from + p * len,
          u = sin(p * PI);
        c.lineWidth = 0.001 + rng() * 0.004;
        c.strokeStyle = 'rgba(' + color + ',' + u * rng() * 0.76 + ')';
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x * 1.04, y + 0.026 + rng() * 0.04);
        c.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const z = fract(i * 0.25 + t * 0.41),
          a = sin(z * PI);
        const x = sin(i * 5 + t) * 0.025 * z,
          y = from + len * z;
        glow(c, x, y, 0.17, color, 0.48 * a);
        glow(c, x, y, 0.062, '237,251,255', 0.5 * a);
      }
      c.restore();
    }
    c.restore();
  }
  function companion(c, t, small) {
    // X-1 的蓝色供体星。由弯曲的气流把物质引向伴星的吸积盘。
    const rng = series(21);
    const sx = 0.746,
      sy = -0.23;
    glow(c, sx, sy, 0.52, '60,145,255', 0.54);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (small ? 5 : 95); i++) {
      const s = rng() - 0.5,
        pos = fract(rng() + t * 0.36);
      const point = (q) => {
        const k = 1 - q;
        return [
          sx * k ** 3 + 0.54 * 3 * k * k * q + 0.48 * 3 * k * q * q + 0.12 * q ** 3,
          sy * k ** 3 +
            (0.03 + s * 0.17) * 3 * k * k * q +
            (0.04 + s * 0.06) * 3 * k * q * q +
            0.015 * q ** 3,
        ];
      };
      c.lineWidth = 0.001 + rng() * 0.004;
      c.beginPath();
      c.strokeStyle = 'rgba(93,187,255,' + (0.07 + rng() * 0.2) + ')';
      for (let n = 0; n <= 10; n++) c.lineTo(...point(n * 0.1));
      c.stroke();
      glow(c, ...point(pos), 0.018, '176,220,255', 0.4);
    }
    c.restore();
    const g = c.createRadialGradient(sx - 0.105, sy + 0.044, 0.02, sx, sy, 0.228);
    g.addColorStop(0, '#f7ffff');
    g.addColorStop(0.58, '#b1dcff');
    g.addColorStop(0.91, '#4282d7');
    g.addColorStop(1, '#123e97');
    ball(c, sx, sy, 0.228, g);
    for (let i = 0; i < (small ? 0 : 450); i++) {
      const a = rng() * tau + t * 0.21,
        d = sqrt(rng()) * 0.226;
      ball(c, sx + d * cos(a), sy + d * sin(a), 0.001 + 0.003 * rng(), '#e3ffff66');
    }
    glow(c, sx - 0.16, sy + 0.08, 0.22, '213,249,255', 0.76);
  }
  // 可在闲时调用 Compact.prepare(id,r)，预热指定视图。吸积盘共用三档分辨率。
  function prepare(id, r) {
    if (!Object.hasOwn(profiles, id)) return;
    const n = r < 44 ? 72 : r < 150 ? 190 : 503,
      key = id + n;
    if (!cache.has(key)) cache.set(key, disk(profiles[id], n));
    return cache.get(key);
  }
  function renderDisk(c, id, r, t, p) {
    const [rotation, , span, tint, scale, stream] = p;
    const rgb = tint.map((v) => floor(v * 255)).join(',');
    const layer = prepare(id, r),
      h = layer.height / layer.width;
    if (id === 'cygx1') companion(c, t, r < 44);
    c.rotate(rotation);
    if (stream)
      jets(
        c,
        t,
        stream,
        ((critical * scale) / span) * 1.35,
        '101,198,255',
        id === 'cygx1' ? 0.045 : 0.094,
        r < 44
      );
    c.scale(scale, scale);
    glow(c, 0, 0, 1.28, rgb, 0.46);
    glow(c, -0.45, 0, 0.65, rgb, 0.31);
    c.drawImage(layer, -1, -h, 2, 2 * h);
    if (r >= 48) flow(c, t, p);
    if (r >= 26) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      const rad = critical / span;
      const halo = c.createRadialGradient(0, 0, rad - 0.09, 0, 0, rad + 0.09);
      for (const [z, a] of [
        [0, 0],
        [0.36, 0.12],
        [0.475, 0.49],
        [0.5, 0.84],
        [0.525, 0.49],
        [0.64, 0.12],
        [1, 0],
      ])
        halo.addColorStop(z, 'rgba(' + rgb + ',' + a + ')');
      ball(c, 0, 0, rad + 0.09, halo);
      c.restore();
    }
  }

  function magneticField(c, t) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const rng = series(14);
    for (let i = 0; i < 46; i++) {
      const view = i * 2.4 + t * 0.61;
      const length = 0.5 + 0.47 * rng();
      c.beginPath();
      for (let j = 0; j <= 40; j++) {
        const a = (PI * j) / 40,
          dist = length * sin(a) ** 2;
        c.lineTo(dist * sin(a) * cos(view), dist * (cos(a) + sin(a) * sin(view) * 0.48));
      }
      c.lineWidth = 0.001 + rng() * 0.003;
      c.strokeStyle = 'rgba(169,130,255,' + (0.12 + 0.41 * rng()) + ')';
      c.stroke();
      const a = PI * fract(i * 0.32 + t * 0.4),
        dist = length * sin(a) ** 2;
      glow(
        c,
        dist * sin(a) * cos(view),
        dist * (cos(a) + sin(a) * sin(view) * 0.48),
        0.024,
        '230,164,255',
        0.71
      );
    }
    c.restore();
  }
  function pulsarWind(c, t) {
    const rng = series(387);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 38; i++) {
      const p = fract(rng() + t * 0.21),
        a = t * 0.25 + rng() * tau;
      const r = 0.19 + p * 0.77,
        alpha = 0.57 * sin(PI * p) ** 2;
      c.beginPath();
      c.ellipse(0, 0, r, r * 0.39, 0, a, a + (1.1 + rng()) * 1.5);
      c.lineWidth = 0.002 + 0.018 * rng();
      c.strokeStyle = 'rgba(74,191,239,' + alpha * rng() + ')';
      c.stroke();
      glow(c, r * cos(a), r * 0.39 * sin(a), 0.07, '86,209,255', 0.52 * alpha);
    }
    c.restore();
  }
  function neutron(c, id, r, t) {
    const vela = id === 'vela',
      magnet = id === 'magnetar',
      size = magnet ? 0.236 : 0.127;
    const rgb = magnet ? '178,100,255' : vela ? '97,255,218' : '79,194,255';
    if (vela) t *= 0.58;
    const pulse = (0.5 + 0.5 * sin(t * 4.1)) ** 3;
    glow(c, 0, 0, 1, rgb, 0.46);
    c.rotate(magnet ? 0.49 : vela ? 0.72 : -0.38);
    if (r >= 40) {
      if (magnet) magneticField(c, t);
      else pulsarWind(c, t);
    }
    c.rotate(sin(t * 2.05) * (magnet ? 0.11 : 0.5));
    jets(
      c,
      t,
      magnet ? 0.64 : 0.96,
      size * 0.48,
      magnet ? '231,147,255' : vela ? '69,249,211' : '95,211,255',
      magnet ? 0.09 : 0.14,
      r < 44
    );
    glow(c, 0, 0, 0.65 + 0.23 * pulse, rgb, 0.88);
    const g = c.createRadialGradient(-size * 0.3, -size * 0.39, 0, 0, 0, size);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.53, magnet ? '#d6ceff' : '#e7ffff');
    g.addColorStop(0.85, magnet ? '#9356cf' : '#7ccffa');
    g.addColorStop(1, magnet ? '#ffb2f9' : '#e2faff');
    ball(c, 0, 0, size, g);
    if (magnet && r >= 36) {
      const rng = series(5);
      c.save();
      c.beginPath();
      c.arc(0, 0, size, 0, tau);
      c.clip();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 92; i++) {
        const a = rng() * tau + t * 0.6,
          y = (rng() * 2 - 1) * size;
        const x = sin(a) * sqrt(size * size - y * y);
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(x + 0.02, y + 0.03, x - 0.04, y + 0.01, x - 0.014, y + 0.054);
        c.strokeStyle = 'rgba(167,111,183,' + rng() * 0.56 + ')';
        c.lineWidth = 0.003;
        c.stroke();
      }
      c.restore();
    }
    c.globalCompositeOperation = 'lighter';
    glow(c, 0, -size, 0.15 + 0.21 * pulse, '191,235,255', 0.8);
    glow(c, 0, size, 0.15 + 0.21 * pulse, '191,235,255', 0.8);
  }
  // 假说示意。扰动向中央汇聚，避免用已观测天体的吸积盘冒充实景。
  function collapse(c, r, t) {
    const rng = series(396);
    glow(c, 0, 0, 1, '124,75,204', 0.65);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (r < 44 ? 30 : 330); i++) {
      const a = rng() * tau;
      const age = fract(rng() + t * (0.07 + 0.15 * rng()));
      const u = 1 - age;
      const d = 0.23 + 0.75 * u;
      const rgb = rng() < 0.7 ? '147,114,255' : '247,169,101';
      const power = 0.28 * sin(PI * age);
      glow(c, d * cos(a), d * sin(a), 0.08 + 0.14 * rng(), rgb, power);
      c.beginPath();
      c.strokeStyle = 'rgba(' + rgb + ',' + power * 2 + ')';
      c.lineWidth = 0.001 + rng() * 0.004;
      for (let j = 0; j < 8; j++) {
        const z = d + j * 0.014;
        const b = a + 0.022 * sin(z * 13 + i);
        c.lineTo(z * cos(b), z * sin(b));
      }
      c.stroke();
    }
    c.restore();
    const radius = 0.242 + 0.008 * sin(t * 2);
    const g = c.createRadialGradient(0, 0, radius - 0.025, 0, 0, radius + 0.2);
    g.addColorStop(0, '#02010c');
    g.addColorStop(0.09, '#7543bc');
    g.addColorStop(0.11, '#fffbfe');
    g.addColorStop(0.15, '#e7afff');
    g.addColorStop(0.24, '#cf7afb90');
    g.addColorStop(1, '#6233ba00');
    ball(c, 0, 0, radius + 0.2, g);
  }
  function draw(c, id, x, y, r, time = 0, options = {}) {
    if (!(r > 0)) return;
    const p = Object.hasOwn(profiles, id) ? profiles[id] : null;
    if (!p && !['magnetar', 'pulsar', 'primordial', 'vela'].includes(id)) return;
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.globalCompositeOperation = 'source-over';
    if (options.rotation) c.rotate(options.rotation);
    if (p) renderDisk(c, id, r, time, p);
    else if (id === 'primordial') collapse(c, r, time);
    else neutron(c, id, r, time);
    c.restore();
  }
  return { draw, prepare };
})();
