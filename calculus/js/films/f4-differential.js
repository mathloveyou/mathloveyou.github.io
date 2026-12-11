/* =========================================================
   长镜头 · 第四章 —— 以直代曲：弯曲的网格
   方格网 → 非线性变换连续弯曲（位移向量场）→ 放大到直
   → 线性近似（雅可比矩阵）→ 换一点，局部的平行四边形随之形变
   ========================================================= */
(function () {
  'use strict';
  const K = 0.4;
  const PHI = (x, y, t) => [x + t * K * Math.sin(y), y + t * K * Math.sin(x)];
  const JAC = (x, y) => [[1, K * Math.cos(y)], [K * Math.cos(x), 1]];
  const P0 = [1.1, 0.6];
  const HW = 4.3;              // 原始视窗半宽
  const ZMAX = 60;
  /** 反解 Φ(q)=c（压缩映射，迭代几次就够） */
  function inv(c, t) {
    let x = c[0], y = c[1];
    for (let i = 0; i < 14; i++) { x = c[0] - t * K * Math.sin(y); y = c[1] - t * K * Math.sin(x); }
    return [x, y];
  }
  const tBend = A => (A.reached('bend') ? A.e('bend', 0.06, 0.82, U.sine) : 0);
  function zoomNow(A) {
    if (!A.reached('zoom')) return 1;
    if (!A.reached('linear')) return Math.pow(ZMAX, A.e('zoom', 0.05, 0.9, U.sine));
    if (!A.reached('move')) return U.loglerp(ZMAX, 3.5, A.e('linear', 0.22, 0.88, U.sine));
    return U.loglerp(3.5, 7, A.e('move', 0, 0.15));
  }
  function pTimeline(A) {
    if (!A.reached('move')) return P0;
    const th = 2 * Math.PI * A.e('move', 0.15, 0.97, U.sine);
    return [P0[0] + 0.7 * (Math.cos(th) - 1), P0[1] + 0.7 * Math.sin(th)];
  }
  const pNow = A => A.param('P', pTimeline(A));
  const qHandle = A => (A.reached('linear') && A.e('linear', 0.22, 0.88) >= 1) || (A.reached('move') && A.e('move', 0, 0.15) >= 1);

  function matHud(p, x, y, m, alpha) {
    if (alpha <= 0) return;
    const C = Theme.c;
    p.px(c => {
      c.globalAlpha = alpha * 0.86 * p.ga; c.fillStyle = C.panel;
      p._rr(x - 12, y - 12, 190, 78, 8); c.fill();
    });
    p.labelPx('J =', x, y + 19, { size: 15, math: true, color: C.green, alpha });
    const bx = x + 34, cw = 58, rh = 21;
    p.px(c => {
      c.globalAlpha = alpha * p.ga; c.strokeStyle = C.ink2; c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(bx + 5, y - 2); c.lineTo(bx, y - 2); c.lineTo(bx, y + 2 * rh + 2); c.lineTo(bx + 5, y + 2 * rh + 2);
      const rx = bx + 2 * cw + 4;
      c.moveTo(rx - 5, y - 2); c.lineTo(rx, y - 2); c.lineTo(rx, y + 2 * rh + 2); c.lineTo(rx - 5, y + 2 * rh + 2);
      c.stroke();
    });
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      p.labelPx(U.fmt(m[i][j], 2, { fixed: true }), bx + 8 + j * cw + cw / 2 - 4, y + 10 + i * rh, { mono: true, size: 13, align: 'center', color: i === j ? C.ink2 : C.green, alpha });
    }
  }

  Book.film('differential', {
    after: 'linear', id: 'film', title: '长镜头：弯曲的网格，在局部是直的',
    intro: [
      '一维时，"以直代曲"是用切线代替曲线。到了二维，它会变成什么样子？这段**长镜头**让一整张网格弯曲、再放大，给你看答案。',
      '点击画面可以暂停；后半段暂停时，带光晕的点可以拖到别处，看那里的局部网格长什么样。',
    ],
    outro: ['弯曲的变换在一点附近，像一个线性变换（一个矩阵）。这个矩阵叫**雅可比矩阵**——它是二维的"导数"。'],
    film: {
      title: '以直代曲',
      aspect: 0.66,
      legend: [['blue', '网格'], ['gold', '线性近似', 'dash'], ['green', '局部的矩阵 $J$'], ['accent', '这一点']],
      plot: { equal: true },
      steps: [
        { id: 'grid', dur: 5, title: '一张方格网', tex: '(x,\\,y)',
          say: '一张平整的方格网。每一条格线都是直的，每一格都一样大。' },
        { id: 'bend', dur: 13, title: '弯曲它', tex: '\\Phi(x,y)=\\big(x+0.4\\sin y,\\;\\;y+0.4\\sin x\\big)',
          say: ['施加一个非线性的变换：每一点 $(x,y)$ 都被推到 $(x+0.4\\sin y,\\;y+0.4\\sin x)$。', '箭头是每一点被推动的方向——一个向量场。', '原来笔直的格线，全都弯了。'] },
        { id: 'pick', dur: 5, title: '选一点', tex: '\\ct{\\Phi(P)}',
          say: '在弯曲的网格上选一点。' },
        { id: 'zoom', dur: 16, title: '放大', tex: '\\text{局部}\\;\\approx\\;\\text{平行四边形网格}',
          say: ['对准这一点，不断放大。', '弯曲的格线越来越直、越来越均匀……', '放大到几十倍，它已经是一张平行四边形网格了。'] },
        { id: 'linear', dur: 14, title: '线性近似', tex: '\\cd{J}=\\begin{pmatrix}1 & 0.4\\cos y\\\\ 0.4\\cos x & 1\\end{pmatrix}',
          say: ['这张平行四边形网格，正是一个**线性变换**画出来的——金色的直线网格。', '退远一些：离这一点越近，弯曲的网格和它贴得越紧。这就是"以直代曲"。'] },
        { id: 'move', dur: 14, title: '换一点，换一个矩阵', tex: "\\Delta\\vec y\\approx \\cd{J}\\,\\Delta\\vec x\\qquad(\\text{一维：}\\Delta y\\approx \\cd{f'(x)}\\,\\Delta x)",
          say: ['换一个点，局部的平行四边形也随之改变。', '每一点都有它自己的线性近似：一维时它是一个数 $f\'(x)$，二维时它是一个矩阵。'] },
      ],
      camera(p, A) {
        const z = zoomNow(A);
        const P = pNow(A), Q = PHI(P[0], P[1], 1);
        let c = [0, 0];
        if (A.reached('zoom')) {
          const m = A.reached('linear') ? 1 : U.smooth(Math.min(1, Math.log(z) / Math.log(6)));
          c = [U.lerp(0, Q[0], m), U.lerp(0, Q[1], m)];
        }
        const hw = HW / z;
        p.camera(c[0] - hw, c[0] + hw, c[1] - 0.001, c[1] + 0.001);
      },
      draw(p, A) {
        const C = Theme.c;
        const t = tBend(A);
        const z = 2 * HW / (p.v.xmax - p.v.xmin);
        const P = pNow(A), Q = PHI(P[0], P[1], 1), J = JAC(P[0], P[1]);
        const vw = p.v, cx = (vw.xmin + vw.xmax) / 2, cy = (vw.ymin + vw.ymax) / 2;
        const half = Math.max(vw.xmax - vw.xmin, vw.ymax - vw.ymin) / 2;
        const pre = inv([cx, cy], t);
        const R = half * 1.45 + 0.05;
        const lvl = Math.max(0, Math.log2(z * 0.85));
        const L = Math.floor(lvl), f = U.smooth(lvl - L);
        const d = 0.5 / Math.pow(2, L + 1);       // 当前最细的一层
        const gs = s => (A.reached('grid') ? U.smooth((A.sec('grid') - 0.2 - s) / 0.7) : 0);

        /* 弯曲（或线性）网格 */
        const lin = A.reached('linear') ? A.e('linear', 0, 0.16) : 0;
        const linFade = A.reached('linear') ? 1 : 0;
        const drawFamily = (vertical) => {
          const c0 = vertical ? pre[0] : pre[1];
          const i0 = Math.ceil((c0 - R) / d), i1 = Math.floor((c0 + R) / d);
          const a0 = (vertical ? pre[1] : pre[0]) - R, a1 = (vertical ? pre[1] : pre[0]) + R;
          const N = 40;
          let k = 0;
          for (let i = i0; i <= i1; i++, k++) {
            const cval = i * d;
            const isNew = i % 2 !== 0;
            const major = (i % 4 === 0 ? 1 - f : 0) + (i % 2 === 0 ? f : 0);
            let a = (isNew ? f : 1) * (0.42 + 0.4 * major);
            if (!A.reached('bend')) a *= gs(Math.abs(cval) * 0.25);
            if (a < 0.01) continue;
            const pts = [];
            for (let j = 0; j <= N; j++) {
              const s = a0 + (a1 - a0) * j / N;
              pts.push(vertical ? PHI(cval, s, t) : PHI(s, cval, t));
            }
            p.path(pts, { color: C.blue, width: 1 + 0.6 * major, alpha: a, glow: false });
            if (linFade > 0) {
              const e0 = vertical ? [cval - P[0], a0 - P[1]] : [a0 - P[0], cval - P[1]];
              const e1 = vertical ? [cval - P[0], a1 - P[1]] : [a1 - P[0], cval - P[1]];
              const M = v => [Q[0] + J[0][0] * v[0] + J[0][1] * v[1], Q[1] + J[1][0] * v[0] + J[1][1] * v[1]];
              const u0 = M(e0), u1 = M(e1);
              p.seg(u0[0], u0[1], u1[0], u1[1], { color: C.gold, width: 1, dash: [5, 5], alpha: lin * (isNew ? f : 1) * 0.75 });
            }
          }
        };
        drawFamily(true);
        drawFamily(false);

        /* 位移向量场（弯曲途中） */
        const fieldA = A.reached('bend') ? A.vis('bend', 'bend', 1.2, 1.6) * (1 - A.e('bend', 0.7, 0.95)) : 0;
        if (fieldA > 0) {
          for (let gx = -3; gx <= 3; gx++) for (let gy = -2; gy <= 2; gy++) {
            const x = gx * 1.2, y = gy * 1.2;
            const q = PHI(x, y, t);
            const dx = K * Math.sin(y), dy = K * Math.sin(x);
            p.vec(q[0], q[1], dx * 0.9, dy * 0.9, { color: C.gold, width: 1.6, head: 7, alpha: fieldA * 0.9, glow: false });
          }
        }

        /* 这一点 */
        const ptA = A.vis('pick', 'move', 0.6);
        if (ptA > 0) {
          const ringR = 0.35 / z;
          p.circle(Q[0], Q[1], ringR * (1 + 0.15 * Math.sin(A.T * 3)), { color: C.accent, width: 1.2, alpha: ptA * (1 - U.smooth((z - 3) / 6)) });
          // 局部矩阵的两列：一格的两条边
          const colA = A.reached('linear') ? A.e('linear', 0.08, 0.22) : 0;
          if (colA > 0) {
            const dd = 0.5 / Math.pow(2, L);
            const v1 = [J[0][0] * dd, J[1][0] * dd], v2 = [J[0][1] * dd, J[1][1] * dd];
            p.poly([Q, [Q[0] + v1[0], Q[1] + v1[1]], [Q[0] + v1[0] + v2[0], Q[1] + v1[1] + v2[1]], [Q[0] + v2[0], Q[1] + v2[1]]], { fill: Theme.a('green', .14), stroke: false });
            p.vec(Q[0], Q[1], v1[0], v1[1], { color: C.green, width: 2.4, head: 10, alpha: colA });
            p.vec(Q[0], Q[1], v2[0], v2[1], { color: C.green, width: 2.4, head: 10, alpha: colA });
          }
          if (!qHandle(A)) p.dot(Q[0], Q[1], { color: C.accent, r: 5.5, alpha: ptA });
        }

        /* 读数 */
        const zA = A.reached('zoom') ? A.e('zoom', 0.03, 0.12) : 0;
        if (zA > 0) {
          Film.hud(p, [['放大倍数', '×' + (z < 10 ? z.toFixed(1) : Math.round(z))]], { alpha: zA });
          Film.scaleBar(p, { alpha: zA });
        }
        const mA = A.reached('linear') ? A.e('linear', 0.1, 0.25) : 0;
        matHud(p, p.W - 196, 18, J, mA);
        if (mA > 0) p.labelPx('P = (' + U.fmt(P[0], 2, { fixed: true }) + ', ' + U.fmt(P[1], 2, { fixed: true }) + ')', p.W - 18, 98, { mono: true, size: 11.5, align: 'right', color: C.muted, alpha: mA, bg: true });
      },
      handles: [
        { param: 'P', color: 'accent', hidden: A => !qHandle(A),
          get: A => { const P = pNow(A); return PHI(P[0], P[1], 1); },
          set: (x, y) => inv([x, y], 1) },
      ],
    },
  });
})();
