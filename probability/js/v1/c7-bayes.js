/* =========================================================
   《偶然》卷一 · 第七章 倒过来（贝叶斯公式）
   ---------------------------------------------------------
   幕表：
    1 watch       叙事            手表说你可能有房颤（苹果心脏研究；年龄对比用示意数字）
    2 bayes       讲解            倒过来（乘法公式的两种写法 → 贝叶斯公式；概率树与面积图） → 卡 o7-bayes
    3 natural     讲解            一万个人（乳腺筛查的自然频率；先猜 v1.bayes.mammo）
    ＋ 长镜头「一万个小人」插在 natural 之后（js/v1/films/f7-bayes.js）
    5 odds        讲解            赔率形式（终极问题：一个检测器的似然比只有 2.9）       → 卡 o7-odds
    6 bayesproof  证明            贝叶斯公式与赔率形式
    7 base        悖论            99% 准确的检测（基础比率谬误；先猜 v1.bayes.base；模拟） → 卡 o7-base
    8 taxi        趣题            出租车是什么颜色（先猜 v1.bayes.taxi）
    9 spam        应用 · 计算机    垃圾邮件过滤（朴素贝叶斯：似然比相乘）                → 卡 o7-chain
   10 turing      应用 · 密码学    图灵的"班"（Banburismus 的重合计分）
   11 log         高观点          证据可以相加（对数赔率；先验从哪里来）
   12 af447       应用 · 搜救      法航 447：在海底找飞机（贝叶斯搜索）
   13 federalist  应用 · 文学      《联邦党人文集》的作者（莫斯特勒与华莱士）
   14 face        应用 · 公共安全  在一千万张脸里找一个人（示意）
   15 laplace     应用 · 历史      贝叶斯、普莱斯与日出（接续法则；模拟）
   16 quiz        挑战（3 星）     倒过来练习（六题）
   17 milestone   收获            里程碑：倒过来
   色彩：事件 A（房颤 / 患病 / AI 写 / 垃圾邮件 / 对齐了）朱；证据 B（提醒 / 阳性 / 报警）绿；
         非 A（健康 / 人写）蓝；模拟与频率金；乘积、累计（似然比之积、累计证据）紫。
   title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TPR = PR.DET.tpr, FPR = PR.DET.fpr, LR1 = TPR / FPR;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const pc = (p, d) => PR.pct(p, d);
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const oddsTxt = o => (!isFinite(o) ? '∞' : o >= 1 ? U.sig(o, 3) + ' : 1' : '1 : ' + U.sig(1 / o, 3));
  const dban = L => 10 * Math.log10(L);

  Book.card({ id: 'o7-bayes', chapter: 'bayes', name: '贝叶斯公式',
    formula: 'P(\\cA{A}\\mid\\cB{B})=\\frac{P(\\cB{B}\\mid\\cA{A})P(\\cA{A})}{P(\\cB{B}\\mid\\cA{A})P(\\cA{A})+P(\\cB{B}\\mid\\bar A)P(\\bar A)}',
    desc: '由"A 成立时出现证据 B 的概率"，倒推"出现 B 时 A 成立的概率"。分子是"A 且 B"那一块，分母是 B 的全部（全概率公式）。' });
  Book.card({ id: 'o7-odds', chapter: 'bayes', name: '赔率形式',
    formula: 'O(\\cA{A}\\mid\\cB{B})=O(\\cA{A})\\cdot\\frac{P(\\cB{B}\\mid\\cA{A})}{P(\\cB{B}\\mid\\bar A)}',
    desc: '后验赔率 = 先验赔率 × 似然比，赔率 $O=P/(1-P)$。OpenAI 检测器的似然比只有 $0.26/0.09\\approx2.9$。' });
  Book.card({ id: 'o7-base', chapter: 'bayes', name: '基础比率',
    formula: '\\text{阳性预测值}=\\frac{s\\,\\cA{p}}{s\\,\\cA{p}+f\\,(1-\\cA{p})}',
    desc: '$p$ 是基础比率（患病率），$s$ 是灵敏度，$f$ 是误报率。同一个检测，$p$ 越小，阳性里误报占得越多；忽视它，就是基础比率谬误。' });
  Book.card({ id: 'o7-chain', chapter: 'bayes', name: '独立证据：似然比相乘',
    formula: 'O(\\cA{A}\\mid B_1\\cap B_2)=O(\\cA{A})\\cdot\\Lambda_1\\cdot\\Lambda_2',
    desc: '前提：给定 $A$、给定 $\\bar A$ 时，$B_1$ 与 $B_2$ 都条件独立。取对数，证据的权重相加（图灵的分班）。前提不成立时，相乘会夸大证据。' });

  if (!document.getElementById('css-o7-bayes')) {
    document.head.appendChild(el('style', { id: 'css-o7-bayes', text: [
      '.o7-words { flex-wrap: wrap; gap: 6px; }',
      '.o7-q .num-input { margin: .2em 0 .4em; }',
    ].join('\n') }));
  }

  /* 面积图的四块标签 */
  function squareLabels(p, R, o = {}) {
    const c = C();
    const lab = (k, t, col) => {
      const [x, y, w, h] = R[k];
      if (p.sx(w) < 34 || p.sy(h) < 16) return;
      p.label(t, x + w / 2, y + h / 2, { align: 'center', size: 12, color: col, bg: true });
    };
    lab('AB', o.ab || 'A 且 B', c.accent);
    lab('NB', o.nb || '非A 且 B', c.blue);
  }

  Book.chapter({
    id: "bayes",
    title: "倒过来",
    subtitle: "贝叶斯公式",
    blurb: "由\"有病时报警的概率\"，倒推\"报警时有病的概率\"。",
    question: "智能手表提醒你\"心律不齐，可能是房颤\"。**你真的有房颤吗？**",
    outro: "后验赔率 = 先验赔率 × 似然比。终章，我们用这把钥匙，回答被标记的作文。",
    scenes: [
      /* ================= 1 叙事：手表说你可能有房颤 ================= */
      {
        id: 'watch', kind: 'story', title: '手表说你可能有房颤',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const AGES = [{ label: '25 岁', value: 0.001 }, { label: '45 岁', value: 0.01 }, { label: '70 岁', value: 0.08 }];
          const SENS = 0.5, FA = 0.002;
          let prev = ctx.state.prev || 0.01;
          const F = W.figure(fig, { title: '每 100 条提醒里', legend: [['accent', '真有房颤'], ['blue', '误报']] });
          const p = new Plot(F.body, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 290, axes: false, grid: false,
            draw(p) {
              const k = Math.round(PR.bayes(prev, SENS, FA) * 100);
              const blue = Theme.a('blue', 0.5), red = C().accent;
              PR.people(p, { n: 100, cols: 20, x0: 0.03, x1: 0.97, y0: 0.04, y1: 0.96, color: i => (i < k ? red : blue) });
            } });
          const seg = W.seg(AGES, { value: prev, onChange: v => { prev = v; sl.value = v; upd(); } });
          const sl = W.slider({ label: '房颤患病率', min: 0.0005, max: 0.2, log: true, value: prev, fmt: v => pc(v), color: 'accent',
            onInput: v => { prev = v; seg.value = null; upd(); } });
          F.controls.append(seg, sl);
          F.setCaption('示意数字：设提醒对房颤者的灵敏度 50%、对没有房颤的人误报率 0.2%；三个年龄组的患病率 0.1%、1%、8% 也是示意，不是研究数据。');
          const ro = W.readouts(fig);
          const rP = W.readout('患病率（示意）', { parent: ro, color: 'accent' });
          const rN = W.readout('每 10 万人收到提醒', { parent: ro, color: 'green' });
          const rQ = W.readout('提醒里真有房颤', { parent: ro, color: 'accent', big: true });
          function upd() {
            const post = PR.bayes(prev, SENS, FA);
            rP.set(pc(prev)); rN.set(PR.big(Math.round(1e5 * (prev * SENS + (1 - prev) * FA))));
            rQ.set(pc(post));
            ctx.state.prev = prev; ctx.save();
            p.request();
          }
          upd();

          U.paras(text, [
            '2019 年，斯坦福大学的研究团队在《新英格兰医学杂志》发表了**苹果心脏研究**的结果：**419 297** 名参与者戴着苹果手表生活，手表不时检查脉搏的节律，看起来不规则时就发出提醒。',
            '收到提醒的只有 **0.52%**。他们会收到一个心电贴片；贴片戴着期间手表再次提醒时，贴片同时记录到房颤的比例约为 **0.84**——这叫阳性预测值。',
            '所以提醒一响，就有 84% 的把握？0.84 是这群参与者的数字。同一条提醒，落在 25 岁和 70 岁的人身上，意思并不一样：房颤在年轻人里很少见，在老年人里常见得多。',
            '右图用示意数字算一算：每 100 条提醒里，有几条背后真是房颤？切换年龄组，或者拖动患病率。',
          ]);
          W.callout(text, { kind: 'think', title: '变的是什么', text: '手表本身没变：灵敏度、误报率都一样。变的只是"本来有多少人有房颤"——**基础比率**。这一章要学的，就是把它和检测结果合在一起：由"有病时报警的概率"，倒推"报警时有病的概率"。' });
        },
      },

      /* ================= 2 讲解：倒过来 ================= */
      {
        id: 'bayes', kind: 'lesson', title: '倒过来',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          let prior = ctx.state.prior || 0.2, cond = false;
          const F1 = W.figure(fig, { title: '概率树', legend: [['accent', 'AI 写'], ['blue', '人写'], ['green', '报警']] });
          const tree = new Plot(F1.body, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 215, axes: false, grid: false,
            draw(p) {
              const c = C();
              PR.tree(p, { x0: 0.03, x1: 0.97, y0: 0.07, y1: 0.93,
                root: { label: '', children: [
                  { label: 'AI 写', p: prior, color: c.accent, children: [{ label: '报警', p: TPR, color: c.green }, { label: '不报警', p: 1 - TPR, color: c.muted }] },
                  { label: '人写', p: 1 - prior, color: c.blue, children: [{ label: '报警', p: FPR, color: c.green }, { label: '不报警', p: 1 - FPR, color: c.muted }] },
                ] },
                fmt: q => U.fmt(q, 2), leaf: (path, q) => U.fmt(q, 3),
                hl: path => cond && path[1].label === 'AI 写' && (path.length === 2 || path[2].label === '报警') });
            } });
          const F2 = W.figure(fig, { title: '面积图：概率 = 面积', legend: [['accent', 'AI 写且报警'], ['blue', '人写且报警']] });
          const sq = new Plot(F2.body, { xmin: -0.05, xmax: 1.05, ymin: -0.15, ymax: 1.04, height: 215, axes: false, grid: false,
            draw(p) {
              const c = C();
              const R = PR.square(p, { pA: prior, bA: TPR, bN: FPR, cond: cond ? 'B' : null, hl: cond ? ['AB'] : null });
              squareLabels(p, R, { ab: 'AI 且报警', nb: '人写且报警' });
              if (prior > 0.08) p.label('AI 写', prior / 2, -0.075, { align: 'center', size: 12, color: c.accent });
              p.label('人写', prior + (1 - prior) / 2, -0.075, { align: 'center', size: 12, color: c.blue });
            } });
          const sl = W.slider({ label: '先验 $P(\\cA{A})$', min: 0.02, max: 0.95, step: 0.01, value: prior, fmt: v => pc(v), color: 'accent',
            onInput: v => { prior = v; upd(); } });
          const seg = W.seg([{ label: '全部', value: false }, { label: '只看报警', value: true }], { value: false,
            onChange: v => { cond = v; if (v) ctx.award('o7-bayes'); upd(); } });
          F2.controls.append(sl, seg);
          const ro = W.readouts(fig);
          const rAB = W.readout('$P(\\cA{A}\\cap\\cB{B})$', { parent: ro, color: 'accent' });
          const rB = W.readout('$P(\\cB{B})$', { parent: ro, color: 'green' });
          const rPost = W.readout('后验 $P(\\cA{A}\\mid\\cB{B})$', { parent: ro, color: 'accent', big: true });
          function upd() {
            const a = prior * TPR, b = a + (1 - prior) * FPR;
            rAB.set(U.fmt(a, 3, { fixed: true })); rB.set(U.fmt(b, 3, { fixed: true })); rPost.set(pc(a / b));
            ctx.state.prior = prior; ctx.save();
            tree.request(); sq.request();
          }
          upd();

          W.why(text, { text: '手表、检测器、化验单的说明书上写的，都是"**已知**有病（已知是 AI 写的）时报警的概率"——它是在答案已知的样本上测出来的。可拿到报警时你想知道的，是反方向的数：**报警了，有病的概率是多少？**第五章说过，这两个数不一样。怎样从一个算出另一个？' });
          U.paras(text, [
            '用终极问题的检测器来推。$\\cA{A}$ = "AI 写的"，$\\cB{B}$ = "报警"。已知 $P(\\cB{B}\\mid\\cA{A})=26\\%$、$P(\\cB{B}\\mid\\bar A)=9\\%$；再设一个**先验** $P(\\cA{A})$：报警之前，你认为这篇作文用了 AI 的概率。',
            '"AI 写且报警"这一块，可以从两头算（第五章的乘法公式）：$$P(\\cA{A}\\cap\\cB{B})=P(\\cA{A})\\,P(\\cB{B}\\mid\\cA{A})=P(\\cB{B})\\,P(\\cA{A}\\mid\\cB{B}).$$',
            '把 $P(\\cB{B})$ 除过去，再用全概率公式把它拆成"AI 写且报警"与"人写且报警"两块：',
          ]);
          W.keybox(text, {
            title: '贝叶斯公式',
            tex: 'P(\\cA{A}\\mid\\cB{B})=\\frac{P(\\cB{B}\\mid\\cA{A})\\,P(\\cA{A})}{P(\\cB{B}\\mid\\cA{A})\\,P(\\cA{A})+P(\\cB{B}\\mid\\bar A)\\,P(\\bar A)}',
            note: '左边叫**后验**（看到证据之后），$P(\\cA{A})$ 叫**先验**。分子是"A 且 B"那一块；分母是所有报警。',
          });
          U.paras(text, ['右图上方是概率树，下方是面积图。点"只看报警"：报警之外的部分压暗，朱色块在两块报警里占的比例，就是后验。']);
          W.quiz(text, {
            q: '先验 50%（AI 写、人写各一半）时，一篇报警的作文是 AI 写的概率约是多少？',
            options: ['26%', '50%', '74%', '91%'], answer: 2, cols: 2,
            explain: '$\\dfrac{0.5\\times0.26}{0.5\\times0.26+0.5\\times0.09}=\\dfrac{0.26}{0.35}\\approx74\\%$。先验一半对一半时，后验只取决于 26% 与 9% 的比。',
            onResult: () => ctx.award('o7-bayes'),
          });
        },
      },

      /* ================= 3 讲解：一万个人 ================= */
      {
        id: 'natural', kind: 'lesson', title: '一万个人',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const N = 10000, SENS = 0.8, FP = 0.096;
          const rank = PR.rng(70107).shuffle(U.range(N));
          let prev = 0.01, view = 'all', locked = false;
          const counts = () => { const s = Math.round(N * prev); return { s, tp: Math.round(s * SENS), fp: Math.round((N - s) * FP) }; };
          const F = W.figure(fig, { title: '一万名女性', legend: [['accent', '患病'], ['green', '没患病但阳性'], ['blue', '没患病、阴性']] });
          const p = new Plot(F.body, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C(), K = counts();
              if (view === 'pos' && locked) {
                PR.people(p, { n: K.tp + K.fp, x0: 0.02, x1: 0.98, y0: 0.03, y1: 0.97, color: i => (i < K.tp ? c.accent : c.green) });
                return;
              }
              const fn = Theme.a('accent', 0.4), tn = Theme.a('blue', 0.32);
              PR.people(p, { n: N, x0: 0.01, x1: 0.99, y0: 0.02, y1: 0.98, color: i => {
                const k = rank[i];
                if (!locked) return k < K.s ? c.accent : tn;
                return k < K.tp ? c.accent : k < K.s ? fn : k < K.s + K.fp ? c.green : tn;
              } });
            } });
          const seg = W.seg([{ label: '一万人', value: 'all' }, { label: '只看阳性', value: 'pos' }], { value: 'all',
            onChange: v => { if (v === 'pos' && !locked) { ctx.toast('先锁定你的猜测'); seg.value = 'all'; return; } view = v; upd(); } });
          const sl = W.slider({ label: '患病率', min: 0.001, max: 0.2, log: true, value: prev, fmt: v => pc(v), color: 'accent', onInput: v => { prev = v; upd(); } });
          F.controls.append(seg, sl);
          F.setCaption('按期望值取整：每个小人是一位接受筛查的女性。灵敏度 80%、误报率 9.6%。');
          const ro = W.readouts(fig);
          const rS = W.readout('患病', { parent: ro, color: 'accent' });
          const rPos = W.readout('阳性', { parent: ro, color: 'green' });
          const rQ = W.readout('阳性里患病', { parent: ro, color: 'accent', big: true });
          function upd() {
            const K = counts();
            rS.set(PR.big(K.s)); rPos.set(locked ? PR.big(K.tp + K.fp) : '?');
            rQ.set(locked ? pc(K.tp / (K.tp + K.fp), 1) : '?');
            p.request();
          }
          upd();

          W.why(text, { text: '贝叶斯公式并不难，可人们一遇到真实的数字就算错——连医生也是。有没有一种说法，让人不用公式也能算对？' });
          U.paras(text, [
            '一道经典的题（埃迪 1982 年拿它问过医生）：某个年龄段的女性，乳腺癌的患病率是 **1%**。患病者做乳腺 X 光筛查，**80%** 呈阳性；没患病的人，也有 **9.6%** 呈阳性。',
            '一位女性的筛查结果是阳性。她真的患病的概率是多少？',
          ]);
          PR.guess(text, ctx, {
            id: 'v1.bayes.mammo', label: '筛查阳性的这位女性，真患乳腺癌的概率', min: 0, max: 1, step: 0.01, value: 0.5,
            fmt: v => pc(v), truth: PR.bayes(0.01, SENS, FP),
            onLock: () => {
              locked = true; upd();
              more(ctx, text, [
                el('p', { html: U.md('把概率换成人数——**自然频率**。一万名女性里：{a|100 人患病}，其中 80 人阳性；9 900 人没患病，其中约 {b|950 人也阳性}。') }),
                el('p', { html: U.md('阳性的一共约 1 030 人，真患病的只有 80 人：$80/1030\\approx' + pc(PR.bayes(0.01, SENS, FP), 1).replace('%', '\\%') + '$。点"只看阳性"，把这一群单独拉出来。') }),
                el('p', { html: U.md('埃迪报告，他问过的医生大多估计在 75% 左右，几乎是正确答案的十倍。1995 年，吉仁泽与霍夫拉格把同类问题改写成"多少人里有多少人"的说法，答对的人明显增多。') }),
                W.callout(null, { kind: 'key', title: '为什么人数管用', text: '自然频率把基础比率藏进了人数里：100 与 9 900 摆在眼前，你就不会忘了没患病的人多得多。下一幕的长镜头，把这一万人排一次队。' }),
              ]);
            },
          });
        },
      },

      /* ================= 5 讲解：赔率形式 ================= */
      {
        id: 'odds', kind: 'lesson', title: '赔率形式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const EV = { det: [TPR, FPR], good: [0.9, 0.02] };
          let prior = 0.2, ev = 'det';
          const F = W.figure(fig, { title: '赔率乘上似然比', legend: [['accent', 'A：AI 写'], ['blue', '非 A：人写']] });
          const p = new Plot(F.body, { xmin: -0.3, xmax: 1.05, ymin: -0.2, ymax: 3.05, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), [t, f] = EV[ev], a = prior * t, b = (1 - prior) * f, k = 1 / Math.max(t, f), post = a / (a + b);
              const row = (y, wa, wb, lab, sub) => {
                p.rect(0, y, wa, 0.5, { fill: Theme.a('accent', 0.6), color: c.accent, width: 1.2, glow: false });
                p.rect(wa, y, wb, 0.5, { fill: Theme.a('blue', 0.32), color: c.blue, width: 1.2, glow: false });
                p.label(lab, -0.03, y + 0.32, { align: 'right', size: 13, color: c.ink });
                p.label(sub, -0.03, y + 0.1, { align: 'right', size: 11, color: c.muted, mono: true });
              };
              row(2.3, prior, 1 - prior, '先验', oddsTxt(prior / (1 - prior)));
              row(1.25, a * k, b * k, '乘似然', '');
              row(0.2, post, 1 - post, '后验', oddsTxt(a / b));
              p.label('×' + pc(t), a * k / 2, 1.9, { align: 'center', size: 12, color: c.accent, mono: true });
              p.label('×' + pc(f), a * k + b * k / 2, 1.9, { align: 'center', size: 12, color: c.blue, mono: true });
              p.arrow(0.5, 2.22, 0.5, 1.82, { color: c.muted, width: 1.2, head: 6, glow: false });
              p.arrow(0.5, 1.17, 0.5, 0.77, { color: c.muted, width: 1.2, head: 6, glow: false });
              p.label('拉满到 1', 0.53, 0.97, { size: 11, color: c.muted });
            } });
          const sl = W.slider({ label: '先验 $P(\\cA{A})$', min: 0.01, max: 0.95, step: 0.01, value: prior, fmt: v => pc(v), color: 'accent', onInput: v => { prior = v; upd(); } });
          const seg = W.seg([{ label: 'OpenAI 检测器', value: 'det' }, { label: '示意：90% / 2%', value: 'good' }], { value: 'det', onChange: v => { ev = v; upd(); } });
          F.controls.append(sl, seg);
          F.setCaption('第二行把两块分别乘上 $P(B\\mid A)$ 与 $P(B\\mid\\bar A)$（整体放大了画）；第三行重新拉满。两块之比，就是赔率。');
          const ro = W.readouts(fig);
          const r0 = W.readout('先验赔率', { parent: ro });
          const rL = W.readout('似然比 $\\Lambda$', { parent: ro, color: 'violet' });
          const r1 = W.readout('后验赔率', { parent: ro });
          const rP = W.readout('后验概率', { parent: ro, color: 'accent', big: true });
          function upd() {
            const [t, f] = EV[ev], L1 = t / f, o1 = PR.odds(prior) * L1;
            r0.set(oddsTxt(PR.odds(prior))); rL.set(U.fmt(L1, 2)); r1.set(oddsTxt(o1)); rP.set(pc(PR.prob(o1)));
            p.request();
          }
          upd();

          W.why(text, { text: '贝叶斯公式每次都要算分母——所有报警的总量。证据一条接一条来的时候（又一个检测器、又一次化验），能不能每来一条，只做一次乘法？' });
          U.paras(text, [
            '换一种记法：**赔率**。$O(\\cA{A})=\\dfrac{P(\\cA{A})}{P(\\bar A)}$。概率 20% 就是赔率 $0.2:0.8=1:4$。',
            '把贝叶斯公式对 $\\cA{A}$ 与 $\\bar A$ 各写一次，再相除，分母 $P(\\cB{B})$ 约掉了：',
          ]);
          W.keybox(text, {
            title: '赔率形式',
            tex: '\\underbrace{O(\\cA{A}\\mid\\cB{B})}_{\\text{后验赔率}}=\\underbrace{O(\\cA{A})}_{\\text{先验赔率}}\\times\\underbrace{\\frac{P(\\cB{B}\\mid\\cA{A})}{P(\\cB{B}\\mid\\bar A)}}_{\\text{似然比 }\\Lambda}',
            note: '**似然比**说的是：这条证据在 A 成立时，比在 A 不成立时常见多少倍。',
          });
          U.paras(text, [
            '**终极问题**：OpenAI 的检测器，$\\Lambda=\\dfrac{26\\%}{9\\%}\\approx' + U.fmt(LR1, 2) + '$。一个红灯，只是把赔率乘上不到 3 倍。',
            '先验赔率是 1:4 的话，乘上 2.9 之后仍然小于 1：被标记的作文，**更可能是人写的**。右图拖动先验看一看；再换成一个示意的"好检测器"（似然比 45），比较两者的差别。',
          ]);
          W.quiz(text, {
            q: '先验赔率 1:9（概率 10%），证据的似然比是 18。后验概率是多少？',
            options: ['$\\frac23$', '$18\\%$', '$90\\%$', '$\\frac12$'], answer: 0, cols: 2,
            explain: '后验赔率 $\\frac19\\times18=2$，即 2:1，概率 $\\frac{2}{2+1}=\\frac23$。',
            onResult: () => ctx.award('o7-odds'),
          });
        },
      },

      /* ================= 6 证明：贝叶斯公式与赔率形式 ================= */
      {
        id: 'bayesproof', kind: 'proof', title: '贝叶斯公式与赔率形式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          let pA = 0.35, bA = 0.6, bN = 0.2, stage = 1;
          const F = W.figure(fig, { title: '面积图上的每一步', legend: [['accent', '$A\\cap B$'], ['blue', '$\\bar A\\cap B$']] });
          const p = new Plot(F.body, { xmin: -0.05, xmax: 1.05, ymin: -0.15, ymax: 1.04, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              const R = PR.square(p, { pA, bA, bN, cond: stage >= 5 ? 'B' : null, hl: stage <= 2 ? ['AB'] : ['AB', 'NB'] });
              squareLabels(p, R, { ab: 'A∩B', nb: 'Ā∩B' });
              if (pA > 0.1) p.label('A', pA / 2, -0.075, { align: 'center', size: 14, math: true, color: c.accent });
              if (pA < 0.9) p.label('Ā', pA + (1 - pA) / 2, -0.075, { align: 'center', size: 14, color: c.blue });
            } });
          F.controls.append(
            W.slider({ label: '$P(A)$', min: 0.05, max: 0.95, step: 0.01, value: pA, color: 'accent', onInput: v => { pA = v; upd(); } }),
            W.slider({ label: '$P(B\\mid A)$', min: 0.05, max: 0.95, step: 0.01, value: bA, color: 'green', onInput: v => { bA = v; upd(); } }),
            W.slider({ label: '$P(B\\mid\\bar A)$', min: 0.05, max: 0.95, step: 0.01, value: bN, color: 'green', onInput: v => { bN = v; upd(); } }));
          const ro = W.readouts(fig);
          const rArea = W.readout('面积比 $\\frac{A\\cap B}{B}$', { parent: ro, color: 'accent' });
          const rForm = W.readout('贝叶斯公式', { parent: ro, color: 'accent' });
          const rO1 = W.readout('后验赔率', { parent: ro });
          const rO2 = W.readout('先验赔率 × $\\Lambda$', { parent: ro, color: 'violet' });
          function upd() {
            const ab = pA * bA, nb = (1 - pA) * bN;
            rArea.set(U.fmt(ab / (ab + nb), 4, { fixed: true }));
            rForm.set(U.fmt(bA * pA / (bA * pA + bN * (1 - pA)), 4, { fixed: true }));
            rO1.set(U.fmt(ab / nb, 4, { fixed: true }));
            rO2.set(U.fmt(PR.odds(pA) * bA / bN, 4, { fixed: true }));
            p.request();
          }
          upd();

          W.why(text, { title: '为什么可以这样倒过来', text: '贝叶斯公式不是新的假设，它只用到两样旧东西：条件概率的定义（第五章），和全概率公式。把推导一步步写出来，赔率形式也顺带得到。' });
          U.paras(text, ['设 $P(A)$、$P(\\bar A)$、$P(B)$ 都大于 0。右图的每一步，都对应面积图上的一块。']);
          W.steps(text, [
            '定义：$P(A\\mid B)=\\dfrac{P(A\\cap B)}{P(B)}$，$P(B\\mid A)=\\dfrac{P(A\\cap B)}{P(A)}$。两式里是**同一块**面积 $P(A\\cap B)$（右图朱边）。',
            '由第二式，$P(A\\cap B)=P(B\\mid A)\\,P(A)$。代入第一式：$$P(A\\mid B)=\\frac{P(B\\mid A)\\,P(A)}{P(B)}.$$',
            '$A$ 与 $\\bar A$ 是 Ω 的一个划分，所以 $B=(A\\cap B)\\cup(\\bar A\\cap B)$，两块互斥：$$P(B)=P(B\\mid A)P(A)+P(B\\mid\\bar A)P(\\bar A).$$代入第 2 步，就是贝叶斯公式。',
            '一般地，若 $H_1,\\dots,H_n$ 是一个划分，同样的推理给出 $$P(H_i\\mid B)=\\frac{P(B\\mid H_i)P(H_i)}{\\sum_{j}P(B\\mid H_j)P(H_j)}.$$',
            '对 $\\bar A$ 也写一次第 2 步：$P(\\bar A\\mid B)=\\dfrac{P(B\\mid\\bar A)P(\\bar A)}{P(B)}$。两式相除（设 $P(B\\mid\\bar A)>0$），$P(B)$ 约去：$$\\frac{P(A\\mid B)}{P(\\bar A\\mid B)}=\\frac{P(A)}{P(\\bar A)}\\cdot\\frac{P(B\\mid A)}{P(B\\mid\\bar A)}.$$这就是赔率形式。右图"只看 B"：后验赔率就是两块朱、蓝面积之比。',
          ], { onStep: i => { stage = i; p.request(); } });
          U.paras(text, ['拖动右图三个滑块：面积之比与公式、后验赔率与"先验赔率 × 似然比"，始终分毫不差。']);
          W.qed(text);
        },
      },

      /* ================= 7 悖论：99% 准确的检测 ================= */
      {
        id: 'base', kind: 'paradox', title: '99% 准确的检测',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const PREVS = [0.001, 0.01, 0.1], LAB = ['1/1000', '1/100', '1/10'], S = 0.99, FA = 0.01;
          const fresh = () => PREVS.map(() => ({ n: 0, pos: 0, tp: 0 }));
          let sel = 0, locked = false, stats = fresh(), r = PR.rng(7001);
          const F = W.figure(fig, { title: '阳性的人里，真患病的比例', legend: [['blue', '理论'], ['gold', '模拟频率'], ['accent', '当前人群']] });
          const p = new Plot(F.body, { xmin: 0.35, xmax: 3.65, ymin: -0.13, ymax: 1.08, height: 280, axes: false, grid: false,
            draw(p) {
              const c = C();
              [0.25, 0.5, 0.75, 1].forEach(y => { p.seg(0.4, y, 3.6, y, { color: c.grid, width: 1, glow: false }); p.label(pc(y), 0.4, y, { size: 10, color: c.muted, dy: -7 }); });
              p.seg(0.4, 0, 3.6, 0, { color: c.axis, width: 1, glow: false });
              PR.bars(p, { xs: [1, 2, 3], w: 0.5,
                theory: locked ? PREVS.map(q => PR.bayes(q, S, FA)) : null,
                sample: stats.map(s => (s.pos ? s.tp / s.pos : null)),
                highlight: i => i === sel });
              PREVS.forEach((q, i) => {
                p.label('患病率 ' + LAB[i], i + 1, -0.065, { align: 'center', size: 12, color: i === sel ? c.accent : c.ink2 });
                if (locked) p.label(pc(PR.bayes(q, S, FA), 1), i + 1, PR.bayes(q, S, FA), { align: 'center', size: 11, mono: true, color: c.blue, dy: -10 });
              });
            } });
          const seg = W.seg(PREVS.map((q, i) => ({ label: LAB[i], value: i })), { value: 0, onChange: v => { sel = v; upd(); } });
          F.controls.append(seg);
          const sp = PR.simPanel(F.controls, { steps: [100, 10000, 100000], verb: '检测',
            onStep: n => {
              if (!locked) { ctx.toast('先锁定你的猜测'); return; }
              const s = stats[sel], q = PREVS[sel];
              for (let i = 0; i < n; i++) {
                const sick = r() < q, pos = sick ? r() < S : r() < FA;
                s.n++; if (pos) { s.pos++; if (sick) s.tp++; }
              }
              upd();
            },
            onReset: () => { stats = fresh(); r = PR.rng(PR.seed()); upd(); } });
          F.setCaption('灵敏度 99%、误报率 1%。选一个人群，随机抽人来检测：金色是阳性者里真患病的频率。');
          const ro = W.readouts(fig);
          const rN = W.readout('已检测', { parent: ro });
          const rPos = W.readout('阳性', { parent: ro, color: 'green' });
          const rTp = W.readout('阳性里患病', { parent: ro, color: 'accent' });
          const rF = W.readout('频率', { parent: ro, color: 'gold', big: true });
          function upd() {
            const s = stats[sel];
            rN.set(PR.big(s.n)); rPos.set(PR.big(s.pos)); rTp.set(PR.big(s.tp)); rF.set(s.pos ? pc(s.tp / s.pos, 1) : '—');
            p.request();
          }
          upd();
          void sp;

          U.paras(text, [
            '一种检测号称"**99% 准确**"：患病的人 99% 呈阳性，健康的人 99% 呈阴性。',
            '某种病，每 1 000 人里只有 1 人患病。随便一个人去检测，结果是阳性。',
          ]);
          const tBase = PR.bayes(0.001, S, FA);
          PR.guess(text, ctx, {
            id: 'v1.bayes.base', label: '这个人真的患病的概率', min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => pc(v), truth: tBase,
            onLock: () => {
              locked = true; upd(); ctx.award('o7-base');
              more(ctx, text, [
                el('p', { html: U.md('右图可以模拟了：先在 1/1000 的人群里检测 10 万人，看阳性的人里有多少真患病。') }),
                el('p', { html: U.md('算一算：10 万人里 100 人患病、99 人阳性；99 900 名健康人里，1% 即 999 人也阳性。阳性的 1 098 人里，真患病的只有 99 人：约 **' + pc(tBase, 1) + '**。') }),
                el('p', { html: U.md('"99% 准确"说的是 $P(\\cB{\\text{阳性}}\\mid\\cA{\\text{患病}})$ 与 $P(\\text{阴性}\\mid\\text{健康})$；你要的 $P(\\cA{\\text{患病}}\\mid\\cB{\\text{阳性}})$ 还取决于**基础比率**。病越罕见，阳性里误报占的份额就越大。') }),
                el('p', { html: U.md('同一个检测，患病率 1/100 时阳性预测值是 ' + pc(PR.bayes(0.01, S, FA)) + '，1/10 时是 ' + pc(PR.bayes(0.1, S, FA)) + '。只看检测、忘了基础比率，叫**基础比率谬误**。') }),
                W.callout(null, { kind: 'note', title: '筛查的难处', text: '对罕见病做大范围筛查，阳性者大多是健康人。所以阳性之后，通常还要做第二种、更准的检查——第二次检查的先验，已经是第一次的后验。' }),
              ]);
            },
          });
        },
      },

      /* ================= 8 趣题：出租车是什么颜色 ================= */
      {
        id: 'taxi', kind: 'puzzle', title: '出租车是什么颜色',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const rank = PR.rng(8008).shuffle(U.range(100));
          let base = 0.15, acc = 0.8, locked = false;
          const counts = () => { const nb = Math.round(100 * base); return { nb, bb: Math.round(nb * acc), gb: Math.round((100 - nb) * (1 - acc)) }; };
          const F = W.figure(fig, { title: '一百辆出租车', legend: [['blue', '蓝色公司'], ['green', '绿色公司'], ['accent', '目击者会说"蓝"']] });
          const p = new Plot(F.body, { xmin: 0, xmax: 10, ymin: 0, ymax: 10, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), K = counts();
              for (let i = 0; i < 100; i++) {
                const k = rank[i], x = i % 10 + 0.5, y = 9.5 - Math.floor(i / 10);
                const blue = k < K.nb, says = blue ? k < K.bb : k - K.nb < K.gb;
                const col = blue ? c.blue : c.green;
                p.rect(x - 0.34, y - 0.2, 0.68, 0.26, { fill: Theme.a(col, 0.85), stroke: false });
                p.rect(x - 0.18, y + 0.06, 0.36, 0.16, { fill: Theme.a(col, 0.6), stroke: false });
                p.dot(x - 0.2, y - 0.22, { r: 2.2, color: c.ink2, glow: false, ring: 0 });
                p.dot(x + 0.2, y - 0.22, { r: 2.2, color: c.ink2, glow: false, ring: 0 });
                if (locked && says) p.rect(x - 0.44, y - 0.36, 0.88, 0.68, { color: c.accent, width: 2, glow: false });
              }
            } });
          F.controls.append(
            W.slider({ label: '蓝色公司的车', min: 0.01, max: 0.5, step: 0.01, value: base, fmt: v => pc(v), color: 'blue', onInput: v => { base = v; upd(); } }),
            W.slider({ label: '目击者认对的概率', min: 0.5, max: 0.99, step: 0.01, value: acc, fmt: v => pc(v), color: 'gold', onInput: v => { acc = v; upd(); } }));
          const ro = W.readouts(fig);
          const rSay = W.readout('说"蓝"的车', { parent: ro, color: 'accent' });
          const rTrue = W.readout('其中真是蓝车', { parent: ro, color: 'blue' });
          const rP = W.readout('$P(\\text{蓝}\\mid\\text{说蓝})$', { parent: ro, color: 'accent', big: true });
          function upd() {
            const K = counts();
            rSay.set(locked ? String(K.bb + K.gb) : '?'); rTrue.set(locked ? String(K.bb) : '?');
            rP.set(locked ? pc(PR.bayes(base, acc, 1 - acc)) : '?');
            p.request();
          }
          upd();

          U.paras(text, [
            '卡尼曼与特沃斯基研究"人们怎样忽视基础比率"时，用过这样一道题。',
            '一个城市里 **85%** 的出租车属于绿色公司，**15%** 属于蓝色公司。一天夜里，一辆出租车肇事逃逸。一位目击者说：是**蓝色**的。',
            '法庭在同样的夜间条件下测试了这位目击者：他认对颜色的概率是 **80%**。',
          ]);
          const truth = PR.bayes(0.15, 0.8, 0.2);
          PR.guess(text, ctx, {
            id: 'v1.bayes.taxi', label: '肇事的车真是蓝色的概率', min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => pc(v), truth,
            onLock: () => {
              locked = true; upd();
              more(ctx, text, [
                el('p', { html: U.md('最常见的回答是 80%——目击者的准确率。可蓝车本来就少：100 辆车里，15 辆蓝车有 12 辆会被说成"蓝"；85 辆绿车也有 17 辆会被认错，说成"蓝"。') }),
                el('p', { html: U.md('说"蓝"的 29 辆里，真是蓝车的只有 12 辆：$\\dfrac{0.15\\times0.8}{0.15\\times0.8+0.85\\times0.2}\\approx' + pc(truth).replace('%', '\\%') + '$。目击者的话有分量（似然比 4），但还压不过 15 : 85 的先验。') }),
                el('p', { html: U.md('拖动两个滑块：目击者要多可靠，或者蓝车要多常见，"蓝"才更可能是真的？') }),
              ]);
            },
          });
        },
      },

      /* ================= 9 应用：垃圾邮件过滤 ================= */
      {
        id: 'spam', kind: 'world', tag: '计算机', title: '垃圾邮件过滤',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const WORDS = [
            { w: '免费', s: 0.30, h: 0.02 }, { w: '中奖', s: 0.10, h: 0.002 }, { w: '点击', s: 0.40, h: 0.10 },
            { w: '会议', s: 0.02, h: 0.15 }, { w: '附件', s: 0.05, h: 0.25 }, { w: '论文', s: 0.01, h: 0.08 },
          ];
          const on = WORDS.map((_, i) => i === 0 || i === 4);
          const F = W.figure(fig, { title: '每个词一个似然比', legend: [['accent', '偏向垃圾邮件'], ['blue', '偏向正常邮件'], ['violet', '乘积']] });
          const p = new Plot(F.body, { xmin: -2.55, xmax: 2.45, ymin: -1.2, ymax: WORDS.length + 0.3, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), n = WORDS.length;
              [-1, 0, 1, 2].forEach(x => {
                p.seg(x, -0.85, x, n + 0.1, { color: x === 0 ? c.axis : c.grid, width: 1, glow: false });
                p.label('×' + (x < 0 ? '0.1' : Math.pow(10, x)), x, -1.05, { align: 'center', size: 10, color: c.muted, mono: true });
              });
              let sum = 0;
              WORDS.forEach((W1, i) => {
                const y = n - 1 - i + 0.5, l = Math.log10(W1.s / W1.h), col = l > 0 ? c.accent : c.blue, a = on[i] ? 1 : 0.22;
                if (on[i]) sum += l;
                p.rect(Math.min(0, l), y - 0.3, Math.abs(l), 0.6, { fill: Theme.a(col, 0.55 * a), color: col, width: 1.2, alpha: a, glow: false });
                p.label(W1.w, -1.55, y, { align: 'right', size: 13, color: on[i] ? c.ink : c.muted });
                p.label('×' + U.sig(W1.s / W1.h, 2), l > 0 ? l + 0.06 : l - 0.06, y, { align: l > 0 ? 'left' : 'right', size: 10, mono: true, color: c.ink2, alpha: a });
              });
              const sc = U.clamp(sum, -2.4, 2.4);
              p.rect(Math.min(0, sc), -0.75, Math.abs(sc), 0.5, { fill: Theme.a('violet', 0.6), color: c.violet, width: 1.4, glow: false });
              p.label('乘积', -1.55, -0.5, { align: 'right', size: 13, color: c.violet });
            } });
          const row = el('div', { class: 'btn-row o7-words' });
          const btns = WORDS.map((W1, i) => {
            const b = W.btn(W1.w, () => { on[i] = !on[i]; b.classList.toggle('primary', on[i]); if (on.filter(Boolean).length >= 2) ctx.award('o7-chain'); upd(); }, { small: true });
            b.classList.toggle('primary', on[i]);
            row.appendChild(b);
            return b;
          });
          void btns;
          F.controls.append(row);
          F.setCaption('横轴是对数刻度：每格 ×10。各词在两类邮件里出现的比例是示意数字；先验取 1 : 1。');
          const ro = W.readouts(fig);
          const rN = W.readout('邮件里的词', { parent: ro });
          const rL = W.readout('似然比之积', { parent: ro, color: 'violet' });
          const rP = W.readout('是垃圾邮件的概率', { parent: ro, color: 'accent', big: true });
          function upd() {
            let L1 = 1, k = 0;
            WORDS.forEach((W1, i) => { if (on[i]) { L1 *= W1.s / W1.h; k++; } });
            rN.set(k + ' 个'); rL.set(U.sig(L1, 3)); rP.set(pc(PR.prob(L1)));
            p.request();
          }
          upd();

          U.paras(text, [
            '2002 年 8 月，程序员保罗·格雷厄姆在网上发表短文《A Plan for Spam》（对付垃圾邮件的一个计划）：别再手写过滤规则，让每个词自己作证。',
            '在一大堆分好类的邮件里数一数：一个词在垃圾邮件里出现的比例，与在正常邮件里出现的比例。两者之比，就是这个词的**似然比**。',
            '一封新邮件来了，把它包含的词的似然比**连乘**，再乘上先验赔率。右图点选邮件里出现的词。',
          ]);
          W.keybox(text, { title: '独立证据：似然比相乘', tex: 'O(\\cA{A}\\mid B_1\\cap B_2)=O(\\cA{A})\\cdot\\Lambda_1\\cdot\\Lambda_2',
            note: '前提：给定"是垃圾邮件"、给定"不是"时，各条证据都**条件独立**：$P(B_1\\cap B_2\\mid A)=P(B_1\\mid A)P(B_2\\mid A)$，对 $\\bar A$ 也一样。' });
          U.paras(text, [
            '词与词显然不独立（"免费"和"点击"常常一起出现），这个前提并不成立。可它在实践中很好用：过滤器只要判断哪边大，乘积就算夸大了，方向往往没错。这种做法叫**朴素贝叶斯**。',
            '可要是你关心的是**概率本身**——比如老师要据此判你作弊——夸大就是大问题了。第六章看到，检测器的误报扎堆、并不独立；终章会算出，把它们的似然比直接相乘会错多少。',
          ]);
        },
      },

      /* ================= 10 应用：图灵的"班" ================= */
      {
        id: 'turing', kind: 'world', tag: '密码学', title: '图灵的"班"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const QA = 1 / 17, QN = 1 / 26;
          const DM = dban(QA / QN), DN = dban((1 - QA) / (1 - QN));
          let n = 600, aligned = true, seed = 1941;
          const run = () => { const r = PR.rng(seed), q = aligned ? QA : QN, ys = [0]; let s = 0, k = 0; for (let i = 0; i < n; i++) { if (r() < q) { s += DM; k++; } else s += DN; ys.push(s); } return { ys, k, s }; };
          let R = run();
          const F = W.figure(fig, { title: '一个位置一个位置地攒证据', legend: [['accent', '对齐的一对'], ['blue', '没对齐的一对']] });
          const p = new Plot(F.body, { xmin: -20, xmax: 1520, ymin: -42, ymax: 52, height: 290, xstep: 250, ystep: 20, xlabel: '比较的位置数', ylabel: '分班',
            draw(p) {
              const c = C();
              p.hline(20, { color: c.accent, dash: [5, 5], width: 1, alpha: 0.7 });
              p.hline(-20, { color: c.blue, dash: [5, 5], width: 1, alpha: 0.7 });
              p.label('+20 分班：100 : 1 支持"对齐"', 30, 20, { size: 11, color: c.accent, dy: -10 });
              p.label('−20 分班：100 : 1 支持"没对齐"', 30, -20, { size: 11, color: c.blue, dy: 10 });
              p.path(R.ys.map((y, i) => [i, y]), { color: aligned ? c.accent : c.blue, width: 2 });
              p.dot(n, R.s, { r: 4.5, color: c.gold });
            } });
          const go = a => { aligned = a; seed = PR.seed(); R = run(); upd(); };
          F.controls.append(
            W.btn('换一对：对齐的', () => go(true), { small: true }),
            W.btn('换一对：没对齐的', () => go(false), { small: true }),
            W.slider({ label: '位置数', min: 100, max: 1500, step: 50, value: n, onInput: v => { n = v; R = run(); upd(); } }));
          F.setCaption('示意模拟：对齐时每个位置以 1/17 的概率重合，没对齐时以 1/26。');
          const ro = W.readouts(fig);
          const rK = W.readout('重合', { parent: ro, color: 'gold' });
          const rS = W.readout('累计证据', { parent: ro, color: 'violet' });
          const rL = W.readout('似然比（对齐 : 没对齐）', { parent: ro, color: 'violet' });
          function upd() {
            rK.set(R.k + ' / ' + n); rS.set(U.fmt(R.s, 1, { fixed: true }) + ' 分班');
            rL.set(R.s >= 0 ? U.sig(Math.pow(10, R.s / 10), 3) + ' : 1' : '1 : ' + U.sig(Math.pow(10, -R.s / 10), 3));
            p.request();
          }
          upd();

          U.paras(text, [
            '第二次世界大战中，英国布莱切利园破译德国海军的恩尼格玛密码。图灵设计了一道工序，叫 **Banburismus**：把两条密文错开一段距离叠在一起，数有多少个位置字母相同。',
            '如果两条密文恰好"对齐"（用的是同一段密钥），明文里字母的重复就会透过来：德国海军电报里，两个位置字母相同的概率约为 **1/17**；没对齐时，只是随机的 **1/26**。',
            '所以每看到一个重合，"对齐了"的似然比是 $\\frac{1/17}{1/26}\\approx1.53$；每看到一个不重合，是 $\\frac{16/17}{25/26}\\approx0.98$。单个位置的证据很弱，几百个位置乘起来才有分量。',
            '图灵给证据定了单位：似然比为 10 叫 1 **班**（ban，名字来自 Banburismus——比对用的长纸条印制于小镇班伯里），十分之一班叫 1 **分班**（deciban）。据古德回忆，图灵认为 1 分班大约是人能察觉的最小证据差别。',
            '乘法于是变成了加法：每个重合 +' + U.fmt(DM, 2) + ' 分班，每个不重合 ' + U.fmt(DN, 2) + ' 分班。右图换几对密文，看分数怎样一步步走向两条线之一——又怎样常常在中间徘徊。',
          ]);
        },
      },

      /* ================= 11 高观点：证据可以相加 ================= */
      {
        id: 'log', kind: 'deep', title: '证据可以相加',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const QH = 0.8, NT = 40, DH = dban(QH / 0.5), DT = dban((1 - QH) / 0.5);
          let p1 = 0.02, p2 = 0.7, seed = 2026;
          let toss = [];
          const roll = () => { const r = PR.rng(seed); toss = U.range(NT).map(() => r() < QH); };
          roll();
          const path = p0 => { let s = dban(PR.odds(p0)); const out = [s]; toss.forEach(h => { s += h ? DH : DT; out.push(s); }); return out; };
          const F1 = W.figure(fig, { title: '概率：越靠越近', legend: [['violet', '甲'], ['gold', '乙']] });
          const pp = new Plot(F1.body, { xmin: -1, xmax: NT + 1, ymin: -0.05, ymax: 1.05, height: 200, xstep: 10, ystep: 0.5, xlabel: '抛掷次数', ylabel: 'P',
            draw(p) {
              const c = C();
              [[p1, c.violet], [p2, c.gold]].forEach(([q, col]) => p.path(path(q).map((d, i) => [i, PR.prob(Math.pow(10, d / 10))]), { color: col, width: 2 }));
            } });
          const F2 = W.figure(fig, { title: '对数赔率（分班）：始终平行', legend: [['violet', '甲'], ['gold', '乙']] });
          const pd = new Plot(F2.body, { xmin: -1, xmax: NT + 1, ymin: -30, ymax: 50, height: 200, xstep: 10, ystep: 20, xlabel: '抛掷次数', ylabel: '分班',
            draw(p) {
              const c = C();
              p.hline(0, { color: c.axis, width: 1 });
              [[p1, c.violet], [p2, c.gold]].forEach(([q, col]) => p.path(path(q).map((d, i) => [i, d]), { color: col, width: 2 }));
              toss.forEach((h, i) => p.dot(i + 1, -26, { r: 2.6, color: h ? c.accent : c.blue, glow: false, ring: 0 }));
            } });
          F2.controls.append(
            W.slider({ label: '甲的先验', min: 0.01, max: 0.99, step: 0.01, value: p1, fmt: v => pc(v), color: 'violet', onInput: v => { p1 = v; upd(); } }),
            W.slider({ label: '乙的先验', min: 0.01, max: 0.99, step: 0.01, value: p2, fmt: v => pc(v), color: 'gold', onInput: v => { p2 = v; upd(); } }),
            W.btn('重新抛', () => { seed = PR.seed(); roll(); upd(); }, { small: true, icon: 'refresh' }));
          F2.setCaption('底部的小点是每次抛掷：朱 = 正面（+' + U.fmt(DH, 1) + ' 分班），蓝 = 反面（' + U.fmt(DT, 1) + ' 分班）。');
          const ro = W.readouts(fig);
          const rE = W.readout('累计证据', { parent: ro, color: 'violet' });
          const r1 = W.readout('甲的后验', { parent: ro, color: 'violet' });
          const r2 = W.readout('乙的后验', { parent: ro, color: 'gold' });
          function upd() {
            const e = toss.reduce((s, h) => s + (h ? DH : DT), 0);
            const post = q => PR.prob(PR.odds(q) * Math.pow(10, e / 10));
            rE.set((e >= 0 ? '+' : '') + U.fmt(e, 1, { fixed: true }) + ' 分班'); r1.set(pc(post(p1), 1)); r2.set(pc(post(p2), 1));
            pp.request(); pd.request();
          }
          upd();

          const d20 = dban(PR.odds(0.2)), d1 = dban(LR1);
          W.why(text, { text: '证据一条一条来，赔率一次一次乘。可乘法不直观：乘 2.9、再乘 0.5、再乘 4，一共走了多远？' });
          U.paras(text, [
            '取对数：$\\lg O(A\\mid\\text{证据})=\\lg O(A)+\\lg\\Lambda_1+\\lg\\Lambda_2+\\cdots$（证据条件独立时）。每条证据是数轴上的一步：强的证据步子大，反对的证据往回走。',
            '乘上 10 就是图灵的分班。先验 20%（赔率 1 : 4）是 ' + U.fmt(d20, 1) + ' 分班；终极问题里，一个检测器的红灯是 $10\\lg' + U.fmt(LR1, 2) + '\\approx+' + U.fmt(d1, 1) + '$ 分班。走完这一步是 ' + U.fmt(d20 + d1, 1) + '，还在 0 的左边。',
            '古德把 $\\lg\\Lambda$ 叫作**证据的权重**（weight of evidence）：它可以相加、可以求平均，还能事先估算一项检验平均能提供多少证据。',
            '**先验从哪里来？**从基础比率来：同类情形里，事情发生的比例。它可能因人而异——两位老师对"班上有多少人用 AI"，看法可能不同。',
            '好消息是：只要大家对似然比的看法一致、证据又足够多，不同的先验最终会走到一起。右图两人怀疑同一枚硬币"偏向正面（正面 80%）"，先验不同，看到的抛掷相同：分班的两条线始终平行，概率却越靠越近。',
          ]);
          W.callout(text, { kind: 'deep', title: '但要小心', text: '"走到一起"有两个前提：证据真的条件独立，而且似然比估得对。前者不成立时（检测器的误报扎堆），把分班直接相加，等于把同一条证据数了好几遍。' });
        },
      },

      /* ================= 12 应用：法航 447 ================= */
      {
        id: 'af447', kind: 'world', tag: '搜救', title: '法航 447：在海底找飞机',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const G = 10, Q = 0.8;
          const prior = () => {
            const w = [];
            for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
              const x = i + 0.5, y = j + 0.5;
              w.push(Math.exp(-((x - 3.8) ** 2 + (y - 5.8) ** 2) / (2 * 1.5 * 1.5)) + 0.45 * Math.exp(-((x - 6.6) ** 2 + (y - 3.6) ** 2) / (2 * 2.2 * 2.2)) + 0.02);
            }
            const s = w.reduce((a, b) => a + b, 0);
            return w.map(v => v / s);
          };
          let P, wreck, tries, searched, found, r;
          const reset = sd => {
            P = prior(); r = PR.rng(sd); tries = 0; searched = new Array(G * G).fill(0); found = -1;
            let u = r(), k = 0; while (k < G * G - 1 && u > P[k]) { u -= P[k]; k++; } wreck = k;
          };
          reset(447);
          const search = k => {
            if (found >= 0) { ctx.toast('已经找到了'); return; }
            tries++; searched[k]++;
            if (k === wreck && r() < Q) { found = k; upd(); return; }
            const d = 1 - P[k] * Q;
            P = P.map((v, j) => (j === k ? v * (1 - Q) : v) / d);
            upd();
          };
          const F = W.figure(fig, { title: '示意海图：概率在流动', legend: [['blue', '概率'], ['gold', '搜过'], ['accent', '残骸']] });
          const p = new Plot(F.body, { xmin: 0, xmax: G, ymin: 0, ymax: G, equal: true, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C(), mx = Math.max(...P), big = p.sx(1) > 30;
              for (let k = 0; k < G * G; k++) {
                const i = k % G, j = Math.floor(k / G);
                p.rect(i + 0.04, j + 0.04, 0.92, 0.92, { fill: Theme.a('blue', 0.06 + 0.8 * P[k] / mx), color: searched[k] ? c.gold : Theme.a('ink2', 0.15), width: searched[k] ? 1.8 : 1, glow: false });
                if (big && P[k] >= 0.005) p.label(U.fmt(P[k] * 100, 0, { fixed: true }), i + 0.5, j + 0.5, { align: 'center', size: 10, mono: true, color: c.ink });
              }
              p.seg(3.6, 5.8, 4.0, 5.8, { color: c.ink, width: 1.5, glow: false });
              p.seg(3.8, 5.6, 3.8, 6.0, { color: c.ink, width: 1.5, glow: false });
              if (found >= 0) { const i = found % G, j = Math.floor(found / G); p.dot(i + 0.5, j + 0.5, { r: 8, color: c.accent, halo: true }); }
            } });
          p.pointer({ down: (x, y) => { const i = Math.floor(x), j = Math.floor(y); if (i >= 0 && i < G && j >= 0 && j < G) search(j * G + i); } });
          F.controls.append(
            W.btn('搜概率最高的一格', () => { let k = 0; P.forEach((v, j) => { if (v > P[k]) k = j; }); search(k); }, { small: true, kind: 'primary' }),
            W.btn('重来', () => { reset(PR.seed()); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.setCaption('格里的数是百分比，十字是最后已知位置。点任意一格去搜：残骸在那里时，有 80% 的把握找到（示意）。');
          const ro = W.readouts(fig);
          const rT = W.readout('搜索次数', { parent: ro, color: 'gold' });
          const rM = W.readout('最高的一格', { parent: ro, color: 'blue' });
          const rF = W.readout('结果', { parent: ro, color: 'accent' });
          function upd() {
            rT.set(String(tries)); rM.set(pc(Math.max(...P), 1)); rF.set(found >= 0 ? '找到了' : '还没有');
            p.request();
          }
          upd();

          U.paras(text, [
            '2009 年 6 月 1 日，法航 447 航班从里约热内卢飞往巴黎，途中坠入大西洋，机上 228 人全部遇难。海面上找到了部分残骸，可沉在几千米深海底的机身和飞行记录器，此后近两年的几轮搜索都没有找到。',
            '2011 年初，受法国航空事故调查局（BEA）委托，美国 Metron 公司的斯通（Lawrence Stone）等人重新做了一次**贝叶斯搜索分析**：先由最后已知位置、可能的飞行轨迹、海面漂流物推出一张先验概率图，再把此前每一轮失败的搜索当作证据，去更新它。',
            '关键在于：搜过一片海域却没找到，不等于那里没有——只是那里的概率要乘上"漏掉的概率"，其余各处按比例变大。他们还考虑了一种可能：水下定位信标根本没有工作，所以早先靠"听信标"的搜索并不能排除那片海域。',
          ]);
          W.keybox(text, { title: '搜第 k 格、没找到', tex: 'p_k\\to\\frac{p_k(1-q)}{1-p_kq},\\qquad p_j\\to\\frac{p_j}{1-p_kq}\\ (j\\ne k)',
            note: '$q$ 是"残骸在这格时找到它"的概率。这就是以"没找到"为证据的贝叶斯公式，分母是没找到的总概率。' });
          U.paras(text, [
            '新的概率图把重点指回最后已知位置附近。2011 年 4 月 3 日，残骸在那里被找到——据斯通等人 2014 年的论文，这是新一轮海底搜索开始后约一周的事。',
            '右图是一个示意的小海图。点一格去搜，或者每次都搜概率最高的一格：看概率怎样从搜过的格子"流"到别处。',
          ]);
        },
      },

      /* ================= 13 应用：《联邦党人文集》 ================= */
      {
        id: 'federalist', kind: 'world', tag: '文学', title: '《联邦党人文集》的作者',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const LH = 3.0 / 1000, LM = LH / 18, KMAX = 12;
          let n = 2000, k = 0;
          const pois = (lam, j) => { let v = Math.exp(-lam); for (let i = 1; i <= j; i++) v *= lam / i; return v; };
          const F = W.figure(fig, { title: '一篇文章里 upon 出现几次', legend: [['accent', '麦迪逊'], ['blue', '汉密尔顿'], ['gold', '这篇文章']] });
          const p = new Plot(F.body, { xmin: -0.7, xmax: KMAX + 0.7, ymin: -0.04, ymax: 1, height: 270, xstep: 2, ystep: 0.25, xlabel: 'upon 的次数', ylabel: '', yaxis: false, yfmt: () => '',
            draw(p) {
              const c = C(), ym = p.base.ymax;
              p.rect(k - 0.48, 0, 0.96, ym * 0.97, { fill: Theme.a('gold', 0.14), stroke: false });
              for (let j = 0; j <= KMAX; j++) {
                const m = pois(LM * n, j), h = pois(LH * n, j);
                p.rect(j - 0.4, 0, 0.38, m, { fill: Theme.a('accent', 0.6), color: c.accent, width: 1, glow: false });
                p.rect(j + 0.02, 0, 0.38, h, { fill: Theme.a('blue', 0.4), color: c.blue, width: 1, glow: false });
              }
            } });
          F.controls.append(
            W.slider({ label: '文章长度（词）', min: 500, max: 4000, step: 100, value: n, onInput: v => { n = v; upd(); } }),
            W.slider({ label: 'upon 出现的次数', min: 0, max: KMAX, step: 1, value: k, color: 'gold', onInput: v => { k = Math.round(v); upd(); } }));
          F.setCaption('泊松模型，示意：汉密尔顿每千词 3 次，麦迪逊是他的 1/18。先验取 1 : 1。');
          const ro = W.readouts(fig);
          const rE = W.readout('期望次数（汉 / 麦）', { parent: ro });
          const rL = W.readout('似然比（麦 : 汉）', { parent: ro, color: 'violet' });
          const rP = W.readout('出自麦迪逊的概率', { parent: ro, color: 'accent', big: true });
          function upd() {
            const L1 = pois(LM * n, k) / pois(LH * n, k);
            let ym = 0; for (let j = 0; j <= KMAX; j++) ym = Math.max(ym, pois(LM * n, j), pois(LH * n, j));
            p.setView(-0.7, KMAX + 0.7, -0.13 * ym, ym * 1.1);
            rE.set(U.fmt(LH * n, 1) + ' / ' + U.fmt(LM * n, 2));
            rL.set(L1 >= 1 ? U.sig(L1, 3) + ' : 1' : '1 : ' + U.sig(1 / L1, 3));
            rP.set(pc(PR.prob(L1), 1));
          }
          upd();

          U.paras(text, [
            '1787—1788 年，汉密尔顿、麦迪逊与杰伊以"普布利乌斯"的笔名发表了 85 篇文章，劝纽约人批准美国宪法。其中 12 篇，汉密尔顿和麦迪逊都可能是作者，史学家争论了一百多年。',
            '统计学家莫斯特勒与华莱士决定用贝叶斯方法来判（1963 年发表论文，1964 年出版专著）。他们不看观点，只数**虚词**：虚词用多用少，是写作者自己察觉不到的习惯。',
            '比如 upon：在两人确定的文章里，汉密尔顿每千词大约用 3 次，麦迪逊少得多（据报道，汉密尔顿用得是他的 18 倍左右）；又比如麦迪逊写 whilst，汉密尔顿写 while。',
            '右图只用 upon 一个词：文章多长、upon 出现几次，似然比是多少？一篇两千词的文章一次 upon 都没有，就已经强烈指向麦迪逊。',
            '他们合起了几十个词的证据，结论是：12 篇争议文章都很可能出自麦迪逊之手。',
          ]);
          W.callout(text, { kind: 'note', title: '单个词靠不住', text: '一篇文章里虚词出现的次数，比泊松模型波动更大；莫斯特勒与华莱士用了更细的模型，还检查了结论对先验与模型的选择是否敏感。右图的模型只是示意。' });
        },
      },

      /* ================= 14 应用：在一千万张脸里找一个人 ================= */
      {
        id: 'face', kind: 'world', tag: '公共安全', title: '在一千万张脸里找一个人',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const MAXD = 600, rr = PR.rng(1010), PTS = U.range(MAXD + 1).map(() => [0.03 + 0.94 * rr(), 0.05 + 0.9 * rr()]);
          let db = 1e7, fpr = 1e-3;
          const F = W.figure(fig, { title: '一次检索，返回的"匹配"', legend: [['accent', '真正要找的人'], ['blue', '误匹配']] });
          const p = new Plot(F.body, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), fp = (db - 1) * fpr, per = Math.max(1, Math.ceil(fp / MAXD)), nd = Math.min(MAXD, Math.round(fp / per));
              for (let i = 1; i <= nd; i++) p.dot(PTS[i][0], PTS[i][1], { r: 2.6, color: Theme.a('blue', 0.75), glow: false, ring: 0 });
              p.dot(PTS[0][0], PTS[0][1], { r: 6, color: c.accent, halo: true });
            } });
          F.controls.append(
            W.slider({ label: '库里的人数', min: 1e3, max: 1e8, log: true, value: db, fmt: v => PR.big(Math.round(v)), onInput: v => { db = v; upd(); } }),
            W.slider({ label: '误报率', min: 1e-6, max: 1e-2, log: true, value: fpr, fmt: v => pc(v, v < 1e-4 ? 4 : 2), color: 'blue', onInput: v => { fpr = v; upd(); } }));
          const ro = W.readouts(fig);
          const rFP = W.readout('期望的误匹配', { parent: ro, color: 'blue' });
          const rPer = W.readout('每个蓝点代表', { parent: ro });
          const rP = W.readout('某个匹配就是他的概率', { parent: ro, color: 'accent', big: true });
          function upd() {
            const fp = (db - 1) * fpr, per = Math.max(1, Math.ceil(fp / MAXD));
            rFP.set(PR.big(Math.round(fp))); rPer.set(per + ' 人');
            rP.set(pc(PR.bayes(1 / db, 1, fpr), 2));
            F.setCaption('示意数字。设要找的人确实在库里、也一定被匹配出来；其余每个人各自以误报率被错配。');
            p.request();
          }
          upd();

          U.paras(text, [
            '一张监控截图，拿去和一个一千万人的照片库逐一比对。设系统的误报率只有 **0.1%**：把两个不同的人判成"同一人"的概率是千分之一（示意数字）。',
            '听起来很准。可一千万次比对，每次都有千分之一的机会误报：期望会有约 **1 万个**"匹配"。就算要找的人确实在库里、也确实被匹配了出来，他也只是一万多个匹配里的一个。',
            '这是基础比率换了一副面孔：库里每个人"就是他"的先验只有一千万分之一，似然比 1 000 的证据，只能把它提高到大约万分之一。',
            '所以，比对出来的"匹配"只能当线索：要靠别的、相互独立的证据，把候选从一万人缩到一个人。库越大，同样的误报率带来的"冒名者"就越多。拖动两个滑块看一看。',
          ]);
        },
      },

      /* ================= 15 应用：贝叶斯、普莱斯与日出 ================= */
      {
        id: 'laplace', kind: 'world', tag: '历史', title: '贝叶斯、普莱斯与日出',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          let n = 5, sim = null, seed = 1814;
          const F = W.figure(fig, { title: '未知的成功概率：后验', legend: [['blue', '后验（按最高点缩放）'], ['accent', '下一次成功的概率'], ['gold', '模拟']] });
          const p = new Plot(F.body, { xmin: -0.03, xmax: 1.03, ymin: -0.06, ymax: 1.12, height: 270, xstep: 0.25, ystep: 0.5, xlabel: '成功概率', ylabel: '', yfmt: () => '',
            draw(p) {
              const c = C(), f = x => Math.pow(x, n);
              p.shade(f, 0, 1, { fill: Theme.a('blue', 0.18) });
              p.fn(f, { color: c.blue, from: 0, to: 1 });
              const m = (n + 1) / (n + 2);
              p.seg(m, 0, m, 1.05, { color: c.accent, width: 2 });
              p.label((n + 1) + '/' + (n + 2), m, 1.08, { align: 'center', size: 12, mono: true, color: c.accent });
              if (sim && sim.acc) { const fr = sim.hit / sim.acc; p.seg(fr, 0, fr, 0.9, { color: c.gold, width: 2, dash: [5, 4] }); }
            } });
          F.controls.append(
            W.slider({ label: '已经连续成功 $n$ 次', min: 0, max: 30, step: 1, value: n, onInput: v => { n = Math.round(v); sim = null; upd(); } }),
            W.btn('模拟 10 000 次', () => {
              const r = PR.rng(seed); seed = PR.seed();
              let acc = 0, hit = 0;
              for (let t = 0; t < 10000; t++) {
                const q = r(); let ok = true;
                for (let i = 0; i < n && ok; i++) ok = r() < q;
                if (ok) { acc++; if (r() < q) hit++; }
              }
              sim = { acc, hit }; upd();
            }, { small: true, kind: 'primary' }));
          F.setCaption('模拟：每次先在 0 到 1 之间均匀地随机定一个概率，再试 $n$ 次；只留下 $n$ 次全成功的，看第 $n+1$ 次的成功频率。');
          const ro = W.readouts(fig);
          const rM = W.readout('$\\frac{n+1}{n+2}$', { parent: ro, color: 'accent' });
          const rS = W.readout('模拟频率', { parent: ro, color: 'gold' });
          const rA = W.readout('留下的样本', { parent: ro });
          function upd() {
            rM.set(U.fmt((n + 1) / (n + 2), 4, { fixed: true }));
            rS.set(sim && sim.acc ? U.fmt(sim.hit / sim.acc, 4, { fixed: true }) : '—');
            rA.set(sim ? PR.big(sim.acc) : '—');
            p.request();
          }
          upd();

          const days = 1826213;
          U.paras(text, [
            '托马斯·贝叶斯是英国的一位长老会牧师，1761 年去世。他的朋友理查德·普莱斯在遗稿里发现一篇文章，整理后寄给英国皇家学会，1763 年发表，题为《机会学说中一个问题的解法》。',
            '贝叶斯问的正是"倒过来"：一件事成功的概率未知，已知它在若干次试验里成功了几次，这个概率落在某个区间里的可能有多大？',
            '拉普拉斯 1774 年独立想到同样的思路，并把它发展成一整套方法。他 1814 年的《概率的哲学随笔》里有一个著名的例子：设太阳已经连续升起了 5 000 年、共 ' + PR.big(days) + ' 天，那么明天它还会升起的赔率是 ' + PR.big(days + 1) + ' 比 1。',
            '这来自他的**接续法则**：事先对未知概率一无所知（在 0 到 1 上均匀），连续 $n$ 次成功之后，下一次成功的概率是 $\\dfrac{n+1}{n+2}$。右图拖动 $n$，再模拟验证。',
          ]);
          W.callout(text, { kind: 'think', title: '先验，就是你带进来的知识', text: '拉普拉斯紧接着就说：懂得天体运行规律的人，会给出大得多的赔率。这个数只属于"除了这些天数之外一无所知"的人。' });
        },
      },

      /* ================= 16 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '倒过来练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：贝叶斯公式、赔率、基础比率、条件概率的方向、独立证据，以及分班。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', sq: [0.02, 0.9, 0.05], ans: PR.bayes(0.02, 0.9, 0.05), tol: 0.01,
              q: '一种病的患病率 2%，检测的灵敏度 90%、误报率 5%。一个人检测阳性，他患病的概率是多少？（写成小数，如 0.25）',
              hint: '想象 1 000 人：20 人患病、18 人阳性；980 人健康、49 人阳性。', ansTex: '\\frac{18}{67}\\approx0.27',
              sol: '1 000 人里阳性 $18+49=67$ 人，患病的 18 人：$\\frac{18}{67}\\approx0.27$。' },
            { kind: 'mc', sq: [0.1, 0.9, 0.05], q: '先验赔率 1:9，证据的似然比是 18。后验概率是多少？',
              opts: ['$\\frac23$', '$\\frac{18}{100}$', '$0.9$', '$\\frac12$'], answer: 0,
              explain: '后验赔率 $\\frac19\\times18=2$，即 2:1，概率 $\\frac23$。右图正是一例：先验 10%，$\\Lambda=0.9/0.05=18$。' },
            { kind: 'mc', sq: [0.2, TPR, FPR], q: 'OpenAI 公布："人写的文本有 9% 被误判为 AI 写的。"这个 9% 是哪一个概率？',
              opts: ['$P(\\text{报警}\\mid\\text{人写})$', '$P(\\text{人写}\\mid\\text{报警})$', '$P(\\text{人写且报警})$', '$P(\\text{报警})$'], answer: 0,
              explain: '它是在**已知是人写的**文本上测出来的：条件是"人写"。$P(\\text{人写}\\mid\\text{报警})$ 还要看先验，得用贝叶斯公式。' },
            { kind: 'mc', sq: [0.2, 0.95, 0.05], q: '同一种检测（灵敏度 95%、误报率 5%），分别用在患病率 0.1% 和 20% 的两个人群里。阳性预测值……',
              opts: ['两个人群一样，都是 95%', '患病率 20% 的人群高得多', '患病率 0.1% 的人群更高', '只取决于灵敏度，与患病率无关'], answer: 1,
              explain: '患病率 0.1% 时约 ' + pc(PR.bayes(0.001, 0.95, 0.05), 1) + '，20% 时约 ' + pc(PR.bayes(0.2, 0.95, 0.05), 1) + '。基础比率决定了阳性里误报占多少。' },
            { kind: 'num', sq: [1 / 41, 0.8, 0.04], ans: 1 / 3, tol: 0.005,
              q: '先验赔率 1:40。两条条件独立的证据，似然比分别是 4 和 5。后验概率是多少？',
              hint: '后验赔率 = 先验赔率 × 4 × 5；再把赔率换回概率 $O/(1+O)$。', ansTex: '\\frac13',
              sol: '$\\frac1{40}\\times4\\times5=\\frac12$，赔率 1:2，概率 $\\frac13$。' },
            { kind: 'num', sq: [0.5, 0.5, 0.005], ans: 20, tol: 0.05,
              q: '一条证据的似然比是 100。用图灵的单位，它值多少分班？',
              hint: '分班 $=10\\lg\\Lambda$。', ansTex: '20',
              sol: '$10\\lg100=20$ 分班，也就是 2 班。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '', legend: [['accent', 'A 且 B'], ['blue', '非A 且 B']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, { xmin: -0.05, xmax: 1.05, ymin: -0.15, ymax: 1.04, height: 320, axes: false, grid: false,
            draw(p) {
              const [pA, bA, bN] = QS[qi].sq, c = C();
              const R = PR.square(p, { pA, bA, bN, cond: shown ? 'B' : null, hl: shown ? ['AB'] : null });
              squareLabels(p, R);
              if (pA > 0.1) p.label('A', pA / 2, -0.075, { align: 'center', size: 13, color: c.accent });
              p.label('非 A', pA + (1 - pA) / 2, -0.075, { align: 'center', size: 13, color: c.blue });
            } });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          const ro = W.readouts(fig);
          const rP = W.readout('图中的 $P(A\\mid B)$', { parent: ro, color: 'accent' });
          const rL = W.readout('图中的似然比', { parent: ro, color: 'violet' });
          function sync() {
            const [pA, bA, bN] = QS[qi].sq;
            rP.set(shown ? pc(PR.bayes(pA, bA, bN), 1) : '?'); rL.set(shown ? U.sig(bA / bN, 3) : '?');
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; sync(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'o7-q' });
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
            shown = true; sync();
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '倒过来，已经不会再弄反了。' : '记住一句话：后验赔率 = 先验赔率 × 似然比；先验（基础比率）一个也不能少。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：倒过来',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '手表的提醒、检测器的红灯、筛查的阳性，说明书上给的都是"已知答案时出现证据的概率"。要倒过来，必须带上基础比率：$P(\\cA{A}\\mid\\cB{B})=\\dfrac{P(\\cB{B}\\mid\\cA{A})P(\\cA{A})}{P(\\cB{B})}$。',
              '回到扉页：手表说你可能有房颤。在苹果心脏研究的参与者里，这样的提醒约有 84% 是对的；可对一个 25 岁的人，同一条提醒的分量要轻得多——乘的是同一个似然比，起点却低得多。',
              '回到终极问题：OpenAI 检测器的似然比只有 $0.26/0.09\\approx' + U.fmt(LR1, 2) + '$。一个红灯，只是把赔率乘上不到 3 倍。先验取多少、三个红灯的似然比能不能相乘——终章一起回答。',
            ],
            notes: [
              '**贝叶斯公式**：$P(A\\mid B)=\\dfrac{P(B\\mid A)P(A)}{P(B\\mid A)P(A)+P(B\\mid\\bar A)P(\\bar A)}$。由条件概率的定义与全概率公式推出。',
              '**自然频率**：一万人里有多少人——乳腺筛查 1%、80%、9.6%，阳性者只有约 7.8% 患病（埃迪 1982；吉仁泽与霍夫拉格 1995）。',
              '**赔率形式**：后验赔率 = 先验赔率 × 似然比 $\\Lambda=P(B\\mid A)/P(B\\mid\\bar A)$；分母约掉了。',
              '**基础比率谬误**："99% 准确"的检测，患病率 1/1000 时阳性预测值只有约 9%；出租车题的 41%。',
              '**独立证据**：条件独立时似然比相乘、分班相加（垃圾邮件过滤、图灵的 Banburismus）；不独立时相乘会夸大证据。',
              '**先验与证据**：先验来自基础比率，也可能因人而异；似然比一致、证据足够多时，不同的先验会走到一起（拉普拉斯的日出，接续法则 $\\frac{n+1}{n+2}$）。',
              '**用"没找到"更新**：法航 447 的搜索；**用虚词判作者**：莫斯特勒与华莱士；**大库检索**：误报率乘上库的大小。',
            ],
            next: '终章：存疑。一个红灯、三个红灯、换一个写作者——用这一章的钥匙，回答被标记的作文。',
            extra(text, fig) { PR.guessPanel(fig, 'v1'); },
          });
        },
      },
    ],
  });
})();
