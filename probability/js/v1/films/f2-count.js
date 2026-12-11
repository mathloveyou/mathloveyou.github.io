/* =========================================================
   长镜头 · 卷一第二章 —— 从树到三角形（插在 comb 之后）
   1 tree        三个字母排成一排：树一层层分叉，3 → 3×2 → 3×2×1 = 6 片叶子
   2 pairs       从 A B C D 里取两个：12 片有序的叶子，AB 与 BA 归并到同一组，12 ÷ 2! = 6
   3 row         n = 4 的一行：选 0、1、2、3、4 个的子集各有几个——1 4 6 4 1，合起来 2⁴
   4 triangle    这一行升进三角形；一行行长出来，每个数是肩上两数之和
   5 parity      镜头拉远到 32 行，数字化成圆点：奇数连成谢尔宾斯基三角形
   画面是时间的纯函数（不用随机数）。
   ========================================================= */
(function () {
  'use strict';
  const lerp = U.lerp;
  const LET = 'ABCD';
  const V0 = { xmin: 0, xmax: 12, ymin: 0, ymax: 8 };
  const V1 = { xmin: -15.5, xmax: 27.5, ymin: -22, ymax: 8.2 };
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = n => String(n).split('').map(ch => SUP[+ch]).join('');
  const Cn = (n, k) => PR.Cn(n, k);

  /* 第一步：3 个字母的排列树 */
  const T1 = (() => {
    const leaves = [];
    [0, 1, 2].forEach(a => [0, 1, 2].filter(b => b !== a).forEach(b => { const c = [0, 1, 2].find(x => x !== a && x !== b); leaves.push([a, b, c]); }));
    const ly = i => 7.0 - i * 1.2;
    const L1 = [0, 1, 2].map(a => ({ s: LET[a], x: 3.4, y: (ly(2 * a) + ly(2 * a + 1)) / 2 }));
    const L2 = leaves.map((w, i) => ({ s: LET[w[1]], x: 6.0, y: ly(i), par: L1[w[0]] }));
    const L3 = leaves.map((w, i) => ({ s: LET[w[2]], x: 8.6, y: ly(i), par: L2[i], word: w.map(j => LET[j]).join('') }));
    return { root: { x: 0.8, y: 4 }, L1, L2, L3 };
  })();

  /* 第二步：从 4 个里取 2 个（有序），再归并 */
  const T2 = (() => {
    const root = { x: 0.8, y: 4 };
    const leaves = [];
    [0, 1, 2, 3].forEach(a => [0, 1, 2, 3].filter(b => b !== a).forEach(b => leaves.push([a, b])));
    const ly = i => 7.5 - i * (7.0 / 11);
    const L1 = [0, 1, 2, 3].map(a => ({ s: LET[a], x: 3.2, y: (ly(3 * a) + ly(3 * a + 2)) / 2 }));
    const groups = [];
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) groups.push([a, b]);
    const gy = g => 7.0 - g * 1.2;
    const L2 = leaves.map((w, i) => {
      const g = groups.findIndex(q => q[0] === Math.min(w[0], w[1]) && q[1] === Math.max(w[0], w[1]));
      return { s: LET[w[1]], word: LET[w[0]] + LET[w[1]], x: 5.6, y: ly(i), par: L1[w[0]], g, gx: 10.2, gy: gy(g) };
    });
    return { root, L1, L2, groups, gy };
  })();

  /* 第三、四步：三角形的位置 */
  const triPos = (r, k) => [6 + (k - r / 2) * 1.25, 7.3 - r * 0.92];
  const rowPos = k => [1.8 + k * 2.1, 1.45];
  const rowStart = r => (r <= 3 ? 0.16 + r * 0.05 : r === 4 ? 0 : 0.4 + (r - 5) * 0.18);

  function node(p, x, y, s, a, col) {
    if (a <= 0) return;
    p.group(a, () => {
      p.dot(x, y, { r: 3.4, color: col, glow: false, ring: 0 });
      p.label(s, x, y, { size: 13, color: col, dy: -12, align: 'center', weight: '600' });
    });
  }
  function edge(p, a, b, e, col) {
    if (e <= 0) return;
    p.seg(a.x, a.y, lerp(a.x, b.x, e), lerp(a.y, b.y, e), { color: col, width: 1.6, alpha: 0.85, glow: false });
  }

  Book.film('count', {
    after: 'comb', id: 'film', title: '长镜头：从树到三角形',
    intro: [
      '这一幕是一段**长镜头**：从排列的树出发，把次序不同的叶子归并成组合，再把组合数一行行排起来，长成杨辉三角。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：树的叶子换了一种归并方式，总数从 12 变成 6，可每一组里恰好都是 $2!$ 片——除法之所以成立，靠的就是"每组一样多"。三角形里每个数都等于肩上两数之和，这条规则一直延续到第 32 行。',
    ],
    film: {
      title: '从树到三角形',
      aspect: 0.66,
      legend: [['blue', '选法 · 组合数'], ['gold', '同一组 · 肩上两数'], ['violet', '奇数']],
      plot: { equal: false },
      steps: [
        { id: 'tree', dur: 14, title: '排列：树一层层分叉', tex: '3\\times2\\times1=3!=6',
          say: [[0, '把 A、B、C 排成一排。第一位有 3 种选法：树分出 3 枝。'], [0.3, '第二位只剩 2 种：每枝再分 2 枝。'], [0.55, '第三位只剩 1 种。叶子一共 3 × 2 × 1 = 6 片，每片是一种排法。']] },
        { id: 'pairs', dur: 16, title: '组合：次序不同的叶子归并', tex: 'A_4^2=12,\\quad \\binom42=\\frac{12}{2!}=6',
          say: [[0, '换一个问题：从 A、B、C、D 里取两个。按次序取，4 × 3 = 12 片叶子。'], [0.45, '可 AB 和 BA 是同一组。把同一组的叶子归并到一起……'], [0.78, '每组恰好 2! = 2 片：12 ÷ 2 = 6 组。']] },
        { id: 'row', dur: 12, title: '一行：1 4 6 4 1', tex: '\\binom40+\\binom41+\\binom42+\\binom43+\\binom44=2^4',
          say: [[0, '从 4 个里取 0 个、1 个、2 个、3 个、4 个，各有几种？每个子集画成一排四个点，取中的点亮起来。'], [0.4, '刚才的 6 组，就是中间那一列。'], [0.72, '合起来 1 + 4 + 6 + 4 + 1 = 16 = 2⁴：每个字母取或不取。']] },
        { id: 'triangle', dur: 16, title: '长成三角形', tex: '\\binom nk=\\binom{n-1}{k-1}+\\binom{n-1}{k}',
          say: [[0, '把这一行放进一个三角形：第 n 行写 n 选 0 到 n 选 n。'], [0.36, '再往下长：每个数等于它肩上两个数之和。'], [0.72, '第 7 行：1 7 21 35 35 21 7 1。这就是杨辉三角。']] },
        { id: 'parity', dur: 12, title: '拉远：奇数的图案', tex: '\\sum_{k}\\binom nk=2^n',
          say: [[0, '镜头拉远，一直长到第 31 行。数字太大写不下，就化成圆点。'], [0.45, '把奇数涂亮：它们拼出一个处处自相似的三角形——谢尔宾斯基三角形。'], [0.8, '每一行的和，始终是 2ⁿ。']] },
      ],
      camera(p, A) {
        const k = A.reached('parity') ? A.e('parity', 0.05, 0.45) : 0;
        const v = Film.lerpView(V0, V1, k);
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        const c = Theme.c;

        /* ---- 1 排列树 ---- */
        const a1 = A.vis('tree', 'tree', 0.4, 0.8);
        if (a1 > 0) p.group(a1, () => {
          const e1 = A.e('tree', 0.04, 0.28), e2 = A.e('tree', 0.3, 0.52), e3 = A.e('tree', 0.55, 0.74);
          p.dot(T1.root.x, T1.root.y, { r: 4, color: c.ink2, glow: false, ring: 0 });
          T1.L1.forEach(n => edge(p, T1.root, n, e1, c.blue));
          T1.L2.forEach(n => edge(p, n.par, n, e2, c.blue));
          T1.L3.forEach(n => edge(p, n.par, n, e3, c.blue));
          T1.L1.forEach(n => node(p, n.x, n.y, n.s, e1 >= 1 ? 1 : 0, c.blue));
          T1.L2.forEach(n => node(p, n.x, n.y, n.s, e2 >= 1 ? 1 : 0, c.blue));
          T1.L3.forEach(n => {
            node(p, n.x, n.y, n.s, e3 >= 1 ? 1 : 0, c.blue);
            if (e3 >= 1) p.label(n.word, n.x + 0.5, n.y, { size: 14, mono: true, color: c.ink, alpha: A.e('tree', 0.76, 0.84) });
          });
          const t = e3 >= 1 ? '3 × 2 × 1 = 6' : e2 >= 1 ? '3 × 2 = 6' : e1 >= 1 ? '3' : '';
          if (t) Film.hud(p, [['叶子', t, 'blue']], { x: 18, y: 14 });
        });

        /* ---- 2 取两个，再归并 ---- */
        const a2 = A.vis('pairs', 'pairs', 0.8, 0.8);
        if (a2 > 0) p.group(a2, () => {
          const e1 = A.e('pairs', 0.05, 0.2), e2 = A.e('pairs', 0.2, 0.38), m = A.e('pairs', 0.48, 0.74);
          const fadeTree = 1 - 0.75 * A.e('pairs', 0.44, 0.6);
          p.group(fadeTree, () => {
            p.dot(T2.root.x, T2.root.y, { r: 4, color: c.ink2, glow: false, ring: 0 });
            T2.L1.forEach(n => edge(p, T2.root, n, e1, c.blue));
            T2.L2.forEach(n => edge(p, n.par, n, e2, c.blue));
            T2.L1.forEach(n => node(p, n.x, n.y, n.s, e1 >= 1 ? 1 : 0, c.blue));
          });
          // 归并：叶子上的词飞向所在的组
          if (m > 0) T2.groups.forEach((q, g) => {
            const y = T2.gy(g);
            p.rect(9.5, y - 0.45, 2.2, 0.9, { fill: Theme.a('gold', 0.12 * m), color: Theme.a('gold', 0.6 * m), width: 1.2, glow: false });
          });
          T2.L2.forEach(n => {
            if (e2 < 1) return;
            const x0 = n.x + 0.75, y0 = n.y;
            const x = lerp(x0, n.gx + (n.word[0] < n.word[1] ? -0.45 : 0.45), m), y = lerp(y0, n.gy, m);
            if (m > 0 && m < 1) p.seg(x0, y0, x, y, { color: Theme.a('gold', 0.35), width: 1, glow: false });
            p.dot(n.x, n.y, { r: 3, color: c.blue, glow: false, ring: 0, alpha: fadeTree });
            p.label(n.word, x, y, { size: 13, mono: true, align: 'center', color: m > 0.98 ? c.gold : c.ink, alpha: A.e('pairs', 0.38, 0.44) });
          });
          if (m >= 1) T2.groups.forEach((q, g) => p.label('×2', 11.42, T2.gy(g), { size: 11, mono: true, color: c.muted, align: 'center', alpha: A.e('pairs', 0.76, 0.84) }));
          const t = m >= 1 ? '12 ÷ 2! = 6 组' : e2 >= 1 ? '4 × 3 = 12 片' : e1 >= 1 ? '4' : '';
          if (t) Film.hud(p, [['叶子', t, m >= 1 ? 'gold' : 'blue']], { x: 18, y: 14 });
        });

        /* ---- 3 一行 1 4 6 4 1 ---- */
        const a3 = A.vis('row', 'triangle', 0.8, 0);
        const toTri = A.reached('triangle') ? A.e('triangle', 0, 0.16) : 0;
        if (a3 > 0 && toTri < 1) p.group(a3 * (1 - toTri), () => {
          for (let k = 0; k <= 4; k++) {
            const ak = A.e('row', 0.08 + k * 0.08, 0.16 + k * 0.08);
            if (ak <= 0) continue;
            const [x, y] = rowPos(k), subs = [];
            (function rec(s, cur) { if (cur.length === k) { subs.push(cur.slice()); return; } for (let i = s; i < 4; i++) { cur.push(i); rec(i + 1, cur); cur.pop(); } })(0, []);
            const mid = k === 2 && A.p('row', 0.4) > 0;
            p.group(ak, () => {
              subs.forEach((s, j) => {
                const yy = y + 1.05 + j * 0.95;
                if (mid) p.rect(x - 0.85, yy - 0.36, 1.7, 0.72, { fill: Theme.a('gold', 0.14), stroke: false });
                for (let i = 0; i < 4; i++) {
                  const on = s.includes(i);
                  p.dot(x - 0.6 + i * 0.4, yy, { r: 4.2, color: on ? c.blue : Theme.a('ink2', 0.25), glow: false, ring: 0 });
                }
              });
              p.label('选 ' + k + ' 个', x, y - 0.55, { size: 11, color: c.muted, align: 'center' });
            });
          }
        });

        /* ---- 4 三角形 ---- */
        const showTri = A.reached('row') ? 1 : 0;
        if (showTri) {
          const num = A.reached('parity') ? 1 - A.e('parity', 0.06, 0.24) : 1;
          const big = A.reached('parity') ? A.e('parity', 0.2, 0.7) : 0;
          const NMAX = A.reached('parity') ? Math.min(31, 7 + Math.floor(24 * big)) : 7;
          const uT = A.reached('triangle') ? A.p('triangle') : -1;
          // 数字（第 0–7 行）
          if (num > 0) p.group(num, () => {
            for (let r = 0; r <= 7; r++) {
              for (let k = 0; k <= r; k++) {
                let x, y, a;
                if (r === 4) {
                  const ak = A.e('row', 0.08 + k * 0.08, 0.16 + k * 0.08);
                  const [x0, y0] = rowPos(k), [x1, y1] = triPos(4, k);
                  x = lerp(x0, x1, toTri); y = lerp(y0, y1, toTri); a = ak;
                } else {
                  if (uT < 0) continue;
                  a = U.clamp((uT - rowStart(r) - k * 0.012) / 0.04, 0, 1);
                  [x, y] = triPos(r, k);
                }
                if (a <= 0) continue;
                const cur = r >= 5 && uT >= rowStart(r) && uT < rowStart(r) + 0.17;
                p.label(PR.big(Cn(r, k)), x, y, { size: 16, mono: true, align: 'center', color: cur ? c.ink : (r === 4 && k === 2 && toTri < 1 ? c.gold : c.blue), weight: cur ? '700' : '500', alpha: a });
                if (cur && k > 0 && k < r) {
                  const [xl, yl] = triPos(r - 1, k - 1), [xr, yr] = triPos(r - 1, k);
                  p.group(a, () => {
                    p.arrow(xl + 0.12, yl - 0.2, x - 0.18, y + 0.24, { color: c.gold, width: 1.4, head: 6, glow: false });
                    p.arrow(xr - 0.12, yr - 0.2, x + 0.18, y + 0.24, { color: c.gold, width: 1.4, head: 6, glow: false });
                  });
                }
              }
            }
          });
          // 圆点（奇偶）
          if (A.reached('parity')) {
            const da = A.e('parity', 0.1, 0.26), odd = A.e('parity', 0.42, 0.56);
            const rad = Math.max(1.2, Math.min(9, p.sx(0.42)));
            p.px(g => {
              for (let r = 0; r <= NMAX; r++) {
                const ar = r <= 7 ? da : U.clamp((big * 24 - (r - 7)) * 1.5, 0, 1);
                if (ar <= 0) continue;
                for (let k = 0; k <= r; k++) {
                  const [x, y] = triPos(r, k), isOdd = PR.C(r, k) % 2n === 1n;
                  g.globalAlpha = ar * p.ga;
                  g.fillStyle = isOdd ? Theme.a('violet', lerp(0.55, 0.95, odd)) : Theme.a('blue', lerp(0.55, 0.12, odd));
                  g.beginPath(); g.arc(p.X(x), p.Y(y), rad, 0, Math.PI * 2); g.fill();
                }
              }
            });
            Film.hud(p, [['第 ' + NMAX + ' 行之和', '2' + sup(NMAX) + ' = ' + PR.big(2n ** BigInt(NMAX)), 'blue']], { right: true, alpha: A.e('parity', 0.7, 0.8) });
          }
          if (A.on('triangle')) p.tex('rule', '\\binom nk=\\binom{n-1}{k-1}+\\binom{n-1}{k}', 16, 14, { ax: 0, ay: 0, size: 15, bg: true, alpha: A.e('triangle', 0.34, 0.42) });
          if (A.on('row')) {
            const s = A.e('row', 0.72, 0.82);
            if (s > 0) p.tex('sum4', '1+4+6+4+1=16=2^4', 16, 14, { ax: 0, ay: 0, size: 15, bg: true, alpha: s });
          }
        }
      },
    },
  });
})();
