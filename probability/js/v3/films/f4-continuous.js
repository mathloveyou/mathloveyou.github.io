/* =========================================================
   长镜头 · 卷三第四章 —— 一万个原子（插在 exponential 之后）
   1 atoms    一万个原子随机衰变：方阵里一个个熄灭，剩余比例开始画线
   2 curve    剩余数随时间下降：每过一个半衰期减半，金色的模拟贴着蓝色的 2^(−t)
   3 cut      在 s = 1、s = 2 个半衰期处截断：剩下的原子重新计时，截下的曲线放大、平移后与原曲线重合
   4 density  一万个寿命堆成直方图，长成密度 λe^(−λt)；一半的寿命短于一个半衰期
   5 goals    同一批随机数换成"一万场比赛等第一个进球"：90 分钟后还剩约 7.2%，即 0:0
   画面是时间的纯函数；一万个寿命由固定种子 PR.rng 生成（一次生成后缓存）。
   ========================================================= */
(function () {
  'use strict';
  const N = 10000, SIDE = 100;
  const GX0 = 0.5, GX1 = 6.5, GY0 = 1.2, GY1 = 7.6;          // 方阵
  const AX0 = 8.1, AX1 = 15.5, AY0 = 1.2, AY1 = 7.6;          // 右侧坐标系
  const HL = 4;                                               // 右图横轴：0..4 个半衰期
  let D = null;
  /** 一万个均匀随机数 → 寿命（以半衰期为单位）；排好序的副本用于计数 */
  function data() {
    if (D) return D;
    const r = PR.rng(1896), life = new Float64Array(N);
    for (let i = 0; i < N; i++) { let u = r(); while (u === 0) u = r(); life[i] = -Math.log2(u); }
    const sorted = Float64Array.from(life).sort();
    const lam = PR3.lambda(), GR = 2 * lam / 90;
    D = { life, sorted, GR };
    return D;
  }
  /** 寿命 > t 的个数 */
  function alive(t) { const s = data().sorted; let lo = 0, hi = N; while (lo < hi) { const m = (lo + hi) >> 1; if (s[m] <= t) lo = m + 1; else hi = m; } return N - lo; }
  const gx = t => AX0 + (AX1 - AX0) * t / HL;               // 半衰期 → 画面 x
  const gy = v => AY0 + (AY1 - AY0) * v;                      // 比例 0..1 → 画面 y

  Book.film('continuous', {
    after: 'exponential', id: 'film', title: '长镜头：一万个原子',
    intro: [
      '这一幕是一段**长镜头**：一万个原子各自随机衰变。剩下的数目怎样下降？在任何一刻截断、重新开始计时，曲线会变吗？',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：不管从哪一刻截断，剩下的原子重新计时，曲线的形状都和最初一样——这就是无记忆。换成等进球，同一条曲线告诉我们：90 分钟过去还有约 7% 的比赛没有进球。',
    ],
    film: {
      title: '一万个原子',
      aspect: 0.62,
      legend: [['gold', '还没衰变 · 模拟'], ['blue', '$e^{-\\lambda t}$ · 密度'], ['green', '截断后重新计时']],
      plot: { equal: false, xmin: 0, xmax: 16, ymin: 0, ymax: 10 },
      steps: [
        { id: 'atoms', dur: 12, title: '一万个原子', tex: 'P(\\text{活过 }t)=2^{-t/t_{1/2}}',
          say: [[0, '一万个原子，每一个在每一刻衰变的机会都一样，彼此独立。'], [0.4, '金色的还在，暗下去的已经衰变。过了一个半衰期，大约剩下一半。']] },
        { id: 'curve', dur: 14, title: '每过一个半衰期，减半', tex: 'N(t)\\approx N_0\\,e^{-\\lambda t}',
          say: [[0, '右边记下还剩多少。每过一个半衰期，剩下的再减半：一半、四分之一、八分之一。'], [0.45, '金色是这一万个原子的实际数目，蓝色是指数曲线 e^(−λt)。原子越多，两条贴得越紧。']] },
        { id: 'cut', dur: 16, title: '截断，重新计时', tex: '\\frac{N(s+t)}{N(s)}\\approx e^{-\\lambda t}',
          say: [[0, '在 s = 1 个半衰期处截断：把还没衰变的原子（绿色）当成一批新原子，重新计时。'], [0.22, '把 s 右边那段曲线放大、平移到原点：它和原来的曲线重合。'], [0.55, '换到 s = 2 再截一次：剩下的更少，形状还是一样。已经活过的时间，一笔勾销。']] },
        { id: 'density', dur: 12, title: '寿命堆成密度', tex: '\\cP{f(t)}=\\lambda e^{-\\lambda t}',
          say: [[0, '把一万个寿命按长短堆起来：直方图长成密度曲线 λe^(−λt)。'], [0.5, '最高的柱在最左边：短命的最多。一半的寿命短于一个半衰期——半衰期就是中位数。']] },
        { id: 'goals', dur: 14, title: '换成等进球', tex: 'P(\\text{90 分钟没进球})=e^{-2\\lambda}\\approx7.2\\%',
          say: [[0, '同一批随机数，换个故事：一万场比赛，按 2022 年的进球率等第一个进球。'], [0.4, '曲线是同一条，只是横轴换成了分钟。一半的比赛在第 24 分钟前破门。'], [0.75, '90 分钟到了，还剩约 7% 的比赛没有进球：0:0。']] },
      ],
      draw(p, A) {
        const c = Theme.c, d = data();
        const inGoals = A.reached('goals'), inDens = A.reached('density') && !inGoals, inCut = A.on('cut');
        const gk = inGoals ? A.e('goals', 0, 0.12) : 0;

        /* ---- 时钟：方阵显示的时刻（半衰期为单位；进球时以分钟换算） ---- */
        let clock;
        if (A.on('atoms')) clock = A.e('atoms', 0.15, 0.95);
        else if (A.on('curve')) clock = 1 + 3 * A.e('curve', 0, 0.85);
        else if (inCut) clock = A.p('cut') < 0.5 ? 1 : 2;
        else if (inDens) clock = 4;
        else { clock = 90 * A.e('goals', 0.15, 0.85); }            // 分钟
        const goalUnit = inGoals ? d.GR / Math.LN2 : 1;           // 分钟 → "半衰期单位"
        const tNow = inGoals ? clock * goalUnit : clock;          // 统一换成寿命的单位（同一批随机数）

        /* ---- 方阵 ---- */
        p.label(inGoals ? '一万场比赛' : '一万个原子', GX0, GY1 + 0.45, { size: 12, color: c.muted, alpha: 1 });
        p.px(g => {
          const x0 = p.X(GX0), y0 = p.Y(GY1), cw = (p.X(GX1) - x0) / SIDE, ch = (p.Y(GY0) - y0) / SIDE, sz = Math.max(1, Math.min(cw, ch) * 0.82);
          g.fillStyle = Theme.a('ink2', 0.14);
          for (let i = 0; i < N; i++) if (d.life[i] <= tNow) g.fillRect(x0 + (i % SIDE) * cw, y0 + Math.floor(i / SIDE) * ch, sz, sz);
          g.fillStyle = inCut ? c.green : c.gold;
          for (let i = 0; i < N; i++) if (d.life[i] > tNow) g.fillRect(x0 + (i % SIDE) * cw, y0 + Math.floor(i / SIDE) * ch, sz, sz);
        });
        const left = alive(tNow);

        /* ---- 右侧坐标系 ---- */
        Film.axisH(p, AY0, AX0 - 0.1, AX1 + 0.4, { label: inGoals ? null : 't\\ (\\text{半衰期})', key: 'ah' });
        Film.axisV(p, AX0, AY0 - 0.1, AY1 + 0.5, { label: inDens ? 'f(t)' : '\\text{剩下的比例}', key: 'av' });
        if (!inGoals) Film.ticksX(p, AY0, [0, 1, 2, 3, 4].map(gx), { fmt: x => String(Math.round((x - AX0) / (AX1 - AX0) * HL)) });
        else Film.ticksX(p, AY0, [0, 15, 30, 45, 60, 75, 90].map(m => AX0 + (AX1 - AX0) * m / 90), { fmt: x => Math.round((x - AX0) / (AX1 - AX0) * 90) + '′', alpha: gk });

        const simPath = (t1, map) => { const pts = []; const n = 160; for (let k = 0; k <= n; k++) { const t = t1 * k / n; pts.push(map(t, alive(t) / N)); } return pts; };

        if (!inDens && !inGoals) {
          // 理论曲线（第二步淡入）
          const th = A.reached('curve') ? (A.on('curve') ? A.e('curve', 0.3, 0.5) : 1) : 0;
          if (th > 0) p.group(th, () => p.fn(x => { const t = (x - AX0) / (AX1 - AX0) * HL; return t < 0 || t > HL ? null : gy(Math.pow(2, -t)); }, { from: AX0, to: AX1, color: c.blue, width: 2 }));
          // 模拟曲线
          const t1 = inCut ? HL : Math.min(HL, clock);
          p.path(simPath(t1, (t, v) => [gx(t), gy(v)]), { color: c.gold, width: 2.2, glow: false });
          if (!inCut) { p.dot(gx(t1), gy(alive(t1) / N), { r: 4.5, color: c.gold }); [0.5, 0.25, 0.125].forEach((v, k) => { if (clock >= k + 1) p.seg(AX0, gy(v), gx(k + 1), gy(v), { color: Theme.a('ink2', 0.3), width: 1, dash: [3, 4], glow: false }); }); }
          // 截断
          if (inCut) {
            const u = A.p('cut'), s = clock;
            const k = u < 0.5 ? A.e('cut', 0.12, 0.4) : A.e('cut', 0.62, 0.9);
            const ns = alive(s);
            p.seg(gx(s), AY0, gx(s), AY1, { color: c.green, width: 1.4, dash: [5, 4], glow: false });
            p.label('s = ' + s, gx(s), gy(0.62), { size: 12, color: c.green, dx: 6 });
            const pts = [];
            for (let j = 0; j <= 160; j++) {
              const tau = (HL - s) * j / 160, v0 = alive(s + tau) / N, v1 = alive(s + tau) / ns;
              pts.push([U.lerp(gx(s + tau), gx(tau), k), U.lerp(gy(v0), gy(v1), k)]);
            }
            p.path(pts, { color: c.green, width: 2.6 });
            Film.hud(p, [['在 s 处还没衰变', PR.big(ns) + ' 个', 'green'], ['重新计时，再过 1 个半衰期剩', PR.pct(alive(s + 1) / ns, 1), 'green']], { x: 18, y: 12, right: true, alpha: A.e('cut', 0.05, 0.12) });
          } else {
            Film.hud(p, [['还没衰变', PR.big(left) + ' / 10 000', 'gold'], ['理论 N₀·2^(−t)', PR.big(Math.round(N * Math.pow(2, -Math.min(clock, HL)))), 'blue']], { x: 18, y: 12, right: true });
          }
        }

        /* ---- 密度 ---- */
        if (inDens) {
          const k = A.e('density', 0.05, 0.6), FY = v => AY0 + (AY1 - AY0) * v / 0.75, w = 0.25, nb = 16;
          const cnt = new Array(nb).fill(0);
          for (let i = 0; i < N; i++) { const b = Math.floor(d.life[i] / w); if (b < nb) cnt[b]++; }
          cnt.forEach((m, b) => {
            const h = m / N / w * k;
            const col = b * w < 1 ? 'accent' : 'gold';
            p.rect(gx(b * w), AY0, gx(w) - AX0, FY(h) - AY0, { fill: Theme.a(col, A.past('density') ? 0.5 : U.lerp(0.5, b * w < 1 ? 0.65 : 0.5, A.e('density', 0.55, 0.7))), color: Theme.a(col, 0.85), width: 1, glow: false });
          });
          p.group(A.e('density', 0.3, 0.5), () => p.fn(x => { const t = (x - AX0) / (AX1 - AX0) * HL; return t < 0 || t > HL ? null : FY(Math.LN2 * Math.pow(2, -t)); }, { from: AX0, to: AX1, color: c.blue, width: 2.4 }));
          const m1 = A.e('density', 0.55, 0.7);
          if (m1 > 0) p.group(m1, () => { p.seg(gx(1), AY0, gx(1), AY1, { color: c.violet, width: 1.2, dash: [4, 4], glow: false }); p.label('中位数 = 半衰期', gx(1), AY1, { size: 12, color: c.violet, dx: 6, dy: 4 }); });
          Film.hud(p, [['寿命短于 1 个半衰期', PR.pct((N - alive(1)) / N, 1), 'accent']], { x: 18, y: 12, right: true, alpha: m1 });
        }

        /* ---- 等进球 ---- */
        if (inGoals) {
          const mx = m => AX0 + (AX1 - AX0) * m / 90, GR = d.GR;
          p.group(gk, () => {
            p.fn(x => { const m = (x - AX0) / (AX1 - AX0) * 90; return m < 0 || m > 90 ? null : gy(Math.exp(-GR * m)); }, { from: AX0, to: AX1, color: c.blue, width: 2 });
            const pts = [];
            for (let j = 0; j <= 160; j++) { const m = clock * j / 160; pts.push([mx(m), gy(alive(m * goalUnit) / N)]); }
            p.path(pts, { color: c.gold, width: 2.2, glow: false });
            p.dot(mx(clock), gy(left / N), { r: 4.5, color: c.gold });
            const med = Math.LN2 / GR, km = A.e('goals', 0.4, 0.5);
            if (km > 0) p.group(km, () => { p.seg(mx(med), AY0, mx(med), gy(0.5), { color: c.violet, width: 1.2, dash: [4, 4], glow: false }); p.seg(AX0, gy(0.5), mx(med), gy(0.5), { color: c.violet, width: 1.2, dash: [4, 4], glow: false }); p.label('中位数 ' + U.fmt(med, 1) + '′', mx(med), gy(0.5), { size: 12, color: c.violet, dx: 6, dy: -8 }); });
            const kz = A.e('goals', 0.82, 0.92);
            if (kz > 0) p.group(kz, () => p.label('0:0 ≈ ' + PR.pct(Math.exp(-GR * 90), 1), mx(90), gy(Math.exp(-GR * 90)), { size: 13, color: c.accent, align: 'right', dy: -14, bg: true }));
            Film.hud(p, [['第 ' + Math.round(clock) + ' 分钟，还没进球', PR.big(left) + ' 场', 'gold'], ['模型 e^(−2λ·t/90)', PR.pct(Math.exp(-GR * clock), 1), 'blue']], { x: 18, y: 12, right: true });
          });
        }
      },
    },
  });
})();
