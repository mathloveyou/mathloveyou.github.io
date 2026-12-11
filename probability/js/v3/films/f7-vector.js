/* =========================================================
   长镜头 · 卷三第七章 —— 地形与切片（插在 marginal 之后）
   比分矩阵立成一片"地形"：格子 (i, j) 上立一根柱，高 ∝ P(X=i, Y=j)。
   模型：两队独立泊松，λ 取 2022 年先列者、后列者 90 分钟的平均进球（PR3.WC2022 实时算）。
   terrain  地形长出来：联合分布
   margX    每一行的柱沿 Y 方向推到后墙、叠起来：X 的边缘 = 行和
   margY    每一列推到另一面墙：Y 的边缘 = 列和
   slice    横切一刀 Y=j：这一排柱搬到前面、除以 P(Y=j) 放大成条件分布；换几个 j，形状不变（独立）
   bell     换成二维正态的钟形山：ρ 来回变，山在扭，两面墙上的边缘纹丝不动
   暂停时，最后一步可以拖动右下角的紫点改 ρ。
   墙上与前方的柱按比例缩小了（纵向刻度 ≠ 地形），只比较形状。
   ========================================================= */
(function () {
  'use strict';
  const TH = -0.65, PH = 0.55, CT = Math.cos(TH), ST = Math.sin(TH), SP = Math.sin(PH), CP = Math.cos(PH);
  const S = 0.28, NN = 6, HW = 0.4 * S, HS = 5, HM = 2;
  const pr = (u, v, z) => [u * CT - v * ST, (u * ST + v * CT) * SP + z * CP - 0.22];
  const depth = (u, v) => u * ST + v * CT;
  const U0 = i => (i - 2.5) * S;
  const EDGE = 3 * S, WALLV = 1.04, WALLU = -1.04;
  const WC = PR3.WC2022;
  const L1 = WC.reduce((s, m) => s + m.x, 0) / WC.length, L2 = WC.reduce((s, m) => s + m.y, 0) / WC.length;
  const M = PR3.scoreMatrix(L1, L2, NN);
  const RX = M.map(r => r.reduce((a, b) => a + b, 0));
  const RY = U.range(NN).map(j => M.reduce((a, r) => a + r[j], 0));
  const PX = PR3.poisPmf(L1, NN);
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const KN = 0.3, HN = 3.6, HMN = 1.6;          // 二维正态：x → u = KN·x，密度 → 高度 HN·f
  const SEQ = [1, 0, 2, 3];

  /** 一根柱：底面中心 (u, v)，从 z0 到 z1；hu、hv 是半宽。只画朝向观众的两面和顶面。 */
  function pillar(p, u, v, z0, z1, hu, hv, col, o = {}) {
    const a = o.alpha != null ? o.alpha : 1;
    if (a <= 0.003) return;
    const c = (du, dv, z) => pr(u + du, v + dv, z);
    const fillA = o.fill != null ? o.fill : 0.55;
    if (z1 - z0 > 1e-4) {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([nu, nv]) => {
        if (nu * ST + nv * CT >= 0) return;
        const a1 = nu ? [nu * hu, -hv] : [-hu, nv * hv], a2 = nu ? [nu * hu, hv] : [hu, nv * hv];
        p.poly([c(a1[0], a1[1], z0), c(a2[0], a2[1], z0), c(a2[0], a2[1], z1), c(a1[0], a1[1], z1)],
          { fill: fillA > 0 ? Theme.a(col, fillA * 0.75 * a) : null, color: Theme.a(col, 0.85 * a), width: 0.9, glow: false, stroke: true });
      });
    }
    p.poly([c(-hu, -hv, z1), c(hu, -hv, z1), c(hu, hv, z1), c(-hu, hv, z1)],
      { fill: fillA > 0 ? Theme.a(col, Math.min(1, fillA * 1.25) * a) : null, color: Theme.a(col, 0.95 * a), width: 1, glow: false, dash: o.dash });
  }

  function rhoOf(A) {
    let r = 0;
    if (A.on('bell')) {
      const e1 = A.e('bell', 0.3, 0.48), e2 = A.e('bell', 0.54, 0.72), e3 = A.e('bell', 0.78, 0.94);
      r = e3 > 0 ? U.lerp(-0.6, 0.35, e3) : e2 > 0 ? U.lerp(0.7, -0.6, e2) : U.lerp(0, 0.7, e1);
    }
    return U.clamp(A.param('rho', r), -0.9, 0.9);
  }
  const TRK = [0.98, 1.62, -1.08];
  const sliceJ = A => (A.on('slice') ? SEQ[U.clamp(Math.floor((A.p('slice') - 0.42) / 0.13), 0, 3)] : 1);

  Book.film('vector', {
    after: 'marginal', id: 'film', title: '长镜头：地形与切片',
    intro: [
      '这一幕是一段**长镜头**：把比分矩阵立起来，看边缘和条件分布在"地形"上是什么样子。',
      '格子 $(i,j)$ 上的柱高正比于 $P(\\cA X=i,\\ \\cB Y=j)$。模型是两队独立的泊松，$\\lambda$ 取 2022 年先列者、后列者 90 分钟的平均进球（' + U.fmt(L1, 2) + '、' + U.fmt(L2, 2) + '）。点击画面可暂停；最后一步暂停时，可以拖动右下角的紫点改 $\\rho$。',
    ],
    outro: [
      '留意"变化中的不变"：切片换来换去，条件分布的形状不变——这就是独立；钟形山扭来扭去，墙上的两个边缘纹丝不动——所以只看边缘，永远定不出联合分布。',
    ],
    film: {
      title: '地形与切片',
      aspect: 0.72,
      legend: [['blue', '联合分布'], ['accent', '$X$ 的边缘'], ['green', '$Y$ / 条件'], ['violet', '等高线']],
      plot: { equal: false, grid: false, axes: false },
      steps: [
        { id: 'terrain', dur: 13, title: '比分矩阵是一片地形', tex: 'p(i,j)=P(\\cA{X}=i,\\ \\cB{Y}=j)',
          say: [[0, '地上是比分的格子：朱色方向是先列者的进球 $X$，绿色方向是后列者的进球 $Y$。'], [0.3, '每一格立一根柱，高度是这个比分的概率。'], [0.65, '最高的几根在 1:0、1:1 附近；所有柱高加起来是 1。']] },
        { id: 'margX', dur: 13, title: '推到墙上：X 的边缘', tex: 'P(\\cA{X}=i)=\\sum_j p(i,j)',
          say: [[0, '把每一行的柱沿 $Y$ 的方向推到后墙，一根叠一根。'], [0.5, '叠起来的高度就是行和：$X$ 的边缘分布。'], [0.75, '墙上的柱按比例缩小了，只比形状。地形回来了，墙上留下它的"影子"。']] },
        { id: 'margY', dur: 12, title: '另一面墙：Y 的边缘', tex: 'P(\\cB{Y}=j)=\\sum_i p(i,j)',
          say: [[0, '再沿 $X$ 的方向推到另一面墙。'], [0.5, '列和：$Y$ 的边缘。后列的队进球少，柱子偏向 0。']] },
        { id: 'slice', dur: 15, title: '横切一刀：条件分布', tex: 'P(\\cA{X}=i\\mid\\cB{Y}=j)=\\frac{p(i,j)}{P(\\cB{Y}=j)}',
          say: [[0, '已知 $Y=1$：只留下这一排柱，其余压暗。'], [0.15, '把这一排推到后墙前，除以它们的和 $P(Y=1)$，放大成一个分布。'], [0.42, '墙上朱色的是 $X$ 的边缘：两者重合。换几个 $j$ 试试——'], [0.7, '形状始终不变。知道 $Y$ 不改变 $X$ 的分布：这就是独立。']] },
        { id: 'bell', dur: 14, title: '换成钟形山', tex: '\\rho\\ \\text{在变},\\quad \\cA{f_X}=\\cB{f_Y}=\\varphi\\ \\text{不变}',
          say: [[0, '连续的情形：柱子融成一座钟形山，二维正态。'], [0.3, '让倾斜 $\\rho$ 变一变：山被拧斜，地上的椭圆跟着转。'], [0.6, '可两面墙上的边缘一直是同一条钟形曲线。'], [0.85, '边缘只是影子：同样的两个影子，背后可以是许多座不同的山。']] },
      ],
      camera(p) { p.camera(-1.78, 1.78, -1.22, 1.34); },
      draw(p, A) {
        const c = Theme.c;
        const disc = A.on('bell') ? 1 - A.e('bell', 0, 0.16) : 1;          // 离散部分的透明度
        const fl = A.e('terrain', 0, 0.18);
        const items = [];                                                     // [depth, fn]
        const add = (u, v, fn) => items.push([depth(u, v), fn]);

        /* 地面 */
        p.group(fl, () => {
          for (let k = 0; k <= NN; k++) {
            const w = (k - 3) * S;
            p.path([pr(w, -EDGE, 0), pr(w, EDGE, 0)], { color: Theme.a(c.ink2, 0.22), width: 1, glow: false });
            p.path([pr(-EDGE, w, 0), pr(EDGE, w, 0)], { color: Theme.a(c.ink2, 0.22), width: 1, glow: false });
          }
          p.path([pr(-EDGE, -EDGE, 0), pr(EDGE, -EDGE, 0), pr(EDGE, EDGE, 0), pr(-EDGE, EDGE, 0)], { color: Theme.a(c.ink2, 0.45), width: 1.2, glow: false, close: true });
        });
        // 两面墙的底线
        const wallA = A.reached('margX') ? disc * 0.9 : 0;
        if (wallA > 0) {
          p.path([pr(-EDGE, WALLV, 0), pr(EDGE, WALLV, 0)], { color: Theme.a(c.accent, 0.35 * wallA), width: 1, dash: [4, 4], glow: false });
          if (A.reached('margY')) p.path([pr(WALLU, -EDGE, 0), pr(WALLU, EDGE, 0)], { color: Theme.a(c.green, 0.35 * wallA), width: 1, dash: [4, 4], glow: false });
        }
        // 刻度
        const tk = fl * disc * (A.on('slice') ? 1 - A.e('slice', 0.1, 0.25) : 1);
        for (let k = 0; k < NN; k++) {
          const [ax, ay] = pr(U0(k), -EDGE - 0.12, 0), [bx, by] = pr(EDGE + 0.12, U0(k), 0);
          p.tex('ti' + k, String(k), ax, ay, { size: 12, color: 'accent', alpha: tk });
          p.tex('tj' + k, String(k), bx, by, { size: 12, color: 'green', alpha: tk });
        }
        { const [ax, ay] = pr(0, -EDGE - 0.32, 0), [bx, by] = pr(EDGE + 0.3, 0, 0);
          p.tex('lx', '\\cA{X}', ax, ay, { size: 15, alpha: tk }); p.tex('ly', '\\cB{Y}', bx, by, { size: 15, alpha: tk }); }

        /* 地形的柱 */
        const mxE = A.on('margX') ? A.e('margX', 0.1, 0.55) : 0;
        const myE = A.on('margY') ? A.e('margY', 0.1, 0.55) : 0;
        const back = A.on('margX') ? A.e('margX', 0.62, 0.85) : A.on('margY') ? A.e('margY', 0.62, 0.85) : 1;
        const j0 = sliceJ(A);
        const dim = A.on('slice') ? 1 - 0.78 * A.e('slice', 0.03, 0.14) : 0;
        const lift = A.on('slice') ? A.e('slice', 0.16, 0.38) : 0;
        if (disc > 0.003) {
          for (let i = 0; i < NN; i++) for (let j = 0; j < NN; j++) {
            const P = M[i][j];
            const g = A.on('terrain') ? A.e('terrain', 0.18 + 0.025 * (i + j), 0.5 + 0.025 * (i + j)) : 1;
            const u = U0(i), v = U0(j);
            // 静止的地形
            let alpha = disc;
            if (A.on('margX') && mxE > 0) alpha = disc * back;
            if (A.on('margY') && myE > 0) alpha = disc * back;
            if (A.on('slice')) alpha = disc * (j === j0 ? (lift > 0 ? 0.25 : 1) : dim);
            const col = A.on('slice') && j === j0 ? c.green : c.blue;
            if (alpha > 0.003) add(u, v, () => pillar(p, u, v, 0, P * HS * g, HW, HW, col, { alpha }));
            // 正在推向墙的柱
            if (A.on('margX') && mxE > 0 && mxE < 1) {
              let cum = 0; for (let jj = 0; jj < j; jj++) cum += M[i][jj];
              const sc = U.lerp(HS, HM, mxE), vv = U.lerp(v, WALLV, mxE), hv = U.lerp(HW, 0.035, mxE);
              add(u, vv, () => pillar(p, u, vv, cum * sc * mxE, (cum * mxE + P) * sc, HW, hv, mxE > 0.5 ? c.accent : c.blue, { alpha: 1 }));
            }
            if (A.on('margY') && myE > 0 && myE < 1) {
              let cum = 0; for (let ii = 0; ii < i; ii++) cum += M[ii][j];
              const sc = U.lerp(HS, HM, myE), uu = U.lerp(u, WALLU, myE), hu = U.lerp(HW, 0.035, myE);
              add(uu, v, () => pillar(p, uu, v, cum * sc * myE, (cum * myE + P) * sc, hu, HW, myE > 0.5 ? c.green : c.blue, { alpha: 1 }));
            }
          }
          /* 墙上的边缘（推完之后一直留着） */
          if (A.past('margX') || (A.on('margX') && mxE >= 1)) for (let i = 0; i < NN; i++) {
            const u = U0(i); add(u, WALLV + 0.5, () => pillar(p, u, WALLV, 0, RX[i] * HM, HW, 0.035, c.accent, { alpha: disc * 0.9 }));
          }
          if (A.past('margY') || (A.on('margY') && myE >= 1)) for (let j = 0; j < NN; j++) {
            const v = U0(j); add(WALLU - 0.5, v, () => pillar(p, WALLU, v, 0, RY[j] * HM, 0.035, HW, c.green, { alpha: disc * 0.9 * (A.on('slice') ? 1 - 0.7 * A.e('slice', 0.03, 0.14) : 1) }));
          }
          /* 切片：搬到后墙前、放大，和墙上的 X 边缘对比 */
          if (A.on('slice') && lift > 0) {
            for (let i = 0; i < NN; i++) {
              const u = U0(i), vv = U.lerp(U0(j0), WALLV - 0.09, lift), h = U.lerp(M[i][j0] * HS, M[i][j0] / RY[j0] * HM, lift);
              add(u, vv - 0.2, () => pillar(p, u, vv, 0, h, HW * 1.02, HW * 0.45, c.green, { alpha: 1, fill: 0.3 }));
            }
          }
        }

        /* 钟形山 */
        const bell = A.on('bell') ? A.e('bell', 0.1, 0.3) : 0;
        const rho = rhoOf(A), s = Math.sqrt(1 - rho * rho);
        const f = (x, y) => Math.exp(-(x * x - 2 * rho * x * y + y * y) / (2 * s * s)) / (2 * Math.PI * s);
        if (bell > 0) {
          // 墙上的边缘：标准正态，永远不变
          const curve = (wall) => { const pts = []; for (let k = 0; k <= 60; k++) { const x = -2.8 + 5.6 * k / 60; pts.push(wall === 'x' ? pr(x * KN, WALLV, phi(x) * HMN) : pr(WALLU, x * KN, phi(x) * HMN)); } return pts; };
          items.push([9, () => { p.path(curve('x'), { color: c.accent, width: 2.2, alpha: bell }); p.path(curve('y'), { color: c.green, width: 2.2, alpha: bell }); }]);
          // 地上的椭圆
          items.push([8, () => [1, 2].forEach(R => { const pts = []; for (let k = 0; k <= 80; k++) { const t = 2 * Math.PI * k / 80, x = R * Math.cos(t), y = R * (rho * Math.cos(t) + s * Math.sin(t)); pts.push(pr(x * KN, y * KN, 0)); } p.path(pts, { color: Theme.a(c.violet, 0.9), width: 1.6, alpha: bell, close: true }); })]);
          // 网格曲面：从后往前画
          const G = 18, lines = [];
          for (let k = 0; k <= G; k++) {
            const w = -2.8 + 5.6 * k / G;
            const a = [], b = [];
            for (let m = 0; m <= 40; m++) { const t = -2.8 + 5.6 * m / 40; a.push(pr(t * KN, w * KN, f(t, w) * HN)); b.push(pr(w * KN, t * KN, f(w, t) * HN)); }
            lines.push([depth(0, w * KN), a], [depth(w * KN, 0), b]);
          }
          lines.sort((x, y) => y[0] - x[0]).forEach(([d, pts]) => items.push([d - 20, () => p.path(pts, { color: Theme.a(c.blue, 0.75), width: 1.2, alpha: bell, glow: false })]));
        }

        items.sort((x, y) => y[0] - x[0]).forEach(([, fn]) => fn());

        /* 标签与读数 */
        const wl = A.reached('margX') ? disc : 0;
        if (wl > 0 && (A.past('margX') || A.e('margX', 0.55, 0.7) > 0)) {
          const [x, y] = pr(0, WALLV, Math.max(...RX) * HM + 0.12);
          p.tex('wx', 'P(\\cA{X}=i)', x, y, { size: 14, ay: 1, alpha: wl * (A.on('margX') ? A.e('margX', 0.55, 0.7) : 1), bg: true });
        }
        if (wl > 0 && A.reached('margY') && (A.past('margY') || A.e('margY', 0.55, 0.7) > 0)) {
          const [x, y] = pr(WALLU, 0, Math.max(...RY) * HM + 0.12);
          p.tex('wy', 'P(\\cB{Y}=j)', x, y, { size: 14, ay: 1, alpha: wl * (A.on('margY') ? A.e('margY', 0.55, 0.7) : 1), bg: true });
        }
        if (A.on('slice')) {
          const ok = A.e('slice', 0.3, 0.4);
          const [x, y] = pr(0.3, WALLV, 0.5);
          p.tex('cd', 'P(\\cA{X}=i\\mid\\cB{Y}=' + j0 + ')', x, y, { size: 14, ax: 0, alpha: ok, bg: true });
          Film.hud(p, [['已知', 'Y = ' + j0, 'green'], ['P(Y = ' + j0 + ')', PR.pct(RY[j0], 1), 'green']], { x: 16, y: 12, alpha: A.e('slice', 0.05, 0.15) });
        }
        if (A.on('terrain')) Film.hud(p, [['λ（先列 / 后列）', U.fmt(L1, 2) + ' / ' + U.fmt(L2, 2), 'blue'], ['最高的柱', '1:1 · ' + PR.pct(M[1][1], 1), 'blue']], { x: 16, y: 12, alpha: A.e('terrain', 0.55, 0.7) });
        if (A.on('bell')) {
          Film.hud(p, [['倾斜 ρ', U.fmt(rho, 2, { fixed: true }), 'violet']], { x: 16, y: 12, alpha: bell });
          p.group(bell, () => {
            p.seg(TRK[0], TRK[2], TRK[1], TRK[2], { color: Theme.a(c.violet, 0.5), width: 2, glow: false });
            p.label('ρ', TRK[0] - 0.06, TRK[2], { size: 13, math: true, color: c.violet, align: 'right' });
          });
          p.tex('edge', '\\text{边缘：}\\ \\cA{\\varphi(x)},\\ \\cB{\\varphi(y)}', ...pr(0.2, WALLV, 0.85), { size: 14, ay: 1, alpha: A.e('bell', 0.55, 0.65), bg: true });
        }
      },
      handles: [
        { param: 'rho', color: 'violet', hidden: A => !A.on('bell'), get: A => [TRK[0] + (rhoOf(A) + 0.9) / 1.8 * (TRK[1] - TRK[0]), TRK[2]], set: x => U.clamp((x - TRK[0]) / (TRK[1] - TRK[0]) * 1.8 - 0.9, -0.9, 0.9) },
      ],
    },
  });
})();
