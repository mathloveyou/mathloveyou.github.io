/* =========================================================
   长镜头 · 附卷第八章 —— 所有的幻方（插在 allsquares 之后，约 68 秒）
   左：(c, a, b) 空间（x = a、y = b、z = c），一个点沿闭合曲线漂移（与封面 js/v4/volume.js 同一条曲线）；
   右：这个点对应的 3×3 数阵，九个数一直在变，八条线的和始终相等；
   下：c·J + a·M_a + b·M_b 三个基幻方与系数 → 八条线一条条扫过（只有 J 贡献幻和）
   → 点被拉到 (5, 3, 1)：洛书 → 沿 c = 5 平面上的圆 a² + b² = 10 走一圈，经过 8 个整数点：8 个正规幻方。
   画面是时间的纯函数；数阵、坐标与 8 个对称的坐标全部由 LA.MAGIC、LA.inSpan 实时算出。
   画数阵的小工具来自 c8-magic.js 的 window.Z4Magic。
   ========================================================= */
(function () {
  'use strict';
  const Z = window.Z4Magic;
  if (!Z || !window.LA || !LA.MAGIC) return;
  const MG = LA.MAGIC, TAU = Math.PI * 2;
  const LO = MG.LOSHU, LOF = LO.flat();
  const LO_C = Z.coord3(LOF).c;                          // 洛书的坐标 (5, 3, 1)
  const RAD = Math.hypot(LO_C[1], LO_C[2]);              // √10
  const ANG0 = Math.atan2(LO_C[2], LO_C[1]);
  const BASIS = MG.basis3.map(b => b.flat());
  /** 与封面同一条闭合曲线 */
  const curve = s => [5 + 2.2 * Math.sin(s + 0.4), 3 + 2.6 * Math.sin(2 * s + 1.1), 1 + 2.4 * Math.cos(3 * s + 0.2)];
  const S0 = 0.25, SPEED = TAU / 44;
  /** 洛书的 8 个对称：在 (a, b) 平面上按角度排好，从洛书出发 */
  const EIGHT = Z.SYMS.map(([name, f]) => {
    const M = f(LO), cab = Z.coord3(M.flat()).c;
    return { name, f: M.flat(), cab, ang: ((Math.atan2(cab[2], cab[1]) - ANG0) % TAU + TAU + 1e-9) % TAU };
  }).sort((p, q) => p.ang - q.ang);
  const BOX = [];
  [-4.2, 5.8].forEach(x => [-4.2, 4.6].forEach(y => [0, 8.2].forEach(z => BOX.push([x, y, z]))));
  /** 正交投影相机：把场景的包围盒放进区域 R（像素） */
  function fit(view, R) {
    const c1 = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: 1, cx: 0, cy: 0 });
    const ps = BOX.map(q => c1.P(q[0], q[1], q[2]));
    const xs = ps.map(q => q[0]), ys = ps.map(q => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const sc = Math.max(1, Math.min((R.x1 - R.x0) / (x1 - x0), (R.y1 - R.y0) / (y1 - y0)));
    return LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: (R.x0 + R.x1) / 2 - sc * (x0 + x1) / 2, cy: (R.y0 + R.y1) / 2 - sc * (y0 + y1) / 2 });
  }
  /** 第 5 步走到哪里：u ∈ [0, 1]，每个整数点停一会儿 */
  function tour(A) {
    const u = A.p('eight', 0.03, 0.92), k = Math.min(7, Math.floor(u * 8)), loc = u * 8 - k;
    const a0 = EIGHT[k].ang, a1 = k < 7 ? EIGHT[k + 1].ang : TAU;
    const th = ANG0 + (u >= 1 ? TAU : a0 + (a1 - a0) * U.smoother((loc - 0.45) / 0.55));
    return { u, k: u >= 1 ? 7 : k, seen: u >= 1 ? 8 : k + 1, hold: u >= 1 || loc < 0.45, th };
  }
  /** 此刻的 (c, a, b) */
  function cabAt(A) {
    if (A.reached('eight')) { const t = tour(A); return [LO_C[0], RAD * Math.cos(t.th), RAD * Math.sin(t.th)]; }
    const free = curve(S0 + SPEED * A.T);
    const pull = A.reached('loshu') ? A.e('loshu', 0, 0.42, U.smoother) : 0;
    return free.map((v, i) => v + (LO_C[i] - v) * pull);
  }
  const ip = v => Math.abs(v - Math.round(v)) < 1e-6;

  Book.film('magic', {
    after: 'allsquares', id: 'film', title: '长镜头：所有的幻方',
    intro: [
      '这段**长镜头**把前两幕连起来：一个 3×3 数阵在幻方空间里漂移（和封面同一条曲线），三个基幻方站在三条坐标轴上；九个数一直在变，八条线的和始终相等。经过 $(5,3,1)$ 时它停下——洛书；最后，洛书转一转、翻一翻，变出 8 个。',
    ],
    outro: [
      '8 个正规幻方都在 $c=5$ 这张平面上、落在圆 $a^2+b^2=10$ 上：正方形的 8 个对称，在 $(a,b)$ 平面上也是转 $90^\\circ$ 和翻转（第七章）。下一幕证明：用 1 到 9，只有这 8 个。',
    ],
    film: {
      title: '所有的幻方',
      aspect: 0.64,
      legend: [['gold', '幻方 · $(c,a,b)$'], ['blue', '$c$：常数部分 $J$'], ['green', '$a,b$：零和部分']],
      plot: { grid: false, axes: false },
      steps: [
        { id: 'drift', dur: 14, title: '九个数都在变', tex: '\\cx M=\\begin{bmatrix}c-b&c+a+b&c-a\\\\c-a+b&c&c+a-b\\\\c+a&c-a-b&c+b\\end{bmatrix}',
          say: ['一个 3×3 数阵在幻方空间里漂移：三个参数 $(c,a,b)$ 沿一条闭合的曲线走——和封面是同一条。', '九个数都在变，可八条线（三行、三列、两条对角线）的和始终相同。', '左边是 $(c,a,b)$ 空间：每一个点，就是一个幻方。'] },
        { id: 'basis', dur: 15, title: '三条坐标轴，三个基幻方', tex: '\\cx M=\\ck{c}\\,J+\\ci{a}\\,M_a+\\ci{b}\\,M_b',
          say: ['三条坐标轴上各站着一个基幻方：全 1 的 $J$，和两个零和幻方 $M_a$、$M_b$。', '点的三个坐标，就是三个基幻方前面的系数——下面这个加法，每一刻都成立。', '三个数说清一个幻方：这个空间是 3 维的。'] },
        { id: 'sums', dur: 12, title: '幻和只来自 J', tex: '\\text{每条线的和}=3\\ck{c}+0\\cdot\\ci{a}+0\\cdot\\ci{b}',
          say: ['八条线一条条扫过：$J$ 的每条线和是 3，$M_a$、$M_b$ 的每条线和是 0。', '所以不管 $a$、$b$ 怎么变，每条线的和都是 $3c$——幻和只由 $c$ 决定。', '常数幻方 ⊕ 零和幻方：$1+2=3$（第五章）。'] },
        { id: 'loshu', dur: 12, title: '停在 (5, 3, 1)：洛书', tex: Z.tup(LO_C).replace(/−/g, '-') + '\\;\\Rightarrow\\;' + Z.texSq(LO, '\\cx'),
          say: ['曲线经过 $(5,3,1)$ 附近时，点被拉了过去，停下。', '九个数变成 1 到 9 的整数，八条线一齐亮起 15——洛书。', '它在这组基下的坐标是 $(5,3,1)$。'] },
        { id: 'eight', dur: 15, title: '转一转、翻一翻：8 个', tex: '(5,\\pm3,\\pm1),\\quad(5,\\pm1,\\pm3)',
          say: ['把洛书转一转、翻一翻：点在 $c=5$ 这张平面上，沿着圆 $a^2+b^2=10$ 走。', '每到一个整数点，九个数又是 1 到 9：一共 8 个，正是正方形的 8 个对称。', '用 1 到 9 能填出的幻方，就是这 8 个。'] },
      ],
      draw(p, A) {
        const c = Theme.c, Wd = p.W, Ht = p.H;
        const cab = cabAt(A), M = Z.lucasF(cab[0], cab[1], cab[2]);
        const exact = cab.every(ip);
        const R3 = { x0: 8, x1: Wd * 0.5, y0: 58, y1: Ht * 0.72 };
        const view = { yaw: -0.62 + 0.22 * Math.sin(A.T / A.total * TAU), pitch: 0.34 + 0.46 * (A.reached('eight') ? A.e('eight', 0, 0.16) : 0) };   // 第 5 步抬高视角，看清 c = 5 的平面
        const cam = fit(view, R3);
        const P = q => cam.P(q[0], q[1], q[2]);
        const at = q => [q[1], q[2], q[0]];               // (c, a, b) → 画面坐标 (a, b, c)

        /* ---------- 三维：坐标轴 ---------- */
        const axA = A.e('drift', 0, 0.12);
        p.group(axA, () => {
          LA.line3(p, cam, [[-4.2, 0, 0], [5.8, 0, 0]], { color: c.green, width: 1.2, alpha: 0.75, glow: false });
          LA.line3(p, cam, [[0, -4.2, 0], [0, 4.6, 0]], { color: c.green, width: 1.2, alpha: 0.75, glow: false });
          LA.line3(p, cam, [[0, 0, 0], [0, 0, 8.2]], { color: c.blue, width: 1.2, alpha: 0.75, glow: false });
          [['a', [6.2, 0, 0], c.green], ['b', [0, 5, 0], c.green], ['c', [0, 0, 8.6], c.blue]].forEach(([s, q, col]) => {
            const [x, y] = P(q);
            p.labelPx(s, x, y, { size: 15, math: true, color: col, align: 'center' });
          });
        });
        // 基幻方的小图标站在轴的端点（第 2 步起）
        const icA = A.reached('basis') ? A.e('basis', 0.05, 0.25) : 0;
        if (icA > 0) [[BASIS[0], [0, 0, 8.6], c.blue, 'J'], [BASIS[1], [6.2, 0, 0], c.green, 'M_a'], [BASIS[2], [0, 5, 0], c.green, 'M_b']].forEach(([f, q, col], k) => {
          const [x, y] = P(q), ic = Math.max(5, Math.min(9, Wd * 0.012));
          Z.drawSq(p, f, 3, { x: x + (k === 0 ? 16 : 8), y: y - (k === 0 ? 1.5 * ic : 3 * ic + 4), cell: ic, alpha: icA * 0.95, fmt: () => '', fill: i => Theme.a(col, f[i] > 0 ? 0.85 : f[i] < 0 ? 0.25 : 0.04), gridAlpha: 0.3 });
        });

        /* ---------- c = 5 的平面与圆 a² + b² = 10 ---------- */
        const plA = A.reached('loshu') ? A.e('loshu', 0.5, 0.8) : 0;
        if (plA > 0) p.group(plA, () => {
          const disk = [], ring = [];
          for (let k = 0; k <= 64; k++) { const t = k / 64 * TAU; disk.push([4.4 * Math.cos(t), 4.4 * Math.sin(t), 5]); ring.push([RAD * Math.cos(t), RAD * Math.sin(t), 5]); }
          LA.poly3(p, cam, disk, { fill: c.blue, fillAlpha: 0.07, color: c.blue, width: 1, alpha: 0.35, glow: false });
          LA.line3(p, cam, ring, { color: c.gold, width: 1.2, alpha: 0.55, dash: [4, 5], glow: false });
          const [x, y] = P([4.4, 0, 5]);
          p.labelPx('c = 5', x + 6, y, { size: 11.5, mono: true, color: c.blue });
        });

        /* ---------- 曲线与它走过的一段 ---------- */
        const trA = A.reached('eight') ? 1 - A.e('eight', 0, 0.2) * 0.75 : 1;
        p.group(axA * trA, () => {
          const full = [];
          for (let k = 0; k <= 160; k++) full.push(at(curve(k / 160 * TAU)));
          LA.line3(p, cam, full, { color: c.gold, width: 1, alpha: 0.2, glow: false });
          const seg = [], s1 = S0 + SPEED * Math.min(A.T, A.T - A.sec('eight'));   // 走到第 5 步开始为止
          for (let s = S0; s <= s1 + 1e-9; s += 0.04) seg.push(at(curve(s)));
          LA.line3(p, cam, seg, { color: c.gold, width: 1.8, alpha: A.reached('loshu') ? 0.6 * (1 - A.e('loshu', 0, 0.45)) + 0.15 : 0.6, glow: false });
        });

        /* ---------- 坐标的投影（第 2 步起） ---------- */
        const prA = A.reached('basis') ? A.e('basis', 0.1, 0.3) * (A.reached('eight') ? 1 - A.e('eight', 0, 0.15) : 1) : 0;
        const q = at(cab);
        if (prA > 0) p.group(prA, () => {
          const fl = [q[0], q[1], 0];
          LA.line3(p, cam, [q, fl], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.6, glow: false });
          LA.line3(p, cam, [fl, [q[0], 0, 0]], { color: c.green, width: 1, dash: [3, 4], alpha: 0.7, glow: false });
          LA.line3(p, cam, [fl, [0, q[1], 0]], { color: c.green, width: 1, dash: [3, 4], alpha: 0.7, glow: false });
          LA.line3(p, cam, [q, [0, 0, q[2]]], { color: c.blue, width: 1, dash: [3, 4], alpha: 0.7, glow: false });
          const fa = P([q[0], 0, 0]), fb = P([0, q[1], 0]), fc = P([0, 0, q[2]]);
          p.labelPx('a = ' + Z.fmtv(cab[1]), fa[0], fa[1] + 13, { size: 11, mono: true, color: c.green, align: 'center', bg: true });
          p.labelPx('b = ' + Z.fmtv(cab[2]), fb[0] + 6, fb[1] + 13, { size: 11, mono: true, color: c.green, bg: true });
          p.labelPx('c = ' + Z.fmtv(cab[0]), fc[0] - 8, fc[1], { size: 11, mono: true, color: c.blue, align: 'right', bg: true });
        });

        /* ---------- 8 个整数点 ---------- */
        const T8 = A.reached('eight') ? tour(A) : null;
        if (T8) EIGHT.slice(0, T8.seen).forEach(e => LA.dot3(p, cam, e.cab[1], e.cab[2], e.cab[0], { r: 4.2, color: c.gold, ring: 0 }));
        // 点本身
        p.group(axA, () => LA.dot3(p, cam, q[0], q[1], q[2], { r: exact ? 7 : 5.5, color: c.gold, halo: true }));

        /* ---------- 右：数阵与八条线 ---------- */
        const cell = Math.min(Wd * 0.085, Ht * 0.125, 62), gx = Wd * 0.6, gy = 52;
        const hot = A.on('sums') ? Math.min(7, Math.floor(A.p('sums', 0.05, 0.92) * 8)) : -1;
        const lit = exact && A.reached('loshu') ? 1 : 0;
        Z.drawSq(p, M, 3, {
          x: gx, y: gy, cell, alpha: axA, lines: true, hot, lineAlpha: 0.18 + 0.45 * lit, sums: true,
          fmt: v => (exact ? Z.fmtv(v) : LA.fmt(v, 1)), sumFmt: v => (exact ? Z.fmtv(v) : LA.fmt(v, 2)),
          numColor: i => (i === 4 ? c.blue : c.gold), fill: i => (i === 4 ? Theme.a(c.blue, 0.12) : null),
        });
        if (T8 ? T8.hold : lit) p.labelPx(T8 ? EIGHT[T8.k].name + ' · ' + Z.tup(EIGHT[T8.k].cab) : '洛书 · ' + Z.tup(LO_C), gx + 1.5 * cell, gy - 16, { size: 12.5, color: c.gold, align: 'center', weight: '600' });
        Film.hud(p, [['(c, a, b)', Z.tup(cab), 'gold'], ['幻和 3c', Z.fmtv(3 * cab[0]), 'blue']], { alpha: axA, row: true, gap: Math.min(190, Wd * 0.3), size: 14 });

        /* ---------- 下：c·J + a·M_a + b·M_b ---------- */
        const bA = A.reached('basis') ? A.e('basis', 0.15, 0.35) * (A.reached('eight') ? 1 - A.e('eight', 0, 0.12) : 1) : 0;
        const by = Ht * 0.77;
        if (bA > 0) {
          const itemW = (Wd - 56) / 3, mc = Math.max(8, Math.min(22, (itemW - 86) / 3, Ht * 0.06));
          p.labelPx('M =', 10, by + 1.5 * mc, { size: 14, math: true, color: c.gold, alpha: bA });
          [['c', cab[0], BASIS[0], c.blue, 3], ['a', cab[1], BASIS[1], c.green, 0], ['b', cab[2], BASIS[2], c.green, 0]].forEach(([s, v, f, col, ls], k) => {
            const x = 48 + k * itemW;
            p.labelPx((k ? (v < -1e-9 ? '− ' : '+ ') : '') + Z.fmtv(k ? Math.abs(v) : v) + ' ×', x + 76, by + 1.5 * mc, { size: 13, mono: true, color: col, alpha: bA, align: 'right' });
            Z.drawSq(p, f, 3, { x: x + 82, y: by, cell: mc, alpha: bA, fmt: w => LA.fmt(w, 0), numColor: () => col });
            if (A.reached('sums')) p.labelPx('每条线 ' + ls, x + 82 + 1.5 * mc, by + 3 * mc + 10, { size: 10.5, color: col, align: 'center', alpha: bA * A.e('sums', 0.05, 0.2) });
          });
        }
        /* ---------- 下：8 个正规幻方 ---------- */
        if (T8) {
          const tA = A.e('eight', 0.02, 0.1), slot = (Wd - 24) / 8, tc = Math.max(7, Math.min(18, (slot - 8) / 3.2, Ht * 0.055));
          EIGHT.slice(0, T8.seen).forEach((e, i) => {
            const x = 12 + i * slot + (slot - 3 * tc) / 2, on = i === T8.k && T8.hold;
            Z.drawSq(p, e.f, 3, { x, y: by, cell: tc, alpha: tA, numColor: () => (on ? c.gold : c.ink2), gridAlpha: on ? 0.8 : 0.3, fontSize: Math.max(8, tc * 0.55) });
            p.labelPx(e.name, x + 1.5 * tc, by + 3 * tc + 10, { size: 9.5, color: on ? c.gold : c.muted, align: 'center', alpha: tA });
          });
        }
      },
    },
  });
})();
