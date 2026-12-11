/* =========================================================
   长镜头 · 卷一第四章 —— 先转再剪
   网格先转 90°（R），再剪切（S），记下 î、ĵ 的终点：SR
   → 倒带，换成先剪再转：终点不同，RS ≠ SR
   → 两步合成一个矩阵，从原样一次变到位；金色 x：(SR)x = S(Rx)
   → 升到三维：先绕地轴转经度，再绕 x 轴转纬度，北京的东、北、天对准 x、y、z
   画面是时间的纯函数；小工具来自第四章（Book.byId('compose').kit）。
   ========================================================= */
(function () {
  'use strict';
  const ch = Book.byId('compose');
  const K = ch && ch.kit;
  if (!K) { console.warn('f4-compose：找不到第四章的小工具'); return; }
  const { I2, SH, gridAt, basisAt, fShape, globeDraw, enuPart, enuR, lonAng, latAng, tm } = K;
  const PI = Math.PI;
  const R90 = LA.rot2(PI / 2), S1 = SH(1);
  const SR = LA.mul(S1, R90), RS = LA.mul(R90, S1);
  const HOME = LA.GPS.home;
  const X0 = [1.5, 0.5];

  /** 每一刻的 2×2 矩阵 */
  function M2(A) {
    if (A.on('rot')) return LA.rot2(PI / 2 * A.e('rot', 0.14, 0.6, U.sine));
    if (A.on('shear')) return LA.mul(SH(A.e('shear', 0.12, 0.58, U.sine)), R90);
    if (A.on('swap')) {
      if (A.p('swap', 0.02, 0.2) < 1) {                      // 倒带：先撤剪切，再撤旋转
        const k = A.e('swap', 0.02, 0.2, U.sine);
        return k < 0.5 ? LA.mul(SH(1 - 2 * k), R90) : LA.rot2(PI / 2 * (2 - 2 * k));
      }
      const s1 = A.e('swap', 0.26, 0.5, U.sine), s2 = A.e('swap', 0.56, 0.8, U.sine);
      return LA.mul(LA.rot2(PI / 2 * s2), SH(s1));
    }
    if (A.on('merge')) {
      if (A.p('merge', 0, 0.14) < 1) return LA.lerpM(RS, I2, A.e('merge', 0, 0.14, U.sine));
      return LA.lerpM(I2, SR, A.e('merge', 0.22, 0.6, U.sine));
    }
    return SR;
  }
  function stageText(A) {
    if (A.on('rot')) return '先转 90°：R';
    if (A.on('shear')) return '再剪切：S R';
    if (A.on('swap')) return A.p('swap') < 0.22 ? '倒带' : A.p('swap') < 0.53 ? '换个次序，先剪切：S' : '再转 90°：R S';
    if (A.on('merge')) return A.p('merge') < 0.2 ? '回到原样' : '一步到位：S R';
    return '';
  }
  const xNow = A => A.param('x', X0);

  function draw2D(p, A) {
    const c = Theme.c, M = M2(A);
    const intro = A.e('rot', 0, 0.08);
    gridAt(p, I2, { color: c.ink2, alpha: 0.1, range: 9, axes: false });
    p.group(intro, () => {
      gridAt(p, M, { range: 9 });
      // 记下的终点：先转再剪（SR）
      const gSR = A.on('shear') ? A.e('shear', 0.62, 0.74) : (A.on('swap') || A.on('merge')) ? 1 : A.reached('globe') ? 1 : 0;
      if (gSR > 0) {
        fShape(p, SR, { fill: false, dash: [5, 4], color: 'violet', alpha: 0.5 * gSR });
        p.circle(1, 1, 0.13, { color: c.green, width: 1.5, dash: [3, 3], alpha: gSR, glow: false });
        p.circle(-1, 0, 0.13, { color: c.accent, width: 1.5, dash: [3, 3], alpha: gSR, glow: false });
        p.tex('gSRi', '\\ci{(1,1)}', 1, 1, { dx: 14, dy: 4, ax: 0, ay: 0, size: 14, alpha: gSR, bg: true });
        p.tex('gSRj', '\\cj{(-1,0)}', -1, 0, { dx: -10, dy: 12, ax: 1, ay: 0, size: 14, alpha: gSR, bg: true });
      }
      // 只转 90° 时：R 的两列
      const gR = A.on('rot') ? A.e('rot', 0.64, 0.74) : A.on('shear') ? 1 - A.e('shear', 0, 0.1) : 0;
      if (gR > 0) {
        p.tex('gRi', '\\ci{(0,1)}', 0, 1, { dx: 12, dy: -6, ax: 0, ay: 1, size: 14, alpha: gR, bg: true });
        p.tex('gRj', '\\cj{(-1,0)}', -1, 0, { dx: -10, dy: -8, ax: 1, ay: 1, size: 14, alpha: gR, bg: true });
      }
      // 换了次序之后的终点：RS
      const gRS = A.on('swap') ? A.e('swap', 0.82, 0.92) : A.on('merge') ? 1 - A.e('merge', 0, 0.1) : 0;
      if (gRS > 0) {
        p.tex('gRSi', '\\ci{(0,1)}', 0, 1, { dx: 12, dy: -6, ax: 0, ay: 1, size: 14, alpha: gRS, bg: true });
        p.tex('gRSj', '\\cj{(-1,1)}', -1, 1, { dx: -10, dy: -8, ax: 1, ay: 1, size: 14, alpha: gRS, bg: true });
      }
      fShape(p, M);
      basisAt(p, M);
      // 第四步：金色 x 与它的像
      const xA = A.on('merge') ? A.e('merge', 0.62, 0.72) : 0;
      if (xA > 0) {
        const x = xNow(A), rx = LA.mv(R90, x), srx = LA.mv(SR, x);
        p.group(xA, () => {
          p.vec(0, 0, x[0], x[1], { color: c.gold, width: 2.4 });
          p.vec(0, 0, rx[0], rx[1], { color: c.violet, width: 1.6, alpha: 0.55, dash: [4, 4] });
          p.seg(rx[0], rx[1], srx[0], srx[1], { color: Theme.a('violet', 0.7), width: 1.2, dash: [2, 4] });
          p.vec(0, 0, srx[0], srx[1], { color: c.violet, width: 2.8 });
        });
        p.tex('lx', '\\cx{\\vec x}', x[0], x[1], { dx: 10, dy: 8, ax: 0, ay: 0, size: 15, alpha: xA });
        p.tex('lrx', '\\cb{R\\vec x}', rx[0], rx[1], { dx: -8, dy: -6, ax: 1, ay: 1, size: 14, alpha: xA * 0.8 });
        p.tex('lsrx', '\\cb{(SR)\\vec x=S(R\\vec x)}', srx[0], srx[1], { dx: 10, dy: -8, ax: 0, ay: 1, size: 14, alpha: xA, bg: true });
      }
      p.texPx('mat', tm(M), 14, 12, { ax: 0, ay: 0, size: 15, bg: true });
      p.labelPx(stageText(A), p.W - 14, 22, { align: 'right', size: 13, color: c.ink2, bg: true });
    });
  }

  function draw3D(p, A) {
    const c = Theme.c, lat = HOME.lat, lon = HOME.lon;
    const cam = LA.camFit(p, { yaw: 0, pitch: 0.5 }, { fit: 1.62, center: [0, 0, 0.16] });
    const k1 = A.e('globe', 0.18, 0.48, U.sine), k2 = A.e('globe', 0.55, 0.84, U.sine);
    const g = globeDraw(p, cam, enuPart(lat, lon, k1, k2), { lat, lon, R: 1, L: 0.45, target: U.smooth(k2 * 2 - 0.4), name: '北京' });
    p.texPx('gf', 'R_x(' + LA.fmt(latAng(lat) * k2, 1) + '^\\circ)\\;R_z(' + LA.fmt(lonAng(lon) * k1, 1) + '^\\circ)', 14, 12, { ax: 0, ay: 0, size: 14, color: c.ink2, bg: true });
    const fin = A.e('globe', 0.86, 0.94);
    if (fin > 0) p.texPx('gR', 'R=' + tm(enuR(lat, lon), { color: null, rowColor: ['\\ci', '\\cj', '\\ck'], dec: 2 }), 14, 48, { ax: 0, ay: 0, size: 13, alpha: fin, bg: true });
    const txt = k1 < 0.02 ? (g.front ? '北京' : '北京此刻在地球背面') : k2 < 0.02 ? '先绕地轴转（经度）' : k2 < 0.98 ? '再绕 x 轴转（纬度）' : '东 = x，北 = y，天 = z';
    p.labelPx(txt, p.W - 14, 22, { align: 'right', size: 13, color: c.ink2, bg: true });
  }

  Book.film('compose', {
    after: 'order', id: 'film', title: '长镜头：先转再剪',
    intro: [
      '这一幕是一段**长镜头**：一口气看完"先转再剪"与"先剪再转"，再把两步合成一个矩阵；最后升到三维，把地球转到你脚下。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去；暂停时，带光晕的点可以用手拖。',
    ],
    outro: [
      '颜色从头到尾不变：{i|绿}是 î、第一列、东，{j|朱}是 ĵ、第二列、北，{k|蓝}是变换后的格线与天，{x|金}是输入的 $\\vec x$，{b|紫}是变换后的图形与 $\\vec x$ 的像。',
    ],
    film: {
      title: '先转再剪',
      aspect: 0.72,
      legend: [['green', 'î · 东'], ['accent', 'ĵ · 北'], ['blue', '格线 · 天'], ['violet', '像']],
      plot: { xmin: -3.6, xmax: 3.6, ymin: -2.4, ymax: 2.7, equal: true },
      steps: [
        { id: 'rot', dur: 13, title: '先转 90°', tex: 'R=\\begin{bmatrix}\\ci{0}&\\cj{-1}\\\\\\ci{1}&\\cj{0}\\end{bmatrix}',
          say: [[0, '一张网格：绿色的 î、朱色的 ĵ，还有一个字母 F。'], [0.12, '先逆时针转 90°：整张网格跟着转，格线依旧平行、等距。'], [0.64, 'î 落到 (0, 1)，ĵ 落到 (−1, 0)——这就是旋转矩阵 R 的两列。']] },
        { id: 'shear', dur: 13, title: '再剪切', tex: 'S\\,R=\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}\\begin{bmatrix}0&-1\\\\1&0\\end{bmatrix}=\\begin{bmatrix}\\ci{1}&\\cj{-1}\\\\\\ci{1}&\\cj{0}\\end{bmatrix}',
          say: [[0, '在转过的网格上，再做一次剪切 S：每个点往右推，推多远看它有多高。'], [0.6, '记下终点：î 在 (1, 1)，ĵ 在 (−1, 0)。两步合起来的矩阵是 SR——先做的写在右边。']] },
        { id: 'swap', dur: 16, title: '换个次序', tex: 'R\\,S=\\begin{bmatrix}\\ci{0}&\\cj{-1}\\\\\\ci{1}&\\cj{1}\\end{bmatrix}\\ne S\\,R',
          say: [[0, '倒带，回到原样。'], [0.24, '这回先剪切……'], [0.53, '……再转 90°。'], [0.8, 'î 到了 (0, 1)，ĵ 到了 (−1, 1)，和刚才记下的终点（虚线）不一样：RS ≠ SR。']] },
        { id: 'merge', dur: 13, title: '合成一个矩阵', tex: '(SR)\\,\\cx{\\vec x}=S\\,(R\\,\\cx{\\vec x})',
          say: [[0, '回到"先转再剪"。两步合起来，就是一个矩阵 SR——'], [0.22, '所以可以一步到位：网格从原样直接变成 SR，正好落在记下的终点上。'], [0.64, '金色的 x 先转、再剪，和直接乘 SR，到的是同一个地方。']] },
        { id: 'globe', dur: 15, title: '三维：换到你脚下', tex: 'R=R_x(\\varphi-90^\\circ)\\,R_z(-90^\\circ-\\lambda)',
          say: [[0, '升到三维。北京此刻在地球背面，东、北、天三支箭头是虚的。'], [0.16, '先绕地轴转 −(90° + 经度)：北京转到正面，它的"东"对准 x 轴。'], [0.52, '再绕 x 轴转 纬度 − 90°：北京来到球顶，"北"对准 y，"天"对准 z。'], [0.86, '两个旋转相乘，R 的三行就是北京的东、北、天——地心坐标换到了你脚下。']] },
      ],
      camera(p) { p.camera(-3.6, 3.6, -2.4, 2.7); },
      draw(p, A) {
        const k3 = A.reached('globe') ? A.e('globe', 0.02, 0.14) : 0;
        if (k3 < 0.998) p.group(1 - k3, () => draw2D(p, A));
        if (k3 > 0.002) p.group(k3, () => draw3D(p, A));
      },
      handles: [
        { param: 'x', color: 'gold', hidden: A => !(A.on('merge') && A.p('merge') > 0.62),
          get: A => xNow(A),
          set: (x, y) => [U.clamp(x, -2.4, 2.4), U.clamp(y, -1.6, 1.6)] },
      ],
    },
  });
})();
