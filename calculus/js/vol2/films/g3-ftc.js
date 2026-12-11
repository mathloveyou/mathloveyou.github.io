/* =========================================================
   长镜头 · 卷二第三章 —— 扫过的面积
   竖线扫过，面积累计成紫色的 A(x) → 盯住一条细条：横向拉近、h→0，ΔA/h→f(x)
   → 切线的"竖升"搬到上面，与蓝色高度并排 → 处处相等：A′ 的图像与 f 重合
   → 原函数整体上下平移，F(b)−F(a) 纹丝不动，正好等于蓝色面积
   ========================================================= */
(function () {
  'use strict';
  const f = x => 0.55 + 0.33 * Math.sin(2.1 * x - 0.9) + 0.09 * x;
  const Fp = x => 0.55 * x - 0.33 / 2.1 * Math.cos(2.1 * x - 0.9) + 0.045 * x * x;   // f 的一个原函数
  const XA = 0.35, XB = 3.45, X0 = 2.0, X2 = 1.05;
  const Acc = x => Fp(x) - Fp(XA);                 // 面积函数 A(x)=∫_a^x f(t)dt
  const AREA = V2.simpson(f, XA, XB, 600);         // 蓝色面积：数值积分，与 F(b)−F(a) 对照
  const OT = 2.95;                                 // 上面板（f）的基线
  const fT = x => OT + f(x);
  const V0 = { xmin: -0.3, xmax: 4.9, ymin: -0.62, ymax: 4.25 };
  const H0 = 0.85, H1 = 0.006, F0 = f(X0);
  const CAMP = 0.34, DX = 0.034;
  const dslope = (F, x, e = 1e-4) => (F(x + e) - F(x - e)) / (2 * e);
  const fx4 = v => U.fmt(v, 4, { fixed: true });
  const fmtH = h => U.fmt(h, h >= 0.1 ? 2 : h >= 0.01 ? 3 : 4, { fixed: true });
  const sgn = v => (v >= 0 ? '+' : '') + U.fmt(v, 2, { fixed: true });

  /** 特写：细条 [X0, X0+h] 始终占画面同样的宽度；竖直方向只看上面板 */
  const closeup = h => ({ xmin: X0 - 1.6 * h, xmax: X0 + 2.6 * h, ymin: OT - 0.2 * F0, ymax: OT + 1.55 * F0 });
  /** 两个视窗之间缩放：宽、高按对数插值，焦点 (px, py) 在画面上的相对位置线性插值 */
  function zoomLerp(a, b, t, px, py) {
    const wa = a.xmax - a.xmin, wb = b.xmax - b.xmin, ha = a.ymax - a.ymin, hb = b.ymax - b.ymin;
    const w = U.loglerp(wa, wb, t), h = U.loglerp(ha, hb, t);
    const rx = U.lerp((px - a.xmin) / wa, (px - b.xmin) / wb, t), ry = U.lerp((py - a.ymin) / ha, (py - b.ymin) / hb, t);
    return { xmin: px - rx * w, xmax: px - rx * w + w, ymin: py - ry * h, ymax: py - ry * h + h };
  }

  /* ---------- 时间轴上的几个量 ---------- */
  const hNow = A => (A.reached('strip') ? U.loglerp(H0, H1, A.e('strip', 0.3, 0.86, U.sine)) : H0);
  /** 特写程度：0 全景，1 特写 */
  const closeK = A => (A.on('strip') ? A.e('strip', 0.1, 0.28, U.sine) : A.on('bars') ? 1 - A.e('bars', 0, 0.16, U.sine) : 0);
  function xLine(A) {
    if (!A.reached('strip')) return U.lerp(XA, XB, A.e('sweep', 0.1, 0.88, U.sine));
    if (!A.reached('bars')) return U.lerp(XB, X0, A.e('strip', 0, 0.1, U.sine));
    if (!A.reached('match')) return U.lerp(X0, X2, A.e('bars', 0.74, 0.98, U.sine));
    if (!A.reached('ftc2')) {
      if (A.p('match', 0.12, 0.9) > 0) return U.lerp(XA, XB, A.e('match', 0.12, 0.9, U.sine));
      return U.lerp(X2, XA, A.e('match', 0, 0.1, U.sine));
    }
    return XB;
  }
  const xNow = A => A.param('x', xLine(A));
  const cNow = A => A.param('C', A.reached('ftc2') ? CAMP * Math.sin(2 * Math.PI * A.p('ftc2', 0.2, 0.86)) : 0);
  const xHandle = A => (A.on('sweep') && A.p('sweep') > 0.12) || (A.on('bars') && A.p('bars') > 0.64) || A.on('match');

  Book.film('ftc', {
    after: 'slope', id: 'film', title: '长镜头：扫过的面积',
    intro: [
      '这一幕是一段**长镜头**：一口气看完从"扫过的面积"到"基本定理"的全过程。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去；暂停时，带光晕的点可以用手拖。',
    ],
    outro: [
      '颜色从头到尾不变：{f|蓝}是被积函数和它下面的面积，{x|金}是 $x$ 和细条的宽 $h$，{t|朱}是扫动的竖线和细条，{v|紫}是面积函数与原函数，{d|绿}是斜率。',
    ],
    film: {
      title: '扫过的面积',
      aspect: 0.72,
      legend: [['blue', '$f$'], ['accent', '细条'], ['violet', '$A(x)$'], ['green', '斜率']],
      steps: [
        { id: 'sweep', dur: 15, title: '扫过的面积', tex: '\\cv{A(\\cx{x})}=\\int_a^{\\cx{x}}\\cf{f(t)}\\,dt',
          say: ['一条朱色竖线从 $a$ 出发，向右扫。', '它身后的面积一路累计；把每一刻的面积记成下方的高度——', '就描出了紫色的面积函数 $A(x)$。'] },
        { id: 'strip', dur: 16, title: '盯住一条细条', tex: '\\frac{\\ct{\\Delta A}}{\\cx{h}}\\;\\to\\;\\cf{f(x)}',
          say: [[0, '停在 $x$。右端点再往前挪 $h$，面积多出一条细条 $\\Delta A$。'], [0.3, '把镜头横向拉近，跟着 $h$ 一起缩小：细条的顶越来越平。'], [0.66, '它越来越像一个高 $f(x)$、宽 $h$ 的矩形，所以 $\\Delta A/h\\to f(x)$。']] },
        { id: 'bars', dur: 13, title: '斜率与高度', tex: "\\cd{A'(x)}=\\cf{f(x)}",
          say: [[0, '回到全景，在紫色曲线上过 $x$ 作切线。'], [0.22, '横走 1，竖升多少？这段绿色的升高，就是切线的斜率。'], [0.4, '把它搬到上面，和蓝色的高度并排——一样高。'], [0.72, '换一个 $x$：两根柱子一起变，仍然一样高。']] },
        { id: 'match', dur: 16, title: '处处如此', tex: "\\cd{A'}=\\cf{f}",
          say: [[0, "让 $x$ 从头走到尾，绿色柱顶一路留下脚印——"], [0.42, "它描出的是 $A'$ 的图像，和蓝色的 $f$ 完全重合。"], [0.78, '面积函数的导数，就是原来的函数。']] },
        { id: 'ftc2', dur: 15, title: '两个高度之差', tex: '\\int_a^b\\cf{f(x)}\\,dx=\\cv{F(b)}-\\cv{F(a)}',
          say: [[0, '导数等于 $f$ 的函数不止一个：把紫色曲线整体上下平移，斜率处处不变。'], [0.4, '$F(a)$、$F(b)$ 都在变，它们的差却纹丝不动——'], [0.72, '正好等于蓝色的面积。求面积，只要找一个原函数，减一下。']] },
      ],
      camera(p, A) {
        let v = V0;
        if (A.on('strip')) v = zoomLerp(V0, closeup(hNow(A)), A.e('strip', 0.1, 0.28, U.sine), X0, OT + 0.5 * F0);
        else if (A.on('bars')) v = zoomLerp(closeup(H1), V0, A.e('bars', 0, 0.16, U.sine), X0, OT + 0.5 * F0);
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        const c = Theme.c;
        const x = xNow(A), h = hNow(A), Cc = cNow(A);
        const close = closeK(A), wide = 1 - close;
        const intro = A.e('sweep', 0, 0.08);
        const swept = A.reached('strip');
        const inFtc = A.reached('ftc2') ? A.e('ftc2', 0, 0.14) : 0;
        const matchA = A.reached('match') ? A.vis('match', 'match', 0.5, 1.0) : 0;
        const G = t => Acc(t) + Cc;                // 紫色曲线：第五步起整体上下平移

        /* 坐标轴 */
        const axA = intro * wide;
        Film.axisH(p, OT, -0.15, 3.95, { alpha: axA, label: 'x', key: 'axT' });
        Film.axisV(p, 0, OT - 0.1, OT + 1.2, { alpha: axA, label: '\\cf{f}', key: 'ayT' });
        Film.axisH(p, 0, -0.15, 3.95, { alpha: axA, label: 'x', key: 'axB' });
        Film.axisV(p, 0, -0.52, 2.78, { alpha: axA, label: inFtc > 0.5 ? '\\cv{F}' : '\\cv{A}', key: 'ayB' });
        for (const [k2, xx, s] of [['ta', XA, 'a'], ['tb', XB, 'b']]) {
          p.tex(k2 + 'T', s, xx, OT, { dy: 6, ay: 0, color: 'muted', size: 14, alpha: axA });
          p.tex(k2 + 'B', s, xx, 0, { dy: 6, ay: 0, color: 'muted', size: 14, alpha: axA });
        }

        /* 上面板：扫过的面积 */
        const shadeTo = A.reached('ftc2') ? XB : x;
        if (shadeTo > XA) p.shade(fT, XA, shadeTo, { g: () => OT, fill: Theme.a('blue', U.lerp(0.22, 0.32, inFtc)) });

        /* 细条与矩形（特写） */
        const stripA = A.on('strip') ? A.e('strip', 0.18, 0.3) : (A.on('bars') ? 1 - A.e('bars', 0.04, 0.16) : 0);
        if (stripA > 0) {
          p.group(stripA, () => {
            p.shade(fT, X0, X0 + h, { g: () => OT, fill: Theme.a('accent', .42) });
            p.rect(X0, OT, h, F0, { color: c.gold, width: 1.5, dash: [6, 5] });
            p.seg(X0, OT, X0 + h, OT, { color: c.gold, width: 3, cap: 'butt' });
          });
          const la = stripA * close;
          p.tex('ldA', '\\ct{\\Delta A}', X0 + h / 2, OT + 0.42 * F0, { size: 19, alpha: la });
          p.tex('lh', '\\cx{h}', X0 + h / 2, OT, { dy: 8, ay: 0, size: 17, alpha: la });
          p.tex('lf0', '\\cf{f(x)}', X0, OT + 0.62 * F0, { dx: -10, ax: 1, size: 17, alpha: la });
        }

        /* 第四步：绿色柱顶的轨迹（画在蓝色曲线下面，重合时像一层光） */
        let trailTo = XA;
        if (matchA > 0) {
          trailTo = A.on('match') ? (A.p('match', 0.12, 0.9) > 0 || A.over.x != null ? x : XA) : XB;
          if (trailTo > XA + 1e-3) p.fn(t => OT + dslope(Acc, t), { from: XA, to: trailTo, color: c.green, width: 10, alpha: 0.5 * matchA, glow: false });
        }

        /* 蓝色曲线 */
        p.fn(fT, { from: 0.15, to: 3.72, color: c.blue, width: 2.6, alpha: intro });
        p.tex('lf', '\\cf{y=f(x)}', 3.72, fT(3.72), { dx: 6, ax: 0, size: 15, alpha: intro * wide });
        // 柱顶的"脚印"：每一个记下的斜率，都恰好落在蓝色曲线上
        if (matchA > 0) {
          for (let i = 0; i < 14; i++) {
            const xi = XA + (i + 0.5) * (XB - XA) / 14;
            if (xi > trailTo) break;
            p.dot(xi, OT + dslope(Acc, xi), { color: c.green, r: 3.2, alpha: matchA });
          }
        }

        /* 扫动的竖线（第一、二步） */
        if (!A.reached('bars')) {
          p.seg(x, OT, x, fT(x), { color: c.accent, width: 2.4, alpha: intro });
          p.seg(x, OT, x, G(x), { color: Theme.a('accent', .4), width: 1, dash: [3, 5], alpha: intro * wide });
        }

        /* 紫色：面积函数 A（第五步起是原函数 F = A + C） */
        const vTo = swept ? XB : x;
        if (vTo > XA + 1e-4) p.fn(G, { from: XA, to: vTo, color: c.violet, width: 2.6, alpha: wide });
        if (inFtc > 0) p.tex('lA', '\\cv{F(x)=A(x)+C}', 1.25, G(1.25), { dx: -12, dy: -6, ax: 1, ay: 1, size: 15, alpha: inFtc });
        else if (!swept) p.tex('lA', '\\cv{A(x)}', x, G(x), { dx: 10, dy: -8, ax: 0, ay: 1, size: 15, alpha: intro * U.smooth((x - XA) / 0.3) });
        else p.tex('lA', '\\cv{A(x)}', XB, G(XB), { dx: 9, dy: -4, ax: 0, ay: 1, size: 15, alpha: wide * (1 - inFtc) });

        /* 第三、四步：切线、斜率三角形、两根并排的柱子 */
        if (A.reached('bars') && !A.reached('ftc2')) {
          const fade = A.reached('match') ? matchA : 1;
          const s = dslope(Acc, x);
          const tA = (A.on('bars') ? A.e('bars', 0.14, 0.24) : 1) * fade;
          p.line(x, G(x), s, { color: c.green, width: 2.2, px: 150, alpha: tA * wide });
          // 斜率三角形：横走 1（金），竖升 s（绿）
          const triA = A.on('bars') ? A.e('bars', 0.24, 0.32) * (1 - A.e('bars', 0.64, 0.72)) : 0;
          if (triA > 0) {
            p.group(triA, () => {
              p.seg(x, G(x), x + 1, G(x), { color: c.gold, width: 2 });
              p.seg(x + 1, G(x), x + 1, G(x) + s, { color: Theme.a('green', .45), width: 1.2, dash: [3, 3] });
            });
            p.tex('l1', '\\cx{1}', x + 0.5, G(x), { dy: 6, ay: 0, size: 15, alpha: triA });
          }
          // 绿色的竖升：从三角形飞到上面板，与蓝色的高度并排
          const riseA = (A.on('bars') ? A.e('bars', 0.28, 0.36) : 1) * fade;
          const fly = A.on('bars') ? A.e('bars', 0.4, 0.6, U.sine) : 1;
          const bx = U.lerp(x + 1, x + DX, fly), by = U.lerp(G(x), OT, fly);
          p.seg(bx, by, bx, by + s, { color: c.green, width: U.lerp(2.6, 5, fly), cap: 'butt', alpha: riseA });
          if (fly < 0.05) p.label('斜率', x + 1, G(x) + s / 2, { dx: 9, size: 12.5, color: c.green, alpha: riseA * (1 - fly * 20) });
          const hbA = (A.on('bars') ? A.e('bars', 0.5, 0.6) : 1) * fade;
          p.seg(x - DX, OT, x - DX, fT(x), { color: c.blue, width: 5, cap: 'butt', alpha: hbA });
          p.tex('lbF', '\\cf{f(x)}', x - DX, fT(x), { dx: -6, dy: -7, ax: 1, ay: 1, size: 14, alpha: hbA });
          p.tex('lbD', "\\cd{A'(x)}", x + DX, OT + s, { dx: 6, dy: -7, ax: 0, ay: 1, size: 14, alpha: riseA * fly });
        }
        // 紫色曲线上的当前点（画在切线之上）
        const dotA = (A.reached('ftc2') ? 0 : A.reached('match') ? matchA : 1) * intro * wide;
        if (dotA > 0) p.dot(x, G(x), { color: c.violet, r: 4.5, alpha: dotA });

        /* 第五步：两个高度之差 */
        if (inFtc > 0) {
          const Fa = G(XA), Fb = G(XB);
          p.group(inFtc, () => {
            p.seg(XA, 0, XA, Fa, { color: Theme.a('violet', .7), width: 1.2, dash: [3, 4] });
            p.seg(XB, 0, XB, Fb, { color: Theme.a('violet', .7), width: 1.2, dash: [3, 4] });
            p.seg(XA, Fa, XB + 0.32, Fa, { color: Theme.a('violet', .5), width: 1, dash: [5, 5] });
            p.seg(XB + 0.12, Fa, XB + 0.12, Fb, { color: c.violet, width: 4.5, cap: 'butt' });
            p.dot(XA, Fa, { color: c.violet, r: 5 });
            p.dot(XB, Fb, { color: c.violet, r: 5 });
          });
          p.seg(XB + 0.24, Fa, XB + 0.24, Fa + AREA, { color: c.blue, width: 4.5, cap: 'butt', alpha: A.e('ftc2', 0.1, 0.2) });
          p.tex('lFa', '\\cv{F(a)}', XA, Fa, { dx: -9, ax: 1, size: 15, alpha: inFtc });
          p.tex('lFb', '\\cv{F(b)}', XB, Fb, { dx: -11, dy: -3, ax: 1, ay: 1, size: 15, alpha: inFtc });
        }

        /* 读数 */
        if (close > 0.01 && stripA > 0) {
          const dA = Acc(X0 + h) - Acc(X0);
          Film.hud(p, [['h', fmtH(h), 'gold'], ['ΔA / h', fx4(dA / h), 'accent'], ['f(x)', fx4(F0), 'blue']], { x: 18, y: p.H - 138, alpha: close * stripA });
        }
        let rows, ha = wide;
        if (!A.reached('bars')) { rows = [['x', U.fmt(x, 2, { fixed: true }), 'gold'], ['A(x) = 扫过的面积', fx4(Acc(x)), 'violet']]; ha *= intro; }
        else if (!A.reached('ftc2')) { rows = [["切线斜率 A′(x)", fx4(dslope(Acc, x)), 'green'], ['曲线高度 f(x)', fx4(f(x)), 'blue']]; ha *= (A.on('bars') ? A.e('bars', 0.16, 0.26) : 1) * (A.reached('match') ? matchA : 1); }
        else { rows = [['蓝色面积', fx4(AREA), 'blue'], ['F(b) − F(a)', fx4(G(XB) - G(XA)), 'violet'], ['C', sgn(Cc), 'violet']]; ha *= inFtc; }
        Film.hud(p, rows, { right: true, x: 18, y: p.H * 0.5, alpha: ha });
      },
      handles: [
        { param: 'x', color: 'gold', hidden: A => !xHandle(A),
          get: A => [xNow(A), OT],
          set: x => U.clamp(x, XA + 0.02, XB) },
        { param: 'C', color: 'violet', hidden: A => !(A.on('ftc2') && A.p('ftc2') > 0.14),
          get: A => [XB, Acc(XB) + cNow(A)],
          set: (x, y) => U.clamp(y - Acc(XB), -0.42, 0.42) },
      ],
    },
  });
})();
