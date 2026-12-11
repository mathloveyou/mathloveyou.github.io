/* =========================================================
   长镜头 · 卷三第五章 —— 数据云的主轴（插在 spectral 之后，约 72 秒）
   一团金色点云（150 个点，样本协方差恰好是 R diag(s₁², s₂²) Rᵀ）
   → 云一边转、一边伸缩：协方差椭圆和两条主轴（蓝 q₁、绿 q₂）跟着走，始终互相垂直
   → Qᵀ：把整团云转正，主轴落到坐标轴上，协方差矩阵的非对角元素变成 0
   → Λ：沿两条坐标轴的方差就是 λ₁、λ₂；λ₁ + λ₂ = 总方差
   → Q：再转回去，C = QΛQᵀ
   → 一条方向线绕一圈：沿它的方差 uᵀCu 画成"花生"形的曲线，最大处正是第一主轴
   暂停时（转正那三步除外）可以拖动两条主轴的箭头尖，改变点云的形状。
   ========================================================= */
(function () {
  'use strict';
  const D2R = Math.PI / 180;

  /* ---------- 小工具（与 js/v3/c5-spectral.js 里的同名函数一致） ---------- */
  const tn = (v, d = 2) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d);
  function normals(n, seed) {
    const R = LA.rng(seed), z = [];
    for (let i = 0; i < n; i++) z.push([LA.gauss(R), LA.gauss(R)]);
    let mx = 0, my = 0; z.forEach(q => { mx += q[0]; my += q[1]; }); mx /= n; my /= n;
    z.forEach(q => { q[0] -= mx; q[1] -= my; });
    let a = 0, b = 0, d = 0; z.forEach(([x, y]) => { a += x * x; b += x * y; d += y * y; }); a /= n; b /= n; d /= n;
    const l11 = Math.sqrt(a), l21 = b / l11, l22 = Math.sqrt(d - l21 * l21);
    return z.map(([x, y]) => { const u = x / l11; return [u, (y - l21 * u) / l22]; });
  }
  const Z = normals(150, 1933);
  /** 形状 (th, s1, s2) 的协方差矩阵 */
  const covOf = (th, s1, s2) => {
    const c = Math.cos(th), s = Math.sin(th), a = s1 * s1, b = s2 * s2;
    return [[a * c * c + b * s * s, (a - b) * c * s], [(a - b) * c * s, a * s * s + b * c * c]];
  };
  function tipLabel(p, key, tex, v, o = {}) {
    const px = p.X(v[0]), py = p.Y(v[1]), dx = px - p.X(0), dy = py - p.Y(0), L = Math.hypot(dx, dy), off = o.off || 16;
    const ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 15, alpha: o.alpha, bg: o.bg });
  }

  /* ---------- 时间轴上的形状与旋转 ---------- */
  const TH0 = 25, TH1 = 120, S1 = 1.3, S2 = 0.5;
  const exploring = A => Object.prototype.hasOwnProperty.call(A.over, 'shape');
  /** 点云的形状：{ th（度）, s1, s2 }，s1 ≥ s2 */
  function shapeOf(A) {
    if (exploring(A)) return A.over.shape;
    if (!A.reached('morph')) return { th: TH0, s1: S1, s2: S2 };
    if (A.on('morph')) {
      const u = A.p('morph', 0.04, 0.96);
      return { th: TH0 + (TH1 - TH0) * U.sine(u), s1: S1 - 0.3 * Math.sin(Math.PI * u), s2: S2 + 0.27 * Math.sin(2 * Math.PI * u) };
    }
    return { th: TH1, s1: S1, s2: S2 };
  }
  /** 整团云此刻被转了多少度（Qᵀ 转正、Q 转回） */
  function rotOf(A, th) {
    if (exploring(A)) return 0;
    if (A.on('qt')) return -th * A.e('qt', 0.12, 0.72, U.sine);
    if (A.on('lam')) return -th;
    if (A.on('q')) return -th + th * A.e('q', 0.1, 0.7, U.sine);
    return 0;
  }
  const inRot = A => !exploring(A) && (A.on('qt') || A.on('lam') || A.on('q'));

  Book.film('spectral', {
    after: 'spectral', id: 'film', title: '长镜头：数据云的主轴',
    intro: [
      '这一幕是一段**长镜头**：一团点云转动、伸缩，看它的协方差椭圆和两条主轴怎样跟着走；再把它转正、读出两个方差、转回去——$C=Q\\Lambda Q^{\\mathsf T}$ 的三步，在数据上演一遍。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或点下面的任意一步。暂停时（转正那三步除外）可以拖动{k|蓝}、{i|绿}两支箭头的尖，自己改点云的形状。',
    ],
    outro: [
      '不管点云怎么转、怎么伸缩，两条主轴始终互相垂直：协方差矩阵对称，谱定理说了算。沿主轴的方差是特征值，第一主轴是方差最大的方向。',
    ],
    film: {
      title: '数据云的主轴',
      aspect: 0.66,
      legend: [['gold', '数据点'], ['blue', '第一主轴 $\\vec q_1$'], ['green', '第二主轴 $\\vec q_2$'], ['violet', '投影']],
      plot: { xmin: -3.8, xmax: 3.8, ymin: -2.5, ymax: 2.5, equal: true, grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false },
      steps: [
        { id: 'cloud', dur: 11, title: '一团点，一个椭圆', tex: 'C=\\begin{bmatrix}\\mathrm{Var}(x)&\\mathrm{Cov}\\\\\\mathrm{Cov}&\\mathrm{Var}(y)\\end{bmatrix}',
          say: [[0, '一团金色的数据点，中心在原点。'], [0.35, '虚线椭圆圈出它的形状（两倍标准差）；左上角是它的协方差矩阵。'], [0.65, '蓝、绿两支箭头是 $C$ 的两个特征向量：椭圆的长轴与短轴。']] },
        { id: 'morph', dur: 15, title: '怎么变，都垂直', tex: '\\ck{\\vec q_1}\\cdot\\ci{\\vec q_2}=0',
          say: [[0, '现在让点云一边转、一边变胖变瘦。'], [0.35, '协方差矩阵的三个数都在变，两条主轴跟着转……'], [0.66, '……却始终互相垂直：对称矩阵的特征向量，一定垂直。']] },
        { id: 'qt', dur: 12, title: '$Q^{\\mathsf T}$：转正', tex: 'Q^{\\mathsf T}CQ=\\begin{bmatrix}\\ck{\\lambda_1}&0\\\\0&\\ci{\\lambda_2}\\end{bmatrix}',
          say: [[0, '第一步：用 $Q^{\\mathsf T}$ 把整团云转回去，让主轴落到坐标轴上。'], [0.5, '看左上角：非对角的协方差一路变成 0——转正以后，两个坐标互不相关。']] },
        { id: 'lam', dur: 12, title: '$\\Lambda$：两个方差', tex: '\\ck{\\lambda_1}+\\ci{\\lambda_2}=\\mathrm{Var}(x)+\\mathrm{Var}(y)',
          say: [[0, '转正的云，沿横轴的方差是 $\\lambda_1$，沿纵轴的是 $\\lambda_2$：标准差就是 $\\sqrt{\\lambda}$。'], [0.5, '两个方差加起来，等于原来的 $\\mathrm{Var}(x)+\\mathrm{Var}(y)$：转动不改变总方差。']] },
        { id: 'q', dur: 10, title: '$Q$：转回去', tex: 'C=Q\\Lambda Q^{\\mathsf T}',
          say: [[0, '最后用 $Q$ 再转回去：协方差矩阵又变回原来的样子。'], [0.5, '转过去、读出两个方差、转回来——这就是 $C=Q\\Lambda Q^{\\mathsf T}$。']] },
        { id: 'sweep', dur: 12, title: '最伸展的方向', tex: '\\max_{|\\vec u|=1}\\vec u^{\\mathsf T}C\\vec u=\\ck{\\lambda_1}',
          say: [[0, '一条方向线绕着转，紫点是每个点在它上面的投影。'], [0.3, '虚线"花生"记下每个方向的标准差 $\\sqrt{\\vec u^{\\mathsf T}C\\vec u}$。'], [0.7, '它最鼓的地方，正是第一主轴；最瘪的地方是第二主轴。']] },
      ],
      camera(p) { p.camera(-3.8, 3.8, -2.5, 2.5); },
      draw(p, A) {
        const c = Theme.c, sh = shapeOf(A), th = sh.th, rho = rotOf(A, th), ang = (th + rho) * D2R;
        const intro = exploring(A) ? 1 : A.e('cloud', 0, 0.15);
        const axVis = exploring(A) ? 1 : A.reached('morph') ? 1 : A.e('cloud', 0.6, 0.75);
        const ellVis = exploring(A) ? 1 : A.reached('morph') ? 1 : A.e('cloud', 0.32, 0.45);
        const cs = Math.cos(ang), sn = Math.sin(ang);
        const u1 = [cs, sn], u2 = [-sn, cs];
        const Cm = covOf(ang, sh.s1, sh.s2);
        const pts = Z.map(([x, y], i) => {
          const a = exploring(A) ? 1 : A.e('cloud', 0.02 + (i % 30) * 0.004, 0.1 + (i % 30) * 0.004);
          return { x: sh.s1 * x * cs - sh.s2 * y * sn, y: sh.s1 * x * sn + sh.s2 * y * cs, a };
        });

        /* 第六步：方向线、投影与"花生" */
        const swVis = exploring(A) ? 0 : A.reached('sweep') ? A.e('sweep', 0, 0.12) : 0;
        let phi = null;
        if (swVis > 0) {
          phi = (th + 150 - 150 * A.e('sweep', 0.05, 0.85, U.sine)) * D2R;
          const pea = [];
          for (let k = 0; k <= 180; k++) {
            const t = k / 180 * 2 * Math.PI, u = [Math.cos(t), Math.sin(t)];
            const v = u[0] * u[0] * Cm[0][0] + 2 * u[0] * u[1] * Cm[0][1] + u[1] * u[1] * Cm[1][1];
            const r = 2 * Math.sqrt(Math.max(0, v));
            pea.push([r * u[0], r * u[1]]);
          }
          p.path(pea, { color: c.ink2, width: 1.4, dash: [5, 4], alpha: 0.75 * swVis, glow: false });
          const w = [Math.cos(phi), Math.sin(phi)];
          p.seg(-9 * w[0], -9 * w[1], 9 * w[0], 9 * w[1], { color: c.ink, width: 1.6, alpha: 0.8 * swVis, glow: false });
          pts.forEach(q => {
            const s = q.x * w[0] + q.y * w[1];
            p.seg(q.x, q.y, s * w[0], s * w[1], { color: c.accent, width: 1, alpha: 0.25 * swVis, glow: false });
          });
        }

        /* 椭圆 */
        if (ellVis > 0) {
          const e = [];
          for (let k = 0; k <= 96; k++) { const t = k / 96 * 2 * Math.PI, a = 2 * sh.s1 * Math.cos(t), b = 2 * sh.s2 * Math.sin(t); e.push([a * u1[0] + b * u2[0], a * u1[1] + b * u2[1]]); }
          p.path(e, { color: c.gold, width: 1.3, dash: [5, 5], alpha: 0.6 * ellVis, glow: false });
        }
        /* 点 */
        pts.forEach(q => { if (q.a > 0) p.dot(q.x, q.y, { color: c.gold, r: 2.8, ring: 0, glow: false, alpha: 0.9 * q.a }); });
        if (swVis > 0) {
          const w = [Math.cos(phi), Math.sin(phi)];
          pts.forEach(q => { const s = q.x * w[0] + q.y * w[1]; p.dot(s * w[0], s * w[1], { color: c.violet, r: 2.2, ring: 0, glow: false, alpha: 0.85 * swVis }); });
          const v = w[0] * w[0] * Cm[0][0] + 2 * w[0] * w[1] * Cm[0][1] + w[1] * w[1] * Cm[1][1], r = 2 * Math.sqrt(v);
          p.dot(r * w[0], r * w[1], { color: c.violet, r: 5 });
          p.texPx('hudV', '\\vec u^{\\mathsf T}C\\vec u=' + tn(v) + (Math.abs(v - sh.s1 * sh.s1) < 0.004 ? '=\\ck{\\lambda_1}' : ''), p.W - 14, 12, { ax: 1, ay: 0, size: 15, bg: true, alpha: swVis });
        }

        /* 第四步：沿坐标轴的 ±√λ */
        const lamVis = exploring(A) ? 0 : A.on('lam') ? Math.min(A.e('lam', 0, 0.15), 1 - A.e('lam', 0.88, 1)) : 0;
        if (lamVis > 0) {
          p.group(lamVis, () => {
            p.seg(-sh.s1, -0.12, sh.s1, -0.12, { color: c.blue, width: 4, alpha: 0.9 });
            p.seg(0.12, -sh.s2, 0.12, sh.s2, { color: c.green, width: 4, alpha: 0.9 });
            [-1, 1].forEach(s => { p.seg(s * sh.s1, -0.28, s * sh.s1, 0.04, { color: c.blue, width: 1.6 }); p.seg(-0.04, s * sh.s2, 0.28, s * sh.s2, { color: c.green, width: 1.6 }); });
          });
          p.tex('sq1', '\\ck{\\sqrt{\\lambda_1}=' + tn(sh.s1) + '}', sh.s1 / 2, -0.12, { dy: 18, size: 14, bg: true, alpha: lamVis });
          p.tex('sq2', '\\ci{\\sqrt{\\lambda_2}=' + tn(sh.s2) + '}', 0.12, sh.s2 / 2, { dx: 62, size: 14, bg: true, alpha: lamVis });
        }

        /* 两条主轴 */
        if (axVis > 0) {
          const a1 = [2 * sh.s1 * u1[0], 2 * sh.s1 * u1[1]], a2 = [2 * sh.s2 * u2[0], 2 * sh.s2 * u2[1]];
          p.group(axVis, () => {
            p.seg(-a1[0], -a1[1], a1[0], a1[1], { color: c.blue, width: 1.4, alpha: 0.45, glow: false });
            p.seg(-a2[0], -a2[1], a2[0], a2[1], { color: c.green, width: 1.4, alpha: 0.45, glow: false });
            p.vec(0, 0, a1[0], a1[1], { color: c.blue, width: 3, head: 12 });
            p.vec(0, 0, a2[0], a2[1], { color: c.green, width: 3, head: 12 });
            const s = 0.2;
            p.path([[s * u1[0], s * u1[1]], [s * (u1[0] + u2[0]), s * (u1[1] + u2[1])], [s * u2[0], s * u2[1]]], { color: c.ink, width: 1.3, alpha: 0.8, glow: false });
          });
          tipLabel(p, 'q1', '\\ck{\\vec q_1}', a1, { off: 16, alpha: axVis });
          tipLabel(p, 'q2', '\\ci{\\vec q_2}', a2, { off: 16, alpha: axVis });
        }
        p.dot(0, 0, { color: c.ink, r: 3, alpha: intro });

        /* 读数：协方差矩阵（或 Λ） */
        const off = Math.abs(Cm[0][1]) < 0.005 ? '' : '\\ct';
        const M = '\\begin{bmatrix}' + tn(Cm[0][0]) + '&' + (off ? off + '{' + tn(Cm[0][1]) + '}' : tn(Cm[0][1])) + '\\\\' + (off ? off + '{' + tn(Cm[1][0]) + '}' : tn(Cm[1][0])) + '&' + tn(Cm[1][1]) + '\\end{bmatrix}';
        const lam = A.on('lam') && !exploring(A);
        const hud = lam ? '\\Lambda=\\begin{bmatrix}\\ck{' + tn(sh.s1 * sh.s1) + '}&0\\\\0&\\ci{' + tn(sh.s2 * sh.s2) + '}\\end{bmatrix}' : (A.on('qt') && !exploring(A) ? 'Q^{\\mathsf T}CQ=' : 'C=') + M;
        p.texPx('hudC', hud, 14, 12, { ax: 0, ay: 0, size: 16, bg: true, alpha: intro });
        let right = null;
        if (A.on('morph') || exploring(A)) right = '\\text{两条主轴的夹角}=90^\\circ';
        else if (A.on('qt')) right = '\\text{转了 }' + tn(Math.abs(rho), 0) + '^\\circ';
        else if (lam) right = '\\ck{\\lambda_1}+\\ci{\\lambda_2}=' + tn(sh.s1 * sh.s1 + sh.s2 * sh.s2) + '=\\mathrm{tr}\\,C';
        else if (A.on('q')) right = 'C=Q\\Lambda Q^{\\mathsf T}';
        else if (A.on('cloud') && axVis > 0) right = '\\ck{\\lambda_1=' + tn(sh.s1 * sh.s1) + '},\\ \\ci{\\lambda_2=' + tn(sh.s2 * sh.s2) + '}';
        if (right) p.texPx('hudR', right, p.W - 14, 12, { ax: 1, ay: 0, size: 15, bg: true });
      },
      handles: [
        { param: 'shape', color: 'blue',
          get: A => { const sh = shapeOf(A), a = (sh.th + rotOf(A, sh.th)) * D2R; return [2 * sh.s1 * Math.cos(a), 2 * sh.s1 * Math.sin(a)]; },
          set: (x, y, A) => { const sh = shapeOf(A), s1 = U.clamp(Math.hypot(x, y) / 2, Math.max(0.35, sh.s2 + 0.05), 1.5); return { th: Math.atan2(y, x) / D2R, s1, s2: sh.s2 }; },
          hidden: A => inRot(A) },
        { param: 'shape', color: 'green',
          get: A => { const sh = shapeOf(A), a = (sh.th + rotOf(A, sh.th)) * D2R; return [-2 * sh.s2 * Math.sin(a), 2 * sh.s2 * Math.cos(a)]; },
          set: (x, y, A) => { const sh = shapeOf(A); return { th: sh.th, s1: sh.s1, s2: U.clamp(Math.hypot(x, y) / 2, 0.12, sh.s1 - 0.05) }; },
          hidden: A => inRot(A) },
      ],
    },
  });
})();
