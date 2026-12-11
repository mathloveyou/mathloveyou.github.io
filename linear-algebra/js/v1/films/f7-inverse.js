/* =========================================================
   长镜头 · 卷一第七章 —— 倒回去（插在 undo 之后，约 70 秒）
   网格变形 → 原路倒回；"倒回去"本身也是一个矩阵 A⁻¹
   → A 的两列越靠越近、行列式越来越小，A⁻¹ 的网格被拉得又长又稀
   → 数据 b 带着一圈误差，倒回去变成细长的椭圆（误差放大）
   → 行列式压到 0：平面塌成一条线，椭圆变成无尽的带子，逆变换不存在
   色彩：î / 第一列绿、ĵ / 第二列朱、网格蓝、x 金、b 与误差圆紫；误差的去向朱（那两步不画 ĵ）
   ========================================================= */
(function () {
  'use strict';
  const I2 = [[1, 0], [0, 1]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv2 = M => { const d = det2(M); return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
  const mv2 = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  function sv2(M) {
    const a = M[0][0], b = M[0][1], c = M[1][0], d = M[1][1];
    const s = a * a + b * b + c * c + d * d, dt = Math.abs(a * d - b * c);
    const r = Math.sqrt(Math.max(0, s * s / 4 - dt * dt));
    return [Math.sqrt(s / 2 + r), Math.sqrt(Math.max(0, s / 2 - r))];
  }
  const f2 = v => LA.fmt(v, 2);

  /* A(u)：第一列固定，第二列从 B0 走到与第一列共线的 B1；det A(u) = 1.6 (1 − u) */
  const A1 = [1.5, 0.4], B0 = [0.5, 1.2], B1 = [0.75, 0.2];
  const Au = u => [[A1[0], U.lerp(B0[0], B1[0], u)], [A1[1], U.lerp(B0[1], B1[1], u)]];
  const A0 = Au(0), A0i = inv2(A0);
  const X0 = [0.6, 0.8];
  const FSH = [[0.15, 0.1], [0.45, 0.1], [0.45, 0.72], [0.95, 0.72], [0.95, 0.98], [0.45, 0.98], [0.45, 1.36], [1.1, 1.36], [1.1, 1.62], [0.15, 1.62]];
  const EPS = 0.2, UMAX = 0.9995;
  const V = { xmin: -4.4, xmax: 4.4, ymin: -2.8, ymax: 2.8 };
  const LX = -2.25, RX = 2.25, HW = 2.1, HH = 2.3;

  /** 以 (ox, oy) 为原点、经 M 变换的网格 */
  function gridAt(p, M, ox, oy, o = {}) {
    const c = Theme.c, R = o.range || 10, col = o.color || c.blue, al = o.alpha != null ? o.alpha : 0.42;
    const P = (x, y) => [ox + M[0][0] * x + M[0][1] * y, oy + M[1][0] * x + M[1][1] * y];
    for (let k = -R; k <= R; k++) {
      const ax = k === 0 && o.axes !== false;
      const oo = { color: ax ? c.ink2 : col, width: ax ? 1.5 : 1, alpha: ax ? Math.min(1, al * 1.6) : al, glow: false };
      let a = P(k, -R), b = P(k, R); p.seg(a[0], a[1], b[0], b[1], oo);
      a = P(-R, k); b = P(R, k); p.seg(a[0], a[1], b[0], b[1], oo);
    }
  }
  function clipTo(p, x0, x1, y0, y1, fn) {
    const c = p.ctx;
    c.save();
    c.beginPath(); c.rect(p.X(x0), p.Y(y1), p.X(x1) - p.X(x0), p.Y(y0) - p.Y(y1)); c.clip();
    try { fn(); } finally { c.restore(); }
  }

  /* ---------- 时间轴上的几个量 ---------- */
  function uNow(A) {
    if (!A.reached('thin')) return 0;
    if (!A.reached('circle')) return 0.7 * A.e('thin', 0.12, 0.88, U.sine);
    if (!A.reached('zero')) return U.lerp(0.7, 0.92, A.e('circle', 0.32, 0.92, U.sine));
    return U.lerp(0.92, 1, A.e('zero', 0.06, 0.5, U.sine));
  }
  /** 整面网格当前的矩阵：I → A → I → A⁻¹ → A(u)⁻¹ */
  function gridM(A) {
    if (!A.reached('back')) return LA.lerpM(I2, A0, A.e('warp', 0.12, 0.6));
    if (!A.reached('thin')) {
      const b2 = A.e('back', 0.58, 0.86);
      return b2 > 0 ? LA.lerpM(I2, A0i, b2) : LA.lerpM(A0, I2, A.e('back', 0.05, 0.4));
    }
    return inv2(Au(Math.min(uNow(A), UMAX)));
  }
  const splitK = A => (A.reached('circle') ? A.e('circle', 0, 0.16) : 0);
  const thAuto = A => (A.reached('circle') ? 0.6 + 0.5 * A.sec('circle') : 0.6);
  const thNow = A => A.param('th', thAuto(A));
  const bNow = A => mv2(Au(uNow(A)), X0);

  Book.film('inverse', {
    after: 'undo', id: 'film', title: '长镜头：倒回去',
    intro: [
      '这一幕是一段**长镜头**：从"倒回去"一直看到"倒不回去"。',
      '它会自己播放。点击画面暂停，拖动时间轴，或点下面任意一步跳过去；第四步暂停时，可以拖动误差圆上的朱点，换一个误差的方向。',
    ],
    outro: [
      '颜色从头到尾不变：{i|绿}、{j|朱}是矩阵的两列，{k|蓝}是变换后的网格，{x|金}是 $\\vec x$，{b|紫}是 $\\vec b$ 和它的误差圆。后两步不再画 ĵ，朱色只表示误差的去向。',
    ],
    film: {
      title: '倒回去',
      aspect: 0.66,
      legend: [['green', 'î'], ['accent', 'ĵ · 误差'], ['gold', '$\\vec x$'], ['violet', '$\\vec b$']],
      plot: { equal: true },
      steps: [
        { id: 'warp', dur: 12, title: '变形', tex: 'A\\cx{\\vec x}=\\cb{\\vec b}',
          say: [[0, '方格里放一个金色的字母 F，和一支金色向量 $\\vec x$。'], [0.18, '矩阵 $A$ 让整张网格变形：$\\hat\\imath$、$\\hat\\jmath$ 走到 $A$ 的两列，$\\vec x$ 被送到紫色的 $\\vec b=A\\vec x$。'], [0.68, '格线依旧平行、等距，原点不动。']] },
        { id: 'back', dur: 13, title: '原路倒回', tex: 'A^{-1}A=I',
          say: [[0, '现在倒回去：每个点沿原路退回，网格恢复成方格，$\\vec b$ 回到 $\\vec x$。'], [0.44, '"倒回去"本身也是一个线性变换，它的矩阵就是 $A^{-1}$。'], [0.6, '把 $A^{-1}$ 单独作用在方格上：网格朝另一个方向变形。']] },
        { id: 'thin', dur: 16, title: '越压越扁', tex: '\\det A\\to0\\;\\Longrightarrow\\;\\|A^{-1}\\|\\to\\infty',
          say: [[0, '让 $A$ 的第二列慢慢转向第一列：$A$ 把平面压得越来越扁，行列式越来越小。'], [0.34, '$A$ 压得越扁，$A^{-1}$ 就得越用力把它撑开。'], [0.62, '看 $A^{-1}$ 的网格：被拉得又长又稀，两支基向量越伸越长。']] },
        { id: 'circle', dur: 16, title: '误差圆变成椭圆', tex: '\\Delta\\vec x=A^{-1}\\,\\Delta\\vec b',
          say: [[0, '左边是数据 $\\vec b$，带着一圈半径 $\\varepsilon$ 的误差：真值可能在圈里任何地方。'], [0.24, '倒回去，同样大小的误差圆，变成了一个细长的椭圆。'], [0.52, '误差朝某些方向时几乎不变，朝另一些方向时被放大许多倍。'], [0.8, '行列式再小一点，椭圆就更长——这就是误差放大。']] },
        { id: 'zero', dur: 13, title: '压到 0', tex: '\\det A=0\\;\\Longrightarrow\\;A^{-1}\\text{ 不存在}',
          say: [[0, '行列式压到 0：左边整个平面塌成一条线。'], [0.4, '椭圆被拉成一条没有尽头的带子：解可能在带子上的任何地方。'], [0.7, '逆变换不存在——压扁的变换，倒不回去。']] },
      ],
      camera(p) { p.camera(V.xmin, V.xmax, V.ymin, V.ymax); },
      draw(p, A) {
        const c = Theme.c;
        const sp = splitK(A), whole = 1 - sp;
        const u = uNow(A);
        const intro = A.e('warp', 0, 0.08);

        /* ---------- 前三步：整面网格 ---------- */
        if (whole > 0.002) {
          p.group(whole * intro, () => {
            const M = gridM(A);
            gridAt(p, I2, 0, 0, { color: c.ink2, alpha: 0.09, axes: false });
            gridAt(p, M, 0, 0, { alpha: 0.42 });
            // 字母 F 与 x → b（第二步后半段淡出）
            const fA = A.reached('back') ? 1 - A.e('back', 0.46, 0.58) : 1;
            if (fA > 0.002) {
              p.group(fA, () => {
                const pts = FSH.map(q => mv2(M, q));
                p.poly(pts, { fill: Theme.a('gold', 0.3), color: c.gold, width: 1.5 });
                p.vec(0, 0, X0[0], X0[1], { color: c.gold, width: 2, alpha: 0.45, dash: [5, 4] });
                const b = mv2(M, X0);
                p.vec(0, 0, b[0], b[1], { color: c.violet, width: 2.6 });
                p.tex('lb', A.reached('back') ? '\\cb{\\vec b}\\to\\cx{\\vec x}' : '\\cb{A\\vec x}', b[0], b[1], { dx: 10, dy: -6, ax: 0, ay: 1, size: 15 });
              });
            }
            // 网格的两列（第三步起是 A⁻¹ 的两列）
            p.vec(0, 0, M[0][0], M[1][0], { color: c.green, width: 3 });
            p.vec(0, 0, M[0][1], M[1][1], { color: c.accent, width: 3 });
            const lab = A.reached('back') && A.p('back', 0.58, 0.86) > 0 ? ['A^{-1}\\hat\\imath', 'A^{-1}\\hat\\jmath'] : ['\\hat\\imath', '\\hat\\jmath'];
            const end = v => [U.clamp(v[0], V.xmin + 0.4, V.xmax - 0.4), U.clamp(v[1], V.ymin + 0.3, V.ymax - 0.3)];
            const e1 = end([M[0][0], M[1][0]]), e2 = end([M[0][1], M[1][1]]);
            p.tex('li', '\\ci{' + lab[0] + '}', e1[0], e1[1], { dx: 8, dy: 10, ax: 0, ay: 0, size: 15 });
            p.tex('lj', '\\cj{' + lab[1] + '}', e2[0], e2[1], { dx: 8, dy: -6, ax: 0, ay: 1, size: 15 });
            // 左上角的矩阵
            let src = null;
            if (!A.reached('back')) src = 'A=' + LA.texMat(A0, { color: true, dec: 2 });
            else if (!A.reached('thin')) src = A.p('back', 0.5, 1) > 0 ? 'A^{-1}=' + LA.texMat(A0i, { color: true, dec: 2 }) : 'A^{-1}A=I';
            else src = 'A^{-1}=' + LA.texMat(inv2(Au(Math.min(u, UMAX))), { color: true, dec: 1 });
            p.texPx('lm', src, 16, 14, { ax: 0, ay: 0, size: 15, bg: true });
          });
          if (A.reached('thin')) {
            const Au0 = Au(u), sv = sv2(Au0);
            Film.hud(p, [['det A', f2(det2(Au0)), 'blue'], ['A⁻¹ 最多拉长', f2(1 / sv[1]) + ' 倍']], { right: true, x: 18, y: 16, alpha: whole * A.e('thin', 0.05, 0.15) });
          }
        }

        /* ---------- 后两步：数据与解，两块面板 ---------- */
        if (sp > 0.002) {
          const M = Au(u), Mi = inv2(Au(Math.min(u, UMAX))), b = mv2(M, X0), th = thNow(A);
          const e = [EPS * Math.cos(th), EPS * Math.sin(th)], ex = mv2(Mi, e);
          p.group(sp, () => {
            // 左：输出，b 与误差圆
            clipTo(p, LX - HW, LX + HW, -HH, HH, () => {
              gridAt(p, M, LX, 0, { alpha: 0.4 });
              if (u > 0.999) {
                const n = Math.hypot(A1[0], A1[1]);
                p.seg(LX - A1[0] / n * 6, -A1[1] / n * 6, LX + A1[0] / n * 6, A1[1] / n * 6, { color: c.blue, width: 3 });
              }
              p.circle(LX + b[0], b[1], EPS, { fill: Theme.a('violet', 0.22), color: c.violet, width: 1.8 });
              p.dot(LX + b[0], b[1], { color: c.violet, r: 4.5 });
              p.vec(LX + b[0], b[1], e[0], e[1], { color: c.accent, width: 2, head: 7 });
            });
            // 右：倒回去的解 x 与误差椭圆
            clipTo(p, RX - HW, RX + HW, -HH, HH, () => {
              gridAt(p, I2, RX, 0, { color: c.ink2, alpha: 0.12 });
              const pts = [];
              for (let k = 0; k <= 120; k++) { const t = k / 120 * Math.PI * 2; const w = mv2(Mi, [EPS * Math.cos(t), EPS * Math.sin(t)]); pts.push([RX + X0[0] + w[0], X0[1] + w[1]]); }
              p.poly(pts, { fill: Theme.a('accent', 0.2), color: c.accent, width: 1.6, glow: false });
              p.vec(RX + X0[0], X0[1], ex[0], ex[1], { color: c.accent, width: 2.2, head: 8 });
              p.dot(RX + X0[0], X0[1], { color: c.gold, r: 5 });
            });
            for (const cx of [LX, RX]) p.rect(cx - HW, -HH, 2 * HW, 2 * HH, { color: Theme.a(c.ink2, 0.35), width: 1, glow: false });
            p.arrow(-0.12, 0, 0.12, 0, { color: c.ink2, width: 1.4, head: 7, glow: false });
            p.label('数据 b（带误差）', LX - HW, HH, { dx: 8, dy: 13, size: 12, color: c.violet, bg: true });
            p.label('倒回去：解 x', RX - HW, HH, { dx: 8, dy: 13, size: 12, color: c.gold, bg: true });
            p.tex('lAi', 'A^{-1}', 0, 0, { dy: -14, size: 14, color: 'ink2' });
            if (u > 0.999) p.label('A⁻¹ 不存在', RX, -HH, { dy: -16, align: 'center', size: 13, color: c.accent, bg: true });
          });
          const sv = sv2(M);
          Film.hud(p, [['误差圆半径 ε', f2(EPS), 'violet'], ['解的误差最多', u > 0.999 ? '∞' : f2(EPS / sv[1]), 'accent'], ['det A', f2(det2(M)), 'blue']],
            { row: true, x: 18, y: Math.min(p.H - 34, p.Y(-HH) + 5), gap: Math.min(150, (p.W - 36) / 3), size: 13, alpha: sp });
        }
      },
      handles: [
        { param: 'th', color: 'accent', r: 6.5,
          hidden: A => !(A.reached('circle') && splitK(A) > 0.9),
          get: A => { const b = bNow(A), th = thNow(A); return [LX + b[0] + EPS * Math.cos(th), b[1] + EPS * Math.sin(th)]; },
          set: (x, y, A) => { const b = bNow(A); return Math.atan2(y - b[1], x - LX - b[0]); } },
      ],
    },
  });
})();
