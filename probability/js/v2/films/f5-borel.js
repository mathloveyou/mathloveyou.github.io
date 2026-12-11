/* =========================================================
   长镜头 · 卷二第五章 —— 一维、二维、三维
   三个随机游走（固定种子，各走一百万步），各自数回到原点的次数：
   → 一维：数轴上的醉汉，位置随时间来回摆，一次次穿过 0
   → 二维：平面上的路径，回来几次后好像"走丢了"——再等等
   → 三维：空间里的路径（缓慢转动），回来三次，此后再也不回来
   → 赛跑：横轴是步数（对数刻度，到 10⁶），三条回家次数的阶梯：一、二维一直往上爬，三维停住
   → 为什么：叠上期望次数 Σ P(S_2n = 0)，一、二维发散，三维收敛到 0.516（第一引理）
   画面是时间的纯函数；游走在第一次用到时按固定种子算出并缓存。
   ========================================================= */
(function () {
  'use strict';
  const SUP = s => String(s).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const dec = k => (k === 0 ? '1' : k === 1 ? '10' : '10' + SUP(k));
  const NSTEP = 1000000, KEEP = 5000;
  /** 种子挑过：一维 205 回来 1090 次（前 2000 步 49 次）；二维 122 回来 10 次，散在各个数量级；三维 10 只在第 6、8、246 步回来 */
  const SEEDS = { 1: 205, 2: 122, 3: 10 };

  /** 与 PR2.walk 同一规则：每步随机选一个坐标，±1 */
  function walk(dim, seed) {
    const r = PR.rng(seed), pos = new Int32Array(dim), keep = new Int32Array((KEEP + 1) * dim), returns = [];
    for (let t = 1; t <= NSTEP; t++) {
      const k = Math.floor(r() * dim);
      pos[k] += r() < 0.5 ? -1 : 1;
      if (t <= KEEP) for (let i = 0; i < dim; i++) keep[t * dim + i] = pos[i];
      let home = true;
      for (let i = 0; i < dim; i++) if (pos[i] !== 0) { home = false; break; }
      if (home) returns.push(t);
    }
    let mx = 1;
    for (let i = 0; i < keep.length; i++) mx = Math.max(mx, Math.abs(keep[i]));
    const lo = new Array(dim).fill(0), hi = new Array(dim).fill(0);
    for (let t = 0; t <= KEEP; t++) for (let i = 0; i < dim; i++) { const v = keep[t * dim + i]; if (v < lo[i]) lo[i] = v; if (v > hi[i]) hi[i] = v; }
    const mid = lo.map((v, i) => (v + hi[i]) / 2), half = Math.max(1, ...lo.map((v, i) => (hi[i] - v) / 2));
    return { dim, keep, returns, mx, mid, half };
  }
  /** P(S_{2n} = 0)：一、二维用精确式 / 渐近式；三维精确到 n = 300，之后渐近 */
  function uFn() {
    const NM = 300, lf = [0];
    for (let i = 1; i <= 2 * NM + 2; i++) lf[i] = lf[i - 1] + Math.log(i);
    const u3 = [1];
    for (let n = 1; n <= NM; n++) {
      let s = 0;
      for (let j = 0; j <= n; j++) for (let k = 0; k + j <= n; k++) s += Math.exp(2 * (lf[n] - lf[j] - lf[k] - lf[n - j - k]) - 2 * n * Math.log(3));
      u3.push(Math.exp(lf[2 * n] - 2 * lf[n] - 2 * n * Math.log(2)) * s);
    }
    return (d, n) => {
      if (d === 3) return n <= NM ? u3[n] : 2 * Math.pow(3 / (4 * Math.PI * n), 1.5);
      let u1;
      if (n < 60) { u1 = 1; for (let k = 1; k <= n; k++) u1 *= (2 * k - 1) / (2 * k); }
      else u1 = 1 / Math.sqrt(Math.PI * n) * (1 - 1 / (8 * n) + 1 / (128 * n * n));
      return d === 1 ? u1 : u1 * u1;
    };
  }
  /** 期望回家次数 E_d(n) = Σ_{k ≤ n/2} P(S_2k = 0)，在对数间隔的点上 */
  function expected(u, d) {
    const out = [[0, 0]];
    let s = 0, next = 1;
    for (let k = 1; k <= NSTEP / 2; k++) {
      s += u(d, k);
      if (k >= next || k === NSTEP / 2) { out.push([Math.log10(2 * k), s]); next = Math.max(k + 1, Math.floor(k * 1.04)); }
    }
    return out;
  }
  let DATA = null;
  function data() {
    if (DATA) return DATA;
    const u = uFn();
    DATA = { w: { 1: walk(1, SEEDS[1]), 2: walk(2, SEEDS[2]), 3: walk(3, SEEDS[3]) }, E: { 1: expected(u, 1), 2: expected(u, 2), 3: expected(u, 3) } };
    return DATA;
  }
  const countTo = (ret, n) => { let lo = 0, hi = ret.length; while (lo < hi) { const m = (lo + hi) >> 1; if (ret[m] <= n) lo = m + 1; else hi = m; } return lo; };

  /* 画面布局（世界坐标）：x ∈ [0, 1.6]，y ∈ [0, 1] */
  const BX0 = 0.14, BX1 = 1.5, BY0 = 0.12, BY1 = 0.82;
  const lx = L => BX0 + (BX1 - BX0) * L / 6;                 // log10(步数) → x
  const ly = v => BY0 + (BY1 - BY0) * Math.log10(1 + v) / 3.4; // 次数（对数）→ y
  const LABEL = { 1: '一维', 2: '二维', 3: '三维' };

  Book.film('borel', {
    after: 'polya', id: 'film', title: '长镜头：一维、二维、三维',
    intro: [
      '这一幕是一段**长镜头**：三个随机游走同时出发，各走一百万步，数一数各自回到原点几次。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：每一个游走都是同一个规则——每步随机选一个方向走一格。改变的只有维数，而维数决定了 $\\sum P(S_{2n}=0)$ 是有限还是无穷，于是决定了"回家"是有限次还是无穷多次。',
    ],
    film: {
      title: '一维、二维、三维',
      aspect: 0.62,
      legend: [['gold', '游走 · 回家次数'], ['accent', '回到原点'], ['blue', '期望次数']],
      plot: { equal: false },
      steps: [
        { id: 'one', dur: 13, title: '一维：一次次穿过 0', tex: 'P(S_{2n}=0)\\approx\\dfrac{1}{\\sqrt{\\pi n}}',
          say: [[0, '一维：数轴上的醉汉。横轴是时间，纵轴是他的位置。'], [0.25, '每次曲线碰到中间那条线，他就回到了原点。'], [0.55, '两千步里回来了几十次——回来是常事。'], [0.8, '第 $2n$ 步恰好在原点的概率约 $1/\\sqrt{\\pi n}$：衰减得很慢。']] },
        { id: 'two', dur: 13, title: '二维：好像走丢了', tex: 'P(S_{2n}=0)\\approx\\dfrac{1}{\\pi n}',
          say: [[0, '二维：方格网上的醉汉，画出他走过的路。'], [0.3, '一开始回来过几次……'], [0.6, '后来越走越远，好像再也不回来了。'], [0.82, '别急：第 $2n$ 步在原点的概率约 $1/(\\pi n)$，比一维小，可加起来仍是无穷。']] },
        { id: 'three', dur: 13, title: '三维：醉鸟', tex: 'P(S_{2n}=0)\\approx2\\Big(\\dfrac{3}{4\\pi n}\\Big)^{3/2}',
          say: [[0, '三维：一只醉鸟，上下、左右、前后随机飞。'], [0.3, '这一只在第 6、8、246 步回过家。'], [0.6, '之后它飞向远方。'], [0.8, '第 $2n$ 步在原点的概率按 $n^{-3/2}$ 衰减：快到加起来是有限的。']] },
        { id: 'race', dur: 16, title: '一百万步的赛跑', tex: '\\text{回家次数}=\\sum_{n}\\mathbf 1\\{S_{2n}=0\\}',
          say: [[0, '把三个游走一起拉到一百万步。横轴是步数，对数刻度。'], [0.25, '一维的回家次数一路往上爬。'], [0.5, '二维的阶梯很稀，可每隔一个数量级，它总会再回来几次。'], [0.75, '三维的在第 246 步之后就停住了：此后一百万步，一次也没有。']] },
        { id: 'sum', dur: 14, title: '为什么：把概率加起来', tex: '\\sum_{n}P(S_{2n}=0)=\\begin{cases}\\infty,&d=1,2\\\\ \\approx0.516,&d=3\\end{cases}',
          say: [[0, '平均回家次数，就是每一步在原点的概率之和。蓝色虚线把它画出来。'], [0.3, '一维像 $\\sqrt n$ 一样长，二维像 $\\ln n$ 一样慢慢长：都没有上限。'], [0.55, '三维停在 0.516：和有限，由第一引理，以概率 1 只回家有限次。'], [0.8, '回家的概率 $q=\\frac{0.516}{1+0.516}\\approx0.34$——波利亚的数。']] },
      ],
      camera(p) { p.camera(0, 1.6, 0, 1); },
      draw(p, A) {
        const c = Theme.c, D = data();
        if (A.on('one')) drawOne(p, A, c, D);
        else if (A.on('two')) drawTwo(p, A, c, D);
        else if (A.on('three')) drawThree(p, A, c, D);
        else drawRace(p, A, c, D);
      },
    },
  });

  function fade(A, id) { return Math.min(A.e(id, 0, 0.06), 1 - A.e(id, 0.95, 1)); }

  function drawOne(p, A, c, D) {
    const w = D.w[1], N = 2000, n = Math.max(1, Math.round(N * A.p('one', 0.04, 0.85))), al = fade(A, 'one');
    p.group(al, () => {
      let lo = 0, hi = 1; for (let t = 1; t <= N; t++) { lo = Math.min(lo, w.keep[t]); hi = Math.max(hi, w.keep[t]); }
      const s2 = 0.62 / (hi - lo), y0 = 0.5 - s2 * (hi + lo) / 2, X = t => 0.1 + 1.4 * t / N;
      p.seg(0.1, y0, 1.5, y0, { color: c.blue, width: 1.4, dash: [6, 4] });
      p.label('原点', 0.1, y0, { dx: -6, size: 11, color: c.blue, align: 'right' });
      const pts = []; for (let t = 0; t <= n; t++) pts.push([X(t), y0 + s2 * w.keep[t]]);
      p.path(pts, { color: c.gold, width: 1.6 });
      const k = countTo(w.returns, n);
      for (let i = 0; i < k; i++) p.dot(X(w.returns[i]), y0, { r: 3, color: c.accent, ring: 0, glow: false });
      p.label('时间 →', 1.5, 0.1, { size: 11, color: c.muted, align: 'right' });
      Film.hud(p, [['一维 · 步数', PR.big(n), null], ['回到原点', k + ' 次', 'accent']], { right: true, x: 18, y: 14 });
    });
  }

  function drawTwo(p, A, c, D) {
    const w = D.w[2], N = KEEP, n = Math.max(1, Math.round(N * A.p('two', 0.04, 0.85))), al = fade(A, 'two');
    p.group(al, () => {
      const s = 0.4 / w.half, cx = 0.8 - s * w.mid[0], cy = 0.47 - s * w.mid[1], X = i => cx + s * w.keep[2 * i], Y = i => cy + s * w.keep[2 * i + 1];
      p.px(g => {
        g.strokeStyle = Theme.a('gold', 0.6); g.lineWidth = 1.1; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(p.X(cx), p.Y(cy));
        for (let t = 1; t <= n; t++) g.lineTo(p.X(X(t)), p.Y(Y(t)));
        g.stroke();
      });
      p.dot(cx, cy, { r: 6, color: c.blue });
      p.dot(X(n), Y(n), { r: 4.5, color: c.gold });
      const k = countTo(w.returns, n), last = k ? w.returns[k - 1] : -1e9;
      if (n - last < 120) p.circle(cx, cy, 0.04, { color: c.accent, width: 2.4, alpha: 1 - (n - last) / 120 });
      Film.hud(p, [['二维 · 步数', PR.big(n), null], ['回到原点', k + ' 次', 'accent']], { right: true, x: 18, y: 14 });
    });
  }

  function drawThree(p, A, c, D) {
    const w = D.w[3], N = KEEP, n = Math.max(1, Math.round(N * A.p('three', 0.04, 0.85))), al = fade(A, 'three');
    const yaw = 0.5 + 0.9 * A.p('three'), cs = Math.cos(yaw), sn = Math.sin(yaw);
    const s = 0.3 / w.half, [mx0, my0, mz0] = w.mid;
    const pr0 = (x, y, z) => [s * (x * cs - y * sn), s * (0.92 * z + 0.36 * (x * sn + y * cs))];
    const o = pr0(mx0, my0, mz0), cx = 0.8 - o[0], cy = 0.47 - o[1];
    const pr = (x, y, z) => { const q = pr0(x, y, z); return [cx + q[0], cy + q[1]]; };
    p.group(al, () => {
      const L = w.half * 0.8;
      [[L, 0, 0], [0, L, 0], [0, 0, L]].forEach(([x, y, z]) => { const a = pr(-x, -y, -z), b = pr(x, y, z); p.seg(a[0], a[1], b[0], b[1], { color: Theme.a('ink2', 0.22), width: 1, glow: false }); });
      p.px(g => {
        g.strokeStyle = Theme.a('gold', 0.6); g.lineWidth = 1.1; g.lineJoin = 'round';
        g.beginPath();
        for (let t = 0; t <= n; t++) { const q = pr(w.keep[3 * t], w.keep[3 * t + 1], w.keep[3 * t + 2]); if (t) g.lineTo(p.X(q[0]), p.Y(q[1])); else g.moveTo(p.X(q[0]), p.Y(q[1])); }
        g.stroke();
      });
      p.dot(cx, cy, { r: 6, color: c.blue });
      const e = pr(w.keep[3 * n], w.keep[3 * n + 1], w.keep[3 * n + 2]);
      p.dot(e[0], e[1], { r: 4.5, color: c.gold });
      const k = countTo(w.returns, n), last = k ? w.returns[k - 1] : -1e9;
      if (n - last < 120) p.circle(cx, cy, 0.04, { color: c.accent, width: 2.4, alpha: 1 - (n - last) / 120 });
      Film.hud(p, [['三维 · 步数', PR.big(n), null], ['回到原点', k + ' 次', 'accent']], { right: true, x: 18, y: 14 });
    });
  }

  function drawRace(p, A, c, D) {
    const inRace = A.on('race');
    const al = inRace ? A.e('race', 0, 0.06) : 1;
    const Lc = inRace ? 6 * A.p('race', 0.05, 0.9) : 6;
    const nCur = Math.pow(10, Lc);
    p.group(al, () => {
      for (let k = 0; k <= 6; k++) {
        p.seg(lx(k), BY0, lx(k), BY1, { color: Theme.a('ink2', 0.1), width: 1, glow: false });
        p.label(dec(k), lx(k), BY0, { dy: 12, size: 10.5, num: true, color: c.muted, align: 'center' });
      }
      [0, 1, 10, 100, 1000].forEach(v => { p.seg(BX0, ly(v), BX1, ly(v), { color: Theme.a('ink2', 0.08), width: 1, glow: false }); p.label(String(v), BX0, ly(v), { dx: -6, size: 10, num: true, color: c.muted, align: 'right' }); });
      p.label('步数（对数刻度）', BX1, BY0, { dy: 28, size: 11, color: c.muted, align: 'right' });
      p.label('回家次数', BX0, BY1, { dy: -12, size: 11, color: c.muted });
      if (inRace) p.seg(lx(Lc), BY0, lx(Lc), BY1, { color: Theme.a('ink2', 0.45), width: 1, dash: [3, 3], glow: false });
      // 期望次数（sum 步淡入，逐渐画出）
      if (A.reached('sum')) {
        const k = A.e('sum', 0.02, 0.4);
        [1, 2, 3].forEach(d => {
          const E = D.E[d], upto = 6 * k, pts = E.filter(q => q[0] <= upto).map(q => [lx(q[0]), ly(q[1])]);
          if (pts.length > 1) p.path(pts, { color: c.blue, width: 1.8, dash: [6, 4] });
        });
        if (k > 0.98) {
          const E3 = D.E[3][D.E[3].length - 1][1];
          p.label('0.516', BX1, ly(E3), { dx: 4, size: 11, mono: true, color: c.blue });
        }
      }
      // 三条回家次数的阶梯
      const rows = [];
      [1, 2, 3].forEach(d => {
        const ret = D.w[d].returns, pts = [[lx(0), ly(0)]];
        let k = 0;
        for (const t of ret) { if (t > nCur) break; const x = lx(Math.log10(t)); pts.push([x, ly(k)]); k++; pts.push([x, ly(k)]); }
        pts.push([lx(Lc), ly(k)]);
        p.path(pts, { color: Theme.a('gold', d === 1 ? 1 : d === 2 ? 0.85 : 0.7), width: d === 1 ? 2.4 : 2 });
        p.label(LABEL[d] + ' ' + k, lx(Lc), ly(k), { dx: -4, dy: d === 3 ? 10 : -10, size: 11.5, color: c.gold, bg: true, align: 'right' });
        rows.push([LABEL[d], k + ' 次', 'gold']);
      });
      Film.hud(p, [['步数', PR.big(Math.round(nCur)), null]].concat(rows), { right: false, x: 18, y: 10, row: true, gap: 96 });
    });
  }
})();
