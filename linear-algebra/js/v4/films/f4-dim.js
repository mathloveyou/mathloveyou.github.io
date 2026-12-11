/* =========================================================
   长镜头 · 附卷第四章 —— 数一数维数（插在 lagrange 之后，约 70 秒）
   三个横坐标 x = −1, 0, 1：
   → 第一条拉格朗日基曲线 L₀ 画出来：在 −1 处为 1，在 0、1 处为 0
   → L₁、L₂ 跟上：每个点上恰有一条是 1，其余是 0（各管一个点）
   → 三个金点升到各自的高度 y₀、y₁、y₂，三条基曲线按高度伸缩，相加成金色曲线 p；
     高度连续变化，曲线始终是三条基曲线的加权和（右侧竖条：三份在同一个 x 处叠起来）
   → 换成系数基 1、x、x²：同一条曲线，坐标变成 (a₀, a₁, a₂)，另一列数
   → 两列坐标由一个 3×3 矩阵互换；加第四个点，曲线成了三次的，基多了一条（4 维）
   全程不变：曲线经过这几个点；坐标的个数 = 点的个数 = 维数。暂停时可以拖动金点。
   ========================================================= */
(function () {
  'use strict';
  const XS = [-1, 0, 1], X4 = 1.6, XST = 1.4;
  const LB = [x => x * (x - 1) / 2, x => 1 - x * x, x => x * (x + 1) / 2];
  const MB = [() => 1, x => x, x => x * x];
  const Y1 = [1.8, 0.4, 1.2];
  const COL = ['green', 'accent', 'blue'];
  const MAC = ['\\ci', '\\cj', '\\ck'];
  const XMIN = -2.3, XMAX = 2.5, YMIN = -1.5, YMAX = 3.5;
  const tn = v => LA.fmt(v, 2).replace('−', '-');
  const coef = y => [y[1], (y[2] - y[0]) / 2, (y[0] + y[2]) / 2 - y[1]];
  const peval = (a, x) => { let s = 0; for (let k = a.length - 1; k >= 0; k--) s = s * x + a[k]; return s; };
  const exploring = A => Object.keys(A.over).length > 0;

  function heights(A) {
    let y = Y1.slice();
    if (A.on('weigh')) {
      const u = A.p('weigh', 0.5, 1), env = Math.sin(u * Math.PI);
      y = Y1.map((v, i) => v + 0.6 * Math.sin(u * Math.PI * 2 + i * 2.1) * env);
    }
    return y.map((v, i) => A.param('y' + i, v));
  }
  /** 第四个点的高度：从二次曲线上的值出发，往下挪 */
  function h4(A, y) {
    const base = peval(coef(y), X4);
    return A.param('y3', base - 1.8 * (A.reached('count') ? A.e('count', 0.55, 0.8) : 0));
  }
  const show4 = A => A.reached('count') && (A.p('count') > 0.42 || (exploring(A) && A.p('count') > 0.3));

  Book.film('dim', {
    after: 'lagrange', id: 'film', title: '长镜头：数一数维数',
    intro: [
      '这一幕是一段**长镜头**：三条拉格朗日基曲线一条一条画出来，各管一个点；然后给三个点各定一个高度，看曲线怎样由基曲线"按高度加权、再相加"得到；最后换成系数基，看同一条曲线的另一列坐标。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或点下面的任意一步跳过去；暂停时可以上下拖动金色的点。',
    ],
    outro: [
      '两组基、两列坐标，个数都是 3：三个高度，或者三个系数。添一个点，曲线就能多弯一次，坐标也多一个数——次数 ≤ n 的多项式是 $n+1$ 维的。',
    ],
    film: {
      title: '数一数维数',
      aspect: 0.7,
      legend: [['green', '第 1 个基'], ['accent', '第 2 个'], ['blue', '第 3 个'], ['violet', '第 4 个'], ['gold', '曲线 $p$']],
      plot: { xmin: XMIN, xmax: XMAX, ymin: YMIN, ymax: YMAX, grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false },
      steps: [
        { id: 'one', dur: 11, title: '一条基曲线', tex: '\\ci{L_0(x)}=\\tfrac12\\,x(x-1)',
          say: [[0, '先在横轴上定下三个点：$x=-1,\\ 0,\\ 1$。'], [0.18, '第一条基曲线 $L_0$：一条抛物线。'], [0.55, '它在 $x=-1$ 处等于 1，在另外两个点处都等于 0。']] },
        { id: 'three', dur: 13, title: '各管一个点', tex: 'L_i(x_j)=\\begin{cases}1,&i=j\\\\0,&i\\ne j\\end{cases}',
          say: [[0, '$L_1$：在 0 处等于 1，在 $\\pm1$ 处等于 0。'], [0.27, '$L_2$：在 1 处等于 1，在 $-1$、0 处等于 0。'], [0.6, '每个点上，恰好有一条基曲线是 1，其余都是 0——就像 $\\hat\\imath,\\hat\\jmath,\\hat k$ 各管一个坐标。']] },
        { id: 'weigh', dur: 16, title: '按高度加权，再相加', tex: '\\cx{p}=y_0\\,\\ci{L_0}+y_1\\,\\cj{L_1}+y_2\\,\\ck{L_2}',
          say: [[0, '给三个点各定一个高度 $y_0,y_1,y_2$。'], [0.15, '每条基曲线乘上自己那个点的高度：$y_i L_i$ 在自己的点上正好是 $y_i$。'], [0.35, '三条加起来，就是过这三个点的那条抛物线 $p$。右边的竖条：在同一个 $x$ 处，三份叠起来正好到 $p$。'], [0.55, '高度变，曲线跟着变；它始终是三条基曲线的加权和。**三个高度就是 $p$ 的坐标。**']] },
        { id: 'mono', dur: 16, title: '换成系数基', tex: '\\cx{p}=a_0\\cdot\\ci{1}+a_1\\,\\cj{x}+a_2\\,\\ck{x^2}',
          say: [[0, '同一条曲线，换一组基：$1,\\ x,\\ x^2$。'], [0.2, '一条水平线 $a_0$、一条直线 $a_1x$、一条抛物线 $a_2x^2$。'], [0.5, '三份相加还是 $p$——曲线一点没变，坐标却成了另一列数 $(a_0,a_1,a_2)$。']] },
        { id: 'count', dur: 14, title: '两列坐标，一样多', tex: '\\begin{bmatrix}y_0\\\\y_1\\\\y_2\\end{bmatrix}=\\begin{bmatrix}1&-1&1\\\\1&0&0\\\\1&1&1\\end{bmatrix}\\begin{bmatrix}a_0\\\\a_1\\\\a_2\\end{bmatrix}',
          say: [[0, '两列坐标由一个 $3\\times3$ 矩阵互换：$y_i=p(x_i)$。换基只换数，不换个数。'], [0.42, '添第四个点：它先落在曲线上。'], [0.55, '把它挪开，二次曲线过不去了，曲线成了三次的——基多了一条：**4 个点，4 维**。']] },
      ],
      camera(p) { p.camera(XMIN, XMAX, YMIN, YMAX); },
      draw(p, A) {
        const c = Theme.c, ex = exploring(A), y = heights(A), a = coef(y);
        const T0 = XMIN, T1 = XMAX;
        /* 三个节点 */
        const kN = A.e('one', 0, 0.12);
        XS.forEach((x, i) => {
          p.dot(x, 0, { color: c.ink2, r: 3.2, alpha: kN, glow: false });
          p.tex('xn' + i, 'x_' + i, x, 0, { dy: 16, size: 13, color: 'muted', alpha: kN });
        });
        /* 拉格朗日基曲线：画出来 → 按高度伸缩 → 淡下去 */
        const reveal = [A.e('one', 0.12, 0.5), A.e('three', 0, 0.3), A.e('three', 0.27, 0.57)];
        const sc = ex ? 1 : (A.reached('weigh') ? A.e('weigh', 0.15, 0.45) : 0);
        const fadeL = A.reached('mono') ? 1 - 0.85 * (ex ? 1 : A.e('mono', 0, 0.2)) : 1;
        LB.forEach((f, i) => {
          const r = A.reached('weigh') ? 1 : reveal[i];
          if (r <= 0) return;
          const k = 1 + (y[i] - 1) * sc;
          p.fn(x => k * f(x), { from: T0, to: T0 + (T1 - T0) * r, color: c[COL[i]], width: A.reached('weigh') ? 2 : 2.8, alpha: fadeL * (A.reached('weigh') ? 0.85 : 1) });
        });
        /* 各管一个点：1 和 0 的标记 */
        const mk = [A.vis('one', 'one') * A.e('one', 0.5, 0.62), 0, 0];
        const mkAll = A.on('three') ? A.e('three', 0.57, 0.7) : 0;
        LB.forEach((f, i) => {
          const al = i === 0 ? Math.max(mk[0] * (A.on('one') ? 1 : 0), mkAll) : mkAll;
          if (al <= 0) return;
          XS.forEach((x, j) => {
            const v = i === j ? 1 : 0;
            p.dot(x, v, { color: c[COL[i]], r: i === j ? 5 : 3.2, alpha: al });
            if (i === j) p.tex('one' + i, MAC[i] + '{1}', x, 1, { dx: -12, dy: -12, size: 14, alpha: al });
          });
          if (i === 0 && A.on('one')) [1, 2].forEach(j => p.tex('z' + j, '\\ci{0}', XS[j], 0, { dx: 12, dy: -12, size: 14, alpha: al }));
        });
        /* 金点与金色曲线 */
        const rise = ex ? 1 : (A.reached('weigh') ? A.e('weigh', 0, 0.18) : 0);
        const kSum = ex ? 1 : (A.reached('weigh') ? A.e('weigh', 0.33, 0.48) : 0);
        let cub = null, y4 = null;
        if (show4(A)) {
          y4 = h4(A, y);
          cub = LA.solve([...XS, X4].map(x => [1, x, x * x, x * x * x]), [...y, y4]);
        }
        if (kSum > 0) p.fn(x => (cub ? peval(cub, x) : peval(a, x)), { color: c.gold, width: 3.4, alpha: kSum });
        if (rise > 0) XS.forEach((x, i) => p.dot(x, rise * y[i], { color: c.gold, r: 5.5, alpha: Math.min(1, rise * 3) }));
        if (cub) {
          const k4 = ex ? 1 : A.e('count', 0.42, 0.52);
          p.dot(X4, 0, { color: c.ink2, r: 3.2, alpha: k4, glow: false });
          p.tex('x3', 'x_3', X4, 0, { dy: 16, size: 13, color: 'muted', alpha: k4 });
          p.dot(X4, y4, { color: c.gold, r: 5.5, alpha: k4 });
          const kL3 = ex ? 1 : A.e('count', 0.7, 0.85);
          const L3 = x => XS.reduce((r, xj) => r * (x - xj) / (X4 - xj), 1);
          if (kL3 > 0) p.fn(L3, { color: c.violet, width: 2.4, alpha: kL3 * 0.9 });
          if (kL3 > 0) p.tex('L3', '\\cb{L_3}', X4 + 0.1, 1.15, { size: 14, alpha: kL3, bg: true, ax: 0 });
        }
        /* 系数基的三份 */
        const inMono = A.reached('mono');
        const fadeM = A.reached('count') ? 1 - 0.85 * (ex ? 1 : A.e('count', 0, 0.2)) : 1;
        const mRev = [0, 1, 2].map(i => (ex ? 1 : A.e('mono', 0.15 + 0.12 * i, 0.3 + 0.12 * i)));
        if (inMono) MB.forEach((f, i) => { if (mRev[i] > 0) p.fn(x => a[i] * f(x), { from: T0, to: T0 + (T1 - T0) * mRev[i], color: c[COL[i]], width: 2.2, alpha: fadeM * 0.9, dash: [7, 5] }); });
        /* 竖条：在 x = XST 处把三份叠起来 */
        const stackL = A.on('weigh') && !ex ? A.e('weigh', 0.38, 0.5) : 0;
        const stackM = A.on('mono') && !ex ? A.e('mono', 0.55, 0.68) : 0;
        [[stackL, LB.map((f, i) => y[i] * f(XST))], [stackM, MB.map((f, i) => a[i] * f(XST))]].forEach(([al, parts], s) => {
          if (al <= 0) return;
          let base = 0;
          parts.forEach((v, i) => {
            const xx = XST + (i - 1) * 0.09;
            p.seg(xx, base, xx, base + v, { color: c[COL[i]], width: 5, alpha: al, cap: 'butt' });
            if (i < 2) p.seg(xx, base + v, xx + 0.09, base + v, { color: c.ink2, width: 1, alpha: al * 0.7, glow: false });
            base += v;
          });
          p.dot(XST + 0.09, base, { color: c.gold, r: 4, alpha: al });
          p.tex('stk', 'x=' + XST, XST, 0, { dy: 14, size: 12, color: 'muted', alpha: al });
        });
        /* 读数 */
        const hudL = ex ? (A.reached('weigh') ? 1 : 0) : (A.reached('weigh') ? A.e('weigh', 0.45, 0.6) * (A.on('mono') ? 1 - A.e('mono', 0, 0.15) : 1) : 0);
        const hudM = ex ? (A.reached('mono') ? 1 : 0) : (A.reached('mono') ? A.e('mono', 0.5, 0.65) : 0);
        const both = A.reached('count');
        const tup = v => '(' + v.map(x => LA.fmt(x, 2)).join(', ') + ')';
        if (cub) {
          Film.hud(p, [['拉格朗日坐标：4 个高度', tup([...y, y4]), 'gold']], { x: 16, y: 12 });
          Film.hud(p, [['系数坐标：4 个系数', tup(cub), 'gold']], { x: 16, y: 12, right: true });
          p.labelPx('4 个点 → 次数 ≤ 3 → 4 维', p.W / 2, p.H - 18, { align: 'center', size: 13, color: c.violet, bg: true, alpha: ex ? 1 : A.e('count', 0.6, 0.72) });
        } else {
          if (hudL > 0 || both) Film.hud(p, [['拉格朗日坐标 (y₀, y₁, y₂)', tup(y), 'gold']], { alpha: both ? 1 : hudL, x: 16, y: 12 });
          if (hudM > 0) Film.hud(p, [['系数坐标 (a₀, a₁, a₂)', tup(a), 'gold']], { alpha: hudM, x: 16, y: 12, right: true });
        }
        /* 底部公式 */
        let eq = null, eqA = 0;
        if (A.on('weigh') || (ex && A.reached('weigh') && !A.reached('mono'))) { eq = '\\cx{p}=' + y.map((v, i) => tn(v) + MAC[i] + '{L_' + i + '}').join('+').replace(/\+-/g, '-'); eqA = ex ? 1 : A.e('weigh', 0.45, 0.58); }
        else if (A.on('mono') || (ex && A.reached('mono') && !A.reached('count'))) { eq = '\\cx{p}=' + a.map((v, i) => tn(v) + MAC[i] + '{' + ['1', 'x', 'x^2'][i] + '}').join('+').replace(/\+-/g, '-').replace(/\{1\}/, '{\\cdot1}'); eqA = ex ? 1 : A.e('mono', 0.5, 0.62); }
        else if (A.reached('count') && !cub) { eq = '\\cx{\\vec y}=V\\,\\cx{\\vec a},\\quad V=\\begin{bmatrix}1&-1&1\\\\1&0&0\\\\1&1&1\\end{bmatrix}'; eqA = ex ? 1 : A.e('count', 0.05, 0.18) * (1 - A.e('count', 0.36, 0.42)); }
        if (eq && eqA > 0) p.texPx('eq', eq, p.W / 2, p.H - 14, { ay: 1, size: 15, bg: true, alpha: eqA });
      },
      handles: [0, 1, 2].map(i => ({
        param: 'y' + i, color: 'gold',
        get: A => [XS[i], heights(A)[i]],
        set: (x, yy) => U.clamp(Math.round(yy * 20) / 20, -1.2, 3.2),
        hidden: A => !A.reached('weigh'),
      })).concat([{
        param: 'y3', color: 'gold',
        get: A => [X4, h4(A, heights(A))],
        set: (x, yy) => U.clamp(Math.round(yy * 20) / 20, -1.2, 3.2),
        hidden: A => !show4(A),
      }]),
    },
  });
})();
