/* =========================================================
   《偶然》卷三 · 第一章 成功几次（伯努利、二项与超几何）
   ---------------------------------------------------------
   幕表：
    1 glass       叙事              玻璃桥                         （先猜 v3.binomial.glass）
    2 bern        讲解              一脚点球，五脚点球             → 卡 d1-bern、d1-binom
    3 shape       讲解              柱子往哪儿挪、摊多宽           → 卡 d1-shape
      ＋ 长镜头「路径合并成柱」插在 shape 之后（js/v3/films/f1-binomial.js）
    5 hyper       讲解              不放回：超几何分布（2022 年 64 场里抽 10 场）→ 卡 d1-hyper
    6 penalties   讲解              点球大战：五轮之后打平         （先猜 v3.binomial.level）
    7 seat        趣题              站在第几个最划算
    8 xg          应用 · 体育        期望进球 xG
    9 vaccine     应用 · 医学        170 例里只有 8 例
   10 overbook    应用 · 运营        航班超售
   11 condorcet   应用 · 政治学      陪审团定理
   12 mendel      应用 · 遗传学      一个豆荚里的 3 : 1
   13 guessing    趣题              全靠蒙能及格吗                 （先猜 v3.binomial.exam）
   14 tennis      应用 · 体育        网球的一局
   15 binomproof  证明              二项公式；超几何趋于二项（两节）
   16 galton      高观点            钟形从哪里来（回看《瞬息》卷二的钉板与 40–60）
   17 quiz        挑战（3 星）       成功几次 · 练习（六题）
   18 milestone   收获              里程碑：罚进几个
   色彩（卷三）：理论分布 蓝；数据、模拟与猜测 金；事件 / 第一支球队 朱；第二支球队 绿；重心、宽度与极限 紫。
   规格见 ouran/VOLUME3.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P = md => el('p', { html: U.md(md) });
  const tx = s => U.tex(s);
  const pct = (v, d) => PR.pct(v, d);
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（从存档恢复时直接接在猜测框后面，只接一次） */
  function guessThen(parent, ctx, o, reveal) {
    let restored = false;
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, r) => { if (r) restored = true; else more(ctx, parent, reveal(v)); },
    }));
    if (restored) reveal(g.value).forEach(e => parent.appendChild(e));
    return g;
  }
  const SUP = s => String(s).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const sciTxt = (x, d = 1) => { const e = Math.floor(Math.log10(x)); return U.fmt(x / Math.pow(10, e), d, { fixed: true }) + '×10' + SUP(e); };
  /** "约 1/N" 的纯文本写法 */
  function oneIn(p) {
    if (!(p > 0)) return '0';
    if (p >= 0.1) return pct(p, 0);
    const n = 1 / p;
    if (n < 1e4) return '1/' + U.fmt(n, 0);
    if (n < 1e8) return '1/' + U.fmt(n / 1e4, n < 1e5 ? 1 : 0) + ' 万';
    return sciTxt(p);
  }

  /* ---------- 二项、超几何（对数阶乘，n 到几千都稳） ---------- */
  const LF = [0];
  for (let i = 1; i <= 5000; i++) LF[i] = LF[i - 1] + Math.log(i);
  const lC = (n, k) => LF[n] - LF[k] - LF[n - k];
  function bin(n, p, k) {
    if (k < 0 || k > n || k !== Math.floor(k)) return 0;
    if (p <= 0) return k === 0 ? 1 : 0;
    if (p >= 1) return k === n ? 1 : 0;
    return Math.exp(lC(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
  }
  const binPmf = (n, p) => U.range(n + 1).map(k => bin(n, p, k));
  const binCdf = (n, p, k) => { let s = 0; for (let i = 0; i <= Math.min(k, n); i++) s += bin(n, p, i); return s; };
  const binTail = (n, p, k) => { let s = 0; for (let i = Math.max(0, k); i <= n; i++) s += bin(n, p, i); return s; };   // P(X ≥ k)
  function hyp(N, K, n, k) {
    if (k < 0 || k > n || k > K || n - k > N - K) return 0;
    return Math.exp(lC(K, k) + lC(N - K, n - k) - lC(N, n));
  }
  /** 两队各罚 5 脚，五轮之后打平的概率 */
  const tie5 = (p1, p2) => { let s = 0; for (let k = 0; k <= 5; k++) s += bin(5, p1, k) * bin(5, p2 == null ? p1 : p2, k); return s; };
  /** 泊松二项：n 次独立试验、各自成功概率 ps[i] */
  function poisBin(ps) {
    let d = [1];
    ps.forEach(q => { const e = new Array(d.length + 1).fill(0); d.forEach((v, k) => { e[k] += v * (1 - q); e[k + 1] += v * q; }); d = e; });
    return d;
  }

  /* ---------- 2022 年的数据（实时算） ---------- */
  const WC = PR3.WC2022;
  const ZH = { Japan: '日本', Croatia: '克罗地亚', Morocco: '摩洛哥', Spain: '西班牙', Brazil: '巴西', Netherlands: '荷兰', Argentina: '阿根廷', France: '法国' };
  const zh = s => ZH[s] || s;
  const SHOOT = WC.filter(m => m.pens);
  const PEN_IN = SHOOT.reduce((s, m) => s + m.pens[0] + m.pens[2], 0);
  const PEN_ALL = SHOOT.reduce((s, m) => s + m.pens[1] + m.pens[3], 0);
  const P22 = PEN_IN / PEN_ALL;
  const DRAWS = WC.filter(m => m.x === m.y).length;   // 90 分钟打平的场数
  const NM = WC.length;

  /* ---------- 玻璃桥 ---------- */
  const NP = 16, NG = 18;
  /** 活下来 s 人的概率（s = 0..16）：掉下去的人数 = min(16, B(18, 1/2)) */
  const survDist = (np = NP, ng = NG) => U.range(np + 1).map(s => (s === 0 ? binTail(ng, 0.5, np) : bin(ng, 0.5, np - s)));
  const EXP_SURV = survDist().reduce((a, v, s) => a + v * s, 0);

  /** 柱状图的画布：横轴整数、纵轴百分数 */
  function barPlot(parent, o) {
    return new Plot(parent, {
      xmin: o.xmin != null ? o.xmin : -0.8, xmax: o.xmax, ymin: -0.07 * o.ymax, ymax: o.ymax, height: o.height || 260,
      xstep: o.xstep || 1, ystep: o.ystep, minor: false, xlabel: o.xlabel || '', ylabel: '',
      xfmt: o.xfmt || (x => String(Math.round(x))), yfmt: o.yfmt || (y => pct(y)), draw: o.draw,
    });
  }
  const niceX = span => (span <= 14 ? 1 : span <= 30 ? 2 : span <= 70 ? 5 : span <= 160 ? 10 : 20);
  function fitBars(p, x0, x1, ymax) { p.o.xstep = niceX(x1 - x0); p.o.ystep = null; p.setView(x0, x1, -0.07 * ymax, ymax); }

  Book.card({ id: 'd1-bern', chapter: 'binomial', name: '伯努利分布', formula: 'P(X=1)=p,\\quad P(X=0)=1-p', desc: '只有"成"与"不成"两种结局的一次试验，把成记作 1、不成记作 0。一脚点球、一次猜、一粒种子是不是皱粒，都是伯努利试验。' });
  Book.card({ id: 'd1-binom', chapter: 'binomial', name: '二项分布', formula: 'P(X=k)=\\binom nk p^k(1-p)^{n-k}', desc: '$n$ 次独立的伯努利试验、每次成功的概率都是 $p$，成功的次数 $X\\sim B(n,p)$。$\\binom nk$ 数排法，独立让每种排法的概率相乘；$n+1$ 根柱子加起来是 $(p+1-p)^n=1$。' });
  Book.card({ id: 'd1-hyper', chapter: 'binomial', name: '超几何分布', formula: 'P(X=k)=\\frac{\\binom Kk\\binom{N-K}{n-k}}{\\binom Nn}', desc: '$N$ 个里有 $K$ 个"成功"，**不放回**地抽 $n$ 个。重心与二项一样是 $nK/N$，宽度乘上 $\\sqrt{(N-n)/(N-1)}$。总体很大、抽得很少时，它趋于 $B(n,K/N)$。' });
  Book.card({ id: 'd1-shape', chapter: 'binomial', name: '二项分布的形状', formula: '\\text{重心 } np,\\qquad \\text{宽度 } \\sqrt{np(1-p)}', desc: '最高的柱子在 $\\lfloor(n+1)p\\rfloor$ 附近；$p=\\tfrac12$ 时左右对称，$p$ 小时右边拖尾；$n$ 一大，柱状图像一座钟。重心与宽度的来历，卷四讲期望与方差时证明。' });

  if (!document.getElementById('css-o1-binomial')) {
    document.head.appendChild(el('style', { id: 'css-o1-binomial', text: [
      '.b1-q .num-input { margin: .2em 0 .4em; }',
      '.b1-tbl .w-table td, .b1-tbl .w-table th { padding: 2px 8px; font-size: 13px; }',
    ].join('\n') }));
  }

  Book.chapter({
    id: "binomial",
    title: "成功几次",
    subtitle: "伯努利、二项与超几何",
    blurb: "做 n 次、每次成功的概率都是 p：一共成功几次？",
    question: "《鱿鱼游戏》的玻璃桥：16 个人依次过 18 对玻璃。**平均能活下来几个人？**",
    outro: "二项分布数的是\"成功几次\"。下一章，我们换一个问题：要等多少次，才第一次成功？",
    scenes: [
      /* ================= 1 叙事：玻璃桥 ================= */
      {
        id: 'glass', kind: 'story', title: '玻璃桥',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const SD = survDist();
          U.paras(text, [
            '2021 年的韩国剧集《鱿鱼游戏》里有一关"玻璃桥"：16 名参赛者按号码依次过桥，桥面是 18 对并排的玻璃板。每一对里，一块是钢化玻璃、站得住人；另一块一踩就碎。',
            '走在最前面的人只能猜。猜错了，他掉下去，后面的人就知道这一对该踩哪一块；猜对了，大家跟上一步，他接着猜下一对。',
            '剧情里另有插曲。这里只看最简单的模型：每一对都是五五开的一猜，各次互不相干。',
          ]);
          guessThen(text, ctx, {
            id: 'v3.binomial.glass',
            label: '16 个人里，**平均**能活下来几个？',
            min: 0, max: 16, step: 0.5, value: 4, fmt: v => U.fmt(v, 1) + ' 人', truth: EXP_SURV,
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '平均活下来 **' + U.fmt(EXP_SURV, 4) + '** 人——几乎正好是 7。' + (Math.abs(v - 7) <= 1 ? '你猜得很准。' : '你猜的' + (v < 7 ? '偏少' : '偏多') + '了。') }),
            P('道理只有一句：每一对玻璃**最多**要一条命，要不要全看那一猜，概率 $\\tfrac12$。18 对玻璃平均掉下 9 个人，$16-9=7$。多出来的 0.0001，来自"掉下去的人数不会超过 16"这个上限。'),
            P('剧里只有 3 人走到对岸。按这个模型，活下来恰好 3 人的概率是 ' + pct(SD[3], 1) + '，不超过 3 人是 ' + pct(SD[0] + SD[1] + SD[2] + SD[3], 1) + '：少见，但谈不上离谱。'),
          ]);
          U.paras(text, [
            '"掉下去几个人"是在数**成功几次**（这里的"成功"是猜错）：18 次独立的试验，每次的概率都是 $\\tfrac12$。这一章的主角**二项分布**，专门回答这类问题。',
          ]);

          let seed = 2021, r = PR.rng(seed), run = null, shown = 0, total = 0, sumS = 0;
          const cnt = new Array(NP + 1).fill(0);
          function oneRun(rr) {
            const safe = [], fell = []; let d = 0, stop = NG;
            for (let j = 0; j < NG; j++) {
              if (d >= NP) { stop = j; break; }
              safe.push(rr() < 0.5 ? 0 : 1);
              const wrong = rr() < 0.5;
              fell.push(wrong); if (wrong) d++;
            }
            return { safe, fell, deaths: d, surv: NP - d, stop };
          }
          const HX = s => 0.06 + s * (0.9 / NP), HB = 0.1, HS = 0.36 / 0.2;
          const F = W.figure(fig, { title: '16 个人，18 对玻璃', legend: [['blue', '理论'], ['gold', '模拟'], ['accent', '踩碎']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, axes: false, grid: false,
            draw(p) {
              const c = C(), cw = 0.82 / NG;
              /* 桥 */
              p.rect(0.015, 0.66, 0.1, 0.26, { fill: Theme.a('ink2', 0.12), stroke: false });
              p.rect(0.965, 0.66, 0.03, 0.26, { fill: Theme.a('ink2', 0.12), stroke: false });
              const k = run ? Math.min(run.stop, shown) : 0;
              for (let j = 0; j < NG; j++) {
                const x = 0.135 + j * cw;
                for (let side = 0; side < 2; side++) {
                  const y = side ? 0.8 : 0.69;
                  const known = run && j < k, isSafe = known && run.safe[j] === side, broke = known && run.fell[j] && run.safe[j] !== side;
                  if (broke) p.rect(x, y, cw * 0.82, 0.09, { color: c.accent, width: 1.4, dash: [3, 3], glow: false });
                  else p.rect(x, y, cw * 0.82, 0.09, { fill: isSafe ? Theme.a('blue', 0.55) : Theme.a('ink2', 0.08), color: Theme.a('ink2', 0.35), width: 1, glow: false });
                }
                if (run && j < k && run.fell[j]) p.dot(x + cw * 0.41, 0.63, { r: 3, color: c.accent, ring: 0, glow: false });
              }
              if (run) {
                const j = Math.min(Math.floor(k), NG - 1), x = k >= NG ? 0.98 : 0.135 + j * cw + cw * 0.41;
                if (run.surv > 0 || k < run.stop) p.dot(x, run.safe[j] != null ? (run.safe[j] ? 0.845 : 0.735) : 0.79, { r: 5, color: c.gold });
                const dNow = run.fell.slice(0, Math.floor(k)).filter(Boolean).length;
                p.label('已掉下 ' + dNow + ' 人　还剩 ' + (NP - dNow) + ' 人', 0.015, 0.96, { size: 12, mono: true, color: c.ink2 });
              } else p.label('按"走 1 次"', 0.015, 0.96, { size: 12, color: c.muted });
              /* 活下来几人：理论与频率 */
              p.label('活下来的人数', 0.015, 0.52, { size: 11, color: c.muted });
              const w = 0.9 / NP * 0.7;
              for (let s = 0; s <= NP; s++) {
                const x = HX(s);
                if (total) { const h = Math.min(0.44, cnt[s] / total * HS); if (h > 0) p.rect(x - w / 2, HB, w, h, { fill: Theme.a('gold', 0.78), stroke: false }); }
                p.rect(x - w / 2, HB, w, SD[s] * HS, { fill: Theme.a('blue', total ? 0.06 : 0.22), color: c.blue, width: 1.4, glow: false });
                if (s % 2 === 0) p.label(String(s), x, HB - 0.045, { size: 10.5, num: true, color: c.muted, align: 'center' });
              }
              p.seg(0.03, HB, 0.98, HB, { color: c.axis, width: 1, glow: false });
              p.seg(HX(EXP_SURV), HB, HX(EXP_SURV), HB + 0.4, { color: c.violet, width: 1.4, dash: [4, 4], glow: false });
              p.label('平均 7', HX(EXP_SURV), HB + 0.42, { size: 11, color: c.violet, align: 'center' });
            },
          });
          U.loop(dt => { if (run && shown < run.stop) { shown = Math.min(run.stop, shown + dt * 6); p.request(); } });
          PR.simPanel(F.controls, {
            verb: '走', steps: [1, 100, 10000],
            onStep: m => {
              for (let t = 0; t < m; t++) { const R = oneRun(r); cnt[R.surv]++; sumS += R.surv; total++; if (t === m - 1) { run = R; shown = m === 1 ? 0 : NG; } }
              upd();
            },
            onReset: () => { seed = PR.seed(); r = PR.rng(seed); run = null; total = 0; sumS = 0; cnt.fill(0); upd(); },
          });
          F.setCaption('上：最近一趟。每一对玻璃只要猜一次；猜错的那块碎掉（朱色虚框）。下：很多趟之后，活下来人数的频率（金）与理论（蓝）。');
          const ro = W.readouts(fig);
          const rL = W.readout('这一趟活下来', { parent: ro, color: 'gold' });
          const rN = W.readout('走了几趟', { parent: ro });
          const rM = W.readout('平均活下来', { parent: ro, color: 'gold' });
          function upd() {
            rL.set(run ? run.surv + ' 人' : '—'); rN.set(PR.big(total)); rM.set(total ? U.fmt(sumS / total, 2) + ' 人' : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：伯努利与二项 ================= */
      {
        id: 'bern', kind: 'lesson', title: '一脚点球，五脚点球',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '一脚点球只有两种结局：进，或者不进。把"进"记成 1、"不进"记成 0，结果就成了一个数——最简单的随机变量。' });
          U.paras(text, [
            '2022 年世界杯的 ' + SHOOT.length + ' 场点球大战一共罚了 ' + PEN_ALL + ' 脚，罚进 ' + PEN_IN + ' 脚，命中率 ' + pct(P22, 1) + '（由维基百科各场比赛页面整理的数据实时算出）。把一脚点球看成一次试验：罚进的概率是 $\\cP{p}$，罚丢是 $1-p$。',
          ]);
          W.keybox(text, {
            title: '伯努利分布',
            tex: 'X=\\begin{cases}1,&\\text{概率 }\\cP{p}\\\\0,&\\text{概率 }1-\\cP{p}\\end{cases}',
            note: '只有两种结局的一次试验叫**伯努利试验**，名字来自雅各布·伯努利的《猜度术》（1713 年出版）。$X$ 就是卷二第六章的示性变量 $\\mathbf 1_A$。',
          });
          U.paras(text, [
            '一队先罚五脚，罚进的个数 $\\cS{S}=X_1+X_2+\\cdots+X_5$：五个 0 或 1 加起来。只要各脚**互不影响**、命中率**都是** $p$，$S$ 的分布就叫**二项分布** $B(5,p)$。',
          ]);
          W.keybox(text, {
            title: '二项分布 $B(n,p)$',
            tex: 'P(\\cS{S}=k)=\\binom nk\\,\\cP{p}^k(1-\\cP{p})^{n-k},\\qquad k=0,1,\\ldots,n',
            note: '卷一第六章推过这个式子：$\\binom nk$ 数"哪 $k$ 脚进"的排法，独立让每种排法的概率相乘。这一章把它当作一个**分布**来看：$n+1$ 根柱子，加起来是 1。',
          });
          W.numInput(text, {
            label: '五脚里恰好进 3 脚，有几种排法？', answer: 10, tol: 1e-6, placeholder: '一个整数',
            okText: U.md('✓ $\\binom53=10$：进进进丢丢、进进丢进丢……'), noText: () => U.md('✗ 从 5 脚里挑出进的 3 脚：$\\binom53$'),
            onResult: ok => { if (ok) ctx.award('d1-binom'); },
          });
          U.paras(text, [
            '右图一组一组地罚：金色是罚进个数的频率，蓝色轮廓是 $B(5,p)$。拖动 $p$ 看柱子怎么挪。',
          ]);

          let pp = Math.round(P22 * 100) / 100, seed = 2022, r = PR.rng(seed), last = null, total = 0;
          const cnt = new Array(6).fill(0);
          const ymaxOf = () => Math.max(0.3, Math.max(...binPmf(5, pp)) * 1.75);
          const F = W.figure(fig, { title: '一队罚五脚，进几个', legend: [['blue', '$B(5,p)$'], ['gold', '模拟的频率']] });
          const pl = barPlot(F.body, {
            xmax: 5.8, ymax: ymaxOf(), height: 300,
            draw(q) {
              const c = C(), xs = U.range(6);
              PR.bars(q, { xs, theory: binPmf(5, pp), sample: total ? cnt.map(v => Math.min(q.v.ymax * 0.6, v / total)) : null, highlight: k => last && k === last.k });
              // 最近一组：五个球
              q.px(g => {
                const R = 9, gap = 26, x0 = q.W / 2 - 2 * gap;
                for (let i = 0; i < 5; i++) {
                  const x = x0 + i * gap, y = 22;
                  g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2);
                  if (last && last.kicks[i]) { g.fillStyle = c.gold; g.fill(); }
                  else { g.strokeStyle = last ? c.accent : Theme.a('ink2', 0.4); g.lineWidth = 1.6; g.stroke(); }
                }
              });
              q.labelPx(last ? '这一组：进 ' + last.k + ' 个' : '按"罚 1 组"', q.W / 2 + 74, 22, { size: 12, mono: true, color: last ? c.gold : c.muted });
            },
          });
          const sP = W.slider({ label: '命中率 $p$', min: 0.05, max: 0.95, step: 0.01, value: pp, color: 'blue', fmt: v => f2(v), onInput: v => { pp = v; reset(); } });
          F.controls.append(sP);
          PR.simPanel(F.controls, {
            verb: '罚', steps: [1, 10, 100, 10000],
            onStep: m => {
              for (let t = 0; t < m; t++) { const kicks = U.range(5).map(() => r() < pp); const k = kicks.filter(Boolean).length; cnt[k]++; total++; last = { kicks, k }; }
              ctx.award('d1-bern'); if (total >= 100) ctx.award('d1-binom');
              upd();
            },
            onReset: () => { seed = PR.seed(); r = PR.rng(seed); reset(); },
          });
          F.setCaption('一组 = 五脚点球，每脚以概率 $p$ 罚进、互不影响。"罚" 1 组、10 组……看频率长进轮廓。');
          const ro = W.readouts(fig);
          const r5 = W.readout('五脚全进 $p^5$', { parent: ro, color: 'blue' });
          const r0 = W.readout('一脚不进 $(1-p)^5$', { parent: ro, color: 'blue' });
          const rT = W.readout('已罚', { parent: ro, color: 'gold' });
          function reset() { cnt.fill(0); total = 0; last = null; fitBars(pl, -0.8, 5.8, ymaxOf()); upd(); }
          function upd() { r5.set(pct(Math.pow(pp, 5), 1)); r0.set(pct(Math.pow(1 - pp, 5), 1)); rT.set(PR.big(total) + ' 组'); pl.request(); }
          upd();
        },
      },

      /* ================= 3 讲解：形状 ================= */
      {
        id: 'shape', kind: 'lesson', title: '柱子往哪儿挪、摊多宽',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '$n$ 与 $p$ 一变，柱状图就挪动、变形。要描述它，用不着记住 $n+1$ 根柱子：两个数就够——重心在哪、摊得多宽。' });
          U.paras(text, [
            '玻璃桥是 $B(18,\\tfrac12)$：柱子左右对称，最高的一根在 9。点球是 $B(5,0.63)$：柱子偏右，最高的在 3。右图两个滑块随便拖，留意{e|紫色}的竖线和色带。',
          ]);
          W.keybox(text, {
            title: '形状由两个数决定',
            tex: '\\text{重心}=\\cE{np},\\qquad \\text{宽度}=\\cE{\\sqrt{np(1-p)}}',
            note: '最高的柱子在 $\\lfloor (n+1)p\\rfloor$（$(n+1)p$ 恰为整数时，它和左边那根一样高）。为什么恰好是这两个数，卷四讲期望与方差时证明；这里先用眼睛看。',
          });
          U.paras(text, [
            '三条规律：$p=\\tfrac12$ 时左右对称；$p$ 很小时，柱子挤在 0 附近、向右拖一条尾巴（第三章的泊松分布就住在这里）；$n$ 一大，不论 $p$ 是多少，柱状图都越来越像**一座钟**（第五章）。',
            '宽度只按 $\\sqrt n$ 增长，比 $n$ 慢得多：抛 100 枚硬币，重心 50、宽度只有 5。这就是"抛得越多，正面的**比例**越稳"的来由。',
          ]);
          W.quiz(text, {
            q: '玻璃桥 $B(18,\\tfrac12)$：掉下去人数的宽度大约是多少？',
            options: ['$\\sqrt{4.5}\\approx2.1$', '$4.5$', '$9$', '$\\sqrt{9}=3$'], answer: 0, cols: 2,
            explain: '$18\\times\\tfrac14=4.5$，开方约 2.1：掉下去的人数多半在 $9\\pm2$ 之间。',
            onResult: () => ctx.award('d1-shape'),
          });

          let n = 18, pp = 0.5;
          const F = W.figure(fig, { title: '$B(n,p)$ 的柱状图', legend: [['blue', '$P(X=k)$'], ['violet', '重心 ± 宽度'], ['accent', '最高的柱']] });
          const ymaxOf = () => Math.max(...binPmf(n, pp)) * 1.22 + 0.01;
          const pl = barPlot(F.body, {
            xmax: n + 0.8, ymax: ymaxOf(), height: 300,
            draw(q) {
              const c = C(), mu = n * pp, sd = Math.sqrt(n * pp * (1 - pp));
              q.rect(mu - sd, 0, 2 * sd, q.v.ymax * 0.94, { fill: Theme.a('violet', 0.12), stroke: false });
              const xs = U.range(n + 1), mode = Math.min(n, Math.floor((n + 1) * pp));
              PR.bars(q, { xs, theory: binPmf(n, pp), w: n > 40 ? 0.8 : 0.7, highlight: k => k === mode });
              q.seg(mu, 0, mu, q.v.ymax * 0.94, { color: c.violet, width: 2 });
              q.label('np', mu, q.v.ymax * 0.94, { size: 13, math: true, color: c.violet, align: 'center', dy: -2 });
            },
          });
          function refit() { fitBars(pl, -0.8, n + 0.8, ymaxOf()); upd(); }
          const sN = W.slider({ label: '$n$', min: 1, max: 100, step: 1, value: n, onInput: v => { n = Math.round(v); refit(); }, onChange: () => ctx.award('d1-shape') });
          const sP = W.slider({ label: '$p$', min: 0.01, max: 0.99, step: 0.01, value: pp, color: 'blue', fmt: v => f2(v), onInput: v => { pp = v; refit(); }, onChange: () => ctx.award('d1-shape') });
          F.controls.append(sN, sP);
          F.setCaption('紫线是重心 $np$，紫色带是"重心 ± 宽度"。朱框是最高的那根柱子。');
          const ro = W.readouts(fig);
          const rM = W.readout('重心 $np$', { parent: ro, color: 'violet' });
          const rS = W.readout('宽度 $\\sqrt{np(1-p)}$', { parent: ro, color: 'violet' });
          const rK = W.readout('最高的柱', { parent: ro, color: 'accent' });
          const rIn = W.readout('落在色带里', { parent: ro, color: 'blue' });
          function upd() {
            const mu = n * pp, sd = Math.sqrt(n * pp * (1 - pp)), mode = Math.min(n, Math.floor((n + 1) * pp));
            let inb = 0; for (let k = 0; k <= n; k++) if (Math.abs(k - mu) <= sd + 1e-9) inb += bin(n, pp, k);
            rM.set(U.fmt(mu, 2)); rS.set(f2(sd)); rK.set(tx('k=' + mode)); rIn.set(pct(inb, 0));
            pl.request();
          }
          refit();
        },
      },

      /* ================= 5 讲解：超几何 ================= */
      {
        id: 'hyper', kind: 'lesson', title: '不放回：超几何分布',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '从一个有限的总体里抽，抽走一个就少一个：后面每一次的"成功率"都跟着变，各次也不再独立。这时二项分布只是近似。' });
          const n0 = 10;
          U.paras(text, [
            '2022 年世界杯 ' + NM + ' 场比赛里，90 分钟打平的有 ' + DRAWS + ' 场（数据整理自维基百科各小组与淘汰赛页面，页面上实时数出）。从中随手挑 ' + n0 + ' 场**不同的**比赛重看，里面有几场平局？',
            '第一场是平局的概率是 $' + PR.texFrac(DRAWS, NM) + '$。可如果第一场抽到了平局，第二场就只剩 ' + (DRAWS - 1) + '/' + (NM - 1) + '：概率变了，两次也不独立了。',
          ]);
          W.keybox(text, {
            title: '超几何分布',
            tex: 'P(\\cS{X}=k)=\\frac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}',
            note: '$N$ 个里有 $K$ 个"成功"，不放回地抽 $n$ 个。卷一第三章的抽检（100 件里 5 件次品，抽 10 件）用的就是它。',
          });
          U.paras(text, [
            '如果是**放回**地抽——看完一场放回去，下次还可能再抽到它——每次抽到平局的概率始终是 $' + PR.texFrac(DRAWS, NM) + '$，平局数就是 $B(' + n0 + ',' + PR.texFrac(DRAWS, NM) + ')$。',
            '两者的重心一样，都是 $n\\cdot\\tfrac KN$；不放回的宽度小一些，要乘上 $\\sqrt{\\tfrac{N-n}{N-1}}$：抽走的越多，剩下的越"确定"。极端情形：64 场全抽，平局数一定是 ' + DRAWS + '，一点也不随机。',
            '右图的第一个滑块把总体放大：把 $m$ 届"一模一样"的世界杯放在一起（$64m$ 场里 $' + DRAWS + 'm$ 场平局），再抽 ' + n0 + ' 场。$m$ 越大，抽走几场对剩下的影响越小，超几何就越贴近二项——证明在本章的证明幕。',
          ]);

          let m = 1, n = n0, seed = 64, r = PR.rng(seed), total = 0, last = null;
          let cnt = new Array(65).fill(0);
          const NN = () => NM * m, KK = () => DRAWS * m;
          const top = () => Math.min(n, KK());
          const ymaxOf = () => { let mx = 0; for (let k = 0; k <= top(); k++) mx = Math.max(mx, hyp(NN(), KK(), n, k), bin(n, KK() / NN(), k)); return mx * 1.2 + 0.01; };
          const F = W.figure(fig, { title: '抽 $n$ 场，有几场平局', legend: [['blue', '超几何（不放回）'], ['ink2', '二项（放回）', 'dash'], ['gold', '模拟']] });
          const pl = barPlot(F.body, {
            xmax: n + 0.8, ymax: ymaxOf(), height: 280,
            draw(q) {
              const c = C(), xs = U.range(n + 1);
              PR.bars(q, { xs, theory: xs.map(k => hyp(NN(), KK(), n, k)), sample: total ? xs.map(k => cnt[k] / total) : null, highlight: k => last != null && k === last });
              xs.forEach(k => { const b = bin(n, KK() / NN(), k); q.seg(k - 0.42, b, k + 0.42, b, { color: c.ink2, width: 2, dash: [4, 3], glow: false }); });
            },
          });
          function reset() { cnt = new Array(65).fill(0); total = 0; last = null; fitBars(pl, -0.8, n + 0.8, ymaxOf()); upd(); }
          const MS = [1, 2, 4, 8, 16, 64, 256];
          const sM = W.slider({ label: '放大 $m$ 倍', min: 0, max: MS.length - 1, step: 1, value: 0, fmt: v => '×' + MS[Math.round(v)], color: 'blue', onInput: v => { m = MS[Math.round(v)]; reset(); }, onChange: () => ctx.award('d1-hyper') });
          const sn = W.slider({ label: '抽 $n$ 场', min: 1, max: 40, step: 1, value: n, color: 'gold', onInput: v => { n = Math.round(v); reset(); } });
          F.controls.append(sM, sn);
          PR.simPanel(F.controls, {
            verb: '抽', steps: [1, 100, 10000],
            onStep: t => {
              for (let s = 0; s < t; s++) { let x = 0, bad = KK(), all = NN(); for (let i = 0; i < n; i++) { if (r.int(all) < bad) { x++; bad--; } all--; } cnt[x]++; total++; last = x; }
              ctx.award('d1-hyper'); upd();
            },
            onReset: () => { seed = PR.seed(); r = PR.rng(seed); reset(); },
          });
          F.setCaption('蓝色轮廓：不放回（超几何）；虚线：放回（二项）。金色：按不放回实际抽出的频率。');
          const ro = W.readouts(fig);
          const rH = W.readout('一场平局也没有：不放回', { parent: ro, color: 'blue' });
          const rB = W.readout('放回', { parent: ro, color: 'ink2' });
          const rW = W.readout('宽度之比', { parent: ro, color: 'violet' });
          const rT = W.readout('已抽', { parent: ro, color: 'gold' });
          function upd() {
            rH.set(pct(hyp(NN(), KK(), n, 0), 1)); rB.set(pct(bin(n, KK() / NN(), 0), 1));
            rW.set(f3(Math.sqrt((NN() - n) / (NN() - 1)))); rT.set(PR.big(total) + ' 次');
            pl.request();
          }
          reset();
        },
      },

      /* ================= 6 讲解：点球大战 ================= */
      {
        id: 'penalties', kind: 'lesson', title: '点球大战：五轮之后',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '点球大战先各罚五脚；五脚之后还平，就进入"突然死亡"。这种加赛有多常见？会算 $B(5,p)$，就能回答。' });
          const T70 = tie5(0.7);
          guessThen(text, ctx, {
            id: 'v3.binomial.level',
            label: '设每一脚的命中率都是 70%。两队各罚五脚之后**打平**的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => pct(v), truth: T70,
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '五轮之后打平的概率是 **' + pct(T70, 1) + '**——大约四场点球大战里就有一场要踢突然死亡。' + (Math.abs(v - T70) < 0.06 ? '你猜得很准。' : '你猜的' + (v < T70 ? '偏低' : '偏高') + '了。') }),
          ]);
          U.paras(text, [
            '两队的进球数 $\\cA{X}$、$\\cB{Y}$ 都是 $B(5,p)$，而且互不影响。两队都进 $k$ 个的概率是 $P(X=k)\\,P(Y=k)$；$k$ 从 0 到 5 加起来：',
            '$$P(\\text{五轮后打平})=\\sum_{k=0}^{5}P(\\cA{X}=k)\\,P(\\cB{Y}=k)=\\sum_{k=0}^{5}\\Big[\\binom5k p^k(1-p)^{5-k}\\Big]^2.$$',
            '真实比赛里，一方已经追不上时会提前结束。可那不改变胜负，也不改变"五轮后是否打平"——就当它踢满了五轮。右图是两队进球数的联合表，{e|紫框}的对角线就是打平。',
            '**2022 年的五场**（数据整理自维基百科淘汰赛页面）：',
          ]);
          const tb = el('div', { class: 'b1-tbl' });
          const T = W.table(tb, ['比赛', '比分', '罚进 / 罚']);
          T.rows(SHOOT.map(m => [zh(m.a) + '—' + zh(m.b), m.pens[0] + ' : ' + m.pens[2], (m.pens[0] + m.pens[2]) + ' / ' + (m.pens[1] + m.pens[3])]).concat([['合计', '', PEN_IN + ' / ' + PEN_ALL]]));
          text.appendChild(tb);
          const nTie = SHOOT.filter(m => m.pens[1] > 5 || m.pens[3] > 5).length;
          const fin = SHOOT.find(m => m.stage === 'Final');
          U.paras(text, [
            '合计命中率 ' + pct(P22, 1) + '。按这个命中率，五轮后打平的概率是 ' + pct(tie5(P22), 1) + '；按世界杯历史上大约七成，约 ' + pct(T70, 0) + '。这五场里，' + (nTie ? '有 ' + nTie + ' 场' : '一场也没有') + '踢进突然死亡——五个样本太少，说明不了什么。',
            '决赛：' + zh(fin.a) + ' ' + fin.pens[1] + ' 罚 ' + fin.pens[0] + ' 中，' + zh(fin.b) + ' ' + fin.pens[3] + ' 罚 ' + fin.pens[2] + ' 中，' + fin.pens[0] + ' : ' + fin.pens[2] + '。终章会把五轮和突然死亡合起来，算两队各自的胜率。',
          ]);

          let p1 = Math.round(P22 * 100) / 100, p2 = p1;
          const F = W.figure(fig, { title: '两队五轮后的进球数', legend: [['accent', '第一队（行）'], ['green', '第二队（列）'], ['violet', '打平']] });
          const pl = new Plot(F.body, {
            xmin: -0.95, xmax: 6.15, ymin: -0.95, ymax: 6.3, height: 330, equal: true, axes: false, grid: false,
            draw(q) {
              const c = C(), a = binPmf(5, p1), b = binPmf(5, p2);
              PR3.matrix(q, a.map(x => b.map(y => x * y)), { n: 6 });
              q.label('第一队罚进', -0.75, 6.12, { size: 11, color: c.accent });
              q.label('第二队罚进 →', 6.1, -0.72, { size: 11, color: c.green, align: 'right' });
            },
          });
          const s1 = W.slider({ label: '第一队命中率', min: 0.3, max: 0.95, step: 0.01, value: p1, color: 'accent', fmt: v => pct(v, 0), onInput: v => { p1 = v; upd(); } });
          const s2 = W.slider({ label: '第二队命中率', min: 0.3, max: 0.95, step: 0.01, value: p2, color: 'green', fmt: v => pct(v, 0), onInput: v => { p2 = v; upd(); } });
          F.controls.append(s1, s2);
          F.setCaption('第 $i$ 行第 $j$ 列：第一队进 $i$ 个、第二队进 $j$ 个的概率 $=P(X=i)P(Y=j)$。对角线上的格子加起来就是打平。');
          const ro = W.readouts(fig);
          const rT = W.readout('五轮后打平', { parent: ro, color: 'violet' });
          const rA = W.readout('第一队五轮内赢', { parent: ro, color: 'accent' });
          const rB = W.readout('第二队五轮内赢', { parent: ro, color: 'green' });
          function upd() {
            const a = binPmf(5, p1), b = binPmf(5, p2);
            let w = 0, l = 0; a.forEach((x, i) => b.forEach((y, j) => { if (i > j) w += x * y; else if (i < j) l += x * y; }));
            rT.set(pct(tie5(p1, p2), 1)); rA.set(pct(w, 1)); rB.set(pct(l, 1));
            pl.request();
          }
          upd();
        },
      },

      /* ================= 7 趣题：站在第几个 ================= */
      {
        id: 'seat', kind: 'puzzle', title: '站在第几个最划算',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到玻璃桥。剧中参赛者先挑了号码，进场后才知道号码就是过桥的顺序。排在第 $k$ 个，活下来的机会有多大？',
            '第 $k$ 个人能走到对岸，当且仅当前面掉下去的人**少于** $k$ 个——也就是 18 次猜里，猜错的次数不超过 $k-1$：',
            '$$P(\\text{第 }k\\text{ 个活下来})=P\\big(\\cS{X}\\le k-1\\big),\\qquad X\\sim B(18,\\tfrac12).$$',
            '这是二项分布的**分布函数**（卷二第六章）在 $k-1$ 处的值。右图把 16 个位置排开。',
          ]);
          let ng = NG, k = 8;
          const firstHalf = (g = ng) => { for (let j = 1; j <= NP; j++) if (binCdf(g, 0.5, j - 1) > 0.5) return j; return null; };
          const H18 = firstHalf(NG);
          W.numInput(text, {
            label: '第几号是第一个"活下来的机会超过一半"的位置？', answer: H18, tol: 1e-6, placeholder: '1 到 16',
            okText: U.md('✓ 第 ' + H18 + ' 号：$P(X\\le' + (H18 - 1) + ')\\approx' + pct(binCdf(NG, 0.5, H18 - 1), 1).replace('%', '\\%') + '$'), noText: () => U.md('✗ 找第一个使 $P(X\\le k-1)>\\tfrac12$ 的 $k$；$B(18,\\tfrac12)$ 的重心在 9'),
          });
          U.paras(text, [
            '前几个位置几乎必死：第 1 号要 18 次全猜对，概率 $2^{-18}$，约 26 万分之一；第 16 号几乎稳活，' + pct(binCdf(NG, 0.5, 15), 2) + '。中间一段陡得很：从第 7 号到第 13 号，机会从 ' + pct(binCdf(NG, 0.5, 6), 0) + ' 涨到 ' + pct(binCdf(NG, 0.5, 12), 0) + '。',
            '把玻璃的对数改一改：对数越多，整条曲线越往右挪——每多一对玻璃，平均多掉半个人。',
          ]);
          const F = W.figure(fig, { title: '第 $k$ 个人活下来的概率', legend: [['blue', '$P(X\\le k-1)$'], ['accent', '你选的位置']] });
          const pl = new Plot(F.body, {
            xmin: 0.2, xmax: 16.8, ymin: -0.08, ymax: 1.1, height: 290, xstep: 1, ystep: 0.25, minor: false, xlabel: 'k', ylabel: '',
            xfmt: x => (x % 3 === 1 ? String(x) : ''), yfmt: y => pct(y),
            draw(q) {
              const c = C();
              q.hline(0.5, { color: Theme.a('ink2', 0.4) });
              for (let j = 1; j <= NP; j++) {
                const v = binCdf(ng, 0.5, j - 1);
                q.rect(j - 0.35, 0, 0.7, v, { fill: Theme.a(j === k ? 'accent' : 'blue', j === k ? 0.5 : 0.22), color: j === k ? c.accent : c.blue, width: 1.4, glow: false });
              }
            },
          });
          pl.handle({ get: () => [k, binCdf(ng, 0.5, k - 1)], color: 'accent', set: x => { k = U.clamp(Math.round(x), 1, NP); upd(); } });
          const sK = W.slider({ label: '位置 $k$', min: 1, max: NP, step: 1, value: k, color: 'accent', onInput: v => { k = Math.round(v); upd(); } });
          const sG = W.slider({ label: '玻璃对数', min: 8, max: 30, step: 1, value: ng, color: 'blue', onInput: v => { ng = Math.round(v); upd(); } });
          F.controls.append(sK, sG);
          F.setCaption('拖朱点或滑块选位置。虚线是一半。');
          const ro = W.readouts(fig);
          const rP = W.readout('这个位置活下来', { parent: ro, color: 'accent' });
          const rH = W.readout('第一个过半的位置', { parent: ro, color: 'blue' });
          const rE = W.readout('平均活下来', { parent: ro, color: 'violet' });
          function upd() {
            sK.value = k;
            const sd = survDist(NP, ng);
            rP.set(pct(binCdf(ng, 0.5, k - 1), 1)); const h = firstHalf(); rH.set(h ? '第 ' + h + ' 号' : '没有');
            rE.set(U.fmt(sd.reduce((a, v, s) => a + v * s, 0), 2) + ' 人');
            pl.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 体育：xG ================= */
      {
        id: 'xg', kind: 'world', tag: '体育', title: '期望进球 xG',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const TEAMS = {
            a: { label: '16 脚远射', ps: new Array(16).fill(0.1) },
            b: { label: '点球 + 两次单刀', ps: [0.76, 0.42, 0.42] },
            c: { label: '混合的 12 脚', ps: [0.76, 0.3, 0.12, 0.08, 0.07, 0.06, 0.05, 0.04, 0.04, 0.03, 0.03, 0.02] },
          };
          U.paras(text, [
            '**xG（期望进球）**是近些年足球数据里最常见的数：数据公司根据每一脚射门的位置、角度、方式等，估计它进球的概率；把一场比赛所有射门的这个概率加起来，就是这支球队这场的 xG。',
            '各脚射门的进球概率不一样，进球数就不是二项分布，而是**泊松二项分布**：$n$ 次独立试验，第 $i$ 次成功的概率是 $p_i$。没有简单的公式，但能一脚一脚地递推出来。',
            '右图是三支**示意**球队，xG 都是 1.6：一支 16 脚远射、每脚 0.1；一支只有一个点球（示意取 0.76）和两次单刀；一支介于两者之间。',
          ]);
          W.callout(text, { kind: 'think', title: '同样的 xG，不同的摆动', text: 'xG 是进球数的重心（卷四：期望可以相加）。可"一球不进"的概率差得不少：机会越集中在几脚大机会上，进球数越**稳**；16 脚小机会的那支，柱状图已经很像第三章的泊松分布。' });
          U.paras(text, [
            '宽度是 $\\sqrt{\\sum p_i(1-p_i)}$。总和固定时，各 $p_i$ 越不均匀，这个和越小——所以同样的 xG，"几脚大机会"比"很多脚小机会"更可预期。',
          ]);
          let key = 'a', seed = 16, r = PR.rng(seed), cnt = new Array(20).fill(0), total = 0, last = null;
          const F = W.figure(fig, { title: '一场比赛进几个球', legend: [['blue', '泊松二项（精确）'], ['gold', '模拟']] });
          const pl = barPlot(F.body, {
            xmax: 6.8, ymax: 0.62, height: 290,
            draw(q) {
              const c = C(), ps = TEAMS[key].ps, d = poisBin(ps), xs = U.range(7);
              PR.bars(q, { xs, theory: xs.map(k => d[k] || 0), sample: total ? xs.map(k => cnt[k] / total) : null, highlight: k => last != null && k === last });
              // 顶上：每一脚射门画成一个圆，面积 ∝ 进球概率
              q.px(g => {
                const n = ps.length, gap = Math.min(28, (q.W - 40) / n);
                ps.forEach((v, i) => {
                  const x = q.W - 20 - (n - 1 - i) * gap, y = 22, R = 3 + 11 * Math.sqrt(v);
                  g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.fillStyle = Theme.a('blue', 0.35); g.fill(); g.strokeStyle = c.blue; g.lineWidth = 1.2; g.stroke();
                });
              });
            },
          });
          const seg = W.seg(Object.keys(TEAMS).map(k => ({ label: TEAMS[k].label, value: k })), { value: key, onChange: v => { key = v; reset(); } });
          F.controls.append(seg);
          PR.simPanel(F.controls, {
            verb: '踢', steps: [1, 100, 10000],
            onStep: m => { const ps = TEAMS[key].ps; for (let t = 0; t < m; t++) { let g = 0; ps.forEach(v => { if (r() < v) g++; }); cnt[Math.min(19, g)]++; total++; last = g; } upd(); },
            onReset: () => { seed = PR.seed(); r = PR.rng(seed); reset(); },
          });
          F.setCaption('顶上一排圆：这支球队的每一脚射门，面积越大、进球概率越高（示意数值）。');
          const ro = W.readouts(fig);
          const rX = W.readout('xG $=\\sum p_i$', { parent: ro, color: 'violet' });
          const r0 = W.readout('一球不进', { parent: ro, color: 'blue' });
          const r3 = W.readout('进 3 个以上', { parent: ro, color: 'blue' });
          const rS = W.readout('宽度', { parent: ro, color: 'violet' });
          function reset() { cnt.fill(0); total = 0; last = null; upd(); }
          function upd() {
            const ps = TEAMS[key].ps, d = poisBin(ps);
            rX.set(f2(ps.reduce((a, b) => a + b, 0))); r0.set(pct(d[0], 1));
            r3.set(pct(1 - d[0] - d[1] - (d[2] || 0), 1)); rS.set(f2(Math.sqrt(ps.reduce((a, v) => a + v * (1 - v), 0))));
            pl.request();
          }
          upd();
        },
      },

      /* ================= 9 应用 · 医学：疫苗 ================= */
      {
        id: 'vaccine', kind: 'world', tag: '医学', title: '170 例里只有 8 例',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const NC = 170, OBS = 8;
          const pNull = binCdf(NC, 0.5, OBS);
          U.paras(text, [
            '2020 年 12 月，辉瑞与 BioNTech 的新冠疫苗 BNT162b2 三期试验结果发表在《新英格兰医学杂志》（波拉克等）。约四万三千名受试者随机分成人数几乎相同的两组（21 720 人与 21 728 人），一组打疫苗，一组打安慰剂。',
            '主要分析时一共出现了 ' + NC + ' 例确诊：**疫苗组 ' + OBS + ' 例，安慰剂组 ' + (NC - OBS) + ' 例**。',
            '先假设疫苗完全没用。那么每一例确诊落在哪一组，就像抛一枚公平的硬币；' + NC + ' 例里疫苗组的例数是 $B(' + NC + ',\\tfrac12)$，重心 85、宽度约 6.5。' + OBS + ' 例离重心有十多个宽度：',
            '$$P(X\\le' + OBS + ')\\approx' + PR.sci(pNull, 1) + '.$$',
            '这样的事几乎不可能碰巧发生。再换个方向：若疫苗把感染风险降到原来的 $r$ 倍（**有效率** $\\text{VE}=1-r$），一例确诊落在疫苗组的概率就是 $\\theta=\\tfrac{r}{1+r}$。拖动右图的 VE，看 8 例落在哪里。',
            'VE = 95% 时，$\\theta=\\tfrac{0.05}{1.05}\\approx4.8\\%$，$B(170,\\theta)$ 的重心约 8.1——正好落在观测值上；反过来由 $1-\\tfrac{8}{162}$ 也得到约 95%。论文报告的有效率正是 95%（贝叶斯分析的 95% 可信区间为 90.3%–97.6%）。这里只讲结构，正式的推断要到卷五。',
          ]);
          let ve = 0.5;
          const th = () => (1 - ve) / (2 - ve);
          const view = () => { const mu = NC * th(), sd = Math.sqrt(NC * th() * (1 - th())); return [Math.max(-0.8, Math.floor(Math.min(OBS - 3, mu - 4.5 * sd))), Math.max(OBS + 8, Math.ceil(mu + 4.5 * sd))]; };
          const ymaxOf = () => Math.max(...binPmf(NC, th())) * 1.25 + 0.005;
          const F = W.figure(fig, { title: '疫苗组的病例数', legend: [['blue', '$B(170,\\theta)$'], ['accent', '实际 8 例']] });
          const pl = barPlot(F.body, {
            xmin: -0.8, xmax: 60, ymax: ymaxOf(), height: 290,
            draw(q) {
              const c = C(), [a, b] = view(), xs = [];
              for (let k = Math.max(0, a); k <= Math.min(NC, b); k++) xs.push(k);
              PR.bars(q, { xs, theory: xs.map(k => bin(NC, th(), k)), w: 0.75, highlight: k => k <= OBS });
              q.seg(OBS, 0, OBS, q.v.ymax * 0.92, { color: c.accent, width: 2 });
              q.label('实际 8', OBS, q.v.ymax * 0.92, { size: 12, color: c.accent, align: 'center', dy: -8 });
            },
          });
          function refit() { const [a, b] = view(); fitBars(pl, a, b, ymaxOf()); upd(); }
          const sV = W.slider({ label: '有效率 VE', min: 0, max: 0.99, step: 0.01, value: ve, color: 'blue', fmt: v => pct(v, 0), onInput: v => { ve = v; refit(); } });
          const bS = W.seg([{ label: '无效', value: 0 }, { label: '50%', value: 0.5 }, { label: '95%', value: 0.95 }], { value: 0.5, onChange: v => { ve = v; sV.value = v; refit(); } });
          F.controls.append(sV, bS);
          F.setCaption('若疫苗的有效率是 VE，170 例里疫苗组的例数是 $B(170,\\theta)$，$\\theta=\\tfrac{1-\\text{VE}}{2-\\text{VE}}$。朱框是"不超过 8 例"的那些柱。');
          const ro = W.readouts(fig);
          const rT = W.readout('$\\theta$', { parent: ro, color: 'blue' });
          const rM = W.readout('重心 $170\\theta$', { parent: ro, color: 'violet' });
          const rP = W.readout('$P(X\\le8)$', { parent: ro, color: 'accent' });
          function upd() {
            const pv = binCdf(NC, th(), OBS);
            rT.set(pct(th(), 1)); rM.set(U.fmt(NC * th(), 1)); rP.set(pv < 1e-4 ? tx(PR.sci(pv, 1)) : pct(pv, 1));
            pl.request();
          }
          refit();
        },
      },

      /* ================= 10 应用 · 运营：超售 ================= */
      {
        id: 'overbook', kind: 'world', tag: '运营', title: '航班超售',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const SEATS = 180;
          U.paras(text, [
            '航空公司知道，总有人订了票却不来。**示意**数字：一架 180 座的航班，每位持票乘客到场的概率是 92%，各人互不影响。',
            '只卖 180 张，平均只来约 166 人，十几个座位空着飞。多卖几张呢？来的人一旦超过 180，就得请人改签——要赔偿，也伤口碑。',
            '卖 $T$ 张票，到场人数是 $B(T,0.92)$。右图拖动售票数，看"超员"的概率（{a|朱色}的柱子）和平均空座。',
          ]);
          let T = 190, q = 0.92;
          const over = () => binTail(T, q, SEATS + 1);
          const maxT = () => { let t = SEATS; while (t < 400 && binTail(t + 1, q, SEATS + 1) < 0.01) t++; return t; };
          const empty = () => { let s = 0; for (let k = 0; k < SEATS; k++) s += (SEATS - k) * bin(T, q, k); return s; };
          U.paras(text, [
            '按这组示意数字，把超员的概率压在 1% 以下，最多可以卖 ' + maxT() + ' 张。到场率换一换，答案变得很快。',
            '"各人互不影响"是关键的假设。一家人、一个旅行团往往一起来、一起不来，到场人数会比二项分布更"散"，超员的风险也更大——卷一第六章说过，相依的事件会扎堆。',
          ]);
          const view = () => { const mu = T * q, sd = Math.sqrt(T * q * (1 - q)); return [Math.floor(mu - 4.2 * sd), Math.max(SEATS + 4, Math.ceil(Math.min(T, mu + 4.2 * sd))) + 0.8]; };
          const ymaxOf = () => Math.max(...binPmf(T, q)) * 1.25;
          const F = W.figure(fig, { title: '到场的人数', legend: [['blue', '$B(T,q)$'], ['accent', '超过 180 座']] });
          const pl = barPlot(F.body, {
            xmin: 150, xmax: 200, ymax: ymaxOf(), height: 290,
            draw(p) {
              const c = C(), [a, b] = view(), xs = [];
              for (let k = Math.max(0, a); k <= Math.min(T, b); k++) xs.push(k);
              xs.forEach(k => { const v = bin(T, q, k), hi = k > SEATS; p.rect(k - 0.38, 0, 0.76, v, { fill: Theme.a(hi ? 'accent' : 'blue', hi ? 0.6 : 0.22), color: hi ? c.accent : c.blue, width: 1.2, glow: false }); });
              p.seg(SEATS + 0.5, 0, SEATS + 0.5, p.v.ymax * 0.92, { color: c.accent, width: 1.6, dash: [5, 4], glow: false });
              p.label('180 座', SEATS + 0.5, p.v.ymax * 0.92, { size: 12, color: c.accent, align: 'center', dy: -8 });
            },
          });
          function refit() { const [a, b] = view(); fitBars(pl, a - 0.8, b, ymaxOf()); upd(); }
          const sT = W.slider({ label: '卖出 $T$ 张', min: SEATS, max: 215, step: 1, value: T, color: 'gold', onInput: v => { T = Math.round(v); refit(); } });
          const sQ = W.slider({ label: '到场率 $q$', min: 0.8, max: 0.98, step: 0.01, value: q, color: 'blue', fmt: v => pct(v, 0), onInput: v => { q = v; refit(); } });
          F.controls.append(sT, sQ);
          F.setCaption('示意数字。到场人数超过座位数（朱色）就要请人改签。');
          const ro = W.readouts(fig);
          const rO = W.readout('超员的概率', { parent: ro, color: 'accent' });
          const rE = W.readout('平均空座', { parent: ro, color: 'violet' });
          const rM = W.readout('风险 < 1% 最多卖', { parent: ro, color: 'blue' });
          function upd() { const o = over(); rO.set(o < 0.0001 ? '< 0.01%' : pct(o, 2)); rE.set(U.fmt(empty(), 1) + ' 个'); rM.set(maxT() + ' 张'); pl.request(); }
          refit();
        },
      },

      /* ================= 11 应用 · 政治学：孔多塞 ================= */
      {
        id: 'condorcet', kind: 'world', tag: '政治学', title: '陪审团定理',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1785 年，孔多塞在《论分析在多数决概率上的应用》里提出：如果每位陪审员判对的概率都**略大于** $\\tfrac12$，并且各自独立判断，那么人越多，多数决越可能判对。',
            '$n$ 个人（$n$ 取奇数，不会平票）里判对的人数是 $B(n,p)$。多数判对的概率是',
            '$$P\\Big(\\cS{X}>\\tfrac n2\\Big),\\qquad X\\sim B(n,p).$$',
            '道理在上一幕的"宽度"里：重心 $np$ 比 $\\tfrac n2$ 多出 $n(p-\\tfrac12)$，按 $n$ 增长；宽度只按 $\\sqrt n$ 增长。人一多，整座钟都挪到了"过半"的那一边。',
            '反过来，$p<\\tfrac12$ 时人越多越糟。还有更要紧的前提：**独立**。如果大家看同一份报道、听同一位意见领袖，错误就会扎堆，定理的结论不再成立。机器学习里"让很多个模型投票"（集成学习）用的是同一个道理，前提同样是各个模型的错误不要太相关。',
          ]);
          let pp = 0.55, n = 51;
          const maj = (m, q) => binTail(m, q, Math.floor(m / 2) + 1);
          const F = W.figure(fig, { title: '多数判对的概率', legend: [['blue', '$P(X>n/2)$'], ['gold', '一个人：$p$'], ['accent', '你选的 $n$']] });
          const pl = new Plot(F.body, {
            xmin: -6, xmax: 205, ymin: -0.06, ymax: 1.08, height: 290, xstep: 50, ystep: 0.25, minor: false, xlabel: 'n', ylabel: '', yfmt: y => pct(y),
            draw(q) {
              const c = C();
              q.hline(pp, { color: c.gold, width: 1.4, dash: [5, 4] });
              q.hline(0.5, { color: Theme.a('ink2', 0.35) });
              for (let m = 1; m <= 201; m += 2) q.dot(m, maj(m, pp), { r: 2.2, color: c.blue, ring: 0, glow: false });
              q.dot(n, maj(n, pp), { r: 5.5, color: c.accent });
            },
          });
          pl.handle({ get: () => [n, maj(n, pp)], color: 'accent', set: x => { n = U.clamp(2 * Math.round((x - 1) / 2) + 1, 1, 201); sN.value = n; upd(); } });
          const sP = W.slider({ label: '每人判对 $p$', min: 0.3, max: 0.8, step: 0.01, value: pp, color: 'gold', fmt: v => f2(v), onInput: v => { pp = v; upd(); } });
          const sN = W.slider({ label: '人数 $n$', min: 1, max: 201, step: 2, value: n, color: 'accent', onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(sP, sN);
          F.setCaption('每个点是一个奇数 $n$。金色虚线是一个人判对的概率 $p$。');
          const ro = W.readouts(fig);
          const rM = W.readout('$n$ 人多数判对', { parent: ro, color: 'blue' });
          const r1 = W.readout('一个人', { parent: ro, color: 'gold' });
          const r12 = W.readout('12 人中至少 7 人判对', { parent: ro });
          function upd() { rM.set(pct(maj(n, pp), 1)); r1.set(pct(pp, 0)); r12.set(pct(binTail(12, pp, 7), 1)); pl.request(); }
          upd();
        },
      },

      /* ================= 12 应用 · 遗传学：孟德尔 ================= */
      {
        id: 'mendel', kind: 'world', tag: '遗传学', title: '一个豆荚里的 3 : 1',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '卷一第一章用 16 格讲过孟德尔的豌豆。这里只看一对性状：圆粒与皱粒。杂种第一代自交，每一粒种子独立地以 $\\tfrac34$ 的概率是圆粒、$\\tfrac14$ 是皱粒。',
            '孟德尔 1866 年的论文里，第二代一共数了 7324 粒：圆粒 5474、皱粒 1850，比例 2.96 : 1。合起来看，非常接近 3 : 1。',
            '可一个豆荚里只有几粒种子。剥开一个 $n$ 粒的豆荚，皱粒的个数是 $B(n,\\tfrac14)$，摆动大得多：右图一次剥 30 个**示意**的豆荚。',
          ]);
          let n = 7, seed = 1866, r = PR.rng(seed), pods = [];
          const NPOD = 30;
          function pick() { pods = U.range(NPOD).map(() => U.range(n).map(() => r() < 0.25)); }
          pick();
          U.paras(text, [
            '一个 7 粒的豆荚里一粒皱粒也没有的概率是 $(\\tfrac34)^7\\approx' + pct(Math.pow(0.75, 7), 0).replace('%', '\\%') + '$；皱粒占一半以上（4 粒或更多）的概率是 ' + pct(binTail(7, 0.25, 4), 1) + '。只看一两个豆荚的人，很容易得出"没有规律"的结论。',
            '孟德尔数了七千多粒，比例才稳稳地落在 3 附近。"成功几次"的**比例**随样本变大而稳定下来——这就是卷五的大数定律。',
          ]);
          const F = W.figure(fig, { title: '30 个豆荚', legend: [['gold', '圆粒'], ['accent', '皱粒'], ['blue', '$B(n,\\tfrac14)$']] });
          const pl = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, axes: false, grid: false,
            draw(q) {
              const c = C();
              // 上半：豆荚（每行 10 个）
              const cols = 10, rows = 3, pw = 0.94 / cols, ph = 0.13;
              pods.forEach((pod, i) => {
                const x0 = 0.03 + (i % cols) * pw, y0 = 0.95 - (Math.floor(i / cols) + 1) * (ph + 0.015);
                q.rect(x0 + 0.004, y0, pw - 0.008, ph, { fill: Theme.a('green', 0.12), color: Theme.a('green', 0.45), width: 1, glow: false });
                const cw = (pw - 0.016) / n;
                pod.forEach((wr, j) => q.dot(x0 + 0.008 + (j + 0.5) * cw, y0 + ph / 2, { r: Math.max(2, Math.min(4.5, q.sx(cw) * 0.36)), color: wr ? c.accent : c.gold, ring: 0, glow: false }));
              });
              // 下半：每荚皱粒数的分布
              const base = 0.08, top = 0.33, xs = U.range(n + 1), X = k => 0.08 + k * (0.86 / n);
              const th = binPmf(n, 0.25), mx = Math.max(...th) * 1.15, H = v => v / mx * (top);
              const cnt = new Array(n + 1).fill(0); pods.forEach(pd => cnt[pd.filter(Boolean).length]++);
              const w = Math.min(0.05, 0.6 / (n + 1));
              xs.forEach(k => {
                const s = cnt[k] / NPOD;
                if (s > 0) q.rect(X(k) - w / 2, base, w, Math.min(top * 1.08, H(s)), { fill: Theme.a('gold', 0.78), stroke: false });
                q.rect(X(k) - w / 2, base, w, H(th[k]), { fill: Theme.a('blue', 0.06), color: c.blue, width: 1.4, glow: false });
                q.label(String(k), X(k), base - 0.04, { size: 10.5, num: true, color: c.muted, align: 'center' });
              });
              q.seg(0.04, base, 0.96, base, { color: c.axis, width: 1, glow: false });
              q.label('每个豆荚里的皱粒数', 0.03, top + base + 0.05, { size: 11, color: c.muted });
            },
          });
          const sN = W.slider({ label: '每荚粒数 $n$', min: 3, max: 10, step: 1, value: n, color: 'gold', onInput: v => { n = Math.round(v); pick(); upd(); } });
          const bA = W.btn('再剥 30 个', () => { pick(); upd(); }, { small: true, kind: 'primary', icon: 'refresh' });
          F.controls.append(sN, bA);
          F.setCaption('每粒种子独立地以 1/4 的概率是皱粒（示意的豆荚）。下方：30 个豆荚的皱粒数（金）与 $B(n,\\tfrac14)$（蓝）。');
          const ro = W.readouts(fig);
          const r0 = W.readout('一粒皱粒也没有：理论', { parent: ro, color: 'blue' });
          const rS = W.readout('这一批', { parent: ro, color: 'gold' });
          const rR = W.readout('这一批的圆 : 皱', { parent: ro, color: 'gold' });
          function upd() {
            const z = pods.filter(pd => !pd.some(Boolean)).length, wr = pods.reduce((a, pd) => a + pd.filter(Boolean).length, 0), rd = NPOD * n - wr;
            r0.set(pct(Math.pow(0.75, n), 0)); rS.set(z + ' / ' + NPOD + ' 个'); rR.set(wr ? U.fmt(rd / wr, 2) + ' : 1' : '全是圆粒');
            pl.request();
          }
          upd();
        },
      },

      /* ================= 13 趣题：全靠蒙 ================= */
      {
        id: 'guessing', kind: 'puzzle', title: '全靠蒙能及格吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const PX = binTail(20, 0.25, 12);
          U.paras(text, ['一张卷子 20 道单选题，每题四个选项，答对 12 道算及格。一道也不会、全靠蒙，及格的概率有多大？']);
          guessThen(text, ctx, {
            id: 'v3.binomial.exam',
            label: '全靠蒙，答对 12 道以上的概率大约是多少？（滑块按 10 的幂次走）',
            min: -6, max: 0, step: 0.1, value: -1, fmt: v => '约 ' + oneIn(Math.pow(10, v)), truth: Math.log10(PX),
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '约 **' + pct(PX, 3) + '**，差不多一千张卷子里有一张。' + (Math.abs(v - Math.log10(PX)) < 0.5 ? '量级猜对了。' : '你猜的' + (v < Math.log10(PX) ? '偏小' : '偏大') + '了，差了约 ' + U.fmt(Math.pow(10, Math.abs(v - Math.log10(PX))), 0) + ' 倍。') }),
          ]);
          U.paras(text, [
            '蒙对的题数是 $B(20,\\tfrac14)$：重心 5、宽度约 1.9。12 在重心右边三个半宽度之外——柱子早就矮得看不见了。',
            '换个更常见的情形：你会做 8 道，剩下 12 道靠蒙，还要再蒙对 4 道。$P\\big(B(12,\\tfrac14)\\ge4\\big)\\approx' + pct(binTail(12, 0.25, 4), 0).replace('%', '\\%') + '$。拖动右图的"会做几题"：会的越多，蒙的那一点运气越管用——但它只是锦上添花。',
          ]);
          let known = 0, pass = 12, seed = 20, r = PR.rng(seed), cnt = new Array(21).fill(0), total = 0, last = null;
          const m = () => 20 - known, need = () => Math.max(0, pass - known);
          const F = W.figure(fig, { title: '蒙对几道', legend: [['blue', '$B(20-\\text{会做},\\tfrac14)$'], ['gold', '模拟'], ['accent', '够及格']] });
          const ymaxOf = () => Math.max(...binPmf(m(), 0.25)) * 1.25 + 0.01;
          const pl = barPlot(F.body, {
            xmax: 20.8, ymax: ymaxOf(), height: 280,
            draw(q) {
              const xs = U.range(m() + 1);
              PR.bars(q, { xs, theory: xs.map(k => bin(m(), 0.25, k)), sample: total ? xs.map(k => cnt[k] / total) : null, highlight: k => k >= need() });
              const c = C();
              q.seg(need() - 0.5, 0, need() - 0.5, q.v.ymax * 0.9, { color: c.accent, width: 1.4, dash: [5, 4], glow: false });
              q.label('还要蒙对 ' + need() + ' 道', need() - 0.4, q.v.ymax * 0.9, { size: 11.5, color: c.accent, dy: -8 });
            },
          });
          function reset() { cnt.fill(0); total = 0; last = null; fitBars(pl, -0.8, Math.max(6, m()) + 0.8, ymaxOf()); upd(); }
          const sK = W.slider({ label: '会做几题', min: 0, max: 12, step: 1, value: known, color: 'green', onInput: v => { known = Math.round(v); reset(); } });
          F.controls.append(sK);
          PR.simPanel(F.controls, {
            verb: '蒙', steps: [1, 100, 10000],
            onStep: t => { for (let s = 0; s < t; s++) { let x = 0; for (let i = 0; i < m(); i++) if (r() < 0.25) x++; cnt[x]++; total++; last = x; } upd(); },
            onReset: () => { seed = PR.seed(); r = PR.rng(seed); reset(); },
          });
          F.setCaption('不会的题每道以 1/4 的概率蒙对，互不影响。朱框是"够及格"的那些柱。');
          const ro = W.readouts(fig);
          const rP = W.readout('及格的概率', { parent: ro, color: 'blue' });
          const rF = W.readout('模拟里及格的', { parent: ro, color: 'gold' });
          const rN = W.readout('已蒙', { parent: ro });
          function upd() {
            let s = 0; for (let k = need(); k <= m(); k++) s += cnt[k];
            const pv = binTail(m(), 0.25, need());
            rP.set(pv < 0.01 ? pct(pv, 3) : pct(pv, 1)); rF.set(total ? pct(s / total, 2) : '—'); rN.set(PR.big(total) + ' 张');
            pl.request();
          }
          reset();
        },
      },

      /* ================= 14 应用 · 体育：网球 ================= */
      {
        id: 'tennis', kind: 'world', tag: '体育', title: '网球的一局',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const game = p => { const q = 1 - p; return Math.pow(p, 4) * (1 + 4 * q + 10 * q * q) + 20 * Math.pow(p, 3) * Math.pow(q, 3) * p * p / (p * p + q * q); };
          U.paras(text, [
            '网球的一局：先拿到 4 分、并且至少领先 2 分的一方赢。打到 3 : 3（40 平）叫"平分"，之后要连赢两分才算数。',
            '设一方每一分赢的概率是 $p$（示意），各分独立。赢下一局有四种走法：4:0、4:1、4:2，或者先打到 3:3、再从平分里赢出来：',
            '$$P(\\text{赢一局})=p^4\\big[1+4q+10q^2\\big]+20\\,p^3q^3\\cdot\\frac{p^2}{p^2+q^2},\\qquad q=1-p.$$',
            '系数 1、4、10、20 都是二项系数：赢的一方拿下最后一分，前面输掉的那几分可以排在任何位置。4:1 时前四分里输一分，$\\binom41=4$ 种；4:2 时前五分里输两分，$\\binom52=10$ 种；打到 3:3 有 $\\binom63=20$ 种。',
            '从平分出发，两分一组：连赢两分（$p^2$）就赢，连输两分（$q^2$）就输，一赢一输回到平分。所以赢的概率是 $\\tfrac{p^2}{p^2+q^2}$——"一直等到分出胜负"，下一章的主题。',
            '每分只比对手多赢 5%（$p=0.55$），每局就多赢约 ' + pct(game(0.55) - 0.5, 0) + '。一盘要先赢六局，一场要赢两三盘，优势一层层放大：网球的比分很少"爆冷"，道理就在这里。',
          ]);
          let pp = 0.55, seed = 7, r = PR.rng(seed), won = 0, played = 0, lastSeq = null;
          function playGame() {
            let a = 0, b = 0; const seq = [];
            while (true) { const w = r() < pp; seq.push(w); if (w) a++; else b++; if (a >= 4 && a - b >= 2) return { win: true, seq }; if (b >= 4 && b - a >= 2) return { win: false, seq }; }
          }
          const F = W.figure(fig, { title: '每分 → 每局', legend: [['blue', '赢一局的概率'], ['gold', '模拟的频率'], ['accent', '现在的 $p$']] });
          const pl = new Plot(F.body, {
            xmin: 0.28, xmax: 0.74, ymin: -0.04, ymax: 1.08, height: 300, xstep: 0.1, ystep: 0.25, minor: false, xlabel: 'p', ylabel: '',
            xfmt: x => f2(x), yfmt: y => pct(y),
            draw(q) {
              const c = C();
              q.fn(x => x, { color: Theme.a('ink2', 0.45), width: 1.2, dash: [5, 5], glow: false });
              q.fn(game, { color: c.blue, width: 2.4 });
              q.seg(pp, 0, pp, game(pp), { color: Theme.a('accent', 0.6), width: 1, dash: [3, 3], glow: false });
              q.dot(pp, game(pp), { r: 5.5, color: c.accent });
              if (played) q.dot(pp, won / played, { r: 4, color: c.gold, ring: 0 });
              if (lastSeq) q.px(g => {
                const R = 4, gap = 11, x0 = 54, y = 18;
                lastSeq.slice(0, 26).forEach((w, i) => { g.beginPath(); g.arc(x0 + i * gap, y, R, 0, Math.PI * 2); if (w) { g.fillStyle = c.gold; g.fill(); } else { g.strokeStyle = c.muted; g.lineWidth = 1.2; g.stroke(); } });
              });
              q.label('y = p', 0.72, 0.72, { size: 11, color: c.muted, align: 'right' });
            },
          });
          pl.handle({ get: () => [pp, game(pp)], color: 'accent', set: x => { pp = Math.round(U.clamp(x, 0.3, 0.72) * 100) / 100; sP.value = pp; reset(); } });
          const sP = W.slider({ label: '每分赢的概率 $p$', min: 0.3, max: 0.72, step: 0.01, value: pp, color: 'accent', fmt: v => f2(v), onInput: v => { pp = v; reset(); } });
          F.controls.append(sP);
          PR.simPanel(F.controls, {
            verb: '打', steps: [1, 100, 10000],
            onStep: t => { for (let s = 0; s < t; s++) { const G = playGame(); if (G.win) won++; played++; lastSeq = G.seq; } upd(); },
            onReset: () => { seed = PR.seed(); r = PR.rng(seed); reset(); },
          });
          F.setCaption('曲线在 $p=\\tfrac12$ 处比对角线陡：每分的一点优势，到了每局被放大。左上角是最近一局的每一分（金 = 赢）。');
          const ro = W.readouts(fig);
          const rP = W.readout('每分', { parent: ro, color: 'accent' });
          const rG = W.readout('每局', { parent: ro, color: 'blue' });
          const rF = W.readout('模拟', { parent: ro, color: 'gold' });
          function reset() { won = 0; played = 0; lastSeq = null; upd(); }
          function upd() { rP.set(pct(pp, 0)); rG.set(pct(game(pp), 1)); rF.set(played ? pct(won / played, 1) + '（' + PR.big(played) + ' 局）' : '—'); pl.request(); }
          upd();
        },
      },

      /* ================= 15 证明 ================= */
      {
        id: 'binomproof', kind: 'proof', title: '二项公式与超几何的极限',
        render(body, ctx) {
          /* ---- 第一节：二项公式 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '**定理一**　$X_1,\\ldots,X_n$ 相互独立，都服从伯努利分布 $P(X_i=1)=p$。则 $S=X_1+\\cdots+X_n$ 满足 $P(S=k)=\\binom nk p^kq^{n-k}$（$q=1-p$），并且这 $n+1$ 个数加起来是 1。',
            '**证明**　（1）一次结果是一串 0 与 1：$\\omega=(x_1,\\ldots,x_n)$。事件 $\\{S=k\\}$ 由恰好含 $k$ 个 1 的串组成；从 $n$ 个位置里挑出放 1 的 $k$ 个，共 $\\binom nk$ 串。它们两两互斥。',
            '（2）每一串的概率：由相互独立，$P(X_1=x_1,\\ldots,X_n=x_n)=\\prod_i P(X_i=x_i)=p^kq^{n-k}$——只和 1 的个数有关，与位置无关。',
            '（3）由可加性，$P(S=k)=\\binom nk p^kq^{n-k}$。最后，由卷一第二章的二项式定理，',
            '$$\\sum_{k=0}^n\\binom nk p^kq^{n-k}=(p+q)^n=1^n=1.$$',
            '"二项分布"的名字就来自这里：$n+1$ 根柱子，正好是 $(p+q)^n$ 展开后的各项。右图把 $n=4$ 的 16 串排开，按 1 的个数分组。',
          ]);
          let pp = 0.6;
          const F1 = W.figure(s1.fig, { title: '16 串，五组', legend: [['blue', '每一串的概率'], ['violet', '组内求和']] });
          const p1 = new Plot(F1.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, axes: false, grid: false,
            draw(q) {
              const c = C(), n = 4, rows = [];
              for (let k = 0; k <= n; k++) for (let m = 0; m < 16; m++) { const bits = U.range(n).map(i => (m >> (n - 1 - i)) & 1); if (bits.reduce((a, b) => a + b, 0) === k) rows.push({ k, bits }); }
              const H = 0.9 / 20, mx = Math.max(pp, 1 - pp) ** 4;
              let y = 0.96, prevK = -1;
              rows.forEach(rw => {
                if (rw.k !== prevK) { if (prevK >= 0) y -= H * 0.8; prevK = rw.k; }
                y -= H;
                rw.bits.forEach((b, i) => q.rect(0.03 + i * 0.045, y + H * 0.12, 0.038, H * 0.76, { fill: b ? Theme.a('gold', 0.85) : Theme.a('ink2', 0.12), stroke: false }));
                const pr = Math.pow(pp, rw.k) * Math.pow(1 - pp, n - rw.k);
                q.rect(0.23, y + H * 0.15, 0.38 * pr / mx, H * 0.7, { fill: Theme.a('blue', 0.45), stroke: false });
              });
              // 右侧：组内求和
              let yy = 0.96; prevK = -1;
              for (let k = 0; k <= n; k++) {
                const cnt = PR.Cn(n, k); if (k > 0) yy -= H * 0.8;
                const y1 = yy, y0 = yy - cnt * H; yy = y0;
                const tot = bin(n, pp, k);
                q.seg(0.64, y0 + H * 0.2, 0.64, y1 - H * 0.2, { color: c.violet, width: 1.4, glow: false });
                q.rect(0.67, (y0 + y1) / 2 - H * 0.35, 0.3 * tot, H * 0.7, { fill: Theme.a('violet', 0.55), stroke: false });
                q.label(cnt + ' × ' + f3(Math.pow(pp, k) * Math.pow(1 - pp, n - k)) + ' = ' + f3(tot), 0.67, (y0 + y1) / 2 + H * 0.85, { size: 10.5, mono: true, color: c.ink2 });
              }
            },
          });
          F1.controls.append(W.slider({ label: '$p$', min: 0.05, max: 0.95, step: 0.01, value: pp, color: 'blue', fmt: v => f2(v), onInput: v => { pp = v; p1.request(); } }));
          F1.setCaption('左：每一串（金 = 1）。中：这一串的概率 $p^kq^{4-k}$。右：同组 $\\binom4k$ 串相加。');

          /* ---- 第二节：超几何趋于二项 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '**定理二**　$n$、$k$ 固定，$N\\to\\infty$，$K=K_N$ 满足 $K/N\\to p$。则',
            '$$\\frac{\\binom Kk\\binom{N-K}{n-k}}{\\binom Nn}\\ \\longrightarrow\\ \\binom nk p^k(1-p)^{n-k}.$$',
            '**证明**　把三个组合数都写成"下降乘积除以阶乘"，例如 $\\binom Kk=\\tfrac{K(K-1)\\cdots(K-k+1)}{k!}$。阶乘合在一起正好是 $\\tfrac{n!}{k!(n-k)!}=\\binom nk$，剩下',
            '$$\\binom nk\\cdot\\frac{K(K-1)\\cdots(K-k+1)\\cdot(N-K)\\cdots(N-K-n+k+1)}{N(N-1)\\cdots(N-n+1)}.$$',
            '分子、分母各 $n$ 个因子，一一配对：$\\tfrac{K-j}{N-j}\\to p$（$j<k$，共 $k$ 个），$\\tfrac{N-K-j}{N-k-j}\\to1-p$（$j<n-k$，共 $n-k$ 个）——因为 $j$ 有界，而 $K/N\\to p$。有限个因子各自收敛，乘积就收敛到 $p^k(1-p)^{n-k}$。',
          ]);
          W.qed(s2.text);
          U.paras(s2.text, [
            '证明里看得出近似好坏的关键：每个因子偏离 $p$ 约 $j/N$，所以只要 $n$ 比 $N$ 小得多就行。右图固定 $n=10$、$p=' + PR.texFrac(DRAWS, NM) + '$（2022 年的平局比例），拖大 $N$。',
          ]);
          let lgN = Math.log10(64);
          const NN = () => Math.max(10, Math.round(Math.pow(10, lgN))), KK = () => Math.round(NN() * DRAWS / NM);
          const F2 = W.figure(s2.fig, { title: '超几何 → 二项（$n=10$）', legend: [['blue', '超几何'], ['ink2', '二项', 'dash']] });
          const p2 = barPlot(F2.body, {
            xmax: 8.8, ymax: 0.4, height: 270,
            draw(q) {
              const c = C(), xs = U.range(9);
              PR.bars(q, { xs, theory: xs.map(k => hyp(NN(), KK(), 10, k)) });
              xs.forEach(k => { const b = bin(10, KK() / NN(), k); q.seg(k - 0.42, b, k + 0.42, b, { color: c.ink2, width: 2, dash: [4, 3], glow: false }); });
            },
          });
          F2.controls.append(W.slider({ label: '总体 $N$', min: 1.2, max: 4.5, step: 0.01, value: lgN, color: 'blue', fmt: () => PR.big(NN()), onInput: v => { lgN = v; upd2(); } }));
          F2.setCaption('$K$ 取 $N\\times' + PR.texFrac(DRAWS, NM) + '$ 的整数部分。');
          const ro2 = W.readouts(s2.fig);
          const rD = W.readout('各柱最大的差', { parent: ro2, color: 'accent' });
          const rW = W.readout('宽度之比', { parent: ro2, color: 'violet' });
          function upd2() {
            let d = 0; for (let k = 0; k <= 10; k++) d = Math.max(d, Math.abs(hyp(NN(), KK(), 10, k) - bin(10, KK() / NN(), k)));
            rD.set(pct(d, 2)); rW.set(f3(Math.sqrt((NN() - 10) / (NN() - 1)))); p2.request();
          }
          upd2();
        },
      },

      /* ================= 16 高观点：钟形 ================= */
      {
        id: 'galton', kind: 'deep', title: '钟形从哪里来',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          let exact = 0; for (let k = 40; k <= 60; k++) exact += bin(100, 0.5, k);
          U.paras(text, [
            '**回看《瞬息》卷二**：高尔顿钉板上，小球每碰到一颗钉子，就以 $\\tfrac12$ 的概率往左或往右；落过 $n$ 排钉子，落在第几格就是"往右了几次"——$B(n,\\tfrac12)$。',
            '那一卷的终极问题是：抛 100 枚硬币，正面数落在 40 到 60 之间的概率。精确值是 21 个二项概率之和，$' + U.fmt(exact * 100, 2) + '\\%$；1733 年，棣莫弗发现它约等于钟形曲线下的一块面积。',
            '这里往前推一步：不只是 $p=\\tfrac12$。把柱状图**标准化**——横轴减去重心 $np$、再除以宽度 $\\sigma=\\sqrt{npq}$，纵轴乘上 $\\sigma$（让柱子的总面积仍是 1）——不论 $p$ 是多少，$n$ 一大，柱顶都贴到同一条曲线上：',
            '$$\\sigma\\,P(X=k)\\ \\approx\\ \\cE{\\varphi(z)}=\\frac{1}{\\sqrt{2\\pi}}e^{-z^2/2},\\qquad z=\\frac{k-np}{\\sigma}.$$',
            '这就是**棣莫弗—拉普拉斯定理**。第五章的正态分布、卷五的中心极限定理，都从这里出发。',
            '$p$ 很小时，要 $n$ 很大才贴得上：把 $p$ 拉到 0.02、$n$ 取 50，柱子明显偏向左边、右边拖尾——这时更好的近似是第三章的**泊松分布**。',
          ]);
          let lgn = Math.log10(30), pp = 0.5, show4060 = false;
          const nn = () => Math.max(1, Math.round(Math.pow(10, lgn)));
          const F = W.figure(fig, { title: '标准化后的 $B(n,p)$', legend: [['blue', '$\\sigma\\,P(X=k)$'], ['violet', '$\\varphi(z)$'], ['accent', '40 到 60']] });
          const pl = new Plot(F.body, {
            xmin: -4.2, xmax: 4.2, ymin: -0.03, ymax: 0.62, height: 290, xstep: 1, ystep: 0.1, minor: false, xlabel: 'z', ylabel: '',
            draw(q) {
              const c = C(), n = nn(), sd = Math.sqrt(n * pp * (1 - pp)), mu = n * pp, w = 1 / sd;
              for (let k = 0; k <= n; k++) {
                const z = (k - mu) / sd; if (z < -4.5 || z > 4.5) continue;
                const h = sd * bin(n, pp, k), hl = show4060 && k >= 40 && k <= 60;
                const edge = q.sx(w) > 3;
                q.rect(z - w / 2, 0, w, Math.min(h, 0.6), edge ? { fill: Theme.a(hl ? 'accent' : 'blue', hl ? 0.45 : 0.2), color: hl ? c.accent : c.blue, width: 1, glow: false } : { fill: Theme.a(hl ? 'accent' : 'blue', hl ? 0.6 : 0.4), stroke: false });
              }
              q.fn(z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), { color: c.violet, width: 2.2 });
            },
          });
          const sN = W.slider({ label: '$n$', min: 0, max: 3, step: 0.01, value: lgn, fmt: () => String(nn()), onInput: v => { lgn = v; show4060 = false; upd(); } });
          const sP = W.slider({ label: '$p$', min: 0.01, max: 0.99, step: 0.01, value: pp, color: 'blue', fmt: v => f2(v), onInput: v => { pp = v; show4060 = false; upd(); } });
          const b100 = W.btn('100 枚硬币', () => { lgn = 2; pp = 0.5; sN.value = lgn; sP.value = pp; show4060 = true; upd(); }, { small: true, icon: 'eye' });
          F.controls.append(sN, sP, b100);
          F.setCaption('每根柱宽 $1/\\sigma$、高 $\\sigma P(X=k)$，面积仍是 $P(X=k)$。紫色是标准正态的密度。');
          const ro = W.readouts(fig);
          const rS = W.readout('宽度 $\\sigma$', { parent: ro, color: 'violet' });
          const rD = W.readout('柱顶与曲线最大的差', { parent: ro, color: 'accent' });
          const r46 = W.readout('$P(40\\le X\\le60)$', { parent: ro, color: 'accent' });
          function upd() {
            const n = nn(), sd = Math.sqrt(n * pp * (1 - pp));
            let d = 0; for (let k = 0; k <= n; k++) { const z = (k - n * pp) / sd; d = Math.max(d, Math.abs(sd * bin(n, pp, k) - Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI))); }
            rS.set(f2(sd)); rD.set(f3(d));
            let s = 0; for (let k = 40; k <= Math.min(60, n); k++) s += bin(n, pp, k);
            r46.set(n >= 40 ? pct(s, 2) : '—');
            pl.request();
          }
          upd();
        },
      },

      /* ================= 17 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '成功几次 · 练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：二项分布的概率、形状、辨认，超几何，点球与陪审团。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', pic: { n: 5, p: 0.5, hl: [2] }, q: '罚 5 脚、每脚命中率 $\\tfrac12$，恰好进 2 脚的概率是多少？（小数）', ans: 10 / 32, tol: 0.002, hint: '$\\binom52$ 种排法，每种概率 $(\\tfrac12)^5$。', ansTex: '\\tfrac{10}{32}=0.3125', sol: '$\\binom52/2^5=10/32=0.3125$。' },
            { kind: 'mc', pic: { n: 5, p: 0.7 }, q: '哪一个是二项分布？', opts: ['罚 5 脚的进球数（每脚 0.7）', '不放回抽 10 场的平局数', '各脚概率不同的射门进球数'], answer: 0, explain: '另两个是超几何与泊松二项。' },
            { kind: 'num', pic: { n: 18, p: 0.5 }, q: '$B(18,\\tfrac12)$ 的宽度 $\\sqrt{np(1-p)}$ 是多少？（保留两位小数）', ans: Math.sqrt(4.5), tol: 0.01, hint: '$np(1-p)=18\\times\\tfrac12\\times\\tfrac12$。', ansTex: '\\sqrt{4.5}\\approx2.12', sol: '$\\sqrt{4.5}\\approx2.12$：玻璃桥掉下去的人数多半在 $9\\pm2$ 之间。' },
            { kind: 'num', pic: { n: 1, p: 0.8, hl: [0, 1] }, q: '两队各罚 1 脚、命中率都是 0.8。两队打平（都进或都不进）的概率是多少？', ans: 0.68, tol: 0.002, hint: '$P(\\text{都进})+P(\\text{都不进})$，两队独立。', ansTex: '0.8^2+0.2^2=0.68', sol: '$0.8^2+0.2^2=0.64+0.04=0.68$——就是 $\\sum_k P(X=k)^2$，$n=1$ 的情形。' },
            { kind: 'mc', pic: { hyper: true }, cols: 2, q: '64 场里抽 10 场，平局数：不放回比放回', opts: ['重心相同，更窄', '重心相同，更宽', '重心更小', '完全一样'], answer: 0, explain: '重心相同；宽度乘 $\\sqrt{54/63}\\approx0.93$。' },
            { kind: 'num', pic: { n: 3, p: 0.7, hl: [2, 3] }, q: '3 位陪审员各自独立判断，判对的概率都是 0.7。多数（至少 2 人）判对的概率是多少？', ans: 0.784, tol: 0.002, hint: '$P(X=2)+P(X=3)$，$X\\sim B(3,0.7)$。', ansTex: '3(0.7)^2(0.3)+0.7^3=0.784', sol: '$0.441+0.343=0.784$：比一个人的 0.7 高。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const pl = barPlot(F.body, {
            xmax: 5.8, ymax: 0.5, height: 290,
            draw(q) {
              const c = C(), pc = QS[qi].pic;
              if (pc.hyper) {
                const xs = U.range(8);
                PR.bars(q, { xs, theory: xs.map(k => hyp(NM, DRAWS, 10, k)) });
                xs.forEach(k => { const b = bin(10, DRAWS / NM, k); q.seg(k - 0.42, b, k + 0.42, b, { color: c.ink2, width: 2, dash: [4, 3], glow: false }); });
                q.label('蓝：不放回　虚线：放回', 7.6, q.v.ymax * 0.9, { size: 11, color: c.muted, align: 'right' });
              } else {
                const xs = U.range(pc.n + 1);
                PR.bars(q, { xs, theory: binPmf(pc.n, pc.p), highlight: k => shown && pc.hl && pc.hl.includes(k) });
                q.label('B(' + pc.n + ', ' + pc.p + ')', pc.n + 0.6, q.v.ymax * 0.9, { size: 12, mono: true, color: c.blue, align: 'right' });
              }
            },
          });
          function view(i) {
            const pc = QS[i].pic;
            if (pc.hyper) fitBars(pl, -0.8, 7.8, 0.4);
            else fitBars(pl, -0.8, Math.max(3, pc.n) + 0.8, Math.max(...binPmf(pc.n, pc.p)) * 1.3);
          }
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; info.textContent = '得分 ' + score + ' / ' + QS.length; view(i); pl.request(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'b1-q' });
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
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.opts, answer: qq.answer, cols: qq.cols, explain: qq.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            shown = true; pl.request();
            const qq = QS[i], els = [];
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            more(ctx, text, els);
          }
          function go(i) { if (i >= QS.length) return; load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '二项分布已经用得很熟了。' : '记住三句话：独立、同概率才是二项；重心 $np$、宽度 $\\sqrt{np(1-p)}$；不放回是超几何，宽度窄一点。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 18 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：罚进几个',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '点球大战里，一队五脚的进球数是 $B(5,p)$。两队五轮后打平的概率是 $\\sum_k P(X=k)^2$：按 2022 年的 ' + pct(P22, 1) + '（' + PEN_IN + '/' + PEN_ALL + '），约 ' + pct(tie5(P22), 1) + '；按历史上大约七成，约 ' + pct(tie5(0.7), 1) + '。',
              '第一块拼图：**罚进几个**。终章要用它，加上下一章的"突然死亡"，算出决赛点球大战里两队各自的胜率。',
              '扉页问题：玻璃桥上平均活下来 ' + U.fmt(EXP_SURV, 4) + ' 人——每对玻璃最多一条命，18 对平均 9 条。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v3'); },
            notes: [
              '**伯努利试验**：只有成与不成，$P(X=1)=p$。',
              '**二项分布** $B(n,p)$：$n$ 次独立、同概率的伯努利试验里成功的次数，$P(X=k)=\\binom nk p^k(1-p)^{n-k}$。$\\binom nk$ 数排法，独立让概率相乘；总和 $(p+q)^n=1$。',
              '**形状**：重心 $np$，宽度 $\\sqrt{np(1-p)}$，最高的柱在 $\\lfloor(n+1)p\\rfloor$。宽度按 $\\sqrt n$ 增长，所以比例越来越稳（孔多塞、孟德尔）。',
              '**超几何**：不放回地抽，$\\binom Kk\\binom{N-K}{n-k}/\\binom Nn$；重心相同、宽度乘 $\\sqrt{(N-n)/(N-1)}$；$N\\to\\infty$ 时趋于二项。',
              '**泊松二项**：各次概率不同。xG 是 $\\sum p_i$；同样的 xG，大机会越集中，进球数越稳。',
              '**用法**：玻璃桥第 $k$ 个人活下来是 $P(B(18,\\tfrac12)\\le k-1)$；辉瑞试验 170 例里 8 例，若疫苗无效几乎不可能（$\\sim10^{-38}$）；超售按 $P(B(T,q)>\\text{座位})$ 定票数；网球每分 55% 变成每局约 62%。',
              '**钟形**：标准化之后，$n$ 一大，二项的柱顶贴到 $\\varphi(z)$（棣莫弗—拉普拉斯）；$p$ 很小时更像泊松（第三章）。',
            ],
            next: '下一章：等到第一次。突然死亡要踢几轮才分出胜负？游戏里名义 25% 的暴击，为什么很少连着几次都不出？',
          });
        },
      },
    ],
  });
})();
