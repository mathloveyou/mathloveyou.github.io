/* =========================================================
   长镜头 · 卷三第六章 —— 均匀长成任何分布（插在 cdfmethod 之后）
   1 unif     均匀的原料：U 沿纵轴出发，碰到 F(x) = x 落下，直方图是平的
   2 exp      换成指数分布的 F：同一批 U 落到 −ln(1−U)，堆成指数的形状
   3 normal   换成正态的 F：F⁻¹ 写不出公式，计算机用数值的 Φ⁻¹，堆成钟形
   4 pois     换成泊松（λ = 1.3125）的台阶：U 落进整数格，堆成每队每场进球的分布
   5 sum      两组均匀数相加：U₁ + k·U₂ 的 k 从 0 走到 1，矩形卷成三角形
   画面是时间的纯函数：每个点的出发时刻与 U 值由固定种子的 PR.rng 生成。
   ========================================================= */
(function () {
  'use strict';
  const N = 480;                       // 每一步的点数
  const UX = -0.25;                    // U 轴的位置
  const X0 = 0.2, X1 = 4.4;            // 分布的定义域画到 [X0, X1]
  const HB = -1.25, HT = -0.2;         // 直方图的底与最大高度
  const FLY1 = 0.9, FLY2 = 0.7;        // 横向飞行、下落的秒数
  const LAM = 1.3125;

  let DATA = null;
  function data() {
    if (DATA) return DATA;
    const mk = seed => { const r = PR.rng(seed); return Array.from({ length: N }, () => r()); };
    DATA = { unif: mk(61), exp: mk(62), normal: mk(63), pois: mk(64), s1: mk(65), s2: mk(66) };
    return DATA;
  }
  const poisQ = u => { let k = 0, s = PR3.pois(LAM, 0); while (s < u && k < 30) { k++; s += PR3.pois(LAM, k); } return k; };
  const D = {
    unif: { a: -0.25, b: 1.25, F: v => U.clamp(v, 0, 1), Q: u => u, f: v => (v >= 0 && v <= 1 ? 1 : 0), top: 1.25, bins: 24, tex: 'X=U', name: '均匀' },
    exp: { a: -0.3, b: 5.2, F: v => (v < 0 ? 0 : 1 - Math.exp(-v)), Q: u => -Math.log(1 - u), f: v => (v < 0 ? 0 : Math.exp(-v)), top: 1.1, bins: 28, tex: 'X=-\\ln(1-U)', name: '指数' },
    normal: { a: -3.6, b: 3.6, F: v => PR3.normCdf(v), Q: u => PR3.normInv(u), f: v => PR3.normPdf(v), top: 0.45, bins: 28, tex: 'X=\\Phi^{-1}(U)', name: '正态' },
    pois: { a: -0.6, b: 6.6, F: v => (v < 0 ? 0 : PR3.poisCdf(LAM, Math.floor(v + 1e-9))), Q: poisQ, f: null, top: 0.42, disc: true, tex: 'X=\\min\\{k:F(k)\\ge U\\}', name: '泊松' },
  };

  Book.film('transform', {
    after: 'cdfmethod', id: 'film', title: '长镜头：均匀长成任何分布',
    intro: [
      '这一幕是一段**长镜头**：同一种原料——$[0,1]$ 上均匀的 $U$——沿着不同的分布函数投射到横轴上，堆成指数、正态、泊松；最后两组均匀数相加，矩形卷成三角形。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：原料永远是同一种均匀的 $U$，变的只是那条{e|紫色}的曲线 $F$。$F$ 陡的地方，一小段 $U$ 落到一小段 $x$ 上，点挤得密——密度高；$F$ 平的地方，点被摊开——密度低。密度就是 $F$ 的斜率。',
      '而相加是另一种造分布的办法：它不改变点的位置规则，而是把两个点"合成"一个。下一幕先把"斜率 = 密度"写成公式。',
    ],
    film: {
      title: '均匀长成任何分布',
      aspect: 0.68,
      legend: [['gold', '均匀的 $U$ · 落下的样本'], ['violet', '分布函数 $F$'], ['blue', '理论分布']],
      plot: { equal: false, xmin: -0.6, xmax: 4.6, ymin: -1.4, ymax: 1.28 },
      steps: [
        { id: 'unif', dur: 11, title: '均匀的原料', tex: 'U\\sim\\text{Uniform}[0,1]',
          say: [[0, '左边的竖轴是原料：计算机造出的均匀随机数 U，一个个出现在 0 到 1 之间。'], [0.35, '每个点水平向右走，碰到紫色曲线 F 就落下去。这一步的 F(x) = x：落点就是 U 本身。'], [0.7, '落下的点堆成直方图：平的。均匀进，均匀出。']] },
        { id: 'exp', dur: 15, title: '换成指数分布的 F', tex: '\\cE{F(x)}=1-e^{-x}\\ \\Rightarrow\\ X=-\\ln(1-U)',
          say: [[0, '换一条 F：指数分布的分布函数。同样的规则：水平走到曲线，再落下。'], [0.35, 'F 在 0 附近很陡：一大段 U 被压进一小段 x，点挤得很密。'], [0.68, '越往右 F 越平，点被摊开。堆出来的正是指数分布：密度 = F 的斜率。']] },
        { id: 'normal', dur: 15, title: '换成正态的 F', tex: '\\cE{F}=\\Phi\\ \\Rightarrow\\ X=\\Phi^{-1}(U)',
          say: [[0, '再换成正态分布的 Φ。Φ 是一个写不成初等公式的积分，Φ⁻¹ 更写不出来。'], [0.38, '计算机可以用数值方法逐点算 Φ⁻¹（有理函数逼近）；博克斯—穆勒则换了一条路，用极坐标一次造出两个。'], [0.7, '中间最陡，点最密：钟形长出来了。']] },
        { id: 'pois', dur: 14, title: '换成泊松的台阶', tex: '\\cE{F}\\text{ 是台阶：}X=\\min\\{k:\\ F(k)\\ge U\\}',
          say: [[0, '离散的分布，F 是一道台阶。台阶的每一级竖直段，接住一整段 U。'], [0.4, 'λ = 1.3125：2022 年世界杯每队每场的平均进球。落在第 k 级的 U，就记为进了 k 球。'], [0.72, '每一级台阶有多高，就有多少 U 落进那一格：这就是泊松分布的柱。']] },
        { id: 'sum', dur: 17, title: '两组相加：矩形卷成三角形', tex: 'U_1+k\\,U_2:\\ k=0\\to1',
          say: [[0, '最后一种造法：相加。取两组均匀数 U₁、U₂，把每对画成正方形里的一个点。'], [0.3, '把 U₁ + k·U₂ 落到横轴上。k = 0 时只是 U₁，直方图是矩形；k 慢慢增大，两边被削成斜坡。'], [0.72, 'k = 1：U₁ + U₂。和相同的点排在同一条斜线上，斜线先长后短——矩形卷成了三角形。']] },
      ],
      draw(p, A) {
        const c = Theme.c, R = data();
        const step = ['unif', 'exp', 'normal', 'pois'].find(id => A.on(id));
        p.seg(X0 - 0.05, HB, X1 + 0.05, HB, { color: c.axis, width: 1, glow: false });
        // U 轴（前四步）
        p.group(1 - A.e('sum', 0, 0.06), () => {
          p.seg(UX, 0, UX, 1, { color: Theme.a('gold', 0.8), width: 2, glow: false });
          p.label('U', UX, 1.12, { size: 13, math: true, color: c.gold, align: 'center' });
          p.label('0', UX - 0.08, 0, { size: 10, num: true, color: c.muted, align: 'right' });
          p.label('1', UX - 0.08, 1, { size: 10, num: true, color: c.muted, align: 'right' });
        });

        if (step) {
          const d = D[step], us = R[step], st = A.sec(step), dur = A.step.dur;
          const al = A.vis(step, step, 0.5, 0.5);
          const mx = v => X0 + (U.clamp(v, d.a, d.b) - d.a) / (d.b - d.a) * (X1 - X0);
          p.group(al, () => {
            // 横轴刻度
            const ticks = step === 'unif' ? [0, 0.5, 1] : step === 'exp' ? [0, 1, 2, 3, 4, 5] : step === 'normal' ? [-3, -2, -1, 0, 1, 2, 3] : [0, 1, 2, 3, 4, 5, 6];
            ticks.forEach(t => p.label(String(t), mx(t), HB, { size: 10.5, num: true, color: c.muted, align: 'center', dy: 11 }));
            // F 的图像（紫）
            p.seg(X0, 1, X1, 1, { color: Theme.a('ink2', 0.2), width: 1, dash: [3, 4], glow: false });
            if (d.disc) {
              for (let k = 0; k <= 6; k++) {
                const lo = k === 0 ? 0 : d.F(k - 1), hi = d.F(k);
                p.seg(mx(k), hi, mx(Math.min(d.b, k + 1)), hi, { color: c.violet, width: 2.4 });
                p.seg(mx(k), lo, mx(k), hi, { color: Theme.a('violet', 0.35), width: 6, glow: false });
              }
              p.seg(mx(d.a), 0, mx(0), 0, { color: c.violet, width: 2.4 });
            } else {
              const pts = [];
              for (let i = 0; i <= 160; i++) { const v = d.a + (d.b - d.a) * i / 160; pts.push([mx(v), d.F(v)]); }
              p.path(pts, { color: c.violet, width: 2.4 });
            }
            // 理论分布（蓝）：密度曲线或柱的轮廓
            const hs = (HT - HB) / d.top;
            if (d.disc) for (let k = 0; k <= 6; k++) { const w = (mx(1) - mx(0)) * 0.62; p.rect(mx(k) - w / 2, HB, w, PR3.pois(LAM, k) * hs, { color: c.blue, width: 1.6, glow: false }); }
            else { const pts = []; for (let i = 0; i <= 160; i++) { const v = d.a + (d.b - d.a) * i / 160; pts.push([mx(v), HB + Math.min(d.top, d.f(v)) * hs]); } p.path(pts, { color: c.blue, width: 2 }); }
            // 点：出发时刻在本步的 4%–70% 之间（越往后越密）
            const nb = d.disc ? 7 : d.bins, cnt = new Array(nb).fill(0);
            let landed = 0;
            const bw = d.disc ? 1 : (d.b - d.a) / nb;
            const flying = [];
            for (let i = 0; i < N; i++) {
              const t0 = dur * (0.04 + 0.66 * Math.pow(i / N, 0.75));
              const tau = st - t0;
              if (tau < 0) break;
              const u = us[i], x = d.Q(u);
              if (tau >= FLY1 + FLY2) {
                landed++;
                const b = d.disc ? x : Math.floor((x - d.a) / bw);
                if (b >= 0 && b < nb) cnt[b]++;
              } else if (tau < FLY1) {
                const k = U.ease(tau / FLY1);
                flying.push([U.lerp(UX, mx(x), k), u]);
              } else {
                const k = U.easeIn((tau - FLY1) / FLY2);
                flying.push([mx(x), U.lerp(u, HB, k)]);
              }
            }
            // 金色直方图：画成"概率 / 柱宽"的密度，与蓝色同一比例
            for (let b = 0; b < nb; b++) {
              if (!cnt[b]) continue;
              const h = (d.disc ? cnt[b] / N : cnt[b] / N / bw) * hs;
              if (d.disc) { const w = (mx(1) - mx(0)) * 0.52; p.rect(mx(b) - w / 2, HB, w, Math.min(h, 1.3), { fill: Theme.a('gold', 0.75), stroke: false }); }
              else { const xa = mx(d.a + b * bw), xb = mx(d.a + (b + 1) * bw); p.rect(xa, HB, (xb - xa) * 0.94, Math.min(h, 1.3), { fill: Theme.a('gold', 0.7), stroke: false }); }
            }
            p.px(g => {
              g.globalAlpha = p.ga;
              flying.forEach(([x, y]) => { g.fillStyle = c.gold; g.beginPath(); g.arc(p.X(x), p.Y(y), 2.6, 0, Math.PI * 2); g.fill(); });
            });
            Film.hud(p, [['分布', d.name, 'violet'], ['已落下', landed + ' / ' + N, 'gold']], { x: 18, y: 14, right: true });
            p.tex('ftex', d.tex, (X0 + X1) / 2, 1.17, { ax: 0.5, size: 15, color: 'violet', bg: true });
          });
        }

        /* ---- 第 5 步：相加 ---- */
        if (A.reached('sum')) {
          const al = A.vis('sum', 'sum', 0.6, 0.6), k = A.e('sum', 0.28, 0.78, U.smooth);
          const a = -0.15, b = 2.15, mx = v => X0 + (v - a) / (b - a) * (X1 - X0), top = 1.15, hs = (HT - HB) / top;
          const SQX = 0.55, SQW = 1.0;          // 正方形 [SQX, SQX+SQW] × [0, 1]
          p.group(al, () => {
            [0, 0.5, 1, 1.5, 2].forEach(t => p.label(String(t), mx(t), HB, { size: 10.5, num: true, color: c.muted, align: 'center', dy: 11 }));
            p.rect(SQX, 0, SQW, 1, { color: Theme.a('ink2', 0.55), width: 1.2, glow: false });
            p.label('U₁', SQX + SQW / 2, -0.09, { size: 11, color: c.muted, align: 'center' });
            p.label('U₂', SQX - 0.08, 0.5, { size: 11, color: c.muted, align: 'right' });
            // 和相同的斜线（k 接近 1 时出现）
            const kd = A.e('sum', 0.74, 0.86);
            if (kd > 0) for (let sv = 0.25; sv < 2; sv += 0.25) {
              const x1 = Math.max(0, sv - 1), x2 = Math.min(1, sv);
              p.seg(SQX + SQW * x1, sv - x1, SQX + SQW * x2, sv - x2, { color: Theme.a('accent', 0.55 * kd), width: 1, glow: false });
            }
            const pts = [], nb = 30, bw = (b - a) / nb, cnt = new Array(nb).fill(0);
            for (let i = 0; i < N; i++) {
              const u1 = R.s1[i], u2 = R.s2[i], v = u1 + k * u2;
              pts.push([SQX + SQW * u1, u2]);
              const bi = Math.floor((v - a) / bw); if (bi >= 0 && bi < nb) cnt[bi]++;
            }
            p.px(g => { g.globalAlpha = 0.8 * p.ga; g.fillStyle = c.gold; pts.forEach(([x, y]) => g.fillRect(p.X(x) - 1.3, p.Y(y) - 1.3, 2.6, 2.6)); });
            // 投影线（前 36 个）
            for (let i = 0; i < 36; i++) { const v = R.s1[i] + k * R.s2[i]; p.seg(pts[i][0], pts[i][1], mx(v), HB + 0.02, { color: Theme.a('gold', 0.22), width: 1, glow: false }); }
            for (let bi = 0; bi < nb; bi++) {
              if (!cnt[bi]) continue;
              const xa = mx(a + bi * bw), xb = mx(a + (bi + 1) * bw);
              p.rect(xa, HB, (xb - xa) * 0.94, Math.min(1.3, cnt[bi] / N / bw * hs), { fill: Theme.a('gold', 0.7), stroke: false });
            }
            // 理论：U₁ + kU₂ 的密度（梯形 → 三角形）
            const f = s => { if (k < 1e-3) return s >= 0 && s <= 1 ? 1 : 0; if (s <= 0 || s >= 1 + k) return 0; return Math.min(1, s / k, (1 + k - s) / k); };
            const tp = []; for (let i = 0; i <= 200; i++) { const s = a + (b - a) * i / 200; tp.push([mx(s), HB + Math.min(top, f(s)) * hs]); }
            p.path(tp, { color: c.blue, width: 2.2 });
            Film.hud(p, [['k', U.fmt(k, 2, { fixed: true }), 'gold'], ['形状', k < 0.02 ? '矩形' : k > 0.98 ? '三角形' : '梯形', 'blue']], { x: 18, y: 14, right: true });
            p.tex('stex', k > 0.98 ? 'U_1+U_2' : 'U_1+' + U.fmt(k, 2, { fixed: true }) + '\\,U_2', 2.9, 1.17, { ax: 0.5, size: 15, color: 'gold', bg: true });
          });
        }
      },
    },
  });
})();
