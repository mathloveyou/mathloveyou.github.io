/* =========================================================
   《偶然》卷一 · 第五章 知道了以后（条件概率与全概率）
   ---------------------------------------------------------
   幕表：
    1 israel     案例 · 公共卫生  六成重症打过疫苗（两节：合起来看 · 分年龄看）   猜 v1.cond.israel
    2 cond       讲解            缩小样本空间                                    → 卡 o5-cond
    ＋ 长镜头「切掉，再放大」插在 cond 之后（js/v1/films/f5-cond.js）
    4 swap       讲解            倒过来是另一个数                                → 卡 o5-swap
    5 total      讲解            沿着树枝乘，再加起来（两节：乘法公式 · 全概率公式） → 卡 o5-mult、o5-total
    6 monty      悖论            三门问题                                        猜 v1.cond.monty
    7 boxes      趣题            贝特朗的箱子（1889：三门问题的前世）
    8 twochild   悖论            两个孩子
    9 berkeley   应用 · 社会学    伯克利录取
   10 stones     应用 · 医学      肾结石的两种手术
   11 wald       应用 · 军事史    弹孔在哪里
   12 viral      应用 · 传媒      爆款都有这个特征
   13 linda      应用 · 心理学    琳达问题                                        猜 v1.cond.linda
   14 totalproof 证明            全概率公式；条件概率也是概率
   15 simpson    高观点          辛普森悖论的几何
   16 quiz       挑战（3 星）     条件概率练习（六题）
   17 milestone  收获            里程碑：知道了以后
   色彩：事件 A（重症、AI 写、关注的事件）朱；条件 B（已知、报警、接种）绿；人写 / 非 A / 理论 蓝；模拟频率 金。
   规格见 ouran/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const DET = PR.DET;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const pct = (x, d) => PR.pct(x, d);
  const tx = s => U.tex(s);
  const f1 = x => U.fmt(x, 1, { fixed: true });

  Book.card({ id: 'o5-cond', chapter: 'cond', name: '条件概率', formula: 'P(\\cA{A}\\mid\\cB{B})=\\dfrac{P(\\cA{A}\\cap\\cB{B})}{P(\\cB{B})}', desc: '已知 $B$ 发生（$P(B)>0$）：样本空间缩小成 $B$，在 $B$ 里看 $A$ 占多大一块。' });
  Book.card({ id: 'o5-mult', chapter: 'cond', name: '乘法公式', formula: 'P(\\cA{A}\\cap\\cB{B})=P(\\cB{B})\\,P(\\cA{A}\\mid\\cB{B})=P(\\cA{A})\\,P(\\cB{B}\\mid\\cA{A})', desc: '沿着概率树的一条路径，把各段的条件概率乘起来。三个事件：$P(A\\cap B\\cap C)=P(A)P(B\\mid A)P(C\\mid A\\cap B)$。' });
  Book.card({ id: 'o5-total', chapter: 'cond', name: '全概率公式', formula: 'P(\\cA{A})=\\sum_{i}P(\\cB{B_i})\\,P(\\cA{A}\\mid\\cB{B_i})', desc: '$B_1,\\dots,B_n$ 是一个划分：按它把 $A$ 拆成几块，每块用乘法公式，再加起来。例：$P(\\text{报警})=P(\\text{AI})\\cdot0.26+P(\\text{人})\\cdot0.09$。' });
  Book.card({ id: 'o5-swap', chapter: 'cond', name: '倒过来是另一个数', formula: 'P(\\cA{A}\\mid\\cB{B})\\ne P(\\cB{B}\\mid\\cA{A}),\\quad \\frac{P(A\\mid B)}{P(B\\mid A)}=\\frac{P(A)}{P(B)}', desc: '同一块交集，分母不同。$P(\\text{报警}\\mid\\text{人写})=9\\%$，$P(\\text{人写}\\mid\\text{报警})$ 却可能过半。' });

  if (!document.getElementById('css-o5-cond')) {
    document.head.appendChild(el('style', { id: 'css-o5-cond', text: [
      '.o5-src { font-size: 13px; line-height: 1.7; color: var(--muted); }',
      '.o5-q .num-input { margin: .2em 0 .4em; }',
      '.o5-q .quiz-opt .katex { font-size: .98em; }',
    ].join('\n') }));
  }

  /* ---------- 以色列 2021-08-15 的重症数据（莫里斯整理，12 岁以上；只打一针的人不计） ---------- */
  const IL = {
    young: { nU: 1116834, nV: 3501118, sU: 43, sV: 11 },
    old: { nU: 186078, nV: 2133516, sU: 171, sV: 290 },
  };
  IL.all = { nU: IL.young.nU + IL.old.nU, nV: IL.young.nV + IL.old.nV, sU: IL.young.sU + IL.old.sU, sV: IL.young.sV + IL.old.sV };
  const r100k = (s, n) => s / n * 1e5;
  const ilStats = g => {
    const rU = r100k(g.sU, g.nU), rV = r100k(g.sV, g.nV);
    return { rU, rV, ratio: rV / rU, eff: 1 - rV / rU, shareSick: g.sV / (g.sV + g.sU), sharePop: g.nV / (g.nV + g.nU) };
  };

  /* ---------- 肾结石（查里格等 1986；按结石大小分组的表见朱利厄斯、马利 1994） ---------- */
  const STONES = {
    A: { name: '开放手术', small: [81, 87], large: [192, 263] },
    B: { name: '经皮肾镜', small: [234, 270], large: [55, 80] },
  };

  /** 面积式马赛克：一行是一个整体，按 parts 的份额 w 横向切开，每块的高 = 比例 r；填充面积 = 加权平均 */
  function mosaic(p, o) {
    const c = C(), h = o.h, y = o.y;
    let x = 0, tot = 0;
    o.parts.forEach((pt, k) => {
      const w = pt.w;
      if (w > 1e-4) {
        p.rect(x, y, w, h, { fill: Theme.a(c.ink2, 0.06), color: Theme.a(c.ink2, 0.45), width: 1, glow: false });
        p.rect(x, y, w, h * pt.r, { fill: Theme.a(pt.color || c.accent, k ? 0.42 : 0.62), color: false, stroke: false });
        if (w > 0.12) p.label(pct(pt.r), x + w / 2, y + h * pt.r, { size: 11.5, mono: true, align: 'center', dy: -9, color: c.ink, bg: true });
        if (w > 0.1 && o.names) p.label(pt.name, x + w / 2, y + h, { size: 11.5, align: 'center', dy: 10, color: c.ink2 });
      }
      tot += w * pt.r; x += w;
    });
    p.seg(0, y + h * tot, 1, y + h * tot, { color: c.gold, width: 2, dash: [6, 4] });
    p.label('合起来 ' + pct(tot), 1, y + h * tot, { size: 12, mono: true, color: c.gold, dx: 6, align: 'left' });
    p.label(o.label, 0, y + h / 2, { size: 13, align: 'right', dx: -8, color: o.labelColor || c.ink });
    return tot;
  }

  Book.chapter({
    id: "cond",
    title: "知道了以后",
    subtitle: "条件概率与全概率",
    blurb: "知道了一件事，样本空间就缩小了；缩小的方式不同，结论可以完全相反。",
    question: "2021 年 8 月，以色列的新冠重症住院患者里，大约六成打过疫苗。**这说明疫苗没用吗？**",
    outro: "条件概率把样本空间缩小到\"已知\"的那一块。下一章，我们问：什么时候知道一件事，完全不影响另一件事？",
    scenes: [
      /* ================= 1 案例：以色列的重症数据（两节） ================= */
      {
        id: 'israel', kind: 'case', tag: '公共卫生', title: '六成重症打过疫苗',
        render(body, ctx) {
          const A = ilStats(IL.all), Y = ilStats(IL.young), O = ilStats(IL.old);
          const N = IL.all;
          /* ---- 第一节：合起来看 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '2021 年夏天，德尔塔毒株在以色列迅速传开。那时以色列 12 岁以上的居民里，已有近八成打完了两针疫苗。',
            '8 月 15 日，以色列卫生部的数据显示：' + (N.sU + N.sV) + ' 名新冠重症住院患者中，**' + N.sV + ' 人已完整接种**，占 ' + pct(A.shareSick) + '；未接种的只有 ' + N.sU + ' 人。',
            '网上很快有人说：重症患者大多打过疫苗，可见疫苗没用。',
          ]);
          let locked = false, mode = 'sick';
          const F = W.figure(s1.fig, { title: '重症患者，和他们来自的人群', legend: [['blue', '未接种'], ['green', '已接种']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 6, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (mode === 'sick') {
                const n = N.sU + N.sV, cols = 32, cs = Math.min(9.2 / cols, 4.6 / Math.ceil(n / cols));
                const x0 = (10 - cols * cs) / 2, yTop = 5.5;
                for (let i = 0; i < n; i++) {
                  const x = x0 + (i % cols) * cs, y = yTop - (Math.floor(i / cols) + 1) * cs;
                  p.rect(x + cs * 0.1, y + cs * 0.1, cs * 0.8, cs * 0.8, { fill: i < N.sU ? Theme.a(c.blue, 0.85) : Theme.a(c.green, 0.85), stroke: false });
                }
                p.label('未接种 ' + N.sU + ' 人', x0, 0.45, { size: 12.5, color: c.blue });
                p.label('已接种 ' + N.sV + ' 人（' + pct(A.shareSick) + '）', 10 - x0, 0.45, { size: 12.5, color: c.green, align: 'right' });
              } else {
                const top = 4.4, mx = Math.max(A.rU, A.rV);
                [[2.2, A.rU, c.blue, '未接种', N.nU], [5.8, A.rV, c.green, '已接种', N.nV]].forEach(([x, r, col, name, n]) => {
                  const h = top * r / mx;
                  p.rect(x, 0.9, 2, h, { fill: Theme.a(col, 0.5), color: col, width: 1.6 });
                  p.label(f1(r) + ' 人', x + 1, 0.9 + h, { size: 14, mono: true, align: 'center', dy: -12, color: col });
                  p.label(name + '（' + f1(n / 1e4) + ' 万人）', x + 1, 0.45, { size: 12.5, align: 'center', color: c.ink2 });
                });
                p.label('每 10 万人里的重症人数', 0.3, 5.75, { size: 12, color: c.muted });
                p.seg(0.6, 0.9, 9.4, 0.9, { color: c.axis, width: 1, glow: false });
              }
            },
          });
          const segM = W.seg([{ label: '数重症患者', value: 'sick' }, { label: '各自按人口折算', value: 'rate' }], {
            value: mode, onChange: v => {
              if (v === 'rate' && !locked) { segM.value = 'sick'; ctx.toast('先在左边锁定你的猜测'); return; }
              mode = v; p.request();
            },
          });
          F.controls.append(segM);
          F.setCaption('左边的方块一格一人。切到"按人口折算"：每一群各自有多少人得了重症？');
          const ro = W.readouts(s1.fig);
          const rS = W.readout('重症里接种者占', { parent: ro, color: 'green', value: pct(A.shareSick) });
          const rU = W.readout('未接种：每 10 万人', { parent: ro, color: 'blue' });
          const rV = W.readout('已接种：每 10 万人', { parent: ro, color: 'green' });
          const rR = W.readout('风险之比', { parent: ro, color: 'accent' });
          void rS;
          function showRates() { rU.set(f1(A.rU)); rV.set(f1(A.rV)); rR.set(pct(A.ratio)); }

          PR.guess(s1.text, ctx, {
            id: 'v1.cond.israel',
            label: '按全体人群算：一个**打完疫苗**的人得重症的风险，是一个**没打**的人的百分之几？（100% 表示疫苗毫无作用）',
            min: 0, max: 1.5, step: 0.01, value: 0.75, fmt: v => Math.round(v * 100) + '%',
            truth: A.ratio,
            onLock(v) {
              locked = true; showRates();
              more(ctx, s1.text, [
                el('p', { html: U.md('右图切到"按人口折算"：每 10 万个未接种者里有 ' + f1(A.rU) + ' 人重症，每 10 万个接种者里只有 ' + f1(A.rV) + ' 人。接种者的风险约是未接种者的 **' + pct(A.ratio) + '**（你猜的是 ' + Math.round(v * 100) + '%）。') }),
                el('p', { html: U.md('那 ' + pct(A.shareSick) + ' 是在**重症患者**这一群里数接种者；这两个数，是在**接种者**、**未接种者**两群里各自数重症。分母不同，回答的是不同的问题。') }),
                el('p', { html: U.md('接种者有 ' + f1(N.nV / 1e4) + ' 万人，未接种者只有 ' + f1(N.nU / 1e4) + ' 万：每个接种者的风险小得多，可接种者的人数多出三倍多，重症里接种者照样过半。') }),
              ]);
              p.request();
            },
          });

          /* ---- 第二节：分年龄看 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '还没完。按全体粗算，风险降了 ' + pct(A.eff) + '；这个数其实**低估**了疫苗。看看两群人的年龄：',
            '50 岁以上的人，九成以上打了疫苗；50 岁以下的，只有七成多。可新冠重症的风险随年龄陡增——接种的这一群，恰好"更老"。',
            '右图分年龄组看。50 岁以下，疫苗对重症的保护率是 **' + pct(Y.eff) + '**；50 岁以上，是 **' + pct(O.eff) + '**。两组都高于合起来的 ' + pct(A.eff) + '。',
            '合起来的数为什么比每一组都低？"接种者"里老人多，"未接种者"里年轻人多：把两群直接比，比的不只是疫苗，还有年龄。这叫**辛普森悖论**，本章后面还会遇到它。',
          ]);
          W.callout(s2.text, { kind: 'think', title: '用本章的话说', text: '"重症里六成打过疫苗"说的是：**已知**一个人重症，他打过疫苗的概率。判断疫苗，要反过来问：**已知**打没打疫苗，得重症的概率各是多少——而且最好在同一个年龄组里比。知道了什么，决定了在哪一群人里数。' });
          s2.text.appendChild(el('p', { class: 'o5-src', html: U.md('数据：以色列卫生部仪表盘，2021 年 8 月 15 日，12 岁以上居民；宾夕法尼亚大学的生物统计学家杰弗里·莫里斯（Jeffrey Morris）整理分析（covid-datascience.com）。只打了一针的人两组都不计。') }));

          let grp = 'all';
          const G = { all: IL.all, young: IL.young, old: IL.old };
          const F2 = W.figure(s2.fig, { title: '同一个年龄组里比', legend: [['blue', '未接种'], ['green', '已接种']] });
          const q = new Plot(F2.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 6, height: 300, axes: false, grid: false,
            draw(q) {
              const c = C(), g = G[grp], s = ilStats(g), top = 4.3, mx = Math.max(s.rU, s.rV);
              q.label('每 10 万人里的重症人数', 0.4, 5.75, { size: 12, color: c.muted });
              [[0.9, s.rU, c.blue, '未接种', g.sU], [3.7, s.rV, c.green, '已接种', g.sV]].forEach(([x, r, col, name, k]) => {
                const h = Math.max(0.02, top * r / mx);
                q.rect(x, 0.9, 2.1, h, { fill: Theme.a(col, 0.5), color: col, width: 1.6 });
                q.label(f1(r), x + 1.05, 0.9 + h, { size: 14, mono: true, align: 'center', dy: -12, color: col });
                q.label(name + ' · 重症 ' + k + ' 人', x + 1.05, 0.45, { size: 12, align: 'center', color: c.ink2 });
              });
              q.seg(0.5, 0.9, 6.3, 0.9, { color: c.axis, width: 1, glow: false });
              // 人口构成
              const bx = 7.4, bw = 1.5;
              q.rect(bx, 0.9, bw, top * s.sharePop, { fill: Theme.a(c.green, 0.45), stroke: false });
              q.rect(bx, 0.9 + top * s.sharePop, bw, top * (1 - s.sharePop), { fill: Theme.a(c.blue, 0.45), stroke: false });
              q.rect(bx, 0.9, bw, top, { color: Theme.a(c.ink2, 0.6), width: 1, glow: false });
              q.label('接种 ' + pct(s.sharePop), bx + bw / 2, 0.9 + top * s.sharePop / 2, { size: 11.5, align: 'center', color: c.ink, bg: true });
              q.label('这一组人口', bx + bw / 2, 0.45, { size: 12, align: 'center', color: c.ink2 });
              q.label('里的构成', bx + bw / 2, 5.55, { size: 11, align: 'center', color: c.muted });
            },
          });
          const segG = W.seg([{ label: '全部', value: 'all' }, { label: '50 岁以下', value: 'young' }, { label: '50 岁以上', value: 'old' }], { value: grp, onChange: v => { grp = v; upd2(); } });
          F2.controls.append(segG);
          F2.setCaption('柱的高度按各组自己的最大值缩放；看柱与柱之比。50 岁以上那一组的重症率是 50 岁以下的二三十倍。');
          const ro2 = W.readouts(s2.fig);
          const q1 = W.readout('重症里接种者占', { parent: ro2, color: 'green' });
          const q2 = W.readout('风险之比', { parent: ro2 });
          const q3 = W.readout('保护率', { parent: ro2, color: 'accent', big: true });
          function upd2() { const s = ilStats(G[grp]); q1.set(pct(s.shareSick)); q2.set(pct(s.ratio)); q3.set(pct(s.eff)); q.request(); }
          upd2();
        },
      },

      /* ================= 2 讲解：缩小样本空间 ================= */
      {
        id: 'cond', kind: 'lesson', title: '缩小样本空间',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '知道了一件事，原来的比例就不对了。全体以色列人里重症的比例很小；**已知**一个人 80 岁、没打疫苗，这个比例就大得多。"已知"到底对概率做了什么？' });
          U.paras(text, [
            '先看最简单的情形。掷两颗骰子，36 种结果等可能。**已知**点数和是 8：可能的结果只剩 5 种，其余 31 种被划掉了。',
            '在这 5 种里，"至少一个 6"占 2 种。所以已知和为 8 时，至少一个 6 的概率是 $\\tfrac25$，而不是原来的 $\\tfrac{11}{36}$。',
            '右边第一张图：换一个条件、换一个事件，数一数。**条件把样本空间缩小成 $B$**，然后在 $B$ 里按比例算。',
          ]);
          W.keybox(text, {
            title: '条件概率', tex: 'P(\\cA{A}\\mid\\cB{B})=\\frac{P(\\cA{A}\\cap\\cB{B})}{P(\\cB{B})}\\qquad(P(\\cB{B})>0)',
            note: '读作"已知 $B$ 时 $A$ 的概率"。等可能时就是 $|A\\cap B|/|B|$；一般地，是 $A\\cap B$ 这块在 $B$ 里所占的比例。',
          });
          U.paras(text, [
            '第二张图回到检测器。正方形是全体作文：左边竖条是 AI 写的（{a|朱}），比例由滑块定；每一条里深色的底部是被标记的（$\\cB{B}$：报警），AI 写的标出 26%，人写的误标 9%。',
            '选"已知报警"：报警以外的部分压暗，两块报警的部分拼成一个新的整体（右边那条）。朱色在里面占多少，就是 $P(\\cA{A}\\mid\\cB{B})$。',
          ]);
          W.quiz(text, {
            q: '掷两颗骰子，**已知两颗点数相同**。点数和至少是 10 的概率是多少？',
            options: ['$\\tfrac16$', '$\\tfrac13$', '$\\tfrac{1}{12}$', '$\\tfrac{1}{2}$'], answer: 1, cols: 2,
            explain: '相同的结果有 6 种：(1,1)…(6,6)。其中和 ≥ 10 的是 (5,5)、(6,6)：$\\tfrac26=\\tfrac13$。',
            onResult: ok => { if (ok) ctx.award('o5-cond'); },
          });

          /* 图一：骰子 */
          const CONDS = { none: ['不加条件', () => true], s8: ['和为 8', (i, j) => i + j === 8], f6: ['第一颗是 6', i => i === 6], ge10: ['和 ≥ 10', (i, j) => i + j >= 10] };
          const EVTS = { six: ['至少一个 6', (i, j) => i === 6 || j === 6], dbl: ['两颗相同', (i, j) => i === j] };
          let cb = 's8', ea = 'six';
          const F1 = W.figure(fig, { title: '两颗骰子：在 B 里数 A', legend: [['green', '$B$（已知）'], ['accent', '$A\\cap B$']] });
          const p1 = new Plot(F1.body, {
            xmin: -0.2, xmax: 7.2, ymin: -0.2, ymax: 6.9, equal: true, height: 270, axes: false, grid: false,
            draw(p) {
              const c = C(), fb = CONDS[cb][1], fa = EVTS[ea][1];
              PR.grid36(p, { mark: (i, j) => (!fb(i, j) ? null : fa(i, j) ? c.accent : c.green) });
              p.label('第一颗 →', 6.5, 0.25, { size: 11, color: c.muted, align: 'left', dx: 4 });
            },
          });
          const sB = W.seg(Object.keys(CONDS).map(k => ({ label: CONDS[k][0], value: k })), { value: cb, onChange: v => { cb = v; upd1(); if (v !== 'none') ctx.state.usedB = true; } });
          const sA = W.seg(Object.keys(EVTS).map(k => ({ label: EVTS[k][0], value: k })), { value: ea, onChange: v => { ea = v; upd1(); } });
          F1.controls.append(sB, sA);
          const ro1 = W.readouts(fig);
          const rB = W.readout('$|B|$', { parent: ro1, color: 'green' });
          const rAB = W.readout('$|A\\cap B|$', { parent: ro1, color: 'accent' });
          const rC = W.readout('$P(A\\mid B)$', { parent: ro1, big: true });
          const rA0 = W.readout('对照：$P(A)$', { parent: ro1 });
          function upd1() {
            let nb = 0, nab = 0, na = 0;
            for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
              const b = CONDS[cb][1](i, j), a = EVTS[ea][1](i, j);
              if (b) nb++; if (a && b) nab++; if (a) na++;
            }
            rB.set(String(nb)); rAB.set(String(nab)); rC.set(tx(PR.texFrac(nab, nb))); rA0.set(tx(PR.texFrac(na, 36)));
            p1.request();
          }
          upd1();

          /* 图二：检测器的面积图 */
          let pA = 0.2, cnd = 'none';
          const F2 = W.figure(fig, { title: '切掉 B 以外，剩下的放大成整体', legend: [['accent', 'AI 写 $A$'], ['blue', '人写'], ['green', '报警 $B$']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.06, xmax: 2.42, ymin: -0.16, ymax: 1.12, equal: true, height: 270, axes: false, grid: false,
            draw(p) {
              const c = C();
              const R = PR.square(p, { pA, bA: DET.tpr, bN: DET.fpr, cond: cnd === 'none' ? null : cnd });
              [R.AB, R.NB].forEach(([x, y, w, h]) => { if (w > 0 && h > 0 && cnd !== 'A') p.rect(x, y, w, h, { color: c.green, width: 1.6, glow: false, alpha: cnd === 'B' ? 1 : 0.7 }); });
              p.label('Ω', 0.5, -0.08, { size: 13, align: 'center', color: c.muted, math: true });
              if (cnd === 'none') return;
              const x0 = 1.38, Wd = 1;
              const pB = pA * DET.tpr + (1 - pA) * DET.fpr;
              if (cnd === 'B') {
                const f = pA * DET.tpr / pB;
                p.rect(x0, 0, Wd * f, 1, { fill: Theme.a(c.accent, 0.55), color: Theme.a(c.ink2, 0.5), width: 1, glow: false });
                p.rect(x0 + Wd * f, 0, Wd * (1 - f), 1, { fill: Theme.a(c.blue, 0.55), color: Theme.a(c.ink2, 0.5), width: 1, glow: false });
                p.rect(x0, 0, Wd, 1, { color: c.green, width: 2 });
                p.label(pct(f), x0 + Wd * f / 2, 0.5, { size: 13, mono: true, align: 'center', color: c.ink, bg: true });
                p.label('新的整体：B', x0 + Wd / 2, -0.08, { size: 12, align: 'center', color: c.green });
              } else {
                const f = DET.tpr;
                p.rect(x0, 0, Wd, f, { fill: Theme.a(c.accent, 0.6), color: c.green, width: 1.6, glow: false });
                p.rect(x0, f, Wd, 1 - f, { fill: Theme.a(c.accent, 0.2), color: Theme.a(c.ink2, 0.5), width: 1, glow: false });
                p.rect(x0, 0, Wd, 1, { color: c.accent, width: 2 });
                p.label(pct(f), x0 + Wd / 2, f / 2, { size: 13, mono: true, align: 'center', color: c.ink, bg: true });
                p.label('新的整体：A', x0 + Wd / 2, -0.08, { size: 12, align: 'center', color: c.accent });
              }
              p.arrow(1.08, 0.5, 1.3, 0.5, { color: c.ink2, width: 1.4, head: 7, glow: false });
            },
          });
          const sl = W.slider({ label: 'AI 写的比例 $P(A)$', min: 0.05, max: 0.9, step: 0.01, value: pA, color: 'accent', fmt: v => pct(v), onInput: v => { pA = v; upd2(); } });
          const sC = W.seg([{ label: '不加条件', value: 'none' }, { label: '已知报警', value: 'B' }, { label: '已知 AI 写', value: 'A' }], { value: cnd, onChange: v => { cnd = v; upd2(); if (v === 'B') ctx.award('o5-cond'); } });
          F2.controls.append(sl, sC);
          const ro2 = W.readouts(fig);
          const r1 = W.readout('$P(A\\cap B)$', { parent: ro2, color: 'accent' });
          const r2 = W.readout('$P(B)$', { parent: ro2, color: 'green' });
          const r3 = W.readout('$P(A\\mid B)$', { parent: ro2, big: true });
          const r4 = W.readout('$P(B\\mid A)$', { parent: ro2 });
          function upd2() {
            const ab = pA * DET.tpr, pB = ab + (1 - pA) * DET.fpr;
            r1.set(U.fmt(ab, 3)); r2.set(U.fmt(pB, 3)); r3.set(pct(ab / pB)); r4.set(pct(DET.tpr));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 4 讲解：倒过来是另一个数 ================= */
      {
        id: 'swap', kind: 'lesson', title: '倒过来是另一个数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '检测器的说明书写着"人写的文本只有 9% 被误报"。被标记的同学最想知道的却是：**已知被标记了，我是被冤枉的可能有多大？**条件和事件对调了——它还是 9% 吗？' });
          U.paras(text, [
            '右图是 10 000 篇作文的四格表。说明书上的 9%，是在"人写"那一**行**里数：报警的占几成。',
            '被标记的同学要的，是在"报警"那一**列**里数：人写的占几成。',
            '两次数的分子是**同一个格子**——人写且报警；分母却不同：一个是全部人写的作文，一个是全部报警的作文。',
          ]);
          W.keybox(text, {
            title: '倒过来是另一个数', tex: '\\frac{P(\\cA{A}\\mid\\cB{B})}{P(\\cB{B}\\mid\\cA{A})}=\\frac{P(\\cA{A}\\cap\\cB{B})/P(\\cB{B})}{P(\\cA{A}\\cap\\cB{B})/P(\\cA{A})}=\\frac{P(\\cA{A})}{P(\\cB{B})}',
            note: '两个条件概率只有在 $P(A)=P(B)$ 时才相等。一般说来，"人写"多、"报警"少，$P(\\text{人写}\\mid\\text{报警})$ 就远大于 $P(\\text{报警}\\mid\\text{人写})$。',
          });
          U.paras(text, [
            '拖动滑块：班上用 AI 的人越少，被标记的作文里人写的就越多。$P(\\text{报警}\\mid\\text{人写})$ 一直是 9%，纹丝不动。',
            '一个更极端的例子：英国首相几乎都会说英语，$P(\\text{会说英语}\\mid\\text{英国首相})\\approx1$；可 $P(\\text{英国首相}\\mid\\text{会说英语})$ 是十几亿分之一。',
          ]);
          W.quiz(text, {
            q: '某地统计，溺水身亡的人里 80% 会游泳。由此能断定"会游泳的人更容易溺水"吗？',
            options: ['能：80% 远大于一半', '不能：这是 $P(\\text{会游泳}\\mid\\text{溺水})$；要比的是会游泳与不会游泳的人各自溺水的概率', '能：因为会游泳的人更常下水', '不能：80% 这个样本太小'],
            answer: 1,
            explain: '下水的人大多会游泳，溺水者里会游泳的自然多。要比较的是 $P(\\text{溺水}\\mid\\text{会游泳})$ 与 $P(\\text{溺水}\\mid\\text{不会游泳})$——和以色列的疫苗是同一个道理。',
            onResult: ok => { if (ok) ctx.award('o5-swap'); },
          });

          let pA = 0.2, view = 'row', seen = { row: true };
          const NT = 10000;
          const F = W.figure(fig, { title: '同一个格子，两个分母', legend: [['accent', 'AI 写'], ['blue', '人写'], ['green', '分母']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 7.2, height: 340, axes: false, grid: false,
            draw(p) {
              const c = C();
              const n = { AB: NT * pA * DET.tpr, AN: NT * pA * (1 - DET.tpr), NB: NT * (1 - pA) * DET.fpr, NN: NT * (1 - pA) * (1 - DET.fpr) };
              const X = [2.4, 6.0, 9.6], Yr = { A: [4.0, 5.7], N: [2.0, 3.7] };
              // 分母的高亮
              if (view === 'row') p.rect(X[0] - 2.2, Yr.N[0] - 0.12, X[2] - X[0] + 2.3, Yr.N[1] - Yr.N[0] + 0.24, { fill: Theme.a(c.green, 0.12), color: c.green, width: 2 });
              else p.rect(X[0] - 0.1, Yr.N[0] - 0.12, X[1] - X[0] + 0.2, Yr.A[1] - Yr.N[0] + 0.24, { fill: Theme.a(c.green, 0.12), color: c.green, width: 2 });
              p.label('报警', (X[0] + X[1]) / 2, 6.35, { size: 13, align: 'center', color: c.green });
              p.label('不报警', (X[1] + X[2]) / 2, 6.35, { size: 13, align: 'center', color: c.ink2 });
              p.label('AI 写', 0.3, (Yr.A[0] + Yr.A[1]) / 2, { size: 13, color: c.accent });
              p.label('人写', 0.3, (Yr.N[0] + Yr.N[1]) / 2, { size: 13, color: c.blue });
              const cell = (x0, x1, y, v, col, focus) => {
                p.rect(x0 + 0.08, y[0], x1 - x0 - 0.16, y[1] - y[0], { fill: Theme.a(col, focus ? 0.42 : 0.16), color: focus ? c.accent : Theme.a(c.ink2, 0.4), width: focus ? 2.4 : 1, glow: false });
                p.label(PR.big(Math.round(v)), (x0 + x1) / 2, (y[0] + y[1]) / 2, { size: 17, mono: true, align: 'center', color: c.ink });
              };
              cell(X[0], X[1], Yr.A, n.AB, c.accent, false);
              cell(X[1], X[2], Yr.A, n.AN, c.accent, false);
              cell(X[0], X[1], Yr.N, n.NB, c.blue, true);
              cell(X[1], X[2], Yr.N, n.NN, c.blue, false);
              const num = Math.round(n.NB), den = view === 'row' ? Math.round(n.NB + n.NN) : Math.round(n.NB + n.AB);
              const lab = view === 'row' ? 'P(\\text{报警}\\mid\\text{人写})' : 'P(\\text{人写}\\mid\\text{报警})';
              p.tex('frac', lab + '=\\frac{\\cA{' + num + '}}{\\cB{' + den + '}}=' + PR.pctTex(num / den), 5, 0.85, { size: 17 });
            },
          });
          const sl = W.slider({ label: '用了 AI 的比例', min: 0.02, max: 0.8, step: 0.01, value: pA, color: 'accent', fmt: v => pct(v), onInput: v => { pA = v; upd(); } });
          const sv = W.seg([{ label: '在"人写"行里数', value: 'row' }, { label: '在"报警"列里数', value: 'col' }], { value: view, onChange: v => { view = v; seen[v] = true; if (seen.row && seen.col) ctx.award('o5-swap'); upd(); } });
          F.controls.append(sl, sv);
          F.setCaption('朱框是"人写且报警"那一格：两个条件概率的分子都是它。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$P(\\text{报警}\\mid\\text{人写})$', { parent: ro, color: 'blue' });
          const r2 = W.readout('$P(\\text{人写}\\mid\\text{报警})$', { parent: ro, color: 'accent', big: true });
          const r3 = W.readout('$P(\\text{人写})/P(\\text{报警})$', { parent: ro });
          function upd() {
            const pB = pA * DET.tpr + (1 - pA) * DET.fpr;
            r1.set(pct(DET.fpr)); r2.set(pct((1 - pA) * DET.fpr / pB)); r3.set(U.fmt((1 - pA) / pB, 2));
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：乘法公式与全概率（两节） ================= */
      {
        id: 'total', kind: 'lesson', title: '沿着树枝乘，再加起来',
        render(body, ctx) {
          const mkTree = (pA) => ({
            label: '一篇作文', children: [
              { label: 'AI 写', p: pA, color: Theme.c.accent, children: [{ label: '报警', p: DET.tpr, color: Theme.c.green }, { label: '不报警', p: 1 - DET.tpr, color: Theme.c.muted }] },
              { label: '人写', p: 1 - pA, color: Theme.c.blue, children: [{ label: '报警', p: DET.fpr, color: Theme.c.green }, { label: '不报警', p: 1 - DET.fpr, color: Theme.c.muted }] },
            ],
          });
          const treeFig = (parent, o) => {
            const F = W.figure(parent, { title: o.title, legend: [['accent', 'AI 写'], ['blue', '人写'], ['green', '报警']] });
            const p = new Plot(F.body, {
              xmin: -0.04, xmax: 1.42, ymin: 0, ymax: 1, height: 290, axes: false, grid: false,
              draw(p) {
                PR.tree(p, { root: mkTree(o.pA()), x0: 0.02, x1: 1.08, y0: 0.04, y1: 0.96, fmt: q => U.fmt(q, 2), hl: o.hl, leaf: (path, q) => U.fmt(q, 3) });
              },
            });
            return { F, p };
          };

          /* ---- 第一节：乘法公式 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '检测器的说明书给的是**条件**概率：AI 写的标出 26%，人写的误标 9%。可我们常常要的是"且"：一篇作文**既是 AI 写的、又被标记**，概率多大？已知条件概率，怎么求交？' });
          U.paras(s1.text, [
            '把条件概率的定义乘过去就是：$P(A\\cap B)=P(A)\\,P(B\\mid A)$。先走到 $A$，再在 $A$ 里走到 $B$。',
            '画成概率树：第一层分"AI 写 / 人写"，第二层在每一支里分"报警 / 不报警"，枝上写的都是**已知上一层**的条件概率。一条路径的概率，就是沿路各段相乘。',
          ]);
          W.keybox(s1.text, {
            title: '乘法公式', tex: 'P(\\cA{A}\\cap\\cB{B})=P(\\cA{A})\\,P(\\cB{B}\\mid\\cA{A})=P(\\cB{B})\\,P(\\cA{A}\\mid\\cB{B})',
            note: '三步也一样：$P(A\\cap B\\cap C)=P(A)\\,P(B\\mid A)\\,P(C\\mid A\\cap B)$。例：从一副牌里不放回地连抽两张都是 A，$\\tfrac4{52}\\cdot\\tfrac3{51}=\\tfrac1{221}$。',
          });
          U.paras(s1.text, ['右图选一片叶子：亮起的路径上，两段概率一乘就是这片叶子的概率。四片叶子加起来恰好是 1。']);
          const LEAVES = [['AI 写', '报警'], ['AI 写', '不报警'], ['人写', '报警'], ['人写', '不报警']];
          let pA1 = 0.2, leaf = 0, touched = 0;
          const T1 = treeFig(s1.fig, { title: '一条路径 = 各段相乘', pA: () => pA1, hl: path => path.length === 3 && path[1].label === LEAVES[leaf][0] && path[2].label === LEAVES[leaf][1] });
          const sl1 = W.slider({ label: 'AI 写的比例', min: 0.05, max: 0.9, step: 0.01, value: pA1, color: 'accent', fmt: v => pct(v), onInput: v => { pA1 = v; upd1(); } });
          const sg1 = W.seg(LEAVES.map((l, i) => ({ label: l.join('·'), value: i })), { value: leaf, onChange: v => { leaf = v; if (++touched >= 2) ctx.award('o5-mult'); upd1(); } });
          T1.F.controls.append(sg1, sl1);
          const ro1 = W.readouts(s1.fig);
          const rP = W.readout('这条路径', { parent: ro1, color: 'accent', big: true });
          const rS = W.readout('四片叶子之和', { parent: ro1 });
          function upd1() {
            const a = leaf < 2 ? pA1 : 1 - pA1, b = [DET.tpr, 1 - DET.tpr, DET.fpr, 1 - DET.fpr][leaf];
            rP.set(tx(U.fmt(a, 2) + '\\times' + U.fmt(b, 2) + '=' + U.fmt(a * b, 4)));
            rS.set('1');
            T1.p.request();
          }
          upd1();

          /* ---- 第二节：全概率公式 ---- */
          const s2 = L.split(body);
          W.why(s2.text, { title: '为什么需要它', text: '老师想知道：随手拿一篇作文去测，**亮红灯的概率** $P(\\text{报警})$ 是多少？说明书上没有这个数——它取决于班上有多少人用 AI。红灯有两条来路，怎么把它们合起来？' });
          U.paras(s2.text, [
            '"报警"被"AI 写 / 人写"分成互不相交的两块：AI 写且报警、人写且报警。两块各用乘法公式，再加起来：',
          ]);
          W.keybox(s2.text, {
            title: '全概率公式', tex: 'P(\\cB{\\text{报警}})=P(\\cA{\\text{AI}})\\cdot0.26+P(\\cP{\\text{人}})\\cdot0.09,\\qquad P(\\cA{A})=\\sum_i P(\\cB{B_i})\\,P(\\cA{A}\\mid\\cB{B_i})',
            note: '$B_1,\\dots,B_n$ 是一个**划分**（第一章）：两两互斥、并起来是 $\\Omega$。把 $A$ 按划分切开，每块用乘法公式，再相加。证明见本章的证明幕。',
          });
          const IA = ilStats(IL.all), wY = IL.young.nV / IL.all.nV, wYu = IL.young.nU / IL.all.nU;
          W.callout(s2.text, { kind: 'world', title: '回到以色列', text: '接种者的重症率，也是按年龄这个划分加权平均出来的：接种者里 ' + pct(wY) + ' 在 50 岁以下，所以 $' + U.fmt(wY, 3) + '\\times' + f1(ilStats(IL.young).rV) + '+' + U.fmt(1 - wY, 3) + '\\times' + f1(ilStats(IL.old).rV) + '\\approx' + f1(IA.rV) + '$（每 10 万人）。未接种者里 50 岁以下的占 ' + pct(wYu) + '，权重完全不同——这就是第一幕"合起来比每组都低"的来由。' });
          let pA2 = 0.2;
          const T2 = treeFig(s2.fig, { title: '两条通向"报警"的路径，加起来', pA: () => pA2, hl: path => path.length === 3 && path[2].label === '报警' });
          const sl2 = W.slider({ label: 'AI 写的比例', min: 0, max: 1, step: 0.01, value: pA2, color: 'accent', fmt: v => pct(v), onInput: v => { pA2 = v; upd2(); ctx.award('o5-total'); } });
          T2.F.controls.append(sl2);
          T2.F.setCaption('滑块拉到两端：全是 AI 写时 $P(\\text{报警})=0.26$，全是人写时 $0.09$；中间是两者的加权平均。');
          const ro2 = W.readouts(s2.fig);
          const q1 = W.readout('AI 写且报警', { parent: ro2, color: 'accent' });
          const q2 = W.readout('人写且报警', { parent: ro2, color: 'blue' });
          const q3 = W.readout('$P(\\text{报警})$', { parent: ro2, color: 'green', big: true });
          function upd2() {
            const a = pA2 * DET.tpr, b = (1 - pA2) * DET.fpr;
            q1.set(U.fmt(a, 4)); q2.set(U.fmt(b, 4)); q3.set(U.fmt(a + b, 4));
            T2.p.request();
          }
          upd2();
        },
      },

      /* ================= 6 悖论：三门问题 ================= */
      {
        id: 'monty', kind: 'paradox', title: '三门问题',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1990 年，玛丽莲·沃斯·莎凡特在美国《Parade》杂志的问答专栏里回答了一道题：',
            '三扇门，一扇后面是汽车，两扇后面是山羊。你选一扇；主持人**知道**车在哪，他打开另外两扇中的一扇，露出山羊，然后问你：要不要换到剩下那扇？',
            '她答：**换**，换了赢的概率是 $\\tfrac23$。据她自己估计，之后收到约一万封来信，大多说她错了；据《纽约时报》1991 年的报道，其中近千封署着博士头衔。',
          ]);
          let n = 0, stayW = 0;
          const sim = PR.rng(1990);
          PR.guess(text, ctx, {
            id: 'v1.cond.monty', label: '换门之后，赢得汽车的概率是多少？', min: 0, max: 1, step: 0.01, value: 0.5,
            fmt: v => pct(v), truth: 2 / 3,
          });
          U.paras(text, [
            '先在右边玩几局，再让电脑替你玩一万局：金色的频率会长到蓝色轮廓里。',
            '**算一算。**设你选了 1 号门，主持人开了 3 号门。按"车在哪扇门后"把样本空间分三块，各 $\\tfrac13$：',
          ]);
          W.steps(text, [
            '车在 1 号：主持人可开 2 或 3，各一半。$P(\\text{开 3}\\mid\\text{车在 1})=\\tfrac12$。',
            '车在 2 号：他只能开 3。$P(\\text{开 3}\\mid\\text{车在 2})=1$。车在 3 号：他不能开 3，概率 0。',
            '全概率：$P(\\text{开 3})=\\tfrac13\\cdot\\tfrac12+\\tfrac13\\cdot1+\\tfrac13\\cdot0=\\tfrac12$。',
            '条件概率：$P(\\text{车在 1}\\mid\\text{开 3})=\\dfrac{\\tfrac13\\cdot\\tfrac12}{\\tfrac12}=\\tfrac13$，$P(\\text{车在 2}\\mid\\text{开 3})=\\dfrac{\\tfrac13\\cdot1}{\\tfrac12}=\\tfrac23$。换门赢的概率是 $\\tfrac23$。',
          ]);
          W.callout(text, { kind: 'think', title: '回看：直觉错在哪', text: '"剩两扇门，一扇一半"把开门当成了与车无关的事。可主持人**知道**车在哪、而且一定开山羊门：车在 2 号时他别无选择，只能开 3。他的动作带着信息。若主持人是随手开门、碰巧开出了山羊，那时两扇门才真是各一半。' });

          /* 图一：亲手玩 */
          const play = PR.rng(ctx.state.seed || 37);
          const tally = { stay: [0, 0], sw: [0, 0] };
          let g = null;
          const newGame = () => { g = { car: play.int(3), pick: -1, open: -1, fin: -1, phase: 'pick' }; };
          newGame();
          const F1 = W.figure(fig, { title: '亲手玩一局', legend: [['gold', '你选的门'], ['accent', '汽车']] });
          const DX = [1.5, 4.5, 7.5];
          const p1 = new Plot(F1.body, {
            xmin: 0, xmax: 9, ymin: 0, ymax: 4.6, height: 200, axes: false, grid: false,
            draw(p) {
              const c = C();
              DX.forEach((x, i) => {
                const open = i === g.open || g.phase === 'done';
                const isCar = i === g.car;
                p.rect(x - 1.05, 0.7, 2.1, 3.1, { fill: open ? Theme.a(isCar ? c.accent : c.ink2, isCar ? 0.35 : 0.08) : Theme.a(c.blue, 0.22), color: Theme.a(c.ink2, 0.6), width: 1.2, glow: false });
                if (open) p.label(isCar ? '汽车' : '山羊', x, 2.25, { size: 18, align: 'center', color: isCar ? c.accent : c.ink2 });
                else p.label(String(i + 1), x, 2.25, { size: 22, num: true, align: 'center', color: c.ink });
                const mine = g.phase === 'done' ? i === g.fin : i === g.pick;
                if (mine) p.rect(x - 1.15, 0.6, 2.3, 3.3, { color: c.gold, width: 2.6 });
              });
              const msg = g.phase === 'pick' ? '点一扇门' : g.phase === 'decide' ? '主持人打开了 ' + (g.open + 1) + ' 号门：换不换？' : (g.fin === g.car ? '赢了汽车' : '是山羊');
              p.label(msg, 4.5, 0.3, { size: 13, align: 'center', color: c.ink2 });
            },
          });
          p1.pointer({
            down(x) {
              if (g.phase !== 'pick') return;
              const i = DX.findIndex(d => Math.abs(x - d) < 1.1);
              if (i < 0) return;
              g.pick = i;
              const others = [0, 1, 2].filter(k => k !== i && k !== g.car);
              g.open = others.length === 2 ? others[play.int(2)] : others[0];
              g.phase = 'decide'; sync(); p1.request();
            },
          });
          const bStay = W.btn('不换', () => decide(false), { small: true });
          const bSw = W.btn('换', () => decide(true), { small: true, kind: 'primary' });
          const bNew = W.btn('再来一局', () => { newGame(); sync(); p1.request(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F1.controls.append(bStay, bSw, bNew);
          function decide(sw) {
            if (g.phase !== 'decide') return;
            g.fin = sw ? [0, 1, 2].find(k => k !== g.pick && k !== g.open) : g.pick;
            g.phase = 'done';
            const t = sw ? tally.sw : tally.stay;
            t[1]++; if (g.fin === g.car) t[0]++;
            sync(); p1.request();
          }
          function sync() {
            bStay.disabled = bSw.disabled = g.phase !== 'decide';
            F1.setCaption('你的战绩：不换 ' + tally.stay[0] + ' / ' + tally.stay[1] + ' 局赢，换 ' + tally.sw[0] + ' / ' + tally.sw[1] + ' 局赢。');
          }
          sync();

          /* 图二：模拟 */
          const F2 = W.figure(fig, { title: '一万局之后', legend: [['blue', '理论'], ['gold', '模拟的频率']] });
          const p2 = new Plot(F2.body, {
            xmin: 0.3, xmax: 2.7, ymin: -0.14, ymax: 1.02, height: 210, axes: false, grid: false,
            draw(p) {
              const c = C();
              PR.bars(p, { xs: [1, 2], theory: [1 / 3, 2 / 3], sample: n ? [stayW / n, (n - stayW) / n] : null, w: 0.55 });
              p.seg(0.4, 0, 2.6, 0, { color: c.axis, width: 1, glow: false });
              p.label('不换', 1, -0.07, { size: 12.5, align: 'center', color: c.ink2 });
              p.label('换', 2, -0.07, { size: 12.5, align: 'center', color: c.ink2 });
              p.label('1/3', 1, 1 / 3, { size: 12, num: true, align: 'center', dy: -10, color: c.blue });
              p.label('2/3', 2, 2 / 3, { size: 12, num: true, align: 'center', dy: -10, color: c.blue });
            },
          });
          PR.simPanel(F2.controls, {
            verb: '玩',
            onStep(k) { for (let i = 0; i < k; i++) { const car = sim.int(3), pick = sim.int(3); n++; if (car === pick) stayW++; } upd(); },
            onReset() { n = 0; stayW = 0; upd(); },
          });
          const ro = W.readouts(fig);
          const rn = W.readout('局数', { parent: ro });
          const r1 = W.readout('不换赢', { parent: ro, color: 'gold' });
          const r2 = W.readout('换了赢', { parent: ro, color: 'gold', big: true });
          function upd() { rn.set(PR.big(n)); r1.set(n ? pct(stayW / n, 1) : '—'); r2.set(n ? pct((n - stayW) / n, 1) : '—'); p2.request(); }
          upd();
        },
      },

      /* ================= 7 趣题：贝特朗的箱子 ================= */
      {
        id: 'boxes', kind: 'puzzle', title: '贝特朗的箱子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '三门问题有一个整整早一百年的前身——你在第一章已经见过它：1889 年贝特朗《概率计算》里的三只箱子。',
            '三只箱子，一只装两枚金币，一只装两枚银币，一只一金一银。随手拿一只箱子，从里面摸出一枚——是金币。**箱子里另一枚也是金币的概率是多少？**',
            '第一章我们靠"列出等可能的结果"答对了它。现在换上这一章的工具再看一遍：这是一个条件概率，$P(\\text{金金箱}\\mid\\text{摸出金币})$。常见的错误推理"剩下金金、金银两只，各一半"，错在没有按"摸出金币"这个条件重新称重。',
          ]);
          W.reveal(text, {
            label: '想好了，看答案',
            text: [
              '别数箱子，数**金币**。六枚硬币等可能被摸到；"摸到金币"把样本空间缩小成 3 枚金币。其中 2 枚在金金箱里——摸到它们，另一枚都是金的。',
              '所以答案是 $\\tfrac23$。金金箱有两枚金币，"摸出金币"这件事对它更有利：已知结果之后，它的分量加倍。三门问题里的主持人，做的是同一件事。',
            ],
            onReveal: () => { shown = true; p.request(); },
          });
          let shown = false, nG = 0, nGG = 0, last = null;
          const r = PR.rng(1889);
          const BOX = [['G', 'G'], ['G', 'S'], ['S', 'S']];
          const F = W.figure(fig, { title: '三只箱子，六枚硬币', legend: [['gold', '金币'], ['blue', '银币'], ['accent', '另一枚也是金币']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 9, ymin: 0, ymax: 4.2, equal: true, height: 240, axes: false, grid: false,
            draw(p) {
              const c = C();
              BOX.forEach((b, i) => {
                const x = 1.5 + 3 * i;
                p.rect(x - 1.25, 0.8, 2.5, 2.4, { fill: Theme.a(c.ink2, 0.05), color: Theme.a(c.ink2, 0.5), width: 1.2, glow: false });
                b.forEach((m, k) => {
                  const cx = x + (k ? 0.6 : -0.6), cy = 2;
                  const dim = shown && m === 'S';
                  p.circle(cx, cy, 0.45, { fill: Theme.a(m === 'G' ? c.gold : c.blue, dim ? 0.12 : 0.7), color: m === 'G' ? c.gold : c.blue, width: 1.6, alpha: dim ? 0.3 : 1 });
                  if (shown && i === 0) p.circle(cx, cy, 0.6, { color: c.accent, width: 2 });
                  if (last && last[0] === i && last[1] === k) p.circle(cx, cy, 0.72, { color: c.ink, width: 1.6, dash: [3, 3] });
                });
                p.label(['金 金', '金 银', '银 银'][i], x, 0.45, { size: 12.5, align: 'center', color: c.ink2 });
              });
            },
          });
          F.setCaption('揭晓答案后，银币压暗：剩下的三枚金币里，朱圈的两枚在金金箱。虚线圈是上一次摸到的那枚。');
          PR.simPanel(F.controls, {
            verb: '摸', steps: [1, 10, 100, 10000],
            onStep(k) {
              for (let i = 0; i < k; i++) {
                const b = r.int(3), j = r.int(2);
                last = [b, j];
                if (BOX[b][j] === 'G') { nG++; if (BOX[b][1 - j] === 'G') nGG++; }
              }
              upd();
            },
            onReset() { nG = nGG = 0; last = null; upd(); },
          });
          const ro = W.readouts(fig);
          const r1 = W.readout('摸到金币的次数', { parent: ro });
          const r2 = W.readout('其中另一枚也是金币', { parent: ro, color: 'gold', big: true });
          function upd() { r1.set(PR.big(nG)); r2.set(nG ? pct(nGG / nG, 1) : '—'); p.request(); }
          upd();
        },
      },

      /* ================= 8 悖论：两个孩子 ================= */
      {
        id: 'twochild', kind: 'paradox', title: '两个孩子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一户人家有两个孩子。设每个孩子是男是女各一半、生在一周里哪天都一样，彼此无关。',
            '"**老大**是男孩"时，两个都是男孩的概率是 $\\tfrac12$。"**至少一个**是男孩"时呢？很多人仍说 $\\tfrac12$——答案是 $\\tfrac13$。',
            '更怪的是："至少一个是**星期二出生的**男孩"时，答案变成 $\\tfrac{13}{27}$。生日是星期几，怎么会和性别有关？',
          ]);
          U.paras(text, [
            '右图把样本空间画全：老大 14 种（男女 × 星期一到日），老二也 14 种，共 196 格，等可能。选一个条件，数一数绿格里朱格占几成。',
            '"至少一个男孩"划掉了女女的 49 格，剩 147 格，男男占 49：$\\tfrac13$。"星期二男孩"只留下一个十字：$14+14-1=27$ 格，男男占 $7+7-1=13$ 格。',
            '条件越具体，越接近"指定了是哪一个孩子"，答案就越接近 $\\tfrac12$。',
          ]);
          W.callout(text, { kind: 'think', title: '信息是怎么来的', text: '马丁·加德纳 1959 年在《科学美国人》的专栏里出过"至少一个男孩"这道题，后来他自己承认题目有歧义：如果你是**偶然遇见**其中一个孩子、看到是男孩，答案是 $\\tfrac12$；只有在"所有至少有一个男孩的家庭里随机挑一户"时，才是 $\\tfrac13$。条件概率算的是"已知"，而"已知"的方式本身也是信息。' });
          const CND = {
            elder: ['老大是男孩', (i, j) => i < 7],
            one: ['至少一个男孩', (i, j) => i < 7 || j < 7],
            tue: ['至少一个星期二出生的男孩', (i, j) => i === 1 || j === 1],
          };
          let k = 'one';
          const isA = (i, j) => i < 7 && j < 7;
          const F = W.figure(fig, { title: '196 种家庭', legend: [['accent', '两个都是男孩'], ['green', '满足条件']] });
          const DAYS = '一二三四五六日';
          const p = new Plot(F.body, {
            xmin: -1.9, xmax: 14.3, ymin: -0.4, ymax: 15.6, equal: true, height: 340, axes: false, grid: false,
            draw(p) {
              const c = C(), f = CND[k][1];
              for (let i = 0; i < 14; i++) for (let j = 0; j < 14; j++) {
                const b = f(i, j), a = isA(i, j), y = 13 - j;
                const col = !b ? Theme.a(c.ink2, 0.06) : a ? Theme.a(c.accent, 0.7) : Theme.a(c.green, 0.38);
                p.rect(i + 0.06, y + 0.06, 0.88, 0.88, { fill: col, stroke: false });
              }
              p.seg(7, 0, 7, 14, { color: Theme.a(c.ink2, 0.6), width: 1.2, glow: false });
              p.seg(0, 7, 14, 7, { color: Theme.a(c.ink2, 0.6), width: 1.2, glow: false });
              p.label('老大：男', 3.5, 14.75, { size: 12, align: 'center', color: c.ink2 });
              p.label('老大：女', 10.5, 14.75, { size: 12, align: 'center', color: c.ink2 });
              p.label('老二男', -0.3, 10.5, { size: 11.5, align: 'right', color: c.ink2 });
              p.label('老二女', -0.3, 3.5, { size: 11.5, align: 'right', color: c.ink2 });
              for (let d = 0; d < 7; d++) p.label(DAYS[d], d + 0.5, 14.2, { size: 9.5, align: 'center', color: d === 1 ? c.green : c.muted });
            },
          });
          F.controls.append(W.seg(Object.keys(CND).map(x => ({ label: CND[x][0], value: x })), { value: k, onChange: v => { k = v; upd(); } }));
          F.setCaption('每一行、每一列内部按星期一到星期日排开（顶上的小字）。');
          const ro = W.readouts(fig);
          const r1 = W.readout('满足条件的格子', { parent: ro, color: 'green' });
          const r2 = W.readout('其中男男', { parent: ro, color: 'accent' });
          const r3 = W.readout('$P(\\text{男男}\\mid\\text{条件})$', { parent: ro, big: true });
          function upd() {
            let nb = 0, nab = 0;
            for (let i = 0; i < 14; i++) for (let j = 0; j < 14; j++) if (CND[k][1](i, j)) { nb++; if (isA(i, j)) nab++; }
            r1.set(String(nb)); r2.set(String(nab)); r3.set(tx(PR.texFrac(nab, nb)) + '<span class="muted small"> ≈ ' + U.fmt(nab / nb, 3) + '</span>');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用 · 社会学：伯克利录取 ================= */
      {
        id: 'berkeley', kind: 'world', tag: '社会学', title: '伯克利录取',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1973 年秋季，加州大学伯克利分校的研究生院收到 8442 份男性申请、4321 份女性申请。男性录取约 **44%**，女性约 **35%**。看上去像是歧视女性。',
            '统计学家比克尔、哈梅尔与奥康奈尔 1975 年在《科学》杂志上逐个院系检查：大多数院系里，女性并不吃亏；申请人最多的六个院系中，有四个女性录取率反而更高。',
            '差别出在**申请去向**：女性更多地申请了竞争激烈、录取率低的院系。',
          ]);
          U.paras(text, [
            '右图是一个两院系的**示意**模型：每一行是一类申请人，按申请去向横向切开，每块的高是该院系的录取率。填色的面积就是总录取率——金色虚线。',
            '在两个院系里，女性的录取率都比男性高 5 个百分点。拖动滑块，让更多女性去申请难进的乙系：合起来，女性反而落后了。',
          ]);
          W.callout(text, { kind: 'key', title: '为什么', text: '总录取率是全概率公式：$P(\\text{录取}\\mid\\text{女})=\\sum_{\\text{系}}P(\\text{系}\\mid\\text{女})\\,P(\\text{录取}\\mid\\text{女},\\text{系})$。两行的条件概率都占优，可**权重** $P(\\text{系}\\mid\\cdot)$ 不同：合起来的比较，混进了"申请了哪个系"。' });
          const RATE = { m: [0.6, 0.2], f: [0.65, 0.25] };
          let wm = 0.8, wf = 0.2;
          const F = W.figure(fig, { title: '两类申请人，两个院系（示意）', legend: [['accent', '录取'], ['gold', '合起来的录取率']] });
          let tm = 0, tf = 0;
          const p = new Plot(F.body, {
            xmin: -0.24, xmax: 1.26, ymin: -0.12, ymax: 2.45, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C();
              tm = mosaic(p, { y: 1.3, h: 0.95, label: '男', labelColor: c.blue, names: true, parts: [{ w: wm, r: RATE.m[0], name: '甲系（易）', color: c.blue }, { w: 1 - wm, r: RATE.m[1], name: '乙系（难）', color: c.blue }] });
              tf = mosaic(p, { y: 0.05, h: 0.95, label: '女', labelColor: c.accent, names: true, parts: [{ w: wf, r: RATE.f[0], name: '甲系（易）', color: c.accent }, { w: 1 - wf, r: RATE.f[1], name: '乙系（难）', color: c.accent }] });
            },
          });
          const s1 = W.slider({ label: '女性申请甲系的比例', min: 0, max: 1, step: 0.01, value: wf, color: 'accent', fmt: v => pct(v), onInput: v => { wf = v; upd(); } });
          const s2 = W.slider({ label: '男性申请甲系的比例', min: 0, max: 1, step: 0.01, value: wm, color: 'blue', fmt: v => pct(v), onInput: v => { wm = v; upd(); } });
          F.controls.append(s1, s2);
          F.setCaption('录取率（示意）：甲系 男 60%、女 65%；乙系 男 20%、女 25%。');
          const ro = W.readouts(fig);
          const r1 = W.readout('男：合起来', { parent: ro, color: 'blue' });
          const r2 = W.readout('女：合起来', { parent: ro, color: 'accent' });
          const r3 = W.readout('看起来', { parent: ro, big: true });
          function upd() {
            const m = wm * RATE.m[0] + (1 - wm) * RATE.m[1], f = wf * RATE.f[0] + (1 - wf) * RATE.f[1];
            r1.set(pct(m)); r2.set(pct(f)); r3.set(f > m + 1e-9 ? '女性占优' : f < m - 1e-9 ? '男性占优' : '一样');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 应用 · 医学：肾结石 ================= */
      {
        id: 'stones', kind: 'world', tag: '医学', title: '肾结石的两种手术',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const sA = STONES.A, sB = STONES.B;
          const tot = s => (s.small[0] + s.large[0]) / (s.small[1] + s.large[1]);
          const rt = a => a[0] / a[1];
          U.paras(text, [
            '1986 年，英国医生查里格等人在《英国医学杂志》上比较了几种肾结石手术。下面是其中两种各 350 例的结果（按结石大小分组的表，是朱利厄斯与马利 1994 年整理的）：',
            '**合起来**：开放手术成功 ' + pct(tot(sA)) + '，经皮肾镜 ' + pct(tot(sB)) + '——经皮肾镜好。',
            '**按结石大小分开**：小结石，' + pct(rt(sA.small)) + ' 对 ' + pct(rt(sB.small)) + '；大结石，' + pct(rt(sA.large)) + ' 对 ' + pct(rt(sB.large)) + '——两组里都是开放手术好。',
            '原因又是权重：难治的大结石，医生多半用开放手术（' + sA.large[1] + ' 例对 ' + sB.large[1] + ' 例）。开放手术接的"难题"多，合起来的成功率被拉低了。',
          ]);
          W.callout(text, { kind: 'think', title: '那该信哪一个', text: '这里该信**分组**的比较：结石大小影响了医生选哪种手术，又影响成功率。把两种手术放到**同样的病例构成**下比（右图选"同样的构成"），开放手术在任何构成下都赢。不过，并不是分得越细越对——该不该按某个变量分组，要看它在因果链上的位置。' });
          let mode = 'real', w = 0.5;
          const F = W.figure(fig, { title: '同一种手术：小结石 + 大结石', legend: [['accent', '成功'], ['gold', '合起来的成功率']] });
          const p = new Plot(F.body, {
            xmin: -0.34, xmax: 1.27, ymin: -0.12, ymax: 2.45, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C();
              const share = s => (mode === 'real' ? s.small[1] / (s.small[1] + s.large[1]) : w);
              [[sA, 1.3, c.accent], [sB, 0.05, c.blue]].forEach(([s, y, col]) => {
                const ws = share(s);
                mosaic(p, { y, h: 0.95, label: s.name, labelColor: col, names: true, parts: [{ w: ws, r: rt(s.small), name: '小结石', color: col }, { w: 1 - ws, r: rt(s.large), name: '大结石', color: col }] });
              });
            },
          });
          const sl = W.slider({ label: '小结石所占比例', min: 0, max: 1, step: 0.01, value: w, color: 'gold', fmt: v => pct(v), onInput: v => { w = v; if (mode !== 'same') { mode = 'same'; sg.value = 'same'; } upd(); } });
          const sg = W.seg([{ label: '实际的病例构成', value: 'real' }, { label: '同样的构成', value: 'same' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(sg, sl);
          F.setCaption('每块的宽 = 该组病例所占比例，高 = 该组成功率；填色面积 = 合起来的成功率。');
          const ro = W.readouts(fig);
          const r1 = W.readout('开放手术：合起来', { parent: ro, color: 'accent' });
          const r2 = W.readout('经皮肾镜：合起来', { parent: ro, color: 'blue' });
          const r3 = W.readout('胜者', { parent: ro, big: true });
          function upd() {
            const f = s => { const ws = mode === 'real' ? s.small[1] / (s.small[1] + s.large[1]) : w; return ws * rt(s.small) + (1 - ws) * rt(s.large); };
            const a = f(sA), b = f(sB);
            r1.set(pct(a, 1)); r2.set(pct(b, 1)); r3.set(a > b ? '开放手术' : '经皮肾镜');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 军事史：弹孔在哪里 ================= */
      {
        id: 'wald', kind: 'world', tag: '军事史', title: '弹孔在哪里',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '第二次世界大战期间，哥伦比亚大学的"统计研究小组"为美军解决各种数学问题。1943 年，数学家亚伯拉罕·沃尔德写了一组备忘录：怎样从**返航**飞机的伤痕，估计飞机各部位中弹后被击落的概率。',
            '要点在于：能看到的飞机，都是**已知返航**的。返航飞机上弹孔少的部位，未必是很少中弹的部位——也可能是一中弹就回不来的部位。',
            '流行的版本（一张布满红点的飞机图，"把装甲加在没有弹孔的地方"的对话）是后人加工的；沃尔德的原文是一套严谨的估计方法。',
          ]);
          U.paras(text, [
            '右图是一个**示意**模拟：每架飞机中 1–3 弹，弹孔落在各部位的机会与面积成正比；发动机、驾驶舱中弹后被击落的概率远高于机身、机翼。',
            '只看返航的飞机，发动机上的弹孔占比明显低于它真实的中弹占比。缺掉的那些弹孔，在没回来的飞机上。',
          ]);
          W.callout(text, { kind: 'key', title: '用条件概率说', text: '地勤数到的是 $P(\\text{部位}\\mid\\text{返航})$。要决定加固哪里，需要的是 $P(\\text{击落}\\mid\\text{该部位中弹})$——又是一次"倒过来"。' });
          const REG = [
            { name: '机身', share: 0.36, kill: 0.04, rects: [[-0.45, -2.6, 0.9, 4.7]] },
            { name: '机翼', share: 0.34, kill: 0.04, rects: [[-4.6, 0, 1.4, 1.1], [-2.4, 0, 1.95, 1.1], [0.45, 0, 1.95, 1.1], [3.2, 0, 1.4, 1.1]] },
            { name: '尾翼', share: 0.1, kill: 0.06, rects: [[-1.9, -3.2, 1.45, 0.75], [0.45, -3.2, 1.45, 0.75]] },
            { name: '发动机', share: 0.12, kill: 0.45, rects: [[-3.2, -0.5, 0.8, 1.9], [2.4, -0.5, 0.8, 1.9]] },
            { name: '驾驶舱', share: 0.08, kill: 0.35, rects: [[-0.45, 2.1, 0.9, 1.2]] },
          ];
          const r = PR.rng(1943);
          let flights = 0, back = 0, mode = 'back';
          const holesBack = REG.map(() => 0), holesAll = REG.map(() => 0);
          const dotsB = [], dotsA = [];
          const pickReg = () => { let u = r(), k = 0; while (k < REG.length - 1 && u >= REG[k].share) { u -= REG[k].share; k++; } return k; };
          const ptIn = k => { const R = REG[k].rects, a = R[r.int(R.length)]; return [a[0] + r() * a[2], a[1] + r() * a[3], k]; };
          function fly(n) {
            for (let f = 0; f < n; f++) {
              const k = 1 + r.int(3), hits = [];
              let alive = true;
              for (let h = 0; h < k; h++) { const g = pickReg(); hits.push(g); if (r() < REG[g].kill) alive = false; }
              flights++;
              hits.forEach(g => { holesAll[g]++; if (dotsA.length < 900 || r() < 0.02) push(dotsA, ptIn(g)); });
              if (alive) { back++; hits.forEach(g => { holesBack[g]++; push(dotsB, ptIn(g)); }); }
            }
          }
          function push(arr, d) { arr.push(d); if (arr.length > 900) arr.splice(0, arr.length - 900); }
          const F1 = W.figure(fig, { title: '飞机俯视图（示意）', legend: [['accent', '弹孔']] });
          const p1 = new Plot(F1.body, {
            xmin: -5, xmax: 5, ymin: -3.6, ymax: 3.6, equal: true, height: 230, axes: false, grid: false,
            draw(p) {
              const c = C();
              REG.forEach(g => g.rects.forEach(([x, y, w, h]) => p.rect(x, y, w, h, { fill: Theme.a(c.blue, g.kill > 0.2 ? 0.22 : 0.12), color: Theme.a(c.ink2, 0.5), width: 1, glow: false })));
              const ds = mode === 'back' ? dotsB : dotsA;
              p.px(g => { g.fillStyle = c.accent; ds.forEach(([x, y]) => { g.beginPath(); g.arc(p.X(x), p.Y(y), 1.8, 0, Math.PI * 2); g.fill(); }); });
            },
          });
          F1.controls.append(W.seg([{ label: '只看返航的', value: 'back' }, { label: '所有飞机（含未返航）', value: 'all' }], { value: mode, onChange: v => { mode = v; upd(); } }));
          const F2 = W.figure(fig, { title: '弹孔落在各部位的比例', legend: [['blue', '所有飞机（理论）'], ['gold', '返航飞机上数到的']] });
          const p2 = new Plot(F2.body, {
            xmin: 0.3, xmax: 5.7, ymin: -0.08, ymax: 0.5, height: 200, axes: false, grid: false,
            draw(p) {
              const c = C(), nb = holesBack.reduce((a, b) => a + b, 0);
              PR.bars(p, { xs: [1, 2, 3, 4, 5], theory: REG.map(g => g.share), sample: nb ? holesBack.map(h => h / nb) : null, w: 0.6 });
              p.seg(0.4, 0, 5.6, 0, { color: c.axis, width: 1, glow: false });
              REG.forEach((g, i) => p.label(g.name, i + 1, -0.04, { size: 11.5, align: 'center', color: g.kill > 0.2 ? c.accent : c.ink2 }));
            },
          });
          PR.simPanel(F2.controls, {
            verb: '出动', steps: [10, 100, 1000, 10000],
            onStep(n) { fly(n); upd(); },
            onReset() { flights = back = 0; holesBack.fill(0); holesAll.fill(0); dotsB.length = 0; dotsA.length = 0; upd(); },
          });
          const ro = W.readouts(fig);
          const r1 = W.readout('出动 / 返航', { parent: ro });
          const r2 = W.readout('返航飞机：发动机弹孔占', { parent: ro, color: 'gold' });
          const r3 = W.readout('所有飞机：发动机弹孔占', { parent: ro, color: 'blue' });
          function upd() {
            const nb = holesBack.reduce((a, b) => a + b, 0), na = holesAll.reduce((a, b) => a + b, 0);
            r1.set(PR.big(flights) + ' / ' + PR.big(back));
            r2.set(nb ? pct(holesBack[3] / nb, 1) : '—'); r3.set(na ? pct(holesAll[3] / na, 1) : '—');
            p1.request(); p2.request();
          }
          fly(200);
          upd();
        },
      },

      /* ================= 12 应用 · 传媒：爆款都有这个特征 ================= */
      {
        id: 'viral', kind: 'world', tag: '传媒', title: '爆款都有这个特征',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '"我们分析了上百条百万播放的爆款视频，发现八成都在前三秒出现了人脸。"这类"爆款秘诀"很常见。它说的是 $P(\\text{有这个特征}\\mid\\text{爆款})$。',
            '想做爆款的人真正关心的，是 $P(\\text{爆款}\\mid\\text{有这个特征})$：照着做了，有多大机会火？',
            '右图是一个**示意**的平台：1000 条视频，朱色是爆款，绿框是有这个特征的。默认设定下，爆款里八成有这个特征；可普通视频里也有四成有。',
          ]);
          U.paras(text, [
            '数一数绿框：有这个特征的视频几百条，其中爆款只有个位数。**特征在爆款里常见，不等于有特征的视频常常成为爆款**——当这个特征本来就很普遍时尤其如此。',
            '要判断特征有没有用，得同时看普通视频：把 $P(\\text{特征}\\mid\\text{爆款})$ 和 $P(\\text{特征}\\mid\\text{普通})$ 相比。只分析爆款，就像只看返航的飞机。',
          ]);
          let pv = 0.01, q1 = 0.8, q0 = 0.4;
          const NV = 1000, perm = PR.rng(2024).shuffle(U.range(NV)), role = new Array(NV);
          function assign() {
            const v = Math.round(NV * pv), f1n = Math.round(v * q1), f0n = Math.round((NV - v) * q0);
            perm.forEach((id, k) => { const viral = k < v; role[id] = { viral, feat: viral ? k < f1n : (k - v) < f0n }; });
            return { v, f1n, f0n };
          }
          let cnt = assign();
          const F = W.figure(fig, { title: '1000 条视频（示意）', legend: [['accent', '爆款'], ['blue', '普通'], ['green', '有这个特征']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              PR.people(p, { n: NV, cols: 40, x0: 0.01, x1: 0.99, y0: 0.01, y1: 0.99, color: i => (role[i].viral ? c.accent : Theme.a(c.blue, 0.38)), ring: i => (role[i].feat ? c.green : null) });
            },
          });
          const s1 = W.slider({ label: '爆款的比例', min: 0.005, max: 0.1, step: 0.005, value: pv, color: 'accent', fmt: v => pct(v, 1), onInput: v => { pv = v; upd(); } });
          const s2 = W.slider({ label: '$P(\\text{特征}\\mid\\text{爆款})$', min: 0, max: 1, step: 0.05, value: q1, color: 'green', fmt: v => pct(v), onInput: v => { q1 = v; upd(); } });
          const s3 = W.slider({ label: '$P(\\text{特征}\\mid\\text{普通})$', min: 0, max: 1, step: 0.05, value: q0, color: 'blue', fmt: v => pct(v), onInput: v => { q0 = v; upd(); } });
          F.controls.append(s1, s2, s3);
          const ro = W.readouts(fig);
          const r1 = W.readout('有特征的视频', { parent: ro, color: 'green' });
          const r2 = W.readout('其中爆款', { parent: ro, color: 'accent' });
          const r3 = W.readout('$P(\\text{爆款}\\mid\\text{特征})$', { parent: ro, big: true });
          const r4 = W.readout('对照：$P(\\text{爆款})$', { parent: ro });
          function upd() {
            cnt = assign();
            const feat = cnt.f1n + cnt.f0n;
            const exact = pv * q1 / (pv * q1 + (1 - pv) * q0);
            r1.set(String(feat)); r2.set(String(cnt.f1n)); r3.set(isFinite(exact) ? pct(exact, 1) : '—'); r4.set(pct(pv, 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 13 应用 · 心理学：琳达问题 ================= */
      {
        id: 'linda', kind: 'world', tag: '心理学', title: '琳达问题',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1983 年，心理学家特沃斯基与卡尼曼给受试者讲了一个人：琳达 31 岁，单身，直率，很聪明，大学主修哲学；学生时代非常关心歧视与社会公正问题，还参加过反核游行。',
            '然后问：下面哪一种情况**更可能**？',
          ]);
          PR.guess(text, ctx, {
            id: 'v1.cond.linda', title: '先选一个',
            choices: [{ label: '甲：她是银行职员', value: 'a' }, { label: '乙：她是银行职员，且活跃于女权运动', value: 'b' }],
            truth: 'a',
            onLock(v) {
              more(ctx, text, [
                el('p', { html: U.md((v === 'a' ? '你选了甲——对的。' : '你选了乙——和大多数人一样。') + '在他们的一个版本里，约 85% 的受试者选了乙。') }),
                el('p', { html: U.md('可乙是甲的一部分："银行职员且女权主义者"一定是银行职员。按乘法公式，$P(A\\cap B)=P(A)\\,P(B\\mid A)\\le P(A)$，因为 $P(B\\mid A)\\le1$。不管描述多像一个女权主义者，乙都**不可能**比甲更可能。') }),
                el('p', { html: U.md('这叫**合取谬误**。描述让"女权主义者"显得很像她，人们按"像不像"判断，而不是按"包含于"判断。右图把 $P(B\\mid A)$ 拉满，乙最多也只是和甲一样大。') }),
              ]);
            },
          });
          let pA = 0.05, pBA = 0.6;
          const F = W.figure(fig, { title: '交集不会比任何一个事件大', legend: [['accent', '$A$：银行职员'], ['green', '$A\\cap B$：且是女权主义者']] });
          const p = new Plot(F.body, {
            xmin: -0.05, xmax: 1.05, ymin: -0.12, ymax: 1.08, equal: true, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), w = Math.max(pA, 0.004);
              p.rect(0, 0, 1, 1, { fill: Theme.a(c.blue, 0.07), color: Theme.a(c.ink2, 0.6), width: 1.2, glow: false });
              p.rect(0, 0, w, 1, { fill: Theme.a(c.accent, 0.22), color: c.accent, width: 1.6 });
              p.rect(0, 0, w, pBA, { fill: Theme.a(c.green, 0.5), color: c.green, width: 1.6 });
              p.label('Ω：像琳达这样的人', 0.55, 0.55, { size: 12.5, align: 'center', color: c.muted });
              p.label('A', w / 2, 1, { size: 14, math: true, align: 'center', dy: -10, color: c.accent });
            },
          });
          F.controls.append(
            W.slider({ label: '$P(A)$', min: 0.01, max: 0.5, step: 0.01, value: pA, color: 'accent', fmt: v => pct(v), onInput: v => { pA = v; upd(); } }),
            W.slider({ label: '$P(B\\mid A)$', min: 0, max: 1, step: 0.01, value: pBA, color: 'green', fmt: v => pct(v), onInput: v => { pBA = v; upd(); } }),
          );
          F.setCaption('绿块永远在朱色竖条之内：它的面积是 $P(A)\\times P(B\\mid A)$。');
          const ro = W.readouts(fig);
          const r1 = W.readout('甲：$P(A)$', { parent: ro, color: 'accent' });
          const r2 = W.readout('乙：$P(A\\cap B)$', { parent: ro, color: 'green', big: true });
          const r3 = W.readout('乙 ÷ 甲', { parent: ro });
          function upd() { r1.set(pct(pA)); r2.set(pct(pA * pBA, 1)); r3.set(pct(pBA)); p.request(); }
          upd();
        },
      },

      /* ================= 14 证明：全概率公式；条件概率也是概率 ================= */
      {
        id: 'totalproof', kind: 'proof', title: '全概率公式；条件概率也是概率',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么要证明', text: '前面用全概率公式算了报警率、录取率、三门问题，靠的都是"拆开再加起来"的直觉。它为什么一定对？另外，我们一直把 $P(\\cdot\\mid B)$ 当成概率来用——它真满足第三章的那些性质吗？' });
          U.paras(text, ['**定理一（全概率公式）**　设 $\\cB{B_1},\\dots,\\cB{B_n}$ 两两互斥，并起来是 $\\Omega$，且每个 $P(B_i)>0$。则对任意事件 $A$，']);
          L.math(text, 'P(\\cA{A})=\\sum_{i=1}^{n}P(\\cB{B_i})\\,P(\\cA{A}\\mid\\cB{B_i}).');
          W.steps(text, [
            '因为 $B_1\\cup\\cdots\\cup B_n=\\Omega$，所以 $A=A\\cap\\Omega=(A\\cap B_1)\\cup\\cdots\\cup(A\\cap B_n)$（分配律，第一章）。',
            '这些块两两互斥：$(A\\cap B_i)\\cap(A\\cap B_j)\\subseteq B_i\\cap B_j=\\varnothing$。由互斥可加（第三章），$P(A)=\\sum_i P(A\\cap B_i)$。',
            '由条件概率的定义，$P(A\\cap B_i)=P(B_i)\\,P(A\\mid B_i)$（乘法公式）。代入即得。',
          ], { label: '下一步' });
          U.paras(text, ['**定理二**　固定 $P(B)>0$，令 $Q(A)=P(A\\mid B)$。那么 $Q$ 满足概率的基本性质：']);
          W.steps(text, [
            '**取值在 0 与 1 之间。**$Q(A)=P(A\\cap B)/P(B)\\ge0$；又 $A\\cap B\\subseteq B$，所以 $P(A\\cap B)\\le P(B)$，$Q(A)\\le1$。',
            '**全体的概率是 1。**$Q(\\Omega)=P(\\Omega\\cap B)/P(B)=P(B)/P(B)=1$。',
            '**互斥可加。**若 $A_1\\cap A_2=\\varnothing$，则 $(A_1\\cup A_2)\\cap B=(A_1\\cap B)\\cup(A_2\\cap B)$，两块也互斥，所以 $Q(A_1\\cup A_2)=\\dfrac{P(A_1\\cap B)+P(A_2\\cap B)}{P(B)}=Q(A_1)+Q(A_2)$。',
            '第三章的其余性质（补、单调、加法公式）都只从这三条推出，所以对 $Q$ 也全部成立。例如 $P(\\bar A\\mid B)=1-P(A\\mid B)$。',
          ], { label: '下一步' });
          U.paras(text, ['于是，"已知 $B$"之后，可以把 $B$ 当成新的 $\\Omega$，照常使用一切概率法则——条件概率就是缩小了样本空间的概率。']);
          W.qed(text);

          const r = PR.rng(55);
          const WS = U.range(6).map(() => 0.5 + r()), AS = U.range(6).map(() => 0.15 + 0.7 * r());
          let n = 4;
          const widths = () => { const s = WS.slice(0, n).reduce((a, b) => a + b, 0); return WS.slice(0, n).map(w => w / s); };
          const F = W.figure(fig, { title: '把 A 按划分切开，再加起来', legend: [['green', '划分 $B_i$'], ['accent', '$A\\cap B_i$']] });
          const p = new Plot(F.body, {
            xmin: -0.04, xmax: 1.04, ymin: -0.14, ymax: 1.06, equal: true, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), ws = widths();
              let x = 0;
              ws.forEach((w, i) => {
                p.rect(x, 0, w, 1, { fill: Theme.a(c.green, 0.08), color: c.green, width: 1.4, glow: false });
                p.rect(x, 0, w, AS[i], { fill: Theme.a(c.accent, 0.45), stroke: false });
                p.seg(x, AS[i], x + w, AS[i], { color: c.accent, width: 2 });
                p.tex('b' + i, '\\cB{B_' + (i + 1) + '}', x + w / 2, -0.07, { size: 14 });
                x += w;
              });
            },
          });
          for (let i = 0; i < 6; i++) {
            p.handle({
              color: 'accent', hidden: () => i >= n,
              get: () => { const ws = widths(); let x = 0; for (let k = 0; k < i; k++) x += ws[k]; return [x + ws[i] / 2, AS[i]]; },
              set: (x, y) => { AS[i] = U.clamp(y, 0, 1); upd(); },
            });
          }
          F.controls.append(W.slider({ label: '划分成几块 $n$', min: 2, max: 6, step: 1, value: n, color: 'green', onInput: v => { n = Math.round(v); upd(); } }));
          F.setCaption('每块的宽是 $P(B_i)$，朱色的高是 $P(A\\mid B_i)$；拖动朱色手柄。朱色总面积就是 $P(A)$。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$\\sum_i P(B_i)$', { parent: ro, color: 'green' });
          const r2 = W.readout('$\\sum_i P(B_i)P(A\\mid B_i)$', { parent: ro, color: 'accent', big: true });
          function upd() {
            const ws = widths();
            r1.set(U.fmt(ws.reduce((a, b) => a + b, 0), 3));
            r2.set(U.fmt(ws.reduce((s, w, i) => s + w * AS[i], 0), 3));
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 高观点：辛普森悖论的几何 ================= */
      {
        id: 'simpson', kind: 'deep', title: '辛普森悖论的几何',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么会反转', text: '以色列、伯克利、肾结石：每一组里甲都比乙好，合起来却是乙好。这听起来像矛盾。有没有一张图，能一眼看出它为什么可能？' });
          U.paras(text, [
            '把一组病人画成一支箭头：向右走"病人数"，向上走"失败数"。箭头的**斜率**就是失败率——越平越好。',
            '一种手术有两组病人：两支箭头首尾相接，合起来是从原点到终点的那支（金色虚线），它的斜率是合起来的失败率。',
            '右图：朱色是开放手术、蓝色是经皮肾镜（肾结石的真实数据）；实线是小结石组，虚线是大结石组。每一组里朱色都**更平**；可朱色的平箭头很短、陡箭头很长，合起来反而更陡。',
            '拖动箭头的端点：只改变每组的人数（箭头沿自己的方向伸缩，斜率不变）。合起来的斜率是两个斜率的**加权平均**，权重是两组的人数比——全概率公式的几何样子。',
          ]);
          W.callout(text, { kind: 'deep', title: '名字与前世', text: '这种反转，1903 年尤尔已经注意到；1951 年辛普森发表了一篇讨论它的短文，1972 年布莱斯给它起了"辛普森悖论"这个名字。它不是概率论的漏洞，而是提醒：合并数据时，权重也在说话。' });
          const R = { A: [6 / 87, 71 / 263], B: [36 / 270, 25 / 80] };   // 失败率
          const N0 = { A: [87, 263], B: [270, 80] };
          const Nn = { A: N0.A.slice(), B: N0.B.slice() };
          const end = (t, k) => { let x = 0, y = 0; for (let i = 0; i <= k; i++) { x += Nn[t][i]; y += Nn[t][i] * R[t][i]; } return [x, y]; };
          const F = W.figure(fig, { title: '斜率 = 失败率', legend: [['accent', '开放手术'], ['blue', '经皮肾镜'], ['gold', '合起来']] });
          const p = new Plot(F.body, {
            xmin: -30, xmax: 420, ymin: -30, ymax: 360, height: 340, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.arrow(0, 0, p.v.xmax * 0.97, 0, { color: c.axis, width: 1, head: 6, glow: false });
              p.arrow(0, 0, 0, p.v.ymax * 0.97, { color: c.axis, width: 1, head: 6, glow: false });
              p.label('病人数', p.v.xmax * 0.97, 0, { size: 11.5, align: 'right', dy: 12, color: c.muted });
              p.label('失败数', 0, p.v.ymax * 0.97, { size: 11.5, dx: 6, color: c.muted });
              [['A', c.accent], ['B', c.blue]].forEach(([t, col]) => {
                const e0 = end(t, 0), e1 = end(t, 1);
                p.seg(0, 0, e1[0], e1[1], { color: c.gold, width: 1.6, dash: [5, 4] });
                p.arrow(0, 0, e0[0], e0[1], { color: col, width: 2.6, head: 8 });
                p.arrow(e0[0], e0[1], e1[0], e1[1], { color: col, width: 2.6, head: 8, dash: [7, 4] });
                p.label('失败 ' + pct(e1[1] / e1[0], 1), e1[0], e1[1], { size: 12, mono: true, color: c.gold, dx: -8, dy: t === 'A' ? -12 : 12, align: 'right' });
              });
            },
          });
          ['A', 'B'].forEach(t => [0, 1].forEach(k => {
            p.handle({
              color: t === 'A' ? 'accent' : 'blue',
              get: () => end(t, k),
              set: (x) => { const x0 = k ? end(t, 0)[0] : 0; Nn[t][k] = Math.round(U.clamp(x - x0, 5, 400)); upd(); },
            });
          }));
          F.controls.append(W.btn('复位到真实数据', () => { Nn.A = N0.A.slice(); Nn.B = N0.B.slice(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.setCaption('失败率——小结石组（实线）：朱 ' + pct(R.A[0]) + '、蓝 ' + pct(R.B[0]) + '；大结石组（虚线）：朱 ' + pct(R.A[1]) + '、蓝 ' + pct(R.B[1]) + '。两轴比例不同，角度被放大了。');
          const ro = W.readouts(fig);
          const r1 = W.readout('开放手术：合起来成功', { parent: ro, color: 'accent' });
          const r2 = W.readout('经皮肾镜：合起来成功', { parent: ro, color: 'blue' });
          const r3 = W.readout('合起来的胜者', { parent: ro, big: true });
          function upd() {
            const a = end('A', 1), b = end('B', 1);
            const mx = Math.max(a[0], b[0]), my = Math.max(a[1], b[1]);
            p.setView(-mx * 0.07, mx * 1.08, -my * 0.1, my * 1.18);
            r1.set(pct(1 - a[1] / a[0], 1)); r2.set(pct(1 - b[1] / b[0], 1)); r3.set(a[1] / a[0] < b[1] / b[0] ? '开放手术' : '经皮肾镜');
          }
          upd();
        },
      },

      /* ================= 16 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '条件概率练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：条件概率、乘法公式、全概率、倒过来、辛普森。答案写成小数或分数（如 0.2、1/5）。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', ans: 1 / 5, q: '掷两颗骰子，**已知两颗点数不同**。点数和为 7 的概率是多少？', hint: '点数不同的结果有 $36-6=30$ 种；和为 7 的 6 种点数都不同。', sol: '$\\dfrac{6}{30}=\\dfrac15$。', fig: 'dice' },
            { kind: 'mc', q: '某种检测：患病的人 90% 呈阳性。那么，一个呈阳性的人患病的概率是——', opts: ['90%', '10%', '不能确定：还要知道患病率与没病的人的阳性率', '81%'], answer: 2, explain: '90% 是 $P(\\text{阳性}\\mid\\text{患病})$；所求是 $P(\\text{患病}\\mid\\text{阳性})$，倒过来是另一个数，取决于患病率与误报率（第七章）。', fig: 'swap' },
            { kind: 'num', ans: 0.032, q: '工厂两条产线：甲线产量占 60%、次品率 2%；乙线占 40%、次品率 5%。随手拿一件，是次品的概率？', hint: '全概率：$0.6\\times0.02+0.4\\times0.05$。', sol: '$0.6\\times0.02+0.4\\times0.05=0.012+0.02=0.032$。', fig: 'tree' },
            { kind: 'num', ans: 1 / 221, q: '从一副 52 张的牌里**不放回**地连抽两张。两张都是 A 的概率？', hint: '乘法公式：$P(\\text{第一张 A})\\cdot P(\\text{第二张 A}\\mid\\text{第一张 A})=\\tfrac4{52}\\cdot\\tfrac3{51}$。', sol: '$\\dfrac4{52}\\cdot\\dfrac3{51}=\\dfrac{12}{2652}=\\dfrac1{221}\\approx0.0045$。', tol: 2e-4, fig: 'cards' },
            { kind: 'mc', q: '两家医院：在轻症、重症两组里，甲医院的存活率都比乙高。那么甲医院**合起来**的存活率——', opts: ['一定比乙高', '一定比乙低', '可能比乙低：如果甲收治的重症病人比例高得多', '等于两组存活率的平均'], answer: 2, explain: '辛普森悖论：合起来的存活率是按各自病人构成加权的平均。甲若收治了大量重症病人，合起来可能低于乙。', fig: 'simpson' },
            { kind: 'num', ans: 0.3 * 0.26 / (0.3 * 0.26 + 0.7 * 0.09), q: '班上 30% 的作文用了 AI；检测器对 AI 写的标出 26%，对人写的误标 9%。一篇被标记的作文真是 AI 写的概率？', hint: '先用全概率求 $P(\\text{报警})=0.3\\times0.26+0.7\\times0.09$，再求 $P(\\text{AI}\\cap\\text{报警})/P(\\text{报警})$。', sol: '$\\dfrac{0.078}{0.078+0.063}=\\dfrac{0.078}{0.141}\\approx0.553$。', rel: 0.01, fig: 'square' },
          ];
          let qi = 0, score = 0, shownQ = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 7, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.fig === 'dice') {
                p.setView(-0.2, 7.2, -0.2, 6.9); p.o.equal = true;
                PR.grid36(p, { mark: (i, j) => (i === j ? null : shownQ && i + j === 7 ? c.accent : c.green) });
              } else if (qq.fig === 'swap') {
                p.tex('a', '\\text{患病}\\ \\xrightarrow{\\ 90\\%\\ }\\ \\text{阳性}', 5, 4.6, { size: 20 });
                p.tex('b', '\\text{阳性}\\ \\xrightarrow{\\ ?\\ }\\ \\text{患病}', 5, 2.4, { size: 20, color: 'accent' });
              } else if (qq.fig === 'tree') {
                const pp = (lab, pr, col, ch) => ({ label: lab, p: pr, color: col, children: ch });
                PR.tree(p, { root: { label: '一件产品', children: [pp('甲线', 0.6, c.blue, [pp('次品', 0.02, c.accent), pp('合格', 0.98, c.muted)]), pp('乙线', 0.4, c.green, [pp('次品', 0.05, c.accent), pp('合格', 0.95, c.muted)])] }, x0: 0.3, x1: 7.6, y0: 0.4, y1: 6.6, fmt: q => U.fmt(q, 2), hl: path => path.length === 3 && path[2].label === '次品', leaf: (path, q) => (shownQ ? U.fmt(q, 3) : '') });
              } else if (qq.fig === 'cards') {
                const card = (x, y, s, col) => { p.rect(x, y, 1.6, 2.3, { fill: Theme.a(c.ink, 0.92), color: col, width: 2 }); p.label(s, x + 0.8, y + 1.15, { size: 22, serif: true, align: 'center', color: c.panel }); };
                card(2.6, 2.8, 'A', c.accent); card(5.6, 2.8, 'A', c.accent);
                p.label('4 / 52', 3.4, 2.2, { size: 15, mono: true, align: 'center', color: c.ink2 });
                p.label('3 / 51', 6.4, 2.2, { size: 15, mono: true, align: 'center', color: c.ink2 });
                p.label('×', 5, 3.95, { size: 22, align: 'center', color: c.ink2 });
              } else if (qq.fig === 'simpson') {
                p.setView(-0.3, 1.35, -0.1, 2.45); p.o.equal = false;
                mosaic(p, { y: 1.3, h: 0.95, label: '甲', labelColor: c.accent, names: true, parts: [{ w: 0.2, r: 0.95, name: '轻症', color: c.accent }, { w: 0.8, r: 0.5, name: '重症', color: c.accent }] });
                mosaic(p, { y: 0.05, h: 0.95, label: '乙', labelColor: c.blue, names: true, parts: [{ w: 0.8, r: 0.9, name: '轻症', color: c.blue }, { w: 0.2, r: 0.45, name: '重症', color: c.blue }] });
              } else if (qq.fig === 'square') {
                p.setView(-0.1, 1.1, -0.1, 1.1); p.o.equal = true;
                PR.square(p, { pA: 0.3, bA: 0.26, bN: 0.09, cond: shownQ ? 'B' : null });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; shownQ = false;
            p.o.equal = false; p.setView(0, 10, 0, 7);
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'o5-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol != null ? qq.tol : qq.rel != null ? qq.ans * qq.rel : 1e-4, placeholder: '小数或分数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '看看下面的解法'); },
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
            shownQ = true; p.request();
            const qq = QS[i], els = [];
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            info.textContent = '得分 ' + score + ' / ' + QS.length;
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '缩小样本空间、沿树相乘、按划分相加，都已经熟练了。' : '记住三句话：条件概率是在 $B$ 里数 $A$；倒过来是另一个数；合起来的比例是加权平均。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：知道了以后',
        render(body, ctx) {
          const A = ilStats(IL.all), Y = ilStats(IL.young), O = ilStats(IL.old);
          const pB = 0.2 * DET.tpr + 0.8 * DET.fpr;
          Book.milestone(body, ctx, {
            text: [
              '回到扉页的问题。以色列重症患者里约六成打过疫苗，这是 $P(\\text{接种}\\mid\\text{重症})=' + PR.pctTex(A.shareSick) + '$。判断疫苗要看的是 $P(\\text{重症}\\mid\\text{接种})$ 与 $P(\\text{重症}\\mid\\text{未接种})$：在同一个年龄组里比，保护率是 ' + pct(Y.eff) + '（50 岁以下）和 ' + pct(O.eff) + '（50 岁以上）。疫苗很有用。',
              '再回到被标记的作文。说明书上的 9% 是 $P(\\text{报警}\\mid\\text{人写})$；你关心的是 $P(\\text{人写}\\mid\\text{报警})$。全班两成用 AI 时，后者是 $' + U.fmt(0.8 * DET.fpr, 3) + '/' + U.fmt(pB, 3) + '\\approx' + PR.pctTex(0.8 * DET.fpr / pB) + '$——被标记的作文，多数是人写的。',
              '第五块拼图：**同一块交集，换一个分母，就是另一个数。**',
            ],
            notes: [
              '**条件概率** $P(A\\mid B)=P(A\\cap B)/P(B)$：已知 $B$，样本空间缩小成 $B$，在 $B$ 里按比例算。它满足概率的全部性质。',
              '**乘法公式** $P(A\\cap B)=P(A)P(B\\mid A)$：概率树上沿路径相乘。',
              '**全概率公式** $P(A)=\\sum_i P(B_i)P(A\\mid B_i)$：按划分拆开、加权、相加。',
              '**倒过来是另一个数**：$P(A\\mid B)/P(B\\mid A)=P(A)/P(B)$。溺水者多会游泳、爆款多有某特征、返航飞机的弹孔，都是把条件读反了。',
              '**三门问题与贝特朗的箱子**：已知的结果对某些情形更"有利"，它们的分量就变大；主持人知道车在哪，他的动作带着信息。',
              '**辛普森悖论**：各组都占优，合起来却落后——合起来的比例是加权平均，权重不同。以色列（年龄）、伯克利（院系）、肾结石（结石大小）。',
              '**合取谬误**：$P(A\\cap B)\\le P(A)$，再"像"也不能更可能。',
            ],
            next: '下一章：互不影响。三个检测器都报警，能不能把 9% 乘三次？那要它们"知道一个不影响另一个"——独立。',
            extra(t, fig) { PR.guessPanel(fig, 'v1'); },
          });
        },
      },
    ],
  });
})();
