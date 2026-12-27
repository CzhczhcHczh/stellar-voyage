'use strict';
// 在同一套坐标中绘制真实贴图、模拟天体和对照图标。所有函数使用调用者提供的时间。
window.SpaceArt = (() => {
  const { PI, sin, cos, max, min, sqrt } = Math,
    tau = PI * 2;
  const sources = {};
  let version = 0;
  for (const name of ['sky', 'milky-way', 'web', 'galaxies', 'nebulae']) {
    const img = new Image();
    img.onload = () => version++;
    img.src = 'assets/space/' + name + '.png';
    sources[name] = img;
  }
  function seed(s) {
    let x = 257;
    for (const a of s) x = (x * 17 + a.charCodeAt(0)) >>> 0;
    return () => (x = (Math.imul(1664525, x) + 1013904223) >>> 0) / 4294967296;
  }
  const textures = new Map();
  function texture(id, size, build) {
    if (textures.has(id)) return textures.get(id);
    const node = document.createElement('canvas');
    node.width = node.height = size;
    const c = node.getContext('2d');
    c.translate(size / 2, size / 2);
    c.scale(size / 2, size / 2);
    build(c, seed(id));
    textures.set(id, node);
    return node;
  }
  function glow(c, x, y, r, rgb, power = 1) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    for (const [d, a] of [
      [0, 1],
      [0.16, 0.66],
      [0.45, 0.19],
      [1, 0],
    ])
      g.addColorStop(d, 'rgba(' + rgb + ',' + power * a + ')');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function sheet(c, file, n, x, y, r) {
    const img = sources[file];
    if (!img.naturalWidth) return;
    const cols = file === 'nebulae' ? 3 : file === 'galaxies' ? 2 : 1;
    const sw = img.naturalWidth / cols,
      sh = img.naturalHeight / (cols === 1 ? 1 : 2);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.drawImage(
      img,
      (n % cols) * sw + 0.5,
      Math.floor(n / cols) * sh + 0.5,
      sw - 1,
      sh - 1,
      x - r,
      y - r,
      2 * r,
      2 * r
    );
    c.restore();
  }
  function starfield(c, id, r, stellar = false) {
    const textureId = stellar ? 'stars' + id : 'cluster' + id;
    const img = texture(textureId, 900, (b, rnd) => {
      b.globalCompositeOperation = 'lighter';
      const heat = stellar && id !== 'tuc' ? '70,145,254' : '242,167,86';
      glow(b, 0, 0, 0.96, heat, 0.24);
      glow(b, 0, 0, 0.44, '154,205,255', 0.38);
      for (let i = 0; i < (stellar ? 6000 : 500); i++) {
        const a = tau * rnd(),
          d = rnd() ** 1.6 * 0.95,
          x = cos(a) * d,
          y = sin(a) * d * (stellar ? 1 : 0.74),
          p = rnd(),
          k = stellar ? 0.001 + p ** 6 * 0.004 : 0.0014 + p ** 6 * 0.009;
        b.save();
        b.translate(x, y);
        b.rotate(rnd() * PI);
        if (!stellar) b.scale(1, 0.2 + rnd() * 0.75);
        b.fillStyle = rnd() > 0.45 ? '#ffdbac' : '#bee0ff';
        b.globalAlpha = 0.35 + 0.61 * rnd();
        b.beginPath();
        b.arc(0, 0, k, 0, tau);
        b.fill();
        if (!stellar || p > 0.96) glow(b, 0, 0, k * 5, rnd() > 0.45 ? heat : '163,210,255', 0.59);
        b.restore();
      }
    });
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.drawImage(img, -r, -r, 2 * r, 2 * r);
    c.restore();
  }
  function cmb(c, r, t) {
    const img = texture('microwave', 800, (b, rnd) => {
      b.fillStyle = '#24487e';
      b.fillRect(-1, -1, 2, 2);
      for (let i = 0; i < 9000; i++) {
        let p = rnd(),
          k = 0.015 + rnd() * 0.078;
        const color =
          p > 0.62 ? '226,77,32' : p > 0.46 ? '255,225,159' : p > 0.26 ? '120,203,248' : '13,43,134';
        glow(b, 2 * rnd() - 1, 2 * rnd() - 1, k, color, 0.86);
      }
    });
    c.save();
    c.beginPath();
    c.ellipse(0, 0, r, r * 0.54, 0, 0, tau);
    c.clip();
    const shift = (t * 0.005) % 1;
    c.drawImage(img, -r + 2 * r * shift, -r * 0.54, 2 * r, 1.08 * r);
    c.drawImage(img, -3 * r + 2 * r * shift, -r * 0.54, 2 * r, 1.08 * r);
    c.restore();
  }
  const neb = {
    crab: 1,
    orion: 0,
    eagle: 3,
    ring: 2,
    pleiades: 5,
    tarantula: 4,
    ngc604: 4,
    helix: 2,
    horse: 0,
  };
  const elliptic = ['m84', 'm49', 'ngc4874', 'ngc4889', 'ngc1399', 'ngc5195', 'm32', 'm110'];
  function galaxy(c, id, r, t) {
    c.rotate(t * 0.009);
    if (elliptic.includes(id)) {
      c.rotate(-0.36);
      c.scale(1, id === 'm110' ? 0.49 : 0.78);
      c.save();
      c.globalCompositeOperation = 'lighter';
      glow(c, 0, 0, r, '249,180,110', 0.63);
      glow(c, 0, 0, r * 0.39, '252,216,165', 0.85);
      glow(c, 0, 0, r * 0.12, '255,255,236');
      c.restore();
      c.globalAlpha *= 0.37;
      starfield(c, id, r * 0.95, true);
    } else if (['m87', 'm31', 'whirlpool'].includes(id)) {
      sheet(c, 'galaxies', { m87: 2, m31: 0, whirlpool: 1 }[id], 0, 0, r);
    } else if (['lmc', 'smc', 'jades', 'gnz', 'm82'].includes(id)) {
      if (id === 'smc') {
        c.rotate(1.4);
        c.scale(0.67, 1);
      }
      if (id === 'm82') {
        glow(c, 0, 0, r * 0.6, '248,71,46', 0.76);
        c.rotate(0.19);
        c.scale(1, 0.46);
      }
      if (id === 'gnz' || id === 'jades') {
        c.rotate(id === 'gnz' ? 1.24 : -0.13);
        glow(c, 0, 0, r, '220,56,14', 0.78);
        c.globalAlpha *= 0.52;
      }
      sheet(c, 'galaxies', 3, 0, 0, r);
    } else if (id === 'm104') {
      c.rotate(-0.24);
      glow(c, 0, 0, r * 0.78, '255,208,148', 0.8);
      glow(c, 0, 0, r * 0.38, '255,255,236', 0.93);
      c.scale(1, 0.23);
      sheet(c, 'milky-way', 0, 0, 0, r);
      c.strokeStyle = '#311d1ab8';
      c.lineWidth = r * 0.14;
      c.beginPath();
      c.ellipse(0, 0, 0.9 * r, 0.6 * r, 0, 0, PI);
      c.stroke();
    } else {
      c.rotate(id === 'm33' ? 0.78 : -0.35);
      c.scale(1, id === 'core' ? 0.93 : id === 'm81' ? 0.55 : id === 'milky' ? 0.71 : 0.86);
      c.rotate(t * 0.01 + (id === 'ngc1365' ? 1.15 : -0.37));
      sheet(c, 'milky-way', 0, 0, 0, r);
    }
  }
  const starColors = {
    sirius: '122,177,255',
    siriusb: '177,213,255',
    proxima: '255,82,36',
    betelgeuse: '253,84,22',
    andromedastar: '255,211,137',
    eta: '110,143,252',
  };
  function star(c, id, r, t) {
    const rgb = starColors[id];
    if (id === 'andromedastar') r *= 0.89 + 0.11 * sin(t * 2);
    const body = texture('stellar' + id, 640, (b, rnd) => {
      b.beginPath();
      b.arc(0, 0, 1, 0, tau);
      b.clip();
      const g = b.createRadialGradient(-0.2, -0.22, 0.02, 0, 0, 1);
      g.addColorStop(0, 'white');
      g.addColorStop(0.36, 'rgb(' + rgb + ')');
      g.addColorStop(0.94, 'rgb(' + rgb + ')');
      g.addColorStop(1, '#fff0dc');
      b.fillStyle = g;
      b.fillRect(-1, -1, 2, 2);
      for (let n = 0; n < 18000; n++) {
        const x = rnd() * 2 - 1,
          y = rnd() * 2 - 1;
        b.globalAlpha = 0.09 + rnd() * 0.22;
        b.fillStyle = rnd() > 0.57 ? '#fffbe8' : '#270615';
        b.fillRect(x, y, 0.002 + rnd() * 0.019, 0.003 + rnd() * 0.011);
      }
      b.globalAlpha = 0.46;
      for (let n = 0; n < 99; n++)
        glow(
          b,
          rnd() * 2 - 1,
          rnd() * 2 - 1,
          rnd() * 0.15 + 0.014,
          rnd() > 0.6 ? '255,251,230' : '118,35,11',
          0.39
        );
    });
    c.save();
    c.globalCompositeOperation = 'lighter';
    glow(c, 0, 0, r * 2.34, rgb, 0.86);
    c.rotate(t * 0.046);
    for (let j = 0; j < 72; j++) {
      const theta = j * 2.4 + 0.027 * sin(j + t);
      const size = r * (0.1 + 0.13 * (sin(j * 3 + 1 + t * 0.9) + 1));
      glow(c, cos(theta) * r * 0.95, sin(theta) * r * 0.95, size, rgb, 0.68);
    }
    c.restore();
    c.rotate(t * 0.052);
    c.drawImage(body, -r, -r, 2 * r, 2 * r);
  }
  const compact = [
    'sgr',
    'm87bh',
    'cygx1',
    'm31bh',
    'imblack',
    'quasar',
    'pulsar',
    'magnetar',
    'primordial',
    'far',
    'vela',
  ];
  function paint(c, id, x, y, r, t = 0, options = {}) {
    if (!(r > 0)) return;
    const obj = Catalog.objects[id];
    c.save();
    c.translate(x, y);
    if (compact.includes(id)) Compact.draw(c, id, 0, 0, r, t, options);
    else if (id === 'cmb') cmb(c, r, t);
    else if (['cosmos', 'web', 'laniakea'].includes(id)) {
      const im = sources.web;
      if (im.naturalWidth) {
        c.save();
        c.beginPath();
        c.arc(0, 0, r, 0, tau);
        c.clip();
        c.drawImage(im, -2.2 * r, -r, 3.56 * r, 2 * r);
        c.restore();
      }
    } else if (['smacs', 'bullet', 'virgo', 'fornax', 'coma', 'local'].includes(id)) {
      c.rotate(t * 0.012);
      if (id === 'bullet') {
        for (const f of [-1, 1]) {
          glow(c, r * f * 0.37, 0, r * 0.66, '68,147,255', 0.64);
          glow(c, r * f * 0.21, 0, r * 0.45, '255,60,96', 0.66);
          c.save();
          c.translate(r * f * 0.46, 0);
          starfield(c, 'bullet', r * 0.62);
          c.restore();
        }
      } else {
        starfield(c, id, r);
        if (id === 'smacs')
          for (let j = 0; j < 13; j++) {
            c.strokeStyle = j % 2 ? '#ffb08296' : '#a7dbf7a1';
            c.lineWidth = r * 0.008;
            c.beginPath();
            c.arc(0, 0, r * (0.45 + 0.33 * sin(j)), j * 1.7, j * 1.7 + 0.44);
            c.stroke();
          }
      }
    } else if (id in neb) {
      c.save();
      if (id === 'helix') c.scale(1, 0.8);
      if (id === 'ngc604') c.rotate(-1.85);
      if (id === 'horse') c.rotate(-0.2);
      c.rotate(0.024 * sin(t * 0.22));
      sheet(c, 'nebulae', neb[id], 0, 0, r);
      if (id === 'horse') {
        c.scale(r, r);
        c.fillStyle = '#120d1af2';
        c.shadowBlur = 12;
        c.shadowColor = '#fff2d9';
        c.beginPath();
        c.moveTo(-0.59, 0.51);
        c.bezierCurveTo(0.04, 0.4, -0.28, -0.5, 0.04, -0.41);
        c.bezierCurveTo(0.11, -0.27, 0.59, -0.42, 0.39, -0.11);
        c.quadraticCurveTo(0.28, -0.04, 0.13, -0.08);
        c.bezierCurveTo(0.01, 0.43, 0.44, 0.32, 0.42, 0.64);
        c.quadraticCurveTo(0, 0.85, -0.59, 0.51);
        c.fill();
      }
      c.restore();
    } else if (['pic', 'tuc', 'r136'].includes(id)) {
      c.rotate(t * 0.01);
      starfield(c, id, r, true);
    } else if (obj.cat === '星系') galaxy(c, id, r, t);
    else if (starColors[id]) star(c, id, r, t);
    else if (id === 'pair' || id === 'solar') {
      const sun = id === 'solar';
      Planets.draw(c, sun ? 'sun' : 'earth', 0, 0, r * (sun ? 0.32 : 0.63), t * 0.2);
      if (!sun) Planets.draw(c, 'moon', 0.73 * r, -0.37 * r, r * 0.18, t * 0.3);
      else
        for (let j = 0; j < 5; j++) {
          const d = r * (0.52 + j * 0.105);
          c.strokeStyle = '#96b7d388';
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(0, 0, d, d * 0.64, -0.29, 0, tau);
          c.stroke();
          Planets.draw(c, Atlas.orbits[j].id, cos(j * 3.4) * d, sin(j * 3.4) * d * 0.64, r * 0.07, t);
        }
    } else if (SatelliteData[id] || Exoplanets[id] || id === 'proximal')
      Satellites.draw(c, id, 0, 0, r, t * 0.27, options);
    else
      Planets.draw(
        c,
        id,
        0,
        0,
        r,
        t *
          (id === 'sun'
            ? 0.077
            : id === 'moon'
              ? 0.13
              : id === 'venus' || id === 'uranus'
                ? -0.24
                : 0.28),
        options
      );
    c.restore();
  }
  return {
    paint,
    starfield,
    glow,
    sources,
    compact,
    seed,
    get version() {
      return version;
    },
  };
})();
