/* =========================================================
   长镜头 · 第三章 —— 放大、割线与导函数
   放大到直 → 割线 → h→0 → 切点扫过整条曲线 → 导函数浮现 → 读懂导函数
   ========================================================= */
(function () {
  'use strict';
  const f = x => x * x * x / 5 - x + 0.3;
  const df = x => 0.6 * x * x - 1;
  const X0 = 1.55, H0 = 0.95;
  const OF = 1.85, OD = -1.6;            // 双栏时 f、f′ 两个面板的纵向位置
  const CRIT = Math.sqrt(1 / 0.6);       // f′=0 处
  const ZMAX = 360;
  const SINGLE = { xmin: -2.9, xmax: 2.9, ymin: -1.75, ymax: 2.25 };
  const DOUBLE = { xmin: -2.75, xmax: 2.75, ymin: -2.95, ymax: 3.4 };

  const zoomK = A => A.e('zoom', 0.06, 0.8, U.sine) * (1 - A.e('secant', 0, 0.32, U.sine));
  const hNow = A => A.param('h', A.reached('limit') ? U.loglerp(H0, 0.002, A.e('limit', 0.04, 0.8, U.sine)) : H0);
  const sweepB = A => A.p('sweep', 0.22, 0.97);
  function xTimeline(A) {
    if (!A.reached('sweep')) return X0;
    const b = sweepB(A);
    if (b > 0) return U.lerp(-2.4, 2.4, U.sine(b));
    return U.lerp(X0, -2.4, A.e('sweep', 0.04, 0.2, U.sine));
  }
  const xP = A => A.param('x', xTimeline(A));
  function trailTo(A) {
    if (!A.reached('sweep')) return null;
    if (A.past('sweep')) return 2.4;
    const b = sweepB(A);
    return b > 0 ? U.lerp(-2.4, 2.4, U.sine(b)) : null;
  }
  const qHandle = A => A.reached('secant') && !A.reached('sweep') && A.e('secant', 0.3, 0.55) > 0.95;
  const pHandle = A => A.reached('sweep') && A.e('sweep', 0, 0.12) >= 1;

  Book.film('tangent', {
    after: 'derivfn', id: 'film', title: '长镜头：从一点的陡峭，到导函数',
    intro: [
      '这一幕是一段**长镜头**：不剪辑，一口气看完从「这一点有多陡」到「导函数」的全过程。',
      '它会自己播放。你可以随时**点击画面暂停**，拖动时间轴来回看，或者点下面任意一步直接跳过去。暂停的时候，带光晕的点可以用手拖。',
    ],
    outro: [
      '颜色在整段动画里始终不变：{f|蓝}是函数，{t|朱}是割线与切线，{x|金}是增量 $h$，{d|绿}是导数。正文里的公式也用同样的颜色。',
    ],
    film: {
      title: '放大、割线与导函数',
      aspect: 0.74,
      legend: [['blue', '$f$'], ['accent', '切线'], ['gold', '$h$'], ['green', "$f'$"]],
      plot: { grid: true, gridAlpha: 0 },
      steps: [
        { id: 'curve', dur: 6, title: '一段山路', tex: '\\cf{y=f(x)=\\tfrac15x^3-x+0.3}',
          say: '这是一段山路的剖面，高度是 $y=f(x)$。问题很简单：在某一点，它到底有多陡？' },
        { id: 'zoom', dur: 13, title: '放大，再放大', tex: '\\text{局部}\\;\\approx\\;\\text{直线}',
          say: ['对准点 $P$，把画面不断放大。', '放大几十倍、几百倍之后，弯曲几乎看不出来了——光滑的曲线，在局部就是一条直线。', '这条"看不出弯"的直线有确定的斜率：它就是 $P$ 点的陡峭程度。'] },
        { id: 'secant', dur: 11, title: '割线：两点定一条直线', tex: '\\text{割线斜率}=\\dfrac{\\ct{\\Delta y}}{\\cx{h}}=\\dfrac{f(x_0+\\cx{h})-f(x_0)}{\\cx{h}}',
          say: ['退回原来的大小。在 $P$ 右边再取一点 $Q$，横向相距 $h$。', '过 $P$、$Q$ 的直线叫割线。它的斜率 $\\Delta y/h$ 只要两个点就能算出来。'] },
        { id: 'limit', dur: 13, title: '让 $h\\to0$', tex: "\\cd{f'(x_0)}=\\lim_{\\cx{h}\\to0}\\dfrac{f(x_0+\\cx{h})-f(x_0)}{\\cx{h}}",
          say: ['现在让 $h$ 越来越小：$Q$ 沿着曲线滑向 $P$。', '割线跟着转动，斜率的读数越来越稳定……', '$h\\to0$ 时，割线停在一个极限位置——切线。它的斜率，就是导数 $f\'(x_0)$。'] },
        { id: 'sweep', dur: 21, title: '让切点走起来', tex: "\\cd{f'(x)}=\\text{切线在 }x\\text{ 处的斜率}",
          say: ['让切点 $P$ 动起来。', '每到一个位置，就把那里的切线斜率，记成下方面板里的一个高度。', '$P$ 走完整段山路，这些高度连成了一条新的曲线——导函数 $f\'(x)$。'] },
        { id: 'read', dur: 13, title: '读懂导函数', tex: "\\cd{f'}>0\\;\\Rightarrow\\;\\cf{f}\\nearrow\\qquad \\cd{f'}<0\\;\\Rightarrow\\;\\cf{f}\\searrow",
          say: ['山顶和谷底，切线是水平的，所以导函数恰好在这里穿过 $0$。', '上坡时导函数为正，下坡时为负：$f\'$ 记下的，正是 $f$ 在每一处的走势。'] },
      ],
      camera(p, A) {
        const k = zoomK(A), z = Math.pow(ZMAX, k);
        let v = Film.lerpView(SINGLE, DOUBLE, A.e('sweep', 0, 0.12));
        if (z > 1.0001) {
          const hw = (SINGLE.xmax - SINGLE.xmin) / 2 / z, hh = (SINGLE.ymax - SINGLE.ymin) / 2 / z;
          const c0 = [(SINGLE.xmin + SINGLE.xmax) / 2, (SINGLE.ymin + SINGLE.ymax) / 2];
          const m = U.smooth(Math.min(1, k * 3));
          v = Film.view(U.lerp(c0[0], X0, m), U.lerp(c0[1], f(X0), m), hw, hh);
        }
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
        p.o.gridAlpha = 0.9 * A.vis('curve', 'limit', 1.5, 1.2);
      },
      draw(p, A) {
        const C = Theme.c;
        const dbl = A.e('sweep', 0, 0.12);
        const offF = OF * dbl;
        const F = x => f(x) + offF;
        const k = zoomK(A), z = Math.pow(ZMAX, k);
        const zoomA = U.smooth((k - 0.02) / 0.1);
        const lo = U.lerp(-3, -2.5, dbl), hi = U.lerp(3, 2.5, dbl);

        /* 坐标轴 */
        const axA = A.vis('curve', 'read', 1.2) * (1 - zoomA);
        Film.axisH(p, offF, U.lerp(-2.85, -2.65, dbl), U.lerp(2.85, 2.65, dbl), { alpha: axA, label: 'x', key: 'axf' });
        Film.axisV(p, 0, U.lerp(-1.7, OF - 0.95, dbl), U.lerp(2.2, OF + 1.45, dbl), { alpha: axA, label: 'y', key: 'ayf' });
        if (dbl > 0) {
          Film.axisH(p, OD, -2.65, 2.65, { alpha: dbl, label: 'x', key: 'axd' });
          Film.axisV(p, 0, OD - 1.2, OD + 2.75, { alpha: dbl, label: "\\cd{f'}", key: 'ayd' });
          p.labelPx('导函数', 18, p.Y(OD + 2.55), { size: 11.5, color: C.muted, alpha: dbl });
          p.labelPx('原函数', 18, p.Y(OF + 1.32), { size: 11.5, color: C.muted, alpha: dbl });
        }

        /* 读懂：符号区间（画在曲线下面） */
        if (A.reached('read')) {
          const a2 = A.e('read', 0.32, 0.55);
          const g = { g: () => OD };
          p.group(a2, () => {
            p.shade(t => df(t) + OD, -2.4, -CRIT, Object.assign({ fill: Theme.a('green', .16) }, g));
            p.shade(t => df(t) + OD, -CRIT, CRIT, Object.assign({ fill: Theme.a('accent', .14) }, g));
            p.shade(t => df(t) + OD, CRIT, 2.4, Object.assign({ fill: Theme.a('green', .16) }, g));
          });
          p.tex('s1', "\\cd{f'}>0", -1.95, OD + 0.55, { size: 14, alpha: a2 });
          p.tex('s2', "\\cd{f'}<0", 0, OD - 0.45, { size: 14, alpha: a2 });
          p.tex('s3', "\\cd{f'}>0", 1.95, OD + 0.55, { size: 14, alpha: a2 });
          p.label('上坡', -1.95, F(-1.95) + 0.42, { align: 'center', size: 12.5, color: C.ink2, alpha: a2, serif: true });
          p.label('下坡', 0.15, F(0.15) + 0.4, { align: 'center', size: 12.5, color: C.ink2, alpha: a2, serif: true });
          p.label('上坡', 1.95, F(1.95) + 0.42, { align: 'center', size: 12.5, color: C.ink2, alpha: a2, serif: true });
        }

        /* 曲线 */
        const drawTo = U.lerp(lo, hi, A.e('curve', 0.04, 0.85, U.sine));
        p.fn(F, { from: lo, to: drawTo, color: C.blue, width: 2.6 });
        p.tex('lf', '\\cf{y=f(x)}', -2.25, F(-2.25), { dx: -6, dy: -18, ax: .5, ay: 1, size: 15, alpha: axA * A.e('curve', 0.6, 1) * (1 - dbl) });

        /* 放大 */
        if (zoomA > 0) {
          Film.hud(p, [['放大倍数', '×' + (z < 10 ? z.toFixed(1) : Math.round(z))]], { alpha: zoomA });
          Film.scaleBar(p, { alpha: zoomA });
          const tA = U.smooth((k - 0.72) / 0.18) * (1 - A.e('secant', 0, 0.12));
          p.line(X0, f(X0), df(X0), { color: C.accent, width: 1.3, dash: [6, 7], alpha: tA * .8 });
        }

        /* 割线与 h→0 */
        const secVis = A.vis('secant', 'limit', 0.8, 0.01);
        if (secVis > 0) {
          const appear = A.e('secant', 0.3, 0.55);
          const h = hNow(A);
          const xq = X0 + h, yp = f(X0), yq = f(xq), m = (yq - yp) / h;
          const blend = A.e('limit', 0.84, 1);
          const a = secVis * appear;
          p.line(X0, yp, m, { color: C.accent, width: 2.2, alpha: a * (1 - blend) });
          const triA = a * (1 - A.e('limit', 0.72, 0.88));
          p.group(triA, () => {
            p.seg(X0, yp, xq, yp, { color: C.gold, width: 2 });
            p.seg(xq, yp, xq, yq, { color: C.accent, width: 2 });
          });
          p.tex('lh', '\\cx{h}', X0 + h / 2, yp, { dy: 14, ay: 0, size: 15, alpha: triA * U.smooth((p.sx(h) - 18) / 20) });
          p.tex('ldy', '\\ct{\\Delta y}', xq, yp + (yq - yp) * 0.38, { dx: -9, ax: 1, size: 15, alpha: triA * U.smooth((p.sy(yq - yp) - 30) / 20) * U.smooth((p.sx(h) - 46) / 20) });
          if (!qHandle(A)) p.dot(xq, yq, { color: C.gold, r: 5.5, alpha: a });
          p.tex('lq', 'Q', xq, yq, { dx: 12, dy: -14, ax: 0, color: 'gold', size: 16, alpha: a * U.smooth((p.sx(h) - 14) / 20) });
          Film.hud(p, [['h', U.fmt(h, 4, { fixed: true }), 'gold'], ['割线斜率 Δy / h', U.fmt(m, 4, { fixed: true }), 'accent']], { alpha: a, row: true, gap: 150 });
          if (blend > 0) Film.hud(p, [["导数 f′(x₀)", U.fmt(df(X0), 4, { fixed: true }), 'green']], { alpha: blend, y: 62 });
        }

        /* 切线（极限位置），之后随切点移动 */
        const tanA = Math.max(A.e('limit', 0.8, 0.98), A.reached('sweep') ? 1 : 0);
        const x = A.reached('sweep') ? xP(A) : X0;
        if (tanA > 0) p.line(x, F(x), df(x), { color: C.accent, width: 2.2, alpha: tanA, px: U.lerp(1200, 150, dbl) });

        /* 导函数面板 */
        if (dbl > 0) {
          const y = df(x) + OD;
          p.seg(x, F(x), x, y, { color: C.axis, width: 1, dash: [3, 5], alpha: dbl * .9 });
          const tt = trailTo(A);
          if (tt != null) p.fn(t => df(t) + OD, { from: -2.4, to: Math.max(-2.399, tt), color: C.green, width: 2.6 });
          p.seg(x, OD, x, y, { color: C.green, width: 2, alpha: .5 * dbl, glow: false });
          p.dot(x, y, { color: C.green, r: 5, alpha: dbl });
          // 数值跟着对象走：上方是切线斜率，下方是同一个数画成的高度
          // 切线两侧的空白象限：斜率为正时左上、右下空着；为负时右上、左下空着
          const m = df(x), side = x > 0.6 ? -1 : 1;
          let lx = m >= 0 ? 1 : -1;
          if (x > 1.9) lx = -1; else if (x < -1.9) lx = 1;
          const val = U.fmt(m, 2, { fixed: true });
          p.label('斜率 ' + val, x, F(x), { dx: lx * 16, dy: 20, align: lx > 0 ? 'left' : 'right', mono: true, size: 12.5, color: C.accent, bg: true, alpha: dbl });
          p.label(val, x, y, { dx: side * 14, dy: 0, align: side > 0 ? 'left' : 'right', mono: true, size: 12.5, color: C.green, bg: true, alpha: dbl });
          p.tex('ld', "\\cd{f'(x)}", -2.05, df(-2.05) + OD, { dx: 14, dy: 0, ax: 0, ay: .5, size: 15, alpha: dbl * U.smooth(((tt == null ? -9 : tt) + 1.6) / 0.3) });
        }

        /* 读懂：驻点 */
        if (A.reached('read')) {
          const a1 = A.e('read', 0, 0.25);
          for (const c of [-CRIT, CRIT]) {
            p.seg(c, F(c) + 0.3, c, OD - 0.5, { color: C.violet, width: 1.2, dash: [4, 5], alpha: a1 });
            p.circle(c, F(c), 0.07, { color: C.violet, width: 1.6, alpha: a1 });
            p.circle(c, OD, 0.07, { color: C.violet, width: 1.6, alpha: a1 });
          }
          p.label('山顶', -CRIT, F(-CRIT), { dx: -12, dy: -12, align: 'right', size: 12.5, color: C.violet, alpha: a1, serif: true });
          p.label('谷底', CRIT, F(CRIT), { dx: 12, dy: 14, align: 'left', size: 12.5, color: C.violet, alpha: a1, serif: true });
        }

        /* 切点 P */
        const pA = A.vis('zoom', 'read', 0.6);
        if (!pHandle(A)) p.dot(x, F(x), { color: C.accent, r: 5.5, alpha: pA });
        const pRight = dbl > 0 && df(x) < 0 && x < 1.9;
        p.tex('lp', 'P', x, F(x), { dx: pRight ? 12 : -12, dy: -15, ax: pRight ? 0 : 1, color: 'accent', size: 16, alpha: pA });
      },
      handles: [
        { param: 'h', color: 'gold', hidden: A => !qHandle(A),
          get: A => { const h = hNow(A); return [X0 + h, f(X0 + h)]; },
          set: x => U.clamp(x - X0, 0.003, 1.2) },
        { param: 'x', color: 'accent', hidden: A => !pHandle(A),
          get: A => { const x = xP(A); return [x, f(x) + OF]; },
          set: x => U.clamp(x, -2.4, 2.4) },
      ],
    },
  });
})();
