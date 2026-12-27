/**
 * 拓展示意天体。按名称固定随机种子，只在首次出现时构造地表。
 * 纹理以地质特征为设计依据，具体位置与颜色不代表实测地图。
 */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const W = 512;
  const H = W / 2;
  const cache = new Map();
  // 暗区、亮区、凹坑数量、最大坑半径、颗粒强度。
  const styles = {
    io: ['b34114', 'fffbbb', 0, 0, 24],
    europa: ['945b42', 'f4efe2', 24, 2, 9],
    ganymede: ['4e3932', 'c9c6bd', 900, 9, 21],
    callisto: ['2c2425', '968373', 2450, 7, 32],
    titan: ['ac5923', 'f8c86b', 0, 0, 3],
    enceladus: ['8ea9c5', 'fffcf9', 310, 6, 11],
    triton: ['996158', 'c4d9d8', 80, 5, 15],
    phobos: ['4c3831', 'c4a991', 940, 14, 32],
    deimos: ['685449', 'c7a995', 360, 7, 20],
    miranda: ['5f6168', 'd6d2cf', 1080, 9, 24],
    pluto: ['622f27', 'ebc695', 430, 5, 15],
    charon: ['575355', 'c9c8c2', 790, 9, 16],
    ceres: ['313038', 'a5a3a3', 1550, 12, 21],
    comet: ['343236', 'a8a8a2', 1200, 13, 42],
    asteroid: ['372e25', 'c5aba0', 1420, 20, 41],
    trappist: ['9d1008', 'ffb733', 0, 0, 29],
    trapb: ['38221c', 'f19451', 550, 11, 32],
    trapc: ['64462e', 'e6c489', 870, 8, 24],
    trapd: ['58453f', 'c9c6b7', 465, 9, 18],
    trape: ['07335b', '41abc2', 0, 0, 10],
    trapf: ['273443', 'c5f6ee', 90, 3, 15],
    trapg: ['164c6b', 'a3d4de', 0, 0, 9],
    traph: ['686493', 'f2f7ff', 650, 7, 18],
    kepler16b: ['995c47', 'ffe9bd', 0, 0, 6],
    wasp12b: ['731a39', 'ffcf65', 0, 0, 8],
    hd189: ['090d58', '4099ff', 0, 0, 5],
    proximal: ['524045', 'de8d6a', 240, 6, 21],
  };
  const rocks = { phobos: 0.76, deimos: 0.81, asteroid: 0.84, comet: 0.68 };
  const gas = { kepler16b: 17, wasp12b: 10, hd189: 22 };
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const rgb = (hex) => hex.match(/../g).map((n) => parseInt(n, 16));
  const mix = (a, b, t) => a + (b - a) * t;

  function randomSource(id) {
    let seed = 42;
    for (const c of id) seed = Math.imul(seed, 31) + c.charCodeAt(0);
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  // 周期性网格噪声按不同尺度叠加。第一和最后一列共享相邻格点，避免经度接缝。
  function relief(rand) {
    const noise = new Float32Array(W * H);
    for (let size = 64, gain = 0.88; size >= 2; size /= 2, gain *= 0.72) {
      const cols = W / size;
      const grid = Float32Array.from({ length: cols * (H / size + 1) }, () => rand() - 0.5);
      for (let y = 0, i = 0; y < H; y++) {
        const t = (y % size) / size;
        const row = Math.floor(y / size) * cols;
        for (let x = 0; x < cols; x++) {
          const a = row + x,
            b = row + ((x + 1) % cols);
          const left = mix(grid[a], grid[a + cols], t);
          const right = mix(grid[b], grid[b + cols], t);
          for (let j = 0; j < size; j++) noise[i++] += gain * mix(left, right, j / size);
        }
      }
    }
    return noise;
  }

  // 斜照的浅凹坑，坑缘高亮。跨越 180° 经线的部分绕回地图另一边。
  function crater(map, cx, cy, r, strength, frost = 0) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) {
      if (y < 0 || y >= H) continue;
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const dx = (x - cx) / r,
          dy = (y - cy) / r;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 1) continue;
        const rim = Math.max(0, 1 - Math.abs(d - 0.86) * 8);
        const shade = (dx + dy) * (d < 0.78 ? 43 : -35) + rim * 45 - 14;
        const i = (y * W + ((x + W) % W)) * 4;
        for (let j = 0; j < 3; j++) map[i + j] += strength * shade + frost;
      }
    }
  }

  // 以缓弯的折线表现冰裂带，较宽的暗色底部与错位高光表现深度。
  function fractures(ctx, rand, id) {
    const red = id === 'europa';
    const icy = id === 'enceladus';
    const count = red ? 100 : icy ? 58 : 24;
    for (let n = 0; n < count; n++) {
      const pole = icy && n < 4;
      const x0 = pole ? 140 : W * rand();
      const y0 = pole ? 225 + n * 8 : icy ? H * (0.35 + 0.6 * rand()) : H * rand();
      const a = pole ? -0.27 : id === 'phobos' ? 0.17 + rand() * 0.08 : rand() * TAU;
      let x = x0,
        y = y0,
        slope = a;
      const width = pole ? 2.4 : 0.25 + rand() ** 4 * 1.9;
      const path = new Path2D();
      path.moveTo(x, y);
      const steps = pole ? 45 : 12 + rand() * 50;
      for (let k = 0; k < steps; k++) {
        slope += (rand() - 0.5) * (pole ? 0.06 : 0.16);
        x += 4 * Math.cos(slope);
        y += 4 * Math.sin(slope);
        path.lineTo(x, y);
      }
      for (const shift of [0, -W, W]) {
        ctx.save();
        ctx.translate(shift, 0);
        ctx.strokeStyle = red ? '#8f431d83' : icy ? '#36789475' : '#332c343b';
        ctx.lineWidth = width;
        ctx.stroke(path);
        ctx.translate(0.4, width / 2);
        ctx.strokeStyle = '#fffef955';
        ctx.lineWidth = width / 2;
        ctx.stroke(path);
        ctx.restore();
      }
    }
  }

  // 火口、熔岩和喷发物形成不同颜色的斑块。边缘被地表噪声扰动。
  function volcanoes(data, field, rand) {
    for (let j = 0; j < 196; j++) {
      const r = j ? 1.5 + rand() ** 3 * 9 : 17;
      const x0 = j ? rand() * W : 237,
        y0 = j ? rand() * H : 139;
      const squash = 0.7 + rand() * 0.42;
      const tint = rand() > 0.35 ? [174, 48, 12] : [255, 224, 129];
      for (let y = Math.floor(y0 - r * 1.4); y < y0 + r * 1.4; y++) {
        if (y < 0 || y >= H) continue;
        for (let x = Math.floor(x0 - r * 1.4); x < x0 + r * 1.4; x++) {
          const p = y * W + ((x + W) % W);
          const d = Math.hypot(x - x0, (y - y0) / squash) / r + 0.41 * field[p] + rand() * 0.15;
          if (d > 1) continue;
          const lava = clamp(1.1 - 4 * Math.abs(d - 0.7));
          const vent = clamp((0.34 - d) * 7);
          for (let c = 0; c < 3; c++) {
            const old = data[p * 4 + c];
            const sediment = mix(old, tint[c], 0.55 * lava);
            data[p * 4 + c] = mix(sediment, 0.16 * old, 0.96 * vent);
          }
        }
      }
    }
  }

  function createTexture(id) {
    const rand = randomSource(id);
    const [low, high, count, maxRadius, grain] = styles[id];
    const dark = rgb(low),
      bright = rgb(high);
    const layer = document.createElement('canvas');
    layer.width = W;
    layer.height = H;
    const ctx = layer.getContext('2d', { willReadFrequently: true });
    const pixels = ctx.createImageData(W, H);
    const data = pixels.data;
    const field = relief(rand);
    const cloud = ['trape', 'trapf', 'trapg', 'proximal', 'trappist'].includes(id)
      ? relief(rand)
      : null;
    for (let i = 0; i < W * H; i++) {
      const x = i % W,
        y = Math.floor(i / W);
      const n = field[i],
        dy = (y - 128) / 128;
      let t = 0.55 + n;
      let tint = null,
        blend = 0;
      let rough = (rand() - 0.5) * grain * 2;
      if (id === 'titan') {
        t = 0.65 + n * 0.26 + dy * 0.17 + 0.108 * Math.sin(dy * 11 + n * 1.4);
      } else if (id === 'io') {
        t = 0.85 - Math.abs(n) * 0.92 - dy * dy * 0.38;
        tint = [244, 184, 29];
        blend = clamp(0.7 - Math.abs(n) * 3);
      } else if (id === 'europa') {
        t = 1 - Math.max(0, n - 0.05) * 1.9 - Math.abs(n) * 0.35;
      } else if (id === 'enceladus') {
        t = 0.88 + n * 0.58;
      } else if (id === 'triton') {
        t = 0.5 - dy * 0.6 + n;
        tint = [250, 223, 208];
        blend = clamp((dy + n * 0.58) * 2.6);
      } else if (id === 'miranda') {
        const wedge = Math.abs(x - 231) * 0.75 + (y - 120) + n * 6;
        if (Math.abs(wedge) < 35 && y > 64) t = 0.54 + 0.32 * Math.sin(1.2 * wedge) + n * 0.46;
      } else if (id === 'callisto') {
        const d = Math.hypot(x - 230, y - 114) + n * 3;
        if (d < 58) rough += Math.max(0, 22 * Math.sin(d * 1.2)) + 64 * Math.max(0, 1 - d / 15);
      } else if (id === 'charon') {
        tint = [130, 64, 43];
        blend = clamp((-dy + n * 0.3 - 0.33) * 5);
      } else if (id === 'pluto') {
        // 斯普特尼克平原一带的浅色心形轮廓。
        const a = (x - 251) / 33,
          b = (y - 127) / 32;
        const border = a * a + (b + 0.42 * Math.sqrt(Math.abs(a))) ** 2 - 0.65;
        tint = [249, 237, 209];
        blend = clamp(0.56 - 8 * (border + 0.2 * n));
        t = 0.87 + n * 1.16 - 0.64 * Math.exp(-dy * dy * 32);
      } else if (id === 'ganymede') {
        t = n < -0.06 ? 0.29 + n : 0.66 + n * 0.54;
        t += Math.max(0, Math.abs(dy) - 0.4);
      } else if (id === 'trappist') {
        // 自发光的星球，模拟恒星表面的明亮颗粒、暗斑与活动区。
        t = 0.87 - Math.abs(n) + cloud[i] * 0.61 + 0.19 * Math.sin(n * 31);
        tint = [106, 11, 9];
        blend = clamp((cloud[i] - 0.32) * 4.4);
      } else if (id === 'trapb') {
        tint = [254, 170, 71];
        blend = 0.85 * clamp(1 - 14 * Math.abs(n + 0.08));
        t -= 0.17;
      } else if (id === 'trapc') {
        t += 0.11 * Math.sin(dy * 16 + 8 * n);
      } else if (id === 'trapd') {
        t += 0.39 * Math.cos((TAU * x) / W) + 0.31 * Math.abs(dy);
      } else if (id === 'trape' || id === 'trapf' || id === 'trapg' || id === 'proximal') {
        // 示意性的地形与云层。各天体分开取样，以免纹样重复。
        const polar = Math.abs(dy) + n * 0.32;
        if (id === 'trape') {
          t = 0.41 + n * 1.58;
          if (n > 0.13) {
            tint = [152, 140, 91];
            blend = clamp((n - 0.13) * 38);
          }
        } else if (id === 'trapf') {
          t = 0.29 + n * 1.2 + polar * 0.9;
        } else if (id === 'trapg') {
          t = 0.54 + n * 0.71 + 0.17 * Math.sin(dy * 9 + n);
        } else {
          t = 0.54 + n * 0.87 - 0.26 * Math.cos((TAU * x) / W);
        }
        const pole = id === 'trapf' ? 0.26 : 0.53;
        const mist = id === 'trapg' ? 0.018 : 0.17;
        const white = Math.max(clamp((polar - pole) * 5), clamp((cloud[i] - mist) * 3));
        if (white > 0.1) {
          tint = [236, 244, 253];
          blend = white * 0.9;
        }
      } else if (id === 'traph') {
        t = 0.8 + n * 0.65;
      } else if (gas[id]) {
        // 纬向气流沿经度扭曲，叠入尺度较小的扰动，形成风暴的带状纹理。
        const phase = gas[id] * dy + n * 1.4 + 0.23 * Math.sin(((TAU * x) / W) * 3);
        t =
          0.51 +
          n * 0.45 +
          0.17 * Math.cos(phase) +
          0.15 * Math.sin(phase * 3) +
          0.091 * Math.sin(phase * 7 + n * 5) +
          0.048 * Math.cos(13 * phase);
        if (id === 'hd189') {
          tint = [152, 222, 255];
          blend = clamp((t - 0.7) * 2.8);
        } else if (id === 'wasp12b') {
          t += 0.22 * Math.cos(dy * 3);
          tint = [255, 129, 40];
          blend = 0.35;
        }
      }
      for (let c = 0; c < 3; c++) {
        const base = mix(dark[c], bright[c], clamp(t));
        data[i * 4 + c] = (tint ? mix(base, tint[c], blend) : base) + rough;
      }
      data[i * 4 + 3] = 255;
    }
    for (let j = 0; j < count; j++) {
      const r = 0.7 + rand() ** 5 * maxRadius;
      const y = id === 'enceladus' ? 123 * rand() : H * rand();
      const frost = id === 'callisto' ? rand() ** 3 * 116 : 0;
      crater(data, rand() * W, y, r, 0.3 + rand() * 0.73, frost);
    }
    if (id === 'phobos') crater(data, 224, 118, 33, 1.57);
    if (id === 'ceres') {
      crater(data, 241, 103, 12, 1.08);
      for (let n = 0; n < 12; n++) crater(data, 239 + rand() * 10, 102 + rand() * 4, 1.5, 1, 124);
    }
    if (id === 'io') volcanoes(data, field, rand);
    ctx.putImageData(pixels, 0, 0);
    if (['europa', 'enceladus', 'phobos', 'charon', 'ganymede'].includes(id)) {
      fractures(ctx, rand, id);
    }
    return ctx.getImageData(0, 0, W, H).data;
  }

  // 反向投影到球面并缓存正面法线和经纬度。小天体对不同方位施加不同半径。
  function geometry(size, id) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(size, size);
    const uv = new Uint32Array(size * size);
    const normal = new Float32Array(size * size * 3);
    const rand = randomSource(id);
    const phase = rand() * TAU;
    for (let y = 0, k = 0; y < size; y++) {
      for (let x = 0; x < size; x++, k++) {
        let nx = ((x + 0.5) * 2) / size - 1,
          ny = ((y + 0.5) * 2) / size - 1;
        if (rocks[id]) {
          const a = Math.atan2(ny, nx);
          let scale =
            0.88 +
            0.057 * Math.sin(a * 3 + phase) +
            0.043 * Math.cos(5 * a - phase) +
            0.019 * Math.sin(11 * a + phase) +
            0.009 * Math.cos(21 * a);
          if (id === 'comet') scale -= 0.24 * Math.sin(a) ** 18;
          nx /= scale;
          ny /= scale;
        }
        const z2 = 1 - nx * nx - ny * ny;
        if (z2 <= 0) continue;
        const nz = Math.sqrt(z2);
        normal[k * 3] = nx;
        normal[k * 3 + 1] = ny;
        normal[k * 3 + 2] = nz;
        const u = (0.5 + Math.atan2(nx, nz) / TAU) * W;
        const v = (0.5 + Math.asin(ny) / Math.PI) * H;
        uv[k] = Math.floor(v) * W + Math.floor(u);
        image.data[k * 4 + 3] = Math.min(255, z2 * size * 60 + 90);
      }
    }
    return { size, canvas, ctx, image, uv, normal };
  }

  function shade(surface, map, id, angle, light) {
    const { size, ctx, image, uv, normal } = surface;
    const turn = Math.round((-angle * W) / TAU) & (W - 1);
    if (turn === surface.turn && light === surface.light) return;
    surface.turn = turn;
    surface.light = light;
    const lx = Math.cos(light) * 0.84,
      ly = Math.sin(light) * 0.84;
    for (let k = 0; k < size * size; k++) {
      const z = normal[k * 3 + 2];
      if (!z) continue;
      const value = normal[k * 3] * lx + normal[k * 3 + 1] * ly + z * 0.5426;
      const tex = ((uv[k] & ~(W - 1)) | ((uv[k] + turn) & (W - 1))) * 4;
      if (id === 'trappist') {
        image.data[4 * k] = map[tex] * 0.83 + 73;
        image.data[4 * k + 1] = map[tex + 1] * (0.64 + 0.41 * z);
        image.data[4 * k + 2] = map[tex + 2] * (0.43 + 0.76 * z);
        continue;
      }
      const diffuse = (id === 'wasp12b' ? 0.48 : 0.18) + Math.sqrt(Math.max(0, value)) * 0.94;
      const rim = (1 - z) ** 2 * (id === 'titan' ? 83 : gas[id] || id === 'trape' ? 53 : 11);
      image.data[4 * k] = map[tex] * diffuse + rim * 0.64;
      image.data[4 * k + 1] = map[tex + 1] * diffuse + rim * 0.86;
      image.data[4 * k + 2] = map[tex + 2] * diffuse + rim;
    }
    ctx.putImageData(image, 0, 0);
  }

  // 用离屏画布分别构造近直线的离子尾和弯曲的尘埃尾，让透明度向两侧衰减。
  function cometTails() {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.createImageData(480, 320);
    const rand = randomSource('tail');
    for (let y = 0, p = 0; y < 320; y++) {
      for (let x = 0; x < 480; x++, p += 4) {
        const t = x / 480,
          v = (y - 96) / 90;
        const gas = 1.3 * Math.exp(-((v / (0.18 + 0.25 * t)) ** 2));
        const dust = Math.exp(-(((v - 1.28 * t * t) / (0.28 + 0.5 * t)) ** 2));
        const c = gas / (gas + dust || 1);
        pixels.data[p] = 244 - c * 135;
        pixels.data[p + 1] = 221 + c * 11;
        pixels.data[p + 2] = 182 + c * 73;
        pixels.data[p + 3] = 189 * (gas + dust) * (1 - t) ** 1.45 * (0.89 + 0.18 * rand());
      }
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas;
  }

  let plumes;
  function haze(ctx, id, r, light, tail) {
    if (id === 'comet' && tail > 0) {
      ctx.save();
      ctx.rotate(light + Math.PI);
      if (!plumes) plumes = cometTails();
      ctx.drawImage(plumes, 0, (-96 * r) / 90, r * tail, (320 * r) / 90);
      ctx.restore();
    }
    const width = id === 'titan' ? r * 1.12 : r * 2.2;
    const g = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, width);
    g.addColorStop(0, '#b9edeeb3');
    if (id === 'titan') g.addColorStop(0.76, '#94c7e982');
    g.addColorStop(1, '#72b4fe00');
    ctx.fillStyle = g;
    ctx.fillRect(-width, -width, 2 * width, 2 * width);
  }

  function redCorona() {
    const layer = document.createElement('canvas');
    layer.width = layer.height = 640;
    const ctx = layer.getContext('2d');
    ctx.translate(320, 320);
    const glow = ctx.createRadialGradient(0, 0, 93, 0, 0, 320);
    for (const [k, c] of [
      [0, '#ff6f25'],
      [0.08, '#ff3507a6'],
      [0.24, '#d9280b3c'],
      [0.6, '#ae260811'],
      [1, '#e9321c00'],
    ])
      glow.addColorStop(k, c);
    ctx.fillStyle = glow;
    ctx.fillRect(-320, -320, 640, 640);
    const rand = randomSource('trappist');
    ctx.strokeStyle = '#ff410847';
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 900; i++) {
      const phase = (i * TAU) / 900;
      const activity =
        0.52 +
        0.2 * Math.sin(phase * 5) +
        0.18 * Math.sin(phase * 13) +
        0.1 * Math.cos(phase * 29 + 0.37);
      const size = 22 * activity ** 3 + 6 * rand() + 2;
      ctx.beginPath();
      ctx.moveTo(99, 0);
      ctx.bezierCurveTo(99 + size, 3, 99 + size, size, 92, size * 1.1);
      ctx.stroke();
      ctx.rotate(TAU / 900);
    }
    return layer;
  }

  function draw(ctx, id, x, y, r, angle = 0, options = {}) {
    if (!(r > 0) || !Object.hasOwn(styles, id)) return;
    if (!cache.has(id)) cache.set(id, { map: createTexture(id) });
    const entry = cache.get(id);
    const transform = ctx.getTransform();
    const diameter = 2 * r * Math.hypot(transform.a, transform.b);
    const size = [40, 72, 128, 192, 288].find((s) => s >= diameter) || 384;
    if (entry.surface?.size !== size) entry.surface = geometry(size, id);
    const light = options.light ?? -2.59;
    const tilt = options.tilt ?? (rocks[id] ? -0.37 : -0.12);
    shade(entry.surface, entry.map, id, angle, light - tilt);
    ctx.save();
    ctx.translate(x, y);
    if (id === 'titan' || id === 'comet') haze(ctx, id, r, light, options.tail ?? 5);
    if (id === 'trappist') {
      if (!entry.glow) entry.glow = redCorona();
      ctx.save();
      ctx.rotate(angle);
      ctx.drawImage(entry.glow, -r * 3.2, -r * 3.2, r * 6.4, r * 6.4);
      ctx.restore();
    }
    if (id === 'wasp12b') {
      // 椭圆长轴随恒星方向改变。
      ctx.rotate(light);
      ctx.scale(1.09, 0.88);
      ctx.rotate(-light);
    }
    ctx.rotate(tilt);
    if (rocks[id]) ctx.scale(0.93 + 0.07 * Math.cos(2 * angle), rocks[id]);
    if (diameter < size * 0.6) ctx.imageSmoothingQuality = 'medium';
    ctx.drawImage(entry.surface.canvas, -r, -r, 2 * r, 2 * r);
    ctx.restore();
  }

  window.Satellites = Object.freeze({ draw });
})();
