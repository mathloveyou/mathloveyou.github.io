/* =========================================================
   长镜头 · 附卷第七章 —— 在里面打转（插在 blocks 之后，约 69 秒）
   一团金色的点被同一个三维变换 A 推着走（A 的"分数次幂" Aˢ 连续播放，看上去一团乱麻）
   → 一条直线 U 上的点只沿直线往外滑（λ = 1.25），从不离开
   → 一个平面 V 里的点一圈圈往里绕（转 38°、缩成 0.92 倍），始终贴在平面上
   → 把标准基换成 (u, v, w)：左上角的矩阵 B⁻¹AB 的块外数一个个变成 0，成为 [1×1] ⊕ [2×2]
   → 换成 9 维空间里的幻方：洛书 = 5·全 1 + 零和部分，转 90°——常数部分不动，零和部分转；
     在卢卡斯坐标 (c, a, b) 下又是 [1] ⊕ [2×2]，(a, b) 在零和平面里转 90°
   矩阵与小工具来自 js/v4/c7-invariant.js（Book.byId('invariant').kit）。
   ========================================================= */
(function () {
  'use strict';
  const KT = () => Book.byId('invariant').kit;
  const LIFE = 3, RATE = 0.36;

  /* ---------- 粒子：一团一般位置的点、直线上的点、平面里的点（坐标在基 (u, v, w) 下，固定种子） ---------- */
  let PARTS = null;
  function parts() {
    if (PARTS) return PARTS;
    const K = KT().KIT;
    let s = 20240607;
    const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const gen = [], line = [], plane = [];
    while (gen.length < 64) {
      const x = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1];
      if (LA.norm(x) > 1) continue;
      gen.push({ c: LA.mv(K.Pi, LA.scale(x, 1.2)), ph: R() });
    }
    const uL = LA.norm(K.u);
    for (let i = 0; i < 12; i++) { const t = (0.22 + 0.06 * (i >> 1)) * (i % 2 ? -1 : 1) / uL; line.push({ c: [t, 0, 0], ph: R() }); }
    for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * Math.PI, rr = 0.95 + 0.3 * R(); plane.push({ c: [0, rr * Math.cos(a), rr * Math.sin(a)], ph: R() }); }
    return (PARTS = { gen, line, plane });
  }
  /** 坐标 c（基 u v w 下）经 Aˢ 以后，回到标准坐标 */
  function flow(c, s) {
    const K = KT().KIT, k = Math.pow(K.r, s), cs = Math.cos(s * K.th), sn = Math.sin(s * K.th);
    const b = [Math.pow(K.lam, s) * c[0], k * (cs * c[1] - sn * c[2]), k * (sn * c[1] + cs * c[2])];
    return LA.mv(K.P, b);
  }
  const plainM = M => '\\begin{bmatrix}' + M.map(r => r.map(v => KT().tnum(v, 2)).join('&')).join('\\\\') + '\\end{bmatrix}';

  function drawParticles(p, cam, list, T, col, alpha, width) {
    if (alpha <= 0.01) return;
    list.forEach(o => {
      const s = ((T * RATE + o.ph * LIFE) % LIFE + LIFE) % LIFE;
      const env = U.smooth(s / 0.35) * U.smooth((LIFE - s) / 0.35) * alpha;
      if (env <= 0.01) return;
      const tr = [];
      for (let k = 0; k <= 5; k++) { const ss = Math.max(0, s - 0.55 * (1 - k / 5)); tr.push(flow(o.c, ss)); }
      LA.line3(p, cam, tr, { color: col, width: width * 0.6, alpha: env * 0.45, glow: false });
      const q = tr[tr.length - 1];
      LA.dot3(p, cam, q[0], q[1], q[2], { color: col, r: width, alpha: env, glow: false });
    });
  }

  const KIT0 = Book.byId('invariant').kit.KIT;
  const t2 = v => Book.byId('invariant').kit.tnum(v, 2);
  const BLK_TEX = '\\begin{bmatrix}\\ck{' + t2(KIT0.lam) + '}&0&0\\\\0&\\ci{' + t2(KIT0.r * Math.cos(KIT0.th)) + '}&\\ci{' + t2(-KIT0.r * Math.sin(KIT0.th)) + '}\\\\0&\\ci{' + t2(KIT0.r * Math.sin(KIT0.th)) + '}&\\ci{' + t2(KIT0.r * Math.cos(KIT0.th)) + '}\\end{bmatrix}';

  Book.film('invariant', {
    after: 'blocks', id: 'film', title: '长镜头：在里面打转',
    intro: [
      '这一幕是一段**长镜头**：同一个三维变换把空间里的点搅来搅去，可有一条直线、一个平面里的点始终跑不出去；换到它们的基，矩阵变成分块对角；最后换成洛书转 90°。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或点下面的任意一步跳过去。',
    ],
    outro: [
      '不变子空间是变换的"分界线"：找到它们，空间拆成直和，矩阵分块对角，每一块各管各的。下一幕看看特征直线不够用的时候怎么办。',
    ],
    film: {
      title: '在里面打转',
      aspect: 0.68,
      legend: [['gold', '空间里的点'], ['blue', '不变直线'], ['green', '不变平面']],
      plot: { xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false },
      steps: [
        { id: 'stir', dur: 12, title: '搅来搅去', tex: '\\cx{\\vec x}\\ \\longmapsto\\ A\\vec x',
          say: [[0, '一团金色的点，被同一个三维变换 $A$ 一小步一小步地推着走。'], [0.5, '有的被拉长，有的绕着转——看上去一团乱麻。']] },
        { id: 'line', dur: 12, title: '直线上的点留在线上', tex: 'A\\ck{\\vec u}=' + t2(KIT0.lam) + '\\,\\ck{\\vec u}',
          say: [[0, '把一条特定直线上的点染成蓝色。'], [0.4, '它们只沿着这条直线往外滑，一步也不离开：这条直线是一个不变子空间。']] },
        { id: 'plane', dur: 13, title: '平面里的点留在平面里', tex: 'A(\\ci{V})=\\ci{V}',
          say: [[0, '再看一个特定的平面（绿色）。'], [0.4, '平面里的点一圈圈往里绕，却始终贴在平面上：在这里，$A$ 只是转一转、缩一点。']] },
        { id: 'basis', dur: 15, title: '换一组基：分块对角', tex: '[A]_{(\\vec u,\\vec v,\\vec w)}=' + BLK_TEX,
          say: [[0, '把标准基换成 $(\\vec u,\\vec v,\\vec w)$：直线的一个方向，加上平面的两个方向。'], [0.42, '左上角的矩阵跟着变：块外的数一个个变成 0。'], [0.75, '剩下一块 $1\\times1$ 管直线，一块 $2\\times2$ 管平面——各管各的。']] },
        { id: 'loshu', dur: 17, title: '洛书转 90°', tex: '[R_{90^\\circ}]_{(c,a,b)}=\\begin{bmatrix}\\ck{1}&0&0\\\\0&\\ci{0}&\\ci{1}\\\\0&\\ci{-1}&\\ci{0}\\end{bmatrix}',
          say: [[0, '换成 9 维空间里的幻方：洛书 = 5·全 1 + 零和部分。'], [0.28, '转 90°：全是 5 的那一块，转了也不变；零和部分的九个数换了位置。'], [0.66, '在坐标 $(c,a,b)$ 里：$c$ 一动不动，$(a,b)$ 在自己的平面里转了 90°——又是 $[\\,1\\,]\\oplus[\\,2\\times2\\,]$。']] },
      ],
      draw(p, A) {
        const c = Theme.c, kit = KT(), K = kit.KIT, T = A.T;
        const out3 = A.reached('loshu') ? 1 - A.e('loshu', 0, 0.12) : 1;
        const in2 = A.reached('loshu') ? A.e('loshu', 0.08, 0.2) : 0;
        /* ---------- 三维部分 ---------- */
        if (out3 > 0.01) p.group(out3, () => {
          const view = { yaw: -0.85 + 0.35 * Math.sin(T * 2 * Math.PI / 50), pitch: 0.58 + 0.06 * Math.sin(T * 2 * Math.PI / 37) };
          const cam = LA.camFit(p, view, { fit: 1.4, center: [0, 0, 0.25] });
          kit.axes3m(p, cam, 1.5, { alpha: 0.4 });
          const P = parts();
          const lineOn = A.reached('line') ? A.e('line', 0, 0.2) : 0;
          const planeOn = A.reached('plane') ? A.e('plane', 0, 0.2) : 0;
          const fadeB = A.reached('basis') ? 1 - A.e('basis', 0, 0.22) : 1;
          // 子空间
          if (planeOn > 0) kit.sheet(p, cam, K.v, K.w, 1.25, c.green, { fillAlpha: 0.12, grid: 2, alpha: planeOn });
          if (lineOn > 0) kit.line3d(p, cam, kit.unit(K.u), 2.6, { color: c.blue, width: 2.2, alpha: 0.85 * lineOn });
          // 粒子
          const gA = (A.reached('line') ? U.lerp(1, 0.14, A.e('line', 0, 0.15)) : 1) * fadeB;
          drawParticles(p, cam, P.gen, T, c.gold, gA, 2.8);
          drawParticles(p, cam, P.line, T, lineOn > 0.5 ? c.blue : c.gold, (lineOn > 0 ? 1 : 1) * (A.reached('plane') ? U.lerp(1, 0.45, planeOn) : 1) * fadeB, lineOn > 0.5 ? 3.8 : 2.8);
          drawParticles(p, cam, P.plane, T, planeOn > 0.5 ? c.green : c.gold, (A.reached('line') && !A.reached('plane') ? U.lerp(1, 0.14, A.e('line', 0, 0.15)) : 1) * fadeB, planeOn > 0.5 ? 3.8 : 2.8);
          // 换基：e₁ e₂ e₃ → u v w
          const bOn = A.reached('basis') ? A.e('basis', 0.18, 0.32) : 0, tb = A.reached('basis') ? A.e('basis', 0.34, 0.72, U.sine) : 0;
          if (bOn > 0) {
            const B = K.basisAt(tb);
            [0, 1, 2].forEach(i => {
              const b = [B[0][i], B[1][i], B[2][i]];
              LA.arrow3(p, cam, [0, 0, 0], b, { color: c.ink2, width: 2, alpha: bOn * (1 - tb), head: 10, glow: false });
              LA.arrow3(p, cam, [0, 0, 0], b, { color: i ? c.green : c.blue, width: 2.4, alpha: bOn * tb, head: 10 });
              const q = cam.P(b[0], b[1], b[2]);
              p.texPx('b' + i, tb > 0.98 ? ['\\ck{\\vec u}', '\\ci{\\vec v}', '\\ci{\\vec w}'][i] : '\\vec b_' + (i + 1), q[0] + 10, q[1] - 10, { size: 15, alpha: bOn, color: tb > 0.98 ? null : 'muted' });
            });
          }
          // 矩阵读数
          const M = tb > 0 ? K.inBasis(tb) : K.A;
          p.texPx('hudA', (tb > 0.98 ? '[A]_{(\\vec u,\\vec v,\\vec w)}=' : tb > 0 ? 'B^{-1}AB=' : 'A=') + (A.reached('basis') ? kit.blockTex(M, [0, 1, 1]) : plainM(M)), 14, 12, { ax: 0, ay: 0, size: 14, bg: true, alpha: out3 });
          if (lineOn > 0 && !A.reached('basis')) p.texPx('hudL', '\\ck{\\lambda=' + t2(K.lam) + '}', p.W - 14, 14, { ax: 1, ay: 0, size: 14, bg: true, alpha: lineOn });
          if (planeOn > 0 && !A.reached('basis')) p.texPx('hudP', '\\ci{\\text{转 }' + Math.round(K.th * 180 / Math.PI) + '^\\circ,\\ \\times' + t2(K.r) + '}', p.W - 14, 44, { ax: 1, ay: 0, size: 14, bg: true, alpha: planeOn });
          if (tb > 0.98) p.labelPx('[1×1] ⊕ [2×2]', p.W - 16, 22, { size: 13, color: c.ink, align: 'right', bg: true, alpha: A.e('basis', 0.74, 0.85) });
        });
        /* ---------- 幻方部分 ---------- */
        if (in2 > 0.01) p.group(in2, () => {
          const MG = kit.MG, LO = MG.M.LOSHU, J5 = LO.map(r => r.map(() => 5)), Z = LO.map(r => r.map(v => v - 5));
          const phi = Math.PI / 2 * A.e('loshu', 0.24, 0.6, U.sine);
          const Wd = p.W, H = p.H, cell = Math.min(Wd / 17, H / 10.5), cy = H * 0.3;
          const xs = [Wd * 0.18, Wd * 0.5, Wd * 0.82];
          kit.drawSquare(p, LO, xs[0], cy, cell, { rot: phi, color: c.gold });
          kit.drawSquare(p, J5, xs[1], cy, cell, { rot: phi, color: c.blue });
          kit.drawSquare(p, Z, xs[2], cy, cell, { rot: phi, color: c.green });
          p.labelPx('=', Wd * 0.34, cy, { size: 24, color: c.ink2, align: 'center' });
          p.labelPx('+', Wd * 0.66, cy, { size: 24, color: c.ink2, align: 'center' });
          const ly = cy + 1.5 * cell * 1.42 + 12;
          p.labelPx(phi > 0.01 ? '洛书（在转）' : '洛书', xs[0], ly, { size: 12, color: c.gold, align: 'center' });
          p.labelPx('5 · 全 1（转了也不变）', xs[1], ly, { size: 12, color: c.blue, align: 'center' });
          p.labelPx('零和部分（在转）', xs[2], ly, { size: 12, color: c.green, align: 'center' });
          // 零和平面上的 (a, b)
          const R0 = Math.min(H * 0.2, Wd * 0.16), pc = [Wd * 0.64, H * 0.74], sc = R0 / 3.6;
          const ab = [3 * Math.cos(-phi) - 1 * Math.sin(-phi), 3 * Math.sin(-phi) + 1 * Math.cos(-phi)];
          p.px(g => {
            g.globalAlpha = p.ga; g.strokeStyle = c.axis; g.lineWidth = 1;
            g.beginPath(); g.moveTo(pc[0] - R0, pc[1]); g.lineTo(pc[0] + R0, pc[1]); g.moveTo(pc[0], pc[1] - R0); g.lineTo(pc[0], pc[1] + R0); g.stroke();
            g.strokeStyle = c.green; g.globalAlpha = 0.35 * p.ga; g.setLineDash([3, 4]); g.beginPath(); g.arc(pc[0], pc[1], Math.sqrt(10) * sc, 0, 2 * Math.PI); g.stroke(); g.setLineDash([]);
            const a0 = Math.atan2(1, 3);
            g.globalAlpha = 0.9 * p.ga; g.strokeStyle = c.green; g.lineWidth = 2; g.beginPath(); g.arc(pc[0], pc[1], Math.sqrt(10) * sc, -a0, -a0 + phi, false); g.stroke();
          });
          p.labelPx('a', pc[0] + R0 + 8, pc[1], { size: 13, math: true, color: c.green });
          p.labelPx('b', pc[0] + 6, pc[1] - R0 - 4, { size: 13, math: true, color: c.green });
          p.dot(p.ix(pc[0] + 3 * sc), p.iy(pc[1] - 1 * sc), { color: c.gold, r: 3.5, alpha: 0.45, glow: false });
          p.dot(p.ix(pc[0] + ab[0] * sc), p.iy(pc[1] - ab[1] * sc), { color: c.gold, r: 6 });
          p.texPx('ab', '(\\ci{a},\\ci{b})=(' + kit.tnum(ab[0], 1) + ',\\,' + kit.tnum(ab[1], 1) + ')', pc[0] + ab[0] * sc + 12, pc[1] - ab[1] * sc - 12, { ax: 0, size: 13, bg: true });
          p.texPx('cfix', '\\ck{c=5}', Wd * 0.3, pc[1] - 14, { size: 16, bg: true });
          p.labelPx('一动不动', Wd * 0.3, pc[1] + 14, { size: 11.5, color: c.blue, align: 'center' });
          p.labelPx('零和平面', pc[0] + R0, pc[1] - R0 + 4, { size: 11, color: c.green, align: 'right' });
          const mOn = A.e('loshu', 0.62, 0.75);
          p.texPx('hudR', '[R_{90^\\circ}]_{(c,a,b)}=' + kit.blockTex(MG.R90, [0, 1, 1], { d: 0 }), 14, H - 14, { ax: 0, ay: 1, size: 14, bg: true, alpha: mOn });
        });
      },
    },
  });
})();
