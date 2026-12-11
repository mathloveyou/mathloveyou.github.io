/* =========================================================
   《偶然》卷二 · 第五章 一次又一次（博雷尔—坎泰利引理）
   ---------------------------------------------------------
   幕表：
    1 robot      叙事              扫地机器人能回到充电座吗        （先猜 v2.borel.drone）
    2 bc1        讲解              概率加起来有限，就只发生有限次   → 卡 w5-bc1
    3 bc2        讲解              加起来无穷且独立，就无穷多次     → 卡 w5-bc2
    4 condbc     讲解              不独立也行（终极问题：玩具模型）  → 卡 w5-cond
    5 polya      案例 · 数学        醉汉与醉鸟（两节：一维与二维 · 三维）
      ＋ 长镜头「一维、二维、三维」插在 polya 之后（js/v2/films/f5-borel.js）
    7 records    应用 · 体育·气候   纪录会被打破无穷多次吗           （先猜 v2.borel.records）
    8 normal     应用 · 数论        几乎所有实数都是正规数
    9 jackpot    应用 · 彩票        一个人中两次头奖
   10 breach     应用 · 信息安全    泄露事件
   11 cramer     应用 · 数论        素数的"随机模型"
   12 drunkbird  悖论              三维里回不了家                   （先猜 v2.borel.visits）
   13 bcproof    证明              两条引理与条件下界版
   14 zeroone    高观点            0-1 律                           → 卡 w5-01
   15 quiz       挑战（3 星）       一次又一次（六题）
   16 milestone  收获              里程碑：无穷多次
   色彩：事件 A_n（出事、回到原点、写出目标）朱；理论概率与测度 蓝；模拟与读者的猜测 金；
         过去 / 已知的信息 绿；累计和、limsup 紫。
   规格见 ouran/VOLUME2.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P = md => el('p', { html: U.md(md) });
  const pct = (v, d) => PR.pct(v, d);
  const tx = s => U.tex(s);
  const SUP = s => String(s).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  /** 科学计数法的纯文本写法：1.5×10⁻⁸ */
  const sciTxt = (x, d = 1) => { if (!(x > 0)) return '0'; const e = Math.floor(Math.log10(x)); if (e >= -2 && e <= 4) return U.fmt(x, Math.max(0, 2 - e)); return U.fmt(x / Math.pow(10, e), d, { fixed: true }) + '×10' + SUP(e); };
  const dec = k => (k === 0 ? '1' : k === 1 ? '10' : '10' + SUP(k));
  const big = n => PR.big(Math.round(n));
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（存档恢复时直接接在后面） */
  function guessThen(parent, ctx, o, reveal) {
    let restored = false;
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, r) => { if (r) restored = true; else more(ctx, parent, reveal(v)); },
    }));
    if (restored) reveal(g.value).forEach(e => parent.appendChild(e));
    return g;
  }
  /** 对数横轴的刻度：在 x = k（即 10^k）处画竖线与标签 */
  function decadesX(p, k0, k1, o = {}) {
    const c = C();
    for (let k = k0; k <= k1; k++) {
      p.seg(k, p.v.ymin, k, p.v.ymax, { color: Theme.a('ink2', 0.12), width: 1, glow: false });
      p.labelPx(o.fmt ? o.fmt(k) : dec(k), p.X(k), p.H - 10, { size: 10.5, num: true, color: c.muted, align: 'center' });
    }
  }

  /* ---------- 随机游走（与 PR2.walk 同一规则：每步随机选一个坐标，±1） ---------- */
  /** 一群游走者，只记"第一次回到原点"的时刻；回来就停。advance(budget) 按步数预算推进 */
  function racer(dim, K, NMAX, seed) {
    const r = PR.rng(seed), pos = new Int32Array(K * dim);
    let alive = U.range(K), t = 0, back = 0;
    const retBy = new Float32Array(NMAX + 1);   // retBy[n]：前 n 步内已回来的比例
    return {
      dim, K, NMAX, get t() { return t; }, retBy, get back() { return back; },
      done: () => t >= NMAX || !alive.length,
      advance(budget) {
        while (budget > 0 && t < NMAX) {
          t++;
          const next = [];
          for (const w of alive) {
            const b = w * dim, k = Math.floor(r() * dim);
            pos[b + k] += r() < 0.5 ? -1 : 1;
            let home = true;
            for (let i = 0; i < dim; i++) if (pos[b + i] !== 0) { home = false; break; }
            if (home) back++; else next.push(w);
          }
          budget -= alive.length + 1;
          alive = next;
          retBy[t] = back / K;
          if (!alive.length) { for (let s = t + 1; s <= NMAX; s++) retBy[s] = 1; t = NMAX; }
        }
      },
    };
  }
  /** P(第 2n 步在原点)：一、二维精确（递推），三维精确到 n = 300，之后用渐近式 2(3/(4πn))^{3/2} */
  const U3 = (function () {
    let cache = null;
    return function () {
      if (cache) return cache;
      const NM = 300, lf = [0];
      for (let i = 1; i <= 2 * NM + 2; i++) lf[i] = lf[i - 1] + Math.log(i);
      const out = [1];
      for (let n = 1; n <= NM; n++) {
        let s = 0;
        for (let j = 0; j <= n; j++) for (let k = 0; k + j <= n; k++) s += Math.exp(2 * (lf[n] - lf[j] - lf[k] - lf[n - j - k]) - 2 * n * Math.log(3));
        out.push(Math.exp(lf[2 * n] - 2 * lf[n] - 2 * n * Math.log(2)) * s);
      }
      cache = out;
      return out;
    };
  })();
  /** u(d, n)：P(S_{2n} = 0)；n 可以很大 */
  function uAt(d, n) {
    if (n === 0) return 1;
    if (d === 3) { const t = U3(); return n < t.length ? t[n] : 2 * Math.pow(3 / (4 * Math.PI * n), 1.5); }
    // 一维 C(2n,n)/4^n：用对数伽马的斯特林近似，n ≥ 30 时足够准；小的直接算
    let u1;
    if (n < 60) { u1 = 1; for (let k = 1; k <= n; k++) u1 *= (2 * k - 1) / (2 * k); }
    else u1 = 1 / Math.sqrt(Math.PI * n) * (1 - 1 / (8 * n) + 1 / (128 * n * n));
    return d === 1 ? u1 : u1 * u1;
  }
  /** 部分和 Σ_{k=1}^{n} u(d, k)：按对数间隔取样，返回 [[log10(2n), 和]…] */
  function partialSums(d, maxSteps) {
    const out = [];
    let s = 0, k = 0, next = 1;
    const N = Math.floor(maxSteps / 2);
    while (k < N) {
      k++;
      s += uAt(d, k);
      if (k >= next || k === N) { out.push([Math.log10(2 * k), s]); next = Math.max(k + 1, Math.floor(k * 1.06)); }
    }
    return out;
  }
  const POLYA3 = 0.3405;            // 三维简单随机游走回到原点的概率（波利亚常数，约 0.340537）

  /* ---------- 玩具模型：查表抽样（比每次重算 softmax 快得多） ---------- */
  function lmTable(o) {
    const LM = PR2.toyLM, V = LM.V, cum = [];
    for (let p = -1; p < V; p++) {
      const pr = LM.probs(p, o), c = new Float64Array(V);
      let s = 0;
      for (let j = 0; j < V; j++) { s += pr[j]; c[j] = s; }
      cum.push(c);
    }
    return cum;
  }
  function lmNext(r, cum, prev) {
    const c = cum[prev + 1], u = r() * c[c.length - 1];
    let j = 0;
    while (j < c.length - 1 && u >= c[j]) j++;
    return j;
  }
  /** 不管上一个字是什么，接下来两个字恰好是"三体"的最小概率 */
  function cLow(o) {
    const LM = PR2.toyLM;
    let mn = 1;
    for (let p = -1; p < LM.V; p++) mn = Math.min(mn, LM.condProb('三体', o, p));
    return mn;
  }

  /* ---------- 孪生素数（筛到 10^6，第一次用到时才算） ---------- */
  const SIEVE = (function () {
    let s = null;
    return function () {
      if (s) return s;
      const N = 1000002, comp = new Uint8Array(N + 1);
      comp[0] = comp[1] = 1;
      for (let i = 2; i * i <= N; i++) if (!comp[i]) for (let j = i * i; j <= N; j += i) comp[j] = 1;
      s = comp;
      return s;
    };
  })();

  Book.card({ id: 'w5-bc1', chapter: 'borel', name: '博雷尔—坎泰利（一）', formula: '\\sum_n P(A_n)<\\infty\\ \\Rightarrow\\ P(A_n\\ \\text{i.o.})=0', desc: '概率加起来有限，事件以概率 1 只发生有限次。**不需要独立**：只用了次可加性和连续性。i.o. 是 infinitely often（无穷多次）。' });
  Book.card({ id: 'w5-bc2', chapter: 'borel', name: '博雷尔—坎泰利（二）', formula: 'A_n\\ \\text{独立},\\ \\sum_n P(A_n)=\\infty\\ \\Rightarrow\\ P(A_n\\ \\text{i.o.})=1', desc: '加起来无穷、并且相互独立，就以概率 1 发生无穷多次。独立不能省：$A_n$ 全是同一个事件 $A$ 时，和是无穷，$P(\\text{i.o.})=P(A)$。' });
  Book.card({ id: 'w5-cond', chapter: 'borel', name: '条件下界版', formula: 'P(A_{n}\\mid\\text{过去})\\ge c>0\\ \\Rightarrow\\ P(A_n\\ \\text{i.o.})=1', desc: '不要求独立：无论过去怎样，下一次的机会都不小于 $c$。连续 $k$ 次落空的概率 $\\le(1-c)^k\\to0$。大模型写字正是这种情形。' });
  Book.card({ id: 'w5-01', chapter: 'borel', name: '0-1 律', formula: 'A\\in\\bigcap_n\\sigma(X_n,X_{n+1},\\dots)\\ \\Rightarrow\\ P(A)\\in\\{0,1\\}', desc: '柯尔莫哥洛夫：独立序列的尾事件（改动有限项都不影响它是否发生），概率非 0 即 1。"无穷多次"就是尾事件。' });

  if (!document.getElementById('css-v2-borel')) {
    document.head.appendChild(el('style', { id: 'css-v2-borel', text: [
      '.b5-q .num-input { margin: .2em 0 .4em; }',
      '.b5-stream { font-family: var(--serif, "Noto Serif SC", serif); letter-spacing: .08em; }',
    ].join('\n') }));
  }

  Book.chapter({
    id: "borel",
    title: "一次又一次",
    subtitle: "博雷尔—坎泰利引理",
    blurb: "什么时候只发生有限次，什么时候发生无穷多次。",
    question: "扫地机器人在客厅里随机乱走，一定能回到充电座吗？**换成在楼道里乱飞的无人机呢？**",
    outro: "概率之和决定\"有限次\"还是\"无穷多次\"。下一章，我们把\"第几个字才写出来\"变成一个数。",
    scenes: [
      /* ================= 1 叙事：扫地机器人 ================= */
      {
        id: 'robot', kind: 'story', title: '扫地机器人能回到充电座吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2002 年，第一代 Roomba 扫地机器人上市。它不建地图：碰到障碍就随机换一个方向，再配合沿墙走、走螺旋。后来的型号才改用摄像头建图。',
            '把它简化成一道数学题：地板是一张无边的方格网，机器人每一步等可能地向东、南、西、北走一格，各步互不影响。充电座在起点。',
            '**它迟早会回到起点吗？会回来几次？**右图让它一直走下去，数一数它回到充电座的次数。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.borel.drone',
            label: '换成在楼里乱飞的无人机：每一步等可能地向东、南、西、北、上、下飞一格。它**迟早回到起点**的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => pct(v), truth: POLYA3,
          }, () => [
            P('记下了。平面上的答案是 1：迟早会回来，而且会回来无穷多次。空间里的答案在第五幕"醉汉与醉鸟"揭晓——它和平面上的不一样。'),
            P('同样是一直乱走，为什么维数会改变"回来几次"？这一章的工具是**博雷尔—坎泰利引理**：看一串事件的概率加起来，是有限还是无穷。'),
          ]);

          let seed = 2298, r = PR.rng(seed), pos = [0, 0], n = 0, back = 0, lastBack = 0, far = 0, flash = 0, R = 8;
          let cap = 4096, xs = new Int32Array(cap), ys = new Int32Array(cap);
          const MAX = 1000000;
          function push() {
            if (n + 1 >= cap) { cap *= 2; const a = new Int32Array(cap), b = new Int32Array(cap); a.set(xs); b.set(ys); xs = a; ys = b; }
            xs[n] = pos[0]; ys[n] = pos[1];
          }
          function walk(m) {
            m = Math.min(m, MAX - n);
            flash = 0;
            for (let i = 0; i < m; i++) {
              const k = Math.floor(r() * 2);
              pos[k] += r() < 0.5 ? -1 : 1;
              n++; push();
              const d = Math.max(Math.abs(pos[0]), Math.abs(pos[1]));
              if (d > far) far = d;
              if (pos[0] === 0 && pos[1] === 0) { back++; lastBack = n; if (m === 1) flash = 1; }
            }
            upd();
          }
          const F = W.figure(fig, { title: '方格地板上的随机游走', legend: [['gold', '走过的路'], ['blue', '充电座'], ['accent', '回到充电座']] });
          const p = new Plot(F.body, {
            xmin: -8, xmax: 8, ymin: -8, ymax: 8, equal: true, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C();
              const stride = Math.max(1, Math.ceil(n / 6000));
              p.px(g => {
                g.strokeStyle = Theme.a('gold', 0.5); g.lineWidth = n > 20000 ? 0.7 : 1.1; g.lineJoin = 'round';
                g.beginPath(); g.moveTo(p.X(0), p.Y(0));
                for (let i = stride - 1; i < n; i += stride) g.lineTo(p.X(xs[i]), p.Y(ys[i]));
                g.lineTo(p.X(pos[0]), p.Y(pos[1]));
                g.stroke();
              });
              p.dot(0, 0, { r: 7, color: c.blue });
              if (flash) p.circle(0, 0, R * 0.08, { color: c.accent, width: 2.4 });
              p.label('充电座', 0, 0, { dy: -17, align: 'center', size: 11, color: c.blue, bg: true });
              p.dot(pos[0], pos[1], { r: 4.5, color: c.gold });
            },
          });
          PR.simPanel(F.controls, {
            verb: '走', steps: [1, 100, 10000, 100000],
            onStep: m => walk(m),
            onReset: () => { seed = PR.seed(); r = PR.rng(seed); pos = [0, 0]; n = 0; back = 0; lastBack = 0; far = 0; flash = 0; upd(); },
          });
          F.setCaption('每一步随机选东南西北之一（示意模型，不是真实机器人的算法）。最多走 100 万步。');
          const ro = W.readouts(fig);
          const rN = W.readout('已走', { parent: ro, color: 'gold' });
          const rB = W.readout('回到充电座', { parent: ro, color: 'accent' });
          const rL = W.readout('最近一次回来', { parent: ro });
          const rF = W.readout('离起点最远（格）', { parent: ro });
          function upd() {
            R = Math.max(8, Math.ceil(far * 1.15));
            p.setView(-R, R, -R, R);
            rN.set(big(n) + ' 步'); rB.set(back + ' 次'); rL.set(lastBack ? '第 ' + big(lastBack) + ' 步' : '—'); rF.set(String(far));
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：BC1 ================= */
      {
        id: 'bc1', kind: 'lesson', title: '概率加起来有限，就只发生有限次',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '"回来无穷多次"本身是一个事件。判断它的概率，最简单的线索是把每一次的概率全加起来。' });
          U.paras(text, [
            '先把"无穷多次"写成集合（第四章的 $\\limsup A_n$）。$\\cE{\\{A_n\\ \\text{i.o.}\\}}$（i.o. = infinitely often）的意思是：无论从哪一天 $m$ 往后看，后面**总还有**某个 $A_n$ 发生：',
            '$$\\cE{\\{A_n\\ \\text{i.o.}\\}}=\\bigcap_{m\\ge1}\\ \\bigcup_{n\\ge m}\\cA{A_n}.$$',
            '例子：一台设备第 $n$ 天出故障的概率是 $1/n^2$（第一天必定出一次）。概率越来越小，但永远不是 0。它会出无穷多次故障吗？',
          ]);
          W.keybox(text, {
            title: '博雷尔—坎泰利引理（一）',
            tex: '\\sum_{n=1}^{\\infty}P(\\cA{A_n})<\\infty\\ \\Longrightarrow\\ P(\\cE{A_n\\ \\text{i.o.}})=0',
            note: '**不需要独立。**理由一行：$P(\\text{第 }m\\text{ 天以后还出事})\\le\\sum_{n\\ge m}P(A_n)$，收敛级数的尾巴趋于 0。完整证明在第十三幕。',
          });
          U.paras(text, [
            '$\\sum1/n^2=\\pi^2/6\\approx1.64$（欧拉），所以以概率 1 只出有限次故障。右图是 20 台设备各自的一万天；拖动{e|紫色}的竖线 $m$，看看"$m$ 之后还出事"的设备有几台，和尾巴之和比一比。',
          ]);
          W.quiz(text, {
            q: '第 $n$ 天出事的概率是 $2^{-n}$。出事会发生无穷多次吗？',
            options: ['以概率 1 只有有限次', '以概率 1 无穷多次', '要看是否独立'], answer: 0,
            explain: '$\\sum2^{-n}=1<\\infty$，由第一引理，以概率 1 只有有限次。这一条不管事件之间是否独立。',
            onResult: ok => { if (ok) ctx.award('w5-bc1'); },
          });

          const R = 20, NMAX = 10000;
          let s = 2, m = 30, seed = 1909, rows = [];
          const pr = () => U.range(NMAX + 1).map(k => (k === 0 ? 0 : Math.min(1, Math.pow(k, -s))));
          let probs = pr();
          function sim() {
            const r = PR.rng(seed);
            rows = U.range(R).map(() => { const ev = []; for (let k = 1; k <= NMAX; k++) if (r() < probs[k]) ev.push(k); return ev; });
          }
          sim();
          const zeta = () => { let t = 0; for (let k = 1; k <= NMAX; k++) t += probs[k]; return t + Math.pow(NMAX + 0.5, 1 - s) / (s - 1); };
          const tail = () => { let t = 0; for (let k = m; k <= NMAX; k++) t += probs[k]; return t + Math.pow(NMAX + 0.5, 1 - s) / (s - 1); };
          const F = W.figure(fig, { title: '20 台设备，各一万天', legend: [['accent', '出事'], ['violet', '第 m 天以后']] });
          const p = new Plot(F.body, {
            xmin: -0.15, xmax: 4.15, ymin: -2, ymax: R + 1.7, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C(), lm = Math.log10(m);
              p.rect(lm, -0.6, 4.15 - lm, R + 0.2, { fill: Theme.a('violet', 0.12), stroke: false });
              decadesX(p, 0, 4, { fmt: k => '第 ' + dec(k) + ' 天' });
              rows.forEach((ev, i) => {
                const y = R - 0.5 - i, late = ev.some(k => k >= m);
                p.seg(0, y, 4, y, { color: Theme.a(late ? 'accent' : 'ink2', late ? 0.35 : 0.12), width: 1, glow: false });
                ev.forEach(k => p.dot(Math.log10(k), y, { r: k >= m ? 4 : 3, color: k >= m ? c.accent : Theme.a('accent', 0.6), ring: 0, glow: false }));
              });
              p.seg(lm, -0.6, lm, R + 0.9, { color: c.violet, width: 2 });
            },
          });
          p.handle({ get: () => [Math.log10(m), R + 0.9], color: 'violet', set: x => { m = Math.round(Math.pow(10, U.clamp(x, 0, 3.9))); upd(); }, onEnd: () => ctx.award('w5-bc1') });
          const sS = W.slider({ label: '$P(A_n)=1/n^s$，$s$', min: 1.1, max: 3, step: 0.1, value: s, color: 'blue', onInput: v => { s = v; probs = pr(); sim(); upd(); } });
          const again = W.btn('再来一次', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sS, again);
          F.setCaption('横轴是对数刻度：第 1、10、100、1000 天等距。拖动顶上的{e|紫点}移动 $m$。');
          const ro = W.readouts(fig);
          const rZ = W.readout('$\\sum_{n\\ge1}P(A_n)$', { parent: ro, color: 'blue' });
          const rT = W.readout('尾巴 $\\sum_{n\\ge m}P(A_n)$', { parent: ro, color: 'violet' });
          const rL = W.readout('$m$ 之后还出事', { parent: ro, color: 'accent' });
          const rM = W.readout('$m$', { parent: ro });
          function upd() {
            rZ.set(U.fmt(zeta(), 3)); rT.set(U.fmt(tail(), 4));
            rL.set(rows.filter(ev => ev.some(k => k >= m)).length + ' / ' + R + ' 台');
            rM.set('第 ' + big(m) + ' 天');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：BC2 ================= */
      {
        id: 'bc2', kind: 'lesson', title: '加起来无穷且独立，就无穷多次',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第一引理只管"和有限"。和是无穷时，事件会不会发生无穷多次？还要再加一个条件：独立。' });
          U.paras(text, [
            '把故障概率换成 $1/n$：第 10 天 10%，第 1000 天 0.1%，同样越来越小。可调和级数 $1+\\tfrac12+\\tfrac13+\\cdots$ 是发散的，前 $n$ 项约等于 $\\ln n$。',
          ]);
          W.keybox(text, {
            title: '博雷尔—坎泰利引理（二）',
            tex: 'A_1,A_2,\\dots\\ \\text{相互独立},\\ \\sum_{n}P(\\cA{A_n})=\\infty\\ \\Longrightarrow\\ P(\\cE{A_n\\ \\text{i.o.}})=1',
            note: '两条引理合起来：**独立时**，"无穷多次"的概率非 0 即 1，由 $\\sum P(A_n)$ 是否有限决定。',
          });
          U.paras(text, [
            '右图是两串独立事件各走一百万天：{s|金色}是 $1/n$ 的累计次数，{a|朱色}是 $1/n^2$ 的。前者跟着 $\\ln n$ 一直往上爬，只是越来越慢；后者早早就停了。',
            '独立不能省。让每一个 $A_n$ 都是同一个事件 $A$（比如"第一次抛硬币是正面"）：$\\sum P(A_n)=\\sum\\tfrac12=\\infty$，可 $A$ 要么一开始就发生、从此每天都"发生"，要么永远不发生——$P(\\text{i.o.})=\\tfrac12$。',
          ]);
          W.quiz(text, {
            q: '相互独立的事件，$P(A_n)=\\dfrac{1}{n\\ln n}$（$n\\ge2$）。$A_n$ 发生无穷多次的概率是？',
            options: ['$0$', '$1$', '介于 0 和 1 之间'], answer: 1, cols: 3,
            explain: '$\\sum\\frac1{n\\ln n}$ 发散（和 $\\ln\\ln n$ 一样慢地趋于无穷），又独立：由第二引理，概率是 1。',
            onResult: ok => { if (ok) ctx.award('w5-bc2'); },
          });

          const NMAX = 1000000;
          let seed = 1917, N = NMAX, ev1 = [], ev2 = [];
          function sim() {
            const r = PR.rng(seed);
            ev1 = []; ev2 = [];
            for (let k = 1; k <= NMAX; k++) { if (r() < 1 / k) ev1.push(k); if (r() < 1 / (k * k)) ev2.push(k); }
          }
          sim();
          const H = n => { let h = 0; if (n < 1000) { for (let k = 1; k <= n; k++) h += 1 / k; return h; } return Math.log(n) + 0.5772156649 + 1 / (2 * n); };
          const Z2 = n => { let h = 0; if (n < 1000) { for (let k = 1; k <= n; k++) h += 1 / (k * k); return h; } return Math.PI * Math.PI / 6 - 1 / n + 1 / (2 * n * n); };
          const cnt = (ev, n) => { let lo = 0, hi = ev.length; while (lo < hi) { const md = (lo + hi) >> 1; if (ev[md] <= n) lo = md + 1; else hi = md; } return lo; };
          const F = W.figure(fig, { title: '累计发生了几次', legend: [['gold', '$P=1/n$'], ['accent', '$P=1/n^2$'], ['blue', '期望']] });
          const p = new Plot(F.body, {
            xmin: -0.2, xmax: 6.2, ymin: -2.2, ymax: 22, height: 310, axes: false, grid: false,
            draw(p) {
              const c = C(), lN = Math.log10(N);
              decadesX(p, 0, 6);
              for (let y = 0; y <= 20; y += 5) { p.seg(0, y, 6, y, { color: Theme.a('ink2', 0.1), width: 1, glow: false }); p.label(String(y), -0.05, y, { size: 10, num: true, color: c.muted, align: 'right' }); }
              const curve = f => { const pts = []; for (let x = 0; x <= lN + 1e-9; x += 0.02) pts.push([x, f(Math.pow(10, x))]); pts.push([lN, f(N)]); return pts; };
              p.path(curve(H), { color: c.blue, width: 1.6, dash: [6, 4] });
              p.path(curve(Z2), { color: c.blue, width: 1.6, dash: [2, 4] });
              const steps = (ev, col) => {
                const pts = [[0, 0]];
                let k = 0;
                for (const t of ev) { if (t > N) break; const x = Math.log10(t); pts.push([x, k]); k++; pts.push([x, k]); }
                pts.push([lN, k]);
                p.path(pts, { color: col, width: 2.2 });
              };
              steps(ev2, c.accent); steps(ev1, c.gold);
              p.label('ln n + 0.58', lN, H(N), { dx: -4, dy: -12, size: 10.5, mono: true, color: c.blue, align: 'right' });
              p.label('π²/6', lN, Z2(N), { dx: -4, dy: 12, size: 10.5, mono: true, color: c.blue, align: 'right' });
            },
          });
          const sN = W.slider({ label: '看到第 $N$ 天', min: 10, max: NMAX, log: true, value: N, fmt: v => big(v), onInput: v => { N = Math.round(v); upd(); } });
          const again = W.btn('再来一次', () => { seed = PR.seed(); sim(); upd(); ctx.award('w5-bc2'); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sN, again);
          F.setCaption('横轴是对数刻度。虚线是期望次数 $\\sum_{n\\le N}P(A_n)$：长虚线 $\\approx\\ln N+0.58$ 没有上限，短虚线停在 $\\pi^2/6$。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$1/n$：发生', { parent: ro, color: 'gold' });
          const r2 = W.readout('$1/n^2$：发生', { parent: ro, color: 'accent' });
          const r3 = W.readout('$1/n$ 最后一次', { parent: ro });
          const r4 = W.readout('期望 $\\sum_{n\\le N}1/n$', { parent: ro, color: 'blue' });
          function upd() {
            const k1 = cnt(ev1, N), k2 = cnt(ev2, N);
            r1.set(k1 + ' 次'); r2.set(k2 + ' 次'); r3.set('第 ' + big(ev1[k1 - 1]) + ' 天'); r4.set(U.fmt(H(N), 2));
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：条件下界版 ================= */
      {
        id: 'condbc', kind: 'lesson', title: '不独立也行',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const LM = PR2.toyLM;
          W.why(text, { text: '模型写下的字一个连着一个，下一个字的分布取决于上一个字：不独立，第二引理用不上。好在只要一个下界就够了。' });
          U.paras(text, [
            '回到终极问题。把玩具模型（示意，' + LM.V + ' 个字）的输出每两个字切成一段，$\\cA{A_k}$ = 第 $k$ 段恰好是"三体"。',
            '第 $k$ 段是不是"三体"，取决于第 $k-1$ 段的最后一个字：$A_k$ 之间并不独立。可温度 $T>0$ 时，无论前面写了什么，这一段写出"三体"的条件概率都**至少**是某个 $c>0$。',
          ]);
          W.keybox(text, {
            title: '博雷尔—坎泰利（条件下界版）',
            tex: 'P(\\cA{A_{k}}\\mid\\cB{\\text{前 }k-1\\text{ 段}})\\ge c>0\\ \\text{对所有 }k\\ \\Longrightarrow\\ P(\\cE{A_k\\ \\text{i.o.}})=1',
            note: '由乘法公式，从第 $m$ 段起连续 $j$ 段都落空的概率 $\\le(1-c)^j\\to0$；对每个 $m$ 都如此，所以"从某段以后再也不出现"的概率是 0。证明在第十三幕。',
          });
          const c1 = cLow({ T: 1 }), e1 = LM.eps({ T: 1 });
          U.paras(text, [
            '玩具模型在 $T=1$ 时，每个字的条件概率至少 $\\varepsilon\\approx' + PR.sci(e1, 1) + '$，所以 $c\\ge\\varepsilon^2$；直接对 ' + (LM.V + 1) + ' 种"上一个字"取最小，$c\\approx' + PR.sci(c1, 1) + '$。',
            '右图让它一直写。{s|金色}是写出"三体"的段数，{p|蓝色}虚线是保底的 $c\\times\\text{段数}$：期望次数至少是它，而它随段数无限增长。',
            '把采样换成"只在前 5 个字里抽"：模型里"三"后面的"体"不在前 5 名，$P(\\text{体}\\mid\\text{三})$ 恰好是 0，下界 $c=0$，引理不再适用——一次也写不出。这一点第七章、终章还会细看。',
          ]);

          const V = LM.V, i3 = LM.idx('三'), iT = LM.idx('体');
          let T = 1, mode = 'temp', seed = 2023, r, cum, prev = -1, blocks = 0, hits = 0, hitAt = [], pend = 0, recent = '', cl = c1;
          const opt = () => (mode === 'temp' ? { T } : { T, topK: 5 });
          function reset() { r = PR.rng(seed); cum = lmTable(opt()); cl = cLow(opt()); prev = -1; blocks = 0; hits = 0; hitAt = []; pend = 0; recent = ''; upd(); }
          const F = W.figure(fig, { title: '写下去，数"三体"', legend: [['gold', '写出"三体"的段数'], ['blue', '下界 c × 段数']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              const X1 = Math.max(10000, blocks), Y1 = Math.max(4, hits * 1.25, cl * X1 * 1.25);
              p.camera(-0.08 * X1, X1 * 1.04, -0.12 * Y1, Y1 * 1.22);
              for (let k = 0; k <= 4; k++) {
                const x = X1 * k / 4;
                p.seg(x, 0, x, Y1, { color: Theme.a('ink2', 0.1), width: 1, glow: false });
                p.label(sciTxt(x * 2) + ' 字', x, 0, { dy: 12, size: 10, num: true, color: c.muted, align: k === 0 ? 'left' : 'center' });
              }
              p.seg(0, 0, X1, 0, { color: c.axis, width: 1, glow: false });
              p.label(U.fmt(Y1, 0), 0, Y1, { dx: -4, size: 10, num: true, color: c.muted, align: 'right' });
              p.seg(0, 0, X1, cl * X1, { color: c.blue, width: 1.8, dash: [6, 4] });
              const pts = [[0, 0]];
              hitAt.forEach((b, k) => { pts.push([b, k]); pts.push([b, k + 1]); });
              pts.push([blocks, hits]);
              p.path(pts, { color: c.gold, width: 2.2 });
              if (recent) p.labelPx(recent, 14, 16, { size: 15, serif: true, color: Theme.a('ink', 0.8), base: 'top' });
            },
          });
          const sT = W.slider({ label: '温度 $T$', min: 0.5, max: 2, step: 0.1, value: T, color: 'blue', onInput: v => { T = v; reset(); } });
          const sg = W.seg([{ label: '温度采样', value: 'temp' }, { label: '只在前 5 个字里抽', value: 'k5' }], { value: mode, onChange: v => { mode = v; reset(); } });
          const row = el('div', { class: 'btn-row' },
            W.btn('写 2 万字', () => { pend += 10000; }, { small: true, kind: 'primary' }),
            W.btn('写 200 万字', () => { pend += 1000000; ctx.award('w5-cond'); }, { small: true }),
            W.btn('重置', () => { seed = PR.seed(); reset(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.controls.append(sT, sg, row);
          F.setCaption('每两个字一段，只数恰好落在一段里的"三体"。顶上是最近写下的字。');
          const ro = W.readouts(fig);
          const rW = W.readout('已写', { parent: ro, color: 'gold' });
          const rH = W.readout('"三体"段数', { parent: ro, color: 'accent' });
          const rC = W.readout('下界 $c$', { parent: ro, color: 'blue' });
          const rE = W.readout('$c\\times$段数', { parent: ro, color: 'blue' });
          function upd() {
            rW.set(big(blocks * 2) + ' 字'); rH.set(String(hits)); rC.set(cl > 0 ? sciTxt(cl, 2) : '0');
            rE.set(U.fmt(cl * blocks, cl * blocks < 10 ? 2 : 1));
            p.request();
          }
          U.loop(() => {
            if (pend <= 0) return;
            const m = Math.min(pend, 40000);
            let s = '';
            for (let i = 0; i < m; i++) {
              const a = lmNext(r, cum, prev), b = lmNext(r, cum, a);
              blocks++;
              if (a === i3 && b === iT) { hits++; hitAt.push(blocks); }
              prev = b;
              if (i >= m - 12) s += LM.vocab[a] + LM.vocab[b];
            }
            recent = s.slice(-24);
            pend -= m;
            upd();
          });
          reset();
          pend = 10000;
        },
      },

      /* ================= 5 案例：醉汉与醉鸟 ================= */
      {
        id: 'polya', kind: 'case', tag: '数学', title: '醉汉与醉鸟',
        render(body, ctx) {
          const K = 400, NMAX = 10000, BUDGET = 260000;
          /** 回来比例的曲线：横轴 log10(步数) */
          function curvePts(rc, upto) { const pts = []; let last = -1; for (let n = 1; n <= upto; n++) { const x = Math.log10(n); if (x - last < 0.004 && n < upto) continue; last = x; pts.push([x, rc.retBy[n]]); } return pts; }
          function frame(p, c, yLines) {
            decadesX(p, 0, 4, { fmt: k => dec(k) + ' 步' });
            [0, 0.5, 1].forEach(y => { p.seg(0, y, 4, y, { color: Theme.a('ink2', 0.1), width: 1, glow: false }); p.label(pct(y), -0.04, y, { size: 10, num: true, color: c.muted, align: 'right' }); });
            (yLines || []).forEach(([y, lab]) => { p.seg(0, y, 4, y, { color: c.blue, width: 1.4, dash: [6, 4] }); p.label(lab, 4, y, { dx: -2, dy: -10, size: 10.5, color: c.blue, align: 'right' }); });
          }
          /* ---- 第一节：一维与二维 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '1921 年，波利亚（George Pólya）在《数学年鉴》上发表了一篇关于"街道网中的随机游走"的论文。问题正是扫地机器人那一个：一直随机地走，能不能回到起点？',
            '他的回答：在一条直线上（一维）、在平面的方格网上（二维），**以概率 1 回到起点**；而且回来之后又是一个全新的开始，所以会回来无穷多次。',
            '右图放出 ' + K + ' 个一维和 ' + K + ' 个二维的游走者，记下每一个**第一次**回到起点的时刻。曲线是"前 $n$ 步之内已经回来"的比例。',
            '一维的曲线很快贴近 100%；二维的也在往上爬，只是慢得多——一万步时仍有四分之一以上没回来。"以概率 1"不等于"很快"。',
          ]);
          let A1 = racer(1, K, NMAX, 1921), A2 = racer(2, K, NMAX, 1922);
          const u1 = n => uAt(1, Math.floor(n / 2));           // P(前 n 步都没回来) = P(S_{2⌊n/2⌋}=0)
          const F1 = W.figure(s1.fig, { title: '前 $n$ 步之内回到起点的比例', legend: [['gold', '一维（模拟）'], ['accent', '二维（模拟）'], ['blue', '一维的精确值']] });
          const p1 = new Plot(F1.body, {
            xmin: -0.25, xmax: 4.1, ymin: -0.14, ymax: 1.08, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              frame(p, c);
              const th = []; for (let x = 0; x <= 4.0001; x += 0.02) { const n = Math.round(Math.pow(10, x)); th.push([x, 1 - u1(n)]); }
              p.path(th, { color: c.blue, width: 1.5, dash: [5, 4] });
              p.path(curvePts(A1, A1.t), { color: c.gold, width: 2.2 });
              p.path(curvePts(A2, A2.t), { color: c.accent, width: 2.2 });
            },
          });
          F1.controls.append(W.btn('重新放', () => { A1 = racer(1, K, NMAX, PR.seed()); A2 = racer(2, K, NMAX, PR.seed()); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F1.setCaption('一维的精确值：前 $2n$ 步都没回来的概率恰好等于 $P(S_{2n}=0)=\\binom{2n}{n}/4^n\\approx1/\\sqrt{\\pi n}$。');
          const ro1 = W.readouts(s1.fig);
          const q1 = W.readout('一维已回来', { parent: ro1, color: 'gold' });
          const q2 = W.readout('二维已回来', { parent: ro1, color: 'accent' });
          const q3 = W.readout('步数', { parent: ro1 });

          /* ---- 第二节：三维 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '到了空间里（三维），答案变了：回到起点的概率只有约 **' + pct(POLYA3, 1) + '**。剩下约三分之二的游走者，一次也不回来，越飘越远。',
            '据说角谷静夫这样概括波利亚的结果："醉汉总能回家，醉鸟却可能永远迷路。"',
            '右图放出 ' + K + ' 只"醉鸟"。曲线很快爬到三成多，然后几乎不动了；淡色的是上一节的二维，它还在慢慢往上爬。',
          ]);
          const g = Book.data().guesses && Book.data().guesses['v2.borel.drone'];
          s2.text.appendChild(W.callout(null, { kind: 'key', title: '揭晓：无人机', text: '迟早回到起点的概率约 ' + pct(POLYA3, 1) + '（波利亚常数 0.3405…）。' + (g && typeof g.v === 'number' ? '你在第一幕猜的是 ' + pct(g.v) + '。' : '第一幕的猜测可以在里程碑页对照。') }));
          U.paras(s2.text, [
            '而且一只醉鸟回来之后又是重新出发：至少回来两次的概率是 $0.34^2\\approx12\\%$，至少三次约 4%……回来无穷多次的概率是 0。为什么维数会改变这件事？第十二幕用第一引理给出答案。',
          ]);
          let A3 = racer(3, K, NMAX, 1923), drawn = false;
          const F2 = W.figure(s2.fig, { title: '三维：前 $n$ 步之内回到起点的比例', legend: [['accent', '三维（模拟）'], ['blue', '极限 0.3405']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.25, xmax: 4.1, ymin: -0.14, ymax: 1.08, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              frame(p, c, [[POLYA3, '0.3405']]);
              p.path(curvePts(A2, A2.t), { color: Theme.a('accent', 0.3), width: 1.4 });
              p.path(curvePts(A3, A3.t), { color: c.accent, width: 2.4 });
            },
          });
          F2.controls.append(W.btn('重新放', () => { A3 = racer(3, K, NMAX, PR.seed()); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F2.setCaption('每只鸟每一步随机选上下、左右、前后之一。回来就停下，只记第一次。');
          const ro2 = W.readouts(s2.fig);
          const q4 = W.readout('三维已回来', { parent: ro2, color: 'accent' });
          const q5 = W.readout('理论极限', { parent: ro2, color: 'blue' });
          const q6 = W.readout('步数', { parent: ro2 });
          q5.set(pct(POLYA3, 2));
          U.loop(() => {
            const live = [A1, A2, A3].filter(A => !A.done());
            if (!live.length && drawn) return;
            live.forEach(A => A.advance(BUDGET / live.length));
            drawn = !live.length;
            q1.set(pct(A1.retBy[A1.t] || 0, 1)); q2.set(pct(A2.retBy[A2.t] || 0, 1)); q3.set(big(Math.min(A1.t, A2.t)));
            q4.set(pct(A3.retBy[A3.t] || 0, 1)); q6.set(big(A3.t));
            p1.request(); p2.request();
          });
        },
      },

      /* ================= 7 应用：破纪录 ================= */
      {
        id: 'records', kind: 'world', tag: '体育·气候', title: '纪录会被打破无穷多次吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const H = n => { let h = 0; for (let k = 1; k <= n; k++) h += 1 / k; return h; };
          U.paras(text, [
            '一个气象站每年记下最高气温，一项比赛每年产生一个冠军成绩。假设每年的数值**独立同分布**、没有并列（理想化：没有变暖、也没有训练进步）。',
            '第 $n$ 年破纪录，就是这一年的数是前 $n$ 年里最大的。$n$ 个数里谁最大是等可能的，所以概率恰好是 $1/n$。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.borel.records', label: '这样的 **100 年**里，平均会破几次纪录（第一年算一次）？',
            min: 1, max: 50, step: 0.5, value: 20, fmt: v => U.fmt(v, 1) + ' 次', truth: H(100),
          }, v => [
            W.callout(null, { kind: 'key', title: '答案', text: '$1+\\tfrac12+\\cdots+\\tfrac1{100}\\approx' + U.fmt(H(100), 2) + '$ 次。' + (Math.abs(v - H(100)) < 1.5 ? '你猜得很准。' : '比很多人想的少得多：越往后越难破。') }),
            P('可 $\\sum1/n=\\infty$，而且可以证明"第 $n$ 年破纪录"这些事件**相互独立**（雷尼的定理）。由第二引理：纪录以概率 1 会被打破无穷多次——只是越来越稀，一千年也只有约 ' + U.fmt(H(1000), 1) + ' 次。'),
            P('现实里破纪录往往比 $1/n$ 更频繁：气候在变暖，运动员在进步，数值不再同分布。"破纪录太多"本身就是趋势的证据。'),
          ]);
          let N = 100, seed = 1, vals = [], avg = null, runs = 0;
          function sim() { const r = PR.rng(seed); vals = U.range(N).map(() => r()); }
          sim();
          const recIdx = () => { const out = []; let mx = -1; vals.forEach((v, i) => { if (v > mx) { mx = v; out.push(i); } }); return out; };
          const F = W.figure(fig, { title: '每年的成绩（独立同分布）', legend: [['gold', '每年的值'], ['accent', '纪录']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 101, ymin: -0.1, ymax: 1.08, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), rec = recIdx();
              p.camera(-N * 0.03, N * 1.03, -0.1, 1.08);
              p.seg(0, 0, N, 0, { color: c.axis, width: 1, glow: false });
              [1, Math.round(N / 2), N].forEach(k => p.label('第 ' + k + ' 年', k, 0, { dy: 12, size: 10, num: true, color: c.muted, align: 'center' }));
              vals.forEach((v, i) => p.dot(i + 1, v, { r: N > 300 ? 1.4 : 2.4, color: Theme.a('gold', 0.7), ring: 0, glow: false }));
              const pts = [];
              rec.forEach((i, k) => { if (k) pts.push([i + 1, vals[rec[k - 1]]]); pts.push([i + 1, vals[i]]); });
              pts.push([N, vals[rec[rec.length - 1]]]);
              p.path(pts, { color: c.accent, width: 1.8 });
              rec.forEach(i => p.dot(i + 1, vals[i], { r: 4.2, color: c.accent }));
            },
          });
          const sN = W.slider({ label: '年数 $N$', min: 10, max: 1000, step: 10, value: N, onInput: v => { N = v; avg = null; sim(); upd(); } });
          const row = el('div', { class: 'btn-row' },
            W.btn('再来 N 年', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'primary' }),
            W.btn('重复 10 000 次', () => {
              const r = PR.rng(PR.seed()); let tot = 0;
              for (let t = 0; t < 10000; t++) { let mx = -1; for (let i = 0; i < N; i++) { const v = r(); if (v > mx) { mx = v; tot++; } } }
              avg = tot / 10000; runs = 10000; upd();
            }, { small: true }));
          F.controls.append(sN, row);
          const ro = W.readouts(fig);
          const rR = W.readout('这一次破纪录', { parent: ro, color: 'accent' });
          const rA = W.readout('10 000 次的平均', { parent: ro, color: 'gold' });
          const rH = W.readout('理论 $\\sum_{n\\le N}1/n$', { parent: ro, color: 'blue' });
          const rL = W.readout('第 $N$ 年破纪录', { parent: ro, color: 'blue' });
          function upd() {
            rR.set(recIdx().length + ' 次'); rA.set(avg == null ? '—' : U.fmt(avg, 2)); rH.set(U.fmt(H(N), 2)); rL.set(pct(1 / N, 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用：正规数 ================= */
      {
        id: 'normal', kind: 'world', tag: '数论', title: '几乎所有实数都是正规数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一个实数叫**（十进制）正规数**，是说它的小数里 0 到 9 各占十分之一，任意两位数字组合各占百分之一，任意 $k$ 位组合各占 $10^{-k}$。',
            '1909 年，博雷尔在提出这一章两条引理雏形的同一篇论文里证明：在 [0, 1] 里随机取一个数，它以概率 1 是正规数。换句话说，不正规的数只占长度 0。',
            '可"几乎所有"并不意味着容易找到。1933 年，还是本科生的钱珀瑙恩（David Champernowne）构造出第一个明确的例子：把正整数依次写下去，$0.123456789101112\\ldots$。',
            '至于 $\\pi$、$\\sqrt2$、$e$ 是不是正规数，至今没有人证明。右图数一数几个数的前 $N$ 位。',
          ]);
          const NMAX = 100000;
          const cache = {};
          const SRC = {
            champ: { label: '钱珀瑙恩常数', make() { let s = ''; for (let k = 1; s.length < NMAX; k++) s += k; return s.slice(0, NMAX); } },
            rand: { label: '随机取的数', make() { const r = PR.rng(1909); let s = ''; for (let i = 0; i < NMAX; i++) s += Math.floor(r() * 10); return s; } },
            sev: { label: '$1/7$', make() { return '142857'.repeat(Math.ceil(NMAX / 6)).slice(0, NMAX); } },
            sparse: { label: '$0.1010010001\\ldots$', make() { let s = '', k = 1; while (s.length < NMAX) { s += '1' + '0'.repeat(k); k++; } return s.slice(0, NMAX); } },
          };
          let src = 'champ', N = 1000, blk = 1;
          const digits = () => (cache[src] = cache[src] || SRC[src].make());
          function freq() {
            const d = digits(), B = Math.pow(10, blk), f = new Float64Array(B);
            let tot = 0;
            for (let i = 0; i + blk <= N; i += blk) { const v = blk === 1 ? d.charCodeAt(i) - 48 : (d.charCodeAt(i) - 48) * 10 + d.charCodeAt(i + 1) - 48; f[v]++; tot++; }
            return Array.from(f, v => v / Math.max(1, tot));
          }
          const F = W.figure(fig, { title: '各组数字的频率', legend: [['gold', '前 $N$ 位里的频率'], ['blue', '正规数应有的 $10^{-k}$']] });
          const p = new Plot(F.body, {
            xmin: -0.8, xmax: 10, ymin: -0.03, ymax: 0.3, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), f = freq(), B = f.length, t = 1 / B;
              const ymax = Math.max(t * 2.2, Math.min(1, Math.max(...f) * 1.15));
              p.camera(-0.04 * B - 0.5, B, -ymax * 0.1, ymax);
              f.forEach((v, i) => p.rect(i + 0.1, 0, 0.8, v, { fill: Theme.a('gold', 0.75), stroke: false }));
              p.seg(0, t, B, t, { color: c.blue, width: 1.8, dash: [6, 4] });
              p.seg(0, 0, B, 0, { color: c.axis, width: 1, glow: false });
              if (B === 10) for (let i = 0; i < 10; i++) p.label(String(i), i + 0.5, 0, { dy: 11, size: 11, num: true, color: c.muted, align: 'center' });
              else [0, 25, 50, 75, 99].forEach(i => p.label(String(i).padStart(2, '0'), i + 0.5, 0, { dy: 11, size: 10, num: true, color: c.muted, align: 'center' }));
              p.label(digits().slice(0, 28) + '…', -0.04 * B - 0.5, ymax, { dx: 8, dy: 12, size: 12, mono: true, color: Theme.a('ink', 0.7) });
            },
          });
          const sg = W.seg(Object.keys(SRC).map(k => ({ label: SRC[k].label, value: k })), { value: src, onChange: v => { src = v; upd(); } });
          const sN = W.slider({ label: '前 $N$ 位', min: 10, max: NMAX, log: true, value: N, fmt: v => big(v), onInput: v => { N = Math.round(v); upd(); } });
          const sb = W.seg([{ label: '一位一组', value: 1 }, { label: '两位一组', value: 2 }], { value: blk, onChange: v => { blk = v; upd(); } });
          F.controls.append(sg, sN, sb);
          F.setCaption('"随机取的数"用的是带种子的伪随机数字。$1/7$ 只出现 1、2、4、5、7、8；最后一个几乎全是 0。');
          const ro = W.readouts(fig);
          const rD = W.readout('最大偏差', { parent: ro, color: 'gold' });
          const rM = W.readout('没出现过的组合', { parent: ro });
          function upd() {
            const f = freq(), t = 1 / f.length;
            rD.set(U.fmt(Math.max(...f.map(v => Math.abs(v - t))), 4)); rM.set(f.filter(v => v === 0).length + ' / ' + f.length);
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用：两次头奖 ================= */
      {
        id: 'jackpot', kind: 'world', tag: '彩票', title: '一个人中两次头奖',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1985 年 10 月和 1986 年 2 月，美国新泽西州的伊夫林·亚当斯（Evelyn Adams）两次中了州彩票的头奖。当时的报道说，这样的事概率只有"17 万亿分之一"。',
            '统计学家迪亚科尼斯（Persi Diaconis）与莫斯特勒（Frederick Mosteller）在 1989 年的论文《研究巧合的方法》里拿这件事举例：17 万亿分之一说的是"**这一个人**买两张票、两张都中"。可全美有千百万人常年买彩票，该问的是"**某个人**在某段时间里中两次"。普渡大学的统计学家估算，后者在四个月内就比 1/30 还大。',
            '他们把这叫作"真正的大数定律"：人足够多、时间足够长，极不可能的巧合必然会发生。用这一章的话说：只要每一年"有人中两次"的概率不随时间衰减，它就会发生无穷多次。',
            '右图是一个**示意模型**：每期头奖概率五百万分之一，每人每年买若干期。',
          ]);
          const p0 = 1 / 5e6;
          let k = 100, M = 1e7, Y = 10;
          function qPerson(n) {               // 一个人买 n 期，至少中两次
            const l0 = n * Math.log1p(-p0);
            let pm = Math.exp(l0 + Math.log(n) + Math.log(p0) - Math.log1p(-p0));   // j = 1
            let q = 0;
            for (let j = 2; j <= 12 && j <= n; j++) { pm = pm * (n - j + 1) / j * p0 / (1 - p0); q += pm; }
            return q;
          }
          const someone = (y) => { const q = qPerson(k * y); return -Math.expm1(M * Math.log1p(-q)); };
          const F = W.figure(fig, { title: '至少有一个人中过两次', legend: [['blue', '概率（示意模型）'], ['gold', '当前设定']] });
          const p = new Plot(F.body, {
            xmin: -2, xmax: 51, ymin: -0.12, ymax: 1.08, height: 280, axes: false, grid: false,
            draw(p) {
              const c = C();
              [0, 0.5, 1].forEach(y => { p.seg(0, y, 50, y, { color: Theme.a('ink2', 0.1), width: 1, glow: false }); p.label(pct(y), -0.5, y, { size: 10, num: true, color: c.muted, align: 'right' }); });
              [0, 10, 20, 30, 40, 50].forEach(x => p.label(x + ' 年', x, 0, { dy: 12, size: 10, num: true, color: c.muted, align: 'center' }));
              p.fn(y => someone(Math.max(y, 1e-6)), { from: 0, to: 50, color: c.blue, width: 2.2 });
              p.dot(Y, someone(Y), { r: 5.5, color: c.gold });
            },
          });
          const sk = W.slider({ label: '每人每年买几期', min: 1, max: 300, step: 1, value: k, onInput: v => { k = v; upd(); } });
          const sM = W.slider({ label: '买彩票的人数', min: 1e4, max: 1e8, log: true, value: M, fmt: v => (v < 1e8 - 1 ? U.fmt(v / 1e4, 0) + ' 万' : U.fmt(v / 1e8, 1) + ' 亿'), onInput: v => { M = v; upd(); } });
          const sY = W.slider({ label: '年数', min: 1, max: 50, step: 1, value: Y, color: 'gold', onInput: v => { Y = v; upd(); } });
          F.controls.append(sk, sM, sY);
          const ro = W.readouts(fig);
          const r1 = W.readout('某一个人中两次', { parent: ro });
          const r2 = W.readout('至少一个人', { parent: ro, color: 'blue' });
          const r3 = W.readout('期望人数', { parent: ro, color: 'gold' });
          function upd() { const q = qPerson(k * Y); r1.set(sciTxt(q)); r2.set(someone(Y) > 0.9995 ? '≈ 100%' : pct(someone(Y), 1)); r3.set(U.fmt(M * q, 2)); p.request(); }
          upd();
        },
      },

      /* ================= 10 应用：泄露事件 ================= */
      {
        id: 'breach', kind: 'world', tag: '信息安全', title: '泄露事件',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一家公司每年都可能遭遇一次数据泄露。设第 $n$ 年被攻破的概率是 $p_n$（**示意数字**，不是任何真实统计）。',
            '三条引理正好分出三种结局：如果防护进步得够快，$p_n$ 衰减得让 $\\sum p_n<\\infty$（比如 $0.3/n^2$），由第一引理，以概率 1 只会出有限次事，不管各年是否独立。',
            '如果 $p_n$ 只是缓慢下降（比如 $0.3/n$），各年又独立，和发散，由第二引理仍会无穷多次出事。',
            '最常见的情形是：攻击者和漏洞层出不穷，**无论过去怎样**，下一年被攻破的概率都不低于某个 $c$。这时什么独立性都不需要，由条件下界版：迟早会被攻破，而且一再被攻破。',
          ]);
          const R = 24, Y = 100;
          let a = 0, seed = 7, rows = [];
          const pn = n => 0.3 / Math.pow(n, a);
          function sim() { const r = PR.rng(seed); rows = U.range(R).map(() => { const ev = []; for (let n = 1; n <= Y; n++) if (r() < pn(n)) ev.push(n); return ev; }); }
          sim();
          const F = W.figure(fig, { title: '24 家公司的 100 年（示意）', legend: [['accent', '被攻破'], ['blue', '$p_n$']] });
          const p = new Plot(F.body, {
            xmin: -3, xmax: 101, ymin: -6, ymax: R + 0.4, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              rows.forEach((ev, i) => {
                const y = R - 0.5 - i;
                p.seg(1, y, Y, y, { color: Theme.a('ink2', 0.1), width: 1, glow: false });
                ev.forEach(n => p.rect(n - 0.45, y - 0.35, 0.9, 0.7, { fill: Theme.a('accent', 0.8), stroke: false }));
              });
              p.fn(n => -5.4 + 5 * pn(Math.max(1, n)) / 0.3, { from: 1, to: Y, color: c.blue, width: 2 });
              p.label('p_n', 0, -3, { size: 11, math: true, color: c.blue, align: 'right' });
              [1, 50, 100].forEach(n => p.label('第 ' + n + ' 年', n, -5.6, { dy: 10, size: 10, num: true, color: c.muted, align: 'center' }));
            },
          });
          const sa = W.slider({ label: '$p_n=0.3/n^{a}$，$a$', min: 0, max: 2, step: 0.1, value: a, color: 'blue', onInput: v => { a = v; sim(); upd(); } });
          F.controls.append(sa, W.btn('再来一次', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.setCaption('$a=0$：每年都是 30%，正是"有下界"的情形。$a>1$：概率之和有限。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$\\sum_{n\\le100}p_n$', { parent: ro, color: 'blue' });
          const r2 = W.readout('$\\sum_{n\\ge1}p_n$', { parent: ro, color: 'violet' });
          const r3 = W.readout('第 50 年以后还出事', { parent: ro, color: 'accent' });
          function upd() {
            let s = 0; for (let n = 1; n <= Y; n++) s += pn(n);
            r1.set(U.fmt(s, 2));
            r2.set(a > 1.001 ? '≈ ' + U.fmt(s + 0.3 * Math.pow(Y + 0.5, 1 - a) / (a - 1), 2) : '∞');
            r3.set(rows.filter(ev => ev.some(n => n > 50)).length + ' / ' + R + ' 家');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用：克拉默的素数模型 ================= */
      {
        id: 'cramer', kind: 'world', tag: '数论', title: '素数的"随机模型"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '素数没有一点随机性：一个数是不是素数，早就定好了。可它们的分布看起来很像随机撒下的点。1936 年，克拉默（Harald Cramér）在一篇讨论素数间隔的论文里提出一个模型：**把"$n$ 是素数"当成概率为 $1/\\ln n$ 的独立事件**。',
            '在这个模型里，$n$ 与 $n+2$ 同时"是素数"的概率约是 $1/\\ln^2 n$。只取互不重叠的数对，它们相互独立，而 $\\sum1/\\ln^2n=\\infty$：由第二引理，模型里的**孪生素数**以概率 1 有无穷多对。',
            '真实的孪生素数是否无穷多，至今仍是猜想；2013 年张益唐证明了：相差不超过 7000 万的素数对有无穷多。',
            '模型也有明显的毛病：按同样的算法，$n$ 与 $n+1$ 同时"是素数"也该有无穷多对，可两个相邻的数里总有一个是偶数。所以模型要修正：考虑整除性后，孪生素数的预测要乘上一个常数 $2C_2\\approx1.32$（哈代与李特尔伍德的猜想）。右图拿它和真实的数据比一比。',
          ]);
          const comp = SIEVE();
          let N = 100000;
          const pts = (() => {                // 按对数间隔记下：真实计数、模型期望
            const out = []; let tw = 0, ex = 0, next = 10;
            for (let n = 3; n + 2 <= 1000000; n++) {
              if (!comp[n] && !comp[n + 2]) tw++;
              ex += 1 / (Math.log(n) * Math.log(n + 2));
              if (n + 2 >= next) { out.push({ N: n + 2, tw, ex }); next = Math.ceil(next * 1.05); }
            }
            out.push({ N: 1000000, tw, ex });
            return out;
          })();
          const at = n => { let best = pts[0]; for (const q of pts) { if (q.N <= n) best = q; else break; } return best; };
          const C2 = 1.3203236;
          const F = W.figure(fig, { title: '不超过 $N$ 的孪生素数对（对数坐标）', legend: [['gold', '真实'], ['blue', '克拉默模型'], ['violet', '修正后 ×1.32']] });
          const p = new Plot(F.body, {
            xmin: 0.85, xmax: 6.15, ymin: -0.55, ymax: 4.2, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), lN = Math.log10(N);
              decadesX(p, 1, 6);
              for (let k = 0; k <= 4; k++) { p.seg(1, k, 6, k, { color: Theme.a('ink2', 0.1), width: 1, glow: false }); p.label(dec(k), 0.95, k, { size: 10, num: true, color: c.muted, align: 'right' }); }
              const L10 = v => Math.log10(Math.max(v, 0.3));
              p.path(pts.map(q => [Math.log10(q.N), L10(q.ex)]), { color: c.blue, width: 1.8, dash: [6, 4] });
              p.path(pts.map(q => [Math.log10(q.N), L10(q.ex * C2)]), { color: c.violet, width: 1.8, dash: [3, 4] });
              const real = pts.filter(q => q.tw > 0).map(q => [Math.log10(q.N), L10(q.tw)]);
              p.path(real, { color: c.gold, width: 2.4 });
              p.seg(lN, -0.5, lN, 4.2, { color: Theme.a('ink2', 0.5), width: 1, dash: [3, 3], glow: false });
              const q = at(N);
              p.dot(lN, L10(q.tw), { r: 4.5, color: c.gold });
            },
          });
          const sN = W.slider({ label: '$N$', min: 100, max: 1000000, log: true, value: N, fmt: v => big(v), onInput: v => { N = Math.round(v); upd(); } });
          F.controls.append(sN);
          F.setCaption('模型期望 $=\\sum_{n\\le N}\\dfrac{1}{\\ln n\\,\\ln(n+2)}$。真实计数由筛法数到一百万。');
          const ro = W.readouts(fig);
          const r1 = W.readout('真实的孪生素数对', { parent: ro, color: 'gold' });
          const r2 = W.readout('模型期望', { parent: ro, color: 'blue' });
          const r3 = W.readout('真实 / 模型', { parent: ro, color: 'violet' });
          function upd() { const q = at(N); r1.set(big(q.tw)); r2.set(U.fmt(q.ex, 1)); r3.set(U.fmt(q.tw / q.ex, 3)); p.request(); }
          upd();
        },
      },

      /* ================= 12 悖论：三维里回不了家 ================= */
      {
        id: 'drunkbird', kind: 'paradox', title: '三维里回不了家',
        render(body, ctx) {
          const s3 = partialSums(3, 2e6), sum3 = s3[s3.length - 1][1] + 2 * Math.pow(3 / (4 * Math.PI), 1.5) * 2 / Math.sqrt(1e6);
          /* ---- 第一节：先猜，再看 P(在原点) ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '同样是随机地走，平面上回家无穷多次，空间里却只有约 34% 的机会回家一次。多了一个方向，为什么差这么多？',
            '换个问法：设 $\\cA{A_n}$ = "第 $2n$ 步恰好在原点"。"回到原点无穷多次"就是 $\\cE{A_n\\ \\text{i.o.}}$。先算每个 $P(A_n)$，再看它们加起来是有限还是无穷。',
          ]);
          guessThen(s1.text, ctx, {
            id: 'v2.borel.visits', label: '一只三维的醉鸟永远飞下去，**平均**会回到原点几次（不算出发那一刻）？',
            min: 0, max: 5, step: 0.05, value: 1, fmt: v => U.fmt(v, 2) + ' 次', truth: sum3,
          }, v => [
            W.callout(null, { kind: 'key', title: '答案', text: '约 **' + U.fmt(sum3, 3) + '** 次：就是右图三维那条和的极限。平均连一次都不到。' }),
          ]);
          U.paras(s1.text, [
            '第 $2n$ 步回到原点，要求每个方向上来回的步数相等。数一数可得：一维 $P(A_n)\\approx\\dfrac{1}{\\sqrt{\\pi n}}$，二维约 $\\dfrac{1}{\\pi n}$，三维约 $2\\left(\\dfrac{3}{4\\pi n}\\right)^{3/2}$——**按 $n^{-d/2}$ 衰减**。',
            '右图是对数坐标：三条线的斜率分别是 $-\\tfrac12,-1,-\\tfrac32$。{s|金点}是 2 万个游走者模拟出的频率。',
          ]);
          const KW = 20000, T2 = 100;
          const sims = [1, 2, 3].map(d => ({ d, r: PR.rng(100 + d), pos: new Int16Array(KW * d), t: 0, f: [] }));
          const F1 = W.figure(s1.fig, { title: '$P(\\text{第 }2n\\text{ 步在原点})$（对数坐标）', legend: [['blue', '精确值'], ['gold', '模拟频率']] });
          const p1 = new Plot(F1.body, {
            xmin: -0.12, xmax: 2.1, ymin: -4.6, ymax: 0.2, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              decadesX(p, 0, 2, { fmt: k => dec(k) + ' 步' });
              for (let k = 0; k >= -4; k--) { p.seg(0, k, 2.1, k, { color: Theme.a('ink2', 0.1), width: 1, glow: false }); p.label(dec(k), -0.03, k, { size: 10, num: true, color: c.muted, align: 'right' }); }
              [1, 2, 3].forEach(d => {
                const pts = []; for (let n = 1; n <= 63; n++) pts.push([Math.log10(2 * n), Math.log10(uAt(d, n))]);
                p.path(pts, { color: c.blue, width: 1.8 });
                p.label(d + ' 维', Math.log10(126), Math.log10(uAt(d, 63)), { dx: 6, size: 11, color: c.blue });
              });
              sims.forEach(S => S.f.forEach((v, i) => { if (v > 0) p.dot(Math.log10(2 * (i + 1)), Math.log10(v), { r: 2.4, color: c.gold, ring: 0, glow: false }); }));
            },
          });
          F1.setCaption('一维 $\\binom{2n}{n}/4^n$；二维恰好是一维的平方；三维是一个两重和（$n>300$ 时用渐近式）。');
          U.loop(() => {
            let budget = 300000;
            for (const S of sims) {
              while (S.t < T2 && budget > 0) {
                S.t++;
                let home = 0;
                for (let w = 0; w < KW; w++) {
                  const b = w * S.d, k = Math.floor(S.r() * S.d);
                  S.pos[b + k] += S.r() < 0.5 ? -1 : 1;
                  if (S.t % 2 === 0) { let z = true; for (let i = 0; i < S.d; i++) if (S.pos[b + i]) { z = false; break; } if (z) home++; }
                }
                if (S.t % 2 === 0) S.f.push(home / KW);
                budget -= KW;
              }
            }
            p1.request();
            if (sims.every(S => S.t >= T2)) return false;
          });

          /* ---- 第二节：加起来 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '$\\sum n^{-1/2}$ 与 $\\sum n^{-1}$ 都发散，$\\sum n^{-3/2}$ 收敛。三维时 $\\sum P(A_n)\\approx' + U.fmt(sum3, 3) + '<\\infty$，由第一引理：**以概率 1 只回到原点有限次**。这里不需要任何独立性。',
            '一维、二维时和是无穷，可 $A_n$ 之间并不独立（这一步在原点，两步后在原点的机会就大），第二引理不能直接用。要用另一个事实：回到原点之后，游走"重新开始"，与过去无关（卷五细讲）。',
            '于是设 $q$ 是"至少回来一次"的概率，回来恰好 $k$ 次的概率是 $q^k(1-q)$，平均次数 $=\\dfrac{q}{1-q}$。平均次数又等于 $\\sum P(A_n)$（每个 $A_n$ 贡献它的概率）。所以',
            '$$q=\\frac{\\sum P(A_n)}{1+\\sum P(A_n)}.$$',
            '和是无穷 ⇒ $q=1$，必定回来，并且无穷多次；三维时 $q=\\dfrac{' + U.fmt(sum3, 4) + '}{1+' + U.fmt(sum3, 4) + '}\\approx' + U.fmt(sum3 / (1 + sum3), 4) + '$——正是波利亚的 0.3405。',
          ]);
          const curves = [1, 2, 3].map(d => partialSums(d, 2e6));
          let Nmax = 1e4;
          const F2 = W.figure(s2.fig, { title: '平均回到原点几次：$\\sum_{k\\le n}P(A_k)$', legend: [['violet', '累计和'], ['blue', '三维的极限']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 6.4, ymin: -1.45, ymax: 3.2, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), lN = Math.log10(Nmax);
              decadesX(p, 1, 6, { fmt: k => dec(k) + ' 步' });
              [-1, 0, 1, 2, 3].forEach(k => { p.seg(0.3, k, 6.2, k, { color: Theme.a('ink2', 0.1), width: 1, glow: false }); p.label(k === -1 ? '0.1' : dec(k), 0.25, k, { size: 10, num: true, color: c.muted, align: 'right' }); });
              p.seg(0.3, Math.log10(sum3), 6.2, Math.log10(sum3), { color: c.blue, width: 1.4, dash: [6, 4] });
              curves.forEach((cv, i) => {
                const pts = cv.filter(q => q[0] <= lN).map(q => [q[0], Math.log10(q[1])]);
                p.path(pts, { color: c.violet, width: 2.2 });
                const L = pts[pts.length - 1];
                p.label((i + 1) + ' 维：' + U.fmt(cv.filter(q => q[0] <= lN).slice(-1)[0][1], 2), L[0], L[1], { dx: 6, size: 11, color: c.violet });
              });
            },
          });
          F2.controls.append(W.slider({ label: '走到第 $n$ 步', min: 10, max: 2e6, log: true, value: Nmax, fmt: v => big(v), onInput: v => { Nmax = v; p2.request(); } }));
          F2.setCaption('纵轴是对数刻度。一维的和像 $\\sqrt n$ 一样涨，二维像 $\\ln n$ 一样慢慢涨，三维停在 ' + U.fmt(sum3, 3) + '。');
        },
      },

      /* ================= 13 证明 ================= */
      {
        id: 'bcproof', kind: 'proof', title: '两条引理与条件下界版',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '记 $\\cE{E}=\\{A_n\\ \\text{i.o.}\\}=\\bigcap_m B_m$，其中 $B_m=\\bigcup_{n\\ge m}A_n$ 是"第 $m$ 次以后还发生"。$B_m$ 随 $m$ 递减。',
            '**第一引理**（$\\sum P(A_n)<\\infty$ ⇒ $P(E)=0$）：',
          ]);
          W.steps(text, [
            '$E\\subseteq B_m$ 对每个 $m$ 成立，所以 $P(E)\\le P(B_m)$。',
            '可数次可加性（第三章）：$P(B_m)=P\\big(\\bigcup_{n\\ge m}A_n\\big)\\le\\sum_{n\\ge m}P(A_n)$。',
            '级数收敛，尾巴 $\\sum_{n\\ge m}P(A_n)\\to0$（$m\\to\\infty$）。所以 $P(E)\\le$ 任意小的数，$P(E)=0$。没有用到独立。',
          ]);
          W.qed(text);
          U.paras(text, ['**第二引理**（独立，$\\sum P(A_n)=\\infty$ ⇒ $P(E)=1$）：只需证每个 $P(\\bar B_m)=0$，即"第 $m$ 次以后一次也不发生"的概率是 0。']);
          W.steps(text, [
            '$\\bar B_m=\\bigcap_{n\\ge m}\\bar A_n$ 是递减事件 $\\bigcap_{n=m}^{M}\\bar A_n$（$M\\to\\infty$）的交。由连续性（第四章），$P(\\bar B_m)=\\lim_M P\\big(\\bigcap_{n=m}^{M}\\bar A_n\\big)$。',
            '独立：$P\\big(\\bigcap_{n=m}^{M}\\bar A_n\\big)=\\prod_{n=m}^{M}(1-P(A_n))$。',
            '用 $1-x\\le e^{-x}$（右上图）：乘积 $\\le\\exp\\big(-\\sum_{n=m}^{M}P(A_n)\\big)\\to e^{-\\infty}=0$。',
            '于是每个 $P(\\bar B_m)=0$；$\\bar E=\\bigcup_m\\bar B_m$ 是可数个零概率事件的并，$P(\\bar E)=0$，$P(E)=1$。',
          ]);
          W.qed(text);
          U.paras(text, ['**条件下界版**（$P(A_n\\mid A_1,\\dots,A_{n-1}\\text{ 的结果})\\ge c>0$ ⇒ $P(E)=1$）：同样只需证 $P\\big(\\bigcap_{n=m}^{M}\\bar A_n\\big)\\to0$。']);
          W.steps(text, [
            '乘法公式（卷一第五章）：$P\\big(\\bigcap_{n=m}^{M}\\bar A_n\\big)=P(\\bar A_m)\\,P(\\bar A_{m+1}\\mid\\bar A_m)\\cdots P\\big(\\bar A_M\\mid\\bar A_m\\cdots\\bar A_{M-1}\\big)$。',
            '每一个因子都是"给定过去，这一次没发生"：由假设，它 $\\le1-c$（对每一种过去都成立，所以对"过去落在 $\\bar A_m\\cap\\cdots$ 里"的平均也成立）。',
            '所以乘积 $\\le(1-c)^{M-m+1}\\to0$。其余同第二引理。独立性被"下界"代替了；终极问题里 $c\\ge\\varepsilon^L$。',
          ]);
          W.qed(text);

          /* 图一：1 − x ≤ e^{−x} */
          let x0 = 0.5;
          const F1 = W.figure(fig, { title: '$1-x\\le e^{-x}$', legend: [['gold', '$1-x$'], ['blue', '$e^{-x}$']] });
          const p1 = new Plot(F1.body, {
            xmin: -0.15, xmax: 2.1, ymin: -0.25, ymax: 1.15, height: 200, axes: true, grid: false, xstep: 0.5, ystep: 0.5, xlabel: 'x', ylabel: '',
            draw(p) {
              const c = C();
              p.fn(x => Math.exp(-x), { color: c.blue, width: 2.2 });
              p.fn(x => 1 - x, { color: c.gold, width: 2.2 });
              p.seg(x0, 1 - x0, x0, Math.exp(-x0), { color: c.accent, width: 2.2 });
            },
          });
          p1.handle({ get: () => [x0, 1 - x0], color: 'gold', set: x => { x0 = U.clamp(x, 0, 2); upd1(); } });
          const ro1 = W.readouts(fig);
          const a1 = W.readout('$1-x$', { parent: ro1, color: 'gold' });
          const a2 = W.readout('$e^{-x}$', { parent: ro1, color: 'blue' });
          function upd1() { a1.set(U.fmt(1 - x0, 3)); a2.set(U.fmt(Math.exp(-x0), 3)); p1.request(); }
          upd1();

          /* 图二：连乘趋于 0 */
          let seq = 'inv', m = 10;
          const SEQ = { inv: { label: '$1/n$', f: n => 1 / n }, sq: { label: '$1/n^2$', f: n => 1 / (n * n) }, c: { label: '下界 $c=0.05$', f: () => 0.05 } };
          const prod = M => { let q = 1; for (let n = m; n <= M; n++) q *= 1 - SEQ[seq].f(n); return q; };
          const F2 = W.figure(fig, { title: '$\\prod_{n=m}^{M}(1-p_n)$：之后一次也不发生', legend: [['violet', '乘积'], ['blue', '$\\exp(-\\sum p_n)$']] });
          const p2 = new Plot(F2.body, {
            xmin: 0.9, xmax: 4.1, ymin: -0.15, ymax: 1.1, height: 200, axes: false, grid: false,
            draw(p) {
              const c = C();
              decadesX(p, 1, 4, { fmt: k => 'M = ' + dec(k) });
              [0, 0.5, 1].forEach(y => p.seg(1, y, 4, y, { color: Theme.a('ink2', 0.1), width: 1, glow: false }));
              const pts = [], ex = [];
              let q = 1, s = 0, n = m;
              for (let x = 1; x <= 4.0001; x += 0.01) {
                const M = Math.round(Math.pow(10, x));
                while (n <= M) { const v = SEQ[seq].f(n); q *= 1 - v; s += v; n++; }
                if (M >= m) { pts.push([x, q]); ex.push([x, Math.exp(-s)]); }
              }
              p.path(ex, { color: c.blue, width: 1.6, dash: [5, 4] });
              p.path(pts, { color: c.violet, width: 2.4 });
            },
          });
          const sg = W.seg(Object.keys(SEQ).map(k => ({ label: SEQ[k].label, value: k })), { value: seq, onChange: v => { seq = v; upd2(); } });
          const sm = W.slider({ label: '从第 $m$ 次起', min: 2, max: 100, step: 1, value: m, onInput: v => { m = v; upd2(); } });
          F2.controls.append(sg, sm);
          const ro2 = W.readouts(fig);
          const b1 = W.readout('$M=10^4$ 时的乘积', { parent: ro2, color: 'violet' });
          function upd2() { b1.set(U.fmt(prod(10000), 4)); p2.request(); }
          upd2();
        },
      },

      /* ================= 14 高观点：0-1 律 ================= */
      {
        id: 'zeroone', kind: 'deep', title: '0-1 律',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第二引理说独立时"无穷多次"的概率不是 0 就是 1，从不取中间值。这不是巧合，背后是一条更一般的定律。' });
          U.paras(text, [
            '一个事件叫**尾事件**，是说改动序列的任意有限多项，都不影响它是否发生。"$A_n$ 发生无穷多次"是尾事件：前 100 次怎么改，后面还是无穷多次或有限次。"第一次抛出正面"不是。',
          ]);
          W.keybox(text, {
            title: '柯尔莫哥洛夫 0-1 律',
            tex: 'X_1,X_2,\\dots\\ \\text{相互独立},\\ \\cE{A}\\ \\text{是尾事件}\\ \\Longrightarrow\\ P(\\cE{A})=0\\ \\text{或}\\ 1',
            note: '直观：尾事件"独立于"任何有限多项，也就独立于它自己，$P(A)=P(A\\cap A)=P(A)^2$，只能是 0 或 1。（严格证明要用第二章的 σ-代数与卷四的工具，这里只陈述。）',
          });
          U.paras(text, [
            '例子："抛硬币的正面频率收敛"是尾事件，所以它的概率非 0 即 1（卷五的强大数定律说是 1，而且收敛到 $\\tfrac12$）。右图把前 $k$ 次全改成正面：曲线开头被抬高，可尾巴还是回到 $\\tfrac12$。',
            '0-1 律只说"非 0 即 1"，不说是哪一个；判断是哪一个，正是博雷尔—坎泰利这类工具的用处。',
          ]);
          W.quiz(text, {
            q: '独立地抛硬币无穷次。哪个是尾事件？',
            options: ['第 1 次是正面', '前 10 次至少 5 次正面', '"连续 10 次正面"出现无穷多次', '前 1000 次正面居多'], answer: 2, cols: 2,
            explain: '改动有限多次，"无穷多次出现连续 10 次正面"不受影响。由 0-1 律它的概率是 0 或 1；由第二引理（取互不重叠的 10 次一段）是 1。其余三个都只看前面有限多次，改动它们就能改变结果。',
            onResult: ok => { if (ok) ctx.award('w5-01'); },
          });
          const N = 5000;
          let k = 0, seed = 1933, bits;
          function sim() { const r = PR.rng(seed); bits = U.range(N).map(() => (r() < 0.5 ? 1 : 0)); }
          sim();
          const run = () => { const out = []; let s = 0; for (let i = 0; i < N; i++) { s += i < k ? 1 : bits[i]; out.push(s / (i + 1)); } return out; };
          const F = W.figure(fig, { title: '正面的频率（前 $k$ 次被改成正面）', legend: [['gold', '频率'], ['blue', '$\\tfrac12$'], ['accent', '被改动的部分']] });
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 3.8, ymin: -0.08, ymax: 1.08, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), ys = run();
              decadesX(p, 0, 3, { fmt: k2 => '第 ' + dec(k2) + ' 次' });
              [0, 0.5, 1].forEach(y => p.label(U.fmt(y, 1), -0.04, y, { size: 10, num: true, color: c.muted, align: 'right' }));
              if (k > 0) p.rect(0, -0.02, Math.log10(k), 1.04, { fill: Theme.a('accent', 0.14), stroke: false });
              p.seg(0, 0.5, 3.7, 0.5, { color: c.blue, width: 1.6, dash: [6, 4] });
              const pts = []; for (let i = 0; i < N; i += i < 100 ? 1 : 5) pts.push([Math.log10(i + 1), ys[i]]);
              pts.push([Math.log10(N), ys[N - 1]]);
              p.path(pts, { color: c.gold, width: 2 });
            },
          });
          const sk = W.slider({ label: '改写前 $k$ 次', min: 0, max: 500, step: 10, value: k, color: 'accent', onInput: v => { k = v; upd(); } });
          F.controls.append(sk, W.btn('再来一次', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const r1 = W.readout('第 1 次', { parent: ro, color: 'accent' });
          const r2 = W.readout('第 ' + big(N) + ' 次时的频率', { parent: ro, color: 'gold' });
          const r3 = W.readout('改动对它的影响', { parent: ro });
          function upd() {
            const ys = run();
            r1.set(k > 0 || bits[0] ? '正面' : '反面'); r2.set(U.fmt(ys[N - 1], 3));
            r3.set('≤ ' + U.fmt(k / N, 3) + '，n → ∞ 时 → 0');
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '一次又一次', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：两条引理、独立的必要、破纪录、条件下界、醉鸟。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const H1000 = (() => { let h = 0; for (let n = 1; n <= 1000; n++) h += 1 / n; return h; })();
          const QS = [
            { kind: 'mc', pic: n => 1 / (n * n * n), q: '$P(A_n)=1/n^3$，$A_n$ 之间的关系不知道。$P(A_n\\ \\text{i.o.})=$ ？', opts: ['$0$', '$1$', '不知道独立与否，无法判断'], answer: 0, explain: '$\\sum1/n^3<\\infty$，第一引理不需要独立：概率是 0。' },
            { kind: 'mc', pic: n => 1 / n, q: '$A_n$ 相互独立，$P(A_n)=1/n$。$P(A_n\\ \\text{i.o.})=$ ？', opts: ['$0$', '$1$', '$1/2$'], answer: 1, explain: '调和级数发散，又独立：第二引理给出 1。' },
            { kind: 'num', pic: () => 0.5, q: '每个 $A_n$ 都是同一个事件"第一次抛硬币是正面"。$P(A_n\\ \\text{i.o.})=$ ？', ans: 0.5, tol: 1e-6, hint: '$A_n$ 全一样：要么从头到尾都发生，要么从不发生。', ansTex: '\\tfrac12', sol: '$\\{A_n\\ \\text{i.o.}\\}=A$，概率 $\\tfrac12$。$\\sum P(A_n)=\\infty$，可不独立，第二引理不适用。' },
            { kind: 'num', pic: n => 1 / n, q: '独立同分布、没有并列时，**1000 年**里平均破几次纪录？（保留两位小数）', ans: H1000, tol: 0.02, hint: '第 $n$ 年破纪录的概率是 $1/n$；平均次数等于各年概率之和。', ansTex: '\\sum_{n=1}^{1000}\\tfrac1n\\approx' + U.fmt(H1000, 2), sol: '$1+\\tfrac12+\\cdots+\\tfrac1{1000}\\approx' + U.fmt(H1000, 2) + '$。' },
            { kind: 'num', pic: () => 0.01, q: '无论过去怎样，每一段写出目标的条件概率都至少 0.01。连续 500 段都没写出的概率**最多**是多少？', ans: Math.pow(0.99, 500), tol: 0.0003, hint: '乘法公式：每一段落空的条件概率 $\\le0.99$。', ansTex: '0.99^{500}\\approx' + U.fmt(Math.pow(0.99, 500), 4), sol: '$0.99^{500}\\approx' + U.fmt(Math.pow(0.99, 500), 4) + '$：连乘把它压向 0。' },
            { kind: 'mc', pic: n => 2 * Math.pow(3 / (4 * Math.PI * n), 1.5), q: '三维的醉鸟永远飞下去，回到原点的次数：', opts: ['以概率 1 是无穷多次', '以概率 1 是有限次', '有限还是无穷各占一半'], answer: 1, explain: '$\\sum P(\\text{第 }2n\\text{ 步在原点})\\approx0.516<\\infty$，第一引理：以概率 1 只有有限次（可能是 0 次）。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -1, xmax: 31, ymin: -0.12, ymax: 1.1, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), f = QS[qi].pic;
              let s = 0;
              for (let n = 1; n <= 30; n++) {
                const v = Math.min(1, f(n)); s += v;
                p.rect(n - 0.4, 0, 0.8, v, { fill: Theme.a('blue', 0.35), color: c.blue, width: 1, glow: false });
              }
              p.seg(0, 0, 30.6, 0, { color: c.axis, width: 1, glow: false });
              [1, 10, 20, 30].forEach(n => p.label('n=' + n, n, 0, { dy: 11, size: 10, num: true, color: c.muted, align: 'center' }));
              p.label('前 30 项之和 ≈ ' + U.fmt(s, 2), 30.5, 1.02, { size: 12, mono: true, color: shown ? c.violet : c.ink2, align: 'right' });
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          F.setCaption('柱子是 $P(A_n)$，$n=1,\\dots,30$。');
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'b5-q' });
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
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.opts, answer: qq.answer, explain: qq.explain, onResult: ok => finish(i, ok) });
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '有限次还是无穷多次，已经会判断了。' : '记住三句话：和有限 ⇒ 有限次；和无穷且独立 ⇒ 无穷多次；有下界 ⇒ 不要独立也无穷多次。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 16 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：无穷多次',
        render(body, ctx) {
          const c1 = cLow({ T: 1 });
          Book.milestone(body, ctx, {
            text: [
              '第四章说：只要每一段都有至少 $\\varepsilon^L$ 的机会，模型**迟早**会写出目标。这一章更进一步：它会写出**无穷多次**。',
              '模型写下的字并不独立，第二引理用不上；可条件下界版只要求"无论过去怎样，下一段的机会都不小于 $c$"。玩具模型在 $T=1$ 时 $c\\approx' + PR.sci(c1, 1) + '$，连续 $k$ 段都落空的概率 $\\le(1-c)^k\\to0$。',
              '第五块拼图：**有下界，就一次又一次**。下界一旦是 0（top-k 截断），这条路就断了。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v2'); },
            notes: [
              '**无穷多次**：$\\{A_n\\ \\text{i.o.}\\}=\\bigcap_m\\bigcup_{n\\ge m}A_n=\\limsup A_n$。',
              '**第一引理**：$\\sum P(A_n)<\\infty$ ⇒ 以概率 1 只有有限次。不需要独立（次可加 + 连续性）。例：$1/n^2$。',
              '**第二引理**：独立且 $\\sum P(A_n)=\\infty$ ⇒ 以概率 1 无穷多次（$1-x\\le e^{-x}$）。例：$1/n$。独立不能省。',
              '**条件下界版**：$P(A_n\\mid\\text{过去})\\ge c>0$ ⇒ 无穷多次；乘法公式连乘 $(1-c)^k\\to0$。大模型、泄露事件都属此类。',
              '**波利亚（1921）**：一维、二维随机游走以概率 1 回到起点、无穷多次；三维只有约 34%。$\\sum P(\\text{第 }2n\\text{ 步在原点})$ 在一、二维发散，三维约 0.516；回家概率 $=\\frac{S}{1+S}$。',
              '**破纪录**：第 $n$ 年的概率 $1/n$、相互独立：无穷多次，但 100 年里平均只有约 5.19 次。',
              '**正规数**：博雷尔 1909：几乎所有实数都是正规数；钱珀瑙恩 1933 年构造了一个。**克拉默 1936**：把素数当作随机事件，模型预测孪生素数无穷多（未证）。',
              '**真正的大数定律**（迪亚科尼斯、莫斯特勒 1989）：人足够多、时间足够长，极不可能的巧合必然发生。',
              '**0-1 律**：独立序列的尾事件，概率非 0 即 1。',
            ],
            next: '下一章：把结果变成数。"模型第一次写出\'三体\'是第几个字"是一个数，可要等它写了才知道——这样的"数"叫随机变量。它的分布长什么样？top-k 截断时，它的分布函数为什么永远到不了 1？',
          });
        },
      },
    ],
  });
})();
