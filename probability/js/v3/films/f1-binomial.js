/* =========================================================
   长镜头 · 卷三第一章 —— 路径合并成柱（插在 shape 之后）
   1 tree    n = 4 次试验：16 条路径一条条点亮，每条终点记一笔，横放的柱子一格格长高
   2 merge   成功次数相同的路径汇合成一束：C(4,k) 条 × 每条 p^k q^(4−k)；路径换成按概率加粗的网格
   3 tilt    p 从 1/2 滑到 0.8、再到 0.25：网格的粗细跟着变，柱子挪动、变形
   4 grow    p 回到 1/2，n 从 4 长到 60：网格越来越密，柱子越来越像一座钟（紫色虚线是钟形曲线）
   5 glass   玻璃桥 B(18, 1/2)：重心 9，掉下 13 人以上（活下来不超过 3 人）约 4.8%
   画面是时间的纯函数；几条随机路径用固定种子 PR.rng 生成。
   坐标：路径从左（x = 0）走到右（x = LX），往上一步 = 成功；终点的纵坐标 (k − n/2)·g，g ∝ 1/√n（镜头随 n 拉远）；
         柱子横放在右边，长度 ∝ P(X = k)/g（面积不变）。
   ========================================================= */
(function () {
  'use strict';
  const LX = 5.6, BX = 6.25, CB = 10.2, TY = -2.95;   // TY：第 3 步里 p 的滑轨（横放在左下）
  const LF = [0]; for (let i = 1; i <= 200; i++) LF[i] = LF[i - 1] + Math.log(i);
  const bin = (n, p, k) => (k < 0 || k > n ? 0 : p <= 0 ? +(k === 0) : p >= 1 ? +(k === n) : Math.exp(LF[n] - LF[k] - LF[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p)));
  const gOf = n => 2.4 / Math.sqrt(Math.max(n, 4));
  const pop = m => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
  const NAME = ['败', '成'];
  /** 固定种子的几条随机路径（第 4、5 步用） */
  let RP = null;
  const randPaths = () => { if (RP) return RP; const r = PR.rng(1815); RP = [0, 1, 2, 3, 4, 5].map(() => U.range(60).map(() => r() < 0.5)); return RP; };

  /** 画按概率加粗的网格：n 层、成功率 p；alpha 整体透明度 */
  function lattice(p, n, pp, g, alpha) {
    if (alpha <= 0) return;
    const c = Theme.c, X = i => LX * i / n, Y = (i, s) => (s - i / 2) * g;
    p.px(ctx => {
      ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        for (let s = 0; s <= i; s++) {
          const w = bin(i, pp, s);
          if (w < 1e-5) continue;
          [[1, pp], [0, 1 - pp]].forEach(([up, q]) => {
            const we = w * q, x0 = p.X(X(i)), y0 = p.Y(Y(i, s)), x1 = p.X(X(i + 1)), y1 = p.Y(Y(i + 1, s + up));
            if ((y0 < -20 && y1 < -20) || (y0 > p.H + 20 && y1 > p.H + 20)) return;
            ctx.globalAlpha = alpha * p.ga * Math.min(0.95, 0.12 + 1.4 * Math.sqrt(we));
            ctx.strokeStyle = c.blue;
            ctx.lineWidth = Math.max(0.6, Math.min(9, 0.6 + 16 * we * Math.sqrt(n) / 2));
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          });
        }
      }
    });
  }
  /** 横放的柱子：vals[k]（概率），hl(k) → 朱色 */
  function hbars(p, n, vals, g, o = {}) {
    const c = Theme.c, th = Math.min(0.8 * g, 0.9);
    for (let k = 0; k <= n; k++) {
      const v = vals[k] || 0, y = (k - n / 2) * g, L = CB * v / g;
      if (Math.abs(y) > 3.6) continue;
      const hl = o.hl && o.hl(k);
      const fill = Theme.a(hl ? 'accent' : (o.gold ? 'gold' : 'blue'), hl ? 0.6 : (o.gold ? 0.75 : 0.35));
      if (L > 0.002) p.rect(BX, y - th / 2, L, th, g > 0.25 ? { fill, color: hl ? c.accent : (o.gold ? c.gold : c.blue), width: 1.2, glow: false } : { fill, stroke: false });
      const every = g > 0.5 ? 1 : g > 0.28 ? 3 : 10;
      if (k % every === 0 && o.labels !== false) p.label(String(k), BX - 0.12, y, { size: 10.5, num: true, color: c.muted, align: 'right' });
    }
  }

  /** 第 3 步里 p 随时间的走法：1/2 → 0.8 → 0.25 → 1/2 */
  function tiltP(A) {
    const u = A.p('tilt');
    return u < 0.35 ? U.lerp(0.5, 0.8, U.smooth(u / 0.3)) : u < 0.85 ? U.lerp(0.8, 0.25, U.smooth((u - 0.42) / 0.33)) : U.lerp(0.25, 0.5, U.smooth((u - 0.86) / 0.12));
  }

  Book.film('binomial', {
    after: 'shape', id: 'film', title: '长镜头：路径合并成柱',
    intro: [
      '这一幕是一段**长镜头**：$n$ 次试验的每一种结局是一条路径——往上一步是成功，往下一步是失败。成功次数相同的路径汇到同一个终点，堆成一根柱子。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：不论 $n$、$p$ 怎么变，每根柱子都是"到这个终点的路径条数 × 每条的概率"。$p$ 决定往哪边倾斜，$n$ 决定有多少条路——条数按 $\\binom nk$ 在中间堆得最高，于是 $n$ 一大，就堆出了一座钟。',
    ],
    film: {
      title: '路径合并成柱',
      aspect: 0.62,
      legend: [['gold', '路径'], ['blue', '$P(X=k)$'], ['violet', '重心 · 钟形'], ['accent', '焦点']],
      plot: { equal: false, xmin: -0.7, xmax: 10.3, ymin: -3.35, ymax: 3.35 },
      steps: [
        { id: 'tree', dur: 14, title: '一条路径，一种结局', tex: '2^4=16\\ \\text{条路径}',
          say: [[0, '罚四脚点球：每一脚进（往上）或不进（往下），一种结局就是一条路径。'], [0.3, '四步走完，共 2⁴ = 16 条路径。终点的高度只看往上走了几次——也就是成功几次。'], [0.7, 'p = 1/2 时每条路径一样可能，概率都是 1/16。每走完一条，它的终点那根柱子长高一格。']] },
        { id: 'merge', dur: 13, title: '同样多次成功，汇成一束', tex: 'P(X=k)=\\binom4k\\,p^k q^{4-k}',
          say: [[0, '成功 k 次的路径有 C(4, k) 条：1、4、6、4、1。它们走到同一个终点。'], [0.4, '把路径换成网格：每一段的粗细，是走过这一段的概率。'], [0.72, '终点的柱子 = 条数 × 每条的概率。']] },
        { id: 'tilt', dur: 14, title: 'p 滑动：柱子挪动、变形', tex: '\\text{重心 }\\cE{np}',
          say: [[0, '把每一步往上的概率 p 调大：往上的那些段变粗，柱子整体挪向上方。'], [0.45, '再把 p 调小：柱子挤到下面，拖着一条往上的尾巴。'], [0.85, '路径的条数没变，变的只是每条的分量。']] },
        { id: 'grow', dur: 16, title: 'n 变大：越来越像一座钟', tex: '\\text{宽度 }\\cE{\\sqrt{npq}}\\ \\propto\\ \\sqrt n',
          say: [[0, 'p 回到 1/2，把试验的次数 n 加上去：4、8、16……路径多得画不完，只留下网格。'], [0.35, '几条金色的随机路径东摇西晃，终点却多半落在中间。'], [0.72, '镜头按 √n 拉远，柱子的轮廓贴到一条钟形曲线上——第五章的正态分布。']] },
        { id: 'glass', dur: 11, title: '玻璃桥：B(18, ½)', tex: 'P(\\text{活下来}\\le3)=P(X\\ge13)\\approx4.8\\%',
          say: [[0, '回到扉页：18 对玻璃，每对以 1/2 的概率要一条命。掉下去的人数是 B(18, 1/2)，重心 9。'], [0.5, '朱色的柱子是掉下 13 人以上——活下来不超过 3 人，剧中的结局。约 4.8%。']] },
      ],
      draw(p, A) {
        const c = Theme.c;
        let n = 4, pp = 0.5;
        if (A.reached('tilt') && !A.reached('grow')) pp = A.param('p', tiltP(A));
        if (A.reached('grow') && !A.reached('glass')) n = Math.round(4 * Math.pow(15, A.e('grow', 0.03, 0.7, U.smooth)));
        if (A.reached('glass')) n = 18;
        const g = gOf(n), X = i => LX * i / n;

        /* ---- 坐标说明 ---- */
        p.seg(0, 0, LX, 0, { color: Theme.a('ink2', 0.18), width: 1, dash: [3, 5], glow: false });
        p.seg(BX, -3.3, BX, 3.3, { color: c.axis, width: 1, glow: false });
        p.label('成功 ↑', LX, 3.05, { size: 11, color: c.muted, align: 'right' });
        p.label('失败 ↓', LX, -3.05, { size: 11, color: c.muted, align: 'right' });

        /* ---- 第 3 步：p 的滑轨（暂停时可拖） ---- */
        if (A.on('tilt')) {
          p.seg(0.6, TY, 4.6, TY, { color: Theme.a('blue', 0.35), width: 3, glow: false });
          p.label('p', 0.45, TY, { size: 13, math: true, color: c.blue, align: 'right' });
          p.label('0', 0.6, TY, { size: 10, num: true, color: c.muted, align: 'center', dy: 12 });
          p.label('1', 4.6, TY, { size: 10, num: true, color: c.muted, align: 'center', dy: 12 });
          p.dot(0.6 + 4 * pp, TY, { r: 5, color: c.blue });
        }

        /* ---- 第 1 步：16 条路径一条条点亮 ---- */
        const inTree = !A.past('tree') || (A.on('merge') && A.p('merge') < 0.45);
        if (inTree) {
          const lit = A.reached('merge') ? 16 : Math.floor(16 * A.p('tree', 0.06, 0.88)) + (A.p('tree') >= 0.88 ? 0 : 1);
          const shown = Math.min(16, lit);
          const fade = A.reached('merge') ? 1 - A.e('merge', 0.3, 0.45) : 1;
          const cnt = [0, 0, 0, 0, 0];
          p.group(fade, () => {
            for (let m = 0; m < shown; m++) {
              const bits = [3, 2, 1, 0].map(j => (m >> j) & 1);
              const cur = !A.reached('merge') && m === shown - 1 && A.p('tree') < 0.88;
              const pts = [[0, 0]]; let s = 0;
              bits.forEach((b, i) => { s += b; pts.push([X(i + 1), (s - (i + 1) / 2) * g]); });
              p.path(pts, { color: cur ? c.accent : Theme.a('gold', 0.55), width: cur ? 3 : 1.6, glow: cur });
              if (cur) {
                p.label(bits.map(b => NAME[b]).join(' '), 0.1, 2.75, { size: 14, color: c.accent });
                p.dot(pts[4][0], pts[4][1], { r: 5, color: c.accent });
              }
              cnt[s]++;
            }
          });
          // 横放的柱子：数到的路径 / 16（p = 1/2）
          if (!A.reached('merge')) hbars(p, 4, cnt.map(v => v / 16), g, { gold: true });
          Film.hud(p, [['点亮的路径', shown + ' / 16', 'gold']], { x: 18, y: p.Y(-2.15) });
        }

        /* ---- 第 2–5 步：网格与柱子 ---- */
        if (A.reached('merge')) {
          const la = A.reached('tilt') ? 1 : A.e('merge', 0.35, 0.55);
          lattice(p, n, pp, g, la * (A.reached('grow') ? 0.85 : 1));
          const vals = []; for (let k = 0; k <= n; k++) vals.push(bin(n, pp, k));
          const isGlass = A.reached('glass');
          hbars(p, n, vals, g, { hl: isGlass ? (k => k >= 13 && A.p('glass') > 0.45) : null });
          if (A.on('merge')) {
            const a = A.e('merge', 0.68, 0.8);
            [1, 4, 6, 4, 1].forEach((m, k) => p.label(m + ' 条 × 1/16', Math.min(BX + CB * vals[k] / g + 0.12, 8.2), (k - 2) * g, { size: 11.5, mono: true, color: c.ink, bg: true, alpha: a }));
          }
          // 重心
          const mu = (n * pp - n / 2) * g;
          if (Math.abs(mu) < 3.3) {
            p.seg(BX - 0.05, mu, 9.95, mu, { color: c.violet, width: 1.4, dash: [5, 4], glow: false, alpha: A.reached('tilt') ? 1 : 0 });
            if (A.reached('tilt')) p.label('np', 10.1, mu, { size: 13, math: true, color: c.violet, align: 'right', dy: -10 });
          }
          // 随机路径（第 4、5 步）
          if (A.reached('grow')) {
            const ra = A.reached('glass') ? 0.6 : A.e('grow', 0.3, 0.42);
            randPaths().forEach(bits => {
              const pts = [[0, 0]]; let s = 0;
              for (let i = 0; i < n; i++) { s += bits[i] ? 1 : 0; pts.push([X(i + 1), (s - (i + 1) / 2) * g]); }
              p.path(pts, { color: Theme.a('gold', 0.75 * ra), width: 1.3, glow: false });
              p.dot(pts[n][0], pts[n][1], { r: 3, color: c.gold, ring: 0, glow: false, alpha: ra });
            });
          }
          // 钟形曲线
          if (A.reached('grow')) {
            const ba = A.reached('glass') ? 0.7 : A.e('grow', 0.7, 0.85);
            if (ba > 0) {
              const sd = Math.sqrt(n * pp * (1 - pp)), pts = [];
              for (let y = -3.3; y <= 3.3; y += 0.03) { const z = (y - mu) / (g * sd); pts.push([BX + CB / g * Math.exp(-z * z / 2) / (Math.sqrt(2 * Math.PI) * sd), y]); }
              p.path(pts, { color: Theme.a('violet', ba), width: 2, dash: [6, 4], glow: false });
            }
          }
          const sd = Math.sqrt(n * pp * (1 - pp));
          const rows = [['n', String(n), 'ink'], ['p', U.fmt(pp, 2, { fixed: true }), 'blue'], ['重心 np · 宽度', U.fmt(n * pp, 1) + ' · ' + U.fmt(sd, 2), 'violet']];
          if (A.reached('glass')) { let t = 0; for (let k = 13; k <= 18; k++) t += vals[k]; rows.push(['掉下 ≥ 13 人', PR.pct(t, 1), 'accent']); }
          Film.hud(p, rows, { x: 18, y: 14, alpha: A.reached('tilt') ? 1 : A.e('merge', 0.5, 0.65) });
        }
      },
      handles: [{
        param: 'p', color: 'blue',
        get(A) { const pp = A.param('p', tiltP(A)); return [0.6 + 4 * pp, TY]; },
        set(x) { return U.clamp((x - 0.6) / 4, 0.05, 0.95); },
        hidden(A) { return !(A.reached('tilt') && !A.reached('grow')); },
      }],
    },
  });
})();
