'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const icons = {
    book: 'M3 5q4-2 9 0 5-2 9 0v15q-4-2-9 0-5-2-9 0z M12 5v15',
    muted: 'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
    volume: 'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6m3-9q6 6 0 12',
    expand: 'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5',
    contract: 'M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5',
    arrow: 'M3 12h18m-7-7 7 7-7 7',
    left: 'M20 12H4m7 7-7-7 7-7',
    right: 'm9 6 6 6-6 6',
    close: 'm5 5 14 14M19 5 5 19',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    pause: 'M6 4h3v16H6zM15 4h3v16h-3z',
    play: 'M6 4v16l14-8z',
    target: 'M12 3a9 9 0 1 0 .01 0M12 1v4m0 14v4M1 12h4m14 0h4M12 10a2 2 0 1 0 .01 0',
    mouse: 'M5 9a7 7 0 1 1 14 0v6a7 7 0 0 1-14 0z M12 6v4',
    move: 'M12 2v20m-3-17 3-3 3 3m-6 14 3 3 3-3M2 12h20M5 9l-3 3 3 3m14-6 3 3-3 3',
    help: 'M12 2a10 10 0 1 0 .01 0 M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2m0 3v.1',
    lab: 'M9 3h6M10 3v6l-6 10q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',
    star: 'm12 2 3 6.6 7 .9-5.2 5 1.4 7-6.2-3.4-6.2 3.4 1.4-7-5.2-5 7-.9z',
    pen: 'm4 16 13-13 4 4-13 13-5 1z M14 6l4 4',
  };
  function icon(name) {
    return (
      '<svg viewBox="0 0 24 24" aria-hidden="true" fill="' +
      (['play', 'pause'].includes(name) ? 'currentColor' : 'none') +
      '" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      icons[name] +
      '"/></svg>'
    );
  }
  all('[data-icon]').forEach((el) => {
    el.innerHTML = icon(el.dataset.icon);
  });
  const pressed = (el, on) => el.setAttribute('aria-pressed', String(on));
  function symbol(id, key, label) {
    const b = $(id);
    b.querySelector('i').innerHTML = icon(key);
    b.title = label;
    b.setAttribute('aria-label', label);
  }

  const { objects, stages, orbits } = Atlas;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = {
    level: 0,
    time: 0,
    speed: 1,
    paused: reduced,
    hover: null,
    experiment: false,
    locked: true,
    fixed: 0,
  };
  const root = $('universe'),
    canvas = $('space'),
    drawer = $('drawer');
  const scene = createScene(canvas, state);
  let flight = null,
    last = performance.now(),
    timer,
    activeId,
    filter = 'all',
    lastPoints;
  const markers = new Map(),
    pointers = new Map();
  function say(text) {
    clearTimeout(timer);
    $('notice').textContent = text;
    $('notice').classList.add('on');
    timer = setTimeout(() => $('notice').classList.remove('on'), 2400);
  }
  function hover(id) {
    if (flight || drawer.open) id = null;
    markers.get(state.hover)?.classList.remove('active');
    state.hover = id;
    markers.get(id)?.classList.add('active');
    canvas.style.cursor = id ? 'pointer' : pointers.size ? 'grabbing' : 'grab';
  }

  // 只在切换层级时创建 DOM。锚点每帧跟随投影位置，文字大小与相机倍率无关。
  const layers = [
    ['m31', 'm33', 'milky'],
    ['core', 'solar'],
    ['sun', ...orbits.map((p) => p.id)],
    ['earth', 'moon'],
  ];
  function buildMarkers() {
    markers.clear();
    $('markers').replaceChildren();
    for (const id of layers[state.level]) {
      const obj = objects[id],
        goal = stages[state.level].goal === id;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mark' + (goal ? ' goal' : '');
      b.dataset.id = id;
      b.setAttribute('aria-label', goal ? '进入' + stages[state.level + 1].title : '查看' + obj.name);
      b.innerHTML =
        '<span class="pin"></span><span class="tag"><span>' +
        obj.name +
        (goal && state.level < 2 ? '<small>' + obj.en + '</small>' : '') +
        '</span>' +
        (goal ? '<i>' + icon('right') + '</i>' : '') +
        '</span>';
      b.onpointerenter = b.onfocus = () => hover(id);
      b.onpointerleave = b.onblur = () => hover(null);
      b.onclick = () => choose(id);
      $('markers').append(b);
      markers.set(id, b);
    }
  }

  function syncLabels(points) {
    const used = [];
    const goal = stages[state.level].goal;
    const order = (p) => (p.id === goal ? 0 : p.id === state.hover ? 1 : 2);
    const sorted = [...points].sort((a, b) => order(a) - order(b));
    for (const item of sorted) {
      const { id, x, y, kind, below } = item;
      const el = markers.get(id);
      if (!el) continue;
      if (kind && !el.classList.contains(kind)) el.classList.add(kind);
      el.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
      const width = id === goal ? 73 : objects[id].name.length * 15 + 14;
      const H = innerHeight,
        W = innerWidth;
      let offset = below,
        hidden = false;
      if (kind !== 'major') {
        const top = scene.portrait ? 100 : 66,
          bottom = scene.portrait ? H * 0.7 : H - 70;
        const dx = state.level === 2 && scene.portrait ? 2 : 6;
        const fits = (dy) => {
          const mid = y + dy + 14;
          return (
            mid < bottom &&
            mid > top &&
            !used.some((u) => Math.abs(u.y - mid) < 27 && Math.abs(u.x - x) < (u.w + width) / 2) &&
            !points.some(
              (p) =>
                p !== item &&
                Math.abs(p.x - x) < p.rx + width / 2 + dx &&
                Math.abs(p.y - mid) < p.ry + 11
            )
          );
        };
        if (!fits(offset)) {
          if (fits(-below - 28)) offset = -below - 28;
          else if (id !== goal && id !== state.hover && state.level === 2) hidden = true;
        }
        if (!hidden) used.push({ x, y: y + offset + 14, w: width });
      }
      el.hidden = hidden || x < -100 || x > W + 100 || y < -80 || y > H + 80;
      if (!hidden) el.style.setProperty('--below', offset + 'px');
      if (kind === 'major') el.classList.toggle('flip', x > W - (scene.portrait ? 153 : 195));
    }
  }
  function captions() {
    const s = stages[state.level];
    $('number').textContent = '0' + (state.level + 1);
    $('english').textContent = s.en;
    $('title').textContent = s.title;
    $('caption').textContent = !state.experiment
      ? s.caption
      : state.locked
        ? '青色箭头标出月球正面。\n自转一圈，也公转一圈。'
        : '橙色箭头朝向不变。\n地球会看到不同的月面。';
    $('next').hidden = !s.goal;
    if (s.goal) $('next').querySelector('span').textContent = '进入' + stages[state.level + 1].title;
    $('reading').querySelector('span').textContent = s.scale + '  ·  示意';
    $('experiment').hidden = state.level !== 3;
    $('experiment').querySelector('span').textContent = state.experiment
      ? '退出实验'
      : '潮汐锁定实验';
    pressed($('experiment'), state.experiment);
    $('modes').hidden = !state.experiment;
    pressed($('syncSpin'), state.locked);
    pressed($('stopSpin'), !state.locked);
    root.classList.toggle('experiment', state.experiment);
    root.dataset.stage = state.level;
    all('[data-level]').forEach((b) => {
      if (+b.dataset.level === state.level) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
  }
  function zoomText() {
    $('zoom').value = Math.round(scene.camera.z * 100) + '%';
    $('minus').disabled = scene.camera.z <= 0.55;
    $('plus').disabled = scene.camera.z >= 3;
  }
  function installLevel(level) {
    state.level = level;
    state.time = 0;
    state.experiment = false;
    state.locked = true;
    scene.reset();
    zoomText();
    captions();
    buildMarkers();
  }
  function go(level) {
    if (level < 0 || level > 3 || flight) return;
    if (level === state.level) {
      scene.reset();
      zoomText();
      return;
    }
    hover(null);
    if (reduced) {
      installLevel(level);
      return;
    }
    const anchor = scene.hits.find((p) => p.id === stages[state.level].goal) || scene.center;
    flight = {
      level,
      anchor,
      forward: level > state.level,
      start: performance.now(),
      out: true,
      progress: 0,
      p: 0,
    };
    root.classList.add('flying');
  }
  function choose(id) {
    if (!id || flight) return;
    if (id === stages[state.level].goal) go(state.level + 1);
    else detail(id);
  }
  function frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    if (flight) {
      const f = flight;
      f.progress = Math.min(1, Math.max(0, (now - f.start) / 1280));
      if (f.progress >= 0.5 && f.out) {
        f.out = false;
        installLevel(f.level);
      }
      f.p = f.out ? f.progress * 2 : 1 - (2 - 2 * f.progress) ** 3;
      if (f.progress > 0.76) root.classList.remove('flying');
      if (f.progress === 1) flight = null;
    } else if (!state.paused && !drawer.open) state.time += dt * state.speed;
    state.frozen = state.paused || drawer.open;
    const hits = scene.tick(flight, dt);
    if (!flight && lastPoints !== hits) {
      syncLabels(hits);
      lastPoints = hits;
    }
    requestAnimationFrame(frame);
  }
  stages.forEach((s, n) => {
    if (n) $('route').append(document.createElement('b'));
    const b = document.createElement('button');
    b.dataset.level = n;
    b.textContent = n ? s.title : '宇宙';
    b.onclick = () => go(n);
    $('route').append(b);
  });
  $('brand').onclick = () => go(0);
  $('next').onclick = () => go(state.level + 1);
  $('experiment').onclick = () => {
    state.experiment = !state.experiment;
    state.locked = true;
    captions();
  };
  $('syncSpin').onclick = () => {
    state.locked = true;
    captions();
  };
  $('stopSpin').onclick = () => {
    if (state.locked) state.fixed = scene.moonPhase(state.time) + Math.PI;
    state.locked = false;
    captions();
  };
  function play(paused) {
    state.paused = paused;
    root.classList.toggle('paused', paused);
    symbol('play', paused ? 'play' : 'pause', paused ? '继续运动（空格）' : '暂停运动（空格）');
  }
  $('play').onclick = () => play(!state.paused);
  const speeds = all('[data-speed]');
  speeds.forEach(
    (b) =>
      (b.onclick = () => {
        state.speed = +b.dataset.speed;
        speeds.forEach((el) => pressed(el, el === b));
        if (state.paused) play(false);
      })
  );

  // 单指 / 鼠标拖动与双指缩放共用 Pointer Events。移动超过阈值后不触发天体点击。
  let drag = false,
    origin;
  const distance = () => {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  function magnify(k, x, y) {
    if (flight) return;
    scene.zoom(k, x, y);
    zoomText();
  }
  canvas.onpointerdown = (e) => {
    if (flight || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    const p = { x: e.clientX, y: e.clientY };
    if (!pointers.size) {
      origin = p;
      drag = false;
    } else drag = true;
    pointers.set(e.pointerId, p);
  };
  canvas.onpointermove = (e) => {
    const x = e.clientX,
      y = e.clientY,
      old = pointers.get(e.pointerId);
    if (!old) {
      if (!pointers.size) hover(scene.hit(x, y));
      return;
    }
    if (Math.hypot(x - origin.x, y - origin.y) > 5) drag = true;
    const d = pointers.size === 2 ? distance() : null;
    pointers.set(e.pointerId, { x, y });
    if (!drag) return;
    hover(null);
    if (d) {
      const [a, b] = [...pointers.values()];
      magnify(distance() / d, (a.x + b.x) / 2, (a.y + b.y) / 2);
    } else if (pointers.size === 1) scene.pan(x - old.x, y - old.y);
  };
  canvas.onpointerup = (e) => {
    if (!pointers.delete(e.pointerId)) return;
    if (!drag && !pointers.size) choose(scene.hit(e.clientX, e.clientY));
    if (e.pointerType === 'touch') hover(null);
  };
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId);
  canvas.onpointerleave = () => hover(null);
  canvas.onwheel = (e) => {
    e.preventDefault();
    magnify(Math.exp(-Math.sign(e.deltaY) * 0.125), e.clientX, e.clientY);
  };
  $('minus').onclick = () => magnify(0.8);
  $('plus').onclick = () => magnify(1.25);
  $('reset').onclick = () => {
    scene.reset();
    zoomText();
    hover(null);
  };
  window.addEventListener('resize', () => {
    scene.resize();
    zoomText();
  });
  document.addEventListener('keydown', (e) => {
    if (drawer.open || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ' && e.target.matches('button:focus-visible') && e.target !== $('play')) return;
    const actions = {
      ' ': () => $('play').click(),
      '+': () => $('plus').click(),
      '=': () => $('plus').click(),
      '-': () => $('minus').click(),
      r: () => $('reset').click(),
      Escape: () => go(state.level - 1),
      ArrowLeft: () => go(state.level - 1),
      ArrowRight: () => go(state.level + 1),
    };
    const key = e.key === 'R' ? 'r' : e.key;
    if (/^[1-4]$/.test(key)) go(Number(key) - 1);
    else if (Object.hasOwn(actions, key)) {
      e.preventDefault();
      actions[key]();
    }
  });

  // 仅存储固定条目 ID、布尔标记和短文本。外部输入始终通过文本接口回显。
  const storageKey = 'stellar-atlas-v1';
  const records = Object.fromEntries(
    Object.keys(objects).map((id) => [id, { star: false, note: '' }])
  );
  let local = true;
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || '{}');
    for (const id of Object.keys(records)) {
      if (typeof data?.[id]?.note === 'string')
        records[id] = { star: data[id].star === true, note: data[id].note.slice(0, 120) };
    }
  } catch {
    local = false;
  }
  function store() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(records));
      local = true;
    } catch {
      local = false;
    }
    $('saved').textContent = local ? '已保存在本机' : '存储不可用，仅本次保留';
  }
  function panel(id, title) {
    hover(null);
    for (const key of ['detail', 'library', 'guide']) $(key).hidden = key !== id;
    $('back').hidden = id !== 'detail';
    $('panelTitle').textContent = title;
    if (!drawer.open) drawer.showModal();
    $('pages').scrollTop = 0;
    $('close').focus({ preventScroll: true });
  }
  function library() {
    panel('library', '天体图鉴');
    all('[data-filter]').forEach((b) => pressed(b, b.dataset.filter === filter));
    $('list').replaceChildren();
    for (const [id, obj] of Object.entries(objects)) {
      const row = records[id];
      if (filter !== 'all' && !row[filter]) continue;
      const b = document.createElement('button');
      b.className = 'entry';
      b.innerHTML =
        '<canvas width="132" height="132"></canvas><b>' +
        obj.name +
        '<small>' +
        obj.en +
        '</small></b>' +
        (row.note ? '<i>' + icon('pen') + '</i>' : '') +
        (row.star ? '<i class="filled">' + icon('star') + '</i>' : '') +
        '<i>' +
        icon('right') +
        '</i>';
      scene.thumbnail(b.firstChild, id);
      b.onclick = () => detail(id);
      $('list').append(b);
    }
    if (!$('list').childElementCount) {
      const p = document.createElement('p');
      p.textContent =
        filter === 'star'
          ? '还没有收藏。打开任意天体，点亮星标即可收藏。'
          : '还没有观测笔记。进入天体详情，记录你的发现。';
      $('list').append(p);
    }
  }
  function favorite() {
    const on = records[activeId].star;
    pressed($('star'), on);
    $('star').querySelector('span').textContent = on ? '已收藏' : '收藏';
  }
  function detail(id) {
    activeId = id;
    const obj = objects[id];
    panel('detail', '天体详情');
    scene.thumbnail($('portrait'), id);
    $('bodyName').textContent = obj.name;
    $('latin').textContent = obj.en;
    $('bio').textContent = obj.bio;
    $('spec').innerHTML = obj.facts
      .map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>')
      .join('');
    $('note').value = records[id].note;
    $('limit').textContent = $('note').value.length + ' / 120';
    $('saved').textContent = local ? '仅存于当前浏览器' : '存储不可用，仅本次保留';
    favorite();
  }
  $('note').oninput = () => {
    $('limit').textContent = $('note').value.length + ' / 120';
    $('saved').textContent = '尚未保存';
  };
  $('notes').onsubmit = (e) => {
    e.preventDefault();
    records[activeId].note = $('note').value.trim();
    store();
    $('note').value = records[activeId].note;
    $('limit').textContent = $('note').value.length + ' / 120';
  };
  $('star').onclick = () => {
    const row = records[activeId];
    row.star = !row.star;
    favorite();
    store();
    if ($('note').value !== row.note) $('saved').textContent = '笔记尚未保存';
  };
  all('[data-filter]').forEach(
    (b) =>
      (b.onclick = () => {
        filter = b.dataset.filter;
        library();
      })
  );
  $('atlas').onclick = () => {
    filter = 'all';
    library();
  };
  $('back').onclick = library;
  $('close').onclick = () => drawer.close();
  drawer.onclick = (e) => {
    if (e.clientX < drawer.getBoundingClientRect().left) drawer.close();
  };
  $('help').onclick = () => panel('guide', '操作指南');

  const music = $('bgm');
  music.volume = 0.57;
  $('sound').onclick = async () => {
    if (music.paused) {
      try {
        await music.play();
      } catch {
        say('当前浏览器无法播放音乐');
        return;
      }
    } else music.pause();
    pressed($('sound'), !music.paused);
    symbol(
      'sound',
      music.paused ? 'muted' : 'volume',
      music.paused ? '开启环境音乐' : '关闭环境音乐'
    );
  };
  if (!document.fullscreenEnabled) $('full').hidden = true;
  $('full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      say('浏览器不支持当前全屏操作');
    }
  };
  document.onfullscreenchange = () =>
    symbol(
      'full',
      document.fullscreenElement ? 'contract' : 'expand',
      document.fullscreenElement ? '退出全屏' : '进入全屏'
    );
  Planets.ready.then((ok) => {
    if (!ok) say('贴图读取失败，已启用简化显示');
  });
  installLevel(0);
  play(state.paused);
  requestAnimationFrame(frame);
})();
