/* =========================================================
   《纵横》卷一 · 第五章 面积的倍数（行列式）
   ---------------------------------------------------------
   幕表：
    1 seki       叙事            两个人，两次发现
    2 area       讲解            面积放大几倍                     → 卡 a5-det
    3 proof      证明            ad − bc 从哪来
    4 sign       讲解            负的行列式                       → 卡 a5-sign
    5 zero       讲解            行列式为 0（两节：压扁 · 乘法定理） → 卡 a5-zero
    ＋ 长镜头「面积的倍数」插在 zero 之后（js/v1/films/f5-det.js）
    7 volume     讲解            三维：体积的倍数                 → 卡 a5-vol
    8 cofactor   讲解            按一行展开（余子式、拉普拉斯展开、三角矩阵） → 卡 a5-lap
    9 rowdet     讲解            用消元算行列式（两节：三条性质与消元 · 运算量 n! 对 ⅔n³） → 卡 a5-row
   10 leibniz    高观点          排列与 n! 项（两节：车与排列 · 列举全部 24 项） → 卡 a5-leib
   11 chiral     应用 · 化学      镜像分子
   12 survey     应用 · 测绘      只用坐标量出地块的面积
   13 paradox    趣题            64 = 65？
   14 economics  应用 · 经济学    两个市场同时出清
   15 dop        应用 · 导航      卫星摆得好不好（两节：两个基站 · 天空图）
   16 quiz       挑战（3 星）     行列式练习（六题，含一个 4×4）
   17 milestone  收获            里程碑：卫星摆得好不好
   色彩：î / 第一列 绿，ĵ / 第二列 朱，k̂ / 第三列 蓝；输入 x 金，输出 b 紫；
         正的面积半透明蓝，负的面积（翻面）朱；4×4 的第四列（第四维）用墨色。
   规格见 zongheng/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'a5-det', chapter: 'det', name: '行列式', formula: '\\det\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}=ad-bc', desc: '单位正方形被送成以两列为边的平行四边形；它的面积 $ad-bc$，就是变换把**每一块**面积放大的倍数。' });
  Book.card({ id: 'a5-sign', chapter: 'det', name: '负号 = 翻面', formula: '\\det A<0', desc: 'î 到 ĵ 的转向反了：平面被翻成镜像。绝对值仍是面积的倍数。' });
  Book.card({ id: 'a5-zero', chapter: 'det', name: '行列式为 0', formula: '\\det A=0\\iff\\text{压扁}', desc: '两列共线，平面塌成一条线（或一个点）；$A\\vec x=\\vec b$ 要么无解，要么无穷多解。' });
  Book.card({ id: 'a5-vol', chapter: 'det', name: '体积的倍数', formula: '\\det\\begin{bmatrix}\\vec a&\\vec b&\\vec c\\end{bmatrix}', desc: '单位立方体被送成平行六面体，3×3 行列式是它的（带符号的）体积。' });
  Book.card({ id: 'a5-lap', chapter: 'det', name: '按一行展开', formula: '\\det A=\\sum_{j=1}^{n}a_{ij}C_{ij},\\quad C_{ij}=(-1)^{i+j}M_{ij}', desc: '$M_{ij}$ 是划去第 $i$ 行、第 $j$ 列后的行列式。沿任一行、任一列展开（拉普拉斯，1772），结果都一样；挑零最多的那条线。' });
  Book.card({ id: 'a5-row', chapter: 'det', name: '用消元算行列式', formula: '\\det A=(-1)^{s}\\,u_{11}u_{22}\\cdots u_{nn}', desc: '交换两行变号，一行乘 $k$ 则乘 $k$，加另一行的倍数不变。化成上三角 $U$（交换 $s$ 次），乘对角线：约 $\\tfrac23n^3$ 次运算，而按定义展开约 $e\\cdot n!$ 次。' });
  Book.card({ id: 'a5-leib', chapter: 'det', name: '莱布尼茨公式', formula: '\\det A=\\sum_{\\sigma\\in S_n}\\operatorname{sgn}(\\sigma)\\,a_{1\\sigma(1)}\\cdots a_{n\\sigma(n)}', desc: '每一项从每行每列各取一个元素（$n$ 个互不攻击的车），符号由逆序数的奇偶决定；共 $n!$ 项。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z1-det')) {
    document.head.appendChild(el('style', { id: 'css-z1-det', text: [
      '.det-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 15px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.det-eq .katex { font-size: 1.02em; }',
      '.det-q .num-input { margin: .2em 0 .4em; }',
      '.det-q .quiz-opt .katex { font-size: .98em; }',
      '.det-lg .lg.c-muted { --c: var(--muted); }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const I2 = () => [[1, 0], [0, 1]];
  const I3 = () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const snap = v => Math.round(v * 10) / 10;
  const fx2 = v => U.fmt(v, 2, { fixed: true });
  const tn = (v, d = 1) => LA.texNum(v, { dec: d });
  const tp = (v, d = 1) => (v < -0.5 * Math.pow(10, -d) ? '(' + tn(v, d) + ')' : tn(v, d));
  const texM = (M, d = 1) => LA.texMat(M, { color: true, dec: d });
  /** ad − bc 的彩色算式 */
  const detTex = (M, d = 1) => '\\ci{' + tp(M[0][0], d) + '}\\cdot\\cj{' + tp(M[1][1], d) + '}-\\cj{' + tp(M[0][1], d) + '}\\cdot\\ci{' + tp(M[1][0], d) + '}=' + tn(det2(M), 2);
  /** 多边形的带符号面积（鞋带公式） */
  const shoelace = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const tf = (M, q) => [M[0][0] * q[0] + M[0][1] * q[1], M[1][0] * q[0] + M[1][1] * q[1]];
  const col3 = (M, j) => [M[0][j], M[1][j], M[2][j]];
  const unit = v => { const n = LA.norm(v) || 1; return v.map(x => x / n); };
  /** 带绿 î、朱 ĵ 两个手柄；lim = [lo, hi] */
  function basisHandles(p, get, set, o = {}) {
    const lo = o.lo != null ? o.lo : -3.4, hi = o.hi != null ? o.hi : 3.4;
    p.handle({ get: () => { const M = get(); return [M[0][0], M[1][0]]; }, color: 'green', onEnd: o.onEnd,
      set: (x, y) => { const M = get().map(r => r.slice()); M[0][0] = snap(U.clamp(x, lo, hi)); M[1][0] = snap(U.clamp(y, lo, hi)); set(M); } });
    p.handle({ get: () => { const M = get(); return [M[0][1], M[1][1]]; }, color: 'accent', onEnd: o.onEnd,
      set: (x, y) => { const M = get().map(r => r.slice()); M[0][1] = snap(U.clamp(x, lo, hi)); M[1][1] = snap(U.clamp(y, lo, hi)); set(M); } });
  }
  /** 一条细栏：放在图框的控件之上，显示实时算式 */
  function eqStrip(F) { const e = el('div', { class: 'det-eq' }); F.el.insertBefore(e, F.controls); return e; }
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  /** 立方体（或其像）的 12 条棱；o 传给 line3（可以带 dash） */
  function cubeEdges(p, cam, M, o) {
    const V = [];
    for (let k = 0; k < 8; k++) V.push(LA.mv(M, [k & 1, (k >> 1) & 1, (k >> 2) & 1]));
    [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
      .forEach(([a, b]) => LA.line3(p, cam, [V[a], V[b]], o));
  }
  /** 4×4 几何矩阵（每行：单位方向 + 1）的 GDOP；奇异时为 ∞ */
  function gdop(us) {
    const A = us.map(u => [u[0], u[1], u[2], 1]);
    const Q = LA.inv(LA.mul(LA.T(A), A));
    if (!Q) return Infinity;
    const tr = Q[0][0] + Q[1][1] + Q[2][2] + Q[3][3];
    return tr > 0 ? Math.sqrt(tr) : Infinity;
  }
  const rating = g => (!isFinite(g) ? '无法定位' : g < 1 ? '理想' : g < 2 ? '极好' : g < 5 ? '好' : g < 10 ? '中等' : g < 20 ? '一般' : '差');
  /** 终章那 5 颗卫星（地心坐标）的 GDOP */
  const gpsGDOP = () => gdop(LA.GPS.sats.map(s => unit(LA.sub(s, LA.GPS.X))));


  /* ---------- 第 8–10 幕（按行展开、消元、排列）用的小工具 ---------- */
  /** 画板上各列的颜色：第一、二、三列 绿 朱 蓝，第四列起墨色 */
  const COLC = c => [c.green, c.accent, c.blue, c.ink2, c.ink2];
  /** 矩阵的 TeX：前三列上色，第四列起不上色 */
  const texM4 = (A, o = {}) => LA.texMat(A, Object.assign({ color: ['\\ci', '\\cj', '\\ck', null, null].slice(0, A[0].length) }, o));
  /** 划去第 i 行、第 j 列 */
  const minor = (A, i, j) => A.filter((_, r) => r !== i).map(r => r.filter((_, k) => k !== j));
  /** 按第一行递归展开（小矩阵、精确） */
  function detL(A) {
    const n = A.length;
    if (n === 0) return 1;
    if (n === 1) return A[0][0];
    let s = 0;
    for (let j = 0; j < n; j++) if (A[0][j] !== 0) s += (j % 2 ? -1 : 1) * A[0][j] * detL(minor(A, 0, j));
    return s;
  }
  const clean = v => (Math.abs(v) < 1e-10 ? 0 : Math.abs(v - Math.round(v)) < 1e-10 ? Math.round(v) : v);
  const nfmt = v => LA.frac(clean(v));
  const tpar = v => (clean(v) < 0 ? '(' + LA.texNum(clean(v)) + ')' : LA.texNum(clean(v)));
  const circled = m => '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮'[m - 1] || '(' + m + ')';
  const sup = v => String(v).split('').map(ch => ('0123456789'.indexOf(ch) >= 0 ? '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(ch)] : ch === '-' ? '⁻' : ch)).join('');
  /** 大数：1 234 567 → 1.23×10⁶ */
  function sci(x) {
    if (x < 1e6) return U.fmt(Math.round(x), 0);
    const e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
    return U.fmt(m, 2) + '×10' + sup(e);
  }
  /** 秒数 → 读得懂的时长 */
  function dur(t) {
    const Y = 3.156e7;
    if (t < 1e-6) return U.fmt(t * 1e9, 0) + ' 纳秒';
    if (t < 1e-3) return U.fmt(t * 1e6, 1) + ' 微秒';
    if (t < 1) return U.fmt(t * 1e3, 1) + ' 毫秒';
    if (t < 60) return U.fmt(t, 1) + ' 秒';
    if (t < 3600) return U.fmt(t / 60, 1) + ' 分钟';
    if (t < 86400) return U.fmt(t / 3600, 1) + ' 小时';
    if (t < Y) return U.fmt(t / 86400, 1) + ' 天';
    const y = t / Y;
    if (y < 1e5) return U.fmt(y, y < 10 ? 1 : 0) + ' 年';
    if (y < 1.38e10) return sci(y) + ' 年';
    return '宇宙年龄的 ' + sci(y / 1.38e10) + ' 倍';
  }
  /** 逆序对 [i, k]（i < k 且 σ(i) > σ(k)） */
  function invs(sig) { const r = []; for (let i = 0; i < sig.length; i++) for (let k = i + 1; k < sig.length; k++) if (sig[i] > sig[k]) r.push([i, k]); return r; }
  /** 0…n−1 的全部排列（字典序） */
  function perms(n) {
    const out = [], a = [], used = [];
    (function rec() {
      if (a.length === n) { out.push(a.slice()); return; }
      for (let j = 0; j < n; j++) if (!used[j]) { used[j] = true; a.push(j); rec(); a.pop(); used[j] = false; }
    })();
    return out;
  }
  /** 前 j+1 列在对角线以下都已是 0 */
  function isUpperUpTo(M, j) { for (let c = 0; c <= j; c++) for (let r = c + 1; r < M.length; r++) if (Math.abs(M[r][c]) > 1e-12) return false; return true; }
  /** 做一次行变换（就地） */
  function rowOp(M, o) {
    if (o.op === 'swap') { const t = M[o.i]; M[o.i] = M[o.j]; M[o.j] = t; }
    else if (o.op === 'scale') M[o.i] = M[o.i].map(v => clean(v * o.f));
    else M[o.i] = M[o.i].map((v, k) => clean(v + o.f * M[o.j][k]));
  }
  /** 消元的全过程：给定步骤（ops）或自动生成（逐列找第一个非零主元） */
  function build(pre) {
    const n = pre.A.length;
    let ops = pre.ops;
    if (!ops) {
      ops = [];
      const M = pre.A.map(r => r.slice());
      for (let c = 0; c < n; c++) {
        let pv = -1;
        for (let i = c; i < n; i++) if (Math.abs(M[i][c]) > 1e-12) { pv = i; break; }
        if (pv < 0) continue;
        if (pv !== c) { const o = { op: 'swap', i: c, j: pv }; ops.push(o); rowOp(M, o); }
        for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > 1e-12) { const o = { op: 'add', i, j: c, f: clean(-M[i][c] / M[c][c]) }; ops.push(o); rowOp(M, o); }
      }
    }
    ops = ops.map(o => {
      const t = Object.assign({}, o);
      if (o.op === 'swap') { t.text = '交换第 ' + (o.i + 1) + '、' + (o.j + 1) + ' 行'; t.eff = 'det ×(−1)'; }
      else if (o.op === 'scale') { t.text = '第 ' + (o.i + 1) + ' 行 × ' + nfmt(o.f); t.eff = 'det ×' + nfmt(o.f); }
      else { const a = Math.abs(o.f); t.text = '第 ' + (o.i + 1) + ' 行 ' + (o.f < 0 ? '−' : '+') + ' ' + (Math.abs(a - 1) < 1e-12 ? '' : nfmt(a) + ' × ') + '第 ' + (o.j + 1) + ' 行'; t.eff = '不变'; }
      return t;
    });
    const mats = [pre.A.map(r => r.slice())];
    ops.forEach(o => { const M = mats[mats.length - 1].map(r => r.slice()); rowOp(M, o); mats.push(M); });
    const U0 = mats[mats.length - 1], diag = U0.map((r, i) => r[i]), prod = clean(diag.reduce((s, v) => s * v, 1));
    let K = 1; ops.forEach(o => { if (o.op === 'swap') K = -K; else if (o.op === 'scale') K /= o.f; });
    return { n, ops, mats, diag, prod, det: clean(K * prod), zero: diag.some(v => Math.abs(v) < 1e-12) };
  }
  /** 画板上的矩阵方括号（像素坐标） */
  function brackets(p, x, y, w, h, col) {
    p.px(g => {
      const t = 7;
      g.strokeStyle = col; g.lineWidth = 1.5; g.globalAlpha = 0.8; g.beginPath();
      g.moveTo(x + t, y); g.lineTo(x, y); g.lineTo(x, y + h); g.lineTo(x + t, y + h);
      g.moveTo(x + w - t, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x + w - t, y + h);
      g.stroke();
    });
  }
  /** 可点的小圆标签（行号、列号） */
  function tab(p, c, x, y, s, on) {
    p.px(g => {
      g.beginPath(); g.arc(x, y, 10.5, 0, Math.PI * 2);
      if (on) { g.fillStyle = c.gold; g.fill(); } else { g.strokeStyle = Theme.a('ink2', 0.45); g.lineWidth = 1; g.stroke(); }
    });
    p.labelPx(s, x, y + 0.5, { align: 'center', size: 11.5, num: true, color: on ? c.panel : c.ink2, weight: on ? '700' : '500' });
  }

  Book.chapter({
    id: 'det',
    title: '面积的倍数',
    subtitle: '行列式',
    blurb: '一个数，说出变换把面积放大了几倍、有没有翻面。',
    question: '一个线性变换，会把每一块面积都放大同样的倍数。**这个倍数是多少？它变成 0 时发生了什么？**',
    outro: '行列式是面积（体积）的放大倍数。它接近 0 时，平面几乎被压扁——卫星挤在天空一角时，定位就会很不准。',
    scenes: [
      /* ================= 1 叙事：两个人，两次发现 ================= */
      {
        id: 'seki', kind: 'story', title: '两个人，两次发现',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '解方程组的人很早就注意到：消去未知数时，总会冒出一种"交叉相乘、再相减"的组合。',
            '1683 年，日本数学家**关孝和**在《解伏题之法》里，把这种组合整理成一套规则，从 2×2 一直算到 5×5 的方阵，用来消元。他还没有给它起名字。',
            '十年后的 1693 年，远在欧洲的**莱布尼茨**在给洛必达的信里也写出了它：三个方程、两个未知数，什么时候能同时成立？条件就是这样一个式子等于 0。两人互不知晓。',
            '莱布尼茨用两位数字给系数编号：第一位是第几个方程，第二位是第几个未知数。今天的双下标 $a_{21}$，就是这个意思。',
            '名字来得更晚。1801 年，高斯把二次型里的一个量叫作"determinant"——它"决定"了二次型的性质；1812 年，**柯西**在今天的意义上使用这个词，还第一次证明了它的乘法定理（第五幕会用到）。中文译作"行列式"。',
            '它起初只是消元时的一串乘积，其实却有一个看得见的意思：把数表的两列画成两支箭头，它们围出一个平行四边形。',
            '拖动右图两支箭头的终点，比一比 $\\ci{a}\\cj{d}-\\cj{b}\\ci{c}$ 和平行四边形的面积。为什么总相等？这一章来回答——最后还会看到，它决定了手机定位准不准。',
          ]);

          let M = ctx.state.M || [[2, 0.7], [0.6, 1.8]];
          const F = W.figure(fig, { title: '一张数表，围出一块面积', legend: [['green', '第一列'], ['accent', '第二列'], ['blue', '围出的面积']] });
          const p = new Plot(F.body, {
            xmin: -0.7, xmax: 3.8, ymin: -0.6, ymax: 3.2, equal: true, height: 330, xstep: 1, ystep: 1, xlabel: '', ylabel: '',
            draw(p) {
              const c = C(), i = [M[0][0], M[1][0]], j = [M[0][1], M[1][1]], d = det2(M);
              LA.unitSquare(p, M, { fillAlpha: .26 });
              p.vec(0, 0, i[0], i[1], { color: c.green, width: 3 });
              p.vec(0, 0, j[0], j[1], { color: c.accent, width: 3 });
              p.tex('ti', '\\ci{(a,c)}', i[0], i[1], { dx: 12, dy: 12, ax: 0, ay: 0, size: 14 });
              p.tex('tj', '\\cj{(b,d)}', j[0], j[1], { dx: -10, dy: -10, ax: 1, ay: 1, size: 14 });
              if (Math.abs(d) > 0.35) p.label('面积 ' + fx2(Math.abs(d)), (i[0] + j[0]) / 2, (i[1] + j[1]) / 2, { align: 'center', size: 12.5, color: d >= 0 ? c.blue : c.accent, bg: true, mono: true });
            },
          });
          basisHandles(p, () => M, m => { M = m; upd(); }, { lo: -0.5, hi: 3.3, onEnd: () => { ctx.state.M = M; ctx.save(); } });
          const eq = eqStrip(F);
          F.setCaption('灰色小方格的面积是 1，可以数一数。若 $ad-bc$ 算出负数，平行四边形会变成朱色——第四幕再说。');
          const ro = W.readouts(fig);
          const rad = W.readout('$ad$', { parent: ro });
          const rbc = W.readout('$bc$', { parent: ro });
          const rA = W.readout('$ad-bc$', { parent: ro, color: 'blue', big: true });
          const rS = W.readout('平行四边形面积', { parent: ro, color: 'blue' });
          function upd() {
            const d = det2(M), pts = [[0, 0], [M[0][0], M[1][0]], [M[0][0] + M[0][1], M[1][0] + M[1][1]], [M[0][1], M[1][1]]];
            rad.set(fx2(M[0][0] * M[1][1])); rbc.set(fx2(M[0][1] * M[1][0]));
            rA.set(fx2(d)); rS.set(fx2(Math.abs(shoelace(pts))));
            rA.classList.toggle('c-accent', d < 0); rA.classList.toggle('c-blue', d >= 0);
            eq.innerHTML = U.tex('\\begin{bmatrix}\\ci{a}&\\cj{b}\\\\\\ci{c}&\\cj{d}\\end{bmatrix}=' + texM(M) + '\\qquad ad-bc=' + detTex(M), false);
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：面积放大几倍 ================= */
      {
        id: 'area', kind: 'lesson', title: '面积放大几倍',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '线性变换把整张平面变了形：一块地、一张照片、一颗星，面积各变成了多少？要是每一块都得单独去算，就太麻烦了。好在有一件事帮了大忙：**线性变换把所有面积都放大同样的倍数。**这个倍数是多少？' });
          U.paras(text, [
            '第三章说过：变换之后，格线仍然平行、等距。所以每个小方格都变成**一模一样**的平行四边形。',
            '一块区域由多少个小方格拼成（边上切得再细一点就行），变形后就由多少个这样的平行四边形拼成。所以，只要看**单位正方形**——$\\ci{\\hat\\imath}$ 和 $\\cj{\\hat\\jmath}$ 围成的那一格——变成了多大。',
            '它的像，是以矩阵两列 $(\\ci{a},\\ci{c})$、$(\\cj{b},\\cj{d})$ 为边的平行四边形，面积是 $ad-bc$（下一幕证明）。',
          ]);
          W.keybox(text, {
            title: '行列式 = 面积的放大倍数',
            tex: '\\det\\begin{bmatrix}\\ci{a}&\\cj{b}\\\\\\ci{c}&\\cj{d}\\end{bmatrix}=\\ci{a}\\cj{d}-\\cj{b}\\ci{c}',
            note: '任何一块区域，变换后的面积 = 原面积 × $|\\det A|$。',
          });
          U.paras(text, [
            '右图拖动 $\\ci{\\hat\\imath}$、$\\cj{\\hat\\jmath}$ 的终点。{x|金色}虚线的星形被送成{b|紫色}的星形：它的面积之比，始终等于蓝色平行四边形的面积。',
          ]);
          W.quiz(text, {
            q: '矩阵 $\\begin{bmatrix}3&0\\\\0&2\\end{bmatrix}$ 把 $\\hat\\imath$ 拉长到 3 倍、$\\hat\\jmath$ 拉长到 2 倍。一块面积为 5 的区域，变换后面积是多少？',
            options: ['10', '25', '30', '6'], answer: 2, cols: 2,
            explain: '$\\det=3\\times2-0\\times0=6$，每块面积都 ×6：$5\\times6=30$。',
            onResult: ok => { if (ok) ctx.award('a5-det'); },
          });

          const STAR = [];
          for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.3 : 0.74, t = Math.PI / 2 + k * Math.PI / 5; STAR.push([-1.75 + r * Math.cos(t), 1.4 + r * Math.sin(t)]); }
          const A0 = Math.abs(shoelace(STAR));
          let M = ctx.state.M || [[1.5, 0.5], [0.3, 1.2]], drags = 0;
          const F = W.figure(fig, { title: '每一块面积，都乘同一个数', legend: [['blue', '单位正方形的像'], ['gold', '原来的星形'], ['violet', '变换后']] });
          const p = new Plot(F.body, {
            xmin: -4, xmax: 4, ymin: -2.4, ymax: 3.4, equal: true, height: 360, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C();
              LA.grid(p, M, { alpha: .38 });
              p.poly(STAR, { color: c.gold, width: 1.4, dash: [4, 4], alpha: .85 });
              p.poly(STAR.map(q => tf(M, q)), { fill: Theme.a('violet', .3), color: c.violet, width: 1.8 });
              LA.unitSquare(p, M);
              LA.basis(p, M);
            },
          });
          basisHandles(p, () => M, m => { M = m; upd(); }, { lo: -3, hi: 3, onEnd: () => { ctx.state.M = M; ctx.save(); if (++drags >= 2) ctx.award('a5-det'); } });
          const reset = W.btn('复位', () => { M = [[1.5, 0.5], [0.3, 1.2]]; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(reset);
          F.setCaption('行列式为负时，平行四边形变成朱色、星形翻成了镜像——第四幕再讲。这里只看面积的大小。');
          const ro = W.readouts(fig);
          const rd = W.readout('$\\det A=ad-bc$', { parent: ro, color: 'blue', big: true });
          const r0 = W.readout('星形原面积', { parent: ro, color: 'gold' });
          const r1 = W.readout('变换后面积', { parent: ro, color: 'violet' });
          const rq = W.readout('两者之比', { parent: ro });
          function upd() {
            const d = det2(M), A1 = Math.abs(shoelace(STAR.map(q => tf(M, q))));
            rd.set(fx2(d)); rd.classList.toggle('c-accent', d < 0); rd.classList.toggle('c-blue', d >= 0);
            r0.set(fx2(A0)); r1.set(fx2(A1)); rq.set(fx2(A1 / A0));
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 证明：ad − bc 从哪来 ================= */
      {
        id: 'proof', kind: 'proof', title: '$ad-bc$ 从哪来',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么偏偏是 ad − bc', text: '单位正方形变成了平行四边形，它的面积为什么恰好是 $ad-bc$？不用任何新工具：只用长方形和直角三角形的面积公式，就能把它拼出来。' });
          U.paras(text, ['右图里 $a,b,c,d$ 都取正数，$\\cj{\\hat\\jmath}$ 在 $\\ci{\\hat\\imath}$ 的逆时针一侧。一步一步看：']);
          let stage = 1, p = null;
          W.steps(text, [
            '把平行四边形装进一个大长方形：宽 $\\ci{a}+\\cj{b}$，高 $\\ci{c}+\\cj{d}$，面积 $(\\ci a+\\cj b)(\\ci c+\\cj d)$。',
            '切掉两个直角三角形，直角边是 $\\ci{a}$ 和 $\\ci{c}$（第一列）。两个合起来正好一个 $a\\times c$ 的长方形：共 $\\ci{a}\\ci{c}$。',
            '再切掉两个直角三角形，直角边是 $\\cj{b}$ 和 $\\cj{d}$（第二列）：共 $\\cj{b}\\cj{d}$。',
            '还剩两个小长方形，各是 $\\cj{b}\\times\\ci{c}$：共 $2\\cj{b}\\ci{c}$。',
            '剩下的就是平行四边形：$$(a+b)(c+d)-ac-bd-2bc$$ $$=ac+ad+bc+bd-ac-bd-2bc=ad-bc.$$',
          ], { onStep: i => { stage = i; if (p) p.request(); } });
          W.callout(text, { kind: 'think', title: '别的摆法呢', text: '$b$ 或 $c$ 为负、或者 $\\hat\\jmath$ 转到了另一侧时，可以画出类似的图；也可以先用剪切把平行四边形"推正"——剪切不改变面积（长镜头里会看到）。$\\hat\\jmath$ 转到顺时针一侧时，$ad-bc$ 变成负数：那是下一幕的故事。' });
          W.qed(text);

          let M = [[2.2, 0.8], [0.7, 1.9]];
          const P = () => { const [[a, b], [c, d]] = M; return { a, b, c, d }; };
          const F = W.figure(fig, { title: '大长方形，减去六块', class: 'det-lg', legend: [['green', '$ac$'], ['accent', '$bd$'], ['muted', '$2bc$'], ['blue', '剩下']] });
          p = new Plot(F.body, {
            xmin: -0.5, xmax: 4.7, ymin: -0.55, ymax: 4.6, equal: true, height: 380, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), { a, b, c: cc, d } = P();
              const O = [0, 0], Pi = [a, cc], Q = [a + b, cc + d], R = [b, d];
              const al = s => (stage >= s ? 1 : 0);
              // 平行四边形
              p.poly([O, Pi, Q, R], { fill: Theme.a('blue', stage >= 5 ? .42 : .26), color: c.blue, width: stage >= 5 ? 2.2 : 1.2 });
              p.group(al(2), () => {
                p.poly([O, [a, 0], Pi], { fill: Theme.a('green', .3), color: Theme.a('green', .8), width: 1.2, glow: false });
                p.poly([R, [b, cc + d], Q], { fill: Theme.a('green', .3), color: Theme.a('green', .8), width: 1.2, glow: false });
              });
              p.group(al(3), () => {
                p.poly([Pi, [a + b, cc], Q], { fill: Theme.a('accent', .3), color: Theme.a('accent', .8), width: 1.2, glow: false });
                p.poly([O, [0, d], R], { fill: Theme.a('accent', .3), color: Theme.a('accent', .8), width: 1.2, glow: false });
              });
              p.group(al(4), () => {
                p.rect(a, 0, b, cc, { fill: Theme.a('muted', .34), color: Theme.a('muted', .9), width: 1.2, glow: false });
                p.rect(0, d, b, cc, { fill: Theme.a('muted', .34), color: Theme.a('muted', .9), width: 1.2, glow: false });
              });
              // 大长方形与尺寸
              p.rect(0, 0, a + b, cc + d, { color: c.ink2, width: 1.4, dash: [5, 4] });
              p.measure(0, -0.25, a, -0.25, 'a', { color: c.green });
              p.measure(a, -0.25, a + b, -0.25, 'b', { color: c.accent });
              p.measure(a + b + 0.25, 0, a + b + 0.25, cc, 'c', { color: c.green, side: -1 });
              p.measure(a + b + 0.25, cc, a + b + 0.25, cc + d, 'd', { color: c.accent, side: -1 });
              p.vec(0, 0, a, cc, { color: c.green, width: 2.8 });
              p.vec(0, 0, b, d, { color: c.accent, width: 2.8 });
              if (stage >= 5) p.tex('lres', '\\cb{ad-bc}', (a + b) / 2, (cc + d) / 2, { size: 16, bg: true });
              if (stage >= 2 && a * cc > 0.5) p.label('ac/2', a * 0.68, cc * 0.3, { align: 'center', size: 11, color: c.green, mono: true });
              if (stage >= 3 && b * d > 0.5) p.label('bd/2', b * 0.3, d * 0.68, { align: 'center', size: 11, color: c.accent, mono: true });
              if (stage >= 4 && b * cc > 0.35) p.label('bc', a + b / 2, cc / 2, { align: 'center', size: 11, color: c.ink2, mono: true });
            },
          });
          p.handle({ get: () => [M[0][0], M[1][0]], color: 'green', set: (x, y) => { const a = snap(U.clamp(x, 0.5, 2.8)), c = snap(U.clamp(y, 0, 1.6)); if (a * M[1][1] - M[0][1] * c >= 0.3) { M[0][0] = a; M[1][0] = c; upd(); } } });
          p.handle({ get: () => [M[0][1], M[1][1]], color: 'accent', set: (x, y) => { const b = snap(U.clamp(x, 0, 1.6)), d = snap(U.clamp(y, 0.5, 2.8)); if (M[0][0] * d - b * M[1][0] >= 0.3) { M[0][1] = b; M[1][1] = d; upd(); } } });
          F.setCaption('拖动两支箭头的终点：六块的大小都在变，"大长方形减六块"却总等于 $ad-bc$。');
          const ro = W.readouts(fig);
          const rB = W.readout('$(a+b)(c+d)$', { parent: ro });
          const rC = W.readout('$ac+bd+2bc$', { parent: ro });
          const rR = W.readout('相减', { parent: ro, color: 'blue' });
          const rD = W.readout('$ad-bc$', { parent: ro, color: 'blue', big: true });
          function upd() {
            const { a, b, c, d } = P();
            rB.set(fx2((a + b) * (c + d))); rC.set(fx2(a * c + b * d + 2 * b * c));
            rR.set(fx2((a + b) * (c + d) - a * c - b * d - 2 * b * c)); rD.set(fx2(a * d - b * c));
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：负的行列式 ================= */
      {
        id: 'sign', kind: 'lesson', title: '负的行列式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '拖动箭头时，你也许已经见过 $ad-bc$ 变成负数。面积怎么会是负的？这个负号，一定在告诉我们什么。' });
          U.paras(text, [
            '看从 $\\ci{\\hat\\imath}$ 转到 $\\cj{\\hat\\jmath}$ 的方向。原来的单位正方形里，从 $\\hat\\imath$ **逆时针**转 90° 就到 $\\hat\\jmath$。',
            '拖着 $\\cj{\\hat\\jmath}$ 穿过 $\\ci{\\hat\\imath}$ 所在的直线：转向变成了**顺时针**。整张平面被翻了个面，像照镜子——右图的字母 F 变成了反写的 F。',
            '这时 $ad-bc<0$。它的绝对值仍是面积的倍数；负号只说一件事：**翻面了**。',
          ]);
          W.keybox(text, {
            title: '行列式的正负',
            tex: '\\begin{aligned}\\det A>0&:\\ \\text{转向不变}\\\\\\det A<0&:\\ \\text{翻面（镜像）}\\end{aligned}',
            note: '面积倍数 $=|\\det A|$。蓝色是正，{j|朱色}是负。',
          });
          U.paras(text, [
            '一个有意思的推论：从一个摆法**连续地**变到它的镜像，中途一定经过 $\\det A=0$——平面得先被压扁，才能翻过来。点"照镜子"看一看。',
          ]);
          W.quiz(text, {
            q: '关于 $x$ 轴的反射 $\\begin{bmatrix}1&0\\\\0&-1\\end{bmatrix}$，行列式是多少？',
            options: ['$1$', '$0$', '$-1$', '$2$'], answer: 2, cols: 2,
            explain: '$1\\times(-1)-0\\times0=-1$：面积不变（绝对值是 1），但上下翻了面。',
          });

          const GLYPH = [[0.25, 0.12], [0.42, 0.12], [0.42, 0.44], [0.68, 0.44], [0.68, 0.59], [0.42, 0.59], [0.42, 0.74], [0.76, 0.74], [0.76, 0.9], [0.25, 0.9]];
          let M = [[1.6, 0.4], [0.3, 1.3]], tw = null, flipped = ctx.has('a5-sign');
          const F = W.figure(fig, { title: '从 î 转到 ĵ：逆时针还是顺时针', legend: [['blue', '正：转向不变'], ['accent', '负：翻面']] });
          const p = new Plot(F.body, {
            xmin: -2.6, xmax: 2.6, ymin: -1.7, ymax: 2.3, equal: true, height: 350, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), d = det2(M);
              LA.grid(p, M, { alpha: .34 });
              LA.unitSquare(p, M, { fillAlpha: .2 });
              p.poly(GLYPH.map(q => tf(M, q)), { fill: Theme.a('ink', .62), stroke: false });
              orient(p, M, c, d);
              LA.basis(p, M);
            },
          });
          /** 从 î 到 ĵ 的转向小弧 */
          function orient(p, M, c, d) {
            const ti = Math.atan2(M[1][0], M[0][0]), tj = Math.atan2(M[1][1], M[0][1]);
            if (Math.abs(d) < 2e-3 || Math.hypot(M[0][0], M[1][0]) < 0.2 || Math.hypot(M[0][1], M[1][1]) < 0.2) return;
            let dt = tj - ti;
            while (dt > Math.PI) dt -= 2 * Math.PI;
            while (dt <= -Math.PI) dt += 2 * Math.PI;
            const r = 0.55, col = d > 0 ? c.blue : c.accent, pts = [];
            for (let k = 0; k <= 32; k++) { const t = ti + dt * 0.86 * k / 32; pts.push([r * Math.cos(t), r * Math.sin(t)]); }
            p.path(pts, { color: col, width: 2 });
            const t1 = ti + dt * 0.8, t2 = ti + dt * 0.9;
            p.arrow(r * Math.cos(t1), r * Math.sin(t1), r * Math.cos(t2), r * Math.sin(t2), { color: col, width: 2, head: 8 });
          }
          basisHandles(p, () => M, m => { stop(); M = m; upd(); }, { lo: -2.2, hi: 2.2 });
          const PRE = [
            { label: '原样', value: 'id', M: [[1, 0], [0, 1]] },
            { label: '照镜子', value: 'mir', M: [[-1, 0], [0, 1]] },
            { label: '交换 î ĵ', value: 'swap', M: [[0, 1], [1, 0]] },
            { label: '转 90°', value: 'rot', M: [[0, -1], [1, 0]] },
          ];
          const seg = W.seg(PRE.map(x => ({ label: x.label, value: x.value })), { value: 'none', onChange: v => goTo(PRE.find(x => x.value === v).M) });
          F.controls.append(seg);
          F.setCaption('按钮让当前的网格**连续地**变到目标。"照镜子"和"交换"的行列式是 $-1$，"转 90°"是 $+1$。');
          const ro = W.readouts(fig);
          const rd = W.readout('$\\det A$', { parent: ro, color: 'blue', big: true });
          const ro2 = W.readout('转向', { parent: ro });
          const rA = W.readout('面积倍数 $|\\det A|$', { parent: ro });
          function stop() { if (tw) { tw.stop(); tw = null; } }
          function goTo(T) {
            stop();
            const M0 = M.map(r => r.slice());
            tw = U.tween(1500, e => { M = LA.lerpM(M0, T, e); upd(); }, () => { tw = null; }, U.smoother);
          }
          function upd() {
            const d = det2(M);
            rd.set(fx2(d)); rd.classList.toggle('c-accent', d < -1e-9); rd.classList.toggle('c-blue', d >= -1e-9);
            ro2.set(Math.abs(d) < 5e-3 ? '压扁了' : d > 0 ? '逆时针 ↺' : '顺时针 ↻（翻面）');
            rA.set(fx2(Math.abs(d)));
            if (d < -0.05 && !flipped) { flipped = true; ctx.award('a5-sign'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：行列式为 0（两节） ================= */
      {
        id: 'zero', kind: 'lesson', title: '行列式为 0',
        render(body, ctx) {
          /* ---- 第一节：压扁 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '$ad-bc$ 可以是任何数，当然也可以恰好是 0。面积放大 0 倍，平面变成了什么样子？那时方程组 $A\\vec x=\\vec b$ 又会怎样？' });
          U.paras(s1.text, [
            '把右图的滑块拉到头：$\\cj{\\hat\\jmath}$ 的像慢慢转到和 $\\ci{\\hat\\imath}$ 的像同一条直线上。单位正方形压成一条线段，整张网格塌成一条直线——**每一块面积都变成 0**。',
            '这时两列共线，一列是另一列的倍数：第二章说的**线性相关**。',
            '再看方程组。拖动{b|紫色}的 $\\cb{\\vec b}$：只要 $\\det A\\ne0$，总有唯一一个{x|金色}的 $\\cx{\\vec x}$ 被送到 $\\vec b$。',
            '压扁之后，所有的 $A\\vec x$ 都落在那条直线上。$\\vec b$ 不在线上：**无解**；$\\vec b$ 恰好在线上：一整条直线上的 $\\vec x$ 都被送到 $\\vec b$——**无穷多解**。',
          ]);
          W.keybox(s1.text, {
            title: '行列式为 0',
            tex: '\\det A=0\\iff\\text{平面被压扁}\\iff\\text{两列共线}',
            note: '这时 $A\\vec x=\\vec b$ 要么无解、要么无穷多解；$\\det A\\ne0$ 时恰好一个解。',
          });
          U.paras(s1.text, [
            '留意滑块**快到头、还没到头**的时候：行列式很小，金色的解跑得很远，$\\vec b$ 挪一点点，$\\vec x$ 就跳一大截。本章最后会在 GPS 里再见到它。',
          ]);

          const Mof = t => [[2, 1], [0.5 + 0.5 * t, 1.5 - t]];
          const NUL = [1, -2], DIR = [2, 1];
          let t = 0, M = Mof(0), b = [1.5, 1.9], hit = ctx.has('a5-zero');
          const F = W.figure(s1.fig, { title: '压扁：平面塌成一条线', legend: [['gold', '$\\vec x$'], ['violet', '$\\vec b=A\\vec x$'], ['blue', '面积']] });
          const p = new Plot(F.body, {
            xmin: -3.8, xmax: 3.8, ymin: -2.6, ymax: 3, equal: true, height: 350, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), d = det2(M);
              LA.grid(p, M, { alpha: .36 });
              if (Math.abs(d) < 1e-9) p.seg(-DIR[0] * 9, -DIR[1] * 9, DIR[0] * 9, DIR[1] * 9, { color: Theme.a('violet', .5), width: 5, glow: false });
              LA.unitSquare(p, M, { fillAlpha: .24 });
              LA.basis(p, M);
              const s = sol();
              if (s.kind === 'one') LA.arrow(p, s.x, { color: c.gold, width: 2.6, label: 'x', math: true });
              else if (s.kind === 'many') {
                p.seg(s.x0[0] - NUL[0] * 6, s.x0[1] - NUL[1] * 6, s.x0[0] + NUL[0] * 6, s.x0[1] + NUL[1] * 6, { color: c.gold, width: 2, dash: [6, 5] });
                for (let k = -2; k <= 2; k++) p.dot(s.x0[0] + NUL[0] * k * 0.5, s.x0[1] + NUL[1] * k * 0.5, { color: c.gold, r: 3.5 });
                p.label('这条线上的 x 都行', s.x0[0] + NUL[0] * 0.9, s.x0[1] + NUL[1] * 0.9, { dx: 10, size: 12, color: c.gold, bg: true });
              } else {
                const f = LA.dot(b, DIR) / 5, q = [DIR[0] * f, DIR[1] * f];
                p.seg(b[0], b[1], q[0], q[1], { color: c.ink2, width: 1.2, dash: [3, 4] });
                p.label('够不着：无解', b[0], b[1], { dx: 12, dy: 14, size: 12, color: c.ink2, bg: true });
              }
              LA.arrow(p, b, { color: c.violet, width: 2.8, label: 'b', math: true });
            },
          });
          function sol() {
            const d = det2(M);
            if (Math.abs(d) > 1e-9) return { kind: 'one', x: LA.solve(M, b) };
            const f = LA.dot(b, DIR) / 5, off = Math.hypot(b[0] - DIR[0] * f, b[1] - DIR[1] * f);
            return off < 1e-6 ? { kind: 'many', x0: [f, 0] } : { kind: 'none' };
          }
          p.handle({
            get: () => b, color: 'violet',
            set: (x, y) => {
              b = [snap(U.clamp(x, -3.5, 3.5)), snap(U.clamp(y, -2.4, 2.8))];
              if (t >= 1) { const f = LA.dot(b, DIR) / 5, q = [DIR[0] * f, DIR[1] * f]; if (Math.hypot(b[0] - q[0], b[1] - q[1]) < 0.16) b = q; }
              upd();
            },
          });
          const sl = W.slider({ label: '压扁', min: 0, max: 1, step: 0.01, value: 0, color: 'accent', fmt: v => Math.round(v * 100) + '%', onInput: v => { t = v; M = Mof(t); upd(); } });
          F.controls.append(sl);
          F.setCaption('$\\det A=0$ 时，{b|紫色}粗线是所有 $A\\vec x$ 能到的地方。把 $\\vec b$ 拖到线上（靠近会自动吸附），看看解变成了什么。');
          const ro = W.readouts(s1.fig);
          const rd = W.readout('$\\det A$', { parent: ro, color: 'blue', big: true });
          const rx = W.readout('解 $\\vec x$', { parent: ro, color: 'gold' });
          const rn = W.readout('解的个数', { parent: ro });
          function upd() {
            const d = det2(M), s = sol();
            rd.set(fx2(d));
            if (s.kind === 'one') { rx.set('(' + U.fmt(s.x[0], 2) + ', ' + U.fmt(s.x[1], 2) + ')'); rn.set('恰好一个'); }
            else if (s.kind === 'many') { rx.set('一整条线'); rn.set('无穷多'); }
            else { rx.set('—'); rn.set('无解'); }
            if (t >= 1 && !hit) { hit = true; ctx.award('a5-zero'); }
            p.request();
          }
          upd();

          /* ---- 第二节：乘法定理 ---- */
          const s2 = L.split(body);
          W.why(s2.text, { title: '两个变换接连做', text: '第四章说：先做 $B$、再做 $A$，合起来是乘积 $AB$。两步各把面积放大若干倍，合起来一共放大几倍？' });
          U.paras(s2.text, [
            '先做 $B$：每一块面积乘以 $\\det B$。再做 $A$：每一块面积再乘以 $\\det A$。所以——',
          ]);
          W.keybox(s2.text, {
            title: '乘法定理', tex: '\\det(AB)=\\det A\\cdot\\det B',
            note: '1812 年柯西第一次证明了它。用代数硬算要展开一长串；看成面积的倍数，一眼就明白：先放大 2 倍、再放大 1.5 倍，一共 3 倍。',
          });
          U.paras(s2.text, [
            '两个推论：$\\det B=0$ 时 $\\det(AB)$ 也是 0——压扁了的平面，后面接什么变换都撑不回来（第七章会用到）；照两次镜子，$(-1)\\times(-1)=+1$，又正过来了。',
          ]);
          const PAIRS = {
            up: { label: '放大 · 再放大', B: [[1, 0.8], [0, 2]], A: [[1.2, 0], [0.6, 1.25]] },
            mir: { label: '放大 · 再照镜子', B: [[1, 0.8], [0, 2]], A: [[-1, 0], [0.3, 1]] },
            flat: { label: '压扁 · 再旋转', B: [[2, 1], [1, 0.5]], A: LA.rot2(0.8) },
          };
          let key = 'up', u = 0, anim = null;
          const Mu = () => { const P = PAIRS[key]; return u <= 1 ? LA.lerpM(I2(), P.B, u) : LA.mul(LA.lerpM(I2(), P.A, u - 1), P.B); };
          const F2 = W.figure(s2.fig, { title: '先 B，再 A', legend: [['green', '$\\hat\\imath$'], ['accent', '$\\hat\\jmath$'], ['blue', '单位正方形的像']] });
          const q = new Plot(F2.body, {
            xmin: -3.4, xmax: 3.6, ymin: -1.6, ymax: 3.4, equal: true, height: 330, axes: false, xstep: 1, ystep: 1,
            draw(q) {
              const c = C(), Mc = Mu();
              LA.grid(q, Mc, { alpha: .34 });
              LA.unitSquare(q, Mc, { fillAlpha: .26 });
              LA.basis(q, Mc);
              q.labelPx(u < 1e-3 ? '还没开始' : u <= 1 ? '第一步：做 B' : '第二步：再做 A', 14, 16, { size: 12.5, color: c.ink2, bg: true, base: 'top' });
            },
          });
          const segP = W.seg(Object.keys(PAIRS).map(k => ({ label: PAIRS[k].label, value: k })), { value: key, onChange: v => { stopA(); key = v; u = 0; su.value = 0; upd2(); } });
          const su = W.slider({ label: '进度', min: 0, max: 2, step: 0.01, value: 0, fmt: v => (v <= 1 ? 'B ' + Math.round(v * 100) + '%' : 'A ' + Math.round((v - 1) * 100) + '%'), onInput: v => { stopA(); u = v; upd2(); } });
          const play = W.playBtn(on => {
            if (on) {
              if (u >= 1.999) u = 0;
              anim = U.loop(dt => { u = Math.min(2, u + dt / 2.4); su.value = u; upd2(); if (u >= 2) { play.playing = false; anim = null; return false; } });
            } else stopA();
          }, { small: true, label: '演示' });
          function stopA() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          F2.controls.append(segP, su, play);
          const ro2 = W.readouts(s2.fig);
          const rB = W.readout('$\\det B$', { parent: ro2 });
          const rA = W.readout('$\\det A$', { parent: ro2 });
          const rN = W.readout('此刻的面积倍数', { parent: ro2, color: 'blue', big: true });
          const rP = W.readout('$\\det A\\cdot\\det B$', { parent: ro2, color: 'violet' });
          function upd2() {
            const P = PAIRS[key], dB = det2(P.B), dA = det2(P.A), dn = det2(Mu());
            rB.set(fx2(dB)); rA.set(fx2(dA)); rN.set(fx2(dn)); rP.set(fx2(dA * dB));
            rN.classList.toggle('c-accent', dn < -1e-9); rN.classList.toggle('c-blue', dn >= -1e-9);
            q.request();
          }
          upd2();
        },
      },

      /* ================= 7 讲解：三维的体积 ================= */
      {
        id: 'volume', kind: 'lesson', title: '三维：体积的倍数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '空间里的线性变换，把 $\\ci{\\hat\\imath}$、$\\cj{\\hat\\jmath}$、$\\ck{\\hat k}$ 送到矩阵的三列，单位立方体变成一个斜斜的"平行六面体"。空间里每一块体积都被放大同样的倍数——这个倍数怎么算？' });
          U.paras(text, [
            '道理和平面一样：每个小立方体都变成同样的平行六面体，所以只要算单位立方体的像有多大。它的体积，就是 3×3 的行列式。',
          ]);
          W.keybox(text, {
            title: '三阶行列式（按第一行展开）',
            tex: '\\begin{aligned}&\\det\\begin{bmatrix}\\ci{a_1}&\\cj{b_1}&\\ck{c_1}\\\\\\ci{a_2}&\\cj{b_2}&\\ck{c_2}\\\\\\ci{a_3}&\\cj{b_3}&\\ck{c_3}\\end{bmatrix}\\\\&=\\ci{a_1}\\begin{vmatrix}\\cj{b_2}&\\ck{c_2}\\\\\\cj{b_3}&\\ck{c_3}\\end{vmatrix}-\\cj{b_1}\\begin{vmatrix}\\ci{a_2}&\\ck{c_2}\\\\\\ci{a_3}&\\ck{c_3}\\end{vmatrix}+\\ck{c_1}\\begin{vmatrix}\\ci{a_2}&\\cj{b_2}\\\\\\ci{a_3}&\\cj{b_3}\\end{vmatrix}\\end{aligned}',
            note: '第一行的每个数，乘以划掉它所在的行和列后剩下的 2×2 行列式，符号依次 $+,-,+$。竖线 $|\\ \\ |$ 也表示行列式。',
          });
          U.paras(text, [
            '符号照样有意思：$\\det<0$ 时空间被翻成镜像——右手变成左手（下一幕的分子就是这样）；$\\det=0$ 时立方体被压成一片、一条线或一个点。',
            '行列式第一次以"体积"的身份出现，是在 1773 年：拉格朗日在一篇力学论文里，把四面体的体积写成一个 3×3 的式子再除以 6。',
            '右图选一种变换，拖动"程度"，或者按"演示"。拖动画面可以转动视角。',
          ]);

          const PRE = {
            stretch: { label: '拉伸', M: t => [[1 + t, 0, 0], [0, 1 + 0.5 * t, 0], [0, 0, 1]] },
            shear: { label: '剪切', M: t => [[1, 0.8 * t, 0.5 * t], [0, 1, 0.6 * t], [0, 0, 1]] },
            rot: { label: '旋转', M: t => LA.mul(LA.rotZ(0.7 * t), LA.rotX(0.5 * t)) },
            mirror: { label: '镜像', M: t => [[1, 0, 0], [0, 1, 0], [0, 0, 1 - 2 * t]] },
            flat: { label: '压扁', M: t => [[1, 0, 0.7 * t], [0, 1, 0.5 * t], [0, 0, 1 - t]] },
          };
          const view = { yaw: -0.62, pitch: 0.4 };
          let key = ctx.state.key && PRE[ctx.state.key] ? ctx.state.key : 'shear', t = 1, anim = null, touched = false;
          const Mt = () => PRE[key].M(t);
          const F = W.figure(fig, { title: '单位立方体 → 平行六面体', legend: [['green', '$\\hat\\imath$'], ['accent', '$\\hat\\jmath$'], ['blue', '$\\hat k$ · 正体积'], ['accent', '负体积', 'dash']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C(), M = Mt(), d = LA.det(M);
              const cam = LA.camFit(p, view, { fit: 1.55, center: [0.75, 0.7, 0.6] });
              for (let k = -1; k <= 2; k++) {
                LA.line3(p, cam, [[k, -1, 0], [k, 2, 0]], { color: c.grid, width: 1, glow: false });
                LA.line3(p, cam, [[-1, k, 0], [2, k, 0]], { color: c.grid, width: 1, glow: false });
              }
              LA.axes3(p, cam, { len: 2.3, alpha: .5 });
              cubeEdges(p, cam, I3(), { color: c.muted, width: 1, dash: [3, 4], alpha: .8, glow: false });
              LA.box3(p, cam, M, { color: d >= -1e-9 ? c.blue : c.accent, fillAlpha: .1 });
              LA.arrow3(p, cam, [0, 0, 0], col3(M, 0), { color: c.green, width: 2.6, label: 'î' });
              LA.arrow3(p, cam, [0, 0, 0], col3(M, 1), { color: c.accent, width: 2.6, label: 'ĵ' });
              LA.arrow3(p, cam, [0, 0, 0], col3(M, 2), { color: c.blue, width: 2.6, label: 'k̂' });
            },
          });
          LA.orbit(p, view, { minPitch: -0.1, maxPitch: 1.4 });
          const eq = eqStrip(F);
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: key, onChange: v => { stop(); key = v; t = 0; sl.value = 0; ctx.state.key = v; ctx.save(); touched = true; upd(); go(); } });
          const sl = W.slider({ label: '程度', min: 0, max: 1, step: 0.01, value: t, fmt: v => Math.round(v * 100) + '%', onInput: v => { stop(); t = v; touched = true; upd(); } });
          const play = W.playBtn(on => { if (on) go(); else stop(); }, { small: true, label: '演示' });
          function go() {
            stop();
            if (t >= 0.999) t = 0;
            play.playing = true;
            anim = U.loop(dt => { t = Math.min(1, t + dt / 2.2); sl.value = t; upd(); if (t >= 1) { play.playing = false; anim = null; return false; } });
          }
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          F.controls.append(seg, sl, play);
          F.setCaption('虚线是原来的单位立方体。体积为负（镜像）时，平行六面体变成朱色。');
          const ro = W.readouts(fig);
          const rd = W.readout('$\\det A$（体积倍数）', { parent: ro, color: 'blue', big: true });
          function upd() {
            const M = Mt(), d = LA.det(M);
            const m1 = M[1][1] * M[2][2] - M[1][2] * M[2][1], m2 = M[1][0] * M[2][2] - M[1][2] * M[2][0], m3 = M[1][0] * M[2][1] - M[1][1] * M[2][0];
            eq.innerHTML = U.tex(LA.texMat(M, { color: true, dec: 2 }) + '\\;\\to\\;\\ci{' + tp(M[0][0], 2) + '}\\times' + tp(m1, 2) + '-\\cj{' + tp(M[0][1], 2) + '}\\times' + tp(m2, 2) + '+\\ck{' + tp(M[0][2], 2) + '}\\times' + tp(m3, 2) + '=' + tn(d, 2), false);
            rd.set(fx2(d)); rd.classList.toggle('c-accent', d < -1e-9); rd.classList.toggle('c-blue', d >= -1e-9);
            if (touched && t >= 0.99) ctx.award('a5-vol');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 讲解：按一行展开 ================= */
      {
        id: 'cofactor', kind: 'lesson', title: '按一行展开',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '2×2 有 $ad-bc$，3×3 有上一幕的展开式。可终章要解的 GPS 方程组是 4×4 的，工程里的矩阵动辄成百上千阶。对 $n\\times n$ 的矩阵，行列式该怎么**定义**、怎么**算**？我们需要一条对任意 $n$ 都管用的规则。' });
          U.paras(text, [
            '把上一幕的 3×3 公式看仔细：$\\ci{a_1}$ 乘的 2×2 行列式，正是**划去第 1 行、第 1 列**之后剩下的那一块；$\\cj{b_1}$ 乘的，是划去第 1 行、第 2 列剩下的；符号 $+,-,+$ 交替。把这件事说成一般的定义。',
          ]);
          W.keybox(text, {
            title: '定义　余子式与代数余子式',
            tex: '\\begin{aligned}M_{ij}&=\\det\\big(A\\ \\text{划去第}\\ i\\ \\text{行、第}\\ j\\ \\text{列}\\big)\\\\C_{ij}&=(-1)^{i+j}M_{ij}\\end{aligned}',
            note: '$A=[a_{ij}]\\in\\mathbb R^{n\\times n}$。$M_{ij}$ 是一个 $n-1$ 阶行列式，叫 $a_{ij}$ 的**余子式**；$C_{ij}$ 叫**代数余子式**。符号 $(-1)^{i+j}$ 排成棋盘：左上角是 $+$，横竖相邻的两格符号相反。',
          });
          W.keybox(text, {
            title: '定义　n 阶行列式（递归）',
            tex: '\\begin{aligned}\\det[a]&=a\\\\\\det A&=\\sum_{j=1}^{n}a_{1j}C_{1j}=a_{11}C_{11}+\\cdots+a_{1n}C_{1n}\\end{aligned}',
            note: '$n$ 阶由 $n-1$ 阶定义，$n-1$ 阶再由 $n-2$ 阶……直到 1 阶。$n=2$ 时就是 $ad-bc$，$n=3$ 时就是上一幕的公式。',
          });
          W.keybox(text, {
            title: '定理　拉普拉斯展开',
            tex: '\\begin{aligned}\\det A&=\\sum_{j=1}^{n}a_{ij}C_{ij}\\quad(\\text{沿任一行}\\ i)\\\\&=\\sum_{i=1}^{n}a_{ij}C_{ij}\\quad(\\text{沿任一列}\\ j)\\end{aligned}',
            note: '沿哪一行、哪一列展开，结果都一样。1772 年，拉普拉斯在一篇论文里给出了这种一般的展开法则。证明见本章「排列与 $n!$ 项」一幕：两边是同一批乘积的不同分组。',
          });
          U.paras(text, [
            '右图：点左边的行号或上方的列号，选一条展开的线；按"下一项"一项一项加上去。划掉的行和列变暗，剩下的格子拼成子式。换一条线再算一遍，看总和变不变。',
          ]);
          U.paras(text, [
            '**例 1**　$A=' + texM4([[2, 1, 3], [0, -1, 4], [1, 2, 0]]) + '$，沿第 1 行展开，符号 $+,-,+$：$$\\det A=\\ci{2}\\begin{vmatrix}-1&4\\\\2&0\\end{vmatrix}-\\cj{1}\\begin{vmatrix}0&4\\\\1&0\\end{vmatrix}+\\ck{3}\\begin{vmatrix}0&-1\\\\1&2\\end{vmatrix}$$',
            '三个 2×2：$(-1)\\cdot0-4\\cdot2=-8$，$\\ 0\\cdot0-4\\cdot1=-4$，$\\ 0\\cdot2-(-1)\\cdot1=1$。所以 $\\det A=2(-8)-1(-4)+3\\cdot1=-9$。',
            '验算：沿第 1 列展开（有一个 0，只要算两个 2×2）：$$\\begin{aligned}\\det A&=\\ci{2}\\cdot(-8)-\\ci{0}\\cdot(\\cdots)+\\ci{1}\\begin{vmatrix}1&3\\\\-1&4\\end{vmatrix}\\\\&=-16+7=-9.\\end{aligned}$$',
          ]);
          U.paras(text, [
            '**例 2**　$B=' + texM4([[1, 2, 0, 3], [4, 0, 0, 1], [2, 1, 3, 5], [0, 2, 0, 1]]) + '$。第 3 列只有一个非零元 $b_{33}=3$，沿第 3 列展开，四项里三项是 0；$(-1)^{3+3}=+1$：$$\\det B=\\ck{3}\\begin{vmatrix}1&2&3\\\\4&0&1\\\\0&2&1\\end{vmatrix}$$',
            '这个 3×3 的第 1 列有一个 0，再沿第 1 列展开：$$\\begin{aligned}&1\\begin{vmatrix}0&1\\\\2&1\\end{vmatrix}-4\\begin{vmatrix}2&3\\\\2&1\\end{vmatrix}+0\\\\&=1\\cdot(-2)-4\\cdot(-4)=14.\\end{aligned}$$',
            '$\\det B=3\\times14=42$。若老老实实沿第 1 行展开，要算三个 3×3、每个再拆成三个 2×2——结果仍是 42，右图可以验证。',
          ]);
          U.paras(text, [
            '**零越多越好**：$a_{ij}=0$ 的那一项不必算子式。所以总挑零最多的行或列展开。最极端的情形是三角矩阵：',
          ]);
          W.keybox(text, {
            title: '推论　三角矩阵的行列式',
            tex: '\\det\\begin{bmatrix}u_{11}&*&\\cdots&*\\\\0&u_{22}&\\cdots&*\\\\\\vdots&&\\ddots&\\vdots\\\\0&0&\\cdots&u_{nn}\\end{bmatrix}=u_{11}u_{22}\\cdots u_{nn}',
            note: '证明：沿第 1 列展开，只剩 $u_{11}C_{11}$，而 $M_{11}$ 又是小一号的上三角矩阵；对 $n$ 归纳。下三角同理（沿第 1 行展开）。特别地，$\\det I_n=1$。右图选"上三角"试试。',
          });

          const PRE = {
            ex1: { label: '例 1 · 3×3', A: [[2, 1, 3], [0, -1, 4], [1, 2, 0]] },
            ex2: { label: '例 2 · 4×4', A: [[1, 2, 0, 3], [4, 0, 0, 1], [2, 1, 3, 5], [0, 2, 0, 1]] },
            tri: { label: '上三角', A: [[2, 1, 3, 1], [0, 3, 1, 2], [0, 0, -1, 4], [0, 0, 0, 2]] },
          };
          let key = 'ex2', A = PRE[key].A, n = A.length, line = { c: false, k: 0 }, shown = 1, cur = 0, G = null, fl = 1, flT = null;
          const done = new Set();
          let awarded = ctx.has('a5-lap');
          const cellOf = t => (line.c ? [t, line.k] : [line.k, t]);
          const term = t => { const [i, j] = cellOf(t), a = A[i][j], s = (i + j) % 2 ? -1 : 1, m = a === 0 ? 0 : detL(minor(A, i, j)); return { i, j, a, s, m, v: a * s * m, M: minor(A, i, j) }; };
          const F = W.figure(fig, { title: '沿一行（或一列）展开', class: 'det-lg', legend: [['gold', '展开所沿的线'], ['ink', '子式 $M_{ij}$'], ['muted', '划掉的行与列']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false, cursor: 'pointer',
            draw(p) {
              const c = C(), cols = COLC(c), T = term(cur);
              const nar = p.W < 470;
              const cs = Math.max(16, Math.min(58, (p.H - 64) / n, nar ? (p.W - 90) / n : (p.W * 0.52 - 60) / n));
              const x0 = nar ? (p.W - n * cs) / 2 + 12 : 50, y0 = Math.max(40, (p.H - n * cs) / 2 + 12);
              G = { x0, y0, cs };
              // 行号、列号（可点）
              for (let k = 0; k < n; k++) {
                tab(p, c, x0 - 26, y0 + (k + 0.5) * cs, String(k + 1), !line.c && line.k === k);
                tab(p, c, x0 + (k + 0.5) * cs, y0 - 24, String(k + 1), line.c && line.k === k);
              }
              // 子式的格子（没被划掉的）
              p.px(g => {
                for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                  if (i === T.i || j === T.j) continue;
                  g.fillStyle = Theme.a('ink', T.a === 0 ? 0.035 : 0.085 * fl);
                  p._rr(x0 + j * cs + 3, y0 + i * cs + 3, cs - 6, cs - 6, 6); g.fill();
                }
              });
              // 展开所沿的线
              p.px(g => {
                g.strokeStyle = Theme.a('gold', 0.8); g.lineWidth = 1.3; g.setLineDash([4, 4]);
                if (line.c) p._rr(x0 + line.k * cs + 1, y0 - 2, cs - 2, n * cs + 4, 9); else p._rr(x0 - 2, y0 + line.k * cs + 1, n * cs + 4, cs - 2, 9);
                g.stroke(); g.setLineDash([]);
              });
              // 划线
              p.px(g => {
                g.strokeStyle = Theme.a('muted', 0.55); g.lineWidth = 1.2; g.beginPath();
                g.moveTo(x0 + 6, y0 + (T.i + 0.5) * cs); g.lineTo(x0 + n * cs - 6, y0 + (T.i + 0.5) * cs);
                g.moveTo(x0 + (T.j + 0.5) * cs, y0 + 6); g.lineTo(x0 + (T.j + 0.5) * cs, y0 + n * cs - 6);
                g.stroke();
              });
              // 当前元素的光环
              const px0 = x0 + (T.j + 0.5) * cs, py0 = y0 + (T.i + 0.5) * cs;
              p.px(g => {
                const R = cs * 0.38, gr = g.createRadialGradient(px0, py0, R * 0.6, px0, py0, R * 1.7);
                gr.addColorStop(0, Theme.a('gold', 0.22)); gr.addColorStop(1, Theme.a('gold', 0));
                g.fillStyle = gr; g.beginPath(); g.arc(px0, py0, R * 1.7, 0, Math.PI * 2); g.fill();
                g.strokeStyle = c.gold; g.lineWidth = 1.8; g.beginPath(); g.arc(px0, py0, R, 0, Math.PI * 2); g.stroke();
              });
              // 数字与符号棋盘
              for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                const struck = (i === T.i || j === T.j) && !(i === T.i && j === T.j), onL = line.c ? j === line.k : i === line.k;
                p.labelPx(nfmt(A[i][j]), x0 + (j + 0.5) * cs, y0 + (i + 0.5) * cs + 1, { align: 'center', size: Math.round(cs * 0.36), num: true, color: cols[j], alpha: struck ? 0.24 : 1 });
                p.labelPx((i + j) % 2 ? '−' : '+', x0 + (j + 1) * cs - 9, y0 + i * cs + 10, { align: 'center', size: 10.5, color: onL ? c.gold : c.ink2, alpha: onL ? 0.95 : 0.3 });
              }
              brackets(p, x0 - 7, y0 - 2, n * cs + 14, n * cs + 4, c.ink2);
              if (nar) return;
              // 右侧：这一项
              const rx = x0 + n * cs + 30, mid = (rx + p.W - 10) / 2, ij = (T.i + 1) + '' + (T.j + 1);
              p.labelPx('第 ' + (cur + 1) + ' 项（共 ' + n + ' 项）', mid, y0 - 24, { align: 'center', size: 12, color: c.muted });
              const colT = j => ['\\ci', '\\cj', '\\ck', ''][j] || '';
              const aT = colT(T.j) + '{' + LA.texNum(T.a) + '}';
              p.texPx('cf-h', 'a_{' + ij + '}\\,C_{' + ij + '}=(-1)^{' + (T.i + 1) + '+' + (T.j + 1) + '}\\cdot' + aT + '\\cdot M_{' + ij + '}', mid, y0 + 8, { size: 16 });
              if (T.a === 0) {
                p.texPx('cf-m', '\\cm{M_{' + ij + '}\\ \\text{不必算}}', mid, y0 + n * cs * 0.42, { size: 15 });
                p.texPx('cf-v', 'a_{' + ij + '}=0\\ \\Rightarrow\\ a_{' + ij + '}C_{' + ij + '}=0', mid, y0 + n * cs * 0.78, { size: 15, color: 'muted' });
              } else {
                const cj = [0, 1, 2, 3].filter(j => j !== T.j).slice(0, n - 1);
                const mt = T.M.length ? '\\begin{vmatrix}' + T.M.map(r => r.map((v, k) => (colT(cj[k]) ? colT(cj[k]) + '{' + LA.texNum(v) + '}' : LA.texNum(v))).join('&')).join('\\\\') + '\\end{vmatrix}' : '';
                p.texPx('cf-m', 'M_{' + ij + '}=' + mt + '=' + LA.texNum(T.m), mid, y0 + n * cs * 0.44, { size: n > 3 ? 15 : 16 });
                p.texPx('cf-v', '=(' + (T.s > 0 ? '+1' : '-1') + ')\\cdot' + LA.texNum(T.a) + '\\cdot' + tpar(T.m) + '=\\cx{' + LA.texNum(T.v) + '}', mid, y0 + n * cs * 0.84, { size: 17 });
              }
            },
          });
          p.pointer({
            down: (x, y) => {
              if (!G) return;
              const px = p.X(x), py = p.Y(y), { x0, y0, cs } = G;
              for (let k = 0; k < n; k++) {
                if (Math.hypot(px - (x0 - 26), py - (y0 + (k + 0.5) * cs)) < 14) return setLine(false, k);
                if (Math.hypot(px - (x0 + (k + 0.5) * cs), py - (y0 - 24)) < 14) return setLine(true, k);
              }
              const j = Math.floor((px - x0) / cs), i = Math.floor((py - y0) / cs);
              if (i < 0 || j < 0 || i >= n || j >= n) return;
              const t = line.c ? (j === line.k ? i : -1) : (i === line.k ? j : -1);
              if (t >= 0) { cur = t; shown = Math.max(shown, t + 1); upd(); }
              else setLine(false, i);
            },
          });
          const eq = eqStrip(F);
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: key, onChange: v => { key = v; A = PRE[v].A; n = A.length; setLine(false, 0); } });
          const bNext = W.btn('下一项', () => { if (shown < n) { shown++; cur = shown - 1; } else { shown = 1; cur = 0; } upd(); }, { small: true, icon: 'step' });
          const bAll = W.btn('全部加上', () => { shown = n; cur = n - 1; upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(seg, bNext, bAll);
          F.setCaption('点左边的行号或上方的列号换一条线，点线上的格子看那一项。每格右上角是符号 $(-1)^{i+j}$。');
          const ro = W.readouts(fig);
          const rL = W.readout('展开所沿', { parent: ro, color: 'gold' });
          const rZ = W.readout('要算的子式', { parent: ro });
          const rS = W.readout('已加的项之和', { parent: ro, color: 'violet', big: true });
          const rD = W.readout('$\\det A$', { parent: ro });
          function setLine(isC, k) { line = { c: isC, k }; shown = 1; cur = 0; flash(); upd(); }
          function flash() { if (flT) flT.stop(); flT = U.tween(500, e => { fl = 0.4 + 0.6 * e; p.request(); }, () => { flT = null; fl = 1; }); }
          function upd() {
            const terms = U.range(n).map(term);
            let s = 0; for (let t = 0; t < shown; t++) s += terms[t].v;
            const nz = terms.filter(T => T.a !== 0).length;
            rL.set('第 ' + (line.k + 1) + (line.c ? ' 列' : ' 行'));
            rZ.set(nz + ' 个 ' + (n - 1) + '×' + (n - 1));
            rS.set(nfmt(s) + (shown === n ? ' ✓' : ''));
            rD.set(shown === n ? nfmt(s) : '?');
            const parts = terms.map((T, t) => {
              if (t >= shown) return '\\cm{\\square}';
              const sTxt = LA.texNum(T.a) + '\\cdot' + tpar(T.s * T.m);
              return t === cur ? '\\boxed{' + sTxt + '}' : sTxt;
            });
            eq.innerHTML = U.tex('\\det A=' + parts.join('+') + (shown === n ? '=' + LA.texNum(s) : ''), false);
            bNext.setLabel(shown < n ? '下一项' : '从头再来');
            if (shown === n) {
              done.add(key + (line.c ? 'c' : 'r') + line.k);
              const mine = [...done].filter(x => x.indexOf(key) === 0).length;
              if (mine >= 2 && !awarded) {
                awarded = true;
                ctx.award('a5-lap');
                more(ctx, text, [W.callout(null, { kind: 'good', title: '两条线，同一个数', text: '沿不同的行、列展开，每一项都不一样，总和却始终是同一个 $\\det A$——这就是拉普拉斯定理。' })]);
              }
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 讲解：用消元算行列式（两节） ================= */
      {
        id: 'rowdet', kind: 'lesson', title: '用消元算行列式',
        render(body, ctx) {
          /* ---- 第一节：三条性质与消元法 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '按行展开对任何 $n$ 都管用，可它很慢：一个 $n$ 阶拆成 $n$ 个 $n-1$ 阶，每个再拆……第六章的高斯消元却很快。能不能用**行变换**来算行列式？那就得先知道：每一种行变换让行列式怎样变。' });
          W.keybox(s1.text, {
            title: '定理　行变换与行列式',
            tex: '\\begin{aligned}&\\text{(1) 交换两行：}&&\\det\\ \\text{变号}\\\\&\\text{(2) 某一行乘}\\ k\\text{：}&&\\det\\ \\text{乘}\\ k\\\\&\\text{(3) 某一行加上另一行的}\\ c\\ \\text{倍：}&&\\det\\ \\text{不变}\\end{aligned}',
            note: '$A\\in\\mathbb R^{n\\times n}$，$k$、$c$ 是任意实数。下面用 $\\vec r_1,\\dots,\\vec r_n$ 表示 $A$ 的各行。',
          });
          U.paras(s1.text, [
            '**(2) 的证明**　沿第 $i$ 行展开：$\\det A=\\sum_j a_{ij}C_{ij}$，而 $C_{ij}$ 里根本没有第 $i$ 行的元素。第 $i$ 行乘 $k$，每一项都乘 $k$。同理，第 $i$ 行是两行之和 $\\vec r+\\vec s$ 时，行列式拆成两个之和——**行列式对每一行都是线性的**。',
            '**(1) 的证明**　对 $n$ 归纳。$n=2$：$cb-da=-(ad-bc)$。$n\\ge3$ 时，沿一条没被交换的行展开：每个余子式都是交换了两行的 $n-1$ 阶行列式，按归纳假设各自变号，所以总和变号。',
            '**推论**　两行相同的矩阵，行列式为 0：交换这两行，矩阵没变，行列式却要变号，只能是 0。',
            '**(3) 的证明**　由线性，$$\\begin{aligned}&\\det(\\ldots,\\vec r_i+c\\,\\vec r_j,\\ldots,\\vec r_j,\\ldots)\\\\&=\\det(\\ldots,\\vec r_i,\\ldots,\\vec r_j,\\ldots)+c\\det(\\ldots,\\vec r_j,\\ldots,\\vec r_j,\\ldots),\\end{aligned}$$ 后一个有两行相同，等于 0。',
          ]);
          W.callout(s1.text, { kind: 'think', title: '几何上看', text: '（行和列的地位一样，见本节末的 $\\det A^{\\mathsf T}=\\det A$。）(3) 是剪切，体积不变；(2) 沿一个方向拉伸 $k$ 倍，体积乘 $k$；(1) 是一次镜像，翻面。' });
          W.keybox(s1.text, {
            title: '算法　用消元求行列式',
            tex: '\\det A=\\frac{(-1)^{s}}{k_1k_2\\cdots k_t}\\;u_{11}u_{22}\\cdots u_{nn}',
            note: '用行变换把 $A$ 化成上三角矩阵 $U$：途中交换了 $s$ 次，把某行乘过 $k_1,\\dots,k_t$（只用"交换"和"加倍数"时没有这一项）。由上一幕的推论，$\\det U$ 是对角线之积。若某一列找不到主元，$U$ 的对角线上就有 0，$\\det A=0$。',
          });
          U.paras(s1.text, [
            '**例**　右图把一个 4×4 一步一步化成上三角，旁边记下每一步对行列式的影响。按"下一步"跟着走一遍，最后乘对角线。',
          ]);
          W.keybox(s1.text, {
            title: '推论　转置、乘积与逆',
            tex: '\\begin{gathered}\\det A^{\\mathsf T}=\\det A,\\qquad\\det(AB)=\\det A\\,\\det B,\\\\[4pt]\\det A^{-1}=\\frac{1}{\\det A}\\quad(A\\ \\text{可逆})\\end{gathered}',
            note: '第一条：沿 $A$ 的第 1 行展开，恰好是沿 $A^{\\mathsf T}$ 的第 1 列展开，对应的余子式互为转置，对 $n$ 归纳即得——所以三条性质对**列变换**同样成立。第二条是「行列式为 0」一幕的乘法定理；由它和 $AA^{-1}=I$、$\\det I=1$ 得第三条：可逆矩阵的行列式一定不是 0。',
          });

          const EX = [[0, 4, 2, 6], [1, 1, 0, 2], [2, 4, 3, 7], [1, 3, 2, 2]];
          const PRE = {
            ex: { label: '例题 4×4', A: EX, ops: [{ op: 'scale', i: 0, f: 0.5 }, { op: 'swap', i: 0, j: 1 }, { op: 'add', i: 2, j: 0, f: -2 }, { op: 'add', i: 3, j: 0, f: -1 }, { op: 'add', i: 2, j: 1, f: -1 }, { op: 'add', i: 3, j: 1, f: -1 }, { op: 'swap', i: 2, j: 3 }, { op: 'add', i: 3, j: 2, f: -2 }] },
            sing: { label: '奇异 4×4', A: [[1, 2, 1, 0], [2, 5, 3, 1], [1, 3, 2, 1], [3, 1, 0, 2]] },
            ex3: { label: '3×3（例 1）', A: [[2, 1, 3], [0, -1, 4], [1, 2, 0]] },
          };
          let key = 'ex', S = build(PRE[key]), k = 0, u = 1, tw = null, told = ctx.has('a5-row');
          const F = W.figure(s1.fig, { title: '一步一步化成上三角', class: 'det-lg', legend: [['gold', '被改的行'], ['accent', '交换：变号'], ['violet', '主元（对角线）']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), cols = COLC(c), n = S.n, op = k > 0 ? S.ops[k - 1] : null;
              const M1 = S.mats[k], M0 = k > 0 ? S.mats[k - 1] : M1;
              const nar = p.W < 470;
              const cs = Math.max(16, Math.min(54, (p.H - (nar ? 40 : 64)) / n, nar ? (p.W - 60) / n : (p.W * 0.46 - 40) / n));
              const x0 = nar ? (p.W - n * cs) / 2 : 26, y0 = nar ? Math.max(28, (p.H - n * cs) / 2 + 10) : Math.max(34, (p.H - n * cs) / 2);
              const fin = k === S.ops.length;
              // 行的位置（交换时滑动）
              const rowY = i => {
                let r = i;
                if (op && op.op === 'swap' && u < 1) { if (i === op.i) r = op.j + (op.i - op.j) * U.smoother(u); else if (i === op.j) r = op.i + (op.j - op.i) * U.smoother(u); }
                return y0 + (r + 0.5) * cs;
              };
              // 行的底色
              p.px(g => {
                for (let i = 0; i < n; i++) {
                  let col = null, al = 0;
                  if (op && (op.op === 'add' || op.op === 'scale') && i === op.i) { col = 'gold'; al = 0.16; }
                  if (op && op.op === 'swap' && (i === op.i || i === op.j)) { col = 'accent'; al = 0.15; }
                  if (!col) continue;
                  g.fillStyle = Theme.a(col, al); p._rr(x0 + 2, rowY(i) - cs / 2 + 3, n * cs - 4, cs - 6, 8); g.fill();
                }
                if (op && op.op === 'add') {
                  g.strokeStyle = Theme.a('gold', 0.7); g.lineWidth = 1.2; g.setLineDash([4, 4]);
                  p._rr(x0 + 2, rowY(op.j) - cs / 2 + 3, n * cs - 4, cs - 6, 8); g.stroke(); g.setLineDash([]);
                }
              });
              // 对角线（完成时）
              if (fin) p.px(g => {
                for (let i = 0; i < n; i++) {
                  const cx = x0 + (i + 0.5) * cs, cy = y0 + (i + 0.5) * cs;
                  g.strokeStyle = Theme.a('violet', 0.9); g.lineWidth = 1.8; g.beginPath(); g.arc(cx, cy, cs * 0.36, 0, Math.PI * 2); g.stroke();
                }
              });
              // 数字
              for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                const changing = op && (op.op === 'add' || op.op === 'scale') && i === op.i && u < 1;
                const below = j < i && Math.abs(M1[i][j]) < 1e-12 && isUpperUpTo(M1, j);
                const fs = Math.round(cs * (n > 3 ? 0.33 : 0.36)), base = { align: 'center', size: fs, num: true, color: cols[j] };
                if (changing) {
                  p.labelPx(nfmt(M0[i][j]), x0 + (j + 0.5) * cs, rowY(i) + 1, Object.assign({}, base, { alpha: 1 - u }));
                  p.labelPx(nfmt(M1[i][j]), x0 + (j + 0.5) * cs, rowY(i) + 1, Object.assign({}, base, { alpha: u }));
                } else p.labelPx(nfmt(M1[i][j]), x0 + (j + 0.5) * cs, rowY(i) + 1, Object.assign({}, base, { alpha: below ? 0.3 : 1 }));
              }
              brackets(p, x0 - 6, y0 - 2, n * cs + 12, n * cs + 4, c.ink2);
              if (nar) {
                const t = fin ? (S.zero ? 'det A = 0' : '对角线之积 = ' + nfmt(S.prod)) : op ? circled(k) + ' ' + op.text + '　' + op.eff : '原矩阵';
                p.labelPx(t, p.W / 2, 13, { align: 'center', size: 11.5, color: fin ? c.violet : op && op.op === 'swap' ? c.accent : c.ink2 });
                return;
              }
              // 右侧：账本
              const lx = x0 + n * cs + 30, lw = p.W - lx - 8, nl = S.ops.length + 2;
              const lh = Math.max(17, Math.min(26, (p.H - 30) / (nl + 0.6)));
              let ly = Math.max(16, (p.H - lh * nl) / 2);
              p.labelPx('每一步对行列式的影响', lx, ly, { size: 11.5, color: c.muted });
              ly += lh;
              S.ops.forEach((o, m) => {
                const on = m < k, curL = m === k - 1, al = on ? 1 : 0.28;
                if (curL) p.px(g => { g.fillStyle = Theme.a('ink', 0.07); p._rr(lx - 6, ly - lh / 2 + 1, lw + 4, lh - 2, 5); g.fill(); });
                p.labelPx(circled(m + 1) + ' ' + o.text, lx, ly, { size: lh > 21 ? 12.5 : 11.5, color: c.ink2, alpha: al });
                p.labelPx(o.eff, lx + lw - 6, ly, { align: 'right', size: lh > 21 ? 12.5 : 11.5, color: o.op === 'swap' ? c.accent : o.op === 'scale' ? c.gold : c.muted, alpha: al, mono: true });
                ly += lh;
              });
              const res = fin ? (S.zero ? '出现零主元：det A = 0' : '对角线之积 ' + S.diag.map(nfmt).join('·') + ' = ' + nfmt(S.prod)) : '';
              if (fin) p.labelPx(res, lx, ly, { size: 12.5, color: c.violet, weight: '600' });
            },
          });
          const eq = eqStrip(F);
          const bPrev = W.btn('上一步', () => go(k - 1), { small: true, kind: 'quiet', icon: 'left' });
          const bNext = W.btn('下一步', () => go(k + 1), { small: true, icon: 'right' });
          const seg = W.seg(Object.keys(PRE).map(x => ({ label: PRE[x].label, value: x })), { value: key, onChange: v => { key = v; S = build(PRE[v]); go(0, true); } });
          F.controls.append(bPrev, bNext, seg);
          F.setCaption('金色是这一步被改的行，虚框是拿来"加倍数"的那一行。只有交换和数乘会改变行列式。');
          const ro = W.readouts(s1.fig);
          const rk = W.readout('步骤', { parent: ro });
          const rs = W.readout('交换次数', { parent: ro, color: 'accent' });
          const rK = W.readout('累计因子 $K$', { parent: ro, color: 'gold' });
          const rD = W.readout('$\\det A$', { parent: ro, color: 'violet', big: true });
          function go(m, jump) {
            m = U.clamp(m, 0, S.ops.length);
            const fwd = m === k + 1 && !jump;
            k = m;
            if (tw) { tw.stop(); tw = null; }
            if (fwd) { u = 0; tw = U.tween(650, e => { u = e; p.request(); }, () => { tw = null; u = 1; p.request(); }); } else u = 1;
            upd();
          }
          function upd() {
            const fin = k === S.ops.length, done = S.ops.slice(0, k);
            const sw = done.filter(o => o.op === 'swap').length;
            let K = 1; done.forEach(o => { if (o.op === 'swap') K = -K; else if (o.op === 'scale') K /= o.f; });
            const facs = done.filter(o => o.op !== 'add').map(o => (o.op === 'swap' ? '(-1)' : LA.texNum(1 / o.f)));
            const pre = facs.length ? facs.join('\\cdot') + '\\cdot' : '';
            eq.innerHTML = U.tex('\\det A=' + pre + (fin ? '(' + S.diag.map(tpar).join('\\cdot') + ')=\\cb{' + LA.texNum(S.det) + '}' : '\\det(\\text{当前矩阵})'), false);
            rk.set(k + ' / ' + S.ops.length);
            rs.set(String(sw));
            rK.set(nfmt(K));
            rD.set(fin ? nfmt(S.det) : '?');
            bPrev.disabled = k === 0; bNext.disabled = fin;
            if (fin && key === 'ex' && !told) {
              told = true;
              ctx.award('a5-row');
              more(ctx, s1.text, [W.callout(null, { kind: 'good', title: '记账的结果', text: '提出因子 2，交换两次（$(-1)^2=+1$），对角线之积 $1\\cdot2\\cdot1\\cdot6=12$：$$\\det A=2\\cdot(-1)\\cdot(-1)\\cdot12=24.$$ 一共只做了 8 次行变换。后面「排列与 $n!$ 项」一幕会把 24 项全部加一遍来验算。' })]);
            }
            p.request();
          }
          go(0, true);

          /* ---- 第二节：运算量 ---- */
          const s2 = L.split(body);
          W.why(s2.text, { title: '快多少', text: '按定义展开和用消元，算的是同一个数。可它们的运算量差多少？差别大到什么程度，才让教科书里的定义在计算机里几乎从来不用？' });
          U.paras(s2.text, [
            '数一数加减乘除的总次数。按第 1 行展开 $n$ 阶行列式：先算 $n$ 个 $n-1$ 阶余子式，再做 $n$ 次乘法、$n-1$ 次加减。消元：清理第 $k$ 列时，下面的 $m=n-k$ 行每行要 1 次除法（求倍数）、$m$ 次乘法、$m$ 次减法；最后把对角线乘起来。',
          ]);
          W.keybox(s2.text, {
            title: '运算量（加减乘除的总次数）',
            tex: '\\begin{aligned}\\text{展开：}&\\ E(n)=n\\,E(n-1)+2n-1\\ \\approx\\ e\\cdot n!\\\\\\text{消元：}&\\ G(n)=\\sum_{m=1}^{n-1}m(2m+1)+(n-1)\\ \\approx\\ \\tfrac23n^3\\end{aligned}',
            note: '$E(1)=0$。$E(n)/n!$ 很快趋于 $e\\approx2.718$；莱布尼茨公式（后面一幕）本身就有 $n!$ 项。$G(n)$ 的主项是 $2\\sum m^2\\approx\\tfrac23n^3$。',
          });
          U.paras(s2.text, [
            '$n=20$ 时：$20!\\approx2.4\\times10^{18}$，展开约 $6.6\\times10^{18}$ 次运算——一台每秒十亿次的电脑要算两百多年；消元只要 5149 次，约 5 微秒。',
            '拖动右图的 $n$。纵轴是对数刻度：每往上一格，次数乘 1000。',
          ]);
          W.callout(s2.text, { kind: 'world', title: '计算机怎么算行列式', text: '常用的数值软件（例如 LAPACK，以及建立在它上面的 NumPy、MATLAB）求行列式时，正是先做带行交换的消元（$PA=LU$，第六章），再把 $U$ 的对角线乘起来、按交换次数定符号。' });

          const E = [0, 0]; for (let m = 2; m <= 30; m++) E[m] = m * E[m - 1] + 2 * m - 1;
          const Gc = m => (m - 1) * m * (2 * m - 1) / 3 + m * (m - 1) / 2 + (m - 1);
          let nn = 10;
          const REF = [[Math.log10(1e9), '1 秒'], [Math.log10(1e9 * 3.156e7), '1 年'], [Math.log10(1e9 * 3.156e7 * 1.38e10), '宇宙年龄']];
          const F2 = W.figure(s2.fig, { title: '运算次数（对数刻度）', legend: [['accent', '展开 $E(n)$'], ['blue', '消元 $G(n)$']] });
          const q = new Plot(F2.body, {
            xmin: -2.8, xmax: 26.5, ymin: -1.5, ymax: 29, height: 330, xstep: 5, ystep: 3, xlabel: 'n', ylabel: '', minor: false,
            yfmt: v => (v < 0 ? '' : '10' + sup(v)),
            draw(q) {
              const c = C();
              REF.forEach(([y, s]) => { q.seg(0.3, y, 26.5, y, { color: Theme.a('ink2', 0.35), width: 1, dash: [3, 5] }); q.label(s, 26.2, y, { dy: -9, align: 'right', size: 11, color: c.muted }); });
              const pe = [], pg = [];
              for (let m = 2; m <= 25; m++) { pe.push([m, Math.log10(E[m])]); pg.push([m, Math.log10(Gc(m))]); }
              q.path(pe, { color: c.accent, width: 2.2 });
              q.path(pg, { color: c.blue, width: 2.2 });
              pe.forEach(([x, y]) => q.dot(x, y, { color: c.accent, r: 2.2, glow: false, ring: 0, alpha: 0.7 }));
              pg.forEach(([x, y]) => q.dot(x, y, { color: c.blue, r: 2.2, glow: false, ring: 0, alpha: 0.7 }));
              const ye = Math.log10(E[nn]), yg = Math.log10(Gc(nn));
              q.seg(nn, yg, nn, ye, { color: c.ink2, width: 1.2, dash: [2, 4] });
              q.dot(nn, ye, { color: c.accent, r: 5.5 });
              q.dot(nn, yg, { color: c.blue, r: 5.5 });
              q.label('相差 10' + sup(Math.floor(ye - yg)) + ' 倍以上', nn, (ye + yg) / 2, { dx: nn > 18 ? -8 : 8, align: nn > 18 ? 'right' : 'left', size: 11.5, color: c.ink2, bg: true });
            },
          });
          const sn = W.slider({ label: '$n$', min: 2, max: 25, step: 1, value: nn, decimals: 0, onInput: v => { nn = Math.round(v); upd2(); } });
          F2.controls.append(sn);
          F2.setCaption('三条虚线：一台每秒 $10^9$ 次运算的电脑算 1 秒、1 年、138 亿年（宇宙年龄）能做的运算次数。');
          const ro2 = W.readouts(s2.fig);
          const rE = W.readout('展开 $E(n)$', { parent: ro2, color: 'accent' });
          const rG = W.readout('消元 $G(n)$', { parent: ro2, color: 'blue' });
          const rtE = W.readout('展开要算', { parent: ro2, color: 'accent', big: true });
          const rtG = W.readout('消元要算', { parent: ro2, color: 'blue' });
          function upd2() {
            rE.set(sci(E[nn])); rG.set(sci(Gc(nn)));
            rtE.set(dur(E[nn] / 1e9)); rtG.set(dur(Gc(nn) / 1e9));
            q.request();
          }
          upd2();
        },
      },

      /* ================= 10 高观点：排列与 n! 项（两节） ================= */
      {
        id: 'leibniz', kind: 'deep', title: '排列与 $n!$ 项',
        render(body, ctx) {
          /* ---- 第一节：车与排列 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '按行展开、消元，讲的都是"怎么算"。行列式本身到底是一个什么样的式子？把递归展开彻底摊开，$\\det A$ 是许多乘积之和——是哪些乘积？符号又怎么定？' });
          U.paras(s1.text, [
            '先看 3×3。上一幕的展开式彻底乘开，是六项：$$\\begin{aligned}&a_{11}a_{22}a_{33}+a_{12}a_{23}a_{31}+a_{13}a_{21}a_{32}\\\\-\\,&a_{13}a_{22}a_{31}-a_{11}a_{23}a_{32}-a_{12}a_{21}a_{33}\\end{aligned}$$',
            '每一项从**每一行、每一列各取一个**元素——像在棋盘上摆 3 个互不攻击的"车"。第 $i$ 行的车放在第 $\\sigma(i)$ 列；$\\sigma$ 把 $1,2,\\dots,n$ 重新排了个序，叫一个**排列**。$n$ 个数的排列共有 $n!$ 个，全体记作 $S_n$。',
          ]);
          W.keybox(s1.text, {
            title: '定义　逆序数与符号',
            tex: '\\begin{aligned}\\operatorname{inv}(\\sigma)&=\\#\\{(i,k):\\ i<k,\\ \\sigma(i)>\\sigma(k)\\}\\\\\\operatorname{sgn}(\\sigma)&=(-1)^{\\operatorname{inv}(\\sigma)}\\end{aligned}',
            note: '在棋盘上：一对车，上面那个在下面那个的**右边**，就是一个逆序（右图用朱色细线连起来）。逆序数为偶的叫偶排列，符号 $+1$；为奇的叫奇排列，符号 $-1$。',
          });
          W.keybox(s1.text, {
            title: '定理　莱布尼茨公式',
            tex: '\\det A=\\sum_{\\sigma\\in S_n}\\operatorname{sgn}(\\sigma)\\,a_{1\\sigma(1)}a_{2\\sigma(2)}\\cdots a_{n\\sigma(n)}',
            note: '$n=2$：$a_{11}a_{22}-a_{12}a_{21}$；$n=3$：上面六项；$n=4$：24 项。',
          });
          U.paras(s1.text, [
            '**证明思路**　对 $n$ 归纳。递归定义是 $$\\det A=\\sum_j a_{1j}(-1)^{1+j}M_{1j},$$ 按归纳假设，$M_{1j}$ 是 $(n-1)!$ 项之和，每项对应剩下几行、几列上的一个排列 $\\tau$。',
            '把 $a_{1j}$ 乘进去，就得到 $\\sigma(1)=j$ 的那些项。逆序：第 1 行的车和下面每个列号小于 $j$ 的车各构成一个逆序，共 $j-1$ 个；其余的逆序恰好是 $\\tau$ 的。所以 $\\operatorname{sgn}\\sigma=(-1)^{j-1}\\operatorname{sgn}\\tau=(-1)^{1+j}\\operatorname{sgn}\\tau$，符号对上了。',
            '**回头证明拉普拉斯定理**　把 $n!$ 项按"第 $i$ 行的车在哪一列"分成 $n$ 组。车在第 $j$ 列的那一组，提出 $a_{ij}$ 后剩下的恰好是 $C_{ij}$（同样数逆序，符号是 $(-1)^{i+j}$）。所以对每个 $i$，$\\sum_j a_{ij}C_{ij}$ 都是同一个和；列也一样。',
          ]);
          U.paras(s1.text, [
            '右图：点一个格子，就把这一行的车挪过去；原来占着那一列的车，换到空出的列上。每点一次（交换两个车的列），逆序数的奇偶就变一次——符号翻转。这正是上一幕的"交换变号"。',
            '3×3 的六个排列画出来，三个偶排列正是三条"主对角线"方向（绕回来接上），三个奇排列是"副对角线"——这就是萨吕斯法则（19 世纪法国数学家萨吕斯）。它只对 3×3 成立：4×4 的 24 项，画不成对角线。',
            '用逆序（当时叫"错位"）的奇偶来定每一项的符号，最早见于 1750 年克拉默的书——也就是第六章克拉默法则的出处。',
          ]);

          const A4 = [[0, 4, 2, 6], [1, 1, 0, 2], [2, 4, 3, 7], [1, 3, 2, 2]];
          const A3 = [[2, 1, 3], [0, -1, 4], [1, 2, 0]];
          let N = 4, Am = A4, sig = [0, 1, 2, 3], fl = 1, flT = null, G = null;
          const F = W.figure(s1.fig, { title: '互不攻击的车 = 一个排列', class: 'det-lg', legend: [['gold', '车'], ['accent', '逆序对']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false, cursor: 'pointer',
            draw(p) {
              const c = C(), cols = COLC(c), n = N;
              const nar = p.W < 470;
              const cs = Math.max(16, Math.min(64, (p.H - 44) / n, nar ? (p.W - 70) / n : (p.W * 0.5 - 40) / n));
              const x0 = nar ? (p.W - n * cs) / 2 : 34, y0 = Math.max(24, (p.H - n * cs) / 2 + 4);
              G = { x0, y0, cs };
              // 棋盘
              p.px(g => {
                for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                  g.fillStyle = Theme.a('ink', (i + j) % 2 ? 0.035 : 0.085);
                  g.fillRect(x0 + j * cs, y0 + i * cs, cs, cs);
                }
                g.strokeStyle = Theme.a('ink2', 0.4); g.lineWidth = 1; g.strokeRect(x0, y0, n * cs, n * cs);
              });
              const ctr = i => [x0 + (sig[i] + 0.5) * cs, y0 + (i + 0.5) * cs];
              // 逆序对
              for (let i = 0; i < n; i++) for (let k2 = i + 1; k2 < n; k2++) if (sig[i] > sig[k2]) {
                const a = ctr(i), b = ctr(k2);
                p.px(g => { g.strokeStyle = Theme.a('accent', 0.85); g.lineWidth = 1.6; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
              }
              // 数字
              for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                if (sig[i] === j) continue;
                p.labelPx(nfmt(Am[i][j]), x0 + (j + 0.5) * cs, y0 + (i + 0.5) * cs + 1, { align: 'center', size: Math.round(cs * 0.3), num: true, color: cols[j], alpha: 0.5 });
              }
              // 车
              for (let i = 0; i < n; i++) {
                const [x, y] = ctr(i), R = cs * 0.33 * (0.9 + 0.1 * fl);
                p.px(g => {
                  const gr = g.createRadialGradient(x, y, R * 0.7, x, y, R * 1.8);
                  gr.addColorStop(0, Theme.a('gold', 0.3)); gr.addColorStop(1, Theme.a('gold', 0));
                  g.fillStyle = gr; g.beginPath(); g.arc(x, y, R * 1.8, 0, Math.PI * 2); g.fill();
                  g.fillStyle = Am[i][sig[i]] === 0 ? Theme.a('gold', 0.35) : c.gold; g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.fill();
                });
                p.labelPx(nfmt(Am[i][sig[i]]), x, y + 1, { align: 'center', size: Math.round(cs * 0.3), num: true, color: c.panel, weight: '700' });
              }
              for (let i = 0; i < n; i++) p.labelPx(String(i + 1), x0 - 14, y0 + (i + 0.5) * cs, { align: 'center', size: 11, color: c.muted });
              for (let j = 0; j < n; j++) p.labelPx(String(j + 1), x0 + (j + 0.5) * cs, y0 - 12, { align: 'center', size: 11, color: c.muted });
              if (nar) return;
              // 右侧
              const rx = x0 + n * cs + 24, mid = (rx + p.W - 8) / 2;
              const inv = invs(sig), sg = inv.length % 2 ? -1 : 1, prod = sig.reduce((s, j, i) => s * Am[i][j], 1);
              p.texPx('lb-s', '\\sigma=\\begin{pmatrix}' + U.range(n).map(i => i + 1).join('&') + '\\\\' + sig.map(j => '\\cx{' + (j + 1) + '}').join('&') + '\\end{pmatrix}', mid, y0 + n * cs * 0.12, { size: 18 });
              p.texPx('lb-i', '\\operatorname{inv}(\\sigma)=' + inv.length + (inv.length ? '\\ \\ \\cm{' + inv.slice(0, 6).map(([a, b]) => '(' + (a + 1) + ',' + (b + 1) + ')').join('') + '}' : ''), mid, y0 + n * cs * 0.38, { size: 15 });
              p.texPx('lb-g', '\\operatorname{sgn}(\\sigma)=' + (sg > 0 ? '+1' : '-1'), mid, y0 + n * cs * 0.58, { size: 17, color: sg > 0 ? 'blue' : 'accent' });
              p.texPx('lb-t', (sg > 0 ? '+' : '-') + sig.map((j, i) => 'a_{' + (i + 1) + (j + 1) + '}').join('') + '=' + (sg > 0 ? '+' : '-') + sig.map((j, i) => tpar(Am[i][j])).join('\\cdot') + '=\\cb{' + LA.texNum(sg * prod) + '}', mid, y0 + n * cs * 0.84, { size: n > 3 ? 14.5 : 16 });
            },
          });
          p.pointer({
            down: (x, y) => {
              if (!G) return;
              const px = p.X(x), py = p.Y(y), j = Math.floor((px - G.x0) / G.cs), i = Math.floor((py - G.y0) / G.cs);
              if (i < 0 || j < 0 || i >= N || j >= N || sig[i] === j) return;
              const k2 = sig.indexOf(j); sig[k2] = sig[i]; sig[i] = j;
              seen.add(sig.join(''));
              if (flT) flT.stop(); flT = U.tween(400, e => { fl = e; p.request(); }, () => { flT = null; fl = 1; });
              upd();
            },
          });
          const seen = new Set(['0123']);
          const segN = W.seg([{ label: '4×4', value: 4 }, { label: '3×3', value: 3 }], { value: N, onChange: v => { N = v; Am = v === 4 ? A4 : A3; sig = U.range(v); seen.clear(); upd(); } });
          const bRe = W.btn('复位（主对角线）', () => { sig = U.range(N); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(segN, bRe);
          F.setCaption('点任意一格：这一行的车移过去，和占着那一列的车交换列。金色车里的数相乘，再乘符号，就是这一项。');
          const ro = W.readouts(s1.fig);
          const rP = W.readout('排列 $\\sigma$', { parent: ro, color: 'gold' });
          const rI = W.readout('逆序数', { parent: ro, color: 'accent' });
          const rG = W.readout('$\\operatorname{sgn}\\sigma$', { parent: ro });
          const rT = W.readout('这一项', { parent: ro, color: 'violet', big: true });
          function upd() {
            const inv = invs(sig), sg = inv.length % 2 ? -1 : 1, prod = sig.reduce((s, j, i) => s * Am[i][j], 1);
            rP.set('(' + sig.map(j => j + 1).join(' ') + ')'); rI.set(String(inv.length)); rG.set(sg > 0 ? '+1 偶' : '−1 奇'); rT.set(nfmt(sg * prod));
            p.request();
          }
          upd();

          /* ---- 第二节：列举全部 ---- */
          const s2 = L.split(body);
          W.why(s2.text, { title: '一项不落', text: '莱布尼茨公式说：把 $n!$ 个排列一个不落地列出来，每个算一项，加起来，就是行列式。4×4 一共 24 项——加起来真的等于消元算出的那个数吗？' });
          U.paras(s2.text, [
            '右图的矩阵就是上一幕消元的那个 $A$（$\\det A=24$）。按"列举全部"，24 个小棋盘依次亮起：{k|蓝色}是 $+$ 项，{j|朱色}是 $-$ 项；车落在 0 上的项是 0，变暗。',
          ]);
          W.keybox(s2.text, {
            title: '定理　行列式由三条性质唯一决定',
            tex: '\\begin{aligned}&\\text{(i) 多线性：对每一行都是线性的}\\\\&\\text{(ii) 交错：有两行相同，则为}\\ 0\\\\&\\text{(iii) 规范：}\\det I=1\\end{aligned}',
            note: '满足这三条的函数 $\\mathbb R^{n\\times n}\\to\\mathbb R$ 只有一个，就是 $\\det$（这里只陈述）。思路：由 (i) 把每一行拆成标准基行向量的组合，$\\det A$ 就拆成 $n^n$ 项；(ii) 让有重复的项全为 0，只剩 $n!$ 个排列；(ii)、(iii) 再定出每个排列项的值 $\\operatorname{sgn}\\sigma$——正是莱布尼茨公式。',
          });
          U.paras(s2.text, [
            '这三条也正是"体积"该有的样子：一条边拉长 $k$ 倍，体积乘 $k$；两条边重合，压扁成 0；单位立方体体积为 1。所以对任意 $n$，$|\\det A|$ 是 $A$ 的 $n$ 个列向量张成的平行多面体的 **$n$ 维体积**，符号表示定向（"翻没翻面"）。本章开头的"面积的倍数"和这里的代数公式，是同一个东西。',
          ]);

          let N2 = 4, B = A4, PS = perms(4), shownK = 0, anim = null, G2 = null, said = ctx.has('a5-leib');
          const F2 = W.figure(s2.fig, { title: '24 个排列，24 项', legend: [['blue', '$+$ 项'], ['accent', '$-$ 项'], ['gold', '车']] });
          const q = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 360, grid: false, axes: false,
            draw(q) {
              const c = C(), n = N2, tot = PS.length, nc = n === 4 ? 6 : 3, nr = Math.ceil(tot / nc);
              const bw = (q.W - 16) / nc, bh = (q.H - 12) / nr;
              const s = Math.max(5, Math.min(bw * 0.6, bh - 30) / n);
              G2 = { bw, bh, s };
              PS.forEach((sg, t) => {
                const r = Math.floor(t / nc), cc = t % nc;
                const bx = 8 + cc * bw + (bw - n * s) / 2, by = 6 + r * bh + (bh - n * s - 20) / 2;
                const on = t < shownK, cur = t === shownK - 1;
                const sign = invs(sg).length % 2 ? -1 : 1, v = sign * sg.reduce((u, j, i) => u * B[i][j], 1);
                const col = sign > 0 ? 'blue' : 'accent', zero = v === 0;
                const al = !on ? 0.22 : zero ? 0.45 : 1;
                q.px(g => {
                  g.globalAlpha = al;
                  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = Theme.a('ink', (i + j) % 2 ? 0.04 : 0.09); g.fillRect(bx + j * s, by + i * s, s, s); }
                  if (cur) { g.fillStyle = Theme.a(col, 0.18); q._rr(bx - 6, by - 6, n * s + 12, n * s + 28, 6); g.fill(); }
                  g.strokeStyle = on ? Theme.a(col, zero ? 0.5 : 0.95) : Theme.a('ink2', 0.5); g.lineWidth = cur ? 2 : 1.2;
                  g.strokeRect(bx, by, n * s, n * s);
                  sg.forEach((j, i) => {
                    g.fillStyle = on ? (B[i][j] === 0 ? Theme.a('ink2', 0.5) : c.gold) : Theme.a('ink2', 0.7);
                    g.beginPath(); g.arc(bx + (j + 0.5) * s, by + (i + 0.5) * s, s * 0.3, 0, Math.PI * 2); g.fill();
                  });
                  g.globalAlpha = 1;
                });
                q.labelPx(on ? (v > 0 ? '+' : v < 0 ? '−' : '') + nfmt(Math.abs(v)) : (sign > 0 ? '+' : '−'), bx + n * s / 2, by + n * s + 11, { align: 'center', size: 12, mono: true, color: on && !zero ? c[col] : c.muted, alpha: on ? 1 : 0.5 });
              });
            },
          });
          const segN2 = W.seg([{ label: '4×4 · 24 项', value: 4 }, { label: '3×3 · 6 项', value: 3 }], { value: N2, onChange: v => { stopE(); N2 = v; B = v === 4 ? A4 : A3; PS = perms(v); shownK = 0; F2.head.querySelector('.fig-title').innerHTML = U.md(v === 4 ? '24 个排列，24 项' : '6 个排列，6 项（萨吕斯）'); upd2(); } });
          const play = W.playBtn(on => { if (on) startE(); else stopE(); }, { small: true, label: '列举全部' });
          const bStep = W.btn('一项', () => { stopE(); if (shownK >= PS.length) shownK = 0; shownK++; upd2(); }, { small: true, kind: 'quiet', icon: 'step' });
          F2.controls.append(segN2, play, bStep);
          F2.setCaption('每个小棋盘是一个排列：金点是车。项的值 = 符号 × 车下面的数之积。');
          const ro2 = W.readouts(s2.fig);
          const rk = W.readout('已列出', { parent: ro2 });
          const rz = W.readout('其中不为 0', { parent: ro2 });
          const rs = W.readout('累加', { parent: ro2, color: 'violet', big: true });
          const rd = W.readout('消元得到的 $\\det$', { parent: ro2, color: 'blue' });
          function startE() {
            stopE();
            if (shownK >= PS.length) shownK = 0;
            play.playing = true;
            let acc = 0;
            anim = U.loop(dt => { acc += dt; if (acc >= 0.32) { acc = 0; shownK++; upd2(); if (shownK >= PS.length) { play.playing = false; anim = null; return false; } } });
          }
          function stopE() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          function upd2() {
            let sum = 0, nz = 0;
            PS.slice(0, shownK).forEach(sg => { const v = (invs(sg).length % 2 ? -1 : 1) * sg.reduce((u, j, i) => u * B[i][j], 1); sum += v; if (v !== 0) nz++; });
            const dB = Math.round(LA.det(B));
            rk.set(shownK + ' / ' + PS.length); rz.set(String(nz)); rs.set(nfmt(sum) + (shownK === PS.length ? (sum === dB ? ' ✓' : '') : '')); rd.set(nfmt(dB));
            if (shownK === PS.length && N2 === 4 && !said) {
              said = true;
              ctx.award('a5-leib');
              more(ctx, s2.text, [W.callout(null, { kind: 'good', title: '对上了', text: '24 项里只有 ' + nz + ' 项不为 0，加起来是 ' + nfmt(sum) + '——和消元记账得到的 $\\det A=24$ 一模一样。可 $n=20$ 时，这个和有 $20!\\approx2.4\\times10^{18}$ 项：定义用来理解，消元用来计算。' })]);
            }
            q.request();
          }
          upd2();
        },
      },

      /* ================= 11 应用 · 化学：镜像分子 ================= */
      {
        id: 'chiral', kind: 'world', tag: '化学', title: '镜像分子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '把左手举到镜子前，镜子里是一只右手。两只手一模一样，可怎么转，也不能让右手和左手完全重合——戴手套时最清楚。',
            '许多分子也是这样。右图左边是**丙氨酸**（一种氨基酸）：中间一个碳原子，连着四个不同的基团。右边是它在镜子里的像。',
            '拖动右边的分子，把它转一转：能不能让四个基团都和左边对齐？',
            '镜子里的像，COOH 和 CH₃ 本来就对齐了，可 NH₂ 和 H 正好对调。按"换一对对齐"，每次都只能对上两个——另外两个总是对调。',
          ]);
          U.paras(text, [
            '**这里的线性代数**：旋转的行列式是 $+1$——不改变体积，也不翻面；镜像的行列式是 $-1$。',
            '右边的分子 = 左边的分子先照一次镜子、再转若干下。由乘法定理，这个变换的行列式是 $(-1)\\times(+1)\\times(+1)\\times\\cdots=-1$，永远不会是 $+1$。所以没有哪一个旋转能把它变回原样。',
            '切换成"转过的原分子"再试：它的行列式是 $+1$，四个基团都能对齐。',
          ]);
          W.callout(text, { kind: 'world', title: '为什么要紧', text: '化学家把这种性质叫**手性**。生物体内的氨基酸几乎全是"左手型"（L-型）。药物的两个镜像体，在身体里的作用可能完全不同：20 世纪 60 年代初"反应停"（沙利度胺）事件之后，药物研究格外重视手性——这种药的两种镜像体作用不同，而且在体内会互相转化。' });

          // 基团方向（L-丙氨酸，费歇尔投影：COOH 上、CH₃ 下、NH₂ 左、H 右；横向的键朝向观者）
          const G = [
            { name: 'COOH', col: 'accent', r: 10, v: unit([0, 0.7071, 1]) },
            { name: 'CH₃', col: 'muted', r: 10, v: unit([0, 0.7071, -1]) },
            { name: 'NH₂', col: 'blue', r: 10, v: unit([-1, -0.7071, 0]) },
            { name: 'H', col: 'ink', r: 7, v: unit([1, -0.7071, 0]) },
          ];
          const S = [[-1, 0, 0], [0, 1, 0], [0, 0, 1]];
          const view = { yaw: 0, pitch: 0.2 };
          const CL = [-1.75, 0, 0], CR = [1.75, 0, 0], BOND = 0.95;
          let mode = 'mirror', R = I3(), pair = 0, tw = null, said4 = false;
          const SM = () => (mode === 'mirror' ? S : I3());
          const RS = () => LA.mul(R, SM());
          const match = () => { const T = RS(); return G.filter(g => LA.dot(LA.mv(T, g.v), g.v) > Math.cos(20 * Math.PI / 180)).length; };
          const F = W.figure(fig, { title: '左边与右边，能不能重合？', class: 'det-lg', legend: [['accent', 'COOH'], ['blue', 'NH₂'], ['muted', 'CH₃'], ['ink', 'H']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 360, grid: false, axes: false, cursor: 'grab',
            draw(p) {
              const c = C();
              const sc = Math.min(p.W / 6.6, p.H / 3.3), cam = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: p.W / 2, cy: p.H * 0.47 });
              // 镜面
              LA.poly3(p, cam, [[0, -1.3, -1.25], [0, 1.3, -1.25], [0, 1.3, 1.25], [0, -1.3, 1.25]], { fill: c.ink2, fillAlpha: .05, color: Theme.a('ink2', .4), width: 1, dash: [4, 5], glow: false });
              const top = cam.P(0, 0, 1.25);
              p.labelPx('镜面', top[0], top[1] - 10, { align: 'center', size: 11, color: c.muted });
              molecule(p, cam, c, CL, I3());
              molecule(p, cam, c, CR, RS());
              const bl = cam.P(CL[0], 0, -1.25), br = cam.P(CR[0], 0, -1.25);
              p.labelPx('L-丙氨酸', bl[0], Math.min(p.H - 12, bl[1] + 16), { align: 'center', size: 12, color: c.ink2 });
              p.labelPx(mode === 'mirror' ? 'D-丙氨酸（镜像）' : 'L-丙氨酸（转过）', br[0], Math.min(p.H - 12, br[1] + 16), { align: 'center', size: 12, color: c.ink2 });
            },
          });
          function molecule(p, cam, c, ctr, T) {
            const P0 = cam.P(...ctr), items = G.map(g => { const w = LA.add(ctr, LA.scale(LA.mv(T, g.v), BOND)); return { g, P: cam.P(...w) }; });
            const all = items.concat([{ g: null, P: P0 }]).sort((a, b) => a.P[2] - b.P[2]);
            all.forEach(it => {
              if (it.g) p.seg(p.ix(P0[0]), p.iy(P0[1]), p.ix(it.P[0]), p.iy(it.P[1]), { color: Theme.a('ink2', .55), width: 3.2, glow: false });
              const col = it.g ? c[it.g.col] : c.ink2;
              p.px(g2 => {
                g2.beginPath(); g2.arc(it.P[0], it.P[1], it.g ? it.g.r : 7.5, 0, Math.PI * 2);
                g2.fillStyle = col; g2.fill();
                g2.lineWidth = 2; g2.strokeStyle = c.panel; g2.stroke();
              });
              if (it.g) {
                const dx = it.P[0] - P0[0], dy = it.P[1] - P0[1], L0 = Math.hypot(dx, dy) || 1, off = it.g.r + 13;
                p.labelPx(it.g.name, it.P[0] + dx / L0 * off * 1.25, it.P[1] + dy / L0 * off, { align: 'center', size: 11.5, color: c.ink, bg: true });
              }
            });
          }
          // 拖动：像转动一个轨迹球
          let last = null;
          p.pointer({
            down: (x, y, e) => { last = [e.clientX, e.clientY]; if (tw) { tw.stop(); tw = null; } return true; },
            move: (x, y, pressed, e) => {
              if (!last || !pressed) return;
              const dx = e.clientX - last[0], dy = e.clientY - last[1];
              last = [e.clientX, e.clientY];
              const L0 = Math.hypot(dx, dy);
              if (L0 < 0.5) return;
              const sy = Math.sin(view.yaw), cy = Math.cos(view.yaw), sp = Math.sin(view.pitch), cp = Math.cos(view.pitch);
              const up = [sy * sp, cy * sp, cp], right = [cy, -sy, 0];
              const ax = unit(LA.add(LA.scale(up, dx), LA.scale(right, dy)));
              R = ortho(LA.mul(rotAxis(ax, L0 * 0.012), R));
              upd();
            },
            up: () => { last = null; },
          });
          const segM = W.seg([{ label: '右边：镜像', value: 'mirror' }, { label: '右边：转过的原分子', value: 'rot' }], {
            value: mode, onChange: v => { mode = v; R = v === 'mirror' ? I3() : ortho(LA.mul(rotAxis(unit([0.3, 1, 0.5]), 2.2), rotAxis([1, 0, 0], 0.9))); said4 = false; upd(); },
          });
          const bAlign = W.btn('换一对对齐', () => alignPair(), { small: true, icon: 'refresh' });
          F.controls.append(segM, bAlign);
          F.setCaption('拖动画面，转的是右边那个分子。两个基团的方向夹角小于 20°，就算对齐。');
          const ro = W.readouts(fig);
          const rd = W.readout('从左边到右边的变换 $\\det$', { parent: ro, big: true });
          const rm = W.readout('对齐的基团', { parent: ro });
          /** 转动右边的分子，让第 pair 对基团的方向与左边一致 */
          function alignPair() {
            const PAIRS = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]];
            const [ia, ib] = PAIRS[pair % PAIRS.length]; pair++;
            const T = RS(), wa = LA.mv(T, G[ia].v), wb = LA.mv(T, G[ib].v);
            const frame = (a, b) => { const e1 = unit(a), e2 = unit(LA.sub(b, LA.scale(e1, LA.dot(b, e1)))); return [e1, e2, LA.cross(e1, e2)]; };
            const Fa = frame(G[ia].v, G[ib].v), Fb = frame(wa, wb);
            const Q = LA.mul(LA.T(Fa), Fb);       // 把 Fb 转到 Fa
            const { axis, angle } = axisAngle(Q), R0 = R.map(r => r.slice());
            if (tw) tw.stop();
            if (angle < 1e-6) return;
            tw = U.tween(900, e => { R = ortho(LA.mul(rotAxis(axis, angle * e), R0)); upd(); }, () => { tw = null; }, U.smoother);
          }
          function upd() {
            const m = match(), d = LA.det(RS());
            rd.set(U.fmt(d, 2, { fixed: true }));
            rd.classList.toggle('c-accent', d < 0); rd.classList.toggle('c-blue', d > 0);
            rm.set(m + ' / 4');
            if (mode === 'rot' && m === 4 && !said4) {
              said4 = true;
              more(ctx, text, [W.callout(null, { kind: 'good', title: '重合了', text: '转过的原分子，行列式是 $+1$，可以转回原样。换回"镜像"再试：无论怎么转，最多只能对上两个。' })]);
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用 · 测绘：只用坐标量出面积 ================= */
      {
        id: 'survey', kind: 'world', tag: '测绘', title: '只用坐标量出地块的面积',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '测量员绕着一块地走一圈，在每个拐角记下坐标：往东多少米、往北多少米。回到办公室，怎样只用这一串坐标算出面积？',
            '取一个参考点 $O$，把它和相邻两个拐角 $P_i$、$P_{i+1}$ 连成三角形。三角形的面积，是两支箭头 $\\overrightarrow{OP_i}$、$\\overrightarrow{OP_{i+1}}$ 围成的平行四边形的一半，也就是 $\\frac12$ 个 2×2 行列式。',
          ]);
          W.keybox(text, {
            title: '鞋带公式（O 取在原点）',
            tex: '\\begin{aligned}S&=\\frac12\\sum_i\\det\\begin{bmatrix}x_i&x_{i+1}\\\\y_i&y_{i+1}\\end{bmatrix}\\\\&=\\frac12\\sum_i\\big(x_iy_{i+1}-x_{i+1}y_i\\big)\\end{aligned}',
            note: '交叉相乘的样子像系鞋带，因此得名。1769 年迈斯特、1795 年高斯都写下过它。',
          });
          U.paras(text, [
            '妙处在负号：有些三角形伸到了地块外面，可它们的行列式是负的（{j|朱色}），一正一负正好抵消，剩下的恰好是地块本身。',
            '拖动 $O$：每个三角形都变了，总和却纹丝不动。拖动"逐个加上"，看三角形一个一个累加起来。',
            '今天的地图软件计算平面上多边形的面积，用的往往还是这条公式。',
          ]);
          W.callout(text, { kind: 'think', title: '顺时针走一圈呢', text: '每一项都变号，结果是负的面积——取绝对值就行。要是边线交叉了，正负抵消的结果就不再是"面积"了（右图会提醒你）。' });

          let P = (ctx.state.P || [[1.2, 1], [5.6, 0.6], [7.6, 3.2], [6, 6], [3, 5.2], [0.6, 3.6]]).map(q => q.slice());
          let O = [0, 0], k = P.length;
          const tri = i => { const a = P[i], b = P[(i + 1) % P.length]; return ((a[0] - O[0]) * (b[1] - O[1]) - (b[0] - O[0]) * (a[1] - O[1])) / 2; };
          const F = W.figure(fig, { title: '一块地（1 格 = 10 米，示意）', legend: [['gold', '拐角'], ['blue', '正的三角形'], ['accent', '负的三角形']] });
          const p = new Plot(F.body, {
            xmin: -1.2, xmax: 9.2, ymin: -1, ymax: 7, equal: true, height: 350, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y',
            draw(p) {
              const c = C(), n = P.length;
              p.poly(P, { fill: Theme.a('gold', .07), stroke: false });
              for (let i = 0; i < n; i++) {
                const a = P[i], b = P[(i + 1) % n], s = tri(i), on = i < k;
                const col = s >= 0 ? 'blue' : 'accent';
                p.poly([O, a, b], { fill: Theme.a(col, on ? (i === k - 1 ? .34 : .2) : .04), color: Theme.a(col, on ? .75 : .18), width: 1, glow: false });
              }
              p.poly(P, { color: c.gold, width: 2.2 });
              for (let i = 0; i < n; i++) p.label('P' + (i + 1), P[i][0], P[i][1], { dx: 11, dy: -12, size: 11.5, color: c.gold });
              p.label('O', O[0], O[1], { dx: -14, dy: 12, size: 12, color: c.ink2, weight: '600' });
            },
          });
          P.forEach((_, i) => p.handle({ get: () => P[i], color: 'gold', set: (x, y) => { P[i] = [Math.round(U.clamp(x, -1, 9) * 2) / 2, Math.round(U.clamp(y, -0.8, 6.8) * 2) / 2]; upd(); }, onEnd: () => { ctx.state.P = P; ctx.save(); } }));
          p.handle({ get: () => O, color: 'ink2', set: (x, y) => { O = [Math.round(U.clamp(x, -1, 9) * 2) / 2, Math.round(U.clamp(y, -0.8, 6.8) * 2) / 2]; upd(); } });
          const sk = W.slider({ label: '逐个加上', min: 1, max: P.length, step: 1, value: k, decimals: 0, fmt: v => '前 ' + v + ' 个', onInput: v => { k = Math.round(v); upd(); } });
          F.controls.append(sk);
          const ro = W.readouts(fig);
          const rk = W.readout('第 k 个三角形', { parent: ro });
          const rs = W.readout('前 k 个之和', { parent: ro, color: 'blue' });
          const rS = W.readout('地块面积（全部加起来）', { parent: ro, color: 'gold', big: true });
          function crossed() {
            const n = P.length, X = (a, b, c2, d) => { const o = (p1, p2, p3) => (p2[0] - p1[0]) * (p3[1] - p1[1]) - (p2[1] - p1[1]) * (p3[0] - p1[0]); return o(a, b, c2) * o(a, b, d) < 0 && o(c2, d, a) * o(c2, d, b) < 0; };
            for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (X(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n])) return true; }
            return false;
          }
          function upd() {
            let s = 0; for (let i = 0; i < k; i++) s += tri(i);
            let all = 0; for (let i = 0; i < P.length; i++) all += tri(i);
            const sq = v => U.fmt(v * 100, 0) + ' m²';
            rk.set((tri(k - 1) >= 0 ? '+' : '') + sq(tri(k - 1)));
            rs.set(sq(s));
            rS.set(sq(Math.abs(all)));
            F.setCaption(crossed() ? '**边线交叉了**：正负抵消之后的结果，已经不是这块地的面积。' : all < 0 ? '这一圈是**顺时针**走的：总和为负，取绝对值。' : '逆时针走一圈：总和就是面积。金点可拖，灰点 $O$ 也可拖。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 13 趣题：64 = 65？ ================= */
      {
        id: 'paradox', kind: 'puzzle', title: '64 = 65？',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一块 8×8 的棋盘，面积 64。沿右图的线剪成四块：两个梯形、两个三角形。',
            '拖动"拼接"，把它们拼成一个 13×5 的长方形——面积是 65！多出来的那一格，是从哪里来的？',
          ]);
          let a = 8, tA = 0, z = 1, revealed = !!ctx.state.revealed;
          const FIB = { 5: 3, 8: 5, 13: 8 };
          const quiz = W.quiz(text, {
            q: '你怎么看？',
            options: ['剪的时候棋盘被拉长了一点', '长方形的"对角线"其实不直，中间有一条细缝', '13 × 5 其实也等于 64', '剪开再拼，面积本来就可以变'],
            answer: 1,
            explain: '对。放大看看（第二个滑块）。',
            wrongExplain: '是一条细缝。放大看看（第二个滑块）。',
            onResult: () => reveal(),
          });

          const pieces = () => {
            const b = FIB[a], c = a - b;
            return [
              { pts: [[0, b], [a, b], [a, a]], rot: 0, T: [0, -b], kind: 'violet' },
              { pts: [[0, b], [a, a], [0, a]], rot: 0, T: [b, -c], kind: 'violet' },
              { pts: [[0, 0], [b, 0], [c, b], [0, b]], rot: Math.PI / 2, T: [a + b, 0], kind: 'gold' },
              { pts: [[a, b], [c, b], [b, 0], [a, 0]], rot: Math.PI / 2, T: [b, -c], kind: 'gold' },
            ];
          };
          /** 第 k 块在进度 s 时的位置（绕自身中心转、同时平移） */
          function pose(pc, s) {
            const n = pc.pts.length, c0 = [pc.pts.reduce((u, q) => u + q[0], 0) / n, pc.pts.reduce((u, q) => u + q[1], 0) / n];
            const Rf = th => [[Math.cos(th), -Math.sin(th)], [Math.sin(th), Math.cos(th)]];
            const c1 = LA.add(tf(Rf(pc.rot), c0), pc.T), Rs = Rf(pc.rot * s);
            return q => LA.add(LA.add(c0, LA.scale(LA.sub(c1, c0), s)), tf(Rs, LA.sub(q, c0)));
          }
          const prog = k => U.smoother(U.clamp((tA - 0.14 * k) / 0.58, 0, 1));
          function sliver() { const b = FIB[a], c = a - b; return { pts: [[0, 0], [a, c], [a + b, b], [b, b - c]], d: a * (b - c) - c * b }; }
          function setView() {
            const b = FIB[a], W0 = a + b + 1.4, H0 = a + 1.4, cx0 = (a + b) / 2, cy0 = a / 2 - 0.2;
            const k = 1 - 1 / z, cx = U.lerp(cx0, b, k), cy = U.lerp(cy0, 2 * b - a, k);
            p.setView(cx - W0 / 2 / z, cx + W0 / 2 / z, cy - H0 / 2 / z, cy + H0 / 2 / z);
          }
          const F = W.figure(fig, { title: '剪开，再拼起来', legend: [['gold', '梯形'], ['violet', '三角形'], ['blue', '缝隙'], ['accent', '重叠']] });
          const p = new Plot(F.body, {
            xmin: -0.7, xmax: 13.7, ymin: -0.9, ymax: 8.5, equal: true, height: 330, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), PS = pieces();
              PS.forEach((pc, k) => {
                const f = pose(pc, prog(k)), pts = pc.pts.map(f);
                p.px(g => {
                  g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(p.X(q[0]), p.Y(q[1])) : g.moveTo(p.X(q[0]), p.Y(q[1])))); g.closePath();
                  g.fillStyle = Theme.a(pc.kind, .24); g.fill();
                  g.save(); g.clip();
                  g.fillStyle = Theme.a('ink', .16);
                  for (let i = 0; i < a; i++) for (let j = 0; j < a; j++) {
                    if ((i + j) % 2) continue;
                    const cs = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(f);
                    g.beginPath(); cs.forEach((q, m) => (m ? g.lineTo(p.X(q[0]), p.Y(q[1])) : g.moveTo(p.X(q[0]), p.Y(q[1])))); g.closePath(); g.fill();
                  }
                  g.restore();
                });
                p.poly(pts, { color: c[pc.kind], width: 1.6 });
              });
              const done = Math.min(...PS.map((_, k) => prog(k)));
              if (done > 0.999 && (revealed || z >= 2.5)) {
                const s = sliver();
                p.poly(s.pts, { fill: Theme.a(s.d > 0 ? 'blue' : 'accent', .55), color: s.d > 0 ? c.blue : c.accent, width: 1.2 });
              }
              if (z > 1.4) p.labelPx('放大 ' + U.fmt(z, 1) + ' 倍', p.W - 16, 16, { align: 'right', base: 'top', size: 12, color: c.ink2, bg: true });
            },
          });
          const segA = W.seg([{ label: '5×5', value: 5 }, { label: '8×8', value: 8 }, { label: '13×13', value: 13 }], { value: a, onChange: v => { a = v; setView(); upd(); } });
          const st = W.slider({ label: '拼接', min: 0, max: 1, step: 0.01, value: 0, fmt: v => Math.round(v * 100) + '%', onInput: v => { tA = v; upd(); } });
          const sz = W.slider({ label: '放大', min: 1, max: 16, log: true, value: 1, fmt: v => U.fmt(v, 1) + '×', onInput: v => { z = v; setView(); upd(); } });
          F.controls.append(segA, st, sz);
          F.setCaption('格子跟着各块一起移动。拼好之后，把"放大"拉大，盯住长方形中间那条"对角线"。');
          const ro = W.readouts(fig);
          const r1 = W.readout('正方形', { parent: ro });
          const r2 = W.readout('长方形', { parent: ro });
          const r3 = W.readout('细缝的 $\\det$', { parent: ro, color: 'blue', big: true });
          function upd() {
            const b = FIB[a], s = sliver();
            r1.set(a + ' × ' + a + ' = ' + a * a);
            r2.set((a + b) + ' × ' + b + ' = ' + (a + b) * b);
            r3.set(revealed ? (s.d > 0 ? '+1（缝隙）' : '−1（重叠）') : '?');
            r3.classList.toggle('c-accent', revealed && s.d < 0); r3.classList.toggle('c-blue', !(revealed && s.d < 0));
            p.request();
          }
          function reveal() {
            if (!revealed) { revealed = true; ctx.state.revealed = true; ctx.save(); }
            upd();
            const tmp = el('div');
            U.paras(tmp, [
              '两块拼起来的"斜边"，坡度一个是 $\\frac25=0.4$，一个是 $\\frac38=0.375$——差一点点。所以那条"对角线"其实是一条折线，中间漏出一条极细的平行四边形（{k|蓝色}）。',
              '这条缝的两条边是 $(8,3)$ 和 $(5,2)$，它的面积正是一个行列式：$$\\det\\begin{bmatrix}8&5\\\\3&2\\end{bmatrix}=8\\times2-5\\times3=1.$$ 多出来的那一格，就是这条缝。',
              '3、5、8、13、21 是相邻的斐波那契数 $F_n$。1680 年卡西尼发现：$F_{n+1}F_{n-1}-F_n^2=\\pm1$，也就是 $\\det\\begin{bmatrix}F_{n+1}&F_n\\\\F_n&F_{n-1}\\end{bmatrix}=\\pm1$。换成 13×13 试试：$\\det=-1$，几块反而**重叠**了一格（{j|朱色}），169 变成 168。',
              '这个谜题最早见于 1868 年德国数学家施勒米希的发表；《爱丽丝漫游奇境》的作者刘易斯·卡罗尔也很着迷，研究过它的推广。',
            ]);
            more(ctx, text, Array.from(tmp.children));
          }
          setView();
          upd();
          if (revealed) quiz.reveal();
        },
      },

      /* ================= 14 应用 · 经济学：两个市场同时出清 ================= */
      {
        id: 'economics', kind: 'world', tag: '经济学', title: '两个市场同时出清',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '咖啡和茶可以互相替代。咖啡一涨价，有人改喝茶，茶的需求上去，茶也涨价；茶一涨价，又有人回头喝咖啡……两个市场缠在一起，要**同时**出清。',
            '每个市场"供给 = 需求"是一个一次方程，未知数是两种价格 $\\cx{p_1}$（咖啡）、$\\cx{p_2}$（茶）：$$\\begin{aligned}5\\,\\cx{p_1}-e\\,\\cx{p_2}&=\\cb{r_1}\\\\-e\\,\\cx{p_1}+5\\,\\cx{p_2}&=\\cb{r_2}\\end{aligned}$$ 数字都是示意。$e$ 衡量替代得多厉害：一种商品涨价，另一种的需求跟着增加多少。',
            '右图里每个方程是一条直线，交点就是两个市场同时出清的价格。拖动"霜冻"：咖啡减产，$\\cb{r_1}$ 变大，咖啡那条线挪了一点，交点跟着走。',
            '再把替代程度 $e$ 调大：两条线越来越平行，系数行列式 $25-e^2$ 越来越接近 0——同样一点减产，价格跳得越来越远。',
          ]);
          W.callout(text, { kind: 'key', title: '一圈圈的回声', text: '咖啡涨价 → 茶涨价 → 咖啡再涨……每一圈"回声"是上一圈的 $(e/5)^2$ 倍。全部加起来，放大倍数是 $$1+\\Big(\\frac e5\\Big)^2+\\Big(\\frac e5\\Big)^4+\\cdots=\\frac{25}{25-e^2},$$ 分母正是行列式。行列式接近 0，回声几乎不衰减。' });
          W.callout(text, { kind: 'world', title: '真实的冲击', text: '1975 年 7 月，一场被称为"黑霜"的霜冻毁掉了巴西巴拉那州等地的大片咖啡树。到 1977 年春，国际咖啡价格涨到了霜冻前的好几倍。' });

          const P0 = [4, 3];
          let e = 2.5, sh = 0.6;
          const rhs = () => [5 * P0[0] - e * P0[1] + sh, -e * P0[0] + 5 * P0[1]];
          const Mx = () => [[5, -e], [-e, 5]];
          const eqm = () => LA.solve(Mx(), rhs());
          /** 直线 n·x = r，画满视窗 */
          const line = (p, n, r, o) => { const nn = LA.dot(n, n), x0 = [n[0] * r / nn, n[1] * r / nn], d = unit([-n[1], n[0]]); p.seg(x0[0] - d[0] * 30, x0[1] - d[1] * 30, x0[0] + d[0] * 30, x0[1] + d[1] * 30, o); };
          const F = W.figure(fig, { title: '两条直线的交点 = 出清价格（示意）', class: 'det-lg', legend: [['ink2', '咖啡市场'], ['muted', '茶市场', 'dash'], ['gold', '价格']] });
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 9.4, ymin: -0.5, ymax: 7.6, equal: true, height: 340, xlabel: 'p₁', ylabel: 'p₂', xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), r = rhs(), E = eqm();
              line(p, [5, -e], 5 * P0[0] - e * P0[1], { color: c.ink2, width: 1.2, dash: [2, 4], alpha: .7 });
              line(p, [-e, 5], r[1], { color: c.muted, width: 2.2, dash: [9, 5] });
              line(p, [5, -e], r[0], { color: c.ink2, width: 2.4 });
              p.dot(P0[0], P0[1], { color: c.gold, r: 4.5, alpha: .5 });
              if (E) {
                if (Math.hypot(E[0] - P0[0], E[1] - P0[1]) > 0.12) p.arrow(P0[0], P0[1], E[0], E[1], { color: c.gold, width: 2, head: 8 });
                p.dot(E[0], E[1], { color: c.gold, r: 6 });
              }
            },
          });
          const se = W.slider({ label: '替代程度 $e$', min: 0, max: 4.85, step: 0.05, value: e, onInput: v => { e = v; upd(); } });
          const ss = W.slider({ label: '霜冻（$r_1$ 增加）', min: 0, max: 1, step: 0.05, value: sh, color: 'violet', onInput: v => { sh = v; upd(); } });
          F.controls.append(se, ss);
          F.setCaption('实线是咖啡市场出清，长虚线是茶市场出清；点线是霜冻前的咖啡市场，淡金点是霜冻前的价格。');
          const ro = W.readouts(fig);
          const rd = W.readout('$\\det=25-e^2$', { parent: ro, color: 'blue' });
          const r1 = W.readout('咖啡价格变化', { parent: ro, color: 'gold' });
          const r2 = W.readout('茶价变化', { parent: ro, color: 'gold' });
          const ra = W.readout('放大倍数', { parent: ro, big: true });
          function upd() {
            const d = 25 - e * e, E = eqm();
            rd.set(fx2(d));
            r1.set('+' + fx2(E[0] - P0[0])); r2.set('+' + fx2(E[1] - P0[1]));
            ra.set(U.fmt(25 / d, 2, { fixed: true }) + '×');
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 应用 · 导航：卫星摆得好不好（两节） ================= */
      {
        id: 'dop', kind: 'world', tag: '导航', title: '卫星摆得好不好',
        render(body, ctx) {
          /* ---- 第一节：两个基站 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '回到终极问题。先在平面上看：两个基站各自测出到你的距离，每个距离都有 $\\pm\\varepsilon$ 的误差。',
            '一个距离画一个圆；带上误差，就是一条宽 $2\\varepsilon$ 的{b|紫色}圆环。你在两条圆环交叠的地方——右图中间那块{j|朱色}的小区域。',
            '在你附近，两条圆环几乎是两条直的窄带。测距误差和位置误差之间近似是一个线性变换 $U$：它的两行，是指向两个基站的单位向量。',
            '$U$ 把这块误差区送回边长 $2\\varepsilon$ 的正方形（面积 $4\\varepsilon^2$），面积放大了 $|\\det U|$ 倍。倒过来：',
          ]);
          W.keybox(s1.text, {
            title: '误差区有多大', tex: '\\text{误差区面积}=\\frac{4\\varepsilon^2}{|\\det U|},\\qquad|\\det U|=|\\sin\\theta|',
            note: '$\\theta$ 是两个方向的夹角。',
          });
          U.paras(s1.text, [
            '拖动两个基站。两个方向越接近（$\\theta$ 接近 0° 或 180°），$|\\det U|$ 越小，误差区被拉成细长条——同样的测距误差，定位误差大得多。两个方向垂直时最好。',
            'GPS 里，"几何把误差放大多少"叫作**精度因子**（DOP，dilution of precision）。',
          ]);

          const EPS = 0.22;
          let S = (ctx.state.S || [[-3, 1.3], [2.7, 1.9]]).map(q => q.slice()), told = false;
          const F = W.figure(s1.fig, { title: '两个距离，一块误差区（误差画得夸大了）', legend: [['violet', '测得的距离 ± ε'], ['accent', '误差区'], ['gold', '你']] });
          const p = new Plot(F.body, {
            xmin: -4.6, xmax: 4.6, ymin: -3.2, ymax: 3.4, equal: true, height: 350, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), us = S.map(unit), D = LA.det(us);
              S.forEach(s => {
                const r = LA.norm(s), X = p.X(s[0]), Y = p.Y(s[1]);
                p.px(g => {
                  g.beginPath(); g.arc(X, Y, p.sx(r + EPS), 0, Math.PI * 2);
                  g.moveTo(X + p.sx(r - EPS), Y); g.arc(X, Y, p.sx(r - EPS), 0, Math.PI * 2, true);
                  g.fillStyle = Theme.a('violet', .16); g.fill();
                });
                p.circle(s[0], s[1], r, { color: Theme.a('violet', .8), width: 1.2, glow: false });
              });
              if (Math.abs(D) > 1e-4) {
                const iv = [[us[1][1] / D, -us[0][1] / D], [-us[1][0] / D, us[0][0] / D]];
                const quad = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(sg => tf(iv, [sg[0] * EPS, sg[1] * EPS]));
                p.poly(quad, { fill: Theme.a('accent', .42), color: c.accent, width: 1.6 });
              }
              us.forEach((u, i) => { p.vec(0, 0, u[0] * 0.9, u[1] * 0.9, { color: c.ink2, width: 1.6, head: 7 }); p.label('基站 ' + (i + 1), S[i][0], S[i][1], { dx: 12, dy: -13, size: 12, color: c.ink2, bg: true }); });
              p.dot(0, 0, { color: c.gold, r: 4.5 });
            },
          });
          S.forEach((_, i) => p.handle({
            get: () => S[i], color: 'ink2',
            set: (x, y) => { let q = [U.clamp(x, -4.3, 4.3), U.clamp(y, -3, 3.2)]; const r = LA.norm(q); if (r < 1.3) q = LA.scale(q, 1.3 / (r || 1)); S[i] = q; upd(); },
            onEnd: () => { ctx.state.S = S; ctx.save(); },
          }));
          const ro = W.readouts(s1.fig);
          const rt = W.readout('夹角 $\\theta$', { parent: ro });
          const rd = W.readout('$|\\det U|=|\\sin\\theta|$', { parent: ro, color: 'blue' });
          const rA = W.readout('误差区面积', { parent: ro, color: 'accent', big: true });
          const rk = W.readout('比垂直时大', { parent: ro });
          function upd() {
            const us = S.map(unit), D = Math.abs(LA.det(us));
            const th = Math.acos(U.clamp(LA.dot(us[0], us[1]), -1, 1)) * 180 / Math.PI;
            rt.set(U.fmt(th, 0) + '°'); rd.set(U.fmt(D, 3, { fixed: true }));
            rA.set(D < 1e-3 ? '∞' : U.fmt(4 / D, 1, { fixed: true }) + ' ε²');
            rk.set(D < 1e-3 ? '∞' : U.fmt(1 / D, 1, { fixed: true }) + ' 倍');
            if (!told && D < 0.3) {
              told = true;
              more(ctx, s1.text, [W.callout(null, { kind: 'think', title: '细长条', text: '两个方向挤在一起时，误差区沿着它们的"缝"被拉得很长：在那个方向上，两个距离几乎给不出任何信息。' })]);
            }
            p.request();
          }
          upd();

          /* ---- 第二节：天空图 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '真实的 GPS 在三维里，还多一个未知数——钟差。四颗卫星给出一个 4×4 矩阵 $A$：每一行是指向一颗卫星的单位向量，再添一个 1（对应钟差）。',
            '由 $A$ 算出的**几何精度因子** GDOP，大约是测距误差被放大成"位置 + 时间"误差的倍数。常见的分级：1–2 极好，2–5 好，5–10 中等，超过 20 很差。',
            '右图是"天空图"：圆心是头顶，外圈是地平线。拖动卫星：越分散，$|\\det A|$ 越大、DOP 越小；挤在一角，$\\det A$ 接近 0，DOP 飞涨。四颗卫星仰角都一样时，不管多分散，$\\det A=0$——高度和钟差分不开。',
            '终章那 5 颗卫星分散在四面八方，GDOP 约为 **' + U.fmt(gpsGDOP(), 1, { fixed: true }) + '**（实时算出），属于"好"。手机总挑分散在天空各处的卫星来用。',
          ]);
          const SKY = {
            spread: { label: '分散', s: [[0, 88], [20, 18], [140, 15], [260, 20]] },
            corner: { label: '挤在一角', s: [[30, 62], [52, 72], [70, 55], [40, 48]] },
            ring: { label: '仰角都一样', s: [[0, 40], [90, 40], [180, 40], [270, 40]] },
          };
          let sats = SKY.spread.s.map(q => q.slice());
          const xy = ([az, elv]) => { const r = (90 - elv) / 90, A = az * Math.PI / 180; return [r * Math.sin(A), r * Math.cos(A)]; };
          const dirs = () => sats.map(([az, elv]) => { const A = az * Math.PI / 180, E = elv * Math.PI / 180; return [Math.cos(E) * Math.sin(A), Math.cos(E) * Math.cos(A), Math.sin(E)]; });
          const F2 = W.figure(s2.fig, { title: '天空图：四颗卫星', legend: [['violet', '卫星'], ['gold', '你（圆心正上方是头顶）']] });
          const q = new Plot(F2.body, {
            xmin: -1.25, xmax: 1.25, ymin: -1.2, ymax: 1.25, equal: true, height: 330, grid: false, axes: false,
            draw(q) {
              const c = C();
              [1, 2 / 3, 1 / 3].forEach((r, i) => q.circle(0, 0, r, { color: Theme.a('ink2', i ? .3 : .6), width: 1, glow: false }));
              q.seg(-1, 0, 1, 0, { color: Theme.a('ink2', .25), width: 1 }); q.seg(0, -1, 0, 1, { color: Theme.a('ink2', .25), width: 1 });
              [['北', 0, 1.1], ['东', 1.1, 0], ['南', 0, -1.1], ['西', -1.1, 0]].forEach(([s, x, y]) => q.label(s, x, y, { align: 'center', size: 12, color: c.muted }));
              q.label('30°', 0.02, 2 / 3, { dx: 4, dy: -8, size: 10.5, color: c.muted });
              q.label('60°', 0.02, 1 / 3, { dx: 4, dy: -8, size: 10.5, color: c.muted });
              const P = sats.map(xy);
              P.forEach(pt => q.seg(0, 0, pt[0], pt[1], { color: Theme.a('violet', .45), width: 1.2, dash: [3, 4] }));
              q.dot(0, 0, { color: c.gold, r: 4.5 });
              P.forEach((pt, i) => q.label('S' + (i + 1), pt[0], pt[1], { dx: 12, dy: -12, size: 11.5, color: c.violet }));
            },
          });
          sats.forEach((_, i) => q.handle({
            get: () => xy(sats[i]), color: 'violet',
            set: (x, y) => { const r = Math.min(1, Math.hypot(x, y)); sats[i] = [((Math.atan2(x, y) * 180 / Math.PI) + 360) % 360, U.clamp(90 * (1 - r), 5, 90)]; upd2(); },
          }));
          const segS = W.seg(Object.keys(SKY).map(k => ({ label: SKY[k].label, value: k })), { value: 'spread', onChange: v => { sats = SKY[v].s.map(x => x.slice()); upd2(); } });
          F2.controls.append(segS);
          F2.setCaption('离圆心越远，卫星越低。内圈是仰角 60°，中圈 30°，外圈是地平线。');
          const ro2 = W.readouts(s2.fig);
          const rD = W.readout('$|\\det A|$', { parent: ro2, color: 'blue' });
          const rG = W.readout('GDOP', { parent: ro2, color: 'accent', big: true });
          const rR = W.readout('评级', { parent: ro2 });
          function upd2() {
            const us = dirs(), A = us.map(u => [u[0], u[1], u[2], 1]), D = Math.abs(LA.det(A)), g = gdop(us);
            rD.set(U.fmt(D, 3, { fixed: true }));
            rG.set(!isFinite(g) || g > 999 ? '∞' : U.fmt(g, 1, { fixed: true }));
            rR.set(g > 999 ? '无法定位' : rating(g));
            q.request();
          }
          upd2();
        },
      },

      /* ================= 16 挑战：行列式练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '行列式练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：读图、算行列式、判断翻面与压扁、乘法定理、三维体积，最后亲手算一个 4×4。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const mt = M => '$' + LA.texMat(M) + '$';
          const QS = [
            { kind: 'num', show: [[2, -1], [1, 1]], ans: 3, q: '右图里，$\\ci{\\hat\\imath}$、$\\cj{\\hat\\jmath}$ 被送到了哪里？这个变换把面积放大几倍？', hint: '先读出两列：$\\hat\\imath\\to(2,1)$，$\\hat\\jmath\\to(-1,1)$，再算 $ad-bc$。', ansTex: '3', sol: '两列是 $(2,1)$ 和 $(-1,1)$：$\\det=2\\times1-(-1)\\times1=3$。' },
            { kind: 'mc', show: I2(), q: '哪一个变换把平面**翻了面**？', opts: [[[2, 1], [1, 2]], [[1, 2], [2, 1]], [[0, -1], [1, 0]], [[3, 0], [0, 0.5]]], answer: 1, explain: '$1\\times1-2\\times2=-3<0$：面积 ×3，而且翻了面。其余三个的行列式是 $3$、$1$、$1.5$。' },
            { kind: 'mc', show: I2(), q: '哪一个矩阵把平面**压扁**成一条线？', opts: [[[1, 2], [3, 4]], [[2, 3], [4, 6]], [[1, 1], [-1, 1]], [[3, 1], [1, 3]]], answer: 1, explain: '$2\\times6-3\\times4=0$：第二列 $(3,6)$ 是第一列 $(2,4)$ 的 1.5 倍，两列共线。' },
            { kind: 'num', show: I2(), seq: [[[1, 0.5], [0, 2]], [[-1, -0.5], [0, 6]]], ans: -6, q: '$\\det A=2$，$\\det B=-3$。先做 $B$、再做 $A$：$\\det(AB)=$ ？', hint: '乘法定理：$\\det(AB)=\\det A\\cdot\\det B$。', ansTex: '-6', sol: '$\\det(AB)=2\\times(-3)=-6$：面积 ×6，翻了一次面。' },
            { kind: 'num', three: true, ans: 8, q: '空间里，把东、北、天三个方向都拉长到 2 倍。体积放大几倍？', hint: '矩阵是对角线上三个 2，其余是 0：按第一行展开试试。', ansTex: '8', sol: '$2\\times2\\times2=8$：每个小立方体的长、宽、高都翻倍。' },
            { kind: 'num', mat: [[1, 0, 2, 0], [3, 1, 0, 0], [0, 2, 1, 0], [4, 1, 3, 2]], ans: 26, q: '计算右图 4×4 矩阵的行列式 $\\det A$。', hint: '第 4 列只有一个非零元 $a_{44}=2$：沿第 4 列展开，只剩 $2\\cdot C_{44}$。', ansTex: '26', sol: '沿第 4 列展开，$(-1)^{4+4}=+1$：$$\\det A=2\\begin{vmatrix}1&0&2\\\\3&1&0\\\\0&2&1\\end{vmatrix}=2\\,(1\\cdot1-0+2\\cdot6)=26.$$ 里面的 3×3 是沿第 1 行展开的。' },
          ];
          let qi = 0, score = 0, M = QS[0].show, k3 = 0, tw = null, shownQ = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 3.4, ymin: -2.4, ymax: 3.2, equal: true, height: 400, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.mat) {
                const A = qq.mat, n = A.length, cols = COLC(c), cs = Math.min(64, (p.H - 60) / n, (p.W - 80) / n);
                const x0 = (p.W - n * cs) / 2, y0 = (p.H - n * cs) / 2;
                if (shownQ) p.px(g => { g.fillStyle = Theme.a('gold', 0.14); p._rr(x0 + 3 * cs + 3, y0 + 2, cs - 6, n * cs - 4, 8); g.fill(); });
                for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) p.labelPx(nfmt(A[i][j]), x0 + (j + 0.5) * cs, y0 + (i + 0.5) * cs + 1, { align: 'center', size: Math.round(cs * 0.36), num: true, color: cols[j], alpha: shownQ && j < 3 && i === 3 ? 0.3 : 1 });
                brackets(p, x0 - 8, y0, n * cs + 16, n * cs, c.ink2);
                p.labelPx('A =', x0 - 20, y0 + n * cs / 2, { align: 'right', size: 18, color: c.ink2, serif: true });
                return;
              }
              if (qq.three) {
                const cam = LA.camFit(p, { yaw: -0.6, pitch: 0.42 }, { fit: 1.9, center: [0.8, 0.8, 0.8] });
                const s = 1 + k3, Ms = [[s, 0, 0], [0, s, 0], [0, 0, s]];
                LA.axes3(p, cam, { len: 2.4, labels: ['东', '北', '天'] });
                cubeEdges(p, cam, I3(), { color: c.muted, width: 1, dash: [3, 4], glow: false });
                LA.box3(p, cam, Ms, { color: c.blue, fillAlpha: .1 });
                return;
              }
              LA.grid(p, M, { alpha: .38 });
              LA.unitSquare(p, M);
              LA.basis(p, M);
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          const ro = W.readouts(fig);
          const rD = W.readout('图中变换的 $\\det$', { parent: ro, color: 'blue' });
          function sync(shown) {
            const qq = QS[qi];
            shownQ = shown;
            rD.setLabel(qq.mat ? '图中矩阵的 $\\det$' : '图中变换的 $\\det$');
            rD.set(shown ? (qq.mat ? nfmt(detL(qq.mat)) : qq.three ? fx2(Math.pow(1 + k3, 3)) : fx2(det2(M))) : '?');
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function animTo(list) {
            if (tw) tw.stop();
            let i = 0;
            const step = () => {
              if (i >= list.length) { tw = null; return; }
              const M0 = M.map(r => r.slice()), T = list[i++];
              tw = U.tween(1100, e => { M = LA.lerpM(M0, T, e); sync(true); }, step, U.smoother);
            };
            step();
          }
          function load(i) {
            qi = i;
            const qq = QS[i];
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            M = qq.show ? qq.show.map(r => r.slice()) : I2(); k3 = 0;
            p.o.grid = !(qq.three || qq.mat);
            nextBtn.style.display = 'none';
            sync(false);
          }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'det-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: 1e-6, placeholder: '输入一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 $' + qq.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.opts.map(mt), answer: qq.answer, cols: 2, explain: qq.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            const qq = QS[i], els = [];
            if (qq.kind === 'mc') animTo([qq.opts[qq.answer]]);
            else if (qq.seq) animTo(qq.seq);
            else if (qq.three) { if (tw) tw.stop(); tw = U.tween(1400, e => { k3 = e; sync(true); }, () => { tw = null; }, U.smoother); }
            sync(true);
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '面积的倍数、翻面与压扁，已经一眼看得出来了。' : '记住三句话：$ad-bc$ 是面积的倍数；负号是翻面；0 是压扁。大的行列式，挑零多的行展开，或者消元。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：卫星摆得好不好',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '一个线性变换，把每一块面积都放大同样的倍数——这个倍数就是行列式 $\\det\\begin{bmatrix}\\ci a&\\cj b\\\\\\ci c&\\cj d\\end{bmatrix}=ad-bc$。负号表示翻面；等于 0，表示平面被压扁。',
              '回到手机定位。测距总有误差，误差被放大多少，取决于卫星怎么摆：把卫星的方向排成矩阵，行列式接近 0（卫星挤在一角，或排成一圈），测距误差就被放大成很大的位置误差——这就是精度因子 DOP。',
              '所以手机总挑分散在四面八方的卫星。终章那 5 颗卫星，GDOP 约为 ' + U.fmt(gpsGDOP(), 1, { fixed: true }) + '，摆得不错。',
            ],
            notes: [
              '**行列式 = 面积的放大倍数**：单位正方形的像，面积 $ad-bc$。证明：大长方形减去四个三角形、两个小长方形。',
              '**负的行列式**：从 î 到 ĵ 的转向反了，平面翻面（镜像）。连续地变成镜像，中途一定经过 $\\det=0$。',
              '**$\\det=0$**：平面被压扁，两列共线；$A\\vec x=\\vec b$ 无解或无穷多解。$\\det$ 很小时，解对 $\\vec b$ 极其敏感。',
              '**乘法定理** $\\det(AB)=\\det A\\cdot\\det B$（柯西，1812）：先放大 2 倍、再放大 1.5 倍，一共 3 倍。',
              '**三维**：3×3 行列式是体积的倍数，按第一行展开。旋转是 $+1$，镜像是 $-1$——所以镜像分子转不回原样。',
              '**怎么算 $n$ 阶**：沿任一行或列展开，$\\det A=\\sum_j a_{ij}C_{ij}$，$C_{ij}=(-1)^{i+j}M_{ij}$（拉普拉斯，1772）；或者用行变换化成上三角——交换变号、数乘提因子、加倍数不变——再乘对角线。消元约 $\\tfrac23n^3$ 次运算，展开约 $e\\cdot n!$ 次。',
              '**莱布尼茨公式**：$\\det A=\\sum_{\\sigma\\in S_n}\\operatorname{sgn}(\\sigma)\\,a_{1\\sigma(1)}\\cdots a_{n\\sigma(n)}$，$n!$ 项，每项是 $n$ 个互不攻击的车；$|\\det A|$ 是 $n$ 维平行多面体的体积。',
              '**鞋带公式**：多边形面积 = $\\frac12\\sum$ 相邻顶点的 2×2 行列式。"64 = 65"的细缝，面积是 $\\det=1$。',
              '**定位误差**：两个测距方向夹角 $\\theta$，误差区面积 $4\\varepsilon^2/|\\sin\\theta|$；GPS 里叫精度因子 DOP。',
            ],
            next: '下一章：消去。知道了什么时候有唯一解，接下来要真正把它解出来——像《九章算术》那样，一行一行地消去未知数。',
          });
        },
      },
    ],
  });

  /* ---------- 三维旋转的小工具（镜像分子用） ---------- */
  /** 绕单位轴 ax 转 t 弧度（罗德里格斯公式） */
  function rotAxis(ax, t) {
    const [x, y, z] = ax, c = Math.cos(t), s = Math.sin(t), k = 1 - c;
    return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
  }
  /** 旋转矩阵 → 轴与角 */
  function axisAngle(Q) {
    const angle = Math.acos(U.clamp((Q[0][0] + Q[1][1] + Q[2][2] - 1) / 2, -1, 1));
    if (angle < 1e-6) return { axis: [0, 0, 1], angle: 0 };
    if (Math.PI - angle < 1e-3) {
      const B = [[Q[0][0] + 1, Q[0][1], Q[0][2]], [Q[1][0], Q[1][1] + 1, Q[1][2]], [Q[2][0], Q[2][1], Q[2][2] + 1]];
      const cs = [0, 1, 2].map(j => col3(B, j)), best = cs.reduce((u, v) => (LA.norm(v) > LA.norm(u) ? v : u));
      return { axis: unit(best), angle };
    }
    const s = 2 * Math.sin(angle);
    return { axis: unit([(Q[2][1] - Q[1][2]) / s, (Q[0][2] - Q[2][0]) / s, (Q[1][0] - Q[0][1]) / s]), angle };
  }
  /** 把一个"差不多是旋转"的矩阵按列正交化（拖动累积的误差） */
  function ortho(R) {
    const a = unit(col3(R, 0)), b0 = col3(R, 1), b = unit(LA.sub(b0, LA.scale(a, LA.dot(a, b0)))), c = LA.cross(a, b);
    return [[a[0], b[0], c[0]], [a[1], b[1], c[1]], [a[2], b[2], c[2]]];
  }
})();
