/* =========================================================
   长镜头 · 卷一第五章 —— 切掉，再放大
   单位正方形面积图：A（AI 写）是左边的竖条，B（报警）是每一条底部的一块（AI 写的 26%、人写的 9%）。
   omega  全体作文：竖条 A 占 P(A)
   cut    报警的部分从底部长出来：交 A∩B
   condB  已知 B：B 以外压暗，B 的两块拉伸成整个正方形，朱色占的比例 = P(A|B)
   condA  回到原样；已知 A：A 以外压暗，A 竖条拉宽成整个正方形，绿边那块占的比例 = P(B|A)
   prior  P(A) 来回变：P(B|A) 纹丝不动，P(A|B) 跟着大起大落
   暂停时可以左右拖动 A 竖条右上角的手柄（改 P(A)）。
   ========================================================= */
(function () {
  'use strict';
  const bA = PR.DET.tpr, bN = PR.DET.fpr;
  const lerpR = (r0, r1, t) => r0.map((v, i) => U.lerp(v, r1[i], t));
  const pc = x => PR.pctTex(x, 1);

  function aOf(A) {
    let a = 0.2;
    if (A.on('prior')) {
      const e1 = A.e('prior', 0.12, 0.42), e2 = A.e('prior', 0.48, 0.78), e3 = A.e('prior', 0.82, 0.96);
      a = e3 > 0 ? U.lerp(0.05, 0.2, e3) : e2 > 0 ? U.lerp(0.6, 0.05, e2) : U.lerp(0.2, 0.6, e1);
    }
    return U.clamp(A.param('a', a), 0.03, 0.9);
  }

  Book.film('cond', {
    after: 'cond', id: 'film', title: '长镜头：切掉，再放大',
    intro: [
      '这一幕是一段**长镜头**：在同一张面积图上，看"已知 $B$"和"已知 $A$"各对样本空间做了什么。',
      '正方形是全体作文，面积就是概率：左边的{a|朱色}竖条是 AI 写的，每一条底部亮起的是被标记（报警）的部分。点击画面可暂停；暂停时可以左右拖动竖条右上角的手柄，改变 AI 写的比例。',
    ],
    outro: [
      '留意"变化中的不变"：两种条件化里，分子都是同一块交集 $A\\cap B$；变的只是分母——这块交集被放大到多大，取决于你把谁当成了新的整体。',
    ],
    film: {
      title: '切掉，再放大',
      aspect: 0.7,
      legend: [['accent', 'AI 写 $A$'], ['blue', '人写'], ['green', '报警 $B$']],
      plot: { equal: true },
      steps: [
        { id: 'omega', dur: 11, title: '全体：面积就是概率', tex: 'P(\\cA{A})=\\frac{\\text{竖条的面积}}{\\text{正方形的面积}}',
          say: [[0, '正方形是全体作文，面积是 1。'], [0.35, '左边朱色的竖条是 AI 写的作文：它占全体的两成，$P(A)=0.2$。']] },
        { id: 'cut', dur: 12, title: '报警的部分：交', tex: 'P(\\cA{A}\\cap\\cB{B})=P(\\cA{A})\\,P(\\cB{B}\\mid\\cA{A})',
          say: [[0, '检测器扫过：每一条底部亮起被标记的部分。'], [0.35, 'AI 写的那条亮起 26%，人写的那条只亮 9%。'], [0.65, '朱色竖条里亮起的那一小块，就是"AI 写且报警"：$0.2\\times0.26=0.052$。']] },
        { id: 'condB', dur: 16, title: '已知报警：切掉，再放大', tex: 'P(\\cA{A}\\mid\\cB{B})=\\frac{P(\\cA{A}\\cap\\cB{B})}{P(\\cB{B})}',
          say: [[0, '现在知道了：这篇作文被标记了。没亮的部分都不可能了，压暗。'], [0.25, '亮着的两块拼成新的整体，放大到整个正方形。'], [0.72, '朱色在新整体里只占约四成：$0.052/0.124\\approx41.9\\%$。']] },
        { id: 'condA', dur: 15, title: '换一个已知：分母变了', tex: 'P(\\cB{B}\\mid\\cA{A})=\\frac{P(\\cA{A}\\cap\\cB{B})}{P(\\cA{A})}',
          say: [[0, '回到原样。这次换一个已知：这篇作文是 AI 写的。'], [0.25, 'AI 写以外的部分压暗，朱色竖条拉宽成整个正方形。'], [0.7, '同一块交集，这回占 26%：$0.052/0.2$。分子一样，分母不同。']] },
        { id: 'prior', dur: 14, title: '一个不动，一个大起大落', tex: 'P(\\cB{B}\\mid\\cA{A})\\ \\text{不变},\\quad P(\\cA{A}\\mid\\cB{B})\\ \\text{随}\\ P(\\cA{A})\\ \\text{而变}',
          say: [[0, '让 AI 写的比例变一变。右边那条是"已知报警"后的新整体。'], [0.4, '用 AI 的人越多，被标记的作文里 AI 写的就越多……'], [0.6, '用的人很少时，被标记的大多是人写的。而 $P(\\text{报警}\\mid\\text{AI})$ 始终是 26%。']] },
      ],
      camera(p) { p.camera(-0.2, 1.68, -0.14, 1.14); },
      draw(p, A) {
        const c = Theme.c, a = aOf(A);
        const pAB = a * bA, pB = pAB + (1 - a) * bN, f = pAB / pB;
        const show = A.e('omega', 0, 0.25);
        const kA = A.e('omega', 0.3, 0.6);
        const kB = A.reached('cut') ? A.e('cut', 0.08, 0.5) : 0;
        // 条件化的进度
        let dimB = 0, mB = 0, dimA = 0, mA = 0;
        if (A.on('condB')) { dimB = A.e('condB', 0.05, 0.22); mB = A.e('condB', 0.25, 0.65); }
        if (A.on('condA')) { const back = 1 - A.e('condA', 0, 0.16); dimB = back; mB = back; dimA = A.e('condA', 0.22, 0.36); mA = A.e('condA', 0.4, 0.72); }
        if (A.on('prior')) { const back = 1 - A.e('prior', 0, 0.1); dimA = back; mA = back; }

        const R = {
          AB: [0, 0, a, bA * kB], AN: [0, bA * kB, a, 1 - bA * kB],
          NB: [a, 0, 1 - a, bN * kB], NN: [a, bN * kB, 1 - a, 1 - bN * kB],
        };
        if (mB > 0) { R.AB = lerpR(R.AB, [0, 0, f, 1], mB); R.NB = lerpR(R.NB, [f, 0, 1 - f, 1], mB); }
        if (mA > 0) { R.AB = lerpR(R.AB, [0, 0, 1, bA], mA); R.AN = lerpR(R.AN, [0, bA, 1, 1 - bA], mA); }

        p.group(show, () => {
          p.rect(0, 0, 1, 1, { fill: Theme.a(c.ink2, 0.04), color: Theme.a(c.ink2, 0.7), width: 1.2, glow: false });
          const piece = (k, col, alpha, green) => {
            const [x, y, w, h] = R[k];
            if (w <= 1e-4 || h <= 1e-4) return;
            p.rect(x, y, w, h, { fill: Theme.a(col, alpha), color: green ? c.green : Theme.a(c.ink2, 0.35), width: green ? 1.8 : 1, glow: false, alpha: green ? 1 : 0.9 });
          };
          const offB = 1 - 0.88 * dimB, offA = 1 - 0.88 * dimA;
          // 先画被压暗的，再画条件之内的（放大中的块要盖在被压暗的块上面）
          const nn = () => p.group(offA * offB, () => piece('NN', c.blue, 0.14));
          const nb = () => p.group(offA, () => piece('NB', c.blue, 0.5, kB > 0.05));
          const an = () => p.group(offB, () => piece('AN', c.accent, 0.12 + 0.12 * kA));
          if (mA > 0) { nn(); nb(); an(); } else { nn(); an(); nb(); }
          piece('AB', c.accent, 0.62, kB > 0.05);
          p.rect(0, 0, 1, 1, { color: mB > 0.98 ? c.green : mA > 0.98 ? c.accent : Theme.a(c.ink2, 0.7), width: mB > 0.98 || mA > 0.98 ? 2.2 : 1.2, glow: false });
        });

        // 标签
        const omegaL = A.vis('omega', 'cut', 0.6, 0.6) * kA;
        if (omegaL > 0) p.tex('pa', 'P(\\cA{A})=' + U.fmt(a, 2), a / 2, 1, { dy: -14, size: 15, alpha: omegaL, bg: true });
        const cutL = A.on('cut') ? A.e('cut', 0.6, 0.75) : 0;
        if (cutL > 0) p.tex('pab', '\\cA{A}\\cap\\cB{B}', a, bA * kB, { dx: 10, ax: 0, size: 15, alpha: cutL, bg: true });
        if (mB > 0.9 && A.on('condB')) p.tex('fb', pc(f), f / 2, 0.5, { size: 18, bg: true, alpha: U.smooth((mB - 0.9) / 0.1) });
        if (mA > 0.9 && A.on('condA')) p.tex('fa', pc(bA), 0.5, bA / 2, { size: 18, bg: true, alpha: U.smooth((mA - 0.9) / 0.1) });
        if (mB > 0.6 && A.on('condB')) p.tex('nb', '\\text{新的 }\\Omega=\\cB{B}', 0.5, -0.07, { size: 14, alpha: mB });
        if (mA > 0.6 && A.on('condA')) p.tex('na', '\\text{新的 }\\Omega=\\cA{A}', 0.5, -0.07, { size: 14, alpha: mA });

        // 右侧：公式
        const fx = 1.36;
        const tB = A.on('condB') ? A.e('condB', 0.7, 0.85) : 0;
        if (tB > 0) p.tex('eqB', 'P(\\cA{A}\\mid\\cB{B})=\\dfrac{' + U.fmt(pAB, 3) + '}{' + U.fmt(pB, 3) + '}', fx, 0.45, { size: 16, alpha: tB });
        const tA = A.on('condA') ? A.e('condA', 0.72, 0.86) : 0;
        if (tA > 0) {
          p.tex('eqA', 'P(\\cB{B}\\mid\\cA{A})=\\dfrac{' + U.fmt(pAB, 3) + '}{' + U.fmt(a, 2) + '}', fx, 0.45, { size: 16, alpha: tA });
          p.tex('eqB2', 'P(\\cA{A}\\mid\\cB{B})=\\dfrac{' + U.fmt(pAB, 3) + '}{' + U.fmt(pB, 3) + '}', fx, 0.22, { size: 14, alpha: tA * 0.7 });
        }
        // 第五步：右边一条"已知报警"的新整体
        const tP = A.on('prior') ? A.e('prior', 0.05, 0.15) : 0;
        if (tP > 0) {
          p.group(tP, () => {
            const x0 = 1.2, w = 0.32, H = 0.78;
            p.rect(x0, 0, w, H * f, { fill: Theme.a(c.accent, 0.6), stroke: false });
            p.rect(x0, H * f, w, H * (1 - f), { fill: Theme.a(c.blue, 0.5), stroke: false });
            p.rect(x0, 0, w, H, { color: c.green, width: 2 });
            p.seg(x0, H * f, x0 + w, H * f, { color: c.ink, width: 1.2, glow: false });
          });
          p.tex('pl', '\\text{已知 }\\cB{B}', 1.36, -0.07, { size: 13, alpha: tP });
        }
        const rows = [];
        if (A.reached('cut')) rows.push(['P(A∩B)', U.fmt(pAB, 3), 'accent']);
        if (A.reached('cut')) rows.push(['P(B)', U.fmt(pB, 3), 'green']);
        if (A.on('prior')) { rows.length = 0; rows.push(['P(B | A)', PR.pct(bA, 1), 'green'], ['P(A | B)', PR.pct(f, 1), 'accent']); }
        if (rows.length) Film.hud(p, rows, { right: true, x: 16, y: 12, alpha: A.on('prior') ? tP : A.on('cut') ? A.e('cut', 0.5, 0.7) : 1 });
      },
      handles: [
        { param: 'a', color: 'accent', hidden: A => A.on('condB') || A.on('condA'), get: A => [aOf(A), 1], set: x => U.clamp(x, 0.03, 0.9) },
      ],
    },
  });
})();
