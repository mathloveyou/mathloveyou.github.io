/* =========================================================
   长镜头 · 卷二第二章 —— 方向不变（插在 hunt 之后，约 72 秒）
   一圈金色向量 x（单位圆上 24 支）
   → 同一个矩阵 A = [[1.6, 0.6], [0.3, 0.9]] 作用：几乎都转开了，只有两条蓝线上的不转
   → 在这两条线上 A 只是乘 λ₁ = 1.8、λ₂ = 0.7；下方的"转角曲线"在这两处穿过 0
   → 把第一列往下拉（A 的左下角 c 从 0.3 变小）：两条线互相靠拢
   → c = −0.204…：两条合成一条（λ₁ = λ₂ = 1.25）
   → 再往下：一条也没有，特征值成了一对复数（旋转加伸缩）
   暂停时可以拖动两列的箭头尖。
   ========================================================= */
(function () {
  'use strict';
  const D2R = Math.PI / 180;
  const I = [[1, 0], [0, 1]];
  const A_A = 1.6, A_B = 0.6, A_D = 0.9, C0 = 0.3, C_MOVE = -0.12;
  const C_STAR = -Math.pow((A_A - A_D) / 2, 2) / A_B;       // 判别式为 0：两条线合成一条
  const C_END = -0.8;
  const N = 24;

  /* ---------- 二维小工具（与 js/v2/c2-eigen.js 里的同名函数一致） ---------- */
  const mv2 = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv2 = M => { const d = det2(M); if (Math.abs(d) < 1e-9) return null; return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
  const col = (M, j) => [M[0][j], M[1][j]];
  const dirv = t => [Math.cos(t * D2R), Math.sin(t * D2R)];
  const lineDiff = (a, b) => { const d = ((a - b) % 180 + 180) % 180; return Math.min(d, 180 - d); };
  const lineAng = v => { let t = Math.atan2(v[1], v[0]) / D2R; t = ((t % 180) + 180) % 180; return t >= 179.9999 ? 0 : t; };
  const tnum = v => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);
  const texM = M => '\\left[\\begin{array}{rr}\\ci{' + tnum(M[0][0]) + '}&\\cj{' + tnum(M[0][1]) + '}\\\\\\ci{' + tnum(M[1][0]) + '}&\\cj{' + tnum(M[1][1]) + '}\\end{array}\\right]';
  const snap = (v, step = 0.05, mag = 0.1) => { const r = Math.round(v); if (Math.abs(v - r) < mag) return r; return Math.round(v / step) * step; };
  function eigInfo(A) {
    const [[a, b], [c, d]] = A;
    const s = Math.max(1, Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d));
    if (Math.abs(b) < 1e-9 * s && Math.abs(c) < 1e-9 * s && Math.abs(a - d) < 1e-9 * s) return { kind: 'all', dirs: [], vals: [(a + d) / 2] };
    const E = LA.eig2(A);
    if (!E.real) return { kind: 'none', dirs: [], vals: [], re: E.re, im: E.im };
    if (Math.abs(E.l1 - E.l2) < 1e-9 * s) return { kind: 'one', dirs: [lineAng(E.v1)], vals: [E.l1] };
    return { kind: 'two', dirs: [lineAng(E.v1), lineAng(E.v2)], vals: [E.l1, E.l2] };
  }
  function warpGrid(p, M, al) {
    const c = Theme.c, g = p.ctx;
    al *= p.ga;
    if (al <= 0.003) return;
    const v = p.v, corners = [[v.xmin, v.ymin], [v.xmax, v.ymin], [v.xmin, v.ymax], [v.xmax, v.ymax]];
    let R = Math.max(...corners.map(q => Math.max(Math.abs(q[0]), Math.abs(q[1]))));
    const Mi = inv2(M);
    if (Mi && Math.abs(det2(M)) > 2e-3) R = Math.max(R, ...corners.map(q => { const w = mv2(Mi, q); return Math.max(Math.abs(w[0]), Math.abs(w[1])); }));
    else R *= 4;
    R = Math.min(Math.ceil(R) + 1, 40);
    const P = (x, y) => [p.X(M[0][0] * x + M[0][1] * y), p.Y(M[1][0] * x + M[1][1] * y)];
    const lines = ks => {
      g.beginPath();
      for (const k of ks) {
        let a = P(k, -R), b = P(k, R); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
        a = P(-R, k); b = P(R, k); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
      }
    };
    g.save(); g.lineCap = 'butt'; g.setLineDash([]);
    const ks = []; for (let k = -R; k <= R; k++) if (k) ks.push(k);
    lines(ks); g.strokeStyle = c.blue; g.globalAlpha = al * 0.4; g.lineWidth = 1; g.stroke();
    lines([0]); g.strokeStyle = c.ink; g.globalAlpha = al * 0.6; g.lineWidth = 1.4; g.stroke();
    g.restore();
  }
  function tipLabel(p, key, tex, v, o = {}) {
    const px = p.X(v[0]), py = p.Y(v[1]), dx = px - p.X(0), dy = py - p.Y(0), L = Math.hypot(dx, dy), off = o.off || 16;
    const ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 16, color: o.color, alpha: o.alpha, bg: o.bg });
  }
  /** 一支向量 x 被 M 转开的角度（按直线算，归到 (−90°, 90°]） */
  function lineTurn(M, t) {
    const x = dirv(t), y = mv2(M, x);
    let ph = Math.atan2(x[0] * y[1] - x[1] * y[0], x[0] * y[0] + x[1] * y[1]) / D2R;
    if (ph > 90) ph -= 180; else if (ph <= -90) ph += 180;
    return ph;
  }

  /* ---------- 时间轴上的矩阵 ---------- */
  function cOf(A) {
    if (!A.reached('move')) return C0;
    if (A.on('move')) return U.lerp(C0, C_MOVE, A.e('move', 0.12, 0.85, U.sine));
    if (A.on('merge')) return U.lerp(C_MOVE, C_STAR, A.e('merge', 0.05, 0.5, U.sine));
    return U.lerp(C_STAR, C_END, A.e('vanish', 0.05, 0.55, U.sine));
  }
  /** 暂停探索时，用户拖出的两列优先 */
  function Mnow(A) {
    const a1 = A.param('a1', [A_A, cOf(A)]), a2 = A.param('a2', [A_B, A_D]);
    return [[a1[0], a2[0]], [a1[1], a2[1]]];
  }
  const exploring = A => Object.keys(A.over).length > 0;

  Book.film('eigen', {
    after: 'hunt', id: 'film', title: '长镜头：方向不变',
    intro: [
      '这一幕是一段**长镜头**：一圈向量被同一个矩阵作用，看哪些方向不转；再一点点改矩阵，看这些方向怎样移动、合并、消失。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或点下面的任意一步跳过去。从第四步起，暂停时可以拖动矩阵两列的箭头尖，自己改矩阵试试。',
    ],
    outro: [
      '不转的方向不是总有的：可能有两条、一条，也可能一条都没有。下一章会看到，是哪一种，只要看 $A$ 的两个数：迹与行列式。',
    ],
    film: {
      title: '方向不变',
      aspect: 0.66,
      legend: [['gold', '$\\vec x$'], ['violet', '$A\\vec x$'], ['blue', '不转的方向']],
      plot: { xmin: -3.6, xmax: 3.6, ymin: -2.75, ymax: 1.85, equal: true, grid: true, axes: false, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false },
      steps: [
        { id: 'ring', dur: 10, title: '一圈向量', tex: '\\cx{\\vec x}=(\\cos\\theta,\\ \\sin\\theta)',
          say: [[0, '单位圆上一圈金色的向量，指向各个方向。'], [0.5, '接下来，同一个矩阵 $A$ 同时作用在每一支上。']] },
        { id: 'apply', dur: 14, title: '几乎都转开了', tex: '\\cx{\\vec x}\\ \\longmapsto\\ \\cb{A\\vec x}',
          say: [[0, '网格变形，每一支金色箭头被送到紫色的 $A\\vec x$。'], [0.36, '几乎每一支都被转开了：单位圆变成一个斜着的椭圆。'], [0.66, '只有两条蓝线上的向量没有转——它们只是变长或变短。']] },
        { id: 'stretch', dur: 12, title: '只是伸缩', tex: 'A\\ck{\\vec v_1}=\\ck{1.8}\\,\\ck{\\vec v_1},\\qquad A\\ck{\\vec v_2}=\\ck{0.7}\\,\\ck{\\vec v_2}',
          say: [[0, '在这两条线上，$A$ 只做一件事：乘一个数。'], [0.36, '一条乘 1.8，伸长；另一条乘 0.7，缩短。这两个数就是特征值。'], [0.68, '下方的曲线记下每个方向转开了多少度：它穿过 0 的两处，正是这两条线。']] },
        { id: 'move', dur: 13, title: '改一改矩阵', tex: 'A=\\begin{bmatrix}\\ci{1.6}&\\cj{0.6}\\\\\\ci{c}&\\cj{0.9}\\end{bmatrix},\\quad c\\ \\text{变小}',
          say: [[0, '现在一点点改矩阵：把第一列 $\\vec a_1$ 往下拉。'], [0.4, '两条蓝线跟着转，越靠越近；下方曲线的两个零点也在靠拢。']] },
        { id: 'merge', dur: 11, title: '两条合成一条', tex: '\\ck{\\lambda_1}=\\ck{\\lambda_2}=1.25',
          say: [[0, '继续拉——两条线合成了一条。'], [0.45, '曲线刚好碰一下 0：只剩一个不转的方向，两个特征值一样大。']] },
        { id: 'vanish', dur: 12, title: '一条也没有', tex: '\\ck{\\lambda}=1.25\\pm0.60\\,i',
          say: [[0, '再往下拉，那条线也消失了。'], [0.38, '曲线整个离开了 0：每个方向都被转开，$A$ 成了"旋转加伸缩"。'], [0.7, '特征值变成一对复数——本章的高观点一幕会讲它的意思。']] },
      ],
      camera(p) { p.camera(-3.6, 3.6, -2.75, 1.85); },
      draw(p, A) {
        const c = Theme.c, ex = exploring(A), M = Mnow(A), info = eigInfo(M);
        const intro = ex ? 1 : A.e('ring', 0, 0.12);
        const t = ex ? 1 : (A.reached('apply') ? A.e('apply', 0.08, 0.42, U.sine) : 0);
        const Mt = [[1 + t * (M[0][0] - 1), t * M[0][1]], [t * M[1][0], 1 + t * (M[1][1] - 1)]];
        const lineVis = ex ? 1 : (A.reached('apply') ? A.e('apply', 0.6, 0.78) : 0);
        const lamVis = ex ? 1 : (A.reached('stretch') ? A.e('stretch', 0.25, 0.4) : 0);
        const stripVis = ex ? 1 : (A.reached('stretch') ? A.e('stretch', 0.6, 0.75) : 0);
        const colVis = ex ? 1 : (A.reached('move') ? A.e('move', 0, 0.12) : 0);

        warpGrid(p, Mt, 0.35 * intro);
        p.circle(0, 0, 1, { color: c.ink2, width: 1.2, alpha: 0.4 * intro, glow: false });
        if (t > 0.01) {
          const ell = [];
          for (let k = 0; k <= 120; k++) { const a = k / 120 * 2 * Math.PI; ell.push(mv2(Mt, [Math.cos(a), Math.sin(a)])); }
          p.path(ell, { color: c.violet, width: 1.2, alpha: 0.5 * t, dash: [5, 5], glow: false });
        }
        /* 不转的直线 */
        if (lineVis > 0) info.dirs.forEach((d, i) => {
          const u = dirv(d);
          p.seg(-9 * u[0], -9 * u[1], 9 * u[0], 9 * u[1], { color: c.blue, width: i ? 1.6 : 2.2, alpha: 0.6 * lineVis });
        });
        /* 一圈向量 */
        for (let j = 0; j < N; j++) {
          const th = j * 360 / N + 7.5, x = dirv(th);
          const a = ex ? 1 : A.e('ring', 0.1 + j * 0.016, 0.2 + j * 0.016);
          if (a <= 0) continue;
          const y = mv2(Mt, x), near = lineVis > 0.5 && info.dirs.some(d => lineDiff(th, d) < 3);
          p.vec(0, 0, x[0], x[1], { color: c.gold, width: 1.5, alpha: a * (0.9 - 0.6 * t), head: 7 });
          if (t > 0.01) p.vec(0, 0, y[0], y[1], { color: near ? c.blue : c.violet, width: 1.7, alpha: a * (0.35 + 0.5 * t), head: 8 });
        }
        /* 特征方向上的向量：只伸缩 */
        if (lineVis > 0) info.dirs.forEach((d, i) => [d, d + 180].forEach((th, s) => {
          const x = dirv(th), y = mv2(Mt, x);
          p.vec(0, 0, x[0], x[1], { color: c.gold, width: 2.2, alpha: 0.55 * lineVis, head: 9 });
          p.vec(0, 0, y[0], y[1], { color: c.blue, width: 3.2, alpha: lineVis, head: 12 });
          if (!s && lamVis > 0) tipLabel(p, 'lam' + i, '\\ck{' + (info.kind === 'one' ? '\\lambda' : '\\lambda_' + (i + 1)) + '=' + tnum(info.vals[i]) + '}', y, { off: 30, alpha: lamVis * lineVis, size: 15, bg: true });
        }));
        /* 两列（改矩阵时出现） */
        if (colVis > 0) {
          const a1 = col(M, 0), a2 = col(M, 1);
          p.vec(0, 0, a1[0], a1[1], { color: c.green, width: 2.6, head: 11, alpha: 0.85 * colVis });
          p.vec(0, 0, a2[0], a2[1], { color: c.accent, width: 2.6, head: 11, alpha: 0.85 * colVis });
          tipLabel(p, 'a1', '\\vec a_1', a1, { color: 'green', alpha: colVis, size: 15 });
          tipLabel(p, 'a2', '\\vec a_2', a2, { color: 'accent', alpha: colVis, size: 15 });
        }
        p.dot(0, 0, { color: c.ink, r: 3, alpha: intro });

        /* 下方：转角曲线（方向 0°→180°） */
        if (stripVis > 0) {
          const H = p.H, Wd = p.W, sh = Math.max(64, H * 0.23), y0 = H - sh - 8, x0 = 16, x1 = Wd - 16;
          const X = th => x0 + 34 + (x1 - x0 - 44) * th / 180, Y = ph => y0 + sh / 2 - U.clamp(ph, -55, 55) / 50 * (sh / 2 - 12);
          p.px(g => {
            g.globalAlpha = stripVis * p.ga;
            g.fillStyle = Theme.a('panel', 0.86); p._rr(x0, y0, x1 - x0, sh, 8); g.fill();
            g.strokeStyle = c.blue; g.lineWidth = 1; g.setLineDash([4, 4]); g.globalAlpha = 0.7 * stripVis * p.ga;
            g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(180), Y(0)); g.stroke(); g.setLineDash([]);
            g.globalAlpha = stripVis * p.ga; g.strokeStyle = c.violet; g.lineWidth = 1.8; g.beginPath();
            let last = null;
            for (let th = 0; th <= 180; th += 1) {
              const ph = lineTurn(M, th);
              if (last == null || Math.abs(ph - last) > 90) g.moveTo(X(th), Y(ph)); else g.lineTo(X(th), Y(ph));
              last = ph;
            }
            g.stroke();
            info.dirs.forEach(d => [d, d < 2 ? d + 180 : d > 178 ? d - 180 : null].forEach(e => { if (e == null) return; g.fillStyle = c.blue; g.beginPath(); g.arc(X(e), Y(0), 4.2, 0, 2 * Math.PI); g.fill(); }));
          });
          p.labelPx('转开的角度', x0 + 8, y0 + 11, { size: 10.5, color: c.muted, alpha: stripVis });
          p.labelPx('0°', X(0) - 6, Y(0), { size: 10, num: true, color: c.muted, align: 'right', alpha: stripVis });
          p.labelPx('方向 0° → 180°', x1 - 8, y0 + sh - 10, { size: 10.5, color: c.muted, align: 'right', alpha: stripVis });
        }

        /* 读数：矩阵与特征值 */
        p.texPx('hudM', 'A=' + texM(M), 14, 12, { ax: 0, ay: 0, size: 16, bg: true, alpha: intro });
        if (lamVis > 0) {
          let s;
          if (info.kind === 'two') s = '\\ck{\\lambda_1=' + tnum(info.vals[0]) + '},\\ \\ck{\\lambda_2=' + tnum(info.vals[1]) + '}';
          else if (info.kind === 'one') s = '\\ck{\\lambda_1=\\lambda_2=' + tnum(info.vals[0]) + '}';
          else if (info.kind === 'all') s = '\\ck{\\text{每个方向都不转}}';
          else s = '\\ck{\\lambda=' + tnum(info.re) + '\\pm' + tnum(info.im) + '\\,i}';
          p.texPx('hudL', s, p.W - 14, 12, { ax: 1, ay: 0, size: 15, bg: true, alpha: lamVis });
          const n = { two: '两条不转的直线', one: '只有一条', all: '每一条', none: '一条也没有' }[info.kind];
          p.labelPx(n, p.W - 16, 50, { align: 'right', size: 12, color: info.kind === 'none' ? c.ink2 : c.blue, bg: true, alpha: lamVis });
        }
      },
      handles: [
        { param: 'a1', color: 'green', get: A => col(Mnow(A), 0), set: (x, y) => [U.clamp(snap(x), -2.4, 2.4), U.clamp(snap(y), -1.6, 1.6)], hidden: A => !A.reached('move') && !exploring(A) },
        { param: 'a2', color: 'accent', get: A => col(Mnow(A), 1), set: (x, y) => [U.clamp(snap(x), -2.4, 2.4), U.clamp(snap(y), -1.6, 1.6)], hidden: A => !A.reached('move') && !exploring(A) },
      ],
    },
  });
})();
