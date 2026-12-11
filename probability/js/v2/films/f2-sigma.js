/* =========================================================
   长镜头 · 卷二第二章 —— 问题长成 σ-代数（约 70 秒，插在 generated 之后）
   omega  0/1 模型只看前三位：Ω 有 8 种输出；右边 16×16 = 256 格是它的全部子集（每格一个可能的问题）
   grow   两个基本问题 A = "第 1 位是 1"、B = "第 2 位是 1"：取补、取并，一轮轮长大：4 → 7 → 11 → 14 → 16，封闭；
          左边 8 种输出按原子着色：1 块 → 4 块
   third  再加 C = "第 3 位是 1"：17 → 32 → 60 → 110 → 256，原子 8 块——什么都知道了
   line   换成无穷长的输出：8 种输出 = [0, 1] 上 8 段区间；再看第 4、5、…、10 位，柱集一层层变短，
          金色的一条输出被越套越紧
   union  "11 迟早出现" = A₁ ∪ A₂ ∪ ⋯：每个 A_k 是一些柱集（朱），并（紫）一点点铺开——可数个柱集的并
   集合族的计算来自 c2-sigma.js 导出的 window.V2SIGMA；画面是时间的纯函数。
   ========================================================= */
(function () {
  'use strict';
  const S = window.V2SIGMA;
  if (!S) { console.warn('f2-sigma: V2SIGMA 未定义'); return; }
  const MA = 0xF0, MB = 0xCC, MC = 0xAA;
  const R1 = S.closureRounds([MA, MB], 8);
  const R2 = S.closureRounds(R1[R1.length - 1].concat([MC]), 8);
  const bitsOf = i => [(i >> 2) & 1, (i >> 1) & 1, i & 1];
  const XB = (function () { const r = PR.rng(31); const b = [1, 0, 1]; for (let i = 3; i < 40; i++) b.push(r() < 0.5 ? 1 : 0); return b; })();
  const X = PR2.seqToReal(XB, 2);
  const hue = (k, a) => 'hsla(' + Math.round((k * 137.508 + 140) % 360) + ',55%,62%,' + a + ')';
  const KMAX = 10;
  /** 按像素列的覆盖比例画一串区间（区间比像素还窄时，用透明度表示疏密） */
  function coverRow(g, runs, XP, L, R, y, h, col, alpha) {
    const n = Math.max(1, Math.ceil(R - L)), cov = new Float32Array(n);
    runs.forEach(([a, b]) => {
      const x0 = XP(a) - L, x1 = XP(b) - L;
      for (let i = Math.max(0, Math.floor(x0)); i < Math.min(n, Math.ceil(x1)); i++) cov[i] += Math.min(i + 1, x1) - Math.max(i, x0);
    });
    for (let i = 0; i < n; i++) if (cov[i] > 0.01) { g.fillStyle = Theme.a(col, alpha * Math.min(1, cov[i])); g.fillRect(L + i, y, 1, h); }
  }

  /** 此刻的集合族（位掩码数组）、上一轮、基本问题 */
  function family(A) {
    if (A.reached('third')) {
      const r = U.clamp(Math.floor((A.p('third') - 0.14) / 0.15), 0, R2.length - 1);
      return { fam: R2[r], prev: r ? R2[r - 1] : R1[R1.length - 1], base: [MA, MB, MC], r, R: R2 };
    }
    if (A.reached('grow')) {
      const pr = A.p('grow');
      if (pr < 0.1) return { fam: [0, 255], prev: [0, 255], base: [MA, MB].filter((_, k) => pr > 0.03 + 0.04 * k), r: -1, R: R1 };
      const r = U.clamp(Math.floor((pr - 0.1) / 0.15), 0, R1.length - 1);
      return { fam: R1[r], prev: r ? R1[r - 1] : [0, 255], base: [MA, MB], r, R: R1 };
    }
    return { fam: A.p('omega') > 0.55 ? [0, 255] : [], prev: [], base: [], r: -1, R: R1 };
  }

  Book.film('sigma', {
    after: 'generated', id: 'film', title: '长镜头：问题长成 σ-代数',
    intro: [
      '这一幕是一段**长镜头**：从两个"基本问题"出发，看能回答的问题怎样一轮轮长成一个 σ-代数；再把同样的事放到无穷长的输出上——柱集在 [0, 1] 上越切越短，"迟早出现"由可数个柱集拼成。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意两件事：集合族每长一轮，左边的划分就细一层——**σ-代数越大，原子越小**；而无穷的情形里，任何一个柱集都只看有限位，要谈"迟早"，就得把可数个柱集并起来。',
    ],
    film: {
      title: '问题长成 σ-代数',
      aspect: 0.62,
      legend: [['gold', '一条输出'], ['green', '能回答的问题 · 柱集'], ['accent', '基本问题 · $A_k$'], ['violet', '并']],
      steps: [
        { id: 'omega', dur: 10, title: '8 种输出，256 个问题', tex: '|\\cP{\\Omega}|=8,\\qquad 2^{8}=256\\ \\text{个子集}',
          say: [[0, '最小的模型：词表只有 0 和 1，先只看前三位。Ω 有 8 种输出，排在左边。'], [0.45, '右边 256 个小格，是 Ω 的全部子集——每一个都是一个可能的问题。什么也不知道时，只能回答 ∅ 和 Ω。']] },
        { id: 'grow', dur: 18, title: '两个基本问题，长到封闭', tex: '\\sigma(\\{\\cA{A},\\cA{B}\\})\\ :\\ ' + R1.map(x => x.length).join('\\to'),
          say: [[0, '两个基本问题：A = 第 1 位是 1，B = 第 2 位是 1。'], [0.1, '每一轮，把已有的问题取补、两两取并：' + R1.map(x => x.length).join(' → ') + '。'], [0.72, '长不出新的了：封闭，' + R1[R1.length - 1].length + ' 个事件。左边，8 种输出分成 4 个原子——前两位相同的分不开。']] },
        { id: 'third', dur: 13, title: '再问一个：什么都知道了', tex: '\\sigma(\\{\\cA{A},\\cA{B},\\cA{C}\\})=2^{\\cP{\\Omega}}',
          say: [[0, '再加一个基本问题 C = 第 3 位是 1。'], [0.15, R2.map(x => x.length).join(' → ') + '：256 个子集全部亮起。'], [0.75, '原子变成 8 个单点：σ-代数越大，划分越细。']] },
        { id: 'line', dur: 16, title: '无穷长的输出：柱集越来越短', tex: '\\cB{C}(a_1\\cdots a_n)\\ \\text{的长度}=2^{-n}',
          say: [[0, '现在让输出无穷长。8 种"前三位"，就是 [0, 1] 上 8 段区间。'], [0.3, '再看第 4 位、第 5 位……每多看一位，每段劈成两半：柱集越来越短。'], [0.7, '金色的一条输出，被一层层套住——可是任何一层都只看了有限位。']] },
        { id: 'union', dur: 14, title: '"迟早出现"：可数个柱集的并', tex: '\\cE{\\{11\\text{ 出现在某处}\\}}=\\bigcup_{k\\ge1}\\cA{A_k}',
          say: [[0, '"11 从第 k 位开始"是 A_k：前 k−1 位随便，2^{k−1} 个柱集（朱）。'], [0.3, '把 A₁、A₂、A₃……并起来（紫），铺得越来越满。'], [0.75, '任何有限个都铺不满；"迟早出现"是它们全部的并——可数并，所以能问概率。']] },
      ],
      camera(p) { p.camera(0, 1, 0, 1); },
      draw(p, A) {
        const c = Theme.c, Wd = p.W, Ht = p.H;
        const small = Ht < 330;
        /* ---------- 前三步：左边 8 种输出，右边 256 格 ---------- */
        const panelA = A.past('third') ? 1 - A.e('line', 0, 0.16) : 1;
        if (panelA > 0.01) p.group(panelA, () => {
          const F = family(A), fam = new Set(F.fam), prev = new Set(F.prev), base = new Set(F.base);
          const LW = Wd * 0.42, pad = 14;
          // 左：8 种输出
          const cw = Math.min((LW - 2 * pad) / 8, 34), bh = Math.min(cw * 0.82, (Ht * 0.42) / 3), ox = pad + (LW - 2 * pad - 8 * cw) / 2, oy = small ? 30 : 46;
          const atoms = F.fam.length ? PR2.atoms(F.fam, 8) : [255];
          p.labelPx('Ω：8 种输出（前三位）', pad, small ? 14 : 22, { size: small ? 11 : 12.5, color: c.ink2 });
          p.px(g => {
            for (let i = 0; i < 8; i++) {
              const ai = atoms.findIndex(a => a & (1 << i));
              const x = ox + i * cw;
              g.fillStyle = atoms.length > 1 ? hue(ai, 0.3) : Theme.a('blue', 0.14);
              p._rr(x + 2, oy - 4, cw - 4, 3 * bh + 8, 5); g.fill();
              bitsOf(i).forEach((b, j) => {
                g.fillStyle = b ? Theme.a('gold', 0.85) : Theme.a('ink2', 0.12);
                g.fillRect(x + 5, oy + j * bh + 1, cw - 10, bh - 2);
              });
            }
          });
          for (let i = 0; i < 8; i++) bitsOf(i).forEach((b, j) => p.labelPx(String(b), ox + i * cw + cw / 2, oy + j * bh + bh / 2, { align: 'center', size: Math.round(Math.min(13, bh * 0.55)), mono: true, color: b ? '#14161b' : c.ink2 }));
          let y = oy + 3 * bh + (small ? 22 : 34);
          const lines = [];
          if (A.reached('grow')) { lines.push(['A：第 1 位是 1', c.accent, A.e('grow', 0.02, 0.06)]); lines.push(['B：第 2 位是 1', c.accent, A.e('grow', 0.06, 0.1)]); }
          if (A.reached('third')) lines.push(['C：第 3 位是 1', c.accent, A.e('third', 0, 0.1)]);
          lines.forEach(([t, col, a]) => { p.labelPx(t, pad, y, { size: small ? 11 : 12.5, color: col, alpha: a }); y += small ? 15 : 20; });
          y += small ? 4 : 8;
          if (fam.size) {
            p.labelPx('能回答的问题', pad, y, { size: 11, color: c.muted });
            p.labelPx(String(fam.size), pad + (small ? 76 : 88), y, { size: small ? 14 : 17, mono: true, color: c.green });
            y += small ? 18 : 24;
            p.labelPx('原子（分不开的一组）', pad, y, { size: 11, color: c.muted });
            p.labelPx(String(atoms.length), pad + (small ? 118 : 132), y, { size: small ? 14 : 17, mono: true, color: c.gold });
          }
          // 右：256 格
          const RX = LW + 8, RW = Wd - RX - 12, cs = Math.min(RW / 16, (Ht - 24) / 16), gx = RX + (RW - 16 * cs) / 2, gy = (Ht - 16 * cs) / 2;
          p.px(g => {
            for (let m = 0; m < 256; m++) {
              const x = gx + (m & 15) * cs, yy = gy + (m >> 4) * cs, on = fam.has(m), nw = on && !prev.has(m) && F.r > 0;
              g.fillStyle = nw ? Theme.a('gold', 0.9) : on ? Theme.a('green', 0.7) : Theme.a('ink2', 0.08);
              g.fillRect(x + 0.7, yy + 0.7, cs - 1.4, cs - 1.4);
              if (base.has(m)) { g.strokeStyle = c.accent; g.lineWidth = 2; g.strokeRect(x - 0.5, yy - 0.5, cs + 1, cs + 1); }
            }
          });
          if (gy > 18) p.labelPx('Ω 的 256 个子集', gx, gy - 8, { size: 11, color: c.muted });
        });

        /* ---------- 第四步：柱集越来越短 ---------- */
        const lineA = A.reached('line') ? A.e('line', 0.08, 0.22) * (A.reached('union') ? 1 - A.e('union', 0, 0.14) : 1) : 0;
        if (lineA > 0.01) p.group(lineA, () => {
          const L = 70, R = Wd - 20, top = small ? 24 : 34, J = A.reached('union') ? 10 : Math.round(U.lerp(3, 10, A.e('line', 0.28, 0.85)));
          const rh = Math.min(26, (Ht - top - 30) / 10);
          const XP = v => L + v * (R - L);
          p.labelPx('[0, 1] 上的柱集', L, top - 14, { size: 11.5, color: c.ink2 });
          for (let j = 1; j <= J; j++) {
            const yy = top + (j - 1) * rh, N = 1 << j, a = j > 3 ? U.clamp((A.e('line', 0.28, 0.85) * 7 - (j - 4)) * 1.2, 0, 1) : 1;
            if (rh >= 12 || j === 1 || j === J) p.labelPx('前 ' + j + ' 位', L - 8, yy + rh * 0.4, { align: 'right', size: 10.5, color: c.muted, alpha: a });
            p.px(g => {
              g.globalAlpha = a * p.ga;
              for (let s = 0; s < N; s++) {
                const x0 = XP(s / N), x1 = XP((s + 1) / N);
                g.fillStyle = s % 2 ? Theme.a('green', 0.18) : Theme.a('green', 0.32);
                g.fillRect(x0, yy, Math.max(0.6, x1 - x0 - (N <= 64 ? 1 : 0)), rh * 0.8);
              }
              const k = Math.floor(X * N), x0 = XP(k / N), x1 = XP((k + 1) / N);
              g.fillStyle = Theme.a('green', 0.95); g.fillRect(x0, yy, Math.max(2, x1 - x0), rh * 0.8);
            });
            if (j === 3 && A.p('line') < 0.4) for (let s = 0; s < 8; s++) p.labelPx(bitsOf(s).join(''), XP((s + 0.5) / 8), yy + rh * 0.4, { align: 'center', size: 10, mono: true, color: c.ink, alpha: 1 - A.e('line', 0.28, 0.4) });
          }
          const yb = top + J * rh + 6;
          p.px(g => { g.strokeStyle = Theme.a('gold', 0.7); g.setLineDash([3, 3]); g.lineWidth = 1; g.beginPath(); g.moveTo(XP(X), top - 4); g.lineTo(XP(X), yb); g.stroke(); g.setLineDash([]); });
          p.dot(p.ix(XP(X)), p.iy(yb + 5), { r: 4.5, color: c.gold });
          const right = XP(X) + 170 < R; p.labelPx('一条输出 ' + XB.slice(0, Math.min(J, 10)).join('') + '…', right ? XP(X) + 10 : XP(X) - 10, yb + 5, { size: 11, mono: true, color: c.gold, align: right ? 'left' : 'right' });
        });

        /* ---------- 第五步：A₁ ∪ A₂ ∪ ⋯ ---------- */
        const uA = A.reached('union') ? A.e('union', 0.08, 0.22) : 0;
        if (uA > 0.01) p.group(uA, () => {
          const L = 70, R = Wd - 20, top = small ? 20 : 30, XP = v => L + v * (R - L);
          const K = U.clamp(Math.floor(1 + A.e('union', 0.14, 0.8, x => x) * KMAX), 1, KMAX);
          const rh = Math.min(20, (Ht - top - 70) / (KMAX + 1));
          for (let k = 1; k <= K; k++) {
            const yy = top + (k - 1) * rh, T = S.targetRuns('11', k);
            if (rh >= 12 || k === 1 || k === K) p.labelPx('A' + String(k).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]), L - 8, yy + rh * 0.4, { align: 'right', size: 11, color: c.accent });
            p.px(g => {
              g.fillStyle = Theme.a('ink2', 0.06); g.fillRect(L, yy, R - L, rh * 0.75);
              coverRow(g, T.runsA, XP, L, R, yy, rh * 0.75, 'accent', 0.85);
            });
          }
          const yu = top + KMAX * rh + 16, T = S.targetRuns('11', K);
          p.labelPx('并', L - 8, yu + 9, { align: 'right', size: 12, color: c.violet });
          p.px(g => {
            g.fillStyle = Theme.a('ink2', 0.08); g.fillRect(L, yu, R - L, 18);
            coverRow(g, T.runsU, XP, L, R, yu, 18, 'violet', 0.9);
          });
          p.labelPx('A₁ ∪ ⋯ ∪ A' + String(K).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) + ' 的总长 ' + U.fmt(T.len, 3) + (small ? '' : '；还没铺到的，是"前 ' + (K + 1) + ' 位里没有 11"'), small ? 12 : L, yu + 34, { size: small ? 10.5 : 12, color: c.ink2 });
        });
      },
    },
  });
})();
