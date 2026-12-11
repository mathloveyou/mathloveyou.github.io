/* =========================================================
   《偶然》卷二 · 第七章 概率为零（零测集与几乎必然）
   ---------------------------------------------------------
   幕表：
    1 key          叙事              比特币私钥被撞上（先猜 v2.null.key）
    2 zero         讲解              有理数的概率是 0（先猜 v2.null.rational）     → 卡 w7-null
      ＋ 长镜头「盖住有理数」插在 zero 之后（js/v2/films/f7-null.js）
    4 as           讲解              几乎必然（两节：缩成一点 · 例外的序列）       → 卡 w7-as
    5 tiny         讲解              极小与为零（终极问题：私钥 · top-k · 永远重复"的"）→ 卡 w7-tiny
    6 rio          应用 · 体育        三人并列银牌
    7 coincide     应用 · 社会        每天都在发生的奇迹（先猜 v2.null.daily）
    8 cantor       应用 · 数学        康托尔尘埃                                   → 卡 w7-cantor
    9 dartcenter   悖论              飞镖一定命中某一点
   10 noseven      趣题              没有 7 的数
   11 normalback   应用 · 数论        "几乎所有"
   12 precision    应用 · 计算机      浮点数里没有"零概率"
   13 measurezero  应用 · 物理学      理想化的边界
   14 ratproof     证明              两个证明：可数集与康托尔集
   15 fat          高观点            零测集可以很"大"，正测集可以很"稀"
   16 quiz         挑战（3 星）       概率为零（六题）
   17 milestone    收获              里程碑：a.s.
   色彩：测度 / [0, 1] / 理论 蓝，样本 / 模拟 / 读者的猜测 金，事件 A / 零测集 / 覆盖区间 朱，
         柱集 / 已知的前几位 绿，极限 / 累计和 紫。
   规格见 ouran/VOLUME2.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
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
  const tx = s => U.tex(s);
  const pct = (v, d) => PR.pct(v, d);
  const SUP = s => String(s).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const LOG2 = Math.log10(2);
  /** 由 log10 写成 "8.6×10⁻⁷⁸"（纯文本，读数用） */
  function sciL(l, d = 1) {
    if (l === -Infinity) return '0';
    let e = Math.floor(l), m = Math.pow(10, l - e);
    if (Number(m.toFixed(d)) >= 10) { m /= 10; e++; }
    if (e >= -3 && e <= 5) return U.fmt(Math.pow(10, l), Math.max(0, d - e + 1));
    return U.fmt(m, d, { fixed: true }) + '×10' + SUP(e);
  }
  const sciTxt = (x, d = 1) => (x === 0 ? '0' : sciL(Math.log10(x), d));
  /** 由 log10 写成 TeX */
  function sciTexL(l, d = 1) {
    let e = Math.floor(l), m = Math.pow(10, l - e);
    if (Number(m.toFixed(d)) >= 10) { m /= 10; e++; }
    return U.fmt(m, d, { fixed: true }) + '\\times10^{' + e + '}';
  }
  /** [0,1] 上若干区间的并集长度 */
  function unionLen(iv) {
    const a = iv.map(([x, y]) => [Math.max(0, x), Math.min(1, y)]).filter(([x, y]) => y > x).sort((u, v) => u[0] - v[0]);
    let s = 0, cs = -1, ce = -1;
    a.forEach(([x, y]) => { if (x > ce) { if (ce > cs) s += ce - cs; cs = x; ce = y; } else if (y > ce) ce = y; });
    if (ce > cs) s += ce - cs;
    return s;
  }
  /** 康托尔集式的构造：kind 'cantor'（挖中间三分之一）或 'fat'（第 i 层挖中间 4^{-i}） */
  function levels(kind, n) {
    let segs = [[0, 1]];
    for (let i = 1; i <= n; i++) {
      const out = [];
      segs.forEach(([a, b]) => {
        const len = b - a, cut = kind === 'fat' ? Math.pow(4, -i) : len / 3, m = (a + b) / 2;
        out.push([a, m - cut / 2], [m + cut / 2, b]);
      });
      segs = out;
    }
    return segs;
  }
  /** x 是否留在康托尔集的第 n 层（三进制前 n 位不出现 1；端点按 0、2 的写法算） */
  function inCantor(x, n) {
    let y = x;
    for (let i = 0; i < n; i++) {
      y *= 3;
      let d = Math.floor(y);
      if (d >= 3) d = 2;
      if (d === 1) return y - 1 < 1e-12;   // 恰好是 0.1₃ = 0.0222…₃ 时仍在集合里
      y -= d;
    }
    return true;
  }
  /** 把若干层的线段画成一行一行（世界坐标：x∈[0,1]，从 y0 往下排，行距 dy） */
  function drawLevels(p, kind, n, o) {
    const c = C(), rows = [];
    const maxRows = o.maxRows || 7;
    for (let i = 0; i <= Math.min(n, maxRows - 1); i++) rows.push(i);
    if (n > maxRows - 1) rows[rows.length - 1] = n;
    rows.forEach((lv, j) => {
      const y = o.y0 - j * o.dy, segs = levels(kind, lv);
      const col = lv === n ? (o.color || c.blue) : Theme.a(o.color || c.blue, 0.45);
      p.px(g => {
        g.fillStyle = col;
        const h = Math.max(3, Math.abs(p.sy(o.h || 0.04)));
        segs.forEach(([a, b]) => { const x0 = p.X(a), x1 = p.X(b); g.fillRect(x0, p.Y(y) - h / 2, Math.max(0.8, x1 - x0), h); });
      });
      if (o.labels !== false) p.label('n = ' + lv, -0.015, y, { size: 10.5, color: c.muted, align: 'right', mono: true });
    });
  }

  Book.card({ id: 'w7-null', chapter: 'null', name: '零测集', formula: 'N\\subseteq\\bigcup_k I_k,\\quad \\sum_k|I_k|<\\varepsilon', desc: '对任意 $\\varepsilon>0$，都能用可数多个区间盖住、总长小于 $\\varepsilon$ 的集合，测度为 0。可数集都是零测集：往 [0, 1] 里随机取数，取到有理数的概率恰好是 0。' });
  Book.card({ id: 'w7-as', chapter: 'null', name: '几乎必然', formula: 'P(A)=1\\iff P(A^c)=0', desc: '"几乎必然"（a.s.）：例外的结果存在，只是合起来概率为 0。概率为 0 不等于不可能（空集），概率为 1 不等于一定（全集）。$X=Y$ a.s. 指 $P(X\\ne Y)=0$。' });
  Book.card({ id: 'w7-tiny', chapter: 'null', name: '"极小"≠"为零"', formula: '2^{-256}>0,\\quad P_{\\text{top-}5}(\\text{体}\\mid\\text{三})=0', desc: '有限样本空间里的极小正数，试无穷次就以概率 1 发生；截断让概率恰好为 0，试多少次都不发生；无穷样本空间里每一条输出的概率都是 0，却都在样本空间里。' });
  Book.card({ id: 'w7-cantor', chapter: 'null', name: '康托尔集', formula: 'C=\\bigcap_n C_n,\\quad |C_n|=\\left(\\tfrac23\\right)^n\\to0', desc: '不断挖掉中间三分之一。剩下的点（三进制只用 0 和 2）与无穷 0/1 序列一一对应，不可数；长度却是 0。零测集不一定"少"。' });

  if (!document.getElementById('css-w7-null')) {
    document.head.appendChild(el('style', { id: 'css-w7-null', text: [
      '.w7-big { font: 500 13px/1.55 var(--mono); word-break: break-all; color: var(--blue); padding: .2em 0 .2em 12px; border-left: 2px solid var(--blue); }',
      '.w7-q .num-input { margin: .2em 0 .4em; }',
    ].join('\n') }));
  }

  Book.chapter({
    id: "null",
    title: "概率为零",
    subtitle: "零测集与几乎必然",
    blurb: "概率为 0 不等于不可能，概率为 1 不等于一定。",
    question: "比特币私钥有 $2^{256}$ 种。别人随机生成一个，正好撞上你的——**概率是 0 吗？**",
    outro: "\"极小\"与\"恰为零\"是两回事。终章，我们把全部工具合在一起。",
    scenes: [
      /* ================= 1 叙事：比特币私钥被撞上 ================= */
      {
        id: 'key', kind: 'story', title: '比特币私钥被撞上',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S256 = (2n ** 256n).toString();
          U.paras(text, [
            '比特币的私钥是一个 256 位的二进制数，相当于抛 256 次硬币。谁握有私钥，谁就能动用对应地址里的币；钱包软件生成私钥，本质上就是随机抽一个。',
            '一共有 $2^{256}$ 种。精确地写出来，是一个 ' + S256.length + ' 位数：',
          ]);
          text.appendChild(el('div', { class: 'w7-big', text: PR.big(S256) }));
          U.paras(text, ['严格说，私钥还要小于比特币所用椭圆曲线的阶 $n$；$n$ 比 $2^{256}$ 略小，这点差别在这里可以忽略。']);
          guessThen(text, ctx, {
            id: 'v2.null.key',
            label: '另一个人也随机生成了一个私钥，和你的一模一样。这件事的概率是：',
            choices: [{ label: '恰好是 0', value: 0 }, { label: '极小，但不是 0', value: 1 }], truth: 1,
          }, v => [
            W.callout(null, { kind: 'key', title: v === 1 ? '对：不是 0' : '不是 0', text: '每个私钥被抽中的概率都是 $2^{-256}\\approx' + sciTexL(-256 * LOG2) + '$。样本空间是**有限**的，每个结果都分到一份正的概率：撞上是**可能**的，只是谁也等不到。' }),
            P('右图让全世界一起撞：速度、时间都往大里调，概率仍然小得看不见。可"小得看不见"不是 0。这一章要把两件事分清，还要认识另一种"0"：概率恰好是 0，却仍然可能发生。'),
          ]);

          let lr = 18, ly = 3;
          const SEC = 3.156e7, AGE = 1.38e10;
          const la = -256 * LOG2, lotto = Math.log10(1 / 17721088);
          const logP = () => Math.min(0, lr + ly + Math.log10(SEC) + la);   // N·2^{-256}；N 远小于 2^{256}，1−(1−2^{-256})^N ≈ N·2^{-256}
          const F = W.figure(fig, { title: '一直撞下去', legend: [['accent', '你设定的撞法'], ['blue', '对照']] });
          const p = new Plot(F.body, {
            xmin: -86, xmax: 3, ymin: -1.1, ymax: 3.3, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let t = -80; t <= 0; t += 10) {
                p.seg(t, -0.05, t, 3.0, { color: Theme.a('ink2', t === 0 ? 0.5 : 0.14), width: 1, glow: false });
                p.label(t === 0 ? '1' : '10' + SUP(t), t, -0.4, { size: 11, color: c.muted, align: 'center', num: true });
              }
              p.label('概率（对数刻度：每格乘 10¹⁰）', -80, -0.85, { size: 10.5, color: c.muted });
              const rows = [
                [2.45, la, '抽一次，撞上你的私钥', c.blue],
                [1.55, lotto, '买一注双色球，中一等奖', c.blue],
                [0.65, logP(), '按右边的设定一直撞', c.accent],
              ];
              rows.forEach(([y, l, lab, col]) => {
                p.rect(-80, y - 0.22, l + 80, 0.44, { fill: Theme.a(col, 0.35), color: col, width: 1.4, glow: false });
                p.dot(l, y, { r: 4, color: col, ring: 0 });
                p.label(lab, -79, y + 0.42, { size: 11.5, color: c.ink2 });
                p.label(sciL(l), l, y, l > -14 ? { size: 11, mono: true, color: col, dx: -10, align: 'right', bg: true } : { size: 11, mono: true, color: col, dx: 8, bg: true });
              });
            },
          });
          const sR = W.slider({ label: '每秒尝试', min: 0, max: 24, step: 1, value: lr, fmt: v => tx('10^{' + v + '}') + ' 次', onInput: v => { lr = v; upd(); } });
          const sY = W.slider({ label: '一直撞', min: 0, max: Math.log10(AGE), step: 0.01, value: ly, fmt: v => (Math.pow(10, v) < 1e4 ? U.fmt(Math.pow(10, v), 0) + ' 年' : v > Math.log10(AGE) - 0.01 ? '宇宙年龄' : sciL(v) + ' 年'), onInput: v => { ly = v; upd(); } });
          F.controls.append(sR, sY);
          F.setCaption('速度与时间都可以随意设定（宇宙年龄按 138 亿年）。双色球一等奖是 $\\binom{33}{6}\\times16$ 分之一（卷一第二章）。');
          const ro = W.readouts(fig);
          const rN = W.readout('一共试了', { parent: ro });
          const rP = W.readout('撞上的概率', { parent: ro, color: 'accent' });
          const rZ = W.readout('是 0 吗', { parent: ro });
          function upd() {
            rN.set(sciL(lr + ly + Math.log10(SEC)) + ' 次');
            rP.set('≈ ' + sciL(logP()));
            rZ.set('不是：大于 0');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：有理数的概率是 0 ================= */
      {
        id: 'zero', kind: 'lesson', title: '有理数的概率是 0',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '有理数处处都有，任何一小段里都有无穷多个；可往 [0, 1] 里随机取一个数，取到有理数的概率恰好是 0。要说清这件事，得先会量"一堆点有多长"。' });
          guessThen(text, ctx, {
            id: 'v2.null.rational',
            label: '在 [0, 1] 里均匀地随机取一个数。它是有理数（能写成分数）的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => pct(v), truth: 0,
          }, () => [P('答案是 **0**：不是"很小"，而是恰好等于 0。下面用一串越来越短的区间把全部有理数盖住，来说明为什么。')]);
          U.paras(text, [
            '先看单独一个点，比如 $\\tfrac13$。它落在区间 $[\\tfrac13-\\delta,\\tfrac13+\\delta]$ 里，这段长 $2\\delta$，所以 $P(\\{\\tfrac13\\})\\le2\\delta$。$\\delta$ 要多小有多小，这个概率只能是 0。',
            '再看全部有理数。第一章说过它们能排成一列 $q_1,q_2,q_3,\\dots$。给第 $k$ 个盖一段长 $\\varepsilon/2^k$ 的{a|区间}：总长不超过 $\\tfrac\\varepsilon2+\\tfrac\\varepsilon4+\\cdots=\\varepsilon$。',
          ]);
          W.keybox(text, {
            title: '零测集',
            tex: 'N\\text{ 是零测集}\\iff\\forall\\varepsilon>0,\\ \\exists\\text{ 区间 }I_1,I_2,\\dots:\\ N\\subseteq\\bigcup_k I_k,\\ \\sum_k|I_k|<\\varepsilon',
            note: '可数集都是零测集。也可以直接用可数可加：$P(\\mathbb Q\\cap[0,1])=\\sum_k P(\\{q_k\\})=\\sum_k0=0$。',
          });
          U.paras(text, [
            '右图把 $\\varepsilon$ 往小里拖：{a|朱色区间}一起变短，总长一直在 $\\varepsilon$ 以下，可每个有理数仍然被盖着。随机取的{s|金点}，落进覆盖的频率也不超过 $\\varepsilon$。',
            '所以 $P(\\text{取到有理数})\\le\\varepsilon$ 对每个 $\\varepsilon>0$ 都成立：它是 0。有理数"处处都有"，在长度的意义下却一点也不占。',
          ]);

          const R = PR2.rationals(400);
          let eps = 0.2, N = 60, r = PR.rng(707), thrown = 0, inside = 0, recent = [];
          const cover = () => R.slice(0, N).map((q, k) => { const len = eps / Math.pow(2, k + 1); return [q.x - len / 2, q.x + len / 2]; });
          let IV = cover();
          const inCover = x => IV.some(([a, b]) => x >= a && x <= b);
          const Z0 = 0.3, ZS = 10;                    // 放大镜：[0.3, 0.4] 放大 10 倍
          const F = W.figure(fig, { title: '盖住有理数', legend: [['accent', '覆盖区间'], ['gold', '随机取的数'], ['blue', '[0, 1]']] });
          const p = new Plot(F.body, {
            xmin: -0.05, xmax: 1.05, ymin: -0.42, ymax: 1.0, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), Y1 = 0.62, Y2 = 0.02;
              p.seg(0, Y1, 1, Y1, { color: c.blue, width: 2 });
              PR2.coverRationals(p, eps, N, { y: Y1, h: 0.17, color: c.accent, alpha: 0.42 });
              R.slice(0, N).forEach(q => p.seg(q.x, Y1 - 0.035, q.x, Y1 + 0.035, { color: Theme.a('ink', 0.55), width: 1, glow: false }));
              p.label('0', 0, Y1, { size: 11, color: c.muted, dy: 18, align: 'center' });
              p.label('1', 1, Y1, { size: 11, color: c.muted, dy: 18, align: 'center' });
              recent.forEach(([x, hit], i) => p.dot(x, Y1 + 0.2 + 0.012 * (i % 6), { r: 2.6, color: hit ? c.accent : c.gold, ring: 0, glow: false }));
              // 放大镜
              p.rect(Z0, Y1 - 0.1, 0.1, 0.2, { color: Theme.a('ink2', 0.6), width: 1, dash: [3, 3], glow: false });
              p.seg(Z0, Y1 - 0.1, 0, Y2 + 0.1, { color: Theme.a('ink2', 0.3), width: 1, dash: [3, 3], glow: false });
              p.seg(Z0 + 0.1, Y1 - 0.1, 1, Y2 + 0.1, { color: Theme.a('ink2', 0.3), width: 1, dash: [3, 3], glow: false });
              p.seg(0, Y2, 1, Y2, { color: c.blue, width: 2 });
              const zx = x => (x - Z0) * ZS;
              IV.forEach(([a, b], k) => {
                if (b < Z0 || a > Z0 + 0.1) return;
                const A0 = Math.max(0, zx(a)), B0 = Math.min(1, zx(b));
                p.rect(A0, Y2 - 0.085, Math.max(B0 - A0, 0.002), 0.17, { fill: Theme.a('accent', 0.42), stroke: false });
              });
              R.slice(0, N).forEach(q => { if (q.x >= Z0 && q.x <= Z0 + 0.1) { p.seg(zx(q.x), Y2 - 0.035, zx(q.x), Y2 + 0.035, { color: Theme.a('ink', 0.7), width: 1, glow: false }); if (q.q <= 12) p.label(q.p + '/' + q.q, zx(q.x), Y2, { size: 10, mono: true, color: c.ink2, dy: -20, align: 'center' }); } });
              p.label('放大 10 倍：[0.3, 0.4]', 0, Y2 - 0.25, { size: 10.5, color: c.muted });
            },
          });
          const sE = W.slider({ label: '$\\varepsilon$', min: 0.001, max: 1, log: true, value: eps, fmt: v => U.fmt(v, v < 0.01 ? 4 : 3), onInput: v => { eps = v; reset(); if (eps < 0.02) ctx.award('w7-null'); } });
          const sN = W.slider({ label: '盖住前 $N$ 个', min: 2, max: 400, step: 1, value: N, onInput: v => { N = Math.round(v); reset(); } });
          F.controls.append(sE, sN);
          PR.simPanel(F.controls, {
            verb: '取', steps: [1, 100, 10000],
            onStep: m => { for (let i = 0; i < m; i++) { const x = r(), h = inCover(x); thrown++; if (h) inside++; recent.push([x, h]); if (recent.length > 60) recent.shift(); } upd(); },
            onReset: () => { r = PR.rng(PR.seed()); reset(); },
          });
          F.setCaption('有理数按分母从小到大排（0、1、1/2、1/3、2/3、1/4……），第 $k$ 个盖长 $\\varepsilon/2^k$ 的区间。区间多半互相重叠，并集比总长还短。');
          const ro = W.readouts(fig);
          const rS = W.readout('区间总长', { parent: ro, color: 'violet' });
          const rU = W.readout('并集的长度', { parent: ro, color: 'accent' });
          const rF = W.readout('金点落进覆盖', { parent: ro, color: 'gold' });
          const rE = W.readout('上限 $\\varepsilon$', { parent: ro });
          function reset() { IV = cover(); thrown = 0; inside = 0; recent = []; upd(); }
          function upd() {
            rS.set(U.fmt(eps * (1 - Math.pow(2, -N)), 4));
            rU.set(U.fmt(unionLen(IV), 4));
            rF.set(thrown ? pct(inside / thrown, 2) + '（' + PR.big(thrown) + ' 个）' : '—');
            rE.set(U.fmt(eps, 4));
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：几乎必然 ================= */
      {
        id: 'as', kind: 'lesson', title: '几乎必然',
        render(body, ctx) {
          /* ---- 第一节：缩成一点 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '"概率为 1"听上去就是"一定"。可在无穷样本空间里，两者分开了：需要一个词，专门说"例外存在，只是概率为 0"。' });
          U.paras(s1.text, [
            '抛无穷次硬币，正面记 1、反面记 0。第一章说过，每条序列对应 [0, 1] 里的一个点：{s|"永远是正面"}对应二进制的 $(0.111\\ldots)_2=1$。没有任何规则禁止它，它就在样本空间里。',
            '它的概率呢？它包含在{b|"前 $n$ 次都是正面"}里，后者的概率是 $2^{-n}$，在线段上是一段长 $2^{-n}$ 的区间。对每个 $n$ 都有 $P\\le2^{-n}$，所以 $P=0$。任何一条具体的序列都是这样。',
          ]);
          W.keybox(s1.text, {
            title: '几乎必然',
            tex: 'P(A)=1\\iff P(A^c)=0:\\quad A\\text{ 几乎必然发生（a.s.）}',
            note: '"不可能事件"是空集 $\\varnothing$，概率当然是 0；可概率为 0 的事件不一定是空集。同样，概率为 1 的事件不一定是全集 $\\Omega$。',
          });
          U.paras(s1.text, ['右图选一条序列、拖动 $n$：{b|绿色区间}一路缩短，最后只剩那一个点。放大镜把区间保持同样大小，你能看到它一直在缩。']);

          const SEQ = {
            heads: { label: '永远正面', d: () => 1, x: 1, name: '1' },
            alt: { label: '正反交替', d: i => (i % 2 === 0 ? 1 : 0), x: 2 / 3, name: '2/3' },
            third: { label: '反正交替', d: i => i % 2, x: 1 / 3, name: '1/3' },
          };
          let sk = 'heads', n = 3;
          const prefix = () => U.range(n).map(i => SEQ[sk].d(i));
          const F = W.figure(s1.fig, { title: '一条序列 = 一个点', legend: [['green', '前 n 次如此'], ['accent', '这一条序列']] });
          const p = new Plot(F.body, {
            xmin: -0.06, xmax: 1.06, ymin: -0.35, ymax: 1.0, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), Y1 = 0.62, Y2 = 0.05, S = SEQ[sk];
              p.seg(0, Y1, 1, Y1, { color: c.blue, width: 2 });
              const [a, b] = n ? PR2.cylinder(p, prefix(), 2, { y: Y1, h: 0.16, color: c.green }) : [0, 1];
              if (!n) p.rect(0, Y1 - 0.08, 1, 0.16, { fill: Theme.a('green', 0.35), color: c.green, width: 1.6, glow: false });
              p.dot(S.x, Y1, { r: 5, color: c.accent });
              p.label('0', 0, Y1, { size: 11, color: c.muted, dy: 18, align: 'center' });
              p.label('1', 1, Y1, { size: 11, color: c.muted, dy: 18, align: 'center' });
              const word = prefix().map(v => (v ? '正' : '反')).join('');
              p.label(n ? '前 ' + n + ' 次：' + (word.length > 20 ? word.slice(0, 20) + '…' : word) : '还没抛', 0, 0.93, { size: 12, color: c.green });
              // 放大镜：区间总占中间三分之一
              const w = (b - a) * 3, lo = (a + b) / 2 - w / 2, zx = x => (x - lo) / w;
              p.seg(0, Y2, 1, Y2, { color: Theme.a('blue', 0.7), width: 1.6 });
              p.rect(zx(a), Y2 - 0.08, zx(b) - zx(a), 0.16, { fill: Theme.a('green', 0.35), color: c.green, width: 1.6, glow: false });
              p.dot(zx(S.x), Y2, { r: 5, color: c.accent });
              p.label('放大 ' + (n ? '2' + SUP(n) : '1') + ' 倍', 0, Y2 - 0.22, { size: 10.5, color: c.muted });
              p.label('长 2' + SUP(-n), 0.5, Y2 + 0.08, { size: 11, mono: true, color: c.green, dy: -10, align: 'center' });
            },
          });
          const seg = W.seg(Object.keys(SEQ).map(k => ({ label: SEQ[k].label, value: k })), { value: sk, onChange: v => { sk = v; upd(); } });
          const sl = W.slider({ label: '$n$', min: 0, max: 40, step: 1, value: n, onInput: v => { n = Math.round(v); upd(); if (n >= 20) ctx.award('w7-as'); } });
          F.controls.append(seg, sl);
          F.setCaption('三条序列分别对应 1、2/3、1/3（二进制 0.111…、0.1010…、0.0101…）。');
          const ro = W.readouts(s1.fig);
          const r1 = W.readout('$P(\\text{前 }n\\text{ 次如此})$', { parent: ro, color: 'green' });
          const r2 = W.readout('这条序列的概率', { parent: ro, color: 'accent' });
          function upd() { r1.set(tx('2^{-' + n + '}') + ' ≈ ' + sciTxt(Math.pow(2, -n), 2)); r2.set('0（因为 ≤ ' + sciTxt(Math.pow(2, -n), 2) + '）'); p.request(); }
          upd();

          /* ---- 第二节：例外的序列 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '反过来看一个概率为 1 的事件：{s|"正面的频率趋于 $\\tfrac12$"}（博雷尔 1909；强大数定律留到卷五）。随机抛出的序列，频率都往 $\\tfrac12$ 靠。',
            '可"永远正面"、"正反反正反反……"也是合法的结果，它们的频率趋于 1 和 $\\tfrac13$。这样的例外有无穷多条，甚至不可数，合起来概率仍是 0。所以只能说：频率**几乎必然**趋于 $\\tfrac12$。',
          ]);
          W.keybox(s2.text, {
            title: '几乎处处相等',
            tex: 'X=Y\\ \\text{a.s.}\\iff P(X\\ne Y)=0',
            note: '例：$X$ = 第一次出现正面是第几次。"永远反面"时 $X$ 没有定义，可以随便补一个值；补什么都只改动一个零概率事件，分布不变。',
          });
          const M = 12, LEN = 5000;
          let seed = 1909;
          let paths = [];
          const gen = () => { const r = PR.rng(seed); paths = U.range(M).map(() => { let h = 0; const ys = new Float32Array(LEN); for (let i = 0; i < LEN; i++) { h += r() < 0.5 ? 1 : 0; ys[i] = h / (i + 1); } return ys; }); };
          gen();
          const allH = new Float32Array(LEN).fill(1);
          const p3 = new Float32Array(LEN); { let h = 0; for (let i = 0; i < LEN; i++) { if (i % 3 === 0) h++; p3[i] = h / (i + 1); } }
          const F2 = W.figure(s2.fig, { title: '正面的频率', legend: [['gold', '随机抛出的序列'], ['accent', '刻意写下的序列'], ['blue', '1/2']] });
          const q = new Plot(F2.body, {
            xmin: 0, xmax: Math.log10(LEN), ymin: -0.04, ymax: 1.08, height: 280, grid: true, xlabel: 'n', ylabel: '', xstep: 1, ystep: 0.25,
            xfmt: v => U.fmt(Math.pow(10, v), 0), yfmt: v => U.fmt(v, 2),
            draw(q) {
              const c = C();
              q.hline(0.5, { color: c.blue, width: 1.6, dash: [6, 4] });
              paths.forEach(ys => PR.running(q, ys, { log: true, color: Theme.a('gold', 0.75), width: 1.4 }));
              PR.running(q, allH, { log: true, color: c.accent, width: 2 });
              PR.running(q, p3, { log: true, color: c.accent, width: 2 });
              q.label('永远正面', 0.15, 1, { size: 11, color: c.accent, dy: -10 });
              q.label('正反反正反反……', Math.log10(LEN) - 0.05, 1 / 3, { size: 11, color: c.accent, dy: -12, align: 'right', bg: true });
            },
          });
          F2.controls.append(W.btn('再抛一组', () => { seed = PR.seed(); gen(); upd2(); ctx.award('w7-as'); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F2.setCaption('横轴是对数刻度。每条金线都是一次真正的模拟（' + M + ' 条，各抛 ' + PR.big(LEN) + ' 次）。');
          const ro2 = W.readouts(s2.fig);
          const rD = W.readout('金线离 1/2 最远（最后）', { parent: ro2, color: 'gold' });
          const rH = W.readout('两条朱线的频率', { parent: ro2, color: 'accent' });
          function upd2() { rD.set(U.fmt(Math.max(...paths.map(ys => Math.abs(ys[LEN - 1] - 0.5))), 3)); rH.set('1 与 ' + U.fmt(p3[LEN - 1], 3)); q.request(); }
          upd2();
        },
      },

      /* ================= 5 讲解：极小与为零 ================= */
      {
        id: 'tiny', kind: 'lesson', title: '极小与为零',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const LM = PR2.toyLM;
          W.why(text, { text: '"小到可以忽略"和"等于 0"，数学上是两回事。混为一谈，就会把"迟早"说成"永不"，或把"永不"说成"迟早"。' });
          U.paras(text, [
            '把本章遇到的三种"几乎不会"并排放（右图，对数刻度）：',
            '**一、私钥碰撞**：有限样本空间里的极小正数 $2^{-256}$。一直试下去，$n$ 次都没撞上的概率 $(1-2^{-256})^n\\to0$：**迟早**会撞上，以概率 1，只是要等的次数远远超出宇宙的寿命。',
            '**二、top-k 截断**：玩具模型（示意）只在概率最高的 5 个字里抽时，"三"后面接"体"的概率**恰好是 0**。不是小，是没有。永远写下去也不会出现：$P(\\text{某处出现})\\le\\sum_kP(\\text{从第 }k\\text{ 个字起是三体})=\\sum_k0=0$。',
            '**三、永远重复"的"**：温度采样时每一步写"的"的概率都是正的，可连续 $n$ 个"的"的概率随 $n$ 趋于 0。无穷长的"的的的……"是样本空间里的一个点，概率为 0，却不是不可能：每一步都允许。',
          ]);
          W.keybox(text, {
            title: '三种"几乎不会"',
            tex: '\\begin{aligned}&\\text{极小：}&&2^{-256}>0&&\\text{试无穷次：概率 1}\\\\&\\text{截断：}&&P(\\text{体}\\mid\\text{三})=0&&\\text{试无穷次：仍是 0}\\\\&\\text{无穷：}&&\\textstyle\\lim_n p^n=0&&\\text{在 }\\Omega\\text{ 里，概率 0}\\end{aligned}',
            note: '正概率的事一再重复，几乎必然发生；零概率的事，可数多次合起来还是 0。',
          });
          W.quiz(text, {
            q: '温度采样（$T=1$，不截断）时，让玩具模型永远写下去。每一条具体的无穷输出概率都是 0。那么"某处写出三体"的概率是：',
            options: ['$0$', '$1$', '介于两者之间'], answer: 1, cols: 3,
            explain: '每一段写出"三体"的条件概率都有正的下界（第四、五章），所以概率是 1。单条输出的概率为 0，不妨碍这个事件的概率为 1。',
            onResult: () => ctx.award('w7-tiny'),
          });
          U.paras(text, ['**终极问题**：同一个模型，换一种采样方式，也就是换一个概率测度，"三体"就从"概率 1"变成"恰好为 0"。这正是终章要回答的。']);

          let topk = 0, n = 40;
          const la = -256 * LOG2;
          const lb = () => { const v = LM.condProb('三体', { T: 1, topK: topk }, -1); return v > 0 ? Math.log10(v) : -Infinity; };
          const d = LM.idx('的'), l0 = Math.log10(LM.probs(-1)[d]), l1 = Math.log10(LM.probs(d)[d]);
          const lc = () => l0 + (n - 1) * l1;         // 用对数累加，避免下溢
          const X0 = -400;
          const F = W.figure(fig, { title: '三种"几乎不会"（对数刻度）', legend: [['blue', '极小的正数'], ['accent', '恰好为 0'], ['violet', '→ 0']] });
          const p = new Plot(F.body, {
            xmin: X0 - 24, xmax: 16, ymin: -1.1, ymax: 3.4, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let t = X0; t <= 0; t += 100) {
                p.seg(t, -0.05, t, 3.05, { color: Theme.a('ink2', t === 0 ? 0.5 : 0.14), width: 1, glow: false });
                p.label(t === 0 ? '1' : '10' + SUP(t), t, -0.4, { size: 11, color: c.muted, align: 'center', num: true });
              }
              const bar = (y, l, col, lab) => {
                p.label(lab, X0 + 2, y + 0.43, { size: 11.5, color: c.ink2 });
                if (l === -Infinity) {
                  p.rect(X0, y - 0.2, -X0, 0.4, { fill: Theme.a('accent', 0.08), color: Theme.a('accent', 0.5), width: 1, dash: [4, 4], glow: false });
                  p.arrow(-40, y, X0 - 18, y, { color: c.accent, width: 2 });
                  p.label('恰好为 0（−∞）', -46, y, { size: 11.5, color: c.accent, align: 'right', bg: true, dy: -1 });
                  return;
                }
                const L0 = Math.max(X0, l);
                p.rect(X0, y - 0.2, L0 - X0, 0.4, { fill: Theme.a(col, 0.35), color: col, width: 1.4, glow: false });
                if (l < X0) p.arrow(X0 + 30, y, X0 - 18, y, { color: col, width: 2 });
                if (L0 > -70) p.label(sciL(l), L0, y, { size: 11, mono: true, color: col, dx: -8, align: 'right', bg: true });
                else p.label(sciL(l), Math.max(L0, X0 + 40), y, { size: 11, mono: true, color: col, dx: 8, bg: true });
              };
              bar(2.5, la, c.blue, '一、随机抽一次，撞上你的私钥');
              bar(1.55, lb(), c.blue, topk ? '二、top-5：开头两个字写出"三体"' : '二、温度采样：开头两个字写出"三体"');
              bar(0.6, lc(), c.violet, '三、开头 ' + n + ' 个字全是"的"');
            },
          });
          const seg = W.seg([{ label: '温度采样', value: 0 }, { label: 'top-5 截断', value: 5 }], { value: topk, onChange: v => { topk = v; if (v) ctx.award('w7-tiny'); upd(); } });
          const sn = W.slider({ label: '"的"的个数 $n$', min: 1, max: 200, step: 1, value: n, onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(seg, sn);
          F.setCaption('第二行是玩具模型从开头写出"三体"的概率；第三行始终按温度采样（$T=1$）。每格乘 $10^{100}$。');
          const ro = W.readouts(fig);
          const ra = W.readout('私钥', { parent: ro, color: 'blue' });
          const rb = W.readout('$P(\\text{体}\\mid\\text{三})$', { parent: ro, color: topk ? 'accent' : 'blue' });
          const rc = W.readout('$n$ 个"的"', { parent: ro, color: 'violet' });
          function upd() {
            ra.set(sciL(la));
            const pb = LM.probs(LM.idx('三'), { T: 1, topK: topk })[LM.idx('体')];
            rb.set(pb > 0 ? U.fmt(pb, 4) : '恰好 0');
            rb.className = 'readout c-' + (pb > 0 ? 'blue' : 'accent');
            rc.set(sciL(lc()));
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用 · 体育：三人并列银牌 ================= */
      {
        id: 'rio', kind: 'world', tag: '体育', title: '三人并列银牌',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2016 年 8 月 12 日，里约奥运会男子 100 米蝶泳决赛。新加坡的斯库林（Joseph Schooling）以 50.39 秒的奥运会纪录夺冠。',
            '菲尔普斯（Michael Phelps）、勒克洛斯（Chad le Clos）、切赫（László Cseh）同为 **51.14 秒**，三人并列银牌——奥运会游泳史上第一次三人并列。',
            '可时间是连续的量。如果计时无限精确，三人成绩恰好相同的概率是 0：成绩若有密度，"$X=Y$"在平面上是一条线，面积为 0。并列，只是因为成绩取整到 0.01 秒：同一个 0.01 秒的格子，是一段正长度的区间。',
            '为什么不计到千分之一秒？1972 年慕尼黑奥运会 400 米个人混合泳，瑞典的拉松（Gunnar Larsson）以 4:31.981 对 4:31.983 胜过美国的麦基（Tim McKee），只差 0.002 秒。此后游泳成绩只计到百分之一秒。',
            '0.002 秒里，他们只游了约 ' + U.fmt(400 / 272 * 0.002 * 1000, 0) + ' 毫米（400 米 ÷ 272 秒 × 0.002 秒）。这么小的差别，已经说不清是游得快，还是泳道长度的细微差别。',
            '右图用一个示意模型：三位实力相同的选手，成绩各自服从均值 51.15 秒、标准差 0.12 秒的正态分布。换一换计时的精度，看并列有多常见。',
          ]);

          const MU = 51.15, SD = 0.12;
          const phi = x => Math.exp(-0.5 * Math.pow((x - MU) / SD, 2)) / (SD * Math.sqrt(2 * Math.PI));
          /** 取整到 h 时，三人并列与至少两人并列的精确概率（每格用辛普森公式积分） */
          function theory(h) {
            if (!h) return [0, 0];
            let s2 = 0, s3 = 0;
            for (let k = Math.floor((MU - 9 * SD) / h); k <= Math.ceil((MU + 9 * SD) / h); k++) {
              const a = (k - 0.5) * h, b = (k + 0.5) * h, pc = h / 6 * (phi(a) + 4 * phi(k * h) + phi(b));
              s2 += pc * pc; s3 += pc * pc * pc;
            }
            return [s3, 3 * s2 - 2 * s3];
          }
          let h = 0.01, th = theory(h), r = PR.rng(2016), races = 0, tie3 = 0, tie2 = 0, last = null;
          const cell = t => (h ? Math.round(t / h) : t);
          const show = t => (h ? U.fmt(cell(t) * h, Math.max(0, Math.round(-Math.log10(h))), { fixed: true }) : U.fmt(t, 6, { fixed: true }) + '…');
          const F = W.figure(fig, { title: '三位选手（示意模型）', legend: [['gold', '模拟'], ['blue', '理论'], ['accent', '并列']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: -0.15, ymax: 2.35, height: 310, axes: false, grid: false,
            draw(p) {
              const c = C();
              // 上：数轴与三位选手的成绩
              const T0 = 50.8, T1 = 51.5, X = t => 0.04 + 0.92 * (t - T0) / (T1 - T0), YL = 1.55;
              p.seg(X(T0), YL, X(T1), YL, { color: c.blue, width: 1.6 });
              if (h >= 0.01) for (let k = Math.ceil(T0 / h); k * h <= T1 + 1e-9; k++) {
                const big = Math.abs(k * h * 10 - Math.round(k * h * 10)) < 1e-6;
                p.seg(X((k + 0.5) * h), YL - (big ? 0.06 : 0.03), X((k + 0.5) * h), YL + (big ? 0.06 : 0.03), { color: Theme.a('ink2', big ? 0.6 : 0.3), width: 1, glow: false });
              }
              [50.8, 51, 51.2, 51.4].forEach(t => p.label(U.fmt(t, 1, { fixed: true }), X(t), YL - 0.2, { size: 10.5, num: true, color: c.muted, align: 'center' }));
              if (last) {
                const ids = last.map(cell);
                last.forEach((t, i) => {
                  const tied = ids.filter(v => v === ids[i]).length > 1;
                  const y = YL + 0.22 + 0.17 * i;
                  p.seg(X(t), YL, X(t), y, { color: Theme.a('gold', 0.4), width: 1, glow: false });
                  p.dot(X(Math.min(T1, Math.max(T0, t))), y, { r: 4.5, color: tied ? c.accent : c.gold, ring: 0 });
                  p.label(show(t), X(Math.min(T1, Math.max(T0, t))), y, { size: 11, mono: true, color: tied ? c.accent : c.ink2, dx: 9 });
                });
              }
              // 下：两组柱
              // 两组各用各的比例尺（三人并列比两人并列罕见得多）
              const fr3 = races ? tie3 / races : 0, fr2 = races ? tie2 / races : 0;
              [[0.3, th[0], fr3, '三人并列'], [0.7, th[1], fr2, '至少两人并列']].forEach(([x, t, f, lab]) => {
                const top = Math.max(t, f, 1e-12) * 1.25, S = 0.95 / top;
                PR.bars(p, { xs: [x], theory: [t * S], sample: races ? [f * S] : null, w: 0.22 });
                p.label(lab, x, -0.08, { size: 11, color: c.ink2, align: 'center' });
                p.label(t ? '理论 ' + sciTxt(t, 2) : '理论 0', x, 1.0, { size: 10.5, mono: true, color: c.blue, align: 'center', dy: 4 });
                if (races) p.label('模拟 ' + (f ? sciTxt(f, 2) : '0'), x, 1.0, { size: 10.5, mono: true, color: c.gold, align: 'center', dy: -10 });
              });
              if (!last) p.label('按"赛 1 次"开始', 0.5, YL + 0.4, { size: 12, color: c.muted, align: 'center' });
            },
          });
          const seg = W.seg([{ label: '0.1 秒', value: 0.1 }, { label: '0.01 秒', value: 0.01 }, { label: '0.001 秒', value: 0.001 }, { label: '不取整', value: 0 }], { value: h, onChange: v => { h = v; th = theory(h); races = tie2 = tie3 = 0; upd(); } });
          F.controls.append(seg);
          PR.simPanel(F.controls, {
            verb: '赛', steps: [1, 100, 100000],
            onStep: m => {
              for (let i = 0; i < m; i++) {
                const t = [MU + SD * r.normal(), MU + SD * r.normal(), MU + SD * r.normal()], c3 = t.map(cell);
                races++;
                if (c3[0] === c3[1] && c3[1] === c3[2]) tie3++;
                if (c3[0] === c3[1] || c3[1] === c3[2] || c3[0] === c3[2]) tie2++;
                last = t;
              }
              upd();
            },
            onReset: () => { r = PR.rng(PR.seed()); races = tie2 = tie3 = 0; last = null; upd(); },
          });
          F.setCaption('上：最近一场的三个成绩（按所选精度显示）。下：并列的频率与精确概率；柱高按比例缩放。"不取整"时理论值是 0。');
          const ro = W.readouts(fig);
          const rR = W.readout('已赛', { parent: ro });
          const r3 = W.readout('三人并列（模拟 / 理论）', { parent: ro, color: 'gold' });
          const r2 = W.readout('至少两人并列（理论）', { parent: ro, color: 'blue' });
          function upd() {
            rR.set(PR.big(races) + ' 场');
            r3.set((races ? sciTxt(tie3 / races, 2) : '—') + ' / ' + (th[0] ? sciTxt(th[0], 2) : '0'));
            r2.set(th[1] ? pct(th[1], 2) : '0');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 社会：每天都在发生的奇迹 ================= */
      {
        id: 'coincide', kind: 'world', tag: '社会', title: '每天都在发生的奇迹',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const POP = 1.4e9;
          U.paras(text, [
            '"百万分之一"听上去等于不会发生。可中国约有 14 亿人。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.null.daily',
            label: '假设每人每天遇上某件怪事的概率是百万分之一，彼此独立。14 亿人里，一天**平均**有多少人遇上？',
            min: 0, max: 3000, step: 10, value: 100, fmt: v => U.fmt(v, 0) + ' 人', truth: POP * 1e-6,
          }, () => [
            P('平均 $1.4\\times10^9\\times10^{-6}=1400$ 人。"一个都没有"的概率是 $(1-10^{-6})^{1.4\\times10^9}\\approx e^{-1400}$，约 $' + sciTexL(-1400 / Math.LN10) + '$：几乎必然有人遇上，而且是上千人。'),
          ]);
          U.paras(text, [
            '新闻里的许多"奇迹"就是这样来的：单看一个人极不可能，放到足够多的人、足够多的日子里，几乎必然有人遇上（第五章"真正的大数定律"）。',
            '数学家利特尔伍德（J. E. Littlewood）把"百万分之一"当作惊人巧合的门槛。后人据此总结出一个说法：每个人大约每月遇上一次"奇迹"——醒着时每秒经历一件事，每天 8 小时，35 天约一百万件。这个说法常被称为"利特尔伍德定律"。',
            '对照：如果概率**恰好**是 0，乘上多少人都是 0；就算有可数无穷多个人，$\\sum0=0$。"极小"会被人数放大，"零"不会。',
          ]);

          let k = 6, days = 1;
          const F = W.figure(fig, { title: '至少有一人遇上', legend: [['accent', '至少一人遇上的概率'], ['blue', '14 亿人']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 10.2, ymin: -0.08, ymax: 1.1, height: 280, grid: true, xlabel: '人数', ylabel: '', xstep: 1, ystep: 0.25,
            xfmt: v => (v === 0 ? '1' : '10' + SUP(v)), yfmt: v => Math.round(v * 100) + '%',
            draw(p) {
              const c = C(), pp = Math.pow(10, -k);
              const f = x => -Math.expm1(Math.pow(10, x) * days * Math.log1p(-pp));
              p.fn(f, { color: c.accent, width: 2.4 });
              const xp = Math.log10(POP);
              p.vline(xp, { color: c.blue, width: 1.4, dash: [5, 4] });
              p.dot(xp, f(xp), { r: 5, color: c.accent });
              p.label('14 亿', xp, 1.05, { size: 11, color: c.blue, align: 'center' });
            },
          });
          const sK = W.slider({ label: '每人每天的概率', min: 3, max: 14, step: 1, value: k, fmt: v => tx('10^{-' + v + '}'), onInput: v => { k = Math.round(v); upd(); } });
          const sD = W.slider({ label: '天数', min: 1, max: 365, step: 1, value: days, onInput: v => { days = Math.round(v); upd(); } });
          F.controls.append(sK, sD);
          F.setCaption('横轴是人数（对数刻度），曲线是 $1-(1-p)^{\\text{人数}\\times\\text{天数}}$。');
          const ro = W.readouts(fig);
          const rE = W.readout('平均遇上的人数', { parent: ro, color: 'gold' });
          const rA = W.readout('至少一人遇上', { parent: ro, color: 'accent' });
          const rL = W.readout('一个人 80 年里遇上', { parent: ro });
          const near1 = lq => { const a = -Math.expm1(lq * Math.LN10); return a < 1e-3 ? sciTxt(a, 2) : lq > -4 ? pct(a, 2) : '1 − ' + sciL(lq); };
          function upd() {
            const pp = Math.pow(10, -k);
            rE.set(sciL(Math.log10(POP * days * pp), 2) + ' 人');
            rA.set(near1(POP * days * Math.log1p(-pp) / Math.LN10));
            rL.set(near1(29220 * Math.log1p(-pp) / Math.LN10));
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 数学：康托尔尘埃 ================= */
      {
        id: 'cantor', kind: 'world', tag: '数学', title: '康托尔尘埃',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1883 年，康托尔描述了一个奇怪的集合：从 [0, 1] 去掉中间三分之一 $(\\tfrac13,\\tfrac23)$，剩下两段再各去掉中间三分之一，如此无穷次。剩下的点叫**康托尔集**。',
            '剩下的长度：每一层保留 $\\tfrac23$，第 $n$ 层后是 $(\\tfrac23)^n\\to0$。往 [0, 1] 里随机扔点，落进康托尔集的概率是 0。',
            '可剩下的点并不少。用三进制写，康托尔集恰好是小数里只用 0 和 2 的数，比如 $\\tfrac14=(0.0202\\ldots)_3$。把每个 2 换成 1，就得到全部的无穷 0/1 序列：和 [0, 1] 一样多，**不可数**。',
          ]);
          W.keybox(text, { title: '康托尔集', tex: 'C=\\bigcap_{n}C_n,\\qquad |C_n|=\\left(\\tfrac23\\right)^n\\to0', note: '不可数，长度却是 0：零测集不一定"少"。' });
          U.paras(text, ['右图拖动 $n$，再扔一些随机点：留下来的比例跟着 $(\\tfrac23)^n$ 走。{s|金色手柄}可以左右拖，读数给出它的三进制写法。']);

          let n = 4, hx = 0.25, r = PR.rng(1883), darts = [];
          const F = W.figure(fig, { title: '一层一层挖', legend: [['blue', '第 n 层剩下的'], ['gold', '留下的随机点'], ['accent', '被挖掉的']] });
          const p = new Plot(F.body, {
            xmin: -0.12, xmax: 1.04, ymin: -0.2, ymax: 1.12, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              drawLevels(p, 'cantor', n, { y0: 0.98, dy: 0.12, h: 0.04 });
              // 随机点
              const yD = 0.0;
              p.seg(0, yD, 1, yD, { color: Theme.a('ink2', 0.4), width: 1, glow: false });
              darts.slice(-400).forEach((x, i) => { const ok = inCantor(x, n); p.dot(x, yD + 0.025 + 0.012 * (i % 5), { r: ok ? 2.6 : 1.8, color: ok ? c.gold : Theme.a('accent', 0.45), ring: 0, glow: false }); });
              // 手柄所在
              p.seg(hx, -0.05, hx, 1.05, { color: Theme.a('gold', 0.45), width: 1, dash: [3, 3], glow: false });
            },
          });
          p.handle({ get: () => [hx, 1.05], color: 'gold', set: x => { hx = U.clamp(x, 0, 1); upd(); } });
          const sl = W.slider({ label: '层数 $n$', min: 0, max: 12, step: 1, value: n, onInput: v => { n = Math.round(v); if (n >= 8) ctx.award('w7-cantor'); upd(); } });
          F.controls.append(sl);
          PR.simPanel(F.controls, { verb: '扔', steps: [1, 100, 10000], onStep: m => { for (let i = 0; i < m; i++) darts.push(r()); upd(); }, onReset: () => { r = PR.rng(PR.seed()); darts = []; upd(); } });
          const ro = W.readouts(fig);
          const rK = W.readout('段数 · 每段长', { parent: ro });
          const rL = W.readout('剩下的长度', { parent: ro, color: 'blue' });
          const rF = W.readout('随机点留下', { parent: ro, color: 'gold' });
          const rT = W.readout('金色手柄的三进制', { parent: ro, color: 'gold' });
          function tern(x, m) { let y = x, s = '0.'; for (let i = 0; i < m; i++) { y *= 3; const d = Math.min(2, Math.floor(y + 1e-12)); s += d; y -= d; } return s + '…'; }
          function upd() {
            rK.set(PR.big(Math.pow(2, n)) + ' · ' + tx('3^{-' + n + '}'));
            rL.set(U.fmt(Math.pow(2 / 3, n), 4));
            rF.set(darts.length ? pct(darts.filter(x => inCantor(x, n)).length / darts.length, 1) + '（' + PR.big(darts.length) + ' 个）' : '—');
            rT.set(tern(hx, 8) + (inCantor(hx, n) ? '' : '（已被挖掉）'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 悖论：飞镖一定命中某一点 ================= */
      {
        id: 'dartcenter', kind: 'paradox', title: '飞镖一定命中某一点',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '向靶盘随机扔一支飞镖（示意：把飞镖尖当作一个点，均匀地落在圆盘里）。命中任何一个**事先指定**的点，概率都是 0：一个点没有面积。',
            '可飞镖总要落在某一点上。每一点的概率都是 0，加起来不该还是 0 吗？怎么会"必然命中某一点"？',
          ]);
          W.reveal(text, {
            label: '想好了，看解释',
            text: ['可数可加只管**可数**多个事件。圆盘上的点不可数（第一章），"把每一点的概率加起来"不是公理允许的运算，也就推不出矛盾：$P(\\Omega)=1$ 不等于 $\\sum_{\\omega}P(\\{\\omega\\})$。'],
            onReveal: () => more(ctx, text, [
              P('能加的只有可数多个：比如坐标都是有理数的点，可数多个，加起来仍是 0——飞镖落在这样的点上的概率是 0。'),
              P('换个角度看"命中这一点"：它包含在每一个以它为圆心的小圆里。半径 $r$ 的小圆，概率是面积比 $r^2/R^2$，随 $r\\to0$ 趋于 0。右图把小圆缩小试试。'),
            ]),
          });

          let cx = 0.3, cy = 0.2, rr = 0.25, r = PR.rng(301), xs = [], ys = [];
          const F = W.figure(fig, { title: '靶盘（半径 R = 1）', legend: [['gold', '飞镖'], ['accent', '小圆与圆心']] });
          const p = new Plot(F.body, {
            xmin: -1.12, xmax: 1.12, ymin: -1.12, ymax: 1.12, equal: true, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C();
              [1, 0.75, 0.5, 0.25].forEach((R, i) => p.circle(0, 0, R, { color: Theme.a('ink2', i ? 0.25 : 0.6), width: 1.2, glow: false }));
              p.circle(cx, cy, rr, { fill: Theme.a('accent', 0.22), color: c.accent, width: 1.6 });
              const n0 = Math.max(0, xs.length - 1500);
              for (let i = n0; i < xs.length - 1; i++) p.dot(xs[i], ys[i], { r: 1.8, color: Theme.a('gold', 0.7), ring: 0, glow: false });
              if (xs.length) {
                const i = xs.length - 1;
                p.dot(xs[i], ys[i], { r: 4.5, color: c.gold });
                p.label('(' + U.fmt(xs[i], 4, { fixed: true }) + ', ' + U.fmt(ys[i], 4, { fixed: true }) + ')', xs[i], ys[i], { size: 10.5, mono: true, color: c.gold, dx: 8, dy: -10, bg: true });
              }
            },
          });
          p.handle({ get: () => [cx, cy], color: 'accent', set: (x, y) => { const d = Math.hypot(x, y); const s = d > 0.95 ? 0.95 / d : 1; cx = x * s; cy = y * s; upd(); } });
          const sR = W.slider({ label: '小圆半径 $r$', min: 0.001, max: 0.5, log: true, value: rr, fmt: v => U.fmt(v, 3), onInput: v => { rr = v; upd(); } });
          F.controls.append(sR);
          PR.simPanel(F.controls, {
            verb: '扔', steps: [1, 100, 10000],
            onStep: m => { for (let i = 0; i < m; i++) { const R = Math.sqrt(r()), t = 2 * Math.PI * r(); xs.push(R * Math.cos(t)); ys.push(R * Math.sin(t)); } if (xs.length > 200000) { xs = xs.slice(-200000); ys = ys.slice(-200000); } upd(); },
            onReset: () => { r = PR.rng(PR.seed()); xs = []; ys = []; upd(); },
          });
          F.setCaption('拖动{a|朱点}移动小圆。每一支飞镖都落在某个确定的点上，可那个点事先被说中的概率是 0。');
          const ro = W.readouts(fig);
          const rN = W.readout('已扔', { parent: ro });
          const rH = W.readout('落进小圆（频率）', { parent: ro, color: 'gold' });
          const rT = W.readout('理论 $r^2/R^2$', { parent: ro, color: 'blue' });
          const rC = W.readout('恰好命中圆心', { parent: ro, color: 'accent' });
          function upd() {
            let hit = 0, exact = 0;
            for (let i = 0; i < xs.length; i++) { const d2 = (xs[i] - cx) * (xs[i] - cx) + (ys[i] - cy) * (ys[i] - cy); if (d2 <= rr * rr) hit++; if (d2 === 0) exact++; }
            rN.set(PR.big(xs.length) + ' 支');
            rH.set(xs.length ? pct(hit / xs.length, 2) : '—');
            rT.set(pct(rr * rr, 2));
            rC.set(exact + ' 次');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 趣题：没有 7 的数 ================= */
      {
        id: 'noseven', kind: 'puzzle', title: '没有 7 的数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '随机取 [0, 1] 中的一个数，写成十进制小数。它的小数里**一个 7 也没有**的概率是多少？',
            '0.5、$\\tfrac13=0.333\\ldots$、0.2024 都没有 7。这样的数有无穷多个，甚至不可数：每一位都可以从另外 9 个数字里挑。',
          ]);
          W.reveal(text, {
            text: ['前 $n$ 位都没有 7 的概率是 $(\\tfrac9{10})^n$：每一位 10 种等可能，各位互相独立。"永远没有 7"包含在每一个这样的事件里，所以它的概率 $\\le(\\tfrac9{10})^n\\to0$，恰好是 0。和康托尔集一样：不可数，测度 0。'],
            onReveal: () => more(ctx, text, [P('反过来，几乎所有数的小数里都有 7，而且有无穷多个（第五章）。把 7 换成任何一串数字，比如你的生日"0512"，结论不变。'), P('**终极问题**：温度采样下，"永远写不出三体"也是这样一个事件：里面有不可数多条输出，一条也不少，可概率是 0。')]),
          });

          const D = 60;
          let n = 10, r = PR.rng(7), nums = [];
          const F = W.figure(fig, { title: '随机的小数', legend: [['gold', '模拟'], ['blue', '理论 (9/10)ⁿ'], ['accent', '数字 7']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C();
              // 上：最近 6 个数
              const show = Math.min(n, 26);
              nums.slice(-6).forEach((d, j) => {
                const y = 0.95 - j * 0.062;
                let x = 0.02;
                p.label('0.', x, y, { size: 12, mono: true, color: c.ink2 });
                x += 0.035;
                for (let i = 0; i < show; i++) { p.label(String(d[i]), x, y, { size: 12, mono: true, color: d[i] === 7 ? c.accent : c.ink2, weight: d[i] === 7 ? '700' : '500' }); x += 0.0335; }
                if (n > show) p.label('…', x, y, { size: 12, mono: true, color: c.muted });
              });
              // 下：前 m 位没有 7 的比例
              const gx = m => 0.06 + 0.9 * m / D, gy = v => 0.06 + 0.5 * v;
              p.seg(gx(0), gy(0), gx(D), gy(0), { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              p.seg(gx(0), gy(0), gx(0), gy(1), { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              p.label('1', gx(0), gy(1), { size: 10, color: c.muted, dx: -10, align: 'center' });
              p.label('位数 m', gx(D), gy(0), { size: 10, color: c.muted, dy: 12, align: 'right' });
              p.path(U.range(D + 1).map(m => [gx(m), gy(Math.pow(0.9, m))]), { color: c.blue, width: 2 });
              if (nums.length) {
                const cnt = new Array(D + 1).fill(0);
                nums.forEach(d => { let m = 0; while (m < D && d[m] !== 7) m++; for (let j = 0; j <= m; j++) cnt[j]++; });
                for (let m = 1; m <= D; m++) p.dot(gx(m), gy(cnt[m] / nums.length), { r: m === n ? 4.5 : 2.2, color: c.gold, ring: 0, glow: m === n });
              }
              p.seg(gx(n), gy(0), gx(n), gy(1), { color: Theme.a('accent', 0.5), width: 1, dash: [4, 4], glow: false });
            },
          });
          const sl = W.slider({ label: '看前 $n$ 位', min: 1, max: D, step: 1, value: n, onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(sl);
          PR.simPanel(F.controls, {
            verb: '取', steps: [1, 100, 10000],
            onStep: m => { for (let i = 0; i < m; i++) { const d = new Uint8Array(D); for (let j = 0; j < D; j++) d[j] = Math.floor(r() * 10); nums.push(d); } upd(); },
            onReset: () => { r = PR.rng(PR.seed()); nums = []; upd(); },
          });
          F.setCaption('每个数的各位由本书的随机数生成器逐位抽出。下半部分：前 $m$ 位都没有 7 的比例，金点是模拟，蓝线是 $(9/10)^m$。');
          const ro = W.readouts(fig);
          const rS = W.readout('前 $n$ 位没有 7（模拟）', { parent: ro, color: 'gold' });
          const rT = W.readout('理论 $(9/10)^n$', { parent: ro, color: 'blue' });
          const rN = W.readout('已取', { parent: ro });
          function upd() {
            const k = nums.filter(d => { for (let j = 0; j < n; j++) if (d[j] === 7) return false; return true; }).length;
            rS.set(nums.length ? pct(k / nums.length, 1) : '—');
            rT.set(pct(Math.pow(0.9, n), 2));
            rN.set(PR.big(nums.length) + ' 个');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 数论："几乎所有" ================= */
      {
        id: 'normalback', kind: 'world', tag: '数论', title: '"几乎所有"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '第五章说过：几乎所有实数都是正规数（博雷尔 1909），每个数字、每一串数字都以应有的频率出现。这里换个角度看"几乎所有"。',
            '几乎所有实数都是无理数，几乎所有实数都是正规数。可我们**写得出来**的数——分数、$\\sqrt2$、$e$、$\\pi$——要么明显不正规（有理数的小数会循环），要么至今不知道是不是正规数。',
            '原因之一：能用有限的文字说清楚的数，只有可数多个（有限长的字符串排得成一列），合起来是零测集。随机取一个实数，几乎必然取到一个**无法用任何有限的话描述**的数。最"典型"的数，恰恰是写不出来的。',
            '右图数一数几个数的前 $N$ 位小数里，各个数字出现的频率。$\\sqrt2$ 和 $e$ 看起来很均匀，可是否正规至今未证；钱珀瑙恩常数是构造出来的正规数，可开头并不均匀。',
          ]);

          const MAXN = 2000;
          const cache = {};
          function isqrt(v) { if (v < 2n) return v; let x = 1n << BigInt(Math.ceil(v.toString(2).length / 2)); for (;;) { const y = (x + v / x) >> 1n; if (y >= x) return x; x = y; } }
          function digits(key) {
            if (cache[key]) return cache[key];
            let s = '';
            if (key === 'sqrt2') s = isqrt(2n * 10n ** BigInt(2 * (MAXN + 5))).toString().slice(1, MAXN + 1);
            else if (key === 'e') { const G = 10n ** BigInt(MAXN + 10); let t = G, sum = 0n; for (let k = 1n; t > 0n; k++) { sum += t; t /= k; } s = sum.toString().slice(1, MAXN + 1); }
            else if (key === 'seventh') { while (s.length < MAXN) s += '142857'; s = s.slice(0, MAXN); }
            else if (key === 'champ') { for (let k = 1; s.length < MAXN; k++) s += k; s = s.slice(0, MAXN); }
            else { const r = PR.rng(2026); for (let i = 0; i < MAXN; i++) s += Math.floor(r() * 10); }
            return (cache[key] = s);
          }
          const NAMES = { rand: ['随机（逐位抽出）', '0.'], sqrt2: ['√2', '1.'], e: ['e', '2.'], seventh: ['1/7', '0.'], champ: ['钱珀瑙恩常数', '0.'] };
          let key = 'sqrt2', N = 500;
          const freq = () => { const f = new Array(10).fill(0), s = digits(key); for (let i = 0; i < N; i++) f[+s[i]]++; return f.map(v => v / N); };
          const F = W.figure(fig, { title: '各个数字的频率', legend: [['gold', '前 N 位里的频率'], ['blue', '1/10']] });
          const p = new Plot(F.body, {
            xmin: -0.7, xmax: 9.7, ymin: -0.035, ymax: 0.3, height: 280, grid: false, axes: false,
            draw(p) {
              const c = C(), f = freq();
              PR.bars(p, { xs: U.range(10), theory: new Array(10).fill(0.1), sample: f, w: 0.7 });
              U.range(10).forEach(d => p.label(String(d), d, -0.018, { size: 11.5, num: true, color: c.muted, align: 'center' }));
              p.label(NAMES[key][0] + ' = ' + NAMES[key][1] + digits(key).slice(0, 24) + '…', -0.6, 0.285, { size: 11.5, mono: true, color: c.ink2 });
            },
          });
          const seg = W.seg(Object.keys(NAMES).map(k => ({ label: NAMES[k][0].replace('（逐位抽出）', ''), value: k })), { value: key, onChange: v => { key = v; upd(); } });
          const sl = W.slider({ label: '前 $N$ 位', min: 20, max: MAXN, step: 10, value: N, onInput: v => { N = Math.round(v); upd(); } });
          F.controls.append(seg, sl);
          F.setCaption('$\\sqrt2$ 与 $e$ 的小数由 BigInt 精确算出（' + MAXN + ' 位）。$1/7=0.\\overline{142857}$：三个数字永远不出现。');
          const ro = W.readouts(fig);
          const rD = W.readout('离 1/10 最远', { parent: ro, color: 'gold' });
          const rM = W.readout('出现最少的数字', { parent: ro });
          function upd() {
            const f = freq();
            let worst = 0, mi = 0;
            f.forEach((v, d) => { if (Math.abs(v - 0.1) > Math.abs(f[worst] - 0.1)) worst = d; if (v < f[mi]) mi = d; });
            rD.set('数字 ' + worst + '：' + pct(f[worst], 1));
            rM.set(mi + '（' + pct(f[mi], 1) + '）');
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用 · 计算机：浮点数里没有"零概率" ================= */
      {
        id: 'precision', kind: 'world', tag: '计算机', title: '浮点数里没有"零概率"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const N32 = 4294967296, MED = Math.sqrt(2 * Math.LN2 * N32);
          U.paras(text, [
            '本书所有的模拟都用同一个伪随机数生成器（一种叫 mulberry32 的算法）。它每次先造出一个 32 位整数 $k$，再输出 $k/2^{32}$。',
            '所以它"随机取的数"只有 $2^{32}\\approx43$ 亿种，**全是有理数**，每一种的概率都是 $2^{-32}>0$。第二幕说随机取到有理数的概率是 0；在计算机里，这个概率是 1。',
            '计算机里没有零概率：样本空间是有限的，能取到的每个值概率都是正的，取不到的值概率才恰好是 0。常见的 Math.random() 返回双精度浮点数，[0, 1) 里的双精度数也只有有限多个。',
            '连续模型是一个理想化：格点细到看不出来时，用 [0, 1] 上的长度去算，又简单又准。一个看得出的差别：连续模型里两次取到同一个数的概率是 0；这里抽到约 ' + PR.big(Math.round(MED)) + ' 次时，出现重复的机会就过了一半（卷一第二章的生日攻击）。',
          ]);

          let r = PR.rng(32), trials = [], lastK = null, intShare = null;
          const F = W.figure(fig, { title: '放大到 2³² 倍', legend: [['gold', '能取到的值 · 模拟'], ['accent', '取不到的空隙'], ['blue', '理论中位数']] });
          const p = new Plot(F.body, {
            xmin: -0.05, xmax: 1.05, ymin: -0.2, ymax: 1.05, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              // 上：格点
              const Y = 0.8;
              p.seg(0, Y, 1, Y, { color: Theme.a('accent', 0.55), width: 3, glow: false });
              for (let k = 0; k <= 8; k++) {
                const x = k / 8;
                p.dot(x, Y, { r: 4, color: c.gold, ring: 0 });
                p.label(k === 0 ? '0' : k + '/2³²', x, Y, { size: 10, mono: true, color: c.ink2, dy: 16, align: 'center' });
              }
              p.label('放大到 [0, 8/2³²]：只有金点取得到', 0, Y + 0.13, { size: 10.5, color: c.muted });
              // 下：第一次重复的时刻
              const Y0 = 0.05, Xm = 250000, X = t => t / Xm;
              p.seg(0, Y0, 1, Y0, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              [0, 50000, 100000, 150000, 200000, 250000].forEach(t => p.label(t ? (t / 1e4) + ' 万' : '0', X(t), Y0, { size: 10, num: true, color: c.muted, dy: 12, align: 'center' }));
              p.seg(X(MED), Y0, X(MED), 0.5, { color: c.blue, width: 1.6, dash: [5, 4] });
              p.label('中位数 ≈ ' + PR.big(Math.round(MED)), X(MED), 0.5, { size: 10.5, color: c.blue, dy: -8, align: 'center' });
              trials.forEach((t, i) => p.dot(Math.min(1, X(t)), Y0 + 0.05 + 0.035 * (i % 12), { r: 3, color: c.gold, ring: 0, glow: false }));
              p.label('第一次抽到重复的值，是第几次', 0, 0.42, { size: 10.5, color: c.muted });
            },
          });
          function oneTrial() { const seen = new Set(); let t = 0; for (;;) { t++; const k = r() * N32; if (seen.has(k)) return t; seen.add(k); } }
          F.controls.append(W.btn('抽 1 万个数', () => { let ok = 0, v = 0; for (let i = 0; i < 10000; i++) { v = r(); if (Number.isInteger(v * N32)) ok++; } lastK = v * N32; intShare = ok / 10000; upd(); }, { small: true }));
          PR.simPanel(F.controls, { verb: '抽到重复为止', steps: [1, 10], onStep: m => { for (let i = 0; i < m; i++) trials.push(oneTrial()); if (trials.length > 120) trials = trials.slice(-120); upd(); }, onReset: () => { r = PR.rng(PR.seed()); trials = []; lastK = null; intShare = null; upd(); } });
          F.setCaption('"抽 1 万个数"：检查每个 $r()$ 乘以 $2^{32}$ 是不是整数。"抽到重复为止"：一直抽，直到某个值第二次出现。');
          const ro = W.readouts(fig);
          const rK = W.readout('最近一个 $r()$', { parent: ro, color: 'gold' });
          const rI = W.readout('乘 2³² 是整数', { parent: ro, color: 'gold' });
          const rT = W.readout('第一次重复（模拟中位数）', { parent: ro, color: 'blue' });
          function upd() {
            rK.set(lastK == null ? '—' : PR.big(lastK) + '/2³²');
            rI.set(intShare == null ? '—' : pct(intShare));
            if (trials.length) { const s = trials.slice().sort((a, b) => a - b); rT.set('第 ' + PR.big(s[Math.floor((s.length - 1) / 2)]) + ' 次（' + trials.length + ' 回）'); } else rT.set('—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 13 应用 · 物理学：理想化的边界 ================= */
      {
        id: 'measurezero', kind: 'world', tag: '物理学', title: '理想化的边界',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '盒子里的气体分子到处乱跑。统计力学问"左半边有多少个分子"时，从来不担心恰好压在分界线上的那些。',
            '理由正是零测集：把分子的位置当作有密度的随机点，落在一条线（面积为 0）上的概率是 0。给分界线一个厚度 $w$，压线的比例约等于 $w$；$w\\to0$，比例 $\\to0$。',
            '同样的道理让许多公式不必区分"≤"与"<"：连续型随机变量取某一个值的概率是 0，所以 $P(X\\le a)=P(X<a)$（第六章的分布函数在这里没有跳）。',
            '理想化总有边界：真实的分子有大小，"压线"的比例并不严格是 0，只是小到可以忽略——又是"极小"，不是"为零"。',
          ]);

          let N = 6000, w = 0.02, seed = 11, X = null, Yp = null, playing = false;
          const scatter = () => { const r = PR.rng(seed); X = new Float64Array(N); Yp = new Float64Array(N); for (let i = 0; i < N; i++) { X[i] = r(); Yp[i] = r(); } };
          scatter();
          let rw = PR.rng(99);
          const F = W.figure(fig, { title: '盒子里的分子（示意）', legend: [['gold', '分子'], ['accent', '压在分界带上']] });
          const p = new Plot(F.body, {
            xmin: -0.03, xmax: 1.03, ymin: -0.03, ymax: 1.03, equal: true, height: 310, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.rect(0.5 - w / 2, 0, w, 1, { fill: Theme.a('accent', 0.18), stroke: false });
              p.seg(0.5, 0, 0.5, 1, { color: c.accent, width: 1.2, dash: [4, 4], glow: false });
              p.px(g => {
                const gold = c.gold, acc = c.accent;
                for (let i = 0; i < N; i++) {
                  const on = Math.abs(X[i] - 0.5) <= w / 2;
                  g.fillStyle = on ? acc : Theme.a(gold, 0.7);
                  const s = on ? 3 : 2;
                  g.fillRect(p.X(X[i]) - s / 2, p.Y(Yp[i]) - s / 2, s, s);
                }
              });
              p.rect(0, 0, 1, 1, { color: Theme.a('ink2', 0.7), width: 1.4, glow: false });
            },
          });
          U.loop(() => {
            if (!playing) return;
            for (let i = 0; i < N; i++) {
              X[i] += 0.006 * r2(); Yp[i] += 0.006 * r2();
              if (X[i] < 0) X[i] = -X[i]; if (X[i] > 1) X[i] = 2 - X[i];
              if (Yp[i] < 0) Yp[i] = -Yp[i]; if (Yp[i] > 1) Yp[i] = 2 - Yp[i];
            }
            upd();
          });
          function r2() { return rw() * 2 - 1; }
          const sW = W.slider({ label: '分界带的厚度 $w$', min: 0.0001, max: 0.2, log: true, value: w, fmt: v => U.fmt(v, 4), onInput: v => { w = v; upd(); } });
          const sN = W.slider({ label: '分子数', min: 1000, max: 20000, step: 1000, value: N, onInput: v => { N = Math.round(v); scatter(); upd(); } });
          const pb = W.playBtn(on => { playing = on; }, { small: true, label: '动起来' });
          F.controls.append(sW, sN, pb);
          F.setCaption('分子的位置在盒子里均匀分布（示意）。"动起来"让每个分子随机地小步乱走，碰壁反弹。');
          const ro = W.readouts(fig);
          const rL = W.readout('左 · 右', { parent: ro, color: 'gold' });
          const rO = W.readout('压在带上', { parent: ro, color: 'accent' });
          const rR = W.readout('压线比例 vs $w$', { parent: ro });
          function upd() {
            let l = 0, rt = 0, on = 0;
            for (let i = 0; i < N; i++) { if (Math.abs(X[i] - 0.5) <= w / 2) on++; else if (X[i] < 0.5) l++; else rt++; }
            rL.set(PR.big(l) + ' · ' + PR.big(rt));
            rO.set(PR.big(on) + ' 个');
            rR.set(pct(on / N, 2) + ' vs ' + pct(w, 2));
            p.request();
          }
          upd();
        },
      },

      /* ================= 14 证明：可数集与康托尔集 ================= */
      {
        id: 'ratproof', kind: 'proof', title: '两个证明',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['两个结论，都只用到第三章的公理与一个几何级数 $\\sum_{k\\ge1}q^{k-1}=\\tfrac{1}{1-q}$（$|q|<1$）。']);
          U.paras(text, ['**定理一：可数集的测度为 0。**']);
          W.steps(text, [
            '设 $A=\\{a_1,a_2,\\dots\\}\\subseteq[0,1]$。任给 $\\varepsilon>0$，取区间 $I_k=\\left[a_k-\\tfrac{\\varepsilon}{2^{k+1}},\\,a_k+\\tfrac{\\varepsilon}{2^{k+1}}\\right]$，长 $\\varepsilon/2^k$。',
            '$A\\subseteq\\bigcup_kI_k$。由单调性与可数次可加性，$P(A)\\le\\sum_{k\\ge1}P(I_k)\\le\\sum_{k\\ge1}\\varepsilon/2^k=\\varepsilon$。$\\varepsilon$ 任意，所以 $P(A)=0$。',
            '另一条路：$P(\\{a\\})\\le P([a-\\delta,a+\\delta])=2\\delta$ 对一切 $\\delta>0$ 成立，故为 0；再由可数可加，$P(A)=\\sum_kP(\\{a_k\\})=0$。',
          ], { onDone: () => ctx.award('w7-null') });
          U.paras(text, ['**定理二：康托尔集不可数，测度为 0。**']);
          W.steps(text, [
            '第 $k$ 层从 $2^{k-1}$ 段里各挖掉长 $3^{-k}$ 的开区间，互不相交。挖掉的总长 $$\\sum_{k\\ge1}\\frac{2^{k-1}}{3^k}=\\frac13\\sum_{k\\ge1}\\left(\\frac23\\right)^{k-1}=\\frac13\\cdot\\frac{1}{1-\\frac23}=1.$$',
            '由可数可加，挖掉部分的测度是 1，所以 $P(C)=1-1=0$。也可以用连续性（第四章）：$C\\subseteq C_n$，$P(C)\\le(\\tfrac23)^n\\to0$。',
            '不可数：$C$ 里的数恰好是三进制只用 0、2 的数（端点取这种写法）。把 2 换成 1，就和无穷 0/1 序列一一对应，而后者不可数（第一章的对角线论证）。',
          ], { onDone: () => ctx.award('w7-cantor') });
          W.qed(text);

          let mode = 'cantor', n = 3;
          const EPS = 0.5;
          const term = k => (mode === 'cantor' ? Math.pow(2, k - 1) / Math.pow(3, k) : EPS / Math.pow(2, k));
          const lim = () => (mode === 'cantor' ? 1 : EPS);
          const F = W.figure(fig, { title: '一项一项加起来', legend: [['violet', '部分和'], ['accent', '这一项'], ['blue', '[0, 1]']] });
          const p = new Plot(F.body, {
            xmin: -0.06, xmax: 1.06, ymin: -0.3, ymax: 1.0, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              // 上：在 [0,1] 上的样子
              const Y = 0.72;
              p.seg(0, Y, 1, Y, { color: c.blue, width: 2 });
              if (mode === 'cantor') {
                for (let k = 1; k <= Math.min(n, 9); k++) levels('cantor', k - 1).forEach(([a, b]) => { const m = (a + b) / 2, L3 = (b - a) / 3; p.rect(m - L3 / 2, Y - 0.08, L3, 0.16, { fill: Theme.a(k === n ? 'accent' : 'violet', k === n ? 0.6 : 0.35), stroke: false }); });
                p.label('挖掉的区间', 0, Y + 0.16, { size: 10.5, color: c.muted });
              } else {
                const R = PR2.rationals(n);
                R.forEach((q, k) => { const len = EPS / Math.pow(2, k + 1); p.rect(q.x - len / 2, Y - 0.08, len, 0.16, { fill: Theme.a(k === n - 1 ? 'accent' : 'violet', k === n - 1 ? 0.6 : 0.35), stroke: false }); });
                p.label('前 n 个有理数的覆盖（ε = ' + EPS + '）', 0, Y + 0.16, { size: 10.5, color: c.muted });
              }
              // 下：首尾相接的部分和
              const Y2 = 0.2;
              p.seg(0, Y2, 1, Y2, { color: Theme.a('ink2', 0.4), width: 1, glow: false });
              let x = 0;
              for (let k = 1; k <= n; k++) { const t = term(k); p.rect(x, Y2 - 0.09, t, 0.18, { fill: Theme.a(k === n ? 'accent' : 'violet', k % 2 ? 0.55 : 0.38), stroke: false }); x += t; }
              p.seg(lim(), Y2 - 0.16, lim(), Y2 + 0.16, { color: c.violet, width: 2, dash: [4, 3] });
              p.label('极限 ' + U.fmt(lim(), 2), lim(), Y2 - 0.16, { size: 11, color: c.violet, dy: 10, align: lim() > 0.9 ? 'right' : 'center' });
              p.label('部分和（首尾相接）', 0, Y2 + 0.16, { size: 10.5, color: c.muted });
            },
          });
          const seg = W.seg([{ label: '康托尔集：挖掉的长度', value: 'cantor' }, { label: '有理数：覆盖的长度', value: 'cover' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const sl = W.slider({ label: '项数 $n$', min: 1, max: 20, step: 1, value: n, onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(seg, sl);
          const ro = W.readouts(fig);
          const rT = W.readout('第 $n$ 项', { parent: ro, color: 'accent' });
          const rS = W.readout('部分和', { parent: ro, color: 'violet' });
          const rD = W.readout('离极限还差', { parent: ro });
          function upd() {
            let s = 0; for (let k = 1; k <= n; k++) s += term(k);
            rT.set(U.fmt(term(n), 6)); rS.set(U.fmt(s, 6)); rD.set(U.fmt(lim() - s, 6));
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 高观点：零测集可以很"大"，正测集可以很"稀" ================= */
      {
        id: 'fat', kind: 'deep', title: '零测集可以很"大"，正测集可以很"稀"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '零测集一定"稀少"、正测集一定"稠密"吗？都不是。测度量的是长度，不是"有多少个点"，也不是"有多密"。' });
          U.paras(text, [
            '**零测而不可数**：康托尔集。它的点和 [0, 1] 一样多，长度却是 0。',
            '**正测而处处稀疏**：胖康托尔集（又叫史密斯—沃尔泰拉—康托尔集）。第 $k$ 层从剩下的 $2^{k-1}$ 段中间各挖去长 $4^{-k}$ 的一段。挖去的总长 $\\sum_{k\\ge1}2^{k-1}/4^k=\\tfrac12$，剩下的长度是 $\\tfrac12$；可每一段都越挖越短，剩下的集合不含任何区间。',
            '**零测而处处稠密**：第二幕盖住全部有理数的那些区间，并起来是一个开集：处处稠密（每个有理数都在里面），总长却小于 $\\varepsilon$。它的补集不含任何区间（每个区间里都有有理数），长度却大于 $1-\\varepsilon$。',
            '"大小"至少有三种量法：个数（可数 / 不可数）、长度（测度）、稠密与否（拓扑）。三者各说各的。概率论只关心第二种。',
          ]);

          let kind = 'fat', n = 4;
          const F = W.figure(fig, { title: '两种挖法', legend: [['blue', '康托尔集'], ['green', '胖康托尔集']] });
          const p = new Plot(F.body, {
            xmin: -0.12, xmax: 1.04, ymin: -0.05, ymax: 1.08, height: 290, axes: false, grid: false,
            draw(p) {
              drawLevels(p, kind, n, { y0: 0.98, dy: 0.14, h: 0.05, color: kind === 'fat' ? C().green : C().blue });
            },
          });
          const seg = W.seg([{ label: '康托尔集', value: 'cantor' }, { label: '胖康托尔集', value: 'fat' }], { value: kind, onChange: v => { kind = v; upd(); } });
          const sl = W.slider({ label: '层数 $n$', min: 0, max: 12, step: 1, value: n, onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(seg, sl);
          F.setCaption('胖康托尔集第一层挖去中间的 1/4，第二层从两段各挖去 1/16，第三层从四段各挖去 1/64……');
          const ro = W.readouts(fig);
          const rL = W.readout('剩下的长度', { parent: ro, color: 'blue' });
          const rK = W.readout('段数', { parent: ro });
          const rM = W.readout('最长的一段', { parent: ro });
          function upd() {
            const segs = levels(kind, n);
            rL.set(U.fmt(segs.reduce((s, [a, b]) => s + b - a, 0), 5) + '（极限 ' + (kind === 'fat' ? '1/2' : '0') + '）');
            rK.set(PR.big(segs.length));
            rM.set(U.fmt(Math.max(...segs.map(([a, b]) => b - a)), 6));
            rL.className = 'readout c-' + (kind === 'fat' ? 'green' : 'blue');
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '概率为零', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：单点、无穷多位、零测集、康托尔集、截断、几乎必然。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const LM = PR2.toyLM;
          const QS = [
            { kind: 'mc', pic: 'point', q: '在 [0, 1] 里均匀随机取一个数，恰好取到 0.5 的概率是：', opts: ['$0$', '一个极小的正数', '$\\tfrac12$', '无法定义'], answer: 0, explain: '单点包含在任意短的区间里，概率 ≤ 区间长度，只能是 0。' },
            { kind: 'num', pic: 'digits', q: '随机取 [0, 1] 中一个数，它的小数**前 5 位**都不是 3 的概率是多少？（小数）', ans: Math.pow(0.9, 5), tol: 0.001, hint: '每一位不是 3 的概率是 $9/10$，各位独立。', ansTex: '0.9^5\\approx0.590', sol: '$0.9^5=0.59049$。"永远不出现 3"的概率是 $\\lim0.9^n=0$。' },
            { kind: 'mc', pic: 'sets', q: '下面哪个集合的长度（测度）为 0？', opts: ['[0, 1] 里的全体有理数', '区间 [0, 0.001]', '[0, 1] 里的全体无理数', '康托尔集的补集 [0, 1]∖C'], answer: 0, explain: '有理数可数，是零测集。[0, 0.001] 长 0.001；无理数与 $[0,1]\\setminus C$ 的长度都是 1。' },
            { kind: 'num', pic: 'cantor', q: '康托尔集挖到第 4 层（$C_4$），剩下的总长是多少？', ans: Math.pow(2 / 3, 4), tol: 0.001, hint: '每一层保留 $2/3$。', ansTex: '(2/3)^4=16/81\\approx0.198', sol: '$(2/3)^4=16/81\\approx0.198$；挖到无穷层，长度趋于 0。' },
            { kind: 'mc', pic: 'lm', q: '玩具模型只在概率最高的 5 个字里抽（top-5），而"体"不在"三"之后的前 5 名里。永远写下去，"三体"出现的概率是：', opts: ['$0$', '$1$', '介于 0 与 1 之间', '要看写多久'], answer: 0, explain: '每个位置"从这里起是三体"的概率都恰好是 0，可数多个 0 加起来还是 0。截断改变了概率测度。' },
            { kind: 'mc', pic: 'as', q: '$P(A)=1$。下面哪句话一定对？', opts: ['$A=\\Omega$，$A$ 一定发生', '$A$ 的补集概率为 0，但可能非空', '$A$ 的补集是空集', '$A$ 包含所有可能的结果'], answer: 1, explain: '概率为 1 只说明例外合起来概率为 0。抛无穷次硬币，"频率趋于 1/2"概率为 1，可"永远正面"仍在样本空间里。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -0.08, xmax: 1.08, ymin: -0.1, ymax: 1.1, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.pic === 'point') {
                p.seg(0, 0.5, 1, 0.5, { color: c.blue, width: 2 });
                p.dot(0.5, 0.5, { r: 6, color: c.accent });
                p.label('0.5', 0.5, 0.5, { size: 12, mono: true, color: c.accent, dy: -18, align: 'center' });
                if (shown) p.label('P = 0', 0.5, 0.3, { size: 14, mono: true, color: c.accent, align: 'center' });
              } else if (qq.pic === 'digits') {
                for (let i = 0; i < 5; i++) { p.rect(0.06 + i * 0.18, 0.4, 0.14, 0.22, { fill: Theme.a('blue', 0.15), color: c.blue, width: 1.4, glow: false }); p.label('≠ 3', 0.13 + i * 0.18, 0.51, { size: 14, mono: true, color: c.ink, align: 'center' }); p.label('9/10', 0.13 + i * 0.18, 0.3, { size: 11, mono: true, color: c.muted, align: 'center' }); }
                p.label('0.', 0.0, 0.51, { size: 14, mono: true, color: c.ink, align: 'center' });
              } else if (qq.pic === 'sets') {
                p.seg(0, 0.75, 1, 0.75, { color: c.blue, width: 2 });
                PR2.rationals(80).forEach(q => p.seg(q.x, 0.71, q.x, 0.79, { color: shown ? c.accent : Theme.a('ink', 0.6), width: 1, glow: false }));
                p.label('有理数（前 80 个）', 0, 0.9, { size: 11, color: c.muted });
                drawLevels(p, 'cantor', 4, { y0: 0.3, dy: 0.1, h: 0.04, maxRows: 1, labels: false });
                p.label('康托尔集（第 4 层）', 0, 0.42, { size: 11, color: c.muted });
              } else if (qq.pic === 'cantor') {
                drawLevels(p, 'cantor', 4, { y0: 0.95, dy: 0.2, h: 0.05, labels: false });
              } else if (qq.pic === 'lm') {
                const pr = LM.probs(LM.idx('三'), { T: 1 }), pk = LM.probs(LM.idx('三'), { T: 1, topK: 5 });
                const order = pr.map((v, j) => j).sort((a, b) => pr[b] - pr[a]).slice(0, 5);
                if (!order.includes(LM.idx('体'))) order.push(LM.idx('体'));
                const mx = Math.max(...pk);
                order.forEach((j, i) => {
                  const x = 0.05 + i * 0.12, v = pk[j] / mx * 0.7, isT = j === LM.idx('体');
                  p.rect(x, 0.15, 0.08, Math.max(0.004, v), { fill: Theme.a(isT ? 'accent' : 'blue', 0.5), color: isT ? c.accent : c.blue, width: 1.2, glow: false });
                  p.label(LM.vocab[j], x + 0.04, 0.08, { size: 13, color: isT ? c.accent : c.ink2, align: 'center' });
                  if (isT) p.label('0', x + 0.04, 0.2, { size: 12, mono: true, color: c.accent, dy: -8, align: 'center' });
                });
                p.label('top-5："三"之后的下一个字（示意）', 0.05, 1.0, { size: 11, color: c.muted });
              } else if (qq.pic === 'as') {
                p.rect(0.05, 0.1, 0.9, 0.8, { fill: Theme.a('blue', 0.12), color: c.blue, width: 1.4, glow: false });
                p.label('Ω', 0.08, 0.84, { size: 15, math: true, color: c.blue });
                p.label('A：概率 1', 0.5, 0.55, { size: 14, color: c.ink, align: 'center' });
                p.dot(0.78, 0.28, { r: 4, color: c.accent });
                if (shown) p.label('补集：非空，概率 0', 0.78, 0.28, { size: 11.5, color: c.accent, dy: -14, align: 'center', bg: true });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'w7-q' });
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '"极小"与"为零"，已经分得清了。' : '记住三句话：可数集测度为 0；概率为 0 不等于不可能；截断让概率真的变成 0。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：a.s.',
        render(body, ctx) {
          const LM = PR2.toyLM;
          const pb = LM.probs(LM.idx('三'), { T: 1 })[LM.idx('体')];
          Book.milestone(body, ctx, {
            text: [
              '私钥碰撞的概率是 $2^{-256}$：极小，但不是 0。样本空间有限时，每个结果都分到正的概率；一直试下去，迟早会撞上。',
              '无穷样本空间里，"概率为 0"与"不可能"分开了：每一条具体的无穷输出概率都是 0，却都在样本空间里；"三体出现在某处"概率为 1，却不是一定——"永远重复同一个字"的输出没有被排除，只是概率为 0。',
              '截断是第三种情形：玩具模型里 $P(\\text{体}\\mid\\text{三})$ 本来是 ' + U.fmt(pb, 4) + '，top-5 截断后**恰好是 0**，写多久都不会出现。第七块拼图：**概率为 1 ≠ 一定；top-k 让概率真的变成 0**。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v2'); },
            notes: [
              '**零测集**：对任意 $\\varepsilon$ 都能用可数多个总长 $<\\varepsilon$ 的区间盖住。可数集都是零测集：随机取到有理数的概率恰好是 0。',
              '**几乎必然**：$P(A)=1$，即 $P(A^c)=0$。概率为 0 ≠ 不可能（空集），概率为 1 ≠ 一定（全集）。$X=Y$ a.s. 指 $P(X\\ne Y)=0$。',
              '**三种"几乎不会"**：有限空间里的极小正数（私钥 $2^{-256}$）重复无穷次以概率 1 发生；截断让概率恰为 0，重复无穷次仍是 0；无穷空间里的单条结果（永远重复"的"）概率为 0，却在 Ω 里。',
              '**并列**：里约奥运会男子 100 米蝶泳三人同为 51.14 秒。连续量恰好相等的概率为 0，并列只因取整到 0.01 秒。',
              '**巧合**：百万分之一，乘上 14 亿人，一天平均 1400 人。"极小"会被人数放大，"零"不会。',
              '**康托尔集**：$(2/3)^n\\to0$，却不可数。**没有 7 的数**：$(9/10)^n\\to0$，同样不可数。**胖康托尔集**：处处稀疏，长度 1/2。',
              '**飞镖**：每一点概率为 0，却必然命中某一点：可数可加只管可数多个。',
              '**几乎所有实数**都是无理数、正规数，也都无法用有限的话描述；我们写得出的数只有可数多个。',
              '**计算机里没有零概率**：本书的随机数生成器只输出 $k/2^{32}$，全是有理数；连续模型是理想化。',
            ],
            next: '终章：永远写下去。温度采样下以概率 1、而且无穷多次写出"三体"；top-k 截断下概率恰为 0；最后算一算，"迟早"到底有多迟。',
          });
        },
      },
    ],
  });
})();
