/* =========================================================
   《纵横》卷二 · 第四章 乘一百次 —— 对角化
   幕：
   1 兔子与《算盘书》（叙事）                     fibonacci
   2 换到特征基（讲解）                          eigenbasis   → 卡：对角化
   3 什么时候能对角化（讲解，n×n 的判别）        criterion    → 卡：可对角化的判别
   4 乘 k 次（讲解）                             power        → 卡：乘 k 次
   ＋ 长镜头「乘一百次」插在第 4 幕之后（js/v2/films/f4-diag.js）
   6 斐波那契数的公式（讲解）                    fibmatrix    → 卡：斐波那契数的公式
   7 主特征值说了算（讲解，两节；终极问题）      dominant     → 卡：主特征值说了算
   8 向日葵的黄金角（应用 · 植物学）              sunflower
   9 两个连着的摆（应用 · 物理学）               pendulums
  10 反复平方（应用 · 计算机）                    fastpow
  11 剪切能对角化吗（趣题）                       shear
  12 循环子空间（讲解，克雷洛夫子空间）           cyclic       → 卡：循环子空间
  13 若尔当标准形（讲解，两节：链与秩序列 · 扰动） jordan       → 卡：若尔当标准形
  14 若尔当块的 k 次方（讲解）                    jpower
  15 为什么四舍五入就对（高观点）                 round
  16 对角化练习（挑战，3 星）                     quiz
  17 里程碑：乘一百次（收获）                     milestone
   增补（SPEC-v2-plus.md）：criterion 按规格紧跟 eigenbasis；cyclic、jordan、jpower 放在趣题 shear 之后——
   剪切的"对不了角"正好引出若尔当形，jpower 也能接着 power、dominant 讲。
   色彩：绿 / 朱 第一 / 第二个分量（成年兔 / 幼兔、左摆 / 右摆）· 金 输入 x、起点、迭代
        · 紫 输出 Ax、下一步 · 蓝 特征方向、特征值、排名（"不变"的东西）· 朱 误差
   长镜头用到的小工具挂在 Book.byId('diag').kit 上。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const PI = Math.PI, D2R = PI / 180;
  const I2 = [[1, 0], [0, 1]];
  const PHI = LA.PHI, PSI = 1 - LA.PHI, S5 = Math.sqrt(5);
  const diag = (a, b) => [[a, 0], [0, b]];
  const f2 = v => LA.fmt(v, 2);
  const pt = (v, d = 2) => '(' + LA.fmt(v[0], d) + ', ' + LA.fmt(v[1], d) + ')';
  const tm = (M, o) => LA.texMat(M, Object.assign({ color: true, dec: 2 }, o || {}));
  /** 大整数分组：每三位一个细空格 */
  const grp = s => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  /** 整数加千分位（读数用） */
  const intFmt = n => grp(String(Math.round(n)));
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
  const sup = n => String(Math.round(n)).split('').map(ch => SUP[ch] || ch).join('');
  /** 科学记数法的 TeX：1.27\times10^{30}；不大不小的数照常写 */
  function sciTex(x, d = 3) {
    if (x === 0) return '0';
    if (!isFinite(x)) return '\\infty';
    const ax = Math.abs(x);
    if (ax >= 1e-3 && ax < 1e5) return LA.fmt(x, d).replace('−', '-');
    let e = Math.floor(Math.log10(ax)), m = ax / Math.pow(10, e);
    let ms = m.toFixed(Math.max(0, d - 1));
    if (+ms >= 10) { e++; ms = (m / 10).toFixed(Math.max(0, d - 1)); }
    ms = ms.indexOf('.') >= 0 ? ms.replace(/0+$/, '').replace(/\.$/, '') : ms;
    return (x < 0 ? '-' : '') + ms + '\\times10^{' + e + '}';
  }
  const sciHtml = (x, d) => U.tex(sciTex(x, d));
  /** 数值矩阵的 TeX（元素可以很大或很小），o.color 时两列按 î ĵ 上色 */
  function matTex(M, o = {}) {
    const cols = o.color ? ['\\ci', '\\cj'] : [];
    return '\\begin{bmatrix}' + M.map(r => r.map((v, j) => { const t = sciTex(v, o.d || 3); return cols[j] ? cols[j] + '{' + t + '}' : t; }).join('&')).join('\\\\') + '\\end{bmatrix}';
  }
  /** 2×2 矩阵的 k 次方（逐次相乘） */
  function mpow(A, k) { let R = I2; for (let i = 0; i < k; i++) R = LA.mul(A, R); return R; }

  /* ---------- n×n：特征值的分组与重数（判别、若尔当两幕用） ---------- */
  const sI = (A, l) => A.map((r, i) => r.map((v, j) => v - (i === j ? l : 0)));
  const texM = (M, o) => LA.texMat(M, o || {});
  const ckCols = n => Array.from({ length: n }, () => '\\ck');
  const vtex = v => '(' + v.map(x => LA.texNum(Math.abs(x) < 1e-9 ? 0 : x)).join(',\\,') + ')';
  /** 多项式 c[0]λⁿ + c[1]λⁿ⁻¹ + … 的 TeX */
  function polyTex(c, x = '\\lambda') {
    const n = c.length - 1;
    let s = '';
    c.forEach((a, i) => {
      const pw = n - i;
      if (Math.abs(a) < 1e-12) return;
      const A = Math.abs(a), sg = a < 0 ? '-' : (s ? '+' : '');
      const num = A === 1 && pw > 0 ? '' : LA.texNum(A);
      s += sg + num + (pw > 1 ? x + '^{' + pw + '}' : pw === 1 ? x : '');
    });
    return s || '0';
  }
  /** 综合除法：c ÷ (λ − r) */
  function polyDiv(c, r) { const q = [c[0]]; for (let i = 1; i < c.length; i++) q.push(c[i] + r * q[i - 1]); const rem = q.pop(); return { q, rem }; }
  /** 整系数多项式：分出整数根（带重数），剩下的部分原样返回 */
  function intRoots(c) {
    let rest = c.slice();
    const out = [];
    for (let r = -40; r <= 40 && rest.length > 1; r++) {
      let m = 0;
      while (rest.length > 1) { const d = polyDiv(rest, r); if (Math.abs(d.rem) > 1e-9) break; rest = d.q; m++; }
      if (m) out.push({ r, m });
    }
    return { roots: out, rest };
  }
  /** 因式分解的 TeX：(λ−2)²(λ−3)(λ²+1) */
  function factorTex(roots, rest, x = '\\lambda') {
    let s = '';
    roots.forEach(({ r, m }) => {
      const lin = r === 0 ? x : '(' + x + (r > 0 ? '-' : '+') + Math.abs(r) + ')';
      s += lin + (m > 1 ? '^{' + m + '}' : '');
    });
    if (rest.length > 1) s += (s ? '(' + polyTex(rest, x) + ')' : polyTex(rest, x));
    return s || '1';
  }
  /** 几何重数 n − rank(A − λI)；复数 λ 用 2n×2n 的实矩阵 [[X, −Y], [Y, X]] 算复数秩 */
  function geoMult(A, g) {
    const n = A.length;
    if (!g.im) return n - LA.rank(sI(A, g.re), g.exact ? 1e-9 : 1e-6);
    const X = sI(A, g.re), y = g.im, I = LA.eye(n), M = [];
    for (let i = 0; i < n; i++) M.push([...X[i], ...I[i].map(v => v * y)]);
    for (let i = 0; i < n; i++) M.push([...I[i].map(v => -v * y), ...X[i]]);
    return n - Math.round(LA.rank(M, 1e-6) / 2);
  }
  /** 方阵的特征值分组：{ c（det(λI−A) 的系数）, roots, rest, groups: [{ re, im, a, g, exact }] } */
  function analyze(A) {
    const isInt = A.every(r => r.every(v => Number.isInteger(v)));
    let c = LA.charPoly(A);
    if (isInt) c = c.map(Math.round);
    const ir = isInt ? intRoots(c) : { roots: [], rest: c };
    const groups = ir.roots.map(({ r, m }) => ({ re: r, im: 0, a: m, exact: true }));
    if (ir.rest.length > 1) {
      LA.roots(ir.rest).forEach(z => {
        const im = Math.abs(z[1]) < 1e-8 ? 0 : z[1];
        const g = groups.find(q => !q.exact && Math.hypot(q.re - z[0], q.im - im) < 2e-3 * Math.max(1, Math.hypot(z[0], im)));
        if (g) { g.re = (g.re * g.a + z[0]) / (g.a + 1); g.im = (g.im * g.a + im) / (g.a + 1); g.a++; }
        else groups.push({ re: z[0], im, a: 1, exact: false });
      });
    }
    groups.forEach(g => { g.g = geoMult(A, g); });
    groups.sort((p, q) => p.re - q.re || q.im - p.im);
    return { c, roots: ir.roots, rest: ir.rest, groups };
  }
  /** 特征值的文字（读数、画布用） */
  function lamStr(g) {
    if (!g.im) return g.exact ? LA.fmt(g.re, 0) : LA.fmt(g.re, 3);
    const re = Math.abs(g.re) < 5e-4 ? '' : LA.fmt(g.re, 2);
    const im = Math.abs(Math.abs(g.im) - 1) < 5e-4 ? '' : LA.fmt(Math.abs(g.im), 2);
    return re + (g.im > 0 ? (re ? '+' : '') : '−') + im + 'i';
  }
  /** (A − λI)^k 的秩，k = 0, 1, …，直到不再变 */
  function rankSeq(A, lam) {
    const n = A.length, N = sI(A, lam), r = [n];
    let M = LA.eye(n);
    for (let k = 1; k <= n + 1; k++) {
      M = LA.mul(N, M);
      r.push(LA.rank(M, 1e-9));
      if (r[k] === r[k - 1]) break;
    }
    return r;
  }
  const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
  const subs = n => String(n).split('').map(ch => SUB[ch] || ch).join('');
  /** 二项式系数 */
  function binom(k, j) { if (j < 0 || j > k) return 0; let r = 1; for (let i = 1; i <= j; i++) r = r * (k - j + i) / i; return r; }

  /* ---------- 判别一幕的 4×4 示例 ---------- */
  const CRIT = {
    ex: { label: '例题', A: [[1, 1, -1, 1], [-2, 4, 0, 0], [0, 0, 0, 2], [0, 0, -4, 6]] },
    br: { label: '改一个数', A: [[1, 1, -1, 0], [-2, 4, 0, 0], [0, 0, 0, 2], [0, 0, -4, 6]] },
    ds: { label: '四个不同的 λ', A: [[-1, 2, 0, 2], [0, 2, -1, -1], [0, -1, 2, -1], [0, -1, 1, 2]] },
    cy: { label: '轮换', A: [[0, 0, 0, 1], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]] },
  };
  const CRIT_P = [[1, 0, 1, 0], [1, 0, 2, -1], [0, 1, 0, 1], [0, 1, 0, 2]];

  /* ---------- 循环子空间一幕的 3×3 ---------- */
  const AK = [[2, 1, 0], [0, 2, 0], [0, 0, 3]];

  /* ---------- 若尔当一幕的预置矩阵：A = P J P⁻¹，链按"链底（特征向量）→ 链顶"给出 P 的列号 ---------- */
  const JORD = {
    ex: { label: '例题', A: [[2, -3, 3, 3], [-1, 4, -2, -2], [-1, -1, 3, 1], [0, 0, 0, 2]],
      P: [[0, -1, 0, -1], [1, 0, 1, 1], [1, 0, 0, 0], [0, 0, 1, 0]],
      chains: [{ lam: 2, cols: [0, 1] }, { lam: 2, cols: [2] }, { lam: 5, cols: [3] }], names: ['\\vec v_1', '\\vec v_2', '\\vec u', '\\vec w'] },
    D: { label: '求导 $D$', A: [[0, 1, 0, 0], [0, 0, 2, 0], [0, 0, 0, 3], [0, 0, 0, 0]],
      P: [[6, 0, 0, 0], [0, 6, 0, 0], [0, 0, 3, 0], [0, 0, 0, 1]],
      chains: [{ lam: 0, cols: [0, 1, 2, 3] }], poly: ['6', '6x', '3x^2', 'x^3'] },
    f5: { label: '$5\\times5$', A: [[1, 0, 0, -1, 1], [0, 1, 0, 0, 0], [0, 1, 1, 1, -1], [-1, 0, -1, 1, 1], [0, 1, 0, 0, 1]],
      P: [[-1, 0, -1, -1, 0], [0, 0, 0, 0, -1], [1, 0, 0, 0, 1], [0, 1, 0, -1, 1], [0, 0, 0, -1, 0]],
      chains: [{ lam: 1, cols: [0, 1, 2] }, { lam: 1, cols: [3, 4] }] },
    dg: { label: '可对角化', A: CRIT.ex.A, P: CRIT_P,
      chains: [{ lam: 2, cols: [0] }, { lam: 2, cols: [1] }, { lam: 3, cols: [2] }, { lam: 4, cols: [3] }] },
  };

  Book.card({ id: 'b4-diag', chapter: 'diag', name: '对角化', formula: 'A=P\\Lambda P^{-1}',
    desc: '$P$ 的各列是特征向量，$\\Lambda$ 是对角线上放着特征值的对角矩阵。从右往左读：$P^{-1}$ 换到特征基，$\\Lambda$ 沿各条特征方向伸缩，$P$ 换回来。$n\\times n$ 矩阵要有 $n$ 个线性无关的特征向量才行。' });
  Book.card({ id: 'b4-power', chapter: 'diag', name: '乘 k 次', formula: 'A^k=P\\Lambda^kP^{-1}',
    desc: '中间相邻的 $P^{-1}P$ 两两抵消。$\\Lambda^k$ 只是对角线上的每个特征值各自乘 $k$ 次方——在特征基里，乘 100 次和乘 1 次一样简单。' });
  Book.card({ id: 'b4-fib', chapter: 'diag', name: '斐波那契数的公式', formula: 'F_n=\\frac{\\varphi^n-\\psi^n}{\\sqrt5}',
    desc: '$\\begin{bmatrix}1&1\\\\1&0\\end{bmatrix}$ 的特征值是 $\\varphi=\\frac{1+\\sqrt5}2\\approx1.618$ 与 $\\psi=\\frac{1-\\sqrt5}2\\approx-0.618$。$|\\psi|<1$，所以 $F_n$ 就是 $\\varphi^n/\\sqrt5$ 四舍五入；$F_{n+1}/F_n\\to\\varphi$。' });
  Book.card({ id: 'b4-dominant', chapter: 'diag', name: '主特征值说了算', formula: 'A^k\\vec x=\\lambda_1^k\\Big(c_1\\vec v_1+c_2\\big(\\tfrac{\\lambda_2}{\\lambda_1}\\big)^k\\vec v_2\\Big)',
    desc: '$|\\lambda_1|$ 最大时，乘很多次以后只剩主特征向量的方向；其余成分每乘一次缩小约 $|\\lambda_2/\\lambda_1|$ 倍。这就是幂迭代，也是网页排名的算法。' });
  Book.card({ id: 'b4-crit', chapter: 'diag', name: '可对角化的判别', formula: 'A\\ \\text{可对角化}\\iff\\textstyle\\sum_i g(\\lambda_i)=n\\iff g(\\lambda_i)=a(\\lambda_i)',
    desc: '$g(\\lambda)=n-\\operatorname{rank}(A-\\lambda I)$ 是几何重数（无关特征向量的个数），$a(\\lambda)$ 是代数重数（特征多项式里的重数）；特征多项式要先分解完（复数里总能）。$n$ 个不同的特征值 ⇒ 一定能对角化。' });
  Book.card({ id: 'b4-krylov', chapter: 'diag', name: '循环子空间', formula: 'Z(\\vec v)=\\operatorname{span}\\{\\vec v,A\\vec v,\\dots,A^{k-1}\\vec v\\}',
    desc: '一直乘 $A$，第一次落回前面张成的空间时停下：前 $k$ 个向量是基，$Z(\\vec v)$ 是包含 $\\vec v$ 的最小不变子空间，落回来的关系式给出 $\\vec v$ 的零化多项式（特征多项式的因式）。克雷洛夫 1931。' });
  Book.card({ id: 'b4-jordan', chapter: 'diag', name: '若尔当标准形', formula: 'A=PJP^{-1},\\quad\\#\\{\\text{块}\\ge k\\}=r_{k-1}-r_k',
    desc: '$J$ 由若尔当块 $J_m(\\lambda)$（对角线 $\\lambda$、上方一条 1）组成，块的大小由 $r_k=\\operatorname{rank}(A-\\lambda I)^k$ 唯一决定。$J_m(\\lambda)^k=\\sum_j\\binom kj\\lambda^{k-j}N^j$：比 $\\lambda^k$ 多一个 $k$ 的多项式因子。若尔当 1870。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z2-diag')) {
    document.head.appendChild(el('style', { id: 'css-z2-diag', text: [
      '.z2d-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z2d-eq .katex { font-size: 1em; }',
      '.z2d-eq .z2d-nm { display: block; margin-bottom: 1px; font: 500 11.5px/1.5 var(--sans); letter-spacing: .06em; color: var(--muted); }',
      '.z2d-ro .r-value .katex { font-size: .84em; }',
      '.z2d-big { padding: 8px 14px 10px; display: grid; gap: 5px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); }',
      '.z2d-bl { display: grid; grid-template-columns: 9.5em minmax(0, 1fr); align-items: baseline; gap: 10px; }',
      '.z2d-bk { font: 500 11.5px/1.4 var(--sans); letter-spacing: .04em; color: var(--muted); }',
      '.z2d-bk .katex { font-size: 1.05em; }',
      '.z2d-bv { font: 500 14px/1.45 var(--mono); color: var(--ink); overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }',
      '.z2d-bv.k { color: var(--blue); }',
      '.z2d-bad { color: var(--accent); font-weight: 600; }',
      '.z2d-q .num-input { margin: .2em 0 .4em; }',
      '.z2d-q4 .quiz-opts .katex { font-size: .92em; }',
      '.z2d-eq > div + div { margin-top: 5px; }',
      '.z2d-hint { font: 500 12px/1.6 var(--sans); letter-spacing: .03em; color: var(--muted); }',
    ].join('\n') }));
  }

  /* =========================================================
     二维小工具
     ========================================================= */
  const ap = (M, v, at) => [(at ? at[0] : 0) + M[0][0] * v[0] + M[0][1] * v[1], (at ? at[1] : 0) + M[1][0] * v[0] + M[1][1] * v[1]];
  /** 变换后的格线：o: { at, range（条数的一半）, step（格距）, color, alpha, width, axes } */
  function gridAt(p, M, o = {}) {
    const c = C(), at = o.at || [0, 0], R = o.range || 7, st = o.step || 1, E = R * st;
    const col = o.color || c.blue, al = o.alpha != null ? o.alpha : 0.42, w = o.width || 1;
    if (al <= 0.003) return;
    for (let i = -R; i <= R; i++) {
      const k = i * st, axis = i === 0 && o.axes !== false;
      const oo = { color: axis ? c.ink2 : col, width: axis ? w * 1.5 : w, alpha: axis ? Math.min(1, al * 1.6) : al, glow: false };
      const a1 = ap(M, [k, -E], at), a2 = ap(M, [k, E], at), b1 = ap(M, [-E, k], at), b2 = ap(M, [E, k], at);
      p.seg(a1[0], a1[1], a2[0], a2[1], oo);
      p.seg(b1[0], b1[1], b2[0], b2[1], oo);
    }
  }
  /** 过 at、沿方向 v 的整条直线 */
  function eigLine(p, v, o = {}) {
    const at = o.at || [0, 0], L = Math.hypot(v[0], v[1]) || 1, s = (o.len || 40) / L;
    p.seg(at[0] - v[0] * s, at[1] - v[1] * s, at[0] + v[0] * s, at[1] + v[1] * s, Object.assign({ color: C().blue, width: 2, alpha: 0.8 }, o));
  }
  /** 只在竖条 [x0, x1] 里画 */
  function clipX(p, x0, x1, fn) {
    p.px(cx => { const X0 = p.X(x0), X1 = p.X(x1); cx.beginPath(); cx.rect(X0, 0, X1 - X0, p.H); cx.clip(); fn(); });
  }
  /** 分几段播放：u 从当前值走到 n，每段之间停一下 */
  function playSegs(get, set, onEnd, n, per = 1.3, pause = 0.4) {
    const u0 = get() >= n - 1e-6 ? 0 : get();
    let t = Math.floor(u0) * (per + pause) + (u0 - Math.floor(u0)) * per;
    return U.loop(dt => {
      t += dt;
      const seg = Math.floor(t / (per + pause)), r = t - seg * (per + pause);
      let uu = seg + Math.min(1, r / per);
      if (uu >= n) uu = n;
      set(uu);
      if (uu >= n) { onEnd && onEnd(); return false; }
    });
  }
  /** 两个向量的夹角（度，按直线算：0–90°） */
  const lineAngle = (a, b) => {
    const cs = Math.abs(LA.dot(a, b)) / (LA.norm(a) * LA.norm(b) || 1);
    return Math.acos(Math.min(1, cs)) / D2R;
  };

  /* ---------- 三组示例矩阵：A = P Λ P⁻¹ ---------- */
  const PST = [[3, -1], [2, 1]], PFB = [[PHI, PSI], [1, 1]];
  function mkPre(o) { o.Pi = LA.inv(o.P); o.A = LA.mul(LA.mul(o.P, diag(o.lam[0], o.lam[1])), o.Pi); return o; }
  const PRE = {
    st: mkPre({ label: '$\\lambda=2,\\ \\frac12$', P: PST, lam: [2, 0.5], lamTex: ['2', '\\tfrac12'],
      PTex: '\\begin{bmatrix}\\ck{3}&\\ck{-1}\\\\\\ck{2}&\\ck{1}\\end{bmatrix}', PiTex: '\\tfrac15\\begin{bmatrix}1&1\\\\-2&3\\end{bmatrix}', rs: 2.4, x0: [-0.2, 1.4] }),
    mg: mkPre({ label: '$\\lambda=1,\\ \\frac12$', P: PST, lam: [1, 0.5], lamTex: ['1', '\\tfrac12'],
      PTex: '\\begin{bmatrix}\\ck{3}&\\ck{-1}\\\\\\ck{2}&\\ck{1}\\end{bmatrix}', PiTex: '\\tfrac15\\begin{bmatrix}1&1\\\\-2&3\\end{bmatrix}', rs: 2.4, x0: [-0.2, 1.4] }),
    fb: mkPre({ label: '斐波那契', P: PFB, lam: [PHI, PSI], lamTex: ['\\varphi', '\\psi'],
      PTex: '\\begin{bmatrix}\\ck{\\varphi}&\\ck{\\psi}\\\\\\ck{1}&\\ck{1}\\end{bmatrix}', PiTex: '\\tfrac1{\\sqrt5}\\begin{bmatrix}1&-\\psi\\\\-1&\\varphi\\end{bmatrix}', rs: 1.9, x0: [0.2, 1.2] }),
  };
  const lamMatTex = Q => '\\begin{bmatrix}\\ck{' + Q.lamTex[0] + '}&0\\\\0&\\ck{' + Q.lamTex[1] + '}\\end{bmatrix}';

  /* ---------- 兔子的家谱：每个月，成年的生一对，幼兔长大 ---------- */
  function rabbitRows(R) {
    const rows = [[{ ad: true, par: -1 }]];
    for (let t = 1; t <= R; t++) {
      const row = [];
      rows[t - 1].forEach((nd, i) => {
        row.push({ ad: true, par: i });
        if (nd.ad) row.push({ ad: false, par: i });
      });
      rows.push(row);
    }
    return rows;
  }
  /** 第 m 个月末：成年 a、幼兔 y（从 1 对成年兔出发） */
  function rabbits(m) { let a = 1, y = 0; for (let i = 0; i < m; i++) [a, y] = [a + y, a]; return { a, y }; }

  /* ---------- 斐波那契的大整数 ---------- */
  const fibBig = n => BigInt(LA.fib(n));
  const lucasBig = n => (n === 0 ? 2n : fibBig(n - 1) + fibBig(n + 1));
  /** 整数 I（BigInt）加上小数 d（|d| < 2）写成十进制，保留 dec 位 */
  function bigPlus(I, d, dec = 6) {
    let fl = Math.floor(d), fr = d - fl;
    if (fr >= 1 - 0.5 * Math.pow(10, -dec)) { fl += 1; fr = 0; }
    return grp((I + BigInt(fl)).toString()) + '.' + fr.toFixed(dec).slice(2);
  }
  /** 用整数矩阵反复平方算 Q^k，返回 { F（F_k，BigInt）, sq（平方次数）, mul（额外乘法次数）} */
  function fibFast(k) {
    const mm = (X, Y) => [[X[0][0] * Y[0][0] + X[0][1] * Y[1][0], X[0][0] * Y[0][1] + X[0][1] * Y[1][1]], [X[1][0] * Y[0][0] + X[1][1] * Y[1][0], X[1][0] * Y[0][1] + X[1][1] * Y[1][1]]];
    let base = [[1n, 1n], [1n, 0n]], R = null, sq = 0, mul = 0, e = k;
    while (e > 0) {
      if (e & 1) { if (R) { R = mm(R, base); mul++; } else R = base; }
      e >>= 1;
      if (e > 0) { base = mm(base, base); sq++; }
    }
    return { F: R ? R[0][1] : 0n, sq, mul };
  }
  /** 连分数的渐近分数（分母在 [lo, hi] 里） */
  function convergents(x, lo, hi) {
    let h0 = 0, h1 = 1, k0 = 1, k1 = 0, y = x;
    const out = [];
    for (let i = 0; i < 16; i++) {
      const a = Math.floor(y);
      const h2 = a * h1 + h0, k2 = a * k1 + k0;
      if (k2 > hi) break;
      if (k2 >= lo) out.push([h2, k2]);
      h0 = h1; h1 = h2; k0 = k1; k1 = k2;
      const fr = y - a;
      if (fr < 1e-9) break;
      y = 1 / fr;
    }
    return out;
  }

  /* ---------- 示意网络（序章）：链接矩阵 M 与谷歌矩阵 G 的幂迭代 ---------- */
  const WEB = LA.WEB;
  function webRun(which, K) {
    const M = which === 'G' ? WEB.google(0.85) : WEB.M;
    const pi = LA.stationary(M);
    let x = new Array(WEB.n).fill(1 / WEB.n);
    const xs = [x.slice()], err = [];
    const E = v => Math.max(...v.map((a, i) => Math.abs(a - pi[i])));
    err.push(E(x));
    for (let k = 0; k < K; k++) { x = LA.mv(M, x); xs.push(x.slice()); err.push(E(x)); }
    const ev = LA.eigvals(M).map(z => Math.hypot(z[0], z[1])).sort((a, b) => b - a);
    return { M, pi, xs, err, lam2: ev[1] };
  }

  const CH = Book.chapter({
    id: "diag",
    title: "乘一百次",
    subtitle: "对角化",
    blurb: "换到特征基，乘 100 次和乘 1 次一样简单。",
    question: "把一个矩阵乘 100 次，要做上百万次运算。**有没有办法一步算到第 100 次？**",
    outro: "$A^k=P\\Lambda^kP^{-1}$：k 很大时，最大的特征值说了算——迭代会转向它的特征向量。",
    scenes: [
      /* ================= 1 叙事：兔子与《算盘书》 ================= */
      {
        id: 'fibonacci', kind: 'story', title: '兔子与《算盘书》',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1202 年，意大利比萨的列奥纳多——后人叫他斐波那契——写成《算盘书》（*Liber Abaci*），向欧洲人介绍印度—阿拉伯数字和用它们计算的方法。书里有一道练习题：',
            '把一对兔子关在围墙里。假定每对兔子每个月生下一对小兔，小兔出生一个月后也开始生育，兔子都不会死。**一年以后，一共有多少对兔子？**',
            '斐波那契一个月一个月地数：1、2、3、5、8、13……每个月的对数都是前两个月之和，到年底一共 377 对。这列数后来就叫**斐波那契数**。',
            '为什么是"前两个之和"？把兔子分成两类：{i|成年的}对数 $a$，{j|刚出生的}对数 $y$。下个月，成年的 = 原来的成年 + 长大的幼兔，新生的 = 原来的成年生的：$$\\begin{bmatrix}\\ci{a}\\\\\\cj{y}\\end{bmatrix}\\longmapsto\\begin{bmatrix}1&1\\\\1&0\\end{bmatrix}\\begin{bmatrix}\\ci{a}\\\\\\cj{y}\\end{bmatrix}.$$**每过一个月，就是乘一次同一个矩阵。**拖动右图的月份，或者按"播放"。',
            '一年是乘 12 次；要问第 100 个月，就得乘 100 次。能不能一步算到？1843 年，法国数学家比内发表了一个公式，直接写出第 $n$ 项（棣莫弗在 18 世纪 20—30 年代就已经得到过）。它的秘密藏在这个矩阵的特征值里。',
            '网页排名也是同一类问题：谷歌要把一个巨大的链接矩阵乘上很多次。这一章就来看，**同一个矩阵乘很多次**，到底会发生什么。',
          ]);

          let m = 5, timer = 0;
          const MAXR = 8;
          const F = W.figure(fig, { title: '兔子的家谱', legend: [['green', '成年的一对'], ['accent', '新生的一对']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 10, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), R = Math.min(m, MAXR), rows = rabbitRows(R);
              const top = 9.25, dy = R ? Math.min(1.2, 7.9 / R) : 1;
              const X0 = 0.35, X1 = 8.55;
              const xs = rows.map(() => []);
              const last = rows[R];
              last.forEach((_, i) => { xs[R][i] = X0 + (i + 0.5) * (X1 - X0) / last.length; });
              for (let t = R - 1; t >= 0; t--) {
                const sum = new Array(rows[t].length).fill(0), cnt = new Array(rows[t].length).fill(0);
                rows[t + 1].forEach((nd, i) => { sum[nd.par] += xs[t + 1][i]; cnt[nd.par]++; });
                xs[t] = sum.map((s, i) => s / cnt[i]);
              }
              const gap = p.sx((X1 - X0) / last.length);
              const r = U.clamp(gap * 0.36, 1.8, 7);
              for (let t = 1; t <= R; t++) {
                rows[t].forEach((nd, i) => {
                  p.seg(xs[t - 1][nd.par], top - (t - 1) * dy, xs[t][i], top - t * dy,
                    { color: nd.ad ? c.ink2 : c.accent, width: 1, alpha: nd.ad ? 0.35 : 0.55, glow: false });
                });
              }
              rows.forEach((row, t) => {
                row.forEach((nd, i) => p.dot(xs[t][i], top - t * dy, { color: nd.ad ? c.green : c.accent, r: nd.ad ? r : r * 0.8, ring: r > 4 ? 1.5 : 0, glow: false }));
                p.label(String(row.length), 9.75, top - t * dy, { align: 'right', size: 12, color: c.ink2, num: true });
              });
              p.labelPx('对数', p.X(9.75), 12, { align: 'right', size: 11, color: c.muted });
              if (m > MAXR) {
                const more = [];
                for (let k = MAXR + 1; k <= m; k++) { const s = rabbits(k); more.push(s.a + s.y); }
                p.labelPx('第 ' + (MAXR + 1) + '–' + m + ' 个月：' + more.join('、') + ' 对（画不下了）', p.W / 2, p.H - 14, { align: 'center', size: 12.5, color: c.ink2, bg: true });
              }
            },
          });
          const eq = el('div', { class: 'z2d-eq' });
          F.el.insertBefore(eq, F.controls);
          const sl = W.slider({ label: '第几个月', min: 0, max: 12, step: 1, value: m, fmt: v => (v ? '第 ' + v + ' 个月末' : '开始'), onInput: v => { stop(); m = Math.round(v); upd(); } });
          const play = W.playBtn(on => {
            if (on) {
              if (m >= 12) { m = 0; upd(); }
              timer = U.interval(() => { if (m >= 12) { stop(); return; } m++; upd(); }, 850);
            } else stop();
          }, { small: true });
          function stop() { if (timer) { clearInterval(timer); timer = 0; } play.playing = false; }
          F.controls.append(sl, play);
          F.setCaption('每一行是一个月：成年的一对往下连出两条线（自己，和生下的一对），新生的一对只连一条（它长大了）。');
          const ro = W.readouts(fig);
          const ra = W.readout('成年 $a$', { parent: ro, color: 'green' });
          const ry = W.readout('新生 $y$', { parent: ro, color: 'accent' });
          const rt = W.readout('一共', { parent: ro });
          function upd() {
            const s = rabbits(m), s0 = m ? rabbits(m - 1) : null;
            sl.value = m;
            ra.set(String(s.a)); ry.set(String(s.y)); rt.set(s.a + s.y + ' 对');
            const v = (a, y) => '\\begin{bmatrix}\\ci{' + a + '}\\\\\\cj{' + y + '}\\end{bmatrix}';
            eq.innerHTML = m ? U.tex(v(s.a, s.y) + '=\\begin{bmatrix}1&1\\\\1&0\\end{bmatrix}' + v(s0.a, s0.y)) : U.tex(v(1, 0) + '\\quad\\text{（开始：一对成年兔）}');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：换到特征基 ================= */
      {
        id: 'eigenbasis', kind: 'lesson', title: '换到特征基',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '前两章找到了特征向量和特征值。它们有什么用？一般的矩阵把整张网格斜着拉、斜着推，算 $A\\vec x$ 时每个分量都搅在一起。**有没有一组坐标，让矩阵在里面只是"沿坐标轴伸缩"？**' });
          U.paras(text, [
            '有：就用特征向量当坐标轴。右图左半边是平常的坐标，两条{k|蓝线}是 $A$ 的两条特征方向 $\\vec v_1$、$\\vec v_2$，淡蓝的斜网格沿着它们铺开。',
            '**第一步，换到特征基**：把{x|金色}的 $\\vec x$ 拆成 $c_1\\vec v_1+c_2\\vec v_2$。第一章说过，新坐标 $\\vec c=P^{-1}\\vec x$，$P$ 的两列就是 $\\vec v_1$、$\\vec v_2$。右半边画的就是这组新坐标。',
            '**第二步，伸缩**：$A\\vec v_1=\\lambda_1\\vec v_1$，$A\\vec v_2=\\lambda_2\\vec v_2$，所以 $c_1$ 乘 $\\lambda_1$，$c_2$ 乘 $\\lambda_2$，各管各的。在右边的方格里，这只是横着拉、竖着压——一个**对角矩阵** $\\Lambda$。',
            '**第三步，换回来**：$A\\vec x=\\lambda_1c_1\\vec v_1+\\lambda_2c_2\\vec v_2=P(\\Lambda\\vec c)$。按"播放"把三步走一遍；金色的 $\\vec x$ 可以拖。',
          ]);
          W.keybox(text, {
            title: '对角化', tex: 'A=P\\,\\Lambda\\,P^{-1},\\qquad P=\\big[\\,\\ck{\\vec v_1}\\;\\;\\ck{\\vec v_2}\\,\\big],\\quad\\Lambda=\\begin{bmatrix}\\ck{\\lambda_1}&0\\\\0&\\ck{\\lambda_2}\\end{bmatrix}',
            note: '从右往左读：$P^{-1}$ 换到特征基，$\\Lambda$ 伸缩，$P$ 换回来。这就是第一章的 $P^{-1}AP$：在特征基下，$A$ 的矩阵恰好是对角的 $\\Lambda$。',
          });
          U.paras(text, [
            '换几组矩阵试试。"$\\lambda=1,\\frac12$"那一组每列和为 1，像第三章的转移矩阵；它和"$\\lambda=2,\\frac12$"的特征方向相同，只是伸缩的倍数不同。"斐波那契"那一组是兔子的矩阵，后面几幕的主角。',
            '这一招要求特征向量够用：$2\\times2$ 矩阵要有两条不同的特征方向，才铺得成一组基。$n\\times n$ 矩阵怎样判断够不够，下一幕来讲；不够用时怎么办，本章后半会碰到。',
          ]);
          W.quiz(text, {
            q: '$A=P\\Lambda P^{-1}$ 作用在 $\\vec x$ 上，**最先**做的是哪一步？',
            options: ['$P^{-1}$：换到特征基', '$\\Lambda$：伸缩', '$P$：换回来', '三步同时做'], answer: 0, cols: 2,
            explain: '离 $\\vec x$ 最近的先做（卷一第四章）：$P\\Lambda P^{-1}\\vec x=P\\big(\\Lambda(P^{-1}\\vec x)\\big)$。',
            wrongExplain: '是 $P^{-1}$。离 $\\vec x$ 最近的先做：$P\\Lambda P^{-1}\\vec x=P\\big(\\Lambda(P^{-1}\\vec x)\\big)$。',
          });

          let key = 'st', u = 0, x = PRE.st.x0.slice(), anim = null;
          const OL = [-3.3, -0.4], OR = [3.3, -0.4], HW = 3.1, YLO = -2.0, YHI = 2.95;
          const inBox = (v, at) => v[0] > -HW && v[0] < HW && v[1] + at[1] > YLO + 0.15 && v[1] + at[1] < YHI - 0.25;
          function fits(v) {
            const Q = PRE[key], cc = LA.mv(Q.Pi, v), lc = [cc[0] * Q.lam[0], cc[1] * Q.lam[1]];
            return inBox(v, OL) && inBox(LA.mv(Q.A, v), OL) && inBox(LA.scale(cc, Q.rs), OR) && inBox(LA.scale(lc, Q.rs), OR);
          }
          function fitX(v) {
            if (fits(v)) return v;
            let lo = 0, hi = 1;
            for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (fits(LA.scale(v, mid))) lo = mid; else hi = mid; }
            return LA.scale(v, lo);
          }
          const F = W.figure(fig, { title: '同一个 $A\\vec x$，两种坐标', legend: [['gold', '$\\vec x$ · $\\vec c$'], ['blue', '特征方向'], ['violet', '结果']] });
          const p = new Plot(F.body, {
            xmin: -6.6, xmax: 6.6, ymin: YLO, ymax: YHI, equal: true, grid: false, axes: false, height: 320,
            draw(p) {
              const c = C(), Q = PRE[key];
              const s = U.sine(U.clamp(u - 1, 0, 1));
              const sig = Q.lam.map(l => 1 + (l - 1) * s);
              const PD = LA.mul(Q.P, diag(sig[0], sig[1]));
              const cc = LA.mv(Q.Pi, x), dc = [cc[0] * sig[0], cc[1] * sig[1]];
              const v1 = [Q.P[0][0], Q.P[1][0]], v2 = [Q.P[0][1], Q.P[1][1]];
              const kDec = U.smooth(u / 0.55), kC = U.smooth((u - 0.45) / 0.45), kY = U.smooth((u - 1) / 0.15), fin = u >= 2.995;
              /* ---- 左：平常的坐标 ---- */
              clipX(p, p.v.xmin, -0.05, () => {
                gridAt(p, I2, { at: OL, color: c.ink2, alpha: 0.11, range: 9, axes: true });
                gridAt(p, PD, { at: OL, step: 0.5, range: 14, alpha: 0.26, axes: false });
                eigLine(p, v1, { at: OL, width: 2, alpha: 0.75 });
                eigLine(p, v2, { at: OL, width: 1.4, alpha: 0.6 });
                const a1 = LA.scale(v1, dc[0]), a2 = LA.scale(v2, dc[1]), y = LA.add(a1, a2);
                if (kDec > 0) {
                  p.group(kDec, () => {
                    p.vec(OL[0], OL[1], a1[0], a1[1], { color: c.blue, width: 2.2 });
                    p.vec(OL[0], OL[1], a2[0], a2[1], { color: c.blue, width: 2.2 });
                    p.seg(OL[0] + a1[0], OL[1] + a1[1], OL[0] + y[0], OL[1] + y[1], { color: c.blue, width: 1.2, dash: [4, 4], alpha: 0.8 });
                    p.seg(OL[0] + a2[0], OL[1] + a2[1], OL[0] + y[0], OL[1] + y[1], { color: c.blue, width: 1.2, dash: [4, 4], alpha: 0.8 });
                  });
                  const big = u >= 1.5;
                  p.tex('la1', '\\ck{' + (big ? '\\lambda_1c_1' : 'c_1') + '\\vec v_1}', OL[0] + a1[0] / 2, OL[1] + a1[1] / 2, { dx: 8, dy: 10, ax: 0, ay: 0, size: 13, alpha: kDec, bg: true });
                  p.tex('la2', '\\ck{' + (big ? '\\lambda_2c_2' : 'c_2') + '\\vec v_2}', OL[0] + a2[0] / 2, OL[1] + a2[1] / 2, { dx: -8, dy: 0, ax: 1, ay: 0.5, size: 13, alpha: kDec, bg: true });
                }
                p.vec(OL[0], OL[1], x[0], x[1], { color: c.gold, width: 2.6, alpha: u > 1 ? 0.5 : 1 });
                p.tex('lx', '\\cx{\\vec x}', OL[0] + x[0], OL[1] + x[1], { dx: 10, dy: -10, ax: 0, ay: 1, size: 14 });
                if (kY > 0) {
                  p.vec(OL[0], OL[1], y[0], y[1], { color: c.violet, width: fin || u > 2 ? 3 : 2.2, alpha: kY });
                  if (u > 2.02) p.tex('ly', '\\cb{A\\vec x}', OL[0] + y[0], OL[1] + y[1], { dx: 10, dy: -10, ax: 0, ay: 1, size: 14, alpha: U.smooth((u - 2) / 0.3), bg: true });
                }
                p.labelPx('平常的坐标（î, ĵ）', 12, 16, { size: 12, color: c.ink2, bg: true });
              });
              /* ---- 右：特征坐标 ---- */
              clipX(p, 0.05, p.v.xmax, () => {
                const rs = Q.rs, D = diag(sig[0] * rs, sig[1] * rs);
                gridAt(p, D, { at: OR, step: 0.5, range: 14, alpha: 0.3, axes: false });
                p.seg(OR[0] - 9, OR[1], OR[0] + 9, OR[1], { color: c.blue, width: 2, alpha: 0.75 });
                p.seg(OR[0], OR[1] - 9, OR[0], OR[1] + 9, { color: c.blue, width: 1.4, alpha: 0.6 });
                p.tex('rv1', '\\ck{\\vec v_1}', OR[0] + HW - 0.15, OR[1], { dy: -10, ax: 1, ay: 1, size: 13 });
                p.tex('rv2', '\\ck{\\vec v_2}', OR[0], YHI - 0.1, { dx: 8, ax: 0, ay: 0, size: 13 });
                if (kC > 0) {
                  const cv = LA.scale(cc, rs);
                  p.vec(OR[0], OR[1], cv[0], cv[1], { color: c.gold, width: 2.6, alpha: kC * (u > 1 ? 0.5 : 1) });
                  p.tex('rc', '\\cx{\\vec c}', OR[0] + cv[0], OR[1] + cv[1], { dx: 10, dy: -10, ax: 0, ay: 1, size: 14, alpha: kC });
                }
                if (kY > 0) {
                  const lv = LA.scale(dc, rs);
                  p.seg(OR[0] + lv[0], OR[1] + lv[1], OR[0] + lv[0], OR[1], { color: Theme.a('violet', 0.7), width: 1, dash: [3, 4] });
                  p.seg(OR[0] + lv[0], OR[1] + lv[1], OR[0], OR[1] + lv[1], { color: Theme.a('violet', 0.7), width: 1, dash: [3, 4] });
                  p.vec(OR[0], OR[1], lv[0], lv[1], { color: c.violet, width: 2.6, alpha: kY });
                  if (u > 1.5) p.tex('rl', '\\cb{\\Lambda\\vec c}', OR[0] + lv[0], OR[1] + lv[1], { dx: 10, dy: 10, ax: 0, ay: 0, size: 14, bg: true });
                }
                p.labelPx('特征坐标（v₁, v₂）', p.X(0.05) + 12, 16, { size: 12, color: c.ink2, bg: true });
              });
              p.seg(0, p.v.ymin, 0, p.v.ymax, { color: c.rule, width: 1.5, glow: false });
              const mid = u < 0.01 ? '' : u < 1.02 ? '\\xrightarrow{\\;P^{-1}\\;}' : u < 2.02 ? '\\Lambda\\text{：伸缩}' : '\\xleftarrow{\\;\\;P\\;\\;}';
              if (mid) p.texPx('mid', mid, p.W / 2, p.H - 22, { size: 15, bg: true });
            },
          });
          p.handle({
            get: () => [OL[0] + x[0], OL[1] + x[1]],
            set: (a, b) => { x = fitX([U.clamp(a - OL[0], -HW, HW), U.clamp(b - OL[1], -2, 3)]); upd(); },
            color: 'gold',
          });
          const eq = el('div', { class: 'z2d-eq' });
          F.el.insertBefore(eq, F.controls);
          const sl = W.slider({
            label: '进度', min: 0, max: 3, step: 0.01, value: 0,
            fmt: v => (v < 0.01 ? '原样' : v < 0.995 ? '换到特征基' : v < 1.005 ? '已换到特征基' : v < 1.995 ? '伸缩' : v < 2.995 ? '换回来' : '三步做完'),
            onInput: v => { stop(); u = v; upd(); },
          });
          const play = W.playBtn(on => {
            if (on) anim = playSegs(() => u, v => { u = v; sl.value = v; upd(); }, () => { play.playing = false; anim = null; }, 3, 1.3, 0.45);
            else stop();
          }, { small: true });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), {
            value: key, onChange: v => { stop(); key = v; x = fitX(PRE[v].x0.slice()); u = 0; sl.value = 0; upd(); },
          });
          F.controls.append(seg, sl, play);
          const ro = W.readouts(fig);
          const rc = W.readout('$\\vec c=P^{-1}\\vec x$', { parent: ro, color: 'gold' });
          const rl = W.readout('$\\Lambda\\vec c$', { parent: ro, color: 'violet' });
          const ry = W.readout('$A\\vec x=P\\,(\\Lambda\\vec c)$', { parent: ro, color: 'violet' });
          function upd() {
            const Q = PRE[key], cc = LA.mv(Q.Pi, x);
            eq.innerHTML = U.tex('A=' + tm(Q.A) + '=' + Q.PTex + lamMatTex(Q) + Q.PiTex);
            rc.set(pt(cc));
            rl.set(pt([cc[0] * Q.lam[0], cc[1] * Q.lam[1]]));
            ry.set(pt(LA.mv(Q.A, x)));
            if (u >= 2.995) ctx.award('b4-diag');
            p.request();
          }
          x = fitX(x);
          upd();
        },
      },

      /* ================= 3 讲解：什么时候能对角化（n×n 的判别） ================= */
      {
        id: 'criterion', kind: 'lesson', title: '什么时候能对角化',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const A0 = CRIT.ex.A, Pi0 = LA.inv(CRIT_P);
          W.why(text, { text: '上一幕的对角化要特征向量够用：$2\\times2$ 矩阵要有两条不同的特征方向。换成 $n\\times n$ 矩阵，能不能**不去试着凑**，就事先判断特征向量够不够？' });
          U.paras(text, [
            '先把定义说清楚：如果有可逆矩阵 $P$ 和对角矩阵 $\\Lambda$，使 $A=P\\Lambda P^{-1}$，就说 $n\\times n$ 矩阵 $A$ **可对角化**。',
            '每个特征值 $\\lambda$ 有两个"重数"（第三章「代数重数与几何重数」）：**代数重数** $a(\\lambda)$——$\\lambda$ 是特征多项式 $p(\\lambda)=\\det(A-\\lambda I)$ 的几重根；**几何重数** $g(\\lambda)=\\dim E_\\lambda=n-\\operatorname{rank}(A-\\lambda I)$——属于 $\\lambda$ 的线性无关的特征向量最多几个。总有 $1\\le g(\\lambda)\\le a(\\lambda)$。',
          ]);
          W.keybox(text, {
            title: '可对角化的判别',
            tex: '\\begin{aligned}A\\ \\text{可对角化}&\\iff A\\ \\text{有}\\ n\\ \\text{个线性无关的特征向量}\\\\&\\iff g(\\lambda_1)+\\cdots+g(\\lambda_s)=n\\\\&\\iff p(\\lambda)\\ \\text{分解完，且每个}\\ g(\\lambda_i)=a(\\lambda_i)\\end{aligned}',
            note: '$\\lambda_1,\\dots,\\lambda_s$ 是互不相同的特征值。"分解完"指 $p(\\lambda)=(\\lambda_1-\\lambda)^{a_1}\\cdots(\\lambda_s-\\lambda)^{a_s}$，各个 $\\lambda_i$ 都在所考虑的数里（实数，或复数）；允许复数时这一条总成立。**推论**：$n$ 个特征值互不相同 ⇒ 可对角化（每个 $a_i=1$，而 $1\\le g_i\\le a_i$）。',
          });
          U.paras(text, [
            '**证明**　第一个 ⇔：$A=P\\Lambda P^{-1}$ 就是 $AP=P\\Lambda$。逐列比较，$A\\vec p_j=\\lambda_j\\vec p_j$：$P$ 的第 $j$ 列是属于 $\\lambda_j$ 的特征向量，而 $P$ 可逆 ⇔ 这 $n$ 列线性无关（卷一第七章）。反过来，有 $n$ 个无关的特征向量，把它们排成 $P$、把对应的特征值排成 $\\Lambda$ 就行。',
            '第二个 ⇔：从每个特征空间 $E_{\\lambda_i}$ 各取一组基，合起来共 $g_1+\\cdots+g_s$ 个向量。它们线性无关：设某个组合为 $\\vec0$，把属于同一个 $\\lambda_i$ 的项并成 $\\vec w_i\\in E_{\\lambda_i}$，得 $\\vec w_1+\\cdots+\\vec w_s=\\vec 0$。不为 $\\vec0$ 的那些 $\\vec w_i$ 是属于不同特征值的特征向量，彼此线性无关（第二章「特征空间」），加起来不可能是 $\\vec0$；所以每个 $\\vec w_i=\\vec0$，再由每组基无关，系数全是 0。反过来，任何一组无关的特征向量里，属于 $\\lambda_i$ 的至多 $g_i$ 个。所以无关的特征向量最多恰好 $g_1+\\cdots+g_s$ 个。',
            '第三个 ⇔：$p(\\lambda)$ 是 $n$ 次的，$a_1+\\cdots+a_s\\le n$，等号成立 ⇔ 分解完。于是 $$g_1+\\cdots+g_s\\ \\le\\ a_1+\\cdots+a_s\\ \\le\\ n.$$左边等于 $n$，当且仅当两个"≤"都取等号：分解完，并且（因为每一项都有 $g_i\\le a_i$）每个 $g_i=a_i$。',
          ]);
          W.qed(text);
          U.paras(text, [
            '**例题**　判断下面的矩阵能否对角化；能，就写出 $A=P\\Lambda P^{-1}$。$$A=' + texM(A0) + '$$',
            '**① 特征多项式**。左下角的 $2\\times2$ 块全是 0，$A$ 是分块上三角的，$p(\\lambda)$ 是两个对角块的特征多项式之积（第三章「n×n 的特征多项式」）：$$p(\\lambda)=\\det\\begin{bmatrix}1-\\lambda&1\\\\-2&4-\\lambda\\end{bmatrix}\\cdot\\det\\begin{bmatrix}-\\lambda&2\\\\-4&6-\\lambda\\end{bmatrix}$$$$=(\\lambda^2-5\\lambda+6)(\\lambda^2-6\\lambda+8)=(\\lambda-2)^2(\\lambda-3)(\\lambda-4).$$所以 $a(2)=2$，$a(3)=a(4)=1$。',
            '**② λ = 2**：$$A-2I=' + texM(sI(A0, 2)) + '\\ \\longrightarrow\\ \\begin{bmatrix}1&-1&0&0\\\\0&0&1&-1\\\\0&0&0&0\\\\0&0&0&0\\end{bmatrix}$$行最简形有两个主元，秩 2，$g(2)=4-2=2=a(2)$。自由变量 $x_2$、$x_4$ 分别取 1，得两个无关的特征向量 $(1,1,0,0)$ 与 $(0,0,1,1)$。',
            '**③ λ = 3、4** 都是单根，$1\\le g\\le a=1$，自动够用。解 $(A-3I)\\vec x=\\vec0$ 得 $(1,2,0,0)$，解 $(A-4I)\\vec x=\\vec 0$ 得 $(0,-1,1,2)$。',
            '**④ 拼起来**：$$P=' + texM(CRIT_P, { color: ckCols(4) }) + ',\\quad P^{-1}=' + texM(Pi0) + ',$$$\\Lambda=\\operatorname{diag}(2,2,3,4)$。验算 $AP=P\\Lambda$：$AP$ 的四列依次是 $2\\vec p_1,\\ 2\\vec p_2,\\ 3\\vec p_3,\\ 4\\vec p_4$。所以 $A=P\\Lambda P^{-1}$。',
            '**⑤ 只改一个数**：把右上角的 $a_{14}=1$ 换成 0。分块没变，特征多项式还是 $(\\lambda-2)^2(\\lambda-3)(\\lambda-4)$；可 $A-2I$ 的行最简形变成 $\\begin{bmatrix}1&-1&0&0\\\\0&0&1&0\\\\0&0&0&1\\\\0&0&0&0\\end{bmatrix}$，秩 3，$g(2)=1<a(2)=2$。属于 2 的特征向量只剩 $(1,1,0,0)$ 这一个方向，凑不满 4 个——**不能对角化**。特征值一模一样，结论却相反：光看特征值是不够的。',
            '右图可以动手：点矩阵里的数，每点一下加 1（到 4 以后回到 −2），或者换几个预置的矩阵。右边每个特征值占 $a$ 格，其中涂{k|蓝}的 $g$ 格是找得到的无关特征向量，{t|空着的}是缺的。格子全部涂满，才能对角化。',
            '"轮换"把四个坐标转一圈，特征值是 $1,-1,\\pm i$：四个互不相同，在复数里能对角化；可 $\\pm i$ 不是实数，$p(\\lambda)$ 在实数里分解不完，用实矩阵 $P$ 就办不到。',
          ]);
          W.quiz(text, {
            q: '一个 $5\\times5$ 实矩阵的特征值是 $1,2,3,4,5$。它能对角化吗？',
            options: ['一定能', '不一定，要看几何重数', '一定不能', '要先算出 $P^{-1}$ 才知道'], answer: 0, cols: 2,
            explain: '五个特征值互不相同，每个 $a=1$，而 $1\\le g\\le a$，只能 $g=a=1$：五个特征向量必定无关（推论）。',
            wrongExplain: '一定能。五个特征值互不相同，每个 $a=1$，而 $1\\le g\\le a$，只能 $g=a=1$：五个特征向量必定无关（推论）。',
          });

          let A = A0.map(r => r.slice()), key = 'ex', hov = null, info = analyze(A);
          const seen = { yes: false, no: false };
          const lay = p => {
            const cell = U.clamp(Math.min((p.W * 0.46 - 30) / 4, (p.H - 64) / 4), 24, 54);
            return { cell, x0: 22, y0: Math.max(30, (p.H - 4 * cell) / 2 + 4), xr: 22 + 4 * cell + 34 };
          };
          const F = W.figure(fig, { title: '数一数特征向量', legend: [['blue', '找得到的 $g$ 个'], ['accent', '缺的']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), Ly = lay(p), cs = Ly.cell;
              /* 左：可以点的 4×4 矩阵 */
              p.labelPx('点一个数：加 1', Ly.x0, 16, { size: 11.5, color: c.muted });
              p.px(g => {
                for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
                  const on = hov && hov[0] === i && hov[1] === j;
                  g.fillStyle = Theme.a(on ? 'gold' : 'ink2', on ? 0.22 : 0.07);
                  g.fillRect(Ly.x0 + j * cs + 2, Ly.y0 + i * cs + 2, cs - 4, cs - 4);
                }
                g.strokeStyle = c.ink2; g.lineWidth = 1.5; g.globalAlpha = 0.8;
                const xL = Ly.x0 - 4, xR = Ly.x0 + 4 * cs + 4, yT = Ly.y0 - 2, yB = Ly.y0 + 4 * cs + 2;
                g.beginPath(); g.moveTo(xL + 7, yT); g.lineTo(xL, yT); g.lineTo(xL, yB); g.lineTo(xL + 7, yB);
                g.moveTo(xR - 7, yT); g.lineTo(xR, yT); g.lineTo(xR, yB); g.lineTo(xR - 7, yB); g.stroke();
              });
              for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
                const v = A[i][j];
                p.labelPx(LA.fmt(v, 0), Ly.x0 + (j + 0.5) * cs, Ly.y0 + (i + 0.5) * cs, { size: Math.round(cs * 0.36), num: true, align: 'center', color: v ? c.ink : c.muted });
              }
              /* 右：每个特征值 a 格，涂蓝 g 格 */
              const G = info.groups, xr = Ly.xr, bw = U.clamp((p.W - xr - 96) / 4.6, 14, 26);
              p.labelPx('每个特征值：a 格，蓝的是 g', xr, 16, { size: 11.5, color: c.muted });
              const top = 40, dy = Math.min(54, (p.H - top - 50) / Math.max(1, G.length));
              G.forEach((g, q) => {
                const y = top + dy * (q + 0.5);
                p.labelPx('λ = ' + lamStr(g), xr, y, { size: 13.5, color: c.blue, base: 'middle' });
                const bx = xr + 84;
                for (let k = 0; k < g.a; k++) {
                  const x = bx + k * (bw + 6);
                  if (k < g.g) p.px(gg => { gg.fillStyle = Theme.a('blue', 0.55); gg.fillRect(x, y - bw / 2, bw, bw); gg.strokeStyle = c.blue; gg.lineWidth = 1.5; gg.strokeRect(x + 0.5, y - bw / 2 + 0.5, bw - 1, bw - 1); });
                  else p.px(gg => { gg.setLineDash([3, 3]); gg.strokeStyle = c.accent; gg.lineWidth = 1.5; gg.strokeRect(x + 0.5, y - bw / 2 + 0.5, bw - 1, bw - 1); });
                }
                p.labelPx('a=' + g.a + ' · g=' + g.g, bx + g.a * (bw + 6) + 4, y, { size: 11, color: g.g < g.a ? c.accent : c.muted });
              });
              const v = verdict();
              p.labelPx(v.short, xr, p.H - 18, { size: 13, color: v.ok ? c.blue : c.accent, bg: true });
            },
          });
          function hit(x, y) {
            const Ly = lay(p), px = p.X(x), py = p.Y(y);
            const j = Math.floor((px - Ly.x0) / Ly.cell), i = Math.floor((py - Ly.y0) / Ly.cell);
            return i >= 0 && i < 4 && j >= 0 && j < 4 ? [i, j] : null;
          }
          p.pointer({
            down: (x, y) => {
              const h = hit(x, y);
              if (!h) return false;
              const [i, j] = h;
              A[i][j] = A[i][j] >= 4 ? -2 : A[i][j] + 1;
              key = ''; seg.value = '';
              upd();
              return true;
            },
            move: (x, y, pressed) => { if (pressed) return; const h = hit(x, y); if (String(h) !== String(hov)) { hov = h; p.request(); } },
            leave: () => { hov = null; p.request(); },
          });
          function verdict() {
            const G = info.groups, real = G.every(g => !g.im), full = G.every(g => g.g === g.a);
            const sumG = G.filter(g => !g.im).reduce((s, g) => s + g.g, 0);
            const bad = G.find(g => g.g < g.a);
            if (real && full) return { ok: true, real: true, short: '✓ 格子全满：能对角化', long: '能对角化', sumG };
            if (full) return { ok: false, real: false, short: '实数里分解不完；复数里能', long: '实数里不能（有复数特征值）；允许复数就能', sumG };
            return { ok: false, short: '✗ λ = ' + lamStr(bad) + ' 缺 ' + (bad.a - bad.g) + ' 格：不能', long: '不能：λ = ' + lamStr(bad) + ' 的 g < a', sumG, real };
          }
          const eq = el('div', { class: 'z2d-eq' });
          F.el.insertBefore(eq, F.controls);
          const seg = W.seg(Object.keys(CRIT).map(k => ({ label: CRIT[k].label, value: k })), {
            value: key, onChange: v => { key = v; A = CRIT[v].A.map(r => r.slice()); upd(); },
          });
          F.controls.append(seg);
          F.setCaption('"改一个数"只把例题右上角的 1 换成 0。特征值相同，几何重数却少了一个。');
          const ro = W.readouts(fig);
          const rS = W.readout('实特征向量最多 $\\sum g$ 个', { parent: ro, color: 'blue' });
          const rV = W.readout('结论', { parent: ro });
          function upd() {
            info = analyze(A);
            const v = verdict();
            eq.innerHTML = U.tex('p(\\lambda)=\\det(A-\\lambda I)=' + factorTex(info.roots, info.rest));
            rS.set(v.sumG + ' / 4');
            rV.set(v.long);
            if (v.real) { if (v.ok) seen.yes = true; else seen.no = true; }
            if (seen.yes && seen.no) ctx.award('b4-crit');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：乘 k 次 ================= */
      {
        id: 'power', kind: 'lesson', title: '乘 k 次',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '本章开头的问题：把一个矩阵乘 100 次。老老实实地乘，就是 99 次矩阵乘法；矩阵一大，每一次都是成千上万次乘法。**对角化能帮上什么忙？**' });
          U.paras(text, [
            '先算 $A^2$：$$A^2=(P\\Lambda P^{-1})(P\\Lambda P^{-1})=P\\Lambda\\,(P^{-1}P)\\,\\Lambda P^{-1}=P\\Lambda^2P^{-1}.$$中间的 $P^{-1}P=I$ 抵消了——"换回来"紧接着"又换过去"，等于什么也没做。',
            '乘 $k$ 次也一样，中间的 $k-1$ 对 $P^{-1}P$ 全部抵消：',
          ]);
          W.keybox(text, {
            title: '乘 k 次', tex: 'A^k=P\\,\\Lambda^k\\,P^{-1},\\qquad\\Lambda^k=\\begin{bmatrix}\\ck{\\lambda_1}^k&0\\\\0&\\ck{\\lambda_2}^k\\end{bmatrix}',
            note: '对角矩阵的 $k$ 次方，只是对角线上的数各自乘 $k$ 次方，没有交叉项。在特征基里，乘 100 次和乘 1 次一样简单。',
          });
          U.paras(text, [
            '右图把 $\\Lambda^k$ 的两个数画在对数刻度上：每乘一次，就往上（或往下）走同样的一步，所以是两条直线。把 $k$ 拖到 100：$2^{100}\\approx1.27\\times10^{30}$，而 $(\\frac12)^{100}\\approx7.9\\times10^{-31}$。',
            '代回 $A^k=P\\Lambda^kP^{-1}$，就得到 $A^k$ 的每一个数（图上方的算式）。$k$ 很大时，含 $\\lambda_2^k$ 的那一份小到看不见，$A^k$ 几乎只剩 $\\lambda_1^k$ 那一份——本章后半的主角。',
            '数一数运算量。两个 $n\\times n$ 矩阵相乘要 $n^3$ 次乘法，直接乘 $k$ 次约 $(k-1)n^3$ 次。对角化以后，$\\Lambda^k$ 只是 $n$ 个数各自乘方，$n(k-1)$ 次；再乘回 $P$ 和 $P^{-1}$，约 $n^3+n^2$ 次。读数里换成 $100\\times100$、$1000\\times1000$ 的矩阵比一比。',
          ]);
          W.callout(text, { kind: 'note', title: '代价在哪里', text: '求特征值、特征向量本身也要花功夫（大约也是 $n^3$ 的量级），但只做一次。之后无论要 $A^{100}$ 还是 $A^{1000}$，都只是换一个指数。' });

          let key = 'st', k = 10, n = 100;
          const F = W.figure(fig, { title: '$\\Lambda^k$：两个数各自乘方（对数刻度）', legend: [['blue', '$\\lambda_1^k$ · $\\lambda_2^k$']] });
          const p = new Plot(F.body, {
            xmin: -7, xmax: 106, ymin: -35, ymax: 35, height: 290, grid: true, axes: true, xstep: 20, ystep: 10, xlabel: 'k', ylabel: '',
            yfmt: y => '10' + sup(y),
            draw(p) {
              const c = C(), Q = PRE[key];
              Q.lam.forEach((l, i) => {
                const lg = Math.log10(Math.abs(l));
                p.seg(0, 0, 100, 100 * lg, { color: c.blue, width: i ? 1.6 : 2.6, alpha: i ? 0.6 : 0.9, dash: i ? [6, 4] : null });
                const y = k * lg;
                p.dot(k, y, { color: c.blue, r: i ? 4.5 : 5.5 });
                const v = Math.pow(l, k);
                const up = i === 0 ? y < 20 : y < -20;
                const lab = '\\ck{\\lambda_' + (i + 1) + '^{' + k + '}=' + sciTex(v) + '}';
                p.tex('lam' + i, lab, k, y, { dx: k > 60 ? -10 : 10, dy: up ? -12 : 12, ax: k > 60 ? 1 : 0, ay: up ? 1 : 0, size: 13.5, bg: true });
              });
              if (Q.lam[1] < 0) p.labelPx('（ψ 是负数：ψᵏ 正负交替，虚线画的是它的大小）', 14, p.H - 16, { size: 11.5, color: c.muted, bg: true });
            },
          });
          const eq = el('div', { class: 'z2d-eq' });
          F.el.insertBefore(eq, F.controls);
          const seg = W.seg(Object.keys(PRE).map(kk => ({ label: PRE[kk].label, value: kk })), { value: key, onChange: v => { key = v; upd(); } });
          const sk = W.slider({ label: '$k$', min: 0, max: 100, step: 1, value: k, fmt: v => String(Math.round(v)), onInput: v => { k = Math.round(v); upd(); } });
          const sn = W.seg([{ label: '$2\\times2$', value: 2 }, { label: '$100\\times100$', value: 100 }, { label: '$1000\\times1000$', value: 1000 }], { value: n, onChange: v => { n = v; upd(); } });
          F.controls.append(seg, sk, sn);
          F.setCaption('实线是 $\\lambda_1^k$，虚线是 $|\\lambda_2^k|$。最下面一排按钮只影响读数：换成多大的矩阵来数运算量。');
          const ro = W.readouts(fig);
          const rd = W.readout('直接乘：$(k-1)n^3$', { parent: ro });
          const rp = W.readout('对角化：$n^3+n^2+n(k-1)$', { parent: ro, color: 'blue' });
          const rr = W.readout('省下', { parent: ro });
          function upd() {
            const Q = PRE[key];
            const Lk = diag(Math.pow(Q.lam[0], k), Math.pow(Q.lam[1], k));
            const Ak = LA.mul(LA.mul(Q.P, Lk), Q.Pi);
            eq.innerHTML = '<span class="z2d-nm">' + U.md(key === 'fb' ? '斐波那契：$A^k$ 的四个数就是 $F_{k+1},F_k,F_k,F_{k-1}$' : '上一幕的 $A$（' + Q.label + '）') + '</span>'
              + U.tex('A^{' + k + '}=P\\,\\Lambda^{' + k + '}P^{-1}=' + matTex(Ak, { color: true }));
            const direct = Math.max(0, k - 1) * n * n * n, viaD = k === 0 ? 0 : n * n * n + n * n + n * Math.max(0, k - 1);
            rd.set(intFmt(direct) + ' 次');
            rp.set(intFmt(viaD) + ' 次');
            rr.set(k <= 1 ? '—' : viaD < direct ? '约 ' + LA.fmt(direct / viaD, direct / viaD < 10 ? 1 : 0) + ' 倍' : '没省下');
            if (k >= 100) ctx.award('b4-power');
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：斐波那契数的公式 ================= */
      {
        id: 'fibmatrix', kind: 'lesson', title: '斐波那契数的公式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '斐波那契数要一项一项往后加：想要第 100 项，得先算出前 99 项。**能不能不经过前面的项，直接写出 $F_n$？**' });
          U.paras(text, [
            '把相邻两项排成一列：$$\\begin{bmatrix}F_{n+1}\\\\F_n\\end{bmatrix}=\\begin{bmatrix}1&1\\\\1&0\\end{bmatrix}\\begin{bmatrix}F_n\\\\F_{n-1}\\end{bmatrix}.$$这正是兔子的矩阵 $Q$。从 $(F_1,F_0)=(1,0)$ 出发乘 $n$ 次，就到了 $(F_{n+1},F_n)$。',
            '所以只要算 $Q^n$。$Q$ 的迹是 1、行列式是 $-1$，特征方程是 $\\lambda^2-\\lambda-1=0$（第三章），两个根是 $$\\ck{\\varphi}=\\tfrac{1+\\sqrt5}2\\approx1.618,\\qquad\\ck{\\psi}=\\tfrac{1-\\sqrt5}2\\approx-0.618,$$对应的特征向量是 $(\\varphi,1)$ 与 $(\\psi,1)$。',
            '起点拆开：$(1,0)=\\tfrac1{\\sqrt5}\\big[(\\varphi,1)-(\\psi,1)\\big]$。乘 $n$ 次，两份各乘 $\\varphi^n$、$\\psi^n$。只看第二个分量：',
          ]);
          W.keybox(text, {
            title: '斐波那契数的公式', tex: 'F_n=\\frac{\\ck{\\varphi}^n-\\ck{\\psi}^n}{\\sqrt5}',
            note: '它以法国数学家比内（1843）的名字命名，但棣莫弗在 18 世纪 20—30 年代就得到了它。满是 $\\sqrt5$ 的式子，算出来却总是整数。',
          });
          U.paras(text, [
            '右图上方是相邻两项的比 $F_{n+1}/F_n$：一大一小地夹向{k|$\\varphi$}。因为 $\\psi$ 是负数，$\\psi^n$ 正负交替，而且越来越小。',
            '下方是第 $n$ 项的精确值和公式的计算值。把 $n$ 拉到 100：$F_{100}=354\\,224\\,848\\,179\\,261\\,915\\,075$。公式在电脑里算，前十几位都对，后面就错了。错的不是公式：电脑里的小数只存 16 位左右的有效数字。要精确的大数，得用整数来乘——本章的"反复平方"。',
          ]);
          W.quiz(text, {
            q: '$F_{n+1}/F_n$ 一会儿比 $\\varphi$ 大、一会儿比 $\\varphi$ 小，原因是？',
            options: ['$\\psi$ 是负数，$\\psi^n$ 正负交替', '$\\varphi$ 是无理数', '电脑的舍入误差', '兔子分成年和新生两种'], answer: 0, cols: 2,
            explain: '$F_{n+1}/F_n-\\varphi=\\dfrac{\\sqrt5\\,\\psi^n}{\\varphi^n-\\psi^n}$：符号跟着 $\\psi^n$ 走，$n$ 每加 1 就变一次号；大小每次乘约 $|\\psi/\\varphi|\\approx0.38$。',
            wrongExplain: '是因为 $\\psi$ 是负数。$F_{n+1}/F_n-\\varphi=\\dfrac{\\sqrt5\\,\\psi^n}{\\varphi^n-\\psi^n}$：符号跟着 $\\psi^n$ 走，大小每次乘约 $|\\psi/\\varphi|\\approx0.38$。',
            onResult: () => ctx.award('b4-fib'),
          });

          let n = 12;
          const NMAX = 20;
          const ratio = j => Number(fibBig(j + 1)) / Number(fibBig(j));
          let firstFail = -1;
          for (let j = 0; j <= 100; j++) { if (BigInt(Math.round((Math.pow(PHI, j) - Math.pow(PSI, j)) / S5)) !== fibBig(j)) { firstFail = j; break; } }
          const F = W.figure(fig, { title: '$F_{n+1}/F_n$ 夹向 $\\varphi$', legend: [['gold', '$F_{n+1}/F_n$'], ['blue', '$\\varphi$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: NMAX + 1, ymin: 0.88, ymax: 2.12, height: 280, grid: true, axes: true, xstep: 5, ystep: 0.25, xlabel: 'n', ylabel: '',
            draw(p) {
              const c = C(), nn = Math.min(n, NMAX);
              p.hline(PHI, { color: c.blue, width: 2, dash: null, alpha: 0.85 });
              p.tex('phi', '\\ck{\\varphi\\approx1.618}', NMAX + 0.8, PHI, { dy: -8, ax: 1, ay: 1, size: 13, bg: true });
              const pts = [];
              for (let j = 1; j <= NMAX; j++) pts.push([j, ratio(j)]);
              p.path(pts, { color: c.gold, width: 1.2, alpha: 0.45, glow: false });
              pts.forEach(([j, r]) => p.dot(j, r, { color: c.gold, r: j === nn ? 6 : 3.2, alpha: j <= nn ? 1 : 0.35 }));
              const r = ratio(nn);
              if (n <= NMAX) p.tex('cur', '\\cx{\\tfrac{F_{' + (nn + 1) + '}}{F_{' + nn + '}}=' + LA.fmt(r, 6) + '}', nn, r, { dx: nn > 14 ? -10 : 10, dy: r > PHI ? -10 : 10, ax: nn > 14 ? 1 : 0, ay: r > PHI ? 1 : 0, size: 13, bg: true });
              else p.labelPx('图上只画到 n = ' + NMAX + '；n = ' + n + ' 时与 φ 只差约 ' + U.sig(Math.abs(S5 * Math.pow(PSI / PHI, n)), 2), p.W - 12, 16, { align: 'right', size: 11.5, color: c.muted, bg: true });
            },
          });
          const big = el('div', { class: 'z2d-big' });
          F.body.appendChild(big);
          const sn = W.slider({ label: '$n$', min: 1, max: 100, step: 1, value: n, fmt: v => String(Math.round(v)), onInput: v => { n = Math.round(v); upd(); } });
          const b100 = W.btn('$n=100$', () => { n = 100; sn.value = 100; upd(); }, { small: true });
          F.controls.append(sn, b100);
          const ro = W.readouts(fig);
          const rr = W.readout('$F_{n+1}/F_n$', { parent: ro, color: 'gold' });
          const re = W.readout('与 $\\varphi$ 相差', { parent: ro, color: 'accent' });
          const rf = W.readout('公式第一次出错', { parent: ro });
          function upd() {
            const ex = fibBig(n).toString();
            const fl = (Math.pow(PHI, n) - Math.pow(PSI, n)) / S5;
            const fs = BigInt(Math.round(fl)).toString();
            let same = 0;
            if (fs.length === ex.length) while (same < ex.length && ex[same] === fs[same]) same++;
            const show = (s, from) => {
              let out = '';
              for (let i = 0; i < s.length; i++) {
                if (i > 0 && (s.length - i) % 3 === 0) out += ' ';
                out += i >= from ? '<b class="z2d-bad">' + s[i] + '</b>' : s[i];
              }
              return out;
            };
            big.innerHTML = '<div class="z2d-bl"><span class="z2d-bk">' + U.tex('F_{' + n + '}') + ' 精确（整数相加）</span><span class="z2d-bv">' + grp(ex) + '</span></div>'
              + '<div class="z2d-bl"><span class="z2d-bk">公式（电脑小数）</span><span class="z2d-bv">' + show(fs, fs.length === ex.length ? same : 0) + '</span></div>';
            const r = Number(fibBig(n + 1)) / Number(fibBig(n));
            rr.set(LA.fmt(r, 10));
            const d = S5 * Math.pow(PSI, n) / (Math.pow(PHI, n) - Math.pow(PSI, n));
            re.set(sciHtml(d, 3));
            rf.set(firstFail > 0 ? U.tex('n=' + firstFail) : '—');
            if (n >= 100) ctx.award('b4-fib');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 讲解：主特征值说了算（两节） ================= */
      {
        id: 'dominant', kind: 'lesson', title: '主特征值说了算',
        render(body, ctx) {
          /* ---------- 第一节：方向转向 v₁ ---------- */
          {
            const { text, fig } = L.split(body);
            W.why(text, { text: '斐波那契公式里，$\\psi^n$ 那一项越来越小，最后几乎只剩 $\\varphi^n$。这是斐波那契数的巧合，还是**所有矩阵乘很多次都会这样**？' });
            U.paras(text, [
              '一般地，把起点拆成 $\\cx{\\vec x}=c_1\\vec v_1+c_2\\vec v_2$，乘 $k$ 次：$$A^k\\vec x=c_1\\lambda_1^k\\vec v_1+c_2\\lambda_2^k\\vec v_2=\\lambda_1^k\\Big(c_1\\vec v_1+c_2\\big(\\tfrac{\\lambda_2}{\\lambda_1}\\big)^k\\vec v_2\\Big).$$',
              '如果 $|\\lambda_1|>|\\lambda_2|$，括号里的第二份每乘一次就缩小 $|\\lambda_2/\\lambda_1|$ 倍。只要 $c_1\\ne0$，$A^k\\vec x$ 的**方向**就越来越贴近主特征向量 $\\vec v_1$。',
            ]);
            W.keybox(text, {
              title: '主特征值说了算', tex: 'A^k\\cx{\\vec x}\\approx c_1\\,\\ck{\\lambda_1}^k\\,\\ck{\\vec v_1}\\qquad(k\\text{ 很大})',
              note: '偏差每一步缩小约 $|\\lambda_2/\\lambda_1|$ 倍：比值越接近 0，收敛越快；越接近 1，越慢。矩阵更大时也一样，看绝对值第二大的特征值。',
            });
            U.paras(text, [
              '右图只看方向：每乘一次 $A$，就把结果缩回单位长度——长短不影响方向，这样数字也不会越乘越大或越乘越小。点从{x|金色}的起点出发，一步步跳向{k|粗蓝线}。拖动比值 $\\lambda_2/\\lambda_1$，看收敛变快、变慢；比值为负时，点在蓝线两侧来回跳，就像 $F_{n+1}/F_n$。',
              '这种"一遍遍乘、再缩回来"的算法叫**幂迭代**；1929 年，冯·米塞斯与波拉切克-盖林格把它写成了一种系统的数值方法。它不解特征方程，只用乘法和加法，就能求出主特征向量。',
            ]);
            const A1 = 30 * D2R, A2 = 112 * D2R;
            const V1 = [Math.cos(A1), Math.sin(A1)], V2 = [Math.cos(A2), Math.sin(A2)];
            const P = [[V1[0], V2[0]], [V1[1], V2[1]]], Pi = LA.inv(P);
            let r = 0.6, K = 6, th0 = 95 * D2R;
            const Amat = () => LA.mul(LA.mul(P, diag(1, r)), Pi);
            function iter(k) {
              const A = Amat(), out = [];
              let x = [Math.cos(th0), Math.sin(th0)];
              out.push(x);
              for (let j = 0; j < k; j++) { x = LA.mv(A, x); const L0 = LA.norm(x) || 1; x = [x[0] / L0, x[1] / L0]; out.push(x); }
              return out;
            }
            const F = W.figure(fig, { title: '只看方向：一步步转向 $\\vec v_1$', legend: [['gold', '起点'], ['violet', '乘过以后'], ['blue', '特征方向']] });
            const p = new Plot(F.body, {
              xmin: -1.45, xmax: 1.45, ymin: -1.2, ymax: 1.3, equal: true, grid: false, axes: false, height: 300,
              draw(p) {
                const c = C(), xs = iter(K);
                p.circle(0, 0, 1, { color: Theme.a('ink2', 0.35), width: 1, glow: false });
                eigLine(p, V1, { width: 3, alpha: 0.85, len: 3 });
                eigLine(p, V2, { width: 1.3, alpha: 0.55, dash: [6, 5], len: 3 });
                p.tex('v1', '\\ck{\\vec v_1}', 1.32 * V1[0], 1.32 * V1[1], { dy: -6, size: 14 });
                p.tex('v2', '\\ck{\\vec v_2}', 1.18 * V2[0], 1.18 * V2[1], { dx: 10, size: 13 });
                for (let j = 1; j < xs.length; j++) p.seg(xs[j - 1][0], xs[j - 1][1], xs[j][0], xs[j][1], { color: Theme.a('violet', 0.5), width: 1, glow: false });
                xs.forEach((q, j) => { if (j) p.dot(q[0], q[1], { color: c.violet, r: 3.4, alpha: 0.35 + 0.65 * (j / xs.length) }); });
                const last = xs[xs.length - 1];
                p.vec(0, 0, last[0], last[1], { color: K ? c.violet : c.gold, width: 2.6 });
                if (K) p.tex('xk', '\\cb{\\vec x_{' + K + '}}', last[0], last[1], { dx: last[0] >= 0 ? 10 : -10, dy: 10, ax: last[0] >= 0 ? 0 : 1, ay: 0, size: 14, bg: true });
                p.tex('x0', '\\cx{\\vec x_0}', Math.cos(th0), Math.sin(th0), { dx: -12, dy: -6, ax: 1, ay: 1, size: 14, bg: true });
              },
            });
            p.handle({ get: () => [Math.cos(th0), Math.sin(th0)], set: (a, b) => { th0 = Math.atan2(b, a); upd(); }, color: 'gold' });
            const sr = W.slider({ label: '$\\lambda_2/\\lambda_1$', min: -0.95, max: 0.95, step: 0.01, value: r, color: 'blue', fmt: v => LA.fmt(v, 2), onInput: v => { r = v; upd(); } });
            const sk = W.slider({ label: '乘了几次 $k$', min: 0, max: 30, step: 1, value: K, fmt: v => String(Math.round(v)), onInput: v => { K = Math.round(v); upd(); } });
            F.controls.append(sr, sk);
            F.setCaption('金色的点可以拖：换一个起点。起点正好在虚线 $\\vec v_2$ 上（$c_1=0$）时，永远转不过来。');
            const ro = W.readouts(fig);
            const ra = W.readout('与 $\\vec v_1$ 的夹角', { parent: ro, color: 'violet' });
            const rq = W.readout('$|\\lambda_2/\\lambda_1|^k$', { parent: ro, color: 'blue' });
            const rn = W.readout('夹角小于 0.1° 要乘', { parent: ro });
            function upd() {
              const xs = iter(K), ang = lineAngle(xs[xs.length - 1], V1);
              ra.set(ang < 0.01 ? sciHtml(ang, 2) + '°' : LA.fmt(ang, 2) + '°');
              rq.set(sciHtml(Math.pow(Math.abs(r), K), 3));
              const c1 = LA.mv(Pi, xs[0])[0];
              if (Math.abs(c1) < 1e-6) rn.set('永远到不了');
              else {
                const ys = iter(400);
                const j = ys.findIndex(q => lineAngle(q, V1) < 0.1);
                rn.set(j < 0 ? '400 次以上' : j + ' 次');
              }
              p.request();
            }
            upd();
          }

          /* ---------- 第二节：回到网页排名 ---------- */
          {
            const S2 = L.split(body);
            const RM = webRun('M', 25), RG = webRun('G', 25);
            U.paras(S2.text, [
              '**终极问题**：序章里，排名是"被链接矩阵乘了以后不变"的向量；第三章知道了，每列和为 1 的矩阵一定有特征值 1。现在看清楚，为什么"一遍遍地乘"就能把排名算出来。',
              '在序章的示意网络里，链接矩阵 $M$ 的最大特征值是 1，排名 $\\ck{\\vec\\pi}$ 就是它的特征向量；其余特征值的绝对值都小于 1，最大的约 ' + LA.fmt(RM.lam2, 2) + '。从均匀分布出发，每乘一次，偏离排名的那几份就缩小一次：$$\\vec x_k=\\ck{\\vec\\pi}+(\\text{其余成分})\\times|\\lambda_2|^k\\text{ 左右}.$$',
              '右图：拖动"第几轮"，或者按"播放"。柱子是各网页此刻的分数，{k|蓝色}短线是最后的排名；下面是"最大偏差"的对数图，几乎是一条直线：每轮乘约 $|\\lambda_2|$。',
              '换成"谷歌矩阵 $G$"：谷歌把链接矩阵稍作修正——85% 的时候跟着链接走，15% 的时候随便跳到任一网页（第七、八章细讲）。排名略有变化，$|\\lambda_2|$ 却从约 ' + LA.fmt(RM.lam2, 2) + ' 降到约 ' + LA.fmt(RG.lam2, 2) + '（恰好乘了 0.85），收敛更快：11 轮后偏差已小于 $10^{-4}$。',
            ]);
            let which = 'G', k = 0, timer = 0;
            const R = () => (which === 'G' ? RG : RM);
            const KM = 25;
            const F2 = W.figure(S2.fig, { title: '幂迭代：六个网页', legend: [['violet', '第 k 轮的分数'], ['blue', '排名 $\\vec\\pi$'], ['accent', '偏差']] });
            const q = new Plot(F2.body, {
              xmin: 0, xmax: 10, ymin: 0, ymax: 10, height: 340, grid: false, axes: false,
              draw(p) {
                const c = C(), Rn = R(), x = Rn.xs[k];
                // 上：柱状图
                const base = 5.55, sc = 10.5;
                p.seg(0.4, base, 9.6, base, { color: c.axis, width: 1, glow: false });
                WEB.names.forEach((nm, i) => {
                  const cx = 1.05 + i * 1.55, w = 0.95;
                  p.rect(cx - w / 2, base, w, x[i] * sc, { fill: Theme.a(k ? 'violet' : 'gold', 0.3), color: k ? c.violet : c.gold, width: 1.4, glow: false });
                  const pv = base + Rn.pi[i] * sc;
                  p.seg(cx - w / 2 - 0.12, pv, cx + w / 2 + 0.12, pv, { color: c.blue, width: 2.6 });
                  p.label(nm, cx, base, { dy: 11, align: 'center', size: 12, color: c.ink2 });
                  p.label(LA.fmt(x[i], 3), cx, base + Math.max(x[i], Rn.pi[i]) * sc, { dy: -10, align: 'center', size: 11, color: c.ink2, mono: true });
                });
                // 下：误差的对数图
                const X = j => 1.0 + j / KM * 8.5, Y = e => 0.45 + (Math.log10(Math.max(e, 1e-12)) + 8) / 8 * 3.7;
                p.seg(X(0), Y(1e-8), X(KM), Y(1e-8), { color: c.axis, width: 1, glow: false });
                p.seg(X(0), Y(1e-8), X(0), Y(1), { color: c.axis, width: 1, glow: false });
                [0, -2, -4, -6, -8].forEach(e => {
                  p.seg(X(0), Y(Math.pow(10, e)), X(KM), Y(Math.pow(10, e)), { color: c.grid || c.rule, width: 1, alpha: e === -4 ? 0 : 0.5, glow: false });
                  p.label('10' + sup(e), X(0), Y(Math.pow(10, e)), { dx: -6, align: 'right', size: 10.5, color: c.muted, num: true });
                });
                p.seg(X(0), Y(1e-4), X(KM), Y(1e-4), { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.6, glow: false });
                p.label('10⁻⁴', X(KM), Y(1e-4), { dy: -8, align: 'right', size: 10.5, color: c.ink2 });
                [0, 5, 10, 15, 20, 25].forEach(j => p.label(String(j), X(j), Y(1e-8), { dy: 9, align: 'center', size: 10.5, color: c.muted, num: true }));
                // 参考线：每轮乘 |λ₂|
                const C0 = Rn.err[20] / Math.pow(Rn.lam2, 20);
                p.seg(X(0), Y(C0), X(KM), Y(C0 * Math.pow(Rn.lam2, KM)), { color: c.blue, width: 1.2, dash: [5, 4], alpha: 0.7 });
                const pts = Rn.err.map((e, j) => [X(j), Y(e)]);
                p.path(pts, { color: c.accent, width: 1.2, alpha: 0.35, glow: false });
                p.path(pts.slice(0, k + 1), { color: c.accent, width: 2 });
                pts.forEach((q0, j) => p.dot(q0[0], q0[1], { color: c.accent, r: j === k ? 5 : 2.6, alpha: j <= k ? 1 : 0.3, glow: j === k }));
                p.tex('slope', '\\ck{\\times|\\lambda_2|\\approx' + LA.fmt(Rn.lam2, 2) + '\\text{ 每轮}}', X(16), Y(C0 * Math.pow(Rn.lam2, 16)), { dx: 8, dy: 8, ax: 0, ay: 0, size: 12, bg: true });
              },
            });
            const segW = W.seg([{ label: '链接矩阵 $M$', value: 'M' }, { label: '谷歌矩阵 $G$', value: 'G' }], { value: which, onChange: v => { which = v; upd(); } });
            const skk = W.slider({ label: '第几轮 $k$', min: 0, max: KM, step: 1, value: k, fmt: v => String(Math.round(v)), onInput: v => { stop(); k = Math.round(v); upd(); } });
            const play = W.playBtn(on => {
              if (on) {
                if (k >= KM) { k = 0; upd(); }
                timer = U.interval(() => { if (k >= KM) { stop(); return; } k++; upd(); }, 520);
              } else stop();
            }, { small: true });
            function stop() { if (timer) { clearInterval(timer); timer = 0; } play.playing = false; }
            F2.controls.append(segW, skk, play);
            const ro2 = W.readouts(S2.fig);
            const r1 = W.readout('最大偏差', { parent: ro2, color: 'accent' });
            const r2 = W.readout('这一轮 ÷ 上一轮', { parent: ro2 });
            const r3 = W.readout('$|\\lambda_2|$', { parent: ro2, color: 'blue' });
            const r4 = W.readout('第一名', { parent: ro2, color: 'blue' });
            function upd() {
              const Rn = R();
              skk.value = k;
              r1.set(sciHtml(Rn.err[k], 3));
              r2.set(k ? LA.fmt(Rn.err[k] / Rn.err[k - 1], 3) : '—');
              r3.set(LA.fmt(Rn.lam2, 4));
              const top = Rn.pi.indexOf(Math.max(...Rn.pi));
              r4.set(WEB.names[top] + ' ' + LA.fmt(Rn.pi[top], 3));
              if (Rn.err[k] < 1e-4) ctx.award('b4-dominant');
              q.request();
            }
            upd();
          }
        },
      },

      /* ================= 7 应用：向日葵 ================= */
      {
        id: 'sunflower', kind: 'world', tag: '植物学', title: '向日葵的黄金角',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const GOLD = 360 / (PHI * PHI);
          U.paras(text, [
            '数一数向日葵花盘上的螺旋：顺时针一组，逆时针一组，条数常常是相邻的两个斐波那契数，比如 34 与 55；大花盘上是 55 与 89。',
            '花盘中心不断长出新的小花（将来的种子），每一粒都比上一粒多转一个固定的角度。1979 年，沃格尔（Helmut Vogel）在《数学生物科学》上给出一个简单的模型：第 $n$ 粒转过 $n\\times137.5^\\circ$，离中心的距离正比于 $\\sqrt n$。右图就按这个模型画了 720 粒。',
            '137.5° 叫**黄金角**：$360^\\circ\\div\\varphi^2\\approx' + LA.fmt(GOLD, 3) + '^\\circ$。拖动转角，哪怕只偏零点几度，种子就聚成一条条"旋臂"，臂与臂之间留出空隙；正好是黄金角时，铺得最匀。',
            '螺旋条数从哪来？转角与一整圈之比 $\\alpha/360^\\circ$ 如果接近某个分数 $p/q$，第 $n$ 粒和第 $n+q$ 粒就几乎在同一个方向上，一串连起来，就是 $q$ 条螺旋中的一条。黄金角的比值是 $1/\\varphi^2\\approx0.382$，它最好的分数近似恰好是 $\\tfrac{13}{34}$、$\\tfrac{21}{55}$、$\\tfrac{34}{89}$……分子分母都是斐波那契数。用"染色"把 34 条或 55 条螺旋标出来。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '$\\tfrac{F_n}{F_{n+2}}\\to\\tfrac1{\\varphi^2}$，因为相邻斐波那契数之比趋向兔子矩阵的主特征值 $\\varphi$；误差一正一负地缩小，来自另一个特征值 $\\psi<0$。花盘上数出来的螺旋，就是这些分数的分母。' });
          W.callout(text, { kind: 'note', title: '不总是斐波那契', text: '2016 年发表的一项公众科学实验（为纪念晚年研究过植物叶序的图灵）数了 657 个向日葵花盘。在最可靠的 768 个螺旋计数里，565 个恰好是斐波那契数；其余的不少是它们的"近亲"，比如比斐波那契数少 1。大自然常常、但不总是照公式长。' });

          const N = 720;
          let alpha = GOLD, fam = 0;
          const F = W.figure(fig, { title: '沃格尔的向日葵（720 粒）', legend: [['gold', '种子'], ['violet', '隔一条螺旋染色']] });
          const p = new Plot(F.body, {
            xmin: -1.08, xmax: 1.08, ymin: -1.08, ymax: 1.08, equal: true, grid: false, axes: false, height: 340,
            draw(p) {
              const c = C(), cx0 = p.X(0), cy0 = p.Y(0), Rpx = Math.abs(p.sx(1));
              const rd = U.clamp(0.42 * Rpx * Math.sqrt(PI / N), 1.4, 6);
              let rank = null;
              if (fam) {
                const pp = Math.round(fam * alpha / 360);
                rank = j => ((j * pp) % fam + fam) % fam;
              }
              p.px(cx => {
                for (let n0 = 1; n0 <= N; n0++) {
                  const r = Math.sqrt(n0 / N) * Rpx, t = n0 * alpha * D2R;
                  const on = rank ? rank(n0 % fam) % 2 === 0 : true;
                  cx.globalAlpha = rank ? (on ? 0.95 : 0.55) : 0.9;
                  cx.fillStyle = rank ? (on ? c.violet : c.gold) : c.gold;
                  cx.beginPath(); cx.arc(cx0 + r * Math.cos(t), cy0 - r * Math.sin(t), rd * (0.55 + 0.45 * Math.sqrt(n0 / N)), 0, PI * 2); cx.fill();
                }
              });
              if (fam) p.labelPx(fam + ' 条螺旋（相邻两条一紫一金）', 12, 16, { size: 12, color: c.ink2, bg: true });
            },
          });
          const sa = W.slider({ label: '转角 $\\alpha$', min: 135, max: 140, step: 0.01, value: alpha, color: 'gold', fmt: v => LA.fmt(v, 2) + '°', onInput: v => { alpha = v; upd(); } });
          const bg = W.btn('黄金角', () => { alpha = GOLD; sa.value = GOLD; upd(); }, { small: true });
          const sf = W.seg([{ label: '不染色', value: 0 }, { label: '34 条', value: 34 }, { label: '55 条', value: 55 }], { value: fam, onChange: v => { fam = v; upd(); } });
          F.controls.append(sa, bg, sf);
          const ro = W.readouts(fig);
          const r1 = W.readout('$\\alpha/360^\\circ$', { parent: ro, color: 'gold' });
          const r2 = W.readout('与黄金角相差', { parent: ro });
          const r3 = W.readout('可能的螺旋条数（最佳分数的分母）', { parent: ro, color: 'violet' });
          function upd() {
            const x = alpha / 360;
            r1.set(LA.fmt(x, 5));
            r2.set(Math.abs(alpha - GOLD) < 0.005 ? '0（就是黄金角）' : LA.fmt(alpha - GOLD, 2) + '°');
            const cv = convergents(x, 5, 100).map(q => q[1]);
            r3.set(cv.length ? cv.join(' · ') : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用：两个连着的摆 ================= */
      {
        id: 'pendulums', kind: 'world', tag: '物理学', title: '两个连着的摆',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1665 年 2 月，荷兰物理学家惠更斯身体不适待在屋里，盯着挂在同一根横梁上的两台摆钟。他发现：不管开始时怎样，过了大约半小时，两个钟摆总是步调一致、一左一右地反着摆。他把这叫作两个钟的"共鸣"（sympathy）。是那根横梁，把一个摆的晃动传给了另一个。',
            '把横梁换成一根弱弹簧，现象更清楚：只推左边的摆，它会慢慢停下来，右边的摆却越摆越大；然后又倒回来。能量在两个摆之间来来回回，这叫**拍**。',
            '用两个数记下状态：两个摆偏离竖直的角度 $(\\ci{\\theta_1},\\cj{\\theta_2})$。每个摆受到的"往回拉"的力，一份来自重力（正比于自己的偏角），一份来自弹簧（正比于两个偏角之差）：$$\\begin{bmatrix}a+\\kappa&-\\kappa\\\\-\\kappa&a+\\kappa\\end{bmatrix}\\begin{bmatrix}\\ci{\\theta_1}\\\\\\cj{\\theta_2}\\end{bmatrix}.$$',
            '这个矩阵的两个特征向量：{k|$(1,1)$}，两摆同向，弹簧不伸不缩，特征值 $a$；{k|$(1,-1)$}，两摆反向，弹簧两头一起使劲，特征值 $a+2\\kappa$。往回拉得越"硬"，摆得越快（高中物理：简谐运动的周期 $T=2\\pi\\sqrt{m/k}$），所以反向摆比同向摆快一点。',
            '换到这两个特征方向当坐标，两个摆就"解开"了：同向的那一份、反向的那一份，各按自己的节奏摆，互不干扰。只推左边的摆，$(1,0)=\\tfrac12(1,1)+\\tfrac12(1,-1)$：两个节奏一会儿合拍、一会儿错拍，就成了拍。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '状态 $(\\theta_1,\\theta_2)$ 在右图右边的平面上画出一条乱糟糟的路线，可它在两条{k|蓝线}方向上的投影，各自是干净的来回振动。对角化把一个"互相牵扯"的系统，拆成几个"各管各"的系统——分析振动的标准办法（第二章高楼的"振型"）。惠更斯看到的一左一右，正是 $(1,-1)$ 这个模式；为什么偏偏剩下它，2002 年还有物理学家专门做实验来研究。' });

          const T1 = 1.6, W1 = 2 * PI / T1;
          let kap = 0.08, start = 'one', t = 0, playing = true;
          const STARTS = { one: [0.3, 0], same: [0.22, 0.22], opp: [0.22, -0.22] };
          const W2 = () => W1 * Math.sqrt(1 + 2 * kap);
          const amps = () => { const s = STARTS[start]; return [(s[0] + s[1]) / 2, (s[0] - s[1]) / 2]; };
          const th = tt => { const [a1, a2] = amps(), m1 = a1 * Math.cos(W1 * tt), m2 = a2 * Math.cos(W2() * tt); return [m1 + m2, m1 - m2, m1, m2]; };
          const F = W.figure(fig, { title: '弹簧连着的两个摆', legend: [['green', '左摆 $\\theta_1$'], ['accent', '右摆 $\\theta_2$'], ['blue', '两个模式'], ['gold', '状态']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 12, ymin: 0, ymax: 6.2, equal: true, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), [a, b] = th(t);
              // 摆
              const P1 = [1.75, 5.7], P2 = [4.75, 5.7], Lp = 3.1;
              p.seg(0.6, 5.7, 5.9, 5.7, { color: c.ink2, width: 3, glow: false });
              const bob = (P, q) => [P[0] + Lp * Math.sin(q), P[1] - Lp * Math.cos(q)];
              const B1 = bob(P1, a), B2 = bob(P2, b);
              const s1 = [P1[0] + 0.55 * (B1[0] - P1[0]), P1[1] + 0.55 * (B1[1] - P1[1])], s2 = [P2[0] + 0.55 * (B2[0] - P2[0]), P2[1] + 0.55 * (B2[1] - P2[1])];
              const zig = [], NZ = 14, dx = s2[0] - s1[0], dy = s2[1] - s1[1], Ls = Math.hypot(dx, dy), nx = -dy / Ls, ny = dx / Ls;
              for (let i = 0; i <= NZ; i++) { const f = i / NZ, o = (i === 0 || i === NZ) ? 0 : (i % 2 ? 0.13 : -0.13); zig.push([s1[0] + dx * f + nx * o, s1[1] + dy * f + ny * o]); }
              p.path(zig, { color: c.muted, width: 1.4, glow: false });
              p.seg(P1[0], P1[1], B1[0], B1[1], { color: c.ink2, width: 2, glow: false });
              p.seg(P2[0], P2[1], B2[0], B2[1], { color: c.ink2, width: 2, glow: false });
              p.circle(B1[0], B1[1], 0.27, { fill: c.green, color: c.green, width: 1.5 });
              p.circle(B2[0], B2[1], 0.27, { fill: c.accent, color: c.accent, width: 1.5 });
              // 最近 24 秒的两条记录
              const span = 24, X0 = 0.5, X1 = 6.1;
              [[0, 1.42, c.green], [1, 0.58, c.accent]].forEach(([i, yc, col]) => {
                const pts = [];
                const t0 = Math.max(0, t - span);
                for (let j = 0; j <= 240; j++) { const tt = t0 + span * j / 240; if (tt > t) break; pts.push([X0 + (X1 - X0) * j / 240, yc + th(tt)[i] / 0.32 * 0.36]); }
                p.seg(X0, yc, X1, yc, { color: c.axis, width: 1, alpha: 0.5, glow: false });
                if (pts.length > 1) p.path(pts, { color: col, width: 1.5 });
              });
              p.label('最近 24 秒', X0, 1.95, { size: 10.5, color: c.muted });
              // 状态平面 (θ₁, θ₂)
              const Sc = [9.1, 3.2], sc = 2.25 / 0.32;
              p.seg(Sc[0] - 2.5, Sc[1], Sc[0] + 2.5, Sc[1], { color: c.green, width: 1, alpha: 0.45, glow: false });
              p.seg(Sc[0], Sc[1] - 2.5, Sc[0], Sc[1] + 2.5, { color: c.accent, width: 1, alpha: 0.45, glow: false });
              p.label('θ₁', Sc[0] + 2.5, Sc[1], { dy: 10, align: 'right', size: 12, color: c.green, math: true });
              p.label('θ₂', Sc[0], Sc[1] + 2.5, { dx: 6, size: 12, color: c.accent, math: true });
              const d = 2.3 / Math.SQRT2;
              p.seg(Sc[0] - d, Sc[1] - d, Sc[0] + d, Sc[1] + d, { color: c.blue, width: 1.8, alpha: 0.8 });
              p.seg(Sc[0] - d, Sc[1] + d, Sc[0] + d, Sc[1] - d, { color: c.blue, width: 1.8, alpha: 0.8 });
              p.tex('m1', '\\ck{(1,1)}', Sc[0] + d, Sc[1] + d, { dx: 4, dy: -4, ax: 0, ay: 1, size: 12 });
              p.tex('m2', '\\ck{(1,-1)}', Sc[0] + d, Sc[1] - d, { dx: 4, dy: 4, ax: 0, ay: 0, size: 12 });
              const trail = [];
              for (let j = 0; j <= 90; j++) { const tt = t - 3 + 3 * j / 90; if (tt < 0) continue; const q = th(tt); trail.push([Sc[0] + q[0] * sc, Sc[1] + q[1] * sc]); }
              if (trail.length > 1) p.path(trail, { color: c.gold, width: 1.2, alpha: 0.45, glow: false });
              const [, , m1, m2] = th(t);
              const e1 = [Sc[0] + m1 * sc, Sc[1] + m1 * sc], e2 = [Sc[0] + m2 * sc, Sc[1] - m2 * sc], S0 = [Sc[0] + a * sc, Sc[1] + b * sc];
              p.seg(S0[0], S0[1], e1[0], e1[1], { color: Theme.a('blue', 0.6), width: 1, dash: [3, 3] });
              p.seg(S0[0], S0[1], e2[0], e2[1], { color: Theme.a('blue', 0.6), width: 1, dash: [3, 3] });
              p.dot(e1[0], e1[1], { color: c.blue, r: 4 });
              p.dot(e2[0], e2[1], { color: c.blue, r: 4 });
              p.dot(S0[0], S0[1], { color: c.gold, r: 5.5 });
            },
          });
          U.loop(dt => { if (playing) { t += dt; p.request(); } });
          const sk = W.slider({ label: '弹簧 $\\kappa/a$', min: 0.02, max: 0.3, step: 0.01, value: kap, fmt: v => LA.fmt(v, 2), onInput: v => { kap = v; t = 0; upd(); } });
          const ss = W.seg([{ label: '只推左边', value: 'one' }, { label: '同向推', value: 'same' }, { label: '反向推', value: 'opp' }], { value: start, onChange: v => { start = v; t = 0; upd(); } });
          const play = W.playBtn(on => { playing = on; }, { small: true, playing: true });
          F.controls.append(ss, sk, play);
          F.setCaption('右边的平面：横轴是 $\\theta_1$，纵轴是 $\\theta_2$；金点是此刻的状态，两个蓝点是它在两条模式线上的投影——各自只是来回摆。');
          const ro = W.readouts(fig);
          const r1 = W.readout('同向 $(1,1)$ 的份额', { parent: ro, color: 'blue' });
          const r2 = W.readout('反向 $(1,-1)$ 的份额', { parent: ro, color: 'blue' });
          const r3 = W.readout('周期：同向 · 反向', { parent: ro });
          const r4 = W.readout('拍：能量换一个来回', { parent: ro });
          function upd() {
            const [a1, a2] = amps(), w2 = W2();
            r1.set(LA.fmt(a1 / D2R, 1) + '°');
            r2.set(LA.fmt(a2 / D2R, 1) + '°');
            r3.set(LA.fmt(T1, 2) + ' s · ' + LA.fmt(2 * PI / w2, 2) + ' s');
            r4.set(a1 && a2 ? LA.fmt(2 * PI / (w2 - W1), 1) + ' s' : '没有拍');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用：反复平方 ================= */
      {
        id: 'fastpow', kind: 'world', tag: '计算机', title: '反复平方',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '对角化给出了公式和直觉，但要算精确的大整数（比如 $F_{1000}$，200 多位），带着 $\\sqrt5$ 的小数靠不住。计算机的标准做法是：直接用整数矩阵乘，但**不一个一个地乘**。',
            '把 $A$ 平方得 $A^2$，再平方得 $A^4$，再平方得 $A^8$……平方 6 次就到了 $A^{64}$。$100=64+32+4$，所以 $$A^{100}=A^{64}\\,A^{32}\\,A^{4},$$再乘 2 次。一共 8 次矩阵乘法，而不是 99 次。',
            '要用哪几块，看 $k$ 的二进制：$100$ 写成二进制是 $1100100$，三个 1 分别对应 $4$、$32$、$64$。一般地，平方 $\\lfloor\\log_2k\\rfloor$ 次，再乘的次数比二进制里 1 的个数少一。拖动右图的 $k$。',
            '这个想法撑起了每天的网上加密。1977 年提出的 RSA 加密，要算一个数的 $e$ 次方（再除以一个大数取余数）。最常用的 $e=65537=2^{16}+1$：平方 16 次、再乘 1 次就够。解密时的指数长达约两千个二进制位，反复平方也只要几千次乘法；一个一个乘，次数比宇宙里的原子还多得多。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '矩阵乘法满足结合律（卷一第四章），所以 $A^{64}A^{32}A^4$ 怎么分组都一样。$F_k$ 是兔子矩阵 $Q^k$ 右上角的那个数：用反复平方，只做 $\\log_2k$ 量级次整数乘法就能精确算出——对角化告诉我们它约等于 $\\varphi^k/\\sqrt5$，反复平方把它一位不差地算出来。' });

          let k = 100;
          const F = W.figure(fig, { title: '平方，再平方', legend: [['gold', '要用的那几块'], ['violet', '乘起来']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 12, ymin: 0, ymax: 5, height: 280, grid: false, axes: false,
            draw(p) {
              const c = C(), m = Math.floor(Math.log2(k)), nb = m + 1;
              const sp = 11 / nb, w = Math.min(1.05, sp * 0.8), y0 = 3.05, h = 0.95;
              const cxs = [];
              for (let j = 0; j <= m; j++) {
                const cx = 0.5 + sp * (j + 0.5), on = (k >> j) & 1;
                cxs.push(cx);
                p.rect(cx - w / 2, y0, w, h, { fill: Theme.a(on ? 'gold' : 'ink2', on ? 0.32 : 0.08), color: on ? c.gold : Theme.a('ink2', 0.5), width: on ? 1.8 : 1, glow: false });
                p.tex('b' + j, 'A^{' + (1 << j) + '}', cx, y0 + h / 2, { size: nb > 9 ? 12.5 : 14.5, color: on ? 'gold' : 'muted' });
                p.label(String(on), cx, y0, { dy: 12, align: 'center', size: 13, mono: true, color: on ? c.gold : c.muted });
                if (j < m) p.arrow(cx + w / 2 + 0.03, y0 + h / 2, cx + sp - w / 2 - 0.03, y0 + h / 2, { color: c.ink2, width: 1.2, head: 6, alpha: 0.7, glow: false });
              }
              p.label('二进制（从右往左读）', 0.5, y0 - 0.62, { size: 10.5, color: c.muted });
              p.label('平方 →', 0.5, y0 + h + 0.3, { size: 10.5, color: c.muted });
              const rx = 6, ry = 0.55, rw = 1.8, rh = 0.8;
              for (let j = 0; j <= m; j++) if ((k >> j) & 1) p.seg(cxs[j], y0, rx, ry + rh, { color: c.violet, width: 1.4, alpha: 0.7 });
              p.rect(rx - rw / 2, ry, rw, rh, { fill: Theme.a('violet', 0.28), color: c.violet, width: 1.8, glow: false });
              p.tex('res', '\\cb{A^{' + k + '}}', rx, ry + rh / 2, { size: 14 });
            },
          });
          const fk = el('div', { class: 'z2d-big' });
          F.body.appendChild(fk);
          const sk = W.slider({ label: '$k$', min: 1, max: 1000, step: 1, value: k, fmt: v => String(Math.round(v)), onInput: v => { k = Math.round(v); upd(); } });
          F.controls.append(sk);
          const ro = W.readouts(fig);
          const rb = W.readout('$k$ 的二进制', { parent: ro, color: 'gold' });
          const rs = W.readout('反复平方：矩阵乘法', { parent: ro, color: 'violet' });
          const rn = W.readout('一个一个乘', { parent: ro });
          function upd() {
            const r = fibFast(k);
            rb.set('<span style="font-family:var(--mono)">' + k.toString(2) + '</span>');
            rs.set(r.sq + ' 次平方 + ' + r.mul + ' 次 = ' + (r.sq + r.mul) + ' 次');
            rn.set((k - 1) + ' 次');
            const s = r.F.toString();
            const shown = s.length <= 40 ? grp(s) : s.slice(0, 18) + '…' + s.slice(-12);
            fk.innerHTML = '<div class="z2d-bl"><span class="z2d-bk">' + U.tex('F_{' + k + '}') + '（' + s.length + ' 位）</span><span class="z2d-bv">' + shown + '</span></div>';
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 趣题：剪切能对角化吗 ================= */
      {
        id: 'shear', kind: 'puzzle', title: '剪切能对角化吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '对角化要一组由特征向量组成的基。每个矩阵都有吗？试试卷一里的老朋友——剪切 $$S=\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}.$$',
            '先在右图里找它的特征方向：拖动{x|金色}的 $\\vec x$ 绕一圈，看{b|紫色}的 $S\\vec x$ 什么时候和它在同一条直线上。找到了几条？',
          ]);
          let th = 50 * D2R, eps = 0, solved = !!ctx.state.solved;
          const Sm = () => [[1, 1], [eps, 1]];
          const F = W.figure(fig, { title: '找剪切的特征方向', legend: [['gold', '$\\vec x$'], ['violet', '$S\\vec x$'], ['blue', '特征方向']] });
          const p = new Plot(F.body, {
            xmin: -2.5, xmax: 2.5, ymin: -1.7, ymax: 1.9, equal: true, grid: false, axes: false, height: 320,
            draw(p) {
              const c = C(), S = Sm();
              gridAt(p, I2, { color: c.ink2, alpha: 0.1, range: 6, axes: true });
              gridAt(p, S, { range: 6, alpha: 0.22, axes: false });
              p.circle(0, 0, 1, { color: Theme.a('ink2', 0.35), width: 1, glow: false });
              if (solved) {
                if (eps > 1e-6) {
                  const s = Math.sqrt(eps);
                  eigLine(p, [1, s], { width: 2, alpha: 0.8 });
                  eigLine(p, [1, -s], { width: 2, alpha: 0.8 });
                  p.tex('e1', '\\ck{(1,\\sqrt\\varepsilon)}', 2.2, 2.2 * s, { dy: -8, ax: 1, ay: 1, size: 12.5, bg: true });
                  p.tex('e2', '\\ck{(1,-\\sqrt\\varepsilon)}', 2.2, -2.2 * s, { dy: 8, ax: 1, ay: 0, size: 12.5, bg: true });
                } else {
                  eigLine(p, [1, 0], { width: 3, alpha: 0.85 });
                  p.labelPx('只有这一条', p.X(2.3), p.Y(0) - 12, { align: 'right', size: 12, color: c.blue, bg: true });
                }
              }
              const x = [Math.cos(th), Math.sin(th)], y = LA.mv(S, x);
              const cr = Math.abs(x[0] * y[1] - x[1] * y[0]) / (LA.norm(y) || 1);
              const hit = cr < 0.035;
              p.vec(0, 0, x[0], x[1], { color: c.gold, width: 2.4 });
              p.vec(0, 0, y[0], y[1], { color: hit ? c.blue : c.violet, width: hit ? 3 : 2.4 });
              p.tex('lx', '\\cx{\\vec x}', x[0], x[1], { dx: -10, dy: -8, ax: 1, ay: 1, size: 14 });
              p.tex('ly', hit ? '\\ck{S\\vec x\\text{：方向不变}}' : '\\cb{S\\vec x}', y[0], y[1], { dx: 10, dy: -8, ax: 0, ay: 1, size: 13.5, bg: true });
            },
          });
          p.handle({ get: () => [Math.cos(th), Math.sin(th)], set: (a, b) => { th = Math.atan2(b, a); upd(); }, color: 'gold' });
          const se = W.slider({ label: '左下角 $\\varepsilon$', min: 0, max: 0.5, step: 0.005, value: 0, color: 'blue', fmt: v => LA.fmt(v, 3), onInput: v => { eps = v; upd(); } });
          F.controls.append(se);
          F.setCaption('淡蓝的格线是剪切之后的网格。');
          const ro = W.readouts(fig);
          ro.classList.add('z2d-ro');
          const rS = W.readout('矩阵', { parent: ro });
          const rl = W.readout('特征值', { parent: ro, color: 'blue' });
          const ra = W.readout('两条特征方向的夹角', { parent: ro, color: 'blue' });
          function upd() {
            se.style.display = solved ? '' : 'none';
            rS.set(U.tex(eps > 0 ? '\\begin{bmatrix}1&1\\\\' + LA.fmt(eps, 3) + '&1\\end{bmatrix}' : '\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}'));
            if (!solved) { rl.set('?'); ra.set('?'); }
            else if (eps > 1e-6) {
              const s = Math.sqrt(eps);
              rl.set(LA.fmt(1 + s, 3) + ' 与 ' + LA.fmt(1 - s, 3));
              ra.set(LA.fmt(2 * Math.atan(s) / D2R, 1) + '°');
            } else { rl.set('1（重根）'); ra.set('只有一条'); }
            p.request();
          }
          function reveal() {
            const tmp = el('div');
            U.paras(tmp, [
              '不能。$\\det(S-\\lambda I)=(1-\\lambda)^2$，只有一个特征值 $\\lambda=1$（重根）。$S-I=\\begin{bmatrix}0&1\\\\0&0\\end{bmatrix}$ 把 $(x,y)$ 送到 $(y,0)$，只有 $y=0$ 的向量被送到 $\\vec0$：特征向量只有横轴这一条方向。凑不出两个线性无关的特征向量，就没有特征基。',
              '还有一个更快的理由：假如 $S=P\\Lambda P^{-1}$，两个特征值都是 1，$\\Lambda=I$，那么 $S=PIP^{-1}=I$——可 $S$ 明明不是 $I$。',
              '它的幂也长得不一样：$S^k=\\begin{bmatrix}1&k\\\\0&1\\end{bmatrix}$，右上角每次加 1，是"$k$ 倍"地长，不是 $\\lambda^k$ 那样按倍数长。',
              '拖动新出现的 $\\varepsilon$ 滑块：$\\begin{bmatrix}1&1\\\\\\varepsilon&1\\end{bmatrix}$ 的特征值是 $1\\pm\\sqrt\\varepsilon$，有两条特征方向 $(1,\\pm\\sqrt\\varepsilon)$，能对角化。$\\varepsilon\\to0$ 时，两条方向越靠越近，最后并成一条——对角化就在这里失效。',
            ]);
            W.callout(tmp, { kind: 'deep', title: '若尔当块', text: '1870 年，法国数学家若尔当（Camille Jordan）在《置换与代数方程论》里，为研究另一类问题，最早写出了这类矩阵的标准形式：不能对角化的矩阵，也能换基变成"几乎对角"的样子——对角线上是特征值，紧挨着的上方放一些 1，叫**若尔当块**。$S$ 本身就是一个。接下来三幕就讲它：先看循环子空间，再算若尔当形，最后看若尔当块的 $k$ 次方。附卷《空间》会从不变子空间的角度再看它。' });
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          W.quiz(text, {
            q: '剪切 $S$ 能写成 $P\\Lambda P^{-1}$ 吗？',
            options: ['能：两个特征值都是 1', '能：特征值是 1 和 2', '不能：只有一条特征方向', '不能：特征值不是实数'], answer: 2, cols: 2,
            explain: '对！金色的 $\\vec x$ 转一圈，只有横着的时候 $S\\vec x$ 才和它同向。',
            wrongExplain: '不能，而且原因是只有一条特征方向：金色的 $\\vec x$ 转一圈，只有横着的时候 $S\\vec x$ 才和它同向。',
            onResult: () => { if (!solved) { solved = true; ctx.state.solved = true; ctx.save(); } upd(); reveal(); },
          });
          upd();
        },
      },

      /* ================= 12 讲解：循环子空间（克雷洛夫子空间） ================= */
      {
        id: 'cyclic', kind: 'lesson', title: '循环子空间',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '「主特征值说了算」里的幂迭代一遍遍地算 $\\vec x,\\ A\\vec x,\\ A^2\\vec x,\\dots$，只留下最后一个。可这一串向量**合在一起**张成的空间，本身就藏着 $A$ 的结构：它从哪一步起不再长大？长到几维？剪切那样对不了角的矩阵，也要从这里拆开。' });
          U.paras(text, [
            '取一个非零向量 $\\vec v$，不停地乘 $A$。这一串向量张成的子空间 $$Z(\\vec v)=\\operatorname{span}\\{\\vec v,\\ A\\vec v,\\ A^2\\vec v,\\ \\dots\\}$$叫 $\\vec v$ 生成的**循环子空间**，也叫**克雷洛夫子空间**。$\\mathbb R^n$ 里至多 $n$ 个向量线性无关，所以这一串迟早有一个落进前面那些张成的空间里。',
          ]);
          W.keybox(text, {
            title: '循环子空间的基',
            tex: '\\begin{gathered}k=\\min\\{\\,j:\\ A^j\\vec v\\in\\operatorname{span}\\{\\vec v,\\dots,A^{j-1}\\vec v\\}\\,\\}\\\\ \\Longrightarrow\\ \\vec v,\\ A\\vec v,\\ \\dots,\\ A^{k-1}\\vec v\\ \\text{是}\\ Z(\\vec v)\\ \\text{的基},\\quad\\dim Z(\\vec v)=k\\end{gathered}',
            note: '而且 $Z(\\vec v)$ 是 $A$ 的**不变子空间**（$A(Z)\\subseteq Z$），是包含 $\\vec v$ 的不变子空间里**最小**的一个。',
          });
          U.paras(text, [
            '**证明**　*无关*：假如 $\\vec v,\\dots,A^{k-1}\\vec v$ 线性相关，取组合里系数不为 0 的最高次项 $A^j\\vec v$（$j\\le k-1$），把它单独移到一边，就得到 $A^j\\vec v\\in\\operatorname{span}\\{\\vec v,\\dots,A^{j-1}\\vec v\\}$——这与 $k$ 最小矛盾。（$j=0$ 时就是 $\\vec v=\\vec 0$，也不可能。）',
            '*不变*：记 $W=\\operatorname{span}\\{\\vec v,\\dots,A^{k-1}\\vec v\\}$。$A$ 把基向量 $A^j\\vec v$ 送到 $A^{j+1}\\vec v$：$j<k-1$ 时它还是基向量；$j=k-1$ 时它是 $A^k\\vec v$，按 $k$ 的定义也在 $W$ 里。所以 $A(W)\\subseteq W$。于是 $A^{k+1}\\vec v=A(A^k\\vec v)\\in W$，依此类推，每个 $A^m\\vec v$ 都在 $W$ 里：$Z(\\vec v)=W$。',
            '*最小*：包含 $\\vec v$ 的不变子空间一定含 $A\\vec v$，从而含 $A^2\\vec v$……也就含 $W$。',
          ]);
          W.qed(text);
          U.paras(text, [
            '第 $k$ 步落回来的关系式 $$A^k\\vec v=c_0\\vec v+c_1A\\vec v+\\cdots+c_{k-1}A^{k-1}\\vec v$$可以写成 $q(A)\\vec v=\\vec 0$，其中 $q(\\lambda)=\\lambda^k-c_{k-1}\\lambda^{k-1}-\\cdots-c_1\\lambda-c_0$，叫 $\\vec v$ 的**零化多项式**。',
            '在基 $\\vec v,\\dots,A^{k-1}\\vec v$ 下，$A$ 限制在 $Z(\\vec v)$ 上的矩阵是 $$\\begin{bmatrix}0&&&c_0\\\\1&0&&c_1\\\\&\\ddots&\\ddots&\\vdots\\\\&&1&c_{k-1}\\end{bmatrix}:$$每个基向量被送到下一个（对角线下方一条 1），最后一个被送到这个关系式（最后一列）。这就是第三章「每个多项式都是特征多项式」里的伴随矩阵（也常写成它的转置），特征多项式正是 $q(\\lambda)$。把 $Z(\\vec v)$ 的基扩充成整个空间的基，$A$ 变成分块上三角，所以 **$q(\\lambda)$ 是特征多项式的因式**，它的根都是 $A$ 的特征值。',
            '**例题**　$A=\\begin{bmatrix}2&1&0\\\\0&2&0\\\\0&0&3\\end{bmatrix}$，特征多项式 $(\\lambda-2)^2(\\lambda-3)$。从四个不同的起点出发：',
            '**① $\\vec v=(1,0,0)$**：$A\\vec v=(2,0,0)=2\\vec v$，第一步就落回来。$k=1$，$Z(\\vec v)$ 是 $x$ 轴，零化多项式 $\\lambda-2$。**特征向量生成的循环子空间就是它那条直线。**',
            '**② $\\vec v=(1,0,1)$**：$A\\vec v=(2,0,3)$ 与 $\\vec v$ 无关；$A^2\\vec v=(4,0,9)$。设 $A^2\\vec v=c_0\\vec v+c_1A\\vec v$，比较分量：$c_0+2c_1=4$，$c_0+3c_1=9$，得 $c_1=5$，$c_0=-6$。$k=2$，$Z(\\vec v)$ 是 $xz$ 平面，零化多项式 $\\lambda^2-5\\lambda+6=(\\lambda-2)(\\lambda-3)$。',
            '**③ $\\vec v=(0,1,0)$**：$A\\vec v=(1,2,0)$，$A^2\\vec v=(4,4,0)=4A\\vec v-4\\vec v$。$k=2$，$Z(\\vec v)$ 是 $xy$ 平面，零化多项式 $(\\lambda-2)^2$——这个平面里只有一条特征直线（$x$ 轴）。下一幕会看到，它是一条"若尔当链"。',
            '**④ $\\vec v=(0,1,1)$**：$\\vec v$、$A\\vec v=(1,2,3)$、$A^2\\vec v=(4,4,9)$ 排成的行列式是 $-1\\ne0$，三个无关，$k=3$，$Z(\\vec v)=\\mathbb R^3$。$A^3\\vec v=(12,8,27)=7A^2\\vec v-16A\\vec v+12\\vec v$，零化多项式 $\\lambda^3-7\\lambda^2+16\\lambda-12=(\\lambda-2)^2(\\lambda-3)$——恰好是特征多项式。',
            '右图：选一个起点，按"乘 $A$"把 $A\\vec v,A^2\\vec v,\\dots$ 一个个加进来。{k|蓝色}是此刻张成的空间：一条线、一个平面、整个空间。新向量落进蓝色里，维数就不再长，再乘也跑不出去。拖动画面可以转动视角。',
            '第一章「多项式的坐标」里的求导 $D$（次数不超过 3 的多项式）也一样：从 $x^3$ 出发，$x^3\\to3x^2\\to6x\\to6\\to0$，前四个无关，$Z(x^3)$ 是整个 4 维空间，关系式是 $D^4x^3=0$，零化多项式 $\\lambda^4$。从 $x$ 出发只有 $x\\to1\\to0$：$Z(x)$ 是次数不超过 1 的多项式，2 维。',
          ]);
          W.callout(text, { kind: 'note', title: '克雷洛夫', text: '1931 年，俄国造船工程师、数学家克雷洛夫（А. Н. Крылов）为了算机械系统小振动的频率，提出用 $\\vec v,A\\vec v,A^2\\vec v,\\dots$ 之间的线性关系求出特征多项式。今天求解大型稀疏方程组和特征值问题的"克雷洛夫子空间方法"都建立在这串向量上：兰乔斯方法（1950）、阿诺尔迪方法（1951）、共轭梯度法（赫斯特内斯与施蒂费尔，1952）。它们和幂迭代一样只做"矩阵乘向量"，却不只留最后一个向量，而是用上整个 $Z(\\vec v)$。' });

          const STARTS = { e1: [1, 0, 0], xz: [1, 0, 1], xy: [0, 1, 0], gen: [0, 1, 1] };
          let skey = 'gen', v0 = STARTS.gen.slice(), m = 1;
          const view = { yaw: -0.62, pitch: 0.36 };
          /** 克雷洛夫序列：vs[0..3]，k，关系式系数 c[0..k-1] */
          function kry(v) {
            const vs = [v.slice()];
            for (let j = 1; j <= 3; j++) vs.push(LA.mv(AK, vs[j - 1]));
            let k = 1;
            while (k < 3 && LA.rank(vs.slice(0, k + 1), 1e-9) > k) k++;
            const K = vs.slice(0, k), w = vs[k];
            const G = K.map(a => K.map(b => LA.dot(a, b))), rhs = K.map(a => LA.dot(a, w));
            const cf = (LA.solve(G, rhs) || K.map(() => 0)).map(x => (Math.abs(x - Math.round(x)) < 1e-7 ? Math.round(x) : x));
            return { vs, k, c: cf };
          }
          let K = kry(v0);
          const unit = a => { const L0 = LA.norm(a) || 1; return a.map(x => x / L0); };
          function basisOf(n) {
            const out = [];
            for (let j = 0; j < 3 && out.length < n; j++) {
              let w = K.vs[j].slice();
              out.forEach(e => { w = LA.sub(w, LA.scale(e, LA.dot(w, e))); });
              if (LA.norm(w) > 1e-9) out.push(unit(w));
            }
            return out;
          }
          const vName = j => (j === 0 ? '\\vec v' : j === 1 ? 'A\\vec v' : 'A^{' + j + '}\\vec v');
          const F = W.figure(fig, { title: '$\\vec v,\\ A\\vec v,\\ A^2\\vec v,\\dots$ 张成的空间', legend: [['gold', '$\\vec v$'], ['violet', '$A^j\\vec v$'], ['blue', '$Z(\\vec v)$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 2.25 });
              const dim = Math.min(m, K.k), stopped = m > K.k;
              LA.axes3(p, cam, { len: 2.1, mono: true, alpha: 0.45, neg: true });
              const B = basisOf(dim);
              if (dim === 1) {
                const e = B[0];
                LA.line3(p, cam, [LA.scale(e, -2.4), LA.scale(e, 2.4)], { color: c.blue, width: 2.6, alpha: 0.85 });
              } else if (dim === 2) {
                const [e, f] = B, R = 1.9, P2 = (s, t) => LA.add(LA.scale(e, s), LA.scale(f, t));
                LA.poly3(p, cam, [P2(-R, -R), P2(R, -R), P2(R, R), P2(-R, R)], { fill: c.blue, fillAlpha: 0.13, color: c.blue, width: 1.2, alpha: 0.7, glow: false });
                for (let q = -3; q <= 3; q++) {
                  const s = R * q / 3;
                  LA.line3(p, cam, [P2(s, -R), P2(s, R)], { color: c.blue, width: 1, alpha: 0.2, glow: false });
                  LA.line3(p, cam, [P2(-R, s), P2(R, s)], { color: c.blue, width: 1, alpha: 0.2, glow: false });
                }
              } else {
                const h = 1.5, V = [];
                for (let q = 0; q < 8; q++) V.push([q & 1 ? h : -h, q & 2 ? h : -h, q & 4 ? h : -h]);
                [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, b]) => LA.line3(p, cam, [V[a], V[b]], { color: c.blue, width: 1.2, alpha: 0.45, glow: false }));
                LA.poly3(p, cam, [V[0], V[1], V[3], V[2]], { fill: c.blue, fillAlpha: 0.07 });
              }
              const shown = Math.min(m, K.k + 1);
              for (let j = 0; j < shown; j++) {
                const d = LA.scale(unit(K.vs[j]), 1.65), last = stopped && j === K.k;
                const col = j === 0 ? c.gold : last ? c.blue : c.violet;
                LA.arrow3(p, cam, [0, 0, 0], d, { color: col, width: last ? 3 : 2.4, dash: last ? [6, 4] : null });
                const s = cam.P(d[0] * 1.13, d[1] * 1.13, d[2] * 1.13);
                p.texPx('kv' + j, (j === 0 ? '\\cx{' : last ? '\\ck{' : '\\cb{') + vName(j) + '}', s[0] + (j % 2 ? 8 : -8), s[1], { size: 14, bg: true, ax: j % 2 ? 0 : 1 });
              }
              if (dim === 3) p.labelPx('整个 ℝ³', 14, p.H - 18, { size: 12.5, color: c.blue, bg: true });
              if (stopped) p.labelPx('落回来了：维数停在 ' + K.k, p.W - 14, 18, { align: 'right', size: 12.5, color: c.blue, bg: true });
              p.labelPx('拖动旋转', p.W - 14, p.H - 16, { align: 'right', size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view);
          const eq = el('div', { class: 'z2d-eq' });
          F.el.insertBefore(eq, F.controls);
          const seg = W.seg([
            { label: '$(1,0,0)$', value: 'e1' }, { label: '$(1,0,1)$', value: 'xz' }, { label: '$(0,1,0)$', value: 'xy' }, { label: '$(0,1,1)$', value: 'gen' }, { label: '随机', value: 'rnd' },
          ], { value: skey, onChange: v => {
            skey = v;
            if (v === 'rnd') { do { v0 = [0, 1, 2].map(() => Math.floor(Math.random() * 5) - 2); } while (!v0.some(x => x)); }
            else v0 = STARTS[v].slice();
            K = kry(v0); m = 1; upd();
          } });
          const bStep = W.btn('乘 $A$', () => {
            if (m > K.k) { ctx.toast('已经落回来了：再乘也跑不出 Z(v)'); return; }
            m++; upd();
          }, { small: true, icon: 'step' });
          const bReset = W.btn('重来', () => { m = 1; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, bStep, bReset);
          F.setCaption('箭头只画方向（长度统一缩放），真实坐标在上面一行。$A$ 是例题里的矩阵。');
          const ro = W.readouts(fig);
          const rN = W.readout('已经有', { parent: ro });
          const rD = W.readout('$\\dim Z(\\vec v)$', { parent: ro, color: 'blue' });
          const rQ = W.readout('零化多项式', { parent: ro, color: 'blue' });
          function upd() {
            const shown = Math.min(m, K.k + 1), stopped = m > K.k;
            const parts = [];
            for (let j = 0; j < shown; j++) parts.push((j === 0 ? '\\cx{' : '\\cb{') + vName(j) + '=' + vtex(K.vs[j]) + '}');
            let html = '<div>' + U.tex(parts.join(',\\ ')) + '</div>';
            const q = [1, ...K.c.slice().reverse().map(x => -x)];
            const qi = q.every(x => Number.isInteger(x)) ? intRoots(q) : { roots: [], rest: q };
            if (stopped) {
              let rhs = '';
              K.c.forEach((cc, j) => {
                if (Math.abs(cc) < 1e-9) return;
                const a = Math.abs(cc), num = Number.isInteger(a) ? (a === 1 ? '' : String(a)) : LA.fmt(a, 3);
                rhs += (cc < 0 ? '-' : rhs ? '+' : '') + num + vName(j);
              });
              html += '<div>' + U.tex('\\ck{' + vName(K.k) + '=' + (rhs || '\\vec 0') + '}\\quad\\Rightarrow\\quad q(\\lambda)=' + factorTex(qi.roots, qi.rest)) + '</div>';
            }
            eq.innerHTML = html;
            rN.set(shown + ' 个向量');
            rD.set(Math.min(m, K.k) + (stopped ? '（停了）' : m === 3 ? '（满了）' : '，还会长吗？'));
            rQ.set(stopped ? U.tex(factorTex(qi.roots, qi.rest)) : '—');
            if (stopped) ctx.award('b4-krylov');
            p.request();
          }
          upd();
        },
      },


      /* ================= 13 讲解：若尔当标准形（两节） ================= */
      {
        id: 'jordan', kind: 'lesson', title: '若尔当标准形',
        render(body, ctx) {
          /* ---------- 第一节：链、块与秩序列 ---------- */
          {
            const { text, fig } = L.split(body);
            const EX = JORD.ex, exN = sI(EX.A, 2), exPi = LA.inv(EX.P);
            W.why(text, { text: '剪切 $\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}$ 只有一条特征方向；第一章「多项式的坐标」里的求导 $D$ 也只有一条（常数）。按「什么时候能对角化」的判别，它们都对不了角。**对不了角的时候，最好能把矩阵化成什么样子？**' });
            U.paras(text, [
              '办法是退一步：不只要 $(A-\\lambda I)\\vec v=\\vec 0$ 的向量，也接受"多乘几次才变成 $\\vec 0$"的向量。',
            ]);
            W.keybox(text, {
              title: '广义特征向量与若尔当链',
              tex: '\\begin{gathered}(A-\\lambda I)^m\\vec v=\\vec 0\\quad(\\text{某个}\\ m\\ge1)\\\\ \\cx{\\vec v_m}\\xrightarrow{\\ N\\ }\\vec v_{m-1}\\xrightarrow{\\ N\\ }\\cdots\\xrightarrow{\\ N\\ }\\ck{\\vec v_1}\\xrightarrow{\\ N\\ }\\vec 0,\\qquad N=A-\\lambda I\\end{gathered}',
              note: '满足第一行的非零向量叫属于 $\\lambda$ 的**广义特征向量**。从一个 $\\vec v_m$（$N^{m-1}\\vec v_m\\ne\\vec 0$，$N^m\\vec v_m=\\vec0$）出发反复乘 $N$，得到一条**若尔当链**；链底的 $\\vec v_1$ 是真正的特征向量。这 $m$ 个向量正是上一幕循环子空间 $Z(\\vec v_m)$ 的那组基（对 $N$ 和对 $A=N+\\lambda I$ 张成的是同一个空间）。',
            });
            U.paras(text, [
              '在链的基下：$N\\vec v_j=\\vec v_{j-1}$，也就是 $A\\vec v_1=\\lambda\\vec v_1$，$A\\vec v_j=\\lambda\\vec v_j+\\vec v_{j-1}$。所以 $A$ 限制在这条链上的矩阵是 $m\\times m$ 的**若尔当块** $$J_m(\\lambda)=\\begin{bmatrix}\\lambda&1&&\\\\&\\lambda&\\ddots&\\\\&&\\ddots&1\\\\&&&\\lambda\\end{bmatrix}:$$对角线上是 $\\lambda$，紧挨着的上方一条 1，其余是 0。剪切就是 $J_2(1)$。',
            ]);
            W.keybox(text, {
              title: '若尔当标准形定理',
              tex: 'A=PJP^{-1},\\qquad J=\\begin{bmatrix}J_{m_1}(\\lambda_1)&&\\\\&\\ddots&\\\\&&J_{m_r}(\\lambda_r)\\end{bmatrix}',
              note: '条件：$A$ 的特征多项式分解完（允许复数时总成立）。结论：有可逆的 $P$，使 $P^{-1}AP$ 是若尔当块组成的分块对角矩阵；块的个数与大小（不计次序）由 $A$ 唯一决定。属于 $\\lambda$ 的块有 $g(\\lambda)$ 个，大小加起来是 $a(\\lambda)$。块全是 $1\\times1$ 时，就是对角化。',
            });
            U.paras(text, [
              '若尔当在 1870 年的《置换与代数方程论》里给出了这个形式；魏尔斯特拉斯 1868 年的"初等因子"理论是与之等价的说法。存在性的证明较长，附卷第七章会从不变子空间的角度来看它。这里先学会**怎么算**。',
            ]);
            W.keybox(text, {
              title: '块的大小怎么算',
              tex: 'r_k=\\operatorname{rank}(A-\\lambda I)^k\\ \\ (r_0=n):\\qquad \\#\\{\\lambda\\ \\text{的块中大小}\\ge k\\ \\text{的}\\}=r_{k-1}-r_k',
              note: '画成**点阵**（杨图）：每一列是一条若尔当链，从下往上第 $k$ 行的点数是 $r_{k-1}-r_k$。第一行有 $r_0-r_1=g(\\lambda)$ 个点：几条链，就有几个无关的特征向量。',
            });
            U.paras(text, [
              '**为什么**　在若尔当基下看 $N=A-\\lambda I$。属于别的特征值 $\\mu\\ne\\lambda$ 的块上，$N$ 是 $J(\\mu)-\\lambda I$，对角线上全是 $\\mu-\\lambda\\ne0$，可逆，乘几次秩都不变。属于 $\\lambda$ 的块上，$N$ 就是"沿链往下挪一格"，$N^k$ 往下挪 $k$ 格、挪出链底的变成 $\\vec 0$：在一条长 $m$ 的链上，$N^k$ 的秩是 $\\max(m-k,0)$。从 $r_{k-1}$ 到 $r_k$，每条长度 $\\ge k$ 的链恰好少 1，其余不变——这就是公式。秩与基的选法无关，所以块的大小由 $A$ 唯一决定。',
            ]);
            W.qed(text);
            U.paras(text, [
              '**例题**　求下面矩阵的若尔当形与一组若尔当基。$$A=' + texM(EX.A) + '$$',
              '**① 特征多项式**。按最后一行展开，$p(\\lambda)=(2-\\lambda)\\det(B-\\lambda I)$，$B$ 是左上角的 $3\\times3$ 块。把 $B-\\lambda I$ 的第 3 列加到第 2 列，第 2 列变成 $(0,\\,2-\\lambda,\\,2-\\lambda)$，提出 $2-\\lambda$；再用第 3 行减第 2 行，剩下 $(5-\\lambda)(2-\\lambda)$。所以 $$p(\\lambda)=(\\lambda-2)^3(\\lambda-5),\\qquad a(2)=3,\\ \\ a(5)=1.$$',
              '**② 秩序列**。$$N=A-2I=' + texM(exN) + '\\ \\longrightarrow\\ \\begin{bmatrix}1&0&0&0\\\\0&1&-1&-1\\\\0&0&0&0\\\\0&0&0&0\\end{bmatrix},$$$r_1=2$，所以 $g(2)=4-2=2$：两条链。$$N^2=' + texM(LA.mul(exN, exN)) + ',$$$r_2=1$；再乘还是 1（$r_3=1=n-a(2)$：属于 5 的那一维永远压不掉）。',
              '**③ 块**。大小 $\\ge1$ 的块 $r_0-r_1=2$ 个，$\\ge2$ 的 $r_1-r_2=1$ 个，$\\ge3$ 的 $r_2-r_3=0$ 个：λ = 2 有一个 $J_2(2)$ 和一个 $J_1(2)$，再加上 $J_1(5)$。点阵是两列，高 2 和 1。',
              '**④ 找链**。链顶要满足 $N^2\\vec v=\\vec 0$ 而 $N\\vec v\\ne\\vec0$。$N^2\\vec x=\\vec0$ 只要求 $x_2=x_3+x_4$；$N\\vec x=\\vec 0$ 却要 $x_1=0$ 且 $x_2=x_3+x_4$。取 $\\vec v_2=(-1,0,0,0)$，$\\vec v_1=N\\vec v_2=(0,1,1,0)$。第二条链只有一个特征向量，要和 $\\vec v_1$ 无关：$\\vec u=(0,1,0,1)$。λ = 5：解 $(A-5I)\\vec x=\\vec 0$ 得 $\\vec w=(-1,1,0,0)$。',
              '**⑤ 拼起来**。$$P=[\\,\\vec v_1\\ \\vec v_2\\ \\vec u\\ \\vec w\\,]=' + texM(EX.P) + ',\\quad P^{-1}=' + texM(exPi) + ',$$$$J=P^{-1}AP=\\begin{bmatrix}\\ck{2}&1&0&0\\\\0&\\ck{2}&0&0\\\\0&0&\\ck{2}&0\\\\0&0&0&\\ck{5}\\end{bmatrix}.$$验算：$A\\vec v_1=2\\vec v_1$，$A\\vec v_2=2\\vec v_2+\\vec v_1$，$A\\vec u=2\\vec u$，$A\\vec w=5\\vec w$。',
              '**求导 $D$**。在基 $1,x,x^2,x^3$ 下 $D=' + texM(JORD.D.A) + '$，唯一的特征值是 0。$r_1=3,\\ r_2=2,\\ r_3=1,\\ r_4=0$，每次少 1：大小 $\\ge1,\\ge2,\\ge3,\\ge4$ 的块各一个——只有一块 $J_4(0)$。链就是上一幕的 $x^3\\to3x^2\\to6x\\to6\\to0$；按 $6,\\ 6x,\\ 3x^2,\\ x^3$ 排成基，$D$ 的矩阵恰好是 $J_4(0)$。',
              '右图：选一个矩阵，看它的秩序列和点阵。**点一个点**，下面会写出它对应的若尔当基向量，以及 $N$ 把它送到哪里——链里的下一个点；链底的点被送到 $\\vec 0$。',
            ]);

            let jk = 'ex', sel = null, hits = [], S = null;
            function prep(key) {
              const Q = JORD[key];
              const lams = [...new Set(Q.chains.map(ch => ch.lam))];
              const groups = lams.map(l => ({
                lam: l, r: rankSeq(Q.A, l),
                chains: Q.chains.map((ch, i) => ({ ch, i })).filter(o => o.ch.lam === l).sort((a, b) => b.ch.cols.length - a.ch.cols.length),
              }));
              const J = LA.mul(LA.mul(LA.inv(Q.P), Q.A), Q.P).map(r => r.map(v => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v)));
              return { Q, groups, J };
            }
            S = prep(jk);
            const F = W.figure(fig, { title: '点阵：每一列是一条若尔当链', legend: [['blue', '链底：特征向量'], ['violet', '链上的广义特征向量'], ['gold', '选中的']] });
            const p = new Plot(F.body, {
              xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
              draw(p) {
                const c = C(), G = S.groups, Q = S.Q;
                hits = [];
                const maxLen = Math.max(...Q.chains.map(ch => ch.cols.length));
                const s = Math.min(50, (p.H - 96) / (maxLen + 0.4));
                const yb = Math.min(p.H - 26, (p.H + 44 + maxLen * s) / 2 + 12), wts = G.map(g => g.chains.length + 2.2), tot = wts.reduce((a, b) => a + b, 0);
                let x = 8;
                G.forEach((g, gi) => {
                  const w = (p.W - 16) * wts[gi] / tot, dotsW = g.chains.length * s;
                  const showLab = w - dotsW > 104;
                  const x0 = x + Math.max(6, (w - dotsW - (showLab ? 96 : 0)) / 2);
                  p.labelPx('λ = ' + g.lam, x0, 16, { size: 14, color: c.blue });
                  p.labelPx('r = ' + g.r.join(', '), x0, 34, { size: 11, color: c.muted, mono: true });
                  g.chains.forEach((o, cj) => {
                    const cx = x0 + (cj + 0.5) * s, Lc = o.ch.cols.length;
                    p.labelPx('0', cx, yb, { align: 'center', size: 12, color: c.muted, num: true });
                    for (let k = 1; k <= Lc; k++) {
                      const cy = yb - k * s, ty = k === 1 ? yb - 9 : yb - (k - 1) * s + 9;
                      const isSel = sel && sel.ci === o.i && sel.k === k, isImg = sel && sel.ci === o.i && sel.k === k + 1;
                      p.arrow(p.ix(cx), p.iy(cy + 9), p.ix(cx), p.iy(ty), { color: isImg || (isSel && k === 1) ? c.gold : c.ink2, width: isImg ? 2 : 1.2, head: 6, alpha: isImg ? 0.95 : 0.5, glow: false });
                      if (isSel && k === 1) p.labelPx('0', cx, yb, { align: 'center', size: 13, color: c.gold, num: true, weight: '700' });
                      p.dot(p.ix(cx), p.iy(cy), { color: k === 1 ? c.blue : c.violet, r: 7.5 });
                      if (isSel || isImg) p.px(gg => { gg.strokeStyle = c.gold; gg.lineWidth = isSel ? 2.6 : 1.6; gg.setLineDash(isSel ? [] : [3, 3]); gg.beginPath(); gg.arc(cx, cy, 12.5, 0, PI * 2); gg.stroke(); });
                      const col = o.ch.cols[k - 1];
                      const nm = Q.poly ? Q.poly[col] : Q.names ? Q.names[col] : null;
                      if (nm) p.texPx('jn' + col, nm, cx - 13, cy, { ax: 1, size: 12.5, color: isSel ? 'gold' : 'ink2' });
                      hits.push({ cx, cy, ci: o.i, k });
                    }
                  });
                  if (showLab) {
                    const glen = Math.max(...g.chains.map(o => o.ch.cols.length));
                    for (let k = 1; k <= glen; k++) {
                      const r0 = g.r[Math.min(k - 1, g.r.length - 1)], r1 = g.r[Math.min(k, g.r.length - 1)];
                      p.labelPx('r' + subs(k - 1) + '−r' + subs(k) + ' = ' + (r0 - r1), x0 + dotsW + 12, yb - k * s, { size: 11, color: c.muted });
                    }
                  }
                  x += w;
                });
              },
            });
            p.pointer({
              down: (x, y) => {
                const px = p.X(x), py = p.Y(y);
                let best = null, bd = 18;
                hits.forEach(h => { const d = Math.hypot(h.cx - px, h.cy - py); if (d < bd) { bd = d; best = h; } });
                if (!best) return false;
                sel = { ci: best.ci, k: best.k };
                ctx.award('b4-jordan');
                upd();
                return true;
              },
            });
            const eq = el('div', { class: 'z2d-eq' });
            F.el.insertBefore(eq, F.controls);
            const seg = W.seg(Object.keys(JORD).map(k => ({ label: JORD[k].label, value: k })), { value: jk, onChange: v => { jk = v; sel = null; S = prep(v); upd(); } });
            F.controls.append(seg);
            F.setCaption('从下往上：第 $k$ 行的点数是 $r_{k-1}-r_k$。箭头是 $N=A-\\lambda I$：每乘一次，沿链往下走一格。');
            const ro = W.readouts(fig);
            const rB = W.readout('若尔当块', { parent: ro, color: 'blue' });
            const rG = W.readout('特征向量（链数）', { parent: ro });
            const polyOf = v => { let s = ''; v.forEach((a, i) => { if (Math.abs(a) < 1e-9) return; const A = Math.abs(a), pw = i === 0 ? '' : i === 1 ? 'x' : 'x^' + i; s += (a < 0 ? '-' : s ? '+' : '') + (A === 1 && pw ? '' : LA.texNum(A)) + pw; }); return s || '0'; };
            function upd() {
              const Q = S.Q;
              let h = '<div>' + U.tex('J=P^{-1}AP=' + texM(S.J)) + '</div>';
              if (sel) {
                const ch = Q.chains[sel.ci], col = ch.cols[sel.k - 1], v = Q.P.map(r => r[col]), Nv = LA.mv(sI(Q.A, ch.lam), v);
                const op = Q.poly ? 'D' : 'N';
                const nm = Q.names ? Q.names[col] : '\\vec v';
                const vT = Q.poly ? polyOf(v) : nm + '=' + vtex(v);
                let nT = Q.poly ? polyOf(Nv) : vtex(Nv);
                if (sel.k > 1 && Q.names) nT += '=' + Q.names[ch.cols[sel.k - 2]];
                h += '<div>' + U.tex('\\cx{' + vT + '}\\qquad ' + op + '\\cx{' + (Q.poly ? '(' + polyOf(v) + ')' : nm) + '}=' + (Q.poly ? '' : '(A-' + LA.texNum(ch.lam) + 'I)' + nm + '=') + '\\cb{' + nT + '}' + (sel.k === 1 ? '\\quad\\ck{\\text{链底：特征向量}}' : '')) + '</div>';
              } else h += '<div class="z2d-hint">' + U.md('点一个点：看它对应的基向量，和 $N$ 把它送到哪里') + '</div>';
              eq.innerHTML = h;
              const blocks = [];
              S.groups.forEach(g => g.chains.forEach(o => blocks.push('J' + subs(o.ch.cols.length) + '(' + g.lam + ')')));
              rB.set(blocks.join(' · '));
              rG.set(S.groups.map(g => 'λ=' + g.lam + '：' + g.chains.length).join('，'));
              p.request();
            }
            upd();
          }

          /* ---------- 第二节：一点点扰动 ---------- */
          {
            const S2 = L.split(body);
            U.paras(S2.text, [
              '**若尔当形在数值上靠不住。**把 $J_m(\\lambda)$ 左下角的 0 换成一个极小的数 $\\varepsilon>0$。按第一列展开：$$\\det\\big(J_m(\\lambda)+\\varepsilon E_{m1}-\\mu I\\big)=(\\lambda-\\mu)^m+(-1)^{m+1}\\varepsilon.$$令它为 0，得 $(\\mu-\\lambda)^m=\\varepsilon$。',
              '于是 $m$ 重的特征值 $\\lambda$ 裂成 $m$ 个不同的特征值，均匀地排在以 $\\lambda$ 为圆心、半径 $\\varepsilon^{1/m}$ 的圆上。$\\varepsilon=10^{-12}$、$m=4$ 时半径是 $10^{-3}$：矩阵只改了万亿分之一，特征值却挪了千分之一——放大了十亿倍。',
              '而且特征值一旦互不相同，矩阵就能对角化：若尔当形从一个大块**一下子跳成**对角的（本章趣题里剪切的 $\\varepsilon$ 滑块是 $m=2$ 的情形）。电脑里的数本来就带着 $10^{-16}$ 量级的舍入误差，所以数值计算从不去求若尔当形，而是用第三章「五次以上没有公式，那怎么算？」里的舒尔形：只用正交（复数时是酉）矩阵换基，化成上三角，对小扰动是稳定的。',
              '若尔当形是理论上的工具：它告诉我们 $A^k$ 长什么样——下一幕。',
            ]);
            let mm = 3, eps = 1e-6;
            const F2 = W.figure(S2.fig, { title: '$J_m(\\lambda)+\\varepsilon E_{m1}$ 的特征值', legend: [['blue', '扰动后的特征值'], ['gold', '原来的 $\\lambda$'], ['accent', 'ε 的大小']] });
            const q = new Plot(F2.body, {
              xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 280, grid: false, axes: false,
              draw(p) {
                const c = C(), half = p.W * 0.46, r = Math.pow(eps, 1 / mm);
                /* 左：复平面（自动缩放到半径 ε^{1/m}） */
                const cx = half / 2 + 6, cy = p.H / 2 + 4, R0 = Math.min(half, p.H) * 0.33;
                p.px(g => {
                  g.strokeStyle = c.axis; g.lineWidth = 1; g.globalAlpha = 0.6;
                  g.beginPath(); g.moveTo(cx - R0 * 1.45, cy); g.lineTo(cx + R0 * 1.45, cy); g.moveTo(cx, cy - R0 * 1.45); g.lineTo(cx, cy + R0 * 1.45); g.stroke();
                  g.globalAlpha = 0.7; g.strokeStyle = c.blue; g.setLineDash([4, 4]); g.beginPath(); g.arc(cx, cy, R0, 0, PI * 2); g.stroke();
                });
                const re = R0 * eps / r;
                if (re > 0.6) p.px(g => { g.strokeStyle = c.accent; g.lineWidth = 1.6; g.beginPath(); g.arc(cx, cy, re, 0, PI * 2); g.stroke(); });
                for (let k = 0; k < mm; k++) { const a = 2 * PI * k / mm; p.dot(p.ix(cx + R0 * Math.cos(a)), p.iy(cy - R0 * Math.sin(a)), { color: c.blue, r: 6 }); }
                p.px(g => { g.strokeStyle = c.gold; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 5, 0, PI * 2); g.stroke(); });
                p.labelPx('Re', cx + R0 * 1.45, cy + 12, { align: 'right', size: 11, color: c.muted });
                p.labelPx('Im', cx + 6, cy - R0 * 1.45, { size: 11, color: c.muted });
                p.texPx('rad', '\\text{半径 }\\varepsilon^{1/' + mm + '}=' + sciTex(r, 2), cx, p.H - 14, { size: 12.5, color: 'blue', bg: true });
                p.labelPx('以 λ 为中心放大', 8, 14, { size: 11, color: c.muted });
                /* 右：对数坐标下的 ε^{1/m} */
                const X0 = half + 46, X1 = p.W - 22, Y0 = p.H - 34, Y1 = 22;
                const LX = le => X0 + (le + 12) / 11 * (X1 - X0), LY = lr => Y0 - (lr + 12) / 12 * (Y0 - Y1);
                p.px(g => { g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(X0, Y1); g.lineTo(X0, Y0); g.lineTo(X1, Y0); g.stroke(); });
                [-12, -8, -4, -1].forEach(e => p.labelPx('10' + sup(e), LX(e), Y0 + 12, { align: 'center', size: 10.5, color: c.muted, num: true }));
                [-12, -8, -4, 0].forEach(e => p.labelPx('10' + sup(e), X0 - 5, LY(e), { align: 'right', size: 10.5, color: c.muted, num: true }));
                p.labelPx('ε', X1, Y0 - 10, { align: 'right', size: 12, color: c.accent, math: true });
                p.labelPx('特征值挪动', X0 + 4, Y1 - 8, { size: 11, color: c.muted });
                for (let k = 1; k <= 4; k++) {
                  const on = k === mm;
                  p.px(g => { g.strokeStyle = on ? c.blue : c.ink2; g.globalAlpha = on ? 0.95 : 0.3; g.lineWidth = on ? 2.4 : 1.1; g.beginPath(); g.moveTo(LX(-12), LY(-12 / k)); g.lineTo(LX(-1), LY(-1 / k)); g.stroke(); });
                  p.labelPx('m=' + k, LX(-12) + 6, LY(-12 / k) - 9, { size: 10.5, color: on ? c.blue : c.muted });
                }
                const le = Math.log10(eps);
                p.px(g => { g.strokeStyle = c.accent; g.globalAlpha = 0.5; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(LX(le), Y0); g.lineTo(LX(le), LY(le / mm)); g.stroke(); });
                p.dot(p.ix(LX(le)), p.iy(LY(le / mm)), { color: c.blue, r: 5.5 });
              },
            });
            const sm = W.seg([1, 2, 3, 4].map(k => ({ label: '$m=' + k + '$', value: k })), { value: mm, onChange: v => { mm = v; upd2(); } });
            const se = W.slider({ label: '$\\varepsilon$', min: 1e-12, max: 0.1, log: true, value: eps, color: 'accent', fmt: v => U.tex(sciTex(v, 2)), onInput: v => { eps = v; upd2(); } });
            F2.controls.append(sm, se);
            F2.setCaption('左：$m$ 个特征值在半径 $\\varepsilon^{1/m}$ 的圆上（朱色小圈是 $\\varepsilon$ 本身的大小，常常小到看不见）。右：直线的斜率是 $1/m$，块越大越陡。');
            const ro2 = W.readouts(S2.fig);
            const r1 = W.readout('扰动 $\\varepsilon$', { parent: ro2, color: 'accent' });
            const r2 = W.readout('特征值挪动 $\\varepsilon^{1/m}$', { parent: ro2, color: 'blue' });
            const r3 = W.readout('放大倍数', { parent: ro2 });
            function upd2() {
              const r = Math.pow(eps, 1 / mm);
              r1.set(sciHtml(eps, 2)); r2.set(sciHtml(r, 2)); r3.set(sciHtml(r / eps, 2));
              q.request();
            }
            upd2();
          }
        },
      },


      /* ================= 14 讲解：若尔当块的 k 次方 ================= */
      {
        id: 'jpower', kind: 'lesson', title: '若尔当块的 k 次方',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '对角矩阵乘 $k$ 次，只是对角线上的数各自 $k$ 次方（「乘 k 次」）。若尔当块乘 $k$ 次呢？剪切已经露了一点端倪：$\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}^k=\\begin{bmatrix}1&k\\\\0&1\\end{bmatrix}$，右上角是 $k$，不是什么数的 $k$ 次方。' });
          W.keybox(text, {
            title: '若尔当块的 k 次方',
            tex: '\\begin{gathered}J_2(\\lambda)^k=\\begin{bmatrix}\\ck{\\lambda}^k&k\\,\\ck{\\lambda}^{k-1}\\\\0&\\ck{\\lambda}^k\\end{bmatrix}\\\\ J_3(\\lambda)^k=\\begin{bmatrix}\\lambda^k&k\\lambda^{k-1}&\\binom k2\\lambda^{k-2}\\\\0&\\lambda^k&k\\lambda^{k-1}\\\\0&0&\\lambda^k\\end{bmatrix}\\end{gathered}',
            note: '$\\binom k2=\\tfrac{k(k-1)}2$。一般地，$J_m(\\lambda)^k$ 的第 $j$ 条上对角线（$j=0$ 是主对角线）上全是 $\\binom kj\\lambda^{k-j}$。',
          });
          U.paras(text, [
            '**证明（$J_2$，对 $k$ 归纳）**　$k=1$ 就是 $J_2$ 本身。设对 $k$ 成立，则 $$J_2^{k+1}=J_2^k\\,J_2=\\begin{bmatrix}\\lambda^k&k\\lambda^{k-1}\\\\0&\\lambda^k\\end{bmatrix}\\begin{bmatrix}\\lambda&1\\\\0&\\lambda\\end{bmatrix}=\\begin{bmatrix}\\lambda^{k+1}&\\lambda^k+k\\lambda^k\\\\0&\\lambda^{k+1}\\end{bmatrix},$$右上角是 $(k+1)\\lambda^k$，正是公式里 $k+1$ 的情形。',
            '**一般的 $J_m$**　写成 $J_m(\\lambda)=\\lambda I+N$，$N$ 是上方一条 1：它把 $\\vec e_j$ 送到 $\\vec e_{j-1}$，所以 $N^j$ 是第 $j$ 条上对角线上的 1，$N^m=0$。$\\lambda I$ 与 $N$ 可交换（$(\\lambda I)N=N(\\lambda I)$），展开 $(\\lambda I+N)^k$ 时可以像数一样合并同类项，二项式定理照用：$$J_m(\\lambda)^k=\\sum_{j=0}^{m-1}\\binom kj\\lambda^{k-j}N^j.$$（$j>k$ 时 $\\binom kj=0$。）',
          ]);
          W.qed(text);
          U.paras(text, [
            '多出来的 $k$、$\\binom k2$……是 $k$ 的多项式，而 $\\lambda^k$ 按倍数变。谁赢？',
            '**$|\\lambda|<1$：仍然趋于 0。**以 $k\\lambda^{k-1}$ 为例，相邻两项之比是 $\\big(1+\\tfrac1k\\big)|\\lambda|$；$k$ 大了以后它小于某个固定的 $q<1$，从此每步至少乘 $q$。可在那之前，它会**先鼓起来**：$\\lambda=0.9$ 时 $k\\cdot0.9^{k-1}$ 在 $k=9$、10 处最大，约 3.87——明明 $|\\lambda|<1$，乘了九次反而放大了将近 4 倍。',
            '**$|\\lambda|=1$：**$\\lambda^k$ 原地不动，右上角的 $k$ 却线性地长（$J_3$ 是 $k^2$ 的量级）。对角矩阵只会转圈或不动，若尔当块会慢慢跑掉。**$|\\lambda|>1$：**比 $|\\lambda|^k$ 还多乘一个 $k$ 的多项式。',
            '一般的 $A=PJP^{-1}$ 也一样：$A^k=PJ^kP^{-1}$（中间的 $P^{-1}P$ 照样抵消）。所以"主特征值说了算"仍然成立，只是若尔当块会附带一个 $k$ 的多项式因子；第五章「特征值撞在一起」会在动力系统里看到它。',
            '右图画的是 $\\|J^k\\vec x\\|$（对数刻度），$\\vec x=\\vec e_m$ 是链顶的那个基向量；{k|蓝色虚线}是同一个 $\\lambda$ 的对角矩阵 $\\lambda I$，也就是 $|\\lambda|^k$。调 $\\lambda$ 和块的大小 $m$，拖动 $k$ 看 $J^k$ 的每一个数。',
          ]);
          W.quiz(text, {
            q: '$J=\\begin{bmatrix}0.5&1\\\\0&0.5\\end{bmatrix}$。$k$ 很大时 $J^k$ 会怎样？',
            options: ['趋于零矩阵', '右上角趋于无穷', '右上角趋于 1', '不收敛，来回摆'], answer: 0, cols: 2,
            explain: '右上角是 $k\\cdot0.5^{k-1}$：$k=1,2$ 时都是 1，之后每步大约减半，趋于 0。$|\\lambda|<1$ 时多项式因子赢不了。',
            wrongExplain: '趋于零矩阵。右上角是 $k\\cdot0.5^{k-1}$：$k$ 大了以后每步大约乘 $\\tfrac12$，趋于 0。',
          });

          let lam = 0.9, m = 2, kc = 10;
          const KM = 60, YMIN = -5, YMAX = 5;
          const norm = k => { let s = 0; for (let j = 0; j < m; j++) { const t = binom(k, j) * Math.pow(lam, k - j); s += t * t; } return Math.sqrt(s); };
          const lg = v => (v > 0 ? Math.log10(v) : -99);
          const F = W.figure(fig, { title: '$\\|J_m(\\lambda)^k\\vec e_m\\|$ 与 $|\\lambda|^k$（对数刻度）', legend: [['violet', '$\\|J^k\\vec x\\|$'], ['blue', '$|\\lambda|^k$（对角）', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -3, xmax: KM + 3, ymin: YMIN - 0.4, ymax: YMAX + 0.4, height: 290, grid: true, axes: true, xstep: 10, ystep: 1, xlabel: 'k', ylabel: '',
            yfmt: y => '10' + sup(y),
            draw(p) {
              const c = C();
              p.seg(0, 0, KM, KM * lg(lam), { color: c.blue, width: 1.8, dash: [6, 5], alpha: 0.85 });
              const pts = [];
              for (let k = 0; k <= KM; k++) pts.push([k, lg(norm(k))]);
              p.path(pts, { color: c.violet, width: 2.4 });
              let pk = 0; pts.forEach((q, k) => { if (q[1] > pts[pk][1]) pk = k; });
              if (pk > 0 && pk < KM) {
                p.dot(pk, pts[pk][1], { color: c.violet, r: 4.5 });
                p.tex('pk', '\\cb{\\text{峰值 }' + sciTex(norm(pk), 3) + '}', pk, pts[pk][1], { dy: -12, ay: 1, size: 12.5, bg: true });
              }
              p.vline(kc, { color: c.gold, width: 1.2, alpha: 0.7 });
              const y = lg(norm(kc));
              if (y > YMIN - 0.4 && y < YMAX + 0.4) p.dot(kc, y, { color: c.gold, r: 5.5 });
            },
          });
          const eq = el('div', { class: 'z2d-eq' });
          F.el.insertBefore(eq, F.controls);
          const sl = W.slider({ label: '$\\lambda$', min: 0.5, max: 1.15, step: 0.01, value: lam, color: 'blue', fmt: v => LA.fmt(v, 2), onInput: v => { lam = v; upd(); } });
          const sm = W.seg([1, 2, 3, 4].map(k => ({ label: '$m=' + k + '$', value: k })), { value: m, onChange: v => { m = v; upd(); } });
          const sk = W.slider({ label: '$k$', min: 0, max: KM, step: 1, value: kc, color: 'gold', fmt: v => String(Math.round(v)), onInput: v => { kc = Math.round(v); upd(); } });
          F.controls.append(sm, sl, sk);
          const ro = W.readouts(fig);
          const rP = W.readout('峰值（在第几步）', { parent: ro, color: 'violet' });
          const rE = W.readout('$k=60$：$\\|J^k\\vec x\\|$', { parent: ro, color: 'violet' });
          const rR = W.readout('是对角的几倍', { parent: ro });
          function upd() {
            const Jk = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (j < i ? 0 : binom(kc, j - i) * Math.pow(lam, kc - (j - i)))));
            eq.innerHTML = U.tex('J_' + m + '(' + LA.fmt(lam, 2) + ')^{' + kc + '}=' + matTex(Jk, { d: 3 }) + '\\quad\\|J^{' + kc + '}\\vec e_' + m + '\\|=' + sciTex(norm(kc), 3));
            let pk = 0, pv = 0;
            for (let k = 0; k <= KM; k++) { const v = norm(k); if (v > pv) { pv = v; pk = k; } }
            rP.set(pk === KM ? '还在长：' + sciHtml(pv, 3) : LA.fmt(pv, pv < 100 ? 2 : 0) + '（k = ' + pk + '）');
            rE.set(sciHtml(norm(KM), 3));
            rR.set(sciHtml(norm(KM) / Math.pow(lam, KM), 3));
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 高观点：为什么四舍五入就对 ================= */
      {
        id: 'round', kind: 'deep', title: '为什么四舍五入就对',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '一个奇怪的巧合', text: '把 $\\varphi^n/\\sqrt5$ 算出来再四舍五入，得到的总是 $F_n$：$\\varphi^{10}/\\sqrt5=' + LA.fmt(Math.pow(PHI, 10) / S5, 4) + '\\ldots$，而 $F_{10}=55$。满是无理数的式子，为什么这么"准"？' });
          U.paras(text, [
            '公式里本来有两项：$F_n=\\dfrac{\\varphi^n}{\\sqrt5}-\\dfrac{\\psi^n}{\\sqrt5}$。第二项是"次要的特征值"那一份：$|\\psi|\\approx0.618<1$，所以 $|\\psi^n/\\sqrt5|\\le1/\\sqrt5\\approx0.447$，而且越来越小。',
            '一个整数加上一个绝对值小于 $\\tfrac12$ 的数，四舍五入就回到那个整数。所以 $F_n$ 就是离 $\\varphi^n/\\sqrt5$ 最近的整数——次要的那一份不但会消失，而且从一开始就小到不影响四舍五入。',
            '右图上方：数轴放大到 $F_n$ 附近，{k|蓝点}是 $\\varphi^n/\\sqrt5$，朱色的一小段是差 $\\psi^n/\\sqrt5$，一左一右，越来越短。下方是这段差随 $n$ 的变化，始终在 $\\pm\\tfrac12$ 的虚线之内。',
            '换成**卢卡斯数** $L_n=\\varphi^n+\\psi^n$（2、1、3、4、7、11、18……，也是前两项相加）看看：它们也都是整数，所以 $\\varphi^n$ 本身离整数 $L_n$ 只差 $|\\psi|^n$。不过 $n=0$、1 时这段差还不小于 $\\tfrac12$，四舍五入会出错；$n$ 大了，$\\varphi^n$ 几乎就是整数：$\\varphi^{20}=' + LA.fmt(Math.pow(PHI, 20), 5) + '\\ldots$',
          ]);
          W.callout(text, { kind: 'deep', title: '皮索数', text: '像 $\\varphi$ 这样的数——它是首项系数为 1 的整系数方程 $x^2-x-1=0$ 的根，大于 1，而同一个方程的其他根（这里是 $\\psi$）绝对值都小于 1——叫**皮索数**（Pisot number），它的高次幂总是越来越接近整数。说到底还是那句话：乘的次数多了，最大的特征值说了算。' });

          let n = 6, mode = 'F';
          const NB = 24;
          const near = j => (mode === 'F' ? fibBig(j) : lucasBig(j));
          const gap = j => (mode === 'F' ? Math.pow(PSI, j) / S5 : -Math.pow(PSI, j));   // 值 − 最近的整数（解析地算，不受舍入影响）
          const F = W.figure(fig, { title: '放大到 $F_n$ 附近', legend: [['blue', '算出来的值'], ['accent', '与最近整数的差']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -1.75, xmax: 1.75, ymin: -2.15, ymax: 2.35, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), g = gap(n), I = near(n);
              // 上：数轴
              const yb = 1.35;
              p.rect(-0.5, yb - 0.28, 1, 0.56, { fill: Theme.a('gold', 0.1), stroke: false });
              p.seg(-1.7, yb, 1.7, yb, { color: c.axis, width: 1.2, glow: false });
              [-1, 0, 1].forEach(dk => {
                p.seg(dk, yb - 0.12, dk, yb + 0.12, { color: c.ink2, width: 1.4, glow: false });
                p.label((I + BigInt(dk)).toString(), dk, yb, { dy: 22, align: 'center', size: 12.5, mono: true, color: dk ? c.muted : c.ink });
              });
              p.label('离它最近的整数', 0, yb, { dy: 40, align: 'center', size: 10.5, color: c.muted });
              const gx = U.clamp(g, -1.65, 1.65);
              p.seg(0, yb, gx, yb, { color: c.accent, width: 4 });
              p.dot(gx, yb, { color: c.blue, r: 6 });
              p.tex('val', mode === 'F' ? '\\ck{\\varphi^{' + n + '}/\\sqrt5}' : '\\ck{\\varphi^{' + n + '}}', gx, yb, { dy: -14, ay: 1, size: 13.5, bg: true });
              // 下：差随 n 变化
              const y0 = -0.95, hs = 1.6, X = j => -1.6 + j * (3.2 / NB);
              p.seg(-1.65, y0, 1.65, y0, { color: c.axis, width: 1, glow: false });
              [0.5, -0.5].forEach(v => p.seg(-1.65, y0 + v * hs, 1.65, y0 + v * hs, { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.6, glow: false }));
              p.label('+½', -1.65, y0 + 0.5 * hs, { dx: -2, dy: -8, size: 10.5, color: c.muted });
              p.label('−½', -1.65, y0 - 0.5 * hs, { dx: -2, dy: 8, size: 10.5, color: c.muted });
              for (let j = 0; j <= NB; j++) {
                const v = U.clamp(gap(j), -1.25, 1.25), w = 3.2 / NB * 0.62;
                p.rect(X(j) - w / 2, y0, w, v * hs, { fill: Theme.a('accent', j === n ? 0.75 : 0.3), color: j === n ? c.accent : null, width: 1.4, stroke: j === n, glow: false });
              }
              [0, 5, 10, 15, 20].forEach(j => p.label(String(j), X(j), y0 - 0.5 * hs, { dy: 14, align: 'center', size: 10.5, color: c.muted, num: true }));
              p.label('n', X(NB), y0 - 0.5 * hs, { dy: 14, align: 'center', size: 11, color: c.muted, math: true });
            },
          });
          const sn = W.slider({ label: '$n$', min: 0, max: 40, step: 1, value: n, fmt: v => String(Math.round(v)), onInput: v => { n = Math.round(v); upd(); } });
          const sm = W.seg([{ label: '$F_n$：$\\varphi^n/\\sqrt5$', value: 'F' }, { label: '$L_n$：$\\varphi^n$', value: 'L' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(sm, sn);
          const ro = W.readouts(fig);
          const rv = W.readout('$\\varphi^n/\\sqrt5$', { parent: ro, color: 'blue' });
          const ri = W.readout('$F_n$（精确）', { parent: ro });
          const rg = W.readout('差', { parent: ro, color: 'accent' });
          const rok = W.readout('四舍五入对吗', { parent: ro });
          function upd() {
            const g = gap(n), I = near(n);
            head.innerHTML = U.md(mode === 'F' ? '放大到 $F_n$ 附近' : '放大到 $L_n$ 附近');
            rv.setLabel(mode === 'F' ? '$\\varphi^n/\\sqrt5$' : '$\\varphi^n$');
            ri.setLabel(mode === 'F' ? '$F_n$（精确）' : '$L_n$（精确）');
            rg.setLabel(mode === 'F' ? '差 $\\psi^n/\\sqrt5$' : '差 $-\\psi^n$');
            rv.set(bigPlus(I, g, 6) + (Math.abs(g) < 5e-7 ? '…' : ''));
            ri.set(grp(I.toString()));
            rg.set(sciHtml(g, 3));
            rok.set(Math.abs(g) < 0.5 ? '✓ 对' : '✗ 不对（差超过 ½）');
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 挑战：对角化练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '对角化练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '七道题：对角化的三步、乘方、不能对角化的矩阵、收敛的快慢、斐波那契、反复平方、若尔当块。',
            '每道题第一次就答对记一分：7 分 ✦✦✦，5–6 分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'mc', title: '三步的次序', q: '$A=P\\Lambda P^{-1}$ 作用在 $\\vec x$ 上，第一步做的是？', options: ['$P^{-1}$：换到特征基', '$\\Lambda$：沿特征方向伸缩', '$P$：换回原来的坐标', '解特征方程'], answer: 0,
              explain: '离 $\\vec x$ 最近的 $P^{-1}$ 先做：先算出 $\\vec x$ 在特征基下的坐标 $\\vec c$，再伸缩，再换回来。',
              view: [-2.6, 2.6, -1.6, 2.2], equal: true,
              draw(p, rev) {
                const c = C(), Q = PRE.st, x = [1, 1.2], cc = LA.mv(Q.Pi, x);
                const v1 = [3, 2], v2 = [-1, 1], a1 = LA.scale(v1, cc[0]), a2 = LA.scale(v2, cc[1]);
                gridAt(p, I2, { color: c.ink2, alpha: 0.1, range: 6 });
                gridAt(p, Q.P, { step: 0.5, range: 10, alpha: 0.25, axes: false });
                eigLine(p, v1, { width: 2 }); eigLine(p, v2, { width: 1.4, alpha: 0.6 });
                p.vec(0, 0, x[0], x[1], { color: c.gold, width: 2.6 });
                p.tex('qx', '\\cx{\\vec x}', x[0], x[1], { dx: 8, dy: -8, ax: 0, ay: 1, size: 15 });
                if (rev) {
                  p.vec(0, 0, a1[0], a1[1], { color: c.blue, width: 2.2 });
                  p.vec(0, 0, a2[0], a2[1], { color: c.blue, width: 2.2 });
                  p.seg(a1[0], a1[1], x[0], x[1], { color: c.blue, width: 1.2, dash: [4, 4] });
                  p.seg(a2[0], a2[1], x[0], x[1], { color: c.blue, width: 1.2, dash: [4, 4] });
                  p.labelPx('第一步：拆成 c₁v₁ + c₂v₂', p.W / 2, p.H - 16, { align: 'center', size: 12.5, color: c.blue, bg: true });
                }
              } },
            { kind: 'num', title: '乘方', q: '$A=P\\begin{bmatrix}3&0\\\\0&\\frac12\\end{bmatrix}P^{-1}$。$A^4$ 较大的那个特征值 $=$', ans: 81,
              hint: '$A^4=P\\Lambda^4P^{-1}$：对角线上的数各自 4 次方。', ansTex: '3^4=81',
              sol: '$A^4=P\\Lambda^4P^{-1}$，$\\Lambda^4=\\begin{bmatrix}81&0\\\\0&\\frac1{16}\\end{bmatrix}$。特征向量不变，特征值各自 4 次方。',
              view: [-0.6, 4.7, -0.65, 4.55],
              draw(p, rev) {
                const c = C();
                for (let j = 0; j <= 4; j++) {
                  const h1 = Math.log10(Math.pow(3, j)) * 1.4, h2 = Math.log10(Math.pow(0.5, j)) * 1.4;
                  p.rect(j - 0.38, 1.3, 0.34, h1, { fill: Theme.a('blue', 0.4), color: c.blue, width: 1.2, glow: false });
                  p.rect(j + 0.04, 1.3, 0.34, h2, { fill: Theme.a('blue', 0.15), color: Theme.a('blue', 0.7), width: 1.2, glow: false });
                  p.label('k=' + j, j, 0.05, { align: 'center', size: 11, color: c.muted });
                }
                p.seg(-0.5, 1.3, 4.5, 1.3, { color: c.axis, width: 1, glow: false });
                p.labelPx('对数刻度：深的是 3ᵏ，浅的是 (½)ᵏ', 12, 16, { size: 12, color: c.ink2, bg: true });
                if (rev) { p.tex('q2a', '\\ck{3^4=81}', 3.8, 1.3 + Math.log10(81) * 1.4, { dy: -6, ay: 1, size: 14, bg: true }); p.tex('q2b', '\\ck{(\\tfrac12)^4=\\tfrac1{16}}', 4.2, 1.3 + Math.log10(1 / 16) * 1.4, { dy: 8, ay: 0, size: 13, bg: true }); }
              } },
            { kind: 'mc', title: '不能对角化', q: '下面哪个矩阵**不能**对角化？', cls: 'z2d-q4',
              options: ['$\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}$', '$\\begin{bmatrix}2&0\\\\0&3\\end{bmatrix}$', '$\\begin{bmatrix}1&1\\\\1&0\\end{bmatrix}$', '$\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}$'], answer: 0,
              explain: '剪切只有一条特征方向（横轴），凑不成特征基。$\\begin{bmatrix}2&0\\\\0&3\\end{bmatrix}$ 本来就是对角的；兔子矩阵有 $\\varphi$、$\\psi$ 两条；交换两个坐标的矩阵有 $(1,1)$、$(1,-1)$ 两条。',
              view: [-2.4, 2.4, -1.5, 1.7], equal: true,
              draw(p, rev) {
                const c = C(), S = [[1, 1], [0, 1]];
                gridAt(p, I2, { color: c.ink2, alpha: 0.1, range: 6 });
                gridAt(p, S, { range: 6, alpha: 0.3, axes: false });
                p.vec(0, 0, 1, 0, { color: c.green, width: 2.6 }); p.vec(0, 0, 1, 1, { color: c.accent, width: 2.6 });
                if (rev) { eigLine(p, [1, 0], { width: 3 }); p.labelPx('剪切：只有横轴一条特征方向', p.W / 2, p.H - 16, { align: 'center', size: 12.5, color: c.blue, bg: true }); }
              } },
            { kind: 'num', title: '收敛的快慢', q: '$\\lambda_1=1$，$\\lambda_2=\\frac12$。幂迭代里 $\\lambda_2$ 那一份每轮减半。至少乘几次，它才小于原来的 $\\frac1{1000}$？', ans: 10,
              hint: '$(\\tfrac12)^k<\\tfrac1{1000}$，即 $2^k>1000$。', ansTex: '2^{10}=1024>1000',
              sol: '$2^9=512<1000<1024=2^{10}$，所以要乘 10 次。每多乘 10 次，偏差就再缩小约 1000 倍。',
              view: [-1, 13, -0.6, 4.2],
              draw(p, rev) {
                const c = C();
                for (let j = 0; j <= 12; j++) {
                  const h = (Math.log10(Math.pow(0.5, j)) + 4) * 0.95;
                  p.rect(j - 0.32, 0, 0.64, h, { fill: Theme.a('accent', rev && j === 10 ? 0.7 : 0.3), color: c.accent, width: 1, glow: false });
                  if (j % 2 === 0) p.label(String(j), j, 0, { dy: 12, align: 'center', size: 11, color: c.muted, num: true });
                }
                p.seg(-0.6, (Math.log10(0.001) + 4) * 0.95, 12.6, (Math.log10(0.001) + 4) * 0.95, { color: c.ink2, width: 1, dash: [4, 4] });
                p.label('1/1000', 12.6, (Math.log10(0.001) + 4) * 0.95, { dy: -8, align: 'right', size: 11, color: c.ink2 });
                p.labelPx('(½)ᵏ，对数刻度', 12, 16, { size: 12, color: c.ink2, bg: true });
              } },
            { kind: 'mc', title: '斐波那契', q: '$F_{n+1}/F_n$ 越来越接近哪个数？', options: ['$\\varphi=\\frac{1+\\sqrt5}2\\approx1.618$', '$2$', '$\\sqrt5\\approx2.236$', '$\\psi\\approx-0.618$'], answer: 0,
              explain: '$F_n\\approx\\varphi^n/\\sqrt5$，相邻两项之比趋向兔子矩阵的主特征值 $\\varphi$。',
              view: [0, 13, 0.8, 2.2],
              draw(p, rev) {
                const c = C();
                for (let j = 1; j <= 12; j++) { const r = Number(fibBig(j + 1)) / Number(fibBig(j)); p.dot(j, r, { color: c.gold, r: 4 }); }
                if (rev) { p.hline(PHI, { color: c.blue, width: 2, dash: null }); p.tex('qphi', '\\ck{\\varphi}', 12.6, PHI, { dy: -8, ay: 1, size: 15 }); }
                p.labelPx('n = 1, 2, …, 12 时的 Fₙ₊₁ / Fₙ', 12, 16, { size: 12, color: c.ink2, bg: true });
              } },
            { kind: 'num', title: '反复平方', q: '用反复平方算 $A^{64}$，最少要做几次矩阵乘法？', ans: 6,
              hint: '$A\\to A^2\\to A^4\\to\\cdots$，每平方一次指数翻倍。', ansTex: '2^6=64',
              sol: '$A^2,A^4,A^8,A^{16},A^{32},A^{64}$：平方 6 次。$64$ 的二进制是 $1000000$，只有一个 1，不用再乘。',
              view: [0, 12, 0, 4],
              draw(p, rev) {
                const c = C();
                for (let j = 0; j <= 6; j++) {
                  const cx = 0.9 + j * 1.7;
                  p.rect(cx - 0.6, 1.6, 1.2, 0.9, { fill: Theme.a(j === 6 ? 'violet' : 'gold', 0.25), color: j === 6 ? c.violet : c.gold, width: 1.4, glow: false });
                  p.tex('qb' + j, 'A^{' + (1 << j) + '}', cx, 2.05, { size: 13 });
                  if (j < 6) { p.arrow(cx + 0.62, 2.05, cx + 1.08, 2.05, { color: c.ink2, width: 1.2, head: 6, glow: false }); if (rev) p.label('平方', cx + 0.85, 2.05, { dy: -16, align: 'center', size: 10.5, color: c.ink2 }); }
                }
                if (rev) p.labelPx('6 次平方', p.W / 2, p.H - 18, { align: 'center', size: 13, color: c.violet, bg: true });
              } },
            { kind: 'mc', title: '若尔当块', q: '$5\\times5$ 矩阵只有一个特征值 $\\lambda$，$r_k=\\operatorname{rank}(A-\\lambda I)^k$ 依次是 $r_1=3$，$r_2=1$，$r_3=0$。它的若尔当块大小是？',
              options: ['$3$ 和 $2$', '$2,\\ 2,\\ 1$', '$3,\\ 1,\\ 1$', '只有一块，大小 $5$'], answer: 0,
              explain: '大小 $\\ge1$ 的块 $5-3=2$ 个，$\\ge2$ 的 $3-1=2$ 个，$\\ge3$ 的 $1-0=1$ 个：一块 $J_3(\\lambda)$、一块 $J_2(\\lambda)$。点阵是两列，高 3 和 2。',
              view: [0, 10, 0, 6],
              draw(p, rev) {
                const c = C(), r = [5, 3, 1, 0];
                [1, 2, 3].forEach(k => {
                  const y = 0.6 + k * 1.25;
                  p.label('r' + subs(k - 1) + '−r' + subs(k) + ' = ' + (r[k - 1] - r[k]), 5.6, y, { size: 12.5, color: c.ink2 });
                  if (rev) for (let j = 0; j < r[k - 1] - r[k]; j++) p.dot(2.4 + j * 1.5, y, { color: k === 1 ? c.blue : c.violet, r: 7 });
                });
                if (rev) {
                  p.label('J₃', 2.4, 0.75, { align: 'center', size: 13, color: c.blue });
                  p.label('J₂', 3.9, 0.75, { align: 'center', size: 13, color: c.blue });
                } else p.labelPx('从下往上第 k 行：r₍ₖ₋₁₎ − rₖ 个点', 12, 16, { size: 12, color: c.ink2, bg: true });
              } },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '', legend: [['gold', '输入 · 迭代'], ['blue', '特征方向 · λ'], ['violet', '结果']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -2.6, xmax: 2.6, ymin: -1.6, ymax: 2.2, equal: false, grid: false, axes: false, height: 340,
            draw(p) { QS[qi].draw(p, revealed); },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; revealed = false;
            const v = QS[i].view;
            p.o.equal = !!QS[i].equal;
            p.setView(v[0], v[1], v[2], v[3]);
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题　' + U.esc(QS[i].title);
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const qd = QS[i];
            const box = el('div', { class: 'z2d-q' + (qd.cls ? ' ' + qd.cls : '') });
            if (qd.kind === 'num') {
              let wrong = 0;
              W.numInput(box, {
                label: '**' + (i + 1) + '.**　' + qd.q, answer: qd.ans, tol: 1e-6, placeholder: '整数',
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
            if (els.length && !ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          function go(i) {
            load(i);
            const box = ask(i);
            if (!ctx.more([box])) text.appendChild(box);
          }
          function result() {
            const stars = score >= 7 ? 3 : score >= 5 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            nextBtn.style.display = 'none';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '七题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '对角化已经用得很顺手了。' : '记住两件事：$A^k=P\\Lambda^kP^{-1}$，只有特征值在乘方；$k$ 大时，最大的特征值说了算。再做一遍试试。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 13 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：乘一百次',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。网页的排名 $\\vec\\pi$ 是链接矩阵 $M$ 的特征向量（特征值 1）。谷歌并不去解特征方程，而是从均匀分布出发，一遍遍地乘：$\\vec x_k=M^k\\vec x_0$。为什么这样就能得到排名？',
              '对角化给出了答案。把 $\\vec x_0$ 拆成各个特征向量的组合：$$M^k\\vec x_0=c_1\\cdot1^k\\,\\ck{\\vec\\pi}+c_2\\lambda_2^k\\vec v_2+\\cdots$$特征值为 1 的那一份原封不动，其余的每轮至少缩小 $|\\lambda_2|$ 倍——乘得越多，越只剩下排名。拼图第四块：**Λ · 乘一百次**。',
              '这背后是本章的一句话：**换到特征基，矩阵只是伸缩；乘 $k$ 次，只是特征值各自 $k$ 次方。** $k$ 很大时，最大的特征值说了算。',
            ],
            notes: [
              '**对角化**：$A=P\\Lambda P^{-1}$，$P$ 的列是特征向量，$\\Lambda$ 的对角线是特征值；$n\\times n$ 矩阵要有 $n$ 个线性无关的特征向量。',
              '**乘 k 次**：$A^k=P\\Lambda^kP^{-1}$，中间的 $P^{-1}P$ 两两抵消，$\\Lambda^k$ 只是每个特征值各自乘方。',
              '**斐波那契**：$\\begin{bmatrix}1&1\\\\1&0\\end{bmatrix}$ 的特征值 $\\varphi\\approx1.618$、$\\psi\\approx-0.618$；$F_n=(\\varphi^n-\\psi^n)/\\sqrt5$，就是 $\\varphi^n/\\sqrt5$ 四舍五入；$F_{n+1}/F_n\\to\\varphi$。',
              '**主特征值说了算**：$A^k\\vec x\\approx c_1\\lambda_1^k\\vec v_1$，偏差每步缩小约 $|\\lambda_2/\\lambda_1|$——幂迭代。示意网络用谷歌矩阵时约 0.59，11 轮偏差就小于 $10^{-4}$。',
              '**什么时候能对角化**：每个特征值的几何重数 $n-\\operatorname{rank}(A-\\lambda I)$ 都等于代数重数。剪切只有一条特征方向，不能。',
              '**若尔当形**：从 $\\vec v$ 不停乘 $A$ 得到循环子空间；对不了角时，若尔当链把矩阵化成若尔当块，块的大小由 $\\operatorname{rank}(A-\\lambda I)^k$ 决定；$J^k$ 比 $\\lambda^k$ 多一个 $k$ 的多项式因子。',
              '反复平方只要 $\\log_2k$ 量级次乘法（$A^{100}$ 只要 8 次）。',
              '向日葵的黄金角 $360^\\circ/\\varphi^2\\approx137.5^\\circ$；弹簧连着的两个摆拆成同向、反向两个模式，各自独立地摆。',
            ],
            next: '下一章：一年又一年。把"乘很多次"用到随时间演化的系统上——猞猁与雪兔、人口的年龄结构、经济的起伏：最大的特征值决定增长还是衰减，复数特征值让它转圈。',
          });
        },
      },
    ],
  });

  /* 长镜头（f4-diag.js）用的小工具 */
  CH.kit = { I2, diag, gridAt, eigLine, sciTex, sup, webRun, WEB };
})();
