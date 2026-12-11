/* =========================================================
   Book —— 引擎：章节注册、路由、存档、地图、图鉴、弹窗
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const KEY = 'shunxi.save.v1';
  const NUM = ['序', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  const KIND = {
    story: { label: '叙事', icon: 'story' },
    lesson: { label: '讲解', icon: 'lesson' },
    play: { label: '探索', icon: 'play' },
    challenge: { label: '挑战', icon: 'challenge' },
    boss: { label: '试炼', icon: 'boss' },
    reward: { label: '收获', icon: 'reward' },
    // 拓展幕型
    world: { label: '应用', icon: 'world' },     // 真实世界里的这个知识点（工程、AI、经济……）
    puzzle: { label: '趣题', icon: 'puzzle' },   // 好玩的例子与谜题
    deep: { label: '高观点', icon: 'deep' },     // 更高等的数学背景
    proof: { label: '证明', icon: 'proof' },     // 可视化的证明
    film: { label: '长镜头', icon: 'film' },     // 贯穿推导的长时间动画（js/core/film.js）
  };

  const Book = window.Book = {
    chapters: [], cards: {}, cardOrder: [], speakers: {}, KIND, NUM,
    /**
     * unlockAll: true  → 所有章节开放、挑战关卡不再锁住"下一页"（奖励仍需完成挑战才能获得）
     *            false → 按顺序解锁章节，挑战完成后才能前进
     */
    config: { unlockAll: true },
  };
  Book.chapter = function (def) {
    def.index = Book.chapters.length;
    // 归卷：章节定义里写了 volume 就按它，否则归入最近一次 Book.volume 定义的卷
    def.vol = (def.volume && Book.volById(def.volume)) || regVol || Book.volumes[0];
    def.local = def.vol.chapters.length;          // 在本卷里的序号：0 是序章
    def.vol.chapters.push(def);
    def.scenes.forEach((s, i) => { s.index = i; s.id = s.id || ('s' + i); s.kind = s.kind || 'lesson'; });
    Book.chapters.push(def);
    return def;
  };
  /** 在某章的某一幕之后插入一幕（长镜头用）；找不到 afterId 时追加到收获幕之前 */
  Book.addScene = function (chId, afterId, def) {
    const ch = Book.byId(chId);
    if (!ch) { console.warn('addScene: unknown chapter', chId); return null; }
    def.id = def.id || ('s' + ch.scenes.length);
    def.kind = def.kind || 'lesson';
    let at = ch.scenes.findIndex(s => s.id === afterId);
    if (at < 0) at = Math.max(0, ch.scenes.length - 2);
    ch.scenes.splice(at + 1, 0, def);
    ch.scenes.forEach((s, i) => { s.index = i; });
    return def;
  };
  Book.card = function (def) { Book.cards[def.id] = def; Book.cardOrder.push(def.id); return def; };

  /* ---------- 终极问题 ---------- */
  /**
   * 全书只追一个问题：芯片只会加减乘除，按下 sin 37° 的一瞬间，0.6018150231… 从哪里来？
   * 每一章解决其中一块；QUEST 是这些"拼图"，按章节顺序排列。
   */
  Book.QUESTION = '芯片只会加、减、乘、除。按下 sin 37° 的一瞬间，0.6018150231… 是怎么算出来的？';
  Book.QUEST = [
    { ch: 'limit', key: '∞', title: '无穷的过程，确定的数', text: '极限：让"算到足够准"有确切的意思' },
    { ch: 'velocity', key: 'Δ', title: '此刻变化得多快', text: '导数：一瞬间的变化率' },
    { ch: 'tangent', key: '√', title: '点亮 √ 键', text: '牛顿法：沿切线逼近，几步算出 √2' },
    { ch: 'differential', key: '≈', title: '一步估算', text: '线性近似：sin 31° ≈ 0.5151' },
    { ch: 'functions', key: "f′", title: 'sin 的全部导数', text: '在 0 处依次是 0, 1, 0, −1, 0, 1, …' },
    { ch: 'rules', key: 'π', title: '通往 π 的入口', text: "链式法则给出 arctan′x = 1/(1+x²)" },
    { ch: 'extrema', key: 'ε', title: '误差的上限', text: '最坏的情况出现在哪里：极值' },
    { ch: 'taylor', key: 'sin', title: '点亮 sin 键', text: '泰勒展开：sin 37° 算到第 10 位' },
  ];
  /* ---------- 分卷 ---------- */
  /**
   * 每一卷有自己的终极问题（question / questionMd）、拼图（quest）、封面（lede、motto、legend、art）与路线图。
   * 章节按加载顺序归入最近一次 Book.volume() 定义的卷。
   */
  Book.volumes = [];
  let regVol = null;
  Book.volume = function (def) {
    def.index = Book.volumes.length;
    def.chapters = [];
    Book.volumes.push(def);
    regVol = def;
    return def;
  };
  Book.volById = id => Book.volumes.find(v => v.id === id) || null;
  Book.volume({
    id: 'v1', no: '卷一', name: '微分', sub: '一部关于变化的互动之书',
    question: Book.QUESTION,
    questionMd: '芯片只会加减乘除。按下 $\\sin 37^\\circ$ 的一瞬间，$0.6018150231\\ldots$ 是怎么算出来的？',
    lede: '你的手机只会加、减、乘、除。<br>按下 sin 37° 的一瞬间，它是怎么算出 0.6018150231… 的？<br>带着这个问题，我们从极限一路走到泰勒展开。',
    motto: ['一瞬之中', '藏着整条曲线'],
    legend: [['accent', '切线 · 一阶'], ['gold', '二阶'], ['green', '三阶'], ['blue', '更高阶']],
    quest: Book.QUEST,
  });
  /**
   * 进度面板（深色画板，像一排计算器按键）。
   * o.upTo：已经走到的章 id（含）；不给则按存档里完成的章节。o.now：高亮的章 id。
   */
  Book.quest = function (parent, o = {}) {
    const ref = Book.byId(o.upTo || o.now || '');
    const vol = (o.vol && Book.volById(o.vol)) || (ref && ref.vol) || curVol();
    const order = vol.chapters.map(c => c.id);
    const upTo = o.upTo != null ? order.indexOf(o.upTo) : -1;
    const box = el('div', { class: 'fig quest' },
      el('div', { class: 'fig-head' }, el('div', { class: 'fig-title', text: o.title || '终极问题 · 进度' }), el('div', { class: 'fig-extra' })));
    const q = el('div', { class: 'quest-q', html: U.md(o.question || vol.questionMd || '') });
    const list = el('ol', { class: 'quest-list' });
    (vol.quest || []).forEach(it => {
      const ci = order.indexOf(it.ch);
      const done = o.upTo != null ? ci <= upTo : !!S.completed[it.ch];
      const now = o.now === it.ch;
      const ch = Book.byId(it.ch);
      list.appendChild(el('li', { class: 'qi' + (done ? ' done' : '') + (now ? ' now' : '') },
        el('span', { class: 'qk', text: it.key }),
        el('span', { class: 'qt' }, el('b', { text: it.title }), el('span', { html: U.md(it.text) })),
        el('span', { class: 'qc', text: ch ? Book.chLabel(ch) : '' })));
    });
    box.append(q, list);
    if (parent) parent.appendChild(box);
    return box;
  };
  /**
   * 每章最后一幕"里程碑"：左栏是收尾、本章手记与公式卡（会自动分页），右栏是终极问题的进度。
   * o: { text: [md…], notes: [md…], next: md, extra(textEl, figEl) }
   */
  Book.milestone = function (body, ctx, o) {
    const { text, fig } = L.split(body);
    U.paras(text, o.text || []);
    if (o.extra) o.extra(text, fig);
    // 手记一条一段：长列表也能参与分页
    if (o.notes) { L.h(text, '本章手记'); o.notes.forEach(t => text.appendChild(el('ul', { class: 'note-1' }, el('li', { html: U.md(t) })))); }
    if (o.next) W.callout(text, { kind: 'note', title: '下一站', text: o.next });
    const cards = Book.cardOrder.filter(id => Book.cards[id].chapter === ctx.ch.id);
    if (cards.length) {
      const wrap = el('div', { class: 'milestone-cards' }, el('h3', { text: '本章公式卡' }));
      Book.cardGrid(wrap, ctx.ch.id);
      text.appendChild(wrap);
    }
    Book.quest(fig, { upTo: ctx.ch.id, now: ctx.ch.id });
    return { text, fig };
  };
  Book.speaker = function (id, def) { Book.speakers[id] = def; return def; };
  Book.byId = id => Book.chapters.find(c => c.id === id);
  Book.chLabel = ch => (ch.local === 0 ? '序章' : '第' + NUM[ch.local] + '章');
  /** 跨卷的场合（图鉴、封面"上次读到"）带上卷名 */
  Book.chLabelFull = ch => (Book.volumes.length > 1 ? ch.vol.no + ' · ' : '') + Book.chLabel(ch);
  const PLAIN_SYM = { Delta: 'Δ', delta: 'δ', varepsilon: 'ε', epsilon: 'ε', pi: 'π', theta: 'θ', infty: '∞', to: '→', cdot: '·', times: '×', prime: '′', dd: 'd', e: 'e',
    sin: 'sin', cos: 'cos', tan: 'tan', arctan: 'arctan', ln: 'ln', log: 'log', exp: 'exp', lim: 'lim', sqrt: '√',
    int: '∫', sum: 'Σ', le: '≤', leq: '≤', ge: '≥', geq: '≥', approx: '≈', ne: '≠', neq: '≠', pm: '±',
    mu: 'μ', sigma: 'σ', Phi: 'Φ', phi: 'φ', Gamma: 'Γ', alpha: 'α', beta: 'β', lambda: 'λ', rho: 'ρ', partial: '∂',
    ldots: '…', dots: '…', cdots: '⋯', quad: ' ', qquad: ' ' };
  /** 去掉 $…$ 公式标记，得到可放进纯文本的位置（翻页栏、提示）：分式写成 a/b，积分号、不等号等换成字符 */
  const plain = s => String(s).replace(/\$([^$]*)\$/g, (_, m) => m
    .replace(/\\(?:mathrm|text|operatorname|textbf|mathbf)\{([^}]*)\}/g, '$1')
    .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => (a.length > 1 ? '(' + a + ')' : a) + '/' + (b.length > 1 ? '(' + b + ')' : b))
    .replace(/\\[dt]?frac\s*(\w)\s*(\w)/g, '$1/$2')
    .replace(/\^\{?2\}?(?![\d])/g, '²').replace(/\^\{?3\}?(?![\d])/g, '³')
    .replace(/\\(?:left|right|bigl|bigr|big|Big)/g, '')
    .replace(/\\[,;! ]/g, ' ')
    .replace(/\\([a-zA-Z]+)/g, (_, w) => (PLAIN_SYM[w] != null ? PLAIN_SYM[w] : '')).replace(/[{}^_\\]/g, '').replace(/\s+/g, ' ').trim());
  Book.plain = plain;

  /* ---------- 存档 ---------- */
  let S;
  const fresh = () => ({ v: 1, maxSeen: {}, done: {}, stars: {}, cards: [], completed: {}, state: {}, last: null, free: false, theme: null, started: false,
    video: { on: true, auto: true, speed: 1 }, played: {}, lastV: {} });
  function load() { S = Object.assign(fresh(), U.store.get(KEY, {}) || {}); }
  function persist() { U.store.set(KEY, S); }
  Book.data = () => S;

  const allOpen = () => Book.config.unlockAll || S.free;
  const unlocked = ch => allOpen() || ch.local === 0 || !!S.completed[ch.vol.chapters[ch.local - 1].id];
  const keyOf = (ch, sc) => ch.id + '/' + sc.id;
  function chStars(ch) {
    let got = 0, max = 0;
    ch.scenes.forEach(sc => { if (sc.stars) { max += sc.stars; got += Math.min(sc.stars, S.stars[keyOf(ch, sc)] || 0); } });
    return { got, max };
  }
  function totalStars() { return Book.chapters.reduce((a, ch) => a + chStars(ch).got, 0); }
  Book.unlocked = unlocked;

  /* ---------- 外壳 ---------- */
  let $top, $view, $pager, $toasts, $tbCenter;
  function shell() {
    const app = document.getElementById('app');
    app.innerHTML = '';
    $top = el('header', { class: 'topbar' });
    const brand = el('a', { class: 'brand', href: '#/', id: 'tb-brand' }, el('span', { class: 'seal', text: '瞬' }), el('span', { class: 'brand-name', text: '瞬息' }), el('span', { class: 'brand-vol', id: 'tb-vol', text: '卷一 · 微分' }));
    $tbCenter = el('div', { class: 'tb-center' });
    const right = el('div', { class: 'tb-right' });
    const stat = el('span', { class: 'tb-stat', id: 'tb-stars', title: '获得的星' });
    const codexBtn = el('button', { class: 'tb-btn', type: 'button', title: '公式卡图鉴', onclick: openCodex });
    const mapBtn = el('button', { class: 'tb-btn', type: 'button', title: '路线图', onclick: () => go('map/' + curVol().id), html: U.icon('map') + '<span class="lbl">路线</span>' });
    const themeBtn = el('button', { class: 'tb-btn', type: 'button', title: '切换日间 / 夜读', id: 'tb-theme', onclick: toggleTheme });
    right.append(stat, codexBtn, mapBtn, themeBtn);
    codexBtn.id = 'tb-codex';
    $top.append(brand, $tbCenter, right);
    $view = el('main', { class: 'view' });
    $pager = el('footer', { class: 'pager', hidden: true });
    $toasts = el('div', { class: 'toast-root' });
    app.append($top, $view, $pager, $toasts);
    updateTop();
  }
  function updateTop() {
    const st = document.getElementById('tb-stars');
    if (st) st.innerHTML = U.icon('star') + '<span>' + totalStars() + '</span>';
    const cb = document.getElementById('tb-codex');
    if (cb) cb.innerHTML = U.icon('cards') + '<span class="lbl">图鉴</span><span class="badge">' + S.cards.filter(id => Book.cards[id]).length + '/' + Book.cardOrder.length + '</span>';
    const tb = document.getElementById('tb-theme');
    if (tb) tb.innerHTML = U.icon(Theme.pageDark ? 'sun' : 'moon');
  }
  function setCenter(ch, idx) {
    $tbCenter.innerHTML = '';
    if (!ch) return;
    $tbCenter.appendChild(el('div', { class: 'tb-chapter', html: '<b>' + Book.chLabel(ch) + '</b>' + U.esc(ch.title) }));
    const path = el('nav', { class: 'scene-path', 'aria-label': '本章进度' });
    const seen = S.maxSeen[ch.id] != null ? S.maxSeen[ch.id] : -1;
    ch.scenes.forEach((sc, i) => {
      if (i) path.appendChild(el('span', { class: 'sp-link' }));
      const k = keyOf(ch, sc);
      const cls = ['sp-node', 'k-' + sc.kind];
      if (i === idx) cls.push('cur');
      else if (S.done[k] || (!sc.gate && i <= seen)) cls.push('done');
      else if (i <= seen) cls.push('seen');
      else cls.push('unseen');
      if (allOpen()) cls.push('free');
      const b = el('button', { class: cls.join(' '), type: 'button', title: (i + 1) + ' · ' + KIND[sc.kind].label + ' · ' + plain(sc.title) });
      if (i <= seen + 1 || allOpen()) b.addEventListener('click', () => go('c/' + ch.id + '/' + i));
      path.appendChild(b);
    });
    $tbCenter.appendChild(path);
    const cur = path.querySelector('.cur');
    if (cur) requestAnimationFrame(() => { try { cur.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* */ } });
  }

  /* ---------- 主题 ---------- */
  function initTheme() {
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const mode = S.theme || (mq && mq.matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = mode;
    Theme.refresh();
    if (mq && mq.addEventListener) mq.addEventListener('change', e => { if (!S.theme) { Theme.set(e.matches ? 'dark' : 'light'); updateTop(); } });
  }
  function toggleTheme() {
    const next = Theme.pageDark ? 'light' : 'dark';
    S.theme = next; persist();
    Theme.set(next);
    updateTop();
  }

  /* ---------- 路由 ---------- */
  let scope = null, cur = null;
  let viewVol = null;                 // 封面 / 路线图正在看的卷
  function lastVol() { const c = S && S.last && Book.byId(S.last.ch); return c ? c.vol : null; }
  function curVol() { return (cur && cur.ch && cur.ch.vol) || viewVol || lastVol() || Book.volumes[0]; }
  Book.curVol = () => curVol();
  function setVolBrand(vol) {
    if (!vol) return;
    const v = document.getElementById('tb-vol'), b = document.getElementById('tb-brand');
    if (v) v.textContent = vol.no + ' · ' + vol.name;
    if (b) b.setAttribute('href', '#/v/' + vol.id);
  }
  /** 这一卷"上次读到"哪里（旧存档只有 S.last） */
  function lastIn(vol) {
    const l = S.lastV && S.lastV[vol.id];
    if (l && Book.byId(l.ch)) return l;
    const c = S.last && Book.byId(S.last.ch);
    return c && c.vol === vol ? S.last : null;
  }
  function go(path) {
    const h = '#/' + path;
    if (location.hash === h) route(); else location.hash = h;
  }
  Book.go = go;
  function leave() {
    if (scope) U.endScope(scope);
    scope = null; cur = null;
    closeOverlays();
  }
  function routeNow() {
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    document.body.classList.toggle('is-cover', !(parts[0] === 'map' || parts[0] === 'c'));
    document.body.classList.toggle('is-slides', parts[0] === 'c');
    if (parts[0] === 'map') return showMap(Book.volById(parts[1]));
    if (parts[0] === 'v') return showCover(Book.volById(parts[1]));
    if (parts[0] === 'c') {
      const ch = Book.byId(parts[1]);
      if (ch && unlocked(ch)) return showScene(ch, U.clamp(parseInt(parts[2], 10) || 0, 0, ch.scenes.length - 1));
      return go('map');
    }
    return showCover();
  }
  /** 翻页：支持 View Transitions 的浏览器上做一次柔和的交叉淡化 */
  let booted = false, vt = null;
  function route() {
    const reducedMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!booted || !document.startViewTransition || reducedMotion || document.visibilityState === 'hidden') { routeNow(); return; }
    if (vt) { try { vt.skipTransition(); } catch (e) { /* */ } }
    document.documentElement.classList.add('vt');
    const t = vt = document.startViewTransition(() => routeNow());
    const done = () => { if (vt === t) vt = null; document.documentElement.classList.remove('vt'); };
    t.finished.then(done, done);
    t.ready.catch(() => { /* 被跳过或超时：内容照常更新 */ });
    t.updateCallbackDone.catch(e => console.error(e));
  }

  function enterAnim() {
    $view.classList.remove('enter');
    void $view.offsetWidth;
    $view.classList.add('enter');
  }

  /* ---------- 封面 ---------- */
  function showCover(vol) {
    leave(); scope = U.beginScope();
    vol = vol || lastVol() || Book.volumes[0];
    viewVol = vol;
    setVolBrand(vol);
    setCenter(null);
    $pager.hidden = true;
    $view.className = 'view cover-view';
    $view.innerHTML = '';
    const cover = el('div', { class: 'cover stage' });
    const art = el('canvas', { class: 'cover-art', 'aria-hidden': 'true' });
    const last = lastIn(vol);
    const started = S.started && last;
    // 几卷之间切换：像书脊上的卷次
    const tabs = Book.volumes.length > 1 ? el('div', { class: 'vol-tabs', role: 'tablist', 'aria-label': '分卷' },
      ...Book.volumes.map(v => el('button', { type: 'button', role: 'tab', class: 'vol-tab' + (v === vol ? ' on' : ''), 'aria-selected': String(v === vol),
        html: '<span>' + v.no + '</span><i></i><span>' + v.name + '</span>', onclick: () => { if (v !== vol) go('v/' + v.id); } })))
      : el('div', { class: 'cover-kicker', html: '<span>' + vol.no + '</span><i></i><span>' + vol.name + '</span>' });
    const text = el('div', { class: 'cover-text' },
      tabs,
      el('h1', { class: 'cover-title', html: '瞬息' }),
      el('div', { class: 'cover-sub', text: vol.sub || '' }),
      el('p', { class: 'cover-lede', html: vol.lede || '' }),
    );
    const actions = el('div', { class: 'cover-actions' });
    if (started) {
      const ch = Book.byId(last.ch);
      actions.append(
        W.btn('继续旅程', () => go('c/' + last.ch + '/' + last.idx), { kind: 'primary', icon: 'right' }),
        W.btn('路线图', () => go('map/' + vol.id), { icon: 'map' }));
      if (ch) text.appendChild(el('p', { class: 'cover-last', text: '上次读到 · ' + Book.chLabel(ch) + ' ' + ch.title + ' · 第 ' + (last.idx + 1) + ' 幕' }));
    } else {
      actions.append(
        W.btn('翻开第一页', () => { S.started = true; persist(); go('c/' + vol.chapters[0].id + '/0'); }, { kind: 'primary', icon: 'right' }),
        W.btn('路线图', () => go('map/' + vol.id), { icon: 'map' }));
    }
    text.appendChild(actions);
    const legend = el('div', { class: 'cover-legend' },
      ...(vol.legend || []).map(([k, t]) => el('span', { class: 'lg c-' + k }, el('i'), el('span', { text: t }))));
    const motto = vol.motto || [];
    cover.append(art, text,
      el('div', { class: 'cover-motto', html: motto.map(m => '<span>' + m + '</span>').join('') }),
      legend,
      el('div', { class: 'cover-foot', text: '方向键翻页 · 空格逐段呈现 · 拖动带光晕的圆点' }));
    cover.classList.add('vol-' + vol.id);
    $view.appendChild(cover);
    (vol.art || coverArt)(art);
    enterAnim();
  }
  /**
   * 封面长动画：一个点沿着曲线缓缓移动，它的 1…9 阶泰勒多项式依次浮现，
   * 每一阶贴合的范围都比上一阶更远——"一瞬之中，藏着整条曲线"。
   * 曲线是几个正弦之和，各阶导数可以精确算出。
   */
  function coverArt(cv) {
    const c = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    function size() {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    size();
    const ro = new ResizeObserver(size); ro.observe(cv); U.onDispose(() => ro.disconnect());
    const TERMS = [[0.62, 0.74, 0.4], [0.27, 1.58, 1.3], [0.11, 2.9, 0.2]];
    const fk = (x, k) => { let s = 0; for (const [a, b, ph] of TERMS) s += a * Math.pow(b, k) * Math.sin(b * x + ph + k * Math.PI / 2); return s; };
    const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880];
    const NMAX = 9;
    const COLS = ['accent', 'accent', 'gold', 'green', 'blue', 'blue', 'violet', 'violet', 'blue', 'violet'];
    const CYCLE = 30;     // 每 30 秒：各阶依次浮现 → 停留 → 退去
    U.loop((dt, t) => {
      if (!W) return;
      const P = Theme.stage;
      const A = (col, a) => { const save = Theme.c; Theme.c = P; const r = Theme.a(col, a); Theme.c = save; return r; };
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const narrow = W < 980;
      const x0s = narrow ? -W * 0.02 : W * 0.4, x1s = W * 1.02;
      const cy = narrow ? H * 0.8 : H * 0.53;
      const amp = narrow ? Math.min(H * 0.085, 64) : Math.min(H * 0.17, 150);
      const xr = narrow ? [-1, 12] : [-1.2, 9.4];
      const sc = (x1s - x0s) / (xr[1] - xr[0]);
      const PX = x => x0s + (x - xr[0]) * sc, PY = y => cy - y * amp;
      // 移动的"此刻"
      const u = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 64);
      const xc = xr[0] + 1.6 + u * (xr[1] - xr[0] - 3.2);
      const co = [];
      for (let k = 0; k <= NMAX; k++) co.push(fk(xc, k) / FACT[k]);
      const poly = (x, n) => { let s = 0, pw = 1; const d = x - xc; for (let k = 0; k <= n; k++) { s += co[k] * pw; pw *= d; } return s; };
      // 地平线式的极淡刻度
      c.lineWidth = 1;
      c.strokeStyle = A('#7f8aa3', 0.07);
      c.beginPath();
      for (let k = -3; k <= 3; k++) { const y = Math.round(PY(k * 0.5)) + .5; c.moveTo(x0s, y); c.lineTo(W, y); }
      c.stroke();
      // 曲线：左端渐隐，融进标题区
      const fade = c.createLinearGradient(x0s, 0, x0s + Math.min(260, W * 0.25), 0);
      fade.addColorStop(0, A(P.ink, 0)); fade.addColorStop(1, A(P.ink, 0.62));
      c.beginPath();
      for (let px = x0s; px <= W + 2; px += 2) {
        const x = xr[0] + (px - x0s) / sc, py = PY(fk(x, 0));
        if (px === x0s) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.strokeStyle = fade; c.lineWidth = 1.5; c.stroke();
      // 各阶近似：只画在贴合的范围里，两端渐隐
      const tau = t % CYCLE;
      const outK = 1 - U.smooth((tau - (CYCLE - 3.2)) / 2.6);
      for (let n = NMAX; n >= 1; n--) {
        const appear = n === 1 ? 1 : U.smooth((tau - 1.4 - (n - 2) * 2.2) / 1.4) * outK;
        if (appear <= 0.01) continue;
        let R = 0;
        const tol = 0.05;
        for (let d = 0.05; d < 8; d += 0.05) {
          if (Math.abs(poly(xc + d, n) - fk(xc + d, 0)) > tol || Math.abs(poly(xc - d, n) - fk(xc - d, 0)) > tol) break;
          R = d;
        }
        R = Math.max(R, 0.45) * 1.35;
        const a = xc - R, b = xc + R;
        const col = P[COLS[n]];
        const alpha = (n === 1 ? 0.95 : 0.78 - n * 0.035) * appear;
        const g = c.createLinearGradient(PX(a), 0, PX(b), 0);
        g.addColorStop(0, A(col, 0)); g.addColorStop(0.22, A(col, alpha));
        g.addColorStop(0.78, A(col, alpha)); g.addColorStop(1, A(col, 0));
        c.beginPath();
        const steps = Math.max(24, Math.ceil((PX(b) - PX(a)) / 3));
        for (let i = 0; i <= steps; i++) {
          const x = a + (b - a) * i / steps, py = U.clamp(PY(poly(x, n)), -H, 2 * H);
          if (i) c.lineTo(PX(x), py); else c.moveTo(PX(x), py);
        }
        c.strokeStyle = g;
        if (n <= 3) { c.lineWidth = 7; c.globalAlpha = 0.12; c.stroke(); c.globalAlpha = 1; }
        c.lineWidth = n === 1 ? 1.8 : 1.4;
        c.stroke();
      }
      // 此刻
      const px = PX(xc), py = PY(fk(xc, 0));
      const halo = c.createRadialGradient(px, py, 2, px, py, 22);
      halo.addColorStop(0, A(P.accent, 0.4)); halo.addColorStop(1, A(P.accent, 0));
      c.fillStyle = halo; c.beginPath(); c.arc(px, py, 22, 0, Math.PI * 2); c.fill();
      c.fillStyle = P.accent; c.beginPath(); c.arc(px, py, 4.5, 0, Math.PI * 2); c.fill();
      c.strokeStyle = P.panel; c.lineWidth = 2; c.stroke();
      c.strokeStyle = A(P.ink, 0.16); c.lineWidth = 1; c.setLineDash([2, 5]);
      c.beginPath(); c.moveTo(px + .5, py + 10); c.lineTo(px + .5, H); c.stroke();
      c.setLineDash([]);
    });
  }

  /* ---------- 地图 ---------- */
  const MAP_POS = [[90, 470], [235, 360], [170, 205], [335, 115], [480, 245], [600, 415], [755, 470], [860, 315], [770, 135], [610, 70]];
  function showMap(vol) {
    leave(); scope = U.beginScope();
    vol = vol || curVol();
    viewVol = vol;
    setVolBrand(vol);
    setCenter(null);
    $pager.hidden = true;
    $view.className = 'view map-view';
    $view.innerHTML = '';
    const chs = vol.chapters;
    const allStars = chs.reduce((a, ch) => { const s = chStars(ch); return [a[0] + s.got, a[1] + s.max]; }, [0, 0]);
    const volCards = Book.cardOrder.filter(id => { const ch = Book.byId(Book.cards[id].chapter); return ch && ch.vol === vol; });   // 本卷的公式卡
    const head = el('div', { class: 'map-head' },
      el('div', null,
        el('div', { class: 'kicker', html: U.icon('map') + '路线图 · ' + vol.no + ' ' + vol.name }),
        Book.volumes.length > 1 ? el('div', { class: 'vol-tabs map-vols', role: 'tablist', 'aria-label': '分卷' },
          ...Book.volumes.map(v => el('button', { type: 'button', role: 'tab', class: 'vol-tab' + (v === vol ? ' on' : ''), 'aria-selected': String(v === vol),
            html: '<span>' + v.no + '</span><i></i><span>' + v.name + '</span>', onclick: () => { if (v !== vol) go('map/' + v.id); } }))) : null,
        el('h1', { text: '通往终极问题' }),
        el('p', { text: Book.config.unlockAll ? '八章，每一章解决终极问题的一块拼图。每一章都已开放——从任意一处出发吧。' : '八章，每一章解决终极问题的一块拼图。每完成一章，下一章才会开放。' })),
      el('div', { class: 'map-stats' },
        W.readout('星', { color: 'gold', value: allStars[0] + ' / ' + allStars[1] }),
        W.readout('公式卡', { value: S.cards.filter(id => volCards.includes(id)).length + ' / ' + volCards.length }),
        W.readout('完成章节', { value: chs.filter(c => S.completed[c.id]).length + ' / ' + chs.length })));
    $view.appendChild(head);

    const wrap = el('div', { class: 'map-wrap' });
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1000 560');
    svg.setAttribute('class', 'map-svg');
    const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    // 等高线
    const hills = [[330, 230, 5, 0.3], [700, 330, 6, 1.7], [130, 330, 3, 2.4], [880, 150, 4, 0.9], [520, 470, 3, 3.1]];
    hills.forEach(([hx, hy, n, ph]) => {
      for (let k = 0; k < n; k++) {
        const r = 22 + k * 24;
        let d = '';
        for (let i = 0; i <= 72; i++) {
          const th = i / 72 * Math.PI * 2;
          const rr = r * (1 + 0.16 * Math.sin(3 * th + ph + k * .35) + 0.08 * Math.sin(5 * th + 2 * ph - k * .2));
          const x = hx + rr * Math.cos(th) * 1.35, y = hy + rr * Math.sin(th) * 0.82;
          d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        }
        svg.appendChild(mk('path', { d: d + 'Z', class: 'contour', opacity: (0.9 - k * 0.12).toFixed(2) }));
      }
    });
    // 第二卷的山路左右翻过来，免得两张图一模一样
    const pts = chs.map((_, i) => { const p = MAP_POS[i] || [100 + i * 90, 300]; return vol.index % 2 ? [1000 - p[0], p[1]] : p; });
    const spline = (P) => {
      let d = 'M' + P[0][0] + ' ' + P[0][1];
      for (let i = 0; i < P.length - 1; i++) {
        const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += 'C' + c1.join(' ') + ' ' + c2.join(' ') + ' ' + p2.join(' ');
      }
      return d;
    };
    svg.appendChild(mk('path', { d: spline(pts), class: 'trail' }));
    let doneN = 0;
    while (doneN < chs.length && S.completed[chs[doneN].id]) doneN++;
    if (doneN > 0) svg.appendChild(mk('path', { d: spline(pts.slice(0, Math.min(doneN + 1, pts.length))), class: 'trail-done' }));

    const detail = el('div', { class: 'map-detail' });
    const nextOpen = chs.find(c => unlocked(c) && !S.completed[c.id]) || chs[chs.length - 1];
    function showDetail(ch) {
      detail.innerHTML = '';
      const st = chStars(ch);
      const isOpen = unlocked(ch);
      const seen = S.maxSeen[ch.id];
      detail.append(
        el('div', null,
          el('div', { class: 'md-k', text: Book.chLabel(ch) + (S.completed[ch.id] ? ' · 已完成' : isOpen ? '' : ' · 未解锁') }),
          el('div', { class: 'md-t', text: ch.title + ' · ' + ch.subtitle }),
          el('div', { class: 'md-d', html: U.md(ch.blurb || '') + (st.max ? '　<span class="hl-gold" style="font-family:var(--mono);font-size:13px">✦ ' + st.got + '/' + st.max + '</span>' : '') })),
        isOpen ? W.btn(seen != null && !S.completed[ch.id] ? '继续本章' : (S.completed[ch.id] ? '重温本章' : '进入本章'), () => enterCh(ch), { kind: 'primary', icon: 'right' })
          : el('span', { class: 'tag', html: U.icon('lock') + ' 完成上一章后解锁' }));
    }
    function enterCh(ch) {
      if (!unlocked(ch)) return;
      S.started = true; persist();
      const seen = S.maxSeen[ch.id];
      const idx = S.completed[ch.id] ? 0 : (seen != null ? Math.min(seen, ch.scenes.length - 1) : 0);
      go('c/' + ch.id + '/' + idx);
    }
    chs.forEach((ch, i) => {
      const [x, y] = pts[i];
      const isOpen = unlocked(ch), done = !!S.completed[ch.id];
      const g = mk('g', { class: 'map-node ' + (done ? 'done' : isOpen ? 'open' : 'locked') + (ch === nextOpen ? ' next' : ''), transform: 'translate(' + x + ' ' + y + ')', tabindex: isOpen ? '0' : '-1', role: 'button' });
      g.appendChild(mk('circle', { r: 34, class: 'mn-halo' }));
      g.appendChild(mk('circle', { r: 25, class: 'mn-ring' }));
      const num = mk('text', { class: 'mn-num', y: 1 }); num.textContent = done ? '✓' : NUM[i]; g.appendChild(num);
      const name = mk('text', { class: 'mn-name', y: 50 }); name.textContent = ch.title; g.appendChild(name);
      const sub = mk('text', { class: 'mn-sub', y: 69 }); sub.textContent = ch.subtitle.split('：')[0]; g.appendChild(sub);
      const st = chStars(ch);
      if (st.max && (done || st.got)) { const s = mk('text', { class: 'mn-stars', y: -36 }); s.textContent = '✦ ' + st.got + '/' + st.max; g.appendChild(s); }
      g.addEventListener('mouseenter', () => showDetail(ch));
      g.addEventListener('focus', () => showDetail(ch));
      g.addEventListener('click', () => enterCh(ch));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enterCh(ch); } });
      svg.appendChild(g);
    });
    wrap.appendChild(svg);
    // 窄屏列表
    const list = el('div', { class: 'map-list' });
    chs.forEach((ch, i) => {
      const isOpen = unlocked(ch), done = !!S.completed[ch.id];
      const st = chStars(ch);
      const it = el('button', { class: 'ml-item ' + (done ? 'done' : isOpen ? 'open' : 'locked'), type: 'button', onclick: () => enterCh(ch) },
        el('span', { class: 'ml-num', text: done ? '✓' : NUM[i] }),
        el('span', null, el('div', { class: 'ml-name', text: Book.chLabel(ch) + ' · ' + ch.title }), el('div', { class: 'ml-sub', text: ch.subtitle })),
        el('span', { class: 'ml-stars', text: st.max ? '✦ ' + st.got + '/' + st.max : '' }));
      list.appendChild(it);
    });
    wrap.appendChild(list);
    $view.appendChild(wrap);
    showDetail(nextOpen);
    $view.appendChild(detail);
    const qwrap = el('div', { class: 'map-quest' });
    Book.quest(qwrap, { vol: vol.id, title: '终极问题 · 进度' });
    $view.appendChild(qwrap);
    // 幕型图例：与顶栏进度点的形状 / 颜色一致
    const legend = el('div', { class: 'map-legend' }, el('span', { class: 'ml-t', text: '每一章里的幕' }));
    [['lesson', '讲解 · 探索 · 叙事'], ['film', '长镜头'], ['challenge', '挑战 · 试炼'], ['world', '应用'], ['puzzle', '趣题'], ['deep', '高观点'], ['proof', '证明']]
      .forEach(([k, label]) => legend.appendChild(el('span', { class: 'lg-item' }, el('span', { class: 'sp-node k-' + k + ' lg-dot' }), el('span', { text: label }))));
    $view.appendChild(legend);

    const settings = el('div', { class: 'map-settings' });
    const free = el('label', { class: 'toggle' }, el('input', { type: 'checkbox' }), el('span', { class: 'tg' }), el('span', { text: '自由探索（解锁全部章节）' }));
    const cb = free.querySelector('input');
    cb.checked = !!S.free;
    cb.addEventListener('change', () => { S.free = cb.checked; persist(); showMap(); });
    const reset = W.btn('重置全部进度', () => {
      if (confirm('确定清空所有进度、星与公式卡吗？此操作无法撤销。')) { const theme = S.theme; S = fresh(); S.theme = theme; persist(); updateTop(); showMap(); toast('进度已重置'); }
    }, { kind: 'quiet', small: true, icon: 'refresh' });
    const mkToggle = (label, on, set) => {
      const t = el('label', { class: 'toggle' }, el('input', { type: 'checkbox' }), el('span', { class: 'tg' }), el('span', { text: label }));
      const c = t.querySelector('input'); c.checked = on;
      c.addEventListener('change', () => { set(c.checked); persist(); });
      return t;
    };
    const vOn = mkToggle('像视频一样逐段呈现', S.video.on, v => { S.video.on = v; });
    const vAuto = mkToggle('自动播放', S.video.auto, v => { S.video.auto = v; });
    if (Book.config.unlockAll) settings.append(vOn, vAuto, el('span', { text: '全部章节与关卡均已开放' }), reset);
    else settings.append(vOn, vAuto, free, reset);
    $view.appendChild(settings);
    enterAnim();
    window.scrollTo(0, 0);
  }

  /* =========================================================
     导演：幻灯片式呈现
     ---------------------------------------------------------
     一幕 = 若干"页"（每页正好一屏，不滚动）；页内的段落（"拍"）逐段出现。
     分页按文字栏的实际高度自动计算：放不下的段落另起一页。
     → / 空格：下一段（本页满了就翻到下一页）；← ：上一页（再往前才是上一幕）。
     ========================================================= */
  const INTERACTIVE = 'button, input, select, textarea, .quiz, .num-input, .seg';
  const SPEEDS = [1, 1.5, 2, 0.75];
  const isEmpty = e => !e.children.length && !e.textContent.trim();
  const isWrapper = e => e.tagName === 'DIV' && !e.classList.contains('dialogue') && e.children.length > 1
    && (!e.className || /^(prose|story-text|c-body)$/.test(e.className));
  /** 收集"拍"；空的占位容器（互动后才会填内容）跟随它前面的那一拍一起显示、隐藏 */
  function collectBeats(root, out, pre) {
    for (const c of Array.from(root.children)) {
      if (c.classList.contains('scene-head')) continue;
      if (isEmpty(c)) { (out.length ? out[out.length - 1].att : pre).push(c); continue; }
      if (isWrapper(c)) { collectBeats(c, out, pre); continue; }
      out.push({ el: c, att: [], dlg: c.classList.contains('dialogue') && c.advance ? c : null, page: 0 });
    }
    return out;
  }
  function makeDirector(body, ctx, head) {
    let root = null, figs = [];
    const split = body.querySelector(':scope > .split');
    const stack = body.querySelector(':scope > .stack');
    const story = body.querySelector(':scope > .story');
    // 一幕里可以有几"节"（几个上下排的左文右图）：按节分页，每次只显示当前这一节
    let sections = [];
    const splits = Array.from(body.querySelectorAll(':scope > .split'));
    if (splits.length) sections = splits.map(sp => ({ el: sp, root: sp.querySelector(':scope > .col-text'), fig: sp.querySelector(':scope > .col-fig') }));
    else if (stack) sections = [{ el: stack, root: stack.querySelector(':scope > .prose'), fig: stack.querySelector(':scope > .stack-fig') }];
    else if (story) sections = [{ el: story, root: story.querySelector(':scope > .story-text'), fig: story.querySelector(':scope > .story-fig') }];
    sections = sections.filter(s => s.root);
    if (!sections.length) return null;
    root = sections[0].root;
    figs = sections.map(s => s.fig).filter(f => f && !isEmpty(f));
    const pre = [];
    const beats = [];
    sections.forEach((s, si) => { const from = beats.length; collectBeats(s.root, beats, pre); for (let k = from; k < beats.length; k++) beats[k].sec = si; });
    if (!beats.length) return null;
    let pageSec = [0];                          // 每一页属于哪一节

    const D = { playing: false, t: 0, dur: 2600, reason: '', ended: false, page: 0, pages: 1 };
    let n = beats.length;
    const shown = new Array(n).fill(false);     // 这一拍是否已经出现过
    let idx = 0, figsShown = false;
    const alive = b => b.el.isConnected;

    beats.forEach(b => b.el.classList.add('beat', 'beat-wait'));
    figs.forEach(f => f.classList.add('fig-wait'));

    /* ---------- 分页 ---------- */
    function paginate() {
      const keep = beats.map(b => [b.el.classList.contains('beat-wait'), b.el.classList.contains('beat-gone')]);
      const hid = sections.map(s => s.el.classList.contains('sec-hidden'));
      sections.forEach(s => s.el.classList.remove('sec-hidden'));
      // 窄屏上非首页的节会藏起标题（.head-off）；量高时先把标题放回来，否则标题高度量成 0，每页装得太多
      const offs = sections.map(s => s.root.classList.contains('head-off'));
      sections.forEach(s => s.root.classList.remove('head-off'));
      beats.forEach(b => { b.el.classList.remove('beat-wait', 'beat-gone'); b.el.classList.add('beat-measure'); });
      let page = -1;
      pageSec = [];
      sections.forEach((s, si) => {
        const r0 = s.root, prevScroll = r0.scrollTop;
        r0.scrollTop = 0;
        const rr = r0.getBoundingClientRect();
        const cs = getComputedStyle(r0);
        const h = r0.querySelector(':scope > .scene-head');
        const headBottom = h ? h.getBoundingClientRect().bottom - rr.top + 6 : parseFloat(cs.paddingTop) || 0;
        const avail = Math.max(120, r0.clientHeight - parseFloat(cs.paddingBottom || 0) - headBottom - 28);   // 留一点余量
        // 窄屏上只有每节第一页带标题，后面的页把标题的高度让给正文
        const availRest = NARROW.matches ? Math.max(120, r0.clientHeight - parseFloat(cs.paddingBottom || 0) - (parseFloat(cs.paddingTop) || 0) - 28) : avail;
        let room = avail;
        let start = null;
        page++; pageSec[page] = si;
        let prev = null, prevTop = 0, first = null;
        beats.forEach(b => {
          if (b.sec !== si) return;
          const r = b.el.getBoundingClientRect();
          const mb = parseFloat(getComputedStyle(b.el).marginBottom) || 0;
          const top = r.top - rr.top, bottom = r.bottom - rr.top + mb;
          if (r.height === 0 && start != null) { b.page = page; return; }
          if (start == null) { start = top; first = b; }
          else if (bottom - start > room) {
            page++; pageSec[page] = si; room = availRest;
            // 小标题不单独留在上一页底部：跟着它下面那一段翻到下一页
            if (prev && prev !== first && /^H[2-4]$/.test(prev.el.tagName)) { prev.page = page; start = prevTop; first = prev; }
            else { start = top; first = b; }
          }
          b.page = page; prev = b; prevTop = top;
        });
        r0.scrollTop = prevScroll;
      });
      beats.forEach((b, i) => { b.el.classList.remove('beat-measure'); b.el.classList.toggle('beat-wait', keep[i][0]); b.el.classList.toggle('beat-gone', keep[i][1]); });
      sections.forEach((s, i) => { s.el.classList.toggle('sec-hidden', hid[i]); s.root.classList.toggle('head-off', offs[i]); });
      D.pages = page + 1;
    }
    function apply() {
      beats.forEach((b, i) => {
        const here = b.page === D.page;
        b.el.classList.toggle('beat-wait', !shown[i]);
        b.el.classList.toggle('beat-gone', shown[i] && !here);
        b.att.forEach(a => a.classList.toggle('beat-gone', !here));
      });
      pre.forEach(a => a.classList.toggle('beat-gone', D.page !== 0));
      const si = pageSec[D.page] || 0;
      if (sections.length > 1) sections.forEach((s, i) => s.el.classList.toggle('sec-hidden', i !== si));
      const firstOfSec = D.page === 0 || (pageSec[D.page - 1] || 0) !== si;
      sections.forEach((s, i) => s.root.classList.toggle('head-off', NARROW.matches && i === si && !firstOfSec));
      root = sections[si].root;
    }
    function turnTo(k, dir) {
      if (k === D.page) return;
      const before = pageSec[D.page] || 0;
      D.page = U.clamp(k, 0, D.pages - 1);
      beats.forEach(x => x.el.classList.remove('beat-now', 'past'));
      apply();
      root.scrollTop = 0;
      root.classList.remove('turn-f', 'turn-b'); void root.offsetWidth;
      root.classList.add(dir < 0 ? 'turn-b' : 'turn-f');
      U.timeout(() => root.classList.remove('turn-f', 'turn-b'), 700);
      if ((pageSec[D.page] || 0) !== before) {
        const f = sections[pageSec[D.page] || 0].fig;
        if (f) { f.classList.remove('turn-f', 'turn-b'); void f.offsetWidth; f.classList.add(dir < 0 ? 'turn-b' : 'turn-f'); U.timeout(() => f.classList.remove('turn-f', 'turn-b'), 700); }
        requestAnimationFrame(fitFigs);
      }
      if (cur && cur.dir === D) renderPager();
    }
    // 读者刚刚动过的那一拍（点了测验、展开了推导……）：重新分页时优先让它留在眼前
    let touched = null, touchedAt = 0;
    sections.forEach(s => s.root.addEventListener('pointerdown', e => {
      const b = beats.find(x => x.el.contains(e.target));
      if (b) { touched = b; touchedAt = performance.now(); }
    }, true));
    function repaginate() {
      // 记住眼下这一页的第一段（或刚刚动过的那一拍），重新分页后翻回它所在的页
      const recent = touched && performance.now() - touchedAt < 60000 && touched.page === D.page && beats.includes(touched);
      let anchor = recent ? beats.indexOf(touched) : beats.findIndex((b, i) => shown[i] && b.page === D.page);
      if (anchor < 0) anchor = shown.lastIndexOf(true);
      paginate();
      D.page = anchor >= 0 ? Math.min(beats[anchor].page, D.pages - 1) : 0;
      apply();
      fitFigs();
      if (cur && cur.dir === D) renderPager();
    }

    function showFigs(delay) {
      if (figsShown) return;
      figsShown = true;
      const go = () => { figs.forEach(f => f.classList.remove('fig-wait')); };
      if (delay) U.timeout(go, delay); else go();
    }
    const inkable = e => /^(P|H3|H4|UL|OL)$/.test(e.tagName) || e.matches('.callout');
    function reveal(b, anim) {
      showFigs(anim ? 380 : 0);
      if (!anim) return;
      if (b.dlg) { const first = b.dlg.querySelector('.dlg-text, .dlg-narr'); if (first) U.ink(first); }
      else if (inkable(b.el)) U.ink(b.el);
      else { b.el.classList.add('beat-in'); U.timeout(() => b.el.classList.remove('beat-in'), 900); }
      beats.forEach(x => x.el.classList.remove('beat-now'));
      if (!b.dlg && inkable(b.el) && !b.el.matches('.callout')) b.el.classList.add('beat-now');
      const k = beats.indexOf(b);
      beats.forEach((x, i) => { if (i < k && x.page === b.page && !x.dlg && inkable(x.el)) x.el.classList.add('past'); });
      U.reach(b.el);
    }
    function finish() {
      beats.forEach(b => b.el.classList.remove('past', 'beat-now'));
      if (!D.ended) { D.ended = true; S.played[ctx.key] = true; persist(); }
      D.playing = false; D.reason = 'end';
      if (cur && cur.dir === D) renderPager();
    }
    function settle(b) {
      const text = b.dlg ? b.dlg.lastText() : b.el.textContent;
      D.dur = U.clamp(800 + text.replace(/\s+/g, '').length * 150, 2200, 11000);
      D.t = 0;
      const turn = !b.dlg && !b.el.matches('.no-turn') && (b.el.matches(INTERACTIVE) || b.el.querySelector(INTERACTIVE));
      if (turn) D.playing = false;
      if (idx >= n) finish();
      if (turn) D.reason = 'turn';
    }
    D.remaining = () => idx < n || D.page < D.pages - 1 || beats.some(b => b.dlg && alive(b) && b.dlg.remaining() > 0);
    /** [当前页, 总页数, 本页已出现的比例] */
    D.progress = () => {
      const mine = beats.filter(b => b.page === D.page);
      const on = mine.filter(b => shown[beats.indexOf(b)]).length;
      return [D.page, D.pages, mine.length ? on / mine.length : 1];
    };
    /** 前进一步；没有可前进的则返回 false */
    D.next = function () {
      if (cur && cur.cover && !cur.cover.gone) { dismissCover(); return true; }
      for (let k = 0; k < idx; k++) {
        const b = beats[k];
        if (b.dlg && alive(b) && b.dlg.remaining() > 0) { b.dlg.advance(); settle(b); return true; }
      }
      while (idx < n && !alive(beats[idx])) { shown[idx] = true; idx++; }
      if (idx < n) {
        const b = beats[idx];
        if (b.page > D.page + 1) { turnTo(D.page + 1, 1); return true; }   // 先翻过已经看过的页
        if (b.page !== D.page) turnTo(b.page, 1);
        shown[idx] = true; idx++;
        apply();
        reveal(b, true); settle(b);
        return true;
      }
      if (D.page < D.pages - 1) { turnTo(D.page + 1, 1); return true; }
      finish();
      return false;
    };
    /** 互动之后追加的内容：变成新的"拍"，重新分页，然后呈现第一段 */
    D.extend = function (els) {
      const si = pageSec[D.page] || 0;
      const r0 = sections[si].root;
      els.forEach(e => {
        if (e.parentNode !== r0) r0.appendChild(e);
        e.classList.add('beat', 'beat-wait');
        beats.push({ el: e, att: [], dlg: null, page: 0, sec: si });
        shown.push(false);
        if (typeof growRO !== 'undefined') growRO.observe(e);
      });
      n = beats.length;
      D.ended = false;
      repaginate();
      D.next();
      if (cur && cur.dir === D) renderPager();
    };
    /** 回到上一页；已经在第一页则返回 false */
    D.prev = function () {
      if (D.page > 0) { turnTo(D.page - 1, -1); return true; }
      return false;
    };
    D.goPage = function (k) {
      k = U.clamp(k, 0, D.pages - 1);
      const maxSeen = Math.max(0, ...beats.filter((b, i) => shown[i]).map(b => b.page));
      if (k <= maxSeen) { turnTo(k, k < D.page ? -1 : 1); return; }
      let guard = 400;
      while (D.page < k && guard-- > 0 && D.next()) { /* 快进 */ }
    };
    D.showAll = function (withDialogue) {
      while (idx < n) { shown[idx] = true; idx++; }
      if (withDialogue) beats.forEach(b => { if (b.dlg && alive(b) && b.dlg.remaining() > 0) b.dlg.showAll(); });
      apply();
      showFigs(0);
      finish();
    };
    D.play = function () {
      if (D.ended && !D.remaining()) return;
      D.playing = true; D.reason = ''; D.t = 0;
    };
    D.pause = function (why) { D.playing = false; D.reason = why || 'paused'; };
    D.toggle = () => (D.playing ? D.pause() : D.play());

    // 用户开始动手 → 自动暂停
    body.addEventListener('pointerdown', e => {
      if (!D.playing) return;
      if (e.target.closest('.dialogue') && !e.target.closest('input, canvas, .fig')) { D.t = 0; return; }
      D.pause('turn');
    });

    // 时钟：推进自动播放，并刷新播放器
    let last = '', tPrev = performance.now();
    U.loop(() => {
      const now = performance.now(), dms = Math.min(1000, now - tPrev);
      tPrev = now;
      if (D.playing) {
        D.t += dms * (S.video.speed || 1);
        if (D.t >= D.dur) { if (!D.next()) D.playing = false; }
      }
      const [pg, np, fr] = D.progress();
      const sig = pg + '/' + np + '/' + fr.toFixed(3) + D.playing + D.reason + D.ended + idx;
      if (sig !== last) { last = sig; renderPager(); }
      if (D.fill) D.fill.style.width = (D.playing ? U.clamp(D.t / D.dur, 0, 1) * 100 : 0) + '%';
    });

    // 分页：现在量一次；字体加载完、窗口大小改变后再量
    paginate(); apply();
    // 分页之后某一拍长高了（展开推导、揭晓答案、测验反馈、长镜头的分步列表……），
    // 当前页放不下时重新分页：长高的这一拍留在眼前，后面的拍挤到下一页。只剩一拍还放不下，就交给栏内滚动。
    let grown = new Set(), growPending = false;
    const growRO = new ResizeObserver(entries => {
      entries.forEach(en => grown.add(en.target));
      if (growPending) return;
      growPending = true;
      requestAnimationFrame(() => { growPending = false; const g = grown; grown = new Set(); checkGrow(g); });
    });
    beats.forEach(b => growRO.observe(b.el));
    U.onDispose(() => growRO.disconnect());
    function pageOverflows(r0) {
      const top = r0.getBoundingClientRect().top + r0.clientTop;
      for (const k of r0.children) { const r = k.getBoundingClientRect(); if (r.height > 0 && r.bottom - top + r0.scrollTop > r0.clientHeight + 6) return true; }
      return false;
    }
    function checkGrow(g) {
      if (!root || !root.isConnected || !(cur && cur.dir === D)) return;
      const vis = beats.filter((b, i) => b.page === D.page && shown[i] && b.el.getClientRects().length);
      if (vis.length < 2 || !pageOverflows(root)) return;
      const keep = vis.find(b => g.has(b.el)) || vis[vis.length - 1];
      const before = beats.map(b => b.page).join();
      paginate();
      if (beats.map(b => b.page).join() === before) return;
      D.page = Math.min(keep.page, D.pages - 1);
      beats.forEach(x => x.el.classList.remove('beat-now', 'past'));
      apply();
      renderPager();
    }
    const onResize = (() => { let t = 0; return () => { clearTimeout(t); t = setTimeout(repaginate, 180); }; })();
    window.addEventListener('resize', onResize);
    U.onDispose(() => window.removeEventListener('resize', onResize));
    if (document.fonts && document.fonts.addEventListener) {
      const onFonts = () => repaginate();
      document.fonts.addEventListener('loadingdone', onFonts);
      U.onDispose(() => document.fonts.removeEventListener('loadingdone', onFonts));
    }

    // 开场
    const start = () => { D.next(); if (S.video.auto && D.reason !== 'turn' && D.remaining()) D.play(); };
    if (S.played[ctx.key] || !S.video.on) {
      D.showAll();
    } else if (cur && cur.cover) {
      D.onCover = start;
      if (S.video.auto) U.timeout(() => { if (cur && cur.cover && !cur.cover.gone) dismissCover(); }, 2600);
    } else {
      U.timeout(start, 420);
    }
    return D;
  }

  /** 章节扉页（每章第一幕之前的一整屏） */
  function dismissCover() {
    if (!cur || !cur.cover || cur.cover.gone) return;
    const c = cur.cover;
    c.gone = true;
    c.classList.add('gone');
    setTimeout(() => c.remove(), 800);
    $view.classList.remove('has-cover');
    const D = cur.dir;
    if (D && D.onCover) { const f = D.onCover; D.onCover = null; f(); }
    renderPager();
  }

  /** 播放坞中间的播放器：一段一格表示"页"，当前页内的填充表示已出现的段落 */
  function playerEl(D) {
    const [pg, np, fr] = D.progress();
    const wrap = el('div', { class: 'player' });
    const ended = !D.remaining();
    const btn = el('button', {
      class: 'pl-btn' + (D.playing ? ' playing' : ''), type: 'button',
      title: ended ? '从头再看一遍这一幕' : (D.playing ? '暂停（P）' : '自动播放（P）'),
      html: U.icon(ended ? 'refresh' : D.playing ? 'pause' : 'playbtn'),
      onclick: () => {
        if (ended) { replay(); return; }
        D.toggle();
      },
    });
    const track = el('div', { class: 'pl-track', title: '点击翻到这一页' });
    D.fill = null;
    for (let k = 0; k < np; k++) {
      const seg = el('span', { class: 'pl-seg' + (k < pg ? ' done' : k === pg ? ' now' : '') });
      if (k === pg) {
        seg.appendChild(el('b', { style: { width: (fr * 100) + '%' } }));
        if (D.playing) { const fill = el('i'); seg.appendChild(fill); D.fill = fill; }
      }
      seg.addEventListener('click', () => { D.pause(); D.goPage(k); });
      track.appendChild(seg);
    }
    const sp = S.video.speed || 1;
    const speed = el('button', {
      class: 'pl-speed', type: 'button', title: '播放速度', text: sp + '×',
      onclick: () => { const i = SPEEDS.indexOf(sp); S.video.speed = SPEEDS[(i + 1) % SPEEDS.length]; persist(); renderPager(); },
    });
    const info = el('span', { class: 'pl-info' });
    if (D.reason === 'turn') info.appendChild(el('span', { class: 'pl-turn', text: '轮到你了' }));
    else info.innerHTML = '<b>' + (pg + 1) + '</b> / ' + np + ' 页';
    wrap.append(btn, track, info, speed);
    if (!D.ended) wrap.appendChild(el('button', { class: 'pl-all', type: 'button', text: '不逐段', title: '跳过逐段出现，直接显示每一页的全部内容', onclick: () => { D.pause(); D.showAll(true); renderPager(); } }));
    return wrap;
  }
  Book.director = () => (cur && cur.dir) || null;   // 调试用
  function replay() {
    if (!cur) return;
    S.played[cur.ctx.key] = false; persist();
    const { ch, idx } = cur;
    showScene(ch, idx);
  }

  /* ---------- 幕 ---------- */
  function makeCtx(ch, sc) {
    const key = keyOf(ch, sc);
    if (!S.state[key]) S.state[key] = {};
    const ctx = {
      ch, scene: sc, key,
      get done() { return !!S.done[key]; },
      state: S.state[key],
      save: persist,
      advance: null,
      complete() {
        if (!S.done[key]) { S.done[key] = true; persist(); }
        renderPager(); setCenter(ch, sc.index);
      },
      stars(n) {
        const max = sc.stars || 3;
        n = U.clamp(Math.round(n), 0, max);
        const prev = S.stars[key] || 0;
        if (n > prev) {
          S.stars[key] = n; persist(); updateTop();
          toast(U.icon('star') + ' 获得 ' + n + ' 颗星' + (prev ? '（新纪录）' : ''));
        }
        return n;
      },
      bestStars: () => S.stars[key] || 0,
      award(id) {
        if (!Book.cards[id]) { console.warn('unknown card', id); return; }
        if (!S.cards.includes(id)) { S.cards.push(id); persist(); updateTop(); queueCard(id); }
      },
      has: id => S.cards.includes(id),
      /** 互动之后追加内容：交给导演，变成新的段落与页；返回是否接手 */
      more(els) {
        const D = cur && cur.ctx === ctx ? cur.dir : null;
        if (!D || !D.extend) return false;
        D.extend(Array.isArray(els) ? els : [els]);
        return true;
      },
      toast,
      next: () => navNext(true),
      prev: () => navPrev(),
    };
    return ctx;
  }
  /* 栏里还有没露出来的内容（窄屏上图栏常见）：底部渐隐，提示可以在栏内滑动 */
  const NARROW = window.matchMedia('(max-width: 960px)');     // 与 CSS 里上下排的断点一致
  const MORE_SEL = '.slides .col-text, .slides .col-fig';
  function hasMore(c) {
    if (c.scrollHeight - c.clientHeight - c.scrollTop <= 8) return false;
    // 只是最后一段的外边距、栏的内边距撑出来的空白，不算"还有内容"
    const limit = c.getBoundingClientRect().top + c.clientTop + c.clientHeight - 6;
    for (const k of c.children) { const r = k.getBoundingClientRect(); if (r.height > 0 && r.bottom > limit) return true; }
    return false;
  }
  function markMore() {
    if (!document.body.classList.contains('is-slides')) return;
    document.querySelectorAll(MORE_SEL).forEach(c => {
      const more = hasMore(c);
      if (more !== c.classList.contains('more-below')) c.classList.toggle('more-below', more);
    });
  }
  document.addEventListener('scroll', e => { const t = e.target; if (t && t.matches && t.matches(MORE_SEL)) markMore(); }, true);
  setInterval(markMore, 700);

  /* 图栏放不下几张图（矮屏、窄屏）：收成一叠，顶上一排小标签，一次看一张，不必在栏里上下滑。
     每张 .fig 开一组，跟在它后面的读数、表格归入这一组。 */
  function colOverflows(col) {
    col.scrollTop = 0;
    const limit = col.getBoundingClientRect().top + col.clientTop + col.clientHeight + 6;
    for (const k of col.children) { const r = k.getBoundingClientRect(); if (r.height > 0 && r.bottom > limit) return true; }
    return false;
  }
  function undeck(col) {
    const t = col.querySelector(':scope > .fig-tabs');
    if (t) t.remove();
    col.querySelectorAll(':scope > .deck-off').forEach(x => x.classList.remove('deck-off'));
    col.querySelectorAll(':scope > .fig').forEach(f => { f.style.counterSet = ''; });
    col.classList.remove('decked');
  }
  function deck(col) {
    const groups = [];
    for (const k of col.children) {
      if (k.hidden || getComputedStyle(k).display === 'none') continue;
      if (k.classList.contains('fig') || k.classList.contains('w-table-wrap') || !groups.length) groups.push([k]); else groups[groups.length - 1].push(k);
    }
    if (groups.length < 2) return false;
    // 图号先按眼下的顺序记住：藏起来的图不计数，否则每张都会变成 01
    let n = 0;
    const nums = new Map();
    col.closest('.scene-body').querySelectorAll('.fig').forEach(f => { if (f.getClientRects().length) { n++; nums.set(f, n); } });
    const tabs = el('div', { class: 'fig-tabs', role: 'tablist', 'aria-label': '这一栏的图' });
    const show = i => {
      col._deck = i;
      groups.forEach((g, j) => g.forEach(x => x.classList.toggle('deck-off', j !== i)));
      tabs.querySelectorAll('.fig-tab').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', String(j === i)); });
      col.scrollTop = 0;
      Plot.refitAll();
      markMore();
    };
    groups.forEach((g, i) => {
      const f = g.find(x => x.classList.contains('fig'));
      if (f && nums.has(f)) f.style.counterSet = 'fig ' + nums.get(f);
      const title = f && f.querySelector('.fig-title');
      const no = f && nums.has(f) ? String(nums.get(f)).padStart(2, '0') : '';
      const isTable = !f && g[0].classList.contains('w-table-wrap');
      const b = el('button', { type: 'button', class: 'fig-tab', role: 'tab', title: title ? title.textContent.trim() : '',
        html: (no ? '<b>' + no + '</b>' : '') + '<span>' + (title ? title.innerHTML : isTable ? '数值表' : '图 ' + (i + 1)) + '</span>' });
      b.addEventListener('click', () => show(i));
      tabs.appendChild(b);
    });
    col.prepend(tabs);
    col.classList.add('decked');
    show(Math.min(col._deck || 0, groups.length - 1));
    return true;
  }
  function fitFigs() {
    Plot.refitAll();
    if (!document.body.classList.contains('is-slides')) return;
    document.querySelectorAll('.slides .split:not(.sec-hidden) > .col-fig').forEach(col => {
      if (col.classList.contains('decked')) { undeck(col); Plot.refitAll(); }
      if (colOverflows(col)) deck(col);
    });
    markMore();
  }
  Book.fitFigs = fitFigs;

  function showScene(ch, idx) {
    leave(); scope = U.beginScope();
    const sc = ch.scenes[idx];
    S.maxSeen[ch.id] = Math.max(S.maxSeen[ch.id] != null ? S.maxSeen[ch.id] : -1, idx);
    S.last = { ch: ch.id, idx }; S.started = true;
    S.lastV = S.lastV || {}; S.lastV[ch.vol.id] = { ch: ch.id, idx };
    setVolBrand(ch.vol);
    persist();
    setCenter(ch, idx);
    document.body.classList.add('is-slides');
    $view.className = 'view scene-view slides kind-' + sc.kind;
    $view.innerHTML = '';
    const kind = KIND[sc.kind] || KIND.lesson;
    const pad = n => String(n).padStart(2, '0');
    const head = el('div', { class: 'scene-head k-' + sc.kind },
      el('div', { class: 'kicker', html:
        '<span class="k-no">' + pad(idx + 1) + '<small>/' + pad(ch.scenes.length) + '</small></span>'
        + '<span class="k-kind">' + U.icon(kind.icon) + '<span>' + kind.label + '</span></span>'
        + (sc.tag ? '<span class="scene-tag">' + U.esc(sc.tag) + '</span>' : '')
        + '<span class="k-ch">' + Book.chLabel(ch) + ' · ' + U.esc(ch.title) + '</span>' }),
      el('h1', { class: 'scene-title', html: U.md(sc.title) }));
    const body = el('section', { class: 'scene-body' });
    $view.append(head, body);
    const ctx = makeCtx(ch, sc);
    cur = { ch, idx, sc, ctx };
    // 每章第一幕：先是一整屏的章节扉页
    if (idx === 0) {
      const cover = el('div', { class: 'chapter-cover', role: 'button', tabindex: '0', 'aria-label': '开始本章' },
        el('div', { class: 'op-mark', 'aria-hidden': 'true', text: pad(ch.local) }),
        el('div', { class: 'op-num', text: Book.chLabel(ch) }),
        el('div', { class: 'op-title', text: ch.title }),
        el('div', { class: 'op-sub', text: ch.subtitle }),
        el('div', { class: 'op-orn', html: '<span></span><i></i><span></span>' }),
        ch.question ? el('p', { class: 'op-q', html: U.md(ch.question) }) : null,
        el('div', { class: 'op-hint', html: '按 <kbd>→</kbd> 或点击开始' }));
      cover.addEventListener('click', () => dismissCover());
      $view.appendChild(cover);
      $view.classList.add('has-cover');
      cur.cover = cover;
    }
    let ok = true;
    try { sc.render(body, ctx); }
    catch (e) { ok = false; console.error(e); body.appendChild(el('div', { class: 'error-box', text: '这一幕渲染出错：\n' + (e && e.stack || e) })); }
    // 标题放进文字栏顶部，让右边的图拿到整屏高度；分节的幕，每一节都放一份
    const textRoots = Array.from(body.querySelectorAll(':scope > .split > .col-text, :scope > .stack > .prose, :scope > .story > .story-text'));
    textRoots.forEach((r, i) => r.prepend(i === 0 ? head : head.cloneNode(true)));
    if (ok) { try { cur.dir = makeDirector(body, ctx, head); } catch (e) { console.error(e); cur.dir = null; } }
    renderPager();
    enterAnim();
    window.scrollTo(0, 0);
    requestAnimationFrame(fitFigs);
  }
  function isLocked() {
    if (!cur) return false;
    if (Book.config.unlockAll) return false;
    return !!cur.sc.gate && !S.done[cur.ctx.key];
  }
  function renderPager() {
    if (!cur) { $pager.hidden = true; return; }
    $pager.hidden = false;
    $pager.innerHTML = '';
    const { ch, idx, sc } = cur;
    const n = ch.scenes.length;
    const last = idx === n - 1;
    const D = cur.dir;
    const onCover = cur.cover && !cur.cover.gone;
    const prevLabel = D && D.page > 0 && !onCover ? '上一页' : (idx > 0 ? '上一幕' : '目录');
    const prev = W.btn(prevLabel, () => navPrev(), { icon: 'left', kind: 'quiet' });
    const mid = D ? playerEl(D)
      : el('div', { class: 'pg-mid', html: '<b>' + (idx + 1) + '</b> / ' + n + '<span class="pg-title">　·　' + U.esc(plain(sc.title)) + '</span>' });
    const right = el('div', { class: 'pg-right' });
    if (onCover) {
      const b = W.btn('开始', () => dismissCover(), { kind: 'primary' });
      b.innerHTML = '<span>开始</span>' + U.icon('right');
      right.append(b);
    } else if (D && D.remaining()) {
      const b = W.btn('继续', () => navNext(true), { kind: 'primary' });
      b.innerHTML = '<span>继续</span>' + U.icon('step');
      b.title = '下一段（→ 或空格）';
      right.append(b);
    } else if (isLocked()) {
      right.append(
        el('button', { class: 'pg-skip', type: 'button', text: '跳过', title: '跳过这一关（不会获得奖励）', onclick: () => (last ? finishChapter(ch) : go('c/' + ch.id + '/' + (idx + 1))) }),
        el('span', { class: 'pg-lock', html: U.icon('lock') + '<span>完成本关后继续</span>' }));
    } else {
      right.append(W.btn(last ? '完成本章' : '下一幕', () => navNext(true), { kind: 'primary', icon: last ? 'check' : 'right' }));
      const b = right.querySelector('.btn');
      if (!last) { b.innerHTML = '<span>下一幕</span>' + U.icon('right'); }
    }
    $pager.append(el('div', { class: 'pg-left' }, prev), mid, right);
  }
  function navNext(fromButton) {
    if (!cur) return;
    if (cur.cover && !cur.cover.gone) { dismissCover(); return; }
    if (cur.dir && cur.dir.next()) { renderPager(); return; }
    if (cur.ctx.advance && cur.ctx.advance()) return;
    if (isLocked()) {
      const lk = $pager.querySelector('.pg-lock');
      if (lk) { lk.classList.remove('pulse'); void lk.offsetWidth; lk.classList.add('pulse'); }
      return;
    }
    const { ch, idx } = cur;
    if (idx < ch.scenes.length - 1) go('c/' + ch.id + '/' + (idx + 1));
    else finishChapter(ch);
  }
  function navPrev() {
    if (!cur) return;
    if (cur.dir && !(cur.cover && !cur.cover.gone) && cur.dir.prev()) { renderPager(); return; }
    const { ch, idx } = cur;
    if (idx > 0) go('c/' + ch.id + '/' + (idx - 1));
    else go('map/' + ch.vol.id);
  }
  function finishChapter(ch) {
    const first = !S.completed[ch.id];
    S.completed[ch.id] = true; persist(); updateTop();
    const st = chStars(ch);
    const nextCh = ch.vol.chapters[ch.local + 1];
    const nextVol = nextCh ? null : Book.volumes[ch.vol.index + 1];
    const cards = Book.cardOrder.filter(id => Book.cards[id].chapter === ch.id);
    const got = cards.filter(id => S.cards.includes(id)).length;
    modal(m => {
      m.append(
        el('div', { class: 'm-kicker', text: Book.chLabel(ch) + (first ? ' · 完成' : ' · 再次完成') }),
        el('h3', { text: ch.title }),
        el('p', { html: U.md(ch.outro || '这一段路走完了。') }),
        el('div', { class: 'm-stats' },
          st.max ? W.readout('本章星数', { color: 'gold', value: st.got + ' / ' + st.max }) : null,
          cards.length ? W.readout('本章公式卡', { value: got + ' / ' + cards.length }) : null),
        el('div', { class: 'm-actions' },
          W.btn('返回地图', () => { closeOverlays(); go('map/' + ch.vol.id); }, { icon: 'map' }),
          nextCh ? W.btn('下一章 · ' + nextCh.title, () => { closeOverlays(); go('c/' + nextCh.id + '/0'); }, { kind: 'primary', icon: 'right' })
            : nextVol ? W.btn('翻开' + nextVol.no + ' · ' + nextVol.name, () => { closeOverlays(); go('v/' + nextVol.id); }, { kind: 'primary', icon: 'right' }) : null));
    });
  }

  /* ---------- 弹窗 / 抽屉 / 提示 ---------- */
  let overlays = [];
  function closeOverlays() { overlays.forEach(o => o.remove()); overlays = []; }
  function modal(build, o = {}) {
    const scrim = el('div', { class: 'scrim' });
    const wrap = el('div', { class: 'modal-wrap' });
    const m = el('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' });
    wrap.appendChild(m);
    const close = () => { scrim.remove(); wrap.remove(); overlays = overlays.filter(x => x !== scrim && x !== wrap); o.onClose && o.onClose(); };
    if (!o.sticky) wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
    m.close = close;
    build(m, close);
    document.body.append(scrim, wrap);
    overlays.push(scrim, wrap);
    const btn = m.querySelector('.btn.primary') || m.querySelector('.btn');
    if (btn) setTimeout(() => btn.focus(), 50);
    return m;
  }
  Book.modal = modal;

  function cardEl(id, big) {
    const c = Book.cards[id];
    const has = S.cards.includes(id);
    const ch = Book.byId(c.chapter);
    const e = el('div', { class: 'fcard' + (has ? '' : ' locked') + (big ? ' big' : '') },
      el('div', { class: 'fcard-top' }, el('span', { text: ch ? Book.chLabelFull(ch) : '' }), has ? el('span', { class: 'gem' }) : null),
      el('div', { class: 'fcard-name', text: has ? c.name : '未获得' }),
      el('div', { class: 'fcard-formula', html: has ? U.tex(c.formula, false) : '?' }),
      has && c.desc ? el('div', { class: 'fcard-desc', html: U.md(c.desc) }) : null);
    return e;
  }
  Book.cardEl = cardEl;
  /** 本章公式卡一览（收获幕用） */
  Book.cardGrid = function (parent, chId) {
    const grid = el('div', { class: 'codex-grid' });
    Book.cardOrder.filter(id => Book.cards[id].chapter === chId).forEach(id => grid.appendChild(cardEl(id)));
    if (parent) parent.appendChild(grid);
    return grid;
  };

  const cardQueue = [];
  let cardShowing = false;
  function queueCard(id) { cardQueue.push(id); if (!cardShowing) nextCard(); }
  function nextCard() {
    const id = cardQueue.shift();
    if (!id) { cardShowing = false; return; }
    cardShowing = true;
    modal((m, close) => {
      m.append(
        el('div', { class: 'm-kicker', text: '获得公式卡' }),
        el('div', { class: 'm-card' }, cardEl(id, true)),
        el('div', { class: 'm-actions' }, W.btn('收入图鉴', () => close(), { kind: 'primary', icon: 'check' })));
    }, { onClose: () => setTimeout(nextCard, 120) });
  }

  function openCodex() {
    closeOverlays();
    const scrim = el('div', { class: 'scrim', onclick: () => close() });
    const d = el('aside', { class: 'drawer', role: 'dialog', 'aria-label': '公式卡图鉴' });
    const close = () => { scrim.remove(); d.remove(); overlays = overlays.filter(x => x !== scrim && x !== d); };
    const have = S.cards.filter(id => Book.cards[id]).length;
    d.append(el('div', { class: 'drawer-head' },
      el('div', null, el('h2', { text: '公式卡图鉴' }), el('div', { class: 'sub', text: '已收集 ' + have + ' / ' + Book.cardOrder.length })),
      W.btn('', close, { kind: 'quiet', icon: 'x' })));
    const body = el('div', { class: 'drawer-body' });
    let lastVolShown = null;
    Book.chapters.forEach(ch => {
      const ids = Book.cardOrder.filter(id => Book.cards[id].chapter === ch.id);
      if (!ids.length) return;
      if (Book.volumes.length > 1 && ch.vol !== lastVolShown) { lastVolShown = ch.vol; body.appendChild(el('h3', { class: 'codex-vol', text: ch.vol.no + ' · ' + ch.vol.name })); }
      const g = el('div', { class: 'codex-group' }, el('h4', { text: Book.chLabel(ch) + ' · ' + ch.title }));
      const grid = el('div', { class: 'codex-grid' });
      ids.forEach(id => grid.appendChild(cardEl(id)));
      g.appendChild(grid);
      body.appendChild(g);
    });
    d.appendChild(body);
    document.body.append(scrim, d);
    overlays.push(scrim, d);
  }
  Book.openCodex = openCodex;

  function toast(html) {
    const t = el('div', { class: 'toast', html });
    $toasts.appendChild(t);
    setTimeout(() => t.remove(), 2700);
  }
  Book.toast = toast;

  /* ---------- 键盘 ---------- */
  function onKey(e) {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.key === 'Escape') { if (overlays.length) { closeOverlays(); cardQueue.length = 0; cardShowing = false; } return; }
    if (overlays.length) return;
    if (!cur) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); navNext(true); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); navPrev(); }
    else if ((e.key === ' ' || e.key === 'Enter') && cur.cover && !cur.cover.gone) { e.preventDefault(); dismissCover(); }
    else if (e.key === ' ' && !(t && t.tagName === 'BUTTON')) {
      if (cur.dir && cur.dir.remaining()) { e.preventDefault(); cur.dir.next(); renderPager(); }
      else if (cur.ctx.advance && cur.ctx.advance()) e.preventDefault();
    } else if ((e.key === 'p' || e.key === 'P' || e.key === 'k') && cur.dir) { e.preventDefault(); cur.dir.toggle(); renderPager(); }
  }

  /* ---------- 启动 ---------- */
  Book.start = function () {
    load();
    const q = new URLSearchParams(location.search);
    if (q.get('free') === '1') { S.free = true; persist(); }
    initTheme();
    shell();
    window.addEventListener('hashchange', route);
    document.addEventListener('keydown', onKey);
    route();
    booted = true;
    // 字体加载后重绘画布
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Theme.refresh());
  };
})();
