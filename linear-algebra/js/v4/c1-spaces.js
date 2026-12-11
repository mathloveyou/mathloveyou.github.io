/* =========================================================
   《纵横》附卷 · 第一章 不只是箭头（向量空间）
   ---------------------------------------------------------
   幕表：
    1 peano     · story               · 格拉斯曼与皮亚诺（"一列 n 个数"：n 从 2 拖到 9，逐个分量首尾相接；n = 9 时排成 3×3）
    2 axioms    · lesson              · 八条规则（箭头图示 + 同一条规则在幻方上算一遍）       → 卡 d1-axioms
    3 polys     · lesson              · 多项式是向量（两条抛物线逐点相加 = 系数相加；拖动系数条）→ 卡 d1-zoo
    4 film      · film                · 长镜头：不只是箭头（js/v4/films/f1-spaces.js，插在 polys 之后）
    5 functions · lesson              · 声音也是向量（和弦逐点相加；降噪：f + (−f) = 0）       → 卡 d1-zero
    6 superpose · world（物理学）     · 两列水波相遇（两个波源的干涉图样 = 各自图样之和）
    7 qubit     · world（量子计算）   · 量子比特的叠加态（单位圆上的 α|0⟩ + β|1⟩，测量 100 次）
    8 cie       · world（色彩科学）   · 配不出来的颜色（CIE 1931 配色：系数为负，"加到对面"）
    9 notspace  · puzzle              · 哪些是向量空间（六个集合，先判断再看反例）
   10 infinite  · deep                · 无穷维（方波的傅里叶坐标；坐标平方和有限——希尔伯特的空间）
   11 quiz      · challenge（3 星）   · 向量空间五题
   12 milestone · reward              · 里程碑：幻方是向量
   色彩：空间里的向量（箭头、多项式、函数、幻方）金 · 第二个向量 绿 · 和、组合的结果 紫；
         看线的图里：行 绿、列 朱、对角线 紫（与封面一致）；集合本身（"这一块是不是空间"）用蓝色底；跑出集合的反例用朱。
         cie 一幕的三条配色函数用光的本色（红、绿、蓝），不按本卷的语义色。
   示意数据：两个音的频率、噪声波形、水波参数、配色函数（由 CIE 1931 标准观察者的解析近似换算，见 cie 幕注释）。
   规格见 zongheng/SPEC-v4.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const MG = LA.MAGIC, LINES = MG.lines(3), LOSHU = MG.LOSHU.flat();
  const LC = ['green', 'green', 'green', 'accent', 'accent', 'accent', 'violet', 'violet'];

  Book.card({ id: 'd1-axioms', chapter: 'spaces', name: '向量空间', formula: '\\begin{gathered}\\vec u+\\vec v=\\vec v+\\vec u,\\ \\ (\\vec u+\\vec v)+\\vec w=\\vec u+(\\vec v+\\vec w)\\\\\\vec v+\\vec 0=\\vec v,\\ \\ \\vec v+(-\\vec v)=\\vec 0,\\ \\ 1\\vec v=\\vec v\\\\a(b\\vec v)=(ab)\\vec v,\\ \\ a(\\vec u+\\vec v)=a\\vec u+a\\vec v,\\ \\ (a+b)\\vec v=a\\vec v+b\\vec v\\end{gathered}', desc: '一个集合，能做加法和数乘（结果还在集合里），并且遵守这八条规则，就叫向量空间，里面的东西都叫向量——不管它们是箭头、数阵、多项式还是声音。' });
  Book.card({ id: 'd1-zoo', chapter: 'spaces', name: '向量空间动物园', formula: '\\mathbb R^n,\\ \\ \\mathcal P_n,\\ \\ \\mathbb R^{3\\times3},\\ \\ \\{f:\\mathbb R\\to\\mathbb R\\},\\ \\ \\{(a_1,a_2,\\dots)\\}', desc: '一列 $n$ 个数；次数不超过 $n$ 的多项式（系数就是坐标）；所有 $3\\times3$ 数阵（其中包括全部幻方）；所有函数（逐点相加）；所有数列（逐项相加）——都是向量空间。' });
  Book.card({ id: 'd1-zero', chapter: 'spaces', name: '零向量与负向量', formula: '0\\cdot\\vec v=\\vec 0,\\qquad(-1)\\cdot\\vec v=-\\vec v', desc: '每个向量空间都有零向量（零多项式、全 0 的数阵、处处为 0 的函数——一片安静）。$\\vec v$ 的负向量就是 $(-1)\\vec v$：降噪耳机放出的正是噪声的负向量。两条等式只用八条规则就能推出来。' });

  if (!document.getElementById('css-z4-spaces')) {
    document.head.appendChild(el('style', { id: 'css-z4-spaces', text: [
      '.z4s-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; min-height: 2.3em; white-space: nowrap; }',
      '.z4s-eq .katex { font-size: 1.0em; }',
      '.z4s-eq .z4s-note { display: inline-block; font: 500 12px/1.4 var(--sans); color: var(--muted); letter-spacing: .04em; margin: 0 10px; }',
      '.z4s-rules { margin: .2em 0 .6em; padding-left: 1.6em; }',
      '.z4s-rules li { margin: .12em 0; line-height: 1.75; }',
      '.z4s-rules li .z4s-n { display: inline-block; min-width: 6.2em; font: 500 12.5px/1.4 var(--sans); color: var(--muted); }',
      '.z4s-q2 .quiz-opts { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '.z4s-q3 .quiz-opts { grid-template-columns: repeat(3, minmax(0, 1fr)); }',
      '.z4s-q3 .quiz-opt, .z4s-q2 .quiz-opt { justify-content: center; }',
    ].join('\n') }));
  }

  /* =========================================================
     小工具
     ========================================================= */
  const fmtv = (v, d = 1) => (v == null ? '' : Math.abs(v - Math.round(v)) < 1e-9 ? LA.fmt(Math.round(v), 0) : LA.fmt(v, d));
  const tn = (v, d = 2) => LA.fmt(v, d).replace('−', '-');
  const sumsOf = f => LINES.map(l => l.reduce((t, k) => t + f[k], 0));
  const isMagicF = f => { const s = sumsOf(f); return s.every(v => Math.abs(v - s[0]) < 1e-9); };
  const addF = (a, b) => a.map((v, i) => v + b[i]);
  const scF = (k, a) => a.map(v => k * v);
  const snap = (v, st = 0.1) => Math.round(v / st) * st;
  const more = (ctx, parent, paras, extra) => {
    const tmp = el('div');
    U.paras(tmp, paras || []);
    if (extra) extra(tmp);
    const els = Array.from(tmp.children);
    if (!ctx.more(els)) els.forEach(e => parent.appendChild(e));
  };
  const toggleEl = (label, on, onChange) => {
    const cb = el('input', { type: 'checkbox' });
    cb.checked = !!on;
    cb.addEventListener('change', () => onChange(cb.checked));
    const t = el('label', { class: 'toggle' }, cb, el('span', { class: 'tg' }), el('span', { class: 'small', text: label }));
    t.input = cb;
    return t;
  };
  /** 图框里、画布下方的一行公式 */
  function eqStrip(F) {
    const d = el('div', { class: 'z4s-eq' });
    F.el.insertBefore(d, F.controls);
    let last = null;
    d.set = tex => { if (tex !== last) { last = tex; d.innerHTML = U.tex(tex); } };
    return d;
  }
  /** 一列数写成 (a, b, c)；mac 是色彩宏 */
  const tup = (v, mac, d = 1) => (mac ? mac + '{' : '') + '(' + v.map(x => tn(x, d)).join(',\\,') + ')' + (mac ? '}' : '');
  /** 归一化画布（世界坐标 [0,1]²）里的一块"窗格"：r = [x0, x1, y0, y1]，v = 它自己的视窗 */
  function pane(r, v) {
    const fx = x => r[0] + (x - v.xmin) / (v.xmax - v.xmin) * (r[1] - r[0]);
    const fy = y => r[2] + (y - v.ymin) / (v.ymax - v.ymin) * (r[3] - r[2]);
    const gx = X => v.xmin + (X - r[0]) / (r[1] - r[0]) * (v.xmax - v.xmin);
    const gy = Y => v.ymin + (Y - r[2]) / (r[3] - r[2]) * (v.ymax - v.ymin);
    return { r, v, fx, fy, gx, gy };
  }
  /** 在窗格里作画时裁掉窗格外面的部分 */
  function clip(p, P, fn) {
    const c = p.ctx, x0 = p.X(P.r[0]), x1 = p.X(P.r[1]), y0 = p.Y(P.r[3]), y1 = p.Y(P.r[2]);
    c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    try { fn(); } finally { c.restore(); }
  }
  /** 窗格里的曲线 y = f(x) */
  function curve(p, P, f, o = {}) {
    const n = o.n || 240, a = o.from != null ? o.from : P.v.xmin, b = o.to != null ? o.to : P.v.xmax, span = P.v.ymax - P.v.ymin, pts = [];
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); if (isFinite(y)) pts.push([P.fx(x), P.fy(U.clamp(y, P.v.ymin - span, P.v.ymax + span))]); }
    clip(p, P, () => p.path(pts, o));
  }
  /** 窗格里的两条坐标轴（只画在 0 处） */
  function axesIn(p, P, o = {}) {
    const c = C(), v = P.v;
    if (v.ymin <= 0 && v.ymax >= 0) p.seg(P.fx(v.xmin), P.fy(0), P.fx(v.xmax), P.fy(0), { color: c.axis, width: 1, glow: false });
    if (o.y !== false && v.xmin <= 0 && v.xmax >= 0) p.seg(P.fx(0), P.fy(v.ymin), P.fx(0), P.fy(v.ymax), { color: c.axis, width: 1, glow: false });
  }
  /** 像素坐标 (x, y) 处的 3×3 数阵（左上角）；o: { s, dec, size, sums, num(k)→色, fill(k), alpha } */
  function square(p, f, o = {}) {
    const c = C(), s = o.s || 40, X = o.x, Y = o.y, a = o.alpha != null ? o.alpha : 1;
    if (a <= 0.003) return;
    p.px(g => {
      g.globalAlpha = a * p.ga;
      for (let k = 0; k < 9; k++) { const fill = o.fill && o.fill(k); if (fill) { g.fillStyle = fill; g.fillRect(X + (k % 3) * s + 1.5, Y + Math.floor(k / 3) * s + 1.5, s - 3, s - 3); } }
      g.strokeStyle = Theme.a('ink', 0.34); g.lineWidth = 1; g.beginPath();
      for (let i = 0; i <= 3; i++) { g.moveTo(X, Math.round(Y + i * s) + 0.5); g.lineTo(X + 3 * s, Math.round(Y + i * s) + 0.5); g.moveTo(Math.round(X + i * s) + 0.5, Y); g.lineTo(Math.round(X + i * s) + 0.5, Y + 3 * s); }
      g.stroke();
    });
    const fs = o.size || Math.max(10, Math.round(s * 0.38));
    for (let k = 0; k < 9; k++) p.labelPx(fmtv(f[k], o.dec != null ? o.dec : 1), X + (k % 3 + 0.5) * s, Y + (Math.floor(k / 3) + 0.5) * s, { size: fs, num: true, weight: '500', align: 'center', color: o.num ? o.num(k) : c.gold, alpha: a });
    if (o.sums) {
      const S = sumsOf(f), ss = Math.max(9.5, Math.round(s * 0.26)), off = s * 0.46;
      S.forEach((v, i) => {
        const P = i < 3 ? [X + 3 * s + off, Y + (i + 0.5) * s] : i < 6 ? [X + (i - 2.5) * s, Y + 3 * s + off] : i === 6 ? [X + 3 * s + off, Y + 3 * s + off] : [X - off, Y + 3 * s + off];
        p.labelPx(fmtv(v, 1), P[0], P[1], { size: ss, mono: true, align: 'center', color: c[LC[i]], alpha: a });
      });
    }
  }
  /** 一排三个数阵（带八条线的和）：返回格边长 cs、三个左上角的横坐标 xs、两个运算符号的横坐标 ops、纵坐标 Y */
  function row3(p, o = {}) {
    const cs = Math.min(p.W / 15, p.H / (o.hdiv || 4.8)), pitch = 5.1 * cs, x0 = (p.W - 14.75 * cs) / 2 + 0.6 * cs;
    const xs = [x0, x0 + pitch, x0 + 2 * pitch];
    return { cs, xs, ops: [xs[0] + 4.05 * cs, xs[1] + 4.05 * cs], Y: p.H / 2 - 1.5 * cs + (o.dy || 0) };
  }
  /** 平面上从 a 出发的向量 d（世界坐标） */
  const vecAt = (p, a, d, o) => p.vec(a[0], a[1], d[0], d[1], o);
  function tipTex(p, key, tex, at, from, o = {}) {
    const px = p.X(at[0]), py = p.Y(at[1]), dx = px - p.X(from[0]), dy = py - p.Y(from[1]), L = Math.hypot(dx, dy), off = o.off || 16;
    const ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off + (o.dx || 0), py + uy * off + (o.dy || 0), { size: o.size || 15, color: o.color, alpha: o.alpha, bg: o.bg });
  }

  Book.chapter({
    id: "spaces",
    title: "不只是箭头",
    subtitle: "向量空间",
    blurb: "矩阵、多项式、函数、数列：凡是能相加、能伸缩的，都是向量。",
    question: "两个幻方相加，还是幻方吗？乘一个数呢？**为什么矩阵、多项式、声音都可以叫\"向量\"？**",
    outro: "向量空间只要求两件事：能相加、能数乘，并且遵守那几条熟悉的规则。",
    scenes: [
      /* ================= 1 叙事：格拉斯曼与皮亚诺 ================= */
      {
        id: 'peano', kind: 'story', title: '格拉斯曼与皮亚诺',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1844 年，德国什切青的一位中学数学老师**格拉斯曼**出版了一本书，叫《线性扩张论》。他在书里研究一种"量"：能相加，能乘一个数——而且维数不限于 3，可以是任意多维。',
            '这本书几乎没有人读得懂。它太抽象，又用了一大堆自造的新词；寄给几位数学家，反响寥寥。',
            '44 年后的 1888 年，意大利数学家**皮亚诺**在《几何演算》里重新整理格拉斯曼的想法，第一次把"向量空间"写成几条**公理**（他叫"线性系统"）。',
            '皮亚诺的做法很干脆：**不问向量是什么，只问它们能做什么**——能相加，能乘一个数，并且遵守几条规则。凡是满足这些的，统统叫向量。',
            '这个看法过了几十年才流行起来。到 20 世纪 20 年代，巴拿赫等人用公理来研究"函数组成的空间"，向量空间才成了数学的通用语言。',
            '右图是格拉斯曼"多维"的意思：一列 $n$ 个数也能逐个相加、逐个乘数，$n=2$ 时它就是平面上的箭头。把 $n$ 拖到 9，打开"排成 3×3"——九个数排成三行三列，就是一个数阵。**幻方，就是 9 维空间里的一个向量。**',
          ]);

          const U9 = LOSHU.slice(), V9 = [2, -3, 1, 2, -1, -2, -3, 2, 1];
          let n = 3, t = 1, grid = false;
          const F = W.figure(fig, { title: '一列 $n$ 个数', legend: [['gold', '$\\vec u$'], ['green', '$t\\,\\vec v$'], ['violet', '$\\vec u+t\\,\\vec v$']] });
          const eq = eqStrip(F);
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), Wd = p.W, Hd = p.H;
              const u = U9.slice(0, n), v = V9.slice(0, n).map(x => t * x), w = u.map((x, i) => x + v[i]);
              if (grid && n === 9) {
                const { cs, xs, ops, Y } = row3(p, { hdiv: 4.6 });
                [[u, c.gold, 'u'], [v, c.green, 't·v'], [w, c.violet, 'u + t·v']].forEach(([f, col, lab], i) => {
                  square(p, f, { x: xs[i], y: Y, s: cs, num: () => col, size: Math.round(cs * 0.34) });
                  p.labelPx(lab, xs[i] + 1.5 * cs, Y - cs * 0.4, { size: 13, color: col, align: 'center', mono: true });
                });
                p.labelPx('+', ops[0], Y + 1.5 * cs, { size: 20, color: c.ink2, align: 'center' });
                p.labelPx('=', ops[1], Y + 1.5 * cs, { size: 20, color: c.ink2, align: 'center' });
                p.labelPx('九个数排成三行三列：u 是洛书', Wd / 2, Hd - 18, { size: 12, color: c.muted, align: 'center' });
                return;
              }
              // n = 2 时：左边画成平面上的箭头
              let left = 0.04;
              if (n === 2) {
                const ox = Wd * 0.08, oy = Hd * 0.86, sc = Hd * 0.78 / 16;
                const P = (x, y) => [p.ix(ox + x * sc), p.iy(oy - y * sc)];
                p.px(g => { g.globalAlpha = p.ga; g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(ox - 8, oy + 0.5); g.lineTo(ox + 9 * sc, oy + 0.5); g.moveTo(ox + 0.5, oy + 8); g.lineTo(ox + 0.5, oy - 16 * sc); g.stroke(); });
                const O = P(0, 0), A = P(u[0], u[1]), B = P(w[0], w[1]);
                p.arrow(O[0], O[1], A[0], A[1], { color: c.gold, width: 3, head: 11 });
                if (Math.hypot(v[0], v[1]) > 0.05) p.arrow(A[0], A[1], B[0], B[1], { color: c.green, width: 3, head: 11 });
                p.arrow(O[0], O[1], B[0], B[1], { color: c.violet, width: 2.4, head: 10, alpha: 0.9 });
                p.labelPx('平面上的箭头', ox + 4.5 * sc, 16, { size: 12, color: c.muted, align: 'center' });
                left = 0.44;
              }
              // 每个分量一根竖直的数轴：金色从 0 到 uᵢ，绿色接着走 t·vᵢ，紫色是终点
              const P = pane([left, 0.98, 0.1, 0.9], { xmin: 0, xmax: n, ymin: -8, ymax: 16 });
              const colW = (P.r[1] - P.r[0]) / n;
              p.seg(P.fx(0), P.fy(0), P.fx(n), P.fy(0), { color: c.axis, width: 1, glow: false });
              for (let i = 0; i < n; i++) {
                const cx = P.fx(i + 0.5), bw = colW * 0.2;
                p.seg(cx, P.fy(-8), cx, P.fy(16), { color: c.grid, width: 1, glow: false, alpha: 0.9 });
                p.rect(cx - bw * 1.15, P.fy(0), bw, P.fy(u[i]) - P.fy(0), { fill: Theme.a('gold', 0.75), stroke: false });
                p.rect(cx + bw * 0.15, P.fy(u[i]), bw, P.fy(w[i]) - P.fy(u[i]), { fill: Theme.a('green', 0.75), stroke: false });
                p.seg(cx - bw * 1.5, P.fy(w[i]), cx + bw * 1.5, P.fy(w[i]), { color: c.violet, width: 2.6 });
                p.labelPx(fmtv(w[i], 1), p.X(cx), p.Y(P.fy(w[i])) - 10, { size: 11.5, mono: true, color: c.violet, align: 'center', bg: true });
                p.labelPx(String(i + 1), p.X(cx), p.Y(P.fy(-8)) + 9, { size: 11, color: c.muted, align: 'center' });
              }
              p.labelPx('第几个数', p.X((P.r[0] + P.r[1]) / 2), Hd - 6, { size: 11, color: c.muted, align: 'center', base: 'bottom' });
            },
          });
          const sN = W.slider({ label: '维数 $n$', min: 2, max: 9, step: 1, value: n, fmt: v => String(Math.round(v)), onInput: v => { n = Math.round(v); if (n < 9 && grid) { grid = false; tg.input.checked = false; } upd(); } });
          const sT = W.slider({ label: '$\\vec v$ 的倍数 $t$', min: -2, max: 2, step: 0.1, value: t, color: 'green', onInput: v => { t = v; upd(); } });
          const tg = toggleEl('排成 3×3', grid, v => { grid = v; if (v && n < 9) { n = 9; sN.value = 9; } upd(); });
          F.controls.append(sN, sT, tg);
          F.setCaption('每个分量各算各的：{x|金色}走到 $u_i$，{i|绿色}接着走 $t\\,v_i$，{b|紫色}横线就是和的第 $i$ 个数。');
          function upd() {
            const u = U9.slice(0, n), v = V9.slice(0, n);
            eq.set(tup(u, '\\cx', 0) + (t < 0 ? '-' : '+') + LA.fmt(Math.abs(t), 1) + '\\,' + tup(v, '\\ci', 0) + '=' + tup(u.map((x, i) => x + t * v[i]), '\\cb', 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：八条规则 ================= */
      {
        id: 'axioms', kind: 'lesson', title: '八条规则',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '箭头能相加、能伸缩；一列数、幻方、多项式也能。它们明明是完全不同的东西，算起来却遵守**同样的规则**。与其一样一样地研究，不如把规则本身拿出来：凡是遵守这些规则的，都叫**向量**。',
          });
          U.paras(text, [
            '一个集合 $V$，里面的东西能做两种运算：**加法**（两个相加还在 $V$ 里）和**数乘**（乘一个实数还在 $V$ 里），并且对任意的 $\\vec u,\\vec v,\\vec w$ 与数 $a,b$ 都有：',
          ]);
          const RULES = [
            ['加法交换', '\\vec u+\\vec v=\\vec v+\\vec u'],
            ['加法结合', '(\\vec u+\\vec v)+\\vec w=\\vec u+(\\vec v+\\vec w)'],
            ['有零向量', '\\vec v+\\vec 0=\\vec v'],
            ['有负向量', '\\vec v+(-\\vec v)=\\vec 0'],
            ['乘 1 不变', '1\\cdot\\vec v=\\vec v'],
            ['数乘结合', 'a(b\\vec v)=(ab)\\vec v'],
            ['分配（向量）', 'a(\\vec u+\\vec v)=a\\vec u+a\\vec v'],
            ['分配（数）', '(a+b)\\vec v=a\\vec v+b\\vec v'],
          ];
          text.appendChild(el('ol', { class: 'z4s-rules' }, RULES.map(([nm, tx]) => el('li', { html: '<span class="z4s-n">' + nm + '</span>' + U.tex(tx) }))));
          U.paras(text, [
            '满足这些的 $V$ 叫作**向量空间**，里面的东西叫作**向量**。规则都是我们早就熟悉的——难的是接受这件事：**只要满足规则，什么都可以是向量。**',
            '右图逐条看：左边用箭头画出这条规则（拖动箭头尖），右边把同一条规则在三个幻方 $A$、$B$、$C$ 上算一遍——两边的九个数总是一模一样。',
          ]);
          let seen = new Set([0]), awarded = false;
          const award = () => { if (!awarded) { awarded = true; ctx.award('d1-axioms'); } };
          W.quiz(text, {
            q: '下面哪一条**不是**向量空间要求的？',
            options: ['$\\vec u+\\vec v=\\vec v+\\vec u$', '$a(\\vec u+\\vec v)=a\\vec u+a\\vec v$', '两个向量能相乘：$\\vec u\\times\\vec v$', '有一个 $\\vec 0$，使 $\\vec v+\\vec 0=\\vec v$'],
            answer: 2, cols: 2,
            explain: '向量空间只要求**加法**和**乘一个数**，不要求两个向量相乘。两个幻方"相乘"该怎么定义？不需要。',
            wrongExplain: '答案是第三个：向量空间只要求加法和乘一个数，不要求两个向量相乘。',
            onResult: ok => { if (ok) award(); },
          });

          let r = 0, a = 1.5;
          const b = 0.5;
          let u = [1.6, 0.4], v = [0.4, 1.3], w = [-1.2, 0.8];
          const SA = LOSHU, SB = MG.LUCAS(1, 1, 0).flat(), SC = MG.LUCAS(0, 0, 1).flat(), SO = new Array(9).fill(0);
          const SIDES = [
            () => [addF(SA, SB), addF(SB, SA), 'A + B', 'B + A'],
            () => [addF(addF(SA, SB), SC), addF(SA, addF(SB, SC)), '(A + B) + C', 'A + (B + C)'],
            () => [addF(SA, SO), SA, 'A + O', 'A'],
            () => [addF(SA, scF(-1, SA)), SO, 'A + (−A)', 'O'],
            () => [scF(1, SA), SA, '1 · A', 'A'],
            () => [scF(a, scF(b, SA)), scF(a * b, SA), 'a(bA)', '(ab)A'],
            () => [scF(a, addF(SA, SB)), addF(scF(a, SA), scF(a, SB)), 'a(A + B)', 'aA + aB'],
            () => [scF(a + b, SA), addF(scF(a, SA), scF(b, SA)), '(a + b)A', 'aA + bA'],
          ];
          const F = W.figure(fig, { title: '同一条规则，两种向量', legend: [['gold', '$\\vec u$'], ['green', '$\\vec v$'], ['ink', '$\\vec w$'], ['violet', '两边的结果']] });
          const eq = eqStrip(F);
          const p = new Plot(F.body, {
            xmin: -1.8, xmax: 6.4, ymin: -2.2, ymax: 3.6, equal: true, grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false, height: 340,
            draw(p) {
              const c = C(), O = [0, 0], add = (x, y) => [x[0] + y[0], x[1] + y[1]], mul = (k, x) => [k * x[0], k * x[1]];
              const G = { color: c.gold, width: 3, head: 11 }, Gr = { color: c.green, width: 3, head: 11 }, Wk = { color: c.ink2, width: 2.6, head: 10 }, R = { color: c.violet, width: 2.4, head: 11 };
              const dash = (o, al = 0.75) => Object.assign({}, o, { dash: [6, 5], alpha: al, width: 2 });
              if (r === 0) {
                vecAt(p, O, u, G); vecAt(p, u, v, Gr); vecAt(p, O, v, dash(Gr)); vecAt(p, v, u, dash(G)); vecAt(p, O, add(u, v), R);
                tipTex(p, 'r', '\\cb{\\vec u+\\vec v}', add(u, v), O, { off: 18 });
              } else if (r === 1) {
                const uv = add(u, v), vw = add(v, w), s = add(uv, w);
                vecAt(p, O, u, G); vecAt(p, u, v, Gr); vecAt(p, uv, w, Wk);
                vecAt(p, O, uv, dash(R, 0.6)); vecAt(p, u, vw, dash(R, 0.6)); vecAt(p, O, s, R);
                tipTex(p, 'r', '\\cb{\\vec u+\\vec v+\\vec w}', s, O, { off: 18 });
              } else if (r === 2) {
                vecAt(p, O, v, Gr); vecAt(p, O, v, Object.assign({}, R, { width: 1.6 }));
                p.dot(0, 0, { color: c.ink, r: 5 }); p.label('0', 0, 0, { dx: -12, dy: 12, size: 14, color: c.ink, math: true, bg: true });
                tipTex(p, 'r', '\\ci{\\vec v}+\\vec 0=\\ci{\\vec v}', v, O, { off: 22 });
              } else if (r === 3) {
                vecAt(p, O, v, Gr); vecAt(p, v, mul(-1, v), dash(Gr, 0.9));
                p.dot(0, 0, { color: c.violet, r: 6, halo: true });
                tipTex(p, 'r', '-\\ci{\\vec v}', mul(0.5, v), v, { off: 26, color: 'green' });
                p.label('回到原点：0', 0, 0, { dx: 12, dy: 16, size: 12.5, color: c.violet, bg: true });
              } else if (r === 4) {
                vecAt(p, O, v, Gr); vecAt(p, O, v, Object.assign({}, R, { width: 1.6 }));
                tipTex(p, 'r', '1\\cdot\\ci{\\vec v}=\\ci{\\vec v}', v, O, { off: 22 });
              } else if (r === 5) {
                const bv = mul(b, v), abv = mul(a * b, v);
                p.seg(-6 * v[0], -6 * v[1], 6 * v[0], 6 * v[1], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.5 });
                vecAt(p, O, v, Gr); vecAt(p, O, bv, Wk); vecAt(p, O, abv, R);
                tipTex(p, 'bv', 'b\\ci{\\vec v}', bv, O, { off: 16, dx: 16 });
                tipTex(p, 'r', 'a(b\\ci{\\vec v})=(ab)\\ci{\\vec v}', abv, O, { off: 26 });
              } else if (r === 6) {
                const uv = add(u, v), au = mul(a, u), av = mul(a, v);
                vecAt(p, O, u, dash(G, 0.6)); vecAt(p, u, v, dash(Gr, 0.6)); vecAt(p, O, uv, dash(R, 0.5));
                vecAt(p, O, au, G); vecAt(p, au, av, Gr); vecAt(p, O, mul(a, uv), R);
                tipTex(p, 'r', '\\cb{a(\\vec u+\\vec v)}', mul(a, uv), O, { off: 18 });
              } else {
                const av = mul(a, v), bv = mul(b, v);
                p.seg(-6 * v[0], -6 * v[1], 6 * v[0], 6 * v[1], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.5 });
                vecAt(p, [0.18, -0.1], av, Gr); vecAt(p, add([0.18, -0.1], av), bv, Object.assign({}, Gr, { alpha: 0.55 }));
                vecAt(p, O, mul(a + b, v), R);
                tipTex(p, 'r', '\\cb{(a+b)\\vec v}', mul(a + b, v), O, { off: 18 });
              }
              if (r !== 3 && r !== 5 && r !== 7) tipTex(p, 'lu', '\\cx{\\vec u}', r === 6 ? mul(a, u) : u, O, { off: 14, alpha: r === 2 || r === 4 ? 0 : 1 });
              p.dot(0, 0, { color: c.ink, r: 2.6 });
              // 右边：同一条规则，在幻方上算一遍
              const [L1, R1, n1, n2] = SIDES[r]();
              const s = Math.min(p.H * 0.12, p.W * 0.072), pw = 3 * s + 24, px0 = p.W - pw - 6;
              p.px(g => { g.globalAlpha = p.ga; g.fillStyle = Theme.a('panel', 0.9); p._rr(px0, 8, pw, p.H - 16, 8); g.fill(); g.strokeStyle = c.rule; g.lineWidth = 1; g.stroke(); });
              const gx = px0 + 12, y1 = 8 + s * 0.85, y2 = y1 + 3 * s + s * 0.95;
              p.labelPx('左边：' + n1, gx + 1.5 * s, y1 - s * 0.42, { size: 11.5, color: c.ink2, align: 'center' });
              square(p, L1, { x: gx, y: y1, s, num: () => c.violet, size: Math.round(s * 0.32) });
              p.labelPx('右边：' + n2, gx + 1.5 * s, y2 - s * 0.42, { size: 11.5, color: c.ink2, align: 'center' });
              square(p, R1, { x: gx, y: y2, s, num: () => c.violet, size: Math.round(s * 0.32) });
              const same = L1.every((x, k) => Math.abs(x - R1[k]) < 1e-9);
              p.labelPx(same ? '九个数一样 ✓' : '不一样', gx + 1.5 * s, Math.min(p.H - 18, y2 + 3 * s + s * 0.45), { size: 11.5, color: same ? c.violet : c.accent, align: 'center' });
            },
          });
          const lim = (x, y) => [U.clamp(snap(x, 0.1), -1.6, 3), U.clamp(snap(y, 0.1), -1.9, 2.6)];
          p.handle({ get: () => u, set: (x, y) => { u = lim(x, y); p.request(); }, color: 'gold', hidden: () => [2, 3, 4, 5, 7].includes(r) });
          const viaU = () => r === 1 || r === 6;      // 这两条里 v 画在 u 的箭头尖上
          p.handle({ get: () => (viaU() ? [u[0] + v[0], u[1] + v[1]] : v), set: (x, y) => { v = viaU() ? lim(x - u[0], y - u[1]) : lim(x, y); p.request(); }, color: 'green' });
          p.handle({ get: () => [u[0] + v[0] + w[0], u[1] + v[1] + w[1]], set: (x, y) => { w = lim(x - u[0] - v[0], y - u[1] - v[1]); p.request(); }, color: 'ink2', r: 6, hidden: () => r !== 1 });
          const seg = W.seg(RULES.map((_, i) => ({ label: '①②③④⑤⑥⑦⑧'[i], value: i })), { value: r, onChange: x => { r = x; seen.add(x); upd(); if (seen.size === 8) award(); } });
          const sA = W.slider({ label: '数 $a$（$b=0.5$）', min: -2, max: 2.5, step: 0.1, value: a, onInput: x => { a = x; upd(); } });
          F.controls.append(seg, sA);
          F.setCaption('$A$ 是洛书，$B$、$C$ 是另外两个幻方，$O$ 是九格全 0。八条都看一遍。');
          const ro = W.readouts(fig);
          const rR = W.readout('这一条', { parent: ro });
          const rS = W.readout('看过了', { parent: ro });
          function upd() {
            eq.set(RULES[r][1].replace(/\\vec u/g, '\\cx{\\vec u}').replace(/\\vec v/g, '\\ci{\\vec v}'));
            rR.set(RULES[r][0]); rS.set(seen.size + ' / 8 条');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：多项式是向量 ================= */
      {
        id: 'polys', kind: 'lesson', title: '多项式是向量',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '$(1+2x-x^2)+(2-x+3x^2)$ 谁都会算：同类项合并。可多项式画出来是一条**曲线**，不是一支箭头。把多项式当成向量，它的"坐标"在哪里？两条曲线"相加"又是什么样子？',
          });
          U.paras(text, [
            '次数不超过 2 的多项式 $p(x)=a_0+a_1x+a_2x^2$ 由三个系数决定。**三个系数就是它的坐标**：',
          ]);
          W.keybox(text, {
            title: '多项式 ↔ 一列系数',
            tex: '\\cx{p}=a_0+a_1x+a_2x^2\\ \\longleftrightarrow\\ \\cx{(a_0,\\,a_1,\\,a_2)}',
            note: '多项式相加 = 系数逐个相加；乘一个数 = 每个系数都乘这个数。和 $\\mathbb R^3$ 里的一列数一模一样。',
          });
          U.paras(text, [
            '在图上，相加是**逐点**的：$(p+q)(x)=p(x)+q(x)$——在每个 $x$ 处，把两条曲线的高度叠起来。右图拖动金色竖线看任意一点；拖动右边的系数条，改变 {x|$p$} 和 {i|$q$}。',
            '两种看法完全一致：系数条逐个相加（右），曲线逐点相加（左）。所以"次数不超过 2 的多项式"组成一个向量空间，记作 $\\mathcal P_2$；它和 $\\mathbb R^3$ 只是同一套运算的两种画法。',
          ]);
          let awarded = false;
          const award = () => { if (!awarded) { awarded = true; ctx.award('d1-zoo'); } };
          W.quiz(text, {
            q: '$p=1+2x-x^2$，$q=2-2x+x^2$，两个都是二次的。$p+q$ 是几次？',
            options: ['$2$ 次', '$1$ 次', '$0$ 次（常数）', '$4$ 次'], answer: 2, cols: 2,
            explain: '$p+q=3$：一次项、二次项正好抵消，曲线变成一条水平线。所以"**恰好**二次的多项式"加起来会跑出去，不是向量空间；要说"次数**不超过** 2"。右图已经换成这一对。',
            wrongExplain: '答案是 0 次：$p+q=3$，一次项和二次项正好抵消。所以"恰好二次的多项式"不是向量空间，要说"次数不超过 2"。右图已经换成这一对。',
            onResult: () => { P = [1, 2, -1]; Q = [2, -2, 1]; t = 1; sT.value = 1; award(); upd(); },
          });
          U.paras(text, [
            '同样的道理：所有 $3\\times3$ 数阵、所有函数、所有数列，都能"对应位置相加、各自乘数"。它们都是向量空间。',
          ]);

          let P = [1, 1.5, -0.5], Q = [-2, 0.5, 1], t = 1, x0 = 1.2, lay = null;
          const ev = (c, x) => c[0] + c[1] * x + c[2] * x * x;
          const R = () => P.map((v, i) => v + t * Q[i]);
          const F = W.figure(fig, { title: '曲线逐点相加 = 系数逐个相加', legend: [['gold', '$p$'], ['green', '$t\\,q$'], ['violet', '$p+t\\,q$']] });
          const eq = eqStrip(F);
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 340,
            draw(p) {
              const c = C(), narrow = p.W < 480;
              lay = {
                G: pane(narrow ? [0.06, 0.97, 0.42, 0.98] : [0.04, 0.6, 0.06, 0.96], { xmin: -2.2, xmax: 2.2, ymin: -6, ymax: 8 }),
                K: pane(narrow ? [0.06, 0.97, 0.05, 0.36] : [0.66, 0.98, 0.1, 0.9], { xmin: 0, xmax: 3, ymin: -6, ymax: 6 }),
              };
              const { G, K } = lay, r = R();
              // 左：曲线
              p.px(g => { g.globalAlpha = p.ga; g.strokeStyle = c.grid; g.lineWidth = 1; for (let k = -2; k <= 2; k++) { const X = p.X(G.fx(k)); g.beginPath(); g.moveTo(X + 0.5, p.Y(G.r[3])); g.lineTo(X + 0.5, p.Y(G.r[2])); g.stroke(); } });
              axesIn(p, G);
              curve(p, G, x => ev(P, x), { color: c.gold, width: 2.4 });
              curve(p, G, x => t * ev(Q, x), { color: c.green, width: 2.2 });
              curve(p, G, x => ev(r, x), { color: c.violet, width: 3 });
              const yp = ev(P, x0), yq = t * ev(Q, x0), dx = 0.06;
              clip(p, G, () => {
                p.seg(G.fx(x0), G.fy(-6), G.fx(x0), G.fy(8), { color: c.gold, width: 1, dash: [3, 4], alpha: 0.6 });
                p.seg(G.fx(x0 - dx), G.fy(0), G.fx(x0 - dx), G.fy(yp), { color: c.gold, width: 4, cap: 'butt' });
                p.seg(G.fx(x0 + dx), G.fy(yp), G.fx(x0 + dx), G.fy(yp + yq), { color: c.green, width: 4, cap: 'butt' });
              });
              p.labelPx('x', p.X(G.r[1]) - 8, p.Y(G.fy(0)) - 9, { size: 13, math: true, color: c.ink2, align: 'right' });
              // 右：系数条
              p.seg(K.fx(0), K.fy(0), K.fx(3), K.fy(0), { color: c.axis, width: 1, glow: false });
              const names = ['常数项', 'x 项', 'x² 项'], bw = (K.r[1] - K.r[0]) / 3 * 0.22;
              for (let i = 0; i < 3; i++) {
                const cx = K.fx(i + 0.5);
                [[P[i], c.gold, -1.2], [t * Q[i], c.green, 0], [r[i], c.violet, 1.2]].forEach(([val, col, off]) => {
                  p.rect(cx + off * bw - bw / 2, K.fy(0), bw, K.fy(U.clamp(val, -6, 6)) - K.fy(0), { fill: Theme.a(col === c.gold ? 'gold' : col === c.green ? 'green' : 'violet', 0.8), stroke: false });
                });
                p.labelPx(names[i], p.X(cx), p.Y(K.r[2]) + 10, { size: 11, color: c.muted, align: 'center' });
                p.labelPx(fmtv(r[i], 1), p.X(cx + 1.2 * bw), p.Y(K.fy(U.clamp(r[i], -6, 6))) + (r[i] >= 0 ? -9 : 9), { size: 11, mono: true, color: c.violet, align: 'center' });
              }
              p.labelPx('系数（坐标）', p.X((K.r[0] + K.r[1]) / 2), p.Y(K.r[3]) - 6, { size: 11.5, color: c.ink2, align: 'center' });
            },
          });
          // 手柄：p 与 q 的系数条顶端、竖线 x₀
          const bwOf = () => (lay.K.r[1] - lay.K.r[0]) / 3 * 0.22;
          for (let i = 0; i < 3; i++) {
            p.handle({ get: () => (lay ? [lay.K.fx(i + 0.5) - 1.2 * bwOf(), lay.K.fy(U.clamp(P[i], -6, 6))] : [0, 0]), set: (x, y) => { P[i] = U.clamp(snap(lay.K.gy(y), 0.1), -4, 4); upd(); }, color: 'gold', r: 6, onEnd: award });
            p.handle({ get: () => (lay ? [lay.K.fx(i + 0.5), lay.K.fy(U.clamp(t * Q[i], -6, 6))] : [0, 0]), set: (x, y) => { if (Math.abs(t) > 0.05) { Q[i] = U.clamp(snap(lay.K.gy(y) / t, 0.1), -4, 4); upd(); } }, color: 'green', r: 6, onEnd: award });
          }
          p.handle({ get: () => (lay ? [lay.G.fx(x0), lay.G.fy(U.clamp(ev(R(), x0), -6, 8))] : [0, 0]), set: x => { x0 = U.clamp(snap(lay.G.gx(x), 0.05), -2.1, 2.1); upd(); }, color: 'violet', r: 7 });
          const sT = W.slider({ label: '$q$ 的倍数 $t$', min: -2, max: 2, step: 0.1, value: t, color: 'green', onInput: v => { t = v; upd(); } });
          const swap = W.btn('换一对', () => { const rr = () => Math.round(U.rand(-3, 3) * 2) / 2; P = [rr(), rr(), Math.round(U.rand(-1.5, 1.5) * 2) / 2 || 0.5]; Q = [rr(), rr(), Math.round(U.rand(-1.5, 1.5) * 2) / 2 || -0.5]; upd(); }, { small: true, icon: 'refresh' });
          F.controls.append(sT, swap);
          F.setCaption('左：在紫色点所在的 $x$ 处，{x|金色}的高度 $p(x)$ 接上{i|绿色}的 $t\\,q(x)$，正好到达紫色曲线。右：三组系数条，紫 = 金 + 绿。');
          const ro = W.readouts(fig);
          const rP = W.readout('$p(x_0)$', { parent: ro, color: 'gold' });
          const rQ = W.readout('$t\\,q(x_0)$', { parent: ro, color: 'green' });
          const rR = W.readout('$(p+tq)(x_0)$', { parent: ro, color: 'violet' });
          const poly = (c, mac) => { let s = ''; c.forEach((v, i) => { if (Math.abs(v) < 1e-9 && !(i === 0 && c.every(x => Math.abs(x) < 1e-9))) return; const a = LA.fmt(Math.abs(v), 2), m = i === 0 ? a : (Math.abs(Math.abs(v) - 1) < 1e-9 ? '' : a) + (i === 1 ? 'x' : 'x^2'); s += (s ? (v < 0 ? '-' : '+') : (v < 0 ? '-' : '')) + m; }); return mac + '{' + (s || '0') + '}'; };
          function upd() {
            const r = R();
            rP.set(LA.fmt(ev(P, x0), 2)); rQ.set(LA.fmt(t * ev(Q, x0), 2)); rR.set(LA.fmt(ev(r, x0), 2));
            eq.set(tup(P, '\\cx') + (t < 0 ? '-' : '+') + LA.fmt(Math.abs(t), 1) + tup(Q, '\\ci') + '=' + tup(r, '\\cb') + '\\ \\leftrightarrow\\ ' + poly(r, '\\cb'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：声音也是向量 ================= */
      {
        id: 'functions', kind: 'lesson', title: '声音也是向量',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '声音是空气压强随时间的起伏——一个**函数** $f(t)$。两个声音同时响，耳朵在每一刻感到的，是两份压强的**和**。函数没有"几个坐标"可数，它也能当向量吗？',
          });
          U.paras(text, [
            '能。函数的加法和数乘都是**逐点**的：',
          ]);
          W.keybox(text, {
            title: '函数的加法与数乘',
            tex: '(\\cx{f}+\\ci{g})(t)=\\cx{f(t)}+\\ci{g(t)},\\qquad(k\\,\\cx{f})(t)=k\\cdot\\cx{f(t)}',
            note: '在每一个时刻 $t$，各算各的。八条规则在每一点上都成立，所以所有函数组成一个向量空间。',
          });
          U.paras(text, [
            '右图选"和弦"：两个音（频率比 3 : 2，示意）叠在一起，{b|紫色}的波形在每一刻都是{x|金}、{i|绿}两条的高度之和。拖动紫色的点看任意一刻。',
            '这个空间的**零向量**，是处处为 0 的函数——一片安静。$f$ 的**负向量** $-f$，是把波形上下翻过来。',
            '1936 年，德国人吕格（Paul Lueg）获得一项美国专利：用话筒收下噪声，再用扬声器放出"相位相反"的声音，两者相加就抵消了。今天的降噪耳机做的是同一件事：现场算出 $-f$，播出去。',
            '选"降噪"，调出 $\\ci{g}=-\\cx{f}$，让紫色的和变成一条直线。',
          ]);
          let zeroGot = false;
          const awardZ = () => { if (!zeroGot) { zeroGot = true; ctx.award('d1-zero'); } };
          W.steps(text, [
            '为什么 $-f$ 就是 $(-1)\\cdot f$？只用八条规则。先看 $0\\cdot f$：$0\\cdot f=(0+0)\\cdot f=0\\cdot f+0\\cdot f$（分配律）。',
            '两边都加上 $0\\cdot f$ 的负向量，左边成了 $\\vec 0$，右边剩 $0\\cdot f$：所以 $0\\cdot f=\\vec 0$。',
            '于是 $f+(-1)f=1\\cdot f+(-1)\\cdot f=(1+(-1))\\cdot f=0\\cdot f=\\vec 0$。所以 $(-1)\\cdot f$ 正是 $f$ 的负向量。',
            '整个推导只用了八条规则，没有用到"$f$ 是函数"——所以在**每个**向量空间里都成立：箭头、幻方、多项式、声音，一样。',
          ], { onDone: awardZ });

          let mode = 'chord', k = 0.8, d = 0.6, t0 = 2.3, cancelled = false, told = false;
          const NZ = t => 0.8 * Math.sin(TAU * 0.31 * t) + 0.5 * Math.sin(TAU * 0.73 * t + 1) + 0.35 * Math.sin(TAU * 1.27 * t + 2);
          const fF = t => (mode === 'chord' ? Math.sin(TAU * 0.44 * t) : NZ(t));
          const gF = t => (mode === 'chord' ? k * Math.sin(TAU * 0.66 * t) : k * NZ(t - d));
          const rms = h => { let s = 0; const N = 400; for (let i = 0; i < N; i++) { const x = 20 * i / N; s += h(x) * h(x); } return Math.sqrt(s / N); };
          const F = W.figure(fig, { title: '两段声音，逐点相加（示意）', legend: [['gold', '$f$'], ['green', '$g$'], ['violet', '$f+g$']] });
          const eq = eqStrip(F);
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: -2.7, ymax: 2.7, grid: true, axes: true, xlabel: 't（毫秒）', ylabel: '', height: 320, ystep: 1,
            draw(p) {
              const c = C();
              p.fn(fF, { color: c.gold, width: 2, alpha: 0.9 });
              p.fn(gF, { color: c.green, width: 2, alpha: 0.9 });
              p.fn(t => fF(t) + gF(t), { color: c.violet, width: 3.2 });
              const a = fF(t0), b = gF(t0);
              p.vline(t0, { color: c.violet, alpha: 0.5 });
              p.seg(t0 - 0.05, 0, t0 - 0.05, a, { color: c.gold, width: 4, cap: 'butt' });
              p.seg(t0 + 0.05, a, t0 + 0.05, a + b, { color: c.green, width: 4, cap: 'butt' });
              if (mode === 'anc' && cancelled) p.label('f + (−f) = 0：一片安静', 5, 2.1, { size: 14, color: c.violet, align: 'center', bg: true, weight: 600 });
            },
          });
          p.handle({ get: () => [t0, fF(t0) + gF(t0)], set: x => { t0 = U.clamp(x, 0.2, 9.8); upd(); }, color: 'violet', r: 7 });
          const seg = W.seg([{ label: '和弦', value: 'chord' }, { label: '降噪', value: 'anc' }], { value: mode, onChange: v => { mode = v; if (v === 'anc') { k = 0.5; d = 0.6; } else k = 0.8; sK.value = k; sD.value = d; layout(); upd(); } });
          const sK = W.slider({ label: '$g$ 的倍数 $k$', min: -1.5, max: 1.5, step: 0.01, value: k, color: 'green', onInput: v => { k = Math.abs(v + 1) < 0.04 && mode === 'anc' ? -1 : v; if (k !== v) sK.value = k; upd(); } });
          const sD = W.slider({ label: '延迟', min: 0, max: 1.5, step: 0.01, value: d, fmt: v => LA.fmt(v, 2) + ' 毫秒', onInput: v => { d = v < 0.04 ? 0 : v; if (d !== v) sD.value = d; upd(); } });
          F.controls.append(seg, sK, sD);
          const ro = W.readouts(fig);
          const rF = W.readout('$f(t_0)$', { parent: ro, color: 'gold' });
          const rG = W.readout('$g(t_0)$', { parent: ro, color: 'green' });
          const rS = W.readout('$(f+g)(t_0)$', { parent: ro, color: 'violet' });
          const rL = W.readout('剩下的响度', { parent: ro });
          function layout() {
            sD.style.display = rL.style.display = mode === 'anc' ? '' : 'none';
            F.setCaption(mode === 'chord' ? '两个纯音（示意：每毫秒 0.44 周与 0.66 周，即 440 赫兹与 660 赫兹）。改变 $k$，{i|绿色}的音变响、变轻或翻过来。'
              : '{x|金色}是一段示意的噪声 $f$，{i|绿色}是耳机放出的 $g=k\\cdot f(t-\\text{延迟})$。$k=-1$、延迟为 0 时，$g=-f$。');
          }
          function upd() {
            const a = fF(t0), b = gF(t0);
            rF.set(LA.fmt(a, 2)); rG.set(LA.fmt(b, 2)); rS.set(LA.fmt(a + b, 2));
            if (mode === 'anc') {
              const left = rms(t => fF(t) + gF(t)) / rms(fF);
              rL.set(Math.round(left * 100) + '%');
              cancelled = left < 0.005;
              eq.set(cancelled ? '\\cx{f}+\\ci{(-1)\\,f}=\\cb{0}' : '\\ci{g}(t)=' + tn(k, 2) + '\\cdot\\cx{f}(t-' + LA.fmt(d, 2) + ')');
              if (cancelled) {
                awardZ();
                if (!told) { told = true; more(ctx, text, ['抵消了：$\\cx{f}+(-\\cx{f})$ 是处处为 0 的函数，零向量。哪怕差一点点（延迟 0.1 毫秒，或者 $k=-0.9$），都会剩下一截声音——真实的降噪耳机要在极短的时间里算准 $-f$。']); }
              }
            } else {
              cancelled = false;
              eq.set('(\\cx{f}+\\ci{g})(t)=\\cx{\\sin(2\\pi\\cdot 0.44\\,t)}+' + tn(k, 2) + '\\,\\ci{\\sin(2\\pi\\cdot 0.66\\,t)}');
            }
            p.request();
          }
          layout(); upd();
        },
      },

      /* ================= 6 应用 · 物理学：两列水波相遇 ================= */
      {
        id: 'superpose', kind: 'world', tag: '物理学', title: '两列水波相遇',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '往平静的池塘里同时丢两颗石子，两圈水波向外扩散、相遇、穿过彼此，各走各的。相遇的地方，水面的高度是**两列波的高度相加**：峰遇峰更高，峰遇谷抵消。这叫**叠加原理**。',
            '1801 到 1803 年间，英国的托马斯·杨用水波来类比光：让一束光分成两路再相遇，屏上出现明暗相间的条纹——今天教科书里的"双缝实验"。暗纹，就是两列光波"峰遇谷"、加起来为零的地方。',
            '右图是两个波源（示意）。先只开 A，再只开 B，最后两个都开：两个都开时的水面，**每一点**都是只开 A 时与只开 B 时的高度之和。拖动金色探针读数；波源也可以拖。',
          ]);
          W.callout(text, {
            kind: 'world', title: '这里的线性代数',
            text: '水面的形状是一个函数（每个位置一个高度），函数组成向量空间。波源 A 造出向量 $\\vec a$，B 造出 $\\vec b$，两个一起造出 $\\vec a+\\vec b$。振幅不大时，水波、声波、光波都近似满足这条规则——物理学家能把复杂的波拆成简单的波分别计算，靠的就是它。',
          });

          let src = [[-1.4, -2.2], [1.4, -2.2]], probe = [0.6, 1.4], mode = 'ab', lam = 1.1, tau = 0, playing = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
          const off = document.createElement('canvas');
          const hOf = (S, x, y) => { const r = Math.hypot(x - S[0], y - S[1]); return Math.cos(TAU * r / lam - TAU * tau) * 1.1 / Math.sqrt(0.5 + r); };
          const F = W.figure(fig, { title: '两个波源的水面（示意）', legend: [['ink', '亮：波峰　暗：波谷'], ['gold', '探针']] });
          const p = new Plot(F.body, {
            xmin: -4.6, xmax: 4.6, ymin: -2.9, ymax: 3.1, equal: true, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), cell = 4, nx = Math.ceil(p.W / cell), ny = Math.ceil(p.H / cell);
              if (off.width !== nx || off.height !== ny) { off.width = nx; off.height = ny; }
              const g2 = off.getContext('2d'), img = g2.createImageData(nx, ny), D = img.data;
              for (let j = 0; j < ny; j++) {
                const y = p.iy((j + 0.5) * cell);
                for (let i = 0; i < nx; i++) {
                  const x = p.ix((i + 0.5) * cell);
                  let h = 0;
                  if (mode !== 'b') h += hOf(src[0], x, y);
                  if (mode !== 'a') h += hOf(src[1], x, y);
                  const v = U.clamp(0.5 + 0.32 * h, 0, 1), q = (j * nx + i) * 4;
                  D[q] = 12 + v * 150; D[q + 1] = 15 + v * 162; D[q + 2] = 24 + v * 182; D[q + 3] = 255;
                }
              }
              g2.putImageData(img, 0, 0);
              p.px(g => { g.globalAlpha = p.ga; g.imageSmoothingEnabled = true; g.drawImage(off, 0, 0, nx * cell, ny * cell); });
              src.forEach((S, i) => {
                const on = mode === 'ab' || (mode === 'a' ? i === 0 : i === 1);
                p.dot(S[0], S[1], { color: on ? c.ink : c.muted, r: 5.5, alpha: on ? 1 : 0.5 });
                p.label(i ? 'B' : 'A', S[0], S[1], { dx: 0, dy: 18, size: 13, color: c.ink, align: 'center', bg: true });
              });
              p.circle(probe[0], probe[1], 0.18, { color: c.gold, width: 2 });
            },
          });
          const clampP = (x, y) => [U.clamp(x, -4.3, 4.3), U.clamp(y, -2.7, 2.9)];
          src.forEach((S, i) => p.handle({ get: () => S, set: (x, y) => { src[i] = clampP(x, y); upd(); }, color: 'ink2', r: 6 }));
          p.handle({ get: () => probe, set: (x, y) => { probe = clampP(x, y); upd(); }, color: 'gold', r: 7 });
          const seg = W.seg([{ label: '只开 A', value: 'a' }, { label: '只开 B', value: 'b' }, { label: 'A 和 B 一起', value: 'ab' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const sL = W.slider({ label: '波长', min: 0.6, max: 2, step: 0.05, value: lam, onInput: v => { lam = v; upd(); } });
          const pb = W.playBtn(on => { playing = on; }, { playing, small: true });
          F.controls.append(seg, sL, pb);
          F.setCaption('明暗只表示水面高低（示意）。两个都开时，从两个波源中间向外伸出几道"不动"的暗带——那里两列波总是一峰一谷，相加为零。');
          const ro = W.readouts(fig);
          const rA = W.readout('只开 A 时', { parent: ro });
          const rB = W.readout('只开 B 时', { parent: ro });
          const rS = W.readout('两个一起', { parent: ro, color: 'gold' });
          function upd() {
            const a = hOf(src[0], probe[0], probe[1]), b = hOf(src[1], probe[0], probe[1]);
            rA.set(LA.fmt(a, 2)); rB.set(LA.fmt(b, 2)); rS.set(LA.fmt(a + b, 2) + ' = ' + LA.fmt(a, 2) + (b < 0 ? ' − ' : ' + ') + LA.fmt(Math.abs(b), 2));
            p.request();
          }
          upd();
          U.loop(dt => { if (!playing || !dt) return; tau = (tau + dt * 0.6) % 1000; upd(); });
        },
      },

      /* ================= 7 应用 · 量子计算：量子比特的叠加态 ================= */
      {
        id: 'qubit', kind: 'world', tag: '量子计算', title: '量子比特的叠加态',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '普通计算机的一位（比特）不是 0 就是 1。**量子比特**的状态却可以是两者的**线性组合**：',
          ]);
          W.keybox(text, {
            title: '叠加态',
            tex: '\\cx{|\\psi\\rangle}=\\alpha\\,|0\\rangle+\\beta\\,|1\\rangle,\\qquad|\\alpha|^2+|\\beta|^2=1',
            note: '$|0\\rangle$、$|1\\rangle$ 是两个基向量；$\\alpha$、$\\beta$ 一般是复数，图里只画实数的情形。',
          });
          U.paras(text, [
            '量子比特的状态是一个二维（复）向量空间里的**单位向量**。去测量它，结果只会是 0 或 1：得到 0 的概率是 $|\\alpha|^2$，得到 1 的概率是 $|\\beta|^2$。',
            '"叠加"这个词听起来神秘，在线性代数里就是"线性组合"。1935 年薛定谔设想了一只关在盒子里的猫，用来说明：把这种叠加推到日常的大东西上，会显得多么古怪——那是一个思想实验，不是真做的实验。',
            '右图拖动金色箭头，或按"测量 100 次"，看测量结果的比例怎样接近 $\\alpha^2$ 与 $\\beta^2$。',
            '量子比特越多，空间的维数涨得越快：$n$ 个量子比特的状态要 $2^n$ 个系数。2019 年谷歌的 Sycamore 处理器用了 53 个量子比特——它的状态空间有 $2^{53}\\approx9\\times10^{15}$ 维。',
          ]);

          let th = 35 * D2R, counts = null, lay = null;
          const F = W.figure(fig, { title: '实系数的量子比特', legend: [['gold', '$|\\psi\\rangle$'], ['green', '测得 0'], ['violet', '测得 1']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), narrow = p.W < 470;
              const R = narrow ? Math.min(p.W * 0.3, p.H * 0.27) : Math.min(p.W * 0.25, p.H * 0.36), cx = narrow ? p.W * 0.5 : p.W * 0.33, cy = narrow ? p.H * 0.36 : p.H * 0.52;
              lay = { R, cx, cy };
              const a = Math.cos(th), b = Math.sin(th), X = cx + R * a, Y = cy - R * b;
              p.px(g => {
                g.globalAlpha = p.ga; g.strokeStyle = c.axis; g.lineWidth = 1;
                g.beginPath(); g.moveTo(cx - R * 1.25, cy + 0.5); g.lineTo(cx + R * 1.25, cy + 0.5); g.moveTo(cx + 0.5, cy + R * 1.25); g.lineTo(cx + 0.5, cy - R * 1.25); g.stroke();
                g.strokeStyle = Theme.a('ink', 0.4); g.setLineDash([3, 4]); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke(); g.setLineDash([]);
              });
              const W2 = (px, py) => [p.ix(px), p.iy(py)];
              const O = W2(cx, cy), E0 = W2(cx + R, cy), E1 = W2(cx, cy - R), T = W2(X, Y);
              p.arrow(O[0], O[1], E0[0], E0[1], { color: c.ink2, width: 1.6, head: 8 });
              p.arrow(O[0], O[1], E1[0], E1[1], { color: c.ink2, width: 1.6, head: 8 });
              p.texPx('k0', '|0\\rangle', cx + R + 18, cy + 14, { size: 15 });
              p.texPx('k1', '|1\\rangle', cx + 18, cy - R - 10, { size: 15 });
              const Ax = W2(X, cy), Ay = W2(cx, Y);
              p.seg(T[0], T[1], Ax[0], Ax[1], { color: c.green, width: 1.4, dash: [4, 4] });
              p.seg(T[0], T[1], Ay[0], Ay[1], { color: c.violet, width: 1.4, dash: [4, 4] });
              p.seg(O[0], O[1], Ax[0], Ax[1], { color: c.green, width: 4, cap: 'butt', alpha: 0.8 });
              p.seg(O[0], O[1], Ay[0], Ay[1], { color: c.violet, width: 4, cap: 'butt', alpha: 0.8 });
              p.arrow(O[0], O[1], T[0], T[1], { color: c.gold, width: 3.2, head: 12 });
              p.texPx('al', '\\alpha', (cx + X) / 2, cy + (b >= 0 ? 14 : -14), { size: 15, color: 'green' });
              p.texPx('be', '\\beta', cx + (a >= 0 ? -14 : 14), (cy + Y) / 2, { size: 15, color: 'violet' });
              p.texPx('psi', '|\\psi\\rangle', X + 28 * a + 6, Y - 28 * b - 4, { size: 16, color: 'gold' });
              // 右：概率与测量结果
              const bx0 = narrow ? p.W * 0.14 : p.W * 0.66, bx1 = narrow ? p.W * 0.86 : p.W * 0.96, by0 = narrow ? p.H * 0.94 : p.H * 0.84, by1 = narrow ? p.H * 0.72 : p.H * 0.2;
              const hgt = by0 - by1, bw = (bx1 - bx0) * 0.26;
              [[a * a, counts ? counts[0] / 100 : null, c.green, '0'], [b * b, counts ? counts[1] / 100 : null, c.violet, '1']].forEach(([pr, fr, col, lab], i) => {
                const x = bx0 + (bx1 - bx0) * (i ? 0.68 : 0.32) - bw / 2;
                p.px(g => {
                  g.globalAlpha = p.ga;
                  if (fr != null) { g.fillStyle = Theme.a(col === c.green ? 'green' : 'violet', 0.55); g.fillRect(x, by0 - fr * hgt, bw, fr * hgt); }
                  g.strokeStyle = col; g.lineWidth = 1.6; g.setLineDash([4, 3]); g.strokeRect(x, by0 - pr * hgt, bw, pr * hgt); g.setLineDash([]);
                });
                p.labelPx('测得 ' + lab, x + bw / 2, by0 + 12, { size: 11.5, color: c.ink2, align: 'center' });
                p.labelPx(fr != null ? counts[i] + ' 次' : Math.round(pr * 100) + '%', x + bw / 2, by0 - Math.max(pr, fr || 0) * hgt - 10, { size: 11.5, mono: true, color: col, align: 'center' });
              });
              p.px(g => { g.globalAlpha = p.ga; g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(bx0, by0 + 0.5); g.lineTo(bx1, by0 + 0.5); g.stroke(); });
              p.labelPx(counts ? '虚线框：概率　实心：100 次的结果' : '虚线框：测得 0、1 的概率', (bx0 + bx1) / 2, by1 - 14, { size: 11, color: c.muted, align: 'center' });
            },
          });
          p.handle({
            get: () => (lay ? [(lay.cx + lay.R * Math.cos(th)) / p.W, 1 - (lay.cy - lay.R * Math.sin(th)) / p.H] : [0, 0]),
            set: (x, y) => { let a = Math.atan2(lay.cy - (1 - y) * p.H, x * p.W - lay.cx); const d15 = Math.round(a / (15 * D2R)) * 15 * D2R; if (Math.abs(a - d15) < 3 * D2R) a = d15; th = a; counts = null; upd(); },
            color: 'gold', r: 8,
          });
          const b0 = W.btn('$|0\\rangle$', () => { th = 0; counts = null; upd(); }, { small: true, kind: 'quiet' });
          const bh = W.btn('等量叠加', () => { th = 45 * D2R; counts = null; upd(); }, { small: true, kind: 'quiet' });
          const bm = W.btn('测量 100 次', () => { const P0 = Math.cos(th) ** 2; let n0 = 0; for (let i = 0; i < 100; i++) if (Math.random() < P0) n0++; counts = [n0, 100 - n0]; upd(); }, { small: true, icon: 'refresh' });
          F.controls.append(el('div', { class: 'btn-row' }, bm, b0, bh));
          F.setCaption('金色箭头长度始终是 1：$\\alpha^2+\\beta^2=1$。每测一次，状态就"塌缩"成 $|0\\rangle$ 或 $|1\\rangle$；"测 100 次"是指准备 100 个同样的量子比特，各测一次。');
          const ro = W.readouts(fig);
          const rA = W.readout('$\\alpha$', { parent: ro, color: 'green' });
          const rB = W.readout('$\\beta$', { parent: ro, color: 'violet' });
          const r0 = W.readout('$P(0)=\\alpha^2$', { parent: ro, color: 'green' });
          const r1 = W.readout('$P(1)=\\beta^2$', { parent: ro, color: 'violet' });
          function upd() {
            const a = Math.cos(th), b = Math.sin(th);
            rA.set(LA.fmt(a, 3)); rB.set(LA.fmt(b, 3)); r0.set(LA.fmt(a * a, 3)); r1.set(LA.fmt(b * b, 3));
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 色彩科学：配不出来的颜色 ================= */
      {
        id: 'cie', kind: 'world', tag: '色彩科学', title: '配不出来的颜色',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '20 世纪 20 年代末，英国的赖特（1928–1929，10 位观察者）和吉尔德（1931，7 位）各自做了配色实验：圆形视场分成左右两半，左边是一束待测的单色光，右边由三盏原色灯混合，观察者转动旋钮调三盏灯的亮度，直到两边看起来一模一样。',
            '1931 年，国际照明委员会（CIE）汇总这些数据，用波长 700、546.1、435.8 纳米的红、绿、蓝光作原色，定出了每种单色光需要的三个份量——**配色函数**。',
            '麻烦在于：有些颜色（比如 500 纳米左右的蓝绿色）**无论怎样调三盏灯都配不出来**。办法是把红光**加到对面**，加进待测光那一边：',
          ]);
          W.keybox(text, {
            title: '负的系数',
            tex: '\\text{待测光}=\\ct{-0.07}\\,R+0.09\\,G+0.05\\,B',
            note: '实验里是 $\\text{待测光}+0.07\\,R=0.09\\,G+0.05\\,B$（500 纳米附近的近似值）。把红光移到等号另一边，它的系数就成了负数。',
          });
          U.paras(text, [
            '右图拖动波长。配色函数里那段朱色阴影，就是红光系数为负的地方。打开"不许用负数"，看看只在右边加灯会怎样。',
            '颜色能相加（两束光照在一起）、能伸缩（调亮调暗），格拉斯曼本人在 1853 年就写下了颜色混合的规律——正是线性的规律。可真实的光不能"减掉"，所以要把颜色放进一个**允许负数**的三维向量空间，算起来才处处行得通。',
            'CIE 同年还换了一组"虚构"的原色 X、Y、Z，让三个系数处处不为负。从 RGB 换到 XYZ，用的是一个 $3\\times3$ 矩阵——换一组基（第四章）。',
          ]);

          /* 配色函数（示意）：用 Wyman、Sloan、Shirley（2013）给 CIE 1931 标准观察者 x̄ȳz̄ 的分段高斯近似，
             再按 CIE 1931 的 RGB→XYZ 矩阵换算成 r̄ḡb̄。与原始表格只差几个百分点。 */
          const g3 = (x, mu, s1, s2) => { const t = (x - mu) * (x < mu ? s1 : s2); return Math.exp(-0.5 * t * t); };
          const xb = l => 0.362 * g3(l, 442.0, 0.0624, 0.0374) + 1.056 * g3(l, 599.8, 0.0264, 0.0323) - 0.065 * g3(l, 501.1, 0.0490, 0.0382);
          const yb = l => 0.821 * g3(l, 568.8, 0.0213, 0.0247) + 0.286 * g3(l, 530.9, 0.0613, 0.0322);
          const zb = l => 1.217 * g3(l, 437.0, 0.0845, 0.0278) + 0.681 * g3(l, 459.0, 0.0385, 0.0725);
          const M = [[0.49, 0.31, 0.20], [0.17697, 0.81240, 0.01063], [0, 0.01, 0.99]].map(r => r.map(v => v / 0.17697));
          const Mi = LA.inv(M);
          const xyz = l => [xb(l), yb(l), zb(l)];
          const rgbBar = l => LA.mv(Mi, xyz(l));
          const toLin = X => [3.2406 * X[0] - 1.5372 * X[1] - 0.4986 * X[2], -0.9689 * X[0] + 1.8758 * X[1] + 0.0415 * X[2], 0.0557 * X[0] - 0.2040 * X[1] + 1.0570 * X[2]];
          const gam = v => { v = U.clamp(v, 0, 1); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); };
          const css = q => 'rgb(' + q.map(gam).join(',') + ')';
          /** 几种颜色一起显示：加同样多的白光把负的分量补成 0，再按同一个亮度缩放（屏幕显示不出最饱和的光谱色，示意） */
          function shown(list) {
            const L = list.map(toLin), m = Math.min(0, ...L.flat()), L2 = L.map(q => q.map(v => v - m)), mx = Math.max(1e-9, ...L2.flat());
            return L2.map(q => css(q.map(v => v / mx)));
          }
          const RC = '#ff6f61', GC = '#5fd08c', BC = '#72a0ff';
          const samples = []; for (let l = 380; l <= 720; l += 2) samples.push(rgbBar(l));
          const ylo = Math.min(...samples.flat()) * 1.15, yhi = Math.max(...samples.flat()) * 1.08;
          let lam = 500, noNeg = false, lay = null;
          const F = W.figure(fig, { title: '配色函数（示意）', legend: [['accent', '负的系数'], ['gold', '选中的波长']] });
          const eq = eqStrip(F);
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 350,
            draw(p) {
              const c = C(), narrow = p.W < 470;
              const P = pane([0.08, 0.97, 0.53, 0.96], { xmin: 380, xmax: 720, ymin: ylo, ymax: yhi });
              lay = { P };
              // 光谱条
              p.px(g => {
                g.globalAlpha = p.ga;
                const y0 = p.Y(P.r[2]) + 4;
                for (let l = 380; l < 720; l += 4) { g.fillStyle = shown([xyz(l)])[0]; g.fillRect(p.X(P.fx(l)), y0, p.X(P.fx(l + 4)) - p.X(P.fx(l)) + 0.6, 6); }
              });
              p.seg(P.fx(380), P.fy(0), P.fx(720), P.fy(0), { color: c.axis, width: 1, glow: false });
              [400, 450, 500, 550, 600, 650, 700].forEach(l => p.labelPx(String(l), p.X(P.fx(l)), p.Y(P.r[2]) + 20, { size: 10.5, num: true, color: c.muted, align: 'center' }));
              p.labelPx('波长（纳米）', p.X(P.r[1]), p.Y(P.r[2]) + 34, { size: 10.5, color: c.muted, align: 'right' });
              // r̄ 为负的阴影
              const neg = []; for (let l = 380; l <= 720; l += 1) { const r = rgbBar(l)[0]; neg.push([P.fx(l), P.fy(Math.min(0, r))]); }
              p.poly([[P.fx(380), P.fy(0)], ...neg, [P.fx(720), P.fy(0)]], { fill: Theme.a('accent', 0.28), stroke: false });
              [[0, RC], [1, GC], [2, BC]].forEach(([i, col]) => curve(p, P, l => rgbBar(l)[i], { color: col, width: 2.2, glow: false }));
              const q = rgbBar(lam);
              p.seg(P.fx(lam), P.fy(ylo), P.fx(lam), P.fy(yhi), { color: c.gold, width: 1.4, dash: [4, 4] });
              [[0, RC], [1, GC], [2, BC]].forEach(([i, col]) => p.dot(P.fx(lam), P.fy(q[i]), { color: col, r: 4, glow: false }));
              // 下左：两半视场
              const cR = narrow ? p.H * 0.13 : Math.min(p.H * 0.145, p.W * 0.12), ccx = narrow ? p.W * 0.27 : p.W * 0.2, ccy = p.H * 0.74;
              const rr = noNeg ? [0, q[1], q[2]] : q;
              const T = xyz(lam), Rx = LA.mv(M, [1, 0, 0]), Gx = LA.mv(M, [0, 1, 0]), Bx = LA.mv(M, [0, 0, 1]);
              const leftX = LA.add(T, LA.scale(Rx, Math.max(0, -rr[0]))), rightX = LA.add(LA.add(LA.scale(Gx, Math.max(0, rr[1])), LA.scale(Bx, Math.max(0, rr[2]))), LA.scale(Rx, Math.max(0, rr[0])));
              const [cl, cr] = shown([leftX, rightX]);
              p.px(g => {
                g.globalAlpha = p.ga;
                g.fillStyle = cl; g.beginPath(); g.arc(ccx, ccy, cR, Math.PI / 2, Math.PI * 1.5); g.closePath(); g.fill();
                g.fillStyle = cr; g.beginPath(); g.arc(ccx, ccy, cR, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill();
                g.strokeStyle = Theme.a('ink', 0.5); g.lineWidth = 1; g.beginPath(); g.arc(ccx, ccy, cR, 0, TAU); g.moveTo(ccx, ccy - cR); g.lineTo(ccx, ccy + cR); g.stroke();
              });
              p.labelPx('待测光' + (rr[0] < 0 ? ' + 红' : ''), ccx - cR * 0.55, ccy + cR + 12, { size: 11, color: c.ink2, align: 'center' });
              p.labelPx('三盏灯', ccx + cR * 0.55, ccy + cR + 12, { size: 11, color: c.ink2, align: 'center' });
              const match = !(noNeg && q[0] < -1e-4);
              p.labelPx(match ? '两边一样' : '配不上', ccx, ccy - cR - 10, { size: 11.5, color: match ? c.ink : c.accent, align: 'center', weight: 600 });
              // 下右：三个系数
              const K = pane(narrow ? [0.52, 0.97, 0.06, 0.36] : [0.42, 0.97, 0.06, 0.36], { xmin: 0, xmax: 3, ymin: -0.12, ymax: 0.4 });
              const bw = (K.r[1] - K.r[0]) / 3 * 0.42;
              p.seg(K.fx(0), K.fy(0), K.fx(3), K.fy(0), { color: c.axis, width: 1, glow: false });
              ['红 R', '绿 G', '蓝 B'].forEach((nm, i) => {
                const val = rr[i], x = K.fx(i + 0.5), col = [RC, GC, BC][i];
                p.rect(x - bw / 2, K.fy(0), bw, K.fy(val) - K.fy(0), { fill: val < 0 ? Theme.a('accent', 0.85) : col, fillAlpha: 0.85, stroke: false });
                p.labelPx(nm, p.X(x), p.Y(K.r[2]) + 10, { size: 11, color: c.ink2, align: 'center' });
                p.labelPx(LA.fmt(val, 3), p.X(x), p.Y(K.fy(Math.max(val, 0))) - 9, { size: 11, mono: true, color: val < 0 ? c.accent : c.ink, align: 'center' });
              });
            },
          });
          p.handle({ get: () => (lay ? [lay.P.fx(lam), lay.P.fy(yhi * 0.85)] : [0, 0]), set: x => { lam = U.clamp(Math.round(lay.P.gx(x)), 400, 700); sl.value = lam; upd(); }, color: 'gold', r: 7 });
          const sl = W.slider({ label: '波长', min: 400, max: 700, step: 1, value: lam, color: 'gold', fmt: v => Math.round(v) + ' 纳米', onInput: v => { lam = Math.round(v); upd(); } });
          const tg = toggleEl('不许用负数', noNeg, v => { noNeg = v; upd(); });
          F.controls.append(sl, tg);
          F.setCaption('红、绿、蓝三条曲线是 $\\bar r,\\bar g,\\bar b$，由 CIE 1931 标准观察者的近似公式换算而来（示意）。屏幕本身也是三原色混出来的，最饱和的光谱色显示不出来，视场里的颜色只是示意。');
          const ro = W.readouts(fig);
          const rr0 = W.readout('红 $\\bar r$', { parent: ro });
          const rg0 = W.readout('绿 $\\bar g$', { parent: ro });
          const rb0 = W.readout('蓝 $\\bar b$', { parent: ro });
          function upd() {
            const q = rgbBar(lam);
            rr0.set('<span style="color:' + (q[0] < 0 ? 'var(--accent)' : 'inherit') + '">' + LA.fmt(q[0], 3) + '</span>'); rg0.set(LA.fmt(q[1], 3)); rb0.set(LA.fmt(q[2], 3));
            const term = (v, nm, first) => (v < 0 ? '-' : first ? '' : '+') + LA.fmt(Math.abs(v), 3) + '\\,' + nm;
            if (q[0] < 0) eq.set('\\lambda=' + lam + '\\text{ nm}:\\ \\text{待测光}+\\ct{' + LA.fmt(-q[0], 3) + '\\,R}=' + term(q[1], 'G', true) + term(q[2], 'B'));
            else eq.set('\\lambda=' + lam + '\\text{ nm}:\\ \\text{待测光}=' + term(q[0], 'R', true) + term(q[1], 'G') + term(q[2], 'B'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 趣题：哪些是向量空间 ================= */
      {
        id: 'notspace', kind: 'puzzle', title: '哪些是向量空间',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六个集合，都用平常的加法和数乘。哪些是向量空间？一个一个判断，答完右图会给出例子或反例。',
            '小窍门：先问两件事——**零向量在不在里面？加一加、乘一乘，会不会跑出去？**',
          ]);
          const ITEMS = [
            { key: 'pos', label: '正数', q: '所有**正数**组成的集合。', opts: ['是', '不是'], ans: 1,
              sol: '不是。$2$ 在里面，$(-1)\\cdot2=-2$ 就跑出去了；连零向量 $0$ 都不在里面。右图拖动倍数 $k$ 看看。' },
            { key: 'line', label: '过 (1, 1) 的直线', q: '平面上**过点 $(1,1)$ 的一条直线**上的所有点。', opts: ['是', '不是', '要看是哪一条'], ans: 2,
              sol: '要看是哪一条。过 $(1,1)$ 的直线有无数条，只有 $y=x$ 那一条也过原点，它是向量空间；其余的都不含原点，两个点一加就跑到线外。右图转动直线试试。' },
            { key: 'int', label: '整数', q: '所有**整数**。', opts: ['是', '不是'], ans: 1,
              sol: '不是。加法没问题，可 $0.5\\times1=0.5$ 不是整数：数乘可以乘**任意实数**，整数经不起。' },
            { key: 'magic', label: '幻方', q: '所有**三阶幻方**（任意实数，八条线和相等）。', opts: ['是', '不是'], ans: 0,
              sol: '是。序章证明过：两个幻方的和、一个幻方的倍数都是幻方；全 0 的数阵也是幻方（八条线都是 0）。下一章会说，它是 9 维空间里的一个"子空间"。' },
            { key: 'dist', label: '和为 1 的分布', q: '三个非负数、**加起来等于 1** 的所有"分布"（比如掷骰子出现大、中、小的概率）。', opts: ['是', '不是'], ans: 1,
              sol: '不是。两个分布相加，总和变成 2；零向量 $(0,0,0)$ 的总和是 0，也不在里面。概率分布很重要，但它们不组成向量空间。' },
            { key: 'deg2', label: '恰好二次', q: '所有**恰好二次**的多项式（$x^2$ 的系数不为 0）。', opts: ['是', '不是'], ans: 1,
              sol: '不是。$(x^2+1)+(-x^2+x)=x+1$，二次项抵消了。要说"次数不超过 2"才是向量空间。' },
          ];
          let cur = 0, k = -1, ang = 20 * D2R, s2 = 1.3, mA = MG.LUCAS(2, 1, 1).flat(), mB = MG.LUCAS(-1, 0.5, 2).flat(), done = 0;
          function ask(i) {
            const it = ITEMS[i], box = el('div', { class: it.opts.length === 3 ? 'z4s-q3' : 'z4s-q2' });
            W.quiz(box, {
              q: '**' + (i + 1) + '.** ' + it.q, options: it.opts, answer: it.ans,
              explain: it.sol, wrongExplain: it.sol,
              onResult: () => {
                done = Math.max(done, i + 1);
                if (i + 1 < ITEMS.length) { go(i + 1); const nb = ask(i + 1); if (!ctx.more([nb])) text.appendChild(nb); }
                else {
                  const fin = W.callout(null, { kind: 'key', title: '两个检验', text: '六个里只有幻方是向量空间（直线要挑对）。检验的办法总是这两条：**零向量在里面吗？加法、数乘会跑出去吗？** 下一章把它们写成"子空间"的判别法。' });
                  if (!ctx.more([fin])) text.appendChild(fin);
                }
              },
            });
            return box;
          }
          text.appendChild(ask(0));

          const F = W.figure(fig, { title: '', legend: [['blue', '这个集合'], ['gold', '集合里的向量'], ['violet', '运算的结果'], ['accent', '跑出去了']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -4.2, xmax: 4.2, ymin: -2.6, ymax: 3.4, equal: true, grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false, height: 330,
            draw(p) {
              const c = C(), key = ITEMS[cur].key, v = p.v;
              if (key === 'pos' || key === 'int') {
                const y0 = 0;
                if (key === 'pos') p.seg(0.02, y0, v.xmax, y0, { color: Theme.a('blue', 0.85), width: 8, cap: 'butt', glow: false });
                else for (let n = Math.ceil(v.xmin); n <= v.xmax; n++) p.dot(n, y0, { color: c.blue, r: 5, glow: false });
                const base = key === 'pos' ? 2 : 1, kv = k * base, inSet = key === 'pos' ? kv > 0 : Math.abs(kv - Math.round(kv)) < 1e-9;
                p.vec(0, 0.9, base, 0, { color: c.gold, width: 3, head: 10 });
                p.label(key === 'pos' ? 'v = 2' : 'v = 1', base, 0.9, { dx: 8, dy: -14, size: 13, color: c.gold, bg: true });
                p.vec(0, -0.9, kv, 0, { color: inSet ? c.violet : c.accent, width: 3, head: 10 });
                p.dot(kv, 0, { color: inSet ? c.violet : c.accent, r: 6, halo: !inSet });
                p.label('k·v = ' + LA.fmt(kv, 2) + (inSet ? '：还在里面' : '：跑出去了'), kv, -0.9, { dy: 22, size: 13, color: inSet ? c.violet : c.accent, bg: true, align: 'center' });
              } else if (key === 'line') {
                const d = [Math.cos(ang), Math.sin(ang)], A0 = [1, 1], Q = [1 + s2 * d[0], 1 + s2 * d[1]], S = [A0[0] + Q[0], A0[1] + Q[1]];
                const thru = Math.abs(Math.sin(ang - Math.PI / 4)) < 1e-6;
                p.seg(1 - 12 * d[0], 1 - 12 * d[1], 1 + 12 * d[0], 1 + 12 * d[1], { color: c.blue, width: 3, glow: false, alpha: 0.85 });
                const off = (S[0] - 1) * d[1] - (S[1] - 1) * d[0];
                const onLine = Math.abs(off) < 1e-6;
                p.vec(0, 0, A0[0], A0[1], { color: c.gold, width: 2.6, head: 9 });
                p.vec(0, 0, Q[0], Q[1], { color: c.gold, width: 2.6, head: 9 });
                p.vec(A0[0], A0[1], Q[0], Q[1], { color: c.gold, width: 1.4, head: 7, dash: [5, 4], alpha: 0.6 });
                p.dot(S[0], S[1], { color: onLine ? c.violet : c.accent, r: 6, halo: true });
                p.label('P + Q' + (onLine ? '：在线上' : '：跑到线外'), S[0], S[1], { dx: 10, dy: -16, size: 12.5, color: onLine ? c.violet : c.accent, bg: true });
                p.label('P = (1, 1)', 1, 1, { dx: 10, dy: 14, size: 12, color: c.gold, bg: true });
                p.label('Q', Q[0], Q[1], { dx: 10, dy: 12, size: 12, color: c.gold, bg: true });
                p.dot(0, 0, { color: thru ? c.blue : c.accent, r: 4.5 });
                p.label(thru ? '直线过原点' : '原点不在线上', 0, 0, { dx: -10, dy: 16, size: 12, color: thru ? c.blue : c.accent, bg: true, align: 'right' });
              } else if (key === 'magic' || key === 'dist') {
                const fa = key === 'magic' ? mA : [0.5, 0.3, 0.2], fb = key === 'magic' ? mB : [0.2, 0.2, 0.6], fr = fa.map((x, i) => x + k * fb[i]);
                if (key === 'magic') {
                  const { cs, xs, ops, Y } = row3(p);
                  p.px(g => { g.globalAlpha = p.ga; g.fillStyle = Theme.a('panel', 0.94); g.fillRect(0, 0, p.W, p.H); });
                  [[fa, c.gold, 'A'], [fb.map(x => k * x), c.gold, 'k·B'], [fr, c.violet, 'A + k·B']].forEach(([f, col, lab], i) => {
                    square(p, f, { x: xs[i], y: Y, s: cs, sums: true, num: () => col, size: Math.round(cs * 0.32), fill: () => Theme.a('blue', 0.1) });
                    p.labelPx(lab, xs[i] + 1.5 * cs, Y - cs * 0.45, { size: 13, color: col, align: 'center', mono: true });
                  });
                  p.labelPx('+', ops[0], Y + 1.5 * cs, { size: 20, color: c.ink2, align: 'center' });
                  p.labelPx('=', ops[1], Y + 1.5 * cs, { size: 20, color: c.ink2, align: 'center' });
                  p.labelPx('A + k·B 的八条线还是一样：还在里面', p.W / 2, p.H - 16, { size: 12.5, color: c.violet, align: 'center', bg: true });
                } else {
                  p.px(g => { g.globalAlpha = p.ga; g.fillStyle = Theme.a('panel', 0.94); g.fillRect(0, 0, p.W, p.H); });
                  const groups = [[fa, c.gold, 'p'], [fb.map(x => k * x), c.gold, 'k·q'], [fr, Math.abs(fr.reduce((a, b) => a + b, 0) - 1) < 1e-9 ? c.violet : c.accent, 'p + k·q']];
                  const gw = p.W / 3.4, base = p.H * 0.76, sc = p.H * 0.36;
                  groups.forEach(([f, col, lab], gi) => {
                    const x0 = p.W * 0.08 + gi * gw * 1.1;
                    f.forEach((val, i) => { p.px(g => { g.globalAlpha = p.ga; g.fillStyle = col; g.globalAlpha = 0.8 * p.ga; const h = val * sc; g.fillRect(x0 + i * gw * 0.28, base - Math.max(0, h), gw * 0.22, Math.abs(h)); }); });
                    const tot = f.reduce((a, b) => a + b, 0);
                    p.labelPx(lab, x0 + gw * 0.39, base + 16, { size: 12.5, mono: true, color: col, align: 'center' });
                    p.labelPx('总和 ' + LA.fmt(tot, 2), x0 + gw * 0.39, base + 34, { size: 12, mono: true, color: Math.abs(tot - 1) < 1e-9 ? c.blue : c.accent, align: 'center' });
                  });
                  p.px(g => { g.globalAlpha = p.ga; g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(10, base + 0.5); g.lineTo(p.W - 10, base + 0.5); g.stroke(); });
                }
              } else {
                const f1 = x => x * x + 1, f2 = x => k * (-x * x + x);
                p.fn(f1, { color: c.gold, width: 2.4 });
                p.fn(f2, { color: c.gold, width: 1.8, dash: [6, 4], alpha: 0.8 });
                const deg2 = Math.abs(1 - k) > 1e-9;
                p.fn(x => f1(x) + f2(x), { color: deg2 ? c.violet : c.accent, width: 3 });
                p.label('x² + 1', 1.6, f1(1.6), { dx: 10, size: 12.5, color: c.gold, bg: true });
                p.label(deg2 ? '和：仍是二次' : '和：x + 1，只有一次——跑出去了', -1.2, 3.0, { size: 12.5, color: deg2 ? c.violet : c.accent, bg: true, align: 'center' });
              }
            },
          });
          p.handle({ get: () => [1 - 2.2 * Math.cos(ang), 1 - 2.2 * Math.sin(ang)], set: (x, y) => { let a = Math.atan2(1 - y, 1 - x); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; if (Math.abs(a - Math.PI / 4) < 4 * D2R) a = Math.PI / 4; ang = a; p.request(); }, color: 'blue', hidden: () => ITEMS[cur].key !== 'line' });
          p.handle({ get: () => { const d = [Math.cos(ang), Math.sin(ang)]; return [1 + s2 * d[0], 1 + s2 * d[1]]; }, set: (x, y) => { const d = [Math.cos(ang), Math.sin(ang)]; s2 = U.clamp((x - 1) * d[0] + (y - 1) * d[1], -2.2, 2.2); p.request(); }, color: 'gold', r: 6, hidden: () => ITEMS[cur].key !== 'line' });
          const seg = W.seg(ITEMS.map((it, i) => ({ label: String(i + 1), value: i })), { value: cur, onChange: v => go(v) });
          const sK = W.slider({ label: '倍数 $k$', min: -2, max: 2, step: 0.1, value: k, onInput: v => { k = v; p.request(); } });
          const rnd = W.btn('换两个', () => { const h = () => Math.round(U.rand(-4, 4)) / 2; mA = MG.LUCAS(h(), h(), h()).flat(); mB = MG.LUCAS(h(), h(), h()).flat(); p.request(); }, { small: true, icon: 'refresh' });
          F.controls.append(seg, sK, rnd);
          function go(i) {
            cur = i; seg.value = i;
            const key = ITEMS[i].key;
            k = { pos: -1, int: 0.5, magic: 1, dist: 1, deg2: 1, line: 1 }[key]; sK.value = k;
            sK.style.display = key === 'line' ? 'none' : '';
            sK.setLabel(key === 'magic' ? '$B$ 的倍数 $k$' : key === 'dist' ? '$q$ 的倍数 $k$' : key === 'deg2' ? '$-x^2+x$ 的倍数 $k$' : '倍数 $k$');
            rnd.style.display = key === 'magic' ? '' : 'none';
            head.innerHTML = U.md((i + 1) + '　' + ITEMS[i].label);
            F.setCaption({
              pos: '{k|蓝色}是正半轴。拖动 $k$：$k\\le0$ 时，$k\\cdot v$ 掉出了集合。',
              line: '拖动{k|蓝色}直线上的手柄转动它，拖动 $Q$ 在线上滑动。转到 45°（$y=x$）时，直线过原点，$P+Q$ 也留在线上。',
              int: '{k|蓝点}是整数。$k$ 不是整数时，$k\\cdot1$ 就不在里面了。',
              magic: '{k|蓝底}表示这是幻方的集合。不管 $k$ 取多少，$A+kB$ 的八条线都相等。',
              dist: '每组三根柱子是一个分布：三个数都不为负，加起来是 1（{k|蓝字}）。两个分布一加，总和就成了 2。',
              deg2: '{x|金色}实线是 $x^2+1$，虚线是 $k(-x^2+x)$。$k=1$ 时二次项正好抵消。',
            }[key]);
            p.request();
          }
          go(0);
        },
      },

      /* ================= 10 高观点：无穷维 ================= */
      {
        id: 'infinite', kind: 'deep', title: '无穷维',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '前面的空间都只要有限个数：箭头 2 个，幻方 9 个，二次多项式 3 个。一个数列 $(a_1,a_2,a_3,\\dots)$、一段声音 $f(t)$ 呢？无论写下多少个数，都说不完它——**它们需要无穷多个坐标**。',
          });
          U.paras(text, [
            '所有数列也组成向量空间：逐项相加、逐项乘数。所有函数也是：每个 $t$ 处的值 $f(t)$ 就像一个坐标，坐标多到数不清。',
            '19 世纪初，傅里叶提出：周期性的波可以拆成一串正弦波之和，$f(t)=b_1\\sin t+b_2\\sin2t+b_3\\sin3t+\\cdots$。系数 $(b_1,b_2,b_3,\\dots)$ 就是 $f$ 的一组坐标——无穷多个。',
            '右图用前 $N$ 个正弦波去拼一个方波（或锯齿波）。$N$ 越大，拼得越像，可永远拼不完。',
            '无穷维带来新问题：无穷多个坐标，"长度"还有意义吗？20 世纪初，希尔伯特等人研究积分方程时，用到了**坐标平方和有限**的数列：$b_1^2+b_2^2+\\cdots<\\infty$。在这样的空间里，长度、角度、投影都和平面上一样好用。',
            '1932 年，冯·诺伊曼的《量子力学的数学基础》把量子态放进了这样的空间——上一幕的量子比特，是它最小的一块（只有 2 维）。',
          ]);
          W.quiz(text, {
            q: '数列 $(1,1,1,1,\\dots)$ 的坐标平方和有限吗？',
            options: ['有限，等于 1', '有限，等于 2', '无穷大：它不在希尔伯特的空间里'], answer: 2,
            explain: '$1+1+1+\\cdots$ 越加越大。而 $(1,\\tfrac12,\\tfrac13,\\dots)$ 的平方和 $1+\\tfrac14+\\tfrac19+\\cdots=\\tfrac{\\pi^2}{6}$（欧拉，1734 年前后），是有限的。',
            wrongExplain: '答案是无穷大：$1+1+1+\\cdots$ 越加越大。而 $(1,\\tfrac12,\\tfrac13,\\dots)$ 的平方和 $\\tfrac{\\pi^2}{6}$ 是有限的。',
          });

          let N = 5, wave = 'sq';
          const bn = n => (wave === 'sq' ? (n % 2 ? 4 / (Math.PI * n) : 0) : 2 * (n % 2 ? 1 : -1) / n);
          const target = t => (wave === 'sq' ? (Math.abs(t) < 1e-12 || Math.abs(Math.abs(t) - Math.PI) < 1e-12 ? 0 : Math.sign(Math.sin(t))) : (Math.abs(Math.abs(t) - Math.PI) < 1e-9 ? 0 : t));
          const SN = t => { let s = 0; for (let n = 1; n <= N; n++) s += bn(n) * Math.sin(n * t); return s; };
          const total = () => (wave === 'sq' ? 2 : 2 * Math.PI * Math.PI / 3);
          const F = W.figure(fig, { title: '一个函数，无穷多个坐标', legend: [['ink', '要拼的波'], ['gold', '前 $N$ 项之和'], ['violet', '坐标 $b_n$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 350,
            draw(p) {
              const c = C(), yr = wave === 'sq' ? 1.6 : 3.9;
              const G = pane([0.05, 0.97, 0.43, 0.97], { xmin: -Math.PI, xmax: Math.PI, ymin: -yr, ymax: yr });
              axesIn(p, G);
              curve(p, G, target, { color: c.ink2, width: 1.6, dash: [6, 5], n: 400 });
              curve(p, G, SN, { color: c.gold, width: 2.6, n: 500 });
              p.labelPx('t', p.X(G.r[1]) - 6, p.Y(G.fy(0)) - 9, { size: 13, math: true, color: c.ink2, align: 'right' });
              const K = pane([0.05, 0.97, 0.06, 0.34], { xmin: 0, xmax: 41, ymin: -1.1, ymax: 2.1 });
              p.seg(K.fx(0), K.fy(0), K.fx(41), K.fy(0), { color: c.axis, width: 1, glow: false });
              for (let n = 1; n <= 40; n++) {
                const v = bn(n), on = n <= N, x = K.fx(n);
                p.seg(x, K.fy(0), x, K.fy(v), { color: on ? c.violet : c.muted, width: on ? 3 : 2, cap: 'butt', alpha: on ? 1 : 0.35, glow: false });
              }
              [1, 10, 20, 30, 40].forEach(n => p.labelPx(String(n), p.X(K.fx(n)), p.Y(K.r[2]) + 10, { size: 10.5, num: true, color: c.muted, align: 'center' }));
              p.labelPx('坐标 b₁, b₂, b₃, …（只画了前 40 个；后面还有无穷多个）', p.X(K.r[0]) + 2, p.Y(K.r[3]) - 4, { size: 11, color: c.muted, align: 'left' });
            },
          });
          const sN = W.slider({ label: '用前 $N$ 项', min: 1, max: 60, step: 1, value: N, fmt: v => String(Math.round(v)), onInput: v => { N = Math.round(v); upd(); } });
          const seg = W.seg([{ label: '方波', value: 'sq' }, { label: '锯齿波', value: 'saw' }], { value: wave, onChange: v => { wave = v; upd(); } });
          F.controls.append(sN, seg);
          F.setCaption('方波的坐标是 $b_n=\\tfrac{4}{\\pi n}$（$n$ 为奇数），锯齿波是 $b_n=\\pm\\tfrac2n$。坐标的平方和都是有限的。');
          const ro = W.readouts(fig);
          const rN = W.readout('用了几个坐标', { parent: ro, color: 'gold' });
          const rS = W.readout('前 $N$ 个坐标的平方和', { parent: ro, color: 'violet' });
          const rT = W.readout('全部加起来', { parent: ro });
          function upd() {
            let s = 0; for (let n = 1; n <= N; n++) s += bn(n) * bn(n);
            rN.set(N + ' 个'); rS.set(U.fmt(s, 4, { fixed: true })); rT.set(wave === 'sq' ? '2' : U.fmt(total(), 4, { fixed: true }) + '（$2\\pi^2/3$）'.replace(/\$([^$]+)\$/, (_, m) => U.tex(m)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 挑战：向量空间五题 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '向量空间五题', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五道题：多项式、幻方、判断空间、降噪、量子比特。',
            '每道题第一次就答对，记一分：五分 ✦✦✦，三到四分 ✦✦，其余 ✦。',
          ]);
          const J = new Array(9).fill(1);
          const QS = [
            { kind: 'mc', title: '多项式相加', q: '$p=2-x+3x^2$，$q=-1+4x-3x^2$。$p+q$ 是几次多项式？', options: ['$2$ 次', '$1$ 次', '$0$ 次', '$4$ 次'], answer: 1,
              sol: '$p+q=1+3x$：二次项 $3x^2-3x^2$ 抵消，是一次多项式。系数逐个相加：$(2,-1,3)+(-1,4,-3)=(1,3,0)$。' },
            { kind: 'num', title: '幻方的组合', q: '把洛书乘 2，再减去 10 个"每格都是 1"的数阵：$2\\cdot\\text{洛书}-10\\cdot J$。它的幻和是多少？', answer: 0, label: '幻和 =',
              sol: '幻和也跟着线性地变：$2\\times15-10\\times3=0$。它是一个"每条线和为 0"的幻方（右图）。' },
            { kind: 'mc', title: '哪个是向量空间', q: '下面哪一个是向量空间？', options: ['平面上第一象限的点（含坐标轴）', '平面上所有长度为 1 的箭头', '所有 $2\\times2$ 矩阵', '只用 1 到 9 的三阶幻方'], answer: 2,
              sol: '$2\\times2$ 矩阵能逐格相加、逐格乘数，是向量空间（4 维）。第一象限乘 $-1$ 就跑出去；两支单位箭头的和一般不是单位长；1 到 9 的幻方只有 8 个，相加就超出 1 到 9 了。' },
            { kind: 'num', title: '降噪', q: '某一刻，噪声让气压偏离了 $0.6$（示意单位）。降噪耳机这一刻应该放出多少，你才听不到？', answer: -0.6, label: '放出',
              sol: '放出 $-0.6$：噪声的负向量。每一刻都这样做，$f+(-f)=0$。' },
            { kind: 'num', title: '量子比特', q: '一个量子比特处在 $0.6\\,|0\\rangle+0.8\\,|1\\rangle$。测量它，得到 1 的概率是多少？', answer: 0.64, label: '$P(1)=$',
              sol: '$\\beta^2=0.8^2=0.64$；得到 0 的概率是 $0.6^2=0.36$，两个加起来是 1。' },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '', legend: [['gold', '向量'], ['green', '另一个'], ['violet', '结果']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C();
              if (qi === 0) {
                const G = pane([0.06, 0.96, 0.08, 0.94], { xmin: -2, xmax: 2, ymin: -8, ymax: 14 });
                axesIn(p, G);
                curve(p, G, x => 2 - x + 3 * x * x, { color: c.gold, width: 2.4 });
                curve(p, G, x => -1 + 4 * x - 3 * x * x, { color: c.green, width: 2.4 });
                if (revealed) curve(p, G, x => 1 + 3 * x, { color: c.violet, width: 3.2 });
                p.labelPx('p', p.X(G.fx(1.6)) + 8, p.Y(G.fy(2 - 1.6 + 3 * 2.56)), { size: 15, math: true, color: c.gold });
                p.labelPx('q', p.X(G.fx(1.5)) + 8, p.Y(G.fy(-1 + 6 - 6.75)) + 4, { size: 15, math: true, color: c.green });
                if (revealed) p.labelPx('p + q = 1 + 3x', p.X(G.fx(-1.5)), p.Y(G.fy(-3.5)) + 14, { size: 13, color: c.violet, bg: true });
              } else if (qi === 1) {
                const { cs, xs, ops, Y } = row3(p);
                const fa = LOSHU.map(v => 2 * v), fb = J.map(v => -10 * v), fr = addF(fa, fb);
                [[fa, c.gold, '2·洛书'], [fb, c.green, '−10·J'], [fr, c.violet, '结果']].forEach(([f, col, lab], i) => {
                  if (i === 2 && !revealed) { square(p, new Array(9).fill(null), { x: xs[i], y: Y, s: cs, num: () => col }); p.labelPx('?', xs[i] + 1.5 * cs, Y + 1.5 * cs, { size: 26, color: col, align: 'center' }); }
                  else square(p, f, { x: xs[i], y: Y, s: cs, sums: i === 2 || i === 0, num: () => col, size: Math.round(cs * 0.34) });
                  p.labelPx(lab, xs[i] + 1.5 * cs, Y - cs * 0.45, { size: 13, color: col, align: 'center', mono: true });
                });
                p.labelPx('+', ops[0], Y + 1.5 * cs, { size: 20, color: c.ink2, align: 'center' });
                p.labelPx('=', ops[1], Y + 1.5 * cs, { size: 20, color: c.ink2, align: 'center' });
              } else if (qi === 2) {
                const P1 = pane([0.04, 0.48, 0.12, 0.9], { xmin: -2.2, xmax: 2.2, ymin: -2, ymax: 2 }), P2 = pane([0.52, 0.96, 0.12, 0.9], { xmin: -2.2, xmax: 2.2, ymin: -2, ymax: 2 });
                p.rect(P1.fx(0), P1.fy(0), P1.fx(2.2) - P1.fx(0), P1.fy(2) - P1.fy(0), { fill: Theme.a('blue', 0.18), stroke: false });
                axesIn(p, P1); axesIn(p, P2);
                p.vec(P1.fx(0), P1.fy(0), P1.fx(1.3) - P1.fx(0), P1.fy(0.9) - P1.fy(0), { color: c.gold, width: 2.6, head: 9 });
                if (revealed) { p.vec(P1.fx(0), P1.fy(0), P1.fx(-1.3) - P1.fx(0), P1.fy(-0.9) - P1.fy(0), { color: c.accent, width: 2.6, head: 9 }); p.labelPx('(−1)·v 跑出去了', p.X(P1.fx(-1.1)), p.Y(P1.fy(-1.45)), { size: 12, color: c.accent, align: 'center', bg: true }); }
                const rr = (P2.fx(1) - P2.fx(0));
                p.circle(P2.fx(0), P2.fy(0), rr, { color: Theme.a('blue', 0.85), width: 2.4 });
                const e1 = [Math.cos(0.3), Math.sin(0.3)], e2 = [Math.cos(1.6), Math.sin(1.6)];
                [e1, e2].forEach(e => p.vec(P2.fx(0), P2.fy(0), P2.fx(e[0]) - P2.fx(0), P2.fy(e[1]) - P2.fy(0), { color: c.gold, width: 2.4, head: 8 }));
                if (revealed) { const s = [e1[0] + e2[0], e1[1] + e2[1]]; p.vec(P2.fx(0), P2.fy(0), P2.fx(s[0]) - P2.fx(0), P2.fy(s[1]) - P2.fy(0), { color: c.accent, width: 2.6, head: 9 }); p.labelPx('和的长度 ' + LA.fmt(Math.hypot(s[0], s[1]), 2), p.X(P2.fx(0.2)), p.Y(P2.fy(-1.5)), { size: 12, color: c.accent, align: 'center', bg: true }); }
                p.labelPx('第一象限', p.X(P1.fx(0)), p.Y(P1.r[3]) - 4, { size: 12, color: c.ink2, align: 'center' });
                p.labelPx('长度为 1 的箭头', p.X(P2.fx(0)), p.Y(P2.r[3]) - 4, { size: 12, color: c.ink2, align: 'center' });
              } else if (qi === 3) {
                const G = pane([0.06, 0.96, 0.1, 0.92], { xmin: 0, xmax: 10, ymin: -2, ymax: 2 });
                const NZ = t => 0.8 * Math.sin(TAU * 0.31 * t) + 0.5 * Math.sin(TAU * 0.73 * t + 1) + 0.35 * Math.sin(TAU * 1.27 * t + 2);
                const t0 = 2.4, s = 0.6 / NZ(t0), f = t => s * NZ(t);
                axesIn(p, G, { y: false });
                curve(p, G, f, { color: c.gold, width: 2.4 });
                if (revealed) { curve(p, G, t => -f(t), { color: c.green, width: 2.2 }); curve(p, G, () => 0, { color: c.violet, width: 3 }); }
                p.dot(G.fx(t0), G.fy(0.6), { color: c.gold, r: 5 });
                p.labelPx('这一刻：0.6', p.X(G.fx(t0)) + 10, p.Y(G.fy(0.6)) - 12, { size: 12, color: c.gold, bg: true });
                if (revealed) p.dot(G.fx(t0), G.fy(-0.6), { color: c.green, r: 5 });
              } else {
                const R = Math.min(p.W * 0.28, p.H * 0.36), cx = p.W * 0.42, cy = p.H * 0.58, a = 0.6, b = 0.8;
                p.px(g => { g.globalAlpha = p.ga; g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - R * 1.2, cy + 0.5); g.lineTo(cx + R * 1.25, cy + 0.5); g.moveTo(cx + 0.5, cy + R * 0.5); g.lineTo(cx + 0.5, cy - R * 1.25); g.stroke(); g.strokeStyle = Theme.a('ink', 0.4); g.setLineDash([3, 4]); g.beginPath(); g.arc(cx, cy, R, Math.PI, TAU); g.stroke(); g.setLineDash([]); });
                const W2 = (px, py) => [p.ix(px), p.iy(py)], O = W2(cx, cy), T = W2(cx + a * R, cy - b * R);
                p.arrow(O[0], O[1], T[0], T[1], { color: c.gold, width: 3, head: 11 });
                p.seg(T[0], T[1], O[0], T[1], { color: c.violet, width: 1.4, dash: [4, 4] });
                p.seg(T[0], T[1], T[0], O[1], { color: c.green, width: 1.4, dash: [4, 4] });
                p.texPx('q5', '0.6\\,|0\\rangle+0.8\\,|1\\rangle', cx + a * R + 14, cy - b * R - 12, { size: 15, color: 'gold', ax: 0 });
                if (revealed) p.labelPx('P(1) = 0.8² = 0.64', cx, cy + 26, { size: 13, color: c.violet, align: 'center', bg: true });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function sync() { info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function load(i) { qi = i; revealed = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题　' + U.esc(QS[i].title); nextBtn.style.display = 'none'; sync(); }
          function ask(i) {
            const q = QS[i], box = el('div');
            const lab = '**' + (i + 1) + '.**　' + q.q;
            if (q.kind === 'mc') W.quiz(box, { q: lab, options: q.options, answer: q.answer, cols: 2, onResult: ok => finish(i, ok) });
            else {
              L.p(box, lab);
              const ni = W.numInput(box, {
                label: q.label, answer: q.answer, tol: 1e-6,
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { ni.input.disabled = true; ni.querySelector('button').disabled = true; ni.querySelector('.ni-fb').innerHTML = '✗ 答案是 ' + LA.fmt(q.answer, 2); finish(i, false); }
                },
              });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            revealed = true; sync();
            const els = [W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: QS[i].sol })];
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          function go(i) { load(i); const box = ask(i); if (!ctx.more([box])) text.appendChild(box); }
          function result() {
            const stars = score >= 5 ? 3 : score >= 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '五题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '不管向量长成什么样，你都能把它们加起来、乘起来了。' : '记住一句话：能相加、能数乘、守八条规则，就是向量空间；判断时先看零向量在不在、运算会不会跑出去。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：幻方是向量',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到幻方。一个 $3\\times3$ 数阵就是九个数——**9 维空间里的一个向量**。所有 $3\\times3$ 数阵组成一个向量空间：逐格相加、逐格乘数，八条规则一条不少。',
              '序章看到，幻方加幻方还是幻方，乘一个数还是幻方，全 0 的数阵也是幻方。所以幻方不是零零散散的一堆，它们自己就组成一个向量空间——住在 9 维空间里面的一个"小空间"。',
              '右栏的第二张小图：$k\\cdot\\text{洛书}+m\\cdot J$（$J$ 是每格都是 1 的数阵）。不管 $k$、$m$ 取多少，八条线总是一样长。',
            ],
            notes: [
              '**向量空间**：能相加、能数乘（结果还在里面），并且遵守八条规则（交换、结合、零向量、负向量、乘 1 不变、数乘结合、两条分配律）。皮亚诺 1888 年第一次写下这些公理；思想来自格拉斯曼 1844 年的《线性扩张论》。',
              '**动物园**：$\\mathbb R^n$；次数不超过 $n$ 的多项式（系数是坐标）；所有 $3\\times3$ 数阵；所有函数（逐点相加）；所有数列（逐项相加）。',
              '**零向量与负向量**：$0\\cdot\\vec v=\\vec 0$，$(-1)\\vec v=-\\vec v$，只用八条规则就能推出。降噪耳机放出的是噪声的负向量。',
              '**不是向量空间的**：正数、整数、不过原点的直线、和为 1 的分布、恰好二次的多项式——零向量不在里面，或者一加一乘就跑出去。',
              '应用：水波与光的叠加（托马斯·杨，1801–1803）；量子比特的叠加态 $\\alpha|0\\rangle+\\beta|1\\rangle$；CIE 1931 配色函数里的负系数；无穷维的函数空间与希尔伯特的平方和有限的数列。',
            ],
            next: '第二章：空间里的小空间。直线、平面、幻方……什么样的一块本身也是向量空间？只要两条检验：含零向量，对加法与数乘封闭。',
            extra(text, fig) {
              let k = 1, m = 0;
              const J = new Array(9).fill(1);
              // 这张小图排在进度面板之后（进度面板是里程碑的主图）
              const F = W.figure(null, { title: '$k\\cdot\\text{洛书}+m\\cdot J$', legend: [['gold', '数'], ['green', '行'], ['accent', '列'], ['violet', '对角线']] });
              Promise.resolve().then(() => { fig.appendChild(F.el); Plot.refitAll(); });
              const p = new Plot(F.body, {
                xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 250,
                draw(p) {
                  const s = Math.min(p.W * 0.16, p.H * 0.21), f = addF(scF(k, LOSHU), scF(m, J));
                  square(p, f, { x: p.W / 2 - 1.62 * s, y: p.H / 2 - 1.7 * s, s, sums: true, size: Math.round(s * 0.34) });
                },
              });
              const sK = W.slider({ label: '$k$', min: -2, max: 2, step: 0.1, value: k, color: 'gold', onInput: v => { k = v; p.request(); } });
              const sM = W.slider({ label: '$m$', min: -10, max: 10, step: 0.5, value: m, onInput: v => { m = v; p.request(); } });
              F.controls.append(sK, sM);
            },
          });
        },
      },
    ],
  });
})();
