/* =========================================================
   长镜头 · 卷二第四章 —— 同心的区域（插在 limit 章的 increasing 之后）
   例子：掷骰子，A_n = "前 n 次之内掷出了 6，而且在它之前没掷出过 1"。
         P(A_n) = Σ_{k≤n} (2/3)^{k−1}·(1/6) = ½(1 − (2/3)^n)，递增到 P(A) = ½（6 比 1 先出现）。
   → grow   ：A_1 ⊆ A_2 ⊆ …，一圈圈扩大的紫色方框，右边 P(A_n) 一点一点爬向 ½
   → rings  ：拆成互不相交的环 D_k，面积一段段叠起来：P(A) = Σ P(D_k)（可数可加）
   → down   ：反过来看补集 B_n = Ω∖A_n，递减，面积 ↓ ½
   → model  ：玩具模型（PR2.toyLM，示意，T = 1）："前 n 段之内写出'三体'"的精确概率爬向 1，紫色虚线是下界
   → topk   ：只在前 5 个字里抽：P(体 | 三) = 0，每个 P(A_n) 都是 0，极限也是 0
   画面是时间的纯函数；玩具模型的曲线在第一次用到时算一次（固定的模型，无随机）。
   ========================================================= */
(function () {
  'use strict';
  const LIM = 0.5, R = 2 / 3;
  const PA = n => (n <= 0 ? 0 : LIM * (1 - Math.pow(R, n)));
  const NMAX = 20;
  const V0 = { xmin: -0.15, xmax: 2.45, ymin: -0.3, ymax: 1.3 };
  const V1 = { xmin: -0.9, xmax: 9.6, ymin: -0.22, ymax: 1.22 };
  // 右侧小图：n ∈ [0, 20] → x ∈ [1.3, 2.3]
  const GX = n => 1.3 + n / NMAX, GY = y => y;
  const sq = (p, a, o) => { const s = Math.sqrt(Math.max(0, a)); p.rect(0.5 - s / 2, 0.5 - s / 2, s, s, o); };

  /* ---- 玩具模型的精确曲线（与 c4-limit.js 的 lmExact 同法：拿掉"三→体"这一步，用矩阵的 2^k 次幂跳着乘） ---- */
  let CURVE = null;
  function curve() {
    if (CURVE) return CURVE;
    const LM = PR2.toyLM, V = LM.V, o = { T: 1 }, a = LM.idx('三'), b = LM.idx('体');
    const Q = [];
    for (let i = 0; i < V; i++) Q.push(Float64Array.from(LM.probs(i, o)));
    Q[a][b] = 0;
    const mul = (A, B) => A.map(Ai => { const Ri = new Float64Array(V); for (let k = 0; k < V; k++) { const x = Ai[k]; if (!x) continue; const Bk = B[k]; for (let j = 0; j < V; j++) Ri[j] += x * Bk[j]; } return Ri; });
    const Pw = [Q];
    for (let k = 1; k < 34; k++) Pw.push(mul(Pw[k - 1], Pw[k - 1]));
    let v = Float64Array.from(LM.probs(-1, o)), cur = 1;
    const pts = [];
    for (let x = 0; x <= 9.0001; x += 0.05) {
      const m = 2 * Math.max(1, Math.round(Math.pow(10, x)));
      let d = m - cur, k = 0;
      while (d > 0) {
        if (d % 2) { const w = new Float64Array(V); for (let i = 0; i < V; i++) { const y = v[i]; if (!y) continue; const Pi = Pw[k][i]; for (let j = 0; j < V; j++) w[j] += y * Pi[j]; } v = w; }
        d = Math.floor(d / 2); k++;
      }
      cur = Math.max(cur, m);
      let s = 0; for (let i = 0; i < V; i++) s += v[i];
      pts.push([x, Math.max(0, 1 - s)]);
    }
    const e = LM.bound(o), eL = e * e;
    CURVE = { pts, eL, pT: LM.probs(a, o)[b], pK: LM.probs(a, { T: 1, topK: 5 })[b] };
    return CURVE;
  }
  const atLeast = (p, n) => -Math.expm1(n * Math.log1p(-p));
  const logT = x => { const k = Math.round(x); if (Math.abs(x - k) > 1e-6) return ''; return k <= 3 ? String(Math.pow(10, k)) : '10^{' + k + '}'; };

  Book.film('limit', {
    after: 'increasing', id: 'film', title: '长镜头：同心的区域',
    intro: [
      '这一幕是一段**长镜头**：看递增的事件怎样一圈圈扩大，面积怎样爬向极限；再把同样的画面换成终极问题里的玩具模型。',
      '例子是掷骰子：$A_n$ = "前 $n$ 次之内掷出了 6，而且在它之前没掷出过 1"。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：方框一直在长，曲线一直在爬，可极限早就定了——它是环的面积之和。最后一步里，下界变成 0，同一条定理给出的极限也是 0。',
    ],
    film: {
      title: '同心的区域',
      aspect: 0.62,
      legend: [['violet', '递增的 $A_n$'], ['blue', '精确值'], ['accent', 'top-5']],
      plot: { equal: false },
      steps: [
        { id: 'grow', dur: 14, title: '一圈圈扩大', tex: '\\cE{A_1}\\subseteq\\cE{A_2}\\subseteq\\cdots,\\quad P(\\cE{A_n})=\\tfrac12\\big(1-(\\tfrac23)^n\\big)',
          say: [[0, '面积就是概率。$A_1$ 是"第一次就掷出 6"，概率 $1/6$。'], [0.3, '前 $n$ 次之内做到了，前 $n+1$ 次之内当然也做到了：方框一层套一层。'], [0.65, '右边的 $P(A_n)$ 一直在爬，却总在 $1/2$ 之下。']] },
        { id: 'rings', dur: 14, title: '拆成互不相交的环', tex: 'P(A)=\\sum_{k=1}^{\\infty}P(\\cE{D_k})=\\lim_{n\\to\\infty}P(A_n)=\\tfrac12',
          say: [[0, '把相邻两个方框之间的那一圈叫 $D_k=A_k\\setminus A_{k-1}$。这些环两两不交。'], [0.4, '它们的面积一段段叠起来：叠到第 $n$ 段就是 $P(A_n)$。'], [0.72, '可数可加说：全部叠起来恰好是 $P(A)$。所以 $P(A)$ 就是 $P(A_n)$ 的极限。']] },
        { id: 'down', dur: 12, title: '反过来：递减的补集', tex: '\\overline{A_n}\\downarrow\\overline{A},\\quad P(\\overline{A_n})=1-P(A_n)\\downarrow\\tfrac12',
          say: [[0, '方框外面那一块 $\\overline{A_n}$ 是"前 $n$ 次之内还没做到"。它越来越小：递减。'], [0.5, '它的交是"永远做不到"（1 先出现，或者 6 永远不来），面积递减到 $1/2$。']] },
        { id: 'model', dur: 16, title: '换成玩具模型', tex: 'P(\\cE{A_n})\\ \\ge\\ 1-(1-\\varepsilon^L)^n\\ \\to\\ 1',
          say: [[0, '终极问题：$A_n$ = "前 $n$ 段之内写出三体"（玩具模型，示意，$T=1$）。横轴换成对数刻度。'], [0.35, '{p|蓝线}是由条件概率逐字算出的精确值，它爬向 1。'], [0.7, '{e|紫色虚线}是下界 $1-(1-\\varepsilon^L)^n$：慢得多，但也爬向 1。迟早会写出来。']] },
        { id: 'topk', dur: 14, title: '截断之后', tex: 'P(\\text{体}\\mid\\text{三})=0\\ \\Rightarrow\\ P(\\cA{A_n})=0\\ \\text{对每个 }n',
          say: [[0, '改成只在概率最高的 5 个字里抽。"三"之后，"体"排不进前 5，概率被截成了 0。'], [0.45, '每一个 $P(A_n)$ 都是 0，{a|朱线}贴着横轴。连续性照样成立：极限也是 0。'], [0.78, '同一个问题，换一个概率测度，答案就变了。']] },
      ],
      camera(p, A) {
        const v = A.reached('model') ? V1 : V0;
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        const c = Theme.c;
        if (!A.reached('model')) {
          // 场景一到三：Ω 与同心方框
          const fadeOut = A.reached('down') ? 1 - A.e('down', 0.92, 1) : 1;
          p.group(fadeOut, () => {
            const nShow = A.reached('rings') ? NMAX : Math.max(1, Math.min(NMAX, Math.floor(1 + (NMAX - 1) * A.e('grow', 0.05, 0.85))));
            p.rect(0, 0, 1, 1, { color: Theme.a(c.ink2, 0.7), width: 1.2, glow: false });
            p.tex('om', '\\Omega', 1, 1, { dx: -12, dy: 12, size: 15, color: 'muted' });
            const down = A.reached('down') ? A.e('down', 0.02, 0.2) : 0;
            const nDown = A.reached('down') ? Math.max(1, Math.min(NMAX, Math.floor(1 + (NMAX - 1) * A.e('down', 0.1, 0.8)))) : nShow;
            const nCur = A.reached('down') ? nDown : nShow;
            if (down > 0) { p.rect(0, 0, 1, 1, { fill: Theme.a(c.blue, 0.28 * down), stroke: false }); sq(p, PA(nCur), { fill: c.panel, stroke: false }); }
            // 环：高亮正在讲的那一个
            const ringK = A.on('rings') ? Math.min(NMAX, 1 + Math.floor(A.p('rings', 0.05, 0.7) * 8)) : 0;
            const box = k => sq(p, PA(k), { fill: Theme.a(c.violet, 0.12), color: Theme.a(c.violet, 0.6), width: 1, glow: false });
            for (let k = nCur; k >= 1; k--) {
              if (k === ringK) {
                sq(p, PA(k), { fill: Theme.a(c.gold, 0.6), color: c.gold, width: 1.4, glow: false });
                if (k > 1) sq(p, PA(k - 1), { fill: c.panel, stroke: false });
              } else box(k);
            }
            sq(p, PA(nCur), { color: c.violet, width: 2.2 });
            sq(p, LIM, { color: c.ink2, width: 1.4, dash: [6, 5], glow: false });
            p.tex('lim', 'A', 0.5 + Math.sqrt(LIM) / 2, 0.5 + Math.sqrt(LIM) / 2, { dx: 10, dy: -8, size: 14, color: 'muted' });
            if (down > 0) p.tex('bn', '\\overline{A_n}', 0.08, 0.92, { size: 15, color: 'blue', alpha: down });

            // 右侧：曲线（grow、down）或叠起来的面积条（rings）
            const bar = A.on('rings') ? A.e('rings', 0, 0.15) * (1 - A.e('rings', 0.92, 1)) : 0;
            const graph = 1 - bar;
            p.group(graph, () => {
              p.seg(GX(0), 0, GX(NMAX) + 0.03, 0, { color: c.axis, width: 1, glow: false });
              p.seg(GX(0), 0, GX(0), 1.05, { color: c.axis, width: 1, glow: false });
              p.seg(GX(0), LIM, GX(NMAX), LIM, { color: Theme.a(c.ink2, 0.7), width: 1.2, dash: [6, 5], glow: false });
              p.tex('g1', '\\tfrac12', GX(0), LIM, { dx: -14, size: 13, color: 'muted' });
              p.tex('g0', '1', GX(0), 1, { dx: -10, size: 12, color: 'muted' });
              p.tex('gn', 'n', GX(NMAX), 0, { dx: 4, dy: 12, size: 13, color: 'muted' });
              const pts = [];
              for (let k = 1; k <= nCur; k++) pts.push([GX(k), GY(A.reached('down') ? 1 - PA(k) : PA(k))]);
              if (A.reached('down')) { p.seg(GX(0), 1, GX(NMAX), 1, { color: Theme.a(c.ink2, 0.25), width: 1, glow: false }); }
              p.path(pts, { color: A.reached('down') ? c.blue : c.violet, width: 2 });
              pts.forEach((q, i) => p.dot(q[0], q[1], { r: i === pts.length - 1 ? 4.5 : 2.6, color: A.reached('down') ? c.blue : c.violet, ring: 0 }));
            });
            if (bar > 0) {
              const x0 = 1.55, w = 0.22, kk = Math.min(NMAX, Math.max(1, Math.floor(1 + (NMAX - 1) * A.e('rings', 0.4, 0.85))));
              p.group(bar, () => {
                p.rect(x0, 0, w, 1, { color: Theme.a(c.ink2, 0.5), width: 1, glow: false });
                for (let k = 1; k <= Math.max(ringK, kk); k++) p.rect(x0, PA(k - 1), w, PA(k) - PA(k - 1), { fill: Theme.a(k === ringK ? c.gold : k % 2 ? c.violet : c.blue, 0.6), color: c.violet, width: 0.8, glow: false });
                p.seg(x0 - 0.06, LIM, x0 + w + 0.06, LIM, { color: c.ink2, width: 1.4, dash: [4, 3], glow: false });
                p.tex('pa', 'P(A)=\\tfrac12', x0 + w + 0.08, LIM, { ax: 0, size: 14, color: 'ink' });
                p.tex('sd', '\\textstyle\\sum_k P(D_k)', x0 + w / 2, 1.12, { size: 14, color: 'violet' });
              });
            }
            const val = A.reached('down') ? 1 - PA(nCur) : PA(nCur);
            Film.hud(p, [['n', String(nCur)], [A.reached('down') ? 'P(Aₙ 的补)' : 'P(Aₙ)', val.toFixed(4), A.reached('down') ? 'blue' : 'violet']], { right: true, alpha: A.reached('grow') ? A.e('grow', 0, 0.1) : 0 });
          });
          return;
        }

        // 场景四、五：玩具模型
        const K = curve();
        const inA = A.e('model', 0, 0.08);
        p.group(inA, () => {
          p.seg(0, 0, 9.2, 0, { color: c.axis, width: 1, glow: false });
          p.seg(0, 0, 0, 1.08, { color: c.axis, width: 1, glow: false });
          for (let k = 0; k <= 9; k++) { p.seg(k, 0, k, -0.02, { color: c.axis, width: 1, glow: false }); p.tex('tk' + k, logT(k), k, 0, { dy: 13, size: 11, color: 'muted' }); }
          p.tex('ax', 'n\\ (\\text{段})', 9.2, 0, { dx: 6, dy: -12, ax: 0, size: 13, color: 'muted' });
          p.seg(0, 1, 9, 1, { color: Theme.a(c.ink2, 0.3), width: 1, dash: [4, 4], glow: false });
          p.tex('y1', '1', 0, 1, { dx: -10, size: 12, color: 'muted' });
          // 精确曲线：逐渐画出
          const reveal = A.reached('topk') ? 9 : 9 * A.e('model', 0.1, 0.55);
          const fadeTop = A.reached('topk') ? 1 - 0.65 * A.e('topk', 0.05, 0.3) : 1;
          p.group(fadeTop, () => {
            p.path(K.pts.filter(q => q[0] <= reveal + 1e-9), { color: c.blue, width: 2.4 });
            const bl = A.reached('topk') ? 1 : A.e('model', 0.55, 0.9);
            if (bl > 0) {
              const bp = [];
              for (let x = 0; x <= 9 * bl + 1e-9; x += 0.03) bp.push([x, atLeast(K.eL, Math.pow(10, x))]);
              p.path(bp, { color: c.violet, width: 2, dash: [7, 5] });
            }
          });
          Film.hud(p, [['P(体 | 三)，T = 1', K.pT.toFixed(4), 'blue'], ['下界 εᴸ', K.eL.toExponential(2), 'violet']], { alpha: A.e('model', 0.2, 0.3) * (A.reached('topk') ? 1 - A.e('topk', 0, 0.15) : 1) });
        });
        if (A.reached('topk')) {
          const k = A.e('topk', 0.25, 0.55);
          const pts = [[0, 0], [9 * k, 0]];
          p.path(pts, { color: c.accent, width: 3.2 });
          p.tex('zero', 'P(A_n)=0', 9 * k, 0, { dy: -16, ax: 1, size: 15, color: 'accent', alpha: k });
          Film.hud(p, [['P(体 | 三)，top-5', String(K.pK), 'accent'], ['极限', '0', 'accent']], { alpha: A.e('topk', 0.1, 0.25) });
          p.tex('tk5', '\\text{只在前 5 个字里抽：}\\ \\lim_{n\\to\\infty}P(A_n)=\\cA{0}', 4.5, 0.62, { size: 17, bg: true, alpha: A.e('topk', 0.6, 0.75) });
        }
      },
    },
  });
})();
