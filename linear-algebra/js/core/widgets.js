/* =========================================================
   W —— 控件；L —— 版式
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const W = {};

  /* ---------- 图框（深色画板） ---------- */
  /**
   * 图框：返回 { el, body, controls, caption, head, extra }
   * o.legend: [['blue', '$f(x)$'], ['accent', '切线'], …] —— 颜色语义图例，显示在标题栏右侧
   */
  W.figure = function (parent, o = {}) {
    const f = el('div', { class: 'fig' + (o.class ? ' ' + o.class : '') });
    const head = el('div', { class: 'fig-head' }, el('div', { class: 'fig-title', html: U.md(o.title || '') }), el('div', { class: 'fig-extra' }));
    const body = el('div', { class: 'fig-body' });
    const controls = el('div', { class: 'fig-controls' });
    const caption = el('div', { class: 'fig-caption', html: U.md(o.caption || '') });
    if (o.title !== null && o.title !== undefined) f.appendChild(head);
    f.append(body, controls, caption);
    if (o.legend) W.legend(head.querySelector('.fig-extra'), o.legend);
    if (parent) parent.appendChild(f);
    return { el: f, head, extra: head.querySelector('.fig-extra'), body, controls, caption, setCaption: s => { caption.innerHTML = U.md(s); } };
  };
  /** 颜色语义图例：items 为 [[色名, md 文字, 'dash'?], …] */
  W.legend = function (parent, items) {
    const d = el('div', { class: 'legend' });
    items.forEach(([color, label, style]) => d.appendChild(el('span', { class: 'lg c-' + color + (style ? ' ' + style : '') },
      el('i'), el('span', { html: U.md(label) }))));
    if (parent) parent.appendChild(d);
    return d;
  };

  /* ---------- 滑块 ---------- */
  /** { label, min, max, step, value, fmt(v), log, color, onInput(v) } → 元素（.value 可读写） */
  W.slider = function (o) {
    const wrap = el('div', { class: 'w-slider' });
    const lab = el('div', { class: 'w-slider-label', html: U.md(o.label || '') });
    const out = el('output', { class: 'w-slider-out' });
    const input = el('input', { type: 'range', 'aria-label': (o.label || '').replace(/\$/g, '') });
    const step = o.step != null ? o.step : (o.max - o.min) / 200;
    const dec = o.decimals != null ? o.decimals : Math.max(0, Math.min(4, Math.ceil(-Math.log10(step) - 1e-9)));
    const fmt = o.fmt || (v => U.fmt(v, dec, { fixed: o.fixed }));
    if (o.log) { input.min = 0; input.max = 1000; input.step = 1; }
    else { input.min = o.min; input.max = o.max; input.step = step; }
    if (o.color) input.style.setProperty('--c', /^[a-z0-9-]+$/.test(o.color) ? 'var(--' + o.color + ')' : o.color);
    let value = o.value != null ? o.value : o.min;
    const toVal = t => o.log ? o.min * Math.pow(o.max / o.min, t / 1000) : +t;
    const toPos = v => o.log ? 1000 * Math.log(v / o.min) / Math.log(o.max / o.min) : v;
    function paint() {
      const pos = +input.value, lo = +input.min, hi = +input.max;
      input.style.setProperty('--pct', ((pos - lo) / (hi - lo) * 100) + '%');
      out.innerHTML = fmt(value);
    }
    input.value = toPos(value);
    input.addEventListener('input', () => { value = toVal(+input.value); paint(); o.onInput && o.onInput(value); });
    input.addEventListener('change', () => { o.onChange && o.onChange(value); });
    Object.defineProperty(wrap, 'value', {
      get: () => value,
      set: v => { value = v; input.value = toPos(v); paint(); },
    });
    wrap.input = input;
    wrap.setLabel = s => { lab.innerHTML = U.md(s); };
    wrap.append(lab, input, out);
    paint();
    if (o.parent) o.parent.appendChild(wrap);
    return wrap;
  };

  /* ---------- 按钮 ---------- */
  W.btn = function (label, onClick, o = {}) {
    const b = el('button', { class: 'btn' + (o.kind ? ' ' + o.kind : '') + (o.small ? ' small' : ''), type: 'button', html: (o.icon ? U.icon(o.icon) : '') + '<span>' + U.md(label) + '</span>' });
    if (onClick) b.addEventListener('click', onClick);
    b.setLabel = (s, icon) => { b.innerHTML = (icon || o.icon ? U.icon(icon || o.icon) : '') + '<span>' + U.md(s) + '</span>'; };
    if (o.parent) o.parent.appendChild(b);
    return b;
  };
  /** 分段选择：options 为 [{label, value}] 或字符串数组 */
  W.seg = function (options, o = {}) {
    const wrap = el('div', { class: 'seg', role: 'tablist' });
    const opts = options.map(x => (typeof x === 'object' ? x : { label: String(x), value: x }));
    let value = o.value != null ? o.value : opts[0].value;
    const btns = opts.map(op => {
      const b = el('button', { type: 'button', html: U.md(op.label) });
      b.addEventListener('click', () => { set(op.value); o.onChange && o.onChange(op.value); });
      wrap.appendChild(b);
      return b;
    });
    function set(v) { value = v; opts.forEach((op, i) => btns[i].classList.toggle('on', op.value === v)); }
    set(value);
    Object.defineProperty(wrap, 'value', { get: () => value, set });
    if (o.parent) o.parent.appendChild(wrap);
    return wrap;
  };
  /** 播放/暂停按钮 */
  W.playBtn = function (onToggle, o = {}) {
    let playing = !!o.playing;
    const b = W.btn(playing ? '暂停' : (o.label || '播放'), () => { playing = !playing; paint(); onToggle(playing); }, { small: o.small, icon: playing ? 'pause' : 'playbtn' });
    function paint() { b.setLabel(playing ? '暂停' : (o.label || '播放'), playing ? 'pause' : 'playbtn'); }
    Object.defineProperty(b, 'playing', { get: () => playing, set: v => { playing = v; paint(); } });
    return b;
  };

  /* ---------- 读数 ---------- */
  W.readout = function (label, o = {}) {
    const r = el('div', { class: 'readout' + (o.color ? ' c-' + o.color : '') + (o.big ? ' big' : '') },
      el('div', { class: 'r-label', html: U.md(label) }), el('div', { class: 'r-value', html: o.value || '—' }));
    const v = r.querySelector('.r-value');
    r.set = html => { v.innerHTML = html; return r; };
    r.setLabel = html => { r.querySelector('.r-label').innerHTML = U.md(html); };
    if (o.parent) o.parent.appendChild(r);
    return r;
  };
  W.readouts = function (parent) { const d = el('div', { class: 'readouts' }); if (parent) parent.appendChild(d); return d; };

  /* ---------- 文本块 ---------- */
  W.callout = function (parent, o) {
    const c = el('div', { class: 'callout' + (o.kind ? ' ' + o.kind : '') });
    if (o.title) c.appendChild(el('div', { class: 'c-title', text: o.title }));
    const body = el('div', { class: 'c-body' });
    U.paras(body, o.text || '');
    c.appendChild(body);
    if (parent) parent.appendChild(c);
    return c;
  };
  /**
   * 动机：引入一个新的数学对象之前，先讲清楚"为什么要造出它"。
   * 约定放在这一幕文字栏的最前面（第一拍）。{ title, text }
   */
  W.why = function (parent, o) {
    const c = el('div', { class: 'callout why' },
      el('div', { class: 'c-title', html: '<i>?</i>' + U.esc(o.title || '为什么需要它') }));
    const body = el('div', { class: 'c-body' });
    U.paras(body, o.text || '');
    c.appendChild(body);
    if (parent) parent.appendChild(c);
    return c;
  };
  /** 公式框（书本式双线框） */
  W.keybox = function (parent, o) {
    const k = el('div', { class: 'keybox' },
      el('div', { class: 'k-title', text: o.title || '要点' }),
      el('div', { class: 'k-body', html: U.tex(o.tex, true) }));
    if (o.note) k.appendChild(el('div', { class: 'k-note', html: U.md(o.note) }));
    if (parent) parent.appendChild(k);
    return k;
  };

  /* ---------- 表格 ---------- */
  W.table = function (parent, headers) {
    const wrap = el('div', { class: 'w-table-wrap' });
    const t = el('table', { class: 'w-table' });
    const thead = el('thead', null, el('tr', null, headers.map(h => el('th', { html: U.md(h) }))));
    const tbody = el('tbody');
    t.append(thead, tbody);
    wrap.appendChild(t);
    if (parent) parent.appendChild(wrap);
    return {
      el: wrap,
      rows(rows, hlIndex) {
        tbody.innerHTML = '';
        rows.forEach((r, i) => {
          const tr = el('tr', { class: i === hlIndex ? 'hl' : null });
          r.forEach(c => tr.appendChild(el('td', { html: typeof c === 'number' ? U.fmt(c, 6) : String(c) })));
          tbody.appendChild(tr);
        });
      },
    };
  };

  /* ---------- 测验 ---------- */
  /** { q, options:[md], answer:idx, explain, wrongExplain, shuffle, cols, onResult(correct, idx) } */
  W.quiz = function (parent, o) {
    const box = el('div', { class: 'quiz' });
    if (o.q) box.appendChild(el('div', { class: 'quiz-q', html: U.md(o.q) }));
    const opts = el('div', { class: 'quiz-opts' + (o.cols ? ' cols-' + o.cols : '') });
    let order = o.options.map((_, i) => i);
    if (o.shuffle) order = U.shuffle(order);
    const btns = [];
    let answered = false;
    order.forEach((oi, k) => {
      const b = el('button', { class: 'quiz-opt', type: 'button' },
        el('span', { class: 'k', text: 'ABCDEFG'[k] }), el('span', { class: 'o', html: U.md(o.options[oi]) }));
      b.addEventListener('click', () => choose(oi, b));
      btns.push([oi, b]);
      opts.appendChild(b);
    });
    box.appendChild(opts);
    const fb = el('div');
    box.appendChild(fb);
    function choose(oi, b) {
      if (answered) return;
      const ok = oi === o.answer;
      if (!ok && o.retry) {
        b.classList.add('wrong'); b.disabled = true;
        fb.className = 'quiz-fb no';
        fb.innerHTML = '<b>再想想</b>' + U.md(o.hint || '');
        o.onWrong && o.onWrong(oi);
        return;
      }
      answered = true;
      btns.forEach(([i, bb]) => {
        bb.disabled = true;
        if (i === o.answer) bb.classList.add('right');
        else if (bb === b) bb.classList.add('wrong');
        else bb.classList.add('dim');
      });
      fb.className = 'quiz-fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = '<b>' + (ok ? '正确' : '不对') + '</b>' + U.md(ok ? (o.explain || '') : (o.wrongExplain || o.explain || ''));
      o.onResult && o.onResult(ok, oi);
    }
    box.reveal = () => { if (!answered) choose(o.answer, btns.find(x => x[0] === o.answer)[1]); };
    if (parent) parent.appendChild(box);
    return box;
  };

  /** 数值作答：{ label, answer, tol(绝对), rel(相对), unit, placeholder, onResult(ok, value, tries) } */
  W.numInput = function (parent, o) {
    const box = el('div', { class: 'num-input' });
    const input = el('input', { type: 'text', inputmode: 'decimal', placeholder: o.placeholder || '输入数值', autocomplete: 'off', spellcheck: 'false' });
    const btn = W.btn(o.btnLabel || '确认', null, { small: true });
    const fb = el('span', { class: 'ni-fb' });
    if (o.label) box.appendChild(el('span', { class: 'ni-label', html: U.md(o.label) }));
    box.append(input);
    if (o.unit) box.appendChild(el('span', { class: 'ni-label', html: U.md(o.unit) }));
    box.append(btn, fb);
    let tries = 0, solved = false;
    function check() {
      if (solved) return;
      const v = U.parseNum(input.value);
      if (isNaN(v)) { fb.textContent = '请输入一个数（可以写 1/2、sqrt(2)、pi 等）'; box.className = 'num-input'; return; }
      tries++;
      const ans = typeof o.answer === 'function' ? o.answer() : o.answer;
      const tol = o.tol != null ? o.tol : (o.rel != null ? Math.abs(ans) * o.rel : 1e-6 + Math.abs(ans) * 1e-3);
      const ok = Math.abs(v - ans) <= tol;
      box.className = 'num-input ' + (ok ? 'ok' : 'no');
      fb.innerHTML = ok ? (o.okText || '✓ 正确') : (o.noText ? o.noText(v, ans) : '✗ 再试试');
      if (ok) { solved = true; input.disabled = true; btn.disabled = true; }
      o.onResult && o.onResult(ok, v, tries);
    }
    btn.addEventListener('click', check);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); e.stopPropagation(); });
    box.input = input;
    if (parent) parent.appendChild(box);
    return box;
  };

  /** 逐步展开的推导：steps 为 md 字符串数组 */
  W.steps = function (parent, steps, o = {}) {
    const box = el('div', { class: 'steps' });
    const list = el('div');
    const row = el('div', { class: 'btn-row' });
    let i = 0;
    const next = W.btn(o.label || '下一步', () => show(i + 1), { small: true, icon: 'step' });
    const all = W.btn('全部显示', () => show(steps.length), { small: true, kind: 'quiet' });
    row.append(next, all);
    box.append(list, row);
    function show(n) {
      while (i < n && i < steps.length) {
        const s = steps[i];
        list.appendChild(el('div', { class: 'step' }, el('div', { class: 's-n', text: String(i + 1) }), el('div', { class: 's-body', html: U.md(s) })));
        i++;
        o.onStep && o.onStep(i);
      }
      if (i >= steps.length) { row.remove(); o.onDone && o.onDone(); }
    }
    show(o.initial != null ? o.initial : 1);
    box.showAll = () => show(steps.length);
    if (parent) parent.appendChild(box);
    return box;
  };

  /**
   * 揭晓：先让读者想一想，再点开答案。{ label, text, build(body), onReveal }
   * 用于趣题、"先猜后看"的环节。
   */
  W.reveal = function (parent, o = {}) {
    const box = el('div', { class: 'reveal' });
    const btn = W.btn(o.label || '想好了，揭晓答案', null, { small: true, icon: 'eye' });
    const body = el('div', { class: 'reveal-body' });
    if (o.text) U.paras(body, o.text);
    body.hidden = true;
    let built = false;
    btn.addEventListener('click', () => {
      body.hidden = false;
      btn.remove();
      if (o.build && !built) { built = true; o.build(body); }
      body.classList.add('beat-in');
      o.onReveal && o.onReveal();
      U.reach(body);
    });
    box.append(btn, body);
    if (parent) parent.appendChild(box);
    box.open = () => btn.click();
    return box;
  };
  /** 证明结束的方块 ∎ */
  W.qed = function (parent) {
    const q = el('div', { class: 'qed', html: '<span>证毕</span><i></i>' });
    if (parent) parent.appendChild(q);
    return q;
  };

  /** 生命值 / 星级显示 */
  W.hearts = function (max, cur) {
    const d = el('span', { class: 'hearts' });
    d.set = n => { d.innerHTML = U.range(max).map(i => U.icon('heart', i < n ? '' : 'off')).join(''); };
    d.set(cur != null ? cur : max);
    return d;
  };
  W.starsRow = function (n, max = 3) {
    return el('span', { class: 'stars-row', html: U.range(max).map(i => U.icon('star', i < n ? '' : 'off')).join('') });
  };
  W.tag = (text, kind) => el('span', { class: 'tag' + (kind ? ' ' + kind : ''), html: U.md(text) });

  /* ---------- 对白 ---------- */
  /**
   * lines: [{ who:'turtle', text:'…', on(){} }, { narr:'旁白' }, ['turtle','…']]
   * o: { ctx, onDone, all }
   */
  W.dialogue = function (parent, lines, o = {}) {
    const box = el('div', { class: 'dialogue clickable' });
    const list = el('div', { style: { display: 'contents' } });
    const more = el('button', { class: 'dlg-more', type: 'button', html: '继续 <span class="caret">▾</span>' });
    box.append(list, more);
    const norm = lines.map(l => Array.isArray(l) ? { who: l[0], text: l[1] } : l);
    let i = 0;
    function render(l) {
      if (l.narr != null) return el('p', { class: 'dlg-narr' + (l.center ? ' center' : ''), html: U.md(l.narr) });
      const sp = Book.speakers[l.who] || { name: l.who, mono: (l.who || '?')[0] };
      const av = el('div', { class: 'dlg-avatar' + (sp.color ? ' c-' + sp.color : ''), html: sp.svg || U.esc(sp.mono || sp.name[0]) });
      const text = el('div', { class: 'dlg-text' });
      U.paras(text, l.text);
      return el('div', { class: 'dlg-line ' + l.who }, av, el('div', { class: 'dlg-body' }, el('div', { class: 'dlg-name', text: sp.name }), text));
    }
    let created = false;
    function show(n) {
      let advanced = false;
      const start = i;
      let node = null;
      while (i < n && i < norm.length) {
        const l = norm[i];
        node = render(l);
        list.appendChild(node);
        i++; advanced = true;
        if (l.on) { try { l.on(); } catch (e) { console.error(e); } }
      }
      // 像字幕一样：新的一句逐字浮现，之前的几句稍稍淡下去
      if (created && node && i - start === 1) { U.ink(node.querySelector('.dlg-text') || node); U.reach(node); }
      const kids = Array.from(list.children);
      if (i >= norm.length) {
        kids.forEach(c => c.classList.remove('past'));
        more.remove(); box.classList.remove('clickable');
        if (!box._done) { box._done = true; o.onDone && o.onDone(); }
      } else if (created) {
        kids.forEach((c, k) => c.classList.toggle('past', k < kids.length - 1));
      }
      return advanced;
    }
    more.addEventListener('click', e => { e.stopPropagation(); show(i + 1); });
    box.addEventListener('click', e => {
      if (e.target.closest('button, a, input, canvas, .fig')) return;
      show(i + 1);
    });
    const advance = () => (i < norm.length ? show(i + 1) : false);
    box.advance = advance;
    box.showAll = () => show(norm.length);
    box.total = norm.length;
    box.count = () => i;
    box.remaining = () => norm.length - i;
    box.lastText = () => { const last = list.lastElementChild; return last ? last.textContent : ''; };
    if (o.ctx) o.ctx.advance = advance;
    if (parent) parent.appendChild(box);
    show(o.all ? norm.length : 1);
    created = true;
    return box;
  };

  window.W = W;

  /* =========================================================
     L —— 版式
     ========================================================= */
  const L = {};
  /** 左文右图：{ text, fig } */
  L.split = function (body, o = {}) {
    const g = el('div', { class: 'split' + (o.even ? ' even' : '') + (o.flip ? ' flip' : '') });
    const text = el('div', { class: 'col-text prose' });
    const fig = el('div', { class: 'col-fig' });
    g.append(text, fig);
    body.appendChild(g);
    return { text, fig, el: g };
  };
  /** 上文下图 */
  L.stack = function (body) {
    const g = el('div', { class: 'stack' });
    const text = el('div', { class: 'prose' });
    const fig = el('div', { class: 'stack-fig', style: { display: 'flex', flexDirection: 'column', gap: '16px' } });
    g.append(text, fig);
    body.appendChild(g);
    return { text, fig, el: g };
  };
  /** 叙事版式：居中窄栏，可选插图 */
  L.story = function (body) {
    const s = el('div', { class: 'story' });
    const fig = el('div', { class: 'story-fig' });
    const text = el('div', { class: 'story-text' });
    s.append(fig, text);
    body.appendChild(s);
    return { el: s, fig, text };
  };
  L.p = (parent, md, cls) => parent.appendChild(el('p', { html: U.md(md), class: cls || null }));
  L.h = (parent, md) => parent.appendChild(el('h3', { html: U.md(md) }));
  L.math = (parent, tex) => parent.appendChild(el('div', { class: 'math-block', html: U.tex(tex, true) }));
  L.ul = (parent, items) => parent.appendChild(el('ul', null, items.map(t => el('li', { html: U.md(t) }))));
  L.ol = (parent, items) => parent.appendChild(el('ol', null, items.map(t => el('li', { html: U.md(t) }))));
  L.div = (parent, cls, html) => parent.appendChild(el('div', { class: cls || null, html: html || null }));
  window.L = L;
})();
