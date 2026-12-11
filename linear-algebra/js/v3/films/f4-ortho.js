/* =========================================================
   长镜头 · 卷三第四章 —— 互相垂直
   三支斜着的向量撑起一个斜的格子；金点 b 的坐标要解方程组
   → a₁ 化成单位长度 → a₂ 减去在 q₁ 上的影子，剩下的 w₂ ⊥ q₁，再化成单位长度
   → a₃ 减去在平面上的影子，剩下的 w₃ ⊥ 平面 → 格子从斜的变成方的
   → 同一个 b，坐标只要三次内积；账本 A = QR
   格子始终由"此刻的三支向量"撑起：施密特正交化的每一步都不会让它压扁。
   画面是时间的纯函数；小工具来自第四章（Book.byId('ortho').kit）。
   ========================================================= */
(function () {
  'use strict';
  const ch = Book.byId('ortho');
  const K = ch && ch.kit;
  if (!K) { console.warn('f4-ortho：找不到第四章的小工具'); return; }
  const { A0, gsPrep, gsNow, drawGS3, arr3, corner3, tex3, texM, Z3 } = K;
  const S = gsPrep(A0);
  const BQ = [1.05, 0.75, 0.85];                                   // b 在 q 坐标下的三个数
  const B = S.Q.reduce((s, q, i) => LA.add(s, LA.scale(q, BQ[i])), [0, 0, 0]);
  const Am = LA.T(S.A), Qm = LA.T(S.Q);                             // 列是 a、q 的矩阵
  const CS = LA.solve(Am, B);                                      // 斜坐标：解 A c = b
  const SUB = '₁₂₃';

  /** 每一刻施密特正交化走到哪里（0 … 5） */
  function uAt(A) {
    if (A.on('skew')) return 0;
    if (A.on('first')) return A.p('first', 0.18, 0.78);
    if (A.on('second')) return 1 + A.p('second', 0.1, 0.55) + A.p('second', 0.64, 0.9);
    if (A.on('third')) return 3 + A.p('third', 0.1, 0.55) + A.p('third', 0.64, 0.9);
    return 5;
  }
  /** 由此刻的三支向量撑起的格子：一个单元格（半透明的面）+ 底面上的淡格线 */
  function lattice(p, cam, Fr, al) {
    const c = Theme.c, P = (a, b, d) => LA.add(LA.add(LA.scale(Fr[0], a), LA.scale(Fr[1], b)), LA.scale(Fr[2], d));
    for (let k = -1; k <= 2; k++) {
      LA.line3(p, cam, [P(k, -1, 0), P(k, 2, 0)], { color: c.blue, width: 1, alpha: 0.16 * al, glow: false });
      LA.line3(p, cam, [P(-1, k, 0), P(2, k, 0)], { color: c.blue, width: 1, alpha: 0.16 * al, glow: false });
    }
    const V = [];
    for (let k = 0; k < 8; k++) V.push(P(k & 1, (k >> 1) & 1, (k >> 2) & 1));
    [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]].forEach(f =>
      LA.poly3(p, cam, f.map(i => V[i]), { fill: c.blue, fillAlpha: 0.045 * al, color: Theme.a('blue', 0.42 * al), width: 1 }));
  }
  /** 金点 b 与它的坐标分量（首尾相接的紫色箭头），e 是三根轴，cf 是坐标 */
  function chain(p, cam, e, cf, al, o = {}) {
    const c = Theme.c;
    let cum = Z3;
    e.forEach((v, i) => {
      const nx = LA.add(cum, LA.scale(v, cf[i]));
      arr3(p, cam, cum, nx, c.violet, { width: 2.2, alpha: 0.9 * al, dash: o.dash });
      cum = nx;
    });
  }

  function stageText(A) {
    if (A.on('skew')) return '斜的坐标轴';
    if (A.on('first')) return '第一支：化成单位长度';
    if (A.on('second')) return A.p('second') < 0.6 ? '第二支：减去影子' : '第二支：化成单位长度';
    if (A.on('third')) return A.p('third') < 0.6 ? '第三支：减去在平面上的影子' : '第三支：化成单位长度';
    if (A.on('square')) return '格子变方了';
    return '坐标就是内积';
  }

  Book.film('ortho', {
    after: 'gs', id: 'film', title: '长镜头：互相垂直',
    intro: [
      '这一幕是一段**长镜头**：三支斜着的向量，一支一支地减去影子，变成三条互相垂直的单位轴；它们撑起的斜格子，也一步步变成方的。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '颜色从头到尾不变：{x|金}是原来的向量与数据点 $\\vec b$，{b|紫}是影子与坐标分量，{t|朱}是减剩下、与已有方向垂直的部分，{k|蓝}、{i|绿}是 $\\vec q_1$、$\\vec q_2$，墨色是 $\\vec q_3$。',
      '整个过程中格子从没被压扁过：每一步只是把一支向量沿着已有的方向挪一挪、或者缩放一下，三支向量始终撑得起一个立体。',
    ],
    film: {
      title: '互相垂直',
      aspect: 0.72,
      legend: [['gold', '$\\vec a$ · $\\vec b$'], ['violet', '影子'], ['accent', '$\\vec w$'], ['blue', '$\\vec q_1$'], ['green', '$\\vec q_2$']],
      steps: [
        { id: 'skew', dur: 11, title: '斜的坐标轴', tex: '\\cx{\\vec b}=c_1\\cx{\\vec a_1}+c_2\\cx{\\vec a_2}+c_3\\cx{\\vec a_3}',
          say: [[0, '三支斜着的向量 a₁、a₂、a₃，撑起一个斜的格子。'], [0.3, '金点 b 的坐标 c₁、c₂、c₃，要让 c₁a₁ + c₂a₂ + c₃a₃ 正好走到 b——'], [0.62, '这得解一个三元一次方程组：斜着的轴互相牵扯，哪个坐标都不能单独读出来。']] },
        { id: 'first', dur: 9, title: '第一支：化成单位长度', tex: '\\ck{\\vec q_1}=\\frac{\\cx{\\vec a_1}}{|\\cx{\\vec a_1}|}',
          say: [[0, '第一支最简单：方向不动，只把长度变成 1。'], [0.55, 'q₁ = a₁ / |a₁|。格子跟着缩了一点。']] },
        { id: 'second', dur: 15, title: '第二支：减去影子', tex: '\\ct{\\vec w_2}=\\cx{\\vec a_2}-\\cb{(\\ck{\\vec q_1}\\cdot\\cx{\\vec a_2})\\,\\ck{\\vec q_1}},\\qquad\\ci{\\vec q_2}=\\frac{\\ct{\\vec w_2}}{|\\ct{\\vec w_2}|}',
          say: [[0, 'a₂ 斜靠在 q₁ 上。紫色的是它在 q₁ 方向上的影子。'], [0.12, '减去影子：a₂ 的尖沿着影子的反方向滑下来，剩下朱色的 w₂——它和 q₁ 垂直。'], [0.6, '再化成单位长度，就是 q₂。']] },
        { id: 'third', dur: 16, title: '第三支：减去平面上的影子', tex: '\\ct{\\vec w_3}=\\cx{\\vec a_3}-\\cb{(\\ck{\\vec q_1}\\cdot\\cx{\\vec a_3})\\ck{\\vec q_1}}-\\cb{(\\ci{\\vec q_2}\\cdot\\cx{\\vec a_3})\\ci{\\vec q_2}}',
          say: [[0, 'a₃ 在 q₁、q₂ 张成的平面上的影子，是两段影子首尾相接。'], [0.12, '减去它：剩下的 w₃ 垂直于整个平面。'], [0.6, '化成单位长度：q₃。三支都扶正了。']] },
        { id: 'square', dur: 8, title: '格子变方了', tex: 'Q^{\\mathsf T}Q=I',
          say: [[0, '格子从斜的变成了方的：三根轴两两垂直，长度都是 1。'], [0.45, '转一圈看看：每个直角，从哪个方向看都是直角。']] },
        { id: 'coords', dur: 11, title: '坐标就是内积', tex: '\\cx{\\vec b}=(\\ck{\\vec q_1}\\cdot\\cx{\\vec b})\\ck{\\vec q_1}+(\\ci{\\vec q_2}\\cdot\\cx{\\vec b})\\ci{\\vec q_2}+(\\vec q_3\\cdot\\cx{\\vec b})\\vec q_3,\\qquad A=QR',
          say: [[0, '还是那个金点 b。现在读它的坐标，只要三次内积——向每根轴投下一个影子。'], [0.5, '三段影子首尾相接，正好走到 b。一路记下的数排成上三角的 R：A = QR。']] },
      ],
      draw(p, A) {
        const c = Theme.c, u = uAt(A);
        const yaw = -0.6 + 0.22 * Math.sin(A.T * 0.11) + 1.1 * (A.reached('square') ? A.e('square', 0.08, 0.95, U.sine) : 0);
        const pitch = 0.34 + 0.07 * Math.sin(A.T * 0.07);
        const cam = LA.camFit(p, { yaw, pitch }, { fit: 1.85, center: [1.3, 0.45, 0.85] });
        const fr = gsNow(S, u);
        lattice(p, cam, fr, 1);
        // 第一步：斜坐标的分量（解方程组得来）
        const kS = A.on('skew') ? A.e('skew', 0.3, 0.55) : A.on('first') ? 1 - A.e('first', 0, 0.15) : 0;
        if (kS > 0) chain(p, cam, S.A, CS, kS, { dash: [5, 4] });
        // 施密特正交化本身
        drawGS3(p, cam, S, u, { labels: true, ghost: !A.reached('coords'), corners: A.reached('square') });
        // 金点 b
        const bA = A.on('skew') ? A.e('skew', 0.25, 0.35) : (A.reached('coords') ? A.e('coords', 0, 0.12) : 0.35);
        LA.dot3(p, cam, B[0], B[1], B[2], { color: c.gold, r: 5, alpha: Math.max(0.3, bA) });
        tex3(p, cam, 'fb', '\\cx{\\vec b}', B, { dx: 10, dy: -8, ax: 0, ay: 1, size: 15, alpha: Math.max(0.35, bA) });
        // 最后一步：向三根轴投影子
        const kC = A.reached('coords') ? A.e('coords', 0.08, 0.4) : 0;
        if (kC > 0) {
          S.Q.forEach((q, i) => {
            const f = LA.scale(q, BQ[i] * U.smooth(kC * 1.2 - i * 0.1));
            LA.line3(p, cam, [B, LA.scale(q, BQ[i])], { color: c.ink2, width: 1.1, dash: [3, 4], alpha: 0.6 * kC });
            if (LA.norm(f) > 1e-3) LA.line3(p, cam, [Z3, f], { color: c.violet, width: 4, alpha: 0.55 * kC });
          });
          const kk = A.e('coords', 0.45, 0.7);
          if (kk > 0) chain(p, cam, S.Q, BQ, kk);
        }
        // 读数与公式
        if (A.on('skew') && A.p('skew') > 0.55) {
          const k = A.e('skew', 0.55, 0.7);
          p.texPx('cs', 'c=(' + CS.map(v => LA.fmt(v, 2)).join(',\\,') + ')\\ \\text{：解方程组}', 14, 12, { ax: 0, ay: 0, size: 14, alpha: k, bg: true });
        }
        if (A.reached('coords')) {
          const k = A.e('coords', 0.3, 0.45);
          Film.hud(p, S.Q.map((q, i) => ['q' + SUB[i] + ' · b', LA.fmt(LA.dot(q, B), 2), [c.blue, c.green, c.ink2][i]]), { alpha: k, x: 16, y: 14 });
          const k2 = A.e('coords', 0.62, 0.78);
          if (k2 > 0) {
            const R = S.R;
            p.texPx('qr', '\\cx{A}=' + texM(Qm, { cols: ['\\ck', '\\ci', ''], d: 2 }) + texM(R, { d: 2 }), p.W - 14, p.H - 14, { ax: 1, ay: 1, size: 12, alpha: k2, bg: true });
          }
        }
        if (A.on('square')) {
          const k = A.e('square', 0.1, 0.3) * (1 - A.e('square', 0.9, 1));
          p.texPx('qtq', 'Q^{\\mathsf T}Q=' + texM(LA.mul(LA.T(Qm), Qm), { d: 2 }), 14, 12, { ax: 0, ay: 0, size: 13, alpha: k, bg: true });
        }
        p.labelPx(stageText(A), p.W - 14, 22, { align: 'right', size: 13, color: c.ink2, bg: true });
      },
    },
  });
})();
