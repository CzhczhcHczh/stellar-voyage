'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const icons = {
    hole: 'M20 11a8 8 0 1 1-4-6m-7 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 11c-12 11 7 4 12 1s8-8 1-6',
    info: 'M12 2a10 10 0 1 0 .01 0M12 11v6m0-10v.5',
    map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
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

  const { objects, children, tours, guides, label, shortcuts, nearby, destination, groups } = Catalog;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = {
    id: 'cosmos',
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
  const scene = createScene(canvas, state),
    history = [];
  let flight = null,
    last = performance.now(),
    timer,
    activeId,
    filter = 'all',
    lastPoints;
  const markers = new Map(),
    pointers = new Map();
  function say(message) {
    clearTimeout(timer);
    $('notice').textContent = message;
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
  const shortNames = {
    sgr: '人马座 A* 黑洞',
    cygx1: '天鹅座 X-1',
    m31bh: '中心黑洞',
    m87bh: 'M87* 黑洞',
    pulsar: '脉冲星',
    ngc604: 'NGC 604',
    primordial: '原初黑洞',
    laniakea: '拉尼亚凯亚',
    smacs: 'SMACS 0723',
  };
  const fieldName = (id) =>
    state.id === 'holes' && id === 'm31bh'
      ? '仙女座黑洞'
      : state.id === 'trappist'
        ? id.slice(-1)
        : shortNames[id] || label(id);
  const subtitle = (id) => {
    if (state.id === 'holes')
      return {
        cygx1: '恒星级',
        sgr: '超大质量',
        m87bh: '超大质量',
        imblack: '中等质量候选',
        primordial: '理论假说',
        m31bh: '超大质量',
      }[id];
    if (state.id === 'cosmos')
      return { laniakea: '超星系团', smacs: '引力透镜', quasar: '活动星系核', cmb: '早期宇宙' }[id];
    if (tours[state.id]) return objects[id].type;
    return '';
  };
  function buildMarkers() {
    markers.clear();
    $('markers').replaceChildren();
    for (const id of children(state.id)) {
      const b = document.createElement('button');
      b.className = 'mark';
      b.dataset.id = id;
      b.setAttribute('aria-label', '飞往' + objects[destination(state.id, id)].name);
      const sub = subtitle(id);
      b.innerHTML =
        '<span class="pin"></span><span class="tag"><span>' +
        fieldName(id) +
        (sub ? '<small>' + sub + '</small>' : '') +
        '</span><i>' +
        icon('right') +
        '</i></span>';
      b.onpointerenter = b.onfocus = () => hover(id);
      b.onpointerleave = b.onblur = () => hover(null);
      b.onclick = () => choose(id);
      $('markers').append(b);
      markers.set(id, b);
    }
  }
  function syncLabels(points) {
    const W = innerWidth,
      H = innerHeight,
      mobile = scene.portrait;
    const used = [];
    const dense = ['solar', 'trappist', 'jupiter', 'saturn', 'pair', 'mars', 'proxima'].includes(
      state.id
    );
    const order = (p) => (p.id === state.hover ? 0 : p.id === children(state.id)[0] ? 1 : 2);
    for (const p of [...points].sort((a, b) => order(a) - order(b))) {
      const { id, x, y, below, kind } = p;
      const el = markers.get(id);
      if (!el) continue;
      const goal = children(state.id)[0] === id;
      const names =
        'mark ' + kind + (state.hover === id ? ' active' : '') + (goal ? ' priority' : '');
      if (el.className !== names) el.className = names;
      const tag = el.lastElementChild;
      el.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
      const width = tag.offsetWidth || 60,
        height = tag.offsetHeight || 26;
      const top = mobile ? 97 : Math.min(96, H * 0.13),
        bottom = mobile ? H * 0.703 : H - Math.min(94, H * 0.12);
      const limitX = Math.max(0, W / 2 - width / 2 - 8);
      let dx = Math.max(-limitX, Math.min(limitX, x - W / 2)) + W / 2 - x,
        dy = below;
      const beacon = kind.includes('beacon');
      const gap = beacon ? (mobile ? 12 : 18) : 0;
      let options = [below + gap, -below - gap - height];
      if (kind.includes('feature')) options = [below];
      if (
        beacon &&
        ((y > H * 0.6 && mobile) ||
          (state.id === 'milky' && ['sgr', 'solar', 'cygx1', 'pleiades'].includes(id)))
      )
        options.reverse();
      const fits = (pos) => {
        const mid = y + pos + height / 2;
        if (mid < top || mid > bottom) return false;
        if (
          used.some(
            (u) =>
              Math.abs(u.y - mid) < (u.h + height) / 2 + 3 &&
              Math.abs(u.x - (x + dx)) < (u.w + width) / 2 + 2
          )
        )
          return false;
        if (
          dense &&
          points.some(
            (q) =>
              q !== p &&
              Math.abs(q.x - x - dx) < q.rx + width / 2 + 1 &&
              Math.abs(q.y - mid) < q.ry + height / 2 - 1
          )
        )
          return false;
        return true;
      };
      let pos = options.find(fits);
      const crowded = pos === undefined && !goal && state.hover !== id && dense;
      if (pos === undefined) pos = options[0];
      if (y + pos + height > bottom + 18 && options.length > 1 && y > bottom - 50)
        pos = -below - gap - height;
      if (y + pos < top - 10 && options.length > 1 && y < top + 54) pos = below + gap;
      if (!crowded) used.push({ x: x + dx, y: y + pos + height / 2, w: width, h: height });
      el.style.visibility = x < -20 || x > W + 20 || y < 0 || y > H || crowded ? 'hidden' : 'visible';
      tag.style.top = Math.round(pos) + 'px';
      tag.style.left = Math.round(dx) + 'px';
    }
  }
  const scaleIds = ['cosmos', 'laniakea', 'local', 'milky', 'solar', 'pair'];
  function captions() {
    const id = state.id,
      obj = objects[id],
      plan = guides[id] || tours[id],
      kids = children(id);
    const fact = obj?.facts[0];
    const title = plan?.[0] || obj.name;
    const n = scaleIds.indexOf(id);
    $('number').textContent = tours[id] ? '专题' : n < 0 ? obj.type : '0' + (n + 1);
    $('english').textContent = plan?.[1] || obj.en;
    $('title').textContent = title;
    $('title').className = title.length > 9 ? 'long' : title.length > 5 ? 'medium' : '';
    $('caption').textContent = state.experiment
      ? state.locked
        ? '青色箭头标出月球正面。\n自转一圈，也公转一圈。'
        : '橙色箭头朝向不变。\n地球会看到不同的月面。'
      : plan?.[2] || obj.bio;
    $('quickFact').textContent = plan ? '' : fact[0] + '　' + fact[1];
    $('quickFact').hidden = !!plan;
    $('next').hidden = id === 'pair';
    const next = kids[0] && destination(id, kids[0]);
    $('next').querySelector('span').textContent = next ? '进入' + label(next) : '查看天体档案';
    $('reading').querySelector('span').textContent = (plan?.[3] || obj.cat) + '  ·  示意';
    $('experiment').hidden = id !== 'pair';
    $('experiment').querySelector('span').textContent = state.experiment
      ? '退出实验'
      : '潮汐锁定实验';
    pressed($('experiment'), state.experiment);
    $('modes').hidden = !state.experiment;
    pressed($('syncSpin'), state.locked);
    pressed($('stopSpin'), !state.locked);
    root.classList.toggle('experiment', state.experiment);
    root.classList.toggle('objectView', !plan);
    root.classList.toggle('tourView', !!tours[id]);
    root.dataset.stage = id;
    $('info').hidden = !obj || !kids.length;
    $('targets').querySelector('span').textContent =
      kids.length > 1 ? '本站目标 · ' + kids.length : '继续探索';
    $('up').hidden = !history.length;
    $('up').querySelector('span').textContent =
      '返回' + (history.length ? ' ' + label(history.at(-1).id) : '');
    const compare = $('compare');
    compare.replaceChildren();
    if (kids.length < 2) {
      const heading = document.createElement('span');
      heading.textContent = '对照观测';
      compare.append(heading);
      const options = nearby(id).filter((key) => key !== id && !kids.includes(key));
      for (const key of options.slice(0, 2)) {
        const link = document.createElement('button');
        link.dataset.cross = key;
        link.title = '飞往' + objects[key].name;
        link.innerHTML =
          '<canvas width="66" height="66"></canvas><span>' +
          label(key) +
          '</span><i>' +
          icon('right') +
          '</i>';
        link.onclick = () => go(key);
        compare.append(link);
        scene.thumbnail(link.firstChild, key);
      }
    }
    $('crumb').textContent =
      kids.length > 1 && history.length > 1
        ? '已访　' +
          history
            .slice(-3, -1)
            .map((s) => label(s.id))
            .join('  /  ')
        : '';
    all('#route button').forEach((b) => {
      if (b.dataset.id === id) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    pressed($('holes'), id === 'holes');
  }
  function zoomText() {
    $('zoom').value = Math.round(scene.camera.z * 100) + '%';
    $('minus').disabled = scene.camera.z <= 0.35;
    $('plus').disabled = scene.camera.z >= 8;
  }
  function install(id, prev) {
    Object.assign(state, {
      id,
      time: prev?.time || 0,
      experiment: prev?.experiment || false,
      locked: prev?.locked ?? true,
      fixed: prev?.fixed || 0,
    });
    scene.reset();
    if (prev) Object.assign(scene.camera, prev.camera);
    zoomText();
    captions();
    buildMarkers();
  }
  function go(id, via = id, prev = null) {
    if (flight || !id || (!objects[id] && !tours[id])) return;
    if (drawer.open) drawer.close();
    if (id === state.id) {
      scene.reset();
      zoomText();
      return;
    }
    hover(null);
    if (!prev) {
      const { time, experiment, locked, fixed } = state;
      history.push({ id: state.id, time, experiment, locked, fixed, camera: { ...scene.camera } });
      if (history.length > 60) history.shift();
    }
    if (reduced) {
      install(id, prev);
      return;
    }
    const anchor = scene.hits.find((p) => p.id === via) || scene.center;
    flight = {
      id,
      prev,
      anchor,
      forward: !prev,
      start: performance.now(),
      out: true,
      progress: 0,
      p: 0,
    };
    root.classList.add('flying');
  }
  function back() {
    if (flight || !history.length) return;
    const prev = history.pop();
    go(prev.id, null, prev);
  }
  function choose(id) {
    if (!id || flight) return;
    if (id === state.id) detail(id);
    else go(destination(state.id, id), id);
  }
  function frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    if (flight) {
      const f = flight;
      f.progress = Math.min(1, Math.max(0, (now - f.start) / 1280));
      if (f.progress >= 0.5 && f.out) {
        f.out = false;
        install(f.id, f.prev);
      }
      f.p = f.out ? f.progress * 2 : 1 - (2 - 2 * f.progress) ** 3;
      if (f.progress === 1) {
        flight = null;
        root.classList.remove('flying');
      }
    } else if (!state.paused && !drawer.open) state.time += dt * state.speed;
    state.frozen = state.paused || drawer.open;
    const hits = scene.tick(flight, dt);
    if (!flight && lastPoints !== hits) {
      syncLabels(hits);
      lastPoints = hits;
    }
    requestAnimationFrame(frame);
  }
  shortcuts.forEach((id, n) => {
    if (n) $('route').append(document.createElement('b'));
    const b = document.createElement('button');
    b.dataset.id = id;
    b.textContent = n ? label(id) : '宇宙';
    b.onclick = () => go(id);
    $('route').append(b);
  });
  $('brand').onclick = () => go('cosmos');
  $('up').onclick = back;
  $('holes').onclick = () => go('holes');
  $('info').onclick = () => detail(state.id);
  $('targets').onclick = () => destinations();
  $('topics').onclick = () => destinations(true);
  $('next').onclick = () => {
    const child = children(state.id)[0];
    if (child) choose(child);
    else detail(state.id);
  };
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
      Escape: back,
      ArrowLeft: back,
      ArrowRight: () => (children(state.id)[0] ? choose(children(state.id)[0]) : destinations()),
    };
    const key = e.key === 'R' ? 'r' : e.key;
    if (/^[1-5]$/.test(key)) go(shortcuts[Number(key) - 1]);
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
    for (const key of ['detail', 'library', 'guide', 'destinations', 'scales'])
      $(key).hidden = key !== id;
    $('back').hidden = id !== 'detail';
    $('panelTitle').textContent = title;
    if (!drawer.open) drawer.showModal();
    $('pages').scrollTop = 0;
    $('close').focus({ preventScroll: true });
  }
  function rowFor(id, fly = false) {
    const obj = objects[id],
      row = records[id],
      b = document.createElement('button');
    const dest = fly ? destination(state.id, id) : id;
    b.dataset.key = id;
    b.className = 'entry';
    b.innerHTML =
      '<canvas width="108" height="108"></canvas><b>' +
      (obj ? objects[dest].name : label(id)) +
      '<small>' +
      (obj ? objects[dest].type + '　' + objects[dest].en : '跨区域专题') +
      '</small></b>' +
      (!fly && row?.note ? '<i>' + icon('pen') + '</i>' : '') +
      (!fly && row?.star ? '<i class="filled">' + icon('star') + '</i>' : '') +
      '<i>' +
      icon('right') +
      '</i>';
    scene.thumbnail(b.firstChild, obj ? id : children(id)[0]);
    b.onclick = () => (fly ? go(dest, id) : detail(id));
    return b;
  }
  function destinations(topicsOnly = false) {
    panel('destinations', topicsOnly ? '探索专题' : '探索路线');
    const box = $('choices');
    box.replaceChildren();
    const done = new Set([state.id]);
    function group(name, items) {
      const ids = items.filter((id) => !done.has(id));
      if (!ids.length) return;
      const header = document.createElement('h3');
      header.textContent = name;
      box.append(header);
      for (const id of ids) {
        box.append(rowFor(id, true));
        done.add(id);
      }
    }
    if (topicsOnly) {
      done.clear();
      group('跨区域专题', Object.keys(tours));
      return;
    }
    group(label(state.id) + ' · 本站目标', children(state.id));
    group('关联探索', nearby(state.id));
    group('跨区域专题', Object.keys(tours));
  }
  function library() {
    if (!drawer.open || $('library').hidden) panel('library', '天体图鉴');
    const box = $('list');
    box.replaceChildren();
    all('[data-filter]').forEach((b) => pressed(b, b.dataset.filter === filter));
    const cat = $('category').value,
      clean = (s) => s.toLowerCase().replace(/[\s·\-]/g, '');
    const q = clean($('query').value);
    for (const obj of Object.values(objects)) {
      const { id } = obj;
      if (filter !== 'all' && !records[id][filter]) continue;
      if (cat && obj.cat !== cat) continue;
      if (
        q &&
        !clean([obj.name, obj.en, obj.type, obj.cat, id, ...obj.facts.flat()].join(' ')).includes(q)
      )
        continue;
      box.append(rowFor(id));
    }
    $('matches').textContent = box.childElementCount + ' / ' + Object.keys(objects).length + ' 项';
    if (!box.childElementCount) {
      const p = document.createElement('p');
      p.textContent =
        q || cat
          ? '没有匹配的条目，请调整名称或类别。'
          : filter === 'star'
            ? '打开天体档案，点亮星标即可收藏。'
            : '打开天体档案，记录并保存你的发现。';
      box.append(p);
    }
  }
  for (const cat of ['', ...Object.keys(groups)])
    $('category').add(new Option(cat || '全部类别', cat));
  $('category').onchange = library;
  $('query').oninput = library;
  $('visit').onclick = () => go(activeId);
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
    $('source').href = obj.source;
    $('visit').querySelector('i').hidden = activeId === state.id;
    $('visit').firstChild.textContent = activeId === state.id ? '返回观测' : '飞往这里';
    $('latin').textContent = obj.type + '   ' + obj.en;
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
    $('query').value = '';
    $('category').value = '';
    library();
  };
  $('back').onclick = library;
  $('close').onclick = () => drawer.close();
  drawer.onclick = (e) => {
    if (e.clientX < drawer.getBoundingClientRect().left) drawer.close();
  };
  $('help').onclick = () => panel('guide', '操作指南');

  // 使用同一长度单位计算倍率。每格一数量级，避免误把场景像素距离当成实际天文距离。
  const ly = 9.46e12;
  const spans = [
    ['地球直径', 12742, '12,742 千米', 'earth'],
    ['地月平均距离', 384400, '38.44 万千米', 'pair'],
    ['太阳直径', 1.39e6, '139 万千米', 'sun'],
    ['日地平均距离', 1.5e8, '1.5 亿千米', 'solar'],
    ['太阳到比邻星', 4.24 * ly, '4.24 光年', 'proxima'],
    ['银河系银盘直径', 1e5 * ly, '10 万光年', 'milky'],
    ['拉尼亚凯亚跨度', 5e8 * ly, '5 亿光年', 'laniakea'],
    ['可观测宇宙直径', 9.2e10 * ly, '920 亿光年', 'cosmos'],
  ];
  const small = $('shortSpan'),
    large = $('longSpan'),
    slider = $('miniature');
  const rows = spans.map(([name, km, value, id], i) => {
    if (i < spans.length - 1) small.add(new Option(name, i));
    if (i > 0) large.add(new Option(name, i));
    const row = document.createElement('button');
    row.title = '飞往' + label(id);
    row.innerHTML =
      '<b>' + name + '</b><span>' + value + '</span><i>' + icon('right') + '</i><em></em>';
    row.querySelector('em').style.width = (Math.log10(km) / 24) * 100 + '%';
    row.onclick = () => go(id);
    $('scaleChart').append(row);
    return row;
  });
  small.value = '5';
  large.value = '7';
  const pretty = (v) =>
    Number(v.toPrecision(3)).toLocaleString('zh-CN', { maximumSignificantDigits: 3 });
  function magnitude(v) {
    const [base, suffix] = [
      [1e16, '亿亿'],
      [1e12, '万亿'],
      [1e8, '亿'],
      [1e4, '万'],
      [1, ''],
    ].find(([n]) => v >= n) || [1, ''];
    return pretty(v / base) + (suffix ? ' ' + suffix : '');
  }
  function lengthText(mm) {
    const [unit, name] = [
      [ly * 1e6, '光年'],
      [1e6, '千米'],
      [1000, '米'],
      [10, '厘米'],
      [1, '毫米'],
    ].find(([n]) => mm >= n);
    return magnitude(mm / unit) + ' ' + name;
  }
  function compareScales() {
    const a = +small.value,
      b = +large.value,
      mm = 10 ** (slider.value / 100);
    const factor = spans[b][1] / spans[a][1];
    rows.forEach((row, i) => row.classList.toggle('selected', i === a || i === b));
    $('factor').textContent = '相差约 ' + magnitude(factor) + ' 倍';
    slider.setAttribute('aria-valuetext', lengthText(mm));
    $('model').innerHTML =
      '如果把' +
      spans[a][0] +
      '缩到 <b>' +
      lengthText(mm) +
      '</b>，' +
      spans[b][0] +
      '就约为 <b>' +
      lengthText(mm * factor) +
      '</b>。';
  }
  small.onchange = () => {
    if (+small.value >= +large.value) large.value = String(+small.value + 1);
    compareScales();
  };
  large.onchange = () => {
    if (+large.value <= +small.value) small.value = String(+large.value - 1);
    compareScales();
  };
  slider.oninput = compareScales;
  for (const el of all('.openScale,#reading'))
    el.onclick = () => {
      panel('scales', '宇宙尺度对比');
      compareScales();
    };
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
  install('cosmos');
  play(state.paused);
  requestAnimationFrame(frame);
})();
