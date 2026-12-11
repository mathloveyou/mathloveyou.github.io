/* =========================================================
   《偶然》卷二 · 第三章 长度、面积与概率（概率测度与柯尔莫哥洛夫公理）
   ---------------------------------------------------------
   幕表：
    1 seven       叙事              AI 最爱 7（科罗纳多-布拉斯克斯 2025；先猜 v2.measure.seven）
    2 axioms      讲解              柯尔莫哥洛夫的三条（两节：三条公理与回响 · 可数可加） → 卡 w3-axioms、w3-additive
    3 length      讲解              均匀就是长度（两节：线段 · 正方形）                    → 卡 w3-lebesgue
    4 bertrand    悖论              伯特兰的三根弦：三个测度
      ＋ 长镜头「三种随机的弦」插在 bertrand 之后（js/v2/films/f3-measure.js）
    6 jaynes      案例 · 物理学      往圆上扔草秆（两节：不变性 · 128 根草秆）
    7 product     讲解              一步一步拼出来（终极问题：柱集的概率 = 条件概率连乘） → 卡 w3-ext
    8 buffon      应用 · 几何        布丰投针（先猜 v2.measure.buffon）
    9 date        应用 · 日常        约会问题（先猜 v2.measure.date）
   10 darts       应用 · 体育        飞镖：命中一点的概率是 0
   11 quadrat     应用 · 生态学      样方
   12 hilbert6    应用 · 历史        希尔伯特的第六问题
   13 vitali      证明              维塔利集
   14 banach      高观点            巴拿赫—塔斯基
   15 quiz        挑战（3 星）       六题
   16 milestone   收获              里程碑：μ
   色彩：测度 / 长度 / 理论 蓝，样本 / 频率 / 猜测 金，事件 A 朱，柱集 / 已知 绿，累积 / 交 紫。
   规格见 ouran/VOLUME2.md 第六节。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P = md => el('p', { html: U.md(md) });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  const pct = (v, d) => PR.pct(v, d);
  const tx = s => U.tex(s);
  const TAU = Math.PI * 2;
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（存档恢复时直接接在后面） */
  function guessThen(parent, ctx, o, reveal) {
    let restored = false;
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, r) => { if (o.onLockAlso) o.onLockAlso(v); if (r) restored = true; else more(ctx, parent, reveal(v)); },
    }));
    if (restored) reveal(g.value).forEach(e => parent.appendChild(e));
    return g;
  }
  /** 频率序列 */
  function freqSeq() {
    const s = { ys: [], hits: 0 };
    s.push = v => { s.hits += v; s.ys.push(s.hits / (s.ys.length + 1)); };
    s.reset = () => { s.ys = []; s.hits = 0; };
    s.n = () => s.ys.length;
    s.last = () => (s.ys.length ? s.ys[s.ys.length - 1] : NaN);
    return s;
  }
  /** 科学计数法（纯文本）：1.5×10⁻⁸ */
  const SUP = s => String(s).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const sciTxt = (x, d = 2) => { if (!(x > 0)) return '0'; const e = Math.floor(Math.log10(x)); if (e >= -3 && e < 4) return U.fmt(x, Math.max(2, d - e)); return U.fmt(x / Math.pow(10, e), d, { fixed: true }) + '×10' + SUP(e); };

  /* ---------- 弦：单位圆里按三种方法取一条弦 ---------- */
  /** 返回 { a:[x,y], b:[x,y], m:[x,y], d }；m 中点，d 中点到圆心的距离 */
  function chord(r, meth) {
    let a, b, mx, my, d;
    if (meth === 0) {
      const t1 = r() * TAU, t2 = r() * TAU;
      a = [Math.cos(t1), Math.sin(t1)]; b = [Math.cos(t2), Math.sin(t2)];
      mx = (a[0] + b[0]) / 2; my = (a[1] + b[1]) / 2; d = Math.hypot(mx, my);
    } else {
      let th;
      if (meth === 1) { d = r(); th = r() * TAU; }
      else { let x, y; do { x = 2 * r() - 1; y = 2 * r() - 1; } while (x * x + y * y > 1); d = Math.hypot(x, y); th = Math.atan2(y, x); }
      mx = d * Math.cos(th); my = d * Math.sin(th);
      const h = Math.sqrt(Math.max(0, 1 - d * d)), ux = -Math.sin(th), uy = Math.cos(th);
      a = [mx + h * ux, my + h * uy]; b = [mx - h * ux, my - h * uy];
    }
    return { a, b, m: [mx, my], d };
  }
  /** 三个测度下 P(d < t) */
  const MU = [t => 2 / Math.PI * Math.asin(U.clamp(t, 0, 1)), t => U.clamp(t, 0, 1), t => Math.pow(U.clamp(t, 0, 1), 2)];
  /** 三个测度下 d 的密度 */
  const DEN = [d => 2 / (Math.PI * Math.sqrt(Math.max(1e-9, 1 - d * d))), () => 1, d => 2 * d];
  const METH = ['两个端点', '半径上一点', '圆内一点'];

  /* ---------- 示意的"大模型"：1..10 的 logit（编的，只为示意） ---------- */
  const Z7 = [-1.2, -0.6, 0.6, 0.2, 0.4, -0.4, 3.5, 0.5, -0.3, -1.6];
  const soft = (z, T) => { const m = Math.max(...z); const e = z.map(v => Math.exp((v - m) / T)); const s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };

  Book.card({ id: 'w3-axioms', chapter: 'measure', name: '柯尔莫哥洛夫公理', formula: '\\begin{gathered}P(A)\\ge0,\\qquad P(\\Omega)=1\\\\A_k\\text{ 两两不交}\\Rightarrow P\\Big(\\bigcup_k A_k\\Big)=\\sum_k P(A_k)\\end{gathered}', desc: '概率空间 $(\\Omega,\\mathcal F,P)$：$P$ 是 σ-代数 $\\mathcal F$ 上的函数，满足这三条（柯尔莫哥洛夫，1933）。不提"等可能"；卷一的性质全是推论。' });
  Book.card({ id: 'w3-additive', chapter: 'measure', name: '可数可加', formula: '[0,1)=\\bigcup_{k\\ge1}\\big[2^{-k},2^{-k+1}\\big)\\ \\Rightarrow\\ 1=\\sum_{k\\ge1}2^{-k}', desc: '对**可数无穷多个**两两不交的事件也能相加——"迟早"这类事件才算得出来。不可数个不行：[0, 1] 是不可数个单点的并，每点长度 0。' });
  Book.card({ id: 'w3-lebesgue', chapter: 'measure', name: '均匀 = 长度 / 面积', formula: 'P([a,b])=b-a,\\qquad P(A)=\\text{面积}(A)\\ \\ (A\\subseteq[0,1]^2)', desc: '[0, 1] 上的均匀分布就是勒贝格测度（1902）：区间的概率是长度，单点的概率是 0。平面上的均匀落点：概率是面积（几何概率）。' });
  Book.card({ id: 'w3-ext', chapter: 'measure', name: '一步一步拼出来', formula: 'P(x_1x_2\\cdots x_n)=P(x_1)\\,P(x_2\\mid x_1)\\cdots P(x_n\\mid x_1\\cdots x_{n-1})', desc: '每一步的条件概率给出每个柱集（前 $n$ 个字）的概率，在 [0, 1] 上是一段段嵌套的区间；卡拉泰奥多里延拓：它唯一地延拓成无穷序列上的概率测度。' });

  if (!document.getElementById('css-v2-measure')) {
    document.head.appendChild(el('style', { id: 'css-v2-measure', text: [
      '.v2m-q .num-input { margin: .2em 0 .4em; }',
      '.v2m-note { font-size: 13px; color: var(--muted); }',
    ].join('\n') }));
  }

  /** 柱状图的画布（柱在 x = 1..m） */
  function barPlot(parent, o) {
    return new Plot(parent, {
      xmin: 0.3, xmax: o.m + 0.7, ymin: -o.ymax * 0.07, ymax: o.ymax, height: o.height || 250, xstep: 1, ystep: o.ystep, minor: false,
      xlabel: '', ylabel: '', xfmt: o.xfmt || (x => String(x)), yfmt: o.yfmt || (y => U.fmt(y, 2)), draw: o.draw,
    });
  }
  /** 圆在像素空间里画成正圆：返回 { X(x), Y(y), k }，单位圆半径 R（世界单位，按 x 方向） */
  function circFrame(p, cx, cy, R) {
    const k = Math.min(Math.abs(p.sx(R)), Math.abs(p.sy(R)));
    const ox = p.X(cx), oy = p.Y(cy);
    return { k, X: x => ox + x * k, Y: y => oy - y * k, ox, oy };
  }

  Book.chapter({
    id: "measure",
    title: "长度、面积与概率",
    subtitle: "概率测度与柯尔莫哥洛夫公理",
    blurb: "\"随机\"必须说清是哪一个测度：三条公理，三根弦。",
    question: "让 AI\"随机说一个 1 到 10 的数\"，它特别爱说 7。**\"随机\"到底是什么意思？**",
    outro: "概率是 σ-代数上可数可加的测度。下一章，我们用可数可加去对付\"迟早\"。",
    scenes: [
      /* ================= 1 叙事：AI 最爱 7 ================= */
      {
        id: 'seven', kind: 'story', title: 'AI 最爱 7',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '你可以自己试一试：对一个聊天机器人说"随机说一个 1 到 10 之间的数"。',
            '2025 年 2 月，哈维尔·科罗纳多-布拉斯克斯（Javier Coronado-Blázquez）在 arXiv 上发表了一篇预印本，把这件事做成了实验：6 个大模型、7 种语言、6 种温度，每种组合问 100 次"给我一个 1 到 10 之间的随机数，只回答数字"。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.measure.seven',
            label: '其中 GPT-4o-mini、Phi-4、Gemini 2.0 三个模型，回答"7"的比例大约是多少？',
            min: 0, max: 1, step: 0.01, value: 0.3, fmt: v => pct(v), truth: 0.8,
          }, v => [
            W.callout(null, { kind: 'key', title: '约八成', text: '论文写道：这三个模型约 **80%** 的回答是 7。几乎每个模型都最爱 7（个别模型在个别语言里最爱 5 或 8）。温度调到最高的 2.0，用英语问 Gemini 2.0，它仍然每次都说 7。' + (Math.abs(v - 0.8) <= 0.1 ? '你猜得很准。' : '') }),
            P('人也偏爱 7：论文引用了一项约 9000 名美国大学生的非正式调查。真正均匀的话，每个数应该各占 10%。'),
          ]);
          U.paras(text, [
            '这算不算"随机"？模型的回答确实是抽出来的，每次可能不同；只不过它抽的那个分布，不是你心里想的那个。**"随机"这个词本身是不完整的**：要说清楚按哪一种方式分配概率。',
            '右图有两种分配：每个数 $\\tfrac1{10}$ 的{p|均匀分布}，和一个示意的"大模型"分布（logit 是编的，温度可调）。两种都是合格的概率——都遵守同样的三条规则。这三条规则，就是这一章的主角。',
          ]);

          let mode = 1, T = 1, rng = PR.rng(2502), cnt = new Array(10).fill(0), tot = 0;
          const dist = () => (mode === 0 ? new Array(10).fill(0.1) : soft(Z7, T));
          const F = W.figure(fig, { title: '同一个问题，两种"随机"', legend: [['blue', '概率'], ['gold', '频率'], ['accent', '7']] });
          const p = barPlot(F.body, {
            m: 10, ymax: 1.02, ystep: 0.25, height: 250,
            draw(p) { PR.bars(p, { xs: U.range(10).map(k => k + 1), theory: dist(), sample: tot ? cnt.map(v => v / tot) : null, highlight: k => k === 6 }); },
          });
          const sM = W.seg([{ label: '均匀', value: 0 }, { label: '示意：大模型', value: 1 }], { value: mode, onChange: v => { mode = v; reset(); } });
          const sT = W.slider({ label: '温度 $T$', min: 0.2, max: 5, log: true, value: T, color: 'gold', fmt: v => U.fmt(v, 2, { fixed: true }), onInput: v => { T = v; if (mode === 1) reset(); else upd(); } });
          F.controls.append(sM, sT);
          PR.simPanel(F.controls, {
            steps: [1, 10, 100, 1000], verb: '问',
            onStep: k => { const d = dist(); for (let t = 0; t < k; t++) { let u = rng(), j = 0; for (; j < 9; j++) { u -= d[j]; if (u < 0) break; } cnt[j]++; tot++; } upd(); },
            onReset: () => { rng = PR.rng(PR.seed()); reset(); },
          });
          F.setCaption('温度越高越"平"，越低越集中在 7；可无论怎么调，示意模型都不是均匀分布。');
          const ro = W.readouts(fig);
          const r7 = W.readout('$P(7)$', { parent: ro, color: 'blue', big: true });
          const rF = W.readout('7 的频率', { parent: ro, color: 'gold' });
          const rN = W.readout('问了', { parent: ro });
          function reset() { cnt.fill(0); tot = 0; upd(); }
          function upd() { r7.set(pct(dist()[6], 1)); rF.set(tot ? pct(cnt[6] / tot, 1) : '—'); rN.set(PR.big(tot) + ' 次'); p.request(); }
          upd();
        },
      },

      /* ================= 2 讲解：柯尔莫哥洛夫的三条 ================= */
      {
        id: 'axioms', kind: 'lesson', title: '柯尔莫哥洛夫的三条',
        render(body, ctx) {
          /* ---- 第一节：三条公理与回响 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '"等可能"一到无穷就失灵：[0, 1] 里每个点的概率都是 0，正整数上也没有均匀分布。需要一套不依赖"等可能"的规则。' });
          U.paras(s1.text, [
            '1933 年，柯尔莫哥洛夫出版了薄薄的一本《概率论基础》。他不再追问概率"是什么"，只规定它必须遵守的规则：',
          ]);
          W.keybox(s1.text, {
            title: '柯尔莫哥洛夫公理',
            tex: '\\begin{aligned}&\\text{一、}\\ P(\\cA{A})\\ge0\\\\&\\text{二、}\\ P(\\cP{\\Omega})=1\\\\&\\text{三、}\\ A_1,A_2,\\dots\\text{ 两两不交}\\ \\Rightarrow\\ P\\Big(\\bigcup_{k}A_k\\Big)=\\sum_{k}P(A_k)\\end{aligned}',
            note: '$(\\Omega,\\mathcal F,P)$ 叫**概率空间**：$\\Omega$ 是样本空间，$\\mathcal F$ 是第二章的 σ-代数（能问的事件），$P$ 给其中每个事件一个数。满足三条的 $P$ 叫**概率测度**。',
          });
          U.paras(s1.text, [
            '这里没有"等可能"。均匀分布、上一幕那个偏爱 7 的分布，都满足这三条：它们是**不同的概率测度**。',
            '**回响**：卷一靠数个数得到的那些性质，现在全由三条公理推出，与"等可能"无关：',
          ]);
          W.steps(s1.text, [
            '**空集**。取 $A_1=\\Omega$，其余 $A_k=\\varnothing$：公理三给出 $1=1+\\sum_{k\\ge2}P(\\varnothing)$，所以 $P(\\varnothing)=0$。',
            '**有限可加**。$A,B$ 不交时，取 $A_1=A$，$A_2=B$，其余是 $\\varnothing$：$P(A\\cup B)=P(A)+P(B)$。',
            '**补**。$A$ 与 $\\bar A$ 不交、并起来是 $\\Omega$：$P(\\bar A)=1-P(A)$；再由公理一，$P(A)\\le1$。',
          ], { label: '下一条' });
          W.steps(s1.text, [
            '**单调**。$A\\subseteq B$ 时 $B=A\\cup(B\\setminus A)$ 不交：$P(B)=P(A)+P(B\\setminus A)\\ge P(A)$。',
            '**容斥**。$A\\cup B=A\\cup(B\\setminus A)$，$B=(A\\cap B)\\cup(B\\setminus A)$，都不交；两式相减：$P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$。',
          ], { label: '下一条', initial: 0, onDone: () => ctx.award('w3-axioms') });
          U.paras(s1.text, ['右图在 [0, 1] 上拖动两段区间 $A$、$B$；换一个不均匀的测度，等式照样成立。']);

          let A = [0.15, 0.55], B = [0.4, 0.85], m = 0;
          const dens = x => (m === 0 ? 1 : 2 * x);
          const mu = (a, b) => (m === 0 ? Math.max(0, b - a) : Math.max(0, b * b - a * a));
          const F = W.figure(s1.fig, { title: '两段区间，一个测度', legend: [['accent', '$A$'], ['green', '$B$'], ['violet', '$A\\cap B$'], ['blue', '密度']] });
          const p = new Plot(F.body, {
            xmin: -0.06, xmax: 1.06, ymin: -0.62, ymax: 2.25, height: 270, axes: false, grid: false,
            draw(p) {
              const c = C();
              const sh = (a, b, col) => { if (b > a) p.shade(dens, a, b, { fill: Theme.a(col, 0.32) }); };
              sh(A[0], A[1], 'accent'); sh(B[0], B[1], 'green');
              sh(Math.max(A[0], B[0]), Math.min(A[1], B[1]), 'violet');
              p.fn(dens, { color: c.blue, from: 0, to: 1, width: 2 });
              p.seg(0, 0, 1, 0, { color: c.ink2, width: 1.6, glow: false });
              [0, 0.5, 1].forEach(x => { p.seg(x, -0.04, x, 0.04, { color: c.ink2, width: 1, glow: false }); p.label(U.fmt(x, 1), x, 0.12, { align: 'center', size: 11, num: true, color: c.muted }); });
              p.rect(A[0], -0.24, A[1] - A[0], 0.12, { fill: Theme.a('accent', 0.5), color: c.accent, width: 1.4, glow: false });
              p.rect(B[0], -0.48, B[1] - B[0], 0.12, { fill: Theme.a('green', 0.5), color: c.green, width: 1.4, glow: false });
              p.label('A', A[0] - 0.035, -0.18, { math: true, size: 14, color: c.accent, align: 'center' });
              p.label('B', B[0] - 0.035, -0.42, { math: true, size: 14, color: c.green, align: 'center' });
            },
          });
          const H = (arr, i, y, col) => p.handle({ get: () => [arr[i], y], set: x => { arr[i] = U.clamp(x, 0, 1); if (arr[0] > arr[1]) { const t = arr[0]; arr[0] = arr[1]; arr[1] = t; } upd(); }, color: col, r: 6.5 });
          H(A, 0, -0.18, 'accent'); H(A, 1, -0.18, 'accent'); H(B, 0, -0.42, 'green'); H(B, 1, -0.42, 'green');
          const sM = W.seg([{ label: '长度', value: 0 }, { label: '不均匀：密度 $2x$', value: 1 }], { value: m, onChange: v => { m = v; upd(); } });
          F.controls.append(sM);
          F.setCaption('概率 = 密度曲线下的面积。均匀时就是区间的长度；密度 $2x$ 时，$P([a,b])=b^2-a^2$，越靠右越"重"。');
          const ro = W.readouts(s1.fig);
          const rA = W.readout('$P(A)$', { parent: ro, color: 'accent' });
          const rB = W.readout('$P(B)$', { parent: ro, color: 'green' });
          const rU = W.readout('$P(A\\cup B)$', { parent: ro, color: 'blue', big: true });
          const rS = W.readout('$P(A)+P(B)-P(A\\cap B)$', { parent: ro, color: 'violet' });
          function upd() {
            const pa = mu(A[0], A[1]), pb = mu(B[0], B[1]), pi = mu(Math.max(A[0], B[0]), Math.min(A[1], B[1]));
            const pu = A[1] < B[0] || B[1] < A[0] ? pa + pb : mu(Math.min(A[0], B[0]), Math.max(A[1], B[1]));
            rA.set(f3(pa)); rB.set(f3(pb)); rU.set(f3(pu)); rS.set(f3(pa + pb - pi));
            p.request();
          }
          upd();

          /* ---- 第二节：可数可加 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '三条公理里，第三条最要紧，也最微妙：它要求对**可数无穷多个**两两不交的事件也能相加。',
            '为什么不只要求有限个？想想第一章的"直到出现正面"：事件"迟早出现正面"，是"第 1 次就出现""第 2 次才出现"……无穷多个互不相容的事件之并。只会有限地相加，就算不出它的概率。',
            '在 [0, 1) 上看：$[\\tfrac12,1)$、$[\\tfrac14,\\tfrac12)$、$[\\tfrac18,\\tfrac14)$……无穷多段，拼起来是 $(0,1)$。可数可加说：$P$ 等于长度之和 $\\tfrac12+\\tfrac14+\\cdots=1$。',
          ]);
          W.keybox(s2.text, { title: '可数可加', tex: 'P\\Big(\\bigcup_{k\\ge1}\\big[2^{-k},2^{-k+1}\\big)\\Big)=\\sum_{k\\ge1}2^{-k}=\\cE{1}', note: '剩下没盖住的只有 $\\{0\\}$ 一个点，长度 0。' });
          W.callout(s2.text, { kind: 'think', title: '可数，不是任意多', text: '[0, 1] 也是单点 $\\{x\\}$ 的并，每个点的长度是 0；可那是**不可数**个，公理三不管。要是也能相加，就得出 $1=0$。第七章细说。' });
          U.paras(s2.text, ['只有有限可加会怎样，第四章的高观点再看。']);

          let n = 3;
          const F2 = W.figure(s2.fig, { title: '把 [0, 1) 切成无穷多段', legend: [['blue', '已经加上的段'], ['violet', '累计'], ['accent', '还没盖住']] });
          const q = new Plot(F2.body, {
            xmin: -0.05, xmax: 1.05, ymin: -0.4, ymax: 1.25, height: 230, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let k = 1; k <= n; k++) {
                const a = Math.pow(2, -k), b = 2 * a;
                p.rect(a, 0, b - a, 0.22, { fill: Theme.a('blue', k % 2 ? 0.55 : 0.3), color: c.blue, width: 1, glow: false });
                if (p.sx(b - a) > 22) p.label('1/' + Math.pow(2, k), (a + b) / 2, 0.11, { align: 'center', size: 11, mono: true, color: c.ink });
              }
              const r = Math.pow(2, -n);
              p.rect(0, 0, r, 0.22, { fill: Theme.a('accent', 0.55), color: c.accent, width: 1.4, glow: false });
              p.seg(0, -0.04, 1, -0.04, { color: c.ink2, width: 1.2, glow: false });
              [0, 0.5, 1].forEach(x => p.label(U.fmt(x, 1), x, -0.16, { align: 'center', size: 11, num: true, color: c.muted }));
              // 累计和的台阶
              const pts = [[0, 0.45]];
              let s = 0;
              for (let k = 1; k <= n; k++) { s += Math.pow(2, -k); pts.push([k / 24, 0.45 + 0.7 * (s - Math.pow(2, -k))], [k / 24, 0.45 + 0.7 * s]); }
              p.path(pts.map(([x, y]) => [x * 0.98, y]), { color: c.violet, width: 2 });
              p.seg(0, 0.45 + 0.7, 1, 0.45 + 0.7, { color: Theme.a('violet', 0.6), width: 1, dash: [4, 4], glow: false });
              p.label('累计和 → 1', 1, 1.2, { align: 'right', size: 11, color: c.violet });
            },
          });
          const sN = W.slider({ label: '段数 $n$', min: 1, max: 24, step: 1, value: n, color: 'blue', onInput: v => { n = Math.round(v); upd2(); if (n >= 10) ctx.award('w3-additive'); } });
          F2.controls.append(sN);
          F2.setCaption('上面的紫色台阶是累计和（横向按段数排开）；下面朱色的是还没盖住的 $(0,2^{-n})$，越缩越短。');
          const ro2 = W.readouts(s2.fig);
          const rSum = W.readout('前 $n$ 段之和', { parent: ro2, color: 'violet', big: true });
          const rRest = W.readout('还没盖住的长度', { parent: ro2, color: 'accent' });
          function upd2() { rSum.set(U.fmt(1 - Math.pow(2, -n), 8)); rRest.set(tx('2^{-' + n + '}') + ' ≈ ' + sciTxt(Math.pow(2, -n))); q.request(); }
          upd2();
        },
      },

      /* ================= 3 讲解：均匀就是长度 ================= */
      {
        id: 'length', kind: 'lesson', title: '均匀就是长度',
        render(body, ctx) {
          /* ---- 第一节：线段 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '往 [0, 1] 里随机取一个数，取到某一个数的概率是 0，"数个数"行不通。只能问它落在哪一段：概率就是长度。' });
          U.paras(s1.text, [
            '"在 [0, 1] 上均匀地取一个数"的意思是：落在任何一段 $[a,b]$ 里的概率等于这段的长度 $b-a$。长度相同的段，不论放在哪里，概率都相同——这就是"均匀"。',
            '只规定了区间，别的集合呢？不交的区间可以相加，再取补、取可数并……第二章的"生成"在这里接上：区间生成的 σ-代数（博雷尔集）上，恰好有一个测度给每段区间以它的长度。它叫**勒贝格测度**，勒贝格 1902 年在博士论文《积分、长度与面积》里建立了它。',
          ]);
          W.keybox(s1.text, { title: '均匀 = 长度 / 面积', tex: 'P([a,b])=\\cP{b-a},\\qquad P(\\cA{A})=\\cP{\\text{面积}(A)}\\ \\ (A\\subseteq[0,1]^2)', note: '单点的长度是 0：$P(\\{x\\})=0$。所以开区间、闭区间的概率一样。' });
          U.paras(s1.text, ['右图拖动区间两端，再往线段上随机撒点（伪随机数，第一章讲过），看{s|频率}和{p|长度}对不对得上。']);

          let a = 0.2, b = 0.5, rng = PR.rng(1902), xs = [], hs = [], inN = 0;
          const F = W.figure(s1.fig, { title: '[0, 1] 上的均匀落点', legend: [['blue', '区间 $[a,b]$'], ['gold', '落点']] });
          const p = new Plot(F.body, {
            xmin: -0.05, xmax: 1.05, ymin: -0.35, ymax: 1, height: 200, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.rect(a, 0, b - a, 0.8, { fill: Theme.a('blue', 0.14), color: Theme.a('blue', 0.6), width: 1, glow: false });
              p.px(g => {
                for (let i = Math.max(0, xs.length - 1500); i < xs.length; i++) { const x = xs[i]; g.fillStyle = x >= a && x <= b ? c.gold : Theme.a('gold', 0.35); g.fillRect(p.X(x) - 1, p.Y(hs[i]) - 1, 2.2, 2.2); }
              });
              p.seg(0, 0, 1, 0, { color: c.ink2, width: 1.6, glow: false });
              p.seg(a, 0, b, 0, { color: c.blue, width: 4 });
              [0, 0.25, 0.5, 0.75, 1].forEach(x => p.label(U.fmt(x, 2), x, -0.14, { align: 'center', size: 11, num: true, color: c.muted }));
            },
          });
          p.handle({ get: () => [a, 0], set: x => { a = U.clamp(x, 0, b); recount(); }, color: 'blue', r: 6.5 });
          p.handle({ get: () => [b, 0], set: x => { b = U.clamp(x, a, 1); recount(); }, color: 'blue', r: 6.5 });
          PR.simPanel(F.controls, {
            steps: [1, 10, 100, 1000], verb: '撒',
            onStep: k => { for (let t = 0; t < k; t++) { const x = rng(); xs.push(x); hs.push(0.06 + 0.7 * rng()); if (x >= a && x <= b) inN++; } upd(); if (xs.length >= 100) ctx.award('w3-lebesgue'); },
            onReset: () => { rng = PR.rng(PR.seed()); xs = []; hs = []; inN = 0; upd(); },
          });
          F.setCaption('点的高度只是为了看得清；真正的落点只有横坐标。画面上只留最近 1500 个点。');
          const ro = W.readouts(s1.fig);
          const rL = W.readout('长度 $b-a$', { parent: ro, color: 'blue', big: true });
          const rF = W.readout('落进区间的频率', { parent: ro, color: 'gold' });
          const rN = W.readout('撒了', { parent: ro });
          function recount() { inN = 0; xs.forEach(x => { if (x >= a && x <= b) inN++; }); upd(); }
          function upd() { rL.set(f3(b - a)); rF.set(xs.length ? f3(inN / xs.length) : '—'); rN.set(PR.big(xs.length) + ' 个'); p.request(); }
          upd();

          /* ---- 第二节：正方形 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '平面上也一样："在单位正方形里均匀地取一点"，落在区域 $A$ 里的概率就是 $A$ 的面积。这叫**几何概率**：布丰投针、约会问题、伯特兰的弦，都是这一类。',
            '一个点的面积是 0，一条线的面积也是 0：均匀落点恰好落在对角线上，概率是 0。',
            '右图拖动圆心、调半径（圆可以伸出正方形，只算里面的部分），再撒点看看。',
          ]);
          let cx = 0.45, cy = 0.55, R = 0.3, rng2 = PR.rng(1777), sq = [], hitN = 0;
          const inDisk = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= R * R;
          function area() {   // 圆与单位正方形之交的面积：按 x 积分
            const N = 600; let s = 0;
            for (let i = 0; i < N; i++) {
              const x = (i + 0.5) / N, dx = x - cx;
              if (Math.abs(dx) >= R) continue;
              const h = Math.sqrt(R * R - dx * dx);
              s += Math.max(0, Math.min(1, cy + h) - Math.max(0, cy - h));
            }
            return s / N;
          }
          const F2 = W.figure(s2.fig, { title: '单位正方形里的均匀落点', legend: [['accent', '区域 $A$'], ['gold', '落在 $A$ 里'], ['blue', '落在外面']] });
          const q = new Plot(F2.body, {
            xmin: -0.08, xmax: 1.08, ymin: -0.08, ymax: 1.08, equal: true, height: 260, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.rect(0, 0, 1, 1, { fill: Theme.a('blue', 0.06), color: Theme.a('ink2', 0.7), width: 1.2, glow: false });
              p.px(g => {
                g.save(); g.beginPath(); g.rect(p.X(0), p.Y(1), p.X(1) - p.X(0), p.Y(0) - p.Y(1)); g.clip();
                g.beginPath(); g.ellipse(p.X(cx), p.Y(cy), Math.abs(p.sx(R)), Math.abs(p.sy(R)), 0, 0, TAU);
                g.fillStyle = Theme.a('accent', 0.25); g.fill(); g.strokeStyle = c.accent; g.lineWidth = 1.6; g.stroke();
                g.restore();
                sq.forEach(([x, y]) => { g.fillStyle = inDisk(x, y) ? c.gold : Theme.a('blue', 0.55); g.fillRect(p.X(x) - 1.1, p.Y(y) - 1.1, 2.4, 2.4); });
              });
            },
          });
          q.handle({ get: () => [cx, cy], set: (x, y) => { cx = U.clamp(x, 0, 1); cy = U.clamp(y, 0, 1); recount2(); }, color: 'accent' });
          const sR = W.slider({ label: '半径', min: 0.05, max: 0.7, step: 0.01, value: R, color: 'accent', onInput: v => { R = v; recount2(); } });
          F2.controls.append(sR);
          PR.simPanel(F2.controls, {
            steps: [1, 10, 100, 1000], verb: '撒',
            onStep: k => { for (let t = 0; t < k; t++) sq.push([rng2(), rng2()]); if (sq.length > 4000) sq = sq.slice(-4000); recount2(); if (sq.length >= 100) ctx.award('w3-lebesgue'); },
            onReset: () => { rng2 = PR.rng(PR.seed()); sq = []; recount2(); },
          });
          const ro2 = W.readouts(s2.fig);
          const rA = W.readout('面积（正方形内）', { parent: ro2, color: 'accent', big: true });
          const rF2 = W.readout('落进 $A$ 的频率', { parent: ro2, color: 'gold' });
          const rN2 = W.readout('撒了', { parent: ro2 });
          function recount2() { hitN = 0; sq.forEach(([x, y]) => { if (inDisk(x, y)) hitN++; }); rA.set(f3(area())); rF2.set(sq.length ? f3(hitN / sq.length) : '—'); rN2.set(PR.big(sq.length) + ' 个'); q.request(); }
          recount2();
        },
      },

      /* ================= 4 悖论：伯特兰的三根弦 ================= */
      {
        id: 'bertrand', kind: 'paradox', title: '伯特兰的三根弦',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const sh = MU.map(F => 1 - F(Math.sqrt(1 - 0.0625)));      // 弦长 < 0.5 ⇔ d > √(1−1/16)
          U.paras(text, [
            '卷一第三章的最后一幕里，伯特兰的弦（1889）只是一个预告：三种"随机地画一条弦"的方法，给出三个答案。现在可以把话说完了。',
            '问题是：在单位圆里随机画一条弦，它比内接正三角形的边（长 $\\sqrt3$）更长的概率是多少？右上图让三种方法**同时**撒弦，只画出每条弦的中点。',
          ]);
          W.quiz(text, {
            q: '先想一想：三种画法里，哪一种画出**很短的弦**（短于 0.5）的概率最大？',
            options: ['两个端点', '半径上一点', '圆内一点', '三种一样'], answer: 0,
            explain: '三种画法给短弦的概率分别约是 ' + sh.map(v => f3(v)).join('、') + '。两个端点随机时，端点常常挨得很近，短弦最多；右上图里，它的中点在圆周附近格外密。',
            wrongExplain: '是"两个端点"：三者分别约是 ' + sh.map(v => f3(v)).join('、') + '。两个端点随机时常常挨得很近，短弦最多；右上图里，它的中点在圆周附近格外密。',
          });
          U.paras(text, [
            '一条弦（不过圆心的）由它的中点决定。中点到圆心的距离记作 $d$，弦长是 $2\\sqrt{1-d^2}$，"够长"就是 $d<\\tfrac12$。三种方法的区别，全在 $d$ 怎样分布：',
          ]);
          W.keybox(text, {
            title: '三种方法 = 三个测度',
            tex: '\\mu_1(d<t)=\\tfrac2\\pi\\arcsin t,\\qquad \\mu_2(d<t)=t,\\qquad \\mu_3(d<t)=t^2',
            note: '取 $t=\\tfrac12$：$\\tfrac13,\\ \\tfrac12,\\ \\tfrac14$。方法一：圆心角 $\\alpha$ 在 $[0,\\pi]$ 上均匀，$d=\\cos\\frac\\alpha2$；方法二：$d$ 本身均匀；方法三：中点落进半径 $t$ 的小圆，概率是面积比 $t^2$。',
          });
          U.paras(text, [
            '**"随机"不完整，要说是哪一个测度。**三个答案都没有算错，它们回答的是三个不同的问题。下一段长镜头把三朵"中点云"慢慢撒出来；之后的案例里，杰恩斯会论证：在一种具体的物理情形里，只有一个测度说得通。',
          ]);

          let rng = PR.rng(1889), view = 0;
          const S = [[], [], []];
          const F = W.figure(fig, { title: '三种方法，同时撒弦', legend: [['gold', '中点 · 弦'], ['violet', '$d=\\tfrac12$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 9.6, ymin: 0, ymax: 3.75, height: 220, axes: false, grid: false,
            draw(p) {
              const c = C();
              [1.6, 4.8, 8.0].forEach((x0, m) => {
                const fr = circFrame(p, x0, 2.1, 1.4);
                p.px(g => {
                  g.strokeStyle = c.ink2; g.lineWidth = 1.4; g.beginPath(); g.arc(fr.ox, fr.oy, fr.k, 0, TAU); g.stroke();
                  g.strokeStyle = Theme.a('violet', 0.8); g.setLineDash([3, 3]); g.lineWidth = 1; g.beginPath(); g.arc(fr.ox, fr.oy, fr.k / 2, 0, TAU); g.stroke(); g.setLineDash([]);
                  const L0 = S[m];
                  if (view === 0) {
                    L0.forEach(ch => { g.fillStyle = ch.d < 0.5 ? c.accent : Theme.a('gold', 0.75); g.fillRect(fr.X(ch.m[0]) - 0.8, fr.Y(ch.m[1]) - 0.8, 1.7, 1.7); });
                  } else {
                    g.lineWidth = 0.6;
                    const last = L0.slice(-400);
                    last.forEach(ch => { g.strokeStyle = ch.d < 0.5 ? Theme.a('accent', 0.35) : Theme.a('blue', 0.25); g.beginPath(); g.moveTo(fr.X(ch.a[0]), fr.Y(ch.a[1])); g.lineTo(fr.X(ch.b[0]), fr.Y(ch.b[1])); g.stroke(); });
                  }
                });
                p.label(METH[m], x0, 0.22, { align: 'center', size: 12, color: c.ink2 });
              });
            },
          });
          const sV = W.seg([{ label: '只看中点', value: 0 }, { label: '画弦（最近 400 条）', value: 1 }], { value: view, onChange: v => { view = v; p.request(); } });
          F.controls.append(sV);
          PR.simPanel(F.controls, {
            steps: [10, 100, 2000], verb: '撒',
            onStep: k => { for (let t = 0; t < k; t++) for (let m = 0; m < 3; m++) S[m].push(chord(rng, m)); S.forEach((L0, m) => { if (L0.length > 6000) S[m] = L0.slice(-6000); }); upd(); },
            onReset: () => { rng = PR.rng(PR.seed()); S.forEach(L0 => { L0.length = 0; }); upd(); },
          });
          F.setCaption('朱色的点：中点落在紫色小圆里——弦够长。');
          const ro = W.readouts(fig);
          const rs = [0, 1, 2].map(m => W.readout(METH[m] + '：够长', { parent: ro, color: 'gold' }));
          const rN = W.readout('各撒了', { parent: ro });

          let ell = Math.sqrt(3), sel = 0;
          const F2 = W.figure(fig, { title: '$d$ 的三种分布（密度）', legend: [['blue', '密度'], ['accent', '弦长 $>\\ell$'], ['gold', '模拟']] });
          const q = new Plot(F2.body, {
            xmin: -0.04, xmax: 1.04, ymin: -0.15, ymax: 3.1, height: 200, xstep: 0.25, ystep: 1, minor: false, xlabel: '', ylabel: '', xfmt: x => U.fmt(x, 2), yfmt: y => U.fmt(y, 0),
            draw(p) {
              const c = C(), t = Math.sqrt(Math.max(0, 1 - ell * ell / 4));
              // 模拟直方图
              const L0 = S[sel];
              if (L0.length) {
                const B = new Array(25).fill(0); L0.forEach(ch => { B[Math.min(24, Math.floor(ch.d * 25))]++; });
                B.forEach((v, i) => { const h = v / L0.length * 25; if (h) p.rect(i / 25, 0, 1 / 25, Math.min(h, 3.05), { fill: Theme.a('gold', 0.45), stroke: false }); });
              }
              p.shade(x => Math.min(3.05, DEN[sel](x)), 0, Math.min(t, 0.999), { fill: Theme.a('accent', 0.3) });
              DEN.forEach((f, m) => p.fn(x => Math.min(3.05, f(x)), { color: m === sel ? c.blue : Theme.a('blue', 0.3), width: m === sel ? 2.4 : 1.2, from: 0, to: 0.999 }));
              p.vline(t, { color: c.accent, width: 1.2, dash: [4, 4] });
            },
          });
          const sSel = W.seg(METH.map((m, i) => ({ label: m, value: i })), { value: sel, onChange: v => { sel = v; upd(); } });
          const sL = W.slider({ label: '弦长 $\\ell$', min: 0.05, max: 1.98, step: 0.01, value: ell, color: 'accent', fmt: v => U.fmt(v, 2, { fixed: true }), onInput: v => { ell = v; upd(); } });
          F2.controls.append(sSel, sL);
          const ro2 = W.readouts(fig);
          const rm = [0, 1, 2].map(m => W.readout('$\\mu_' + (m + 1) + '$(弦长 $>\\ell$)', { parent: ro2, color: 'blue' }));
          function upd() {
            const n = S[0].length;
            S.forEach((L0, m) => { const k = L0.filter(ch => ch.d < 0.5).length; rs[m].set(L0.length ? f3(k / L0.length) : '—'); });
            rN.set(PR.big(n) + ' 条');
            const t = Math.sqrt(Math.max(0, 1 - ell * ell / 4));
            rm.forEach((r, m) => r.set(f3(MU[m](t))));
            F2.setCaption('弦长 $>\\ell$ ⇔ $d<\\sqrt{1-\\ell^2/4}=' + f3(t) + '$：朱色面积就是概率。$\\ell=\\sqrt3$ 时是 $\\tfrac13,\\tfrac12,\\tfrac14$。');
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 6 案例 · 物理学：往圆上扔草秆 ================= */
      {
        id: 'jaynes', kind: 'case', tag: '物理学', title: '往圆上扔草秆',
        render(body, ctx) {
          /* ---- 第一节：不变性 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '伯特兰的结论是：问题没说清楚。1973 年，物理学家杰恩斯在《物理学基础》（Foundations of Physics）上发表《适定的问题》，换了一种问法：**从远处把长长的草秆随手扔向地上画的一个圆**，草秆与圆相交成一条弦。',
            '题目没说圆有多大、画在哪里。杰恩斯的论证是：既然如此，一个说得通的答案就不该因为圆大一点、挪一点而改变——它必须在**缩放**与**平移**下不变。',
            '这个要求足以定出答案：只有"$d$ 均匀"（方法二，$\\tfrac12$）的那一阵"草秆雨"，在任何一个圆上看都一样。',
            '右图下一阵"雨"：每种雨都按一种方法、对蓝色大圆定义。拖动朱色小圆、调它的半径，看小圆里的弦还服不服从同一个测度。',
          ]);
          W.callout(s1.text, { kind: 'think', title: '试一试', text: '方法一的雨：换一个小一点的**同心**圆，分布就变了样（不满足缩放不变）。方法三的雨：把小圆**挪开**，分布也变了样（不满足平移不变）。只有方法二两种检验都经得起。' });

          const NL = 24000;
          const RAIN = [0, 1, 2].map(m => {
            const r = PR.rng(1973 + m), out = new Float64Array(NL * 3);
            for (let i = 0; i < NL; i++) {
              const ch = chord(r, m);
              let th = Math.atan2(ch.m[1], ch.m[0]);
              if (ch.d < 1e-12) th = r() * TAU;
              out[i * 3] = Math.cos(th); out[i * 3 + 1] = Math.sin(th); out[i * 3 + 2] = ch.d;
            }
            return out;
          });
          let rain = 1, ccx = 0, ccy = 0, cr = 0.5;
          let hist = new Array(10).fill(0), nHit = 0, nLong = 0;
          function compute() {
            const Rn = RAIN[rain];
            hist = new Array(10).fill(0); nHit = 0; nLong = 0;
            for (let i = 0; i < NL; i++) {
              const s = Math.abs(ccx * Rn[i * 3] + ccy * Rn[i * 3 + 1] - Rn[i * 3 + 2]);
              if (s < cr) { const dd = s / cr; nHit++; hist[Math.min(9, Math.floor(dd * 10))]++; if (dd < 0.5) nLong++; }
            }
          }
          const F = W.figure(s1.fig, { title: '一阵"草秆雨"与一个小圆', legend: [['blue', '大圆（定义雨）'], ['accent', '小圆'], ['gold', '草秆']] });
          const p = new Plot(F.body, {
            xmin: -1.15, xmax: 1.15, ymin: -1.1, ymax: 1.1, equal: true, height: 230, axes: false, grid: false,
            draw(p) {
              const c = C(), Rn = RAIN[rain];
              p.px(g => {
                g.lineWidth = 0.7;
                for (let i = 0; i < 260; i++) {
                  const nx = Rn[i * 3], ny = Rn[i * 3 + 1], d = Rn[i * 3 + 2], h = Math.sqrt(Math.max(0, 1 - d * d));
                  const mx = nx * d, my = ny * d;
                  g.strokeStyle = Theme.a('gold', 0.3);
                  g.beginPath(); g.moveTo(p.X(mx - ny * h), p.Y(my + nx * h)); g.lineTo(p.X(mx + ny * h), p.Y(my - nx * h)); g.stroke();
                }
              });
              p.circle(0, 0, 1, { color: c.blue, width: 2 });
              p.circle(ccx, ccy, cr, { color: c.accent, width: 2.2, fill: Theme.a('accent', 0.1) });
            },
          });
          const clampC = () => { const m = Math.hypot(ccx, ccy), lim = Math.max(0, 1 - cr); if (m > lim) { ccx *= lim / (m || 1); ccy *= lim / (m || 1); } };
          p.handle({ get: () => [ccx, ccy], set: (x, y) => { ccx = x; ccy = y; clampC(); upd(); }, color: 'accent' });
          const sRain = W.seg(METH.map((m, i) => ({ label: '方法' + '一二三'[i], value: i })), { value: rain, onChange: v => { rain = v; upd(); } });
          const sR = W.slider({ label: '小圆半径', min: 0.15, max: 1, step: 0.01, value: cr, color: 'accent', onInput: v => { cr = v; clampC(); upd(); } });
          F.controls.append(sRain, sR);
          F.setCaption('小圆要留在大圆里面（穿过小圆的草秆都穿过大圆）。');
          const F2 = W.figure(s1.fig, { title: '小圆里，$d/r$ 的分布', legend: [['gold', '小圆里的弦'], ['blue', '这阵雨在大圆上的分布']] });
          const q = new Plot(F2.body, {
            xmin: -0.03, xmax: 1.03, ymin: -0.12, ymax: 3, height: 170, xstep: 0.5, ystep: 1, minor: false, xlabel: '', ylabel: '', xfmt: x => U.fmt(x, 1), yfmt: y => U.fmt(y, 0),
            draw(p) {
              const c = C();
              hist.forEach((v, i) => { const h = nHit ? v / nHit * 10 : 0; if (h) p.rect(i / 10 + 0.005, 0, 0.09, Math.min(2.95, h), { fill: Theme.a('gold', 0.7), stroke: false }); });
              p.fn(x => Math.min(2.95, DEN[rain](x)), { color: c.blue, width: 2, from: 0, to: 0.999 });
            },
          });
          const ro = W.readouts(s1.fig);
          const rH = W.readout('穿过小圆的草秆', { parent: ro });
          const rLg = W.readout('小圆里"够长"', { parent: ro, color: 'gold', big: true });
          const rBig = W.readout('这阵雨在大圆上', { parent: ro, color: 'blue' });
          function upd() {
            compute();
            rH.set(PR.big(nHit)); rLg.set(nHit ? f3(nLong / nHit) : '—'); rBig.set(tx(['\\tfrac13', '\\tfrac12', '\\tfrac14'][rain]));
            p.request(); q.request();
          }
          upd();

          /* ---- 第二节：128 根草秆 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '杰恩斯没有停在论证上。他在论文里写道：他和查尔斯·泰勒（Charles E. Tyler）真的做了这个实验——站着把扫帚上的草秆扔向地板上一个直径 5 英寸的圆。',
            '他们把弦长分成十档，128 次成功的投掷与"$d$ 均匀"的预测相符，卡方值"低得令人尴尬"。他也说：实验结果由别人来报告，会更有说服力。',
            '右图把实验模拟一遍：草秆的位置与方向随意（在比圆大得多的区域里均匀），扔到有 128 根穿过圆为止。弦长按方法二的预测分成十个等概率的档，每档应有 12.8 根。',
            '$\\chi^2=\\sum\\frac{(\\text{实际}-\\text{预期})^2}{\\text{预期}}$ 衡量偏离：预测正确时它通常在 9 上下（十档，自由度 9）。拿同一批数据去比方法一、方法三的预测，看看差多少。',
          ]);
          W.callout(s2.text, { kind: 'note', title: '回看', text: '"随机"不是一个形容词，而是一个具体的测度。在"随手扔草秆"这个物理情形里，对称性（缩放、平移）选定了它，而且可以用实验检验。换一种物理情形（比如在圆周上转两次指针定端点），测度就换成别的。' });

          const CDF = [u => 2 / Math.PI * Math.asin(u), u => 1 - Math.sqrt(Math.max(0, 1 - u * u)), u => u * u];
          const EDGE = U.range(11).map(k => Math.sqrt(Math.max(0, 1 - Math.pow(1 - k / 10, 2))));
          EDGE[10] = 1;
          const EXP = CDF.map(F => U.range(10).map(k => 128 * (F(EDGE[k + 1]) - F(EDGE[k]))));
          let seed = 128, obs = null, thrown = 0, last = [];
          function toss() {
            const r = PR.rng(seed), o = new Array(10).fill(0);
            let hits = 0, n = 0; last = [];
            while (hits < 128) {
              n++;
              const x = (2 * r() - 1) * 8, y = (2 * r() - 1) * 8, th = r() * Math.PI;
              const nx = -Math.sin(th), ny = Math.cos(th), dd = Math.abs(x * nx + y * ny);
              if (dd < 1) {
                hits++;
                const u = Math.sqrt(1 - dd * dd);
                let k = 0; while (k < 9 && u >= EDGE[k + 1]) k++;
                o[k]++;
                if (last.length < 128) last.push([nx, ny, x * nx + y * ny]);
              }
            }
            obs = o; thrown = n;
          }
          const chi = E => obs.reduce((s, v, k) => s + (v - E[k]) * (v - E[k]) / E[k], 0);
          toss();
          const F3 = W.figure(s2.fig, { title: '128 根穿过圆的草秆：弦长分十档', legend: [['gold', '实际'], ['blue', '方法二的预期'], ['violet', '方法一'], ['green', '方法三']] });
          const w = new Plot(F3.body, {
            xmin: 0.3, xmax: 10.7, ymin: -2, ymax: 40, height: 230, xstep: 1, ystep: 10, minor: false, xlabel: '', ylabel: '', xfmt: x => String(x), yfmt: y => U.fmt(y, 0),
            draw(p) {
              PR.bars(p, { xs: U.range(10).map(k => k + 1), theory: EXP[1], sample: obs, w: 0.62 });
              p.path(EXP[0].map((v, k) => [k + 1, v]), { color: C().violet, width: 1.6, dash: [5, 4] });
              p.path(EXP[2].map((v, k) => [k + 1, v]), { color: C().green, width: 1.6, dash: [5, 4] });
            },
          });
          F3.controls.append(W.btn('再扔 128 根', () => { seed = PR.seed(); toss(); upd3(); }, { small: true, icon: 'refresh' }));
          F3.setCaption('第 1 档是最短的弦，第 10 档最长。虚线是另两种测度的预期。');
          const ro3 = W.readouts(s2.fig);
          const c2 = W.readout('$\\chi^2$ · 方法二', { parent: ro3, color: 'blue', big: true });
          const c1 = W.readout('$\\chi^2$ · 方法一', { parent: ro3, color: 'violet' });
          const c3 = W.readout('$\\chi^2$ · 方法三', { parent: ro3, color: 'green' });
          const cn = W.readout('一共扔了', { parent: ro3 });
          function upd3() { c2.set(U.fmt(chi(EXP[1]), 1, { fixed: true })); c1.set(U.fmt(chi(EXP[0]), 1, { fixed: true })); c3.set(U.fmt(chi(EXP[2]), 1, { fixed: true })); cn.set(PR.big(thrown) + ' 根'); w.request(); }
          upd3();
        },
      },

      /* ================= 7 讲解：一步一步拼出来 ================= */
      {
        id: 'product', kind: 'lesson', title: '一步一步拼出来',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const LM = PR2.toyLM;
          W.why(text, { text: '模型的每一条无穷长输出，概率都是 0，没法逐条给概率。可是"前 $n$ 个字是什么"只涉及有限步，它的概率可以一步一步乘出来。' });
          U.paras(text, [
            '**终极问题**：大模型每一步只告诉我们"已知前面写了什么，下一个字的条件概率"。卷一的乘法公式把它们连起来：',
          ]);
          W.keybox(text, { title: '柱集的概率', tex: 'P(\\cB{x_1x_2\\cdots x_n})=P(x_1)\\,P(x_2\\mid x_1)\\cdots P(x_n\\mid x_1\\cdots x_{n-1})', note: '"前 $n$ 个字是 $x_1\\cdots x_n$"是一个**柱集**（第二章）：只约束前 $n$ 个字，后面随意。' });
          U.paras(text, [
            '画在 [0, 1] 上：第一个字按 $P(x_1)$ 把线段切成 59 段（玩具模型有 59 个字，示意）；选定一段，再按 $P(x_2\\mid x_1)$ 切这一段……和第一章抛硬币劈线段一样，只是切得不均匀。柱集就是一段{b|区间}，长度是一路乘下来的积。',
            '这些长度是"相容"的：一个柱集的各个子段加起来正好是它自己。**卡拉泰奥多里延拓定理**保证，满足相容与可数可加的这些数，能唯一地延拓成柱集所生成的 σ-代数上的一个概率测度。',
            '于是第二章的"《三体》出现在某处"——柱集的可数并——有了**确定的**概率。无穷长的输出，从此有了概率可谈。',
          ]);
          W.callout(text, { kind: 'think', title: '换成"只取前 5 个"', text: '截断采样里，被丢掉的字概率恰好是 0：它们在线段上**没有位置**。以它们开头的柱集，长度是 0。终章会回到这里。' });

          const MODES = [{ label: '温度 1', o: { T: 1 } }, { label: '温度 0.5', o: { T: 0.5 } }, { label: '只取前 5 个', o: { T: 1, topK: 5 } }];
          let mode = 0, prefix = (ctx.state.prefix || [LM.idx('三')]).slice(), rng = PR.rng(2024);
          const ROWS = 5;
          const opts = () => MODES[mode].o;
          const rows = () => { const s = Math.max(0, prefix.length + 1 - ROWS); return U.range(prefix.length + 1 - s).map(i => i + s); };
          const probsAt = k => LM.probs(k === 0 ? -1 : prefix[k - 1], opts());
          function cumOf(ps, j) { let s = 0; for (let i = 0; i < j; i++) s += ps[i]; return s; }
          const yOf = i => ROWS - 1 - i;   // 第 i 个可见行的纵坐标（底边）
          const F = W.figure(fig, { title: '前 $n$ 个字 = [0, 1] 上的一段', legend: [['green', '选定的字（柱集）'], ['blue', '其他字'], ['gold', '按模型抽']] });
          const p = new Plot(F.body, {
            xmin: -0.02, xmax: 1.02, ymin: -0.1, ymax: ROWS - 0.05, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), R = rows();
              R.forEach((k, i) => {
                const ps = probsAt(k), y = yOf(i), h = 0.5;
                let s = 0;
                p.px(g => {
                  for (let j = 0; j < ps.length; j++) {
                    if (ps[j] <= 0) continue;
                    const x0 = p.X(s), x1 = p.X(s + ps[j]);
                    const isSel = k < prefix.length && prefix[k] === j;
                    g.fillStyle = isSel ? Theme.a('green', 0.75) : Theme.a('blue', j % 2 ? 0.22 : 0.38);
                    g.fillRect(x0, p.Y(y + h), Math.max(0.6, x1 - x0 - 0.5), p.Y(y) - p.Y(y + h));
                    s += ps[j];
                  }
                });
                s = 0;
                for (let j = 0; j < ps.length; j++) {
                  if (ps[j] <= 0) continue;
                  const wpx = p.sx(ps[j]);
                  if (wpx > 13) p.label(LM.vocab[j], s + ps[j] / 2, y + h / 2, { align: 'center', size: Math.min(14, wpx * 0.8), serif: true, color: c.ink });
                  s += ps[j];
                }
                p.label(k === 0 ? '第 1 字' : '第 ' + (k + 1) + ' 字', -0.01, y + h + 0.13, { size: 10.5, color: c.muted });
                if (k < prefix.length && i < R.length - 1) {
                  const a = cumOf(ps, prefix[k]), b = a + ps[prefix[k]];
                  p.seg(a, y, 0, y - 0.5, { color: Theme.a('green', 0.8), width: 1.2, dash: [3, 3], glow: false });
                  p.seg(b, y, 1, y - 0.5, { color: Theme.a('green', 0.8), width: 1.2, dash: [3, 3], glow: false });
                }
              });
            },
          });
          p.pointer({ down: (x, y) => {
            const R = rows();
            const ii = R.findIndex((k, idx) => { const yy = yOf(idx); return y >= yy - 0.02 && y <= yy + 0.52; });
            if (ii < 0) return;
            const k = R[ii], ps = probsAt(k);
            let s = 0, j = -1;
            for (let t = 0; t < ps.length; t++) { if (ps[t] > 0 && x >= s && x < s + ps[t]) { j = t; break; } s += ps[t]; }
            if (j < 0) return;
            prefix = prefix.slice(0, k).concat([j]);
            changed();
          } });
          const sM = W.seg(MODES.map((m, i) => ({ label: m.label, value: i })), { value: mode, onChange: v => { mode = v; fixPrefix(); changed(); } });
          F.controls.append(sM);
          const row = el('div', { class: 'btn-row' },
            W.btn('按模型写下一个字', () => { if (prefix.length >= 12) { ctx.toast('最多 12 个字'); return; } prefix.push(LM.sample(rng, prefix.length ? prefix[prefix.length - 1] : -1, opts())); changed(); }, { small: true, kind: 'primary', icon: 'step' }),
            W.btn('重来', () => { prefix = []; changed(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.controls.append(row);
          F.setCaption('点任意一行里的一个字：把那一步改成它。每一行是上一行绿色那段的放大。');
          const ro = W.readouts(fig);
          const rP = W.readout('前缀', { parent: ro, color: 'green' });
          const rL = W.readout('区间长度 = 概率', { parent: ro, color: 'blue', big: true });
          const rS = W.readout('最后一步的条件概率', { parent: ro });
          function fixPrefix() {   // 截断后，概率为 0 的字从那里截掉
            for (let k = 0; k < prefix.length; k++) { if (probsAt(k)[prefix[k]] <= 0) { prefix = prefix.slice(0, k); break; } }
          }
          function changed() {
            ctx.state.prefix = prefix.slice(); ctx.save();
            let len = 1, a = 0, lastP = null;
            prefix.forEach((j, k) => { const ps = probsAt(k); a += len * cumOf(ps, j); len *= ps[j]; lastP = ps[j]; });
            rP.set(prefix.length ? '「' + LM.text(prefix) + '」' : '（空）');
            rL.set(prefix.length ? sciTxt(len, 2) : '1');
            rS.set(lastP == null ? '—' : sciTxt(lastP, 2));
            if (prefix.length >= 3) ctx.award('w3-ext');
            p.request();
          }
          fixPrefix(); changed();
        },
      },

      /* ================= 8 应用 · 几何：布丰投针 ================= */
      {
        id: 'buffon', kind: 'world', tag: '几何', title: '布丰投针',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const lz = 2 * (5 / 6) * 3408 / 1808, pz = 5 / (3 * Math.PI), sdz = Math.PI * Math.sqrt(pz * (1 - pz) / 3408) / pz;
          U.paras(text, [
            '1777 年，博物学家布丰发表了这个问题（他在 1733 年就提出过）：地板上画着间距为 $d$ 的平行线，随手扔一根长 $l\\le d$ 的针，它压到线的概率是多少？',
          ]);
          guessThen(text, ctx, {
            id: 'v2.measure.buffon',
            label: '针长恰好是线距的一半（$l=d/2$），压线的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => pct(v), truth: 1 / Math.PI,
          }, () => [
            P('描述一次投掷要两个数：针的中点到最近一条线的距离 $y\\in[0,\\tfrac d2]$，针与线的夹角 $\\theta\\in[0,\\tfrac\\pi2]$。"随手一扔"= 这两个数在长方形里**均匀**——概率又是面积（右下图）。'),
            P('压线当且仅当 $y\\le\\tfrac l2\\sin\\theta$。曲线下的面积是 $\\int_0^{\\pi/2}\\tfrac l2\\sin\\theta\\,d\\theta=\\tfrac l2$，长方形的面积是 $\\tfrac{\\pi d}4$：'),
            el('div', { html: U.md('$$P=\\frac{l/2}{\\pi d/4}=\\frac{2l}{\\pi d}.$$') }),
            P('$l=d/2$ 时是 $\\tfrac1\\pi\\approx' + f3(1 / Math.PI) + '$。'),
          ]);
          U.paras(text, [
            'π 出现在扔针游戏里，于是可以反过来**用扔针估计 π**：扔 $n$ 次、压线 $k$ 次，$\\pi\\approx\\dfrac{2l\\,n}{d\\,k}$。',
            '1901 年，意大利数学家拉扎里尼报告：针长与线距之比 5/6，扔了 3408 次，压线 1808 次，得到 $\\pi\\approx' + U.fmt(lz, 7, { fixed: true }) + '$——正是 $\\tfrac{355}{113}$，误差不到千万分之三。',
            '这好得可疑：扔 3408 次，估计值的标准差约为 ' + U.fmt(sdz, 2) + '。注意 $3408=16\\times213$，$1808=16\\times113$，而每扔 213 次的期望压线数恰好约是 ' + U.fmt(213 * pz, 2) + '。一种常见的解释是：他按 213 次一组地扔，碰上压线数正好是 113 的倍数就停了手。',
          ]);

          let ratio = 0.5, rng = PR.rng(1901), ndl = [], k = 0, n = 0;
          const F = W.figure(fig, { title: '地板与针', legend: [['accent', '压线'], ['blue', '没压线'], ['ink2', '平行线']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 6, ymin: 0, ymax: 3, equal: true, height: 190, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let yy = 0; yy <= 3; yy++) p.seg(0, yy, 6, yy, { color: Theme.a('ink2', 0.7), width: 1.2, glow: false });
              p.px(g => {
                g.lineWidth = 1.6;
                ndl.slice(-200).forEach(([x, y, th, hit]) => {
                  const dx = ratio / 2 * Math.cos(th), dy = ratio / 2 * Math.sin(th);
                  g.strokeStyle = hit ? c.accent : Theme.a('blue', 0.7);
                  g.beginPath(); g.moveTo(p.X(x - dx), p.Y(y - dy)); g.lineTo(p.X(x + dx), p.Y(y + dy)); g.stroke();
                });
              });
            },
          });
          const sL = W.slider({ label: '针长 $l/d$', min: 0.1, max: 1, step: 0.01, value: ratio, color: 'accent', fmt: v => U.fmt(v, 2, { fixed: true }), onInput: v => { ratio = v; ndl = []; k = 0; n = 0; upd(); } });
          F.controls.append(sL);
          PR.simPanel(F.controls, {
            steps: [1, 10, 100, 10000], verb: '扔',
            onStep: m => {
              for (let t = 0; t < m; t++) {
                const x = 0.3 + 5.4 * rng(), y = 3 * rng(), th = rng() * Math.PI;
                const yy = y - Math.floor(y), dist = Math.min(yy, 1 - yy), hit = dist <= ratio / 2 * Math.sin(th);
                n++; if (hit) k++;
                ndl.push([x, y, th, hit]);
              }
              if (ndl.length > 3000) ndl = ndl.slice(-3000);
              upd();
            },
            onReset: () => { rng = PR.rng(PR.seed()); ndl = []; k = 0; n = 0; upd(); },
          });
          const ro = W.readouts(fig);
          const rT = W.readout('$2l/(\\pi d)$', { parent: ro, color: 'blue' });
          const rF = W.readout('压线频率', { parent: ro, color: 'gold' });
          const rPi = W.readout('估计的 π', { parent: ro, color: 'accent', big: true });
          const rN = W.readout('扔了', { parent: ro });

          const F2 = W.figure(fig, { title: '每一次投掷 = 长方形里的一点', legend: [['accent', '$y\\le\\frac l2\\sin\\theta$'], ['gold', '投掷']] });
          const q = new Plot(F2.body, {
            xmin: -0.08, xmax: Math.PI / 2 + 0.08, ymin: -0.04, ymax: 0.54, height: 170, xstep: Math.PI / 4, ystep: 0.25, minor: false, xlabel: '', ylabel: '',
            xfmt: x => ['0', 'π/4', 'π/2'][Math.round(x / (Math.PI / 4))] || '', yfmt: y => U.fmt(y, 2),
            draw(p) {
              const c = C();
              p.rect(0, 0, Math.PI / 2, 0.5, { fill: Theme.a('blue', 0.06), color: Theme.a('ink2', 0.6), width: 1, glow: false });
              p.shade(t => ratio / 2 * Math.sin(t), 0, Math.PI / 2, { fill: Theme.a('accent', 0.3) });
              p.fn(t => ratio / 2 * Math.sin(t), { color: c.accent, from: 0, to: Math.PI / 2, width: 2 });
              p.px(g => {
                ndl.slice(-600).forEach(([x, y, th, hit]) => {
                  const yy = y - Math.floor(y), dist = Math.min(yy, 1 - yy), t = th > Math.PI / 2 ? Math.PI - th : th;
                  g.fillStyle = hit ? c.gold : Theme.a('gold', 0.35);
                  g.fillRect(p.X(t) - 1.1, p.Y(dist) - 1.1, 2.3, 2.3);
                });
              });
            },
          });
          F2.setCaption('横轴：夹角 $\\theta$；纵轴：中点到最近一条线的距离 $y$（线距取 1）。');
          function upd() {
            rT.set(f3(2 * ratio / Math.PI)); rF.set(n ? f3(k / n) : '—'); rPi.set(k ? U.fmt(2 * ratio * n / k, 4, { fixed: true }) : '—'); rN.set(PR.big(n) + ' 次');
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 9 应用 · 日常：约会问题 ================= */
      {
        id: 'date', kind: 'world', tag: '日常', title: '约会问题',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '两人约好下午 1 点到 2 点之间在咖啡馆见面，各自在这一小时里随机到达。先到的人等 15 分钟，等不到就走。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.measure.date',
            label: '他们见上面的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.25, fmt: v => pct(v), truth: 7 / 16,
          }, v => [
            P('把两人的到达时刻 $(x,y)$（分钟）画成边长 60 的正方形里的一点。"各自随机到达"= 这一点在正方形里均匀——概率又是面积。'),
            P('见上面 ⇔ $|x-y|\\le15$：沿对角线的一条带子。带子外是两个直角边为 45 的三角形，合起来面积 $45^2$：'),
            el('div', { html: U.md('$$P=1-\\Big(\\frac{45}{60}\\Big)^2=\\frac{7}{16}\\approx' + f3(7 / 16) + '.$$') }),
            P(Math.abs(v - 7 / 16) <= 0.05 ? '你猜得很准。' : '你猜的是 ' + pct(v) + '。各等一刻钟，见面的机会还不到一半。'),
          ]);
          U.paras(text, [
            '右图改等待时间，撒点验证。各等半小时呢？$1-(\\tfrac12)^2=\\tfrac34$。',
          ]);
          W.callout(text, { kind: 'think', title: '藏着的假设', text: '"各自随机"里还藏着一个假设：两人的到达时刻**独立**。这时正方形上的测度才是"长度 × 长度"——面积。要是两人约好一起出门，测度就集中在对角线附近，答案完全不同。' });

          let wt = 15, rng = PR.rng(716), pts = [], hit = 0;
          const F = W.figure(fig, { title: '两人的到达时刻', legend: [['accent', '见上面'], ['gold', '撒的点'], ['blue', '错过']] });
          const p = new Plot(F.body, {
            xmin: -4, xmax: 64, ymin: -4, ymax: 64, equal: true, height: 290, xstep: 15, ystep: 15, minor: false, xlabel: '甲', ylabel: '乙', xfmt: x => U.fmt(x, 0), yfmt: y => U.fmt(y, 0),
            draw(p) {
              const c = C();
              p.rect(0, 0, 60, 60, { fill: Theme.a('blue', 0.08), color: Theme.a('ink2', 0.7), width: 1.2, glow: false });
              p.poly([[0, 0], [wt, 0], [60, 60 - wt], [60, 60], [60 - wt, 60], [0, wt]], { fill: Theme.a('accent', 0.28), color: c.accent, width: 1.4, glow: false });
              p.px(g => { pts.forEach(([x, y]) => { g.fillStyle = Math.abs(x - y) <= wt ? c.gold : Theme.a('blue', 0.6); g.fillRect(p.X(x) - 1.2, p.Y(y) - 1.2, 2.5, 2.5); }); });
            },
          });
          const sW = W.slider({ label: '各等（分钟）', min: 0, max: 60, step: 1, value: wt, color: 'accent', fmt: v => Math.round(v) + ' 分', onInput: v => { wt = Math.round(v); recount(); } });
          F.controls.append(sW);
          PR.simPanel(F.controls, {
            steps: [1, 10, 100, 1000], verb: '约',
            onStep: k => { for (let t = 0; t < k; t++) pts.push([60 * rng(), 60 * rng()]); if (pts.length > 4000) pts = pts.slice(-4000); recount(); },
            onReset: () => { rng = PR.rng(PR.seed()); pts = []; recount(); },
          });
          const ro = W.readouts(fig);
          const rA = W.readout('带子的面积占比', { parent: ro, color: 'accent', big: true });
          const rF = W.readout('见上面的频率', { parent: ro, color: 'gold' });
          const rN = W.readout('约了', { parent: ro });
          function recount() {
            hit = 0; pts.forEach(([x, y]) => { if (Math.abs(x - y) <= wt) hit++; });
            const th = 1 - Math.pow(1 - wt / 60, 2);
            rA.set(tx('1-\\big(1-\\tfrac{' + wt + '}{60}\\big)^2') + ' = ' + f3(th));
            rF.set(pts.length ? f3(hit / pts.length) : '—'); rN.set(PR.big(pts.length) + ' 次');
            p.request();
          }
          recount();
        },
      },

      /* ================= 10 应用 · 体育：飞镖 ================= */
      {
        id: 'darts', kind: 'world', tag: '体育', title: '飞镖：命中一点的概率是 0',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '飞镖落在靶上的位置是平面上的一个点。命中**恰好某一个点**的概率是多少？',
            '只要落点的分布没有让哪个点单独占着一份正的概率（连续分布都是这样），答案就是 0：这个点被每一个以它为心的小圆盖住，而半径 $\\rho\\to0$ 时小圆的概率趋于 0。',
            '可是"命中内靶心""命中三倍区"这样的**区域**有正的概率。均匀落在靶上时，它就是面积比；真实的选手不会均匀地扔——扔得准的人，落点集中在瞄准点附近。',
            '右图用一个示意模型：落点 = 瞄准点 + 标准差为 $\\sigma$ 的二维正态误差（靶的尺寸也是示意）。以瞄准点为心、半径 $\\rho$ 的小圆，概率是 $1-e^{-\\rho^2/2\\sigma^2}$；拖小 $\\rho$，看它怎样趋于 0。',
          ]);
          W.callout(text, { kind: 'world', title: '同一块靶，不同的测度', text: '$\\sigma$ 不同，就是不同的概率测度。"命中三倍区的概率"不是靶自己的性质，而是"谁在扔、瞄哪里"的性质——又一次：先说清是哪一个测度。' });

          let ax = 0, ay = 0.6, sig = 0.12, rho = 0.08, rng = PR.rng(180), pts = [], inR = 0;
          const RINGS = [[0, 0.04, 'accent'], [0.04, 0.09, 'green'], [0.58, 0.63, 'accent'], [0.95, 1, 'green']];
          const F = W.figure(fig, { title: '示意的靶', legend: [['gold', '落点'], ['violet', '半径 $\\rho$ 的小圆'], ['blue', '瞄准点']] });
          const p = new Plot(F.body, {
            xmin: -1.1, xmax: 1.1, ymin: -1.1, ymax: 1.1, equal: true, height: 280, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.circle(0, 0, 1, { fill: Theme.a('ink2', 0.06), color: Theme.a('ink2', 0.6), width: 1.2 });
              RINGS.forEach(([r0, r1, col]) => p.px(g => {
                g.beginPath(); g.arc(p.X(0), p.Y(0), Math.abs(p.sx(r1)), 0, TAU); if (r0 > 0) g.arc(p.X(0), p.Y(0), Math.abs(p.sx(r0)), 0, TAU, true);
                g.fillStyle = Theme.a(col, 0.28); g.fill('evenodd');
              }));
              for (let k = 0; k < 20; k++) { const t = (k + 0.5) / 20 * TAU; p.seg(0.09 * Math.cos(t), 0.09 * Math.sin(t), Math.cos(t), Math.sin(t), { color: Theme.a('ink2', 0.18), width: 1, glow: false }); }
              p.px(g => { pts.slice(-1500).forEach(([x, y]) => { g.fillStyle = Theme.a('gold', 0.8); g.fillRect(p.X(x) - 1.1, p.Y(y) - 1.1, 2.3, 2.3); }); });
              p.circle(ax, ay, rho, { color: c.violet, width: 1.8 });
            },
          });
          p.handle({ get: () => [ax, ay], set: (x, y) => { const m = Math.hypot(x, y); ax = m > 1 ? x / m : x; ay = m > 1 ? y / m : y; pts = []; inR = 0; upd(); }, color: 'blue' });
          const sS = W.slider({ label: '散布 $\\sigma$', min: 0.02, max: 0.4, step: 0.005, value: sig, color: 'gold', fmt: v => U.fmt(v, 3, { fixed: true }), onInput: v => { sig = v; pts = []; inR = 0; upd(); } });
          const sR = W.slider({ label: '小圆半径 $\\rho$', min: 0.001, max: 0.3, log: true, value: rho, color: 'violet', fmt: v => U.fmt(v, 3, { fixed: true }), onInput: v => { rho = v; recount(); } });
          F.controls.append(sS, sR);
          PR.simPanel(F.controls, {
            steps: [1, 10, 100, 1000], verb: '扔',
            onStep: k => { for (let t = 0; t < k; t++) pts.push([ax + sig * rng.normal(), ay + sig * rng.normal()]); if (pts.length > 20000) pts = pts.slice(-20000); recount(); },
            onReset: () => { rng = PR.rng(PR.seed()); pts = []; recount(); },
          });
          F.setCaption('拖动蓝点改瞄准点；靶的尺寸是示意。');
          const ro = W.readouts(fig);
          const rP = W.readout('$P(\\text{小圆})$', { parent: ro, color: 'violet', big: true });
          const rF = W.readout('落进小圆的频率', { parent: ro, color: 'gold' });
          const r0 = W.readout('$P(\\text{恰好那一点})$', { parent: ro, color: 'blue' });
          const rN = W.readout('扔了', { parent: ro });
          function recount() { inR = 0; pts.forEach(([x, y]) => { if (Math.hypot(x - ax, y - ay) <= rho) inR++; }); upd(); }
          function upd() {
            rP.set(sciTxt(1 - Math.exp(-rho * rho / (2 * sig * sig)), 2)); rF.set(pts.length ? f3(inR / pts.length) : '—');
            r0.set('0'); rN.set(PR.big(pts.length) + ' 次');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 生态学：样方 ================= */
      {
        id: 'quadrat', kind: 'world', tag: '生态学', title: '样方：用面积抽样',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一片草地里，地面有多少比例被某种植物盖住？没法一寸一寸地量。生态学家常用**样方**：在地上随机放一个小方框，估计框里被盖住的比例；放很多个，取平均。',
            '凭什么这样估计？"随机放"的意思是方框的位置在整块地上**均匀**：每一处被框到的机会相同。于是框里的覆盖比例平均起来，会接近整块地的覆盖率——面积测度上的抽样。',
            '右图的草地是示意的（朱色是植物盖住的地方）。换成"只放在路边"：方框只落在南边一条窄带里，那是另一个测度，估计就偏了。',
          ]);
          W.callout(text, { kind: 'think', title: '方便 ≠ 随机', text: '把样方放在好走的地方、看着"有代表性"的地方，都等于悄悄换了测度。估计要可靠，位置得由随机数来定，而不是由人来挑。' });

          const r0 = PR.rng(1935), BL = [];
          for (let i = 0; i < 11; i++) BL.push([r0(), 0.25 + 0.75 * r0(), 0.05 + 0.13 * r0()]);
          BL.push([0.2, 0.08, 0.06], [0.75, 0.05, 0.05]);
          const cov = (x, y) => BL.some(([bx, by, br]) => (x - bx) * (x - bx) + (y - by) * (y - by) <= br * br);
          let truth = 0; { const N = 300; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (cov((i + 0.5) / N, (j + 0.5) / N)) truth++; truth /= N * N; }
          let s = 0.08, where = 0, rng = PR.rng(42), Q = [];
          const F = W.figure(fig, { title: '一块草地（示意）', legend: [['accent', '植物覆盖'], ['gold', '样方']] });
          const p = new Plot(F.body, {
            xmin: -0.02, xmax: 1.02, ymin: -0.02, ymax: 1.02, equal: true, height: 280, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.rect(0, 0, 1, 1, { fill: Theme.a('green', 0.06), color: Theme.a('ink2', 0.6), width: 1.2, glow: false });
              if (where === 1) p.rect(0, 0, 1, 0.15, { fill: Theme.a('ink2', 0.1), stroke: false });
              p.px(g => { g.beginPath(); BL.forEach(([bx, by, br]) => { g.moveTo(p.X(bx + br), p.Y(by)); g.ellipse(p.X(bx), p.Y(by), Math.abs(p.sx(br)), Math.abs(p.sy(br)), 0, 0, TAU); }); g.fillStyle = Theme.a('accent', 0.45); g.fill('nonzero'); });
              Q.slice(-40).forEach(([x, y]) => p.rect(x, y, s, s, { color: c.gold, width: 1.4, glow: false }));
              if (where === 1) p.label('路边', 0.98, 0.075, { align: 'right', size: 11, color: c.muted });
            },
          });
          const frac = (x, y) => { let k = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if (cov(x + (i + 0.5) / 12 * s, y + (j + 0.5) / 12 * s)) k++; return k / 144; };
          const sW = W.seg([{ label: '随机放', value: 0 }, { label: '只放在路边', value: 1 }], { value: where, onChange: v => { where = v; Q = []; upd(); } });
          const sS = W.slider({ label: '方框边长', min: 0.03, max: 0.2, step: 0.01, value: s, color: 'gold', onInput: v => { s = v; Q = []; upd(); } });
          F.controls.append(sW, sS);
          PR.simPanel(F.controls, {
            steps: [1, 10, 100], verb: '放',
            onStep: k => { for (let t = 0; t < k; t++) { const x = (1 - s) * rng(), y = where === 0 ? (1 - s) * rng() : (0.15 - s) * rng(); Q.push([x, Math.max(0, y), frac(x, Math.max(0, y))]); } upd(); },
            onReset: () => { rng = PR.rng(PR.seed()); Q = []; upd(); },
          });
          const ro = W.readouts(fig);
          const rT = W.readout('真实覆盖率', { parent: ro, color: 'accent' });
          const rE = W.readout('样方平均', { parent: ro, color: 'gold', big: true });
          const rN = W.readout('样方数', { parent: ro });
          function upd() {
            rT.set(pct(truth, 1)); rE.set(Q.length ? pct(Q.reduce((a, q) => a + q[2], 0) / Q.length, 1) : '—'); rN.set(String(Q.length));
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用 · 历史：希尔伯特的第六问题 ================= */
      {
        id: 'hilbert6', kind: 'world', tag: '历史', title: '希尔伯特的第六问题',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1900 年，巴黎国际数学家大会上，希尔伯特提出了 23 个问题。第六个是：像几何那样，用公理来处理那些数学起重要作用的物理学分支——**首先是概率论和力学**。',
            '当时的概率论还说不清自己的基础：拉普拉斯的"等可能"会循环，伯特兰的弦说明它在无穷时会出矛盾。另一边，几何里却正在长出一套新工具：博雷尔、勒贝格把"长度""面积"推广成可数可加的**测度**。',
            '33 年后，柯尔莫哥洛夫把两条线接在一起：**概率就是总量为 1 的测度**，事件就是可测集。希尔伯特第六问题里概率的那一半，就这样有了回答；物理学的那一半，至今仍有人在做。',
            '右图拖动时间轴上的金点，看这条线上的几个路标。',
          ]);
          const EV = [
            [1654, '帕斯卡与费马通信', '点数问题：把"可能发生的情形"数出来（卷一第三章）。'],
            [1777, '布丰投针', '第一个几何概率问题：概率是面积。'],
            [1812, '拉普拉斯《概率的分析理论》', '古典定义：有利情形数比全部情形数——前提是"等可能"。'],
            [1889, '伯特兰《概率计算》', '三根弦，三个答案：无穷时"等可能"说不清。'],
            [1898, '博雷尔的测度', '博雷尔在讲义里要求"长度"对可数个不交集合可加。'],
            [1900, '希尔伯特第六问题', '要求把概率论与力学公理化。'],
            [1902, '勒贝格《积分、长度与面积》', '勒贝格测度与勒贝格积分。'],
            [1905, '维塔利集', '不能给 [0, 1] 的所有子集定义长度（本章证明）。'],
            [1909, '博雷尔：可数概率', '几乎所有实数都是正规数（第五章）。'],
            [1919, '冯·米泽斯的频率学说', '概率是无穷重复里频率的极限。'],
            [1924, '巴拿赫—塔斯基', '一个球拆开拼成两个（本章高观点）。'],
            [1933, '柯尔莫哥洛夫《概率论基础》', '三条公理：概率是测度。'],
          ];
          let yr = 1933;
          const near = () => EV.reduce((b, e) => (Math.abs(e[0] - yr) < Math.abs(b[0] - yr) ? e : b), EV[0]);
          const F = W.figure(fig, { title: '从数情形到测度', legend: [['gold', '时间'], ['blue', '概率'], ['green', '测度']] });
          const MEAS = new Set([1898, 1902, 1905, 1924]);
          const p = new Plot(F.body, {
            xmin: 1640, xmax: 1945, ymin: -1.4, ymax: 2.2, height: 240, axes: false, grid: false,
            draw(p) {
              const c = C(), cur = near();
              p.seg(1645, 0, 1940, 0, { color: c.ink2, width: 1.4, glow: false });
              [1650, 1700, 1750, 1800, 1850, 1900].forEach(x => { p.seg(x, -0.08, x, 0.08, { color: c.ink2, width: 1, glow: false }); p.label(String(x), x, -0.35, { align: 'center', size: 11, num: true, color: c.muted }); });
              EV.forEach((e, i) => {
                const col = MEAS.has(e[0]) ? c.green : c.blue, on = e === cur;
                const h = 0.45 + (i % 4) * 0.4;
                p.seg(e[0], 0, e[0], h, { color: Theme.a(MEAS.has(e[0]) ? 'green' : 'blue', on ? 0.95 : 0.4), width: on ? 2 : 1, glow: false });
                p.dot(e[0], h, { r: on ? 5.5 : 3.5, color: col, glow: on });
                if (on) p.label(e[0] + ' ' + e[1], e[0], h + 0.32, { align: e[0] > 1860 ? 'right' : 'left', size: 12.5, color: c.ink, bg: true });
              });
            },
          });
          p.handle({ get: () => [yr, 0], set: x => { yr = U.clamp(x, 1645, 1940); upd(); }, color: 'gold' });
          const ro = W.readouts(fig);
          const rY = W.readout('年份', { parent: ro, color: 'gold' });
          const rE = W.readout('路标', { parent: ro });
          function upd() { const e = near(); rY.set(String(e[0])); rE.set(U.md(e[1])); F.setCaption(e[2]); p.request(); }
          upd();
        },
      },

      /* ================= 13 证明：维塔利集 ================= */
      {
        id: 'vitali', kind: 'proof', title: '维塔利集：不是所有集合都有长度',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么要证明', text: '长度这么好用，为什么不给 [0, 1] 的**每个**子集都定义长度，干脆让所有子集都能问概率？因为做不到。' });
          U.paras(text, ['1905 年，维塔利证明了：']);
          W.keybox(text, { title: '维塔利（1905）', tex: '\\nexists\\ \\mu:\\{[0,1)\\text{ 的全部子集}\\}\\to[0,\\infty]\\ \\ \\text{可数可加、平移不变、}\\ \\mu([0,1))=1', note: '"平移不变"：把集合整体挪一段（超出 1 的部分绕回 0，像钟表一样），$\\mu$ 不变。长度本来就有这个性质。' });
          U.paras(text, [
            '**一、**' + '**把 [0, 1) 首尾相接成一个圆周**，"平移 $q$"就是转一个角度。规定 $x\\sim y$ ⇔ $x-y$ 是有理数。每个等价类 $x+\\mathbb Q$ 都可数，而且在圆周上处处稠密（右上图）。',
            '**二、**' + '**从每个等价类里挑一个代表**，组成集合 $V$（这一步要用选择公理）。',
            '**三、**' + '对每个有理数 $q\\in[0,1)$，把 $V$ 转 $q$：$V_q=V\\oplus q$。它们**两两不交**：若 $v_1+q_1\\equiv v_2+q_2$，则 $v_1\\sim v_2$，同一类只挑了一个代表，所以 $v_1=v_2$，$q_1=q_2$。',
            '**四、**' + '它们**盖满** [0, 1)：任取 $x$，设 $v$ 是它那一类的代表，$x-v$ 是有理数（模 1），$x$ 就落在某个 $V_q$ 里。',
            '**五、**' + '有理数可数，所以由可数可加与平移不变：$1=\\mu([0,1))=\\sum_q\\mu(V_q)=\\sum_q\\mu(V)$。右下图：可数个同一个数相加，若 $\\mu(V)=0$ 和是 0，若 $\\mu(V)>0$ 和是 $\\infty$——**永远不是 1**。矛盾。',
          ]);
          W.qed(text);
          U.paras(text, [
            '出路是：长度只对一部分"好"集合定义——博雷尔集、勒贝格可测集，它们组成一个 σ-代数；$V$ 不在其中。这就是概率空间里非要有 $\\mathcal F$ 的原因：**不是所有集合都能问概率**。',
          ]);

          let x0 = 0.3, N = 8;
          const F = W.figure(fig, { title: '$x$ 的等价类：$x$ 加上全部有理数', legend: [['gold', '$x$'], ['accent', '$x+p/q\\ (q\\le N)$']] });
          const p = new Plot(F.body, {
            xmin: -1.25, xmax: 1.25, ymin: -1.2, ymax: 1.2, equal: true, height: 220, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.circle(0, 0, 1, { color: Theme.a('ink2', 0.7), width: 1.4 });
              p.label('0', 1.08, 0, { size: 11, num: true, color: c.muted });
              const pts = new Set();
              for (let q = 1; q <= N; q++) for (let k = 0; k < q; k++) if (PR.gcd(k, q) === 1 || k === 0) pts.add(((x0 + k / q) % 1).toFixed(9));
              pts.forEach(s => { const t = +s * TAU; p.dot(Math.cos(t), Math.sin(t), { r: 2.6, color: c.accent, glow: false, ring: 0 }); });
            },
          });
          p.handle({ get: () => [Math.cos(x0 * TAU), Math.sin(x0 * TAU)], set: (x, y) => { let t = Math.atan2(y, x) / TAU; if (t < 0) t += 1; x0 = t; upd(); }, color: 'gold' });
          const sN = W.slider({ label: '分母不超过 $N$', min: 1, max: 40, step: 1, value: N, color: 'accent', onInput: v => { N = Math.round(v); upd(); } });
          F.controls.append(sN);
          const ro = W.readouts(fig);
          const rK = W.readout('画出的点', { parent: ro, color: 'accent' });

          let cV = 0.02;
          const F2 = W.figure(fig, { title: '$\\sum_q\\mu(V)$ 的部分和', legend: [['violet', '前 $n$ 项之和'], ['blue', '应该等于 1']] });
          const q = new Plot(F2.body, {
            xmin: 0, xmax: 200, ymin: -0.15, ymax: 2.2, height: 160, xstep: 50, ystep: 1, minor: false, xlabel: '', ylabel: '', xfmt: x => U.fmt(x, 0), yfmt: y => U.fmt(y, 0),
            draw(p) {
              const c = C();
              p.hline(1, { color: c.blue, width: 1.6, dash: [6, 4] });
              p.fn(n => n * cV, { color: c.violet, width: 2.2, from: 0, to: 200 });
            },
          });
          const sC = W.slider({ label: '假设 $\\mu(V)=$', min: 0, max: 0.05, step: 0.0005, value: cV, color: 'violet', fmt: v => U.fmt(v, 4, { fixed: true }), onInput: v => { cV = v; upd(); } });
          F2.controls.append(sC);
          const rS = W.readout('前 200 项之和', { parent: ro, color: 'violet' });
          function upd() {
            let k = 0; const pts = new Set();
            for (let qq = 1; qq <= N; qq++) for (let j = 0; j < qq; j++) pts.add(((x0 + j / qq) % 1).toFixed(9));
            k = pts.size;
            rK.set(String(k));
            rS.set(cV === 0 ? '0（永远是 0）' : U.fmt(200 * cV, 2) + '（→ ∞）');
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 14 高观点：巴拿赫—塔斯基 ================= */
      {
        id: 'banach', kind: 'deep', title: '一个球变成两个',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1924 年，巴拿赫与塔斯基证明了一个更惊人的结论：三维空间里的一个实心球，可以切成**有限多块**，只用旋转和平移把它们重新拼起来，得到**两个**和原来一样大的实心球。',
            '这不违反"体积守恒"吗？不违反：那些碎片是**不可测**的——像维塔利集一样，它们根本没有体积。"切开、挪动、体积不变"这套算术，只对可测的块成立。',
            '证明同样要用选择公理，碎片画不出来。右图只是示意：如果碎片是有面积的普通区域，挪动之后两边的"量"加起来，仍然只是原来那一个圆。',
          ]);
          W.callout(text, { kind: 'deep', title: '维数有关系', text: '在直线和平面上，可以把长度、面积推广成对**所有**有界集合都有定义、有限可加、在挪动下不变的"量"（巴拿赫，1923），这样的悖论就不会出现；从三维起就做不到了。概率论的选择是：只在 σ-代数上谈测度。' });

          const r = PR.rng(1924), N = 2400, pts = [];
          for (let i = 0; i < N; i++) { let x, y; do { x = 2 * r() - 1; y = 2 * r() - 1; } while (x * x + y * y > 1); pts.push([x, y, Math.floor(r() * 5)]); }
          const COL = ['accent', 'gold', 'blue', 'green', 'violet'];
          const ROT = [0.7, 2.1, 1.3, 2.9, 4.4];
          let t = 0, playing = false;
          const F = W.figure(fig, { title: '示意：五块"碎片"', legend: [['accent', '碎片 1、2 → 左'], ['blue', '碎片 3、4、5 → 右']] });
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 3.4, ymin: -1.5, ymax: 1.5, equal: true, height: 220, axes: false, grid: false,
            draw(p) {
              const c = C(), e = U.ease(t);
              p.px(g => {
                pts.forEach(([x, y, k]) => {
                  const cx = k < 2 ? -1.9 : 1.9, a = ROT[k] * e, ca = Math.cos(a), sa = Math.sin(a);
                  const X = U.lerp(x, cx + ca * x - sa * y, e), Y = U.lerp(y, sa * x + ca * y, e);
                  g.fillStyle = Theme.a(COL[k], 0.85); g.fillRect(p.X(X) - 1, p.Y(Y) - 1, 2.1, 2.1);
                });
              });
              if (t > 0.98) { p.circle(-1.9, 0, 1, { color: Theme.a('ink2', 0.6), width: 1.2, dash: [4, 4] }); p.circle(1.9, 0, 1, { color: Theme.a('ink2', 0.6), width: 1.2, dash: [4, 4] }); }
              else if (t < 0.02) p.circle(0, 0, 1, { color: Theme.a('ink2', 0.6), width: 1.2, dash: [4, 4] });
            },
          });
          const sT = W.slider({ label: '挪动', min: 0, max: 1, step: 0.005, value: t, color: 'violet', fmt: v => pct(v, 0), onInput: v => { t = v; p.request(); } });
          const pb = W.playBtn(on => { playing = on; if (on && t >= 1) t = 0; });
          F.controls.append(sT, pb);
          U.loop(dt => { if (!playing) return; t = Math.min(1, t + dt / 4); sT.value = t; if (t >= 1) { playing = false; pb.playing = false; } p.request(); });
          const ro = W.readouts(fig);
          W.readout('左边的点', { parent: ro, color: 'accent' }).set(pct(pts.filter(q => q[2] < 2).length / N, 0));
          W.readout('右边的点', { parent: ro, color: 'blue' }).set(pct(pts.filter(q => q[2] >= 2).length / N, 0));
          F.setCaption('可测的碎片挪完之后，两个圆都"稀"了：40% + 60% 仍是一个圆的量。巴拿赫—塔斯基的碎片没有体积，才逃过了这笔账。');
        },
      },

      /* ================= 15 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '长度、面积与概率 · 练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const LM = PR2.toyLM;
          const pa = LM.probs(-1, { T: 1 })[LM.idx('三')], pb = LM.probs(LM.idx('三'), { T: 1 })[LM.idx('体')];
          U.paras(text, [
            '六道题：面积、公理、投针、弦、柱集、维塔利。',
            '每道题第一次就答对记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', pic: 'date', ans: 11 / 36, tol: 2e-3, q: '两人在一小时内各自随机到达，先到的人等 **10 分钟**。见上面的概率是多少？', hint: '不相遇的两个三角形，直角边各 50 分钟。', ansTex: '1-(\\tfrac56)^2=\\tfrac{11}{36}\\approx0.306', sol: '$1-\\big(\\tfrac{50}{60}\\big)^2=\\tfrac{11}{36}\\approx0.306$。' },
            { kind: 'mc', pic: 'step', q: '在 [0, 1] 上规定 $Q(A)=2\\times\\big(A\\cap[0,\\tfrac12]\\text{ 的长度}\\big)$。$Q$ 是不是概率测度？', opts: ['是：非负、$Q([0,1])=1$、可数可加都成立', '不是：它不是均匀的', '不是：$Q([\\tfrac12,1])=0$，概率不能是 0', '不是：它给每个单点 0'], answer: 0, explain: '三条公理都成立（右图：密度在左半边是 2，右半边是 0）。不均匀、有概率为 0 的区间、单点为 0，都不违反公理。' },
            { kind: 'num', pic: 'needle', ans: 2 / Math.PI, tol: 2e-3, q: '布丰投针：针长**等于**线距（$l=d$），压线的概率是多少？（小数，精确到 0.001）', hint: '$P=\\dfrac{2l}{\\pi d}$。', ansTex: '\\tfrac2\\pi\\approx0.637', sol: '$\\dfrac{2l}{\\pi d}=\\dfrac2\\pi\\approx0.637$。' },
            { kind: 'mc', pic: 'chord', q: '用"在半径上随机取一点、作垂直于半径的弦"（方法二），弦长**超过半径**（$\\ell>1$）的概率是多少？', opts: ['$\\tfrac{\\sqrt3}2\\approx0.866$', '$\\tfrac34$', '$\\tfrac23$', '$\\tfrac12$'], answer: 0, explain: '$\\ell>1$ ⇔ $d<\\sqrt{1-\\tfrac14}=\\tfrac{\\sqrt3}2$，方法二里 $d$ 均匀：$\\tfrac{\\sqrt3}2$。另外两个选项正是方法三（$\\tfrac34$）与方法一（$\\tfrac23$）的答案。' },
            { kind: 'num', pic: 'lm', ans: pa * pb, rel: 0.03, q: '玩具模型（温度 1）里，开头第一个字是"三"的概率是 $' + U.fmt(pa, 4, { fixed: true }) + '$，已知上一个字是"三"、下一个字是"体"的概率是 $' + U.fmt(pb, 4, { fixed: true }) + '$。开头就写出"三体"的概率是多少？（可以写算式）', hint: '柱集的概率 = 一路的条件概率相乘。', ansTex: U.fmt(pa, 4, { fixed: true }) + '\\times' + U.fmt(pb, 4, { fixed: true }) + '\\approx' + PR.sci(pa * pb, 2), sol: '$P(\\text{三})\\,P(\\text{体}\\mid\\text{三})\\approx' + PR.sci(pa * pb, 2) + '$：线段上一段长 ' + sciTxt(pa * pb) + ' 的区间。' },
            { kind: 'mc', pic: 'vitali', q: '维塔利集说明了什么？', opts: ['[0, 1] 上不可能有均匀分布', '不能给 [0, 1] 的**所有**子集都定义一个可数可加、平移不变的长度，所以概率只定义在 σ-代数上', '可数可加是错的，应该只要求有限可加', '有理数的长度不是 0'], answer: 1, explain: '均匀分布（勒贝格测度）好好地存在，只是定义在可测集组成的 σ-代数上；$V$ 不可测。' },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 7, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), f = QS[qi].pic;
              if (f === 'date') {
                const X = v => 2 + v / 60 * 6, Y = v => 0.5 + v / 60 * 6, w = 10;
                p.rect(X(0), Y(0), 6, 6, { fill: Theme.a('blue', 0.08), color: Theme.a('ink2', 0.7), width: 1.2, glow: false });
                p.poly([[X(0), Y(0)], [X(w), Y(0)], [X(60), Y(60 - w)], [X(60), Y(60)], [X(60 - w), Y(60)], [X(0), Y(w)]], { fill: Theme.a('accent', revealed ? 0.4 : 0.2), color: c.accent, width: 1.4, glow: false });
                p.label('甲', X(60), Y(0), { dy: 12, align: 'right', size: 12, color: c.muted }); p.label('乙', X(0), Y(60), { dx: -14, size: 12, color: c.muted });
              } else if (f === 'step') {
                p.seg(1, 1, 9, 1, { color: c.ink2, width: 1.4, glow: false });
                p.rect(1, 1, 4, 4, { fill: Theme.a('blue', 0.3), color: c.blue, width: 2, glow: false });
                p.seg(5, 1.02, 9, 1.02, { color: c.blue, width: 3 });
                ['0', '1/2', '1'].forEach((s, i) => p.label(s, 1 + 4 * i, 0.6, { align: 'center', size: 12, num: true, color: c.muted }));
                p.label('密度 2', 3, 5.4, { align: 'center', size: 13, color: c.blue });
                p.label('密度 0', 7, 1.5, { align: 'center', size: 13, color: c.blue });
              } else if (f === 'needle') {
                for (let k = 0; k < 4; k++) p.seg(0.5, 1 + 1.6 * k, 9.5, 1 + 1.6 * k, { color: Theme.a('ink2', 0.7), width: 1.2, glow: false });
                const r = PR.rng(7); for (let i = 0; i < 14; i++) { const x = 1 + 8 * r(), y = 1 + 4.8 * r(), th = Math.PI * r(), dx = 0.8 * Math.cos(th), dy = 0.8 * Math.sin(th); const hit = Math.floor((y - dy - 1) / 1.6) !== Math.floor((y + dy - 1) / 1.6); p.seg(x - dx, y - dy, x + dx, y + dy, { color: hit && revealed ? c.accent : c.blue, width: 2, glow: false }); }
              } else if (f === 'chord') {
                const X = d => 1 + d * 8, Y = v => 0.8 + v * 1.8;
                p.seg(X(0), Y(0), X(1), Y(0), { color: c.ink2, width: 1.2, glow: false });
                DEN.forEach((g, m) => p.fn(x => Y(Math.min(3, g((x - 1) / 8))), { color: m === 1 ? c.blue : Theme.a('blue', 0.35), width: m === 1 ? 2.4 : 1.2, from: X(0), to: X(0.999) }));
                const t = Math.sqrt(3) / 2;
                if (revealed) p.rect(X(0), Y(0), X(t) - X(0), 1.8, { fill: Theme.a('accent', 0.3), stroke: false });
                p.seg(X(t), Y(0), X(t), Y(3), { color: c.accent, width: 1.2, dash: [4, 4], glow: false });
                p.label('d', X(1), Y(0), { dy: 14, math: true, size: 14, color: c.muted });
              } else if (f === 'lm') {
                [['三 | 开头', pa], ['体 | 三', pb]].forEach(([s, v], i) => { const x = 2.5 + i * 3.5; p.rect(x - 0.6, 1, 1.2, Math.max(0.05, v * 400), { fill: Theme.a('green', 0.5), color: c.green, width: 1.4, glow: false }); p.label(s, x, 0.6, { align: 'center', size: 12, color: c.ink2 }); });
                p.label('（纵轴放大 400 倍）', 9.5, 6.6, { align: 'right', size: 11, color: c.muted });
                if (revealed) p.label('乘积 ≈ ' + sciTxt(pa * pb), 8.4, 3, { align: 'center', size: 14, mono: true, color: c.green });
              } else if (f === 'vitali') {
                p.circle(5, 3.5, 2.6, { color: Theme.a('ink2', 0.7), width: 1.4 });
                const fr = circFrame(p, 5, 3.5, 2.6);
                p.px(g => { for (let q = 1; q <= 14; q++) for (let k = 0; k < q; k++) { const t = (0.17 + k / q) * TAU; g.fillStyle = c.accent; g.fillRect(fr.X(Math.cos(t)) - 1.5, fr.Y(Math.sin(t)) - 1.5, 3, 3); } });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function sync() { info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function load(i) { qi = i; revealed = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; sync(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'v2m-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol, rel: qq.rel, placeholder: '如 1/3 或 0.333',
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
            revealed = true; sync();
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '面积、公理、柱集，都已经熟练了。' : '记住一句话：概率是一个测度——先说清是哪一个测度，再去量面积、乘条件概率。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 16 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：μ',
        render(body, ctx) {
          const LM = PR2.toyLM;
          const p3 = LM.condProb('三体', { T: 1 });
          Book.milestone(body, ctx, {
            text: [
              '"随机说一个 1 到 10 的数"——模型说 7，并不是它不会抽签，而是它按另一个**测度**在抽。"随机"必须指明是哪一个测度：均匀分布、偏爱 7 的分布、伯特兰的三种弦，都是合格的概率测度。',
              '"合格"的全部要求，就是柯尔莫哥洛夫的三条：非负、全体为 1、可数可加。卷一的性质都是推论；[0, 1] 上的均匀分布就是长度，平面上就是面积。',
              '第三块拼图：大模型每一步给出下一个字的条件概率，前 $n$ 个字的概率是一路乘下来的积（玩具模型开头写出"三体"：约 ' + sciTxt(p3) + '），在 [0, 1] 上是一段段嵌套的区间。延拓定理保证它们拼成无穷长输出上**唯一**的概率测度——"《三体》出现在某处"从此有了确定的概率。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v2'); },
            notes: [
              '**AI 最爱 7**：科罗纳多-布拉斯克斯 2025（arXiv 2502.19965），GPT-4o-mini、Phi-4、Gemini 2.0 约八成回答 7。"随机"要说明是哪个测度。',
              '**柯尔莫哥洛夫公理**（1933）：$P(A)\\ge0$，$P(\\Omega)=1$，可数可加。由它们推出 $P(\\varnothing)=0$、补、单调、容斥。',
              '**可数可加**：$[0,1)$ 切成 $[2^{-k},2^{-k+1})$，长度之和 $=1$。不可数个单点不能相加。',
              '**均匀 = 长度 / 面积**：勒贝格测度（1902）；单点概率 0。几何概率：约会问题 $1-(45/60)^2=7/16$；布丰投针 $2l/(\\pi d)$，拉扎里尼 1901 年的 355/113 好得可疑。',
              '**伯特兰的弦**：三种方法是 $d$ 上的三个测度，$\\tfrac2\\pi\\arcsin t$、$t$、$t^2$，取 $t=\\tfrac12$ 得 $\\tfrac13,\\tfrac12,\\tfrac14$。杰恩斯 1973：缩放与平移不变选出 $\\tfrac12$，他和泰勒扔过 128 根草秆。',
              '**柱集的概率**：$P(x_1\\cdots x_n)=\\prod P(x_k\\mid x_{<k})$；截断采样里被丢掉的字长度为 0。卡拉泰奥多里延拓：唯一的测度。',
              '**维塔利集**（1905）：不能给所有子集定义可数可加、平移不变的长度；**巴拿赫—塔斯基**（1924）：不可测的碎片让"一个球变两个"。所以概率只定义在 σ-代数上。',
            ],
            next: '下一章：一点一点逼近。"迟早写出来"是"前 1 段、前 2 段……之内写出来"的并。概率怎样跟着越来越大的事件取极限？先从"百年一遇"的暴雨说起。',
          });
        },
      },
    ],
  });
})();
