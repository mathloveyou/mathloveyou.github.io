/* =========================================================
   《偶然》卷三 · 第三章 稀有的事（泊松分布）
   ---------------------------------------------------------
   幕表：
    1 horses      叙事              普鲁士骑兵（博尔特基耶维奇 1898：200 个"军团·年"，拖动 λ 拟合）
    2 pois        讲解              只靠平均数的分布（定义、形状、均值 = 方差 = λ；模拟抽样）   → 卡 d3-pois
    3 limit       讲解              机会很多，每次都小（B(n, λ/n) → Pois(λ)；勒卡姆的误差界）  → 卡 d3-limit
      ＋ 长镜头「二项长成泊松」插在 limit 之后（js/v3/films/f3-poisson.js）
    5 limitproof  证明              泊松极限定理（三个因子各自的极限）
    6 sum         讲解              两队合计（独立泊松之和仍是泊松；模拟）                       → 卡 d3-sum
    7 worldcup    案例 · 体育        64 场的进球（两节：每队每场 vs Pois(λ)，χ² · 每场总进球 vs Pois(2λ)）
                                    （先猜 v3.poisson.zeros；数据：PR3.WC2022，实时计算）
    8 overdisp    讲解              方差比均值大（两节：强弱混合 · 负二项）                     → 卡 d3-overdisp
    9 rutherford  应用 · 物理学      α 粒子计数（卢瑟福、盖革、贝特曼 1910；模拟计数器）
   10 v1          案例 · 军事史      伦敦的飞弹（两节：克拉克 1946 的拟合 · 如果能瞄准）
   11 luria       应用 · 生物学      突变是随机的（卢里亚—德尔布吕克 1943 波动试验；先猜 v3.poisson.luria）
   12 info        高观点            偏离泊松，本身就是信息（离散指数 D = s²/x̄ 与它的随机摆动范围）
   13 orders      应用 · 运营        每分钟的订单（非齐次泊松：λ(t) 曲线下的面积；示意）
   14 servers     应用 · 计算机      每秒的请求（容量 = 泊松分位数；余量随规模缩小；示意）
   15 typos       应用 · 出版        每页的错字（稀疏化：校对 m 遍后仍是泊松）
   16 clusters    悖论              随机看起来扎堆（两节：64 个点 · 随机播放）（先猜 v3.poisson.empty）
   17 quiz        挑战（3 星）       六题
   18 milestone   收获              里程碑：λ
   案例类：horses、worldcup、v1、rutherford、luria、orders、servers、typos、clusters（9 个）。
   色彩：理论分布 蓝，数据与模拟 金，焦点 / 二项 / 第一队 朱，第二队 绿，混合 / 极限 / 累积 紫。
   规格见 ouran/VOLUME3.md 第六节。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P = md => el('p', { html: U.md(md) });
  const pct = (v, d) => PR.pct(v, d);
  const f1 = v => U.fmt(v, 1, { fixed: true });
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  const tx = s => U.tex(s);
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（存档恢复时直接接在后面） */
  function guessThen(parent, ctx, o, reveal) {
    let restored = false;
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, r) => { if (o.onLockAlso) o.onLockAlso(v); if (r) restored = true; else more(ctx, parent, reveal(v)); },
    }));
    if (restored) reveal(g.value).forEach(e => parent.appendChild(e));
    return g;
  }

  /* ---------- 统计小工具 ---------- */
  const lgam = z => {                                   // 兰乔斯近似
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgam(1 - z);
    z -= 1; let x = c[0]; for (let i = 1; i < 9; i++) x += c[i] / (z + i);
    const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  };
  /** 正则化上不完全伽马函数 Q(a, x) */
  function gammaQ(a, x) {
    if (x <= 0) return 1;
    if (x < a + 1) {
      let ap = a, sum = 1 / a, del = sum;
      for (let n = 0; n < 500; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-14) break; }
      return 1 - sum * Math.exp(-x + a * Math.log(x) - lgam(a));
    }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) {
      const an = -i * (i - a); b += 2;
      d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-14) break;
    }
    return Math.exp(-x + a * Math.log(x) - lgam(a)) * h;
  }
  /** χ² 的右尾概率（p 值） */
  const chi2p = (x, df) => gammaQ(df / 2, x / 2);
  /** χ² 分位数（威尔逊—希尔弗蒂近似） */
  const chi2q = (p, df) => { const z = PR3.normInv(p), k = 2 / (9 * df); return df * Math.pow(Math.max(0, 1 - k + z * Math.sqrt(k)), 3); };
  /** 频数表 → 均值、样本方差 */
  function moments(freq) {
    let n = 0, s = 0, s2 = 0;
    freq.forEach((c, k) => { n += c; s += c * k; s2 += c * k * k; });
    const m = s / n; return { n, mean: m, var: (s2 - n * m * m) / (n - 1) };
  }
  function momentsOf(xs) { const n = xs.length, m = xs.reduce((a, b) => a + b, 0) / n; return { n, mean: m, var: xs.reduce((a, x) => a + (x - m) * (x - m), 0) / (n - 1) }; }
  /** 计数：values → 0..K 的频数（> K 的并进 K） */
  const tally = (values, K) => { const c = new Array(K + 1).fill(0); values.forEach(v => { c[Math.min(K, v)]++; }); return c; };
  /** 泊松的预测频数：0..K−1 各一格，最后一格是 ≥K */
  const poisExp = (l, K, N) => { const e = PR3.poisPmf(l, K).map(q => q * N); e.push(N * Math.max(0, 1 - PR3.poisCdf(l, K - 1))); return e; };
  const chi2 = (obs, exp) => obs.reduce((s, o, i) => s + (exp[i] > 0 ? (o - exp[i]) * (o - exp[i]) / exp[i] : 0), 0);
  const pTxt = p => (p < 0.001 ? '< 0.001' : f2(p));
  /** 泊松分位数：最小的 c 使 P(N ≤ c) ≥ 1 − eps */
  function poisQuantile(l, eps) {
    const k0 = Math.max(0, Math.floor(l - 12 * Math.sqrt(l) - 5));
    let s = k0 > 0 ? PR3.normCdf(k0 - 0.5, l, Math.sqrt(l)) : 0, k = k0;
    for (; k < l + 60 * Math.sqrt(l) + 200; k++) { s += PR3.pois(l, k); if (s >= 1 - eps) return k; }
    return k;
  }
  /** 泊松尾概率 P(N > c)（大 λ 时从左边可忽略处开始加） */
  function poisTail(l, c) {
    const k0 = Math.max(0, Math.floor(l - 12 * Math.sqrt(l) - 5));
    if (c < k0) return 1;
    let s = 0; for (let k = k0; k <= c; k++) s += PR3.pois(l, k);
    if (k0 > 0) s += PR3.normCdf(k0 - 0.5, l, Math.sqrt(l));
    return Math.max(0, 1 - s);
  }

  /** 计数柱状图的画布：k = 0..K，横轴自己写刻度（0 也要写） */
  function countPlot(parent, o) {
    const K = typeof o.K === 'function' ? o.K() : o.K;
    return new Plot(parent, {
      xmin: -1.1, xmax: K + 0.7, ymin: -o.ymax * 0.09, ymax: o.ymax, height: o.height || 250, minor: false, yaxis: false,
      xlabel: '', ylabel: '', xstep: 1, ystep: o.ystep, xfmt: () => '', yfmt: o.yfmt || (y => U.fmt(y, 2)),
      draw(p) {
        const c = C(), KK = typeof o.K === 'function' ? o.K() : K;
        const step = KK > 16 ? 2 : 1;
        for (let k = 0; k <= KK; k += step) p.label(String(k) + (o.lastPlus && k === KK ? '+' : ''), k, 0, { dy: 11, align: 'center', size: 11, num: true, color: c.muted });
        o.draw(p);
      },
    });
  }

  /* ---------- 数据 ---------- */
  /** 博尔特基耶维奇 1898：普鲁士军队 10 个军团 × 20 年，每"军团·年"被马踢死的人数 0..4 */
  const HORSES = [109, 65, 22, 3, 1];
  /** 卢瑟福、盖革、贝特曼 1910：2608 个 7.5 秒间隔里数到 k 个 α 粒子的间隔数，k = 0..14 */
  const RUTH = [57, 203, 383, 525, 532, 408, 273, 139, 45, 27, 10, 4, 0, 1, 1];
  /** 克拉克 1946：伦敦南部 576 个 1/4 平方千米的小方格，落了 0,1,2,3,4,≥5 枚 V-1 的格数（共 537 枚） */
  const CLARKE = [229, 211, 93, 35, 7, 1];
  /** 卢里亚、德尔布吕克 1943：20 个独立小培养物 · 同一大培养物的 10 份样品，各自的抗性菌落数 */
  const LD_IND = [1, 0, 3, 0, 0, 5, 0, 5, 0, 6, 107, 0, 0, 0, 1, 0, 0, 64, 0, 35];
  const LD_BULK = [14, 15, 13, 21, 15, 14, 26, 16, 20, 13];
  /** 世界杯 */
  const WC = () => PR3.WC2022;
  const TG = () => PR3.teamGoals();
  const LAM = () => PR3.lambda();

  Book.card({ id: 'd3-pois', chapter: 'poisson', name: '泊松分布', formula: 'P(X=k)=e^{-\\lambda}\\dfrac{\\lambda^k}{k!},\\quad k=0,1,2,\\dots', desc: '稀有事件发生的次数。只有一个参数：平均个数 $\\lambda$。均值与方差都等于 $\\lambda$；相邻两项之比 $\\lambda/k$，最高的柱在 $\\lfloor\\lambda\\rfloor$。' });
  Book.card({ id: 'd3-limit', chapter: 'poisson', name: '二项 → 泊松', formula: '\\binom nk\\Big(\\frac{\\lambda}{n}\\Big)^k\\Big(1-\\frac{\\lambda}{n}\\Big)^{n-k}\\to e^{-\\lambda}\\frac{\\lambda^k}{k!}', desc: '机会很多（$n$ 大）、每次都小（$p$ 小）、彼此独立：只剩 $np=\\lambda$ 要紧（泊松 1837）。误差（总变差距离）不超过 $np^2$（勒卡姆 1960）。' });
  Book.card({ id: 'd3-sum', chapter: 'poisson', name: '独立泊松之和', formula: 'X\\sim\\text{Pois}(\\lambda_1),\\ Y\\sim\\text{Pois}(\\lambda_2)\\ \\text{独立}\\ \\Rightarrow\\ X+Y\\sim\\text{Pois}(\\lambda_1+\\lambda_2)', desc: '两队合计进球、两块放射源合计计数，都还是泊松。反过来，从泊松里独立地筛掉一部分（校对改掉的错字），剩下的也是泊松。' });
  Book.card({ id: 'd3-overdisp', chapter: 'poisson', name: '过度离散', formula: '\\operatorname{Var}X=E[\\Lambda]+\\operatorname{Var}\\Lambda\\ \\ge\\ EX', desc: '强度 $\\Lambda$ 本身随机（各队强弱不同）时，数据比泊松更"散"：方差大于均值。伽马混合出负二项分布。偏离泊松，本身就是信息。' });

  if (!document.getElementById('css-d3-poisson')) {
    document.head.appendChild(el('style', { id: 'css-d3-poisson', text: [
      '.d3p-q .num-input { margin: .2em 0 .4em; }',
      '.d3p-fit { margin-top: 2px; }',
      '.d3p-fit .pr3-fit-wrap { margin: 4px 6px 2px; }',
      '.d3p-fit .pr3-fit th, .d3p-fit .pr3-fit td { padding: 1px 5px; }',
    ].join('\n') }));
  }

  Book.chapter({
    id: "poisson",
    title: "稀有的事",
    subtitle: "泊松分布",
    blurb: "机会很多、每次都很小：进球、马蹄、放射性计数，都服从同一个公式。",
    question: "一场 90 分钟的比赛几百次触球，平均却只有两三个进球。**为什么进球数、被马踢死的骑兵数、放射性计数都服从同一个公式？**",
    outro: "泊松分布数的是\"稀有事件发生了几次\"。下一章，我们问它们发生在什么时刻：连续的量与密度。",
    scenes: [
      /* ================= 1 叙事：普鲁士骑兵 ================= */
      {
        id: 'horses', kind: 'story', title: '普鲁士骑兵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const mH = moments(HORSES);
          U.paras(text, [
            '1898 年，在德国任教的统计学家拉迪斯劳斯·博尔特基耶维奇（Ladislaus von Bortkiewicz）出版了一本小书，书名叫《小数定律》。',
            '书里最出名的一张表来自普鲁士军队：10 个军团、20 年的记录，一共 200 个"军团·年"。每一格记的是：这个军团这一年里，有几名士兵被马踢死。',
            '大多数格子是 0，有 ' + HORSES[1] + ' 格是 1，最多的一格是 4。平均每个军团每年 ' + f2(mH.mean) + ' 人。',
            '这种事很少发生，机会却很多：每名士兵每天都和马打交道，而一次意外与另一次几乎互不相干。博尔特基耶维奇发现，这样的计数服从一个**只由平均数决定**的公式——六十年前泊松写下的那一个。',
            '右图的{p|蓝色轮廓}就是这个公式给出的预测。拖动 $\\lambda$，看它什么时候和{s|金色的数据}贴得最紧。',
            '这一章的主角就是这个公式。它不只管马蹄：一场球的进球、放射源每 7.5 秒放出的粒子、落在伦敦某个街区的飞弹，都服从它。',
          ]);
          let lam = 1.1;
          const F = W.figure(fig, { title: '200 个"军团·年"：被马踢死几人', legend: [['gold', '1898 年的数据'], ['blue', '泊松预测']] });
          const p = countPlot(F.body, {
            K: 4, ymax: 125, ystep: 25, height: 260, yfmt: y => String(Math.round(y)),
            draw(p) {
              const th = PR3.poisPmf(lam, 5).map(q => q * 200);
              PR.bars(p, { xs: U.range(5), theory: th, sample: HORSES });
              HORSES.forEach((v, k) => p.label(String(v), k, v, { dy: -9, align: 'center', size: 11, mono: true, color: C().gold }));
            },
          });
          const sL = W.slider({ label: '$\\lambda$', min: 0.2, max: 1.6, step: 0.01, value: lam, color: 'blue', fmt: v => f2(v), onInput: v => { lam = v; upd(); } });
          F.controls.append(sL);
          F.setCaption('数据：博尔特基耶维奇《小数定律》（1898）。蓝色轮廓 = $200\\times e^{-\\lambda}\\lambda^k/k!$。');
          const ro = W.readouts(fig);
          const rL = W.readout('$\\lambda$', { parent: ro, color: 'blue', big: true });
          const rM = W.readout('数据的平均数', { parent: ro, color: 'gold' });
          const rC = W.readout('离得多远（$\\chi^2$）', { parent: ro });
          function upd() {
            const obs = [HORSES[0], HORSES[1], HORSES[2], HORSES[3] + HORSES[4]];
            rL.set(f2(lam)); rM.set(f2(mH.mean)); rC.set(f2(chi2(obs, poisExp(lam, 3, 200))));
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：泊松分布 ================= */
      {
        id: 'pois', kind: 'lesson', title: '只靠平均数的分布',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '一场球谁也数不清有多少次"机会"，只知道平均进几个球。需要一个只靠平均数 $\\lambda$ 就能写出来的分布。' });
          U.paras(text, [
            '它就是**泊松分布**。西梅翁·德尼·泊松 1837 年在一本讨论法庭判决的书里，把它作为二项分布的极限写了出来（下一幕细讲）。',
          ]);
          W.keybox(text, {
            title: '泊松分布 $\\text{Pois}(\\lambda)$',
            tex: 'P(X=k)=\\cP{e^{-\\lambda}\\dfrac{\\lambda^k}{k!}},\\qquad k=0,1,2,\\dots',
            note: '$\\lambda$ 是平均个数。$e^{-\\lambda}$ 是"一个都没有"的概率。各项之和 $e^{-\\lambda}\\big(1+\\lambda+\\tfrac{\\lambda^2}{2!}+\\cdots\\big)=e^{-\\lambda}e^{\\lambda}=1$（$e^\\lambda$ 的泰勒展开，回看《瞬息》卷一第八章）。',
          });
          U.paras(text, [
            '主案例：2022 年世界杯每队每场（90 分钟）平均进 $\\lambda=' + U.fmt(LAM(), 4) + '$ 球。右图从这里出发，拖动 $\\lambda$ 看形状怎么变：',
            '**相邻两项之比** $P(k)/P(k-1)=\\lambda/k$：$k<\\lambda$ 时还在上升，$k>\\lambda$ 以后一路下降。所以最高的柱在 $\\lfloor\\lambda\\rfloor$（{a|朱框}；$\\lambda$ 是整数时并列两根）。',
            '$\\lambda$ 小时，大部分概率堆在 0 和 1，尾巴拖向右边；$\\lambda$ 大了，形状越来越对称，像一口钟（第五章）。',
          ]);
          W.steps(text, [
            '**均值**：$EX=\\sum_{k\\ge1}k\\,e^{-\\lambda}\\frac{\\lambda^k}{k!}=\\lambda\\sum_{k\\ge1}e^{-\\lambda}\\frac{\\lambda^{k-1}}{(k-1)!}=\\cE{\\lambda}$（后面的和就是全部概率之和 1）。',
            '**方差**：同样的办法给出 $E[X(X-1)]=\\lambda^2$，所以 $\\operatorname{Var}X=E[X(X-1)]+EX-(EX)^2=\\lambda^2+\\lambda-\\lambda^2=\\cE{\\lambda}$。',
            '**均值 = 方差 = $\\lambda$**。标准差 $\\sqrt\\lambda$，相对波动 $1/\\sqrt\\lambda$：平均越大，相对地越稳。第八幕要用到这一条。',
          ], { label: '下一步', onDone: () => ctx.award('d3-pois') });
          U.paras(text, ['再用模拟器按这个分布抽数（把 [0, 1) 里的均匀随机数一个个乘起来，乘到小于 $e^{-\\lambda}$ 为止，乘了几个减一就是抽出的数），看{s|金色的频率}长进{p|蓝色的轮廓}。']);

          let lam = LAM(), rng = PR.rng(1837), cnt = [], tot = 0, sum = 0, sum2 = 0;
          const Kof = () => Math.max(7, Math.ceil(lam + 4 * Math.sqrt(lam) + 1));
          const ymaxOf = () => Math.max(...PR3.poisPmf(lam, Kof() + 1)) * 1.22 + 0.02;
          const F = W.figure(fig, { title: '泊松分布的形状', legend: [['blue', '$e^{-\\lambda}\\lambda^k/k!$'], ['gold', '抽样的频率'], ['accent', '最高的柱']] });
          const p = countPlot(F.body, {
            K: Kof, ymax: 0.42, height: 260,
            draw(p) {
              const K = Kof(), xs = U.range(K + 1), th = PR3.poisPmf(lam, K + 1), mode = Math.floor(lam);
              PR.bars(p, { xs, theory: th, sample: tot ? xs.map(k => (cnt[k] || 0) / tot) : null, highlight: k => k === mode || (Math.abs(lam - Math.round(lam)) < 1e-9 && k === mode - 1) });
              p.seg(lam, 0, lam, p.v.ymax * 0.93, { color: Theme.a('violet', 0.8), width: 1.2, dash: [4, 3], glow: false });
              p.label('λ', lam, p.v.ymax * 0.95, { align: 'center', size: 13, math: true, color: C().violet });
            },
          });
          function view() { const K = Kof(); p.setView(-1.1 - K * 0.03, K + 0.7, -ymaxOf() * 0.09, ymaxOf()); }
          const sL = W.slider({ label: '$\\lambda$', min: 0.1, max: 12, step: 0.01, value: lam, color: 'blue', fmt: v => f2(v), onInput: v => { lam = v; reset(); view(); } });
          F.controls.append(sL);
          PR.simPanel(F.controls, {
            steps: [1, 10, 100, 10000], verb: '抽',
            onStep: n => { for (let i = 0; i < n; i++) { const x = PR3.samplePois(rng, lam); cnt[x] = (cnt[x] || 0) + 1; tot++; sum += x; sum2 += x * x; } upd(); if (tot >= 100) ctx.award('d3-pois'); },
            onReset: () => { rng = PR.rng(PR.seed()); reset(); },
          });
          const ro = W.readouts(fig);
          const r0 = W.readout('$P(X=0)=e^{-\\lambda}$', { parent: ro, color: 'blue' });
          const rMo = W.readout('最高的柱', { parent: ro, color: 'accent' });
          const rM = W.readout('样本均值', { parent: ro, color: 'gold' });
          const rV = W.readout('样本方差', { parent: ro, color: 'gold' });
          function reset() { cnt = []; tot = 0; sum = 0; sum2 = 0; upd(); }
          function upd() {
            r0.set(f3(Math.exp(-lam)));
            rMo.set(Math.abs(lam - Math.round(lam)) < 1e-9 && lam >= 1 ? (Math.round(lam) - 1) + ' 与 ' + Math.round(lam) : String(Math.floor(lam)));
            const m = sum / tot;
            rM.set(tot ? f3(m) : '—'); rV.set(tot > 1 ? f3((sum2 - tot * m * m) / (tot - 1)) : '—');
            p.request();
          }
          view(); upd();
        },
      },

      /* ================= 3 讲解：二项 → 泊松 ================= */
      {
        id: 'limit', kind: 'lesson', title: '机会很多，每次都小',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '进球是"机会很多、每次都小"的结果，本该用二项分布 $B(n,p)$；可谁也说不清 $n$ 是多少。好在 $n$ 大、$p$ 小时，只有 $np$ 要紧。' });
          U.paras(text, [
            '把 90 分钟切成 $n$ 段。段切得足够短，每段里最多进一球；每段进球的概率是 $p=\\lambda/n$，各段互不影响。于是一队的进球数是 $B(n,\\lambda/n)$。',
            '$n$ 取多少？切成 90 段（每分钟一段），一分钟里进两球的事偶尔也有；切成 5400 段（每秒一段）就几乎不会了。可算出来的分布几乎不随 $n$ 变：',
          ]);
          W.keybox(text, {
            title: '泊松极限定理',
            tex: '\\cA{\\binom nk\\Big(\\frac\\lambda n\\Big)^k\\Big(1-\\frac\\lambda n\\Big)^{n-k}}\\ \\xrightarrow{\\ n\\to\\infty\\ }\\ \\cP{e^{-\\lambda}\\frac{\\lambda^k}{k!}}',
            note: '$n$ 大、$p$ 小、$np=\\lambda$ 不变。勒卡姆 1960 年给出了误差的上界：两个分布的总变差距离 $\\tfrac12\\sum_k|b_k-\\pi_k|$ 不超过 $np^2=\\lambda^2/n$。',
          });
          U.paras(text, [
            '右图拖动 $n$：{a|朱色}是 $B(n,\\lambda/n)$，{p|蓝色轮廓}是泊松。$n=2$ 时差得很远，$n=90$ 时已经几乎看不出差别。',
            '这就是泊松分布到处都是的原因：只要"机会很多、每次都小、彼此独立"，到底有多少次机会、每次的概率各是多少，都不要紧——只剩下平均数 $\\lambda$。马蹄、进球、放射性衰变，只是 $\\lambda$ 不同。',
            '每次的概率甚至不必相同：$n$ 次独立试验的概率各是 $p_1,\\dots,p_n$ 时，成功次数仍近似 $\\text{Pois}(\\sum p_i)$，误差不超过 $\\sum p_i^2$（勒卡姆定理的完整形式）。',
          ]);
          let n = 5, lam = LAM();
          const nMin = () => Math.max(2, Math.ceil(lam));
          const bin = (k) => (k > n ? 0 : PR.binom(n, lam / n, k));
          const K = () => Math.max(7, Math.ceil(lam + 4 * Math.sqrt(lam) + 1));
          function tv() { let s = 0, tb = 0, tp = 0; for (let k = 0; k <= Math.min(n, 80); k++) { const b = bin(k), q = PR3.pois(lam, k); s += Math.abs(b - q); tb += b; tp += q; } return (s + Math.max(0, 1 - tb) + Math.max(0, 1 - tp)) / 2; }
          const F = W.figure(fig, { title: '$B(n,\\lambda/n)$ 与 $\\text{Pois}(\\lambda)$', legend: [['accent', '二项'], ['blue', '泊松']] });
          const p = countPlot(F.body, {
            K, ymax: 0.62, height: 260,
            draw(p) {
              const KK = K(), xs = U.range(KK + 1);
              PR.bars(p, { xs, theory: PR3.poisPmf(lam, KK + 1), sample: xs.map(bin), sColor: C().accent, w: 0.62 });
            },
          });
          function view() { const KK = K(), ym = Math.max(bin(0), bin(1), bin(Math.floor(lam)), PR3.pois(lam, Math.floor(lam))) * 1.2 + 0.02; p.setView(-1.1 - KK * 0.03, KK + 0.7, -ym * 0.09, ym); }
          const sN = W.slider({ label: '段数 $n$', min: 2, max: 10000, log: true, value: n, color: 'accent', fmt: v => PR.big(Math.round(v)), onInput: v => { n = Math.max(nMin(), Math.round(v)); upd(); if (n >= 100) ctx.award('d3-limit'); } });
          const sL = W.slider({ label: '$\\lambda=np$', min: 0.2, max: 8, step: 0.01, value: lam, color: 'blue', fmt: v => f2(v), onInput: v => { lam = v; n = Math.max(nMin(), n); upd(); } });
          F.controls.append(sN, sL);
          F.setCaption('朱色柱：把一段时间切成 $n$ 段、每段以 $\\lambda/n$ 的概率发生一次时，发生次数的分布。');
          const ro = W.readouts(fig);
          const rN = W.readout('每段的概率 $p=\\lambda/n$', { parent: ro, color: 'accent' });
          const rD = W.readout('总变差距离', { parent: ro, color: 'violet', big: true });
          const rB = W.readout('勒卡姆上界 $\\lambda^2/n$', { parent: ro });
          function upd() { rN.set(f3(lam / n) === '0.000' ? U.fmt(lam / n, 6) : f3(lam / n)); rD.set(U.fmt(tv(), 4)); rB.set(U.fmt(Math.min(1, lam * lam / n), 4)); view(); }
          upd();
        },
      },

      /* ================= 5 证明：泊松极限定理 ================= */
      {
        id: 'limitproof', kind: 'proof', title: '泊松极限定理',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '上一幕的极限，三步就能证完。固定 $k$，让 $n\\to\\infty$，每段的概率 $p=\\lambda/n$。先把二项概率拆成四块：',
            '$$\\binom nk\\frac{\\lambda^k}{n^k}\\Big(1-\\frac\\lambda n\\Big)^{n-k}=\\frac{\\lambda^k}{k!}\\cdot\\cA{\\frac{n(n-1)\\cdots(n-k+1)}{n^k}}\\cdot\\cE{\\Big(1-\\frac\\lambda n\\Big)^{n}}\\cdot\\cB{\\Big(1-\\frac\\lambda n\\Big)^{-k}}$$',
            '分别记作 $\\frac{\\lambda^k}{k!}\\cdot\\cA{a_n}\\cdot\\cE{b_n}\\cdot\\cB{c_n}$。右图画出三块随 $n$ 的变化（横轴是对数刻度）。',
          ]);
          W.steps(text, [
            '$\\cA{a_n}=1\\cdot\\big(1-\\frac1n\\big)\\big(1-\\frac2n\\big)\\cdots\\big(1-\\frac{k-1}n\\big)$。$k$ 是固定的，这是**有限个**趋于 1 的因子相乘，所以 $\\cA{a_n}\\to1$。',
            '$\\cE{b_n}=\\big(1-\\frac\\lambda n\\big)^n\\to e^{-\\lambda}$：这正是 $\\big(1+\\frac xn\\big)^n\\to e^x$ 取 $x=-\\lambda$（雅各布·伯努利的复利问题，回看《瞬息》卷一第一章）。',
            '$\\cB{c_n}=\\big(1-\\frac\\lambda n\\big)^{-k}\\to1$：指数 $-k$ 固定，底数趋于 1。',
            '极限相乘：$\\binom nk p^k(1-p)^{n-k}\\to\\frac{\\lambda^k}{k!}\\cdot1\\cdot e^{-\\lambda}\\cdot1=e^{-\\lambda}\\frac{\\lambda^k}{k!}$。对每一个 $k$ 都成立。',
          ], { label: '下一步' });
          W.qed(text);
          U.paras(text, [
            '关键在第一步：$k$ 固定、$n$ 趋于无穷，"$n$ 个里选 $k$ 个"约等于 $n^k/k!$。若 $k$ 跟着 $n$ 一起变大（比如 $p$ 不小、$k\\approx np$），这一步就不成立了——那是第五章正态近似的地盘。',
            '另一个角度：只有 $\\cE{b_n}$ 的极限不是 1。"一个都没有"的概率 $(1-p)^n\\approx e^{-np}$，泊松分布的 $e^{-\\lambda}$ 就是从这里来的。',
          ]);
          let k = 2, lam = 1.5, ln = 1.3;               // ln = log10 n
          const n = () => Math.pow(10, ln);
          const a = (N) => { let s = 1; for (let i = 1; i < k; i++) s *= Math.max(0, 1 - i / N); return s; };
          const b = N => Math.pow(Math.max(0, 1 - lam / N), N);
          const c = N => Math.pow(Math.max(1e-9, 1 - lam / N), -k);
          const lo = () => Math.log10(Math.max(1, k, lam * 1.02));
          const F = W.figure(fig, { title: '三块各自的极限', legend: [['accent', '$a_n$'], ['violet', '$b_n$'], ['green', '$c_n$']] });
          const p = new Plot(F.body, {
            xmin: -0.15, xmax: 4.1, ymin: -0.12, ymax: 1.75, height: 280, xstep: 1, ystep: 0.5, minor: false, xlabel: 'n', ylabel: '',
            xfmt: x => PR.big(Math.pow(10, x)), yfmt: y => U.fmt(y, 1),
            draw(p) {
              const cc = C(), L0 = lo();
              p.seg(-0.15, 1, 4.1, 1, { color: Theme.a('ink2', 0.5), width: 1, dash: [4, 4], glow: false });
              p.seg(-0.15, Math.exp(-lam), 4.1, Math.exp(-lam), { color: Theme.a('violet', 0.7), width: 1, dash: [4, 4], glow: false });
              p.tex('elam', '\\cE{e^{-\\lambda}}', 4.05, Math.exp(-lam), { dy: -12, ax: 1, size: 13 });
              const lim = f => x => (x < L0 ? null : Math.min(1.74, f(Math.pow(10, x))));
              p.fn(lim(a), { color: cc.accent, width: 2.2 });
              p.fn(lim(b), { color: cc.violet, width: 2.2 });
              p.fn(lim(c), { color: cc.green, width: 2.2 });
              p.vline(ln, { color: Theme.a('gold', 0.7) });
              [a, b, c].forEach((f, i) => { const v = f(n()); if (ln >= L0 && v < 1.74) p.dot(ln, v, { r: 4.2, color: [cc.accent, cc.violet, cc.green][i] }); });
            },
          });
          p.handle({ get: () => [ln, -0.05], set: x => { ln = U.clamp(x, lo(), 4); upd(); }, color: 'gold' });
          const sK = W.slider({ label: '$k$', min: 0, max: 6, step: 1, value: k, color: 'accent', onInput: v => { k = Math.round(v); ln = Math.max(ln, lo()); upd(); } });
          const sL = W.slider({ label: '$\\lambda$', min: 0.5, max: 4, step: 0.1, value: lam, color: 'violet', fmt: v => U.fmt(v, 1, { fixed: true }), onInput: v => { lam = v; ln = Math.max(ln, lo()); upd(); } });
          F.controls.append(sK, sL);
          F.setCaption('拖动横轴上的金点改变 $n$。灰虚线是 1，紫虚线是 $e^{-\\lambda}$。');
          const ro = W.readouts(fig);
          const rN = W.readout('$n$', { parent: ro, color: 'gold' });
          const rB = W.readout('二项 $b_k$', { parent: ro, color: 'accent' });
          const rP = W.readout('泊松 $\\pi_k$', { parent: ro, color: 'blue' });
          function upd() {
            const N = n(), bk = Math.pow(lam, k) / Math.exp(lgam(k + 1)) * a(N) * b(N) * c(N);
            rN.set(PR.big(Math.round(N))); rB.set(f3(bk)); rP.set(f3(PR3.pois(lam, k)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 讲解：两队合计 ================= */
      {
        id: 'sum', kind: 'lesson', title: '两队合计',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '一场比赛的总进球，是两队的进球相加。和的分布一般要逐项去凑，泊松却有一个省事的结论。' });
          U.paras(text, [
            '设两队的进球 $\\cA{X}\\sim\\text{Pois}(\\lambda_1)$、$\\cB{Y}\\sim\\text{Pois}(\\lambda_2)$，互不影响。总共 $n$ 球，要么 $X=0,Y=n$，要么 $X=1,Y=n-1$……把这些情形加起来：',
            '$$P(X+Y=n)=\\sum_{k=0}^{n}e^{-\\lambda_1}\\frac{\\lambda_1^k}{k!}\\,e^{-\\lambda_2}\\frac{\\lambda_2^{n-k}}{(n-k)!}=\\frac{e^{-(\\lambda_1+\\lambda_2)}}{n!}\\sum_{k=0}^n\\binom nk\\lambda_1^k\\lambda_2^{n-k}=e^{-(\\lambda_1+\\lambda_2)}\\frac{(\\lambda_1+\\lambda_2)^n}{n!}$$',
            '最后一步是二项式定理（卷一第二章）。',
          ]);
          W.keybox(text, {
            title: '独立泊松之和',
            tex: '\\cA{X}+\\cB{Y}\\sim\\cP{\\text{Pois}(\\lambda_1+\\lambda_2)}',
            note: '从"切成小段"看更直接：每一小段里，两队各以 $\\lambda_1/n$、$\\lambda_2/n$ 的概率进球，合起来约 $(\\lambda_1+\\lambda_2)/n$。反过来，已知一共进了 $n$ 球，第一队进的个数是 $B\\big(n,\\frac{\\lambda_1}{\\lambda_1+\\lambda_2}\\big)$。',
          });
          U.paras(text, [
            '**终极问题**：两队平均都是 $\\lambda=' + U.fmt(LAM(), 4) + '$ 时，一场的总进球应是 $\\text{Pois}(2\\lambda)=\\text{Pois}(' + U.fmt(2 * LAM(), 3) + ')$。下一幕拿 2022 年的 64 场来检验。',
            '右图：两队各自按自己的 $\\lambda$ 进球（朱、绿两串小点是各自的分布），模拟很多场，看{s|总进球的频率}长进 {p|$\\text{Pois}(\\lambda_1+\\lambda_2)$ 的轮廓}。',
          ]);
          let l1 = 1.6, l2 = 0.9, rng = PR.rng(2022), cnt = [], tot = 0, s1 = 0, s2 = 0;
          const K = () => Math.max(8, Math.ceil(l1 + l2 + 4 * Math.sqrt(l1 + l2) + 1));
          const F = W.figure(fig, { title: '两队的进球加起来', legend: [['accent', '$\\text{Pois}(\\lambda_1)$'], ['green', '$\\text{Pois}(\\lambda_2)$'], ['blue', '$\\text{Pois}(\\lambda_1+\\lambda_2)$'], ['gold', '模拟']] });
          const p = countPlot(F.body, {
            K, ymax: 0.5, height: 260,
            draw(p) {
              const cc = C(), KK = K(), xs = U.range(KK + 1);
              PR.bars(p, { xs, theory: PR3.poisPmf(l1 + l2, KK + 1), sample: tot ? xs.map(k => (cnt[k] || 0) / tot) : null });
              [[l1, cc.accent, -0.22], [l2, cc.green, 0.22]].forEach(([l, col, dx]) => xs.forEach(k => {
                const v = PR3.pois(l, k); if (v < 0.002) return;
                p.seg(k + dx, 0, k + dx, v, { color: Theme.a(col, 0.75), width: 1.4, glow: false }); p.dot(k + dx, v, { r: 3, color: col, glow: false, ring: 0 });
              }));
            },
          });
          function view() { const KK = K(), ym = Math.max(PR3.pois(l1, Math.floor(l1)), PR3.pois(l2, Math.floor(l2)), PR3.pois(l1 + l2, Math.floor(l1 + l2))) * 1.18 + 0.02; p.setView(-1.1 - KK * 0.03, KK + 0.7, -ym * 0.09, ym); }
          const sA = W.slider({ label: '$\\lambda_1$', min: 0.1, max: 4, step: 0.05, value: l1, color: 'accent', fmt: v => f2(v), onInput: v => { l1 = v; reset(); } });
          const sB = W.slider({ label: '$\\lambda_2$', min: 0.1, max: 4, step: 0.05, value: l2, color: 'green', fmt: v => f2(v), onInput: v => { l2 = v; reset(); } });
          F.controls.append(sA, sB);
          PR.simPanel(F.controls, {
            steps: [1, 10, 100, 10000], verb: '踢',
            onStep: n => { for (let i = 0; i < n; i++) { const x = PR3.samplePois(rng, l1) + PR3.samplePois(rng, l2); cnt[x] = (cnt[x] || 0) + 1; tot++; s1 += x; s2 += x * x; } upd(); if (tot >= 1000) ctx.award('d3-sum'); },
            onReset: () => { rng = PR.rng(PR.seed()); reset(); },
          });
          const ro = W.readouts(fig);
          const rS = W.readout('$\\lambda_1+\\lambda_2$', { parent: ro, color: 'blue', big: true });
          const r0 = W.readout('一球未进 $e^{-(\\lambda_1+\\lambda_2)}$', { parent: ro, color: 'blue' });
          const rM = W.readout('模拟：均值 / 方差', { parent: ro, color: 'gold' });
          function reset() { cnt = []; tot = 0; s1 = 0; s2 = 0; view(); upd(); }
          function upd() {
            const m = s1 / tot;
            rS.set(f2(l1 + l2)); r0.set(f3(Math.exp(-(l1 + l2))));
            rM.set(tot > 1 ? f2(m) + ' / ' + f2((s2 - tot * m * m) / (tot - 1)) + '<small class="muted">（' + PR.big(tot) + ' 场）</small>' : '—');
            p.request();
          }
          view(); upd();
        },
      },

      /* ================= 7 案例：64 场的进球 ================= */
      {
        id: 'worldcup', kind: 'case', tag: '体育', title: '64 场的进球',
        render(body, ctx) {
          const goals = TG(), N = goals.length, lam0 = LAM(), G = goals.reduce((a, b) => a + b, 0);
          const cnt = tally(goals, 7), obs5 = [cnt[0], cnt[1], cnt[2], cnt[3], N - cnt[0] - cnt[1] - cnt[2] - cnt[3]];
          const fit0 = poisExp(lam0, 4, N), chi0 = chi2(obs5, fit0), p0 = chi2p(chi0, 3);
          /* ---- 第一节：每队每场 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '数据：2022 年卡塔尔世界杯全部 ' + WC().length + ' 场比赛的比分（来源：维基百科"2022 FIFA World Cup"及各小组赛、淘汰赛页面）。只算 90 分钟（含补时）的进球，不算加时与点球。',
            '每场两队，共 ' + N + ' 个"队·场"，进了 ' + G + ' 球：每队每场平均 $\\lambda=' + G + '/' + N + '=' + U.fmt(lam0, 4) + '$。若进球服从泊松分布，' + N + ' 个队·场里一球未进的应该约有 $' + N + 'e^{-\\lambda}$ 个。',
          ]);
          let locked = false, ready = false;
          guessThen(s1.text, ctx, {
            id: 'v3.poisson.zeros',
            label: N + ' 个"队·场"里，实际上**一球未进**的有多少次？',
            min: 0, max: 80, step: 1, value: 25, fmt: v => Math.round(v) + ' 次', truth: cnt[0],
            onLockAlso: () => { locked = true; if (ready) upd(); },
          }, v => [
            W.callout(null, { kind: 'key', title: '实际 ' + cnt[0] + ' 次', text: '泊松的预测是 $' + N + 'e^{-' + U.fmt(lam0, 4) + '}\\approx' + f1(fit0[0]) + '$ 次，实际多了 ' + f1(cnt[0] - fit0[0]) + ' 次；另一头，进 1 球的实际 ' + cnt[1] + ' 次、预测 ' + f1(fit0[1]) + ' 次。' + (Math.abs(v - cnt[0]) <= 4 ? '你猜得很准。' : '') }),
            P('差这么多，还算不算"像泊松"？要有一把尺子量偏差。卡尔·皮尔逊 1900 年提出的 $\\chi^2$（卡方）是最常用的一把：每一格"实际减预测"的平方，除以预测，再加起来。'),
            W.keybox(null, { title: '拟合优度', tex: '\\chi^2=\\sum_{\\text{格}}\\frac{(\\cS{\\text{实际}}-\\cP{\\text{预测}})^2}{\\cP{\\text{预测}}}', note: '预测太小的格子要合并（这里 ≥ 4 球合成一格，共 5 格）。纯属随机摆动时，$\\chi^2$ 大约等于**自由度** = 格数 − 1 − 用数据估计的参数个数 = 5 − 1 − 1 = 3。' }),
            P('这里 $\\chi^2\\approx' + f2(chi0) + '$，$p\\approx' + f2(p0) + '$：即使进球真是泊松，随机摆动也有 ' + pct(p0, 0) + ' 的机会摆出这么大、或更大的偏差。**泊松模型大体站得住。**'),
            P('不过"0 球偏多、1 球偏少"这个模式，后面还会再见（第八幕：过度离散）。右图拖动 $\\lambda$，看 $\\chi^2$ 在哪里最小。'),
          ]);
          let lam = lam0;
          const F = W.figure(s1.fig, { title: '每队每场的进球（90 分钟）', legend: [['gold', '2022 年实际'], ['blue', '泊松预测']] });
          const p = countPlot(F.body, {
            K: 7, ymax: 50, ystep: 10, height: 230, yfmt: y => String(Math.round(y)),
            draw(p) {
              const th = PR3.poisPmf(lam, 8).map(q => q * N);
              PR.bars(p, { xs: U.range(8), theory: th, sample: locked ? cnt : null, highlight: k => k === 0 });
              if (locked) cnt.forEach((v, k) => { if (v) p.label(String(v), k, v, { dy: -9, align: 'center', size: 11, mono: true, color: C().gold }); });
              else p.label('锁定猜测后显示实际数据', 3.5, 40, { align: 'center', size: 12, color: C().muted });
            },
          });
          const sL = W.slider({ label: '$\\lambda$', min: 0.8, max: 2, step: 0.005, value: lam, color: 'blue', fmt: v => U.fmt(v, 3, { fixed: true }), onInput: v => { lam = v; upd(); } });
          F.controls.append(sL);
          const tblBox = el('div', { class: 'd3p-fit' });
          F.el.insertBefore(tblBox, F.caption);
          F.setCaption('$\\chi^2$ 合并 ≥ 4 球为一格；$p$ 值按 3 个自由度。');
          const ro = W.readouts(s1.fig);
          const rL = W.readout('$\\lambda$', { parent: ro, color: 'blue' });
          const rC = W.readout('$\\chi^2$', { parent: ro, color: 'violet', big: true });
          const rP = W.readout('$p$ 值', { parent: ro });
          function upd() {
            const ex = poisExp(lam, 4, N);
            rL.set(U.fmt(lam, 3, { fixed: true }));
            tblBox.innerHTML = '';
            if (locked) {
              const ft = PR3.fitTable(tblBox, obs5, ex, ['0', '1', '2', '3', '≥4'], { params: 1, labelHead: '进球' });
              rC.set(f2(ft.chi2)); rP.set(pTxt(chi2p(ft.chi2, 3)));
            } else { rC.set('?'); rP.set('?'); }
            p.request();
          }
          ready = true; upd();

          /* ---- 第二节：每场总进球 ---- */
          const s2 = L.split(body);
          const tot = WC().map(m => m.x + m.y), tc = tally(tot, 8);
          const ex2 = poisExp(2 * lam0, 6, WC().length), ob2 = tc.slice(0, 6).concat([tc.slice(6).reduce((a, b) => a + b, 0)]);
          const c2 = chi2(ob2, ex2), pp2 = chi2p(c2, 5);
          U.paras(s2.text, [
            '上一幕说：两队的进球若各自是泊松、彼此独立，一场的总进球就是 $\\text{Pois}(2\\lambda)=\\text{Pois}(' + U.fmt(2 * lam0, 3) + ')$。把 64 场的总进球排出来（右图）。',
            '拟合同样不坏：合并 ≥ 6 球后 $\\chi^2\\approx' + f2(c2) + '$，自由度 5，$p\\approx' + f2(pp2) + '$。最悬殊的是西班牙 7:0 哥斯达黎加，最多的是英格兰 6:2 伊朗。',
            '一个看点是 **0:0**：实际 ' + tc[0] + ' 场，模型只给 ' + f1(ex2[0]) + ' 场。第七章会看到，这不是"总进球"的毛病：两队的进球并不完全独立——迪克森与科尔斯 1997 年在英格兰联赛的数据里也发现了低比分偏多，并给模型加了修正。',
            '按"再踢一届"：用模型模拟一届 64 场，白点是模拟的结果。真实数据离蓝色轮廓有多远，一届模拟也差不多离得那么远——64 场太少，摆动本来就大。',
          ]);
          let rngW = PR.rng(64), simC = null, simG = 0;
          const F2 = W.figure(s2.fig, { title: '每场的总进球（90 分钟）', legend: [['gold', '2022 年实际'], ['blue', '$\\text{Pois}(2\\lambda)$'], ['ink2', '模拟一届']] });
          const q = countPlot(F2.body, {
            K: 8, ymax: 19, ystep: 5, height: 240, yfmt: y => String(Math.round(y)),
            draw(p) {
              PR.bars(p, { xs: U.range(9), theory: PR3.poisPmf(2 * lam0, 9).map(v => v * 64), sample: tc, highlight: k => k === 0 });
              if (simC) simC.forEach((v, k) => { if (k <= 8 && v) p.dot(k, v, { r: 4, color: C().ink, glow: false }); });
            },
          });
          F2.controls.append(W.btn('再踢一届（模拟）', () => {
            simC = new Array(9).fill(0); simG = 0;
            for (let i = 0; i < 64; i++) { const g = PR3.samplePois(rngW, lam0) + PR3.samplePois(rngW, lam0); simG += g; simC[Math.min(8, g)]++; }
            updQ();
          }, { small: true, kind: 'primary', icon: 'refresh' }));
          F2.setCaption('$\\text{Pois}(2\\lambda)$ 的预测：0 球 ' + f1(ex2[0]) + ' 场、1 球 ' + f1(ex2[1]) + ' 场、2 球 ' + f1(ex2[2]) + ' 场……');
          const ro2 = W.readouts(s2.fig);
          const rT = W.readout('实际总进球', { parent: ro2, color: 'gold' });
          const r00 = W.readout('0:0 · 实际 / 模型', { parent: ro2, color: 'accent' });
          const rS = W.readout('模拟一届：总进球 / 0 球场次', { parent: ro2 });
          function updQ() { rT.set(G + ' 球'); r00.set(tc[0] + ' / ' + f1(ex2[0])); rS.set(simC ? simG + ' 球 / ' + simC[0] + ' 场' : '—'); q.request(); }
          updQ();
        },
      },

      /* ================= 8 讲解：过度离散 ================= */
      {
        id: 'overdisp', kind: 'lesson', title: '方差比均值大',
        render(body, ctx) {
          const goals = TG(), N = goals.length, M = momentsOf(goals), D = M.var / M.mean;
          const cnt = tally(goals, 7), freq = cnt.map(v => v / N);
          const dFit = Math.sqrt((D - 1) / M.mean);
          /* ---- 第一节：强弱混合 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '泊松的方差必须等于均值。2022 年每队每场进球的方差却是均值的 ' + f2(D) + ' 倍，一个 $\\lambda$ 解释不了。' });
          U.paras(s1.text, [
            '128 个队·场：均值 ' + U.fmt(M.mean, 4) + '，样本方差 ' + f2(M.var) + '，比值 ' + f2(D) + '。方差大于均值，叫**过度离散**。',
            '最自然的解释：各队的 $\\lambda$ 不一样。西班牙 7:0 哥斯达黎加那一场，两队显然不是同一个 $\\lambda$。把强队、弱队的进球混在一起，0 球（弱队）和 3 球以上（强队）都多出来，中间的 1 球变少——正是上一幕看到的模式。',
          ]);
          W.keybox(s1.text, {
            title: '泊松混合',
            tex: '\\operatorname{Var}X=\\underbrace{E[\\Lambda]}_{\\text{平均的泊松方差}}+\\underbrace{\\operatorname{Var}\\Lambda}_{\\text{强度的差异}}\\ \\ge\\ EX',
            note: '先随机抽一个强度 $\\Lambda$，再按 $\\text{Pois}(\\Lambda)$ 进球。这是全方差公式（卷四细讲）。只要各队强度不全相同，方差就大于均值。',
          });
          U.paras(s1.text, [
            '右图是最简单的示意：一半队伍强度 $\\lambda(1+d)$，一半 $\\lambda(1-d)$，平均仍是 $\\lambda$。方差 / 均值 $=1+\\lambda d^2$。拖动差距 $d$，{e|紫色的混合分布}越拉越宽。',
            '$d\\approx' + f2(dFit) + '$ 时比值正好是 ' + f2(D) + '：强队约 ' + f2(M.mean * (1 + dFit)) + ' 球、弱队约 ' + f2(M.mean * (1 - dFit)) + ' 球。',
          ]);
          let d = 0;
          const mix = k => 0.5 * PR3.pois(M.mean * (1 + d), k) + 0.5 * PR3.pois(M.mean * (1 - d), k);
          const F = W.figure(s1.fig, { title: '一半强队、一半弱队', legend: [['gold', '2022 年'], ['blue', '单一泊松'], ['violet', '混合']] });
          const p = countPlot(F.body, {
            K: 7, ymax: 0.42, ystep: 0.1, height: 250,
            draw(p) {
              const cc = C(), xs = U.range(8);
              PR.bars(p, { xs, theory: PR3.poisPmf(M.mean, 8), sample: freq });
              p.path(xs.map(k => [k, mix(k)]), { color: cc.violet, width: 2 });
              xs.forEach(k => p.dot(k, mix(k), { r: 4, color: cc.violet }));
            },
          });
          const sD = W.slider({ label: '强弱差距 $d$', min: 0, max: 0.9, step: 0.01, value: d, color: 'violet', fmt: v => f2(v), onInput: v => { d = v; upd(); if (d >= 0.4) ctx.award('d3-overdisp'); } });
          F.controls.append(sD);
          F.setCaption('这只是示意：真实的强弱不止两档。');
          const ro = W.readouts(s1.fig);
          const rR = W.readout('混合：方差 / 均值', { parent: ro, color: 'violet', big: true });
          const rD = W.readout('2022 年', { parent: ro, color: 'gold' });
          const rS = W.readout('强队 / 弱队的 $\\lambda$', { parent: ro });
          function upd() { rR.set(f2(1 + M.mean * d * d)); rD.set(f2(D)); rS.set(f2(M.mean * (1 + d)) + ' / ' + f2(M.mean * (1 - d))); p.request(); }
          upd();

          /* ---- 第二节：负二项 ---- */
          const s2 = L.split(body);
          const r = M.mean * M.mean / (M.var - M.mean), pp = M.mean / M.var;
          const obs = [cnt[0], cnt[1], cnt[2], cnt[3], N - cnt[0] - cnt[1] - cnt[2] - cnt[3]];
          const exP = poisExp(M.mean, 4, N);
          const exNB = [0, 1, 2, 3].map(k => N * PR3.negbin(r, pp, k)); exNB.push(N - exNB.reduce((a, b) => a + b, 0));
          const cP = chi2(obs, exP), cNB = chi2(obs, exNB);
          U.paras(s2.text, [
            '如果强度 $\\Lambda$ 不是两档，而是连续地分布（伽马分布），混合出来的是**负二项分布**——第二章"第 $r$ 次成功之前失败了几次"的那个，只是这里 $r$ 可以不是整数。',
            '按**矩估计**：让它的均值、方差分别等于数据的 ' + U.fmt(M.mean, 4) + ' 与 ' + f2(M.var) + '，解出 $p=\\bar x/s^2\\approx' + f3(pp) + '$，$r=\\dfrac{\\bar x^2}{s^2-\\bar x}\\approx' + U.fmt(r, 1, { fixed: true }) + '$。',
            '右图切换两个模型。负二项的 $\\chi^2$ 小得多（' + f2(cNB) + ' 对 ' + f2(cP) + '），可别急着宣布它"更对"：它多用了一个参数，而 128 个数据不算多；上一幕的 $p\\approx' + f2(chi2p(cP, 3)) + '$ 说明泊松也没有被推翻。',
            '足球建模的常见做法，是给每支球队各自一个进攻强度、一个防守强度，每场仍用泊松（马厄 1982）。**终极问题**：决赛不该用平均的 ' + U.fmt(M.mean, 4) + '，而要给阿根廷、法国各自一个 $\\lambda$——终章用两队决赛前 6 场的数据来估计。',
          ]);
          let model = 1;
          const F2 = W.figure(s2.fig, { title: '泊松 vs 负二项', legend: [['gold', '2022 年'], ['blue', '模型预测']] });
          const q = countPlot(F2.body, {
            K: 7, ymax: 50, ystep: 10, height: 220, yfmt: y => String(Math.round(y)),
            draw(p) {
              const xs = U.range(8);
              const th = model ? xs.map(k => N * PR3.negbin(r, pp, k)) : PR3.poisPmf(M.mean, 8).map(v => v * N);
              PR.bars(p, { xs, theory: th, sample: cnt });
            },
          });
          const tblBox = el('div', { class: 'd3p-fit' });
          F2.el.insertBefore(tblBox, F2.caption);
          F2.controls.append(W.seg([{ label: '泊松（1 个参数）', value: 0 }, { label: '负二项（2 个参数）', value: 1 }], { value: model, onChange: v => { model = v; upd2(); ctx.award('d3-overdisp'); } }));
          F2.setCaption('自由度：泊松 5 − 1 − 1 = 3，负二项 5 − 1 − 2 = 2。');
          const ro2 = W.readouts(s2.fig);
          const rC = W.readout('$\\chi^2$', { parent: ro2, color: 'violet', big: true });
          const rP = W.readout('$p$ 值', { parent: ro2 });
          function upd2() {
            tblBox.innerHTML = '';
            const ft = PR3.fitTable(tblBox, obs, model ? exNB : exP, ['0', '1', '2', '3', '≥4'], { params: model ? 2 : 1, labelHead: '进球', expHead: model ? '{p|负二项}' : '{p|泊松}' });
            rC.set(f2(ft.chi2)); rP.set(pTxt(chi2p(ft.chi2, ft.df)));
            q.request();
          }
          upd2();
        },
      },

      /* ================= 9 应用：α 粒子计数 ================= */
      {
        id: 'rutherford', kind: 'world', tag: '物理学', title: 'α 粒子计数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const MR = moments(RUTH), n = MR.n, lam = MR.mean, tot = Math.round(lam * n);
          const exAt3 = n * PR3.pois(lam, 3);
          U.paras(text, [
            '1910 年，欧内斯特·卢瑟福与汉斯·盖革在曼彻斯特数一块放射源放出的 α 粒子，把结果和数学家哈里·贝特曼推出的公式比较，发表在《哲学杂志》上。',
            '他们把记录切成 ' + PR.big(n) + ' 个 7.5 秒（1/8 分钟）的间隔，一共数到 ' + PR.big(tot) + ' 个粒子，平均每个间隔 ' + f2(lam) + ' 个。',
            '每个原子核什么时候衰变，彼此无关；单个原子在 7.5 秒里衰变的概率又小得惊人——可原子多得数不清。这正是"机会很多、每次都小"。',
            '恰好数到 3 个粒子的间隔，观测 ' + RUTH[3] + ' 个，泊松算出 ' + Math.round(exAt3) + ' 个。整张表的方差 / 均值是 ' + f2(MR.var / MR.mean) + '，几乎正好是 1。',
            '右图切到"模拟计数器"：每个间隔按 $\\text{Pois}(' + f2(lam) + ')$ 抽一个数。一次模拟 2608 个间隔，与 1910 年的表并排比一比——真实数据的摆动，和模拟的摆动一样大。',
          ]);
          let mode = 0, rng = PR.rng(1910), sim = [], simN = 0;
          const F = W.figure(fig, { title: '每 7.5 秒数到几个 α 粒子', legend: [['gold', '1910 年的数据 / 模拟'], ['blue', '泊松预测']] });
          const p = countPlot(F.body, {
            K: 14, ymax: 600, ystep: 100, height: 250, yfmt: y => String(Math.round(y)),
            draw(p) {
              const xs = U.range(15), data = mode === 0 ? RUTH : xs.map(k => (simN ? (sim[k] || 0) * n / simN : 0));
              PR.bars(p, { xs, theory: PR3.poisPmf(lam, 15).map(v => v * n), sample: data, highlight: k => k === 3 });
            },
          });
          const seg = W.seg([{ label: '1910 年的数据', value: 0 }, { label: '模拟计数器', value: 1 }], { value: mode, onChange: v => { mode = v; if (v === 1 && !simN) run(n); upd(); } });
          F.controls.append(seg);
          PR.simPanel(F.controls, {
            steps: [1, 100, 2608], verb: '数',
            onStep: k => { mode = 1; seg.value = 1; run(k); },
            onReset: () => { rng = PR.rng(PR.seed()); sim = []; simN = 0; upd(); },
          });
          function run(k) { for (let i = 0; i < k; i++) { const x = PR3.samplePois(rng, lam); sim[x] = (sim[x] || 0) + 1; simN++; } upd(); }
          F.setCaption('模拟按 2608 个间隔折算；$\\chi^2$ 把 ≥ 10 个并成一格。');
          const ro = W.readouts(fig);
          const rN = W.readout('间隔数', { parent: ro });
          const rD = W.readout('方差 / 均值', { parent: ro, color: 'gold' });
          const rC = W.readout('$\\chi^2$（9 个自由度）', { parent: ro, color: 'violet' });
          function upd() {
            const data = mode === 0 ? RUTH : U.range(15).map(k => sim[k] || 0), nn = mode === 0 ? n : simN;
            rN.set(PR.big(nn));
            if (nn > 1) {
              const m = moments(data.map(v => v || 0)); rD.set(f3(m.var / m.mean));
              const obs = data.slice(0, 10).concat([data.slice(10).reduce((a, b) => a + (b || 0), 0)]);
              const c = chi2(obs, poisExp(lam, 10, nn)); rC.set(nn >= 500 ? f2(c) + '（p ≈ ' + pTxt(chi2p(c, 9)) + '）' : '—');
            } else { rD.set('—'); rC.set('—'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 案例：伦敦的飞弹 ================= */
      {
        id: 'v1', kind: 'case', tag: '军事史', title: '伦敦的飞弹',
        render(body, ctx) {
          const NC = 576, NB = 537, G = 24, lam = NB / NC;
          const ex = poisExp(lam, 5, NC), c0 = chi2(CLARKE, ex), p0 = chi2p(c0, 4);
          /** 在 24×24 的格子里撒 537 个点；aim：瞄准的比例（示意的聚集模型） */
          function scatter(seed, aim) {
            const r = PR.rng(seed), tr = PR.rng(1944), T = U.range(6).map(() => [3 + 18 * tr(), 3 + 18 * tr()]);
            const pts = [];
            for (let i = 0; i < NB; i++) {
              if (r() < aim) { const t = T[r.int(T.length)]; let x, y; do { x = t[0] + 1.3 * r.normal(); y = t[1] + 1.3 * r.normal(); } while (x < 0 || x >= G || y < 0 || y >= G); pts.push([x, y]); }
              else pts.push([G * r(), G * r()]);
            }
            const cells = new Array(G * G).fill(0);
            pts.forEach(([x, y]) => { cells[Math.floor(y) * G + Math.floor(x)]++; });
            return { pts, cells, hist: tally(cells, 5) };
          }
          function mapPlot(parent, get) {
            return new Plot(parent, {
              xmin: -0.5, xmax: G + 0.5, ymin: -0.5, ymax: G + 0.5, equal: true, height: 230, axes: false, grid: false,
              draw(p) {
                const S = get(), cc = C();
                p.px(g => {
                  const w = Math.abs(p.sx(1)), h = Math.abs(p.sy(1));
                  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
                    const k = S.cells[j * G + i];
                    g.fillStyle = k === 0 ? Theme.a('ink2', 0.05) : k >= 4 ? Theme.a('accent', 0.55) : Theme.a('gold', 0.1 + 0.14 * k);
                    g.fillRect(p.X(i) + 0.5, p.Y(j + 1) + 0.5, w - 1, h - 1);
                  }
                  g.fillStyle = cc.ink;
                  S.pts.forEach(([x, y]) => { g.fillRect(p.X(x) - 0.9, p.Y(y) - 0.9, 1.8, 1.8); });
                });
                p.rect(0, 0, G, G, { color: Theme.a('ink2', 0.6), width: 1, glow: false });
              },
            });
          }
          function histPlot(parent, get, o) {
            return countPlot(parent, {
              K: 5, ymax: o.ymax || 260, ystep: 50, height: o.height || 200, yfmt: y => String(Math.round(y)), lastPlus: true,
              draw(p) {
                const S = get();
                PR.bars(p, { xs: U.range(6), theory: ex, sample: o.data ? CLARKE : S.hist, w: 0.6 });
                if (o.data) S.hist.forEach((v, k) => p.dot(k, v, { r: 3.6, color: C().ink, glow: false }));
              },
            });
          }

          /* ---- 第一节：克拉克的拟合 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '1944 年夏天，德国开始向伦敦发射 V-1 飞弹。伦敦人觉得落点扎堆：有的街区一再被炸，有的毫发无损。飞弹能瞄准吗？',
            '1946 年，英国精算师 R. D. 克拉克在《精算师学会杂志》上发表了一篇一页多的短文。他把伦敦南部一块 144 平方千米的区域分成 ' + NC + ' 个 1/4 平方千米的小方格，数每格落了几枚。一共 ' + NB + ' 枚，平均每格 $\\lambda=' + NB + '/' + NC + '\\approx' + f3(lam) + '$ 枚。',
            '如果飞弹只是"大致朝伦敦打"，在这片区域里随机落下，一个格子就有 ' + NB + ' 次机会、每次 $1/' + NC + '$ 的概率被击中：$B(' + NB + ',\\tfrac1{' + NC + '})$，几乎就是 $\\text{Pois}(' + f3(lam) + ')$。',
            '对照表（右下）：$\\chi^2\\approx' + f2(c0) + '$，4 个自由度，$p\\approx' + f2(p0) + '$——吻合得出奇地好。克拉克据此认为：没有证据表明飞弹能瞄准比这些小方格更小的目标，"扎堆"是随机落点本来的样子。',
            '右上是一张**模拟**的地图：' + NB + ' 个点均匀随机地撒在 24×24 格里，颜色越暖、格子里的点越多。随机，看起来也是一团一团的。直方图里的白点是这张模拟地图的计数。',
          ]);
          let seed = 1946, S1 = scatter(seed, 0);
          const F = W.figure(s1.fig, { title: '模拟：537 个随机落点', legend: [['gold', '落点多的格子'], ['accent', '4 枚以上']] });
          const m1 = mapPlot(F.body, () => S1);
          F.controls.append(W.btn('再撒一次', () => { seed = PR.seed(); S1 = scatter(seed, 0); m1.request(); h1.request(); upd(); }, { small: true, kind: 'primary', icon: 'refresh' }));
          const F1b = W.figure(s1.fig, { title: '每格落了几枚', legend: [['gold', '1946 年的数据'], ['blue', '泊松'], ['ink2', '模拟']] });
          const h1 = histPlot(F1b.body, () => S1, { data: true, height: 190 });
          const tb = el('div', { class: 'd3p-fit' }); F1b.el.insertBefore(tb, F1b.caption);
          PR3.fitTable(tb, CLARKE, ex, ['0', '1', '2', '3', '4', '≥5'], { params: 1, labelHead: '枚数' });
          const ro = W.readouts(s1.fig);
          const rE = W.readout('模拟：空格子', { parent: ro, color: 'gold' });
          const rM = W.readout('模拟：最多的一格', { parent: ro, color: 'accent' });
          function upd() { rE.set(S1.hist[0] + ' 格（实际 ' + CLARKE[0] + '）'); rM.set(Math.max(...S1.cells) + ' 枚'); }
          upd();

          /* ---- 第二节：如果能瞄准 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '反过来想：如果飞弹**能**瞄准，数据会是什么样？右图是一个示意模型：一部分飞弹瞄向 6 个目标（落点散在目标周围一两格内），其余照旧随机。',
            '瞄准的比例一大，地图上出现几团浓斑；直方图上，0 枚的格子和 4 枚以上的格子同时变多，1 枚的变少——又是**过度离散**，$\\chi^2$ 迅速变大。',
            '克拉克的数据没有这个样子。这一章反复出现同一个思路：**先假设"纯随机"，算出泊松的预测，再看数据偏离了多少、往哪边偏。** 终章会把这个案例完整复盘一遍：从均匀落点（二维的随机向量）到每格的计数。',
          ]);
          let aim = 0.3, S2 = scatter(7, aim);
          const F2 = W.figure(s2.fig, { title: '示意：一部分飞弹瞄准目标', legend: [['gold', '落点多的格子'], ['accent', '4 枚以上']] });
          const m2 = mapPlot(F2.body, () => S2);
          F2.controls.append(W.slider({ label: '瞄准的比例', min: 0, max: 0.8, step: 0.01, value: aim, color: 'accent', fmt: v => pct(v, 0), onInput: v => { aim = v; S2 = scatter(7, aim); m2.request(); h2.request(); upd2(); } }));
          const F2b = W.figure(s2.fig, { title: '每格落了几枚', legend: [['gold', '模拟'], ['blue', '泊松']] });
          const h2 = histPlot(F2b.body, () => S2, { ymax: 470, height: 180 });
          const ro2 = W.readouts(s2.fig);
          const rD = W.readout('方差 / 均值', { parent: ro2, color: 'gold' });
          const rC = W.readout('$\\chi^2$（对泊松）', { parent: ro2, color: 'violet' });
          function upd2() { const m = momentsOf(S2.cells); rD.set(f2(m.var / m.mean)); rC.set(f1(chi2(S2.hist, ex))); }
          upd2();
        },
      },

      /* ================= 11 应用：突变是随机的 ================= */
      {
        id: 'luria', kind: 'world', tag: '生物学', title: '突变是随机的',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const mI = momentsOf(LD_IND), mB = momentsOf(LD_BULK);
          U.paras(text, [
            '细菌遇到能杀死它的噬菌体，总有极少数活下来，而且后代也抗。1940 年代初的争论是：抗性是**遇到病毒之后被诱导出来的**，还是**早就随机突变出来、碰巧派上了用场**？',
            '1943 年，萨尔瓦多·卢里亚和马克斯·德尔布吕克想出一个办法：不看平均数，看**波动**。把细菌分到许多小管里各自长大，再分别铺到有病毒的平板上，数每管长出多少抗性菌落。',
          ]);
          let locked = false, ready = false;
          guessThen(text, ctx, {
            id: 'v3.poisson.luria',
            label: '如果抗性是遇到病毒时才被诱导出来的（每个细菌各自以很小的概率变成抗性），各管的抗性菌落数会是什么样？',
            choices: [{ label: '近似泊松：方差 ≈ 均值', value: 'pois' }, { label: '忽多忽少：方差远大于均值', value: 'big' }, { label: '几乎相同：方差远小于均值', value: 'small' }],
            truth: 'pois',
            onLockAlso: () => { locked = true; if (ready) upd(); },
          }, v => [
            W.callout(null, { kind: 'key', title: '诱导 ⇒ 泊松', text: '每管里有大量细菌，每个各自以很小的概率被诱导——正是"机会很多、每次都小、彼此独立"。各管的个数近似泊松，方差 ≈ 均值。' + (v === 'pois' ? '你猜对了。' : '') }),
            P('随机突变则不同：突变若发生在某管生长的早期，它的后代会繁衍成一大群（"中大奖"）；多数管里突变来得晚、或者根本没有，只有零星几个。方差会远大于均值。'),
            P('实验结果（右图）：20 个独立小管的抗性菌落数从 0 到 ' + Math.max(...LD_IND) + '，方差 / 均值约 ' + U.fmt(mI.var / mI.mean, 0) + '；而从同一个大培养物里取的 10 份样品都在 ' + Math.min(...LD_BULK) + ' 到 ' + Math.max(...LD_BULK) + ' 之间，方差 / 均值约 ' + f1(mB.var / mB.mean) + '——计数本身的误差只有这么大。**突变是随机发生的，与病毒无关。**'),
            P('这个"波动试验"是细菌遗传学的起点之一。卢里亚、德尔布吕克与赫尔希分享了 1969 年的诺贝尔生理学或医学奖。'),
          ]);
          U.paras(text, ['右图的模拟用示意参数：诱导模型每管按泊松抽数；随机突变模型让细菌一代代倍增，每次分裂以很小的概率突变，突变体的后代都抗。']);
          const G = 30, mu = 0.6 / Math.pow(2, G);
          let seed = 9, simI = [], simR = [];
          function sim() {
            const r = PR.rng(seed);
            simI = U.range(20).map(() => PR3.samplePois(r, mI.mean));
            simR = U.range(20).map(() => { let m = 0; for (let t = 0; t < G; t++) m = 2 * m + PR3.samplePois(r, mu * Math.pow(2, t)); return m; });
          }
          sim();
          const yv = v => Math.log10(1 + v);
          const COLS = [['数据：独立小管', () => LD_IND, 'gold'], ['数据：同一大管', () => LD_BULK, 'gold'], ['模拟：诱导', () => simI, 'blue'], ['模拟：随机突变', () => simR, 'violet']];
          const F = W.figure(fig, { title: '各管的抗性菌落数（对数刻度）', legend: [['gold', '1943 年的数据'], ['blue', '诱导（泊松）'], ['violet', '随机突变（示意）']] });
          const p = new Plot(F.body, {
            xmin: -0.4, xmax: 4.1, ymin: -0.35, ymax: 4.2, height: 270, axes: false, grid: false,
            draw(p) {
              const cc = C();
              [0, 1, 10, 100, 1000, 10000].forEach(v => { p.seg(0.1, yv(v), 4.05, yv(v), { color: Theme.a('ink2', 0.12), width: 1, glow: false }); p.label(PR.big(v), 0.05, yv(v), { align: 'right', size: 10.5, num: true, color: cc.muted }); });
              COLS.forEach(([lab, get, col], i) => {
                const x = 0.62 + i, show = locked;
                p.label(lab, x, -0.2, { align: 'center', size: 11, color: cc.ink2 });
                if (!show) { if (i === 0) p.label('锁定猜测后显示', 2.1, 2, { align: 'center', size: 12, color: cc.muted }); return; }
                const vs = get().slice().sort((a, b) => a - b), seen = {};
                vs.forEach(v => { const key = Math.round(yv(v) * 20); seen[key] = (seen[key] || 0) + 1; const off = (seen[key] - 1) * 0.07 * (seen[key] % 2 ? 1 : -1); p.dot(x + off, Math.min(4.1, yv(v)), { r: 3.6, color: cc[col], glow: false }); });
              });
            },
          });
          F.controls.append(W.btn('再模拟一次（各 20 管）', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'primary', icon: 'refresh' }));
          F.setCaption('读数是各列的方差 / 均值。数据据卢里亚与德尔布吕克 1943 年发表在《遗传学》上的论文中的一组实验。');
          const ro = W.readouts(fig);
          const RS = COLS.map(([lab, , col]) => W.readout(lab.replace('：', ' · '), { parent: ro, color: col }));
          function upd() { COLS.forEach(([, get], i) => { const m = momentsOf(get()); RS[i].set(locked ? (m.mean > 0 ? U.fmt(m.var / m.mean, m.var / m.mean >= 10 ? 0 : 2) : '—') : '?'); }); p.request(); }
          ready = true; upd();
        },
      },

      /* ================= 12 高观点：偏离泊松就是信息 ================= */
      {
        id: 'info', kind: 'deep', title: '偏离泊松，本身就是信息',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          /** 示意：刻意错开的点（每格一个点、再挪动不超过 0.7 格），数 64 格里各有几个 */
          const even = (() => { const r = PR.rng(88), c = new Array(64).fill(0); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = Math.min(7.999, Math.max(0, i + 0.5 + 1.4 * (r() - 0.5))), y = Math.min(7.999, Math.max(0, j + 0.5 + 1.4 * (r() - 0.5))); c[Math.floor(y) * 8 + Math.floor(x)]++; } return c; })();
          const expand = freq => { const xs = []; freq.forEach((c, k) => { for (let i = 0; i < c; i++) xs.push(k); }); return xs; };
          const SETS = [
            ['马蹄（1898）', expand(HORSES)],
            ['世界杯进球（2022）', TG()],
            ['α 粒子（1910）', expand(RUTH)],
            ['V-1 飞弹（1946）', expand(CLARKE)],
            ['突变：独立小管', LD_IND],
            ['突变：同一大管', LD_BULK],
            ['示意：刻意错开的点', even],
          ].map(([lab, xs]) => { const m = momentsOf(xs); return { lab, n: xs.length, mean: m.mean, D: m.var / m.mean }; });
          U.paras(text, [
            '这一章的数据，有的紧贴泊松（马蹄、α 粒子、飞弹），有的明显偏离（世界杯稍散，卢里亚—德尔布吕克的小管极散）。一个简单的指标是**离散指数**：',
          ]);
          W.keybox(text, {
            title: '离散指数',
            tex: 'D=\\frac{s^2}{\\bar x}\\qquad\\text{纯泊松时}\\ (n-1)D\\ \\approx\\ \\chi^2_{n-1}',
            note: '纯泊松时 $D$ 在 1 附近摆动，样本越大摆得越小；右图的蓝色区间是"纯属随机"时 95% 会落进的范围。',
          });
          U.paras(text, [
            '$D>1$（**过度离散**）：数据里藏着**异质**（各队强弱不同）或**传染**（一个突变繁衍成一群、一次拥堵引起下一次）。',
            '$D<1$（**欠离散**）：比随机**更均匀**，有什么东西在主动把事件隔开——公交按时刻表发车、播放器把同一歌手的歌错开、领地意识让鸟巢彼此保持距离。',
            '$D\\approx1$：没有证据反对"稀有、独立、均匀"。这是克拉克对飞弹的结论，也是卢瑟福对 α 粒子的结论。',
            '卢里亚与德尔布吕克的发现靠的正是"方差不等于均值"这件事本身：均值说不出突变何时发生，波动说得出。这是泊松分布最深的用处——它是一把**标尺**。',
            '按"按泊松重新生成"：每组数据换成同样大小、同样均值的纯泊松样本，白点落在哪里？',
          ]);
          let rng = PR.rng(5), sims = null;
          const lx = D => Math.log10(D);
          const F = W.figure(fig, { title: '离散指数 $D=s^2/\\bar x$（对数刻度）', legend: [['gold', '数据'], ['blue', '纯泊松的 95% 范围'], ['ink2', '泊松模拟']] });
          const p = new Plot(F.body, {
            xmin: -2.15, xmax: 2.2, ymin: -0.9, ymax: SETS.length + 0.1, height: 300, axes: false, grid: false,
            draw(p) {
              const cc = C();
              [0.01, 0.1, 0.5, 1, 2, 10, 100].forEach(v => { const x = lx(v); p.seg(x, -0.45, x, SETS.length - 0.1, { color: Theme.a('ink2', v === 1 ? 0.45 : 0.12), width: 1, dash: v === 1 ? [4, 4] : null, glow: false }); p.label(String(v), x, -0.65, { align: 'center', size: 10.5, num: true, color: cc.muted }); });
              SETS.forEach((S, i) => {
                const y = SETS.length - 1 - i, df = S.n - 1;
                const a = chi2q(0.025, df) / df, b = chi2q(0.975, df) / df;
                p.rect(lx(Math.max(0.0101, a)), y - 0.13, lx(b) - lx(Math.max(0.0101, a)), 0.26, { fill: Theme.a('blue', 0.3), color: Theme.a('blue', 0.8), width: 1, glow: false });
                p.label(S.lab, -2.12, y + 0.32, { size: 11, color: cc.ink2 });
                if (sims) p.dot(lx(Math.max(0.011, sims[i])), y, { r: 3.6, color: cc.ink, glow: false });
                p.dot(lx(Math.max(0.011, S.D)), y, { r: 5, color: cc.gold });
              });
            },
          });
          F.controls.append(W.btn('按泊松重新生成', () => {
            sims = SETS.map(S => { const xs = U.range(S.n).map(() => PR3.samplePois(rng, S.mean)); const m = momentsOf(xs); return m.mean > 0 ? m.var / m.mean : 1; });
            p.request(); rIn.set(sims.filter((v, i) => { const df = SETS[i].n - 1; return v >= chi2q(0.025, df) / df && v <= chi2q(0.975, df) / df; }).length + ' / ' + SETS.length);
          }, { small: true, kind: 'primary', icon: 'refresh' }));
          F.setCaption('蓝色区间用 $\\chi^2_{n-1}/(n-1)$ 的 2.5% 与 97.5% 分位数（近似）。样本只有 10 份、20 管时区间很宽。');
          const ro = W.readouts(fig);
          const rIn = W.readout('泊松模拟落在区间内', { parent: ro });
          const rW = W.readout('世界杯 $D$', { parent: ro, color: 'gold' });
          const rL = W.readout('独立小管 $D$', { parent: ro, color: 'gold' });
          rIn.set('—'); rW.set(f2(SETS[1].D)); rL.set(U.fmt(SETS[4].D, 0));
        },
      },

      /* ================= 13 应用：每分钟的订单 ================= */
      {
        id: 'orders', kind: 'world', tag: '运营', title: '每分钟的订单',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          /** 示意的下单强度（单 / 分钟），t 是钟点 */
          const rate = t => 0.6 + 3 * Math.exp(-(((t - 8) / 0.7) ** 2)) + 14 * Math.exp(-(((t - 12) / 0.85) ** 2)) + 11 * Math.exp(-(((t - 18.4) / 1.0) ** 2)) + 2.5 * Math.exp(-(((t - 22) / 1.2) ** 2));
          const Lam = (a, b) => { const n = 400; let s = 0; for (let i = 0; i < n; i++) s += rate(a + (b - a) * (i + 0.5) / n); return s * (b - a) / n * 60; };
          U.paras(text, [
            '外卖平台的订单是一张张独立下的：一个商圈里有成千上万的人，每个人在某一分钟下单的概率都很小。所以每分钟的订单数近似泊松——只是 $\\lambda$ 随时间变：午高峰、晚高峰高，深夜低。',
            '这叫**非齐次泊松过程**。在时段 $[a,b]$ 里，订单数服从 $\\text{Pois}(\\Lambda)$，$\\Lambda=\\int_a^b\\lambda(t)\\,dt$ 是曲线下的面积（回看《瞬息》卷二）。道理就是可加性：每一分钟各是一个泊松，加起来还是泊松。',
            '右图是一个商圈一天的下单强度（**示意曲线**，不是任何平台的数据）。拖动两个手柄选一个时段；滑块是这段时间里骑手最多能接的单数，以期望单数的百分比计。',
            '调度问题于是变成泊松的尾巴：$P(N>c)$，读数里的"爆单概率"。时段越长，$\\Lambda$ 越大，相对波动 $1/\\sqrt\\Lambda$ 越小——同样多出 10% 的运力，放在一小时里比放在十分钟里稳得多。',
          ]);
          let a = 11.5, b = 12.5, cap = 1.1, rng = PR.rng(12), simBars = null;
          const F = W.figure(fig, { title: '一天的下单强度（示意）', legend: [['blue', '$\\lambda(t)$（单 / 分钟）'], ['violet', '$\\Lambda$ = 面积'], ['gold', '模拟：每 10 分钟']] });
          const p = new Plot(F.body, {
            xmin: -0.8, xmax: 24.4, ymin: -2.2, ymax: 18.5, height: 260, xstep: 3, ystep: 5, minor: false, xlabel: '时', ylabel: '',
            xfmt: x => x + ':00', yfmt: y => String(y),
            draw(p) {
              const cc = C();
              if (simBars) simBars.forEach((v, i) => { if (v) p.rect(i / 6 + 0.012, 0, 1 / 6 - 0.024, v / 10, { fill: Theme.a('gold', 0.55), stroke: false }); });
              p.shade(rate, a, b, { fill: Theme.a('violet', 0.3) });
              p.fn(rate, { color: cc.blue, from: 0, to: 24, width: 2.2 });
            },
          });
          p.handle({ get: () => [a, 0], set: x => { a = U.clamp(Math.round(x * 12) / 12, 0, b - 1 / 6); upd(); }, color: 'violet' });
          p.handle({ get: () => [b, 0], set: x => { b = U.clamp(Math.round(x * 12) / 12, a + 1 / 6, 24); upd(); }, color: 'violet' });
          const sC = W.slider({ label: '运力（相对期望）', min: 0.8, max: 1.4, step: 0.01, value: cap, color: 'accent', fmt: v => pct(v, 0), onInput: v => { cap = v; upd(); } });
          F.controls.append(sC, W.btn('模拟一天', () => { simBars = U.range(144).map(i => PR3.samplePois(rng, Lam(i / 6, (i + 1) / 6))); p.request(); }, { small: true, kind: 'primary', icon: 'refresh' }));
          F.setCaption('金色柱：每 10 分钟的模拟单数（除以 10，换算成每分钟）。');
          const hm = t => Math.floor(t) + ':' + String(Math.round((t - Math.floor(t)) * 60)).padStart(2, '0');
          const ro = W.readouts(fig);
          const rL = W.readout('期望单数 $\\Lambda$', { parent: ro, color: 'violet' });
          const rC = W.readout('运力 $c$', { parent: ro, color: 'accent' });
          const rP = W.readout('爆单概率 $P(N>c)$', { parent: ro, color: 'accent', big: true });
          function upd() {
            const L0 = Lam(a, b), c = Math.floor(cap * L0);
            rL.setLabel(hm(a) + '–' + hm(b) + ' 期望单数 $\\Lambda$'); rL.set(f1(L0) + '<small class="muted"> ± ' + f1(Math.sqrt(L0)) + '</small>'); rC.set(c + ' 单');
            const t = poisTail(L0, c); rP.set(t < 1e-4 ? '< 0.01%' : pct(t, 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 14 应用：每秒的请求 ================= */
      {
        id: 'servers', kind: 'world', tag: '计算机', title: '每秒的请求',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const head = (l, eps) => (poisQuantile(l, eps) - l) / l;
          const e3 = 1e-3;
          U.paras(text, [
            '一个网站每秒收到的请求，来自大量互不相干的用户，每个人在这一秒发请求的概率很小：近似泊松（示意；真实流量见下文）。',
            '扩容按尾巴算：要让"一秒内请求超过容量"的概率低于目标 $\\varepsilon$，容量 $c$ 就取泊松分布的分位数：$P(N>c)\\le\\varepsilon$ 的最小 $c$。',
            '有意思的是**余量** $(c-\\lambda)/\\lambda$。$\\varepsilon=0.1\\%$ 时，平均每秒 100 次要多备约 ' + pct(head(100, e3), 0) + '，每秒 1 万次只要多备约 ' + pct(head(1e4, e3), 1) + '。波动的大小是 $\\sqrt\\lambda$，相对波动 $1/\\sqrt\\lambda$ 越来越小——大平台在这里占了规模的便宜。',
            '可真实流量常常**过度离散**：热点新闻、整点抢购，会让许多用户同时涌来，他们不再互不相干。这时按泊松算出的容量会偏小，要用混合模型（第八幕），或者直接看历史峰值。',
          ]);
          let ll = 2, le = -3;                      // log10 λ, log10 ε
          const curve = {};
          const getCurve = () => { const k = le.toFixed(2); if (!curve[k]) { const pts = []; for (let x = 0.5; x <= 5.001; x += 0.075) pts.push([x, head(Math.pow(10, x), Math.pow(10, le))]); curve[k] = pts; } return curve[k]; };
          const F = W.figure(fig, { title: '要多备多少（余量 $= (c-\\lambda)/\\lambda$）', legend: [['blue', '泊松的余量'], ['gold', '当前的 $\\lambda$']] });
          const p = new Plot(F.body, {
            xmin: 0.3, xmax: 5.15, ymin: -0.08, ymax: 1.6, height: 260, xstep: 1, ystep: 0.25, minor: false, xlabel: 'λ', ylabel: '',
            xfmt: x => PR.big(Math.pow(10, x)), yfmt: y => Math.round(y * 100) + '%',
            draw(p) {
              const cc = C();
              p.path(getCurve().map(([x, y]) => [x, Math.min(1.6, y)]), { color: cc.blue, width: 2.2 });
              const h = head(Math.pow(10, ll), Math.pow(10, le));
              p.seg(ll, 0, ll, Math.min(1.6, h), { color: Theme.a('gold', 0.7), width: 1.2, dash: [4, 3], glow: false });
            },
          });
          p.handle({ get: () => [ll, Math.min(1.6, head(Math.pow(10, ll), Math.pow(10, le)))], set: x => { ll = U.clamp(x, 0.5, 5); upd(); }, color: 'gold' });
          const sE = W.slider({ label: '超载概率目标 $\\varepsilon$', min: -6, max: -1, step: 0.5, value: le, color: 'accent', fmt: v => tx('10^{' + v + '}'), onInput: v => { le = v; upd(); } });
          F.controls.append(sE);
          F.setCaption('拖动曲线上的金点改变平均请求数 $\\lambda$（每秒，对数刻度）。');
          const ro = W.readouts(fig);
          const rL = W.readout('$\\lambda$（次 / 秒）', { parent: ro, color: 'gold' });
          const rC = W.readout('容量 $c$', { parent: ro, color: 'blue' });
          const rH = W.readout('余量', { parent: ro, color: 'blue', big: true });
          const rD = W.readout('一天里超载约', { parent: ro, color: 'accent' });
          function upd() {
            const l = Math.pow(10, ll), eps = Math.pow(10, le), c = poisQuantile(l, eps);
            rL.set(PR.big(Math.round(l))); rC.set(PR.big(c)); rH.set(pct((c - l) / l, 1));
            const s = 86400 * poisTail(l, c); rD.set(s < 1 ? '不到 1 秒' : U.fmt(s, s < 10 ? 1 : 0) + ' 秒');
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 应用：每页的错字 ================= */
      {
        id: 'typos', kind: 'world', tag: '出版', title: '每页的错字',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const NP = 300;
          U.paras(text, [
            '一本书的错字少而散：每个字都有极小的概率排错，一页上千个字。每页的错字数近似泊松，设平均每页 $\\lambda$ 个。',
            '校对一遍，每个错字各自以概率 $q$ 被发现、改掉。剩下的错字**还是泊松**，均值变成 $\\lambda(1-q)$。这叫泊松的**稀疏化**：从泊松里独立地筛掉一部分，剩下的仍是泊松。',
            '$$P(\\text{剩 }j\\text{ 个})=\\sum_{n\\ge j}e^{-\\lambda}\\frac{\\lambda^n}{n!}\\binom nj(1-q)^jq^{n-j}=e^{-\\lambda(1-q)}\\frac{[\\lambda(1-q)]^j}{j!}$$',
            '（把 $n=j+m$ 代进去，对 $m$ 求和得到 $e^{\\lambda q}$。）校对 $m$ 遍，均值是 $\\lambda(1-q)^m$，一页干干净净的概率是 $e^{-\\lambda(1-q)^m}$。',
            '可整本 ' + NP + ' 页**全部**干净的概率是 $e^{-' + NP + '\\lambda(1-q)^m}$，小得多——"一个错字都没有"的书极难得。',
            '还有一个反过来的用处：两个人**各自**校对同一份稿子，甲找出 $A$ 个、乙找出 $B$ 个、两人都找出的 $C$ 个，错字总数约为 $AB/C$——卷一第三章的"标记重捕"。',
          ]);
          let lam = 1.2, q = 0.7, m = 1;
          const pages = (() => { const r = PR.rng(300); return U.range(NP).map(() => ({ u: r(), v: U.range(40).map(() => U.range(4).map(() => r())) })); })();
          /** 第 i 页：按固定的随机数取原有错字数（逆变换），再看每个错字是否躲过 m 遍校对 */
          function left(pg) {
            let n = 0, F = Math.exp(-lam), s = F; while (pg.u > s && n < 39) { n++; F *= lam / n; s += F; }
            let k = 0; for (let j = 0; j < n; j++) if (pg.v[j].slice(0, m).every(x => x < 1 - q)) k++;
            return k;
          }
          const F = W.figure(fig, { title: '300 页书，每格一页', legend: [['gold', '还有错字'], ['accent', '3 个以上']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 20.3, ymin: -0.3, ymax: 15.3, equal: true, height: 240, axes: false, grid: false,
            draw(p) {
              const cc = C();
              p.px(g => {
                const w = Math.abs(p.sx(1)), h = Math.abs(p.sy(1));
                pages.forEach((pg, i) => {
                  const k = left(pg), x = i % 20, y = Math.floor(i / 20);
                  g.fillStyle = k === 0 ? Theme.a('ink2', 0.08) : k >= 3 ? Theme.a('accent', 0.75) : Theme.a('gold', 0.3 + 0.25 * k);
                  g.fillRect(p.X(x) + 1, p.Y(15 - y) + 1, w - 2, h - 2);
                  if (k && w > 14) { g.fillStyle = cc.ink; g.font = '10px ' + 'JetBrains Mono, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(k), p.X(x) + w / 2, p.Y(15 - y) + h / 2); }
                });
              });
            },
          });
          const sL = W.slider({ label: '每页原有 $\\lambda$', min: 0.1, max: 4, step: 0.05, value: lam, color: 'blue', fmt: v => f2(v), onInput: v => { lam = v; upd(); } });
          const sQ = W.slider({ label: '每遍发现率 $q$', min: 0.3, max: 0.95, step: 0.01, value: q, color: 'green', fmt: v => pct(v, 0), onInput: v => { q = v; upd(); } });
          const sM = W.slider({ label: '校对遍数 $m$', min: 0, max: 4, step: 1, value: m, color: 'accent', onInput: v => { m = Math.round(v); upd(); } });
          F.controls.append(sL, sQ, sM);
          const ro = W.readouts(fig);
          const rC = W.readout('干净的页 · 模拟', { parent: ro, color: 'gold' });
          const rT = W.readout('理论 $e^{-\\lambda(1-q)^m}$', { parent: ro, color: 'blue' });
          const rS = W.readout('全书剩余', { parent: ro });
          const rA = W.readout('整本无错的概率', { parent: ro, color: 'accent' });
          function upd() {
            const ks = pages.map(left), l2 = lam * Math.pow(1 - q, m);
            rC.set(pct(ks.filter(k => k === 0).length / NP, 1)); rT.set(pct(Math.exp(-l2), 1));
            rS.set(ks.reduce((a, b) => a + b, 0) + ' 个'); const pa = Math.exp(-NP * l2); rA.set(pa < 1e-4 ? tx(PR.sci(pa, 1)) : pct(pa, 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 悖论：随机看起来扎堆 ================= */
      {
        id: 'clusters', kind: 'paradox', title: '随机看起来扎堆',
        render(body, ctx) {
          const truth = 64 * Math.pow(63 / 64, 64);
          /* ---- 第一节：64 个点 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '右图两张点图，各把 64 个点撒在 8×8 的方格里。一张是真正独立、均匀地随机撒的；另一张是"刻意均匀"的：每格先放一个点，再随手挪动一点。',
            '哪一张是真随机？先别急着判断，猜一个数：',
          ]);
          let locked = false, ready = false, seed = 64, side = 0, picked = null;
          guessThen(s1.text, ctx, {
            id: 'v3.poisson.empty',
            label: '把 64 个点真正随机地撒进 64 个格子（平均每格 1 个），**平均有几个格子是空的**？',
            min: 0, max: 32, step: 1, value: 6, fmt: v => Math.round(v) + ' 个', truth,
            onLockAlso: () => { locked = true; if (ready) upd(); },
          }, v => [
            W.callout(null, { kind: 'key', title: '约 ' + f1(truth) + ' 个', text: '每个格子是空的概率是 $(63/64)^{64}\\approx e^{-1}\\approx' + f3(Math.pow(63 / 64, 64)) + '$：**三分之一以上的格子是空的**。' + (Math.abs(v - truth) <= 3 ? '你猜得很准。' : '多数人猜得远比这少。') }),
            P('每格的点数近似 $\\text{Pois}(1)$：空格 36.8%，1 个 36.8%，2 个 18.4%，3 个以上 8.0%。所以真随机的那张图，一定有大片空白，也有挤在一起的三四个点。'),
            P('现在右图标出了哪张是真随机。多数人第一眼会觉得"刻意均匀"的那张更随机——我们心里的"随机"，其实是"均匀"。'),
          ]);
          function gen() {
            const r = PR.rng(seed), A = U.range(64).map(() => [8 * r(), 8 * r()]), B = [];
            for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) B.push([Math.min(7.99, Math.max(0.01, i + 0.5 + 0.8 * (r() - 0.5))), Math.min(7.99, Math.max(0.01, j + 0.5 + 0.8 * (r() - 0.5)))]);
            side = r() < 0.5 ? 0 : 1;
            return side === 0 ? [A, B] : [B, A];
          }
          let pts = gen();
          const cellsOf = P0 => { const c = new Array(64).fill(0); P0.forEach(([x, y]) => { c[Math.floor(y) * 8 + Math.floor(x)]++; }); return c; };
          const F = W.figure(s1.fig, { title: '哪一张是真随机？', legend: [['gold', '点'], ['accent', '真随机']] });
          const p = new Plot(F.body, {
            xmin: -0.4, xmax: 17.4, ymin: -1.1, ymax: 8.3, equal: true, height: 240, axes: false, grid: false,
            draw(p) {
              const cc = C();
              pts.forEach((P0, s) => {
                const ox = s * 9, cells = cellsOf(P0), rev = locked || picked != null;
                for (let i = 0; i < 64; i++) {
                  const x = i % 8, y = Math.floor(i / 8);
                  p.rect(ox + x, y, 1, 1, { fill: rev && cells[i] === 0 ? Theme.a('blue', 0.14) : Theme.a('ink2', 0.03), color: Theme.a('ink2', 0.18), width: 1, glow: false });
                }
                P0.forEach(([x, y]) => p.dot(ox + x, y, { r: 3.2, color: cc.gold, glow: false, ring: 0 }));
                const isR = s === side;
                if (rev) p.rect(ox, 0, 8, 8, { color: isR ? cc.accent : Theme.a('ink2', 0.5), width: isR ? 2.4 : 1, glow: false });
                p.label((s ? '右' : '左') + (rev ? (isR ? '：真随机' : '：刻意均匀') : ''), ox + 4, -0.55, { align: 'center', size: 12, color: rev && isR ? cc.accent : cc.ink2 });
              });
            },
          });
          const pick = s => { picked = s; ctx.toast(s === side ? '对了：' + (s ? '右' : '左') + '边是真随机。' : '不对：' + (side ? '右' : '左') + '边才是真随机。'); upd(); };
          F.controls.append(W.btn('左边是真随机', () => pick(0), { small: true }), W.btn('右边是真随机', () => pick(1), { small: true }),
            W.btn('再撒一次', () => { seed = PR.seed(); pts = gen(); picked = null; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.setCaption('选定或锁定猜测后，空格子染成蓝色。');
          const ro = W.readouts(s1.fig);
          const rE = W.readout('真随机的那张：空格子', { parent: ro, color: 'blue' });
          const rM = W.readout('最挤的格子', { parent: ro, color: 'accent' });
          function upd() {
            const rev = locked || picked != null, c = cellsOf(pts[side]);
            rE.set(rev ? c.filter(v => v === 0).length + ' 个' : '?'); rM.set(rev ? Math.max(...c) + ' 个点' : '?');
            p.request();
          }
          ready = true; upd();

          /* ---- 第二节：随机播放 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '同样的错觉也落在音乐播放器上。2005 年 9 月，苹果发布 iTunes 5，加了一个"Smart Shuffle"（智能随机）选项，可以让同一歌手、同一专辑的歌少连着出现。据当时的报道，乔布斯说：我们让它变得不那么随机，它却显得更随机了。',
            '2014 年，Spotify 的工程博客写过同样的事：用户抱怨随机播放总把同一位歌手的几首歌排在一起，于是他们改了算法，把同一歌手的歌尽量均匀地散开。',
            '右图：20 首歌，5 位歌手（A–E）各 4 首。真正随机地洗牌（费希尔—耶茨，卷一第三章），**至少有一处同一歌手连播**的概率有多大？读数是一万次洗牌的模拟结果。',
            '随机不等于均匀。泊松分布告诉我们：真正的随机本来就会扎堆。觉得"太巧了"之前，先算一算纯随机会有多巧。',
          ]);
          const songs = U.range(20).map(i => Math.floor(i / 4));
          let rngS = PR.rng(2014), order = songs.slice(), how = 0;
          const shuffleTrue = r => r.shuffle(songs.slice());
          /** 示意的"散开式"：每位歌手的 4 首歌均匀分布在 [0, 1) 上（随机起点、少量抖动），再按位置排序 */
          const shuffleSpread = r => {
            const items = [];
            for (let a = 0; a < 5; a++) { const off = r() / 4; for (let j = 0; j < 4; j++) items.push([off + j / 4 + (r() - 0.5) * 0.06, a]); }
            return items.sort((x, y) => x[0] - y[0]).map(x => x[1]);
          };
          const adj = o => { let k = 0; for (let i = 1; i < o.length; i++) if (o[i] === o[i - 1]) k++; return k; };
          const P2 = { t: null, s: null };
          const F2 = W.figure(s2.fig, { title: '随机播放的 20 首歌', legend: [['accent', '同一歌手连播']] });
          const q = new Plot(F2.body, {
            xmin: -0.3, xmax: 20.3, ymin: -0.9, ymax: 1.6, height: 150, axes: false, grid: false,
            draw(p) {
              const cc = C();
              order.forEach((a, i) => {
                p.rect(i + 0.06, 0, 0.88, 1, { fill: Theme.a('ink2', 0.08 + 0.1 * a), color: Theme.a('ink2', 0.4), width: 1, glow: false });
                p.label('ABCDE'[a], i + 0.5, 0.5, { align: 'center', size: 14, weight: '600', color: cc.ink });
                if (i && order[i - 1] === a) p.rect(i - 1 + 0.06, -0.06, 1.88, 1.12, { color: cc.accent, width: 2.2, glow: false });
              });
              p.label('第 1 首 →', 0.1, -0.5, { size: 11, color: cc.muted });
            },
          });
          F2.controls.append(
            W.btn('真随机洗一次', () => { how = 0; order = shuffleTrue(rngS); upd2(); }, { small: true, kind: 'primary', icon: 'refresh' }),
            W.btn('散开式洗一次（示意）', () => { how = 1; order = shuffleSpread(rngS); upd2(); }, { small: true, icon: 'refresh' }));
          const ro2 = W.readouts(s2.fig);
          const rA = W.readout('这一次：连播处数', { parent: ro2, color: 'accent' });
          const rT = W.readout('真随机：至少一处连播', { parent: ro2, color: 'gold', big: true });
          const rS = W.readout('散开式：至少一处连播', { parent: ro2, color: 'gold' });
          function upd2() { rA.set(adj(order) + ' 处（' + (how ? '散开式' : '真随机') + '）'); rT.set(P2.t == null ? '计算中…' : pct(P2.t, 1)); rS.set(P2.s == null ? '计算中…' : pct(P2.s, 1)); q.request(); }
          order = shuffleTrue(rngS); upd2();
          const rB = PR.rng(99); let hitT = 0, hitS = 0;
          PR3.batch(10000, 500, (k, nn) => { for (let i = 0; i < nn; i++) { if (adj(shuffleTrue(rB)) > 0) hitT++; if (adj(shuffleSpread(rB)) > 0) hitS++; } }, () => { P2.t = hitT / 10000; P2.s = hitS / 10000; upd2(); });
        },
      },

      /* ================= 17 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '稀有的事 · 练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：公式、极限、可加、过度离散、稀疏化。',
            '每道题第一次就答对记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', lam: 2, hl: [0], ans: Math.exp(-2), tol: 2e-3, q: '某路口平均每周发生 2 起剐蹭（泊松）。下周**一起都没有**的概率是多少？（小数，精确到 0.001）', hint: '$P(X=0)=e^{-\\lambda}$。', ansTex: 'e^{-2}\\approx0.135', sol: '$e^{-2}\\approx0.135$。' },
            { kind: 'mc', lam: 3, hl: [], q: '下面哪组数据**最像**泊松分布？', opts: ['均值 3.0，方差 3.1', '均值 3.0，方差 9.0', '均值 3.0，方差 0.4', '均值 3.0，方差 1.5'], answer: 0, explain: '泊松的方差等于均值。方差 9 是过度离散（混合、扎堆），方差 0.4 是欠离散（比随机更均匀）。' },
            { kind: 'num', lam: 3, hl: [0], ans: Math.exp(-3), tol: 2e-3, q: '一批 1000 个零件，每个是次品的概率 0.3%，彼此独立。用泊松近似，**一个次品都没有**的概率约是多少？', hint: '$\\lambda=np=3$。', ansTex: 'e^{-3}\\approx0.0498', sol: '$\\lambda=1000\\times0.003=3$，$e^{-3}\\approx0.0498$（精确的二项值 $0.997^{1000}\\approx' + U.fmt(Math.pow(0.997, 1000), 4) + '$）。' },
            { kind: 'num', lam: 2.7, hl: [0], ans: Math.exp(-2.7), tol: 2e-3, q: '两队的进球分别是 $\\text{Pois}(1.2)$ 与 $\\text{Pois}(1.5)$，互相独立。这场比赛 **0:0** 的概率是多少？', hint: '总进球是 $\\text{Pois}(1.2+1.5)$。', ansTex: 'e^{-2.7}\\approx0.067', sol: '$X+Y\\sim\\text{Pois}(2.7)$，$P(X+Y=0)=e^{-2.7}\\approx0.067$。' },
            { kind: 'mc', lam: 2, hl: [], q: '某商圈每天的订单数，均值 200、方差 1800。最合理的解释是？', opts: ['每天的下单强度本身在变（工作日 / 周末、天气），是泊松的混合', '数据一定算错了，泊松的方差不可能大于均值', '订单彼此独立、强度恒定', '这说明订单比随机更均匀'], answer: 0, explain: '方差远大于均值是过度离散：强度 $\\Lambda$ 本身随机，$\\operatorname{Var}=E\\Lambda+\\operatorname{Var}\\Lambda$。' },
            { kind: 'num', lam: 0.6, hl: [0], ans: Math.exp(-0.6), tol: 2e-3, q: '每页平均 3 个错字（泊松），校对一遍能发现每个错字的 80%。校对后一页**没有错字**的概率是多少？', hint: '稀疏化：剩下的是 $\\text{Pois}(3\\times0.2)$。', ansTex: 'e^{-0.6}\\approx0.549', sol: '剩下的错字服从 $\\text{Pois}(0.6)$，$e^{-0.6}\\approx0.549$。' },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '', legend: [['blue', '本题的泊松分布'], ['accent', '所求']] });
          const head = F.head.querySelector('.fig-title');
          const K = 10;
          const p = countPlot(F.body, {
            K, ymax: 0.62, height: 260,
            draw(p) {
              const qq = QS[qi], xs = U.range(K + 1), th = PR3.poisPmf(qq.lam, K + 1);
              PR.bars(p, { xs, theory: th, highlight: k => revealed && qq.hl.includes(k) });
              p.label('λ = ' + qq.lam, K + 0.5, p.v.ymax * 0.9, { align: 'right', size: 13, mono: true, color: C().blue });
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function sync() { info.textContent = '得分 ' + score + ' / ' + QS.length; const ym = Math.max(...PR3.poisPmf(QS[qi].lam, K + 1)) * 1.2 + 0.02; p.setView(-1.4, K + 0.7, -ym * 0.09, ym); p.request(); }
          function load(i) { qi = i; revealed = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; sync(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'd3p-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol, placeholder: '如 0.135 或 e^-2',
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '泊松分布已经很熟了。' : '记住一句话：泊松只看平均数 $\\lambda$；相加、筛选都还是泊松；方差不等于均值时，数据在告诉你别的事。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 18 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：λ',
        render(body, ctx) {
          const goals = TG(), N = goals.length, lam = LAM(), M = momentsOf(goals);
          const cnt = tally(goals, 4), c0 = chi2([cnt[0], cnt[1], cnt[2], cnt[3], cnt[4]], poisExp(lam, 4, N));
          Book.milestone(body, ctx, {
            text: [
              '为什么进球、马蹄、放射性计数都服从同一个公式？因为它们有同一个来历：**机会很多、每次都小、彼此独立**。二项分布 $B(n,p)$ 在 $n\\to\\infty$、$np=\\lambda$ 不变时只剩下一个参数，就是泊松分布 $e^{-\\lambda}\\lambda^k/k!$。',
              '第三块拼图：2022 年世界杯 ' + N + ' 个队·场，每队每场 $\\lambda=' + U.fmt(lam, 4) + '$，泊松拟合 $\\chi^2\\approx' + f2(c0) + '$（$p\\approx' + f2(chi2p(c0, 3)) + '$），大体吻合；两队合计是 $\\text{Pois}(2\\lambda)$。',
              '但方差是均值的 ' + f2(M.var / M.mean) + ' 倍：各队的 $\\lambda$ 不一样。终章要给阿根廷、法国各自估一个 $\\lambda$。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v3'); },
            notes: [
              '**泊松分布**：$P(X=k)=e^{-\\lambda}\\lambda^k/k!$，均值 = 方差 = $\\lambda$；最高的柱在 $\\lfloor\\lambda\\rfloor$。博尔特基耶维奇 1898 的马蹄：200 个军团·年，$\\lambda=0.61$。',
              '**二项 → 泊松**（泊松 1837）：$B(n,\\lambda/n)\\to\\text{Pois}(\\lambda)$；三个因子 $a_n\\to1$、$b_n\\to e^{-\\lambda}$、$c_n\\to1$。误差不超过 $np^2$（勒卡姆 1960）。',
              '**可加与稀疏化**：独立泊松之和仍是泊松（两队合计、非齐次泊松过程的面积 $\\Lambda=\\int\\lambda$）；独立筛掉一部分，剩下的也是泊松（校对错字）。',
              '**拟合**：$\\chi^2=\\sum(\\text{实际}-\\text{预测})^2/\\text{预测}$，自由度 = 格数 − 1 − 参数数。α 粒子（1910，2608 个间隔）、V-1 飞弹（克拉克 1946，576 格）都贴着泊松。',
              '**过度离散**：$\\operatorname{Var}=E\\Lambda+\\operatorname{Var}\\Lambda$；伽马混合 → 负二项（2022 年 $r\\approx' + U.fmt(M.mean * M.mean / (M.var - M.mean), 1, { fixed: true }) + '$）。卢里亚—德尔布吕克 1943：波动远大于泊松，突变是随机的。',
              '**随机会扎堆**：64 个点撒进 64 格，约 $64/e\\approx23.5$ 格是空的；iTunes 的 Smart Shuffle（2005）、Spotify 的新算法（2014）都是为了"显得更随机"而变得更不随机。',
            ],
            next: '下一章：连续的量。泊松数的是"发生了几次"；下一章问"什么时候发生"——等第一个进球要等多久？单个时刻的概率是 0，于是要换成密度。',
          });
        },
      },
    ],
  });
})();
