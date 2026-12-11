/* =========================================================
   《偶然》卷二 · 第四章 一点一点逼近（概率的连续性）
   ---------------------------------------------------------
   幕表：
    1 rain        叙事               百年一遇，年年都有（先猜 v2.limit.flood；地点 × 年份的模拟）
    2 increasing  讲解               越来越大的事件（同心区域；百年一遇 · 第一个 6 在奇数次）→ 卡 w4-cont
      ＋ 长镜头「同心的区域」插在 increasing 之后（js/v2/films/f4-limit.js）
    4 eventually  讲解               迟早会发生（终极问题：玩具模型实际模拟 vs 精确值 vs 下界）→ 卡 w4-eventually
    5 limsup      讲解               无穷多次与从某时起总是（0/1 序列）→ 卡 w4-limsup
    6 ruin        悖论               和资本无限的赌场对赌（先猜 v2.limit.ruin）
    7 gacha       应用 · 游戏         迟早出货（先猜 v2.limit.gacha）
    8 uptime      应用 · 计算机       可用性 99.99%（不独立，但有下界）
    9 decay       应用 · 物理学       原子迟早衰变（碳-14）
   10 drift       应用 · 遗传学       中性突变迟早被固定或丢失（赖特—费希尔模型，示意）
   11 asteroid    应用 · 天文         小行星撞地球（NASA 公开的量级）
   12 seismic     应用 · 工程         50 年超越概率 10%（GB 18306—2015）
   13 allheads    趣题               无穷次全是正面
   14 contproof   证明               连续性定理
   15 finitely    高观点             只有有限可加会怎样（德菲内蒂；自然密度）
   16 quiz        挑战（3 星）        六道题
   17 milestone   收获               里程碑：lim
   色彩：事件 A（遇上暴雨、写出目标）朱；递增事件列、极限与累计 紫；理论 / 精确概率 蓝；
         模拟与读者的猜测 金；"第 m 步以后"的窗口、已知的信息 绿。
   规格见 ouran/VOLUME2.md 第六节。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P_ = md => el('p', { html: U.md(md) });
  const pct = (v, d) => PR.pct(v, d);
  const tx = s => U.tex(s);
  const SUP = s => String(s).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  /** 科学计数法的纯文本写法：1.5×10⁻⁸ */
  const sciTxt = (x, d = 1) => { if (!(x > 0)) return '0'; const e = Math.floor(Math.log10(x)); return U.fmt(x / Math.pow(10, e), d, { fixed: true }) + '×10' + SUP(e); };
  /** 大数的纯文本写法：一万以下照写，往上用科学计数法 */
  const bigTxt = x => (!isFinite(x) ? '∞' : x < 1e5 ? PR.big(Math.round(x)) : sciTxt(x, 1));
  /** 对数横轴的刻度：只在整数处写 1、10、100、1000、10⁴… */
  const logT = x => { const k = Math.round(x); if (Math.abs(x - k) > 1e-6 || k < 0) return ''; return k <= 3 ? String(Math.pow(10, k)) : '10' + SUP(k); };
  /** 1 − (1 − p)^n，数值稳定 */
  const atLeast = (p, n) => (p >= 1 ? (n > 0 ? 1 : 0) : -Math.expm1(n * Math.log1p(-p)));
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（存档恢复时直接接在后面） */
  function guessThen(parent, ctx, o, reveal) {
    let restored = false;
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, r) => { if (r) restored = true; else { more(ctx, parent, reveal(v, false)); } },
    }));
    if (restored || g.locked) reveal(g.value, true).forEach(e => parent.appendChild(e));
    return g;
  }

  /* ---------- 玩具语言模型（PR2.toyLM）：查表抽样、精确曲线 ---------- */
  const LM = PR2.toyLM, TGT = '三体';
  const LMC = {};
  /** 某个温度下的概率表与累积表（第 0 行是"开头"，第 i+1 行是上一个字为 i） */
  function lmModel(T) {
    const key = 'T' + T;
    if (LMC[key]) return LMC[key];
    const o = { T }, rows = [];
    for (let i = -1; i < LM.V; i++) rows.push(LM.probs(i, o));
    const cum = rows.map(p => { const c = new Float64Array(LM.V); let s = 0; p.forEach((v, j) => { s += v; c[j] = s; }); c[LM.V - 1] = 1; return c; });
    return (LMC[key] = { T, o, rows, cum, a: LM.idx(TGT[0]), b: LM.idx(TGT[1]), exact: null });
  }
  /** 从头写起，返回第一次写出"三体"的起始位置（字下标）；cap 个字内没写出返回 −1 */
  function lmFirst(r, M, cap) {
    let prev = -1;
    for (let t = 0; t < cap; t++) {
      const c = M.cum[prev + 1], u = r();
      let j = 0;
      while (c[j] <= u) j++;
      if (prev === M.a && j === M.b) return t - 1;
      prev = j;
    }
    return -1;
  }
  /** 精确值：P(前 m 个字之内写出"三体")，ms 升序。把"三→体"这一步拿掉得到 Q，再用 Q 的 2^k 次幂跳着乘。 */
  function lmExact(M, ms) {
    const V = LM.V;
    const mul = (A, B) => {
      const R = [];
      for (let i = 0; i < V; i++) {
        const Ai = A[i], Ri = new Float64Array(V);
        for (let k = 0; k < V; k++) { const x = Ai[k]; if (!x) continue; const Bk = B[k]; for (let j = 0; j < V; j++) Ri[j] += x * Bk[j]; }
        R.push(Ri);
      }
      return R;
    };
    const Q = [];
    for (let i = 0; i < V; i++) Q.push(Float64Array.from(M.rows[i + 1]));
    Q[M.a][M.b] = 0;
    const Pw = [Q];
    for (let k = 1; k < 34; k++) Pw.push(mul(Pw[k - 1], Pw[k - 1]));
    let v = Float64Array.from(M.rows[0]), cur = 1;
    return ms.map(m => {
      let d = m - cur, k = 0;
      while (d > 0) {
        if (d % 2) {
          const w = new Float64Array(V);
          for (let i = 0; i < V; i++) { const x = v[i]; if (!x) continue; const Pi = Pw[k][i]; for (let j = 0; j < V; j++) w[j] += x * Pi[j]; }
          v = w;
        }
        d = Math.floor(d / 2); k++;
      }
      cur = Math.max(cur, m);
      let s = 0; for (let i = 0; i < V; i++) s += v[i];
      return Math.max(0, 1 - s);
    });
  }
  /** 精确曲线（按段数 n 取对数等距的点；一段 = 2 个字） */
  function lmCurve(M) {
    if (M.exact) return M.exact;
    const xs = [];
    for (let e = 0; e <= 9.0001; e += 0.04) xs.push(e);
    const ns = xs.map(e => Math.max(1, Math.round(Math.pow(10, e))));
    const ys = lmExact(M, ns.map(n => 2 * n));
    return (M.exact = xs.map((x, i) => [x, ys[i]]));
  }

  /* ---------- 公平赌局：P(前 n 局之内输光 | 带 k 元) = 1 − P(−k < S_n ≤ k)（反射原理） ---------- */
  const LF = [0];
  for (let i = 1; i <= 1000; i++) LF.push(LF[i - 1] + Math.log(i));
  const lf = n => (n <= 1000 ? LF[n] : n * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI * n) + 1 / (12 * n) - 1 / (360 * n * n * n));
  const pS = (n, j) => ((n + j) % 2 !== 0 || Math.abs(j) > n ? 0 : Math.exp(lf(n) - lf((n + j) / 2) - lf((n - j) / 2) - n * Math.LN2));
  const ruinBy = (n, k) => { let s = 0; for (let j = -k + 1; j <= k; j++) s += pS(n, j); return U.clamp(1 - s, 0, 1); };

  /* ---------- 公式卡 ---------- */
  Book.card({ id: 'w4-cont', chapter: 'limit', name: '概率的连续性', formula: 'A_n\\uparrow A\\ \\Rightarrow\\ P(A)=\\lim_{n\\to\\infty}P(A_n)', desc: '递增事件列 $A_1\\subseteq A_2\\subseteq\\cdots$ 的并，概率等于 $P(A_n)$ 的极限；递减事件列的交也一样。证明只用可数可加：把递增的并拆成互不相交的"环"。' });
  Book.card({ id: 'w4-eventually', chapter: 'limit', name: '"迟早" = 可数并', formula: 'P\\Big(\\overline{\\textstyle\\bigcup_n A_n}\\Big)=\\lim_{n\\to\\infty}P(\\overline{A_n})\\le\\lim_{n\\to\\infty}(1-\\varepsilon^L)^n=0', desc: '"迟早写出"是"前 $n$ 段之内写出"（$A_n$）的并。无论前文如何，每段写出目标的条件概率至少 $\\varepsilon^L$，乘法公式给出 $P(\\overline{A_n})\\le(1-\\varepsilon^L)^n$，连续性把它推到"永远"。不需要独立。' });
  Book.card({ id: 'w4-limsup', chapter: 'limit', name: '上极限与下极限', formula: '\\limsup_n A_n=\\bigcap_{m}\\bigcup_{n\\ge m}A_n,\\quad \\liminf_n A_n=\\bigcup_{m}\\bigcap_{n\\ge m}A_n', desc: '$\\limsup A_n$：无穷多个 $A_n$ 发生（"第 $m$ 步以后还会发生"对每个 $m$ 都成立）；$\\liminf A_n$：从某时起每一步都发生。$\\liminf\\subseteq\\limsup$。' });

  if (!document.getElementById('css-v2-limit')) {
    document.head.appendChild(el('style', { id: 'css-v2-limit', text: [
      '.lim-q .num-input { margin: .2em 0 .4em; }',
    ].join('\n') }));
  }

  Book.chapter({
    id: "limit",
    title: "一点一点逼近",
    subtitle: "概率的连续性",
    blurb: "\"迟早会发生\"，是\"前 n 次之内发生\"的极限。",
    question: "\"百年一遇\"的暴雨，**为什么这几年好像年年都有？**",
    outro: "连续性让\"迟早\"可以算。可迟早发生一次之后，它会不会发生无穷多次？",
    scenes: [
      /* ================= 1 叙事：百年一遇，年年都有 ================= */
      {
        id: 'rain', kind: 'story', title: '百年一遇，年年都有',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2021 年 7 月 20 日 16 时到 17 时，郑州国家气象观测站一小时下了 201.9 毫米雨——中国大陆国家级气象站有记录以来最大的小时雨量。此前的纪录是 2002 年广东茂名的 168.3 毫米。',
            '"百年一遇""几十年一遇"的暴雨，这些年好像总在新闻里。可"百年一遇"，听上去应该一百年才轮到一次。',
            '水文和气象里，"百年一遇"（重现期 100 年）的意思是：在一个地点，**每一年**发生的概率是 $1/100$。它并不保证一百年里恰好一次。',
          ]);

          const MAXM = 1000, YRS = 100, p1 = 0.01;
          let M = 1, seed = 2021, ev = null, unlocked = false;
          function sim() {
            const r = PR.rng(seed);
            ev = new Uint8Array(MAXM * YRS);
            for (let i = 0; i < ev.length; i++) ev[i] = r() < p1 ? 1 : 0;
          }
          sim();
          const F = W.figure(fig, { title: '$M$ 个地点 × 100 年（示意）', legend: [['accent', '那一年遇上了'], ['gold', '有某处遇上的年份']] });
          const p = new Plot(F.body, {
            xmin: -1, xmax: 101, ymin: -0.13, ymax: 1.04, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.rect(0, 0, YRS, 1, { color: Theme.a(c.ink2, 0.4), width: 1, glow: false, fill: Theme.a(c.blue, 0.05) });
              if (!unlocked) { p.label('先锁定你的猜测', 50, 0.5, { align: 'center', size: 13, color: c.muted }); return; }
              const h = 1 / M;
              p.px(cx => {
                cx.fillStyle = c.accent;
                for (let i = 0; i < M; i++) for (let y = 0; y < YRS; y++) if (ev[i * YRS + y]) {
                  const x0 = p.X(y), x1 = p.X(y + 1), y0 = p.Y(1 - i * h), y1 = p.Y(1 - (i + 1) * h);
                  cx.fillRect(x0 + 0.5, y0, Math.max(1, x1 - x0 - 1), Math.max(1.2, y1 - y0 - (M <= 40 ? 1 : 0)));
                }
              });
              for (let y = 0; y < YRS; y++) {
                let any = false;
                for (let i = 0; i < M && !any; i++) if (ev[i * YRS + y]) any = true;
                if (any) p.rect(y + 0.08, -0.1, 0.84, 0.06, { fill: Theme.a(c.gold, 0.85), stroke: false });
              }
              p.label('第 1 年', 0, -0.07, { dx: -4, align: 'right', size: 10, color: c.muted });
              p.label('100', YRS, -0.07, { dx: 4, size: 10, num: true, color: c.muted });
            },
          });
          F.setCaption('每一行是一个地点，每一列是一年；每个地点每年遇上的概率是 1%，彼此互不相干（示意）。底下一排金色是"至少有一处遇上"的年份。');
          const sM = W.slider({ label: '地点数 $M$', min: 1, max: MAXM, log: true, value: M, fmt: v => String(Math.round(v)), onInput: v => { M = Math.max(1, Math.round(v)); upd(); } });
          const again = W.btn('再模拟一个世纪', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          const ro = W.readouts(fig);
          const rP = W.readout('100 年里至少遇上一次的地点', { parent: ro, color: 'accent' });
          const rY = W.readout('有某处遇上的年份', { parent: ro, color: 'gold' });
          const rT = W.readout('理论：某一年有某处遇上', { parent: ro, color: 'blue' });
          function upd() {
            if (!unlocked) { rP.set('—'); rY.set('—'); rT.set('—'); p.request(); return; }
            let places = 0, years = 0;
            for (let i = 0; i < M; i++) { let any = false; for (let y = 0; y < YRS; y++) if (ev[i * YRS + y]) { any = true; break; } if (any) places++; }
            for (let y = 0; y < YRS; y++) { for (let i = 0; i < M; i++) if (ev[i * YRS + y]) { years++; break; } }
            rP.set(places + ' / ' + M + (M > 1 ? '（' + pct(places / M, 0) + '）' : ''));
            rY.set(years + ' / 100');
            rT.set(pct(atLeast(p1, M), 1));
            p.request();
          }
          function unlock() { if (unlocked) return; unlocked = true; F.controls.append(sM, again); upd(); }
          guessThen(text, ctx, {
            id: 'v2.limit.flood', label: '设每年的概率都是 1%，年与年互不相干。**同一个地点**，100 年里至少遇上一次"百年一遇"的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => pct(v, 0), truth: atLeast(p1, 100),
          }, (v) => {
            unlock();
            return [
              P_('右图替你模拟：先看 $M=1$，一个地点的一百年；按"再模拟一个世纪"多看几遍。再把地点加多。'),
              W.callout(null, { kind: 'key', title: '算一算', text: '一个地点一百年里**一次也没遇上**：$0.99^{100}\\approx' + U.fmt(Math.pow(0.99, 100), 3) + '$。所以至少一次的概率是 $1-0.99^{100}\\approx' + PR.pctTex(atLeast(p1, 100), 1) + '$——既不是 100%，也不是一半。' + (Math.abs(v - atLeast(p1, 100)) < 0.06 ? '你猜得很准。' : '你猜的是 ' + pct(v, 0) + '。') }),
              P_('地点一多，就年年都有：同一年里 $M$ 个地点至少一处遇上，概率是 $1-0.99^M$。$M=100$ 时 ' + pct(atLeast(p1, 100), 0) + '，$M=500$ 时 ' + pct(atLeast(p1, 500), 1) + '。新闻里的"百年一遇"，来自全国许许多多的地点。'),
              P_('还有一个问题藏在里面。"前 $n$ 年之内至少一次"随 $n$ 增大，最后变成"{e|迟早}会遇上"。这个"迟早"的概率，该怎样由有限的 $n$ 推过去？这一章就讲这件事。'),
              W.callout(null, { kind: 'note', title: '示意模型', text: '真实的情形更复杂：相邻地点的雨彼此相关，气候变暖也在改变"一遇"本身的频率。这里只看最简单的模型。' }),
            ];
          });
          upd();
        },
      },

      /* ================= 2 讲解：越来越大的事件 ================= */
      {
        id: 'increasing', kind: 'lesson', title: '越来越大的事件',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '"迟早发生"是无穷多个"前 $n$ 年之内发生"的并，没法一个一个数完。需要一条规则：由有限的情形取极限，得到"永远"的答案。' });
          U.paras(text, [
            '回到一个地点。记 $\\cE{A_n}$ = "前 $n$ 年之内至少遇上一次"。前 3 年内遇上了，前 4 年内当然也遇上了：$A_1\\subseteq A_2\\subseteq\\cdots$。这样的一列叫**递增事件列**。',
            '它们的并 $A=\\bigcup_n A_n$ 是"迟早遇上"：只要在某一年遇上，从那一年起的 $A_n$ 就都发生了。',
            '每个 $P(A_n)=1-0.99^n$ 都会算，可 $A$ 不是其中任何一个。下面这条定理说：可以直接取极限。',
          ]);
          W.keybox(text, {
            title: '概率的连续性', tex: '\\cE{A_n}\\uparrow A\\ \\Rightarrow\\ P(A)=\\lim_{n\\to\\infty}P(\\cE{A_n});\\qquad B_n\\downarrow B\\ \\Rightarrow\\ P(B)=\\lim_{n\\to\\infty}P(B_n)',
            note: '$A_n\\uparrow A$：递增，并为 $A$。$B_n\\downarrow B$：递减（$B_1\\supseteq B_2\\supseteq\\cdots$），交为 $B$。证明在本章的证明幕，只用到可数可加。',
          });
          U.paras(text, [
            '所以 $P(\\text{迟早遇上})=\\lim(1-0.99^n)=1$。反过来，"永远遇不上"是递减事件 $\\overline{A_n}$ 的交，概率是 $\\lim 0.99^n=0$。',
            '极限不一定是 1。右图换成掷骰子：$A_n$ = "前 $n$ 次之内掷出了第一个 6，而且它出现在第奇数次"。前 $n$ 次里做到了，前 $n+1$ 次里当然也做到了——它也是递增的。',
          ]);
          W.quiz(text, {
            q: '掷骰子的那一列 $A_n$：$\\lim P(A_n)$ 是多少？',
            options: ['$\\tfrac12$', '$\\tfrac{6}{11}$', '$\\tfrac16$', '$1$'], answer: 1, cols: 4,
            explain: '第一个 6 恰在第 $k$ 次：$(5/6)^{k-1}/6$。对奇数 $k$ 求和（几何级数）：$\\tfrac{1/6}{1-25/36}=\\tfrac6{11}$。',
            onResult: () => ctx.award('w4-cont'),
          });

          const EX = {
            rain: { label: '百年一遇', f: n => atLeast(0.01, n), lim: 1, limTex: '1', name: '前 $n$ 年之内至少一次' },
            dice: { label: '第一个 6 在奇数次', f: n => (6 / 11) * (1 - Math.pow(25 / 36, Math.ceil(n / 2))), lim: 6 / 11, limTex: '\\tfrac6{11}', name: '前 $n$ 次之内，第一个 6 出现在奇数次' },
          };
          let ex = 'rain', n = 20;
          const ks = () => { const out = []; let k = 1; while (k <= n) { out.push(k); k = Math.max(k + 1, Math.round(k * 1.18)); } if (out[out.length - 1] !== n) out.push(n); return out; };
          const F = W.figure(fig, { title: 'Ω 里一圈圈扩大的 $A_n$', legend: [['violet', '$A_1\\subseteq A_2\\subseteq\\cdots\\subseteq A_n$'], ['blue', '极限 $A$', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -0.08, xmax: 1.08, ymin: -0.05, ymax: 1.05, equal: true, height: 250, axes: false, grid: false,
            draw(p) {
              const c = C(), E = EX[ex];
              p.rect(0, 0, 1, 1, { color: Theme.a(c.ink2, 0.7), width: 1.2, glow: false });
              p.label('Ω', 1, 1, { dx: -12, dy: 12, size: 14, math: true, color: c.ink2 });
              const sq = (a, o) => { const s = Math.sqrt(a); p.rect(0.5 - s / 2, 0.5 - s / 2, s, s, o); };
              sq(E.lim, { color: c.blue, width: 1.6, dash: [6, 5], glow: false });
              const K = ks();
              for (let i = K.length - 1; i >= 0; i--) sq(E.f(K[i]), { fill: Theme.a(c.violet, 0.1 + (i === K.length - 1 ? 0.12 : 0)), color: Theme.a(c.violet, 0.55), width: 1, glow: false });
              sq(E.f(n), { color: c.violet, width: 2.2 });
            },
          });
          F.setCaption('面积就是概率。每个方框是一个 $A_k$（$k\\le n$），一层套一层。');
          const F2 = W.figure(fig, { title: '$P(A_n)$ 爬向极限', legend: [['violet', '$P(A_n)$'], ['blue', '$P(A)$', 'dash']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.05, xmax: 3.05, ymin: -0.04, ymax: 1.08, height: 170, xstep: 1, ystep: 0.5, xlabel: 'n', ylabel: '', xfmt: logT, yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), E = EX[ex], pts = [];
              for (let x = 0; x <= 3.0001; x += 0.01) { const k = Math.max(1, Math.round(Math.pow(10, x))); pts.push([x, E.f(k)]); }
              p.hline(E.lim, { color: c.blue, dash: [6, 5], width: 1.4 });
              p.path(pts, { color: c.violet, width: 2.2 });
              p.dot(Math.log10(n), E.f(n), { r: 5, color: c.violet });
            },
          });
          F2.setCaption('横轴是 $n$（对数刻度）。');
          const sEx = W.seg(Object.keys(EX).map(k => ({ label: EX[k].label, value: k })), { value: ex, onChange: v => { ex = v; upd(); } });
          const sN = W.slider({ label: '$n$', min: 1, max: 1000, log: true, value: n, fmt: v => String(Math.round(v)), color: 'violet', onInput: v => { n = Math.max(1, Math.round(v)); upd(); } });
          F.controls.append(sEx, sN);
          const ro = W.readouts(fig);
          const rA = W.readout('$P(A_n)$', { parent: ro, color: 'violet', big: true });
          const rL = W.readout('极限 $P(A)$', { parent: ro, color: 'blue' });
          const rD = W.readout('还差', { parent: ro });
          function upd() {
            const E = EX[ex], v = E.f(n);
            rA.set(U.fmt(v, 4, { fixed: true })); rL.set(tx(E.limTex) + (E.lim < 1 ? ' ≈ ' + U.fmt(E.lim, 4, { fixed: true }) : ''));
            rD.set(E.lim - v < 1e-4 ? sciTxt(Math.max(1e-300, E.lim - v), 1) : U.fmt(E.lim - v, 4, { fixed: true }));
            F.setCaption('$A_n$：' + E.name + '。面积就是概率，每个方框是一个 $A_k$（$k\\le n$）。');
            p.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：迟早会发生（终极问题） ================= */
      {
        id: 'eventually', kind: 'lesson', title: '迟早会发生',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '大模型不是独立敲键的猴子：每一段都受前文影响。只要每段写出目标的条件概率有一个下界，连续性就能把"前 $n$ 段之内"推到"永远"。' });
          U.paras(text, [
            '回到终极问题。玩具模型（示意：' + LM.V + ' 个常用字，logit 在 $[-' + LM.B + ',' + LM.B + ']$ 里）一直写下去。把输出每 2 个字切成一段；目标是"三体"，$L=2$。',
            '第三章说过：无论前面写了什么，下一个字的条件概率至少是 $\\varepsilon=e^{-2B/T}/V$。所以无论前文如何，下一段恰好是"三体"的条件概率至少是 $\\varepsilon^L$。',
            '记 $\\cE{A_n}$ = "前 $n$ 段之内写出过三体"。它的反面要求前 $n$ 段都不是"三体"；由乘法公式一段一段地连乘，每一段的条件概率都不超过 $1-\\varepsilon^L$：',
            '$$P(\\overline{A_n})\\le(1-\\varepsilon^L)^n$$',
          ]);
          W.keybox(text, {
            title: '迟早写出', tex: 'P(\\text{永远写不出})=\\lim_{n\\to\\infty}P(\\overline{A_n})\\le\\lim_{n\\to\\infty}(1-\\varepsilon^L)^n=0',
            note: '"永远写不出"是递减事件 $\\overline{A_n}$ 的交，由连续性取极限。这里**不需要独立**，只需要每段都有一个下界。',
          });
          U.paras(text, [
            '右图实际跑一跑：每按一次，就让模型从头写若干条输出，每条写到第一次出现"三体"为止。{s|金色}是"前 $n$ 段之内写出"的频率，{p|蓝色}是由条件概率逐字算出的精确值，{e|紫色虚线}是下界 $1-(1-\\varepsilon^L)^n$。',
          ]);
          W.quiz(text, {
            q: '如果改用 top-5 采样，"体"在"三"之后的概率被截成了 0。上面的论证还成立吗？',
            options: ['成立，只是等得更久', '不成立：下界成了 0', '成立：连续性总成立', '不成立：输出不独立'], answer: 1, cols: 2,
            explain: '连续性照样成立，可它给出 $P(\\text{永远写不出})=\\lim 1=1$。关键是正的下界，不是独立。',
            onResult: () => ctx.award('w4-eventually'),
          });

          const TS = [1.5, 1, 0.8];
          let T = 1, useAct = false, runs = [], seed = 1913;
          let r = PR.rng(seed);
          const M = () => lmModel(T);
          const eps = () => (useAct ? LM.eps({ T }) : LM.bound({ T }));
          const F = W.figure(fig, { title: '前 $n$ 段之内写出"三体"', legend: [['gold', '模拟频率'], ['blue', '精确值'], ['violet', '下界', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 9.1, ymin: -0.04, ymax: 1.08, height: 280, xstep: 1, ystep: 0.25, xlabel: 'n', ylabel: '', xfmt: logT, yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), e = eps(), eL = e * e;
              const bpts = [];
              for (let x = 0; x <= 9.0001; x += 0.03) bpts.push([x, atLeast(eL, Math.pow(10, x))]);
              p.path(bpts, { color: c.violet, width: 2, dash: [7, 5] });
              p.path(lmCurve(M()), { color: c.blue, width: 2 });
              if (runs.length) {
                const need = runs.map(s => (s < 0 ? Infinity : Math.ceil((s + 2) / 2))).sort((a, b) => a - b);
                const pts = [[0, 0]];
                need.forEach((v, i) => { if (!isFinite(v)) return; const x = Math.log10(v); pts.push([x, i / need.length], [x, (i + 1) / need.length]); });
                pts.push([9, pts[pts.length - 1][1]]);
                p.path(pts, { color: c.gold, width: 2.2 });
              }
              const n99 = Math.log(0.01) / Math.log1p(-eL);
              if (n99 < 1e9) { p.vline(Math.log10(n99), { color: Theme.a(c.violet, 0.5) }); p.label('下界：99%', Math.log10(n99), 0.12, { dx: -6, align: 'right', size: 11, color: c.violet, bg: true }); }
            },
          });
          const sT = W.seg(TS.map(t => ({ label: '$T=' + t + '$', value: t })), { value: T, onChange: v => { T = v; reset(); } });
          const sE = W.seg([{ label: '理论下界 $\\varepsilon$', value: false }, { label: '实际最小概率', value: true }], { value: useAct, onChange: v => { useAct = v; upd(); } });
          function runMore(k) {
            const m = M(), cap = 4000000;
            k = Math.min(k, 5000 - runs.length);
            for (let i = 0; i < k; i++) runs.push(lmFirst(r, m, cap));
            upd();
          }
          function reset() { runs = []; seed = PR.seed(); r = PR.rng(seed); upd(); }
          const sim = PR.simPanel(null, { steps: [10, 100, 500], verb: '写', onStep: runMore, onReset: reset });
          F.controls.append(sT, sE, sim.el);
          const ro = W.readouts(fig);
          const rN = W.readout('写了几条输出', { parent: ro, color: 'gold' });
          const rM = W.readout('中位数：要几段', { parent: ro, color: 'gold' });
          const rE = W.readout('$\\varepsilon^L$', { parent: ro, color: 'violet' });
          const r99 = W.readout('下界要 99%：几段', { parent: ro, color: 'violet' });
          function upd() {
            const e = eps(), eL = e * e;
            rN.set(PR.big(runs.length) + (runs.length >= 5000 ? '（上限）' : ''));
            if (runs.length) {
              const need = runs.map(s => (s < 0 ? Infinity : Math.ceil((s + 2) / 2))).sort((a, b) => a - b);
              rM.set(bigTxt(need[Math.floor(need.length / 2)]));
            } else rM.set('—');
            rE.set(sciTxt(eL, 2));
            r99.set(bigTxt(Math.log(0.01) / Math.log1p(-eL)));
            F.setCaption('横轴是段数 $n$（对数刻度，一段 2 个字）。$\\varepsilon=' + (useAct ? '\\min P(\\text{字}\\mid\\text{上一个字})' : 'e^{-2B/T}/V') + '\\approx' + PR.sci(e, 2) + '$。');
            p.request();
          }
          upd();
          runMore(100);

          W.callout(text, { kind: 'think', title: '下界很松', text: '金色贴着蓝色，紫色的下界却晚了几百到几千倍：$\\varepsilon$ 取的是最坏的上下文，而且只数对齐的段。可它对任何前文都成立——"迟早"只需要它。' });
          const eBig = Math.exp(-20) / 1e5;
          U.paras(text, [
            '"迟早"不等于"很快"。真正的大模型，词表 $V=10^5$、$B=10$、$T=1$ 时 $\\varepsilon\\approx' + PR.sci(eBig, 1) + '$；一个 10 个词元的目标，每段至少 $\\varepsilon^{10}\\approx' + PR.sci(Math.pow(eBig, 10), 1) + '$。概率 1 会写出来，可宇宙的年龄远远不够等。',
          ]);
        },
      },

      /* ================= 5 讲解：无穷多次与从某时起总是 ================= */
      {
        id: 'limsup', kind: 'lesson', title: '无穷多次与从某时起总是',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '"迟早一次"是并；我们还想问"会不会发生无穷多次""是不是从某时起一直发生"。这两句话也得写成事件，才能问概率。' });
          U.paras(text, [
            '设 $A_n$ 是"第 $n$ 步发生了某件事"（第 $n$ 段是"三体"、第 $n$ 年遇上暴雨……）。在一个具体的结果 $\\omega$ 上，把每一步发生记 1、没发生记 0，得到一条 0/1 序列。',
            '$\\bigcup_{n\\ge m}A_n$ 是"{b|第 $m$ 步以后}还会发生"。它对**每个** $m$ 都成立，就是发生了无穷多次；$\\bigcap_{n\\ge m}A_n$ 是"第 $m$ 步以后每一步都发生"，它对**某个** $m$ 成立，就是从某时起总是发生。',
          ]);
          W.keybox(text, {
            title: '上极限与下极限',
            tex: '\\begin{aligned}\\limsup_n A_n&=\\bigcap_{m\\ge1}\\bigcup_{n\\ge m}A_n=\\{A_n\\text{ 发生无穷多次}\\}\\\\\\liminf_n A_n&=\\bigcup_{m\\ge1}\\bigcap_{n\\ge m}A_n=\\{\\text{从某时起 }A_n\\text{ 总发生}\\}\\end{aligned}',
            note: '"对每个 $m$"是交，"存在 $m$"是并。$\\liminf A_n\\subseteq\\limsup A_n$。',
          });
          U.paras(text, [
            '右图每一行是一个 $\\omega$。拖动 $m$，{b|绿色窗口}是"第 $m$ 步以后"；右边两列是它在不在 $\\bigcup_{n\\ge m}A_n$ 与 $\\bigcap_{n\\ge m}A_n$ 里。',
            '注意 $\\bigcup_{n\\ge m}A_n$ 随 $m$ 增大而**递减**，交就是 $\\limsup A_n$。所以由连续性，$P(\\limsup A_n)=\\lim_m P\\big(\\bigcup_{n\\ge m}A_n\\big)$。下一章靠这一条判断"无穷多次"的概率。',
          ]);
          W.quiz(text, {
            q: '交替的 1010…（奇数步发生、偶数步不发生）属于哪个事件？',
            options: ['只属于 $\\limsup A_n$', '只属于 $\\liminf A_n$', '两个都属于', '两个都不属于'], answer: 0, cols: 2,
            explain: '1 出现无穷多次：在 $\\limsup$ 里。无论从哪一步起后面总有 0：不在 $\\liminf$ 里。',
            onResult: () => ctx.award('w4-limsup'),
          });

          const NS = 40;
          const coin = (() => { const r = PR.rng(1909), a = []; for (let i = 0; i <= NS; i++) a.push(r() < 0.5 ? 1 : 0); return a; })();
          const isSq = n => { const s = Math.round(Math.sqrt(n)); return s * s === n; };
          const ROWS = [
            { name: '1010…', f: n => n % 2, any: () => true, all: () => false },
            { name: '平方数处', f: n => (isSq(n) ? 1 : 0), any: () => true, all: () => false },
            { name: '第 15 步起全 1', f: n => (n >= 15 ? 1 : 0), any: () => true, all: m => m >= 15 },
            { name: '只有前 6 步', f: n => (n <= 6 ? 1 : 0), any: m => m <= 6, all: () => false },
            { name: '全是 1', f: () => 1, any: () => true, all: () => true },
            { name: '抛硬币*', f: n => coin[n], any: () => true, all: () => false },
          ];
          let m = 5;
          const F = W.figure(fig, { title: '六个 $\\omega$ 的 0/1 序列', legend: [['accent', '$A_n$ 发生'], ['green', '第 $m$ 步以后']] });
          const p = new Plot(F.body, {
            xmin: -10, xmax: 53, ymin: -0.6, ymax: ROWS.length + 1.1, height: 270, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.rect(m - 1, -0.15, NS - m + 1.6, ROWS.length + 0.3, { fill: Theme.a(c.green, 0.12), color: Theme.a(c.green, 0.6), width: 1.2, glow: false });
              ROWS.forEach((R, i) => {
                const y = ROWS.length - 1 - i;
                p.label(R.name, -0.6, y + 0.5, { align: 'right', size: 11, color: c.ink2 });
                for (let n = 1; n <= NS; n++) {
                  const v = R.f(n);
                  p.rect(n - 1 + 0.12, y + 0.18, 0.76, 0.64, { fill: v ? Theme.a(c.accent, n >= m ? 0.9 : 0.4) : Theme.a(c.ink2, 0.07), stroke: false });
                }
                p.label('…', NS + 0.6, y + 0.5, { size: 12, color: c.muted });
                const u = R.any(m), a = R.all(m);
                p.label(u ? '✓' : '✗', 45, y + 0.5, { align: 'center', size: 14, color: u ? c.green : c.muted, weight: '700' });
                p.label(a ? '✓' : '✗', 50.5, y + 0.5, { align: 'center', size: 14, color: a ? c.green : c.muted, weight: '700' });
              });
              p.tex('hu', '\\textstyle\\bigcup_{n\\ge m}', 45, ROWS.length + 0.55, { size: 13, color: 'green' });
              p.tex('ha', '\\textstyle\\bigcap_{n\\ge m}', 50.5, ROWS.length + 0.55, { size: 13, color: 'green' });
              p.label('n = 1', 0, ROWS.length + 0.55, { size: 10.5, num: true, color: c.muted });
              p.label('40', NS - 1, ROWS.length + 0.55, { size: 10.5, num: true, color: c.muted });
              p.label('m = ' + m, m - 1, -0.42, { size: 11, num: true, color: c.green });
            },
          });
          F.setCaption('格子是 $n=1,\\dots,40$；后面的"…"按每一行的规律无穷地延续下去。*抛硬币那一行只画了前 40 次，右边两列是"以概率 1"的答案。');
          const sm = W.slider({ label: '$m$', min: 1, max: 36, step: 1, value: m, decimals: 0, color: 'green', onInput: v => { m = Math.round(v); upd(); } });
          F.controls.append(sm);
          const ro = W.readouts(fig);
          const rS = W.readout('$\\limsup A_n$ 里的行', { parent: ro, color: 'accent' });
          const rI = W.readout('$\\liminf A_n$ 里的行', { parent: ro, color: 'violet' });
          const rM = W.readout('当前 $m$ 下 ✓ 的行', { parent: ro, color: 'green' });
          function upd() {
            const names = f => ROWS.map((R, i) => (f(R) ? i + 1 : 0)).filter(Boolean).join('、') || '无';
            rS.set('第 ' + names(R => R.any(1e9)) + ' 行');
            rI.set('第 ' + names(R => R.all(1e9)) + ' 行');
            rM.set(ROWS.filter(R => R.any(m)).length + ' 行 · ' + ROWS.filter(R => R.all(m)).length + ' 行');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 悖论：和资本无限的赌场对赌 ================= */
      {
        id: 'ruin', kind: 'paradox', title: '和资本无限的赌场对赌',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一个公平的游戏：每局赢 1 元或输 1 元，各一半。你带 10 元进场，一直玩到输光为止；赌场的钱可以看作无穷多。',
            '游戏是公平的，你的期望收益每一局都是 0。',
          ]);
          const K = 10, NP = 200, SHOW = 30, CAP = 100000;
          let seed = 1654, r, w, t, paths, track, meanHist, unlocked = false;
          function reset() {
            r = PR.rng(seed); w = new Int32Array(NP).fill(K); t = 0;
            paths = []; for (let i = 0; i < SHOW; i++) paths.push([[0, K]]);
            track = [[0, 0]]; meanHist = [[0, K]];
          }
          reset();
          const F = W.figure(fig, { title: '前 30 个人的钱（共 200 人）', legend: [['gold', '每个人的钱'], ['violet', '200 人的平均']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 100, ymin: -2, ymax: 40, height: 220, xlabel: '局', ylabel: '元', ystep: 10,
            draw(p) {
              const c = C();
              if (!unlocked) { p.label('先锁定你的猜测', 50, 20, { align: 'center', size: 13, color: c.muted }); return; }
              paths.forEach(pt => {
                const dead = pt[pt.length - 1][1] === 0;
                p.path(pt, { color: dead ? Theme.a(c.ink2, 0.35) : Theme.a(c.gold, 0.8), width: 1.1, glow: false });
              });
              p.path(meanHist, { color: c.violet, width: 2.4 });
              p.hline(0, { color: Theme.a(c.accent, 0.6), dash: [3, 4] });
            },
          });
          const F2 = W.figure(fig, { title: '到第 $n$ 局为止已经输光的比例', legend: [['gold', '模拟'], ['blue', '精确值']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.1, xmax: 5.1, ymin: -0.04, ymax: 1.08, height: 160, xstep: 1, ystep: 0.5, xlabel: 'n', ylabel: '', xfmt: logT, yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), pts = [];
              for (let x = 0; x <= 5.0001; x += 0.02) pts.push([x, ruinBy(Math.round(Math.pow(10, x)), K)]);
              p.hline(1, { color: Theme.a(c.ink2, 0.5), dash: [4, 4] });
              p.path(pts, { color: c.blue, width: 2 });
              if (unlocked && track.length > 1) p.path(track.filter(q => q[0] >= 1).map(q => [Math.log10(q[0]), q[1]]), { color: c.gold, width: 2.2 });
            },
          });
          function play(k) {
            k = Math.min(k, CAP - t);
            for (let s = 0; s < k; s++) {
              t++;
              for (let i = 0; i < NP; i++) if (w[i] > 0) w[i] += r() < 0.5 ? 1 : -1;
              const rec = t <= 2000 || t % 10 === 0;
              if (rec) for (let i = 0; i < SHOW; i++) { const pt = paths[i]; if (pt[pt.length - 1][1] > 0 || pt.length < 2 || pt[pt.length - 2][1] > 0) pt.push([t, w[i]]); }
              const logRec = t < 100 || Math.floor(Math.log10(t) * 200) !== Math.floor(Math.log10(t - 1) * 200);
              if (rec || logRec) {
                let dead = 0, sum = 0; for (let i = 0; i < NP; i++) { if (w[i] === 0) dead++; sum += w[i]; }
                if (logRec) track.push([t, dead / NP]);
                if (rec) meanHist.push([t, sum / NP]);
              }
            }
            upd();
          }
          const sim = PR.simPanel(null, { steps: [100, 1000, 10000], verb: '玩', onStep: play, onReset: () => { seed = PR.seed(); reset(); upd(); } });
          const ro = W.readouts(fig);
          const rT = W.readout('玩了几局', { parent: ro });
          const rD = W.readout('已输光（模拟）', { parent: ro, color: 'gold', big: true });
          const rE = W.readout('精确值', { parent: ro, color: 'blue' });
          const rM = W.readout('平均每人的钱', { parent: ro, color: 'violet' });
          function upd() {
            let dead = 0, sum = 0, mx = K; for (let i = 0; i < NP; i++) { if (w[i] === 0) dead++; sum += w[i]; }
            paths.forEach(pt => pt.forEach(q => { if (q[1] > mx) mx = q[1]; }));
            p.setView(0, Math.max(100, t), -2, Math.max(30, mx * 1.08));
            rT.set(PR.big(t) + (t >= CAP ? '（上限）' : ''));
            rD.set(unlocked ? dead + ' / ' + NP + '（' + pct(dead / NP, 0) + '）' : '—');
            rE.set(t ? pct(ruinBy(t, K), 1) : '0%');
            rM.set(unlocked ? U.fmt(sum / NP, 2, { fixed: true }) + ' 元' : '—');
            p.request(); p2.request();
          }
          guessThen(text, ctx, {
            id: 'v2.limit.ruin', label: '你**迟早**会输光的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => pct(v, 0), truth: 1,
          }, (v, restored) => {
            unlocked = true;
            F.controls.append(sim.el);
            play(1000);
            return [
              P_('右边 200 个人各带 10 元同时开玩。上图是前 30 个人的钱，灰线是已经输光的；下图是到第 $n$ 局为止已经输光的比例。多按几次 ×10 000。'),
              W.callout(null, { kind: 'key', title: '概率是 1', text: '$A_n$ = "前 $n$ 局之内输光"是递增的，精确值 $P(A_n)=1-P(-10<S_n\\le10)$（$S_n$ 是 $n$ 局的累计输赢，反射原理）趋于 1。由连续性，**迟早输光的概率是 1**。' + (v > 0.97 ? '你猜对了。' : '你猜的是 ' + pct(v, 0) + '。') }),
              P_('只是爬得很慢：一万局之后还有约 ' + pct(1 - ruinBy(10000, K), 0) + ' 的人没输光，没输光的概率大约按 $1/\\sqrt n$ 减小。为什么一定会输光？"从 10 元走到 0"就是一维随机游走到达某一点；下一章会看到，一维随机游走以概率 1 会到达任何一点。'),
              W.callout(null, { kind: 'think', title: '悖论在哪', text: '游戏是公平的：所有人的**平均**钱数一直在 10 元附近（紫线）。输光的人越来越多，剩下的少数人越来越富。期望没变，几乎每个人却都输光了——这并不矛盾。卷五讲鞅的时候会证明它。' }),
            ];
          });
          upd();
        },
      },

      /* ================= 7 应用 · 游戏：迟早出货 ================= */
      {
        id: 'gacha', kind: 'world', tag: '游戏', title: '迟早出货',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const q = 0.006, NPL = 1000;
          U.paras(text, [
            '抽卡游戏里，某个稀有角色每一抽出现的概率是 0.6%（示意），抽与抽互不相干。',
          ]);
          let n = 500, seed = 6, first = null, unlocked = false;
          function sim() { const r = PR.rng(seed); first = new Float64Array(NPL); for (let i = 0; i < NPL; i++) { let u = r(); while (u === 0) u = r(); first[i] = Math.ceil(Math.log(u) / Math.log1p(-q)); } first.sort(); }
          sim();
          const waiting = k => { let lo = 0, hi = NPL; while (lo < hi) { const mid = (lo + hi) >> 1; if (first[mid] <= k) lo = mid + 1; else hi = mid; } return (NPL - lo) / NPL; };
          const F = W.figure(fig, { title: '1000 个玩家里，还没抽到的比例', legend: [['blue', '$0.994^n$'], ['gold', '模拟']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1500, ymin: -0.03, ymax: 1.05, height: 260, xstep: 250, ystep: 0.25, xlabel: 'n', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), pts = [], sp = [];
              for (let k = 0; k <= 1500; k += 5) { pts.push([k, Math.pow(1 - q, k)]); if (unlocked) sp.push([k, waiting(k)]); }
              p.path(pts, { color: c.blue, width: 2 });
              if (unlocked) p.path(sp, { color: c.gold, width: 2 });
              p.vline(n, { color: Theme.a(c.accent, 0.7) });
              p.dot(n, Math.pow(1 - q, n), { r: 5, color: c.accent });
            },
          });
          F.setCaption('横轴是抽数 $n$。');
          const sN = W.slider({ label: '抽数 $n$', min: 0, max: 1500, step: 10, value: n, decimals: 0, color: 'accent', onInput: v => { n = Math.round(v); upd(); } });
          const again = W.btn('再来 1000 人', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sN);
          const ro = W.readouts(fig);
          const rT = W.readout('前 $n$ 抽都不出（理论）', { parent: ro, color: 'blue', big: true });
          const rS = W.readout('模拟', { parent: ro, color: 'gold' });
          const rA = W.readout('平均要抽', { parent: ro });
          function upd() {
            rT.set(pct(Math.pow(1 - q, n), 2)); rS.set(unlocked ? pct(waiting(n), 1) : '—'); rA.set(U.fmt(1 / q, 0) + ' 抽');
            p.request();
          }
          guessThen(text, ctx, {
            id: 'v2.limit.gacha', label: '**前 500 抽**都没抽到的概率是多少？',
            min: 0, max: 0.5, step: 0.005, value: 0.1, fmt: v => pct(v, 1), truth: Math.pow(1 - q, 500),
          }, (v) => {
            unlocked = true; F.controls.append(again); upd();
            return [
              P_('$B_n$ = "前 $n$ 抽都没出"。$B_1\\supseteq B_2\\supseteq\\cdots$，它们的交是"永远不出"。由连续性：$P(\\text{永远不出})=\\lim 0.994^n=0$。只要一直抽，迟早出货。'),
              W.callout(null, { kind: 'key', title: '"迟早"并不便宜', text: '前 500 抽都不出：$0.994^{500}\\approx' + PR.pctTex(Math.pow(1 - q, 500), 1) + '$，大约每 20 个人里就有一个。' + (Math.abs(v - Math.pow(1 - q, 500)) < 0.02 ? '你猜得很准。' : '你猜的是 ' + pct(v, 1) + '。') + '前 1000 抽都不出，还有 ' + pct(Math.pow(1 - q, 1000), 2) + '。' }),
              P_('所以不少游戏设了"保底"：抽到一定次数必出。有了保底，"永远不出"连可能都谈不上——它是空集，用不着连续性。'),
            ];
          });
          upd();
        },
      },

      /* ================= 8 应用 · 计算机：可用性 99.99% ================= */
      {
        id: 'uptime', kind: 'world', tag: '计算机', title: '可用性 99.99%',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '云服务常用"几个 9"写可用性的承诺：99.9%、99.99%、99.999%。换成时间，一年 525 600 分钟里，允许停多久？下面第二张图选一选。',
            '另一面：服务器迟早会宕机吗？故障并不独立——硬件老化、一次故障牵连下一次、坏天气和流量高峰扎堆来。',
            '可只要**无论之前发生过什么**，每天出故障的条件概率都至少是 $q>0$，乘法公式就给出 $P(\\text{前 }n\\text{ 天都不宕机})\\le(1-q)^n$；由连续性，"永远不宕机"的概率是 0。',
            '右图 200 台服务器（示意）：每天的故障率随共同的"天气"起伏，好天气时恰好是 $q$，坏天气时是它的 8 倍，坏天气还会连着来。它们彼此一点也不独立，可"还没宕机"的比例始终压在 $(1-q)^n$ 下面。',
          ]);
          W.callout(text, { kind: 'key', title: '同一个论证', text: '终极问题里的大模型也是这样：前后文不独立，可每一段写出目标的条件概率都至少是 $\\varepsilon^L$。' });

          const NS = 200, DAYS = 1500;
          let q = 0.003, seed = 99, alive = null, nines = 4;
          function sim() {
            const r = PR.rng(seed);
            alive = new Float64Array(DAYS + 1); alive[0] = 1;
            let up = NS, bad = false;
            for (let d = 1; d <= DAYS; d++) {
              bad = bad ? r() < 0.7 : r() < 0.05;
              const h = Math.min(1, bad ? 8 * q : q);
              let lost = 0; for (let i = 0; i < up; i++) if (r() < h) lost++;
              up -= lost; alive[d] = up / NS;
            }
          }
          sim();
          const F = W.figure(fig, { title: '还没宕机过的服务器（示意）', legend: [['gold', '模拟'], ['violet', '上界 $(1-q)^n$', 'dash']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: DAYS, ymin: -0.03, ymax: 1.05, height: 220, xstep: 500, ystep: 0.25, xlabel: '天', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), b = [], s = [];
              for (let d = 0; d <= DAYS; d += 5) { b.push([d, Math.pow(1 - q, d)]); s.push([d, alive[d]]); }
              p.path(b, { color: c.violet, width: 2, dash: [7, 5] });
              p.path(s, { color: c.gold, width: 2.2 });
            },
          });
          const sq = W.slider({ label: '每天故障率的下界 $q$', min: 0.0005, max: 0.02, log: true, value: q, fmt: v => pct(v, 2), color: 'violet', onInput: v => { q = v; sim(); upd(); } });
          F.controls.append(sq, W.btn('再来一批', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const F2 = W.figure(fig, { title: '一年里允许停多久' });
          const p2 = new Plot(F2.body, {
            xmin: -0.5, xmax: 27, ymin: -0.6, ymax: 14.6, equal: true, height: 150, axes: false, grid: false,
            draw(p) {
              const c = C(), down = Math.pow(10, -nines) * 365;   // 以"天"计的停机
              for (let d = 0; d < 365; d++) {
                const x = d % 26, y = 13 - Math.floor(d / 26);
                const f = U.clamp(down - d, 0, 1);
                p.rect(x + 0.1, y + 0.1, 0.8, 0.8, { fill: Theme.a(c.blue, 0.2), stroke: false });
                if (f > 0) p.rect(x + 0.1, y + 0.1, 0.8 * Math.max(f, 0.06), 0.8, { fill: c.accent, stroke: false });
              }
            },
          });
          F2.setCaption('一格是一天；朱色是允许停机的时间（很短时放大成一条细线）。');
          F2.controls.append(W.seg([{ label: '99.9%', value: 3 }, { label: '99.99%', value: 4 }, { label: '99.999%', value: 5 }], { value: nines, onChange: v => { nines = v; upd(); } }));
          const ro = W.readouts(fig);
          const rD = W.readout('每年最多停机', { parent: ro, color: 'accent' });
          const rS = W.readout('1000 天后还没宕机（模拟）', { parent: ro, color: 'gold' });
          const rB = W.readout('上界 $(1-q)^{1000}$', { parent: ro, color: 'violet' });
          function upd() {
            const min = Math.pow(10, -nines) * 525600;
            rD.set(min >= 60 ? U.fmt(min / 60, 2, { fixed: true }) + ' 小时' : U.fmt(min, min < 10 ? 2 : 1, { fixed: true }) + ' 分钟');
            rS.set(pct(alive[1000], 1)); rB.set(pct(Math.pow(1 - q, 1000), 1));
            p.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 9 应用 · 物理学：原子迟早衰变 ================= */
      {
        id: 'decay', kind: 'world', tag: '物理学', title: '原子迟早衰变',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const HALF = 5730, lam = Math.LN2 / HALF, perSec = lam / (365.25 * 86400);
          U.paras(text, [
            '一个碳-14 原子什么时候衰变，没有人知道。只知道它的半衰期约 ' + HALF + ' 年：在任何一段 ' + HALF + ' 年里，它衰变的概率都是一半，不管它已经存在了多久。',
            '换成每一秒，衰变的概率只有约 $' + PR.sci(perSec, 1) + '$。那"永远不衰变"呢？',
            '$B_n$ = "到第 $n$ 年还没衰变"，$P(B_n)=2^{-n/' + HALF + '}$。$B_n$ 递减，交是"永远不衰变"，由连续性它的概率是 $\\lim 2^{-n/' + HALF + '}=0$。',
          ]);
          W.callout(text, { kind: 'deep', title: '连续的时间', text: '时间是连续的，"永远不衰变"本是不可数多个事件 {到时刻 $t$ 还没衰变} 的交。因为它们随 $t$ 递减，只取整数时刻 $n$ 的交就得到同一个集合——可数个，连续性管得着。' });
          U.paras(text, ['考古学的碳十四测年，用的就是这条衰减曲线：量出剩下的比例，反推过了多少年。']);

          const N = 400;
          let t = 5730, seed = 14, life = null;
          function sim() { const r = PR.rng(seed); life = new Float64Array(N); for (let i = 0; i < N; i++) { let u = r(); while (u === 0) u = r(); life[i] = -Math.log(u) / lam; } }
          sim();
          const left = () => { let k = 0; for (let i = 0; i < N; i++) if (life[i] > t) k++; return k; };
          const F = W.figure(fig, { title: '400 个碳-14 原子', legend: [['gold', '还没衰变'], ['muted', '已衰变']] });
          const p = new Plot(F.body, {
            xmin: -0.5, xmax: 25.5, ymin: -0.5, ymax: 16.5, equal: true, height: 220, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let i = 0; i < N; i++) {
                const x = i % 25 + 0.5, y = 15.5 - Math.floor(i / 25);
                if (life[i] > t) p.dot(x, y, { r: 4, color: c.gold, ring: 0 });
                else p.circle(x, y, 0.18, { color: Theme.a(c.ink2, 0.4), width: 1 });
              }
            },
          });
          const F2 = W.figure(fig, { title: '剩下的比例', legend: [['blue', '$2^{-t/5730}$'], ['gold', '模拟']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 40000, ymin: -0.03, ymax: 1.05, height: 150, xstep: 10000, ystep: 0.5, xlabel: '年', ylabel: '', yfmt: y => pct(y, 0), xfmt: x => (x ? x / 1000 + ' 千' : '0'),
            draw(p) {
              const c = C(), a = [], b = [];
              for (let s = 0; s <= 40000; s += 200) { a.push([s, Math.pow(2, -s / HALF)]); let k = 0; for (let i = 0; i < N; i++) if (life[i] > s) k++; b.push([s, k / N]); }
              p.path(a, { color: c.blue, width: 2 });
              p.path(b, { color: c.gold, width: 1.8 });
              p.vline(t, { color: Theme.a(c.accent, 0.7) });
            },
          });
          const sT = W.slider({ label: '经过的时间', min: 0, max: 40000, step: 10, value: t, fmt: v => PR.big(Math.round(v)) + ' 年', color: 'accent', onInput: v => { t = v; upd(); } });
          F.controls.append(sT, W.btn('换一批原子', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rL = W.readout('还没衰变（模拟）', { parent: ro, color: 'gold', big: true });
          const rT = W.readout('理论 $P(B_t)$', { parent: ro, color: 'blue' });
          function upd() { const k = left(); rL.set(k + ' / ' + N); rT.set(pct(Math.pow(2, -t / HALF), 2)); p.request(); p2.request(); }
          upd();
        },
      },

      /* ================= 10 应用 · 遗传学：中性突变迟早被固定或丢失 ================= */
      {
        id: 'drift', kind: 'world', tag: '遗传学', title: '中性突变迟早被固定或丢失',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const N2 = 20, G = 120, NPOP = 40;
          U.paras(text, [
            '一个小种群里，某个基因位点有两种等位基因，对生存没有好坏之分（中性）。每一代的 ' + N2 + ' 份基因拷贝，都从上一代里随机有放回地抽出来（赖特—费希尔模型，示意）。',
            '频率就这样随机地漂来漂去。一旦漂到 0（丢失）或 100%（固定），就再也回不来了。',
            '从任何中间状态出发，下一代恰好全部抽成同一种的概率虽小，却至少是一个正数 $c$（例如 $(1/' + N2 + ')^{' + N2 + '}$）。所以 $P(\\text{前 }n\\text{ 代都没被固定或丢失})\\le(1-c)^n\\to0$：**迟早**被固定或丢失。',
            '这个下界又是极松的——右边几十代就几乎全部尘埃落定。至于落到哪一边：固定的概率恰好等于起始频率，漂变不偏向任何一方。',
          ]);
          let i0 = 6, seed = 1930, traj = null;
          const binomRow = i => { const f = i / N2, row = []; for (let j = 0; j <= N2; j++) row.push(PR.Cn(N2, j) * Math.pow(f, j) * Math.pow(1 - f, N2 - j)); return row; };
          const TM = []; for (let i = 0; i <= N2; i++) TM.push(binomRow(i));
          function sim() {
            const r = PR.rng(seed); traj = [];
            for (let k = 0; k < NPOP; k++) { let x = i0; const a = [x]; for (let g = 1; g <= G; g++) { x = r.binom(N2, x / N2); a.push(x); } traj.push(a); }
          }
          function exact() {
            let v = new Array(N2 + 1).fill(0); v[i0] = 1; const out = [[0, 0]];
            for (let g = 1; g <= G; g++) { const w = new Array(N2 + 1).fill(0); for (let i = 0; i <= N2; i++) if (v[i]) for (let j = 0; j <= N2; j++) w[j] += v[i] * TM[i][j]; v = w; out.push([g, v[0] + v[N2]]); }
            return out;
          }
          sim();
          const F = W.figure(fig, { title: '40 个种群的等位基因频率', legend: [['gold', '还在漂'], ['accent', '固定'], ['blue', '丢失']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: G, ymin: -0.04, ymax: 1.04, height: 220, xstep: 20, ystep: 0.5, xlabel: '代', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C();
              traj.forEach(a => {
                const end = a[G], col = end === N2 ? c.accent : end === 0 ? c.blue : c.gold;
                p.path(a.map((x, g) => [g, x / N2]), { color: Theme.a(col, 0.55), width: 1.1, glow: false });
              });
            },
          });
          const F2 = W.figure(fig, { title: '到第 $g$ 代已被固定或丢失的比例', legend: [['blue', '精确值'], ['gold', '模拟']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: G, ymin: -0.03, ymax: 1.06, height: 140, xstep: 20, ystep: 0.5, xlabel: '代', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), s = [];
              for (let g = 0; g <= G; g++) s.push([g, traj.filter(a => a[g] === 0 || a[g] === N2).length / NPOP]);
              p.path(exact(), { color: c.blue, width: 2 });
              p.path(s, { color: c.gold, width: 1.8 });
            },
          });
          const sI = W.slider({ label: '起始频率', min: 1, max: N2 - 1, step: 1, value: i0, fmt: v => Math.round(v) + '/' + N2, onInput: v => { i0 = Math.round(v); sim(); upd(); } });
          F.controls.append(sI, W.btn('再来 40 个种群', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rF = W.readout('固定（模拟）', { parent: ro, color: 'accent' });
          const rL = W.readout('丢失（模拟）', { parent: ro, color: 'blue' });
          const rP = W.readout('固定的理论概率', { parent: ro });
          function upd() {
            rF.set(traj.filter(a => a[G] === N2).length + ' / ' + NPOP); rL.set(traj.filter(a => a[G] === 0).length + ' / ' + NPOP);
            rP.set(pct(i0 / N2, 0)); p.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 天文：小行星撞地球 ================= */
      {
        id: 'asteroid', kind: 'world', tag: '天文', title: '小行星撞地球',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            'NASA 的科普页面给过几个量级：大约每年有一颗汽车大小的小行星闯进大气层，烧成一个大火球；大约每 2000 年，有一颗足球场大小的撞上地球，造成严重的局部破坏；大到威胁文明的，几百万年才有一颗。',
            '把"每 $R$ 年一次"读成"每年的概率是 $1/R$"（示意：忽略年与年的差别）。$A_n$ = "$n$ 年内至少一次"，$P(A_n)=1-(1-1/R)^n$。',
            '$n$ 远小于 $R$ 时，$P(A_n)\\approx n/R$：足球场大小的，一个人的一生（80 年）里约 ' + pct(atLeast(1 / 2000, 80), 0) + '。$n\\to\\infty$ 时 $P(A_n)\\to1$：迟早会来。',
            '几乎所有风险都是"迟早"的，所以有用的问题是：在我们关心的时间里，可能性有多大。这也是 NASA 与 ESA 持续巡天、为每一颗新发现的近地小行星计算撞击概率的原因。',
          ]);
          const RS = [{ label: '汽车大小 · 约 1 年', R: 1 }, { label: '足球场 · 约 2000 年', R: 2000 }, { label: '威胁文明 · 几百万年', R: 3e6 }];
          let ri = 1, n = 80;
          const F = W.figure(fig, { title: '$n$ 年内至少一次', legend: [['accent', '所选的一类'], ['muted', '另外两类']] });
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 8.1, ymin: -0.04, ymax: 1.08, height: 260, xstep: 1, ystep: 0.25, xlabel: 'n', ylabel: '', xfmt: logT, yfmt: y => pct(y, 0),
            draw(p) {
              const c = C();
              RS.forEach((S, k) => {
                const pts = [];
                for (let x = 0; x <= 8.0001; x += 0.02) pts.push([x, atLeast(Math.min(1, 1 / S.R), Math.pow(10, x))]);
                p.path(pts, { color: k === ri ? c.accent : Theme.a(c.ink2, 0.35), width: k === ri ? 2.4 : 1.4 });
              });
              p.vline(Math.log10(n), { color: Theme.a(c.gold, 0.8) });
              p.dot(Math.log10(n), atLeast(Math.min(1, 1 / RS[ri].R), n), { r: 5, color: c.accent });
              p.vline(Math.log10(80), { color: Theme.a(c.ink2, 0.3) });
              p.label('80 年', Math.log10(80), 1.02, { dx: 4, size: 10.5, color: c.muted });
            },
          });
          F.setCaption('横轴是年数 $n$（对数刻度）。"几百万年"按 300 万年画（示意）。');
          const sR = W.seg(RS.map((S, k) => ({ label: S.label, value: k })), { value: ri, onChange: v => { ri = v; upd(); } });
          const sN = W.slider({ label: '$n$（年）', min: 1, max: 1e8, log: true, value: n, fmt: v => bigTxt(v), color: 'gold', onInput: v => { n = Math.max(1, Math.round(v)); upd(); } });
          F.controls.append(sR, sN);
          const ro = W.readouts(fig);
          const r80 = W.readout('80 年内至少一次', { parent: ro, color: 'accent' });
          const rN = W.readout('$n$ 年内至少一次', { parent: ro, color: 'accent', big: true });
          const rA = W.readout('近似 $n/R$', { parent: ro });
          function upd() {
            const R = RS[ri].R, pr = Math.min(1, 1 / R);
            const f = v => (v < 0.001 ? sciTxt(v, 1) : pct(v, v > 0.999 ? 2 : 1));
            r80.set(f(atLeast(pr, 80))); rN.set(f(atLeast(pr, n)));
            rA.set(n / R < 0.001 ? sciTxt(n / R, 1) : n / R > 1 ? '超过 1，不能用' : pct(n / R, 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用 · 工程：50 年超越概率 10% ================= */
      {
        id: 'seismic', kind: 'world', tag: '工程', title: '50 年超越概率 10%',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '盖房子要抗震，可要抗"多大"的地震？中国的《地震动参数区划图》（GB 18306—2015）用的基准是"50 年超越概率 10%"的地震动：一个地点在 50 年里遇到更强地震动的概率是 10%。',
            '这是把本章的公式倒过来用。设每年被超越的概率是 $p$，由 $1-(1-p)^{50}=10\\%$ 解出 $p=1-0.9^{1/50}\\approx1/' + U.fmt(1 / (1 - Math.pow(0.9, 1 / 50)), 0) + '$——"475 年一遇"。',
            '工程上还常用另外两个水准：50 年超越概率 63%（约 50 年一遇）和 2%（约 2475 年一遇）。',
            '63% 眼熟吗？开场的 $1-0.99^{100}$ 也是它：$R$ 年一遇的事，$R$ 年里至少一次的概率是 $1-(1-1/R)^R$，$R$ 越大越接近 $1-1/e\\approx63.2\\%$。',
          ]);
          W.quiz(text, {
            q: '若要求"50 年超越概率 2%"，对应的重现期约为多少年？',
            options: ['100', '475', '2475', '5000'], answer: 2, cols: 4,
            explain: '$p=1-0.98^{1/50}$，$1/p\\approx' + U.fmt(1 / (1 - Math.pow(0.98, 1 / 50)), 0) + '$ 年。粗算：$50p\\approx2\\%$。',
          });
          let P50 = 0.1;
          const pOf = P => 1 - Math.pow(1 - P, 1 / 50);
          const F = W.figure(fig, { title: '$n$ 年内至少被超越一次', legend: [['accent', '$1-(1-p)^n$'], ['green', '50 年']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 500, ymin: -0.03, ymax: 1.05, height: 260, xstep: 100, ystep: 0.25, xlabel: 'n', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), pp = pOf(P50), pts = [];
              for (let k = 0; k <= 500; k += 2) pts.push([k, atLeast(pp, k)]);
              p.vline(50, { color: Theme.a(c.green, 0.8) });
              p.hline(P50, { color: Theme.a(c.green, 0.5) });
              p.path(pts, { color: c.accent, width: 2.2 });
              p.dot(50, P50, { r: 5, color: c.green });
            },
          });
          const sP = W.slider({ label: '50 年超越概率', min: 0.01, max: 0.8, step: 0.01, value: P50, fmt: v => pct(v, 0), color: 'green', onInput: v => { P50 = v; sg.value = null; upd(); } });
          const sg = W.seg([{ label: '63%', value: 0.63 }, { label: '10%', value: 0.1 }, { label: '2%', value: 0.02 }], { value: P50, onChange: v => { P50 = v; sP.value = v; upd(); } });
          F.controls.append(sg, sP);
          const ro = W.readouts(fig);
          const rp = W.readout('每年的概率 $p$', { parent: ro, color: 'accent' });
          const rR = W.readout('重现期 $1/p$', { parent: ro, big: true });
          const r100 = W.readout('100 年内', { parent: ro });
          const rI = W.readout('永远', { parent: ro, color: 'violet' });
          function upd() {
            const pp = pOf(P50);
            rp.set(U.fmt(pp, 5, { fixed: true })); rR.set(PR.big(Math.round(1 / pp)) + ' 年'); r100.set(pct(atLeast(pp, 100), 1));
            rI.set(tx('\\lim\\,=1')); p.request();
          }
          upd();
        },
      },

      /* ================= 13 趣题：无穷次全是正面 ================= */
      {
        id: 'allheads', kind: 'puzzle', title: '无穷次全是正面',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一枚公平的硬币抛无穷多次。"每一次都是正面"这个结果在样本空间里：把正面记作 1，它就是 [0, 1] 上的一个点 $0.111\\ldots_{(2)}=1$（第一章）。',
            '它的概率是多少？',
          ]);
          W.reveal(text, {
            text: [
              '$B_n$ = "前 $n$ 次都是正面"，概率 $2^{-n}$；在 [0, 1] 上，它是一段长 $2^{-n}$ 的区间 $[1-2^{-n},1]$（右图）。',
              '$B_1\\supseteq B_2\\supseteq\\cdots$，交恰好是"全是正面"。由连续性：$P(\\text{全是正面})=\\lim 2^{-n}=0$。',
            ],
            onReveal: () => more(ctx, text, [
              P_('不公平的硬币也一样：只要正面的概率 $p<1$，就有 $P(\\text{全是正面})=\\lim p^n=0$（右下图）。反过来，"迟早出一次反面"的概率是 1。'),
              P_('任何一条具体的无穷序列都是这样，概率都是 0。可抛完之后，总有一条序列出现了——概率为 0 的事发生了。第七章再回来讲它。'),
            ]),
          });
          let n = 4, pc = 0.5;
          const F = W.figure(fig, { title: '[0, 1] 上的 $B_1\\supseteq B_2\\supseteq\\cdots$', legend: [['green', '前 $n$ 次都是正面'], ['accent', '全是正面']] });
          const p = new Plot(F.body, {
            xmin: -0.04, xmax: 1.06, ymin: -1.4, ymax: 12.2, height: 250, xstep: 0.5, ystep: 100, xlabel: '', ylabel: '', yaxis: false, grid: false,
            draw(p) {
              const c = C();
              for (let k = 1; k <= n; k++) {
                const prefix = new Array(k).fill(1);
                PR2.cylinder(p, prefix, 2, { y: 12 - k * (11 / Math.max(n, 6)), h: 0.5, color: k === n ? c.green : Theme.a(c.green, 0.6) });
              }
              p.seg(0, -0.6, 1, -0.6, { color: c.ink2, width: 1.4 });
              p.dot(1, -0.6, { r: 5, color: c.accent });
              p.label('1', 1, -0.6, { dy: 14, align: 'center', size: 11, num: true, color: c.accent });
            },
          });
          F.setCaption('第 $k$ 行是 $B_k$ 对应的区间，长 $2^{-k}$；它们一层层缩向右端那一个点。');
          const sN = W.slider({ label: '$n$', min: 1, max: 12, step: 1, value: n, decimals: 0, color: 'green', onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(sN);
          const F2 = W.figure(fig, { title: '正面的概率是 $p$ 时：$p^n$', legend: [['violet', '$P(B_n)=p^n$']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 60, ymin: -0.03, ymax: 1.05, height: 130, xstep: 10, ystep: 0.5, xlabel: 'n', ylabel: '',
            draw(p) { const c = C(), a = []; for (let k = 0; k <= 60; k++) a.push([k, Math.pow(pc, k)]); p.path(a, { color: c.violet, width: 2 }); },
          });
          F2.controls.append(W.slider({ label: '$p$', min: 0.5, max: 0.99, step: 0.01, value: pc, color: 'violet', onInput: v => { pc = v; upd(); } }));
          const ro = W.readouts(fig);
          const rB = W.readout('$P(B_n)=2^{-n}$', { parent: ro, color: 'green', big: true });
          const rI = W.readout('区间', { parent: ro });
          const rP = W.readout('$p^{60}$', { parent: ro, color: 'violet' });
          function upd() {
            rB.set(tx('2^{-' + n + '}=' + (n <= 10 ? '\\tfrac{1}{' + Math.pow(2, n) + '}' : U.fmt(Math.pow(2, -n), 6))));
            rI.set('[' + U.fmt(1 - Math.pow(2, -n), 6) + ', 1]');
            rP.set(Math.pow(pc, 60) < 1e-3 ? sciTxt(Math.pow(pc, 60), 1) : U.fmt(Math.pow(pc, 60), 3));
            p.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 14 证明：连续性定理 ================= */
      {
        id: 'contproof', kind: 'proof', title: '连续性定理',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          let qedShown = false;
          W.why(text, { title: '为什么可以取极限', text: '前面每一幕都在"取极限"。这并非理所当然：只有有限可加时它会失效（下一幕），它靠的是可数可加。' });
          U.paras(text, ['设 $A_1\\subseteq A_2\\subseteq\\cdots$，$A=\\bigcup_n A_n$。要证 $P(A)=\\lim P(A_n)$。']);
          W.steps(text, [
            '拆成互不相交的"环"：$D_1=A_1$，$D_k=A_k\\setminus A_{k-1}$（$k\\ge2$）。',
            '环两两不交，$A_n=D_1\\cup\\cdots\\cup D_n$，$A=\\bigcup_k D_k$（每个结果落在使它属于 $A_n$ 的最小 $n$ 那一环）。',
            '有限可加：$P(A_n)=\\sum_{k\\le n}P(D_k)$；可数可加：$P(A)=\\sum_{k=1}^{\\infty}P(D_k)$。',
            '级数的和是部分和的极限：$P(A)=\\lim_n\\sum_{k\\le n}P(D_k)=\\lim_n P(A_n)$，并且单调不减。',
          ], { onDone: () => { if (!qedShown) { qedShown = true; more(ctx, text, [
            P_('递减的情形：$B_n\\downarrow B$ 时，由德摩根律 $\\overline{B_n}\\uparrow\\overline B$，于是 $P(B)=1-P(\\overline B)=1-\\lim P(\\overline{B_n})=\\lim P(B_n)$。'),
            W.qed(null),
          ]); } } });

          const LIM = 0.6, f = k => (k <= 0 ? 0 : LIM * (1 - Math.pow(0.5, k)));
          let n = 3;
          const F = W.figure(fig, { title: '环 $D_k$ 与它们的面积', legend: [['violet', '$D_1,D_3,\\dots$'], ['blue', '$D_2,D_4,\\dots$'], ['muted', '极限 $A$']] });
          const p = new Plot(F.body, {
            xmin: -0.05, xmax: 1.55, ymin: -0.08, ymax: 1.05, equal: true, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), cx = 0.5, cy = 0.5;
              p.rect(0, 0, 1, 1, { color: Theme.a(c.ink2, 0.7), width: 1.2, glow: false });
              p.label('Ω', 1, 1, { dx: -12, dy: 12, size: 14, math: true, color: c.ink2 });
              const R = a => Math.sqrt(a / Math.PI);
              p.circle(cx, cy, R(LIM), { color: Theme.a(c.ink2, 0.6), width: 1.2, dash: [5, 4] });
              for (let k = n; k >= 1; k--) {
                const col = k % 2 ? c.violet : c.blue;
                p.circle(cx, cy, R(f(k)), { fill: c.panel, stroke: false });
                p.circle(cx, cy, R(f(k)), { fill: Theme.a(col, 0.55), color: col, width: 1 });
              }
              // 右侧：面积条，各段是 P(D_k)
              const x0 = 1.18, w = 0.18;
              p.rect(x0, 0, w, 1, { color: Theme.a(c.ink2, 0.5), width: 1, glow: false });
              for (let k = 1; k <= n; k++) p.rect(x0, f(k - 1), w, f(k) - f(k - 1), { fill: Theme.a(k % 2 ? c.violet : c.blue, 0.6), color: k % 2 ? c.violet : c.blue, width: 1, glow: false });
              p.seg(x0 - 0.04, LIM, x0 + w + 0.04, LIM, { color: c.ink2, width: 1.4, dash: [4, 3] });
              p.label('P(A)', x0 + w + 0.05, LIM, { size: 11, color: c.ink2 });
              p.label('0', x0 - 0.03, 0, { align: 'right', size: 10, num: true, color: c.muted });
              p.label('1', x0 - 0.03, 1, { align: 'right', size: 10, num: true, color: c.muted });
            },
          });
          F.setCaption('左：$A_n$ 是 $n$ 个环拼成的圆盘。右：环的面积一段段叠起来，叠得再多也不超过、并且越来越接近 $P(A)$。');
          const sN = W.slider({ label: '$n$', min: 1, max: 12, step: 1, value: n, decimals: 0, color: 'violet', onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(sN);
          const ro = W.readouts(fig);
          const rD = W.readout('$P(D_n)$', { parent: ro, color: n % 2 ? 'violet' : 'blue' });
          const rA = W.readout('$\\sum_{k\\le n}P(D_k)=P(A_n)$', { parent: ro, color: 'violet', big: true });
          const rL = W.readout('$P(A)$', { parent: ro });
          function upd() { rD.set(U.fmt(f(n) - f(n - 1), 6)); rA.set(U.fmt(f(n), 6, { fixed: true })); rL.set(U.fmt(LIM, 1, { fixed: true })); p.request(); }
          upd();
        },
      },

      /* ================= 15 高观点：只有有限可加会怎样 ================= */
      {
        id: 'finitely', kind: 'deep', title: '只有有限可加会怎样',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '可数可加是柯尔莫哥洛夫的选择，不是唯一的选择。只要求有限可加，会得到什么、又会失去什么？' });
          U.paras(text, [
            '意大利数学家德菲内蒂主张：概率只需要有限可加。这样就能有"在正整数里均匀地随便选一个"——第一章说过，在可数可加之下它不存在。',
            '一种办法是**自然密度**：$$d(A)=\\lim_{N\\to\\infty}\\frac{|A\\cap\\{1,\\dots,N\\}|}{N}$$偶数是 $1/2$，3 的倍数是 $1/3$，平方数是 0。（要定义到所有子集上，还得把它延拓成一个有限可加的概率；这里只看极限存在的集合。）',
            '代价在这里：每个单点的密度都是 0。$A_n=\\{1,\\dots,n\\}$ 递增到全体正整数，可 $d(A_n)=0$ 对每个 $n$ 都成立，而 $d(\\mathbb N)=1$。**连续性失效了**。',
            '于是"迟早"算不出来："在前 $n$ 个数之内选中"的概率每个都是 0，"迟早选中"却是必然。本书沿用柯尔莫哥洛夫的选择：要可数可加，换来连续性。',
          ]);
          const NMAX = 1e6;
          const sieve = new Uint8Array(NMAX + 1); sieve[0] = sieve[1] = 1;
          for (let i = 2; i * i <= NMAX; i++) if (!sieve[i]) for (let j = i * i; j <= NMAX; j += i) sieve[j] = 1;
          const SETS = {
            even: { label: '偶数', has: k => k % 2 === 0, lim: '1/2' },
            three: { label: '3 的倍数', has: k => k % 3 === 0, lim: '1/3' },
            sq: { label: '平方数', has: k => { const s = Math.round(Math.sqrt(k)); return s * s === k; }, lim: '0' },
            prime: { label: '素数', has: k => !sieve[k], lim: '0' },
            first: { label: '{1,…,100}', has: k => k <= 100, lim: '0' },
          };
          const curves = {};
          Object.keys(SETS).forEach(key => {
            const S = SETS[key], pts = []; let cnt = 0, next = 1;
            for (let k = 1; k <= NMAX; k++) { if (S.has(k)) cnt++; if (k >= next) { pts.push([Math.log10(k), cnt / k]); next = Math.max(k + 1, Math.floor(k * 1.03)); } }
            curves[key] = pts;
          });
          let cur = 'first', N = 1000;
          const F = W.figure(fig, { title: '$|A\\cap\\{1,\\dots,N\\}|\\,/\\,N$', legend: [['violet', '所选的集合'], ['muted', '其他']] });
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 6.1, ymin: -0.03, ymax: 1.05, height: 260, xstep: 1, ystep: 0.25, xlabel: 'N', ylabel: '', xfmt: logT,
            draw(p) {
              const c = C();
              Object.keys(curves).forEach(k => { if (k !== cur) p.path(curves[k], { color: Theme.a(c.ink2, 0.3), width: 1.2, glow: false }); });
              p.path(curves[cur], { color: c.violet, width: 2.4 });
              p.vline(Math.log10(N), { color: Theme.a(c.gold, 0.8) });
            },
          });
          F.setCaption('横轴是 $N$（对数刻度）。{1,…,100} 的比例最后归零：任何有限集合的密度都是 0。');
          const sg = W.seg(Object.keys(SETS).map(k => ({ label: SETS[k].label, value: k })), { value: cur, onChange: v => { cur = v; upd(); } });
          const sN = W.slider({ label: '$N$', min: 1, max: NMAX, log: true, value: N, fmt: v => bigTxt(v), color: 'gold', onInput: v => { N = Math.max(1, Math.round(v)); upd(); } });
          F.controls.append(sg, sN);
          const ro = W.readouts(fig);
          const rC = W.readout('前 $N$ 个里有几个', { parent: ro });
          const rR = W.readout('比例', { parent: ro, color: 'violet', big: true });
          const rD = W.readout('密度（极限）', { parent: ro });
          function upd() {
            let cnt = 0; for (let k = 1; k <= N; k++) if (SETS[cur].has(k)) cnt++;
            rC.set(PR.big(cnt)); rR.set(U.fmt(cnt / N, 4, { fixed: true })); rD.set(SETS[cur].lim);
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '"迟早"的练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：至少一次、连续性、上极限、重现期、迟早输光，最后一道用下界。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', f: k => atLeast(0.01, k), xmax: 100, mark: 30, q: '"百年一遇"（每年 1%、年与年互不相干），30 年里**至少一次**的概率是多少？（小数）', ans: atLeast(0.01, 30), tol: 0.005, hint: '先算 30 年里一次也没有：$0.99^{30}$。', ansTex: '1-0.99^{30}\\approx' + U.fmt(atLeast(0.01, 30), 3), sol: '$1-0.99^{30}\\approx' + U.fmt(atLeast(0.01, 30), 3) + '$，约四分之一。' },
            { kind: 'mc', f: k => 1 - 1 / (k + 1), xmax: 50, q: '$A_1\\subseteq A_2\\subseteq\\cdots$，$P(A_n)=1-\\tfrac1{n+1}$。$P\\big(\\bigcup_n A_n\\big)=$ ？', opts: ['$\\tfrac12$', '$1$', '无法确定', '$0$'], answer: 1, explain: '连续性：$P(\\bigcup A_n)=\\lim P(A_n)=\\lim\\big(1-\\tfrac1{n+1}\\big)=1$。' },
            { kind: 'mc', grid: true, q: '"$A_n$ 只发生了有限多次"是哪个事件的补？', opts: ['$\\liminf A_n$', '$\\limsup A_n$', '$\\bigcup_n A_n$', '$\\bigcap_n A_n$'], answer: 1, explain: '$\\limsup A_n$ 是"发生无穷多次"，它的补就是"只发生有限多次"，也就是 $\\liminf\\overline{A_n}$：从某时起总不发生。' },
            { kind: 'num', f: k => atLeast(1 - Math.pow(0.9, 1 / 50), k), xmax: 500, mark: 50, q: '"50 年超越概率 10%"对应的重现期 $1/p$ 约为多少年？（整数）', ans: 1 / (1 - Math.pow(0.9, 1 / 50)), tol: 3, hint: '$1-(1-p)^{50}=0.1$，所以 $p=1-0.9^{1/50}$。', ansTex: '475', sol: '$p=1-0.9^{1/50}\\approx0.002105$，$1/p\\approx475$ 年。' },
            { kind: 'mc', f: k => ruinBy(Math.round(Math.pow(10, k / 10)), 5), xmax: 50, q: '带 5 元、每局公平地 ±1、对手资本无限。你迟早输光的概率是？', opts: ['$\\tfrac12$', '约 95%', '$1$', '取决于玩多快'], answer: 2, explain: '"前 $n$ 局之内输光"递增，概率趋于 1；由连续性，迟早输光的概率是 1——尽管每局的期望收益都是 0。' },
            { kind: 'num', f: k => Math.pow(0.999, k * 40), xmax: 50, q: '无论前文如何，每一段写出目标的条件概率都至少是 0.001。"前 1000 段都没写出"的概率**最多**是多少？（小数）', ans: Math.pow(0.999, 1000), tol: 0.004, hint: '乘法公式连乘：每一段"没写出"的条件概率不超过 0.999。', ansTex: '0.999^{1000}\\approx' + U.fmt(Math.pow(0.999, 1000), 3), sol: '$0.999^{1000}\\approx' + U.fmt(Math.pow(0.999, 1000), 3) + '\\approx1/e$。段数再多十倍，上界就降到 $0.999^{10000}\\approx' + PR.sci(Math.pow(0.999, 10000), 1) + '$。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0, xmax: 100, ymin: -0.05, ymax: 1.08, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.grid) {
                const seqs = [n => n % 2, n => (n <= 5 ? 1 : 0), () => 1];
                seqs.forEach((f, i) => {
                  for (let n = 1; n <= 24; n++) p.rect(2 + (n - 1) * 3.8, 0.75 - i * 0.3, 3.2, 0.18, { fill: f(n) ? Theme.a(c.accent, 0.85) : Theme.a(c.ink2, 0.08), stroke: false });
                  p.label('…', 94, 0.84 - i * 0.3, { size: 13, color: c.muted });
                  if (shown) p.label(i === 1 ? '只有有限多次' : '无穷多次', 50, 0.68 - i * 0.3, { align: 'center', size: 11.5, color: i === 1 ? c.green : c.accent, dy: 12 });
                });
                return;
              }
              const xmax = qq.xmax, X = k => 4 + 92 * k / xmax, pts = [];
              for (let k = 0; k <= xmax; k += xmax / 200) pts.push([X(k), qq.f(k)]);
              p.seg(4, 0, 96, 0, { color: c.axis, width: 1 });
              p.seg(4, 0, 4, 1, { color: c.axis, width: 1 });
              p.label('1', 3, 1, { align: 'right', size: 10, num: true, color: c.muted });
              p.hline(1, { color: Theme.a(c.ink2, 0.25) });
              if (shown || qi === 1 || qi === 4) p.path(pts, { color: c.violet, width: 2.2 });
              if (qq.mark != null) { p.vline(X(qq.mark), { color: Theme.a(c.gold, 0.7) }); if (shown) p.dot(X(qq.mark), qq.f(qq.mark), { r: 5, color: c.gold }); }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; shown = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'lim-q' });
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
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            const qq = QS[i], els = [];
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '"迟早"已经会算了。' : '记住三句话：至少一次 = 1 − 一次也没有；递增的并、递减的交，概率都可以取极限；只要每段都有一个下界，"永远不发生"的概率就是 0。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：lim',
        render(body, ctx) {
          const M = lmModel(1), e = LM.bound({ T: 1 }), eL = e * e;
          const half = lmCurve(M).find(q => q[1] >= 0.5), med = half ? 2 * Math.round(Math.pow(10, half[0])) : 0;
          Book.milestone(body, ctx, {
            text: [
              '"迟早"是无穷多个"前 $n$ 次之内"的并。递增事件列的并、递减事件列的交，概率都可以取极限：',
              '$$A_n\\uparrow A\\ \\Rightarrow\\ P(A)=\\lim P(A_n)$$',
              '百年一遇的答案：一个地点一百年里至少一次是 ' + pct(atLeast(0.01, 100), 1) + '；地点一多，几乎每年都有某处遇上。',
              '回到终极问题。玩具模型（示意）每段写出"三体"的条件概率至少 $\\varepsilon^2\\approx' + PR.sci(eL, 1) + '$，无论前文如何。所以',
              '$$P(\\text{永远写不出})\\le\\lim_{n\\to\\infty}(1-\\varepsilon^L)^n=0$$',
              '不需要独立，只需要下界。下界很松：按精确值，一半的输出在前 ' + PR.big(med) + ' 个字之内就写出了"三体"，下界却要 ' + bigTxt(2 * Math.LN2 / eL) + ' 个字才保证一半；可"迟早"只需要它。下一章问：写出一次之后，还会写出无穷多次吗？',
            ],
            notes: [
              '**连续性** $A_n\\uparrow A\\Rightarrow P(A_n)\\uparrow P(A)$；$B_n\\downarrow B\\Rightarrow P(B_n)\\downarrow P(B)$。证明：拆成互不相交的环 $D_k=A_k\\setminus A_{k-1}$，用可数可加。',
              '**迟早 = 可数并**：$\\{\\text{迟早}\\}=\\bigcup_n\\{\\text{前 }n\\text{ 次之内}\\}$，$\\{\\text{永远不}\\}=\\bigcap_n\\{\\text{前 }n\\text{ 次都不}\\}$。',
              '**条件下界**：无论过去如何，每段的条件概率 $\\ge c>0$ ⇒ $P(\\text{前 }n\\text{ 段都不})\\le(1-c)^n\\to0$。服务器、种群漂变、大模型都用它；不需要独立。',
              '**上极限与下极限**：$\\limsup A_n=\\bigcap_m\\bigcup_{n\\ge m}A_n$（无穷多次），$\\liminf A_n=\\bigcup_m\\bigcap_{n\\ge m}A_n$（从某时起总是）。',
              '**重现期**：$R$ 年一遇，$n$ 年内至少一次 $1-(1-1/R)^n\\approx n/R$（$n\\ll R$）；$R$ 年里至少一次趋于 $1-1/e\\approx63\\%$。50 年超越概率 10% ↔ 475 年一遇。',
              '**公平赌局**：对手资本无限时迟早输光的概率是 1，而期望不变。',
              '**零概率的具体序列**：全是正面的概率 $\\lim2^{-n}=0$，可它在样本空间里。',
              '**有限可加**（德菲内蒂）：允许正整数上的"均匀分布"（自然密度），代价是失去连续性。',
            ],
            next: '下一章：一次又一次。扫地机器人随机地走，一定能回到充电座吗？换成在三维空间里乱飞的无人机呢？',
            extra(t, fig) { PR.guessPanel(fig, 'v2'); },
          });
        },
      },
    ],
  });
})();
