/* =========================================================
   长镜头 · 卷二第五章 —— 切片与壳层
   花瓶切成圆盘（n = 4 → 64，和收敛到 2.09π²）
   → 换一根轴：钟形山里一层套一层的圆柱壳
   → 取出一层，剪开、摊平成 2πr × h(r) × dr 的薄板
   → 从中心往外一层层加起来：V(R) = π(1 − e^{−R²})
   → R 越来越大：1.9859、3.0841、3.1412……逼近 π（第六章的伏笔）
   画面是时间的纯函数；三维小工具来自第五章（Book.byId('volume').kit）。
   ========================================================= */
(function () {
  'use strict';
  const ch = Book.byId('volume');
  const K = ch && ch.kit;
  if (!K) { console.warn('g5-volume：找不到第五章的三维小工具'); return; }
  const { ring, cyl, revX, camFit, axis3, nest, unroll, trace, line, paint, facing, lowR, bell, VB, VASE } = K;
  const TAU = Math.PI * 2;
  const D = { disks: 15, shells: 13, unroll: 16, peel: 16, limit: 14 };
  const T_UN0 = D.disks + D.shells, T_UN1 = T_UN0 + D.unroll;
  const NS = [4, 8, 16, 32, 64], LV = 2.16;           // 圆盘数一次次翻倍，每级停留 LV 秒
  const VL = (VASE.b - VASE.a) / 2, vr = x => VASE.r(x + VL);   // 花瓶以中点为原点
  const RM = 2.2, DRS = 0.275, KS = 2, RS = (KS + 0.5) * DRS;    // 山的半径；八层壳；被摊开的是第三层
  /** 镜头一直缓缓转动（避开正侧面），只在摊开那一步停住，让薄板斜对着观者 */
  const Y0 = -0.95, OMEGA = 0.03;
  const yawAt = A => Y0 + OMEGA * (A.T - U.clamp(A.T - T_UN0, 0, T_UN1 - T_UN0));
  const TH0 = facing(V2.cam({ yaw: Y0 + OMEGA * T_UN0, pitch: 0.3 }), 'z').phi - 0.45;

  function camera(p, A) {
    const k = A.reached('shells') ? A.e('shells', 0, 0.22) : 0;           // 花瓶 → 山
    const back = A.reached('peel') ? A.e('peel', 0, 0.2) : 0;               // 薄板收起，镜头回到山的中央
    const z = A.reached('limit') ? A.e('limit', 0.05, 0.8, U.sine) : 0;     // 拉远
    const hw = U.lerp(U.lerp(3.95, 3.3, k), 4.95, z), hh = U.lerp(U.lerp(2.3, 1.72, k), 2.3, z);
    const aim = [0.55 * Math.cos(TH0) * (1 - back) * k, 0.55 * Math.sin(TH0) * (1 - back) * k, U.lerp(0.45, 0.36, back) * k];
    return camFit(p, { yaw: yawAt(A), pitch: U.lerp(0.32, 0.3, k) }, [hw, hh], aim, [-0.07 * p.W * back, 0]);
  }

  /* ---------- 第一步：花瓶切成圆盘 ---------- */
  function drawVase(p, cam, A, c) {
    const t = Math.min(A.sec('disks'), D.disks), cc = p.ctx;
    const drawn = U.smooth(t / 1.6), sweep = U.smooth((t - 1.4) / 2.6);
    axis3(p, cam, [-VL - 0.9, 0, 0], [VL + 1.1, 0, 0], { alpha: 0.7 });
    if (sweep > 0) revX(p, cam, vr, -VL, VL, { rings: 12, spokes: 18, alpha: 0.5, sweep, pass: 'back' });
    const xe = -VL + 2 * VL * drawn, prof = [];
    for (let i = 0; i <= 90; i++) { const x = -VL + (xe + VL) * i / 90; prof.push([x, 0, vr(x)]); }
    if (drawn > 0.01) { cc.beginPath(); trace(p, cam, [[-VL, 0, 0]].concat(prof, [[xe, 0, 0]])); cc.closePath(); paint(p, c.blue, 0.07); }
    const td = t - 4.2;
    let n = 0, sum = 0;
    if (td > 0) {
      const lv = Math.min(NS.length - 1, Math.floor(td / LV)), local = td - lv * LV;
      n = NS[lv];
      const split = lv === 0 ? 1 : U.smooth(local / 0.6), dx = 2 * VL / n;   // 上一级的每片一分为二，各自长到自己的内接半径
      const order = U.range(n);
      if (cam.P(1, 0, 0)[2] < cam.P(0, 0, 0)[2]) order.reverse();
      const lw = n <= 16 ? 1.1 : n <= 32 ? 0.8 : 0.6, la = n <= 16 ? 0.9 : n <= 32 ? 0.6 : 0.42;
      p.group(U.smooth(td / 0.6), () => order.forEach(i => {
        const x0 = -VL + i * dx, j = Math.floor(i / 2), own = lowR(vr, x0, x0 + dx), par = lowR(vr, -VL + j * 2 * dx, -VL + (j + 1) * 2 * dx);
        cyl(p, cam, 'x', x0, x0 + dx, U.lerp(par, own, split), { color: c.gold, width: lw, alpha: la, fill: c.blue, fillAlpha: Math.min(0.09, 0.5 / n), faceAlpha: Math.min(0.14, 0.7 / n) });
      }));
      for (let i = 0; i < n; i++) { const r = lowR(vr, -VL + i * dx, -VL + (i + 1) * dx); sum += Math.PI * r * r * dx; }
    }
    if (prof.length > 1) { cc.beginPath(); trace(p, cam, prof); line(p, c.blue, 2.4, 1, { glow: true }); }
    if (sweep > 0) revX(p, cam, vr, -VL, VL, { rings: 12, spokes: 18, alpha: 0.5, sweep, pass: 'front', sil: true });
    const lx = -VL * 0.45, q = cam.P(lx, 0, vr(lx));
    p.texPx('vf', '\\cf{y=1+0.3\\sin x}', q[0], q[1] - 14, { ay: 1, size: 14, alpha: U.smooth((t - 0.8) / 0.8) * (1 - U.smooth((t - 4.4) / 0.8)) });
    if (n) Film.hud(p, [['圆盘数 n', String(n), 'gold'], ['内接圆盘之和', sum.toFixed(4), 'violet'], ['精确值 2.09π²', VASE.exact.toFixed(4)]], { alpha: U.smooth(td / 0.6), row: true, gap: 150 });
  }

  /* ---------- V(R) 的小图（右下角） ---------- */
  function graph(p, Rp, alpha, c) {
    const gw = Math.min(210, p.W * 0.32), gh = Math.min(100, p.H * 0.24);
    const x0 = p.W - gw - 18, y0 = p.H - 24;
    const X = r => x0 + r / 4 * gw, Y = v => y0 - v / 3.5 * gh, R = Math.min(Rp, 4);
    p.px(g => {
      g.globalAlpha = alpha * p.ga;
      g.strokeStyle = c.axis; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + gw, y0); g.moveTo(x0, y0); g.lineTo(x0, y0 - gh); g.stroke();
      g.setLineDash([4, 4]); g.strokeStyle = Theme.a('ink', 0.45);
      g.beginPath(); g.moveTo(x0, Y(Math.PI)); g.lineTo(x0 + gw, Y(Math.PI)); g.stroke();
      g.setLineDash([]);
      g.strokeStyle = Theme.a('violet', 0.25); g.lineWidth = 1.2;
      g.beginPath();
      for (let i = 0; i <= 80; i++) { const r = 4 * i / 80; if (i) g.lineTo(X(r), Y(VB(r))); else g.moveTo(X(r), Y(VB(r))); }
      g.stroke();
      g.strokeStyle = c.violet; g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i <= 80; i++) { const r = R * i / 80; if (i) g.lineTo(X(r), Y(VB(r))); else g.moveTo(X(r), Y(VB(r))); }
      g.stroke();
      g.fillStyle = c.violet;
      g.beginPath(); g.arc(X(R), Y(VB(R)), 3.5, 0, TAU); g.fill();
    });
    p.labelPx('π', x0 - 6, Y(Math.PI), { align: 'right', size: 13, num: true, color: c.ink2, alpha });
    p.labelPx('V(R)', x0 + 6, y0 - gh - 3, { size: 11, color: c.violet, alpha, base: 'bottom' });
    p.labelPx('R', x0 + gw, y0 + 9, { align: 'right', size: 12, math: true, color: c.gold, alpha });
    [1, 2, 3].forEach(r => p.labelPx(String(r), X(r), y0 + 9, { align: 'center', size: 10, num: true, color: c.muted, alpha }));
  }

  /* ---------- 第二步起：钟形山 ---------- */
  function drawMountain(p, cam, A, c) {
    const grow = A.e('shells', 0.08, 0.42);
    const z = A.reached('limit') ? A.e('limit', 0.05, 0.8, U.sine) : 0;
    const Rmax = U.lerp(RM, 3.8, z);
    const peelOn = A.reached('peel');
    const gone = peelOn ? A.e('peel', 0, 0.12) : 0;                   // 八层壳与薄板退场
    const Rp = !peelOn ? 0 : A.reached('limit') ? U.lerp(RM, 3.6, z) : RM * A.e('peel', 0.14, 0.92, U.sine);
    ring(p, cam, 'z', 0, Math.max(0.02, Rmax * grow), { color: c.axis, alpha: 0.4 });
    if (peelOn) {
      if (Rp > 0.01) ring(p, cam, 'z', 0, Rp, { color: c.violet, width: 1.3, alpha: 0.9, fill: c.violet, fillAlpha: 0.12 });
      V2.revolveZ(p, cam, bell, Rmax, { rFrom: Math.min(Rp, Rmax - 0.01), rings: 8, spokes: 32, alpha: 0.24 + 0.18 * (1 - gone) });
    } else if (grow > 0.01) V2.revolveZ(p, cam, bell, RM * grow, { rings: 9, spokes: 32, alpha: 0.42 });
    axis3(p, cam, [0, 0, 0], [0, 0, 1.4], { alpha: 0.5 });
    // 八层壳，一层套一层
    if (gone < 1) {
      const dim = A.reached('unroll') ? 1 - 0.7 * A.e('unroll', 0, 0.12) : 1;
      const list = [];
      for (let k = 0; k < 8; k++) {
        let ap = A.reached('unroll') ? 1 : A.e('shells', 0.42 + k * 0.065, 0.5 + k * 0.065);
        if (k === KS && A.reached('unroll')) ap *= 1 - A.e('unroll', 0, 0.1);
        else ap *= dim;
        ap *= 1 - gone;
        if (ap > 0.01) list.push({ r1: (k + 1) * DRS, h: bell((k + 0.5) * DRS), k, ap });
      }
      nest(p, cam, list, s => ({ color: c.gold, width: 1, alpha: 0.8 * s.ap, fill: c.blue, fillAlpha: 0.06 * s.ap, faceAlpha: 0.08 * s.ap, inner: s.r1 - DRS }));
    }
    // 取出一层，剪开、摊平
    if (A.reached('unroll') && gone < 1) {
      const u = A.e('unroll', 0.12, 0.62, U.sine);
      p.group(A.e('unroll', 0, 0.1) * (1 - gone), () => {
        const lab = unroll(p, cam, RS, bell(RS), DRS, u, { th0: TH0, off: 1.35 * u, color: c.accent, fill: c.blue, band: c.gold });
        const la = A.e('unroll', 0.62, 0.74);
        if (la > 0) {
          p.texPx('len', '2\\pi\\cx{r}', lab.bottom[0], lab.bottom[1] + 10, { ay: 0, size: 16, alpha: la });
          p.texPx('ht', '\\cf{h(r)}', lab.side[0] + 10, lab.side[1], { ax: 0, size: 16, alpha: la });
          p.texPx('th', '\\cx{dr}', lab.top[0], lab.top[1] - 10, { ay: 1, size: 15, alpha: la });
          Film.hud(p, [['r', RS.toFixed(3), 'gold'], ['h(r) = e^(−r²)', bell(RS).toFixed(4), 'blue'], ['2πr · h(r) · dr', (2 * Math.PI * RS * bell(RS) * DRS).toFixed(4), 'accent']], { alpha: la, row: true, gap: 150 });
        }
      });
    }
    // 从中心往外，一层层加起来
    if (peelOn) {
      const pa = A.e('peel', 0.08, 0.2), dr = 0.1375, list = [];
      for (let i = 0; i * dr < Rp - 1e-6; i++) { const r0 = i * dr, r1 = Math.min((i + 1) * dr, Rp); list.push({ r0, r1, h: bell((r0 + r1) / 2), i }); }
      const nl = list.length;
      p.group(pa, () => nest(p, cam, list, s => {
        const last = s.i === nl - 1;
        return { color: last ? c.accent : c.gold, width: last ? 1.5 : 0.8, alpha: last ? 1 : 0.45, fill: c.blue, fillAlpha: last ? 0.14 : 0.04, faceAlpha: last ? 0.2 : 0.06, inner: s.r0 };
      }));
      if (Rp > 0.02) V2.revolveZ(p, cam, bell, Rp, { rings: 6, spokes: 32, alpha: 0.55 * pa });
      graph(p, Rp, pa, c);
      const V = VB(Rp);
      Film.hud(p, [['R', Rp.toFixed(2), 'gold'], ['V(R)', V.toFixed(4), 'violet'], ['π − V(R)', U.sig(Math.PI - V, 3), 'accent']], { alpha: pa, row: true, gap: 140 });
      const marks = [1, 2, 3].filter(r => Rp >= r - 1e-9).map(r => ['V(' + r + ')', VB(r).toFixed(4), 'violet']);
      if (A.reached('limit')) marks.push(['π', Math.PI.toFixed(4), 'ink']);
      if (marks.length) Film.hud(p, marks, { alpha: pa, right: true });
    }
  }

  Book.film('volume', {
    after: 'shells', id: 'film', title: '长镜头：切片与壳层',
    intro: [
      '这一幕是一段**长镜头**：从切圆盘到剥壳，再到钟形山的体积，一口气看完。',
      '它会自己播放。可以随时点击画面暂停，拖动时间轴来回看，或者点下面任意一步直接跳过去。',
    ],
    outro: [
      '圆盘和圆柱壳是同一个想法的两种切法：把立体切成许多薄片，每一片近似一个简单的立体，加起来再取极限。颜色始终不变：{f|蓝}是截面与壳高，{x|金}是 $dx$、$dr$ 与半径，{v|紫}是累积的体积，{t|朱}是正在看的那一层。',
    ],
    film: {
      title: '切片与壳层',
      aspect: 0.66,
      legend: [['blue', '截面 · 壳高'], ['gold', '$dx$ · $dr$'], ['violet', '体积'], ['accent', '这一层']],
      steps: [
        { id: 'disks', dur: D.disks, title: '切成圆盘', tex: '\\cv{V}\\approx\\sum\\pi\\,\\cf{f(x_i)}^2\\,\\cx{\\Delta x}',
          say: ['一条曲线绕 $x$ 轴转一圈，转出一只花瓶。', '把它切成薄圆盘，每一片都藏在花瓶里面：体积约是 $\\pi f(x)^2\\,\\Delta x$。', [0.55, '圆盘越切越薄，体积之和从下面一步步逼近 $2.09\\pi^2$。']] },
        { id: 'shells', dur: D.shells, title: '换一根轴：圆柱壳', tex: '\\text{一层壳：半径 }\\cx{r}\\text{，高 }\\cf{h(r)}\\text{，厚 }\\cx{dr}',
          say: ['同一种思路，换一根轴：钟形曲线绕竖直轴转一圈，成了一座山。', [0.4, '这回不横着切，而是像年轮那样，一层套一层地剥：每一层都是薄薄的圆柱壳。']] },
        { id: 'unroll', dur: D.unroll, title: '剪开、摊平', tex: '\\cv{dV}\\approx2\\pi\\cx{r}\\cdot\\cf{h(r)}\\cdot\\cx{dr}',
          say: ['取出其中一层。', [0.12, '沿竖直方向剪开，慢慢摊平……'], [0.62, '它成了一块薄板：长 $2\\pi r$，高 $h(r)$，厚 $dr$。']] },
        { id: 'peel', dur: D.peel, title: '一层一层加起来', tex: '\\cv{V(R)}=\\int_0^R2\\pi r\\,\\mathrm e^{-r^2}dr=\\pi\\big(1-\\mathrm e^{-R^2}\\big)',
          say: ['从山顶正下方开始，一层一层往外加。', [0.35, '紫色是已经算进来的体积；右下角描出 $V(R)$ 随 $R$ 的变化。'], [0.7, '换元 $u=r^2$，一步积出：$V(R)=\\pi(1-\\mathrm e^{-R^2})$。']] },
        { id: 'limit', dur: D.limit, title: '越来越接近 π', tex: '\\cv{V(R)}\\;\\to\\;\\pi\\quad(R\\to\\infty)',
          say: ['$R=1$：1.9859；$R=2$：3.0841；$R=3$：3.1412……', [0.4, '外面的山几乎贴着地面，体积越来越接近 $\\pi$。'], [0.72, '可这座山一直延伸到无穷远——"整座山的体积"究竟是什么意思？下一章回答。']] },
      ],
      draw(p, A) {
        const c = Theme.c, cam = camera(p, A);
        const a1 = A.reached('shells') ? 1 - A.e('shells', 0, 0.16) : 1;
        if (a1 > 0.002) p.group(a1, () => drawVase(p, cam, A, c));
        const a2 = A.reached('shells') ? A.e('shells', 0.06, 0.24) : 0;
        if (a2 > 0.002) p.group(a2, () => drawMountain(p, cam, A, c));
      },
    },
  });
})();
