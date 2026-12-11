/* =========================================================
   《纵横》卷三 · 第四章 互相垂直（正交基与施密特正交化）
   ---------------------------------------------------------
   幕表：
    1 gram       叙事                格拉姆的级数
    2 easy       讲解                读坐标，只要做内积              → 卡 c4-onb
    3 gs         讲解                一支一支扶正                    → 卡 c4-gs
      ＋ 长镜头「互相垂直」插在 gs 之后（js/v3/films/f4-ortho.js）
    5 qr         讲解（两节）         记下账本：A = QR                → 卡 c4-qr
    6 orthmat    讲解                转不走的长度：正交矩阵           → 卡 c4-Q
    7 fourier    应用 · 信号处理      用内积听出频率
    8 jpeg       应用 · 图像压缩      JPEG：64 个余弦图案
    9 cdma       应用 · 导航 · 通信   回到卷一：GPS 怎样认出每颗卫星
   10 checkQ     趣题                旋转、反射，还是都不是？
   11 functions  高观点              函数也能互相垂直
   12 quiz       挑战（3 星）         正交练习
   13 milestone  收获                里程碑：互相垂直的坐标轴
   色彩（本卷）：金 原来的向量 a、数据 b · 紫 投影（影子）、坐标分量、重建
        · 朱 减剩下的部分 w（与已有方向垂直） · 蓝 q₁ / 第一根轴 / 子空间 · 绿 q₂ / 第二根轴 · 墨色 q₃
   长镜头用到的小工具挂在 Book.byId('ortho').kit 上。
   规格见 zongheng/SPEC-v3.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const D2R = Math.PI / 180, TAU = Math.PI * 2;

  Book.card({ id: 'c4-onb', chapter: 'ortho', name: '单位正交基：坐标就是内积', formula: '\\vec b=\\sum_i(\\vec q_i\\cdot\\vec b)\\,\\vec q_i', desc: '$\\vec q_i\\cdot\\vec q_j=0$（$i\\ne j$）、$|\\vec q_i|=1$ 时，$\\vec b$ 的第 $i$ 个坐标就是内积 $\\vec q_i\\cdot\\vec b$，不用解方程组。终章里每个人在两条主成分上的坐标，就是两次内积。' });
  Book.card({ id: 'c4-gs', chapter: 'ortho', name: '施密特正交化', formula: '\\vec w_k=\\vec a_k-\\sum_{i<k}(\\vec q_i\\cdot\\vec a_k)\\,\\vec q_i,\\quad \\vec q_k=\\frac{\\vec w_k}{|\\vec w_k|}', desc: '一支一支来：减去在已有方向上的投影，剩下的部分与它们都垂直，再化成单位长度。张成的空间不变；某个 $\\vec w_k=\\vec 0$，说明 $\\vec a_k$ 与前面几支线性相关。' });
  Book.card({ id: 'c4-qr', chapter: 'ortho', name: 'A = QR', formula: 'A=QR,\\qquad R\\hat x=Q^{\\mathsf T}\\vec b', desc: '施密特正交化的账本：$Q$ 的列单位正交，$R$ 是上三角，$r_{ij}=\\vec q_i\\cdot\\vec a_j$。最小二乘化成上三角方程组，从下往上回代；不必算 $A^{\\mathsf T}A$，误差小得多。' });
  Book.card({ id: 'c4-Q', chapter: 'ortho', name: '正交矩阵', formula: 'Q^{\\mathsf T}Q=I,\\qquad Q^{-1}=Q^{\\mathsf T}', desc: '列是单位正交基的方阵。$(Q\\vec x)\\cdot(Q\\vec y)=\\vec x\\cdot\\vec y$：长度、角度都不变。二维里行列式为 $+1$ 的是旋转，$-1$ 的是反射。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z3-ortho')) {
    document.head.appendChild(el('style', { id: 'css-z3-ortho', text: [
      '.z3o-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z3o-eq .katex { font-size: 1em; }',
      '.z3o-coef { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; padding: 7px 12px 5px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); }',
      '.z3o-cell { text-align: center; padding: 3px 2px 4px; border-radius: 6px; font: 500 13px/1.35 var(--mono); color: var(--violet); transition: background .45s, color .45s; }',
      '.z3o-cell .z3o-k { display: block; font: 400 12px/1.4 var(--sans); color: var(--muted); }',
      '.z3o-cell .z3o-k .katex { font-size: 1.02em; }',
      '.z3o-cell.off .z3o-v { color: var(--muted); opacity: .5; }',
      '.z3o-cell.chg { background: color-mix(in srgb, var(--accent) 28%, transparent); color: var(--ink); transition: none; }',
      '.z3o-chips { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; padding: 9px 10px 3px; }',
      '.z3o-chip { position: relative; padding: 3px 8px; border: 1px solid color-mix(in srgb, var(--rule) 90%, transparent); border-radius: 9px; background: transparent; color: var(--ink); font-size: 12.5px; cursor: pointer; transition: border-color .2s, background .2s; }',
      '.z3o-chip:hover { border-color: var(--ink-2); }',
      '.z3o-chip.on { border-color: var(--gold); background: color-mix(in srgb, var(--gold) 14%, transparent); }',
      '.z3o-chip.ok::after, .z3o-chip.no::after { position: absolute; top: -7px; right: -5px; font: 700 11px/1 var(--sans); padding: 2px 4px; border-radius: 6px; }',
      '.z3o-chip.ok::after { content: "✓"; color: var(--panel); background: var(--green); }',
      '.z3o-chip.no::after { content: "✗"; color: var(--panel); background: var(--accent); }',
      '.z3o-chip .katex { font-size: .95em; }',
      '.z3o-q .num-input { margin: .2em 0 .4em; }',
      '.z3o-q .quiz-opt .katex { font-size: .96em; }',
      '.z3o-ro .r-value .katex { font-size: .8em; }',
      '.fig-controls .seg.z3o-seg button { padding-left: 9px; padding-right: 9px; }',
    ].join('\n') }));
  }

  /* =========================================================
     小工具
     ========================================================= */
  const more = (ctx, text, els) => { els = [].concat(els); if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const unit = v => { const L = LA.norm(v); return L > 1e-12 ? LA.scale(v, 1 / L) : v.map(() => 0); };
  const lerpV = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
  const f2 = (v, d = 2) => U.fmt(v, d, { fixed: true });
  const vstr = (v, d = 2) => '(' + v.map(x => LA.fmt(x, d)).join(', ') + ')';
  /** TeX 里的数字（固定小数位，真正的负号） */
  const tn = (v, d = 2) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d);
  /** 矩阵的 TeX；o.cols：每列的色彩宏；o.cell(i, j)：单格的宏 */
  function texM(M, o = {}) {
    const d = o.d != null ? o.d : 2, cm = o.cols || [];
    const rows = M.map((r, i) => r.map((v, j) => {
      const mac = (o.cell && o.cell(i, j)) || cm[j];
      return mac ? mac + '{' + tn(v, d) + '}' : tn(v, d);
    }).join('&')).join('\\\\');
    return '\\left[\\begin{array}{' + 'r'.repeat(M[0].length) + '}' + rows + '\\end{array}\\right]';
  }
  /** 图框里、画布下方的一行公式 */
  function eqStrip(F) {
    const d = el('div', { class: 'z3o-eq' });
    F.el.insertBefore(d, F.controls);
    let last = null;
    d.set = html => { if (html !== last) { last = html; d.innerHTML = html; } };
    return d;
  }
  /** 二维直角记号：在 at 处，沿单位方向 u、v 各走 s */
  function corner2(p, at, u, v, s, o = {}) {
    const a = [at[0] + u[0] * s, at[1] + u[1] * s], b = [a[0] + v[0] * s, a[1] + v[1] * s], c = [at[0] + v[0] * s, at[1] + v[1] * s];
    p.path([a, b, c], { color: o.color || Theme.c.ink2, width: 1.1, alpha: o.alpha != null ? o.alpha : 0.75, glow: false });
  }
  /** 修正的施密特正交化（边减边算）解最小二乘：对 [A | b] 一起做，再回代 R x = Qᵀb */
  function mgsSolve(A, b) {
    const n = A[0].length;
    const V = U.range(n).map(j => A.map(r => r[j]));
    let y = b.slice();
    const R = U.range(n).map(() => new Array(n).fill(0)), z = new Array(n).fill(0);
    for (let k = 0; k < n; k++) {
      const L = LA.norm(V[k]); R[k][k] = L;
      if (!(L > 0)) return null;
      const q = V[k].map(v => v / L);
      for (let j = k + 1; j < n; j++) { const r = LA.dot(q, V[j]); R[k][j] = r; V[j] = V[j].map((v, i) => v - r * q[i]); }
      z[k] = LA.dot(q, y); y = y.map((v, i) => v - z[k] * q[i]);
      V[k] = q;
    }
    const x = new Array(n);
    for (let i = n - 1; i >= 0; i--) { let s = z[i]; for (let j = i + 1; j < n; j++) s -= R[i][j] * x[j]; x[i] = s / R[i][i]; }
    return x;
  }

  /* ---------- 三维 ---------- */
  const Z3 = [0, 0, 0];
  function arr3(p, cam, a, b, col, o = {}) { LA.arrow3(p, cam, a, b, Object.assign({ color: col, width: 2.6 }, o)); }
  function corner3(p, cam, at, u, v, s, o = {}) {
    const A1 = LA.add(at, LA.scale(u, s)), A2 = LA.add(A1, LA.scale(v, s)), A3 = LA.add(at, LA.scale(v, s));
    LA.line3(p, cam, [A1, A2, A3], { color: o.color || C().ink2, width: 1.1, alpha: o.alpha != null ? o.alpha : 0.75, glow: false });
  }
  function tex3(p, cam, key, src, X, o = {}) {
    const q = cam.P(X[0], X[1], X[2]);
    return p.texPx(key, src, q[0] + (o.dx || 0), q[1] + (o.dy || 0), o);
  }
  /** 地面（z = 0）上的淡格线，帮眼睛看出深度 */
  function floor3(p, cam, o = {}) {
    const c = C(), a = o.from != null ? o.from : -1, b = o.to != null ? o.to : 3, al = o.alpha != null ? o.alpha : 0.09;
    for (let k = a; k <= b; k++) {
      LA.line3(p, cam, [[k, a, 0], [k, b, 0]], { color: c.ink2, width: 1, alpha: al, glow: false });
      LA.line3(p, cam, [[a, k, 0], [b, k, 0]], { color: c.ink2, width: 1, alpha: al, glow: false });
    }
  }
  /**
   * 三支（或两支）向量的施密特正交化，供讲解幕与长镜头共用。
   * 进度 u ∈ [0, 2n−1]：第 0 段把 a₁ 化成单位长度；之后每支向量两段——先减去投影，再化成单位长度。
   */
  function gsPrep(A) {
    const G = LA.gramSchmidt(A);
    const proj = G.steps.map(st => st.parts.reduce((s, q) => LA.add(s, q), st.v.map(() => 0)));
    return { A, G, Q: G.Q, R: G.R, W: G.steps.map(s => s.w), parts: G.steps.map(s => s.parts), proj, n: A.length };
  }
  /** 进度 u 时每支向量的样子（a → w → q，连续变化） */
  function gsNow(S, u) {
    return S.A.map((a, j) => {
      const ps = j ? 2 * j - 1 : -1, pn = 2 * j;
      if (j && u <= ps) return a;
      if (j && u < ps + 1) return LA.sub(a, LA.scale(S.proj[j], U.smooth(u - ps)));
      if (u < pn + 1) return lerpV(S.W[j], S.Q[j], U.smooth(u - pn));
      return S.Q[j];
    });
  }
  const QTEX = ['\\ck{\\vec q_1}', '\\ci{\\vec q_2}', '\\vec q_3'];
  /** 画出进度 u 时的施密特正交化；o: { labels, ghost, keySuffix } */
  function drawGS3(p, cam, S, u, o = {}) {
    const c = C(), n = S.n, QC = [c.blue, c.green, c.ink2], cur = gsNow(S, u);
    const end = 2 * n - 1, done = u >= end - 1e-9;
    const ph = U.clamp(Math.floor(u), 0, end - 1), loc = U.clamp(u - ph, 0, 1);
    const act = done ? -1 : Math.ceil(ph / 2), sub = !done && ph % 2 === 1;
    const lab = o.labels !== false, K = o.keySuffix || '';
    const started = j => (j ? u > 2 * j - 1 + 1e-6 : u > 1e-6);
    const fin = j => u >= 2 * j + 1 - 1e-9;
    // 已有方向张成的直线 / 平面
    if (act === 1) {
      const q = S.Q[0];
      LA.line3(p, cam, [LA.scale(q, -2.2), LA.scale(q, 2.6)], { color: c.blue, width: 1, alpha: 0.4, glow: false });
    }
    if (act === 2) {
      const q1 = S.Q[0], q2 = S.Q[1], k = sub ? U.smooth(loc * 4) : 1;
      const P = (a, b) => LA.add(LA.scale(q1, a), LA.scale(q2, b));
      LA.poly3(p, cam, [P(-1.5, -1.5), P(2.2, -1.5), P(2.2, 2.2), P(-1.5, 2.2)], { fill: c.blue, fillAlpha: 0.08 * k, color: Theme.a('blue', 0.32 * k), width: 1 });
    }
    // 原来的向量：开始处理后留一道淡淡的虚影
    if (o.ghost !== false) S.A.forEach((a, j) => {
      if (!started(j)) return;
      LA.line3(p, cam, [Z3, a], { color: c.gold, width: 1.2, dash: [4, 4], alpha: j === act ? 0.7 : 0.3 });
      LA.dot3(p, cam, a[0], a[1], a[2], { color: c.gold, r: 2.6, alpha: j === act ? 0.8 : 0.35, glow: false, ring: 0 });
      if (lab && j === act) tex3(p, cam, 'ga' + j + K, '\\cx{\\vec a_' + (j + 1) + '}', a, { dx: 10, dy: -10, ax: 0, ay: 1, size: 14 });
    });
    for (let j = 0; j < n; j++) {
      const v = cur[j];
      if (j === act) continue;
      if (!started(j)) {
        arr3(p, cam, Z3, v, c.gold, { width: 2.6 });
        if (lab) tex3(p, cam, 'a' + j + K, '\\cx{\\vec a_' + (j + 1) + '}', LA.scale(v, 1.07), { dx: 6, dy: -6, ax: 0, ay: 1, size: 14 });
      } else if (fin(j)) {
        arr3(p, cam, Z3, v, QC[j], { width: 3 });
        if (lab) tex3(p, cam, 'q' + j + K, QTEX[j], LA.scale(v, 1.12), { size: 15 });
      }
    }
    if (act >= 0) {
      const j = act, v = cur[j];
      if (sub) {
        const Pj = S.proj[j], parts = S.parts[j], w = S.W[j];
        let cum = Z3;
        parts.forEach(q => { const nx = LA.add(cum, q); arr3(p, cam, cum, nx, c.violet, { width: 2.2, alpha: 0.95 }); cum = nx; });
        LA.line3(p, cam, [Pj, S.A[j]], { color: c.accent, width: 1.3, dash: [4, 4], alpha: 0.8 });
        if (loc > 0.02 && loc < 0.98) LA.line3(p, cam, [v, S.A[j]], { color: c.violet, width: 1.2, dash: [2, 4], alpha: 0.6 });
        arr3(p, cam, Z3, v, c.accent, { width: 2.8 });
        const k = U.smooth((loc - 0.55) / 0.3);
        if (k > 0 && LA.norm(Pj) > 1e-3) corner3(p, cam, Pj, unit(LA.scale(Pj, -1)), unit(w), 0.16, { alpha: 0.85 * k });
        if (k > 0) for (let i = 0; i < j; i++) corner3(p, cam, Z3, unit(w), S.Q[i], 0.18, { alpha: 0.7 * k });
        if (lab) {
          tex3(p, cam, 'p' + j + K, '\\cb{\\vec p_' + (j + 1) + '}', Pj, { dx: 8, dy: 12, ax: 0, ay: 0, size: 14, bg: true });
          if (loc > 0.8) tex3(p, cam, 'w' + j + K, '\\ct{\\vec w_' + (j + 1) + '}', LA.scale(v, 1.08), { dx: 6, dy: -6, ax: 0, ay: 1, size: 14, alpha: U.smooth((loc - 0.8) / 0.15) });
        }
      } else {
        if (j > 0) LA.line3(p, cam, [Z3, S.W[j]], { color: c.accent, width: 1.3, dash: [4, 4], alpha: 0.55 });
        arr3(p, cam, Z3, v, QC[j], { width: 3 });
        for (let i = 0; i < j; i++) corner3(p, cam, Z3, unit(v), S.Q[i], 0.18, { alpha: 0.7 });
        if (lab && loc > 0.6) tex3(p, cam, 'q' + j + K, QTEX[j], LA.scale(v, 1.12), { size: 15, alpha: U.smooth((loc - 0.6) / 0.3) });
      }
    }
    if (done && o.corners !== false) {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) corner3(p, cam, Z3, S.Q[i], S.Q[j], 0.2, { alpha: 0.55 });
    }
    return cur;
  }
  /** 一组斜着的三维向量（彼此夹角 35°–78°，张成的体积不太小） */
  function randBasis() {
    for (let t = 0; t < 400; t++) {
      const A = [
        [1.4 + 0.6 * Math.random(), -0.7 + 1.0 * Math.random(), -0.1 + 0.5 * Math.random()],
        [0.4 + 1.0 * Math.random(), 0.8 + 0.8 * Math.random(), -0.1 + 0.5 * Math.random()],
        [-0.2 + 1.0 * Math.random(), -0.2 + 1.0 * Math.random(), 1.0 + 0.7 * Math.random()],
      ];
      let ok = true;
      for (let i = 0; i < 3 && ok; i++) for (let j = i + 1; j < 3; j++) {
        const a = Math.acos(LA.dot(A[i], A[j]) / (LA.norm(A[i]) * LA.norm(A[j]))) / D2R;
        if (a < 35 || a > 78) ok = false;
      }
      const vol = Math.abs(LA.det(A)) / (LA.norm(A[0]) * LA.norm(A[1]) * LA.norm(A[2]));
      if (ok && vol > 0.3) return A.map(v => v.map(x => Math.round(x * 100) / 100));
    }
    return A0.map(v => v.slice());
  }
  const A0 = [[1.8, -0.5, 0.3], [1.4, 1.2, 0.2], [0.5, 0.6, 1.5]];

  /* ---------- 二维小件 ---------- */
  /** 一个字母 F（不对称：转了、翻了一眼就看得出） */
  const FPTS = [[0, 0], [0.28, 0], [0.28, 0.55], [0.72, 0.55], [0.72, 0.8], [0.28, 0.8], [0.28, 1.08], [0.92, 1.08], [0.92, 1.35], [0, 1.35]].map(q => [q[0] + 0.22, q[1] + 0.12]);
  function fShape(p, M, o = {}) {
    const col = o.color || 'violet', al = o.alpha != null ? o.alpha : 1;
    const pts = FPTS.map(q => LA.mv(M, q));
    p.poly(pts, { fill: o.fill === false ? null : Theme.a(col, o.fillAlpha != null ? o.fillAlpha : 0.26), fillAlpha: al, color: Theme.c[col] || col, width: o.width || 1.4, alpha: al, dash: o.dash, glow: false });
  }

  /* ---------- GPS 的 C/A 码（IS-GPS-200：两个 10 级移位寄存器，按卫星编号选 G2 的两个抽头） ---------- */
  const CA_TAPS = { 1: [2, 6], 2: [3, 7], 3: [4, 8], 4: [5, 9], 5: [1, 9], 6: [2, 10], 7: [1, 8], 8: [2, 9], 9: [3, 10], 10: [2, 3] };
  const caCache = {};
  function caCode(prn) {
    if (caCache[prn]) return caCache[prn];
    const [t1, t2] = CA_TAPS[prn], g1 = new Array(10).fill(1), g2 = new Array(10).fill(1), out = new Int8Array(1023);
    for (let i = 0; i < 1023; i++) {
      const bit = g1[9] ^ g2[t1 - 1] ^ g2[t2 - 1];
      out[i] = bit ? -1 : 1;                                   // 码片 0 → +1，1 → −1
      const f1 = g1[2] ^ g1[9];                                // G1 = 1 + x³ + x¹⁰
      const f2 = g2[1] ^ g2[2] ^ g2[5] ^ g2[7] ^ g2[8] ^ g2[9]; // G2 = 1 + x² + x³ + x⁶ + x⁸ + x⁹ + x¹⁰
      g1.unshift(f1); g1.pop(); g2.unshift(f2); g2.pop();
    }
    caCache[prn] = out;
    return out;
  }

  const CH = Book.chapter({
    id: "ortho",
    title: "互相垂直",
    subtitle: "正交基与施密特正交化",
    blurb: "坐标轴互相垂直时，一切计算都变得轻松。",
    question: "斜着的坐标轴，算一个坐标都要解方程组。**能不能把任意一组基，改造成互相垂直的单位向量？**",
    outro: "施密特正交化一个一个地减去投影：$A=QR$。正交矩阵怎么转，都不改变长度。",
    scenes: [
      /* ================= 1 叙事：格拉姆的级数 ================= */
      {
        id: 'gram', kind: 'story', title: '格拉姆的级数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1883 年，丹麦一家保险公司的精算师格拉姆（Jørgen Pedersen Gram）发表了一篇论文，讨论怎样用最小二乘法（第三章）把一个函数展开成一项一项的级数：$c_0+c_1x+c_2x^2+\\cdots$',
            '右图用这样的式子去贴一组示意数据。拖动"项数"：每多一项，{b|紫色曲线}就贴得更近一些，{t|残差}更短。',
            '麻烦在下面那排系数：每多加一项，最小二乘就得从头再解一遍，**前面算好的系数全都变了**（变了的格子会闪一下）。',
            '格拉姆的办法：先把 $1, x, x^2,\\dots$ 一个一个地改造成**互相垂直**的函数 $\\varphi_0,\\varphi_1,\\varphi_2,\\dots$，再去拟合。这里每个函数只看它在 21 个数据点上的取值，就是一个 21 维向量，"垂直"就是内积为 0（第一章）。',
            '切换到"正交化以后"再拖：曲线一模一样，前面的系数却一个也不动——新加的一项只管自己那个方向。',
            '1907 年，德国数学家施密特（Erhard Schmidt）研究积分方程时，把这一步骤清清楚楚地写成了公式；更早，拉普拉斯在 19 世纪初也用过类似的做法。今天它叫**格拉姆—施密特正交化**，常简称施密特正交化。',
            '这一章讲它：斜的坐标轴为什么难用，怎样把它们一支一支"扶正"，扶正以后又有哪些好处——从声音、照片到天上的 GPS。终章画地图用的两条主成分，也是一组互相垂直的方向。',
          ]);
          const NM = 21, NMAX = 6, R = LA.rng(1883);
          const xs = U.range(NM).map(i => -1 + 2 * i / (NM - 1));
          const ys = xs.map(x => 0.3 + 0.85 * Math.sin(2.4 * x) - 0.5 * x * x + 0.07 * LA.gauss(R));
          const pe = (cf, x) => { let s = 0, t = 1; for (let j = 0; j < cf.length; j++) { s += cf[j] * t; t *= x; } return s; };
          const ipp = (c1, c2) => xs.reduce((s, x) => s + pe(c1, x) * pe(c2, x), 0);
          // 在这 21 个点上把 1, x, x², … 正交化（多项式用系数数组表示，所以曲线处处可画）
          const PHI = [];
          for (let j = 0; j < NMAX; j++) {
            let cf = new Array(NMAX).fill(0); cf[j] = 1;
            PHI.forEach(q => { const r = ipp(q, cf); cf = cf.map((v, i) => v - r * q[i]); });
            const Ln = Math.sqrt(ipp(cf, cf)); PHI.push(cf.map(v => v / Ln));
          }
          const DC = PHI.map(q => xs.reduce((s, x, i) => s + pe(q, x) * ys[i], 0));
          const monoCoef = n => LA.lsq(xs.map(x => U.range(n).map(j => Math.pow(x, j))), ys).x;
          const fitAt = (n, x) => { let s = 0; for (let j = 0; j < n; j++) s += DC[j] * pe(PHI[j], x); return s; };
          let n = 2, mode = 'mono';
          const F = W.figure(fig, { title: '一项一项地贴近（示意数据）', legend: [['gold', '数据'], ['violet', '拟合曲线'], ['accent', '残差']] });
          const p = new Plot(F.body, {
            xmin: -1.18, xmax: 1.18, ymin: -1.5, ymax: 1.5, height: 260, grid: true, axes: true, ticks: false, xlabel: 'x', ylabel: '',
            draw(p) {
              const c = C();
              xs.forEach((x, i) => p.seg(x, ys[i], x, fitAt(n, x), { color: c.accent, width: 1.3, alpha: 0.75, glow: false }));
              p.fn(x => fitAt(n, x), { color: c.violet, width: 2.6, from: -1.06, to: 1.06 });
              xs.forEach((x, i) => p.dot(x, ys[i], { color: c.gold, r: 3.6 }));
            },
          });
          const strip = el('div', { class: 'z3o-coef' });
          F.el.insertBefore(strip, F.controls);
          const cells = U.range(NMAX).map(() => { const d = el('div', { class: 'z3o-cell' }, el('span', { class: 'z3o-k' }), el('span', { class: 'z3o-v' })); strip.appendChild(d); return d; });
          const last = {};
          const sl = W.slider({ label: '项数', min: 1, max: NMAX, step: 1, value: n, fmt: v => Math.round(v) + ' 项', onInput: v => { const k = Math.round(v); if (k !== n) { n = k; upd(true); } } });
          const seg = W.seg([{ label: '$1,x,x^2,\\dots$', value: 'mono' }, { label: '正交化以后', value: 'orth' }], { value: mode, onChange: v => { mode = v; upd(false); } });
          F.controls.append(seg, sl);
          const ro = W.readouts(fig);
          const rN = W.readout('项数', { parent: ro });
          const rE = W.readout('残差平方和', { parent: ro, color: 'accent' });
          const rC = W.readout('刚才被改动的旧系数', { parent: ro });
          let told = false;
          function upd(fromSlider) {
            const coef = mode === 'mono' ? monoCoef(n) : DC.slice(0, n);
            const prev = last[mode];
            let changed = 0;
            cells.forEach((d, j) => {
              d.querySelector('.z3o-k').innerHTML = mode === 'mono' ? U.tex(j === 0 ? '1' : j === 1 ? 'x' : 'x^' + j) : U.tex('\\varphi_' + j);
              d.classList.toggle('off', j >= n);
              d.querySelector('.z3o-v').textContent = j < n ? f2(coef[j]) : '—';
              if (fromSlider && prev && j < Math.min(n, prev.length) && Math.abs(prev[j] - coef[j]) > 0.004) {
                changed++;
                d.classList.remove('chg'); void d.offsetWidth; d.classList.add('chg');
                U.timeout(() => d.classList.remove('chg'), 650);
              }
            });
            last[mode] = coef;
            let sse = 0; xs.forEach((x, i) => { sse += (ys[i] - fitAt(n, x)) ** 2; });
            rN.set(String(n));
            rE.set(f2(sse, 3));
            if (fromSlider) rC.set(changed + ' 个');
            else rC.set('—');
            if (fromSlider && mode === 'orth' && n >= 3 && !told) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '一个也没动', text: '同样多的项，同样的曲线（残差平方和与左边完全一样），可旧系数纹丝不动。因为 $\\varphi_0,\\varphi_1,\\dots$ 互相垂直，每个系数就是数据与那一个 $\\varphi_j$ 的内积，和别的项无关——下一幕就讲这个。' }));
            }
            p.request();
          }
          upd(false);
        },
      },

      /* ================= 2 讲解：读坐标，只要做内积 ================= */
      {
        id: 'easy', kind: 'lesson', title: '读坐标，只要做内积',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第二章里，把 $\\vec b$ 压到一条直线上，只要一次内积。可要说出 $\\vec b$ 在一组坐标轴上的**坐标**，通常得解方程组：斜着的坐标轴互相牵扯，动一个坐标，别的也得跟着改。**有没有一种坐标轴，读坐标就像读影子一样简单？**' });
          U.paras(text, [
            '右图先看一组**斜的**基 {k|$\\vec a_1$}、{i|$\\vec a_2$}（端点可以拖）。$\\cx{\\vec b}$ 的坐标 $(c_1,c_2)$ 要满足 $c_1\\vec a_1+c_2\\vec a_2=\\cx{\\vec b}$：两个未知数、两个方程。{b|紫色箭头}就是 $c_1\\vec a_1$、$c_2\\vec a_2$，首尾相接到达 $\\vec b$。',
            '能不能偷个懒，像第二章那样用**影子**直接读出 $c_1$？灰色虚线把 $\\vec b$ 垂直地压到轴上，空心点就是影子 $\\tfrac{\\vec a_1\\cdot\\vec b}{\\vec a_1\\cdot\\vec a_1}\\vec a_1$。它和真正的坐标（紫色实心点）**对不上**——因为 $\\vec a_2$ 有一部分也躺在 $\\vec a_1$ 的方向上。',
            '切换到**单位正交基** $\\ck{\\vec q_1}$、$\\ci{\\vec q_2}$：两根轴互相垂直，长度都是 1。拖着转一转：影子和坐标始终重合。',
          ]);
          W.keybox(text, {
            title: '单位正交基：坐标就是内积',
            tex: '\\cx{\\vec b}=(\\ck{\\vec q_1}\\cdot\\cx{\\vec b})\\,\\ck{\\vec q_1}+(\\ci{\\vec q_2}\\cdot\\cx{\\vec b})\\,\\ci{\\vec q_2}+\\cdots+(\\vec q_n\\cdot\\cx{\\vec b})\\,\\vec q_n',
            note: '条件：$\\vec q_i\\cdot\\vec q_j=0$（$i\\ne j$），$\\vec q_i\\cdot\\vec q_i=1$。证明只要一行：设 $\\vec b=c_1\\vec q_1+\\cdots+c_n\\vec q_n$，两边同时与 $\\vec q_1$ 做内积，其余各项都变成 0，只剩 $\\vec q_1\\cdot\\vec b=c_1$。',
          });
          U.paras(text, [
            '省下的功夫在高维里很惊人：$n$ 维的斜坐标要解 $n$ 元一次方程组（卷一第六章的消元，乘法约 $n^3/3$ 次）；单位正交基只要 $n$ 次内积（$n^2$ 次乘法）。$n=1000$ 时，差三百多倍。',
            '终章也靠它：两条主成分是互相垂直的单位向量，每个人在"地图"上的两个坐标，就是他（中心化后）的基因向量与它们的两次内积。',
          ]);
          W.quiz(text, {
            q: '$\\ck{\\vec q_1}=(0.6,0.8)$、$\\ci{\\vec q_2}=(-0.8,0.6)$ 是单位正交基，$\\cx{\\vec b}=(1,2)$。$\\vec b$ 在 $\\vec q_2$ 方向上的坐标是？',
            options: ['$0.4$', '$2.2$', '$1$', '$-0.4$'], answer: 0, cols: 2,
            explain: '$\\vec q_2\\cdot\\vec b=-0.8\\times1+0.6\\times2=0.4$。顺便验算：$\\vec q_1\\cdot\\vec b=2.2$，$2.2\\,\\vec q_1+0.4\\,\\vec q_2=(1,2)$。',
            wrongExplain: '是 $0.4$：$\\vec q_2\\cdot\\vec b=-0.8\\times1+0.6\\times2=0.4$。$2.2$ 是在 $\\vec q_1$ 方向上的坐标。',
            onResult: () => ctx.award('c4-onb'),
          });

          let mode = 'skew', b = [2.15, 1.45], a1 = [2, 0.35], a2 = [0.85, 1.45], phi = 24 * D2R;
          const qb = () => [[Math.cos(phi), Math.sin(phi)], [-Math.sin(phi), Math.cos(phi)]];
          const basis = () => (mode === 'skew' ? [a1, a2] : qb());
          function coords() { const [e1, e2] = basis(), d = cross2(e1, e2); return [cross2(b, e2) / d, cross2(e1, b) / d]; }
          const shadows = () => basis().map(e => LA.dot(e, b) / LA.dot(e, e));
          const F = W.figure(fig, { title: '坐标与影子', legend: [['blue', '第一根轴'], ['green', '第二根轴'], ['gold', '$\\vec b$'], ['violet', '坐标分量']] });
          const p = new Plot(F.body, {
            xmin: -1.3, xmax: 3.5, ymin: -1.15, ymax: 2.55, equal: true, grid: false, axes: false, height: 320,
            draw(p) {
              const c = C(), [e1, e2] = basis(), [c1, c2] = coords(), sh = shadows();
              LA.grid(p, [[e1[0], e2[0]], [e1[1], e2[1]]], { color: c.blue, alpha: 0.16, axes: false });
              [[e1, c.blue], [e2, c.green]].forEach(([e, col]) => { const u = unit(e); p.seg(-7 * u[0], -7 * u[1], 7 * u[0], 7 * u[1], { color: col, width: 1, alpha: 0.42, glow: false }); });
              // 影子：从 b 垂直落到两根轴上
              [e1, e2].forEach((e, i) => {
                const f = LA.scale(e, sh[i]), d = LA.sub(b, f);
                p.seg(b[0], b[1], f[0], f[1], { color: c.ink2, width: 1.2, dash: [4, 4], alpha: 0.75 });
                if (LA.norm(d) > 0.12) corner2(p, f, unit(LA.scale(e, sh[i] >= 0 ? -1 : 1)), unit(d), 0.12, { alpha: 0.6 });
              });
              // 坐标：平行于另一根轴走回去
              const v1 = LA.scale(e1, c1), v2 = LA.scale(e2, c2);
              p.seg(b[0], b[1], v1[0], v1[1], { color: c.violet, width: 1, dash: [2, 4], alpha: 0.6 });
              p.seg(b[0], b[1], v2[0], v2[1], { color: c.violet, width: 1, dash: [2, 4], alpha: 0.6 });
              p.vec(0, 0, v1[0], v1[1], { color: c.violet, width: 2.4, alpha: 0.9 });
              p.vec(v1[0], v1[1], v2[0], v2[1], { color: c.violet, width: 2.4, alpha: 0.9 });
              p.dot(v1[0], v1[1], { color: c.violet, r: 4.2 });
              p.dot(v2[0], v2[1], { color: c.violet, r: 4.2 });
              [e1, e2].forEach((e, i) => { const f = LA.scale(e, sh[i]); p.hole(f[0], f[1], { color: c.ink2, r: 5.2 }); });
              const f1 = LA.scale(e1, sh[0]), gap = LA.norm(LA.sub(f1, v1));
              if (gap > 0.3) {
                const u = unit(e1), nn = [-u[1], u[0]];
                p.label('影子', f1[0] - nn[0] * 0.24, f1[1] - nn[1] * 0.24, { size: 12, color: c.ink2, align: 'center', bg: true });
                p.label('坐标', v1[0] - nn[0] * 0.24, v1[1] - nn[1] * 0.24, { size: 12, color: c.violet, align: 'center', bg: true });
              } else if (mode === 'ortho') {
                const u = unit(e1), nn = [-u[1], u[0]];
                p.label('影子 = 坐标', v1[0] - nn[0] * 0.26, v1[1] - nn[1] * 0.26, { size: 12, color: c.violet, align: 'center', bg: true });
              }
              p.vec(0, 0, e1[0], e1[1], { color: c.blue, width: 3.2 });
              p.vec(0, 0, e2[0], e2[1], { color: c.green, width: 3.2 });
              p.vec(0, 0, b[0], b[1], { color: c.gold, width: 2.8 });
              p.tex('lb', '\\cx{\\vec b}', b[0], b[1], { dx: 12, dy: -10, ax: 0, size: 15 });
              p.tex('l1', mode === 'skew' ? '\\ck{\\vec a_1}' : '\\ck{\\vec q_1}', e1[0], e1[1], { dx: 6, dy: 14, ax: 0, ay: 0, size: 15 });
              p.tex('l2', mode === 'skew' ? '\\ci{\\vec a_2}' : '\\ci{\\vec q_2}', e2[0], e2[1], { dx: -8, dy: -6, ax: 1, ay: 1, size: 15 });
            },
          });
          const okVec = (v, other) => LA.norm(v) > 0.45 && Math.abs(cross2(v, other)) > 0.35 * LA.norm(other);
          const clampV = (x, y) => [U.clamp(x, -1.2, 3.3), U.clamp(y, -1.05, 2.4)];
          p.handle({ get: () => b, set: (x, y) => { b = clampV(x, y); upd(); }, color: 'gold' });
          p.handle({ get: () => basis()[0], color: 'blue',
            set: (x, y) => { if (mode === 'skew') { const v = clampV(x, y); if (okVec(v, a2)) a1 = v; } else phi = Math.atan2(y, x); upd(); } });
          p.handle({ get: () => a2, color: 'green', hidden: () => mode !== 'skew',
            set: (x, y) => { const v = clampV(x, y); if (okVec(v, a1)) a2 = v; upd(); } });
          const seg = W.seg([{ label: '斜的基', value: 'skew' }, { label: '单位正交基', value: 'ortho' }], {
            value: mode, onChange: v => { mode = v; if (v === 'ortho') ctx.award('c4-onb'); upd(); },
          });
          F.controls.append(seg);
          F.setCaption('拖动金色的 $\\vec b$ 和两根轴的端点。空心点是影子（内积），实心紫点是真正的坐标。');
          const ro = W.readouts(fig);
          const rC = W.readout('坐标（解方程组）', { parent: ro, color: 'violet' });
          const rS = W.readout('影子读数（内积）', { parent: ro });
          const rD = W.readout('两者', { parent: ro });
          function upd() {
            const cc = coords(), sh = shadows(), d = Math.max(Math.abs(cc[0] - sh[0]), Math.abs(cc[1] - sh[1]));
            rC.set(vstr(cc));
            rS.set(vstr(sh));
            rD.set(d < 0.005 ? '完全一致' : '对不上（差 ' + LA.fmt(d, 2) + '）');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：一支一支扶正 ================= */
      {
        id: 'gs', kind: 'lesson', title: '一支一支扶正',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '单位正交基这么好用，可手里的基往往是斜的：GPS 方程组的系数、拟合用的 $1,x,x^2$、数据表里彼此相关的几列……**能不能把任意一组基，改造成互相垂直的单位向量，而且张成的还是同一个空间？**' });
          U.paras(text, [
            '办法是一支一支来。第一支 $\\cx{\\vec a_1}$ 只要化成单位长度：$\\ck{\\vec q_1}=\\vec a_1/|\\vec a_1|$。',
            '第二支 $\\cx{\\vec a_2}$ 斜靠在 $\\vec q_1$ 上：减去它在 $\\vec q_1$ 上的影子 $\\cb{\\vec p_2}=(\\vec q_1\\cdot\\vec a_2)\\,\\vec q_1$（第二章的投影），剩下的 $\\ct{\\vec w_2}$ 就和 $\\vec q_1$ 垂直——它正是第二章里那条"误差"。再化成单位长度，得到 $\\ci{\\vec q_2}$。',
            '第三支 $\\cx{\\vec a_3}$ 减去它在 $\\vec q_1$、$\\vec q_2$ 上的两段影子——合起来就是它在 $\\vec q_1$、$\\vec q_2$ 张成的平面上的投影 $\\cb{\\vec p_3}$；剩下的 $\\ct{\\vec w_3}$ 垂直于整个平面。化成单位长度，得到 $\\vec q_3$。',
          ]);
          W.keybox(text, {
            title: '施密特正交化',
            tex: '\\ct{\\vec w_k}=\\cx{\\vec a_k}-\\cb{(\\vec q_1\\cdot\\vec a_k)\\,\\vec q_1}-\\cdots-\\cb{(\\vec q_{k-1}\\cdot\\vec a_k)\\,\\vec q_{k-1}},\\qquad \\vec q_k=\\frac{\\ct{\\vec w_k}}{|\\ct{\\vec w_k}|}',
            note: '为什么垂直：$\\vec q_1\\cdot\\vec w_2=\\vec q_1\\cdot\\vec a_2-(\\vec q_1\\cdot\\vec a_2)(\\vec q_1\\cdot\\vec q_1)=0$；后面每一步同理。每一步只是加减已有的向量，所以 $\\vec q_1,\\dots,\\vec q_k$ 与 $\\vec a_1,\\dots,\\vec a_k$ 张成同一个空间。',
          });
          U.paras(text, [
            '拖动"进度"或按"播放"；拖动画面可以转动视角，看清每一个直角。"换一组"随机换三支斜着的向量。',
            '要是某个 $\\vec w_k=\\vec 0$ 呢？那说明 $\\vec a_k$ 本来就躺在前面几支张成的空间里——它们线性相关（卷一第二章）。施密特正交化顺便也是一种检验。',
          ]);

          let S = gsPrep(A0), u = 0, anim = null;
          const view = { yaw: -0.55, pitch: 0.36 };
          const NAMES = ['把 a₁ 化成单位长度', 'a₂ 减去它在 q₁ 上的影子', '把 w₂ 化成单位长度', 'a₃ 减去它在平面上的影子', '把 w₃ 化成单位长度', '完成：三支互相垂直'];
          const F = W.figure(fig, { title: '施密特正交化', legend: [['gold', '原来的 $\\vec a$'], ['violet', '影子'], ['accent', '剩下的 $\\vec w$'], ['blue', '$\\vec q_1$'], ['green', '$\\vec q_2$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, grid: false, axes: false,
            draw(p) {
              const cam = LA.camFit(p, view, { fit: 1.45, center: [0.65, 0.3, 0.7] });
              floor3(p, cam);
              drawGS3(p, cam, S, u);
            },
          });
          LA.orbit(p, view, { minPitch: -0.3, maxPitch: 1.35 });
          const sl = W.slider({ label: '进度', min: 0, max: 5, step: 0.01, value: 0, fmt: v => (v >= 4.995 ? '完成' : '第 ' + (Math.floor(v) + 1) + ' 步'), onInput: v => { stopA(); u = v; upd(); } });
          const play = W.playBtn(on => {
            if (on) {
              if (u >= 4.995) u = 0;
              anim = U.loop(dt => { u = Math.min(5, u + dt * 0.5); sl.value = u; upd(); if (u >= 5) { stopA(); return false; } });
            } else stopA();
          }, { small: true });
          function stopA() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          const again = W.btn('换一组', () => { stopA(); S = gsPrep(randBasis()); u = 0; sl.value = 0; upd(); }, { small: true, icon: 'refresh', kind: 'quiet' });
          F.controls.append(sl, play, again);
          F.setCaption('拖动画面可以转动视角。');
          const ro = W.readouts(fig);
          const rS = W.readout('这一步', { parent: ro });
          const rD = W.readout('已得到的 $\\vec q$ 两两内积', { parent: ro, color: 'blue' });
          const rL = W.readout('正在处理的向量长度', { parent: ro });
          function upd() {
            const k = Math.min(5, Math.floor(u + 1e-9)), cur = gsNow(S, u);
            rS.set(NAMES[u >= 4.995 ? 5 : Math.min(4, k)]);
            const nf = [0, 1, 2].filter(j => u >= 2 * j + 1 - 1e-9);
            const pairs = [];
            for (let i = 0; i < nf.length; i++) for (let j = i + 1; j < nf.length; j++) pairs.push('q' + '₁₂₃'[nf[i]] + '·q' + '₁₂₃'[nf[j]] + ' = ' + f2(LA.dot(S.Q[nf[i]], S.Q[nf[j]]), 3));
            rD.set(pairs.length ? pairs.join('　') : '—');
            const act = u >= 4.995 ? 2 : Math.ceil(Math.min(4, k) / 2);
            rL.set(f2(LA.norm(cur[act]), 3));
            if (u >= 4.995) ctx.award('c4-gs');
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解（两节）：A = QR ================= */
      {
        id: 'qr', kind: 'lesson', title: '记下账本：A = QR',
        render(body, ctx) {
          /* ---- 第一节：账本 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '第三章用法方程 $A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$ 解最小二乘。可 $A$ 的几列要是斜得厉害（几乎平行），电脑解起来会出大错。施密特正交化能帮上忙吗？先看它一路算下来的那些数。' });
          U.paras(s1.text, [
            '倒过来读施密特正交化：$\\cx{\\vec a_1}=r_{11}\\,\\ck{\\vec q_1}$，其中 $r_{11}=|\\vec a_1|$；$\\cx{\\vec a_2}=\\cb{r_{12}}\\,\\ck{\\vec q_1}+\\ct{r_{22}}\\,\\ci{\\vec q_2}$，其中 $\\cb{r_{12}}=\\vec q_1\\cdot\\vec a_2$ 是影子的长度，$\\ct{r_{22}}=|\\vec w_2|$ 是剩下那一截的长度。',
            '把这些数排成矩阵，每一列 $\\vec a_j$ 都是 $\\vec q$ 的组合：',
          ]);
          W.keybox(s1.text, {
            title: 'A = QR',
            tex: '\\underbrace{\\big[\\,\\cx{\\vec a_1}\\ \\ \\cx{\\vec a_2}\\,\\big]}_{A}=\\underbrace{\\big[\\,\\ck{\\vec q_1}\\ \\ \\ci{\\vec q_2}\\,\\big]}_{Q}\\underbrace{\\begin{bmatrix}r_{11}&\\cb{r_{12}}\\\\0&\\ct{r_{22}}\\end{bmatrix}}_{R}',
            note: '$Q$ 的列是单位正交基；$R$ 是**上三角矩阵**：$\\vec a_j$ 只用到 $\\vec q_1,\\dots,\\vec q_j$，所以对角线下面全是 0。一般地 $r_{ij}=\\vec q_i\\cdot\\vec a_j$；三列、四列……一样。',
          });
          U.paras(s1.text, ['右图拖动 $\\cx{\\vec a_1}$、$\\cx{\\vec a_2}$：$R$ 的三个数就是图上的三段长度。']);
          let a1 = [2.1, 0.45], a2 = [1.05, 1.6];
          const F1 = W.figure(s1.fig, { title: '$R$ 里的数就是长度', legend: [['gold', '$\\vec a$'], ['blue', '$\\vec q_1$'], ['green', '$\\vec q_2$'], ['violet', '$r_{12}$'], ['accent', '$r_{22}$']] });
          const p1 = new Plot(F1.body, {
            xmin: -0.75, xmax: 3.15, ymin: -0.7, ymax: 2.2, equal: true, grid: true, axes: false, height: 270,
            draw(p) {
              const c = C(), G = LA.gramSchmidt([a1, a2]), q1 = G.Q[0], q2 = G.Q[1], r12 = G.R[0][1];
              const foot = LA.scale(q1, r12);
              p.seg(-3 * q1[0], -3 * q1[1], 4 * q1[0], 4 * q1[1], { color: c.blue, width: 1, alpha: 0.35, glow: false });
              p.vec(0, 0, foot[0], foot[1], { color: c.violet, width: 4, alpha: 0.9 });
              p.seg(foot[0], foot[1], a2[0], a2[1], { color: c.accent, width: 3.2 });
              const d = LA.sub(a2, foot);
              if (LA.norm(d) > 0.15 && Math.abs(r12) > 0.15) corner2(p, foot, unit(LA.scale(q1, r12 > 0 ? -1 : 1)), unit(d), 0.13);
              p.vec(0, 0, a1[0], a1[1], { color: c.gold, width: 2.4 });
              p.vec(0, 0, a2[0], a2[1], { color: c.gold, width: 2.4 });
              p.vec(0, 0, q1[0], q1[1], { color: c.blue, width: 3.4 });
              p.vec(0, 0, q2[0], q2[1], { color: c.green, width: 3.4 });
              const n1 = [-q1[1], q1[0]];
              p.tex('r11', 'r_{11}=|\\cx{\\vec a_1}|', a1[0] * 0.62 + n1[0] * -0.22, a1[1] * 0.62 + n1[1] * -0.22, { size: 13, bg: true });
              p.tex('r12', '\\cb{r_{12}}', foot[0] * 0.5 + n1[0] * 0.2, foot[1] * 0.5 + n1[1] * 0.2, { size: 14, bg: true });
              p.tex('r22', '\\ct{r_{22}}', (foot[0] + a2[0]) / 2, (foot[1] + a2[1]) / 2, { dx: 16, ax: 0, size: 14, bg: true });
              p.tex('la1', '\\cx{\\vec a_1}', a1[0], a1[1], { dx: 10, ax: 0, size: 14 });
              p.tex('la2', '\\cx{\\vec a_2}', a2[0], a2[1], { dx: 10, dy: -8, ax: 0, ay: 1, size: 14 });
              p.tex('lq1', '\\ck{\\vec q_1}', q1[0], q1[1], { dx: 2, dy: 14, ax: 0.5, ay: 0, size: 14 });
              p.tex('lq2', '\\ci{\\vec q_2}', q2[0], q2[1], { dx: -8, ax: 1, size: 14 });
            },
          });
          const eq = eqStrip(F1);
          const okA = (v, o) => LA.norm(v) > 0.5 && Math.abs(cross2(v, o)) > 0.3 * LA.norm(o);
          const cl = (x, y) => [U.clamp(x, -0.6, 3.0), U.clamp(y, -0.6, 2.1)];
          p1.handle({ get: () => a1, set: (x, y) => { const v = cl(x, y); if (okA(v, a2)) a1 = v; upd1(); }, color: 'gold' });
          p1.handle({ get: () => a2, set: (x, y) => { const v = cl(x, y); if (okA(v, a1)) a2 = v; upd1(); }, color: 'gold' });
          F1.setCaption('拖动两支金色箭头的端点。');
          function upd1() {
            const G = LA.gramSchmidt([a1, a2]);
            const Am = [[a1[0], a2[0]], [a1[1], a2[1]]], Qm = [[G.Q[0][0], G.Q[1][0]], [G.Q[0][1], G.Q[1][1]]];
            eq.set(U.tex(texM(Am, { cols: ['\\cx', '\\cx'] }) + '=' + texM(Qm, { cols: ['\\ck', '\\ci'] }) + texM(G.R, { cell: (i, j) => (i === 0 && j === 1 ? '\\cb' : i === 1 && j === 1 ? '\\ct' : null) })));
            p1.request();
          }
          upd1();

          /* ---- 第二节：为什么更稳 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '有了 $A=QR$，最小二乘变得很干净。把它代进法方程：',
          ]);
          W.steps(s2.text, [
            '$A^{\\mathsf T}A=R^{\\mathsf T}Q^{\\mathsf T}QR=R^{\\mathsf T}R$（因为 $Q^{\\mathsf T}Q=I$：$Q$ 的列两两内积为 0、自己与自己为 1）。',
            '$A^{\\mathsf T}\\vec b=R^{\\mathsf T}Q^{\\mathsf T}\\vec b$，于是法方程变成 $R^{\\mathsf T}R\\hat x=R^{\\mathsf T}Q^{\\mathsf T}\\vec b$。',
            '两边消去 $R^{\\mathsf T}$（它可逆）：$R\\hat x=Q^{\\mathsf T}\\vec b$。$R$ 是上三角，从最后一个未知数往上回代即可。',
          ], { initial: 3 });
          W.keybox(s2.text, { title: '用 QR 解最小二乘', tex: 'R\\,\\hat x=Q^{\\mathsf T}\\cx{\\vec b}', note: '$Q^{\\mathsf T}\\vec b$ 的每个数就是 $\\vec b$ 与一个 $\\vec q_i$ 的内积：先读坐标，再回代。全程不必算 $A^{\\mathsf T}A$。' });
          U.paras(s2.text, [
            '更要紧的是**稳**。右图用 $1,x,\\dots,x^d$ 拟合 40 个点（$x$ 从 0 到 1）。数据由系数全是 1 的多项式精确算出，所以正确答案已知；图里画的是电脑解出的系数与 1 的最大偏差。',
            '次数一高，$x^8$、$x^9$ 这些列在 $[0,1]$ 上几乎平行，$A$ 的**条件数**（最伸展与最压扁的方向之比，第六章会讲清楚）变得很大。法方程先算 $A^{\\mathsf T}A$，把条件数**平方**了：次数到 10 左右，电脑的约 16 位有效数字就被吃光。QR 直接对 $A$ 动手，误差小好几个数量级。',
            '电脑里用的是"修正的"施密特正交化：每减去一段影子，就用减过的向量去算下一个内积。数学上一模一样，舍入误差却小得多（右图的 QR 就是它）。软件里更常见的是豪斯霍尔德（1958）用反射矩阵做的 QR——下一幕就讲反射。',
          ]);
          const XS = U.range(40).map(i => i / 39);
          const RES = U.range(13).map(i => {
            const d = i + 1, A = XS.map(x => U.range(d + 1).map(j => Math.pow(x, j))), b = LA.mv(A, new Array(d + 1).fill(1));
            const err = x => (x && x.every(isFinite) ? Math.max(1e-16, ...x.map(v => Math.abs(v - 1))) : null);
            const ne = LA.lsq(A, b), sv = LA.svd(A).S;
            return { d, ne: err(ne && ne.x), qr: err(mgsSolve(A, b)), cond: sv[0] / sv[sv.length - 1] };
          });
          let deg = 4;
          const F2 = W.figure(s2.fig, { title: '解出的系数错了多少（对数坐标）', legend: [['accent', '法方程'], ['blue', 'QR']] });
          const lg = v => Math.log10(v);
          const p2 = new Plot(F2.body, {
            xmin: -0.4, xmax: 13.7, ymin: -17.2, ymax: 2.6, height: 270, grid: false, axes: false,
            draw(p) {
              const c = C();
              [-15, -10, -5, 0].forEach(e => {
                p.seg(0.4, e, 13.6, e, { color: c.ink2, width: 1, alpha: e === 0 ? 0.3 : 0.12, glow: false });
                p.tex('ty' + e, e === 0 ? '1' : '10^{' + e + '}', 0.3, e, { ax: 1, size: 11, color: 'muted' });
              });
              RES.forEach(r => p.label(String(r.d), r.d, -16.6, { size: 11, color: c.muted, align: 'center', num: true }));
              p.label('多项式次数 d', 13.6, -15.7, { size: 11, color: c.muted, align: 'right' });
              p.rect(deg - 0.42, -16.1, 0.84, 18.4, { fill: Theme.a('gold', 0.1), color: Theme.a('gold', 0.5), width: 1, glow: false });
              const ptsQ = RES.map(r => [r.d, lg(r.qr)]);
              p.path(ptsQ, { color: c.blue, width: 2.2 });
              ptsQ.forEach(q => p.dot(q[0], q[1], { color: c.blue, r: 3.6 }));
              const ptsN = RES.filter(r => r.ne != null).map(r => [r.d, lg(r.ne)]);
              p.path(ptsN, { color: c.accent, width: 2.2 });
              ptsN.forEach(q => p.dot(q[0], q[1], { color: c.accent, r: 3.6 }));
              RES.filter(r => r.ne == null).forEach(r => { p.label('×', r.d, 1.6, { size: 15, color: c.accent, align: 'center', weight: '700' }); });
              const bad = RES.find(r => r.ne == null);
              if (bad) p.label('解不出', bad.d - 0.3, 0.55, { size: 11, color: c.accent, align: 'left', bg: true });
            },
          });
          const sl = W.slider({ label: '次数 $d$', min: 1, max: 13, step: 1, value: deg, fmt: v => String(Math.round(v)), onInput: v => { deg = Math.round(v); upd2(); } });
          F2.controls.append(sl);
          F2.setCaption('数据按示意的规则生成（系数全是 1），计算是在你的浏览器里实时做的。');
          const ro = W.readouts(s2.fig);
          const rK = W.readout('条件数：$A$ ／ $A^{\\mathsf T}A$', { parent: ro });
          const rN = W.readout('法方程的误差', { parent: ro, color: 'accent' });
          const rQ = W.readout('QR 的误差', { parent: ro, color: 'blue' });
          const sci = v => { if (v == null) return '解不出'; const e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e); return U.tex((m >= 9.95 ? '1' : m.toFixed(1)) + '\\times10^{' + (m >= 9.95 ? e + 1 : e) + '}'); };
          let told = false;
          function upd2() {
            const r = RES[deg - 1];
            rK.set(sci(r.cond) + '　／　' + sci(r.cond * r.cond));
            rN.set(sci(r.ne));
            rQ.set(sci(r.qr));
            if (deg >= 8) {
              ctx.award('c4-qr');
              if (!told) {
                told = true;
                more(ctx, s2.text, W.callout(null, { kind: 'good', title: '条件数的平方', text: '次数 ' + deg + ' 时，$A$ 的条件数约 ' + sci(r.cond) + '，$A^{\\mathsf T}A$ 的约 ' + sci(r.cond * r.cond) + '。电脑的有效数字约 16 位：条件数是多少，误差大约就会被放大多少倍。终章算主成分时也是同样的道理：直接对数据矩阵动手，比先算 $X^{\\mathsf T}X$ 更稳。' }));
              }
            }
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 6 讲解：正交矩阵 ================= */
      {
        id: 'orthmat', kind: 'lesson', title: '转不走的长度：正交矩阵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '施密特正交化交出的 $Q$，列是单位正交基。把 $Q$ 当作一个变换（卷一第三章），它对平面做了什么？哪些量变了，**哪些量不变**？' });
          U.paras(text, [
            '右图矩阵 $M$ 的两列 {k|$\\vec m_1$}、{i|$\\vec m_2$} 可以随意拖。{x|金色}的 F 与向量 $\\vec x$ 是原样，{b|紫色}是 $M$ 作用之后的像；虚线圆是单位圆，紫色椭圆是它的像。',
            '随手拖，F 会被拉长、压扁、歪斜。按"化成正交"——对两列做施密特正交化：像立刻和原样一样大、一样正，只是转了一个角度（或者翻了个面）。',
          ]);
          W.keybox(text, {
            title: '正交矩阵', tex: 'Q^{\\mathsf T}Q=I\\quad\\Longleftrightarrow\\quad Q^{-1}=Q^{\\mathsf T}',
            note: '$Q^{\\mathsf T}Q$ 的第 $(i,j)$ 格就是第 $i$ 列与第 $j$ 列的内积：列单位正交 ⇔ 对角线是 1、其余是 0。于是 $(Q\\vec x)\\cdot(Q\\vec y)=\\vec x^{\\mathsf T}Q^{\\mathsf T}Q\\,\\vec y=\\vec x\\cdot\\vec y$：内积不变，所以长度、角度都不变。',
          });
          U.paras(text, [
            '二维的正交矩阵只有两种：行列式为 $+1$ 的是**旋转**（卷一第四章的 $R_\\theta$），为 $-1$ 的是**反射**（照镜子）。按"翻面"在两者之间切换。',
            '求逆不用消元：$Q^{-1}=Q^{\\mathsf T}$，转置一下就是——按原来的角度倒着转回去。',
            '三维里也一样：正交矩阵是绕某根轴的旋转，或者再加一次镜面反射。终章最后一步的"普氏旋转"，就是找一个正交矩阵，把主成分散点转到和真实地图最贴合。',
          ]);
          let c1 = [1.3, 0.4], c2 = [0.45, 1.15], x = [1.15, -0.55];
          const Mm = () => [[c1[0], c2[0]], [c1[1], c2[1]]];
          const isOrth = () => Math.abs(LA.norm(c1) - 1) < 0.02 && Math.abs(LA.norm(c2) - 1) < 0.02 && Math.abs(LA.dot(c1, c2)) < 0.02;
          const F = W.figure(fig, { title: '$M$ 对平面做了什么', legend: [['blue', '$\\vec m_1$'], ['green', '$\\vec m_2$'], ['gold', '原样'], ['violet', '像']] });
          const p = new Plot(F.body, {
            xmin: -2.7, xmax: 2.7, ymin: -2.05, ymax: 2.2, equal: true, grid: true, axes: false, height: 320,
            draw(p) {
              const c = C(), M = Mm();
              p.circle(0, 0, 1, { color: c.ink2, width: 1.2, alpha: 0.5, dash: [3, 4] });
              const E = U.range(97).map(k => LA.mv(M, [Math.cos(k / 96 * TAU), Math.sin(k / 96 * TAU)]));
              p.path(E, { color: c.violet, width: 1.6, alpha: 0.8 });
              fShape(p, LA.eye(2), { color: 'gold', fillAlpha: 0.08, dash: [4, 3], alpha: 0.85 });
              fShape(p, M, { color: 'violet' });
              const mx = LA.mv(M, x);
              p.vec(0, 0, x[0], x[1], { color: c.gold, width: 2.4 });
              p.vec(0, 0, mx[0], mx[1], { color: c.violet, width: 2.6 });
              p.vec(0, 0, c1[0], c1[1], { color: c.blue, width: 3.2 });
              p.vec(0, 0, c2[0], c2[1], { color: c.green, width: 3.2 });
              p.tex('lx', '\\cx{\\vec x}', x[0], x[1], { dx: 10, dy: 8, ax: 0, ay: 0, size: 14 });
              p.tex('lmx', '\\cb{M\\vec x}', mx[0], mx[1], { dx: 10, dy: -6, ax: 0, ay: 1, size: 14, bg: true });
              p.tex('lc1', '\\ck{\\vec m_1}', c1[0], c1[1], { dx: 8, dy: 12, ax: 0, ay: 0, size: 14 });
              p.tex('lc2', '\\ci{\\vec m_2}', c2[0], c2[1], { dx: -8, dy: -6, ax: 1, ay: 1, size: 14 });
              if (isOrth()) {
                corner2(p, [0, 0], c1, c2, 0.16, { alpha: 0.8 });
                p.labelPx(LA.det(M) > 0 ? '旋转' : '反射', p.W - 14, 20, { align: 'right', size: 13, color: c.violet, bg: true });
              }
            },
          });
          /* 拖动时：长度接近 1 就吸到 1，接近垂直就吸成垂直 */
          const clampC = (a, b) => [U.clamp(a, -2.4, 2.4), U.clamp(b, -1.9, 2.0)];
          function snap1(v) { const L0 = LA.norm(v); return Math.abs(L0 - 1) < 0.06 ? LA.scale(v, 1 / L0) : v; }
          function snap2(v) {
            v = snap1(v);
            if (Math.abs(LA.norm(c1) - 1) < 1e-9) for (const s of [1, -1]) { const w = [-s * c1[1], s * c1[0]]; if (LA.norm(LA.sub(v, w)) < 0.1) return w; }
            return v;
          }
          const okC = (v, o) => LA.norm(v) > 0.3 && Math.abs(cross2(v, o)) > 0.12;
          p.handle({ get: () => c1, color: 'blue', set: (a, b) => { const v = snap1(clampC(a, b)); if (okC(v, c2)) c1 = v; upd(); } });
          p.handle({ get: () => c2, color: 'green', set: (a, b) => { const v = snap2(clampC(a, b)); if (okC(v, c1)) c2 = v; upd(); } });
          p.handle({ get: () => x, color: 'gold', set: (a, b) => { x = clampC(a, b); if (LA.norm(x) < 0.2) x = LA.scale(unit(x.every(v => v === 0) ? [1, 0] : x), 0.2); upd(); } });
          const bG = W.btn('化成正交', () => { const G = LA.gramSchmidt([c1, c2]); c1 = G.Q[0]; c2 = G.Q[1]; upd(); }, { small: true, icon: 'check' });
          const bF = W.btn('翻面', () => { c2 = [-c2[0], -c2[1]]; upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(bG, bF);
          F.setCaption('拖动两列（蓝、绿）与金色的 $\\vec x$。长度接近 1、接近垂直时会自动吸住。');
          const ro = W.readouts(fig);
          ro.classList.add('z3o-ro');
          const rR = W.readout('$|M\\vec x|\\div|\\vec x|$', { parent: ro, color: 'violet' });
          const rT = W.readout('$M^{\\mathsf T}M$', { parent: ro });
          const rD = W.readout('$\\det M$', { parent: ro });
          const rK = W.readout('类型', { parent: ro });
          function upd() {
            const M = Mm(), MtM = LA.mul(LA.T(M), M), d = LA.det(M);
            rR.set(f2(LA.norm(LA.mv(M, x)) / LA.norm(x), 3));
            rT.set(U.tex(texM(MtM, { d: 2 })));
            rD.set(f2(d, 3));
            if (isOrth()) {
              if (d > 0) rK.set('旋转 ' + LA.fmt(Math.atan2(c1[1], c1[0]) / D2R, 1) + '°');
              else rK.set('反射');
              ctx.award('c4-Q');
            } else rK.set('都不是');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 信号处理：用内积听出频率 ================= */
      {
        id: 'fourier', kind: 'world', tag: '信号处理', title: '用内积听出频率',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1807 年，傅里叶（Joseph Fourier）向巴黎的法兰西研究院提交了一篇关于热传导的论文，断言很多周期变化的量都能拆成一串正弦、余弦之和；1822 年，这些想法写进了他的《热的解析理论》。',
            '今天，声音、振动、心电图……常常先拆成频率来看。怎么拆？靠的正是这一章：**不同频率的正弦、余弦互相正交**。',
            '右上是一段示意信号：在 64 个时刻取样，它就是 64 维空间里的一个向量（{x|金点}）。{k|蓝线}是一个"探针"——频率为 $k$ 的正弦或余弦。下面的{b|紫色竖条}是两者**逐点相乘**，全部加起来就是内积。',
            '拖动 $k$：频率不对时，紫条一正一负，几乎完全抵消；频率对上了，紫条整齐地站在同一边，和就很大。再除以 32（探针自己与自己的内积），就是这个频率"含多少"。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: [
            '在这 64 个点上，频率 0 到 32 的余弦与 1 到 31 的正弦一共 64 个，两两正交——一组正交基。读坐标就是做内积：这就是**离散傅里叶变换**。',
            '1965 年库利与图基发表的**快速傅里叶变换**（FFT）把这一整套内积的计算量从约 $N^2$ 次乘法降到约 $N\\log_2N$ 次；今天的手机、音响、医疗仪器里都在跑它。',
          ] });
          const N = 64, KMAX = 12;
          let seed = 7, sig = null, k = 1, type = 'sin';
          const found = new Map();
          let told = false;
          function gen() {
            const R = LA.rng(seed), ks = [];
            while (ks.length < 3) { const kk = 1 + Math.floor(R() * KMAX); if (!ks.includes(kk)) ks.push(kk); }
            const comps = ks.map(kk => ({ k: kk, type: R() < 0.5 ? 'sin' : 'cos', a: Math.round((0.55 + 0.45 * R()) * 20) / 20 }));
            const f = U.range(N).map(n => comps.reduce((s, cp) => s + cp.a * (cp.type === 'sin' ? Math.sin : Math.cos)(TAU * cp.k * n / N), 0) + 0.1 * LA.gauss(R));
            sig = { comps, f };
            found.clear();
          }
          gen();
          const probe = (kk, ty, t) => (ty === 'sin' ? Math.sin : Math.cos)(TAU * kk * t);
          const ipNow = () => sig.f.reduce((s, v, n) => s + v * probe(k, type, n / N), 0);
          const YT = 2.6, ST = 0.5, YB = -0.75, SB = 0.42;
          const F = W.figure(fig, { title: '信号、探针与逐点乘积（示意）', legend: [['gold', '信号'], ['blue', '探针'], ['violet', '逐点乘积']] });
          const p = new Plot(F.body, {
            xmin: -0.03, xmax: 1.03, ymin: -2.05, ymax: 4.25, height: 250, grid: false, axes: false,
            draw(p) {
              const c = C(), f = sig.f, w = 0.62 / N;
              p.seg(0, YT, 1, YT, { color: c.ink2, width: 1, alpha: 0.25, glow: false });
              p.seg(0, YB, 1, YB, { color: c.ink2, width: 1, alpha: 0.3, glow: false });
              p.fn(t => YT + ST * probe(k, type, t), { color: c.blue, width: 1.8, from: 0, to: (N - 1) / N, alpha: 0.9 });
              p.path(f.map((v, n) => [n / N, YT + ST * v]), { color: c.gold, width: 1, alpha: 0.4, glow: false });
              f.forEach((v, n) => p.dot(n / N, YT + ST * v, { color: c.gold, r: 2.4, glow: false, ring: 0 }));
              f.forEach((v, n) => { const h = SB * v * probe(k, type, n / N); if (Math.abs(h) > 1e-4) p.rect(n / N - w / 2, YB, w, h, { fill: c.violet, fillAlpha: 0.75, stroke: false }); });
              p.labelPx('信号与探针', 10, 14, { size: 11.5, color: c.muted });
              p.labelPx('逐点相乘', 10, p.Y(YB + 1.15), { size: 11.5, color: c.muted });
              p.labelPx((type === 'sin' ? 'sin' : 'cos') + '(2π·' + k + '·t)', p.W - 10, 14, { size: 12, color: c.blue, align: 'right', mono: true });
            },
          });
          const ps = new Plot(F.body, {
            xmin: 0.35, xmax: KMAX + 0.65, ymin: -0.24, ymax: 1.18, height: 92, grid: false, axes: false,
            draw(p) {
              const c = C();
              p.seg(0.5, 0, KMAX + 0.5, 0, { color: c.ink2, width: 1, alpha: 0.4, glow: false });
              for (let kk = 1; kk <= KMAX; kk++) {
                p.label(String(kk), kk, -0.13, { size: 10.5, color: kk === k ? c.gold : c.muted, align: 'center', num: true });
                ['cos', 'sin'].forEach((ty, s) => {
                  const x0 = kk - 0.33 + s * 0.34, v = found.get(ty + kk);
                  if (kk === k && ty === type) p.rect(x0 - 0.02, 0, 0.32, 1.12, { fill: Theme.a('gold', 0.12), color: Theme.a('gold', 0.6), width: 1, glow: false });
                  if (v != null) p.rect(x0, 0, 0.28, Math.min(1.1, Math.abs(v)), { fill: c.violet, fillAlpha: s ? 0.85 : 0.5, stroke: false });
                });
              }
              p.labelPx('频谱：每个 k 左 cos、右 sin（探过的才显示）', 8, 9, { size: 10.5, color: c.muted });
            },
          });
          const seg = W.seg([{ label: '正弦', value: 'sin' }, { label: '余弦', value: 'cos' }], { value: type, onChange: v => { type = v; upd(); } });
          const sl = W.slider({ label: '频率 $k$', min: 1, max: KMAX, step: 1, value: k, fmt: v => String(Math.round(v)), onInput: v => { k = Math.round(v); upd(); } });
          const bN = W.btn('换一段', () => { seed++; gen(); upd(); }, { small: true, icon: 'refresh', kind: 'quiet' });
          F.controls.append(seg, sl, bN);
          const ro = W.readouts(fig);
          const rS = W.readout('逐点相乘再相加', { parent: ro, color: 'violet' });
          const rC = W.readout('÷ 32 = 系数', { parent: ro, color: 'violet' });
          const rF = W.readout('已找到的成分', { parent: ro, color: 'gold' });
          function upd() {
            const S = ipNow(), cf = S / (N / 2);
            found.set(type + k, cf);
            const hits = sig.comps.filter(cp => { const v = found.get(cp.type + cp.k); return v != null && Math.abs(v) > 0.3; });
            rS.set(f2(S, 2));
            rC.set(f2(cf, 2));
            rF.set(hits.length + ' / 3');
            if (hits.length === 3 && !told) {
              told = true;
              const desc = sig.comps.slice().sort((a, b) => a.k - b.k).map(cp => cp.a.toFixed(2) + (cp.type === 'sin' ? ' sin' : ' cos') + '(2π·' + cp.k + '·t)').join(' + ');
              more(ctx, text, W.callout(null, { kind: 'good', title: '三个成分都找到了', text: '这段信号是 $' + desc.replace(/π/g, '\\pi ').replace(/·/g, '\\cdot ') + '$，再加一点噪声。每个系数都是一次内积，彼此毫不干扰——因为探针互相垂直。噪声在每个方向上只分到一点点，所以别的系数都接近 0。' }));
            }
            p.request(); ps.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 图像压缩：JPEG ================= */
      {
        id: 'jpeg', kind: 'world', tag: '图像压缩', title: 'JPEG：64 个余弦图案',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '手机拍的照片，大多存成 JPEG 格式（1992 年定下的国际标准）。一张 1200 万像素的照片，原始数据约 36 MB（每个像素红、绿、蓝各 1 个字节），存成 JPEG 往往只有几 MB。',
            '秘诀之一：把图切成 8×8 的小块。每一块 64 个灰度值，是 64 维空间里的一个向量；换一组基来写它——**64 个互相正交的余弦图案**（右边第三格），叫离散余弦变换（DCT），1974 年由艾哈迈德等人提出。',
            '坐标照例是内积，基是单位正交的，所以平方和不变：图的"能量"一点不少，只是重新分配。平缓的小块，能量几乎全集中在左上角那几个低频图案上；右下角的高频图案管细碎的纹理，系数往往很小，可以粗略记录、甚至丢掉。',
            '拖动滑块：每一块只留 Z 字形顺序（从左上往右下斜着走）的前 $k$ 个系数。点左边的图可以选一块，第三格里的紫点越大，表示这一块用到那个图案越多。',
          ]);
          W.callout(text, { kind: 'world', title: '真实的 JPEG', text: [
            '系数并不是简单地"留前 $k$ 个"：每个系数除以"量化表"里的一个数再取整，高频除以大数，大多变成 0，再把一长串 0 压得很短。彩色照片先换成"亮度 + 两个色差"——亮度就是第二章的灰度投影——色差可以记得更粗。',
            '这里的线性代数：正交基、坐标就是内积、丢掉小坐标。第七章的低秩近似是同一个思路的升级版：连基也按数据量身定做。',
          ] });
          /* DCT 的余弦表与 Z 字形顺序 */
          const CT = U.range(8).map(u => U.range(8).map(x => (u ? Math.sqrt(2 / 8) : Math.sqrt(1 / 8)) * Math.cos((2 * x + 1) * u * Math.PI / 16)));
          const ZZ = [];
          for (let s = 0; s <= 14; s++) {
            const rows = [];
            for (let i = Math.max(0, s - 7); i <= Math.min(s, 7); i++) rows.push(i);
            if (s % 2 === 0) rows.reverse();
            rows.forEach(i => ZZ.push([i, s - i]));               // [行 v, 列 u]
          }
          const BZ = ZZ.map(([v, u]) => { const b = new Float64Array(64); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) b[y * 8 + x] = CT[v][y] * CT[u][x]; return b; });
          /* 两张 64×64 的示意图：程序画出来的风景、文字 */
          function sceneImg() {
            const g = new Float64Array(64 * 64);
            for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
              let v = 0.9 - 0.32 * y / 64;
              if (Math.hypot(x - 47, y - 13) < 7) v = 0.99;
              const ridge = 33 + 6 * Math.sin(x / 6.5) + 3 * Math.sin(x / 2.7 + 1);
              if (y > ridge) v = 0.42 - 0.08 * (y - ridge) / 30;
              if (y > 50) v = 0.24 + (((x >> 1) + (y >> 1)) % 2 ? 0.1 : 0);
              if (x >= 9 && x < 27 && y >= 38 && y < 57) v = 0.86;
              if (y >= 28 && y < 38 && Math.abs(x - 18) <= (y - 27)) v = 0.12;
              if (x >= 13 && x < 18 && y >= 42 && y < 48) v = 0.1;
              if (x >= 20 && x < 24 && y >= 47 && y < 57) v = 0.3;
              g[y * 64 + x] = v;
            }
            return g;
          }
          function textImg() {
            const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
            const g2 = cv.getContext('2d');
            g2.fillStyle = '#fff'; g2.fillRect(0, 0, 64, 64);
            g2.fillStyle = '#000'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
            g2.font = '700 27px "Noto Serif SC", "Songti SC", serif'; g2.fillText('纵横', 32, 19);
            g2.font = '700 26px KaTeX_Main, "Times New Roman", serif'; g2.fillText('QR', 32, 47);
            const d = g2.getImageData(0, 0, 64, 64).data, g = new Float64Array(64 * 64);
            for (let i = 0; i < 64 * 64; i++) g[i] = 0.08 + 0.86 * (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 765;
            return g;
          }
          const IMGS = { scene: sceneImg(), text: textImg() };
          let which = 'scene', k = 6, sel = { scene: [5, 2], text: [1, 3] }, coef = null;
          const mk = () => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; return cv; };
          const offO = mk(), offR = mk(), offB = mk();
          const put = (cv, g) => {
            const cx = cv.getContext('2d'), im = cx.createImageData(64, 64);
            for (let i = 0; i < 4096; i++) { const v = Math.round(U.clamp(g[i], 0, 1) * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
            cx.putImageData(im, 0, 0);
          };
          (function () { const g = new Float64Array(4096); ZZ.forEach(([v, u], z) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) g[(v * 8 + y) * 64 + u * 8 + x] = 0.5 + 0.5 * BZ[z][y * 8 + x] / 0.25; }); put(offB, g); })();
          function analyze() {
            const g = IMGS[which];
            coef = [];
            for (let by = 0; by < 8; by++) for (let bx = 0; bx < 8; bx++) {
              const blk = new Float64Array(64);
              for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) blk[y * 8 + x] = g[(by * 8 + y) * 64 + bx * 8 + x];
              coef.push(BZ.map(b => { let s = 0; for (let i = 0; i < 64; i++) s += b[i] * blk[i]; return s; }));
            }
            put(offO, g);
          }
          let rms = 0;
          function rebuild() {
            const g = IMGS[which], out = new Float64Array(4096);
            let se = 0;
            coef.forEach((cf, bi) => {
              const by = Math.floor(bi / 8), bx = bi % 8, blk = new Float64Array(64);
              for (let z = 0; z < k; z++) { const a = cf[z], b = BZ[z]; for (let i = 0; i < 64; i++) blk[i] += a * b[i]; }
              for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const idx = (by * 8 + y) * 64 + bx * 8 + x; out[idx] = blk[y * 8 + x]; se += (out[idx] - g[idx]) ** 2; }
            });
            rms = Math.sqrt(se / 4096) * 255;
            put(offR, out);
          }
          analyze(); rebuild();
          let lay = null;
          const F = W.figure(fig, { title: '每块只留 $k$ 个系数（示意图）', legend: [['gold', '选中的一块'], ['violet', '这一块用到的图案']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 250, grid: false, axes: false,
            draw(p) {
              const c = C(), gap = 14, S = Math.min((p.W - gap * 4) / 3, p.H - 44), y0 = 30 + Math.max(0, (p.H - 44 - S) / 2);
              const xs = [0, 1, 2].map(i => gap + i * (S + gap) + Math.max(0, (p.W - gap * 4 - 3 * S) / 2));
              lay = { S, y0, xs };
              p.px(cx => {
                cx.imageSmoothingEnabled = false;
                cx.drawImage(offO, xs[0], y0, S, S); cx.drawImage(offR, xs[1], y0, S, S); cx.drawImage(offB, xs[2], y0, S, S);
                // 第三格：丢掉的图案压暗，格线
                const cs = S / 8;
                cx.fillStyle = 'rgba(8,10,14,0.72)';
                ZZ.forEach(([v, u], z) => { if (z >= k) cx.fillRect(xs[2] + u * cs, y0 + v * cs, cs, cs); });
                cx.strokeStyle = 'rgba(8,10,14,0.9)'; cx.lineWidth = 1;
                for (let i = 1; i < 8; i++) { cx.beginPath(); cx.moveTo(xs[2] + i * cs, y0); cx.lineTo(xs[2] + i * cs, y0 + S); cx.moveTo(xs[2], y0 + i * cs); cx.lineTo(xs[2] + S, y0 + i * cs); cx.stroke(); }
                // 选中的这一块用到各个图案的多少（紫点面积 ∝ 系数平方）
                const [sr, sc] = sel[which], cf = coef[sr * 8 + sc];
                const mx = Math.max(1e-9, ...cf.slice(1).map(Math.abs));
                cx.fillStyle = c.violet;
                ZZ.forEach(([v, u], z) => {
                  if (!z) return;
                  const r = Math.sqrt(Math.abs(cf[z]) / mx) * cs * 0.36;
                  if (r < 0.6) return;
                  cx.globalAlpha = z < k ? 0.95 : 0.4;
                  cx.beginPath(); cx.arc(xs[2] + (u + 0.5) * cs, y0 + (v + 0.5) * cs, r, 0, TAU); cx.fill();
                });
                cx.globalAlpha = 1;
                cx.strokeStyle = c.gold; cx.lineWidth = 2;
                [0, 1].forEach(i => cx.strokeRect(xs[i] + sc * cs + 0.5, y0 + sr * cs + 0.5, cs - 1, cs - 1));
              });
              const ttl = ['原图（64×64，示意）', '每块只留前 ' + k + ' 个', '64 个余弦图案'];
              ttl.forEach((t, i) => p.labelPx(t, xs[i] + S / 2, y0 - 13, { size: 11.5, color: c.ink2, align: 'center' }));
            },
          });
          p.pointer({ down: (wx, wy) => {
            if (!lay) return false;
            const px = p.X(wx), py = p.Y(wy), cs = lay.S / 8;
            for (const i of [0, 1]) {
              const cx = Math.floor((px - lay.xs[i]) / cs), cy = Math.floor((py - lay.y0) / cs);
              if (cx >= 0 && cx < 8 && cy >= 0 && cy < 8) { sel[which] = [cy, cx]; p.request(); return true; }
            }
            return false;
          } });
          const seg = W.seg([{ label: '风景', value: 'scene' }, { label: '文字', value: 'text' }], { value: which, onChange: v => { which = v; analyze(); rebuild(); upd(); } });
          const sl = W.slider({ label: '每块保留 $k$', min: 1, max: 64, step: 1, value: k, fmt: v => Math.round(v) + ' / 64', onInput: v => { k = Math.round(v); rebuild(); upd(); } });
          F.controls.append(seg, sl);
          F.setCaption('点左边两格里的任一小块，看它的系数。');
          const ro = W.readouts(fig);
          const rK = W.readout('每块保留的系数', { parent: ro, color: 'violet' });
          const rM = W.readout('数据量（相对原图）', { parent: ro });
          const rE = W.readout('误差（0–255 灰度，均方根）', { parent: ro, color: 'accent' });
          function upd() {
            rK.set(k + ' 个');
            rM.set(Math.round(k / 64 * 100) + '%');
            rE.set(f2(rms, 1));
            p.request();
          }
          upd();
          // 字体加载完后，文字图重画一遍
          if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (p._dead) return; IMGS.text = textImg(); if (which === 'text') { analyze(); rebuild(); upd(); } });
        },
      },

      /* ================= 9 应用 · 导航 · 通信：GPS 怎样认出每颗卫星 ================= */
      {
        id: 'cdma', kind: 'world', tag: '导航 · 通信', title: '回到卷一：GPS 怎样认出每颗卫星',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '卷一的手机要同时收听好几颗卫星。可所有 GPS 卫星都在**同一个频率**（1575.42 MHz）上广播，信号叠在一起；到达地面时，它们比背景噪声还弱。手机怎么从这团杂音里认出每一颗？',
            '答案是内积。每颗卫星有自己的一串"伪随机码"（C/A 码）：1023 个 $+1$、$-1$（叫码片），每毫秒重复一遍。不同卫星的码**几乎正交**；一串码只和对齐了的自己，内积才很大。',
            '右图的接收信号由三颗卫星（PRN 2、5、7，示意）的码叠成：各乘上自己的数据位（$+1$ 或 $-1$）、各自延迟一段，再加上很强的噪声——上面那条金线，看不出任何规律。',
            '选一颗卫星的码，拖动"平移"，把它沿时间挪动；下面画出每个平移量下的内积（÷ 1023）。码对上的那一刻，1023 个码片整齐地叠起来；噪声和别的卫星却东一下西一下，加起来只剩一点点。',
            '峰的位置告诉你码延迟了多少——信号走了多久，也就是卷一的伪距；峰朝上还是朝下，读出数据位。再选 PRN 9：天上没有它，整条曲线都是平的。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的码是真的', text: [
            '这些码按 GPS 的接口规范（IS-GPS-200）生成：两个 10 级移位寄存器，每颗卫星选不同的抽头（这种码叫戈尔德码，1967）。两颗不同卫星的码，不论怎样平移，内积只可能是 $-65$、$-1$ 或 $63$——最多是自相关峰 1023 的 6.4%。',
          ] });
          W.callout(text, { kind: 'world', title: '比噪声还弱也不怕', text: [
            '1023 个码片相加，信号整齐地叠成 1023 倍，噪声却只叠起约 $\\sqrt{1023}\\approx32$ 倍：比背景噪声还弱的信号就这样被"捞"了出来。每个码片约 1 微秒，光走约 293 米；码每 1 毫秒重复一次，所以峰的位置只给出不足 300 千米的"零头"，整数部分靠导航电文里的时间来补。',
          ] });
          U.paras(text, ['同样的想法叫**码分多址**（CDMA）：不同的用户用互相近似正交的码，在同一个频率上同时说话——第三代移动通信就建立在它上面。']);
          const PRNS = [2, 5, 7, 9], SKY = { 2: 317, 5: 742, 7: 105 };
          let bits = { 2: 1, 5: -1, 7: 1 }, prn = 2, shift = 0, seed = 11;
          let rx = null, corr = {};
          function build() {
            const R = LA.rng(seed);
            rx = new Float64Array(1023);
            for (let i = 0; i < 1023; i++) rx[i] = 2.5 * LA.gauss(R);
            Object.keys(SKY).forEach(s => { const cd = caCode(+s), d = SKY[s], b = bits[s]; for (let i = 0; i < 1023; i++) rx[i] += b * cd[(i - d + 1023) % 1023]; });
            corr = {};
            PRNS.forEach(pr => {
              const cd = caCode(pr), out = new Float64Array(1023);
              for (let s = 0; s < 1023; s++) { let t = 0; for (let i = 0; i < 1023; i++) t += rx[i] * cd[(i - s + 1023) % 1023]; out[s] = t / 1023; }
              corr[pr] = out;
            });
          }
          build();
          const peak = pr => { const c0 = corr[pr]; let best = 0; for (let s = 1; s < 1023; s++) if (Math.abs(c0[s]) > Math.abs(c0[best])) best = s; return best; };
          const NV = 60;
          const F = W.figure(fig, { title: '同一个频率上的三颗卫星（码是真的，延迟与数据位是示意）', legend: [['gold', '接收信号'], ['blue', '本地的码']] });
          const pt = new Plot(F.body, {
            xmin: -0.5, xmax: NV + 0.5, ymin: -2.5, ymax: 3.1, height: 120, grid: false, axes: false,
            draw(p) {
              const c = C(), cd = caCode(prn);
              const step = (vals, y0, sc, col, al) => {
                const pts = [];
                vals.forEach((v, i) => { pts.push([i, y0 + sc * v], [i + 1, y0 + sc * v]); });
                p.path(pts, { color: col, width: 1.4, alpha: al, glow: false });
              };
              step(U.range(NV).map(i => rx[i]), 1.4, 0.12, c.gold, 0.9);
              step(U.range(NV).map(i => cd[(i - shift + 1023) % 1023]), -1.35, 0.72, c.blue, 0.95);
              p.labelPx('收到的信号（前 60 个码片）', 8, 10, { size: 11, color: c.muted });
              p.labelPx('PRN ' + prn + ' 的码，平移 ' + shift + ' 个码片', 8, p.Y(-0.25), { size: 11, color: c.muted });
            },
          });
          const pc = new Plot(F.body, {
            xmin: -25, xmax: 1048, ymin: -1.18, ymax: 1.22, height: 170, grid: false, axes: false,
            draw(p) {
              const c = C(), c0 = corr[prn], pk = peak(prn);
              p.seg(0, 0, 1022, 0, { color: c.ink2, width: 1, alpha: 0.35, glow: false });
              [-1, 1].forEach(v => { p.seg(0, v, 1022, v, { color: c.ink2, width: 1, dash: [3, 5], alpha: 0.2 }); p.label(v > 0 ? '+1' : '−1', -6, v, { size: 10, color: c.muted, align: 'right', num: true }); });
              p.seg(shift, -1.12, shift, 1.12, { color: c.gold, width: 1.2, alpha: 0.75, dash: [4, 3] });
              p.path(Array.from(c0, (v, s) => [s, v]), { color: c.blue, width: 1.2, glow: false });
              if (Math.abs(c0[pk]) > 0.5) {
                p.dot(pk, c0[pk], { color: c.blue, r: 4 });
                p.label('峰：平移 ' + pk, pk + (pk > 800 ? -14 : 14), c0[pk] * 0.86, { size: 11.5, color: c.blue, align: pk > 800 ? 'right' : 'left', bg: true });
              }
              p.dot(shift, c0[shift], { color: c.gold, r: 4 });
              p.labelPx('内积 ÷ 1023（横轴：平移多少个码片，0–1022）', 8, 10, { size: 11, color: c.muted });
            },
          });
          pc.pointer({ down: x => { setShift(Math.round(U.clamp(x, 0, 1022))); return true; }, move: (x, y, down) => { if (down) setShift(Math.round(U.clamp(x, 0, 1022))); } });
          const seg = W.seg(PRNS.map(v => ({ label: 'PRN ' + v, value: v })), { value: prn, onChange: v => { prn = v; upd(); } });
          seg.classList.add('z3o-seg');
          const sl = W.slider({ label: '平移', min: 0, max: 1022, step: 1, value: shift, fmt: v => String(Math.round(v)), onInput: v => setShift(Math.round(v)) });
          const bB = W.btn('换数据位', () => { Object.keys(bits).forEach(s => { bits[s] = Math.random() < 0.5 ? -1 : 1; }); seed++; build(); upd(); }, { small: true, icon: 'refresh', kind: 'quiet' });
          F.controls.append(seg, sl, bB);
          function setShift(s) { shift = s; if (sl.value !== s) sl.value = s; upd(); }
          const ro = W.readouts(fig);
          const rN = W.readout('此刻的内积 ÷ 1023', { parent: ro, color: 'gold' });
          const rP = W.readout('最高的峰', { parent: ro, color: 'blue' });
          const rB = W.readout('读出的数据位', { parent: ro });
          const rD = W.readout('延迟 × 293 米', { parent: ro });
          const hit = new Set();
          let told = false;
          function upd() {
            const c0 = corr[prn], pk = peak(prn), has = Math.abs(c0[pk]) > 0.5;
            rN.set(f2(c0[shift], 3));
            rP.set(has ? '平移 ' + pk + '（' + f2(c0[pk], 2) + '）' : '没有峰（' + f2(c0[pk], 2) + '）');
            rB.set(has ? (c0[pk] > 0 ? '+1' : '−1') : '—');
            rD.set(has ? '≈ ' + LA.fmt(pk * 0.29305, 1) + ' 千米（零头）' : '天上没有这颗');
            if (has && shift === pk) hit.add(prn);
            if (hit.size >= 3 && !told) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '三颗卫星都分开了', text: '同一段信号，同一个频率，分别和三串几乎正交的码做内积，就得到三颗卫星各自的延迟与数据位。卷一里解出位置用的那几个伪距，就是这样一颗一颗"认"出来的。' }));
            }
            pt.request(); pc.request();
          }
          upd();
        },
      },

      /* ================= 10 趣题：旋转、反射，还是都不是？ ================= */
      {
        id: 'checkQ', kind: 'puzzle', title: '旋转、反射，还是都不是？',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六个矩阵。先只看数字猜：它是**旋转**、**反射**，还是**都不是**？选好之后，右图才画出它对字母 F 与单位圆做了什么。',
            '提示：先查两列是不是单位正交（长度都是 1、内积为 0）；是的话，再看行列式的符号。',
            '小心几个陷阱：行列式等于 1 的，不一定是旋转；看上去"翻过来"的，也不一定是反射。',
          ]);
          const MS = [
            { M: [[0.6, -0.8], [0.8, 0.6]], ans: 'rot', why: '两列单位正交，行列式 $+1$：旋转约 53.1°（$\\cos\\theta=0.6$）。' },
            { M: [[0, 1], [1, 0]], ans: 'ref', why: '交换两个坐标：关于直线 $y=x$ 的反射，行列式 $-1$。' },
            { M: [[1, 1], [0, 1]], ans: 'none', why: '行列式是 1，可第二列 $(1,1)$ 长度是 $\\sqrt2$：剪切，不保长度。' },
            { M: [[-1, 0], [0, -1]], ans: 'rot', why: '看着像"翻过来"，其实是转 180°：行列式 $(-1)(-1)=+1$。F 没有被照镜子。' },
            { M: [[0.8, 0.6], [0.6, -0.8]], ans: 'ref', why: '两列单位正交，行列式 $-0.64-0.36=-1$：反射（镜子沿着与横轴成约 18.4° 的直线）。' },
            { M: [[2, 0], [0, 0.5]], ans: 'none', why: '行列式又是 1——面积不变，可长度变了：横向拉长 2 倍、纵向压成一半。' },
          ];
          const NAME = { rot: '旋转', ref: '反射', none: '都不是' };
          let cur = 0, score = 0;
          const res = MS.map(() => null);
          const F = W.figure(fig, { title: '先猜，再看', legend: [['gold', '原样'], ['violet', '像']] });
          const chips = el('div', { class: 'z3o-chips' });
          F.body.appendChild(chips);
          const chipEls = MS.map((m, i) => {
            const b = el('button', { type: 'button', class: 'z3o-chip', html: U.tex(texM(m.M, { d: 1 }).replace(/\.0(?=[&\\}])/g, '')) });
            b.addEventListener('click', () => { cur = i; upd(); });
            chips.appendChild(b);
            return b;
          });
          const p = new Plot(F.body, {
            xmin: -2.3, xmax: 2.3, ymin: -1.75, ymax: 1.85, equal: true, grid: true, axes: false, height: 250,
            draw(p) {
              const c = C(), m = MS[cur];
              p.circle(0, 0, 1, { color: c.ink2, width: 1.2, alpha: 0.45, dash: [3, 4] });
              fShape(p, LA.eye(2), { color: 'gold', fillAlpha: 0.12, dash: res[cur] ? [4, 3] : null });
              if (res[cur]) {
                const E = U.range(97).map(k => LA.mv(m.M, [Math.cos(k / 96 * TAU), Math.sin(k / 96 * TAU)]));
                p.path(E, { color: c.violet, width: 1.6, alpha: 0.8 });
                fShape(p, m.M, { color: 'violet' });
                p.labelPx(NAME[m.ans] + ' · det = ' + LA.fmt(LA.det(m.M), 2), p.W - 12, 18, { align: 'right', size: 12.5, color: c.violet, bg: true });
              } else {
                p.texPx('big', texM(m.M, { d: 1 }).replace(/\.0(?=[&\\}])/g, ''), p.W - 14, 14, { ax: 1, ay: 0, size: 18 });
                p.labelPx('先猜一猜', p.W - 14, p.H - 18, { align: 'right', size: 12, color: c.muted });
              }
            },
          });
          const btns = ['rot', 'ref', 'none'].map(k => W.btn(NAME[k], () => answer(k), { small: true }));
          const info = el('span', { class: 'small muted' });
          F.controls.append(...btns, info);
          const ro = W.readouts(fig);
          const rS = W.readout('得分', { parent: ro, color: 'gold' });
          function answer(k) {
            if (res[cur]) return;
            const ok = k === MS[cur].ans;
            res[cur] = ok ? 'ok' : 'no';
            if (ok) score++;
            F.setCaption((ok ? '**对了。**' : '**是' + NAME[MS[cur].ans] + '。**') + MS[cur].why);
            const nx = res.findIndex(r => !r);
            upd();
            if (nx < 0) finish();
          }
          function finish() {
            ctx.complete();
            more(ctx, text, W.callout(null, { kind: score >= 5 ? 'good' : 'think', title: '答对 ' + score + ' / 6', text: [
              '判断正交矩阵只看一件事：$Q^{\\mathsf T}Q=I$，也就是两列单位正交。行列式只能区分**哪一种**正交矩阵（$+1$ 旋转、$-1$ 反射），不能代替检查——剪切和伸缩的行列式也可以是 1。',
              '转 180° 和"关于原点对称"是一回事，它是旋转；真正的反射会把 F 照成镜像，左右（或上下）颠倒，怎么转也转不回去。',
            ] }));
          }
          function upd() {
            chipEls.forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('ok', res[i] === 'ok'); b.classList.toggle('no', res[i] === 'no'); });
            btns.forEach(b => { b.disabled = !!res[cur]; });
            info.textContent = res[cur] ? '点上面的矩阵换一个' : '第 ' + (cur + 1) + ' 个：选一种';
            if (!res[cur]) F.setCaption('点上面的矩阵可以换着猜。');
            rS.set(score + ' / ' + res.filter(Boolean).length);
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 高观点：函数也能互相垂直 ================= */
      {
        id: 'functions', kind: 'deep', title: '函数也能互相垂直',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '傅里叶的正弦波、格拉姆拟合用的 $1,x,x^2$，都是**函数**，不是一串数。函数之间也能谈"内积"和"垂直"吗？' });
          U.paras(text, [
            '把函数在 $[-1,1]$ 上取 $N$ 个等距的点，它就成了一个 $N$ 维向量。两个函数**逐点相乘再相加**，再乘上点距 $\\Delta x$（免得点越多、和越大）：$$\\langle f,g\\rangle\\approx\\sum_i f(x_i)\\,g(x_i)\\,\\Delta x.$$',
            '点越来越密，这个和稳定到一个确定的数：右图{b|紫色}部分的面积，上方算正、下方算负（《瞬息》卷二里写作 $\\int_{-1}^{1}f(x)g(x)\\,dx$；这里只要直观）。',
            '换几对函数、拖动点数看看。$1$ 与 $x$ 的乘积一半正、一半负，正好抵消——它们"垂直"。$1$ 与 $x^2$ 就不垂直：和约为 $0.667$。',
            '既然有了内积，就能做施密特正交化。对 $1,x,x^2,x^3$ 一支一支地减去影子：',
          ]);
          W.steps(text, [
            '$1$ 留着。$x$ 在 $1$ 上的影子是 $\\tfrac{\\langle1,x\\rangle}{\\langle1,1\\rangle}=0$：$x$ 本来就垂直于 $1$。',
            '$x^2$：在 $1$ 上的影子 $\\tfrac{\\langle1,x^2\\rangle}{\\langle1,1\\rangle}=\\tfrac{2/3}{2}=\\tfrac13$，在 $x$ 上的影子为 0，剩下 $x^2-\\tfrac13$。',
            '$x^3$：在 $x$ 上的影子 $\\tfrac{\\langle x,x^3\\rangle}{\\langle x,x\\rangle}=\\tfrac{2/5}{2/3}=\\tfrac35$，其余为 0，剩下 $x^3-\\tfrac35x$。',
            '按 $P(1)=1$ 的习惯放大：$P_0=1,\\ P_1=x,\\ P_2=\\tfrac{3x^2-1}{2},\\ P_3=\\tfrac{5x^3-3x}{2}$——**勒让德多项式**，两两正交（右边可以验证）。',
          ], { initial: 1 });
          U.paras(text, [
            '1782 年，勒让德研究椭球体的引力时最先遇到它们；今天它们出现在数值积分、地球重力场的球谐函数等许多地方。',
            '函数组成的空间是**无穷维**的：有无穷多个互相垂直的方向。附卷《空间》会认真对待这件事。',
          ]);
          const POLY = { '1': [1], 'x': [0, 1], 'x^2': [0, 0, 1], 'x^3': [0, 0, 0, 1], 'P_2': [-0.5, 0, 1.5], 'P_3': [0, -1.5, 0, 2.5] };
          const PAIRS = [['1', 'x'], ['1', 'x^2'], ['x', 'x^3'], ['1', 'P_2'], ['x', 'P_3'], ['P_2', 'P_3']];
          const pe = (cf, x) => cf.reduce((s, a, j) => s + a * Math.pow(x, j), 0);
          const exact = (a, b) => { const m = new Array(a.length + b.length - 1).fill(0); a.forEach((u, i) => b.forEach((v, j) => { m[i + j] += u * v; })); return m.reduce((s, cc, j) => s + (j % 2 ? 0 : cc * 2 / (j + 1)), 0); };
          let pi = 0, N = 12;
          const F = W.figure(fig, { title: '逐点相乘再相加', legend: [['blue', '$f$'], ['green', '$g$'], ['violet', '$f\\cdot g$']] });
          const p = new Plot(F.body, {
            xmin: -1.15, xmax: 1.15, ymin: -1.3, ymax: 1.4, height: 290, grid: true, axes: true, ticks: true, xlabel: 'x', ylabel: '',
            draw(p) {
              const c = C(), [fa, fb] = PAIRS[pi], f = POLY[fa], g = POLY[fb], dx = 2 / N;
              for (let i = 0; i < N; i++) {
                const x = -1 + (i + 0.5) * dx, h = pe(f, x) * pe(g, x);
                p.rect(x - dx * 0.43, 0, dx * 0.86, h, { fill: c.violet, fillAlpha: 0.42, color: c.violet, width: 1, alpha: 0.6, glow: false });
              }
              p.fn(x => pe(f, x) * pe(g, x), { color: c.violet, width: 1.4, alpha: 0.75, from: -1, to: 1 });
              p.fn(x => pe(f, x), { color: c.blue, width: 2.4, from: -1, to: 1 });
              p.fn(x => pe(g, x), { color: c.green, width: 2.4, from: -1, to: 1 });
              p.texPx('lf', '\\ck{f=' + fa + '}', 12, 10, { ax: 0, ay: 0, size: 14, bg: true });
              p.texPx('lg', '\\ci{g=' + fb + '}', 12, 36, { ax: 0, ay: 0, size: 14, bg: true });
            },
          });
          const seg = W.seg(PAIRS.map((pr, i) => ({ label: '$' + pr[0] + '$ 与 $' + pr[1] + '$', value: i })), { value: pi, onChange: v => { pi = v; upd(); } });
          seg.classList.add('z3o-seg');
          const sl = W.slider({ label: '点数 $N$', min: 4, max: 120, step: 1, value: N, fmt: v => String(Math.round(v)), onInput: v => { N = Math.round(v); upd(); } });
          F.controls.append(seg, sl);
          const ro = W.readouts(fig);
          const rS = W.readout('$\\sum f g\\,\\Delta x$', { parent: ro, color: 'violet' });
          const rE = W.readout('点无限密时', { parent: ro });
          const rV = W.readout('垂直吗', { parent: ro });
          function upd() {
            const [fa, fb] = PAIRS[pi], f = POLY[fa], g = POLY[fb], dx = 2 / N;
            let s = 0; for (let i = 0; i < N; i++) { const x = -1 + (i + 0.5) * dx; s += pe(f, x) * pe(g, x) * dx; }
            const ex = exact(f, g);
            rS.set(f2(s, 4));
            rE.set(f2(ex, 4));
            rV.set(Math.abs(ex) < 1e-12 ? '垂直' : '不垂直');
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 挑战：正交练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '正交练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：读坐标、认出单位正交基、施密特正交化、正交矩阵，最后回到终极问题。',
            '每道题第一次就答对记一分：6 分 ✦✦✦，4–5 分 ✦✦，其余 ✦。',
          ]);
          const Rm = LA.rot2(50 * D2R);
          const cloud = (() => { const R = LA.rng(4); return U.range(46).map(() => { const a = LA.gauss(R) * 1.0, b = LA.gauss(R) * 0.38; const t = 0.5; return [0.5 + a * Math.cos(t) - b * Math.sin(t), 0.55 + a * Math.sin(t) + b * Math.cos(t)]; }); })();
          const QS = [
            { kind: 'num', title: '读坐标', q: '$\\ck{\\vec q_1}=(0.6,0.8)$、$\\ci{\\vec q_2}=(-0.8,0.6)$ 是单位正交基，$\\cx{\\vec b}=(2,1)$。$\\vec b$ 在 $\\vec q_1$ 方向上的坐标 $=$', ans: 2,
              hint: '坐标就是内积：$\\vec q_1\\cdot\\vec b$。', ansTex: '0.6\\times2+0.8\\times1=2',
              sol: '$\\vec q_1\\cdot\\vec b=0.6\\times2+0.8\\times1=2$。右图：$\\vec b$ 在 $\\vec q_1$ 上的影子正好是 $2\\vec q_1=(1.2,1.6)$。',
              draw(p, rev) {
                const c = C(), q1 = [0.6, 0.8], q2 = [-0.8, 0.6], b = [2, 1];
                p.seg(-2 * q1[0], -2 * q1[1], 3.2 * q1[0], 3.2 * q1[1], { color: c.blue, width: 1, alpha: 0.35, glow: false });
                p.vec(0, 0, q1[0], q1[1], { color: c.blue, width: 3 }); p.vec(0, 0, q2[0], q2[1], { color: c.green, width: 3 });
                p.vec(0, 0, b[0], b[1], { color: c.gold, width: 2.6 });
                p.tex('q1b', '\\cx{\\vec b}', b[0], b[1], { dx: 10, ax: 0, size: 15 });
                p.tex('q1q', '\\ck{\\vec q_1}', q1[0], q1[1], { dx: 10, ax: 0, size: 14 });
                p.tex('q1r', '\\ci{\\vec q_2}', q2[0], q2[1], { dx: -8, ax: 1, size: 14 });
                if (rev) {
                  p.vec(0, 0, 1.2, 1.6, { color: c.violet, width: 3 });
                  p.seg(2, 1, 1.2, 1.6, { color: c.ink2, width: 1.2, dash: [4, 4] });
                  corner2(p, [1.2, 1.6], [-0.6, -0.8], unit([0.8, -0.6]), 0.14);
                  p.tex('q1p', '\\cb{2\\vec q_1}', 1.2, 1.6, { dx: -8, dy: -6, ax: 1, ay: 1, size: 14, bg: true });
                }
              } },
            { kind: 'mc', title: '单位正交基', q: '下面哪一组是**单位正交基**？', options: ['$(1,1)$ 与 $(1,-1)$', '$(0.6,0.8)$ 与 $(0.8,0.6)$', '$(0.6,0.8)$ 与 $(-0.8,0.6)$', '$(1,0)$ 与 $(1,1)$'], answer: 2,
              explain: '要两条：长度都是 1，内积为 0。$(1,1)$、$(1,-1)$ 垂直但长度是 $\\sqrt2$；$(0.6,0.8)$、$(0.8,0.6)$ 长度是 1 但内积 $0.96$。',
              draw(p, rev) {
                const c = C();
                p.circle(0, 0, 1, { color: c.ink2, width: 1.2, alpha: 0.5, dash: [3, 4] });
                [[[1, 1], [1, -1]], [[0.6, 0.8], [0.8, 0.6]], [[0.6, 0.8], [-0.8, 0.6]], [[1, 0], [1, 1]]].forEach((pr, i) => {
                  const ok = i === 2, al = rev ? (ok ? 1 : 0.15) : 0.5;
                  pr.forEach((v, j) => p.vec(0, 0, v[0], v[1], { color: ok && rev ? (j ? c.green : c.blue) : c.ink2, width: ok && rev ? 3 : 1.6, alpha: al }));
                });
                if (rev) corner2(p, [0, 0], [0.6, 0.8], [-0.8, 0.6], 0.16);
              } },
            { kind: 'num', title: '减去影子', q: '施密特正交化：$\\cx{\\vec a_1}=(3,0)$，$\\cx{\\vec a_2}=(2,2)$。$\\vec a_2$ 减去在 $\\vec q_1$ 上的影子以后，剩下的 $\\ct{\\vec w_2}$ 长度 $=$', ans: 2,
              hint: '$\\vec q_1=(1,0)$，影子是 $(\\vec q_1\\cdot\\vec a_2)\\vec q_1=(2,0)$。', ansTex: '|(2,2)-(2,0)|=|(0,2)|=2',
              sol: '$\\vec q_1=(1,0)$，影子 $(2,0)$，$\\vec w_2=(0,2)$，长度 2；所以 $\\vec q_2=(0,1)$，$R=\\begin{bmatrix}3&2\\\\0&2\\end{bmatrix}$。',
              draw(p, rev) {
                const c = C();
                p.vec(0, 0, 3, 0, { color: c.gold, width: 2.6 }); p.vec(0, 0, 2, 2, { color: c.gold, width: 2.6 });
                p.tex('q3a', '\\cx{\\vec a_1}', 3, 0, { dy: 14, ay: 0, size: 14 }); p.tex('q3b', '\\cx{\\vec a_2}', 2, 2, { dx: 10, ax: 0, size: 14 });
                if (rev) {
                  p.vec(0, 0, 2, 0, { color: c.violet, width: 3.4, alpha: 0.9 });
                  p.vec(0, 0, 0, 2, { color: c.accent, width: 2.8 });
                  p.seg(2, 0, 2, 2, { color: c.accent, width: 1.3, dash: [4, 4] });
                  corner2(p, [2, 0], [-1, 0], [0, 1], 0.16);
                  p.tex('q3w', '\\ct{\\vec w_2=(0,2)}', 0, 2, { dx: 10, ax: 0, size: 14, bg: true });
                }
              } },
            { kind: 'mc', title: '倒着转', q: '$Q$ 是正交矩阵。$Q^{-1}$ 等于？', options: ['$Q^{\\mathsf T}$', '$Q$', '$-Q$', '$\\tfrac{1}{\\det Q}\\,Q$'], answer: 0,
              explain: '$Q^{\\mathsf T}Q=I$，所以 $Q^{\\mathsf T}$ 就是逆。右图：$Q$ 把 F 转 50°，$Q^{\\mathsf T}$ 把它转回来。',
              draw(p, rev) {
                const c = C();
                fShape(p, LA.eye(2), { color: 'gold', fillAlpha: 0.14 });
                fShape(p, Rm, { color: 'violet' });
                p.arc(0, 0, 1.75, 0.86, 0.86 + 50 * D2R, { color: c.violet, width: 1.4, dash: [4, 3] });
                p.tex('q4q', '\\cb{Q}', 1.75 * Math.cos(1.3), 1.75 * Math.sin(1.3), { dx: 8, ax: 0, size: 15 });
                if (rev) { p.arc(0, 0, 2.1, 0.86, 0.86 + 50 * D2R, { color: c.gold, width: 1.4, dash: [4, 3] }); p.tex('q4t', '\\cx{Q^{\\mathsf T}}', 2.1 * Math.cos(1.0), 2.1 * Math.sin(1.0), { dx: 8, ax: 0, size: 15, bg: true }); }
              } },
            { kind: 'mc', title: '哪一种', q: '$\\begin{bmatrix}0&-1\\\\-1&0\\end{bmatrix}$ 是？', options: ['旋转', '反射', '都不是', '既是旋转又是反射'], answer: 1,
              explain: '两列 $(0,-1)$、$(-1,0)$ 单位正交，行列式 $0-1=-1$：反射，镜子是直线 $y=-x$。',
              draw(p, rev) {
                const c = C(), M = [[0, -1], [-1, 0]];
                fShape(p, LA.eye(2), { color: 'gold', fillAlpha: 0.14 });
                if (rev) { p.seg(-2.4, 2.4, 2.4, -2.4, { color: c.ink2, width: 1.3, dash: [5, 4] }); fShape(p, M, { color: 'violet' }); p.label('镜子 y = −x', 1.3, -1.6, { size: 12, color: c.ink2, bg: true }); }
              } },
            { kind: 'mc', title: '回到终极问题', q: '终章的两条主成分 $\\ck{\\vec u_1}$、$\\ci{\\vec u_2}$ 是互相垂直的单位向量。某人（中心化后）的基因向量是 $\\cx{\\vec g}$，他在"地图"上的横坐标是？', options: ['$\\vec u_1\\cdot\\vec g$', '$|\\vec g|$', '解一个几百元的方程组才知道', '$\\vec g\\cdot\\vec g$'], answer: 0,
              explain: '单位正交基，坐标就是内积：横坐标 $\\vec u_1\\cdot\\vec g$，纵坐标 $\\vec u_2\\cdot\\vec g$。几百维的数据，只用两次内积就落到地图上。',
              draw(p, rev) {
                const c = C(), t = 0.5, u1 = [Math.cos(t), Math.sin(t)], u2 = [-Math.sin(t), Math.cos(t)], o = [0.5, 0.55], g = cloud[7];
                cloud.forEach(q => p.dot(q[0], q[1], { color: c.gold, r: 2.6, alpha: 0.7, glow: false, ring: 0 }));
                p.seg(o[0] - 2.6 * u1[0], o[1] - 2.6 * u1[1], o[0] + 2.6 * u1[0], o[1] + 2.6 * u1[1], { color: c.blue, width: 1.6, alpha: 0.85 });
                p.seg(o[0] - 1.4 * u2[0], o[1] - 1.4 * u2[1], o[0] + 1.4 * u2[0], o[1] + 1.4 * u2[1], { color: c.green, width: 1.6, alpha: 0.85 });
                p.dot(g[0], g[1], { color: c.gold, r: 5 });
                p.tex('q6g', '\\cx{\\vec g}', g[0], g[1], { dx: 10, ax: 0, size: 14, bg: true });
                if (rev) {
                  const s = LA.dot(LA.sub(g, o), u1), f = [o[0] + s * u1[0], o[1] + s * u1[1]];
                  p.seg(g[0], g[1], f[0], f[1], { color: c.ink2, width: 1.3, dash: [4, 4] });
                  p.dot(f[0], f[1], { color: c.violet, r: 5 });
                  p.tex('q6f', '\\cb{\\vec u_1\\cdot\\vec g}', f[0], f[1], { dx: 6, dy: 14, ax: 0, ay: 0, size: 13, bg: true });
                }
              } },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '', legend: [['gold', '数据 · 原样'], ['violet', '影子 · 像'], ['blue', '$\\vec q_1$'], ['green', '$\\vec q_2$']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -1.7, xmax: 3.5, ymin: -1.5, ymax: 2.45, equal: true, grid: true, axes: false, height: 350,
            draw(p) { QS[qi].draw(p, revealed); },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; revealed = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题　' + U.esc(QS[i].title);
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const qd = QS[i], box = el('div', { class: 'z3o-q' });
            if (qd.kind === 'num') {
              let wrong = 0;
              W.numInput(box, {
                label: '**' + (i + 1) + '.**　' + qd.q, answer: qd.ans, tol: 1e-3, placeholder: '一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qd.hint : '答案是 $' + qd.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qd.q, options: qd.options, answer: qd.answer, cols: 2, explain: qd.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            revealed = true;
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
            const els = [];
            if (QS[i].kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: QS[i].sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            if (els.length) more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, ask(i)); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            nextBtn.style.display = 'none';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '互相垂直的坐标轴，你已经用得很顺手了。' : '记住两件事：单位正交基里坐标就是内积；施密特正交化是一支一支地减去影子。再做一遍试试。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 13 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：互相垂直的坐标轴',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。终章要把每个人几百维的基因向量投影到两条主成分上，画成一张图。那两条主成分是**互相垂直的单位向量**——所以每个人在"地图"上的位置就是两次内积：横坐标 $\\ck{\\vec u_1}\\cdot\\cx{\\vec g}$，纵坐标 $\\ci{\\vec u_2}\\cdot\\cx{\\vec g}$。不用解方程组。',
              '这是本章的一句话：**互相垂直的坐标轴，坐标就是内积。**任何一组基都能用施密特正交化扶正：一支一支地减去影子，再化成单位长度；把账记下来，就是 $A=QR$。正交矩阵只转不变形，$Q^{-1}=Q^{\\mathsf T}$。',
              '拼图第四块：**Q · 互相垂直的坐标轴**。下一章，正交基会自己找上门来：数据云的几根主轴，天生就互相垂直。',
            ],
            notes: [
              '**单位正交基**：$\\vec q_i\\cdot\\vec q_j=0$（$i\\ne j$）、$|\\vec q_i|=1$；坐标就是内积，$\\vec b=\\sum(\\vec q_i\\cdot\\vec b)\\vec q_i$。斜坐标要解方程组，影子对不上坐标。',
              '**施密特正交化**：$\\vec w_k=\\vec a_k-\\sum_{i<k}(\\vec q_i\\cdot\\vec a_k)\\vec q_i$，$\\vec q_k=\\vec w_k/|\\vec w_k|$。剩下的部分就是第二章的"误差"，与已有方向都垂直。格拉姆 1883，施密特 1907。',
              '**A = QR**：$R$ 上三角，$r_{ij}=\\vec q_i\\cdot\\vec a_j$。最小二乘化成 $R\\hat x=Q^{\\mathsf T}\\vec b$；法方程把条件数平方，QR 稳得多。',
              '**正交矩阵**：$Q^{\\mathsf T}Q=I$，保长度、保角度；二维里 $\\det=+1$ 旋转、$-1$ 反射。行列式是 1 不代表正交。',
              '不同频率的正弦、余弦互相正交：内积读出频谱（傅里叶 1807 / 1822，FFT 1965）；JPEG（1992）用 64 个正交的余弦图案（DCT，1974）；GPS 卫星的 C/A 码几乎正交，内积认出每颗卫星、读出伪距。',
              '函数也有内积：逐点相乘再"加起来"。对 $1,x,x^2,x^3$ 做施密特正交化，得到勒让德多项式。',
            ],
            next: '下一章：数据云的主轴。一团数据点像一个斜着的椭圆；描述它的协方差矩阵是对称的，而对称矩阵的特征向量一定互相垂直（谱定理）——主轴就是一组单位正交基。',
          });
        },
      },
    ],
  });

  /* 长镜头（f4-ortho.js）用的小工具 */
  CH.kit = { A0, gsPrep, gsNow, drawGS3, arr3, corner3, tex3, floor3, unit, texM, lerpV, Z3 };
})();
