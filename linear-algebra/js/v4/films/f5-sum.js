/* =========================================================
   长镜头 · 附卷第五章 —— 拆成两块（插在 direct 之后，约 70 秒）
   ① 两条不垂直的直线 U、V；x 转一圈，过尖端作平行线，两个分量沿各自的直线滑动
   ② V 慢慢转向 U：分量越来越长、方向相反；重合时拆不开；再转到垂直——正交投影
   ③ V 回来。换一种拆法试试：u 沿 U 挪一点，剩下的就不在 V 上了——交只有原点，拆法唯一
   ④ 换成幻方：洛书 = t·J + 剩下的部分；t 变，两块都变，和始终是洛书；只有 t = 5 时剩下的是零和幻方
   ⑤ 幻方在 (c, a, b) 空间里漂移：常数部分在一条线上走，零和部分在一个平面上走，八条线的和始终相等；回到 (5, 3, 1)
   色彩：金 x 与幻方 · 蓝 U、常数部分 · 绿 V、零和部分 · 朱 拆不开 / 对不上的地方
   画面小件（gridPx 等）取自 Book.byId('sum').kit。
   ========================================================= */
(function () {
  'use strict';
  const PI = Math.PI, rad = d => d * PI / 180;
  const AU = rad(14), AV0 = rad(66);
  const dir2 = a => [Math.cos(a), Math.sin(a)];
  const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
  const MG = LA.MAGIC, J3 = MG.LUCAS(1, 0, 0), LO = MG.LOSHU;
  const kit = () => Book.byId('sum').kit;
  const sine = U.sine;
  const f2 = v => U.fmt(v, 2, { fixed: true });

  /** 第一步：x 绕原点转一圈，长度略有起伏 */
  const xPath = s => { const th = rad(50) + 2 * PI * s, r = 2.0 + 0.45 * Math.sin(4 * PI * s); return [r * Math.cos(th), r * Math.sin(th)]; };
  const X0 = xPath(0);
  /** V 的方向角 */
  function aV(A) {
    if (A.on('swing')) {
      const k = A.p('swing');
      if (k < 0.08) return AV0;
      if (k < 0.42) return U.lerp(AV0, AU + rad(3), sine((k - 0.08) / 0.34));
      if (k < 0.48) return U.lerp(AU + rad(3), AU, sine((k - 0.42) / 0.06));
      if (k < 0.58) return AU;
      if (k < 0.84) return U.lerp(AU, AU + PI / 2, sine((k - 0.58) / 0.26));
      return AU + PI / 2;
    }
    if (A.on('unique')) return U.lerp(AU + PI / 2, AV0, A.e('unique', 0, 0.14, sine));
    return AV0;
  }
  function xAt(A) {
    const d = A.on('split') ? xPath(A.p('split')) : X0;
    return A.reached('loshu') ? X0 : A.param('x', d);
  }
  function parts(x, av) {
    const eU = dir2(AU), eV = dir2(av), d = cross2(eU, eV);
    if (Math.abs(d) < 1e-6) return null;
    const a = cross2(x, eV) / d, b = cross2(eU, x) / d;
    return { a, b, u: [eU[0] * a, eU[1] * a], v: [eV[0] * b, eV[1] * b], eU, eV };
  }
  /** 第四步的 t：0 → 8 → 5 */
  function tAt(A) {
    const k = A.p('loshu');
    if (k < 0.22) return 0;
    if (k < 0.52) return U.lerp(0, 8, sine((k - 0.22) / 0.3));
    if (k < 0.76) return U.lerp(8, 5, sine((k - 0.52) / 0.24));
    return 5;
  }
  /** 第五步：(c, a, b) 沿闭合曲线走，起点与终点都是洛书 */
  function cabAt(A) {
    const s = U.smooth(A.p('drift', 0.04, 0.86)), w = 2 * PI * s;
    const cab = [5 + 2.4 * Math.sin(w), 3 * Math.cos(w) - 2.2 * Math.sin(w), 1 + 2.4 * Math.sin(2 * w)];
    const ab = A.param('ab', null);
    return ab ? [cab[0], ab[0], ab[1]] : cab;
  }

  let lastLay = null, lastP = null;

  Book.film('sum', {
    after: 'direct', id: 'film', title: '长镜头：拆成两块',
    intro: [
      '这一幕是一段**长镜头**：先在平面里把一个向量沿两条不垂直的直线拆开，再转动其中一条，看拆法什么时候失效、为什么唯一；最后换成幻方，把洛书拆成常数部分与零和部分。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或点下面的任意一步跳过去；前三步暂停时可以拖动金色的 $\\vec x$，最后一步可以拖动绿色小平面上的点。',
    ],
    outro: [
      '颜色从头到尾不变：{x|金}是被拆的向量（数阵），{k|蓝}是第一块（$U$、常数部分），{i|绿}是第二块（$V$、零和部分），{t|朱}是"拆不开""对不上"的地方。',
    ],
    film: {
      title: '拆成两块',
      aspect: 0.7,
      legend: [['gold', '$\\vec x$ · 幻方'], ['blue', '$U$ · 常数部分'], ['green', '$V$ · 零和部分']],
      plot: { xmin: -4, xmax: 4, ymin: -3, ymax: 3 },
      steps: [
        { id: 'split', dur: 13, title: '沿两条直线拆开', tex: '\\cx{\\vec x}=\\ck{\\vec u}+\\ci{\\vec v}',
          say: [[0, '两条过原点的直线 {k|$U$}、{i|$V$}，并不垂直。'], [0.14, '过 {x|$\\vec x$} 的尖端作两条平行线，就把它拆成 {k|$\\vec u$} 与 {i|$\\vec v$}。'], [0.5, '$\\vec x$ 转一圈，两个分量沿各自的直线来回滑动；平行四边形始终闭合。']] },
        { id: 'swing', dur: 15, title: '转动 $V$', tex: '\\ck U\\cap\\ci V=\\{\\vec 0\\}\\ \\Longrightarrow\\ \\text{拆得开}',
          say: [[0, '现在让 {i|$V$} 慢慢转向 {k|$U$}。'], [0.18, '同一个 $\\vec x$，两个分量越来越长，方向相反。'], [0.44, '重合了：$U+V$ 只剩一条线，$\\vec x$ 拆不开。'], [0.6, '再转到垂直：这时的拆法，就是卷三的正交投影。']] },
        { id: 'unique', dur: 12, title: '为什么唯一', tex: '\\ck{\\vec u-\\vec u\'}=\\ci{\\vec v\'-\\vec v}\\in\\ck U\\cap\\ci V=\\{\\vec 0\\}',
          say: [[0, '$V$ 回到原来的方向。试着换一种拆法：把 $\\vec u$ 沿 $U$ 挪一点。'], [0.3, '剩下的那段就不在 $V$ 的方向上了——平行四边形合不上（朱色是差的那一截）。'], [0.64, '差出来的向量既在 $U$ 里、又在 $V$ 里，只能是 $\\vec 0$：拆法只有一种。']] },
        { id: 'loshu', dur: 16, title: '拆洛书', tex: '\\cx{\\text{洛书}}=\\ck{tJ}+\\ci{(\\text{洛书}-tJ)}',
          say: [[0, '换成幻方。洛书 = {k|$t$ 倍的全 1} + {i|剩下的部分}。'], [0.22, '$t$ 变，两块都变，和始终是洛书；剩下那块也始终是幻方，每条线的和是 $15-3t$。'], [0.76, '只有 $t=5$ 时，剩下的那块每条线的和都是 0——零和幻方。这样的拆法只有一种。']] },
        { id: 'drift', dur: 14, title: '两块各自变化', tex: '\\cx{M}=\\ck{cJ}+\\ci{aM_a+bM_b},\\qquad 3=\\ck1+\\ci2',
          say: [[0, '现在让幻方本身在幻方空间里漂移。'], [0.16, '{k|常数部分}只有一个数 $c$，在一条线上走；{i|零和部分}有两个数 $(a,b)$，在一个平面上走。'], [0.5, '九个数一直在变，八条线的和始终相等——都等于 $3c$。'], [0.88, '回到 $(5,3,1)$：洛书。']] },
      ],
      camera(p, A) {
        const h = 2.55, w = h * p.W / Math.max(1, p.H);
        p.camera(0.35 - w, 0.35 + w, 0.1 - h, 0.1 + h);
      },
      draw(p, A) {
        const c = Theme.c, K = kit();
        lastP = p;
        /* ---------- 平面里的拆分（前三步） ---------- */
        const gA = A.reached('loshu') ? 1 - A.e('loshu', 0, 0.12) : A.e('split', 0, 0.06);
        if (gA > 0.01) p.group(gA, () => {
          const av = aV(A), x = xAt(A), P = parts(x, av), eU = dir2(AU), eV = dir2(av), R = 14;
          p.seg(-5, 0, 5, 0, { color: c.axis, width: 1, alpha: 0.35, glow: false });
          p.seg(0, -4, 0, 4, { color: c.axis, width: 1, alpha: 0.35, glow: false });
          p.seg(-R * eU[0], -R * eU[1], R * eU[0], R * eU[1], { color: c.blue, width: 1.8, alpha: 0.8 });
          p.seg(-R * eV[0], -R * eV[1], R * eV[0], R * eV[1], { color: c.green, width: 1.8, alpha: 0.8 });
          p.tex('U', '\\ck{U}', 3.5 * eU[0], 3.5 * eU[1], { dy: 14, size: 17 });
          p.tex('V', '\\ci{V}', 2.5 * eV[0], 2.5 * eV[1], { dx: 14, ax: 0, size: 17 });
          const delta = A.on('unique') ? 0.95 * Math.sin(2 * PI * 1.5 * A.p('unique', 0.18, 0.62)) * (A.p('unique') < 0.62 ? 1 : 0) : 0;
          if (P) {
            p.poly([[0, 0], P.u, x, P.v], { fill: Theme.a('gold', 0.07), stroke: false });
            p.seg(x[0], x[1], P.u[0], P.u[1], { color: c.green, width: 1.1, dash: [5, 4], alpha: 0.8 });
            p.seg(x[0], x[1], P.v[0], P.v[1], { color: c.blue, width: 1.1, dash: [5, 4], alpha: 0.8 });
            if (Math.abs(delta) > 0.01) {
              // 换一种拆法：u' = u + δ e_U；过 u' 沿 V 的方向走，到不了 x
              const u2 = [P.u[0] + delta * eU[0], P.u[1] + delta * eU[1]];
              const r = [x[0] - u2[0], x[1] - u2[1]], along = r[0] * eV[0] + r[1] * eV[1], foot = [u2[0] + along * eV[0], u2[1] + along * eV[1]];
              LA.arrow(p, u2, { color: c.blue, width: 2.4, alpha: 0.6 });
              p.seg(u2[0] - 6 * eV[0], u2[1] - 6 * eV[1], u2[0] + 6 * eV[0], u2[1] + 6 * eV[1], { color: c.green, width: 1, dash: [3, 4], alpha: 0.7, glow: false });
              p.seg(foot[0], foot[1], x[0], x[1], { color: c.accent, width: 3 });
              p.tex('u2', '\\ck{\\vec u\'}', u2[0], u2[1], { dx: 4, dy: 16, ax: 0, size: 15, bg: true });
            }
            LA.arrow(p, P.u, { color: c.blue, width: 3.2 });
            LA.arrow(p, P.v, { color: c.green, width: 3.2 });
            if (Math.abs(P.a) < 30) p.tex('u', '\\ck{\\vec u}', P.u[0], P.u[1], { dx: -6, dy: 16, ax: 1, size: 16, bg: true });
            if (Math.abs(P.b) < 30) p.tex('v', '\\ci{\\vec v}', P.v[0], P.v[1], { dx: -10, dy: -4, ax: 1, size: 16, bg: true });
          }
          LA.arrow(p, x, { color: c.gold, width: 3.4 });
          p.tex('x', '\\cx{\\vec x}', x[0], x[1], { dx: 12, dy: -12, ax: 0, size: 17, bg: true });
          // 读数
          const ang = Math.abs((av - AU) * 180 / PI);
          const rows = [['u 的系数', P ? f2(P.a) : '—', 'blue'], ['v 的系数', P ? f2(P.b) : '—', 'green']];
          if (A.on('swing') || A.on('unique')) rows.push(['夹角', U.fmt(ang, 0) + '°', null]);
          if (Math.abs(delta) > 0.01) rows.push(['挪动 δ', f2(delta), 'accent']);
          Film.hud(p, rows, { x: 18, y: 16 });
          if (!P) p.labelPx('V 与 U 重合：拆不开', p.W - 18, 22, { align: 'right', size: 14, color: c.accent, bg: true });
          else if (A.on('swing') && Math.abs(ang - 90) < 0.5) p.labelPx('垂直：正交投影', p.W - 18, 22, { align: 'right', size: 14, color: c.ink2, bg: true });
          else if (A.on('unique') && A.p('unique') > 0.64) p.labelPx('拆法只有一种', p.W - 18, 22, { align: 'right', size: 14, color: c.gold, bg: true });
        });

        /* ---------- 幻方（后两步） ---------- */
        const mA = A.reached('loshu') ? A.e('loshu', 0.06, 0.18) : 0;
        if (mA > 0.01 && K) p.group(mA, () => {
          const drift = A.reached('drift');
          const cab = drift ? cabAt(A) : null;
          const M = drift ? MG.LUCAS(cab[0], cab[1], cab[2]) : LO;
          const t = drift ? cab[0] : tAt(A);
          const Jp = LA.scale(J3, t), Rm = LA.sub(M, Jp), rs = K.lineSum(Rm);
          const lay = K.rowLay(p.W, 3, 3, { max: Math.min(60, p.H / 7.2), gap: 1.1, h: drift ? p.H - 34 - 52 - 82 : p.H - 70 }), cell = lay.cell;
          const gy = drift ? Math.max(34, p.H * 0.1) : (p.H - 3 * cell) / 2 - 8;
          const zeroGlow = !drift && Math.abs(rs) < 1e-9 ? 1 : 0;
          const atLo = drift && A.p('drift') > 0.86;
          K.gridPx(p, M, lay.xs[0], gy, cell, { color: 'gold', note: (drift ? '' : '洛书 · ') + '每条线 ' + K.nm(K.lineSum(M), 2), noteColor: 'gold', glow: atLo ? 1 : 0, size: 0.42 });
          K.gridPx(p, Jp, lay.xs[1], gy, cell, { color: 'blue', note: (drift ? 'c = ' : 't = ') + K.nm(t, 2), noteColor: 'blue', size: 0.42 });
          K.gridPx(p, Rm, lay.xs[2], gy, cell, { color: 'green', note: '每条线 ' + K.nm(rs, 2), noteColor: 'green', glow: zeroGlow || (drift ? 0.5 : 0), size: 0.42 });
          K.opPx(p, '=', lay.ops[0], gy + 1.5 * cell, { size: 24 });
          K.opPx(p, '+', lay.ops[1], gy + 1.5 * cell, { size: 24 });
          if (!drift) {
            Film.hud(p, [['t', U.fmt(t, 2, { fixed: true }), 'blue'], ['剩下那块的线和 15 − 3t', U.fmt(rs, 2, { fixed: true }), 'green']], { x: 18, y: 16 });
            if (zeroGlow && A.p('loshu') > 0.78) p.labelPx('t = 5：零和幻方', p.W / 2, gy + 3 * cell + 40, { align: 'center', size: 15, color: c.green, bg: true });
            lastLay = null;
          } else {
            // 常数部分的数轴与零和部分的平面
            const ly = gy + 3 * cell + 52, lh = Math.max(70, p.H - ly - 12);
            const ps = Math.min(lh, 3 * cell + 30), pcx = lay.xs[2] + 1.5 * cell, pcy = ly + ps / 2, sc = ps / 11;
            const X0p = lay.xs[0], X1p = lay.xs[1] + 3 * cell, Ly = pcy, CR = [-1, 11];
            const cx = v => X0p + (v - CR[0]) / (CR[1] - CR[0]) * (X1p - X0p);
            lastLay = { pcx, pcy, sc };
            p.px(g => {
              g.globalAlpha = p.ga;
              g.strokeStyle = c.blue; g.lineWidth = 2; g.beginPath(); g.moveTo(X0p, Ly); g.lineTo(X1p, Ly); g.stroke();
              g.strokeStyle = Theme.a('blue', 0.6); g.lineWidth = 1;
              for (let k = CR[0]; k <= CR[1]; k++) { const xx = cx(k); g.beginPath(); g.moveTo(xx, Ly - 3); g.lineTo(xx, Ly + 3); g.stroke(); }
              g.fillStyle = Theme.a('green', 0.07); g.fillRect(pcx - ps / 2, pcy - ps / 2, ps, ps);
              g.strokeStyle = Theme.a('green', 0.7); g.lineWidth = 1.2; g.strokeRect(pcx - ps / 2 + 0.5, pcy - ps / 2 + 0.5, ps - 1, ps - 1);
              g.strokeStyle = Theme.a('ink2', 0.3); g.lineWidth = 1;
              g.beginPath(); g.moveTo(pcx - ps / 2, pcy); g.lineTo(pcx + ps / 2, pcy); g.moveTo(pcx, pcy - ps / 2); g.lineTo(pcx, pcy + ps / 2); g.stroke();
              // 零和部分走过的路
              g.strokeStyle = Theme.a('green', 0.5); g.lineWidth = 1.2; g.beginPath();
              const now = A.p('drift', 0.04, 0.86);
              for (let q = 0; q <= 80; q++) {
                const s = U.smooth(now * q / 80), w = 2 * PI * s, a = 3 * Math.cos(w) - 2.2 * Math.sin(w), b = 1 + 2.4 * Math.sin(2 * w);
                const X = pcx + a * sc, Y = pcy - b * sc; if (q) g.lineTo(X, Y); else g.moveTo(X, Y);
              }
              g.stroke();
            });
            p.dot(p.ix(cx(cab[0])), p.iy(Ly), { color: c.blue, r: 6 });
            p.dot(p.ix(pcx + cab[1] * sc), p.iy(pcy - cab[2] * sc), { color: c.green, r: 6 });
            p.labelPx('常数部分 c（1 维）', (X0p + X1p) / 2, Ly - 20, { align: 'center', size: 12, color: c.blue });
            p.labelPx('零和部分 (a, b)（2 维）', pcx, pcy - ps / 2 - 10, { align: 'center', size: 12, color: c.green });
            Film.hud(p, [['(c, a, b)', '(' + cab.map(v => U.fmt(v, 2, { fixed: true })).join(', ') + ')', 'gold']], { x: Math.max(14, X0p), y: Ly + 24, size: 13 });
            if (atLo) p.labelPx('洛书 (5, 3, 1)', lay.xs[0] + 1.5 * cell, gy - 14, { align: 'center', size: 13.5, color: c.gold, bg: true });
          }
        });
      },
      handles: [
        { param: 'x', color: 'gold', hidden: A => A.reached('loshu'),
          get: A => xAt(A),
          set: (x, y) => [U.clamp(x, -3.6, 3.8), U.clamp(y, -2.6, 2.7)] },
        { param: 'ab', color: 'green', hidden: A => !A.on('drift') || !lastLay,
          get: A => {
            if (!lastLay || !lastP) return [0, 0];
            const cab = cabAt(A);
            return [lastP.ix(lastLay.pcx + cab[1] * lastLay.sc), lastP.iy(lastLay.pcy - cab[2] * lastLay.sc)];
          },
          set: (x, y) => {
            if (!lastLay || !lastP) return null;
            const a = (lastP.X(x) - lastLay.pcx) / lastLay.sc, b = (lastLay.pcy - lastP.Y(y)) / lastLay.sc;
            return [U.clamp(a, -5, 5), U.clamp(b, -5, 5)];
          } },
      ],
    },
  });
})();
