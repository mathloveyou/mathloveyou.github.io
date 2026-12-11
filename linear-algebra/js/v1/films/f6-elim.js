/* =========================================================
   长镜头 · 卷一第六章 —— 消去（约 74 秒，插在 ops 之后）
   三个平面交于一点 → 用 ① 消去 ②、③ 里的 x：每个平面绕着它与 ① 的交线转，交点不动
   → 用 ② 消去 ③ 里的 y：③ 转成水平的（只含 z），侧面看平平躺着
   → 回代：乘一个数时平面纹丝不动；再往上消，①、② 也转到与坐标轴垂直
   → 三个平面各管一个未知数，交点落定
   左上角是增广矩阵，数字随行变换连续变化（LA.elim(禾题, { reduce: true }) 的 steps）。
   平面的画法、配色与矩阵排版来自第六章 c6-elim.js 里的 window.Elim6。
   ========================================================= */
(function () {
  'use strict';
  const E6 = window.Elim6;
  if (!E6) { console.warn('f6-elim: 缺少 Elim6（c6-elim.js 要先加载）'); return; }
  const { PCOL, CIRC, HE, augTex, opTex, drawPlane, meetLine } = E6;
  const RUN = LA.elim(HE, { reduce: true });       // 9 步：3 步消成三角形，6 步回代（若尔当）
  const STEPS = RUN.steps;
  const SOL = RUN.x;                               // [37/4, 17/4, 11/4]
  const S = 3.0;                                   // 平面片的半边长
  /** 每一步行变换在时间轴上的位置：[所在的步, 起, 止]（步内比例） */
  const SCHED = [
    ['xs', 0.10, 0.42], ['xs', 0.55, 0.86],
    ['ys', 0.10, 0.50],
    ['back', 0.03, 0.12], ['back', 0.17, 0.33], ['back', 0.38, 0.54], ['back', 0.59, 0.66], ['back', 0.71, 0.86], ['back', 0.90, 0.97],
  ];
  const fmt3 = v => U.fmt(v, 3, { fixed: true });

  /** 此刻的增广矩阵：已完成的步取结果，正在做的那一步在前后之间连续插值 */
  function stateAt(A) {
    let M = HE.map(r => r.slice()), act = -1, e = 0, last = -1;
    for (let k = 0; k < STEPS.length; k++) {
      const [id, a, b] = SCHED[k];
      const t = A.p(id, a, b);
      if (t <= 0) break;
      last = k;
      const st = STEPS[k];
      if (t >= 1) { M = st.after.map(r => r.slice()); continue; }
      e = U.smoother(t); act = k;
      M = st.before.map((r, i) => r.map((v, j) => v + (st.after[i][j] - v) * e));
      break;
    }
    return { M, act, e, last };
  }
  /** 镜头：慢慢绕着转；第三步压低到侧面，看清 ③ 放平；回代时抬回来 */
  function viewAt(A) {
    const yaw = -0.85 + 0.006 * A.T - 0.4 * Math.sin(Math.PI * A.p('done', 0.05, 0.95));
    const pitch = 0.4 - 0.32 * A.e('ys', 0.52, 0.74, U.sine) + 0.32 * A.e('back', 0, 0.1, U.sine) + 0.12 * A.e('done', 0.05, 0.5, U.sine);
    return { yaw, pitch };
  }

  Book.film('elim', {
    after: 'ops', id: 'film', title: '长镜头：消去',
    intro: [
      '这一幕是一段**长镜头**：把上一幕禾题的消元，搬到三维空间里看一遍。',
      '每做一步行变换，就有一个平面绕着一条交线转动；左上角的增广矩阵跟着一起变。盯住金色的交点。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '颜色从头到尾不变：方程 {i|①}、{j|②}、{k|③} 是绿、朱、蓝三个平面，和同色的 $x$、$y$、$z$ 轴；{x|金色}是交点（解）；{b|紫色}是右边的数。',
      '**变化中的不变**：平面一直在转，交点一直不动——这就是"行变换不改变解"。',
    ],
    film: {
      title: '消去',
      aspect: 0.72,
      legend: [['green', '①'], ['accent', '②'], ['blue', '③'], ['gold', '交点']],
      plot: { xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false },
      steps: [
        { id: 'meet', dur: 13, title: '三个平面，一个交点', tex: '\\begin{cases}3x+2y+z=39\\\\2x+3y+z=34\\\\x+2y+3z=26\\end{cases}',
          say: [[0, '禾题的三个方程，是空间里的三个平面。'], [0.45, '两两相交，得到三条交线……'], [0.64, '三条交线穿过同一点——那就是解。']] },
        { id: 'xs', dur: 16, title: '消去 $x$：平面绕着交线转', tex: '\\cj{②}-\\tfrac23\\,\\ci{①},\\qquad \\ck{③}-\\tfrac13\\,\\ci{①}',
          say: [[0, '第一步：② 减去 ① 的 $\\tfrac23$ 倍。'], [0.1, '② 绕着它和 ① 的交线转动：交线上的点同时满足 ① 和 ②，怎么组合都仍然满足。'], [0.5, '再让 ③ 减去 ① 的 $\\tfrac13$ 倍，③ 也绕着它和 ① 的交线转。'], [0.88, '现在 ②、③ 里都没有 $x$ 了：它们顺着 $x$ 轴的方向立着。交点一动没动。']] },
        { id: 'ys', dur: 13, title: '消去 $y$：一个平面放平了', tex: '\\ck{③}-\\tfrac45\\,\\cj{②}\\;\\Rightarrow\\;\\tfrac{12}5z=\\tfrac{33}5',
          say: [[0, '再让 ③ 减去 ② 的 $\\tfrac45$ 倍，③ 绕着它和 ② 的交线转……'], [0.5, '③ 里只剩下 $z$：它变成了水平的平面 $z=\\tfrac{11}4$。'], [0.74, '从侧面看，它平平地躺着。方程组化成了三角形。']] },
        { id: 'back', dur: 20, title: '回代：一层层落定', tex: '\\cx{z}=\\tfrac{11}4,\\quad \\cx{y}=\\tfrac{17}4,\\quad \\cx{x}=\\tfrac{37}4',
          say: [[0, '把 ③ 乘 $\\tfrac5{12}$：数字变了，平面纹丝不动——乘一个数不改变方程。'], [0.15, '用 ③ 消去 ① 里的 $z$：① 转成竖直的，顺着 $z$ 轴立着。'], [0.36, '用 ③ 消去 ② 里的 $z$：② 只剩 $y$，转到与 $y$ 轴垂直，$y=\\tfrac{17}4$。'], [0.57, '② 乘 $\\tfrac35$，平面不动。'], [0.69, '用 ② 消去 ① 里的 $y$：① 只剩 $x$，$x=\\tfrac{37}4$。'], [0.88, '最后 ① 乘 $\\tfrac13$。']] },
        { id: 'done', dur: 12, title: '各管一个未知数', tex: '\\left[\\begin{array}{ccc|c}1&0&0&\\tfrac{37}4\\\\0&1&0&\\tfrac{17}4\\\\0&0&1&\\tfrac{11}4\\end{array}\\right]',
          say: [[0, '三个平面各自垂直于一条坐标轴：每个方程只管一个未知数。'], [0.38, '一路上交点始终没动：上禾 $9\\tfrac14$、中禾 $4\\tfrac14$、下禾 $2\\tfrac34$ 斗。'], [0.7, '四个未知数也一样，只是画不出来——数字照样一步步消去。']] },
      ],
      draw(p, A) {
        const c = Theme.c, st = stateAt(A), P = SOL;
        const cam = LA.camFit(p, viewAt(A), { fit: 4.4, center: P, dy: p.W < 520 ? 10 : 18 });
        const intro = A.reached('xs') ? 1 : 0;
        const actRow = st.act >= 0 ? STEPS[st.act].i : -1;

        /* 过交点的三条坐标方向（x 绿、y 朱、z 蓝）：最后三个平面各自垂直于其中一条 */
        const axA = intro ? 0.45 + 0.5 * A.e('done', 0, 0.3) : 0.3 * A.e('meet', 0, 0.25);
        if (axA > 0) p.group(axA, () => {
          [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((u, i) => {
            const a = LA.sub(P, LA.scale(u, 3.6)), b = LA.add(P, LA.scale(u, 3.6));
            LA.arrow3(p, cam, a, b, { color: c[PCOL[i]], width: 1.3, head: 8, glow: false, label: ['x', 'y', 'z'][i], labelOpts: { size: 14, math: true } });
          });
        });

        /* 三个平面 */
        const al = [0, 1, 2].map(i => (intro ? 1 : A.e('meet', 0.03 + 0.12 * i, 0.15 + 0.12 * i)));
        const corners = st.M.map((r, i) => drawPlane(p, cam, r.slice(0, 3), r[3], P, S, c[PCOL[i]], {
          idx: i, alpha: al[i], fillAlpha: i === actRow ? 0.24 : 0.13, width: i === actRow ? 2.4 : 1.3,
        }));

        /* 两两的交线 */
        const lA = intro ? 1 : A.e('meet', 0.46, 0.58);
        if (lA > 0) {
          for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
            const m = meetLine(st.M[i], st.M[j], P);
            if (!m) continue;
            LA.line3(p, cam, [LA.add(m.pt, LA.scale(m.dir, -S)), LA.add(m.pt, LA.scale(m.dir, S))], { color: c.ink, width: 1.4, alpha: 0.55 * lA, glow: false });
          }
        }
        /* 转轴：正在改的平面绕着它与"用来消的那个平面"的交线转 */
        if (st.act >= 0 && STEPS[st.act].op === 'add') {
          const s = STEPS[st.act], m = meetLine(st.M[s.i], st.M[s.j], P);
          if (m) {
            const k = Math.sin(Math.PI * U.clamp(st.e * 1.15, 0, 1)) * 0.5 + 0.5;
            const a = LA.add(m.pt, LA.scale(m.dir, -S * 1.1)), b = LA.add(m.pt, LA.scale(m.dir, S * 1.1));
            LA.line3(p, cam, [a, b], { color: c.ink, width: 3.2, alpha: 0.9 * k, glow: true });
            const [x, y] = cam.P(...b);
            p.labelPx('转轴：' + CIRC[s.i] + ' 与 ' + CIRC[s.j] + ' 的交线', x + 8, y, { size: 12, color: c.ink, bg: true, alpha: k });
          }
        }
        /* 交点 */
        const dA = intro ? 1 : A.e('meet', 0.62, 0.74);
        if (dA > 0) LA.dot3(p, cam, P[0], P[1], P[2], { color: c.gold, r: 6.5, alpha: dA });
        /* 平面编号 */
        corners.forEach((q, i) => {
          if (!q) return;
          const [x, y] = cam.P(...q.P(1.06, 1.06));
          p.labelPx(CIRC[i], x, y, { size: 14, color: c[PCOL[i]], align: 'center', bg: true, alpha: al[i] });
        });

        /* 左上角：此刻的增广矩阵与刚做的那一步 */
        const note = [];
        if (A.reached('done')) SOL.forEach((v, r) => { note[r] = '\\Rightarrow\\;\\cx{' + ['x', 'y', 'z'][r] + '}=' + LA.texNum(v); });
        else if (st.last >= 0) note[STEPS[st.last].i] = opTex(STEPS[st.last]);
        const small = p.W < 520;
        p.texPx('mat', augTex(st.M, { labels: true, note }), 12, 10, { ax: 0, ay: 0, size: small ? 10.5 : 14, bg: true, alpha: intro ? 1 : A.e('meet', 0.05, 0.2) });

        /* 左下角：交点的坐标（由此刻的三个方程实时解出） */
        const x = LA.solve(st.M.map(r => r.slice(0, 3)), st.M.map(r => r[3]));
        if (x && dA > 0) p.labelPx('交点 (' + x.map(fmt3).join(', ') + ')', 14, p.H - 16, { size: small ? 11.5 : 13, mono: true, color: c.gold, bg: true, alpha: dA });
      },
    },
  });
})();
