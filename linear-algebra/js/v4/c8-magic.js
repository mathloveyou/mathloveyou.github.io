/* =========================================================
   《纵横》附卷 · 第八章 所有的幻方（终章：幻方空间）
   ---------------------------------------------------------
   幕表：
    1 durer      · story                    · 丢勒的方阵
    2 count      · lesson                   · 数一数维数                  → 卡 d8-dim
    3 allsquares · lesson                   · 三个数写出所有幻方          → 卡 d8-basis
      film       · film                     · 长镜头：所有的幻方（js/v4/films/f8-magic.js，插在 allsquares 之后）
    4 normal     · proof                    · 为什么只有 8 个              → 卡 d8-normal
    5 power      · puzzle                   · 幻方的乘方
    6 sagrada    · world · 艺术 · 建筑      · 圣家族大教堂的 33
    7 computing  · world · 计算机           · 让电脑数一数
    8 latin      · world · 统计 · 实验设计  · 田里的拉丁方
    9 trial      · boss（3 星）             · 全卷试炼
   10 epilogue   · story                    · 终极问题的答案（纸带）       → 卡 d8-final；点亮"洛"键
   11 milestone  · reward                   · 里程碑：所有的幻方（全书收尾）
   终极问题：3×3 幻方的 7×9 约束矩阵（LA.MAGIC.constraints）→ 逐列行化简 → 第 7 行消成 0（三列之和 = 三行之和）
             → 秩 6 → 零空间 3 维（LA.nullspace）→ 洛书在零空间基下的坐标 (8, 1, 6)、在卢卡斯基下 (5, 3, 1)（LA.inSpan）
             → 只用 1–9：8 个。纸带与正文里的数字全部实时算出。
   规格见 zongheng/SPEC-v4.md。title / subtitle / blurb / question / outro 已定，不要改。
   画数阵的小工具挂在 window.Z4Magic 上（长镜头共用）。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const MG = LA.MAGIC;
  const MONO = Plot.FONTS.MONO, NUMF = Plot.FONTS.NUM;
  const LO = MG.LOSHU, DU = MG.DURER;
  const LOF = LO.flat(), DUF = DU.flat();
  const B3 = MG.basis3.map(b => b.flat());
  const J3 = MG.basis3[0];
  // 圣家族大教堂受难立面上苏比拉克斯的数阵（Wikipedia "Magic square"；官方博客给出的 310 种组合与此一致，见 sagrada 幕）
  const SAGRADA = [[1, 14, 14, 4], [11, 7, 6, 9], [8, 10, 10, 5], [13, 2, 3, 15]];
  const SUBD = '₀₁₂₃₄₅₆₇₈₉';
  const sub = n => String(n).split('').map(d => SUBD[+d] || d).join('');
  const CIRC = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'];
  const near = (v, r) => Math.abs(v - r) < 1e-9;
  /** 整数显示成整数，否则两位小数（真正的减号） */
  const fmtv = v => (near(v, Math.round(v)) ? LA.fmt(Math.round(v), 0) : LA.fmt(v, 2));
  const tup = v => '(' + v.map(fmtv).join(', ') + ')';
  const toSq = (f, n) => U.range(n).map(i => f.slice(i * n, i * n + n));
  const lucasF = (c, a, b) => MG.LUCAS(c, a, b).flat();
  const coord3 = f => LA.inSpan(B3, f);
  /** 方阵的 TeX（分数用 \tfrac）；color 是宏名 */
  function texSq(M, color, o = {}) {
    const cell = (v, i, j) => { const t = LA.texNum(v); return o.cell ? o.cell(t, v, i, j) : t; };
    const t = '\\begin{bmatrix}' + M.map((r, i) => r.map((v, j) => cell(v, i, j)).join('&')).join('\\\\') + '\\end{bmatrix}';
    return color ? color + '{' + t + '}' : t;
  }
  /** f 是否恰好是 1…N 各一次 */
  const isNormal = (f, N) => f.length === N && f.slice().sort((x, y) => x - y).every((v, i) => near(v, i + 1));

  /* ---------- 正方形的 8 个对称（第七章） ---------- */
  const rotCW = A => A[0].map((_, j) => A.map(r => r[j]).reverse());
  const SYMS = [
    ['原样', A => A], ['顺时针转 90°', rotCW], ['转 180°', A => rotCW(rotCW(A))], ['逆时针转 90°', A => rotCW(rotCW(rotCW(A)))],
    ['左右翻', A => A.map(r => r.slice().reverse())], ['上下翻', A => A.slice().reverse()],
    ['沿主对角线翻', A => LA.T(A)], ['沿副对角线翻', A => rotCW(rotCW(LA.T(A)))],
  ];
  /** 用 1–9 各一次的全部 3×3 幻方（在卢卡斯坐标里逐个整数点检查） */
  function normals3() {
    const out = [];
    for (let c = 1; c <= 9; c++) for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) if (isNormal(lucasF(c, a, b), 9)) out.push([c, a, b]);
    return out;
  }

  /* ---------- 4×4：8 维空间（行化简挑出 8 个自由格子） ---------- */
  const A4 = MG.constraints(4), R4 = LA.rref(A4), N4 = LA.nullspace(A4);
  const FREE4 = U.range(16).filter(k => !R4.pivots.includes(k));
  /** 8 个坐标（自由格子里的数）→ 整个 4×4 幻方 */
  const from4 = co => { const v = new Array(16).fill(0); N4.forEach((b, k) => b.forEach((x, i) => { v[i] += co[k] * x; })); return v; };
  const coord4 = f => LA.inSpan(N4, f);

  if (!document.getElementById('css-z4-magic')) {
    document.head.appendChild(el('style', {
      id: 'css-z4-magic', text: `
.mg-mat { padding: 8px 12px 0; font-size: 13px; color: var(--ink-2); overflow-x: auto; overflow-y: hidden; min-height: 118px; display: flex; align-items: center; justify-content: center; }
.mg-mat .katex { font-size: 1em; }
.mg-mat .mg-ph { font: 500 12px/1.6 var(--sans); color: var(--muted); text-align: center; }
.mg-mat { flex-wrap: wrap; align-content: center; }
.mg-mat .mg-note { flex-basis: 100%; text-align: center; font: 500 11px/1.5 var(--sans); color: var(--muted); margin-top: 4px; }
.tape.mg-tape { max-height: 164px; }
.mg-tape .tp-line:not(.tp-x) { grid-template-columns: 40px minmax(0, 1fr) auto; }
.mg-tape .tp-t { color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; }
.mg-tape .tp-s { color: var(--blue); }
.mg-tape .tp-line.mg-op .tp-k { color: var(--ink-2); }
.mg-tape .tp-line.mg-op .tp-s { color: var(--muted); }
.mg-tape .tp-line.mg-zero .tp-k, .mg-tape .tp-line.mg-zero .tp-s { color: var(--accent); }
.mg-tape .tp-line.mg-x .tp-k, .mg-tape .tp-line.mg-x .tp-s { color: var(--gold); }
.mg-tape .tp-line.mg-ans .tp-k, .mg-tape .tp-line.mg-ans .tp-t { color: var(--gold); }
.mg-tape .tp-line.mg-ans .tp-s { color: var(--gold); font-weight: 600; }
.calc-keys.mg-keys { grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 5px; }
.mg-keys .ck { font-size: 13px; }
.mg-keys .ck.mg-wide { grid-column: span 2; letter-spacing: .04em; font-family: var(--sans); }
.mg-keys .ck.mg-fresh { animation: mg-lit 1.8s var(--ease) both; }
@keyframes mg-lit {
  0% { transform: scale(1); }
  28% { transform: scale(1.18); box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 30%, transparent), 0 0 42px color-mix(in srgb, var(--accent) 90%, transparent); }
  100% { transform: none; }
}
@media (max-width: 560px) { .calc-keys.mg-keys { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
.mg-trial-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 18px 0; }
.mg-trial-body { padding: 14px 18px 18px; }
.mg-boon-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
.mg-boon { text-align: left; padding: 16px; border: 1px solid var(--rule); border-radius: 12px; background: var(--panel); cursor: pointer; font: inherit; color: var(--ink-2); transition: border-color .15s, transform .08s; }
.mg-boon:hover:not(:disabled) { border-color: var(--gold); }
.mg-boon:active:not(:disabled) { transform: translateY(1px); }
.mg-boon:disabled { opacity: .45; cursor: not-allowed; }
.mg-boon b { display: block; font: 700 16px/1.5 var(--serif); color: var(--ink); margin-bottom: 4px; }
.mg-boon svg.ic { width: 15px; height: 15px; vertical-align: -2px; }
.fig-controls .seg.mg-seg5 button { padding-left: 10px; padding-right: 10px; }
.mg-end { text-align: center; font: 600 15px/1.9 var(--serif); color: var(--ink-2); letter-spacing: .12em; margin-top: 1.4em; }
@media (max-width: 640px) {
  .mg-boon-row { grid-template-columns: 1fr; }
  .tape.mg-tape { margin: 8px 8px 0; font-size: 10.5px; }
  .mg-tape .tp-line { gap: 6px; padding: 3px 6px; }
  .mg-tape .tp-line:not(.tp-x) { grid-template-columns: 30px minmax(0, 1fr) auto; }
  .mg-mat { font-size: 9.5px; padding: 6px 8px 0; justify-content: flex-start; }
}
`,
    }));
  }

  /* =========================================================
     画数阵（像素坐标）：九宫格、八条线与线和。章节与长镜头共用
     ========================================================= */
  /**
   * vals：长度 n² 的数组；o：{ x, y（左上角）, cell, alpha, lines（画出 2n+2 条线）, hot（高亮的线）, lineAlpha,
   *   sums（在格外标出每条线的和）, sumBad(li) → 标成不相等, sumAlpha, fill(i) → 底色, numColor(i) → 字色, fmt(v, i),
   *   ring(i) → 描边色, gridAlpha, diag（默认 true） }；返回各条线的和
   */
  function drawSq(p, vals, n, o = {}) {
    const c = C(), cell = o.cell, x0 = o.x, y0 = o.y, al = o.alpha != null ? o.alpha : 1;
    const Ls = MG.lines(n, o.diag !== false);
    const sums = Ls.map(l => l.reduce((s, k) => s + vals[k], 0));
    if (al <= 0.003 || !(cell > 2)) return sums;
    const cx = i => x0 + (i % n + 0.5) * cell, cy = i => y0 + (Math.floor(i / n) + 0.5) * cell;
    const lcol = li => (li < n ? c.green : li < 2 * n ? c.accent : c.violet);
    p.px(ctx => {
      const ga = al * p.ga;
      if (o.fill) for (let i = 0; i < n * n; i++) {
        const f = o.fill(i); if (!f) continue;
        ctx.globalAlpha = ga; ctx.fillStyle = f;
        ctx.fillRect(x0 + (i % n) * cell + 1.5, y0 + Math.floor(i / n) * cell + 1.5, cell - 3, cell - 3);
      }
      if (o.lines) Ls.forEach((ln, li) => {
        const hot = o.hot === li, a0 = hot ? 0.95 : (o.lineAlpha != null ? o.lineAlpha : 0.22);
        if (a0 <= 0.003) return;
        const A0 = [cx(ln[0]), cy(ln[0])], B0 = [cx(ln[n - 1]), cy(ln[n - 1])];
        const dx = B0[0] - A0[0], dy = B0[1] - A0[1], dl = Math.hypot(dx, dy) || 1, ext = 0.4 * cell;
        ctx.globalAlpha = ga * a0; ctx.strokeStyle = lcol(li); ctx.lineWidth = hot ? 2.6 : 1.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(A0[0] - dx / dl * ext, A0[1] - dy / dl * ext); ctx.lineTo(B0[0] + dx / dl * ext, B0[1] + dy / dl * ext); ctx.stroke();
      });
      ctx.globalAlpha = ga * (o.gridAlpha != null ? o.gridAlpha : 0.42); ctx.strokeStyle = c.ink2; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 0; k <= n; k++) {
        ctx.moveTo(x0, y0 + k * cell); ctx.lineTo(x0 + n * cell, y0 + k * cell);
        ctx.moveTo(x0 + k * cell, y0); ctx.lineTo(x0 + k * cell, y0 + n * cell);
      }
      ctx.stroke();
      if (o.ring) for (let i = 0; i < n * n; i++) {
        const r = o.ring(i); if (!r) continue;
        ctx.globalAlpha = ga; ctx.strokeStyle = r; ctx.lineWidth = 2.2;
        ctx.strokeRect(x0 + (i % n) * cell + 2.5, y0 + Math.floor(i / n) * cell + 2.5, cell - 5, cell - 5);
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      vals.forEach((v, i) => {
        const s = o.fmt ? o.fmt(v, i) : fmtv(v);
        if (s == null || s === '') return;
        const intish = /^[−-]?\d+$/.test(s), len = s.length;
        const fs = Math.max(8, Math.round(o.fontSize || (intish && len <= 2 ? cell * 0.44 : Math.min(cell * 0.34, cell * 1.5 / Math.max(3, len)))));
        ctx.font = (intish ? '500 ' : '400 ') + fs + 'px ' + (intish && len <= 3 ? NUMF : MONO);
        ctx.globalAlpha = ga; ctx.fillStyle = (o.numColor && o.numColor(i)) || c.ink;
        ctx.fillText(s, cx(i), cy(i) + 1);
      });
      if (o.sums) {
        const fs = Math.max(10, Math.min(13, cell * 0.27));
        ctx.font = '500 ' + fs + 'px ' + MONO;
        Ls.forEach((ln, li) => {
          const s = o.sumFmt ? o.sumFmt(sums[li]) : fmtv(sums[li]);
          let tx, ty, al2 = 'left', base = 'middle';
          if (li < n) { tx = x0 + n * cell + 0.24 * cell; ty = cy(ln[0]); }
          else if (li < 2 * n) { tx = cx(ln[0]); ty = y0 + n * cell + 0.22 * cell; al2 = 'center'; base = 'top'; }
          else if (li === 2 * n) { tx = x0 + n * cell + 0.2 * cell; ty = y0 + n * cell + 0.22 * cell; base = 'top'; }
          else { tx = x0 - 0.2 * cell; ty = y0 + n * cell + 0.22 * cell; al2 = 'right'; base = 'top'; }
          const bad = o.sumBad && o.sumBad(li);
          ctx.textAlign = al2; ctx.textBaseline = base;
          if (bad) {
            const w = ctx.measureText(s).width + 8, h = fs + 6;
            const bx = al2 === 'center' ? tx - w / 2 : al2 === 'right' ? tx - w + 4 : tx - 4, by = base === 'top' ? ty - 3 : ty - h / 2;
            ctx.globalAlpha = ga * 0.32; ctx.fillStyle = c.accent; ctx.fillRect(bx, by, w, h);
          }
          ctx.globalAlpha = ga * (o.sumAlpha != null ? o.sumAlpha : 0.95);
          ctx.fillStyle = bad ? c.ink : lcol(li);
          ctx.fillText(s, tx, ty);
        });
      }
    });
    return sums;
  }
  window.Z4Magic = { drawSq, SYMS, B3, lucasF, coord3, fmtv, tup, texSq, toSq, normals3, isNormal };

  /* ---------- 公式卡 ---------- */
  Book.card({
    id: 'd8-dim', chapter: 'magic', name: 'n×n 幻方的维数',
    formula: '\\dim\\{n\\times n\\ \\text{幻方}\\}=n^2-2n\\quad(n\\ge3)',
    desc: '$2n+2$ 条线给出 $2n+1$ 个方程，其中恰好一条多余（所有行之和 = 所有列之和），秩为 $2n$。3×3：3 维；4×4：8 维；5×5：15 维。只要行、列（半幻方）：$(n-1)^2+1$ 维。',
  });
  Book.card({
    id: 'd8-basis', chapter: 'magic', name: '三个数写出所有幻方',
    formula: '\\cx M=\\ck{c}\\,J+\\ci{a}\\,M_a+\\ci{b}\\,M_b,\\quad \\text{洛书}=(5,3,1)',
    desc: '全 1 的 $J$ 与两个零和幻方 $M_a$、$M_b$ 是 3×3 幻方空间的一组基（卢卡斯的通式）。中心是 $c$，幻和是 $3c$；坐标由解方程组得到。',
  });
  Book.card({
    id: 'd8-normal', chapter: 'magic', name: '用 1 到 9：只有 8 个',
    formula: 'c=5,\\ \\{|a|,|b|\\}=\\{1,3\\}\\ \\Rightarrow\\ 2\\times2\\times2=8',
    desc: '过中心的四条线之和 $60=45+3c$，中心必为 5；其余八格是 $5\\pm a,5\\pm b,5\\pm(a+b),5\\pm(a-b)$，只能 $\\{|a|,|b|\\}=\\{1,3\\}$。8 个全是洛书转一转、翻一翻。',
  });
  Book.card({
    id: 'd8-final', chapter: 'magic', name: '所有的幻方',
    formula: '\\{3\\times3\\ \\text{幻方}\\}=\\operatorname{span}(J,M_a,M_b),\\quad\\dim=9-6=3',
    desc: '终极问题的答案：7 个约束方程、秩 6，幻方组成 $\\mathbb R^9$ 里的 3 维子空间；洛书的坐标是 $(5,3,1)$。只许用 1 到 9：恰好 8 个。',
  });

  /** 进度面板：+（相加）与 ×（数乘）；前七章各点亮一个键，"洛"留给终章 */
  function magicKeys(lit) {
    const keys = el('div', { class: 'calc-keys mg-keys' });
    [['+', '相加'], ['×', '数乘']].forEach(([k, t]) => keys.appendChild(el('span', { class: 'ck on', text: k, title: t })));
    const vol = Book.volById('v4');
    ((vol && vol.quest) || []).forEach(q => {
      const isM = q.ch === 'magic', on = isM ? !!lit : true;
      keys.appendChild(el('span', {
        class: 'ck ' + (on ? 'lit' : 'off') + (isM ? ' mg-wide' : ''), text: isM ? q.key + ' 幻方' : q.key,
        dataset: { k: q.key }, title: q.title + (isM && !on ? '：终章会点亮它' : ''),
      }));
    });
    return keys;
  }

  /** 逐列的高斯—若尔当消元（与 LA.rref 同一种选主元的办法），记下每一列做完后的矩阵：纸带用 */
  function gjSteps(A) {
    const M = A.map(r => r.slice()), m = M.length, n = M[0].length, out = [];
    const big = Math.max(1e-300, ...M.flat().map(Math.abs));
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r;
      for (let i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
      if (Math.abs(M[p][c]) <= 1e-9 * big) { for (let i = r; i < m; i++) M[i][c] = 0; continue; }
      [M[r], M[p]] = [M[p], M[r]];
      const pv = M[r][c];
      for (let j = 0; j < n; j++) M[r][j] /= pv;
      let elim = 0;
      for (let i = 0; i < m; i++) if (i !== r && M[i][c]) { const f = M[i][c]; for (let j = 0; j < n; j++) M[i][j] -= f * M[r][j]; elim++; }
      M.forEach(row => row.forEach((v, j) => { if (Math.abs(v) < 1e-12) row[j] = 0; }));
      out.push({ col: c, row: r, from: p, pv, elim, M: M.map(x => x.slice()) });
      r++;
    }
    return out;
  }

  Book.chapter({
    id: "magic",
    title: "所有的幻方",
    subtitle: "终章：幻方空间",
    blurb: "三个数写出所有 3×3 幻方；n×n 幻方组成 n² − 2n 维的空间。",
    question: "我们已经知道幻方组成一个子空间。**它的维数是多少？一组基长什么样？洛书在里面的坐标是多少？**",
    outro: "3×3 幻方是一个三维空间：$c\\cdot$全 1 $+\\,a M_a+b M_b$。洛书的坐标是 (5, 3, 1)；用 1 到 9 来填，只有它和它的 7 个翻转、旋转。",
    scenes: [
      /* ================= 1 叙事：丢勒的方阵 ================= */
      {
        id: 'durer', kind: 'story', title: '丢勒的方阵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1514 年，德国画家丢勒（Albrecht Dürer）刻成了铜版画《忧郁 I》。画中一个长着翅膀的人托着腮出神，身边散落着圆规、天平、沙漏和一块多面体；右上角的墙上，挂着一个 $4\\times4$ 的数阵——一般认为，这是欧洲艺术里出现的第一个幻方。',
            '它用 $1$ 到 $16$ 各一次，每行、每列、两条对角线的和都是 $34$。底行中间的两格是 $15$、$14$——连起来正是作画的年份。',
            '还不止这些：四个角、正中间的 $2\\times2$、四个角上的 $2\\times2$ 小块……加起来也都是 $34$。右边按"下一组"，或者自己点 4 个格子试试。',
            '用 $1$ 到 $16$ 各一次的 $4\\times4$ 幻方（叫**正规幻方**）一共有多少个？法国数学家弗朗尼克（Bernard Frénicle de Bessy）的遗作《论幻方》1693 年出版，列出了全部 880 个（转一转、翻一翻得到的算同一个）。',
            '中国人研究得更早。序章说过，南宋杨辉 1275 年的《续古摘奇算法》里已经有 $4\\times4$ 和更大的纵横图，还写下了构造它们的口诀。',
            '这一章回到本卷的终极问题：不限于用哪些数，3×3 幻方组成一个多大的空间？一组基长什么样？$4\\times4$、$5\\times5$ 呢？丢勒的方阵，在它的空间里坐在哪里？',
          ]);

          const PAT = [];
          MG.lines(4).forEach((ln, i) => PAT.push([i < 4 ? '第 ' + (i + 1) + ' 行' : i < 8 ? '第 ' + (i - 3) + ' 列' : i === 8 ? '主对角线' : '副对角线', ln, i]));
          [['四个角', [0, 3, 12, 15]], ['正中间的 2×2', [5, 6, 9, 10]], ['左上角的 2×2', [0, 1, 4, 5]], ['右上角的 2×2', [2, 3, 6, 7]],
            ['左下角的 2×2', [8, 9, 12, 13]], ['右下角的 2×2', [10, 11, 14, 15]], ['上下两边的中间', [1, 2, 13, 14]], ['左右两边的中间', [4, 7, 8, 11]]]
            .forEach(([nm, cs]) => PAT.push([nm, cs, -1]));
          const sumOf = cs => cs.reduce((s, k) => s + DUF[k], 0);
          const keyOf = cs => cs.slice().sort((x, y) => x - y).join(',');
          // 4 个格子凑出 34：一共几种挑法（C(16, 4) = 1820 种里逐个检查）
          let ALL = 0;
          for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) for (let k = j + 1; k < 16; k++) for (let l = k + 1; l < 16; l++) if (DUF[i] + DUF[j] + DUF[k] + DUF[l] === 34) ALL++;
          let pi = -1, sel = [];
          const found = new Set();
          const F = W.figure(fig, { title: '《忧郁 I》里的方阵（1514）', legend: [['gold', '选中的格子'], ['green', '行'], ['accent', '列'], ['violet', '对角线']] });
          const geo = p => { const cell = Math.min((p.W - 130) / 4.5, (p.H - 78) / 4.25, 64); return { cell, x: (p.W - 4 * cell) / 2 - 0.1 * cell, y: 12 }; };
          const p = new Plot(F.body, {
            height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), g = geo(p), pat = pi >= 0 ? PAT[pi] : null, on = new Set(pat ? pat[1] : []);
              drawSq(p, DUF, 4, {
                x: g.x, y: g.y, cell: g.cell, lines: true, hot: pat ? pat[2] : -1, lineAlpha: 0.13, sums: true,
                fill: i => (sel.includes(i) ? Theme.a(c.gold, 0.42) : on.has(i) ? Theme.a(c.gold, 0.24) : null),
                numColor: i => (sel.includes(i) || on.has(i) ? c.gold : null),
              });
              const yb = g.y + 4.22 * g.cell + 24, xa = g.x + g.cell * 1.1, xb = g.x + g.cell * 2.9;
              p.px(cx => {
                cx.globalAlpha = 0.85; cx.strokeStyle = c.gold; cx.lineWidth = 1.2;
                cx.beginPath(); cx.moveTo(xa, yb - 6); cx.lineTo(xa, yb); cx.lineTo(xb, yb); cx.lineTo(xb, yb - 6); cx.stroke();
              });
              p.labelPx('15 · 14 → 1514 年', (xa + xb) / 2, yb + 12, { align: 'center', size: 12, color: c.gold });
            },
          });
          p.pointer({
            down(x, y) {
              const g = geo(p), px = p.X(x), py = p.Y(y);
              const j = Math.floor((px - g.x) / g.cell), i = Math.floor((py - g.y) / g.cell);
              if (i < 0 || i > 3 || j < 0 || j > 3) return;
              pick(i * 4 + j);
            },
          });
          function pick(k) {
            pi = -1;
            if (sel.includes(k)) sel = sel.filter(v => v !== k);
            else { if (sel.length >= 4) sel = []; sel.push(k); }
            if (sel.length === 4 && sumOf(sel) === 34) found.add(keyOf(sel));
            upd();
          }
          const nxt = W.btn('下一组', () => { sel = []; pi = (pi + 1) % PAT.length; found.add(keyOf(PAT[pi][1])); upd(); }, { small: true, kind: 'accent', icon: 'step' });
          const clr = W.btn('清空', () => { sel = []; pi = -1; upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(nxt, clr);
          const ro = W.readouts(fig);
          const rS = W.readout('选中的格子之和', { parent: ro, color: 'gold' });
          const rF = W.readout('见过的"34"（4 个格子）', { parent: ro });
          const rM = W.readout('LA.MAGIC.isMagic', { parent: ro });
          const chk = MG.isMagic(DU);
          rM.set(chk.ok ? '✓ 幻和 ' + chk.sums[0] : '✗');
          function upd() {
            const s = sumOf(sel);
            rS.set(sel.length ? s + (sel.length === 4 ? (s === 34 ? ' ✓' : ' ✗') : '（再选 ' + (4 - sel.length) + ' 个）') : '—');
            rF.set(found.size + ' / ' + ALL);
            F.setCaption(pi >= 0 ? '第 ' + (pi + 1) + ' / ' + PAT.length + ' 组 · ' + PAT[pi][0] + '：' + PAT[pi][1].map(k => DUF[k]).join(' + ') + ' = ' + sumOf(PAT[pi][1])
              : '点 4 个格子，看它们加起来是不是 34。用 1 到 16 各一次，4 个数凑出 34 一共有 ' + ALL + ' 种挑法——它们全都在这张方阵里。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：数一数维数 ================= */
      {
        id: 'count', kind: 'lesson', title: '数一数维数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第三章算过：3×3 幻方的 7 个约束方程，秩是 6，所以幻方空间是 $9-6=3$ 维。丢勒的 $4\\times4$ 方阵住在多大的空间里？$5\\times5$ 呢？与其一个个推，不如让电脑把约束矩阵都行化简一遍，看出规律。' });
          U.paras(text, [
            '$n\\times n$ 数阵的 $n^2$ 个数排成一列，就是 $\\mathbb R^{n^2}$ 里的一个向量。它有 $2n+2$ 条线：$n$ 行、$n$ 列、两条对角线。要求"每条线的和都等于第一行的和"：$2n+1$ 个齐次方程。',
            '右边是约束矩阵的行最简形（电脑用 LA.rref 实时算）：{k|蓝色}是主元；{t|朱色}的那一行全是 $0$——它是多余的方程。下面的小方阵里，{x|金色}的格子是自由变量：随便填，其余的格子由方程算出来。拖动 $n$。',
            '维数依次是 $3,\\,8,\\,15,\\,24,\\dots$——每次都比 $n^2$ 少 $2n$。秩总是 $2n$：$2n+1$ 个方程里，**恰好有一条是多余的**。',
            '多余的是哪一条？所有行的和加起来，是所有格子之和；所有列的和加起来，也是所有格子之和。所以只要每行的和都相等、前 $n-1$ 列的和也等于它，最后一列就自动相等了。电脑算出的左零空间（第六章）只有 1 维，正好是这条关系；其余的方程互相独立。',
          ]);
          W.keybox(text, { title: 'n×n 幻方的维数', tex: '\\dim\\{n\\times n\\ \\text{幻方}\\}=n^2-\\underbrace{(2n+1-1)}_{\\text{秩}}=n^2-2n\\qquad(n\\ge3)', note: '只要求行、列相等的"半幻方"：$2n$ 条线、$2n-1$ 个方程，同样多余一条，秩 $2n-2$，维数 $(n-1)^2+1$。' });
          U.paras(text, [
            '$n=2$ 是个例外：$2\\times2$ 的幻方只能四个数全相等，维数是 $1$，不是 $4-4=0$——它的 5 个方程里多余了 2 条。把 $n$ 拉到 2 看看。',
          ]);

          const cache = {};
          const info = (n, dg) => {
            const k = n + (dg ? 'd' : 's');
            if (!cache[k]) {
              const A = MG.constraints(n, dg), R = LA.rref(A);
              cache[k] = { A, R: R.R, pivots: R.pivots, rank: R.rank, m: A.length, N: n * n, dim: n * n - R.rank, left: LA.leftNull(A).length, free: U.range(n * n).filter(j => !R.pivots.includes(j)) };
            }
            return cache[k];
          };
          const NS = [2, 3, 4, 5, 6, 7, 8];
          let n = 3, diag = true, awarded = false;
          const seen = new Set([3]);
          const F = W.figure(fig, { title: '约束矩阵的行最简形', legend: [['blue', '主元'], ['accent', '多余的方程'], ['gold', '自由的格子']] });
          const p = new Plot(F.body, {
            height: 340, axes: false, grid: false,
            draw(p) {
              const c = C(), I = info(n, diag), W0 = p.W, H0 = p.H;
              const padL = 34, top = 12, heatH = H0 * 0.46;
              const cw = Math.min((W0 - padL - 14) / I.N, heatH / I.m, 24);
              const ox = padL + (W0 - padL - 14 - cw * I.N) / 2, oy = top;
              p.px(cx => {
                for (let i = 0; i < I.m; i++) {
                  if (i >= I.rank) { cx.globalAlpha = 0.2; cx.fillStyle = c.accent; cx.fillRect(ox - 3, oy + i * cw - 1, cw * I.N + 6, cw + 2); }
                  for (let j = 0; j < I.N; j++) {
                    const v = I.R[i][j], x = ox + j * cw, y = oy + i * cw, g = cw > 6 ? 0.6 : 0.3;
                    if (Math.abs(v) < 1e-12) { cx.globalAlpha = 0.07; cx.fillStyle = c.ink2; cx.fillRect(x + g, y + g, cw - 2 * g, cw - 2 * g); continue; }
                    const piv = I.pivots[i] === j;
                    cx.globalAlpha = piv ? 0.95 : 0.2 + 0.5 * Math.min(1, Math.abs(v));
                    cx.fillStyle = piv ? c.blue : v > 0 ? c.ink2 : c.muted;
                    cx.fillRect(x + g, y + g, cw - 2 * g, cw - 2 * g);
                  }
                }
                cx.globalAlpha = 0.95; cx.fillStyle = c.gold;
                const tw = Math.max(1.6, Math.min(4, cw / 2 - 0.5));
                I.free.forEach(j => { const x = ox + (j + 0.5) * cw, y = oy + I.m * cw + 4; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - tw, y + 6); cx.lineTo(x + tw, y + 6); cx.closePath(); cx.fill(); });
              });
              if (cw >= 11) for (let i = 0; i < I.m; i++) p.labelPx(i >= I.rank ? '0=0' : 'R' + (i + 1), ox - 6, oy + (i + 0.5) * cw, { align: 'right', size: 10, mono: true, color: i >= I.rank ? c.accent : c.muted });
              else p.labelPx('0=0', ox - 5, oy + (I.m - 0.5) * cw, { align: 'right', size: 10, mono: true, color: c.accent });
              p.labelPx(I.m + ' 个方程 × ' + I.N + ' 个未知数', ox, oy + I.m * cw + 20, { align: 'left', size: 11, color: c.muted });
              // 左下：n×n 小方阵，自由的格子是金色
              const by = oy + I.m * cw + 30, bh = H0 - by - 6;
              const g = Math.max(4, Math.min((bh - 18) / n, (W0 * 0.38) / n, 28)), gx = W0 * 0.04 + (W0 * 0.4 - n * g) / 2, gy = by;
              p.px(cx => {
                for (let k = 0; k < n * n; k++) {
                  const fr = I.free.includes(k), x = gx + (k % n) * g, y = gy + Math.floor(k / n) * g;
                  cx.globalAlpha = fr ? 0.85 : 0.13; cx.fillStyle = fr ? c.gold : c.ink2; cx.fillRect(x + 1, y + 1, g - 2, g - 2);
                }
              });
              p.labelPx('自由的格子：' + I.dim + ' 个', gx + n * g / 2, gy + n * g + 9, { align: 'center', size: 11, color: c.gold });
              // 右下：维数随 n 的变化
              const x0 = W0 * 0.52, x1 = W0 - 16, y0 = by + 4, y1 = H0 - 20, ymax = 50;
              const X = t => x0 + (t - 1.6) / (8.4 - 1.6) * (x1 - x0), Y = d => y1 - d / ymax * (y1 - y0);
              p.px(cx => {
                cx.globalAlpha = 0.6; cx.strokeStyle = c.axis; cx.lineWidth = 1;
                cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x0, y1); cx.lineTo(x1, y1); cx.stroke();
                cx.globalAlpha = 0.85; cx.strokeStyle = c.blue; cx.lineWidth = 1.6; cx.setLineDash([5, 4]);
                cx.beginPath();
                for (let t = 2; t <= 8.4001; t += 0.05) { const d = diag ? t * t - 2 * t : (t - 1) * (t - 1) + 1; if (t === 2) cx.moveTo(X(t), Y(d)); else cx.lineTo(X(t), Y(d)); }
                cx.stroke(); cx.setLineDash([]);
              });
              NS.forEach(t => {
                const d = info(t, diag).dim, on = t === n;
                p.dot(p.ix(X(t)), p.iy(Y(d)), { r: on ? 5.5 : 3.4, color: on ? c.gold : c.ink2, ring: on ? 2 : 0, glow: on });
                p.labelPx(String(t), X(t), y1 + 9, { align: 'center', size: 10.5, num: true, color: on ? c.gold : c.muted });
                if (on || t === 8) p.labelPx(String(d), X(t) - 6, Y(d) - 9, { align: 'right', size: 11, mono: true, color: on ? c.gold : c.ink2 });
              });
              p.labelPx(diag ? 'n² − 2n' : '(n − 1)² + 1', X(5.4), Y(diag ? 40 : 44), { size: 12, color: c.blue });
              p.labelPx('维数', x0 + 4, y0 + 2, { size: 11, color: c.muted, base: 'top' });
            },
          });
          const sl = W.slider({ label: '$n$', min: 2, max: 8, step: 1, value: n, fmt: v => v + ' × ' + v, color: 'gold', onInput: v => { n = Math.round(v); upd(); } });
          const seg = W.seg([{ label: '幻方', value: true }, { label: '半幻方（只要行、列）', value: false }], { value: diag, onChange: v => { diag = v; upd(); } });
          F.controls.append(sl, seg);
          const ro = W.readouts(fig);
          const rE = W.readout('方程', { parent: ro });
          const rR = W.readout('秩', { parent: ro, color: 'blue' });
          const rD = W.readout('维数 $=n^2-$秩', { parent: ro, color: 'gold' });
          const rL = W.readout('多余的方程（左零空间）', { parent: ro, color: 'accent' });
          function upd() {
            const I = info(n, diag);
            rE.set(I.m + ' 个');
            rR.set(String(I.rank));
            rD.set(I.N + ' − ' + I.rank + ' = ' + I.dim);
            rL.set(I.left + ' 条');
            if (diag && n >= 3) seen.add(n);
            if (!awarded && seen.size >= 3) { awarded = true; ctx.award('d8-dim'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：三个数写出所有幻方 ================= */
      {
        id: 'allsquares', kind: 'lesson', title: '三个数写出所有幻方',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '维数是 3，意思是：**三个数**就能说清一个 3×3 幻方。哪三个数？要一组看得懂的基——就像 $\\hat\\imath,\\hat\\jmath,\\hat k$ 那样，只是这回每个基向量本身就是一个幻方。' });
          U.paras(text, [
            '最自然的一组（卢卡斯给出的通式）：全是 1 的 {k|$J$}，再加上两个"每条线的和都是 0"的幻方 {i|$M_a$}、{i|$M_b$}：',
            '$$\\cx M=\\ck{c}\\,' + texSq(J3) + '+\\ci{a}\\,' + texSq(MG.basis3[1]) + '+\\ci{b}\\,' + texSq(MG.basis3[2]) + '$$',
            '合起来：$$\\cx M=\\begin{bmatrix}c-b&c+a+b&c-a\\\\c-a+b&c&c+a-b\\\\c+a&c-a-b&c+b\\end{bmatrix}$$ 中心是 $c$，幻和是 $3c$：只有 $J$ 贡献幻和，$M_a$、$M_b$ 的 8 条线都是 0。这正是第五章的直和——常数幻方 ⊕ 零和幻方，$1+2=3$。',
            '右边拉动 $\\ck{c}$、拖动 $(\\ci a,\\ci b)$ 平面上的绿点：九个数都在变，八条线的和始终相等。按"洛书"，它的坐标是 $(5,3,1)$。',
            '反过来，给你一个幻方，坐标怎么求？解方程组 $cJ+aM_a+bM_b=M$：9 个方程、3 个未知数。有解，因为 $M$ 在这个空间里；解唯一，因为三个基向量线性无关。按"随便一个幻方"：电脑先随手造一个幻方，再用 LA.inSpan 解出它的坐标。',
          ]);
          const RHO_DU = coord4(DUF).c;
          const S2 = L.split(body);       // 第二节：4×4（自己分页、自己的图）
          U.paras(S2.text, [
            `同样的办法用到 $4\\times4$：8 维空间。上一幕的行化简挑出了 8 个自由的格子；每个自由格子给一个基向量（它自己是 1，别的自由格子是 0）。于是——**丢勒方阵的坐标，就是它在这 8 个格子里的数**：$$${tup(RHO_DU)}$$（LA.inSpan 解出来的）。`,
            '下面那张图里，点一个金色的格子，再按 $+1$ 或 $-1$：另外 8 个格子跟着变，它始终是幻方。改动之后它多半不再"用 1 到 16 各一次"——线性代数只管"每条线的和相等"。',
          ]);

          /* ----- 图 1：c、a、b ----- */
          let c0 = 4, a0 = 1.5, b0 = -1, gotLo = false;
          const NS3 = LA.nullspace(MG.constraints(3));
          const snap = v => { const r = Math.round(v); return Math.abs(v - r) < 0.18 ? r : Math.round(v * 10) / 10; };
          const F = W.figure(fig, { title: '$\\cx M=\\ck c\\,J+\\ci a\\,M_a+\\ci b\\,M_b$', legend: [['gold', '幻方 $M$'], ['blue', '$c$'], ['green', '$(a,b)$']] });
          const p = new Plot(F.body, {
            xmin: -6.4, xmax: 17.2, ymin: -6.4, ymax: 6.4, equal: true, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.rect(-6, -6, 12, 12, { color: c.ink2, alpha: 0.2, width: 1, glow: false });
              for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) p.dot(i, j, { r: 1.3, color: c.muted, ring: 0, glow: false, alpha: 0.6 });
              p.seg(-6, 0, 6, 0, { color: c.axis, width: 1, glow: false });
              p.seg(0, -6, 0, 6, { color: c.axis, width: 1, glow: false });
              p.label('a', 6, 0, { dx: 7, size: 14, math: true, color: c.green });
              p.label('b', 0, 6, { dx: 8, dy: 6, size: 14, math: true, color: c.green });
              p.seg(0, 0, a0, b0, { color: c.green, width: 1.4, dash: [4, 4], glow: false });
              p.label(tup([a0, b0]), a0, b0, { dx: 12, dy: 16, size: 11.5, mono: true, color: c.green, bg: true });
              const rx = p.X(7.2), cell = Math.min((p.W - rx - 70) / 3.2, (p.H - 60) / 3.5, 66);
              drawSq(p, lucasF(c0, a0, b0), 3, { x: rx + 30, y: 14, cell, lines: true, lineAlpha: 0.3, sums: true, numColor: i => (i === 4 ? c.blue : c.gold), fill: i => (i === 4 ? Theme.a(c.blue, 0.14) : null) });
            },
          });
          p.handle({ get: () => [a0, b0], set: (x, y) => { a0 = snap(U.clamp(x, -6, 6)); b0 = snap(U.clamp(y, -6, 6)); upd(); }, color: 'green' });
          const sl = W.slider({ label: '$c$', min: -2, max: 10, step: 0.1, value: c0, color: 'blue', onInput: v => { c0 = v; upd(); } });
          const bLo = W.btn('洛书 (5, 3, 1)', () => { c0 = 5; a0 = 3; b0 = 1; sl.value = 5; F.setCaption('洛书：$5J+3M_a+1M_b$。'); upd(); }, { small: true, kind: 'accent' });
          const bR = W.btn('随便一个幻方', () => {
            let f, co, bot, guard = 0;
            do {
              bot = [U.randint(0, 9), U.randint(0, 9), U.randint(0, 9)];
              f = new Array(9).fill(0); NS3.forEach((v, k) => v.forEach((x, i) => { f[i] += bot[k] * x; }));
              co = coord3(f).c;
            } while ((Math.abs(co[1]) > 5.8 || Math.abs(co[2]) > 5.8) && guard++ < 50);
            [c0, a0, b0] = co; sl.value = c0;
            F.setCaption('电脑造的幻方：底行填 ' + tup(bot) + '，其余 6 格由方程算出；LA.inSpan 解出它的坐标 $(c,a,b)=(' + co.map(v => LA.texNum(v)).join(',\\,') + ')$。');
            upd();
          }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sl, bLo, bR);
          const ro = W.readouts(fig);
          const rC = W.readout('坐标 $(c,a,b)$', { parent: ro, color: 'gold' });
          const rS = W.readout('幻和 $3c$', { parent: ro, color: 'blue' });
          const rK = W.readout('8 条线的和都相等？', { parent: ro });
          F.setCaption('拖动绿点、拉动 $c$；按"洛书"或"随便一个幻方"。');
          function upd() {
            const f = lucasF(c0, a0, b0), chk = MG.isMagic(toSq(f, 3)), co = coord3(f).c;
            rC.set(tup(co));
            rS.set(fmtv(3 * c0));
            rK.set(chk.ok ? '✓' : '✗');
            if (!gotLo && near(c0, 5) && near(a0, 3) && near(b0, 1)) { gotLo = true; ctx.award('d8-basis'); }
            p.request();
          }
          upd();

          /* ----- 图 2：丢勒的方阵在 8 维空间里 ----- */
          let co4 = RHO_DU.slice(), selK = 0, geo2 = null;
          const F2 = W.figure(S2.fig, { title: '丢勒的方阵：8 维空间里的坐标', legend: [['gold', '自由格子 = 坐标'], ['ink2', '由方程算出']] });
          const p2 = new Plot(F2.body, {
            height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), cell = Math.min((p.W - 120) / 4.5, (p.H - 44) / 4.3, 60);
              const x = (p.W - 4 * cell) / 2 - 0.1 * cell, y = 8;
              geo2 = { x, y, cell };
              drawSq(p, from4(co4), 4, {
                x, y, cell, sums: true,
                fill: i => { const k = FREE4.indexOf(i); return k < 0 ? null : Theme.a(c.gold, k === selK ? 0.45 : 0.16); },
                numColor: i => (FREE4.includes(i) ? c.gold : null),
                ring: i => (FREE4.indexOf(i) === selK ? c.gold : null),
              });
            },
          });
          p2.pointer({
            down(x, y) {
              if (!geo2) return;
              const px = p2.X(x), py = p2.Y(y), j = Math.floor((px - geo2.x) / geo2.cell), i = Math.floor((py - geo2.y) / geo2.cell);
              if (i < 0 || i > 3 || j < 0 || j > 3) return;
              const k = FREE4.indexOf(i * 4 + j);
              if (k >= 0) { selK = k; upd2(); } else ctx.toast('这一格由方程算出来；点金色的格子');
            },
          });
          const bm = W.btn('−1', () => { co4[selK] -= 1; upd2(); }, { small: true });
          const bp = W.btn('+1', () => { co4[selK] += 1; upd2(); }, { small: true });
          const b0b = W.btn('回到丢勒', () => { co4 = RHO_DU.slice(); upd2(); }, { small: true, kind: 'quiet', icon: 'undo' });
          F2.controls.append(bm, bp, b0b);
          const ro2 = W.readouts(S2.fig);
          const r2C = W.readout('坐标（LA.inSpan 解出）', { parent: ro2, color: 'gold' });
          const r2S = W.readout('幻和', { parent: ro2 });
          const r2N = W.readout('1 到 16 各一次？', { parent: ro2 });
          function upd2() {
            const v = from4(co4), chk = MG.isMagic(toSq(v, 4)), back = coord4(v);
            r2C.set(back.ok ? tup(back.c) : '—');
            r2S.set((chk.ok ? '' : '✗ ') + fmtv(chk.sums[0]));
            r2N.set(isNormal(v, 16) ? '是（正规）' : '不是');
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 4 证明：为什么只有 8 个 ================= */
      {
        id: 'normal', kind: 'proof', title: '为什么只有 8 个',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '序章里你把 1 到 9 填进九宫格，大概试了好一阵。幻方空间里有无穷多个点；只许用 1 到 9 各一次，为什么只剩 8 个，而且全是洛书转一转、翻一翻？' });
          U.paras(text, [
            '右边左半是 $(a,b)$ 平面（$c$ 先定成 5，下面会说为什么）。把金点拖到整数格点上，右上角的九宫格实时算出；出界或重复的数标成{t|朱色}。看你能找到几个能用的点。',
            '**① 幻和是 15。** 三行恰好把每个格子盖住一次：$3s=1+2+\\cdots+9=45$，所以 $s=15$。',
            '**② 中心是 5。** 过中心的四条线——中间一行、中间一列、两条对角线——加起来是 $4\\times15=60$。它们把每个格子都盖住一次，只有中心被盖了四次：$$45+3c=60\\quad\\Longrightarrow\\quad c=5$$',
            '**③ 其余八格。** 把 $c=5$ 代进卢卡斯的通式，八个格子是 $$5\\pm a,\\quad 5\\pm b,\\quad 5\\pm(a+b),\\quad 5\\pm(a-b)$$ 它们必须恰好是 $1,2,3,4,6,7,8,9$。也就是说，八个"偏移" $\\pm a,\\pm b,\\pm(a+b),\\pm(a-b)$ 恰好是 $\\pm1,\\pm2,\\pm3,\\pm4$（右下角的数轴）。',
            '**④ 只能是 1 和 3。** 记 $x=|a|$、$y=|b|$。四个偏移的大小是 $x,\\ y,\\ x+y,\\ |x-y|$，要恰好是 $1,2,3,4$。最大的是 $x+y$，所以 $x+y=4$；$x$、$y$ 不能是 0，也不能相等（否则 $|x-y|=0$）。只剩 $\\{x,y\\}=\\{1,3\\}$——这时四个数是 $1,3,4,2$，正好。',
            '**⑤ 数一数。** 哪一个是 3（2 种）× $a$ 的正负（2 种）× $b$ 的正负（2 种）$=8$。',
          ]);
          W.qed(text);
          U.paras(text, [
            '这 8 个点都在圆 $a^2+b^2=10$ 上。第七章说过，正方形的 8 个对称把幻方空间送回自己；在 $(a,b)$ 平面上，它们恰好是转 $90^\\circ$ 和翻转——所以 8 个正规幻方都是洛书的"亲戚"。',
          ]);

          const valid = (a, b) => isNormal(lucasF(5, a, b), 9);
          const VALID = [];
          for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (valid(a, b)) VALID.push([a, b]);
          let a = 2, b = 2, revealed = false, told = false;
          const found = new Set();
          const bad = f => {
            const out = new Set(), cnt = {};
            f.forEach(v => { cnt[v] = (cnt[v] || 0) + 1; });
            f.forEach((v, i) => { if (v < 1 || v > 9 || !near(v, Math.round(v)) || cnt[v] > 1) out.add(i); });
            return out;
          };
          const F = W.figure(fig, { title: '$c=5$：在 $(a,b)$ 平面上找', legend: [['gold', '能用的点 · 九宫格'], ['blue', '中心 5'], ['accent', '用不了的数']] });
          const p = new Plot(F.body, {
            xmin: -4.9, xmax: 14.4, ymin: -4.9, ymax: 4.9, equal: true, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.rect(-4.5, -4.5, 9, 9, { color: c.ink2, alpha: 0.18, width: 1, glow: false });
              p.seg(-4.5, 0, 4.5, 0, { color: c.axis, width: 1, glow: false });
              p.seg(0, -4.5, 0, 4.5, { color: c.axis, width: 1, glow: false });
              p.label('a', 4.5, 0, { dx: 7, size: 14, math: true, color: c.muted });
              p.label('b', 0, 4.5, { dx: 8, dy: 4, size: 14, math: true, color: c.muted });
              if (revealed || found.size >= VALID.length) p.circle(0, 0, Math.sqrt(10), { color: c.gold, width: 1.2, dash: [4, 5], alpha: 0.7, glow: false });
              for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
                const fd = found.has(i + ',' + j) || (revealed && valid(i, j));
                p.dot(i, j, { r: fd ? 5 : 1.9, color: fd ? c.gold : c.muted, ring: fd ? 2 : 0, glow: fd });
              }
              // 九宫格
              const f = lucasF(5, a, b), bd = bad(f), x0 = p.X(5.3) + 14, cell = Math.min(p.sx(1.72), (p.H * 0.6) / 3.2, 60);
              drawSq(p, f, 3, {
                x: x0, y: 10, cell,
                fill: i => (bd.has(i) ? Theme.a(c.accent, 0.32) : i === 4 ? Theme.a(c.blue, 0.16) : null),
                numColor: i => (bd.has(i) ? c.accent : i === 4 ? c.blue : c.gold),
              });
              p.labelPx(bd.size ? '有 ' + bd.size + ' 个数用不了' : '1 到 9 各一次 ✓', x0 + 1.5 * cell, 10 + 3 * cell + 12, { align: 'center', size: 11.5, color: bd.size ? c.accent : c.gold });
              // 数轴：八个偏移
              const nx0 = x0 - 6, nx1 = p.W - 12, ny = p.H - 26, u = (nx1 - nx0) / 9.4, NX = t => (nx0 + nx1) / 2 + t * u;
              p.px(cx => {
                cx.globalAlpha = 0.7; cx.strokeStyle = c.axis; cx.lineWidth = 1;
                cx.beginPath(); cx.moveTo(nx0, ny); cx.lineTo(nx1, ny); cx.stroke();
                for (let t = -4; t <= 4; t++) {
                  cx.globalAlpha = t ? 0.75 : 0.4; cx.strokeStyle = t ? c.ink2 : c.muted;
                  cx.beginPath(); cx.arc(NX(t), ny, t ? 6 : 3, 0, Math.PI * 2); cx.stroke();
                }
              });
              for (let t = -4; t <= 4; t++) p.labelPx(String(t).replace('-', '−'), NX(t), ny + 15, { align: 'center', size: 10, num: true, color: c.muted });
              const offs = [a, -a, b, -b, a + b, -(a + b), a - b, -(a - b)], stack = {};
              offs.forEach(t => {
                const k = stack[t] = (stack[t] || 0) + 1, ok = t !== 0 && Math.abs(t) <= 4 && k === 1;
                const X = NX(U.clamp(t, -4.6, 4.6)), Y = ny - (k - 1) * 9;
                p.dot(p.ix(X), p.iy(Y), { r: 3.6, color: ok ? c.gold : c.accent, ring: 0 });
              });
              p.labelPx('八个偏移 ±a, ±b, ±(a+b), ±(a−b)', NX(0), ny - 22, { align: 'center', size: 11, color: c.muted });
            },
          });
          p.handle({ get: () => [a, b], set: (x, y) => { a = U.clamp(Math.round(x), -4, 4); b = U.clamp(Math.round(y), -4, 4); upd(); }, color: 'gold' });
          const bRev = W.btn('揭晓全部 8 个', () => { revealed = true; upd(); }, { small: true, kind: 'accent', icon: 'eye' });
          const bRe = W.btn('重来', () => { found.clear(); revealed = false; a = 2; b = 2; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(bRev, bRe);
          const ro = W.readouts(fig);
          const rP = W.readout('$(a,b)$', { parent: ro, color: 'gold' });
          const rF = W.readout('找到', { parent: ro, color: 'gold' });
          const rT = W.readout('能用的点（电脑逐个检查）', { parent: ro });
          rT.set(VALID.length + ' 个');
          function upd() {
            if (valid(a, b)) found.add(a + ',' + b);
            rP.set(tup([a, b]));
            rF.set(found.size + ' / ' + VALID.length);
            if (!told && (revealed || found.size >= VALID.length)) {
              told = true;
              ctx.award('d8-normal');
              const names = VALID.map(([x, y]) => {
                const M = MG.LUCAS(5, x, y), s = SYMS.find(([, f]) => f(LO).flat().every((v, i) => v === M.flat()[i]));
                return '$' + tup([x, y]).replace(/−/g, '-') + '$' + (s ? ' ' + s[0] : '');
              });
              const msg = W.callout(null, { kind: 'good', title: '8 个，一个不少', text: '能用的点是 ' + names.join('、') + '。括号外写的是：它是洛书经过哪一种转动或翻转得到的（逐个比对）。' });
              if (!ctx.more([msg])) text.appendChild(msg);
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 趣题：幻方的乘方 ================= */
      {
        id: 'power', kind: 'puzzle', title: '幻方的乘方',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '两个幻方**相加**还是幻方：幻方组成一个子空间。那**相乘**呢？把洛书 $L$ 当成一个矩阵，自己乘自己：',
            '$$L^2=' + texSq(LO) + '^2$$',
          ]);
          const L2 = LA.mul(LO, LO), s2 = MG.isMagic(L2).sums;
          W.quiz(text, {
            q: '$L^2$ 还是幻方吗？',
            options: ['是：8 条线的和都是 $15^2=225$', '行、列的和都相等，对角线不行', '行、列的和也不再相等', '算出来连整数都不是了'],
            answer: 1,
            explain: `三行、三列的和都是 $${s2[0]}$，副对角线也是 $${s2[7]}$，主对角线却是 $${s2[6]}$。`,
            onResult: () => {
              const tmp = el('div');
              U.paras(tmp, ['右边把乘方一路算下去：奇数次方又是幻方，偶数次方只差在主对角线（换一个幻方试试，也一样）。为什么？']);
              {
                  const N = LA.sub(LO, LA.scale(J3, 5)), N3 = LA.mul(N, LA.mul(N, N));
                  const kk = [0, 1, 2].flatMap(i => [0, 1, 2].map(j => [i, j])).find(([i, j]) => Math.abs(N[i][j]) > 1e-9);
                  const q = N3[kk[0]][kk[1]] / N[kk[0]][kk[1]];
                  const prop = N3.flat().every((v, i) => near(v, q * N.flat()[i]));
                  U.paras(tmp, [
                    '**行和列**：全 1 向量满足 $L\\mathbf 1=15\\,\\mathbf 1$——它是 $L$ 的特征向量，特征值就是幻和（卷二）。于是 $L^k\\mathbf 1=15^k\\,\\mathbf 1$，每一行的和都是 $15^k$；列也一样，因为 $\\mathbf 1^{\\mathsf T}L=15\\,\\mathbf 1^{\\mathsf T}$。',
                    '**对角线**：拆成直和 $L=5J+N$（第五章）。$N$ 的每行、每列和为 0，所以 $JN=NJ=0$，交叉项全消失：$$L^k=5^k\\,3^{k-1}J+N^k$$',
                    `$N$ 的迹是 0（主对角线和为 0），又有 $N\\mathbf 1=\\vec 0$（行列式为 0）。凯莱—哈密顿定理（第七章）就给出 $N^3=qN$——洛书的 $N$ 算出来 $q=${LA.fmt(q, 3).replace('−', '-')}$${prop ? '' : '（数值有误差）'}。所以 $N^3,N^5,\\dots$ 都是 $N$ 的倍数，还是零和幻方；$N^2$ 却不是。`,
                    '结论：**3×3 幻方的奇数次方都是幻方**。幻方空间对加法和数乘封闭，对乘法不封闭——可它们之间还藏着这样一条规律。',
                  ]);
              }
              const els = Array.from(tmp.children);
              if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
            },
          });

          let k = 1, which = 'lo', RM = MG.LUCAS(4, 2, -1);
          const base = () => (which === 'lo' ? LO : RM);
          const powK = () => { let P = base(); for (let i = 1; i < k; i++) P = LA.mul(P, base()); return P; };
          const F = W.figure(fig, { title: '$M^k$ 的八条线', legend: [['green', '行'], ['accent', '列'], ['violet', '对角线']] });
          const p = new Plot(F.body, {
            height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), P = powK().flat(), s = drawSq(p, P, 3, { x: 0, y: 0, cell: 0 });
              const cell = Math.min((p.W - 190) / 3.3, (p.H - 60) / 3.5, 86), x = (p.W - 3 * cell) / 2 + 10, y = 14;
              drawSq(p, P, 3, { x, y, cell, lines: true, lineAlpha: 0.22, sums: true, sumBad: li => Math.abs(s[li] - s[0]) > 1e-6 * Math.abs(s[0]), numColor: () => c.gold });
              p.texPx('pw', (which === 'lo' ? 'L' : 'M') + '^{' + k + '}', x - 22, y + 1.5 * cell, { size: 22, color: 'gold', ax: 1 });
            },
          });
          const segK = W.seg([1, 2, 3, 4, 5].map(v => ({ label: '$k=' + v + '$', value: v })), { value: k, onChange: v => { k = v; upd(); } });
          segK.classList.add('mg-seg5');
          const segW = W.seg([{ label: '洛书', value: 'lo' }, { label: '随便一个幻方', value: 'rand' }], {
            value: which, onChange: v => {
              which = v;
              if (v === 'rand') { let a, b; do { a = U.randint(-3, 3); b = U.randint(-3, 3); } while (!a || !b || Math.abs(a) === Math.abs(b)); RM = MG.LUCAS(U.randint(1, 5), a, b); }
              upd();
            },
          });
          F.controls.append(segK, segW);
          const ro = W.readouts(fig);
          const rR = W.readout('行、列的和', { parent: ro, color: 'green' });
          const rD = W.readout('主对角线', { parent: ro, color: 'violet' });
          const rA = W.readout('副对角线', { parent: ro, color: 'violet' });
          function upd() {
            const s = MG.isMagic(powK()).sums, same = v => Math.abs(v - s[0]) <= 1e-6 * Math.abs(s[0]);
            rR.set((s.slice(0, 6).every(same) ? '' : '✗ ') + fmtv(s[0]));
            rD.set((same(s[6]) ? '✓ ' : '✗ ') + fmtv(s[6]));
            rA.set((same(s[7]) ? '✓ ' : '✗ ') + fmtv(s[7]));
            F.setCaption(which === 'lo' ? '$L$ = 洛书。' : '随手造的幻方 $M=' + texSq(RM) + '$（$c$、$a$、$b$ 都是整数）。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用 · 艺术 · 建筑：圣家族大教堂的 33 ================= */
      {
        id: 'sagrada', kind: 'world', tag: '艺术 · 建筑', title: '圣家族大教堂的 33',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '巴塞罗那的圣家族大教堂由高迪（Antoni Gaudí）设计。1987 年起，雕塑家苏比拉克斯（Josep Maria Subirachs，1927–2014）为它的**受难立面**创作雕塑。在"犹大之吻"那组雕塑旁，刻着一个 $4\\times4$ 的数阵。',
            '它的每行、每列、两条对角线的和都是 $33$——传统上认为，这是耶稣受难时的年龄。',
            '它不是正规幻方：$10$ 和 $14$ 各出现两次，$12$ 和 $16$ 没有出现。可线性代数不在乎这些：每条线的和都相等，它就是 $4\\times4$ 幻方空间（8 维）里的一个点。',
            '它和丢勒的方阵是什么关系？常见的说法是：把丢勒的方阵转 $180^\\circ$，再把其中四个格子各减去 1。右边一步步做一遍，每一步都用 LA.MAGIC.isMagic 检查。',
          ]);
          const ROT = SYMS[2][1](DU), RF = ROT.flat(), E0 = LA.sub(ROT, SAGRADA).flat();
          // 每行、每列、每条对角线恰好一个 1 的 E：在 4! 个置换里逐个检查
          const ES = [];
          (function perm(a, k) {
            if (k === a.length) {
              const E = new Array(16).fill(0); a.forEach((j, i) => { E[i * 4 + j] = 1; });
              if (MG.isMagic(toSq(E, 4)).ok) ES.push(E);
              return;
            }
            for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; }
          })([0, 1, 2, 3], 0);
          const i0 = ES.findIndex(E => E.every((v, i) => v === E0[i]));
          if (i0 > 0) ES.unshift(ES.splice(i0, 1)[0]);
          // 挑格子凑出幻和：逐个检查 2¹⁶ 种挑法
          const pickCount = f => {
            const s0 = MG.isMagic(toSq(f, 4)).sums[0], by = {};
            let tot = 0;
            for (let m = 1; m < 65536; m++) { let s = 0, k = 0; for (let i = 0; i < 16; i++) if (m >> i & 1) { s += f[i]; k++; } if (near(s, s0)) { by[k] = (by[k] || 0) + 1; tot++; } }
            return { s0, by, tot };
          };
          const PC = pickCount(SAGRADA.flat());
          U.paras(text, [
            '减去的那个 $E$ 很特别：每行、每列、每条对角线里恰好有一个 1——它本身就是一个**幻和为 1 的幻方**。幻和 34 的幻方减去幻和 1 的幻方，还在空间里，幻和是 $34-1=33$：子空间对减法封闭（第二章）。',
            `能这样减的 $E$ 一共有几种？电脑把 4×4 的 24 种"每行每列一个 1"的排法逐个检查：${ES.length} 种。按"换一种 E"看看别的结果，它们的幻和也都是 33。`,
            `大教堂的官方博客说，从这个方阵里挑几个格子凑出 33，一共有 310 种挑法。右边的电脑也数了一遍：3 格 ${PC.by[3] || 0} 种、4 格 ${PC.by[4] || 0} 种、5 格 ${PC.by[5] || 0} 种、6 格 ${PC.by[6] || 0} 种、7 格 ${PC.by[7] || 0} 种，合计 ${PC.tot} 种。`,
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '幻和是一个线性函数：$\\text{幻和}(M-E)=\\text{幻和}(M)-\\text{幻和}(E)$。所有幻和为 33 的 $4\\times4$ 幻方，组成 8 维幻方空间里一张不过原点的 7 维"平面"（第二章的仿射子空间）；苏比拉克斯的数阵是这张平面上的一个点，丢勒的方阵在旁边那张"幻和 34"的平面上。' });

          let stage = 2, E = ES[0].slice(), eIdx = 0, geo = null;
          const curM = () => (stage === 0 ? DUF : stage === 1 ? RF : RF.map((v, i) => v - E[i]));
          const F = W.figure(fig, { title: '从丢勒到苏比拉克斯', legend: [['gold', '减去 1 的格子'], ['green', '行'], ['accent', '列'], ['violet', '对角线']] });
          const p = new Plot(F.body, {
            height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), cell = Math.min((p.W - 230) / 4.4, (p.H - 54) / 4.4, 56), x = 46, y = 12;
              geo = { x, y, cell };
              const f = curM(), s = MG.isMagic(toSq(f, 4)).sums;
              drawSq(p, f, 4, {
                x, y, cell, lines: true, lineAlpha: 0.16, sums: true, sumBad: li => !near(s[li], s[0]),
                fill: i => (stage === 2 && E[i] ? Theme.a(c.gold, 0.3) : null),
                numColor: i => (stage === 2 && E[i] ? c.gold : null),
              });
              if (stage === 2) {
                const ce = cell * 0.46, ex = p.W - 4 * ce - 30, ey = y + cell * 0.6;
                p.labelPx('E', ex + 2 * ce, ey - 14, { align: 'center', size: 14, math: true, color: c.gold });
                drawSq(p, E, 4, { x: ex, y: ey, cell: ce, sums: true, fmt: v => String(v), numColor: i => (E[i] ? c.gold : c.muted) });
                p.labelPx('−', ex - 18, ey + 2 * ce, { align: 'center', size: 22, color: c.ink2 });
              }
            },
          });
          p.pointer({
            down(x, y) {
              if (!geo) return;
              const px = p.X(x), py = p.Y(y), j = Math.floor((px - geo.x) / geo.cell), i = Math.floor((py - geo.y) / geo.cell);
              if (i < 0 || i > 3 || j < 0 || j > 3) return;
              if (stage !== 2) { stage = 2; segS.value = 2; }
              E[i * 4 + j] = E[i * 4 + j] ? 0 : 1; upd();
            },
          });
          const segS = W.seg([{ label: '丢勒（1514）', value: 0 }, { label: '转 180°', value: 1 }, { label: '减去 E', value: 2 }], { value: stage, onChange: v => { stage = v; upd(); } });
          const bE = W.btn('换一种 E', () => { eIdx = (eIdx + 1) % ES.length; E = ES[eIdx].slice(); stage = 2; segS.value = 2; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(segS, bE);
          const ro = W.readouts(fig);
          const rS = W.readout('幻和', { parent: ro, color: 'gold' });
          const rM = W.readout('是幻方吗', { parent: ro });
          const rP = W.readout('挑格子凑出幻和', { parent: ro });
          const rC = W.readout('8 维坐标', { parent: ro });
          function upd() {
            const f = curM(), chk = MG.isMagic(toSq(f, 4)), co = coord4(f);
            rS.set(chk.ok ? fmtv(chk.sums[0]) : '不一致');
            rM.set(chk.ok ? '✓' : '✗（点格子改 E）');
            rP.set(chk.ok ? pickCount(f).tot + ' 种' : '—');
            rC.set(co.ok ? tup(co.c) : '不在幻方空间里');
            const isSag = stage === 2 && f.every((v, i) => near(v, SAGRADA.flat()[i]));
            F.setCaption(stage === 0 ? '丢勒的方阵：幻和 34。' : stage === 1 ? '转 180° 之后：还是幻和 34（第七章：对称把幻方送回幻方）。'
              : isSag ? '转 180° 再减去 $E$：正是受难立面上的数阵，幻和 33。点格子可以自己改 $E$。' : '换了一个 $E$：' + (chk.ok ? '幻和仍是 33，但已经不是大教堂上的那一个。' : '这个 $E$ 不是每行、每列、每条对角线各一个 1，减完就不是幻方了。'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 计算机：让电脑数一数 ================= */
      {
        id: 'computing', kind: 'world', tag: '计算机', title: '让电脑数一数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          let F16 = 1; for (let k = 2; k <= 16; k++) F16 *= k;
          U.paras(text, [
            '线性代数告诉我们幻方空间有多大。可"用 1 到 $n^2$ 各一次"的正规幻方有几个，就不是线性问题了：它要一个个数——而且数目大得吓人。',
            '**3×3**：把 1 到 9 填进 9 个格子，共有 $9!=362\\,880$ 种填法。电脑可以老老实实一个个试：右边选"3×3"，按"开始数"。',
            `**4×4**：$16!\\approx${(F16 / 1e13).toFixed(2)}\\times10^{13}$ 种填法，就算每秒试一亿种，也要 ${Math.round(F16 / 1e8 / 3600)} 个小时。`,
            '线性代数先帮一把：幻方空间是 8 维，再加上"幻和是 34"这个方程，只剩 **7 个**格子能自由填，其余 9 个格子由行化简后的方程算出来（右图金色的是自由格子）。电脑只在这 7 个格子上搜索，一边填一边检查：算出来的数必须是 1 到 16 的整数、不能和别的重复。',
          ]);
          const after = el('div');
          text.appendChild(after);
          U.paras(text, [
            '再往上，就要靠更聪明的算法和更多的电脑：$5\\times5$ 的正规幻方有 275 305 224 个，1973 年由施罗佩尔（Richard Schroeppel）用计算机算出；$6\\times6$ 有 17 753 889 197 660 635 632 个——2024 年，日本山梨大学的 Hidetoshi Mino 租用数百块显卡，把它完整数了两遍才确认。$7\\times7$ 以上至今只有估计。（这些数都不计转一转、翻一翻。）',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: `线性代数把 16 个未知数压成 7 个：要试的组合从 $16!$ 缩到最多 $16\\times15\\times\\cdots\\times10\\approx${(F16 / 362880 / 1e7).toFixed(1)}\\times10^{7}$，一边填一边剪枝，还要少得多。但它只回答"空间有多大"；空间里有几个"整数、不重复"的点，要靠组合数学和算力。` });

          /* ----- 3×3：逐个排列（堆排列法） ----- */
          function make3() {
            return { n: 3, A: [1, 2, 3, 4, 5, 6, 7, 8, 9], c: new Array(9).fill(0), i: 1, tried: 0, found: 0, done: false, last: null, ms: 0, first: true };
          }
          const mag9 = f => f[0] + f[1] + f[2] === 15 && f[3] + f[4] + f[5] === 15 && f[6] + f[7] + f[8] === 15 && f[0] + f[3] + f[6] === 15 && f[1] + f[4] + f[7] === 15 && f[2] + f[5] + f[8] === 15 && f[0] + f[4] + f[8] === 15 && f[2] + f[4] + f[6] === 15;
          function run3(S, budget) {
            const A = S.A, c = S.c;
            if (S.first) { S.first = false; S.tried++; if (mag9(A)) { S.found++; S.last = A.slice(); } }
            while (budget-- > 0 && S.i < 9) {
              const i = S.i;
              if (c[i] < i) {
                if (i % 2 === 0) [A[0], A[i]] = [A[i], A[0]]; else [A[c[i]], A[i]] = [A[i], A[c[i]]];
                S.tried++; if (mag9(A)) { S.found++; S.last = A.slice(); }
                c[i]++; S.i = 1;
              } else { c[i] = 0; S.i++; }
            }
            if (S.i >= 9) S.done = true;
          }
          /* ----- 4×4：先行化简（8 维 + 幻和 34），再在 7 个自由格子上回溯 ----- */
          const Aug = MG.constraints(4).map(r => [...r, 0]);
          const row0 = new Array(16).fill(0); MG.lines(4)[0].forEach(k => { row0[k] = 1; });
          Aug.push([...row0, 34]);
          const RA = LA.rref(Aug);
          const PIV = RA.pivots.filter(j => j < 16), FR = U.range(16).filter(j => !PIV.includes(j));
          const DEP = PIV.map((d, i) => ({ d, rhs: RA.R[i][16], co: FR.map(f => RA.R[i][f]) }));
          const NEED = DEP.map(x => FR.filter((f, k) => Math.abs(x.co[k]) > 1e-12));
          const ORDER = [];
          while (ORDER.length < FR.length) {
            let best = null, bs = -1;
            FR.forEach(f => {
              if (ORDER.includes(f)) return;
              const s = NEED.filter(st => st.includes(f) && st.every(g => g === f || ORDER.includes(g))).length;
              if (s > bs) { bs = s; best = f; }
            });
            ORDER.push(best);
          }
          const CHECKS = ORDER.map(() => []);
          DEP.forEach((x, j) => { let last = 0; NEED[j].forEach(f => { last = Math.max(last, ORDER.indexOf(f)); }); CHECKS[last].push(j); });
          function make4() {
            return { n: 4, x: new Array(16).fill(0), used: new Array(17).fill(false), depth: 0, cand: new Array(ORDER.length).fill(1), set: ORDER.map(() => []), asg: new Array(ORDER.length).fill(false), tried: 0, found: 0, done: false, last: null, ms: 0 };
          }
          function unassign(S, i) {
            const f = ORDER[i];
            S.used[S.x[f]] = false; S.x[f] = 0;
            S.set[i].forEach(cl => { S.used[S.x[cl]] = false; S.x[cl] = 0; });
            S.set[i] = []; S.asg[i] = false;
          }
          function run4(S, budget) {
            while (budget-- > 0) {
              const i = S.depth;
              if (i < 0) { S.done = true; return; }
              if (S.asg[i]) unassign(S, i);
              let v = S.cand[i];
              while (v <= 16 && S.used[v]) v++;
              if (v > 16) { S.cand[i] = 1; S.depth--; continue; }
              S.cand[i] = v + 1;
              const f = ORDER[i];
              S.x[f] = v; S.used[v] = true; S.asg[i] = true; S.tried++;
              let ok = true;
              for (const j of CHECKS[i]) {
                const D = DEP[j];
                let val = D.rhs;
                for (let k = 0; k < FR.length; k++) if (D.co[k]) val -= D.co[k] * S.x[FR[k]];
                const r = Math.round(val);
                if (Math.abs(val - r) > 1e-9 || r < 1 || r > 16 || S.used[r]) { ok = false; break; }
                S.x[D.d] = r; S.used[r] = true; S.set[i].push(D.d);
              }
              if (!ok) continue;
              if (i === ORDER.length - 1) { S.found++; S.last = S.x.slice(); continue; }
              S.depth = i + 1; S.cand[i + 1] = 1; S.asg[i + 1] = false;
            }
          }

          let mode = 4, running = false, told = { 3: false, 4: false };
          let S = make4();
          const COUNTS = [[3, '1', 0], [4, '880', Math.log10(880)], [5, '275 305 224', Math.log10(275305224)], [6, '17 753 889 197 660 635 632', Math.log10(Number('17753889197660635632'))]];
          const F = W.figure(fig, { title: '让电脑数一数', legend: [['gold', '自由格子'], ['blue', '方程算出的格子']] });
          const p = new Plot(F.body, {
            height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), n = S.n, cell = Math.min((p.W * 0.5 - 70) / n, (p.H - 70) / (n + 0.6), 64), x = 40, y = 16;
              const vals = n === 3 ? (S.done && S.last ? S.last : S.A) : (S.done && S.last ? S.last : S.x);
              const showLast = n === 4 && !running && S.last && !S.done;
              const vv = showLast ? S.last : vals;
              drawSq(p, vv, n, {
                x, y, cell, sums: n === 3 || vv.every(v => v > 0),
                fmt: v => (v ? String(v) : ''),
                fill: i => (n === 4 ? (FR.includes(i) ? Theme.a(c.gold, 0.16) : Theme.a(c.blue, 0.08)) : null),
                numColor: i => (n === 4 ? (FR.includes(i) ? c.gold : c.blue) : (mag9(vv) ? c.gold : c.ink2)),
              });
              p.labelPx(n === 3 ? (mag9(vv) ? '这一种是幻方 ✓' : '正在试的填法') : (vv.every(v => v > 0) ? (showLast || S.done ? '找到的最后一个' : '找到一个') : '正在填的格子'), x + n * cell / 2, y + n * cell + 34, { align: 'center', size: 11.5, color: c.muted });
              // 对数柱状图
              const bx0 = p.W * 0.56, bx1 = p.W - 12, by0 = 22, by1 = p.H - 38, top = 20;
              const Y = lg => by1 - lg / top * (by1 - by0), bw = (bx1 - bx0) / COUNTS.length;
              p.px(cx => {
                cx.globalAlpha = 0.6; cx.strokeStyle = c.axis; cx.lineWidth = 1;
                cx.beginPath(); cx.moveTo(bx0, by1); cx.lineTo(bx1, by1); cx.stroke();
                [0, 5, 10, 15, 20].forEach(e => { cx.globalAlpha = 0.18; cx.beginPath(); cx.moveTo(bx0, Y(e)); cx.lineTo(bx1, Y(e)); cx.stroke(); });
                COUNTS.forEach(([nn, , lg], i) => {
                  const on = nn === n;
                  cx.globalAlpha = on ? 0.85 : 0.45; cx.fillStyle = on ? c.gold : c.ink2;
                  cx.fillRect(bx0 + i * bw + bw * 0.22, Y(lg) - 2, bw * 0.56, Math.max(2, by1 - Y(lg) + 2));
                });
              });
              [0, 10, 20].forEach(e => p.labelPx('10' + (e ? (e === 10 ? '¹⁰' : '²⁰') : '⁰'), bx0 - 4, Y(e), { align: 'right', size: 10, num: true, color: c.muted }));
              COUNTS.forEach(([nn, s, lg], i) => {
                const cxp = bx0 + (i + 0.5) * bw, on = nn === n;
                p.labelPx(nn + '×' + nn, cxp, by1 + 11, { align: 'center', size: 11, num: true, color: on ? c.gold : c.muted });
                const short = s.length > 12 ? '1.78×10¹⁹' : s.length > 6 ? '2.75×10⁸' : s;
                p.labelPx(short, cxp, Y(lg) - 10, { align: 'center', size: 10.5, mono: true, color: on ? c.gold : c.ink2 });
              });
              p.labelPx('正规幻方的个数（不计旋转翻转，对数刻度）', (bx0 + bx1) / 2, by1 + 27, { align: 'center', size: 10.5, color: c.muted });
            },
          });
          const segM = W.seg([{ label: '3×3：一个个试', value: 3 }, { label: '4×4：先行化简', value: 4 }], { value: mode, onChange: v => { mode = v; running = false; play.playing = false; S = v === 3 ? make3() : make4(); upd(); } });
          const play = W.playBtn(on => { if (S.done) { S = mode === 3 ? make3() : make4(); } running = on; upd(); }, { small: true, label: '开始数' });
          const again = W.btn('重来', () => { running = false; play.playing = false; S = mode === 3 ? make3() : make4(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(segM, play, again);
          const ro = W.readouts(fig);
          const rT = W.readout('已试', { parent: ro });
          const rF = W.readout('找到', { parent: ro, color: 'gold' });
          const rMs = W.readout('计算用时（不算等待）', { parent: ro });
          const rD = W.readout('÷ 8（转一转、翻一翻）', { parent: ro, color: 'gold' });
          function upd() {
            rT.set(S.tried.toLocaleString('en-US').replace(/,/g, ' '));
            rF.set(String(S.found));
            rMs.set((S.ms / 1000).toFixed(2) + ' 秒');
            rD.set(S.done ? String(S.found / 8) : '—');
            F.setCaption(S.n === 3 ? '9! = 362 880 种填法，一个个检查八条线。'
              : '自由格子（行化简后的非主元列）：' + FR.map(k => 'x' + sub(k + 1)).join(' ') + '；搜索顺序 ' + ORDER.map(k => 'x' + sub(k + 1)).join(' → ') + '。');
            p.request();
          }
          function finish() {
            running = false; play.playing = false;
            if (told[S.n]) return;
            told[S.n] = true;
            const msg = W.callout(null, {
              kind: 'good', title: S.n === 3 ? '3×3：数完了' : '4×4：数完了',
              text: S.n === 3 ? `试了 ${S.tried.toLocaleString('en-US').replace(/,/g, ' ')} 种填法，找到 ${S.found} 个幻方：$${S.found}\\div8=${S.found / 8}$——只有洛书一个"本质不同"的（前面"为什么只有 8 个"证明了这一点）。`
                : `只填 7 个自由格子，试了约 ${(S.tried / 1e6).toFixed(1)} 百万次，找到 ${S.found} 个：$${S.found}\\div8=${S.found / 8}$，正是弗朗尼克 1693 年列出的数。`,
            });
            if (!ctx.more([msg])) after.appendChild(msg);
          }
          U.loop(() => {
            if (!running || S.done) return;
            // 每帧只做一小段，让人看得见它在试（3×3 约 4 秒、4×4 约 5 秒）；"计算用时"只算真正计算的时间
            const t0 = performance.now();
            if (S.n === 3) run3(S, 1600); else run4(S, 5000);
            S.ms += performance.now() - t0;
            upd();
            if (S.done) finish();
          });
          upd();
        },
      },

      /* ================= 8 应用 · 统计 · 实验设计：田里的拉丁方 ================= */
      {
        id: 'latin', kind: 'world', tag: '统计 · 实验设计', title: '田里的拉丁方',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么需要拉丁方', text: '要比较 4 种肥料哪种好，最简单的办法是把田分成小块，每块撒一种，秋天称产量。麻烦在于田本身就不均匀：北边土肥、南边土瘦，东西两边浇水也不一样。要是肥料 A 正好都撒在北边，它就白占了便宜。怎样排，才能让土地的差别不影响比较？' });
          U.paras(text, [
            '1919 年起，统计学家费希尔（Ronald Fisher）在英国洛桑试验站分析田间试验。1926 年，他在《田间试验的布置》一文里推荐了**拉丁方**：把田分成 $4\\times4$ 块，每一行、每一列里，每种肥料恰好出现一次。',
            '右边是一块示意的田（数据是示意）：格子越亮土越肥，肥力 = 行的效应 + 列的效应。点一块地可以换肥料。先看"按行排"有多糟，再按"拉丁方"。',
            '为什么拉丁方管用？把肥料 A 所在的格子记成 1、其余记成 0，得到一个每行、每列恰好一个 1 的矩阵 $P_A$——一个行和、列和都是 1 的"半幻方"。肥力 $r_i+c_j$ 落在 A 上的总和是 $$\\sum_{i,j}P_A[i][j]\\,(r_i+c_j)=\\sum_i r_i+\\sum_j c_j$$ 对 B、C、D 也一模一样：比较的时候，土地的差别整个抵消了。',
            '拉丁方的名字来自欧拉。他 1782 年发表的论文就叫《关于一种新幻方的研究》，里面提出了"36 名军官问题"：6 个团、每团 6 种军衔各一人，能不能排成 $6\\times6$ 的方阵，让每行、每列里团和军衔都不重复？这要两个"正交"的拉丁方叠在一起。欧拉没找到，猜测它不存在；1901 年，塔里（Gaston Tarry）逐一排查，证明确实无解。',
          ]);
          const DA = LO.map(r => r.map(v => Math.floor((v - 1) / 3))), DB = LO.map(r => r.map(v => (v - 1) % 3));
          const cA = coord3(DA.flat()).c, cB = coord3(DB.flat()).c;
          const comb = LA.add(LA.add(LA.scale(cA, 3), cB), [1, 0, 0]);
          U.paras(text, [
            `洛书本身就是两个正交拉丁方的组合。把洛书的每个数减 1，写成三进制的两位数：十位组成拉丁方 $A$，个位组成拉丁方 $B$（下面第二张图）。它们的对角线和也都是 3，所以本身就是幻方；LA.inSpan 算出它们的坐标 $A=${tup(cA).replace(/−/g, '-')}$、$B=${tup(cB).replace(/−/g, '-')}$。于是 $$3A+B+J=${tup(comb).replace(/−/g, '-')}=\\text{洛书}$$`,
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '拉丁方里的每种符号都给出一个置换矩阵，置换矩阵都在"半幻方"空间里（行和、列和都是 1）。土地的差别是 $r_i+c_j$ 这样的"行 + 列"，它和每个置换矩阵配对的结果都一样——这就是"区组"能抵消系统差异的道理。' });

          const RE = [2.4, 0.8, -0.8, -2.4], CE = [-1.2, -0.4, 0.4, 1.2], BASE = 10, TRUE = [0.5, 0, -0.5, 1.0];   // 示意
          const NAMES = ['A', 'B', 'C', 'D'];
          let lay = U.range(16).map(k => Math.floor(k / 4)), geo = null;
          const yieldAt = k => BASE + RE[Math.floor(k / 4)] + CE[k % 4] + TRUE[lay[k]];
          const est = t => { const ks = U.range(16).filter(k => lay[k] === t); return ks.length ? ks.reduce((s, k) => s + yieldAt(k), 0) / ks.length : null; };
          const isLatin = () => U.range(4).every(i => new Set(U.range(4).map(j => lay[i * 4 + j])).size === 4 && new Set(U.range(4).map(j => lay[j * 4 + i])).size === 4);
          const pal = () => { const c = C(); return [c.gold, c.blue, c.green, c.violet]; };
          const F = W.figure(fig, { title: '一块示意的田', legend: [['gold', 'A'], ['blue', 'B'], ['green', 'C'], ['violet', 'D']] });
          const p = new Plot(F.body, {
            height: 280, axes: false, grid: false,
            draw(p) {
              const c = C(), P = pal(), cell = Math.min((p.W * 0.5 - 40) / 4, (p.H - 56) / 4, 60), x = 30, y = 26;
              geo = { x, y, cell };
              const fert = k => RE[Math.floor(k / 4)] + CE[k % 4], fmin = -3.6, fmax = 3.6;
              p.px(cx => {
                for (let k = 0; k < 16; k++) {
                  cx.globalAlpha = 0.06 + 0.4 * (fert(k) - fmin) / (fmax - fmin); cx.fillStyle = c.ink;
                  cx.fillRect(x + (k % 4) * cell + 1.5, y + Math.floor(k / 4) * cell + 1.5, cell - 3, cell - 3);
                }
                cx.globalAlpha = 0.4; cx.strokeStyle = c.ink2; cx.lineWidth = 1; cx.strokeRect(x, y, 4 * cell, 4 * cell);
                cx.globalAlpha = 1; cx.textAlign = 'center'; cx.textBaseline = 'middle';
                cx.font = '600 ' + Math.round(cell * 0.42) + 'px ' + NUMF;
                for (let k = 0; k < 16; k++) { cx.fillStyle = P[lay[k]]; cx.fillText(NAMES[lay[k]], x + (k % 4 + 0.5) * cell, y + (Math.floor(k / 4) + 0.5) * cell + 1); }
              });
              p.labelPx('北：土更肥', x + 2 * cell, y - 12, { align: 'center', size: 11, color: c.muted });
              p.labelPx('南：土更瘦', x + 2 * cell, y + 4 * cell + 12, { align: 'center', size: 11, color: c.muted });
              // 柱状图：每种肥料的平均产量 vs 真实效果（示意）
              const bx0 = p.W * 0.56, bx1 = p.W - 14, by0 = 26, by1 = p.H - 34, lo = 6, hi = 14;
              const Y = v => by1 - (v - lo) / (hi - lo) * (by1 - by0), bw = (bx1 - bx0) / 4;
              p.px(cx => {
                cx.globalAlpha = 0.6; cx.strokeStyle = c.axis; cx.lineWidth = 1;
                cx.beginPath(); cx.moveTo(bx0, by1); cx.lineTo(bx1, by1); cx.stroke();
                for (let t = 0; t < 4; t++) {
                  const e = est(t), x0 = bx0 + t * bw + bw * 0.2, w = bw * 0.6;
                  if (e != null) { cx.globalAlpha = 0.55; cx.fillStyle = P[t]; cx.fillRect(x0, Y(e), w, by1 - Y(e)); }
                  cx.globalAlpha = 0.95; cx.strokeStyle = c.ink; cx.lineWidth = 1.6; cx.setLineDash([4, 3]);
                  cx.beginPath(); cx.moveTo(x0 - 4, Y(BASE + TRUE[t])); cx.lineTo(x0 + w + 4, Y(BASE + TRUE[t])); cx.stroke(); cx.setLineDash([]);
                }
              });
              for (let t = 0; t < 4; t++) {
                const e = est(t), cxp = bx0 + (t + 0.5) * bw;
                p.labelPx(NAMES[t], cxp, by1 + 11, { align: 'center', size: 12, color: P[t] });
                p.labelPx(e == null ? '—' : e.toFixed(1), cxp, (e == null ? by1 : Y(e)) - 10, { align: 'center', size: 10.5, mono: true, color: c.ink2 });
              }
              p.labelPx('平均产量；虚线 = 真实效果（示意）', (bx0 + bx1) / 2, by0 - 14, { align: 'center', size: 10.5, color: c.muted });
            },
          });
          p.pointer({
            down(x, y) {
              if (!geo) return;
              const px = p.X(x), py = p.Y(y), j = Math.floor((px - geo.x) / geo.cell), i = Math.floor((py - geo.y) / geo.cell);
              if (i < 0 || i > 3 || j < 0 || j > 3) return;
              lay[i * 4 + j] = (lay[i * 4 + j] + 1) % 4; upd();
            },
          });
          const bBad = W.btn('按行排', () => { lay = U.range(16).map(k => Math.floor(k / 4)); upd(); }, { small: true, kind: 'quiet' });
          const bRnd = W.btn('随便排', () => { lay = U.shuffle(U.range(16).map(k => k % 4)); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          const bLat = W.btn('拉丁方', () => {
            const pr = U.shuffle(U.range(4)), pc = U.shuffle(U.range(4)), ps = U.shuffle(U.range(4));
            lay = U.range(16).map(k => ps[(pr[Math.floor(k / 4)] + pc[k % 4]) % 4]); upd();
          }, { small: true, kind: 'accent' });
          F.controls.append(bBad, bRnd, bLat);
          const ro = W.readouts(fig);
          const rB = W.readout('最大偏差', { parent: ro, color: 'accent' });
          const rL = W.readout('每行、每列各一次？', { parent: ro });
          function upd() {
            const bias = U.range(4).map(t => { const e = est(t); return e == null ? null : e - BASE - TRUE[t]; });
            const mx = Math.max(...bias.map(v => (v == null ? 0 : Math.abs(v))));
            rB.set(bias.some(v => v == null) ? '有的肥料没撒' : LA.fmt(mx, 2));
            rL.set(isLatin() ? '✓ 拉丁方' : '✗');
            p.request();
          }
          upd();

          /* ----- 图 2：洛书 = 3A + B + J ----- */
          let show = 2;
          const F2 = W.figure(fig, { title: '洛书 = $3A+B+J$', legend: [['gold', '洛书'], ['green', '拉丁方 $A$、$B$']] });
          const p2 = new Plot(F2.body, {
            height: 170, axes: false, grid: false,
            draw(p) {
              const c = C(), cell = Math.min((p.W - 150) / 9.6, (p.H - 40) / 3.2, 36), y = 22, gap = cell * 3 + 44;
              const x0 = (p.W - (2 * gap + 3 * cell)) / 2;
              const pairs = show === 2;
              const items = [['A（十位）', DA.flat(), c.green, show === 0 || pairs], ['B（个位）', DB.flat(), c.green, show === 1 || pairs], [pairs ? '配对 (A, B)' : '洛书', pairs ? DA.flat().map((v, i) => v * 10 + DB.flat()[i]) : LOF, c.gold, true]];
              items.forEach(([nm, vals, col, on], k) => {
                const x = x0 + k * gap;
                drawSq(p, vals, 3, { x, y, cell, alpha: on ? 1 : 0.35, fmt: v => (k === 2 && pairs ? String(v).padStart(2, '0') : String(v)), numColor: () => col });
                p.labelPx(nm, x + 1.5 * cell, y - 11, { align: 'center', size: 11.5, color: on ? col : c.muted });
              });
              p.labelPx(pairs ? '9 对两两不同：A 与 B 正交' : show === 0 ? 'A 的每行、每列、两条对角线：0 + 1 + 2 = 3' : 'B 的每行、每列、两条对角线：0 + 1 + 2 = 3', p.W / 2, y + 3 * cell + 16, { align: 'center', size: 11.5, color: c.ink2 });
            },
          });
          const segP = W.seg([{ label: '十位 $A$', value: 0 }, { label: '个位 $B$', value: 1 }, { label: '配对', value: 2 }], { value: show, onChange: v => { show = v; p2.request(); } });
          F2.controls.append(segP);
        },
      },

      /* ================= 9 试炼：全卷综合 ================= */
      {
        id: 'trial', kind: 'boss', title: '全卷试炼', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '全卷试炼：十道题，把这一卷从头走一遍——向量空间、子空间、核与像、维数、直和、四个基本子空间、不变子空间，最后是幻方。',
            '**规则**：你有 **三颗心**，答错一题失去一颗；心耗尽，试炼失败，可以重来。答完第五题后有一次**补给**。最终剩下几颗心，就得几颗星。',
            '答完之后，去亲手解出终极问题。',
          ]);
          const log = el('div');
          text.appendChild(log);
          const QS = [
            { q: '下面哪一个**是**向量空间？', o: ['所有次数不超过 2 的多项式', '所有正数', '平面上一条不过原点的直线', '各分量之和为 1 的所有三元数组'], a: 0, e: '两个次数 ≤ 2 的多项式相加、乘一个数，次数还是 ≤ 2，零多项式也在里面。正数乘 $-1$ 就不是正数了；不过原点的直线、"和为 1"的数组都不含零向量（第一章）。' },
            { q: '方程组 $A\\vec x=\\vec b$（$\\vec b\\ne\\vec 0$）的全部解，组成的集合……', o: ['不是子空间：它不含零向量', '是子空间', '只有零向量一个', '一定是空集'], a: 0, e: '$A\\vec 0=\\vec 0\\ne\\vec b$，零向量不是解。它是齐次解组成的子空间平移出去的"仿射子空间"：通解 = 特解 + 齐次解（第二章）。' },
            { q: '一个 $3\\times5$ 的矩阵秩为 3，它的零空间是几维？', o: ['2', '3', '5', '0'], a: 0, e: '秩 + 零化度 = 未知数个数：$3+\\dim\\ker A=5$，所以是 2 维（第三章）。' },
            { q: '次数不超过 3 的多项式组成的空间，维数是？', o: ['4', '3', '无穷大', '9'], a: 0, e: '$1,\\,x,\\,x^2,\\,x^3$ 是一组基：4 维（第四章）。' },
            { q: '$\\mathbb R^3$ 里两个不同的、过原点的平面 $U$、$V$，$\\dim(U\\cap V)=$？', o: ['1', '0', '2', '3'], a: 0, e: '两个不同的平面张成整个空间，$\\dim(U+V)=3$，所以 $\\dim(U\\cap V)=2+2-3=1$：交于一条直线（第五章）。' },
            { q: '一个 $4\\times6$ 的矩阵秩为 3，它的左零空间是几维？', o: ['1', '3', '2', '6'], a: 0, e: '左零空间是 $A^{\\mathsf T}$ 的零空间，在 $\\mathbb R^4$ 里，维数 $m-r=4-3=1$（第六章）。' },
            { q: '绕 $z$ 轴转 $90^\\circ$ 的旋转，下面哪一个是它的不变子空间？', o: ['$xy$ 平面', '$xy$ 平面里的直线 $y=x$', '平面 $x=0$', '$xz$ 平面里的直线 $z=x$'], a: 0, e: '$xy$ 平面里的向量转完还在 $xy$ 平面里；$z$ 轴也不动。$xy$ 平面里的任何一条直线都被转走了（第七章）。' },
            { q: '3×3 幻方的 7 个约束方程，秩为什么是 6 而不是 7？', o: ['三行之和 = 三列之和，有一条是多余的', '两条对角线的方程是同一个', '中心格没有出现在方程里', '方程太多，电脑算不准'], a: 0, e: '所有行的和加起来、所有列的和加起来，都是全部格子之和；行都相等、前两列也相等，第三列就自动相等（第三章、本章）。' },
            { q: '$4\\times4$ 幻方组成的空间是几维？', o: ['8', '16', '10', '4'], a: 0, e: '$n^2-2n=16-8=8$：10 条线、9 个方程、秩 8（本章）。' },
            { q: '用 1 到 9 各一次填成的 3×3 幻方，中心一定是？', o: ['5', '1', '9', '不一定'], a: 0, e: '过中心的四条线之和 $4\\times15=60=45+3c$，所以 $c=5$（本章）。' },
          ];
          const MAXH = 3;
          let qi = 0, hearts = MAXH, hints = 0, boonTaken = false, over = false, rightN = 0, told = false;
          const F = W.figure(fig, { title: '最后一块拼图之前' });
          const hEl = W.hearts(MAXH, hearts);
          const prog = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          F.extra.append(prog);
          const hintInfo = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          const head = el('div', { class: 'mg-trial-head' }, hEl, hintInfo);
          const areaEl = el('div', { class: 'mg-trial-body' });
          F.body.append(head, areaEl);
          function status() {
            hEl.set(hearts);
            prog.textContent = over ? '' : '第 ' + Math.min(qi + 1, QS.length) + ' / ' + QS.length + ' 题';
            hintInfo.innerHTML = hints ? U.icon('hint') + ' 排除提示 ×' + hints : '';
          }
          function load() {
            status();
            areaEl.innerHTML = '';
            const Q = QS[qi];
            const order = U.shuffle(Q.o.map((_, i) => i));
            const ans = order.indexOf(Q.a);
            areaEl.appendChild(el('div', { class: 'quiz-q', html: U.md(Q.q) }));
            let hintBtn = null;
            const qz = W.quiz(areaEl, {
              options: order.map(i => Q.o[i]), answer: ans, explain: Q.e,
              onResult: ok => {
                if (hintBtn) { hintBtn.remove(); hintBtn = null; }
                if (ok) rightN++;
                else {
                  hearts--;
                  status();
                  if (hearts <= 0) { U.timeout(fail, 650); return; }
                }
                const last = qi >= QS.length - 1;
                const nb = W.btn(last ? '放上最后一块拼图' : '下一题', () => {
                  if (last) return win();
                  if (qi === 4 && !boonTaken) return boon();
                  qi++; load();
                }, { kind: 'primary', small: true, icon: 'right' });
                nb.style.marginTop = '14px';
                areaEl.appendChild(nb);
              },
            });
            if (hints > 0) {
              hintBtn = W.btn('使用排除提示', () => {
                if (hints <= 0) return;
                hints--;
                const btns = U.$$('.quiz-opt', qz);
                U.shuffle(btns.map((b, i) => i).filter(i => i !== ans)).slice(0, 2).forEach(i => { btns[i].disabled = true; btns[i].classList.add('dim'); });
                hintBtn.remove(); hintBtn = null;
                status();
              }, { small: true, kind: 'quiet', icon: 'hint' });
              hintBtn.style.marginTop = '10px';
              areaEl.appendChild(hintBtn);
            }
          }
          function boon() {
            boonTaken = true;
            areaEl.innerHTML = '';
            areaEl.appendChild(el('div', { class: 'quiz-q', text: '补给站' }));
            areaEl.appendChild(el('p', { class: 'muted', style: { margin: '0' }, text: '中场休息：两样奖励，只能挑一样。' }));
            const row = el('div', { class: 'mg-boon-row' });
            const heal = el('button', { class: 'mg-boon', type: 'button', html: '<b>' + U.icon('heart') + ' 补给</b>恢复一颗心' + (hearts >= MAXH ? '（你的心是满的）' : '。') });
            const lens = el('button', { class: 'mg-boon', type: 'button', html: '<b>' + U.icon('hint') + ' 一面透镜</b>获得一次"排除提示"：在之后任意一题中去掉两个错误选项。' });
            if (hearts >= MAXH) heal.disabled = true;
            heal.addEventListener('click', () => { hearts = Math.min(MAXH, hearts + 1); qi++; load(); });
            lens.addEventListener('click', () => { hints++; qi++; load(); });
            row.append(heal, lens);
            areaEl.appendChild(row);
            status();
          }
          function fail() {
            over = true; status();
            areaEl.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '这一次没能放上拼图' }), W.hearts(MAXH, 0)),
              el('p', { html: '你走到了第 <b>' + (qi + 1) + '</b> 题。翻回前面的章节看看，再来。' }));
            r.appendChild(W.btn('重新挑战', start, { kind: 'primary', small: true, icon: 'refresh' }));
            areaEl.appendChild(r);
          }
          function win() {
            over = true; status();
            const stars = hearts;
            ctx.stars(stars);
            ctx.complete();
            areaEl.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '最后一块拼图，就位' }), W.starsRow(stars)),
              el('p', { html: '十道题答对 <b>' + rightN + '</b> 道，剩下 <b>' + hearts + '</b> 颗心。' + (rightN === QS.length ? '十道全对——这一卷你读透了。' : '翻到下一幕，去解出终极问题。') }));
            r.appendChild(W.btn('再挑战一次', start, { small: true, kind: 'quiet', icon: 'refresh' }));
            areaEl.appendChild(r);
            if (!told) {
              told = true;
              const msg = W.callout(null, { kind: 'good', title: '试炼完成', text: '下一幕：一个 7×9 的约束矩阵、一张草稿——一行一行解出所有的幻方。' });
              if (!ctx.more([msg])) log.appendChild(msg);
            }
          }
          function start() { qi = 0; hearts = MAXH; hints = 0; boonTaken = false; over = false; rightN = 0; load(); }
          start();
        },
      },

      /* ================= 10 尾声：终极问题的答案（纸带） ================= */
      {
        id: 'epilogue', kind: 'story', title: '终极问题的答案',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到序章的问题：一个 3×3 的数阵，每行、每列、两条对角线的和都相同——这样的幻方有多少种？八块拼图已经到齐了七块，只差动手算。',
            '**第一步**，把 9 个格子排成 $\\mathbb R^9$ 里的一个向量，写出约束：每条线的和减去第一行的和等于 0——7 个齐次方程（第二章）。',
            '**第二步**，行化简：每一列选一个主元，化成 1，再把这一列的其他数都消成 0。纸带每行做完一列（第三章）。',
            '**第三步**，读出零空间：自由变量有几个，幻方空间就是几维；每个自由变量给一个基向量（第四章）。',
            '**第四步**，求洛书的坐标，再换成卢卡斯那组好看的基；最后只许用 1 到 9，数一数有几个（本章）。',
            '右边就是这张草稿。按"**下一步**"，一行一行往下算。',
          ]);
          const after = el('div');
          text.appendChild(after);

          const A3 = MG.constraints(3), GJ = gjSteps(A3), RR = LA.rref(A3), NS = LA.nullspace(A3), LEFT = LA.leftNull(A3)[0];
          const FREE3 = U.range(9).filter(j => !RR.pivots.includes(j));
          const agree = GJ.length && GJ[GJ.length - 1].M.every((r, i) => r.every((v, j) => near(v, RR.R[i][j])));
          const cN = LA.inSpan(NS, LOF).c, cL = coord3(LOF).c;
          const NORM = normals3();
          const allSym = NORM.every(([c, a, b]) => { const f = lucasF(c, a, b); return SYMS.some(([, g]) => g(LO).flat().every((v, i) => v === f[i])); });
          const EQN = ['第 2 行', '第 3 行', '第 1 列', '第 2 列', '第 3 列', '主对角线', '副对角线'];
          const leftTxt = (() => {
            const s = LEFT.find(v => Math.abs(v) > 1e-9) > 0 ? 1 : -1, pos = [], neg = [];
            LEFT.forEach((v, i) => { if (v * s > 1e-9) pos.push(CIRC[i]); else if (v * s < -1e-9) neg.push(CIRC[i]); });
            return pos.join(' + ') + (neg.length ? ' − ' + neg.join(' − ') : '') + ' = 0';
          })();
          const stages = [{ k: 'A' }].concat(GJ.map((g, i) => ({ k: 'piv', g, i })), [{ k: 'zero' }, { k: 'null' }, { k: 'cN' }, { k: 'cL' }, { k: 'norm' }]);
          let si = 0, told = false;
          const lines = [];
          const F = W.figure(fig, { title: '一张草稿：所有的幻方', legend: [['blue', '主元'], ['accent', '多余的方程'], ['gold', '幻方 · 坐标']] });
          const disp = el('div', { class: 'calc-disp' }, el('span', { class: 'cd-expr' }), el('span', { class: 'cd-val' }));
          const matEl = el('div', { class: 'mg-mat' });
          const tape = el('div', { class: 'tape mg-tape' });
          const keys = magicKeys(false);
          F.body.append(disp, matEl, tape, keys);
          const next = W.btn('下一步', () => step(true), { kind: 'accent', small: true, icon: 'step' });
          const all = W.btn('一口气算完', () => { while (si < stages.length) step(false); refresh(true); }, { kind: 'quiet', small: true });
          const again = W.btn('重来', () => reset(), { kind: 'quiet', small: true, icon: 'refresh' });
          F.controls.append(next, all, again);

          const line = (cls, k, t, s) => ({ cls, k, t, s });
          /** 约束矩阵的 TeX：处理过的主元蓝、当前主元行金、消成 0 的行朱、0 用灰 */
          function texA(M, o = {}) {
            const rows = M.map((r, i) => r.map((v, j) => {
              const t = LA.texNum(v);
              if (o.zeroRow != null && i >= o.zeroRow) return '\\ct{' + t + '}';
              if (Math.abs(v) < 1e-12) return '\\cm{0}';
              if (o.piv && o.piv.some(([pr, pc]) => pr === i && pc === j)) return '\\ck{' + t + '}';
              if (o.row === i) return '\\cx{' + t + '}';
              return t;
            }).join(' & ')).join(' \\\\ ');
            const tag = M.map((_, i) => (o.row === i ? '\\cm{\\leftarrow\\ ' + o.note + '}' : o.zeroRow != null && i >= o.zeroRow ? '\\ct{\\leftarrow\\ 0=0}' : '\\phantom{\\leftarrow}')).join(' \\\\ ');
            return '\\left[\\begin{array}{ccccccccc}' + rows + '\\end{array}\\right]\\begin{array}{l}' + tag + '\\end{array}';
          }
          function reset() {
            si = 0; lines.length = 0;
            lines.push(line('tp-x', '', '9 个格子 = ℝ⁹ 里的一个向量；8 条线：3 行、3 列、2 条对角线', '9 个未知数'));
            const key = keys.querySelector('[data-k="洛"]');
            if (key) { key.className = 'ck off mg-wide'; key.title = '所有的幻方：终章会点亮它'; }
            refresh(false);
          }
          function step(anim) {
            if (si >= stages.length) return;
            const st = stages[si++];
            if (st.k === 'A') lines.push(line('mg-op', 'A', '每条线的和 − 第一行的和 = 0', A3.length + ' 个方程'));
            else if (st.k === 'piv') {
              const g = st.g;
              lines.push(line('mg-op', 'R_{' + (g.row + 1) + '}', '第 ' + (g.col + 1) + ' 列：取第 ' + (g.from + 1) + ' 行作主元' + (g.from !== g.row ? '（换到第 ' + (g.row + 1) + ' 行）' : '') + '，÷ ' + fmtv(g.pv) + '，消去其余 ' + g.elim + ' 行', '主元 ' + (st.i + 1)));
            } else if (st.k === 'zero') lines.push(line('mg-zero', 'R_{' + A3.length + '}', '最后一行消成 0 = 0：方程 ' + leftTxt + '（三列之和 = 三行之和）', '秩 ' + RR.rank));
            else if (st.k === 'null') lines.push(line('mg-op', 'N', '自由变量 ' + FREE3.map(j => 'x' + sub(j + 1)).join(' ') + '（底行）：每个给一个基向量', 'dim = 9 − ' + RR.rank + ' = ' + NS.length));
            else if (st.k === 'cN') lines.push(line('mg-x', '\\cx L', '洛书 = ' + cN.map((v, i) => fmtv(v) + '·N' + sub(i + 1)).join(' + ') + '：坐标就是它的底行', tup(cN)));
            else if (st.k === 'cL') lines.push(line('mg-x', '\\cx L', '换成卢卡斯的基：' + fmtv(cL[0]) + '·J + ' + fmtv(cL[1]) + '·Mₐ + ' + fmtv(cL[2]) + '·M_b', tup(cL)));
            else if (st.k === 'norm') {
              const cs = [...new Set(NORM.map(v => v[0]))];
              lines.push(line('mg-ans', '洛', '只用 1–9：c = ' + cs.join('、') + '，{|a|, |b|} = {1, 3}', NORM.length + ' 个'));
              lines.push(line('tp-x', '', allSym ? '它们全是洛书转一转、翻一翻（逐个比对）' : '其中有不是洛书对称的', agree ? '与 LA.rref 一致 ✓' : '—'));
            }
            refresh(anim);
            if (si >= stages.length) finish();
          }
          function refresh(anim) {
            tape.innerHTML = '';
            lines.forEach((L1, i) => {
              const fresh = anim && i >= lines.length - (stages[si - 1] && stages[si - 1].k === 'norm' ? 2 : 1) ? ' fresh' : '';
              if (L1.cls === 'tp-x') tape.appendChild(el('div', { class: 'tp-line tp-x' + fresh, html: '<span>' + U.esc(L1.t) + '</span><span>' + U.esc(L1.s) + '</span>' }));
              else tape.appendChild(el('div', { class: 'tp-line ' + L1.cls + fresh },
                el('span', { class: 'tp-k', html: L1.k ? U.tex(L1.k) : '' }),
                el('span', { class: 'tp-t', text: L1.t, title: L1.t }),
                el('span', { class: 'tp-s', text: L1.s })));
            });
            tape.scrollTop = tape.scrollHeight;
            const st = stages[si - 1];
            let tex = null;
            if (!st) matEl.innerHTML = '<div class="mg-ph">' + U.md('每条线的和都等于第一行的和：$7$ 个方程、$9$ 个未知数。<br>按"下一步"：先写出约束矩阵 $A$。') + '</div>';
            else if (st.k === 'A') tex = 'A=' + texA(A3);
            else if (st.k === 'piv') {
              const piv = GJ.slice(0, st.i + 1).map(g => [g.row, g.col]);
              tex = texA(st.g.M, { piv, row: st.g.row, note: '\\text{主元}' });
            } else if (st.k === 'zero') tex = texA(GJ[GJ.length - 1].M, { piv: GJ.map(g => [g.row, g.col]), zeroRow: RR.rank });
            else if (st.k === 'null') tex = NS.map((v, i) => 'N_' + (i + 1) + '=' + texSq(toSq(v, 3))).join(',\\ ');
            else if (st.k === 'cN') tex = '\\cx{' + texSq(LO) + '}=' + cN.map((v, i) => fmtv(v) + '\\,N_' + (i + 1)).join('+');
            else if (st.k === 'cL') tex = '\\cx{' + texSq(LO) + '}=' + LA.texNum(cL[0]) + '\\ck{J}+' + LA.texNum(cL[1]) + '\\ci{M_a}+' + LA.texNum(cL[2]) + '\\ci{M_b}';
            else if (st.k === 'norm') {
              const sq = NORM.map(([c, a, b]) => texSq(MG.LUCAS(c, a, b), '\\cx'));
              tex = '\\begin{array}{cccc}' + sq.slice(0, 4).join(' & ') + '\\\\[14pt]' + sq.slice(4).join(' & ') + '\\end{array}';
            }
            if (tex) matEl.innerHTML = U.tex(tex, false) + (st.k === 'zero' ? '<div class="mg-note">' + EQN.map((e, i) => CIRC[i] + ' ' + e).join('　') + '（各减去第 1 行）</div>' : '');
            const [ex, val] = disp.children;
            const done = si >= stages.length;
            if (done) { ex.textContent = '3 维 · 洛书 = ' + tup(cL); val.textContent = NORM.length + ' 个'; }
            else if (si === 0) { ex.textContent = '还没开始'; val.textContent = '—'; }
            else {
              ex.textContent = '第 ' + si + ' / ' + stages.length + ' 步';
              val.textContent = st.k === 'A' ? A3.length + ' × 9' : st.k === 'piv' ? '主元 ' + (st.i + 1) : st.k === 'zero' ? '秩 ' + RR.rank : st.k === 'null' ? 'dim ' + NS.length : st.k === 'cN' ? tup(cN) : st.k === 'cL' ? tup(cL) : NORM.length + ' 个';
            }
            next.disabled = done; all.disabled = done;
          }
          function finish() {
            const key = keys.querySelector('[data-k="洛"]');
            if (key) { key.className = 'ck lit mg-wide mg-fresh'; key.title = '所有的幻方'; }
            ctx.award('d8-final');
            if (told) return;
            told = true;
            const tmp = el('div');
            tmp.appendChild(W.callout(null, {
              kind: 'good', title: '终极问题 · 已解答',
              text: `7 个方程、秩 ${RR.rank}，所有 3×3 幻方组成 $\\mathbb R^9$ 里一个 **${NS.length} 维**的子空间：$$\\cx M=\\ck c\\,J+\\ci a\\,M_a+\\ci b\\,M_b$$ 洛书的坐标是 $${tup(cL).replace(/−/g, '-')}$。允许填任意的数，幻方有无穷多个；只许用 1 到 9 各一次，恰好 ${NORM.length} 个——全是洛书转一转、翻一翻。`,
            }));
            U.paras(tmp, [
              '**洛**键亮了。这一卷没有用到新的计算：仍是第六章那套消元，只是我们学会了换一种眼光看它的结果——解集是一个空间，它有维数、有基、有坐标，还能拆成直和、被对称送回自己。',
            ]);
            L.h(tmp, '全卷手记');
            [
              '**向量空间**：能相加、能伸缩、满足八条规则的东西都是向量——箭头、多项式、函数、数列、幻方。',
              '**子空间**：含零、对加法和数乘封闭；齐次方程组的解集是子空间，所有幻方组成 $\\mathbb R^9$ 的一个子空间。',
              '**核与像**：$\\ker A$ 是被压成零的，$\\operatorname{im}A$ 是列空间；秩 + 零化度 = 未知数个数。',
              '**维数**：基里向量的个数，与基的选法无关；有了基，空间就和 $\\mathbb R^n$ 一样，每个向量都有坐标。',
              '**直和**：$\\dim(U+V)=\\dim U+\\dim V-\\dim(U\\cap V)$；幻方 = 常数幻方 ⊕ 零和幻方。',
              '**四个基本子空间**：行空间 ⊥ 零空间，列空间 ⊥ 左零空间，维数 $r,\\,n-r,\\,r,\\,m-r$；那条多余的约束住在左零空间里。',
              '**不变子空间**：$A(U)\\subseteq U$；转一转、翻一翻，幻方还是幻方。',
              '**幻方空间**：$n\\times n$ 幻方是 $n^2-2n$ 维；3×3 是 $cJ+aM_a+bM_b$，洛书 $=(5,3,1)$，用 1 到 9 只有 8 个。',
            ].forEach(t => tmp.appendChild(el('ul', { class: 'note-1' }, el('li', { html: U.md(t) }))));
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
          }
          reset();
        },
      },

      /* ================= 11 收获：全书收尾 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：所有的幻方',
        render(body, ctx) {
          const NORM = normals3(), cL = coord3(LOF).c, E33 = LA.sub(SYMS[2][1](DU), SAGRADA);
          const res = Book.milestone(body, ctx, {
            text: [
              `一个 3×3 的数阵，每行、每列、两条对角线的和都相同——这样的幻方有多少种？只许用 1 到 9：${NORM.length} 个，全是洛书转一转、翻一翻。允许填任意的数：无穷多个，可它们组成一个 **3 维空间**，三个数 $(c,a,b)$ 就写出全部；洛书是 $${tup(cL).replace(/−/g, '-')}$。`,
              `更一般地，$n\\times n$ 幻方组成 $n^2-2n$ 维的空间：$2n+1$ 个约束里恰好有一条多余。丢勒的方阵是 8 维空间里的一个点；圣家族大教堂上的 33，是它转 180° 再减去一个幻和为 ${MG.isMagic(E33).sums[0]} 的幻方。`,
              '终极问题有了答案。八块拼图全部到齐，**洛**键亮了。',
              '这也是《纵横》的最后一页。四卷书，四个问题，一句话说完：',
              '**卷一 · 变换**：两个球面方程一减，二次变一次；5 颗卫星、一个 $4\\times4$ 的方程组，手机就知道你在哪里。',
              '**卷二 · 不变**：网页的排名，是谷歌矩阵特征值为 1 的那个特征向量——一遍遍地乘，就把它算出来。',
              '**卷三 · 最近**：把一千多个欧洲人的 DNA 投影到最伸展的两个方向上，散点自己排成了欧洲地图。',
              '**附卷 · 空间**：所有 3×3 幻方组成一个 3 维空间，洛书是其中的 $(5,3,1)$。',
              '卫星、网页、基因、幻方，看上去毫不相干，用的却是同一种语言：把对象写成向量，把关系写成矩阵，再问它们组成的空间有多大、朝哪里伸展、在什么变换下不变。',
            ],
            extra(t) { t.appendChild(el('div', { class: 'fig calc-mini' }, magicKeys(true))); },
            notes: [
              '**维数**：$n\\times n$ 幻方 $n^2-2n$ 维（3、8、15、24……），半幻方 $(n-1)^2+1$ 维；$2\\times2$ 是例外，只有常数。',
              '**一组基**：$J$、$M_a$、$M_b$；中心 $c$，幻和 $3c$；坐标由解方程组得到，丢勒方阵的 8 个坐标就是它 8 个自由格子里的数。',
              '**只有 8 个**：中心必为 5，$\\{|a|,|b|\\}=\\{1,3\\}$，$2\\times2\\times2=8$。',
              '**乘方**：3×3 幻方的奇数次方还是幻方——全 1 向量是特征向量，零和部分满足 $N^3=qN$。',
              '**应用**：苏比拉克斯的 33 = 丢勒转 180° − 一个幻和为 1 的幻方；电脑先行化简再搜索，数出 4×4 的 880 个；拉丁方让每种肥料"沾到"每一行、每一列各一次，洛书 = $3A+B+J$。',
            ],
          });
          res.text.appendChild(el('div', { class: 'mg-end', text: '—— 全书完 ——' }));
        },
      },
    ],
  });
})();
