/* =========================================================
   《纵横》卷一 · 第三章 网格变形（线性变换与矩阵）
   ---------------------------------------------------------
   幕：
    1 cayley     一张数表（叙事）
    2 linear     线性变换（讲解）                      → 卡：a3-linear
    3 cols       矩阵的列（讲解）                      → 卡：a3-cols、a3-Ax
      ＋ 长镜头「网格变形」插在第 3 幕之后（js/v1/films/f3-matrix.js）
    5 gallery    变换图鉴（探索）
    6 notlinear  哪些不是线性的（趣题）
    7 italic     斜体与剪切（应用 · 字体设计）
    8 polarizer  三片偏振片（应用 · 物理学）
    9 migrate    一年后的城乡人口（应用 · 人口学）
   10 local      放大看，一切变形都是线性的（高观点）
   11 mxn        m×n 矩阵（讲解，两节：定义与特殊矩阵；ℝⁿ→ℝᵐ 与投影）   → 卡：a3-mxn
   12 transpose  转置（讲解，两节：定义与翻转；(AB)ᵀ=BᵀAᵀ 的证明）    → 卡：a3-T
   13 system     方程组是一个变换（讲解）              → 卡：a3-sys
   14 quiz       看图写矩阵（挑战，6 题，3 星）
   15 milestone  里程碑：方程组是一个变换（收获）
   色彩：î / 第一列 绿 · ĵ / 第二列 朱 · 变换后的网格 蓝 · 输入向量 x 金 · 输出 Ax、b 紫
   规格见 zongheng/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const D2R = Math.PI / 180;

  Book.card({ id: 'a3-linear', chapter: 'matrix', name: '线性变换', formula: '\\text{原点不动 · 格线平行且等距}', desc: '最规矩的一类变形：直线仍是直线，平行、等距的格线变形后仍然平行、等距，原点不动。' });
  Book.card({ id: 'a3-cols', chapter: 'matrix', name: '矩阵的列', formula: 'A=\\begin{bmatrix}\\ci{a}&\\cj{b}\\\\\\ci{c}&\\cj{d}\\end{bmatrix}', desc: '第一列是 $\\hat\\imath$ 被送到的位置，第二列是 $\\hat\\jmath$ 被送到的位置。四个数定下整张平面怎样变形。' });
  Book.card({ id: 'a3-Ax', chapter: 'matrix', name: '矩阵乘向量', formula: '\\cb{A\\vec x}=\\cx{x_1}\\ci{\\vec a_1}+\\cx{x_2}\\cj{\\vec a_2}', desc: '$\\vec x$ 是 $x_1$ 份 $\\hat\\imath$ 加 $x_2$ 份 $\\hat\\jmath$；变形以后，就是 $x_1$ 份第一列加 $x_2$ 份第二列。' });
  Book.card({ id: 'a3-sys', chapter: 'matrix', name: '方程组是一个变换', formula: 'A\\cx{\\vec x}=\\cb{\\vec b}', desc: '解方程组，就是找出被 $A$ 送到 $\\vec b$ 的那个 $\\vec x$：$\\vec b$ 在变形网格上的格子坐标就是解。' });
  Book.card({ id: 'a3-mxn', chapter: 'matrix', name: 'm×n 矩阵', formula: '(A\\vec x)_i=\\sum_{j=1}^{n}a_{ij}x_j', desc: '$A=[a_{ij}]\\in\\mathbb R^{m\\times n}$：$m$ 行 $n$ 列，$a_{ij}$ 在第 $i$ 行第 $j$ 列。它是一个变换 $\\mathbb R^n\\to\\mathbb R^m$：列数是输入的维数，行数是输出的维数。' });
  Book.card({ id: 'a3-T', chapter: 'matrix', name: '转置', formula: '(AB)^{\\mathsf T}=B^{\\mathsf T}A^{\\mathsf T}', desc: '$(A^{\\mathsf T})_{ij}=a_{ji}$：沿主对角线翻过来，列变成行。乘积转置时次序反过来；点积 $\\vec x\\cdot\\vec y=\\vec x^{\\mathsf T}\\vec y$。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z1-matrix')) {
    document.head.appendChild(el('style', { id: 'css-z1-matrix', text: [
      '.z3-eq { padding: 9px 16px 10px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 15px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z3-eq .katex { font-size: 1.04em; }',
      '.z3-eq .z3-note { display: inline-block; font: 500 12px/1.4 var(--sans); color: var(--muted); letter-spacing: .06em; margin-left: 14px; white-space: nowrap; }',
      '.z3-matin { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; margin: .6em 0; }',
      '.z3-matin .ni-label { color: var(--ink-2); }',
      '.z3-mat { position: relative; display: inline-grid; grid-template-columns: repeat(2, 62px); gap: 6px 10px; padding: 5px 11px; }',
      '.z3-mat::before, .z3-mat::after { content: ""; position: absolute; top: 0; bottom: 0; width: 7px; border: 1.6px solid var(--ink-2); }',
      '.z3-mat::before { left: 0; border-right: 0; border-radius: 3px 0 0 3px; }',
      '.z3-mat::after { right: 0; border-left: 0; border-radius: 0 3px 3px 0; }',
      '.z3-mat input { width: 62px; padding: 6px 4px; border: 1px solid var(--rule); border-radius: 8px; background: var(--panel); color: var(--c, var(--ink)); font: 600 15px/1.2 var(--mono); text-align: center; outline: none; transition: border-color .2s, box-shadow .2s; }',
      '.z3-mat input:focus { border-color: var(--c, var(--ink-2)); box-shadow: 0 0 0 3px var(--blue-soft); }',
      '.z3-matin.ok .z3-mat input { border-color: var(--green); }',
      '.z3-matin.no .z3-mat { animation: shake .35s ease; }',
      '.z3-matin .ni-fb { font: 500 13.5px/1.5 var(--sans); }',
      '.z3-matin.ok .ni-fb { color: var(--green); }',
      '.z3-matin.no .ni-fb { color: var(--accent); }',
      '.z3-q4 .quiz-opts { grid-template-columns: repeat(4, minmax(0, 1fr)); }',
      '.z3-q4 .quiz-opt { justify-content: center; }',
      '.z3-judge { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }',
      '.z3-judge .small { margin-left: 4px; }',
      /* m×n 矩阵、转置 */
      '.z3-cellin { position: absolute; z-index: 3; transform: translate(-50%, -50%); padding: 5px 2px; border: 1px solid var(--ink-2); border-radius: 8px; background: var(--panel); color: var(--ink); font: 600 15px/1.2 var(--mono); text-align: center; outline: none; box-shadow: 0 0 0 3px var(--blue-soft); }',
      '.z3-vf { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 16px 12px 8px; }',
      '.z3-vrow { display: flex; align-items: flex-end; justify-content: center; gap: 10px; flex-wrap: wrap; }',
      '.z3-vm { display: flex; flex-direction: column; align-items: center; gap: 4px; }',
      '.z3-vn { font-size: 13px; color: var(--ink-2); min-height: 20px; }',
      '.z3-g { position: relative; display: grid; gap: 2px 4px; padding: 3px 9px; font: 500 15px/1 var(--mono); color: var(--ink); }',
      '.z3-g::before, .z3-g::after { content: ""; position: absolute; top: 0; bottom: 0; width: 6px; border: 1.5px solid var(--ink-2); }',
      '.z3-g::before { left: 0; border-right: 0; }',
      '.z3-g::after { right: 0; border-left: 0; }',
      '.z3-c { min-width: 2.2em; padding: 6px 3px; text-align: center; border-radius: 6px; transition: background .2s, box-shadow .2s; }',
      '.z3-c.pick { cursor: pointer; }',
      '.z3-c.pick:hover { background: color-mix(in srgb, var(--ink) 9%, transparent); }',
      '.z3-c.hl { background: color-mix(in srgb, var(--gold) 22%, transparent); }',
      '.z3-c.on { background: color-mix(in srgb, var(--violet) 28%, transparent); box-shadow: inset 0 0 0 1px var(--violet); }',
      '.z3-op { padding-bottom: 22px; color: var(--muted); font: 500 16px/1 var(--mono); }',
      '.z3-ok { padding-bottom: 22px; font: 600 13px/1.3 var(--sans); }',
      '.z3-vsum { min-height: 28px; padding: 2px 6px; text-align: center; font: 400 13.5px/1.7 var(--sans); color: var(--ink-2); }',
      '.z3-vsum .katex { font-size: 1.05em; }',
    ].join('\n') }));
  }

  /* =========================================================
     二维小工具（本章用；长镜头文件里有一份同样的副本）
     ========================================================= */
  const I2 = () => [[1, 0], [0, 1]];
  const mv2 = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv2 = M => { const d = det2(M); if (Math.abs(d) < 1e-9) return null; return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
  const col = (M, j) => [M[0][j], M[1][j]];
  const fromCols = (a, b) => [[a[0], b[0]], [a[1], b[1]]];
  const f2 = (v, d = 2) => U.fmt(v, d, { fixed: true });
  const vstr = (v, d = 2) => '(' + LA.fmt(v[0], d) + ', ' + LA.fmt(v[1], d) + ')';
  /** 拖动时的吸附：靠近整数（或半格）时吸过去，否则按 step 取整 */
  const snap = (v, step = 0.1, mag = 0.13) => {
    const r = Math.round(v);
    if (Math.abs(v - r) < mag) return r;
    const h = Math.round(v * 2) / 2;
    if (Math.abs(v - h) < mag * 0.6) return h;
    return Math.round(v / step) * step;
  };
  /** 数字的 TeX：fixed 时固定小数位（动画里宽度不跳），否则去掉多余的 0 */
  const tnum = (v, d, fixed) => {
    if (fixed) { const s = (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d); return s; }
    return LA.fmt(v, d).replace('−', '-');
  };
  /** 2×2 矩阵的 TeX：第一列绿、第二列朱。o: { d, fixed, plain } */
  function texM(M, o = {}) {
    const d = o.d != null ? o.d : 2, mac = o.plain ? ['', ''] : ['\\ci', '\\cj'];
    const rows = M.map(r => r.map((v, j) => (mac[j] ? mac[j] + '{' + tnum(v, d, o.fixed) + '}' : tnum(v, d, o.fixed))).join('&')).join('\\\\');
    return '\\left[\\begin{array}{' + (o.fixed ? 'rr' : 'cc') + '}' + rows + '\\end{array}\\right]';
  }
  /** 列向量的 TeX，整体包一层色彩宏 */
  function texV(v, mac, o = {}) {
    const d = o.d != null ? o.d : 2;
    const t = '\\left[\\begin{array}{' + (o.fixed ? 'r' : 'c') + '}' + v.map(x => tnum(x, d, o.fixed)).join('\\\\') + '\\end{array}\\right]';
    return mac ? mac + '{' + t + '}' : t;
  }
  /** 平面图的公共设置：原来的方格（暗）+ 原来的两条轴，等比例 */
  const plane = o => Object.assign({ grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false, equal: true }, o);

  /**
   * 变换后的网格（3Blue1Brown 式）：整数格线经 M 送过去（蓝），半格的细线更淡，两条轴的像更亮。
   * 格线条数按视窗四角的原像估计，压扁（接近奇异）时封顶。o: { alpha, minor, color, width, axes, maxR }
   */
  function warpGrid(p, M, o = {}) {
    const c = C(), g = p.ctx, al = (o.alpha != null ? o.alpha : 1) * p.ga;
    if (al <= 0.003) return;
    const v = p.v, corners = [[v.xmin, v.ymin], [v.xmax, v.ymin], [v.xmin, v.ymax], [v.xmax, v.ymax]];
    let R = Math.max(...corners.map(q => Math.max(Math.abs(q[0]), Math.abs(q[1]))));
    const Mi = inv2(M);
    if (Mi && Math.abs(det2(M)) > 2e-3) R = Math.max(R, ...corners.map(q => { const w = mv2(Mi, q); return Math.max(Math.abs(w[0]), Math.abs(w[1])); }));
    else R *= 4;
    R = Math.min(Math.ceil(R) + 1, o.maxR || 40);
    const P = (x, y) => [p.X(M[0][0] * x + M[0][1] * y), p.Y(M[1][0] * x + M[1][1] * y)];
    const lines = ks => {
      g.beginPath();
      for (const k of ks) {
        let a = P(k, -R), b = P(k, R); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
        a = P(-R, k); b = P(R, k); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
      }
    };
    const colr = o.color || c.blue;
    g.save();
    g.lineCap = 'butt'; g.setLineDash([]);
    if (o.minor !== false) {
      const ks = []; for (let k = -R; k < R; k++) ks.push(k + 0.5);
      lines(ks); g.strokeStyle = colr; g.globalAlpha = al * 0.15; g.lineWidth = 0.8; g.stroke();
    }
    const ks = []; for (let k = -R; k <= R; k++) if (k) ks.push(k);
    lines(ks); g.strokeStyle = colr; g.globalAlpha = al * 0.58; g.lineWidth = o.width || 1.15; g.stroke();
    if (o.axes !== false) { lines([0]); g.strokeStyle = c.ink; g.globalAlpha = al * 0.78; g.lineWidth = 1.7; g.stroke(); }
    g.restore();
  }
  /** 弯曲的变形：把格线一点点取样后经 F 送过去（F: [x,y] → [x', y']） */
  function warpCurve(p, F, o = {}) {
    const c = C(), g = p.ctx, R = o.range || 7, N = o.n || 64, al = (o.alpha != null ? o.alpha : 1) * p.ga;
    if (al <= 0.003) return;
    const line = fx => { for (let i = 0; i <= N; i++) { const s = -R + 2 * R * i / N, q = F(fx(s)), X = p.X(q[0]), Y = p.Y(q[1]); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } };
    g.save(); g.setLineDash([]);
    g.beginPath(); for (let k = -R; k < R; k++) { line(s => [k + 0.5, s]); line(s => [s, k + 0.5]); }
    g.strokeStyle = c.blue; g.globalAlpha = al * 0.15; g.lineWidth = 0.8; g.stroke();
    g.beginPath(); for (let k = -R; k <= R; k++) if (k) { line(s => [k, s]); line(s => [s, k]); }
    g.strokeStyle = c.blue; g.globalAlpha = al * 0.58; g.lineWidth = 1.15; g.stroke();
    g.beginPath(); line(s => [0, s]); line(s => [s, 0]);
    g.strokeStyle = c.ink; g.globalAlpha = al * 0.78; g.lineWidth = 1.7; g.stroke();
    g.restore();
  }
  /** 箭头尖外侧的 KaTeX 标签 */
  function tipLabel(p, key, tex, v, o = {}) {
    const px = p.X(v[0]), py = p.Y(v[1]), dx = px - p.X(0), dy = py - p.Y(0), L = Math.hypot(dx, dy);
    const off = o.off || 16;
    const ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 17, color: o.color, alpha: o.alpha, bg: o.bg });
  }
  /** î、ĵ 的像（矩阵的两列）：绿、朱两支粗箭头 */
  function basisArrows(p, M, o = {}) {
    const c = C(), a = o.alpha != null ? o.alpha : 1, w = o.width || 3.2, key = o.key || 'b';
    if (a <= 0.003) return;
    const i = col(M, 0), j = col(M, 1);
    p.vec(0, 0, i[0], i[1], { color: c.green, width: w, alpha: a, head: 12 });
    p.vec(0, 0, j[0], j[1], { color: c.accent, width: w, alpha: a, head: 12 });
    if (o.labels !== false) {
      tipLabel(p, key + 'i', '\\hat\\imath', i, { color: 'green', alpha: a });
      tipLabel(p, key + 'j', '\\hat\\jmath', j, { color: 'accent', alpha: a });
    }
  }
  /** 一个字母 F（看得出有没有翻面） */
  const FSHAPE = [[0.3, 0.3], [0.7, 0.3], [0.7, 1.2], [1.4, 1.2], [1.4, 1.6], [0.7, 1.6], [0.7, 1.9], [1.7, 1.9], [1.7, 2.3], [0.3, 2.3]];
  function drawF(p, M, o = {}) {
    const pts = FSHAPE.map(q => mv2(M, q));
    p.poly(pts, { fill: Theme.a('ink', o.fill != null ? o.fill : 0.2), color: Theme.a('ink', 0.75), width: 1.4, glow: false, alpha: o.alpha });
  }
  /** 一张笑脸：圆变椭圆，看得出"每一点都在动" */
  function drawFace(p, M, ctr, r, alpha) {
    const c = C(), T = q => mv2(M, q);
    const circ = (cx, cy, rr, a0 = 0, a1 = 2 * Math.PI, n = 48) => { const out = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; out.push(T([cx + rr * Math.cos(t), cy + rr * Math.sin(t)])); } return out; };
    p.path(circ(ctr[0], ctr[1], r), { close: true, fill: Theme.a('ink', 0.07), color: c.ink, width: 1.6, alpha, glow: false });
    p.path(circ(ctr[0] - 0.33 * r, ctr[1] + 0.25 * r, 0.11 * r, 0, 2 * Math.PI, 16), { close: true, fill: c.ink, fillAlpha: alpha, stroke: false });
    p.path(circ(ctr[0] + 0.33 * r, ctr[1] + 0.25 * r, 0.11 * r, 0, 2 * Math.PI, 16), { close: true, fill: c.ink, fillAlpha: alpha, stroke: false });
    p.path(circ(ctr[0], ctr[1] + 0.05 * r, 0.55 * r, Math.PI * 1.18, Math.PI * 1.82, 24), { color: c.ink, width: 1.6, alpha, glow: false });
  }
  /** 图框里、画布下方的一行公式 */
  function eqStrip(F) {
    const d = el('div', { class: 'z3-eq' });
    F.el.insertBefore(d, F.controls);
    let last = null;
    d.set = html => { if (html !== last) { last = html; d.innerHTML = html; } };
    return d;
  }
  /** 像素坐标里的小圆环 */
  function ringPx(p, px, py, r, color, alpha, w = 1.4) {
    p.px(g => { g.globalAlpha = alpha * p.ga; g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.arc(px, py, r, 0, 2 * Math.PI); g.stroke(); });
  }

  /* =========================================================
     m×n 矩阵、转置用的小工具（画布上画数表）
     ========================================================= */
  /** 第 j 列的颜色名：绿、朱、蓝，第四列起墨色 */
  const COLC = j => ['green', 'accent', 'blue'][j] || 'ink2';
  const COLM = j => ['\\ci', '\\cj', '\\ck'][j] || '';
  const SUBD = '₀₁₂₃₄₅₆₇₈₉';
  const sub = k => String(k).split('').map(d => SUBD[+d]).join('');
  /** 像素矩形 [x, y, w, h] 两侧的方括号 */
  function bracketsPx(p, x, y, w, h, o = {}) {
    const c = C(), t = U.clamp(h * 0.07, 5, 10);
    p.px(g => {
      g.strokeStyle = o.color || c.ink2; g.globalAlpha = (o.alpha != null ? o.alpha : 0.9) * p.ga; g.lineWidth = o.width || 1.8; g.lineJoin = 'miter'; g.lineCap = 'butt';
      g.beginPath();
      g.moveTo(x + t, y); g.lineTo(x, y); g.lineTo(x, y + h); g.lineTo(x + t, y + h);
      g.moveTo(x + w - t, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x + w - t, y + h);
      g.stroke();
    });
  }
  /** 像素坐标里的圆角框：o { fill, stroke, width, alpha, dash, glow } */
  function boxPx(p, x, y, w, h, r, o = {}) {
    p.px(g => {
      const a = (o.alpha != null ? o.alpha : 1) * p.ga;
      if (o.fill) { p._rr(x, y, w, h, r); g.globalAlpha = a; g.fillStyle = o.fill; g.fill(); }
      if (o.stroke) {
        if (o.glow) { p._rr(x, y, w, h, r); g.globalAlpha = a * 0.16; g.strokeStyle = o.stroke; g.lineWidth = (o.width || 1.6) + 5; g.stroke(); }
        p._rr(x, y, w, h, r); g.globalAlpha = a; g.strokeStyle = o.stroke; g.lineWidth = o.width || 1.6; g.setLineDash(o.dash || []); g.stroke();
      }
    });
  }

  /* =========================================================
     2×2 矩阵作答框（挑战幕用）
     ========================================================= */
  function matInput(parent, o) {
    const box = el('div', { class: 'z3-matin' });
    if (o.label) box.appendChild(el('span', { class: 'ni-label', html: U.md(o.label) }));
    const grid = el('div', { class: 'z3-mat' });
    const names = ['第一行第一列', '第一行第二列', '第二行第一列', '第二行第二列'];
    let tries = 0, solved = false;
    const ins = names.map((nm, k) => {
      const inp = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', 'aria-label': nm, placeholder: '?' });
      inp.style.setProperty('--c', k % 2 ? 'var(--accent)' : 'var(--green)');
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); e.stopPropagation(); });
      grid.appendChild(inp);
      return inp;
    });
    const btn = W.btn('确认', () => check(), { small: true });
    const fb = el('span', { class: 'ni-fb' });
    box.append(grid, btn, fb);
    function check() {
      if (solved) return;
      const v = ins.map(i => U.parseNum(i.value));
      if (v.some(isNaN)) { fb.textContent = '请把四格都填上（可以写负数、分数）'; box.className = 'z3-matin'; return; }
      tries++;
      const ok = o.answer.flat().every((a, k) => Math.abs(a - v[k]) < 1e-6);
      box.className = 'z3-matin ' + (ok ? 'ok' : 'no');
      if (ok || tries >= 2) { solved = true; ins.forEach(i => { i.disabled = true; }); btn.disabled = true; }
      fb.innerHTML = ok ? '✓ 正确' : (tries >= 2 ? '✗ 答案是 ' + U.tex(texM(o.answer)) : '✗ ' + U.md(o.hint || '再看看'));
      o.onResult && o.onResult(ok, tries, solved);
    }
    box.fill = M => { M.flat().forEach((a, k) => { ins[k].value = LA.fmt(a, 2).replace('−', '-'); }); };
    if (parent) parent.appendChild(box);
    return box;
  }

  Book.chapter({
    id: 'matrix',
    title: '网格变形',
    subtitle: '线性变换与矩阵',
    blurb: '四个数，决定整张平面怎样变形。',
    question: "旋转、拉伸、剪切一张图，每个点都在动。**怎样用几个数说清\"整个平面怎么动\"？**",
    outro: '矩阵就是一个变换：它的每一列，是一个基向量被送到的地方。方程组 $A\\vec x=\\vec b$ 问的是：哪个向量被送到了 $\\vec b$？',
    scenes: [
      /* ================= 1 叙事：一张数表 ================= */
      {
        id: 'cayley', kind: 'story', title: '一张数表',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '大约两千年前，《九章算术》的"方程"章解多元一次方程组时，先把每个方程的系数用算筹竖着摆成一列，几个方程并排，成为一个长方形的数阵，再整列整列地加减，直到读出答案（第六章细看）。',
            '在很长的时间里，这样的数表只是记账的工具：把系数排整齐，方便计算。',
            '1850 年，英国数学家西尔维斯特给这种长方形的数表起了名字：**matrix**（矩阵）。这个拉丁词的本义是"母体"——在他看来，从一张数表里可以"生出"许多行列式（第五章）。',
            '1858 年，他的朋友凯莱发表《矩阵理论的研究报告》，第一次把整张表当作**一个对象**来运算：两个矩阵可以相加、相乘，有的还能求逆。',
            "凯莱的出发点，是这样一组式子：$x'=ax+by,\\ y'=cx+dy$。它把平面上的每一个点 $(x,y)$ 送到一个新位置 $(x',y')$——四个数 $a,b,c,d$，管着整张平面上所有的点。",
            '右图让一张 $2\\times2$ 的数表"活"起来：先是四个数，再把两列染上颜色，最后整张网格跟着它变形。',
            '这一章要回答：四个数怎样说清"整个平面怎么动"？答案会把方程组变成一个几何问题——手机算出你的位置，靠的正是它。',
          ]);

          const PRE = [
            { label: '转 30°', M: LA.rot2(Math.PI / 6), rot: Math.PI / 6 },
            { label: '剪切', M: [[1, 1], [0, 1]] },
            { label: '伸缩', M: [[1.6, 0], [0, 0.6]] },
            { label: '随意四个数', M: [[1.2, -0.6], [0.5, 0.9]] },
          ];
          const CYC = 10;
          let k = 0, tau = 0, playing = true;
          /** x' = a x + b y 的一项（带符号；系数 1 省略） */
          const term = (v, name, mac, first) => {
            if (Math.abs(v) < 1e-9) return '';
            const s = v < 0 ? '-' : (first ? '' : '+'), a = Math.abs(v);
            return s + mac + '{' + (Math.abs(a - 1) < 1e-9 ? '' : LA.fmt(a, 2)) + '}' + name;
          };
          const lineTex = (a, b, lhs) => { let t = term(a, 'x', '\\ci', true); t += term(b, 'y', '\\cj', !t); return lhs + '&=' + (t || '0'); };
          const F = W.figure(fig, { title: '一张数表，活起来', legend: [['green', '第一列'], ['accent', '第二列'], ['blue', '变形后的网格']] });
          const p = new Plot(F.body, plane({
            xmin: -3.4, xmax: 3.6, ymin: -2.3, ymax: 2.5, height: 400,
            draw(p) {
              const P = PRE[k];
              const show = U.smooth(tau / 0.8) * (1 - U.smooth((tau - 9.2) / 0.7));
              const colorK = U.smooth((tau - 1.3) / 0.9);
              const morph = U.smoother((tau - 2.8) / 2.6) * (1 - U.smoother((tau - 8.0) / 1.6));
              const M = P.rot ? LA.rot2(P.rot * morph) : LA.lerpM(I2(), P.M, morph);
              warpGrid(p, M, { alpha: 0.3 + 0.7 * colorK });
              p.group(colorK, () => LA.unitSquare(p, M, { fillAlpha: 0.18 }));
              // 两列的小标签：网格变过去时出现在箭头尖旁边（这时 î、ĵ 的字母让位）
              const ca = morph * colorK;
              basisArrows(p, M, { alpha: colorK, labels: ca < 0.5 });
              if (ca > 0.02) {
                tipLabel(p, 'ci', texV(col(P.M, 0), '\\ci'), col(M, 0), { alpha: ca, off: 34, size: 14, bg: true });
                tipLabel(p, 'cj', texV(col(P.M, 1), '\\cj'), col(M, 1), { alpha: ca, off: 34, size: 14, bg: true });
              }
              // 数表：先是素色的四个数，再染上两列的颜色
              p.texPx('tabP', texM(P.M, { plain: true }), 18, 16, { ax: 0, ay: 0, size: 24, alpha: show * (1 - colorK), bg: true });
              p.texPx('tabC', texM(P.M), 18, 16, { ax: 0, ay: 0, size: 24, alpha: show * colorK, bg: true });
              const eq = '\\begin{aligned}' + lineTex(P.M[0][0], P.M[0][1], "x'") + '\\\\' + lineTex(P.M[1][0], P.M[1][1], "y'") + '\\end{aligned}';
              p.texPx('eqs', eq, 18, p.H - 14, { ax: 0, ay: 1, size: 15, alpha: show * colorK, bg: true });
            },
          }));
          const seg = W.seg(PRE.map((q, i) => ({ label: q.label, value: i })), { value: 0, onChange: v => { k = v; tau = 0; p.request(); } });
          const play = W.playBtn(on => { playing = on; }, { playing: true, small: true });
          F.controls.append(seg, play);
          F.setCaption('每 10 秒换一张数表。第一列（绿）是 $\\hat\\imath$ 被送到的位置，第二列（朱）是 $\\hat\\jmath$ 被送到的位置——下两幕细说。');
          U.loop(dt => {
            if (!playing) return;
            tau += dt;
            if (tau >= CYC) { tau = 0; k = (k + 1) % PRE.length; seg.value = k; }
            p.request();
          });
        },
      },

      /* ================= 2 讲解：线性变换 ================= */
      {
        id: 'linear', kind: 'lesson', title: '线性变换',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '把一张照片转 30°，照片上几百万个像素全都换了位置，不可能一个个记下它们去了哪里。可旋转是一种很"规矩"的运动：**只要知道少数几个点去了哪里，其余的点就都跟着定了。**哪一类变形有这样的好性质？' });
          U.paras(text, [
            '把平面想成一张画着方格的橡皮膜。一个**变换**，就是把膜上每一个点搬到一个新位置。',
            '大多数搬法会把格线扭弯。最规矩的一类叫作**线性变换**，它看上去是这样的：',
          ]);
          W.callout(text, { kind: 'key', title: '线性变换的样子', text: ['① 原点不动；', '② 直线变形后仍是直线；', '③ 平行、等距的格线，变形后仍然平行、等距。'] });
          U.paras(text, [
            '拖动右图绿色 $\\ci{\\hat\\imath}$、朱色 $\\cj{\\hat\\jmath}$ 的箭头尖。{k|蓝色网格}是变形后的平面，暗淡的方格是原来的平面。',
            '不管怎么拖，三条都成立。反过来，只要定下 $\\hat\\imath$、$\\hat\\jmath$ 这两支箭头，整张网格就定了：每一格都和那块{k|蓝色的平行四边形}（单位正方形的像）一模一样，一格挨一格铺满平面。',
            '笑脸上的每一点也跟着走：它原来在哪一格的哪个位置，变形后就在新格子的同一个位置。',
          ]);
          W.quiz(text, {
            q: '下面哪一种，**不可能**由线性变换做到？',
            options: ['把平面转 $90^\\circ$', '把平面沿横向拉长 2 倍', '把整张平面向右平移 1 格', '把平面压扁成一条直线'],
            answer: 2, cols: 2,
            explain: '平移会把原点搬走，线性变换的原点永远不动。压扁成一条线却可以：格线全叠在一起，仍算"平行、等距"——只是间距变成了 0（第五章细说）。',
          });

          let M = [[1.15, 0.55], [-0.25, 0.95]], tw = null, awarded = false;
          const FACE = [-2.15, 1.25];
          const F = W.figure(fig, { title: '拖动 î、ĵ，整张网格跟着变', legend: [['green', '$\\hat\\imath$'], ['accent', '$\\hat\\jmath$'], ['blue', '变形后的网格']] });
          const p = new Plot(F.body, plane({
            xmin: -3.8, xmax: 3.8, ymin: -2.6, ymax: 2.8, height: 420,
            draw(p) {
              warpGrid(p, M);
              LA.unitSquare(p, M, { fillAlpha: 0.2 });
              drawFace(p, M, FACE, 0.85, 0.9);
              basisArrows(p, M);
              p.dot(0, 0, { color: C().ink, r: 3.5 });
            },
          }));
          const clampV = v => U.clamp(v, -3.4, 3.4);
          const end = () => { if (!awarded) { awarded = true; ctx.award('a3-linear'); } };
          p.handle({ get: () => col(M, 0), set: (x, y) => { stop(); M = fromCols([clampV(snap(x)), clampV(snap(y))], col(M, 1)); upd(); }, color: 'green', onEnd: end });
          p.handle({ get: () => col(M, 1), set: (x, y) => { stop(); M = fromCols(col(M, 0), [clampV(snap(x)), clampV(snap(y))]); upd(); }, color: 'accent', onEnd: end });
          const goTo = T => { stop(); const A0 = M; tw = U.tween(700, e => { M = LA.lerpM(A0, T, e); upd(); }, () => { tw = null; }); };
          const RAND = [LA.rot2(Math.PI / 4), [[1, 1.2], [0, 1]], [[-1, 0.4], [0.3, 1.1]], [[1.6, 0], [0, 0.5]], [[0.8, -1.3], [1.1, 0.6]], [[1, 2], [0.5, 1]]];
          let ri = 0;
          F.controls.append(
            W.btn('复位', () => goTo(I2()), { small: true, kind: 'quiet', icon: 'undo' }),
            W.btn('换一个', () => { goTo(RAND[ri % RAND.length]); ri++; end(); }, { small: true, icon: 'refresh' }));
          F.setCaption('暗淡的方格是原来的平面；黑点是原点，它始终不动。');
          const ro = W.readouts(fig);
          const ri1 = W.readout('$\\hat\\imath$ 落在', { parent: ro, color: 'green' });
          const rj1 = W.readout('$\\hat\\jmath$ 落在', { parent: ro, color: 'accent' });
          function stop() { if (tw) { tw.stop(); tw = null; } }
          function upd() { ri1.set(vstr(col(M, 0))); rj1.set(vstr(col(M, 1))); p.request(); }
          upd();
        },
      },

      /* ================= 3 讲解：矩阵的列 ================= */
      {
        id: 'cols', kind: 'lesson', title: '矩阵的列',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一幕看到：定下 $\\hat\\imath$、$\\hat\\jmath$ 两支箭头，整个线性变换就定了。所以要把一个线性变换告诉别人，只要报出**$\\hat\\imath$ 落在哪里、$\\hat\\jmath$ 落在哪里**——一共四个数。这四个数怎么摆？又怎样用它们算出任意一点的去向？' });
          U.paras(text, ['把 $\\hat\\imath$ 的落点竖着写成第一列，$\\hat\\jmath$ 的落点写成第二列，就得到一个 $2\\times2$ 的**矩阵**：']);
          W.keybox(text, {
            title: '矩阵的列',
            tex: '\\hat\\imath\\mapsto\\ci{\\begin{bmatrix}a\\\\c\\end{bmatrix}},\\quad\\hat\\jmath\\mapsto\\cj{\\begin{bmatrix}b\\\\d\\end{bmatrix}}\\quad\\Longrightarrow\\quad A=\\begin{bmatrix}\\ci{a}&\\cj{b}\\\\\\ci{c}&\\cj{d}\\end{bmatrix}',
            note: '第一列 = $\\hat\\imath$ 被送到的位置，第二列 = $\\hat\\jmath$ 被送到的位置。',
          });
          U.paras(text, [
            '向量 $\\cx{\\vec x}=(\\cx{x_1},\\cx{x_2})$ 的意思是"$x_1$ 份 $\\hat\\imath$ 加 $x_2$ 份 $\\hat\\jmath$"。格线变形时保持平行、等距，所以变形以后这句话**依然成立**，只是 $\\hat\\imath$、$\\hat\\jmath$ 换成了它们的新位置——矩阵的两列：',
          ]);
          W.keybox(text, {
            title: '矩阵乘向量',
            tex: '\\cb{A\\vec x}=\\cx{x_1}\\ci{\\begin{bmatrix}a\\\\c\\end{bmatrix}}+\\cx{x_2}\\cj{\\begin{bmatrix}b\\\\d\\end{bmatrix}}=\\begin{bmatrix}\\ci{a}\\cx{x_1}+\\cj{b}\\cx{x_2}\\\\\\ci{c}\\cx{x_1}+\\cj{d}\\cx{x_2}\\end{bmatrix}',
            note: '按行看也一样：第一行 $(a,\\ b)$ 与 $(x_1,\\ x_2)$ 对应相乘再相加，得到第一个数；第二行得到第二个数。',
          });
          U.paras(text, [
            '右图拖动"变形"滑块：{x|金色}的 $\\vec x$ 跟着网格走，到达{b|紫色}的 $A\\vec x$。一路上它始终是 $x_1$ 份绿色加 $x_2$ 份朱色，首尾相接。',
            '变形完成后，可以拖动 $\\hat\\imath$、$\\hat\\jmath$ 的箭头尖改矩阵，也可以拖金点换一个 $\\vec x$——它总停在格子的同一个位置上。',
          ]);
          W.quiz(text, {
            q: '$A=\\begin{bmatrix}\\ci{2}&\\cj{-1}\\\\\\ci{1}&\\cj{3}\\end{bmatrix}$，$\\cx{\\vec x}=(\\cx{1},\\cx{2})$。$\\cb{A\\vec x}$ 是多少？',
            options: ['$(0,\\ 7)$', '$(4,\\ 5)$', '$(1,\\ 4)$', '$(3,\\ 2)$'],
            answer: 0, cols: 2, retry: true,
            hint: '1 份第一列 $(2,1)$，加 2 份第二列 $(-1,3)$。',
            explain: '$1\\cdot(2,1)+2\\cdot(-1,3)=(0,7)$。按行算：$2\\cdot1+(-1)\\cdot2=0$，$1\\cdot1+3\\cdot2=7$。选 $(4,5)$ 的话，是把行和列弄反了。',
            onResult: ok => { if (ok) ctx.award('a3-Ax'); },
          });

          let A = [[1.5, -0.5], [0.5, 1]], x = [2, 1], t = 0, anim = null, seenCols = false;
          const F = W.figure(fig, { title: '金色的 x 跟着网格走', legend: [['green', '第一列'], ['accent', '第二列'], ['gold', '$\\vec x$'], ['violet', '$A\\vec x$']] });
          const p = new Plot(F.body, plane({
            xmin: -2.6, xmax: 4.4, ymin: -1.8, ymax: 3.4, height: 400,
            draw(p) {
              const c = C(), Mt = LA.lerpM(I2(), A, t), s = U.smooth(t);
              warpGrid(p, Mt);
              LA.unitSquare(p, Mt, { fillAlpha: 0.15 });
              const a1 = col(Mt, 0), P1 = [x[0] * a1[0], x[0] * a1[1]], Ax = mv2(Mt, x);
              // x₁ 份第一列 + x₂ 份第二列，首尾相接
              p.seg(0, 0, P1[0], P1[1], { color: c.green, width: 2.2, dash: [7, 5] });
              p.seg(P1[0], P1[1], Ax[0], Ax[1], { color: c.accent, width: 2.2, dash: [7, 5] });
              if (Math.abs(x[0]) > 0.05) p.dot(P1[0], P1[1], { color: c.green, r: 3 });
              if (t > 0.01) LA.arrow(p, x, { color: c.gold, width: 2, alpha: 0.32 * U.smooth(t / 0.25) });
              p.vec(0, 0, Ax[0], Ax[1], { color: c.gold, width: 3.2, alpha: 1 - s, head: 12 });
              p.vec(0, 0, Ax[0], Ax[1], { color: c.violet, width: 3.2, alpha: s, head: 12 });
              basisArrows(p, Mt, { width: 2.8 });
              tipLabel(p, 'lx', '\\cx{\\vec x}', Ax, { alpha: 1 - s, off: 26 });
              tipLabel(p, 'lAx', '\\cb{A\\vec x}', Ax, { alpha: s, off: 30 });
              p.texPx('M', 'A=' + texM(A), p.W - 14, 14, { ax: 1, ay: 0, size: 16, bg: true, alpha: 0.35 + 0.65 * s });
            },
          }));
          const clampV = v => U.clamp(v, -3.2, 3.2);
          p.handle({ get: () => col(A, 0), set: (px, py) => { A = fromCols([clampV(snap(px)), clampV(snap(py))], col(A, 1)); upd(); }, color: 'green', hidden: () => t < 0.995 });
          p.handle({ get: () => col(A, 1), set: (px, py) => { A = fromCols(col(A, 0), [clampV(snap(px)), clampV(snap(py))]); upd(); }, color: 'accent', hidden: () => t < 0.995 });
          p.handle({
            get: () => mv2(LA.lerpM(I2(), A, t), x),
            set: (px, py) => {
              const Mi = inv2(LA.lerpM(I2(), A, t));
              if (!Mi) return;
              const w = mv2(Mi, [px, py]);
              x = [U.clamp(snap(w[0], 0.1, 0.12), -3, 3), U.clamp(snap(w[1], 0.1, 0.12), -3, 3)];
              upd();
            },
            color: () => (t > 0.5 ? C().violet : C().gold),
          });
          const eq = eqStrip(F);
          const sl = W.slider({ label: '变形', min: 0, max: 1, step: 0.01, value: t, fmt: v => Math.round(v * 100) + '%', onInput: v => { stop(); t = v; upd(); } });
          const play = W.playBtn(on => {
            if (!on) { stop(); return; }
            const from = t >= 0.999 ? 0 : t;
            t = from;
            anim = U.tween(2200 * (1 - from) + 200, e => { t = from + (1 - from) * e; sl.value = t; upd(); }, () => { anim = null; play.playing = false; }, U.sine);
          }, { small: true, label: '变形' });
          F.controls.append(sl, play);
          const ro = W.readouts(fig);
          const rx = W.readout('$\\vec x$', { parent: ro, color: 'gold' });
          const rA = W.readout('$A\\vec x$', { parent: ro, color: 'violet' });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          function upd() {
            const b = mv2(A, x);
            rx.set(vstr(x)); rA.set(vstr(b));
            eq.set(U.tex('\\cb{A\\vec x}=\\cx{' + tnum(x[0], 2) + '}' + texV(col(A, 0), '\\ci') + '+\\cx{' + tnum(x[1], 2) + '}' + texV(col(A, 1), '\\cj') + '=' + texV(b, '\\cb')));
            if (t >= 0.999 && !seenCols) { seenCols = true; ctx.award('a3-cols'); }
            p.request();
          }
          upd();
          // 图出现后自动演示一次
          U.timeout(() => { if (t === 0 && !anim) play.click(); }, 1800);
        },
      },

      /* ================= 5 探索：变换图鉴 ================= */
      {
        id: 'gallery', kind: 'play', title: '变换图鉴',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五种最常见的线性变换。选一种，拖动"进度"，看网格从原样一点点变过去。',
            '原样对应的矩阵是**单位矩阵** $I=\\begin{bmatrix}\\ci1&\\cj0\\\\\\ci0&\\cj1\\end{bmatrix}$：它的两列就是 $\\hat\\imath$、$\\hat\\jmath$ 自己，什么都不动。',
            '**旋转** $\\theta$：$\\hat\\imath\\to(\\cos\\theta,\\sin\\theta)$，$\\hat\\jmath\\to(-\\sin\\theta,\\cos\\theta)$。',
            '**伸缩**：$\\hat\\imath$ 拉长 $s$ 倍，$\\hat\\jmath$ 不动。**剪切**：$\\hat\\imath$ 不动，$\\hat\\jmath$ 斜过去。',
            '**反射**：像照镜子，看那个字母 F——它翻了个面。**投影**：每个点沿垂线落到一条直线上，整张平面压成一条线。',
            '每种都留意一件事：$\\hat\\imath$、$\\hat\\jmath$ 去了哪里，左上角矩阵的两列就是什么。',
          ]);
          W.quiz(text, {
            q: '把平面**逆时针**转 $90^\\circ$，矩阵是？',
            options: ['$\\begin{bmatrix}0&-1\\\\1&0\\end{bmatrix}$', '$\\begin{bmatrix}0&1\\\\-1&0\\end{bmatrix}$', '$\\begin{bmatrix}-1&0\\\\0&-1\\end{bmatrix}$', '$\\begin{bmatrix}1&0\\\\0&-1\\end{bmatrix}$'],
            answer: 0, cols: 2,
            explain: '$\\hat\\imath$ 转到 $(0,1)$，是第一列；$\\hat\\jmath$ 转到 $(-1,0)$，是第二列。第二个选项是顺时针转 $90^\\circ$。',
          });

          const deg = v => Math.round(v) + '°';
          const TY = {
            rot: { label: '旋转', s: { label: '角度 $\\theta$', min: -180, max: 180, step: 1, value: 60, fmt: deg }, M: v => LA.rot2(v * D2R),
              cap: '旋转 $\\theta$：$\\begin{bmatrix}\\ci{\\cos\\theta}&\\cj{-\\sin\\theta}\\\\\\ci{\\sin\\theta}&\\cj{\\cos\\theta}\\end{bmatrix}$。进度按角度一点点转。' },
            scale: { label: '伸缩', s: { label: '倍数 $s$', min: 0.2, max: 2.5, step: 0.05, value: 2, fmt: v => U.fmt(v, 2) + '×' }, M: v => [[v, 0], [0, 1]],
              cap: '横向伸缩：$\\begin{bmatrix}\\ci{s}&\\cj{0}\\\\\\ci{0}&\\cj{1}\\end{bmatrix}$。$s<1$ 时是压缩。' },
            shear: { label: '剪切', s: { label: '$k$', min: -2, max: 2, step: 0.05, value: 1, fmt: v => U.fmt(v, 2) }, M: v => [[1, v], [0, 1]],
              cap: '剪切：$\\begin{bmatrix}\\ci{1}&\\cj{k}\\\\\\ci{0}&\\cj{1}\\end{bmatrix}$。横线不动，竖线斜过去。' },
            refl: { label: '反射', s: { label: '镜线角度', min: 0, max: 180, step: 1, value: 90, fmt: deg }, M: v => { const a = 2 * v * D2R; return [[Math.cos(a), Math.sin(a)], [Math.sin(a), -Math.cos(a)]]; }, line: true,
              cap: '对一条直线反射（虚线是镜子）。进度条中途网格被压平——像翻书页一样翻到另一面。' },
            proj: { label: '投影', s: { label: '直线角度', min: 0, max: 180, step: 1, value: 0, fmt: deg }, M: v => { const a = v * D2R, cs = Math.cos(a), sn = Math.sin(a); return [[cs * cs, cs * sn], [cs * sn, sn * sn]]; }, line: true,
              cap: '投影到虚线上：每个点沿垂线落下去。整张平面压成一条线，不同的点可能落到同一处。' },
          };
          let ty = 'rot', t = 1, tw = null;
          const par = {}; Object.keys(TY).forEach(kk => { par[kk] = TY[kk].s.value; });
          const curM = () => (ty === 'rot' ? LA.rot2(par.rot * D2R * t) : LA.lerpM(I2(), TY[ty].M(par[ty]), t));
          const F = W.figure(fig, { title: '变换图鉴', legend: [['green', '$\\hat\\imath$'], ['accent', '$\\hat\\jmath$'], ['blue', '变形后的网格']] });
          const p = new Plot(F.body, plane({
            xmin: -3.3, xmax: 3.3, ymin: -2.5, ymax: 2.7, height: 410,
            draw(p) {
              const c = C(), M = curM();
              if (TY[ty].line) {
                const a = par[ty] * D2R, d = [Math.cos(a), Math.sin(a)];
                p.seg(-9 * d[0], -9 * d[1], 9 * d[0], 9 * d[1], { color: c.ink2, width: 1.4, dash: [7, 6], alpha: 0.75 });
              }
              warpGrid(p, M);
              LA.unitSquare(p, M, { fillAlpha: 0.2 });
              drawF(p, M);
              basisArrows(p, M);
              p.texPx('M', 'A=' + texM(M, { fixed: true }), 14, 14, { ax: 0, ay: 0, size: 17, bg: true });
            },
          }));
          const seg = W.seg(Object.keys(TY).map(kk => ({ label: TY[kk].label, value: kk })), { value: ty, onChange: v => { ty = v; showSlider(); F.setCaption(TY[v].cap); sweep(); } });
          const prog = W.slider({ label: '进度', min: 0, max: 1, step: 0.01, value: t, fmt: v => Math.round(v * 100) + '%', onInput: v => { stop(); t = v; upd(); } });
          const sliders = {};
          Object.keys(TY).forEach(kk => {
            const s = TY[kk].s;
            sliders[kk] = W.slider({ label: s.label, min: s.min, max: s.max, step: s.step, value: s.value, fmt: s.fmt, onInput: v => { par[kk] = v; upd(); } });
          });
          F.controls.append(seg, prog, ...Object.values(sliders));
          function showSlider() { Object.keys(sliders).forEach(kk => { sliders[kk].style.display = kk === ty ? '' : 'none'; }); }
          function stop() { if (tw) { tw.stop(); tw = null; } }
          function sweep() { stop(); t = 0; tw = U.tween(1500, e => { t = e; prog.value = t; upd(); }, () => { tw = null; }, U.sine); }
          const ro = W.readouts(fig);
          const r1 = W.readout('$\\hat\\imath$ 落在', { parent: ro, color: 'green' });
          const r2 = W.readout('$\\hat\\jmath$ 落在', { parent: ro, color: 'accent' });
          function upd() { const M = curM(); r1.set(vstr(col(M, 0))); r2.set(vstr(col(M, 1))); p.request(); }
          showSlider(); F.setCaption(TY[ty].cap); upd();
        },
      },

      /* ================= 6 趣题：哪些不是线性的 ================= */
      {
        id: 'notlinear', kind: 'puzzle', title: '哪些不是线性的',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '下面六种变形，有的是线性变换，有的不是。先凭第一眼判断，再用三条标准检验：',
            '**原点动没动？直线还直不直？格线还等不等距？**三条里有一条不满足，就不是线性变换。',
            '右图一次放一种。点"是线性的"或"不是"，答完会标出检验的结果；再点"下一个"。',
          ]);
          const CAND = [
            { name: '整体挪一挪', F: v => [v[0] + 1.2, v[1] + 0.7], lin: false, test: [false, true, true],
              why: '格线都还直、还平行、还等距，可**原点被搬走了**。平移不是线性变换（第四章会看到：多加一维，它也能写成矩阵）。' },
            { name: '转一转，拉一拉', M: [[1.1, -0.6], [0.6, 1.1]], lin: true, test: [true, true, true],
              why: '三条都满足。它的矩阵是 $\\begin{bmatrix}\\ci{1.1}&\\cj{-0.6}\\\\\\ci{0.6}&\\cj{1.1}\\end{bmatrix}$：旋转加放大。' },
            { name: '越往外越松', F: v => [v[0] + 0.045 * v[0] * v[0] * v[0], v[1]], lin: false, test: [true, true, false],
              why: '原点不动，直线仍直、仍平行，可竖线**越往外隔得越远**——不等距，所以不是线性的。' },
            { name: '弯一弯', F: v => [v[0], v[1] + 0.13 * v[0] * v[0]], lin: false, test: [true, false, true],
              why: '原点没动，竖线也还直，可横线**弯成了抛物线**。' },
            { name: '压成一条线', M: [[1, 0.5], [0.5, 0.25]], lin: true, test: [true, true, true],
              why: '整张平面压到一条直线上。格线全叠在一起，"平行、等距"只是间距变成了 0——它仍是线性变换，两列 $(1,\\,0.5)$、$(0.5,\\,0.25)$ 方向相同。' },
            { name: '照镜子再斜一斜', M: [[-1, 0.6], [0, 1]], lin: true, test: [true, true, true],
              why: '左右翻面，再加一点剪切：$\\begin{bmatrix}\\ci{-1}&\\cj{0.6}\\\\\\ci{0}&\\cj{1}\\end{bmatrix}$。翻了面也没关系，仍是线性的。' },
          ];
          let qi = 0, t = 0, tw = null, score = 0;
          const answered = CAND.map(() => null);
          const G = (q, v) => (q.M ? mv2(LA.lerpM(I2(), q.M, t), v) : (() => { const w = q.F(v); return [v[0] + (w[0] - v[0]) * t, v[1] + (w[1] - v[1]) * t]; })());
          const F = W.figure(fig, { title: '', legend: [['blue', '变形后的网格']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, plane({
            xmin: -4.2, xmax: 4.2, ymin: -3.0, ymax: 3.2, height: 400,
            draw(p) {
              const c = C(), q = CAND[qi], show = answered[qi] != null;
              if (q.M) warpGrid(p, LA.lerpM(I2(), q.M, t));
              else warpCurve(p, v => G(q, v));
              // 单位正方形的像（取样）
              const sq = [];
              [[0, 0], [1, 0], [1, 1], [0, 1]].forEach((a, i, arr) => { const b = arr[(i + 1) % 4]; for (let s = 0; s < 12; s++) { const u = s / 12; sq.push(G(q, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])); } });
              p.poly(sq, { fill: Theme.a('blue', 0.2), color: Theme.a('blue', 0.8), width: 1.2, glow: false });
              if (!show) return;
              // 检验：原点、一条横线、轴上的等距点
              const o0 = G(q, [0, 0]), moved = Math.hypot(o0[0], o0[1]) > 1e-6;
              ringPx(p, p.X(0), p.Y(0), 9, c.ink2, 0.9);
              if (moved) p.arrow(0, 0, o0[0], o0[1], { color: c.accent, width: 2, dash: [5, 4], head: 9 });
              p.dot(o0[0], o0[1], { color: moved ? c.accent : c.green, r: 5 });
              const ln = []; for (let s = -40; s <= 40; s++) ln.push(G(q, [s / 8, 1]));
              p.path(ln, { color: q.test[1] ? c.ink : c.accent, width: 2.4, alpha: 0.9 });
              for (let kx = -3; kx <= 3; kx++) { const pt = G(q, [kx, 0]); p.dot(pt[0], pt[1], { color: q.test[2] ? c.ink : c.accent, r: 3.4 }); }
              const mark = ok => (ok ? '✓' : '✗');
              Film.hud(p, [['原点不动', mark(q.test[0]), q.test[0] ? 'green' : 'accent'], ['直线仍直', mark(q.test[1]), q.test[1] ? 'green' : 'accent'], ['格线等距', mark(q.test[2]), q.test[2] ? 'green' : 'accent']], { right: true, x: 16, y: 14, size: 17 });
            },
          }));
          const bYes = W.btn('是线性的', () => judge(true), { small: true });
          const bNo = W.btn('不是', () => judge(false), { small: true });
          const bNext = W.btn('下一个', () => load(qi + 1), { small: true, kind: 'quiet', icon: 'right' });
          const info = el('span', { class: 'small muted' });
          F.controls.append(el('div', { class: 'z3-judge' }, bYes, bNo, bNext, info));
          function load(i) {
            qi = U.clamp(i, 0, CAND.length - 1);
            head.innerHTML = '第 ' + (qi + 1) + ' / ' + CAND.length + ' 种　' + U.esc(CAND[qi].name);
            const done = answered[qi] != null;
            bYes.disabled = bNo.disabled = done;
            bNext.style.display = done && qi < CAND.length - 1 ? '' : 'none';
            F.setCaption(done ? feedback(qi) : '先猜：它是线性变换吗？');
            info.textContent = '答对 ' + score + ' / ' + answered.filter(a => a != null).length;
            if (tw) tw.stop();
            t = 0; tw = U.tween(1300, e => { t = e; p.request(); }, () => { tw = null; }, U.sine);
            p.request();
          }
          function feedback(i) { const ok = answered[i] === CAND[i].lin; return (ok ? '**答对了。**' : '**不对。**') + CAND[i].why; }
          function judge(yes) {
            if (answered[qi] != null) return;
            answered[qi] = yes;
            if (yes === CAND[qi].lin) score++;
            if (tw) { tw.stop(); tw = null; } t = 1;
            load(qi);
            if (answered.every(a => a != null)) finish();
          }
          function finish() {
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六种判断完了' }), el('span', { class: 'small muted', text: '答对 ' + score + ' / 6' })),
              el('p', { html: U.md('线性的是第 2、5、6 种。平移搬动了原点；"越往外越松"保住了直线却丢了等距；"弯一弯"把直线弄弯了。') }));
            const tail = W.callout(null, { kind: 'note', title: '为什么偏偏要这三条', text: '三条合起来，正好保证"$\\vec x=x_1\\hat\\imath+x_2\\hat\\jmath$ 变形后仍是 $x_1$ 份新 $\\hat\\imath$ 加 $x_2$ 份新 $\\hat\\jmath$"——这样，变换才能用 $\\hat\\imath$、$\\hat\\jmath$ 的去向，也就是一个矩阵，完全说清。' });
            if (!ctx.more([r, tail])) text.append(r, tail);
          }
          load(0);
        },
      },

      /* ================= 7 应用 · 字体设计：斜体与剪切 ================= */
      {
        id: 'italic', kind: 'world', tag: '字体设计', title: '斜体与剪切',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '书里要强调一个词，常用斜体。排字的人知道，斜体其实有两种。',
            '一种是**意大利体**（italic）：模仿 15 世纪意大利文人的手写体，1500 年前后在威尼斯刻成铅字。它的字形是另外设计的，例如小写 a 常常从"双层"变成"单层"。',
            '另一种是**倾斜体**（oblique）：许多无衬线字体（如 Helvetica Oblique）的斜体，基本上就是把正体整体向右**剪切** 10°–12° 左右，设计师再做些细小的修正。',
            '剪切是一个线性变换：每个点向右挪，挪多少与它的高度成正比。底线上的点不动，越高挪得越多：',
          ]);
          W.keybox(text, {
            title: '剪切 θ 角',
            tex: "\\begin{bmatrix}x'\\\\y'\\end{bmatrix}=\\begin{bmatrix}\\ci{1}&\\cj{\\tan\\theta}\\\\\\ci{0}&\\cj{1}\\end{bmatrix}\\begin{bmatrix}x\\\\y\\end{bmatrix}",
            note: '$\\hat\\imath$（沿着底线）不动；$\\hat\\jmath$（竖直向上）斜过 $\\theta$ 角，落在 $(\\tan\\theta,\\,1)$。',
          });
          U.paras(text, [
            '右图拖动剪切角，看字母怎样斜过去。再切到"衬线"：正体剪出来的"倾斜体"和真正的意大利体放在一起，a 和 x 的样子差别明显。',
            '**这里的线性代数**：电脑排版也是这样摆放字形的。PDF 文件里的每段文字都带着一个"文字矩阵"；网页的 CSS 可以直接写 skewX(12deg)——说的都是一个 $2\\times2$ 矩阵（再加一个平移）。',
          ]);
          W.quiz(text, {
            q: '剪切时，哪些点一动不动？',
            options: ['底线（$y=0$）上的点', '竖线 $x=0$ 上的点', '只有原点', '所有字母的顶端'],
            answer: 0, cols: 2,
            explain: '$y=0$ 时 $x\'=x+\\tan\\theta\\cdot0=x$：底线上的点都不动；离底线越高，挪得越远。竖线 $x=0$ 上的点，除了原点都斜了过去。',
          });

          let mode = 'sans', th = 0;
          const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif', X0 = 1.5;
          const VIEW = { sans: [-0.7, 9.6, -1.3, 3.5], serif: [-0.7, 9.6, -4.5, 2.9] };
          /** 以原点为中心剪切后写字：底线上的点 (x, y) 先被送到 (x + k y, y)，字形再整体剪切 */
          function shearText(p, s, font, x, y, k, color, alpha) {
            p.px(g => {
              g.translate(p.X(x + k * y), p.Y(y));
              g.transform(1, 0, -k, 1, 0, 0);
              g.font = font; g.fillStyle = color; g.globalAlpha = alpha * p.ga; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
              g.fillText(s, 0, 0);
            });
          }
          const F = W.figure(fig, { title: '把字母剪切过去', legend: [['green', '$\\hat\\imath$'], ['accent', '$\\hat\\jmath$'], ['blue', '剪切后的网格']] });
          const p = new Plot(F.body, plane({
            xmin: VIEW.sans[0], xmax: VIEW.sans[1], ymin: VIEW.sans[2], ymax: VIEW.sans[3], height: 360,
            draw(p) {
              const c = C(), k = Math.tan(th * D2R), S = [[1, k], [0, 1]], serif = mode === 'serif', g = p.ctx;
              if (serif) { g.save(); g.beginPath(); g.rect(0, 0, p.W, p.Y(-0.95)); g.clip(); }
              warpGrid(p, S, { alpha: 0.75 });
              LA.unitSquare(p, S, { fillAlpha: 0.12 });
              if (serif) g.restore();
              /** 字号：高约 want 格，但整个词（连同剪切出去的部分）要放得进画布 */
              const fit = (font, want) => {
                g.save(); g.font = font.replace('@', '100px'); const em = g.measureText('Matrix').width / 100; g.restore();
                const room = p.W - p.X(X0) - 18;
                return Math.min(p.sy(want), room / (em + 0.75 * Math.tan(25 * D2R)));
              };
              if (!serif) {
                const fam = '700 @ ' + SANS, size = fit(fam, 2.5), font = fam.replace('@', size + 'px');
                shearText(p, 'Matrix', font, X0, 0, 0, c.ink, 0.12);
                shearText(p, 'Matrix', font, X0, 0, k, c.ink, 0.96);
              } else {
                const fr = '400 @ KaTeX_Main, "Times New Roman", serif', fi = 'italic 400 @ KaTeX_Math, "Times New Roman", serif';
                const size = Math.min(fit(fr, 2.2), fit(fi, 2.2));
                shearText(p, 'Matrix', fr.replace('@', size + 'px'), X0, 0, k, c.ink, 0.96);
                shearText(p, 'Matrix', fi.replace('@', size + 'px'), X0, -3.5, 0, c.ink, 0.96);
                p.label('倾斜体：正体剪切 ' + Math.round(th) + '°', X0, 2.35, { size: 12, color: c.muted });
                p.label('意大利体：字形另外设计，没有剪切', X0, -1.25, { size: 12, color: c.muted });
                p.seg(-5, -3.5, 20, -3.5, { color: c.ink2, width: 1, alpha: 0.4 });
              }
              basisArrows(p, S, { width: 2.6 });
              if (th > 0.5) {
                p.arc(0, 0, 1.3, Math.PI / 2 - th * D2R, Math.PI / 2, { color: c.accent, width: 1.4, glow: false });
                const am = Math.PI / 2 - th * D2R / 2;
                p.tex('th', '\\cj{\\theta}', 1.65 * Math.cos(am), 1.65 * Math.sin(am), { size: 15 });
              }
              p.texPx('M', texM(S, { fixed: true }), p.W - 14, 14, { ax: 1, ay: 0, size: 16, bg: true });
            },
          }));
          if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => p.request());
          const CAP = {
            sans: '淡淡的是没剪切的正体。试试 12° 左右：许多倾斜体就斜这么多。',
            serif: '上面是正体剪切出来的倾斜体，下面是真正的意大利体：看 a 的上半截、x 的笔画——意大利体的字形是另外画的。',
          };
          const seg = W.seg([{ label: '无衬线', value: 'sans' }, { label: '衬线：两种斜体', value: 'serif' }], { value: mode, onChange: v => { mode = v; p.setView(...VIEW[v]); F.setCaption(CAP[v]); } });
          const sl = W.slider({ label: '剪切角 $\\theta$', min: 0, max: 25, step: 0.5, value: th, color: 'accent', fmt: v => U.fmt(v, 1) + '°', onInput: v => { th = v; upd(); } });
          F.controls.append(sl, seg);
          F.setCaption(CAP.sans);
          const ro = W.readouts(fig);
          const rt = W.readout('剪切角 $\\theta$', { parent: ro, color: 'accent' });
          const rk = W.readout('$\\tan\\theta$（每升高 1 格右移多少）', { parent: ro, color: 'accent' });
          function upd() { rt.set(U.fmt(th, 1) + '°'); rk.set(f2(Math.tan(th * D2R), 3)); p.request(); }
          upd();
        },
      },

      /* ================= 8 应用 · 物理学：三片偏振片 ================= */
      {
        id: 'polarizer', kind: 'world', tag: '物理学', title: '三片偏振片',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '戴着偏光太阳镜看手机，歪一歪头，屏幕可能忽明忽暗——许多液晶屏发出的是偏振光。',
            '光是一种电磁波，其中的电场像一支在垂直于光线的平面里来回振动的箭头。偏振片只放行沿它"透光方向"的那一部分：它把电场箭头**投影**到这个方向上。',
            '透过的强度与箭头长度的平方成正比。箭头与透光方向夹角为 $\\Delta$ 时，长度变成 $\\cos\\Delta$ 倍，强度变成 $\\cos^2\\Delta$ 倍（马吕斯定律，1809）。普通的灯光方向杂乱，过第一片后剩一半。',
            '右图：两片透光方向垂直的偏振片，光完全过不去。现在在中间**再插一片**——直觉说，多挡一层只会更暗。试试看：把中间那片转到多少度，透过的光最多？',
          ]);

          const CX = [2.05, 6.2, 10.35], R = 1.5;
          const th = [0, 45, 90];
          let mid = false, told = false;
          const norm = a => ((a % 180) + 180) % 180;
          /** 依次穿过各片之后的强度（入射光强 = 1） */
          function chain() {
            const out = [0.5];
            let cur = 0.5, prev = th[0];
            for (const k of [1, 2]) {
              if (k === 1 && !mid) { out.push(cur); continue; }
              const d = (th[k] - prev) * D2R;
              cur *= Math.cos(d) * Math.cos(d);
              out.push(cur); prev = th[k];
            }
            return out;
          }
          const F = W.figure(fig, { title: '沿着光线看过去', legend: [['gold', '进来的电场'], ['violet', '透过的电场']] });
          const p = new Plot(F.body, {
            xmin: -0.2, xmax: 12.6, ymin: -2.35, ymax: 2.45, height: 330, equal: true, grid: false, axes: false,
            draw(p) {
              const c = C(), I = chain(), seg = [[p.v.xmin, CX[0], 1], [CX[0], CX[1], I[0]], [CX[1], CX[2], I[1]], [CX[2], p.v.xmax, I[2]]];
              // 光束：越亮越宽
              for (const [a, b, s] of seg) {
                p.rect(a, -0.22, b - a, 0.44, { fill: Theme.a('ink', 0.03 + 0.3 * s), stroke: false });
                if (s > 0.004) p.seg(a, 0, b, 0, { color: c.ink, width: 1 + 5 * s, alpha: 0.2 + 0.6 * Math.sqrt(s), glow: true });
              }
              let ampIn = 1, dirIn = null;
              for (let k = 0; k < 3; k++) {
                const cx = CX[k], present = k !== 1 || mid, a = th[k] * D2R, u = [Math.cos(a), Math.sin(a)];
                p.circle(cx, 0, R, { fill: Theme.a('panel2', 0.94), color: Theme.a('ink2', present ? 0.7 : 0.35), width: 1.4, dash: present ? null : [5, 5], glow: false });
                p.label(['第 1 片', '第 2 片', '第 3 片'][k], cx, R + 0.32, { align: 'center', size: 12, color: present ? c.ink2 : c.muted });
                if (!present) {
                  p.label('（空）', cx, 0.55, { align: 'center', size: 12, color: c.muted });
                  if (dirIn) { const s = ampIn * R * 0.9; p.vec(cx, 0, dirIn[0] * s, dirIn[1] * s, { color: c.gold, width: 2.4, alpha: 0.5, head: 9 }); }
                  continue;
                }
                // 透光方向：中线 + 几道平行的细线
                const nrm = [-u[1], u[0]];
                for (let h = -3; h <= 3; h++) {
                  const off = h * 0.36, half = Math.sqrt(Math.max(0, R * R - off * off)) * 0.97;
                  const ox = cx + nrm[0] * off, oy = nrm[1] * off;
                  p.seg(ox - u[0] * half, oy - u[1] * half, ox + u[0] * half, oy + u[1] * half, { color: c.ink2, width: h ? 0.8 : 1.4, alpha: h ? 0.18 : 0.6, glow: false });
                }
                const sc = R * 0.9;
                if (k === 0) {
                  // 杂乱的入射光：许多方向的金色短箭头
                  for (let j = 0; j < 8; j++) { const b = j * Math.PI / 8 + 0.2; p.vec(cx, 0, Math.cos(b) * sc, Math.sin(b) * sc, { color: c.gold, width: 1.6, alpha: 0.32, head: 7 }); }
                } else if (dirIn) {
                  const vin = [dirIn[0] * ampIn * sc, dirIn[1] * ampIn * sc];
                  p.vec(cx, 0, vin[0], vin[1], { color: c.gold, width: 2.6, head: 10 });
                  const pr = vin[0] * u[0] + vin[1] * u[1];
                  p.seg(cx + vin[0], vin[1], cx + u[0] * pr, u[1] * pr, { color: c.ink2, width: 1.1, dash: [3, 3], alpha: 0.8 });
                }
                const ampOut = Math.sqrt(I[k]);
                const sgn = k === 0 || !dirIn ? 1 : Math.sign(dirIn[0] * u[0] + dirIn[1] * u[1]) || 1;
                if (ampOut > 0.002) p.vec(cx, 0, sgn * u[0] * ampOut * sc, sgn * u[1] * ampOut * sc, { color: c.violet, width: 3, head: 11 });
                p.label(Math.round(norm(th[k])) + '°', cx, -R - 0.32, { align: 'center', size: 13, color: c.ink2, mono: true });
                ampIn = ampOut; dirIn = [sgn * u[0], sgn * u[1]];
              }
            },
          });
          [0, 1, 2].forEach(k => p.handle({
            get: () => [CX[k] + R * Math.cos(th[k] * D2R), R * Math.sin(th[k] * D2R)],
            set: (x, y) => { th[k] = norm(Math.round(Math.atan2(y, x - CX[k]) / D2R)); upd(); },
            color: 'gold', hidden: () => k === 1 && !mid,
          }));
          const seg = W.seg([{ label: '两片', value: 'two' }, { label: '三片', value: 'three' }], { value: 'two', onChange: v => { mid = v === 'three'; upd(); } });
          F.controls.append(seg, W.btn('复位', () => { th[0] = 0; th[1] = 45; th[2] = 90; upd(); }, { small: true, kind: 'quiet', icon: 'undo' }));
          F.setCaption('拖动每片边上的金点，转动它的透光方向。光束越亮、越粗，透过的光越多。');
          const ro = W.readouts(fig);
          const r1 = W.readout('过第 1 片', { parent: ro, color: 'violet' });
          const r2 = W.readout('过第 2 片', { parent: ro, color: 'violet' });
          const r3 = W.readout('最后透过', { parent: ro, color: 'violet', big: true });
          const pct = v => U.fmt(v * 100, 1, { fixed: true }) + '%';
          function upd() {
            const I = chain();
            r1.set(pct(I[0])); r2.set(mid ? pct(I[1]) : '—'); r3.set(pct(I[2]));
            p.request();
            if (!told && mid && I[2] > 0.1245) { told = true; reveal(); }
          }
          function reveal() {
            const tmp = el('div');
            U.paras(tmp, ['……竟然有光透了过来，最多是入射光的 $\\frac18$：$$\\tfrac12\\times\\cos^2 45^\\circ\\times\\cos^2 45^\\circ=\\tfrac12\\times\\tfrac12\\times\\tfrac12=\\tfrac18.$$']);
            W.keybox(tmp, {
              title: '投影到方向 (cos θ, sin θ)',
              tex: 'P_\\theta=\\begin{bmatrix}\\ci{\\cos^2\\theta}&\\cj{\\cos\\theta\\sin\\theta}\\\\\\ci{\\cos\\theta\\sin\\theta}&\\cj{\\sin^2\\theta}\\end{bmatrix}',
              note: '第一列是 $\\hat\\imath$ 投影后的位置，第二列是 $\\hat\\jmath$ 投影后的位置。1941 年，物理学家琼斯（R. C. Jones）用这样的 $2\\times2$ 矩阵计算偏振光，今天叫"琼斯矩阵"。',
            });
            U.paras(tmp, ['**这里的线性代数**：每片偏振片是一个投影变换，光依次穿过三片，就是三个变换接连作用。先投影到 45° 再投影到 90°，和直接投影到 90° 结果不同——中间那一步改变了一切。接连做几个变换，正是第四章的矩阵乘法。']);
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          upd();
        },
      },

      /* ================= 9 应用 · 人口学：一年后的城乡人口 ================= */
      {
        id: 'migrate', kind: 'world', tag: '人口学', title: '一年后的城乡人口',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '据国家统计局，2023 年末中国城镇常住人口约 9.33 亿，乡村约 4.77 亿；2011 年末，城镇人口的比例第一次超过一半。人口在城乡之间流动，每年都在改写这两个数。',
            '做一个简化的**示意模型**（不考虑出生、死亡，迁移比例也是示意的）：每年乡村有 $p$ 的人迁入城镇，城镇有 $q$ 的人迁回乡村。',
          ]);
          W.keybox(text, {
            title: '明年 = 矩阵 × 今年',
            tex: "\\begin{bmatrix}r'\\\\u'\\end{bmatrix}=\\begin{bmatrix}\\ci{1-p}&\\cj{q}\\\\\\ci{p}&\\cj{1-q}\\end{bmatrix}\\begin{bmatrix}\\cx{r}\\\\\\cx{u}\\end{bmatrix}",
            note: '$r$：乡村人口，$u$：城镇人口（单位：亿）。',
          });
          U.paras(text, [
            '读一读两列：第一列说的是**今年的一位乡村居民**，明年有 $1-p$ 的可能还在乡村、$p$ 的可能到了城镇；第二列说的是一位城镇居民。这正是"$\\hat\\imath$ 去了哪里、$\\hat\\jmath$ 去了哪里"。',
            '所以明年的人口 = $r$ 份第一列 + $u$ 份第二列（右图绿、朱两段）。每一列的两个数加起来都是 1：没有人凭空出现或消失，紫点永远落在"总人口不变"的虚线上。',
            '按"一年一年"，看人口怎样移动；也可以先改一改 $p$、$q$。',
          ]);

          const X0 = [4.77, 9.33], TOT = X0[0] + X0[1];
          let pp = 0.04, qq = 0.01, pts = [X0.slice()], anim = null, acc = 0, told = false;
          const Mm = () => [[1 - pp, qq], [pp, 1 - qq]];
          const F = W.figure(fig, { title: '人口向量，一年一年', legend: [['gold', '2023 年'], ['violet', '之后各年'], ['green', '乡村居民的去向'], ['accent', '城镇居民的去向']] });
          const p = new Plot(F.body, {
            xmin: -0.9, xmax: 15.4, ymin: -0.9, ymax: 15.2, height: 400, equal: true, xstep: 2, ystep: 2, xlabel: 'r', ylabel: 'u', minor: false,
            draw(p) {
              const c = C(), M = Mm(), cur = pts[pts.length - 1], nxt = mv2(M, cur);
              p.seg(0, TOT, TOT, 0, { color: c.ink2, width: 1.2, dash: [6, 5], alpha: 0.7 });
              p.label('总人口 ' + U.fmt(TOT, 2) + ' 亿不变', 10.6, TOT - 10.6, { dx: 8, dy: -2, size: 11.5, color: c.muted, bg: true });
              // 终点：城镇比例 p/(p+q)
              if (pp + qq > 1e-6) { const uf = pp / (pp + qq) * TOT; ringPx(p, p.X(TOT - uf), p.Y(uf), 7, c.ink2, 0.75); p.label('长久之后', TOT - uf, uf, { dx: -12, dy: 0, align: 'right', size: 11, color: c.muted, bg: true }); }
              // 明年 = r 份第一列 + u 份第二列
              const g1 = [cur[0] * M[0][0], cur[0] * M[1][0]];
              p.vec(0, 0, g1[0], g1[1], { color: c.green, width: 2.6, head: 10 });
              p.vec(g1[0], g1[1], nxt[0] - g1[0], nxt[1] - g1[1], { color: c.accent, width: 2.6, head: 10, alpha: 0.9 });
              // 走过的各年
              if (pts.length > 1) p.path(pts, { color: c.violet, width: 1.4, alpha: 0.55 });
              pts.forEach((q, i) => { if (i) p.dot(q[0], q[1], { color: c.violet, r: i === pts.length - 1 ? 5 : 3, alpha: i === pts.length - 1 ? 1 : 0.55 }); });
              LA.arrow(p, X0, { color: c.gold, width: 2.4, alpha: 0.9 });
              p.dot(X0[0], X0[1], { color: c.gold, r: 5 });
              p.label('2023', X0[0], X0[1], { dx: -10, dy: -2, align: 'right', size: 11.5, color: c.gold, bg: true });
              if (pts.length > 1) p.label(String(2022 + pts.length), cur[0], cur[1], { dx: 10, dy: -10, size: 11.5, color: c.violet, bg: true });
            },
          });
          F.setCaption('横轴乡村、纵轴城镇，单位：亿人。紫点每走一步是一年：绿段 + 朱段 = 下一年的人口。');
          const sp = W.slider({ label: '进城 $p$', min: 0, max: 0.06, step: 0.001, value: pp, color: 'green', fmt: v => U.fmt(v * 100, 1, { fixed: true }) + '%', onInput: v => { pp = v; reset(); } });
          const sq = W.slider({ label: '回乡 $q$', min: 0, max: 0.03, step: 0.001, value: qq, color: 'accent', fmt: v => U.fmt(v * 100, 1, { fixed: true }) + '%', onInput: v => { qq = v; reset(); } });
          const play = W.playBtn(on => {
            if (!on) { stop(); return; }
            if (pts.length > 80) pts = [X0.slice()];
            anim = U.loop(dt => {
              acc += dt;
              if (acc < 0.22) return;
              acc = 0;
              pts.push(mv2(Mm(), pts[pts.length - 1]));
              upd();
              if (pts.length > 80) { play.playing = false; anim = null; return false; }
            });
          }, { small: true, label: '一年一年' });
          F.controls.append(sp, sq, play);
          const ro = W.readouts(fig);
          const ry = W.readout('年份', { parent: ro });
          const rr = W.readout('乡村（亿）', { parent: ro, color: 'green' });
          const ru = W.readout('城镇（亿）', { parent: ro, color: 'accent' });
          const rp = W.readout('城镇比例', { parent: ro, color: 'violet' });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          function reset() { stop(); pts = [X0.slice()]; upd(); }
          function upd() {
            const cur = pts[pts.length - 1];
            ry.set(String(2022 + pts.length)); rr.set(f2(cur[0])); ru.set(f2(cur[1])); rp.set(U.fmt(cur[1] / (cur[0] + cur[1]) * 100, 1, { fixed: true }) + '%');
            p.request();
            if (!told && pts.length > 16) { told = true; reveal(); }
          }
          function reveal() {
            const tmp = el('div');
            U.paras(tmp, ['紫点越走越慢，最后几乎停住：城镇人口的比例趋于 $\\frac{p}{p+q}$。到那时，每年进城的人数 $p\\,r$ 恰好等于回乡的人数 $q\\,u$。']);
            W.callout(tmp, { kind: 'world', title: '人口学家的矩阵', text: '1945 年，英国的莱斯利（P. H. Leslie）把人口按年龄分组，用一个矩阵描述"一年后各年龄组各有多少人"，今天叫莱斯利矩阵。很多年以后会怎样？要把矩阵连乘很多次——第四章再来。' });
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          upd();
        },
      },

      /* ================= 10 高观点：放大看，一切变形都是线性的 ================= */
      {
        id: 'local', kind: 'deep', title: '放大看，一切变形都是线性的',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '地球是圆的，地图是平的。把球面摊平，形状一定会走样，而且各处走样的方式都不一样——这显然不是一个线性变换。线性代数还管得着吗？' });
          U.paras(text, [
            '管得着：**放大看**。任何光滑的变形，在很小的一块上都近似一个线性变换——小方格变成平行四边形，小圆变成椭圆。这一小块上的矩阵叫作**雅可比矩阵**（以 19 世纪德国数学家雅可比命名）。',
            '1859 年和 1871 年，法国制图学家蒂索提出一种看地图变形的办法：在地面上处处画同样大的小圆，看它们在地图上变成什么样子。这些小椭圆叫作**蒂索指示线**。',
            '每个小椭圆，就是那里的 $2\\times2$ 矩阵把一个小圆变成的样子：矩阵的{i|第一列}是"向东走一小步"在地图上变成的箭头，{j|第二列}是"向北走一小步"。',
            '右图拖动金点，换几种投影。放大镜里是金点附近的格线（蓝）和它的线性近似（虚线）：倍数越大，两者越分不清——弯曲的格线变成了平行、等距的直线。',
          ]);
          W.callout(text, { kind: 'note', title: '三种投影，三种矩阵', text: [
            '**等距圆柱**：经纬线画成方格，越往高纬，东西方向拉得越长：$\\begin{bmatrix}\\ci{1/\\cos\\varphi}&\\cj0\\\\\\ci0&\\cj1\\end{bmatrix}$。',
            '**墨卡托**（1569）：处处放大成正圆，形状不走样，可越往高纬放得越大——地图上格陵兰和非洲差不多大，实际面积只有非洲的约 $\\frac1{14}$。',
            '**正弦投影**：面积处处不变，代价是边缘的小圆被剪切成斜椭圆——它的矩阵恰好是一个剪切。',
          ] });
          U.paras(text, ['**这里的线性代数**：弯曲的变形没有一个统一的矩阵，可在**每一点**都有一个自己的矩阵。研究弯曲的空间、流体的变形、神经网络的训练，都从这里出发。']);

          const PROJ = {
            eq: { label: '等距圆柱', f: (l, f) => [l, f], inv: (x, y) => [x, y], J: (l, f) => [[1 / Math.cos(f), 0], [0, 1]], lat: 80, ymax: 1.5 },
            merc: { label: '墨卡托', f: (l, f) => [l, Math.log(Math.tan(Math.PI / 4 + f / 2))], inv: (x, y) => [x, 2 * Math.atan(Math.exp(y)) - Math.PI / 2], J: (l, f) => [[1 / Math.cos(f), 0], [0, 1 / Math.cos(f)]], lat: 76, ymax: 2.12 },
            sin: { label: '正弦', f: (l, f) => [l * Math.cos(f), f], inv: (x, y) => [x / Math.max(0.05, Math.cos(y)), y], J: (l, f) => [[1, -l * Math.sin(f)], [0, 1]], lat: 80, ymax: 1.5 },
          };
          let key = 'eq', lam = 116.4074 * D2R, phi = 39.9042 * D2R, zoom = 3;
          const Pj = () => PROJ[key];
          const F = W.figure(fig, { title: '地图上的小圆', legend: [['violet', '蒂索椭圆'], ['green', '向东一步'], ['accent', '向北一步'], ['blue', '放大镜里的格线']] });
          const p = new Plot(F.body, {
            xmin: -3.3, xmax: 3.3, ymin: -1.5, ymax: 1.5, height: 380, equal: true, grid: false, axes: false,
            draw(p) {
              const c = C(), P = Pj(), LM = P.lat * D2R, g = p.ctx;
              // 地图的底色与外框
              const outline = [];
              for (let i = 0; i <= 40; i++) outline.push(P.f(-Math.PI, -LM + 2 * LM * i / 40));
              for (let i = 0; i <= 40; i++) outline.push(P.f(Math.PI, LM - 2 * LM * i / 40));
              p.poly(outline, { fill: Theme.a('blue', 0.06), color: Theme.a('ink2', 0.5), width: 1.2, glow: false });
              // 经纬线
              g.save(); g.beginPath();
              for (let lo = -180; lo <= 180; lo += 30) { for (let i = 0; i <= 48; i++) { const q = P.f(lo * D2R, -LM + 2 * LM * i / 48); if (i) g.lineTo(p.X(q[0]), p.Y(q[1])); else g.moveTo(p.X(q[0]), p.Y(q[1])); } }
              for (let la = -75; la <= 75; la += 15) { if (Math.abs(la) > P.lat) continue; for (let i = 0; i <= 48; i++) { const q = P.f(-Math.PI + 2 * Math.PI * i / 48, la * D2R); if (i) g.lineTo(p.X(q[0]), p.Y(q[1])); else g.moveTo(p.X(q[0]), p.Y(q[1])); } }
              g.strokeStyle = c.ink2; g.globalAlpha = 0.22; g.lineWidth = 1; g.stroke(); g.restore();
              // 蒂索椭圆
              const ell = (l, f, r) => { const J = P.J(l, f), o = P.f(l, f), pts = []; for (let i = 0; i <= 28; i++) { const t = i / 28 * 2 * Math.PI, d = mv2(J, [r * Math.cos(t), r * Math.sin(t)]); pts.push([o[0] + d[0], o[1] + d[1]]); } return pts; };
              for (let la = -60; la <= 60; la += 30) for (let lo = -150; lo <= 150; lo += 30) p.poly(ell(lo * D2R, la * D2R, 0.085), { fill: Theme.a('violet', 0.22), color: Theme.a('violet', 0.55), width: 1, glow: false });
              // 金点处：大一点的椭圆与东、北两步
              const o = P.f(lam, phi), J = P.J(lam, phi), rs = 0.2;
              p.poly(ell(lam, phi, rs), { fill: Theme.a('violet', 0.28), color: c.violet, width: 1.8 });
              const e1 = mv2(J, [rs, 0]), e2 = mv2(J, [0, rs]);
              p.vec(o[0], o[1], e1[0], e1[1], { color: c.green, width: 2.4, head: 8 });
              p.vec(o[0], o[1], e2[0], e2[1], { color: c.accent, width: 2.4, head: 8 });
              if (Math.abs(lam - 116.4074 * D2R) < 0.02 && Math.abs(phi - 39.9042 * D2R) < 0.02) p.label('北京', o[0], o[1], { dx: -10, dy: 12, align: 'right', size: 11.5, color: c.gold, bg: true });
              inset(p, P, o, J);
            },
          });
          /** 放大镜：金点附近的局部格线（精确的投影，蓝）与线性近似（J，虚线） */
          function inset(p, P, o, J) {
            const c = C(), g = p.ctx, Rr = Math.max(46, Math.min(80, p.H * 0.26));
            const hx = p.X(o[0]), hy = p.Y(o[1]);
            const right = !(hx > p.W - 2.4 * Rr - 20 && hy < 2.4 * Rr + 20);
            const cx = right ? p.W - Rr - 14 : Rr + 14, cy = Rr + 14;
            const h = 0.8 / zoom, sig = Math.max(Math.hypot(J[0][0], J[1][0]), Math.hypot(J[0][1], J[1][1]), 1e-6);
            const s = Rr * 0.78 / (h * sig), LM = (P.lat + 8) * D2R;
            const toPx = d => [cx + d[0] * s, cy - d[1] * s];
            // 地面上的局部坐标：从金点出发，沿 东·dE + 北·dN 的方向走 |d| 弧度（球面上的"直走"）
            const X = [Math.cos(phi) * Math.cos(lam), Math.cos(phi) * Math.sin(lam), Math.sin(phi)];
            const E = [-Math.sin(lam), Math.cos(lam), 0], N = [-Math.sin(phi) * Math.cos(lam), -Math.sin(phi) * Math.sin(lam), Math.cos(phi)];
            const exact = (dE, dN) => {
              const r = Math.hypot(dE, dN), sr = r > 1e-12 ? Math.sin(r) / r : 1, cr = Math.cos(r);
              const Q = [0, 1, 2].map(i => cr * X[i] + sr * (dE * E[i] + dN * N[i]));
              const f = Math.asin(U.clamp(Q[2], -1, 1));
              if (Math.abs(f) > LM) return null;
              let l = Math.atan2(Q[1], Q[0]) - lam; l = Math.atan2(Math.sin(l), Math.cos(l));
              const q = P.f(lam + l, f);
              return toPx([q[0] - o[0], q[1] - o[1]]);
            };
            const lin = (dE, dN) => toPx(mv2(J, [dE, dN]));
            g.save();
            g.globalAlpha = 1;
            g.beginPath(); g.arc(cx, cy, Rr, 0, 2 * Math.PI); g.fillStyle = Theme.a('panel', 0.94); g.fill();
            g.clip();
            const strokeLines = (fn, color, alpha, w, dash) => {
              g.beginPath();
              for (let a = -4; a <= 4; a++) for (const dir of [0, 1]) {
                let pen = false;
                for (let i = 0; i <= 26; i++) {
                  const t = -1.6 * h + 3.2 * h * i / 26, off = a * h / 2;
                  const q = dir ? fn(off, t) : fn(t, off);
                  if (!q) { pen = false; continue; }
                  if (pen) g.lineTo(q[0], q[1]); else { g.moveTo(q[0], q[1]); pen = true; }
                }
              }
              g.strokeStyle = color; g.globalAlpha = alpha; g.lineWidth = w; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]);
            };
            strokeLines(lin, c.ink2, 0.4, 1, [4, 4]);
            strokeLines(exact, c.blue, 0.85, 1.4);
            const e1 = toPx(mv2(J, [h / 2, 0])), e2 = toPx(mv2(J, [0, h / 2]));
            g.globalAlpha = 1;
            p.seg(p.ix(cx), p.iy(cy), p.ix(e1[0]), p.iy(e1[1]), { color: c.green, width: 2.2, arrow: true, head: 8 });
            p.seg(p.ix(cx), p.iy(cy), p.ix(e2[0]), p.iy(e2[1]), { color: c.accent, width: 2.2, arrow: true, head: 8 });
            g.beginPath(); g.arc(cx, cy, 4, 0, 2 * Math.PI); g.fillStyle = c.gold; g.globalAlpha = 1; g.fill();
            g.restore();
            ringPx(p, cx, cy, Rr, c.ink2, 0.7, 1.4);
            p.labelPx('放大 ×' + Math.round(zoom), cx, cy + Rr + 11, { align: 'center', size: 11, color: c.muted, bg: true });
          }
          p.handle({
            get: () => Pj().f(lam, phi),
            set: (x, y) => { const P = Pj(), q = P.inv(x, y), LM = (P.lat - 6) * D2R; phi = U.clamp(q[1], -LM, LM); lam = U.clamp(q[0], -Math.PI + 0.12, Math.PI - 0.12); upd(); },
            color: 'gold',
          });
          const eq = eqStrip(F);
          const seg = W.seg(Object.keys(PROJ).map(kk => ({ label: PROJ[kk].label, value: kk })), { value: key, onChange: v => { key = v; const P = Pj(), LM = (P.lat - 6) * D2R; phi = U.clamp(phi, -LM, LM); p.setView(-3.3, 3.3, -P.ymax, P.ymax); upd(); } });
          const sz = W.slider({ label: '放大镜', min: 1, max: 24, log: true, value: zoom, fmt: v => '×' + Math.round(v), onInput: v => { zoom = v; p.request(); } });
          F.controls.append(seg, sz);
          const ro = W.readouts(fig);
          const rla = W.readout('纬度', { parent: ro, color: 'gold' });
          const rlo = W.readout('经度', { parent: ro, color: 'gold' });
          const rar = W.readout('小圆面积放大', { parent: ro, color: 'violet' });
          function upd() {
            const J = Pj().J(lam, phi);
            rla.set(U.fmt(Math.abs(phi / D2R), 1, { fixed: true }) + '°' + (phi >= 0 ? 'N' : 'S'));
            rlo.set(U.fmt(Math.abs(lam / D2R), 1, { fixed: true }) + '°' + (lam >= 0 ? 'E' : 'W'));
            rar.set(f2(det2(J)) + ' 倍');
            eq.set(U.tex('J=' + texM(J, { fixed: true })) + '<span class="z3-note">第一列：向东一小步　第二列：向北一小步</span>');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 讲解：m×n 矩阵（两节） ================= */
      {
        id: 'mxn', kind: 'lesson', title: 'm×n 矩阵',
        render(body, ctx) {
          /* ---------- 第一节：定义、记号、特殊矩阵 ---------- */
          {
            const { text, fig } = L.split(body);
            W.why(text, { text: '到现在为止，矩阵都是 $2\\times2$ 的：两个未知数、两个方程。可方程的个数不一定等于未知数的个数——手机常常同时看到 8–12 颗卫星，方程比未知数多；把三维的点画到二维的屏幕上，是 3 个数变成 2 个数；一张"五种商品 × 三家超市"的价格表，是 5 行 3 列。需要一个对任意行数、列数都适用的定义。' });
            W.keybox(text, {
              title: '定义：m×n 矩阵',
              tex: 'A=\\begin{bmatrix}a_{11}&a_{12}&\\cdots&a_{1n}\\\\a_{21}&a_{22}&\\cdots&a_{2n}\\\\\\vdots&\\vdots&\\ddots&\\vdots\\\\a_{m1}&a_{m2}&\\cdots&a_{mn}\\end{bmatrix}=[a_{ij}]\\in\\mathbb R^{m\\times n}',
              note: '$m$ 行、$n$ 列的长方形数表叫作 $m\\times n$ **矩阵**；$a_{ij}$ 是第 $i$ 行、第 $j$ 列的**元素**——**先说行，再说列**。$m=n$ 时叫 $n$ 阶**方阵**，$a_{11},a_{22},\\dots,a_{nn}$ 叫它的**主对角线**。',
            });
            U.paras(text, ['两个矩阵**相等**，是指形状相同、对应元素都相等。同形状的矩阵可以**相加**，任何矩阵都可以**数乘**，都是逐个元素地做：']);
            W.keybox(text, {
              title: '加法与数乘', tex: '(A+B)_{ij}=a_{ij}+b_{ij},\\qquad (kA)_{ij}=k\\,a_{ij}',
              note: '形状不同的矩阵不能相加。这两种运算满足的规则和数一样：交换律、结合律、分配律；零矩阵 $O$ 的作用像 0。',
            });
            W.callout(text, { kind: 'note', title: '几种特殊的矩阵', text: [
              '**零矩阵** $O$：元素全是 0（任何形状）。**单位矩阵** $I_n$：$n$ 阶方阵，主对角线上是 1，其余是 0。',
              '**对角矩阵** $\\operatorname{diag}(d_1,\\dots,d_n)$：主对角线以外全是 0。',
              '**上三角矩阵**：$i>j$ 时 $a_{ij}=0$（主对角线以下全是 0）；**下三角矩阵**：$i<j$ 时 $a_{ij}=0$。',
              '**对称矩阵**：$a_{ij}=a_{ji}$，关于主对角线镜像对称。',
            ] });
            U.paras(text, ['右图拖 $m$、$n$ 改形状，点任意一格：它所在的行、列一起亮起来。再换几种特殊矩阵，看它们的"样子"。']);
            W.quiz(text, {
              q: '$A=\\begin{bmatrix}\\ci1&\\cj2&\\ck0\\\\\\ci{-1}&\\cj3&\\ck4\\end{bmatrix}$ 的形状和 $a_{23}$ 分别是？',
              options: ['$2\\times3$，$4$', '$3\\times2$，$4$', '$2\\times3$，$3$', '$3\\times2$，$0$'], answer: 0, cols: 2,
              explain: '2 行 3 列，是 $2\\times3$（先说行数）。$a_{23}$ 在第 2 行第 3 列，是 $4$。',
            });

            const G4 = [[2, -1, 0, 3], [1, 4, -2, 5], [-3, 0, 1, 2], [4, 2, -1, 0]];
            const S4 = [[2, -1, 0, 3], [-1, 4, -2, 5], [0, -2, 1, 2], [3, 5, 2, 0]];
            const D4 = [2, -1, 3, 5];
            const TY = {
              gen: { label: '一般', f: (i, j) => G4[i][j] },
              zero: { label: '零', f: () => 0, z: () => true },
              eye: { label: '单位', sq: true, f: (i, j) => (i === j ? 1 : 0), z: (i, j) => i !== j },
              diag: { label: '对角', sq: true, f: (i, j) => (i === j ? D4[i] : 0), z: (i, j) => i !== j },
              up: { label: '上三角', sq: true, f: (i, j) => (i <= j ? G4[i][j] : 0), z: (i, j) => i > j },
              low: { label: '下三角', sq: true, f: (i, j) => (i >= j ? G4[i][j] : 0), z: (i, j) => i < j },
              sym: { label: '对称', sq: true, f: (i, j) => S4[i][j] },
            };
            let m = 2, n = 3, ty = 'gen', sel = [1, 2], hov = null, clicked = false;
            const lay = p => {
              const padL = 66, padR = 26, padT = 40, padB = 54;
              const cs = Math.min(76, (p.W - padL - padR) / n, (p.H - padT - padB) / m);
              const w = cs * n, h = cs * m;
              return { cs, w, h, x0: padL + (p.W - padL - padR - w) / 2, y0: padT + (p.H - padT - padB - h) / 2 };
            };
            const cellAt = (Lr, px, py) => {
              const j = Math.floor((px - Lr.x0) / Lr.cs), i = Math.floor((py - Lr.y0) / Lr.cs);
              return i >= 0 && i < m && j >= 0 && j < n ? [i, j] : null;
            };
            const F = W.figure(fig, { title: '$a_{ij}$：第 $i$ 行，第 $j$ 列', legend: [['green', '第 1 列'], ['accent', '第 2 列'], ['blue', '第 3 列'], ['ink2', '第 4 列']] });
            const p = new Plot(F.body, {
              xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false, cursor: 'pointer',
              draw(p) {
                const c = C(), T = TY[ty], { cs, w, h, x0, y0 } = lay(p);
                const [si, sj] = sel || [-1, -1];
                // 选中格所在的列（列色）与行（淡墨）：两条光带
                if (sel) {
                  boxPx(p, x0 + sj * cs + 2, y0 - 8, cs - 4, h + 16, 8, { fill: Theme.a(COLC(sj), 0.13) });
                  boxPx(p, x0 - 8, y0 + si * cs + 2, w + 16, cs - 4, 8, { fill: Theme.a('ink', 0.075) });
                }
                if (hov && !(sel && hov[0] === si && hov[1] === sj)) boxPx(p, x0 + hov[1] * cs + 3, y0 + hov[0] * cs + 3, cs - 6, cs - 6, 7, { stroke: c.ink2, width: 1, alpha: 0.45 });
                // 方阵的特殊样子：主对角线
                if (T.sq && m === n && m > 1) p.px(g => { g.setLineDash([4, 6]); g.strokeStyle = c.ink2; g.globalAlpha = 0.3 * p.ga; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0 + 4, y0 + 4); g.lineTo(x0 + w - 4, y0 + h - 4); g.stroke(); });
                // 对称矩阵：选中格的镜像
                if (ty === 'sym' && sel && si !== sj) {
                  boxPx(p, x0 + si * cs + 4, y0 + sj * cs + 4, cs - 8, cs - 8, 7, { stroke: c[COLC(sj)], width: 1.4, dash: [4, 4], alpha: 0.85 });
                }
                if (sel) boxPx(p, x0 + sj * cs + 4, y0 + si * cs + 4, cs - 8, cs - 8, 7, { stroke: c[COLC(sj)], width: 2, glow: true });
                // 元素：按列上色；结构上必须是 0 的格子压暗
                const fs = U.clamp(cs * 0.34, 13, 24);
                for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
                  const v = T.f(i, j), z = T.z && T.z(i, j);
                  p.labelPx(LA.fmt(v, 0), x0 + (j + 0.5) * cs, y0 + (i + 0.5) * cs + (cs > 44 ? 3 : 0), { align: 'center', num: true, size: fs, color: z ? c.muted : c[COLC(j)], alpha: z ? 0.5 : 1 });
                  if (cs >= 46) p.labelPx('a' + sub(i + 1) + sub(j + 1), x0 + j * cs + 7, y0 + i * cs + 11, { size: 10, color: c.muted, alpha: 0.75 });
                }
                bracketsPx(p, x0 - 10, y0 - 8, w + 20, h + 16);
                if (sel) {
                  p.labelPx('第 ' + (si + 1) + ' 行', x0 - 16, y0 + (si + 0.5) * cs, { align: 'right', size: 12, color: c.ink2 });
                  p.labelPx('第 ' + (sj + 1) + ' 列', x0 + (sj + 0.5) * cs, y0 - 20, { align: 'center', size: 12, color: c[COLC(sj)] });
                }
                p.texPx('shape', 'A\\in\\mathbb R^{' + m + '\\times' + n + '}', 14, p.H - 12, { ax: 0, ay: 1, size: 17, bg: true });
                if (sel) {
                  const cj = COLM(sj), jj = cj ? cj + '{' + (sj + 1) + '}' : String(sj + 1);
                  let s = 'a_{' + (si + 1) + jj + '}=' + LA.fmt(T.f(si, sj), 0).replace('−', '-');
                  if (ty === 'sym' && si !== sj) s += '=a_{' + (sj + 1) + (COLM(si) ? COLM(si) + '{' + (si + 1) + '}' : si + 1) + '}';
                  p.texPx('aij', s, p.W - 14, p.H - 12, { ax: 1, ay: 1, size: 17, bg: true });
                }
              },
            });
            p.pointer({
              down: (x, y) => { const q = cellAt(lay(p), p.X(x), p.Y(y)); if (q) { sel = q; clicked = true; upd(); } },
              move: (x, y) => { const q = cellAt(lay(p), p.X(x), p.Y(y)); if (String(q) !== String(hov)) { hov = q; p.request(); } },
              leave: () => { if (hov) { hov = null; p.request(); } },
            });
            const sm = W.slider({ label: '行数 $m$', min: 1, max: 4, step: 1, value: m, fmt: v => String(v), onInput: v => { m = v; reshape(); } });
            const sn = W.slider({ label: '列数 $n$', min: 1, max: 4, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; reshape(); } });
            const seg = W.seg(Object.keys(TY).map(k => ({ label: TY[k].label, value: k })), {
              value: ty,
              onChange: v => { ty = v; if (TY[v].sq && m !== n) { n = m; sn.value = n; } reshape(); },
            });
            F.controls.append(seg, sm, sn);
            F.setCaption('元素按列上色：第 1、2、3 列绿、朱、蓝，第 4 列墨色。压暗的 0 是这种矩阵"规定必须是 0"的位置。');
            const ro = W.readouts(fig);
            const rs = W.readout('形状', { parent: ro });
            const rp = W.readout('选中', { parent: ro });
            const rv = W.readout('元素', { parent: ro, color: 'violet' });
            function reshape() {
              if (TY[ty].sq && m !== n) { ty = 'gen'; seg.value = 'gen'; }
              if (sel) sel = [Math.min(sel[0], m - 1), Math.min(sel[1], n - 1)];
              hov = null;
              upd();
            }
            function upd() {
              rs.set(m + ' × ' + n + (m === n ? '（方阵）' : ''));
              rp.set(sel ? '第 ' + (sel[0] + 1) + ' 行，第 ' + (sel[1] + 1) + ' 列' : '—');
              rv.set(sel ? U.tex('a_{' + (sel[0] + 1) + (sel[1] + 1) + '}=' + LA.fmt(TY[ty].f(sel[0], sel[1]), 0).replace('−', '-')) : '—');
              if (clicked) ctx.award('a3-mxn');
              p.request();
            }
            upd();
          }

          /* ---------- 第二节：A 是 ℝⁿ → ℝᵐ 的变换；投影 ---------- */
          {
            const { text, fig } = L.split(body);
            U.paras(text, ['$m\\times n$ 矩阵乘一个 $n$ 维向量，规则和 $2\\times2$ 时一样，只是行、列多了：']);
            W.keybox(text, {
              title: '矩阵乘向量', tex: '(A\\cx{\\vec x})_i=\\sum_{j=1}^{n}a_{ij}\\cx{x_j}=a_{i1}\\cx{x_1}+\\cdots+a_{in}\\cx{x_n}',
              note: '$i=1,\\dots,m$。$A\\in\\mathbb R^{m\\times n}$ 把 $\\vec x\\in\\mathbb R^n$ 送到 $A\\vec x\\in\\mathbb R^m$，所以 $A$ 是一个变换 $\\mathbb R^n\\to\\mathbb R^m$：**列数 = 输入的维数，行数 = 输出的维数**。按列看，$A\\vec x=x_1\\vec a_1+\\cdots+x_n\\vec a_n$，仍是"各列按 $\\vec x$ 的分量配比相加"。',
            });
            W.steps(text, [
              '例：$A=\\begin{bmatrix}\\ci1&\\cj2&\\ck0\\\\\\ci{-1}&\\cj3&\\ck4\\end{bmatrix}\\in\\mathbb R^{2\\times3}$，$\\cx{\\vec x}=(\\cx2,\\cx1,\\cx{-1})\\in\\mathbb R^3$。求 $A\\vec x$。',
              '第 1 行：$(A\\vec x)_1=1\\cdot2+2\\cdot1+0\\cdot(-1)=4$。',
              '第 2 行：$(A\\vec x)_2=(-1)\\cdot2+3\\cdot1+4\\cdot(-1)=-3$。所以 $\\cb{A\\vec x=(4,\\,-3)}\\in\\mathbb R^2$：三维的输入，二维的输出。',
              '按列验算：$2\\begin{bmatrix}\\ci1\\\\\\ci{-1}\\end{bmatrix}+1\\begin{bmatrix}\\cj2\\\\\\cj3\\end{bmatrix}-1\\begin{bmatrix}\\ck0\\\\\\ck4\\end{bmatrix}=\\begin{bmatrix}4\\\\-3\\end{bmatrix}$ ✓',
            ]);
            U.paras(text, ['$2\\times3$ 矩阵把三维空间送到平面上——这正是把立体画到纸上、屏幕上。本书里三维的图，都是用这样一个矩阵画出来的（正交投影）：']);
            W.keybox(text, {
              title: '投影矩阵', tex: 'P=\\begin{bmatrix}\\ci{\\cos\\psi}&\\cj{-\\sin\\psi}&\\ck{0}\\\\\\ci{\\sin\\psi\\sin\\theta}&\\cj{\\cos\\psi\\sin\\theta}&\\ck{\\cos\\theta}\\end{bmatrix}',
              note: '$P\\in\\mathbb R^{2\\times3}$；$\\psi$ 是水平转角，$\\theta$ 是俯视角。三列是 $\\hat\\imath$、$\\hat\\jmath$、$\\hat k$ 在屏幕上的样子。',
            });
            U.paras(text, ['右图点立方体的任意一个顶点 $\\cx{\\vec x}$（坐标都是 0 或 1），$P\\vec x$ 就是对应的几列首尾相接；拖动画面换个角度。三列挤在一个平面里，必有一列能由另外两列凑出来——平面图丢掉了一部分信息，不能唯一地还原立体。']);
            W.quiz(text, {
              q: '$A$ 是 $3\\times5$ 矩阵。$A\\vec x$ 有意义时，$\\vec x$ 在哪里？$A\\vec x$ 又在哪里？',
              options: ['$\\vec x\\in\\mathbb R^5$，$A\\vec x\\in\\mathbb R^3$', '$\\vec x\\in\\mathbb R^3$，$A\\vec x\\in\\mathbb R^5$', '$\\vec x\\in\\mathbb R^5$，$A\\vec x\\in\\mathbb R^5$', '$\\vec x\\in\\mathbb R^{15}$，$A\\vec x\\in\\mathbb R$'], answer: 0, cols: 2,
              explain: '每一行有 5 个数，要和 $\\vec x$ 的 5 个分量一一相乘，所以 $\\vec x\\in\\mathbb R^5$；一共 3 行，乘出 3 个数，$A\\vec x\\in\\mathbb R^3$。',
            });

            const view = { yaw: -0.6, pitch: 0.42 };
            let vx = [1, 0, 1], drag = null, tw = null;
            const Pm = () => { const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch); return [[cy, -sy, 0], [sy * sp, cy * sp, cp]]; };
            const VERTS = []; for (let k = 0; k < 8; k++) VERTS.push([k & 1, (k >> 1) & 1, (k >> 2) & 1]);
            const EDGES = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const d = a ^ b; if (d === 1 || d === 2 || d === 4) EDGES.push([a, b]); }
            const CN = ['green', 'accent', 'blue'], CL = ['\\ci{\\vec p_1}', '\\cj{\\vec p_2}', '\\ck{\\vec p_3}'];
            const F = W.figure(fig, { title: '一个 2×3 矩阵：把立体画到平面上', legend: [['green', '第 1 列'], ['accent', '第 2 列'], ['blue', '第 3 列'], ['violet', '$P\\vec x$']] });
            const q = new Plot(F.body, {
              xmin: -2.1, xmax: 2.3, ymin: -1.6, ymax: 2.55, height: 340, equal: true, grid: false, axes: false, cursor: 'grab',
              draw(p) {
                const c = C(), P = Pm(), V = VERTS.map(v => LA.mv(P, v)), ce = LA.mv(P, [0.5, 0.5, 0.5]);
                p.camera(ce[0] - 1.3, ce[0] + 1.3, ce[1] - 1.12, ce[1] + 1.12);   // 立方体的影子总在半径 √3/2 的圆里：镜头跟着中心走
                for (let k = -4; k <= 4; k++) {
                  p.seg(k, -4, k, 5, { color: c.ink2, width: 1, alpha: 0.07, glow: false });
                  p.seg(-5, k, 5, k, { color: c.ink2, width: 1, alpha: 0.07, glow: false });
                }
                EDGES.forEach(([a, b]) => p.seg(V[a][0], V[a][1], V[b][0], V[b][1], { color: c.ink2, width: 1.3, alpha: 0.5, glow: false }));
                const cols = [0, 1, 2].map(j => [P[0][j], P[1][j]]);
                // x 的分解：x₁ 份第一列 + x₂ 份第二列 + x₃ 份第三列，首尾相接
                let cur = [0, 0];
                [0, 1, 2].forEach(j => { if (vx[j]) { const nx = [cur[0] + cols[j][0], cur[1] + cols[j][1]]; p.seg(cur[0], cur[1], nx[0], nx[1], { color: c[CN[j]], width: 2.3, dash: [6, 4], alpha: 0.95 }); cur = nx; } });
                cols.forEach((v, j) => {
                  p.vec(0, 0, v[0], v[1], { color: c[CN[j]], width: 3, head: 11 });
                  if (Math.hypot(v[0], v[1]) > 0.12) tipLabel(p, 'pc' + j, CL[j], v, { size: 15, off: 15 });
                });
                const sel = VERTS.findIndex(v => v[0] === vx[0] && v[1] === vx[1] && v[2] === vx[2]);
                V.forEach((w, k) => { if (k !== sel) p.dot(w[0], w[1], { color: c.ink2, r: 3.4 }); });
                const Px = V[sel];
                p.dot(Px[0], Px[1], { color: c.violet, r: 6 });
                ringPx(p, p.X(Px[0]), p.Y(Px[1]), 11, c.gold, 0.95, 1.8);
                if (Math.hypot(Px[0], Px[1]) > 0.15) tipLabel(p, 'px', '\\cb{P\\vec x}', Px, { off: 28, size: 15, bg: true });
                p.dot(0, 0, { color: c.ink, r: 3 });
              },
            });
            q.pointer({
              down: (x, y, e) => {
                const P = Pm(); let best = -1, bd = 16;
                VERTS.forEach((v, k) => { const w = LA.mv(P, v), d = Math.hypot(q.X(w[0]) - q.X(x), q.Y(w[1]) - q.Y(y)); if (d < bd) { bd = d; best = k; } });
                if (best >= 0) { vx = VERTS[best].slice(); drag = null; upd2(); } else drag = [e.clientX, e.clientY];
              },
              move: (x, y, pressed, e) => {
                if (!pressed || !drag) return;
                if (tw) { tw.stop(); tw = null; }
                view.yaw += (e.clientX - drag[0]) * 0.01;
                view.pitch = U.clamp(view.pitch + (e.clientY - drag[1]) * 0.008, -0.2, Math.PI / 2);
                drag = [e.clientX, e.clientY];
                upd2();
              },
              up: () => { drag = null; },
            });
            const eq = eqStrip(F);
            const VIEWS = { iso: [-0.6, 0.42], front: [0, 0], top: [0, Math.PI / 2] };
            const seg = W.seg([{ label: '斜着看', value: 'iso' }, { label: '正面', value: 'front' }, { label: '俯视', value: 'top' }], {
              value: 'iso',
              onChange: v => {
                if (tw) tw.stop();
                const y0 = view.yaw, p0 = view.pitch, [y1, p1] = VIEWS[v];
                tw = U.tween(700, k => { view.yaw = y0 + (y1 - y0) * k; view.pitch = p0 + (p1 - p0) * k; upd2(); }, () => { tw = null; });
              },
            });
            F.controls.append(seg);
            F.setCaption('"正面"时第二列变成 0：$\\hat\\jmath$ 正对着你，深度整个丢掉；"俯视"时丢掉的是高度。');
            const ro = W.readouts(fig);
            const rx = W.readout('$\\vec x\\in\\mathbb R^3$', { parent: ro, color: 'gold' });
            const rP = W.readout('$P\\vec x\\in\\mathbb R^2$', { parent: ro, color: 'violet' });
            function upd2() {
              const P = Pm(), Px = LA.mv(P, vx);
              rx.set('(' + vx.join(', ') + ')');
              rP.set(vstr(Px));
              eq.set(U.tex('P\\cx{\\vec x}=' + LA.texMat(P, { color: true, dec: 2 }) + LA.texVec(vx, '\\cx') + '=' + LA.texVec(Px, '\\cb', { dec: 2 })));
              q.request();
            }
            upd2();
          }
        },
      },

      /* ================= 12 讲解：转置（两节） ================= */
      {
        id: 'transpose', kind: 'lesson', title: '转置',
        render(body, ctx) {
          /* ---------- 第一节：定义与翻转 ---------- */
          {
            const { text, fig } = L.split(body);
            const A23 = [[1, 2, 0], [-1, 3, 4]];
            W.why(text, { text: '一张矩阵可以按行读，也可以按列读。很多公式要把这两种读法对调——例如把点积写成矩阵乘法 $\\vec x^{\\mathsf T}\\vec y$，第七章和卷三的最小二乘也离不开它。1858 年凯莱的《矩阵理论的研究报告》里，已经有了把矩阵"翻过来"的运算：**转置**。' });
            W.keybox(text, {
              title: '定义：转置', tex: 'A\\in\\mathbb R^{m\\times n}\\ \\Longrightarrow\\ A^{\\mathsf T}\\in\\mathbb R^{n\\times m},\\qquad (A^{\\mathsf T})_{ij}=a_{ji}',
              note: '$A$ 的第 $j$ 列变成 $A^{\\mathsf T}$ 的第 $j$ 行。方阵转置时，主对角线上的元素不动，其余元素关于主对角线对调。',
            });
            U.paras(text, ['例：$$' + LA.texMat(A23, { color: true }) + '^{\\mathsf T}=' + LA.texMat(LA.T(A23), { rowColor: ['\\ci', '\\cj', '\\ck'] }) + '$$颜色跟着元素走：$A$ 的三列（绿、朱、蓝）变成了 $A^{\\mathsf T}$ 的三行。']);
            W.keybox(text, {
              title: '转置的性质',
              tex: '\\begin{aligned}&(A^{\\mathsf T})^{\\mathsf T}=A, && (A+B)^{\\mathsf T}=A^{\\mathsf T}+B^{\\mathsf T},\\\\ &(kA)^{\\mathsf T}=kA^{\\mathsf T}, && (AB)^{\\mathsf T}=B^{\\mathsf T}A^{\\mathsf T}\\end{aligned}',
              note: '前三条由定义 $(A^{\\mathsf T})_{ij}=a_{ji}$ 逐个元素验证即可；最后一条**次序反过来**，下一节证明。',
            });
            U.paras(text, [
              '$A^{\\mathsf T}=A$ 的方阵叫**对称矩阵**（$a_{ij}=a_{ji}$）；$A^{\\mathsf T}=-A$ 的叫**反对称矩阵**（$a_{ij}=-a_{ji}$；取 $i=j$ 得 $a_{ii}=-a_{ii}$，对角线上全是 0）。',
              '转置在表格里天天发生：一张"学生 × 科目"的成绩表，转置就成了"科目 × 学生"——同一批数，换一种读法。城市之间的距离表则总是对称的：甲到乙和乙到甲一样远。',
              '右图按"转置"：每个元素从 $(i,j)$ 飞到 $(j,i)$，对角线上的不动。点一格可以改它的数——试着把一个矩阵改成对称的。',
            ]);
            W.quiz(text, {
              q: '$A$ 是 $3\\times5$ 矩阵。$(A^{\\mathsf T})_{42}$ 是 $A$ 的哪一个元素？',
              options: ['$a_{24}$', '$a_{42}$', '$a_{44}$', '$a_{22}$'], answer: 0, cols: 2,
              explain: '$A^{\\mathsf T}$ 是 $5\\times3$ 的，$(A^{\\mathsf T})_{42}=a_{24}$：$A$ 的第 2 行第 4 列。$a_{42}$ 根本不存在——$A$ 只有 3 行。',
            });

            const PRE = {
              a23: { label: '2×3', M: A23 },
              sym: { label: '对称', M: [[2, -1, 3], [-1, 0, 5], [3, 5, 4]] },
              skew: { label: '反对称', M: [[0, 2, -1], [-2, 0, 3], [1, -3, 0]] },
              grade: { label: '成绩表', M: [[86, 92, 78, 88], [75, 81, 95, 70], [90, 68, 84, 93]], rl: ['学生 1', '学生 2', '学生 3'], cl: ['语文', '数学', '英语', '物理'] },
            };
            let E = null, rl = null, cl = null, flipped = false, t = 0, anim = null, edit = null;
            function load(k) {
              const P = PRE[k];
              E = P.M.map(r => r.map((v, j) => ({ v, c: j })));
              rl = P.rl ? P.rl.map(s => ({ s, c: null })) : null; cl = P.cl ? P.cl.map((s, j) => ({ s, c: j })) : null;
              flipped = false; t = 0;
            }
            load('a23');
            const lay = p => {
              const N = Math.max(E.length, E[0].length), lab = !!rl;
              const padL = lab ? 76 : 34, padR = 34, padT = lab ? 40 : 30, padB = 46;
              const cs = Math.min(lab ? 66 : 74, (p.W - padL - padR) / N, (p.H - padT - padB) / N);
              return { cs, N, lab, x0: padL + (p.W - padL - padR - cs * N) / 2, y0: padT + (p.H - padT - padB - cs * N) / 2 };
            };
            const F = W.figure(fig, { title: '沿主对角线翻过来', legend: [['green', '原来的第 1 列'], ['accent', '第 2 列'], ['blue', '第 3 列'], ['ink2', '第 4 列']] });
            const p = new Plot(F.body, {
              xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false, cursor: 'pointer',
              draw(p) {
                const c = C(), m = E.length, n = E[0].length, { cs, N, lab, x0, y0 } = lay(p), e = U.sine(t), fly = Math.sin(Math.PI * e);
                // 主对角线：翻转时发亮
                p.px(g => {
                  g.setLineDash([5, 6]); g.strokeStyle = fly > 0.02 ? c.violet : c.ink2; g.globalAlpha = (0.28 + 0.55 * fly) * p.ga; g.lineWidth = 1.3 + fly;
                  g.beginPath(); g.moveTo(x0 - 12, y0 - 12); g.lineTo(x0 + cs * N + 12, y0 + cs * N + 12); g.stroke();
                });
                // 括号：形状从 m×n 渐变到 n×m
                const bw = cs * (n + (m - n) * e), bh = cs * (m + (n - m) * e);
                bracketsPx(p, x0 - 8, y0 - 6, bw + 16, bh + 12);
                // 行名、列名（成绩表）：行名飞到上面，列名飞到左边
                if (lab) {
                  const lx = x0 - 40, ty = y0 - 18;
                  const lc = o => (o.c == null ? c.ink2 : c[COLC(o.c)]);
                  rl.forEach((o, i) => { const a = [lx, y0 + (i + 0.5) * cs], b = [x0 + (i + 0.5) * cs, ty]; p.labelPx(o.s, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, { align: 'center', size: 12, color: lc(o) }); });
                  cl.forEach((o, j) => { const a = [x0 + (j + 0.5) * cs, ty], b = [lx, y0 + (j + 0.5) * cs]; p.labelPx(o.s, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, { align: 'center', size: 12, color: lc(o) }); });
                }
                // 元素：从 (i, j) 飞到 (j, i)；途中沿垂直于对角线的方向压扁，像一张透明纸翻过去
                const fs = U.clamp(cs * (lab ? 0.3 : 0.36), 13, 25), sq = Math.max(0.14, Math.abs(Math.cos(Math.PI * e)));
                E.forEach((row, i) => row.forEach((o, j) => {
                  if (edit && edit[0] === i && edit[1] === j) return;
                  const ax = x0 + (j + 0.5) * cs, ay = y0 + (i + 0.5) * cs, bx = x0 + (i + 0.5) * cs, by = y0 + (j + 0.5) * cs;
                  const px = ax + (bx - ax) * e, py = ay + (by - ay) * e, col = c[COLC(o.c)];
                  if (i === j && fly > 0.02) ringPx(p, px, py, cs * 0.34, c.violet, 0.5 * fly, 1.4);
                  p.px(g => {
                    g.translate(px, py);
                    if (i !== j && t > 0) { g.rotate(Math.PI / 4); g.scale(1, sq); g.rotate(-Math.PI / 4); }
                    g.font = '500 ' + fs + 'px ' + Plot.FONTS.NUM; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.globalAlpha = p.ga;
                    g.fillText(LA.fmt(o.v, 2), 0, 1);
                  });
                }));
                const nm = flipped ? 'A^{\\mathsf T}' : 'A', nm2 = flipped ? 'A' : 'A^{\\mathsf T}';
                p.texPx('nm0', nm + '\\in\\mathbb R^{' + m + '\\times' + n + '}', 14, p.H - 12, { ax: 0, ay: 1, size: 17, bg: true, alpha: 1 - e });
                p.texPx('nm1', nm2 + '\\in\\mathbb R^{' + n + '\\times' + m + '}', 14, p.H - 12, { ax: 0, ay: 1, size: 17, bg: true, alpha: e });
              },
            });
            // 改一格：在格子上放一个输入框
            const inp = el('input', { class: 'z3-cellin', type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', 'aria-label': '改这一格的数' });
            inp.style.display = 'none';
            p.wrap.appendChild(inp);
            function openEdit(i, j) {
              const Lr = lay(p);
              edit = [i, j];
              inp.value = LA.fmt(E[i][j].v, 2).replace('−', '-');
              inp.style.left = (Lr.x0 + (j + 0.5) * Lr.cs) + 'px';
              inp.style.top = (Lr.y0 + (i + 0.5) * Lr.cs) + 'px';
              inp.style.width = Math.max(46, Lr.cs - 8) + 'px';
              inp.style.display = '';
              inp.focus(); inp.select();
              p.request();
            }
            function closeEdit(save) {
              if (!edit) return;
              const v = U.parseNum(inp.value);
              if (save && isFinite(v)) E[edit[0]][edit[1]].v = Math.round(v * 100) / 100;
              edit = null; inp.style.display = 'none';
              upd();
            }
            inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') closeEdit(true); else if (e.key === 'Escape') closeEdit(false); });
            inp.addEventListener('blur', () => closeEdit(true));
            p.pointer({
              down: (x, y) => {
                if (anim) return;
                const Lr = lay(p), px = p.X(x), py = p.Y(y);
                const j = Math.floor((px - Lr.x0) / Lr.cs), i = Math.floor((py - Lr.y0) / Lr.cs);
                if (i >= 0 && i < E.length && j >= 0 && j < E[0].length) openEdit(i, j);
              },
            });
            function flip() {
              if (anim) return;
              closeEdit(true);
              anim = U.tween(1400, k => { t = k; p.request(); }, () => {
                E = LA.T(E);
                if (rl) { const tmp = rl; rl = cl; cl = tmp; }
                flipped = !flipped; t = 0; anim = null; upd();
              }, k => k);
            }
            const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: 'a23', onChange: v => { if (anim) { anim.stop(); anim = null; } closeEdit(false); load(v); upd(); } });
            F.controls.append(seg, W.btn('转置', flip, { small: true, icon: 'refresh' }));
            F.setCaption('每个元素沿垂直于对角线的方向飞到对面，像把一张透明纸沿对角线翻过来。再按一次就翻回原样：$(A^{\\mathsf T})^{\\mathsf T}=A$。');
            const ro = W.readouts(fig);
            const rs = W.readout('现在显示', { parent: ro });
            const rq = W.readout('$A^{\\mathsf T}$ 与 $A$', { parent: ro, color: 'violet' });
            function upd() {
              const m = E.length, n = E[0].length, M = E.map(r => r.map(o => o.v));
              rs.set((flipped ? 'Aᵀ' : 'A') + '，' + m + ' × ' + n);
              if (m !== n) rq.set('形状不同（' + m + '×' + n + ' 与 ' + n + '×' + m + '）');
              else {
                const symm = M.every((r, i) => r.every((v, j) => Math.abs(v - M[j][i]) < 1e-9));
                const skew = M.every((r, i) => r.every((v, j) => Math.abs(v + M[j][i]) < 1e-9));
                rq.set(symm && skew ? '既对称又反对称（零矩阵）' : symm ? '相等：对称矩阵' : skew ? '互为相反数：反对称' : '不相等');
              }
              p.request();
            }
            upd();
          }

          /* ---------- 第二节：(AB)ᵀ = BᵀAᵀ ---------- */
          {
            const { text, fig } = L.split(body);
            U.paras(text, ['转置遇上乘法，次序要反过来：']);
            W.keybox(text, {
              title: '定理', tex: 'A\\in\\mathbb R^{m\\times n},\\ B\\in\\mathbb R^{n\\times p}\\ \\Longrightarrow\\ (AB)^{\\mathsf T}=B^{\\mathsf T}A^{\\mathsf T}',
              note: '一般 $(AB)^{\\mathsf T}\\ne A^{\\mathsf T}B^{\\mathsf T}$——后者往往连形状都对不上。',
            });
            W.steps(text, [
              '**证明。形状**：$AB$ 是 $m\\times p$，$(AB)^{\\mathsf T}$ 是 $p\\times m$；$B^{\\mathsf T}$ 是 $p\\times n$、$A^{\\mathsf T}$ 是 $n\\times m$，$B^{\\mathsf T}A^{\\mathsf T}$ 也是 $p\\times m$。而 $A^{\\mathsf T}B^{\\mathsf T}$ 是"$n\\times m$ 乘 $p\\times n$"，只有 $m=p$ 时才能乘。',
              '**逐个元素**：由转置的定义和行乘列，$$\\big((AB)^{\\mathsf T}\\big)_{ij}=(AB)_{ji}=\\sum_{k=1}^{n}a_{jk}\\,b_{ki}.$$',
              '每一项交换两个因子：$a_{jk}b_{ki}=(B^{\\mathsf T})_{ik}(A^{\\mathsf T})_{kj}$，所以上式 $=\\sum_k(B^{\\mathsf T})_{ik}(A^{\\mathsf T})_{kj}=(B^{\\mathsf T}A^{\\mathsf T})_{ij}$。两边形状相同、每个元素都相等，所以 $(AB)^{\\mathsf T}=B^{\\mathsf T}A^{\\mathsf T}$。',
            ]);
            W.qed(text);
            const A0 = [[1, 2, 0], [-1, 3, 4]], B0 = [[2, 1], [0, -1], [1, 3]];
            const tx = M => LA.texMat(M);
            U.paras(text, [
              '例：$A=' + tx(A0) + '$，$B=' + tx(B0) + '$，$AB=' + tx(LA.mul(A0, B0)) + '$，所以 $(AB)^{\\mathsf T}=' + tx(LA.T(LA.mul(A0, B0))) + '$，而$$B^{\\mathsf T}A^{\\mathsf T}=' + tx(LA.T(B0)) + tx(LA.T(A0)) + '=' + tx(LA.mul(LA.T(B0), LA.T(A0))) + '.$$而 $A^{\\mathsf T}B^{\\mathsf T}$ 是 $3\\times3$ 的，和 $(AB)^{\\mathsf T}$ 形状都不一样。',
            ]);
            W.keybox(text, {
              title: '点积是矩阵乘法', tex: '\\vec x\\cdot\\vec y=x_1y_1+\\cdots+x_ny_n=\\vec x^{\\mathsf T}\\vec y',
              note: '把 $\\vec x$ 看成 $n\\times1$ 矩阵，$\\vec x^{\\mathsf T}$ 就是 $1\\times n$ 的，乘出来是 $1\\times1$——一个数。由定理，$(A\\vec x)\\cdot\\vec y=\\vec x^{\\mathsf T}A^{\\mathsf T}\\vec y=\\vec x\\cdot(A^{\\mathsf T}\\vec y)$：转置把 $A$ 从点积的一边挪到了另一边。',
            });
            U.paras(text, ['右图点 $B^{\\mathsf T}A^{\\mathsf T}$ 或 $(AB)^{\\mathsf T}$ 里的任意一格，看证明里的那串等式落在具体的数上；也可以换一组数、换成两个方阵。']);

            const SH = { rect: { label: '2×3 与 3×2', a: [2, 3], b: [3, 2] }, sq: { label: '两个 2×2', a: [2, 2], b: [2, 2] } };
            let shape = 'rect', A = A0.map(r => r.slice()), B = B0.map(r => r.slice()), sel = [0, 1], seen = false;
            const F = W.figure(fig, { title: '验证 $(AB)^{\\mathsf T}=B^{\\mathsf T}A^{\\mathsf T}$', legend: [['gold', '相乘的一行、一列'], ['violet', '选中的元素']] });
            const box = el('div', { class: 'z3-vf' });
            F.body.appendChild(box);
            function grid(M, o = {}) {
              const g = el('div', { class: 'z3-g' });
              g.style.gridTemplateColumns = 'repeat(' + M[0].length + ', auto)';
              M.forEach((row, i) => row.forEach((v, j) => {
                const d = el('div', { class: 'z3-c' + (o.pick ? ' pick' : ''), text: LA.fmt(v, 0) });
                if (o.cls) { const k = o.cls(i, j); if (k) d.classList.add(k); }
                if (o.pick) d.addEventListener('click', () => { sel = [i, j]; seen = true; upd(); });
                g.appendChild(d);
              }));
              return el('div', { class: 'z3-vm' }, el('div', { class: 'z3-vn', html: U.tex(o.name) }), g);
            }
            const op = s => el('span', { class: 'z3-op', text: s });
            const sum = el('div', { class: 'z3-vsum' });
            function upd() {
              const AB = LA.mul(A, B), ABt = LA.T(AB), At = LA.T(A), Bt = LA.T(B), BtAt = LA.mul(Bt, At);
              const [i, j] = sel;
              const AtBt = At[0].length === Bt.length ? LA.mul(At, Bt) : null;
              box.innerHTML = '';
              box.append(
                el('div', { class: 'z3-vrow' },
                  grid(Bt, { name: 'B^{\\mathsf T}', cls: (r) => (r === i ? 'hl' : '') }), op('×'),
                  grid(At, { name: 'A^{\\mathsf T}', cls: (r, c2) => (c2 === j ? 'hl' : '') }), op('='),
                  grid(BtAt, { name: 'B^{\\mathsf T}A^{\\mathsf T}', pick: true, cls: (r, c2) => (r === i && c2 === j ? 'on' : '') })),
                el('div', { class: 'z3-vrow' },
                  grid(ABt, { name: '(AB)^{\\mathsf T}', pick: true, cls: (r, c2) => (r === i && c2 === j ? 'on' : '') }),
                  el('span', { class: 'z3-ok', style: 'color: var(--green)', html: '= ' + U.tex('B^{\\mathsf T}A^{\\mathsf T}') + ' ✓' }),
                  el('span', { class: 'z3-op', text: '　' }),
                  AtBt ? grid(AtBt, { name: 'A^{\\mathsf T}B^{\\mathsf T}' }) : el('div', { class: 'z3-vm' }, el('div', { class: 'z3-vn', html: U.tex('A^{\\mathsf T}B^{\\mathsf T}') }), el('div', { class: 'z3-ok', style: 'color: var(--accent); padding: 8px 0', text: '不能相乘' }))),
                sum);
              const n = A[0].length, terms = [];
              for (let k = 0; k < n; k++) terms.push(LA.fmt(Bt[i][k], 0).replace('−', '-').replace(/^(-.*)$/, '($1)') + '\\cdot' + LA.fmt(At[k][j], 0).replace('−', '-').replace(/^(-.*)$/, '($1)'));
              sum.innerHTML = U.tex('(B^{\\mathsf T}A^{\\mathsf T})_{' + (i + 1) + (j + 1) + '}=' + terms.join('+') + '=\\cb{' + LA.fmt(BtAt[i][j], 0).replace('−', '-') + '}=(AB)_{' + (j + 1) + (i + 1) + '}=\\big((AB)^{\\mathsf T}\\big)_{' + (i + 1) + (j + 1) + '}');
              r1.set('✓ 每个元素都相等');
              if (!AtBt) r2.set('不能相乘');
              else if (AtBt.length !== ABt.length || AtBt[0].length !== ABt[0].length) r2.set('形状不同：' + AtBt.length + '×' + AtBt[0].length + ' 与 ' + ABt.length + '×' + ABt[0].length);
              else {
                const same = AtBt.every((row, a) => row.every((v, b) => Math.abs(v - ABt[a][b]) < 1e-9));
                r2.set(same ? '这一组恰好相等（少见）' : '不相等');
              }
              if (seen) ctx.award('a3-T');
            }
            const rnd = (r, c2) => Array.from({ length: r }, () => Array.from({ length: c2 }, () => U.randint(-2, 3)));
            const seg = W.seg(Object.keys(SH).map(k => ({ label: SH[k].label, value: k })), { value: shape, onChange: v => { shape = v; reroll(); } });
            function reroll() {
              const S = SH[shape];
              do { A = rnd(...S.a); B = rnd(...S.b); } while (LA.mul(A, B).flat().some(v => Math.abs(v) > 19) || A.flat().every(v => v === 0) || B.flat().every(v => v === 0));
              sel = [0, Math.min(1, A.length - 1)]; seen = true; upd();
            }
            F.controls.append(seg, W.btn('换一组数', reroll, { small: true, icon: 'refresh' }));
            F.setCaption('$B^{\\mathsf T}$ 的第 $i$ 行就是 $B$ 的第 $i$ 列，$A^{\\mathsf T}$ 的第 $j$ 列就是 $A$ 的第 $j$ 行：算的正是 $(AB)_{ji}$。');
            const ro = W.readouts(fig);
            const r1 = W.readout('$(AB)^{\\mathsf T}$ 与 $B^{\\mathsf T}A^{\\mathsf T}$', { parent: ro, color: 'green' });
            const r2 = W.readout('$(AB)^{\\mathsf T}$ 与 $A^{\\mathsf T}B^{\\mathsf T}$', { parent: ro, color: 'accent' });
            upd();
          }
        },
      },

      /* ================= 13 讲解：方程组是一个变换 ================= */
      {
        id: 'system', kind: 'lesson', title: '方程组是一个变换',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一章问过：右边那一列，能不能由左边几列凑出来？现在矩阵有了新的身份——它是一个**变换**。同一个方程组，换一副眼光，会变成什么问题？' });
          U.paras(text, [
            '看这个方程组：$$\\begin{cases}2\\cx{x_1}-\\cx{x_2}=\\cb{3}\\\\\\cx{x_1}+\\cx{x_2}=\\cb{3}\\end{cases}$$',
            '左边两行，正好是一个矩阵乘向量（按行算）：$$\\begin{bmatrix}\\ci{2}&\\cj{-1}\\\\\\ci{1}&\\cj{1}\\end{bmatrix}\\begin{bmatrix}\\cx{x_1}\\\\\\cx{x_2}\\end{bmatrix}=\\begin{bmatrix}\\cb{3}\\\\\\cb{3}\\end{bmatrix}$$',
            '矩阵 $A$ 把整张平面变形（右图的蓝色网格）。方程组问的是：**哪一个 $\\cx{\\vec x}$，被 $A$ 送到了 $\\cb{\\vec b}$？**',
            '拖动金色的 $\\cx{\\vec x}$，让紫色的 $\\cb{A\\vec x}$ 落进紫色圆圈。窍门：数一数 $\\cb{\\vec b}$ 在蓝色网格上的"格子坐标"。',
          ]);
          W.quiz(text, {
            q: '上一章的鸡兔同笼：35 个头、94 只脚。写成 $A\\cx{\\vec x}=\\cb{\\vec b}$，$\\cx{\\vec x}=(\\text{鸡},\\text{兔})$，$\\cb{\\vec b}=(35,94)$，$A$ 是？',
            options: ['$\\begin{bmatrix}1&1\\\\2&4\\end{bmatrix}$', '$\\begin{bmatrix}1&2\\\\1&4\\end{bmatrix}$', '$\\begin{bmatrix}2&4\\\\1&1\\end{bmatrix}$', '$\\begin{bmatrix}1&1\\\\4&2\\end{bmatrix}$'],
            answer: 0, cols: 2,
            explain: '一只鸡贡献（1 个头, 2 只脚），是第一列；一只兔贡献（1, 4），是第二列。$A$ 把 $(23,12)$ 送到 $(35,94)$：$23$ 份第一列加 $12$ 份第二列。',
          });

          const A = [[2, -1], [1, 1]];
          const TARGETS = [[2, 1], [1, 2], [1, -1], [0, 2], [1.5, 0.5], [0.5, 1.5], [2, 0], [1, 1]];
          let ti = 0, b = mv2(A, TARGETS[0]), x = [-0.5, -1], hit = false, told = false, pulse = 0;
          const F = W.figure(fig, { title: '哪个 x 被送到 b？', legend: [['gold', '$\\vec x$'], ['violet', '$A\\vec x$ 与目标 $\\vec b$'], ['blue', '$A$ 变形后的网格']] });
          const p = new Plot(F.body, plane({
            xmin: -3.2, xmax: 5.0, ymin: -2.4, ymax: 4.2, height: 420,
            draw(p) {
              const c = C(), Ax = mv2(A, x), d = Math.hypot(Ax[0] - b[0], Ax[1] - b[1]);
              warpGrid(p, A, { alpha: 0.85 });
              LA.unitSquare(p, A, { fillAlpha: 0.14 });
              basisArrows(p, A, { width: 2.4, alpha: 0.8 });
              // 目标 b
              const R = 0.22 + 0.04 * Math.sin(pulse * 4);
              p.circle(b[0], b[1], hit ? 0.2 : R, { fill: Theme.a('violet', hit ? 0.35 : 0.12), color: c.violet, width: 2 });
              p.tex('lb', '\\cb{\\vec b}', b[0], b[1], { dx: 18, dy: -16, size: 16 });
              // x 的分解（沿 A 的两列）
              const P1 = [x[0] * A[0][0], x[0] * A[1][0]];
              p.seg(0, 0, P1[0], P1[1], { color: c.green, width: 1.8, dash: [6, 5], alpha: 0.85 });
              p.seg(P1[0], P1[1], Ax[0], Ax[1], { color: c.accent, width: 1.8, dash: [6, 5], alpha: 0.85 });
              LA.arrow(p, x, { color: c.gold, width: 2.8 });
              p.vec(0, 0, Ax[0], Ax[1], { color: c.violet, width: 3, head: 12 });
              p.dot(Ax[0], Ax[1], { color: c.violet, r: 4.5 });
              tipLabel(p, 'lx', '\\cx{\\vec x}', x, { off: 22 });
              if (d > 0.35) tipLabel(p, 'lAx', '\\cb{A\\vec x}', Ax, { off: 26 });
              p.texPx('M', 'A=' + texM(A), p.W - 14, 14, { ax: 1, ay: 0, size: 16, bg: true });
            },
          }));
          p.handle({ get: () => x, set: (px, py) => { x = [U.clamp(snap(px, 0.05, 0.1), -3, 4.6), U.clamp(snap(py, 0.05, 0.1), -2.2, 4)]; upd(); }, color: 'gold' });
          F.controls.append(W.btn('换一个 b', () => {
            ti = (ti + 1) % TARGETS.length; b = mv2(A, TARGETS[ti]); hit = false; upd();
          }, { small: true, icon: 'refresh' }));
          F.setCaption('暗淡的方格是原来的平面，金色的 $\\vec x$ 按它读坐标；蓝色网格是变形后的平面，$\\vec b$ 在它上面的格子坐标，就是答案。');
          const ro = W.readouts(fig);
          const rx = W.readout('$\\vec x$', { parent: ro, color: 'gold' });
          const rA = W.readout('$A\\vec x$', { parent: ro, color: 'violet' });
          const rb = W.readout('$\\vec b$', { parent: ro, color: 'violet' });
          const rd = W.readout('还差多远', { parent: ro });
          U.loop(dt => { if (!hit) { pulse += dt; p.request(); } });
          function upd() {
            const Ax = mv2(A, x), d = Math.hypot(Ax[0] - b[0], Ax[1] - b[1]);
            if (d < 0.08) { x = TARGETS[ti].slice(); hit = true; }
            rx.set(vstr(x)); rA.set(vstr(mv2(A, x))); rb.set(vstr(b)); rd.set(hit ? '命中 ✓' : f2(d));
            p.request();
            if (hit) { ctx.award('a3-sys'); if (!told) { told = true; reveal(); } }
          }
          function reveal() {
            const tmp = el('div');
            W.keybox(tmp, { title: '方程组是一个变换', tex: 'A\\cx{\\vec x}=\\cb{\\vec b}', note: '找出被 $A$ 送到 $\\vec b$ 的那个 $\\vec x$。$\\vec b$ 在变形网格上的格子坐标就是解：沿新 $\\hat\\imath$ 走几格、沿新 $\\hat\\jmath$ 走几格。' });
            U.paras(tmp, ['点"换一个 $\\vec b$"再找几次。每次都只有一个 $\\vec x$ 能到达——因为这个 $A$ 没有把平面压扁。']);
            const LG = LA.GPS.linear();
            W.callout(tmp, { kind: 'world', title: '终极问题', text: [
              '手机定位的最后一步，也是解 $A\\vec x=\\vec b$——只不过有四个未知数：你的三个坐标 $x,y,z$，和手机时钟误差折算成的距离 $b$。',
              '终章用 5 颗卫星的数据（示意，单位千公里）列出的方程组长这样：',
              '$$' + LA.texMat(LG.A, { dec: 1, color: ['\\ci', '\\cj', '\\ck', null] }) + '\\begin{bmatrix}\\cx{x}\\\\\\cx{y}\\\\\\cx{z}\\\\\\cx{b}\\end{bmatrix}=' + LA.texVec(LG.y, '\\cb', { dec: 1 }) + '$$',
              '四维的网格画不出来，道理却完全一样：找出被送到 $\\vec b$ 的那个 $\\vec x$。第六章用高斯消元把它解出来。',
            ] });
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          upd();
        },
      },

      /* ================= 14 挑战：看图写矩阵 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '看图写矩阵', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：看图写矩阵、看矩阵选图、找出 $A\\vec x$ 的位置、一道转置，最后一道概念题。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'write', M: [[1, -1], [1, 2]], title: '看图写矩阵', view: [-3.4, 3.4, -2.6, 3.0],
              q: '右图的网格经过了一个线性变换。写出它的矩阵。', hint: '看绿色、朱色箭头尖各落在哪个格点：那就是第一列、第二列。',
              sol: '$\\hat\\imath$ 落在 $(1,1)$，$\\hat\\jmath$ 落在 $(-1,2)$，所以 $A=\\begin{bmatrix}\\ci1&\\cj{-1}\\\\\\ci1&\\cj2\\end{bmatrix}$。' },
            { kind: 'pick', M: [[1, 1], [0, -1]], title: '看矩阵选图', answer: 1,
              panels: [{ M: [[1, 0], [1, -1]] }, { M: [[1, 1], [0, -1]] }, { M: [[-1, 1], [0, 1]] }, { M: [[1, -1], [0, 1]] }],
              q: '矩阵 $\\begin{bmatrix}\\ci{1}&\\cj{1}\\\\\\ci{0}&\\cj{-1}\\end{bmatrix}$ 是右图的哪一个？',
              sol: '第一列 $(1,0)$：$\\hat\\imath$ 不动；第二列 $(1,-1)$：$\\hat\\jmath$ 翻到右下方——是 B。A 是把行和列弄反了的样子。' },
            { kind: 'drag', M: [[2, 1], [-1, 1]], x: [-1, 2], title: '找出 Ax', view: [-3.6, 3.8, -2.6, 3.8],
              q: '$A=\\begin{bmatrix}\\ci{2}&\\cj{1}\\\\\\ci{-1}&\\cj{1}\\end{bmatrix}$ 把金色的 $\\cx{\\vec x}=(-1,2)$ 送到哪里？把紫点拖到 $\\cb{A\\vec x}$ 的位置，再点"确认"。',
              hint: '在蓝色网格上走：$-1$ 份绿色，再加 $2$ 份朱色。',
              sol: '$-1\\cdot(2,-1)+2\\cdot(1,1)=(0,3)$。' },
            { kind: 'write', M: [[0, -1], [1, 0]], title: '看图写矩阵', view: [-3.4, 3.4, -2.6, 3.0], F: true,
              q: '这个变换把字母 F 转了过去。写出它的矩阵。', hint: '$\\hat\\imath$ 转到了哪里？$\\hat\\jmath$ 呢？',
              sol: '逆时针转 $90^\\circ$：$\\hat\\imath\\to(0,1)$，$\\hat\\jmath\\to(-1,0)$，$A=\\begin{bmatrix}\\ci0&\\cj{-1}\\\\\\ci1&\\cj0\\end{bmatrix}$。' },
            { kind: 'num', title: '转置', A: [[3, -1, 5], [0, 2, -4]], ans: -4, hl: [2, 1],
              q: '$A=\\begin{bmatrix}\\ci3&\\cj{-1}&\\ck5\\\\\\ci0&\\cj2&\\ck{-4}\\end{bmatrix}$。$(A^{\\mathsf T})_{32}=$',
              hint: '$(A^{\\mathsf T})_{ij}=a_{ji}$：到 $A$ 的第 2 行第 3 列去找。',
              sol: '$(A^{\\mathsf T})_{32}=a_{23}=-4$。$A^{\\mathsf T}$ 的第 3 行就是 $A$ 的第 3 列 $(5,\\,-4)$。' },
            { kind: 'mc', title: '概念题',
              panels: [{ M: LA.rot2(Math.PI / 4) }, { M: [[2, 0], [0, 1]] }, { F: v => [v[0], v[1] + 1] }, { M: [[0, 0], [0, 1]] }],
              q: '右图四个变换里，哪一个**不能**用一个 $2\\times2$ 矩阵表示？',
              options: ['A：转 $45^\\circ$', 'B：横向拉长 2 倍', 'C：整体上移 1 格', 'D：投影到竖轴上'], answer: 2,
              sol: '平移把原点搬走了，而矩阵总把原点送回原点：$A\\cdot(0,0)=(0,0)$。' },
          ];
          let qi = 0, score = 0, revealed = false, y = [3, -2];
          const F = W.figure(fig, { title: '', legend: [['green', '$\\hat\\imath$'], ['accent', '$\\hat\\jmath$'], ['blue', '变形后的网格']] });
          const head = F.head.querySelector('.fig-title');
          /** 像素坐标里的一块小图：变形后的网格、单位正方形、î ĵ 与字母 F */
          function panel(p, rect, T, letter) {
            const c = C(), g = p.ctx, [x0, y0, w, h] = rect, u = Math.min(w, h) / 6.2, cx = x0 + w / 2, cy = y0 + h / 2 + u * 0.35;
            const map = T.M ? (v => mv2(T.M, v)) : T.F;
            const P = v => { const q = map(v); return [cx + q[0] * u, cy - q[1] * u]; };
            g.save();
            p._rr(x0, y0, w, h, 10); g.fillStyle = Theme.a('panel2', 0.9); g.globalAlpha = 1; g.fill();
            g.clip();
            g.beginPath();
            for (let kk = -6; kk <= 6; kk++) { g.moveTo(cx + kk * u, y0); g.lineTo(cx + kk * u, y0 + h); g.moveTo(x0, cy - kk * u); g.lineTo(x0 + w, cy - kk * u); }
            g.strokeStyle = c.grid; g.lineWidth = 1; g.stroke();
            const ln = (fx, n) => { for (let i = 0; i <= n; i++) { const q = P(fx(-6 + 12 * i / n)); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } };
            const n = T.M ? 1 : 24;
            g.beginPath(); for (let kk = -6; kk <= 6; kk++) if (kk) { ln(s => [kk, s], n); ln(s => [s, kk], n); }
            g.strokeStyle = c.blue; g.globalAlpha = 0.55; g.lineWidth = 1; g.stroke();
            g.beginPath(); ln(s => [0, s], n); ln(s => [s, 0], n); g.strokeStyle = c.ink; g.globalAlpha = 0.75; g.lineWidth = 1.5; g.stroke();
            const sq = [[0, 0], [1, 0], [1, 1], [0, 1]].map(P);
            g.beginPath(); sq.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath();
            const dd = T.M ? det2(T.M) : 1;
            g.fillStyle = Theme.a(dd >= 0 ? 'blue' : 'accent', 0.25); g.globalAlpha = 1; g.fill();
            const fp = FSHAPE.map(P);
            g.beginPath(); fp.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath();
            g.fillStyle = Theme.a('ink', 0.22); g.fill(); g.strokeStyle = Theme.a('ink', 0.7); g.lineWidth = 1.1; g.stroke();
            g.restore();
            const o = P([0, 0]);
            [[P([1, 0]), c.green], [P([0, 1]), c.accent]].forEach(([q, colr]) => {
              if (Math.hypot(q[0] - o[0], q[1] - o[1]) > 3) p.seg(p.ix(o[0]), p.iy(o[1]), p.ix(q[0]), p.iy(q[1]), { color: colr, width: 2.4, arrow: true, head: 8 });
            });
            p.labelPx(letter, x0 + 12, y0 + 15, { size: 15, weight: '700', color: c.ink, bg: true });
          }
          const p = new Plot(F.body, plane({
            xmin: QS[0].view[0], xmax: QS[0].view[1], ymin: QS[0].view[2], ymax: QS[0].view[3], height: 430,
            draw(p) {
              const c = C(), q = QS[qi];
              if (q.kind === 'num') {
                p.ctx.fillStyle = c.panel; p.ctx.fillRect(0, 0, p.W, p.H);
                p.texPx('nA', 'A=' + LA.texMat(q.A, { color: true }), p.W / 2, p.H * (revealed ? 0.3 : 0.5), { size: 26 });
                if (revealed) p.texPx('nAT', 'A^{\\mathsf T}=' + LA.texMat(LA.T(q.A), { rowColor: ['\\ci', '\\cj', '\\ck'], hl: q.hl }), p.W / 2, p.H * 0.7, { size: 26 });
                return;
              }
              if (q.kind === 'pick' || q.kind === 'mc') {
                p.ctx.fillStyle = c.panel; p.ctx.fillRect(0, 0, p.W, p.H);
                const gap = 10, w = (p.W - 3 * gap) / 2, h = (p.H - 3 * gap) / 2;
                q.panels.forEach((T, i) => panel(p, [gap + (i % 2) * (w + gap), gap + Math.floor(i / 2) * (h + gap), w, h], T, 'ABCD'[i]));
                if (revealed) {
                  const i = q.answer, rx = gap + (i % 2) * (w + gap), ry = gap + Math.floor(i / 2) * (h + gap);
                  p.px(g => { g.strokeStyle = c.green; g.lineWidth = 2.4; p._rr(rx, ry, w, h, 10); g.stroke(); });
                }
                return;
              }
              warpGrid(p, q.M);
              LA.unitSquare(p, q.M, { fillAlpha: 0.2 });
              if (q.F) { drawF(p, I2(), { fill: 0.06, alpha: 0.35 }); drawF(p, q.M); }
              basisArrows(p, q.M);
              if (q.kind === 'drag') {
                LA.arrow(p, q.x, { color: c.gold, width: 2.8 });
                tipLabel(p, 'qx', '\\cx{\\vec x}', q.x, { off: 20 });
                p.vec(0, 0, y[0], y[1], { color: c.violet, width: 2.6, head: 11, alpha: 0.9 });
                if (revealed) tipLabel(p, 'qAx', '\\cb{A\\vec x}', y, { off: 24 });
              }
              if (revealed && q.kind === 'write') p.texPx('qM', 'A=' + texM(q.M), p.W - 14, 14, { ax: 1, ay: 0, size: 17, bg: true });
            },
          }));
          p.handle({ get: () => y, set: (px, py) => { y = [U.clamp(Math.round(px), -3, 3), U.clamp(Math.round(py), -2, 3)]; p.request(); }, color: 'violet', hidden: () => QS[qi].kind !== 'drag' || revealed });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function sync() { info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function load(i) {
            qi = i; revealed = false; y = [3, -2];
            const q = QS[i];
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题　' + U.esc(q.title);
            if (q.view) p.setView(...q.view);
            nextBtn.style.display = 'none';
            sync();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'z3-quiz' + (q.kind === 'pick' ? ' z3-q4' : '') });
            const lab = '**' + (i + 1) + '.**　' + q.q;
            if (q.kind === 'write') {
              L.p(box, lab);
              matInput(box, { label: '$A=$', answer: q.M, hint: q.hint, onResult: (ok, tries, solved) => { if (solved) finish(i, ok && tries === 1); } });
            } else if (q.kind === 'pick') {
              W.quiz(box, { q: lab, options: ['左上', '右上', '左下', '右下'], answer: q.answer, onResult: ok => finish(i, ok) });
            } else if (q.kind === 'mc') {
              W.quiz(box, { q: lab, options: q.options, answer: q.answer, cols: 2, onResult: ok => finish(i, ok) });
            } else if (q.kind === 'num') {
              let wrong = 0;
              W.numInput(box, {
                label: lab, answer: q.ans, tol: 1e-6, placeholder: '一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? q.hint : '答案是 $' + q.ans + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              L.p(box, lab);
              let tries = 0;
              const fb = el('span', { class: 'small' });
              const btn = W.btn('确认位置', () => {
                const ans = mv2(q.M, q.x), ok = Math.abs(y[0] - ans[0]) < 1e-9 && Math.abs(y[1] - ans[1]) < 1e-9;
                tries++;
                if (ok) { btn.disabled = true; fb.textContent = '✓ 正确'; fb.style.color = 'var(--green)'; finish(i, tries === 1); }
                else if (tries < 2) { fb.innerHTML = '✗ ' + U.md(q.hint); fb.style.color = 'var(--accent)'; }
                else { btn.disabled = true; y = ans.slice(); fb.innerHTML = '✗ 紫点已放到正确位置'; fb.style.color = 'var(--accent)'; finish(i, false); }
              }, { small: true });
              box.appendChild(el('div', { class: 'btn-row' }, btn, fb));
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            revealed = true; sync();
            const q = QS[i], els = [W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: q.sol })];
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          function go(i) { load(i); const box = ask(i); if (!ctx.more([box])) text.appendChild(box); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '矩阵的列已经一眼就能读出来了。' : '记住一句话就够：第一列是 $\\hat\\imath$ 的去向，第二列是 $\\hat\\jmath$ 的去向。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 15 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：方程组是一个变换',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到手机定位。终章会把几颗卫星给出的距离，整理成一个方程组 $A\\cx{\\vec x}=\\cb{\\vec b}$：$\\vec b$ 由测得的距离算出，$\\vec x$ 里是你的位置和手机的钟差。',
              '这一章给了它一个几何的身份：$A$ 是一个**变换**，把每个 $\\vec x$ 送到 $A\\vec x$。解方程组，就是找出**被送到 $\\vec b$ 的那个 $\\vec x$**。',
              '矩阵的读法也定下来了：第 $k$ 列是第 $k$ 个基向量被送到的地方；$A\\vec x$ 是各列按 $\\vec x$ 的分量加起来。',
              '还留下一个隐患：如果 $A$ 把平面压扁成一条线，有的 $\\vec b$ 根本到不了，有的 $\\vec b$ 有无穷多个 $\\vec x$ 能到。卫星摆得不好时，就接近这种情形（第五章、第七章）。',
            ],
            notes: [
              '**线性变换**：原点不动，格线保持平行、等距。只要知道 $\\hat\\imath$、$\\hat\\jmath$ 去了哪里，整张平面就定了。',
              '**矩阵的列**：第一列 = $\\hat\\imath$ 的去向，第二列 = $\\hat\\jmath$ 的去向；单位矩阵 $I$ 什么都不动。',
              '**矩阵乘向量**：$A\\vec x=x_1\\vec a_1+x_2\\vec a_2$；按行算，每一行与 $\\vec x$ 对应相乘再相加。',
              '图鉴：旋转 $\\begin{bmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{bmatrix}$、伸缩、剪切 $\\begin{bmatrix}1&k\\\\0&1\\end{bmatrix}$、反射、投影。平移不是线性变换。',
              '倾斜体 = 正体经过剪切；偏振片 = 投影矩阵，三片能透过 $\\frac18$ 的光；城乡迁移 = 每列之和为 1 的矩阵。',
              '弯曲的变形放大看都是线性的：每一点有自己的矩阵（雅可比矩阵），地图上的蒂索椭圆就是它画出的小圆。',
              '**$m\\times n$ 矩阵** $A=[a_{ij}]\\in\\mathbb R^{m\\times n}$：$a_{ij}$ 在第 $i$ 行第 $j$ 列；$(A\\vec x)_i=\\sum_j a_{ij}x_j$，$A$ 是变换 $\\mathbb R^n\\to\\mathbb R^m$。特殊矩阵：零矩阵、$I_n$、对角、上 / 下三角、对称。',
              '**转置** $(A^{\\mathsf T})_{ij}=a_{ji}$：$(AB)^{\\mathsf T}=B^{\\mathsf T}A^{\\mathsf T}$（次序反过来），$\\vec x\\cdot\\vec y=\\vec x^{\\mathsf T}\\vec y$；对称矩阵 $A^{\\mathsf T}=A$。',
              '**方程组是一个变换**：$A\\vec x=\\vec b$ 问的是哪个 $\\vec x$ 被送到 $\\vec b$；$\\vec b$ 在变形网格上的格子坐标就是解。',
            ],
            next: '第四章：一个接一个。先旋转、再剪切，两个变换接连做，合起来还是一个矩阵——矩阵乘法。用它把地心坐标转到你脚下的东、北、天。',
          });
        },
      },
    ],
  });
})();
