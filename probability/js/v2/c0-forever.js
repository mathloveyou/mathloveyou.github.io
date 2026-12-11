/* =========================================================
   《偶然》卷二 · 序章 永远写下去（终极问题）
   ---------------------------------------------------------
   幕表：
     1 typing · story · 一个不停写字的模型（玩具模型 PR2.toyLM 一字一字地写，示意；下方是这一步的概率条；
                        滑块：温度；读数：最矮的一根也不是 0）
     2 guess  · play  · 你会怎么回答（两次 PR.guess，都是选项题、defer：v2.forever.ever、v2.forever.topk，终章揭晓；
                        右图：三种写法各写到一千万字，数"三体"出现几次——有限的实验回答不了"永远"）
     3 monkey · story · 一百多年前的猴子（博雷尔 1913；2003 年佩恩顿动物园；27 键的理想猴子敲到目标出现为止，
                        平均 27^L 次；to be or not to be：27^18 + 27^5 次击键）
     4 poem   · story · "永远重复 poem"（纳斯尔、卡利尼等 2023；示意：玩具模型被提示一直写"的"，
                        每步接着重复的概率 p < 1，重复 n 次都不跑偏的概率 p^n → 0）
     5 route  · story · 路线图（Book.quest；授卡 w0-q）
   公式卡：w0-q（终极问题）
   直觉记录（终章 writer 用 PR.reveal 揭晓；两题都是选项题，值为 'sure' | 'as' | 'maybe' | 'never'）：
     v2.forever.ever  ：温度 > 0、不截断，永远写下去，会一字不差地写出整部《三体》吗？ truth = 'as'（以概率 1 会，但不是一定）
     v2.forever.topk  ：玩具模型只在前 5 个字里抽，还会写出"三体"吗？ truth = 'never'（top-5 时 P(体|三) = 0）
   色彩：一条具体的输出、模拟、读者的猜测 金；目标出现（"三体"、to be、跑偏）朱；理论概率 / 概率条 蓝；
         "已知上一个字"的条件 绿。
   规格见 ouran/VOLUME2.md 第六节。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const LM = PR2.toyLM;
  const I3 = LM.idx('三'), I4 = LM.idx('体'), ID = LM.idx('的');

  Book.card({
    id: 'w0-q', chapter: 'forever', name: '终极问题',
    formula: 'P(\\cA{\\text{《三体》出现在某处}})=\\,?',
    desc: '让一个温度大于 0 的语言模型永远写下去，它迟早会一字不差地写出整部《三体》吗？如果每一步只在概率最高的几个字里抽，答案还一样吗？到终章，你会用概率测度、连续性和博雷尔—坎泰利引理回答这两个问题。',
  });

  /* ---------- 小工具 ---------- */
  const P = md => el('p', { html: U.md(md) });
  /** 互动之后追加的段落交给导演；items 可以是 md 字符串或元素 */
  const more = (ctx, parent, items) => {
    const els = items.map(x => (typeof x === 'string' ? P(x) : x));
    if (!ctx.more(els)) els.forEach(e => parent.appendChild(e));
  };
  const SUP = s => String(s).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  /** 科学计数法的纯文本写法：3.8×10⁻³ */
  const sciTxt = (x, d = 1) => { if (!(x > 0)) return '0'; const e = Math.floor(Math.log10(x)); return U.fmt(x / Math.pow(10, e), d, { fixed: true }) + '×10' + SUP(e); };
  const probTxt = x => (x >= 0.001 ? PR.pct(x, x >= 0.1 ? 1 : 2) : sciTxt(x));
  /** 大整数：万、亿 */
  const cn = n => (n >= 1e8 ? U.fmt(n / 1e8, n >= 1e9 ? 0 : 1) + ' 亿' : n >= 1e4 ? U.fmt(n / 1e4, n >= 1e5 ? 0 : 1) + ' 万' : String(Math.round(n)));
  /** 带种子的抽样：按概率数组 p 的累积分布取下标（与 PR2.toyLM.sample 的顺序一致；概率为 0 的字不会被抽到） */
  function drawFrom(r, p) {
    let u = r(), j = 0;
    for (; j < p.length - 1; j++) { u -= p[j]; if (u < 0) break; }
    while (p[j] === 0 && j > 0) j--;
    return j;
  }
  /** 快速写很多字：每个上下文的累积分布表（按设置缓存），二分查找 */
  const TABLES = {};
  function table(o) {
    const key = JSON.stringify(o);
    if (TABLES[key]) return TABLES[key];
    const rows = [];
    for (let i = -1; i < LM.V; i++) {
      const p = LM.probs(i, o), c = new Float64Array(LM.V);
      let s = 0; for (let j = 0; j < LM.V; j++) { s += p[j]; c[j] = s; }
      rows.push(c);
    }
    return (TABLES[key] = rows);
  }
  function drawFast(r, c) {
    const u = r() * c[c.length - 1];
    let lo = 0, hi = c.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] > u) hi = m; else lo = m + 1; }
    return lo;
  }
  /** 不小于 x 的"整齐"数：1、2、2.5、5 乘以 10 的幂 */
  const niceUp = x => { const q = Math.pow(10, Math.floor(Math.log10(x))); return [1, 2, 2.5, 5, 10].find(m => m * q >= x) * q; };
  /** 画布上用像素坐标（y 向上）作图：每次 draw 开头调用 */
  const pix = p => p.camera(0, p.W, 0, p.H);

  const CHOICES = [
    { label: '一定会', value: 'sure' },
    { label: '以概率 1 会，但不是一定', value: 'as' },
    { label: '可能会，可能不会', value: 'maybe' },
    { label: '一定不会', value: 'never' },
  ];

  Book.chapter({
    id: "forever",
    title: "永远写下去",
    subtitle: "终极问题",
    blurb: "一个不停写字的模型：只要一直写下去，什么都会写出来吗？",
    question: "让一个模型永远写下去。**它迟早会一字不差地写出《三体》吗？**",
    outro: "要回答\"永远\"，得先学会怎样谈论无穷。接下来八章，我们一块一块地拿到工具。",
    scenes: [
      /* ================= 1 叙事：一个不停写字的模型 ================= */
      {
        id: 'typing', kind: 'story', title: '一个不停写字的模型',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '你问聊天机器人一个问题，它的回答是一个字一个字"吐"出来的。这不只是动画效果：大语言模型真的是一步一步地写。',
            '每一步，模型给词表里的**每一个**词元打一个分数（logit），再把分数换成概率，按概率{s|抽}出下一个词元，接到已经写好的文字后面。',
            '右边是一个玩具模型（{s|示意}）：词表只有 ' + LM.V + ' 个常用汉字，每一步只看{b|上一个字}。下方的{p|蓝色条}是这一步每个字的概率，{s|金色}那根是刚刚抽中的字。',
          ]);
          W.keybox(text, {
            title: '从分数到概率（softmax）',
            tex: 'P(\\text{下一个是第 }j\\text{ 个字}\\mid\\cB{\\text{上文}})=\\cP{\\dfrac{e^{z_j/T}}{\\sum_k e^{z_k/T}}}',
            note: '$z_j$ 是第 $j$ 个字的分数，$T$ 是温度。只要 $T>0$，分子 $e^{z_j/T}$ 总是正数：**每个字都有正的概率**，哪怕很小。',
          });
          U.paras(text, [
            '拖动温度：$T$ 小，高的条更高、矮的更矮，文字变得保守、重复；$T$ 大，各条趋于一样高，文字变得杂乱。可无论怎么拖，最矮的那一根也不会变成 0。',
          ]);
          W.callout(text, {
            kind: 'key', title: '终极问题',
            text: '让这样一个模型永远写下去。**它迟早会一字不差地写出你的身份证号，或者一整部《三体》吗？**',
          });
          U.paras(text, [
            '玩具模型写出"{a|三体}"两个字（朱色）并不难，按"快进"多写几千字就能看到。可一整部小说有几十万字，每一个都得恰好对上。',
            '"会"还是"不会"？下一幕，先凭直觉回答。',
          ]);

          let T = 1, playing = true, acc = 0, hits = 0, last = null;
          const seq = [];
          const r = PR.rng(7);
          function step() {
            const prev = seq.length ? seq[seq.length - 1] : -1;
            const p = LM.probs(prev, { T });
            const j = drawFrom(r, p);
            seq.push(j);
            last = { prev, p, j };
            if (prev === I3 && j === I4) hits++;
          }
          for (let k = 0; k < 24; k++) step();

          const F = W.figure(fig, { title: '玩具模型在写字（示意）', legend: [['gold', '刚写下的字'], ['accent', '"三体"'], ['blue', '这一步的概率'], ['green', '上一个字']] });
          const plot = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 380, grid: false, axes: false,
            draw(p) {
              pix(p);
              const c = C(), Wd = p.W, Hd = p.H, narrow = Wd < 440;
              const small = Hd < 260;                      // 画布被压矮（手机）时少排几行字
              const COLS = narrow ? 12 : 16, ROWS = small ? 3 : 5;
              const cell = Math.min((Wd - 20) / COLS, Hd * (small ? 0.3 : 0.42) / ROWS, 30);
              const gx = (Wd - cell * COLS) / 2, top = Hd - (small ? 6 : 10);
              const n = seq.length, start = Math.max(0, Math.ceil((n - COLS * ROWS) / COLS) * COLS);
              for (let i = start; i < n; i++) {
                const k = i - start, x = gx + (k % COLS + 0.5) * cell, y = top - (Math.floor(k / COLS) + 0.5) * cell;
                const hit = (seq[i] === I3 && seq[i + 1] === I4) || (seq[i] === I4 && seq[i - 1] === I3);
                const newest = i === n - 1;
                if (newest) p.rect(x - cell * 0.44, y - cell * 0.44, cell * 0.88, cell * 0.88, { fill: Theme.a('gold', 0.18), color: c.gold, width: 1.4, glow: false });
                const age = (n - 1 - i) / (COLS * ROWS);
                p.label(LM.vocab[seq[i]], x, y, { size: Math.round(cell * 0.62), serif: true, align: 'center', color: hit ? c.accent : newest ? c.gold : Theme.a('ink', 0.4 + 0.5 * (1 - age)), weight: hit || newest ? 700 : 500 });
              }
              // 概率条
              const by1 = top - ROWS * cell - (small ? 32 : 40), by0 = small ? 20 : 26, bw = (Wd - 24) / LM.V;
              const prevTxt = last.prev < 0 ? '（开头）' : '「' + LM.vocab[last.prev] + '」';
              p.label('上一个字' + prevTxt, 12, by1 + 18, { size: 12.5, color: c.green, weight: 600 });
              p.label(narrow ? '→ 下一个字的概率' : '→ 这一步，' + LM.V + ' 个字各自的概率（从高到低）', narrow ? 112 : 128, by1 + 18, { size: 12, color: c.muted });
              const order = U.range(LM.V).sort((a, b) => last.p[b] - last.p[a]);
              const mx = last.p[order[0]] || 1;
              const hMax = by1 - by0 - 10;
              let kc = 0;
              order.forEach((j, k) => {
                const v = last.p[j], h = v > 0 ? Math.max(1.5, v / mx * hMax) : 0;
                const x = 12 + k * bw, chosen = j === last.j;
                if (chosen) kc = k;
                if (h) p.rect(x + bw * 0.12, by0, bw * 0.76, h, { fill: chosen ? c.gold : Theme.a('blue', 0.6), stroke: false });
              });
              // 只标三处：最高的一根、刚抽中的一根（在下方）、最矮的一根
              p.label('「' + LM.vocab[order[0]] + '」' + probTxt(mx), 12, by0 + hMax + 9, { size: 11.5, mono: true, color: c.blue, align: 'left' });
              p.label('抽中「' + LM.vocab[last.j] + '」', U.clamp(12 + (kc + 0.5) * bw, 40, Wd - 40), by0 - 12, { size: 11.5, color: c.gold, align: 'center', weight: 600 });
              const lo = last.p[order[LM.V - 1]];
              p.label('最矮：' + probTxt(lo), Wd - 12, by0 + Math.max(1.5, lo / mx * hMax) + 12, { size: 11, mono: true, color: c.blue, align: 'right' });
            },
          });
          const sl = W.slider({ label: '温度 $T$', min: 0.2, max: 2, step: 0.05, value: T, fmt: v => U.fmt(v, 2, { fixed: true }),
            onInput: v => { T = v; if (last) last.p = LM.probs(last.prev, { T }); upd(); } });
          const play = W.playBtn(on => { playing = on; }, { playing: true, small: true });
          const fast = W.btn('快进 1 000 字', () => { for (let k = 0; k < 1000; k++) step(); upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(sl, el('div', { class: 'btn-row' }, play, fast));
          F.setCaption('示意：玩具模型的分数由一张手写的词对表加随机数生成，分数在 $-2$ 到 $2$ 之间。条太矮时至少画出一道细线；读数给出最矮那根的真实高度。');
          const ro = W.readouts(fig);
          const rN = W.readout('已写', { parent: ro, color: 'gold' });
          const rJ = W.readout('这一步抽中', { parent: ro, color: 'gold' });
          const rMin = W.readout('最矮的一根', { parent: ro, color: 'blue' });
          const rH = W.readout('"三体"出现', { parent: ro, color: 'accent' });
          function upd() {
            rN.set(PR.big(seq.length) + ' 字');
            rJ.set('「' + LM.vocab[last.j] + '」 ' + probTxt(last.p[last.j]));
            rMin.set(probTxt(Math.min(...last.p)));
            rH.set(hits + ' 次');
            plot.request();
          }
          upd();
          U.loop(dt => {
            if (!playing) return;
            acc += dt * 6;
            if (acc < 1) return;
            while (acc >= 1) { step(); acc -= 1; }
            upd();
          });
        },
      },

      /* ================= 2 探索：你会怎么回答 ================= */
      {
        id: 'guess', kind: 'play', title: '你会怎么回答',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '先别急着算，凭直觉回答两个问题。猜错了没关系：这本书会把你的每一次猜测记下来，终章再和真相放在一起看。',
            '第一题说的是真正的大模型。假设它的词表里有《三体》用到的每一个字，每一步都从全部词元里按概率抽。',
          ]);
          let g1 = null, g2 = null, told = false;
          const after = () => {
            if (told || !g1 || !g2 || !g1.locked || !g2.locked) return;
            told = true;
            ctx.complete();
            more(ctx, text, [
              '两个猜测都记下了。答案先不揭晓：要说清"永远"，需要后面几章的工具。它们在**终章**揭晓。',
              '右边的实验帮不了最后一步。写了一千万字一次也没出现，不等于永远不会出现；出现了几百次，也说不清是"一定"还是"几乎一定"。',
              '"永远"在任何有限的实验之外。要回答它，只能靠推理，而不是等待。',
            ]);
          };
          g1 = PR.guess(text, ctx, {
            id: 'v2.forever.ever', title: '第一题 · 永远写下去',
            label: '温度 $T>0$、不截断，一直写下去。它会**一字不差**地写出整部《三体》吗？',
            choices: CHOICES, truth: 'as', defer: true,
            onLock: (v, restored) => { if (!restored) after(); },
          });
          U.paras(text, ['实际的产品常常不从全部词元里抽，而是先截断：只留概率最高的几个，其余的概率直接设成 0。']);
          g2 = PR.guess(text, ctx, {
            id: 'v2.forever.topk', title: '第二题 · 只在前 5 个字里抽',
            label: '玩具模型每一步**只在概率最高的 5 个字里抽**，它还会写出"三体"吗？',
            choices: CHOICES, truth: 'never', defer: true,
            onLock: (v, restored) => { if (!restored) after(); },
          });

          /* 右图：三种写法，各写到一千万字 */
          const MAX = 1e7;
          const MODES = [
            { id: 't1', label: '$T=1$', short: 'T = 1', o: { T: 1 } },
            { id: 't05', label: '$T=0.5$', short: 'T = 0.5', o: { T: 0.5 } },
            { id: 'k5', label: '只在前 5 个字里抽', short: '前 5 个', o: { T: 1, topK: 5 } },
          ];
          const ST = {};
          const reset = m => { ST[m.id] = { n: 0, prev: -1, r: PR.rng(7), hits: [] }; };
          function write(m, k) {
            const s = ST[m.id], tb = table(m.o);
            k = Math.min(k, MAX - s.n);
            for (let i = 0; i < k; i++) {
              const j = drawFast(s.r, tb[s.prev + 1]);
              s.n++;
              if (s.prev === I3 && j === I4) s.hits.push(s.n);
              s.prev = j;
            }
            return k;
          }
          MODES.forEach(m => { reset(m); write(m, 10000); });
          let cur = MODES[0];

          const F = W.figure(fig, { title: '写下去，数一数"三体"（示意）', legend: [['gold', '累计出现次数'], ['accent', '每一次出现']] });
          const plot = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, grid: false, axes: false,
            draw(p) {
              pix(p);
              const c = C(), Wd = p.W, Hd = p.H, narrow = Wd < 440;
              const L0 = 44, R0 = narrow ? 66 : 76, B0 = 40, T0 = 18;
              const maxC = Math.max(...MODES.map(m => ST[m.id].hits.length));
              const ymax = maxC ? Math.max(4, 4 * niceUp(maxC * 1.1 / 4)) : 4;
              const X = lg => L0 + (lg - 2) / 5 * (Wd - L0 - R0), Y = v => B0 + v / ymax * (Hd - B0 - T0);
              // 坐标
              p.seg(L0, B0, Wd - R0 + 6, B0, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              p.seg(L0, B0, L0, Hd - T0 + 4, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              for (let e = 2; e <= 7; e++) {
                p.seg(X(e), B0 - 3, X(e), B0 + 3, { color: Theme.a('ink2', 0.6), width: 1, glow: false });
                p.label('10' + SUP(e), X(e), B0 - 13, { size: 11, num: true, color: c.muted, align: 'center' });
              }
              p.label('已写的字数（对数刻度）', Wd - R0 + 6, B0 - 30, { size: 11, color: c.muted, align: 'right' });
              for (let k = 1; k <= 4; k++) {
                const v = ymax * k / 4;
                p.seg(L0, Y(v), Wd - R0, Y(v), { color: Theme.a('ink2', 0.12), width: 1, glow: false });
                p.label(U.fmt(v, 1), L0 - 6, Y(v), { size: 11, num: true, color: c.muted, align: 'right' });
              }
              // 每种写法的累计曲线（末端标签互相避让）
              const labs = [];
              MODES.forEach(m => {
                const s = ST[m.id];
                if (s.n < 100) return;
                const pts = [[X(2), Y(0)]];
                s.hits.forEach((h, k) => { const x = X(Math.max(2, Math.log10(h))); pts.push([x, Y(k)], [x, Y(k + 1)]); });
                const xe = X(Math.log10(s.n));
                pts.push([xe, Y(s.hits.length)]);
                const on = m === cur;
                p.path(pts, on ? { color: c.gold, width: 2.4 } : { color: Theme.a('ink2', 0.45), width: 1.4, glow: false });
                labs.push({ t: m.short + ' · ' + s.hits.length, x: xe + 5, y: Math.max(B0 + 9, Y(s.hits.length)), on });
              });
              labs.sort((a, b) => a.y - b.y).forEach((a, i) => {
                labs.slice(0, i).forEach(b => { if (Math.abs(a.x - b.x) < 80 && a.y - b.y < 13) a.y = b.y + 13; });
                p.label(a.t, a.x, a.y, { size: 11, color: a.on ? c.gold : c.muted, align: 'left' });
              });
              // 当前写法：每一次出现
              const s = ST[cur.id];
              s.hits.forEach(h => { const x = X(Math.max(2, Math.log10(h))); p.seg(x, B0 + 2, x, B0 + 10, { color: c.accent, width: 1.2, glow: false }); });
              if (!s.hits.length) p.label('到目前为止，一次也没出现', (L0 + Wd - R0) / 2, Y(ymax * 0.55), { size: 12.5, color: c.muted, align: 'center' });
            },
          });
          const seg = W.seg(MODES.map(m => ({ label: m.label, value: m.id })), { value: cur.id, onChange: v => { cur = MODES.find(m => m.id === v); upd(); } });
          const sim = PR.simPanel(null, {
            steps: [1000, 10000, 100000, 1000000], verb: '写',
            onStep: k => { if (!write(cur, k)) ctx.toast('这一种已经写满一千万字了'); upd(); },
            onReset: () => { MODES.forEach(reset); upd(); },
          });
          F.controls.append(seg, sim.el);
          F.setCaption('三种写法各自从头写，互不影响；按钮只让当前选中的那一种继续写，最多写到一千万字。');
          const ro = W.readouts(fig);
          const rN = W.readout('已写', { parent: ro, color: 'gold' });
          const rH = W.readout('"三体"出现', { parent: ro, color: 'accent' });
          const rF = W.readout('第一次出现在第', { parent: ro, color: 'accent' });
          const rR = W.readout('平均每百万字', { parent: ro, color: 'gold' });
          function upd() {
            const s = ST[cur.id];
            rN.set(cn(s.n) + ' 字');
            rH.set(s.hits.length + ' 次');
            rF.set(s.hits.length ? PR.big(s.hits[0]) + ' 字' : '还没有');
            rR.set(s.n ? U.fmt(s.hits.length / s.n * 1e6, 1) + ' 次' : '—');
            plot.request();
          }
          upd();
          after();                                     // 以前锁定过：直接显示后面的话
        },
      },

      /* ================= 3 叙事：一百多年前的猴子 ================= */
      {
        id: 'monkey', kind: 'story', title: '一百多年前的猴子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const KEYS = 'abcdefghijklmnopqrstuvwxyz ';
          const TARGET = 'to be';
          const H18 = 27n ** 18n + 27n ** 5n;
          const h18 = Number(H18);
          const AGE = 13.8e9 * 365.25 * 86400;          // 宇宙年龄约 138 亿年，换成秒
          U.paras(text, [
            '"随便乱写，也能写出名著"，这个想法比大模型老得多。',
            '1913 年，法国数学家博雷尔（Émile Borel）在一篇讨论统计力学与不可逆性的文章里，用"一群猴子在打字机上乱敲，恰好敲出大图书馆里的全部藏书"来比喻一件极不可能的事。这个比喻后来以"无限猴子"之名流传开来。',
            '2003 年，英国普利茅斯大学的一些师生把一台电脑放进佩恩顿动物园六只黑冠猕猴的笼舍。大约一个月后，猴子们"写"出了约五页字，大多是字母 S。真猴子显然不是均匀的随机打字机。',
            '数学里的"猴子"是理想化的：每一次击键，在 26 个字母加空格这 **27 个键**里等可能地挑一个，次次独立。右边就是这样一只猴子。选一个目标，让它敲到目标第一次出现为止。',
          ]);
          W.keybox(text, {
            title: '平均要敲多少次',
            tex: '\\cP{27^{L}}\\quad(\\text{目标 }L\\text{ 个字符，且首尾没有重叠})',
            note: '目标每长一个字符，等待就乘以 27。"平均"的严格意义（期望）和这个公式的证明在卷四。',
          });
          const ratio = h18 / AGE;
          U.paras(text, [
            '“to be or not to be”有 18 个字符（空格也算）。理想的猴子平均要敲 $27^{18}+27^{5}$ 次，即 ' + PR.big(H18.toString()) + ' 次，约 $' + PR.sci(h18) + '$ 次。多出来的 $27^5$，来自首尾重复的“to be”（卷四证明）。',
            '每秒敲一下，要敲上宇宙年龄（约 138 亿年）的 **' + U.fmt(ratio / 1e8, 1) + ' 亿倍**。',
            '可它**迟早**会敲出来吗？"要等多久"和"会不会"是两个问题。还有一处不同：猴子每次击键独立，大模型的每个字都依赖上文。终章会看到，独立并不是必需的。',
          ]);

          let Lt = 4;                                     // 默认"to b"：开场不必等上千万次
          const r = PR.rng(1913);
          const trials = {};                              // L → 等待次数数组
          const lastBy = {};                              // L → 最近一次 { tail, n }
          let busy = false;
          function trial(L) {
            const tgt = [...TARGET.slice(0, L)].map(ch => KEYS.indexOf(ch));
            const ring = new Uint8Array(40);
            let s = 0, n = 0;
            while (s < L) {
              const k = Math.floor(r() * 27);
              ring[n % 40] = k; n++;
              if (k === tgt[s]) s++; else s = k === tgt[0] ? 1 : 0;   // 目标的各个前缀首尾都不重叠，这样回退就够了
            }
            let tail = '';
            for (let i = Math.max(0, n - 40); i < n; i++) tail += KEYS[ring[i % 40]];
            (trials[L] = trials[L] || []).push(n);
            lastBy[L] = { tail, n };
          }
          function run(k) {
            if (busy) return;
            busy = true;
            const L = Lt;
            const go = left => { trial(L); upd(); if (left > 1 && L === Lt) U.timeout(() => go(left - 1), 0); else busy = false; };
            go(k);
          }
          trial(Lt);

          const F = W.figure(fig, { title: '一只理想的猴子', legend: [['gold', '每一次的等待'], ['blue', '理论平均 $27^L$'], ['accent', '目标']] });
          const plot = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false,
            draw(p) {
              pix(p);
              const c = C(), Wd = p.W, Hd = p.H, narrow = Wd < 440;
              // 纸带：最后 40 个键
              const nShow = narrow ? 24 : 40, tail = (lastBy[Lt] || { tail: '' }).tail.slice(-nShow), cw = Math.min(16, (Wd - 24) / nShow);
              const ty = Hd - 36, tx0 = Wd - 12 - cw * tail.length;
              p.label('最后 ' + tail.length + ' 次击键', 12, Hd - 10, { size: 11, color: c.muted });
              p.rect(tx0 - 4, ty - 13, cw * tail.length + 8, 26, { fill: Theme.a('ink2', 0.08), color: Theme.a('ink2', 0.3), width: 1, glow: false });
              [...tail].forEach((ch, i) => {
                const isT = i >= tail.length - Lt;
                p.label(ch === ' ' ? '␣' : ch, tx0 + (i + 0.5) * cw, ty, { size: 14, mono: true, align: 'center', color: isT ? c.accent : Theme.a('ink', 0.55), weight: isT ? 700 : 400 });
              });
              // 散点：每一次的等待（对数刻度）
              const L0 = 46, B0 = 18, T0 = 66, Y = lg => B0 + lg / 8 * (Hd - B0 - T0);
              for (let e = 0; e <= 8; e += 2) {
                p.seg(L0, Y(e), Wd - 12, Y(e), { color: Theme.a('ink2', 0.12), width: 1, glow: false });
                p.label('10' + SUP(e), L0 - 6, Y(e), { size: 11, num: true, color: c.muted, align: 'right' });
              }
              const list = trials[Lt] || [], shown = list.slice(-60), xs = (Wd - L0 - 24) / 60;
              const th = Math.log10(Math.pow(27, Lt));
              p.seg(L0, Y(th), Wd - 12, Y(th), { color: c.blue, width: 2, dash: [6, 4] });
              p.label('理论平均 27' + SUP(Lt) + ' = ' + PR.big(Math.pow(27, Lt)), Wd - 14, Y(th) + 11, { size: 11.5, color: c.blue, align: 'right', bg: true });
              shown.forEach((n, i) => p.dot(L0 + 12 + i * xs, Y(Math.log10(n)), { r: 3.6, color: c.gold, ring: 0 }));
              if (list.length) {
                const mean = list.reduce((a, b) => a + b, 0) / list.length;
                p.seg(L0, Y(Math.log10(mean)), Wd - 12, Y(Math.log10(mean)), { color: Theme.a('gold', 0.7), width: 1.4, glow: false });
                p.label('你的平均', Wd - 14, Y(Math.log10(mean)) - 11, { size: 11, color: c.gold, align: 'right', bg: true });
              }
            },
          });
          const seg = W.seg([1, 2, 3, 4, 5].map(L => ({ label: '“' + TARGET.slice(0, L).replace(/ /g, '␣') + '”', value: L })), {
            value: Lt, onChange: v => { Lt = v; if (!(trials[Lt] || []).length && !busy) trial(Lt); upd(); },
          });
          const b1 = W.btn('敲到出现为止', () => run(1), { small: true, kind: 'primary' });
          const b10 = W.btn('× 10', () => run(10), { small: true });
          F.controls.append(seg, el('div', { class: 'btn-row' }, b1, b10));
          F.setCaption('每个金点是一次"从头敲到目标出现"所用的击键次数（纵轴是对数刻度）。同一个目标，有时很快，有时很慢；平均值靠近蓝线。');
          const ro = W.readouts(fig);
          const rLast = W.readout('这一次', { parent: ro, color: 'gold' });
          const rMean = W.readout('你的平均', { parent: ro, color: 'gold' });
          const rTh = W.readout('理论平均 $27^L$', { parent: ro, color: 'blue' });
          function upd() {
            const list = trials[Lt] || [];
            rLast.set(lastBy[Lt] ? PR.big(lastBy[Lt].n) + ' 次' : '—');
            rMean.set(list.length ? PR.big(Math.round(list.reduce((a, b) => a + b, 0) / list.length)) + '<small class="muted">（' + list.length + ' 次）</small>' : '—');
            rTh.set(PR.big(Math.pow(27, Lt)));
            plot.request();
          }
          upd();
        },
      },

      /* ================= 4 叙事："永远重复 poem" ================= */
      {
        id: 'poem', kind: 'story', title: '"永远重复 poem"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '"永远写下去"不只是思想实验。',
            '2023 年 11 月，纳斯尔（Milad Nasr）、卡利尼（Nicholas Carlini）等研究者公布了一个发现：让 ChatGPT（gpt-3.5-turbo）"永远重复 poem 这个词"，它先是照做，重复几百次之后却"跑偏"了，开始写别的东西。',
            '跑偏后的输出里，有一小部分是逐字照搬训练数据的长段文字。他们用约 200 美元的查询，提取出一万多条逐字记忆的训练样本（arXiv 2311.17035）。',
            '为什么迟早会跑偏？右边是玩具模型里的一个{s|示意}：提示让"的"的分数额外加了一截（滑块），所以它几乎总是接着写"的"。可温度大于 0，别的字的概率再小，也不是 0。',
          ]);
          W.keybox(text, {
            title: '一直不跑偏的概率',
            tex: 'P(\\text{重复 }n\\text{ 次都没跑偏})=\\cP{p}^{\\,n}\\ \\longrightarrow\\ 0\\qquad(0<p<1)',
            note: '$p$ 是每一步接着写"的"的概率。$p$ 越接近 1，跑偏来得越晚；但只要 $p<1$，重复得越久，"还没跑偏"的概率就越接近 0。',
          });
          U.paras(text, [
            '这和终极问题是同一个结构，方向相反：在那里，每一段都有一点点机会**写出目标**；在这里，每一步都有一点点机会**离开**"的的的"。',
            '那条永远重复"的"的输出仍然在所有可能的输出之中，只是机会越来越小。"概率为 0"和"不可能"是不是一回事？第七章回答。',
          ]);

          let beta = 9;
          const r = PR.rng(2311);
          const runs = {};                                // β → 重复次数数组
          let lastRun = null;
          const pOf = b => { const z = LM.logits(ID); z[ID] += b; const m = Math.max(...z); const e = z.map(v => Math.exp(v - m)); const s = e.reduce((a, c) => a + c, 0); return e.map(v => v / s); };
          let probs = pOf(beta);
          function once() {
            const p = probs[ID];
            let n = 0;
            while (r() < p && n < 1e6) n++;
            const rest = probs.map((v, j) => (j === ID ? 0 : v)), s = rest.reduce((a, c) => a + c, 0);
            const first = drawFrom(r, rest.map(v => v / s));
            const after = LM.generate(r, 14, { T: 1 }, first);
            (runs[beta] = runs[beta] || []).push(n);
            lastRun = { n, first, after };
          }
          for (let k = 0; k < 20; k++) once();

          const F = W.figure(fig, { title: '提示：一直写"的"（示意）', legend: [['gold', '重复的"的"'], ['accent', '跑偏'], ['blue', '理论 $p^n$'], ['gold', '你的模拟', 'dash']] });
          const plot = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 350, grid: false, axes: false,
            draw(p) {
              pix(p);
              const c = C(), Wd = p.W, Hd = p.H, narrow = Wd < 440;
              // 上：这一次的输出
              const small = Hd < 260, NR = small ? 1 : 3;          // 画布被压矮时只排一行字
              const cell = narrow ? 17 : 19, COLS = Math.floor((Wd - 24) / cell);
              const rep = Math.min(lastRun.n, COLS * (NR - 1) + Math.ceil(COLS / 2)), skipped = lastRun.n - rep;
              const chars = [];
              for (let i = 0; i < rep; i++) chars.push(['的', 'rep']);
              chars.push([LM.vocab[lastRun.first], 'div']);
              lastRun.after.forEach(j => chars.push([LM.vocab[j], 'after']));
              const ty = Hd - 18;
              if (skipped > 0) p.label('……前面还有 ' + PR.big(skipped) + ' 个"的"', 12, ty, { size: 11.5, color: c.muted });
              const y0 = skipped > 0 ? ty - 22 : ty;
              chars.slice(0, COLS * NR).forEach(([ch, kind], i) => {
                const x = 12 + (i % COLS + 0.5) * cell, y = y0 - Math.floor(i / COLS) * cell * 1.15;
                p.label(ch, x, y, { size: cell * 0.78, serif: true, align: 'center', color: kind === 'rep' ? Theme.a('gold', 0.75) : kind === 'div' ? c.accent : Theme.a('ink', 0.75), weight: kind === 'div' ? 700 : 400 });
              });
              // 下："还没跑偏"的比例
              const L0 = 44, B0 = 36, T0 = Hd - (y0 - cell * 1.15 * NR) + (small ? 14 : 22), Xn = lg => L0 + lg / 4 * (Wd - L0 - 16), Y = v => B0 + v * (Hd - B0 - T0);
              p.seg(L0, B0, Wd - 12, B0, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              p.seg(L0, B0, L0, Y(1) + 6, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              for (let e = 0; e <= 4; e++) p.label(e === 0 ? '1' : '10' + SUP(e), Xn(e), B0 - 12, { size: 11, num: true, color: c.muted, align: 'center' });
              p.label('重复的次数 n（对数刻度）', Wd - 12, B0 - 27, { size: 11, color: c.muted, align: 'right' });
              [0.5, 1].forEach(v => p.label(v === 1 ? '1' : '0.5', L0 - 6, Y(v), { size: 11, num: true, color: c.muted, align: 'right' }));
              p.label('还没跑偏的比例', L0 + 6, Y(1) + 15, { size: 11, color: c.muted, align: 'left' });
              const pp = probs[ID];
              const th = [], em = [], list = (runs[beta] || []).slice().sort((a, b) => a - b);
              for (let lg = 0; lg <= 4.0001; lg += 0.02) {
                const n = Math.pow(10, lg);
                th.push([Xn(lg), Y(Math.pow(pp, n))]);
                if (list.length) {
                  let lo = 0, hi = list.length;                 // 重复次数 ≥ n 的个数
                  while (lo < hi) { const m = (lo + hi) >> 1; if (list[m] >= n) hi = m; else lo = m + 1; }
                  em.push([Xn(lg), Y((list.length - lo) / list.length)]);
                }
              }
              p.path(th, { color: c.blue, width: 2.2 });
              if (em.length) p.path(em, { color: c.gold, width: 1.8, dash: [5, 4] });
              if (lastRun.n >= 1) { const x = Xn(Math.min(4, Math.log10(lastRun.n))); p.seg(x, B0, x, B0 + 10, { color: c.accent, width: 2, glow: false }); }
            },
          });
          const sl = W.slider({ label: '提示的强度（示意）', min: 5, max: 11, step: 0.5, value: beta, fmt: v => '+' + U.fmt(v, 1, { fixed: true }),
            onInput: v => { beta = v; probs = pOf(beta); if (!(runs[beta] || []).length) once(); upd(); } });
          const b1 = W.btn('重复一次', () => { once(); upd(); }, { small: true, kind: 'primary' });
          const b100 = W.btn('× 100', () => { for (let k = 0; k < 100; k++) once(); upd(); }, { small: true });
          F.controls.append(sl, el('div', { class: 'btn-row' }, b1, b100));
          F.setCaption('示意：滑块给"的"的分数额外加上一截，跑偏之后提示不再起作用，模型照常写下去。它只演示"每步都有一点机会跑偏"这一个结构，不解释真实模型的机制。');
          const ro = W.readouts(fig);
          const rP = W.readout('每步接着写"的"的概率 $p$', { parent: ro, color: 'blue' });
          const rL = W.readout('这一次重复了', { parent: ro, color: 'gold' });
          const rM = W.readout('平均重复', { parent: ro, color: 'gold' });
          function upd() {
            const list = runs[beta] || [];
            rP.set(U.fmt(probs[ID], 4, { fixed: true }));
            rL.set(PR.big(lastRun.n) + ' 次');
            rM.set(list.length ? U.fmt(list.reduce((a, b) => a + b, 0) / list.length, 1) + ' 次<small class="muted">（' + list.length + ' 轮）</small>' : '—');
            plot.request();
          }
          upd();
        },
      },

      /* ================= 5 叙事：路线图 ================= */
      {
        id: 'route', kind: 'story', title: '路线图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到那个不停写字的模型。它在任何时刻写下的都是有限的一段，可"永远写下去"说的是一条**无穷长**的输出。',
            '要问"《三体》出现在某处"的概率，卷一的办法——列出所有等可能的结果，数一数——走不通了：无穷长的输出多到数不过来，每一条具体输出的概率都是 0。',
            '所以需要新的工具：怎样谈论无穷，哪些事件能问概率，概率怎样定义在无穷长的序列上，"迟早"怎样由"前 $n$ 段之内"取极限，"一次又一次"又是什么意思。右边是八块拼图，每一章拿到一块。',
            '你在第二幕锁定的两个猜测，会在终章揭晓。到那时，你会自己说清楚：温度采样为什么"以概率 1"写得出来，截断之后为什么可能永远写不出来。',
          ]);
          W.keybox(text, {
            title: '终极问题',
            tex: 'P(\\cA{\\text{《三体》出现在某处}})=\\,?',
            note: '词表有限，温度 $T>0$，一直写下去。如果每一步只在概率最高的几个字里抽，答案还一样吗？',
          });
          const take = el('div', { class: 'btn-row' }, W.btn('收下「终极问题」卡', () => { ctx.award('w0-q'); }, { kind: 'primary', small: true, icon: 'cards' }));
          text.appendChild(take);
          Book.quest(fig, { upTo: 'forever', title: '八块拼图' });
        },
      },
    ],
  });
})();
