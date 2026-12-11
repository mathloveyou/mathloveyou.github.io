/* =========================================================
   《偶然》卷一 · 第三章 等可能（古典概率与频率）
   ---------------------------------------------------------
   幕表：
    1 rain        叙事            暴雨中断的比赛（DLS 方法 · 1654 年的点数问题；先猜 v1.classical.points）
    2 points      讲解            点数问题：把没下完的局补完            → 卡 o3-points
    ＋ 长镜头「补完的赌局」插在 points 之后（js/v1/films/f3-classical.js）
    4 classical   讲解            古典定义 P(A) = |A| / |Ω|             → 卡 o3-classical
    5 cardano     应用 · 历史      卡尔达诺：最早的计数
    6 leibniz     趣题            11 和 12 一样容易吗
    7 propsproof  证明            由计数推出概率的性质                  → 卡 o3-props
    8 demere      悖论            德·梅雷的两个赌法（先猜 v1.classical.demere）
    9 freq        讲解            频率：26% 和 9% 是怎么测出来的         → 卡 o3-freq
   10 coin        应用 · 物理学    硬币真的五五开吗
   11 capture     应用 · 生态学    池塘里有多少条鱼
   12 lottery     应用 · 日常      先抽后抽一样吗
   13 qc          应用 · 工业      抽检（先猜 v1.classical.qc）
   14 shuffle     应用 · 计算机    洗牌算法
   15 axioms      高观点          "等可能"是循环的（贝特朗的弦）
   16 quiz        挑战（3 星）     六题
   17 milestone   收获            里程碑：26% 与 9% 是频率
   色彩：甲 / 事件 A 朱，乙 / 理论 蓝，模拟与频率 金，第二个事件 B 绿，A∩B 紫。
   规格见 ouran/VOLUME1.md 第五节。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'o3-points', chapter: 'classical', name: '点数问题', formula: 'P(\\text{甲胜})=\\frac{\\#\\{\\text{甲至少赢 }r\\text{ 局的补法}\\}}{2^{\\,r+s-1}}', desc: '甲还差 $r$ 局、乙还差 $s$ 局：假装再打满 $r+s-1$ 局，每种补法等可能，数一数（帕斯卡与费马，1654）。奖金按这个概率分。' });
  Book.card({ id: 'o3-classical', chapter: 'classical', name: '古典概率', formula: 'P(A)=\\frac{|A|}{|\\Omega|}', desc: '样本空间有限、每个结果**等可能**时，事件的概率就是它所含结果的比例（拉普拉斯，1812）。' });
  Book.card({ id: 'o3-props', chapter: 'classical', name: '概率的性质', formula: '\\begin{gathered}0\\le P(A)\\le1,\\quad P(\\bar A)=1-P(A)\\\\A\\cap B=\\varnothing\\Rightarrow P(A\\cup B)=P(A)+P(B)\\end{gathered}', desc: '由数个数直接得到；还有单调 $A\\subseteq B\\Rightarrow P(A)\\le P(B)$ 与 $P(A\\cup B)\\le P(A)+P(B)$。' });
  Book.card({ id: 'o3-freq', chapter: 'classical', name: '频率', formula: 'f_n(A)=\\frac{n_A}{n}\\ \\longrightarrow\\ P(A)', desc: '重复 $n$ 次、$A$ 发生 $n_A$ 次。$n$ 越大，频率越稳定，摆动的幅度约为 $2\\sqrt{p(1-p)/n}$。没有对称性可用时，概率就靠它来测。' });

  if (!document.getElementById('css-o3-classical')) {
    document.head.appendChild(el('style', { id: 'css-o3-classical', text: [
      '.o3c-q .num-input { margin: .2em 0 .4em; }',
      '.o3c-note { font-size: 13px; color: var(--muted); }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const pc = (p, d = 1) => PR.pct(p, d);
  const f3 = v => U.fmt(v, 3, { fixed: true });
  /** 点数问题：甲还差 r 局、乙还差 s 局，每局五五开 —— 甲赢的补法数与总数 */
  const winCount = (r, s) => { const n = r + s - 1; let w = 0; for (let k = r; k <= n; k++) w += PR.Cn(n, k); return w; };
  const winProb = (r, s) => winCount(r, s) / Math.pow(2, r + s - 1);
  /** 一次真实的续赛（打到有人先够数为止）：返回 1 = 甲胜 */
  const playOn = (rng, r, s) => { let a = 0, b = 0; while (a < r && b < s) { if (rng() < 0.5) a++; else b++; } return a >= r ? 1 : 0; };
  /** 骰子格上的点选：返回 [i, j] 或 null */
  const cellAt = (x, y) => { const i = Math.round(x), j = Math.round(y); return i >= 1 && i <= 6 && j >= 1 && j <= 6 && Math.abs(x - i) < 0.48 && Math.abs(y - j) < 0.48 ? [i, j] : null; };
  const gridOpts = (o) => Object.assign({ xmin: -0.1, xmax: 6.6, ymin: -0.1, ymax: 6.6, equal: true, axes: false, grid: false, height: 300 }, o);
  /** 柱状图的画布（柱在 x = 1..m） */
  function barPlot(parent, o) {
    return new Plot(parent, {
      xmin: -0.7, xmax: o.m + 0.7, ymin: -o.ymax * 0.07, ymax: o.ymax, height: o.height || 260, xstep: 1, ystep: o.ystep, minor: false,
      xlabel: '', ylabel: '', xfmt: o.xfmt || (x => String(x)), yfmt: o.yfmt || (y => U.fmt(y, 2)), draw: o.draw,
    });
  }
  /** 频率序列：push 一个 0/1，返回新的频率 */
  function freqSeq() {
    const s = { ys: [], hits: 0 };
    s.push = v => { s.hits += v; s.ys.push(s.hits / (s.ys.length + 1)); };
    s.reset = () => { s.ys = []; s.hits = 0; };
    s.n = () => s.ys.length;
    s.last = () => (s.ys.length ? s.ys[s.ys.length - 1] : NaN);
    return s;
  }
  /** 横轴取 log10 的频率路径（几何地取样，前几次的摆动也看得见） */
  function logPath(p, ys, o = {}) {
    const n = ys.length;
    if (!n) return;
    const pts = [];
    let i = 0;
    while (i < n) { pts.push([Math.log10(i + 1), ys[i]]); i = Math.max(i + 1, Math.floor(i * 1.004)); }
    pts.push([Math.log10(n), ys[n - 1]]);
    p.path(pts, { color: o.color || C().gold, width: o.width || 2 });
  }
  /**
   * 补完的全部结局：甲还差 r 局、乙还差 s 局，2^(r+s−1) 种等可能的补法，每种一行小格。
   * 区域为世界坐标 box = [x0, y0, x1, y1]。真实会打的局实色，已分胜负之后"虚构"的局淡色；行框按胜者着色。
   */
  function drawStrips(p, r, s, box, o = {}) {
    const c = C(), n = r + s - 1, N = Math.pow(2, n);
    const cols = N <= 8 ? 1 : N <= 16 ? 2 : N <= 64 ? 4 : 8, rows = N / cols;
    const X0 = p.X(box[0]), X1 = p.X(box[2]), Y0 = p.Y(box[3]), Y1 = p.Y(box[1]);
    const colW = (X1 - X0) / cols, rowH = (Y1 - Y0) / rows;
    const cs = Math.max(2, Math.min(rowH * 0.78, (colW - 10) / (n + 0.4), 34));
    const a = o.alpha != null ? o.alpha : 1;
    p.px(g => {
      g.globalAlpha = a * p.ga;
      for (let m = 0; m < N; m++) {
        const col = Math.floor(m / rows), row = m % rows;
        const sx = X0 + col * colW + (colW - n * cs) / 2, sy = Y0 + row * rowH + (rowH - cs) / 2;
        let wa = 0, wb = 0, d = -1, win = 0;
        for (let j = 0; j < n; j++) {
          const aw = ((m >> (n - 1 - j)) & 1) === 0;          // 0 位 = 甲赢这一局（字典序里甲在前）
          if (d < 0) { if (aw) wa++; else wb++; if (wa >= r) { d = j; win = 1; } else if (wb >= s) { d = j; win = 0; } }
          const real = d < 0 || j <= d;
          g.fillStyle = Theme.a(aw ? 'accent' : 'blue', real ? 0.85 : 0.2);
          g.fillRect(sx + j * cs + 1, sy + 1, cs - 2, cs - 2);
        }
        const hl = o.hl ? o.hl(win) : true;
        g.strokeStyle = win ? c.accent : c.blue;
        g.globalAlpha = a * p.ga * (hl ? 0.95 : 0.3);
        g.lineWidth = cs > 8 ? 1.6 : 1;
        g.strokeRect(sx - 1.5, sy - 0.5, n * cs + 3, cs + 1);
        g.globalAlpha = a * p.ga;
      }
    });
    return { n, N, cs };
  }

  Book.chapter({
    id: "classical",
    title: "等可能",
    subtitle: "古典概率与频率",
    blurb: "从 1654 年一场中断的赌局，到检测器的 26% 和 9% 是怎么测出来的。",
    question: "一场比赛因暴雨中断，奖金该怎么分才公平？**这个 1654 年的问题，今天的板球比赛还在用公式回答。**",
    outro: "等可能时，概率是一个比例；测量时，概率是一个稳定下来的频率。下一章，我们开始计算\"或者\"。",
    scenes: [
      /* ================= 1 叙事：暴雨中断的比赛 ================= */
      {
        id: 'rain', kind: 'story', title: '暴雨中断的比赛',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '板球的一场单日赛要打一整天，下雨是常事。比赛打不完，第二个击球的队该追多少分才算公平？',
            '1992 年世界杯半决赛，南非对英格兰。雨停之前，南非还要在 13 个球里拿 22 分，很有希望；按当时的规则（去掉对手得分最少的回合）修订之后，目标变成了 **1 个球拿 21 分**——比赛实际上已经结束了。',
            '后来，两位英国统计学家**达克沃斯**和**刘易斯**提出了新方法：核心是"资源"：一队还剩几个回合、几名击球手，就还有多少得分的潜力；比赛被缩短时，按双方各自能用的资源，估计**如果比完本来能拿多少分**，再定目标。它 1997 年元旦第一次用于国际比赛，2001 年被国际板球理事会正式采用为标准；2014 年统计学家斯特恩修订之后，改称 DLS 方法。',
            '这个想法很古老。1654 年，法国作家、赌徒**德·梅雷**向帕斯卡提出过同样的问题：两人约定先赢若干局者拿走全部赌注，赌局中途被打断，赌注怎么分？这叫"点数问题"。早在 1494 年，意大利数学家帕乔利就在书里写过它，他的答案是**按已经赢的局数分**。',
          ]);
          let locked = false, guessV = null;
          let T = 3, a = 2, b = 1;
          const F = W.figure(fig, { title: '三种分法：甲拿多少', legend: [['accent', '甲'], ['blue', '乙'], ['gold', '你的猜测']] });
          const p = new Plot(F.body, {
            xmin: 0.3, xmax: 3.7, ymin: -0.14, ymax: 1.12, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              const shares = [0.5, a + b > 0 ? a / (a + b) : null, winProb(T - a, T - b)];
              const names = ['平分', '按已赢局数', '按获胜机会'];
              shares.forEach((s, k) => {
                const x = k + 1, w = 0.56;
                p.label(names[k], x, -0.07, { align: 'center', size: 12.5, color: c.ink2 });
                if (s == null) { p.rect(x - w / 2, 0, w, 1, { color: Theme.a('ink2', 0.4), width: 1, dash: [4, 4], glow: false }); p.label('0:0 时无从谈起', x, 0.5, { align: 'center', size: 11.5, color: c.muted }); return; }
                if (k === 2 && !locked) {
                  p.rect(x - w / 2, 0, w, 1, { fill: Theme.a('ink2', 0.08), color: Theme.a('ink2', 0.5), width: 1.2, dash: [5, 4], glow: false });
                  p.label('?', x, 0.5, { align: 'center', size: 30, color: c.ink2, serif: true });
                  p.label('锁定猜测后揭晓', x, 0.32, { align: 'center', size: 11, color: c.muted });
                  return;
                }
                p.rect(x - w / 2, 0, w, s, { fill: Theme.a('accent', 0.6), color: c.accent, width: 1.4, glow: false });
                p.rect(x - w / 2, s, w, 1 - s, { fill: Theme.a('blue', 0.3), color: c.blue, width: 1.2, glow: false });
                p.label(PR.pct(s, 1), x, s / 2, { align: 'center', size: 13, mono: true, color: c.ink, bg: true });
                if (1 - s > 0.07) p.label(PR.pct(1 - s, 1), x, s + (1 - s) / 2, { align: 'center', size: 11.5, mono: true, color: c.ink2 });
              });
              if (locked && guessV != null && T === 3 && a === 2 && b === 1) {
                p.seg(0.45, guessV, 3.55, guessV, { color: c.gold, width: 2, dash: [6, 4] });
                p.label('你的猜测 ' + PR.pct(guessV, 0), 3.55, guessV, { align: 'right', size: 11.5, color: c.gold, dy: -11 });
              }
            },
          });
          const sT = W.seg([{ label: '先赢 3 局', value: 3 }, { label: '先赢 5 局', value: 5 }], { value: T, onChange: v => { T = v; a = Math.min(a, T - 1); b = Math.min(b, T - 1); sa.value = a; sb.value = b; syncMax(); upd(); } });
          const sa = W.slider({ label: '甲已赢', min: 0, max: T - 1, step: 1, value: a, color: 'accent', fmt: v => v + ' 局', onInput: v => { a = Math.round(v); upd(); } });
          const sb = W.slider({ label: '乙已赢', min: 0, max: T - 1, step: 1, value: b, color: 'blue', fmt: v => v + ' 局', onInput: v => { b = Math.round(v); upd(); } });
          function syncMax() { [sa, sb].forEach(s => { s.input.max = T - 1; s.value = s.value; }); }
          F.controls.append(sT, sa, sb);
          const ro = W.readouts(fig);
          const rA = W.readout('甲还差', { parent: ro, color: 'accent' });
          const rB = W.readout('乙还差', { parent: ro, color: 'blue' });
          F.setCaption('每一根柱代表全部赌注：朱色归甲，蓝色归乙。');
          function upd() { rA.set((T - a) + ' 局'); rB.set((T - b) + ' 局'); p.request(); }
          upd();
          const g = PR.guess(text, ctx, {
            id: 'v1.classical.points',
            label: '先赢 3 局者胜。甲 2:1 领先时赌局被打断。**甲应该分走赌注的多少？**（按帕乔利的分法是 $\\tfrac23\\approx67\\%$）',
            min: 0, max: 1, step: 0.01, value: 0.6, fmt: v => PR.pct(v, 0), truth: 0.75,
            onLock: (v, restored) => {
              locked = true; guessV = v; upd();
              more(ctx, text, [
                el('p', { html: U.md('帕斯卡与费马在 1654 年的通信里给出的答案是 **$\\tfrac34=75\\%$**——比按局数分的 $\\tfrac23$ 更多。' + (restored ? '' : '你猜的是 ' + PR.pct(v, 0) + '。')) }),
                el('p', { html: U.md('他们的理由是：已经发生的局不再重要，**重要的是"如果比完，各自有多大机会赢"**。领先的一方离终点只差一步，对手却要连赢两局。今天的 DLS 做的是同一件事。') }),
                el('p', { html: U.md('右图拖动比分和"先赢几局"，比一比三种分法。下一幕看他们是怎么算出 $\\tfrac34$ 的。') }),
              ]);
            },
          });
          void g;
        },
      },

      /* ================= 2 讲解：点数问题 ================= */
      {
        id: 'points', kind: 'lesson', title: '点数问题：把没下完的局补完',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '赌局停在半路：已经发生的改不了，没发生的又不知道。要给"没发生的事"定一个公平的价钱，就得先说清楚：**接下来可能发生什么，每种可能各占多少**。' });
          U.paras(text, [
            '费马的办法是**补完**。甲还差 $r$ 局、乙还差 $s$ 局，那么最多再打 $r+s-1$ 局，一定分出胜负（两人不可能都没够数）。',
            '不管实际上会不会提前结束，都**假装打满** $r+s-1$ 局。两人水平相当，每局各有一半机会，于是 $2^{r+s-1}$ 种补法**同样可能**。数一数其中甲赢的有几种。',
          ]);
          W.keybox(text, { title: '点数问题（费马的补完法）', tex: 'P(\\cA{\\text{甲胜}})=\\frac{\\#\\{\\text{甲至少赢 }r\\text{ 局的补法}\\}}{2^{\\,r+s-1}}', note: '比分 2:1、先赢 3 局：$r=1,\\ s=2$，补两局，4 种补法里甲赢 3 种，$\\tfrac34$。' });
          U.paras(text, [
            '"假装打满"会不会改变答案？不会：甲提前赢了的那一行，后面虚构的局（右图淡色的格子）怎么补都还是甲赢，它们恰好把那种结局按应有的分量数进去。',
            '帕斯卡换了一个思路：倒着推。差 $(r,s)$ 时甲的份额，等于下一局后两种局面份额的平均，$v(r,s)=\\tfrac12v(r-1,s)+\\tfrac12v(r,s-1)$。两人的答案完全一致。',
            '拖动右上两个滑块，再在下图把中断的赌局**真的接着赌下去**很多次：甲赢的频率会停在哪里？',
          ]);

          let r = ctx.state.r || 1, s = ctx.state.s || 2;
          let rng = PR.rng(ctx.state.seed || 1654);
          const seq = freqSeq();
          const F = W.figure(fig, { title: '全部补法（每行一种）', legend: [['accent', '甲赢的局 · 甲胜'], ['blue', '乙赢的局 · 乙胜']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 6, height: 260, axes: false, grid: false,
            draw(p) { drawStrips(p, r, s, [0.2, 0.2, 9.8, 5.8]); },
          });
          const sr = W.slider({ label: '甲还差 $r$', min: 1, max: 4, step: 1, value: r, color: 'accent', fmt: v => v + ' 局', onInput: v => { r = Math.round(v); changed(); } });
          const ss = W.slider({ label: '乙还差 $s$', min: 1, max: 4, step: 1, value: s, color: 'blue', fmt: v => v + ' 局', onInput: v => { s = Math.round(v); changed(); } });
          F.controls.append(sr, ss);
          F.setCaption('行框的颜色是胜者；淡色的格子是已分胜负之后"虚构"的局。');
          const ro = W.readouts(fig);
          const rN = W.readout('补法总数', { parent: ro });
          const rW = W.readout('甲赢的补法', { parent: ro, color: 'accent' });
          const rP = W.readout('$P(\\text{甲胜})$', { parent: ro, color: 'blue' });

          const F2 = W.figure(fig, { title: '接着赌下去：甲赢的频率', legend: [['gold', '频率'], ['blue', '补完法的答案']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 10, ymin: -0.05, ymax: 1.05, height: 200, xlabel: '', ylabel: '', ystep: 0.25, yfmt: y => U.fmt(y, 2),
            draw(p) {
              const c = C(), n = seq.n(), P = winProb(r, s);
              p.hline(P, { color: c.blue, width: 1.6, dash: [6, 4] });
              PR.running(p, seq.ys, { color: c.gold });
              if (n) p.dot(n, seq.last(), { r: 4, color: c.gold });
            },
          });
          const sim = PR.simPanel(F2.controls, {
            verb: '赌', onStep: k => { for (let i = 0; i < k; i++) seq.push(playOn(rng, r, s)); rescale(); if (seq.n() >= 100) ctx.award('o3-points'); },
            onReset: () => { ctx.state.seed = PR.seed(); ctx.save(); rng = PR.rng(ctx.state.seed); seq.reset(); rescale(); },
          });
          void sim;
          const ro2 = W.readouts(fig);
          const rn = W.readout('续赛次数', { parent: ro2 });
          const rf = W.readout('甲赢的频率', { parent: ro2, color: 'gold' });
          function rescale() { p2.setView(0, Math.max(10, seq.n() * 1.04), -0.05, 1.05); upd(); }
          function changed() { ctx.state.r = r; ctx.state.s = s; ctx.save(); seq.reset(); rescale(); }
          function upd() {
            const n = r + s - 1;
            rN.set(U.tex('2^{' + n + '}=' + Math.pow(2, n)));
            rW.set(String(winCount(r, s)));
            rP.set(U.tex(PR.texFrac(winCount(r, s), Math.pow(2, n))) + ' ≈ ' + f3(winProb(r, s)));
            rn.set(PR.big(seq.n()));
            rf.set(seq.n() ? f3(seq.last()) : '—');
            p.request(); p2.request();
          }
          rescale();
        },
      },

      /* ================= 4 讲解：古典定义 ================= */
      {
        id: 'classical', kind: 'lesson', title: '古典定义',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '点数问题的答案是**数**出来的：先找到一组同样可能的结局，再数我们关心的那件事占了几个。这个做法值得单独写下来——它就是概率最早的定义。' });
          U.paras(text, [
            '1812 年，拉普拉斯在《概率的分析理论》里把它写成一句话：一件事的概率，是**有利的情形数**与**所有可能的情形数**之比，前提是这些情形**同样可能**。',
          ]);
          W.keybox(text, { title: '古典概率', tex: 'P(\\cA{A})=\\frac{|\\cA{A}|}{|\\cP{\\Omega}|}', note: '$\\Omega$ 有限，其中每个结果等可能；$|A|$ 是事件 $A$ 所含结果的个数。' });
          U.paras(text, [
            '掷两颗骰子，$\\Omega$ 是 36 个有序对，它们等可能。右图选一个事件，或者直接点格子自己拼一个；再掷几次，看{s|频率}和比例对不对得上。',
          ]);
          W.quiz(text, {
            q: '掷两颗骰子，点数和为 8 的概率是多少？',
            options: ['$\\tfrac{5}{36}$', '$\\tfrac{1}{11}$', '$\\tfrac{8}{36}$', '$\\tfrac16$'], answer: 0, cols: 2,
            explain: '和为 8 的有序对：$(2,6),(3,5),(4,4),(5,3),(6,2)$，共 5 个；$P=\\tfrac{5}{36}\\approx0.139$。',
            wrongExplain: '数有序对：$(2,6),(3,5),(4,4),(5,3),(6,2)$，共 5 个，$P=\\tfrac5{36}$。"和"有 11 种取值，可它们**不**等可能，不能写成 $\\tfrac1{11}$。',
            onResult: () => ctx.award('o3-classical'),
          });
          W.callout(text, { kind: 'think', title: '前提是"等可能"', text: '和的取值 2, 3, …, 12 只有 11 种，但它们不是等可能的：和为 7 有 6 种方式，和为 12 只有 1 种。用古典定义之前，先问一句：**我数的这些情形，真的一样可能吗？**' });

          const EV = [
            { label: '和为 7', f: (i, j) => i + j === 7 },
            { label: '和 ≥ 10', f: (i, j) => i + j >= 10 },
            { label: '有 6', f: (i, j) => i === 6 || j === 6 },
            { label: '相同', f: (i, j) => i === j },
          ];
          let ev = 0, custom = null, last = null;
          let rng = PR.rng(1812);
          const seq = freqSeq();
          const inA = (i, j) => (custom ? custom.has(i * 10 + j) : EV[ev].f(i, j));
          const F = W.figure(fig, { title: '两颗骰子的 36 个结果', legend: [['accent', '事件 $A$'], ['gold', '刚掷出的']] });
          const p = new Plot(F.body, gridOpts({
            draw(p) {
              const c = C();
              PR.grid36(p, { mark: (i, j) => (inA(i, j) ? c.accent : null) });
              if (last) p.rect(last[0] - 0.47, last[1] - 0.47, 0.94, 0.94, { color: c.gold, width: 3 });
              p.label('第一颗 →', 6.55, 0.25, { align: 'right', size: 11, color: c.muted, dy: 0 });
            },
          }));
          p.pointer({ down: (x, y) => {
            const ij = cellAt(x, y); if (!ij) return;
            if (!custom) { custom = new Set(); for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (EV[ev].f(i, j)) custom.add(i * 10 + j); }
            const k = ij[0] * 10 + ij[1];
            if (custom.has(k)) custom.delete(k); else custom.add(k);
            sEv.value = -1; seq.reset(); upd();
          } });
          const sEv = W.seg(EV.map((e, k) => ({ label: e.label, value: k })), { value: ev, onChange: v => { ev = v; custom = null; seq.reset(); upd(); } });
          F.controls.append(sEv);
          PR.simPanel(F.controls, {
            verb: '掷', onStep: k => { for (let t = 0; t < k; t++) { const i = 1 + rng.int(6), j = 1 + rng.int(6); last = [i, j]; seq.push(inA(i, j) ? 1 : 0); } upd(); },
            onReset: () => { rng = PR.rng(PR.seed()); seq.reset(); last = null; upd(); },
          });
          F.setCaption('点一个格子：把它加入或移出 $A$。横向是第一颗，纵向是第二颗。');
          const ro = W.readouts(fig);
          const rA = W.readout('$|A|$', { parent: ro, color: 'accent' });
          const rP = W.readout('$P(A)=|A|/36$', { parent: ro, color: 'blue', big: true });
          const rF = W.readout('频率', { parent: ro, color: 'gold' });
          const rN = W.readout('掷了', { parent: ro });
          function upd() {
            let k = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (inA(i, j)) k++;
            rA.set(String(k));
            rP.set(U.tex(PR.texFrac(k, 36)) + ' ≈ ' + f3(k / 36));
            rF.set(seq.n() ? f3(seq.last()) : '—');
            rN.set(PR.big(seq.n()) + ' 次');
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 应用 · 历史：卡尔达诺 ================= */
      {
        id: 'cardano', kind: 'world', tag: '历史', title: '卡尔达诺：最早的计数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '比帕斯卡和费马早将近一百年，意大利医生、数学家**卡尔达诺**（1501–1576）就在用这个办法了。他嗜赌，约 1564 年写成《论赌博游戏》，生前没有出版，直到 1663 年才印出来。',
            '书里第一次系统地按"同样可能的情形"来衡量赌局：先列出全部可能的结果（他称为一个"全程"），再数对自己有利的有几种。**公平的赌注，应当按有利与不利的情形数之比来下。**',
            '他算过一个例子：两颗骰子，至少出现一个 1，有利的情形是 36 种里的 11 种——不是很多人以为的 $\\tfrac{2}{6}$，也不是 12 种（$(1,1)$ 只能算一次）。',
            '右图换一个点数、换一种说法，数一数。读数里的"公平赔率"就是有利数比不利数：押 1 份赢 25/11 份，长期才不赚不赔。',
          ]);
          W.callout(text, { kind: 'world', title: '这一章的"前世"', text: '卡尔达诺数骰子，拉普拉斯写成定义，今天的抽卡公示、彩票说明、检测器的成绩单都在用"比例"说话。同一个想法，用了四百多年。' });

          let face = 1, kind = 0;
          const KINDS = [
            { label: '至少一个', f: (i, j) => i === face || j === face },
            { label: '恰好一个', f: (i, j) => (i === face) !== (j === face) },
            { label: '两个都是', f: (i, j) => i === face && j === face },
          ];
          const F = W.figure(fig, { title: '卡尔达诺的"全程"：36 种', legend: [['accent', '有利'], ['blue', '不利']] });
          const p = new Plot(F.body, gridOpts({
            draw(p) {
              const c = C();
              PR.grid36(p, { mark: (i, j) => (KINDS[kind].f(i, j) ? c.accent : null) });
              for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (KINDS[kind].f(i, j)) p.label('✓', i, j, { align: 'center', size: 12, color: c.ink });
            },
          }));
          const sF = W.slider({ label: '点数', min: 1, max: 6, step: 1, value: face, color: 'accent', fmt: v => '「' + v + '」', onInput: v => { face = Math.round(v); upd(); } });
          const sK = W.seg(KINDS.map((k, i) => ({ label: k.label, value: i })), { value: kind, onChange: v => { kind = v; upd(); } });
          F.controls.append(sK, sF);
          const ro = W.readouts(fig);
          const rY = W.readout('有利', { parent: ro, color: 'accent' });
          const rN = W.readout('不利', { parent: ro, color: 'blue' });
          const rO = W.readout('公平赔率', { parent: ro });
          const rP = W.readout('概率', { parent: ro, color: 'blue' });
          function upd() {
            let k = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (KINDS[kind].f(i, j)) k++;
            rY.set(String(k)); rN.set(String(36 - k)); rO.set(k + ' : ' + (36 - k)); rP.set(U.tex(PR.texFrac(k, 36)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 趣题：11 和 12 ================= */
      {
        id: 'leibniz', kind: 'puzzle', title: '11 和 12 一样容易吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '连大数学家也会在"等可能"上栽跟头。莱布尼茨在一段笔记里写道：用两颗骰子，掷出 12 点和掷出 11 点一样容易，因为两者都"只有一种办法"——12 是 6 加 6，11 是 5 加 6。',
          ]);
          W.quiz(text, {
            q: '两颗骰子，掷出和为 11 与和为 12，哪个更容易？',
            options: ['一样容易', '11 更容易，约是 12 的 2 倍', '12 更容易'], answer: 1,
            explain: '"5 加 6"其实是两个结果：第一颗 5、第二颗 6，或者第一颗 6、第二颗 5。$P(11)=\\tfrac2{36}$，$P(12)=\\tfrac1{36}$。',
            wrongExplain: '把两颗骰子涂成不同颜色就清楚了：$(5,6)$ 和 $(6,5)$ 是两个结果，$(6,6)$ 只有一个。$P(11)=\\tfrac2{36}$，$P(12)=\\tfrac1{36}$。',
            onResult: () => more(ctx, text, [
              el('p', { html: U.md('右边掷几千次验证一下：{s|金色}的频率柱会长进{p|蓝色}的轮廓。11 那根大约是 12 那根的两倍高。') }),
              el('p', { html: U.md('错误的根源是把**无序的组合**（"一个 5 一个 6"）当成了等可能的基本结果。等可能的是**有序对**：两颗骰子即使长得一样，也是两颗。第一章的达朗贝尔犯的是同一个错。') }),
            ]),
          });

          let rng = PR.rng(1646);
          const cnt = new Array(13).fill(0); let tot = 0, last = null;
          const theory = []; for (let sm = 2; sm <= 12; sm++) theory.push((6 - Math.abs(sm - 7)) / 36);
          const F = W.figure(fig, { title: '点数和的分布', legend: [['blue', '理论'], ['gold', '频率'], ['accent', '11 与 12']] });
          const p = barPlot(F.body, {
            m: 11, ymax: 0.2, ystep: 0.05, height: 250, xfmt: x => String(x + 1),
            draw(p) {
              PR.bars(p, { xs: theory.map((_, k) => k + 1), theory, sample: tot ? cnt.slice(2).map(v => v / tot) : null, highlight: k => k >= 9 });
            },
          });
          PR.simPanel(F.controls, {
            verb: '掷', onStep: k => { for (let t = 0; t < k; t++) { const i = 1 + rng.int(6), j = 1 + rng.int(6); last = [i, j]; cnt[i + j]++; tot++; } upd(); },
            onReset: () => { rng = PR.rng(PR.seed()); cnt.fill(0); tot = 0; last = null; upd(); },
          });
          const ro = W.readouts(fig);
          const r11 = W.readout('11 的频率', { parent: ro, color: 'gold' });
          const r12 = W.readout('12 的频率', { parent: ro, color: 'gold' });
          const rq = W.readout('两者之比', { parent: ro });
          const rn = W.readout('掷了', { parent: ro });

          const F2 = W.figure(fig, { title: '和为 11、12 的有序对', legend: [['accent', '和为 11'], ['green', '和为 12']] });
          const p2 = new Plot(F2.body, gridOpts({
            height: 220,
            draw(p) {
              const c = C();
              PR.grid36(p, { mark: (i, j) => (i + j === 11 ? c.accent : i + j === 12 ? c.green : null) });
              if (last) p.rect(last[0] - 0.47, last[1] - 0.47, 0.94, 0.94, { color: c.gold, width: 3 });
            },
          }));
          function upd() {
            r11.set(tot ? f3(cnt[11] / tot) : '—'); r12.set(tot ? f3(cnt[12] / tot) : '—');
            rq.set(cnt[12] ? U.fmt(cnt[11] / cnt[12], 2, { fixed: true }) : '—');
            rn.set(PR.big(tot) + ' 次');
            p.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 7 证明：由计数推出概率的性质 ================= */
      {
        id: 'propsproof', kind: 'proof', title: '由计数推出概率的性质',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么要证明', text: '"补事件的概率是 1 减""互斥的可以相加"——这些听起来理所当然，可每一条都会在后面的计算里反复用到。古典定义只说了"数个数"，这些性质都应该从它推出来，而不是凭感觉。' });
          U.paras(text, ['设 $\\Omega$ 有限、每个结果等可能，$P(A)=|A|/|\\Omega|$。一步一步看：']);
          W.steps(text, [
            '**范围**。$\\varnothing\\subseteq A\\subseteq\\Omega$，所以 $0\\le|A|\\le|\\Omega|$，同除以 $|\\Omega|$：$0\\le P(A)\\le1$，$P(\\varnothing)=0$，$P(\\Omega)=1$。',
            '**互斥可加**。若 $A\\cap B=\\varnothing$，$A\\cup B$ 的每个结果恰好属于其中一个：$|A\\cup B|=|A|+|B|$，所以 $P(A\\cup B)=P(A)+P(B)$。',
            '**补**。$A$ 与 $\\bar A$ 互斥，并起来是 $\\Omega$：$P(A)+P(\\bar A)=1$。',
          ], { label: '下一条' });
          W.steps(text, [
            '**单调**。若 $A\\subseteq B$，把 $B$ 拆成互斥的 $A$ 与 $B\\setminus A$：$P(B)=P(A)+P(B\\setminus A)\\ge P(A)$。',
            '**并不超过和**。$A\\cup B$ 拆成互斥的 $A$ 与 $B\\setminus A$，而 $B\\setminus A\\subseteq B$：$P(A\\cup B)=P(A)+P(B\\setminus A)\\le P(A)+P(B)$。等号恰好在 $A\\cap B=\\varnothing$ 时成立——否则交集被数了两次。',
          ], { label: '下一条', initial: 0, onDone: () => ctx.award('o3-props') });
          W.qed(text);
          W.callout(text, { kind: 'deep', title: '种子', text: '这几条只用到"比例"，所以对任何**频率**也成立。卷二把"互斥可加"连同 $P(\\Omega)=1$、$P\\ge0$ 定为公理，其余几条都是它的推论——证法和这里一模一样。第四章会把最后一条变成精确的等式。' });

          const EA = [
            { label: '和为 7', f: (i, j) => i + j === 7 }, { label: '第一颗 6', f: (i) => i === 6 },
            { label: '和 ≥ 10', f: (i, j) => i + j >= 10 }, { label: '相同', f: (i, j) => i === j },
          ];
          const EB = [
            { label: '第二颗 6', f: (i, j) => j === 6 }, { label: '和为 7', f: (i, j) => i + j === 7 },
            { label: '有 1', f: (i, j) => i === 1 || j === 1 }, { label: '相同', f: (i, j) => i === j },
          ];
          let a = 1, b = 0;
          const F = W.figure(fig, { title: '两个事件，数一数', legend: [['accent', '只在 $A$'], ['green', '只在 $B$'], ['violet', '$A\\cap B$']] });
          const p = new Plot(F.body, gridOpts({
            draw(p) {
              const c = C();
              PR.grid36(p, { mark: (i, j) => { const x = EA[a].f(i, j), y = EB[b].f(i, j); return x && y ? c.violet : x ? c.accent : y ? c.green : null; } });
            },
          }));
          const sA = W.seg(EA.map((e, k) => ({ label: e.label, value: k })), { value: a, onChange: v => { a = v; upd(); } });
          const sB = W.seg(EB.map((e, k) => ({ label: e.label, value: k })), { value: b, onChange: v => { b = v; upd(); } });
          const lab = (s, t) => el('div', { class: 'w-slider' }, el('div', { class: 'w-slider-label', html: U.md(t) }), s);
          F.controls.append(lab(sA, '$A$：'), lab(sB, '$B$：'));
          const ro = W.readouts(fig);
          const rA = W.readout('$P(A)$', { parent: ro, color: 'accent' });
          const rB = W.readout('$P(B)$', { parent: ro, color: 'green' });
          const rU = W.readout('$P(A\\cup B)$', { parent: ro, color: 'blue', big: true });
          const rS = W.readout('$P(A)+P(B)$', { parent: ro });
          function upd() {
            let na = 0, nb = 0, nu = 0, ni = 0;
            for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) { const x = EA[a].f(i, j), y = EB[b].f(i, j); na += x; nb += y; nu += x || y; ni += x && y; }
            rA.set(U.tex(PR.texFrac(na, 36))); rB.set(U.tex(PR.texFrac(nb, 36)));
            rU.set(U.tex(PR.texFrac(nu, 36))); rS.set(U.tex(PR.texFrac(na + nb, 36)));
            F.setCaption(ni === 0 ? '$A$、$B$ **互斥**（没有紫格）：并的概率恰好等于两者之和。' : '紫格被 $P(A)+P(B)$ 数了两次（' + ni + ' 个），所以和比 $P(A\\cup B)$ 多出 $\\tfrac{' + ni + '}{36}$。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 悖论：德·梅雷的两个赌法 ================= */
      {
        id: 'demere', kind: 'paradox', title: '德·梅雷的两个赌法',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const p1 = 1 - Math.pow(5 / 6, 4), p2 = 1 - Math.pow(35 / 36, 24), p25 = 1 - Math.pow(35 / 36, 25);
          U.paras(text, [
            '德·梅雷还带给帕斯卡另一个问题。有两种赌法：**一**，一颗骰子掷 4 次，至少出一个 6；**二**，两颗骰子掷 24 次，至少出一次双六。',
            '当时流行的算法是按比例：一次出 6 的机会是 $\\tfrac16$，掷 4 次就是 $\\tfrac46$；一次双六的机会是 $\\tfrac1{36}$，掷 24 次也是 $\\tfrac{24}{36}=\\tfrac46$。两种赌法应该一样好。据帕斯卡 1654 年给费马的信，德·梅雷为此很恼火：他觉得算术自相矛盾了。',
          ]);
          PR.guess(text, ctx, {
            id: 'v1.classical.demere',
            label: '赌法二（24 次里至少一次双六）赢的概率是多少？',
            min: 0.3, max: 0.7, step: 0.005, value: 0.55, fmt: v => PR.pct(v, 1), truth: p2,
            onLock: () => { U.timeout(() => p.request(), 0); },
          });
          U.paras(text, [
            '"按比例"一定错：照这么算，掷 7 次就有 $\\tfrac76>1$ 了。问题出在"至少一个"会重复计数（第四章细说）。换个方向数——**一个也没有**的情形好数得多：',
            '$$P(\\text{4 次无 6})=\\Big(\\tfrac56\\Big)^4=\\tfrac{625}{1296},\\qquad P(\\text{一})=\\tfrac{671}{1296}\\approx' + f3(p1) + '$$',
            '$$P(\\text{二})=1-\\Big(\\tfrac{35}{36}\\Big)^{24}\\approx' + f3(p2) + '$$',
            '赌法一略好于五五开，赌法二略差。掷 25 次时变成 ' + f3(p25) + '：24 和 25 之间，正好跨过一半。',
          ]);
          W.callout(text, { kind: 'think', title: '赌桌上察觉得到吗', text: '赌法二只比一半少 ' + U.fmt((0.5 - p2) * 100, 2) + ' 个百分点。右下图拖动局数：频率的正常摆动（约 $\\pm2\\sqrt{p(1-p)/n}$）要小于这个差距，大约得赌 ' + PR.big(Math.round(Math.pow(1 / (0.5 - p2), 2) / 100) * 100) + ' 局。光凭输赢感觉出来，几乎不可能。' });

          let rng = PR.rng(1654);
          const s1 = freqSeq(), s2 = freqSeq();
          const F = W.figure(fig, { title: '两种赌法，赌下去', legend: [['green', '赌法一'], ['accent', '赌法二'], ['blue', '理论']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0.3, ymax: 0.72, height: 230, xlabel: '', ylabel: '', ystep: 0.1, yfmt: y => U.fmt(y, 1),
            draw(p) {
              const c = C();
              p.hline(0.5, { color: c.ink2, width: 1, dash: [2, 4] });
              p.hline(p1, { color: c.blue, width: 1.4, dash: [6, 4] });
              p.hline(p2, { color: c.blue, width: 1.4, dash: [6, 4] });
              PR.running(p, s1.ys, { color: c.green });
              PR.running(p, s2.ys, { color: c.accent });
              const G = PR.guesses().find(g => g.id === 'v1.classical.demere');
              if (G) { p.hline(G.v, { color: c.gold, width: 1.4, dash: [3, 3] }); p.label('你的猜测', p.v.xmax, G.v, { align: 'right', size: 11, color: c.gold, dx: -6, dy: -9 }); }
            },
          });
          PR.simPanel(F.controls, {
            verb: '赌', onStep: k => {
              for (let t = 0; t < k; t++) {
                let w1 = 0; for (let i = 0; i < 4; i++) if (rng.int(6) === 5) { w1 = 1; break; }
                let w2 = 0; for (let i = 0; i < 24; i++) if (rng.int(6) === 5 && rng.int(6) === 5) { w2 = 1; break; }
                s1.push(w1); s2.push(w2);
              }
              rescale();
            },
            onReset: () => { rng = PR.rng(PR.seed()); s1.reset(); s2.reset(); rescale(); },
          });
          const ro = W.readouts(fig);
          const r1 = W.readout('赌法一 频率', { parent: ro, color: 'green' });
          const r2 = W.readout('赌法二 频率', { parent: ro, color: 'accent' });
          const rn = W.readout('各赌了', { parent: ro });

          let lg = 3;
          const gap = 0.5 - p2;
          const F2 = W.figure(fig, { title: '要赌多少局才看得出', legend: [['gold', '频率的摆动 $2\\sigma$'], ['accent', '差距']] });
          const q = new Plot(F2.body, {
            xmin: 0.8, xmax: 6.2, ymin: -0.006, ymax: 0.07, height: 190, xstep: 1, ystep: 0.02, xlabel: '', ylabel: '',
            xfmt: x => (x >= 1 ? '10' + '⁰¹²³⁴⁵⁶'[Math.round(x)] : ''), yfmt: y => U.fmt(y * 100, 0) + '%',
            draw(p) {
              const c = C();
              p.fn(x => 2 * Math.sqrt(p2 * (1 - p2) / Math.pow(10, x)), { color: c.gold, from: 0.8 });
              p.hline(gap, { color: c.accent, width: 1.6, dash: [6, 4] });
              p.vline(lg, { color: c.ink2, width: 1, dash: [3, 4] });
            },
          });
          q.handle({ get: () => [lg, 2 * Math.sqrt(p2 * (1 - p2) / Math.pow(10, lg))], color: 'gold', set: x => { lg = U.clamp(x, 1, 6); upd(); } });
          const ro2 = W.readouts(fig);
          const rL = W.readout('局数 $n$', { parent: ro2 });
          const rS = W.readout('$2\\sigma$', { parent: ro2, color: 'gold' });
          const rG = W.readout('差距', { parent: ro2, color: 'accent' });
          F2.setCaption('拖动金点。金线落到朱线以下，才算"看得出"。');
          function rescale() { p.setView(0, Math.max(10, s1.n() * 1.04), 0.3, 0.72); upd(); }
          function upd() {
            r1.set(s1.n() ? f3(s1.last()) : '—'); r2.set(s2.n() ? f3(s2.last()) : '—'); rn.set(PR.big(s1.n()) + ' 局');
            const n = Math.pow(10, lg);
            rL.set(PR.big(Math.round(n))); rS.set(PR.pct(2 * Math.sqrt(p2 * (1 - p2) / n), 2)); rG.set(PR.pct(gap, 2));
            p.request(); q.request();
          }
          rescale();
        },
      },

      /* ================= 9 讲解：频率 ================= */
      {
        id: 'freq', kind: 'lesson', title: '频率：26% 和 9% 是怎么测出来的',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '一篇人写的作文被检测器误报的概率，没法靠"列出等可能的情形"得到——检测器不是骰子。只剩一条路：**去测**，大量重复，看比例。' });
          U.paras(text, [
            '重复 $n$ 次，事件 $A$ 发生了 $n_A$ 次，比例 $f_n=n_A/n$ 叫作**频率**。$n$ 小时它跳来跳去；$n$ 越大，它越稳，停在一个数附近（雅各布·伯努利 1713 年证明了这一点，卷五再讲）。',
          ]);
          W.keybox(text, { title: '频率', tex: '\\cS{f_n(A)}=\\frac{n_A}{n}\\ \\xrightarrow{\\ n\\ \\text{很大}\\ }\\ \\cP{P(A)}', note: '摆动的幅度约为 $\\pm2\\sqrt{p(1-p)/n}$：样本加到 4 倍，误差才减半。' });
          U.paras(text, [
            '**终极问题**：OpenAI 2023 年公布的 26% 和 9%，就是这样测出来的——在一个已知来源的"挑战集"上：AI 写的文本里，被标成"可能是 AI 写的"占 26%；人写的文本里，被误标的占 9%。',
            '右上图从一个示意的文本库里一篇篇地抽，数被标记的比例。右下图把"测一次"重复 200 次：只测几十篇，测出来的误报率能差多远？',
          ]);
          W.callout(text, { kind: 'key', title: '两个频率，两个分母', text: '26% 的分母是"AI 写的文本"，9% 的分母是"人写的文本"。它们都**不是**"被标记的作文里有多少是 AI 写的"——那个数要等到第五章、第七章才能算。' });

          let which = 0;
          const TRUE = [PR.DET.fpr, PR.DET.tpr];
          let rng = PR.rng(20230131);
          const seq = freqSeq();
          const F = W.figure(fig, { title: '一篇篇地测（示意的文本库）', legend: [['gold', '测得的比例'], ['blue', '文本库的真值']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: -0.02, ymax: 0.5, height: 210, xlabel: '', ylabel: '', ystep: 0.1, yfmt: y => PR.pct(y, 0),
            draw(p) {
              const c = C();
              p.hline(TRUE[which], { color: c.blue, width: 1.6, dash: [6, 4] });
              PR.running(p, seq.ys, { color: c.gold });
              if (seq.n()) p.dot(seq.n(), seq.last(), { r: 4, color: c.gold });
            },
          });
          const sW = W.seg([{ label: '人写的（测误报）', value: 0 }, { label: 'AI 写的（测检出）', value: 1 }], { value: which, onChange: v => { which = v; seq.reset(); rescale(); q.request(); hist(); } });
          F.controls.append(sW);
          PR.simPanel(F.controls, {
            verb: '抽', onStep: k => { for (let t = 0; t < k; t++) seq.push(rng() < TRUE[which] ? 1 : 0); rescale(); if (seq.n() >= 100) ctx.award('o3-freq'); },
            onReset: () => { rng = PR.rng(PR.seed()); seq.reset(); rescale(); },
          });
          const ro = W.readouts(fig);
          const rn = W.readout('抽了', { parent: ro });
          const rk = W.readout('被标记', { parent: ro });
          const rf = W.readout('测得的比例', { parent: ro, color: 'gold', big: true });

          let lgN = 2, seedH = 7;
          let H = [];
          const F2 = W.figure(fig, { title: '测 200 次，每次测 $n$ 篇', legend: [['gold', '测得值的分布'], ['blue', '真值'], ['violet', '$\\pm2\\sigma$']] });
          const q = new Plot(F2.body, {
            xmin: -0.02, xmax: 0.62, ymin: -0.02, ymax: 0.5, height: 180, xstep: 0.1, ystep: 0.25, minor: false, xlabel: '', ylabel: '', xfmt: x => PR.pct(x, 0), yfmt: () => '',
            draw(p) {
              const c = C(), P = TRUE[which], n = Math.round(Math.pow(10, lgN)), sd = 2 * Math.sqrt(P * (1 - P) / n);
              p.rect(Math.max(0, P - sd), 0, Math.min(P + sd, 1) - Math.max(0, P - sd), 0.48, { fill: Theme.a('violet', 0.12), stroke: false });
              const mx = Math.max(1, ...H);
              H.forEach((h, k) => { if (h) p.rect(k * 0.01, 0, 0.01, 0.44 * h / mx, { fill: Theme.a('gold', 0.8), stroke: false }); });
              p.vline(P, { color: c.blue, width: 1.6, dash: [6, 4] });
            },
          });
          const sN = W.slider({ label: '每次测 $n$ 篇', min: 10, max: 10000, log: true, value: 100, fmt: v => PR.big(Math.round(v)), color: 'gold', onInput: v => { lgN = Math.log10(v); hist(); } });
          F2.controls.append(sN, W.btn('再测 200 次', () => { seedH = PR.seed(); hist(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro2 = W.readouts(fig);
          const rS = W.readout('$2\\sigma$', { parent: ro2, color: 'violet' });
          const rR = W.readout('最低 ~ 最高', { parent: ro2, color: 'gold' });
          function hist() {
            const P = TRUE[which], n = Math.round(Math.pow(10, lgN)), r = PR.rng(seedH);
            H = new Array(62).fill(0);
            let lo = 1, hi = 0;
            for (let t = 0; t < 200; t++) { const f = r.binom(n, P) / n; lo = Math.min(lo, f); hi = Math.max(hi, f); H[Math.min(61, Math.floor(f / 0.01 + 1e-9))]++; }
            rS.set('±' + PR.pct(2 * Math.sqrt(P * (1 - P) / n), 1)); rR.set(PR.pct(lo, 1) + ' ~ ' + PR.pct(hi, 1));
            q.request();
          }
          function rescale() { p.setView(0, Math.max(10, seq.n() * 1.04), -0.02, 0.5); upd(); }
          function upd() { rn.set(PR.big(seq.n()) + ' 篇'); rk.set(PR.big(seq.hits)); rf.set(seq.n() ? PR.pct(seq.last(), 1) : '—'); p.request(); }
          rescale(); hist();
          W.callout(text, { kind: 'note', title: '回看', text: '一个频率要连同"测了多少次"一起看。测 100 篇人写的文本，误报率测成 5% 或 14% 都很正常；测一万篇，才能稳稳地说"约 9%"。' });
        },
      },

      /* ================= 10 应用 · 物理学：硬币 ================= */
      {
        id: 'coin', kind: 'world', tag: '物理学', title: '硬币真的五五开吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const P = 0.508, need = Math.pow(2 * 0.5 / (P - 0.5), 2);
          U.paras(text, [
            '抛硬币是"等可能"最常用的例子。可硬币是一个物理系统：它在空中一边翻转，一边还会轻微地摇摆（进动）。',
            '2007 年，迪亚科尼斯、霍姆斯、蒙哥马利分析了抛掷的力学，预言硬币**更容易落回起抛时朝上的那一面**，大约 51%。',
            '2023 年，巴尔托什等人组织了一场实验：几十位参与者一共抛了 **350 757** 次。落回同一面的比例约 **50.8%**；正面与反面本身则没有偏差（约 50.0%）。论文 2025 年发表于《美国统计学会会刊》。',
            '0.8 个百分点，要抛多少次才看得出？频率的摆动约 $\\pm2\\sqrt{0.25/n}=\\pm1/\\sqrt n$，要小于 0.008，得 $n>' + PR.big(Math.round(need)) + '$。右图按 50.8% 模拟，{v|紫色}的漏斗是"真是五五开"时频率的正常摆动范围。',
          ]);
          W.callout(text, { kind: 'world', title: '所以呢', text: '比赛开球前抛硬币，这点偏差无伤大雅；可它说明了一件事：**"等可能"是一个模型**。它好不好，要拿频率去检验——而检验需要的次数，往往比想象的多得多。' });

          let rng = PR.rng(350757);
          const seq = freqSeq();
          const F = W.figure(fig, { title: '落回同一面的频率（横轴：次数，对数刻度）', legend: [['gold', '频率'], ['violet', '五五开时的 $\\pm2\\sigma$'], ['accent', '50.8%']] });
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 5.8, ymin: 0.35, ymax: 0.65, height: 280, xstep: 1, ystep: 0.05, minor: false, xlabel: '', ylabel: '',
            xfmt: x => (x >= 1 ? '10' + '⁰¹²³⁴⁵⁶'[Math.round(x)] : ''), yfmt: y => PR.pct(y, 0),
            draw(p) {
              const c = C(), band = x => 1 / Math.sqrt(Math.pow(10, x));
              const pts = []; for (let x = 0; x <= 5.8; x += 0.05) pts.push([x, 0.5 + band(x)]);
              for (let x = 5.8; x >= 0; x -= 0.05) pts.push([x, 0.5 - band(x)]);
              p.poly(pts, { fill: Theme.a('violet', 0.14), stroke: false });
              p.fn(x => 0.5 + band(x), { color: c.violet, width: 1.2 }); p.fn(x => 0.5 - band(x), { color: c.violet, width: 1.2 });
              p.hline(0.5, { color: c.blue, width: 1.2, dash: [6, 4] });
              p.hline(P, { color: c.accent, width: 1.2, dash: [3, 4] });
              p.vline(Math.log10(need), { color: c.ink2, width: 1, dash: [2, 4] });
              logPath(p, seq.ys);
              if (seq.n()) p.dot(Math.log10(seq.n()), seq.last(), { r: 4, color: c.gold });
            },
          });
          PR.simPanel(F.controls, {
            steps: [100, 1000, 10000, 100000], verb: '抛',
            onStep: k => { for (let t = 0; t < k; t++) seq.push(rng() < P ? 1 : 0); upd(); },
            onReset: () => { rng = PR.rng(PR.seed()); seq.reset(); upd(); },
          });
          F.setCaption('灰色竖线：约 ' + PR.big(Math.round(need)) + ' 次，漏斗收窄到 ±0.8 个百分点。');
          const ro = W.readouts(fig);
          const rn = W.readout('抛了', { parent: ro });
          const rf = W.readout('落回同一面', { parent: ro, color: 'gold', big: true });
          const rb = W.readout('五五开时的 $2\\sigma$', { parent: ro, color: 'violet' });
          function upd() {
            const n = seq.n();
            rn.set(PR.big(n) + ' 次'); rf.set(n ? PR.pct(seq.last(), 2) : '—'); rb.set(n ? '±' + PR.pct(1 / Math.sqrt(n), 2) : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 生态学：标记重捕 ================= */
      {
        id: 'capture', kind: 'world', tag: '生态学', title: '池塘里有多少条鱼',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一个池塘里有多少条鱼？不可能一条条数。生态学家的办法是：先捞 $M$ 条做上标记，放回去；等它们游散了，再捞 $n$ 条，数其中带标记的 $k$ 条。',
            '如果每条鱼被捞到的机会**相等**，第二网里带标记的比例应该接近整个池塘里的比例：',
            '$$\\frac{\\cS{k}}{n}\\approx\\frac{M}{\\cP{N}}\\qquad\\Longrightarrow\\qquad \\hat N=\\frac{Mn}{\\cS{k}}.$$',
            '这叫林肯—彼得森估计：丹麦生物学家彼得森 19 世纪末用它估计鱼群，美国的林肯 1930 年用它估计野鸭。今天估计野生动物数量，仍从它出发。',
            '右图的池塘是示意的，真实条数先藏起来。多捞几网，看估计值落在哪里，再揭晓。',
          ]);
          W.callout(text, { kind: 'think', title: '"等可能"又出现了', text: '要是被捞过的鱼学乖了、躲着网，带标记的就捞得少，$k$ 偏小，$\\hat N$ 就偏大。估计好不好，全看"每条鱼机会相等"这个前提成不成立。' });

          const N = 600;
          const R0 = PR.rng(96);
          const fish = []; for (let i = 0; i < N; i++) { const t = R0() * Math.PI * 2, rr = Math.sqrt(R0()); fish.push([5 + 4.6 * rr * Math.cos(t), 3 + 2.6 * rr * Math.sin(t)]); }
          let M = 100, n = 100, rng = PR.rng(1896), marked = new Set(), caught = [], k = null;
          const ests = [];
          let shown = false;
          function mark() { const r = PR.rng(M * 7 + 3), idx = r.shuffle(fish.map((_, i) => i)); marked = new Set(idx.slice(0, M)); }
          mark();
          const F = W.figure(fig, { title: '池塘（示意）', legend: [['accent', '带标记'], ['blue', '没标记'], ['gold', '这一网']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 6, height: 210, axes: false, grid: false,
            draw(p) {
              const c = C(), cs = new Set(caught);
              p.param(t => 5 + 4.85 * Math.cos(t), t => 3 + 2.8 * Math.sin(t), 0, 2 * Math.PI, { color: Theme.a('blue', 0.35), width: 1, glow: false });
              fish.forEach((f, i) => {
                const m = marked.has(i);
                p.dot(f[0], f[1], { r: m ? 2.6 : 2, color: m ? c.accent : Theme.a('blue', 0.55), glow: false, ring: 0 });
                if (cs.has(i)) p.px(g => { g.strokeStyle = c.gold; g.lineWidth = 1.3; g.beginPath(); g.arc(p.X(f[0]), p.Y(f[1]), 5, 0, Math.PI * 2); g.stroke(); });
              });
            },
          });
          const sM = W.slider({ label: '标记 $M$', min: 20, max: 300, step: 10, value: M, color: 'accent', onInput: v => { M = Math.round(v); mark(); clear(); } });
          const sn = W.slider({ label: '第二网 $n$', min: 20, max: 300, step: 10, value: n, color: 'gold', onInput: v => { n = Math.round(v); clear(); } });
          F.controls.append(sM, sn);
          PR.simPanel(F.controls, {
            steps: [1, 10, 100], verb: '捞',
            onStep: t => {
              for (let s = 0; s < t; s++) {
                const idx = fish.map((_, i) => i);
                for (let i = 0; i < n; i++) { const j = i + rng.int(N - i); const tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp; }
                caught = idx.slice(0, n); k = caught.filter(i => marked.has(i)).length;
                if (k > 0) ests.push(M * n / k);
              }
              upd();
            },
            onReset: () => { rng = PR.rng(PR.seed()); clear(); },
          });
          const ro = W.readouts(fig);
          const rk = W.readout('带标记的 $k$', { parent: ro, color: 'accent' });
          const rE = W.readout('这一网的 $\\hat N$', { parent: ro, color: 'gold', big: true });

          const F2 = W.figure(fig, { title: '每一网的估计值', legend: [['gold', '$\\hat N$ 的分布'], ['blue', '真实条数']] });
          const q = new Plot(F2.body, {
            xmin: 0, xmax: 2000, ymin: -0.05, ymax: 1.1, height: 150, xstep: 500, ystep: 1, minor: false, xlabel: '', ylabel: '', yfmt: () => '',
            draw(p) {
              const c = C(), B = new Array(40).fill(0);
              ests.forEach(e => { B[Math.min(39, Math.floor(e / 50))]++; });
              const mx = Math.max(1, ...B);
              B.forEach((b, i) => { if (b) p.rect(i * 50 + 2, 0, 46, b / mx, { fill: Theme.a('gold', 0.8), stroke: false }); });
              if (shown) { p.vline(N, { color: c.blue, width: 2, dash: [6, 4] }); p.label('真实 ' + N + ' 条', N, 1.02, { size: 11.5, color: c.blue, dx: 6 }); }
            },
          });
          F2.controls.append(W.btn('揭晓真实条数', () => { shown = true; q.request(); }, { small: true, icon: 'eye' }));
          const ro2 = W.readouts(fig);
          const rm = W.readout('估计的中位数', { parent: ro2, color: 'gold' });
          const rc = W.readout('捞了', { parent: ro2 });
          function clear() { caught = []; k = null; ests.length = 0; upd(); }
          function upd() {
            rk.set(k == null ? '—' : String(k)); rE.set(k == null ? '—' : k === 0 ? '∞' : PR.big(Math.round(M * n / k)));
            const s = ests.slice().sort((x, y) => x - y);
            rm.set(s.length ? PR.big(Math.round(s[Math.floor(s.length / 2)])) : '—'); rc.set(ests.length + ' 网');
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 12 应用 · 日常：先抽后抽 ================= */
      {
        id: 'lottery', kind: 'world', tag: '日常', title: '先抽后抽一样吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '$n$ 支签里有 $m$ 支写着"中"。大家排队依次抽，抽完不放回。排在前面的人是不是占了便宜？',
            '把一次抽签看成：$n$ 支签被排成一个随机的顺序，第 $k$ 个人拿到第 $k$ 支。$n$ 支签（把它们编上号，彼此区分）的 $n!$ 种顺序**等可能**。',
            '第 $k$ 个人抽中，就是第 $k$ 个位置上是 $m$ 支"中"签之一：先选这一支（$m$ 种），其余 $n-1$ 支任意排（$(n-1)!$ 种）。',
            '$$P(\\text{第 }k\\text{ 人抽中})=\\frac{m\\,(n-1)!}{n!}=\\frac{m}{n}.$$',
            '和 $k$ 无关：**先抽后抽，机会一样**。右图模拟一下，每个位置的频率都长向同一高度。',
          ]);
          W.callout(text, { kind: 'think', title: '可是，看到前面的人抽中了呢？', text: '那就是另一个问题了：**知道了**前面的结果，后面的人的机会确实会变。没有看到任何结果时，每个人都是 $m/n$；看到之后怎么算，是第五章"知道了以后"的事。' });

          let n = 6, m = 2, rng = PR.rng(42);
          let hits = [], tot = 0, last = null;
          const resetCounts = () => { hits = new Array(n).fill(0); tot = 0; last = null; };
          resetCounts();
          const F = W.figure(fig, { title: '第 $k$ 个人抽中的频率', legend: [['blue', '理论 $m/n$'], ['gold', '频率'], ['accent', '最近一次的"中"签']] });
          const p = barPlot(F.body, {
            m: n, ymax: 1, ystep: 0.25, height: 260, xfmt: x => '第' + x + '人',
            draw(p) {
              const c = C();
              PR.bars(p, { xs: hits.map((_, k) => k + 1), theory: hits.map(() => m / n), sample: tot ? hits.map(h => h / tot) : null });
              if (last) last.forEach((v, k) => p.rect(k + 1 - 0.22, 0.86, 0.44, 0.1, { fill: v ? Theme.a('accent', 0.85) : Theme.a('ink2', 0.18), color: v ? c.accent : Theme.a('ink2', 0.4), width: 1, glow: false }));
            },
          });
          const sn = W.slider({ label: '签数 $n$', min: 3, max: 10, step: 1, value: n, onInput: v => { n = Math.round(v); if (m >= n) { m = n - 1; sm.value = m; } sm.input.max = n - 1; resetCounts(); p.setView(-0.7, n + 0.7, -0.07, 1); upd(); } });
          const sm = W.slider({ label: '"中"签 $m$', min: 1, max: n - 1, step: 1, value: m, color: 'accent', onInput: v => { m = Math.round(v); resetCounts(); upd(); } });
          F.controls.append(sn, sm);
          PR.simPanel(F.controls, {
            verb: '抽', onStep: t => {
              for (let s = 0; s < t; s++) { const a = rng.shuffle(Array.from({ length: n }, (_, i) => (i < m ? 1 : 0))); a.forEach((v, k) => { hits[k] += v; }); last = a; tot++; }
              upd();
            },
            onReset: () => { rng = PR.rng(PR.seed()); resetCounts(); upd(); },
          });
          const ro = W.readouts(fig);
          const rT = W.readout('理论 $m/n$', { parent: ro, color: 'blue' });
          const r1 = W.readout('第 1 人', { parent: ro, color: 'gold' });
          const rL = W.readout('最后一人', { parent: ro, color: 'gold' });
          const rn = W.readout('抽了', { parent: ro });
          function upd() {
            rT.set(U.tex(PR.texFrac(m, n)) + ' ≈ ' + f3(m / n));
            r1.set(tot ? f3(hits[0] / tot) : '—'); rL.set(tot ? f3(hits[n - 1] / tot) : '—'); rn.set(PR.big(tot) + ' 轮');
            p.request();
          }
          upd();
        },
      },

      /* ================= 13 应用 · 工业：抽检 ================= */
      {
        id: 'qc', kind: 'world', tag: '工业', title: '抽检：查得出次品吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const N = 100;
          const truth = 1 - PR.hyper(N, 5, 10, 0);
          U.paras(text, [
            '一批货 100 件，其中 5 件是次品。质检员随机抽 10 件检查。抽到次品，整批退回。',
          ]);
          PR.guess(text, ctx, {
            id: 'v1.classical.qc',
            label: '这 10 件里**至少有 1 件次品**的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => PR.pct(v, 0), truth,
          });
          U.paras(text, [
            '古典概型：从 100 件里取 10 件，$\\binom{100}{10}$ 种取法等可能。恰好取到 $k$ 件次品：次品里取 $k$ 件、正品里取 $10-k$ 件。',
            '$$P(X=k)=\\frac{\\binom{5}{k}\\binom{95}{10-k}}{\\binom{100}{10}}\\qquad(\\text{超几何分布})$$',
            '"至少 1 件"最好倒过来算："一件也没有"是 $\\binom{95}{10}/\\binom{100}{10}\\approx' + f3(1 - truth) + '$，所以 $P(X\\ge1)\\approx' + f3(truth) + '$。',
            '也就是说，这样的抽检**有四成多的机会放过**一批 5% 是次品的货。右图改次品数和抽检数，看要抽多少件才够把握。',
          ]);

          let K = 5, n = 10, rng = PR.rng(100);
          let cnt = [], tot = 0;
          const reset = () => { cnt = new Array(Math.min(n, K) + 1).fill(0); tot = 0; };
          reset();
          const F = W.figure(fig, { title: '抽到几件次品', legend: [['blue', '理论'], ['gold', '频率'], ['accent', '至少 1 件']] });
          const top = () => Math.min(n, K);
          const p = barPlot(F.body, {
            m: 6, ymax: 0.7, ystep: 0.2, height: 260, xfmt: x => (x - 1 <= top() ? String(x - 1) : ''),
            draw(p) {
              const th = []; for (let k = 0; k <= top(); k++) th.push(PR.hyper(N, K, n, k));
              PR.bars(p, { xs: th.map((_, k) => k + 1), theory: th, sample: tot ? cnt.map(v => v / tot) : null, highlight: k => k >= 1 });
            },
          });
          const sK = W.slider({ label: '次品数', min: 0, max: 20, step: 1, value: K, color: 'accent', onInput: v => { K = Math.round(v); reset(); refit(); } });
          const sn = W.slider({ label: '抽检数', min: 1, max: 40, step: 1, value: n, color: 'gold', onInput: v => { n = Math.round(v); reset(); refit(); } });
          F.controls.append(sK, sn);
          PR.simPanel(F.controls, {
            verb: '抽检', onStep: t => {
              for (let s = 0; s < t; s++) { let x = 0, bad = K, all = N; for (let i = 0; i < n; i++) { if (rng.int(all) < bad) { x++; bad--; } all--; } cnt[x]++; tot++; }
              upd();
            },
            onReset: () => { rng = PR.rng(PR.seed()); reset(); upd(); },
          });
          const ro = W.readouts(fig);
          const rP = W.readout('$P(\\text{至少 1 件})$', { parent: ro, color: 'blue', big: true });
          const rF = W.readout('频率', { parent: ro, color: 'gold' });
          const rn = W.readout('抽检了', { parent: ro });
          function refit() {
            const m = top() + 1; let mx = 0; for (let k = 0; k <= top(); k++) mx = Math.max(mx, PR.hyper(N, K, n, k));
            p.setView(-0.7, Math.max(3, m) + 0.7, -0.07 * Math.max(0.2, mx * 1.15), Math.max(0.2, mx * 1.15)); upd();
          }
          function upd() {
            const P1 = 1 - PR.hyper(N, K, n, 0);
            rP.set(f3(P1)); rF.set(tot ? f3(1 - cnt[0] / tot) : '—'); rn.set(PR.big(tot) + ' 批');
            p.request();
          }
          refit();
        },
      },

      /* ================= 14 应用 · 计算机：洗牌 ================= */
      {
        id: 'shuffle', kind: 'world', tag: '计算机', title: '洗牌算法',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '音乐 App 的随机播放、网上的抽奖、电子游戏发牌，都要让电脑"洗牌"：$n$ 张牌的 $n!$ 种顺序，**每一种都同样可能**。',
            '**费希尔—耶茨洗牌**：从最后一张起，把第 $i$ 张和前 $i$ 张里随机的一张（可以是它自己）交换，再处理第 $i-1$ 张……执行路径共 $n\\cdot(n-1)\\cdots1=n!$ 条，每种顺序恰好对应一条，所以等可能。它最早出现在费希尔与耶茨 1938 年的《统计用表》里（纸笔版），1964 年杜斯滕菲尔德把它写成了计算机算法。',
            '一个常见的错误写法是：**每一张都和全部 $n$ 张里随机的一张交换**。看上去更"乱"，可它有 $n^n$ 条执行路径。3 张牌时是 27 条路径对 6 种顺序——**27 不能被 6 整除**，路径不可能平均分给 6 种顺序。',
            '右图切换两种算法：{p|蓝色}轮廓是精确的概率（把全部路径列举出来数），{s|金色}是模拟。',
          ]);
          W.callout(text, { kind: 'world', title: '偏差有多大', text: '3 张牌时，错误的写法让三种顺序各有 $\\tfrac5{27}\\approx18.5\\%$，另三种各 $\\tfrac4{27}\\approx14.8\\%$，而公平应是 $16.7\\%$。牌越多，最常见与最少见的顺序差得越远。' });

          let alg = 1, n = 3, rng = PR.rng(1938);
          const perms = k => { const out = []; const rec = (a, rest) => { if (!rest.length) { out.push(a.join('')); return; } rest.forEach((x, i) => rec(a.concat([x]), rest.slice(0, i).concat(rest.slice(i + 1)))); }; rec([], Array.from({ length: k }, (_, i) => i)); return out; };
          const LET = 'ABCD';
          function exact(k, which) {
            const P = perms(k), cnt = {}; P.forEach(s => { cnt[s] = 0; });
            if (which === 0) { P.forEach(s => { cnt[s] = 1; }); return { P, th: P.map(() => 1 / P.length), paths: P.length }; }
            const NN = Math.pow(k, k);
            for (let m = 0; m < NN; m++) { const a = Array.from({ length: k }, (_, i) => i); let x = m; for (let i = 0; i < k; i++) { const j = x % k; x = Math.floor(x / k); const t = a[i]; a[i] = a[j]; a[j] = t; } cnt[a.join('')]++; }
            return { P, th: P.map(s => cnt[s] / NN), paths: NN };
          }
          let E = exact(n, alg), cnt = {}, tot = 0;
          const reset = () => { E = exact(n, alg); cnt = {}; E.P.forEach(s => { cnt[s] = 0; }); tot = 0; };
          reset();
          const F = W.figure(fig, { title: '每种顺序出现的概率', legend: [['blue', '精确'], ['gold', '模拟'], ['accent', '高于公平']] });
          const p = barPlot(F.body, {
            m: 6, ymax: 0.24, ystep: 0.05, height: 270, xfmt: x => (n === 3 && E.P[x - 1] ? E.P[x - 1].split('').map(d => LET[d]).join('') : ''),
            draw(p) {
              const c = C(), fair = 1 / E.P.length;
              PR.bars(p, { xs: E.th.map((_, k) => k + 1), theory: E.th, sample: tot ? E.P.map(s => cnt[s] / tot) : null, w: n === 3 ? 0.7 : 0.8, highlight: k => E.th[k] > fair + 1e-9 });
              p.hline(fair, { color: c.ink2, width: 1, dash: [3, 4] });
            },
          });
          const sA = W.seg([{ label: '费希尔—耶茨', value: 0 }, { label: '错误写法', value: 1 }], { value: alg, onChange: v => { alg = v; reset(); refit(); } });
          const sN = W.seg([{ label: '3 张', value: 3 }, { label: '4 张', value: 4 }], { value: n, onChange: v => { n = v; reset(); refit(); } });
          F.controls.append(sA, sN);
          PR.simPanel(F.controls, {
            verb: '洗', onStep: t => {
              for (let s = 0; s < t; s++) {
                const a = Array.from({ length: n }, (_, i) => i);
                if (alg === 0) for (let i = n - 1; i > 0; i--) { const j = rng.int(i + 1); const x = a[i]; a[i] = a[j]; a[j] = x; }
                else for (let i = 0; i < n; i++) { const j = rng.int(n); const x = a[i]; a[i] = a[j]; a[j] = x; }
                cnt[a.join('')]++; tot++;
              }
              upd();
            },
            onReset: () => { rng = PR.rng(PR.seed()); reset(); upd(); },
          });
          const ro = W.readouts(fig);
          const rP = W.readout('执行路径', { parent: ro });
          const rO = W.readout('顺序', { parent: ro });
          const rM = W.readout('最常见 ÷ 最少见', { parent: ro, color: 'accent' });
          const rn = W.readout('洗了', { parent: ro });
          function refit() { const mx = Math.max(...E.th); p.setView(-0.7, E.P.length + 0.7, -mx * 0.08, mx * 1.3); upd(); }
          function upd() {
            rP.set(alg === 0 ? n + '! = ' + E.paths : n + '<sup>' + n + '</sup> = ' + E.paths);
            rO.set(n + '! = ' + E.P.length);
            rM.set(U.fmt(Math.max(...E.th) / Math.min(...E.th), 3));
            rn.set(PR.big(tot) + ' 次');
            p.request();
          }
          refit();
        },
      },

      /* ================= 15 高观点："等可能"是循环的 ================= */
      {
        id: 'axioms', kind: 'deep', title: '"等可能"是循环的',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '古典定义说：概率 = 有利情形数 ÷ 全部情形数，**前提是这些情形同样可能**。可"同样可能"不就是"概率相等"吗？定义里用到了被定义的东西。',
            '情形有限、又有明显的对称（骰子的六个面）时，这个循环无伤大雅。可一旦情形无穷多，"同样可能"就说不清了。1889 年，贝特朗在《概率计算》里举了一个例子：',
            '**在圆里随机画一条弦，它比内接正三角形的边长的概率是多少？** 三种看上去都很"等可能"的画法，给出三个不同的答案：$\\tfrac13$、$\\tfrac12$、$\\tfrac14$。',
          ]);
          W.steps(text, [
            '**随机取两个端点**：固定一端，另一端落在对面 $120^\\circ$ 的弧上，弦就够长：$\\tfrac13$。',
            '**半径上随机取一点，作垂直的弦**：这点离圆心不到半径的一半，弦就够长：$\\tfrac12$。',
            '**圆内随机取一点作中点**：中点落在半径一半的小圆里，弦就够长：面积比 $\\tfrac14$。',
          ], { label: '下一种画法' });
          U.paras(text, [
            '出路有几条。**频率派**（冯·米泽斯，1919 年起）说：概率就是无穷长的重复里频率的极限——先说清"怎样重复"，贝特朗的三种画法就是三种不同的实验。**主观派**（德菲内蒂）说：概率是一个人的信念程度，只要求他下的赌注前后一致。',
            '1933 年，柯尔莫哥洛夫换了一个思路：不再追问概率"是什么"，只规定它要满足几条公理——上一幕证明的那几条性质，正是这些公理的雏形。这是卷二的起点。',
          ]);

          let meth = 0, rng = PR.rng(1889), chords = [], tot = 0, longN = 0;
          const L3 = Math.sqrt(3);
          function draw1() {
            let a, b;
            if (meth === 0) { const t1 = rng() * 2 * Math.PI, t2 = rng() * 2 * Math.PI; a = [Math.cos(t1), Math.sin(t1)]; b = [Math.cos(t2), Math.sin(t2)]; }
            else {
              let d, th = rng() * 2 * Math.PI;
              if (meth === 1) d = rng(); else { let x, y; do { x = 2 * rng() - 1; y = 2 * rng() - 1; } while (x * x + y * y > 1); d = Math.hypot(x, y); th = Math.atan2(y, x); }
              const h = Math.sqrt(Math.max(0, 1 - d * d)), mx = d * Math.cos(th), my = d * Math.sin(th), ux = -Math.sin(th), uy = Math.cos(th);
              a = [mx + h * ux, my + h * uy]; b = [mx - h * ux, my - h * uy];
            }
            const len = Math.hypot(a[0] - b[0], a[1] - b[1]), lg = len > L3;
            chords.push([a, b, lg]); if (chords.length > 300) chords.shift();
            tot++; if (lg) longN++;
          }
          const F = W.figure(fig, { title: '随机的弦', legend: [['accent', '比边长更长'], ['blue', '更短'], ['ink2', '内接正三角形']] });
          const p = new Plot(F.body, {
            xmin: -1.15, xmax: 1.15, ymin: -1.15, ymax: 1.15, equal: true, axes: false, grid: false, height: 300,
            draw(p) {
              const c = C();
              chords.forEach(([a, b, lg], i) => p.seg(a[0], a[1], b[0], b[1], { color: lg ? c.accent : c.blue, width: 1, alpha: 0.25 + 0.6 * (i + 1) / chords.length, glow: false }));
              p.circle(0, 0, 1, { color: c.ink2, width: 1.6 });
              const T = [0, 1, 2].map(k => [Math.cos(Math.PI / 2 + k * 2 * Math.PI / 3), Math.sin(Math.PI / 2 + k * 2 * Math.PI / 3)]);
              p.poly(T, { color: Theme.a('ink2', 0.8), width: 1.4, dash: [5, 4] });
              if (meth > 0) p.circle(0, 0, 0.5, { color: Theme.a('violet', 0.8), width: 1.2, dash: [3, 3] });
            },
          });
          const sM = W.seg([{ label: '两个端点', value: 0 }, { label: '半径上一点', value: 1 }, { label: '圆内一点', value: 2 }], { value: meth, onChange: v => { meth = v; chords = []; tot = 0; longN = 0; upd(); } });
          F.controls.append(sM);
          PR.simPanel(F.controls, {
            steps: [1, 10, 100, 1000], verb: '画',
            onStep: k => { for (let t = 0; t < k; t++) draw1(); upd(); },
            onReset: () => { rng = PR.rng(PR.seed()); chords = []; tot = 0; longN = 0; upd(); },
          });
          F.setCaption('紫色虚线圆的半径是 $\\tfrac12$：后两种画法里，弦"够长"恰好是对应的点落在它里面。');
          const ro = W.readouts(fig);
          const rn = W.readout('画了', { parent: ro });
          const rf = W.readout('更长的频率', { parent: ro, color: 'gold', big: true });
          const rt = W.readout('这种画法的答案', { parent: ro, color: 'blue' });
          function upd() {
            rn.set(PR.big(tot) + ' 条'); rf.set(tot ? f3(longN / tot) : '—'); rt.set(U.tex(PR.texFrac(1, [3, 2, 4][meth])));
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '等可能 · 练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：数骰子、分赌注、抽签、频率、抽检、洗牌。',
            '每道题第一次就答对记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', fig: 'grid', ans: 1 / 9, tol: 1e-4, q: '掷两颗骰子，点数和为 9 的概率是多少？（可以在右图点格子帮自己数）', hint: '和为 9 的有序对：从 $(3,6)$ 数到 $(6,3)$。', ansTex: '\\tfrac19', sol: '$(3,6),(4,5),(5,4),(6,3)$，共 4 个：$\\tfrac4{36}=\\tfrac19$。' },
            { kind: 'mc', fig: 'strips', q: '先赢 4 局者胜。甲 3:1 领先时赌局中断（甲还差 1 局、乙还差 3 局）。按帕斯卡与费马，甲应分得赌注的多少？', opts: ['$\\tfrac34$', '$\\tfrac78$', '$\\tfrac23$', '$\\tfrac{15}{16}$'], answer: 1, explain: '补满 $1+3-1=3$ 局，8 种补法里只有"乙连赢 3 局"一种是乙胜：甲 $\\tfrac78$。右图朱框的 7 行。' },
            { kind: 'num', fig: 'lots', ans: 3 / 8, tol: 1e-4, q: '8 支签里 3 支是"中"，依次不放回地抽。排在第 5 个的人抽中的概率是多少？', hint: '先抽后抽，机会一样。', ansTex: '\\tfrac38', sol: '和顺序无关：$\\tfrac{m}{n}=\\tfrac38$。' },
            { kind: 'mc', fig: 'coin', q: '一枚硬币抛了 10 次，7 次正面。下面哪种说法最恰当？', opts: ['这枚硬币正面的概率是 0.7', '这枚硬币一定不均匀', '10 次太少：均匀硬币抛 10 次得到 7 次以上正面，概率约 17%', '再抛 10 次，反面一定会多一些'], answer: 2, explain: '频率要连同次数一起看。均匀硬币 10 次里至少 7 次正面的概率是 $\\tfrac{120+45+10+1}{1024}\\approx17\\%$，并不稀奇。右图是一枚均匀硬币抛 10 次的几条频率路径。' },
            { kind: 'num', fig: 'hyper', ans: 27 / 95, tol: 2e-3, q: '一批 20 件，其中 2 件次品。随机抽 3 件，至少 1 件次品的概率是多少？（写分数或小数，精确到 0.001）', hint: '先算"一件也没有"：$\\binom{18}{3}/\\binom{20}{3}$。', ansTex: '\\tfrac{27}{95}\\approx0.284', sol: '$1-\\dfrac{\\binom{18}3}{\\binom{20}3}=1-\\dfrac{816}{1140}=\\dfrac{27}{95}\\approx0.284$。' },
            { kind: 'mc', fig: 'shuffle', q: '"每张牌都和全部 3 张里随机一张交换"这种洗牌，为什么**一定**不公平？', opts: ['因为它交换的次数太少', '因为 27 条等可能的执行路径无法平均分给 6 种顺序', '因为电脑的随机数不够随机', '因为第一张牌被换的次数最多'], answer: 1, explain: '每条路径概率 $\\tfrac1{27}$，每种顺序的概率是 $\\tfrac{k}{27}$；要等于 $\\tfrac16$，得 $k=4.5$，不可能。右图：三种顺序 $\\tfrac5{27}$，三种 $\\tfrac4{27}$。' },
          ];
          let qi = 0, score = 0, revealed = false;
          const pick = new Set();
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const coinR = PR.rng(10);
          const coinPaths = [0, 1, 2, 3, 4].map(() => { const s = freqSeq(); for (let i = 0; i < 10; i++) s.push(coinR() < 0.5 ? 1 : 0); return s.ys; });
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 6.6, ymin: -0.1, ymax: 6.6, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C(), f = QS[qi].fig;
              if (f === 'grid') {
                PR.grid36(p, { mark: (i, j) => (pick.has(i * 10 + j) ? c.gold : revealed && i + j === 9 ? c.accent : null) });
              } else if (f === 'strips') {
                drawStrips(p, 1, 3, [0.3, 0.6, 6.3, 6.2], { hl: w => !revealed || w === 1 });
              } else if (f === 'lots') {
                for (let k = 0; k < 8; k++) { const x = 0.55 + k * 0.78; p.rect(x - 0.28, 2.6, 0.56, 1.6, { fill: Theme.a(k === 4 ? 'gold' : 'ink2', k === 4 ? 0.5 : 0.12), color: k === 4 ? c.gold : Theme.a('ink2', 0.5), width: 1.2, glow: false }); p.label(String(k + 1), x, 2.25, { align: 'center', size: 12, num: true, color: c.muted }); }
                p.label(revealed ? '每个位置都是 3/8' : '第 5 个', 3.3, 5, { align: 'center', size: 14, color: revealed ? c.blue : c.gold });
              } else if (f === 'coin') {
                const X = k => 0.4 + k * 0.6, Y = v => 0.6 + v * 5.4;
                p.seg(X(1), Y(0.5), X(10), Y(0.5), { color: c.blue, width: 1.2, dash: [6, 4] });
                p.label('0.5', X(10), Y(0.5), { dx: 6, size: 11, mono: true, color: c.blue });
                if (revealed) coinPaths.forEach(ys => p.path(ys.map((v, k) => [X(k + 1), Y(v)]), { color: Theme.a('gold', 0.8), width: 1.6 }));
                p.path([0, 1, 1, 0, 1, 1, 0, 1, 1, 1].reduce((a, v, k) => { const h = (k ? a.h : 0) + v; a.h = h; a.pts.push([X(k + 1), Y(h / (k + 1))]); return a; }, { h: 0, pts: [] }).pts, { color: c.accent, width: 2.2 });
                p.label('7 / 10', X(10), Y(0.7), { dx: 6, size: 12, mono: true, color: c.accent });
              } else if (f === 'hyper') {
                const th = [0, 1, 2].map(k => PR.hyper(20, 2, 3, k));
                th.forEach((t, k) => { const x = 1.4 + k * 1.9; p.rect(x - 0.55, 0.6, 1.1, t * 6.5, { fill: Theme.a(k >= 1 && revealed ? 'accent' : 'blue', 0.35), color: k >= 1 && revealed ? c.accent : c.blue, width: 1.4, glow: false }); p.label(k + ' 件', x, 0.3, { align: 'center', size: 12, color: c.ink2 }); if (revealed) p.label(f3(t), x, 0.6 + t * 6.5, { align: 'center', size: 12, mono: true, color: c.ink, dy: -10 }); });
              } else if (f === 'shuffle') {
                const P = ['012', '021', '102', '120', '201', '210'], cn = { '012': 4, '021': 5, '102': 5, '120': 5, '201': 4, '210': 4 };
                P.forEach((s, k) => { const x = 0.7 + k * 1.0, h = (revealed ? cn[s] : 4.5) / 27 * 25; p.rect(x - 0.35, 0.6, 0.7, h, { fill: Theme.a('blue', 0.25), color: revealed && cn[s] === 5 ? c.accent : c.blue, width: 1.4, glow: false }); p.label(s.split('').map(d => 'ABC'[d]).join(''), x, 0.3, { align: 'center', size: 11, color: c.ink2 }); if (revealed) p.label(cn[s] + '/27', x, 0.6 + h, { align: 'center', size: 11, mono: true, color: c.ink, dy: -9 }); });
              }
            },
          });
          p.pointer({ down: (x, y) => { if (QS[qi].fig !== 'grid') return; const ij = cellAt(x, y); if (!ij) return; const k = ij[0] * 10 + ij[1]; if (pick.has(k)) pick.delete(k); else pick.add(k); sync(); } });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          const ro = W.readouts(fig);
          const rK = W.readout('已点的格子', { parent: ro, color: 'gold' });
          function sync() {
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            rK.set(QS[qi].fig === 'grid' ? pick.size + ' / 36' : '—');
            p.request();
          }
          function load(i) { qi = i; revealed = false; pick.clear(); head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; sync(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'o3c-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol, placeholder: '如 1/3 或 0.333',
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '数等可能的情形、用频率说话，都已经熟练了。' : '记住两句话：等可能时，概率是比例——先确认数的是等可能的情形；测量时，概率是频率——要连同次数一起看。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：26% 与 9% 是频率',
        render(body, ctx) {
          const tp = PR.DET.tpr, fp = PR.DET.fpr;
          Book.milestone(body, ctx, {
            text: [
              '概率有两种来历。**等可能时，它是一个比例**：列出同样可能的情形，数一数——帕斯卡与费马就这样分了一场中断的赌局，今天的 DLS 方法还在用同样的想法给雨中的板球赛定目标。',
              '**没有对称性可用时，它是一个频率**：大量重复，看比例停在哪里。终极问题里的两个数就是这样来的：在 AI 写的文本里，检测器标记了 ' + PR.pct(tp, 0) + '；在人写的文本里，误标了 ' + PR.pct(fp, 0) + '。',
              '注意它们的**分母**：一个是"AI 写的"，一个是"人写的"。老师手里拿到的，却是一篇"被标记的"作文——分母换了。要从这两个频率走到老师真正需要的那个数，还要学会"或者"、"知道了以后"、"倒过来"。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v1'); },
            notes: [
              '**点数问题**（1654）：甲差 $r$ 局、乙差 $s$ 局，补满 $r+s-1$ 局，$2^{r+s-1}$ 种补法等可能，按甲赢的比例分。比分 2:1、先赢 3 局：$\\tfrac34$。',
              '**古典概率**：$P(A)=|A|/|\\Omega|$，前提是 $\\Omega$ 有限、结果等可能（拉普拉斯 1812；卡尔达诺约 1564 年已在用）。等可能的是**有序**结果：11 点比 12 点容易一倍。',
              '**性质**：$0\\le P\\le1$；互斥可加；$P(\\bar A)=1-P(A)$；单调；$P(A\\cup B)\\le P(A)+P(B)$——全部由数个数推出。',
              '**"至少一个"倒过来算**：德·梅雷的两个赌法，$1-(5/6)^4\\approx0.518$，$1-(35/36)^{24}\\approx0.491$。',
              '**频率**：$f_n=n_A/n$，摆动约 $\\pm2\\sqrt{p(1-p)/n}$。看出硬币 0.8 个百分点的偏差，要上万次。',
              '**应用**：抽签与顺序无关（$m/n$）；抽检用超几何分布；标记重捕 $\\hat N=Mn/k$；洗牌要让 $n!$ 种顺序等可能。',
              '**"等可能"是循环的**：贝特朗的弦有三个答案；频率派、主观派与柯尔莫哥洛夫的公理（卷二）。',
            ],
            next: '下一章：或者。三个检测器里**至少一个**报警的概率是多少？直接相加会把重复的数两次——容斥原理来收拾。',
          });
        },
      },
    ],
  });
})();
