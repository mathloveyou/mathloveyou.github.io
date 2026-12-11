/* =========================================================
   《偶然》卷二 · 第六章 把结果变成数（随机变量与分布函数）
   ---------------------------------------------------------
   幕表：
    1 firsttime   叙事              第一次写出"三体"                 （先猜 v2.variable.median）
    2 rv          讲解              随机变量是一个函数（两节：两颗骰子 · 无穷序列上的函数）→ 卡 w6-rv
    3 law         讲解              分布：把概率搬到数轴上           → 卡 w6-law
    4 cdf         讲解              分布函数（两节：台阶、坡与混合 · T 的分布函数）（先猜 v2.variable.f7）→ 卡 w6-cdf
      ＋ 长镜头「原像与台阶」插在 cdf 之后（js/v2/films/f6-variable.js）
    6 percentile  应用 · 教育        "超过了全省多少人"
    7 growth      应用 · 医学        生长曲线的百分位（WHO 2006 标准，5 岁男孩身高）
    8 eta         应用 · 交通        "预计 3 分钟到"
    9 claims      应用 · 精算        理赔额：一个跳加一段坡
   10 quake       应用 · 地震学      古登堡—里克特定律                （先猜 v2.variable.quake）
   11 battery     应用 · 工程        手机电池还能用多久
   12 inverse     应用 · 计算机      从均匀到任意分布（逆变换抽样）
   13 thermo      趣题              摄氏与华氏
   14 cdfproof    证明              好集合原理与 F 的右连续
   15 nonmeas     高观点            示性变量与"为什么必须可测"        → 卡 w6-indicator
   16 quiz        挑战（3 星）       随机变量练习（六题）
   17 milestone   收获              里程碑：X
   色彩（卷二）：样本空间 Ω、理论概率 蓝；模拟与猜测 金；事件 / 原像 {X∈B} 朱；
         分布函数 F 与累计 紫；已知的信息 绿（本章少用）。
   规格见 ouran/VOLUME2.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const LM = PR2.toyLM;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P = md => el('p', { html: U.md(md) });
  const tx = s => U.tex(s);
  const pct = (v, d) => PR.pct(v, d);
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（从存档恢复时直接接在猜测框后面） */
  function guessThen(parent, ctx, o, reveal) {
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, restored) => { if (!restored) more(ctx, parent, reveal(v)); if (o.after) o.after(v); },
    }));
    if (g.locked) reveal(g.value).forEach(e => parent.appendChild(e));
    return g;
  }
  /** 整数取两位有效数字：6807 → 6800 */
  const nice2 = x => { if (x < 100) return Math.round(x); const e = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / e) * e; };
  const wan = v => (v === 0 ? '0' : Math.abs(v) >= 10000 ? U.fmt(v / 10000, 1) + '万' : U.fmt(v, 0));

  /* ---------- 正态分布函数（Zelen–Severo 近似，误差 < 1e-7）与反函数 ---------- */
  function Phi(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804014327 * Math.exp(-z * z / 2);
    const q = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return z > 0 ? 1 - q : q;
  }
  /** 单调函数 F 在 [a, b] 上的广义反函数 min{x : F(x) ≥ u}（二分） */
  function inv(F, u, a, b) { let lo = a, hi = b; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (F(m) >= u) hi = m; else lo = m; } return hi; }

  /** 画分布函数：在跳点处断开；跳点上实心点在上（右连续）、空心点在下 */
  function drawCDF(p, F, jumps, a, b, o = {}) {
    const col = o.color || C().violet, w = o.width || 2.4;
    const js = jumps.filter(j => j > a && j < b).sort((x, y) => x - y);
    const pts = [a].concat(js, [b]);
    for (let i = 0; i < pts.length - 1; i++) p.fn(F, { from: pts[i], to: pts[i + 1] - 1e-9, color: col, width: w, alpha: o.alpha });
    if (o.dots !== false) js.forEach(j => {
      const up = F(j), dn = F(j - 1e-9);
      if (up - dn < 1e-6) return;
      p.seg(j, dn, j, up, { color: Theme.a(col, 0.4), width: 1, dash: [3, 3], glow: false });
      p.hole(j, dn, { color: col, r: 4 });
      p.dot(j, up, { color: col, r: 4.2 });
    });
  }

  /* ---------- 玩具模型：快速抽样与 T 的精确分布 ---------- */
  const I3 = LM.idx('三'), IT = LM.idx('体');
  const TAB = {};
  /** 每个上下文的累计概率表（逆变换抽样用）：第 prev+1 行 */
  function tabFor(o) {
    const k = JSON.stringify(o);
    if (TAB[k]) return TAB[k];
    const V = LM.V, Cm = new Float64Array((V + 1) * V);
    for (let i = -1; i < V; i++) { const p = LM.probs(i, o); let s = 0; for (let j = 0; j < V; j++) { s += p[j]; Cm[(i + 1) * V + j] = s; } }
    return (TAB[k] = Cm);
  }
  function nextCh(r, Cm, prev) {
    const V = LM.V, off = (prev + 1) * V, u = r() * Cm[off + V - 1];
    let lo = 0, hi = V - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (Cm[off + m] > u) hi = m; else lo = m + 1; }
    return lo;
  }
  /** 写到"三体"第一次写完为止：返回 T（写完时一共写了几个字）；cap 个字内没写出返回 Infinity。rec 记下写出的字 */
  function firstT(r, Cm, cap, rec) {
    let prev = -1;
    for (let n = 1; n <= cap; n++) {
      const j = nextCh(r, Cm, prev);
      if (rec) rec.push(j);
      if (prev === I3 && j === IT) return n;
      prev = j;
    }
    return Infinity;
  }
  const SURV = {};
  /**
   * S[n] = P(T > n)，n = 0..N：按条件概率逐字精确递推（前 3000 字），
   * 之后用几何衰减外推（这条马尔可夫链的尾部几乎恰好按 λⁿ 衰减，外推与精确值相差 < 1e-9）。
   */
  function survT(o, N = 40000) {
    const k = JSON.stringify(o) + N;
    if (SURV[k]) return SURV[k];
    const V = LM.V, Pm = [];
    for (let i = 0; i < V; i++) Pm.push(LM.probs(i, o));
    const S = new Float64Array(N + 1);
    S[0] = 1; S[1] = 1;
    let v = LM.probs(-1, o).slice();
    const n0 = Math.min(N, 3000);
    for (let n = 2; n <= n0; n++) {
      const w = new Float64Array(V);
      for (let i = 0; i < V; i++) { const vi = v[i]; if (!vi) continue; const p = Pm[i]; for (let j = 0; j < V; j++) w[j] += vi * p[j]; }
      w[IT] -= v[I3] * Pm[I3][IT];
      v = w;
      let s = 0; for (let j = 0; j < V; j++) s += v[j];
      S[n] = Math.min(1, s);
    }
    const lam = S[n0 - 1] > 0 ? S[n0] / S[n0 - 1] : 0;
    for (let n = n0 + 1; n <= N; n++) S[n] = S[n - 1] * lam;
    return (SURV[k] = S);
  }
  /** T 的中位数：第一个使 P(T ≤ n) ≥ 1/2 的 n（N 之内没有则 Infinity） */
  function medianT(o) { const S = survT(o); for (let n = 0; n < S.length; n++) if (S[n] <= 0.5) return n; return Infinity; }

  Book.card({ id: 'w6-rv', chapter: 'variable', name: '随机变量', formula: 'X:\\Omega\\to\\mathbb R,\\quad \\{X\\le x\\}\\in\\mathcal F', desc: '随机变量是样本空间上的一个函数：每个结果 $\\omega$ 对应一个数 $X(\\omega)$。"随机"的是 $\\omega$，$X$ 本身是一条确定的规则。要求每个 $\\{X\\le x\\}$ 都是事件（可测），才能问它的概率。' });
  Book.card({ id: 'w6-law', chapter: 'variable', name: '分布（像测度）', formula: 'P_X(B)=P(X\\in B)=P\\big(X^{-1}(B)\\big)', desc: '把 Ω 上的概率沿着 $X$ 搬到数轴上。同分布不等于相等：两颗骰子各自的点数同分布，却只有 $1/6$ 的机会相等。' });
  Book.card({ id: 'w6-cdf', chapter: 'variable', name: '分布函数', formula: 'F(x)=P(X\\le x)', desc: '三条性质：单调不减；右连续；$x\\to-\\infty$ 时趋于 0，$x\\to+\\infty$ 时趋于 1。$P(a<X\\le b)=F(b)-F(a)$，跳的高度 $=P(X=x)$。$F$ 决定整个分布。' });
  Book.card({ id: 'w6-indicator', chapter: 'variable', name: '示性变量', formula: '\\mathbf 1_A(\\omega)=\\begin{cases}1,&\\omega\\in A\\\\0,&\\omega\\notin A\\end{cases}', desc: '把一个是非题变成 0 或 1。$\\mathbf 1_A$ 是随机变量，当且仅当 $A$ 是事件；$P(\\mathbf 1_A=1)=P(A)$。不可测的集合，连它的示性变量都问不了概率。' });

  if (!document.getElementById('css-v2-variable')) {
    document.head.appendChild(el('style', { id: 'css-v2-variable', text: [
      '.v6-q .num-input { margin: .2em 0 .4em; }',
    ].join('\n') }));
  }

  Book.chapter({
    id: "variable",
    title: "把结果变成数",
    subtitle: "随机变量与分布函数",
    blurb: "随机变量是样本空间上的一个函数；它的分布，是搬到数轴上的概率。",
    question: "\"模型第一次写出目标的时刻\"是一个数，可要等它写了才知道。**这样的\"数\"该怎么定义？**",
    outro: "随机变量把无穷序列变成数，分布函数把概率画在数轴上。下一章，我们直面\"概率为零\"。",
    scenes: [
      /* ================= 1 叙事：第一次写出"三体" ================= */
      {
        id: 'firsttime', kind: 'story', title: '第一次写出"三体"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const o1 = { T: 1 }, C1 = tabFor(o1), med = medianT(o1), lg = Math.log10(med);
          U.paras(text, [
            '序章那个玩具模型（示意：59 个常用汉字的二元模型，温度 1）还在一个字一个字地往下写。这一章只盯住一件事：**它什么时候第一次写出"三体"**。',
            '右图让它写一条。写完"三体"的那一刻，一共写了多少个字？把这个数记作 $\\cS{T}$。再写一条，$T$ 就换一个数。',
            '$T$ 是一个数，可在模型动笔之前，谁也说不出它是几——要等那条输出写出来才知道。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.variable.median',
            label: '把很多条输出的 $T$ 从小到大排好，正中间那个（**中位数**）大约是多少？（滑块按 10 的幂次走）',
            min: 1, max: 6, step: 0.05, value: 2.5, fmt: v => '约 ' + PR.big(nice2(Math.pow(10, v))) + ' 字', truth: lg,
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '中位数是 **' + PR.big(med) + '** 个字：一半的输出在这之前写出"三体"，一半在这之后。' + (Math.abs(v - lg) < 0.3 ? '你猜的量级对了。' : '你猜的' + (v < lg ? '偏小' : '偏大') + '了，差了约 ' + U.fmt(Math.pow(10, Math.abs(v - lg)), 0) + ' 倍。') + '这个数怎么算出来的，第四幕揭晓。' }),
            P('粗略地想：在这个模型里，"三"本来就不常出现，"三"后面接"体"的机会又不到 1%，于是"三体"平均要一万字左右才出现一次。'),
          ]);
          U.paras(text, [
            '**扉页问题**：这种"要等写了才知道"的数，该怎么定义？答案出奇地朴素：把它看成样本空间上的一个**函数**。每一条无穷长的输出 $\\omega$，对应一个数 $T(\\omega)$。',
          ]);

          let seed = 7, r = PR.rng(seed), cur = null, shown = 0, running = false;
          const Ts = [];
          const XMIN = 1, XMAX = 5.4;   // 下方对数轴：10 到 25 万
          const F = W.figure(fig, { title: '一条输出与它的 $T$', legend: [['gold', '写出的字 · 记下的 T'], ['accent', '"三体"']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, axes: false, grid: false,
            draw(p) {
              const c = C();
              const COLS = Math.max(12, Math.min(24, Math.floor(p.W / 22))), ROWS = 9;
              const cell = Math.min((p.W - 24) / COLS, p.H * 0.62 / ROWS), ox = (p.W - cell * COLS) / 2, oy = 34;
              const n = cur ? Math.floor(shown) : 0, start = Math.max(0, n - COLS * ROWS);
              const done = cur && n >= cur.chars.length && isFinite(cur.T);
              p.px(g => {
                g.textAlign = 'center'; g.textBaseline = 'middle';
                g.font = (cell * 0.7).toFixed(1) + 'px ' + Plot.FONTS.SERIF;
                for (let i = start; i < n; i++) {
                  const k = i - start, x = ox + (k % COLS + 0.5) * cell, y = oy + (Math.floor(k / COLS) + 0.5) * cell;
                  const hit = done && i >= cur.chars.length - 2;
                  if (hit) { g.fillStyle = Theme.a('accent', 0.22); g.fillRect(x - cell / 2, y - cell / 2, cell, cell); }
                  g.fillStyle = hit ? c.accent : Theme.a('ink', 0.35 + 0.55 * (k / (COLS * ROWS)));
                  g.fillText(LM.vocab[cur.chars[i]], x, y);
                }
              });
              p.labelPx(cur ? '已写 ' + PR.big(n) + ' 字' + (done ? '：T = ' + PR.big(cur.T) : '') : '按"写一条"', 14, 16, { size: 12, mono: true, color: done ? c.accent : c.muted });
              // 下方：记下的 T（对数轴）
              const y0 = p.H - 34, X = v => 16 + (p.W - 32) * (v - XMIN) / (XMAX - XMIN);
              p.px(g => { g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(16, y0); g.lineTo(p.W - 16, y0); g.stroke(); });
              [10, 100, 1000, 10000, 100000].forEach(v => {
                const px = X(Math.log10(v));
                p.px(g => { g.strokeStyle = c.axis; g.beginPath(); g.moveTo(px, y0 - 3); g.lineTo(px, y0 + 3); g.stroke(); });
                p.labelPx(PR.big(v), px, y0 + 13, { size: 10.5, num: true, color: c.muted, align: 'center' });
              });
              p.labelPx('记下的 T（对数刻度）', 16, y0 - 34, { size: 10.5, color: c.muted });
              const cnt = {};
              Ts.forEach(t => {
                const lv = Math.log10(t), b = Math.round(lv * 40), h = (cnt[b] = (cnt[b] || 0) + 1);
                p.dot(p.ix(X(lv)), p.iy(y0 - 5 - 5 * (h - 1)), { r: 3, color: c.gold, ring: 0, glow: false });
              });
              if (Ts.length >= 3) {
                const m = sortedMed(Ts), px = X(Math.log10(m));
                p.px(g => { g.strokeStyle = c.gold; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(px, y0 - 46); g.lineTo(px, y0); g.stroke(); });
                p.labelPx('中位数', px, y0 - 52, { size: 10.5, color: c.gold, align: 'center' });
              }
              if (running && cur) p.dot(p.ix(X(Math.log10(Math.max(10, shown)))), p.iy(y0), { r: 3.5, color: c.ink2, ring: 0, glow: false });
            },
          });
          function sortedMed(a) { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
          function newRun() { const rec = []; const T = firstT(r, C1, 300000, rec); cur = { chars: rec, T }; shown = 0; }
          function finish() { running = false; shown = cur.chars.length; if (isFinite(cur.T)) Ts.push(cur.T); upd(); }
          U.loop(dt => {
            if (!running || !cur) return;
            shown = Math.min(cur.chars.length, shown + dt * Math.max(600, cur.chars.length / 3.5));
            if (shown >= cur.chars.length) finish();
            p.request(); rN.set(PR.big(Math.floor(shown)) + ' 字');
          });
          const bWrite = W.btn('写一条', () => { if (running) { finish(); return; } newRun(); running = true; upd(); }, { small: true, kind: 'primary', icon: 'playbtn' });
          const b20 = W.btn('× 20 条', () => { if (running) finish(); for (let k = 0; k < 20; k++) { const t = firstT(r, C1, 300000); if (isFinite(t)) Ts.push(t); } upd(); }, { small: true });
          const bReset = W.btn('重置', () => { running = false; cur = null; Ts.length = 0; seed = PR.seed(); r = PR.rng(seed); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(bWrite, b20, bReset);
          F.setCaption('每一条输出都写到"三体"第一次出现为止。下面的金点是已经记下的 $T$：同一个模型、同样的规则，$T$ 却每次不同。');
          const ro = W.readouts(fig);
          const rN = W.readout('这一条已写', { parent: ro, color: 'gold' });
          const rK = W.readout('记下了几条', { parent: ro });
          const rM = W.readout('它们的中位数', { parent: ro, color: 'gold' });
          function upd() {
            rN.set(cur ? PR.big(Math.floor(shown)) + ' 字' : '—');
            rK.set(Ts.length + ' 条');
            rM.set(Ts.length ? PR.big(Math.round(sortedMed(Ts))) + ' 字' : '—');
            bWrite.setLabel(running ? '直接写完' : '写一条', running ? 'step' : 'playbtn');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：随机变量是一个函数 ================= */
      {
        id: 'rv', kind: 'lesson', title: '随机变量是一个函数',
        render(body, ctx) {
          /* ---- 第一节：两颗骰子 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '我们关心的常常不是结果本身，而是由它算出的一个数：点数和、字数、$T$。把"由结果算出一个数"的规则当成研究对象，就是随机变量。' });
          U.paras(s1.text, [
            '掷两颗骰子，样本空间 $\\cP{\\Omega}$ 有 36 个结果。点数和 $X$ 给每个结果配一个数：$X(3,5)=8$，$X(6,6)=12$。右图每一格里写的就是 $X$ 在这一格的值。',
            '"随机"的是掷出哪一格；$X$ 本身是一条确定的规则——**一个定义在 Ω 上的函数**。',
            '问"$X$ 落在某个范围 $B$ 里的概率"，其实是在问一个事件：所有让 $X(\\omega)\\in B$ 的结果组成的集合，叫 $B$ 的**原像**。拖动右图数轴上的两个{a|朱点}，看原像怎样变。',
          ]);
          W.keybox(s1.text, {
            title: '随机变量',
            tex: 'X:\\cP{\\Omega}\\to\\mathbb R,\\qquad \\cA{\\{X\\in B\\}}=\\{\\omega:X(\\omega)\\in B\\}=X^{-1}(B)',
            note: '要求：对每个 $x$，$\\{X\\le x\\}$ 都是事件（属于 σ-代数 $\\mathcal F$）。这叫 $X$ **可测**。有限的 Ω 上每个子集都是事件，这条自动成立；无穷时就要检查了。',
          });
          const XS = {
            sum: { label: '点数和', f: (i, j) => i + j, lo: 2, hi: 12 },
            max: { label: '较大的点数', f: (i, j) => Math.max(i, j), lo: 1, hi: 6 },
            diff: { label: '第一颗 − 第二颗', f: (i, j) => i - j, lo: -5, hi: 5 },
          };
          let xk = 'sum', a = 6.5, b = 8.5;
          const vx = v => { const X = XS[xk]; return 0.6 + 5.8 * (v - X.lo) / (X.hi - X.lo); };
          const xv = x => { const X = XS[xk]; return X.lo + (x - 0.6) * (X.hi - X.lo) / 5.8; };
          const inB = v => v >= a && v <= b;
          const F1 = W.figure(s1.fig, { title: '$X$ 给每个结果配一个数', legend: [['blue', 'Ω 的 36 个结果'], ['accent', '原像 $\\{X\\in B\\}$']] });
          const p1 = new Plot(F1.body, {
            xmin: -0.1, xmax: 7.1, ymin: -1.75, ymax: 6.65, height: 340, axes: false, grid: false,
            draw(p) {
              const c = C(), X = XS[xk];
              PR.grid36(p, { mark: (i, j) => (inB(X.f(i, j)) ? c.accent : null), text: (i, j) => String(X.f(i, j)) });
              const y = -1.0;
              p.seg(0.3, y, 6.9, y, { color: c.axis, width: 1, glow: false });
              for (let v = X.lo; v <= X.hi; v++) {
                const hit = inB(v);
                p.dot(vx(v), y, { r: hit ? 4.5 : 3, color: hit ? c.accent : c.muted, ring: 0, glow: hit });
                p.label(String(v), vx(v), y - 0.42, { size: 11, num: true, color: hit ? c.accent : c.muted, align: 'center' });
              }
              p.seg(vx(a), y, vx(b), y, { color: c.accent, width: 3 });
              p.label('B', (vx(a) + vx(b)) / 2, y + 0.35, { size: 14, math: true, color: c.accent, align: 'center' });
            },
          });
          const snap = v => Math.round(v * 2) / 2;
          p1.handle({ get: () => [vx(a), -1.0], color: 'accent', set: x => { a = snap(U.clamp(xv(x), XS[xk].lo - 0.5, b)); upd1(); }, onEnd: () => ctx.award('w6-rv') });
          p1.handle({ get: () => [vx(b), -1.0], color: 'accent', set: x => { b = snap(U.clamp(xv(x), a, XS[xk].hi + 0.5)); upd1(); }, onEnd: () => ctx.award('w6-rv') });
          const segX = W.seg(Object.keys(XS).map(k => ({ label: XS[k].label, value: k })), { value: xk, onChange: v => { xk = v; const X = XS[v]; a = Math.round((X.lo + X.hi) / 2) - 0.5; b = a + 2; upd1(); } });
          F1.controls.append(segX);
          F1.setCaption('格子里的数是 $X(\\omega)$。数轴上的朱色线段是 $B$，Ω 里亮起的格子是它的原像。');
          const ro1 = W.readouts(s1.fig);
          const rB = W.readout('$B$', { parent: ro1, color: 'accent' });
          const rN = W.readout('原像里的结果', { parent: ro1 });
          const rP = W.readout('$P(X\\in B)$', { parent: ro1, color: 'blue' });
          function upd1() {
            const X = XS[xk];
            let n = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (inB(X.f(i, j))) n++;
            rB.set(tx('[' + U.fmt(a, 1) + ',\\,' + U.fmt(b, 1) + ']')); rN.set(n + ' 个'); rP.set(tx(n ? PR.texFrac(n, 36) : '0'));
            p1.request();
          }
          upd1();

          /* ---- 第二节：无穷序列上的函数 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '换成无穷样本空间。第一章说过：无穷次抛硬币就是 $[0,1]$ 里的一个点 $\\omega$，它的二进制各位是每次的结果（1 是正面）。随机变量是这条线段上的函数，右图画出它的图像。',
            '"前 6 次里正面的个数"是一个 64 级的台阶；"第一次正面出现在第几次"记作 $T$，它在 $[\\tfrac12,1)$ 上是 1、在 $[\\tfrac14,\\tfrac12)$ 上是 2……只在 $\\omega=0$（永远反面）处是 $\\infty$。',
            '拖动{a|朱色}的水平线：$\\{X\\le c\\}$ 的原像是线段上的若干小段——每一段只约束前几位，正是第二章的**柱集**。原像的总长度，就是 $P(X\\le c)$。',
            '**终极问题**：模型的一条无穷输出也是 $[0,1]$ 里的一个点（59 进制）。$\\{T\\le n\\}$ 只看前 $n$ 个字，是有限多个柱集之并；$\\{T<\\infty\\}=\\bigcup_n\\{T\\le n\\}$ 是可数并。所以 $T$ 的原像都是事件：$T$ 是一个随机变量（允许取 $\\infty$）。',
          ]);
          let mode = 'count', cc = 2.5;
          const NB = 6;
          const val = w => {
            if (mode === 'count') { const k = Math.floor(w * 64); let s = 0; for (let i = 0; i < NB; i++) s += (k >> i) & 1; return s; }
            if (w <= 0) return Infinity;
            return Math.ceil(-Math.log2(w));
          };
          const F2 = W.figure(s2.fig, { title: '$[0,1]$ 上的随机变量', legend: [['blue', '$X(\\omega)$ 的图像'], ['accent', '原像 $\\{X\\le c\\}$']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.06, xmax: 1.1, ymin: -1.1, ymax: 7.4, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.seg(0, 0, 1, 0, { color: c.blue, width: 2 });
              p.label('Ω = [0, 1]', 0, -0.75, { size: 11, color: c.blue });
              p.seg(0, 0, 0, 7.1, { color: c.axis, width: 1, glow: false });
              for (let v = 1; v <= 7; v++) p.label(String(v), -0.015, v, { size: 10.5, num: true, color: c.muted, align: 'right' });
              if (mode === 'count') {
                for (let k = 0; k < 64; k++) {
                  const w0 = k / 64, w1 = (k + 1) / 64, v = val(w0 + 1e-9), hit = v <= cc;
                  p.seg(w0, v, w1, v, { color: hit ? c.accent : c.blue, width: 2, glow: false });
                  if (hit) p.rect(w0, -0.28, w1 - w0, 0.22, { fill: Theme.a('accent', 0.75), stroke: false });
                }
              } else {
                for (let k = 1; k <= 7; k++) {
                  const w0 = Math.pow(2, -k), w1 = Math.pow(2, -k + 1), hit = k <= cc;
                  p.seg(w0, k, w1, k, { color: hit ? c.accent : c.blue, width: 2.4 });
                  p.hole(w0, k, { color: hit ? c.accent : c.blue, r: 3 });
                  if (hit) p.rect(w0, -0.28, w1 - w0, 0.22, { fill: Theme.a('accent', 0.75), stroke: false });
                }
                p.label('↑ 越靠近 0，T 越大；ω = 0 时 T = ∞', 0.01, 7.15, { size: 10.5, color: c.muted });
              }
              p.hline(cc, { color: c.accent, width: 1.4, dash: [6, 4] });
              p.label('c', 1.075, cc, { size: 14, math: true, color: c.accent, align: 'center', dy: -14 });
            },
          });
          /** 原像 {X ≤ c}：由几段区间组成、总长多少 */
          function stat() {
            let segs = 0, len = 0, inRun = false;
            if (mode === 'count') {
              for (let k = 0; k < 64; k++) { const hit = val(k / 64 + 1e-9) <= cc; if (hit) { len += 1 / 64; if (!inRun) segs++; } inRun = hit; }
            } else if (cc >= 1) { segs = 1; len = 1 - Math.pow(2, -Math.floor(cc)); }
            return { segs, len };
          }
          p2.handle({ get: () => [1.05, cc], color: 'accent', set: (x, y) => { cc = Math.round(U.clamp(y, 0, 7) * 2) / 2; upd2(); }, onEnd: () => ctx.award('w6-rv') });
          const segM = W.seg([{ label: '前 6 次里正面的个数', value: 'count' }, { label: '第一次正面：$T$', value: 'first' }], { value: mode, onChange: v => { mode = v; upd2(); } });
          F2.controls.append(segM);
          F2.setCaption('横轴是 Ω 里的点 $\\omega$，纵轴是 $X(\\omega)$。线段下方的朱色小段合起来是 $\\{X\\le c\\}$。');
          const ro2 = W.readouts(s2.fig);
          const rC = W.readout('$c$', { parent: ro2, color: 'accent' });
          const rS = W.readout('原像由几段组成', { parent: ro2 });
          const rL = W.readout('$P(X\\le c)$ = 总长', { parent: ro2, color: 'blue' });
          function upd2() {
            const st = stat();
            rC.set(U.fmt(cc, 1)); rS.set(st.segs + ' 段'); rL.set(f3(st.len));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 3 讲解：分布 ================= */
      {
        id: 'law', kind: 'lesson', title: '分布：把概率搬到数轴上',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '知道了 $X$ 是函数，还想知道它"多半取什么值"。把 Ω 上的概率沿着 $X$ 搬到数轴上，就得到 $X$ 的分布。' });
          U.paras(text, [
            '右图左边是两颗骰子的 36 个结果，每格概率 $\\tfrac1{36}$。按"搬到数轴上"：每一格飞到它的 $X$ 值那一列。堆起来的高度，就是 $X$ 取各个值的概率。',
          ]);
          W.keybox(text, {
            title: '分布（像测度）',
            tex: 'P_X(B)=P(X\\in B)=P\\big(X^{-1}(B)\\big)',
            note: '$P_X$ 是数轴上的一个概率测度：Ω 上的 $P$ 经过 $X$ 的"像"。以后谈 $X$，往往只需要 $P_X$，而不必再回到 Ω。',
          });
          U.paras(text, [
            '换成"第一颗"、"第二颗"、"7 − 第一颗"：三根柱子一模一样，都是 1 到 6 各 $\\tfrac16$——**同分布**。可它们不是同一个随机变量：第一颗与第二颗只有 $\\tfrac16$ 的机会相等，第一颗与"7 − 第一颗"永远不相等（点数和 7 不可能对半分）。',
            '**分布只记得"各个值有多大概率"，忘了"是哪些结果给出的"**。这正是它好用的地方：要问 $T$ 多半有多大，用不着记住整条无穷长的输出。',
          ]);
          W.quiz(text, {
            q: '$X_1$ 是第一颗的点数。$X_1$ 与 $7-X_1$：',
            options: ['同分布，而且是同一个随机变量', '同分布，但两者从不相等', '分布不同'], answer: 1,
            explain: '两者都在 1–6 上各取 $\\tfrac16$，所以同分布；可 $X_1=7-X_1$ 要求 $X_1=3.5$，不可能。',
            onResult: ok => { if (ok) ctx.award('w6-law'); },
          });
          const XS = {
            x1: { label: '第一颗', f: (i, j) => i, lo: 1, hi: 6 },
            x2: { label: '第二颗', f: (i, j) => j, lo: 1, hi: 6 },
            mir: { label: '7 − 第一颗', f: (i, j) => 7 - i, lo: 1, hi: 6 },
            sum: { label: '点数和', f: (i, j) => i + j, lo: 2, hi: 12 },
          };
          let xk = 'sum', u = 0, tw = null;
          const pos = () => {
            const X = XS[xk], n = X.hi - X.lo + 1, w = Math.min(0.62, 6.4 / n), cnt = {}, out = {};
            for (let j = 1; j <= 6; j++) for (let i = 1; i <= 6; i++) {
              const v = X.f(i, j), k = (cnt[v] = (cnt[v] || 0) + 1) - 1;
              out[i + ',' + j] = [7.9 + (v - X.lo + 0.5) * w, 0.35 + k * 0.5, w];
            }
            return out;
          };
          const F = W.figure(fig, { title: '从 Ω 到数轴', legend: [['blue', 'Ω 的结果（每格 1/36）'], ['violet', '$P_X$']] });
          const p = new Plot(F.body, {
            xmin: 0.2, xmax: 14.6, ymin: -0.9, ymax: 6.8, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), X = XS[xk], P0 = pos(), e = U.smoother(u);
              const n = X.hi - X.lo + 1, w = Math.min(0.62, 6.4 / n);
              p.seg(7.8, 0.25, 7.9 + n * w + 0.1, 0.25, { color: c.axis, width: 1, glow: false });
              for (let v = X.lo; v <= X.hi; v++) p.label(String(v), 7.9 + (v - X.lo + 0.5) * w, -0.15, { size: 10.5, num: true, color: c.muted, align: 'center' });
              p.label('Ω', 0.5, 6.55, { size: 14, serif: true, color: c.blue });
              p.label('数轴上的分布', 7.9, 6.55, { size: 11, color: c.violet });
              for (let j = 1; j <= 6; j++) for (let i = 1; i <= 6; i++) {
                const [tx2, ty, tw2] = P0[i + ',' + j];
                const x0 = i - 0.42, y0 = 6.6 - j - 0.42;
                const x = U.lerp(x0, tx2 - tw2 * 0.42, e), y = U.lerp(y0, ty - 0.21, e), sz = U.lerp(0.84, Math.min(0.84, tw2 * 0.84), e), sh = U.lerp(0.84, 0.42, e);
                p.rect(x, y, sz, sh, { fill: Theme.a(e > 0.98 ? 'violet' : 'blue', 0.5), color: Theme.a(e > 0.98 ? 'violet' : 'blue', 0.9), width: 1, glow: false });
                if (e < 0.05) p.label(String(X.f(i, j)), i, 6.6 - j, { size: 11, mono: true, color: c.ink, align: 'center' });
              }
            },
          });
          function go(t) { if (tw) tw.stop(); const u0 = u; tw = U.tween(1100, k => { u = U.lerp(u0, t, k); p.request(); }, () => { tw = null; }); }
          const bGo = W.btn('搬到数轴上', () => { go(u < 0.5 ? 1 : 0); bGo.setLabel(u < 0.5 ? '搬回 Ω' : '搬到数轴上'); ctx.award('w6-law'); }, { small: true, kind: 'primary' });
          const segX = W.seg(Object.keys(XS).map(k => ({ label: XS[k].label, value: k })), { value: xk, onChange: v => { xk = v; upd(); } });
          F.controls.append(segX, bGo);
          F.setCaption('每个小方块是 Ω 里的一个结果。搬过去以后，第 $v$ 列的高度 × $\\tfrac1{36}$ 就是 $P(X=v)$。');
          const ro = W.readouts(fig);
          const rD = W.readout('$X$ 的分布', { parent: ro, color: 'violet' });
          const rE = W.readout('$P(X=X_1)$，与第一颗相等', { parent: ro });
          function upd() {
            const X = XS[xk];
            let same = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (X.f(i, j) === i) same++;
            rD.set(xk === 'sum' ? '2–12，中间高' : '1–6 各 ' + tx('\\tfrac16'));
            rE.set(tx(same ? PR.texFrac(same, 36) : '0'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：分布函数 ================= */
      {
        id: 'cdf', kind: 'lesson', title: '分布函数',
        render(body, ctx) {
          /* ---- 第一节：台阶、坡与混合 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '分布要对数轴上的每个集合都给一个概率，太多了。其实只要每个 $x$ 处的一个数 $P(X\\le x)$，整个分布就定下来了。' });
          U.paras(s1.text, ['把"$X$ 不超过 $x$"的概率看成 $x$ 的函数，记作 $\\cE{F}$。区间的概率由它相减得到；单点的概率，是它在那里跳的高度。']);
          W.keybox(s1.text, {
            title: '分布函数',
            tex: '\\cE{F(x)}=P(X\\le x),\\qquad P(a<X\\le b)=F(b)-F(a)',
            note: '三条性质：**单调不减**；**右连续**；$x\\to-\\infty$ 时 $F\\to0$，$x\\to+\\infty$ 时 $F\\to1$。在跳点 $x$ 处，$F(x)-F(x^-)=P(X=x)$。',
          });
          const dice = k => (k < 2 || k > 12 ? 0 : (6 - Math.abs(k - 7)) / 36);
          const MODES = {
            dice: { label: '台阶：点数和', a: 0.5, b: 13.5, jumps: U.range(11).map(k => k + 2), F: x => { let s = 0; for (let k = 2; k <= Math.floor(x + 1e-12); k++) s += dice(k); return s; }, x0: 7 },
            unif: { label: '坡：两个随机数之和', a: -0.4, b: 2.4, jumps: [], F: x => (x < 0 ? 0 : x < 1 ? x * x / 2 : x < 2 ? 1 - (2 - x) * (2 - x) / 2 : 1), x0: 1 },
            light: { label: '混合：等红灯（示意）', a: -10, b: 70, jumps: [0], F: x => (x < 0 ? 0 : x < 60 ? 0.5 + 0.5 * x / 60 : 1), x0: 30 },
          };
          let mk = 'dice', x = 7;
          guessThen(s1.text, ctx, {
            id: 'v2.variable.f7',
            label: '两颗骰子的点数和 $X$。$F(7)=P(X\\le7)$ 是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => pct(v), truth: 21 / 36,
            after: () => ctx.award('w6-cdf'),
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '$F(7)=\\tfrac{21}{36}\\approx' + PR.pctTex(21 / 36, 1) + '$，比一半多。点数和在 7 处有 $\\tfrac6{36}$ 的概率，$F$ 在那里**跳**了一级；"$\\le7$" 把这一跳算了进去。' + (Math.abs(v - 21 / 36) < 0.04 ? '你猜得很准。' : '') }),
            P('右图第一种就是它：一级一级的台阶，实心点在上——$F$ 在跳点取上面那个值，这就是"右连续"。第二种是两个 $[0,1]$ 均匀随机数之和，没有哪个值有正的概率，$F$ 是一道连续的坡。第三种是混合的：一半的时候一到路口就是绿灯（等 0 秒），否则红灯还剩 0 到 60 秒、均匀分布（示意）。'),
          ]);
          const Fg = W.figure(s1.fig, { title: '三种分布函数', legend: [['violet', '$F(x)$'], ['accent', '$x$']] });
          const p = new Plot(Fg.body, {
            xmin: 0.5, xmax: 13.5, ymin: -0.08, ymax: 1.12, height: 300, axes: true, grid: true, xlabel: 'x', ylabel: 'F', ystep: 0.25,
            draw(p) {
              const c = C(), M = MODES[mk];
              p.hline(1, { color: Theme.a('ink2', 0.3), dash: [4, 4] });
              drawCDF(p, M.F, M.jumps, M.a, M.b);
              p.vline(x, { color: c.accent, width: 1.2, dash: [5, 4] });
              p.dot(x, M.F(x), { r: 5, color: c.accent });
            },
          });
          p.handle({ get: () => [x, -0.02], color: 'accent', set: v => { const M = MODES[mk]; x = U.clamp(mk === 'dice' ? Math.round(v * 4) / 4 : v, M.a, M.b); upd1(); }, onEnd: () => ctx.award('w6-cdf') });
          const segM = W.seg(Object.keys(MODES).map(k => ({ label: MODES[k].label, value: k })), { value: mk, onChange: v => { mk = v; const M = MODES[v]; x = M.x0; p.setView(M.a, M.b, -0.08, 1.12); upd1(); } });
          Fg.controls.append(segM);
          Fg.setCaption('拖动底下的朱点改 $x$。跳点处：实心点是 $F(x)$，空心点是左极限 $F(x^-)=P(X<x)$。');
          const ro1 = W.readouts(s1.fig);
          const rX = W.readout('$x$', { parent: ro1, color: 'accent' });
          const rF = W.readout('$F(x)$', { parent: ro1, color: 'violet' });
          const rJ = W.readout('$P(X=x)$：跳的高度', { parent: ro1 });
          function upd1() {
            const M = MODES[mk], j = M.F(x) - M.F(x - 1e-9);
            rX.set(U.fmt(x, 2)); rF.set(f3(M.F(x))); rJ.set(j > 1e-6 ? f3(j) : '0');
            p.request();
          }
          upd1();

          /* ---- 第二节：T 的分布函数 ---- */
          const s2 = L.split(body);
          const CAP = 40000;
          U.paras(s2.text, [
            '**终极问题**：$F_T(n)=P(T\\le n)$，就是前 $n$ 个字之内写出"三体"的概率。',
            '右图让玩具模型写很多条输出（每条最多 4 万字），把记下的 $T$ 排成一道{s|金色}台阶：每条输出贡献一级，高 $1/\\text{条数}$——这叫**经验分布函数**。{e|紫色}曲线是由每一步的条件概率逐字精确算出的 $F_T$。',
            '金色台阶停在 4 万字处：还没写出的那些条，只知道 $T>40000$。温度 0.7 时这样的条不少，可第四章说过，再写下去 $F_T(n)$ 会一直爬向 1。',
            '换成 **top-5** 截断：模型只在概率最高的 5 个字里抽，"三"后面永远轮不到"体"。每一条的 $T$ 都是 $\\infty$，$F_T\\equiv0$——它的极限是 $P(T<\\infty)=0$，而不是 1。',
          ]);
          W.callout(s2.text, { kind: 'think', title: '第三条性质的前提', text: '"$F(x)\\to1$"只对**取实数值**的随机变量成立。$T$ 可能取 $\\infty$ 时，$\\lim_{n\\to\\infty}F_T(n)=P(T<\\infty)$——这正是"迟早写得出"的概率。温度采样时它是 1，top-5 时它是 0。' });
          const SET = {
            t1: { label: 'T = 1', o: { T: 1 } },
            t07: { label: 'T = 0.7', o: { T: 0.7 } },
            t15: { label: 'T = 1.5', o: { T: 1.5 } },
            k5: { label: 'top-5', o: { T: 1, topK: 5 } },
          };
          let sk = 't1', seed = 2026, r = PR.rng(seed), Ts = [], queue = 0, busy = null;
          const G = Book.data().guesses || {};
          const myMed = () => { const g = (Book.data().guesses || G)['v2.variable.median']; return g && typeof g.v === 'number' ? Math.pow(10, g.v) : null; };
          const F2 = W.figure(s2.fig, { title: '$T$ 的分布函数：前 $n$ 字内写出"三体"', legend: [['violet', '精确的 $F_T$'], ['gold', '模拟（经验分布）']] });
          const q = new Plot(F2.body, {
            xmin: -1500, xmax: CAP + 1500, ymin: -0.06, ymax: 1.1, height: 300, axes: true, grid: true, xlabel: 'n', ylabel: 'F', ystep: 0.25, xstep: 10000,
            xfmt: v => wan(v),
            draw(q) {
              const c = C(), S = survT(SET[sk].o, CAP);
              q.hline(1, { color: Theme.a('ink2', 0.3), dash: [4, 4] });
              q.fn(n => (n < 0 ? 0 : 1 - S[Math.min(CAP, Math.floor(n))]), { from: 0, to: CAP, color: c.violet, width: 2.4 });
              const fin = Ts.filter(t => isFinite(t)).sort((a, b) => a - b), N = Ts.length;
              if (N) {
                const pts = [[0, 0]];
                fin.forEach((t, i) => { pts.push([t, i / N]); pts.push([t, (i + 1) / N]); });
                pts.push([CAP, fin.length / N]);
                q.path(pts, { color: c.gold, width: 2, glow: false });
              }
              const m = myMed();
              if (m && sk === 't1' && m < CAP) { q.vline(m, { color: c.gold, width: 1, dash: [2, 4] }); q.label('你猜的中位数', m, 1.04, { size: 10.5, color: c.gold, align: 'center' }); }
              const md = medianT(SET[sk].o);
              if (isFinite(md) && md <= CAP) { q.dot(md, 0.5, { r: 4, color: c.violet }); q.label('中位数 ' + PR.big(md), md, 0.5, { size: 11, color: c.violet, dx: 8, dy: 12 }); }
            },
          });
          // 分批模拟：每批约 25 毫秒，批与批之间让出主线程（用 setTimeout，后台标签页里也照常推进）
          function run() {
            if (busy) return;
            const tick = () => {
              const Cm = tabFor(SET[sk].o), t0 = performance.now();
              while (queue > 0 && performance.now() - t0 < 25) { Ts.push(firstT(r, Cm, CAP)); queue--; }
              upd2();
              if (queue <= 0) { busy = null; if (Ts.length >= 100) ctx.award('w6-cdf'); return; }
              busy = U.timeout(tick, 0);
            };
            busy = U.timeout(tick, 0);
          }
          const add = n => { queue += n; run(); };
          const reset = () => { if (busy) { clearTimeout(busy); busy = null; } queue = 0; Ts = []; seed = PR.seed(); r = PR.rng(seed); upd2(); };
          const segS = W.seg(Object.keys(SET).map(k => ({ label: SET[k].label, value: k })), { value: sk, onChange: v => { sk = v; reset(); } });
          F2.controls.append(segS);
          PR.simPanel(F2.controls, { verb: '写', steps: [10, 100, 500], onStep: add, onReset: reset });
          F2.setCaption('每"写"一条，就让模型从头写到"三体"出现（或写满 4 万字）。');
          const ro2 = W.readouts(s2.fig);
          const rN = W.readout('已写', { parent: ro2, color: 'gold' });
          const rW = W.readout('4 万字内写出', { parent: ro2, color: 'gold' });
          const rT = W.readout('精确：$F_T(40000)$', { parent: ro2, color: 'violet' });
          const rM = W.readout('精确的中位数', { parent: ro2, color: 'violet' });
          function upd2() {
            const N = Ts.length, k = Ts.filter(t => isFinite(t)).length, S = survT(SET[sk].o, CAP), md = medianT(SET[sk].o);
            rN.set(PR.big(N) + ' 条' + (queue > 0 ? '…' : ''));
            rW.set(N ? pct(k / N, 1) : '—');
            rT.set(pct(1 - S[CAP], 1));
            rM.set(isFinite(md) ? PR.big(md) + ' 字' : '∞');
            q.request();
          }
          upd2();
        },
      },
      /* ================= 6 应用 · 教育："超过了全省多少人" ================= */
      {
        id: 'percentile', kind: 'world', tag: '教育', title: '"超过了全省多少人"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const NS = 500000;
          // 示意的总分分布：两个正态的混合（满分 750）
          const Fs = x => 0.72 * Phi((x - 465) / 95) + 0.28 * Phi((x - 600) / 48);
          const FS = x => (Fs(x) - Fs(0)) / (Fs(750) - Fs(0));
          const dens = x => (FS(x + 1) - FS(x - 1)) / 2;
          U.paras(text, [
            '高考放榜后，很多省份会公布**一分一段表**：每个分数上有多少人，以及"这个分数及以上"累计有多少人。它就是总分这个随机变量的分布函数，只不过是从高往低累加的。',
            '"你超过了全省 92% 的考生"说的是 $F(x)$ 附近的一个数；"位次"是 $N\\,(1-F(x))$ 量级的数——$N$ 是考生人数。',
            '右图是一个**示意**的分数分布（' + PR.big(NS) + ' 名考生，不代表任何省份）。拖动{a|朱点}选一个分数；或者反过来，用滑块定一个比例 $q$：**分位数** $F^{-1}(q)$ 是"至少有 $q$ 的人不超过它"的最低分。',
          ]);
          W.keybox(text, { title: '分位数', tex: 'F^{-1}(q)=\\min\\{x:\\ F(x)\\ge q\\}', note: '$F$ 有台阶时不能直接求反函数，就取"第一个够到 $q$ 的 $x$"——这正是"右连续"保证了最小值取得到。' });
          U.paras(text, ['分数是整数，真实的 $F$ 是 751 级的台阶；人数很多时每一级都很矮，看上去就成了坡。']);
          let x = 600, q = 0.9;
          const F = W.figure(fig, { title: '总分的分布函数（示意）', legend: [['violet', '$F(x)$'], ['blue', '各分数段的人数（示意）'], ['accent', '你的分数']] });
          const p = new Plot(F.body, {
            xmin: 120, xmax: 760, ymin: -0.06, ymax: 1.1, height: 300, axes: true, grid: true, xlabel: '分', ylabel: 'F', ystep: 0.25, xstep: 100,
            draw(p) {
              const c = C();
              const mx = dens(470);
              p.shade(v => 0.85 * dens(v) / mx, 120, 750, { fill: Theme.a('blue', 0.16) });
              p.fn(FS, { from: 120, to: 750, color: c.violet, width: 2.4 });
              const xq = inv(FS, q, 0, 750);
              p.seg(120, q, xq, q, { color: c.gold, width: 1.2, dash: [4, 4], glow: false });
              p.seg(xq, q, xq, 0, { color: c.gold, width: 1.2, dash: [4, 4], glow: false });
              p.dot(xq, q, { r: 4, color: c.gold });
              p.vline(x, { color: c.accent, width: 1.2, dash: [5, 4] });
              p.dot(x, FS(x), { r: 5, color: c.accent });
            },
          });
          p.handle({ get: () => [x, -0.02], color: 'accent', set: v => { x = Math.round(U.clamp(v, 150, 750)); upd(); } });
          F.controls.append(W.slider({ label: '比例 $q$', min: 0.5, max: 0.999, step: 0.001, value: q, color: 'gold', fmt: v => pct(v, 1), onInput: v => { q = v; upd(); } }));
          F.setCaption('朱点：分数 → 比例。金色虚线：比例 → 分数（分位数）。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$F(x)$：不超过你的', { parent: ro, color: 'violet' });
          const r2 = W.readout('位次（约）', { parent: ro, color: 'accent' });
          const r3 = W.readout('分位数 $F^{-1}(q)$', { parent: ro, color: 'gold' });
          function upd() {
            r1.set(pct(FS(x), 1));
            r2.set('第 ' + PR.big(Math.max(1, Math.round(NS * (1 - FS(x))))) + ' 名');
            r3.set(Math.ceil(inv(FS, q, 0, 750)) + ' 分');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 医学：生长曲线的百分位 ================= */
      {
        id: 'growth', kind: 'world', tag: '医学', title: '生长曲线的百分位',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          // WHO 儿童生长标准（2006）：5 岁（60 个月）男孩身高，L = 1（正态），M = 109.9638 cm，SD = 4.6339 cm
          const M = 109.9638, SD = 4.6339;
          const Fh = h => Phi((h - M) / SD), Qh = qq => inv(Fh, qq, 70, 150);
          U.paras(text, [
            '儿童保健手册上的生长曲线，画的是一组**分位数**：同龄、同性别的孩子里，3%、50%、97% 的人不超过多高——P3、P50、P97。',
            '世界卫生组织 2006 年发布的儿童生长标准，基于多国健康儿童的测量。5 岁男孩的身高在这套标准里恰好是正态分布：中位数约 110.0 厘米，标准差约 4.63 厘米；表上的 P3 是 101.2、P97 是 118.7。',
            '右图的{e|紫色}曲线就是这个分布函数 $F$。拖动{a|朱点}到一个身高，读出它排在第几百分位：$100\\,F(h)$。',
            '"低于中位数 2 个标准差"（约 P2.3）是世卫组织判断"生长迟缓"的界线。一个孩子落在 P10 并不说明有问题——按定义，每十个健康孩子里就有一个在那以下。',
          ]);
          let h = 104;
          const F = W.figure(fig, { title: '5 岁男孩的身高（WHO 2006）', legend: [['violet', '$F(h)$'], ['blue', '分布的形状'], ['gold', 'P3 · P50 · P97']] });
          const p = new Plot(F.body, {
            xmin: 94, xmax: 126, ymin: -0.06, ymax: 1.12, height: 300, axes: true, grid: true, xlabel: 'cm', ylabel: 'F', ystep: 0.25, xstep: 4,
            draw(p) {
              const c = C();
              const pk = 1 / (SD * Math.sqrt(2 * Math.PI));
              p.shade(v => 0.8 * Math.exp(-Math.pow((v - M) / SD, 2) / 2) / (SD * Math.sqrt(2 * Math.PI)) / pk, 94, 126, { fill: Theme.a('blue', 0.16) });
              p.fn(Fh, { color: c.violet, width: 2.4 });
              [[0.03, 'P3'], [0.5, 'P50'], [0.97, 'P97']].forEach(([qq, lab]) => {
                const v = Qh(qq);
                p.seg(v, 0, v, qq, { color: c.gold, width: 1.2, dash: [4, 4], glow: false });
                p.dot(v, qq, { r: 3.5, color: c.gold, ring: 0 });
                p.label(lab + ' ' + U.fmt(v, 1), v, qq, { size: 10.5, color: c.gold, dx: qq > 0.9 ? -6 : 6, dy: qq > 0.9 ? 12 : -10, align: qq > 0.9 ? 'right' : 'left' });
              });
              p.vline(h, { color: c.accent, width: 1.2, dash: [5, 4] });
              p.dot(h, Fh(h), { r: 5, color: c.accent });
            },
          });
          p.handle({ get: () => [h, -0.02], color: 'accent', set: v => { h = Math.round(U.clamp(v, 95, 125) * 10) / 10; upd(); } });
          F.setCaption('数据：WHO Child Growth Standards，5 岁（60 个月）男孩身高的 L、M、S 参数（L = 1，即正态）。');
          const ro = W.readouts(fig);
          const rH = W.readout('身高', { parent: ro, color: 'accent' });
          const rF = W.readout('百分位 $100F(h)$', { parent: ro, color: 'violet' });
          const rZ = W.readout('离中位数几个标准差', { parent: ro });
          function upd() {
            rH.set(U.fmt(h, 1) + ' cm'); rF.set('P' + U.fmt(100 * Fh(h), 1)); rZ.set(U.fmt((h - M) / SD, 2));
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 交通："预计 3 分钟到" ================= */
      {
        id: 'eta', kind: 'world', tag: '交通', title: '"预计 3 分钟到"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          // 示意：等车时间对数正态，中位数 3 分钟
          let sig = 0.5;
          const Fw = x => (x <= 0 ? 0 : Phi(Math.log(x / 3) / sig));
          U.paras(text, [
            '叫车之后，屏幕上写着"预计 3 分钟到"。可司机什么时候到，是一个随机变量 $W$：路况、红灯、司机绕不绕路，都会让它变。App 只给了你**一个数**。',
            '一个数装不下一个分布。这里设"3 分钟"是**中位数**（示意的分布）：$F(3)=\\tfrac12$，有一半的时候你要等得更久。',
            '真正有用的是 $F$ 本身：赶时间的人关心 $P(W>5)=1-F(5)$；有的产品会给出一个区间，比如"3–6 分钟"，那其实是两个分位数。',
            '右边的滑块改分布的"散"的程度。中位数一直是 3 分钟，可 $P(W>5)$ 会变——只看那一个数，你看不出这一点。按"叫 100 次车"，{s|金色}台阶是模拟的经验分布。',
          ]);
          let seed = 3, sims = [];
          const F = W.figure(fig, { title: '等车时间 $W$ 的分布函数（示意）', legend: [['violet', '$F(x)$'], ['gold', '模拟'], ['accent', '超过 5 分钟']] });
          const p = new Plot(F.body, {
            xmin: -0.5, xmax: 12.5, ymin: -0.06, ymax: 1.1, height: 300, axes: true, grid: true, xlabel: '分钟', ylabel: 'F', ystep: 0.25, xstep: 2,
            draw(p) {
              const c = C();
              p.rect(5, Fw(5), 7.5, 1 - Fw(5), { fill: Theme.a('accent', 0.14), stroke: false });
              p.fn(Fw, { from: 0, to: 12.5, color: c.violet, width: 2.4 });
              if (sims.length) {
                const s = sims.slice().sort((a, b) => a - b), pts = [[0, 0]];
                s.forEach((t, i) => { pts.push([t, i / s.length]); pts.push([t, (i + 1) / s.length]); });
                pts.push([12.5, 1]);
                p.path(pts, { color: c.gold, width: 1.8, glow: false });
              }
              p.seg(3, 0, 3, 0.5, { color: c.ink2, width: 1, dash: [3, 3], glow: false });
              p.label('"3 分钟"', 3, 0.5, { size: 11, color: c.ink2, dx: -6, dy: -10, align: 'right' });
              p.seg(5, 0, 5, 1, { color: c.accent, width: 1.2, dash: [5, 4], glow: false });
            },
          });
          F.controls.append(W.slider({ label: '分散程度 $\\sigma$', min: 0.2, max: 0.9, step: 0.01, value: sig, onInput: v => { sig = v; sims = []; upd(); } }));
          F.controls.append(W.btn('叫 100 次车（模拟）', () => { const r = PR.rng(seed++); sims = U.range(100).map(() => 3 * Math.exp(sig * r.normal())); upd(); }, { small: true }));
          F.setCaption('$W$ 取对数后是正态（示意），中位数固定在 3 分钟；$\\sigma$ 越大，越容易等很久。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$F(3)$', { parent: ro, color: 'violet' });
          const r2 = W.readout('$P(W>5)=1-F(5)$', { parent: ro, color: 'accent' });
          const r3 = W.readout('九成的时候不超过', { parent: ro });
          function upd() {
            r1.set(f2(Fw(3))); r2.set(pct(1 - Fw(5), 1)); r3.set(U.fmt(3 * Math.exp(sig * 1.2816), 1) + ' 分钟');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用 · 精算：理赔额 ================= */
      {
        id: 'claims', kind: 'world', tag: '精算', title: '理赔额：一个跳加一段坡',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          let p0 = 0.85;
          const MEAN = 8000;
          const Fc = x => (x < 0 ? 0 : p0 + (1 - p0) * (1 - Math.exp(-x / MEAN)));
          U.paras(text, [
            '一份车险保单一年里的理赔额 $X$（元）：大多数车主一年都不出险，$X=0$；出了险，金额从几百到几万都有可能。',
            '这样的 $X$ 既不是骰子那样的台阶，也不是一道连续的坡：它在 0 处有一个**跳**，高度是 $P(X=0)$；之后是一段坡。只用"每个值的概率"描述不了那段坡，只用"密度"又描述不了那个跳——**分布函数照样适用**。',
            '右图是示意的参数：不出险的概率用滑块调，出险时的金额按平均 ' + PR.big(MEAN) + ' 元的指数分布（示意）。精算师定价、留准备金，要的正是 $F$ 的各个部分：跳有多高、尾有多长。',
          ]);
          let seed = 11, sims = [];
          const F = W.figure(fig, { title: '一年的理赔额（示意）', legend: [['violet', '$F(x)$'], ['gold', '模拟 1000 份保单']] });
          const p = new Plot(F.body, {
            xmin: -4000, xmax: 42000, ymin: -0.06, ymax: 1.1, height: 300, axes: true, grid: true, xlabel: '元', ylabel: 'F', ystep: 0.25, xstep: 10000, xfmt: v => wan(v),
            draw(p) {
              const c = C();
              drawCDF(p, Fc, [0], -4000, 42000);
              if (sims.length) {
                const s = sims.slice().sort((a, b) => a - b), pts = [[-4000, 0]];
                s.forEach((t, i) => { pts.push([t, i / s.length]); pts.push([t, (i + 1) / s.length]); });
                pts.push([42000, 1]);
                p.path(pts, { color: c.gold, width: 1.6, glow: false, alpha: 0.85 });
              }
              p.measure(1500, 0, 1500, p0, '', { color: c.accent });
              p.label('跳：P(X = 0)', 2200, p0 / 2, { size: 11, color: c.accent });
            },
          });
          F.controls.append(W.slider({ label: '不出险的概率', min: 0.5, max: 0.97, step: 0.01, value: p0, fmt: v => pct(v), onInput: v => { p0 = v; sims = []; upd(); } }));
          F.controls.append(W.btn('模拟 1000 份保单', () => { const r = PR.rng(seed++); sims = U.range(1000).map(() => (r() < p0 ? 0 : -MEAN * Math.log(1 - r()))); upd(); }, { small: true }));
          F.setCaption('0 处：实心点是 $F(0)=P(X\\le0)=P(X=0)$，空心点是 $F(0^-)=0$。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$F(0)=P(X=0)$', { parent: ro, color: 'violet' });
          const r2 = W.readout('$P(X>2\\text{万})$', { parent: ro, color: 'accent' });
          const r3 = W.readout('每份保单平均赔', { parent: ro });
          function upd() {
            r1.set(pct(Fc(0))); r2.set(pct(1 - Fc(20000), 1)); r3.set(PR.big(Math.round((1 - p0) * MEAN)) + ' 元');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 应用 · 地震学：古登堡—里克特定律 ================= */
      {
        id: 'quake', kind: 'world', tag: '地震学', title: '古登堡—里克特定律',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          // USGS 长期平均（每年）：5–5.9 级约 1319 次，6–6.9 约 134，7–7.9 约 15，8 级以上约 1
          const BIN = { 5: 1319, 6: 134, 7: 15, 8: 1 };
          const N = m => Object.keys(BIN).filter(k => +k >= m).reduce((s, k) => s + BIN[k], 0);
          const N5 = N(5);
          let b = 1;
          U.paras(text, [
            '1944 年，古登堡（Beno Gutenberg）与里克特（Charles Richter）研究加利福尼亚的地震记录，发现了一条简单的规律：震级每高 1 级，次数大约少到十分之一。',
            '美国地质调查局（USGS）的长期统计：全球每年 5 级以上的地震约 ' + PR.big(N5) + ' 次。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.variable.quake',
            label: '全球每年 **7 级以上**的地震，大约有几次？',
            min: 0, max: 300, step: 1, value: 100, fmt: v => Math.round(v) + ' 次', truth: N(7),
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: 'USGS 的长期平均：7–7.9 级约 15 次，8 级以上约 1 次，合计约 **' + N(7) + ' 次**，差不多是 5 级以上的 $1/100$——升两级，少到百分之一。' }),
          ]);
          U.paras(text, [
            '换成分布函数的语言：只看 $m_0=5$ 级以上的地震，震级 $M$ 的**尾**是',
            '$$P(M>m)=1-F(m)=10^{-b\\,(m-m_0)},\\qquad b\\approx1.$$',
            '右图纵轴用对数刻度，这条尾就是一条直线，斜率是 $-b$。{s|金点}是 USGS 的数。这样的尾比正态分布"厚"得多：特大地震虽然少，却远没有少到可以忽略。',
          ]);
          const F = W.figure(fig, { title: '每年 $\\ge m$ 级的地震次数（对数刻度）', legend: [['violet', '$N_0\\cdot10^{-b(m-5)}$'], ['gold', 'USGS 长期平均']] });
          const p = new Plot(F.body, {
            xmin: 4.6, xmax: 9.2, ymin: -0.7, ymax: 3.8, height: 290, axes: true, grid: true, xlabel: 'm', ylabel: '', xstep: 1, ystep: 1,
            yfmt: v => PR.big(Math.round(Math.pow(10, v))),
            draw(p) {
              const c = C(), lg = Math.log10(N5);
              p.fn(m => lg - b * (m - 5), { from: 5, to: 9.2, color: c.violet, width: 2.4 });
              [5, 6, 7, 8].forEach(m => { p.dot(m, Math.log10(N(m)), { r: 5, color: c.gold }); p.label(PR.big(N(m)), m, Math.log10(N(m)), { size: 11, mono: true, color: c.gold, dx: 9, dy: -10 }); });
            },
          });
          F.controls.append(W.slider({ label: '$b$ 值', min: 0.6, max: 1.4, step: 0.01, value: b, onInput: v => { b = v; upd(); } }));
          F.setCaption('数据：USGS"Earthquake Facts and Statistics"按震级段的年平均次数，这里累加成"≥ m 级"。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$1-F(7)=P(M>7)$', { parent: ro, color: 'violet' });
          const r2 = W.readout('预测：每年 ≥ 7 级', { parent: ro });
          const r3 = W.readout('预测：每年 ≥ 9 级', { parent: ro });
          function upd() {
            const t7 = Math.pow(10, -2 * b);
            r1.set(PR.pct(t7, 2)); r2.set(U.fmt(N5 * t7, 1) + ' 次'); r3.set('约 ' + U.fmt(1 / (N5 * Math.pow(10, -4 * b)), 0) + ' 年一次');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 工程：手机电池还能用多久 ================= */
      {
        id: 'battery', kind: 'world', tag: '工程', title: '手机电池还能用多久',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const K = 4, FULL = 12;   // 示意：满电平均能用 12 小时；伽马分布，形状参数 4
          let pc = 20;
          const mean = () => FULL * pc / 100;
          const Fb = t => { if (t <= 0) return 0; const lam = K / mean(), x = lam * t; let s = 0, term = 1; for (let i = 0; i < K; i++) { s += term; term *= x / (i + 1); } return 1 - Math.exp(-x) * s; };
          U.paras(text, [
            '电量剩 20%，手机说"还能用约 2 小时"。还能用多久，取决于你接下来怎么用：刷视频、导航、打游戏耗电快，待机耗电慢。剩余时间 $R$ 是一个随机变量。',
            '可靠性工程里，常把 $1-F(t)=P(R>t)$ 叫作**可靠度**（或生存函数）：到时刻 $t$ 还没坏的概率。"还能用 2 小时以上"的概率就是 $1-F(2)$。',
            '右图是一个**示意**的分布（不代表任何品牌）。拖滑块改剩余电量：分布整体伸缩，可"系统给的那个数"附近的不确定性一直都在。',
          ]);
          const F = W.figure(fig, { title: '剩余使用时间 $R$（示意）', legend: [['violet', '$F(t)$'], ['accent', '$1-F(2)$']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 8.3, ymin: -0.06, ymax: 1.1, height: 300, axes: true, grid: true, xlabel: '小时', ylabel: 'F', ystep: 0.25, xstep: 1,
            draw(p) {
              const c = C(), f2v = Fb(2);
              p.fn(Fb, { from: 0, to: 8.3, color: c.violet, width: 2.4 });
              p.seg(2, f2v, 2, 1, { color: c.accent, width: 3 });
              p.seg(2, 0, 2, f2v, { color: c.accent, width: 1, dash: [3, 3], glow: false });
              p.label('1 − F(2)', 2, (1 + f2v) / 2, { size: 11, color: c.accent, dx: 8 });
              p.dot(2, f2v, { r: 4.5, color: c.accent });
            },
          });
          F.controls.append(W.slider({ label: '剩余电量', min: 5, max: 60, step: 1, value: pc, fmt: v => v + '%', onInput: v => { pc = v; upd(); } }));
          F.setCaption('示意：满电平均能用 12 小时；剩余时间取伽马分布（形状参数 4），均值与电量成正比。');
          const ro = W.readouts(fig);
          const r1 = W.readout('中位数（系统会显示的"约"）', { parent: ro, color: 'violet' });
          const r2 = W.readout('$P(R>2\\text{ 小时})$', { parent: ro, color: 'accent' });
          const r3 = W.readout('最坏的一成：不到', { parent: ro });
          function upd() {
            r1.set(U.fmt(inv(Fb, 0.5, 0, 50), 1) + ' 小时'); r2.set(pct(1 - Fb(2), 1)); r3.set(U.fmt(inv(Fb, 0.1, 0, 50), 1) + ' 小时');
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用 · 计算机：从均匀到任意分布 ================= */
      {
        id: 'inverse', kind: 'world', tag: '计算机', title: '从均匀到任意分布',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '计算机里的随机数函数（比如 JavaScript 的 Math.random）只给出 $[0,1)$ 上（近似）均匀的数 $U$。要模拟等车时间、理赔额、点数和，怎么办？',
            '办法只有一行：**把 $U$ 放到纵轴上，水平走到 $F$ 的图像，再落到横轴上**——取 $X=F^{-1}(U)$（广义反函数）。',
          ]);
          W.keybox(text, { title: '逆变换抽样', tex: '\\{F^{-1}(U)\\le x\\}=\\{U\\le F(x)\\}\\ \\Longrightarrow\\ P\\big(F^{-1}(U)\\le x\\big)=F(x)', note: '等号用到了 $F$ 单调、右连续。于是：**任何满足三条性质的 $F$，都是某个随机变量的分布函数**——Ω 取 $[0,1]$，$P$ 取长度，$X$ 取 $F^{-1}$。' });
          U.paras(text, [
            '**终极问题**：玩具模型每写一个字，用的正是这个办法：把 59 个字的概率依次累加成一道台阶，抽一个均匀的 $u$，找台阶第一次超过 $u$ 的那个字。top-5 截断掉的字台阶高度为 0，永远不会被选中。',
          ]);
          const dice = k => (k < 2 || k > 12 ? 0 : (6 - Math.abs(k - 7)) / 36);
          const MODES = {
            exp: { label: '指数（等待时间）', a: -0.3, b: 5.3, jumps: [], F: x => (x < 0 ? 0 : 1 - Math.exp(-x)), Q: u => -Math.log(1 - u) },
            dice: { label: '点数和', a: 0.5, b: 13.5, jumps: U.range(11).map(k => k + 2), F: x => { let s = 0; for (let k = 2; k <= Math.floor(x + 1e-12); k++) s += dice(k); return s; }, Q: u => { let s = 0; for (let k = 2; k <= 12; k++) { s += dice(k); if (s >= u - 1e-12) return k; } return 12; } },
            light: { label: '等红灯（混合）', a: -8, b: 68, jumps: [0], F: x => (x < 0 ? 0 : x < 60 ? 0.5 + 0.5 * x / 60 : 1), Q: u => (u <= 0.5 ? 0 : 120 * (u - 0.5)) },
          };
          let mk = 'exp', seed = 5, r = PR.rng(seed), xs = [], last = null;
          const F = W.figure(fig, { title: '$X=F^{-1}(U)$', legend: [['violet', '$F$'], ['gold', '抽出的样本 · 经验分布'], ['blue', '$U$']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 5.3, ymin: -0.06, ymax: 1.1, height: 300, axes: true, grid: true, xlabel: 'x', ylabel: 'u', ystep: 0.25,
            draw(p) {
              const c = C(), M = MODES[mk];
              drawCDF(p, M.F, M.jumps, M.a, M.b);
              if (xs.length > 1) {
                const s = xs.slice().sort((a, b) => a - b), pts = [[M.a, 0]];
                s.forEach((t, i) => { pts.push([t, i / s.length]); pts.push([t, (i + 1) / s.length]); });
                pts.push([M.b, 1]);
                p.path(pts, { color: c.gold, width: 1.6, glow: false, alpha: 0.9 });
              }
              if (last) {
                const [u, x] = last;
                p.dot(M.a, u, { r: 5, color: c.blue });
                p.arrow(M.a, u, x, u, { color: c.blue, width: 1.6, head: 7 });
                p.arrow(x, u, x, 0, { color: c.gold, width: 1.6, head: 7 });
                p.dot(x, 0, { r: 5, color: c.gold });
              }
            },
          });
          const draw1 = n => { const M = MODES[mk]; for (let k = 0; k < n; k++) { const u = r(); last = [u, M.Q(u)]; xs.push(last[1]); } upd(); };
          F.controls.append(W.seg(Object.keys(MODES).map(k => ({ label: MODES[k].label, value: k })), { value: mk, onChange: v => { mk = v; xs = []; last = null; const M = MODES[v]; p.setView(M.a, M.b, -0.06, 1.1); upd(); } }));
          PR.simPanel(F.controls, { verb: '抽', steps: [1, 100, 1000], onStep: draw1, onReset: () => { xs = []; last = null; seed = PR.seed(); r = PR.rng(seed); upd(); } });
          F.setCaption('蓝点是均匀的 $U$，从纵轴出发；碰到 $F$ 的图像后落到横轴，就是 $X$。抽得越多，金色台阶越贴近 $F$。');
          const ro = W.readouts(fig);
          const r1 = W.readout('上一次', { parent: ro, color: 'gold' });
          const r2 = W.readout('已抽', { parent: ro });
          function upd() {
            r1.set(last ? tx('u=' + f3(last[0]) + '\\ \\to\\ x=' + U.fmt(last[1], 2)) : '—');
            r2.set(PR.big(xs.length) + ' 个');
            p.request();
          }
          upd();
        },
      },

      /* ================= 13 趣题：摄氏与华氏 ================= */
      {
        id: 'thermo', kind: 'puzzle', title: '摄氏与华氏',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const MU = 31, SG = 3;   // 示意：某城市 7 月正午气温
          const FX = x => Phi((x - MU) / SG);
          U.paras(text, [
            '同一天正午的气温，用摄氏度记是 $X$，用华氏度记是 $Y=1.8X+32$。它们是同一个 Ω 上的**两个**随机变量（示意：某城市七月正午，$X$ 的中位数 31°C）。',
            '$Y$ 的分布函数怎么由 $X$ 的得到？$Y\\le y$ 和 $X\\le\\tfrac{y-32}{1.8}$ 是**同一个事件**：',
            '$$F_Y(y)=P(1.8X+32\\le y)=F_X\\!\\Big(\\frac{y-32}{1.8}\\Big).$$',
            '所以 $F_Y$ 的图像就是 $F_X$ 的图像，只是横轴换了一套刻度——右图上下两排刻度，量的是同一条曲线。',
          ]);
          W.quiz(text, {
            q: '已知 $F_X(30)\\approx' + f2(FX(30)) + '$。那么 $F_Y(86)$ 约是多少？',
            options: ['$' + f2(FX(30)) + '$', '$' + f2(1 - FX(30)) + '$', '$0.86$', '条件不够'], answer: 0, cols: 2,
            explain: '$86=1.8\\times30+32$：$\\{Y\\le86\\}$ 与 $\\{X\\le30\\}$ 是同一个事件，概率当然一样。',
          });
          W.reveal(text, {
            label: '再想一步：要是函数是递减的呢？',
            text: [
              '设 $Z=40-X$（"离 40°C 还差几度"）。$Z\\le z$ 等于 $X\\ge40-z$，于是 $F_Z(z)=1-P(X<40-z)$。',
              '$X$ 是连续的（取单点的概率为 0），所以 $F_Z(z)=1-F_X(40-z)$：图像左右翻转、上下翻转。有跳的时候要小心——$P(X<a)$ 是左极限 $F(a^-)$，不是 $F(a)$。',
            ],
          });
          let x = 30;
          const F = W.figure(fig, { title: '一条曲线，两套刻度', legend: [['violet', '$F_X=F_Y$'], ['accent', '$x$ 与 $y=1.8x+32$']] });
          const p = new Plot(F.body, {
            xmin: 21, xmax: 41, ymin: -0.2, ymax: 1.18, height: 300, axes: false, grid: true, xstep: 2,
            draw(p) {
              const c = C();
              p.fn(FX, { from: 21, to: 41, color: c.violet, width: 2.4 });
              p.seg(21, 0, 41, 0, { color: c.axis, width: 1, glow: false });
              p.seg(21, 1.08, 41, 1.08, { color: c.axis, width: 1, glow: false });
              for (let v = 22; v <= 40; v += 2) p.label(String(v), v, 0, { size: 10.5, num: true, color: c.muted, align: 'center', dy: 11 });
              for (let f = 72; f <= 104; f += 4) { const v = (f - 32) / 1.8; p.seg(v, 1.065, v, 1.095, { color: c.axis, width: 1, glow: false }); p.label(String(f), v, 1.08, { size: 10.5, num: true, color: c.gold, align: 'center', dy: -10 }); }
              p.label('°C', 41, 0, { size: 11, color: c.muted, align: 'right', dy: 24 });
              p.label('°F', 41, 1.08, { size: 11, color: c.gold, align: 'right', dy: -22 });
              p.vline(x, { color: c.accent, width: 1.2, dash: [5, 4] });
              p.dot(x, FX(x), { r: 5, color: c.accent });
            },
          });
          p.handle({ get: () => [x, 0], color: 'accent', set: v => { x = Math.round(U.clamp(v, 22, 40) * 10) / 10; upd(); } });
          F.setCaption('下排刻度是摄氏度，上排是华氏度。拖朱点：两种读法给出同一个高度。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$x$（°C）', { parent: ro, color: 'accent' });
          const r2 = W.readout('$y$（°F）', { parent: ro, color: 'gold' });
          const r3 = W.readout('$F_X(x)=F_Y(y)$', { parent: ro, color: 'violet' });
          function upd() { r1.set(U.fmt(x, 1)); r2.set(U.fmt(1.8 * x + 32, 1)); r3.set(f3(FX(x))); p.request(); }
          upd();
        },
      },

      /* ================= 14 证明：好集合原理与右连续 ================= */
      {
        id: 'cdfproof', kind: 'proof', title: '好集合原理与 $F$ 的右连续',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '要证明什么', text: '定义只要求 $\\{X\\le x\\}$ 是事件，可我们想问 $P(X\\in B)$ 的 $B$ 多得多；分布函数的三条性质也还没证。两件事都靠前几章的工具。' });
          U.paras(text, ['**一、只检查 $\\{X\\le x\\}$ 就够了（"好集合原理"）。**']);
          W.steps(text, [
            '把"原像是事件"的数集收集起来：$\\mathcal G=\\{B\\subseteq\\mathbb R:\\ X^{-1}(B)\\in\\mathcal F\\}$。',
            '原像与集合运算可以交换：$X^{-1}(B^c)=\\big(X^{-1}(B)\\big)^c$，$X^{-1}\\big(\\bigcup B_n\\big)=\\bigcup X^{-1}(B_n)$。$\\mathcal F$ 对补、可数并封闭，所以 $\\mathcal G$ 也是——**$\\mathcal G$ 是一个 σ-代数**。',
            '已知每个 $(-\\infty,x]$ 都在 $\\mathcal G$ 里。由它们生成的最小 σ-代数叫**博雷尔 σ-代数**，它含所有区间、开集、闭集及其可数次运算的结果。$\\mathcal G$ 是包含这些半直线的 σ-代数，所以包含整个博雷尔 σ-代数：对每个博雷尔集 $B$，$\\{X\\in B\\}$ 都是事件。',
          ]);
          U.paras(text, ['**二、$F$ 的三条性质**（用第四章的连续性）。']);
          W.steps(text, [
            '单调：$x\\le y$ 时 $\\{X\\le x\\}\\subseteq\\{X\\le y\\}$，所以 $F(x)\\le F(y)$。',
            '右连续：取 $x_n\\downarrow x$，事件 $\\{X\\le x_n\\}$ 递减，交是 $\\{X\\le x\\}$（$X(\\omega)\\le x_n$ 对所有 $n$ 成立 ⇔ $X(\\omega)\\le x$）。由连续性，$F(x_n)\\to F(x)$。',
            '左极限：$\\{X\\le x-\\tfrac1n\\}$ 递增，并是 $\\{X<x\\}$——**不含** $\\{X=x\\}$。所以 $F(x^-)=P(X<x)$，跳的高度 $F(x)-F(x^-)=P(X=x)$。',
            '两端：$\\{X\\le n\\}\\uparrow\\{X<\\infty\\}=\\Omega$（$X$ 取实数值），所以 $F(n)\\to1$；$\\{X\\le-n\\}\\downarrow\\varnothing$，所以 $F(-n)\\to0$。若 $X$ 可以取 $\\infty$（比如 top-5 下的 $T$），极限就只是 $P(X<\\infty)$。',
          ], { onDone: () => ctx.award('w6-cdf') });
          W.qed(text);

          // 一个在 [0.4, 0.65) 上恒等于 1 的 X：F 在 1 处跳 0.25
          const Xw = w => (w < 0.4 ? 2.5 * w : w < 0.65 ? 1 : 1 + (w - 0.65) / 0.35);
          const Fx = x => (x < 0 ? 0 : x < 1 ? 0.4 * x : x < 2 ? 0.65 + 0.35 * (x - 1) : 1);
          const pre = c => (c < 0 ? 0 : c < 1 ? c / 2.5 : c < 2 ? 0.65 + 0.35 * (c - 1) : 1);    // {X ≤ c} = [0, pre(c)]
          const preLt = c => (c <= 1 ? Math.min(c, 1) / 2.5 : pre(c));                           // {X < c}
          let n = 3, side = 'right';
          const x0 = 1;
          const F = W.figure(fig, { title: '$\\{X\\le x\\pm\\tfrac1n\\}$ 逼近', legend: [['blue', '$X(\\omega)$'], ['accent', '原像'], ['violet', '$F$']] });
          const p = new Plot(F.body, {
            xmin: -0.08, xmax: 2.42, ymin: -0.42, ymax: 2.25, height: 310, axes: false, grid: false,
            draw(p) {
              const c = C(), h = 1 / n, cut = side === 'right' ? x0 + h : x0 - h;
              // 左半：Ω = [0,1] 上 X 的图像
              p.seg(0, 0, 1, 0, { color: c.blue, width: 2 });
              p.label('Ω', 0, -0.25, { size: 13, serif: true, color: c.blue });
              p.fn(Xw, { from: 0, to: 1, color: c.blue, width: 2.2 });
              p.seg(-0.02, cut, 1.02, cut, { color: c.accent, width: 1.2, dash: [5, 4], glow: false });
              p.seg(-0.02, x0, 1.02, x0, { color: Theme.a('ink2', 0.6), width: 1, dash: [2, 4], glow: false });
              p.label(side === 'right' ? 'x + 1/n' : 'x − 1/n', 1.02, cut, { size: 11, color: c.accent, dy: side === 'right' ? -9 : 9 });
              p.rect(0, -0.12, pre(cut), 0.08, { fill: Theme.a('accent', 0.45), stroke: false });
              p.rect(0, -0.2, side === 'right' ? pre(x0) : preLt(x0), 0.06, { fill: Theme.a('accent', 0.95), stroke: false });
              // 右半：F 的图像（x ∈ [−0.2, 2.2] 映到 [1.2, 2.4]）
              const mx = v => 1.3 + (v + 0.1) * 0.5;
              p.seg(mx(-0.1), 0, mx(2.2), 0, { color: c.axis, width: 1, glow: false });
              p.fn(t => { const v = (t - 1.3) / 0.5 - 0.1; return 2 * Fx(v); }, { from: mx(-0.1), to: mx(x0) - 1e-6, color: c.violet, width: 2.2 });
              p.fn(t => { const v = (t - 1.3) / 0.5 - 0.1; return 2 * Fx(v); }, { from: mx(x0), to: mx(2.2), color: c.violet, width: 2.2 });
              p.hole(mx(x0), 2 * 0.4, { color: c.violet, r: 3.5 });
              p.dot(mx(x0), 2 * 0.65, { color: c.violet, r: 3.8 });
              for (let k = 1; k <= 12; k++) { const v = side === 'right' ? x0 + 1 / k : x0 - 1 / k; if (v < -0.1) continue; p.dot(mx(v), 2 * Fx(v), { r: k === n ? 4.5 : 2.4, color: k === n ? c.accent : Theme.a('accent', 0.5), ring: 0, glow: false }); }
              p.label('F', mx(-0.1), 2.12, { size: 13, math: true, color: c.violet });
              p.label('x', mx(x0), -0.2, { size: 12, math: true, color: c.ink2, align: 'center' });
            },
          });
          F.controls.append(W.seg([{ label: '从右边：$x+\\tfrac1n$', value: 'right' }, { label: '从左边：$x-\\tfrac1n$', value: 'left' }], { value: side, onChange: v => { side = v; upd(); } }));
          F.controls.append(W.slider({ label: '$n$', min: 1, max: 40, step: 1, value: n, onInput: v => { n = v; upd(); } }));
          F.setCaption('$X$ 在一段区间上恒等于 $x=1$，所以 $P(X=1)=0.25$。浅朱色是 $\\{X\\le x\\pm\\tfrac1n\\}$，深朱色是它的极限。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$F(x\\pm\\tfrac1n)$', { parent: ro, color: 'accent' });
          const r2 = W.readout('极限', { parent: ro, color: 'violet' });
          function upd() {
            const h = 1 / n;
            r1.set(f3(side === 'right' ? Fx(x0 + h) : Fx(x0 - h)));
            r2.set(side === 'right' ? tx('F(1)=0.65') : tx('F(1^-)=P(X<1)=0.4'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 高观点：示性变量与可测 ================= */
      {
        id: 'nonmeas', kind: 'deep', title: '为什么必须可测',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '示性变量', text: '"写出来了没有"是一个是非题。把"是"记作 1、"否"记作 0，任何事件都变成了一个随机变量。' });
          W.keybox(text, {
            title: '示性变量',
            tex: '\\mathbf 1_A(\\omega)=\\begin{cases}1,&\\omega\\in A\\\\0,&\\omega\\notin A\\end{cases}\\qquad \\{\\mathbf 1_A\\le x\\}=\\begin{cases}\\varnothing,&x<0\\\\A^c,&0\\le x<1\\\\\\Omega,&x\\ge1\\end{cases}',
            note: '所以 $\\mathbf 1_A$ 是随机变量，**当且仅当** $A$ 是事件。$P(\\mathbf 1_A=1)=P(A)$；卷四会看到，许多复杂的计数都是示性变量之和。',
          });
          U.paras(text, [
            '右图 Ω 取 $[0,1]$、概率取长度。$A$ 是一段区间时，$\\mathbf 1_A$ 是一个方波，$P(\\mathbf 1_A\\le\\tfrac12)=P(A^c)$，一眼看出。',
            '$A$ 是全部有理数时，图像在 1 和 0 两层之间"处处跳"，画不清楚；可有理数是可数集，$P(A)=0$（下一章细讲），$\\mathbf 1_A$ 仍然是随机变量。',
            '$A$ 换成第三章的**维塔利集** $V$：它不可测，$P(V)$ 没有定义。于是 $P(\\mathbf 1_V\\le\\tfrac12)=P(V^c)$ 也没有定义——"这个数不超过 1/2 的概率是多少"成了一个**问不了**的问题。这就是定义里要加"可测"的原因。',
            '好在不可测的集合要靠选择公理才造得出来；能写下来的函数（连续的、分段的、它们的极限）都可测。**终极问题**：$\\mathbf 1_{\\{T<\\infty\\}}$ 就是"迟早写出"的示性变量，它的期望……留给卷四。',
          ]);
          let mode = 'int', a = 0.3, b = 0.7;
          const R = PR2.rationals(160);
          const VIT = (() => { const r = PR.rng(1905), out = []; for (let k = 0; k < 140; k++) out.push(r()); return out; })();
          const F = W.figure(fig, { title: '$\\mathbf 1_A$ 的图像', legend: [['blue', 'Ω = [0, 1]'], ['accent', '$A$ · $\\mathbf 1_A=1$']] });
          const p = new Plot(F.body, {
            xmin: -0.08, xmax: 1.08, ymin: -0.35, ymax: 1.35, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.seg(0, 0, 1, 0, { color: c.blue, width: 1.4, glow: false });
              p.seg(0, 1, 1, 1, { color: Theme.a('ink2', 0.25), width: 1, dash: [3, 4], glow: false });
              p.label('1', -0.03, 1, { size: 11, num: true, color: c.muted, align: 'right' });
              p.label('0', -0.03, 0, { size: 11, num: true, color: c.muted, align: 'right' });
              p.label('1/2', -0.03, 0.5, { size: 10, num: true, color: c.muted, align: 'right' });
              p.seg(0, 0.5, 1, 0.5, { color: Theme.a('green', 0.6), width: 1, dash: [5, 4], glow: false });
              if (mode === 'int') {
                p.seg(0, 0, a, 0, { color: c.blue, width: 2.4 });
                p.seg(a, 1, b, 1, { color: c.accent, width: 2.6 });
                p.seg(b, 0, 1, 0, { color: c.blue, width: 2.4 });
                p.rect(a, -0.2, b - a, 0.08, { fill: Theme.a('accent', 0.7), stroke: false });
              } else if (mode === 'rat') {
                p.seg(0, 0, 1, 0, { color: c.blue, width: 2.4 });
                R.forEach(q => p.dot(q.x, 1, { r: q.q < 6 ? 2.6 : 1.4, color: c.accent, ring: 0, glow: false }));
                R.forEach(q => p.dot(q.x, 0, { r: 1.6, color: c.panel, ring: 0, glow: false }));
              } else {
                VIT.forEach((v, k) => p.dot(v, k % 2 ? 1 : 0, { r: 1.8, color: k % 2 ? c.accent : c.blue, ring: 0, glow: false }));
                p.label('？', 0.5, 0.75, { size: 30, color: c.accent, align: 'center' });
                p.label('（示意：维塔利集画不出来）', 0.5, 1.22, { size: 11, color: c.muted, align: 'center' });
              }
            },
          });
          p.handle({ get: () => [a, -0.16], color: 'accent', hidden: () => mode !== 'int', set: x => { a = U.clamp(Math.round(x * 100) / 100, 0, b - 0.02); upd(); }, onEnd: () => ctx.award('w6-indicator') });
          p.handle({ get: () => [b, -0.16], color: 'accent', hidden: () => mode !== 'int', set: x => { b = U.clamp(Math.round(x * 100) / 100, a + 0.02, 1); upd(); }, onEnd: () => ctx.award('w6-indicator') });
          F.controls.append(W.seg([{ label: '一段区间', value: 'int' }, { label: '有理数', value: 'rat' }, { label: '维塔利集', value: 'vit' }], { value: mode, onChange: v => { mode = v; ctx.award('w6-indicator'); upd(); } }));
          F.setCaption('绿色虚线是高度 1/2：$\\{\\mathbf 1_A\\le\\tfrac12\\}$ 就是 $A$ 的补集。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$P(A)=P(\\mathbf 1_A=1)$', { parent: ro, color: 'accent' });
          const r2 = W.readout('$P(\\mathbf 1_A\\le\\tfrac12)$', { parent: ro, color: 'green' });
          const r3 = W.readout('$\\mathbf 1_A$ 是随机变量吗', { parent: ro });
          function upd() {
            if (mode === 'int') { r1.set(f2(b - a)); r2.set(f2(1 - b + a)); r3.set('是'); }
            else if (mode === 'rat') { r1.set('0'); r2.set('1'); r3.set('是（可数集）'); }
            else { r1.set('无定义'); r2.set('无定义'); r3.set('不是'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '随机变量练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：原像、分布函数的读法与性质、区间概率、换刻度，以及 top-k 下的 $T$。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const die = x => U.clamp(Math.floor(x + 1e-12), 0, 6) / 6;
          const QS = [
            { kind: 'num', pic: 'grid', q: '两颗骰子，$X$ = 较大的点数。事件 $\\{X\\le2\\}$ 里有几个结果？', ans: 4, tol: 1e-6, hint: '两颗都不超过 2。', ansTex: '4', sol: '$\\{X\\le2\\}=\\{(1,1),(1,2),(2,1),(2,2)\\}$：4 个结果，概率 $\\tfrac4{36}$。' },
            { kind: 'num', pic: 'die', q: '掷一颗骰子，$X$ 是点数。$F(3.5)=P(X\\le3.5)$ 是多少？（小数）', ans: 0.5, tol: 1e-3, hint: '不超过 3.5 的点数有哪几个？', ansTex: '\\tfrac36=0.5', sol: '1、2、3 三个点数：$F(3.5)=\\tfrac36=0.5$。在两个整数之间，$F$ 是平的。' },
            { kind: 'mc', pic: 'four', q: '右图四条曲线里，哪一条**能**作为某个随机变量的分布函数？', opts: ['A', 'B', 'C', 'D'], answer: 2, explain: 'A 有一段下降（不单调）；B 最高只到 0.8（$x\\to\\infty$ 时不趋于 1）；D 在跳点取了下面的值（不右连续）。C 三条都满足。' },
            { kind: 'num', pic: 'exp', q: '$F(x)=1-e^{-x}$（$x\\ge0$）。$P(1<X\\le2)$ 是多少？（保留三位小数）', ans: Math.exp(-1) - Math.exp(-2), tol: 0.002, hint: '$P(a<X\\le b)=F(b)-F(a)$。', ansTex: 'e^{-1}-e^{-2}\\approx0.233', sol: '$F(2)-F(1)=(1-e^{-2})-(1-e^{-1})=e^{-1}-e^{-2}\\approx0.233$。' },
            { kind: 'mc', pic: 'thermo', q: '$X$ 是摄氏气温，$Y=1.8X+32$。已知 $F_X(20)=0.3$。$F_Y(68)=$ ？', opts: ['$0.3$', '$0.7$', '$0.68$', '条件不够'], answer: 0, explain: '$1.8\\times20+32=68$，$\\{Y\\le68\\}=\\{X\\le20\\}$。' },
            { kind: 'mc', pic: 'topk', q: '玩具模型改用 top-5 截断，"三"后面永远轮不到"体"。$\\lim_{n\\to\\infty}F_T(n)$ 是多少？', opts: ['$1$', '$0$', '$\\tfrac12$', '不存在'], answer: 1, explain: '$F_T(n)=P(T\\le n)=0$ 对每个 $n$ 都成立，极限是 $P(T<\\infty)=0$。$T$ 以概率 1 取 $\\infty$。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 1.1, ymin: -0.12, ymax: 1.1, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C(), qq = QS[qi];
              const box = (x0, y0, w, h, f, o = {}) => {   // 在小框里画一条 F
                p.rect(x0, y0, w, h, { color: Theme.a('ink2', 0.3), width: 1, glow: false });
                const segs = o.segs || [[0, 1]];
                segs.forEach(([a, b]) => p.fn(t => y0 + 0.08 * h + 0.84 * h * f((t - x0) / w), { from: x0 + a * w, to: x0 + b * w - 1e-6, color: c.violet, width: 2 }));
                (o.dots || []).forEach(([u, v, full]) => (full ? p.dot(x0 + u * w, y0 + 0.08 * h + 0.84 * h * v, { r: 3.5, color: c.violet }) : p.hole(x0 + u * w, y0 + 0.08 * h + 0.84 * h * v, { r: 3.5, color: c.violet })));
                p.seg(x0, y0 + 0.92 * h, x0 + w, y0 + 0.92 * h, { color: Theme.a('ink2', 0.25), width: 1, dash: [3, 3], glow: false });
                p.label(o.lab, x0 + 0.05 * w, y0 + 0.85 * h, { size: 13, color: shown && o.ok ? c.green : c.ink, weight: '700' });
              };
              if (qq.pic === 'grid') {
                for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
                  const hit = shown && Math.max(i, j) <= 2;
                  p.rect(0.1 + (i - 1) * 0.135, 0.02 + (j - 1) * 0.15, 0.12, 0.135, { fill: Theme.a(hit ? 'accent' : 'blue', hit ? 0.6 : 0.12), color: Theme.a('ink2', 0.3), width: 1, glow: false });
                  p.label(String(Math.max(i, j)), 0.16 + (i - 1) * 0.135, 0.09 + (j - 1) * 0.15, { size: 12, mono: true, color: c.ink, align: 'center' });
                }
              } else if (qq.pic === 'die' || qq.pic === 'exp') {
                const isD = qq.pic === 'die', X = t => (isD ? t * 7.5 - 0.5 : t * 4), Fq = t => (isD ? die(X(t)) : 1 - Math.exp(-X(t)));
                p.seg(0, 0, 1, 0, { color: c.axis, width: 1, glow: false });
                if (isD) U.range(7).forEach(k => p.fn(Fq, { from: (k + 0.5) / 7.5, to: Math.min(1, (k + 1.5) / 7.5) - 1e-6, color: c.violet, width: 2.2 }));
                else p.fn(Fq, { from: 0, to: 1, color: c.violet, width: 2.2 });
                if (isD) U.range(6).forEach(k => p.label(String(k + 1), (k + 1.5) / 7.5, -0.06, { size: 11, num: true, color: c.muted, align: 'center' }));
                else [0, 1, 2, 3].forEach(k => p.label(String(k), k / 4, -0.06, { size: 11, num: true, color: c.muted, align: 'center' }));
                if (shown) {
                  if (isD) { p.vline(4 / 7.5, { color: c.accent }); p.dot(4 / 7.5, 0.5, { r: 5, color: c.accent }); }
                  else { p.seg(0.27, 1 - Math.exp(-1), 0.27, 1 - Math.exp(-2), { color: c.accent, width: 4 }); p.vline(0.25, { color: c.accent }); p.vline(0.5, { color: c.accent }); }
                }
              } else if (qq.pic === 'four') {
                box(0.02, 0.55, 0.46, 0.42, t => (t < 0.5 ? 0.9 * t * 2 * 0.7 : 0.63 - 0.3 * (t - 0.5) + 1.73 * Math.max(0, t - 0.7)), { lab: 'A' });
                box(0.52, 0.55, 0.46, 0.42, t => 0.8 * (1 - Math.exp(-4 * t)), { lab: 'B' });
                box(0.02, 0.05, 0.46, 0.42, t => (t < 0.4 ? t : t < 0.7 ? 0.65 : 0.65 + (t - 0.7) * 1.1667), { lab: 'C', ok: true, segs: [[0, 0.4], [0.4, 1]], dots: [[0.4, 0.4, false], [0.4, 0.65, true]] });
                box(0.52, 0.05, 0.46, 0.42, t => (t < 0.4 ? t : t < 0.7 ? 0.65 : 0.65 + (t - 0.7) * 1.1667), { lab: 'D', segs: [[0, 0.4], [0.4, 1]], dots: [[0.4, 0.4, true], [0.4, 0.65, false]] });
              } else if (qq.pic === 'thermo') {
                p.fn(t => Phi((t * 30 - 5 - 20) / 5) * 0.85 + 0.05, { from: 0, to: 1, color: c.violet, width: 2.2 });
                p.seg(0, 0.05, 1, 0.05, { color: c.axis, width: 1, glow: false });
                p.label('20 °C = 68 °F', 25 / 30, 0, { size: 11, color: shown ? c.accent : c.muted, align: 'center' });
                if (shown) p.dot(25 / 30, Phi(0) * 0.85 + 0.05, { r: 5, color: c.accent });
              } else if (qq.pic === 'topk') {
                p.seg(0, 0.05, 1, 0.05, { color: c.axis, width: 1, glow: false });
                p.seg(0, 0.95, 1, 0.95, { color: Theme.a('ink2', 0.3), width: 1, dash: [3, 3], glow: false });
                p.seg(0, 0.05, 1, 0.05, { color: c.violet, width: 3 });
                p.label('F_T(n)，top-5', 0.02, 0.15, { size: 12, color: c.violet });
                p.label('1', -0.02, 0.95, { size: 11, num: true, color: c.muted, align: 'right' });
                p.label('n →', 0.98, -0.05, { size: 11, color: c.muted, align: 'right' });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'v6-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol, placeholder: '输入一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 $' + qq.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.opts, answer: qq.answer, cols: 2, explain: qq.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            shown = true; p.request();
            const qq = QS[i], els = [];
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '原像、分布函数和它的三条性质，已经用得很熟了。' : '记住三句话：随机变量是函数；$F(x)=P(X\\le x)$，跳的高度是单点的概率；$T$ 可能取 $\\infty$ 时，$F_T$ 的极限是 $P(T<\\infty)$。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：把结果变成数',
        render(body, ctx) {
          const o1 = { T: 1 }, S = survT(o1);
          Book.milestone(body, ctx, {
            text: [
              '模型第一次写出"三体"的时刻 $T$ 是一个**随机变量**：它是无穷输出组成的样本空间上的一个函数。$\\{T\\le n\\}$ 只看前 $n$ 个字，是有限多个柱集之并，所以它是事件、能问概率。',
              '它的分布函数 $F_T(n)=P(T\\le n)$ 可以由每一步的条件概率精确算出：玩具模型温度 1 时，中位数是 ' + PR.big(medianT(o1)) + ' 字，$F_T(40000)\\approx' + PR.pctTex(1 - S[40000], 1) + '$，并且一直爬向 1。',
              '换成 top-5 截断，$F_T\\equiv0$：$\\lim F_T(n)=P(T<\\infty)=0$。第六块拼图：**"迟早写得出"的概率，就是 $F_T$ 走到无穷远处的高度**。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v2'); },
            notes: [
              '**随机变量**：$X:\\Omega\\to\\mathbb R$，且每个 $\\{X\\le x\\}$ 都是事件（可测）。"随机"的是 $\\omega$，$X$ 是确定的规则。',
              '**原像**：$\\{X\\in B\\}=X^{-1}(B)$。无穷序列上，原像是许多柱集的并。',
              '**分布**：$P_X(B)=P(X\\in B)$，把概率搬到数轴上。同分布 ≠ 相等（第一颗与 7 − 第一颗）。',
              '**分布函数**：$F(x)=P(X\\le x)$；单调、右连续、两端 0 与 1。$P(a<X\\le b)=F(b)-F(a)$，跳的高度是 $P(X=x)$。台阶、坡、混合（等红灯、理赔额）都用它描述。',
              '**分位数**：$F^{-1}(q)=\\min\\{x:F(x)\\ge q\\}$。一分一段表、生长曲线的 P3/P50/P97（WHO 2006：5 岁男孩 101.2 / 110.0 / 118.7 cm）、"预计 3 分钟"。',
              '**尾**：$1-F$。古登堡—里克特（1944）：震级每高 1 级，次数约少到十分之一；电池的"可靠度" $P(R>t)$。',
              '**逆变换**：$X=F^{-1}(U)$ 的分布函数是 $F$；任何满足三条性质的 $F$ 都是某个随机变量的分布函数。玩具模型抽字用的就是它。',
              '**换刻度**：$Y=1.8X+32$ 时 $F_Y(y)=F_X\\big(\\tfrac{y-32}{1.8}\\big)$。',
              '**好集合原理**：$\\{B:X^{-1}(B)\\in\\mathcal F\\}$ 是 σ-代数，所以只需检查半直线。右连续来自概率的连续性。',
              '**示性变量** $\\mathbf 1_A$ 是随机变量 ⇔ $A$ 可测；维塔利集的示性变量连 $P(\\mathbf 1_V\\le\\tfrac12)$ 都问不了。',
            ],
            next: '下一章：概率为零。比特币私钥被别人随机撞上的概率，是 0 吗？有理数处处都有，往 [0, 1] 里随机取一个数，取到有理数的概率却恰好是 0。"概率为 1"不等于"一定"，"极小"也不等于"为零"。',
          });
        },
      },
    ],
  });
})();
