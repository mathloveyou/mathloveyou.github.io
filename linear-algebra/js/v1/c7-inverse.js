/* =========================================================
   《纵横》卷一 · 第七章 倒回去（逆矩阵、秩与误差）
   ---------------------------------------------------------
   幕表：
    1 hill      · story     · 希尔密码
    2 undo      · lesson    · 撤回一个变换              → 卡 a7-inv
      film      · film      · 长镜头：倒回去（js/v1/films/f7-inverse.js，插在 undo 之后）
    + gaussjordan · lesson  · 高斯—若尔当求逆（[A|I] → [I|A⁻¹]、初等矩阵证明、伴随矩阵）→ 卡 a7-gj
    3 rank      · lesson    · 秩                        → 卡 a7-rank
    + colnull   · lesson    · 列空间与零空间（两节：定义、N(A) 是子空间、解的结构 x_p + N(A)、秩—零化度 + 输入 / 输出两个三维图 / 用 RREF 求 N(A) 的基：3×4 例题）→ 卡 a7-cn
    4 solvable  · lesson    · 有没有解，有几个           → 卡 a7-solv
    + invthm    · lesson    · 逆的性质与可逆矩阵定理（三节：逆的性质 / 九盏灯 / 分块求逆与舒尔补）→ 卡 a7-imt
    5 leontief  · world（经济学）· 投入产出
    6 mics      · world（声学）  · 两只话筒分开两个声音
    7 amplify   · lesson    · 误差会被放大（两节：两条直线 / 终章的数据）→ 卡 a7-cond
    8 quake     · world（地震学）· 反推震源
    9 puzzle    · puzzle    · 灯光谜题
   10 overdet   · deep      · 方程比未知数多
    + pinv      · deep      · 伪逆：不能求逆时最好的"逆"（两节：最小二乘与左逆 / 最短解、右逆与彭罗斯条件）→ 卡 a7-pinv
   11 quiz      · challenge · 倒回去练习（gate，3 星；七题，含一道 3×3 高斯—若尔当求逆、一道由 RREF 读零空间的维数）
   12 milestone · reward    · 里程碑：解是不是唯一
   色彩：î / 第一列绿、ĵ / 第二列朱、k̂ / 第三列蓝；输入、未知数、解金；输出 b、数据、伪距紫；
         误差与警示用朱（与 ĵ 同图时改用墨色虚线）。
         colnull：零空间朱、列空间与 b 紫、解集与特解金（这一幕的图里各列画成紫色，不用列色，免得与零空间的朱色混淆）。
   （+ 为增补的幕，规格见 zongheng/SPEC-v1-plus.md 第七章与 SPEC-v2-plus.md（colnull）；新幕的工具写在 Book.chapter 之前的"增补"一节。）
   规格见 zongheng/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'a7-inv', chapter: 'inverse', name: '逆矩阵', formula: 'A^{-1}A=I,\\quad\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}^{-1}=\\frac{1}{ad-bc}\\begin{bmatrix}d&-b\\\\-c&a\\end{bmatrix}', desc: '先做 $A$ 再做 $A^{-1}$，等于什么都没做。分母是行列式：它为 0 时，平面被压扁，逆矩阵不存在。' });
  Book.card({ id: 'a7-rank', chapter: 'inverse', name: '秩', formula: '\\operatorname{rank}A=\\text{输出铺满的维数}', desc: '等于线性无关的列的个数。被压成 0 的方向叫零空间；铺开的维数 + 压掉的维数 = 列数。' });
  Book.card({ id: 'a7-cn', chapter: 'inverse', name: '列空间与零空间', formula: '\\begin{gathered}C(A)=\\{A\\vec x\\},\\quad N(A)=\\{\\vec x:A\\vec x=\\vec 0\\}\\\\ \\text{解集}=\\vec x_p+N(A)\\end{gathered}', desc: '$A\\vec x=\\vec b$ 有解 ⇔ $\\vec b$ 在列空间里；有解时，全部解是一个特解加上零空间。$\\dim C(A)=\\operatorname{rank}A$，$\\dim N(A)=n-\\operatorname{rank}A$。' });
  Book.card({ id: 'a7-solv', chapter: 'inverse', name: '唯一解', formula: '\\text{唯一解}\\iff\\det A\\ne0\\iff\\operatorname{rank}A=n', desc: '$n\\times n$ 的 $A$ 满秩，$A\\vec x=\\vec b$ 对每个 $\\vec b$ 都恰有一个解 $\\vec x=A^{-1}\\vec b$；否则要么无解，要么有无穷多解。' });
  Book.card({ id: 'a7-gj', chapter: 'inverse', name: '高斯—若尔当求逆', formula: '[\\,A\\mid I\\,]\\to[\\,I\\mid A^{-1}\\,],\\quad A^{-1}=E_k\\cdots E_2E_1', desc: '把 $[A\\mid I]$ 化成 RREF：左半成了 $I$，右半就是 $A^{-1}$——它攒下的正是那些初等矩阵的乘积。左半出现零行，$A$ 不可逆。' });
  Book.card({ id: 'a7-imt', chapter: 'inverse', name: '可逆矩阵定理', formula: 'A^{-1}\\text{ 存在}\\iff\\det A\\ne0\\iff\\operatorname{rank}A=n\\iff\\operatorname{RREF}=I\\iff A\\vec x=\\vec 0\\text{ 只有零解}', desc: '$n\\times n$ 的 $A$：可逆、行列式不为 0、满秩、RREF 是 $I$、只有零解、解唯一、列无关、列张成 $\\mathbb R^n$、初等矩阵之积——同真同假。$(AB)^{-1}=B^{-1}A^{-1}$。' });
  Book.card({ id: 'a7-pinv', chapter: 'inverse', name: '伪逆', formula: 'A^+=(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}\\ \\text{或}\\ A^{\\mathsf T}(AA^{\\mathsf T})^{-1}', desc: '列满秩：$A^+\\vec b$ 是最小二乘解（正规方程 $A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$）；行满秩：$A^+\\vec b$ 是最短的解。四个彭罗斯条件唯一确定 $A^+$（穆尔 1920、彭罗斯 1955）。' });
  Book.card({ id: 'a7-cond', chapter: 'inverse', name: '误差放大', formula: '|\\Delta\\vec x|\\le\\|A^{-1}\\|\\,|\\Delta\\vec b|', desc: '数据差 $\\Delta\\vec b$，解最多差它的 $\\|A^{-1}\\|$ 倍（$A^{-1}$ 最多把向量拉长的倍数）。矩阵越接近奇异，放大得越厉害。' });

  /* 本章额外的样式（只用 style.css 里已有的变量；类名带 inv- 前缀） */
  if (!document.getElementById('css-z1-inverse')) {
    document.head.appendChild(el('style', { id: 'css-z1-inverse', text: [
      '.inv-hill { padding: 4px 14px 8px; overflow-x: auto; }',
      '.inv-hill table { border-collapse: separate; border-spacing: 3px 4px; margin: 0 auto; }',
      '.inv-hill th { font: 500 11px/1.25 var(--sans); color: var(--muted); letter-spacing: .08em; text-align: right; padding-right: 8px; white-space: nowrap; }',
      '.inv-hill td { min-width: 26px; text-align: center; border-radius: 6px; padding: 3px 2px 2px; background: color-mix(in srgb, var(--ink) 6%, transparent); }',
      '.inv-hill td.gap { min-width: 6px; padding: 0; background: none; }',
      '.inv-hill td b { display: block; font: 600 16px/1.15 var(--mono); }',
      '.inv-hill td small { display: block; font: 400 10px/1.2 var(--mono); color: var(--muted); }',
      '.inv-hill tr.pl b { color: var(--gold); }',
      '.inv-hill tr.ci b { color: var(--violet); }',
      '.inv-hill tr.de b { color: var(--ink); }',
      '.inv-hill tr.bad b { color: var(--muted); }',
      '.inv-hill tr.tw b { color: var(--gold); opacity: .55; }',
      '.inv-hill tr.tw td.diff b { opacity: 1; }',
      '.inv-hill tr.tw td.diff { box-shadow: inset 0 0 0 1px var(--gold); }',
      '.inv-word.num-input { margin: 0; }',
      '.inv-word.num-input input { width: 150px; text-transform: uppercase; letter-spacing: .12em; }',
      '.inv-q .num-input { margin: .2em 0 .4em; }',
      '.inv-q .quiz-opts.cols-2 .quiz-opt .katex { font-size: 1.02em; }',
      '.inv-ro .readout .r-value .katex { font-size: 1em; }',
      '.inv-lamps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px 12px; padding: 4px 0; min-width: 0; flex: 1 1 300px; }',
      '.inv-lamps.two { grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 10px 18px 12px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); }',
      '.inv-lamp { display: flex; align-items: center; gap: 9px; min-width: 0; font: 500 12px/1.3 var(--sans); color: var(--muted); transition: color .35s; }',
      '.inv-lamp > i { flex: 0 0 auto; width: 11px; height: 11px; border-radius: 50%; background: color-mix(in srgb, var(--ink) 12%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 20%, transparent); transition: background .35s, box-shadow .35s; }',
      '.inv-lamp.on { color: var(--ink); }',
      '.inv-lamp.on > i { background: var(--gold); box-shadow: 0 0 0 3px var(--gold-soft), 0 0 14px 2px rgba(243, 197, 83, .5); }',
      '.inv-lamp > span { min-width: 0; }',
      '.inv-lamp b { display: block; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '.inv-lamp b .katex { font-size: 1.04em; }',
      '.inv-lamp small { display: block; font: 400 10.5px/1.25 var(--mono); color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '.inv-lamp small .katex { font-size: 1em; }',
      '.inv-imt { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; padding: 10px 18px 12px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); }',
      '.inv-edit { display: grid; grid-template-columns: repeat(3, 44px); gap: 4px 5px; padding: 3px 9px; position: relative; flex: 0 0 auto; }',
      '.inv-edit::before, .inv-edit::after { content: ""; position: absolute; top: 0; bottom: 0; width: 6px; border: 1.5px solid var(--ink-2); }',
      '.inv-edit::before { left: 0; border-right: 0; }',
      '.inv-edit::after { right: 0; border-left: 0; }',
      '.inv-edit input { width: 44px; padding: 3px 0; border: 1px solid transparent; border-radius: 6px; background: color-mix(in srgb, var(--ink) 6%, transparent); font: 500 14px/1.3 var(--mono); text-align: center; outline: none; }',
      '.inv-edit input:focus { border-color: var(--gold-line); background: color-mix(in srgb, var(--ink) 10%, transparent); }',
      '.inv-edit input.c0 { color: var(--green); }',
      '.inv-edit input.c1 { color: var(--accent); }',
      '.inv-edit input.c2 { color: var(--blue); }',
      '.steps.inv-st { margin: .45em 0; }',
      '.steps.inv-st .s-body .math-block { margin: .3em 0 .1em; }',
      '.milestone-cards .codex-grid.inv-cards { grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 8px; }',
      '.milestone-cards .inv-cards .fcard { min-height: 100px; padding: 10px 11px 9px; }',
      '.milestone-cards .inv-cards .fcard-name { font-size: 14.5px; }',
      '.inv-cn { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 15px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.inv-cn .katex { font-size: 1.02em; }',
      '@media (max-width: 700px) { .inv-lamps { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const I2 = [[1, 0], [0, 1]], I3 = LA.eye(3);
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv2 = M => { const d = det2(M); return Math.abs(d) < 1e-12 ? null : [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
  const mv2 = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  /** 2×2 的两个奇异值：最多、最少把向量拉长几倍 */
  function sv2(M) {
    const a = M[0][0], b = M[0][1], c = M[1][0], d = M[1][1];
    const s = a * a + b * b + c * c + d * d, dt = Math.abs(a * d - b * c);
    const r = Math.sqrt(Math.max(0, s * s / 4 - dt * dt));
    return [Math.sqrt(s / 2 + r), Math.sqrt(Math.max(0, s / 2 - r))];
  }
  const f2 = v => LA.fmt(v, 2);
  const texM = (M, d = 2, color = true) => U.tex(LA.texMat(M, { color, dec: d }));
  const mod26 = n => ((n % 26) + 26) % 26;
  /** 可复现的伪随机数（线性同余）与正态分布 */
  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function gaussList(n, seed) {
    const r = rng(seed), out = [];
    while (out.length < n) { const u = Math.max(1e-12, r()), v = r(); out.push(Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)); }
    return out;
  }
  /** 只在世界坐标的一块矩形里作图（画布裁剪） */
  function clipTo(p, x0, x1, y0, y1, fn) {
    const c = p.ctx;
    c.save();
    c.beginPath(); c.rect(p.X(x0), p.Y(y1), p.X(x1) - p.X(x0), p.Y(y0) - p.Y(y1)); c.clip();
    try { fn(); } finally { c.restore(); }
  }
  /** 以 (ox, oy) 为原点、经 2×2 矩阵 M 变换的网格 */
  function gridAt(p, M, ox, oy, o = {}) {
    const c = C(), R = o.range || 9, col = o.color || c.blue, al = o.alpha != null ? o.alpha : 0.42;
    const P = (x, y) => [ox + M[0][0] * x + M[0][1] * y, oy + M[1][0] * x + M[1][1] * y];
    for (let k = -R; k <= R; k++) {
      const ax = k === 0 && o.axes !== false;
      const oo = { color: ax ? c.ink2 : col, width: ax ? 1.5 : 1, alpha: ax ? Math.min(1, al * 1.6) : al, glow: false };
      let a = P(k, -R), b = P(k, R); p.seg(a[0], a[1], b[0], b[1], oo);
      a = P(-R, k); b = P(R, k); p.seg(a[0], a[1], b[0], b[1], oo);
    }
  }
  /** 字母 F（看得出有没有翻面、有没有被压扁） */
  const FSHAPE = [[0.15, 0.1], [0.45, 0.1], [0.45, 0.72], [0.95, 0.72], [0.95, 0.98], [0.45, 0.98], [0.45, 1.36], [1.1, 1.36], [1.1, 1.62], [0.15, 1.62]];
  /** 把一组元素交给导演（不在幻灯片里时直接接在文字栏后面） */
  function more(ctx, text, els) { els = Array.isArray(els) ? els : [els]; if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); }

  /* 终章的数据：伪距四舍五入到 dec 位（千公里）后解出的位置偏了多少（米） */
  const GPS = LA.GPS;
  const GPS_X0 = GPS.solve();
  function gpsRound(dec) {
    const k = Math.pow(10, dec);
    const r = GPS.rho.map(v => Math.round(v * k) / k);
    const x = GPS.solve(r);
    return {
      dr: Math.max(...r.map((v, i) => Math.abs(v - GPS.rho[i]))) * 1e6,
      dx: LA.norm(LA.sub(x.slice(0, 3), GPS_X0.slice(0, 3))) * 1e6,
      db: Math.abs(x[3] - GPS_X0[3]) * 1e6,
    };
  }
  const GPS_1M = gpsRound(6);

  /* =========================================================
     增补（规范的矩阵理论）：高斯—若尔当求逆、可逆矩阵定理与舒尔补、伪逆
     ========================================================= */
  const ROWC = ['green', 'accent', 'blue'];          // 第一、二、三列
  const COLMAC = ['\\ci', '\\cj', '\\ck'];
  const SUBN = ['₁', '₂', '₃', '₄'];
  /** 吸附到小分母的分数（消掉浮点误差） */
  function clean(v) {
    if (Math.abs(v) < 1e-11) return 0;
    for (let d = 1; d <= 72; d++) { const q = Math.round(v * d); if (Math.abs(q / d - v) < 1e-9 * Math.max(1, Math.abs(v))) return q / d; }
    return v;
  }
  const tn = (v, o) => LA.texNum(v, Object.assign({ maxDen: 72 }, o || {}));
  /** [A | X] 的 TeX：左半按列上色，右半（未知的 X）金色 */
  function augIT(M, o = {}) {
    const n = M.length;
    const rows = M.map(r => r.map((v, j) => {
      const t = tn(v);
      const mac = j < n ? COLMAC[j] : '\\cx';
      return (o.dimLeft && j < n) ? '\\cm{' + t + '}' : mac + '{' + t + '}';
    }).join(' & ')).join(' \\\\ ');
    return '\\left[\\begin{array}{' + 'c'.repeat(n) + '|' + 'c'.repeat(n) + '}' + rows + '\\end{array}\\right]';
  }
  const Rn = i => 'R_' + (i + 1);
  /** 一次行变换的 TeX：R₃ → R₃ − 5R₁ */
  function opTex(op) {
    if (op.type === 'swap') return Rn(op.i) + '\\leftrightarrow ' + Rn(op.j);
    if (op.type === 'scale') return Rn(op.i) + '\\to ' + tn(op.k) + Rn(op.i);
    const a = Math.abs(op.k);
    return Rn(op.i) + '\\to ' + Rn(op.i) + (op.k < 0 ? '-' : '+') + (Math.abs(a - 1) < 1e-12 ? '' : tn(a)) + Rn(op.j);
  }
  function opWords(op) {
    const r = i => '第 ' + (i + 1) + ' 行';
    if (op.type === 'swap') return '交换' + r(op.i) + '和' + r(op.j);
    if (op.type === 'scale') return r(op.i) + '乘 ' + LA.frac(op.k, 72);
    return r(op.i) + (op.k < 0 ? '减去' : '加上') + r(op.j) + (Math.abs(Math.abs(op.k) - 1) < 1e-12 ? '' : '的 ' + LA.frac(Math.abs(op.k), 72) + ' 倍');
  }
  const opPhase = op => (op.type === 'swap' ? '主元是 0，换一行' : op.type === 'scale' ? '主元化成 1' : op.i > op.j ? '消去主元下方的数' : '消去主元上方的数');
  /** 一次行变换对应的初等矩阵 */
  function elemMat(op, n) {
    const E = LA.eye(n);
    if (op.type === 'swap') { const t = E[op.i]; E[op.i] = E[op.j]; E[op.j] = t; }
    else if (op.type === 'scale') E[op.i][op.i] = op.k;
    else E[op.i][op.j] = op.k;
    return E;
  }
  /**
   * 记录 [A | I] 的高斯—若尔当消元：先自上而下消去主元下方（主元为 0 时换行），
   * 再自下而上：主元化成 1、消去主元上方。某一列找不到主元时，做完向下的消元就停（左半出现零行）。
   * 返回 { steps: [{ M, op }]（steps[0] 是 [A | I]），ok, rank, inv, zeroRows }
   */
  function gjRecord(A0, tolRel = 1e-9) {
    const n = A0.length;
    const big = Math.max(1e-300, ...A0.flat().map(Math.abs)), tol = tolRel * big;
    const M = A0.map((r, i) => [...r.map(clean), ...LA.eye(n)[i]]);
    const steps = [{ M: M.map(r => r.slice()), op: null }];
    const push = op => steps.push({ M: M.map(r => r.slice()), op });
    let r = 0;
    for (let c = 0; c < n && r < n; c++) {
      let p = -1;
      for (let i = r; i < n; i++) if (Math.abs(M[i][c]) > tol) { p = i; break; }
      if (p < 0) continue;
      if (p !== r) { const t = M[r]; M[r] = M[p]; M[p] = t; push({ type: 'swap', i: r, j: p }); }
      for (let i = r + 1; i < n; i++) {
        if (Math.abs(M[i][c]) <= tol) { M[i][c] = 0; continue; }
        const k = clean(-M[i][c] / M[r][c]);
        for (let j = 0; j < 2 * n; j++) M[i][j] = clean(M[i][j] + k * M[r][j]);
        M[i][c] = 0;
        push({ type: 'add', i, j: r, k });
      }
      r++;
    }
    if (r < n) {
      const zeroRows = [];
      for (let i = r; i < n; i++) { for (let j = 0; j < n; j++) if (Math.abs(M[i][j]) <= tol) M[i][j] = 0; zeroRows.push(i); }
      steps[steps.length - 1].M = M.map(row => row.slice());
      return { steps, ok: false, rank: r, zeroRows };
    }
    for (let c = n - 1; c >= 0; c--) {
      const pv = M[c][c];
      if (Math.abs(pv - 1) > 1e-12) {
        const k = clean(1 / pv);
        for (let j = 0; j < 2 * n; j++) M[c][j] = clean(M[c][j] / pv);
        M[c][c] = 1;
        push({ type: 'scale', i: c, k });
      }
      for (let i = c - 1; i >= 0; i--) {
        if (Math.abs(M[i][c]) <= tol) { M[i][c] = 0; continue; }
        const k = clean(-M[i][c]);
        for (let j = 0; j < 2 * n; j++) M[i][j] = clean(M[i][j] + k * M[c][j]);
        M[i][c] = 0;
        push({ type: 'add', i, j: c, k });
      }
    }
    return { steps, ok: true, rank: n, inv: M.map(row => row.slice(n)), zeroRows: [] };
  }
  /** 随机的整数矩阵，行列式 ±1（逆也是整数），中间步骤的分母不超过 12 */
  function randUni(seed) {
    const r = rng(seed);
    for (let tries = 0; tries < 400; tries++) {
      let E = LA.eye(3);
      for (let s = 0; s < 7; s++) {
        const i = Math.floor(r() * 3), j = (i + 1 + Math.floor(r() * 2)) % 3, k = [-2, -1, 1, 2][Math.floor(r() * 4)];
        const F = E.map(row => row.slice());
        for (let q = 0; q < 3; q++) F[i][q] += k * F[j][q];
        if (F.flat().every(v => Math.abs(v) <= 5)) E = F;
      }
      if (r() < 0.35) { const t = E[0]; E[0] = E[1]; E[1] = t; }
      const off = E.flat().filter(v => v !== 0).length;
      if (off < 7 || E[0][0] === 1 && E[1][1] === 1 && E[2][2] === 1) continue;
      const run = gjRecord(E);
      if (!run.ok) continue;
      const okNum = run.steps.every(s => s.M.flat().every(v => Math.abs(v) < 60 && /^−?\d+(\/\d+)?$/.test(LA.frac(v, 12))));
      if (okNum && run.steps.length >= 6 && run.steps.length <= 12) return E;
    }
    return [[2, 1, 1], [1, 1, 0], [3, 1, 2]];
  }
  /** 逐步推导：每一步是独立的一拍（导演可以分页），样式同 W.steps */
  function stepBeats(parent, list) {
    list.forEach((md, i) => parent.appendChild(el('div', { class: 'steps inv-st' },
      el('div', { class: 'step' }, el('div', { class: 's-n', text: String(i + 1) }), el('div', { class: 's-body', html: U.md(md) })))));
  }
  /** 像素坐标的圆角矩形路径 */
  function rrect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  /** 在画布上写一个数：分数写成上下两层 */
  function numTxt(g, v, x, y, col, al, fs) {
    if (al <= 0.01) return;
    const NUM = Plot.FONTS.NUM, s = LA.frac(v, 72, 2), m = s.match(/^(−?)(\d+)\/(\d+)$/);
    g.globalAlpha = al; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (!m) { g.font = '500 ' + fs + 'px ' + NUM; g.fillText(s, x, y); g.globalAlpha = 1; return; }
    const f2 = Math.round(fs * 0.72);
    g.font = '500 ' + f2 + 'px ' + NUM;
    const w = Math.max(g.measureText(m[2]).width, g.measureText(m[3]).width);
    const sx = m[1] ? fs * 0.3 : 0;
    g.fillText(m[2], x + sx, y - f2 * 0.6);
    g.fillText(m[3], x + sx, y + f2 * 0.66);
    g.fillRect(x + sx - w / 2 - 1, y - 0.6, w + 2, 1.2);
    if (m[1]) { g.font = '500 ' + fs + 'px ' + NUM; g.fillText('−', x + sx - w / 2 - fs * 0.36, y); }
    g.globalAlpha = 1;
  }
  /** 一排指示灯：items 为 [[key, md 标签]]；返回 { el, set(key, on, detail) } */
  function lampBoard(items, cls) {
    const box = el('div', { class: 'inv-lamps' + (cls ? ' ' + cls : '') });
    const map = {};
    items.forEach(([k, md]) => {
      const d = el('small');
      const lamp = el('div', { class: 'inv-lamp' }, el('i'), el('span', null, el('b', { html: U.md(md) }), d));
      map[k] = { lamp, d };
      box.appendChild(lamp);
    });
    return { el: box, set(k, on, detail) { const m = map[k]; m.lamp.classList.toggle('on', !!on); m.d.innerHTML = detail == null ? '' : U.md(detail); } };
  }

  const GJ_PRE = {
    ex: [[1, 2, 3], [0, 1, 4], [5, 6, 0]],
    swap: [[0, 1, 2], [1, 0, 3], [4, -3, 8]],
    sing: [[1, 2, 3], [2, 5, 7], [1, 3, 4]],
  };
  const GJ_EX = gjRecord(GJ_PRE.ex);

  /* ================= 讲解：高斯—若尔当求逆（插在长镜头之后） ================= */
  const SC_GAUSSJORDAN = {
    id: 'gaussjordan', kind: 'lesson', title: '高斯—若尔当求逆',
    render(body, ctx) {
      const { text, fig } = L.split(body);
      W.why(text, { text: '$2\\times2$ 的逆矩阵有现成的公式。$3\\times3$ 呢？终章的 $4\\times4$、工程里成千上万阶的矩阵呢？**需要一个对任意 $n$ 都能照着做的算法。**' });
      U.paras(text, [
        '想法很朴素。要找的 $\\cx{X}=A^{-1}$ 满足 $A\\cx{X}=I$。按列看，这是 $n$ 个方程组 $A\\cx{\\vec x_j}=\\vec e_j$：右边依次是 $I$ 的各列。',
        '这 $n$ 个方程组的系数矩阵都是同一个 $A$，消元的每一步也都一样。那就把 $n$ 个右边并排写在竖线右侧，**只消一次**。',
      ]);
      W.keybox(text, {
        title: '算法（高斯—若尔当求逆）',
        tex: '[\\,A\\mid I\\,]\\ \\xrightarrow{\\ \\text{行变换}\\ }\\ [\\,I\\mid \\cx{A^{-1}}\\,]',
        note: '对 $n\\times2n$ 的矩阵 $[A\\mid I]$ 做行变换：先自上而下，消去每个主元下方的数（主元为 0 就和下面的行交换）；再自下而上，把主元化成 1、消去主元上方的数——化成 RREF（第六章）。左半变成 $I$，右半就是 $A^{-1}$；左半出现全零的行，$A$ 不可逆。',
      });
      U.paras(text, [
        '右图逐步执行。左半照例按列着色，{i|绿}、{j|朱}、{k|蓝}；右半{x|金色}是要求的未知矩阵 $\\cx X$。每按一次"下一步"，做一次行变换；已经变成 $I$ 的列会亮起来。',
      ]);
      W.keybox(text, {
        title: '定理', tex: 'E_k\\cdots E_2E_1\\,A=I\\ \\Longrightarrow\\ A^{-1}=E_k\\cdots E_2E_1',
        note: '$E_i$ 是第 $i$ 次行变换的**初等矩阵**：对 $I$ 做同一次行变换得到。对任何矩阵做这次行变换，等于左乘 $E_i$（第六章）。',
      });
      U.paras(text, [
        '**证明**　记 $B=E_k\\cdots E_1$，已知 $BA=I$。三种初等矩阵都可逆，逆还是同一类：交换两行的逆是它自己；第 $i$ 行乘 $c\\,(c\\ne0)$ 的逆是乘 $\\tfrac1c$；第 $i$ 行加上第 $j$ 行的 $c$ 倍，逆是加上 $-c$ 倍。',
        '所以 $B$ 可逆（逆是 $E_1^{-1}\\cdots E_k^{-1}$），$A=B^{-1}(BA)=B^{-1}$，于是 $AB=B^{-1}B=I$。$BA=AB=I$：$B$ 正是 $A^{-1}$。',
        '同样的行变换作用在右半的 $I$ 上，得到 $E_k\\cdots E_1I=B$。**右半一路攒下的，就是这些初等矩阵的乘积。**',
        '反过来，若左半出现零行：$EA=R$，$E$ 可逆，$R$ 的某一行全是 0。假如 $A$ 可逆，$R=EA$ 也可逆；可对任何 $C$，$RC$ 的那一行都是 0，永远不会等于 $I$——矛盾。所以 $A$ 不可逆。',
      ]);
      W.qed(text);
      U.paras(text, ['**例题**　求 $A=' + LA.texMat(GJ_PRE.ex) + '$ 的逆（右图预置的"例题"）。写出 $[A\\mid I]$，一步一步来：']);
      const exSteps = GJ_EX.steps.slice(1).map(s => '$' + opTex(s.op) + '$（' + opPhase(s.op) + '）：$$' + augIT(s.M) + '$$');
      exSteps.push('左半是 $I$，所以 $A^{-1}=' + LA.texMat(GJ_EX.inv) + '$。验算 $AA^{-1}=I$，例如第一行乘第一列：$1\\cdot(-24)+2\\cdot20+3\\cdot(-5)=1$；第一行乘第二列：$1\\cdot18+2\\cdot(-15)+3\\cdot4=0$。九个位置都对得上（方阵只需验一边，下一节会证明）。');
      stepBeats(text, exSteps);
      U.paras(text, [
        '右图的"要换行"：第一列的主元位置是 0，先交换两行；最后一个主元是 2，要乘 $\\tfrac12$——三种初等矩阵都用上了，$A^{-1}$ 里出现了分数。',
        '"不可逆"：做完三步，第三行的左半全成了 0，找不到第三个主元。右半那一行是 $(1,-1,1)$，它是 $E$ 的第三行，说明 $R_1-R_2+R_3=\\vec 0$：$A$ 的三行线性相关。',
      ]);
      W.callout(text, { kind: 'note', title: '若尔当是谁', text: '1888 年，德国测地学家威廉·若尔当（Wilhelm Jordan）在他的《测量学手册》里推广了这种"消到底"、不再回代的做法，"高斯—若尔当消元"因此得名。他不是提出"若尔当标准形"的法国数学家卡米尔·若尔当。' });
      W.callout(text, { kind: 'deep', title: '伴随矩阵公式', text: '还有一个现成的公式：$A^{-1}=\\dfrac{1}{\\det A}\\operatorname{adj}A$，伴随矩阵 $\\operatorname{adj}A$ 的 $(i,j)$ 元是代数余子式 $C_{ji}$（注意下标对调；第五章）。$2\\times2$ 时它正是 $\\frac1{ad-bc}\\begin{bmatrix}d&-b\\\\-c&a\\end{bmatrix}$。可它要算 $n^2$ 个 $n-1$ 阶行列式，和克拉默法则一样只适合理论推导。甚至逆矩阵本身也常常不必求：解 $A\\vec x=\\vec b$ 时直接消元，运算量只有先求 $A^{-1}$ 的三分之一左右。' });

      /* ---- 图：[A | I] → [I | A⁻¹] ---- */
      const KEYS = ['ex', 'swap', 'sing', 'rnd'];
      let key = KEYS.includes(ctx.state.gjKey) && ctx.state.gjKey !== 'rnd' ? ctx.state.gjKey : 'ex';
      let A = null, run = null, k = 0, prevM = null, tt = 1, tw = null, salt = 0;
      function load(kk) {
        key = kk;
        A = kk === 'rnd' ? randUni((Date.now() % 100003) + 7 * (salt++)) : GJ_PRE[kk].map(r => r.slice());
        run = gjRecord(A);
        k = 0; prevM = null; tt = 1;
      }
      load(key);
      const F = W.figure(fig, { title: '$[A\\mid I]\\to[I\\mid A^{-1}]$', legend: [['green', '第一列'], ['accent', '第二列'], ['blue', '第三列'], ['gold', '右半 $X$']] });
      let lay = null;
      const p = new Plot(F.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 272, grid: false, axes: false,
        draw(p) { drawGJ(p); },
      });
      function drawGJ(p) {
        const c = C(), n = 3, S = run.steps[k], M = S.M, op = S.op;
        const P0 = tt < 1 && prevM ? prevM : null, e = U.smoother(tt);
        const Wd = p.W, Hd = p.H, low = Hd < 236, L0 = 62, R0 = 12, T0 = low ? 30 : 42, B0 = low ? 44 : 64, gap = 18;
        const cw = Math.max(30, Math.min(66, (Wd - L0 - R0 - gap) / 6));
        const ch = Math.max(24, Math.min(50, cw * 0.8, (Hd - T0 - B0) / 3));
        const gw = cw * 6 + gap;
        const x0 = L0 + Math.max(0, (Wd - L0 - R0 - gw) / 2), y0 = T0 + Math.max(0, (Hd - T0 - B0 - 3 * ch) / 2);
        const X = j => x0 + cw * j + (j >= n ? gap : 0), Y = i => y0 + ch * i;
        const last = k === run.steps.length - 1;
        const zero = !run.ok && last ? run.zeroRows : [];
        const colDone = j => M.every((r, i) => Math.abs(r[j] - (i === j ? 1 : 0)) < 1e-9);
        const fs = Math.max(12, Math.min(17, cw * 0.27));
        lay = { Y, ch, dotsY: Hd - (low ? 8 : 13), K: run.steps.length - 1, sp: Math.min(18, (Wd - 60) / Math.max(1, run.steps.length - 1)) };
        p.px(g => {
          if (op) {
            const band = (i, solid) => {
              rrect(g, X(0) - 6, Y(i) + 1, gw + 12, ch - 2, 10);
              if (solid) { g.fillStyle = Theme.a(c.ink, 0.075); g.fill(); g.lineWidth = 1.3; g.strokeStyle = Theme.a(c.ink, 0.55); g.stroke(); }
              else { g.setLineDash([4, 4]); g.lineWidth = 1; g.strokeStyle = Theme.a(c.ink2, 0.5); g.stroke(); g.setLineDash([]); }
            };
            band(op.i, true);
            if (op.type !== 'scale') band(op.j, op.type === 'swap');
          }
          zero.forEach(i => {
            rrect(g, X(0) - 4, Y(i) + 2, cw * 3 + 8, ch - 4, 9);
            g.setLineDash([5, 4]); g.lineWidth = 1.4; g.strokeStyle = Theme.a(c.ink, 0.8); g.stroke(); g.setLineDash([]);
            rrect(g, X(3) - 4, Y(i) + 2, cw * 3 + 8, ch - 4, 9);
            g.lineWidth = 1.4; g.strokeStyle = Theme.a('gold', 0.75); g.stroke();
          });
          for (let i = 0; i < n; i++) for (let j = 0; j < 2 * n; j++) {
            const x = X(j), y = Y(i), left = j < n;
            const settled = left && colDone(j), diag = settled && i === j;
            rrect(g, x + 3, y + 3, cw - 6, ch - 6, 7);
            if (diag) { g.save(); g.shadowColor = Theme.a(ROWC[j], 0.75); g.shadowBlur = 16; g.fillStyle = Theme.a(ROWC[j], 0.22); g.fill(); g.restore(); }
            else { g.fillStyle = left ? Theme.a(c.ink, 0.05) : Theme.a('gold', 0.075); g.fill(); }
            const col = left ? c[ROWC[j]] : c.gold;
            const v = M[i][j], al = settled && !diag ? 0.32 : 1;
            const xm = x + cw / 2, ym = y + ch / 2;
            if (P0 && Math.abs(P0[i][j] - v) > 1e-12) {
              numTxt(g, P0[i][j], xm, ym - 8 * e, col, (1 - e) * al, fs);
              numTxt(g, v, xm, ym + 8 * (1 - e), col, e * al, fs);
            } else numTxt(g, v, xm, ym, col, al, fs);
          }
          g.globalAlpha = 1; g.strokeStyle = Theme.a(c.ink2, 0.55); g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(X(n) - gap / 2, Y(0) - 2); g.lineTo(X(n) - gap / 2, Y(n) + 2); g.stroke();
          g.font = 'italic 500 14px ' + Plot.FONTS.MATH; g.textAlign = 'right'; g.textBaseline = 'middle';
          for (let i = 0; i < n; i++) { g.fillStyle = op && (op.i === i || op.j === i) ? c.ink : c.muted; g.fillText('R' + SUBN[i], X(0) - 10, Y(i) + ch / 2); }
          if (op && op.type !== 'scale') {
            const xa = X(0) - 34, ya = Y(op.j) + ch / 2, yb = Y(op.i) + ch / 2;
            const bend = xa - 12 - Math.abs(yb - ya) * 0.14;
            g.strokeStyle = c.ink2; g.fillStyle = c.ink2; g.lineWidth = 1.5;
            g.beginPath(); g.moveTo(xa, ya); g.bezierCurveTo(bend, ya, bend, yb, xa, yb); g.stroke();
            const head = yy => { g.beginPath(); g.moveTo(xa + 2, yy); g.lineTo(xa - 6, yy - 4); g.lineTo(xa - 6, yy + 4); g.closePath(); g.fill(); };
            head(yb);
            if (op.type === 'swap') head(ya);
          }
          // 进度点（可点）
          const K = lay.K, sp = lay.sp, dx0 = Wd / 2 - sp * K / 2;
          for (let q = 0; q <= K; q++) {
            g.beginPath(); g.arc(dx0 + q * sp, lay.dotsY, q === k ? 4.6 : 3.2, 0, Math.PI * 2);
            g.fillStyle = q <= k ? (q === K && run.ok ? c.gold : c.ink2) : Theme.a(c.ink, 0.16); g.fill();
            if (q === k) { g.lineWidth = 1; g.strokeStyle = Theme.a(c.ink, 0.5); g.beginPath(); g.arc(dx0 + q * sp, lay.dotsY, 7.5, 0, Math.PI * 2); g.stroke(); }
          }
        });
        const Ep = k === 0 ? '' : k === 1 ? 'E_1' : k === 2 ? 'E_2E_1' : 'E_{' + k + '}\\cdots E_1';
        const lt = last && run.ok ? 'I' : Ep + 'A', rt = last && run.ok ? '\\cx{A^{-1}}' : '\\cx{' + (Ep || 'I') + '}';
        p.texPx('gl', lt, X(0) + 1.5 * cw, Y(0) - (low ? 14 : 18), { size: 15, color: 'ink2' });
        p.texPx('gr', rt, X(3) + 1.5 * cw, Y(0) - (low ? 14 : 18), { size: 15 });
        const opY = Y(n) + (low ? 16 : 24);
        if (op) p.texPx('gop', 'E_{' + k + '}:\\ ' + opTex(op), Wd / 2, opY, { size: low ? 13 : 15, color: 'ink' });
        else p.texPx('gop', '\\text{按"下一步"开始}', Wd / 2, opY, { size: 13, color: 'muted' });
        if (op && op.type === 'scale') p.labelPx('×' + LA.frac(op.k, 72), X(0) - 31, Y(op.i) + ch / 2, { align: 'right', size: 11, mono: true, color: c.ink });
      }
      p.pointer({
        down: (x, y) => {
          if (!lay) return;
          const px = p.X(x), py = p.Y(y), dx0 = p.W / 2 - lay.sp * lay.K / 2;
          if (Math.abs(py - lay.dotsY) > 12) return;
          const q = Math.round((px - dx0) / lay.sp);
          if (q >= 0 && q <= lay.K && Math.abs(px - (dx0 + q * lay.sp)) < lay.sp / 2 + 2) go(q);
        },
      });
      const seg = W.seg([{ label: '例题', value: 'ex' }, { label: '要换行', value: 'swap' }, { label: '不可逆', value: 'sing' }, { label: '随机', value: 'rnd' }], {
        value: key, onChange: v => { if (tw) { tw.stop(); tw = null; } load(v); ctx.state.gjKey = v; ctx.save(); upd(); },
      });
      const prevB = W.btn('上一步', () => go(k - 1), { small: true, kind: 'quiet', icon: 'left' });
      const nextB = W.btn('下一步', () => go(k + 1), { small: true, kind: 'primary', icon: 'step' });
      F.controls.append(seg, prevB, nextB);
      const ro = W.readouts(fig);
      ro.classList.add('inv-ro');
      const rK = W.readout('第几步', { parent: ro });
      const rE = W.readout('这一步的 $E_k$', { parent: ro });
      const rD = W.readout('$\\det A$', { parent: ro, color: 'blue' });
      const rV = W.readout('验算 $A\\cx{X}$', { parent: ro, color: 'gold' });
      function go(q) {
        q = U.clamp(q, 0, run.steps.length - 1);
        if (q === k) return;
        if (tw) { tw.stop(); tw = null; }
        prevM = run.steps[k].M; k = q; tt = 0;
        tw = U.tween(520, e => { tt = e; p.request(); }, () => { tw = null; tt = 1; p.request(); }, x => x);
        upd();
      }
      function upd() {
        const S = run.steps[k], last = k === run.steps.length - 1;
        rK.set(k + ' / ' + (run.steps.length - 1));
        rE.set(S.op ? U.tex(LA.texMat(elemMat(S.op, 3), { maxDen: 72 })) : '—');
        rD.set(LA.frac(clean(LA.det(A)), 72));
        if (last && run.ok) {
          const V = LA.mul(A, run.inv).map(r => r.map(clean));
          const isI = V.every((r, i) => r.every((v, j) => Math.abs(v - (i === j ? 1 : 0)) < 1e-9));
          rV.set(isI ? U.tex('I') + ' ✓' : '✗');
        } else rV.set(!run.ok && last ? '不可逆' : '—');
        F.setCaption(k === 0 ? '竖线左边是 $A$，右边是 $I$。按"下一步"，或点下面的进度点。'
          : last && run.ok ? '左半成了 $I$：右半就是 $A^{-1}$。一共 ' + k + ' 次行变换，$A^{-1}=E_{' + k + '}\\cdots E_1$。'
            : last ? '左半第 ' + (run.zeroRows[0] + 1) + ' 行全是 0：找不到第 ' + (run.rank + 1) + ' 个主元，左半永远变不成 $I$——$A$ 不可逆。右半同一行（金框）记下了哪几行的组合变成了 0。'
              : opWords(S.op) + '（' + opPhase(S.op) + '）。');
        prevB.disabled = k === 0;
        nextB.disabled = last;
        if (last && run.ok) ctx.award('a7-gj');
        p.request();
      }
      upd();
    },
  };

  /* ================= 讲解：逆的性质与可逆矩阵定理（三节；插在 solvable 之后） ================= */
  const SC_INVTHM = {
    id: 'invthm', kind: 'lesson', title: '逆的性质与可逆矩阵定理',
    render(body, ctx) {
      /* ---- 第一节：逆的性质 ---- */
      const S1 = L.split(body);
      W.why(S1.text, { text: '会求逆了，还要会用。两个变换接连做，怎样撤回？转置之后的逆是什么？上一幕验算时只验了 $AA^{-1}=I$——**另一边 $A^{-1}A$ 不用验吗？**' });
      W.keybox(S1.text, {
        title: '定理（逆的性质）',
        tex: '\\begin{aligned}&(1)\\ A\\text{ 的逆若存在，则唯一}\\\\&(2)\\ (A^{-1})^{-1}=A\\\\&(3)\\ (AB)^{-1}=B^{-1}A^{-1}\\\\&(4)\\ (A^{\\mathsf T})^{-1}=(A^{-1})^{\\mathsf T}\\\\&(5)\\ (kA)^{-1}=\\tfrac1k\\,A^{-1}\\quad(k\\ne0)\\end{aligned}',
        note: '$A$、$B$ 是可逆的 $n\\times n$ 矩阵。"$B$ 是 $A$ 的逆"的定义是 $AB=BA=I$。',
      });
      U.paras(S1.text, [
        '**证明**　(1) 若 $B$、$C$ 都是 $A$ 的逆，则 $B=BI=B(AC)=(BA)C=IC=C$。下面几条都只需验证"乘起来两边都是 $I$"，再由 (1) 得出结论。',
        '(2) $A^{-1}A=AA^{-1}=I$ 正说明 $A$ 是 $A^{-1}$ 的逆。(3) $(AB)(B^{-1}A^{-1})=A(BB^{-1})A^{-1}=AA^{-1}=I$，另一边 $(B^{-1}A^{-1})(AB)=B^{-1}(A^{-1}A)B=I$。',
        '(4) 用 $(XY)^{\\mathsf T}=Y^{\\mathsf T}X^{\\mathsf T}$（第三章）：$A^{\\mathsf T}(A^{-1})^{\\mathsf T}=(A^{-1}A)^{\\mathsf T}=I^{\\mathsf T}=I$，另一边同理。(5) $(kA)(\\tfrac1kA^{-1})=\\tfrac kk\\,AA^{-1}=I$，另一边同理。',
      ]);
      W.qed(S1.text);
      U.paras(S1.text, [
        '(3) 的次序很要紧：先穿袜子、再穿鞋，脱的时候先脱鞋、再脱袜子。右图先做 $B$（伸缩）、再做 $A$（剪切），然后倒回去。选"先撤 $A$"，F 回到原处；选"先撤 $B$"，它停在了别处——$A^{-1}B^{-1}$ 不是 $AB$ 的逆。',
      ]);

      const SA = [[1, 1], [0, 1]], SB = [[1.5, 0], [0, 0.6]];
      const AB = LA.mul(SA, SB), SAi = inv2(SA), SBi = inv2(SB);
      let good = true, s = 0, anim = null;
      const seq = () => [I2, SB, AB, good ? LA.mul(SAi, AB) : LA.mul(SBi, AB), good ? I2 : LA.mul(SAi, LA.mul(SBi, AB))];
      const curM = () => { const q = seq(), i = Math.min(3, Math.floor(s)); return LA.lerpM(q[i], q[i + 1], U.smoother(s - i)); };
      const F1 = W.figure(S1.fig, { title: '穿袜子，穿鞋', legend: [['gold', '字母 F'], ['green', 'î 的去向'], ['accent', 'ĵ 的去向']] });
      const p1 = new Plot(F1.body, {
        xmin: -2.2, xmax: 3.6, ymin: -1.1, ymax: 2.6, equal: true, height: 330, grid: false, axes: false,
        draw(p) {
          const c = C(), M = curM();
          LA.grid(p, I2, { color: c.ink2, alpha: 0.08, axes: false });
          LA.grid(p, M, { alpha: 0.38 });
          p.poly(FSHAPE, { color: Theme.a(c.ink2, 0.6), width: 1.2, dash: [4, 4], glow: false });
          p.poly(FSHAPE.map(q => mv2(M, q)), { fill: Theme.a('gold', 0.34), color: c.gold, width: 1.6 });
          LA.basis(p, M);
          const names = good ? ['B', 'A', 'A^{-1}', 'B^{-1}'] : ['B', 'A', 'B^{-1}', 'A^{-1}'];
          names.forEach((nm, i) => {
            const on = s > i + 0.02, cur = s > i && s <= i + 1;
            p.texPx('st' + i, nm, 18 + i * 54, 20, { ax: 0, size: 16, color: cur ? 'ink' : on ? 'ink2' : 'muted', alpha: on || cur ? 1 : 0.45 });
            if (i < 3) p.labelPx('→', 18 + i * 54 + 38, 20, { size: 12, color: c.muted });
          });
          if (s >= 3.999) {
            const ok = good;
            p.texPx('res', ok ? 'B^{-1}A^{-1}AB=I' : 'A^{-1}B^{-1}AB\\ne I', p.W - 14, p.H - 18, { ax: 1, size: 15, color: ok ? 'gold' : 'ink', bg: true });
          }
        },
      });
      const segO = W.seg([{ label: '先撤 $A$', value: true }, { label: '先撤 $B$', value: false }], { value: good, onChange: v => { good = v; if (s > 2) s = 2; slS.value = s; upd1(); } });
      const slS = W.slider({ label: '进度', min: 0, max: 4, step: 0.01, value: s, fmt: v => U.md(['开始', '做完 $B$', '做完 $AB$', '撤了一步', '撤完'][Math.round(v)] || ''), onInput: v => { stop1(); s = v; upd1(); } });
      const play1 = W.playBtn(on => {
        if (on) {
          if (s > 3.99) s = 0;
          anim = U.loop(dt => { s = Math.min(4, s + dt / 1.4); slS.value = s; upd1(); if (s >= 4) { play1.playing = false; anim = null; return false; } });
        } else stop1();
      }, { small: true, label: '播放' });
      function stop1() { if (anim) { anim.stop(); anim = null; } play1.playing = false; }
      F1.controls.append(segO, slS, play1);
      const ro1 = W.readouts(S1.fig);
      ro1.classList.add('inv-ro');
      const r1M = W.readout('当前的矩阵', { parent: ro1 });
      const r1E = W.readout('回到原处了吗', { parent: ro1, color: 'gold' });
      function upd1() {
        const M = curM();
        r1M.set(texM(M));
        r1E.set(s < 3.999 ? '—' : good ? '回来了' : '没有：差一个剪切');
        F1.setCaption(s < 3.999 ? '虚线是 F 原来的位置。$A=' + LA.texMat(SA) + '$ 是剪切，$B=' + LA.texMat(SB, { dec: 1 }) + '$ 是伸缩。'
          : good ? '先撤 $A$、再撤 $B$：$(AB)^{-1}=B^{-1}A^{-1}$，次序反过来。' : '$A^{-1}B^{-1}AB=' + LA.texMat(M.map(r => r.map(v => clean(Math.round(v * 100) / 100))), { dec: 2 }) + '$：还剩一个剪切。');
        p1.request();
      }
      upd1();

      /* ---- 第二节：可逆矩阵定理 ---- */
      const S2 = L.split(body);
      U.paras(S2.text, [
        '这一章和上一章里，"可逆"已经换了好多种说法。现在把它们收拢成一条定理——线性代数里最常被引用的定理之一。',
      ]);
      W.keybox(S2.text, {
        title: '可逆矩阵定理',
        tex: '\\begin{array}{ll}\\text{(a)}&A\\text{ 可逆}\\\\\\text{(b)}&\\det A\\ne0\\\\\\text{(c)}&\\operatorname{rank}A=n\\\\\\text{(d)}&A\\text{ 的 RREF 是 }I_n\\\\\\text{(e)}&A\\vec x=\\vec 0\\text{ 只有零解}\\\\\\text{(f)}&\\text{对每个 }\\vec b,\\ A\\vec x=\\vec b\\text{ 恰有一个解}\\\\\\text{(g)}&A\\text{ 的列线性无关}\\\\\\text{(h)}&A\\text{ 的列张成 }\\mathbb R^n\\\\\\text{(i)}&A\\text{ 是若干初等矩阵之积}\\end{array}',
        note: '$A\\in\\mathbb R^{n\\times n}$。这九句话要么全都成立，要么全都不成立。',
      });
      U.paras(S2.text, ['**证明**　沿着一个圈证明，每一步只用前面学过的事实：']);
      stepBeats(S2.text, [
        '(a)⇒(e)：若 $A\\vec x=\\vec 0$，两边左乘 $A^{-1}$ 得 $\\vec x=\\vec 0$。(a)⇒(f)：$\\vec x=A^{-1}\\vec b$ 是解；若 $A\\vec x=\\vec b$，则 $\\vec x=A^{-1}A\\vec x=A^{-1}\\vec b$，所以只有这一个。',
        '(e)⇒(d)：只有零解，消元时就没有自由变量，$n$ 列每一列都有主元；方阵有 $n$ 个主元，RREF 只能是 $I_n$。(d)⇔(c)：秩等于主元个数（第六章）。',
        '(d)⇒(i)：$E_k\\cdots E_1A=I$，所以 $A=E_1^{-1}\\cdots E_k^{-1}$，初等矩阵的逆仍是初等矩阵。(i)⇒(a)：初等矩阵都可逆，可逆矩阵之积可逆（性质 3）。至此 (a)(c)(d)(e)(i) 等价。',
        '(e)⇔(g)：$A\\vec x=x_1\\vec a_1+\\cdots+x_n\\vec a_n$，"只有零解"正是列线性无关的定义。(f)⇒(h)：每个 $\\vec b$ 都能由列凑出。(h)⇒(d)：若 RREF 有零行，把 $[0\\ \\cdots\\ 0\\mid1]$ 用逆向的行变换变回去，得到一个凑不出的 $\\vec b$，矛盾。',
        '(b)⇔(d)：三种行变换只把行列式乘上 $-1$、$c\\,(c\\ne0)$ 或 $1$（第五章），所以 $\\det A\\ne0\\iff\\det(\\text{RREF})\\ne0$；方阵的 RREF 要么是 $I$（行列式 1），要么有零行（行列式 0）。',
      ]);
      W.qed(S2.text);
      U.paras(S2.text, [
        '**推论**　方阵 $AB=I$，则 $BA=I$。因为 $B\\vec x=\\vec 0$ 推出 $\\vec x=AB\\vec x=\\vec 0$，由 (e) $B$ 可逆；于是 $A=A(BB^{-1})=(AB)B^{-1}=B^{-1}$，$BA=BB^{-1}=I$。**验算方阵的逆，验一边就够。**（对长方形矩阵不成立——本章最后一幕的伪逆就是例子。）',
        '右图是一个可编辑的 $3\\times3$ 矩阵和它三列张成的平行六面体，下面九盏灯各自独立地检验一个条件。改几个数，或者把滑块拉向右端，让第三列滑进前两列张成的平面——**九盏灯同时熄灭**。',
      ]);
      W.quiz(S2.text, {
        q: '一个 $5\\times5$ 矩阵有两列完全相同。下面哪句话**一定**成立？',
        options: ['$\\det A=0$', 'RREF 是 $I_5$', '$A\\vec x=\\vec b$ 对每个 $\\vec b$ 都有解', '$A$ 是初等矩阵之积'], answer: 0, cols: 2,
        explain: '两列相同，列线性相关，(g) 不成立；由定理，九句话全都不成立，所以 $\\det A=0$，另外三句都错。',
        onResult: ok => { if (ok) ctx.award('a7-imt'); },
      });

      const IMT0 = [[2, 1, 0], [0, 2, 1], [1, 0, 2]];
      const okM3 = M => Array.isArray(M) && M.length === 3 && M.every(r => Array.isArray(r) && r.length === 3 && r.every(v => isFinite(v) && Math.abs(v) <= 99));
      let base = okM3(ctx.state.imtA) ? ctx.state.imtA.map(r => r.slice()) : IMT0.map(r => r.slice());
      let tq = 0;
      const seenL = new Set();
      let toldL = false;
      const Am = () => base.map((r, i) => [r[0], r[1], tq >= 1 ? r[0] + r[1] : (1 - tq) * r[2] + tq * (r[0] + r[1])]);
      const view = { yaw: -1.9, pitch: 0.32 };
      const F2 = W.figure(S2.fig, { title: '九盏灯', legend: [['green', '第一列'], ['accent', '第二列'], ['blue', '第三列'], ['gold', '条件成立']] });
      let cur = null;
      const p2 = new Plot(F2.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 236, grid: false, axes: false,
        draw(p) {
          const c = C(), A = Am(), cols = [0, 1, 2].map(j => [A[0][j], A[1][j], A[2][j]]);
          const mx = Math.max(1e-9, ...cols.map(LA.norm)), sc = 1.45 / mx;
          const cam = LA.camFit(p, view, { fit: 1.55, center: LA.scale(LA.add(LA.add(cols[0], cols[1]), cols[2]), sc / 2) });
          LA.axes3(p, cam, { len: 1.6, alpha: 0.25, labels: ['', '', ''] });
          const Ms = A.map(r => r.map(v => v * sc));
          const sing = cur && !cur.ok;
          LA.box3(p, cam, Ms, { color: sing ? c.ink2 : c.blue, fillAlpha: sing ? 0.16 : 0.09 });
          cols.forEach((v, j) => LA.arrow3(p, cam, [0, 0, 0], LA.scale(v, sc), { color: c[ROWC[j]], width: 2.6 }));
          p.labelPx(sing ? '体积 0：压成了一张平面' : '体积 = |det A| = ' + LA.fmt(Math.abs(LA.det(A)), 2), 14, 18, { size: 12, color: sing ? c.ink : c.ink2, bg: true });
          p.labelPx('拖动画面可以旋转', 14, p.H - 14, { size: 11, color: c.muted });
        },
      });
      LA.orbit(p2, view);
      const row = el('div', { class: 'inv-imt' });
      const ed = el('div', { class: 'inv-edit' });
      const inputs = [];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const inp = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'a' + (i + 1) + (j + 1), class: 'c' + j });
        inp.addEventListener('keydown', e => e.stopPropagation());
        inp.addEventListener('change', () => edit(i, j, inp));
        inp.addEventListener('input', () => { const v = U.parseNum(inp.value); if (isFinite(v) && inp.value.trim() !== '') edit(i, j, inp, true); });
        inputs.push(inp); ed.appendChild(inp);
      }
      const lamps = lampBoard([
        ['inv', '$A$ 可逆'], ['det', '$\\det A\\ne0$'], ['rank', '$\\operatorname{rank}A=3$'],
        ['rref', 'RREF 是 $I$'], ['hom', '$A\\vec x=\\vec 0$ 只有零解'], ['uniq', '$A\\vec x=\\vec b$ 解唯一'],
        ['ind', '列线性无关'], ['span', '列张成 $\\mathbb R^3$'], ['elem', '初等矩阵之积'],
      ]);
      row.append(ed, lamps.el);
      F2.body.appendChild(row);
      const slT = W.slider({ label: '第三列 → 前两列之和', min: 0, max: 1, step: 0.01, value: 0, color: 'blue', fmt: v => Math.round(v * 100) + '%', onInput: v => { tq = v >= 0.985 ? 1 : v; upd2(); } });
      const rstB = W.btn('还原', () => { base = IMT0.map(r => r.slice()); tq = 0; slT.value = 0; ctx.state.imtA = base; ctx.save(); upd2(); }, { small: true, kind: 'quiet', icon: 'refresh' });
      F2.controls.append(slT, rstB);
      function edit(i, j, inp, live) {
        const v = U.parseNum(inp.value);
        if (!isFinite(v) || Math.abs(v) > 99) { if (!live) inp.value = LA.fmt(Am()[i][j], 2); return; }
        base = Am(); base[i][j] = v; tq = 0; slT.value = 0;
        ctx.state.imtA = base.map(r => r.slice()); ctx.save();
        upd2(live ? inp : null);
      }
      function upd2(keep) {
        const A = Am();
        inputs.forEach((inp, q) => { if (inp !== keep) inp.value = LA.fmt(A[Math.floor(q / 3)][q % 3], 2); });
        const big = Math.max(1e-300, ...A.flat().map(Math.abs));
        const run = gjRecord(A), d = LA.det(A), rk = LA.rank(A, 1e-9);
        const detOK = Math.abs(d) > 1e-9 * big * big * big;
        const xs = rk === 3 ? LA.solve(A, [1, 1, 1]) : null;
        cur = { ok: run.ok };
        const allOn = run.ok && detOK && rk === 3;
        lamps.set('inv', run.ok, run.ok ? '$A^{-1}$ 存在' : '不存在');
        lamps.set('det', detOK, 'det = ' + (detOK ? LA.fmt(d, 3) : '0'));
        lamps.set('rank', rk === 3, 'rank = ' + rk);
        lamps.set('rref', run.ok, run.ok ? '3 个主元' : '有零行');
        lamps.set('hom', rk === 3, '零空间：' + ['整个空间', '一张平面', '一条直线', '只有 0'][rk]);
        lamps.set('uniq', !!xs, xs ? '$\\vec b=(1,1,1)$ → (' + xs.map(v => LA.fmt(v, 2)).join(', ') + ')' : '无解或无穷多解');
        lamps.set('ind', rk === 3, rk === 3 ? '无关' : '有一列可由其余凑出');
        lamps.set('span', rk === 3, '铺满' + ['一个点', '一条直线', '一张平面', '整个空间'][rk]);
        lamps.set('elem', run.ok, run.ok ? (run.steps.length - 1) + ' 个 $E$ 之积' : '不是');
        seenL.add(allOn ? 'on' : 'off');
        F2.setCaption(allOn ? (Math.abs(d) < 0.05 * big * big * big ? '行列式已经很小，灯却都还亮着：数学上仍然可逆。可数值上很危险——本章后面"误差会被放大"。' : '九盏灯全亮。拖动画面看三列张成的平行六面体；改矩阵里的数，或拉动滑块。')
          : '第三列落进了前两列张成的平面：平行六面体压扁了，九盏灯一起熄灭。');
        if (!toldL && seenL.size >= 2) {
          toldL = true; ctx.award('a7-imt');
          more(ctx, S2.text, W.callout(null, { kind: 'good', title: '同亮同灭', text: '九盏灯用九种不同的办法检验，却总是一起亮、一起灭——这就是"等价"。以后要判断一个方阵可不可逆，挑最好算的那一条就行。' }));
        }
        p2.request();
      }
      upd2();

      /* ---- 第三节：分块求逆与舒尔补 ---- */
      const S3 = L.split(body);
      W.why(S3.text, { title: '只对小块求逆', text: '大矩阵常常天然分成几块（第四章的分块矩阵）：两组变量、两个子系统。对整个 $2n\\times2n$ 的矩阵求逆，运算量是 $n\\times n$ 的八倍左右。**能不能只对小块求逆，再拼起来？**' });
      W.keybox(S3.text, {
        title: '舒尔补与分块求逆',
        tex: 'M=\\begin{bmatrix}A&B\\\\C&D\\end{bmatrix},\\quad S=D-CA^{-1}B\\\\[4pt]\\begin{bmatrix}A&B\\\\C&D\\end{bmatrix}=\\begin{bmatrix}I&0\\\\CA^{-1}&I\\end{bmatrix}\\begin{bmatrix}A&0\\\\0&S\\end{bmatrix}\\begin{bmatrix}I&A^{-1}B\\\\0&I\\end{bmatrix}',
        note: '$A$ 是可逆的方块，$S$ 叫 $A$ 在 $M$ 中的**舒尔补**。结论：$M$ 可逆 $\\iff$ $S$ 可逆；$\\det M=\\det A\\cdot\\det S$。',
      });
      U.paras(S3.text, [
        '**证明**　按块乘开右边三个矩阵，就得到 $M$（注意块的次序不能换）。两边的单位三角块矩阵行列式为 1，逆只是把非对角块变号：$\\begin{bmatrix}I&0\\\\X&I\\end{bmatrix}^{-1}=\\begin{bmatrix}I&0\\\\-X&I\\end{bmatrix}$。所以 $M$ 可逆当且仅当中间的分块对角矩阵可逆，即 $S$ 可逆，且 $\\det M=\\det A\\det S$。',
        '把三个逆按相反的次序乘起来（性质 3）：$$M^{-1}=\\begin{bmatrix}A^{-1}+A^{-1}BS^{-1}CA^{-1}&-A^{-1}BS^{-1}\\\\-S^{-1}CA^{-1}&S^{-1}\\end{bmatrix}.$$特别地，$C=0$（分块上三角）时 $S=D$：$\\begin{bmatrix}A&B\\\\0&D\\end{bmatrix}^{-1}=\\begin{bmatrix}A^{-1}&-A^{-1}BD^{-1}\\\\0&D^{-1}\\end{bmatrix}$。',
      ]);
      W.qed(S3.text);
      U.paras(S3.text, ['**例题**　右图的 $4\\times4$ 矩阵，$d=4$ 时：']);
      stepBeats(S3.text, [
        '$A=\\begin{bmatrix}2&1\\\\1&1\\end{bmatrix}$，$\\det A=1$，$A^{-1}=\\begin{bmatrix}1&-1\\\\-1&2\\end{bmatrix}$；$B=C=I$，$D=\\begin{bmatrix}2&0\\\\0&4\\end{bmatrix}$。',
        '$S=D-CA^{-1}B=D-A^{-1}=\\begin{bmatrix}1&1\\\\1&2\\end{bmatrix}$，$\\det S=1$，$S^{-1}=\\begin{bmatrix}2&-1\\\\-1&1\\end{bmatrix}$。所以 $\\det M=1\\cdot1=1$。',
        '右下块 $S^{-1}$；右上块 $-A^{-1}S^{-1}=\\begin{bmatrix}-3&2\\\\4&-3\\end{bmatrix}$；左下块 $-S^{-1}A^{-1}=\\begin{bmatrix}-3&4\\\\2&-3\\end{bmatrix}$。',
        '左上块 $A^{-1}+A^{-1}S^{-1}A^{-1}=\\begin{bmatrix}1&-1\\\\-1&2\\end{bmatrix}+\\begin{bmatrix}5&-7\\\\-7&10\\end{bmatrix}=\\begin{bmatrix}6&-8\\\\-8&12\\end{bmatrix}$。只求了两个 $2\\times2$ 的逆，就拼出了 $M^{-1}$。',
      ]);
      U.paras(S3.text, [
        '一般地 $\\det S=d-3$：右图把 $d$ 拖到 3，$S$ 不可逆，整个 $M$ 也随之不可逆。',
      ]);
      W.callout(S3.text, { kind: 'note', title: '名字的来历', text: '"舒尔补"这个名字是美国数学家海恩斯沃思（Emilie Haynsworth）1968 年取的，纪念舒尔（Issai Schur）1917 年证明的行列式公式 $\\det M=\\det A\\det(D-CA^{-1}B)$。今天它出现在统计（条件分布的协方差）、有限元、优化等许多地方。' });

      const SAm = [[2, 1], [1, 1]];
      let dd = 4;
      const Mfull = () => [[2, 1, 1, 0], [1, 1, 0, 1], [1, 0, 2, 0], [0, 1, 0, dd]];
      function schur() {
        const Ai = inv2(SAm), S = LA.sub([[2, 0], [0, dd]], Ai);
        const dS = det2(S), Si = Math.abs(dS) < 1e-9 ? null : inv2(S);
        let Mi = null;
        if (Si) {
          const AiSi = LA.mul(Ai, Si), SiAi = LA.mul(Si, Ai);
          const TL = LA.add(Ai, LA.mul(AiSi, Ai)), TR = LA.scale(AiSi, -1), BL = LA.scale(SiAi, -1);
          Mi = [[...TL[0], ...TR[0]], [...TL[1], ...TR[1]], [...BL[0], ...Si[0]], [...BL[1], ...Si[1]]].map(r => r.map(clean));
        }
        return { Ai, S, dS, Mi };
      }
      let sc3 = schur();
      const F3 = W.figure(S3.fig, { title: '只求两个 2×2 的逆', legend: [['blue', '左上块'], ['violet', '右下块'], ['gold', '可调的 $d$']] });
      const p3 = new Plot(F3.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 270, grid: false, axes: false,
        draw(p) {
          const c = C(), Mv = Mfull(), R = sc3;
          const low = p.H < 236, gapG = 54, cw = Math.max(26, Math.min(42, (p.W - 40 - gapG) / 8.4)), chh = Math.max(20, Math.min(36, cw * 0.86, (p.H - (low ? 76 : 110)) / 4));
          const gw = cw * 4 + 6, x0 = (p.W - (2 * gw + gapG)) / 2, y0 = low ? 22 : 34;
          const fs = Math.max(11, Math.min(14, cw * 0.34));
          const grid = (ox, Mx, isInv) => p.px(g => {
            for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
              const x = ox + cw * j + (j >= 2 ? 6 : 0), y = y0 + chh * i + (i >= 2 ? 6 : 0);
              const blk = (i < 2 ? 0 : 2) + (j < 2 ? 0 : 1);
              rrect(g, x + 2, y + 2, cw - 4, chh - 4, 6);
              g.fillStyle = blk === 0 ? Theme.a('blue', 0.16) : blk === 3 ? Theme.a('violet', 0.18) : Theme.a(c.ink, 0.05);
              g.fill();
              if (!isInv && i === 3 && j === 3) { g.lineWidth = 1.6; g.strokeStyle = c.gold; g.stroke(); }
              if (Mx) numTxt(g, Mx[i][j], x + cw / 2, y + chh / 2, !isInv && i === 3 && j === 3 ? c.gold : blk === 0 ? c.blue : blk === 3 ? c.violet : c.ink2, 1, fs);
            }
          });
          grid(x0, Mv, false);
          const ox2 = x0 + gw + gapG;
          grid(ox2, R.Mi, true);
          p.texPx('m3', 'M', x0 + gw / 2, y0 - (low ? 11 : 16), { size: 15, color: 'ink2' });
          p.texPx('mi3', 'M^{-1}', ox2 + gw / 2, y0 - (low ? 11 : 16), { size: 15, color: 'ink2' });
          const yb = y0 + chh * 4 + 6;
          if (!R.Mi) p.labelPx('不存在', ox2 + gw / 2, y0 + (yb - y0) / 2, { align: 'center', size: 14, color: c.ink, bg: true });
          p.px(g => { g.globalAlpha = 1; g.strokeStyle = Theme.a(c.ink2, 0.6); g.lineWidth = 1.2; const xm = x0 + gw + gapG / 2; g.beginPath(); g.moveTo(xm - 12, y0 + (yb - y0) / 2); g.lineTo(xm + 10, y0 + (yb - y0) / 2); g.stroke(); g.beginPath(); g.moveTo(xm + 12, y0 + (yb - y0) / 2); g.lineTo(xm + 5, y0 + (yb - y0) / 2 - 4); g.lineTo(xm + 5, y0 + (yb - y0) / 2 + 4); g.closePath(); g.fillStyle = Theme.a(c.ink2, 0.6); g.fill(); });
          p.texPx('S3', 'S=D-CA^{-1}B=' + LA.texMat(R.S.map(r => r.map(clean)), { maxDen: 12 }), p.W / 2, yb + (low ? 22 : 34), { size: low ? 12 : 15, color: 'violet' });
        },
      });
      const slD = W.slider({ label: '$d$', min: 0, max: 6, step: 0.5, value: dd, color: 'gold', onInput: v => { dd = v; upd3(); } });
      F3.controls.append(slD);
      F3.setCaption('左边是 $M$，四个块之间留了缝；右边按分块公式算出的 $M^{-1}$，和直接用高斯—若尔当求出的一样。');
      const ro3 = W.readouts(S3.fig);
      const r3a = W.readout('$\\det A$', { parent: ro3, color: 'blue' });
      const r3s = W.readout('$\\det S$', { parent: ro3, color: 'violet' });
      const r3m = W.readout('$\\det M$', { parent: ro3 });
      const r3c = W.readout('与直接求逆比较', { parent: ro3, color: 'gold' });
      function upd3() {
        sc3 = schur();
        r3a.set('1');
        r3s.set(LA.frac(clean(sc3.dS), 12));
        r3m.set(LA.frac(clean(LA.det(Mfull())), 12) + ' = 1 × ' + LA.frac(clean(sc3.dS), 12));
        const D = LA.inv(Mfull());
        r3c.set(sc3.Mi && D ? (sc3.Mi.every((r, i) => r.every((v, j) => Math.abs(v - D[i][j]) < 1e-7)) ? '一致 ✓' : '✗') : sc3.Mi || D ? '✗' : '都不存在');
        p3.request();
      }
      upd3();
    },
  };

  /* ================= 高观点：伪逆（两节；插在 overdet 之后） ================= */
  const SC_PINV = {
    id: 'pinv', kind: 'deep', title: '伪逆：不能求逆时最好的"逆"',
    render(body, ctx) {
      /* ---- 第一节：方程比未知数多（列满秩） ---- */
      const S1 = L.split(body);
      W.why(S1.text, { title: '倒不回去，也要倒', text: '方程比未知数多（上一幕：多颗卫星、测量有误差）时，没有精确解；方程比未知数少时，解有无穷多个。$A$ 不是方阵，$A^{-1}$ 根本无从谈起。可我们仍然想要一个矩阵 $A^+$，让 $\\cx{\\hat x}=A^+\\cb{\\vec b}$ 是"最好的"那个解。' });
      U.paras(S1.text, [
        '先看方程多的情形：$A\\in\\mathbb R^{m\\times n}$，$m>n$。"最好"指残差 $\\vec r=\\cb{\\vec b}-A\\vec x$ 最短，即 $|A\\vec x-\\vec b|^2$（各方程误差的平方和）最小——上一幕的最小二乘。',
      ]);
      W.keybox(S1.text, {
        title: '定理（正规方程与左逆）',
        tex: '|A\\cx{\\hat x}-\\cb{\\vec b}|\\text{ 最小}\\iff A^{\\mathsf T}(\\cb{\\vec b}-A\\cx{\\hat x})=\\vec 0\\iff A^{\\mathsf T}A\\,\\cx{\\hat x}=A^{\\mathsf T}\\cb{\\vec b}\\\\[4pt]\\operatorname{rank}A=n\\ \\Longrightarrow\\ A^+=(A^{\\mathsf T}A)^{-1}A^{\\mathsf T},\\qquad A^+A=I_n',
        note: '中间那组方程叫**正规方程**（也叫法方程）。列满秩时 $A^{\\mathsf T}A$ 可逆，最小二乘解唯一：$\\cx{\\hat x}=A^+\\cb{\\vec b}$。$A^+$ 是 $A$ 的一个**左逆**。',
      });
      U.paras(S1.text, ['**证明**　不用微积分，只用勾股定理：']);
      stepBeats(S1.text, [
        '设 $\\hat x$ 满足 $A^{\\mathsf T}(\\vec b-A\\hat x)=\\vec 0$，即残差 $\\vec b-A\\hat x$ 与 $A$ 的每一列都垂直。对任意 $\\vec x$，写 $A\\vec x-\\vec b=A(\\vec x-\\hat x)+(A\\hat x-\\vec b)$。',
        '两项垂直：$\\big(A(\\vec x-\\hat x)\\big)^{\\mathsf T}(A\\hat x-\\vec b)=(\\vec x-\\hat x)^{\\mathsf T}A^{\\mathsf T}(A\\hat x-\\vec b)=0$。由勾股定理 $$|A\\vec x-\\vec b|^2=|A(\\vec x-\\hat x)|^2+|A\\hat x-\\vec b|^2\\ge|A\\hat x-\\vec b|^2.$$所以 $\\hat x$ 最小；等号只在 $A(\\vec x-\\hat x)=\\vec 0$ 时成立。',
        '$A^{\\mathsf T}A$ 可逆：若 $A^{\\mathsf T}A\\vec x=\\vec 0$，则 $|A\\vec x|^2=\\vec x^{\\mathsf T}A^{\\mathsf T}A\\vec x=0$，$A\\vec x=\\vec 0$；列线性无关，$\\vec x=\\vec 0$。由可逆矩阵定理 (e)，$A^{\\mathsf T}A$ 可逆，正规方程恰有一解；而上一步说明它就是唯一的最小值点。',
      ]);
      W.qed(S1.text);
      U.paras(S1.text, ['**例题**　用直线 $y=c+mt$ 拟合三个点 $(0,1)$、$(1,2)$、$(2,4)$（右图的初始位置）：']);
      stepBeats(S1.text, [
        '三个方程 $c+m\\cdot t_i=y_i$：$$A=\\begin{bmatrix}1&0\\\\1&1\\\\1&2\\end{bmatrix},\\quad\\cx{\\vec x}=\\begin{bmatrix}c\\\\m\\end{bmatrix},\\quad\\cb{\\vec b}=\\begin{bmatrix}1\\\\2\\\\4\\end{bmatrix}.$$',
        '$A^{\\mathsf T}A=\\begin{bmatrix}3&3\\\\3&5\\end{bmatrix}$，行列式 6，$(A^{\\mathsf T}A)^{-1}=\\tfrac16\\begin{bmatrix}5&-3\\\\-3&3\\end{bmatrix}$。',
        '$A^+=(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}=\\tfrac16\\begin{bmatrix}5&2&-1\\\\-3&0&3\\end{bmatrix}$。验证左逆：$A^+A=I_2$。',
        '$\\cx{\\hat x}=A^+\\cb{\\vec b}=\\tfrac16\\begin{bmatrix}5\\\\9\\end{bmatrix}$：最佳直线 $y=\\tfrac56+\\tfrac32t$。残差 $\\vec r=(\\tfrac16,-\\tfrac13,\\tfrac16)$，$A^{\\mathsf T}\\vec r=(0,0)$——和两列都垂直。',
      ]);
      U.paras(S1.text, [
        '右图拖动数据点，直线实时重算；朱色竖线是残差。读数里的 $A^{\\mathsf T}\\vec r$ 永远是 $(0,0)$：残差之和为 0，$t_ir_i$ 之和也为 0。',
        '注意 $A^+A=I_n$，可 $AA^+\\ne I_m$：$AA^+$ 把 $\\vec b$ 送到最近的 $A\\hat x$，是一个投影——卷三《最近》的主角。',
      ]);

      const PRE3 = [[0, 1], [1, 2], [2, 4]], PRE5 = [[0, 1], [1, 2], [2, 4], [3, 3.5], [4, 5.5]];
      let pts = PRE3.map(q => q.slice()), fit = null;
      function calc() {
        const m = pts.length, A = pts.map(q => [1, q[0]]), b = pts.map(q => q[1]);
        const At = LA.T(A), AtA = LA.mul(At, A), d = det2(AtA);
        if (Math.abs(d) < 1e-9 * Math.max(1, AtA[1][1] * AtA[0][0])) { fit = { m, ok: false }; return; }
        const Ap = LA.mul(inv2(AtA), At), x = LA.mv(Ap, b), r = LA.sub(b, LA.mv(A, x));
        fit = { m, ok: true, Ap, x, r, ss: LA.dot(r, r), Atr: LA.mv(At, r) };
      }
      calc();
      const F1 = W.figure(S1.fig, { title: '最小二乘直线', legend: [['violet', '数据点 $\\vec b$'], ['blue', '$A\\hat x$'], ['accent', '残差']] });
      const p1 = new Plot(F1.body, {
        xmin: -0.7, xmax: 4.7, ymin: -0.9, ymax: 6.2, height: 300, grid: true, axes: true, xlabel: 't', ylabel: 'y', xstep: 1, ystep: 1,
        draw(p) {
          const c = C(), f = fit;
          if (f.ok) {
            const [c0, m0] = f.x;
            p.seg(-1, c0 - m0, 5, c0 + 5 * m0, { color: c.blue, width: 2.4 });
            pts.forEach(q => {
              const yh = c0 + m0 * q[0];
              p.seg(q[0], q[1], q[0], yh, { color: c.accent, width: 2 });
              p.dot(q[0], yh, { color: c.blue, r: 3.4, glow: false });
            });
            p.texPx('ln', 'y=' + LA.fmt(c0, 2) + (m0 < 0 ? '-' : '+') + LA.fmt(Math.abs(m0), 2) + '\\,t', p.W - 14, p.H - 40, { ax: 1, ay: 1, size: 15, color: 'blue', bg: true });
          } else p.labelPx('所有点的 t 都相同：A 的两列线性相关', p.W / 2, 22, { align: 'center', size: 12.5, color: c.ink, bg: true });
        },
      });
      pts.forEach((_, i) => p1.handle({
        get: () => pts[i], color: 'violet',
        set: (x, y) => { if (!pts[i]) return; pts[i] = [Math.round(U.clamp(x, -0.4, 4.4) * 20) / 20, Math.round(U.clamp(y, -0.6, 5.9) * 20) / 20]; upd1(); },
        hidden: () => i >= pts.length, onEnd: () => ctx.award('a7-pinv'),
      }));
      for (let i = 3; i < 5; i++) {
        const ii = i;
        p1.handle({
          get: () => pts[ii] || [0, 0], color: 'violet', hidden: () => ii >= pts.length,
          set: (x, y) => { if (!pts[ii]) return; pts[ii] = [Math.round(U.clamp(x, -0.4, 4.4) * 20) / 20, Math.round(U.clamp(y, -0.6, 5.9) * 20) / 20]; upd1(); },
          onEnd: () => ctx.award('a7-pinv'),
        });
      }
      const segN = W.seg([{ label: '3 个点', value: 3 }, { label: '5 个点', value: 5 }], { value: 3, onChange: v => { pts = (v === 3 ? PRE3 : PRE5).map(q => q.slice()); upd1(); } });
      const rst1 = W.btn('回到例题', () => { pts = PRE3.map(q => q.slice()); segN.value = 3; upd1(); }, { small: true, kind: 'quiet', icon: 'refresh' });
      F1.controls.append(segN, rst1);
      const ro1 = W.readouts(S1.fig);
      ro1.classList.add('inv-ro');
      const r1P = W.readout('$A^+$', { parent: ro1 });
      const r1X = W.readout('$\\hat x=(c,\\,m)$', { parent: ro1, color: 'gold' });
      const r1S = W.readout('残差平方和', { parent: ro1, color: 'accent' });
      const r1T = W.readout('$A^{\\mathsf T}\\vec r$', { parent: ro1 });
      function upd1() {
        calc();
        const f = fit;
        r1P.set(f.ok ? U.tex(LA.texMat(f.Ap.map(r => r.map(clean)), { dec: 2 })) : '—');
        r1X.set(f.ok ? '(' + LA.fmt(f.x[0], 2) + ', ' + LA.fmt(f.x[1], 2) + ')' : '不唯一');
        r1S.set(f.ok ? LA.fmt(f.ss, 3) : '—');
        r1T.set(f.ok ? '(' + LA.fmt(f.Atr[0], 6) + ', ' + LA.fmt(f.Atr[1], 6) + ')' : '—');
        F1.setCaption(f.ok ? '$A$ 是 ' + f.m + '×2 的，$A^+$ 是 2×' + f.m + ' 的。拖动任何一个紫点，$A^+$ 和直线一起变。'
          : '$A^{\\mathsf T}A$ 不可逆，这个公式失效——一般情形要用卷三的 SVD 来定义伪逆。');
        p1.request();
      }
      upd1();

      /* ---- 第二节：方程比未知数少（行满秩）与彭罗斯条件 ---- */
      const S2 = L.split(body);
      U.paras(S2.text, [
        '反过来，$m<n$：一个方程 $a_1x_1+a_2x_2=b$，两个未知数。解是平面上的一整条直线，该选哪一个？自然的选择是**最短的**那个——离原点最近的点，也就是从原点向直线作垂线的垂足。',
      ]);
      W.keybox(S2.text, {
        title: '定理（最短解与右逆）',
        tex: '\\operatorname{rank}A=m\\ \\Longrightarrow\\ A^+=A^{\\mathsf T}(AA^{\\mathsf T})^{-1},\\qquad AA^+=I_m',
        note: '$\\cx{\\vec x^+}=A^+\\cb{\\vec b}$ 是 $A\\vec x=\\vec b$ 的解，而且是所有解里唯一最短的。$A^+$ 是 $A$ 的一个**右逆**。方阵可逆时，左逆、右逆都等于 $A^{-1}$。',
      });
      U.paras(S2.text, [
        '**证明**　行线性无关时 $AA^{\\mathsf T}$ 可逆（同上一节，把 $A$ 换成 $A^{\\mathsf T}$）。$A\\vec x^+=AA^{\\mathsf T}(AA^{\\mathsf T})^{-1}\\vec b=\\vec b$，是解。任取一个解 $\\vec x$，则 $A(\\vec x-\\vec x^+)=\\vec 0$；而 $\\vec x^+=A^{\\mathsf T}\\vec w$（$\\vec w=(AA^{\\mathsf T})^{-1}\\vec b$），所以 $(\\vec x-\\vec x^+)^{\\mathsf T}\\vec x^+=\\big(A(\\vec x-\\vec x^+)\\big)^{\\mathsf T}\\vec w=0$。',
        '又是勾股定理：$|\\vec x|^2=|\\vec x^+|^2+|\\vec x-\\vec x^+|^2\\ge|\\vec x^+|^2$，等号只在 $\\vec x=\\vec x^+$ 时成立。',
      ]);
      W.qed(S2.text);
      U.paras(S2.text, [
        '**例题**　$2x_1+x_2=4$：$A=[\\,2\\ \\ 1\\,]$，$AA^{\\mathsf T}=5$，$A^+=\\tfrac15\\begin{bmatrix}2\\\\1\\end{bmatrix}$，$\\cx{\\vec x^+}=(\\tfrac85,\\tfrac45)$，长 $\\tfrac4{\\sqrt5}\\approx1.79$。另一个解 $(2,0)$ 长 2，$(0,4)$ 长 4，都更长。',
        '右图拖动{x|金点}在解的直线上滑动，它离原点永远不比垂足近；拖动左下角小罗盘里的墨色箭头 $\\vec a=(a_1,a_2)$，转动直线。',
      ]);
      W.keybox(S2.text, {
        title: '彭罗斯条件',
        tex: '(1)\\ AXA=A\\qquad(2)\\ XAX=X\\qquad(3)\\ (AX)^{\\mathsf T}=AX\\qquad(4)\\ (XA)^{\\mathsf T}=XA',
        note: '定理（彭罗斯，1955）：对任何 $A\\in\\mathbb R^{m\\times n}$，满足这四条的 $X$ 存在且唯一，记作 $A^+$——**穆尔—彭罗斯伪逆**。两个公式都满足它们：例如左逆 $A^+A=I$ 直接给出 (1)(2)(4)，而 $AA^+=A(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}$ 转置后不变。',
      });
      U.paras(S2.text, [
        '右图下方的四盏灯检验这四条。切到"另一个右逆" $X=\\vec e_1/a_1$（$|a_2|$ 更大时取 $\\vec e_2/a_2$）：它也满足 $AX=1$，给出的解是直线与坐标轴的交点——更长；它满足前三条，却不满足第 (4) 条。**四条一起，才把"最好的逆"唯一地钉住。**',
        '列、行都不满秩时，$A^{\\mathsf T}A$ 与 $AA^{\\mathsf T}$ 都不可逆，上面两个公式都失效；伪逆要用奇异值分解来写：$A^+=V\\Sigma^+U^{\\mathsf T}$，它同时做到"误差最小"和"解最短"。那是卷三第六章的"伪逆：倒着走三步"。',
      ]);
      W.callout(S2.text, { kind: 'note', title: '两次发现', text: '1920 年，美国数学家穆尔（E. H. Moore）在美国数学会的会议上提出了"一般矩阵的倒数"；这项工作长期少有人知。1955 年，彭罗斯（Roger Penrose，2020 年诺贝尔物理学奖得主）独立地重新发现它，用上面四个等式把它刻画清楚。' });

      const AC = [-3.0, -1.0];
      let th = Math.atan2(1, 2), am = Math.hypot(2, 1), bb = 4, sv = 1.2, mode = 'pinv', toldP = false;
      const aV = () => [am * Math.cos(th), am * Math.sin(th)];
      function sol() {
        const a = aV(), n2 = a[0] * a[0] + a[1] * a[1];
        const xp = [a[0] * bb / n2, a[1] * bb / n2];
        const kk = Math.abs(a[0]) >= Math.abs(a[1]) ? 0 : 1;
        const Xo = kk === 0 ? [1 / a[0], 0] : [0, 1 / a[1]];
        const X = mode === 'pinv' ? [a[0] / n2, a[1] / n2] : Xo;
        const xs = [X[0] * bb, X[1] * bb];
        const dir = [-a[1] / Math.sqrt(n2), a[0] / Math.sqrt(n2)];
        const you = [xp[0] + sv * dir[0], xp[1] + sv * dir[1]];
        return { a, n2, xp, X, xs, dir, you, kk };
      }
      const F2 = W.figure(S2.fig, { title: '一个方程，两个未知数', legend: [['blue', '解的直线'], ['gold', '$\\vec x^+$ 与你选的解'], ['ink2', '$\\vec a$']] });
      const p2 = new Plot(F2.body, {
        xmin: -4.4, xmax: 3.6, ymin: -2.6, ymax: 3.4, equal: true, height: 290, grid: true, axes: true, xlabel: 'x₁', ylabel: 'x₂', xstep: 1, ystep: 1,
        draw(p) {
          const c = C(), S = sol(), R = Math.hypot(S.xp[0], S.xp[1]);
          p.circle(0, 0, R, { color: Theme.a('gold', 0.55), width: 1.2, dash: [5, 5], glow: false, fill: Theme.a('gold', 0.05) });
          p.seg(S.xp[0] - S.dir[0] * 12, S.xp[1] - S.dir[1] * 12, S.xp[0] + S.dir[0] * 12, S.xp[1] + S.dir[1] * 12, { color: c.blue, width: 2.4 });
          p.seg(0, 0, S.xp[0], S.xp[1], { color: Theme.a('gold', 0.7), width: 1.4, dash: [4, 4], glow: false });
          // 直角记号
          const u = R > 1e-6 ? [S.xp[0] / R, S.xp[1] / R] : [1, 0], q = 0.16;
          p.path([[S.xp[0] - u[0] * q, S.xp[1] - u[1] * q], [S.xp[0] - u[0] * q + S.dir[0] * q, S.xp[1] - u[1] * q + S.dir[1] * q], [S.xp[0] + S.dir[0] * q, S.xp[1] + S.dir[1] * q]], { color: c.ink2, width: 1, glow: false });
          // 系数向量 a 画在左下角的小罗盘里（它与 x⁺ 共线，画在原点会和 x⁺ 叠在一起）
          p.circle(AC[0], AC[1], 0.45 * 2.6, { color: Theme.a(c.ink2, 0.25), width: 1, dash: [3, 4], glow: false });
          p.dot(AC[0], AC[1], { color: c.ink2, r: 2.5, glow: false });
          p.vec(AC[0], AC[1], 0.45 * S.a[0], 0.45 * S.a[1], { color: c.ink2, width: 2.2 });
          p.label('系数 a（缩小）', AC[0], AC[1] - 0.45 * 2.6, { dy: 12, align: 'center', size: 10.5, color: c.muted });
          p.seg(0, 0, S.you[0], S.you[1], { color: Theme.a('gold', 0.45), width: 1.2, glow: false });
          if (mode !== 'pinv') {
            p.dot(S.xs[0], S.xs[1], { color: c.ink, r: 5 });
            p.label('X b', S.xs[0], S.xs[1], { dx: 9, dy: 13, size: 12, math: true, color: c.ink, bg: true });
          }
          p.dot(S.xp[0], S.xp[1], { color: c.gold, r: 6, halo: true });
          p.label('x⁺', S.xp[0], S.xp[1], { dx: -10, dy: -14, align: 'right', size: 14, math: true, color: c.gold, bg: true });
          p.texPx('eq', '\\ci{' + LA.fmt(S.a[0], 2) + '}\\,x_1' + (S.a[1] < 0 ? '-' : '+') + '\\cj{' + LA.fmt(Math.abs(S.a[1]), 2) + '}\\,x_2=\\cb{' + LA.fmt(bb, 2) + '}', p.W - 12, 14, { ax: 1, ay: 0, size: 14, bg: true });
        },
      });
      p2.handle({
        get: () => { const a = sol().a; return [AC[0] + 0.45 * a[0], AC[1] + 0.45 * a[1]]; }, color: 'ink2', label: 'a',
        set: (x, y) => { const dx = (x - AC[0]) / 0.45, dy = (y - AC[1]) / 0.45, r = Math.hypot(dx, dy); if (r < 0.3) return; th = Math.atan2(dy, dx); am = U.clamp(r, 0.5, 2.6); upd2(); },
      });
      p2.handle({
        get: () => sol().you, color: 'gold',
        set: (x, y) => { const S = sol(); sv = U.clamp((x - S.xp[0]) * S.dir[0] + (y - S.xp[1]) * S.dir[1], -6, 6); if (Math.abs(sv) < 0.12) sv = 0; upd2(); },
      });
      const slB = W.slider({ label: '$b$', min: -4, max: 6, step: 0.1, value: bb, color: 'violet', onInput: v => { bb = v; upd2(); } });
      const segP = W.seg([{ label: '$A^+=A^{\\mathsf T}(AA^{\\mathsf T})^{-1}$', value: 'pinv' }, { label: '另一个右逆', value: 'other' }], { value: mode, onChange: v => { mode = v; if (v === 'other') ctx.award('a7-pinv'); upd2(); } });
      F2.controls.append(slB, segP);
      const pl = lampBoard([['p1', '(1) $AXA=A$'], ['p2', '(2) $XAX=X$'], ['p3', '(3) $AX$ 对称'], ['p4', '(4) $XA$ 对称']], 'two');
      F2.body.appendChild(pl.el);
      const ro2 = W.readouts(S2.fig);
      const r2x = W.readout('$\\vec x^+$', { parent: ro2, color: 'gold' });
      const r2n = W.readout('$|\\vec x^+|$', { parent: ro2, color: 'gold' });
      const r2y = W.readout('你选的解的长度', { parent: ro2 });
      const r2o = W.readout('$X$ 给出的解', { parent: ro2 });
      function upd2() {
        const S = sol();
        const Am1 = [S.a], Xm = [[S.X[0]], [S.X[1]]];
        const AX = LA.mul(Am1, Xm), XA = LA.mul(Xm, Am1);
        const near = (P, Q) => P.every((r, i) => r.every((v, j) => Math.abs(v - Q[i][j]) < 1e-9 * Math.max(1, Math.abs(Q[i][j]))));
        const c1 = near(LA.mul(AX, Am1), Am1), c2 = near(LA.mul(XA, Xm), Xm), c3 = true, c4 = near(XA, LA.T(XA));
        pl.set('p1', c1, c1 ? '成立' : '不成立');
        pl.set('p2', c2, c2 ? '成立' : '不成立');
        pl.set('p3', c3, '$AX=' + LA.fmt(AX[0][0], 3) + '$');
        pl.set('p4', c4, c4 ? '成立' : '不成立');
        const L0 = Math.hypot(S.xp[0], S.xp[1]);
        r2x.set('(' + LA.fmt(S.xp[0], 2) + ', ' + LA.fmt(S.xp[1], 2) + ')');
        r2n.set(LA.fmt(L0, 3));
        r2y.set(LA.fmt(Math.hypot(S.you[0], S.you[1]), 3) + (Math.abs(sv) < 1e-9 ? '（就是 ' + U.tex('\\vec x^+') + '）' : ' ≥ ' + LA.fmt(L0, 3)));
        r2o.set('(' + LA.fmt(S.xs[0], 2) + ', ' + LA.fmt(S.xs[1], 2) + ')，长 ' + LA.fmt(Math.hypot(S.xs[0], S.xs[1]), 2));
        F2.setCaption(mode === 'pinv' ? '虚线圆以原点为心、恰好碰到解的直线：切点就是 $\\vec x^+$。圆里没有别的解。'
          : '墨色点是 $X\\vec b$：它在直线上（是解），却在圆外。$XA$ 不对称，第 (4) 条不成立。');
        if (!toldP && mode === 'other') {
          toldP = true;
          more(ctx, S2.text, W.callout(null, { kind: 'good', title: '为什么要四条', text: '右逆有无穷多个，每一个都满足 (1)(2)(3)。只有 $A^{\\mathsf T}(AA^{\\mathsf T})^{-1}$ 还满足 (4)，它给出的也恰是最短的解。' }));
        }
        p2.request();
      }
      upd2();
    },
  };

  /* =========================================================
     增补（SPEC-v2-plus）：列空间与零空间（插在 rank 之后、solvable 之前）
     ========================================================= */
  /** 行最简形：返回 { R, piv }（piv 是主元所在的列）；|x| ≤ tol·max 当作 0 */
  function rrefR(M0, tolRel = 1e-9) {
    const A = M0.map(r => r.slice()), m = A.length, n = A[0].length, piv = [];
    const tol = tolRel * Math.max(1e-300, ...A.flat().map(Math.abs));
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r;
      for (let i = r + 1; i < m; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
      if (Math.abs(A[p][c]) <= tol) { for (let i = r; i < m; i++) A[i][c] = 0; continue; }
      [A[r], A[p]] = [A[p], A[r]];
      const pv = A[r][c];
      for (let j = 0; j < n; j++) A[r][j] /= pv;
      for (let i = 0; i < m; i++) if (i !== r && A[i][c]) { const f = A[i][c]; for (let j = 0; j < n; j++) A[i][j] -= f * A[r][j]; }
      piv.push(c); r++;
    }
    return { R: A, piv };
  }
  /** 零空间的一组基（每个自由变量取 1、其余自由变量取 0） */
  function nullBasis(A) {
    const n = A[0].length, { R, piv } = rrefR(A), out = [];
    for (let f = 0; f < n; f++) {
      if (piv.includes(f)) continue;
      const x = new Array(n).fill(0); x[f] = 1;
      piv.forEach((pc, i) => { x[pc] = -R[i][f]; });
      out.push(x);
    }
    return out;
  }
  /** A x = b 的一个特解（自由变量取 0）；无解返回 null */
  function particular(A, b) {
    const n = A[0].length, { R, piv } = rrefR(A.map((r, i) => [...r, b[i]]));
    if (piv.includes(n)) return null;
    const x = new Array(n).fill(0);
    piv.forEach((pc, i) => { x[pc] = R[i][n]; });
    return x;
  }
  /** 格拉姆—施密特：一组向量 → 正交单位向量（丢掉相关的） */
  function orthoN(vs) {
    const out = [];
    vs.forEach(v => {
      let w = v.slice();
      out.forEach(e => { w = LA.sub(w, LA.scale(e, LA.dot(e, w))); });
      const L0 = LA.norm(w);
      if (L0 > 1e-9 * Math.max(1, LA.norm(v))) out.push(LA.scale(w, 1 / L0));
    });
    return out;
  }
  const add3c = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sc3c = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  /** 平面 c0 + a·e1 + b·e2 上投影到像素 (X, Y) 的点（仿射映射，解 2×2）；侧对屏幕时返回 null */
  function pickPl(cam, c0, e1, e2, X, Y) {
    const o = cam.P(...c0), a = cam.P(...add3c(c0, e1)), b = cam.P(...add3c(c0, e2));
    const J = [[a[0] - o[0], b[0] - o[0]], [a[1] - o[1], b[1] - o[1]]];
    const d = J[0][0] * J[1][1] - J[0][1] * J[1][0], s = J[0][0] ** 2 + J[0][1] ** 2 + J[1][0] ** 2 + J[1][1] ** 2;
    if (Math.abs(d) < 0.06 * s) return null;
    const rx = X - o[0], ry = Y - o[1];
    return [(J[1][1] * rx - J[0][1] * ry) / d, (-J[1][0] * rx + J[0][0] * ry) / d];
  }
  /** 三维里的平面片（c0 ± R·e1 ± R·e2）与长直线 */
  function sheet3(p, cam, c0, e1, e2, R, col, fa = 0.13) {
    const P = (a, b) => add3c(c0, add3c(sc3c(e1, a), sc3c(e2, b)));
    LA.poly3(p, cam, [P(-R, -R), P(R, -R), P(R, R), P(-R, R)], { fill: col, fillAlpha: fa, color: col, width: 1, alpha: 0.6, glow: false });
    for (let k = 1; k < 4; k++) {
      const t = -R + R * k / 2;
      LA.line3(p, cam, [P(t, -R), P(t, R)], { color: col, width: 1, alpha: 0.2, glow: false });
      LA.line3(p, cam, [P(-R, t), P(R, t)], { color: col, width: 1, alpha: 0.2, glow: false });
    }
  }
  /** 淡淡的三条坐标轴（不用语义色） */
  function axesM(p, cam, len, labs) {
    const c = C();
    [[len, 0, 0], [0, len, 0], [0, 0, len]].forEach((e, i) => {
      LA.line3(p, cam, [[0, 0, 0], e], { color: c.axis, width: 1, alpha: 0.85, glow: false });
      const q = cam.P(e[0] * 1.1, e[1] * 1.1, e[2] * 1.1);
      p.labelPx(labs[i], q[0], q[1], { size: 12, color: c.muted, align: 'center' });
    });
  }
  const lineL = (p, cam, c0, d, col, w = 2.8, o = {}) => LA.line3(p, cam, [add3c(c0, sc3c(d, -3.4)), add3c(c0, sc3c(d, 3.4))], Object.assign({ color: col, width: w }, o));
  const CN_EX = [[1, 2, 0, 3], [2, 4, 1, 8], [1, 2, 1, 5]];
  const CN_PRE = {
    r2: { label: '秩 2', A: [[1, 0, 1], [0, 1, 1], [1, 1, 2]], b: [0.6, 0.6, 1.2] },
    r1: { label: '秩 1', A: [[1, -1, 2], [2, -2, 4], [1, -1, 2]], b: [0.5, 1, 0.5] },
    r3: { label: '秩 3', A: [[2, 1, 0], [0, 1, 1], [1, 0, 1]], b: [1, 0.8, 0.9] },
  };

  const SC_COLNULL = {
    id: 'colnull', kind: 'lesson', title: '列空间与零空间',
    render(body, ctx) {
      /* ---- 第一节：定义、定理与两个空间的图 ---- */
      const S1 = L.split(body);
      W.why(S1.text, { text: '"有没有解""有几个解"，其实是在问两个**子空间**（第二章）：右边 $\\vec b$ 在不在一个子空间里？另一个子空间有多大？把它们叫出名字，上一幕的"输出铺满的部分"和"被压成 0 的方向"就成了可以计算的对象。' });
      U.paras(S1.text, ['$m\\times n$ 的矩阵 $A$ 把 $\\mathbb R^n$ 里的 $\\cx{\\vec x}$ 送到 $\\mathbb R^m$ 里的 $A\\cx{\\vec x}$。和它相伴的有两个集合：所有能得到的输出，与所有被送到零的输入。']);
      W.keybox(S1.text, {
        title: '定义 · 列空间与零空间',
        tex: '\\begin{aligned}\\cb{C(A)}&=\\{A\\cx{\\vec x}:\\ \\cx{\\vec x}\\in\\mathbb R^n\\}\\subseteq\\mathbb R^m\\\\ \\ct{N(A)}&=\\{\\cx{\\vec x}\\in\\mathbb R^n:\\ A\\cx{\\vec x}=\\vec 0\\}\\subseteq\\mathbb R^n\\end{aligned}',
        note: '$A\\vec x=x_1\\vec a_1+\\cdots+x_n\\vec a_n$ 是各列的组合（第三章），所以 $C(A)=\\operatorname{span}\\{\\vec a_1,\\dots,\\vec a_n\\}$，叫**列空间**；由第二章的定理，它是 $\\mathbb R^m$ 的子空间。$N(A)$ 叫**零空间**（也叫核）。',
      });
      U.paras(S1.text, ['零空间也是子空间。证明只用到矩阵乘法的两条运算律 $A(\\vec x+\\vec y)=A\\vec x+A\\vec y$、$A(c\\vec x)=c\\,A\\vec x$（第四章）：']);
      W.steps(S1.text, [
        '$A\\vec 0=\\vec 0$，所以 $\\vec 0\\in N(A)$，非空。',
        '若 $\\vec x,\\vec y\\in N(A)$：$A(\\vec x+\\vec y)=A\\vec x+A\\vec y=\\vec 0+\\vec 0=\\vec 0$，所以 $\\vec x+\\vec y\\in N(A)$。',
        '若 $\\vec x\\in N(A)$：$A(c\\vec x)=c\\,(A\\vec x)=c\\,\\vec 0=\\vec 0$，所以 $c\\vec x\\in N(A)$。',
      ]);
      W.keybox(S1.text, {
        title: '定理 · 解的结构',
        tex: '\\begin{aligned}&A\\cx{\\vec x}=\\cb{\\vec b}\\ \\text{有解}\\iff\\cb{\\vec b}\\in\\cb{C(A)}\\\\ &A\\cx{\\vec x_p}=\\cb{\\vec b}\\ \\Longrightarrow\\ \\text{全部解}=\\cx{\\vec x_p}+\\ct{N(A)}\\end{aligned}',
        note: '$\\vec x_p+N(A)$ 指 $\\{\\vec x_p+\\vec n:\\ \\vec n\\in N(A)\\}$：把零空间整体平移到 $\\vec x_p$。所以解要么没有，要么恰好一个（$N(A)=\\{\\vec 0\\}$ 时），要么无穷多个。第六章 RREF 的"特解 + 自由变量 × 向量"，正是这个形状。',
      });
      W.steps(S1.text, [
        '第一句就是 $C(A)$ 的定义：$\\vec b$ 等于某个 $A\\vec x$，恰好是说方程有解。',
        '设 $\\vec n\\in N(A)$：$A(\\vec x_p+\\vec n)=A\\vec x_p+A\\vec n=\\vec b+\\vec 0=\\vec b$——$\\vec x_p+\\vec n$ 是解。',
        '反过来，若 $A\\vec x=\\vec b$，则 $A(\\vec x-\\vec x_p)=\\vec b-\\vec b=\\vec 0$，即 $\\vec x-\\vec x_p\\in N(A)$，$\\vec x$ 落在 $\\vec x_p+N(A)$ 里。',
      ]);
      W.keybox(S1.text, {
        title: '两个维数（秩—零化度）',
        tex: '\\dim\\cb{C(A)}=\\operatorname{rank}A,\\qquad \\dim\\ct{N(A)}=n-\\operatorname{rank}A',
        note: '直观理由：化成 RREF 后，每一列要么是主元列，要么是自由变量的列。主元列给 $C(A)$ 添一个新方向；每个自由变量给 $N(A)$ 添一个基向量（见下一节的例题）。两者加起来是列数 $n$——上一幕"铺开的维数 + 压掉的维数 = 3"是 $n=3$ 的情形。完整的证明在附卷第三章。',
      });
      U.paras(S1.text, [
        '右图左边是输入空间 $\\mathbb R^3$，{t|朱色}是零空间：被 $A$ 压成 $\\vec 0$ 的直线或平面。右边是输出空间，{b|紫色}是列空间。拖动右边的 $\\vec b$（它在一个平面上滑动），滑块把它抬离列空间。',
        '$\\vec b$ 在列空间里时，左边出现{x|金色}的解集：一条**平行于零空间**的直线（秩 1 时是一张平面），金点 $\\vec x_p$ 是其中离原点最近的解。把 $\\vec b$ 抬出去，解集就消失了。换"秩 1""秩 3"再看：秩 3 时零空间只剩原点，解集缩成一个点。',
      ]);

      let key = 'r2', A = null, CB = null, NB = null, E = null, ab = [0, 0], h = 0, camL = null, camR = null;
      const seen = new Set();
      let told = false;
      function load(k) {
        key = k; A = CN_PRE[k].A;
        const cols = [0, 1, 2].map(j => A.map(r => r[j]));
        CB = orthoN(cols); NB = orthoN(nullBasis(A));
        if (CB.length === 3) E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
        else if (CB.length === 2) E = [CB[0], CB[1], LA.cross(CB[0], CB[1])];
        else { const e2 = orthoN([CB[0], [0, 0, 1], [1, 0, 0]])[1]; E = [CB[0], e2, LA.cross(CB[0], e2)]; }
        const b0 = CN_PRE[k].b;
        ab = [LA.dot(b0, E[0]), LA.dot(b0, E[1])]; h = 0;
      }
      const bNow = () => add3c(add3c(sc3c(E[0], ab[0]), sc3c(E[1], ab[1])), sc3c(E[2], h));
      /** 当前的解：{ kind: 'none' | 'one' | 'many', xp（离原点最近的特解）} */
      function solveNow() {
        const b = bNow(), x0 = particular(A, b);
        if (!x0) return { kind: 'none', b };
        let xp = x0.slice();
        NB.forEach(nv => { xp = LA.sub(xp, LA.scale(nv, LA.dot(nv, xp))); });
        return { kind: NB.length ? 'many' : 'one', xp, b };
      }
      load(key);
      const view = { yaw: -0.62, pitch: 0.4 };
      const F = W.figure(S1.fig, { title: '输入里的 $N(A)$，输出里的 $C(A)$', legend: [['accent', '零空间'], ['violet', '列空间 · $\\vec b$'], ['gold', '解集']] });
      const p = new Plot(F.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false,
        draw(p) {
          const c = C(), half = p.W / 2, sc = Math.min(half, p.H) / (2.3 * 2.15);
          camL = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: half * 0.5, cy: p.H * 0.55 });
          camR = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: half * 1.5, cy: p.H * 0.55 });
          const S = solveNow();
          const clip = (x0, w, fn) => { const g = p.ctx; g.save(); g.beginPath(); g.rect(x0, 0, w, p.H); g.clip(); try { fn(); } finally { g.restore(); } };
          /* 左：输入空间 */
          clip(0, half - 2, () => {
            const cm = camL;
            axesM(p, cm, 1.9, ['x₁', 'x₂', 'x₃']);
            if (NB.length === 1) lineL(p, cm, [0, 0, 0], NB[0], c.accent);
            else if (NB.length === 2) sheet3(p, cm, [0, 0, 0], NB[0], NB[1], 1.8, c.accent, 0.14);
            else LA.dot3(p, cm, 0, 0, 0, { color: c.accent, r: 4.5 });
            if (S.kind !== 'none') {
              if (NB.length === 1) lineL(p, cm, S.xp, NB[0], c.gold, 2.6);
              else if (NB.length === 2) sheet3(p, cm, S.xp, NB[0], NB[1], 1.8, c.gold, 0.1);
              LA.line3(p, cm, [[0, 0, 0], S.xp], { color: c.gold, width: 1.1, dash: [4, 4], alpha: 0.7, glow: false });
              LA.dot3(p, cm, S.xp[0], S.xp[1], S.xp[2], { color: c.gold, r: 5.5 });
              const q = cm.P(...S.xp);
              p.labelPx(S.kind === 'one' ? 'x = A⁻¹b' : 'xₚ', q[0] + 9, q[1] - 11, { size: 13, color: c.gold, bg: true, italic: true });
            } else p.labelPx('无解：没有 x 被送到 b', half / 2, p.H - 34, { align: 'center', size: 12.5, color: c.ink, bg: true });
            p.labelPx('输入 ℝ³', 12, 16, { size: 12, color: c.muted });
          });
          /* 右：输出空间 */
          clip(half + 2, half - 2, () => {
            const cm = camR;
            axesM(p, cm, 1.9, ['b₁', 'b₂', 'b₃']);
            if (CB.length === 2) sheet3(p, cm, [0, 0, 0], CB[0], CB[1], 1.9, c.violet, 0.12);
            else if (CB.length === 1) lineL(p, cm, [0, 0, 0], CB[0], c.violet);
            const cols = [0, 1, 2].map(j => A.map(r => r[j]));
            cols.forEach((a, j) => {
              const s = LA.norm(a) > 2.2 ? 2.2 / LA.norm(a) : 1, q = sc3c(a, s);
              LA.arrow3(p, cm, [0, 0, 0], q, { color: c.violet, width: 1.6, alpha: 0.55 });
              const P = cm.P(...q);
              p.labelPx('a' + SUBN[j] + (s < 1 ? '（缩短）' : ''), P[0] + 6, P[1] + 12, { size: 11, color: c.violet, alpha: 0.75 });
            });
            const b = S.b;
            if (S.kind === 'none') {
              const pr = CB.reduce((acc, e) => add3c(acc, sc3c(e, LA.dot(e, b))), [0, 0, 0]);
              LA.line3(p, cm, [b, pr], { color: c.ink2, width: 1.4, dash: [4, 4], glow: false });
            }
            LA.arrow3(p, cm, [0, 0, 0], b, { color: c.violet, width: 2.6 });
            p.labelPx(CB.length === 3 ? '输出 ℝ³ = C(A)' : '输出 ℝ³', half + 14, 16, { size: 12, color: c.muted });
          });
          p.px(g => { g.strokeStyle = Theme.a(c.ink2, 0.3); g.lineWidth = 1; g.beginPath(); g.moveTo(half, 30); g.lineTo(half, p.H - 30); g.stroke(); });
          p.labelPx('A →', half, 18, { align: 'center', size: 13, color: c.ink2, bg: true, italic: true });
          if (p.W >= 520) p.texPx('cnA', 'A=' + LA.texMat(A, { color: ['\\cb', '\\cb', '\\cb'] }), p.W - 10, p.H - 10, { ax: 1, ay: 1, size: 13, bg: true });
        },
      });
      p.handle({
        color: 'violet', r: 7,
        get: () => (camR ? [p.ix(camR.P(...bNow())[0]), p.iy(camR.P(...bNow())[1])] : [0, 0]),
        set: (x, y) => {
          if (!camR) return;
          const q = pickPl(camR, sc3c(E[2], h), E[0], E[1], p.X(x), p.Y(y));
          if (!q) return;
          ab = [U.clamp(q[0], -2, 2), U.clamp(q[1], -2, 2)];
          if (CB.length === 1 && Math.abs(ab[1]) < 0.15) ab[1] = 0;
          upd();
        },
      });
      LA.orbit(p, view);
      const seg = W.seg(Object.keys(CN_PRE).map(k => ({ label: CN_PRE[k].label, value: k })), { value: key, onChange: v => { load(v); sh.value = 0; upd(); } });
      const sh = W.slider({ label: '$\\vec b$ 离开列空间', min: -1.5, max: 1.5, step: 0.05, value: 0, color: 'violet', onInput: v => { h = Math.abs(v) < 0.06 ? 0 : v; upd(); } });
      F.controls.append(seg, sh);
      const ro = W.readouts(S1.fig);
      const rR = W.readout('$\\operatorname{rank}A=\\dim C(A)$', { parent: ro, color: 'violet' });
      const rN = W.readout('$\\dim N(A)$', { parent: ro, color: 'accent' });
      const rB = W.readout('$\\vec b\\in C(A)$？', { parent: ro });
      const rS = W.readout('解', { parent: ro, color: 'gold' });
      function upd() {
        const S = solveNow(), r = CB.length;
        sh.setLabel(r === 3 ? '$\\vec b$ 的第三个方向' : '$\\vec b$ 离开列空间');
        rR.set(String(r)); rN.set(String(3 - r) + '（3 − ' + r + '）');
        rB.set(S.kind === 'none' ? '不在' : '在');
        rS.set(S.kind === 'none' ? '无解' : S.kind === 'one' ? '唯一解' : '无穷多（' + (NB.length === 1 ? '一条直线' : '一张平面') + '）');
        F.setCaption(S.kind === 'none' ? '$\\vec b$ 离开了紫色的列空间（墨色虚线是离开的距离）：无解。'
          : S.kind === 'one' ? '秩 3：列空间是整个 $\\mathbb R^3$，零空间只有原点——每个 $\\vec b$ 恰有一个解。'
            : '金色解集 = $\\vec x_p$ + 朱色零空间：两者平行。拖动画面空白处可以旋转。');
        seen.add(S.kind);
        if (seen.has('none') && seen.has('many')) ctx.award('a7-cn');
        if (!told && seen.has('none') && seen.has('many')) {
          told = true;
          more(ctx, S1.text, W.callout(null, { kind: 'good', title: '两个子空间，两个问题', text: '**有没有解**，看 $\\vec b$ 在不在输出空间的子空间 $C(A)$ 里；**有几个解**，看输入空间的子空间 $N(A)$ 有多大——只有原点就唯一，否则无穷多。' }));
        }
        p.request();
      }
      upd();

      /* ---- 第二节：用 RREF 求零空间的基 ---- */
      const S2 = L.split(body);
      L.h(S2.text, '用 RREF 求零空间的基');
      W.keybox(S2.text, {
        title: '算法 · N(A) 与 C(A) 的基',
        tex: 'A\\ \\xrightarrow{\\ \\text{行变换}\\ }\\ R=\\operatorname{RREF}(A),\\qquad N(A)=N(R)',
        note: '行变换不改变 $A\\vec x=\\vec 0$ 的解（第六章）。在 $R$ 里，令一个**自由变量**为 1、其余自由变量为 0，解出主元变量，得到一个向量；对每个自由变量各做一次，就得到 $N(A)$ 的一组基，共 $n-\\operatorname{rank}A$ 个。**原矩阵** $A$ 的主元列是 $C(A)$ 的一组基。',
      });
      U.paras(S2.text, ['**例题**　$A=' + LA.texMat(CN_EX) + '$。求 $N(A)$ 与 $C(A)$ 的基，再解 $A\\cx{\\vec x}=\\cb{(1,3,2)}$ 和 $A\\cx{\\vec x}=\\cb{(1,0,0)}$。']);
      const R_EX = [[1, 2, 0, 3], [0, 0, 1, 2], [0, 0, 0, 0]];
      stepBeats(S2.text, [
        '消元：$R_2\\to R_2-2R_1$，$R_3\\to R_3-R_1$，再 $R_3\\to R_3-R_2$：$$A\\ \\to\\ ' + LA.texMat(R_EX) + '=R$$主元在第 1、3 列，$\\operatorname{rank}A=2$；自由变量是 $x_2$、$x_4$。',
        '读出方程：$x_1+2x_2+3x_4=0$，$x_3+2x_4=0$，即 $x_1=-2x_2-3x_4$，$x_3=-2x_4$。',
        '$x_2=1,\\ x_4=0$：$\\ct{\\vec n_1}=(-2,1,0,0)$；$x_2=0,\\ x_4=1$：$\\ct{\\vec n_2}=(-3,0,-2,1)$。所以 $N(A)=\\operatorname{span}\\{\\vec n_1,\\vec n_2\\}$，$\\dim N(A)=4-2=2$。验算 $A\\vec n_2$ 的第二个分量：$2\\cdot(-3)+4\\cdot0+1\\cdot(-2)+8\\cdot1=0$ ✓。',
        '$C(A)$：$A$ 的主元列 $(1,2,1)$、$(0,1,1)$ 是一组基，$\\dim C(A)=2=\\operatorname{rank}A$——$\\mathbb R^3$ 里的一张平面。另两列能由它们凑出：第 2 列 $=2\\times$第 1 列，第 4 列 $=3\\times$第 1 列 $+\\,2\\times$第 3 列，系数正是 $R$ 的第 2、4 列。',
        '$\\vec b=(1,3,2)$：对 $[A\\mid\\vec b]$ 做同样的行变换，得 $$' + LA.texMat([[1, 2, 0, 3, 1], [0, 0, 1, 2, 1], [0, 0, 0, 0, 0]], { aug: 4 }) + '$$没有"$0=$ 非零"的行，有解。自由变量取 0：$\\cx{\\vec x_p}=(1,0,1,0)$。全部解 $\\cx{\\vec x}=\\vec x_p+s\\,\\vec n_1+t\\,\\vec n_2$：$\\mathbb R^4$ 里一张挪开了原点的"平面"。',
        '$\\vec b=(1,0,0)$：同样的行变换后最后一行是 $[\\,0\\ 0\\ 0\\ 0\\mid 1\\,]$，即 $0=1$——无解，$(1,0,0)\\notin C(A)$。一般的 $\\vec b$，最后一行的右边是 $b_3-b_1-(b_2-2b_1)=b_1-b_2+b_3$：$$\\vec b\\in C(A)\\iff b_1-b_2+b_3=0.$$这就是列空间那张平面的方程。',
      ]);
      U.paras(S2.text, ['右图用两个滑块取自由变量 $s=x_2$、$t=x_4$，柱子是 $\\cx{\\vec x}$ 的四个分量和 $A\\cx{\\vec x}$ 的三个分量。不管 $s$、$t$ 取几，$A\\vec x$ 都纹丝不动：右边为 0 时停在 $\\vec 0$，右边是 $(1,3,2)$ 时停在 $(1,3,2)$。']);

      const N1 = [-2, 1, 0, 0], N2 = [-3, 0, -2, 1], XP = [1, 0, 1, 0];
      let s = 1, t = 0, withB = false;
      const xNow = () => [0, 1, 2, 3].map(i => (withB ? XP[i] : 0) + s * N1[i] + t * N2[i]);
      const F2 = W.figure(S2.fig, { title: '自由变量随便取，$A\\vec x$ 不变', legend: [['green', '$x_1$'], ['accent', '$x_2$'], ['blue', '$x_3$'], ['ink', '$x_4$'], ['violet', '$A\\vec x$']] });
      const p2 = new Plot(F2.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
        draw(p) {
          const c = C(), x = xNow(), y = LA.mv(CN_EX, x);
          const base = p.H * 0.52, u = Math.min(22, (p.H * 0.4) / 8.5);
          const cols = [c.green, c.accent, c.blue, c.ink2];
          const gw = p.W / 8, bw = Math.min(34, gw * 0.62);
          p.px(g => { g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(10, base + 0.5); g.lineTo(p.W - 10, base + 0.5); g.stroke(); });
          const bar = (cx, v, col, name) => {
            const hh = U.clamp(v, -8, 8) * u;
            p.px(g => { g.globalAlpha = 0.78 * p.ga; g.fillStyle = col; g.fillRect(cx - bw / 2, hh >= 0 ? base - hh : base, bw, Math.max(1.5, Math.abs(hh))); });
            p.labelPx(LA.fmt(v, 1), cx, hh >= 0 ? base - hh - 10 : base - hh + 11, { align: 'center', size: 12, mono: true, color: col });
            p.labelPx(name, cx, p.H - 14, { align: 'center', size: 12.5, color: col, italic: true });
          };
          x.forEach((v, i) => bar(gw * (i + 0.7), v, cols[i], 'x' + SUBN[i]));
          y.forEach((v, i) => bar(gw * (i + 5.3), v, c.violet, '(Ax)' + SUBN[i]));
          p.labelPx('x ∈ ℝ⁴', gw * 2.2, 16, { align: 'center', size: 12, color: c.muted });
          p.labelPx('A x ∈ ℝ³', gw * 6.3, 16, { align: 'center', size: 12, color: c.violet });
        },
      });
      const strip = el('div', { class: 'inv-cn' });
      F2.el.insertBefore(strip, F2.controls);
      const segB = W.seg([{ label: '右边 $\\vec 0$', value: false }, { label: '右边 $(1,3,2)$', value: true }], { value: withB, onChange: v => { withB = v; upd2(); } });
      const sS = W.slider({ label: '$s=x_2$', min: -2, max: 2, step: 0.5, value: s, color: 'gold', onInput: v => { s = v; upd2(); } });
      const sT = W.slider({ label: '$t=x_4$', min: -2, max: 2, step: 0.5, value: t, color: 'gold', onInput: v => { t = v; upd2(); } });
      F2.controls.append(segB, sS, sT);
      const ro2 = W.readouts(S2.fig);
      const rX = W.readout('$\\vec x$', { parent: ro2, color: 'gold' });
      const rY = W.readout('$A\\vec x$', { parent: ro2, color: 'violet' });
      function upd2() {
        const x = xNow(), y = LA.mv(CN_EX, x);
        rX.set('(' + x.map(v => LA.fmt(v, 1)).join(', ') + ')');
        rY.set('(' + y.map(v => LA.fmt(v, 1)).join(', ') + ')');
        const term = (v, nm, first) => (v < 0 ? '-' : first ? '' : '+') + LA.texNum(Math.abs(v), { dec: 1 }) + '\\,\\ct{' + nm + '}';
        strip.innerHTML = U.tex('\\cx{\\vec x}=' + (withB ? '\\cx{\\vec x_p}' : '') + term(s, '\\vec n_1', !withB) + term(t, '\\vec n_2', false), false);
        F2.setCaption(withB ? '解集 $\\vec x_p+N(A)$：$\\vec x_p=(1,0,1,0)$ 加上零空间里的任意向量。' : '零空间 $N(A)$：$s\\vec n_1+t\\vec n_2$ 全被送到 $\\vec 0$。');
        p2.request();
      }
      upd2();
    },
  };

  Book.chapter({
    id: 'inverse',
    title: '倒回去',
    subtitle: '逆矩阵、秩与误差',
    blurb: '能不能把变换撤回来？解是不是只有一个？误差会不会被放大？',
    question: '加密之后要解密，变形之后要复原。**什么时候一个变换能倒回去？倒回去时，误差会不会被放大？**',
    outro: '满秩的矩阵才能倒回去，方程组才有唯一解。可即使能倒回去，测量里的一点误差，也可能被放大很多倍。',
    scenes: [
      /* ================= 1 叙事：希尔密码 ================= */
      {
        id: 'hill', kind: 'story', title: '希尔密码',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1929 年，美国数学家希尔（Lester S. Hill）在《美国数学月刊》上发表了一种新的密码：**用矩阵加密**。',
            '先把字母换成数：A = 0，B = 1，……，Z = 25。明文两个字母一组，写成一列 $\\cx{\\vec x}$，乘上一个 $2\\times2$ 的密钥矩阵 $K$，得到 $\\cb{\\vec y}=K\\cx{\\vec x}$，再换回字母。',
            '乘出来的数常常大于 25。希尔的办法是只留下**除以 26 的余数**——就像钟表上的 14 点就是 2 点：数过 Z，又从 A 数起。这叫"模 26"。',
            '收信人手里有一把"倒回去"的钥匙 $K^{-1}$：密文乘上它，又变回明文。在右图输入一个英文单词试试。',
            '再换成钥匙 B——只改了一个数。密文照样算得出来，可是**解不回来**了：右图会找出另一个明文，加密之后和你的一模一样。收信人怎么知道你发的是哪一个？',
            '毛病出在行列式上。钥匙 A 的行列式是 9，钥匙 B 是 14。模 26 的世界里，"除以 9"做得到：$9\\times3=27$，余 1，所以除以 9 就是乘 3。可 14 乘任何整数都是偶数，除以 26 的余数也总是偶数，凑不出 1——"除以 14"做不到，$K^{-1}$ 也就不存在。',
            '下方的方格是全部 $26\\times26$ 种字母对。钥匙 A 把它们一一对应地打乱；钥匙 B 只用到一半的格子（棋盘格），每个密文格要接住两个明文——像极了一个被"压扁"的变换。',
          ]);
          W.callout(text, { kind: 'note', title: '这一章的问题', text: '希尔密码今天已经不安全：截获几对明文和对应的密文，解一个方程组就能把密钥算出来。可它把这一章要问的都问到了：**什么时候一个变换能倒回去？**' });

          const LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
          const KEYS = { A: [[3, 3], [2, 5]], B: [[4, 3], [2, 5]] };
          const enc = (K, v) => [mod26(K[0][0] * v[0] + K[0][1] * v[1]), mod26(K[1][0] * v[0] + K[1][1] * v[1])];
          const info = {};
          for (const k in KEYS) {
            const K = KEYS[k], d = mod26(det2(K));
            let di = null;
            for (let q = 1; q < 26; q++) if (mod26(d * q) === 1) { di = q; break; }
            const Ki = di == null ? null : [[mod26(di * K[1][1]), mod26(-di * K[0][1])], [mod26(-di * K[1][0]), mod26(di * K[0][0])]];
            const img = new Uint8Array(676);
            let ker = null;
            for (let a = 0; a < 26; a++) for (let b = 0; b < 26; b++) {
              const y = enc(K, [a, b]);
              img[y[0] * 26 + y[1]] = 1;
              if (!ker && (a || b) && !y[0] && !y[1]) ker = [a, b];
            }
            info[k] = { K, det: det2(K), di, Ki, img, used: img.reduce((s, v) => s + v, 0), ker };
          }
          const clean = s => String(s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 10);
          let key = ctx.state.key === 'B' ? 'B' : 'A';
          let word = clean(ctx.state.word) || 'HELP';
          let cur = null;
          function compute() {
            const w = clean(word) || 'HELP';
            const padded = w.length % 2 ? w + 'X' : w;
            const P = [];
            for (let i = 0; i < padded.length; i += 2) P.push([LET.indexOf(padded[i]), LET.indexOf(padded[i + 1])]);
            const I = info[key];
            const Cp = P.map(v => enc(I.K, v));
            const D = I.Ki ? Cp.map(v => enc(I.Ki, v)) : null;
            const twin = !I.Ki && I.ker ? P.map((v, i) => (i === 0 ? [mod26(v[0] + I.ker[0]), mod26(v[1] + I.ker[1])] : v)) : null;
            return { w, padded, P, Cp, D, twin };
          }
          cur = compute();

          const F = W.figure(fig, { title: '希尔密码（模 26）', legend: [['gold', '明文'], ['violet', '密文']] });
          const tab = el('div', { class: 'inv-hill' });
          F.body.appendChild(tab);
          const p = new Plot(F.body, {
            xmin: -1.2, xmax: 26.2, ymin: -1.8, ymax: 26.4, equal: true, height: 250, grid: false, axes: false,
            draw(p) {
              const c = C(), I = info[key], R = cur;
              const cs = Math.abs(p.sx(1));
              p.px(g => {
                for (let a = 0; a < 26; a++) for (let b = 0; b < 26; b++) {
                  const on = I.img[a * 26 + b];
                  g.fillStyle = on ? Theme.a('violet', 0.34) : Theme.a(c.ink, 0.05);
                  const x0 = p.X(a) + 0.8, y0 = p.Y(b + 1) + 0.8;
                  g.fillRect(x0, y0, cs - 1.6, cs - 1.6);
                }
              });
              // 刻度字母
              const every = cs >= 11 ? 1 : cs >= 7 ? 5 : 13;
              for (let a = 0; a < 26; a++) {
                if (a % every && a !== 25) continue;
                p.label(LET[a], a + 0.5, -0.1, { dy: 7, align: 'center', base: 'top', size: 9.5, mono: true, color: c.muted });
                p.label(LET[a], -0.1, a + 0.5, { dx: -5, align: 'right', size: 9.5, mono: true, color: c.muted });
              }
              const ctr = v => [v[0] + 0.5, v[1] + 0.5];
              R.P.forEach((v, i) => {
                const q = ctr(v), y = ctr(R.Cp[i]);
                p.seg(q[0], q[1], y[0], y[1], { color: c.ink2, width: 1, alpha: 0.45, dash: [3, 3] });
                if (R.twin && i === 0) {
                  const t = ctr(R.twin[0]);
                  p.seg(t[0], t[1], y[0], y[1], { color: c.ink2, width: 1, alpha: 0.6, dash: [3, 3] });
                  p.dot(t[0], t[1], { color: c.gold, r: 4.2, alpha: 0.75 });
                }
              });
              R.P.forEach((v, i) => {
                const q = ctr(v), y = ctr(R.Cp[i]);
                p.dot(q[0], q[1], { color: c.gold, r: 4.2 });
                p.circle(y[0], y[1], 0.62, { color: c.violet, width: 2 });
              });
              if (R.P.length) {
                const v = R.P[0], y = R.Cp[0];
                p.label(R.padded.slice(0, 2), v[0] + 0.5, v[1] + 0.5, { dx: 7, dy: -9, size: 11, mono: true, color: c.gold, bg: true });
                p.label(LET[y[0]] + LET[y[1]], y[0] + 0.5, y[1] + 0.5, { dx: 8, dy: 10, size: 11, mono: true, color: c.violet, bg: true });
                if (R.twin) { const t = R.twin[0]; p.label(LET[t[0]] + LET[t[1]], t[0] + 0.5, t[1] + 0.5, { dx: 7, dy: -9, size: 11, mono: true, color: c.gold, bg: true }); }
              }
            },
          });
          const inp = el('input', { type: 'text', value: word, maxlength: '10', spellcheck: 'false', autocomplete: 'off', 'aria-label': '明文' });
          const box = el('div', { class: 'num-input inv-word' }, el('span', { class: 'ni-label', text: '明文' }), inp);
          inp.addEventListener('input', () => { word = inp.value; ctx.state.word = clean(word); ctx.save(); update(); });
          inp.addEventListener('keydown', e => e.stopPropagation());
          const seg = W.seg([{ label: '钥匙 A', value: 'A' }, { label: '钥匙 B', value: 'B' }], { value: key, onChange: v => { key = v; ctx.state.key = v; ctx.save(); update(); } });
          F.controls.append(box, seg);
          const ro = W.readouts(fig);
          ro.classList.add('inv-ro');
          const rK = W.readout('密钥 $K$', { parent: ro });
          const rD = W.readout('$\\det K$', { parent: ro });
          const rI = W.readout('$K^{-1}$（模 26）', { parent: ro });
          const rU = W.readout('密文用到的格子', { parent: ro, color: 'violet' });

          function cellRow(cls, label, letters, opts = {}) {
            const tr = el('tr', { class: cls }, el('th', { html: U.md(label) }));
            letters.forEach((pair, i) => {
              if (i) tr.appendChild(el('td', { class: 'gap' }));
              pair.forEach((n, k) => {
                const td = el('td', { class: opts.diff && opts.diff(i, k) ? 'diff' : null },
                  el('b', { text: n == null ? '?' : LET[n] }), el('small', { text: n == null ? '—' : String(n) }));
                tr.appendChild(td);
              });
            });
            return tr;
          }
          function update() {
            cur = compute();
            const I = info[key], R = cur;
            const t = el('table');
            t.appendChild(cellRow('pl', '明文', R.P));
            t.appendChild(cellRow('ci', '密文 $K\\vec x$', R.Cp));
            if (R.D) t.appendChild(cellRow('de', '解密 $K^{-1}\\vec y$', R.D));
            else {
              t.appendChild(cellRow('bad', '解不回来', R.P.map(() => [null, null])));
              if (R.twin) t.appendChild(cellRow('tw', '也加密成它', R.twin, { diff: (i, k) => i === 0 && R.twin[0][k] !== R.P[0][k] }));
            }
            tab.innerHTML = '';
            tab.appendChild(t);
            rK.set(U.tex(LA.texMat(I.K, { color: true })));
            rD.set(String(I.det) + (I.di ? '' : ' · 偶数'));
            rI.set(I.Ki ? U.tex(LA.texMat(I.Ki, { color: true })) : '不存在');
            rU.set(I.used + ' / 676');
            if (I.Ki) F.setCaption('横轴是第一个字母，竖轴是第二个。钥匙 A 的行列式 9 和 26 没有公因数：676 个格子全被用到，一一对应，所以能解密。');
            else {
              const t0 = R.twin[0], s0 = R.padded.slice(0, 2);
              F.setCaption('钥匙 B 的行列式 14 是偶数：密文只落在一半的格子上。{x|' + s0 + '} 和 {x|' + LET[t0[0]] + LET[t0[1]] + '} 被送到同一个密文格——拿到密文，分不清原文是哪一个。');
            }
            p.request();
          }
          update();
        },
      },

      /* ================= 2 讲解：撤回一个变换 ================= */
      {
        id: 'undo', kind: 'lesson', title: '撤回一个变换',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '把一张照片拉歪了，想撤销；把一段话加了密，要解密。变换 $A$ 把每个点 $\\cx{\\vec x}$ 送到 $\\cb{A\\vec x}$——**有没有另一个变换，把每个点都原路送回来？**' });
          U.paras(text, [
            '如果有，它就叫 $A$ 的**逆**，记作 $A^{-1}$。先做 $A$、再做 $A^{-1}$，等于什么都没做：$$A^{-1}A=I.$$',
            '用第三章的眼光看：$A$ 把 {i|î} 送到第一列、{j|ĵ} 送到第二列。$A^{-1}$ 要做的，就是把这两列再送回 î 和 ĵ。',
            '右图拖动 î、ĵ 的终点定下 $A$，再按"倒回去"：网格和金色的字母 F 原路退回。',
          ]);
          W.keybox(text, {
            title: '2×2 的逆矩阵', tex: '\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}^{-1}=\\frac{1}{ad-bc}\\begin{bmatrix}d&-b\\\\-c&a\\end{bmatrix}',
            note: '对调对角线上的 $a$、$d$，另两个数变号，再除以行列式。乘一下就能验证：结果是单位矩阵 $I$。',
          });
          U.paras(text, [
            '分母是行列式。把 ĵ 拖到 î 所在的直线上（或按"压扁"），行列式变成 0：整个平面被压成一条线，F 也压成了一条线段。',
            '这时没法倒回去：原来不同的点落到了同一处，谁也说不清该把它送回哪一个。**压扁的变换撤不回来。**',
          ]);
          W.quiz(text, {
            q: '$A=\\begin{bmatrix}2&1\\\\1&1\\end{bmatrix}$ 的逆矩阵是哪一个？',
            options: ['$\\begin{bmatrix}1&1\\\\1&2\\end{bmatrix}$', '$\\begin{bmatrix}1&-1\\\\-1&2\\end{bmatrix}$', '$\\begin{bmatrix}\\frac12&1\\\\1&1\\end{bmatrix}$', '$\\begin{bmatrix}-1&1\\\\1&-2\\end{bmatrix}$'],
            answer: 1, cols: 2,
            explain: '行列式 $2\\cdot1-1\\cdot1=1$。对调 2 和 1，另两个数变号，得 $\\begin{bmatrix}1&-1\\\\-1&2\\end{bmatrix}$。验算：$\\begin{bmatrix}1&-1\\\\-1&2\\end{bmatrix}\\begin{bmatrix}2&1\\\\1&1\\end{bmatrix}=\\begin{bmatrix}1&0\\\\0&1\\end{bmatrix}$。',
            onResult: ok => { if (ok) ctx.award('a7-inv'); },
          });

          const A_DEF = [[1.4, 0.5], [0.35, 1.15]], A_FLAT = [[1.4, 0.7], [0.35, 0.175]];
          const okM = M => Array.isArray(M) && M.length === 2 && M.every(r => Array.isArray(r) && r.length === 2 && r.every(isFinite));
          let A = okM(ctx.state.A) ? ctx.state.A.map(r => r.slice()) : A_DEF.map(r => r.slice());
          let t = 1, tw = null, shake = 0;
          const flat = () => Math.abs(det2(A)) < 1e-9;
          const F = W.figure(fig, { title: '变形，再倒回去', legend: [['green', 'î 的去向'], ['accent', 'ĵ 的去向'], ['gold', '字母 F']] });
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 3.4, ymin: -2.3, ymax: 2.9, equal: true, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C(), M = LA.lerpM(I2, A, t);
              LA.grid(p, I2, { color: c.ink2, alpha: 0.08, axes: false });
              LA.grid(p, M, { alpha: 0.42 });
              LA.unitSquare(p, M, { fillAlpha: 0.12 });
              const dx = shake ? Math.sin(shake * 40) * 0.05 * shake : 0;
              p.poly(FSHAPE.map(q => { const v = mv2(M, q); return [v[0] + dx, v[1]]; }), { fill: Theme.a('gold', 0.34), color: c.gold, width: 1.6 });
              LA.basis(p, M);
              if (t > 0.999 && flat()) {
                const u = [A[0][0], A[1][0]], L0 = Math.hypot(u[0], u[1]) || 1;
                p.seg(-u[0] / L0 * 9, -u[1] / L0 * 9, u[0] / L0 * 9, u[1] / L0 * 9, { color: c.blue, width: 2.4, alpha: 0.85 });
                p.labelPx('整个平面压成了这条线', 14, 18, { size: 12.5, color: c.ink, bg: true });
              }
              if (shake > 0) p.labelPx('撤不回来：不知道该把每个点送回哪里', p.W / 2, p.H - 20, { align: 'center', size: 13, color: c.ink, bg: true, alpha: Math.min(1, shake * 2) });
            },
          });
          const hid = () => t < 0.999 || !!tw;
          p.handle({ get: () => [A[0][0], A[1][0]], set: (x, y) => { A[0][0] = U.clamp(x, -3, 3); A[1][0] = U.clamp(y, -2.1, 2.7); snap(); upd(); }, color: 'green', hidden: hid, onEnd: keep });
          p.handle({ get: () => [A[0][1], A[1][1]], set: (x, y) => { A[0][1] = U.clamp(x, -3, 3); A[1][1] = U.clamp(y, -2.1, 2.7); snap(); upd(); }, color: 'accent', hidden: hid, onEnd: keep });
          function keep() { ctx.state.A = A.map(r => r.slice()); ctx.save(); }
          /** ĵ 离 î 所在直线很近时吸上去：行列式正好为 0 */
          function snap() {
            const u = [A[0][0], A[1][0]], L2 = u[0] * u[0] + u[1] * u[1];
            if (L2 < 1e-6) return;
            if (Math.abs(det2(A)) < 0.06) {
              const k = (A[0][1] * u[0] + A[1][1] * u[1]) / L2;
              A[0][1] = k * u[0]; A[1][1] = k * u[1];
            }
          }
          const undoBtn = W.btn('倒回去', () => toggle(), { kind: 'primary', small: true, icon: 'undo' });
          const flatBtn = W.btn('压扁', () => toA(A_FLAT), { small: true });
          const resetBtn = W.btn('还原', () => toA(A_DEF), { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(undoBtn, flatBtn, resetBtn);
          const ro = W.readouts(fig);
          ro.classList.add('inv-ro');
          const rd = W.readout('$\\det A$', { parent: ro, color: 'blue' });
          const rA = W.readout('$A$', { parent: ro });
          const rI = W.readout('$A^{-1}$', { parent: ro, color: 'gold' });
          function stop() { if (tw) { tw.stop(); tw = null; } }
          function toggle() {
            if (tw) return;
            if (t > 0.5) {
              if (flat()) {
                F.setCaption('**撤不回来**：线上的每一点，都来自一整条直线上无穷多个不同的点——不知道该把它送回哪一个。');
                tw = U.tween(900, e => { shake = 1 - e; p.request(); }, () => { tw = null; shake = 0; p.request(); }, x => x);
                return;
              }
              tw = U.tween(1500, e => { t = 1 - e; p.request(); }, () => { tw = null; t = 0; ctx.award('a7-inv'); upd(); }, U.smoother);
            } else {
              tw = U.tween(1300, e => { t = e; p.request(); }, () => { tw = null; t = 1; upd(); }, U.smoother);
            }
          }
          function toA(B) {
            stop(); shake = 0;
            const A0 = A.map(r => r.slice()), t0 = t;
            tw = U.tween(700, e => { A = LA.lerpM(A0, B, e); t = U.lerp(t0, 1, e); upd(); }, () => { tw = null; A = B.map(r => r.slice()); t = 1; keep(); upd(); }, U.smoother);
          }
          function upd() {
            const d = det2(A), Ai = flat() ? null : inv2(A);
            rd.set(f2(d));
            rA.set(texM(A));
            rI.set(Ai ? texM(Ai) : '不存在');
            undoBtn.setLabel(t < 0.5 ? '再变过去' : '倒回去', t < 0.5 ? 'right' : 'undo');
            F.setCaption(t < 0.5 ? '回到了原样：先 $A$ 后 $A^{-1}$，每个点都回到出发的地方。'
              : flat() ? '$\\det A=0$：两列共线，平面被压成一条线。这时按"倒回去"试试。'
                : Math.abs(d) < 0.3 ? '行列式很小：$A^{-1}$ 的数变得很大——要把压得很扁的平面撑开，得用力拉。'
                  : '拖动 î、ĵ 的终点改变 $A$；读数里的 $A^{-1}$ 随时按公式算出。');
            p.request();
          }
          upd();
        },
      },

      SC_GAUSSJORDAN,

      /* ================= 3 讲解：秩 ================= */
      {
        id: 'rank', kind: 'lesson', title: '秩',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '行列式为 0，只说明"压扁了"，没说压成了什么。$3\\times3$ 矩阵可以把空间压成一张平面、一条直线，甚至一个点。**需要一个数，说出输出还剩几维。**' });
          U.paras(text, [
            '这个数叫矩阵的**秩**：所有输出 $A\\vec x$ 铺满的维数。它也等于矩阵里线性无关的列的个数（第二章）——输出本来就是各列凑出来的。',
          ]);
          W.keybox(text, { title: '秩', tex: '\\operatorname{rank}A=\\text{输出铺满的维数}=\\text{线性无关的列数}' });
          U.paras(text, [
            '右图把一块 $3\\times3\\times3$ 的格子送进矩阵。切换秩 3、2、1、0，拖动画面换个角度：输出是整个空间、一张{k|平面}、一条{k|直线}、一个点。',
            '被压掉的那些方向去了哪里？{x|金色}的点是输入里被送到原点的那些：秩 2 时排成一条直线，秩 1 时铺成一张平面，秩 0 时是整个空间。它们叫**零空间**。',
            '数一数：铺开的维数 + 压成 0 的维数，总是 3。三个维度，一个也不会凭空多出来，也不会凭空消失——不是留在输出里，就是被压进了零空间。',
            '只有秩是 3（**满秩**）时，零空间只剩原点，不同的点永远落在不同的地方，变换才倒得回去。终章的 $4\\times4$ 方程组，要的正是秩 4。',
          ]);

          const PRE = {
            3: [[1.1, 0.25, 0.15], [0.1, 0.95, 0.3], [-0.15, 0.2, 0.9]],
            2: [[1.1, 0.2, 0.65], [0.2, 1.0, 0.6], [0.3, 0.5, 0.4]],
            1: [[0.75, 0.45, -0.3], [0.45, 0.27, -0.18], [0.7, 0.42, -0.28]],
            0: [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
          };
          const unit = v => { const n = LA.norm(v); return n > 1e-12 ? LA.scale(v, 1 / n) : v; };
          const NUL = {
            3: [],
            2: [unit([0.5, 0.5, -1])],
            1: (() => { const a = unit([0.6, -1, 0]), b0 = [0.4, 0, 1], b = unit(LA.sub(b0, LA.scale(a, LA.dot(a, b0)))); return [a, b]; })(),
            0: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
          };
          /** 输出空间的一组正交基（画平面、直线用） */
          const COLB = {
            2: (() => { const a = unit([1.1, 0.2, 0.3]), b0 = [0.2, 1.0, 0.5], b = unit(LA.sub(b0, LA.scale(a, LA.dot(a, b0)))); return [a, b]; })(),
            1: [unit([0.75, 0.45, 0.7])],
          };
          const OUT = { 3: '整个空间', 2: '一张平面', 1: '一条直线', 0: '一个点' };
          const NULT = { 3: '只有原点', 2: '一条直线', 1: '一张平面', 0: '整个空间' };
          let key = 3, A = PRE[3].map(r => r.slice()), s = 1, mix = 1, tw = null, anim = null;
          const visited = new Set(ctx.state.visited || []);
          const view = { yaw: -0.62, pitch: 0.36 };
          const F = W.figure(fig, { title: '把空间送进矩阵', legend: [['blue', '输出'], ['gold', '被压成 0 的点'], ['green', '三列']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 380, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 2.25 });
              const M = LA.lerpM(I3, A, s);
              LA.axes3(p, cam, { len: 2.1, alpha: 0.28 });
              const L3 = [-1, 0, 1], Q = v => LA.mv(M, v);
              for (const i of L3) for (const j of L3) {
                for (const [a, b] of [[[-1, i, j], [1, i, j]], [[i, -1, j], [i, 1, j]], [[i, j, -1], [i, j, 1]]]) {
                  LA.line3(p, cam, [Q(a), Q(b)], { color: c.blue, width: 1, alpha: 0.38, glow: false });
                }
              }
              // 输出：平面 / 直线 / 点
              const k = U.smooth((s - 0.72) / 0.28) * mix;
              if (k > 0.01) {
                if (key === 2) {
                  const [a, b] = COLB[2], R = 2.3;
                  const pts = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => LA.add(LA.scale(a, u * R), LA.scale(b, v * R)));
                  LA.poly3(p, cam, pts, { fill: c.blue, fillAlpha: 0.13 * k, color: Theme.a('blue', 0.5 * k), width: 1 });
                } else if (key === 1) {
                  const a = COLB[1][0];
                  LA.line3(p, cam, [LA.scale(a, -2.8), LA.scale(a, 2.8)], { color: c.blue, width: 2.6, alpha: k });
                } else if (key === 0) {
                  LA.dot3(p, cam, 0, 0, 0, { color: c.blue, r: 6, halo: true, alpha: k });
                }
              }
              // 三列
              const cols = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(Q);
              LA.arrow3(p, cam, [0, 0, 0], cols[0], { color: c.green, width: 2.6 });
              LA.arrow3(p, cam, [0, 0, 0], cols[1], { color: c.accent, width: 2.6 });
              LA.arrow3(p, cam, [0, 0, 0], cols[2], { color: c.blue, width: 2.6 });
              // 零空间：原来的位置（淡）与它们的去向
              const N = NUL[key];
              if (N.length && mix > 0.01) {
                const pts = [];
                if (N.length === 1) for (let i = -4; i <= 4; i++) pts.push(LA.scale(N[0], i * 0.42));
                else if (N.length === 2) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) pts.push(LA.add(LA.scale(N[0], i * 0.55), LA.scale(N[1], j * 0.55)));
                else for (const i of L3) for (const j of L3) for (const l of L3) pts.push([i, j, l]);
                if (N.length === 1) LA.line3(p, cam, [LA.scale(N[0], -2), LA.scale(N[0], 2)], { color: c.gold, width: 1.2, alpha: 0.4 * mix, dash: [4, 4] });
                if (N.length === 2) {
                  const R = 1.35, cn = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => LA.add(LA.scale(N[0], u * R), LA.scale(N[1], v * R)));
                  LA.poly3(p, cam, cn, { fill: c.gold, fillAlpha: 0.07 * mix, color: Theme.a('gold', 0.35 * mix), width: 1 });
                }
                pts.forEach(v => { const w = Q(v); LA.dot3(p, cam, w[0], w[1], w[2], { color: c.gold, r: 3, alpha: mix, glow: false }); });
              }
              p.labelPx('拖动画面可以旋转', 14, p.H - 16, { size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view);
          const seg = W.seg([3, 2, 1, 0].map(r => ({ label: '秩 ' + r, value: r })), { value: key, onChange: v => setKey(v) });
          const sl = W.slider({ label: '变换', min: 0, max: 1, step: 0.01, value: s, fmt: v => Math.round(v * 100) + '%', onInput: v => { stopAnim(); s = v; p.request(); } });
          const play = W.playBtn(on => {
            if (on) {
              if (s > 0.99) s = 0;
              anim = U.loop(dt => { s = Math.min(1, s + dt / 2.4); sl.value = s; p.request(); if (s >= 1) { play.playing = false; anim = null; return false; } });
            } else stopAnim();
          }, { small: true, label: '播放' });
          function stopAnim() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          F.controls.append(seg, sl, play);
          F.setCaption('金色的点从原来的位置出发，变换做完时全部落在原点。');
          const ro = W.readouts(fig);
          const rr = W.readout('秩', { parent: ro, color: 'blue' });
          const rd = W.readout('$\\det A$', { parent: ro });
          const rO = W.readout('输出', { parent: ro, color: 'blue' });
          const rN = W.readout('零空间', { parent: ro, color: 'gold' });
          function setKey(v) {
            if (tw) tw.stop();
            const A0 = A.map(r => r.slice());
            key = v; mix = 0;
            tw = U.tween(750, e => { A = LA.lerpM(A0, PRE[v], e); mix = e; upd(); }, () => { tw = null; A = PRE[v].map(r => r.slice()); mix = 1; upd(); }, U.smoother);
            visited.add(v);
            ctx.state.visited = [...visited]; ctx.save();
            if (visited.size >= 4) ctx.award('a7-rank');
          }
          function upd() {
            const r = LA.rank(A, 1e-6);
            rr.set(String(r));
            rd.set(f2(LA.det(A)));
            rO.set(OUT[r]);
            rN.set(NULT[r] + '（' + (3 - r) + ' 维）');
            p.request();
          }
          visited.add(3);
          upd();
        },
      },
      SC_COLNULL,

      /* ================= 4 讲解：有没有解，有几个 ================= */
      {
        id: 'solvable', kind: 'lesson', title: '有没有解，有几个',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '解方程组 $A\\cx{\\vec x}=\\cb{\\vec b}$，就是找被 $A$ 送到 $\\vec b$ 的那个 $\\vec x$（第三章）。可这样的 $\\vec x$ 不一定有，有也不一定只有一个。**什么时候恰好有一个？**' });
          U.paras(text, [
            '右图左边是输入，右边是输出。拖动右边{b|紫色的} $\\vec b$，左边的{x|金点}就是解 $\\vec x=A^{-1}\\vec b$；也可以反过来拖金点。',
            '把"压扁"慢慢拉大：行列式变小，金点跑得越来越远、越来越敏感——这是本章后面"误差放大"的伏笔。',
            '拉到底：两列共线，输出塌成一条直线。$\\vec b$ 不在这条线上，就**无解**；恰好在线上（拖近了会吸上去），就有**无穷多解**——左边出现一整条金色直线，上面每一点都被送到同一个 $\\vec b$。',
            '无穷多个解，彼此相差的正是被压成 0 的方向：零空间。',
          ]);
          W.keybox(text, {
            title: '同一件事的四种说法', tex: '\\text{对每个 }\\vec b\\text{ 都恰有一个解}\\iff A^{-1}\\text{ 存在}\\iff\\det A\\ne0\\iff\\operatorname{rank}A=n',
            note: '$A$ 是 $n\\times n$ 的方阵。四句话一句成立，其余三句也都成立。',
          });
          const GL = GPS.linear();
          U.paras(text, [
            '**终极问题**：终章的 $4\\times4$ 方程组（第 2–5 颗卫星的方程各减去第 1 颗），矩阵的行列式约为 ' + LA.fmt(LA.det(GL.A), 0) + '（长度以千公里为单位），不是 0；秩是 ' + LA.rank(GL.A) + '——满秩，手机的位置和钟差只有一组解。',
          ]);

          const a1 = [1.3, 0.5], B0 = [-0.4, 1.2], B1 = [0.65, 0.25];
          const LX = -4.8, RX = 4.8, HW = 4.5, HH = 3.6;
          let s = U.clamp(+ctx.state.s || 0, 0, 1), b = [1.6, 1.9], x = [0, 0], kind = 'unique';
          const seen = new Set(ctx.state.seen || []);
          const flat = () => s > 0.995;
          const Am = () => { const t = flat() ? 1 : s; return [[a1[0], U.lerp(B0[0], B1[0], t)], [a1[1], U.lerp(B0[1], B1[1], t)]]; };
          const ua = (() => { const n = Math.hypot(a1[0], a1[1]); return [a1[0] / n, a1[1] / n]; })();
          const NV = [0.5, -1];                                   // A·(0.5, −1) = 0（压扁时）
          const inL = v => Math.abs(v[0]) < HW - 0.15 && Math.abs(v[1]) < HH - 0.15;
          function solve() {
            const A = Am();
            if (!flat()) { kind = 'unique'; x = mv2(inv2(A), b); }
            else {
              const off = Math.abs(ua[0] * b[1] - ua[1] * b[0]);
              if (off > 1e-6) kind = 'none';
              else { kind = 'inf'; x = x0k((b[0] * ua[0] + b[1] * ua[1]) / Math.hypot(a1[0], a1[1])); }
            }
            seen.add(kind);
          }
          /** 无穷多解时，取离上一次的金点最近的那个解 */
          function x0k(tt) {
            const xp = [tt, 0], n2 = NV[0] * NV[0] + NV[1] * NV[1];
            const lam = ((x[0] - xp[0]) * NV[0] + (x[1] - xp[1]) * NV[1]) / n2;
            return [xp[0] + lam * NV[0], xp[1] + lam * NV[1]];
          }
          solve();
          const F = W.figure(fig, { title: '输入与输出', legend: [['gold', '解 $\\vec x$'], ['violet', '$\\vec b$'], ['green', '第一列'], ['accent', '第二列']] });
          const p = new Plot(F.body, {
            xmin: -9.4, xmax: 9.4, ymin: -3.7, ymax: 3.7, equal: true, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), A = Am();
              // 左：输入
              clipTo(p, LX - HW, LX + HW, -HH, HH, () => {
                gridAt(p, I2, LX, 0, { color: c.ink2, alpha: 0.13 });
                if (kind === 'inf') {
                  const n = Math.hypot(NV[0], NV[1]), d = [NV[0] / n, NV[1] / n];
                  p.seg(LX + x[0] - d[0] * 12, x[1] - d[1] * 12, LX + x[0] + d[0] * 12, x[1] + d[1] * 12, { color: c.gold, width: 3 });
                }
                if (kind === 'unique' && !inL(x)) {
                  const ang = Math.atan2(x[1], x[0]);
                  const r = Math.min((HW - 0.5) / Math.max(1e-9, Math.abs(Math.cos(ang))), (HH - 0.5) / Math.max(1e-9, Math.abs(Math.sin(ang))));
                  p.vec(LX, 0, r * Math.cos(ang), r * Math.sin(ang), { color: c.gold, width: 2, dash: [5, 4] });
                }
                if (kind === 'unique' && inL(x)) p.seg(LX, 0, LX + x[0], x[1], { color: Theme.a('gold', 0.6), width: 1.2, dash: [4, 4] });
              });
              // 右：输出
              clipTo(p, RX - HW, RX + HW, -HH, HH, () => {
                gridAt(p, A, RX, 0, { alpha: 0.4 });
                if (flat()) p.seg(RX - ua[0] * 12, -ua[1] * 12, RX + ua[0] * 12, ua[1] * 12, { color: c.blue, width: 3, alpha: 0.9 });
                p.vec(RX, 0, A[0][0], A[1][0], { color: c.green, width: 2.6 });
                p.vec(RX, 0, A[0][1], A[1][1], { color: c.accent, width: 2.6 });
                if (kind === 'none') {
                  const k = b[0] * ua[0] + b[1] * ua[1];
                  p.seg(RX + b[0], b[1], RX + k * ua[0], k * ua[1], { color: c.ink2, width: 1.4, dash: [4, 4] });
                }
              });
              // 面板边框与标题
              for (const cx of [LX, RX]) p.rect(cx - HW, -HH, 2 * HW, 2 * HH, { color: Theme.a(c.ink2, 0.35), width: 1, glow: false });
              p.label('输入 x', LX - HW, HH, { dx: 10, dy: 14, size: 12, color: c.gold, bg: true });
              p.label('输出 Ax', RX - HW, HH, { dx: 10, dy: 14, size: 12, color: c.violet, bg: true });
              p.arrow(-0.25, 0, 0.25, 0, { color: c.ink2, width: 1.4, head: 8, glow: false });
              p.label('A', 0, 0, { dy: -12, align: 'center', size: 13, math: true, color: c.ink2 });
              if (kind === 'none') p.label('没有 x 能到达 b', LX, 0, { align: 'center', size: 13, color: c.ink, bg: true });
              if (kind === 'unique' && !inL(x)) p.label('解跑出了画面', LX, -HH, { dy: -16, align: 'center', size: 12, color: c.gold, bg: true });
              if (kind === 'inf') p.label('一整条直线的解', LX - HW, -HH, { dx: 10, dy: -14, size: 12, color: c.gold, bg: true });
            },
          });
          p.handle({
            get: () => [RX + b[0], b[1]], color: 'violet', label: 'b',
            set: (X, Y) => {
              b = [U.clamp(X - RX, -HW + 0.25, HW - 0.25), U.clamp(Y, -HH + 0.25, HH - 0.25)];
              if (flat()) { const k = b[0] * ua[0] + b[1] * ua[1]; if (Math.hypot(b[0] - k * ua[0], b[1] - k * ua[1]) < 0.28) b = [k * ua[0], k * ua[1]]; }
              upd();
            },
          });
          p.handle({
            get: () => [LX + x[0], x[1]], color: 'gold', label: 'x', hidden: () => kind === 'none' || !inL(x),
            set: (X, Y) => {
              const nx = [U.clamp(X - LX, -HW + 0.25, HW - 0.25), U.clamp(Y, -HH + 0.25, HH - 0.25)];
              const nb = mv2(Am(), nx);
              if (Math.abs(nb[0]) > HW - 0.25 || Math.abs(nb[1]) > HH - 0.25) return;
              x = nx; b = nb; upd();
            },
          });
          const sl = W.slider({ label: '压扁', min: 0, max: 1, step: 0.01, value: s, fmt: v => Math.round(v * 100) + '%', onInput: v => { s = v; ctx.state.s = v; upd(); }, onChange: () => ctx.save() });
          const resetB = W.btn('$\\vec b$ 回到原处', () => { b = [1.6, 1.9]; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sl, resetB);
          const ro = W.readouts(fig);
          const rd = W.readout('$\\det A$', { parent: ro, color: 'blue' });
          const rr = W.readout('秩', { parent: ro });
          const rk = W.readout('解', { parent: ro, color: 'gold' });
          const rx = W.readout('$\\vec x$', { parent: ro, color: 'gold' });
          let told = seen.size >= 3;
          function upd() {
            solve();
            const A = Am();
            rd.set(flat() ? '0' : f2(det2(A)));
            rr.set(flat() ? '1' : '2');
            rk.set({ unique: '唯一解', none: '无解', inf: '无穷多解' }[kind]);
            rx.set(kind === 'unique' ? '(' + f2(x[0]) + ', ' + f2(x[1]) + ')' : kind === 'inf' ? '一条直线' : '—');
            F.setCaption(kind === 'unique' ? (Math.abs(det2(A)) < 0.3 ? '行列式很小：$\\vec b$ 只挪一点，解就跑出很远。' : '满秩：每个 $\\vec b$ 都恰好对应一个 $\\vec x$。')
              : kind === 'none' ? '输出只有那条蓝线。$\\vec b$ 不在线上（墨色虚线是它离线的距离），哪个 $\\vec x$ 都到不了它。'
                : '$\\vec b$ 在蓝线上：左边金线上的每一点都被送到 $\\vec b$。');
            ctx.state.seen = [...seen];
            if (!told && seen.size >= 3) {
              told = true; ctx.save(); ctx.award('a7-solv');
              more(ctx, text, W.callout(null, { kind: 'good', title: '三种情形都见到了', text: '满秩：唯一解。压扁了：$\\vec b$ 在输出里就有无穷多解，不在就无解——**不会恰好是两个、三个**。' }));
            }
            p.request();
          }
          upd();
        },
      },
      SC_INVTHM,

      /* ================= 5 应用：投入产出 ================= */
      {
        id: 'leontief', kind: 'world', tag: '经济学', title: '投入产出',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1936 年起，经济学家列昂惕夫（Wassily Leontief）把美国经济分成许多行业，记下"每个行业生产 1 元产品，要用掉其他行业多少元的产品"——一张**投入产出表**。他因此获得 1973 年诺贝尔经济学奖。',
            '难处在连锁反应：多造一辆汽车，就要多炼钢；炼钢要用电、用煤、用运输；发电又要用钢……一圈一圈，没有尽头。',
            '把表写成矩阵 $A$：第 $j$ 列是第 $j$ 个行业每产出 1 元，要消耗各行业多少元。总产出 $\\cx{\\vec x}$ 一部分被各行业互相消耗掉（$A\\cx{\\vec x}$），剩下的满足最终需求 $\\cb{\\vec d}$（家庭消费、出口……）：$$\\cx{\\vec x}=A\\cx{\\vec x}+\\cb{\\vec d}\\;\\Longrightarrow\\;(I-A)\\cx{\\vec x}=\\cb{\\vec d}\\;\\Longrightarrow\\;\\cx{\\vec x}=(I-A)^{-1}\\cb{\\vec d}.$$',
            '右图是一个三行业的小经济（数据为示意）。拖动最终需求的滑块，看各行业一共要生产多少。',
            '每根柱子底下的{b|紫色}是最终需求本身；上面一层层{x|金色}是一圈圈的连锁反应：生产 $\\vec d$ 要用掉 $A\\vec d$，生产这些又要用掉 $A^2\\vec d$……越来越薄，加起来正好是 $(I-A)^{-1}\\vec d$。',
            '这里的线性代数：$(I-A)^{-1}$ 一步算完了无穷多圈连锁反应。它的第 $j$ 列告诉你：最终需求多 1 元第 $j$ 类产品，各行业一共要多生产多少——经济学家叫它**乘数**。',
          ]);
          W.callout(text, { kind: 'world', title: '56 个小时', text: '1949 年，列昂惕夫用哈佛大学的 Mark II 计算机求解一张 42 个部门的投入产出表，据记载机器运转了约 56 个小时。今天许多国家的统计部门仍在定期编制投入产出表。' });

          const SEC = ['农业', '制造', '服务'];
          const AM = [[0.15, 0.10, 0.03], [0.20, 0.35, 0.12], [0.10, 0.18, 0.20]];
          const LV = LA.inv(LA.sub(I3, AM));
          const okD = v => Array.isArray(v) && v.length === 3 && v.every(q => isFinite(q) && q >= 0 && q <= 100);
          let d = okD(ctx.state.d) ? ctx.state.d.slice() : [30, 60, 80];
          let rounds = [], x = [0, 0, 0];
          function calc() {
            rounds = [];
            let r = d.slice();
            for (let k = 0; k < 6; k++) { rounds.push(r); r = LA.mv(AM, r); }
            x = LA.mv(LV, d);
          }
          calc();
          const GOLD = [0.86, 0.68, 0.54, 0.44, 0.36];
          const F = W.figure(fig, { title: '一圈圈的连锁反应（示意）', legend: [['violet', '最终需求 $\\vec d$'], ['gold', '总产出 $\\vec x$']] });
          const p = new Plot(F.body, {
            xmin: -0.42, xmax: 3.05, ymin: -30, ymax: 272, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C();
              for (let y = 0; y <= 250; y += 50) {
                p.seg(-0.05, y, 3.0, y, { color: c.ink2, width: 1, alpha: y ? 0.12 : 0.5, glow: false });
                p.label(String(y), -0.08, y, { align: 'right', size: 10.5, num: true, color: c.muted });
              }
              for (let i = 0; i < 3; i++) {
                const x0 = i + 0.25, w = 0.5;
                let base = 0;
                rounds.forEach((r, k) => {
                  const h = r[i];
                  if (h <= 0) return;
                  p.rect(x0, base, w, h, { fill: k === 0 ? Theme.a('violet', 0.55) : Theme.a('gold', GOLD[k - 1]), color: Theme.a(c.panel, 0.9), width: 1, glow: false });
                  base += h;
                });
                if (x[i] - base > 0.01) p.rect(x0, base, w, x[i] - base, { fill: Theme.a('gold', 0.24), color: Theme.a(c.panel, 0.9), width: 1, glow: false });
                p.seg(x0 - 0.04, x[i], x0 + w + 0.04, x[i], { color: c.gold, width: 2.2 });
                p.label(U.fmt(x[i], 1, { fixed: true }), x0 + w / 2, x[i], { dy: -11, align: 'center', size: 12, mono: true, color: c.gold, bg: true });
                if (d[i] > 14) p.label(U.fmt(d[i], 0), x0 + w / 2, d[i] / 2, { align: 'center', size: 11, mono: true, color: c.ink });
                p.label(SEC[i], x0 + w / 2, 0, { dy: 15, align: 'center', size: 13, color: c.ink2 });
              }
              p.texPx('Linv', '(I-A)^{-1}\\approx' + LA.texMat(LV, { dec: 2 }), p.W - 12, 10, { ax: 1, ay: 0, size: 13, color: 'ink2', bg: true });
            },
          });
          const sl = d.map((v, i) => W.slider({
            label: SEC[i] + ' $d_' + (i + 1) + '$', min: 0, max: 100, step: 1, value: v, color: 'violet',
            onInput: nv => { d[i] = nv; upd(); }, onChange: () => { ctx.state.d = d.slice(); ctx.save(); },
          }));
          F.controls.append(...sl);
          F.setCaption('单位：亿元（示意）。右上角是 $(I-A)^{-1}$：每一列是一类产品的乘数。');
          const ro = W.readouts(fig);
          const rx = SEC.map((s, i) => W.readout(s + '总产出 $x_' + (i + 1) + '$', { parent: ro, color: 'gold' }));
          const rm = W.readout('总产出 ÷ 最终需求', { parent: ro });
          function upd() {
            calc();
            rx.forEach((r, i) => r.set(U.fmt(x[i], 1, { fixed: true })));
            const sd = d[0] + d[1] + d[2];
            rm.set(sd > 0 ? U.fmt((x[0] + x[1] + x[2]) / sd, 2, { fixed: true }) + ' 倍' : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用：两只话筒 ================= */
      {
        id: 'mics', kind: 'world', tag: '声学', title: '两只话筒分开两个声音',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '两个人在同一间屋子里同时说话，两只话筒各录到一段混在一起的声音。能不能把两个人的声音重新分开？1953 年，英国科学家切里（Colin Cherry）研究人怎样在嘈杂的聚会上听清一个人说话，这类问题从此有了个名字：**鸡尾酒会问题**。',
            '每只话筒录到的，是两个声音按一定比例叠在一起（离得近的那个更响）：$$\\cb{m_1}=a_{11}\\ci{s_1}+a_{12}\\cj{s_2},\\qquad\\cb{m_2}=a_{21}\\ci{s_1}+a_{22}\\cj{s_2}.$$每一个时刻都是 $\\cb{\\vec m}=A\\vec s$。',
            '如果知道混合矩阵 $A$，每一时刻乘一次 $A^{-1}$，两个声音就分开了：$\\vec s=A^{-1}\\cb{\\vec m}$。右图两只话筒分别靠近一个人，分得很干净。',
            '把两只话筒越挪越近：它们录到的东西越来越像，$A$ 的两行几乎相同，行列式接近 0。数学上仍然可逆；可录音里总有一点噪声（这里取 1%），乘 $A^{-1}$ 时被放大，分出来的声音淹没在噪声里。关掉噪声再看：没有噪声时，哪怕挨得很近也能分开。',
            '这里的线性代数：分离就是乘逆矩阵；两只话筒必须"听到"足够不同的混合，矩阵才不接近奇异。现实中 $A$ 往往未知，要从录音本身把它估计出来，这叫**盲源分离**（例如独立成分分析）。',
          ]);

          const TT = 4, NS = 360;
          const tri = u => 2 * Math.abs(2 * (u - Math.floor(u + 0.5))) - 1;
          const s1f = t => (0.5 + 0.22 * Math.sin(2 * Math.PI * 0.35 * t)) * (Math.sin(2 * Math.PI * 1.1 * t) + 0.35 * Math.sin(2 * Math.PI * 2.7 * t + 1));
          const s2f = t => 0.6 * tri(4.2 * t) * (0.65 + 0.35 * Math.cos(2 * Math.PI * 0.6 * t));
          const TS = Array.from({ length: NS + 1 }, (_, i) => i / NS * TT);
          const S1 = TS.map(s1f), S2 = TS.map(s2f);
          const Z1 = gaussList(NS + 1, 7), Z2 = gaussList(NS + 1, 13);
          const SP = [[-3, 0], [3, 0]], MY = 1.0;
          let g = U.clamp(+ctx.state.g || 3.4, 0.05, 5), noisy = ctx.state.noisy !== false;
          let A, M1, M2, R1, R2, err = 0, cond = 1;
          const rms = a => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
          function calc() {
            const mics = [[-g / 2, MY], [g / 2, MY]];
            A = mics.map(m => SP.map(sp => 1 / Math.hypot(m[0] - sp[0], m[1] - sp[1])));
            const Ai = inv2(A);
            M1 = S1.map((v, i) => A[0][0] * v + A[0][1] * S2[i]);
            M2 = S1.map((v, i) => A[1][0] * v + A[1][1] * S2[i]);
            const sg = noisy ? 0.01 * Math.sqrt((rms(M1) ** 2 + rms(M2) ** 2) / 2) : 0;
            const N1 = M1.map((v, i) => v + sg * Z1[i]), N2 = M2.map((v, i) => v + sg * Z2[i]);
            R1 = N1.map((v, i) => Ai[0][0] * v + Ai[0][1] * N2[i]);
            R2 = N1.map((v, i) => Ai[1][0] * v + Ai[1][1] * N2[i]);
            const e = R1.map((v, i) => v - S1[i]).concat(R2.map((v, i) => v - S2[i]));
            err = rms(e) / rms(S1.concat(S2));
            const sv = sv2(A); cond = sv[0] / sv[1];
          }
          calc();
          const F = W.figure(fig, { title: '屋子里的两个人、两只话筒（示意）', legend: [['green', '声音 1'], ['accent', '声音 2'], ['violet', '录音']] });
          const top = new Plot(F.body, {
            xmin: -4, xmax: 4, ymin: -0.55, ymax: 1.55, height: 118, grid: false, axes: false,
            draw(p) {
              const c = C(), mics = [[-g / 2, MY], [g / 2, MY]], mx = Math.max(...A.flat());
              mics.forEach((m, i) => SP.forEach((sp, j) => p.seg(sp[0], sp[1], m[0], m[1], { color: j ? c.accent : c.green, width: 1.4, alpha: 0.15 + 0.6 * A[i][j] / mx, glow: false })));
              SP.forEach((sp, j) => {
                p.dot(sp[0], sp[1], { color: j ? c.accent : c.green, r: 8 });
                p.label('说话人 ' + (j + 1), sp[0], sp[1], { dy: 17, align: 'center', size: 11.5, color: j ? c.accent : c.green });
              });
              mics.forEach((m, i) => {
                p.seg(m[0], m[1], m[0], m[1] - 0.22, { color: c.violet, width: 2, glow: false });
                p.label('话筒 ' + (i + 1), m[0], m[1], { dy: -14, dx: i ? 8 : -8, align: i ? 'left' : 'right', size: 11, color: c.violet });
              });
            },
          });
          top.handle({ get: () => [g / 2, MY], set: X => { g = U.clamp(2 * X, 0.05, 5); sl.value = g; upd(); }, color: 'violet', r: 6, onEnd: () => { ctx.state.g = g; ctx.save(); } });
          const LANES = [[3.3, '话筒 1', 'violet'], [2.25, '话筒 2', 'violet'], [1.2, '分出的 1', 'green'], [0.15, '分出的 2', 'accent']];
          const HH = 0.46;
          const wave = new Plot(F.body, {
            xmin: -0.75, xmax: 4.05, ymin: -0.4, ymax: 3.85, height: 250, grid: false, axes: false,
            draw(p) {
              const c = C();
              const mk = Math.max(...M1.map(Math.abs), ...M2.map(Math.abs)) || 1;
              const lane = (y0, arr, k, col, o = {}) => p.path(TS.map((t, i) => [t, y0 + U.clamp(arr[i] * k, -HH, HH)]), Object.assign({ color: col, width: 1.6 }, o));
              LANES.forEach(([y0, lab, col]) => {
                p.seg(0, y0, TT, y0, { color: c.ink2, width: 1, alpha: 0.15, glow: false });
                p.label(lab, -0.08, y0, { align: 'right', size: 11, color: c[col] });
              });
              lane(3.3, M1, HH * 0.9 / mk, c.violet);
              lane(2.25, M2, HH * 0.9 / mk, c.violet);
              lane(1.2, S1, 0.55, Theme.a('green', 0.35), { width: 4, glow: false });
              lane(0.15, S2, 0.55, Theme.a('accent', 0.35), { width: 4, glow: false });
              lane(1.2, R1, 0.55, c.green);
              lane(0.15, R2, 0.55, c.accent);
              p.seg(0, 1.72, TT, 1.72, { color: c.ink2, width: 1, alpha: 0.3, dash: [3, 4], glow: false });
              p.label('× A⁻¹', TT, 1.72, { align: 'right', dy: -1, size: 11, color: c.muted, bg: true });
            },
          });
          const sl = W.slider({ label: '话筒间距', min: 0.05, max: 5, log: true, value: g, fmt: v => U.fmt(v, v < 1 ? 2 : 1) + ' 米', onInput: v => { g = v; upd(); }, onChange: () => { ctx.state.g = g; ctx.save(); } });
          const seg = W.seg([{ label: '1% 噪声', value: true }, { label: '没有噪声', value: false }], { value: noisy, onChange: v => { noisy = v; ctx.state.noisy = v; ctx.save(); upd(); } });
          F.controls.append(sl, seg);
          F.setCaption('上面两条紫线是录到的混合；下面两条是乘 $A^{-1}$ 分出来的，淡色宽线是原来的声音。也可以拖动话筒 2。');
          const ro = W.readouts(fig);
          const rd = W.readout('$\\det A$', { parent: ro });
          const rc = W.readout('误差放大倍数', { parent: ro });
          const re = W.readout('分离误差', { parent: ro });
          function upd() {
            calc();
            rd.set(U.fmt(det2(A), 4, { fixed: true }));
            rc.set(U.fmt(cond, 1, { fixed: true }) + ' 倍');
            re.set(err < 0.0005 ? '0%' : U.sig(err * 100, 2) + '%');
            top.request(); wave.request();
          }
          upd();
        },
      },

      /* ================= 7 讲解：误差会被放大（两节） ================= */
      {
        id: 'amplify', kind: 'lesson', title: '误差会被放大',
        render(body, ctx) {
          /* ---- 第一节：两条几乎平行的直线 ---- */
          const S1 = L.split(body);
          W.why(S1.text, { text: '真实的数据都带误差：卫星的伪距、测量员的读数、仪器的刻度。矩阵可逆、方程组能解——**可数据差一点点，解会差多少？**' });
          U.paras(S1.text, [
            '右图两条直线是两个方程，交点就是解。拖动第二条线上的{b|紫点}，相当于它右边的数差了一点 $\\delta$：交点跟着挪动。',
            '每个方程都有 $\\pm\\varepsilon$ 的误差，每条线就变成一条带子；解可能落在两条带子相交的{t|平行四边形}里（第五章的 DOP 说的也是它）。',
            '把夹角调小：两条线几乎平行，平行四边形被拉得又细又长——数据只差一点，交点能跑出很远。',
          ]);
          W.keybox(S1.text, {
            title: '误差放大', tex: '\\Delta\\vec x=A^{-1}\\Delta\\vec b,\\qquad|\\Delta\\vec x|\\le\\|A^{-1}\\|\\,|\\Delta\\vec b|',
            note: '$\\|A^{-1}\\|$ 是 $A^{-1}$ 最多能把一个向量拉长的倍数。两条线的夹角为 $\\varphi$ 时（右图），它等于 $1/(\\sqrt2\\sin\\frac\\varphi2)$：$\\varphi=60^\\circ$ 时约 1.4，$\\varphi=5^\\circ$ 时约 16。',
          });
          U.paras(S1.text, [
            '数值计算里更常用的是**条件数** $\\kappa=\\|A\\|\\,\\|A^{-1}\\|$，它管相对误差：数据错 1%，解最多错 $\\kappa$%。矩阵越接近奇异，$\\kappa$ 越大。',
          ]);

          let phi = 60, eps = 0.14, dl = 0;
          const rad = () => phi * Math.PI / 180;
          const Am = () => [[0, 1], [-Math.sin(rad()), Math.cos(rad())]];
          const solveAt = (c1, c2) => mv2(inv2(Am()), [c1, c2]);
          const F1 = W.figure(S1.fig, { title: '两个方程，两条直线', legend: [['blue', '方程'], ['accent', '解可能在的区域'], ['gold', '交点']] });
          const p1 = new Plot(F1.body, {
            xmin: -4.2, xmax: 4.2, ymin: -2.5, ymax: 2.5, equal: true, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), A = Am(), n2 = [A[1][0], A[1][1]], d2 = [Math.cos(rad()), Math.sin(rad())];
              const band = (n, dvec, c0) => {
                const L0 = 30, P = (k, s) => [n[0] * (c0 + s) + dvec[0] * k, n[1] * (c0 + s) + dvec[1] * k];
                p.poly([P(-L0, -eps), P(L0, -eps), P(L0, eps), P(-L0, eps)], { fill: Theme.a('blue', 0.13), stroke: false });
                const a = P(-L0, 0), b = P(L0, 0);
                p.seg(a[0], a[1], b[0], b[1], { color: c.blue, width: 2.2 });
              };
              band([0, 1], [1, 0], 0);
              band(n2, d2, dl);
              const ctr = solveAt(0, dl);
              const Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const w = solveAt(u * eps, dl + v * eps); return w; });
              p.poly(Q, { fill: Theme.a('accent', 0.3), color: c.accent, width: 1.4, glow: false });
              p.dot(0, 0, { color: c.gold, r: 4.5, alpha: 0.55 });
              if (Math.hypot(ctr[0], ctr[1]) > 0.05) p.vec(0, 0, ctr[0], ctr[1], { color: c.gold, width: 2, dash: [5, 4] });
              p.dot(ctr[0], ctr[1], { color: c.gold, r: 5.5 });
              p.label('方程 1', 3.7, 0, { dy: -12, align: 'right', size: 12, color: c.blue });
              const lp = [n2[0] * dl + d2[0] * 3.3, n2[1] * dl + d2[1] * 3.3];
              p.label('方程 2', lp[0], lp[1], { dx: -6, dy: -13, align: 'right', size: 12, color: c.blue });
              if (Math.abs(ctr[0]) > 4.1 || Math.abs(ctr[1]) > 2.4) p.labelPx('交点跑出了画面', p.W / 2, p.H - 18, { align: 'center', size: 12.5, color: c.gold, bg: true });
            },
          });
          const hp = () => { const A = Am(), n2 = [A[1][0], A[1][1]], d2 = [Math.cos(rad()), Math.sin(rad())]; return [n2[0] * dl + d2[0] * 2.2, n2[1] * dl + d2[1] * 2.2]; };
          p1.handle({ get: hp, color: 'violet', label: 'δ', set: (x, y) => { const A = Am(); dl = U.clamp(A[1][0] * x + A[1][1] * y, -0.4, 0.4); upd1(); } });
          const sA = W.slider({ label: '夹角 $\\varphi$', min: 2, max: 90, step: 1, value: phi, fmt: v => v + '°', onInput: v => { phi = v; upd1(); } });
          const sE = W.slider({ label: '误差 $\\varepsilon$', min: 0.04, max: 0.3, step: 0.01, value: eps, color: 'accent', onInput: v => { eps = v; upd1(); } });
          F1.controls.append(sA, sE);
          const ro1 = W.readouts(S1.fig);
          const r1d = W.readout('$\\det A$', { parent: ro1, color: 'blue' });
          const r1n = W.readout('$\\|A^{-1}\\|$', { parent: ro1, color: 'accent' });
          const r1m = W.readout('交点移动 ÷ $\\delta$', { parent: ro1, color: 'gold' });
          const r1r = W.readout('误差区最长 ÷ $\\varepsilon$', { parent: ro1, color: 'accent' });
          function upd1() {
            const A = Am(), sv = sv2(A);
            r1d.set(U.fmt(det2(A), 3, { fixed: true }));
            r1n.set(U.fmt(1 / sv[1], 1, { fixed: true }));
            const m = solveAt(0, 1);
            r1m.set(U.fmt(Math.hypot(m[0], m[1]), 1, { fixed: true }));
            const a = solveAt(eps, eps), b = solveAt(eps, -eps);
            r1r.set(U.fmt(Math.max(Math.hypot(a[0], a[1]), Math.hypot(b[0], b[1])) / eps, 1, { fixed: true }));
            if (phi <= 10) ctx.award('a7-cond');
            p1.request();
          }
          upd1();

          /* ---- 第二节：终章的数据 ---- */
          const S2 = L.split(body);
          U.paras(S2.text, [
            '**终极问题**：终章的 5 颗卫星。伪距的真值有很多位小数；只取到 1 米（以千公里为单位的第 6 位小数），每个伪距最多差 ' + U.fmt(GPS_1M.dr, 2, { fixed: true }) + ' 米。',
            '用这组四舍五入过的伪距去解 $4\\times4$ 方程组，位置偏了 **' + U.fmt(GPS_1M.dx, 0) + ' 米**，钟差折成距离偏了 ' + U.fmt(GPS_1M.db, 0) + ' 米（`LA.GPS.solve` 实时算）。误差被放大了一百多倍。',
            '右图换不同的精度看看：每多保留一位，位置误差也大约小十倍——放大倍数几乎不变，它是矩阵自己的性质。',
            '所以 GPS 要把时间测得极准：1 纳秒的计时误差，就是 0.3 米的距离误差。卫星也要在天上散开（第五章），矩阵才不会接近奇异。',
          ]);
          const LEV = [3, 4, 5, 6, 7, 8].map((dec, i) => Object.assign({ dec, label: ['1 千米', '100 米', '10 米', '1 米', '10 厘米', '1 厘米'][i] }, gpsRound(dec)));
          let li = 3;
          const LG = v => Math.log10(Math.max(1e-4, v));
          const YB = -3.2;
          const F2 = W.figure(S2.fig, { title: '伪距取到几位，位置差多少', legend: [['violet', '伪距的误差'], ['accent', '位置的误差']] });
          const p2 = new Plot(F2.body, {
            xmin: -1.05, xmax: 6.1, ymin: -3.9, ymax: 5.4, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C();
              const TK = [[-3, '1 毫米'], [-2, '1 厘米'], [-1, '10 厘米'], [0, '1 米'], [1, '10 米'], [2, '100 米'], [3, '1 千米'], [4, '10 千米'], [5, '100 千米']];
              TK.forEach(([y, s]) => {
                p.seg(-0.1, y, 6, y, { color: c.ink2, width: 1, alpha: 0.1, glow: false });
                p.label(s, -0.14, y, { align: 'right', size: 10.5, color: c.muted });
              });
              LEV.forEach((L0, i) => {
                const on = i === li, al = on ? 1 : 0.42;
                p.group(al, () => {
                  p.rect(i + 0.16, YB, 0.3, LG(L0.dr) - YB, { fill: Theme.a('violet', 0.6), color: c.violet, width: 1, glow: false });
                  p.rect(i + 0.54, YB, 0.3, LG(L0.dx) - YB, { fill: Theme.a('accent', 0.6), color: c.accent, width: 1, glow: false });
                });
                p.label(L0.label, i + 0.5, YB, { dy: 13, align: 'center', size: 11, color: on ? c.ink : c.muted });
                if (on) {
                  p.label(U.sig(L0.dr, 2) + ' m', i + 0.31, LG(L0.dr), { dy: -10, align: 'center', size: 11, mono: true, color: c.violet, bg: true });
                  p.label(U.sig(L0.dx, 2) + ' m', i + 0.69, LG(L0.dx), { dy: -10, align: 'center', size: 11, mono: true, color: c.accent, bg: true });
                }
              });
            },
          });
          p2.pointer({ down: x => { const i = Math.floor(x); if (i >= 0 && i < LEV.length) { li = i; segL.value = i; ctx.award('a7-cond'); upd2(); } } });
          const segL = W.seg(LEV.map((L0, i) => ({ label: L0.label, value: i })), { value: li, onChange: v => { li = v; ctx.award('a7-cond'); upd2(); } });
          F2.controls.append(segL);
          F2.setCaption('纵轴是对数刻度：每一格差 10 倍。点柱子或下面的按钮换精度。');
          const ro2 = W.readouts(S2.fig);
          const r2a = W.readout('伪距最多差', { parent: ro2, color: 'violet' });
          const r2b = W.readout('位置偏了', { parent: ro2, color: 'accent' });
          const r2c = W.readout('钟差偏了（折成距离）', { parent: ro2, color: 'gold' });
          const r2d = W.readout('放大倍数', { parent: ro2 });
          function upd2() {
            const L0 = LEV[li];
            r2a.set(U.sig(L0.dr, 3) + ' 米');
            r2b.set(U.sig(L0.dx, 3) + ' 米');
            r2c.set(U.sig(L0.db, 3) + ' 米');
            r2d.set(U.fmt(L0.dx / L0.dr, 0) + ' 倍');
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 8 应用：反推震源 ================= */
      {
        id: 'quake', kind: 'world', tag: '地震学', title: '反推震源',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '地震发生在地下，谁也看不见。我们手里只有各个地震台记下的**到达时刻**。',
            '已知震源和发震时刻，算出地震波何时到达各台站，叫"正问题"——容易。反过来，由到达时刻推出震源，叫"反问题"——难，因为距离 $\\sqrt{(x-x_i)^2+(y-y_i)^2}$ 不是一次的。',
            '1910 年，德国的盖革（Ludwig Geiger）提出一个办法：先猜一个位置；在猜测点附近，把每个台站的方程"拉直"成一次方程；解这个线性方程组，得到一个修正量，挪过去。再拉直、再修正——几次就收敛。',
            '右图三个台站（示意数据，波速取 6 km/s）。未知数有三个：震中的 $x$、$y$，还有发震时刻 $t_0$——它和 GPS 里手机的钟差一模一样。{b|紫色的圆}是按当前的 $t_0$ 推算出的各台站到震中的距离。',
            '拖动{x|金色}的猜测点，然后按"修正一次"，看三个圆怎样收拢到一点。',
            '这里的线性代数：每一步都解一个 $3\\times3$ 方程组 $J\\,\\Delta=\\vec r$。$\\vec r$ 是"测到的到达时刻 − 按猜测算出的"，$J$ 的每一行说明这个台站的到达时刻对 $x$、$y$、$t_0$ 有多敏感，$\\Delta=J^{-1}\\vec r$ 就是修正量。',
          ]);
          W.callout(text, { kind: 'note', title: '猜得太离谱会怎样', text: '"拉直"只在猜测点附近才准。猜得太远，修正量可能把你带向别处，甚至越走越远——所以每一步最多挪 15 千米，实际的程序也会想办法先给一个靠谱的初值。三个台站排成一条线时，$J$ 接近奇异，定位就很不准：又是第五章的 DOP。' });

          const ST = [[8, 6], [78, 14], [36, 62]], EP = [47, 27], VV = 6, STEP = 15;
          const TA = ST.map(s => Math.round(Math.hypot(s[0] - EP[0], s[1] - EP[1]) / VV * 100) / 100);
          const BOX = [-6, 96, -6, 76];
          const t0Best = (x, y) => ST.reduce((a, s, i) => a + TA[i] - Math.hypot(x - s[0], y - s[1]) / VV, 0) / ST.length;
          const START = [84, 66];
          let g = [START[0], START[1], t0Best(START[0], START[1])], path = [g.slice()], it = 0, lastMove = 0;
          let solved = false, warned = false;
          const resid = q => ST.map((s, i) => TA[i] - (q[2] + Math.hypot(q[0] - s[0], q[1] - s[1]) / VV));
          function step() {
            const J = [], r = resid(g);
            ST.forEach(s => { const d = Math.max(1e-6, Math.hypot(g[0] - s[0], g[1] - s[1])); J.push([(g[0] - s[0]) / (VV * d), (g[1] - s[1]) / (VV * d), 1]); });
            const D = LA.solve(J, r);
            if (!D) return;
            const L0 = Math.hypot(D[0], D[1]), k = L0 > STEP ? STEP / L0 : 1;
            const nx = U.clamp(g[0] + k * D[0], BOX[0], BOX[1]), ny = U.clamp(g[1] + k * D[1], BOX[2], BOX[3]);
            lastMove = Math.hypot(nx - g[0], ny - g[1]);
            g = [nx, ny, g[2] + k * D[2]];
            path.push(g.slice()); it++;
          }
          const F = W.figure(fig, { title: '三个地震台（示意）', legend: [['gold', '猜测的震中'], ['violet', '推算的距离']] });
          const p = new Plot(F.body, {
            xmin: BOX[0], xmax: BOX[1], ymin: BOX[2], ymax: BOX[3], equal: true, height: 360, grid: true, axes: false,
            draw(p) {
              const c = C();
              ST.forEach((s, i) => {
                const r = VV * (TA[i] - g[2]);
                if (r > 0) p.circle(s[0], s[1], r, { color: c.violet, width: 1.6, alpha: 0.75 });
              });
              if (path.length > 1) p.path(path.map(q => [q[0], q[1]]), { color: c.gold, width: 1.4, dash: [4, 4], alpha: 0.7 });
              path.slice(0, -1).forEach(q => p.dot(q[0], q[1], { color: c.gold, r: 2.6, alpha: 0.6, glow: false }));
              ST.forEach((s, i) => {
                const X = p.X(s[0]), Y = p.Y(s[1]);
                p.px(cx => { cx.beginPath(); cx.moveTo(X, Y - 8); cx.lineTo(X + 7.5, Y + 5.5); cx.lineTo(X - 7.5, Y + 5.5); cx.closePath(); cx.fillStyle = c.ink; cx.fill(); });
                p.label('台站 ' + (i + 1) + ' · ' + U.fmt(TA[i], 2, { fixed: true }) + ' s', s[0], s[1], { dy: 18, align: 'center', size: 11, color: c.ink2, bg: true });
              });
              if (solved) {
                p.label('★ 震中', EP[0], EP[1], { dx: 10, dy: -12, size: 12, color: c.ink, bg: true });
              }
              p.labelPx('千米', p.W - 10, 14, { align: 'right', size: 10.5, color: c.muted });
            },
          });
          p.handle({
            get: () => [g[0], g[1]], color: 'gold',
            set: (x, y) => { const nx = U.clamp(x, BOX[0] + 1, BOX[1] - 1), ny = U.clamp(y, BOX[2] + 1, BOX[3] - 1); g = [nx, ny, t0Best(nx, ny)]; path = [g.slice()]; it = 0; lastMove = 0; upd(); },
          });
          const stepB = W.btn('修正一次', () => { step(); upd(); }, { kind: 'primary', small: true, icon: 'step' });
          const resetB = W.btn('从头再猜', () => { g = [START[0], START[1], t0Best(START[0], START[1])]; path = [g.slice()]; it = 0; lastMove = 0; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(stepB, resetB);
          F.setCaption('三角形是台站，旁边是测到的到达时刻（从某个参考时刻算起）。猜测点每挪一次，留下一个小点。');
          const ro = W.readouts(fig);
          const rn = W.readout('修正次数', { parent: ro });
          const rr = W.readout('最大残差', { parent: ro, color: 'violet' });
          const rm = W.readout('这一步挪了', { parent: ro, color: 'gold' });
          const rt = W.readout('发震时刻 $t_0$', { parent: ro, color: 'gold' });
          function upd() {
            const r = resid(g), mr = Math.max(...r.map(Math.abs));
            rn.set(String(it));
            rr.set(U.fmt(mr, 3, { fixed: true }) + ' s');
            rm.set(it ? U.fmt(lastMove, 2, { fixed: true }) + ' km' : '—');
            rt.set(U.fmt(Math.abs(g[2]) < 0.005 ? 0 : g[2], 2, { fixed: true }) + ' s');
            if (!solved && it > 0 && mr < 0.006) {
              solved = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '收敛了', text: '修正了 ' + it + ' 次，三个圆交于一点：震中在 (' + U.fmt(g[0], 1) + ', ' + U.fmt(g[1], 1) + ') 千米，发震时刻 $t_0\\approx' + U.fmt(g[2], 2) + '$ 秒。每一步都只是解一个线性方程组。' }));
            } else if (!solved && !warned && it >= 10) {
              warned = true;
              more(ctx, text, W.callout(null, { kind: 'think', title: '走偏了', text: '修正了 10 次还没收拢：猜测点离真正的震中太远，"拉直"的方程不准。把金点拖到三个台站之间，再试一次。' }));
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 趣题：灯光谜题（Lights Out） ================= */
      {
        id: 'puzzle', kind: 'puzzle', title: '灯光谜题',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1995 年，Tiger Electronics 推出一款掌上游戏 Lights Out（"熄灯"）：$5\\times5$ 个按钮，按一下，它和上下左右的邻居同时翻转——亮的灭、灭的亮。目标是把灯全部关掉。',
            '先在右图 $3\\times3$ 的小棋盘上试试。',
            '两个观察：按两次等于没按；按的先后次序不影响结果。所以每个按钮只有"按"或"不按"——9 个未知数，每个取 0 或 1。',
            '每盏灯一个方程：自己和邻居里一共按了几下，奇偶要和它现在亮不亮相同。这是一个 $9\\times9$ 的线性方程组，只不过算术是"模 2"的：$1+1=0$。',
            '消元照样能做（加法换成"相同得 0、不同得 1"）。按"提示"，电脑就解这个方程组，标出该按哪几个。',
            '$3\\times3$ 的矩阵满秩（秩 9），所以任何局面都关得掉，而且关法唯一。$5\\times5$ 呢？',
          ]);
          W.quiz(text, {
            q: '$5\\times5$ 的棋盘上只亮着左上角一盏灯。能把它关掉吗？',
            options: ['能，按几下就行', '不能'], answer: 1, cols: 2,
            explain: '$5\\times5$ 的 $25\\times25$ 矩阵秩只有 23：只有 $2^{23}$ 种局面——全部局面的四分之一——关得掉。1998 年，安德森和费尔（Anderson & Feil）在《数学杂志》上用线性代数证明了这一点，还算出每个关得掉的局面恰有 4 种关法。右图已经摆好这个局面，按"提示"看看。',
            onResult: () => { setN(5); lit.fill(0); lit[0] = 1; presses = 0; hint = null; upd(); },
          });

          let n = 3, lit = new Uint8Array(9), presses = 0, hint = null;
          const neigh = (i, j) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && a < n && b >= 0 && b < n);
          function press(i, j) { neigh(i, j).forEach(([a, b]) => { lit[a * n + b] ^= 1; }); }
          /** 模 2 消元：返回 { rank, x（最少按键的解）或 null } */
          function solve2() {
            const N = n * n, M = [];
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
              const row = new Uint8Array(N + 1);
              neigh(i, j).forEach(([a, b]) => { row[a * n + b] = 1; });
              row[N] = lit[i * n + j];
              M.push(row);
            }
            const piv = [];
            let r = 0;
            for (let c = 0; c < N && r < N; c++) {
              let q = -1;
              for (let k = r; k < N; k++) if (M[k][c]) { q = k; break; }
              if (q < 0) continue;
              [M[r], M[q]] = [M[q], M[r]];
              for (let k = 0; k < N; k++) if (k !== r && M[k][c]) for (let j = c; j <= N; j++) M[k][j] ^= M[r][j];
              piv.push(c); r++;
            }
            for (let k = r; k < N; k++) if (M[k][N]) return { rank: r, x: null };
            const free = [];
            for (let c = 0, pi = 0; c < N; c++) { if (piv[pi] === c) pi++; else free.push(c); }
            let best = null, bw = Infinity;
            for (let mask = 0; mask < (1 << free.length); mask++) {
              const x = new Uint8Array(N);
              free.forEach((c, k) => { x[c] = (mask >> k) & 1; });
              for (let k = r - 1; k >= 0; k--) {
                const c = piv[k];
                let v = M[k][N];
                for (let j = c + 1; j < N; j++) if (M[k][j] && x[j]) v ^= 1;
                x[c] = v;
              }
              const w = x.reduce((s, v) => s + v, 0);
              if (w < bw) { bw = w; best = x; }
            }
            return { rank: r, x: best };
          }
          function setN(k) { if (k === n) return; n = k; lit = new Uint8Array(n * n); presses = 0; hint = null; seg.value = k; p.setView(-0.1, n + 0.1, -0.1, n + 0.1); }
          function scramble() {
            lit.fill(0);
            const r = rng(Date.now() % 100000);
            for (let k = 0; k < n * n; k++) if (r() < 0.5) press(Math.floor(k / n), k % n);
            if (!lit.some(v => v)) press(Math.floor(n / 2), Math.floor(n / 2));
            presses = 0; hint = null; upd();
          }
          const F = W.figure(fig, { title: '熄灯', legend: [['gold', '亮着的灯'], ['violet', '提示：该按的']] });
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 3.1, ymin: -0.1, ymax: 3.1, equal: true, height: 320, grid: false, axes: false, cursor: 'pointer',
            draw(p) {
              const c = C(), cs = Math.abs(p.sx(1));
              for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                const on = lit[i * n + j], X = p.X(j) + cs * 0.07, Y = p.Y(n - i) + cs * 0.07, w = cs * 0.86;
                p.px(g => {
                  g.beginPath();
                  const rr = Math.min(10, w * 0.18);
                  g.moveTo(X + rr, Y); g.arcTo(X + w, Y, X + w, Y + w, rr); g.arcTo(X + w, Y + w, X, Y + w, rr); g.arcTo(X, Y + w, X, Y, rr); g.arcTo(X, Y, X + w, Y, rr); g.closePath();
                  if (on) { g.shadowColor = Theme.a('gold', 0.6); g.shadowBlur = 18; }
                  g.fillStyle = on ? c.gold : Theme.a(c.ink, 0.08);
                  g.fill();
                  g.shadowBlur = 0;
                  if (hint && hint[i * n + j]) { g.lineWidth = 3; g.strokeStyle = c.violet; g.stroke(); }
                });
              }
            },
          });
          p.pointer({
            down: (x, y) => {
              const j = Math.floor(x), i = n - 1 - Math.floor(y);
              if (i < 0 || i >= n || j < 0 || j >= n) return;
              press(i, j); presses++;
              if (hint) { hint[i * n + j] ^= 1; if (!hint.some(v => v)) hint = null; }
              upd();
              if (!lit.some(v => v)) ctx.toast('全部熄灭！按了 ' + presses + ' 下');
            },
          });
          const seg = W.seg([{ label: '3×3', value: 3 }, { label: '5×5', value: 5 }], { value: 3, onChange: v => { setN(v); scramble(); } });
          const mixB = W.btn('打乱', () => scramble(), { small: true, icon: 'refresh' });
          const hintB = W.btn('提示：解方程', () => { const s = solve2(); hint = s.x ? Array.from(s.x) : null; if (!s.x) ctx.toast('无解：这个局面关不掉'); upd(); }, { small: true, kind: 'primary', icon: 'hint' });
          F.controls.append(seg, mixB, hintB);
          F.setCaption('点格子就是按下它。紫框是解方程得到的按法（按过之后紫框会消失）。');
          const ro = W.readouts(fig);
          const rl = W.readout('亮着的灯', { parent: ro, color: 'gold' });
          const rp = W.readout('按了', { parent: ro });
          const rk = W.readout('方程组的秩', { parent: ro });
          const rs = W.readout('这个局面', { parent: ro, color: 'violet' });
          function upd() {
            const s = solve2();
            rl.set(String(lit.reduce((a, v) => a + v, 0)));
            rp.set(presses + ' 下');
            rk.set(s.rank + ' / ' + n * n);
            rs.set(!lit.some(v => v) ? '已全灭' : s.x ? '关得掉（最少 ' + s.x.reduce((a, v) => a + v, 0) + ' 下）' : '关不掉');
            p.request();
          }
          scramble();
        },
      },

      /* ================= 10 高观点：方程比未知数多 ================= */
      {
        id: 'overdet', kind: 'deep', title: '方程比未知数多',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '多出来的方程', text: '手机常常同时看到 8 到 12 颗卫星：方程比未知数多，每个又带一点误差，**它们不再有公共解**。还能"倒回去"吗？' });
          U.paras(text, [
            '右图 5 条直线是 5 个测量（2 个未知数），各差一点点，围出一个小区域，没有一点同时在 5 条线上。',
            '那就退一步：找一个点，让所有方程"错得最少"。每条线的误差是点到线的距离，画成{t|一个小正方形}；让这些正方形的**面积之和**最小——这就是**最小二乘法**。1805 年勒让德发表了它，高斯说自己 1795 年就在用。',
            '拖动{x|金点}，看正方形的面积和怎样变；按"最小二乘"，跳到最好的那一点。',
            '怎样算？把 $A\\vec x=\\vec b$（这里 $A$ 是 $5\\times2$ 的）两边同乘 $A^{\\mathsf T}$（$A$ 的行和列对调，叫转置）：$$A^{\\mathsf T}A\\,\\cx{\\hat x}=A^{\\mathsf T}\\cb{\\vec b}.$$$A^{\\mathsf T}A$ 是一个 $2\\times2$ 的方阵，只要它可逆，$\\cx{\\hat x}=(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}\\cb{\\vec b}$——还是"倒回去"。',
            '为什么这样得到的正是面积和最小的点？这是卷三《最近》的主题：投影。',
          ]);

          const NRM = [12, 52, 96, 133, 168].map(dg => [Math.cos(dg * Math.PI / 180), Math.sin(dg * Math.PI / 180)]);
          const XT = [0.35, 0.25];
          let seed = 3, sc = 0.32, P = [-1.3, 1.05], tw = null, z = gaussList(5, seed), b = [], xh = [0, 0], shown = false;
          function calc() {
            b = NRM.map((nv, i) => nv[0] * XT[0] + nv[1] * XT[1] + sc * z[i]);
            const AtA = [[0, 0], [0, 0]], Atb = [0, 0];
            NRM.forEach((nv, i) => { for (let r = 0; r < 2; r++) { Atb[r] += nv[r] * b[i]; for (let k = 0; k < 2; k++) AtA[r][k] += nv[r] * nv[k]; } });
            xh = mv2(inv2(AtA), Atb);
          }
          const ssq = q => NRM.reduce((s, nv, i) => { const r = nv[0] * q[0] + nv[1] * q[1] - b[i]; return s + r * r; }, 0);
          calc();
          const F = W.figure(fig, { title: '5 个方程，2 个未知数', legend: [['blue', '方程'], ['accent', '误差的平方'], ['gold', '你选的点']] });
          const p = new Plot(F.body, {
            xmin: -2.9, xmax: 2.9, ymin: -2.05, ymax: 2.05, equal: true, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C();
              NRM.forEach((nv, i) => {
                const d = [-nv[1], nv[0]], o = [nv[0] * b[i], nv[1] * b[i]];
                p.seg(o[0] - d[0] * 9, o[1] - d[1] * 9, o[0] + d[0] * 9, o[1] + d[1] * 9, { color: c.blue, width: 1.8, alpha: 0.85 });
              });
              NRM.forEach((nv, i) => {
                const r = nv[0] * P[0] + nv[1] * P[1] - b[i], Fp = [P[0] - r * nv[0], P[1] - r * nv[1]];
                const d = [-nv[1] * Math.abs(r), nv[0] * Math.abs(r)];
                p.poly([P, Fp, [Fp[0] + d[0], Fp[1] + d[1]], [P[0] + d[0], P[1] + d[1]]], { fill: Theme.a('accent', 0.16), color: Theme.a('accent', 0.7), width: 1, glow: false });
                p.seg(P[0], P[1], Fp[0], Fp[1], { color: c.accent, width: 1.6 });
              });
              if (shown) {
                p.circle(xh[0], xh[1], 0.09, { color: c.gold, width: 2 });
                p.label('最小二乘解', xh[0], xh[1], { dx: 12, dy: 14, size: 11.5, color: c.gold, bg: true });
              }
            },
          });
          p.handle({ get: () => P, set: (x, y) => { if (tw) { tw.stop(); tw = null; } P = [U.clamp(x, -2.7, 2.7), U.clamp(y, -1.9, 1.9)]; upd(); }, color: 'gold' });
          const sl = W.slider({ label: '测量误差', min: 0.05, max: 0.6, step: 0.01, value: sc, color: 'accent', onInput: v => { sc = v; calc(); upd(); } });
          const reB = W.btn('再测一次', () => { seed++; z = gaussList(5, seed); calc(); upd(); }, { small: true, icon: 'refresh' });
          const lsB = W.btn('最小二乘', () => {
            shown = true;
            if (tw) tw.stop();
            const P0 = P.slice();
            tw = U.tween(800, e => { P = [U.lerp(P0[0], xh[0], e), U.lerp(P0[1], xh[1], e)]; upd(); }, () => { tw = null; P = xh.slice(); upd(); }, U.smoother);
          }, { small: true, kind: 'primary' });
          F.controls.append(sl, reB, lsB);
          const ro = W.readouts(fig);
          W.readout('方程 / 未知数', { parent: ro, value: '5 / 2' });
          const ry = W.readout('你的误差平方和', { parent: ro, color: 'accent' });
          const rb = W.readout('最小的误差平方和', { parent: ro, color: 'gold' });
          function upd() {
            ry.set(U.fmt(ssq(P), 4, { fixed: true }));
            rb.set(shown ? U.fmt(ssq(xh), 4, { fixed: true }) : '?');
            F.setCaption(shown ? '金圈是最小二乘解：它不在任何一条线上，却让 5 个误差的平方和最小。' : '拖动金点，让朱色正方形的面积和尽量小。');
            p.request();
          }
          upd();
        },
      },

      SC_PINV,

      /* ================= 11 挑战：倒回去练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '倒回去练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '七道题：逆矩阵、高斯—若尔当求逆、秩、零空间、解的个数、误差，最后回到 GPS。',
            '每道题第一次就答对，记一分：七分 ✦✦✦，六分 ✦✦，其余 ✦。',
          ]);
          const DUP = (() => {
            const sv = GPS.sats.map(s => s.slice()), rv = GPS.rho.slice();
            sv[2] = sv[0].slice(); rv[2] = rv[0];
            const L0 = GPS.linear(sv, rv);
            return L0.A.map((r, i) => [...r, L0.y[i]]);
          })();
          const QGJ = [[1, 1, 1], [0, 1, 2], [1, 2, 4]], QGJ_RUN = gjRecord(QGJ);
          const QCN = [[1, 0, 2, 0, -1], [0, 1, -1, 0, 3], [0, 0, 0, 1, 2]];
          const QS = [
            { kind: 'num', fig: 'inv2', label: '$A^{-1}$ 右上角 =', ansText: '$-3$', placeholder: '如 -2', view: [-1.2, 5.2, -1.6, 2.6], q: '$A=\\begin{bmatrix}4&3\\\\1&1\\end{bmatrix}$。$A^{-1}$ **右上角**的那个数是多少？', ans: -3, hint: '行列式 $4\\cdot1-3\\cdot1=1$；对调对角线，另两个数变号。', sol: '$\\det A=1$，$A^{-1}=\\begin{bmatrix}1&-3\\\\-1&4\\end{bmatrix}$，右上角是 $-3$。右图：$A^{-1}$ 把 $A$ 的两列送回 î、ĵ。' },
            { kind: 'num', fig: 'gj3', label: '$A^{-1}$ 正中间 =', ansText: '$3$', placeholder: '如 5', q: '用高斯—若尔当法求 $A=' + LA.texMat(QGJ) + '$ 的逆。$A^{-1}$ **正中间**（第 2 行第 2 列）的数是多少？', ans: QGJ_RUN.inv[1][1], hint: '写出 $[A\\mid I]$，先 $R_3\\to R_3-R_1$、$R_3\\to R_3-R_2$，左半成了上三角；再自下而上消去主元上方的数。', sol: '$[A\\mid I]$ 依次做 ' + QGJ_RUN.steps.slice(1).map(st => '$' + opTex(st.op) + '$').join('、') + '，得到 $$' + augIT(QGJ_RUN.steps[QGJ_RUN.steps.length - 1].M) + '$$所以 $A^{-1}=' + LA.texMat(QGJ_RUN.inv) + '$，正中间是 $3$。验算：$A$ 的第二行 $(0,1,2)$ 乘 $A^{-1}$ 的第二列 $(-2,3,-1)$，得 $3-2=1$。' },
            { kind: 'mc', fig: 'rank3', q: '矩阵 $\\begin{bmatrix}1&2&0\\\\2&4&1\\\\1&2&1\\end{bmatrix}$ 的秩是多少？（看右图的三列）', options: ['1', '2', '3'], answer: 1, cols: 3, explain: '第二列正好是第一列的 2 倍，第三列不在它们的方向上：只有两列线性无关，输出是一张平面，秩为 2。' },
            { kind: 'num', fig: 'cn', label: '$\\dim N(A)=$', ansText: '$2$', placeholder: '如 1', q: '$3\\times5$ 的矩阵 $A$ 化成行最简形 $R=' + LA.texMat(QCN) + '$。零空间 $N(A)$ 是几维的？', ans: 2, hint: '数一数主元列：其余的列对应自由变量，每个自由变量给 $N(A)$ 一个基向量。', sol: '主元在第 1、2、4 列，$\\operatorname{rank}A=3$；自由变量 $x_3$、$x_5$，所以 $\\dim N(A)=5-3=2$。基：$x_3=1,x_5=0$ 得 $(-2,1,1,0,0)$；$x_3=0,x_5=1$ 得 $(1,-3,0,-2,1)$。又 $\\dim C(A)=3$，列空间是整个 $\\mathbb R^3$：每个 $\\vec b$ 都有解（而且有无穷多个）。' },
            { kind: 'mc', fig: 'none2', view: [-1.5, 4.5, -1, 6.6], q: '$\\begin{bmatrix}1&2\\\\2&4\\end{bmatrix}\\cx{\\vec x}=\\cb{\\begin{bmatrix}3\\\\5\\end{bmatrix}}$ 有几个解？', options: ['唯一解', '无解', '无穷多解'], answer: 1, cols: 3, explain: '两列都在直线 $y=2x$ 上，输出只有这条线。$\\vec b=(3,5)$ 不满足 $5=2\\times3$，不在线上：无解。（若 $\\vec b=(3,6)$，就有无穷多解。）' },
            { kind: 'mc', fig: 'cond', q: '下面四个矩阵（右图画出了各自的两个方程），哪一个解方程时最怕数据误差？', options: ['$\\begin{bmatrix}1&0\\\\0&1\\end{bmatrix}$', '$\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix}$', '$\\begin{bmatrix}1&1\\\\1&1.02\\end{bmatrix}$', '$\\begin{bmatrix}3&0\\\\0&0.5\\end{bmatrix}$'], answer: 2, cols: 2, explain: '$\\begin{bmatrix}1&1\\\\1&1.02\\end{bmatrix}$ 的两个方程几乎平行（行列式只有 0.02），$\\|A^{-1}\\|$ 约为 100：数据差 0.01，解可能差 1。' },
            { kind: 'mc', fig: 'gps', q: '终章里，假如第 3 颗卫星的位置和伪距与第 1 颗完全相同（数据重复了），$4\\times4$ 方程组会怎样？', options: ['仍有唯一解，只是不太准', '有一行变成全 0：秩小于 4，解不唯一', '行列式变大，定位更准'], answer: 1, explain: '"第 3 个方程减第 1 个"变成了 $0=0$：右图那一行全是 0。只剩 3 个有用的方程、4 个未知数，秩至多为 3——有无穷多组解，定不了位。多一颗卫星，必须是**真正不同**的一颗。' },
          ];
          let qi = 0, score = 0, revealed = false;
          const view = { yaw: -0.6, pitch: 0.35 };
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -3.2, xmax: 3.2, ymin: -2.4, ymax: 2.4, equal: true, height: 380, grid: false, axes: false,
            draw(p) {
              const c = C(), fk = QS[qi].fig;
              if (fk === 'gj3') {
                const Mx = revealed ? QGJ_RUN.steps[QGJ_RUN.steps.length - 1].M : QGJ_RUN.steps[0].M;
                p.labelPx(revealed ? '[ I | A⁻¹ ]' : '[ A | I ]', p.W / 2, 26, { align: 'center', size: 12.5, color: c.muted });
                p.texPx('qGJ', augIT(Mx), p.W / 2, p.H / 2, { size: 20 });
                if (revealed) p.labelPx('左半化成了 I，右半就是 A⁻¹', p.W / 2, p.H - 24, { align: 'center', size: 12.5, color: c.gold, bg: true });
              } else if (fk === 'cn') {
                const hot = j => revealed && [0, 1, 3].includes(j);
                const rows = QCN.map(r => r.map((v, j) => (hot(j) ? '\\cb{' + LA.texNum(v) + '}' : revealed ? '\\ct{' + LA.texNum(v) + '}' : LA.texNum(v))).join(' & ')).join(' \\\\ ');
                p.texPx('qCN', 'R=\\left[\\begin{array}{ccccc}' + rows + '\\end{array}\\right]', p.W / 2, p.H / 2 - 6, { size: 20 });
                p.labelPx(revealed ? '紫：主元列（3 个）  朱：自由变量 x₃、x₅' : '哪几列有主元？', p.W / 2, p.H / 2 + 62, { align: 'center', size: 12.5, color: revealed ? c.ink : c.muted, bg: revealed });
              } else if (fk === 'inv2') {
                const A = [[4, 3], [1, 1]], M = revealed ? I2 : A;
                LA.grid(p, I2, { color: c.ink2, alpha: 0.08, axes: false });
                LA.grid(p, M, { alpha: 0.4 });
                LA.basis(p, M);
                if (revealed) {
                  const Ai = inv2(A);
                  p.vec(0, 0, A[0][0], A[1][0], { color: c.green, width: 1.6, alpha: 0.45, dash: [5, 4] });
                  p.vec(0, 0, A[0][1], A[1][1], { color: c.accent, width: 1.6, alpha: 0.45, dash: [5, 4] });
                  p.texPx('qA', 'A^{-1}=' + LA.texMat(Ai, { color: true }), 14, 12, { ax: 0, ay: 0, size: 15, bg: true });
                } else p.texPx('qA', 'A=' + LA.texMat(A, { color: true }), 14, 12, { ax: 0, ay: 0, size: 15, bg: true });
              } else if (fk === 'rank3') {
                const cam = LA.camFit(p, view, { fit: 2.6 });
                const M = [[1, 2, 0], [2, 4, 1], [1, 2, 1]];
                const s = 0.55, cols = [0, 1, 2].map(j => [M[0][j] * s, M[1][j] * s, M[2][j] * s]);
                LA.axes3(p, cam, { len: 2.2, alpha: 0.28 });
                if (revealed) {
                  const u = LA.scale(cols[0], 1 / LA.norm(cols[0])), w0 = LA.sub(cols[2], LA.scale(u, LA.dot(u, cols[2]))), w = LA.scale(w0, 1 / LA.norm(w0)), R = 2.4;
                  LA.poly3(p, cam, [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => LA.add(LA.scale(u, a * R), LA.scale(w, b * R))), { fill: c.blue, fillAlpha: 0.14, color: Theme.a('blue', 0.5), width: 1 });
                }
                LA.arrow3(p, cam, [0, 0, 0], cols[1], { color: c.accent, width: 2.6, label: '第二列' });
                LA.arrow3(p, cam, [0, 0, 0], cols[0], { color: c.green, width: 3.4, label: '第一列', labelOpts: { dx: 0 } });
                LA.arrow3(p, cam, [0, 0, 0], cols[2], { color: c.blue, width: 2.6, label: '第三列' });
                p.labelPx('拖动画面可以旋转', 14, p.H - 16, { size: 11, color: c.muted });
              } else if (fk === 'none2') {
                LA.grid(p, I2, { color: c.ink2, alpha: 0.1 });
                p.seg(-1, -2, 4, 8, { color: c.blue, width: 3, alpha: 0.85 });
                p.vec(0, 0, 2, 4, { color: c.accent, width: 2.2, alpha: 0.85 });
                p.vec(0, 0, 1, 2, { color: c.green, width: 2.8 });
                const bb = [3, 5];
                if (revealed) p.seg(bb[0], bb[1], (bb[0] + 2 * bb[1]) / 5, 2 * (bb[0] + 2 * bb[1]) / 5, { color: c.ink2, width: 1.4, dash: [4, 4] });
                p.dot(bb[0], bb[1], { color: c.violet, r: 6 });
                p.label('b = (3, 5)', bb[0], bb[1], { dx: 10, dy: 2, size: 12, color: c.violet, bg: true });
                p.label('输出：直线 y = 2x', 2.6, 5.2, { dx: -12, align: 'right', size: 12, color: c.blue, bg: true });
              } else if (fk === 'cond') {
                const MS = [[[1, 0], [0, 1]], [[1, 1], [1, -1]], [[1, 1], [1, 1.02]], [[3, 0], [0, 0.5]]];
                const cx = [-1.6, 1.6], cy = [1.2, -1.2];
                MS.forEach((M, k) => {
                  const ox = cx[k % 2], oy = cy[Math.floor(k / 2)], hw = 1.5, hh = 1.12;
                  const hot = revealed && k === 2;
                  p.rect(ox - hw, oy - hh, 2 * hw, 2 * hh, { color: hot ? c.accent : Theme.a(c.ink2, 0.35), width: hot ? 2 : 1, glow: false });
                  clipTo(p, ox - hw, ox + hw, oy - hh, oy + hh, () => {
                    M.forEach(r => { const n0 = Math.hypot(r[0], r[1]), d = [-r[1] / n0, r[0] / n0]; p.seg(ox - d[0] * 3, oy - d[1] * 3, ox + d[0] * 3, oy + d[1] * 3, { color: c.blue, width: 2 }); });
                  });
                  p.label('ABCD'[k], ox - hw, oy + hh, { dx: 8, dy: 12, size: 13, weight: '700', color: c.ink, num: true });
                  if (revealed) p.label('‖A⁻¹‖ ≈ ' + U.fmt(1 / sv2(M)[1], 1), ox + hw, oy - hh, { dx: -8, dy: -12, align: 'right', size: 11, mono: true, color: hot ? c.accent : c.muted, bg: true });
                });
              } else {
                const rows = DUP.map((r, i) => r.map((v, j) => {
                  const t = LA.fmt(v, 1);
                  return (i === 1 && revealed) ? '\\ct{' + t + '}' : (i === 1 ? '\\cm{?}' : t);
                }).join(' & ')).join(' \\\\ ');
                const src = '\\left[\\begin{array}{cccc|c}' + rows + '\\end{array}\\right]';
                p.texPx('qM', src, p.W / 2, p.H / 2 - 10, { size: 17 });
                p.labelPx('未知数 (x, y, z, b) 的系数 | 右边', p.W / 2, 22, { align: 'center', size: 11.5, color: c.muted });
                ['2 − 1', '3 − 1', '4 − 1', '5 − 1'].forEach((s, i) => p.labelPx('卫星 ' + s, 14, p.H / 2 - 10 + (i - 1.5) * 27, { size: 11, color: i === 1 ? c.accent : c.muted }));
              }
            },
          });
          LA.orbit(p, view);
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; revealed = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            p.setView(...(QS[i].view || [-3.2, 3.2, -2.4, 2.4]));
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'inv-q' });
            if (q.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + q.q);
              W.numInput(box, {
                label: q.label, answer: q.ans, tol: 1e-6, placeholder: q.placeholder,
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + q.hint : '答案是 ' + q.ansText); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + q.q, options: q.options, answer: q.answer, cols: q.cols, explain: q.explain, onResult: ok => finish(i, ok) });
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
            const stars = score >= QS.length ? 3 : score === QS.length - 1 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '七题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '逆矩阵、秩和误差，你都看得清清楚楚。' : '再做一遍：先看行列式，再看列是不是共线。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：解是不是唯一',
        render(body, ctx) {
          const GL = GPS.linear();
          Book.milestone(body, ctx, {
            text: [
              '回到手机。终章会把 5 颗卫星的伪距写成一个 $4\\times4$ 的方程组。这一章回答了关于它的两个问题。',
              '**解是不是唯一？**只要矩阵满秩（行列式不为 0），就恰有一组解 $\\cx{\\vec x}=A^{-1}\\cb{\\vec b}$。终章那个矩阵的秩正是 ' + LA.rank(GL.A) + '：手机的位置和钟差，只有一个答案。',
              '**误差会不会被放大？**会。伪距只取到 1 米，位置就偏了约 ' + U.fmt(GPS_1M.dx, 0) + ' 米：$A^{-1}$ 把数据里的小误差放大了一百多倍。卫星挤在天空一角时，矩阵更接近奇异，放大得更厉害。',
            ],
            extra(text) {
              W.keybox(text, { title: '这一章的一句话', tex: '\\det A\\ne0\\iff\\operatorname{rank}A=n\\iff\\cx{\\vec x}=A^{-1}\\cb{\\vec b}\\text{ 唯一}', note: '能倒回去，解才唯一；倒回去时，误差被 $\\|A^{-1}\\|$ 放大。' });
            },
            notes: [
              '**逆矩阵** $A^{-1}A=I$：把每个点原路送回。$2\\times2$：对调对角线、另两个数变号、除以 $ad-bc$。',
              '压扁的变换（$\\det A=0$）撤不回来：不同的点落到了同一处。希尔密码的钥匙行列式为偶数时，同一个密文对应两个明文。',
              '**秩** = 输出铺满的维数 = 线性无关的列数；被压成 0 的方向叫零空间。铺开的维数 + 压掉的维数 = 列数。',
              '**列空间与零空间**：$C(A)=\\{A\\vec x\\}$、$N(A)=\\{\\vec x:A\\vec x=\\vec 0\\}$ 都是子空间；有解 ⇔ $\\vec b\\in C(A)$，解集 $=\\vec x_p+N(A)$；$\\dim N(A)=n-\\operatorname{rank}A$，基由 RREF 的自由变量读出。',
              '$A\\vec x=\\vec b$：满秩时唯一解；不满秩时，$\\vec b$ 在输出里就有无穷多解，不在就无解。',
              '**高斯—若尔当**：$[A\\mid I]\\to[I\\mid A^{-1}]$，右半攒下的是初等矩阵之积 $E_k\\cdots E_1=A^{-1}$。$(AB)^{-1}=B^{-1}A^{-1}$，$(A^{\\mathsf T})^{-1}=(A^{-1})^{\\mathsf T}$；方阵 $AB=I$ 则 $BA=I$。',
              '**可逆矩阵定理**：可逆、$\\det A\\ne0$、满秩、RREF 为 $I$、只有零解、解唯一、列无关、列张成 $\\mathbb R^n$、初等矩阵之积——同真同假。分块时 $\\det M=\\det A\\det(D-CA^{-1}B)$（舒尔补）。',
              '投入产出 $\\vec x=(I-A)^{-1}\\vec d$：一步算完无穷多圈连锁反应。两只话筒分开两个声音，就是每一时刻乘一次 $A^{-1}$。',
              '**误差放大** $|\\Delta\\vec x|\\le\\|A^{-1}\\|\\,|\\Delta\\vec b|$：两条线几乎平行时，数据差一点，交点跑很远。',
              '盖革法反推震源：每一步解一个线性方程组；点灯谜题是模 2 的方程组；方程比未知数多时用最小二乘 $A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$。',
              '**伪逆**：列满秩 $A^+=(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}$（最小二乘、左逆），行满秩 $A^+=A^{\\mathsf T}(AA^{\\mathsf T})^{-1}$（最短解、右逆）；四个彭罗斯条件唯一确定它，一般情形用 SVD（卷三）。',
            ],
            next: '终章：你在这里。把球面方程两两相减，再把手机的钟差当作第四个未知数——5 颗卫星，解出北京的经纬度。',
          });
          // 本章有 8 张卡：排得紧一些，一页放得下
          const cg = body.querySelector('.milestone-cards .codex-grid');
          if (cg) cg.classList.add('inv-cards');
        },
      },
    ],
  });
})();
