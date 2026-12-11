/* =========================================================
   长镜头 · 卷二第七章 —— 从一条曲线到一座山
   钟形曲线 → 绕竖直轴转成一座山 → 剥壳：体积涨到 π
   → 沿 y 切片：每一片都是压低了 e^{-y²} 倍的钟形，面积 A·e^{-y²}
   → 侧过来看：截面积排成一条高了 A 倍的钟形，叠成 A·A
   → A² = π，A = √π，数字一位位亮起
   画面是时间的纯函数；三维部分用"画家算法"从远到近画（前挡后）。
   ========================================================= */
(function () {
  'use strict';
  const RM = 2.3, ZS = 1.4, TAU = Math.PI * 2;
  const SQRTPI = Math.sqrt(Math.PI);
  const bell = x => Math.exp(-x * x);
  const YS = [];
  for (let i = -11; i <= 11; i++) YS.push(i * 0.2);
  const NSH = 12, DR = RM / NSH;
  const DIGITS = SQRTPI.toFixed(10);
  /** ∫_{-∞}^{y} e^{-t²} dt */
  const upTo = y => SQRTPI / 2 * (1 + V2.erf(y));
  let P0 = null, CAM = null;            // 这一帧的画布与相机（给手柄用）

  /* ---------- 时间轴 ---------- */
  function view(A) {
    const k0 = A.e('curve', 0.42, 0.95);
    let yaw = -0.55 * k0, pitch = 0.42 * k0;
    if (A.reached('spin')) yaw = -0.55 - 0.3 * A.p('spin');
    if (A.reached('shells')) yaw = -0.85 - 0.2 * A.p('shells');
    if (A.reached('slices')) yaw = U.lerp(-1.05, -0.3, A.e('slices', 0, 0.16)) - 0.08 * A.p('slices', 0.16, 1);
    if (A.reached('stack')) { const k = A.e('stack', 0, 0.3); yaw = U.lerp(-0.38, -Math.PI / 2, k); pitch = U.lerp(0.42, 0, k); }
    if (A.reached('sqrtpi')) { const k = A.e('sqrtpi', 0, 0.32); yaw = U.lerp(-Math.PI / 2, 0, k); pitch = 0; }
    return { yaw, pitch };
  }
  const shellR = A => A.param('r', RM * A.e('shells', 0.12, 0.8, U.sine));
  const shellRead = A => (Object.prototype.hasOwnProperty.call(A.over, 'r') || A.p('shells') <= 0.8 ? shellR(A) : U.lerp(RM, 4, A.e('shells', 0.8, 0.95)));
  const cutY = A => A.param('y', U.lerp(RM, -RM, A.e('slices', 0.14, 0.9, U.sine)));
  const grow = A => A.e('stack', 0.34, 0.56) * (1 - A.e('sqrtpi', 0, 0.24));
  const sweep = A => A.e('stack', 0.6, 0.94, U.sine);

  /* ---------- 三维小件 ---------- */
  function cam3(p, yaw, pitch, peak, refW) {
    const sp = Math.sin(pitch), cp = Math.cos(pitch);
    let top = RM * sp;
    for (let i = 0; i <= 48; i++) { const r = RM * i / 48; top = Math.max(top, ZS * peak * Math.exp(-r * r) * cp + r * sp); }
    if (refW > 0) top = Math.max(top, U.lerp(top, ZS * cp + 1.55 * sp, refW));     // 切片时，后面那片的虚线参照也要放得下
    const bot = -RM * sp, m = [16, 56, 16, 12];
    const w = Math.max(10, p.W - m[0] - m[2]), h = Math.max(10, p.H - m[1] - m[3]);
    const sc = Math.max(1, Math.min(w / (2 * RM * 1.16), h / Math.max(0.2, top - bot)));
    const cam = V2.cam({ yaw, pitch, scale: sc, cx: m[0] + w / 2, cy: m[1] + h / 2 + (top + bot) / 2 * sc });
    return { P: (x, y, z) => cam.P(x, y, z * ZS), yaw, pitch, sc };
  }
  function head(p, a, b, color, alpha, size = 7) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    if (L < 3 || alpha <= 0) return;
    const ux = dx / L, uy = dy / L;
    p.px(g => {
      g.globalAlpha = alpha * p.ga;
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(b[0], b[1]);
      g.lineTo(b[0] - ux * size - uy * size * 0.42, b[1] - uy * size + ux * size * 0.42);
      g.lineTo(b[0] - ux * size + uy * size * 0.42, b[1] - uy * size - ux * size * 0.42);
      g.closePath(); g.fill();
    });
  }
  function axes(p, cam, all, ay, az) {
    if (all <= 0.01) return;
    const c = Theme.c, L = RM + 0.34;
    const list = [['x', [-L, 0, 0], [L, 0, 0], 1], ['y', [0, -L, 0], [0, L, 0], ay], ['z', [0, 0, 0], [0, 0, 1.32], az]];
    for (const [nm, a0, a1, k] of list) {
      const a = all * k * 0.85;
      if (a <= 0.01) continue;
      const s = cam.P(a0[0], a0[1], a0[2]), e = cam.P(a1[0], a1[1], a1[2]);
      const dx = e[0] - s[0], dy = e[1] - s[1], n = Math.hypot(dx, dy);
      if (n < 6) continue;
      V2.line3(p, cam, [a0, a1], { color: c.axis, width: 1, alpha: a, glow: false });
      head(p, [e[0] - dx / n * 8, e[1] - dy / n * 8], e, c.axis, a);
      if (n > 40) p.texPx('ax-' + nm, nm, e[0] + dx / n * 12, e[1] + dy / n * 12, { color: 'muted', size: 15, alpha: a });
    }
  }
  /** 比轴上同高的点更靠近观者的算前面（实），其余算后面（虚） */
  function depthLine(p, cam, pts, color, alpha, width) {
    if (alpha <= 0.003) return;
    const c = p.ctx, proj = pts.map(q => cam.P(q[0], q[1], q[2]));
    const front = pts.map((q, i) => proj[i][2] >= cam.P(0, 0, q[2])[2] - 1e-9);
    for (const want of [false, true]) {
      c.beginPath();
      let pen = false;
      for (let i = 0; i < proj.length; i++) {
        if (front[i] === want) { if (!pen) { c.moveTo(proj[i][0], proj[i][1]); pen = true; } else c.lineTo(proj[i][0], proj[i][1]); }
        else if (pen) { c.lineTo(proj[i][0], proj[i][1]); pen = false; }
      }
      p._stroke({ color, width, alpha: alpha * (want ? 1 : 0.32), glow: false }, color, width);
    }
  }
  /** 旋转面 z = e^{-r²} 的网格，只画到转角 th1 */
  function mesh(p, cam, th1, a) {
    if (a <= 0.003) return;
    const c = Theme.c;
    for (const r of [0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1]) {
      const z = bell(r), n = Math.max(2, Math.ceil(72 * th1 / TAU)), pts = [];
      for (let i = 0; i <= n; i++) { const t = th1 * i / n; pts.push([r * Math.cos(t), r * Math.sin(t), z]); }
      depthLine(p, cam, pts, c.blue, 0.8 * a, 1);
    }
    for (let k = 0; k < 24; k++) {
      const t = k * TAU / 24;
      if (t > th1 + 1e-6) break;
      const pts = [];
      for (let i = 0; i <= 40; i++) { const r = RM * i / 40; pts.push([r * Math.cos(t), r * Math.sin(t), bell(r)]); }
      depthLine(p, cam, pts, c.blue, 0.6 * a, 1);
    }
  }
  /** y = y0 处的一片截面（顶边 k·e^{-x²}） */
  function sheet(p, cam, y0, o) {
    const w = Math.sqrt(Math.max(0, RM * RM - y0 * y0));
    if (w < 0.03) return;
    const k = o.k != null ? o.k : Math.exp(-y0 * y0), top = [];
    for (let i = 0; i <= 64; i++) { const x = -w + 2 * w * i / 64; top.push([x, y0, k * Math.exp(-x * x)]); }
    const poly = top.concat([[w, y0, 0], [-w, y0, 0]]);
    if (o.mask > 0.003) V2.poly3(p, cam, poly, { fill: Theme.c.panel, fillAlpha: o.mask });
    if (o.fill && o.fillAlpha > 0.003) V2.poly3(p, cam, poly, { fill: o.fill, fillAlpha: o.fillAlpha });
    if (o.color && (o.alpha == null || o.alpha > 0.003)) V2.line3(p, cam, top, { color: o.color, width: o.width || 1.2, alpha: o.alpha, glow: o.glow, dash: o.dash });
  }
  /** 一层圆柱壳的后半圈或前半圈 */
  function shellHalf(p, cam, r0, r1, h, half, o) {
    const N = 40, a0 = (half === 'back' ? 0 : Math.PI) - cam.yaw, c = Theme.c;
    const arc = (r, z, rev) => {
      const out = [];
      for (let i = 0; i <= N; i++) { const t = rev ? 1 - i / N : i / N, th = a0 + Math.PI * t; out.push([r * Math.cos(th), r * Math.sin(th), z]); }
      return out;
    };
    const rim = arc(r1, h, false);
    if (half === 'front') {
      const wall = rim.concat(arc(r1, 0, true));
      V2.poly3(p, cam, wall, { fill: c.panel, fillAlpha: o.mask });
      V2.poly3(p, cam, wall, { fill: o.fill, fillAlpha: o.fillAlpha * 0.55 });
    }
    const top = r0 > 1e-9 ? rim.concat(arc(r0, h, true)) : rim.concat([[0, 0, h]]);
    V2.poly3(p, cam, top, { fill: c.panel, fillAlpha: o.mask });
    V2.poly3(p, cam, top, { fill: o.fill, fillAlpha: o.fillAlpha });
    V2.line3(p, cam, rim, { color: o.color, width: o.width || 1, alpha: o.alpha, glow: false });
  }
  /** 剥壳：rf 以内的壳已经剥出来，最外面那层（正在剥的）用朱色 */
  function shells(p, cam, rf) {
    const c = Theme.c, cur = Math.min(NSH - 1, Math.floor(rf / DR - 1e-9));
    const H = k => bell((k + 0.5) * DR);
    const st = k => {
      const a = U.clamp((rf - k * DR) / DR, 0, 1);
      if (a <= 0.002) return null;
      const now = k === cur && rf < RM - 1e-6;
      return { fill: now ? c.accent : c.blue, fillAlpha: (now ? 0.5 : 0.17) * a, color: now ? c.accent : c.blue, alpha: (now ? 1 : 0.65) * a, width: now ? 1.6 : 1, mask: 0.95 * a };
    };
    for (let k = NSH - 1; k >= 0; k--) { const s = st(k); if (s) shellHalf(p, cam, k * DR, (k + 1) * DR, H(k), 'back', s); }
    for (let k = 0; k < NSH; k++) { const s = st(k); if (s) shellHalf(p, cam, k * DR, (k + 1) * DR, H(k), 'front', s); }
  }
  function along(cam, o, d, px, py) {
    const a = cam.P(o[0], o[1], o[2]), b = cam.P(o[0] + d[0], o[1] + d[1], o[2] + d[2]);
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    return L2 < 4 ? null : ((px - a[0]) * dx + (py - a[1]) * dy) / L2;
  }
  const hudGap = (p, n) => Math.min(150, (p.W - 30) / n);

  Book.film('gauss', {
    after: 'separable', id: 'film', title: '长镜头：从一条曲线到一座山',
    intro: [
      '这一幕是一段**长镜头**：不剪辑，一口气看完"把一条曲线变成一座山"——剥壳得到 $\\pi$，切片得到 $A\\cdot A$。',
      '它会自己播放。可以随时**点击画面暂停**、拖动时间轴，或者点下面任意一步直接跳过去。剥壳和切片的时候暂停，带光晕的点可以用手拖。',
    ],
    outro: [
      '颜色始终不变：{f|蓝}是钟形曲线和它下面的面积，{x|金}是 $r$、$y$ 这些变量，{v|紫}是体积的累积，{t|朱}是此刻的那一层、那一刀。',
    ],
    film: {
      title: '从一条曲线到一座山',
      aspect: 0.66,
      legend: [['blue', '$\\e^{-x^2}$'], ['gold', '$r,\\ y$'], ['violet', '体积'], ['accent', '这一层 · 这一刀']],
      plot: { grid: false, axes: false },
      steps: [
        { id: 'curve', dur: 10, title: '一条钟形曲线', tex: '\\cf{A}=\\int_{-\\infty}^{\\infty}\\cf{\\e^{-x^2}}\\,dx=\\ ?',
          say: ['钟形曲线 $\\e^{-x^2}$。我们要的是它下面的面积，记作 $A$。', [0.45, '它写不出原函数，正面强攻不行。换个角度：把画面立起来，添上第三个方向 $y$。']] },
        { id: 'spin', dur: 13, title: '转成一座山', tex: 'z=\\e^{-r^2}=\\e^{-(x^2+y^2)}=\\e^{-x^2}\\cdot\\e^{-y^2}',
          say: ['把曲线的右半边绕竖直轴转一圈……', [0.36, '扫出一座山：离中心 $r$ 处，山高 $\\e^{-r^2}$。'], [0.7, '因为 $r^2=x^2+y^2$，山高也是 $\\e^{-x^2}\\cdot\\e^{-y^2}$——记住这个乘法。']] },
        { id: 'shells', dur: 15, title: '剥壳：体积是 $\\pi$', tex: '\\cv{V}=\\int_0^{\\infty}2\\pi\\cx{r}\\,\\cf{\\e^{-r^2}}\\,d\\cx{r}=\\cv{\\pi}',
          say: ['第一种切法（第五、六章）：一层一层剥壳。', [0.3, '半径 $r$、厚 $dr$ 的一层壳，体积约 $2\\pi r\\cdot\\e^{-r^2}\\cdot dr$。'], [0.68, '从中心一直剥到无穷远，体积涨到 $\\pi$。']] },
        { id: 'slices', dur: 18, title: '切片：每片都是压低的钟形', tex: '\\text{截面积}(\\cx{y})=\\int\\e^{-\\cx{y}^2}\\cf{\\e^{-x^2}}\\,dx=\\cf{A}\\,\\e^{-\\cx{y}^2}',
          say: ['第二种切法：沿 $y$ 方向，一片一片竖着切。', [0.3, '每一片都是钟形曲线 $\\e^{-x^2}$，只是整体压低了 $\\e^{-y^2}$ 倍——虚线是原来的高度。'], [0.66, '所以每一片的面积都是 $A\\cdot\\e^{-y^2}$：那个未知的 $A$，乘一个系数。']] },
        { id: 'stack', dur: 13, title: '叠起来：$A\\cdot A$', tex: '\\cv{V}=\\int_{-\\infty}^{\\infty}\\cf{A}\\,\\e^{-\\cx{y}^2}\\,d\\cx{y}=\\cf{A}\\cdot\\cf{A}',
          say: ['侧过来看：每一片只剩一条竖线，高 $\\e^{-y^2}$。', [0.3, '把每一片的面积画成高度：$A\\cdot\\e^{-y^2}$——又是一条钟形曲线，高了 $A$ 倍。'], [0.6, '体积就是它下面的面积：$A\\int\\e^{-y^2}dy=A\\cdot A$。']] },
        { id: 'sqrtpi', dur: 11, title: '$A^2=\\pi$', tex: '\\cf{A}^2=\\cv{\\pi}\\ \\Rightarrow\\ \\cf{A}=\\sqrt{\\pi}\\approx1.7724538509',
          say: ['同一座山，两种切法，体积必须一样：$A\\cdot A=\\pi$。', [0.42, '面积是正数，所以 $A=\\sqrt\\pi$。'], [0.6, '钟形曲线下的面积：$1.7724538509\\ldots$']] },
      ],
      draw(p, A) {
        const c = Theme.c, v = view(A), g = grow(A);
        const cam = cam3(p, v.yaw, v.pitch, 1 + (SQRTPI - 1) * g, A.e('slices', 0, 0.14) * (1 - A.e('slices', 0.9, 1)));
        P0 = p; CAM = cam;
        const end = A.e('sqrtpi', 0.3, 0.5);          // 结尾：除了中间那一片，其余淡去

        /* 坐标轴 */
        axes(p, cam, A.e('curve', 0, 0.15) * (1 - 0.7 * end), A.e('curve', 0.5, 0.9), 1 - A.e('stack', 0.22, 0.32));

        /* 一、平面上的钟形曲线与它下面的面积 */
        const spun = A.reached('spin') ? A.e('spin', 0, 0.12) : 0;
        if (spun < 1) {
          const to = A.reached('spin') ? RM : U.lerp(-RM, RM, A.e('curve', 0, 0.3, U.sine));
          const pts = [];
          for (let i = 0; i <= 120; i++) { const x = -RM + (to + RM) * i / 120; pts.push([x, 0, bell(x)]); }
          const fa = (A.reached('spin') ? 1 : A.e('curve', 0.16, 0.36)) * (1 - spun);
          if (fa > 0) V2.poly3(p, cam, pts.concat([[to, 0, 0], [-RM, 0, 0]]), { fill: c.blue, fillAlpha: 0.22 * fa });
          if (A.reached('spin')) V2.line3(p, cam, pts.filter(q => q[0] <= 1e-9), { color: c.blue, width: 2.6, alpha: 1 - spun });
          else if (to > -RM + 0.01) V2.line3(p, cam, pts, { color: c.blue, width: 2.6 });
          const la = A.e('curve', 0.22, 0.36) * (1 - A.e('curve', 0.5, 0.62));
          if (la > 0) { const q = cam.P(0, 0, 0.36); p.texPx('aq', '\\cf{A}=\\ ?', q[0], q[1], { size: 22, alpha: la }); }
        }

        /* 二、绕竖直轴转成一座山 */
        if (A.reached('spin')) {
          const th = TAU * A.e('spin', 0.1, 0.72);
          let ma = 1;
          if (A.reached('shells')) ma = 1 - 0.78 * A.e('shells', 0, 0.14);
          if (A.reached('slices')) ma = 0.22 * (1 - A.e('slices', 0, 0.12));
          mesh(p, cam, th, ma);
          const ga = A.past('spin') ? 0 : 1 - A.e('spin', 0.86, 1);
          if (ga > 0) {
            const gen = [];
            for (let i = 0; i <= 60; i++) { const r = RM * i / 60; gen.push([r * Math.cos(th), r * Math.sin(th), bell(r)]); }
            V2.poly3(p, cam, gen.concat([[RM * Math.cos(th), RM * Math.sin(th), 0], [0, 0, 0]]), { fill: c.blue, fillAlpha: 0.16 * ga });
            V2.line3(p, cam, gen, { color: c.blue, width: 2.6, alpha: ga });
          }
          const fz = A.e('spin', 0.72, 0.84) * (1 - A.e('shells', 0, 0.1));
          if (fz > 0) p.texPx('zf', '\\cf{z=\\e^{-x^2}\\cdot\\e^{-y^2}}', p.W - 18, 74, { ax: 1, ay: 0, size: 18, alpha: fz });
        }

        /* 三、剥壳 */
        if (A.reached('shells') && !A.past('slices')) {
          const fade = 1 - A.e('slices', 0, 0.12), rf = shellR(A);
          if (fade > 0 && rf > 0.001) p.group(fade, () => shells(p, cam, rf));
          const hA = A.vis('shells', 'shells', 0.6, 0.6) * (A.e('shells', 0.1, 0.2));
          if (hA > 0) {
            const r = shellRead(A), V = Math.PI * (1 - Math.exp(-r * r));
            Film.hud(p, [['半径 r', U.fmt(r, 2, { fixed: true }), 'gold'], ['体积 V(r)', U.fmt(V, 5, { fixed: true }) + (r > 3.9 ? '  ≈ π' : ''), 'violet']], { row: true, gap: hudGap(p, 2), alpha: hA });
          }
        }

        /* 四、切片：刀口后面的薄片叠成实心，前面的只剩虚线 */
        if (A.reached('slices')) {
          const sa = A.e('slices', 0.03, 0.15);
          const sweeping = !A.past('slices');
          const yc = sweeping ? cutY(A) : -Infinity;
          const d = y => cam.P(0, y, 0)[2];
          const dc = isFinite(yc) ? d(yc) : Infinity;
          const solid = YS.filter(y => d(y) < dc - 1e-9).sort((a, b) => d(a) - d(b));
          const ghost = YS.filter(y => d(y) >= dc - 1e-9);
          solid.forEach((y, i) => {
            const mid = Math.abs(y) < 1e-9, keep = mid ? 1 : 1 - end;
            sheet(p, cam, y, {
              mask: 0.95 * sa * keep, fill: c.blue, fillAlpha: (mid ? 0.07 + 0.22 * end : 0.07) * sa * keep,
              color: c.blue, alpha: Math.min(1, ((0.3 + 0.42 * (i + 1) / solid.length) * keep + (mid ? end : 0)) * sa),
              width: mid ? 1.1 + 1.5 * end : 1.1, glow: mid && end > 0.5,
            });
          });
          if (sweeping && Math.abs(yc) < RM - 0.08) {
            const k = Math.exp(-yc * yc), w0 = Math.sqrt(RM * RM - yc * yc);
            sheet(p, cam, yc, { mask: 0.9 * sa, fill: c.blue, fillAlpha: 0.32 * sa, color: c.blue, width: 2.6, alpha: sa });
            const ra = sa * (1 - U.smooth((Math.abs(yc) - 1.25) / 0.3));       // 太远的那几片，虚线参照淡去
            if (ra > 0.01) {
              const ref = [];
              for (let i = 0; i <= 64; i++) { const x = -w0 + 2 * w0 * i / 64; ref.push([x, yc, Math.exp(-x * x)]); }
              V2.line3(p, cam, ref, { color: c.ink2, width: 1.3, dash: [5, 5], alpha: 0.8 * ra });
              if (1 - k > 0.05) {
                V2.line3(p, cam, [[0, yc, 1], [0, yc, k + 0.015]], { color: c.accent, width: 1.8, alpha: ra });
                head(p, cam.P(0, yc, 1), cam.P(0, yc, k + 0.015), c.accent, ra, 8);
              }
              if (1 - k > 0.14) { const q = cam.P(0, yc, (1 + k) / 2); p.texPx('shrink', '\\times\\e^{-y^2}', q[0] + 10, q[1], { ax: 0, color: 'accent', size: 15, bg: true, alpha: ra }); }
            }
            V2.line3(p, cam, [[-w0, yc, 0], [w0, yc, 0]], { color: c.accent, width: 2, alpha: 0.9 * sa });
          }
          ghost.forEach(y => sheet(p, cam, y, { color: c.blue, alpha: 0.18 * sa, width: 1, glow: false }));
          const hA = sweeping ? A.e('slices', 0.12, 0.2) * (1 - A.e('slices', 0.92, 1)) : 0;
          if (hA > 0) {
            const yy = U.clamp(yc, -RM, RM), k = Math.exp(-yy * yy);
            Film.hud(p, [['刀口 y', U.fmt(yy, 2, { fixed: true }), 'gold'], ['压低倍数', U.fmt(k, 3, { fixed: true })], ['截面积', 'A × ' + U.fmt(k, 3, { fixed: true }), 'blue']], { row: true, gap: hudGap(p, 3), alpha: hA });
          }
        }

        /* 五、侧过来看：截面积 A·e^{-y²} 排成一排，扫过去累加成体积 */
        const ba = A.e('stack', 0.28, 0.38) * (1 - A.e('sqrtpi', 0.14, 0.28));
        if (ba > 0) {
          const sc = 1 + (SQRTPI - 1) * g, sw = sweep(A), yRead = U.lerp(-3.6, 3.6, sw), yLine = U.clamp(yRead, -RM, RM);
          const swept = A.reached('stack') && sw > 0;
          for (const y of YS) {
            const h = Math.exp(-y * y) * sc, done = swept && y + 0.1 <= yRead + 1e-9;
            V2.poly3(p, cam, [[0, y - 0.1, 0], [0, y + 0.1, 0], [0, y + 0.1, h], [0, y - 0.1, h]], { fill: done ? c.violet : c.blue, fillAlpha: (done ? 0.34 : 0.22) * ba, color: c.gold, width: 1, alpha: 0.75 * ba, glow: false });
          }
          const curve = k => { const pts = []; for (let i = 0; i <= 80; i++) { const y = -RM + 2 * RM * i / 80; pts.push([0, y, k * Math.exp(-y * y)]); } return pts; };
          V2.line3(p, cam, curve(1), { color: c.ink2, width: 1.3, dash: [5, 5], alpha: 0.75 * ba });
          if (g > 0.02) {
            V2.line3(p, cam, curve(sc), { color: c.blue, width: 2.4, alpha: ba });
            const q1 = cam.P(0, 0.95, sc * bell(0.95));
            p.texPx('lA', '\\cf{A\\,\\e^{-y^2}}', q1[0] + 10, q1[1] - 6, { ax: 0, ay: 1, size: 16, alpha: ba * U.smooth((g - 0.3) / 0.4) });
          }
          const q2 = cam.P(0, -1.3, bell(1.3));
          p.texPx('lb', '\\e^{-y^2}', q2[0] - 10, q2[1] + 4, { ax: 1, ay: 0, color: 'muted', size: 15, alpha: ba * (1 - A.e('stack', 0.5, 0.6)) });
          if (sw > 0 && sw < 1) {
            const h = Math.exp(-yLine * yLine) * sc;
            V2.line3(p, cam, [[0, yLine, 0], [0, yLine, h + 0.14]], { color: c.accent, width: 1.8, alpha: ba });
          }
          const hA = A.e('stack', 0.58, 0.64) * (1 - A.e('sqrtpi', 0, 0.12));
          if (hA > 0) {
            const I = upTo(yRead);
            Film.hud(p, [['扫到 y', yRead > 3.55 ? '∞' : U.fmt(yRead, 2, { fixed: true }), 'gold'], ['体积（累加）', 'A × ' + U.fmt(I, 4, { fixed: true }), 'violet']], { row: true, gap: hudGap(p, 2), alpha: hA });
          }
          const fa = A.e('stack', 0.94, 1) * (1 - A.e('sqrtpi', 0, 0.14));
          if (fa > 0) p.texPx('vaa', '\\cv{V}=\\cf{A}\\cdot\\cf{A}', p.W - 18, 74, { ax: 1, ay: 0, size: 20, alpha: fa });
        }

        /* 六、A² = π：数字一位一位亮起 */
        if (A.reached('sqrtpi')) {
          const f1 = A.e('sqrtpi', 0.3, 0.42), f2 = A.e('sqrtpi', 0.42, 0.54);
          p.texPx('e1', '\\cf{A}^2=\\cv{\\pi}', p.W * 0.2, Math.max(70, p.H * 0.24), { size: 24, alpha: f1 });
          p.texPx('e2', '\\cf{A}=\\sqrt{\\pi}', p.W * 0.8, Math.max(70, p.H * 0.24), { size: 24, alpha: f2 });
          const base = cam.P(0, 0, 0), fs = Math.round(U.clamp(p.W / 24, 14, 26));
          p.ctx.font = '500 ' + fs + 'px ' + Plot.FONTS.MONO;
          const cw = p.ctx.measureText('0').width, x0 = base[0] - cw * DIGITS.length / 2, y = Math.min(p.H - fs, base[1] + fs * 1.6);
          const t = A.p('sqrtpi');
          for (let i = 0; i < DIGITS.length; i++) {
            const a = U.smooth((t - 0.56 - i * 0.03) / 0.05);
            if (a > 0) p.labelPx(DIGITS[i], x0 + cw * (i + 0.5), y, { mono: true, size: fs, align: 'center', color: i < 1 || DIGITS[i] === '.' ? c.ink : c.blue, alpha: a });
          }
        }
      },
      handles: [
        { param: 'r', color: 'gold',
          hidden: A => !CAM || !A.on('shells') || A.p('shells') < 0.14 || A.p('shells') > 0.97,
          get: A => { const r = shellR(A), th = -CAM.yaw, q = CAM.P(r * Math.cos(th), r * Math.sin(th), 0); return [P0.ix(q[0]), P0.iy(q[1])]; },
          set: (x, y, A) => { const th = -CAM.yaw, t = along(CAM, [0, 0, 0], [Math.cos(th), Math.sin(th), 0], P0.X(x), P0.Y(y)); return U.clamp(t == null ? shellR(A) : t, 0.05, RM); } },
        { param: 'y', color: 'gold',
          hidden: A => !CAM || !A.on('slices') || A.p('slices') < 0.16 || A.p('slices') > 0.9,
          get: A => { const q = CAM.P(0, cutY(A), 0); return [P0.ix(q[0]), P0.iy(q[1])]; },
          set: (x, y, A) => { const t = along(CAM, [0, 0, 0], [0, 1, 0], P0.X(x), P0.Y(y)); return U.clamp(t == null ? cutY(A) : t, -2.1, 2.1); } },
      ],
    },
  });
})();
