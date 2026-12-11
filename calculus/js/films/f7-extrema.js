/* =========================================================
   长镜头 · 第七章 —— 下山：从斜率到梯度场
   一维：斜率决定下坡方向 → 小球滚到 f′=0 的谷底
   二维：等高线地形 → 梯度向量场 → 粒子顺流汇聚到谷底 → 鞍点
   ========================================================= */
(function () {
  'use strict';
  const f = x => 0.12 * x ** 4 - 0.9 * x * x + 0.25 * x + 1.6;
  const df = x => 0.48 * x ** 3 - 1.8 * x + 0.25;
  const F2 = (x, y) => f(x) + 0.7 * y * y + 0.3 * x * y;
  const G2 = (x, y) => [df(x) + 0.3 * y, 1.4 * y + 0.3 * x];
  const DS = 0.18, OD = -2.6;                 // 一维时 f′ 面板：缩放与位置
  const V1 = { xmin: -3.3, xmax: 3.3, ymin: -4.0, ymax: 3.35 };
  const V2 = { xmin: -3.3, xmax: 3.3, ymin: -2.05, ymax: 2.05 };
  const BALLS = [-2.9, 0.75, 2.9];
  const KAPPA = 0.6;

  /** 一维梯度流 dx/dt = −κ f′(x)，RK4 积分到时刻 t（时间的纯函数） */
  function roll(x0, t) {
    let x = x0;
    const h = 0.02, n = Math.floor(t / h), r = t - n * h;
    const step = (x, h) => {
      const k1 = -KAPPA * df(x), k2 = -KAPPA * df(x + h * k1 / 2), k3 = -KAPPA * df(x + h * k2 / 2), k4 = -KAPPA * df(x + h * k3);
      return x + h * (k1 + 2 * k2 + 2 * k3 + k4) / 6;
    };
    for (let i = 0; i < n; i++) x = step(x, h);
    return r > 0 ? step(x, r) : x;
  }
  /** 驻点（牛顿法） */
  function crit(x, y) {
    for (let i = 0; i < 30; i++) {
      const [gx, gy] = G2(x, y);
      const hxx = 1.44 * x * x - 1.8, hxy = 0.3, hyy = 1.4;
      const det = hxx * hyy - hxy * hxy;
      x -= (hyy * gx - hxy * gy) / det; y -= (-hxy * gx + hxx * gy) / det;
    }
    return [x, y];
  }
  const MIN1 = crit(-2, 0.4), MIN2 = crit(1.9, -0.4), SAD = crit(0.13, 0);
  /** 一维剖面上 f′ 的零点 */
  const root = x => { for (let i = 0; i < 40; i++) x -= df(x) / (1.44 * x * x - 1.8); return x; };
  const R1 = [root(-2), root(0.14), root(1.86)];

  /* 等高线（marching squares，算一次） */
  let CONT = null;
  function contours() {
    if (CONT) return CONT;
    const nx = 110, ny = 70, x0 = -3.5, x1 = 3.5, y0 = -2.3, y1 = 2.3;
    const dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
    const V = [];
    for (let j = 0; j <= ny; j++) { const row = []; for (let i = 0; i <= nx; i++) row.push(F2(x0 + i * dx, y0 + j * dy)); V.push(row); }
    CONT = [];
    for (let lv = -0.45; lv <= 4.6; lv += 0.3) {
      const segs = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const a = V[j][i], b = V[j][i + 1], c = V[j + 1][i + 1], d = V[j + 1][i];
        const X = x0 + i * dx, Y = y0 + j * dy;
        const pts = [];
        const edge = (va, vb, xa, ya, xb, yb) => { if ((va < lv) !== (vb < lv)) { const t = (lv - va) / (vb - va); pts.push([xa + (xb - xa) * t, ya + (yb - ya) * t]); } };
        edge(a, b, X, Y, X + dx, Y);
        edge(b, c, X + dx, Y, X + dx, Y + dy);
        edge(c, d, X + dx, Y + dy, X, Y + dy);
        edge(d, a, X, Y + dy, X, Y);
        if (pts.length === 2) segs.push(pts[0], pts[1]);
        else if (pts.length === 4) segs.push(pts[0], pts[1], pts[2], pts[3]);
      }
      CONT.push({ lv, segs });
    }
    return CONT;
  }

  /* 粒子：确定的伪随机种子；向前播放时增量积分，倒退时从头重算 */
  const NPART = 150;
  const SEEDS = (() => {
    let s = 20261206;
    const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return Array.from({ length: NPART }, () => [-3.15 + 6.3 * rnd(), -1.95 + 3.9 * rnd()]);
  })();
  let PC = null;
  const PH = 0.03, HIST_EVERY = 3, HIST_N = 16;
  function particles(t) {
    if (!PC || t < PC.t - 1e-9) PC = { t: 0, n: 0, pos: SEEDS.map(p => p.slice()), hist: SEEDS.map(p => [p.slice()]) };
    while (PC.t + PH <= t + 1e-9) {
      for (const p of PC.pos) {
        const [gx, gy] = G2(p[0], p[1]);
        const ax = p[0] - 0.45 * PH * gx, ay = p[1] - 0.45 * PH * gy;
        const [hx, hy] = G2(ax, ay);
        p[0] -= 0.45 * PH * (gx + hx) / 2; p[1] -= 0.45 * PH * (gy + hy) / 2;
      }
      PC.t += PH; PC.n++;
      if (PC.n % HIST_EVERY === 0) PC.hist.forEach((h, i) => { h.push(PC.pos[i].slice()); if (h.length > HIST_N) h.shift(); });
    }
    return PC;
  }

  /** 沿切线、指向下坡的箭头（像素长度固定） */
  function downArrow(p, x, Lpx, color, alpha) {
    const s = df(x);
    if (Math.abs(s) < 0.03) return;
    const ux = p.sx(1), uy = p.sy(s), n = Math.hypot(ux, uy);
    const dir = -Math.sign(s);
    const wx = dir * Lpx * ux / n / p.sx(1), wy = dir * Lpx * uy / n / p.sy(1);
    p.vec(x, f(x), wx, wy, { color, width: 2.4, head: 10, alpha });
  }

  Book.film('extrema', {
    after: 'gd', id: 'film', title: '长镜头：下山',
    intro: [
      '导数告诉我们往哪边走是下坡。这段**长镜头**从一条剖面上的小球开始，一直走到一整片山地上的"梯度场"。',
      '它把"梯度下降"——训练神经网络的那个算法——画成了一场雨水汇入山谷的景象。',
    ],
    outro: ['谷底、山顶和鞍点有一个共同点：那里的导数（梯度）为零。可是只有谷底，才会把周围的小球都吸引过来。'],
    film: {
      title: '下山：斜率与梯度场',
      aspect: 0.62,
      legend: [['blue', '地形'], ['accent', '切线'], ['green', '下坡方向'], ['gold', '小球']],
      steps: [
        { id: 'land', dur: 6, title: '一片山地的剖面', tex: '\\cf{y=f(x)}',
          say: '一片山地的剖面。站在任何一点，往哪边走是下坡？' },
        { id: 'slope', dur: 12, title: '斜率决定方向', tex: "\\text{下坡方向}=\\cd{-f'(x)}\\text{ 的方向}",
          say: ['看切线的斜率：斜率为正，往左走是下坡；斜率为负，往右走是下坡。', "下方是导数 $f'(x)$：它的正负号，直接告诉你该往哪边走。"] },
        { id: 'roll', dur: 14, title: '小球滚下山', tex: "x\\;\\leftarrow\\;x-\\eta\\,\\cd{f'(x)}",
          say: ['放下三个小球，让它们一直沿着 $-f\'$ 的方向走。', "它们停在 $f'=0$ 的地方——谷底。", '起点不同，停的谷底也可能不同：右边的那个，被困在了较高的山谷里。'] },
        { id: 'field', dur: 12, title: '整片山地', tex: '\\cd{-\\nabla F}=-\\Big(\\dfrac{\\partial F}{\\partial x},\\dfrac{\\partial F}{\\partial y}\\Big)',
          say: ['换成整片山地：一圈圈等高线是同样高度的地方，刚才的剖面就是中间这条横线。', '每一点都有一个"最陡的下坡方向"。把它们画成箭头，就是一个向量场。'] },
        { id: 'flow', dur: 18, title: '顺着向量场流动', tex: '\\dfrac{\\dd \\vec x}{\\dd t}=\\cd{-\\nabla F(\\vec x)}',
          say: ['像下了一场雨：撒下许多小球，让它们顺着箭头流动。', '水往低处流——它们一路汇聚，最后落进两个谷底。', '训练 AI 时的"梯度下降"，做的就是这件事，只是维度高得多。'] },
        { id: 'saddle', dur: 10, title: '谷底与鞍点', tex: '\\nabla F=\\vec 0',
          say: ['两个谷底之间，有一个梯度同样为零的点：鞍点。', '沿一个方向它是低谷，沿另一个方向却是山顶——小球会从它身边绕开。'] },
      ],
      camera(p, A) {
        const two = A.reached('field');
        p.o.equal = two;
        const v = two ? V2 : V1;
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        const C = Theme.c;
        /* ---------- 一维 ---------- */
        const oneA = A.vis('land', 'roll', 0.8, 0.9);
        if (oneA > 0) p.group(oneA, () => {
          Film.axisH(p, 0, -3.25, 3.25, { label: 'x', key: 'a1x' });
          const to = U.lerp(-3.1, 3.1, A.e('land', 0.05, 0.85, U.sine));
          p.fn(f, { from: -3.1, to, color: C.blue, width: 2.6 });
          p.tex('lf', '\\cf{f(x)}', -2.75, f(-2.75), { dx: 10, ax: 0, size: 15, alpha: A.e('land', 0.6, 1) });
          // f′ 面板
          const pA = A.reached('slope') ? A.e('slope', 0, 0.15) : 0;
          if (pA > 0) p.group(pA, () => {
            const fd = x => DS * df(x) + OD;
            Film.axisH(p, OD, -3.25, 3.25, { label: 'x', key: 'a2x' });
            // f′ 的正负号：正的地方往左走，负的地方往右走
            const z = [-3.1, R1[0], R1[1], R1[2], 3.1];
            for (let i = 0; i < 4; i++) {
              const pos = df((z[i] + z[i + 1]) / 2) > 0;
              p.shade(fd, z[i], z[i + 1], { g: () => OD, fill: Theme.a(pos ? 'green' : 'accent', pos ? .14 : .12) });
            }
            p.fn(fd, { from: -3.1, to: 3.1, color: C.green, width: 2.2 });
            p.tex('ld', "\\cd{f'(x)}", 2.55, fd(2.55), { dx: -8, ax: 1, ay: 1, dy: -6, size: 14 });
            p.label('f′ > 0：往左走', -0.95, OD + 0.62, { align: 'center', size: 11.5, color: C.green, serif: true });
            p.label('f′ < 0：往右走', 1.0, OD - 0.62, { align: 'center', size: 11.5, color: C.accent, serif: true });
          });
          // 探针
          const sA = A.reached('slope') ? A.vis('slope', 'slope', 0.6, 0.8) : 0;
          if (sA > 0) {
            const x = U.lerp(-2.8, 2.8, A.e('slope', 0.08, 0.92, U.sine));
            p.line(x, f(x), df(x), { color: C.accent, width: 2, px: 70, alpha: sA });
            downArrow(p, x, 54, C.green, sA);
            p.dot(x, f(x), { color: C.accent, r: 5, alpha: sA });
            p.seg(x, f(x), x, DS * df(x) + OD, { color: C.axis, width: 1, dash: [3, 5], alpha: sA * .7 });
            p.dot(x, DS * df(x) + OD, { color: C.green, r: 4.5, alpha: sA });
            Film.hud(p, [["f′(x)", U.fmt(df(x), 2, { fixed: true }), 'green']], { alpha: sA, right: true });
          }
          // 滚动的小球
          if (A.reached('roll')) {
            const t = A.sec('roll');
            BALLS.forEach(x0 => {
              const x = roll(x0, t);
              for (let k = 1; k <= 6; k++) {
                const xp = roll(x0, Math.max(0, t - k * 0.18));
                p.dot(xp, f(xp), { color: C.gold, r: 3.2, alpha: 0.32 * (1 - k / 7), ring: 0, glow: false });
              }
              downArrow(p, x, 30 * U.clamp(Math.abs(df(x)) / 1.2, 0, 1), C.green, 0.9);
              p.dot(x, f(x), { color: C.gold, r: 6.5 });
              p.dot(x, DS * df(x) + OD, { color: C.gold, r: 4 });
            });
            const done = A.e('roll', 0.6, 0.75);
            for (const m of [R1[0], R1[2]]) {
              p.seg(m, f(m) - 0.25, m, OD, { color: C.violet, width: 1, dash: [4, 5], alpha: done * 0.8 });
              p.circle(m, OD, 0.06, { color: C.violet, width: 1.5, alpha: done });
              p.label("f′ = 0", m, OD, { dy: 18, align: 'center', mono: true, size: 11.5, color: C.violet, alpha: done });
            }
          }
        });

        /* ---------- 二维 ---------- */
        const twoA = A.reached('field') ? A.e('field', 0.02, 0.18) : 0;
        if (twoA > 0) p.group(twoA, () => {
          // 等高线：越低越亮
          const CS = contours();
          const reveal = A.e('field', 0, 0.35);
          CS.forEach((L, k) => {
            const a = (0.62 - 0.03 * k) * U.smooth(reveal * 1.6 - k * 0.04);
            if (a <= 0.02) return;
            p.px(c => {
              c.globalAlpha = a * p.ga;
              c.strokeStyle = C.blue; c.lineWidth = k % 3 === 0 ? 1.3 : 0.9;
              c.beginPath();
              for (let i = 0; i < L.segs.length; i += 2) {
                c.moveTo(p.X(L.segs[i][0]), p.Y(L.segs[i][1]));
                c.lineTo(p.X(L.segs[i + 1][0]), p.Y(L.segs[i + 1][1]));
              }
              c.stroke();
            });
          });
          // 刚才的剖面
          const sl = A.vis('field', 'field', 0.6, 2.5) * (1 - A.e('field', 0.55, 0.75));
          p.seg(-3.2, 0, 3.2, 0, { color: C.ink, width: 1.2, dash: [6, 6], alpha: sl * 0.8 });
          p.label('刚才的剖面', 3.15, 0, { dy: -12, align: 'right', size: 11.5, color: C.ink2, alpha: sl, serif: true });
          // 梯度场
          const fa = A.e('field', 0.4, 0.7) * (A.reached('flow') ? 1 - 0.55 * A.e('flow', 0, 0.2) : 1);
          if (fa > 0) {
            for (let i = 0; i <= 18; i++) for (let j = 0; j <= 10; j++) {
              const x = -3.06 + i * 0.34, y = -1.8 + j * 0.36;
              const [gx, gy] = G2(x, y);
              const m = Math.hypot(gx, gy);
              if (m < 1e-6) continue;
              const L = 0.28 * Math.tanh(m / 1.6);
              const near = A.reached('saddle') ? Math.exp(-((x - SAD[0]) ** 2 + (y - SAD[1]) ** 2) / 0.5) : 0;
              p.vec(x - 0.5 * L * gx / m, y - 0.5 * L * gy / m, -L * gx / m, -L * gy / m,
                { color: C.green, width: 1.2 + near, head: 6, alpha: fa * (0.35 + 0.5 * Math.tanh(m / 2)) * (1 + near), glow: false });
            }
          }
          // 粒子
          if (A.reached('flow')) {
            const S = particles(A.sec('flow'));
            const pa = A.e('flow', 0, 0.12);
            p.px(c => {
              c.globalAlpha = pa * 0.35 * p.ga;
              c.strokeStyle = C.gold; c.lineWidth = 1.1;
              c.beginPath();
              S.hist.forEach((h, i) => {
                c.moveTo(p.X(h[0][0]), p.Y(h[0][1]));
                for (let k = 1; k < h.length; k++) c.lineTo(p.X(h[k][0]), p.Y(h[k][1]));
                c.lineTo(p.X(S.pos[i][0]), p.Y(S.pos[i][1]));
              });
              c.stroke();
              c.globalAlpha = pa * p.ga;
              c.fillStyle = C.gold;
              S.pos.forEach(q => { c.beginPath(); c.arc(p.X(q[0]), p.Y(q[1]), 2.3, 0, Math.PI * 2); c.fill(); });
            });
          }
          // 谷底与鞍点
          const ma = A.reached('flow') ? A.e('flow', 0.7, 0.85) : 0;
          for (const m of [MIN1, MIN2]) {
            p.circle(m[0], m[1], 0.12, { color: C.green, width: 1.6, alpha: ma });
          }
          p.label('谷底', MIN1[0], MIN1[1], { dx: 16, dy: -14, size: 12, color: C.green, alpha: ma, serif: true, bg: true });
          p.label('谷底', MIN2[0], MIN2[1], { dx: 16, dy: -14, size: 12, color: C.green, alpha: ma, serif: true, bg: true });
          const sa = A.reached('saddle') ? A.e('saddle', 0, 0.2) : 0;
          if (sa > 0) {
            p.circle(SAD[0], SAD[1], 0.13, { color: C.violet, width: 1.8, alpha: sa });
            p.dot(SAD[0], SAD[1], { color: C.violet, r: 3.5, alpha: sa });
            p.label('鞍点', SAD[0], SAD[1], { dx: 0, dy: -20, align: 'center', size: 12, color: C.violet, alpha: sa, serif: true, bg: true });
            p.texPx('grad0', '\\nabla F=\\vec 0', p.W - 18, 26, { ax: 1, size: 16, alpha: sa, bg: true });
          }
        });
      },
    },
  });
})();
