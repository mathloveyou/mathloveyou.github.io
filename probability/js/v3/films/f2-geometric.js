/* =========================================================
   长镜头 · 卷三第二章 —— 等待的阶梯（插在 geometric 章的 memory 之后）
   两种名义 25% 的暴击并排：上面每一下独立（几何分布），下面是 PRD（第 n 下的暴击率为 nC，C = PR3.prdC(0.25)）。
   → roll    ：两条攻击序列滚动；每一下的柱高是"距上次暴击已经几下"，暴击时归零——一级级的阶梯
   → collect ：把两次暴击之间的间隔收集成直方图（金），与理论轮廓（蓝：几何；绿：PRD）对上
   → cut     ：截掉已经等过的 m 下（m 从 0 到 5），重画剩下的等待：独立的形状不变，PRD 的变短
   → hazard  ："已经连续 n 下没暴击，下一下暴击"的条件概率：独立是水平线，PRD 一路升到 1
   → mean    ：平均还要等几下：独立恒为 4，PRD 越等越短
   画面是时间的纯函数：两条序列由固定种子生成一次，理论分布精确计算。
   ========================================================= */
(function () {
  'use strict';
  const P0 = 0.25, NSEQ = 1600;
  let DATA = null;
  function data() {
    if (DATA) return DATA;
    const Cc = PR3.prdC(P0);
    const r1 = PR.rng(2502), r2 = PR.rng(2503), f = PR3.prd(r2, Cc);
    const mk = hit => {
      const crit = [], cnt = [], gaps = []; let c = 0;
      for (let i = 0; i < NSEQ; i++) { const h = hit(); crit.push(h); c++; if (h) { gaps.push(c); c = 0; } cnt.push(h ? 0 : c); }
      return { crit, cnt, gaps };
    };
    const I = mk(() => r1() < P0), Pd = mk(f);
    // 理论：几何（下标 1..400）与 PRD 的间隔分布
    const geo = [0]; for (let k = 1; k <= 400; k++) geo.push(Math.pow(1 - P0, k - 1) * P0);
    const prd = [0]; let s = 1; for (let n = 1; s > 1e-12 && n < 400; n++) { const h = Math.min(1, n * Cc); prd.push(s * h); s *= 1 - h; }
    const cond = (d, m) => { let tail = 0; for (let k = m + 1; k < d.length; k++) tail += d[k]; const o = [0]; for (let k = m + 1; k < d.length; k++) o.push(tail > 0 ? d[k] / tail : 0); return o; };
    const mean = d => { let a = 0, w = 0; d.forEach((v, k) => { a += k * v; w += v; }); return w > 0 ? a / w : 0; };
    const condG = [], condP = [], meanG = [], meanP = [];
    for (let m = 0; m <= 12; m++) { condG.push(cond(geo, m)); condP.push(cond(prd, m)); meanG.push(mean(condG[m])); meanP.push(mean(condP[m])); }
    DATA = { Cc, I, Pd, geo, prd, condG, condP, meanG, meanP };
    return DATA;
  }

  const YT = 3.55, YB = 0.55, KH = 14;          // 两行的基线；直方图显示到第 14 下
  const HX = k => 0.55 + (k - 0.5) * 0.62;       // 直方图第 k 柱的中心
  const YS = 2.15 / 0.3;                          // 概率 → 高度
  const AX = n => 0.9 + n * 0.64, AY = y => 0.7 + y * 4.6;   // 第四、五步的坐标

  function hist(p, base, theory, sample, tcol, alpha) {
    const c = Theme.c;
    p.group(alpha, () => {
      p.seg(0.3, base, HX(KH) + 0.4, base, { color: c.axis, width: 1, glow: false });
      for (let k = 1; k <= KH; k++) {
        const x = HX(k), w = 0.46;
        if (sample && sample[k] > 0) p.rect(x - w / 2, base, w, sample[k] * YS, { fill: Theme.a(c.gold, 0.78), stroke: false });
        const t = theory[k] || 0;
        p.rect(x - w / 2, base, w, t * YS, { fill: Theme.a(tcol, sample ? 0.06 : 0.2), color: tcol, width: 1.4, glow: false });
      }
      for (const k of [1, 4, 8, 12]) p.tex('hk' + base + k, String(k), HX(k), base, { dy: 11, size: 11, color: 'muted' });
    });
  }

  Book.film('geometric', {
    after: 'memory', id: 'film', title: '长镜头：等待的阶梯',
    intro: [
      '这一幕是一段**长镜头**：两种名义 25% 的暴击并排滚动，上面每一下独立，下面是 PRD。每一下的柱高是"距上次暴击已经几下"——一级级的阶梯，暴击时归零。',
      '然后把等待收集成分布，再截掉已经等过的部分，看剩下的等待变不变。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步。',
    ],
    outro: [
      '留意"变化中的不变"：截掉多少，上面那行剩下的等待都是同一个形状——这就是无记忆。下面那行每截一次就短一截。证明幕会说明：只有几何分布能保持不变。',
    ],
    film: {
      title: '等待的阶梯',
      aspect: 0.62,
      legend: [['blue', '独立：几何'], ['green', 'PRD'], ['accent', '暴击'], ['gold', '收集到 / 剩下的等待']],
      plot: { equal: false, axes: false, grid: false },
      steps: [
        { id: 'roll', dur: 15, title: '两条攻击序列', tex: 'P(\\text{暴击})=25\\%\\quad\\text{vs}\\quad P(\\text{第 }n\\text{ 下暴击})=nC',
          say: [[0, '上面每一下独立地掷 25%；下面是 PRD，长期的暴击率也是 25%。'], [0.35, '柱高是"距上次暴击已经几下"。没暴击就往上爬一级，暴击就归零。'], [0.7, '上面的阶梯偶尔爬得很高；下面的很少超过五六级。']] },
        { id: 'collect', dur: 15, title: '把间隔收集起来', tex: 'P(T=k)=(1-p)^{k-1}p',
          say: [[0, '每次归零，就记下这一段爬了几级：两次暴击之间隔了几下。'], [0.4, '收集得越多，金色的频率越贴近理论：上面是几何分布，下面是 PRD 的间隔分布。'], [0.75, '两者平均都是 4 下，形状却很不一样。']] },
        { id: 'cut', dur: 18, title: '截掉已经等过的', tex: 'P(T-m=j\\mid T>m)\\ \\overset{?}{=}\\ P(T=j)',
          say: [[0, '假设已经连续 $m$ 下没暴击。把分布里前 $m$ 柱截掉，剩下的重新归一，再挪回起点。'], [0.35, '上面那行：截掉 1 下、2 下、5 下，金色和蓝色轮廓始终重合。剩下的等待和从头开始一模一样。'], [0.7, '下面那行：每截一次，剩下的等待就短一截。PRD 记得你等了多久。']] },
        { id: 'hazard', dur: 12, title: '下一下的条件概率', tex: 'h(n)=P(T=n+1\\mid T>n)',
          say: [[0, '换一个角度：已经连续 $n$ 下没暴击，下一下暴击的条件概率是多少？'], [0.4, '{p|独立}：一条水平线，永远是 25%。{b|PRD}：$(n+1)C$，一路升到 100%。']] },
        { id: 'mean', dur: 10, title: '平均还要等多久', tex: 'E[T-m\\mid T>m]',
          say: [[0, '已经等了 $m$ 下，平均还要等几下？'], [0.4, '独立：永远是 4 下。PRD：越等越短。只有几何分布是平的。']] },
      ],
      camera(p) { p.camera(0, 10, 0, 6.2); },
      draw(p, A) {
        const c = Theme.c, D = data();

        /* ---- 第一步：阶梯 ---- */
        const aRoll = A.reached('collect') ? 1 - A.e('collect', 0, 0.15) : 1;
        if (aRoll > 0) {
          const WIN = 46, dx = 9.1 / WIN;
          const nShown = A.reached('collect') ? Math.round(A.total) : Math.max(1, Math.floor(A.sec('roll') * 6.5));
          const n = Math.min(NSEQ, nShown), off = Math.max(0, n - WIN);
          p.group(aRoll, () => {
            [[D.I, YT, c.blue, '\\text{独立}'], [D.Pd, YB, c.green, '\\text{PRD}']].forEach(([S, base, col, name], row) => {
              p.seg(0.4, base, 9.6, base, { color: c.axis, width: 1, glow: false });
              p.tex('rn' + row, name, 0.4, base + 2.35, { ax: 0, size: 14, color: row ? 'green' : 'blue' });
              let mx = 0;
              for (let i = 0; i < n; i++) mx = Math.max(mx, S.cnt[i]);
              for (let i = off; i < n; i++) {
                const x = 0.5 + (i - off) * dx, h = Math.min(13, S.cnt[i]) * 0.165;
                if (S.crit[i]) p.dot(x + dx * 0.4, base + 0.1, { r: 3.6, color: c.accent, ring: 0 });
                else p.rect(x, base, dx * 0.8, h, { fill: Theme.a(col, 0.55), color: col, width: 0.8, glow: false });
              }
              p.tex('mx' + row, '\\text{最高 }' + mx + '\\text{ 级}', 9.6, base + 2.35, { ax: 1, size: 13, color: 'gold' });
            });
          });
        }

        /* ---- 第二、三步：直方图与截断 ---- */
        const aHist = !A.reached('collect') ? 0 : A.e('collect', 0.1, 0.25) * (A.reached('hazard') ? 1 - A.e('hazard', 0, 0.12) : 1);
        if (aHist > 0) {
          if (!A.reached('cut')) {
            const frac = A.e('collect', 0.15, 0.85);
            const sample = S => { const G = Math.max(1, Math.floor(S.gaps.length * frac)), h = new Array(KH + 2).fill(0); for (let i = 0; i < G; i++) if (S.gaps[i] <= KH) h[S.gaps[i]] += 1 / G; return { h, G }; };
            const sI = sample(D.I), sP = sample(D.Pd);
            hist(p, YT, D.geo, sI.h, c.blue, aHist);
            hist(p, YB, D.prd, sP.h, c.green, aHist);
            p.tex('gI', '\\text{间隔 }' + sI.G, 9.6, YT + 2.35, { ax: 1, size: 13, color: 'gold', alpha: aHist });
            p.tex('gP', '\\text{间隔 }' + sP.G, 9.6, YB + 2.35, { ax: 1, size: 13, color: 'gold', alpha: aHist });
          } else {
            const s = A.reached('hazard') ? 5 : 5 * A.e('cut', 0.08, 0.92), m0 = Math.floor(s), u = s - m0, m1 = Math.min(12, m0 + 1);
            const mix = (a, b) => { const o = []; for (let k = 0; k <= KH; k++) o.push((1 - u) * (a[k] || 0) + u * (b[k] || 0)); return o; };
            hist(p, YT, D.geo, mix(D.condG[m0], D.condG[m1]), c.blue, aHist);
            hist(p, YB, D.prd, mix(D.condP[m0], D.condP[m1]), c.green, aHist);
            const mShow = Math.round(s);
            p.tex('cm', '\\text{已经等了 } m=' + mShow + '\\text{ 下}', 5, 6.0, { size: 15, color: 'gold', alpha: aHist });
            const mg = (1 - u) * D.meanG[m0] + u * D.meanG[m1], mp = (1 - u) * D.meanP[m0] + u * D.meanP[m1];
            p.tex('cmI', '\\text{平均还要 }' + mg.toFixed(2), 9.6, YT + 2.0, { ax: 1, size: 13, color: 'blue', alpha: aHist });
            p.tex('cmP', '\\text{平均还要 }' + mp.toFixed(2), 9.6, YB + 2.0, { ax: 1, size: 13, color: 'green', alpha: aHist });
          }
          p.tex('hI', '\\text{独立}', 0.4, YT + 2.35, { ax: 0, size: 14, color: 'blue', alpha: aHist });
          p.tex('hP', '\\text{PRD}', 0.4, YB + 2.35, { ax: 0, size: 14, color: 'green', alpha: aHist });
        }

        /* ---- 第四、五步：风险与平均剩余 ---- */
        if (A.reached('hazard')) {
          const aAx = A.e('hazard', 0.05, 0.18);
          const aH = A.reached('mean') ? 1 - A.e('mean', 0, 0.15) : aAx;
          const aM = A.reached('mean') ? A.e('mean', 0.05, 0.2) : 0;
          p.group(aAx, () => {
            p.seg(AX(0) - 0.15, AY(0), AX(12) + 0.3, AY(0), { color: c.axis, width: 1, glow: false });
            p.seg(AX(0) - 0.15, AY(0), AX(0) - 0.15, AY(1.05), { color: c.axis, width: 1, glow: false });
            for (const n of [0, 4, 8, 12]) p.tex('ax' + n, String(n), AX(n), AY(0), { dy: 12, size: 11, color: 'muted' });
            p.tex('axl', A.reached('mean') ? 'm' : 'n', AX(12) + 0.3, AY(0), { dx: 6, dy: -10, ax: 0, size: 14, color: 'muted' });
          });
          if (aH > 0) {
            const k = A.reached('mean') ? 12 : Math.floor(12 * A.e('hazard', 0.2, 0.6));
            p.group(aH, () => {
              p.tex('h1', '100\\%', AX(0) - 0.15, AY(1), { dx: -6, ax: 1, size: 11, color: 'muted' });
              p.tex('h25', '25\\%', AX(0) - 0.15, AY(0.25), { dx: -6, ax: 1, size: 11, color: 'muted' });
              const a = [], b = [];
              for (let n = 0; n <= k; n++) { a.push([AX(n), AY(P0)]); b.push([AX(n), AY(Math.min(1, (n + 1) * D.Cc))]); }
              p.path(a, { color: c.blue, width: 2.4 }); p.path(b, { color: c.green, width: 2.4 });
              a.forEach(q => p.dot(q[0], q[1], { r: 3.4, color: c.blue, ring: 0 }));
              b.forEach(q => p.dot(q[0], q[1], { r: 3.4, color: c.green, ring: 0 }));
              p.tex('htl', 'P(\\text{下一下暴击}\\mid\\text{已连续 }n\\text{ 下没暴击})', 5, 6.0, { size: 15, color: 'ink' });
            });
          }
          if (aM > 0) {
            const k = Math.floor(10 * A.e('mean', 0.15, 0.6)), sc = 1 / 5;
            p.group(aM, () => {
              p.tex('m4', '4', AX(0) - 0.15, AY(4 * sc), { dx: -6, ax: 1, size: 11, color: 'muted' });
              p.tex('m0', '0', AX(0) - 0.15, AY(0), { dx: -6, ax: 1, size: 11, color: 'muted' });
              const a = [], b = [];
              for (let m = 0; m <= k; m++) { a.push([AX(m), AY(D.meanG[m] * sc)]); b.push([AX(m), AY(D.meanP[m] * sc)]); }
              p.path(a, { color: c.blue, width: 2.4 }); p.path(b, { color: c.green, width: 2.4 });
              a.forEach(q => p.dot(q[0], q[1], { r: 3.4, color: c.blue, ring: 0 }));
              b.forEach(q => p.dot(q[0], q[1], { r: 3.4, color: c.green, ring: 0 }));
              p.tex('mtl', '\\text{已经等了 }m\\text{ 下，平均还要等几下}', 5, 6.0, { size: 15, color: 'ink' });
              if (k >= 10) {
                p.tex('mI', '\\text{独立：' + D.meanG[10].toFixed(2) + '}', AX(10), AY(D.meanG[10] * sc), { dy: -14, ax: 1, size: 13, color: 'blue' });
                p.tex('mP', '\\text{PRD：' + D.meanP[10].toFixed(2) + '}', AX(10), AY(D.meanP[10] * sc), { dy: -14, ax: 1, size: 13, color: 'green' });
              }
            });
          }
        }
      },
    },
  });
})();
