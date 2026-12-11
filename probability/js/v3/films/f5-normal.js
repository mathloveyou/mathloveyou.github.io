/* =========================================================
   长镜头 · 卷三第五章 —— 旋转不变 + 独立（插在 herschel 之后）
   飞镖一支支落下，误差云成形
   → 只与距离有关：画上等距的圆环；整朵云转起来，下方横坐标的直方图纹丝不动
   → 对照：坐标独立的均匀分布是一个正方形，一转，横坐标的分布就变了
   → 独立：横着切几刀，每一刀的形状都一样（只差一个比例）
   → 两条合在一起：乘积变成和，只剩 e^{-x²/2}；钟形从直方图里升起
   画面是时间的纯函数；两朵点云都用固定种子预先撒好。
   ========================================================= */
(function () {
  'use strict';
  const lerp = U.lerp;
  const C = () => Theme.c;
  const N = 1500;
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  /* 两朵点云：正态（各坐标独立的 N(0,1)）与均匀（各坐标独立、方差 1） */
  const NORM = [], UNIF = [];
  (() => {
    const r = PR.rng(1850), s = Math.sqrt(3);
    for (let i = 0; i < N; i++) NORM.push([r.normal(), r.normal()]);
    for (let i = 0; i < N; i++) UNIF.push([(2 * r() - 1) * s, (2 * r() - 1) * s]);
  })();
  const BW = 0.3, B0 = -4.2, NB = 28;

  /** 点云：中心 (cx, cy)（世界坐标），每个单位 k 像素；前 n 个点，转 th 弧度 */
  function cloud(p, pts, cx, cy, k, n, th, o = {}) {
    const ox = p.X(cx), oy = p.Y(cy), cs = Math.cos(th), sn = Math.sin(th), c = C();
    p.px(g => {
      g.globalAlpha = (o.alpha != null ? o.alpha : 1) * p.ga;
      for (let i = 0; i < n; i++) {
        const [x, y] = pts[i], u = x * cs - y * sn, v = x * sn + y * cs;
        const band = o.band ? o.band(v) : false;
        g.fillStyle = band ? c.accent : Theme.a('gold', o.dim ? 0.3 : 0.62);
        const s = band ? 2.4 : 1.9;
        g.fillRect(ox + u * k - s / 2, oy - v * k - s / 2, s, s);
      }
      if (o.rings) {
        g.globalAlpha = o.rings * p.ga;
        g.strokeStyle = Theme.a('violet', 0.75); g.lineWidth = 1.1; g.setLineDash([4, 3]);
        [1, 2, 3].forEach(R => { g.beginPath(); g.arc(ox, oy, R * k, 0, Math.PI * 2); g.stroke(); });
        g.setLineDash([]);
      }
      if (o.axes) {
        g.globalAlpha = o.axes * p.ga;
        g.strokeStyle = Theme.a('accent', 0.8); g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(ox - 3.2 * k * cs, oy + 3.2 * k * sn); g.lineTo(ox + 3.2 * k * cs, oy - 3.2 * k * sn); g.stroke();
      }
    });
  }
  /** 横坐标（转动后）直方图：底线 y0，世界单位里横向 1 个 σ = sx，纵向密度 1 = H */
  function hist(p, pts, n, th, cx, y0, sx, H, alpha, curve) {
    const cs = Math.cos(th), sn = Math.sin(th), c = C(), cnt = new Array(NB).fill(0);
    for (let i = 0; i < n; i++) { const u = pts[i][0] * cs - pts[i][1] * sn, j = Math.floor((u - B0) / BW); if (j >= 0 && j < NB) cnt[j]++; }
    p.group(alpha, () => {
      cnt.forEach((m, j) => { if (m) p.rect(cx + (B0 + j * BW) * sx, y0, BW * sx, Math.min(1.6, m / Math.max(1, n) / BW * H), { fill: Theme.a('gold', 0.72), stroke: false }); });
      p.seg(cx - 4.2 * sx, y0, cx + 4.2 * sx, y0, { color: c.axis, width: 1, glow: false });
      if (curve) p.fn(x => y0 + Math.min(1.7, curve((x - cx) / sx) * H), { from: cx - 4.2 * sx, to: cx + 4.2 * sx, color: c.blue, width: 2 });
    });
  }
  /** 一个单位对应的像素：按两轴较小的比例（保持点云是正圆） */
  const unitPx = (p, u) => Math.min(Math.abs(p.sx(u)), Math.abs(p.sy(u)));

  Book.film('normal', {
    after: 'herschel', id: 'film', title: '长镜头：旋转不变 + 独立',
    intro: [
      '这一段**长镜头**把赫歇尔的论证演一遍：先让飞镖落成一朵误差云；再分别检验两条假设——"转一转不变"和"横纵独立"；最后看两条合在一起，怎样逼出钟形。',
      '它会自己播放；点击画面暂停，拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：云在转，横坐标的直方图不动；刀在切，切出的形状不变。两种不变同时成立，钟形就是唯一的答案。',
    ],
    film: {
      title: '旋转不变 + 独立',
      aspect: 0.62,
      legend: [['gold', '落点 · 横坐标'], ['blue', '钟形'], ['violet', '等距圆环'], ['accent', '一刀切片']],
      plot: { equal: false },
      steps: [
        { id: 'darts', dur: 12, title: '一支支飞镖', tex: '(X,Y)',
          say: [[0, '朝靶心投飞镖，落点偏离靶心的误差是一对数 $(X,Y)$。'], [0.4, '投得越多，落点越像一朵云：中间密，四周疏。'], [0.75, '下方的直方图记下每一镖的横向误差 $X$。']] },
        { id: 'rotate', dur: 13, title: '转一转：不变', tex: '\\varphi(x)\\varphi(y)=h(x^2+y^2)',
          say: [[0, '第一条假设：误差不偏爱任何方向，密度只与到靶心的距离有关。紫色的圆环上，点一样密。'], [0.35, '于是整朵云转多少度都一样。'], [0.6, '沿转动后的方向量横向误差，直方图纹丝不动。']] },
        { id: 'square', dur: 13, title: '对照：正方形', tex: '\\text{独立}\\ \\not\\Rightarrow\\ \\text{旋转不变}',
          say: [[0, '对照：两个坐标各自均匀、彼此独立，云是一个正方形。'], [0.35, '一起转 45°：正态那朵毫无变化，正方形下面的直方图从平顶变成了尖顶。'], [0.75, '只有独立还不够。']] },
        { id: 'slices', dur: 12, title: '横着切几刀', tex: '\\varphi(x)\\,\\varphi(c)\\ \\propto\\ \\varphi(x)',
          say: [[0, '第二条假设：横纵独立。在不同高度 $y=c$ 横切一刀，切片的形状是 $\\varphi(x)\\varphi(c)$。'], [0.45, '每一刀只差一个比例 $\\varphi(c)$。把它们缩放到同样高，全都重合。']] },
        { id: 'bell', dur: 14, title: '钟形升起', tex: 'g(u+v)=g(u)+g(v)\\ \\Rightarrow\\ \\varphi(x)=\\tfrac{1}{\\sqrt{2\\pi}}e^{-x^2/2}',
          say: [[0, '两条合在一起：取对数，乘积变成和，$g(x^2+y^2)=g(x^2)+g(y^2)$。'], [0.35, '这样的函数只能是 $g(u)=cu$：$\\varphi(x)\\propto e^{-x^2/2\\sigma^2}$。'], [0.65, '归一化（$\\int e^{-x^2/2}dx=\\sqrt{2\\pi}$），钟形从直方图里升起。']] },
      ],
      camera(p) { p.camera(0, 10, 0, 6.2); },
      draw(p, A) {
        const c = C();
        const k = unitPx(p, 0.52);   // 一个 σ 的像素数
        const sx = 0.52;             // 一个 σ 的世界宽度（直方图用）

        /* ---------- 1–2 步：一朵云（居中偏左），下方直方图 ---------- */
        const a1 = A.vis('darts', 'rotate', 0.6, 0.6);
        if (a1 > 0) {
          const n = A.reached('rotate') ? N : Math.max(1, Math.round(N * A.e('darts', 0.02, 0.85, x => x * x)));
          const th = A.reached('rotate') ? A.e('rotate', 0.3, 0.9) * Math.PI * 0.75 : 0;
          const rings = A.reached('rotate') ? A.e('rotate', 0, 0.25) : 0;
          p.group(a1, () => {
            cloud(p, NORM, 3.4, 4.1, k, n, th, { rings, axes: A.reached('rotate') ? 1 : 0 });
            hist(p, NORM, n, th, 3.4, 1.0, sx, 1.2 / 0.42, 1, A.reached('rotate') ? phi : null);
            if (A.reached('rotate')) p.tex('rotdeg', '\\theta=' + Math.round(th * 180 / Math.PI) + '^\\circ', 5.6, 5.8, { size: 14, color: 'accent' });
          });
          // 右侧：落点的散布（数字）与公式
          Film.hud(p, [['飞镖', PR.big(n), 'gold']], { right: true, x: 16, y: 12, alpha: a1 });
          const fz = A.reached('rotate') ? A.e('rotate', 0.05, 0.3) : 0;
          if (fz > 0) p.tex('h1', '\\varphi(x)\\varphi(y)=h(x^2+y^2)', 7.9, 3.9, { size: 18, alpha: fz * a1, bg: true });
        }

        /* ---------- 3 步：正态 vs 正方形，一起转 ---------- */
        const a3 = A.vis('square', 'square', 0.6, 0.6);
        if (a3 > 0) {
          const th = A.e('square', 0.3, 0.75) * Math.PI / 4;
          p.group(a3, () => {
            cloud(p, NORM, 2.6, 4.1, k * 0.9, N, th, { axes: 1 });
            cloud(p, UNIF, 7.4, 4.1, k * 0.9, N, th, { axes: 1 });
            hist(p, NORM, N, th, 2.6, 1.0, sx * 0.9, 1.2 / 0.42, 1, phi);
            const uni = x => (Math.abs(x) <= Math.sqrt(3) ? 1 / (2 * Math.sqrt(3)) : 0);
            hist(p, UNIF, N, th, 7.4, 1.0, sx * 0.9, 1.2 / 0.42, 1, uni);
            p.tex('sqA', '\\text{正态：独立，且旋转不变}', 2.6, 6.05, { size: 13, color: 'ink2' });
            p.tex('sqB', '\\text{均匀：独立，但不旋转不变}', 7.4, 6.05, { size: 13, color: 'ink2' });
            p.tex('sqdeg', '\\theta=' + Math.round(th * 180 / Math.PI) + '^\\circ', 5, 4.1, { size: 14, color: 'accent' });
          });
        }

        /* ---------- 4 步：横切几刀 ---------- */
        const a4 = A.vis('slices', 'slices', 0.6, 0.6);
        if (a4 > 0) {
          const cuts = [0, 0.8, 1.6, -1.2];
          const lit = Math.min(cuts.length, Math.floor(A.p('slices', 0.05, 0.45) * cuts.length + 0.999));
          const norm = A.e('slices', 0.5, 0.85);
          p.group(a4, () => {
            cloud(p, NORM, 2.6, 3.7, k * 0.9, N, 0, { dim: true, band: v => { for (let i = 0; i < lit; i++) if (Math.abs(v - cuts[i]) < 0.09) return true; return false; } });
            const cols = [c.blue, c.green, c.violet, c.accent];
            // 右侧：每一刀的形状 φ(x)φ(c)，再缩放到同样高
            const x0 = 7.4, y0 = 1.6, s = 0.55, H = 3.4 / 0.4;
            p.seg(x0 - 4 * s, y0, x0 + 4 * s, y0, { color: c.axis, width: 1, glow: false });
            for (let i = 0; i < lit; i++) {
              const scale = lerp(phi(cuts[i]) / phi(0), 1, norm);
              p.fn(x => y0 + phi((x - x0) / s) * H * scale, { from: x0 - 4 * s, to: x0 + 4 * s, color: cols[i], width: 2 });
              p.tex('cut' + i, 'y=' + U.fmt(cuts[i], 1), x0 + 2.6 * s, y0 + phi(1.6) * H * scale + 0.2, { size: 12, alpha: 1 - norm, color: i === 0 ? 'blue' : i === 1 ? 'green' : i === 2 ? 'violet' : 'accent' });
            }
            p.tex('sl1', norm > 0.5 ? '\\text{缩放之后：全部重合}' : '\\varphi(x)\\varphi(c)', x0, 5.6, { size: 15, bg: true });
          });
        }

        /* ---------- 5 步：钟形升起 ---------- */
        const a5 = A.vis('bell', 'bell', 0.6, 0.6);
        if (a5 > 0) {
          const rise = A.e('bell', 0.55, 0.9);
          p.group(a5, () => {
            cloud(p, NORM, 2.6, 4.1, k * 0.9, N, 0, { rings: 0.6 });
            hist(p, NORM, N, 0, 2.6, 1.0, sx * 0.9, 1.2 / 0.42, 1, null);
            if (rise > 0) p.fn(x => 1.0 + phi((x - 2.6) / (sx * 0.9)) * 1.2 / 0.42 * rise, { from: 2.6 - 4.2 * sx * 0.9, to: 2.6 + 4.2 * sx * 0.9, color: c.blue, width: 2.6 });
            const L = [
              ['b1', '\\varphi(x)\\varphi(y)=h(x^2+y^2)', 0.0, 0.2],
              ['b2', 'g(x^2)+g(y^2)=g(x^2+y^2)', 0.15, 0.35],
              ['b3', 'g(u)=cu,\\quad c=-\\tfrac{1}{2\\sigma^2}', 0.35, 0.55],
              ['b4', '\\cP{\\varphi(x)=\\tfrac{1}{\\sigma\\sqrt{2\\pi}}\\,e^{-x^2/2\\sigma^2}}', 0.6, 0.8],
            ];
            L.forEach(([key, src, a, b], i) => { const al = A.e('bell', a, b); if (al > 0) p.tex(key, src, 7.6, 5.1 - i * 1.05, { size: i === 3 ? 18 : 16, alpha: al, bg: true }); });
          });
        }
      },
    },
  });
})();
