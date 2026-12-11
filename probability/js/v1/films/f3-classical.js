/* =========================================================
   长镜头 · 卷一第三章 —— 补完的赌局（插在 points 之后）
   比分 2:1（先赢 3 局）→ 实际可能的续局长成一棵树：1/2 + 1/4 = 3/4
   → 费马的补完：甲提前赢的那一支也补满两局，4 种补法等可能，甲占 3 种
   → 换成 2:2、2:0、1:0：补法一行一行排开，按胜者着色，份额跟着变
   → 回到 2:1，把赌局真的接着赌 1000 次：金色的频率路径走向 3/4
   画面是时间的纯函数；模拟用固定种子。
   ========================================================= */
(function () {
  'use strict';
  const lerp = U.lerp;
  const C = () => Theme.c;
  const NSIM = 1000;

  /* 1000 次续赛（2:1，先赢 3 局 → 甲差 1、乙差 2），固定种子 */
  const FREQ = (() => {
    const r = PR.rng(1654), ys = [];
    let h = 0;
    for (let i = 0; i < NSIM; i++) {
      let a = 0, b = 0;
      while (a < 1 && b < 2) { if (r() < 0.5) a++; else b++; }
      h += a >= 1 ? 1 : 0;
      ys.push(h / (i + 1));
    }
    return ys;
  })();
  const winCount = (r, s) => { const n = r + s - 1; let w = 0; for (let k = r; k <= n; k++) w += PR.Cn(n, k); return w; };

  /* 第四步的三个比分（先赢 3 局） */
  const OTHER = [[2, 2], [2, 0], [1, 0]];
  function score(A) {
    if (A.on('other')) { const k = Math.min(2, Math.floor(A.p('other') * 3)); return OTHER[k]; }
    return [2, 1];
  }

  /** 记分牌：先赢 3 局 */
  function board(p, a, b, alpha) {
    const c = C(), y = 5.75;
    p.group(alpha, () => {
      [['甲', a, c.accent, 0.5], ['乙', b, c.blue, 3.2]].forEach(([nm, w, col, x]) => {
        p.label(nm, x, y, { size: 15, color: col, weight: '700' });
        for (let k = 0; k < 3; k++) {
          const cx = x + 0.75 + k * 0.42;
          if (k < w) p.dot(cx, y, { r: 7, color: col, glow: false, ring: 0 });
          else p.px(g => { g.strokeStyle = Theme.a(col, 0.7); g.lineWidth = 1.5; g.beginPath(); g.arc(p.X(cx), p.Y(y), 6.5, 0, Math.PI * 2); g.stroke(); });
        }
      });
      p.label('先赢 3 局者胜', 9.6, y, { size: 12.5, color: c.muted, align: 'right' });
    });
  }

  /** 部分生长的线段 */
  function grow(p, x0, y0, x1, y1, t, o) {
    if (t <= 0) return;
    p.seg(x0, y0, lerp(x0, x1, t), lerp(y0, y1, t), o);
  }

  /** 补完的全部结局（同第三章 drawStrips 的画法） */
  function strips(p, r, s, box, alpha) {
    const c = C(), n = r + s - 1, N = Math.pow(2, n);
    const cols = N <= 8 ? 1 : 2, rows = N / cols;
    const X0 = p.X(box[0]), X1 = p.X(box[2]), Y0 = p.Y(box[3]), Y1 = p.Y(box[1]);
    const colW = (X1 - X0) / cols, rowH = (Y1 - Y0) / rows;
    const cs = Math.max(3, Math.min(rowH * 0.78, (colW - 12) / (n + 0.4), 30));
    p.px(g => {
      for (let m = 0; m < N; m++) {
        const col = Math.floor(m / rows), row = m % rows;
        const sx = X0 + col * colW + (colW - n * cs) / 2, sy = Y0 + row * rowH + (rowH - cs) / 2;
        let wa = 0, wb = 0, d = -1, win = 0;
        g.globalAlpha = alpha * p.ga;
        for (let j = 0; j < n; j++) {
          const aw = ((m >> (n - 1 - j)) & 1) === 0;
          if (d < 0) { if (aw) wa++; else wb++; if (wa >= r) { d = j; win = 1; } else if (wb >= s) { d = j; win = 0; } }
          const real = d < 0 || j <= d;
          g.fillStyle = Theme.a(aw ? 'accent' : 'blue', real ? 0.85 : 0.2);
          g.fillRect(sx + j * cs + 1, sy + 1, cs - 2, cs - 2);
        }
        g.strokeStyle = win ? c.accent : c.blue; g.lineWidth = 1.6;
        g.strokeRect(sx - 1.5, sy - 0.5, n * cs + 3, cs + 1);
      }
    });
  }

  /** 竖直的份额条：甲（朱）在下，乙（蓝）在上 */
  function shareBar(p, x, y0, y1, P, alpha, key, tex) {
    const c = C(), h = y1 - y0;
    p.group(alpha, () => {
      p.rect(x - 0.35, y0, 0.7, h * P, { fill: Theme.a('accent', 0.6), color: c.accent, width: 1.4, glow: false });
      p.rect(x - 0.35, y0 + h * P, 0.7, h * (1 - P), { fill: Theme.a('blue', 0.28), color: c.blue, width: 1.2, glow: false });
      p.tex(key, tex, x, y0 + h * P / 2, { size: 17, color: 'ink', bg: true, alpha });
    });
  }

  Book.film('classical', {
    after: 'points', id: 'film', title: '长镜头：补完的赌局',
    intro: [
      '这一幕是一段**长镜头**：从比分 2:1 出发，看帕斯卡的"树"与费马的"补完"怎样给出同一个答案，再换几个比分，最后把赌局真的赌下去一千次。',
      '它会自己播放；点击画面暂停，拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：补完的局是虚构的，可无论怎样补，每一种结局所占的分量都没有变——这正是"假装打满"可以放心使用的原因。',
    ],
    film: {
      title: '补完的赌局',
      aspect: 0.64,
      legend: [['accent', '甲'], ['blue', '乙'], ['gold', '频率']],
      plot: { equal: false },
      steps: [
        { id: 'score', dur: 11, title: '比分 2:1，赌局中断', tex: '\\text{甲差 }1\\text{ 局，乙差 }2\\text{ 局}',
          say: [[0, '两人约定先赢 3 局者拿走全部赌注。甲 2 胜，乙 1 胜，赌局被打断了。'], [0.45, '甲只差 1 局，乙还差 2 局。'], [0.75, '赌注怎么分才公平？看接下来**可能**发生什么。']] },
        { id: 'grow', dur: 16, title: '帕斯卡：沿着树走', tex: 'P(\\cA{\\text{甲胜}})=\\tfrac12+\\tfrac12\\cdot\\tfrac12=\\tfrac34',
          say: [[0, '下一局：甲赢，赌局立刻结束；乙赢，比分 2:2。各一半机会。'], [0.35, '2:2 时再赌一局，谁赢谁拿走赌注。'], [0.68, '甲胜的两条路：$\\tfrac12$，加上 $\\tfrac12\\times\\tfrac12$。合起来 $\\tfrac34$。']] },
        { id: 'complete', dur: 14, title: '费马：补满两局', tex: '\\frac{\\#\\{\\text{甲胜的补法}\\}}{2^{2}}=\\frac{3}{4}',
          say: [[0, '费马换了个办法：不管谁先赢，都**假装**再赌满两局。'], [0.3, '甲提前赢的那一支，补上的第二局怎么赌都不影响结果——这两支都还是甲胜。'], [0.6, '现在 4 种补法同样可能：甲占 3 种。和树上算的一样。']] },
        { id: 'other', dur: 18, title: '换一个比分', tex: '2{:}2\\to\\tfrac12,\\quad 2{:}0\\to\\tfrac78,\\quad 1{:}0\\to\\tfrac{11}{16}',
          say: [[0, '2:2：各差一局，补一局就够，一人一半。'], [0.34, '2:0：乙还差 3 局，补满 3 局，8 种里只有"乙连赢三局"是乙胜：甲 $\\tfrac78$。'], [0.67, '1:0：甲差 2、乙差 3，补满 4 局，16 种里甲赢 11 种。淡色的格子是虚构的局。']] },
        { id: 'sim', dur: 14, title: '真的赌一千次', tex: '\\cS{f_n}\\to\\cP{\\tfrac34}',
          say: [[0, '回到 2:1，把中断的赌局真的接着赌下去，一次又一次。'], [0.4, '起初频率跳来跳去……'], [0.75, '赌到一千次，它稳稳地停在 $\\tfrac34$ 附近。']] },
      ],
      camera(p) { p.camera(0, 10, 0, 6.25); },
      draw(p, A) {
        const c = C();
        const [a, b] = score(A);
        board(p, a, b, 1);

        /* ---------- 第一步的提示 ---------- */
        p.group(A.vis('score', 'score'), () => {
          const k1 = A.e('score', 0.4, 0.55), k2 = A.e('score', 0.72, 0.86);
          p.group(k1, () => {
            p.tex('need-a', '\\cA{\\text{甲还差 1 局}}', 2.6, 3.9, { size: 20 });
            p.tex('need-b', '\\cP{\\text{乙还差 2 局}}', 7.0, 3.9, { size: 20 });
          });
          p.group(k2, () => p.tex('ask', '\\text{赌注：甲 ? \\quad 乙 ?}', 5, 2.2, { size: 22, color: 'gold' }));
        });

        /* ---------- 第二、三步：树 ---------- */
        const tA = A.vis('grow', 'complete');
        if (tA > 0) p.group(tA, () => {
          const R = [1.0, 2.8], GA = [3.4, 4.2], GB = [3.4, 1.4];
          const L = { aa: [5.8, 4.9], ab: [5.8, 3.5], ba: [5.8, 2.1], bb: [5.8, 0.7] };
          const g1 = A.reached('complete') ? 1 : A.e('grow', 0.04, 0.24);
          const g2 = A.reached('complete') ? 1 : A.e('grow', 0.36, 0.56);
          const g3 = A.e('complete', 0.12, 0.34);
          const lw = { width: 2.2 };
          grow(p, R[0], R[1], GA[0], GA[1], g1, Object.assign({ color: c.accent }, lw));
          grow(p, R[0], R[1], GB[0], GB[1], g1, Object.assign({ color: c.blue }, lw));
          grow(p, GB[0], GB[1], L.ba[0], L.ba[1], g2, Object.assign({ color: c.accent }, lw));
          grow(p, GB[0], GB[1], L.bb[0], L.bb[1], g2, Object.assign({ color: c.blue }, lw));
          grow(p, GA[0], GA[1], L.aa[0], L.aa[1], g3, { color: c.accent, width: 1.8, dash: [6, 5] });
          grow(p, GA[0], GA[1], L.ab[0], L.ab[1], g3, { color: c.blue, width: 1.8, dash: [6, 5] });
          p.dot(R[0], R[1], { r: 5, color: c.ink2, glow: false, ring: 0 });
          p.label('2:1', R[0], R[1], { align: 'center', size: 12, mono: true, color: c.ink2, dy: -15 });
          const lab = (key, tex, x, y, al) => { if (al > 0) p.tex(key, tex, x, y, { size: 14, alpha: al, bg: true }); };
          lab('p1a', '\\tfrac12', (R[0] + GA[0]) / 2, (R[1] + GA[1]) / 2 + 0.28, g1 >= 1 ? 1 : 0);
          lab('p1b', '\\tfrac12', (R[0] + GB[0]) / 2, (R[1] + GB[1]) / 2 - 0.28, g1 >= 1 ? 1 : 0);
          lab('p2a', '\\tfrac12', (GB[0] + L.ba[0]) / 2, (GB[1] + L.ba[1]) / 2 + 0.26, g2 >= 1 ? 1 : 0);
          lab('p2b', '\\tfrac12', (GB[0] + L.bb[0]) / 2, (GB[1] + L.bb[1]) / 2 - 0.26, g2 >= 1 ? 1 : 0);
          // 节点
          if (g1 >= 1) {
            const fill = A.reached('complete') ? 0.6 : 1;
            p.dot(GA[0], GA[1], { r: 6, color: c.accent, glow: false, ring: 0, alpha: fill });
            p.dot(GB[0], GB[1], { r: 5, color: c.ink2, glow: false, ring: 0 });
            p.label('2:2', GB[0], GB[1], { align: 'center', size: 12, mono: true, color: c.ink2, dy: 16 });
            if (!A.reached('complete') || g3 < 1) p.tex('lfa', '\\cA{\\text{甲胜}}\\ \\tfrac12', GA[0] + 0.25, GA[1], { size: 14, ax: 0, alpha: 1 - g3 });
          }
          if (g2 >= 1) {
            p.dot(L.ba[0], L.ba[1], { r: 6, color: c.accent, glow: false, ring: 0 });
            p.dot(L.bb[0], L.bb[1], { r: 6, color: c.blue, glow: false, ring: 0 });
            p.tex('lba', '\\cA{\\text{甲胜}}\\ \\tfrac14', L.ba[0] + 0.25, L.ba[1], { size: 14, ax: 0 });
            p.tex('lbb', '\\cP{\\text{乙胜}}\\ \\tfrac14', L.bb[0] + 0.25, L.bb[1], { size: 14, ax: 0 });
          }
          if (g3 >= 1) {
            p.dot(L.aa[0], L.aa[1], { r: 6, color: c.accent, glow: false, ring: 0 });
            p.dot(L.ab[0], L.ab[1], { r: 6, color: c.accent, glow: false, ring: 0, alpha: 0.75 });
            p.tex('laa', '\\cA{\\text{甲胜}}\\ \\tfrac14', L.aa[0] + 0.25, L.aa[1], { size: 14, ax: 0 });
            p.tex('lab', '\\cA{\\text{甲胜}}\\ \\tfrac14\\ \\text{（补的）}', L.ab[0] + 0.25, L.ab[1], { size: 14, ax: 0 });
          }
          // 第二步末：帕斯卡的和
          const kS = A.reached('complete') ? 1 - A.e('complete', 0, 0.1) : A.e('grow', 0.7, 0.86);
          if (kS > 0) p.tex('sum', 'P(\\cA{\\text{甲}})=\\tfrac12+\\tfrac14=\\tfrac34', 8.6, 3.0, { size: 17, alpha: kS, bg: true });
          // 第三步末：等可能的四格
          const kE = A.e('complete', 0.58, 0.74);
          if (kE > 0) p.group(kE, () => {
            ['aa', 'ab', 'ba', 'bb'].forEach((k, i) => {
              const win = k !== 'bb', y = 4.6 - i * 0.95;
              p.rect(8.25, y - 0.32, 1.3, 0.64, { fill: Theme.a(win ? 'accent' : 'blue', 0.45), color: win ? c.accent : c.blue, width: 1.4, glow: false });
              p.label((k[0] === 'a' ? '甲' : '乙') + (k[1] === 'a' ? '甲' : '乙'), 8.9, y, { align: 'center', size: 13, color: c.ink, weight: '600' });
            });
            p.tex('eq4', '\\tfrac34', 9.2, 0.55, { size: 20, color: 'accent', bg: true });
          });
        });

        /* ---------- 第四步：别的比分 ---------- */
        const oA = A.vis('other', 'other');
        if (oA > 0) {
          const r = 3 - a, s = 3 - b, n = r + s - 1, W2 = winCount(r, s), N2 = Math.pow(2, n);
          strips(p, r, s, [0.4, 0.4, 6.8, 5.0], oA);
          p.group(oA, () => {
            p.tex('oinfo', '\\text{甲差 }' + r + '\\text{，乙差 }' + s + '\\ \\Rightarrow\\ \\text{补满 }' + n + '\\text{ 局，}2^{' + n + '}=' + N2 + '\\text{ 种}', 3.6, 0.18, { size: 14, color: 'ink2' });
          });
          shareBar(p, 8.4, 0.6, 4.9, W2 / N2, oA, 'oshare', '\\cA{' + PR.texFrac(W2, N2) + '}');
        }

        /* ---------- 第五步：模拟 ---------- */
        const sA = A.vis('sim', 'sim');
        if (sA > 0) p.group(sA, () => {
          const x0 = 0.9, x1 = 9.4, y0 = 0.55, y1 = 4.95;
          const X = i => lerp(x0, x1, i / NSIM), Y = v => lerp(y0, y1, v);
          Film.axisH(p, y0, x0, x1 + 0.3, { alpha: sA, key: 'sx' });
          Film.axisV(p, x0, y0, y1 + 0.3, { alpha: sA, key: 'sy' });
          [0, 0.5, 1].forEach(v => p.label(U.fmt(v, 1), x0, Y(v), { align: 'right', dx: -6, size: 11, num: true, color: c.muted }));
          [250, 500, 750, 1000].forEach(i => p.label(String(i), X(i), y0, { align: 'center', dy: 12, size: 11, num: true, color: c.muted }));
          p.seg(x0, Y(0.75), x1, Y(0.75), { color: c.blue, width: 1.6, dash: [6, 4] });
          p.tex('t34', '\\cP{\\tfrac34}', x1, Y(0.75), { size: 15, dy: 14, ax: 1, ay: 0 });
          const N = Math.max(1, Math.round(NSIM * A.e('sim', 0.04, 0.86, U.easeIn)));
          const pts = [];
          for (let i = 0; i < N; i++) pts.push([X(i + 1), Y(FREQ[i])]);
          p.path(pts, { color: c.gold, width: 2 });
          p.dot(X(N), Y(FREQ[N - 1]), { r: 4.5, color: c.gold });
          Film.hud(p, [['续赛次数', PR.big(N)], ['甲赢的频率', U.fmt(FREQ[N - 1], 3, { fixed: true }), 'gold']], { right: true, x: 18, y: 64, alpha: sA });
        });
      },
    },
  });
})();
