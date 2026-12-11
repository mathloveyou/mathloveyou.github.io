/* =========================================================
   长镜头 · 卷二第八章 —— 一项一项，积出钟形
   e^{-x²} 的泰勒多项式一项一项贴住钟形（呼应卷一封面）
   → 竖线向两边扫，面积函数长成 S 形
   → 逐项积分的多项式一项一项贴住 S 形
   → 在 x = 1/√2（±1σ）处，棣莫弗的和一位位收敛到 0.682689
   → 镜头换成 100 枚硬币的柱状图：39.5 到 60.5 的曲线下面积 96.43%，21 根柱子 96.48%
   换元 k = 50 + 5√2·t 把钟形 e^{-t²} 恰好变成硬币的正态密度，所以最后一步的镜头是连续的。
   ========================================================= */
(function () {
  'use strict';
  const SQPI = Math.sqrt(Math.PI), S2 = Math.SQRT2;
  const bell = x => Math.exp(-x * x);
  const area = x => SQPI / 2 * V2.erf(x);
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  /** 钟形的世界（t）与硬币的世界（k = 50 + 5√2·t，高度乘 1/(5√(2π))） */
  const TV = { xmin: -3.45, xmax: 3.45, ymin: -1.32, ymax: 1.62 };
  const KS = 5 * S2, KH = 1 / (5 * Math.sqrt(2 * Math.PI));
  const toK = v => ({ xmin: 50 + KS * v.xmin, xmax: 50 + KS * v.xmax, ymin: v.ymin * KH, ymax: v.ymax * KH });
  const CV = { xmin: 27.2, xmax: 72.8, ymin: -0.028, ymax: 0.105 };
  const dens = k => KH * bell((k - 50) / KS);
  const PMF = [];
  for (let k = 0; k <= 100; k++) PMF[k] = V2.binomPMF(100, k);
  const P_CURVE = 2 * V2.Phi(2.1) - 1, P_BARS = V2.binomRange(100, 40, 60);
  /** 柱子从中间往两边长出来 */
  const ORDER = Array.from({ length: 45 }, (_, i) => 28 + i).sort((a, b) => Math.abs(a - 50) - Math.abs(b - 50) || a - b);
  /** ±1σ：x = 1/√2，2/√π × 部分和 */
  const X1 = 1 / S2, SIG_TRUE = 2 * V2.Phi(1) - 1;
  const SIG = (() => { const out = []; let s = 0, t = X1; for (let n = 0; n < 9; n++) { s += t; out.push({ n, v: 2 / SQPI * s, P: s }); t = -t * X1 * X1 * (2 * n + 1) / ((n + 1) * (2 * n + 3)); } return out; })();

  /** 第 j 个多项式：前 j 项全部，第 j 项乘 λ（形变）；integ：逐项积分之后的多项式 */
  function poly(j, lam, integ) {
    return x => {
      let s = 0, a = integ ? x : 1;
      const u = -x * x;
      for (let n = 0; n <= j; n++) {
        const t = integ ? a / (2 * n + 1) : a;
        s += n === j ? lam * t : t;
        a *= u / (n + 1);
      }
      return s;
    };
  }
  /** 一步之内的时刻 s：已经长好的项、正在长的项与进度 */
  function stage(s, t0, dt, morph, count) {
    let j = -1, lam = 0;
    for (let i = 0; i < count; i++) {
      const u = (s - t0 - i * dt) / morph;
      if (u <= 0) break;
      j = i; lam = U.smooth(Math.min(1, u));
    }
    return { j, lam };
  }
  /** 贴合范围（两边对称）：从 0 往右扫，误差超过 tol 就停 */
  function reach(P, f, tol) {
    let b = 0;
    for (let x = 0; x <= 3.5; x += 0.01) { if (Math.abs(P(x) - f(x)) > tol) break; b = x; }
    return b;
  }
  /** 金色光带：贴合的范围 */
  function litBand(p, b, alpha) {
    const C = Theme.c, lit = U.smooth(b / 0.25) * alpha;
    if (lit <= 0.01) return;
    p.px(c => {
      const g = c.createLinearGradient(0, 0, 0, p.H);
      g.addColorStop(0, Theme.a(C.gold, 0)); g.addColorStop(0.5, Theme.a(C.gold, 0.1)); g.addColorStop(1, Theme.a(C.gold, 0));
      c.globalAlpha = lit * p.ga; c.fillStyle = g;
      c.fillRect(p.X(-b), 0, p.X(b) - p.X(-b), p.H);
    });
    p.seg(-b, 0, b, 0, { color: C.gold, width: 4, cap: 'butt', alpha: lit * 0.9 });
  }
  function texBell(d) {
    const t = n => (n === 0 ? '1' : n === 1 ? '-x^2' : (n % 2 ? '-' : '+') + '\\tfrac{x^{' + 2 * n + '}}{' + n + '!}');
    if (d <= 3) { let s = ''; for (let n = 0; n <= d; n++) s += t(n); return '\\e^{-x^2}\\approx ' + s; }
    return '\\e^{-x^2}\\approx 1-x^2+\\tfrac{x^4}{2!}-\\cdots' + t(d);
  }
  function texInt(d) {
    const t = n => (n === 0 ? 'x' : n === 1 ? '-\\tfrac{x^3}{3}' : (n % 2 ? '-' : '+') + '\\tfrac{x^{' + (2 * n + 1) + '}}{' + (2 * n + 1) + '\\cdot ' + n + '!}');
    if (d <= 2) { let s = ''; for (let n = 0; n <= d; n++) s += t(n); return 'A(x)\\approx ' + s; }
    return 'A(x)\\approx x-\\tfrac{x^3}{3}+\\cdots' + t(d);
  }
  /** 已经进入硬币的世界（最后一步的头 7% 先淡出钟形世界里的东西，镜头随后无缝换成硬币坐标） */
  const inCoins = A => A.reached('coins') && A.p('coins') >= 0.07;

  Book.film('series', {
    after: 'termwise', id: 'film', title: '长镜头：一项一项，积出钟形',
    intro: [
      '这段**长镜头**把整章串起来：钟形曲线的泰勒多项式一项一项贴上去，逐项积分之后又一项一项贴住面积函数；再用它算出棣莫弗的 $0.682689$，最后回到 100 枚硬币。',
    ],
    outro: ['留意光带：离 $0$ 越远，要的项越多。下一幕仔细算一算"加到第几项才够"。'],
    film: {
      title: '一项一项，积出钟形',
      aspect: 0.62,
      legend: [['blue', '$\\e^{-x^2}$ 与面积'], ['accent', '泰勒多项式'], ['violet', '面积函数'], ['gold', '贴合范围']],
      plot: { grid: false, axes: false },
      steps: [
        { id: 'taylor', dur: 18, title: '一项一项，贴住钟形', tex: '\\cf{\\e^{-x^2}}=1-x^2+\\dfrac{x^4}{2!}-\\dfrac{x^6}{3!}+\\cdots',
          say: ['钟形曲线 $\\e^{-x^2}$：它写不出原函数，却写得出泰勒级数。', '一项一项加上去：$1$，$1-x^2$，$1-x^2+\\frac{x^4}{2}$……金色标出贴合的范围。', '项数越多，贴得越远——就像卷一的封面。'] },
        { id: 'sweep', dur: 13, title: '面积函数：一条 S 形曲线', tex: '\\cv{A(x)}=\\int_0^{\\cx x}\\cf{\\e^{-t^2}}\\,dt',
          say: ['把面积累积起来：竖线从 $0$ 出发向两边扫，扫过的面积就是 $A(x)$。', '它长成一条 S 形曲线，两端趋向 $\\pm\\frac{\\sqrt\\pi}{2}\\approx\\pm0.886$。', '这条曲线存在，却没有初等公式（第四章）。'] },
        { id: 'termwise', dur: 17, title: '逐项积分，贴住 S 形', tex: '\\cv{A(x)}=x-\\dfrac{x^3}{3}+\\dfrac{x^5}{5\\cdot2!}-\\dfrac{x^7}{7\\cdot3!}+\\cdots',
          say: ['每一项都是幂，积分只需套公式：$\\int_0^x t^{2n}dt=\\frac{x^{2n+1}}{2n+1}$。', '逐项积出来的多项式，一条接一条贴上紫色的 S 形。', '只用加减乘除，想算到几位，就算到几位。'] },
        { id: 'sigma', dur: 15, title: '棣莫弗的 ±1σ', tex: '\\frac{2}{\\sqrt\\pi}\\int_0^{1/\\sqrt2}\\cf{\\e^{-t^2}}\\,dt=0.682689\\ldots',
          say: ['1733 年，棣莫弗要的是 $x=\\frac{1}{\\sqrt2}$ 处的值：它对应正态分布的 $\\pm1$ 个标准差。', '代进去，一项一项地加，数字一位一位地稳定下来。', '$0.682689$——他在纸上算出的是 $0.682688$。'] },
        { id: 'coins', dur: 17, title: '回到 100 枚硬币', tex: 'P(40\\le X\\le 60)\\approx2\\Phi(2.1)-1=0.9643',
          say: ['回到钉板：抛 100 枚硬币，正面个数的分布就是这些柱子。', '同一条钟形曲线（均值 $50$，标准差 $5$）贴在柱子上；40 到 60 的柱子，正好盖住 $39.5$ 到 $60.5$。', '曲线下的面积 $96.43\\%$，柱子的精确和 $96.48\\%$——只差 $0.05$ 个百分点。'] },
      ],
      camera(p, A) {
        if (!inCoins(A)) { p.camera(TV.xmin, TV.xmax, TV.ymin, TV.ymax); return; }
        const v = Film.lerpView(toK(TV), CV, A.e('coins', 0.08, 0.32));
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        const C = Theme.c;
        if (inCoins(A)) { drawCoins(p, A); return; }
        const leave = A.reached('coins') ? 1 - A.e('coins', 0, 0.07) : 1;   // 换镜头之前，钟形世界里的东西先淡出

        /* ---------- 坐标轴 ---------- */
        const tickA = A.reached('sigma') ? 1 - A.e('sigma', 0, 0.1) : 1;
        Film.axisH(p, 0, -3.35, 3.35);                                  // 轴线本身一直在：换镜头时与硬币的轴首尾相接
        p.tex('axl', 'x', 3.35, 0, { dx: -4, dy: -10, ax: 1, ay: 1, color: 'muted', size: 15, alpha: leave });
        Film.ticksX(p, 0, [-3, -2, -1, 1, 2, 3], { alpha: tickA * leave });
        Film.axisV(p, 0, -1.25, 1.55, { alpha: leave });

        /* ---------- 钟形 ---------- */
        const bellA = 1 - 0.55 * A.e('termwise', 0, 0.08) + 0.55 * A.e('sigma', 0, 0.1);
        const to = U.lerp(TV.xmin, TV.xmax, A.e('taylor', 0.02, 0.14, U.sine));
        p.fn(bell, { from: TV.xmin - 0.1, to, color: C.blue, width: 2.6, alpha: bellA });
        p.tex('lb', '\\cf{\\e^{-x^2}}', -1.2, bell(-1.2), { dx: -8, ax: 1, ay: 1, size: 15, alpha: A.e('taylor', 0.1, 0.2) * leave * bellA });

        /* ---------- 1 泰勒多项式一项一项贴住钟形 ---------- */
        const tA = A.reached('sweep') ? 1 - A.e('sweep', 0, 0.08) : 1;
        if (tA > 0.002) p.group(tA, () => {
          const { j, lam } = stage(A.sec('taylor'), 1.8, 1.0, 0.62, 15);
          if (j < 0) return;
          const P = poly(j, lam, false);
          const b = reach(P, bell, 0.02);
          litBand(p, b, 1);
          for (let i = Math.max(0, j - 3); i < j; i++) p.fn(poly(i, 1, false), { color: C.accent, width: 1.1, alpha: 0.1 + 0.05 * (i - j + 3), glow: false });
          p.fn(P, { color: C.accent, width: 2.3 });
          const d = lam > 0.5 ? j : j - 1;
          p.texPx('pb', '\\ct{' + texBell(Math.max(0, d)) + '}', p.W / 2, 28, { size: 17, alpha: d >= 0 ? 1 : 0, bg: true });
          Film.hud(p, [['最高次', String(2 * Math.max(0, d)), 'accent'], ['贴合范围', '±' + b.toFixed(2), 'gold']], { right: true, row: true, gap: 112, y: 58 });
        });

        /* ---------- 2 面积函数：竖线扫过 ---------- */
        if (A.reached('sweep')) {
          const sw = 3.35 * A.e('sweep', 0.06, 0.78, U.sine);
          const shA = (A.reached('termwise') ? 1 - A.e('termwise', 0, 0.1) : 1) * leave;
          if (sw > 0.001) p.group(shA, () => p.shade(bell, -sw, sw, { fill: Theme.a('blue', .2) }));
          if (A.on('sweep')) {
            const la = 1 - A.e('sweep', 0.8, 0.95);
            for (const s of [-1, 1]) p.seg(s * sw, 0, s * sw, bell(sw), { color: C.accent, width: 2, alpha: la });
            Film.hud(p, [['x', '±' + sw.toFixed(2), 'gold'], ['面积 A(x)', '±' + area(sw).toFixed(4), 'violet']], { right: true, row: true, gap: 120, y: 58, alpha: A.vis('sweep', 'sweep', 0.5, 0.6) });
          }
          // S 形：扫的时候是一条亮线，之后变成一条光带（真值），让位给逐项积分的多项式
          const gk = A.e('termwise', 0, 0.1);
          if (sw > 0.001) p.fn(area, { from: -sw, to: sw, color: C.violet, width: U.lerp(2.6, 8, gk), alpha: U.lerp(1, 0.3, gk) * leave, glow: gk < 0.5 });
          const asA = A.e('sweep', 0.72, 0.9) * leave * (A.reached('sigma') ? 1 - 0.6 * A.e('sigma', 0, 0.1) : 1);
          if (asA > 0) {
            for (const s of [-1, 1]) p.seg(-3.35, s * SQPI / 2, 3.35, s * SQPI / 2, { color: C.violet, width: 1, dash: [3, 5], alpha: asA * 0.6, glow: false });
            p.tex('as1', '\\cv{\\tfrac{\\sqrt\\pi}{2}}', -3.3, SQPI / 2, { dy: -14, ax: 0, size: 14, alpha: asA });
            p.tex('as2', '\\cv{-\\tfrac{\\sqrt\\pi}{2}}', 3.3, -SQPI / 2, { dy: 14, ax: 1, size: 14, alpha: asA });
          }
          p.tex('lA', '\\cv{A(x)}', 2.15, area(2.15), { dy: 16, ax: 0.5, ay: 0, size: 15, alpha: A.e('sweep', 0.6, 0.75) * (1 - A.e('termwise', 0, 0.1)) });
        }

        /* ---------- 3 逐项积分的多项式贴住 S 形 ---------- */
        if (A.reached('termwise')) {
          const iA = (A.reached('sigma') ? 1 - A.e('sigma', 0, 0.1) : A.e('termwise', 0.02, 0.1)) * leave;
          if (iA > 0.002) p.group(iA, () => {
            const { j, lam } = stage(A.sec('termwise'), 1.6, 0.95, 0.55, 15);
            if (j < 0) return;
            const P = poly(j, lam, true);
            const b = reach(P, area, 0.01);
            litBand(p, b, 1);
            for (let i = Math.max(0, j - 3); i < j; i++) p.fn(poly(i, 1, true), { color: C.violet, width: 1.1, alpha: 0.1 + 0.05 * (i - j + 3), glow: false });
            p.fn(P, { color: C.violet, width: 2.3 });
            const d = lam > 0.5 ? j : j - 1;
            p.texPx('pi', '\\cv{' + texInt(Math.max(0, d)) + '}', p.W / 2, 28, { size: 17, alpha: d >= 0 ? 1 : 0, bg: true });
            Film.hud(p, [['项数', String(Math.max(1, d + 1)), 'violet'], ['贴合范围', '±' + b.toFixed(2), 'gold']], { right: true, row: true, gap: 112, y: 58 });
          });
        }

        /* ---------- 4 棣莫弗的 ±1σ：一位一位稳定 ---------- */
        if (A.reached('sigma')) {
          const sA = A.e('sigma', 0, 0.1) * leave;
          p.group(sA, () => {
            p.shade(bell, -X1, X1, { fill: Theme.a('blue', .28) });
            for (const s of [-1, 1]) p.seg(s * X1, -0.06, s * X1, 1.32, { color: C.gold, width: 1.3, dash: [5, 4], glow: false });
            p.tex('x1', '\\cx{\\tfrac{1}{\\sqrt2}}', X1, 1.32, { dy: -4, ay: 1, size: 14 });
            p.tex('x0', '\\cx{-\\tfrac{1}{\\sqrt2}}', -X1, 1.32, { dy: -4, ay: 1, size: 14 });
            const s = A.sec('sigma');
            const k = U.clamp(Math.floor((s - 2.2) / 1.05) + 1, 0, SIG.length);
            // S 形上的部分和：在真值两侧来回跳，越跳越近
            for (let i = 0; i < k; i++) {
              const y = SIG[i].P;
              if (i) p.seg(X1, SIG[i - 1].P, X1, y, { color: C.violet, width: 1.4, alpha: 0.7, glow: false });
              p.dot(X1, y, { color: C.violet, r: i === k - 1 ? 4.5 : 2.6, ring: i === k - 1 ? 1.5 : 0, glow: i === k - 1 });
            }
            // 草稿：2/√π × 部分和，对上的位标绿
            if (k > 0) {
              const lh = 17, W0 = 236, rowsN = k + 1;
              const x0 = p.W - W0 - 14, y0 = p.H - 14 - rowsN * lh - 12;
              const truth = SIG_TRUE.toFixed(10);
              p.px(c => {
                c.fillStyle = Theme.a(C.panel, 0.88);
                c.beginPath(); c.roundRect ? c.roundRect(x0, y0, W0, rowsN * lh + 14, 8) : c.rect(x0, y0, W0, rowsN * lh + 14); c.fill();
                c.font = '500 11px ' + MONO; c.textBaseline = 'middle'; c.textAlign = 'left';
                c.fillStyle = C.muted;
                c.fillText('项数   2/√π × 部分和', x0 + 12, y0 + 7 + lh / 2);
                c.font = '500 12.5px ' + MONO;
                for (let i = 0; i < k; i++) {
                  const yy = y0 + 7 + (i + 1.5) * lh, str = SIG[i].v.toFixed(10);
                  let m = 0;
                  while (m < str.length && str[m] === truth[m]) m++;
                  const fresh = i === k - 1 ? 1 : 0.62;
                  c.globalAlpha = p.ga * fresh;
                  c.fillStyle = C.ink2;
                  c.fillText(String(i + 1).padStart(2, ' '), x0 + 12, yy);
                  const xs = x0 + 60;
                  c.fillStyle = C.green; c.fillText(str.slice(0, m), xs, yy);
                  const w = c.measureText(str.slice(0, m)).width;
                  c.fillStyle = C.muted; c.fillText(str.slice(m), xs + w, yy);
                }
                c.globalAlpha = 1;
              });
            }
            const fin = A.e('sigma', 0.74, 0.86);
            p.texPx('sres', '\\tfrac{2}{\\sqrt\\pi}\\cv{A\\big(\\tfrac{1}{\\sqrt2}\\big)}=0.682689\\ldots\\quad\\text{棣莫弗（1733）：}0.682688', p.W / 2, 28, { size: 16, alpha: fin, bg: true });
          });
        }
      },
    },
  });

  /** 最后一步：100 枚硬币的柱状图与同一条钟形曲线 */
  function drawCoins(p, A) {
    const C = Theme.c;
    const cam = A.e('coins', 0.08, 0.32);
    const ax1 = U.lerp(50 + KS * 3.35, 72.3, cam);
    Film.axisH(p, 0, U.lerp(50 + KS * -3.35, 27.7, cam), ax1);
    p.tex('axk', '\\text{正面个数}', ax1, 0, { dx: -4, dy: -10, ax: 1, ay: 1, color: 'muted', size: 14, alpha: A.e('coins', 0.1, 0.25) });
    Film.ticksX(p, 0, [30, 40, 50, 60, 70], { alpha: A.e('coins', 0.14, 0.3) });
    const hl = A.e('coins', 0.56, 0.66);
    // 39.5 到 60.5 的曲线下面积
    if (hl > 0) p.group(hl, () => p.shade(dens, 39.5, 60.5, { fill: Theme.a('blue', .16) }));
    // 柱子：从中间往两边长出来
    ORDER.forEach((k, idx) => {
      const g = U.smooth((A.p('coins') - 0.13 - idx * 0.006) / 0.06);
      if (g <= 0) return;
      const inR = k >= 40 && k <= 60;
      const fa = inR ? 0.2 + 0.2 * hl : 0.2 - 0.12 * hl;
      const ea = inR ? 0.5 + 0.4 * hl : 0.45 - 0.25 * hl;
      p.rect(k - 0.5, 0, 1, PMF[k] * g, { fill: Theme.a('blue', fa), color: Theme.a('gold', ea), width: 1, glow: false });
    });
    p.fn(dens, { color: C.blue, width: 2.6 });
    if (hl > 0) {
      for (const k of [39.5, 60.5]) {
        p.seg(k, 0, k, 0.093, { color: C.gold, width: 1.3, dash: [5, 4], alpha: hl, glow: false });
        p.label(String(k), k, 0.093, { dy: -9, align: 'center', size: 11.5, num: true, color: C.gold, alpha: hl });
      }
    }
    const ha = A.e('coins', 0.7, 0.8);
    Film.hud(p, [['曲线下 · 39.5 到 60.5', (P_CURVE * 100).toFixed(2) + '%', 'blue'], ['21 根柱子之和（精确）', (P_BARS * 100).toFixed(2) + '%', 'gold']], { row: true, gap: 190, alpha: ha });
    const ea = A.e('coins', 0.84, 0.94);
    p.texPx('cend', '\\text{只差 }' + ((P_BARS - P_CURVE) * 100).toFixed(2) + '\\text{ 个百分点：用一条曲线，代替一根根柱子}', p.W / 2, p.H - 22, { size: 14, alpha: ea, bg: true });
  }
})();
