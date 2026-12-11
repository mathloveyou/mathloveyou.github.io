/* =========================================================
   长镜头 · 卷三第六章 —— 旋转、拉伸、再旋转（插在 steps 之后，约 70 秒）
   方格纸上的单位圆与两条互相垂直的方向 v₁（蓝）、v₂（绿）
   → Vᵀ：整张平面转一下，v₁、v₂ 转到坐标轴上
   → Σ：沿坐标轴拉伸 σ₁、σ₂ 倍，圆变成横平竖直的椭圆
   → U：再转一下，和直接用 A 变换的结果重合
   → 换一个 det < 0 的矩阵：第三步先翻面再转（U 是反射）
   → 把椭圆拆成两层秩一的"条纹"：金点绕圆一圈，蓝段 + 绿段描出整个椭圆
   全程不变：蓝、绿两支箭头始终互相垂直。暂停时（三步走完之后）可以拖 A 的两列。
   小工具来自 js/v3/c6-svd.js（Book.byId('svd').kit）。
   ========================================================= */
(function () {
  'use strict';
  const PI = Math.PI;
  const K = () => Book.byId('svd').kit;
  const A1 = [[1.3, 0.8], [0.25, 0.85]];
  const A2 = [[0.5, 1.5], [1.2, 0.3]];

  /** 当前的矩阵：第五步换成会翻面的 A2；暂停探索时用户拖出的两列优先 */
  function curA(A) {
    const base = A.reached('again') && !A.reached('layers') ? A2 : A1;
    const c1 = A.param('c1', [base[0][0], base[1][0]]), c2 = A.param('c2', [base[0][1], base[1][1]]);
    return [[c1[0], c2[0]], [c1[1], c2[1]]];
  }
  /** 三步的进度 0..3（0 原样，1 转完，2 拉完，3 再转完） */
  function stageS(A) {
    if (!A.reached('vt')) return 0;
    if (A.on('vt')) return A.e('vt', 0.12, 0.78, U.sine);
    if (A.on('sigma')) return 1 + A.e('sigma', 0.1, 0.72, U.sine);
    if (A.on('u')) return 2 + A.e('u', 0.08, 0.58, U.sine);
    if (A.on('again')) return A.e('again', 0.06, 0.3, U.sine) + A.e('again', 0.36, 0.6, U.sine) + A.e('again', 0.66, 0.92, U.sine);
    return 3;
  }

  Book.film('svd', {
    after: 'steps', id: 'film', title: '长镜头：旋转、拉伸、再旋转',
    intro: [
      '这一幕是一段**长镜头**：同一张方格纸接连经过 $V^{\\mathsf T}$、$\\Sigma$、$U$ 三步，变成 $A$ 变出来的那个椭圆；再换一个会翻面的矩阵；最后把椭圆拆成两层。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或点下面的任意一步跳过去；三步走完以后暂停，可以拖两个灰色手柄（$A$ 的两列）自己试。',
    ],
    outro: [
      '从头到尾不变的是：{k|蓝}、{i|绿}两支箭头**始终互相垂直**。第一步只是转，第二步只沿坐标轴拉，第三步又只是转——垂直的方向进去，垂直的方向出来。这就是奇异值分解对每一个矩阵都成立的原因。',
    ],
    film: {
      title: '旋转、拉伸、再旋转',
      aspect: 0.68,
      legend: [['gold', '单位圆 · $\\vec x$'], ['violet', '变换后'], ['blue', '第一奇异方向'], ['green', '第二奇异方向']],
      plot: { xmin: -3.3, xmax: 3.3, ymin: -2.4, ymax: 2.5, equal: true, grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false },
      steps: [
        { id: 'circle', dur: 10, title: '一个圆，两条方向', tex: 'A\\ck{\\vec v_1}=\\ck{\\sigma_1\\vec u_1},\\ A\\ci{\\vec v_2}=\\ci{\\sigma_2\\vec u_2}',
          say: [[0, '方格纸上一个单位圆。矩阵 $A$ 会把它变成一个椭圆——这一段把这件事拆成三步。'], [0.38, '圆上有两条互相垂直的方向：蓝色的 $\\vec v_1$、绿色的 $\\vec v_2$。$A$ 会把它们送到椭圆的长轴和短轴上。']] },
        { id: 'vt', dur: 12, title: '① Vᵀ：转一下', tex: 'V^{\\mathsf T}\\ck{\\vec v_1}=\\begin{bmatrix}1\\\\0\\end{bmatrix},\\ V^{\\mathsf T}\\ci{\\vec v_2}=\\begin{bmatrix}0\\\\1\\end{bmatrix}',
          say: [[0, '第一步 $V^{\\mathsf T}$：整张平面转一下，把 $\\vec v_1$ 转到 $x$ 轴上，$\\vec v_2$ 转到 $y$ 轴上。'], [0.6, '圆还是那个圆，只是圆上的点换了位置——看小字母 F。']] },
        { id: 'sigma', dur: 12, title: '② Σ：沿坐标轴拉伸', tex: '\\Sigma=\\begin{bmatrix}\\ck{\\sigma_1}&0\\\\0&\\ci{\\sigma_2}\\end{bmatrix}',
          say: [[0, '第二步 $\\Sigma$：沿 $x$ 轴拉 $\\sigma_1$ 倍，沿 $y$ 轴拉 $\\sigma_2$ 倍。'], [0.55, '圆变成一个横平竖直的椭圆。蓝、绿两支箭头只是一长一短，仍然互相垂直。']] },
        { id: 'u', dur: 12, title: '③ U：再转一下', tex: 'A=\\ck{U}\\,\\Sigma\\,\\ci{V}^{\\mathsf T}',
          say: [[0, '第三步 $U$：再转一下，把两条轴转到 $\\vec u_1$、$\\vec u_2$ 的方向上。'], [0.6, '和直接用 $A$ 变换的结果一模一样（白色虚线）：$A=U\\Sigma V^{\\mathsf T}$。']] },
        { id: 'again', dur: 12, title: '换一个会翻面的矩阵', tex: '\\det A<0\\ \\Longrightarrow\\ U\\ \\text{是反射}',
          say: [[0, '换一个 $\\det A<0$ 的矩阵，三步再走一遍：转、拉……'], [0.64, '……第三步先翻个面、再转：这时 $U$ 是一个反射，F 变成了镜像。奇异值仍然是正的，翻面的事交给 $U$。']] },
        { id: 'layers', dur: 12, title: '两层秩一的条纹', tex: 'A\\cx{\\vec x}=\\ck{\\sigma_1(\\vec v_1\\cdot\\vec x)\\,\\vec u_1}+\\ci{\\sigma_2(\\vec v_2\\cdot\\vec x)\\,\\vec u_2}',
          say: [[0, '最后把椭圆拆成两层。第一层 $\\sigma_1\\vec u_1\\vec v_1^{\\mathsf T}$ 只看 $\\vec x$ 在 $\\vec v_1$ 上的坐标：同一条蓝色条纹上的点，都被送到蓝线上的同一点。'], [0.34, '第二层 $\\sigma_2\\vec u_2\\vec v_2^{\\mathsf T}$ 只看 $\\vec v_2$ 方向：绿色条纹，送到绿线上。'], [0.62, '两层相加：金点绕圆一圈，蓝的一段加绿的一段，正好描出整个椭圆。']] },
      ],
      camera(p) { p.camera(-3.3, 3.3, -2.4, 2.5); },
      draw(p, A) {
        const k = K(), c = Theme.c, M0 = curA(A), sv = k.svdN(M0), s = stageS(A), M = k.staged(sv, s), st = k.stageOf(s);
        const intro = A.e('circle', 0, 0.12), inLayers = A.reached('layers');
        const S1 = sv.S[0], S2 = sv.S[1];
        /* 网格与圆 */
        k.warpGrid(p, M, { alpha: (inLayers ? 0.25 : 0.45) * intro });
        if (!inLayers && (st === 1 || st === 2)) {
          p.seg(-9, 0, 9, 0, { color: c.blue, width: 1.2, alpha: 0.35, glow: false });
          p.seg(0, -9, 0, 9, { color: c.green, width: 1.2, alpha: 0.35, glow: false });
        }
        p.group(intro, () => {
          p.path(k.circ(k.I2), { close: true, color: c.gold, width: 1.3, dash: [5, 5], alpha: 0.65 });
          p.path(k.circ(M), { close: true, color: c.violet, width: 2.4, fill: Theme.a('violet', 0.07) });
        });
        // 第一步里先淡淡地预告终点的椭圆
        if (!A.reached('vt')) p.group(A.e('circle', 0.15, 0.35) * (1 - 0.6 * A.e('circle', 0.7, 0.95)), () => p.path(k.circ(M0), { close: true, color: c.violet, width: 1.2, dash: [4, 5], alpha: 0.6 }));
        // 第三步完成时：直接用 A 变换的结果（白色虚线）与三步的结果重合
        const gh = A.on('u') ? A.e('u', 0.6, 0.72) * (1 - A.e('u', 0.92, 1)) : 0;
        if (gh > 0) p.group(gh, () => { k.warpGrid(p, M0, { alpha: 0.6, color: c.ink, axes: false }); p.path(k.circ(M0), { close: true, color: c.ink, width: 2, dash: [7, 5] }); });

        if (!inLayers) {
          p.group(intro, () => k.drawF(p, M));
          /* v₁、v₂ 的去向：始终垂直 */
          const vIn = A.reached('vt') ? 1 : A.e('circle', 0.35, 0.55);
          const a1 = k.mv2(M, sv.v1), a2 = k.mv2(M, sv.v2);
          p.group(vIn, () => {
            p.vec(0, 0, a1[0], a1[1], { color: c.blue, width: 3.2, head: 12 });
            p.vec(0, 0, a2[0], a2[1], { color: c.green, width: 3.2, head: 12 });
            const L1 = k.len(a1), L2 = k.len(a2);
            if (L1 > 0.08 && L2 > 0.08) k.corner(p, [a1[0] / L1, a1[1] / L1], [a2[0] / L2, a2[1] / L2], 0.17, { alpha: 0.85 });
          });
          const lab = s < 0.005 ? ['\\vec v_1', '\\vec v_2'] : s > 2.995 ? ['\\sigma_1\\vec u_1', '\\sigma_2\\vec u_2'] : null;
          if (lab) { k.tipLabel(p, 'l1', '\\ck{' + lab[0] + '}', a1, { off: 18, alpha: vIn }); k.tipLabel(p, 'l2', '\\ci{' + lab[1] + '}', a2, { off: 18, alpha: vIn }); }
          p.labelPx(['原样', '① Vᵀ：转一下', '② Σ：沿坐标轴拉伸', '③ U：' + (sv.refl ? '翻面，再转' : '再转一下')][st], 14, p.H - 18, { size: 13, color: c.ink, bg: true, alpha: intro });
        } else {
          /* 两层秩一：条纹（输入里"同一个坐标"的点）与它们的去向 */
          const ph1 = A.e('layers', 0.02, 0.12) * (1 - A.e('layers', 0.32, 0.4));
          const ph2 = A.e('layers', 0.34, 0.44) * (1 - A.e('layers', 0.6, 0.68));
          const ph3 = A.e('layers', 0.6, 0.7);
          const stripes = (v, colr, al) => {
            if (al <= 0.003) return;
            const n = [-v[1], v[0]];
            for (let t = -3; t <= 3.001; t += 0.25) {
              const o = [v[0] * t, v[1] * t];
              p.seg(o[0] - 9 * n[0], o[1] - 9 * n[1], o[0] + 9 * n[0], o[1] + 9 * n[1], { color: colr, width: Math.abs(t % 1) < 1e-6 ? 1.4 : 0.8, alpha: al * (Math.abs(t % 1) < 1e-6 ? 0.55 : 0.28), glow: false });
            }
          };
          stripes(sv.v1, c.blue, ph1);
          stripes(sv.v2, c.green, ph2);
          // 每一层的像：一条线段（秩一：整张平面压到一条线上）
          const seg = (u, sg, colr, al) => { if (al > 0.003) p.seg(-sg * u[0], -sg * u[1], sg * u[0], sg * u[1], { color: colr, width: 5, alpha: 0.75 * al }); };
          seg(sv.u1, S1, c.blue, Math.max(ph1, 0.45 * ph3));
          seg(sv.u2, S2, c.green, Math.max(ph2, 0.45 * ph3));
          // 金点 x 在圆上转：第一、二阶段只走一小段，第三阶段转一整圈
          const th = 0.6 + (ph1 > 0 && !ph3 ? 1.1 * A.p('layers', 0.1, 0.32) : 0) + (ph2 > 0 && !ph3 ? 1.1 * A.p('layers', 0.42, 0.6) : 0) + 2 * PI * A.p('layers', 0.68, 1);
          const x = [Math.cos(th), Math.sin(th)], c1 = S1 * (sv.v1[0] * x[0] + sv.v1[1] * x[1]), c2 = S2 * (sv.v2[0] * x[0] + sv.v2[1] * x[1]);
          const b1 = [c1 * sv.u1[0], c1 * sv.u1[1]], b2 = [c2 * sv.u2[0], c2 * sv.u2[1]], Ax = [b1[0] + b2[0], b1[1] + b2[1]];
          p.vec(0, 0, x[0], x[1], { color: c.gold, width: 2.4, head: 10 });
          k.tipLabel(p, 'lx', '\\cx{\\vec x}', x, { off: 14, size: 14 });
          if (ph1 > 0.02 || ph3 > 0.02) p.group(Math.max(ph1, ph3), () => p.vec(0, 0, b1[0], b1[1], { color: c.blue, width: 3, head: 11 }));
          if (ph2 > 0.02) p.group(ph2, () => p.vec(0, 0, b2[0], b2[1], { color: c.green, width: 3, head: 11 }));
          if (ph3 > 0.02) p.group(ph3, () => {
            p.vec(b1[0], b1[1], b2[0], b2[1], { color: c.green, width: 3, head: 11 });
            p.dot(Ax[0], Ax[1], { color: c.violet, r: 5 });
            // 金点走过的那一段椭圆，描得更亮
            const t0 = 0.6, n = 80, pts = [];
            for (let i = 0; i <= n; i++) { const t = t0 + (th - t0) * i / n; pts.push(k.mv2(M0, [Math.cos(t), Math.sin(t)])); }
            p.path(pts, { color: c.violet, width: 4 });
          });
          p.labelPx(ph3 > 0.5 ? '第一层 + 第二层 = 整个椭圆' : ph2 > 0.5 ? '第二层：只看 v₂ 方向的坐标' : '第一层：只看 v₁ 方向的坐标', 14, p.H - 18, { size: 13, color: c.ink, bg: true });
        }

        /* 读数：分解式（当前一步加框）与奇异值 */
        const bx = (t, on) => (on ? '\\boxed{' + t + '}' : t);
        p.texPx('hud', 'A=' + bx('\\ck{U}', !inLayers && st === 3) + bx('\\Sigma', st === 2) + bx('\\ci{V}^{\\mathsf T}', st === 1), 14, 12, { ax: 0, ay: 0, size: 18, bg: true, alpha: intro });
        p.texPx('sig', '\\ck{\\sigma_1=' + k.tnum(S1) + '}\\quad\\ci{\\sigma_2=' + k.tnum(S2) + '}', p.W - 14, 12, { ax: 1, ay: 0, size: 15, bg: true, alpha: A.reached('sigma') ? 1 : A.e('circle', 0.4, 0.6) });
        const dA = k.det2(M0);
        p.labelPx('det A = ' + LA.fmt(dA, 2), p.W - 14, 48, { align: 'right', size: 12, mono: true, color: dA < 0 ? c.accent : c.ink2, bg: true, alpha: intro });
      },
      handles: [
        { param: 'c1', color: 'ink2', get: A => { const M = curA(A); return [M[0][0], M[1][0]]; }, set: (x, y) => [U.clamp(K().snap(x), -2.3, 2.3), U.clamp(K().snap(y), -2, 2)], hidden: A => stageS(A) < 2.99 },
        { param: 'c2', color: 'ink2', get: A => { const M = curA(A); return [M[0][1], M[1][1]]; }, set: (x, y) => [U.clamp(K().snap(x), -2.3, 2.3), U.clamp(K().snap(y), -2, 2)], hidden: A => stageS(A) < 2.99 },
      ],
    },
  });
})();
