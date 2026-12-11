/* =========================================================
   《偶然》卷一 · 第六章 互不影响（独立）
   ---------------------------------------------------------
   幕表：
    1 threeflags  叙事              能不能相乘                     （先猜 v1.indep.three）
    2 indep       讲解              独立的定义（两节：面积图里的长方形 · 两颗骰子）→ 卡 o6-indep
      ＋ 长镜头「长方形与平行四边形」插在 indep 之后（js/v1/films/f6-indep.js）
    4 notdisj     讲解              互斥不是独立                   → 卡 o6-notdisj
    5 bernoulli   讲解              独立重复                       → 卡 o6-bern
    6 liang       案例 · 人工智能    7 个检测器的误报扎堆（两节：91 篇 × 7 个 · 为什么扎堆）（先猜 v1.indep.allseven）
    7 clark       案例 · 法律        萨莉·克拉克案
    8 montecarlo  应用 · 博彩        连续 26 次黑
    9 hothand     悖论              热手的反转（两节：16 种序列 · 回到篮球场）（先猜 v1.indep.hothand）
   10 otp         应用 · 密码学      一次一密
   11 dna         应用 · 法医学      DNA 随机匹配概率
   12 cloud       应用 · 计算机      多个备份为什么一起失效
   13 copula      应用 · 金融        2008 年的违约
   14 bernstein   证明              两两独立却不相互独立           → 卡 o6-mutual
   15 cond-indep  高观点            条件独立
   16 quiz        挑战（3 星）       独立练习（六题）
   17 milestone   收获              里程碑：误报不能相乘
   色彩：事件 A / 第一个检测器 朱，事件 B / 第二个检测器 / 已知 绿，理论与人写的作文 蓝，
         模拟的频率与读者的猜测 金，乘积 / 交 紫。
   规格见 ouran/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const pct = (v, d) => PR.pct(v, d);
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（存档恢复时直接接在后面） */
  function guessThen(parent, ctx, o, reveal) {
    let restored = false;
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, r) => { if (r) restored = true; else more(ctx, parent, reveal(v)); },
    }));
    if (restored) reveal(g.value).forEach(e => parent.appendChild(e));
    return g;
  }
  const P = md => el('p', { html: U.md(md) });
  const SUP = s => String(s).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  /** 科学计数法的纯文本写法：1.5×10⁻⁸ */
  const sciTxt = (x, d = 1) => { const e = Math.floor(Math.log10(x)); return U.fmt(x / Math.pow(10, e), d, { fixed: true }) + '×10' + SUP(e); };
  /** "1/N" 的纯文本写法：N 很大时用万、亿 */
  function oneIn(p) {
    if (!(p > 0)) return '—';
    const n = 1 / p;
    if (n < 1e4) return '1/' + U.fmt(n, n < 10 ? 1 : 0);
    if (n < 1e8) return '1/' + U.fmt(n / 1e4, n < 1e5 ? 1 : 0) + ' 万';
    if (n < 1e12) return '1/' + U.fmt(n / 1e8, n < 1e9 ? 1 : 0) + ' 亿';
    return '1/(' + sciTxt(n) + ')';
  }
  /** 读数、滑块输出用 innerHTML：公式要先排版 */
  const tx = s => U.tex(s);

  /* 示意相依模型（PR.LATENT）：先验 20% 时，三个检测器都报警的后验 */
  const post3 = () => PR.bayes(0.2, PR.allFlag(PR.LATENT.ai, 3), PR.allFlag(PR.LATENT.human, 3));
  /** 两个检测器都报警（同一模型） */
  const pair = M => PR.allFlag(M, 2);
  const avg = M => M.w * M.a + (1 - M.w) * M.b;

  Book.card({ id: 'o6-indep', chapter: 'indep', name: '独立', formula: 'P(A\\cap B)=P(A)\\,P(B)', desc: '等价于 $P(B\\mid A)=P(B)$（$P(A)>0$ 时）：知道 $A$ 发生了，$B$ 的概率不变。面积图里，$B$ 是一条笔直的横带，交是长方形。' });
  Book.card({ id: 'o6-notdisj', chapter: 'indep', name: '互斥不是独立', formula: 'A\\cap B=\\varnothing\\ \\Rightarrow\\ P(A\\cap B)=0\\ne P(A)P(B)', desc: '两个概率都大于 0 的互斥事件一定**不**独立：一个发生了，另一个就一定没发生。互斥看集合，独立看概率。' });
  Book.card({ id: 'o6-bern', chapter: 'indep', name: '伯努利试验', formula: 'P(\\text{恰好 }k\\text{ 次})=\\binom nk p^k(1-p)^{n-k}', desc: '$n$ 次独立重复、每次成功的概率都是 $p$。组合数数排法，独立让每种排法的概率可以相乘；连续 $n$ 次都成功是 $p^n$。' });
  Book.card({ id: 'o6-mutual', chapter: 'indep', name: '相互独立', formula: 'P(A\\cap B\\cap C)=P(A)P(B)P(C)', desc: '三个事件相互独立：每两个独立，**并且**三个同时发生的概率也等于乘积。两两独立还不够（两枚硬币与"两枚相同"）。' });

  if (!document.getElementById('css-o6-indep')) {
    document.head.appendChild(el('style', { id: 'css-o6-indep', text: [
      '.o6-q .num-input { margin: .2em 0 .4em; }',
      '.o6-toggles .btn.on { background: color-mix(in srgb, var(--gold) 26%, transparent); }',
    ].join('\n') }));
  }

  Book.chapter({
    id: "indep",
    title: "互不影响",
    subtitle: "独立",
    blurb: "什么时候概率可以相乘，什么时候不可以。",
    question: "三个 AI 检测器都报警了。**能把三个误报率乘起来，说\"被冤枉的可能只有万分之七\"吗？**",
    outro: "只有独立的事件，概率才能相乘；检测器的误报偏偏扎堆。下一章，我们把条件概率倒过来。",
    scenes: [
      /* ================= 1 叙事：能不能相乘 ================= */
      {
        id: 'threeflags', kind: 'story', title: '能不能相乘',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const f = PR.DET.fpr;
          U.paras(text, [
            '老师把你的作文放进一个 AI 检测器，红灯亮了。你不服，换一个检测器，又亮了；再换一个，还是亮。',
            '有人替你算了一笔账：一个检测器把人写的作文误报成 AI 写的，概率是 ' + pct(f) + '（OpenAI 2023 年公布的成绩，序章见过）。三个都误报，就是',
            '$$' + f + '\\times' + f + '\\times' + f + '=' + U.fmt(f * f * f, 6) + '\\approx\\text{万分之七}.$$',
            '"所以你被冤枉的可能只有万分之七。"这句话里有两个错误。第五章已经见过一个：$P(\\text{三个都报警}\\mid\\text{人写})$ 不是 $P(\\text{人写}\\mid\\text{三个都报警})$。',
            '这一章查另一个：**三个概率，凭什么能相乘？**右图先照这个说法演一遍：一万篇人写的作文，每个检测器各自随机误报 ' + pct(f) + '，互不商量。',
          ]);
          guessThen(text, ctx, {
            id: 'v1.indep.three',
            label: '设全班两成作文用了 AI。三个检测器**都**报警时，这篇作文真是 AI 写的概率有多大？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => pct(v), truth: post3, defer: true,
          }, () => [
            P('记下了。答案要用到第七章的贝叶斯公式，终章揭晓。'),
            P('不过可以先透露一点：如果三个检测器的误报真像右图那样互不影响，答案会很接近 1；可它们并不是。这一章要弄清楚，乘法什么时候能用。'),
          ]);

          const N = 10000, COLS = 125, ROWS = 80;
          let seed = 6, k = 3, U3 = null;
          const draw3 = () => { const r = PR.rng(seed); U3 = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) U3[i] = r(); };
          draw3();
          const nAll = () => { let s = 0; for (let i = 0; i < N; i++) { let ok = true; for (let j = 0; j < k; j++) if (U3[i * 3 + j] >= f) { ok = false; break; } if (ok) s++; } return s; };
          const F = W.figure(fig, { title: '一万篇人写的作文', legend: [['blue', '人写的作文'], ['green', '被选中的检测器全部误报']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C();
              const cell = Math.min(p.W / COLS, (p.H - 8) / ROWS), ox = (p.W - cell * COLS) / 2, oy = (p.H - cell * ROWS) / 2;
              const hits = [];
              p.px(g => {
                for (let i = 0; i < N; i++) {
                  let m = 0;
                  for (let j = 0; j < k; j++) if (U3[i * 3 + j] < f) m++;
                  const x = ox + (i % COLS) * cell, y = oy + Math.floor(i / COLS) * cell;
                  if (k > 0 && m === k) { hits.push([x + cell / 2, y + cell / 2]); continue; }
                  g.fillStyle = m > 0 ? Theme.a('green', 0.18 + 0.16 * m) : Theme.a('blue', 0.32);
                  g.fillRect(x + 0.6, y + 0.6, cell - 1.2, cell - 1.2);
                }
              });
              if (hits.length <= 1200) hits.forEach(([x, y]) => p.dot(p.ix(x), p.iy(y), { r: hits.length < 40 ? 4 : 2.2, color: c.green, ring: 0 }));
              else p.px(g => { g.fillStyle = c.green; hits.forEach(([x, y]) => g.fillRect(x - cell / 2 + 0.4, y - cell / 2 + 0.4, cell - 0.8, cell - 0.8)); });
            },
          });
          const seg = W.seg([0, 1, 2, 3].map(v => ({ label: v === 0 ? '不检测' : v + ' 个检测器', value: v })), { value: k, onChange: v => { k = v; upd(); } });
          const again = W.btn('再抽一次', () => { seed = PR.seed(); draw3(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, again);
          F.setCaption('这是"误报互不影响"时的样子：每过一个检测器，剩下的只留 ' + pct(f) + '。真实的检测器是不是这样？第五幕揭晓。');
          const ro = W.readouts(fig);
          const rS = W.readout('全部误报（这一次模拟）', { parent: ro, color: 'green' });
          const rT = W.readout('按乘法：$10000\\times0.09^k$', { parent: ro, color: 'blue' });
          function upd() {
            rS.set(k ? nAll() + ' 篇' : '—');
            rT.set(k ? U.fmt(N * Math.pow(f, k), 2) + ' 篇' : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：独立的定义 ================= */
      {
        id: 'indep', kind: 'lesson', title: '独立的定义',
        render(body, ctx) {
          /* ---- 第一节：面积图里的长方形 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '第五章说：知道了 $B$，$A$ 的概率可能会变。可有时它不变——知道第一枚硬币是正面，第二枚是正面的概率还是 $\\tfrac12$。"知道一个，不改变另一个"，叫作**独立**。它恰好就是"概率可以相乘"的条件。' });
          U.paras(s1.text, [
            '用面积图看（第五章的单位正方形）：竖着切出 $\\cA{A}$，宽 $P(A)$；再在 $A$ 里、$A$ 外各切出 $\\cB{B}$ 的部分，高分别是 $P(B\\mid A)$ 和 $P(B\\mid\\bar A)$。',
            '两段一样高时，$B$ 是一条笔直的横带：落在 $A$ 里，并不改变落在 $B$ 里的机会。这时 $A\\cap B$ 是个长方形，面积 = 宽 × 高 = $P(A)\\,P(B)$。',
          ]);
          W.keybox(s1.text, {
            title: '独立',
            tex: 'P(\\cA{A}\\cap\\cB{B})=P(\\cA{A})\\,P(\\cB{B})\\iff P(\\cB{B}\\mid\\cA{A})=P(\\cB{B})',
            note: '右边的写法要求 $P(A)>0$；左边的对任何事件都能用，所以拿它作定义。它对 $A$、$B$ 是对称的：$A$ 不影响 $B$，$B$ 也就不影响 $A$。',
          });
          U.paras(s1.text, [
            '拖动右图两段{b|绿色}的顶边，让它们对齐：读数里的乘积与交就相等了。再把它们拉开——交比乘积大，叫**正相关**；比乘积小，叫**负相关**。',
          ]);

          let pA = 0.4, bA = 0.7, bN = 0.25;
          const F = W.figure(s1.fig, { title: '面积 = 概率', legend: [['accent', '$A$'], ['green', '$B$'], ['blue', '$\\bar A$']] });
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 1.1, ymin: -0.14, ymax: 1.1, equal: true, height: 340, axes: false, grid: false,
            draw(p) {
              const c = C();
              PR.square(p, { pA, bA, bN, hl: ['AB'] });
              const pB = pA * bA + (1 - pA) * bN;
              if (Math.abs(bA - bN) < 1e-9) p.seg(0, pB, 1, pB, { color: c.green, width: 1.4, dash: [5, 4], glow: false });
              else p.seg(0, pB, 1, pB, { color: Theme.a('green', 0.6), width: 1, dash: [3, 5], glow: false });
              p.tex('la', '\\cA{A}', pA / 2, 1, { dy: -14, size: 16 });
              p.tex('ln', '\\bar A', pA + (1 - pA) / 2, 1, { dy: -14, size: 16, color: 'blue' });
              p.tex('lb', '\\cB{B}', -0.05, Math.min(bA, bN) / 2, { size: 15 });
              if (pA * bA > 0.02) p.tex('lab', 'A\\cap B', pA / 2, bA / 2, { size: 13, bg: true });
            },
          });
          const sn = v => Math.round(v * 100) / 100;
          p.handle({ get: () => [pA, -0.07], color: 'accent', set: x => { pA = sn(U.clamp(x, 0.1, 0.9)); upd(); } });
          p.handle({ get: () => [pA / 2, bA], color: 'green', set: (x, y) => { bA = sn(U.clamp(y, 0, 1)); upd(); }, onEnd: check });
          p.handle({ get: () => [pA + (1 - pA) / 2, bN], color: 'green', set: (x, y) => { bN = sn(U.clamp(y, 0, 1)); upd(); }, onEnd: check });
          function check() { if (Math.abs(bA - bN) < 1e-9) ctx.award('o6-indep'); }
          F.setCaption('底下的{a|朱点}改 $P(A)$；两个{b|绿点}改 $B$ 在 $A$ 里、$A$ 外的高度。虚线是 $B$ 的平均高度 $P(B)$。');
          const ro = W.readouts(s1.fig);
          const rP = W.readout('$P(A)\\,P(B)$', { parent: ro, color: 'violet' });
          const rI = W.readout('$P(A\\cap B)$', { parent: ro, color: 'accent' });
          const rBA = W.readout('$P(B\\mid A)$', { parent: ro, color: 'green' });
          const rBN = W.readout('$P(B\\mid\\bar A)$', { parent: ro });
          function upd() {
            const pB = pA * bA + (1 - pA) * bN;
            rP.set(f3(pA * pB)); rI.set(f3(pA * bA)); rBA.set(f2(bA)); rBN.set(f2(bN));
            p.request();
          }
          upd();

          /* ---- 第二节：两颗骰子 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '独立并不总是一眼看得出。掷两颗骰子，$A$ = "第一颗是偶数"，$B$ = "点数和为 7"。和当然跟第一颗有关——它们独立吗？',
            '数一数：$A$ 有 18 格，$B$ 有 6 格，交有 3 格。$\\tfrac{3}{36}=\\tfrac{18}{36}\\times\\tfrac{6}{36}$：**独立**。不管第一颗是几，总有恰好一个第二颗的点数能凑成 7。',
            '把 $B$ 换成"和为 8"：交还是 3 格，乘积却是 $\\tfrac{18}{36}\\times\\tfrac{5}{36}=\\tfrac{2.5}{36}$，不独立——第一颗是 1 时，怎么也凑不出 8。右图换几组试试。',
          ]);
          W.quiz(s2.text, {
            q: '$A$ = "第一颗是 6"，$B$ = "和为 7"。$A$ 与 $B$ 独立吗？',
            options: ['独立', '不独立'], answer: 0, cols: 2,
            explain: '$P(A\\cap B)=P(\\{(6,1)\\})=\\tfrac1{36}=\\tfrac16\\times\\tfrac16=P(A)P(B)$。',
            onResult: ok => { if (ok) ctx.award('o6-indep'); },
          });
          const AE = {
            even: { label: '第一颗是偶数', f: (i, j) => i % 2 === 0 },
            six: { label: '第一颗是 6', f: (i, j) => i === 6 },
            big: { label: '两颗都 ≥ 4', f: (i, j) => i >= 4 && j >= 4 },
          };
          const BE = {
            s7: { label: '和为 7', f: (i, j) => i + j === 7 },
            s8: { label: '和为 8', f: (i, j) => i + j === 8 },
            six2: { label: '第二颗是 6', f: (i, j) => j === 6 },
            same: { label: '两颗相同', f: (i, j) => i === j },
          };
          let ka = 'even', kb = 's7';
          const F2 = W.figure(s2.fig, { title: '36 种等可能的结果', legend: [['accent', '$A$'], ['green', '$B$'], ['violet', '$A\\cap B$']] });
          const q = new Plot(F2.body, {
            xmin: -0.1, xmax: 6.7, ymin: -0.1, ymax: 6.6, equal: true, height: 320, axes: false, grid: false,
            draw(q) {
              const c = C(), fa = AE[ka].f, fb = BE[kb].f;
              PR.grid36(q, { mark: (i, j) => (fa(i, j) && fb(i, j) ? c.violet : fa(i, j) ? c.accent : fb(i, j) ? c.green : null) });
              q.label('第一颗 →', 6.45, 0.25, { size: 11, color: c.muted, align: 'right' });
            },
          });
          const segA = W.seg(Object.keys(AE).map(k => ({ label: AE[k].label, value: k })), { value: ka, onChange: v => { ka = v; upd2(); } });
          const segB = W.seg(Object.keys(BE).map(k => ({ label: BE[k].label, value: k })), { value: kb, onChange: v => { kb = v; upd2(); } });
          F2.controls.append(segA, segB);
          const ro2 = W.readouts(s2.fig);
          const r1 = W.readout('$P(A\\cap B)$', { parent: ro2, color: 'violet' });
          const r2 = W.readout('$P(A)\\,P(B)$', { parent: ro2 });
          const r3 = W.readout('结论', { parent: ro2 });
          function upd2() {
            let na = 0, nb = 0, nab = 0;
            for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) { const a = AE[ka].f(i, j), b = BE[kb].f(i, j); na += a; nb += b; nab += a && b; }
            r1.set(tx(nab + '/36'));
            r2.set(tx(U.fmt(na * nb / 36, 2) + '/36'));
            const d = nab * 36 - na * nb;
            r3.set(d === 0 ? '独立' : d > 0 ? '正相关' : (nab === 0 ? '互斥（负相关）' : '负相关'));
            q.request();
          }
          upd2();
        },
      },

      /* ================= 4 讲解：互斥不是独立 ================= */
      {
        id: 'notdisj', kind: 'lesson', title: '互斥不是独立',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么要单独说一句', text: '"互不影响"听起来很像"互不相干、碰不到一起"。于是常有人把**互斥**（不能同时发生）当成独立。恰恰相反：互斥的两件事影响大得很——知道一个发生了，就知道另一个**一定没发生**。' });
          U.paras(text, [
            '一篇作文要么是 AI 写的，要么是人写的：两件事互斥。全班两成用了 AI 时，知道"这篇是 AI 写的"，"这篇是人写的"的概率就从 80% 一下变成 0。',
          ]);
          W.keybox(text, {
            title: '互斥 ≠ 独立',
            tex: 'A\\cap B=\\varnothing,\\ P(A),P(B)>0\\ \\Longrightarrow\\ P(A\\cap B)=0\\ne P(A)\\,P(B)',
            note: '互斥是集合的关系，画在维恩图里看得见；独立是概率的关系，要算面积才知道。',
          });
          U.paras(text, [
            '右图里两个圆的面积就是概率，长方形 Ω 的面积是 1。拖动{b|绿色}的圆：两圆分开时互斥，交是 0、比乘积小；越拉越近，交越来越大，会经过一个"恰好等于乘积"的位置——找到它。',
          ]);
          W.quiz(text, {
            q: '掷一颗骰子。下面哪一对事件是独立的？',
            options: ['"偶数"与"奇数"', '"偶数"与"点数 ≤ 4"', '"偶数"与"点数 ≤ 3"', '"是 6"与"是 5"'], answer: 1,
            explain: '$P(\\text{偶}\\cap\\le4)=P(\\{2,4\\})=\\tfrac13=\\tfrac12\\times\\tfrac23$。"偶数"与"≤ 3"：$\\tfrac16\\ne\\tfrac14$；另外两对互斥，一定不独立。',
            onResult: ok => { if (ok) ctx.award('o6-notdisj'); },
          });

          const BW = 1.6, BH = 0.625, pa = 0.2, pb = 0.3;
          const rA = Math.sqrt(pa / Math.PI), rB = Math.sqrt(pb / Math.PI);
          const A0 = [0.45, 0.3125];
          let Bc = [1.2, 0.3125], found = false;
          /** 两圆相交部分的面积 */
          function lens(d, r1, r2) {
            if (d >= r1 + r2) return 0;
            if (d <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) ** 2;
            const a1 = Math.acos(U.clamp((d * d + r1 * r1 - r2 * r2) / (2 * d * r1), -1, 1));
            const a2 = Math.acos(U.clamp((d * d + r2 * r2 - r1 * r1) / (2 * d * r2), -1, 1));
            return r1 * r1 * a1 + r2 * r2 * a2 - 0.5 * Math.sqrt(Math.max(0, (-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2)));
          }
          const inter = () => lens(Math.hypot(Bc[0] - A0[0], Bc[1] - A0[1]), rA, rB);
          const F = W.figure(fig, { title: '圆的面积 = 概率', legend: [['accent', '$A$'], ['green', '$B$'], ['violet', '$A\\cap B$']] });
          const p = new Plot(F.body, {
            xmin: -0.08, xmax: BW + 0.08, ymin: -0.08, ymax: BH + 0.1, equal: true, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              PR.venn(p, {
                box: [0, 0, BW, BH], cell: 3,
                sets: [{ cx: A0[0], cy: A0[1], r: rA, color: c.accent, label: 'A' }, { cx: Bc[0], cy: Bc[1], r: rB, color: c.green, label: 'B' }],
                shade: (a, b) => (a && b ? Theme.a('violet', 0.62) : a ? Theme.a('accent', 0.22) : b ? Theme.a('green', 0.2) : null),
              });
            },
          });
          p.handle({
            get: () => Bc, color: 'green',
            set: (x, y) => { Bc = [U.clamp(x, rB, BW - rB), U.clamp(y, rB, BH - rB)]; upd(); },
            onEnd: () => { if (found) ctx.award('o6-notdisj'); },
          });
          F.setCaption('$P(A)=' + pa + '$，$P(B)=' + pb + '$，乘积 $' + U.fmt(pa * pb, 2) + '$。交的面积等于 0.06 时（误差 0.002 以内），两个事件独立。');
          const ro = W.readouts(fig);
          const rI = W.readout('$P(A\\cap B)$', { parent: ro, color: 'violet' });
          const rP = W.readout('$P(A)\\,P(B)$', { parent: ro });
          const rC = W.readout('$P(B\\mid A)$（原来 0.3）', { parent: ro, color: 'green' });
          const rR = W.readout('关系', { parent: ro });
          function upd() {
            const i = inter(), d = i - pa * pb;
            rI.set(f3(i)); rP.set(f3(pa * pb)); rC.set(f2(i / pa));
            rR.set(i < 1e-9 ? '互斥 · 负相关' : Math.abs(d) <= 0.002 ? '独立' : d > 0 ? '正相关' : '负相关');
            found = Math.abs(d) <= 0.002;
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：独立重复 ================= */
      {
        id: 'bernoulli', kind: 'lesson', title: '独立重复',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '独立最常见的用法，是把同一件事**重复**很多次：抛硬币、罚点球、七个检测器各看一遍。每次结果互不影响、成功的概率都是 $p$——"$n$ 次里恰好 $k$ 次"的概率是多少？' });
          U.paras(text, [
            '先看 $n=3$。三次里恰好两次成功，有 $\\binom32=3$ 种排法：成成败、成败成、败成成。每一种的概率都是 $p\\cdot p\\cdot(1-p)$——**独立，所以能相乘**。三种互斥，加起来是 $3p^2(1-p)$。',
          ]);
          W.keybox(text, {
            title: '伯努利试验',
            tex: 'P(\\text{恰好 }k\\text{ 次})=\\binom nk\\,\\cP{p}^k(1-\\cP{p})^{n-k}',
            note: '第二章的组合数数"排法"，独立给出每种排法的概率。特别地：$n$ 次全成功是 $p^n$，一次也没有是 $(1-p)^n$。名字来自雅各布·伯努利的《猜度术》（1713 年出版）。',
          });
          const PL = PR.LIANG.avgFpr;
          U.paras(text, [
            '一个真实的用处：下一幕的研究里，7 个检测器在 91 篇托福作文上的平均误报率是 ' + pct(PL, 2) + '。**假如**它们的误报互不影响，一篇作文会被几个误判？右图已经设成 $n=7$、$p=' + PL + '$，按"测"看看。',
          ]);
          W.numInput(text, {
            label: '抛 5 次公平硬币，恰好 2 次正面的概率：', answer: 10 / 32, tol: 1e-4, placeholder: '如 1/2',
            okText: U.md('✓ $\\binom52/2^5=10/32$'), noText: () => U.md('✗ 有 $\\binom52$ 种排法，每种概率 $(1/2)^5$'),
            onResult: ok => { if (ok) ctx.award('o6-bern'); },
          });

          let n = 7, pp = PL, seed = 21, counts = new Array(13).fill(0), total = 0, r = PR.rng(seed);
          const F = W.figure(fig, { title: '$n$ 次里成功几次', legend: [['blue', '公式'], ['gold', '模拟的频率']] });
          const pl = new Plot(F.body, {
            xmin: -0.8, xmax: 7.8, ymin: -0.06, ymax: 0.5, height: 300, axes: true, grid: true, xlabel: 'k', ylabel: '', xstep: 1,
            draw(q) {
              const xs = U.range(n + 1);
              PR.bars(q, { xs, theory: xs.map(k => PR.binom(n, pp, k)), sample: total ? xs.map(k => counts[k] / total) : null });
            },
          });
          function view() {
            const mx = Math.max(...U.range(n + 1).map(k => PR.binom(n, pp, k)));
            pl.setView(-0.8, n + 0.8, -0.06 * mx * 1.3, Math.max(0.12, mx * 1.3));
          }
          function reset() { counts = new Array(13).fill(0); total = 0; seed = PR.seed(); r = PR.rng(seed); upd(); }
          const sN = W.slider({ label: '$n$', min: 1, max: 12, step: 1, value: n, onInput: v => { n = v; reset(); view(); } });
          const sP = W.slider({ label: '$p$', min: 0.01, max: 0.99, step: 0.01, value: pp, fmt: v => U.fmt(v, 2, { fixed: true }), onInput: v => { pp = v; reset(); view(); } });
          F.controls.append(sN, sP);
          PR.simPanel(F.controls, {
            verb: '测', steps: [1, 10, 100, 10000],
            onStep: m => { for (let t = 0; t < m; t++) counts[r.binom(n, pp)]++; total += m; if (total >= 100) ctx.award('o6-bern'); upd(); },
            onReset: reset,
          });
          F.setCaption('每"测"一次：$n$ 个检测器各自以概率 $p$ 误报，记下误报的个数。');
          const ro = W.readouts(fig);
          const rAll = W.readout('全部 $n$ 个：$p^n$', { parent: ro, color: 'blue' });
          const rAny = W.readout('至少一个：$1-(1-p)^n$', { parent: ro, color: 'blue' });
          const rT = W.readout('已测', { parent: ro, color: 'gold' });
          function upd() {
            rAll.set(pct(Math.pow(pp, n), 1)); rAny.set(pct(1 - Math.pow(1 - pp, n), 1)); rT.set(PR.big(total) + ' 篇');
            pl.request();
          }
          view(); upd();
        },
      },

      /* ================= 6 案例：7 个检测器的误报扎堆 ================= */
      {
        id: 'liang', kind: 'case', tag: '人工智能', title: '7 个检测器的误报扎堆',
        render(body, ctx) {
          const LI = PR.LIANG, NN = PR.LATENT.nonnative;
          const indAll = Math.pow(LI.avgFpr, LI.k), indAny = 1 - Math.pow(1 - LI.avgFpr, LI.k);
          /* ---- 第一节：91 篇 × 7 个 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '2023 年，斯坦福大学的梁伟欣（Weixin Liang）、邹佳（James Zou）等人做了一个实验：把 ' + LI.n + ' 篇托福考试的作文——作者的母语都不是英语——交给 ' + LI.k + ' 个常用的 AI 检测器。结果发表在 *Patterns* 上。',
            '这些作文**全是人写的**，所以每一个"AI 写的"判定都是误报。' + LI.k + ' 个检测器的平均误报率是 ' + pct(LI.avgFpr, 2) + '。',
            '上一幕算过：如果误报互不影响，被 ' + LI.k + ' 个**全部**误判的作文应该只占 $' + LI.avgFpr + '^7\\approx' + PR.pctTex(indAll, 1) + '$，即 ' + U.fmt(LI.n * indAll, 1) + ' 篇左右。',
          ]);
          guessThen(s1.text, ctx, {
            id: 'v1.indep.allseven',
            label: LI.n + ' 篇里，被 **' + LI.k + ' 个检测器全部**误判的，实际有几篇？',
            min: 0, max: LI.n, step: 1, value: 3, fmt: v => Math.round(v) + ' 篇', truth: LI.all,
          }, v => [
            W.callout(null, { kind: 'key', title: '实测', text: '**' + LI.all + ' 篇**（' + pct(LI.all / LI.n, 1) + '），是独立模型预测的 ' + U.fmt(LI.all / (LI.n * indAll), 1) + ' 倍。' + (Math.abs(v - LI.all) <= 4 ? '你猜得很准。' : '') }),
            P('另一头也不对：独立模型说"至少被一个误判"应有 ' + pct(indAny, 1) + '，实际是 ' + LI.any + ' 篇（' + pct(LI.any / LI.n, 1) + '）——有 ' + (LI.n - LI.any) + ' 篇一个检测器也没误判它。全中的太多，全不中的也太多：**误报扎堆**了。右图换成"两类写作者"的示意模型，看看是不是这个样子。'),
          ]);

          let model = 'dep', seed = 2023, M = null;
          const sim = () => {
            const r = PR.rng(seed);
            M = U.range(LI.n).map(() => {
              const q = model === 'ind' ? LI.avgFpr : (r() < NN.w ? NN.a : NN.b);
              return U.range(LI.k).map(() => r() < q);
            }).sort((x, y) => y.filter(Boolean).length - x.filter(Boolean).length);
          };
          sim();
          const F = W.figure(s1.fig, { title: '91 篇 × 7 个检测器（模拟）', legend: [['green', '误报'], ['blue', '判对了'], ['accent', '7 个全中']] });
          const p = new Plot(F.body, {
            xmin: -10.5, xmax: 92, ymin: -4.6, ymax: 7.6, height: 310, axes: false, grid: false,
            draw(p) {
              const c = C();
              M.forEach((col, i) => {
                const m = col.filter(Boolean).length;
                col.forEach((f, j) => p.rect(i + 0.08, 6 - j + 0.1, 0.84, 0.8, { fill: f ? Theme.a('green', 0.85) : Theme.a('blue', 0.16), stroke: false }));
                if (m) p.rect(i + 0.08, -0.3 - 3.8 * m / 7, 0.84, 3.8 * m / 7, { fill: m === 7 ? Theme.a('accent', 0.85) : Theme.a('gold', 0.65), stroke: false });
              });
              for (let j = 0; j < 7; j++) p.label('检测器 ' + (j + 1), -0.8, 6.5 - j, { size: 10, color: c.muted, align: 'right' });
              p.label('误判个数', -0.8, -2.2, { size: 10, color: c.muted, align: 'right' });
              p.label('← 每一列是一篇作文，按被误判的个数排好', 91, 7.35, { size: 10.5, color: c.muted, align: 'right' });
            },
          });
          const segM = W.seg([{ label: '误报独立', value: 'ind' }, { label: '示意：两类写作者', value: 'dep' }], { value: model, onChange: v => { model = v; sim(); upd(); } });
          const again = W.btn('再抽一批', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(segM, again);
          F.setCaption('同一个平均误报率 61%，两种模型。实测：平均 ' + pct(LI.avgFpr, 1) + '，全中 ' + LI.all + ' 篇，至少一个 ' + LI.any + ' 篇。');
          const ro = W.readouts(s1.fig);
          const rAvg = W.readout('平均误报率', { parent: ro, color: 'gold' });
          const rAll = W.readout('7 个全中', { parent: ro, color: 'accent' });
          const rAny = W.readout('至少一个', { parent: ro, color: 'green' });
          const rNone = W.readout('一个都没有', { parent: ro });
          function upd() {
            const cnt = M.map(col => col.filter(Boolean).length);
            rAvg.set(pct(cnt.reduce((s, x) => s + x, 0) / (LI.n * LI.k), 1));
            rAll.set(cnt.filter(x => x === 7).length + ' 篇');
            rAny.set(cnt.filter(x => x > 0).length + ' 篇');
            rNone.set(cnt.filter(x => x === 0).length + ' 篇');
            p.request();
          }
          upd();

          /* ---- 第二节：为什么扎堆 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '7 个检测器出自不同的公司，为什么会一起犯错？论文给出的解释是：许多检测器看文本的"困惑度"（perplexity）——用词越常见、句子越规整，语言模型读起来越"不意外"，就越像 AI 写的。',
            '非母语写作者的词汇和句式往往更常见、更规整。骗过一个检测器的"规整"，也会骗过别的检测器：误报不是均匀撒开的，而是**集中落在某一类写作者身上**。',
            '同一批检测器给美国八年级学生的作文打分，几乎全部判对。研究者还让 ChatGPT 把托福作文的用词改得更丰富，误判就大大减少了。',
            '右图是本书的**示意模型**：设 ' + pct(NN.w) + ' 的托福作文属于"规整型"，每个检测器误报它的概率是 ' + pct(NN.a) + '；其余作文每个检测器误报 ' + pct(NN.b, 1) + '。给定类型，检测器互不影响；不给定类型，它们就扎堆。这三个参数同时拟合了三个实测数。',
          ]);
          W.keybox(s2.text, {
            title: '误报扎堆',
            tex: 'P(\\text{7 个全中})=w\\,a^7+(1-w)\\,b^7\\ \\gg\\ \\bar p^{\\,7}',
            note: '$\\bar p=wa+(1-w)b$ 是平均误报率。拖到"扎堆"一端，平均值一点没变，"全中"和"全不中"都变多了。',
          });
          U.paras(s2.text, [
            '回到终极问题：误报率 9% 的那几个检测器也一样。它们的误报会落在同一批作文上，**不能直接相乘**。',
          ]);
          let t = 1;
          const Mt = () => ({ w: NN.w, a: LI.avgFpr + t * (NN.a - LI.avgFpr), b: LI.avgFpr + t * (NN.b - LI.avgFpr) });
          const F2 = W.figure(s2.fig, { title: '一篇作文被几个检测器误判', legend: [['blue', '误报独立'], ['gold', '示意模型'], ['accent', '实测']] });
          const q = new Plot(F2.body, {
            xmin: -0.8, xmax: 7.8, ymin: -0.025, ymax: 0.42, height: 300, axes: true, grid: true, xlabel: '个数', ylabel: '', xstep: 1, ystep: 0.1,
            draw(q) {
              const c = C(), xs = U.range(8), Md = Mt();
              const mix = xs.map(k => Md.w * PR.binom(7, Md.a, k) + (1 - Md.w) * PR.binom(7, Md.b, k));
              PR.bars(q, { xs, theory: xs.map(k => PR.binom(7, LI.avgFpr, k)), sample: mix });
              [[0, (LI.n - LI.any) / LI.n], [7, LI.all / LI.n]].forEach(([k, v]) => {
                q.dot(k, v, { r: 5.5, color: c.accent });
                q.label((k === 7 ? LI.all : LI.n - LI.any) + '/' + LI.n, k, v, { dy: -14, size: 11, mono: true, color: c.accent, align: 'center', bg: true });
              });
            },
          });
          const sT = W.slider({ label: '扎堆程度', min: 0, max: 1, step: 0.01, value: t, color: 'gold', fmt: v => (v < 0.005 ? '独立' : Math.round(v * 100) + '%'), onInput: v => { t = v; upd2(); } });
          F2.controls.append(sT);
          F2.setCaption('滑块在 0 时两类写作者没有区别（就是独立模型）；在 100% 时是拟合实测的示意参数。朱点是实测：全不中 2 篇、全中 18 篇。');
          const ro2 = W.readouts(s2.fig);
          const r7 = W.readout('7 个全中', { parent: ro2, color: 'gold' });
          const r1 = W.readout('至少一个', { parent: ro2, color: 'gold' });
          const rc = W.readout('$P(B\\mid A)$：②报警 | ①报警', { parent: ro2, color: 'green' });
          function upd2() {
            const Md = Mt();
            r7.set(pct(PR.allFlag(Md, 7), 1)); r1.set(pct(PR.anyFlag(Md, 7), 1));
            rc.set(pct(pair(Md) / avg(Md), 1) + '<small class="muted"> 对 ' + pct(avg(Md), 1) + '</small>');
            q.request();
          }
          upd2();
        },
      },

      /* ================= 7 案例：萨莉·克拉克案 ================= */
      {
        id: 'clark', kind: 'case', tag: '法律', title: '萨莉·克拉克案',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const ONE = 8543;
          U.paras(text, [
            '这是一桩真实的悲剧。这里只看其中的一步推理。',
            '1999 年 11 月，英国律师萨莉·克拉克（Sally Clark）被判谋杀了自己的两个婴儿。两个孩子先后在婴儿期突然死亡。',
            '审判中，一位儿科专家作证：在她这样的家庭（不吸烟、有收入、母亲超过 26 岁），一个婴儿猝死的概率约为 $1/' + ONE + '$；两个都猝死，就把它平方：',
            '$$\\frac1{' + ONE + '}\\times\\frac1{' + ONE + '}=\\frac1{' + PR.big(ONE * ONE).replace(/ /g, '\\,') + '}\\approx\\text{7300 万分之一}.$$',
            '平方，意味着假设第一个孩子的猝死与第二个**独立**。可同一个家庭的两个孩子共享基因、居住环境和照料方式；如果存在尚未查明的共同风险因素，第一个孩子猝死之后，第二个孩子的风险就会比 $1/' + ONE + '$ 高。右图的滑块是这个"高多少倍"（示意）。',
            '2001 年 10 月，英国皇家统计学会发表声明，指出这个数字"没有统计学依据"。',
            '还有第二个错误：即便 7300 万分之一是对的，它也只是 $P(\\text{两次猝死}\\mid\\text{无辜})$，不是"她无辜的概率"。两个婴儿都被谋杀，同样极其罕见；该比较的是两种解释各有多罕见——那是第七章的贝叶斯公式。',
            '2003 年 1 月，第二次上诉撤销了对她的定罪，主要原因是一份当年没有向辩方披露的医学检验结果。',
          ]);
          W.callout(text, { kind: 'think', title: '同一个错误', text: '把相依的事件当成独立，乘出一个小得惊人的数；再把 $P(\\text{证据}\\mid\\text{无辜})$ 读成 $P(\\text{无辜}\\mid\\text{证据})$。"三个检测器都报警，被冤枉只有万分之七"，犯的正是这两个错误。' });

          let r = 1;
          const F = W.figure(fig, { title: '"几分之一"（对数刻度）', legend: [['blue', '一个婴儿'], ['accent', '两个 · 当成独立'], ['green', '两个 · 风险相关（示意）']] });
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 8.8, ymin: -1.6, ymax: 3.4, height: 260, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.arrow(0, 0, 8.6, 0, { color: c.axis, width: 1, head: 7, glow: false });
              for (let e = 0; e <= 8; e++) {
                p.seg(e, -0.1, e, 0.1, { color: c.axis, width: 1, glow: false });
                p.label(e === 0 ? '1' : e < 4 ? '1/' + PR.big(Math.pow(10, e)) : '1/10' + '⁰¹²³⁴⁵⁶⁷⁸'[e], e, -0.45, { size: 10.5, num: true, color: c.muted, align: 'center' });
              }
              p.label('越往右越罕见 →', 8.6, -1.1, { size: 11, color: c.muted, align: 'right' });
              const mk = (v, y, col, lab) => {
                const x = Math.log10(1 / v);
                p.seg(x, 0, x, y, { color: col, width: 1.6, dash: [4, 3], glow: false });
                p.dot(x, 0, { r: 5, color: col });
                p.label(lab, x, y, { size: 11.5, color: col, align: x > 6 ? 'right' : x < 1.5 ? 'left' : 'center', dx: x > 6 ? 8 : 0, bg: true, dy: -2 });
              };
              mk(1 / ONE, 0.9, c.blue, '一个：' + oneIn(1 / ONE));
              mk(1 / (ONE * ONE), 2.9, c.accent, '两个，独立：' + oneIn(1 / (ONE * ONE)));
              if (r > 1.001) mk(r / (ONE * ONE), 1.9, c.green, '两个，风险 ×' + U.fmt(r, 0) + '：' + oneIn(r / (ONE * ONE)));
            },
          });
          const sR = W.slider({ label: '第二个孩子的风险（倍，示意）', min: 1, max: 1000, log: true, value: r, color: 'green', fmt: v => '×' + U.fmt(v, 0), onInput: v => { r = v; upd(); } });
          F.controls.append(sR);
          F.setCaption('倍数只是示意，不代表任何研究的估计。要点在结构：只要两件事相关，"平方"就会把罕见程度夸大同样的倍数。');
          const ro = W.readouts(fig);
          const r1 = W.readout('一个婴儿', { parent: ro, color: 'blue' });
          const r2 = W.readout('两个 · 独立', { parent: ro, color: 'accent' });
          const r3 = W.readout('两个 · 相关', { parent: ro, color: 'green' });
          function upd() { r1.set(oneIn(1 / ONE)); r2.set(oneIn(1 / (ONE * ONE))); r3.set(oneIn(r / (ONE * ONE))); p.request(); }
          upd();
        },
      },

      /* ================= 8 应用：连续 26 次黑 ================= */
      {
        id: 'montecarlo', kind: 'world', tag: '博彩', title: '连续 26 次黑',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const pr = 18 / 37, run25 = Math.pow(pr, 25);
          U.paras(text, [
            '1913 年 8 月 18 日，蒙特卡洛赌场的一张轮盘连续开出了 26 次黑色。据说开到十几次时，赌客们越来越确信"该出红了"，纷纷加注押红，一次次输掉。',
            '欧式轮盘有 37 格：18 红、18 黑，外加一个绿色的 0。每一次转动都和以前的结果无关——**独立**。',
            '所以不管已经开了多少次黑，下一次开红的概率都是 $18/37\\approx' + PR.pctTex(pr, 1) + '$。轮盘没有记忆。这种"该轮到了"的错觉，叫**赌徒谬误**，也叫蒙特卡洛谬误。',
            '那 26 连黑有多罕见？第一次开出黑之后，接下来 25 次都是黑：$(18/37)^{25}\\approx' + PR.sci(run25, 1) + '$，约 ' + U.fmt(1 / run25 / 1e4, 0) + ' 万分之一。罕见，但它已经发生了——这改变不了下一次。',
            '右图转一转：每次出现"至少连黑 $k$ 次"之后，记下下一次开出什么。$k$ 拉得再大，红色的频率也停在 48.6% 附近。',
          ]);

          let k = 5, seed = 1913, r = PR.rng(seed), streak = 0, longest = 0, total = 0, after = 0, afterRed = 0, recent = [];
          const F = W.figure(fig, { title: '轮盘（模拟）', legend: [['accent', '红'], ['blue', '黑'], ['green', '0'], ['gold', '连黑之后开红的频率']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 60, ymin: -0.15, ymax: 1.62, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              recent.forEach((v, i) => {
                const x = 60 - recent.length + i + 0.5;
                p.dot(x, 1.45, { r: 3.6, color: v === 'r' ? c.accent : v === 'b' ? c.blue : c.green, ring: 0, glow: false });
              });
              p.label('最近 ' + recent.length + ' 次（右边是最新的）', 0.5, 1.28, { size: 10.5, color: c.muted });
              // 条形：理论 18/37 与频率
              const y0 = 0, Hh = 1.05;
              p.rect(8, y0, 44, Hh, { color: Theme.a('ink2', 0.35), width: 1, glow: false });
              p.rect(8, y0, 44 * pr, Hh, { fill: Theme.a('blue', 0.08), color: c.blue, width: 1.6, glow: false });
              if (after) p.rect(8, y0 + 0.18, 44 * afterRed / after, Hh - 0.36, { fill: Theme.a('gold', 0.75), stroke: false });
              p.label('连黑 ≥ ' + k + ' 次之后，下一次开红：', 8, Hh + 0.1, { size: 11.5, color: c.ink2 });
              p.label('18/37', 8 + 44 * pr, -0.08, { size: 11, mono: true, color: c.blue, align: 'center' });
              p.seg(8 + 44 * pr, y0 - 0.02, 8 + 44 * pr, y0 + Hh + 0.02, { color: c.blue, width: 1.4, dash: [4, 3], glow: false });
            },
          });
          function spin(m) {
            for (let t = 0; t < m; t++) {
              const u = r();
              const v = u < pr ? 'r' : u < 2 * pr ? 'b' : 'z';
              if (streak >= k) { after++; if (v === 'r') afterRed++; }
              streak = v === 'b' ? streak + 1 : 0;
              if (streak > longest) longest = streak;
              total++;
              recent.push(v); if (recent.length > 60) recent.shift();
            }
            upd();
          }
          function reset() { seed = PR.seed(); r = PR.rng(seed); streak = longest = total = after = afterRed = 0; recent = []; upd(); }
          const sK = W.slider({ label: '连黑至少 $k$ 次', min: 1, max: 10, step: 1, value: k, onInput: v => { k = v; reset(); } });
          F.controls.append(sK);
          PR.simPanel(F.controls, { verb: '转', steps: [1, 10, 1000, 100000], onStep: spin, onReset: reset });
          const ro = W.readouts(fig);
          const rT = W.readout('已转', { parent: ro });
          const rL = W.readout('最长连黑', { parent: ro, color: 'blue' });
          const rA = W.readout('连黑之后的下一次', { parent: ro });
          const rF = W.readout('其中开红', { parent: ro, color: 'gold' });
          function upd() {
            rT.set(PR.big(total) + ' 次'); rL.set(longest + ' 次'); rA.set(PR.big(after) + ' 次');
            rF.set(after ? pct(afterRed / after, 1) : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 悖论：热手的反转 ================= */
      {
        id: 'hothand', kind: 'paradox', title: '热手的反转',
        render(body, ctx) {
          /** 抛 n 次：逐序列的"正后正"比例的平均、序列数、合在一起数的比例 */
          function hot(n) {
            let s = 0, cnt = 0, H = 0, O = 0;
            for (let m = 0; m < (1 << n); m++) {
              let o = 0, h = 0;
              for (let i = 0; i < n - 1; i++) if (m >> i & 1) { o++; if (m >> (i + 1) & 1) h++; }
              if (o) { cnt++; s += h / o; O += o; H += h; }
            }
            return { avg: s / cnt, cnt, pooled: H / O };
          }
          /* 抛 4 次的 16 种序列（用 6 作公分母求出精确分数） */
          const SEQ = U.range(16).map(m => {
            const b = [0, 1, 2, 3].map(i => (m >> (3 - i)) & 1);
            let o = 0, h = 0;
            for (let i = 0; i < 3; i++) if (b[i]) { o++; if (b[i + 1]) h++; }
            return { b, o, h };
          });
          const s6 = SEQ.reduce((s, q) => s + (q.o ? q.h * 6 / q.o : 0), 0), cnt4 = SEQ.filter(q => q.o).length;
          const truth = s6 / (6 * cnt4);
          const fracTex = PR.texFrac(s6, 6 * cnt4);

          /* ---- 第一节：16 种序列 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '篮球场上，连投连中之后"手感正热"，下一球更容易进吗？1985 年，吉洛维奇（Gilovich）、瓦隆（Vallone）和特沃斯基（Tversky）分析了球员的投篮记录：投中之后的命中率，并不比投失之后高。',
            '他们的结论是：热手是错觉，是人把随机看成了规律。这成了心理学教科书里的经典。三十多年后，米勒（Miller）与桑胡尔霍（Sanjurjo）发现，这个分析方法本身藏着一个偏差。先做个实验：',
          ]);
          let locked = false, pfig = null;
          guessThen(s1.text, ctx, {
            id: 'v1.indep.hothand',
            label: '把一枚公平硬币抛 4 次，算出"正面之后紧跟的那一次也是正面"的比例（前三次没有正面就不算）。重复很多回，这个比例的**平均值**是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => pct(v), truth,
          }, v => {
            locked = true; if (pfig) pfig.request();
            return [
              W.callout(null, { kind: 'key', title: '不是一半', text: '把 16 种等可能的序列列出来（右图），有比例可算的 ' + cnt4 + ' 种，平均是 $' + fracTex + '\\approx' + PR.pctTex(truth, 1) + '$。' + (Math.abs(v - 0.5) < 0.03 ? '你猜的一半，几乎人人都会这么猜。' : '') }),
              P('每一次抛掷明明都独立，为什么平均小于一半？问题出在"先挑出正面之后的那一次"：在一个**有限**的序列里，挑的人看过了结果，挑法本身带来了偏差。'),
            ];
          });

          let seed = 85, r = PR.rng(seed), sims = 0, sumR = 0;
          const F = W.figure(s1.fig, { title: '抛 4 次的 16 种序列', legend: [['accent', '正面'], ['blue', '反面'], ['gold', '正面之后的那一次']] });
          pfig = new Plot(F.body, {
            xmin: 0, xmax: 2, ymin: 0, ymax: 8, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C();
              SEQ.forEach((q, i) => {
                const col = i % 2, row = Math.floor(i / 2), x0 = col * 1 + 0.06, y = 7.5 - row;
                q.b.forEach((v, j) => {
                  const x = x0 + 0.07 + j * 0.13;
                  const follow = j > 0 && q.b[j - 1] === 1;
                  if (follow) p.px(g => { g.beginPath(); g.arc(p.X(x), p.Y(y), 11, 0, Math.PI * 2); g.strokeStyle = c.gold; g.lineWidth = 1.6; g.stroke(); });
                  p.label(v ? '正' : '反', x, y, { size: 12, color: v ? c.accent : c.blue, align: 'center', weight: '700' });
                });
                const t = q.o ? (locked ? (q.h + '/' + q.o) : '?') : '—';
                p.label(t, x0 + 0.66, y, { size: 12, mono: true, color: q.o ? c.gold : c.muted, align: 'center' });
              });
              p.seg(1, 0.2, 1, 7.9, { color: Theme.a('ink2', 0.25), width: 1, glow: false });
            },
          });
          PR.simPanel(F.controls, {
            verb: '抛 4 次', steps: [1, 100, 10000],
            onStep: m => { for (let t = 0; t < m; t++) { const b = [r() < 0.5, r() < 0.5, r() < 0.5, r() < 0.5]; let o = 0, h = 0; for (let i = 0; i < 3; i++) if (b[i]) { o++; if (b[i + 1]) h++; } if (o) { sims++; sumR += h / o; } } upd(); },
            onReset: () => { seed = PR.seed(); r = PR.rng(seed); sims = 0; sumR = 0; upd(); },
          });
          F.setCaption('金圈是"正面之后的那一次"；右边是这一行里它们中正面所占的比例。');
          const ro = W.readouts(s1.fig);
          const rS = W.readout('模拟：比例的平均', { parent: ro, color: 'gold' });
          const rN = W.readout('有比例可算的回数', { parent: ro });
          function upd() { rS.set(sims ? pct(sumR / sims, 1) : '—'); rN.set(PR.big(sims)); pfig.request(); }
          upd();

          /* ---- 第二节：回到篮球场 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '偏差从哪来？看 16 种序列里一共有多少次"正面之后"：24 次，其中下一次也是正面的 12 次——**合在一起数**，正好一半。',
            '可逐个序列求比例再平均，每个序列不管有几次"正面之后"都只算一票。正面成串的序列（比例高）机会多、票数少；正面孤零零的序列（比例常是 0）机会少、票数一样。平均就被拉低了。',
            '序列越长，偏差越小，但不会消失（右图）。吉洛维奇等人比较的正是每位球员"投中之后"的命中率：**就算每次投篮都独立**，这个数也该偏低。他们看到的"不偏低"，反而可能说明手感确实热了。',
            '米勒与桑胡尔霍在 2018 年的论文（*Econometrica*）里修正了这个偏差，重新分析 1985 年研究里的投篮实验数据，结论被反转：数据支持热手的存在。',
          ]);
          W.callout(s2.text, { kind: 'think', title: '独立的回看', text: '硬币次次独立，这一点没有错。出错的是我们"挑"数据的方式：先看结果、再挑出"正面之后"的那些次，挑出来的就不再是独立的样本了。' });
          const CUR = U.range(15).map(i => i + 3).map(n => [n, hot(n)]);
          let nn = 4;
          const F2 = W.figure(s2.fig, { title: '比例的平均值 vs 抛的次数', legend: [['gold', '逐序列平均'], ['blue', '合在一起数']] });
          const q = new Plot(F2.body, {
            xmin: 1.5, xmax: 18.5, ymin: 0.36, ymax: 0.53, height: 280, axes: true, grid: true, xlabel: 'n', ylabel: '', xstep: 2, ystep: 0.05,
            yfmt: v => Math.round(v * 100) + '%',
            draw(q) {
              const c = C();
              q.hline(0.5, { color: c.blue, width: 1.6, dash: [6, 4] });
              q.path(CUR.map(([n, h]) => [n, h.avg]), { color: c.gold, width: 2.2 });
              CUR.forEach(([n, h]) => q.dot(n, h.avg, { r: n === nn ? 5.5 : 2.8, color: c.gold, ring: n === nn ? 2 : 0, glow: n === nn }));
              const h = CUR.find(x => x[0] === nn)[1];
              q.label(pct(h.avg, 1), nn, h.avg, { dy: 16, size: 11.5, mono: true, color: c.gold, align: 'center', bg: true });
            },
          });
          const sn = W.slider({ label: '抛的次数 $n$', min: 3, max: 17, step: 1, value: nn, onInput: v => { nn = v; upd2(); } });
          F2.controls.append(sn);
          F2.setCaption('每个点都是把 $2^n$ 种序列全部列举出来算出的精确平均，不是模拟。');
          const ro2 = W.readouts(s2.fig);
          const rA = W.readout('逐序列平均', { parent: ro2, color: 'gold' });
          const rP = W.readout('合在一起数', { parent: ro2, color: 'blue' });
          const rC = W.readout('序列数 $2^n$', { parent: ro2 });
          function upd2() { const h = CUR.find(x => x[0] === nn)[1]; rA.set(pct(h.avg, 1)); rP.set(pct(h.pooled, 1)); rC.set(PR.big(1 << nn)); q.request(); }
          upd2();
        },
      },

      /* ================= 10 应用：一次一密 ================= */
      {
        id: 'otp', kind: 'world', tag: '密码学', title: '一次一密',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1949 年，香农发表《保密系统的通信理论》，证明了一件事：如果密钥完全随机、和明文一样长、只用一次，那么密文与明文**独立**——截获密文的人，对明文的了解一点也不会增加。这叫"完美保密"，这种做法叫**一次一密**。',
            '看一个只有 4 个字母的小例子：A、B、C、D 记作 0、1、2、3，密文 = 明文 + 密钥（满 4 减 4）。明文并不均匀：A 最常见。',
            '右图左边是"明文 × 密文"的 16 格，颜色越亮概率越大。选一个截获的密文：右边的{b|绿柱}是知道密文之后明文的概率，蓝框是原来的概率。密钥均匀时，两者完全一样——独立。',
            '把密钥换成"偏的"（示意：密钥 0 出现得多），绿柱就和蓝框分开了：密文泄露了明文。密钥重复使用也一样会泄露——二战期间苏联的一部分一次一密密码本被重复印制，美国的"维诺那计划"据此破译了一部分电文。',
          ]);
          const PM = [0.5, 0.25, 0.15, 0.1], KEYS = { uni: [0.25, 0.25, 0.25, 0.25], bias: [0.55, 0.15, 0.15, 0.15] };
          let key = 'uni', cSel = 2;
          const joint = (m, c) => PM[m] * KEYS[key][(c - m + 4) % 4];
          const pc = c => [0, 1, 2, 3].reduce((s, m) => s + joint(m, c), 0);
          const L4 = 'ABCD';
          const F = W.figure(fig, { title: '明文 × 密文', legend: [['blue', '$P(\\text{明文})$'], ['green', '$P(\\text{明文}\\mid\\text{密文})$']] });
          const p = new Plot(F.body, {
            xmin: -0.9, xmax: 10.2, ymin: -1.1, ymax: 4.7, equal: true, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let m = 0; m < 4; m++) for (let k = 0; k < 4; k++) {
                const v = joint(m, k);
                p.rect(k + 0.05, 3 - m + 0.05, 0.9, 0.9, { fill: Theme.a(k === cSel ? 'green' : 'gold', Math.min(0.95, 0.08 + v * 3.2)), color: k === cSel ? c.green : Theme.a('ink2', 0.2), width: k === cSel ? 1.6 : 1, glow: false });
                p.label(U.fmt(v * 100, 1), k + 0.5, 3.5 - m, { size: 10.5, mono: true, color: c.ink, align: 'center' });
              }
              for (let i = 0; i < 4; i++) {
                p.label(L4[i], -0.35, 3.5 - i, { size: 13, color: c.ink2, align: 'center' });
                p.label(L4[i], i + 0.5, -0.35, { size: 13, color: i === cSel ? c.green : c.ink2, align: 'center' });
              }
              p.label('明文', -0.35, 4.35, { size: 10.5, color: c.muted, align: 'center' });
              p.label('密文 →', 2, -0.85, { size: 10.5, color: c.muted, align: 'center' });
              // 右：条件分布
              const x0 = 5.4, bw = 1.05, Hh = 3.6;
              for (let m = 0; m < 4; m++) {
                const post = joint(m, cSel) / pc(cSel), x = x0 + m * (bw + 0.12);
                p.rect(x, 0, bw, Hh * post, { fill: Theme.a('green', 0.6), stroke: false });
                p.rect(x, 0, bw, Hh * PM[m], { color: c.blue, width: 1.6, glow: false });
                p.label(L4[m], x + bw / 2, -0.35, { size: 13, color: c.ink2, align: 'center' });
              }
              p.label('截获密文 ' + L4[cSel] + ' 之后', x0, 4.35, { size: 11, color: c.green });
            },
          });
          const segK = W.seg([{ label: '均匀的密钥', value: 'uni' }, { label: '偏的密钥（示意）', value: 'bias' }], { value: key, onChange: v => { key = v; upd(); } });
          const segC = W.seg(L4.split('').map((s, i) => ({ label: '密文 ' + s, value: i })), { value: cSel, onChange: v => { cSel = v; upd(); } });
          F.controls.append(segK, segC);
          F.setCaption('格里的数是百分比：$P(\\text{明文}=m,\\ \\text{密文}=c)$。');
          const ro = W.readouts(fig);
          const rA = W.readout('$P(\\text{明文 A})$', { parent: ro, color: 'blue' });
          const rC = W.readout('$P(\\text{明文 A}\\mid\\text{密文})$', { parent: ro, color: 'green' });
          const rI = W.readout('独立？', { parent: ro });
          function upd() {
            rA.set(pct(PM[0])); const post = joint(0, cSel) / pc(cSel); rC.set(pct(post, 1));
            let dep = false; for (let m = 0; m < 4; m++) for (let k = 0; k < 4; k++) if (Math.abs(joint(m, k) - PM[m] * pc(k)) > 1e-12) dep = true;
            rI.set(dep ? '否：会泄露' : '是：完美保密');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用：DNA 随机匹配概率 ================= */
      {
        id: 'dna', kind: 'world', tag: '法医学', title: 'DNA 随机匹配概率',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            'DNA 鉴定比对的不是整条 DNA，而是若干个"位点"上片段的长度。美国 FBI 的 CODIS 数据库自 2017 年起使用 20 个核心位点。',
            '在一个位点上，与某人型别相同的人可能有十分之一甚至更多；可要 20 个位点全都相同，就得把各位点的频率**乘起来**，往往小到 $10^{-20}$ 以下。这个乘积叫随机匹配概率。',
            '相乘的前提是位点互相独立：所选的位点通常在不同的染色体上，或彼此相距很远，在一个大的、随机婚配的人群里近似独立。',
            '有两种情形要格外小心。一是**亲属**：亲兄弟姐妹从同一对父母那里继承基因，在每个位点上相同的机会都大得多——"相同"会在各个位点一起发生。二是**小而封闭的族群**：某些型别格外常见。这两种情形下，直接用人群频率相乘，会严重低估"碰巧相同"的机会。',
          ]);
          let nL = 13, f = 0.1;
          const sib = () => { const a = Math.sqrt(f / 2); return (1 + 2 * a + 2 * a * a) / 4; };
          const F = W.figure(fig, { title: '位点越多，乘积越小（对数刻度，示意）', legend: [['blue', '随机的陌生人'], ['green', '亲兄弟姐妹']] });
          const p = new Plot(F.body, {
            xmin: -2.2, xmax: 21, ymin: -22, ymax: 1.5, height: 300, axes: true, grid: true, xlabel: '位点数', ylabel: '', xstep: 5, ystep: 5,
            yfmt: v => (v === 0 ? '1' : '10' + String(v).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])),
            draw(p) {
              const c = C();
              const s = sib();
              p.path(U.range(21).map(k => [k, k * Math.log10(f)]), { color: Theme.a('blue', 0.4), width: 1.2, dash: [4, 4] });
              p.path(U.range(21).map(k => [k, k * Math.log10(s)]), { color: Theme.a('green', 0.4), width: 1.2, dash: [4, 4] });
              for (let k = 1; k <= nL; k++) {
                p.rect(k - 0.42, k * Math.log10(f), 0.38, -k * Math.log10(f), { fill: Theme.a('blue', 0.45), stroke: false });
                p.rect(k + 0.04, k * Math.log10(s), 0.38, -k * Math.log10(s), { fill: Theme.a('green', 0.55), stroke: false });
              }
            },
          });
          const sL = W.slider({ label: '位点数', min: 1, max: 20, step: 1, value: nL, onInput: v => { nL = v; upd(); } });
          const sF = W.slider({ label: '每个位点的型别频率（示意）', min: 0.02, max: 0.3, step: 0.01, value: f, fmt: v => pct(v), onInput: v => { f = v; upd(); } });
          F.controls.append(sL, sF);
          F.setCaption('亲兄弟姐妹按常用的近似公式 $(1+p+q+2pq)/4$ 计算（$p,q$ 是两个等位基因的频率，这里取 $p=q$）。');
          const ro = W.readouts(fig);
          const r1 = W.readout('陌生人碰巧相同', { parent: ro, color: 'blue' });
          const r2 = W.readout('亲兄弟姐妹相同', { parent: ro, color: 'green' });
          function upd() { r1.set(oneIn(Math.pow(f, nL))); r2.set(oneIn(Math.pow(sib(), nL))); p.request(); }
          upd();
        },
      },

      /* ================= 12 应用：多个备份为什么一起失效 ================= */
      {
        id: 'cloud', kind: 'world', tag: '计算机', title: '多个备份为什么一起失效',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const pf = 0.01;
          U.paras(text, [
            '重要的数据通常存好几份。设每份在一年里损坏的概率是 1%（示意数字）。如果各份互不影响，三份同时坏的概率是 $0.01^3=10^{-6}$，百万分之一。',
            '可如果三份放在同一个机房、接同一路电源、跑同一个版本的软件，一次停电、一场火灾或一个软件错误，就能让它们一起出事。',
            '设这类"共同原因"一年里发生的概率是 $q$，发生时所有副本一起损坏；否则各份独立地以 1% 损坏。全部损坏的概率是',
            '$$q+(1-q)\\cdot0.01^n,$$',
            '只要 $q$ 比 $0.01^n$ 大，它几乎就等于 $q$：再多存几份也没用。所以工程师把副本分散到不同的"故障域"：不同的机架、机房、地区，让"独立"尽量成立。',
          ]);
          let n = 3, q = 1e-4;
          const F = W.figure(fig, { title: '全部副本同时损坏（对数刻度）', legend: [['blue', '按独立算'], ['accent', '有共同原因']] });
          const p = new Plot(F.body, {
            xmin: -0.2, xmax: 5.4, ymin: -11, ymax: 0.6, height: 290, axes: false, grid: true, ystep: 1,
            draw(p) {
              const c = C();
              for (let e = 0; e >= -10; e -= 2) p.label(e === 0 ? '1' : '10' + String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), 0.15, e, { size: 10.5, num: true, color: c.muted });
              const vi = Math.pow(pf, n), vd = q + (1 - q) * vi;
              const bar = (x, v, cn, lab) => {
                const col = c[cn];
                const y = Math.max(-11, Math.log10(v));
                p.rect(x, -11, 1.1, y + 11, { fill: Theme.a(cn, 0.55), color: col, width: 1.4, glow: false });
                p.label(lab, x + 0.55, y, { dy: -12, size: 11.5, color: col, align: 'center', bg: true });
              };
              bar(1.2, vi, 'blue', oneIn(vi));
              bar(2.9, vd, 'accent', oneIn(vd));
              // 副本示意
              for (let i = 0; i < n; i++) p.rect(4.45, -1.2 - i * 0.9, 0.6, 0.65, { fill: Theme.a('ink2', 0.2), color: Theme.a('ink2', 0.6), width: 1, glow: false });
              p.seg(4.3, -0.4, 4.3, -1.2 - (n - 1) * 0.9 - 0.3, { color: c.accent, width: 2, alpha: 0.4 + 0.6 * Math.min(1, (Math.log10(q) + 7) / 5) });
              p.label('共同电源', 4.75, -0.2, { size: 10, color: c.muted, align: 'center' });
            },
          });
          const sN = W.slider({ label: '副本数 $n$', min: 1, max: 5, step: 1, value: n, onInput: v => { n = v; upd(); } });
          const sQ = W.slider({ label: '共同原因 $q$（示意）', min: 1e-7, max: 1e-2, log: true, value: q, color: 'accent', fmt: v => sciTxt(v), onInput: v => { q = v; upd(); } });
          F.controls.append(sN, sQ);
          const ro = W.readouts(fig);
          const rI = W.readout('按独立算', { parent: ro, color: 'blue' });
          const rD = W.readout('有共同原因', { parent: ro, color: 'accent' });
          const rR = W.readout('低估了', { parent: ro });
          function upd() {
            const vi = Math.pow(pf, n), vd = q + (1 - q) * vi;
            rI.set(sciTxt(vi)); rD.set(sciTxt(vd)); rR.set(U.fmt(vd / vi, vd / vi < 10 ? 1 : 0) + ' 倍');
            p.request();
          }
          upd();
        },
      },

      /* ================= 13 应用：2008 年的违约 ================= */
      {
        id: 'copula', kind: 'world', tag: '金融', title: '2008 年的违约',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const N = 100, p0 = 0.05, G = 0.1, CUT = 15;
          U.paras(text, [
            '2000 年代，美国的大量房贷被打包成证券出售。一包房贷按承担损失的先后切成几层：最底层先承担违约损失，最上层只有在违约非常多时才受损，因此常被评为最高的 AAA 级。',
            '给上层评级，关键是估计"很多笔房贷**同时**违约"的概率。若把违约当成近似独立，或者低估了它们之间的相关，大量同时违约就显得几乎不可能。',
            '可房贷有共同的命运：房价、利率、经济。2006 年前后美国房价见顶回落，违约一起涌来，许多"安全"的上层证券也出现了巨大损失，成为 2008 年金融危机的一部分。',
            '右图是一个**示意模型**：100 笔房贷，每笔平均违约概率 5%。加入一个共同因素——一成的年份是"坏年景"，那时每笔的违约率升高，其余年份降低，平均仍是 5%。看违约超过 ' + CUT + ' 笔（上层受损，示意）的概率怎么变。',
          ]);
          let t = 0.6;
          const pb = () => p0 + t * (0.5 - p0), pg = () => (p0 - G * pb()) / (1 - G);
          const dist = () => U.range(41).map(k => G * PR.binom(N, pb(), k) + (1 - G) * PR.binom(N, pg(), k));
          const tail = (pf) => { let s = 0; for (let k = CUT + 1; k <= N; k++) s += pf(k); return s; };
          const F = W.figure(fig, { title: '100 笔房贷里违约几笔', legend: [['blue', '独立'], ['gold', '有共同因素（示意）'], ['accent', '上层受损线']] });
          const p = new Plot(F.body, {
            xmin: -1, xmax: 41, ymin: -0.012, ymax: 0.2, height: 290, axes: true, grid: true, xlabel: '笔数', ylabel: '', xstep: 5,
            draw(p) {
              const c = C(), xs = U.range(41);
              PR.bars(p, { xs, w: 0.8, theory: xs.map(k => PR.binom(N, p0, k)), sample: t > 0 ? dist() : null });
              p.seg(CUT + 0.5, 0, CUT + 0.5, p.v.ymax * 0.95, { color: c.accent, width: 1.6, dash: [5, 4] });
              p.label('超过 ' + CUT + ' 笔', CUT + 0.9, p.v.ymax * 0.9, { size: 11, color: c.accent });
            },
          });
          const sT = W.slider({ label: '共同因素的强度', min: 0, max: 1, step: 0.01, value: t, color: 'gold', fmt: v => (v < 0.005 ? '无（独立）' : '坏年景违约率 ' + pct(p0 + v * (0.5 - p0))), onInput: v => { t = v; upd(); } });
          F.controls.append(sT);
          F.setCaption('平均违约笔数始终是 5 笔；变的只是它们"一起来"的程度。');
          const ro = W.readouts(fig);
          const rI = W.readout('超过 15 笔 · 独立', { parent: ro, color: 'blue' });
          const rD = W.readout('超过 15 笔 · 共同因素', { parent: ro, color: 'gold' });
          const rR = W.readout('相差', { parent: ro });
          function upd() {
            const ti = tail(k => PR.binom(N, p0, k)), td = tail(k => G * PR.binom(N, pb(), k) + (1 - G) * PR.binom(N, pg(), k));
            rI.set(sciTxt(ti)); rD.set(t > 0 ? pct(td, 1) : sciTxt(td)); rR.set(U.fmt(td / ti, 0) + ' 倍');
            const mx = Math.max(PR.binom(N, p0, 5), ...(t > 0 ? dist() : [0]));
            p.setView(-1, 41, -0.06 * mx * 1.15, mx * 1.15);
            p.request();
          }
          upd();
        },
      },

      /* ================= 14 证明：两两独立却不相互独立 ================= */
      {
        id: 'bernstein', kind: 'proof', title: '两两独立却不相互独立',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '"互不影响"要说到多细', text: '三个检测器要"互不影响"，只要每两个之间独立就够了吗？终极问题里要乘的是三个概率：$P(A\\cap B\\cap C)$。两两独立能不能保证它等于 $P(A)P(B)P(C)$？' });
          W.keybox(text, {
            title: '相互独立',
            tex: '\\begin{aligned}&P(A\\cap B)=P(A)P(B),\\ P(A\\cap C)=P(A)P(C),\\ P(B\\cap C)=P(B)P(C),\\\\&P(A\\cap B\\cap C)=P(A)P(B)P(C)\\end{aligned}',
            note: '四个等式都成立，才叫 $A,B,C$ 相互独立。$n$ 个事件：其中任意几个的交，都等于各自概率之积。',
          });
          U.paras(text, [
            '**反例**（伯恩斯坦给出过同类的例子）：抛两枚公平硬币。$\\cA{A}$ = "第一枚正面"，$\\cB{B}$ = "第二枚正面"，$C$ = "两枚相同"。四种结果等可能，每个事件的概率都是 $\\tfrac12$。',
          ]);
          W.steps(text, [
            '$A\\cap B=\\{\\text{正正}\\}$，$A\\cap C=\\{\\text{正正}\\}$，$B\\cap C=\\{\\text{正正}\\}$：每个交的概率都是 $\\tfrac14=\\tfrac12\\times\\tfrac12$。**两两独立**。',
            '可是 $A\\cap B\\cap C=\\{\\text{正正}\\}$，概率 $\\tfrac14\\ne\\tfrac18$。**不相互独立**：知道了 $A$ 和 $B$，$C$ 就确定了。',
            '再证一条常用的性质：若 $A$、$B$ 独立，则 $A$ 与 $\\bar B$ 也独立。因为 $A$ 拆成互斥的 $A\\cap B$ 与 $A\\cap\\bar B$，$$P(A\\cap\\bar B)=P(A)-P(A\\cap B)=P(A)-P(A)P(B)=P(A)\\,P(\\bar B).$$',
            '同理 $\\bar A$ 与 $B$、$\\bar A$ 与 $\\bar B$ 都独立。所以"误报独立"自动包含"不误报也独立"，第五幕的 $1-(1-p)^7$ 才能那样算。',
          ], { onDone: () => ctx.award('o6-mutual') });
          W.qed(text);

          const OUT = [[1, 1], [1, 0], [0, 1], [0, 0]];
          const EV = { A: o => o[0] === 1, B: o => o[1] === 1, C: o => o[0] === o[1] };
          const on = { A: true, B: true, C: false };
          const F = W.figure(fig, { title: '两枚硬币的四种结果', legend: [['accent', '$A$'], ['green', '$B$'], ['violet', '$C$'], ['gold', '所选事件的交']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 2.3, ymin: -0.35, ymax: 2.3, equal: true, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C(), sel = Object.keys(on).filter(k => on[k]);
              OUT.forEach((o, i) => {
                const x = 1 - o[0], y = o[1], inAll = sel.length && sel.every(k => EV[k](o));
                p.rect(x + 0.04, y + 0.04, 0.92, 0.92, { fill: inAll ? Theme.a('gold', 0.5) : Theme.a('ink2', 0.06), color: inAll ? c.gold : Theme.a('ink2', 0.3), width: inAll ? 2 : 1, glow: false });
                p.label((o[0] ? '正' : '反') + (o[1] ? '正' : '反'), x + 0.5, y + 0.62, { size: 16, color: c.ink, align: 'center', weight: '600' });
                ['A', 'B', 'C'].forEach((k, j) => { if (EV[k](o)) p.label(k, x + 0.28 + j * 0.22, y + 0.25, { size: 13, math: true, color: [c.accent, c.green, c.violet][j], align: 'center' }); });
              });
              p.label('第一枚', 1, 2.15, { size: 10.5, color: c.muted, align: 'center' });
              p.label('正', 0.5, 2.0, { size: 11, color: c.muted, align: 'center' });
              p.label('反', 1.5, 2.0, { size: 11, color: c.muted, align: 'center' });
              p.label('第二枚 正 / 反', -0.12, -0.2, { size: 10.5, color: c.muted });
            },
          });
          const row = el('div', { class: 'btn-row o6-toggles' });
          const btns = {};
          ['A', 'B', 'C'].forEach(k => {
            btns[k] = W.btn('$' + k + '$', () => { on[k] = !on[k]; upd(); }, { small: true });
            row.appendChild(btns[k]);
          });
          F.controls.append(row);
          F.setCaption('点按钮选出要取交的事件。每一格的概率是 $\\tfrac14$。');
          const ro = W.readouts(fig);
          const rI = W.readout('所选事件的交', { parent: ro, color: 'gold' });
          const rP = W.readout('各自概率之积', { parent: ro });
          const rE = W.readout('相等？', { parent: ro });
          function upd() {
            const sel = Object.keys(on).filter(k => on[k]);
            Object.keys(btns).forEach(k => btns[k].classList.toggle('on', on[k]));
            const n = OUT.filter(o => sel.every(k => EV[k](o))).length;
            if (!sel.length) { rI.set('—'); rP.set('—'); rE.set('—'); }
            else { rI.set(tx(PR.texFrac(n, 4))); rP.set(tx(PR.texFrac(1, 1 << sel.length))); rE.set(n * (1 << sel.length) === 4 ? '相等' : '不相等'); }
            if (sel.length === 3) ctx.award('o6-mutual');
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 高观点：条件独立 ================= */
      {
        id: 'cond-indep', kind: 'deep', title: '条件独立',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '检测器的误报扎堆；可在"同一类作文"内部，它们又像是各自独立地判断。这两件事怎么能同时成立？需要一个更细的概念：**给定某个条件之后**的独立。' });
          W.keybox(text, {
            title: '条件独立',
            tex: 'P(\\cA{A}\\cap\\cB{B}\\mid T)=P(\\cA{A}\\mid T)\\,P(\\cB{B}\\mid T)',
            note: '对 $T$ 的每一种取值都成立。它**不**推出 $P(A\\cap B)=P(A)P(B)$。',
          });
          U.paras(text, [
            '本书的示意模型（第六幕）里，$T$ 是一篇作文看不见的"类型"。给定 $T$，两个检测器互不影响：在每一类里，$A$（检测器①报警）与 $B$（检测器②报警）的交都是长方形。',
            '右图把两类并排放：左边窄的是"规整型"。按"混在一起"，把两类里①报警的部分挪到一起——$B$ 在这一段的平均高度，明显高于在其余部分。不给定类型，它们就**正相关**：一个报警，说明这篇更可能是"规整型"，于是另一个也更可能报警。',
            '反过来也会发生：两枚独立的硬币，告诉你"至少有一个正面"之后，它们就负相关了——第一枚是反面，第二枚就一定是正面。独立与否，要看站在什么条件下。',
            '终章就用这个结构算三个红灯：先按类型分开，在每一类里相乘，再用全概率公式加起来。',
          ]);
          const MS = { human: PR.LATENT.human, nonnative: PR.LATENT.nonnative };
          let mk = 'human', u = 0, target = 0, tw = null;
          const cols = () => {
            const M = MS[mk];
            const L0 = [
              { t: 1, a: 1, w: M.w * M.a, h: M.a }, { t: 1, a: 0, w: M.w * (1 - M.a), h: M.a },
              { t: 2, a: 1, w: (1 - M.w) * M.b, h: M.b }, { t: 2, a: 0, w: (1 - M.w) * (1 - M.b), h: M.b },
            ];
            const pos = order => { let x = 0; const out = {}; order.forEach(i => { out[i] = x; x += L0[i].w; }); return out; };
            const P0 = pos([0, 1, 2, 3]), P1 = pos([0, 2, 1, 3]);
            return L0.map((c, i) => Object.assign({}, c, { x: U.lerp(P0[i], P1[i], U.smoother(u)) }));
          };
          const F = W.figure(fig, { title: '给定类型，各自独立', legend: [['accent', '①报警'], ['blue', '①没报警'], ['green', '②报警']] });
          const p = new Plot(F.body, {
            xmin: -0.08, xmax: 1.08, ymin: -0.16, ymax: 1.12, equal: true, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C(), M = MS[mk], cs = cols();
              cs.forEach(k => {
                const base = k.a ? 'accent' : 'blue';
                p.rect(k.x, 0, k.w, 1, { fill: Theme.a(base, 0.16), color: Theme.a('ink2', 0.35), width: 1, glow: false });
                p.rect(k.x, 0, k.w, k.h, { fill: Theme.a(k.a ? 'accent' : 'blue', 0.55), stroke: false });
                p.seg(k.x, k.h, k.x + k.w, k.h, { color: c.green, width: 2.2 });
              });
              if (u < 0.5) {
                p.seg(M.w, -0.02, M.w, 1.02, { color: c.ink, width: 1.6, dash: [5, 4], glow: false, alpha: 1 - 2 * u });
                p.label('规整型', M.w / 2, 1.05, { size: 11, color: c.ink2, align: 'center', alpha: 1 - 2 * u });
                p.label('普通', M.w + (1 - M.w) / 2, 1.05, { size: 11, color: c.ink2, align: 'center', alpha: 1 - 2 * u });
              }
              if (u > 0.5) {
                const pa = avg(M), hb = pair(M) / pa, hn = (pa - pair(M)) / (1 - pa);
                const al = 2 * u - 1;
                p.seg(0, hb, pa, hb, { color: c.gold, width: 2.4, dash: [6, 4], alpha: al });
                p.seg(pa, hn, 1, hn, { color: c.gold, width: 2.4, dash: [6, 4], alpha: al });
                p.label('①报警', pa / 2, 1.05, { size: 11, color: c.accent, align: 'center', alpha: al });
                p.label('①没报警', pa + (1 - pa) / 2, 1.05, { size: 11, color: c.ink2, align: 'center', alpha: al });
              }
              p.rect(0, 0, 1, 1, { color: Theme.a('ink2', 0.7), width: 1.2, glow: false });
              p.label('绿线：②报警的高度', 0, -0.09, { size: 10.5, color: c.green });
            },
          });
          function go(v) {
            target = v; if (tw) tw.stop();
            const u0 = u;
            tw = U.tween(900, e => { u = U.lerp(u0, target, e); p.request(); upd(); }, () => { tw = null; });
          }
          const segV = W.seg([{ label: '按类型分开', value: 0 }, { label: '混在一起', value: 1 }], { value: 0, onChange: go });
          const segM = W.seg([{ label: '人写（示意）', value: 'human' }, { label: '非母语者（示意）', value: 'nonnative' }], { value: mk, onChange: v => { mk = v; upd(); } });
          F.controls.append(segV, segM);
          F.setCaption('每一类里，②报警的高度不管①报不报警都一样（$a$ 或 $b$）：给定类型，独立。混在一起时，金色虚线是两段的平均高度。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$P(B\\mid A)$', { parent: ro, color: 'gold' });
          const r2 = W.readout('$P(B)$', { parent: ro, color: 'green' });
          const r3 = W.readout('$P(B\\mid\\bar A)$', { parent: ro });
          function upd() {
            const M = MS[mk], pa = avg(M);
            r1.set(pct(pair(M) / pa, 1)); r2.set(pct(pa, 1)); r3.set(pct((pa - pair(M)) / (1 - pa), 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '独立练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：判断独立、伯努利试验、互斥、"至少一个"、赌徒谬误、相互独立。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'mc', pic: 'square', q: '$P(A)=0.4$，$P(B)=0.5$，$P(A\\cap B)=0.2$。$A$ 与 $B$：', opts: ['独立', '互斥', '既不独立也不互斥', '条件不够，无法判断'], answer: 0, explain: '$0.4\\times0.5=0.2=P(A\\cap B)$：独立。交不是空集，所以不互斥。' },
            { kind: 'num', pic: 'bars', q: '一枚公平硬币抛 6 次，恰好 3 次正面的概率是多少？', ans: 20 / 64, hint: '$\\binom63$ 种排法，每种的概率是 $(1/2)^6$。', ansTex: '\\tfrac{20}{64}=0.3125', sol: '$\\binom63\\,(1/2)^6=20/64=0.3125$。' },
            { kind: 'mc', pic: 'venn', q: '$A$、$B$ 互斥，$P(A)=0.3$，$P(B)=0.2$。$P(A\\mid B)=$ ？', opts: ['$0$', '$0.3$', '$0.06$', '$0.5$'], answer: 0, explain: '$B$ 发生了，$A$ 就不可能发生：$P(A\\mid B)=0/0.2=0$。互斥是最强的一种"相依"。' },
            { kind: 'num', pic: 'three', q: '三个检测器的误报**若**互相独立、各 9%，一篇人写的作文至少被一个误报的概率是多少？（小数）', ans: 1 - Math.pow(0.91, 3), tol: 0.002, hint: '补事件：一个都没误报，$0.91^3$。', ansTex: '1-0.91^3\\approx0.246', sol: '$1-0.91^3\\approx0.246$：差不多每四篇就有一篇被至少一个检测器误报。' },
            { kind: 'mc', pic: 'wheel', q: '欧式轮盘已经连开 10 次黑。下一次开红的概率：', opts: ['大于 $18/37$', '等于 $18/37$', '小于 $18/37$', '等于 $1/2$'], answer: 1, explain: '每次转动独立，轮盘没有记忆：仍是 $18/37$。' },
            { kind: 'num', pic: 'coins', q: '两枚公平硬币：$A$ = 第一枚正面，$B$ = 第二枚正面，$C$ = 两枚相同。$P(A\\cap B\\cap C)=$ ？', ans: 0.25, tol: 1e-6, hint: '三件事同时发生，只有一种结果。', ansTex: '\\tfrac14', sol: '只有"正正"：$\\tfrac14$，而不是 $\\tfrac18$。两两独立，却不相互独立。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 1.1, ymin: -0.1, ymax: 1.1, height: 340, axes: false, grid: false, equal: true,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.pic === 'square') { PR.square(p, { pA: 0.4, bA: 0.5, bN: 0.5, hl: shown ? ['AB'] : [] }); p.tex('a', '\\cA{A}', 0.2, 1.04, { size: 15 }); }
              else if (qq.pic === 'bars') {
                const xs = U.range(7);
                xs.forEach(k => { const v = PR.binom(6, 0.5, k); p.rect(0.05 + k * 0.14, 0, 0.11, v * 2.6, { fill: Theme.a(shown && k === 3 ? 'accent' : 'blue', 0.45), color: shown && k === 3 ? c.accent : c.blue, width: 1.4, glow: false }); p.label(String(k), 0.105 + k * 0.14, -0.05, { size: 11, num: true, color: c.muted, align: 'center' }); });
                p.label('6 次中正面的次数', 0.5, 1.0, { size: 11, color: c.muted, align: 'center' });
              } else if (qq.pic === 'venn') {
                PR.venn(p, { box: [0, 0.15, 1, 0.85], sets: [{ cx: 0.28, cy: 0.5, r: 0.2, color: c.accent, label: 'A' }, { cx: 0.72, cy: 0.5, r: 0.17, color: c.green, label: 'B' }],
                  shade: (a, b) => (a ? Theme.a('accent', 0.2) : b ? Theme.a('green', shown ? 0.5 : 0.2) : null) });
              } else if (qq.pic === 'three') {
                for (let j = 0; j < 3; j++) { p.circle(0.2 + j * 0.3, 0.55, 0.1, { color: c.blue, width: 2, fill: Theme.a(shown ? 'green' : 'blue', shown ? 0.4 : 0.12) }); p.label('9%', 0.2 + j * 0.3, 0.55, { size: 13, mono: true, color: c.ink, align: 'center' }); p.label('检测器 ' + (j + 1), 0.2 + j * 0.3, 0.35, { size: 11, color: c.muted, align: 'center' }); }
              } else if (qq.pic === 'wheel') {
                for (let j = 0; j < 10; j++) p.dot(0.06 + j * 0.088, 0.55, { r: 9, color: c.blue, ring: 0 });
                p.label('?', 0.06 + 10 * 0.088, 0.55, { size: 22, color: shown ? c.accent : c.ink2, align: 'center', weight: '700' });
                p.label('最近 10 次：黑', 0.06, 0.75, { size: 11, color: c.muted });
              } else if (qq.pic === 'coins') {
                [['正正', 1], ['正反', 0], ['反正', 0], ['反反', 0]].forEach(([s, hit], i) => {
                  const x = (i % 2) * 0.5 + 0.02, y = i < 2 ? 0.52 : 0.02;
                  p.rect(x, y, 0.46, 0.46, { fill: Theme.a(shown && hit ? 'gold' : 'ink2', shown && hit ? 0.5 : 0.08), color: Theme.a('ink2', 0.4), width: 1, glow: false });
                  p.label(s, x + 0.23, y + 0.23, { size: 18, color: c.ink, align: 'center', weight: '600' });
                });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'o6-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol != null ? qq.tol : 1e-4, placeholder: '输入一个数',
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '什么时候能乘、什么时候不能，已经心里有数了。' : '记住三句话：独立才能相乘；互斥不是独立；两两独立不等于相互独立。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：误报不能相乘',
        render(body, ctx) {
          const H = PR.LATENT.human, f = PR.DET.fpr;
          Book.milestone(body, ctx, {
            text: [
              '"三个检测器都误报的概率是 $' + f + '^3\\approx$ 万分之七"——这一步乘法，要求三个检测器的误报**相互独立**。',
              '梁伟欣等人的数据说它们并不独立：91 篇托福作文里，被 7 个检测器全部误判的有 18 篇，是独立模型预测的 6 倍多。误报扎堆落在"写得规整"的作文上。',
              '按本书的示意模型，一篇人写的作文被三个检测器同时误报的概率约是 ' + pct(PR.allFlag(H, 3), 1) + '，是 $' + f + '^3$ 的 ' + U.fmt(PR.allFlag(H, 3) / Math.pow(f, 3), 0) + ' 倍。第六块拼图：**相乘之前，先问独立**。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v1'); },
            notes: [
              '**独立**：$P(A\\cap B)=P(A)P(B)$，等价于 $P(B\\mid A)=P(B)$。面积图里 $B$ 是一条笔直的横带；长镜头里，把带子推成平行四边形也不破坏独立，只把 $A$ 里那一段抬高才破坏。',
              '**独立不总看得出**：两颗骰子，"第一颗是偶数"与"和为 7"独立，与"和为 8"却不。',
              '**互斥不是独立**：概率都大于 0 的互斥事件一定相依；知道一个发生，另一个就一定没发生。',
              '**伯努利试验**：$\\binom nk p^k(1-p)^{n-k}$；连续 $n$ 次 $p^n$，至少一次 $1-(1-p)^n$。',
              '**误报扎堆**：梁伟欣等 2023，7 个检测器、91 篇托福作文，平均误报 61.22%；全中 18 篇（独立时约 3 篇），一个都没误判的 2 篇（独立时约 0.1 篇）。',
              '**萨莉·克拉克案**：$1/8543$ 被平方成"7300 万分之一"；相依的事件被当成独立，$P(\\text{证据}\\mid\\text{无辜})$ 又被读成 $P(\\text{无辜}\\mid\\text{证据})$。',
              '**赌徒谬误**：独立的试验没有记忆。**热手**：在有限序列里"挑出正面之后的那一次"，挑法本身带来偏差（抛 4 次时平均 $17/42$）。',
              '**完美保密**：均匀、只用一次的密钥让密文与明文独立（香农 1949）。**DNA、备份、房贷**：相乘的前提都是独立；亲属、共同原因、共同因素都会让乘积严重低估。',
              '**相互独立**要求所有子集的交都等于乘积；两两独立不够。$A$、$B$ 独立 ⇒ $A$ 与 $\\bar B$ 独立。',
              '**条件独立**：给定类型后独立，不给定时正相关——这正是终章要用的结构。',
            ],
            next: '下一章：倒过来。我们知道"人写时报警"的概率是 9%，要的却是"报警时是人写"的概率。贝叶斯公式把条件概率倒过来；一个检测器的似然比只有 2.9。',
          });
        },
      },
    ],
  });
})();
