/* =========================================================
   U —— 通用工具；Theme —— 主题色
   ========================================================= */
(function () {
  'use strict';
  const U = {};

  /* ---------- DOM ---------- */
  U.el = function (tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') e.className = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
        else if (k === 'html') e.innerHTML = v;
        else if (k === 'text') e.textContent = v;
        else if (k === 'dataset') Object.assign(e.dataset, v);
        else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    }
    return e;
  };
  U.$ = (s, r) => (r || document).querySelector(s);
  U.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  U.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 数学排版 ---------- */
  /*
   * 色彩语义（与画板上的图形一致，正文与公式里用同一种颜色追踪同一个对象）：
   *   \cf{…} 函数 / 主曲线（蓝）     \cd{…} 导数 / 变化率（绿）
   *   \ct{…} 切线 · 割线 · 焦点（朱） \cx{…} 自变量 · 增量（金）
   *   \cv{…} 二阶 · 弯曲 · 辅助（紫） \cm{…} 次要（灰）
   */
  const MACROS = {
    '\\dd': '\\mathrm{d}',
    '\\e': '\\mathrm{e}',
    '\\cf': '\\htmlClass{m-f}{#1}',
    '\\cd': '\\htmlClass{m-d}{#1}',
    '\\ct': '\\htmlClass{m-t}{#1}',
    '\\cx': '\\htmlClass{m-x}{#1}',
    '\\cv': '\\htmlClass{m-v}{#1}',
    '\\cm': '\\htmlClass{m-m}{#1}',
    // 《偶然》：理论 / 概率 / 分布（蓝）、实验 / 频率 / 样本（金）、事件 A / 焦点 / 误差（朱）、事件 B / 条件 / 已知（绿）、期望 / 累积 / 极限（紫）
    '\\cP': '\\htmlClass{m-f}{#1}',
    '\\cS': '\\htmlClass{m-x}{#1}',
    '\\cA': '\\htmlClass{m-t}{#1}',
    '\\cB': '\\htmlClass{m-d}{#1}',
    '\\cE': '\\htmlClass{m-v}{#1}',
  };
  U.tex = function (src, display) {
    if (window.katex) {
      try {
        return katex.renderToString(src, {
          displayMode: !!display, throwOnError: false, trust: true, strict: 'ignore',
          output: 'html', macros: Object.assign({}, MACROS),
        });
      } catch (e) { /* fall through */ }
    }
    return '<code class="tex-fallback">' + U.esc(src) + '</code>';
  };
  /**
   * 轻量 markdown：$$display$$、$inline$、**粗体**、==朱砂强调==、
   * {p|语义色文字}（《偶然》：p 理论 蓝 / s 实验 金 / a 事件A 朱 / b 事件B 绿 / e 期望 紫；也接受 f d t x v m）
   */
  U.md = function (s) {
    if (s == null) return '';
    s = String(s);
    const parts = [];
    const keep = h => '\u0000' + (parts.push(h) - 1) + '\u0000';
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => keep('<div class="math-block">' + U.tex(m, true) + '</div>'));
    // 行内公式与紧随其后的中文标点不拆行（避免"。"单独落到下一行）
    s = s.replace(/\$([^$\n]+?)\$([，。、；：！？）」』”》…]*)/g, (_, m, punct) =>
      keep(punct ? '<span class="tex-nb">' + U.tex(m, false) + punct + '</span>' : U.tex(m, false)));
    s = s.replace(/\{([fdtxvmpsabe])\|([^{}|]+)\}/g, (_, k, t) => '<span class="m-' + ({ p: 'f', s: 'x', a: 't', b: 'd', e: 'v' }[k] || k) + '">' + t + '</span>');
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/==(.+?)==/g, '<em>$1</em>');
    s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => parts[+i]);
    return s;
  };
  /** 把若干段落（数组或用空行分隔的字符串）加入容器 */
  U.paras = function (parent, src) {
    const list = Array.isArray(src) ? src : String(src).split(/\n\s*\n/);
    for (const p of list) {
      const t = p.trim();
      if (!t) continue;
      if (t.startsWith('$$') && t.endsWith('$$')) parent.appendChild(U.el('div', { html: U.md(t) }));
      else parent.appendChild(U.el('p', { html: U.md(t) }));
    }
    return parent;
  };

  /**
   * 墨迹渐显：把元素里的文字拆成逐字淡入（公式整体作为一个单位），
   * 动画结束后还原为普通文本节点。返回动画总时长（毫秒）。
   */
  U.ink = function (root, o = {}) {
    if (!root || root.dataset.inked) return 0;
    root.dataset.inked = '1';
    const units = [];
    (function walk(node) {
      for (const c of Array.from(node.childNodes)) {
        if (c.nodeType === 3) { if (c.nodeValue.trim()) units.push(c); }
        else if (c.nodeType === 1) {
          if (c.classList.contains('katex') || c.classList.contains('math-block')) units.push(c);
          else if (!c.matches('button, input, select, textarea, canvas, svg, .plot, .fig, .ink-skip')) walk(c);
        }
      }
    })(root);
    let total = 0;
    units.forEach(u => { total += u.nodeType === 3 ? u.nodeValue.length : 4; });
    if (!total) return 0;
    const step = Math.min(o.step || 26, (o.max || 1600) / total);
    let k = 0;
    const restore = [];
    for (const u of units) {
      if (u.nodeType === 3) {
        const txt = u.nodeValue, frag = document.createDocumentFragment(), spans = [];
        for (const ch of txt) {
          const s = document.createElement('span');
          s.className = 'ink-c'; s.textContent = ch;
          s.style.setProperty('--d', Math.round(k * step) + 'ms');
          k++; frag.appendChild(s); spans.push(s);
        }
        if (!u.parentNode) continue;
        u.parentNode.replaceChild(frag, u);
        restore.push(() => {
          const first = spans[0];
          if (!first || !first.parentNode) return;
          first.parentNode.insertBefore(document.createTextNode(txt), first);
          spans.forEach(s => s.remove());
        });
      } else {
        u.classList.add('ink-c');
        u.style.setProperty('--d', Math.round(k * step) + 'ms');
        k += 4;
        restore.push(() => { u.classList.remove('ink-c'); u.style.removeProperty('--d'); });
      }
    }
    const dur = Math.round(k * step) + 600;
    setTimeout(() => restore.forEach(f => f()), dur + 120);
    return dur;
  };

  /**
   * 让元素进入可视范围。幻灯片里页面本身不滚动：只在所在的栏（文字栏 / 图栏）内部滚动；
   * 普通页面则滚动窗口（避开顶栏与底部播放坞）。
   */
  U.reach = function (e) {
    if (!e) return;
    requestAnimationFrame(() => {
      const box = e.closest('.col-text, .col-fig, .stack > .prose, .stack-fig');
      if (box && box.scrollHeight > box.clientHeight + 2) {
        const r = e.getBoundingClientRect(), b = box.getBoundingClientRect();
        if (r.bottom > b.bottom - 16) box.scrollBy({ top: Math.max(0, Math.min(r.bottom - b.bottom + 28, r.top - b.top - 16)), behavior: 'smooth' });
        return;
      }
      if (document.body.classList.contains('is-slides')) return;
      const r = e.getBoundingClientRect();
      const pager = document.querySelector('.pager');
      const top = 56 + 28;
      const bottom = (pager && !pager.hidden ? pager.getBoundingClientRect().top : window.innerHeight) - 24;
      if (r.bottom > bottom) window.scrollBy({ top: Math.max(0, Math.min(r.bottom - bottom, r.top - top)), behavior: 'smooth' });
    });
  };

  /* ---------- 数值 ---------- */
  U.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  U.lerp = (a, b, t) => a + (b - a) * t;
  /** 对数插值：适合"缩小到 0"的量（h、Δt、放大倍数） */
  U.loglerp = (a, b, t) => a * Math.pow(b / a, t);
  U.ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  U.easeOut = t => 1 - Math.pow(1 - t, 3);
  U.easeIn = t => t * t * t;
  U.smooth = t => { t = U.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  U.smoother = t => { t = U.clamp(t, 0, 1); return t * t * t * (t * (6 * t - 15) + 10); };
  U.sine = t => 0.5 - 0.5 * Math.cos(Math.PI * U.clamp(t, 0, 1));
  /** 带一点回弹的缓出（用于微交互） */
  U.back = t => { const c = 1.4; t = U.clamp(t, 0, 1) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };
  U.rand = (a, b) => a + Math.random() * (b - a);
  U.randint = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  U.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  U.shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  U.range = (n) => Array.from({ length: n }, (_, i) => i);
  U.deriv = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
  U.deriv2 = (f, x, h = 1e-4) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);

  /** 数字格式：去掉多余的 0，用真正的减号 */
  U.fmt = function (x, d = 3, opts) {
    if (x === Infinity) return '∞';
    if (x === -Infinity) return '−∞';
    if (typeof x !== 'number' || isNaN(x)) return '—';
    const fixed = opts && opts.fixed;
    let s;
    if (Math.abs(x) >= 1e6 || (Math.abs(x) < Math.pow(10, -d) && x !== 0 && !fixed)) {
      s = x.toExponential(Math.max(1, Math.min(3, d - 1)));
      s = s.replace(/\.?0+e/, 'e');
    } else {
      s = x.toFixed(d);
      if (!fixed && s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    }
    if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);      // −0、−0.00 这类显示成 0
    return s.replace(/^-/, '−');
  };
  /** 有效数字格式 */
  U.sig = function (x, n = 4) {
    if (!isFinite(x)) return U.fmt(x);
    if (x === 0) return '0';
    const d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(x))));
    return U.fmt(x, Math.min(d, 12));
  };
  U.niceStep = function (raw) {
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  };
  /** 把用户输入的简单算式变成数字："1/2"、"2*pi"、"sqrt(2)"、"e^2" */
  U.parseNum = function (str) {
    if (str == null) return NaN;
    let s = String(str).trim().toLowerCase()
      .replace(/[，,]/g, '.').replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/')
      .replace(/π/g, 'pi').replace(/√/g, 'sqrt');
    if (!s) return NaN;
    // 省略乘号：12pi、2sqrt(3)、3(1+2)、pi(2)……（1e-5 这样的科学计数法不动）
    s = s.replace(/(\d|\))\s*(?=(pi|sqrt|ln|sin|cos|exp|\(|e(?![+\-]?\d)))/g, '$1*')
      .replace(/\b(pi|e)\s*(?=(\d|\(|pi\b|sqrt|ln|sin|cos|exp))/g, '$1*');
    if (!/^[0-9+\-*/().\s^a-z]*$/.test(s)) return NaN;
    const words = s.match(/[a-z]+/g) || [];
    for (const w of words) if (!['pi', 'e', 'sqrt', 'ln', 'sin', 'cos', 'exp'].includes(w)) return NaN;
    s = s.replace(/\^/g, '**')
      .replace(/\bpi\b/g, '(Math.PI)').replace(/\be\b/g, '(Math.E)')
      .replace(/\bsqrt\b/g, 'Math.sqrt').replace(/\bln\b/g, 'Math.log')
      .replace(/\bsin\b/g, 'Math.sin').replace(/\bcos\b/g, 'Math.cos').replace(/\bexp\b/g, 'Math.exp');
    try { const v = Function('"use strict";return (' + s + ')')(); return typeof v === 'number' ? v : NaN; }
    catch (e) { return NaN; }
  };

  /* ---------- 作用域：离开一幕时统一清理 ---------- */
  U._scope = null;
  U.beginScope = function () { const s = []; U._scope = s; return s; };
  U.endScope = function (s) {
    if (!s) return;
    while (s.length) { const fn = s.pop(); try { fn(); } catch (e) { console.error(e); } }
    if (U._scope === s) U._scope = null;
  };
  U.onDispose = function (fn) { if (U._scope) U._scope.push(fn); return fn; };
  /** requestAnimationFrame 循环：cb(dt秒, 总时间秒)；返回 false 则停止 */
  U.loop = function (cb) {
    let raf = 0, last = 0, total = 0, stopped = false;
    const f = t => {
      if (stopped) return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t; total += dt;
      if (cb(dt, total) === false) { stopped = true; return; }
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    const h = { stop() { stopped = true; cancelAnimationFrame(raf); }, get running() { return !stopped; } };
    U.onDispose(h.stop);
    return h;
  };
  U.timeout = function (fn, ms) { const id = setTimeout(fn, ms); U.onDispose(() => clearTimeout(id)); return id; };
  U.interval = function (fn, ms) { const id = setInterval(fn, ms); U.onDispose(() => clearInterval(id)); return id; };
  /** 补间：U.tween(ms, t => ..., done) */
  U.tween = function (ms, step, done, ease = U.ease) {
    let t0 = null;
    return U.loop((dt, total) => {
      if (t0 === null) t0 = total;
      const k = Math.min(1, (total - t0) * 1000 / ms);
      step(ease(k));
      if (k >= 1) { done && done(); return false; }
    });
  };

  /* ---------- 存储 ---------- */
  U.store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };

  /* ---------- 图标 ---------- */
  const ICONS = {
    left: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
    cards: '<rect x="3.5" y="6.5" width="12" height="15" rx="2"/><path d="M8 3.5h10a2 2 0 0 1 2 2V18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    star: '<path d="M12 2.5l2.4 7.1 7.1 2.4-7.1 2.4L12 21.5l-2.4-7.1L2.5 12l7.1-2.4z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    story: '<path d="M3 5.5h6a3 3 0 0 1 3 3V20a2.5 2.5 0 0 0-2.5-2.5H3zM21 5.5h-6a3 3 0 0 0-3 3V20a2.5 2.5 0 0 1 2.5-2.5H21z"/>',
    lesson: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    challenge: '<path d="M12 3l8 9-8 9-8-9z"/><path d="M12 8l3.5 4-3.5 4-3.5-4z"/>',
    boss: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    reward: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M2.5 6h19v3h-19zM12 6v14M12 6c-1.5-3.5-6-3.5-6-1 0 1.5 3 1 6 1 3 0 6 .5 6-1 0-2.5-4.5-2.5-6 1"/>',
    heart: '<path d="M12 20.5s-7.5-4.6-7.5-10.4A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 7.5 2.6c0 5.8-7.5 10.4-7.5 10.4z"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
    playbtn: '<path d="M7 4.5 19.5 12 7 19.5z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    hint: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    step: '<path d="M17.5 5v14M14 12 5.5 5.5v13z"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5 16 16M8 11h6M11 8v6"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    world: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 2.5 4.2 5.5 4.2 9s-1.4 6.5-4.2 9c-2.8-2.5-4.2-5.5-4.2-9S9.2 5.5 12 3z"/>',
    puzzle: '<path d="M10 4.5a2 2 0 0 1 4 0V6h3.5a1 1 0 0 1 1 1v3.5H17a2 2 0 0 0 0 4h1.5V18a1 1 0 0 1-1 1H14v-1.5a2 2 0 0 0-4 0V19H6.5a1 1 0 0 1-1-1v-3.5H7a2 2 0 0 0 0-4H5.5V7a1 1 0 0 1 1-1H10z"/>',
    deep: '<path d="M2.5 19.5 9 9l3.5 5.5 2.5-3.5 6.5 8.5z"/><path d="M17.5 3.2l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z"/>',
    proof: '<path d="M4 20l1.2-4.8L15.5 4.9a2.1 2.1 0 0 1 3 3L8.2 18.8z"/><path d="M13.5 6.9l3 3"/>',
    film: '<rect x="2.8" y="5" width="18.4" height="14" rx="2.2"/><path d="M10.2 9.1v5.8l4.9-2.9z"/>',
    skipback: '<path d="M6.5 5.5v13M18 5.5l-8.5 6.5 8.5 6.5z"/>',
    skipfwd: '<path d="M17.5 5.5v13M6 5.5l8.5 6.5L6 18.5z"/>',
  };
  U.icon = function (name, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  };
  U.iconEl = (name, cls) => { const d = U.el('span', { html: U.icon(name, cls) }); return d.firstChild; };

  window.U = U;

  /* =========================================================
     Theme
     ========================================================= */
  const VARS = {
    paper: '--paper', panel: '--panel', panel2: '--panel-2', ink: '--ink', ink2: '--ink-2', muted: '--muted',
    rule: '--rule', grid: '--grid', axis: '--axis',
    accent: '--accent', blue: '--blue', green: '--green', gold: '--gold', violet: '--violet',
  };
  /**
   * 两套调色板：
   *   page  —— 纸页（随日间 / 夜读切换）
   *   stage —— 画板（.fig、.stage 内部；深色舞台，任何主题下都一样）
   * Theme.c 指向"当前"调色板。Plot 在绘制画板上的图时临时切换到 stage，
   * 所以章节里 draw() 中读到的 Theme.c.blue 自动就是画板上的亮蓝。
   */
  const Theme = {
    c: {}, page: {}, stage: {},
    _fns: new Set(),
    _probe: null,
    read(target) {
      const cs = getComputedStyle(target), out = {};
      for (const k in VARS) out[k] = cs.getPropertyValue(VARS[k]).trim() || '#888';
      return out;
    },
    refresh() {
      Theme.page = Theme.read(document.documentElement);
      if (!Theme._probe && document.body) {
        Theme._probe = document.createElement('div');
        Theme._probe.className = 'stage stage-probe';
        Theme._probe.hidden = true;
        document.body.appendChild(Theme._probe);
      }
      Theme.stage = Theme._probe ? Theme.read(Theme._probe) : Theme.page;
      Theme.c = Theme.page;
      Theme.onStage = false;
      Theme._fns.forEach(f => { try { f(); } catch (e) { console.error(e); } });
    },
    /** 切换当前调色板，返回之前的（调用方负责还原） */
    use(which) {
      const prev = { c: Theme.c, s: Theme.onStage };
      Theme.onStage = which === 'stage';
      Theme.c = Theme.onStage ? Theme.stage : Theme.page;
      return prev;
    },
    restore(prev) { if (prev) { Theme.c = prev.c; Theme.onStage = prev.s; } },
    onChange(fn) { Theme._fns.add(fn); return () => Theme._fns.delete(fn); },
    /** '#rrggbb' + alpha → rgba()；深色画板上，淡色填充略微提亮，与纸面观感一致 */
    a(color, alpha) {
      const c = Theme.c[color] || color;
      if (Theme.onStage && alpha < 0.5) alpha = Math.min(0.6, alpha * 1.3);
      const m = /^#([0-9a-f]{6})$/i.exec(c);
      if (m) {
        const n = parseInt(m[1], 16);
        return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + alpha + ')';
      }
      const r = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(c);
      if (r) return 'rgba(' + r[1] + ',' + r[2] + ',' + r[3] + ',' + (alpha * (r[4] != null ? +r[4] : 1)) + ')';
      return c;
    },
    /** 当前调色板是否为深色（画板上永远为真） */
    get dark() { return Theme.onStage || document.documentElement.dataset.theme === 'dark'; },
    get pageDark() { return document.documentElement.dataset.theme === 'dark'; },
    set(mode) {
      document.documentElement.dataset.theme = mode;
      Theme.refresh();
    },
  };
  window.Theme = Theme;
})();
