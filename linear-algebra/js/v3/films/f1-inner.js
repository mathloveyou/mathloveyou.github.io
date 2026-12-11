/* =========================================================
   长镜头 · 卷三第一章 —— 有多像（插在 cosine 之后，约 70 秒）
   蓝色的 a 不动，金色的 b 绕着原点转：
   → 影子：b 在 a 所在直线上投下紫色的影子，朱色虚线垂直落下
   → 长 × 影子：以 |a| 和影子长为两边的长方形，面积就是 a·b
   → 九十度：影子缩成一点，面积为 0；再转过去，影子朝后，面积变负（朱色）
   → 反过来投影：a 在 b 上的影子 × |b|，面积一样大（a·b = b·a）
   → 高维：随手两个方向的夹角，维数越高越挤在 90° 附近（数据由固定种子实时抽样）
   全程不变：a·b = |a| × 影子长 = |b| × 另一个影子长。暂停时可以拖动 b 的箭头尖。
   ========================================================= */
(function () {
  'use strict';
  const D2R = Math.PI / 180, R2D = 180 / Math.PI, TAU = Math.PI * 2;
  const AL = 12 * D2R, LA_ = 3, LB = 2.4;
  const A0 = [LA_ * Math.cos(AL), LA_ * Math.sin(AL)];
  const fx = (v, d = 2) => U.fmt(v, d, { fixed: true });
  const snap = v => { const r = Math.round(v); if (Math.abs(v - r) < 0.12) return r; return Math.round(v * 10) / 10; };
  const NS = [2, 3, 10, 100, 1000], PER = 160;
  let SAMP = null;
  /** 每个维数抽 PER 对随机方向的夹角（固定种子：每次一样） */
  function samples() {
    if (SAMP) return SAMP;
    const R = LA.rng(19);
    SAMP = NS.map(n => Array.from({ length: PER }, () => {
      let ab = 0, aa = 0, bb = 0;
      for (let i = 0; i < n; i++) { const x = LA.gauss(R), y = LA.gauss(R); ab += x * y; aa += x * x; bb += y * y; }
      return Math.acos(U.clamp(ab / Math.sqrt(aa * bb), -1, 1));
    }));
    return SAMP;
  }

  /** 时间轴上 b 与 a 的夹角（弧度） */
  function theta(A) {
    if (!A.reached('area')) return U.lerp(25, 62, A.e('shadow', 0.1, 0.85, U.sine)) * D2R;
    if (A.on('area')) {
      const k = A.p('area');
      return (k < 0.5 ? U.lerp(62, 32, U.sine(k / 0.5)) : U.lerp(32, 72, U.sine((k - 0.5) / 0.5))) * D2R;
    }
    if (A.on('right')) {
      const k = A.p('right');
      if (k < 0.35) return U.lerp(72, 90, U.sine(k / 0.35)) * D2R;
      if (k < 0.55) return 90 * D2R;
      return U.lerp(90, 135, U.sine((k - 0.55) / 0.45)) * D2R;
    }
    return U.lerp(135, 52, A.e('swap', 0, 0.3, U.sine)) * D2R;
  }
  const bDef = A => { const t = AL + theta(A); return [LB * Math.cos(t), LB * Math.sin(t)]; };
  const bNow = A => A.param('b', bDef(A));
  /** 以 u 方向长 L、垂直方向（远离 side 的一侧）长 h 的长方形 */
  function rectAlong(p, u, L, h, side, col, al) {
    const n = [-u[1], u[0]], s = (n[0] * side[0] + n[1] * side[1]) >= 0 ? -1 : 1;
    const hh = Math.abs(h), m = [n[0] * s * hh, n[1] * s * hh];
    const pts = [[0, 0], [u[0] * L, u[1] * L], [u[0] * L + m[0], u[1] * L + m[1]], [m[0], m[1]]];
    p.poly(pts, { fill: Theme.a(col, 0.26 * al), color: Theme.a(col, 0.85 * al), width: 1.3, glow: false });
    return [(pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2];
  }

  Book.film('inner', {
    after: 'cosine', id: 'film', title: '长镜头：有多像',
    intro: [
      '这一幕是一段**长镜头**：一支箭头转着圈，看内积怎样跟着变；最后跳到高维，看随手两个方向的夹角。',
      '它会自己播放。点击画面暂停、拖动时间轴，或点下面任意一步跳过去；暂停时可以拖动金色箭头的尖，自己试。',
    ],
    outro: [
      '从头到尾不变的是：$\\ck{\\vec a}\\cdot\\cx{\\vec b}=|\\vec a|\\times(\\vec b\\text{ 的影子长})=|\\vec b|\\times(\\vec a\\text{ 的影子长})$。影子朝后时取负号；影子消失，就是垂直。',
    ],
    film: {
      title: '有多像',
      aspect: 0.66,
      legend: [['blue', '$\\vec a$'], ['gold', '$\\vec b$'], ['violet', '影子'], ['accent', '垂线 · 负的面积']],
      plot: { xmin: -2.7, xmax: 4.3, ymin: -2.9, ymax: 3.0, equal: true, grid: true, axes: false, xstep: 1, ystep: 1, minor: false },
      steps: [
        { id: 'shadow', dur: 14, title: '影子', tex: '\\text{影子长}=|\\cx{\\vec b}|\\cos\\theta',
          say: [[0, '蓝色的 $\\vec a$ 不动，金色的 $\\vec b$ 慢慢转。'], [0.3, '从 $\\vec b$ 的尖向 $\\vec a$ 所在的直线垂直落下：落点到原点，是 $\\vec b$ 在 $\\vec a$ 上的影子。'], [0.68, '影子长 $=|\\vec b|\\cos\\theta$。夹角越小，影子越长。']] },
        { id: 'area', dur: 14, title: '长 × 影子', tex: '\\ck{\\vec a}\\cdot\\cx{\\vec b}=|\\ck{\\vec a}|\\times\\text{影子长}',
          say: [[0, '以 $|\\vec a|$ 和影子长为两边，画一个长方形。'], [0.35, '它的面积就是内积 $\\vec a\\cdot\\vec b$——按坐标算出的那个数，一点不差。'], [0.7, '$\\vec b$ 转近，长方形变大；转开，变小。']] },
        { id: 'right', dur: 12, title: '九十度', tex: '\\theta=90^\\circ\\iff\\ck{\\vec a}\\cdot\\cx{\\vec b}=0',
          say: [[0, '转到 $90^\\circ$：影子缩成一个点，长方形压扁，内积为 0。'], [0.55, '再转过去，影子落到原点背后：长度记作负的，长方形变成朱色——内积是负数。']] },
        { id: 'swap', dur: 12, title: '反过来投影', tex: '\\ck{\\vec a}\\cdot\\cx{\\vec b}=\\cx{\\vec b}\\cdot\\ck{\\vec a}',
          say: [[0, '反过来，把 $\\vec a$ 投影到 $\\vec b$ 上，再乘 $|\\vec b|$。'], [0.4, '两块长方形形状不同，面积却一样大：$\\vec a\\cdot\\vec b=\\vec b\\cdot\\vec a$。']] },
        { id: 'many', dur: 18, title: '高维里的两支箭头', tex: '\\cos\\theta\\approx\\pm\\tfrac{1}{\\sqrt n}',
          say: [[0, '在 $n$ 维里随手取两个方向。不管多少维，两支箭头总在同一个平面里——就在这个平面里画出它们的夹角。'], [0.4, '维数越高，金色的线越挤向竖直：夹角越来越接近 $90^\\circ$。'], [0.78, '1000 维时，几乎每一对都在 $88^\\circ$ 到 $92^\\circ$ 之间：随手两个方向，几乎总是"毫不相干"。']] },
      ],
      camera(p) { p.camera(-2.7, 4.3, -2.9, 3.0); },
      draw(p, A) {
        const c = Theme.c, exploring = Object.keys(A.over).length > 0;
        const outK = A.reached('many') ? A.e('many', 0, 0.1) : 0;
        const plane = 1 - outK;
        const a = A0, b = bNow(A), na = LA.norm(a), nb = LA.norm(b) || 1e-9;
        const u = [a[0] / na, a[1] / na], dotab = LA.dot(a, b), s = dotab / na;   // b 的影子长（带号）
        const sh = [u[0] * s, u[1] * s], th = Math.acos(U.clamp(dotab / (na * nb), -1, 1));
        const intro = A.e('shadow', 0, 0.1);

        p.group(plane, () => {
          /* a 所在的直线 */
          p.seg(-9 * u[0], -9 * u[1], 9 * u[0], 9 * u[1], { color: c.blue, width: 1, alpha: 0.32 * intro, glow: false });
          /* 长方形：|a| × 影子长 */
          const rk = exploring ? 1 : (A.reached('area') ? A.e('area', 0, 0.2) : 0);
          const swapK = exploring ? 0 : (A.reached('swap') ? A.e('swap', 0.3, 0.5) : 0);
          if (rk > 0 && Math.abs(s) > 0.01) {
            const neg = s < 0, mid = rectAlong(p, u, na, s, b, neg ? 'accent' : 'violet', rk * (1 - 0.45 * swapK));
            p.labelPx('面积 = ' + fx(dotab, 2), p.X(mid[0]), p.Y(mid[1]), { size: 12.5, color: neg ? c.accent : c.violet, align: 'center', bg: true, alpha: rk, mono: true });
          }
          /* 反过来：a 在 b 上的影子 × |b| */
          if (swapK > 0) {
            const w = [b[0] / nb, b[1] / nb], s2 = dotab / nb, sh2 = [w[0] * s2, w[1] * s2];
            p.seg(-9 * w[0], -9 * w[1], 9 * w[0], 9 * w[1], { color: c.gold, width: 1, alpha: 0.3 * swapK, glow: false });
            const mid2 = rectAlong(p, w, nb, s2, a, s2 < 0 ? 'accent' : 'violet', swapK * 0.9);
            p.labelPx('面积 = ' + fx(dotab, 2), p.X(mid2[0]), p.Y(mid2[1]), { size: 12.5, color: c.violet, align: 'center', bg: true, alpha: swapK, mono: true });
            p.seg(a[0], a[1], sh2[0], sh2[1], { color: c.accent, width: 1.6, dash: [4, 4], alpha: swapK });
            p.vec(0, 0, sh2[0], sh2[1], { color: c.violet, width: 3, alpha: swapK * 0.8, head: 9 });
          }
          /* 影子与垂线 */
          const shK = exploring ? 1 : A.e('shadow', 0.22, 0.4);
          p.group(shK, () => {
            p.seg(b[0], b[1], sh[0], sh[1], { color: c.accent, width: 1.8, dash: [5, 4] });
            if (Math.abs(s) > 0.03) p.vec(0, 0, sh[0], sh[1], { color: c.violet, width: 4.2, head: 11 });
            else p.dot(0, 0, { color: c.violet, r: 5 });
            const e = [b[0] - sh[0], b[1] - sh[1]], ne = Math.hypot(e[0], e[1]);
            if (ne > 0.25) {
              const w = [e[0] / ne, e[1] / ne], q = [-u[0] * Math.sign(s || 1), -u[1] * Math.sign(s || 1)], k = 0.2;
              p.path([[sh[0] + q[0] * k, sh[1] + q[1] * k], [sh[0] + q[0] * k + w[0] * k, sh[1] + q[1] * k + w[1] * k], [sh[0] + w[0] * k, sh[1] + w[1] * k]], { color: c.ink2, width: 1.1, glow: false });
            }
          });
          /* 夹角 */
          const t0 = AL, t1 = Math.atan2(b[1], b[0]);
          let d = t1 - t0; d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI;
          if (Math.abs(d) > 0.02) p.arc(0, 0, 0.62, d >= 0 ? t0 : t0 + d, d >= 0 ? t0 + d : t0, { color: c.ink2, width: 1.2, alpha: intro, glow: false });
          p.tex('fth', '\\theta', 0.9 * Math.cos(t0 + d / 2), 0.9 * Math.sin(t0 + d / 2), { size: 14, color: 'ink2', alpha: intro * plane });
          /* 两支箭头 */
          p.vec(0, 0, a[0], a[1], { color: c.blue, width: 3.4, head: 13, alpha: intro });
          p.vec(0, 0, b[0], b[1], { color: c.gold, width: 3.4, head: 13, alpha: intro });
          p.dot(0, 0, { color: c.ink, r: 3, alpha: intro });
        });
        p.tex('fla', '\\ck{\\vec a}', a[0] + 0.25, a[1] + 0.28, { size: 17, alpha: intro * plane });
        p.tex('flb', '\\cx{\\vec b}', b[0] * 1.13, b[1] * 1.13 + 0.05, { size: 17, alpha: intro * plane });

        /* 读数 */
        const hudK = intro * plane;
        if (hudK > 0.01) {
          const rows = [['夹角 θ', fx(th * R2D, 1) + '°'], ['影子长 |b|cos θ', fx(s, 2), 'violet'], ['a·b = |a| × 影子长', fx(na, 2) + ' × ' + fx(s, 2) + ' = ' + fx(dotab, 2), s < -0.005 ? 'accent' : 'violet']];
          if (!exploring && A.reached('swap')) rows.push(['|b| × a 的影子长', fx(nb, 2) + ' × ' + fx(dotab / nb, 2) + ' = ' + fx(dotab, 2), 'violet']);
          Film.hud(p, rows, { alpha: hudK, size: 14, y: p.H - rows.length * 42 - 2 });
        }

        /* 高维：夹角的扇形与环形直方图 */
        if (outK > 0) {
          const S = samples(), k = A.p('many'), seg = Math.min(NS.length - 1, Math.floor(k * NS.length * 0.999));
          const sub = k * NS.length - seg, shown = Math.round(PER * U.clamp(sub / 0.6, 0, 1));
          const O = [0.8, -2.05], R = 2.7, al = outK;
          const BIN = 6 * D2R, NB = 30, h = new Array(NB).fill(0);
          const list = S[seg].slice(0, shown);
          list.forEach(t => { h[Math.min(NB - 1, Math.floor(t / BIN))]++; });
          p.group(al, () => {
            p.arc(O[0], O[1], R, 0, Math.PI, { color: c.ink2, width: 1.2, alpha: 0.5, glow: false });
            p.seg(O[0] - R - 0.2, O[1], O[0] + R + 0.2, O[1], { color: c.ink2, width: 1, alpha: 0.5, glow: false });
            p.seg(O[0], O[1], O[0], O[1] + R + 1.1, { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.6, glow: false });
            p.label('90°', O[0], O[1] + R + 1.15, { size: 11, color: c.muted, align: 'center', dy: -2 });
            list.forEach(t => p.seg(O[0], O[1], O[0] + R * Math.cos(t), O[1] + R * Math.sin(t), { color: c.gold, width: 1, alpha: 0.28, glow: false }));
            h.forEach((v, i) => {
              if (!v) return;
              const t0 = i * BIN + 0.004, t1 = (i + 1) * BIN - 0.004, L0 = R + 0.06, L1 = R + 0.06 + 1.0 * v / PER * 2.2;
              p.poly([[O[0] + L0 * Math.cos(t0), O[1] + L0 * Math.sin(t0)], [O[0] + L1 * Math.cos(t0), O[1] + L1 * Math.sin(t0)], [O[0] + L1 * Math.cos(t1), O[1] + L1 * Math.sin(t1)], [O[0] + L0 * Math.cos(t1), O[1] + L0 * Math.sin(t1)]],
                { fill: Theme.a('violet', 0.7), color: c.violet, width: 1, glow: false });
            });
            p.vec(O[0], O[1], R * 0.95, 0, { color: c.blue, width: 3, head: 11 });
            p.label('0°', O[0] + R + 0.05, O[1], { dy: 12, size: 11, color: c.muted, align: 'center' });
            p.label('180°', O[0] - R - 0.05, O[1], { dy: 12, size: 11, color: c.muted, align: 'center' });
          });
          const mean = list.length ? list.reduce((t, v) => t + v, 0) / list.length * R2D : NaN;
          const sorted = list.slice().sort((x, y) => x - y), q = f => sorted[Math.min(sorted.length - 1, Math.floor(f * sorted.length))] * R2D;
          Film.hud(p, [['维数 n', String(NS[seg])], ['已抽的对数', String(list.length)], ['中间 90% 的夹角', list.length > 10 ? fx(q(0.05), 0) + '°–' + fx(q(0.95), 0) + '°' : '—', 'gold']], { alpha: al, size: 14 });
          if (isFinite(mean)) p.labelPx('平均 ' + fx(mean, 1) + '°', p.W - 16, 22, { align: 'right', size: 13, mono: true, color: c.gold, bg: true, alpha: al });
        }
      },
      handles: [
        { param: 'b', color: 'gold', get: A => bNow(A), set: (x, y) => { let q = [U.clamp(snap(x), -2.4, 3.9), U.clamp(snap(y), -2.5, 2.7)]; if (Math.hypot(q[0], q[1]) < 0.4) q = [0.4, 0]; return q; }, hidden: A => A.reached('many') },
      ],
    },
  });
})();
