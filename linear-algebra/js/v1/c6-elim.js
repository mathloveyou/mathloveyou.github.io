/* =========================================================
   《纵横》卷一 · 第六章 消去（方程组与高斯消元）
   ---------------------------------------------------------
   幕表：
    1 jiuzhang   story     算筹上的方程（《九章算术》禾题：遍乘直除）
    2 rows       lesson    行的图像（两条直线、三个平面）
    3 columns    lesson    列的图像（用两列凑出右边）           → 卡 a6-views
    4 ops        lesson    三种行变换（交点不动；禾题消元、回代） → 卡 a6-ops、a6-back
    ＋ film      长镜头    消去（js/v1/films/f6-elim.js，插在 ops 之后）
    5 play       play      你来消元（三道题，自己选行变换）
    6 ref        lesson    阶梯形与主元（REF 的定义、前向消元算法、主元列与自由变量、秩）
    7 rref       lesson    行最简形（RREF、唯一性、高斯—若尔当；从 RREF 读解，x = xₚ + t v） → 卡 a6-rref
    8 elementary lesson    行变换就是左乘一个矩阵（初等矩阵 P、D、E 与它们的逆）           → 卡 a6-elem
    9 lu         deep      LU 分解（A = LU、前代与回代、PA = LU、楚列斯基）                → 卡 a6-lu
   10 circuit    world     电路里的电流（电路 · 基尔霍夫 1845）
   11 traffic    world     路网里的车流（交通规划 · 自由变量）
   12 gauss      world     高斯与智神星（天文学 · 谷神星、智神星）
   13 linpack    world     排名超级计算机的方法（超级计算机 · TOP500 / LINPACK）
   14 cramer     deep      克拉默法则为什么不实用
   15 quiz       challenge 解方程组（五题，含一道 RREF / 通解；3 星）
   16 milestone  reward    里程碑：一行一行消去（GPS 的 4×4 方程组）
   色彩：方程 ①②③（直线 / 平面）绿、朱、蓝——第 i 个方程最后只管第 i 个未知数，
         与 x、y、z 轴（î ĵ k̂）同色；数表里的系数按列上色；未知数金；右边 b 紫。
   规格见 zongheng/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'a6-views', chapter: 'elim', name: '方程组的三种看法', formula: '\\begin{gathered}\\cx{x}\\ci{\\vec a_1}+\\cx{y}\\cj{\\vec a_2}+\\cx{z}\\ck{\\vec a_3}=\\cb{\\vec b}\\\\ \\iff A\\cx{\\vec x}=\\cb{\\vec b}\\end{gathered}', desc: '**行**：每个方程是一个平面，解是它们的公共点。**列**：用几列凑出右边一列。**矩阵**：找被 $A$ 送到 $\\vec b$ 的 $\\vec x$。' });
  Book.card({ id: 'a6-ops', chapter: 'elim', name: '三种行变换', formula: '\\begin{gathered}R_i\\leftrightarrow R_j\\\\ R_i\\to kR_i\\ \\ (k\\ne0)\\\\ R_i\\to R_i+kR_j\\end{gathered}', desc: '交换两行、一行乘一个非零数、一行加上另一行的倍数。每一步都能倒回去，所以**解不变**。' });
  Book.card({ id: 'a6-back', chapter: 'elim', name: '消元与回代', formula: '\\left[\\begin{smallmatrix}*&*&*&*\\\\0&*&*&*\\\\0&0&*&*\\end{smallmatrix}\\right]\\ \\Rightarrow\\ \\cx{z},\\ \\cx{y},\\ \\cx{x}', desc: '从上往下消成三角形，再从最后一行往上回代。$n$ 个未知数约要 $\\tfrac23n^3$ 次运算。' });
  Book.card({ id: 'a6-rref', chapter: 'elim', name: '行最简形与通解', formula: '\\begin{gathered}[A\\mid\\cb{\\vec b}]\\ \\xrightarrow{\\ \\text{行变换}\\ }\\ \\text{RREF（唯一）}\\\\ \\cx{\\vec x}=\\vec x_p+t_1\\vec v_1+\\cdots+t_k\\vec v_k\\end{gathered}', desc: '主元都是 1、主元列其余全是 0 的阶梯形；每个矩阵的 RREF 唯一，秩 = 主元个数。$\\vec b$ 列有主元 ⇔ 无解；否则自由变量任取：**特解 + 齐次解**。' });
  Book.card({ id: 'a6-elem', chapter: 'elim', name: '初等矩阵', formula: '\\begin{gathered}E\\,A=\\text{对 }A\\text{ 做同一个行变换}\\\\ E_k\\cdots E_2E_1\\,A=U\\end{gathered}', desc: '对 $I$ 做一次行变换得到初等矩阵 $E$；左乘 $E$ 就是做这个行变换。初等矩阵都可逆，逆仍是初等矩阵。' });
  Book.card({ id: 'a6-lu', chapter: 'elim', name: 'LU 分解', formula: 'PA=LU', desc: '$L$ 单位下三角，记下消元的乘数；$U$ 上三角，是消元的结果；$P$ 记下换行。分解一次约 $\\tfrac13n^3$ 次乘除，此后每个新的 $\\vec b$ 只要前代、回代共 $n^2$ 次。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z1-elim')) {
    document.head.appendChild(el('style', { id: 'css-z1-elim', text: [
      '.z6-mat { padding: 9px 14px 10px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14.5px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z6-mat .katex { font-size: 1em; }',
      '.z6-mat .katex-display { margin: 0; }',
      '.z6-mat.big { font-size: 21px; padding: 22px 14px 18px; border-top: 0; }',
      '.z6-mat.gps { font-size: 12.5px; padding: 12px 10px; border-top: 0; }',
      '.z6-lab { font: 500 11.5px/1 var(--sans); color: var(--muted); letter-spacing: .06em; }',
      '.z6-q .num-input { margin: .2em 0 .4em; }',
      '.z6-q .num-input .ni-label .katex { font-size: 1.05em; }',
      '@media (max-width: 960px) { .z6-mat.big { font-size: 15px; padding: 10px 8px; } .z6-mat { font-size: 13px; } }',
      /* 增补：可编辑 / 可逐步的增广矩阵网格 */
      '.z6-gwrap { display: flex; justify-content: center; padding: 14px 8px 6px; overflow-x: auto; }',
      '.z6-grid { display: inline-grid; gap: 5px 4px; align-items: center; justify-items: center; font: 600 15px/1 var(--mono); }',
      '.z6-grid .gh { display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 34px; justify-content: flex-end; color: var(--c); font-size: 15px; }',
      '.z6-grid .gh small { font: 600 9.5px/1 var(--sans); letter-spacing: .08em; color: var(--muted); min-height: 10px; white-space: nowrap; }',
      '.z6-grid .gh.free small { color: var(--gold); }',
      '.z6-grid .gh.bad small { color: var(--accent); }',
      '.z6-grid .rl { font: 500 14px/1 var(--sans); padding-right: 3px; }',
      '.z6-grid .gbr { align-self: stretch; width: 7px; border: 1.5px solid var(--ink-2); opacity: .75; margin: -2px 0; }',
      '.z6-grid .gbr.l { border-right: 0; border-radius: 3px 0 0 3px; }',
      '.z6-grid .gbr.r { border-left: 0; border-radius: 0 3px 3px 0; }',
      '.z6-grid .gsep { align-self: stretch; width: 1px; background: var(--ink-2); opacity: .55; margin: 0 4px; }',
      '.z6-c { position: relative; width: 54px; height: 38px; display: flex; align-items: center; justify-content: center; border-radius: 9px; color: var(--c, var(--ink)); transition: background .35s, opacity .35s, box-shadow .35s; }',
      '.z6-c .z6-v { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font: inherit; color: inherit; text-align: center; background: transparent; border: 0; padding: 0; box-sizing: border-box; border-radius: 9px; }',
      '.z6-c input.z6-v { border: 1px solid color-mix(in srgb, var(--rule) 85%, transparent); outline: none; transition: border-color .2s, box-shadow .2s; }',
      '.z6-c input.z6-v:hover { border-color: color-mix(in srgb, var(--c) 55%, transparent); }',
      '.z6-c input.z6-v:focus { border-color: var(--c); box-shadow: 0 0 0 3px var(--blue-soft); }',
      '.z6-c.sm { font-size: 12px; }',
      '.z6-c.stair { opacity: .34; }',
      '.z6-c.row { background: color-mix(in srgb, var(--gold) 15%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 45%, transparent); }',
      '.z6-c.src { background: color-mix(in srgb, var(--ink-2) 9%, transparent); }',
      '.z6-c.piv::after { content: ""; position: absolute; left: 50%; top: 50%; width: 36px; height: 36px; transform: translate(-50%, -50%); border-radius: 50%; border: 1.6px solid var(--gold); box-shadow: 0 0 12px color-mix(in srgb, var(--gold) 45%, transparent); pointer-events: none; }',
      '.z6-c.act::after { border-width: 2.4px; box-shadow: 0 0 18px color-mix(in srgb, var(--gold) 75%, transparent); }',
      '.z6-c.piv { opacity: 1; }',
      '.z6-duo { display: flex; align-items: center; gap: 2px; padding: 4px 4px 0; }',
      '.z6-duo > .z6-gwrap { flex: none; padding: 8px 2px 4px 8px; }',
      '.z6-duo > .z6-pl { flex: 1 1 0; min-width: 0; }',
      '.z6-mat.par { font-size: 14px; padding: 6px 10px 8px; }',
      '.z6-ctl { display: contents; }',
      '@media (max-width: 960px) { .z6-duo { flex-direction: column; align-items: stretch; } .z6-c { width: 44px; height: 34px; } .z6-grid { font-size: 13.5px; } .z6-c.piv::after { width: 32px; height: 32px; } }',
    ].join('\n') }));
  }

  /* =========================================================
     本章小工具（长镜头 f6-elim.js 也用：window.Elim6）
     ========================================================= */
  const PCOL = ['green', 'accent', 'blue'];           // 方程 ①②③ 的颜色
  const PMAC = ['\\ci', '\\cj', '\\ck', '\\cx'];       // 同色的公式宏（第四个方程：金）
  const CIRC = ['①', '②', '③', '④'];
  const HE = [[3, 2, 1, 39], [2, 3, 1, 34], [1, 2, 3, 26]];   // 《九章算术》禾题
  const lab = i => PMAC[i] + '{\\text{' + CIRC[i] + '}}';
  const tn = (v, o) => LA.texNum(v, o || {});

  /** 一个方程的 TeX：未知数金、右边紫；o.cc 时系数按列上色 */
  function eqTex(r, o = {}) {
    const n = r.length - 1, vars = o.vars || ['x', 'y', 'z', 'w'];
    let s = '', first = true;
    for (let j = 0; j < n; j++) {
      const v = r[j];
      if (Math.abs(v) < 1e-12) continue;
      const a = Math.abs(v), coef = Math.abs(a - 1) < 1e-12 ? '' : tn(a, o);
      const cm = o.cc ? PMAC[j] : '';
      s += (v < 0 ? '-' : first ? '' : '+') + (coef ? (cm ? cm + '{' + coef + '}' : coef) : '') + '\\cx{' + vars[j] + '}';
      first = false;
    }
    return (first ? '0' : s) + '=\\cb{' + tn(r[n], o) + '}';
  }
  /**
   * 增广矩阵的 TeX：系数按列上色（x 绿、y 朱、z 蓝、第四列金），右边紫。
   * o: { labels（左边标 ①②③）, note: [每行右边的批注 TeX], dec（小数位）, dim: [i…]（变灰的行）, hlRow }
   * 左右两个小数组用 \vphantom 与矩阵逐行对齐。
   */
  function augTex(M, o = {}) {
    const n = M[0].length - 1;
    const cols = o.cols || PMAC;
    const T = M.map((r, i) => r.map((v, j) => {
      const t = o.dec != null ? tn(v, { dec: o.dec }) : tn(v);
      if (o.dim && o.dim.includes(i)) return '\\cm{' + t + '}';
      return (j === n ? '\\cb' : cols[j]) + '{' + t + '}';
    }));
    const ph = i => '\\vphantom{' + T[i].join('') + '}';
    let s = '';
    if (o.labels) s += '\\begin{array}{r}' + M.map((_, i) => ph(i) + lab(i)).join('\\\\') + '\\end{array}\\!';
    s += '\\left[\\begin{array}{' + 'c'.repeat(n) + '|c}' + T.map(r => r.join('&')).join('\\\\') + '\\end{array}\\right]';
    if (o.note) s += '\\,\\begin{array}{l}' + M.map((_, i) => ph(i) + (o.note[i] || '')).join('\\\\') + '\\end{array}';
    return o.dfrac ? s.replace(/\\tfrac/g, '\\dfrac') : s;
  }
  /** 一步行变换的批注："← ② − ⅔ ①" */
  function opTex(st) {
    if (!st) return '';
    if (st.op === 'swap') return '\\leftrightarrow' + lab(st.j);
    if (st.op === 'scale') return '\\leftarrow\\,' + tn(st.f) + '\\times' + lab(st.i);
    const a = Math.abs(st.f);
    return '\\leftarrow\\,' + lab(st.i) + (st.f < 0 ? '-' : '+') + (Math.abs(a - 1) < 1e-12 ? '' : tn(a)) + lab(st.j);
  }
  /** 带分数的文字："9¼" */
  function mixed(v) {
    const w = Math.floor(v + 1e-9), f = v - w;
    const q = [[0.25, '¼'], [0.5, '½'], [0.75, '¾']].find(([a]) => Math.abs(f - a) < 1e-9);
    if (Math.abs(f) < 1e-9) return String(w);
    return q ? (w ? w : '') + q[1] : LA.frac(v);
  }
  /** 二维：直线 a x + b y = c 贯穿视窗 */
  function line2(p, a, b, c, o) {
    if (Math.abs(b) > 1e-9) return p.line(0, c / b, -a / b, o);
    if (Math.abs(a) > 1e-9) return p.seg(c / a, p.v.ymin - 50, c / a, p.v.ymax + 50, o);
    return p;
  }

  /* ---------- 三维：平面、交线 ---------- */
  /** 平面 n·x = d 上的两个正交单位向量；参考轴固定，法向量连续变化时，平面片也连续地转 */
  function basisFor(n, i) {
    const ref = i === 2 ? [1, 0, 0] : [0, 0, 1];
    let u = LA.cross(ref, n);
    if (LA.norm(u) < 1e-6) u = LA.cross([0, 1, 0], n);
    u = LA.scale(u, 1 / LA.norm(u));
    const v = LA.cross(LA.scale(n, 1 / LA.norm(n)), u);
    return [u, v];
  }
  /** 画平面 n·x = d：以 center 在平面上的投影为中心、半边长 s 的方片，带几条淡格线；返回四个角 */
  function drawPlane(p, cam, n, d, center, s, col, o = {}) {
    const nn = LA.dot(n, n);
    if (nn < 1e-12) return null;
    const c0 = LA.sub(center, LA.scale(n, (LA.dot(n, center) - d) / nn));
    const [u, v] = basisFor(n, o.idx || 0);
    const P = (a, b) => LA.add(c0, LA.add(LA.scale(u, a * s), LA.scale(v, b * s)));
    const al = o.alpha != null ? o.alpha : 1;
    p.group(al, () => {
      LA.poly3(p, cam, [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], { fill: col, fillAlpha: o.fillAlpha != null ? o.fillAlpha : 0.15, color: col, width: o.width || 1.4, alpha: 0.85, glow: false });
      for (const k of [-0.5, 0, 0.5]) {
        LA.line3(p, cam, [P(k, -1), P(k, 1)], { color: col, width: 1, alpha: 0.22, glow: false });
        LA.line3(p, cam, [P(-1, k), P(1, k)], { color: col, width: 1, alpha: 0.22, glow: false });
      }
    });
    return { c0, P };
  }
  /** 两个平面的交线：{ pt（离 center 最近的点）, dir（单位方向）}；平行时返回 null */
  function meetLine(r1, r2, center) {
    const n1 = r1.slice(0, 3), n2 = r2.slice(0, 3);
    const dir = LA.cross(n1, n2), L = LA.norm(dir);
    if (L < 1e-9 * LA.norm(n1) * LA.norm(n2)) return null;
    const pt = LA.solve([n1, n2, dir], [r1[3], r2[3], LA.dot(dir, center)]);
    return pt ? { pt, dir: LA.scale(dir, 1 / L) } : null;
  }
  /**
   * 画一组（三个）平面：R 的每一行 [a, b, c, d]；返回相机。
   * o: { view, center, fit, s, axes, lines, alphas, labels, axisLen, axisAt }
   */
  function planes3(p, R, o = {}) {
    const c = C(), ctr = o.center || [0, 0, 0], s = o.s || 1.8;
    const cam = LA.camFit(p, o.view, { fit: o.fit || 2.8, center: ctr });
    if (o.axes !== false) LA.axes3(p, cam, { len: o.axisLen || 2.2, alpha: 0.5 });
    const corners = [];
    R.forEach((r, i) => corners.push(drawPlane(p, cam, r.slice(0, 3), r[3], ctr, s, c[PCOL[i]], { idx: i, alpha: o.alphas ? o.alphas[i] : 1 })));
    if (o.lines !== false) {
      for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
        const m = meetLine(R[i], R[j], ctr);
        if (!m) continue;
        const a = LA.add(m.pt, LA.scale(m.dir, -s * 0.95)), b = LA.add(m.pt, LA.scale(m.dir, s * 0.95));
        const al = o.alphas ? Math.min(o.alphas[i], o.alphas[j]) : 1;
        LA.line3(p, cam, [a, b], { color: c.ink, width: 1.5, alpha: 0.6 * al, glow: false });
      }
    }
    if (o.labels !== false) corners.forEach((q, i) => {
      if (!q) return;
      const [x, y] = cam.P(...q.P(1.08, 1.08));
      p.labelPx(CIRC[i], x, y, { size: 14, color: c[PCOL[i]], align: 'center', bg: true, alpha: o.alphas ? o.alphas[i] : 1 });
    });
    return cam;
  }

  window.Elim6 = { PCOL, PMAC, CIRC, HE, lab, eqTex, augTex, opTex, mixed, basisFor, drawPlane, meetLine, planes3 };

  /* ---------- 算筹 ---------- */
  /**
   * 算筹记数：个位、百位用纵式，十位用横式；6–9 先放一根"五"，0 空着。
   * xr 是个位的右边缘，yc 是中线（像素）。o: { w, h, gap, color, alpha }
   */
  function rodNum(p, v, xr, yc, o) {
    const s = String(Math.round(Math.abs(v)));
    if (s === '0') return;
    const w = o.w, h = o.h, g = o.gap;
    p.px(c => {
      c.strokeStyle = o.color; c.lineCap = 'round';
      c.lineWidth = Math.max(1.6, w * 0.13);
      c.globalAlpha = (o.alpha != null ? o.alpha : 1) * p.ga;
      c.beginPath();
      for (let k = 0; k < s.length; k++) {
        const d = +s[s.length - 1 - k];
        if (!d) continue;
        const cx = xr - w / 2 - k * (w + g), y0 = yc - h / 2, y1 = yc + h / 2;
        const five = d >= 6, m = five ? d - 5 : d;
        if (k % 2 === 0) {          // 纵式
          const sp = w / 4.4, yt = five ? y0 + h * 0.3 : y0;
          for (let i = 0; i < m; i++) { const x = cx + (i - (m - 1) / 2) * sp; c.moveTo(x, yt); c.lineTo(x, y1); }
          if (five) { c.moveTo(cx - w / 2, y0 + h * 0.08); c.lineTo(cx + w / 2, y0 + h * 0.08); }
        } else {                    // 横式
          const sp = five ? h / 7.5 : h / 5.2, ym = five ? y0 + h * 0.74 : yc;
          for (let i = 0; i < m; i++) { const y = ym + (i - (m - 1) / 2) * sp; c.moveTo(cx - w / 2, y); c.lineTo(cx + w / 2, y); }
          if (five) { c.moveTo(cx, y0); c.lineTo(cx, y0 + h * 0.42); }
        }
      }
      c.stroke();
    });
  }
  /** 禾题的"方程术"：每一步的三行算筹、正在改的行、作为主元的行、说明 */
  function rodSteps() {
    const out = [];
    let Lc = [1, 2, 3, 26], Mc = [2, 3, 1, 34], Rc = [3, 2, 1, 39];
    const push = (act, piv, say, ans) => out.push({ cols: { L: Lc.slice(), M: Mc.slice(), R: Rc.slice() }, act, piv, say, ans: ans || {} });
    const mul = (a, k) => a.map(v => v * k), sub = (a, b) => a.map((v, i) => v - b[i]);
    push(null, null, '摆好算筹：每个方程**竖着**摆成一行，从上到下是上禾、中禾、下禾的捆数，最下面是打出的斗数（"实"）。第一个方程在最右边。');
    Mc = mul(Mc, 3); push('M', 'R', '"以右行上禾遍乘中行"：右行的上禾是 3，拿它去乘中行的**每一个数**。中行变成 6、9、3、102。');
    Mc = sub(Mc, Rc); push('M', 'R', '"直除"：从中行里减去右行，每个数各减各的。中行的上禾 6 → 3。');
    Mc = sub(Mc, Rc); push('M', 'R', '再减一次，中行的上禾变成 0——**上禾从中行里消去了**。');
    Lc = mul(Lc, 3); push('L', 'R', '"又乘其次，亦以直除"：左行也遍乘 3……');
    Lc = sub(Lc, Rc); push('L', 'R', '……再减去右行一次，左行的上禾也消去了。');
    Lc = mul(Lc, 5); push('L', 'M', '轮到中行出手：中行剩下的中禾是 5，拿它遍乘左行。');
    for (let i = 0; i < 4; i++) {
      Lc = sub(Lc, Mc);
      push('L', 'M', i < 3 ? '从左行里减去中行（第 ' + (i + 1) + ' 次）……' : '减了 4 次，左行的中禾也成了 0。左行只剩一项：36 捆下禾，打出 99 斗。');
    }
    push('L', null, '"上为法，下为实"：上面的 36 作除数，下面的 99 作被除数。下禾一捆 $=99\\div36=2\\tfrac34$ 斗。', { z: 11 / 4 });
    push('M', null, '回到中行：5 捆中禾加 1 捆下禾是 24 斗。去掉 1 捆下禾的 $2\\tfrac34$ 斗，再除以 5，中禾一捆 $4\\tfrac14$ 斗。', { z: 11 / 4, y: 17 / 4 });
    push('R', null, '回到右行：$39-2\\times4\\tfrac14-2\\tfrac34=27\\tfrac34$，再除以 3，上禾一捆 $9\\tfrac14$ 斗。三个答案都出来了。', { z: 11 / 4, y: 17 / 4, x: 37 / 4 });
    return out;
  }
  function drawRods(p, st) {
    const c = C(), W = p.W, H = p.H, narrow = W < 460;
    const lm = narrow ? 42 : 60, rm = 8, top = 48, bot = 6;
    const cw = (W - lm - rm) / 3, rh = (H - top - bot) / 4;
    const compact = rh < 56;
    const dw = Math.min(narrow ? 14 : 26, cw / 5.6), dh = Math.min(rh * (compact ? 0.62 : 0.52), dw * 1.45), gap = dw * 0.34;
    const RC = [c.green, c.accent, c.blue, c.violet];
    const order = ['L', 'M', 'R'];
    // 行与行之间的分隔：实与系数之间画一道线
    p.px(g => {
      g.strokeStyle = c.rule; g.lineWidth = 1; g.globalAlpha = 0.9;
      g.beginPath(); g.moveTo(lm - 6, top + rh * 3 - 2); g.lineTo(W - rm, top + rh * 3 - 2); g.stroke();
    });
    order.forEach((key, ci) => {
      const cx = lm + cw * (ci + 0.5);
      const isAct = st.act === key, isPiv = st.piv === key;
      if (isAct || isPiv) {
        p.px(g => {
          g.lineWidth = isAct ? 2 : 1.2; g.strokeStyle = isAct ? c.gold : c.ink2; g.globalAlpha = isAct ? 0.95 : 0.6;
          g.setLineDash(isAct ? [] : [5, 5]);
          p._rr(cx - cw * 0.44, top - 6, cw * 0.88, H - top - bot + 2, 10); g.stroke();
          if (isAct) { g.fillStyle = Theme.a('gold', 0.07); g.fill(); }
          g.setLineDash([]);
        });
      }
      p.labelPx(['左行', '中行', '右行'][ci], cx, 15, { align: 'center', size: 13, color: isAct ? c.gold : c.ink2, serif: true, weight: '600' });
      p.labelPx(narrow ? ['③', '②', '①'][ci] : ['第三个方程', '第二个方程', '第一个方程'][ci], cx, 33, { align: 'center', size: 10.5, color: c.muted });
      const col = st.cols[key], xr = cx + (3 * dw + 2 * gap) / 2 + (compact ? 10 : 0);
      col.forEach((v, ri) => {
        const yc = top + rh * (ri + 0.5) - (compact ? 0 : 6);
        rodNum(p, v, xr, yc, { w: dw, h: dh, gap, color: RC[ri] });
        const nc = v === 0 ? Theme.a('muted', 0.7) : c.muted;
        if (compact) p.labelPx(String(v), xr - 3 * dw - 2 * gap - 6, yc, { align: 'right', size: 10, color: nc, mono: true });
        else p.labelPx(String(v), cx, yc + dh / 2 + 11, { align: 'center', size: 10.5, color: nc, mono: true });
      });
    });
    ['上禾', '中禾', '下禾', '实'].forEach((t, ri) => {
      p.labelPx(t, lm - 12, top + rh * (ri + 0.5) - (compact ? 0 : 6), { align: 'right', size: narrow ? 12 : 13.5, color: RC[ri], serif: true, weight: '600' });
    });
  }

  /* ---------- 小件 ---------- */
  /** 读数用的分数 / 小数 */
  const fr = v => LA.frac(v);
  /** 秒数 → 好读的时长 */
  function human(s) {
    if (!isFinite(s)) return '∞';
    if (s < 1e-6) return U.sig(s * 1e9, 2) + ' 纳秒';
    if (s < 1e-3) return U.sig(s * 1e6, 2) + ' 微秒';
    if (s < 1) return U.sig(s * 1e3, 2) + ' 毫秒';
    if (s < 60) return U.sig(s, 2) + ' 秒';
    if (s < 3600) return U.sig(s / 60, 2) + ' 分钟';
    if (s < 86400) return U.sig(s / 3600, 2) + ' 小时';
    if (s < 3.156e7) return U.sig(s / 86400, 2) + ' 天';
    const y = s / 3.156e7;
    if (y < 1e4) return U.sig(y, 2) + ' 年';
    if (y < 1e8) return U.sig(y / 1e4, 2) + ' 万年';
    return U.sig(y / 1e8, 2) + ' 亿年';
  }
  /** 科学计数（HTML） */
  function sci(x, d = 2) {
    if (x === 0) return '0';
    const e = Math.floor(Math.log10(Math.abs(x)));
    if (e >= -2 && e < 5) return U.fmt(x, Math.max(0, d - e));
    const m = x / Math.pow(10, e);
    return U.fmt(m, d - 1, { fixed: true }) + '×10<sup>' + String(e).replace('-', '−') + '</sup>';
  }
  const SUP = n => String(n).replace(/[-0-9]/g, ch => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+ch]));
  /** 放进 ctx.more；不在幻灯片里时自己 append */
  const more = (ctx, text, els) => { els = [].concat(els); if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const mat = (cls) => el('div', { class: 'z6-mat' + (cls ? ' ' + cls : '') });

  /* =========================================================
     增补小工具：阶梯形、行最简形、初等矩阵、LU
     ========================================================= */
  const EPS = 1e-10;
  const tidy = v => (Math.abs(v) < EPS ? 0 : Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v);
  const tidyM = M => M.map(r => r.map(tidy));
  const copyM = M => M.map(r => (r ? r.slice() : r));
  const SUB = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[+d]);
  const COLC = ['green', 'accent', 'blue'];            // 前三列；第四列起用墨色 ink2
  const colVar = j => (j < 3 ? 'var(--' + COLC[j] + ')' : 'var(--ink-2)');
  const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const par = v => (v < 0 ? '(' + tn(v) + ')' : tn(v));
  const REDUCED = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /**
   * 记录每一步的高斯（—若尔当）消元。与 LA.elim 的不同：竖线右边的 b 列也可以成为主元列
   * （无解时出现 [0 … 0 | c]），并给每一步标上阶段与所在的主元列。
   * o: { reduce }。返回 { steps, pivots: [[行, 列]…], R, nDown }；
   * steps[k] = { op: 'swap'|'add'|'scale', i, j, f, before, after, phase: 'down'|'up', pc }
   */
  function gj(M0, o = {}) {
    const M = copyM(M0), m = M.length, N = M[0].length;
    const steps = [], piv = [], snap = () => tidyM(M);
    let r = 0;
    for (let c = 0; c < N && r < m; c++) {
      let p = -1;
      for (let i = r; i < m; i++) if (Math.abs(M[i][c]) > EPS) { p = i; break; }
      if (p < 0) continue;
      if (p !== r) { const before = snap(); [M[r], M[p]] = [M[p], M[r]]; steps.push({ op: 'swap', i: r, j: p, before, after: snap(), phase: 'down', pc: c }); }
      for (let i = r + 1; i < m; i++) {
        if (Math.abs(M[i][c]) < EPS) continue;
        const f = -M[i][c] / M[r][c], before = snap();
        for (let j = 0; j < N; j++) M[i][j] += f * M[r][j];
        M[i][c] = 0;
        steps.push({ op: 'add', i, j: r, f: tidy(f), before, after: snap(), phase: 'down', pc: c });
      }
      piv.push([r, c]);
      r++;
    }
    const nDown = steps.length;
    if (o.reduce) {
      for (let k = piv.length - 1; k >= 0; k--) {
        const [pr, pc] = piv[k];
        if (Math.abs(M[pr][pc] - 1) > EPS) {
          const f = 1 / M[pr][pc], before = snap();
          for (let j = 0; j < N; j++) M[pr][j] *= f;
          M[pr][pc] = 1;
          steps.push({ op: 'scale', i: pr, f: tidy(f), before, after: snap(), phase: 'up', pc });
        }
        for (let i = 0; i < pr; i++) {
          if (Math.abs(M[i][pc]) < EPS) continue;
          const f = -M[i][pc], before = snap();
          for (let j = 0; j < N; j++) M[i][j] += f * M[pr][j];
          M[i][pc] = 0;
          steps.push({ op: 'add', i, j: pr, f: tidy(f), before, after: snap(), phase: 'up', pc });
        }
      }
    }
    return { steps, pivots: piv, R: snap(), nDown };
  }
  /** 第 s 步之后的样子：已立住的主元、正在用的主元、被改的行、楼梯下方的格子、自由列 */
  function stageOf(run, s, nCoef) {
    const steps = run.steps, done = s >= run.nDown, st = s > 0 ? steps[s - 1] : null;
    const piv = done ? run.pivots.slice() : run.pivots.filter(([, c]) => s >= steps.slice(0, run.nDown).filter(t => t.pc <= c).length);
    const K = piv.length, lastC = K ? piv[K - 1][1] : -1;
    let act = null, row = null, src = null;
    if (st) {
      const pr = run.pivots.find(q => q[1] === st.pc);
      if (pr) act = [pr[0], st.pc];
      row = st.i;
      src = st.op === 'scale' ? null : st.j;
    }
    const pcs = run.pivots.map(q => q[1]);
    return {
      piv, act, row, src, done, st,
      stair: (i, j) => (i < K ? j < piv[i][1] : (done ? true : j <= lastC)),
      free: done ? [...Array(nCoef).keys()].filter(j => !pcs.includes(j)) : null,
    };
  }
  /** 从 RREF 读解：{ type: 'none'|'unique'|'inf', xp, V, free, rank } */
  function solSet(R, piv, n) {
    const rankAb = piv.length, coefPiv = piv.filter(q => q[1] < n);
    if (coefPiv.length < rankAb) return { type: 'none', rank: coefPiv.length, rankAb };
    const pcs = coefPiv.map(q => q[1]);
    const free = [...Array(n).keys()].filter(j => !pcs.includes(j));
    const xp = Array(n).fill(0);
    coefPiv.forEach(([r, c]) => { xp[c] = tidy(R[r][n]); });
    const V = free.map(f => {
      const v = Array(n).fill(0);
      v[f] = 1;
      coefPiv.forEach(([r, c]) => { v[c] = tidy(-R[r][f]); });
      return v;
    });
    return { type: free.length ? 'inf' : 'unique', xp, V, free, rank: coefPiv.length, rankAb };
  }
  /** 参数形式的 TeX */
  function paramTex(S) {
    if (S.type === 'none') return '\\text{出现 }[\\,0\\ \\ 0\\ \\ 0\\mid 1\\,]\\text{：}0=1\\text{，无解}';
    let s = '\\cx{\\vec x}=' + LA.texVec(S.xp, null);
    S.V.forEach((v, k) => { s += '+\\cx{t' + (S.V.length > 1 ? '_' + (k + 1) : '') + '}' + LA.texVec(v, null); });
    return s;
  }
  /** 一步的文字说明（第几行加上第几行的几倍……） */
  function stepWords(st) {
    if (!st) return '';
    const R = i => '第 ' + (i + 1) + ' 行';
    if (st.op === 'swap') return '交换' + R(st.i) + '和' + R(st.j);
    if (st.op === 'scale') return R(st.i) + '乘 $' + tn(st.f) + '$';
    return R(st.i) + (st.f < 0 ? '减去' : '加上') + R(st.j) + (Math.abs(Math.abs(st.f) - 1) < 1e-12 ? '' : '的 $' + tn(Math.abs(st.f)) + '$ 倍');
  }

  /**
   * 增广矩阵的网格（HTML，画在深色图框里）：列头 x、y、z…，竖线右边是 b；
   * 主元画金圈，楼梯下方的 0 变暗，被改的行发金光。o: { m, n, vars（列头 TeX）, editable, onEdit(i, j, v) }
   */
  function augGrid(o) {
    const { m, n } = o, N = n + 1;
    const g = el('div', { class: 'z6-grid' });
    g.style.gridTemplateColumns = 'auto 7px repeat(' + n + ', auto) 9px auto 7px';
    const put = (e, r, c, span) => { e.style.gridRow = span ? r + ' / span ' + span : String(r); e.style.gridColumn = String(c); g.appendChild(e); return e; };
    const gc = j => (j < n ? 3 + j : n + 4);
    const heads = [];
    for (let j = 0; j < N; j++) {
      const v = j < n ? (o.vars[j] || 'x_' + (j + 1)) : 'b';
      const h = el('div', { class: 'gh' }, el('span', { html: U.tex(v, false) }), el('small', { text: '' }));
      h.style.setProperty('--c', j < n ? colVar(j) : 'var(--violet)');
      heads.push(put(h, 1, gc(j)));
    }
    put(el('div', { class: 'gbr l' }), 2, 2, m);
    put(el('div', { class: 'gbr r' }), 2, n + 5, m);
    put(el('div', { class: 'gsep' }), 2, n + 3, m);
    const cells = [];
    for (let i = 0; i < m; i++) {
      put(el('div', { class: 'rl', html: CIRC[i] || String(i + 1) }), i + 2, 1).style.color = 'var(--' + (PCOL[i] || 'ink-2') + ')';
      cells.push([]);
      for (let j = 0; j < N; j++) {
        const w = el('div', { class: 'z6-c' });
        w.style.setProperty('--c', j < n ? colVar(j) : 'var(--violet)');
        let v;
        if (o.editable) {
          v = el('input', { type: 'text', class: 'z6-v', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', 'aria-label': '第 ' + (i + 1) + ' 行第 ' + (j + 1) + ' 列' });
          v.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') v.blur(); });
          v.addEventListener('change', () => {
            const x = U.parseNum(String(v.value).replace(/−/g, '-'));
            if (isNaN(x) || !isFinite(x) || Math.abs(x) > 999) { v.value = v.dataset.t || '0'; return; }
            o.onEdit && o.onEdit(i, j, x);
          });
        } else v = el('span', { class: 'z6-v' });
        w.appendChild(v);
        cells[i].push(put(w, i + 2, gc(j)));
      }
    }
    function set(M, st = {}) {
      const has = (L, i, j) => !!(L && L.some(q => q[0] === i && q[1] === j));
      for (let i = 0; i < m; i++) for (let j = 0; j < N; j++) {
        const w = cells[i][j], v = tidy(M[i][j]), t = LA.frac(v), inp = w.firstChild;
        if (o.editable) { inp.dataset.t = t; if (document.activeElement !== inp) inp.value = t; } else inp.textContent = t;
        w.classList.toggle('sm', t.length > 4);
        w.classList.toggle('piv', has(st.piv, i, j));
        w.classList.toggle('act', !!(st.act && st.act[0] === i && st.act[1] === j));
        w.classList.toggle('row', st.row === i);
        w.classList.toggle('src', st.src === i && st.row !== i);
        w.classList.toggle('stair', !!(st.stair && st.stair(i, j)));
      }
      heads.forEach((h, j) => {
        const fr0 = st.free && st.free.includes(j), pc = st.piv && st.piv.some(q => q[1] === j);
        h.lastChild.textContent = fr0 ? '自由' : (st.done && pc ? (j < n ? '主元列' : '矛盾') : '');
        h.classList.toggle('free', !!fr0);
        h.classList.toggle('bad', !!(st.done && pc && j === n));
      });
    }
    return { el: g, set };
  }

  /* ---------- LU：记录每一步（乘数飞进 L） ---------- */
  /** mode: 'none'（只在主元为 0 时换行）| 'partial'（部分选主元）。返回 { steps, swapped, A } */
  function luRun(A, mode) {
    const n = A.length, Uw = copyM(A);
    const Lw = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : j > i ? 0 : null)));
    const P = [...Array(n).keys()];
    let swapped = false;
    const steps = [{ type: 'start', U: tidyM(Uw), L: copyM(Lw), P: P.slice() }];
    for (let k = 0; k < n - 1; k++) {
      let p = k;
      if (mode === 'partial') { for (let i = k + 1; i < n; i++) if (Math.abs(Uw[i][k]) > Math.abs(Uw[p][k]) + EPS) p = i; }
      else if (Math.abs(Uw[k][k]) < EPS) { for (let i = k + 1; i < n; i++) if (Math.abs(Uw[i][k]) > EPS) { p = i; break; } }
      if (Math.abs(Uw[p][k]) < EPS) { for (let i = k + 1; i < n; i++) Lw[i][k] = 0; continue; }
      if (p !== k) {
        [Uw[k], Uw[p]] = [Uw[p], Uw[k]];
        for (let j = 0; j < k; j++) [Lw[k][j], Lw[p][j]] = [Lw[p][j], Lw[k][j]];
        [P[k], P[p]] = [P[p], P[k]];
        swapped = true;
        steps.push({ type: 'swap', k, p, U: tidyM(Uw), L: copyM(Lw), P: P.slice() });
      }
      for (let i = k + 1; i < n; i++) {
        const before = tidyM(Uw), l = Uw[i][k] / Uw[k][k];
        for (let j = k; j < n; j++) Uw[i][j] -= l * Uw[k][j];
        Uw[i][k] = 0;
        Lw[i][k] = tidy(l);
        steps.push({ type: 'mult', i, k, l: tidy(l), num: before[i][k], den: before[k][k], Ub: before, U: tidyM(Uw), L: copyM(Lw), P: P.slice() });
      }
    }
    return { steps, swapped, A };
  }
  /** 一个矩阵在画布上的格子：左上角 (x, y)，n×n，格宽 cw、行高 rh */
  function matGeom(x, y, n, cw, rh) { return { x, y, n, cw, rh, w: n * cw + 16, cx: j => x + 8 + cw * (j + 0.5), cy: i => y + rh * (i + 0.5) }; }
  function bracketPx(p, g, col) {
    p.px(c => {
      c.strokeStyle = col; c.lineWidth = 1.4; c.globalAlpha = 0.8 * p.ga;
      const xa = g.x, xb = g.x + g.w, ya = g.y - 2, yb = g.y + g.n * g.rh + 2;
      c.beginPath();
      c.moveTo(xa + 7, ya); c.lineTo(xa, ya); c.lineTo(xa, yb); c.lineTo(xa + 7, yb);
      c.moveTo(xb - 7, ya); c.lineTo(xb, ya); c.lineTo(xb, yb); c.lineTo(xb - 7, yb);
      c.stroke();
    });
  }
  function ringPx(p, x, y, r, col, o = {}) {
    p.px(c => {
      c.globalAlpha = (o.alpha != null ? o.alpha : 1) * p.ga; c.strokeStyle = col; c.lineWidth = o.width || 1.6;
      if (o.dash) c.setLineDash(o.dash);
      if (o.glow) { c.shadowColor = col; c.shadowBlur = 10; }
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
    });
  }
  /** 画 LU 的第 s 步；e ∈ [0, 1] 是这一步动画的进度 */
  function drawLU(p, R, s, e) {
    const c = C(), st = R.steps[s], n = st.U.length, ee = ease(U.clamp(e, 0, 1)), anim = e < 1 && s > 0;
    const names = R.swapped ? ['P', 'L', 'U'] : ['L', 'U'];
    const narrow = p.W < 460, gap = narrow ? 12 : 30;
    const cw = Math.min(64, (p.W - 20 - gap * (names.length - 1) - 16 * names.length) / (n * names.length));
    const rh = Math.min(50, (p.H - 84) / n);
    const mw = n * cw + 16, total = names.length * mw + gap * (names.length - 1);
    const y0 = 44 + Math.max(0, (p.H - 84 - n * rh) / 2);
    const G = {};
    names.forEach((nm, k) => { G[nm] = matGeom((p.W - total) / 2 + k * (mw + gap), y0, n, cw, rh); });
    const fs = Math.max(10.5, Math.min(17, cw * 0.33));
    p.labelPx(R.swapped ? 'P A = L U' : 'A = L U', p.W / 2, 18, { align: 'center', size: 16, math: true, color: c.ink2 });
    const subs = { P: '换行的记录', L: '消元的乘数', U: '消元的结果' };
    names.forEach(nm => {
      const g = G[nm];
      bracketPx(p, g, c.ink2);
      p.labelPx(nm, g.x + g.w / 2, g.y + n * rh + 18, { align: 'center', size: 17, math: true, color: nm === 'L' ? c.gold : c.ink });
      if (!narrow) p.labelPx(subs[nm], g.x + g.w / 2, g.y + n * rh + 38, { align: 'center', size: 11, color: c.muted });
    });
    // 换行动画：第 k、p 两行上下交换位置
    const swapY = (g, i) => {
      if (!(anim && st.type === 'swap')) return g.cy(i);
      if (i === st.k) return g.cy(st.p) + (g.cy(st.k) - g.cy(st.p)) * ee;
      if (i === st.p) return g.cy(st.k) + (g.cy(st.p) - g.cy(st.k)) * ee;
      return g.cy(i);
    };
    const num = (t, x, y, col, al, o = {}) => p.labelPx(t, x, y, Object.assign({ align: 'center', size: fs, color: col, alpha: al, mono: true, weight: '600' }, o));
    // P
    if (G.P) {
      const g = G.P;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const one = st.P[i] === j;
        num(one ? '1' : '0', g.cx(j), swapY(g, i), one ? c.ink : c.muted, one ? 1 : 0.45);
      }
    }
    // L
    const gL = G.L, Lsh = anim && st.type === 'mult' ? R.steps[s - 1].L : st.L;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = Lsh[i][j], y = j < i ? swapY(gL, i) : gL.cy(i);
      if (v == null) num('·', gL.cx(j), y, c.muted, 0.7);
      else if (j < i) num(LA.frac(v), gL.cx(j), y, c.gold, 1);
      else num(String(v), gL.cx(j), y, v ? c.ink2 : c.muted, v ? 0.9 : 0.4);
    }
    // U
    const gU = G.U, e2 = U.clamp((ee - 0.3) / 0.55, 0, 1);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const col = j < 3 ? c[COLC[j]] : c.ink2, y = swapY(gU, i);
      const show = (v, al) => num(LA.frac(v), gU.cx(j), y, Math.abs(v) < EPS && j < i ? c.muted : col, (Math.abs(v) < EPS && j < i ? 0.45 : 1) * al);
      if (anim && st.type === 'mult' && i === st.i) { if (e2 < 1) show(st.Ub[i][j], 1 - e2); if (e2 > 0) show(st.U[i][j], e2); }
      else show(st.U[i][j], 1);
    }
    const R0 = Math.min(cw, rh) * 0.42;
    if (st.type === 'mult' || st.type === 'swap') ringPx(p, gU.cx(st.k), gU.cy(st.k), R0, c.ink, { dash: [3, 3], alpha: 0.75 });
    if (st.type === 'mult') {
      const from = [gU.cx(st.k), gU.cy(st.i)], to = [gL.cx(st.k), gL.cy(st.i)];
      if (anim) {
        const ctl = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - Math.max(40, rh * 1.1)];
        const B = t => [(1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * ctl[0] + t * t * to[0], (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * ctl[1] + t * t * to[1]];
        p.px(g => {
          g.strokeStyle = c.gold; g.globalAlpha = 0.45 * p.ga; g.lineWidth = 1.2; g.setLineDash([3, 4]);
          g.beginPath(); for (let k = 0; k <= 24; k++) { const q = B(ee * k / 24); if (k) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } g.stroke();
        });
        ringPx(p, from[0], from[1], R0, c.gold, { alpha: 1 - ee, glow: true });
        const q = B(ee);
        num(LA.frac(st.l), q[0], q[1], c.gold, 1, { size: fs + 2, bg: true, weight: '700' });
      } else ringPx(p, to[0], to[1], R0, c.gold, { glow: true });
    }
  }

  Book.chapter({
    id: 'elim',
    title: '消去',
    subtitle: '方程组与高斯消元',
    blurb: '两千年前的算筹和今天的超级计算机，用的是同一个办法。',
    question: '三个未知数、三个方程，一个也不能直接看出来。**有没有一套一定能把它解出来的固定步骤？**',
    outro: '消元只用三种行变换，一步步把方程组化成三角形，再从下往上回代。四个未知数也一样。',
    scenes: [
      /* ================= 1 叙事：算筹上的方程 ================= */
      {
        id: 'jiuzhang', kind: 'story', title: '算筹上的方程',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['大约两千年前（公元 1 世纪前后），中国人编成了一部数学书——《九章算术》。它的第八章叫"方程"，第一题用今天的话说是这样的：']);
          W.callout(text, { kind: 'note', title: '方程章 · 第一题（白话）', text: '上等禾 3 捆、中等禾 2 捆、下等禾 1 捆，共打出谷子 39 斗；上等 2 捆、中等 3 捆、下等 1 捆，共 34 斗；上等 1 捆、中等 2 捆、下等 3 捆，共 26 斗。问：每种禾一捆各打多少斗？' });
          U.paras(text, [
            '设上、中、下禾一捆各打 $\\cx{x},\\cx{y},\\cx{z}$ 斗，这就是三个未知数、三个方程：',
            '$$\\begin{cases}\\ci{3}\\cx{x}+\\cj{2}\\cx{y}+\\ck{1}\\cx{z}=\\cb{39}\\\\ \\ci{2}\\cx{x}+\\cj{3}\\cx{y}+\\ck{1}\\cx{z}=\\cb{34}\\\\ \\ci{1}\\cx{x}+\\cj{2}\\cx{y}+\\ck{3}\\cx{z}=\\cb{26}\\end{cases}$$',
            '古人没有字母，也没有等号。他们把每个方程的系数用算筹**竖着**摆成一行，三行并排，第一个方程放在最右边。刘徽这样解释名字的由来："并列为行，故谓之方程。"',
            '解法叫"方程术"，关键一句是"以右行上禾遍乘中行而以直除"：拿右行的上禾数去乘中行的每一个数（遍乘），再从中行里一次次减去右行（直除），直到中行的上禾变成 0。',
            '点右图的"下一步"，把这套算筹亲手摆一遍。',
            '先消去上禾，再消去中禾，最后只剩下禾一项，一除就得出答案，再一层层往回代——这就是今天所说的**消元**。欧洲后来把它叫作"高斯消元"，而《九章算术》比高斯早了一千七百年左右。',
            '263 年，刘徽为《九章算术》作注，讲清了每一步为什么对。方程章里还第一次用到负数："正算赤，负算黑"——红筹记正数，黑筹记负数。',
            '手机定位要解的方程组，也是这样一张数表，只不过是 4 行 4 列，数字还带着小数。这一章就来看：这套"一行一行消去"的办法为什么总是对的，又为什么那么快。',
          ]);

          const STEPS = rodSteps(), N = STEPS.length - 1;
          let k = 0, auto = null;
          const F = W.figure(fig, { title: '算筹摆成的方程', legend: [['green', '上禾'], ['accent', '中禾'], ['blue', '下禾'], ['violet', '实（斗）']] });
          const p = new Plot(F.body, { height: 340, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1, draw(p) { drawRods(p, STEPS[k]); } });
          const nextB = W.btn('下一步', () => { stopAuto(); go(k + 1); }, { kind: 'primary', small: true, icon: 'step' });
          const play = W.playBtn(on => {
            if (!on) { stopAuto(); return; }
            if (k >= N) go(0);
            auto = U.interval(() => { if (k >= N) { stopAuto(); return; } go(k + 1); }, 1500);
          }, { small: true, label: '自动' });
          const again = W.btn('重来', () => { stopAuto(); go(0); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(nextB, play, again);
          const ro = W.readouts(fig);
          const rk = W.readout('步骤', { parent: ro });
          const rx = W.readout('上禾一捆', { parent: ro, color: 'gold' });
          const ry = W.readout('中禾一捆', { parent: ro, color: 'gold' });
          const rz = W.readout('下禾一捆', { parent: ro, color: 'gold' });
          let told = false;
          function stopAuto() { if (auto) { clearInterval(auto); auto = null; } play.playing = false; }
          function go(i) {
            k = U.clamp(i, 0, N);
            const st = STEPS[k];
            F.setCaption(st.say);
            rk.set(k + ' / ' + N);
            rx.set(st.ans.x != null ? mixed(st.ans.x) + ' 斗' : '?');
            ry.set(st.ans.y != null ? mixed(st.ans.y) + ' 斗' : '?');
            rz.set(st.ans.z != null ? mixed(st.ans.z) + ' 斗' : '?');
            nextB.disabled = k >= N;
            p.request();
            if (k >= N && !told) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '和书上的答数一样', text: '书上写的答数是：上禾一捆"九斗四分斗之一"，中禾 $4\\tfrac14$ 斗，下禾 $2\\tfrac34$ 斗。整个过程只用了乘法和减法，最后才做三次除法——算筹上的数一直是整数。' }));
            }
          }
          go(0);
        },
      },

      /* ================= 2 讲解：行的图像 ================= */
      {
        id: 'rows', kind: 'lesson', title: '行的图像',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S2 = L.split(body);
          W.why(text, { text: '解方程组，就是找**同时**满足每一个方程的数。每个方程单独看都有无穷多组解，它们的**公共部分**在哪里？画出来看。' });
          U.paras(text, [
            '方程 $2\\cx{x}-\\cx{y}=\\cb{1}$ 有无穷多组解：$(0,-1)$、$(1,1)$、$(2,3)$……把它们画在坐标纸上，正好排成一条直线。',
            '两个方程就是两条直线，方程组的解就是它们的**交点**。拖动第一张图里直线 ② 上的两个点，三种情形都能碰到：',
          ]);
          L.ul(text, ['交于一点——唯一解；', '平行——无解；', '重合——无穷多解。']);
          U.paras(S2.text, [
            '三个未知数时，$a\\cx{x}+b\\cx{y}+c\\cx{z}=d$ 的解铺成三维空间里的一个**平面**。三个方程是三个平面，方程组的解是三个平面的公共点。',
            '三个平面的摆法更多：交于一点；交于同一条线（无穷多解）；还可能两两相交、却没有公共点——像三棱柱的三个侧面（无解）。第二张图可以拖动旋转，换着角度看。',
            '这叫方程组的"**行的图像**"：每一行（每个方程）是一个图形。这一章里，方程 ①②③ 分别用绿、朱、蓝，和 $x$、$y$、$z$ 轴同色——等会儿就会看到为什么。',
          ]);
          W.callout(S2.text, { kind: 'think', title: '看得见，读不准', text: '图能告诉我们有没有解、有几个解，却很难精确读出解是多少；三个平面的交点，换个角度就藏到别的平面后面去了。四个未知数，干脆画不出来。我们需要一套**能算**的办法。' });

          /* ---- 图一：两条直线 ---- */
          let q1 = [1, 4], q2 = [4, 1];
          const F1 = W.figure(fig, { title: '两个方程，两条直线', legend: [['green', '①'], ['accent', '②'], ['gold', '交点']] });
          const strip = mat();
          const l2 = () => { const a = q2[1] - q1[1], b = q1[0] - q2[0]; return [a, b, a * q1[0] + b * q1[1]]; };
          const p1 = new Plot(F1.body, {
            xmin: -1.5, xmax: 6.5, ymin: -1.5, ymax: 6.5, equal: true, height: 360,
            draw(p) {
              const c = C(), [a, b, cc] = l2(), D = 2 * b + a;
              line2(p, 2, -1, 1, { color: c.green, width: 2.4 });
              line2(p, a, b, cc, { color: c.accent, width: 2.4 });
              p.label('①', 3.4, 5.8, { size: 14, color: c.green, bg: true, align: 'center' });
              if (Math.abs(D) > 1e-9) {
                const x = (b + cc) / D, y = (2 * cc - a) / D;
                if (x > p.v.xmin && x < p.v.xmax && y > p.v.ymin && y < p.v.ymax) p.dot(x, y, { color: c.gold, r: 6 });
              } else if (Math.abs(cc + b) < 1e-9) {
                line2(p, 2, -1, 1, { color: c.gold, width: 5, alpha: 0.45 });
              }
            },
          });
          [0, 1].forEach(h => p1.handle({
            get: () => (h ? q2 : q1),
            set: (x, y) => {
              const q = [U.clamp(Math.round(x * 2) / 2, -1, 6), U.clamp(Math.round(y * 2) / 2, -1, 6)];
              const o = h ? q1 : q2;
              if (q[0] === o[0] && q[1] === o[1]) return;
              if (h) q2 = q; else q1 = q;
              seg1.value = null; upd1();
            },
            color: 'accent',
          }));
          const PRE = { one: [[1, 4], [4, 1]], par: [[0, 2], [2, 6]], same: [[1, 1], [3, 5]] };
          const seg1 = W.seg([{ label: '交于一点', value: 'one' }, { label: '平行', value: 'par' }, { label: '重合', value: 'same' }], { value: 'one', onChange: v => { q1 = PRE[v][0].slice(); q2 = PRE[v][1].slice(); upd1(); } });
          F1.controls.append(seg1);
          F1.body.appendChild(strip);
          const ro1 = W.readouts(fig);
          const rN = W.readout('解', { parent: ro1, color: 'gold' });
          function nice(r) {          // 把系数化成小整数
            let s = r.map(v => Math.round(v * 4));
            const g = s.reduce((a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }, 0) || 1;
            s = s.map(v => v / g);
            if (s[0] < 0 || (s[0] === 0 && s[1] < 0)) s = s.map(v => -v);
            return s;
          }
          function upd1() {
            const [a, b, cc] = l2(), D = 2 * b + a;
            strip.innerHTML = U.tex(lab(0) + '\\;\\; 2\\cx{x}-\\cx{y}=\\cb{1}\\qquad ' + lab(1) + '\\;\\;' + eqTex(nice([a, b, cc])), false);
            if (Math.abs(D) > 1e-9) rN.set('唯一：(' + fr((b + cc) / D) + ', ' + fr((2 * cc - a) / D) + ')');
            else rN.set(Math.abs(cc + b) < 1e-9 ? '无穷多（重合）' : '无解（平行）');
            p1.request();
          }
          upd1();

          /* ---- 图二：三个平面 ---- */
          const CASES = {
            point: { R: [[2, 1, 1, 4], [1, -1, 2, 2], [1, 1, -1, 1]], v: [-0.8, 0.36], say: '交于一点 $(1,1,1)$：唯一解。' },
            line: { R: [[2, 1, 1, 4], [1, -1, 2, 2], [1, 2, -1, 2]], v: [-1.1, 0.3], say: '三个平面绕着同一条线：无穷多解。（③ 正好是 ① 减 ②。）' },
            none: { R: [[2, 1, 1, 4], [1, -1, 2, 2], [1, 2, -1, 4]], v: [-0.74, -0.56], say: '两两相交，三条交线互相平行，却没有公共点：无解。现在是顺着交线的方向看过去，像一个三棱柱的截面。' },
          };
          let cs = 'point';
          const view = { yaw: -0.8, pitch: 0.36 };
          const F2 = W.figure(S2.fig, { title: '三个方程，三个平面', legend: [['green', '①'], ['accent', '②'], ['blue', '③'], ['gold', '公共点']] });
          const p2 = new Plot(F2.body, {
            height: 400, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), R = CASES[cs].R, ctr = [1, 1, 1];
              const cam = planes3(p, R, { view, center: ctr, fit: 2.5, s: 1.75 });
              if (cs === 'point') LA.dot3(p, cam, 1, 1, 1, { color: c.gold, r: 6 });
              if (cs === 'line') {
                const d = LA.scale([1, -1, -1], 1.75 / Math.sqrt(3));
                LA.line3(p, cam, [LA.sub(ctr, d), LA.add(ctr, d)], { color: c.gold, width: 4, alpha: 0.9 });
              }
              p.labelPx('拖动旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
            },
          });
          LA.orbit(p2, view, { minPitch: -0.8 });
          const seg2 = W.seg([{ label: '交于一点', value: 'point' }, { label: '交于一线', value: 'line' }, { label: '没有公共点', value: 'none' }], { value: cs, onChange: v => { cs = v; view.yaw = CASES[cs].v[0]; view.pitch = CASES[cs].v[1]; F2.setCaption(CASES[cs].say); p2.request(); } });
          F2.controls.append(seg2);
          F2.setCaption(CASES[cs].say);
        },
      },

      /* ================= 3 讲解：列的图像 ================= */
      {
        id: 'columns', kind: 'lesson', title: '列的图像',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '行的图像到了四个未知数就画不出来了。换一个读法：把方程组**竖着读**。' });
          U.paras(text, [
            '方程组 $\\begin{cases}2x-y=1\\\\x+y=5\\end{cases}$ 竖着读：$x$ 的系数排成一列 $(2,1)$，$y$ 的系数排成一列 $(-1,1)$，右边也是一列 $(1,5)$。',
          ]);
          W.keybox(text, {
            title: '列的图像', tex: '\\cx{x}\\ci{\\begin{bmatrix}2\\\\1\\end{bmatrix}}+\\cx{y}\\cj{\\begin{bmatrix}-1\\\\1\\end{bmatrix}}=\\cb{\\begin{bmatrix}1\\\\5\\end{bmatrix}}',
            note: '问题变成第二章的问题：**几份第一列、加几份第二列，正好凑出右边这一列？**',
          });
          U.paras(text, [
            '拖动右边的两个滑块：{i|绿色}箭头是 $x$ 份第一列，{j|朱色}箭头是 $y$ 份第二列，首尾相接。让终点落到{b|紫色}的目标上。',
            '淡蓝的斜格子是两列铺出的网格（第三章）：目标恰好落在格点上，数一数就知道要几份。',
            '这也是第三章的看法：矩阵 $A$ 把 $\\cx{\\vec x}$ 送到 $A\\vec x$，解方程组就是找**被送到 $\\cb{\\vec b}$ 的那个 $\\cx{\\vec x}$**。',
          ]);
          W.callout(text, {
            kind: 'key', title: '同一个方程组，三种看法',
            text: '**行**：每个方程是一条直线（三个未知数时是一个平面），解是它们的公共点。\n\n**列**：$x\\ci{\\vec a_1}+y\\cj{\\vec a_2}=\\cb{\\vec b}$，用几列凑出右边那一列。\n\n**矩阵**：$A\\cx{\\vec x}=\\cb{\\vec b}$，找被 $A$ 送到 $\\vec b$ 的那个 $\\vec x$。',
          });
          U.paras(text, ['禾题也可以竖着读：$\\cx{x}\\ci{(3,2,1)}+\\cx{y}\\cj{(2,3,1)}+\\cx{z}\\ck{(1,1,3)}=\\cb{(39,34,26)}$。算筹阵里"上禾"那一横排 3、2、1，正是第一列。']);

          const A2 = [[2, -1], [1, 1]], B = [1, 5];
          let xs = 1, ys = 1, hit = false;
          const F = W.figure(fig, { title: '用两列凑出右边', legend: [['green', '$x\\vec a_1$'], ['accent', '$y\\vec a_2$'], ['violet', '$\\vec b$']] });
          const p = new Plot(F.body, {
            xmin: -3, xmax: 6, ymin: -1.2, ymax: 6.4, equal: true, height: 330, grid: false,
            draw(p) {
              const c = C();
              LA.grid(p, A2, { color: c.blue, alpha: 0.2, range: 9, axes: false });
              p.circle(B[0], B[1], 0.24, { color: c.violet, width: 2 });
              p.dot(B[0], B[1], { color: c.violet, r: 3.5 });
              p.label('目标 b', B[0], B[1], { dx: 12, dy: -12, size: 13, color: c.violet, bg: true });
              const u = [2 * xs, xs], v = [-ys, ys], e = [u[0] + v[0], u[1] + v[1]];
              p.vec(0, 0, e[0], e[1], { color: c.violet, width: 1.6, alpha: 0.75, dash: [5, 4] });
              p.vec(0, 0, u[0], u[1], { color: c.green, width: 3 });
              p.vec(u[0], u[1], v[0], v[1], { color: c.accent, width: 3 });
              p.dot(e[0], e[1], { color: hit ? c.gold : c.violet, r: hit ? 6 : 4.5 });
            },
          });
          const sx = W.slider({ label: '$x$', min: -2, max: 4, step: 0.1, value: xs, color: 'gold', onInput: v => { xs = v; upd(); } });
          const sy = W.slider({ label: '$y$', min: -2, max: 4, step: 0.1, value: ys, color: 'gold', onInput: v => { ys = v; upd(); } });
          F.controls.append(sx, sy);
          const strip = mat();
          F.body.appendChild(strip);
          const ro = W.readouts(fig);
          const rA = W.readout('$x\\vec a_1+y\\vec a_2$', { parent: ro, color: 'violet' });
          const rd = W.readout('离目标', { parent: ro });
          function upd() {
            const e = LA.mv(A2, [xs, ys]);
            const f = v => U.fmt(v, 1);
            strip.innerHTML = U.tex('\\begin{bmatrix}\\ci{2}&\\cj{-1}\\\\\\ci{1}&\\cj{1}\\end{bmatrix}\\cx{\\begin{bmatrix}' + f(xs) + '\\\\' + f(ys) + '\\end{bmatrix}}=\\begin{bmatrix}' + f(e[0]) + '\\\\' + f(e[1]) + '\\end{bmatrix}\\;' + (hit ? '=' : '\\overset{?}{=}') + '\\;\\cb{\\begin{bmatrix}1\\\\5\\end{bmatrix}}', false);
            rA.set('(' + f(e[0]) + ', ' + f(e[1]) + ')');
            const d = Math.hypot(e[0] - B[0], e[1] - B[1]);
            rd.set(U.fmt(d, 2));
            if (!hit && d < 0.05) {
              hit = true;
              ctx.award('a6-views');
              more(ctx, text, W.callout(null, { kind: 'good', title: '凑出来了', text: '$\\cx{x}=2,\\ \\cx{y}=3$：2 份第一列加 3 份第二列。它和第一张图里两条直线的交点 $(2,3)$ 是同一个答案——行和列，只是同一件事的两种读法。' }));
              upd();
              return;
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：三种行变换 ================= */
      {
        id: 'ops', kind: 'lesson', title: '三种行变换',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S2 = L.split(body);
          W.why(text, { text: '画图读不准，凑列要靠试。**有没有一套一定能把方程组解出来的固定步骤？**有：一步步把它改写得更简单，而每一步都**不改变解**。' });
          W.keybox(text, {
            title: '三种行变换', tex: '\\begin{aligned}&R_i\\leftrightarrow R_j&&\\text{交换两个方程}\\\\&R_i\\to k\\,R_i\\ (k\\ne0)&&\\text{两边同乘一个非零数}\\\\&R_i\\to R_i+k\\,R_j&&\\text{加上另一个方程的倍数}\\end{aligned}',
            note: '为什么解不变：满足旧方程组的数，一定满足新方程组；而每一步都能倒回去（换回来、除回去、减回去），所以满足新的也一定满足旧的。乘 0 不行——它倒不回去。',
          });
          U.paras(text, [
            '第一张图：把直线 ② 换成"② 加上 ① 的 $k$ 倍"。拖动 $k$，直线绕着交点转——**交点纹丝不动**。',
            '诀窍就在这里：挑一个 $k$，让 ② 里的 $x$ 或 $y$ 消失。$k=-\\tfrac12$ 时 $x$ 没了，直线变成水平的 $y=3$；$k=1$ 时 $y$ 没了，变成竖直的 $x=2$。',
            '切到"$k\\cdot$②"：直线根本不动，只是方程的数字变了。再把 $k$ 拖到 0——方程变成 $0=0$，信息丢了，所以不许乘 0。',
          ]);
          U.paras(S2.text, [
            '第二张图：用同样的办法解禾题。先用 ① 消去 ②、③ 里的 $x$，再用 ② 消去 ③ 里的 $y$——方程组变成了**三角形**：',
            '$$\\begin{cases}3x+2y+z=39\\\\ \\tfrac53y+\\tfrac13z=8\\\\ \\tfrac{12}5z=\\tfrac{33}5\\end{cases}$$',
            '最后一行只剩 $z$，一除就出来；代回第二行求 $y$，再代回第一行求 $x$。这一步叫**回代**。',
          ]);
          W.callout(S2.text, { kind: 'note', title: '和算筹对照', text: '"遍乘直除"用的也是第三种变换，只是先把整行乘一个数、再连减几次——这样算筹上始终是整数，不必摆分数。' });

          /* ---- 图一：交点不动 ---- */
          let mode = 'add', k = 0;
          const row2 = () => (mode === 'add' ? [1 + 2 * k, 1 - k, 5 + k] : [k, k, 5 * k]);
          const F1 = W.figure(fig, { title: '改写一个方程，交点不动', legend: [['green', '①'], ['accent', '②（改写后）'], ['gold', '交点']] });
          const p1 = new Plot(F1.body, {
            xmin: -1.5, xmax: 6.5, ymin: -1.5, ymax: 6.5, equal: true, height: 360,
            draw(p) {
              const c = C(), r = row2();
              line2(p, 1, 1, 5, { color: Theme.a('accent', 0.4), width: 1.2, dash: [5, 5] });
              line2(p, 2, -1, 1, { color: c.green, width: 2.4 });
              if (Math.abs(r[0]) + Math.abs(r[1]) > 1e-9) line2(p, r[0], r[1], r[2], { color: c.accent, width: 2.6 });
              else p.labelPx('0 = 0：方程 ② 没了！', p.W / 2, 20, { align: 'center', size: 13, color: c.accent, bg: true });
              p.dot(2, 3, { color: c.gold, r: 6 });
              p.label('(2, 3)', 2, 3, { dx: 10, dy: 12, size: 12.5, color: c.gold, bg: true, mono: true });
            },
          });
          const sk = W.slider({
            label: '$k$', min: -2, max: 2, step: 0.05, value: 0, color: 'gold', fmt: v => fr(v),
            onInput: v => { for (const m of [-0.5, 0, 1]) if (Math.abs(v - m) < 0.06) v = m; k = v; sk.value = v; upd1(); },
          });
          const segM = W.seg([{ label: '② + k·①', value: 'add' }, { label: 'k·②', value: 'scale' }], { value: mode, onChange: v => { mode = v; k = v === 'scale' ? 1 : 0; sk.value = k; upd1(); } });
          F1.controls.append(segM, sk);
          const strip1 = mat();
          F1.body.appendChild(strip1);
          const ro1 = W.readouts(fig);
          const rK = W.readout('交点', { parent: ro1, color: 'gold' });
          function upd1() {
            const r = row2();
            const name = mode === 'add' ? lab(1) + (k === 0 ? '' : (k < 0 ? '-' : '+') + (Math.abs(Math.abs(k) - 1) < 1e-9 ? '' : tn(Math.abs(k))) + lab(0)) : (k === 1 ? '' : tn(k) + '\\times') + lab(1);
            const eq = Math.abs(r[0]) + Math.abs(r[1]) > 1e-9 ? eqTex(r) : '0=0';
            strip1.innerHTML = U.tex(lab(0) + '\\;\\; 2\\cx{x}-\\cx{y}=\\cb{1}\\qquad ' + name + ':\\;\\; ' + eq, false);
            rK.set(Math.abs(r[0]) + Math.abs(r[1]) > 1e-9 ? '(2, 3)' : '不再唯一');
            if (mode === 'add' && (k === -0.5 || k === 1)) ctx.award('a6-ops');
            p1.request();
          }
          upd1();

          /* ---- 图二：禾题的消元与回代 ---- */
          const RUN = LA.elim(HE);
          const SOL = RUN.x;          // [37/4, 17/4, 11/4]
          const TOT = RUN.steps.length + 3;
          let si = 0, done = false;
          const F2 = W.figure(S2.fig, { title: '禾题：消元，再回代' });
          const box = mat('big');
          F2.body.appendChild(box);
          const nextB = W.btn('下一步', () => go(si + 1), { kind: 'primary', small: true, icon: 'step' });
          const again = W.btn('重来', () => go(0), { small: true, kind: 'quiet', icon: 'refresh' });
          F2.controls.append(nextB, again);
          const BACK = [
            '最后一行只剩 $z$：$\\tfrac{12}5z=\\tfrac{33}5$，所以 $\\cx{z}=\\tfrac{11}4$。',
            '代回第二行：$\\tfrac53y+\\tfrac13\\cdot\\tfrac{11}4=8$，所以 $\\cx{y}=\\tfrac{17}4$。',
            '代回第一行：$3x+2\\cdot\\tfrac{17}4+\\tfrac{11}4=39$，所以 $\\cx{x}=\\tfrac{37}4$。和算筹算出的一样：$9\\tfrac14$、$4\\tfrac14$、$2\\tfrac34$ 斗。',
          ];
          function go(i) {
            si = U.clamp(i, 0, TOT);
            let M = HE, note = [], say;
            const nF = RUN.steps.length;
            if (si === 0) say = '禾题的增广矩阵：竖线左边是系数，右边是 $\\cb{\\vec b}$。按"下一步"。';
            else if (si <= nF) {
              const st = RUN.steps[si - 1];
              M = st.after; note[st.i] = opTex(st);
              const col = RUN.pivots.find(q => q[0] === st.j)[1];
              say = st.text + '：' + CIRC[st.i] + ' 里的 $' + ['x', 'y', 'z'][col] + '$ 消去了。' + (si === nF ? '**化成三角形了。**' : '');
            } else {
              M = RUN.M;
              const b = si - nF;           // 1..3：依次求出 z、y、x
              for (let r = 0; r < 3; r++) if (r >= 3 - b) note[r] = '\\Rightarrow\\;\\cx{' + ['x', 'y', 'z'][r] + '}=' + tn(SOL[r]);
              say = BACK[b - 1];
            }
            box.innerHTML = U.tex(augTex(M, { labels: true, note, dfrac: true }), true);
            F2.setCaption(say);
            nextB.disabled = si >= TOT;
            if (si >= nF) ctx.award('a6-ops');
            if (si >= TOT) {
              ctx.award('a6-back');
              if (!done) {
                done = true;
                more(ctx, S2.text, W.callout(null, { kind: 'good', title: '一定能走完的步骤', text: '每一列找一个不为 0 的"主元"（不行就和下面的行交换），用它把下面的数一个个消成 0；最后从下往上回代。三个未知数如此，**四个未知数也一样**——手机解它的定位方程，走的就是这几步。' }));
              }
            }
          }
          go(0);
        },
      },

      /* ================= 5 探索：你来消元 ================= */
      {
        id: 'play', kind: 'play', title: '你来消元',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '轮到你了。右图是一个方程组的增广矩阵，目标是把它化成**三角形**：对角线下面的三个数全变成 0。',
            '每一步：选"改第几行"、"用第几行"，拖动倍数 $k$——被改的那一行会实时预览成"改第几行 $+\\,k\\times$ 用第几行"。满意了再按"执行"。',
            '先消第一列（用 ① 消 ②、③ 的第一个数），再消第二列（用 ② 消 ③）。三道题，最少各要 3 步。',
          ]);
          W.callout(text, { kind: 'think', title: '第二题会卡住', text: '如果对角线上的数是 0，就没法用它去消下面的数。这时用第一种行变换：把它和下面的行**交换**。' });
          U.paras(text, ['化成三角形以后，回代交给电脑——下面会直接给出解。']);

          const POOL = [
            [[1, 2, 1, 8], [2, 3, 4, 20], [-1, 1, 2, 7]],
            [[0, 2, 1, 1], [1, 1, 1, 4], [2, 1, 3, 12]],
            [[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]],
          ];
          let round = 0, M = POOL[0].map(r => r.slice()), hist = [], steps = 0, tgt = 1, src = 0, k = 0, solved = false;
          const near0 = v => Math.abs(v) < 1e-9;
          const below = () => [[1, 0], [2, 0], [2, 1]].filter(([i, j]) => !near0(M[i][j])).length;
          const preview = () => (tgt !== src && k !== 0 ? M[tgt].map((v, j) => v + k * M[src][j]) : null);
          const F = W.figure(fig, { title: '', legend: [['gold', '被改的行'], ['ink', '用来消的行']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            height: 230, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), W0 = p.W, H0 = p.H;
              const lm = 44, top = 34;
              const cw = Math.min(92, (W0 - lm - 20) / 4.4), rh = Math.min(56, (H0 - top - 8) / 3);
              const x0 = lm + Math.max(0, (W0 - lm - 20 - cw * 4.4) / 2);
              const cx = j => x0 + cw * (j + 0.5) + (j === 3 ? cw * 0.4 : 0);
              const cy = i => top + rh * (i + 0.5);
              const pv = preview();
              ['x', 'y', 'z', 'b'].forEach((t, j) => p.labelPx(t, cx(j), 16, { align: 'center', size: 15, math: true, color: c[['green', 'accent', 'blue', 'violet'][j]] }));
              p.px(g => {
                g.strokeStyle = c.ink2; g.lineWidth = 1.4; g.globalAlpha = 0.8;
                const xa = x0 - 4, xb = cx(3) + cw * 0.5 + 4, ya = top - 2, yb = top + rh * 3 + 2, sep = x0 + cw * 3 + cw * 0.2;
                g.beginPath();
                g.moveTo(xa + 7, ya); g.lineTo(xa, ya); g.lineTo(xa, yb); g.lineTo(xa + 7, yb);
                g.moveTo(xb - 7, ya); g.lineTo(xb, ya); g.lineTo(xb, yb); g.lineTo(xb - 7, yb);
                g.moveTo(sep, ya + 4); g.lineTo(sep, yb - 4);
                g.stroke();
                // 被改的行、用来消的行
                g.globalAlpha = 1;
                p._rr(x0 - 2, cy(tgt) - rh / 2 + 3, xb - x0, rh - 6, 8);
                g.fillStyle = Theme.a('gold', 0.13); g.fill();
                g.strokeStyle = Theme.a('gold', 0.7); g.lineWidth = 1.2; g.stroke();
                if (src !== tgt) {
                  p._rr(x0 - 2, cy(src) - rh / 2 + 3, xb - x0, rh - 6, 8);
                  g.setLineDash([4, 4]); g.strokeStyle = Theme.a('ink2', 0.6); g.stroke(); g.setLineDash([]);
                }
              });
              for (let i = 0; i < 3; i++) {
                p.labelPx(CIRC[i], 20, cy(i), { align: 'center', size: 15, color: c[PCOL[i]] });
                for (let j = 0; j < 4; j++) {
                  const v = M[i][j], lower = j < 3 && i > j;
                  if (pv && i === tgt) {
                    const w = pv[j], z = lower && near0(w);
                    p.labelPx(fr(v), cx(j), cy(i) - 13, { align: 'center', size: 10.5, color: c.muted, mono: true });
                    p.labelPx(fr(w), cx(j), cy(i) + 6, { align: 'center', size: 17, color: z ? c.green : c.gold, mono: true, weight: '600' });
                  } else {
                    const col = lower ? (near0(v) ? c.green : c.ink) : (j === i && near0(v) ? c.accent : c.ink);
                    p.labelPx(fr(v), cx(j), cy(i), { align: 'center', size: 17, color: col, mono: true, alpha: lower && near0(v) ? 0.75 : 1 });
                  }
                }
              }
            },
          });
          p.pointer({ down: (x, y) => { const py = p.Y(y), top = 34, rh = Math.min(56, (p.H - top - 8) / 3); const i = Math.floor((py - top) / rh); if (i >= 0 && i < 3 && i !== tgt) { if (i === src) src = tgt; tgt = i; segT.value = tgt; segS.value = src; upd(); } } });
          const segT = W.seg([0, 1, 2].map(i => ({ label: '改 ' + CIRC[i], value: i })), { value: tgt, onChange: v => { if (v === src) src = tgt; tgt = v; segS.value = src; upd(); } });
          const segS = W.seg([0, 1, 2].map(i => ({ label: '用 ' + CIRC[i], value: i })), { value: src, onChange: v => { if (v === tgt) { tgt = src; segT.value = tgt; } src = v; upd(); } });
          const sk = W.slider({ label: '倍数 $k$', min: -4, max: 4, step: 0.5, value: 0, color: 'gold', fmt: v => fr(v), onInput: v => { k = v; upd(); } });
          const bAdd = W.btn('执行', () => apply(), { kind: 'primary', small: true, icon: 'check' });
          const bSwap = W.btn('交换这两行', () => swap(), { small: true });
          const bUndo = W.btn('撤销', () => undo(), { small: true, kind: 'quiet', icon: 'undo' });
          const bNext = W.btn('下一题', () => load(round + 1), { small: true, icon: 'right' });
          bNext.style.display = 'none';
          F.controls.append(segT, segS, sk, bAdd, bSwap, bUndo, bNext);
          const ro = W.readouts(fig);
          const rR = W.readout('回合', { parent: ro });
          const rS = W.readout('步数', { parent: ro, color: 'gold' });
          const rB = W.readout('下面还没消成 0 的', { parent: ro, color: 'accent' });
          function commit(N) { hist.push(M.map(r => r.slice())); M = N; steps++; k = 0; sk.value = 0; check(); upd(); }
          function apply() {
            if (solved) return;
            if (tgt === src) { ctx.toast('选两个不同的行'); return; }
            if (k === 0) { ctx.toast('先拖动倍数 k'); return; }
            commit(M.map((r, i) => (i === tgt ? preview() : r.slice())));
          }
          function swap() {
            if (solved) return;
            if (tgt === src) { ctx.toast('选两个不同的行'); return; }
            const N = M.map(r => r.slice());
            [N[tgt], N[src]] = [N[src], N[tgt]];
            commit(N);
          }
          function undo() { if (!hist.length || solved) return; M = hist.pop(); steps--; upd(); }
          function check() {
            if (below() || [0, 1, 2].some(i => near0(M[i][i]))) return;
            solved = true;
            const x = LA.solve(M.map(r => r.slice(0, 3)), M.map(r => r[3]));
            ctx.award('a6-back');
            const last = round >= POOL.length - 1;
            if (!last) bNext.style.display = '';
            [bAdd, bSwap, bUndo].forEach(b => { b.disabled = true; });
            const els = [W.callout(null, { kind: 'good', title: '第 ' + (round + 1) + ' 题：化成三角形了', text: '用了 **' + steps + '** 步' + (steps <= 3 ? '（最少就是 3 步）' : '（最少 3 步）') + '。回代：$\\cx{z}=' + tn(x[2]) + '$，$\\cx{y}=' + tn(x[1]) + '$，$\\cx{x}=' + tn(x[0]) + '$。' }) ];
            if (last) {
              ctx.complete();
              els.push(W.callout(null, { kind: 'key', title: '你刚才做的事', text: '每一步都只是"一行加上另一行的倍数"或"交换两行"。电脑解方程组，做的也正是这些——只不过一秒钟能做上亿次。' }));
            }
            more(ctx, text, els);
          }
          function load(r) {
            round = U.clamp(r, 0, POOL.length - 1);
            M = POOL[round].map(row => row.slice()); hist = []; steps = 0; solved = false; k = 0; sk.value = 0;
            tgt = 1; src = 0; segT.value = tgt; segS.value = src;
            bNext.style.display = 'none';
            [bAdd, bSwap, bUndo].forEach(b => { b.disabled = false; });
            head.innerHTML = U.md('第 ' + (round + 1) + ' / ' + POOL.length + ' 题');
            upd();
          }
          function upd() {
            const pv = preview();
            rR.set((round + 1) + ' / ' + POOL.length);
            rS.set(String(steps));
            rB.set(String(below()));
            const name = lab(tgt) + (k < 0 ? '-' : '+') + (Math.abs(Math.abs(k) - 1) < 1e-9 ? '' : tn(Math.abs(k))) + lab(src);
            F.setCaption(solved ? '对角线下面全是 0：三角形。' : pv ? '预览：$' + name + '$，第 ' + CIRC[tgt] + ' 行变成金色的数。按"执行"确定。' : '选好两行、拖动 $k$；或者"交换这两行"。也可以直接点矩阵的某一行，把它设为"被改的行"。');
            p.request();
          }
          load(0);
        },
      },

      /* ================= 6 讲解：阶梯形与主元 ================= */
      {
        id: 'ref', kind: 'lesson', title: '阶梯形与主元',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const V4 = ['x_1', 'x_2', 'x_3', 'x_4'], C4 = ['\\ci', '\\cj', '\\ck', ''];
          const EX = [[1, 2, 1, 1, 4], [2, 4, 4, 3, 11], [1, 2, 3, 3, 8]];
          const RUN = gj(EX), S = RUN.steps;
          const sys = M => '$$\\begin{cases}' + M.map(r => eqTex(r, { vars: V4 })).join('\\\\') + '\\end{cases}$$';
          const at = (...sts) => { const nt = []; sts.forEach(st => { nt[st.i] = opTex(st); }); return '$$' + augTex(sts[sts.length - 1].after, { labels: true, cols: C4, note: nt }) + '$$'; };
          W.why(text, { text: '前面的方程组都是"三个方程、三个未知数、只有一个解"，消成三角形就完事。可是方程常常比未知数少，或者有的方程是多余的（路网那一幕就是）——这时根本凑不出三角形。**一般的方程组，消到什么样子才算"消完了"？**' });
          U.paras(text, [
            '看一个三个方程、四个未知数的方程组：',
            sys(EX),
            '用 ① 消去下面两行的 $x_1$ 之后，第二列下面恰好全是 0——没有能用的主元。这时不必硬凑，**跳到下一列**接着消。消完的样子像一段楼梯：',
          ]);
          W.keybox(text, {
            title: '定义 · 行阶梯形（REF）',
            tex: '\\begin{bmatrix}\\cx{\\blacksquare}&*&*&*&*\\\\0&0&\\cx{\\blacksquare}&*&*\\\\0&0&0&\\cx{\\blacksquare}&*\\\\0&0&0&0&0\\end{bmatrix}',
            note: '一个矩阵叫**行阶梯形**，如果：(1) 全为 0 的行都在最下面；(2) 每个非零行从左数第一个不为 0 的数——叫这一行的**主元**（图中 $\\cx{\\blacksquare}$）——都在上一行主元的**右边**（不必紧挨着）。于是每个主元下面全是 0。',
          });
          U.paras(text, [
            '主元所在的列叫**主元列**。对增广矩阵 $[A\\mid\\vec b]$，主元列对应的未知数叫**主元变量**，其余的未知数叫**自由变量**：自由变量可以随便取值，主元变量跟着它们定下来。',
          ]);
          W.callout(text, {
            kind: 'key', title: '算法 · 前向消元',
            text: '从第 1 行、第 1 列开始，反复做：\n\n(1) 在当前列里，从当前行往下找一个不为 0 的数；找不到，就移到下一列重来。\n\n(2) 把它所在的行换到当前行——它就是主元。\n\n(3) 用"加上主元行的倍数"，把主元下面的数全消成 0。\n\n(4) 当前行下移一行，移到下一列。行或列用完就停。',
          });
          W.keybox(text, {
            title: '定理', tex: '\\text{任何 }A\\in\\mathbb R^{m\\times n}\\text{ 都能经有限次行变换化成行阶梯形。}',
            note: '证明：照上面的算法做。每一轮都有一列被处理掉（定下一个主元，或者被跳过），所以至多 $n$ 轮必定停下；停下时，两条规则都已满足。每一步都是行变换，方程组的解不变。',
          });
          U.paras(text, ['**例题**：把上面的方程组化成行阶梯形，再回代。']);
          W.steps(text, [
            '第 1 列：主元是 ① 的 1。② − 2×①、③ − ①，把它下面消成 0：' + at(S[0], S[1]),
            '第 2 列：从第 2 行往下看，全是 0——**这一列没有主元**，跳过（楼梯在这里跨了一大步）。第 3 列：主元是 ② 的 2，③ − ②：' + at(S[2]) + '这就是行阶梯形。',
          ]);
          W.steps(text, [
            '主元在第 1、3、4 列：主元变量是 $\\cx{x_1},\\cx{x_3},\\cx{x_4}$，**自由变量是 $\\cx{x_2}$**。从下往上回代：$x_4=1$；$2x_3+x_4=3\\Rightarrow x_3=1$；$x_1+2x_2+x_3+x_4=4\\Rightarrow x_1=2-2x_2$。',
            '$x_2$ 可以随便取，记作 $t$：$$(x_1,x_2,x_3,x_4)=(2-2t,\\ t,\\ 1,\\ 1)$$每个 $t$ 给出一个解——**无穷多个解**。',
          ]);
          U.paras(text, [
            '行阶梯形本身不唯一（比如把一行乘 2，仍是阶梯形），但下一幕会证明：**主元的位置是唯一的**。于是"主元的个数"是矩阵自己的属性，叫作矩阵的**秩**，记作 $\\operatorname{rank}A$——下一章的主角。上例 $\\operatorname{rank}A=3$。',
          ]);
          W.callout(text, { kind: 'think', title: '主元落在竖线右边', text: '右图切到"无解"那一组：最后一行消成 $[\\,0\\ \\ 0\\ \\ 0\\mid -2\\,]$，主元落在 $\\cb{\\vec b}$ 这一列。它说的是 $0x_1+0x_2+0x_3=-2$，也就是 $0=-2$——方程组无解。' });

          /* ---- 图：逐步化成阶梯形 ---- */
          const V3 = ['x_1', 'x_2', 'x_3'];
          const PRE = {
            ex: { M: EX, vars: V4, say: '例题：三个方程、四个未知数。按"下一步"。' },
            swap: { M: [[0, 2, 1, 1], [1, 1, 1, 4], [2, 1, 3, 12]], vars: V3, say: '第一列最上面是 0，不能当主元：要先换行。' },
            none: { M: [[1, 2, -1, 3], [2, 4, 1, 9], [3, 6, 0, 10]], vars: V3, say: '这一组消到最后会出问题。按"下一步"。' },
          };
          let key = 'ex', run = RUN, s = 0, grid = null;
          const F = W.figure(fig, { title: '化成阶梯形：主元画圈', legend: [['gold', '主元 · 被改的行'], ['violet', '右边 $\\vec b$']] });
          const wrap = el('div', { class: 'z6-gwrap' });
          F.body.appendChild(wrap);
          const seg = W.seg([{ label: '例题', value: 'ex' }, { label: '要换行', value: 'swap' }, { label: '无解', value: 'none' }], { value: key, onChange: v => load(v) });
          const bPrev = W.btn('上一步', () => go(s - 1), { small: true, kind: 'quiet', icon: 'left' });
          const bNext = W.btn('下一步', () => go(s + 1), { small: true, kind: 'primary', icon: 'step' });
          F.controls.append(seg, bPrev, bNext);
          const ro = W.readouts(fig);
          const rS = W.readout('步骤', { parent: ro });
          const rP = W.readout('主元列', { parent: ro, color: 'gold' });
          const rF = W.readout('自由变量', { parent: ro, color: 'gold' });
          const rR = W.readout('$\\operatorname{rank}A$', { parent: ro });
          function load(k) {
            key = k; run = gj(PRE[k].M); s = 0;
            const n = PRE[k].M[0].length - 1;
            grid = augGrid({ m: 3, n, vars: PRE[k].vars.map((v, j) => (j < 3 ? PMAC[j] + '{' + v + '}' : v)) });
            wrap.innerHTML = '';
            wrap.appendChild(grid.el);
            go(0);
          }
          function go(i) {
            const K = run.steps.length, n = PRE[key].M[0].length - 1;
            s = U.clamp(i, 0, K);
            const M = s ? run.steps[s - 1].after : PRE[key].M;
            const G = stageOf(run, s, n);
            grid.set(M, G);
            const cols = G.piv.map(q => q[1]);
            rS.set(s + ' / ' + K);
            rP.set(cols.length ? cols.map(c => (c < n ? String(c + 1) : '<i>b</i>')).join('、') : '—');
            rF.set(G.free && run.pivots.some(q => q[1] === n) ? '—（无解）' : G.free ? (G.free.length ? G.free.map(j => '<i>x</i>' + SUB(j + 1)).join('、') : '没有') : '消完才知道');
            const coefPiv = G.done ? run.pivots.filter(q => q[1] < n).length : null;
            rR.set(G.done ? String(coefPiv) : '—');
            let say;
            if (!s) say = PRE[key].say;
            else {
              const st = G.st, prevPc = s > 1 ? run.steps[s - 2].pc : -1;
              const skipped = st.pc - prevPc > 1 && s > 1 ? '中间跳过了一列（它下面全是 0）。' : '';
              say = stepWords(st) + (st.op === 'swap' ? '：把不为 0 的数换上来当主元。' : '：主元下面的数消成 0。') + skipped;
            }
            if (G.done && s === K) {
              const bad = run.pivots.some(q => q[1] === n);
              say = (s ? say + ' ' : '') + (bad ? '**阶梯形。** 最后一行是 $[\\,0\\ \\ 0\\ \\ 0\\mid' + tn(run.R[2][n]) + '\\,]$：主元落在 $\\vec b$ 列，$0=' + tn(run.R[2][n]) + '$——**无解**。'
                : '**阶梯形。** ' + (G.free.length ? '自由变量 ' + G.free.map(j => '$x_' + (j + 1) + '$').join('、') + '：无穷多个解。' : '没有自由变量：回代得到唯一解。'));
            }
            F.setCaption(say);
            bPrev.disabled = s <= 0; bNext.disabled = s >= K;
          }
          load('ex');
        },
      },

      /* ================= 7 讲解：行最简形 ================= */
      {
        id: 'rref', kind: 'lesson', title: '行最简形',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S2 = L.split(body);
          const C3 = ['\\ci', '\\cj', '\\ck'];
          const LINE = [[1, 1, 2, 4], [2, 1, 3, 5], [1, 2, 3, 7]];
          const LR = gj(LINE, { reduce: true }), LS = LR.steps;
          const am = (M, nt) => '$$' + augTex(M, { labels: true, note: nt || [] }) + '$$';
          const nts = (...sts) => { const nt = []; sts.forEach(st => { nt[st.i] = (nt[st.i] ? nt[st.i] + ',\\ ' : '') + opTex(st); }); return nt; };
          W.why(text, { text: '阶梯形之后还得一层层回代；有自由变量时，回代出来是一串式子，容易算错。能不能**再多消几步**，把解直接"写"在矩阵上，一眼读出来？' });
          W.keybox(text, {
            title: '定义 · 行最简形（RREF）',
            tex: '\\begin{bmatrix}\\cx{1}&*&0&0&*\\\\0&0&\\cx{1}&0&*\\\\0&0&0&\\cx{1}&*\\end{bmatrix}',
            note: '行阶梯形再加两条：(3) 每个主元都是 $1$；(4) 主元所在的列里，除了主元，其余的数全是 $0$。',
          });
          U.paras(text, [
            '**高斯—若尔当消元**：先向下消成阶梯形；再从最后一个主元开始往上，把主元所在的行除以主元（化成 1），再用它把上面的数消成 0。右图可以一步步走、也可以退回去。',
            '右图的矩阵每一格都能改：点一格、输入一个数、回车，就从你改出的矩阵重新开始。看三个平面怎样随着行变换转动，而金色的解集一动不动。',
          ]);
          W.keybox(text, {
            title: '定理 · RREF 的唯一性', tex: '\\text{每个矩阵只有一个行最简形。}',
            note: '不管行变换按什么次序做，最后得到的 RREF 都一样。于是主元的位置、主元的个数（秩）都由矩阵本身决定，与消元的路线无关。',
          });
          W.callout(text, {
            kind: 'deep', title: '为什么唯一',
            text: '行变换不改变 $A\\vec x=\\vec 0$ 的解，也就是不改变**各列之间的线性关系**：若原来"第 3 列 = 2×第 1 列 − 第 2 列"，每做一步行变换，三列都受到同样的加减，这个关系依然成立。\n\n而 RREF 完全由这些关系决定：第 $j$ 列是主元列，当且仅当它**不能**由它左边的列凑出（主元列是 $\\vec e_1,\\vec e_2,\\dots$，左边的列只用到更前面的 $\\vec e_i$）；非主元列里的数，正是用左边各主元列凑出它的系数。关系一样，RREF 就一样。',
          });

          U.paras(S2.text, ['化成 RREF 以后，解就"写"在矩阵上了。设 $A\\in\\mathbb R^{m\\times n}$，$[A\\mid\\vec b]$ 的 RREF 是 $[R\\mid\\vec d]$：']);
          W.keybox(S2.text, {
            title: '定理 · 从 RREF 读出解',
            tex: '\\begin{array}{rl}\\text{无解：}&\\text{某一行是 }[\\,0\\cdots0\\mid c\\,],\\ c\\ne0\\\\ \\text{唯一解：}&\\text{有解，没有自由变量}\\\\ \\text{无穷多解：}&\\text{有解，有自由变量}\\end{array}',
            note: '三条都是"当且仅当"。有解时，每个非零行说"一个主元变量 = $d_i$ 减去若干自由变量的倍数"，自由变量任取。用秩说：有解 ⇔ $\\operatorname{rank}A=\\operatorname{rank}[A\\mid\\vec b]$；唯一 ⇔ 两者都等于 $n$。',
          });
          W.keybox(S2.text, {
            title: '定理 · 解的结构', tex: '\\cx{\\vec x}=\\vec x_p+t_1\\vec v_1+\\cdots+t_k\\vec v_k\\qquad(t_1,\\dots,t_k\\text{ 任取})',
            note: '**特解** $\\vec x_p$：自由变量全取 0，满足 $A\\vec x_p=\\vec b$。$\\vec v_j$：第 $j$ 个自由变量取 1、其余取 0 时 $A\\vec x=\\vec 0$ 的解。$k$ 是自由变量的个数。',
          });
          U.paras(S2.text, [
            '证明：若 $A\\vec x=\\vec b$，则 $A(\\vec x-\\vec x_p)=\\vec b-\\vec b=\\vec 0$——每个解都是"特解 + 齐次方程 $A\\vec x=\\vec 0$ 的一个解"；反过来，特解加上任何齐次解仍是解。而在 RREF 里，自由变量一旦取定，主元变量就唯一确定，所以齐次解恰好是 $t_1\\vec v_1+\\cdots+t_k\\vec v_k$。',
          ]);
          W.qed(S2.text);
          U.paras(S2.text, ['**例题**：解 $\\begin{cases}x+y+2z=4\\\\2x+y+3z=5\\\\x+2y+3z=7\\end{cases}$']);
          W.steps(S2.text, [
            '向下消：② − 2×①，③ − ①；再 ③ + ②。最后一行全是 0——③ 是多余的：' + am(LS[2].after, nts(LS[0], LS[1], LS[2])),
            '向上消：② 乘 −1，再 ① − ②，得到 RREF：' + am(LR.R, nts(LS[3], LS[4])),
          ]);
          W.steps(S2.text, [
            '读解：主元在第 1、2 列，$z$ 是自由变量，记 $z=t$：$x=1-t$，$y=3-t$。$$\\cx{\\vec x}=\\begin{bmatrix}1\\\\3\\\\0\\end{bmatrix}+t\\begin{bmatrix}-1\\\\-1\\\\1\\end{bmatrix}$$三个平面交于一条直线；$\\vec x_p=(1,3,0)$，$\\vec v=(-1,-1,1)$。',
          ]);
          W.callout(S2.text, { kind: 'think', title: '改一个数，就无解了', text: '把第三个方程的右边从 7 改成 8，同样的几步之后，最后一行是 $[\\,0\\ \\ 0\\ \\ 0\\mid 1\\,]$：$0=1$，**无解**。三个平面两两相交，三条交线互相平行。右上图选"无解"就是它。' });

          /* ---- 图一：编辑、逐步化成 RREF、三维的解集 ---- */
          const PRE = {
            one: { M: [[1, 1, 1, 6], [1, 2, 3, 14], [2, 1, 2, 10]], v: [-0.75, 0.38] },
            line: { M: LINE, v: [-0.35, 0.45] },
            plane: { M: [[1, 2, -1, 2], [2, 4, -2, 4], [-1, -2, 1, -2]], v: [-0.6, 0.35] },
            none: { M: [[1, 1, 2, 4], [2, 1, 3, 5], [1, 2, 3, 8]], v: [-0.62, 0.25] },
          };
          let M0 = PRE.line.M, run = LR, s = 0, sol = null, awarded = false;
          const view = { yaw: PRE.line.v[0], pitch: PRE.line.v[1] };
          const F = W.figure(fig, { title: '化成行最简形，读出解', legend: [['gold', '主元 · 解集'], ['violet', '$\\vec b$']] });
          const duo = el('div', { class: 'z6-duo' });
          const gw = el('div', { class: 'z6-gwrap' });
          const pw = el('div', { class: 'z6-pl' });
          duo.append(gw, pw);
          F.body.appendChild(duo);
          const grid = augGrid({ m: 3, n: 3, vars: C3.map((c, j) => c + '{' + 'xyz'[j] + '}'), editable: true, onEdit: (i, j, x) => { const N = copyM(curM()); N[i][j] = x; seg.value = null; setM(N); } });
          gw.appendChild(grid.el);
          const curM = () => (s ? run.steps[s - 1].after : M0);
          const p = new Plot(pw, {
            height: 290, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), M = curM();
              if (!sol) return;
              const ctr = center();
              const cam = planes3(p, M, { view, center: ctr, fit: 2.7, s: 1.9, axisLen: 1.6 });
              if (sol.type === 'unique') LA.dot3(p, cam, ...sol.xp, { color: c.gold, r: 6 });
              else if (sol.type === 'inf' && sol.V.length === 1) {
                const d = LA.scale(sol.V[0], 2.2 / LA.norm(sol.V[0])), q = nearest(ctr);
                LA.line3(p, cam, [LA.sub(q, d), LA.add(q, d)], { color: c.gold, width: 4, alpha: 0.95 });
              } else if (sol.type === 'inf' && sol.V.length === 2) {
                drawPlane(p, cam, LA.cross(sol.V[0], sol.V[1]), LA.dot(LA.cross(sol.V[0], sol.V[1]), sol.xp), ctr, 1.3, c.gold, { fillAlpha: 0.32, idx: 0 });
              }
              const msg = sol.type === 'none' ? '没有公共点：无解' : sol.type === 'inf' && sol.V.length === 3 ? '每个点都是解' : '';
              if (msg) p.labelPx(msg, p.W / 2, 16, { align: 'center', size: 12.5, color: sol.type === 'none' ? c.accent : c.gold, bg: true });
              p.labelPx('拖动旋转', p.W - 8, p.H - 11, { align: 'right', size: 10.5, color: c.muted });
            },
          });
          LA.orbit(p, view, { minPitch: -0.8 });
          function center() {
            if (sol.type === 'unique') return sol.xp.map(v => U.clamp(v, -40, 40));
            if (sol.type === 'inf') return sol.xp.map(v => U.clamp(v, -40, 40));
            // 无解：取 (AᵀA + εI)x = Aᵀb 的解当画面中心
            const A = M0.map(r => r.slice(0, 3)), b = M0.map(r => r[3]), At = LA.T(A);
            const N = LA.add(LA.mul(At, A), LA.scale(LA.eye(3), 1e-3));
            return (LA.solve(N, LA.mv(At, b)) || [0, 0, 0]).map(v => U.clamp(v, -40, 40));
          }
          const nearest = q => { const v = sol.V[0], t = LA.dot(LA.sub(q, sol.xp), v) / LA.dot(v, v); return LA.add(sol.xp, LA.scale(v, t)); };
          const seg = W.seg([{ label: '唯一解', value: 'one' }, { label: '一条线', value: 'line' }, { label: '一个平面', value: 'plane' }, { label: '无解', value: 'none' }], {
            value: 'line', onChange: v => { view.yaw = PRE[v].v[0]; view.pitch = PRE[v].v[1]; setM(PRE[v].M); },
          });
          const bPrev = W.btn('上一步', () => go(s - 1), { small: true, kind: 'quiet', icon: 'left' });
          const bNext = W.btn('下一步', () => go(s + 1), { small: true, kind: 'primary', icon: 'step' });
          const bEnd = W.btn('到底', () => go(run.steps.length), { small: true, kind: 'quiet' });
          F.controls.append(seg, bPrev, bNext, bEnd);
          const strip = mat('par');
          F.body.appendChild(strip);
          const ro = W.readouts(fig);
          const rS = W.readout('步骤', { parent: ro });
          const rT = W.readout('解', { parent: ro, color: 'gold' });
          const rF = W.readout('自由变量', { parent: ro, color: 'gold' });
          const rR = W.readout('秩', { parent: ro });
          function setM(M) {
            M0 = tidyM(M); run = gj(M0, { reduce: true }); sol = solSet(run.R, run.pivots, 3);
            const names = { unique: '唯一解', none: '无解' };
            rT.set(sol.type === 'inf' ? '无穷多（' + ['一条线', '一个平面', '整个空间'][sol.V.length - 1] + '）' : names[sol.type]);
            rF.set(sol.type === 'none' ? '—' : sol.free.length ? sol.free.map(j => '<i>' + 'xyz'[j] + '</i>').join('、') : '没有');
            rR.set(sol.type === 'none' ? 'A：' + sol.rank + '，[A|b]：' + sol.rankAb : String(sol.rank));
            strip.innerHTML = U.tex(paramTex(sol), true);
            go(0);
          }
          function go(i) {
            const K = run.steps.length;
            s = U.clamp(i, 0, K);
            const G = stageOf(run, s, 3);
            grid.set(curM(), G);
            rS.set(s + ' / ' + K);
            let say;
            if (!s) say = K ? '原来的增广矩阵。按"下一步"：先向下消成阶梯形，再向上消成行最简形。' : '它已经是行最简形了。';
            else {
              const st = G.st;
              say = (st.phase === 'down' ? '**向下消** · ' : '**向上消** · ') + stepWords(st) + (st.op === 'scale' ? '：主元化成 1。' : st.op === 'swap' ? '：换上一个不为 0 的主元。' : st.phase === 'down' ? '：主元下面消成 0。' : '：主元上面消成 0。');
              if (s === run.nDown && s < K) say += ' 到这里是**阶梯形**。';
            }
            if (s === K && K) {
              say += ' **行最简形。** ' + (sol.type === 'none' ? '最后一个主元在 $\\vec b$ 列：$0=1$，无解。' : sol.type === 'unique' ? '左边成了 $I$，右边一列就是解。' : '自由变量取 $t$，主元变量直接读出——见下面的参数形式。');
              if (!awarded) { awarded = true; ctx.award('a6-rref'); }
            }
            F.setCaption(say);
            bPrev.disabled = s <= 0; bNext.disabled = bEnd.disabled = s >= K;
            p.request();
          }
          setM(PRE.line.M);

          /* ---- 图二：解 = 特解 + 齐次解 ---- */
          const EXS = {
            line: { xp: [1, 3, 0], V: [[-1, -1, 1]], A: LINE.map(r => r.slice(0, 3)), b: [4, 5, 7], v: [-1.0, 0.32] },
            plane: { xp: [2, 0, 0], V: [[-2, 1, 0], [1, 0, 1]], A: PRE.plane.M.map(r => r.slice(0, 3)), b: [2, 4, -2], v: [-0.5, 0.42] },
          };
          let ek = 'line', t1 = 1, t2 = 0;
          const view2 = { yaw: EXS.line.v[0], pitch: EXS.line.v[1] };
          const F2 = W.figure(S2.fig, { title: '解 = 特解 + 齐次解', legend: [['ink', '$\\vec x_p$'], ['gold', '$A\\vec x=\\vec b$ 的解'], ['ink2', '$A\\vec x=\\vec 0$ 的解', 'dash']] });
          const xNow = () => { const E = EXS[ek]; let x = E.xp.slice(); x = LA.add(x, LA.scale(E.V[0], t1)); if (E.V[1]) x = LA.add(x, LA.scale(E.V[1], t2)); return x; };
          const p2 = new Plot(F2.body, {
            height: 340, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), E = EXS[ek], x = xNow();
              const cam = LA.camFit(p, view2, { fit: 3.3, center: LA.scale(E.xp, 0.5) });
              LA.axes3(p, cam, { len: 2.4, alpha: 0.45 });
              if (E.V.length === 1) {
                const d = LA.scale(E.V[0], 3);
                LA.line3(p, cam, [LA.scale(d, -1), d], { color: c.ink2, width: 1.4, alpha: 0.7, dash: [5, 5], glow: false });
                LA.line3(p, cam, [LA.sub(E.xp, d), LA.add(E.xp, d)], { color: c.gold, width: 3, alpha: 0.75 });
              } else {
                const nrm = LA.cross(E.V[0], E.V[1]);
                drawPlane(p, cam, nrm, 0, [0, 0, 0], 2.2, c.ink2, { fillAlpha: 0.08, alpha: 0.7, idx: 0 });
                drawPlane(p, cam, nrm, LA.dot(nrm, E.xp), E.xp, 2.2, c.gold, { fillAlpha: 0.16, idx: 0 });
              }
              const tv = LA.sub(x, E.xp);
              LA.arrow3(p, cam, [0, 0, 0], tv, { color: c.ink2, width: 1.8, alpha: 0.75 });
              LA.arrow3(p, cam, [0, 0, 0], E.xp, { color: c.ink, width: 2.6, label: 'xₚ', labelOpts: { color: c.ink } });
              LA.arrow3(p, cam, E.xp, x, { color: c.gold, width: 2.6 });
              LA.dot3(p, cam, 0, 0, 0, { color: c.ink2, r: 3.5, glow: false });
              LA.dot3(p, cam, ...x, { color: c.gold, r: 6 });
              const q = cam.P(...x);
              p.labelPx('x', q[0] + 10, q[1] - 12, { size: 15, math: true, color: c.gold, bg: true });
              p.labelPx('拖动旋转', p.W - 8, p.H - 11, { align: 'right', size: 10.5, color: c.muted });
            },
          });
          LA.orbit(p2, view2, { minPitch: -0.8 });
          const segE = W.seg([{ label: '一条线（$k=1$）', value: 'line' }, { label: '一个平面（$k=2$）', value: 'plane' }], { value: ek, onChange: v => { ek = v; view2.yaw = EXS[v].v[0]; view2.pitch = EXS[v].v[1]; s2.style.display = v === 'plane' ? '' : 'none'; upd2(); } });
          const s1 = W.slider({ label: '$t_1$', min: -2, max: 2, step: 0.05, value: t1, color: 'gold', onInput: v => { t1 = v; upd2(); } });
          const s2 = W.slider({ label: '$t_2$', min: -2, max: 2, step: 0.05, value: t2, color: 'gold', onInput: v => { t2 = v; upd2(); } });
          s2.style.display = 'none';
          F2.controls.append(segE, s1, s2);
          const ro2 = W.readouts(S2.fig);
          const rX = W.readout('$\\vec x$', { parent: ro2, color: 'gold' });
          const rAx = W.readout('$A\\vec x$', { parent: ro2, color: 'violet' });
          const rAv = W.readout('$A(\\vec x-\\vec x_p)$', { parent: ro2 });
          const v3 = v => '(' + v.map(a => U.fmt(a, 2)).join(', ') + ')';
          function upd2() {
            const E = EXS[ek], x = xNow();
            rX.set(v3(x));
            rAx.set(v3(LA.mv(E.A, x)));
            rAv.set(v3(LA.mv(E.A, LA.sub(x, E.xp))));
            F2.setCaption(ek === 'line' ? '拖动 $t_1$：金点沿着解的直线滑动，$A\\vec x$ 始终是 $\\vec b=(4,5,7)$。虚线是过原点的齐次解 $t\\vec v$；解的直线就是它平移了 $\\vec x_p$。'
              : '三个方程是同一个平面 $x+2y-z=2$：两个自由变量，解铺成一个平面，平行于过原点的齐次解平面。');
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 8 讲解：初等矩阵 ================= */
      {
        id: 'elementary', kind: 'lesson', title: '行变换就是左乘一个矩阵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const AL = [[2, 1, -1], [4, 5, -3], [-2, 5, 0]];
          W.why(text, { text: '到现在为止，行变换都是"动作"。要把一整串消元写成**一个式子**，好拿来推理——把它倒回去、记下来、和别的变换复合——最好把每个动作变成一个**矩阵**。第四章说过：接连做两个变换，就是矩阵相乘。那么，做一次行变换，能不能也是"乘一个矩阵"？' });
          W.keybox(text, {
            title: '定义 · 初等矩阵',
            tex: '\\begin{array}{ll}P_{ij}:&R_i\\leftrightarrow R_j\\\\ D_i(k):&R_i\\to kR_i\\quad(k\\ne0)\\\\ E_{ij}(k):&R_i\\to R_i+kR_j\\quad(i\\ne j)\\end{array}',
            note: '对单位矩阵 $I_m$ 做**一次**行变换得到的矩阵，叫**初等矩阵**。三种行变换对应三种初等矩阵。',
          });
          U.paras(text, [
            '例如 $m=3$ 时：$$P_{12}=\\begin{bmatrix}0&1&0\\\\1&0&0\\\\0&0&1\\end{bmatrix},\\quad D_2(k)=\\begin{bmatrix}1&0&0\\\\0&k&0\\\\0&0&1\\end{bmatrix},\\quad E_{31}(k)=\\begin{bmatrix}1&0&0\\\\0&1&0\\\\k&0&1\\end{bmatrix}$$',
          ]);
          W.keybox(text, {
            title: '定理', tex: 'E=(\\text{对 }I_m\\text{ 做某个行变换})\\ \\Longrightarrow\\ EA=(\\text{对 }A\\text{ 做同一个行变换})',
            note: '对任何 $A\\in\\mathbb R^{m\\times n}$ 都成立。$E$ 总是 $m\\times m$ 的，和 $A$ 有几列无关。',
          });
          U.paras(text, [
            '证明：按行乘列，$EA$ 的第 $i$ 行 $=\\sum_r e_{ir}\\cdot(A\\text{ 的第 }r\\text{ 行})$。所以 **$E$ 的第 $i$ 行是一张"配方"**：$A$ 的各行各取几份。$I$ 的第 $i$ 行只在第 $i$ 位是 1——只取第 $i$ 行本身，所以 $IA=A$。',
            '$E_{ij}(k)$ 的第 $i$ 行在第 $i$ 位是 1、第 $j$ 位是 $k$，于是 $EA$ 的第 $i$ 行 $=R_i+kR_j$，其余行的配方没变。$P_{ij}$ 把第 $i$、$j$ 两行的配方对调，$D_i(k)$ 把第 $i$ 行的配方乘 $k$——同理。',
          ]);
          W.qed(text);
          W.keybox(text, {
            title: '初等矩阵的逆', tex: 'E_{ij}(k)^{-1}=E_{ij}(-k),\\qquad P_{ij}^{-1}=P_{ij},\\qquad D_i(k)^{-1}=D_i(\\tfrac1k)',
            note: '每种行变换都能倒回去，倒回去的那一步也是行变换。所以初等矩阵都可逆，逆仍是初等矩阵。',
          });
          U.paras(text, ['于是整个消元可以写成一个式子：每一步左乘一个初等矩阵，**后做的乘在左边**——$$E_k\\cdots E_2E_1\\,A=U$$']);
          U.paras(text, ['**例题**：$A=' + LA.texMat(AL, { color: true }) + '$ 消成上三角。']);
          const e1 = [[1, 0, 0], [-2, 1, 0], [0, 0, 1]], e2 = [[1, 0, 0], [0, 1, 0], [1, 0, 1]], e3 = [[1, 0, 0], [0, 1, 0], [0, -2, 1]];
          const A1 = LA.mul(e1, AL), A2 = LA.mul(e2, A1), A3 = LA.mul(e3, A2);
          const tm = M => LA.texMat(M, { color: true });
          W.steps(text, [
            '② − 2×①，即左乘 $E_{21}(-2)=' + LA.texMat(e1) + '$：$E_{21}(-2)A=' + tm(A1) + '$',
            '③ + ①：$E_{31}(1)\\,E_{21}(-2)A=' + tm(A2) + '$',
          ]);
          W.steps(text, [
            '③ − 2×②：$E_{32}(-2)E_{31}(1)E_{21}(-2)A=' + tm(A3) + '=U$',
          ]);
          U.paras(text, ['两边依次左乘逆矩阵：$$A=E_{21}(2)\\,E_{31}(-1)\\,E_{32}(2)\\,U$$右边前三个矩阵的乘积，下一幕会看到——整齐得出奇。']);
          U.paras(text, [
            '右乘呢？$AE$ 对 $A$ 的**列**做同样的变换。另外，$\\det P_{ij}=-1$、$\\det D_i(k)=k$、$\\det E_{ij}(k)=1$，再加上 $\\det(EA)=\\det E\\,\\det A$，正是三种行变换对行列式的影响（第五章）。',
          ]);

          /* ---- 图：左乘 E 与直接做行变换 ---- */
          const AB = [[2, 1, -1, 2], [4, 5, -3, 6], [-2, 5, 0, 3]];
          const PAIRS = {
            swap: [[0, 1], [0, 2], [1, 2]],
            scale: [[0], [1], [2]],
            add: [[1, 0], [2, 0], [2, 1], [0, 1], [0, 2], [1, 2]],
          };
          const pairLabel = (t, q) => (t === 'swap' ? '$R_' + (q[0] + 1) + '\\leftrightarrow R_' + (q[1] + 1) + '$' : t === 'scale' ? '$R_' + (q[0] + 1) + '$' : '$R_' + (q[0] + 1) + '{+}kR_' + (q[1] + 1) + '$');
          let type = 'add', pair = [1, 0], k = -2;
          const tried = new Set();
          const F = W.figure(fig, { title: '左乘 $E$，就是做一次行变换', legend: [['accent', '$E$ 与 $I$ 不同的数'], ['gold', '变了的行'], ['violet', '$\\vec b$']] });
          const box = mat('big');
          box.style.fontSize = '16px';
          F.body.appendChild(box);
          const segT = W.seg([{ label: '交换', value: 'swap' }, { label: '倍乘', value: 'scale' }, { label: '倍加', value: 'add' }], { value: type, onChange: v => { type = v; pair = PAIRS[v][v === 'swap' ? 0 : v === 'scale' ? 1 : 0].slice(); if (v === 'scale' && k === 0) k = 2; sk.value = k; buildPair(); upd(); } });
          const pairBox = el('span', { class: 'z6-ctl' });
          const sk = W.slider({ label: '$k$', min: -3, max: 3, step: 0.5, value: k, color: 'accent', fmt: v => LA.frac(v), onInput: v => { k = v; upd(); } });
          F.controls.append(segT, pairBox, sk);
          let segP = null;
          function buildPair() {
            pairBox.innerHTML = '';
            const ops = PAIRS[type];
            segP = W.seg(ops.map((q, i) => ({ label: pairLabel(type, q), value: i })), { value: ops.findIndex(q => q.join() === pair.join()), onChange: i => { pair = ops[i].slice(); upd(); } });
            pairBox.appendChild(segP);
            sk.style.display = type === 'swap' ? 'none' : '';
          }
          const ro = W.readouts(fig);
          const rE = W.readout('初等矩阵', { parent: ro, color: 'accent' });
          const rD = W.readout('$\\det E$', { parent: ro });
          const rI = W.readout('$E^{-1}$', { parent: ro });
          const rOK = W.readout('两种做法', { parent: ro, color: 'gold' });
          function Emat() {
            const E = LA.eye(3);
            if (type === 'swap') { const [i, j] = pair; [E[i], E[j]] = [E[j], E[i]]; }
            else if (type === 'scale') E[pair[0]][pair[0]] = k;
            else E[pair[0]][pair[1]] = k;
            return E;
          }
          function rowOp(M) {
            const N = copyM(M), [i, j] = pair;
            if (type === 'swap') [N[i], N[j]] = [N[j], N[i]];
            else if (type === 'scale') N[i] = N[i].map(v => v * k);
            else N[i] = N[i].map((v, c) => v + k * M[j][c]);
            return N;
          }
          function texE(E) {
            const I = LA.eye(3);
            return '\\begin{bmatrix}' + E.map((r, i) => r.map((v, j) => (v !== I[i][j] ? '\\ct{' + tn(v) + '}' : v ? tn(v) : '\\cm{0}')).join('&')).join('\\\\') + '\\end{bmatrix}';
          }
          const opName = () => {
            const [i, j] = pair, I = i + 1, J = j + 1;
            if (type === 'swap') return { op: 'R_' + I + '\\leftrightarrow R_' + J, E: 'P_{' + I + J + '}', inv: 'P_{' + I + J + '}', det: '−1' };
            if (type === 'scale') return { op: 'R_' + I + '\\to ' + tn(k) + 'R_' + I, E: 'D_' + I + '(' + tn(k) + ')', inv: k ? 'D_' + I + '(' + tn(1 / k) + ')' : null, det: LA.frac(k) };
            const kk = Math.abs(k), kt = Math.abs(kk - 1) < 1e-12 ? '' : tn(kk);
            return { op: 'R_' + I + '\\to R_' + I + (k < 0 ? '-' : '+') + kt + 'R_' + J, E: 'E_{' + I + J + '}(' + tn(k) + ')', inv: 'E_{' + I + J + '}(' + tn(-k) + ')', det: '1' };
          };
          function upd() {
            const E = Emat(), R1 = LA.mul(E, AB), R2 = rowOp(AB), nm = opName();
            const changed = [0, 1, 2].filter(r => R1[r].some((v, c) => Math.abs(v - AB[r][c]) > 1e-12));
            const rc = []; changed.forEach(r => { rc[r] = '\\cx'; });
            const same = R1.every((r, i) => r.every((v, j) => Math.abs(v - R2[i][j]) < 1e-12));
            const T = M => LA.texMat(tidyM(M), { color: true, aug: 3, rowColor: rc });
            box.innerHTML = U.tex('\\begin{aligned}&\\underset{E}{' + texE(E) + '}\\,\\underset{[A\\,|\\,\\vec b]}{' + LA.texMat(AB, { color: true, aug: 3 }) + '}=' + T(R1) + '\\\\[6pt]&[A\\mid\\vec b]\\ \\xrightarrow{\\;' + nm.op + '\\;}\\ ' + T(R2) + '\\end{aligned}', true);
            rE.set(U.tex(nm.E));
            rD.set(nm.det);
            rI.set(nm.inv ? U.tex(nm.inv) : '不存在');
            rOK.set(same ? '结果相同 ✓' : '不同');
            const rows = [0, 1, 2].filter(r => E[r].some((v, c) => v !== (r === c ? 1 : 0)));
            const recipe = rows.map(r => '第 ' + (r + 1) + ' 行 $(' + E[r].map(tn).join(',\\,') + ')$').join('、');
            F.setCaption(type === 'scale' && !k ? '$k=0$：$E$ 的一整行是 0，$\\det E=0$——它**不是**初等矩阵，这一步倒不回去（第一幕说过：不许乘 0）。'
              : (type === 'add' && !k ? '$k=0$ 时 $E=I$，什么也不做。' : '上面一行：左乘 $E$；下面一行：直接做行变换——一模一样。$E$ 的' + recipe + '是配方：取 $A$ 的各行各几份。'));
            if (!(type === 'scale' && !k) && !(type === 'add' && !k)) tried.add(type);
            if (tried.size >= 3) ctx.award('a6-elem');
          }
          buildPair();
          upd();
        },
      },

      /* ================= 9 高观点：LU 分解 ================= */
      {
        id: 'lu', kind: 'deep', title: 'LU 分解',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S2 = L.split(body);
          const AL = [[2, 1, -1], [4, 5, -3], [-2, 5, 0]];
          const LL = [[1, 0, 0], [2, 1, 0], [-1, 2, 1]], UU = [[2, 1, -1], [0, 3, -1], [0, 0, 1]];
          const tm = (M, o) => LA.texMat(M, Object.assign({ color: true }, o || {}));
          const tL = M => '\\begin{bmatrix}' + M.map((r, i) => r.map((v, j) => (j < i ? '\\cx{' + tn(v) + '}' : tn(v))).join('&')).join('\\\\') + '\\end{bmatrix}';
          W.why(text, { text: '同一个 $A$，常常要配上很多个不同的右边 $\\vec b$：结构工程里，同一座桥的刚度矩阵要在各种载荷下各算一遍；本章的电路里，电阻不变、只换电池电压，系数矩阵也不变。消元的每一步只看 $A$、不看 $\\vec b$——每换一个 $\\vec b$ 就从头消一遍，大部分功夫都白做了。**能不能把消元的过程记下来，以后直接用？**' });
          U.paras(text, [
            '上一幕把消元写成了 $E_{32}(-2)E_{31}(1)E_{21}(-2)A=U$。把三个初等矩阵挪到右边，乘出来：',
            '$$A=\\underbrace{E_{21}(2)\\,E_{31}(-1)\\,E_{32}(2)}_{L}\\,U,\\qquad L=' + tL(LL) + '$$',
            '对角线下面，正好是消元时用过的三个**乘数**——"第 $i$ 行减去第 $j$ 行的 $\\ell_{ij}$ 倍"里的 $\\ell_{21}=2$、$\\ell_{31}=-1$、$\\ell_{32}=2$，各在各的位置，互不干扰。',
          ]);
          W.keybox(text, {
            title: '定理 · LU 分解',
            tex: 'A=LU,\\qquad L=\\begin{bmatrix}1&&\\\\ \\cx{\\ell_{21}}&1&\\\\ \\cx{\\ell_{31}}&\\cx{\\ell_{32}}&1\\end{bmatrix},\\quad U=\\begin{bmatrix}u_{11}&u_{12}&u_{13}\\\\&u_{22}&u_{23}\\\\&&u_{33}\\end{bmatrix}',
            note: '若对 $A\\in\\mathbb R^{n\\times n}$ 做高斯消元**不需要换行**（主元都不为 0），则 $A=LU$：$L$ 是单位下三角矩阵，$\\ell_{ij}=$（要消去的数）÷（主元）是消元的乘数；$U$ 是消元得到的上三角矩阵。',
          });
          U.paras(text, [
            '证明思路：$U=\\cdots E_{31}(-\\ell_{31})E_{21}(-\\ell_{21})A$，所以 $A=E_{21}(\\ell_{21})E_{31}(\\ell_{31})\\cdots U$。写 $E_{ij}(\\ell)=I+\\ell\\,\\vec e_i\\vec e_j^{\\mathsf T}$；按"先第 1 列、再第 2 列……"的次序相乘时，任意两个修正项相乘 $\\vec e_i\\vec e_j^{\\mathsf T}\\cdot\\vec e_k\\vec e_l^{\\mathsf T}$（$j\\le l<k$）都因为 $\\vec e_j^{\\mathsf T}\\vec e_k=0$ 而消失，于是 $L=I+\\sum_{i>j}\\ell_{ij}\\vec e_i\\vec e_j^{\\mathsf T}$。',
            '反过来的乘积 $L^{-1}=E_{32}(-2)E_{31}(1)E_{21}(-2)=\\begin{bmatrix}1&0&0\\\\-2&1&0\\\\5&-2&1\\end{bmatrix}$ 就没这么整齐：左下角的 5 是交叉项。',
          ]);
          U.paras(text, ['**例题**：分解 $A=' + tm(AL) + '$。']);
          W.steps(text, [
            '第 1 列：$\\ell_{21}=4/2=2$，$\\ell_{31}=-2/2=-1$。② − 2×①，③ − (−1)×①：$' + tm([[2, 1, -1], [0, 3, -1], [0, 6, -1]]) + '$',
            '第 2 列：$\\ell_{32}=6/3=2$。③ − 2×②：$U=' + tm(UU) + '$',
            '把乘数填进 $L$：$L=' + tL(LL) + '$。',
            '验证 $LU=A$：$L$ 的第 3 行 $(-1,2,1)$ 说"$-1$ 份 $U$ 的第 1 行 + 2 份第 2 行 + 1 份第 3 行"$=(-2,5,0)$，正是 $A$ 的第 3 行；另外两行同样。',
          ]);

          U.paras(S2.text, ['有了 $A=LU$，解 $A\\vec x=\\vec b$ 就拆成两个三角形方程组：']);
          W.keybox(S2.text, {
            title: '用 LU 解方程',
            tex: 'L(U\\cx{\\vec x})=\\cb{\\vec b}:\\quad\\begin{cases}L\\cx{\\vec y}=\\cb{\\vec b}&\\text{前代（从上往下）}\\\\ U\\cx{\\vec x}=\\cb{\\vec y}&\\text{回代（从下往上）}\\end{cases}',
            note: '前代 $y_i=b_i-\\sum_{j<i}\\ell_{ij}y_j$；回代 $x_i=\\big(y_i-\\sum_{j>i}u_{ij}x_j\\big)/u_{ii}$。两步合起来恰好 $n^2$ 次乘除（加减也差不多 $n^2$ 次）。',
          });
          U.paras(S2.text, [
            '分解本身就是消元，约要 $\\tfrac13n^3$ 次乘除（连同加减约 $\\tfrac23n^3$ 次运算，就是"排名超级计算机"那一幕的数字）。$n=1000$ 时，分解一次约 $3.3\\times10^8$ 次乘除，此后每个新的 $\\vec b$ 只要 $10^6$ 次——快三百多倍。',
            '**例题**（接上例）：',
          ]);
          W.steps(S2.text, [
            '$\\vec b=(2,6,3)$。前代 $L\\vec y=\\vec b$：$y_1=2$，$y_2=6-2\\cdot2=2$，$y_3=3-(-1)\\cdot2-2\\cdot2=1$。',
            '回代 $U\\vec x=\\vec y$：$x_3=1/1=1$，$x_2=(2+1)/3=1$，$x_1=(2-1+1)/2=1$。所以 $\\cx{\\vec x}=(1,1,1)$。',
            '换一个 $\\vec b=(0,-6,-9)$，$L$、$U$ 不用重算：$\\vec y=(0,-6,3)$；$x_3=3$，$x_2=(-6+3)/3=-1$，$x_1=(0+1+3)/2=2$。',
          ]);
          U.paras(S2.text, [
            '**需要换行时**。主元是 0，消元就走不下去，必须和下面的行交换。在电脑上，主元**很小**也危险：除以很小的数，会把舍入误差放大。所以实际的程序采用**部分选主元**——每一列都把绝对值最大的数换上来当主元（于是 $|\\ell_{ij}|\\le1$）。',
          ]);
          W.keybox(S2.text, {
            title: '定理 · PA = LU', tex: 'PA=LU',
            note: '任何可逆矩阵 $A$ 都能这样分解：$P$ 是**置换矩阵**（把 $I$ 的行重新排列），记下所有的换行；$L$ 单位下三角，$U$ 上三角。解方程时先把 $\\vec b$ 照 $P$ 重排，再前代、回代。',
          });
          W.callout(S2.text, { kind: 'think', title: '一个小主元能有多坏', text: '解 $\\begin{bmatrix}10^{-20}&1\\\\1&1\\end{bmatrix}\\vec x=\\begin{bmatrix}1\\\\2\\end{bmatrix}$，真解非常接近 $(1,1)$。不换行，乘数是 $10^{20}$，$U$ 右下角的 $1-10^{20}$ 在电脑的浮点数里只能存成 $-10^{20}$，回代得出 $x_1=0$——全错。先换行，乘数是 $10^{-20}$，一切正常。' });
          U.paras(S2.text, [
            '当 $A$ 对称（$A=A^{\\mathsf T}$）而且**正定**（对每个 $\\vec x\\ne\\vec 0$，$\\vec x^{\\mathsf T}A\\vec x>0$）时，上下两半可以互为转置：$A=LL^{\\mathsf T}$，$L$ 是对角线为正的下三角矩阵，例如 $\\begin{bmatrix}4&2\\\\2&5\\end{bmatrix}=\\begin{bmatrix}2&0\\\\1&2\\end{bmatrix}\\begin{bmatrix}2&1\\\\0&2\\end{bmatrix}$。这叫**楚列斯基分解**，运算量只有 LU 的一半。',
            '法国军官、测地学家楚列斯基（André-Louis Cholesky）在 20 世纪初为测量平差（用最小二乘处理大量测量数据）想出了这个算法；他在第一次世界大战中阵亡（1918），方法到 1924 年才由他人整理发表。',
            '把消元看成"把矩阵分解成两个三角矩阵的乘积"，是 20 世纪的事：1938 年，波兰天文学家巴拿赫维奇（Tadeusz Banachiewicz）用矩阵的语言写出了这种分解；1948 年，图灵研究舍入误差时也采用了 LU 的写法。今天 TOP500 的 LINPACK 基准，测的正是部分选主元的 LU 分解。',
          ]);

          /* ---- 图一：乘数飞进 L ---- */
          const PRE = {
            ex: { A: AL, mode: 'none', say: '例题：不需要换行。按"下一步"，看每个乘数飞进 $L$。' },
            pp: { A: AL, mode: 'partial', say: '同一个 $A$，改用部分选主元：每列先把绝对值最大的数换上来。' },
            zero: { A: [[1, 2, 1], [2, 4, 3], [3, 7, 4]], mode: 'none', say: '这个 $A$ 消到第 2 列时主元会变成 0。' },
          };
          const DUR = REDUCED() ? 0 : 900;
          let key = 'ex', R = luRun(AL, 'none'), s = 0, t0 = -1e9, done = false;
          const F = W.figure(fig, { title: '乘数飞进 $L$，$U$ 跟着成形', legend: [['gold', '乘数 $\\ell_{ij}$'], ['green', '$U$ 的列']] });
          const p = new Plot(F.body, {
            height: 300, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) { drawLU(p, R, s, DUR ? (performance.now() - t0) / DUR : 1); },
          });
          const seg = W.seg([{ label: '例题', value: 'ex' }, { label: '部分选主元', value: 'pp' }, { label: '主元为 0', value: 'zero' }], { value: key, onChange: v => load(v) });
          const bNext = W.btn('下一步', () => go(s + 1, true), { small: true, kind: 'primary', icon: 'step' });
          const bAgain = W.btn('重来', () => go(0), { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, bNext, bAgain);
          const ro = W.readouts(fig);
          const rS = W.readout('步骤', { parent: ro });
          const rL = W.readout('乘数', { parent: ro, color: 'gold' });
          const rV = W.readout('检验', { parent: ro });
          function load(k) { key = k; R = luRun(PRE[k].A, PRE[k].mode); go(0); }
          function go(i, animate) {
            const K = R.steps.length - 1;
            s = U.clamp(i, 0, K);
            const st = R.steps[s];
            t0 = animate ? performance.now() : -1e9;
            if (animate && DUR) U.loop(() => { if (p._dead) return false; p.render(); return performance.now() - t0 < DUR + 60; });
            rS.set(s + ' / ' + K);
            if (st.type === 'mult') rL.set('<i>ℓ</i>' + SUB(st.i + 1) + SUB(st.k + 1) + ' = ' + LA.frac(st.num) + ' ÷ ' + LA.frac(st.den) + ' = ' + LA.frac(st.l));
            else rL.set(st.type === 'swap' ? '换行' : '—');
            let say;
            if (st.type === 'start') say = PRE[key].say;
            else if (st.type === 'swap') say = '主元' + (PRE[key].mode === 'partial' ? '不是这一列里绝对值最大的' : '是 0') + '：交换第 ' + (st.k + 1) + '、' + (st.p + 1) + ' 行。$P$ 记下这次交换，$L$ 里已经填好的乘数跟着各自的行一起换。';
            else say = '$\\ell_{' + (st.i + 1) + (st.k + 1) + '}=' + tn(st.num) + '\\div' + par(st.den) + '=' + tn(st.l) + '$：' + (st.l === 0 ? '这一格本来就是 0，不用消；' : '第 ' + (st.i + 1) + ' 行减去第 ' + (st.k + 1) + ' 行的 $' + tn(st.l) + '$ 倍' + (st.l < 0 ? '（即加上 $' + tn(-st.l) + '$ 倍）' : '') + '，') + '这个乘数飞进 $L$ 的 $(' + (st.i + 1) + ',' + (st.k + 1) + ')$ 位置。';
            if (s === K) {
              const PA = st.P.map(r => R.A[r]), LU = LA.mul(st.L.map(r => r.map(v => v || 0)), st.U);
              const ok = PA.every((r, a) => r.every((v, b) => Math.abs(v - LU[a][b]) < 1e-9));
              rV.set(ok ? (R.swapped ? 'PA = LU ✓' : 'LU = A ✓') : '✗');
              say += ' **分解完成**：' + (R.swapped ? '$PA=LU$。' : '$A=LU$——把 $L$ 和 $U$ 乘回去，正好是 $A$。');
              if (!done) { done = true; ctx.award('a6-lu'); }
            } else rV.set('—');
            F.setCaption(say);
            bNext.disabled = s >= K;
            p.request();
          }
          go(0);

          /* ---- 图二：换一个 b，只做前代与回代 ---- */
          const BS = [[2, 6, 3], [0, -6, -9]];
          let bi = 0, bv = BS[0], rv = 0, nN = 1000;
          const F2 = W.figure(S2.fig, { title: '换一个 $\\vec b$：只做前代、回代', legend: [['gold', '未知'], ['violet', '右边']] });
          const box = mat('big');
          box.style.fontSize = '17px';
          F2.body.appendChild(box);
          const bStep = W.btn('下一步', () => { if (rv < 6) { rv++; upd2(); } }, { small: true, kind: 'primary', icon: 'step' });
          const bNew = W.btn('换一个 $\\vec b$', () => {
            bi++;
            if (bi < BS.length) bv = BS[bi];
            else { const x = [0, 1, 2].map(() => Math.floor(Math.random() * 7) - 3); bv = LA.mv(AL, x); }
            rv = 0; upd2();
          }, { small: true, icon: 'refresh' });
          const sn = W.slider({ label: '$n$', min: 10, max: 1e5, log: true, value: nN, fmt: v => (v >= 1e4 ? U.sig(v / 1e4, 3) + ' 万' : U.fmt(Math.round(v), 0)), onInput: v => { nN = Math.round(v); upd2(); } });
          F2.controls.append(bStep, bNew, sn);
          const ro2 = W.readouts(S2.fig);
          const rC = W.readout('这个 $\\vec b$ 的乘除', { parent: ro2, color: 'gold' });
          const rN = W.readout('$n$ 元：每个新 $\\vec b$', { parent: ro2 });
          const rF = W.readout('从头消元', { parent: ro2 });
          const rX = W.readout('快了', { parent: ro2, color: 'gold' });
          const COST = [0, 0, 1, 3, 4, 6, 9];
          function upd2() {
            const y = [], x = [];
            y[0] = bv[0]; y[1] = bv[1] - LL[1][0] * y[0]; y[2] = bv[2] - LL[2][0] * y[0] - LL[2][1] * y[1];
            x[2] = y[2] / UU[2][2]; x[1] = (y[1] - UU[1][2] * x[2]) / UU[1][1]; x[0] = (y[0] - UU[0][1] * x[1] - UU[0][2] * x[2]) / UU[0][0];
            const yk = [0, 1, 2].map(i => (rv > i ? y[i] : null)), xk = [0, 1, 2].map(i => (rv >= 6 - i ? x[i] : null));
            const vec = (v, mac) => mac + '{\\begin{bmatrix}' + v.map(a => (a == null ? '\\,?\\,' : tn(a))).join('\\\\') + '\\end{bmatrix}}';
            box.innerHTML = U.tex('\\begin{aligned}L\\cx{\\vec y}=\\cb{\\vec b}:&\\quad' + LA.texMat(LL) + vec(yk, '\\cx') + '=' + vec(bv, '\\cb') + '\\\\[6pt]U\\cx{\\vec x}=\\cb{\\vec y}:&\\quad' + tm(UU) + vec(xk, '\\cx') + '=' + vec(yk, '\\cb') + '\\end{aligned}', true);
            const T = [
              '前代从第一行开始：$L$ 的对角线是 1，$y_1=b_1$。按"下一步"。',
              '$y_1=b_1=' + tn(bv[0]) + '$（不用乘）。',
              '$y_2=b_2-\\ell_{21}y_1=' + tn(bv[1]) + '-2\\cdot' + par(y[0]) + '=' + tn(y[1]) + '$（1 次乘法）。',
              '$y_3=b_3-\\ell_{31}y_1-\\ell_{32}y_2=' + tn(bv[2]) + '-(-1)\\cdot' + par(y[0]) + '-2\\cdot' + par(y[1]) + '=' + tn(y[2]) + '$。前代完成，$\\vec y$ 成了回代的右边。',
              '回代从最后一行开始：$x_3=y_3/u_{33}=' + tn(y[2]) + '/1=' + tn(x[2]) + '$。',
              '$x_2=(y_2-u_{23}x_3)/u_{22}=(' + tn(y[1]) + '-(-1)\\cdot' + par(x[2]) + ')/3=' + tn(x[1]) + '$。',
              '$x_1=(y_1-u_{12}x_2-u_{13}x_3)/u_{11}=(' + tn(y[0]) + '-' + par(x[1]) + '+' + par(x[2]) + ')/2=' + tn(x[0]) + '$。共 9 次乘除 $=n^2$——$L$、$U$ 一点没重算。',
            ];
            F2.setCaption(T[rv]);
            bStep.disabled = rv >= 6;
            rC.set(COST[rv] + ' / 9');
            const nb = nN * nN, nf = nN * nN * nN / 3 + nN * nN;
            rN.set(sci(nb));
            rF.set('约 ' + sci(nf));
            rX.set('约 ' + U.sig(nf / nb, 2) + ' 倍');
          }
          upd2();
        },
      },

      /* ================= 10 应用：电路 ================= */
      {
        id: 'circuit', kind: 'world', tag: '电路', title: '电路里的电流',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '电路板上，电流沿着导线分岔又汇合。每条支路里的电流是多少？',
            '1845 年，还在读大学的基尔霍夫（Gustav Kirchhoff）总结出两条规律：',
          ]);
          L.ul(text, [
            '**节点**：流进一个节点的电流，等于流出的电流。',
            '**回路**：沿任意一圈回路走一周，电压的升高与降低正好抵消（电阻上的电压降 = 电流 × 电阻，欧姆定律）。',
          ]);
          U.paras(text, [
            '右图有三条支路、三个未知的电流 $\\cx{I_1},\\cx{I_2},\\cx{I_3}$（箭头是假定的方向）。上面的节点给出一个方程，左、右两圈回路各给一个：',
            '$$\\begin{cases}\\cx{I_1}+\\cx{I_2}-\\cx{I_3}=0\\\\R_1\\cx{I_1}+R_3\\cx{I_3}=\\cb{E_1}\\\\R_2\\cx{I_2}+R_3\\cx{I_3}=\\cb{E_2}\\end{cases}$$',
            '拖动滑块改变三个电阻，电流立刻重算——每拖一下，就是把这个方程组消元一遍。留意 $I_2$：它有时是负的，说明电流其实逆着箭头流，正在给右边的电池充电。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '节点和回路越多，方程越多。用电脑模拟电路的程序（例如 20 世纪 70 年代初在伯克利写成、沿用至今的 SPICE），面对的方程组可以有成千上万个未知数，核心的一步仍然是消元。' });

          const E1 = 12, E2 = 6;
          let R1 = 2, R2 = 3, R3 = 4, I = [0, 0, 0];
          const ph = [0, 0, 0];
          const xL = 1.3, xM = 5, xR = 8.7, yT = 5, yB = 1, yb = 2.1;
          const PATHS = [
            [[xM, yB], [xL, yB], [xL, yT], [xM, yT]],
            [[xM, yB], [xR, yB], [xR, yT], [xM, yT]],
            [[xM, yT], [xM, yB]],
          ];
          const plen = P => P.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - P[i][0], q[1] - P[i][1]), 0);
          const LEN = PATHS.map(plen);
          function along(P, s) {
            for (let i = 1; i < P.length; i++) {
              const a = P[i - 1], b = P[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
              if (s <= d) return [a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d];
              s -= d;
            }
            return P[P.length - 1];
          }
          function zig(p, x, y0, y1, col) {
            const pts = [[x, y0]], n = 6, d = (y1 - y0) / n;
            for (let i = 0; i < n; i++) pts.push([x + (i % 2 ? -0.2 : 0.2), y0 + d * (i + 0.5)]);
            pts.push([x, y1]);
            p.path(pts, { color: col, width: 2, glow: false });
          }
          function battery(p, x, y, c) {
            p.seg(x - 0.36, y + 0.1, x + 0.36, y + 0.1, { color: c.violet, width: 2.6 });
            p.seg(x - 0.18, y - 0.1, x + 0.18, y - 0.1, { color: c.violet, width: 4, cap: 'butt' });
          }
          const F = W.figure(fig, { title: '两个电池、三个电阻（示意）', legend: [['gold', '电流'], ['violet', '电池（右边 b）']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0.2, ymax: 5.8, equal: true, height: 290, grid: false, axes: false,
            draw(p) {
              const c = C(), wc = c.ink2, w = { color: wc, width: 1.8, glow: false };
              p.seg(xL, yT, xR, yT, w); p.seg(xL, yB, xR, yB, w);
              for (const x of [xL, xR]) {
                p.seg(x, yB, x, yb - 0.1, w); p.seg(x, yb + 0.1, x, 3.2, w); zig(p, x, 3.2, 4.3, wc); p.seg(x, 4.3, x, yT, w);
                battery(p, x, yb, c);
              }
              p.seg(xM, yT, xM, 3.6, w); zig(p, xM, 3.6, 2.4, wc); p.seg(xM, 2.4, xM, yB, w);
              p.dot(xM, yT, { color: wc, r: 3.5, glow: false }); p.dot(xM, yB, { color: wc, r: 3.5, glow: false });
              // 电流：金色小点
              PATHS.forEach((P, k) => {
                const gap = 0.55, L0 = LEN[k];
                for (let s = ((ph[k] % gap) + gap) % gap; s < L0; s += gap) { const q = along(P, s); p.dot(q[0], q[1], { color: c.gold, r: 2.6, ring: 0, glow: false, alpha: 0.9 }); }
              });
              // 假定方向
              p.arrow(xL - 0.42, 2.7, xL - 0.42, 3.5, { color: c.gold, width: 1.6, head: 7 });
              p.arrow(xR + 0.42, 2.7, xR + 0.42, 3.5, { color: c.gold, width: 1.6, head: 7 });
              p.arrow(xM - 0.42, 4.5, xM - 0.42, 3.7, { color: c.gold, width: 1.6, head: 7 });
              p.label('I₁', xL - 0.5, 3.1, { align: 'right', size: 14, color: c.gold, math: true });
              p.label('I₂', xR + 0.5, 3.1, { size: 14, color: c.gold, math: true });
              p.label('I₃', xM - 0.5, 4.1, { align: 'right', size: 14, color: c.gold, math: true });
              p.label('R₁ = ' + U.fmt(R1, 1) + ' Ω', xL + 0.32, 3.75, { size: 12, color: c.ink2 });
              p.label('R₃ = ' + U.fmt(R3, 1) + ' Ω', xM + 0.32, 3.0, { size: 12, color: c.ink2 });
              p.label('R₂ = ' + U.fmt(R2, 1) + ' Ω', xR - 0.32, 3.75, { size: 12, color: c.ink2, align: 'right' });
              p.label('E₁ = 12 V', xL + 0.45, yb, { size: 12, color: c.violet });
              p.label('E₂ = 6 V', xR - 0.45, yb, { size: 12, color: c.violet, align: 'right' });
              p.label('+', xL - 0.42, yb + 0.26, { size: 12, color: c.violet, align: 'center' });
              p.label('+', xR + 0.42, yb + 0.26, { size: 12, color: c.violet, align: 'center' });
            },
          });
          p.animate(dt => { I.forEach((v, k) => { ph[k] += v * dt * 0.7; }); });
          const mk = (lb, v, f) => W.slider({ label: lb, min: 0.5, max: 10, step: 0.5, value: v, fmt: x => U.fmt(x, 1) + ' Ω', onInput: f });
          F.controls.append(
            mk('$R_1$', R1, v => { R1 = v; upd(); }),
            mk('$R_2$', R2, v => { R2 = v; upd(); }),
            mk('$R_3$', R3, v => { R3 = v; upd(); }));
          const strip = mat();
          F.body.appendChild(strip);
          const ro = W.readouts(fig);
          const rI = [1, 2, 3].map(i => W.readout('$I_' + i + '$', { parent: ro, color: 'gold' }));
          function upd() {
            const A = [[1, 1, -1], [R1, 0, R3], [0, R2, R3]];
            I = LA.solve(A, [0, E1, E2]) || [0, 0, 0];
            strip.innerHTML = U.tex(augTex(A.map((r, i) => [...r, [0, E1, E2][i]]), { dec: 1 }) + '\\;\\Rightarrow\\;' + LA.texVec(I, '\\cx', { dec: 2 }), false);
            I.forEach((v, i) => rI[i].set(U.fmt(v, 2, { fixed: true }) + ' A'));
            const neg = I.findIndex(v => v < -1e-9);
            F.setCaption(neg === 1 ? '$I_2<0$：电流逆着箭头，倒灌进右边 6 V 的电池——它正在被充电。（数值为示意。）'
              : neg === 0 ? '$I_1<0$：电流逆着箭头，倒灌进左边的电池。'
                : '三条支路的电流都顺着箭头方向。节点上：$I_1+I_2=I_3$。');
          }
          upd();
        },
      },

      /* ================= 11 应用：交通 ================= */
      {
        id: 'traffic', kind: 'world', tag: '交通规划', title: '路网里的车流',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '城市的单行道网络里，每个路口都满足一条朴素的规律：**开进来的车 = 开出去的车**。车不会凭空消失，也不会凭空冒出来。',
            '右图是一个示意的街区：四个路口 A、B、C、D，四条单行道绕成一圈；每个路口还有一条路通向外面。外面四条路上的车流已经数过了（每小时多少辆，示意数据），里面四条路的车流 $\\cx{x_1}\\sim\\cx{x_4}$ 却不知道。每个路口一个方程：',
            '$$\\begin{cases}\\cx{x_1}-\\cx{x_4}=\\cb{a}&(A)\\\\\\cx{x_1}-\\cx{x_2}=\\cb{450}&(B)\\\\-\\cx{x_2}+\\cx{x_3}=\\cb{350}&(C)\\\\\\cx{x_3}-\\cx{x_4}=\\cb{a-100}&(D)\\end{cases}$$',
            '四个方程、四个未知数，看上去刚好。可是消元到最后，第四行变成了 $0=0$——它什么也没说。原来第四个方程是多余的：它等于 (A) − (B) + (C)。',
            '于是解有无穷多组：$\\cx{x_4}$ 可以随便取（叫**自由变量**），其余三个跟着它定下来。拖动第二个滑块试试，每个路口照样进出平衡。',
            '道理也看得见：一群车绕着街区转圈，只会让里面四条路的车流一起变多，外面的计数一点不变。要知道全部车流，必须**再在里面的一条路上数一次**。',
            '单行道不能倒着开，车流不能是负数——这又把 $x_4$ 限制在一个范围里。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '方程的个数不等于有用信息的个数。消元会把多余的方程变成 $0=0$，暴露出来；剩下几个真正起作用的方程（下一章叫"秩"），决定了还要再测几个数。如果外面的计数对不上（进的车 ≠ 出的车），最后一行会变成 $0=$ 一个不为 0 的数：**无解**——那一定是哪里数错了。' });

          let a = 500, x4 = 150;
          const Pn = { A: [2.4, 4.4], B: [7.6, 4.4], C: [7.6, 1.1], D: [2.4, 1.1] };
          const ST = [['A', 'B', 0], ['B', 'C', 1], ['C', 'D', 2], ['D', 'A', 3]];
          const EXT = [[[0, 4.4], Pn.A, 'a'], [Pn.B, [7.6, 6.1], 'b'], [[10, 1.1], Pn.C, 'c'], [Pn.D, [2.4, -0.6], 'd']];
          let tt = 0;
          const flows = () => { const x1 = a + x4; return [x1, x1 - 450, x1 - 100, x4]; };
          const extF = () => [a, 450, 350, a - 100];
          const F = W.figure(fig, { title: '一个街区的车流（示意）', legend: [['gold', '里面的车流（未知）'], ['violet', '外面的计数（已知）']] });
          function road(p, P, Q, f, col, lbl) {
            const c = C();
            p.seg(P[0], P[1], Q[0], Q[1], { color: Theme.a('axis', 0.55), width: 13, glow: false, cap: 'butt' });
            const L0 = Math.hypot(Q[0] - P[0], Q[1] - P[1]), ux = (Q[0] - P[0]) / L0, uy = (Q[1] - P[1]) / L0;
            if (f > 0.5) {
              const gap = U.clamp(180 / f, 0.18, 2.5), off = (tt * 0.8) % gap;
              for (let s = off + 0.35; s < L0 - 0.35; s += gap) p.dot(P[0] + ux * s, P[1] + uy * s, { color: col, r: 3, ring: 0, glow: false });
            }
            const mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2;
            p.arrow(mx - ux * 0.3, my - uy * 0.3, mx + ux * 0.3, my + uy * 0.3, { color: f < 0 ? c.accent : c.ink, width: 1.4, head: 8, alpha: 0.8, glow: false });
            const nx = -uy, ny = ux;
            p.label(lbl, mx + nx * 0.55, my + ny * 0.55, { align: 'center', size: 12.5, color: f < 0 ? c.accent : col, bg: true, mono: true });
          }
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 10.3, ymin: -0.9, ymax: 6.4, equal: true, height: 310, grid: false, axes: false,
            draw(p) {
              const c = C(), X = flows(), E = extF();
              EXT.forEach(([P, Q], i) => road(p, P, Q, E[i], c.violet, ['a = ', '', '', ''][i] + U.fmt(E[i], 0)));
              ST.forEach(([u, v, i]) => road(p, Pn[u], Pn[v], X[i], c.gold, 'x' + '₁₂₃₄'[i] + ' = ' + U.fmt(X[i], 0)));
              Object.keys(Pn).forEach(key => {
                const q = Pn[key];
                p.dot(q[0], q[1], { color: c.ink2, r: 9, ring: 0, glow: false, alpha: 0.9 });
                p.label(key, q[0], q[1], { align: 'center', size: 11.5, color: c.panel, weight: '700' });
              });
              if (X.some(v => v < 0)) p.labelPx('有车流是负的：单行道上车不能倒着开', p.W / 2, p.H - 14, { align: 'center', size: 12.5, color: c.accent, bg: true });
            },
          });
          p.animate((dt, t) => { tt = t; });
          const sa = W.slider({ label: 'A 口进来 $a$', min: 300, max: 800, step: 10, value: a, color: 'violet', fmt: v => U.fmt(v, 0), onInput: v => { a = v; upd(); } });
          const s4 = W.slider({ label: '再数一条 $x_4$', min: 0, max: 600, step: 10, value: x4, color: 'gold', fmt: v => U.fmt(v, 0), onInput: v => { x4 = v; upd(); } });
          F.controls.append(sa, s4);
          F.setCaption('A 口进来的车多了，D 口出去的车也跟着多（$a-100$），否则进出对不上。$x_4$ 是自由的：外面的计数定不下它。');
          const strip = mat();
          F.body.appendChild(strip);
          const ro = W.readouts(fig);
          const rx = [0, 1, 2].map(i => W.readout('$x_' + (i + 1) + '$', { parent: ro, color: 'gold' }));
          const rr = W.readout('$x_4$ 能取', { parent: ro });
          function upd() {
            const M = [[1, 0, 0, -1, a], [1, -1, 0, 0, 450], [0, -1, 1, 0, 350], [0, 0, 1, -1, a - 100]];
            const E = LA.elim(M);
            strip.innerHTML = U.tex('\\text{消元后}\\;' + augTex(E.M, { cols: PMAC }) + '\\;\\;\\text{最后一行：}0=0', false);
            flows().slice(0, 3).forEach((v, i) => rx[i].set(U.fmt(v, 0)));
            rr.set('≥ ' + U.fmt(Math.max(0, 450 - a), 0));
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用：天文学 ================= */
      {
        id: 'gauss', kind: 'world', tag: '天文学', title: '高斯与智神星',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1801 年元旦，意大利天文学家皮亚齐（Giuseppe Piazzi）发现了一颗新的天体——谷神星。他跟踪了大约六个星期，它就隐没在太阳的光芒里，再也找不到了。',
            '24 岁的高斯只凭这几个星期的观测，算出了它的轨道。1801 年底，天文学家在高斯预报的位置附近，重新找到了它。',
            '1802 年，奥伯斯（Heinrich Olbers）又发现了智神星（Pallas）。高斯花了好几年计算它的轨道：根据 1803—1809 年的观测列出 12 个方程，要定出轨道的 6 个参数。',
            '1810 年，他把这项计算写成论文（次年刊出）。为了把这样的方程组算得又快又不出错，他设计了一套简洁的记号和整齐的计算格式。此后一百多年，测量员和天文学家都照着这套格式手算方程组，这个方法渐渐被叫作"高斯消元"——高斯自己只管它叫"普通的消元"。',
            '右图是一个大大简化的示意：把小行星在天上的某个坐标随时间的变化近似成 $y=\\cx{a}+\\cx{b}t+\\cx{c}t^2$。三次观测给出三个方程、三个未知数，消元定出 $a,b,c$，再预报 60 天后它从太阳附近出来时在哪里。',
            '拖动三个紫色的观测点。留意右边的预报：观测只挪一点点，预报就挪很多——为了对付观测误差，高斯用上了最小二乘法。误差怎样被放大，是下一章的话题。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '每一次观测是一个方程，每一个要定的参数是一个未知数。观测越多、参数越多，方程组就越大。天文学家和测量员，是最早大量手算方程组的人。' });

          const T = [0, 1, 2], TP = 6;
          let Y = [1.0, 2.2, 3.0];
          const coef = () => LA.solve(T.map(t => [1, t, t * t]), Y);
          const F = W.figure(fig, { title: '三次观测定一条曲线（示意）', legend: [['violet', '观测与预报'], ['blue', '$y=a+bt+ct^2$']] });
          const p = new Plot(F.body, {
            xmin: -0.5, xmax: 6.8, ymin: -2.5, ymax: 6.5, height: 300, xlabel: 't', ylabel: 'y', xstep: 1, ystep: 2,
            xfmt: v => U.fmt(v * 10, 0) + '天',
            draw(p) {
              const c = C(), K = coef();
              p.rect(2.5, p.v.ymin, 3, p.v.ymax - p.v.ymin, { fill: Theme.a('gold', 0.07), stroke: false });
              p.labelPx('在太阳附近，看不见', p.X(4), 16, { align: 'center', size: 11.5, color: Theme.a('gold', 0.85) });
              if (K) {
                const f = t => K[0] + K[1] * t + K[2] * t * t;
                p.fn(f, { color: c.blue, width: 2.4, from: -0.3, to: 6.6 });
                const yp = f(TP);
                p.seg(TP, 0, TP, U.clamp(yp, p.v.ymin, p.v.ymax), { color: Theme.a('violet', 0.6), width: 1, dash: [4, 4] });
                if (yp > p.v.ymin && yp < p.v.ymax) { p.hole(TP, yp, { color: c.violet, r: 7 }); p.label('预报', TP, yp, { dx: -12, dy: -14, align: 'right', size: 12.5, color: c.violet, bg: true }); }
                else p.labelPx('预报跑出画面了', p.X(TP), yp > p.v.ymax ? 32 : p.H - 26, { align: 'right', size: 12, color: c.violet, bg: true });
              }
            },
          });
          T.forEach((t, i) => p.handle({ get: () => [t, Y[i]], set: (x, y) => { Y[i] = U.clamp(Math.round(y * 20) / 20, -1.5, 5.5); upd(); }, color: 'violet' }));
          const again = W.btn('回到原来的观测', () => { Y = [1.0, 2.2, 3.0]; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(again);
          const strip = mat();
          F.body.appendChild(strip);
          const ro = W.readouts(fig);
          const rK = ['a', 'b', 'c'].map(s => W.readout('$' + s + '$', { parent: ro, color: 'gold' }));
          const rP = W.readout('60 天后的预报', { parent: ro, color: 'violet' });
          function upd() {
            const M = T.map((t, i) => [1, t, t * t, Y[i]]);
            const E = LA.elim(M), K = E.x;
            strip.innerHTML = U.tex(augTex(M, { dec: 2 }) + '\\;\\to\\;' + augTex(E.M, { dec: 2 }), false);
            K.forEach((v, i) => rK[i].set(U.fmt(v, 2, { fixed: true })));
            rP.set(U.fmt(K[0] + K[1] * TP + K[2] * TP * TP, 2, { fixed: true }));
            p.request();
          }
          upd();
        },
      },

      /* ================= 13 应用：超级计算机 ================= */
      {
        id: 'linpack', kind: 'world', tag: '超级计算机', title: '排名超级计算机的方法',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '怎样比较两台超级计算机谁更快？1993 年起，全球超级计算机榜单 TOP500 每年发布两次，排名靠的是 LINPACK 测试：让计算机用消元法解一个巨大的稠密方程组（几乎每个系数都不为 0），看它每秒做多少次运算。',
            '消元一个 $n$ 元方程组要多少次运算？消第一列时，下面 $n-1$ 行每行要改大约 $n$ 个数，每个数一次乘法、一次减法；消第二列时少一点……加起来大约是',
          ]);
          W.keybox(text, { title: '消元的运算量', tex: '\\text{运算次数}\\approx\\tfrac23\\,n^3', note: '未知数多 10 倍，运算多 1000 倍。回代只要大约 $n^2$ 次，相比之下可以忽略。' });
          U.paras(text, [
            '拖动滑块改变 $n$，看看要算多久。速度取示意的量级：笔记本每秒约 $10^{11}$ 次，最快的超级计算机每秒约 $10^{18}$ 次。',
            '1993 年第一份榜单的冠军（美国洛斯阿拉莫斯国家实验室的 CM-5）每秒约 $6\\times10^{10}$ 次；2024 年 11 月登顶的 El Capitan，2025 年测得每秒约 $1.8\\times10^{18}$ 次——三十多年快了约三千万倍。',
            '也可以在你自己的电脑上真的跑一次：按"在浏览器里试试"，这一页会用 JavaScript 消元一个 400 元的方程组，量一量你的浏览器每秒做多少次运算。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '从天气预报、飞机设计到训练人工智能，许多大型计算最后都归结为解线性方程组。消元的每一步只是加减乘除，难的是数量——所以人们比的，就是谁做得更快。' });

          const LAP = 1e11, SUPER = 1.8e18;
          let n = 1000;
          const ops = m => (2 / 3) * m * m * m;
          const F = W.figure(fig, { title: '要算多久（对数坐标）', legend: [['gold', '笔记本（示意 10¹¹ 次/秒）'], ['blue', '超级计算机（10¹⁸）']] });
          const REF = [[0, '1 秒'], [Math.log10(3600), '1 小时'], [Math.log10(86400), '1 天'], [Math.log10(3.156e7), '1 年']];
          const p = new Plot(F.body, {
            xmin: 0.7, xmax: 7.4, ymin: -12, ymax: 10.5, height: 300, xstep: 1, ystep: 4, xlabel: 'n', ylabel: '秒',
            xfmt: v => '10' + SUP(v), yfmt: v => '10' + SUP(v),
            draw(p) {
              const c = C();
              REF.forEach(([y, t]) => { p.hline(y, { color: Theme.a('ink2', 0.35), dash: [3, 5] }); p.label(t, p.v.xmin, y, { dx: 34, dy: -9, size: 11, color: c.muted }); });
              const lt = (x, sp) => Math.log10(2 / 3) + 3 * x - Math.log10(sp);
              p.fn(x => lt(x, LAP), { color: c.gold, width: 2.4 });
              p.fn(x => lt(x, SUPER), { color: c.blue, width: 2.4 });
              const x = Math.log10(n);
              p.vline(x, { color: Theme.a('ink2', 0.6), dash: [4, 4] });
              p.dot(x, lt(x, LAP), { color: c.gold, r: 5 });
              p.dot(x, lt(x, SUPER), { color: c.blue, r: 5 });
            },
          });
          const sn = W.slider({ label: '未知数 $n$', min: 10, max: 2e7, log: true, value: n, fmt: v => (v >= 1e4 ? U.sig(v / 1e4, 3) + ' 万' : U.fmt(Math.round(v), 0)), onInput: v => { n = v; upd(); } });
          const bTry = W.btn('在浏览器里试试', () => bench(), { small: true, icon: 'playbtn' });
          F.controls.append(sn, bTry);
          const ro = W.readouts(fig);
          const rO = W.readout('运算次数', { parent: ro });
          const rMem = W.readout('存下矩阵要', { parent: ro });
          const rL = W.readout('笔记本', { parent: ro, color: 'gold' });
          const rS = W.readout('超级计算机', { parent: ro, color: 'blue' });
          function bytes(b) {
            const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
            let i = 0; while (b >= 1000 && i < u.length - 1) { b /= 1000; i++; }
            return U.sig(b, 2) + ' ' + u[i];
          }
          function upd() {
            const m = Math.round(n);
            rO.set(sci(ops(m)));
            rMem.set(bytes(8 * m * m));
            rL.set(human(ops(m) / LAP));
            rS.set(human(ops(m) / SUPER));
            p.request();
          }
          let benched = false;
          function bench() {
            const N = 400, A = new Float64Array(N * (N + 1));
            for (let i = 0; i < A.length; i++) A[i] = Math.random() - 0.5;
            for (let i = 0; i < N; i++) A[i * (N + 1) + i] += N;       // 对角占优：不用换行
            const t0 = performance.now();
            for (let k = 0; k < N; k++) {
              const pk = A[k * (N + 1) + k];
              for (let i = k + 1; i < N; i++) {
                const f = A[i * (N + 1) + k] / pk, ri = i * (N + 1), rk = k * (N + 1);
                for (let j = k; j <= N; j++) A[ri + j] -= f * A[rk + j];
              }
            }
            const dt = Math.max(1e-3, (performance.now() - t0) / 1000), rate = ops(N) / dt;
            const html = '消元 400 个未知数用了 **' + U.fmt(dt * 1000, 0) + ' 毫秒**，约每秒 $' + sci(rate).replace(/×10<sup>(.*)<\/sup>/, '\\times10^{$1}').replace('−', '-') + '$ 次运算。照这个速度，$n=$ 一百万要 ' + human(ops(1e6) / rate) + '。';
            if (!benched) { benched = true; more(ctx, text, W.callout(null, { kind: 'good', title: '你的浏览器', text: html })); }
            else ctx.toast(U.md('这一次：' + U.fmt(dt * 1000, 0) + ' 毫秒'));
          }
          upd();
        },
      },

      /* ================= 14 高观点：克拉默法则 ================= */
      {
        id: 'cramer', kind: 'deep', title: '克拉默法则为什么不实用',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S2 = L.split(body);
          W.why(text, { title: '有没有现成的公式？', text: '1750 年，瑞士数学家克拉默（Gabriel Cramer）给出了线性方程组的"公式解"：每个未知数都是两个行列式之比。**有了公式，为什么还要一步步消元？**' });
          W.keybox(text, {
            title: '克拉默法则（两个未知数）', tex: '\\cx{x}=\\frac{\\det[\\,\\cb{\\vec b}\\;\\;\\cj{\\vec a_2}\\,]}{\\det[\\,\\ci{\\vec a_1}\\;\\;\\cj{\\vec a_2}\\,]},\\qquad \\cx{y}=\\frac{\\det[\\,\\ci{\\vec a_1}\\;\\;\\cb{\\vec b}\\,]}{\\det[\\,\\ci{\\vec a_1}\\;\\;\\cj{\\vec a_2}\\,]}',
            note: '把第 $i$ 列换成右边的 $\\vec b$，算行列式，再除以原来的行列式。麦克劳林 1748 年出版的遗著里已经写出了两三个未知数的情形。',
          });
          U.paras(text, [
            '它为什么对？看第一张图。$\\cx{x}\\ci{\\vec a_1}$ 与 $\\cj{\\vec a_2}$ 围成的平行四边形（金色虚线），面积是 $\\cx{x}\\cdot\\det A$。',
            '把它的一条边 $x\\vec a_1$ 换成 $\\cb{\\vec b}=x\\vec a_1+y\\vec a_2$，相当于把平行四边形沿着 $\\vec a_2$ 的方向推斜——底和高都没变，面积不变（第五章）。所以 $\\det[\\vec b\\;\\vec a_2]=x\\det A$。拖动紫色的 $\\vec b$，两块面积始终相等。',
          ]);
          U.paras(S2.text, [
            '漂亮，可是贵。一个 $n$ 阶行列式按定义展开有 $n!$ 项，每项是 $n$ 个数相乘；克拉默法则要算 $n+1$ 个这样的行列式。$n=20$ 时，$20!\\approx2.4\\times10^{18}$——消元却只要几千次运算。',
            '拖动右图的滑块比一比。两三个未知数时，克拉默法则和消元差不多快；到了十几个，差距就变成天文数字。',
          ]);
          W.callout(S2.text, { kind: 'deep', title: '公式好看，不等于算得快', text: '行列式本身也能用消元来算（化成三角形后把对角线相乘），这样克拉默法则就不再是天文数字，但仍要多花大约 $n$ 倍的功夫。所以克拉默法则主要用来**推理**——比如看出解怎样随着系数变化；真要算，交给消元。' });

          /* ---- 图一：面积之比 ---- */
          const a1 = [2, 1], a2 = [-1, 1];
          let b = [1, 5], which = 'x';
          const dA = a1[0] * a2[1] - a1[1] * a2[0];
          const F1 = W.figure(fig, { title: '未知数 = 两块面积之比', legend: [['blue', '$\\det A$'], ['violet', '换进 $\\vec b$ 之后'], ['gold', '$x\\vec a_1$ 那块']] });
          const pg = (p, u, v, o) => p.poly([[0, 0], u, [u[0] + v[0], u[1] + v[1]], v], o);
          const p1 = new Plot(F1.body, {
            xmin: -3, xmax: 5.5, ymin: -1.2, ymax: 6.4, equal: true, height: 380,
            draw(p) {
              const c = C(), s = LA.solve([[a1[0], a2[0]], [a1[1], a2[1]]], b);
              pg(p, a1, a2, { fill: Theme.a('blue', 0.28), color: Theme.a('blue', 0.8), width: 1.2, glow: false });
              if (which === 'x') {
                pg(p, b, a2, { fill: Theme.a('violet', 0.2), color: Theme.a('violet', 0.8), width: 1.2, glow: false });
                pg(p, LA.scale(a1, s[0]), a2, { color: c.gold, width: 1.6, dash: [5, 4], glow: false });
              } else {
                pg(p, a1, b, { fill: Theme.a('violet', 0.2), color: Theme.a('violet', 0.8), width: 1.2, glow: false });
                pg(p, a1, LA.scale(a2, s[1]), { color: c.gold, width: 1.6, dash: [5, 4], glow: false });
              }
              p.vec(0, 0, a1[0], a1[1], { color: c.green, width: 3 });
              p.vec(0, 0, a2[0], a2[1], { color: c.accent, width: 3 });
              p.vec(0, 0, b[0], b[1], { color: c.violet, width: 2.6 });
              p.label('b', b[0], b[1], { dx: 10, dy: -12, size: 15, color: c.violet, math: true, bg: true });
            },
          });
          p1.handle({ get: () => b, set: (x, y) => { b = [U.clamp(Math.round(x * 4) / 4, -2.5, 5), U.clamp(Math.round(y * 4) / 4, -1, 6)]; upd1(); }, color: 'violet' });
          const segW = W.seg([{ label: '求 $x$', value: 'x' }, { label: '求 $y$', value: 'y' }], { value: which, onChange: v => { which = v; upd1(); } });
          F1.controls.append(segW);
          const ro1 = W.readouts(fig);
          const rD = W.readout('$\\det A$', { parent: ro1, color: 'blue' });
          const rB = W.readout('', { parent: ro1, color: 'violet' });
          const rX = W.readout('', { parent: ro1, color: 'gold' });
          function upd1() {
            const db = which === 'x' ? b[0] * a2[1] - b[1] * a2[0] : a1[0] * b[1] - a1[1] * b[0];
            rD.set(U.fmt(dA, 2));
            rB.setLabel(which === 'x' ? '$\\det[\\vec b\\;\\vec a_2]$' : '$\\det[\\vec a_1\\;\\vec b]$'); rB.set(U.fmt(db, 2));
            rX.setLabel('$' + which + '$ = 两者之比'); rX.set(U.fmt(db / dA, 3));
            p1.request();
          }
          upd1();

          /* ---- 图二：运算量 ---- */
          let n = 10;
          const fact = m => { let f = 1; for (let i = 2; i <= m; i++) f *= i; return f; };
          const cram = m => (m + 1) * fact(m) * (m - 1);
          const elim = m => (2 / 3) * m * m * m + m * m;
          const LAPY = 1e11 * 3.156e7;
          const F2 = W.figure(S2.fig, { title: '乘法次数（对数坐标）', legend: [['blue', '消元'], ['accent', '克拉默（按定义）']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.3, xmax: 27, ymin: 0, ymax: 3, height: 240, grid: false, axes: false,
            draw(p) {
              const c = C();
              for (let e = 0; e <= 26; e += 2) {
                p.seg(e, 0.35, e, 2.75, { color: Theme.a('ink2', e % 6 ? 0.12 : 0.28), width: 1, glow: false });
                if (e % 6 === 0) p.label('10' + SUP(e), e, 0.35, { dy: 10, align: 'center', size: 11, color: c.muted, num: true });
              }
              const bars = [[Math.log10(elim(n)), c.blue, '消元', 2.05], [Math.log10(cram(n)), c.accent, '克拉默', 1.05]];
              bars.forEach(([v, col, t, y]) => {
                p.rect(0, y, Math.max(0.05, v), 0.55, { fill: Theme.a(col === c.blue ? 'blue' : 'accent', 0.45), color: col, width: 1.2, glow: false });
                p.label(t, Math.max(0.05, v), y + 0.27, { dx: 8, size: 12.5, color: col, bg: true });
              });
              const yr = Math.log10(LAPY);
              p.seg(yr, 0.4, yr, 2.7, { color: c.gold, width: 1.4, dash: [4, 4], glow: false });
              p.label('笔记本算一年', yr, 2.75, { dy: -8, align: 'center', size: 11, color: c.gold });
            },
          });
          const sn = W.slider({ label: '未知数 $n$', min: 2, max: 25, step: 1, value: n, decimals: 0, onInput: v => { n = Math.round(v); upd2(); } });
          F2.controls.append(sn);
          const ro2 = W.readouts(S2.fig);
          const rF = W.readout('$n!$', { parent: ro2 });
          const rC = W.readout('克拉默', { parent: ro2, color: 'accent' });
          const rE = W.readout('消元', { parent: ro2, color: 'blue' });
          const rT = W.readout('笔记本算克拉默', { parent: ro2, color: 'accent' });
          function upd2() {
            rF.set(sci(fact(n)));
            rC.set(sci(cram(n)));
            rE.set(sci(elim(n)));
            rT.set(human(cram(n) / 1e11));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 15 挑战：解方程组 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '解方程组', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五道题。前三道解方程组，答案可以写分数（如 7/2）；后两道是选择题。',
            '每道第一次就答对记一分：5 分 ✦✦✦，3–4 分 ✦✦，其余 ✦。右图画出每个方程组的行的图像，可以拖动旋转。',
          ]);
          const QS = [
            { kind: 'num', R: [[3, 2, 18], [1, 2, 10]], ask: 1, ans: 3, sol: [4, 3], hint: '两式相减，$y$ 就没了：$2x=8$。',
              ex: '①−②：$2x=8$，$x=4$；代回 ②：$4+2y=10$，$y=3$。' },
            { kind: 'num', R: [[1, 2, -1, 3], [0, 3, 1, 11], [0, 0, 2, 4]], ask: 0, ans: -1, sol: [-1, 3, 2], hint: '已经是三角形了：从最后一行开始回代，$z=2$。',
              ex: '回代：$z=2$；$3y+2=11$，$y=3$；$x+6-2=3$，$x=-1$。' },
            { kind: 'num', R: [[1, 1, 1, 6], [2, 1, -1, 1], [1, -1, 2, 5]], ask: 0, ans: 1, sol: [1, 2, 3], hint: '② − 2×①、③ − ①，先消去 $x$。',
              ex: '② − 2×① 得 $-y-3z=-11$，③ − ① 得 $-2y+z=-1$；再消 $y$ 得 $7z=21$，$z=3$，$y=2$，$x=1$。' },
            { kind: 'mc', title: '通解', R: [[1, 2, 1, 5], [2, 4, 3, 12]], line: { p: [3, 0, 2], v: [-2, 1, 0] },
              q: '把增广矩阵化成行最简形，写出方程组 $\\begin{cases}x+2y+z=5\\\\2x+4y+3z=12\\end{cases}$ 的全部解：',
              options: ['$\\vec x=(3,0,2)+t(-2,1,0)$', '$\\vec x=(3,0,2)+t(2,1,0)$', '只有一个解 $(1,1,2)$', '$\\vec x=(5,0,0)+t(-2,1,0)$'], answer: 0,
              explain: '② − 2×① 得 $z=2$；再 ① − ② 得 $x+2y=3$。RREF 是 $\\left[\\begin{array}{ccc|c}1&2&0&3\\\\0&0&1&2\\end{array}\\right]$，$y$ 是自由变量。记 $y=t$：$x=3-2t$，$z=2$。$(1,1,2)$ 确实是一个解（$t=1$），但不是全部——两个平面交于一条直线。' },
            { kind: 'mc', R: [[2, 1, 1, 4], [1, -1, 2, 2], [1, 2, -1, 4]],
              q: '消元到最后，增广矩阵的最后一行变成 $\\left[\\begin{array}{ccc|c}0&0&0&2\\end{array}\\right]$。这个方程组——',
              options: ['无解', '有唯一解', '有无穷多解', '解是 $z=2$'], answer: 0,
              explain: '最后一行说的是 $0x+0y+0z=2$，也就是 $0=2$——不可能。方程组**无解**。右图就是这样的三个平面：两两相交，却没有公共点。' },
          ];
          const view = { yaw: -0.8, pitch: 0.38 };
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '', legend: [['green', '①'], ['accent', '②'], ['blue', '③'], ['gold', '解']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            height: 380, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), q = QS[qi];
              if (q.R[0].length === 3) {
                // 二维：两条直线（自己换算成像素坐标）
                const v = { xmin: -1, xmax: 8, ymin: -1, ymax: 9 };
                const sc = Math.min(p.W / (v.xmax - v.xmin), p.H / (v.ymax - v.ymin));
                const ox = p.W / 2 - sc * (v.xmin + v.xmax) / 2, oy = p.H / 2 + sc * (v.ymin + v.ymax) / 2;
                const X = x => p.ix(ox + sc * x), Y = y => p.iy(oy - sc * y);
                const wx0 = Math.floor(-ox / sc), wx1 = Math.ceil((p.W - ox) / sc), wy0 = Math.floor((oy - p.H) / sc), wy1 = Math.ceil(oy / sc);
                for (let g = wx0; g <= wx1; g++) p.seg(X(g), Y(wy0), X(g), Y(wy1), { color: g ? c.grid : c.axis, width: 1, glow: false, alpha: g ? 0.9 : 1 });
                for (let g = wy0; g <= wy1; g++) p.seg(X(wx0), Y(g), X(wx1), Y(g), { color: g ? c.grid : c.axis, width: 1, glow: false, alpha: g ? 0.9 : 1 });
                for (let g = 2; g <= 8; g += 2) { p.labelPx(String(g), ox + sc * g, oy + 12, { align: 'center', size: 11, color: c.muted, num: true }); p.labelPx(String(g), ox - 8, oy - sc * g, { align: 'right', size: 11, color: c.muted, num: true }); }
                q.R.forEach((r, i) => {
                  const [a, b2, d] = r, x0 = v.xmin - 2, x1 = v.xmax + 2;
                  p.seg(X(x0), Y((d - a * x0) / b2), X(x1), Y((d - a * x1) / b2), { color: c[PCOL[i]], width: 2.4 });
                  const xl = i ? 7 : 1.2;
                  p.labelPx(CIRC[i], ox + sc * xl, oy - sc * ((d - a * xl) / b2) - 14, { align: 'center', size: 14, color: c[PCOL[i]], bg: true });
                });
                if (shown) { p.dot(X(q.sol[0]), Y(q.sol[1]), { color: c.gold, r: 6 }); p.labelPx('(' + q.sol.join(', ') + ')', ox + sc * q.sol[0] + 10, oy - sc * q.sol[1] - 14, { size: 12.5, color: c.gold, bg: true, mono: true }); }
                return;
              }
              const ctr = q.sol || (q.line && q.line.p) || [1, 1, 1];
              const cam = planes3(p, q.R, { view, center: ctr, fit: 2.9, s: 2.2, axes: false });
              if (shown && q.sol) LA.dot3(p, cam, ...q.sol, { color: c.gold, r: 6 });
              if (shown && q.line) { const d = LA.scale(q.line.v, 2.1 / LA.norm(q.line.v)); LA.line3(p, cam, [LA.sub(q.line.p, d), LA.add(q.line.p, d)], { color: c.gold, width: 4, alpha: 0.95 }); }
              p.labelPx('拖动旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view, { minPitch: -0.8 });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function sysTex(q) { return '\\begin{cases}' + q.R.map(r => eqTex(r)).join('\\\\') + '\\end{cases}'; }
          function load(i) {
            qi = i; shown = false;
            if (QS[i].kind === 'mc' && !QS[i].line) { view.yaw = -0.74; view.pitch = -0.56; } else if (QS[i].line) { view.yaw = -0.5; view.pitch = 0.3; }
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'z6-q' });
            if (q.kind === 'num') {
              L.p(box, '**' + (i + 1) + '.**　$' + sysTex(q) + '$');
              let wrong = 0;
              const v = ['x', 'y', 'z'][q.ask];
              W.numInput(box, {
                label: '$\\cx{' + v + '}=$', answer: q.ans, tol: 1e-6, placeholder: '如 7/2',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + q.hint : '答案是 $' + tn(q.ans) + '$'); },
                onResult: (ok, val, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              L.p(box, '**' + (i + 1) + '.**　' + (q.title || '概念题'));
              W.quiz(box, { q: q.q, options: q.options, answer: q.answer, explain: q.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            shown = true; p.request();
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            const q = QS[i], els = [];
            if (q.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: q.ex }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, ask(i)); }
          function result() {
            const stars = score >= 5 ? 3 : score >= 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '五题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '消元和回代，已经用得很顺手了。' : '先消成三角形，再从下往上回代——再做一遍，熟能生巧。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 16 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：一行一行消去',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到手机定位。第八章会讲到：5 颗卫星的距离两两相减，变成一个 4 元一次方程组，未知数是你的位置 $(\\cx{x},\\cx{y},\\cx{z})$ 和手机的钟差 $\\cx{b}$。',
              '它的系数是一串带小数的数，看上去吓人。可消元不在乎数字好不好看：**四个未知数也一样**——从上往下消成三角形，再从下往上回代，全程只用加、减、乘、除。',
              '下面就是那个方程组（单位：千公里，第八章的示意数据）。按"消一步"，看它一行一行被消去。',
            ],
            extra(text) {
              const G = LA.GPS.linear(), M0 = G.A.map((r, i) => [...r, G.y[i]]);
              const E = LA.elim(M0), K = E.steps.length;
              let s = 0;
              const F = W.figure(text, { title: 'GPS 的 4×4 方程组', class: 'z6-gps' });
              const box = mat('gps');
              F.body.appendChild(box);
              const b1 = W.btn('消一步', () => go(s + 1), { kind: 'primary', small: true, icon: 'step' });
              const b2 = W.btn('全部', () => go(K + 1), { small: true });
              const b3 = W.btn('重来', () => go(0), { small: true, kind: 'quiet', icon: 'refresh' });
              F.controls.append(b1, b2, b3);
              let mul = 0;
              function go(i) {
                s = U.clamp(i, 0, K + 1);
                const M = s === 0 ? M0 : E.steps[Math.min(s, K) - 1].after;
                mul = 0;
                for (let k = 0; k < Math.min(s, K); k++) mul += 5 - E.steps[k].j;
                const sol = s > K ? '\\;\\Rightarrow\\;' + LA.texVec(E.x, '\\cx', { dec: 3 }) : '';
                box.innerHTML = U.tex(augTex(M, { dec: 3, labels: true, dim: s >= 1 && s <= K ? [0, 1, 2, 3].filter(r => r !== E.steps[s - 1].i) : [] }) + sol, true);
                F.setCaption(s === 0 ? '竖线左边四列：$x$、$y$、$z$、$b$ 的系数；右边紫色是 $\\vec b$。'
                  : s <= K ? '第 ' + s + ' / ' + K + ' 步：' + E.steps[s - 1].text + '（亮着的是刚改过的行）。到这里一共做了约 ' + mul + ' 次乘法、' + mul + ' 次减法。'
                    : '回代得到 $(\\cx{x},\\cx{y},\\cx{z},\\cx{b})$。$b\\approx0.18$ 千公里，除以光速约 0.6 毫秒——那是手机钟的误差；$(x,y,z)$ 就是你的位置。它在地球上的哪里？第八章揭晓。');
                b1.disabled = s > K;
              }
              go(0);
            },
            notes: [
              '方程组的**行的图像**：每个方程是一条直线（三元时是平面），解是公共点——交于一点、无解、无穷多解。',
              '**列的图像**：$x\\ci{\\vec a_1}+y\\cj{\\vec a_2}=\\cb{\\vec b}$，用几列凑出右边；**矩阵**：$A\\cx{\\vec x}=\\cb{\\vec b}$。',
              '**三种行变换**：交换两行、一行乘非零数、一行加另一行的倍数。都能倒回去，所以解不变；平面绕着交线转，交点不动。',
              '**消元与回代**：逐列选主元（主元为 0 就换行），消成三角形，再从下往上回代。$n$ 元约要 $\\tfrac23n^3$ 次运算。',
              '《九章算术》"方程"章（约公元 1 世纪）用算筹"遍乘直除"，比高斯早约一千七百年；高斯（1810，智神星）的记号让它成了标准算法。',
              '消到最后出现 $0=0$：有多余的方程，解有无穷多（自由变量）；出现 $0=$ 非零数：无解。',
              '**行阶梯形与行最简形**：主元、主元列、自由变量；每个矩阵的 RREF 唯一，秩 = 主元个数。$\\vec b$ 列有主元 ⇔ 无解；否则 $\\vec x=\\vec x_p+t_1\\vec v_1+\\cdots+t_k\\vec v_k$（特解 + 齐次解）。',
              '**初等矩阵**：左乘 $E$ = 做一次行变换，消元 $=E_k\\cdots E_1A=U$。**LU 分解** $A=LU$（换行时 $PA=LU$）：分解一次约 $\\tfrac13n^3$ 次乘除，每个新的 $\\vec b$ 只要 $n^2$ 次；对称正定时 $A=LL^{\\mathsf T}$（楚列斯基）。',
              '克拉默法则写得出公式，却要 $n!$ 量级的运算；TOP500 用解方程组的速度给超级计算机排名。',
            ],
            next: '下一章：倒回去。消元总能走到底吗？主元是 0、换行也救不回来时会怎样？——逆矩阵、秩，以及测距误差怎样传进你的位置。',
          });
        },
      },
    ],
  });
})();
