/* =========================================================
   《偶然》卷一 · 序章 被标记的作文（终极问题）
   ---------------------------------------------------------
   幕表：
     1 redlight   · story   · 红灯亮了（示意的检测器界面 + 两团分数；拖动门槛，检出率与误报率此消彼长）
     2 firstguess · play    · 你会怎么判（两次 PR.guess：v1.flagged.post、v1.flagged.three；不揭晓，终章揭晓）
     3 thousand   · lesson  · 一千篇作文（PR.people：1000 篇，朱 AI / 蓝 人写，绿框 = 被标记；滑块：用 AI 的比例）
     4 ancestor   · story   · 同样的错误，二十多年前（萨莉·克拉克案；对数尺上"相乘 = 接起来"，第二段的长短示意相依）
     5 route      · story   · 路线图（Book.quest；授卡 o0-q）
   公式卡：o0-q（终极问题）
   色彩：AI 写的 / 关注的事件 朱；人写的 蓝；被标记 / 已知条件 绿；读者的猜测、你的作文 金。
   规格见 ouran/VOLUME1.md 第五节。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const DET = PR.DET;
  const PRIOR = 0.2;                                   // 终极问题的默认先验：全班两成作文用了 AI

  Book.card({
    id: 'o0-q', chapter: 'flagged', name: '终极问题',
    formula: 'P(\\cA{\\text{AI}}\\mid\\cB{\\text{报警}})=\\,?',
    desc: '一个 AI 检测器对 AI 写的文本能标出 26%，对人写的文本误标 9%。一篇被它标记的作文，真是 AI 写的概率是多少？三个检测器都报警呢？到终章，你会用贝叶斯公式和一个相依的模型把这两个数都算出来。',
  });

  /* ---------- 小工具 ---------- */
  /** 标准正态分布函数（Abramowitz–Stegun 7.1.26，误差 < 1.5e-7） */
  function Phi(z) {
    const s = z < 0 ? -1 : 1, x = Math.abs(z) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + s * y);
  }
  function PhiInv(p) { let lo = -8, hi = 8; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  const pct1 = p => U.fmt(p * 100, 1) + '%';           // 26%、25.7%
  const pct0 = p => Math.round(p * 100) + '%';
  const more = (ctx, parent, paras) => {
    const tmp = el('div');
    U.paras(tmp, paras);
    const els = Array.from(tmp.children);
    if (!ctx.more(els)) els.forEach(e => parent.appendChild(e));
  };
  /** 终极问题的两个真值（先验 20%）：一个红灯；三个红灯（PR.LATENT 的示意相依模型） */
  const truthOne = () => PR.bayes(PRIOR, DET.tpr, DET.fpr);
  const truthThree = () => PR.bayes(PRIOR, PR.allFlag(PR.LATENT.ai, 3), PR.allFlag(PR.LATENT.human, 3));

  /* ---------- 第一幕的示意分数：两团等宽的钟形，按 26% / 9% 校准 ---------- */
  const SIG = 12, T0 = 60, MINE = 66;
  const MU_H = T0 - SIG * PhiInv(1 - DET.fpr);         // 人写：超过 T0 的占 9%
  const MU_A = T0 - SIG * PhiInv(1 - DET.tpr);         // AI 写：超过 T0 的占 26%
  const bump = (x, mu) => Math.exp(-0.5 * Math.pow((x - mu) / SIG, 2));
  const over = (t, mu) => 1 - Phi((t - mu) / SIG);

  Book.chapter({
    id: "flagged",
    title: "被标记的作文",
    subtitle: "终极问题",
    blurb: "一个检测器亮了红灯：它\"只有 9% 的误报率\"，这到底意味着什么。",
    question: "检测器说你的作文\"可能是 AI 写的\"，它的误报率只有 9%。**这是不是说，你只有 9% 的可能是被冤枉的？**",
    outro: "一个红灯背后，藏着好几个不同的概率。接下来八章，我们一块一块地拿到把它们分清楚的工具。",
    scenes: [
      /* ================= 1 叙事：红灯亮了 ================= */
      {
        id: 'redlight', kind: 'story', title: '红灯亮了',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '设想你交了一篇作文。老师把它贴进一个 AI 文本检测器，屏幕上跳出一行字：**可能是 AI 写的**。',
            '检测器的说明写着两个数：AI 写的文本，它能标出 {a|26%}；人写的文本，它会误标 {p|9%}。',
            '这两个数不是编的。2023 年 1 月 31 日，OpenAI 发布了自己的 AI 文本分类器，公布的正是这份成绩。同年 7 月 20 日，OpenAI 以"准确率低"为由把它下线了。',
            '这类检测器大多先给文本打一个"像 AI 的程度"的分数，再和一道{b|门槛}比：分数过了门槛，就亮红灯。',
            '右图是一个示意：{p|蓝色}一团是人写文本的分数，{a|朱色}一团是 AI 写文本的分数，两团重叠得很厉害。拖动绿色的门槛，看两个数怎样此消彼长。',
          ]);
          W.callout(text, {
            kind: 'key', title: '终极问题',
            text: '红灯亮了。**你真的用了 AI 的概率有多大？换三个检测器都报警，就能确定了吗？**',
          });
          U.paras(text, [
            '门槛放低，能抓住更多 AI 写的作文，也会冤枉更多人；门槛抬高，冤枉的人少了，漏掉的也多了。只要两团分数有重叠，就没有一道门槛能让两个数同时变好。',
            '可无论门槛放在哪里，老师面对的都是同一个问题：**这一篇**被标记了，它是谁写的？下一幕，先凭直觉猜一猜。',
          ]);

          let thr = T0;
          const F = W.figure(fig, { title: '一个检测器（示意）', legend: [['blue', '人写的'], ['accent', 'AI 写的'], ['green', '过了门槛 · 亮红灯'], ['gold', '你的作文']] });
          const p = new Plot(F.body, {
            xmin: -6, xmax: 106, ymin: -0.62, ymax: 1.62, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C(), narrow = p.W < 440, Y = 0.85;
              const flagged = MINE >= thr;
              // 示意的检测器屏幕
              p.rect(0, 1.1, 100, 0.44, { fill: Theme.a('ink2', 0.08), color: Theme.a('ink2', 0.45), width: 1.2, glow: false });
              const lx = narrow ? 8 : 6;
              p.dot(lx, 1.32, flagged ? { r: 9, color: c.accent, halo: true, ring: 0 } : { r: 9, color: Theme.a('ink2', 0.3), glow: false, ring: 0 });
              const tx = lx + (narrow ? 7 : 5);
              if (p.sy(0.44) >= 46) {
                p.label(flagged ? '检测结果：可能是 AI 写的' : '检测结果：未达到标记门槛', tx, 1.4, { size: narrow ? 12.5 : 14, weight: 600, color: flagged ? c.accent : c.muted });
                p.label('你的作文 · 分数 ' + MINE + ' · 门槛 ' + U.fmt(thr, 1), tx, 1.22, { size: narrow ? 11 : 12, mono: true, color: c.ink2 });
              } else {
                p.label((flagged ? '可能是 AI 写的' : '未达到标记门槛') + ' · 分数 ' + MINE, tx, 1.32, { size: 12, weight: 600, color: flagged ? c.accent : c.muted });
              }
              // 两团分数：整体淡填，过门槛的尾巴加深
              const tail = (mu, col) => {
                const pts = [[thr, 0]];
                for (let x = thr; x <= 100; x += 0.5) pts.push([x, Y * bump(x, mu)]);
                pts.push([100, Y * bump(100, mu)], [100, 0]);
                p.poly(pts, { fill: Theme.a(col, 0.42), stroke: false });
              };
              const whole = (mu, col) => {
                const pts = [[0, 0]];
                for (let x = 0; x <= 100; x += 0.5) pts.push([x, Y * bump(x, mu)]);
                pts.push([100, 0]);
                p.poly(pts, { fill: Theme.a(col, 0.08), stroke: false });
              };
              whole(MU_H, c.blue); whole(MU_A, c.accent);
              tail(MU_H, c.blue); tail(MU_A, c.accent);
              p.fn(x => Y * bump(x, MU_H), { color: c.blue, width: 2.2, from: 0, to: 100 });
              p.fn(x => Y * bump(x, MU_A), { color: c.accent, width: 2.2, from: 0, to: 100 });
              const xh = MU_H - 1.3 * SIG, xa = MU_A + 1.3 * SIG;
              p.label('人写的文本', xh - 1, Y * bump(xh, MU_H) + 0.07, { size: 12, color: c.blue, align: 'right', bg: true });
              p.label('AI 写的文本', xa + 1, Y * bump(xa, MU_A) + 0.07, { size: 12, color: c.accent, align: 'left', bg: true });
              // 分数条
              p.rect(0, -0.2, 100, 0.1, { fill: Theme.a('ink2', 0.14), stroke: false });
              p.rect(thr, -0.2, 100 - thr, 0.1, { fill: Theme.a('green', 0.55), stroke: false });
              p.seg(0, 0, 100, 0, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              for (let k = 0; k <= 100; k += 20) p.label(String(k), k, -0.31, { size: 11, num: true, color: c.muted, align: 'center' });
              // 门槛
              p.seg(thr, -0.22, thr, 1.0, { color: c.green, width: 2 });
              p.label('门槛', thr, 1.0, { dx: 6, dy: 2, size: 12, color: c.green, bg: true });
              // 你的作文
              p.seg(MINE, -0.24, MINE, -0.06, { color: c.gold, width: 2.4 });
              p.label('你的作文', MINE, -0.47, { size: 12, color: c.gold, align: 'center', bg: true });
              p.label('"像 AI 的程度"分数（示意）', 0, -0.47, { size: 11, color: c.muted, align: 'left' });
            },
          });
          p.handle({ get: () => [thr, -0.15], set: x => setThr(x), color: 'green' });
          const sl = W.slider({ label: '门槛', min: 10, max: 95, step: 0.5, value: thr, color: 'green', fmt: v => U.fmt(v, 1), onInput: v => setThr(v, true) });
          const reset = W.btn('OpenAI 的门槛（26% / 9%）', () => setThr(T0), { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sl, reset);
          F.setCaption('示意：两团钟形的分数是虚构的，只按 OpenAI 公布的 26% 与 9% 校准。绿色区域里的作文都会亮红灯：朱色的深色部分是检出的 AI 作文，蓝色的深色部分是被冤枉的人。');
          const ro = W.readouts(fig);
          const rT = W.readout('检出率（AI 写的被标出）', { parent: ro, color: 'accent' });
          const rF = W.readout('误报率（人写的被误标）', { parent: ro, color: 'blue' });
          const rM = W.readout('你的作文', { parent: ro, color: 'gold' });
          function setThr(v, fromSlider) {
            thr = U.clamp(Math.round(v * 2) / 2, 10, 95);
            if (!fromSlider) sl.value = thr;
            rT.set(pct1(over(thr, MU_A)));
            rF.set(pct1(over(thr, MU_H)));
            rM.set(MINE >= thr ? '红灯' : '不亮');
            p.request();
          }
          setThr(thr);
        },
      },

      /* ================= 2 探索：你会怎么判 ================= */
      {
        id: 'firstguess', kind: 'play', title: '你会怎么判',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '先别急着算，凭第一感觉回答两个问题。猜错了没关系：这本书会把你的每一次猜测记下来，最后和真相放在一起看。',
            '为了让问题有确定的答案，做一个假设：全班的作文里，**两成**用了 AI（{a|20%}）。检测器的成绩照旧：AI 写的标出 {a|26%}，人写的误标 {p|9%}。',
          ]);
          let g1 = null, g2 = null, told = false;
          const after = () => {
            if (told || !g1 || !g2 || !g1.locked || !g2.locked) return;
            told = true;
            ctx.complete();
            more(ctx, text, [
              '两个猜测都记下了。答案先不揭晓：要把它们算出来，需要后面几章的工具。它们会在**终章**揭晓，到时候回来对一对。',
              '第二个问题还藏着一处更微妙的地方：三个检测器的判断，是各自独立的吗？会不会在同一类作文上一起看走眼？',
            ]);
          };
          g1 = PR.guess(text, ctx, {
            id: 'v1.flagged.post', title: '第一题 · 一个红灯',
            label: '你的作文被标记了。它**真是 AI 写的**概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: pct0, truth: truthOne, defer: true,
            onLock: (v, restored) => { if (!restored) { after(); upd(); } },
          });
          U.paras(text, ['老师不放心，又找来两个成绩差不多的检测器。结果三个**都**报警了。']);
          g2 = PR.guess(text, ctx, {
            id: 'v1.flagged.three', title: '第二题 · 三个红灯',
            label: '三个检测器都报警。这篇作文真是 AI 写的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: pct0, truth: truthThree, defer: true,
            onLock: (v, restored) => { if (!restored) { after(); upd(); } },
          });
          const sl1 = g1.el.querySelector('.w-slider'), sl2 = g2.el.querySelector('.w-slider');

          const ROW = [0.7, 0.26];
          const F = W.figure(fig, { title: '你的答题卡', legend: [['accent', '先验：两成用了 AI'], ['gold', '你的猜测']] });
          const p = new Plot(F.body, {
            xmin: -0.52, xmax: 1.08, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), narrow = p.W < 440;
              [[g1, 1], [g2, 3]].forEach(([g, n], r) => {
                const y = ROW[r];
                p.label(r === 0 ? '第一题 · 1 个红灯' : '第二题 · 3 个红灯', -0.49, y + 0.15, { size: narrow ? 11.5 : 12.5, weight: 600, color: c.ink2 });
                for (let k = 0; k < 3; k++) {
                  const on = k < n;
                  p.dot(-0.41 + k * 0.12, y, on ? { r: 8, color: c.accent, halo: true, ring: 0 } : { r: 8, color: Theme.a('ink2', 0.22), glow: false, ring: 0 });
                }
                p.rect(0, y - 0.022, 1, 0.044, { fill: Theme.a('ink2', 0.14), stroke: false });
                [0, 0.5, 1].forEach(t => {
                  p.seg(t, y - 0.04, t, y + 0.04, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
                  p.label(t === 0 ? '0' : pct0(t), t, y - 0.1, { size: 11, num: true, color: c.muted, align: 'center' });
                });
                p.seg(PRIOR, y - 0.05, PRIOR, y + 0.05, { color: c.accent, width: 1.6, dash: [3, 3] });
                p.label('先验 ' + pct0(PRIOR), PRIOR, y - 0.1, { size: 11, color: c.accent, align: 'center', bg: true });
                const v = g && g.value != null ? g.value : 0.5, lk = g && g.locked;
                p.seg(v, y, v, y + 0.07, { color: c.gold, width: 1.4, glow: false });
                p.dot(v, y, { r: lk ? 7 : 6, color: c.gold, alpha: lk ? 1 : 0.85 });
                p.label((lk ? '已锁定 ' : '你猜 ') + pct0(v), v, y + 0.12, { size: 12, mono: true, color: c.gold, align: v > 0.8 ? 'right' : v < 0.12 ? 'left' : 'center', bg: true });
              });
            },
          });
          const mkHandle = (getG, getSl, r) => p.handle({
            get: () => { const g = getG(); return [g && g.value != null ? g.value : 0.5, ROW[r]]; },
            set: x => {
              const g = getG();
              if (!g || g.locked) return;
              g.value = U.clamp(Math.round(x * 100) / 100, 0, 1);
              const s = getSl(); if (s) s.value = g.value;
              upd();
            },
            color: 'gold', hidden: () => { const g = getG(); return !g || g.locked; },
          });
          mkHandle(() => g1, () => sl1, 0);
          mkHandle(() => g2, () => sl2, 1);
          F.setCaption('拖动金色的点，或用左边的滑块。锁定之后就不能改了；真相在终章揭晓。');
          const ro = W.readouts(fig);
          const r1 = W.readout('第一题 · 你的猜测', { parent: ro, color: 'gold' });
          const r2 = W.readout('第二题 · 你的猜测', { parent: ro, color: 'gold' });
          const r3 = W.readout('真相', { parent: ro });
          r3.set('终章揭晓');
          let key = '';
          function upd() {
            const k = [g1.value, g1.locked, g2.value, g2.locked].join('|');
            if (k === key) return;
            key = k;
            r1.set(pct0(g1.value) + (g1.locked ? '（已锁定）' : ''));
            r2.set(pct0(g2.value) + (g2.locked ? '（已锁定）' : ''));
            p.request();
          }
          [sl1, sl2].forEach(s => s && s.input.addEventListener('input', upd));
          upd();
          after();                                     // 以前锁定过：直接显示后面的话
        },
      },

      /* ================= 3 讲解：一千篇作文 ================= */
      {
        id: 'thousand', kind: 'lesson', title: '一千篇作文',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const N = 1000;
          const nA0 = Math.round(N * PRIOR), kA0 = Math.round(nA0 * DET.tpr), kH0 = Math.round((N - nA0) * DET.fpr);
          W.why(text, {
            title: '为什么要数一千篇',
            text: '百分数套着百分数，很容易绕晕：哪个该除以哪个？把概率换成一群具体的作文，**数个数**，就不容易出错。',
          });
          U.paras(text, [
            '设想交上来 **' + N + ' 篇**作文。按假设，两成用了 AI：{a|' + nA0 + ' 篇}（朱），其余 {p|' + (N - nA0) + ' 篇}是人写的（蓝）。',
            '检测器扫一遍：AI 写的 ' + nA0 + ' 篇里，26% 被标记，约 {a|' + kA0 + ' 篇}；人写的 ' + (N - nA0) + ' 篇里，9% 被误标，约 {p|' + kH0 + ' 篇}。被标记的作文套上{b|绿框}。',
            '在右图里切换到"只看亮红灯的"，把所有被标记的作文挑出来，排在一起。',
          ]);
          W.callout(text, { kind: 'think', title: '想一想', text: '红灯亮了的这一群里，**朱色占多少**？它和 26%、9% 是什么关系？' });
          U.paras(text, [
            '同一个红灯背后，其实有好几个不同的概率。竖线 $\\mid$ 读作"已知……"或"在……之中"，它们的区别只在于**在哪一群里数**：',
          ]);
          L.ul(text, [
            '$P(\\cB{\\text{报警}}\\mid\\cP{\\text{人写}})$：在人写的作文里数，被标记的占多少。说明书上的 9%。',
            '$P(\\cB{\\text{报警}}\\mid\\cA{\\text{AI}})$：在 AI 写的作文里数。说明书上的 26%。',
          ]);
          L.ul(text, [
            '$P(\\cA{\\text{AI}}\\mid\\cB{\\text{报警}})$：在**被标记的**作文里数，AI 写的占多少。这才是老师需要的数。',
            '$P(\\cB{\\text{报警}})$：在全部作文里数，被标记的占多少。',
          ]);
          U.paras(text, [
            '前两个是检测器的成绩，第三个才是对你的判决。拖动"用 AI 的比例"，看看绿框里朱色的多少怎样跟着变，而 26% 和 9% 一动不动。完整的算法在第五章和第七章。',
          ]);

          // 固定种子：哪些作文是 AI 写的、哪些被标记，排位一次定好，滑块只改变人数
          const r = PR.rng(20230131);
          const order = r.shuffle(U.range(N));         // order[k]：排第 k 的作文在点阵里的位置
          const rankF = U.range(N).map(() => r());     // 决定同一类里先标记谁
          let prior = PRIOR, mode = 'all';
          let isA = [], isF = [], counts = { nA: 0, kA: 0, kH: 0 };
          function rebuild() {
            const nA = Math.round(N * prior), nH = N - nA;
            const kA = Math.round(nA * DET.tpr), kH = Math.round(nH * DET.fpr);
            isA = new Array(N).fill(false); isF = new Array(N).fill(false);
            const A = order.slice(0, nA), H = order.slice(nA);
            A.forEach(i => { isA[i] = true; });
            A.slice().sort((a, b) => rankF[a] - rankF[b]).slice(0, kA).forEach(i => { isF[i] = true; });
            H.slice().sort((a, b) => rankF[a] - rankF[b]).slice(0, kH).forEach(i => { isF[i] = true; });
            counts = { nA, kA, kH };
          }
          rebuild();
          const F = W.figure(fig, { title: '一千篇作文', legend: [['accent', 'AI 写的'], ['blue', '人写的'], ['green', '被标记']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C();
              const ringIn = (n, cols, box, pos, flaggedAt) => {
                // PR.people 在小人太小（画成方块）时不画描边，这里补上
                const rows = Math.ceil(n / cols);
                const pw = Math.abs(p.sx((box[2] - box[0]) / cols)), ph = Math.abs(p.sy((box[3] - box[1]) / rows));
                const s = Math.max(1.5, Math.min(pw, ph * 0.62) * 0.42);
                if (s >= 3) return;
                const h = Math.max(2.2, Math.min(pw, ph) * 0.46);
                p.px(g => {
                  g.strokeStyle = c.green; g.lineWidth = 1.2;
                  pos.forEach((q, i) => { if (flaggedAt(i)) g.strokeRect(p.X(q[0]) - h, p.Y(q[1]) - h, 2 * h, 2 * h); });
                });
              };
              if (mode === 'all') {
                const box = [0.01, 0.02, 0.99, 0.98], cols = 40;
                const pos = PR.people(p, {
                  n: N, cols, x0: box[0], y0: box[1], x1: box[2], y1: box[3],
                  color: i => (isA[i] ? (isF[i] ? c.accent : Theme.a('accent', 0.62)) : (isF[i] ? c.blue : Theme.a('blue', 0.45))),
                  ring: i => (isF[i] ? c.green : null),
                });
                ringIn(N, cols, box, pos, i => isF[i]);
              } else {
                const { kA, kH } = counts, n = kA + kH;
                if (!n) { p.label('没有被标记的作文', 0.5, 0.5, { size: 13, color: c.muted, align: 'center' }); return; }
                const cols = Math.max(8, Math.ceil(Math.sqrt(n * 1.7)));
                const box = [0.03, 0.03, 0.97, 0.87];
                const pos = PR.people(p, {
                  n, cols, x0: box[0], y0: box[1], x1: box[2], y1: box[3],
                  color: i => (i < kA ? c.accent : c.blue),
                  ring: () => c.green,
                });
                ringIn(n, cols, box, pos, () => true);
                p.label('亮红灯的 ' + n + ' 篇，按真相排好', 0.5, 0.935, { size: 13, color: c.green, align: 'center', weight: 600 });
              }
            },
          });
          const sl = W.slider({ label: '用 AI 的比例', min: 0, max: 1, step: 0.01, value: prior, color: 'accent', fmt: pct0, onInput: v => { prior = v; rebuild(); upd(); } });
          const seg = W.seg([{ label: '全部 1000 篇', value: 'all' }, { label: '只看亮红灯的', value: 'flag' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(sl, seg);
          F.setCaption('人数按 26% 与 9% 取整；谁被标记由固定的随机种子排定。被标记的作文颜色更实。');
          const ro = W.readouts(fig);
          const rA = W.readout('用了 AI 的', { parent: ro, color: 'accent' });
          const rFA = W.readout('被标记 · AI 写', { parent: ro, color: 'accent' });
          const rFH = W.readout('被标记 · 人写', { parent: ro, color: 'blue' });
          const rF = W.readout('被标记 · 共', { parent: ro, color: 'green' });
          function upd() {
            rA.set(counts.nA + ' 篇');
            rFA.set(counts.kA + ' 篇');
            rFH.set(counts.kH + ' 篇');
            rF.set((counts.kA + counts.kH) + ' 篇');
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 叙事：同样的错误，二十多年前 ================= */
      {
        id: 'ancestor', kind: 'story', title: '同样的错误，二十多年前',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const P1 = 8543, X1 = Math.log10(P1), IND = P1 * P1;
          U.paras(text, [
            '把"很少误报"读成"很少冤枉"，这个错误并不新。',
            '1999 年，英国母亲萨莉·克拉克（Sally Clark）的两个婴儿先后猝死，她被控谋杀。庭审中，一位儿科专家作证：在她家这样的家庭里，一个婴儿猝死的概率约为 $1/8543$；两个都猝死，就是 $1/8543^2$，约 **7300 万分之一**。',
            '她被定罪。2001 年，英国皇家统计学会发表声明，指出这个数字在统计上站不住脚。2003 年，她的第二次上诉成功，定罪被撤销（直接原因是一份当年没有向辩方披露的医学检验结果）。',
            '这是一桩真实的悲剧。这里不复述案情，只看那个数字里的两个错误。',
          ]);
          W.callout(text, {
            kind: 'note', title: '错误一 · 当成独立',
            text: '平方的前提是：两次猝死互不相干。可同一个家庭的两个孩子可能共享遗传与环境因素，已知第一个孩子猝死，第二个的风险可能高得多。右图拖动这个"已知第一个之后"的概率（示意），看乘积怎样变。',
          });
          W.callout(text, {
            kind: 'note', title: '错误二 · 倒过来读',
            text: '就算"两个婴儿都自然猝死"真的极罕见，它也只是 $P(\\text{证据}\\mid\\text{无辜})$。要判断的是 $P(\\text{无辜}\\mid\\text{证据})$，而另一种解释同样极罕见。该比较的，是两种解释哪一个更罕见。',
          });
          U.paras(text, [
            '独立、倒过来：这两个错误，和检测器的问题一模一样。第六章讲独立，第八章再回到这个案子。',
          ]);

          let x2 = X1;                                 // 第二段：−log10 P(第二个 | 第一个)
          const ticks = ['1', '1/10', '1/100', '1/1000', '1/1万', '1/10万', '1/100万', '1/1000万', '1/1亿'];
          const F = W.figure(fig, { title: '相乘之前（对数刻度）', legend: [['blue', '第一个'], ['green', '已知第一个，第二个'], ['accent', '两个都']] });
          const p = new Plot(F.body, {
            xmin: -0.35, xmax: 8.75, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), narrow = p.W < 440, fs = narrow ? 11 : 12;
              const Y1 = 0.84, Y2 = 0.64, Y3 = 0.42, YA = 0.16;
              const bar = (a, b, y, col) => p.seg(a, y, b, y, { color: col, width: 7, cap: 'butt' });
              // 第一行：第一个
              bar(0, X1, Y1, c.blue);
              p.label('第一个婴儿猝死：1/' + PR.big(P1), 0, Y1 + 0.075, { size: fs, color: c.blue });
              // 第二行：已知第一个，第二个
              bar(X1, X1 + x2, Y2, c.green);
              const p2 = Math.pow(10, -x2);
              p.label('已知第一个，第二个也猝死：1/' + PR.big(Math.round(1 / p2)), narrow ? 0 : X1, Y2 + 0.075, { size: fs, color: c.green });
              p.seg(X1, Y1, X1, Y3, { color: Theme.a('ink2', 0.35), width: 1, dash: [3, 4], glow: false });
              // 第三行：两个都 = 两段接起来
              bar(0, X1, Y3, c.blue);
              bar(X1, X1 + x2, Y3, c.green);
              const end = X1 + x2, both = P1 / p2;
              p.dot(end, Y3, { r: 6, color: c.accent });
              p.label('两个都：1/' + PR.big(Math.round(both)), end, Y3 - 0.085, { size: fs, mono: true, weight: 600, color: c.accent, align: end > 6.2 ? 'right' : 'center', bg: true });
              // 按独立相乘的位置
              const xi = Math.log10(IND);
              if (Math.abs(end - xi) > 0.05) {
                p.seg(xi, Y3 - 0.05, xi, Y3 + 0.05, { color: c.accent, width: 1.4, dash: [3, 3], alpha: 0.8 });
                p.label('按独立', xi, Y3 + 0.09, { size: 11, color: c.accent, align: 'center', alpha: 0.85 });
              }
              // 刻度
              p.seg(0, YA, 8.6, YA, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              ticks.forEach((t, k) => {
                p.seg(k, YA - 0.02, k, YA + 0.02, { color: Theme.a('ink2', 0.6), width: 1, glow: false });
                if (!narrow || k % 2 === 0) p.label(t, k, YA - 0.075, { size: 10.5, num: true, color: c.muted, align: 'center' });
              });
            },
          });
          const setX2 = v => { x2 = U.clamp(v, 1, X1); sl.value = Math.pow(10, -x2); upd(); };
          p.handle({ get: () => [X1 + x2, 0.64], set: x => setX2(x - X1), color: 'green' });
          const sl = W.slider({
            label: '已知第一个，第二个', min: 1 / P1, max: 0.1, log: true, value: 1 / P1, color: 'green',
            fmt: v => '1/' + PR.big(Math.round(1 / v)),
            onInput: v => { x2 = U.clamp(-Math.log10(v), 1, X1); upd(); },
          });
          const ind = W.btn('按独立算（平方）', () => setX2(X1), { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sl, ind);
          F.setCaption('对数刻度上，概率**相乘**就是把两段长度**接起来**。只有两个孩子的风险互不相干时，第二段才和第一段一样长。滑块的取值只是示意。');
          const ro = W.readouts(fig);
          const rB = W.readout('两个都猝死', { parent: ro, color: 'accent' });
          const rX = W.readout('比按独立算的大', { parent: ro, color: 'accent' });
          function upd() {
            const both = P1 * Math.pow(10, x2);
            rB.set('1/' + PR.big(Math.round(both)));
            const k = IND / both;
            rX.set(k < 1.05 ? '一样大' : U.sig(k, 3) + ' 倍');
            p.request();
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
            '回到那个红灯。说明书上的 9%，是"在人写的作文里，被误标的比例"；你想知道的，是"在被标记的作文里，人写的比例"。两个数回答的不是同一个问题。',
            '第三幕的一千篇作文已经露出了线索：同一个红灯，在不同的一群里数，得到不同的比例。要把它们分清楚、算准确，需要一套工具。',
            '列出所有可能，数一数，比例与频率，"或者"，"已知……"，独立，倒过来。右边是八块拼图，每一章拿到一块。',
            '你在第二幕锁定的两个猜测，会在终章揭晓。到那时，你会自己把这两个数算出来，也会知道三个红灯为什么不能简单地相乘。',
          ]);
          W.keybox(text, { title: '终极问题', tex: 'P(\\cA{\\text{AI}}\\mid\\cB{\\text{报警}})=\\,?', note: '已知：$P(\\cB{\\text{报警}}\\mid\\cA{\\text{AI}})=26\\%$，$P(\\cB{\\text{报警}}\\mid\\cP{\\text{人写}})=9\\%$。' });
          const take = el('div', { class: 'btn-row' }, W.btn('收下「终极问题」卡', () => { ctx.award('o0-q'); }, { kind: 'primary', small: true, icon: 'cards' }));
          text.appendChild(take);
          Book.quest(fig, { upTo: 'flagged', title: '八块拼图' });
        },
      },
    ],
  });
})();
