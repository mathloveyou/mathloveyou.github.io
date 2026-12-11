/* =========================================================
   长镜头 · 第二章 —— 频闪照片：从平均速度到瞬时速度
   小车行驶、位置展开成曲线 → 两张照片 → 快门越来越快 → 切线 → 速度曲线
   ========================================================= */
(function () {
  'use strict';
  const s = t => 1.6 * t + 0.9 * Math.sin(1.6 * t);
  const v = t => 1.6 + 1.44 * Math.cos(1.6 * t);
  const YS0 = 2.2, KS = 0.46, KV = 0.5, RX = -0.9;
  const yS = q => YS0 + KS * q;          // 位置 → 画面高度
  const yV = q => KV * q;                // 速度 → 下方面板的高度
  const T0 = 1.0, DT0 = 1.5, VMAX = 3.2;
  const VA = { xmin: -1.55, xmax: 4.55, ymin: 1.7, ymax: 6.3 };
  const VB = { xmin: -1.55, xmax: 4.55, ymin: -0.55, ymax: 6.3 };

  const dtNow = A => A.param('dt', A.reached('shrink') ? U.loglerp(DT0, 0.003, A.e('shrink', 0.05, 0.85, U.sine)) : DT0);
  const sweepB = A => A.p('sweep', 0.18, 0.96);
  function tTimeline(A) {
    if (!A.reached('sweep')) return T0;
    const b = sweepB(A);
    return b > 0 ? U.lerp(0.15, 3.9, U.sine(b)) : U.lerp(T0, 0.15, A.e('sweep', 0.04, 0.16, U.sine));
  }
  const tNow = A => A.param('t', tTimeline(A));
  const qHandle = A => A.reached('photos') && !A.reached('tangent') && A.sec('photos') > 2.6;
  const pHandle = A => A.reached('sweep') && A.e('sweep', 0, 0.12) >= 1;

  function gauge(p, cx, cy, R, val, alpha) {
    if (alpha <= 0) return;
    const C = Theme.c, fr = U.clamp(val / VMAX, 0, 1);
    p.px(c => {
      c.globalAlpha = alpha * p.ga;
      c.lineCap = 'round';
      c.strokeStyle = Theme.a(C.ink, .12); c.lineWidth = 5;
      c.beginPath(); c.arc(cx, cy, R, Math.PI, 2 * Math.PI); c.stroke();
      c.strokeStyle = C.green; c.lineWidth = 5;
      c.beginPath(); c.arc(cx, cy, R, Math.PI, Math.PI + fr * Math.PI); c.stroke();
      c.strokeStyle = C.axis; c.lineWidth = 1;
      for (let k = 0; k <= 6; k++) {
        const a = Math.PI + k / 6 * Math.PI;
        c.beginPath(); c.moveTo(cx + (R - 9) * Math.cos(a), cy + (R - 9) * Math.sin(a)); c.lineTo(cx + (R - 15) * Math.cos(a), cy + (R - 15) * Math.sin(a)); c.stroke();
      }
      const a = Math.PI + fr * Math.PI;
      c.strokeStyle = C.ink; c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + (R - 7) * Math.cos(a), cy + (R - 7) * Math.sin(a)); c.stroke();
      c.fillStyle = C.ink; c.beginPath(); c.arc(cx, cy, 3.5, 0, Math.PI * 2); c.fill();
    });
    p.labelPx('速度计', cx, cy - R - 10, { align: 'center', size: 11, color: C.muted, alpha, base: 'bottom' });
    p.labelPx(U.fmt(val, 2, { fixed: true }), cx, cy + 10, { align: 'center', mono: true, size: 14, color: C.green, alpha, base: 'top' });
  }
  /** 拍照的闪光：从 t 秒开始扩散的圆环 */
  function flash(p, x, y, age, color) {
    if (age < 0 || age > 0.8) return;
    const k = age / 0.8;
    p.px(c => {
      c.globalAlpha = (1 - k) * 0.8 * p.ga;
      c.strokeStyle = color; c.lineWidth = 1.5;
      c.beginPath(); c.arc(p.X(x), p.Y(y), 6 + 26 * U.easeOut(k), 0, Math.PI * 2); c.stroke();
    });
  }

  Book.film('velocity', {
    after: 'shrink', id: 'film', title: '长镜头：频闪照片',
    intro: [
      '一段**长镜头**：一辆小车驶过，我们用一台越拍越快的相机追着它拍——直到"平均速度"变成"此刻的速度"。这种一闪一闪地把运动拍成一串定格的办法叫**频闪摄影**，20 世纪 30 年代，麻省理工学院的埃杰顿把它变成了研究高速运动的利器。',
      '左边竖着的是道路本身，右边是把位置随时间展开的曲线。点击画面暂停，暂停后可以拖动带光晕的点。',
    ],
    outro: ['频闪照片越拍越密，最后连成一道光：这就是"间隔趋于零"在画面上的样子。'],
    film: {
      title: '频闪照片',
      aspect: 0.66,
      legend: [['blue', '$s(t)$'], ['gold', '$\\Delta t$'], ['accent', '$\\Delta s$ · 割线'], ['green', '$v(t)$']],
      steps: [
        { id: 'run', dur: 8, title: '小车出发', tex: '\\cf{s=s(t)}',
          say: '小车沿着道路行驶（左边竖直的那条路）。把每一刻的位置向右展开，就得到位置–时间曲线 $s(t)$。' },
        { id: 'photos', dur: 10, title: '两张照片', tex: '\\bar v=\\dfrac{\\ct{\\Delta s}}{\\cx{\\Delta t}}',
          say: ['在 $t_0$ 拍一张，隔 $\\Delta t$ 再拍一张。两张照片之间，小车走了 $\\Delta s$。', '平均速度 $\\bar v=\\Delta s/\\Delta t$——在曲线上，它就是连接两点的割线的斜率。'] },
        { id: 'shrink', dur: 16, title: '快门越来越快', tex: '\\cx{\\Delta t}\\to0',
          say: ['让快门越来越快：$\\Delta t$ 一次次缩小。', '照片越拍越密，连成一道光；割线绕着 $t_0$ 转动……', '平均速度的读数，稳定在了一个数上。'] },
        { id: 'tangent', dur: 8, title: '极限：此刻的速度', tex: "\\cd{v(t_0)}=\\lim_{\\cx{\\Delta t}\\to0}\\dfrac{\\ct{\\Delta s}}{\\cx{\\Delta t}}=s'(t_0)",
          say: '$\\Delta t\\to0$ 时，割线的极限位置就是切线；它的斜率，就是 $t_0$ 这一刻的速度。' },
        { id: 'sweep', dur: 20, title: '每一刻都有速度', tex: "\\cd{v(t)}=s'(t)",
          say: ['让 $t_0$ 走起来：切线贴着曲线滑动，速度计的指针跟着摆动。', '把每一刻的速度记下来，画在下面——这就是速度曲线 $v(t)=s\'(t)$。', '曲线陡的地方速度大，平缓的地方速度小。'] },
        { id: 'answer', dur: 7, title: '此刻的速度', tex: "\\cd{v(t)}=\\lim_{\\cx{\\Delta t}\\to0}\\dfrac{s(t+\\cx{\\Delta t})-s(t)}{\\cx{\\Delta t}}",
          say: '任何一张照片里，小车都一动不动；可"此刻的速度"已经有了确切的意义：平均速度在 $\\Delta t\\to0$ 时的极限。' },
      ],
      camera(p, A) {
        const vw = Film.lerpView(VA, VB, A.e('sweep', 0, 0.12));
        p.camera(vw.xmin, vw.xmax, vw.ymin, vw.ymax);
      },
      draw(p, A) {
        const C = Theme.c;
        const dbl = A.e('sweep', 0, 0.12);
        const axA = A.vis('run', 'answer', 1);

        /* 坐标轴与道路 */
        Film.axisH(p, yS(0), -0.05, 4.45, { alpha: axA, label: 't', key: 'at' });
        Film.axisV(p, 0, yS(0) - 0.05, yS(8.4), { alpha: axA, label: 's', key: 'as' });
        Film.ticksX(p, yS(0), [1, 2, 3, 4], { alpha: axA });
        p.seg(RX, yS(0), RX, yS(6.8), { color: C.axis, width: 3, alpha: axA * 0.45, glow: false });
        p.px(c => {
          c.globalAlpha = axA * p.ga; c.strokeStyle = C.axis; c.lineWidth = 1;
          c.beginPath();
          for (let q = 0; q <= 6; q++) { const y = Math.round(p.Y(yS(q))) + .5, x = p.X(RX); c.moveTo(x - 6, y); c.lineTo(x + 6, y); }
          c.stroke();
        });
        p.label('道路', RX, yS(6.8), { dy: -14, align: 'center', size: 11.5, color: C.muted, alpha: axA, serif: true });

        /* 曲线 s(t)：奔跑时一笔画出来 */
        const tr = A.reached('photos') ? 4 : 4 * A.e('run', 0.05, 0.85, U.sine);
        if (tr > 0.002) p.fn(t => yS(s(t)), { from: 0, to: tr, color: C.blue, width: 2.6 });
        p.tex('ls', '\\cf{s(t)}', 3.6, yS(s(3.6)), { dx: -10, dy: -10, ax: 1, ay: 1, size: 15, alpha: U.smooth((tr - 3.6) / 0.3) * axA });

        /* 小车（行驶与扫描时出现） */
        const runA = A.vis('run', 'run', 0.4, 0.6);
        const swA = A.reached('sweep') ? A.e('sweep', 0.02, 0.14) : 0;
        const tc = A.reached('sweep') ? tNow(A) : tr;
        const courA = Math.max(runA, swA);
        if (courA > 0) {
          const y = yS(s(tc));
          p.seg(RX, y, tc, y, { color: C.ink2, width: 1, dash: [3, 5], alpha: 0.5 * courA });
          p.dot(RX, y, { color: C.blue, r: 6.5, alpha: courA });
          if (!A.reached('sweep')) p.dot(tc, y, { color: C.blue, r: 4, alpha: courA });
        }

        /* 照片、割线、快门越来越快 */
        const phA = A.vis('photos', 'tangent', 0.5, 0.01);
        if (phA > 0) {
          const ps = A.sec('photos');
          const dt = dtNow(A), t1 = T0 + dt;
          const a0 = U.smooth((ps - 0.8) / 0.4), a1 = U.smooth((ps - 2.1) / 0.4);
          const yP = yS(s(T0)), yQ = yS(s(t1));
          flash(p, RX, yP, ps - 0.8, C.ink); flash(p, RX, yQ, ps - 2.1, C.ink);
          // 频闪：更多的照片，越拍越密
          if (A.reached('shrink')) {
            const sa = A.vis('shrink', 'tangent', 0.8, 0.01) * (1 - A.e('tangent', 0, 0.5));
            const K = Math.min(90, Math.floor(DT0 / dt));
            for (let k = 2; k <= K; k++) {
              const tk = T0 + k * dt, yk = yS(s(tk));
              p.dot(RX, yk, { color: C.ink2, r: 3, alpha: sa * 0.35, ring: 0, glow: false });
              p.dot(tk, yk, { color: C.ink2, r: 2.4, alpha: sa * 0.35, ring: 0, glow: false });
            }
          }
          // 投影线
          p.seg(RX, yP, T0, yP, { color: C.accent, width: 1, dash: [3, 5], alpha: .55 * phA * a0 });
          p.seg(RX, yQ, t1, yQ, { color: C.gold, width: 1, dash: [3, 5], alpha: .55 * phA * a1 });
          // 道路上的照片
          p.dot(RX, yP, { color: C.accent, r: 5.5, alpha: phA * a0 });
          p.dot(RX, yQ, { color: C.gold, r: 5.5, alpha: phA * a1 });
          // Δs 量在道路旁
          const mA = phA * a1 * U.smooth((p.sy(yQ - yP) - 16) / 14) * (1 - A.e('tangent', 0, 0.4));
          p.measure(RX - 0.28, yP, RX - 0.28, yQ, '', { color: C.accent, alpha: mA });
          p.tex('lds', '\\ct{\\Delta s}', RX - 0.28, (yP + yQ) / 2, { dx: -8, ax: 1, size: 14, alpha: mA });
          // 曲线上的两点、三角形与割线
          const m = (yQ - yP) / dt;
          const blend = A.e('tangent', 0, 0.45);
          const triA = phA * a1 * (1 - A.e('shrink', 0.6, 0.75));
          p.group(triA, () => {
            p.seg(T0, yP, t1, yP, { color: C.gold, width: 2 });
            p.seg(t1, yP, t1, yQ, { color: C.accent, width: 2 });
          });
          p.tex('ldt', '\\cx{\\Delta t}', T0 + dt / 2, yP, { dy: 13, ay: 0, size: 14, alpha: triA * U.smooth((p.sx(dt) - 30) / 20) });
          p.line(T0, yP, m, { color: C.accent, width: 2.2, alpha: phA * a1 * (1 - blend) });
          p.line(T0, yP, KS * v(T0), { color: C.accent, width: 2.2, alpha: phA * blend });
          if (!qHandle(A)) p.dot(t1, yQ, { color: C.gold, r: 5, alpha: phA * a1 });
          p.dot(T0, yP, { color: C.accent, r: 5.5, alpha: phA * a0 });
          p.tex('lt0', 't_0', T0, yS(0), { dy: 14, ay: 0, size: 14, color: 'accent', alpha: phA * a0 });
          Film.hud(p, [['Δt', U.fmt(dt, 3, { fixed: true }) + ' s', 'gold'], ['Δs', U.fmt(s(t1) - s(T0), 4, { fixed: true }), 'accent'], ['平均速度 Δs / Δt', U.fmt((s(t1) - s(T0)) / dt, 4, { fixed: true }), 'accent']],
            { alpha: phA * a1, row: true, gap: 118, right: true });
          if (blend > 0) Film.hud(p, [['此刻的速度 v(t₀)', U.fmt(v(T0), 4, { fixed: true }), 'green']], { alpha: phA * blend, right: true, y: 62 });
          gauge(p, p.X(3.6), p.Y(3.15), 40, v(T0), phA * blend);
        }

        /* 扫描：切线滑动，下方画出速度曲线 */
        if (dbl > 0) {
          const t = tc, y = yS(s(t));
          p.line(t, y, KS * v(t), { color: C.accent, width: 2.2, px: 120, alpha: swA });
          if (!pHandle(A)) p.dot(t, y, { color: C.accent, r: 5.5, alpha: swA });
          gauge(p, p.X(3.6), p.Y(3.15), 40, v(t), swA);
          Film.axisH(p, 0, -0.05, 4.45, { alpha: dbl, label: 't', key: 'atv' });
          Film.axisV(p, 0, -0.05, yV(VMAX) + 0.25, { alpha: dbl, label: '\\cd{v}', key: 'av' });
          p.labelPx('速度', 18, p.Y(yV(VMAX) + 0.1), { size: 11.5, color: C.muted, alpha: dbl });
          const b = sweepB(A);
          const to = A.past('sweep') ? 3.9 : (b > 0 ? U.lerp(0.15, 3.9, U.sine(b)) : null);
          if (to != null) p.fn(q => yV(v(q)), { from: 0.15, to: Math.max(0.151, to), color: C.green, width: 2.6 });
          p.seg(t, y, t, yV(v(t)), { color: C.axis, width: 1, dash: [3, 5], alpha: dbl * 0.8 });
          p.seg(t, 0, t, yV(v(t)), { color: C.green, width: 2, alpha: 0.5 * dbl, glow: false });
          p.dot(t, yV(v(t)), { color: C.green, r: 5, alpha: dbl });
          p.tex('lv', '\\cd{v(t)}', 3.5, yV(v(3.5)), { dx: 12, ax: 0, size: 15, alpha: dbl * (to != null && to > 3.55 ? 1 : 0) });
          Film.hud(p, [['t', U.fmt(t, 2, { fixed: true }) + ' s', 'gold'], ['此刻的速度 v(t)', U.fmt(v(t), 3, { fixed: true }), 'green']], { alpha: dbl, row: true, gap: 130, right: true });
        }

        /* 结论 */
        if (A.reached('answer')) {
          p.texPx('fin', "\\cd{v(t)}=\\lim_{\\cx{\\Delta t}\\to0}\\dfrac{s(t+\\cx{\\Delta t})-s(t)}{\\cx{\\Delta t}}", p.W * 0.62, p.Y(4.9), { size: 19, alpha: A.e('answer', 0, 0.25), bg: true });
        }
      },
      handles: [
        { param: 'dt', color: 'gold', hidden: A => !qHandle(A),
          get: A => { const t1 = T0 + dtNow(A); return [t1, yS(s(t1))]; },
          set: x => U.clamp(x - T0, 0.004, 2.8) },
        { param: 't', color: 'accent', hidden: A => !pHandle(A),
          get: A => { const t = tNow(A); return [t, yS(s(t))]; },
          set: x => U.clamp(x, 0.05, 4) },
      ],
    },
  });
})();
