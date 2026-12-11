/* =========================================================
   长镜头 · 卷二第四章 —— 伸缩的数轴
   2x·e^{-x²} 切成细条 → x 轴像橡皮筋一样拉成 u 轴（u = x²）：每条宽乘 2x、高除以 2x，面积不变
   → 细条的顶端落在 e^{-u} 上，切得越细贴得越紧 → 原函数 −e^{-u}：面积 = 1 − e^{-4}
   → 两幅画面上下摆开：f(g(x))·g′(x)·dx = f(u)·du
   ========================================================= */
(function () {
  'use strict';
  const E = Math.exp;
  const g = x => x * x, dg = x => 2 * x;
  const f = u => E(-u);
  const h = x => f(g(x)) * dg(x);                                   // 2x·e^{-x²}
  const XS = (x, s) => (1 - s) * x + s * g(x);                       // 伸缩到进度 s 时，点 x 被搬到哪里
  const dXS = (x, s) => (1 - s) + s * dg(x);                         // 那里的伸缩倍数
  const yS = (x, s) => (s > 1 - 1e-9 ? f(g(x)) : h(x) / dXS(x, s));  // 面积不变：高度除以伸缩倍数
  const EXACT = 1 - E(-4);
  const N0 = 16, K = 9;                                              // 细条数；盯住的那一条（x ∈ [1.125, 1.25]）
  const Y1 = 1.46;                                                   // 最后一步：上方 x 画面的基线
  const VIEW = { xmin: -0.36, xmax: 4.52, ymin: -0.36, ymax: 1.3 };
  const VIEW2 = { xmin: -0.36, xmax: 4.52, ymin: -0.36, ymax: 2.66 };
  const fx = (x, d) => U.fmt(x, d, { fixed: true });

  function strips(n, s) {
    const dx = 2 / n, out = [];
    out.sum = 0;
    for (let i = 0; i < n; i++) {
      const x0 = i * dx, x1 = x0 + dx, m = x0 + dx / 2, A = h(m) * dx, X0 = XS(x0, s), X1 = XS(x1, s);
      out.push({ x0, x1, m, A, X0, X1, w: X1 - X0, H: A / (X1 - X0) });
      out.sum += A;
    }
    return out;
  }
  const sTimeline = A => (A.reached('land') ? 1 : A.reached('stretch') ? A.e('stretch', 0.12, 0.84, U.sine) : 0);
  const sNow = A => A.param('s', sTimeline(A));
  /** 第三步：16 → 32 → 64 → 128 条 */
  const nNow = A => (!A.reached('land') || A.reached('antideriv') ? N0 : N0 * Math.pow(2, Math.min(3, Math.floor(A.p('land', 0.34, 0.92) * 4))));
  /** 朱色那一条的透明度 */
  function hlA(A) {
    if (A.reached('general')) return A.e('general', 0.5, 0.62);
    if (A.reached('antideriv')) return 0;
    if (A.reached('land')) return 1 - A.e('land', 0.18, 0.3);
    if (A.reached('stretch')) return A.e('stretch', 0.02, 0.1);
    return 0;
  }
  const hud = (p, rows, alpha) => Film.hud(p, rows, { row: true, alpha, gap: Math.min(126, (p.W - 30) / rows.length), x: 18, y: 12, size: p.W < 480 ? 12.5 : 14.5 });

  /**
   * 一幅"细条画面"：基线 y0，伸缩进度 s，n 条细条。
   * o: { key, y0, s, n, alpha, stripA(i), hl, to（曲线画到 x 的哪里）, fill, labels: 'auto' | 'u' }
   */
  function picture(p, o) {
    const c = Theme.c, y0 = o.y0, s = o.s, S = strips(o.n, s);
    const lk = o.labels === 'u' ? 1 : U.smooth((s - 0.3) / 0.4);
    p.group(o.alpha, () => {
      const to = o.to;
      const pts = [];
      for (let i = 0; i <= 260; i++) { const x = to * i / 260; pts.push([XS(x, s), y0 + yS(x, s)]); }
      if (o.fill > 0 && to > 1e-3) p.path([[XS(0, s), y0]].concat(pts, [[XS(to, s), y0]]), { fill: Theme.a('blue', 0.12 * o.fill), stroke: false, close: true });
      S.forEach((q, i) => {
        const a = o.stripA(i);
        if (a <= 0.002) return;
        const hl = i === K && o.n === N0 ? o.hl : 0;
        p.group(a, () => {
          p.rect(q.X0, y0, q.w, q.H, { fill: c.blue, fillAlpha: 0.17, color: c.gold, width: o.n > 40 ? 0.7 : 1, alpha: 0.75, glow: false });
          if (hl > 0) p.rect(q.X0, y0, q.w, q.H, { fill: c.accent, fillAlpha: 0.5 * hl, color: c.accent, width: 1.6, alpha: hl, glow: false });
        });
      });
      if (to > 1e-3) p.path(pts, { color: c.blue, width: 2.4 });
      // 数轴；金色小刻度是橡皮筋上原本等距的记号
      p.arrow(-0.24, y0, 4.44, y0, { color: c.axis, width: 1, head: 7, glow: false });
      p.seg(0, y0, 0, y0 + 1.12, { color: c.axis, width: 1, glow: false });
      for (let j = 1; j < 20; j++) { const X = XS(j / 10, s); p.seg(X, y0 - 0.02, X, y0 + 0.02, { color: c.gold, width: 1, alpha: 0.5, glow: false }); }
      [0.5, 1, 1.5, 2].forEach(x => {
        const X = XS(x, s);
        p.seg(X, y0 - 0.04, X, y0 + 0.04, { color: c.gold, width: 1.3, glow: false });
        p.labelPx(U.fmt(x, 2), p.X(X), p.Y(y0) + 8, { size: 11.5, num: true, color: c.muted, align: 'center', base: 'top', alpha: 1 - lk });
        p.labelPx(U.fmt(g(x), 3), p.X(X), p.Y(y0) + 8, { size: 11.5, num: true, color: c.gold, align: 'center', base: 'top', alpha: lk });
      });
      p.tex(o.key + 'x', '\\cx{x}', 4.44, y0, { dy: -22, ax: 1, ay: 1, size: 15, alpha: 1 - lk });
      p.tex(o.key + 'u', '\\cx{u}=\\cx{x}^2', 4.44, y0, { dy: -22, ax: 1, ay: 1, size: 15, alpha: lk });
    });
    return S;
  }

  Book.film('antideriv', {
    after: 'stretch', id: 'film', title: '长镜头：伸缩的数轴',
    intro: [
      '这一段**长镜头**从 $2x\\,\\mathrm e^{-x^2}$ 的细条出发，把 $x$ 轴拉成 $u$ 轴，一直算到 $1-\\mathrm e^{-4}$。点击画面可以暂停；第二步暂停时，拖动右端的金色圆点，可以自己拉这根"橡皮筋"。',
    ],
    outro: [
      '整段动画里，面积的读数从来没有变过。换元换掉的只是"尺子"，面积还是那块面积。',
    ],
    film: {
      title: '换元：数轴伸缩，面积不变',
      aspect: 0.62,
      legend: [['blue', '面积'], ['gold', '$x\\to u$'], ['accent', '盯住的一条'], ['violet', '原函数']],
      plot: { grid: false, axes: false },
      steps: [
        { id: 'slice', dur: 12, title: '切成细条', tex: '\\int_0^2\\cf{2x\\,\\mathrm e^{-x^2}}\\,\\cx{dx}\\;\\approx\\;\\sum\\cf{2x\\,\\mathrm e^{-x^2}}\\,\\cx{\\Delta x}',
          say: ['这是 $2x\\,\\mathrm e^{-x^2}$：钟形曲线多乘了一个 $2x$。', '把 $[0,2]$ 下的面积切成 16 条细条，每条宽 $\\Delta x=0.125$，高取中点的值。'] },
        { id: 'stretch', dur: 18, title: '把 $x$ 轴拉成 $u$ 轴', tex: '\\cx{du}=2x\\,\\cx{dx},\\qquad \\dfrac{\\cf{2x\\,\\mathrm e^{-x^2}}}{2x}=\\cf{\\mathrm e^{-u}}',
          say: ['把 $x$ 轴当成一根橡皮筋：每个点 $x$ 被搬到 $u=x^2$。', '盯住朱色的这一条：它的宽度被拉长了 $2x$ 倍……', '……高度就缩小 $2x$ 倍。宽乘高，面积一点没变。', '每一条都这样变：左边的被压窄、变高，右边的被拉宽、变矮，总面积的读数始终不动。'] },
        { id: 'land', dur: 13, title: '落在 $\\mathrm e^{-u}$ 上', tex: '\\int_0^2\\cf{2x\\,\\mathrm e^{-x^2}}\\,\\cx{dx}=\\int_0^4\\cf{\\mathrm e^{-u}}\\,\\cx{du}',
          say: ['拉完以后，每条细条的顶端都落在同一条曲线上：$\\mathrm e^{-u}$。', '切得越细，贴得越紧：细条之和逼近 $\\mathrm e^{-u}$ 在 $[0,4]$ 下的面积。'] },
        { id: 'antideriv', dur: 13, title: '原函数 $-\\mathrm e^{-u}$', tex: '\\int_0^4\\cf{\\mathrm e^{-u}}\\,\\cx{du}=\\Big[\\cv{-\\mathrm e^{-u}}\\Big]_0^4=1-\\mathrm e^{-4}',
          say: ['$\\mathrm e^{-u}$ 在表里，它的原函数是 $-\\mathrm e^{-u}$。', '一条竖线扫过去，紫色曲线记下扫过的面积：$1-\\mathrm e^{-u}$。', '扫到 $u=4$：面积是 $1-\\mathrm e^{-4}\\approx0.98168$。'] },
        { id: 'general', dur: 16, title: '一般的换元', tex: "\\int\\cf{f(g(x))\\,g'(x)}\\,\\cx{dx}=\\int\\cf{f(u)}\\,\\cx{du}",
          say: ['把两幅画面上下摆开：上面是 $x$ 的世界，下面是 $u$ 的世界。', '金线把每条细条的边从 $x$ 送到 $u=x^2$：同一条细条，换了一把尺子。', "换成任何 $u=g(x)$ 都一样：宽乘 $g'(x)$，高除以 $g'(x)$。正着读是链式法则，倒着读就是换元。"] },
      ],
      camera(p, A) {
        const v = Film.lerpView(VIEW, VIEW2, A.reached('general') ? A.e('general', 0, 0.3, U.sine) : 0);
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        const c = Theme.c;
        const s = sNow(A), n = nNow(A), gen = A.reached('general');
        const appear = A.reached('stretch') ? 1 : A.p('slice', 0.42, 0.92);
        const fade = gen ? A.e('general', 0, 0.12) : A.reached('antideriv') ? 1 - A.e('antideriv', 0, 0.16) : 1;
        const stripA = i => Math.min(fade, U.clamp((appear * n - i) * 1.4, 0, 1));
        const to = A.reached('stretch') ? 2 : 2 * A.e('slice', 0.02, 0.34, U.sine);
        const fill = A.reached('stretch') ? 1 : A.e('slice', 0.2, 0.46);
        const hl = hlA(A);
        const fs = U.clamp(p.W / 42, 11.5, 15);

        /* 最后一步：一份拷贝从下方升起、缩回成 x 的画面 */
        const rise = gen ? A.e('general', 0.1, 0.48, U.sine) : 0;
        if (rise > 0) {
          const link = A.e('general', 0.44, 0.6);
          if (link > 0) {
            for (let i = 0; i <= N0; i++) {
              const x = 2 * i / N0;
              p.seg(XS(x, 1 - rise), Y1 * rise, g(x), 0, { color: c.gold, width: 1, alpha: link * (i % 4 === 0 ? 0.5 : 0.24), dash: [3, 4], glow: false });
            }
          }
          picture(p, { key: 't', y0: Y1 * rise, s: 1 - rise, n: N0, alpha: U.smooth(rise / 0.15), stripA: () => 1, hl, to: 2, fill: 1, labels: 'auto' });
        }

        /* 主画面 */
        const S = picture(p, { key: 'm', y0: 0, s, n, alpha: A.vis('slice', 'general', 0.8), stripA, hl, to, fill, labels: gen ? 'u' : 'auto' });

        /* 第一步：读数逐条累加 */
        if (!A.reached('stretch')) {
          let sum = 0;
          S.forEach((q, i) => { if (appear * n - i >= 0.5) sum += q.A; });
          hud(p, [['细条数 n', String(N0), 'gold'], ['细条面积之和', fx(sum, 5), 'blue']], A.e('slice', 0.4, 0.5));
          p.tex('lh', '\\cf{y=2x\\,\\mathrm e^{-x^2}}', 1.0, 0.95, { ax: 0, size: fs, alpha: A.e('slice', 0.25, 0.4) });
          // 右半边空着（细条稍后要被拉到那里）：先放这一步的式子
          p.tex('ls', '\\int_0^2\\cf{2x\\,\\mathrm e^{-x^2}}\\,\\cx{dx}\\;\\approx\\;\\sum_{i=1}^{16}\\cf{2x_i\\,\\mathrm e^{-x_i^2}}\\,\\cx{\\Delta x}', 3.3, 0.5, { size: fs + 1, alpha: A.e('slice', 0.55, 0.7) });
        }
        if (A.on('stretch')) p.tex('ls', '\\int_0^2\\cf{2x\\,\\mathrm e^{-x^2}}\\,\\cx{dx}\\;\\approx\\;\\sum_{i=1}^{16}\\cf{2x_i\\,\\mathrm e^{-x_i^2}}\\,\\cx{\\Delta x}', 3.3, 0.5, { size: fs + 1, alpha: 1 - A.e('stretch', 0, 0.1) });

        /* 第二步：盯住一条，宽乘 2x、高除以 2x */
        if (A.reached('stretch') && !A.reached('antideriv') && !gen) {
          const q = S[K], lk = U.smooth((s - 0.3) / 0.4), yb = -0.2, a = hl;
          if (n === N0 && a > 0) {
            p.group(a, () => {
              p.seg(q.X0, yb, q.X1, yb, { color: c.gold, width: 1.6, glow: false });
              p.seg(q.X0, yb - 0.03, q.X0, yb + 0.03, { color: c.gold, width: 1.4, glow: false });
              p.seg(q.X1, yb - 0.03, q.X1, yb + 0.03, { color: c.gold, width: 1.4, glow: false });
            });
            p.tex('w0', '\\cx{dx}', (q.X0 + q.X1) / 2, yb, { dy: 14, size: fs, alpha: a * (1 - lk) });
            p.tex('w1', '\\cx{du}=2x\\,\\cx{dx}', (q.X0 + q.X1) / 2, yb, { dy: 14, size: fs, alpha: a * lk });
            p.tex('h0', '\\cf{2x\\,\\mathrm e^{-x^2}}', q.X1, q.H, { dx: 8, dy: -4, ax: 0, ay: 1, size: fs, bg: true, alpha: a * (1 - lk) });
            p.tex('h1', '\\cf{\\mathrm e^{-u}}', q.X1, q.H, { dx: 8, dy: -4, ax: 0, ay: 1, size: fs, bg: true, alpha: a * lk });
          }
          if (!A.reached('land')) {
            hud(p, [['这一条的宽', fx(q.w, 4), 'gold'], ['这一条的高', fx(q.H, 4), 'blue'], ['宽 × 高', fx(q.A, 5), 'accent'], ['细条面积之和', fx(S.sum, 5), 'blue']], A.vis('stretch', 'stretch', 0.6, 0.5));
          }
        }

        /* 第三步：e^{-u}，切得越细贴得越紧 */
        if (A.reached('land') && !gen) {
          const la = A.vis('land', 'antideriv', 0.8, 0.6);
          p.tex('le', '\\cf{y=\\mathrm e^{-u}}', 0.52, 0.95, { ax: 0, size: fs, alpha: la });
          if (!A.reached('antideriv')) {
            hud(p, [['细条数 n', String(n), 'gold'], ['细条面积之和', fx(S.sum, 5), 'blue'], ['1 − e⁻⁴', fx(EXACT, 5), 'violet']], A.vis('land', 'land', 0.6, 0.5));
          }
        }

        /* 第四步：扫过去，紫色记下面积 1 − e^{-u} */
        if (A.reached('antideriv') && !gen) {
          const us = 4 * A.e('antideriv', 0.12, 0.8, U.sine), Au = 1 - f(us);
          p.shade(f, 0, us, { fill: Theme.a('blue', .3) });
          p.fn(u => 1 - f(u), { from: 0, to: Math.max(1e-3, us), color: c.violet, width: 2.6 });
          p.seg(us, 0, us, Math.max(f(us), Au) + 0.06, { color: c.accent, width: 2 });
          p.dot(us, Au, { color: c.violet, r: 4.5 });
          p.tex('lA', '\\cv{A(u)=1-\\mathrm e^{-u}}', 2.3, 0.7, { ax: 0, size: fs, alpha: A.e('antideriv', 0.3, 0.42) });
          p.tex('lend', '\\cv{1-\\mathrm e^{-4}\\approx' + fx(EXACT, 5) + '}', 4.05, Au, { dx: -4, dy: -12, ax: 1, ay: 1, size: fs, bg: true, alpha: A.e('antideriv', 0.82, 0.92) });
          hud(p, [['u', fx(us, 2), 'gold'], ['扫过的面积', fx(Au, 5), 'violet']], A.vis('antideriv', 'antideriv', 0.6, 0.4));
        }

        /* 第五步：上下两个世界，同一块面积 */
        if (gen) {
          const la = A.e('general', 0.6, 0.72);
          p.tex('gt', "\\int_0^2\\cf{f(g(x))\\,g'(x)}\\,\\cx{dx}", 3.15, Y1 + 0.55, { size: fs + 1, alpha: la });
          p.tex('gb', '\\int_0^4\\cf{f(u)}\\,\\cx{du}', 3.15, 0.6, { size: fs + 1, alpha: la });
          p.tex('geq', '\\Big\\Updownarrow\\ \\text{同一块面积}', 3.15, (Y1 + 1.15) / 2, { size: fs - 1, color: 'muted', alpha: la });
          p.texPx('gf', "\\cf{f(g(x))\\,g'(x)}\\,\\cx{dx}\\;=\\;\\cf{f(u)}\\,\\cx{du}", p.W / 2, 24, { size: fs + 5, bg: true, alpha: A.e('general', 0.84, 0.95) });
        }
      },
      handles: [
        { param: 's', color: 'gold', hidden: A => !A.on('stretch'),
          get: A => [XS(2, sNow(A)), 0],
          set: x => U.clamp((x - 2) / 2, 0, 1) },
      ],
    },
  });
})();
