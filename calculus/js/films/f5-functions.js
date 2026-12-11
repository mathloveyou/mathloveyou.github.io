/* =========================================================
   长镜头 · 第五章 —— 转动的点：正弦的导数为什么是余弦
   圆周运动 → 高度画出 sin → 速度始终⊥半径且长度为 1 → 速度 = 位置转 90°
   → 它的高度画出 cos（= sin 的切线斜率）→ 再转 90°：加速度与 −sin
   ========================================================= */
(function () {
  'use strict';
  const CX = -2.75;                      // 圆心
  const GX = -1.2;                       // 图像的 θ=0 处（横向比例 1:1，斜率看起来就是真的）
  const TAU = Math.PI * 2;
  const gx = th => GX + th;
  /** θ 的时间线：每一步转整圈，切换时不跳 */
  function thTimeline(A) {
    if (!A.reached('sine')) return 0;
    if (!A.reached('velocity')) return TAU * A.e('sine', 0.05, 0.95, U.sine);
    if (!A.reached('vertical')) return TAU + TAU * A.e('velocity', 0.04, 0.98, U.sine);
    if (!A.reached('trace')) return 2 * TAU + TAU * A.e('vertical', 0.04, 0.98, U.sine);
    if (!A.reached('cos')) return 3 * TAU + TAU * A.e('trace', 0.04, 0.96, U.sine);
    return 4 * TAU + TAU * A.e('cos', 0.06, 0.94, U.sine);
  }
  const thNow = A => A.param('th', thTimeline(A));
  const hOn = A => (A.reached('velocity') && !A.reached('trace'));
  const wrap = th => { const r = th % TAU; return r < 0 ? r + TAU : r; };

  /** 直角记号（像素），u1、u2 为两条边的单位方向（世界坐标） */
  function rightAngle(p, x, y, u1, u2, alpha) {
    const s = 11;
    const px = p.X(x), py = p.Y(y);
    const a = [u1[0] * s, -u1[1] * s], b = [u2[0] * s, -u2[1] * s];
    p.px(c => {
      c.globalAlpha = alpha * p.ga; c.strokeStyle = Theme.c.ink2; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(px + a[0], py + a[1]); c.lineTo(px + a[0] + b[0], py + a[1] + b[1]); c.lineTo(px + b[0], py + b[1]); c.stroke();
    });
  }

  Book.film('functions', {
    after: 'sine', id: 'film', title: '长镜头：转动的点',
    intro: [
      '为什么 $\\sin$ 的导数恰好是 $\\cos$？这段**长镜头**不用一个极限式子，只让一个点在圆上转动，答案自己就会浮现出来。',
      '暂停时可以用手拖着圆上的点转（中间几步）。',
    ],
    outro: ['三根"针"——位置、速度、加速度——始终互成直角、一起转动：这就是"变化之中的不变"。每求一次导，就再转 $90^\\circ$。'],
    film: {
      title: '转动的点',
      aspect: 0.56,
      legend: [['blue', '$\\sin\\theta$'], ['green', '$\\cos\\theta$'], ['violet', '$-\\sin\\theta$'], ['gold', '$\\theta$']],
      plot: { equal: true },
      steps: [
        { id: 'circle', dur: 6, title: '单位圆', tex: '(\\cos\\cx{\\theta},\\;\\cf{\\sin\\cx{\\theta}})',
          say: '一个点在半径为 $1$ 的圆上。转过角度 $\\theta$ 时，它的高度是 $\\sin\\theta$。' },
        { id: 'sine', dur: 13, title: '高度画出正弦', tex: '\\cf{y=\\sin\\theta}',
          say: ['让它匀速转动。', '把高度随 $\\theta$ 记录到右边——画出来的，正是正弦曲线。'] },
        { id: 'velocity', dur: 12, title: '速度：永远垂直于半径', tex: '|\\vec v|=1,\\qquad \\vec v\\perp \\text{半径}',
          say: ['看看点的速度：它总是沿着圆的切线方向。', '转到哪里，速度都和半径垂直，长度都是 $1$——变化之中，有不变的东西。'] },
        { id: 'vertical', dur: 12, title: '高度变化的快慢', tex: '\\text{高度的变化率}=\\cd{\\vec v\\text{ 的竖直分量}}',
          say: ['高度变化得有多快？只看速度的**竖直分量**就够了。', '在最高点和最低点它是 $0$，经过中间时最大。'] },
        { id: 'trace', dur: 16, title: '速度 = 位置转 90°', tex: '(\\cf{\\sin\\theta})\'=\\cd{\\cos\\theta}',
          say: ['把速度平移到圆心：它恰好是位置向量**转了 90°**，终点也在圆上。', '于是它的高度就是 $\\cos\\theta$；把它记录下来——这正是正弦曲线每一点的切线斜率。', '所以 $(\\sin\\theta)\'=\\cos\\theta$。'] },
        { id: 'cos', dur: 12, title: '再转 90°', tex: '(\\cd{\\cos\\theta})\'=\\cv{-\\sin\\theta}',
          say: ['再求一次导，就再转 $90^\\circ$：加速度指向圆心，它的高度是 $-\\sin\\theta$。', '所以 $(\\cos\\theta)\'=-\\sin\\theta$。位置、速度、加速度，三根针一起转动。'] },
      ],
      camera(p) { p.camera(-4.0, 5.45, -0.01, 0.01); },
      draw(p, A) {
        const C = Theme.c;
        const th = thNow(A), w = wrap(th);
        const ct = Math.cos(th), st = Math.sin(th);
        const P = [CX + ct, st];
        const baseA = A.vis('circle', 'cos', 0.8);

        /* 坐标轴 */
        Film.axisH(p, 0, CX - 1.35, CX + 1.35, { alpha: baseA * 0.8, key: 'ac' });
        Film.axisV(p, CX, -1.3, 1.35, { alpha: baseA * 0.8, key: 'acv' });
        Film.axisH(p, 0, GX - 0.05, gx(TAU) + 0.32, { alpha: baseA, label: '\\cx{\\theta}', key: 'ag' });
        Film.axisV(p, GX, -1.3, 1.4, { alpha: baseA, key: 'agv' });
        Film.ticksX(p, 0, [gx(Math.PI / 2), gx(Math.PI), gx(1.5 * Math.PI), gx(TAU)], { alpha: baseA * A.e('sine', 0, 0.3), fmt: x => ['π/2', 'π', '3π/2', '2π'][Math.round((x - GX) / (Math.PI / 2)) - 1] });
        p.label('1', GX, 1, { dx: -8, align: 'right', num: true, size: 12, color: C.muted, alpha: baseA });
        p.label('−1', GX, -1, { dx: -8, align: 'right', num: true, size: 12, color: C.muted, alpha: baseA });
        p.seg(GX - 0.06, 1, GX + 0.06, 1, { color: C.axis, width: 1, alpha: baseA, glow: false });
        p.seg(GX - 0.06, -1, GX + 0.06, -1, { color: C.axis, width: 1, alpha: baseA, glow: false });

        /* 圆 */
        const circTo = A.e('circle', 0.05, 0.6, U.sine);
        if (circTo > 0) p.arc(CX, 0, 1, 0, TAU * circTo, { color: C.ink2, width: 1.4, alpha: 0.75 });

        /* 角 θ */
        const angA = A.vis('circle', 'vertical', 0.6, 0.8);
        if (w > 0.02) p.arc(CX, 0, 0.28, 0, w, { color: C.gold, width: 1.6, alpha: angA });
        p.tex('th', '\\cx{\\theta}', CX + 0.42 * Math.cos(w / 2), 0.42 * Math.sin(w / 2), { size: 14, alpha: angA * U.smooth(w / 0.4) });

        /* 正弦曲线（随转动一笔画出） */
        const sinTo = A.reached('velocity') ? TAU : TAU * A.e('sine', 0.05, 0.95, U.sine);
        if (sinTo > 0.01) p.fn(x => Math.sin(x - GX), { from: GX, to: gx(sinTo), color: C.blue, width: 2.6 });
        p.tex('ls', '\\cf{\\sin\\theta}', gx(0.6 * Math.PI), Math.sin(0.6 * Math.PI), { dy: -14, ay: 1, size: 15, alpha: baseA * U.smooth((sinTo - 2.3) / 0.5) });

        /* 余弦与 −sin 的轨迹 */
        const cosTo = A.reached('cos') ? TAU : (A.reached('trace') ? TAU * A.e('trace', 0.04, 0.96, U.sine) : 0);
        if (cosTo > 0.01) p.fn(x => Math.cos(x - GX), { from: GX, to: gx(cosTo), color: C.green, width: 2.6 });
        p.tex('lc', '\\cd{\\cos\\theta}', gx(1.75 * Math.PI), Math.cos(1.75 * Math.PI), { dx: 0, dy: -14, ay: 1, size: 15, alpha: U.smooth((cosTo - 5.6) / 0.4) });
        const msTo = A.reached('cos') ? TAU * A.e('cos', 0.06, 0.94, U.sine) : 0;
        if (msTo > 0.01) p.fn(x => -Math.sin(x - GX), { from: GX, to: gx(msTo), color: C.violet, width: 2.4 });
        p.tex('lm', '\\cv{-\\sin\\theta}', gx(1.45 * Math.PI), -Math.sin(1.45 * Math.PI), { dy: -14, ay: 1, size: 15, alpha: U.smooth((msTo - 4.7) / 0.4) });

        /* 位置：半径、高度、投影 */
        const pA = A.vis('circle', 'cos', 0.6);
        p.seg(CX, 0, P[0], P[1], { color: C.blue, width: 2, alpha: pA * 0.9 });
        p.seg(P[0], 0, P[0], P[1], { color: C.blue, width: 1.4, dash: [3, 4], alpha: pA * 0.7 });
        const projA = A.reached('sine') ? A.e('sine', 0, 0.12) : 0;
        p.seg(P[0], P[1], gx(w), st, { color: C.blue, width: 1, dash: [2, 5], alpha: projA * 0.6 });
        p.dot(gx(w), st, { color: C.blue, r: 4.5, alpha: projA });

        /* 速度：切线方向、长度 1、与半径垂直 */
        const vA = A.reached('velocity') ? A.vis('velocity', 'cos', 0.8) : 0;
        const V = [-st, ct];
        if (vA > 0) {
          p.vec(P[0], P[1], V[0], V[1], { color: C.green, width: 2.4, head: 10, alpha: vA });
          rightAngle(p, P[0], P[1], [-ct, -st], V, vA * (1 - (A.reached('trace') ? A.e('trace', 0, 0.2) : 0)));
          p.tex('lv', '\\cd{\\vec v}', P[0] + V[0], P[1] + V[1], { dx: 10 * Math.sign(V[0] || 1), ax: V[0] >= 0 ? 0 : 1, size: 15, alpha: vA });
        }
        /* 竖直分量 */
        const vcA = A.reached('vertical') ? A.vis('vertical', 'trace', 0.8, 0.8) : 0;
        if (vcA > 0) {
          p.seg(P[0], P[1], P[0], P[1] + ct, { color: C.green, width: 3.2, alpha: vcA });
          p.seg(P[0] + V[0], P[1], P[0] + V[0], P[1] + V[1], { color: C.green, width: 1, dash: [3, 4], alpha: vcA * 0.6 });
          p.seg(P[0], P[1], P[0] + V[0], P[1], { color: C.green, width: 1, dash: [3, 4], alpha: vcA * 0.6 });
          p.tex('lvc', '\\cd{\\cos\\theta}', P[0], P[1] + ct / 2, { dx: -10, ax: 1, size: 14, alpha: vcA * U.smooth((Math.abs(ct) - 0.25) / 0.2) });
        }
        /* 速度平移到圆心：位置转 90° */
        const v2A = A.reached('trace') ? A.vis('trace', 'cos', 0.8) : 0;
        if (v2A > 0) {
          const T = [CX + V[0], V[1]];
          p.vec(CX, 0, V[0], V[1], { color: C.green, width: 2, head: 9, alpha: v2A * 0.9 });
          p.dot(T[0], T[1], { color: C.green, r: 4.5, alpha: v2A });
          const g90 = A.e('trace', 0.08, 0.3);
          if (g90 > 0) {
            p.arc(CX, 0, 0.22, th, th + Math.PI / 2, { color: C.green, width: 1.2, alpha: g90 * v2A * 0.8 });
          }
          p.seg(T[0], T[1], gx(w), ct, { color: C.green, width: 1, dash: [2, 5], alpha: v2A * 0.6 });
          p.dot(gx(w), ct, { color: C.green, r: 4.5, alpha: v2A });
          // 正弦曲线在此处的切线与斜率三角形：斜率 = 绿点的高度
          const tg = A.vis('trace', 'trace', 0.8, 0.8);
          p.line(gx(w), st, ct, { color: C.accent, width: 2, px: 90, alpha: tg });
          p.group(tg * 0.9, () => {
            const x0 = gx(w), x1 = x0 + (w < TAU - 1.05 ? 1 : -1);
            p.seg(x0, st, x1, st, { color: C.gold, width: 1.6 });
            p.seg(x1, st, x1, st + (x1 - x0) * ct, { color: C.green, width: 2 });
          });
        }
        /* 加速度：再转 90° */
        const aA = A.reached('cos') ? A.e('cos', 0, 0.12) : 0;
        if (aA > 0) {
          const Ac = [-ct, -st];
          p.vec(P[0], P[1], Ac[0] * 0.92, Ac[1] * 0.92, { color: C.violet, width: 2.2, head: 9, alpha: aA });
          const T2 = [CX + Ac[0], Ac[1]];
          p.dot(T2[0], T2[1], { color: C.violet, r: 4.5, alpha: aA });
          p.seg(T2[0], T2[1], gx(w), -st, { color: C.violet, width: 1, dash: [2, 5], alpha: aA * 0.6 });
          p.dot(gx(w), -st, { color: C.violet, r: 4.5, alpha: aA });
          p.line(gx(w), ct, -st, { color: C.accent, width: 1.8, px: 80, alpha: aA * 0.9 });
        }

        if (!hOn(A) || !A.reached('velocity')) p.dot(P[0], P[1], { color: C.blue, r: 6, alpha: pA });
        Film.hud(p, [['θ', U.fmt(w, 2, { fixed: true }), 'gold'], ['sin θ', U.fmt(st, 3, { fixed: true }), 'blue'], ['cos θ', U.fmt(ct, 3, { fixed: true }), 'green']],
          { alpha: A.vis('sine', 'cos', 0.8), row: true, gap: 96, right: true });
      },
      handles: [
        { param: 'th', color: 'blue', hidden: A => !hOn(A),
          get: A => { const th = thNow(A); return [CX + Math.cos(th), Math.sin(th)]; },
          set: (x, y, A) => { const cur = thNow(A); let a = Math.atan2(y, x - CX); while (a - cur > Math.PI) a -= TAU; while (cur - a > Math.PI) a += TAU; return a; } },
      ],
    },
  });
})();
