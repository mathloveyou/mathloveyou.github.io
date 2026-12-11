/* =========================================================
   长镜头 · 附卷第一章 —— 不只是箭头（插在 polys 之后，约 74 秒）
   四个画面同时演：一支三维箭头、一列三个数、一条抛物线、一个三阶幻方。
   它们都由同样三个数 (x, y, z) 画出：箭头 (x, y, z)，一列数 [x; y; z]，抛物线 x + y·t + z·t²，
   幻方 = 卢卡斯通式 LUCAS(x, y, z)（中心 x、参数 y、z）。
   → 出现 u = (5, 3, 1)：箭头、一列数、5 + 3t + t²、洛书
   → 数乘：k 从 1 走到 2、−1、0.5 再回到 1，四个画面同步伸缩、掉头
   → 加法：v = (−3, −1, 2) 出现，u + v 一点点长出来：首尾相接、逐个相加、逐点相加、逐格相加
   → 组合 s·u + t·v 连续地变：四个画面完全同步，幻方的八条线始终相等
   → 零向量：s、t 都缩到 0——箭头缩成一点、三个 0、横轴、九个 0
   → 回到 u + v：同样的三个数，四种画法
   暂停时可以拖抛物线上 t = 1 处的点：改的是 u 的倍数 s。
   ========================================================= */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const MG = LA.MAGIC, LINES = MG.lines(3);
  const UV = [5, 3, 1], VV = [-3, -1, 2];
  const LC = ['green', 'green', 'green', 'accent', 'accent', 'accent', 'violet', 'violet'];
  const tn = (v, d = 1) => LA.fmt(v, d).replace('−', '-');
  const fmtv = (v, d = 1) => (Math.abs(v - Math.round(v)) < 1e-6 ? LA.fmt(Math.round(v), 0) : LA.fmt(v, d));
  const ev = (c, x) => c[0] + c[1] * x + c[2] * x * x;
  const comb = (s, t) => UV.map((a, i) => s * a + t * VV[i]);
  const VW = { xmin: -2.2, xmax: 2.2, ymin: -22, ymax: 34 };
  let L3 = null;                    // 抛物线窗格上一帧的像素布局（手柄用）

  /* ---------- 时间轴：(s, t) ---------- */
  function key(k, pts) {            // 分段平滑插值：pts = [[位置, 值], …]
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, va] = pts[i], [b, vb] = pts[i + 1];
      if (k <= b) return U.lerp(va, vb, U.sine((k - a) / (b - a || 1)));
    }
    return pts[pts.length - 1][1];
  }
  function coefAt(A) {
    if (A.on('four')) return [A.e('four', 0.1, 0.4), 0];
    if (A.on('scale')) { const k = A.p('scale'); return [key(k, [[0, 1], [0.12, 1], [0.3, 2], [0.5, 2], [0.68, -1], [0.8, -1], [0.9, 0.5], [0.96, 0.5], [1, 1]]), 0]; }
    if (A.on('add')) return [1, A.e('add', 0.35, 0.75, U.sine)];
    if (A.on('combo')) { const ph = TAU * A.p('combo', 0.05, 0.95); return [1 + 0.85 * Math.sin(ph), 1 - 1.1 * Math.sin(2 * ph)]; }
    if (A.on('zero')) { const k = A.e('zero', 0.08, 0.45, U.sine); return [1 - k, 1 - k]; }
    const k = A.e('same', 0, 0.35, U.sine);
    return [k, k];
  }
  const exploring = A => Object.keys(A.over).length > 0;
  function state(A) {
    const [s0, t0] = coefAt(A);
    const s = A.param('s', s0);
    return { s, t: t0, w: comb(s, t0) };
  }

  /* ---------- 画面小件 ---------- */
  const PANES = [[0.015, 0.493, 0.515, 0.985], [0.507, 0.985, 0.515, 0.985], [0.015, 0.493, 0.015, 0.485], [0.507, 0.985, 0.015, 0.485]];
  function frame(p, r, title, al) {
    const c = Theme.c, x0 = p.X(r[0]), x1 = p.X(r[1]), y0 = p.Y(r[3]), y1 = p.Y(r[2]);
    p.px(g => { g.globalAlpha = p.ga * al; g.fillStyle = Theme.a('panel', 0.35); p._rr(x0, y0, x1 - x0, y1 - y0, 8); g.fill(); g.strokeStyle = Theme.a('ink', 0.16); g.lineWidth = 1; g.stroke(); });
    p.labelPx(title, x0 + 10, y0 + 13, { size: 11.5, color: c.muted, alpha: al });
    return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0 };
  }
  function clipPx(p, b, fn) { const g = p.ctx; g.save(); g.beginPath(); g.rect(b.x0, b.y0, b.w, b.h); g.clip(); try { fn(); } finally { g.restore(); } }
  /** 一个 3×3 数阵（像素坐标，左上角 X, Y） */
  function square(p, f, X, Y, s, col, al) {
    const c = Theme.c;
    p.px(g => {
      g.globalAlpha = al * p.ga; g.strokeStyle = Theme.a('ink', 0.36); g.lineWidth = 1; g.beginPath();
      for (let i = 0; i <= 3; i++) { g.moveTo(X, Math.round(Y + i * s) + 0.5); g.lineTo(X + 3 * s, Math.round(Y + i * s) + 0.5); g.moveTo(Math.round(X + i * s) + 0.5, Y); g.lineTo(Math.round(X + i * s) + 0.5, Y + 3 * s); }
      g.stroke();
    });
    for (let k = 0; k < 9; k++) p.labelPx(fmtv(f[k], 1), X + (k % 3 + 0.5) * s, Y + (Math.floor(k / 3) + 0.5) * s, { size: Math.round(s * 0.34), num: true, weight: '500', align: 'center', color: col, alpha: al });
    const S = LINES.map(l => l.reduce((t, k) => t + f[k], 0)), off = s * 0.44, ss = Math.max(9.5, Math.round(s * 0.24));
    S.forEach((v, i) => {
      const P = i < 3 ? [X + 3 * s + off, Y + (i + 0.5) * s] : i < 6 ? [X + (i - 2.5) * s, Y + 3 * s + off] : i === 6 ? [X + 3 * s + off, Y + 3 * s + off] : [X - off, Y + 3 * s + off];
      p.labelPx(fmtv(v, 1), P[0], P[1], { size: ss, mono: true, align: 'center', color: c[LC[i]], alpha: al });
    });
  }

  Book.film('spaces', {
    after: 'polys', id: 'film', title: '长镜头：不只是箭头',
    intro: [
      '这一幕是一段**长镜头**：一支箭头、一列数、一条抛物线、一个幻方，同时做同样的"相加"和"伸缩"。看四个画面怎样一步不差地同步变化。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或点下面的任意一步跳过去；暂停时可以拖动抛物线上的紫色点。',
    ],
    outro: [
      '四个画面同步，是因为每个画面都只由同样三个数决定：箭头的三个坐标、一列三个数、抛物线的三个系数、幻方的中心和两个参数。加法和数乘在哪个画面里算，结果都一样——它们是同一个向量空间的四种画法。幻方为什么只要三个数就能写出来？那是这一卷最后要回答的问题。',
    ],
    film: {
      title: '不只是箭头',
      aspect: 0.72,
      legend: [['gold', '$\\vec u$'], ['green', '$\\vec v$'], ['violet', '$s\\vec u+t\\vec v$']],
      plot: { xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false },
      steps: [
        { id: 'four', dur: 11, title: '四样东西，三个数', tex: '\\cx{\\vec u}=(5,3,1)',
          say: [[0, '一支三维的箭头、一列三个数、一条抛物线、一个幻方。'], [0.45, '它们都由同样三个数 $(5,3,1)$ 画出：抛物线是 $5+3t+t^2$，幻方正是洛书。']] },
        { id: 'scale', dur: 14, title: '数乘：一起伸缩', tex: 'k\\cdot\\cx{\\vec u}',
          say: [[0, '乘一个数 $k$：箭头伸长，三个数一起变大，抛物线竖着拉高，幻方每一格都乘 $k$。'], [0.55, '$k=-1$：箭头掉头，抛物线上下翻转，幻方的每个数都变号——八条线仍然相等。'], [0.88, '$k=0.5$，再回到 1。']] },
        { id: 'add', dur: 15, title: '加法：一起相加', tex: '\\cx{\\vec u}+\\ci{\\vec v}=\\cb{(2,2,3)}',
          say: [[0, '再来一个 $\\vec v=(-3,-1,2)$：另一支箭头、另一列数、另一条抛物线 $-3-t+2t^2$、另一个幻方。'], [0.35, '把它一点点加上去：箭头首尾相接，数逐个相加，曲线逐点相加，幻方逐格相加。'], [0.78, '四个画面得到的是同一个结果：$(2,2,3)$。']] },
        { id: 'combo', dur: 16, title: '组合：一起连续地变', tex: '\\cb{s\\,\\vec u+t\\,\\vec v}',
          say: [[0, '让 $s$、$t$ 连续地变：四个画面跟着连续地变，每一刻都一步不差。'], [0.5, '幻方的九个数一直在变，八条线的和却始终彼此相等——组合出来的仍是幻方。']] },
        { id: 'zero', dur: 10, title: '零向量', tex: '0\\cdot\\vec u+0\\cdot\\vec v=\\vec 0',
          say: [[0, '$s$、$t$ 都缩到 0。'], [0.5, '零向量的四种样子：一个点，三个 0，贴在横轴上的直线，九个 0 的数阵。']] },
        { id: 'same', dur: 8, title: '四种画法，一个空间', tex: '\\mathbb R^3\\ \\leftrightarrow\\ \\mathcal P_2\\ \\leftrightarrow\\ \\text{三阶幻方}',
          say: [[0, '同样的加法，同样的数乘，同样的八条规则。'], [0.45, '不管向量画成什么，它们是同一个向量空间。']] },
      ],
      draw(p, A) {
        const c = Theme.c, ex = exploring(A), S = state(A), w = S.w, s = S.s, t = S.t;
        const intro = ex ? 1 : A.reached('scale') ? 1 : A.e('four', 0, 0.12);
        const vOn = ex ? (A.reached('add') ? 1 : 0) : A.reached('add') ? A.e('add', 0, 0.2) : 0;
        const sumOn = ex ? (t !== 0 ? 1 : 0) : (A.reached('combo') ? 1 : A.on('add') ? A.e('add', 0.3, 0.45) : 0);
        const main = sumOn > 0.5 ? c.violet : c.gold;
        const u = UV.map(a => s * a), tv = VV.map(a => t * a);
        const titles = ['箭头', '一列数', '抛物线', '幻方'];
        const B = PANES.map((r, i) => frame(p, r, titles[i], intro));

        /* ① 三维箭头 */
        clipPx(p, B[0], () => {
          const b = B[0], sc = Math.min(b.w / 17, b.h / 9.5);
          const cam = LA.cam({ yaw: -0.55, pitch: 0.36, scale: sc, cx: b.x0 + b.w * 0.4, cy: b.y0 + b.h * 0.7 });
          p.group(intro, () => {
            [[[-2, 0, 0], [9, 0, 0]], [[0, -2, 0], [0, 7, 0]], [[0, 0, -1], [0, 0, 6]]].forEach(([a, z]) => LA.line3(p, cam, [a, z], { color: c.axis, width: 1, glow: false }));
            const foot = q => [q[0], q[1], 0];
            const shadow = q => LA.line3(p, cam, [q, foot(q), [0, 0, 0]], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.35, glow: false });
            if (sumOn < 0.98) {
              shadow(u);
              LA.arrow3(p, cam, [0, 0, 0], u, { color: c.gold, width: 3, alpha: 1 - sumOn * 0.6 });
            }
            if (vOn > 0) {
              p.group(vOn * (1 - sumOn * 0.5), () => LA.arrow3(p, cam, [0, 0, 0], VV, { color: c.green, width: 2.2, alpha: 0.6 }));
              if (sumOn > 0) {
                p.group(sumOn, () => {
                  LA.arrow3(p, cam, u, LA.add(u, tv), { color: c.green, width: 2.6 });
                  shadow(w);
                  LA.arrow3(p, cam, [0, 0, 0], w, { color: c.violet, width: 3.2 });
                });
              }
            }
            const O = cam.P(0, 0, 0);
            p.labelPx('O', O[0] - 10, O[1] + 10, { size: 11, color: c.muted });
            if (Math.hypot(...w) < 0.05) p.dot(p.ix(O[0]), p.iy(O[1]), { color: main, r: 5, halo: true });
          });
        });

        /* ② 一列数 */
        const b2 = B[1], col = (v, mac) => mac + '{\\begin{bmatrix}' + v.map(x => tn(x, 1)).join('\\\\') + '\\end{bmatrix}}';
        const cx2 = b2.x0 + b2.w / 2, cy2 = b2.y0 + b2.h * 0.5;
        if (vOn > 0.5) {
          p.texPx('colEq', col(u, '\\cx') + '+' + tn(t, 2) + '\\,' + col(VV, '\\ci') + '=' + col(w, sumOn > 0.5 ? '\\cb' : '\\cx'), cx2, cy2, { size: Math.min(19, b2.h / 7.4), alpha: intro });
        } else p.texPx('colEq', col(w, '\\cx'), cx2, cy2, { size: Math.min(24, b2.h / 6), alpha: intro });
        p.texPx('st', 's=' + tn(s, 2) + ',\\quad t=' + tn(t, 2), cx2, b2.y1 - 16, { size: 13, color: 'muted', alpha: intro });

        /* ③ 抛物线 */
        const b3 = B[2], vw = VW;
        const X3 = x => b3.x0 + 10 + (x - vw.xmin) / (vw.xmax - vw.xmin) * (b3.w - 20), Y3 = y => b3.y1 - 8 - (y - vw.ymin) / (vw.ymax - vw.ymin) * (b3.h - 30);
        L3 = { b3, X3, W: p.W, H: p.H };
        const W3 = (x, y) => [p.ix(X3(x)), p.iy(Y3(y))];
        clipPx(p, b3, () => p.group(intro, () => {
          const ax = W3(vw.xmin, 0), bx = W3(vw.xmax, 0), ay = W3(0, vw.ymin), by = W3(0, vw.ymax);
          p.seg(ax[0], ax[1], bx[0], bx[1], { color: c.axis, width: 1, glow: false });
          p.seg(ay[0], ay[1], by[0], by[1], { color: c.axis, width: 1, glow: false });
          const path = (cf, o) => { const pts = []; for (let i = 0; i <= 160; i++) { const x = vw.xmin + (vw.xmax - vw.xmin) * i / 160; pts.push(W3(x, U.clamp(ev(cf, x), -60, 80))); } p.path(pts, o); };
          if (sumOn < 0.98) path(u, { color: c.gold, width: 2.4, alpha: 1 - sumOn * 0.55 });
          if (vOn > 0) path(VV, { color: c.green, width: 2, alpha: 0.7 * vOn * (1 - 0.5 * sumOn) });
          if (sumOn > 0) {
            p.group(sumOn, () => {
              [-1.5, -0.5, 0.5, 1.5].forEach(x => { const a = W3(x, ev(u, x)), b = W3(x, ev(w, x)); p.seg(a[0], a[1], b[0], b[1], { color: c.green, width: 2.6, cap: 'butt', alpha: 0.8 }); });
              path(w, { color: c.violet, width: 3 });
            });
          }
          const h = W3(1, ev(w, 1));
          if (ex) p.dot(h[0], h[1], { color: main, r: 3.5, alpha: 0.6 });
        }));
        p.texPx('polyT', (sumOn > 0.5 ? '\\cb' : '\\cx') + '{' + tn(w[0], 1) + (w[1] < 0 ? '' : '+') + tn(w[1], 1) + 't' + (w[2] < 0 ? '' : '+') + tn(w[2], 1) + 't^2}', b3.x1 - 10, b3.y0 + 14, { size: 13.5, ax: 1, alpha: intro });

        /* ④ 幻方 */
        const b4 = B[3], s4 = Math.min(b4.w / 5.2, b4.h / 4.9), X4 = b4.x0 + b4.w / 2 - 1.6 * s4, Y4 = b4.y0 + b4.h / 2 - 1.55 * s4;
        p.group(intro, () => square(p, MG.LUCAS(w[0], w[1], w[2]).flat(), X4, Y4, s4, main, 1));
        p.texPx('magicT', '\\text{幻和}=3\\times' + tn(w[0], 1) + '=' + tn(3 * w[0], 1), b4.x1 - 10, b4.y0 + 14, { size: 13, ax: 1, color: main === c.violet ? 'violet' : 'gold', alpha: intro });
      },
      handles: [
        { param: 's', color: 'violet', r: 7,
          get(A) {
            if (!L3) return [0, 0];
            const w = state(A).w, py = L3.b3.y1 - 8 - (U.clamp(ev(w, 1), VW.ymin, VW.ymax) - VW.ymin) / (VW.ymax - VW.ymin) * (L3.b3.h - 30);
            return [L3.X3(1) / L3.W, 1 - py / L3.H];
          },
          set(x, y, A) {
            const [, t0] = coefAt(A);
            if (!L3) return 1;
            const py = (1 - y) * L3.H, val = VW.ymin + (L3.b3.y1 - 8 - py) / (L3.b3.h - 30) * (VW.ymax - VW.ymin);
            return U.clamp((val - t0 * ev(VV, 1)) / ev(UV, 1), -2.5, 3);
          },
          hidden: A => A.T < 0.5 },
      ],
    },
  });
})();
