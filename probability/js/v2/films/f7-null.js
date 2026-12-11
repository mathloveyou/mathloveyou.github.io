/* =========================================================
   长镜头 · 卷二第七章 —— 盖住有理数
   [0, 1] 上的有理数按分母一个个出现，第 k 个盖一段长 ε/2^k 的朱色区间；底下紫色的条是区间总长，停在 ε 之下
   → ε 从 0.4 缩到 0.01：整排区间一起变短，总长跟着缩
   → 随机撒金点：几乎都落在覆盖之外，落进去的比例不超过并集的长度
   → 康托尔集一层层挖空：剩下的长度 (2/3)^n → 0，金点一个个被挖掉
   → 两种零测集并排：可数而处处稠密 · 不可数而处处稀疏
   画面是时间的纯函数（随机点来自固定种子）。
   ========================================================= */
(function () {
  'use strict';
  const R = PR2.rationals(200);
  const DARTS = (() => { const r = PR.rng(707); return U.range(160).map(() => r()); })();
  const SUP = s => String(s).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const E0 = 0.4, E1 = 0.01;
  const YL = 0.56;                                  // 有理数所在的线
  /** 这一刻：盖了几个、ε 是多少 */
  function state(A) {
    let K = 0, eps = E0;
    if (A.on('appear')) K = Math.floor(1 + 59 * A.e('appear', 0.04, 0.85));
    else K = Math.round(60 + 140 * A.e('shrink', 0.5, 1));
    if (A.reached('shrink')) eps = E0 * Math.pow(E1 / E0, A.e('shrink', 0.05, 0.7));
    return { K, eps };
  }
  const covers = (K, eps) => R.slice(0, K).map((q, k) => { const len = eps / Math.pow(2, k + 1); return [q.x - len / 2, q.x + len / 2]; });
  function inCantor(x, n) {
    let y = x;
    for (let i = 0; i < n; i++) { y *= 3; let d = Math.floor(y); if (d >= 3) d = 2; if (d === 1) return y - 1 < 1e-12; y -= d; }
    return true;
  }
  function cantorSegs(n) {
    let s = [[0, 1]];
    for (let i = 0; i < n; i++) s = s.flatMap(([a, b]) => { const t = (b - a) / 3; return [[a, a + t], [b - t, b]]; });
    return s;
  }

  Book.film('null', {
    after: 'zero', id: 'film', title: '长镜头：盖住有理数',
    intro: [
      '这一幕是一段**长镜头**：看一串越来越短的区间怎样盖住全部有理数，再看另一种零测集——康托尔集——怎样被一层层挖出来。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：不管 $\\varepsilon$ 多小、盖了多少个，每个有理数都还被盖着，总长却永远不超过 $\\varepsilon$。有理数可数而处处稠密，康托尔集不可数而处处稀疏——两者长度都是 0。',
    ],
    film: {
      title: '盖住有理数',
      aspect: 0.62,
      legend: [['accent', '覆盖区间'], ['violet', '区间总长'], ['gold', '随机点'], ['blue', '[0, 1] · 康托尔集']],
      plot: { equal: false },
      steps: [
        { id: 'appear', dur: 16, title: '一个一个盖上', tex: '|I_k|=\\frac{\\varepsilon}{2^k},\\quad \\sum_{k\\ge1}\\frac{\\varepsilon}{2^k}=\\varepsilon',
          say: [[0, '有理数按分母从小到大出场：0、1、1/2、1/3、2/3……'], [0.15, '第 1 个盖长 ε/2 的区间，第 2 个 ε/4，第 3 个 ε/8……'], [0.45, '底下的紫条是区间的总长：越加越长，却永远到不了 ε。'], [0.75, '每个有理数迟早都会出场，也就迟早会被盖住。']] },
        { id: 'shrink', dur: 13, title: 'ε 缩小', tex: 'P(\\mathbb Q\\cap[0,1])\\le\\varepsilon\\quad\\text{对每个 }\\varepsilon>0',
          say: [[0, '现在把 ε 从 0.4 缩到 0.01。'], [0.3, '整排区间一起变短，总长跟着缩，一直在 ε 之下。'], [0.6, '再多盖一些有理数：覆盖只多出一些看不见的细缝。'], [0.85, 'ε 要多小有多小：有理数的总长度只能是 0。']] },
        { id: 'darts', dur: 12, title: '随机点几乎都落在外面', tex: 'P(\\text{落进覆盖})\\le\\textstyle\\sum_k|I_k|<\\varepsilon',
          say: [[0, '往 [0, 1] 里随机撒点。'], [0.35, '落进朱色覆盖的点几乎没有：比例不超过覆盖的总长。'], [0.7, '所以随机取到有理数的概率是 0——尽管有理数处处都有。']] },
        { id: 'cantor', dur: 18, title: '康托尔集：一层层挖空', tex: '|C_n|=\\left(\\tfrac23\\right)^n\\to0',
          say: [[0, '另一种零测集：从 [0, 1] 挖掉中间三分之一。'], [0.2, '剩下两段，各挖掉中间三分之一；再挖，再挖……'], [0.5, '每一层只留 2/3 的长度：(2/3)ⁿ → 0。'], [0.72, '金点一个个被挖掉。挖到最后，剩下的点不可数，长度却是 0。']] },
        { id: 'both', dur: 10, title: '两种零测集', tex: '\\underbrace{\\mathbb Q\\cap[0,1]}_{\\text{可数 · 稠密}}\\qquad\\underbrace{C}_{\\text{不可数 · 稀疏}}\\qquad P=0',
          say: [[0, '并排看：有理数可数，却处处都有；康托尔集不可数，却处处是空隙。'], [0.5, '长度不管"有多少"、也不管"有多密"：两者的概率都是 0。']] },
      ],
      camera(p) { p.camera(-0.06, 1.06, -0.12, 1.0); },
      draw(p, A) {
        const c = Theme.c;
        const S = state(A);
        const fadeQ = A.reached('cantor') ? 1 - A.e('cantor', 0, 0.12) : 1;
        const inBoth = A.reached('both') ? A.e('both', 0, 0.25) : 0;
        const qA = Math.max(fadeQ, inBoth);
        const eps = A.reached('both') ? 0.03 : S.eps, K = A.reached('both') ? 200 : S.K;
        const IV = covers(K, eps);
        const yQ = A.reached('both') ? 0.62 : YL;

        // ---- 有理数与覆盖 ----
        p.group(qA, () => {
          p.seg(0, yQ, 1, yQ, { color: c.blue, width: 2 });
          IV.forEach(([a, b], k) => p.rect(a, yQ - 0.07, b - a, 0.14, { fill: Theme.a('accent', k === K - 1 && A.on('appear') ? 0.75 : 0.42), stroke: false }));
          R.slice(0, K).forEach(q => p.seg(q.x, yQ - 0.03, q.x, yQ + 0.03, { color: Theme.a('ink', 0.55), width: 1, glow: false }));
          if (A.on('appear') && K > 0) {
            const q = R[K - 1];
            p.label(q.p + '/' + q.q, q.x, yQ + 0.07, { size: 12, mono: true, color: c.accent, dy: -10, align: 'center', bg: true });
          }
          p.label('0', 0, yQ, { size: 11, color: c.muted, dy: 16, align: 'center' });
          p.label('1', 1, yQ, { size: 11, color: c.muted, dy: 16, align: 'center' });
          if (A.reached('both')) p.label('有理数：可数，处处稠密', 0, yQ + 0.14, { size: 12, color: c.ink2 });
        });

        // ---- 紫条：区间总长 vs ε ----
        const barA = A.reached('cantor') ? 1 - A.e('cantor', 0, 0.12) : 1;
        p.group(barA, () => {
          const yB = 0.28, tot = eps * (1 - Math.pow(2, -K));
          p.seg(0, yB, 1, yB, { color: Theme.a('ink2', 0.35), width: 1, glow: false });
          p.rect(0, yB - 0.045, tot, 0.09, { fill: Theme.a('violet', 0.6), color: c.violet, width: 1.4, glow: false });
          p.seg(eps, yB - 0.08, eps, yB + 0.08, { color: c.accent, width: 2, dash: [4, 3] });
          p.label('ε', eps, yB + 0.08, { size: 14, math: true, color: c.accent, dy: -8, align: 'center' });
          p.label('区间总长', 0, yB - 0.09, { size: 11, color: c.violet, dy: 4 });
        });

        // ---- 随机点 ----
        if (A.reached('darts')) {
          const m = A.on('darts') ? Math.floor(DARTS.length * A.e('darts', 0, 0.6)) : DARTS.length;
          const nC = A.reached('cantor') ? Math.floor(7 * A.e('cantor', 0.15, 0.85)) : 0;
          const dA = A.reached('both') ? 1 - A.e('both', 0, 0.3) : 1;
          p.group(dA, () => {
            DARTS.slice(0, m).forEach((x, i) => {
              const yD = (A.reached('cantor') ? 0.08 : yQ + 0.12) + 0.014 * (i % 6);
              let col = c.gold, r = 2.6, al = 1;
              if (!A.reached('cantor')) { if (IV.some(([a, b]) => x >= a && x <= b)) { col = c.accent; r = 3.4; } }
              else if (!inCantor(x, nC)) { al = 0.15; r = 1.8; }
              p.dot(x, yD, { r, color: col, ring: 0, glow: false, alpha: al });
            });
          });
        }

        // ---- 康托尔集 ----
        if (A.reached('cantor')) {
          const nC = Math.floor(7 * A.e('cantor', 0.15, 0.85));
          const kA = A.e('cantor', 0.06, 0.2);
          const yTop = A.reached('both') ? 0.22 : 0.8, dy = 0.09;
          p.group(kA, () => {
            const rows = A.reached('both') ? [nC] : U.range(nC + 1);
            rows.forEach((lv, j) => {
              const y = yTop - j * dy;
              const col = lv === nC ? c.blue : Theme.a('blue', 0.4);
              p.px(g => {
                g.fillStyle = col;
                cantorSegs(lv).forEach(([a, b]) => { const x0 = p.X(a), x1 = p.X(b); g.fillRect(x0, p.Y(y) - 4, Math.max(0.8, x1 - x0), 8); });
              });
            });
            if (A.reached('both')) p.label('康托尔集：不可数，处处稀疏', 0, yTop + 0.1, { size: 12, color: c.ink2 });
          });
        }

        // ---- 读数 ----
        const gap = Math.min(150, p.W / 3.3);
        if (!A.reached('cantor')) {
          const tot = eps * (1 - Math.pow(2, -K));
          const rows = [['已盖住', K + ' 个有理数', 'accent'], ['区间总长', U.fmt(tot, 4), 'violet'], ['ε', U.fmt(eps, 3), null]];
          if (A.reached('darts')) {
            const m = A.on('darts') ? Math.floor(DARTS.length * A.e('darts', 0, 0.6)) : DARTS.length;
            const hit = DARTS.slice(0, m).filter(x => IV.some(([a, b]) => x >= a && x <= b)).length;
            rows[0] = ['落进覆盖', hit + ' / ' + m, 'gold'];
          }
          Film.hud(p, rows, { row: true, gap, x: 14, y: 8 });
        } else if (!A.reached('both')) {
          const nC = Math.floor(7 * A.e('cantor', 0.15, 0.85));
          const left = DARTS.filter(x => inCantor(x, nC)).length;
          Film.hud(p, [['第 n 层', 'n = ' + nC, null], ['剩下的长度', U.fmt(Math.pow(2 / 3, nC), 4), 'blue'], ['金点留下', left + ' / ' + DARTS.length, 'gold']], { row: true, gap, x: 14, y: 8 });
        } else {
          Film.hud(p, [['两者的长度', '0', 'accent'], ['段数（第 7 层）', '2' + SUP(7) + ' = 128', 'blue']], { row: true, gap, x: 14, y: 8 });
        }
      },
    },
  });
})();
