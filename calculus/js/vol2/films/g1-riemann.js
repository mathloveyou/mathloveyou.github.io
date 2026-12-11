/* =========================================================
   长镜头 · 卷二第一章 —— 切得越细
   一条曲线 → 4 个左矩形与朱色的误差小块 → 细条一次次翻倍到 256（n × 误差几乎不变）
   → 换成中点（多出与缺少几乎抵消，n² × 误差几乎不变）→ 阿基米德的三角形填满抛物线弓形
   画面是时间的纯函数；暂停时可以拖动金色的取样点。
   ========================================================= */
(function () {
  'use strict';
  const f = x => 0.6 + 0.22 * x + 0.45 * Math.sin(1.2 * x + 0.2);
  const A0 = 0, B0 = 4;
  const TRUE = V2.simpson(f, A0, B0, 4000);
  const NS = [4, 8, 16, 32, 64, 128, 256];
  const sumAt = (n, th) => { const h = (B0 - A0) / n; let s = 0; for (let i = 0; i < n; i++) s += f(A0 + (i + th) * h); return s * h; };
  const ERR_L = NS.map(n => sumAt(n, 0) - TRUE), ERR_M = NS.map(n => sumAt(n, 0.5) - TRUE);
  const HP = 1.75, par = x => HP * (1 - (x - 2) * (x - 2) / 4);     // 抛物线弓形：底边 [0,4]，顶点 (2, HP)
  const VIEW = { xmin: -0.32, xmax: 4.32, ymin: -0.38, ymax: 2.5 };
  const fx = (x, d) => U.fmt(x, d, { fixed: true });
  const sgn = (x, d) => (x < 0 ? '−' : '+') + U.fmt(Math.abs(x), d, { fixed: true });
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const sup = k => String(k).split('').map(ch => SUP[ch] || ch).join('');
  const sci = x => { if (x === 0) return '0'; const [m, e] = x.toExponential(1).split('e'); return +e >= -2 ? U.sig(x, 2) : m.replace('-', '−') + '×10' + sup(+e); };

  /** 第 id 步 [a,b] 里均匀安排 levels 次翻倍：返回当前层 k 与这一层"裂开"的进度 u */
  function ladder(A, id, a, b, levels) {
    const s = A.p(id, a, b) * levels;
    if (s <= 0) return { k: 0, u: 1 };
    const j = Math.min(levels - 1, Math.floor(s));
    return { k: j + 1, u: U.smooth((s - j) / 0.34) };
  }
  /** 此刻的细条：层 k、裂开进度 u、取样位置 θ（0 左端点，½ 中点）、透明度、矩形升起的进度 */
  function state(A) {
    if (!A.reached('four')) return null;
    if (A.reached('arch')) return { k: 6, u: 1, th: 0.5, alpha: 1 - A.e('arch', 0, 0.08), rise: 1, mid: true };
    if (!A.reached('double')) return { k: 0, u: 1, th: 0, alpha: 1, rise: A.e('four', 0.02, 0.3) };
    if (!A.reached('mid')) { const L = ladder(A, 'double', 0.1, 0.86, 6); return { k: L.k, u: L.u, th: 0, alpha: 1, rise: 1 }; }
    const m = A.p('mid');
    if (m < 0.07) return { k: 6, u: 1, th: 0, alpha: 1 - U.smooth(m / 0.07), rise: 1 };
    if (m < 0.45) return { k: 0, u: 1, th: 0.5 * A.e('mid', 0.14, 0.3), alpha: U.smooth((m - 0.06) / 0.07), rise: 1, mid: m > 0.3 };
    const L = ladder(A, 'mid', 0.45, 0.93, 6);
    return { k: L.k, u: L.u, th: 0.5, alpha: 1, rise: 1, mid: true };
  }
  const nShow = st => (st.k > 0 && st.u < 0.5 ? NS[st.k - 1] : NS[st.k]);
  const thOf = (A, st) => A.param('th', st.th);
  /** 各条的高：从上一层裂开时，新的高从旧的高平滑过渡 */
  function heights(st, th) {
    const n = NS[st.k], h = (B0 - A0) / n, H = new Float64Array(n);
    const pn = st.k > 0 ? NS[st.k - 1] : n, hp = (B0 - A0) / pn;
    for (let i = 0; i < n; i++) {
      const hn = f(A0 + (i + th) * h);
      if (st.u >= 1 || st.k === 0) { H[i] = hn * st.rise; continue; }
      const ho = f(A0 + (Math.floor(i * pn / n) + th) * hp);
      H[i] = (ho + (hn - ho) * st.u) * st.rise;
    }
    return { n, h, H };
  }
  /** 蓝色填充、金色边的矩形，朱色的误差小块；split < 1 时，刚刚裂开的分界线淡入 */
  function drawStrips(p, R, alpha, errA, split) {
    const c = p.ctx, C = Theme.c, { n, h, H } = R, yb = p.Y(0);
    const al = alpha * p.ga;
    if (al <= 0.003) return;
    const shape = i => { const X0 = p.X(A0 + i * h), X1 = p.X(A0 + (i + 1) * h), Y = p.Y(H[i]); c.moveTo(X0, yb); c.lineTo(X0, Y); c.lineTo(X1, Y); c.lineTo(X1, yb); c.closePath(); };
    c.save();
    c.globalAlpha = al;
    c.beginPath(); for (let i = 0; i < n; i++) shape(i);
    c.fillStyle = Theme.a('blue', .2); c.fill();
    if (errA > 0.003) {
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const x0 = A0 + i * h, m = Math.max(2, Math.ceil(p.sx(h) / 3));
        for (let k = 0; k <= m; k++) { const x = x0 + h * k / m; if (k) c.lineTo(p.X(x), p.Y(f(x))); else c.moveTo(p.X(x), p.Y(f(x))); }
        c.lineTo(p.X(x0 + h), p.Y(H[i])); c.lineTo(p.X(x0), p.Y(H[i])); c.closePath();
      }
      c.globalAlpha = al * errA; c.fillStyle = Theme.a('accent', .55); c.fill();
    }
    const pw = p.sx(h), ea = U.clamp((pw - 1.5) / 6, 0, 1) * .9;
    if (ea > 0.01) {
      c.strokeStyle = C.gold; c.lineWidth = pw > 16 ? 1.3 : .9; c.lineCap = 'butt';
      const edges = odd => {
        c.beginPath();
        for (let i = odd ? 1 : 0; i <= n; i += odd ? 2 : 1) {
          if (!odd && split < 1 && i % 2) continue;
          const top = Math.max(i > 0 ? H[i - 1] : 0, i < n ? H[i] : 0), X = p.X(A0 + i * h);
          c.moveTo(X, yb); c.lineTo(X, p.Y(top));
        }
        if (!odd) for (let i = 0; i < n; i++) { const Y = p.Y(H[i]); c.moveTo(p.X(A0 + i * h), Y); c.lineTo(p.X(A0 + (i + 1) * h), Y); }
        c.stroke();
      };
      c.globalAlpha = al * ea; edges(false);
      if (split < 1) { c.globalAlpha = al * ea * U.smooth(split * 3); edges(true); }
    }
    c.restore();
  }
  /** 右上角的小图：误差与 n（都取对数）。左端点的点落在斜率 −1 的线上，中点的落在斜率 −2 的线上 */
  function chart(p, kL, kM, alpha) {
    if (alpha <= 0.003) return;
    const C = Theme.c, W = p.W, H = p.H;
    const cw = Math.min(204, W * 0.36), ch = Math.min(116, H * 0.3), x0 = W - cw - 14, y0 = 14;
    const X = n => x0 + 30 + (Math.log2(n) - 2) / 6 * (cw - 40), Y = e => y0 + 16 + (-Math.log10(Math.abs(e))) / 6 * (ch - 36);
    p.px(g => {
      g.globalAlpha = alpha * p.ga;
      g.strokeStyle = C.axis; g.lineWidth = 1;
      g.beginPath(); g.moveTo(X(4) - 6, y0 + 10); g.lineTo(X(4) - 6, Y(1e-6) + 4); g.lineTo(X(256) + 4, Y(1e-6) + 4); g.stroke();
      const series = (E, k, dash) => {
        if (k < 0) return;
        g.strokeStyle = C.accent; g.lineWidth = 1.6; g.setLineDash(dash ? [4, 3] : []);
        g.beginPath(); for (let j = 0; j <= k; j++) { const px = X(NS[j]), py = Y(E[j]); if (j) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke();
        g.setLineDash([]);
        for (let j = 0; j <= k; j++) {
          g.beginPath(); g.arc(X(NS[j]), Y(E[j]), 3.2, 0, Math.PI * 2);
          if (dash) { g.fillStyle = C.panel; g.fill(); g.strokeStyle = C.accent; g.lineWidth = 1.5; g.stroke(); } else { g.fillStyle = C.accent; g.fill(); }
        }
      };
      series(ERR_L, kL, false);
      series(ERR_M, kM, true);
    });
    const a = alpha;
    p.labelPx('误差（对数刻度）', x0 + 24, y0 + 2, { size: 10.5, color: C.muted, alpha: a, base: 'top' });
    [4, 16, 64, 256].forEach(n => p.labelPx(String(n), X(n), Y(1e-6) + 8, { size: 10.5, num: true, color: C.muted, align: 'center', base: 'top', alpha: a }));
    [-1, -3, -5].forEach(e => p.labelPx('10' + sup(e), X(4) - 10, Y(Math.pow(10, e)), { size: 10.5, num: true, color: C.muted, align: 'right', alpha: a }));
    // 图例放在左下角的空白里（两串点都从左上往右下走）
    const lx = X(4) + 6, key = (y, filled, text) => {
      p.px(g => {
        g.globalAlpha = a * p.ga; g.beginPath(); g.arc(lx, y, 3, 0, Math.PI * 2);
        if (filled) { g.fillStyle = C.accent; g.fill(); } else { g.fillStyle = C.panel; g.fill(); g.strokeStyle = C.accent; g.lineWidth = 1.4; g.stroke(); }
      });
      p.labelPx(text, lx + 8, y, { size: 10.5, color: C.accent, alpha: a });
    };
    if (ch >= 90 && kL >= 0) key(Y(Math.pow(10, -4.5)), true, '左端点 ∝ 1/n');
    if (ch >= 90 && kM >= 0) key(Y(Math.pow(10, -5.4)), false, '中点 ∝ 1/n²');
  }

  Book.film('riemann', {
    after: 'squares', id: 'film', title: '长镜头：切得越细',
    intro: [
      '这一幕是一段**长镜头**：不剪辑，一口气看完"切得越细，越准"——误差到底缩得多快，取在中点为什么特别准，以及两千多年前阿基米德的那一招。',
      '它会自己播放。点击画面可以暂停，拖动时间轴来回看，或者点下面任意一步直接跳过去。暂停时，可以拖动那颗金色的**取样点**：取在每条的哪里最准？',
    ],
    outro: [
      '留意两个"不变"。左端点时，$n\\times$误差几乎不变，所以误差约按 $\\frac1n$ 缩小；中点时，不变的是 $n^2\\times$误差，误差约按 $\\frac1{n^2}$ 缩小——细条翻 10 倍，误差就小 100 倍。',
    ],
    film: {
      title: '切得越细',
      aspect: 0.62,
      legend: [['blue', '$f$ 与面积'], ['gold', '细条'], ['accent', '误差']],
      plot: { grid: false },
      steps: [
        { id: 'curve', dur: 6, title: '一条弯曲的边', tex: '\\cf{y=f(x)},\\quad 0\\le x\\le 4',
          say: [[0, '一条弯曲的边。它下面这块面积有多大？'], [0.55, '没有现成的公式可套，只能一点一点逼近它。']] },
        { id: 'four', dur: 10, title: '切成 4 条', tex: '\\sum_{i=1}^{4}\\cf{f(\\cx{x_i})}\\,\\cx{\\Delta x}\\;\\approx\\;\\text{面积}',
          say: [[0, '先切成 4 条，每条用**左端点**的高度做一个矩形。'], [0.42, '朱色是矩形多出来、缺少的小块：矩形和与真正面积的差，全在这里。']] },
        { id: 'double', dur: 20, title: '一次次翻倍', tex: '\\ct{\\text{误差}}\\approx\\frac{C}{n},\\qquad n\\times\\ct{\\text{误差}}\\approx C',
          say: [[0, '把每一条一分为二：细条翻倍，朱色的小块跟着变小。'], [0.36, '8、16、32……每翻一倍，误差大约减半。'], [0.68, '$n\\times$误差几乎不变：误差约按 $\\frac1n$ 缩小。右上角的点排成了一条直线。']] },
        { id: 'mid', dur: 18, title: '换成中点', tex: "\\ct{\\text{误差}}\\approx\\frac{C'}{n^2},\\qquad n^2\\times\\ct{\\text{误差}}\\approx C'",
          say: [[0, '回到 4 条，这一回把取样点移到每条的**中点**。'], [0.27, '每条上，一边多出一角，一边缺了一角，两块几乎一样大，差不多抵消干净。'], [0.5, '再一次次翻倍：误差缩得快得多。'], [0.74, '这一回不变的是 $n^2\\times$误差：误差约按 $\\frac1{n^2}$ 缩小。']] },
        { id: 'arch', dur: 18, title: '阿基米德的三角形', tex: 'T\\Big(1+\\tfrac14+\\tfrac1{16}+\\cdots\\Big)=\\tfrac43\\,T',
          say: [[0, '两千多年前，阿基米德用的是三角形。'], [0.2, '每一代三角形的总面积，是上一代的 $\\frac14$。'], [0.58, '一代代填下去，面积和逼近 $\\frac43T$。'], [0.86, '矩形也好，三角形也好：切成小块，一块一块加起来，越切越准。']] },
      ],
      camera(p) { p.camera(VIEW.xmin, VIEW.xmax, VIEW.ymin, VIEW.ymax); },
      draw(p, A) {
        const C = Theme.c;
        const st = state(A);
        const archA = A.reached('arch') ? A.e('arch', 0.04, 0.14) : 0;
        const sceneA = A.reached('arch') ? 1 - A.e('arch', 0, 0.08) : 1;

        /* 坐标轴 */
        const axA = A.e('curve', 0, 0.25);
        Film.axisH(p, 0, -0.26, 4.26, { alpha: axA, label: 'x', key: 'ax' });
        Film.axisV(p, 0, -0.3, 2.3, { alpha: axA * sceneA, label: 'y', key: 'ay' });
        Film.ticksX(p, 0, [1, 2, 3, 4], { alpha: axA * sceneA });

        /* 曲线下的面积：先整块亮起，矩形出来后退成淡底 */
        const areaA = A.e('curve', 0.55, 0.95) * (1 - 0.75 * A.e('four', 0.05, 0.35)) * sceneA;
        if (areaA > 0) p.shade(f, A0, B0, { fill: Theme.a('blue', .24 * areaA) });
        p.tex('q', '\\text{面积}=\\;?', 2, 0.55, { size: 20, alpha: A.e('curve', 0.6, 0.9) * (1 - A.e('four', 0, 0.12)) });

        /* 矩形与误差小块 */
        let R = null, th = 0;
        if (st && st.alpha > 0.003) {
          th = thOf(A, st);
          R = heights(st, th);
          const errA = A.reached('double') ? 1 : A.e('four', 0.38, 0.55);
          drawStrips(p, R, st.alpha, errA, st.k > 0 ? st.u : 1);
          // 取样点
          const dotA = st.alpha * U.clamp((40 - R.n) / 16, 0, 1) * U.smooth(st.rise * 2 - 1);
          if (dotA > 0.01) for (let i = 0; i < R.n; i++) { const x = A0 + (i + th) * R.h; p.dot(x, f(x), { color: C.gold, r: R.n > 16 ? 2.6 : 3.4, ring: 0, alpha: dotA }); }
          // 中点：多出的一角 +，缺少的一角 −
          if (A.reached('mid') && !A.reached('arch')) {
            const pmA = A.e('mid', 0.3, 0.36) * (1 - A.e('mid', 0.44, 0.48));
            if (pmA > 0.01 && R.n === 4) for (let i = 0; i < 4; i++) {
              [0.22, 0.78].forEach((q, s) => {
                const x = A0 + (i + q) * R.h, d = R.H[i] - f(x);
                if (Math.abs(p.sy(d)) < 7) return;
                p.tex('pm' + i + s, d > 0 ? '+' : '-', x, (R.H[i] + f(x)) / 2, { size: 15, color: 'accent', alpha: pmA });
              });
            }
          }
        }

        /* 曲线 */
        const drawTo = U.lerp(A0, B0, A.e('curve', 0.04, 0.6, U.sine));
        if (sceneA > 0) p.fn(f, { from: A0, to: Math.max(A0 + 1e-3, drawTo), color: C.blue, width: 2.5, alpha: sceneA });
        p.tex('lf', '\\cf{y=f(x)}', 0.35, f(0.35), { dy: -20, size: 15, alpha: A.e('curve', 0.5, 0.8) * (1 - A.e('four', 0, 0.2)) });

        /* 读数 */
        if (st && !A.reached('arch')) {
          const hudA = A.reached('double') ? 1 : A.e('four', 0.45, 0.62);
          const n = nShow(st), S = sumAt(n, th), err = S - TRUE;
          const sq = st.mid && Math.abs(th - 0.5) < 1e-9;
          const gap = Math.min(150, p.W * 0.25);
          Film.hud(p, [['细条数 n', String(n), 'gold'], ['矩形和', fx(S, 4), 'blue']], { alpha: hudA * st.alpha, row: true, gap, y: 14 });
          const row2 = [['误差', sgn(err, n >= 64 ? 6 : 4), 'accent']];
          if (A.reached('double')) row2.push([sq ? 'n² × 误差' : 'n × 误差', sq ? sgn(n * n * err, 3) : sgn(n * err, 3), 'ink']);
          Film.hud(p, row2, { alpha: hudA * st.alpha, row: true, gap, y: 58 });
        }

        /* 右上角：误差与 n */
        let kL = -1, kM = -1;
        if (A.reached('double')) {
          if (!A.reached('mid') && st) kL = st.u >= 0.5 ? st.k : st.k - 1; else kL = 6;
          if (A.reached('mid')) {
            const m = A.p('mid');
            if (A.reached('arch')) kM = 6;
            else if (m >= 0.45 && st) kM = st.u >= 0.5 ? st.k : st.k - 1;
            else if (m > 0.3) kM = 0;
          }
        }
        const chA = A.reached('double') ? A.e('double', 0, 0.12) * (1 - (A.reached('arch') ? A.e('arch', 0, 0.08) : 0)) : 0;
        chart(p, kL, kM, chA);

        /* 阿基米德：三角形一代代填满抛物线弓形 */
        if (archA > 0) {
          const s = A.p('arch', 0.14, 0.84) * 8;
          const g = Math.min(7, Math.floor(s)), grow = g === 0 ? 1 : U.smooth((s - g) / 0.5);
          p.group(archA, () => {
            p.shade(par, 0, 4, { fill: Theme.a('blue', .1) });
            for (let j = 0; j <= g; j++) {
              const m = 1 << j, w = 4 / m, newest = j === g && g > 0, k = newest ? grow : 1;
              const ea = U.clamp((p.sx(w) - 2.5) / 9, 0, 1);
              for (let i = 0; i < m; i++) {
                const a = i * w, b = a + w, mid = a + w / 2, yc = (par(a) + par(b)) / 2, apex = yc + (par(mid) - yc) * k;
                p.poly([[a, par(a)], [mid, apex], [b, par(b)]], newest
                  ? { fill: Theme.a('accent', .42), color: C.accent, width: 1.1, alpha: ea, glow: false }
                  : { fill: Theme.a('blue', j === 0 ? .32 : .26), color: C.gold, width: 1, alpha: .85 * ea, glow: false });
              }
            }
            p.fn(par, { from: 0, to: 4, color: C.blue, width: 2.5 });
          });
          p.tex('T', 'T', 2, 0.52, { size: 20, color: 'ink', alpha: archA });
          const sum = (4 / 3) * (1 - Math.pow(4, -g)) + Math.pow(4, -g) * grow;
          const gap = Math.min(150, p.W * 0.25);
          Film.hud(p, [['第几代', String(g), 'accent'], ['这一代的三角形', (1 << g) + ' 个', 'gold']], { alpha: archA, row: true, gap, y: 14 });
          Film.hud(p, [['面积和 ÷ T', fx(sum, 6), 'blue'], ['与 4/3 的差', sci(4 / 3 - sum), 'ink']], { alpha: archA, row: true, gap, y: 58 });
          // 右上角：面积和一段段逼近 4/3（整条长度代表 4/3）
          const cw = Math.min(204, p.W * 0.36), x0 = p.W - cw - 14, y0 = 40, bh = 10;
          p.px(c => {
            c.globalAlpha = archA * p.ga;
            c.strokeStyle = Theme.a('ink2', .45); c.lineWidth = 1; c.strokeRect(x0 + .5, y0 + .5, cw, bh);
            let s0 = 0;
            for (let j = 0; j <= g; j++) {
              const len = Math.pow(4, -j) * (j === g && g > 0 ? grow : 1) * 0.75 * cw;
              c.fillStyle = j === g && g > 0 ? Theme.a('accent', .75) : Theme.a('blue', .6);
              c.fillRect(x0 + s0 + .5, y0 + .5, len, bh);
              if (len > 3) { c.strokeStyle = C.gold; c.globalAlpha = archA * p.ga * .8; c.strokeRect(x0 + s0 + .5, y0 + .5, len, bh); c.globalAlpha = archA * p.ga; }
              s0 += Math.pow(4, -j) * 0.75 * cw;
            }
          });
          p.labelPx('面积和', x0, y0 - 9, { size: 10.5, color: C.muted, alpha: archA });
          p.texPx('b43', '\\tfrac43T', x0 + cw, y0 + bh + 6, { ax: 1, ay: 0, size: 13, color: 'ink', alpha: archA });
          p.texPx('b1', 'T', x0 + 0.375 * cw, y0 + bh + 6, { ay: 0, size: 12, color: 'muted', alpha: archA });
        }
      },
      handles: [
        {
          param: 'th', color: 'gold',
          hidden: A => { const st = state(A); return !st || !A.reached('double') || A.reached('arch') || st.alpha < 0.99 || NS[st.k] > 32; },
          get: A => { const st = state(A) || { k: 0, th: 0 }; const n = NS[st.k], h = (B0 - A0) / n, i = Math.floor(n / 2), x = A0 + (i + thOf(A, st)) * h; return [x, f(x)]; },
          set: (x, y, A) => { const st = state(A) || { k: 0 }; const n = NS[st.k], h = (B0 - A0) / n, i = Math.floor(n / 2); return U.clamp((x - (A0 + i * h)) / h, 0, 1); },
        },
      ],
    },
  });
})();
