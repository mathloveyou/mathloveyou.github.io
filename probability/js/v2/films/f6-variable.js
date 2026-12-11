/* =========================================================
   长镜头 · 卷二第六章 —— 原像与台阶（插在 cdf 之后）
   1 map      Ω 画成 [0,1] 线段；X = 前三次抛硬币里正面的个数：8 段区间各把长度 1/8 带到数轴上
   2 sweep    x 从左往右走：原像 {X ≤ x} 在 Ω 上亮起，总长 = F(x)；分布函数一级一级长出来
   3 jump     放大跳点 x = 1：从右逼近不变（右连续），从左逼近少了 {X = 1}，跳高 3/8
   4 finer    X = 前 n 位读成的二进制小数 × 4：台阶越来越密，变成坡 x/4；再把 Ω 拉伸成 X = 4ω^(1+m)
   5 tail     终极问题：{T ≤ n} 是许多小柱集的并，F_T 爬向 1；top-5 时原像是空集，F_T ≡ 0
   画面是时间的纯函数；第五步的"小柱集"用固定种子 PR.rng 生成。
   ========================================================= */
(function () {
  'use strict';
  const lerp = U.lerp;
  const OY = 2.15, FH = 1.45;          // Ω 线段的高度；F 的纵向比例（F = 1 画在 y = FH）
  const OX = w => 4 * w;               // ω ∈ [0,1] → 画面 x ∈ [0,4]
  const pop = k => ((k >> 2) & 1) + ((k >> 1) & 1) + (k & 1);
  const F3 = x => { let s = 0; for (let k = 0; k < 8; k++) if (pop(k) <= x + 1e-12) s++; return s / 8; };

  /* 玩具模型里 T 的分布：P(T > n)，精确递推 3000 字后按几何衰减外推（同第六章正文） */
  let TS = null;
  function tailData() {
    if (TS) return TS;
    const LM = PR2.toyLM, V = LM.V, i3 = LM.idx('三'), it = LM.idx('体'), o = { T: 1 }, N = 40000;
    const Pm = []; for (let i = 0; i < V; i++) Pm.push(LM.probs(i, o));
    const S = new Float64Array(N + 1); S[0] = S[1] = 1;
    let v = LM.probs(-1, o).slice();
    for (let n = 2; n <= 3000; n++) {
      const w = new Float64Array(V);
      for (let i = 0; i < V; i++) { const vi = v[i]; if (!vi) continue; for (let j = 0; j < V; j++) w[j] += vi * Pm[i][j]; }
      w[it] -= v[i3] * Pm[i3][it]; v = w;
      let s = 0; for (let j = 0; j < V; j++) s += v[j]; S[n] = s;
    }
    const lam = S[3000] / S[2999];
    for (let n = 3001; n <= N; n++) S[n] = S[n - 1] * lam;
    // Ω 切成 K 格，每格配一个 T 值（按分位数），位置随机打乱：{T ≤ n} 就是 t ≤ n 的那些格
    const K = 260, r = PR.rng(1944), us = U.range(K).map(j => (j + 0.5) / K);
    r.shuffle(us);
    const ts = us.map(u => { let lo = 0, hi = N; if (1 - S[N] < u) return Infinity; while (lo < hi) { const m = (lo + hi) >> 1; if (1 - S[m] >= u) hi = m; else lo = m + 1; } return lo; });
    TS = { S, N, K, ts };
    return TS;
  }

  Book.film('variable', {
    after: 'cdf', id: 'film', title: '长镜头：原像与台阶',
    intro: [
      '这一幕是一段**长镜头**：Ω 画成一条线段，随机变量把它的每一段送到数轴上；原像的长度，一级一级长成分布函数。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：不管 $X$ 是台阶、坡还是 $T$，$F(x)$ 永远是同一件事——原像 $\\{X\\le x\\}$ 的长度。$x$ 往右走，原像只会变大，所以 $F$ 不减；从右边逼近时原像收缩到 $\\{X\\le x\\}$ 本身，所以 $F$ 右连续。',
    ],
    film: {
      title: '原像与台阶',
      aspect: 0.66,
      legend: [['blue', 'Ω · 每段的长度'], ['accent', '原像 $\\{X\\le x\\}$'], ['violet', '$F(x)$']],
      plot: { equal: false, xmin: -0.55, xmax: 4.55, ymin: -1.05, ymax: 2.6 },
      steps: [
        { id: 'map', dur: 13, title: '每一段都送到数轴上', tex: 'X(\\omega)=\\text{前三位里 1 的个数}',
          say: [[0, 'Ω 画成一条线段：[0, 1] 里的一个点，就是无穷次抛硬币。'], [0.3, 'X = 前三次里正面的个数。前三位相同的点组成一段长 1/8 的区间，X 在上面都一样。'], [0.66, '每一段把自己的长度 1/8 带到数轴上，堆成 X 的分布。']] },
        { id: 'sweep', dur: 15, title: '原像的长度长成 F', tex: '\\cE{F(x)}=P(\\cA{\\{X\\le x\\}})',
          say: [[0, '让 x 从左往右走。Ω 上亮起的，是原像 {X ≤ x}。'], [0.35, '原像的总长就是 F(x)。x 跨过一个值，原像多出几段，F 跳一级。'], [0.72, '两个值之间原像不变，F 是平的：一道台阶。']] },
        { id: 'jump', dur: 12, title: '跳点：右连续', tex: 'F(1)-F(1^-)=P(X=1)=\\tfrac38',
          say: [[0, '放大跳点 x = 1。从右边逼近：{X ≤ 1 + h} 一直是同一个集合，F(1 + h) = F(1)。'], [0.5, '从左边逼近：{X ≤ 1 − h} 里没有 X = 1 的那三段。差出来的 3/8，正是 P(X = 1)。']] },
        { id: 'finer', dur: 16, title: '台阶变成坡', tex: 'F_n\\to\\tfrac x4,\\qquad X=4\\omega^2:\\ F=\\sqrt{x/4}',
          say: [[0, '换一个随机变量：把前 n 位读成二进制小数，再乘 4。每级台阶高 1/2ⁿ。'], [0.32, 'n 越大，台阶越密越矮，最后成了一道坡：F(x) = x/4。'], [0.64, '把 Ω 不均匀地拉伸：X = 4ω²。{X ≤ x} 仍是一段区间 [0, √(x/4)]，坡弯成了曲线。']] },
        { id: 'tail', dur: 14, title: '终极问题：T 的分布函数', tex: '\\lim_{n\\to\\infty}F_T(n)=P(T<\\infty)',
          say: [[0, '回到终极问题：Ω 是玩具模型所有无穷长的输出，T 是第一次写完"三体"的时刻。'], [0.28, '{T ≤ n} 是许多小柱集的并。n 越大，盖住的越多，P(T ≤ n) 爬向 1。'], [0.68, '换成 top-5：没有一条输出写得出，原像永远是空集，P(T ≤ n) 恒为 0——它的极限 P(T < ∞) = 0。']] },
      ],
      draw(p, A) {
        const c = Theme.c;
        const inTail = A.reached('tail'), inFiner = A.reached('finer') && !inTail;
        const tk = inTail ? A.e('tail', 0, 0.12) : 0;   // 第五步的切换

        /* ---- 数轴与刻度 ---- */
        p.seg(-0.45, 0, 4.45, 0, { color: c.axis, width: 1, glow: false });
        p.seg(-0.45, FH, 4.45, FH, { color: Theme.a('ink2', 0.25), width: 1, dash: [3, 4], glow: false });
        p.label('F = 1', 4.45, FH, { size: 11, color: c.muted, align: 'right', dy: -9 });
        if (!inTail) {
          const top = inFiner ? 4 : 3;
          for (let v = 0; v <= top; v++) p.label(String(v), v, 0, { size: 11, num: true, color: c.muted, align: 'center', dy: 12 });
        } else {
          for (let v = 0; v <= 4; v++) p.label(v ? v + ' 万' : '0', v, 0, { size: 11, color: c.muted, align: 'center', dy: 12, alpha: tk });
          p.label('n（字）', 4.45, 0, { size: 11, color: c.muted, align: 'right', dy: -10, alpha: tk });
        }

        /* ---- Ω 线段 ---- */
        p.seg(0, OY, 4, OY, { color: c.blue, width: 2.2 });
        p.label(inTail ? 'Ω：无穷长的输出' : 'Ω = [0, 1]', -0.45, OY + 0.24, { size: 12, color: c.blue });

        /* ---- 第 1–3 步：X = 前三位里 1 的个数 ---- */
        if (!A.reached('finer') || A.on('finer') && A.p('finer') < 0.08) {
          const fade = A.reached('finer') ? 1 - A.p('finer', 0, 0.08) : 1;
          p.group(fade, () => {
            let x = -1, hl = false;
            if (A.on('sweep')) { x = lerp(-0.45, 3.9, A.p('sweep', 0.05, 0.9)); hl = true; }
            if (A.reached('jump')) { const u = A.p('jump'), h = u < 0.5 ? lerp(0.6, 0.03, A.e('jump', 0.04, 0.4)) : lerp(0.6, 0.03, A.e('jump', 0.54, 0.9)); x = u < 0.5 ? 1 + h : 1 - h; hl = true; }
            const counts = [0, 0, 0, 0];
            for (let k = 0; k < 8; k++) {
              const w0 = k / 8, w1 = (k + 1) / 8, v = pop(k), xm = OX((w0 + w1) / 2);
              const ak = A.e('map', 0.1 + 0.065 * k, 0.17 + 0.065 * k);
              const inPre = hl && v <= x + 1e-12;
              p.rect(OX(w0) + 0.015, OY - 0.12, OX(w1 - w0) - 0.03, 0.24, { fill: Theme.a(inPre ? 'accent' : 'blue', inPre ? 0.7 : 0.18), color: inPre ? c.accent : Theme.a('blue', 0.6), width: 1, glow: false });
              p.label(k.toString(2).padStart(3, '0'), xm, OY + 0.26, { size: 10.5, mono: true, color: c.muted, align: 'center' });
              p.label(String(v), xm, OY, { size: 12, mono: true, color: inPre ? c.ink : c.ink2, align: 'center' });
              if (ak > 0) {
                const arr = hl ? 0.2 : 0.7;
                p.seg(xm, OY - 0.14, lerp(xm, v, ak), lerp(OY - 0.14, 0.04, ak), { color: Theme.a('ink2', arr), width: 1, glow: false });
                if (ak >= 1) {
                  const k2 = counts[v]++;
                  p.rect(v - 0.17, -0.2 - 0.25 * (k2 + 1), 0.34, 0.235, { fill: Theme.a(inPre ? 'accent' : 'blue', inPre ? 0.65 : 0.45), stroke: false });
                }
              }
            }
            if (A.p('map') > 0.78 || A.reached('sweep')) [1, 3, 3, 1].forEach((m, v) => p.label(m + '/8', v + 0.22, -0.2 - 0.125 * m, { size: 10.5, mono: true, color: c.blue, alpha: A.reached('sweep') ? 0.6 : A.e('map', 0.78, 0.86) }));
            if (hl) {
              const lo = -0.45, hi = A.reached('jump') ? 4.3 : Math.min(4.3, x);
              const js = [0, 1, 2, 3].filter(j => j > lo && j <= hi);
              const pts = [lo].concat(js, [hi]);
              for (let i = 0; i < pts.length - 1; i++) if (pts[i + 1] > pts[i]) p.fn(t => FH * F3(t), { from: pts[i], to: pts[i + 1] - 1e-9, color: c.violet, width: 2.4 });
              js.forEach(j => { p.hole(j, FH * F3(j - 1e-9), { color: c.violet, r: 3.5 }); p.dot(j, FH * F3(j), { color: c.violet, r: 3.8 }); });
              p.seg(x, -0.05, x, FH * 1.05, { color: c.accent, width: 1.2, dash: [5, 4], glow: false });
              p.dot(x, 0, { r: 5, color: c.accent });
              p.dot(x, FH * F3(x), { r: 4.5, color: c.accent });
              p.tex('xl', 'x', x, 0, { dy: 26, color: 'accent', size: 15 });
              Film.hud(p, [['P(X ≤ x) = 原像的长度', Math.round(F3(x) * 8) + '/8', 'violet']], { x: 18, y: p.Y(OY - 0.3) });
            }
            if (A.on('jump')) p.tex('jt', 'F(1)-F(1^-)=\\tfrac48-\\tfrac18=P(X=1)', 2.4, 1.0, { size: 15, bg: true, alpha: A.e('jump', 0.55, 0.65) });
          });
        }

        /* ---- 第 4 步：台阶变成坡，坡再弯成曲线 ---- */
        if (inFiner) {
          const ap = A.e('finer', 0.02, 0.1);
          p.group(ap, () => {
            const n = 3 + Math.floor(5.99 * A.p('finer', 0.08, 0.5));
            const toLine = A.e('finer', 0.5, 0.58), m = A.e('finer', 0.66, 0.9);
            const g = 1 + m;                                  // X = 4 ω^g
            const xm = 2.2;                                    // 固定一个 x，看原像
            // Ω 上的分段（n 小时画出来）与原像
            const pre = toLine < 1 ? Math.min(1, (Math.floor(xm * Math.pow(2, n) / 4) + 1) / Math.pow(2, n)) : Math.pow(xm / 4, 1 / g);
            p.rect(0, OY - 0.12, OX(pre), 0.24, { fill: Theme.a('accent', 0.65), stroke: false });
            if (toLine < 1 && n <= 6) for (let k = 1; k < Math.pow(2, n); k++) p.seg(OX(k / Math.pow(2, n)), OY - 0.12, OX(k / Math.pow(2, n)), OY + 0.12, { color: Theme.a('ink2', 0.35 * (1 - toLine)), width: 1, glow: false });
            // 映射线：ω_k → X(ω_k)
            for (let k = 0; k <= 8; k++) {
              const w = k / 8, X = toLine < 1 ? 4 * Math.floor(w * Math.pow(2, n) - 1e-9 * (k === 8)) / Math.pow(2, n) : 4 * Math.pow(w, g);
              p.seg(OX(w), OY - 0.14, X, 0.04, { color: Theme.a('ink2', 0.22), width: 1, glow: false });
              p.dot(X, 0, { r: 2.6, color: c.blue, ring: 0, glow: false });
            }
            // F：台阶（n 级）→ 直线 → 曲线
            const Fst = x => (x < 0 ? 0 : Math.min(1, (Math.floor(x * Math.pow(2, n) / 4 + 1e-12) + 1) / Math.pow(2, n)));
            const Fcont = x => (x < 0 ? 0 : x >= 4 ? 1 : Math.pow(x / 4, 1 / g));
            if (toLine < 1) p.group(1 - toLine, () => {
              const N2 = Math.pow(2, n);
              for (let j = 0; j < N2; j++) { const a = 4 * j / N2, b = 4 * (j + 1) / N2; p.seg(a, FH * (j + 1) / N2, b, FH * (j + 1) / N2, { color: c.violet, width: n > 6 ? 1.6 : 2.2, glow: n <= 5 }); }
              p.seg(-0.45, 0, 0, 0, { color: c.violet, width: 2.2 });
              p.seg(4, FH, 4.45, FH, { color: c.violet, width: 2.2 });
            });
            if (toLine > 0) p.group(toLine, () => p.fn(t => FH * Fcont(t), { from: -0.45, to: 4.45, color: c.violet, width: 2.4 }));
            p.seg(xm, -0.05, xm, FH * 1.05, { color: c.accent, width: 1.2, dash: [5, 4], glow: false });
            p.dot(xm, FH * (toLine < 1 ? Fst(xm) : Fcont(xm)), { r: 4.5, color: c.accent });
            const lab = toLine < 1 ? 'n = ' + n + '：' + Math.pow(2, n) + ' 级台阶' : (m > 0.02 ? 'X = 4ω' + (m > 0.98 ? '²' : '^' + U.fmt(g, 2)) : 'n → ∞：F(x) = x/4');
            Film.hud(p, [['随机变量', lab, 'blue'], ['F(2.2) = 原像的长度', U.fmt(toLine < 1 ? Fst(xm) : Fcont(xm), 3), 'violet']], { x: 18, y: p.Y(OY - 0.3) });
          });
        }

        /* ---- 第 5 步：T 的分布函数 ---- */
        if (inTail) {
          const D = tailData();
          const nNow = D.N * A.e('tail', 0.08, 0.6, U.smooth);
          const k5 = A.e('tail', 0.66, 0.78);
          p.group(tk, () => {
            const cw = 4 / D.K;
            for (let i = 0; i < D.K; i++) {
              if (!(D.ts[i] <= nNow)) continue;
              p.rect(i * cw, OY - 0.12, cw, 0.24, { fill: Theme.a('accent', 0.75 * (1 - 0.85 * k5)), stroke: false });
            }
            const Fn = t => (t < 0 ? 0 : 1 - D.S[Math.min(D.N, Math.floor(t * 10000))]);
            const hi = nNow / 10000;
            if (hi > 0) p.fn(t => FH * Fn(t), { from: 0, to: hi, color: c.violet, width: 2.4, alpha: 1 - 0.5 * k5 });
            p.seg(-0.45, 0, 0, 0, { color: c.violet, width: 2.4 });
            if (k5 > 0) {
              p.group(k5, () => {
                p.seg(0, 0.02, 4.3, 0.02, { color: c.accent, width: 3 });
                p.label('top-5：P(T ≤ n) ≡ 0', 2.2, 0.02, { size: 12, color: c.accent, dy: -14, bg: true });
                p.label('原像是空集', 2, OY, { size: 12, color: c.accent, dy: -24, align: 'center', bg: true });
              });
            }
            Film.hud(p, [['n', PR.big(Math.round(nNow)) + ' 字', 'gold'], ['P(T ≤ n)，温度 1', PR.pct(Fn(hi), 1), 'violet']], { x: 18, y: p.Y(OY - 0.3) });
            p.tex('lim', '\\lim F_T(n)=P(T<\\infty)', 4.4, 0.62, { ax: 1, size: 15, bg: true, alpha: A.e('tail', 0.6, 0.7) });
          });
        }
      },
    },
  });
})();
