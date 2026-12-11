/* =========================================================
   长镜头 · 卷一第五章 —— 面积的倍数
   单位正方形被拉伸（面积 1 → 2 → 3）→ 剪切：形状在变，面积始终是 3
   → ĵ 慢慢转过 î：面积缩到 0、变成负数，平行四边形翻面变朱（字母 F 成了反写）
   → ĵ 落到 î 的直线上：整张网格塌成一条线，det = 0
   → 抬头：俯视的平面倾斜成三维，k̂ 升起，正方形长成立方体，再变成平行六面体，体积读数跟着走
   画面全部经同一个正交相机投影：前四步相机正对平面（俯视），第五步才倾斜，所以二维到三维是连续的。
   ========================================================= */
(function () {
  'use strict';
  const lerp = U.lerp;
  const V0 = { xmin: -3.3, xmax: 4.5, ymin: -2.3, ymax: 3.3 };
  const IV = [2, 0.5];                                 // 第三、四步里 î 的像
  const J0 = [1, 1.5], LJ = Math.hypot(1, 1.5), AJ0 = Math.atan2(1.5, 1), AJ1 = -0.62;
  const J1 = [LJ * Math.cos(AJ1), LJ * Math.sin(AJ1)];  // 翻面之后 ĵ 的像
  const JF = [1, 0.25];                                // 与 î 共线：压扁
  const MA = [[1.4, 0.5, 0.3], [0.2, 1.2, 0.4], [0, 0.1, 1.3]];
  const MB = [[1.4, 0.5, 1.0], [0.2, 1.2, 0.9], [0, 0.1, 0.35]];
  const GLYPH = [[0.25, 0.12], [0.42, 0.12], [0.42, 0.44], [0.68, 0.44], [0.68, 0.59], [0.42, 0.59], [0.42, 0.74], [0.76, 0.74], [0.76, 0.9], [0.25, 0.9]];
  const CELLS = [[-2, 1], [1, -2], [-1, -1], [2, 1]];
  const lv = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const snap = v => Math.round(v * 10) / 10;
  const f2 = v => U.fmt(v, 2, { fixed: true });

  /** 二维阶段：î、ĵ 的像（时间的纯函数；暂停时可被拖动覆盖） */
  function basis2(A) {
    let i = [1, 0], j = [0, 1];
    if (A.on('stretch')) {
      i = [lerp(1, 2, A.e('stretch', 0.14, 0.42)), 0];
      j = [0, lerp(1, 1.5, A.e('stretch', 0.56, 0.84))];
    } else if (A.on('shear')) {
      i = [2, 0];
      let b = 0;
      if (A.p('shear', 0.06) > 0) b = A.p('shear', 0, 0.28) < 1 ? lerp(0, -0.7, A.e('shear', 0.06, 0.28, U.sine)) : lerp(-0.7, 1, A.e('shear', 0.28, 0.54, U.sine));
      j = [b, 1.5];
      const cc = lerp(0, 0.5, A.e('shear', 0.64, 0.9));
      i = [2, cc];
    } else if (A.on('flip')) {
      i = IV;
      const t = lerp(AJ0, AJ1, A.e('flip', 0.06, 0.72, U.sine));
      j = [LJ * Math.cos(t), LJ * Math.sin(t)];
    } else if (A.on('squash')) {
      i = IV; j = lv(J1, JF, A.e('squash', 0.06, 0.5, U.sine));
    } else if (A.reached('cube')) {
      const e = A.e('cube', 0, 0.14);
      i = lv(IV, [1, 0], e); j = lv(JF, [0, 1], e);
    }
    if (!A.reached('cube')) { i = A.param('I', i); j = A.param('J', j); }
    return { i, j };
  }
  /** 整个变换（3×3）：二维阶段 k̂ 压成 0（不画）；第五步 k̂ 升起，再走向 MA、MB */
  function matrix(A) {
    const { i, j } = basis2(A);
    let M = [[i[0], j[0], 0], [i[1], j[1], 0], [0, 0, 0]];
    if (A.reached('cube')) {
      M[2][2] = A.e('cube', 0.3, 0.46);
      if (A.p('cube', 0.5) > 0) M = LA.lerpM(M, MA, A.e('cube', 0.5, 0.72));
      if (A.p('cube', 0.78) > 0) M = LA.lerpM(MA, MB, A.e('cube', 0.78, 0.96));
    }
    return M;
  }
  /** 相机：0 = 正对平面（与 p.X/p.Y 完全一致），1 = 斜着看的三维 */
  function camera3(p, A) {
    const k = A.reached('cube') ? A.e('cube', 0.1, 0.34, U.sine) : 0;
    const drift = A.reached('cube') ? 0.32 * A.e('cube', 0.36, 1, U.sine) : 0;
    const yaw = lerp(0, -0.55, k) - drift, pitch = lerp(Math.PI / 2, 0.46, k);
    const sc0 = p.sx(1), sc1 = Math.min(p.W / 5.6, p.H / 3.7);
    const c1 = LA.cam({ yaw, pitch, scale: sc1 }), q = c1.P(0.85, 0.75, 0.7);
    return { k, cam: LA.cam({ yaw, pitch, scale: lerp(sc0, sc1, k), cx: lerp(p.X(0), p.W / 2 - q[0], k), cy: lerp(p.Y(0), p.H * 0.56 - q[1], k) }) };
  }

  Book.film('det', {
    after: 'zero', id: 'film', title: '长镜头：面积的倍数',
    intro: [
      '这一幕是一段**长镜头**：一口气看完面积的倍数怎样跟着变换连续变化——拉伸、剪切、翻面、压扁，最后升到三维。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去；在平面上的几步里，暂停后可以拖动 $\\ci{\\hat\\imath}$、$\\cj{\\hat\\jmath}$ 的终点。',
    ],
    outro: [
      '留意"变化中的不变"：剪切时形状一直在变，面积却始终是 3。翻面时，面积先缩到 0 再变成负数——行列式是连续变化的，想从正变到负，必须经过 0。',
    ],
    film: {
      title: '面积的倍数',
      aspect: 0.72,
      legend: [['green', '$\\hat\\imath$'], ['accent', '$\\hat\\jmath$ · 翻面'], ['blue', '$\\hat k$ · 面积']],
      plot: { equal: true },
      steps: [
        { id: 'stretch', dur: 13, title: '拉伸：面积 1 → 3', tex: '\\det\\begin{bmatrix}\\ci{2}&\\cj{0}\\\\\\ci{0}&\\cj{1.5}\\end{bmatrix}=2\\times1.5=3',
          say: [[0, '$\\hat\\imath$ 与 $\\hat\\jmath$ 围成的单位正方形，面积是 1。'], [0.14, '把 $\\hat\\imath$ 拉长到 2 倍：每一格都变成 2 倍宽，面积 ×2。'], [0.56, '再把 $\\hat\\jmath$ 拉长到 1.5 倍：2 × 1.5 = 3。每一格都一样。']] },
        { id: 'shear', dur: 14, title: '剪切：面积不变', tex: '\\ci{a}\\cj{d}-\\cj{b}\\ci{c},\\quad c=0\\ \\text{时}\\ =ad',
          say: [[0, '让 $\\hat\\jmath$ 的终点沿水平方向滑动：平行四边形歪向一边。'], [0.28, '底没变，高也没变——面积始终是 3。$c=0$ 时，$ad-bc$ 里的 $bc$ 一直是 0。'], [0.62, '再把 $\\hat\\imath$ 往上抬一点：$c$ 不再是 0，面积变成 $3-1\\times0.5=2.5$。']] },
        { id: 'flip', dur: 16, title: '翻面：经过 0，变成负数', tex: '\\det A<0',
          say: [[0, '现在让 $\\hat\\jmath$ 慢慢往下转，转向 $\\hat\\imath$。'], [0.2, '平行四边形越来越扁，面积越来越小……'], [0.42, '$\\hat\\jmath$ 与 $\\hat\\imath$ 共线的一刻，面积是 0。'], [0.56, '继续转：$\\hat\\jmath$ 跑到 $\\hat\\imath$ 的顺时针一侧，行列式变成负数——平面翻了面，字母 F 成了反写。']] },
        { id: 'squash', dur: 12, title: '压扁：整张网格塌成一条线', tex: '\\det A=0',
          say: [[0, '把 $\\hat\\jmath$ 移到 $\\hat\\imath$ 所在的直线上。'], [0.45, '整张网格塌成一条线，每一块面积都变成 0。'], [0.72, '$\\det A=0$：平面被压扁了。被压扁的平面，再也撑不回来。']] },
        { id: 'cube', dur: 17, title: '升到三维：体积的倍数', tex: '\\text{体积倍数}=\\det\\begin{bmatrix}\\ci{\\vec a}&\\cj{\\vec b}&\\ck{\\vec c}\\end{bmatrix}',
          say: [[0, '回到原样，然后——抬起头来。'], [0.24, '第三个方向 $\\hat k$ 出现了：正方形长成单位立方体，体积 1。'], [0.48, '三个基向量被送到三列，立方体变成平行六面体；体积就是 3×3 行列式。'], [0.76, '让 $\\hat k$ 倒向地面：平行六面体越来越扁，体积越来越小——躺平时，行列式又是 0。']] },
      ],
      camera(p) { p.camera(V0.xmin, V0.xmax, V0.ymin, V0.ymax); },
      draw(p, A) {
        const c = Theme.c, M = matrix(A), { k, cam } = camera3(p, A);
        const three = A.reached('cube') && A.p('cube', 0.3) > 0;
        const d2 = M[0][0] * M[1][1] - M[0][1] * M[1][0], d3 = LA.det(M);
        const D = three ? d3 : d2;
        const P = (x, y, z) => cam.P(x, y, z || 0);
        const seg = (a, b, o) => { const u = P(...a), v = P(...b); p.seg(p.ix(u[0]), p.iy(u[1]), p.ix(v[0]), p.iy(v[1]), o); };
        const R = 8;

        /* 原来的网格（极淡）与变换后的网格 */
        for (let n = -R; n <= R; n++) {
          seg([n, -R, 0], [n, R, 0], { color: c.grid, width: 1, glow: false });
          seg([-R, n, 0], [R, n, 0], { color: c.grid, width: 1, glow: false });
        }
        const gA = three ? lerp(0.4, 0.12, A.e('cube', 0.3, 0.5)) : 0.42;
        for (let n = -R; n <= R; n++) {
          const ax = n === 0;
          const o = { color: ax ? c.ink2 : c.blue, width: ax ? 1.5 : 1, alpha: ax ? Math.min(1, gA * 1.6) : gA, glow: false };
          seg(LA.mv(M, [n, -R, 0]), LA.mv(M, [n, R, 0]), o);
          seg(LA.mv(M, [-R, n, 0]), LA.mv(M, [R, n, 0]), o);
        }

        if (!three) {
          /* 单位正方形（以及别的几格：每一格都一样） */
          const col = d2 >= 0 ? 'blue' : 'accent';
          const sq = (x0, y0) => [[x0, y0], [x0 + 1, y0], [x0 + 1, y0 + 1], [x0, y0 + 1]].map(q => LA.mv(M, [q[0], q[1], 0]));
          const cellA = A.vis('stretch', 'shear', 0.8, 0.8) * (1 - k);
          if (cellA > 0) p.group(cellA, () => CELLS.forEach(([x0, y0]) => LA.poly3(p, cam, sq(x0, y0), { fill: Theme.a(col, 1), fillAlpha: 0.08, color: Theme.a(col, .4), width: 1, glow: false })));
          LA.poly3(p, cam, sq(0, 0), { fill: Theme.a(col, 1), fillAlpha: 0.26, color: Theme.a(col, .85), width: 1.4, glow: false });
          /* 字母 F：翻面时成了反写 */
          const gl = A.vis('flip', 'squash', 0.8, 0.6) * (1 - k);
          if (gl > 0) p.group(gl, () => LA.poly3(p, cam, GLYPH.map(q => LA.mv(M, [q[0], q[1], 0])), { fill: c.ink, fillAlpha: 0.6 }));
          /* 剪切：底与高 */
          const hA = A.on('shear') ? A.vis('shear', 'shear', 0.8, 0.6) * (1 - A.e('shear', 0.58, 0.66)) : 0;
          if (hA > 0) {
            p.group(hA, () => {
              seg([-3.2, 1.5, 0], [4.4, 1.5, 0], { color: c.ink2, width: 1, dash: [5, 5], alpha: .8 });
              seg([M[0][1], 0, 0], [M[0][1], 1.5, 0], { color: c.gold, width: 1.6, dash: [4, 4] });
            });
            const h = P(M[0][1], 0.75), b = P(1, 0);
            p.texPx('lh', '\\text{高 }1.5', h[0] + 8, h[1], { ax: 0, size: 14, color: 'gold', alpha: hA });
            p.texPx('lb', '\\text{底 }2', b[0], b[1] + 10, { ay: 0, size: 14, color: 'green', alpha: hA });
          }
          /* 从 î 转到 ĵ 的小弧 */
          const oA = A.vis('flip', 'flip', 0.8, 0.8);
          if (oA > 0 && Math.abs(d2) > 2e-3) {
            const ti = Math.atan2(M[1][0], M[0][0]);
            let dt = Math.atan2(M[1][1], M[0][1]) - ti;
            while (dt > Math.PI) dt -= 2 * Math.PI;
            while (dt <= -Math.PI) dt += 2 * Math.PI;
            const r = 0.62, cl = d2 > 0 ? c.blue : c.accent, pts = [];
            for (let n = 0; n <= 30; n++) { const t = ti + dt * 0.86 * n / 30; pts.push([r * Math.cos(t), r * Math.sin(t)]); }
            p.group(oA, () => {
              p.path(pts, { color: cl, width: 2 });
              const t1 = ti + dt * 0.78, t2 = ti + dt * 0.9;
              p.arrow(r * Math.cos(t1), r * Math.sin(t1), r * Math.cos(t2), r * Math.sin(t2), { color: cl, width: 2, head: 8 });
            });
          }
          /* 压扁：所有 Ax 都在这条线上 */
          const fA = A.on('squash') ? A.e('squash', 0.45, 0.6) : 0;
          if (fA > 0) seg(LA.scale([2, 0.5, 0], -6), LA.scale([2, 0.5, 0], 6), { color: c.violet, width: 5, alpha: 0.45 * fA, glow: false });
        } else {
          /* 三维：坐标轴、原来的立方体（虚线）、平行六面体 */
          const k3 = A.e('cube', 0.3, 0.42);
          LA.axes3(p, cam, { len: 2.3, alpha: 0.5 * k3 });
          if (A.p('cube', 0.5) > 0) {
            const V = [];
            for (let n = 0; n < 8; n++) V.push([n & 1, (n >> 1) & 1, (n >> 2) & 1]);
            [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
              .forEach(([a, b]) => LA.line3(p, cam, [V[a], V[b]], { color: c.muted, width: 1, dash: [3, 4], alpha: 0.8 * A.e('cube', 0.5, 0.56), glow: false }));
          }
          LA.box3(p, cam, M, { color: d3 >= 0 ? c.blue : c.accent, fillAlpha: 0.1 });
        }

        /* 基向量 */
        const col = j => [M[0][j], M[1][j], M[2][j]];
        LA.arrow3(p, cam, [0, 0, 0], col(0), { color: c.green, width: 3 });
        LA.arrow3(p, cam, [0, 0, 0], col(1), { color: c.accent, width: 3 });
        if (three) LA.arrow3(p, cam, [0, 0, 0], col(2), { color: c.blue, width: 3 });
        const lab = (key, tex, v) => { const q = P(...v); p.texPx(key, tex, q[0] + 9, q[1] - 9, { ax: 0, ay: 1, size: 16, bg: true }); };
        lab('li', '\\ci{\\hat\\imath}', col(0));
        lab('lj', '\\cj{\\hat\\jmath}', col(1));
        if (three) lab('lk', '\\ck{\\hat k}', col(2));

        /* 读数：矩阵（左上）与面积 / 体积（右上） */
        const mt = three ? LA.texMat(M, { color: true, dec: 1 }) : LA.texMat([[M[0][0], M[0][1]], [M[1][0], M[1][1]]], { color: true, dec: 1 });
        p.texPx('mat', mt, 16, 14, { ax: 0, ay: 0, size: 15, bg: true });
        const sign = D < -5e-3 ? 'accent' : 'blue';
        Film.hud(p, three
          ? [['体积倍数 = det', f2(d3), sign]]
          : [['ad − bc', f2(d2), sign], ['面积倍数', f2(Math.abs(d2)), null]], { right: true, x: 18, y: 16 });
      },
      handles: [
        { param: 'I', color: 'green', hidden: A => A.reached('cube'),
          get: A => basis2(A).i, set: (x, y) => [snap(U.clamp(x, -3, 4)), snap(U.clamp(y, -2, 3))] },
        { param: 'J', color: 'accent', hidden: A => A.reached('cube'),
          get: A => basis2(A).j, set: (x, y) => [snap(U.clamp(x, -3, 4)), snap(U.clamp(y, -2, 3))] },
      ],
    },
  });
})();
