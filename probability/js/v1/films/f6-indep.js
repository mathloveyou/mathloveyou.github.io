/* =========================================================
   长镜头 · 卷一第六章 —— 长方形与平行四边形
   单位正方形面积图：A 是竖条，B 是横带，交是长方形，面积 = 乘积（宽、高随意变）
   → 把 B 的横带推成平行四边形：形状变了，每一竖条里 B 的长度没变，交仍是乘积
   → 只把 A 里那一段抬高（P(B) 不变）：交变大，乘积不变；压到 0 就是互斥
   → 换成两个检测器在人写作文上的误报（示意模型）：②的带子在①里猛地抬高；再换成非母语者
   → 三个检测器：单位立方体里，"三个都误报"的角落从 0.09³ 长到示意模型的 1.9%
   画面是时间的纯函数；第三步暂停时可以拖动 A 里那一段 B 的高度。
   ========================================================= */
(function () {
  'use strict';
  const lerp = U.lerp;
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  const PB = 0.3, PA0 = 0.4;
  /** 示意模型下两个检测器的 [P(①), P(②|①), P(②|①没报)] */
  const det2 = M => { const a = M.w * M.a + (1 - M.w) * M.b, both = PR.allFlag(M, 2); return [a, both / a, (a - both) / (1 - a)]; };

  /** 这一刻的面积图：A 宽 pA；B 的下沿 lo(x)=c+s(x−½)，在 A 里高 bA、A 外高 bN */
  function state(A) {
    let pA = PA0, bA = PB, bN = PB, c = 0, s = 0, mode = 'AB';
    if (A.on('rect')) {
      pA = PA0 + 0.22 * Math.sin(Math.PI * A.p('rect', 0.55, 0.78));
      bA = bN = PB + 0.2 * Math.sin(Math.PI * A.p('rect', 0.78, 1));
    } else if (A.on('shear')) {
      c = 0.35 * (A.e('shear', 0, 0.15) - A.e('shear', 0.9, 1));
      s = 0.32 * A.e('shear', 0.2, 0.42) - 0.62 * A.e('shear', 0.52, 0.76) + 0.3 * A.e('shear', 0.8, 0.9);
    } else if (A.on('lift')) {
      bA = PB + 0.4 * A.e('lift', 0.06, 0.3) - 0.7 * A.e('lift', 0.42, 0.66) + 0.3 * A.e('lift', 0.86, 1);
      bA = A.param('bA', bA);
      bN = (PB - pA * bA) / (1 - pA);
    } else if (A.reached('detect')) {
      mode = 'det';
      const H = det2(PR.LATENT.human), N = det2(PR.LATENT.nonnative);
      const k0 = A.e('detect', 0, 0.15), k1 = A.e('detect', 0.25, 0.5), k2 = A.e('detect', 0.7, 0.9);
      // 起点：独立、各 9%
      pA = lerp(PA0, H[0], k0); bA = lerp(PB, H[0], k0); bN = bA;
      // 示意模型（人写）：②在①里抬高
      bA = lerp(bA, H[1], k1); bN = lerp(bN, H[2], k1);
      // 换成非母语者
      pA = lerp(pA, N[0], k2); bA = lerp(bA, N[1], k2); bN = lerp(bN, N[2], k2);
    }
    return { pA, bA, bN, c, s, mode, lo: x => c + s * (x - 0.5) };
  }

  /** 立方体的斜二测投影 */
  const S3 = 0.7, O3 = [0.08, 0.03];
  const P3 = (x, y, z) => [O3[0] + S3 * (x + 0.42 * y), O3[1] + S3 * (z + 0.32 * y)];
  function box(p, s, o) {
    const v = (x, y, z) => P3(x * s, y * s, z * s);
    const faces = [
      [v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)],        // 前
      [v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)],        // 顶
      [v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)],        // 右
    ];
    faces.forEach((f, i) => p.poly(f, { fill: Theme.a(o.color, o.alpha * [1, 0.75, 0.55][i]), color: o.line, width: o.width || 1.2, glow: false }));
  }

  Book.film('indep', {
    after: 'indep', id: 'film', title: '长镜头：长方形与平行四边形',
    intro: [
      '这一幕是一段**长镜头**：一口气看完"独立"在面积图里长什么样，以及它怎样被破坏。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去；第三步暂停时，可以拖动 $\\cA{A}$ 里那一段 $\\cB{B}$ 的高度。',
    ],
    outro: [
      '留意"变化中的不变"：宽和高怎么变、带子怎么歪，只要每一竖条里 $B$ 占的长度都一样，交就等于乘积。独立说的不是形状，而是"知道落在哪一竖条，不改变落在 $B$ 里的机会"。',
    ],
    film: {
      title: '长方形与平行四边形',
      aspect: 0.64,
      legend: [['accent', '$A$ · 检测器 1'], ['green', '$B$ · 检测器 2'], ['violet', '交 · 乘积']],
      plot: { equal: true },
      steps: [
        { id: 'rect', dur: 12, title: '交是长方形', tex: 'P(\\cA{A}\\cap\\cB{B})=\\underbrace{P(\\cA{A})}_{\\text{宽}}\\times\\underbrace{P(\\cB{B})}_{\\text{高}}',
          say: [[0, '单位正方形的面积是 1：面积就是概率。'], [0.05, '竖条是 $A$，宽 $P(A)$。'], [0.2, '横带是 $B$，高 $P(B)$。'], [0.35, '交是一个长方形：面积 = 宽 × 高 = $P(A)P(B)$。'], [0.55, '宽变一变、高变一变——交始终等于乘积。']] },
        { id: 'shear', dur: 12, title: '推成平行四边形：仍然独立', tex: '\\text{每一竖条里 }B\\text{ 的长度}=P(\\cB{B})',
          say: [[0, '把横带抬到中间，然后推歪：长方形变成平行四边形。'], [0.2, '形状变了，可每一竖条里 $B$ 的长度都没变。'], [0.5, '所以 $A$ 里那一块的面积还是宽 × 高：仍然独立。'], [0.85, '独立不看形状，只看"每一竖条里 $B$ 占多少"。']] },
        { id: 'lift', dur: 14, title: '只抬高 A 里那一段：相依', tex: 'P(\\cB{B}\\mid\\cA{A})\\ne P(\\cB{B})\\ \\Rightarrow\\ P(\\cA{A}\\cap\\cB{B})\\ne P(\\cA{A})P(\\cB{B})',
          say: [[0, '现在只把 $A$ 里那一段 $B$ 抬高，外面那一段相应压低，让 $P(B)$ 保持 0.3。'], [0.3, '乘积 $P(A)P(B)$ 没变，交却变大了：正相关。'], [0.42, '反过来压低……'], [0.62, '压到 0：$A$ 与 $B$ 互斥。交是 0，乘积仍是 0.12——互斥是最强的相依。'], [0.86, '回到一样高：又独立了。']] },
        { id: 'detect', dur: 14, title: '两个检测器：误报扎堆', tex: 'P(\\cB{\\text{检测器 2 误报}}\\mid\\cA{\\text{检测器 1 误报}})\\gg P(\\cB{\\text{检测器 2 误报}})',
          say: [[0, '把 $A$、$B$ 换成两个检测器在人写作文上的误报，各 9%。若独立，交只有 0.81%。'], [0.25, '按本书的示意模型："规整型"作文骗过一个，往往也骗过另一个。2 号的带子在 1 号里猛地抬高。'], [0.52, '同样是 9% 和 9%，两个都误报的概率是独立时的好几倍。'], [0.7, '换成非母语写作者（示意模型）：误报率本来就高，扎堆得更厉害。']] },
        { id: 'cube', dur: 12, title: '三个检测器：一个角落', tex: '0.09^3\\approx0.073\\%\\quad\\text{vs}\\quad\\text{示意模型 }1.9\\%',
          say: [[0, '三个检测器，就是单位立方体：三个方向各切一刀。'], [0.25, '若独立，"三个都误报"是角落里一个 0.09 × 0.09 × 0.09 的小方块。'], [0.45, '按示意模型，这一角的体积要大得多：约 1.9%，是 $0.09^3$ 的二十多倍。'], [0.75, '相乘之前，先问独立。']] },
      ],
      camera(p) { p.camera(-0.14, 1.9, -0.16, 1.12); },
      draw(p, A) {
        const c = Theme.c;
        const sq = A.reached('cube') ? 1 - A.e('cube', 0, 0.14) : 1;
        if (sq > 0) p.group(sq, () => drawSquare(p, A, c));
        if (A.reached('cube')) drawCube(p, A, c);
      },
      handles: [
        { param: 'bA', color: 'green', hidden: A => !A.on('lift'),
          get: A => { const S = state(A); return [S.pA / 2, S.bA]; },
          set: (x, y) => U.clamp(Math.round(y * 100) / 100, 0, (PB) / PA0) },
      ],
    },
  });

  function drawSquare(p, A, c) {
    const S = state(A), { pA, bA, bN, lo } = S;
    const intro = A.on('rect');
    const aA = intro ? A.e('rect', 0.05, 0.2) : 1, aB = intro ? A.e('rect', 0.2, 0.35) : 1, aI = intro ? A.e('rect', 0.35, 0.5) : 1;
    // Ω 与 A、Ā
    p.group(aA, () => {
      p.rect(0, 0, pA, 1, { fill: Theme.a('accent', 0.14), stroke: false });
      p.rect(pA, 0, 1 - pA, 1, { fill: Theme.a('blue', 0.07), stroke: false });
      p.seg(pA, 0, pA, 1, { color: c.accent, width: 1.6, glow: false });
    });
    // B：A 里、A 外两段
    const partA = [[0, lo(0)], [pA, lo(pA)], [pA, lo(pA) + bA], [0, lo(0) + bA]];
    const partN = [[pA, lo(pA)], [1, lo(1)], [1, lo(1) + bN], [pA, lo(pA) + bN]];
    p.group(aB, () => {
      p.poly(partN, { fill: Theme.a('green', 0.34), color: c.green, width: 1.8 });
      p.poly(partA, { fill: Theme.a('green', 0.34), color: c.green, width: 1.8 });
    });
    p.group(aI, () => p.poly(partA, { fill: Theme.a('violet', 0.55), color: c.violet, width: 2.2 }));
    p.rect(0, 0, 1, 1, { color: Theme.a('ink2', 0.75), width: 1.2, glow: false });
    // 标签
    const det = S.mode === 'det';
    const la = det ? '\\cA{\\text{1 号误报}}' : '\\cA{A}', lb = det ? '\\cB{\\text{2 号误报}}' : '\\cB{B}';
    p.tex('fa', la, pA / 2, 1, { dy: -14, size: 15, alpha: aA });
    p.tex('fb', lb, 1, lo(1) + bN / 2, { dx: 8, ax: 0, size: 15, alpha: aB });
    if (A.on('lift') || det) {
      const k = det ? 1 : A.vis('lift', 'lift', 0.6, 0.6);
      p.label('P(B|A) = ' + f2(bA), pA / 2, lo(pA / 2) + bA, { dy: -12, size: 11.5, mono: true, color: c.green, align: 'center', bg: true, alpha: k });
      p.label('P(B|Ā) = ' + f2(bN), pA + (1 - pA) / 2, lo(0.5) + bN, { dy: -12, size: 11.5, mono: true, color: c.ink2, align: 'center', bg: true, alpha: k });
    }
    if (A.on('lift') && bA < 0.005) p.label('互斥', pA / 2, 0.5, { size: 15, color: c.accent, align: 'center', bg: true, weight: '700' });
    // 读数
    const pB = pA * bA + (1 - pA) * bN, inter = pA * bA;
    const rows = det
      ? [['1 号误报', f3(pA), 'accent'], ['2 号误报', f3(pB), 'green'], ['两个都误报', (inter * 100).toFixed(2) + '%', 'violet'], ['若独立：两者之积', (pA * pB * 100).toFixed(2) + '%', null]]
      : [['P(A)', f2(pA), 'accent'], ['P(B)', f2(pB), 'green'], ['P(A∩B)', f3(inter), 'violet'], ['P(A)·P(B)', f3(pA * pB), null]];
    Film.hud(p, rows, { right: true, x: 18, y: 16, alpha: aA });
    if (det) p.label(A.p('detect', 0.7) > 0.5 ? '非母语写作者（示意模型）' : A.p('detect', 0.25) > 0.3 ? '人写的作文（示意模型）' : '人写的作文，若独立', 1.84, 0.02, { size: 11.5, color: c.muted, align: 'right' });
  }

  function drawCube(p, A, c) {
    const a = A.e('cube', 0.08, 0.22);
    if (a <= 0) return;
    const ind = 0.09, dep = Math.cbrt(PR.allFlag(PR.LATENT.human, 3));
    const s = lerp(ind, dep, A.e('cube', 0.45, 0.7));
    p.group(a, () => {
      // 立方体的棱
      const V = [];
      for (let n = 0; n < 8; n++) V.push(P3(n & 1, (n >> 1) & 1, (n >> 2) & 1));
      [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
        .forEach(([i, j]) => p.seg(V[i][0], V[i][1], V[j][0], V[j][1], { color: Theme.a('ink2', 0.55), width: 1, glow: false, dash: (i === 0 || j === 0) ? [3, 4] : null }));
      // 三刀：x、y、z 各切下 9% 的薄片（淡）
      const sl = A.e('cube', 0.15, 0.3) * (1 - 0.6 * A.e('cube', 0.45, 0.6));
      if (sl > 0) p.group(sl, () => {
        p.poly([P3(0, 0, 0), P3(ind, 0, 0), P3(ind, 0, 1), P3(0, 0, 1)], { fill: Theme.a('accent', 0.25), stroke: false });
        p.poly([P3(0, 0, 0), P3(1, 0, 0), P3(1, 0, ind), P3(0, 0, ind)], { fill: Theme.a('green', 0.25), stroke: false });
        p.poly([P3(0, 0, 1), P3(1, 0, 1), P3(1, ind, 1), P3(0, ind, 1)], { fill: Theme.a('blue', 0.3), stroke: false });
      });
      // 角落：三个都误报
      box(p, s, { color: 'violet', alpha: 0.6, line: c.violet, width: 1.6 });
      if (A.p('cube', 0.45) > 0) box(p, ind, { color: 'gold', alpha: 0.0, line: c.gold, width: 1.4 });
      const lp = P3(s, 0, s);
      p.label(A.p('cube', 0.45) > 0.5 ? '示意模型' : '若独立', lp[0], lp[1], { dx: 10, dy: -6, size: 12, color: c.violet, bg: true });
    });
    const k = A.e('cube', 0.45, 0.7);
    Film.hud(p, [['三个都误报 · 若独立', (Math.pow(0.09, 3) * 100).toFixed(3) + '%', 'gold'], ['示意模型', (PR.allFlag(PR.LATENT.human, 3) * 100).toFixed(1) + '%', 'violet'], ['倍数', U.fmt(PR.allFlag(PR.LATENT.human, 3) / Math.pow(0.09, 3), 0) + ' 倍', null]].slice(0, k > 0.5 ? 3 : 1), { right: true, x: 18, y: 16, alpha: a });
  }
})();
