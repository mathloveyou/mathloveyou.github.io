/* =========================================================
   长镜头 · 第六章 —— 生长的长方形 · 三条数轴
   乘法法则：长方形多出两条细边和一个小角，Δx→0 时小角消失得更快
   链式法则：数轴被 g 拉伸、再被 f 拉伸，伸缩倍数相乘
   ========================================================= */
(function () {
  'use strict';
  const f = x => 0.9 + 0.55 * x, df = () => 0.55;
  const g = x => 0.6 + 0.35 * x * x, dg = x => 0.7 * x;
  const X1 = 1.0, DX0 = 0.6;
  const G = x => 0.5 * x * x + 0.3, dG = x => x;        // u = g(x)
  const Fu = u => 0.5 * u * u, dFu = u => u;           // y = f(u)
  const LX = 1.9, LU = 0.95, LY = 0;                    // 三条数轴的高度
  const RECT = { xmin: -0.95, xmax: 2.95, ymin: -0.8, ymax: 2.05 };
  const LINES = { xmin: -1.05, xmax: 3.45, ymin: -0.55, ymax: 2.7 };

  const dxNow = A => A.param('dx', A.reached('shrink') ? U.loglerp(DX0, 0.02, A.e('shrink', 0.06, 0.82, U.sine)) : DX0);
  const xChain = A => (A.reached('stretch') ? 1.45 : A.reached('chain') ? U.lerp(0.55, 1.45, A.e('chain', 0.45, 0.95, U.sine)) : 0.55);
  const dxChain = A => (A.reached('stretch') ? U.loglerp(0.32, 0.01, A.e('stretch', 0.05, 0.75, U.sine)) : 0.32);
  const dHandle = A => A.reached('grow') && !A.reached('rule') && A.e('grow', 0.2, 0.4) >= 1;

  Book.film('rules', {
    after: 'chain', id: 'film', title: '长镜头：生长的长方形，伸缩的数轴',
    intro: [
      '两条最重要的求导法则，都能"看"出来。这段**长镜头**先让一个长方形慢慢长大，再让三条数轴彼此拉伸。',
      '前半段暂停时，可以拖动金色的点改变 $\\Delta x$。',
    ],
    outro: ['两条法则的共同点：真正起作用的是"一阶小量"，二阶小量（角上的小块、拉伸的弯曲）在极限里统统消失。'],
    film: {
      title: '乘法法则与链式法则',
      aspect: 0.62,
      legend: [['blue', '$f$'], ['violet', '$g$'], ['gold', '$\\Delta x$'], ['green', '变化率']],
      plot: { equal: true },
      steps: [
        { id: 'rect', dur: 6, title: '一个长方形', tex: '\\text{面积}=\\cf{f(x)}\\,\\cv{g(x)}',
          say: '宽是 $f(x)$，高是 $g(x)$，面积就是它们的乘积 $f(x)\\,g(x)$。' },
        { id: 'grow', dur: 12, title: '让 $x$ 多走一点', tex: '\\Delta(fg)=\\cv{g}\\,\\cf{\\Delta f}+\\cf{f}\\,\\cv{\\Delta g}+\\cx{\\Delta f\\,\\Delta g}',
          say: ['让 $x$ 多走一小步 $\\Delta x$：宽多了 $\\Delta f$，高多了 $\\Delta g$。', '面积多出三块：右边一条 $g\\,\\Delta f$，上边一条 $f\\,\\Delta g$，还有角上一小块 $\\Delta f\\,\\Delta g$。'] },
        { id: 'shrink', dur: 14, title: '让 $\\Delta x\\to0$', tex: '\\dfrac{\\Delta(fg)}{\\cx{\\Delta x}}=\\cv{g}\\dfrac{\\cf{\\Delta f}}{\\cx{\\Delta x}}+\\cf{f}\\dfrac{\\cv{\\Delta g}}{\\cx{\\Delta x}}+\\cx{\\Delta f\\,\\dfrac{\\Delta g}{\\Delta x}}',
          say: ['让 $\\Delta x$ 越来越小。两条细边的面积和 $\\Delta x$ 成正比……', '……角上那块却是 $\\Delta x^2$ 级别：除以 $\\Delta x$ 之后，它仍然趋于 $0$。'] },
        { id: 'rule', dur: 7, title: '乘法法则', tex: "(\\cf{f}\\cv{g})'=\\cf{f'}\\cv{g}+\\cf{f}\\cv{g'}",
          say: "于是 $(fg)'=f'g+fg'$：两条细边，各贡献一项。" },
        { id: 'chain', dur: 13, title: '三条数轴', tex: '\\cx{x}\\;\\xrightarrow{\\;g\\;}\\;\\cv{u}\\;\\xrightarrow{\\;f\\;}\\;\\cf{y}',
          say: ['换一个问题：$x$ 先经过 $g$ 变成 $u$，再经过 $f$ 变成 $y$。', '把每个函数想成数轴之间的变换：点沿着细线，从一条数轴走到下一条。', '有的地方被拉开，有的地方被压紧。'] },
        { id: 'stretch', dur: 13, title: '伸缩倍数相乘', tex: "(\\cf{f}\\circ\\cv{g})'(x)=\\cd{f'(u)}\\cdot\\cd{g'(x)}",
          say: ['盯住一小段 $\\Delta x$：它先被拉伸约 $g\'(x)$ 倍，再被拉伸约 $f\'(u)$ 倍。', '$\\Delta x$ 越小，这两个倍数越准。总的伸缩，就是两者之积。'] },
      ],
      camera(p, A) {
        const v = Film.lerpView(RECT, LINES, A.e('chain', 0, 0.16));
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        const C = Theme.c;
        /* ---------- 乘法法则 ---------- */
        const rA = A.vis('rect', 'rule', 0.8, 0.9);
        if (rA > 0) p.group(rA, () => {
          const x = X1, dx = dxNow(A);
          const F0 = f(x), G0 = g(x), F1 = f(x + dx), G1 = g(x + dx);
          const grow = A.reached('grow') ? A.e('grow', 0.05, 0.4) : 0;
          const F1g = U.lerp(F0, F1, grow), G1g = U.lerp(G0, G1, grow);
          const dr = A.e('rect', 0.05, 0.5, U.sine);
          // x 数轴
          Film.axisH(p, -0.5, -0.1, 2.5, { label: '\\cx{x}', key: 'axr' });
          Film.ticksX(p, -0.5, [0, 1, 2], {});
          p.seg(x, -0.5, x + dx * grow, -0.5, { color: C.gold, width: 4, cap: 'butt', alpha: grow });
          p.dot(x, -0.5, { color: C.gold, r: 4.5 });
          // 主体
          p.rect(0, 0, F0 * dr, G0 * dr, { fill: Theme.a(C.ink, .07), color: C.ink2, width: 1.4, glow: false });
          p.seg(0, 0, F0 * dr, 0, { color: C.blue, width: 3 });
          p.seg(0, 0, 0, G0 * dr, { color: C.violet, width: 3 });
          p.tex('fx', '\\cf{f(x)}', F0 / 2, 0, { dy: 14, ay: 0, size: 15, alpha: dr });
          p.tex('gx', '\\cv{g(x)}', 0, G0 / 2, { dx: -10, ax: 1, size: 15, alpha: dr });
          p.tex('fg', 'f(x)\\,g(x)', F0 / 2, G0 / 2, { size: 16, color: 'ink2', alpha: dr * (1 - grow * 0.5) });
          if (grow > 0) {
            p.rect(F0, 0, F1g - F0, G0, { fill: Theme.a('blue', .32), color: C.blue, width: 1, glow: false });
            p.rect(0, G0, F0, G1g - G0, { fill: Theme.a('violet', .32), color: C.violet, width: 1, glow: false });
            p.rect(F0, G0, F1g - F0, G1g - G0, { fill: Theme.a('gold', .5), color: C.gold, width: 1, glow: false });
            p.seg(F0, 0, F1g, 0, { color: C.blue, width: 3 });
            p.seg(0, G0, 0, G1g, { color: C.violet, width: 3 });
            const wpx = p.sx(F1g - F0), hpx = p.sy(G1g - G0);
            p.tex('g_df', '\\cv{g}\\,\\cf{\\Delta f}', (F0 + F1g) / 2, G0 / 2, { size: 13, alpha: U.smooth((wpx - 44) / 16) });
            p.tex('f_dg', '\\cf{f}\\,\\cv{\\Delta g}', F0 / 2, (G0 + G1g) / 2, { size: 13, alpha: U.smooth((hpx - 18) / 10) });
            p.tex('df_dg', '\\cx{\\Delta f\\Delta g}', F1g, G1g, { dx: 6, dy: -6, ax: 0, ay: 1, size: 12, alpha: U.smooth((wpx - 14) / 10) });
            p.tex('dfl', '\\cf{\\Delta f}', (F0 + F1g) / 2, 0, { dy: 14, ay: 0, size: 13, alpha: U.smooth((wpx - 26) / 12) });
            p.tex('dgl', '\\cv{\\Delta g}', 0, (G0 + G1g) / 2, { dx: -8, ax: 1, size: 13, alpha: U.smooth((hpx - 16) / 10) });
          }
          if (A.reached('shrink') || A.reached('grow')) {
            const dfv = F1 - F0, dgv = G1 - G0;
            Film.hud(p, [
              ['Δx', U.fmt(dx, 3, { fixed: true }), 'gold'],
              ['g·Δf / Δx', U.fmt(G0 * dfv / dx, 3, { fixed: true }), 'blue'],
              ['f·Δg / Δx', U.fmt(F0 * dgv / dx, 3, { fixed: true }), 'violet'],
              ['Δf·Δg / Δx', U.fmt(dfv * dgv / dx, 3, { fixed: true }), 'gold'],
            ], { alpha: grow, right: true, x: 18, y: 14, size: 14 });
          }
        });
        if (A.reached('rule')) {
          const k = A.vis('rule', 'rule', 0.6, 0.9);
          p.texPx('rule', "(\\cf{f}\\cv{g})'=\\cf{f'}\\cv{g}+\\cf{f}\\cv{g'}", p.W * 0.5, p.H * 0.16, { size: 26, alpha: k, bg: true });
          p.texPx('ruleN', '= ' + U.fmt(df(X1) * g(X1), 3) + ' + ' + U.fmt(f(X1) * dg(X1), 3) + ' = ' + U.fmt(df(X1) * g(X1) + f(X1) * dg(X1), 3), p.W * 0.5, p.H * 0.16 + 36, { size: 15, color: 'muted', alpha: k * 0.9, bg: true });
        }

        /* ---------- 链式法则 ---------- */
        const cA = A.reached('chain') ? A.e('chain', 0.08, 0.22) : 0;
        if (cA > 0) p.group(cA, () => {
          for (const [y, lab, key] of [[LX, '\\cx{x}', 'lx'], [LU, '\\cv{u=g(x)}', 'lu'], [LY, '\\cf{y=f(u)}', 'ly']]) {
            p.arrow(-0.15, y, 3.2, y, { color: C.axis, width: 1, head: 7, glow: false });
            Film.ticksX(p, y, [0, 1, 2, 3], {});
            p.tex(key, lab, -0.25, y, { ax: 1, size: 15 });
          }
          // 细线：整条数轴怎样被搬运、拉伸
          const thr = A.e('chain', 0.18, 0.45);
          for (let i = 0; i <= 20; i++) {
            const x = 0.1 * i, u = G(x), y = Fu(u);
            if (u > 3.15 || y > 3.15) continue;
            const a1 = thr * (i % 5 === 0 ? 0.5 : 0.22);
            p.seg(x, LX, u, LU, { color: C.violet, width: 1, alpha: a1, glow: false });
            p.seg(u, LU, y, LY, { color: C.blue, width: 1, alpha: a1, glow: false });
            // 沿着细线滑动的点
            const ph = (A.T * 0.35 + i * 0.037) % 1;
            const s1 = U.clamp(ph * 2, 0, 1), s2 = U.clamp(ph * 2 - 1, 0, 1);
            const px = s2 > 0 ? U.lerp(u, y, U.smooth(s2)) : U.lerp(x, u, U.smooth(s1));
            const py = s2 > 0 ? U.lerp(LU, LY, U.smooth(s2)) : U.lerp(LX, LU, U.smooth(s1));
            p.dot(px, py, { color: s2 > 0 ? C.blue : C.violet, r: 2.2, ring: 0, glow: false, alpha: thr * 0.7 * (A.reached('stretch') ? 1 - A.e('stretch', 0, 0.2) : 1) });
          }
          // 一小段 Δx 的旅程
          const segA = A.e('chain', 0.4, 0.55);
          if (segA > 0) {
            const x = xChain(A), dx = dxChain(A);
            const a = x, b = x + dx, ua = G(a), ub = G(b), ya = Fu(ua), yb = Fu(ub);
            p.poly([[a, LX], [b, LX], [ub, LU], [ua, LU]], { fill: Theme.a('violet', .14), stroke: false });
            p.poly([[ua, LU], [ub, LU], [yb, LY], [ya, LY]], { fill: Theme.a('blue', .14), stroke: false });
            p.seg(a, LX, b, LX, { color: C.gold, width: 5, cap: 'butt', alpha: segA });
            p.seg(ua, LU, ub, LU, { color: C.violet, width: 5, cap: 'butt', alpha: segA });
            p.seg(ya, LY, yb, LY, { color: C.blue, width: 5, cap: 'butt', alpha: segA });
            const k1 = (ub - ua) / dx, k2 = (yb - ya) / (ub - ua);
            const tight = A.reached('stretch') ? A.e('stretch', 0.62, 0.8) : 0;
            p.label('×' + U.fmt(k1, 2, { fixed: true }), Math.max(b, ub) + 0.12, (LX + LU) / 2, { mono: true, size: 13, color: C.green, alpha: segA, bg: true });
            p.label('×' + U.fmt(k2, 2, { fixed: true }), Math.max(ub, yb) + 0.12, (LU + LY) / 2, { mono: true, size: 13, color: C.green, alpha: segA, bg: true });
            p.tex('k1l', "\\approx \\cd{g'(x)}", Math.max(b, ub) + 0.12, (LX + LU) / 2, { dx: 58, ax: 0, size: 14, alpha: segA * tight });
            p.tex('k2l', "\\approx \\cd{f'(u)}", Math.max(ub, yb) + 0.12, (LU + LY) / 2, { dx: 58, ax: 0, size: 14, alpha: segA * tight });
            Film.hud(p, [
              ['Δu / Δx', U.fmt(k1, 3, { fixed: true }), 'violet'],
              ['Δy / Δu', U.fmt(k2, 3, { fixed: true }), 'blue'],
              ['Δy / Δx  = 两者之积', U.fmt(k1 * k2, 3, { fixed: true }), 'green'],
            ], { alpha: segA, row: true, gap: 104, y: 12, size: 14 });
            if (tight > 0) p.labelPx("g′(x)·f′(u) = " + U.fmt(dG(x), 2, { fixed: true }) + ' × ' + U.fmt(dFu(G(x)), 3, { fixed: true }) + ' = ' + U.fmt(dG(x) * dFu(G(x)), 3, { fixed: true }),
              18, 66, { mono: true, size: 12.5, align: 'left', color: C.green, alpha: segA * tight, bg: true });
          }
        });
      },
      handles: [
        { param: 'dx', color: 'gold', hidden: A => !dHandle(A),
          get: A => [X1 + dxNow(A), -0.5],
          set: x => U.clamp(x - X1, 0.01, 1.2) },
      ],
    },
  });
})();
