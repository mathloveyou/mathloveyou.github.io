/* =========================================================
   长镜头 · 卷一第三章 —— 网格变形（插在 cols 之后，约 75 秒）
   一张方格纸与金色向量 x = (2, 1) = 2î + ĵ
   → 旋转：î、ĵ 的终点写成矩阵的两列，数字随形变实时变化
   → 转回来，剪切 → 放开，伸缩 → 翻面（ĵ 扫过 î，单位正方形由蓝变朱）
   → 两列转到同一方向：整张平面压成一条线（预告行列式）
   全程不变：原点、格线的平行与等距，以及 Ax = 2·第一列 + 1·第二列。
   暂停时可以拖动 î、ĵ 的箭头尖。
   ========================================================= */
(function () {
  'use strict';
  const D2R = Math.PI / 180;
  const I = [[1, 0], [0, 1]];
  const TH = 55 * D2R;
  const S1 = [[1, 1], [0, 1]];          // 剪切
  const D1 = [[1.6, 0], [0, 0.7]];      // 伸缩
  const F1 = [[1.2, 0.7], [0.4, -0.8]]; // 翻面之后（det < 0）
  const P1 = [[1, 2], [0.5, 1]];        // 两列同向：压成一条线（det = 0）
  const XV = [2, 1];

  /* ---------- 二维小工具（与 js/v1/c3-matrix.js 里的同名函数一致） ---------- */
  const mv2 = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv2 = M => { const d = det2(M); if (Math.abs(d) < 1e-9) return null; return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
  const col = (M, j) => [M[0][j], M[1][j]];
  const tnum = v => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);
  const texM = M => '\\left[\\begin{array}{rr}\\ci{' + tnum(M[0][0]) + '}&\\cj{' + tnum(M[0][1]) + '}\\\\\\ci{' + tnum(M[1][0]) + '}&\\cj{' + tnum(M[1][1]) + '}\\end{array}\\right]';
  const texV = (v, mac) => mac + '{\\left[\\begin{array}{r}' + tnum(v[0]) + '\\\\' + tnum(v[1]) + '\\end{array}\\right]}';
  const snap = (v, step = 0.05, mag = 0.12) => { const r = Math.round(v); if (Math.abs(v - r) < mag) return r; return Math.round(v / step) * step; };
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
    const half = []; for (let k = -R; k < R; k++) half.push(k + 0.5);
    lines(half); g.strokeStyle = c.blue; g.globalAlpha = al * 0.15; g.lineWidth = 0.8; g.stroke();
    const ks = []; for (let k = -R; k <= R; k++) if (k) ks.push(k);
    lines(ks); g.strokeStyle = c.blue; g.globalAlpha = al * 0.58; g.lineWidth = 1.15; g.stroke();
    lines([0]); g.strokeStyle = c.ink; g.globalAlpha = al * 0.78; g.lineWidth = 1.7; g.stroke();
    g.restore();
  }
  function tipLabel(p, key, tex, v, o = {}) {
    const px = p.X(v[0]), py = p.Y(v[1]), dx = px - p.X(0), dy = py - p.Y(0), L = Math.hypot(dx, dy), off = o.off || 16;
    const ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 17, color: o.color, alpha: o.alpha });
  }

  /* ---------- 时间轴上的矩阵 ---------- */
  function keyM(A) {
    if (!A.reached('rotate')) return I;
    if (A.on('rotate')) return LA.rot2(TH * A.e('rotate', 0.08, 0.5, U.sine));
    if (A.on('shear')) {
      const back = A.e('shear', 0, 0.28, U.sine);
      if (back < 1) return LA.rot2(TH * (1 - back));
      return LA.lerpM(I, S1, A.e('shear', 0.3, 0.62, U.sine));
    }
    if (A.on('stretch')) {
      const back = A.e('stretch', 0, 0.26, U.sine);
      if (back < 1) return LA.lerpM(S1, I, back);
      return LA.lerpM(I, D1, A.e('stretch', 0.28, 0.6, U.sine));
    }
    if (A.on('flip')) return LA.lerpM(D1, F1, A.e('flip', 0.1, 0.62, U.sine));
    return LA.lerpM(F1, P1, A.e('squash', 0.06, 0.55, U.sine));
  }
  /** 暂停探索时，用户拖出的 î、ĵ 优先 */
  function Mnow(A) {
    const M = keyM(A), a1 = A.param('ci', col(M, 0)), a2 = A.param('cj', col(M, 1));
    return [[a1[0], a2[0]], [a1[1], a2[1]]];
  }

  Book.film('matrix', {
    after: 'cols', id: 'film', title: '长镜头：网格变形',
    intro: [
      '这一幕是一段**长镜头**：同一张网格接连做几种变形，看矩阵里的数字怎样跟着变。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或点下面的任意一步跳过去；暂停时，可以拖动 $\\hat\\imath$、$\\hat\\jmath$ 的箭头尖自己试。',
    ],
    outro: [
      '从头到尾不变的有三样：原点；格线的平行与等距；还有 $\\cb{A\\vec x}=\\cx{2}\\,\\ci{\\vec a_1}+\\cx{1}\\,\\cj{\\vec a_2}$——$\\vec x$ 在原来格子里的位置，就是 $A\\vec x$ 在新格子里的位置。',
    ],
    film: {
      title: '网格变形',
      aspect: 0.66,
      legend: [['green', '第一列 $\\vec a_1$'], ['accent', '第二列 $\\vec a_2$'], ['gold', '$\\vec x$'], ['violet', '$A\\vec x$']],
      plot: { xmin: -4.3, xmax: 5.9, ymin: -3.0, ymax: 3.7, equal: true, grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false },
      steps: [
        { id: 'grid', dur: 10, title: '一张方格纸', tex: '\\cx{\\vec x}=\\cx{2}\\,\\ci{\\hat\\imath}+\\cx{1}\\,\\cj{\\hat\\jmath}',
          say: [[0, '一张无限大的方格纸。绿色的 $\\hat\\imath$ 向右一格，朱色的 $\\hat\\jmath$ 向上一格。'], [0.42, '金色的 $\\vec x=(2,1)$：先走 2 个 $\\hat\\imath$，再走 1 个 $\\hat\\jmath$。']] },
        { id: 'rotate', dur: 13, title: '旋转', tex: 'A=\\begin{bmatrix}\\ci{\\cos\\theta}&\\cj{-\\sin\\theta}\\\\\\ci{\\sin\\theta}&\\cj{\\cos\\theta}\\end{bmatrix}',
          say: [[0, '整张网格开始旋转。左上角记下 $\\hat\\imath$、$\\hat\\jmath$ 的终点——它们就是矩阵的两列。'], [0.5, '金色的 $\\vec x$ 被带到紫色的 $A\\vec x$：仍是 2 份绿色加 1 份朱色，首尾相接。']] },
        { id: 'shear', dur: 13, title: '剪切', tex: '\\begin{bmatrix}\\ci{1}&\\cj{1}\\\\\\ci{0}&\\cj{1}\\end{bmatrix}',
          say: [[0, '转回原样，再斜过去：$\\hat\\imath$ 不动，$\\hat\\jmath$ 歪向右边。'], [0.55, '格子变成了平行四边形，可格线依旧平行、等距，原点不动。']] },
        { id: 'stretch', dur: 12, title: '伸缩', tex: '\\begin{bmatrix}\\ci{1.6}&\\cj{0}\\\\\\ci{0}&\\cj{0.7}\\end{bmatrix}',
          say: [[0, '放开剪切，横向拉长到 1.6 倍，纵向压到 0.7 倍。'], [0.55, '矩阵只记两件事：$\\hat\\imath$ 到了哪，$\\hat\\jmath$ 到了哪。其余每一点都跟着定了。']] },
        { id: 'flip', dur: 13, title: '翻面', tex: '\\cb{A\\vec x}=\\cx{2}\\,\\ci{\\vec a_1}+\\cx{1}\\,\\cj{\\vec a_2}',
          say: [[0, '让 $\\hat\\jmath$ 扫过 $\\hat\\imath$ 的方向——'], [0.36, '一瞬间网格被压平，又从另一面展开：平面翻了个面，单位正方形由蓝变朱。'], [0.72, '翻了面，$A\\vec x$ 也还是 2 份第一列加 1 份第二列。']] },
        { id: 'squash', dur: 14, title: '压成一条线', tex: '\\ci{\\vec a_1}\\parallel\\cj{\\vec a_2}\\ \\Longrightarrow\\ \\text{平面}\\to\\text{直线}',
          say: [[0, '最后，让两列转到同一个方向。'], [0.42, '整张平面被压成一条直线，单位正方形的面积变成 0。'], [0.74, '不在这条线上的点，再也没有谁能被送到那里。"面积放大了几倍"，是第五章的主角：行列式。']] },
      ],
      camera(p) { p.camera(-4.3, 5.9, -3.0, 3.7); },
      draw(p, A) {
        const c = Theme.c, M = Mnow(A), exploring = Object.keys(A.over).length > 0;
        const intro = A.e('grid', 0, 0.12);
        const xIn = exploring ? 1 : A.e('grid', 0.38, 0.55);
        const moved = exploring ? 1 : (A.reached('rotate') ? A.e('rotate', 0.06, 0.24) : 0);
        const a1 = col(M, 0), a2 = col(M, 1), Ax = mv2(M, XV), d = det2(M);

        /* 变形后的网格 */
        warpGrid(p, M, intro);
        // 压成一条线时，把那条线点亮
        const sq = A.reached('squash') && !exploring ? A.e('squash', 0.4, 0.58) : 0;
        if (sq > 0) {
          const L = Math.hypot(a2[0], a2[1]) || 1, u = [a2[0] / L, a2[1] / L];
          p.seg(-12 * u[0], -12 * u[1], 12 * u[0], 12 * u[1], { color: c.ink, width: 3, alpha: 0.55 * sq, glow: true });
        }
        p.group(intro, () => LA.unitSquare(p, M, { fillAlpha: 0.22 }));

        /* x = 2 份第一列 + 1 份第二列 */
        p.group(xIn, () => {
          p.seg(0, 0, a1[0], a1[1], { color: c.green, width: 2.2, dash: [7, 5], alpha: 0.9 });
          p.seg(a1[0], a1[1], 2 * a1[0], 2 * a1[1], { color: c.green, width: 2.2, dash: [7, 5], alpha: 0.9 });
          p.seg(2 * a1[0], 2 * a1[1], Ax[0], Ax[1], { color: c.accent, width: 2.2, dash: [7, 5], alpha: 0.9 });
          p.dot(a1[0], a1[1], { color: c.green, r: 3 });
          p.dot(2 * a1[0], 2 * a1[1], { color: c.green, r: 3 });
          if (moved > 0.01) LA.arrow(p, XV, { color: c.gold, width: 2, alpha: 0.3 * moved });
          p.vec(0, 0, Ax[0], Ax[1], { color: c.gold, width: 3.4, head: 13, alpha: 1 - moved });
          p.vec(0, 0, Ax[0], Ax[1], { color: c.violet, width: 3.4, head: 13, alpha: moved });
          p.dot(Ax[0], Ax[1], { color: moved > 0.5 ? c.violet : c.gold, r: 4 });
        });
        tipLabel(p, 'lx', '\\cx{\\vec x}', Ax, { off: 24, alpha: xIn * (1 - moved) });
        tipLabel(p, 'lAx', '\\cb{A\\vec x}', Ax, { off: 30, alpha: xIn * moved });

        /* î、ĵ：矩阵的两列 */
        p.vec(0, 0, a1[0], a1[1], { color: c.green, width: 3.4, head: 13, alpha: intro });
        p.vec(0, 0, a2[0], a2[1], { color: c.accent, width: 3.4, head: 13, alpha: intro });
        tipLabel(p, 'li', A.reached('rotate') || exploring ? '\\vec a_1' : '\\hat\\imath', a1, { color: 'green', alpha: intro });
        tipLabel(p, 'lj', A.reached('rotate') || exploring ? '\\vec a_2' : '\\hat\\jmath', a2, { color: 'accent', alpha: intro });
        p.dot(0, 0, { color: c.ink, r: 3.5, alpha: intro });

        /* 读数：矩阵、Ax 的分解、面积倍数 */
        p.texPx('hudM', 'A=' + texM(M), 14, 12, { ax: 0, ay: 0, size: 17, bg: true, alpha: intro });
        p.texPx('hudE', '\\cb{A\\vec x}=\\cx{2}' + texV(a1, '\\ci') + '+\\cx{1}' + texV(a2, '\\cj') + '=' + texV(Ax, '\\cb'), 14, p.H - 12, { ax: 0, ay: 1, size: 14.5, bg: true, alpha: xIn });
        const dA = exploring ? 1 : (A.reached('flip') ? A.e('flip', 0, 0.12) : 0);
        if (dA > 0) {
          p.labelPx('单位正方形的面积 ×', p.W - 16, 22, { align: 'right', size: 11, color: c.muted, bg: true, alpha: dA });
          p.labelPx((Math.abs(d) < 0.005 ? 0 : d).toFixed(2), p.W - 16, 46, { align: 'right', size: 16, mono: true, color: d >= 0 ? c.blue : c.accent, bg: true, alpha: dA });
        }
      },
      handles: [
        { param: 'ci', color: 'green', get: A => col(Mnow(A), 0), set: (x, y) => [U.clamp(snap(x), -3.5, 4.5), U.clamp(snap(y), -2.6, 3.2)] },
        { param: 'cj', color: 'accent', get: A => col(Mnow(A), 1), set: (x, y) => [U.clamp(snap(x), -3.5, 4.5), U.clamp(snap(y), -2.6, 3.2)] },
      ],
    },
  });
})();
