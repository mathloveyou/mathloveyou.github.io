/* =========================================================
   长镜头 · 卷三第三章 —— 二项长成泊松（插在 limit 之后）
   1 slots  把 90 分钟切成 n = 2、3、5 段，每段以 λ/n 的概率进一球：B(n, λ/n) 的柱（朱）
   2 grow   n 一路增大到 10、30、90、1000：朱柱收进泊松的蓝色轮廓，距离读数趋于 0
   3 lambda n = 1000 不动，λ 在 1.31 → 3.87 → 0.61 → 1.31 之间滑动：形状只跟着 λ 走
   4 data   2022 年世界杯 128 个队·场的进球（金）长进 λ = 1.3125 的轮廓；χ² 实时算
   5 three  三份数据并排：马蹄（λ = 0.61）、进球（1.31）、α 粒子（3.87）——同一个公式
   画面是时间的纯函数；时间轴上的进球用按 n 固定的种子撒好。
   ========================================================= */
(function () {
  'use strict';
  const lerp = U.lerp;
  const C = () => Theme.c;
  const HORSES = [109, 65, 22, 3, 1];
  const RUTH = [57, 203, 383, 525, 532, 408, 273, 139, 45, 27, 10, 4, 0, 1, 1];

  /** B(n, λ/n) 在 k 处；n 可以不是整数（相邻两个整数之间按比例插值） */
  function binAt(n, lam, k) {
    const f = (m, kk) => (kk > m || lam / m > 1 ? 0 : PR.binom(m, lam / m, kk));
    const n0 = Math.floor(n), t = n - n0;
    return t < 1e-6 ? f(n0, k) : (1 - t) * f(n0, k) + t * f(n0 + 1, k);
  }
  /** 时间轴上的 n 段，每段是否进球（按 n 固定种子） */
  const slotCache = {};
  function slots(n, lam) {
    const key = n + '|' + lam.toFixed(4);
    if (!slotCache[key]) { const r = PR.rng(90 + n), p = lam / n, s = []; for (let i = 0; i < n; i++) if (r() < p) s.push(i); slotCache[key] = s; }
    return slotCache[key];
  }
  const tvDist = (n, lam) => { let s = 0, tb = 0, tp = 0; for (let k = 0; k <= 40; k++) { const b = binAt(n, lam, k), q = PR3.pois(lam, k); s += Math.abs(b - q); tb += b; tp += q; } return (s + Math.max(0, 1 - tb) + Math.max(0, 1 - tp)) / 2; };

  /** n 随时间：第一步 2 → 3 → 5（分段停留），第二步 5 → 1000（对数插值，在几个整数处稍停） */
  function nOf(A) {
    if (!A.reached('grow')) {
      const t = A.p('slots');
      const seq = [2, 2, 3, 3, 5, 5];
      const i = Math.min(seq.length - 2, Math.floor(t * (seq.length - 1)));
      const u = U.smooth((t * (seq.length - 1) - i) * 2.2 - 0.6);
      return lerp(seq[i], seq[i + 1], u);
    }
    if (!A.past('grow')) {
      const stops = [5, 10, 30, 90, 1000], t = A.p('grow') * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(t));
      const u = U.smooth((t - i) * 1.6 - 0.3);
      return Math.exp(lerp(Math.log(stops[i]), Math.log(stops[i + 1]), u));
    }
    return 1000;
  }
  /** λ 随时间（第三步滑动，其余时候是 1.3125） */
  function lamOf(A, L0) {
    if (!A.on('lambda')) return L0;
    const seq = [L0, 3.87, 3.87, 0.61, 0.61, L0], t = A.p('lambda') * (seq.length - 1), i = Math.min(seq.length - 2, Math.floor(t));
    return lerp(seq[i], seq[i + 1], U.smooth(t - i));
  }

  Book.film('poisson', {
    after: 'limit', id: 'film', title: '长镜头：二项长成泊松',
    intro: [
      '这一段**长镜头**里，90 分钟被切成越来越多的小段：朱色的二项分布一点点收进蓝色的泊松轮廓；再换几个 $\\lambda$，最后把三份真实数据叠上去。',
      '它会自己播放；点击画面暂停，拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：$n$ 从 2 变到 1000，每段的概率从 0.66 缩到千分之一点三，可平均数 $np$ 一直是 $\\lambda$——极限里留下的，也只有它。',
    ],
    film: {
      title: '二项长成泊松',
      aspect: 0.62,
      legend: [['accent', '$B(n,\\lambda/n)$'], ['blue', '$\\text{Pois}(\\lambda)$'], ['gold', '真实数据']],
      plot: { equal: false },
      steps: [
        { id: 'slots', dur: 14, title: '切成几段', tex: '\\cA{B(n,\\tfrac{\\lambda}{n})},\\ n=2,3,5',
          say: [[0, '把 90 分钟切成 2 段，每段最多进一球，进球的概率是 $\\lambda/2$。'], [0.35, '切成 3 段、5 段：段越多，每段的概率越小，平均数 $np$ 不变。'], [0.7, '朱色的柱是进球数的二项分布。段太少时，它和泊松（蓝框）还差得远。']] },
        { id: 'grow', dur: 15, title: '越切越细', tex: '\\cA{B(n,\\tfrac{\\lambda}{n})}\\to\\cP{\\text{Pois}(\\lambda)}',
          say: [[0, '$n=10$、$30$、$90$（每分钟一段）……'], [0.45, '朱柱一点点收进蓝框，右上角的距离读数越来越小。'], [0.8, '$n=1000$ 时，两者已经分不出来：$n$ 是多少不再要紧。']] },
        { id: 'lambda', dur: 13, title: '只剩 λ', tex: 'np=\\lambda',
          say: [[0, '$n$ 停在 1000，换一个 $\\lambda$：3.87，像每 7.5 秒的 α 粒子。'], [0.45, '再换成 0.61，像一年里被马踢死的骑兵。'], [0.8, '形状只跟着 $\\lambda$ 走。']] },
        { id: 'data', dur: 13, title: '2022 年的 128 个队·场', tex: '\\cS{\\text{2022}}\\ \\text{vs}\\ \\cP{\\text{Pois}(1.3125)}',
          say: [[0, '回到 $\\lambda=1.3125$，把 2022 年世界杯每队每场的真实进球一根根放上去。'], [0.5, '金色的数据长进蓝色的轮廓：0 球略多、1 球略少，整体吻合。'], [0.8, '$\\chi^2$ 约 4.3，3 个自由度：随机摆动的范围之内。']] },
        { id: 'three', dur: 13, title: '同一个公式', tex: 'e^{-\\lambda}\\frac{\\lambda^k}{k!}',
          say: [[0, '三份相隔百余年的数据并排：马蹄、进球、α 粒子。'], [0.45, '三个 $\\lambda$：0.61、1.31、3.87。'], [0.75, '机会很多、每次都小、彼此独立——同一个公式。']] },
      ],
      camera(p) { p.camera(0, 10, 0, 6.2); },
      draw(p, A) {
        const c = C(), L0 = PR3.lambda();
        const goals = PR3.teamGoals(), NG = goals.length;
        const gc = new Array(8).fill(0); goals.forEach(g => { gc[Math.min(7, g)]++; });

        /* ---------- 前四步：一个大柱状图 ---------- */
        const mainA = A.vis('slots', 'data', 0.6, 0.8);
        if (mainA > 0) p.group(mainA, () => {
          const n = nOf(A), lam = lamOf(A, L0), K = 8;
          const x0 = 1.0, x1 = 9.4, y0 = 0.75, y1 = 4.55, X = k => lerp(x0, x1, (k + 0.5) / (K + 1));
          const ymax = lerp(0.55, 0.7, U.clamp((PR3.pois(lam, Math.floor(lam)) - 0.35) / 0.2, 0, 1));
          const Y = v => y0 + (y1 - y0) * Math.min(1, v / ymax), bw = (x1 - x0) / (K + 1) * 0.66;
          Film.axisH(p, y0, x0 - 0.1, x1 + 0.2, { alpha: mainA, key: 'ax' });
          for (let k = 0; k <= K; k++) p.label(String(k), X(k), y0, { dy: 12, align: 'center', size: 11, num: true, color: c.muted });
          const showBin = 1 - A.e('data', 0, 0.25);
          const dk = A.reached('data') ? A.e('data', 0.05, 0.6) : 0;
          for (let k = 0; k <= K; k++) {
            if (dk > 0 && k < 8) {
              const v = gc[k] / NG, grow = U.clamp(dk * 8 - k * 0.8, 0, 1);
              if (grow > 0) p.rect(X(k) - bw / 2, y0, bw, Y(v * grow) - y0, { fill: Theme.a('gold', 0.78), stroke: false });
            }
            if (showBin > 0) { const b = binAt(n, lam, k); if (b > 1e-4) p.rect(X(k) - bw * 0.38, y0, bw * 0.76, Y(b) - y0, { fill: Theme.a('accent', 0.55 * showBin), color: Theme.a('accent', showBin), width: 1.2, glow: false }); }
            const pa = A.reached('grow') ? 1 : A.e('slots', 0.55, 0.8);
            if (pa > 0) p.rect(X(k) - bw / 2, y0, bw, Y(PR3.pois(lam, k)) - y0, { color: Theme.a('blue', pa), width: 1.8, glow: false });
          }
          // 时间轴：90 分钟切成 n 段（前三步）
          const tlA = 1 - A.e('data', 0, 0.3);
          if (tlA > 0) p.group(tlA, () => {
            const ni = Math.max(2, Math.round(n)), tx0 = 1.0, tx1 = 7.2, ty = 5.45;
            p.rect(tx0, ty - 0.13, tx1 - tx0, 0.26, { fill: Theme.a('ink2', 0.06), color: Theme.a('ink2', 0.5), width: 1, glow: false });
            if (ni <= 120) for (let i = 1; i < ni; i++) { const x = lerp(tx0, tx1, i / ni); p.seg(x, ty - 0.13, x, ty + 0.13, { color: Theme.a('ink2', ni > 40 ? 0.25 : 0.55), width: 1, glow: false }); }
            slots(ni, lam).forEach(i => p.dot(lerp(tx0, tx1, (i + 0.5) / ni), ty, { r: 4, color: c.accent }));
            p.label('0′', tx0, ty, { dy: -16, align: 'center', size: 10.5, num: true, color: c.muted });
            p.label('90′', tx1, ty, { dy: -16, align: 'center', size: 10.5, num: true, color: c.muted });
          });
          if (A.reached('data')) {
            const obs = [gc[0], gc[1], gc[2], gc[3], NG - gc[0] - gc[1] - gc[2] - gc[3]];
            const ex = PR3.poisPmf(L0, 4).map(v => v * NG); ex.push(NG - ex.reduce((a, b) => a + b, 0));
            const chi = obs.reduce((s, o, i) => s + (o - ex[i]) ** 2 / ex[i], 0);
            const ka = A.e('data', 0.7, 0.85);
            if (ka > 0) p.tex('chi', '\\chi^2\\approx' + U.fmt(chi, 2, { fixed: true }) + '\\ \\ (3\\ \\text{个自由度})', 6.8, 5.3, { size: 16, alpha: ka, bg: true });
            Film.hud(p, [['队·场', String(Math.round(NG * dk)), 'gold'], ['λ', U.fmt(L0, 4), 'blue']], { alpha: mainA * A.e('data', 0, 0.2) });
          } else {
            Film.hud(p, [['段数 n', PR.big(Math.round(n)), 'accent'], ['每段 p = λ/n', U.fmt(lam / Math.max(2, n), 4)], ['λ = np', U.fmt(lam, 2), 'blue'], ['距离', U.fmt(tvDist(n, lam), 4), 'violet']], { right: true, x: 16, y: 6, alpha: mainA * (A.reached('grow') ? 1 : A.e('slots', 0.5, 0.75)), size: 14 });
          }
        });

        /* ---------- 第五步：三份数据并排 ---------- */
        const tA = A.vis('three', 'three', 0.8, 0.6);
        if (tA > 0) p.group(tA, () => {
          const sets = [
            { name: '马蹄 · 1898', data: HORSES, K: 4 },
            { name: '进球 · 2022', data: gc.slice(0, 6), K: 5 },
            { name: 'α 粒子 · 1910', data: RUTH.slice(0, 11), K: 10 },
          ];
          const full = [HORSES, gc, RUTH];
          sets.forEach((S, i) => {
            const F = full[i]; let N = 0, sum = 0; F.forEach((v, k) => { N += v; sum += v * k; }); const lam = sum / N;
            const bx0 = 0.4 + i * 3.25, bx1 = bx0 + 2.95, by0 = 0.9, by1 = 4.6;
            const ymax = Math.max(...S.data.map(v => v / N), PR3.pois(lam, Math.floor(lam))) * 1.15;
            const X = k => lerp(bx0, bx1, (k + 0.5) / (S.K + 1)), Y = v => by0 + (by1 - by0) * v / ymax, bw = (bx1 - bx0) / (S.K + 1) * 0.7;
            const g = A.e('three', 0.05 + i * 0.12, 0.35 + i * 0.12);
            Film.axisH(p, by0, bx0, bx1 + 0.1, { alpha: tA, key: 'tx' + i });
            S.data.forEach((v, k) => {
              p.rect(X(k) - bw / 2, by0, bw, Y(v / N * g) - by0, { fill: Theme.a('gold', 0.78), stroke: false });
              p.rect(X(k) - bw / 2, by0, bw, Y(PR3.pois(lam, k)) - by0, { color: c.blue, width: 1.5, glow: false });
              if (S.K <= 5 || k % 2 === 0) p.label(String(k), X(k), by0, { dy: 11, align: 'center', size: 10, num: true, color: c.muted });
            });
            p.tex('tn' + i, '\\text{' + S.name + '}', (bx0 + bx1) / 2, 5.4, { size: 14, color: 'ink2' });
            const k2 = A.e('three', 0.4 + i * 0.08, 0.55 + i * 0.08);
            if (k2 > 0) p.tex('tl' + i, '\\lambda=\\cP{' + U.fmt(lam, 2, { fixed: true }) + '}', (bx0 + bx1) / 2, 4.95, { size: 15, alpha: k2 });
          });
          const fin = A.e('three', 0.75, 0.9);
          if (fin > 0) p.tex('fin', 'P(X=k)=\\cP{e^{-\\lambda}\\dfrac{\\lambda^k}{k!}}', 5, 0.25, { size: 17, alpha: fin, bg: true });
        });
      },
    },
  });
})();
