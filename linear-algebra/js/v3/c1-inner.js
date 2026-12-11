/* =========================================================
   《纵横》卷三 · 第一章 有多像（内积、长度与夹角）
   ---------------------------------------------------------
   幕表：
    1 work      · story              · 力做的功（斜着拉雪橇：功 = 力与位移的内积；吉布斯《向量分析初步》）
    2 dot       · lesson             · 一个数说清"有多像"（代数定义 ↔ 几何意义，余弦定理推出） → 卡 c1-dot
    3 cosine    · lesson             · 先化成单位长度（余弦相似度；上节平面，下节 8 维柱状图） → 卡 c1-cos
      film      · film               · 长镜头：有多像（js/v3/films/f1-inner.js，插在 cosine 之后）
    5 orth      · lesson             · 毫不相干（内积为 0 ⇔ 垂直；上节平面，下节三维的垂直平面） → 卡 c1-orth
    6 search    · world · 信息检索   · 哪篇文章最相关（萨尔顿 SMART 与向量空间模型；示意短文）
    7 word2vec  · world · 人工智能   · 词的向量（米科洛夫等 2013；示意小向量：余弦表 + "国王 − 男人 + 女人"）
    8 corr      · world · 统计学     · 相关系数是一个余弦（高尔顿 1888、皮尔逊 1896；示意散点可拖动）
    9 kinship   · world · 遗传学     · 两个人的基因有多像（LA.EUROPE 示意数据：中心化后的余弦随距离下降；遗传关系矩阵）
   10 cauchy    · proof              · 影子不会比箭头长（柯西—施瓦茨：二次函数的判别式） → 卡 c1-cs
   11 highdim   · puzzle             · 一千维里随手两个方向（先猜，再实时抽样：夹角挤在 90° 附近）
   12 quiz      · challenge（3 星）  · 内积小测（五题）
   13 milestone · reward             · 里程碑：有多像
   公式卡：c1-dot（dot：推导走完或答对小题）、c1-cos（cosine：拉长 b 或拖动柱子）、
           c1-orth（orth：第一次把 b 摆到与 a 垂直）、c1-cs（cauchy：证明走完，或把两支箭头摆成共线）
   色彩：方向 / 参照向量 a 蓝 · 数据向量 b 金 · 影子（投影）紫 · 垂直的部分（误差）朱
   示意数据：文章、词向量、散点为示意；基因数据是 LA.EUROPE()（示意，不是论文的真实数据）。
   规格见 zongheng/SPEC-v3.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TAU = Math.PI * 2, D2R = Math.PI / 180, R2D = 180 / Math.PI;

  Book.card({ id: 'c1-dot', chapter: 'inner', name: '内积', formula: '\\ck{\\vec a}\\cdot\\cx{\\vec b}=\\sum_i a_ib_i=|\\vec a|\\,|\\vec b|\\cos\\theta', desc: '对应位置相乘再相加，得到一个数。它等于两个长度乘夹角的余弦（由余弦定理推出）；$\\vec a\\cdot\\vec a=|\\vec a|^2$。' });
  Book.card({ id: 'c1-cos', chapter: 'inner', name: '余弦相似度', formula: '\\cos\\theta=\\dfrac{\\ck{\\vec a}\\cdot\\cx{\\vec b}}{|\\vec a|\\,|\\vec b|}', desc: '先把两个向量化成单位长度，再做内积：只比方向，不管长短。1 同向，0 垂直，−1 相反；在 600 维里也一样算。' });
  Book.card({ id: 'c1-orth', chapter: 'inner', name: '垂直', formula: '\\ck{\\vec a}\\perp\\cx{\\vec b}\\iff\\ck{\\vec a}\\cdot\\cx{\\vec b}=0', desc: '内积为 0，就是垂直（正交）："毫不相干"。在三维里，与 $\\vec a$ 垂直的向量铺满一个平面。' });
  Book.card({ id: 'c1-cs', chapter: 'inner', name: '柯西—施瓦茨不等式', formula: '|\\ck{\\vec a}\\cdot\\cx{\\vec b}|\\le|\\vec a|\\,|\\vec b|', desc: '影子不会比箭头长。证明只用到 $|\\vec b-t\\vec a|^2\\ge0$ 的判别式；它保证了余弦总在 −1 与 1 之间，高维里的"夹角"才有意义。' });

  if (!document.getElementById('css-z3-inner')) {
    document.head.appendChild(el('style', { id: 'css-z3-inner', text: [
      '.z3i-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14.5px; color: var(--ink); overflow-x: auto; overflow-y: hidden; min-height: 2.3em; }',
      '.z3i-eq .katex { font-size: 1.02em; }',
      '.z3i-chips { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }',
      '.z3i-chips .btn.small { min-height: 28px; padding: 4px 11px; }',
      '.z3i-chips .lbl { font: 500 12px/1.4 var(--sans); color: var(--muted); letter-spacing: .06em; margin-right: 2px; }',
      '.z3i-q { margin: .4em 0; }',
      '.z3i-q .num-input { margin-top: .5em; }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const more = (ctx, parent, paras, extra) => {
    const tmp = el('div');
    U.paras(tmp, paras || []);
    const els = Array.from(tmp.children).concat(extra || []);
    if (!ctx.more(els)) els.forEach(e => parent.appendChild(e));
  };
  const toggleEl = (label, on, onChange) => {
    const cb = el('input', { type: 'checkbox' });
    cb.checked = !!on;
    cb.addEventListener('change', () => onChange(cb.checked));
    return el('label', { class: 'toggle' }, cb, el('span', { class: 'tg' }), el('span', { class: 'small', text: label }));
  };
  const fx = (v, d = 2) => U.fmt(v, d, { fixed: true });
  const tn = (v, d = 2) => fx(v, d).replace('−', '-');
  const deg = r => fx(r * R2D, 1) + '°';
  const angleOf = (a, b) => { const na = LA.norm(a), nb = LA.norm(b); return na && nb ? Math.acos(U.clamp(LA.dot(a, b) / (na * nb), -1, 1)) : NaN; };
  /** 拖动时的吸附：靠近整数（或半格）时吸过去，否则按 step 取整 */
  const snap = (v, step = 0.1, mag = 0.12) => {
    const r = Math.round(v); if (Math.abs(v - r) < mag) return r;
    const h = Math.round(v * 2) / 2; if (Math.abs(v - h) < mag * 0.6) return h;
    return Math.round(v / step) * step;
  };
  const plane = o => Object.assign({ grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false, equal: true }, o);
  /** 箭头尖外侧的 KaTeX 标签 */
  function tipLabel(p, key, tex, v, o = {}) {
    const from = o.from || [0, 0];
    const px = p.X(from[0] + v[0]), py = p.Y(from[1] + v[1]), dx = px - p.X(from[0]), dy = py - p.Y(from[1]), L = Math.hypot(dx, dy), off = o.off || 16;
    const ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 17, color: o.color, alpha: o.alpha });
  }
  /** 从 a 的方向转到 b 的方向（走较近的一边）的圆弧 */
  function arcBetween(p, a, b, r, o = {}) {
    const t0 = Math.atan2(a[1], a[0]);
    let d = Math.atan2(b[1], b[0]) - t0; d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI;
    if (Math.abs(d) < 1e-3) return t0;
    p.arc(0, 0, r, d >= 0 ? t0 : t0 + d, d >= 0 ? t0 + d : t0, Object.assign({ color: Theme.c.ink2, width: 1.3, glow: false }, o));
    return t0 + d / 2;
  }
  /** 垂足处的直角记号：沿 u、w 两个单位方向，边长 s（世界单位） */
  function rightMark(p, at, u, w, s, o = {}) {
    p.path([[at[0] + u[0] * s, at[1] + u[1] * s], [at[0] + u[0] * s + w[0] * s, at[1] + u[1] * s + w[1] * s], [at[0] + w[0] * s, at[1] + w[1] * s]],
      Object.assign({ color: Theme.c.ink2, width: 1.2, glow: false }, o));
  }
  /** b 在 a 所在直线上的影子 */
  const shadow = (b, a) => { const aa = LA.dot(a, a); if (!aa) return { t: 0, p: [0, 0], e: b.slice() }; return LA.projLine(b, a); };
  const hex3 = h => { const m = /^#([0-9a-f]{6})$/i.exec(h || ''); if (!m) return [200, 200, 200]; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix3 = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgb = c => 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';

  /* ---------- 示意数据 LA.EUROPE() 上的计算（第一次用到时才算，之后复用） ---------- */
  let GEN = null;
  function gen() {
    if (GEN) return GEN;
    const E = LA.EUROPE(), n = E.n, m = E.m;
    const mu = new Float64Array(m);
    E.G.forEach(r => { for (let l = 0; l < m; l++) mu[l] += r[l] / n; });
    const Zc = E.G.map(r => Float64Array.from(r, (v, l) => v - mu[l]));
    const Gr = E.G.map(r => Float64Array.from(r));
    const nrm = A => A.map(v => { let s = 0; for (let l = 0; l < m; l++) s += v[l] * v[l]; return Math.sqrt(s); });
    const nc = nrm(Zc), nr = nrm(Gr);
    const dot = (u, v) => { let s = 0; for (let l = 0; l < m; l++) s += u[l] * v[l]; return s; };
    const codes = [], names = {}, sum = {};
    E.people.forEach(q => { if (!sum[q.code]) { sum[q.code] = [0, 0, 0]; codes.push(q.code); names[q.code] = q.cn; } sum[q.code][0] += q.p[0]; sum[q.code][1] += q.p[1]; sum[q.code][2]++; });
    const cen = {}; codes.forEach(c => { const s = sum[c]; cen[c] = [s[0] / s[2], s[1] / s[2]]; });
    let GRM = null;
    GEN = {
      E, n, m, Zc, Gr, nc, nr, dot, codes, names, cen,
      cosC: (i, j) => dot(Zc[i], Zc[j]) / (nc[i] * nc[j]),
      cosR: (i, j) => dot(Gr[i], Gr[j]) / (nr[i] * nr[j]),
      dist: (i, j) => Math.hypot(E.people[i].p[0] - E.people[j].p[0], E.people[i].p[1] - E.people[j].p[1]),
      /** 遗传关系矩阵（示意）：中心化向量两两的内积 ÷ 位点数 */
      grm() {
        if (GRM) return GRM;
        GRM = Array.from({ length: n }, () => new Float64Array(n));
        for (let i = 0; i < n; i++) for (let j = i; j < n; j++) { const v = dot(Zc[i], Zc[j]) / m; GRM[i][j] = v; GRM[j][i] = v; }
        return GRM;
      },
    };
    return GEN;
  }
  /** 国家配色：与序章一致（序章没加载时退回一组按方位角取的颜色） */
  function countryColor(code) {
    const Z = window.Z3DNA;
    if (Z && Z.info) return Z.info().color[code];
    return '#d9d4c7';
  }

  Book.chapter({
    id: "inner",
    title: "有多像",
    subtitle: "内积、长度与夹角",
    blurb: "两列数有多像？乘一乘、加一加就说清：内积。",
    question: "两个人的基因、两篇文章的用词、两只股票的涨跌——**怎样用一个数说清\"两个向量有多像\"？**",
    outro: "内积说出长度和夹角；夹角是直角时，两个向量\"毫不相干\"。",
    scenes: [
      /* ================= 1 叙事：力做的功 ================= */
      {
        id: 'work', kind: 'story', title: '力做的功',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '推车、拉雪橇、提水桶上楼——物理学把"力 × 沿着力的方向移动的距离"叫作**功**，单位是焦耳（牛顿 · 米）。',
            '要是力和运动的方向不一致呢？斜着拉雪橇，只有**沿着地面**的那一部分力在帮它前进；向上的那一部分只是让雪橇轻了一点，并不让它往前走。',
            '把拉力 $\\cx{\\vec F}$ 拆成两段：沿位移 $\\ck{\\vec d}$ 的{b|一段}，长 $|\\vec F|\\cos\\theta$；和位移垂直的{t|一段}，不做功。所以 $$W=|\\cx{\\vec F}|\\,|\\ck{\\vec d}|\\cos\\theta.$$',
            '$\\theta=90^\\circ$ 时功为 0：提着水桶在平地上匀速走，手臂再酸，物理上对水桶做的功是 0。',
            '换成坐标算，$\\vec F=(F_1,F_2)$、$\\vec d=(d_1,d_2)$，功恰好是 $F_1d_1+F_2d_2$——**对应相乘再相加**。拖动右图，看两种算法是不是总相等。',
            '19 世纪 80 年代初，美国耶鲁大学的物理学家吉布斯（J. W. Gibbs）给学生印了一本讲义《向量分析初步》（1881、1884 年分两部分私下印行），用一个圆点写这种乘法 $\\vec a\\cdot\\vec b$，用叉号写另一种 $\\vec a\\times\\vec b$。同一时期，英国的亥维赛（O. Heaviside）也独立整理出了类似的向量算法。今天的写法就是从那时来的。',
            '这一章要说明：同一个"对应相乘再相加"，还能回答一个更一般的问题——**两个向量有多像**。',
          ]);

          let F = [3.2, 2.4], dL = 6;
          const UNIT = 20;   // 图里 1 格 = 20 牛顿
          const FIG = W.figure(fig, { title: '斜着拉雪橇', legend: [['gold', '拉力 $\\vec F$'], ['blue', '位移 $\\vec d$'], ['violet', '沿位移的分力'], ['accent', '垂直的分力']] });
          const p = new Plot(FIG.body, plane({
            xmin: -1.7, xmax: 8.7, ymin: -1.5, ymax: 5.3, height: 300,
            draw(p) {
              const c = C(), sh = [F[0], 0];
              // 地面与雪橇
              p.rect(-1.7, -1.5, 10.4, 1.5, { fill: Theme.a('ink', 0.05), stroke: false });
              p.seg(-1.7, 0, 8.7, 0, { color: c.ink2, width: 1.4, glow: false });
              p.rect(-1.15, 0.04, 1.1, 0.55, { fill: Theme.a('ink2', 0.28), color: c.ink2, width: 1.2, glow: false });
              p.rect(dL - 1.15, 0.04, 1.1, 0.55, { color: c.muted, width: 1, dash: [4, 4], glow: false });
              // 位移
              p.vec(-0.6, -0.55, dL, 0, { color: c.blue, width: 3 });
              p.tex('ld', '\\ck{\\vec d}', -0.6 + dL / 2, -0.55, { dy: 16, size: 16 });
              // 拉力及其两段
              p.seg(F[0], F[1], sh[0], sh[1], { color: c.accent, width: 2, dash: [5, 4] });
              p.vec(0, 0, sh[0], 0.001, { color: c.violet, width: 4, head: 11 });
              p.vec(0, 0, F[0], F[1], { color: c.gold, width: 3.2, head: 12 });
              const th = Math.atan2(F[1], F[0]);
              if (Math.hypot(F[0], F[1]) > 0.6) {
                p.arc(0, 0, 0.9, Math.min(0, th), Math.max(0, th), { color: c.ink2, width: 1.2, glow: false });
                p.tex('lth', '\\theta', 1.2 * Math.cos(th / 2), 1.2 * Math.sin(th / 2), { size: 15, color: 'ink2' });
              }
              if (Math.abs(F[1]) > 0.3 && Math.abs(F[0]) > 0.2) rightMark(p, sh, [-Math.sign(F[0]), 0], [0, Math.sign(F[1])], 0.25);
              tipLabel(p, 'lF', '\\cx{\\vec F}', F, { off: 18 });
            },
          }));
          p.handle({ get: () => F, set: (x, y) => { F = [U.clamp(snap(x), -1.4, 7.4), U.clamp(snap(y), 0, 5)]; if (Math.hypot(F[0], F[1]) < 0.4) F = [0.4, 0]; upd(); }, color: 'gold' });
          p.handle({ get: () => [-0.6 + dL, -0.55], set: x => { dL = U.clamp(Math.round((x + 0.6) * 2) / 2, 1, 8.5); upd(); }, color: 'blue', r: 6.5 });
          const eq = el('div', { class: 'z3i-eq' }); FIG.body.appendChild(eq);
          FIG.setCaption('拖动金点改变拉力（1 格 = 20 牛顿），拖动蓝点改变走过的距离（1 格 = 1 米）。');
          const ro = W.readouts(fig);
          const rF = W.readout('拉力 $|\\vec F|$', { parent: ro, color: 'gold' });
          const rT = W.readout('夹角 $\\theta$', { parent: ro });
          const rP = W.readout('沿位移的分力', { parent: ro, color: 'violet' });
          const rW = W.readout('功 $W$', { parent: ro, color: 'violet', big: true });
          function upd() {
            const Fn = Math.hypot(F[0], F[1]) * UNIT, th = Math.atan2(F[1], F[0]);
            rF.set(U.fmt(Fn, 1, { fixed: true }) + ' 牛');
            rT.set(deg(th));
            rP.set(U.fmt(F[0] * UNIT, 1, { fixed: true }) + ' 牛');
            rW.set(U.fmt(F[0] * UNIT * dL, 0, { fixed: true }) + ' 焦');
            eq.innerHTML = U.tex('|\\cx{\\vec F}|\\,|\\ck{\\vec d}|\\cos\\theta=' + tn(Fn, 1) + '\\times' + tn(dL, 1) + '\\times\\cos' + tn(th * R2D, 1) + '^\\circ'
              + '\\;=\\;\\cx{' + tn(F[0] * UNIT, 0) + '}\\times\\ck{' + tn(dL, 1) + '}+\\cx{' + tn(F[1] * UNIT, 0) + '}\\times\\ck{0}=' + tn(F[0] * UNIT * dL, 0), false);
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：一个数说清"有多像" ================= */
      {
        id: 'dot', kind: 'lesson', title: '一个数说清"有多像"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            title: '为什么需要它',
            text: '两个人的基因、两篇文章的用词，各是一长列数。要比较"有多像"，一个一个位置去比，既累又说不清。能不能**用一个数**概括？在平面上，"像不像"最直观的标准是**方向**：两支箭头指得越接近越像。我们需要一个只用坐标就能读出夹角的算法。',
          });
          U.paras(text, [
            '把两个向量写成坐标，**内积**（也叫点乘、点积）就是对应位置相乘再相加：$$\\ck{\\vec a}\\cdot\\cx{\\vec b}=a_1b_1+a_2b_2+\\cdots+a_nb_n.$$',
            '结果是一个数，不是向量。一个向量和自己做内积，得到长度的平方：$\\vec a\\cdot\\vec a=a_1^2+\\cdots+a_n^2=|\\vec a|^2$（勾股定理）。',
            '这个数和夹角有什么关系？用高中的余弦定理就能看出来：',
          ]);
          W.steps(text, [
            '以 $\\ck{\\vec a}$、$\\cx{\\vec b}$ 为两边画一个三角形，第三边是 $\\vec a-\\vec b$。余弦定理：$$|\\vec a-\\vec b|^2=|\\vec a|^2+|\\vec b|^2-2|\\vec a|\\,|\\vec b|\\cos\\theta.$$',
            '用坐标展开左边：$|\\vec a-\\vec b|^2=(a_1-b_1)^2+(a_2-b_2)^2=a_1^2+a_2^2+b_1^2+b_2^2-2(a_1b_1+a_2b_2)$。',
            '两边对照，$|\\vec a|^2$、$|\\vec b|^2$ 抵消，剩下 $$a_1b_1+a_2b_2=|\\vec a|\\,|\\vec b|\\cos\\theta.$$',
            '三维、$n$ 维也一样：长度的平方总是各分量的平方和，展开时 $a_k^2$、$b_k^2$ 全部抵消，只剩 $-2\\sum a_kb_k$。',
          ], { onDone: () => ctx.award('c1-dot') });
          W.keybox(text, {
            title: '内积的两张脸',
            tex: '\\ck{\\vec a}\\cdot\\cx{\\vec b}=\\sum_i a_ib_i=|\\ck{\\vec a}|\\,|\\cx{\\vec b}|\\cos\\theta',
            note: '左边只用坐标，右边只用长度和夹角。正：夹角小于 $90^\\circ$（大致同向）；0：垂直；负：大于 $90^\\circ$（大致相反）。',
          });
          const q = el('div', { class: 'z3i-q' });
          W.numInput(q, {
            label: '试一试：$(3,\\,4)\\cdot(2,\\,-1)=$', answer: 2, tol: 1e-6,
            okText: '✓ ' + U.md('$3\\times2+4\\times(-1)=2$：是正数，夹角小于 $90^\\circ$。'),
            noText: () => '✗ ' + U.md('对应相乘再相加：$3\\times2$，再加 $4\\times(-1)$。'),
            onResult: ok => { if (ok) ctx.award('c1-dot'); },
          });
          text.appendChild(q);

          let a = [3, 1], b = [1, 2.5], tri = false;
          const F = W.figure(fig, { title: '拖动两支箭头', legend: [['blue', '$\\vec a$'], ['gold', '$\\vec b$'], ['ink', '$\\vec a-\\vec b$']] });
          const p = new Plot(F.body, plane({
            xmin: -4.2, xmax: 4.8, ymin: -3.2, ymax: 3.8, height: 320,
            draw(p) {
              const c = C();
              if (tri) {
                p.poly([[0, 0], a, b], { fill: Theme.a('ink', 0.07), stroke: false });
                p.seg(a[0], a[1], b[0], b[1], { color: c.ink, width: 2, dash: [6, 4], alpha: 0.8 });
                p.tex('lab', '|\\vec a-\\vec b|', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { dx: 14, dy: -12, size: 14, color: 'ink', bg: true });
              }
              const mid = arcBetween(p, a, b, 0.8);
              if (isFinite(mid)) p.tex('lth', '\\theta', 1.12 * Math.cos(mid), 1.12 * Math.sin(mid), { size: 15, color: 'ink2' });
              p.vec(0, 0, a[0], a[1], { color: c.blue, width: 3.2 });
              p.vec(0, 0, b[0], b[1], { color: c.gold, width: 3.2 });
              tipLabel(p, 'la', '\\ck{\\vec a}', a);
              tipLabel(p, 'lb', '\\cx{\\vec b}', b);
            },
          }));
          const clampV = (x, y) => [U.clamp(snap(x), -3.8, 4.4), U.clamp(snap(y), -2.8, 3.4)];
          p.handle({ get: () => a, set: (x, y) => { a = clampV(x, y); upd(); }, color: 'blue' });
          p.handle({ get: () => b, set: (x, y) => { b = clampV(x, y); upd(); }, color: 'gold' });
          const eq = el('div', { class: 'z3i-eq' }); F.body.appendChild(eq);
          F.controls.append(toggleEl('画出余弦定理的三角形', tri, v => { tri = v; p.request(); }));
          F.setCaption('上面一行按坐标算，下面一行按长度和夹角算：两边的数始终一样。');
          const ro = W.readouts(fig);
          const rD = W.readout('$\\vec a\\cdot\\vec b$（按坐标）', { parent: ro, color: 'violet' });
          const rG = W.readout('$|\\vec a||\\vec b|\\cos\\theta$', { parent: ro, color: 'violet' });
          const rT = W.readout('夹角 $\\theta$', { parent: ro });
          function upd() {
            const d = LA.dot(a, b), na = LA.norm(a), nb = LA.norm(b), th = angleOf(a, b);
            rD.set(fx(d, 2)); rG.set(isFinite(th) ? fx(na * nb * Math.cos(th), 2) : '—'); rT.set(isFinite(th) ? deg(th) : '—');
            eq.innerHTML = U.tex('\\ck{' + tn(a[0], 1) + '}\\times\\cx{' + tn(b[0], 1) + '}+\\ck{' + tn(a[1], 1) + '}\\times\\cx{' + tn(b[1], 1) + '}=' + tn(d, 2)
              + '\\qquad ' + tn(na, 2) + '\\times' + tn(nb, 2) + '\\times\\cos' + (isFinite(th) ? tn(th * R2D, 1) : '0') + '^\\circ=' + tn(isFinite(th) ? na * nb * Math.cos(th) : 0, 2), false);
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：先化成单位长度 ================= */
      {
        id: 'cosine', kind: 'lesson', title: '先化成单位长度',
        render(body, ctx) {
          /* ---- 上节：平面 ---- */
          const A = L.split(body);
          W.why(A.text, {
            title: '为什么需要它',
            text: '内积里掺进了长度：把 $\\vec b$ 拉长一倍，$\\vec a\\cdot\\vec b$ 也翻一倍，可方向一点没变。比较"像不像"时，长度常常是干扰——一篇长文章里每个词出现的次数都多，并不说明它更切题。能不能**只比方向**？',
          });
          U.paras(A.text, [
            '办法：先把每个向量除以自己的长度，化成**单位向量** $\\hat a=\\vec a/|\\vec a|$（长度为 1，方向不变），再做内积。',
          ]);
          W.keybox(A.text, {
            title: '余弦相似度',
            tex: '\\cos\\theta=\\hat a\\cdot\\hat b=\\dfrac{\\ck{\\vec a}\\cdot\\cx{\\vec b}}{|\\ck{\\vec a}|\\,|\\cx{\\vec b}|}',
            note: '1：同向；0：垂直；−1：相反。和两个向量各自有多长无关。',
          });
          U.paras(A.text, [
            '右图：单位圆上的两支细箭头是 $\\hat a$、$\\hat b$。拖动箭头，或者用滑块把 $\\vec b$ 拉长、缩短——$\\vec a\\cdot\\vec b$ 跟着变，余弦一动不动。',
          ]);
          let a = [2.2, 0.6], b0 = [0.9, 1.5], k = 1, got = false;
          const b = () => [b0[0] * k, b0[1] * k];
          const touch = () => { if (!got) { got = true; ctx.award('c1-cos'); } };
          const FA = W.figure(A.fig, { title: '长短不同，方向相同', legend: [['blue', '$\\vec a$'], ['gold', '$\\vec b$'], ['ink', '单位向量 $\\hat a,\\hat b$']] });
          const pa = new Plot(FA.body, plane({
            xmin: -3.6, xmax: 4.2, ymin: -2.6, ymax: 4.0, height: 300,
            draw(p) {
              const c = C(), B = b(), ua = LA.scale(a, 1 / (LA.norm(a) || 1)), ub = LA.scale(B, 1 / (LA.norm(B) || 1));
              p.circle(0, 0, 1, { color: c.ink2, width: 1.2, alpha: 0.55, dash: [4, 4], glow: false });
              const mid = arcBetween(p, a, B, 0.55);
              if (isFinite(mid)) p.tex('lth', '\\theta', 0.32 * Math.cos(mid) + 0.0, 0.32 * Math.sin(mid), { size: 13, color: 'ink2' });
              p.vec(0, 0, a[0], a[1], { color: c.blue, width: 3, alpha: 0.9 });
              p.vec(0, 0, B[0], B[1], { color: c.gold, width: 3, alpha: 0.9 });
              p.vec(0, 0, ua[0], ua[1], { color: c.ink, width: 2, head: 8 });
              p.vec(0, 0, ub[0], ub[1], { color: c.ink, width: 2, head: 8 });
              p.dot(ua[0], ua[1], { color: c.blue, r: 3.5 }); p.dot(ub[0], ub[1], { color: c.gold, r: 3.5 });
              tipLabel(p, 'la', '\\ck{\\vec a}', a); tipLabel(p, 'lb', '\\cx{\\vec b}', B);
              tipLabel(p, 'lua', '\\hat a', ua, { size: 14, off: 12, color: 'ink' }); tipLabel(p, 'lub', '\\hat b', ub, { size: 14, off: 12, color: 'ink' });
            },
          }));
          const clampV = (x, y) => [U.clamp(snap(x), -3.3, 3.9), U.clamp(snap(y), -2.3, 3.7)];
          pa.handle({ get: () => a, set: (x, y) => { a = clampV(x, y); if (LA.norm(a) < 0.3) a = [0.3, 0]; touch(); updA(); }, color: 'blue' });
          pa.handle({ get: () => b(), set: (x, y) => { const q = clampV(x, y); if (LA.norm(q) < 0.3) return; b0 = [q[0] / k, q[1] / k]; touch(); updA(); }, color: 'gold' });
          const sk = W.slider({ label: '把 $\\vec b$ 拉长 $k$ 倍', min: 0.3, max: 2.4, step: 0.01, value: k, color: 'gold', fmt: v => '× ' + fx(v, 2), onInput: v => { k = v; touch(); updA(); } });
          FA.controls.append(sk);
          FA.setCaption('虚线是单位圆。不管 $\\vec a$、$\\vec b$ 多长，$\\hat a$、$\\hat b$ 都落在它上面。');
          const roA = W.readouts(A.fig);
          const rD = W.readout('$\\vec a\\cdot\\vec b$', { parent: roA, color: 'violet' });
          const rL = W.readout('$|\\vec a|\\,|\\vec b|$', { parent: roA });
          const rC = W.readout('$\\cos\\theta$', { parent: roA, color: 'blue', big: true });
          function updA() {
            const B = b(), d = LA.dot(a, B), L2 = LA.norm(a) * LA.norm(B);
            rD.set(fx(d, 2)); rL.set(fx(L2, 2)); rC.set(fx(d / L2, 3));
            pa.request();
          }
          updA();

          /* ---- 下节：八维也一样 ---- */
          const S = L.split(body);
          L.h(S.text, '八维也一样');
          U.paras(S.text, [
            '公式里只有加法、乘法和开方，**不需要画图**。8 维、600 维、20 万维，算法完全一样：$$\\cos\\theta=\\frac{a_1b_1+\\cdots+a_nb_n}{\\sqrt{a_1^2+\\cdots+a_n^2}\\,\\sqrt{b_1^2+\\cdots+b_n^2}}.$$',
            '右图是两个 8 维向量，每对柱子是一个坐标。拖动柱顶的点，看余弦怎样变。',
          ]);
          W.callout(S.text, { kind: 'think', title: '试一试', text: '让 $\\vec b$ 的每根柱子都是 $\\vec a$ 的 2 倍，余弦是多少？每根都变号呢？能不能让余弦恰好是 0？' });
          U.paras(S.text, [
            '在高维里，夹角没法用量角器量。我们反过来**用余弦来定义夹角**：$\\theta=\\arccos\\dfrac{\\vec a\\cdot\\vec b}{|\\vec a||\\vec b|}$。这个定义靠得住吗——比值会不会超过 1？第十幕会证明：不会。',
          ]);
          const N8 = 8;
          let va = [2, 1, -1, 0.5, 1.5, -2, 1, 0], vb = [1.5, 0.5, -1.5, 1, 0.5, -1, 2, -0.5];
          const FB = W.figure(S.fig, { title: '两个 8 维向量', legend: [['blue', '$\\vec a$ 的坐标'], ['gold', '$\\vec b$ 的坐标']] });
          const pb = new Plot(FB.body, {
            xmin: -0.2, xmax: N8 + 0.2, ymin: -3.4, ymax: 3.4, height: 280, grid: false, axes: false,
            draw(p) {
              const c = C();
              for (let y = -3; y <= 3; y++) p.seg(-0.1, y, N8 + 0.1, y, { color: c.grid, width: 1, alpha: y ? 0.8 : 0, glow: false });
              p.seg(-0.1, 0, N8 + 0.1, 0, { color: c.ink2, width: 1.2, glow: false });
              for (let i = 0; i < N8; i++) {
                p.rect(i + 0.18, 0, 0.3, va[i], { fill: Theme.a('blue', 0.55), color: c.blue, width: 1, glow: false });
                p.rect(i + 0.52, 0, 0.3, vb[i], { fill: Theme.a('gold', 0.55), color: c.gold, width: 1, glow: false });
                p.label(String(i + 1), i + 0.5, -3.2, { size: 11, color: c.muted, align: 'center', num: true });
              }
              p.label('第几个坐标', N8, -3.2, { size: 10.5, color: c.muted, align: 'right', dy: -14 });
            },
          });
          for (let i = 0; i < N8; i++) {
            pb.handle({ get: () => [i + 0.33, va[i]], set: (x, y) => { va[i] = U.clamp(Math.round(y * 10) / 10, -3, 3); touch(); updB(); }, color: 'blue', r: 5.5 });
            pb.handle({ get: () => [i + 0.67, vb[i]], set: (x, y) => { vb[i] = U.clamp(Math.round(y * 10) / 10, -3, 3); touch(); updB(); }, color: 'gold', r: 5.5 });
          }
          const preset = (lab, f) => W.btn(lab, () => { vb = va.map(f); touch(); updB(); }, { small: true, kind: 'quiet' });
          FB.controls.append(el('div', { class: 'btn-row' },
            preset('$\\vec b=2\\vec a$', v => U.clamp(2 * v, -3, 3)), preset('$\\vec b=-\\vec a$', v => -v),
            W.btn('随机', () => { vb = va.map(() => Math.round((Math.random() * 6 - 3) * 2) / 2); touch(); updB(); }, { small: true, kind: 'quiet', icon: 'refresh' })));
          const eqB = el('div', { class: 'z3i-eq' }); FB.body.appendChild(eqB);
          FB.setCaption('拖动柱顶的圆点（每次 0.1 格）。"$\\vec b=2\\vec a$"会把超过 3 的柱子截在 3。');
          const roB = W.readouts(S.fig);
          const rBD = W.readout('$\\vec a\\cdot\\vec b$', { parent: roB, color: 'violet' });
          const rBC = W.readout('$\\cos\\theta$', { parent: roB, color: 'blue' });
          const rBT = W.readout('夹角 $\\theta$', { parent: roB });
          function updB() {
            const d = LA.dot(va, vb), na = LA.norm(va), nb = LA.norm(vb);
            rBD.set(fx(d, 2));
            if (na > 1e-9 && nb > 1e-9) { const cc = U.clamp(d / (na * nb), -1, 1); rBC.set(fx(cc, 3)); rBT.set(deg(Math.acos(cc))); }
            else { rBC.set('—'); rBT.set('—（有零向量）'); }
            eqB.innerHTML = U.tex('\\cos\\theta=\\dfrac{' + tn(d, 2) + '}{' + tn(na, 2) + '\\times' + tn(nb, 2) + '}', false);
            pb.request();
          }
          updB();
        },
      },

      /* ================= 5 讲解：毫不相干 ================= */
      {
        id: 'orth', kind: 'lesson', title: '毫不相干',
        render(body, ctx) {
          /* ---- 上节：平面 ---- */
          const A = L.split(body);
          W.why(A.text, {
            title: '为什么需要它',
            text: '两个量"毫不相干"，在几何里是什么样子？想想东和北：往正北走多远，东西方向上的位置一点也不变。两个方向互不牵扯，就是**垂直**。有了内积，不用量角器也能判断。',
          });
          U.paras(A.text, ['$\\cos90^\\circ=0$，所以：']);
          W.keybox(A.text, {
            title: '垂直（正交）',
            tex: '\\ck{\\vec a}\\perp\\cx{\\vec b}\\iff\\ck{\\vec a}\\cdot\\cx{\\vec b}=0',
            note: '"正交"是"垂直"在高维里的说法。约定零向量和谁都正交。',
          });
          U.paras(A.text, [
            '检验只要乘一乘、加一加：$(1,2)\\cdot(-2,1)=-2+2=0$，垂直。平面上还有个小窍门：$(x,y)$ 转 $90^\\circ$ 是 $(-y,x)$，两者的内积 $-xy+yx$ 总是 0。',
            '右图：拖动金色的 $\\vec b$，让它和 $\\vec a$ 垂直。灰色虚线上的每一个向量都和 $\\vec a$ 垂直。',
          ]);
          let a = [2.5, 1], b = [1.2, 2.6], got = false;
          const FA = W.figure(A.fig, { title: '找一个和 $\\vec a$ 垂直的方向', legend: [['blue', '$\\vec a$'], ['gold', '$\\vec b$'], ['ink', '与 $\\vec a$ 垂直的直线']] });
          const pa = new Plot(FA.body, plane({
            xmin: -4, xmax: 4.4, ymin: -3, ymax: 3.6, height: 300,
            draw(p) {
              const c = C(), na = LA.norm(a), u = [a[0] / na, a[1] / na], w = [-u[1], u[0]];
              p.seg(-9 * w[0], -9 * w[1], 9 * w[0], 9 * w[1], { color: c.ink2, width: 1.3, dash: [6, 5], alpha: 0.7 });
              const th = angleOf(a, b), perp = Math.abs(LA.dot(a, b)) < 1e-9;
              if (perp && LA.norm(b) > 0.2) { const s = Math.sign(LA.dot(b, w)) || 1; rightMark(p, [0, 0], u, [w[0] * s, w[1] * s], 0.32, { color: c.ink, width: 1.6 }); }
              else { const mid = arcBetween(p, a, b, 0.7); if (isFinite(mid)) p.tex('lth', '\\theta', 1.0 * Math.cos(mid), 1.0 * Math.sin(mid), { size: 14, color: 'ink2' }); }
              p.vec(0, 0, a[0], a[1], { color: c.blue, width: 3.2 });
              p.vec(0, 0, b[0], b[1], { color: c.gold, width: 3.2 });
              tipLabel(p, 'la', '\\ck{\\vec a}', a); tipLabel(p, 'lb', '\\cx{\\vec b}', b);
              if (perp && th) p.labelPx('垂直：内积 = 0', p.W - 14, 20, { align: 'right', size: 12.5, color: c.ink, bg: true });
            },
          }));
          const clampV = (x, y) => [U.clamp(x, -3.7, 4.1), U.clamp(y, -2.7, 3.3)];
          pa.handle({ get: () => a, set: (x, y) => { const q = clampV(snap(x), snap(y)); if (LA.norm(q) > 0.4) a = q; updA(); }, color: 'blue' });
          pa.handle({
            get: () => b, color: 'gold',
            set: (x, y) => {
              let q = clampV(x, y);
              // 靠近垂直线时吸上去
              const na = LA.norm(a), u = [a[0] / na, a[1] / na], s = LA.dot(q, u);
              if (Math.abs(s) < 0.12 * Math.max(1, LA.norm(q) / 2)) q = [q[0] - s * u[0], q[1] - s * u[1]];
              else q = [snap(q[0]), snap(q[1])];
              b = q; updA();
            },
          });
          FA.setCaption('$\\vec b$ 靠近虚线时会被吸上去。拖动蓝点转动 $\\vec a$，虚线跟着转。');
          const roA = W.readouts(A.fig);
          const rD = W.readout('$\\vec a\\cdot\\vec b$', { parent: roA, color: 'violet' });
          const rT = W.readout('夹角 $\\theta$', { parent: roA });
          function updA() {
            const d = LA.dot(a, b), th = angleOf(a, b);
            rD.set(Math.abs(d) < 1e-9 ? '0 ✓' : fx(d, 2)); rT.set(isFinite(th) ? deg(th) : '—');
            pa.request();
            if (!got && Math.abs(d) < 1e-9 && LA.norm(b) > 0.3) {
              got = true; ctx.award('c1-orth');
              more(ctx, A.text, [
                '垂直了：内积恰好是 0。把 $\\vec b$ 沿虚线拉长、缩短，甚至拉到另一边，内积都还是 0——**虚线上的每个向量都和 $\\vec a$ 垂直**。',
              ]);
            }
          }
          updA();

          /* ---- 下节：三维里，一整个平面 ---- */
          const S = L.split(body);
          L.h(S.text, '三维里，一整个平面');
          U.paras(S.text, [
            '在三维里，和 $\\ck{\\vec a}$ 垂直的向量不止一个方向：它们铺满一个过原点的**平面**。在 $n$ 维里，它们组成一个 $n-1$ 维的"超平面"。',
            '右图：转动 $\\cx{\\vec b}$ 在平面里的方向，内积始终是 0；把它抬离平面，内积才不再是 0。拖动画面可以换个角度看。',
          ]);
          const q = el('div', { class: 'z3i-q' });
          W.numInput(q, {
            label: '让 $(2,\\,x,\\,1)$ 与 $(1,\\,3,\\,-5)$ 垂直：$x=$', answer: 1, tol: 1e-6,
            okText: '✓ ' + U.md('$2+3x-5=0$，$x=1$。'),
            noText: () => '✗ ' + U.md('内积 $2\\times1+x\\times3+1\\times(-5)$ 要等于 0。'),
          });
          S.text.appendChild(q);
          U.paras(S.text, [
            '"互相垂直"会一路陪着我们：第四章用一组两两垂直的方向当坐标轴，算坐标只要做内积；第五章会看到，数据转到互相垂直的主轴上以后，各个坐标"互不相关"。',
          ]);
          const av = [0.5, 0.35, 1.1], an = LA.norm(av), ah = av.map(v => v / an);
          const u1 = (() => { const t = LA.cross(ah, [0, 0, 1]); const L0 = LA.norm(t) || 1; return t.map(v => v / L0); })();
          const u2 = LA.cross(ah, u1);
          let phi = 0.6, psi = 0;
          const view = { yaw: -0.75, pitch: 0.38 };
          const bv = () => [0, 1, 2].map(k => 1.7 * (Math.cos(psi) * (Math.cos(phi) * u1[k] + Math.sin(phi) * u2[k]) + Math.sin(psi) * ah[k]));
          const FB = W.figure(S.fig, { title: '与 $\\vec a$ 垂直的平面', legend: [['blue', '$\\vec a$ 与垂直平面'], ['gold', '$\\vec b$']] });
          const pb = new Plot(FB.body, {
            height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 2.1 });
              LA.axes3(p, cam, { len: 1.9, alpha: 0.35 });
              const ring = []; for (let i = 0; i <= 48; i++) { const t = i / 48 * TAU; ring.push([0, 1, 2].map(k => 2 * (Math.cos(t) * u1[k] + Math.sin(t) * u2[k]))); }
              LA.poly3(p, cam, ring, { fill: c.blue, fillAlpha: 0.12, color: c.blue, width: 1, alpha: 0.5, glow: false });
              for (let s = -2; s <= 2; s++) {
                LA.line3(p, cam, [[0, 1, 2].map(k => s * 0.8 * u1[k] - Math.sqrt(Math.max(0, 4 - (s * 0.8) ** 2)) * u2[k]), [0, 1, 2].map(k => s * 0.8 * u1[k] + Math.sqrt(Math.max(0, 4 - (s * 0.8) ** 2)) * u2[k])], { color: c.blue, width: 0.8, alpha: 0.25, glow: false });
              }
              const B = bv(), Bp = [0, 1, 2].map(k => B[k] - LA.dot(B, ah) * ah[k]);
              if (Math.abs(psi) > 0.01) LA.line3(p, cam, [Bp, B], { color: c.accent, width: 1.4, dash: [4, 4], alpha: 0.8 });
              LA.arrow3(p, cam, [0, 0, 0], av.map(v => v * 1.6), { color: c.blue, width: 3 });
              LA.arrow3(p, cam, [0, 0, 0], B, { color: c.gold, width: 3 });
              const ta = cam.P(...av.map(v => v * 1.6)), tb = cam.P(...B);
              p.texPx('l3a', '\\ck{\\vec a}', ta[0] + 12, ta[1] - 10, { size: 16 });
              p.texPx('l3b', '\\cx{\\vec b}', tb[0] + 12, tb[1] - 10, { size: 16 });
            },
          });
          LA.orbit(pb, view);
          const sPhi = W.slider({ label: '在平面里转动 $\\vec b$', min: 0, max: 360, step: 1, value: phi * R2D, fmt: v => Math.round(v) + '°', onInput: v => { phi = v * D2R; updB(); } });
          const sPsi = W.slider({ label: '抬离平面', min: -60, max: 60, step: 1, value: 0, fmt: v => Math.round(v) + '°', onInput: v => { psi = v * D2R; updB(); } });
          FB.controls.append(sPhi, sPsi);
          FB.setCaption('$\\vec a=(0.5,\\,0.35,\\,1.1)$。朱色虚线是 $\\vec b$ 离开平面的那一段。拖动画面换角度。');
          const roB = W.readouts(S.fig);
          const rBD = W.readout('$\\vec a\\cdot\\vec b$', { parent: roB, color: 'violet' });
          const rBT = W.readout('夹角', { parent: roB });
          function updB() {
            const B = bv(), d = LA.dot(av, B);
            rBD.set(Math.abs(d) < 5e-4 ? '0' : fx(d, 3)); rBT.set(deg(angleOf(av, B)));
            pb.request();
          }
          updB();
        },
      },

      /* ================= 6 应用 · 信息检索：哪篇文章最相关 ================= */
      {
        id: 'search', kind: 'world', tag: '信息检索', title: '哪篇文章最相关',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '图书馆的目录、搜索引擎，每天都在回答同一个问题：哪几篇文章和我要找的最相关？',
            '20 世纪 60 年代起，萨尔顿（Gerard Salton）先在哈佛大学、后在康奈尔大学主持 SMART 检索系统。核心想法很简单：**把每篇文章变成一个向量**——词表里有多少个词，向量就有多少维，第 $k$ 个数是第 $k$ 个词在文章里出现的次数。查询也变成同样的向量。',
            '然后算查询和每篇文章的**余弦**，从大到小排。1975 年，萨尔顿与合作者把这套做法写成《自动标引的向量空间模型》，"向量空间模型"这个名字沿用至今。',
            '右边是 6 篇示意的短文、6 个词。点上面的词组成查询，再比较按**内积**排和按**余弦**排。',
          ]);
          const WORDS = ['基因', '欧洲', '地图', '矩阵', '足球', '天气'];
          const DOCS = [
            ['欧洲人的基因地图', [3, 2, 2, 0, 0, 0], '基因地图'],
            ['地图投影里的矩阵', [0, 0, 2, 2, 0, 0], '地图投影'],
            ['明天欧洲的天气', [0, 1, 0, 0, 0, 3], '欧洲天气'],
            ['基因测序中的矩阵运算', [2, 0, 0, 3, 0, 0], '基因测序'],
            ['欧洲杯全记录（长文）', [0, 9, 0, 0, 14, 1], '欧洲杯长文'],
            ['足球场上的天气学', [0, 0, 0, 0, 2, 2], '球场天气'],
          ];
          let qv = [1, 1, 1, 0, 0, 0], mode = 'dot', told = false;
          const score = d => {
            const v = DOCS[d][1], dd = LA.dot(qv, v);
            if (mode === 'dot') return dd;
            const L2 = LA.norm(qv) * LA.norm(v); return L2 ? dd / L2 : 0;
          };
          const ranking = () => U.range(DOCS.length).sort((i, j) => score(j) - score(i) || i - j);
          const rowY = U.range(DOCS.length).map(i => i);
          const F = W.figure(fig, { title: '查询与 6 篇示意短文', legend: [['blue', '查询'], ['gold', '词频'], ['violet', '得分']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), narrow = p.W < 460;
              const tw = narrow ? 92 : 168, cw = narrow ? 21 : 30, head = 22, qh = Math.min(22, Math.max(14, p.H * 0.08)), rh = (p.H - head - qh - 14) / DOCS.length;
              const x0 = tw, bx = x0 + cw * 6 + 12, bw = Math.max(36, p.W - bx - 40);
              const maxS = mode === 'dot' ? Math.max(1, ...DOCS.map((_, i) => score(i))) : 1;
              const fs = narrow ? 10 : 11.5, fsT = narrow ? 10 : 12;
              WORDS.forEach((w, k) => p.labelPx(w, x0 + cw * (k + 0.5), 11, { size: narrow ? 9.5 : 11.5, color: qv[k] ? c.blue : c.muted, align: 'center', weight: qv[k] ? '700' : '500' }));
              p.labelPx(mode === 'dot' ? '内积' : '余弦', bx, 11, { size: fs, color: c.violet });
              // 查询行
              const qy = head;
              p.labelPx('查询', tw - 8, qy + qh / 2, { size: fsT, color: c.blue, align: 'right', weight: '600' });
              WORDS.forEach((w, k) => p.px(g => { g.fillStyle = qv[k] ? Theme.a('blue', 0.75) : Theme.a('ink', 0.06); g.fillRect(x0 + cw * k + 2, qy, cw - 4, qh - 2); }));
              WORDS.forEach((w, k) => { if (qv[k]) p.labelPx('1', x0 + cw * (k + 0.5), qy + qh / 2 - 1, { size: fs, color: c.ink, align: 'center', mono: true }); });
              const y0 = head + qh + 10;
              const rk = ranking();
              rk.forEach((d, r) => {
                const yy = y0 + rowY[d] * rh, v = DOCS[d][1], s = score(d), first = r === 0 && LA.norm(qv) > 0;
                p.labelPx((r + 1) + '. ' + (narrow ? DOCS[d][2] : DOCS[d][0]), 4, yy + rh / 2 - 1, { size: fsT, color: first ? c.ink : c.ink2, weight: first ? '700' : '500' });
                v.forEach((n, k) => {
                  p.px(g => { g.fillStyle = n ? Theme.a('gold', 0.18 + 0.82 * Math.min(1, n / 9)) : Theme.a('ink', 0.05); g.fillRect(x0 + cw * k + 2, yy + 1, cw - 4, rh - 3); });
                  if (n) p.labelPx(String(n), x0 + cw * (k + 0.5), yy + rh / 2 - 1, { size: fs, color: n >= 6 ? '#1b1d22' : c.ink, align: 'center', mono: true });
                });
                const w = bw * Math.max(0, s) / maxS;
                p.px(g => { g.fillStyle = Theme.a('violet', first ? 0.85 : 0.5); g.fillRect(bx, yy + rh * 0.2, w, rh * 0.5); });
                p.labelPx(mode === 'dot' ? String(Math.round(s)) : fx(s, 2), bx + w + 5, yy + rh / 2 - 1, { size: fs, color: c.violet, mono: true });
              });
            },
          });
          const chips = el('div', { class: 'z3i-chips' }, el('span', { class: 'lbl', text: '查询词' }));
          const btns = WORDS.map((w, k) => {
            const b = W.btn(w, () => { qv[k] = qv[k] ? 0 : 1; paint(); upd(); }, { small: true });
            chips.appendChild(b); return b;
          });
          const paint = () => btns.forEach((b, k) => b.classList.toggle('primary', !!qv[k]));
          paint();
          const seg = W.seg([{ label: '按内积排', value: 'dot' }, { label: '按余弦排', value: 'cos' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(chips, seg);
          F.setCaption('每格里的数是这个词在文章里出现的次数（示意）。查询向量里，选中的词记 1。');
          const ro = W.readouts(fig);
          const rTop = W.readout('排第一', { parent: ro, color: 'violet' });
          const rQ = W.readout('查询向量', { parent: ro, color: 'blue' });
          let anim = null;
          function upd() {
            const rk = ranking(), from = rowY.slice();
            anim = { t: 0, from, to: rk.reduce((o, d, r) => { o[d] = r; return o; }, []) };
            const ok = LA.norm(qv) > 0;
            rTop.set(ok ? DOCS[rk[0]][0] : '—（先选一个词）');
            rQ.set('(' + qv.join(', ') + ')');
            p.request();
            if (!told && mode === 'cos' && ok) {
              told = true;
              more(ctx, text, [
                '按内积排，那篇很长的足球文章常常名列前茅——只因为它字多，"欧洲"出现了 9 次。按余弦排，长度被除掉了，比的是**用词的比例**：真正讲基因与地图的那篇回到了第一。',
                '**这里的线性代数**：每篇文章是高维空间里的一个向量（真实的词表有几万个词，就是几万维），相关程度就是夹角的余弦。实际系统还会给"的""是"这类到处都有的词降低权重（1972 年斯帕克·琼斯提出的逆文档频率，今天常说 tf–idf），但核心仍是余弦。',
              ]);
            }
          }
          upd();
          U.loop(dt => {
            if (!anim || !dt) return;
            anim.t = Math.min(1, anim.t + dt / 0.5);
            const k = U.smooth(anim.t);
            for (let d = 0; d < DOCS.length; d++) rowY[d] = U.lerp(anim.from[d], anim.to[d], k);
            if (anim.t >= 1) anim = null;
            p.request();
          });
        },
      },

      /* ================= 7 应用 · 人工智能：词的向量 ================= */
      {
        id: 'word2vec', kind: 'world', tag: '人工智能', title: '词的向量',
        render(body, ctx) {
          // 示意的 12 维词向量：每一维大致对应一种含义（人、男、女、王室、年幼、地方、国家、首都、法、意……），再加一点噪声
          const WD = [
            ['国王', { 0: 1, 1: 1, 3: 1.2 }], ['女王', { 0: 1, 2: 1, 3: 1.2 }],
            ['男人', { 0: 1, 1: 1 }], ['女人', { 0: 1, 2: 1 }],
            ['王子', { 0: 1, 1: 1, 3: 1, 4: 1 }], ['公主', { 0: 1, 2: 1, 3: 1, 4: 1 }],
            ['男孩', { 0: 1, 1: 1, 4: 1 }], ['女孩', { 0: 1, 2: 1, 4: 1 }],
            ['法国', { 5: 1, 6: 1, 8: 1.2 }], ['巴黎', { 5: 1, 7: 1, 8: 1.2 }],
            ['意大利', { 5: 1, 6: 1, 9: 1.2 }], ['罗马', { 5: 1, 7: 1, 9: 1.2 }],
          ];
          const NW = WD.length, DIM = 12, R = LA.rng(2013);
          const V = WD.map(([, o]) => Array.from({ length: DIM }, (_, k) => (o[k] || 0) + LA.gauss(R) * 0.1));
          const NAME = WD.map(w => w[0]);
          const cos = (a, b) => LA.dot(a, b) / (LA.norm(a) * LA.norm(b));
          const CM = V.map(a => V.map(b => cos(a, b)));
          const ix = w => NAME.indexOf(w);
          const nearest = (v, skip) => NAME.map((w, i) => [i, cos(v, V[i])]).filter(([i]) => !skip.includes(i)).sort((x, y) => y[1] - x[1]);

          /* ---- 上节：两两的余弦 ---- */
          const A = L.split(body);
          U.paras(A.text, [
            '怎样让电脑懂得"国王"和"女王"意思相近？2013 年，在谷歌工作的米科洛夫（Tomas Mikolov）等人发表了 word2vec 方法：读进几十亿个词的文本，给每个词学出一个**向量**（通常几百维）。',
            '训练的原则只有一条：**出现在相似上下文里的词，向量也相似**。"国王"和"女王"周围常有"王冠""宫殿""统治"，它们的向量就指向相近的方向。',
            '衡量"相近"，用的正是**余弦**。右图是 12 个词两两之间的余弦——用的是示意的小向量，不是真实模型。点一格看看。',
          ]);
          W.callout(A.text, { kind: 'note', title: '示意', text: '这里的词向量只有 12 维，每一维大致对应一种含义（人、男性、王室、首都……），再加一点随机噪声。真实的词向量有几百维，每一维也说不出是什么意思。' });
          let sel = [0, 1];
          const FA = W.figure(A.fig, { title: '12 个词两两的余弦（示意）', legend: [['gold', '正（相近）'], ['blue', '负']] });
          const lay = p => { const narrow = p.W < 460, lw = narrow ? 40 : 52, top = narrow ? 44 : 40; const cs = Math.min((p.W - lw - 10) / NW, (p.H - top - 8) / NW); const left = lw + Math.max(0, (p.W - lw - 10 - NW * cs) / 2 - lw / 2); return { left, top, cs, narrow }; };
          const pa = new Plot(FA.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 370, grid: false, axes: false,
            draw(p) {
              const c = C(), { left, top, cs, narrow } = lay(p), g0 = hex3(c.gold), b0 = hex3(c.blue), k0 = hex3(c.panel);
              for (let i = 0; i < NW; i++) for (let j = 0; j < NW; j++) {
                const v = CM[i][j], col = v >= 0 ? mix3(k0, g0, Math.min(1, v)) : mix3(k0, b0, Math.min(1, -v * 1.5));
                p.px(g => { g.fillStyle = rgb(col); g.fillRect(left + j * cs + 0.5, top + i * cs + 0.5, cs - 1, cs - 1); });
              }
              const fs = narrow ? 9.5 : 11;
              for (let i = 0; i < NW; i++) {
                const on = i === sel[0] || i === sel[1];
                p.labelPx(NAME[i], left - 5, top + (i + 0.5) * cs, { size: fs, align: 'right', color: on ? c.ink : c.muted, weight: on ? '700' : '500' });
                p.px(g => {
                  g.save(); g.translate(left + (i + 0.5) * cs, top - 5); g.rotate(-Math.PI / 4);
                  g.font = (on ? '700 ' : '500 ') + fs + 'px ' + Plot.FONTS.SANS; g.fillStyle = on ? c.ink : c.muted; g.textAlign = 'left'; g.textBaseline = 'middle';
                  g.fillText(NAME[i], 0, 0); g.restore();
                });
              }
              const [i, j] = sel;
              p.px(g => { g.strokeStyle = c.ink; g.lineWidth = 2; g.strokeRect(left + j * cs, top + i * cs, cs, cs); g.globalAlpha = 0.35; g.lineWidth = 1; g.strokeRect(left, top + i * cs, NW * cs, cs); g.strokeRect(left + j * cs, top, cs, NW * cs); });
            },
          });
          pa.pointer({
            down(x, y) {
              const { left, top, cs } = lay(pa), px = pa.X(x), py = pa.Y(y);
              const j = Math.floor((px - left) / cs), i = Math.floor((py - top) / cs);
              if (i >= 0 && i < NW && j >= 0 && j < NW) { sel = [i, j]; updA(); }
            },
          });
          FA.setCaption('格子越亮越相近。对角线上是每个词和自己：余弦 1。点任意一格。');
          const roA = W.readouts(A.fig);
          const rPair = W.readout('这一对', { parent: roA });
          const rCos = W.readout('余弦', { parent: roA, color: 'gold' });
          const rNear = W.readout('和它最像的两个词', { parent: roA });
          function updA() {
            const [i, j] = sel;
            rPair.set(NAME[i] + ' · ' + NAME[j]);
            rCos.set(fx(CM[i][j], 2) + '（' + deg(Math.acos(U.clamp(CM[i][j], -1, 1))) + '）');
            rNear.set('「' + NAME[i] + '」→ ' + nearest(V[i], [i]).slice(0, 2).map(([k, v]) => NAME[k]).join('、'));
            pa.request();
          }
          updA();

          /* ---- 下节：方向也有意思 ---- */
          const S = L.split(body);
          L.h(S.text, '方向也有意思');
          U.paras(S.text, [
            '更神奇的是，**方向**本身也带着意思。米科洛夫等人发现："国王" − "男人" + "女人" 算出的向量，离"女王"最近。',
            '"国王 − 男人"大致抽掉了"男性"，留下"王室"；再加上"女人"。找"最近的词"用的是余弦，并且排除算式里用到的三个词——原论文也是这样做的。',
            '右图把算式一个坐标一个坐标地画出来（示意的 12 维向量）。换几个算式试试。',
          ]);
          const PRE = [['国王', '男人', '女人'], ['王子', '男孩', '女孩'], ['巴黎', '法国', '意大利'], ['女孩', '女人', '男人']];
          let pi = 0, told = false;
          const FB = W.figure(S.fig, { title: '一个坐标一个坐标地加减', legend: [['gold', '输入的词'], ['violet', '算出的向量'], ['blue', '最接近的词']] });
          const pb = new Plot(FB.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), [wa, wb, wc] = PRE[pi], va = V[ix(wa)], vb = V[ix(wb)], vc = V[ix(wc)];
              const res = LA.add(LA.sub(va, vb), vc), nb = nearest(res, [ix(wa), ix(wb), ix(wc)])[0];
              const rows = [[wa, va, c.gold, ''], [wb, vb.map(v => -v), c.gold, '−'], [wc, vc, c.gold, '+'], ['算出的', res, c.violet, '='], [NAME[nb[0]], V[nb[0]], c.blue, '≈']];
              const narrow = p.W < 460, left = narrow ? 70 : 86, rh = (p.H - 14) / rows.length, cw = (p.W - left - 12) / DIM, sc = rh * 0.3;
              rows.forEach(([lab, v, col, op], r) => {
                const yb = 8 + r * rh + rh / 2;
                p.labelPx(op, 12, yb, { size: 16, color: c.ink2, align: 'center', weight: '700' });
                p.labelPx(lab, left - 8, yb, { size: narrow ? 11 : 12.5, color: col, align: 'right', weight: '600' });
                p.px(g => { g.strokeStyle = c.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(left, yb + 0.5); g.lineTo(left + DIM * cw, yb + 0.5); g.stroke(); });
                v.forEach((x, k) => p.px(g => { g.fillStyle = Theme.a(col === c.gold ? 'gold' : col === c.violet ? 'violet' : 'blue', 0.85); const h = -x * sc; g.fillRect(left + k * cw + cw * 0.18, Math.min(yb, yb + h), cw * 0.64, Math.abs(h)); }));
                if (r === 3) p.px(g => { g.strokeStyle = c.ink2; g.globalAlpha = 0.5; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(left, 8 + r * rh + 1); g.lineTo(left + DIM * cw, 8 + r * rh + 1); g.stroke(); });
              });
            },
          });
          const seg = W.seg(PRE.map((q, k) => ({ label: q[0] + '−' + q[1] + '+' + q[2], value: k })), { value: pi, onChange: v => { pi = v; updB(); } });
          FB.controls.append(seg);
          FB.setCaption('每一行是一个 12 维向量，每根柱子是一个坐标。前三行逐个坐标相加，得到紫色那一行。');
          const roB = W.readouts(S.fig);
          const rRes = W.readout('最接近的词', { parent: roB, color: 'blue' });
          const rRC = W.readout('余弦', { parent: roB, color: 'blue' });
          const r2 = W.readout('第二名', { parent: roB });
          function updB() {
            const [wa, wb, wc] = PRE[pi], res = LA.add(LA.sub(V[ix(wa)], V[ix(wb)]), V[ix(wc)]);
            const nb = nearest(res, [ix(wa), ix(wb), ix(wc)]);
            rRes.set(NAME[nb[0][0]]); rRC.set(fx(nb[0][1], 3)); r2.set(NAME[nb[1][0]] + '（' + fx(nb[1][1], 2) + '）');
            pb.request();
            if (!told && pi !== 0) {
              told = true;
              more(ctx, S.text, [
                '**这里的线性代数**：词变成向量；意思相近 = 余弦大；"性别""首都"这样的关系变成一个**方向**，可以加、可以减。今天的大语言模型里，这种"嵌入向量"和余弦相似度仍然到处都是。',
              ]);
            }
          }
          updB();
        },
      },

      /* ================= 8 应用 · 统计学：相关系数是一个余弦 ================= */
      {
        id: 'corr', kind: 'world', tag: '统计学', title: '相关系数是一个余弦',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1888 年，高尔顿（Francis Galton）提出"相关"（co-relation）的想法：两个量一起变大、一起变小的程度。1896 年，皮尔逊（Karl Pearson）在研究遗传的论文里给出了今天通用的公式——**相关系数**：$$r=\\frac{\\sum(x_i-\\bar x)(y_i-\\bar y)}{\\sqrt{\\sum(x_i-\\bar x)^2}\\,\\sqrt{\\sum(y_i-\\bar y)^2}}.$$',
            '看着复杂，其实只有两步：先把两列数各自**减去平均值**（叫"中心化"），得到两个 $n$ 维向量 $\\ck{\\tilde x}$、$\\cx{\\tilde y}$；再算它们夹角的**余弦**：$$r=\\cos\\theta=\\frac{\\ck{\\tilde x}\\cdot\\cx{\\tilde y}}{|\\ck{\\tilde x}|\\,|\\cx{\\tilde y}|}.$$',
            '所以 $-1\\le r\\le1$；$r=\\pm1$ 是所有点恰好在一条直线上；$r=0$ 是两个中心化后的向量**垂直**——"不相关"。',
            '右图是示意数据（8 个地点的纬度与 1 月平均气温）。拖动散点，看 $r$ 和下面那个夹角一起变。打开"中心化"，看每个点对内积的贡献是正是负。',
          ]);
          W.reveal(text, {
            label: '不减平均会怎样？',
            text: [
              '直接拿两列原始数算余弦，结果往往和 $r$ 差得很远（看右下的读数）：纬度都是 20 到 50 的正数，向量被"平均值"拖着走，方向主要由平均值决定。',
              '减去平均以后，比较的是"**比平均高还是低**"：一个点在两列里都高于平均、或都低于平均，就给内积添正数；一高一低，添负数。下一幕的基因数据，也要先做这一步。',
            ],
          });
          const pts = [[22.5, 15], [25.5, 13], [29.5, 6.5], [31, 4.5], [34.5, 0.5], [37, -1.5], [40, -4.5], [45.5, -18]];
          let cen = false;
          const stats = () => {
            const n = pts.length, mx = pts.reduce((s, q) => s + q[0], 0) / n, my = pts.reduce((s, q) => s + q[1], 0) / n;
            const xt = pts.map(q => q[0] - mx), yt = pts.map(q => q[1] - my);
            const r = LA.dot(xt, yt) / (LA.norm(xt) * LA.norm(yt));
            const raw = LA.dot(pts.map(q => q[0]), pts.map(q => q[1])) / (LA.norm(pts.map(q => q[0])) * LA.norm(pts.map(q => q[1])));
            return { mx, my, r, raw };
          };
          const F = W.figure(fig, { title: '示意：纬度与 1 月平均气温', legend: [['gold', '一个地点'], ['blue', '平均值'], ['violet', '正贡献'], ['accent', '负贡献']] });
          const p = new Plot(F.body, {
            xmin: 15, xmax: 55, ymin: -26, ymax: 24, height: 250, grid: true, axes: false, xstep: 5, ystep: 5, minor: false,
            draw(p) {
              const c = C(), s = stats();
              for (let x = 20; x <= 50; x += 10) p.label(x + '°N', x, p.v.ymin, { dy: -9, size: 10.5, color: c.muted, align: 'center' });
              for (let y = -20; y <= 20; y += 10) p.label(y + '°C', p.v.xmin, y, { dx: 4, size: 10.5, color: c.muted });
              if (cen) {
                p.vline(s.mx, { color: c.blue, width: 1.4, dash: [6, 4], alpha: 0.9 });
                p.hline(s.my, { color: c.blue, width: 1.4, dash: [6, 4], alpha: 0.9 });
                pts.forEach(q => {
                  const pos = (q[0] - s.mx) * (q[1] - s.my) >= 0, col = pos ? 'violet' : 'accent';
                  p.rect(s.mx, s.my, q[0] - s.mx, q[1] - s.my, { fill: Theme.a(col, 0.16), color: Theme.a(col, 0.6), width: 1, glow: false });
                });
              }
              pts.forEach(q => p.dot(q[0], q[1], { color: c.gold, r: 4.5 }));
            },
          });
          pts.forEach(q => p.handle({ get: () => q, set: (x, y) => { q[0] = U.clamp(Math.round(x * 2) / 2, 17, 53); q[1] = U.clamp(Math.round(y * 2) / 2, -24, 22); upd(); }, color: 'gold', r: 6 }));
          // 两个 8 维向量总在一个平面里：在这个平面里画出它们的夹角
          const pd = new Plot(F.body, {
            xmin: -1.25, xmax: 1.25, ymin: -0.35, ymax: 1.15, height: 120, grid: false, axes: false, equal: true,
            draw(p) {
              const c = C(), s = stats(), th = Math.acos(U.clamp(s.r, -1, 1));
              p.arc(0, 0, 1, 0, Math.PI, { color: c.grid, width: 1, glow: false });
              p.seg(-1.1, 0, 1.1, 0, { color: c.grid, width: 1, glow: false });
              p.arc(0, 0, 0.32, 0, th, { color: c.ink2, width: 1.2, glow: false });
              p.vec(0, 0, 1, 0, { color: c.blue, width: 2.6 });
              p.vec(0, 0, Math.cos(th), Math.sin(th), { color: c.gold, width: 2.6 });
              p.tex('dx', '\\ck{\\tilde x}', 1.08, 0, { dy: 12, size: 14 });
              p.tex('dy', '\\cx{\\tilde y}', 1.12 * Math.cos(th), 1.12 * Math.sin(th), { size: 14 });
              p.labelPx('两个中心化后的 8 维向量所在的平面', 8, 12, { size: 10.5, color: c.muted });
            },
          });
          F.controls.append(toggleEl('中心化（减去平均）', cen, v => { cen = v; p.request(); }));
          F.setCaption('拖动金点。下面的小图：$\\tilde x$、$\\tilde y$ 是两个 8 维向量，但任意两个向量都在同一个平面里，夹角照样能画。');
          const ro = W.readouts(fig);
          const rR = W.readout('相关系数 $r$', { parent: ro, color: 'gold', big: true });
          const rT = W.readout('夹角 $\\theta$', { parent: ro });
          const rRaw = W.readout('不减平均的余弦', { parent: ro });
          function upd() {
            const s = stats();
            rR.set(isFinite(s.r) ? fx(s.r, 3) : '—'); rT.set(isFinite(s.r) ? deg(Math.acos(U.clamp(s.r, -1, 1))) : '—'); rRaw.set(fx(s.raw, 3));
            p.request(); pd.request();
          }
          upd();
        },
      },

      /* ================= 9 应用 · 遗传学：两个人的基因有多像 ================= */
      {
        id: 'kinship', kind: 'world', tag: '遗传学', title: '两个人的基因有多像',
        render(body, ctx) {
          const G = gen(), E = G.E, N = G.n;
          /* ---- 上节：和一个人比 ---- */
          const A = L.split(body);
          U.paras(A.text, [
            '回到这一卷的大表。每个人是一个 600 维的向量（论文里约 20 万维）。两个人的基因有多像？最自然的办法：算余弦。',
            '可直接算，几乎人人都"很像"：示意数据里随手两个人的余弦约 0.66。原因和上一幕一样——每个数都是 0、1、2，没有负数，所有向量都挤在同一个角落里。',
            '办法也和上一幕一样：每个位点先**减去所有人在这里的平均**。减完以后，正数表示"这个人在这里比平均多"，负数表示"比平均少"；两个人的内积大，说明他们在许多位点上**一起**偏离平均。',
            '右图把每个人画在示意数据标注的来源地上，颜色是他和选中的那个人的余弦。点一个人试试，再切换"不减平均"对比。',
          ]);
          let selI = 3, centered = true, told = false;
          const vals = () => { const out = new Float64Array(N); for (let j = 0; j < N; j++) out[j] = j === selI ? 1 : (centered ? G.cosC(selI, j) : G.cosR(selI, j)); return out; };
          let V = vals();
          const colorOf = v => { const c = C(); const k = U.clamp(v / 0.3, -1, 1); return k >= 0 ? rgb(mix3(hex3(c.panel2 || c.panel), hex3(c.gold), 0.18 + 0.82 * k)) : rgb(mix3(hex3(c.panel2 || c.panel), hex3(c.blue), 0.18 + 0.82 * -k)); };
          const FA = W.figure(A.fig, { title: '和选中的人有多像（示意数据）', legend: [['gold', '余弦为正'], ['blue', '余弦为负'], ['ink', '选中的人']] });
          const pa = new Plot(FA.body, {
            xmin: -1050, xmax: 2350, ymin: 3950, ymax: 7050, equal: true, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C();
              const order = U.range(N).sort((i, j) => V[i] - V[j]);
              order.forEach(j => { if (j !== selI) p.dot(E.people[j].p[0], E.people[j].p[1], { color: colorOf(V[j]), r: 3, ring: 0, glow: false }); });
              const q = E.people[selI].p;
              p.dot(q[0], q[1], { color: c.ink, r: 5.5, ring: 2 });
              p.px(g => { g.strokeStyle = c.ink; g.lineWidth = 1.4; g.globalAlpha = 0.8; g.beginPath(); g.arc(p.X(q[0]), p.Y(q[1]), 11, 0, TAU); g.stroke(); });
              p.label(E.people[selI].cn, q[0], q[1], { dy: -20, size: 12, color: c.ink, bg: true, align: 'center' });
            },
          });
          pa.pointer({
            down(x, y) {
              let best = -1, bd = 1e18;
              for (let j = 0; j < N; j++) { const q = E.people[j].p, d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < bd) { bd = d; best = j; } }
              if (Math.sqrt(bd) / (pa.v.xmax - pa.v.xmin) * pa.W < 18) { selI = best; updA(); }
            },
          });
          const seg = W.seg([{ label: '减去平均', value: true }, { label: '不减平均', value: false }], { value: centered, onChange: v => { centered = v; updA(); } });
          const rnd = W.btn('随机换一个人', () => { selI = Math.floor(Math.random() * N); updA(); }, { small: true, icon: 'refresh' });
          FA.controls.append(seg, rnd);
          FA.setCaption('点的位置是示意数据里标注的来源地（只用来画图）；颜色由 600 个位点算出。颜色在 ±0.3 处封顶。');
          const roA = W.readouts(A.fig);
          const rSel = W.readout('选中的人', { parent: roA });
          const rSame = W.readout('与同国的人（平均）', { parent: roA, color: 'gold' });
          const rFar = W.readout('与 2000 公里外的人（平均）', { parent: roA, color: 'blue' });
          function updA() {
            V = vals();
            let s1 = 0, k1 = 0, s2 = 0, k2 = 0;
            for (let j = 0; j < N; j++) {
              if (j === selI) continue;
              if (E.people[j].code === E.people[selI].code) { s1 += V[j]; k1++; }
              if (G.dist(selI, j) > 2000) { s2 += V[j]; k2++; }
            }
            rSel.set('第 ' + (selI + 1) + ' 人 · ' + E.people[selI].cn);
            rSame.set(k1 ? fx(s1 / k1, 3) : '—');
            rFar.set(k2 ? fx(s2 / k2, 3) : '—（没有这么远的人）');
            pa.request();
            if (!told && centered && selI !== 3) {
              told = true;
              more(ctx, A.text, [
                '离选中的人越近，余弦越大；远方的人，余弦是负的。**基因的相似程度随地理距离平缓地下降**——1943 年遗传学家赖特（Sewall Wright）把这种现象叫作"隔离—距离"（isolation by distance）。电脑能从基因里画出地图，靠的就是它。',
              ]);
            }
          }
          updA();

          /* ---- 下节：遗传关系矩阵 ---- */
          const S = L.split(body);
          L.h(S.text, '两两的内积，排成一张表');
          U.paras(S.text, [
            '把所有人两两的内积（除以位点数）排成一张 426 × 426 的方表，叫作**遗传关系矩阵**：第 $i$ 行第 $j$ 列，是第 $i$ 个人和第 $j$ 个人减去平均后的向量的内积。',
            '把减去平均后的大表记作 $X$（每行一个人，共 $m$ 列），这张方表就是 $\\frac1m XX^{\\mathsf T}$：每一格都是"一行乘一行"。',
            '打乱顺序看，它像一片噪点；按地区排好（从西南到东北），就显出结构：对角线附近（住得近的人）偏亮，远离对角线偏暗。终章要找的"地图"，就藏在这张表里。',
            '在真实研究里，用几十万个位点算出的关系值还能认出亲属（这时每个位点还要先除以它的标准差）：亲子、亲兄弟姐妹约 0.5，堂表兄弟姐妹约 0.125。',
          ]);
          const SH = LA.rng(4242), perm = U.range(N);
          for (let i = N - 1; i > 0; i--) { const j = Math.floor(SH() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
          const sw = code => G.cen[code][0] * 0.8 + G.cen[code][1];
          const byGeo = U.range(N).sort((a, b) => (sw(E.people[a].code) - sw(E.people[b].code)) || (a - b));
          let order = 'geo', hover = null, offKey = '';
          const off = document.createElement('canvas'); off.width = N; off.height = N;
          const rows = () => (order === 'geo' ? byGeo : perm);
          let SC = 0.05;
          function paint() {
            const c = C(), key = order + c.gold + c.blue + c.panel;
            if (key === offKey) return;
            offKey = key;
            const M = G.grm(), R0 = rows();
            if (!paint.sc) { let s = 0, k = 0; for (let i = 0; i < N; i += 3) for (let j = i + 1; j < N; j += 5) { s += M[i][j] * M[i][j]; k++; } paint.sc = 2.5 * Math.sqrt(s / k); }
            SC = paint.sc;
            const g0 = hex3(c.gold), b0 = hex3(c.blue), k0 = hex3(c.panel);
            const im = off.getContext('2d').createImageData(N, N);
            for (let r = 0; r < N; r++) for (let s = 0; s < N; s++) {
              const v = M[R0[r]][R0[s]] / SC, col = v >= 0 ? mix3(k0, g0, Math.min(1, v)) : mix3(k0, b0, Math.min(1, -v)), o = (r * N + s) * 4;
              im.data[o] = col[0]; im.data[o + 1] = col[1]; im.data[o + 2] = col[2]; im.data[o + 3] = 255;
            }
            off.getContext('2d').putImageData(im, 0, 0);
          }
          const box = p => { const sz = Math.min(p.W - 24, p.H - 28); return { x0: (p.W - sz) / 2, y0: 8, sz }; };
          const FB = W.figure(S.fig, { title: '遗传关系矩阵（示意数据，426 × 426）', legend: [['gold', '正'], ['blue', '负']] });
          const pb = new Plot(FB.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), B = box(p);
              paint();
              p.px(g => { g.imageSmoothingEnabled = true; g.drawImage(off, B.x0, B.y0, B.sz, B.sz); });
              p.labelPx(order === 'geo' ? '按地区排（西南 → 东北）' : '打乱顺序', p.W / 2, p.H - 9, { size: 10.5, color: c.muted, align: 'center' });
              if (hover) {
                const [r, s] = hover;
                p.px(g => { g.strokeStyle = c.ink; g.globalAlpha = 0.6; g.lineWidth = 1; g.strokeRect(B.x0 + s / N * B.sz - 2, B.y0 + r / N * B.sz - 2, 4, 4); });
              }
            },
          });
          pb.pointer({
            move(x, y) {
              const B = box(pb), px = pb.X(x), py = pb.Y(y);
              const s = Math.floor((px - B.x0) / B.sz * N), r = Math.floor((py - B.y0) / B.sz * N);
              const nh = r >= 0 && r < N && s >= 0 && s < N ? [r, s] : null;
              if (String(nh) !== String(hover)) { hover = nh; updB(); }
            },
            leave() { hover = null; updB(); },
          });
          const segB = W.seg([{ label: '按地区排', value: 'geo' }, { label: '打乱顺序', value: 'shuffle' }], { value: order, onChange: v => { order = v; updB(); } });
          FB.controls.append(segB);
          FB.setCaption('每一格是两个人之间的一个内积。颜色在 ±' + '0.05 左右封顶；对角线（每个人和自己）最亮。把鼠标放在表上读数。');
          const roB = W.readouts(S.fig);
          const rWho = W.readout('这一格', { parent: roB });
          const rV = W.readout('内积 ÷ 位点数', { parent: roB, color: 'gold' });
          const rD = W.readout('两人相距', { parent: roB });
          function updB() {
            if (hover) {
              const i = rows()[hover[0]], j = rows()[hover[1]], M = G.grm();
              rWho.set(E.people[i].cn + ' × ' + E.people[j].cn);
              rV.set(fx(M[i][j], 3));
              rD.set(Math.round(G.dist(i, j)) + ' 公里');
            } else { rWho.set('—'); rV.set('—'); rD.set('—'); }
            pb.request();
          }
          updB();
          FB.setCaption('每一格是两个人之间的一个内积。颜色在 ±' + fx(paint.sc || SC, 3) + ' 处封顶；对角线（每个人和自己）最亮。把鼠标放在表上读数。');
        },
      },

      /* ================= 10 证明：影子不会比箭头长 ================= */
      {
        id: 'cauchy', kind: 'proof', title: '影子不会比箭头长',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            title: '为什么还要证明',
            text: '在平面上，余弦的绝对值不超过 1，所以内积的绝对值不超过两个长度的乘积：**影子不会比箭头长**。可在 600 维里，夹角本来就是用"内积除以两个长度"**定义**的——要让这个定义有意义，得先证明这个比值不超过 1，而且证明里不能借用夹角。',
          });
          W.keybox(text, {
            title: '柯西—施瓦茨不等式',
            tex: '|\\ck{\\vec a}\\cdot\\cx{\\vec b}|\\le|\\ck{\\vec a}|\\,|\\cx{\\vec b}|',
            note: '对任意维数成立；等号成立当且仅当两个向量共线（一个是另一个的倍数）。',
          });
          U.paras(text, ['卷一第一章用一个恒等式在平面上证过它；维数一多，那个恒等式要写很多项。换一个更聪明的办法——二次函数：']);
          let got = false;
          const award = () => { if (!got) { got = true; ctx.award('c1-cs'); } };
          W.steps(text, [
            '对任意实数 $t$，向量 $\\cx{\\vec b}-t\\ck{\\vec a}$ 的长度平方不会是负数：$$f(t)=|\\vec b-t\\vec a|^2\\ge0.$$',
            '用内积展开（内积对加法、数乘可以像普通乘法一样展开）：$$f(t)=|\\vec a|^2\\,t^2-2(\\vec a\\cdot\\vec b)\\,t+|\\vec b|^2.$$ 这是 $t$ 的二次函数，开口向上。',
            '一个开口向上、永远不低于 0 的二次函数，和横轴最多碰一次，所以**判别式** $\\le0$：$$4(\\vec a\\cdot\\vec b)^2-4|\\vec a|^2|\\vec b|^2\\le0.$$',
            '移项、开方：$|\\vec a\\cdot\\vec b|\\le|\\vec a|\\,|\\vec b|$。等号成立，恰好是 $f(t)$ 能等于 0，也就是 $\\vec b=t\\vec a$：两个向量共线。',
          ], { onDone: award });
          U.paras(text, [
            '右下的抛物线就是 $f(t)$。它的最低点在 $t^*=\\dfrac{\\vec a\\cdot\\vec b}{\\vec a\\cdot\\vec a}$：这时 $t^*\\vec a$ 正好是 $\\vec b$ 在 $\\vec a$ 方向上的{b|影子}，剩下的{t|误差} $\\vec b-t^*\\vec a$ 与 $\\vec a$ 垂直。下一章的投影就从这里开始。',
            '这个不等式的求和形式，柯西在 1821 年的《分析教程》里给出；积分形式由布尼亚科夫斯基（1859）和施瓦茨（1888）给出，所以常并称"柯西—施瓦茨"。',
          ]);
          W.qed(text);

          let a = [3, 0.8], b = [1.4, 2.4], t = 0.2;
          const F = W.figure(fig, { title: '$f(t)=|\\vec b-t\\vec a|^2$', legend: [['blue', '$\\vec a$'], ['gold', '$\\vec b$'], ['violet', '$t\\vec a$'], ['accent', '$\\vec b-t\\vec a$']] });
          const p = new Plot(F.body, plane({
            xmin: -2.2, xmax: 4.6, ymin: -1.4, ymax: 3.4, height: 220,
            draw(p) {
              const c = C(), ta = LA.scale(a, t);
              p.seg(-8 * a[0], -8 * a[1], 8 * a[0], 8 * a[1], { color: c.blue, width: 1, alpha: 0.35, glow: false });
              p.vec(0, 0, a[0], a[1], { color: c.blue, width: 3 });
              p.vec(0, 0, b[0], b[1], { color: c.gold, width: 3 });
              p.vec(0, 0, ta[0], ta[1], { color: c.violet, width: 2.6, alpha: 0.95 });
              p.seg(ta[0], ta[1], b[0], b[1], { color: c.accent, width: 2.4 });
              const st = shadow(b, a);
              if (Math.abs(t - st.t) < 0.015 && LA.norm(st.e) > 0.15) { const u = LA.scale(a, 1 / LA.norm(a)), w = LA.scale(st.e, 1 / LA.norm(st.e)); rightMark(p, ta, LA.scale(u, -Math.sign(t) || -1), w, 0.22); }
              tipLabel(p, 'la', '\\ck{\\vec a}', a); tipLabel(p, 'lb', '\\cx{\\vec b}', b);
            },
          }));
          const clampV = (x, y) => [U.clamp(snap(x), -1.9, 4.3), U.clamp(snap(y), -1.1, 3.1)];
          p.handle({ get: () => a, set: (x, y) => { const q = clampV(x, y); if (LA.norm(q) > 0.4) a = q; upd(); }, color: 'blue' });
          p.handle({ get: () => b, set: (x, y) => { b = clampV(x, y); upd(); }, color: 'gold' });
          const fT = tt => { const d = LA.sub(b, LA.scale(a, tt)); return LA.dot(d, d); };
          const pf = new Plot(F.body, {
            xmin: -1, xmax: 2, ymin: -1, ymax: 12, height: 150, grid: false, axes: false,
            draw(p) {
              const c = C(), st = shadow(b, a).t, fmin = fT(st);
              p.seg(p.v.xmin, 0, p.v.xmax, 0, { color: c.axis, width: 1, glow: false });
              p.fn(fT, { color: c.ink, width: 2 });
              p.dot(st, fmin, { color: c.violet, r: 4.5 });
              p.vline(st, { color: c.violet, alpha: 0.6 });
              p.dot(t, fT(t), { color: c.accent, r: 5 });
              p.labelPx('t', p.W - 10, p.Y(0) - 8, { size: 13, math: true, color: c.muted, align: 'right' });
              p.label('t*', st, 0, { dy: 12, size: 12, color: c.violet, align: 'center', math: true });
              p.labelPx('f(t) 的最低点：' + (fmin < 1e-6 ? '碰到 0（共线）' : '高于 0'), 10, 14, { size: 11, color: fmin < 1e-6 ? c.gold : c.muted });
            },
          });
          const st0 = W.slider({ label: '$t$', min: -1, max: 2, step: 0.01, value: t, color: 'violet', onInput: v => { t = v; upd(); } });
          F.controls.append(st0, W.btn('跳到最低点', () => { t = Math.round(shadow(b, a).t * 100) / 100; st0.value = t; upd(); }, { small: true, kind: 'quiet' }));
          F.setCaption('拖动 $\\vec a$、$\\vec b$，或者滑动 $t$。下图的抛物线永远不碰到横轴以下；把两支箭头摆成共线，它的最低点正好碰到 0。');
          const ro = W.readouts(fig);
          const rF = W.readout('$f(t)$', { parent: ro, color: 'accent' });
          const rL = W.readout('$|\\vec a\\cdot\\vec b|$ 与 $|\\vec a||\\vec b|$', { parent: ro, color: 'violet' });
          const rD = W.readout('判别式', { parent: ro });
          function upd() {
            const st = shadow(b, a).t, lo = Math.min(-0.6, st - 1.2), hi = Math.max(1.6, st + 1.2);
            const fmax = Math.max(fT(lo), fT(hi), 1);
            pf.setView(lo, hi, -fmax * 0.12, fmax * 1.12);
            t = U.clamp(t, -1, 2);
            const d = LA.dot(a, b), na = LA.norm(a), nb = LA.norm(b), disc = 4 * d * d - 4 * na * na * nb * nb;
            rF.set(fx(fT(t), 3));
            rL.set(fx(Math.abs(d), 2) + ' ≤ ' + fx(na * nb, 2));
            rD.set(fx(Math.abs(disc) < 5e-3 ? 0 : disc, 2) + ' ≤ 0');
            p.request(); pf.request();
            if (Math.abs(a[0] * b[1] - a[1] * b[0]) < 1e-9 && nb > 0.1) award();
          }
          upd();
        },
      },

      /* ================= 11 趣题：一千维里随手两个方向 ================= */
      {
        id: 'highdim', kind: 'puzzle', title: '一千维里随手两个方向',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '先猜一猜：在 **1000 维**空间里随手取两个方向（每个坐标都随机取），它们的夹角大约是多少？',
          ]);
          let answered = false;
          W.quiz(text, {
            q: '1000 维里随手两个方向的夹角，最可能是',
            options: ['接近 0°：差不多同向', '大约 45°', '大约 60°', '接近 90°', '0° 到 180° 之间，什么都同样可能'],
            answer: 3,
            explain: '几乎总是非常接近 90°。右边亲手抽样看看。',
            wrongExplain: '答案是：几乎总是非常接近 90°。右边亲手抽样看看。',
            onResult: () => {
              if (answered) return; answered = true;
              more(ctx, text, [
                '为什么？$\\cos\\theta$ 的分子 $a_1b_1+\\cdots+a_nb_n$ 是 $n$ 个有正有负的随机数之和，大量互相抵消，大小只有 $\\sqrt n$ 左右；分母 $|\\vec a||\\vec b|$ 却约是 $n$。比值约为 $1/\\sqrt n$：1000 维时只有 0.03 上下，对应 88°–92°。',
                '**对这一卷意味着什么**：在 600 维、20 万维里，"毫不相干"是常态，随手两个方向几乎总是垂直的。正因为如此，基因数据里那几个**不随机**的方向——地理——才格外显眼。',
              ]);
            },
          });
          U.paras(text, ['右图：选一个维数，点"抽 300 对"。维数从 2 慢慢加到 1000，看夹角的分布怎样变。']);

          let n = 2, samples = [];
          const R = LA.rng(1000);
          const draw300 = () => {
            const out = [];
            for (let k = 0; k < 300; k++) {
              let ab = 0, aa = 0, bb = 0;
              for (let i = 0; i < n; i++) { const x = LA.gauss(R), y = LA.gauss(R); ab += x * y; aa += x * x; bb += y * y; }
              out.push(Math.acos(U.clamp(ab / Math.sqrt(aa * bb), -1, 1)) * R2D);
            }
            return out;
          };
          const BIN = 3, NB = 180 / BIN;
          const F = W.figure(fig, { title: '随手两个方向的夹角', legend: [['gold', '抽到的夹角'], ['blue', '90°']] });
          const p = new Plot(F.body, {
            xmin: -8, xmax: 188, ymin: -0.08, ymax: 1.08, height: 290, grid: false, axes: false,
            draw(p) {
              const c = C(), h = new Array(NB).fill(0);
              samples.forEach(a => { h[Math.min(NB - 1, Math.floor(a / BIN))]++; });
              const mx = Math.max(10, ...h);
              for (let x = 0; x <= 180; x += 30) { p.seg(x, 0, x, -0.025, { color: c.axis, width: 1, glow: false }); p.label(x + '°', x, -0.06, { size: 11, color: c.muted, align: 'center', num: true }); }
              p.seg(0, 0, 180, 0, { color: c.axis, width: 1, glow: false });
              p.seg(90, 0, 90, 1.02, { color: c.blue, width: 1.4, dash: [5, 4], alpha: 0.8 });
              h.forEach((v, i) => { if (v) p.rect(i * BIN + 0.3, 0, BIN - 0.6, v / mx, { fill: Theme.a('gold', 0.75), color: c.gold, width: 1, glow: false }); });
              if (!samples.length) p.labelPx('还没有抽样：点下面的按钮', p.W / 2, p.H * 0.42, { size: 13, color: c.muted, align: 'center' });
              else p.labelPx('共 ' + samples.length + ' 对 · ' + n + ' 维', 10, 14, { size: 11.5, color: c.muted });
            },
          });
          const sl = W.slider({ label: '维数 $n$', min: 2, max: 2000, log: true, value: n, fmt: v => String(Math.round(v)), onInput: v => { n = Math.round(v); samples = []; upd(); } });
          const go = W.btn('抽 300 对', () => { samples = samples.concat(draw300()); upd(); }, { small: true, kind: 'primary', icon: 'refresh' });
          const presets = el('div', { class: 'btn-row' }, go, ...[2, 10, 100, 1000].map(k => W.btn(k + ' 维', () => { n = k; sl.value = k; samples = draw300(); upd(); }, { small: true, kind: 'quiet' })));
          F.controls.append(sl, presets);
          F.setCaption('每一对：两个 $n$ 维向量，每个坐标都是随机数（正态分布），算夹角，放进 3° 宽的格子里。换维数会清空重来。');
          const ro = W.readouts(fig);
          const rN = W.readout('维数', { parent: ro });
          const rM = W.readout('平均夹角', { parent: ro, color: 'gold' });
          const rS = W.readout('中间 90% 落在', { parent: ro, color: 'gold' });
          function upd() {
            rN.set(n + ' 维');
            if (samples.length) {
              const s = samples.slice().sort((x, y) => x - y), q = f => s[Math.min(s.length - 1, Math.floor(f * s.length))];
              rM.set(fx(s.reduce((t, v) => t + v, 0) / s.length, 1) + '°');
              rS.set(fx(q(0.05), 1) + '° – ' + fx(q(0.95), 1) + '°');
            } else { rM.set('—'); rS.set('—'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 挑战：内积小测 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '内积小测', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五道题：三道计算，两道概念。右边是一块草稿板，可以拖动两支箭头验证直觉。',
            '每道题第一次就答对记一分：五分 ✦✦✦，三到四分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', q: '$(1,\\,2,\\,3)\\cdot(4,\\,-1,\\,2)=$', answer: 8, tol: 1e-6, sol: '$1\\times4+2\\times(-1)+3\\times2=4-2+6=8$。' },
            { kind: 'num', q: '$\\vec a=(2,\\,1,\\,2)$，$\\vec b=(1,\\,2,\\,2)$ 的余弦相似度 $=$（可以写分数）', answer: 8 / 9, tol: 0.004, sol: '$\\vec a\\cdot\\vec b=2+2+4=8$，$|\\vec a|=|\\vec b|=3$，$\\cos\\theta=\\frac89\\approx0.889$（约 $27.3^\\circ$）。' },
            { kind: 'num', q: '让 $(3,\\,x,\\,-2)$ 与 $(2,\\,4,\\,1)$ 垂直：$x=$', answer: -1, tol: 1e-6, sol: '$6+4x-2=0$，$x=-1$。' },
            { kind: 'mc', q: '$|\\vec a|=3$，$|\\vec b|=4$。下面哪一个**不可能**是 $\\vec a\\cdot\\vec b$？', options: ['$12$', '$-12$', '$0$', '$13$'], answer: 3, sol: '柯西—施瓦茨：$|\\vec a\\cdot\\vec b|\\le3\\times4=12$。同向时是 12，相反时是 −12，垂直时是 0；13 做不到。' },
            { kind: 'mc', q: '两列数的相关系数，等于把它们______之后的余弦。', options: ['各自减去平均值', '各自除以最大值', '各自从小到大排序', '各自平方'], answer: 0, sol: '先中心化（减去平均值），再算余弦：$r=\\cos\\theta=\\frac{\\tilde x\\cdot\\tilde y}{|\\tilde x||\\tilde y|}$。' },
          ];
          let qi = 0, score = 0;
          let a = [3, 0], b = [0, 4];
          const F = W.figure(fig, { title: '草稿板', legend: [['blue', '$\\vec a$'], ['gold', '$\\vec b$'], ['violet', '影子']] });
          const p = new Plot(F.body, plane({
            xmin: -5, xmax: 5, ymin: -4.4, ymax: 4.6, height: 320,
            draw(p) {
              const c = C(), st = shadow(b, a);
              p.circle(0, 0, LA.norm(b), { color: c.gold, width: 1, alpha: 0.3, dash: [3, 4], glow: false });
              p.seg(-9 * a[0], -9 * a[1], 9 * a[0], 9 * a[1], { color: c.blue, width: 1, alpha: 0.3, glow: false });
              p.seg(b[0], b[1], st.p[0], st.p[1], { color: c.accent, width: 1.6, dash: [4, 4] });
              p.vec(0, 0, st.p[0], st.p[1], { color: c.violet, width: 4, head: 10 });
              p.vec(0, 0, a[0], a[1], { color: c.blue, width: 3 });
              p.vec(0, 0, b[0], b[1], { color: c.gold, width: 3 });
              tipLabel(p, 'la', '\\ck{\\vec a}', a); tipLabel(p, 'lb', '\\cx{\\vec b}', b);
            },
          }));
          const clampV = (x, y) => [U.clamp(Math.round(x * 2) / 2, -4.5, 4.5), U.clamp(Math.round(y * 2) / 2, -4, 4.2)];
          p.handle({ get: () => a, set: (x, y) => { const q = clampV(x, y); if (LA.norm(q) > 0.4) a = q; upd(); }, color: 'blue' });
          p.handle({ get: () => b, set: (x, y) => { const q = clampV(x, y); if (LA.norm(q) > 0.4) b = q; upd(); }, color: 'gold' });
          const info = el('span', { class: 'small muted' });
          F.controls.append(info);
          F.setCaption('箭头尖吸附到半格。虚线圆：保持 $|\\vec b|$ 不变时 $\\vec b$ 的尖能到的地方。');
          const ro = W.readouts(fig);
          const rD = W.readout('$\\vec a\\cdot\\vec b$', { parent: ro, color: 'violet' });
          const rL = W.readout('$|\\vec a|\\,|\\vec b|$', { parent: ro });
          const rC = W.readout('$\\cos\\theta$', { parent: ro });
          function upd() {
            const d = LA.dot(a, b), L2 = LA.norm(a) * LA.norm(b);
            rD.set(fx(d, 2)); rL.set(fx(L2, 2)); rC.set(fx(d / L2, 3));
            info.textContent = '得分 ' + score + ' / ' + QS.length + '　·　第 ' + Math.min(qi + 1, QS.length) + ' 题';
            p.request();
          }
          upd();
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'z3i-q' });
            const lab = '**' + (i + 1) + '.**　' + q.q;
            if (q.kind === 'num') {
              let first = true;
              W.numInput(box, {
                label: lab, answer: q.answer, tol: q.tol,
                noText: () => '✗ 再试试',
                onResult: (ok, v, tries) => {
                  if (ok) { finish(i, first); return; }
                  first = false;
                  if (tries >= 3) { box.querySelector('input').disabled = true; box.querySelector('button').disabled = true; finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: lab, options: q.options, answer: q.answer, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          const done = new Set();
          function finish(i, ok) {
            if (done.has(i)) return; done.add(i);
            if (ok) score++;
            const q = QS[i], els = [W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: q.sol })];
            if (i < QS.length - 1) els.push(ask(i + 1));
            else els.push(result());
            qi = i + 1; upd();
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          function result() {
            const stars = score >= 5 ? 3 : score >= 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '五题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '内积、余弦、垂直、柯西—施瓦茨都已经拿稳了。' : '记住一句话就够：对应相乘再相加；除以两个长度，就是夹角的余弦。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          text.appendChild(ask(0));
        },
      },

      /* ================= 13 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：有多像',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。每个人是一个 600 维（论文里约 20 万维）的向量。这一章给了它一把尺子：**内积**——对应相乘再相加。',
              '两个人的基因有多像：先减去每个位点的平均，再算余弦。住得近的人余弦大，住得远的余弦小，甚至是负的。所有人两两的内积排成**遗传关系矩阵**，终章就从它出发。',
              '内积还说出了长度（$\\vec a\\cdot\\vec a=|\\vec a|^2$）和夹角；内积为 0 是垂直，"毫不相干"。在高维里，随手两个方向几乎总是垂直的；柯西—施瓦茨保证了余弦总在 −1 与 1 之间。',
              '内积 = 影子的长度 × 箭头的长度。"影子"就是下一章的主角：**投影**。',
            ],
            notes: [
              '**内积**：$\\vec a\\cdot\\vec b=\\sum a_ib_i=|\\vec a||\\vec b|\\cos\\theta$（余弦定理推出）；功 $=\\vec F\\cdot\\vec d$（吉布斯的记号）。',
              '**余弦相似度**：先化成单位向量再做内积，只比方向；高维里用它来定义夹角。',
              '**垂直**：$\\vec a\\cdot\\vec b=0$；三维里与 $\\vec a$ 垂直的向量铺满一个平面。',
              '**柯西—施瓦茨**：$|\\vec a\\cdot\\vec b|\\le|\\vec a||\\vec b|$，由 $|\\vec b-t\\vec a|^2\\ge0$ 的判别式证明；最低点 $t^*=\\frac{\\vec a\\cdot\\vec b}{\\vec a\\cdot\\vec a}$ 是影子。',
              '检索：文章是词频向量，按余弦排（萨尔顿的向量空间模型）；词向量：意思相近余弦大，"国王 − 男人 + 女人 ≈ 女王"。',
              '相关系数 = 中心化后的余弦（皮尔逊 1896）；基因：中心化后的余弦随距离下降（隔离—距离），两两内积 = 遗传关系矩阵 $\\frac1m XX^{\\mathsf T}$。',
              '高维里随手两个方向的夹角挤在 $90^\\circ$ 附近，偏差约 $1/\\sqrt n$ 弧度。',
            ],
            next: '第二章：压下去。把一个向量投影到一条直线、一个平面上：误差和子空间垂直。把 600 维的人压到 2 维，靠的就是投影。',
          });
        },
      },
    ],
  });
})();
