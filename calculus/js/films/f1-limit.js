/* =========================================================
   长镜头 · 第一章 —— 一半，再一半
   走一半 → 再走一半 → 放大剩下的路（自相似：每放大一倍，画面都一样）
   → 把每一步变成面积拼进正方形 → 部分和逼近 1 → 极限
   ========================================================= */
(function () {
  'use strict';
  const Y0 = 0.25;                 // 正方形底边
  const W0 = 1.3;                  // 赛道视窗宽
  const NP = 11;                   // 拼进正方形的块数
  const KMAX = 12;                 // 最大放大：2^12 倍
  const CX0 = 1.62, CDX = 0.2;     // 部分和图表：n → x
  const SQUARE = { xmin: -0.42, xmax: 1.42, ymin: -0.32, ymax: 1.45 };
  const CHART = { xmin: -0.3, xmax: 4.0, ymin: -0.3, ymax: 1.6 };
  const TERMS = ['\\tfrac12', '\\tfrac14', '\\tfrac18', '\\tfrac1{16}', '\\tfrac1{32}', '\\tfrac1{64}'];

  const xm = m => 1 - Math.pow(2, -m);                 // 第 m 步之后的位置
  const roadView = k => { const w = W0 * Math.pow(2, -k); return { xmin: 1 - 0.85 * w, xmax: 1 + 0.15 * w, ymin: 0.11 * w, ymax: 0.13 * w }; };
  const kZoom = A => (A.reached('zoom') ? KMAX * A.e('zoom', 0.02, 0.92, U.sine) : 0);
  const RECTS = (() => {
    const out = []; let x = 0, y = Y0, w = 1, h = 1;
    for (let n = 1; n <= NP; n++) {
      if (n % 2) { out.push([x, y, w / 2, h]); x += w / 2; w /= 2; } else { out.push([x, y + h / 2, w, h / 2]); h /= 2; }
    }
    return out;
  })();
  function remainRect(n) {
    let x = 0, y = Y0, w = 1, h = 1;
    for (let k = 1; k <= n; k++) { if (k % 2) { x += w / 2; w /= 2; } else h /= 2; }
    return [x, y, w, h];
  }
  const fracTex = n => (n <= 3 ? ['1', '\\tfrac12', '\\tfrac14', '\\tfrac18'][n] : '\\tfrac{1}{2^{' + n + '}}');
  const intFmt = v => (v >= 1000 ? Math.round(v).toLocaleString('en-US') : v < 10 ? v.toFixed(1) : String(Math.round(v)));

  /** 点的位置：{ x, lift, done(完成的步数) } */
  function dot(A) {
    if (!A.reached('halves')) return { x: 0, lift: 0, done: 0 };
    if (!A.reached('zoom')) {
      const s = A.sec('halves');
      let x = 0, lift = 0, done = 0;
      for (let n = 1; n <= 6; n++) {
        const u = U.clamp((s - 0.6 - 2 * (n - 1)) / 1.1, 0, 1);
        if (u <= 0) break;
        x = U.lerp(xm(n - 1), xm(n), U.smooth(u));
        lift = 4 * u * (1 - u) * 0.34 * (xm(n) - xm(n - 1));
        if (u < 1) break;
        done = n;
      }
      return { x, lift, done };
    }
    const k = kZoom(A);
    let e = 6, lift = 0;
    for (let m = 6; m <= KMAX; m++) {
      const u = U.clamp((k - (m - 0.55)) / 0.5, 0, 1);
      e += U.smooth(u);
      if (u > 0 && u < 1) lift = 4 * u * (1 - u) * 0.34 * Math.pow(2, -(m + 1));
    }
    return { x: 1 - Math.pow(2, -e), lift, done: Math.floor(e + 1e-9), e };
  }

  Book.film('limit', {
    after: 'sum', id: 'film', title: '长镜头：一半，再一半',
    intro: [
      '这一段**长镜头**从一件平常的事说起：服下一片药，每过一个"半衰期"，体内剩下的药就被代谢掉一半。累计代谢掉的比例是 $\\tfrac12$、$\\tfrac34$、$\\tfrac78$……它会到达 $100\\%$ 吗？',
      '点击画面可以暂停；拖动时间轴，或者点下面任意一步，都能来回看。',
    ],
    outro: ['留意放大那一段：每放大一倍，画面都和刚才**一模一样**。变化之中有不变的东西——这正是无穷级数能"算到头"的原因。'],
    film: {
      title: '一半，再一半',
      aspect: 0.6,
      legend: [['gold', '进度 · 剩下的部分'], ['blue', '已经完成的'], ['accent', '终点 100%']],
      plot: { equal: true },
      steps: [
        { id: 'road', dur: 6, title: '一段路', tex: '0\\;\\longrightarrow\\;1',
          say: '一条从 $0$ 到 $1$ 的进度条，$1$ 代表药被完全代谢。每过一个半衰期，就走完**剩下路程的一半**。' },
        { id: 'halves', dur: 14, title: '一半，又一半', tex: '\\cf{\\tfrac12+\\tfrac14+\\tfrac18+\\cdots}',
          say: ['于是先走 $\\tfrac12$……', '再走剩下的一半 $\\tfrac14$，再走 $\\tfrac18$……', '每一步都只走剩下路程的一半——永远还有下一步。'] },
        { id: 'zoom', dur: 16, title: '放大剩下的路', tex: '\\text{剩下}\\;\\cx{\\tfrac{1}{2^n}}\\;\\to\\;0',
          say: ['把剩下的那一小段放大。', '每放大一倍，画面就和刚才一模一样：还是一个点，前面还是剩下一段路。', '放大一千倍、四千倍，依然如此。这就是"无穷多步"。'] },
        { id: 'square', dur: 15, title: '折进一个正方形', tex: '\\cf{S_n}=1-\\cx{\\tfrac{1}{2^{n}}}',
          say: ['换个角度：把每一步走过的长度，变成一块面积。', '$\\tfrac12$、$\\tfrac14$、$\\tfrac18$……一块块拼进边长为 $1$ 的正方形，只剩一个越来越小的角。', '走了 $n$ 步之后，一共走了 $S_n=1-\\tfrac{1}{2^n}$。'] },
        { id: 'sum', dur: 14, title: '部分和走向 1', tex: '\\cf{S_1,\\,S_2,\\,S_3,\\,\\dots}\\;\\to\\;\\ct{1}',
          say: ['把 $S_1, S_2, S_3, \\dots$ 画成一串点。', '它们一步步逼近 $1$，却永远不会越过它；与 $1$ 之间的空隙每次减半。'] },
        { id: 'limit', dur: 9, title: '极限', tex: '\\sum_{k=1}^{\\infty}\\frac{1}{2^k}=\\lim_{n\\to\\infty}\\cf{S_n}=\\ct{1}',
          say: '这个被无限逼近的目标，叫作**极限**。无穷多步，加起来恰好是 $1$——一个永远做不完的过程，有一个确定的终点。' },
      ],
      camera(p, A) {
        let v;
        if (!A.reached('square')) v = roadView(kZoom(A));
        else {
          v = Film.lerpView(roadView(KMAX * (1 - A.e('square', 0, 0.2, U.sine))), SQUARE, A.e('square', 0.2, 0.34));
          if (A.reached('sum')) v = Film.lerpView(SQUARE, CHART, A.e('sum', 0, 0.16));
        }
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        const C = Theme.c;
        const D = dot(A);
        const k = kZoom(A);
        const inSquare = A.reached('square');
        const sq = inSquare ? A.sec('square') : -1;
        const lifted = n => (sq < 0 ? 0 : U.clamp((sq - 5.2 - 0.62 * (n - 1)) / 1.4, 0, 1));
        const roadA = A.vis('road', 'sum', 0.8, 1.2);

        /* 赛道 */
        const ox = p.X(0), oy = p.Y(0);
        p.group(roadA, () => {
          p.seg(Math.max(0, p.v.xmin - 1), 0, 1 + Math.min(0.12, (p.v.xmax - 1) * 0.9), 0, { color: C.axis, width: 1.2, glow: false });
          // 每一步的刻度：屏幕上等高
          p.px(c => {
            c.strokeStyle = C.axis; c.lineWidth = 1;
            c.beginPath();
            for (let m = 0; m <= 24; m++) {
              const px = p.X(xm(m));
              if (px < -2 || px > p.W + 2) continue;
              if (m > 1 && p.X(xm(m)) - p.X(xm(m - 1)) < 3) break;
              c.moveTo(Math.round(px) + .5, oy - 4); c.lineTo(Math.round(px) + .5, oy + 4);
            }
            c.stroke();
            if (ox > -10) { c.beginPath(); c.moveTo(Math.round(ox) + .5, oy - 7); c.lineTo(Math.round(ox) + .5, oy + 7); c.stroke(); }
          });
          if (ox > -20) p.labelPx('0', ox, oy + 12, { size: 13, num: true, align: 'center', base: 'top', color: C.ink2 });
        });
        // 终点 1
        const fx = p.X(1);
        p.px(c => {
          c.globalAlpha = roadA * p.ga;
          c.strokeStyle = C.accent; c.lineWidth = 2;
          c.beginPath(); c.moveTo(Math.round(fx) + .5, oy - 30); c.lineTo(Math.round(fx) + .5, oy + 10); c.stroke();
        });
        p.labelPx('1', fx, oy + 14, { size: 13, num: true, align: 'center', base: 'top', color: C.accent, alpha: roadA });

        /* 走过的路：一段段彩条 */
        const nOn = Math.min(24, A.reached('zoom') ? Math.ceil(D.e || 6) : D.done + 1);
        for (let n = 1; n <= nOn; n++) {
          const a = xm(n - 1);
          const b = n <= D.done ? xm(n) : D.x;
          if (b <= a) continue;
          if (p.X(b) - p.X(a) < 0.6 && n > 2) continue;
          if (n <= NP && lifted(n) > 0) continue;
          p.seg(a, 0, b, 0, { color: C.blue, width: 5, cap: 'butt', alpha: roadA * (n % 2 ? 1 : 0.5) });
        }
        // 前几段的分数标签
        const labA = A.vis('halves', 'halves', 0.4, 1.2);
        for (let n = 1; n <= 4; n++) {
          const ap = n <= D.done ? 1 : 0;
          p.tex('pc' + n, '\\cf{' + TERMS[n - 1] + '}', (xm(n - 1) + xm(n)) / 2, 0, { dy: 22, ay: 0, size: n < 3 ? 16 : 13, alpha: labA * ap });
        }

        /* 剩下的路（金色标注） */
        if (A.reached('halves') && !A.past('zoom')) {
          const gA = A.vis('halves', 'zoom', 0.6, 0.8) * U.smooth((p.X(1) - p.X(D.x) - 10) / 16);
          const x1 = p.X(D.x), x2 = p.X(1);
          p.px(c => {
            c.globalAlpha = gA * p.ga;
            c.strokeStyle = C.gold; c.lineWidth = 1.4;
            c.beginPath();
            c.moveTo(x1, oy - 46); c.lineTo(x1, oy - 34);
            c.moveTo(x1, oy - 40); c.lineTo(x2, oy - 40);
            c.moveTo(x2, oy - 46); c.lineTo(x2, oy - 34);
            c.stroke();
          });
          p.texPx('gap', '\\cx{' + fracTex(D.done) + '}', (x1 + x2) / 2, oy - 48, { ay: 1, size: 16, alpha: gA });
        }

        /* 点 */
        const dotA = A.vis('road', 'square', 0.6, 0.01) * (1 - U.smooth((sq - 3) / 1.5));
        p.dot(D.x, 0 + D.lift, { color: C.gold, r: 6, alpha: dotA });

        /* 求和式 */
        const sumA = A.vis('halves', 'zoom', 0.8, 1);
        if (D.done > 0) p.texPx('sum', '\\cf{' + TERMS.slice(0, Math.min(6, D.done)).join('+') + (D.done >= 3 ? '+\\cdots' : '') + '}', p.W / 2, 30, { size: 20, alpha: sumA });

        /* 放大读数 */
        if (A.reached('zoom') && !A.past('zoom')) {
          const za = U.smooth(k / 0.6) * A.vis('zoom', 'zoom', 0.3, 0.8);
          Film.hud(p, [['放大', '×' + intFmt(Math.pow(2, k))], ['还剩', '1/' + Math.pow(2, D.done).toLocaleString('en-US')]], { alpha: za, row: true, gap: 120, y: 54 });
        }

        /* 正方形 */
        if (inSquare) {
          const fA = A.e('square', 0.24, 0.36);
          p.rect(0, Y0, 1, 1, { color: C.ink2, width: 1.2, alpha: fA * 0.7, glow: false });
          p.label('1', -0.06, Y0 + 0.5, { align: 'right', num: true, size: 13, color: C.muted, alpha: fA });
          p.label('1', 0.5, Y0 + 1.06, { align: 'center', num: true, size: 13, color: C.muted, alpha: fA });
          let landed = 0;
          for (let n = 1; n <= NP; n++) {
            const u = lifted(n);
            if (u <= 0) continue;
            if (u >= 1) landed = n;
            const e = U.ease(u);
            const a = xm(n - 1), b = xm(n);
            const src = [a, -0.012, b - a, 0.024], dst = RECTS[n - 1];
            const r = src.map((s, i) => U.lerp(s, dst[i], e));
            let flash = 0;
            if (A.reached('sum')) flash = Math.max(0, 1 - Math.abs(A.sec('sum') - (1.2 + 0.85 * n)) / 0.6);
            p.rect(r[0], r[1], r[2], r[3], { fill: Theme.a('blue', (n % 2 ? .5 : .3) + .35 * flash), color: flash > 0.02 ? C.accent : C.blue, width: 1 + flash, glow: false });
          }
          const rr = remainRect(landed);
          const rA = fA * (landed >= 1 ? 1 : 0);
          p.rect(rr[0], rr[1], rr[2], rr[3], { fill: Theme.a('gold', .12), color: C.gold, width: 1.2, dash: [3, 3], alpha: rA });
          if (landed >= 1) p.tex('rem', '\\cx{' + fracTex(landed) + '}', rr[0] + rr[2], rr[1], { dx: 10, dy: 4, ax: 0, ay: 0, size: 14, alpha: rA * A.vis('square', 'sum', 0.6, 0.8) });
          p.texPx('Sn', '\\cf{S_n}=1-\\cx{\\tfrac{1}{2^{n}}}', p.W / 2, 30, { size: 20, alpha: A.vis('square', 'sum', 0.8, 0.8) * A.e('square', 0.55, 0.7) });
        }

        /* 部分和图表 */
        if (A.reached('sum')) {
          const cA = A.e('sum', 0.08, 0.2);
          const s = A.sec('sum');
          Film.axisH(p, Y0, CX0 - 0.04, 3.95, { alpha: cA, label: 'n', key: 'ch-x' });
          Film.axisV(p, CX0, Y0 - 0.04, Y0 + 1.22, { alpha: cA, label: '\\cf{S_n}', key: 'ch-y' });
          Film.ticksX(p, Y0, [0, 2, 4, 6, 8, 10].map(n => CX0 + CDX * n), { alpha: cA, fmt: x => String(Math.round((x - CX0) / CDX)) });
          p.seg(CX0, Y0 + 1, 3.95, Y0 + 1, { color: C.accent, width: 1.4, dash: [6, 5], alpha: cA });
          p.label('1', CX0 - 0.05, Y0 + 1, { align: 'right', num: true, size: 13, color: C.accent, alpha: cA });
          const pts = [];
          for (let n = 0; n <= 10; n++) {
            const ap = U.smooth((s - (1.2 + 0.85 * n)) / 0.45);
            if (ap <= 0) break;
            const X = CX0 + CDX * n, Y = Y0 + xm(n);
            pts.push([X, Y]);
            p.seg(X, Y, X, Y0 + 1, { color: C.gold, width: 2, alpha: ap * .85, glow: false });
          }
          if (pts.length > 1) p.path(pts, { color: C.blue, width: 1.6, alpha: .7 });
          pts.forEach(([X, Y]) => p.dot(X, Y, { color: C.blue, r: 4 }));
        }

        /* 极限 */
        if (A.reached('limit')) {
          p.texPx('lim', '\\tfrac12+\\tfrac14+\\tfrac18+\\cdots\\;=\\;\\lim_{n\\to\\infty}\\Big(1-\\tfrac{1}{2^n}\\Big)\\;=\\;\\ct{1}', p.W / 2, 34, { size: 21, alpha: A.e('limit', 0, 0.2) });
        }
      },
    },
  });
})();
