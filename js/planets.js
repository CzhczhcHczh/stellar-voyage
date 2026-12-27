/**
 * Canvas 2D 球面渲染。调用端只需传投影中心、半径和自转角（弧度）。
 * 使用等距圆柱投影贴图，来源及授权见 PLANET-CREDITS.md。
 */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const source = new URL('../assets/planets/textures.js', document.currentScript.src);
  const textures = new Map();
  const globes = new Map();
  const tilt = {
    earth: -0.409,
    moon: -0.03,
    mars: -0.44,
    jupiter: -0.055,
    saturn: -0.43,
    uranus: -1.7,
    neptune: -0.49,
  };
  const fallback = {
    sun: '#ffca60',
    earth: '#3888eb',
    moon: '#c2bdba',
    mercury: '#b9aba1',
    venus: '#edbf78',
    mars: '#db7147',
    jupiter: '#cf9e78',
    saturn: '#e8ca94',
    uranus: '#9adce7',
    neptune: '#4e81dd',
  };

  function canvas(w, h = w) {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    return el;
  }

  // 普通的 file:// 图片读像素会触发跨域限制，改用同包内的 Base64 纹理。
  async function readTexture(id, base64) {
    const img = new Image();
    img.src = 'data:image/jpeg;base64,' + base64;
    await img.decode();
    const width = id.startsWith('earth') ? 2048 : id === 'moon' ? 1024 : 512;
    const ctx = canvas(width, width / 2).getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, width / 2);
    const data = ctx.getImageData(0, 0, width, width / 2).data;
    textures.set(id, { data, width });
  }

  // 将云、水面反光系数和夜灯合并进采样表，转动时不再逐像素计算云量。
  function prepareEarth() {
    const day = textures.get('earth').data;
    const clouds = textures.get('earth_clouds').data;
    const { data: night, width } = textures.get('earth_nightmap');
    const light = new Uint8Array(night.length / 4);
    // 让夜灯最亮的一个像素在缩到小球后仍然可见。
    for (let j = width; j < light.length - width; j++) {
      const emission = night[j * 4] - 13;
      if (emission <= 0) continue;
      for (let y = -1; y <= 1; y++) {
        for (let x = -1; x <= 1; x++) {
          const neighbor = ((j + y * width) & ~(width - 1)) | ((j + x) & (width - 1));
          const power = emission / (1 + x * x + y * y);
          if (power > light[neighbor]) light[neighbor] = power;
        }
      }
    }
    for (let i = 0; i < day.length; i += 4) {
      const cloud = Math.min(1, clouds[i] / 215);
      const water = day[i + 2] > day[i] + 26 && day[i + 2] > day[i + 1] + 12;
      const r = water ? 12 : day[i] * 0.98;
      const g = water ? day[i + 1] * 1.22 : day[i + 1] * 1.08;
      const b = water ? day[i + 2] * 1.32 : day[i + 2] * 1.02;
      day[i] = r + (252 - r) * cloud;
      day[i + 1] = g + (255 - g) * cloud;
      day[i + 2] = b + (255 - b) * cloud;
      day[i + 3] = water ? 180 * (1 - cloud) : 0;
      const lamps = light[i / 4] * (1 - 0.4 * cloud);
      night[i] = 2 + lamps * 2.85 + cloud * 9;
      night[i + 1] = 6 + lamps * 1.69 + cloud * 14;
      night[i + 2] = 15 + lamps * 0.68 + cloud * 21;
    }
    textures.delete('earth_clouds');
  }

  const ready = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = source.href;
    script.onerror = () => resolve(false);
    script.onload = async () => {
      try {
        const maps = window.StellarTextures;
        delete window.StellarTextures;
        // 等三张地球贴图都就绪后再对外绘制地球。
        await Promise.all(Object.entries(maps).map(([id, data]) => readTexture(id, data)));
        prepareEarth();
        initialized = true;
        resolve(true);
      } catch (error) {
        console.warn('球面贴图缺失，使用渐变着色。', error);
        resolve(false);
      }
    };
    document.head.appendChild(script);
  });
  let initialized = false;

  // 单位球正投影。缓存每个可见像素的经纬度与表面法线，避免每帧求反三角。
  function project(size, width) {
    const surface = canvas(size);
    const ctx = surface.getContext('2d');
    const frame = ctx.createImageData(size, size);
    const count = size * size;
    const uv = new Uint32Array(count);
    const z = new Float32Array(count);
    const r = size / 2;
    for (let y = 0; y < size; y++) {
      const ny = (y + 0.5 - r) / r;
      const v = Math.floor(((0.5 + Math.asin(ny) / Math.PI) * width) / 2);
      for (let x = 0; x < size; x++) {
        const nx = (x + 0.5 - r) / r;
        const nz2 = 1 - nx * nx - ny * ny;
        if (nz2 <= 0) continue;
        const k = y * size + x;
        z[k] = Math.sqrt(nz2);
        const u = (0.5 + Math.atan2(nx, z[k]) / TAU) * width;
        uv[k] = v * width + Math.floor(u);
        frame.data[k * 4 + 3] = Math.min(255, nz2 * r * 127.5 + 90);
      }
    }
    return { surface, ctx, frame, size, uv, z };
  }

  function shade(globe, id, texture, angle, light) {
    const { frame, ctx, size, uv, z } = globe;
    const { data, width } = texture;
    const night = textures.get('earth_nightmap').data;
    const pixels = frame.data;
    const earth = id === 'earth';
    const sun = id === 'sun';
    // 将亚洲一侧作为地球初始经度，角度归一化后一周恰好回到同一纹素。
    const offset = Math.round(((earth ? 0.213 : 0) - angle / TAU) * width) & (width - 1);
    if (globe.offset === offset && globe.light === light) return;
    globe.offset = offset;
    globe.light = light;
    const lz = earth ? 0.36 : id === 'moon' ? 0.46 : 0.52;
    const lx = Math.cos(light) * Math.sqrt(1 - lz * lz);
    const ly = Math.sin(light) * Math.sqrt(1 - lz * lz);
    const step = 2 / size;
    const mask = width - 1;
    for (let y = 0, k = 0; y < size; y++) {
      const dy = ((y + 0.5) * step - 1) * ly;
      for (let x = 0; x < size; x++, k++) {
        const nz = z[k];
        if (!nz) continue;
        // 只让经度循环，接缝处绝不串到下一条纬线。
        const texel = ((uv[k] & ~mask) | ((uv[k] + offset) & mask)) * 4;
        const i = k * 4;
        if (sun) {
          const hot = 0.69 + 0.51 * nz;
          pixels[i] = 187 + data[texel] * 0.45;
          pixels[i + 1] = (55 + data[texel + 1] * 0.91) * hot;
          pixels[i + 2] = (4 + data[texel + 2] * 0.88) * hot;
          continue;
        }
        const ndl = ((x + 0.5) * step - 1) * lx + dy + nz * lz;
        const diffuse = Math.sqrt(Math.max(0, ndl));
        if (earth) {
          const twilight = Math.min(1, Math.max(0, 0.5 - ndl * 4));
          const daylight = 0.15 * (1 - twilight) + 0.93 * diffuse;
          // 掠射处蓝色散射更强，海面只在反射方向出现太阳高光。
          const rim = (1 - nz) * (1 - nz);
          const air = (0.1 + 0.9 * diffuse) * (0.75 * rim + 1.8 * rim * rim);
          const spec = Math.max(0, 2 * ndl * nz - lz);
          const spec4 = spec * spec * spec * spec;
          const spec16 = spec4 * spec4 * spec4 * spec4;
          const glare = spec16 * spec16 * data[texel + 3];
          pixels[i] = data[texel] * daylight + night[texel] * twilight + air * 56 + glare;
          pixels[i + 1] =
            data[texel + 1] * daylight + night[texel + 1] * twilight + air * 135 + glare;
          pixels[i + 2] =
            data[texel + 2] * daylight +
            night[texel + 2] * twilight +
            air * 238 +
            glare +
            diffuse * 13;
        } else {
          const value = (id === 'moon' ? 0.136 : 0.2) + 1.03 * diffuse;
          const edge = (1 - nz) * (1 - nz) * 13;
          pixels[i] = data[texel] * value + edge;
          pixels[i + 1] = data[texel + 1] * value + edge;
          pixels[i + 2] = data[texel + 2] * value + edge * 1.5;
        }
      }
    }
    ctx.putImageData(frame, 0, 0);
  }

  // 日冕只生成一次。小尺度的多频正弦扰动让焰舌沿日缘起伏。
  let corona;
  function sunCorona() {
    if (corona) return corona;
    const r = 100;
    corona = canvas(820);
    const ctx = corona.getContext('2d');
    ctx.translate(410, 410);
    const glow = ctx.createRadialGradient(0, 0, 96, 0, 0, 410);
    for (const [at, color] of [
      [0, '#ffdf76ff'],
      [0.025, '#ff9900be'],
      [0.1, '#ff690061'],
      [0.25, '#ff73002b'],
      [0.52, '#ff62000f'],
      [1, '#ff6c0000'],
    ])
      glow.addColorStop(at, color);
    ctx.fillStyle = glow;
    ctx.fillRect(-410, -410, 820, 820);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 1600; i++) {
      const a = (i * TAU) / 1600;
      const roughness =
        0.5 + 0.23 * Math.sin(13 * a) + 0.18 * Math.sin(43 * a) + 0.09 * Math.cos(97 * a);
      const end = r + roughness ** 3 * 24 + Math.sin(a * 139) * 2 + Math.sin(a * 419) * 2.5 + 4;
      ctx.strokeStyle = 'rgba(255, 109, 10, 0.13)';
      ctx.lineWidth = 0.74;
      ctx.beginPath();
      ctx.moveTo(r * Math.cos(a), r * Math.sin(a));
      ctx.quadraticCurveTo(
        end * Math.cos(a + 0.042),
        end * Math.sin(a + 0.042),
        (end - 5) * Math.cos(a + 0.1),
        (end - 5) * Math.sin(a + 0.1)
      );
      ctx.stroke();
    }
    return corona;
  }

  let halo;
  function atmosphere() {
    if (halo) return halo;
    const radius = 320;
    halo = canvas(800);
    const ctx = halo.getContext('2d');
    ctx.translate(400, 400);
    // 亮侧外缘加蓝色薄层，暗侧微弱勾边。
    for (const [offset, scale, color] of [
      [0, 1.23, '#307cfc5a'],
      [0.012, 1.065, '#56b5ffde'],
    ]) {
      const g = ctx.createRadialGradient(0, 0, radius * 0.99, 0, 0, radius * scale);
      g.addColorStop(0, color);
      g.addColorStop(0.32, '#428ff830');
      g.addColorStop(1, '#277cfa00');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(offset * radius, 0, radius * scale, 0, TAU);
      ctx.fill();
    }
    return halo;
  }

  // 环带分前、后两半绘制，行星只遮住远端。按多条有间隙的同心带模拟环系。
  function rings(ctx, r, front) {
    ctx.save();
    ctx.scale(1, 0.29);
    for (const [inner, outer, color] of [
      [1.16, 1.43, '#9e887363'],
      [1.43, 1.55, '#decbb6ae'],
      [1.55, 1.71, '#ffe5c3ed'],
      [1.71, 1.775, '#d4b994f0'],
      [1.82, 2.01, '#e7d4b2d2'],
      [2.03, 2.095, '#e9e0ce96'],
      [2.12, 2.14, '#fff5d577'],
    ]) {
      ctx.lineWidth = (outer - inner) * r;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, (r * (inner + outer)) / 2, 0, Math.PI, !front);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(ctx, id, x, y, radius, angleRad = 0, options = {}) {
    if (!(radius > 0) || !fallback[id]) return;
    const axis = options.tilt ?? tilt[id] ?? 0;
    const light = (options.light ?? -2.59) - axis;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(axis);
    if (id === 'earth') {
      ctx.save();
      ctx.rotate(light);
      const half = radius * 1.25;
      ctx.drawImage(atmosphere(), -half, -half, half * 2, half * 2);
      ctx.restore();
    }
    if (id === 'sun') {
      ctx.save();
      ctx.rotate(angleRad);
      const half = radius * 4.1;
      ctx.drawImage(sunCorona(), -half, -half, half * 2, half * 2);
      ctx.restore();
    }
    if (id === 'saturn') rings(ctx, radius, false);
    if (initialized) {
      const texture = textures.get(id);
      const tr = ctx.getTransform();
      const desired = 2 * radius * Math.hypot(tr.a, tr.b);
      // 离散采样档位减少连续缩放时的内存分配。
      const size = [64, 112, 192, 320, 448, 576].find((s) => s >= desired) || 640;
      let globe = globes.get(id);
      if (!globe || globe.size !== size) {
        globe = project(size, texture.width);
        globes.set(id, globe);
      }
      shade(globe, id, texture, angleRad, light);
      if (desired < size * 0.6) ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(globe.surface, -radius, -radius, radius * 2, radius * 2);
    } else {
      const g = ctx.createRadialGradient(-radius * 0.35, -radius * 0.32, 0, 0, 0, radius);
      g.addColorStop(0, '#fff6df');
      g.addColorStop(0.35, fallback[id]);
      g.addColorStop(1, id === 'sun' ? '#ff790b' : '#142039');
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, TAU);
      ctx.fillStyle = g;
      ctx.fill();
    }
    if (id === 'saturn') rings(ctx, radius, true);
    ctx.restore();
  }

  window.Planets = Object.freeze({ draw, ready });
})();
