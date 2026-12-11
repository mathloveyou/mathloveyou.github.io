/* =========================================================
   长镜头 · 卷一第四章 —— 加、减、再加（插在 union 章的 ie 之后）
   三圆维恩图把 Ω 切成 8 块，每块写着"被数了几次"：
   → 三个圆各加一次：两两重叠处变成 2，三重处变成 3
   → 减去三个两两的交：两两处回到 1，三重处 3 → 2 → 1 → 0（被漏掉了）
   → 加回三重交：每一块都恰好是 1
   → 一般的 m：属于 m 个事件的结果被数 C(m,1) − C(m,2) + … = 1 次
   画面是时间的纯函数；计数与闪光都由各步内的进度决定。
   ========================================================= */
(function () {
  'use strict';
  const SETS = [
    { cx: -0.62, cy: 0.36, r: 1.05, label: 'A', lx: -1.55, ly: 1.28 },
    { cx: 0.62, cy: 0.36, r: 1.05, label: 'B', lx: 1.55, ly: 1.28 },
    { cx: 0, cy: -0.7, r: 1.05, label: 'C', lx: 0, ly: -2.0 },
  ];
  const BOX = [-2.3, -2.05, 2.3, 1.75];
  const V0 = { xmin: -2.5, xmax: 2.5, ymin: -2.25, ymax: 2.4 };
  const V1 = { xmin: -2.5, xmax: 7.9, ymin: -2.25, ymax: 2.4 };
  /** 加减的顺序：mask 是被加 / 减的那个交（A=1, B=2, C=4） */
  const OPS = [
    { step: 'add', a: 0.04, b: 0.28, mask: 1, s: 1, tex: '\\cP{|A|}' },
    { step: 'add', a: 0.36, b: 0.6, mask: 2, s: 1, tex: '+\\cP{|B|}' },
    { step: 'add', a: 0.68, b: 0.92, mask: 4, s: 1, tex: '+\\cP{|C|}' },
    { step: 'sub', a: 0.04, b: 0.28, mask: 3, s: -1, tex: '-\\cA{|A\\cap B|}' },
    { step: 'sub', a: 0.36, b: 0.6, mask: 5, s: -1, tex: '-\\cA{|A\\cap C|}' },
    { step: 'sub', a: 0.68, b: 0.92, mask: 6, s: -1, tex: '-\\cA{|B\\cap C|}' },
    { step: 'back', a: 0.08, b: 0.42, mask: 7, s: 1, tex: '+\\cP{|A\\cap B\\cap C|}' },
  ];
  const LINES = [
    [1, '1=1'], [2, '2-1=1'], [3, '3-3+1=1'], [4, '4-6+4-1=1'], [5, '5-10+10-5+1=1'],
  ];
  let CEN = null;
  function centroids() {
    if (CEN) return CEN;
    const acc = {}, N = 180, [x0, y0, x1, y1] = BOX;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = x0 + (x1 - x0) * (i + 0.5) / N, y = y0 + (y1 - y0) * (j + 0.5) / N;
      let m = 0;
      SETS.forEach((s, k) => { if ((x - s.cx) ** 2 + (y - s.cy) ** 2 <= s.r * s.r) m |= 1 << k; });
      if (!acc[m]) acc[m] = [0, 0, 0];
      acc[m][0] += x; acc[m][1] += y; acc[m][2]++;
    }
    CEN = {};
    Object.keys(acc).forEach(m => { CEN[m] = [acc[m][0] / acc[m][2], acc[m][1] / acc[m][2]]; });
    return CEN;
  }
  /** 时刻 A 时，区域 m 被数了几次；以及正在闪的那一步 */
  function state(A) {
    const cnt = new Array(8).fill(0);
    let flash = null, applied = [];
    OPS.forEach(o => {
      if (!A.reached(o.step)) return;
      const e = A.past(o.step) ? 1 : A.p(o.step, o.a, o.b);
      if (e >= 0.5) { for (let m = 1; m < 8; m++) if ((m & o.mask) === o.mask) cnt[m] += o.s; applied.push(o); }
      if (e > 0 && e < 1) flash = { o, k: Math.sin(Math.PI * e) };
    });
    return { cnt, flash, applied };
  }
  const COL = n => (n === 1 ? 'blue' : n === 2 ? 'violet' : n >= 3 ? 'accent' : null);

  Book.film('union', {
    after: 'ie', id: 'film', title: '长镜头：加、减、再加',
    intro: [
      '这一幕是一段**长镜头**：把三个事件的容斥，从头到尾记一遍账。每一块区域里的数字，是它到这一刻为止被数了几次。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：加加减减的过程中，七块区域的数字各走各的路，最后却全都停在 1。三个圆的中心那一块走得最远：0 → 3 → 0 → 1。',
    ],
    film: {
      title: '加、减、再加',
      aspect: 0.74,
      legend: [['blue', '数了 1 次'], ['violet', '2 次'], ['accent', '3 次']],
      plot: { equal: true },
      steps: [
        { id: 'three', dur: 9, title: '三个事件，八块区域', tex: '\\Omega=\\text{八块区域}',
          say: [[0, '样本空间 Ω 里有三个事件 $A$、$B$、$C$。三个圆把 Ω 切成八块：七块在圆里，一块在外面。'], [0.5, '每块里写着它被数了几次。现在都是 0。']] },
        { id: 'add', dur: 16, title: '加：三个圆各加一次', tex: '\\cP{|A|}+\\cP{|B|}+\\cP{|C|}',
          say: [[0, '先把 $A$ 里的结果都数一遍：$A$ 里的四块都变成 1。'], [0.34, '再加 $B$：$A$、$B$ 重叠的两块变成了 2。'], [0.66, '再加 $C$：两两重叠处是 2，三个圆的中心是 3。多数了。']] },
        { id: 'sub', dur: 17, title: '减：去掉两两的交', tex: '-\\cA{|A\\cap B|}-\\cA{|A\\cap C|}-\\cA{|B\\cap C|}',
          say: [[0, '减去 $A\\cap B$：这两块各减 1。'], [0.34, '减去 $A\\cap C$。'], [0.66, '减去 $B\\cap C$：两两重叠处都回到了 1——可中心那一块被减了三次，变成了 0。']] },
        { id: 'back', dur: 10, title: '再加：补回三重交', tex: '+\\cP{|A\\cap B\\cap C|}',
          say: [[0, '中心那块被漏掉了，把三重交加回来。'], [0.45, '现在每一块都恰好数了 1 次：七块合起来，就是 $|A\\cup B\\cup C|$。']] },
        { id: 'general', dur: 16, title: '任意多个事件', tex: '\\tbinom m1-\\tbinom m2+\\cdots+(-1)^{m+1}\\tbinom mm=1',
          say: [[0, '一个结果若属于 $m$ 个事件，加单个时被数 $\\binom m1$ 次，减两两时减去 $\\binom m2$ 次……'], [0.4, '加加减减，总是恰好 1 次。'], [0.75, '这就是容斥原理：$1-(1-1)^m=1$。']] },
      ],
      camera(p, A) {
        const t = A.reached('general') ? A.e('general', 0, 0.3) : 0;
        const v = Film.lerpView(V0, V1, t);
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        const c = Theme.c, cen = centroids();
        const { cnt, flash, applied } = state(A);
        const showC = A.reached('add') ? 1 : A.e('three', 0, 0.4);
        const showN = A.reached('add') ? 1 : A.e('three', 0.45, 0.75);
        const sets = SETS.map((s, k) => Object.assign({}, s, { color: Theme.a(c.ink2, 0.9 * showC) }));
        // 闪光中的交（加：金；减：白）
        const fcol = flash ? (flash.o.s > 0 ? c.gold : c.ink) : null;
        PR.venn(p, {
          sets, box: BOX, cell: 3,
          shade: (x, y, z) => {
            const m = (x ? 1 : 0) | (y ? 2 : 0) | (z ? 4 : 0);
            if (!m) return null;
            if (flash && (m & flash.o.mask) === flash.o.mask && flash.k > 0.12) return Theme.a(fcol, 0.18 + 0.4 * flash.k);
            const col = COL(cnt[m]);
            return col ? Theme.a(c[col], 0.4) : null;
          },
        });
        for (let m = 1; m < 8; m++) {
          const n = cnt[m], col = COL(n);
          p.label(String(n), cen[m][0], cen[m][1], { align: 'center', size: 20, num: true, weight: '700', alpha: showN, color: col ? c[col] : c.muted, bg: true });
        }
        p.label('0', BOX[2] - 0.35, BOX[1] + 0.3, { align: 'center', size: 15, num: true, color: c.muted, alpha: showN });
        // 顶上的算式：已经做过的加减
        if (applied.length) p.tex('sum', applied.map(o => o.tex).join(''), 0, 2.05, { size: 17, alpha: 1 - (A.reached('general') ? A.e('general', 0, 0.2) : 0) });
        // 读数：恰好数了一次的块
        const ones = cnt.slice(1).filter(n => n === 1).length;
        if (A.reached('add')) Film.hud(p, [['恰好数了 1 次的块', ones + ' / 7', ones === 7 ? 'blue' : 'ink']], { alpha: 1 });
        // 一般的 m
        if (A.reached('general')) {
          p.tex('gt', '\\text{属于 } m \\text{ 个事件：}\\ \\tbinom m1-\\tbinom m2+\\cdots', 2.95, 1.6, { ax: 0, size: 15, alpha: A.e('general', 0.2, 0.32) });
          LINES.forEach(([m, s], i) => {
            const a = A.e('general', 0.3 + i * 0.1, 0.38 + i * 0.1);
            p.tex('gl' + m, 'm=' + m + ':\\quad ' + s.replace(/=1$/, '=\\cP{1}'), 3.1, 0.95 - i * 0.6, { ax: 0, size: 16, alpha: a });
          });
          // 中心一块就是 m = 3 的例子
          const k = A.e('general', 0.5, 0.6) * (1 - A.e('general', 0.66, 0.76));
          if (k > 0) p.circle(cen[7][0], cen[7][1], 0.32, { color: c.gold, width: 2.4, alpha: k });
        }
      },
    },
  });
})();
