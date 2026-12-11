/* =========================================================
   《偶然》卷三 · 第四章 连续的量（密度、均匀与指数分布）
   ---------------------------------------------------------
   幕表：
    1 bitcoin      叙事              一小时等不到一个区块（先猜 v3.continuous.btc；模拟一天 / 1000 天）
    2 density      讲解              概率是面积（两节：直方图收拢成密度 · 密度不是概率）→ 卡 d4-density
    3 uniform      讲解              均匀分布（主案例：只进一球的比赛，那一球在第几分钟）
    4 bus          趣题              随机到站等多久
    5 exponential  讲解              指数分布与无记忆 → 卡 d4-exp、d4-half
      ＋ 长镜头「一万个原子」插在 exponential 之后（js/v3/films/f4-continuous.js）
    7 atom         悖论              原子不会变老（先猜 v3.continuous.atom）
    8 memoryproof  证明              只有指数分布无记忆：G(s+t) = G(s)G(t)
    9 firstgoal    讲解              终极问题：第几分钟进球（两节：指数模型 · 末段进球更多与风险函数）
                                    （先猜 v3.continuous.firstgoal）→ 卡 d4-hazard
   10 c14          应用 · 考古        碳十四测年
   11 shroud       应用 · 考古        都灵裹尸布
   12 drug         应用 · 药理学      一级消除与用药间隔
   13 erlang       应用 · 通信        哥本哈根的电话
   14 gompertz     应用 · 精算        人会变老：冈珀茨定律
   15 bathtub      应用 · 工程        浴盆曲线
   16 limitgeom    高观点            指数分布是切细的几何分布
   17 quiz         挑战（3 星）       六道题
   18 milestone    收获              里程碑：第几分钟进球
   色彩（卷三）：理论密度 / 指数曲线 蓝；模拟与数据、读者的猜测 金；所选区间、事件、焦点 朱；
         "已经等了 s"的条件、第二条曲线 绿；分布函数与累计 紫。
   规格见 ouran/VOLUME3.md 第六节。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P = md => el('p', { html: U.md(md) });
  const tx = s => U.tex(s);
  const pct = (v, d) => PR.pct(v, d);
  const f1 = v => U.fmt(v, 1, { fixed: true });
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  const LN2 = Math.LN2;
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（从存档恢复时直接接在猜测框后面，只出现一次） */
  function guessThen(parent, ctx, o, reveal) {
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, restored) => { if (!restored) more(ctx, parent, reveal(v)); },
    }));
    if (g.locked) reveal(g.value).forEach(e => parent.appendChild(e));
    return g;
  }
  const lookBack = (parent, md) => W.callout(parent, { kind: 'note', title: '回看《瞬息》卷二', text: md });
  /** 泊松过程：每分钟 rate 次，[0, T] 内的事件时刻 */
  function poisTimes(r, rate, T) { const out = []; let t = PR3.sampleExp(r, rate); while (t < T) { out.push(t); t += PR3.sampleExp(r, rate); } return out; }
  const median = a => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  /** 2022 世界杯：每队每场 90 分钟平均进球 λ；两队合计每分钟的进球率 */
  const LAM = PR3.lambda(), GR = 2 * LAM / 90;
  /**
   * 库巴伊与托里奥拉（Kubayi & Toriola 2019，Journal of Human Kinetics 69:231–238）：
   * 1998–2014 五届世界杯 320 场、795 球，按 15 分钟一段的进球数（另有加时 17 球）
   */
  const KT = [105, 110, 118, 124, 125, 196], KT_SUM = KT.reduce((a, b) => a + b, 0);
  /** 一段直方图（归一化成密度）：values 落在 [x0, x0 + nb·w) 里，按 N 归一 */
  function histDensity(p, values, n, x0, w, nb, N, col) {
    const cnt = new Array(nb).fill(0);
    for (let i = 0; i < n; i++) { const k = Math.floor((values[i] - x0) / w); if (k >= 0 && k < nb) cnt[k]++; }
    cnt.forEach((m, k) => { if (m) p.rect(x0 + k * w, 0, w, m / N / w, { fill: Theme.a(col || 'gold', 0.5), color: Theme.a(col || 'gold', 0.9), width: 1, glow: false }); });
    return cnt;
  }

  Book.card({ id: 'd4-density', chapter: 'continuous', name: '概率密度', formula: 'P(a\\le X\\le b)=\\int_a^b f(x)\\,dx', desc: '连续随机变量取任何单个值的概率都是 0；概率是密度曲线下的面积。$f\\ge0$，总面积为 1；$f$ 的高度不是概率，可以大于 1。分布函数 $F(x)$ 是从最左端到 $x$ 的面积，$F\'=f$。' });
  Book.card({ id: 'd4-exp', chapter: 'continuous', name: '指数分布', formula: 'f(t)=\\lambda e^{-\\lambda t},\\quad P(T>s+t\\mid T>s)=P(T>t)', desc: '每一刻发生的机会都一样、和等了多久无关的等待时间。$P(T>t)=e^{-\\lambda t}$，平均 $1/\\lambda$。无记忆：已经等过的时间一笔勾销。连续分布里只有它无记忆。' });
  Book.card({ id: 'd4-half', chapter: 'continuous', name: '半衰期', formula: 't_{1/2}=\\frac{\\ln 2}{\\lambda}', desc: '指数分布的中位数：一半的等待在 $t_{1/2}$ 之前结束，只有平均值 $1/\\lambda$ 的 69%。放射性衰变、药物的一级消除都用它；比特币出块的"半衰期"约 6.9 分钟。' });
  Book.card({ id: 'd4-hazard', chapter: 'continuous', name: '风险函数', formula: 'h(t)=\\frac{f(t)}{1-F(t)},\\quad 1-F(t)=e^{-\\int_0^t h(u)\\,du}', desc: '"到此刻还没发生，此刻发生的速率"。指数分布的风险是常数（无记忆）；人的死亡率按冈珀茨定律指数上升（会变老）；机器的故障率是一只浴盆。泊松过程里，第一个事件的风险就是事件率。' });

  Book.chapter({
    id: "continuous",
    title: "连续的量",
    subtitle: "密度、均匀与指数分布",
    blurb: "单个点的概率是 0，于是概率变成了曲线下的面积。",
    question: "比特币平均 10 分钟出一个区块。**为什么有时一个小时都等不到一个？**",
    outro: "指数分布是\"连续地等待\"，同样没有记忆。下一章，我们遇见最有名的那条曲线：钟形。",
    scenes: [
      /* ================= 1 叙事：一小时等不到一个区块 ================= */
      {
        id: 'bitcoin', kind: 'story', title: '一小时等不到一个区块',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const pLong = Math.exp(-6), perDay = 144 * pLong;
          U.paras(text, [
            '比特币网络大约每 10 分钟记下一个新的**区块**。这个"10 分钟"是平均：全世界的矿机都在反复试一个随机数，谁先试中，谁就出块。每一次尝试成功的机会极小，尝试的次数又极多——正是第三章"稀有事件"的局面。',
            '所以区块不像公交车那样准点到站：有时两个区块只隔几秒，有时一个小时都等不来一个。右图模拟了一天的出块（示意）。',
          ]);
          guessThen(text, ctx, {
            id: 'v3.continuous.btc',
            label: '一天大约 144 个区块。平均每天有几次，两个相邻区块之间隔了**一个小时以上**？',
            min: 0, max: 5, step: 0.05, value: 2, fmt: v => f2(v) + ' 次', truth: perDay,
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '按"每一刻出块的机会都一样、彼此独立"的模型，一个间隔超过 60 分钟的概率是 $e^{-6}\\approx' + PR.pctTex(pLong, 2) + '$；一天约 144 个间隔，平均 **' + f2(perDay) + ' 次**，大约每 ' + U.fmt(1 / perDay, 1) + ' 天一次。' + (Math.abs(v - perDay) < 0.25 ? '你猜得很准。' : v > perDay ? '你猜多了：长间隔是真有，可没那么频繁。' : '你猜少了：一小时的空档并不罕见。') }),
            P('为什么是 $e^{-6}$？60 分钟是平均间隔的 6 倍。后面"指数分布"一幕会推出：等待超过平均值的 $k$ 倍，概率是 $e^{-k}$。'),
          ]);
          U.paras(text, [
            '**示意**：真实的出块间隔还受难度调整影响——每 2016 个区块（约两周）按实际用时重新调整一次难度，算力涨落时平均间隔会偏离 10 分钟。这里只用最简单的模型。',
            '**扉页问题**：平均 10 分钟一个，为什么有时一小时都等不到？因为等待时间是一个**连续**的随机变量，它的分布有一条长长的尾巴。这一章就讲怎样描述这样的量。',
          ]);

          const ROWS = 6, SPAN = 240;
          let seed = 2012, day = null, job = null;
          const stats = { days: 0, long: 0 };
          function simDay(r) { const b = []; let t = PR3.sampleExp(r, 0.1); for (;;) { b.push(t); if (t >= 1440) break; t += PR3.sampleExp(r, 0.1); } return b; }
          function gapsOf(b) { const g = []; for (let i = 0; i + 1 < b.length; i++) if (b[i] < 1440) g.push([b[i], b[i + 1]]); return g; }
          const F = W.figure(fig, { title: '一天的出块（模拟，示意）', legend: [['gold', '区块'], ['accent', '超过 1 小时的间隔']] });
          const p = new Plot(F.body, {
            xmin: -34, xmax: 246, ymin: -0.95, ymax: ROWS + 0.15, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let k = 0; k < ROWS; k++) {
                const y = ROWS - 0.5 - k;
                p.seg(0, y, SPAN, y, { color: c.axis, width: 1, glow: false });
                p.label((k * 4) + ' 时', -6, y, { size: 11, color: c.muted, align: 'right' });
              }
              for (let hh = 0; hh <= 4; hh++) p.label('+' + hh + ' h', hh * 60, -0.55, { size: 10.5, num: true, color: c.muted, align: 'center' });
              if (!day) return;
              gapsOf(day).forEach(([a, b]) => {
                if (b - a <= 60) return;
                let s = a; const e = Math.min(b, 1440);
                while (s < e - 1e-9) {
                  const k = Math.floor(s / SPAN), x0 = s - k * SPAN, x1 = Math.min(SPAN, e - k * SPAN), y = ROWS - 0.5 - k;
                  p.rect(x0, y - 0.32, x1 - x0, 0.64, { fill: Theme.a('accent', 0.32), stroke: false });
                  s = (k + 1) * SPAN;
                }
              });
              day.forEach(t => { if (t >= 1440) return; const k = Math.floor(t / SPAN), x = t - k * SPAN, y = ROWS - 0.5 - k; p.seg(x, y - 0.22, x, y + 0.22, { color: c.gold, width: 1.5, glow: false }); });
            },
          });
          function newDay() { day = simDay(PR.rng(seed)); upd(); }
          const bDay = W.btn('再模拟一天', () => { seed = PR.seed(); newDay(); }, { small: true, kind: 'primary', icon: 'refresh' });
          const bMany = W.btn('模拟 1000 天', () => {
            if (job) job.cancel();
            stats.days = 0; stats.long = 0;
            const r = PR.rng(seed + 1);
            job = PR3.batch(1000, 40, (k, n) => {
              for (let i = 0; i < n; i++) { const g = gapsOf(simDay(r)); stats.days++; g.forEach(([a, b]) => { if (b - a > 60) stats.long++; }); }
              upd();
            }, () => { job = null; upd(); });
          }, { small: true });
          F.controls.append(bDay, bMany);
          F.setCaption('一行 4 小时，共 24 小时。每一竖是一个区块；朱色是超过 60 分钟的空档。按"每一刻出块的机会相同"模拟，平均间隔 10 分钟。');
          const ro = W.readouts(fig);
          const rN = W.readout('今天的区块', { parent: ro, color: 'gold' });
          const rM = W.readout('最长的间隔', { parent: ro });
          const rL = W.readout('超过 1 小时的间隔', { parent: ro, color: 'accent' });
          const rA = W.readout('多天平均：每天', { parent: ro, color: 'gold' });
          function upd() {
            const g = day ? gapsOf(day) : [];
            rN.set(day ? String(day.filter(t => t < 1440).length) : '—');
            rM.set(g.length ? f1(Math.max(...g.map(([a, b]) => b - a))) + ' 分钟' : '—');
            rL.set(String(g.filter(([a, b]) => b - a > 60).length) + ' 次');
            rA.set(stats.days ? f2(stats.long / stats.days) + ' 次（' + stats.days + ' 天）' : '按"模拟 1000 天"');
            p.request();
          }
          newDay();
        },
      },

      /* ================= 2 讲解：概率是面积 ================= */
      {
        id: 'density', kind: 'lesson', title: '概率是面积',
        render(body, ctx) {
          /* ---- 第一节：直方图收拢成密度 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '出块间隔可以取一整段里的任何值，恰好等于某个值（比如 10 分钟整）的概率是 0。要描述它，得把"每个值的概率"换成"密度"。' });
          U.paras(s1.text, [
            '右图是模拟的出块间隔（{s|金色}）。把横轴切成宽 $h$ 的小格，每格的高度画成**频率 ÷ 格宽**：这样一格的**面积**恰好是落在这一格里的比例。',
            '格子越切越细、样本越来越多，参差的柱子收拢成一条光滑的{p|蓝色}曲线 $f(x)$。它叫**概率密度**。',
          ]);
          W.keybox(s1.text, {
            title: '概率密度',
            tex: 'P(a\\le X\\le b)=\\int_a^b \\cP{f(x)}\\,dx,\\qquad f\\ge0,\\quad \\int_{-\\infty}^{\\infty}f(x)\\,dx=1',
            note: '概率是曲线下的**面积**，不是曲线的高度。单个点没有宽度，面积为 0：$P(X=a)=0$，所以 $\\le$ 与 $<$ 没有区别。',
          });
          lookBack(s1.text, '定积分 $\\int_a^b f(x)\\,dx$ 就是曲线在 $a$、$b$ 之间、横轴之上的面积，可以用越来越细的矩形（黎曼和）逼近——右图的直方图正是这样一排矩形。这一卷的面积都由页面数值算出，不需要你动手积分。');
          U.paras(s1.text, ['拖动两个{a|朱点}选一段 $[a,b]$：朱色阴影的面积是 $P(a\\le X\\le b)$；旁边的读数是模拟里落在这一段的比例。两者越来越接近。']);

          const lam = 0.1, f = x => PR3.expPdf(lam, x);
          const NMAX = 100000, POOL = new Float64Array(NMAX);
          let have = 0, h = 5, nShow = 1000, a = 5, b = 15;
          const F1 = W.figure(s1.fig, { title: '出块间隔：直方图与密度', legend: [['gold', '模拟（频率 ÷ 格宽）'], ['blue', '密度 $f(x)$'], ['accent', '$P(a\\le X\\le b)$']] });
          const p1 = new Plot(F1.body, {
            xmin: -2, xmax: 50, ymin: -0.004, ymax: 0.135, height: 290, xstep: 10, ystep: 0.05, xlabel: '分钟', ylabel: '',
            draw(p) {
              const n = Math.min(nShow, have);
              if (n) histDensity(p, POOL, n, 0, h, Math.ceil(50 / h), n, 'gold');
              p.shade(f, a, b, { fill: Theme.a('accent', 0.34) });
              PR3.density(p, f, { lineFrom: 0 });
              p.seg(a, 0, a, f(a), { color: C().accent, width: 1.2, glow: false });
              p.seg(b, 0, b, f(b), { color: C().accent, width: 1.2, glow: false });
            },
          });
          const r1 = PR.rng(144);
          PR3.batch(NMAX, 10000, (k, n) => { for (let i = 0; i < n; i++) POOL[have++] = PR3.sampleExp(r1, lam); upd1(); });
          p1.handle({ get: () => [a, 0], color: 'accent', set: x => { a = U.clamp(Math.round(x * 2) / 2, 0, b - 0.5); upd1(); }, onEnd: () => ctx.award('d4-density') });
          p1.handle({ get: () => [b, 0], color: 'accent', set: x => { b = U.clamp(Math.round(x * 2) / 2, a + 0.5, 48); upd1(); }, onEnd: () => ctx.award('d4-density') });
          F1.controls.append(
            W.slider({ label: '格宽 $h$', min: 0.25, max: 10, log: true, value: h, fmt: v => U.fmt(v, 2) + ' 分', onInput: v => { h = v; upd1(); } }),
            W.seg([{ label: '100 个', value: 100 }, { label: '1000 个', value: 1000 }, { label: '10 万个', value: NMAX }], { value: nShow, onChange: v => { nShow = v; upd1(); ctx.award('d4-density'); } }),
          );
          F1.setCaption('平均 10 分钟一块（$f(x)=0.1\\,e^{-0.1x}$）。金色柱的总面积永远是 1。');
          const ro1 = W.readouts(s1.fig);
          const rA = W.readout('面积 $\\int_a^b f$', { parent: ro1, color: 'accent' });
          const rS = W.readout('模拟里落在 $[a,b]$ 的比例', { parent: ro1, color: 'gold' });
          const rI = W.readout('区间', { parent: ro1 });
          function upd1() {
            const n = Math.min(nShow, have);
            let k = 0; for (let i = 0; i < n; i++) if (POOL[i] >= a && POOL[i] <= b) k++;
            rA.set(f3(Math.exp(-lam * a) - Math.exp(-lam * b)));
            rS.set(n ? f3(k / n) + '（' + PR.big(n) + ' 个）' : '…');
            rI.set(tx('[' + U.fmt(a, 1) + ',\\,' + U.fmt(b, 1) + ']'));
            p1.request();
          }
          upd1();

          /* ---- 第二节：密度不是概率 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '密度的高度不是概率。同样的出块间隔，改用**小时**作单位：曲线横向压缩 60 倍；为了面积仍是 1，高度要放大 60 倍——$f(0)=6$，比 1 还大。',
            '密度是"每单位长度上的概率"：很短的一段 $[x,x+\\Delta x]$ 里，$P\\approx f(x)\\,\\Delta x$。单位一换，它就跟着换。拖动右图的{a|朱点}看看。',
            '它和卷二第六章的**分布函数**是一对：$F(x)=P(X\\le x)$ 是 $f$ 下面从最左端到 $x$ 的面积；反过来，$f$ 是 $F$ 的斜率，$F\'(x)=f(x)$——《瞬息》卷二的微积分基本定理。',
          ]);
          W.quiz(s2.text, {
            q: '密度 $f(2)=3$。哪句话对？',
            options: ['$P(X=2)=3$', '$P(2\\le X\\le2.01)\\approx0.03$', '$P(X\\le2)=3$', '不可能'], answer: 1, cols: 4,
            explain: '$f(2)\\times0.01=0.03$。',
            onResult: () => { ctx.award('d4-density'); more(ctx, s2.text, [P('密度可以大于 1，只要总面积是 1；单个点的概率 $P(X=2)=0$，$P(X\\le2)$ 是 2 左边的面积，不会超过 1。')]); },
          });
          let unit = 'min', xx = 10;
          const sc = () => (unit === 'min' ? 1 : 60);   // 1 个单位 = 多少分钟
          const fu = x => PR3.expPdf(lam * sc(), x);
          const dx = () => 2 / sc();                       // 一小段：2 分钟
          const F2 = W.figure(s2.fig, { title: '同一个分布，换一个单位', legend: [['blue', '密度'], ['accent', '2 分钟那一小段']] });
          const p2 = new Plot(F2.body, {
            xmin: -2, xmax: 50, ymin: -0.004, ymax: 0.135, height: 270, xlabel: '分钟', ylabel: '',
            draw(p) {
              const c = C(), x0 = xx / sc(), w = dx();
              PR3.density(p, fu, { lineFrom: 0, fill: true, alpha: 0.12 });
              p.shade(fu, x0, x0 + w, { fill: Theme.a('accent', 0.55) });
              p.rect(x0, 0, w, fu(x0), { color: c.accent, width: 1.2, glow: false });
              p.label('f(0) = ' + U.fmt(fu(0), 2), 0, fu(0), { size: 12, mono: true, color: c.blue, dx: 8, dy: 4 });
            },
          });
          p2.handle({ get: () => [xx / sc(), 0], color: 'accent', set: x => { xx = U.clamp(x * sc(), 0, 44); upd2(); } });
          F2.controls.append(W.seg([{ label: '以分钟为单位', value: 'min' }, { label: '以小时为单位', value: 'h' }], { value: unit, onChange: v => {
            unit = v;
            p2.o.xlabel = v === 'min' ? '分钟' : '小时';
            if (v === 'min') p2.setView(-2, 50, -0.004, 0.135); else p2.setView(-2 / 60, 50 / 60, -0.24, 8.1);
            upd2();
          } }));
          F2.setCaption('两种单位画的是同一个随机变量。朱色小段的面积（概率）不变，密度的读数却差了 60 倍。');
          const ro2 = W.readouts(s2.fig);
          const rF = W.readout('$f(x)$', { parent: ro2, color: 'blue' });
          const rP = W.readout('小段的概率（面积）', { parent: ro2, color: 'accent' });
          const rD = W.readout('$f(x)\\times\\Delta x$', { parent: ro2 });
          function upd2() {
            const x0 = xx / sc(), w = dx();
            rF.set(U.fmt(fu(x0), 4) + (unit === 'min' ? ' /分钟' : ' /小时'));
            rP.set(U.fmt(Math.exp(-lam * xx) - Math.exp(-lam * (xx + 2)), 4));
            rD.set(U.fmt(fu(x0) * w, 4));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 3 讲解：均匀分布 ================= */
      {
        id: 'uniform', kind: 'lesson', title: '均匀分布',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const singles = PR3.WC2022.filter(m => m.x + m.y === 1).length;
          W.why(text, { text: '"落在哪里都一样可能"是最朴素的连续随机性。它的密度是一条水平线，叫均匀分布。' });
          U.paras(text, [
            '主案例：2022 年世界杯有 **' + singles + '** 场比赛 90 分钟只进了一个球（数据：维基百科各场比赛页面，由页面实时数出）。那一球最可能在第几分钟？',
            '在"进球是泊松过程"的模型里（第三章：每一小段时间进球的机会相同、彼此独立），**已知整场只进了一球**，它落在 90 分钟里哪一段的机会只与这一段的长短成正比：它的时刻服从 $[0,90]$ 上的**均匀分布**。',
          ]);
          W.keybox(text, {
            title: '均匀分布 $U[a,b]$',
            tex: '\\cP{f(x)}=\\frac1{b-a}\\ \\ (a\\le x\\le b),\\qquad P(c\\le X\\le d)=\\frac{d-c}{b-a}',
            note: '概率只看区间有多长，不看它在哪里。分布函数 $F(x)=\\frac{x-a}{b-a}$ 是一道直的斜坡。',
          });
          U.paras(text, [
            '右图模拟很多场比赛，只留下"整场只进一球"的那些，把那一球的时刻堆起来：{s|金色}直方图是平的，贴着{p|蓝色}水平线 $f=\\tfrac1{90}$。拖动{a|朱点}，区间概率就是"长度 ÷ 90"。',
            '这件事更一般：已知进了 $k$ 个球，这 $k$ 个时刻就像在 $[0,90]$ 上独立、均匀地撒下 $k$ 个点。终章模拟决赛时会用到。',
            '要注意：这是**模型**的结论。真实的比赛里末段进球更多（后面"第几分钟进球"一幕），真实的那一球并不完全均匀。',
          ]);
          let c0 = 30, d0 = 45, played = 0;
          const times = [];
          let r = PR.rng(1930);
          const F = W.figure(fig, { title: '只进一球的比赛：那一球的时刻', legend: [['gold', '模拟'], ['blue', '$f=\\tfrac1{90}$'], ['accent', '$[c,d]$']] });
          const p = new Plot(F.body, {
            xmin: -4, xmax: 94, ymin: -0.0012, ymax: 0.0215, height: 280, xstep: 15, ystep: 0.01, xlabel: '分钟', ylabel: '', yfmt: v => U.fmt(v, 3),
            draw(p) {
              const c = C();
              if (times.length) histDensity(p, times, times.length, 0, 7.5, 12, times.length, 'gold');
              p.rect(c0, 0, d0 - c0, 1 / 90, { fill: Theme.a('accent', 0.32), stroke: false });
              p.seg(0, 1 / 90, 90, 1 / 90, { color: c.blue, width: 2.4 });
              p.seg(0, 0, 0, 1 / 90, { color: Theme.a('blue', 0.5), width: 1, dash: [3, 3], glow: false });
              p.seg(90, 0, 90, 1 / 90, { color: Theme.a('blue', 0.5), width: 1, dash: [3, 3], glow: false });
            },
          });
          p.handle({ get: () => [c0, 0], color: 'accent', set: x => { c0 = U.clamp(Math.round(x), 0, d0 - 1); upd(); } });
          p.handle({ get: () => [d0, 0], color: 'accent', set: x => { d0 = U.clamp(Math.round(x), c0 + 1, 90); upd(); } });
          let job = null;
          function play(n) {
            if (job) job.cancel();
            job = PR3.batch(n, 1000, (k, m) => { for (let i = 0; i < m; i++) { const g = poisTimes(r, GR, 90); played++; if (g.length === 1) times.push(g[0]); } upd(); }, () => { job = null; upd(); });
          }
          F.controls.append(
            W.btn('踢 1000 场', () => play(1000), { small: true, kind: 'primary' }),
            W.btn('× 10 000', () => play(10000), { small: true }),
            W.btn('重置', () => { if (job) job.cancel(); times.length = 0; played = 0; r = PR.rng(PR.seed()); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }),
          );
          F.setCaption('每场按 2022 年的平均进球率（两队合计每场 $2\\lambda=' + U.fmt(2 * LAM, 3) + '$ 球）模拟；只有约 ' + pct(2 * LAM * Math.exp(-2 * LAM)) + ' 的比赛恰好进一球。');
          const ro = W.readouts(fig);
          const rT = W.readout('$P(c\\le X\\le d)=\\frac{d-c}{90}$', { parent: ro, color: 'accent' });
          const rS = W.readout('模拟：落在 $[c,d]$ 的比例', { parent: ro, color: 'gold' });
          const rN = W.readout('只进一球的场次 / 总场次', { parent: ro });
          function upd() {
            let k = 0; times.forEach(t => { if (t >= c0 && t <= d0) k++; });
            rT.set(f3((d0 - c0) / 90) + '（' + c0 + '′–' + d0 + '′）');
            rS.set(times.length ? f3(k / times.length) : '—');
            rN.set(PR.big(times.length) + ' / ' + PR.big(played));
            p.request();
          }
          play(1000);
          upd();
        },
      },

      /* ================= 4 趣题：随机到站等多久 ================= */
      {
        id: 'bus', kind: 'puzzle', title: '随机到站等多久',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一路公交车严格每 10 分钟一班。你不看时刻表，随便什么时候走到车站。',
          ]);
          W.quiz(text, {
            q: '等车超过 7 分钟的概率是？',
            options: ['30%', '70%', '7%', '约 50%'], answer: 0, cols: 4,
            explain: '你到站的时刻在一个 10 分钟的周期里是均匀的，等待时间 $W\\sim U[0,10]$。$W>7$ 的那一段长 3 分钟：$P=\\tfrac3{10}$。',
          });
          U.paras(text, [
            '等待时间 $W$ 在 $[0,10]$ 上均匀分布：密度是 $\\tfrac1{10}$ 的水平线，平均等 5 分钟——间隔的一半。右图按"随机到站"模拟，{s|金色}直方图是平的。',
            '如果车**不准点**——间隔时长时短、平均仍是 10 分钟——你的平均等待会**超过** 5 分钟：随机到站的人更容易落进长的那个间隔。这个"检查悖论"留到卷四《平均》。',
          ]);
          let H = 10, seed = 77;
          const waits = [], arr = [];
          let r = PR.rng(seed);
          const F = W.figure(fig, { title: '每 $H$ 分钟一班，随机到站', legend: [['blue', '车'], ['gold', '你到站 · 等待'], ['accent', '等超过 7 分钟']] });
          const p1 = new Plot(F.body, {
            xmin: -2, xmax: 62, ymin: -0.6, ymax: 1.2, height: 110, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.seg(0, 0, 60, 0, { color: c.axis, width: 1, glow: false });
              for (let t = 0; t <= 60 + 1e-9; t += H) { p.seg(t, -0.2, t, 0.6, { color: c.blue, width: 2.2 }); }
              for (let m = 0; m <= 60; m += 10) p.label(m + '′', m, -0.42, { size: 10.5, num: true, color: c.muted, align: 'center' });
              arr.slice(-12).forEach(([a, w], i) => {
                const y = 0.2 + 0.07 * (i % 12), long = w > 7;
                p.seg(a, y, a + w, y, { color: long ? c.accent : Theme.a('gold', 0.8), width: 1.6, glow: false });
                p.dot(a, y, { r: 3, color: c.gold, ring: 0, glow: false });
              });
            },
          });
          const p2 = new Plot(F.body, {
            xmin: -1, xmax: 21, ymin: -0.012, ymax: 0.3, height: 190, xstep: 5, ystep: 0.1, xlabel: '等待（分钟）', ylabel: '',
            draw(p) {
              const c = C();
              if (waits.length) histDensity(p, waits, waits.length, 0, H / 10, 10, waits.length, 'gold');
              if (H > 7) p.rect(7, 0, H - 7, 1 / H, { fill: Theme.a('accent', 0.25), stroke: false });
              p.seg(0, 1 / H, H, 1 / H, { color: c.blue, width: 2.4 });
              p.seg(H, 0, H, 1 / H, { color: Theme.a('blue', 0.5), width: 1, dash: [3, 3], glow: false });
            },
          });
          function add(n) {
            const go = m => { for (let i = 0; i < m; i++) { const a = r() * 60, w = H * Math.ceil(a / H) - a; waits.push(w); arr.push([a, w]); } if (arr.length > 200) arr.splice(0, arr.length - 50); };
            if (n < 1000) { go(n); upd(); } else PR3.batch(n, 2000, (k, m) => { go(m); upd(); });
          }
          PR.simPanel(F.controls, { steps: [1, 100, 10000], verb: '到站', onStep: add, onReset: () => { waits.length = 0; arr.length = 0; r = PR.rng(PR.seed()); upd(); } });
          F.controls.append(W.slider({ label: '班次间隔 $H$', min: 4, max: 20, step: 1, value: H, fmt: v => v + ' 分', onInput: v => { H = v; waits.length = 0; arr.length = 0; upd(); } }));
          const ro = W.readouts(fig);
          const rM = W.readout('模拟的平均等待', { parent: ro, color: 'gold' });
          const rH = W.readout('理论：$H/2$', { parent: ro, color: 'blue' });
          const rL = W.readout('$P(W>7)$：理论 · 模拟', { parent: ro, color: 'accent' });
          function upd() {
            const n = waits.length;
            rM.set(n ? f2(waits.reduce((s, w) => s + w, 0) / n) + ' 分' : '—');
            rH.set(U.fmt(H / 2, 1) + ' 分');
            rL.set(pct(Math.max(0, (H - 7) / H)) + ' · ' + (n ? pct(waits.filter(w => w > 7).length / n) : '—'));
            p1.request(); p2.request();
          }
          add(30);
        },
      },

      /* ================= 5 讲解：指数分布与无记忆 ================= */
      {
        id: 'exponential', kind: 'lesson', title: '指数分布与无记忆',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '出块、衰变、来电都有一个共同点：每一刻发生的机会都一样，和已经等了多久无关。这样的等待时间服从指数分布。' });
          U.paras(text, [
            '设平均每单位时间发生 $\\lambda$ 次（比特币：每分钟 $\\lambda=0.1$ 次）。把时间切成长 $h$ 的小段，每一小段里发生的机会约是 $\\lambda h$，各段互相独立。到 $t$ 还没发生，就是这 $t/h$ 段全部落空：',
            '$$P(T>t)\\approx(1-\\lambda h)^{t/h}\\ \\xrightarrow{\\ h\\to0\\ }\\ e^{-\\lambda t}.$$',
            '（这个极限就是《瞬息》卷一里复利逼出 $e$ 的那个；高观点幕"切细的几何分布"再细看。）',
          ]);
          W.keybox(text, {
            title: '指数分布 $\\mathrm{Exp}(\\lambda)$',
            tex: 'P(T>t)=e^{-\\lambda t},\\qquad \\cP{f(t)}=\\lambda e^{-\\lambda t}\\quad(t\\ge0)',
            note: '平均等待 $1/\\lambda$。等待超过平均值的 $k$ 倍：$P(T>k/\\lambda)=e^{-k}$。比特币等一小时，$k=6$：$e^{-6}\\approx0.25\\%$。',
          });
          U.paras(text, [
            '**无记忆**：已经等了 $s$ 分钟还没出块，再等 $t$ 分钟以上的概率是',
            '$$P(T>s+t\\mid T>s)=\\frac{e^{-\\lambda(s+t)}}{e^{-\\lambda s}}=e^{-\\lambda t}=P(T>t).$$',
            '已经等过的时间一笔勾销。这和第二章几何分布的无记忆是同一件事，只是时间连续了。右图拖动{b|绿色}竖线 $s$：只看 $s$ 右边，按剩下的面积重新放大，{b|绿色}曲线和原来的{p|蓝色}曲线一模一样，只是平移了 $s$。',
            '**半衰期**：一半的等待在哪一刻之前结束？解 $e^{-\\lambda t}=\\tfrac12$ 得 $t=\\ln2/\\lambda$——指数分布的**中位数**，放射性里叫半衰期。比特币是 $10\\ln2\\approx6.9$ 分钟：一半的区块不到 7 分钟就来了，平均却是 10 分钟——少数很长的等待把平均拉高了。',
          ]);
          W.keybox(text, { title: '半衰期', tex: 't_{1/2}=\\frac{\\ln2}{\\lambda}\\approx0.69\\times\\text{平均等待}' });
          W.quiz(text, {
            q: '平均 10 分钟一块，已经 20 分钟没出。"还要再等多久"的中位数约是：',
            options: ['6.9 分钟', '接近 0：早该出了', '26.9 分钟', '10 分钟'], answer: 0, cols: 2,
            explain: '无记忆：中位数仍是 $10\\ln2$。',
            onResult: () => { ctx.award('d4-half'); ctx.award('d4-exp'); more(ctx, text, [P('剩下的等待仍是 $\\mathrm{Exp}(0.1)$，和刚开始等时一样。"早该出了"是赌徒谬误的连续版。')]); },
          });

          let mean = 10, s = 15;
          const lamF = () => 1 / mean;
          const f = x => PR3.expPdf(lamF(), x);
          let samp = [], seed = 600;
          const F = W.figure(fig, { title: '等过 $s$ 之后，剩下的等待', legend: [['blue', '$f(t)$'], ['green', '已等 $s$ 之后'], ['gold', '模拟']] });
          const p = new Plot(F.body, {
            xmin: -2, xmax: 62, ymin: -0.006, ymax: 0.215, height: 290, xstep: 10, ystep: 0.05, xlabel: '分钟', ylabel: '',
            draw(p) {
              const c = C(), l = lamF();
              const rest = samp.filter(t => t > s);
              if (rest.length) {
                const cnt = new Array(25).fill(0);
                rest.forEach(t => { const k = Math.floor((t - s) / 2); if (k < 25) cnt[k]++; });
                cnt.forEach((m, k) => { if (m && s + 2 * k < 62) p.rect(s + 2 * k, 0, 2, m / rest.length / 2, { fill: Theme.a('gold', 0.45), color: Theme.a('gold', 0.85), width: 1, glow: false }); });
              }
              PR3.density(p, f, { lineFrom: 0, fill: true, alpha: 0.1 });
              p.shade(x => l * Math.exp(-l * (x - s)), s, 62, { fill: Theme.a('green', 0.14) });
              p.fn(x => (x < s ? null : l * Math.exp(-l * (x - s))), { from: s, to: 62, color: c.green, width: 2.2 });
              p.seg(s, 0, s, 0.205, { color: c.green, width: 1.2, dash: [5, 4], glow: false });
              p.label('s', s, 0.205, { size: 14, math: true, color: c.green, dx: 7 });
              const med = mean * LN2;
              p.seg(med, 0, med, f(med), { color: Theme.a('violet', 0.8), width: 1.2, dash: [3, 3], glow: false });
              p.label('中位数', med, f(med), { size: 10.5, color: c.violet, dx: 4, dy: -8 });
            },
          });
          p.handle({ get: () => [s, 0], color: 'green', set: x => { s = U.clamp(Math.round(x), 0, 45); upd(); }, onEnd: () => ctx.award('d4-exp') });
          function sim() { const r = PR.rng(seed++); samp = []; PR3.batch(4000, 1000, (k, n) => { for (let i = 0; i < n; i++) samp.push(PR3.sampleExp(r, lamF())); upd(); }); }
          F.controls.append(
            W.slider({ label: '平均等待 $1/\\lambda$', min: 5, max: 20, step: 0.5, value: mean, fmt: v => U.fmt(v, 1) + ' 分', onInput: v => { mean = v; samp = []; upd(); } }),
            W.btn('模拟 4000 次等待', sim, { small: true }),
          );
          F.setCaption('绿色是"已经等了 $s$"之后剩余时间的密度：$f(t)/P(T>s)$，$t>s$。金色是模拟里 $T>s$ 的那些，按剩余时间重新画的直方图。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$P(T>s+10\\mid T>s)$', { parent: ro, color: 'green' });
          const r2 = W.readout('$P(T>10)$', { parent: ro, color: 'blue' });
          const r3 = W.readout('模拟：$T>s$ 中再等 10 分以上', { parent: ro, color: 'gold' });
          function upd() {
            const q = Math.exp(-10 * lamF()), rest = samp.filter(t => t > s);
            r1.set(f3(q)); r2.set(f3(q));
            r3.set(rest.length ? f3(rest.filter(t => t > s + 10).length / rest.length) + '（' + rest.length + ' 个）' : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 悖论：原子不会变老 ================= */
      {
        id: 'atom', kind: 'paradox', title: '原子不会变老',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const HALF = 5730, lam = LN2 / HALF;
          U.paras(text, [
            '碳-14 的半衰期约 5730 年。一个碳-14 原子刚刚在大气里生成；另一个已经存在了 1 万年，还没衰变。',
          ]);
          guessThen(text, ctx, {
            id: 'v3.continuous.atom',
            label: '那个**已经存在了 1 万年**的原子，在接下来的 5730 年里衰变的概率是多少？',
            min: 0, max: 100, step: 1, value: 70, fmt: v => Math.round(v) + '%', truth: 50,
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '还是 **50%**，和刚生成的那个一样。' + (Math.abs(v - 50) <= 5 ? '你没有被"它老了"骗到。' : v > 50 ? '你猜它"更该衰变了"——这是把人的经验搬到了原子身上。' : '你猜它"更稳了"——可活得久并不说明它更结实。') }),
            P('原子没有"年龄"：它内部没有零件在磨损。衰变的时刻服从指数分布，$P(T>s+t\\mid T>s)=P(T>t)$。右图拖动滑块，换成活过任何年数的原子，比例都停在一半附近。'),
          ]);
          U.paras(text, [
            '人不一样。一个 80 岁的人在接下来十年里去世的概率，远高于一个 20 岁的人：人会变老（后面"冈珀茨"一幕）。',
            '卷二第四章看过：一个原子**迟早**会衰变（概率 1）。这里问的是另一件事：衰变的**时刻**有没有记忆。答案是没有——连续的等待时间里，这样的分布只有一种（下一幕证明）。',
          ]);
          let age = 10000;
          const N = 20000, Lf = new Float64Array(N);
          let have = 0;
          const F = W.figure(fig, { title: '两万个碳-14 原子的寿命（模拟）', legend: [['blue', '密度'], ['gold', '活过 $a$ 年'], ['accent', '其中 5730 年内衰变']] });
          const p = new Plot(F.body, {
            xmin: -1500, xmax: 41500, ymin: -0.000004, ymax: 0.000135, height: 290, xstep: 10000, ystep: 0.00005, xlabel: '寿命（年）', ylabel: '',
            xfmt: v => (v ? v / 1000 + ' 千' : '0'), yfmt: () => '',
            draw(p) {
              const c = C(), W0 = 1000, nb = 41, cnt = new Array(nb).fill(0);
              for (let i = 0; i < have; i++) { const k = Math.floor(Lf[i] / W0); if (k < nb) cnt[k]++; }
              cnt.forEach((m, k) => {
                if (!m) return;
                const x = k * W0, mid = x + W0 / 2;
                const col = mid < age ? 'ink2' : mid < age + HALF ? 'accent' : 'gold';
                p.rect(x, 0, W0, m / have / W0, { fill: Theme.a(col, col === 'ink2' ? 0.18 : 0.55), color: Theme.a(col, 0.6), width: 1, glow: false });
              });
              PR3.density(p, x => PR3.expPdf(lam, x), { lineFrom: 0 });
              p.seg(age, 0, age, 0.000128, { color: c.gold, width: 1.2, dash: [5, 4], glow: false });
              p.label('a', age, 0.000128, { size: 14, math: true, color: c.gold, dx: 6 });
              p.seg(age + HALF, 0, age + HALF, 0.0001, { color: c.accent, width: 1, dash: [3, 3], glow: false });
            },
          });
          const r = PR.rng(14);
          PR3.batch(N, 5000, (k, n) => { for (let i = 0; i < n; i++) Lf[have++] = PR3.sampleExp(r, lam); upd(); });
          F.controls.append(W.slider({ label: '已经存在 $a$', min: 0, max: 30000, step: 100, value: age, fmt: v => PR.big(v) + ' 年', color: 'gold', onInput: v => { age = v; upd(); } }));
          F.setCaption('灰色是 $a$ 年之前已经衰变的。在活过 $a$ 年的原子里，朱色（接下来 5730 年内衰变）始终约占一半。');
          const ro = W.readouts(fig);
          const rA = W.readout('活过 $a$ 年的', { parent: ro, color: 'gold' });
          const rB = W.readout('其中 5730 年内衰变', { parent: ro, color: 'accent' });
          const rC = W.readout('比例（理论 50%）', { parent: ro });
          function upd() {
            let alive = 0, dec = 0;
            for (let i = 0; i < have; i++) if (Lf[i] > age) { alive++; if (Lf[i] <= age + HALF) dec++; }
            rA.set(PR.big(alive)); rB.set(PR.big(dec)); rC.set(alive ? pct(dec / alive, 1) : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 证明：只有指数分布无记忆 ================= */
      {
        id: 'memoryproof', kind: 'proof', title: '只有指数分布无记忆',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '要证明什么', text: '指数分布无记忆。反过来：一个连续的等待时间如果无记忆，是否只能是指数分布？是的。' });
          U.paras(text, [
            '设 $T\\ge0$ 是连续随机变量，记**生存函数** $G(t)=P(T>t)=1-F(t)$。无记忆 $P(T>s+t\\mid T>s)=P(T>t)$ 就是',
            '$$G(s+t)=G(s)\\,G(t)\\qquad(s,t\\ge0).$$',
          ]);
          U.paras(text, [
            '**一、整数。** $T$ 连续，$P(T=0)=0$，所以 $G(0)=1$。反复用方程：$G(2)=G(1)^2$，……，$G(n)=G(1)^n$。',
            '**二、有理数。** $G(1)=G(\\tfrac1m+\\cdots+\\tfrac1m)=G(\\tfrac1m)^m$，所以 $G(\\tfrac1m)=G(1)^{1/m}$；再由整数的情形，$G(\\tfrac nm)=G(1)^{n/m}$。对一切正有理数 $q$：$G(q)=G(1)^q$。',
            '**三、$G(1)>0$。** 若 $G(1)=0$，则所有 $G(\\tfrac1m)=0$；$G=1-F$ 右连续（卷二第六章），于是 $G(0)=\\lim G(\\tfrac1m)=0$，与 $G(0)=1$ 矛盾。',
            '**四、$G(1)<1$。** 若 $G(1)=1$，则所有 $G(n)=1$；可 $T$ 取有限值，$G(n)\\to0$，矛盾。记 $\\lambda=-\\ln G(1)>0$，于是 $G(q)=e^{-\\lambda q}$。',
            '**五、实数。** $G$ 单调不增。任取 $t\\ge0$，用有理数 $q_1\\le t\\le q_2$ 夹住它：$e^{-\\lambda q_2}\\le G(t)\\le e^{-\\lambda q_1}$。让 $q_1,q_2\\to t$，得 $G(t)=e^{-\\lambda t}$，即 $F(t)=1-e^{-\\lambda t}$。',
          ]);
          U.paras(text, ['所以无记忆的连续等待时间只能服从指数分布。第二章在整数上证过同样的事：只有几何分布无记忆——那里只走到第一步，这里多走了"有理数"和"实数"两步。']);
          W.qed(text);
          U.paras(text, ['右图：选一个分布，拖动 $s$。{p|蓝色}是 $G(t)$，{b|绿色}是"已经等了 $s$"之后的 $G(s+t)/G(s)$。只有指数分布，两条曲线永远重合。']);

          const DIST = {
            exp: { label: '指数', G: t => Math.exp(-t / 6) },
            unif: { label: '均匀 $[0,20]$', G: t => Math.max(0, 1 - t / 20) },
            old: { label: '会变老', G: t => Math.exp(-Math.pow(t / 7, 2)) },
            young: { label: '越熬越稳', G: t => Math.exp(-Math.pow(t / 3, 0.5)) },
          };
          let dk = 'old', s = 4;
          const F = W.figure(fig, { title: '$G(s+t)/G(s)$ 与 $G(t)$', legend: [['blue', '$G(t)$'], ['green', '$G(s+t)/G(s)$']] });
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 20.5, ymin: -0.04, ymax: 1.08, height: 280, xstep: 5, ystep: 0.25, xlabel: 't', ylabel: '',
            draw(p) {
              const c = C(), G = DIST[dk].G, gs = G(s);
              p.fn(G, { from: 0, to: 20.5, color: c.blue, width: 2.4 });
              if (gs > 1e-9) p.fn(t => G(s + t) / gs, { from: 0, to: 20.5, color: c.green, width: 2, dash: [7, 5] });
              p.seg(5, G(5), 5, gs > 1e-9 ? G(s + 5) / gs : 0, { color: c.accent, width: 3 });
              p.dot(5, G(5), { r: 4, color: c.blue });
              if (gs > 1e-9) p.dot(5, G(s + 5) / gs, { r: 4, color: c.green });
            },
          });
          F.controls.append(
            W.seg(Object.keys(DIST).map(k => ({ label: DIST[k].label, value: k })), { value: dk, onChange: v => { dk = v; upd(); } }),
            W.slider({ label: '已经等了 $s$', min: 0, max: 15, step: 0.5, value: s, color: 'green', onInput: v => { s = v; upd(); }, onChange: () => ctx.award('d4-exp') }),
          );
          F.setCaption('"会变老"：风险上升，等过的越久越快到来；"越熬越稳"：风险下降。朱色竖线是 $t=5$ 处两条曲线的差。');
          const ro = W.readouts(fig);
          const rG = W.readout('$G(5)$', { parent: ro, color: 'blue' });
          const rC = W.readout('$G(s+5)/G(s)$', { parent: ro, color: 'green' });
          function upd() {
            const G = DIST[dk].G, gs = G(s);
            rG.set(f3(G(5))); rC.set(gs > 1e-9 ? f3(G(s + 5) / gs) : '无定义（$G(s)=0$）');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 讲解：第几分钟进球（终极问题） ================= */
      {
        id: 'firstgoal', kind: 'lesson', title: '第几分钟进球',
        render(body, ctx) {
          /* ---- 第一节：指数模型 ---- */
          const s1 = L.split(body);
          const med = LN2 / GR, p00 = Math.exp(-2 * LAM);
          const real00 = PR3.WC2022.filter(m => m.x === 0 && m.y === 0).length;
          W.why(s1.text, { text: '比分只说进了几个，没说什么时候进。若一场比赛里每一分钟进球的机会都一样、彼此独立，等第一个进球的时间就服从指数分布。' });
          U.paras(s1.text, [
            '**终极问题**：第三章算出，2022 年每队每场（90 分钟）平均进 $\\lambda=168/128=' + U.fmt(LAM, 4) + '$ 球；两队合计每场 $2\\lambda=' + U.fmt(2 * LAM, 3) + '$ 球，每分钟约 ' + U.fmt(GR, 4) + ' 球。',
            '把进球时刻看成泊松过程，第一个进球的时刻 $T\\sim\\mathrm{Exp}(2\\lambda/90)$（单位：分钟），平均 ' + U.fmt(1 / GR, 1) + ' 分钟。比赛只有 90 分钟：$T>90$ 就是 0:0。',
          ]);
          guessThen(s1.text, ctx, {
            id: 'v3.continuous.firstgoal',
            label: '按这个模型，**一半的比赛**在第几分钟之前就有了第一个进球？',
            min: 0, max: 90, step: 1, value: 45, fmt: v => '第 ' + Math.round(v) + ' 分钟', truth: med,
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '第 **' + f1(med) + '** 分钟。指数分布的中位数是 $\\ln2\\times$平均等待，只有平均（' + f1(1 / GR) + ' 分钟）的 69%：短的等待很多，长的等待少却很长。' + (Math.abs(v - med) <= 6 ? '你猜得很准。' : v > med ? '你猜晚了。' : '你猜早了。') }),
            P('巧的是，2022 年决赛的第一个进球正在第 23 分钟（梅西的点球）。'),
          ]);
          U.paras(s1.text, [
            '0:0 的概率是 $P(T>90)=e^{-2\\lambda}=' + PR.pctTex(p00, 1) + '$：64 场里约 ' + U.fmt(64 * p00, 1) + ' 场。2022 年实际有 **' + real00 + '** 场 0:0——比模型多。第七章会回到"低比分偏多"。',
            '右图先模拟一届 64 场：每一行是一场，{s|金点}是进球，{a|朱点}是第一个进球。切到"1000 届"，看第一个进球的时刻堆成的直方图贴着{p|蓝色}的指数密度。',
          ]);
          let seed = 2022, mode = 'cup', cup = null, job = null;
          const firsts = [];
          function playCup(r) { return U.range(64).map(() => poisTimes(r, GR, 90)); }
          const F1 = W.figure(s1.fig, { title: '第一个进球的时刻', legend: [['gold', '进球（模拟）'], ['accent', '第一个进球'], ['blue', '指数密度']] });
          const p1 = new Plot(F1.body, {
            xmin: -5, xmax: 97, ymin: -2, ymax: 65, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (mode === 'cup') {
                if (p.v.ymax < 10) p.camera(-5, 97, -2, 65);
                for (let i = 0; i < 64; i++) {
                  const y = 63.5 - i, g = cup ? cup[i] : [];
                  p.seg(0, y, 90, y, { color: Theme.a('ink2', 0.15), width: 1, glow: false });
                  g.forEach((t, j) => p.dot(t, y, { r: j ? 2.2 : 3, color: j ? c.gold : c.accent, ring: 0, glow: false }));
                  if (!g.length) p.label('0:0', 92, y, { size: 8.5, mono: true, color: c.muted });
                }
                [0, 15, 30, 45, 60, 75, 90].forEach(m => p.label(m + '′', m, -1.2, { size: 10, num: true, color: c.muted, align: 'center' }));
                p.seg(med, -0.3, med, 64, { color: Theme.a('violet', 0.7), width: 1, dash: [4, 4], glow: false });
              } else {
                const ymax = 0.042;
                p.camera(-5, 97, -0.004, ymax * 1.05);
                p.seg(0, 0, 90, 0, { color: c.axis, width: 1, glow: false });
                const fin = firsts.filter(t => t <= 90);
                if (firsts.length) histDensity(p, fin, fin.length, 0, 5, 18, firsts.length, 'gold');
                PR3.density(p, x => (x > 90 ? null : GR * Math.exp(-GR * x)), { from: 0, to: 90, lineFrom: 0, lineTo: 90 });
                if (firsts.length) { const z = (firsts.length - fin.length) / firsts.length; p.rect(91, 0, 4, z / 4, { fill: Theme.a('accent', 0.5), stroke: false }); p.label('0:0', 93, z / 4, { size: 10, color: c.accent, align: 'center', dy: -8 }); }
                [0, 15, 30, 45, 60, 75, 90].forEach(m => p.label(m + '′', m, 0, { size: 10, num: true, color: c.muted, align: 'center', dy: 12 }));
                p.seg(med, 0, med, GR * Math.exp(-GR * med), { color: c.violet, width: 1.2, dash: [3, 3], glow: false });
                p.label('中位数 ' + f1(med) + '′', med, GR * Math.exp(-GR * med), { size: 10.5, color: c.violet, dx: 6, dy: -6 });
              }
            },
          });
          function newCup() { cup = playCup(PR.rng(seed)); upd1(); }
          const segM = W.seg([{ label: '一届 64 场', value: 'cup' }, { label: '1000 届的第一个进球', value: 'hist' }], { value: mode, onChange: v => {
            mode = v;
            if (v === 'hist' && !firsts.length && !job) {
              const r = PR.rng(seed + 7);
              job = PR3.batch(64000, 4000, (k, n) => { for (let i = 0; i < n; i++) { const t = PR3.sampleExp(r, GR); firsts.push(t > 90 ? Infinity : t); } upd1(); }, () => { job = null; upd1(); });
            }
            upd1();
          } });
          F1.controls.append(segM, W.btn('再踢一届', () => { seed = PR.seed(); mode = 'cup'; segM.value = 'cup'; newCup(); }, { small: true, icon: 'refresh' }));
          const ro1 = W.readouts(s1.fig);
          const rZ = W.readout('这一届的 0:0', { parent: ro1, color: 'accent' });
          const rM = W.readout('模拟：第一球的中位数', { parent: ro1, color: 'gold' });
          const rP = W.readout('模型：$P(0{:}0)=e^{-2\\lambda}$', { parent: ro1, color: 'blue' });
          function upd1() {
            rZ.set(cup ? cup.filter(g => !g.length).length + ' 场（实际 ' + real00 + '）' : '—');
            const src = mode === 'hist' && firsts.length ? firsts : cup ? cup.map(g => (g.length ? g[0] : Infinity)) : [];
            const m = median(src);
            rM.set(src.length ? (isFinite(m) ? f1(m) + ' 分钟' : '—') + '（' + PR.big(src.length) + ' 场）' : '—');
            rP.set(pct(p00, 1));
            p1.request();
          }
          newCup();

          /* ---- 第二节：末段进球更多：风险函数 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '模型说每一分钟都一样，真实的比赛不是这样。库巴伊与托里奥拉（2019，《人体运动学杂志》）统计了 1998–2014 年五届世界杯 320 场、795 个进球。',
            '按 15 分钟一段，前五段各有 ' + KT.slice(0, 5).join('、') + ' 个，最后一段（76–90 分钟）有 **' + KT[5] + '** 个，占 ' + pct(KT[5] / 795, 1) + '。原因有很多：体力下降、落后的一方压上、补时……',
            '"到此刻还没发生，此刻发生的速率"叫**风险函数**。对进球的泊松过程，第一个进球的风险就是此刻的进球率。',
          ]);
          W.keybox(s2.text, {
            title: '风险函数',
            tex: 'h(t)=\\frac{\\cP{f(t)}}{P(T>t)},\\qquad P(T>t)=e^{-\\int_0^t h(u)\\,du}',
            note: '$\\int_0^t h$ 是 $h$ 曲线下从 0 到 $t$ 的面积。指数分布的 $h\\equiv\\lambda$：风险不随时间变，这正是无记忆。$h$ 上升叫"会变老"，下降叫"越熬越稳"。',
          });
          U.paras(s2.text, [
            '右图把那份统计的进球率画成{s|金色}阶梯（保持每场平均 $2\\lambda$ 球不变），{p|蓝色}是常数。滑块从"常数"拉到"真实的阶梯"：第一个进球的时刻往后推，可 0:0 的概率纹丝不动——它只取决于总面积 $\\int_0^{90}h=2\\lambda$。',
            '这就是指数模型的局限：它假定风险恒定。终章算 3:3 时仍用恒定的进球率；"末段进球更多"是要记下的修正方向之一。',
          ]);
          const hStep = KT.map(k => 2 * LAM * (k / KT_SUM) / 15);
          let w = 0;
          const hAt = t => (1 - w) * GR + w * hStep[Math.min(5, Math.max(0, Math.floor(t / 15)))];
          const Hcum = t => { let s = 0; for (let k = 0; k < 6; k++) { const a = 15 * k, b = Math.min(t, a + 15); if (b > a) s += (b - a) * ((1 - w) * GR + w * hStep[k]); } return s; };
          const Smix = t => Math.exp(-Hcum(t));
          const medMix = () => { let lo = 0, hi = 90; if (Hcum(90) < LN2) return Infinity; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (Hcum(m) >= LN2) hi = m; else lo = m; } return hi; };
          const F2 = W.figure(s2.fig, { title: '进球率（风险）与"还没进球"的比例', legend: [['blue', '常数风险'], ['gold', '按 1998–2014 世界杯'], ['accent', '混合后']] });
          const pa = new Plot(F2.body, {
            xmin: -4, xmax: 94, ymin: -0.004, ymax: 0.056, height: 150, xstep: 15, ystep: 0.02, xlabel: '分钟', ylabel: 'h', yfmt: v => U.fmt(v, 2),
            draw(p) {
              const c = C();
              hStep.forEach((h, k) => p.rect(15 * k, 0, 15, h, { fill: Theme.a('gold', 0.3), color: Theme.a('gold', 0.8), width: 1, glow: false }));
              p.seg(0, GR, 90, GR, { color: c.blue, width: 2 });
              p.fn(t => (t > 90 ? null : hAt(t)), { from: 0, to: 89.99, color: c.accent, width: 2.4 });
            },
          });
          const pb = new Plot(F2.body, {
            xmin: -4, xmax: 94, ymin: -0.03, ymax: 1.05, height: 190, xstep: 15, ystep: 0.25, xlabel: '分钟', ylabel: '',
            draw(p) {
              const c = C();
              p.fn(t => Math.exp(-GR * t), { from: 0, to: 90, color: c.blue, width: 2 });
              p.fn(Smix, { from: 0, to: 90, color: c.accent, width: 2.4 });
              const m = medMix();
              p.hline(0.5, { color: Theme.a('violet', 0.6) });
              if (isFinite(m)) p.dot(m, 0.5, { r: 4.5, color: c.accent });
              p.dot(90, Smix(90), { r: 4.5, color: c.accent });
              p.label('P(0:0)', 90, Smix(90), { size: 10.5, color: c.accent, align: 'right', dx: -8, dy: -10 });
            },
          });
          F2.controls.append(W.slider({ label: '常数 → 真实阶梯', min: 0, max: 1, step: 0.01, value: w, fmt: v => pct(v), onInput: v => { w = v; upd2(); }, onChange: () => ctx.award('d4-hazard') }));
          F2.setCaption('上：风险 $h(t)$（每分钟的进球率）。下：$P(T>t)=e^{-\\int_0^t h}$，还没有进球的比赛所占的比例。');
          const ro2 = W.readouts(s2.fig);
          const q1 = W.readout('第一球的中位数', { parent: ro2, color: 'accent' });
          const q2 = W.readout('上半场就破门', { parent: ro2 });
          const q3 = W.readout('$P(0{:}0)$', { parent: ro2, color: 'violet' });
          function upd2() {
            const m = medMix();
            q1.set(f1(m) + ' 分钟'); q2.set(pct(1 - Smix(45), 1)); q3.set(pct(Smix(90), 1));
            pa.request(); pb.request();
          }
          upd2();
        },
      },

      /* ================= 10 应用 · 考古：碳十四测年 ================= */
      {
        id: 'c14', kind: 'world', tag: '考古', title: '碳十四测年',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const HALF = 5730, LIBBY = 5568;
          U.paras(text, [
            '20 世纪 40 年代末，美国化学家利比（Willard Libby）想到：活着的生物不断和大气交换碳，体内碳-14 所占的比例与大气相同；死后不再补充，碳-14 就按指数规律减少。量出还剩多少，就能反推死了多久。',
            '1949 年前后，他用年代已知的样品验证了这个方法；1960 年，他因此获得诺贝尔化学奖。',
            '每个碳-14 原子的寿命是独立的指数分布，所以一大块样品里"还没衰变"的比例 $r$ 几乎正好是 $e^{-\\lambda t}$。倒过来解：',
            '$$t=\\frac{t_{1/2}}{\\ln2}\\,\\ln\\frac1r,\\qquad t_{1/2}\\approx' + HALF + '\\text{ 年}.$$',
            '一个细节：利比当年用的半衰期是 ' + LIBBY + ' 年。后来测得更准的值是 ' + HALF + ' 年，可为了和旧数据可比，测年报告至今仍按 ' + LIBBY + ' 年换算出"放射性碳年龄"，再用树轮等校准曲线修正成公历年代。',
            '卷二第四章看过 400 个碳-14 原子"迟早衰变"；这里倒过来用那条曲线：从剩下的比例读出时间。拖动右图的滑块。',
          ]);
          let r0 = 0.5;
          const age = (r, hl) => hl / LN2 * Math.log(1 / r);
          const F = W.figure(fig, { title: '剩下的碳-14 比例 → 年龄', legend: [['blue', '$2^{-t/5730}$'], ['gold', '测得的比例'], ['accent', '推出的年龄']] });
          const p = new Plot(F.body, {
            xmin: -2000, xmax: 52000, ymin: -0.04, ymax: 1.06, height: 290, xstep: 10000, ystep: 0.25, xlabel: '年', ylabel: '', xfmt: v => (v ? v / 1000 + ' 千' : '0'), yfmt: v => pct(v),
            draw(p) {
              const c = C(), t = age(r0, HALF);
              for (let k = 1; k <= 8; k++) p.seg(k * HALF, 0, k * HALF, Math.pow(2, -k), { color: Theme.a('ink2', 0.25), width: 1, dash: [2, 4], glow: false });
              p.fn(x => (x < 0 ? null : Math.pow(2, -x / HALF)), { from: 0, to: 52000, color: c.blue, width: 2.4 });
              p.seg(0, r0, Math.min(t, 52000), r0, { color: c.gold, width: 1.4, dash: [5, 4], glow: false });
              if (t <= 52000) { p.seg(t, r0, t, 0, { color: c.accent, width: 1.4, dash: [5, 4], glow: false }); p.dot(t, r0, { r: 5, color: c.accent }); }
            },
          });
          p.handle({ get: () => [Math.min(age(r0, HALF), 52000), r0], color: 'gold', set: (x, y) => { r0 = U.clamp(y, 0.002, 1); sl.value = r0; upd(); } });
          const sl = W.slider({ label: '测得剩下的比例 $r$', min: 0.002, max: 1, log: true, value: r0, color: 'gold', fmt: v => PR.pct(v, v < 0.1 ? 2 : 1), onInput: v => { r0 = v; upd(); } });
          F.controls.append(sl);
          F.setCaption('灰色虚线是每过一个半衰期的位置：剩 50%、25%、12.5%……约五万年后只剩不到 0.3%，就很难测准了。');
          const ro = W.readouts(fig);
          const rT = W.readout('推出的年龄', { parent: ro, color: 'accent' });
          const rK = W.readout('经过了几个半衰期', { parent: ro });
          const rL = W.readout('若按利比的 5568 年', { parent: ro });
          function upd() {
            const t = age(r0, HALF);
            rT.set(PR.big(Math.round(t)) + ' 年'); rK.set(f2(t / HALF)); rL.set(PR.big(Math.round(age(r0, LIBBY))) + ' 年');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 考古：都灵裹尸布 ================= */
      {
        id: 'shroud', kind: 'world', tag: '考古', title: '都灵裹尸布',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const HALF = 5730, lam = LN2 / HALF, T0 = 1988;
          U.paras(text, [
            '都灵裹尸布是一块亚麻布，上面有一个男人淡淡的正反面影像，一些信徒相信它是包裹过耶稣的布。',
            '1988 年，布上剪下一小条，分给牛津、亚利桑那、苏黎世三家实验室，用加速器质谱测碳-14；三家还同时测了三份年代已知的对照样品。结果 1989 年 2 月发表在《自然》上（达蒙等，作者来自三家实验室）：亚麻的年代是**公元 1260–1390 年**（至少 95% 的置信度）——中世纪。',
            '关于取样位置、污染的争论此后一直有，但测年结果没有被推翻。',
            '它靠的就是上一幕那条指数曲线。右图是**示意**：按 5730 年的半衰期直接换算、不做校准（真实的结果经过了校准曲线）。一块公元 1325 年前后的布，到 1988 年约剩 ' + pct(Math.exp(-lam * (T0 - 1325)), 1) + ' 的碳-14；若是公元 1 世纪的布，应剩约 ' + pct(Math.exp(-lam * (T0 - 30)), 1) + '。',
            '两者差十几个百分点，测量精度却在 1% 以内，所以能分得清清楚楚。拖动"测量误差"，看年代区间怎样跟着变宽。',
          ]);
          let r0 = Math.exp(-lam * (T0 - 1325)), sig = 0.004;
          const yearOf = r => T0 - Math.log(1 / r) / lam;
          const F = W.figure(fig, { title: '剩下的比例 → 公历年代（示意，未校准）', legend: [['blue', '1988 年时的剩余比例'], ['gold', '测得 ± 2 倍误差'], ['accent', '推出的年代']] });
          const p = new Plot(F.body, {
            xmin: -100, xmax: 2050, ymin: 0.74, ymax: 1.01, height: 290, xstep: 500, ystep: 0.05, xlabel: '公元', ylabel: '', yfmt: v => pct(v), xfmt: v => String(Math.round(v)),
            draw(p) {
              const c = C(), lo = r0 - 2 * sig, hi = Math.min(0.9999, r0 + 2 * sig), y0 = yearOf(lo), y1 = yearOf(hi);
              p.rect(-100, lo, 2150, hi - lo, { fill: Theme.a('gold', 0.16), stroke: false });
              p.hline(r0, { color: c.gold, width: 1.4, dash: [5, 4] });
              p.rect(y0, 0.74, y1 - y0, 0.012, { fill: Theme.a('accent', 0.75), stroke: false });
              p.fn(y => (y > T0 ? null : Math.exp(-lam * (T0 - y))), { from: -100, to: T0, color: c.blue, width: 2.4 });
              p.dot(yearOf(r0), r0, { r: 5, color: c.accent });
              p.seg(30, 0.74, 30, Math.exp(-lam * (T0 - 30)), { color: Theme.a('violet', 0.8), width: 1.2, dash: [3, 3], glow: false });
              p.label('公元 1 世纪', 30, Math.exp(-lam * (T0 - 30)), { size: 10.5, color: c.violet, dx: 6, dy: -8 });
            },
          });
          F.controls.append(
            W.slider({ label: '测得的比例', min: 0.76, max: 0.99, step: 0.0005, value: r0, color: 'gold', fmt: v => pct(v, 2), onInput: v => { r0 = v; upd(); } }),
            W.slider({ label: '测量误差 σ', min: 0.001, max: 0.02, step: 0.0005, value: sig, fmt: v => pct(v, 2), onInput: v => { sig = v; upd(); } }),
          );
          F.setCaption('横轴是布的年代，蓝线是"这年的布到 1988 年还剩多少碳-14"。金色带是测得值 ± 2σ，投到横轴上就是朱色的年代区间。');
          const ro = W.readouts(fig);
          const rY = W.readout('推出的年代', { parent: ro, color: 'accent' });
          const rR = W.readout('约 95% 区间（± 2σ）', { parent: ro, color: 'gold' });
          const rW = W.readout('区间宽度', { parent: ro });
          function upd() {
            const y0 = yearOf(r0 - 2 * sig), y1 = yearOf(Math.min(0.9999, r0 + 2 * sig));
            rY.set('公元 ' + Math.round(yearOf(r0)) + ' 年'); rR.set(Math.round(y0) + '–' + Math.round(y1)); rW.set(Math.round(y1 - y0) + ' 年');
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用 · 药理学：一级消除 ================= */
      {
        id: 'drug', kind: 'world', tag: '药理学', title: '一级消除与用药间隔',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '很多药物在体内按"一级动力学"消除：每个药物分子在每一刻被清除的机会相同、彼此独立。于是一个分子留到 $t$ 时刻的概率是 $e^{-kt}$，大量分子留下的比例也是它——血药浓度 $C(t)=C_0e^{-kt}$，半衰期 $t_{1/2}=\\ln2/k$。',
            '这和碳-14 是同一条曲线，只是时间尺度从几千年变成了几小时。',
            '每隔 $\\tau$ 小时服一次同样的剂量，上一剂还没消除完，下一剂又叠上去，最后浓度在一个范围里起伏，叫**稳态**。稳态的峰值是第一剂的 $\\frac1{1-2^{-\\tau/t_{1/2}}}$ 倍；大约 4–5 个半衰期接近稳态（4 个半衰期是 $1-2^{-4}\\approx94\\%$）。',
            '半衰期短的药，一天要吃好几次，否则谷底太低；半衰期长的，一天一次就够，但要好几天才达到稳态。右图是**示意药物**，不是用药建议。',
          ]);
          let th = 6, tau = 8;
          const kOf = () => LN2 / th;
          const Cc = t => { const k = kOf(); let s = 0; for (let n = 0; n * tau <= t + 1e-9; n++) s += Math.exp(-k * (t - n * tau)); return s; };
          const peak = () => 1 / (1 - Math.pow(2, -tau / th));
          const F = W.figure(fig, { title: '每 $\\tau$ 小时一剂的血药浓度（示意）', legend: [['blue', '浓度'], ['violet', '稳态的峰与谷']] });
          const p = new Plot(F.body, {
            xmin: -2, xmax: 74, ymin: -0.1, ymax: 2.2, height: 280, xstep: 12, ystep: 0.5, xlabel: '小时', ylabel: '',
            draw(p) {
              const c = C(), pk = peak(), tr = pk * Math.pow(2, -tau / th);
              p.hline(pk, { color: Theme.a('violet', 0.8) }); p.hline(tr, { color: Theme.a('violet', 0.8) });
              p.hline(1, { color: Theme.a('ink2', 0.3) });
              p.label('第一剂', 72, 1, { size: 10.5, color: c.muted, align: 'right', dy: -8 });
              p.fn(t => (t < 0 ? null : Cc(t)), { from: 0, to: 72, color: c.blue, width: 2.2, res: 1 });
              for (let n = 0; n * tau <= 72; n++) p.dot(n * tau, 0, { r: 3, color: c.gold, ring: 0, glow: false });
            },
          });
          function rescale() { p.setView(-2, 74, -0.1, Math.max(2.2, peak() * 1.12)); }
          F.controls.append(
            W.slider({ label: '半衰期 $t_{1/2}$', min: 2, max: 24, step: 0.5, value: th, fmt: v => U.fmt(v, 1) + ' 小时', onInput: v => { th = v; rescale(); upd(); } }),
            W.slider({ label: '用药间隔 $\\tau$', min: 4, max: 24, step: 1, value: tau, fmt: v => v + ' 小时', onInput: v => { tau = v; rescale(); upd(); } }),
          );
          F.setCaption('浓度以"第一剂刚服下"为 1。金点是服药时刻；紫色虚线是稳态时一个周期里的最高与最低。');
          const ro = W.readouts(fig);
          const r1 = W.readout('稳态峰值 / 第一剂', { parent: ro, color: 'violet' });
          const r2 = W.readout('稳态的峰 / 谷', { parent: ro });
          const r3 = W.readout('接近稳态（94%）约需', { parent: ro, color: 'blue' });
          function upd() {
            r1.set(f2(peak()) + ' 倍'); r2.set(U.fmt(Math.pow(2, tau / th), 1) + ' 倍'); r3.set(U.fmt(4 * th, 0) + ' 小时');
            p.request();
          }
          rescale(); upd();
        },
      },

      /* ================= 13 应用 · 通信：哥本哈根的电话 ================= */
      {
        id: 'erlang', kind: 'world', tag: '通信', title: '哥本哈根的电话',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1908 年，丹麦数学家埃尔朗（A. K. Erlang）进入哥本哈根电话公司，负责新成立的实验室。交换机要装多少条线？线少了，来电打不进；线多了，白白闲置。',
            '1909 年，他发表《概率论与电话通话》，说明随机打来的电话次数服从泊松分布——等价地，相邻两次来电的间隔服从指数分布。1917 年他又给出计算"打不进的概率"的公式，排队论由此开端。今天话务量的单位就叫"爱尔兰"（erlang），呼叫中心排班仍在用他的公式。',
            '右图模拟一小时的来电（示意）。{s|金色}是间隔的直方图，{p|蓝色}是指数密度：短的间隔最多，越长越少。',
            '等到第 $k$ 个来电的时间，是 $k$ 个独立的指数间隔之和，这个分布就以他命名：**埃尔朗分布**。它怎么算，第六章的"卷积"会讲。',
          ]);
          let rate = 2, seed = 1909, calls = [];
          const gaps = [];
          const xm = () => 3 / rate;
          const F = W.figure(fig, { title: '来电的间隔（模拟，示意）', legend: [['gold', '来电 · 间隔'], ['blue', '指数密度']] });
          const pT = new Plot(F.body, {
            xmin: -2, xmax: 62, ymin: -0.7, ymax: 0.8, height: 80, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.seg(0, 0, 60, 0, { color: c.axis, width: 1, glow: false });
              calls.forEach(t => p.seg(t, -0.35, t, 0.35, { color: c.gold, width: 1.4, glow: false }));
              [0, 15, 30, 45, 60].forEach(m => p.label(m + ' 分', m, -0.55, { size: 10, num: true, color: c.muted, align: 'center' }));
            },
          });
          const pH = new Plot(F.body, {
            xmin: -0.1, xmax: 3, ymin: -0.04, ymax: 2.2, height: 200, xlabel: '间隔（分钟）', ylabel: '',
            draw(p) {
              const w = xm() / 24;
              if (gaps.length) histDensity(p, gaps, gaps.length, 0, w, 24, gaps.length, 'gold');
              PR3.density(p, x => PR3.expPdf(rate, x), { lineFrom: 0 });
            },
          });
          function hour() { const r = PR.rng(seed); calls = poisTimes(r, rate, 60); }
          function addGaps(c) { for (let i = 1; i < c.length; i++) gaps.push(c[i] - c[i - 1]); }
          let job = null;
          F.controls.append(
            W.slider({ label: '每分钟来电 $\\lambda$', min: 0.5, max: 5, step: 0.1, value: rate, onInput: v => { rate = v; gaps.length = 0; hour(); addGaps(calls); pH.setView(-0.03 * xm(), xm(), -0.02 * rate * 1.1, rate * 1.1); upd(); } }),
            W.btn('再听一小时', () => { seed = PR.seed(); hour(); addGaps(calls); upd(); }, { small: true, icon: 'refresh' }),
            W.btn('听 100 小时', () => {
              if (job) job.cancel();
              const r = PR.rng(seed + 3);
              job = PR3.batch(100, 10, (k, n) => { for (let i = 0; i < n; i++) addGaps(poisTimes(r, rate, 60)); upd(); }, () => { job = null; upd(); });
            }, { small: true }),
          );
          F.setCaption('上：一小时里每一次来电。下：所有记下的间隔。');
          const ro = W.readouts(fig);
          const rN = W.readout('这一小时的来电', { parent: ro, color: 'gold' });
          const rM = W.readout('平均间隔：模拟 · 理论', { parent: ro });
          const rS = W.readout('短于平均一半：模拟 · 理论', { parent: ro, color: 'blue' });
          function upd() {
            const n = gaps.length, mu = 1 / rate;
            rN.set(calls.length + ' 次');
            rM.set((n ? f2(gaps.reduce((a, b) => a + b, 0) / n) : '—') + ' · ' + f2(mu) + ' 分');
            rS.set((n ? pct(gaps.filter(g => g < mu / 2).length / n) : '—') + ' · ' + pct(1 - Math.exp(-0.5)));
            pT.request(); pH.request();
          }
          pH.setView(-0.03 * xm(), xm(), -0.02 * rate * 1.1, rate * 1.1);
          hour(); addGaps(calls); upd();
        },
      },

      /* ================= 14 应用 · 精算：冈珀茨定律 ================= */
      {
        id: 'gompertz', kind: 'world', tag: '精算', title: '人会变老',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1825 年，英国精算师冈珀茨（Benjamin Gompertz）在《皇家学会哲学汇刊》上发表论文，指出成年以后，人在一年里死亡的概率大致随年龄按指数增长。后人常把它说成：**成年后，死亡率大约每 8 年翻一倍**。',
            '用这一章的话说：人的寿命的**风险函数**在上升，$h(x)=a\\,e^{bx}$，翻倍时间是 $\\ln2/b$。指数分布的风险是常数——所以人的寿命不是指数分布：人会变老，原子不会。',
            '右图是**示意参数**：30 岁时的年死亡率取 0.1%，翻倍时间用滑块调。{b|绿色}是一个风险恒定、中位寿命相同的"不会变老"的对照。',
            '看读数：风险恒定时，30 岁的人与 80 岁的人"再活 10 年"的概率完全一样；按冈珀茨定律，两者天差地别。保险公司给不同年龄的人定不同的保费，依据的就是这条上升的风险曲线。',
          ]);
          let D = 8, mode = 'S';
          const a0 = 0.001;
          const bOf = () => LN2 / D;
          const Hg = (x, y) => a0 / bOf() * (Math.exp(bOf() * (y - 30)) - Math.exp(bOf() * (x - 30)));   // ∫_x^y h
          const Sg = x => Math.exp(-Hg(30, x));
          const medAge = () => 30 + Math.log(1 + LN2 * bOf() / a0) / bOf();
          const lamE = () => LN2 / (medAge() - 30);
          const Se = x => Math.exp(-lamE() * (x - 30));
          const F = W.figure(fig, { title: '从 30 岁起（示意）', legend: [['blue', '冈珀茨：风险指数上升'], ['green', '风险恒定（对照）']] });
          const p = new Plot(F.body, {
            xmin: 27, xmax: 112, ymin: -0.04, ymax: 1.06, height: 280, xstep: 10, ystep: 0.25, xlabel: '岁', ylabel: '', yfmt: v => pct(v),
            draw(p) {
              const c = C();
              if (mode === 'S') {
                p.fn(x => (x < 30 ? null : Sg(x)), { from: 30, to: 112, color: c.blue, width: 2.4 });
                p.fn(x => (x < 30 ? null : Se(x)), { from: 30, to: 112, color: c.green, width: 2, dash: [7, 5] });
                p.hline(0.5, { color: Theme.a('ink2', 0.3) });
                p.dot(medAge(), 0.5, { r: 4.5, color: c.blue });
              } else {
                // 对数刻度：纵轴 0..1 对应 10^-4 .. 1
                const Y = h => (Math.log10(Math.max(1e-4, Math.min(1, h))) + 4) / 4;
                [1e-4, 1e-3, 1e-2, 1e-1, 1].forEach(v => { p.hline(Y(v), { color: Theme.a('ink2', 0.2) }); p.label(v >= 0.01 ? pct(v) : v === 1e-3 ? '0.1%' : '0.01%', 28, Y(v), { size: 10, color: c.muted, dy: -7 }); });
                p.fn(x => (x < 30 ? null : Y(a0 * Math.exp(bOf() * (x - 30)))), { from: 30, to: 112, color: c.blue, width: 2.4 });
                p.fn(x => (x < 30 ? null : Y(lamE())), { from: 30, to: 112, color: c.green, width: 2, dash: [7, 5] });
              }
            },
          });
          F.controls.append(
            W.seg([{ label: '存活比例', value: 'S' }, { label: '年死亡率（对数刻度）', value: 'h' }], { value: mode, onChange: v => {
              mode = v; p.o.yfmt = v === 'S' ? (y => pct(y)) : (() => ''); upd();
            } }),
            W.slider({ label: '死亡率翻倍时间', min: 6, max: 12, step: 0.5, value: D, fmt: v => U.fmt(v, 1) + ' 年', onInput: v => { D = v; upd(); } }),
          );
          F.setCaption('冈珀茨：$h(x)=0.001\\cdot2^{(x-30)/D}$（示意）。对数刻度下，指数上升的风险是一条直线。');
          const ro = W.readouts(fig);
          const r1 = W.readout('30 岁 → 再活 10 年', { parent: ro, color: 'blue' });
          const r2 = W.readout('80 岁 → 再活 10 年', { parent: ro, color: 'blue' });
          const r3 = W.readout('风险恒定时（任何年龄）', { parent: ro, color: 'green' });
          const r4 = W.readout('一半的人活过', { parent: ro });
          function upd() {
            r1.set(pct(Math.exp(-Hg(30, 40)), 1)); r2.set(pct(Math.exp(-Hg(80, 90)), 1)); r3.set(pct(Math.exp(-10 * lamE()), 1)); r4.set(f1(medAge()) + ' 岁');
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 应用 · 工程：浴盆曲线 ================= */
      {
        id: 'bathtub', kind: 'world', tag: '工程', title: '浴盆曲线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '电子元件、硬盘、机器零件的故障率（风险函数）常画成一只**浴盆**：刚出厂时，有缺陷的陆续坏掉，故障率高而下降（早期失效）；中间很长一段，故障率大致不变（随机失效）；最后磨损老化，故障率上升（耗损失效）。',
            '中间那段平的就是指数分布：在那段时间里，用了三年的零件和新零件一样可靠。所以在随机失效期里"定期换新件"并不能减少故障——换下来的旧件并不比新件更容易坏。',
            '工厂常做**老化筛选**（burn-in）：出厂前先通电运行一段时间，把早夭的筛掉。右图是**示意**参数，拖动滑块看筛选的效果。',
          ]);
          // 示意：早期 A·e^{-t/τ}（累计约 6%）+ 常数 0.03/年 + 耗损 (t/9)^5
          const A = 0.4, TAU = 0.15, C0 = 0.03;
          const h = t => A * Math.exp(-t / TAU) + C0 + 5 / 9 * Math.pow(t / 9, 4);
          const H = t => A * TAU * (1 - Math.exp(-t / TAU)) + C0 * t + Math.pow(t / 9, 5);
          let bi = 0;
          const F = W.figure(fig, { title: '故障率 $h(t)$：一只浴盆（示意）', legend: [['blue', '$h(t)$'], ['gold', '老化筛选'], ['accent', '之后的 5 年']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 12.3, ymin: -0.02, ymax: 0.62, height: 280, xstep: 2, ystep: 0.1, xlabel: '年', ylabel: 'h（每年）', yfmt: v => U.fmt(v, 1),
            draw(p) {
              const c = C();
              p.rect(0, 0, 0.6, 0.6, { fill: Theme.a('ink2', 0.06), stroke: false });
              p.rect(0.6, 0, 6.4, 0.6, { fill: Theme.a('blue', 0.06), stroke: false });
              p.rect(7, 0, 5.3, 0.6, { fill: Theme.a('ink2', 0.06), stroke: false });
              p.label('早期失效', 0.05, 0.58, { size: 10.5, color: c.muted });
              p.label('随机失效：近似指数分布', 1.2, 0.58, { size: 10.5, color: c.blue });
              p.label('耗损失效', 7.3, 0.58, { size: 10.5, color: c.muted });
              if (bi > 0) p.shade(h, 0, bi, { fill: Theme.a('gold', 0.45) });
              p.shade(h, bi, bi + 5, { fill: Theme.a('accent', 0.22) });
              p.fn(t => (t < 0 ? null : Math.min(0.62, h(t))), { from: 0, to: 12.3, color: c.blue, width: 2.4 });
            },
          });
          F.controls.append(W.slider({ label: '老化筛选时长', min: 0, max: 1, step: 0.02, value: bi, color: 'gold', fmt: v => U.fmt(v * 12, 0) + ' 个月', onInput: v => { bi = v; upd(); } }));
          F.setCaption('阴影面积 $\\int h$ 决定存活：$P(\\text{再用满 5 年}\\mid\\text{已用 }b)=e^{-\\int_b^{b+5}h}$。');
          const ro = W.readouts(fig);
          const r1 = W.readout('新件用满 5 年', { parent: ro, color: 'blue' });
          const r2 = W.readout('筛选后再用满 5 年', { parent: ro, color: 'accent' });
          const r3 = W.readout('筛选中淘汰', { parent: ro, color: 'gold' });
          function upd() {
            r1.set(pct(Math.exp(-H(5)), 1)); r2.set(pct(Math.exp(-(H(bi + 5) - H(bi))), 1)); r3.set(pct(1 - Math.exp(-H(bi)), 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 高观点：切细的几何分布 ================= */
      {
        id: 'limitgeom', kind: 'deep', title: '指数分布是切细的几何分布',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const lam = 0.1;
          U.paras(text, [
            '第二章的几何分布：每一轮成功的概率是 $p$，前 $n$ 轮都失败的概率是 $(1-p)^n$。',
            '把时间切成长 $h$ 的小段，每段"发生"的概率 $p=\\lambda h$，各段独立。到 $t$ 还没发生，就是前 $\\lfloor t/h\\rfloor$ 段都失败：',
            '$$P(T_h>t)=(1-\\lambda h)^{\\lfloor t/h\\rfloor}\\ \\longrightarrow\\ e^{-\\lambda t}\\qquad(h\\to0).$$',
            '右图把 $h$ 越调越小：{s|金色}台阶越来越密，收拢成{p|蓝色}的指数曲线。平均等待一直是 $h\\cdot\\frac1p=\\frac1\\lambda$。所以**指数分布就是连续时间的几何分布**，两者的无记忆是同一件事。',
            '比特币挖矿正是这样：每一次哈希尝试是一次伯努利试验，成功概率极小，每秒又试极多次——切得极细的几何分布。',
            '同样的切法在第三章给出了泊松：$[0,t]$ 里有 $t/h$ 段，发生的次数是 $B(t/h,\\lambda h)$，$h\\to0$ 时趋于 $\\mathrm{Pois}(\\lambda t)$。**一个泊松过程，两种看法：数次数是泊松，量间隔是指数。** 两种看法对得上：$P(T>t)=P(N_t=0)=e^{-\\lambda t}$。',
          ]);
          let h = 5;
          const Sh = t => (t < 0 ? 1 : Math.pow(1 - lam * h, Math.floor(t / h + 1e-12)));
          const F = W.figure(fig, { title: '$P(T_h>t)$ 收拢成 $e^{-\\lambda t}$（$\\lambda=0.1$/分钟）', legend: [['gold', '切成长 $h$ 的几何分布'], ['blue', '$e^{-\\lambda t}$']] });
          const p = new Plot(F.body, {
            xmin: -2, xmax: 72, ymin: -0.03, ymax: 1.05, height: 290, xstep: 10, ystep: 0.25, xlabel: '分钟', ylabel: '',
            draw(p) {
              const c = C(), n = Math.ceil(72 / h);
              for (let k = 0; k < n; k++) p.seg(k * h, Sh(k * h), Math.min(72, (k + 1) * h), Sh(k * h), { color: c.gold, width: h > 1 ? 2.2 : 1.6, glow: false });
              p.fn(t => (t < 0 ? null : Math.exp(-lam * t)), { from: 0, to: 72, color: c.blue, width: 2, alpha: 0.9 });
              p.seg(60, 0, 60, Sh(60), { color: Theme.a('accent', 0.8), width: 1.2, dash: [4, 4], glow: false });
            },
          });
          F.controls.append(W.slider({ label: '每段长 $h$', min: 0.05, max: 8, log: true, value: h, fmt: v => U.fmt(v, 2) + ' 分钟', onInput: v => { h = v; upd(); } }));
          F.setCaption('朱色虚线在 $t=60$：等一小时还没出块的概率。');
          const ro = W.readouts(fig);
          const rp = W.readout('每段的概率 $p=\\lambda h$', { parent: ro, color: 'gold' });
          const r1 = W.readout('$P(T_h>60)$', { parent: ro, color: 'gold' });
          const r2 = W.readout('$e^{-6}$', { parent: ro, color: 'blue' });
          function upd() { rp.set(U.fmt(lam * h, 4)); r1.set(PR.pct(Sh(60), 3)); r2.set(PR.pct(Math.exp(-6), 3)); p.request(); }
          upd();
        },
      },

      /* ================= 17 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '连续的量练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：面积与概率、指数分布、无记忆、半衰期与风险函数。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', pic: 'unif', q: '$X$ 在 $[0,20]$ 上均匀分布。$P(5\\le X\\le8)$ 是多少？（小数）', ans: 0.15, tol: 1e-3, hint: '长度 ÷ 总长。', ansTex: '\\tfrac3{20}=0.15', sol: '均匀分布只看长度：$\\tfrac{8-5}{20}=0.15$。' },
            { kind: 'mc', pic: 'point', q: '$X$ 是连续随机变量，密度为 $f$。$P(X=3)$ 等于：', opts: ['$f(3)$', '$0$', '$F(3)$', '不能确定'], answer: 1, explain: '单个点没有宽度，面积为 0。$f(3)$ 是密度（每单位长度的概率），不是概率。' },
            { kind: 'num', pic: 'tail', q: '平均 10 分钟出一个区块（指数分布）。等待超过 20 分钟的概率？（保留三位小数）', ans: Math.exp(-2), tol: 0.002, hint: '$P(T>t)=e^{-\\lambda t}$，$\\lambda=0.1$。', ansTex: 'e^{-2}\\approx0.135', sol: '$e^{-0.1\\times20}=e^{-2}\\approx0.135$：超过平均值 2 倍。' },
            { kind: 'mc', pic: 'memory', q: '同上，已经 15 分钟没出块。接下来 5 分钟内出块的概率是：', opts: ['$1-e^{-0.5}\\approx39\\%$', '$1-e^{-2}\\approx86\\%$', '$e^{-0.5}\\approx61\\%$', '大于 39%，因为已经等了很久'], answer: 0, explain: '无记忆：剩余等待仍是 $\\mathrm{Exp}(0.1)$，$P(T\\le5)=1-e^{-0.5}\\approx39\\%$。' },
            { kind: 'num', pic: 'half', q: '某药物半衰期 8 小时（一级消除）。服药 24 小时后，体内还剩百分之几？', ans: 12.5, tol: 0.2, hint: '24 小时是几个半衰期？', ansTex: '2^{-3}=12.5\\%', sol: '24 小时 = 3 个半衰期：$2^{-3}=12.5\\%$。' },
            { kind: 'mc', pic: 'hazard', q: '成年后，人的死亡率大约每 8 年翻一倍。这说明人的寿命：', opts: ['服从指数分布，没有记忆', '风险函数上升，不是指数分布', '风险函数下降，越活越稳', '和年龄无关'], answer: 1, explain: '指数分布的风险是常数。冈珀茨定律：风险按指数上升——人会变老。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -1, xmax: 31, ymin: -0.08, ymax: 1.1, height: 280, axes: false, grid: false,
            draw(p) {
              const c = C(), qq = QS[qi], X = x => x;   // 横轴 0..30
              p.seg(0, 0, 30, 0, { color: c.axis, width: 1, glow: false });
              if (qq.pic === 'unif') {
                p.rect(0, 0, 20, 0.5, { fill: Theme.a('blue', 0.12), color: c.blue, width: 2 });
                if (shown) p.rect(5, 0, 3, 0.5, { fill: Theme.a('accent', 0.55), stroke: false });
                [0, 5, 8, 20].forEach(v => p.label(String(v), X(v), 0, { size: 11, num: true, color: c.muted, align: 'center', dy: 12 }));
              } else if (qq.pic === 'point') {
                const f = x => 0.9 * Math.exp(-Math.pow((x - 12) / 6, 2));
                PR3.density(p, f, { from: 0, to: 30, lineFrom: 0, lineTo: 30, fill: true, alpha: 0.12 });
                p.seg(12, 0, 12, f(12), { color: c.accent, width: 2 });
                p.label(shown ? '一条线段：面积 0' : 'X = 3 处', 12, f(12), { size: 11, color: c.accent, dx: 8, dy: -6 });
              } else if (qq.pic === 'tail' || qq.pic === 'memory') {
                const f = x => 0.9 * Math.exp(-x / 10);
                PR3.density(p, f, { from: 0, to: 30, lineFrom: 0, lineTo: 30 });
                if (qq.pic === 'tail') { if (shown) p.shade(f, 20, 30, { fill: Theme.a('accent', 0.4) }); p.label('20 分', 20, 0, { size: 11, color: c.muted, align: 'center', dy: 12 }); }
                else {
                  p.seg(15, 0, 15, 1, { color: c.green, width: 1.4, dash: [5, 4], glow: false });
                  p.label('已等 15 分', 15, 1, { size: 11, color: c.green, dx: 6 });
                  if (shown) p.shade(f, 15, 20, { fill: Theme.a('accent', 0.45) });
                }
              } else if (qq.pic === 'half') {
                p.fn(t => (t < 0 ? null : Math.pow(2, -t / 8)), { from: 0, to: 30, color: c.blue, width: 2.4 });
                [8, 16, 24].forEach(t => p.seg(t, 0, t, Math.pow(2, -t / 8), { color: Theme.a('ink2', 0.35), width: 1, dash: [3, 3], glow: false }));
                p.label('24 小时', 24, 0, { size: 11, color: c.muted, align: 'center', dy: 12 });
                if (shown) p.dot(24, 0.125, { r: 5, color: c.accent });
              } else if (qq.pic === 'hazard') {
                p.fn(t => 0.05 * Math.exp(t / 9), { from: 0, to: 30, color: c.blue, width: 2.4 });
                p.fn(() => 0.3, { from: 0, to: 30, color: c.green, width: 2, dash: [7, 5] });
                p.label('死亡率（风险）', 1, 0.95, { size: 11, color: c.blue });
                p.label('常数风险', 22, 0.3, { size: 11, color: c.green, dy: -10 });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'c4c-q' });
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '面积、无记忆与风险函数，你都用熟了。' : '记住三句话：概率是密度下的面积；指数分布 $P(T>t)=e^{-\\lambda t}$，等过的时间一笔勾销；风险函数上升，就是"会变老"。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 18 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：第几分钟进球',
        render(body, ctx) {
          const med = LN2 / GR, p00 = Math.exp(-2 * LAM);
          Book.milestone(body, ctx, {
            text: [
              '比特币平均 10 分钟一个区块，一小时等不到一个的事却平均每 ' + U.fmt(1 / (144 * Math.exp(-6)), 1) + ' 天就有一次：等待时间服从指数分布，$P(T>60)=e^{-6}$。平均之外，还有一条长长的尾巴。',
              '第四块拼图：**第几分钟进球**。把进球看成泊松过程，第一个进球的时刻近似指数分布：按 2022 年的进球率，一半的比赛在第 ' + f1(med) + ' 分钟前破门，0:0 的概率约 ' + pct(p00, 1) + '。真实的进球率在比赛末段更高——风险函数不是常数，这是指数模型要打的折扣。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v3'); },
            notes: [
              '**密度**：连续随机变量取单个值的概率是 0；$P(a\\le X\\le b)=\\int_a^b f$，概率是面积（回看《瞬息》卷二）。$f$ 可以大于 1；$F\'=f$。',
              '**均匀分布** $U[a,b]$：$f=\\frac1{b-a}$，概率只看长度。已知只进了一球，那一球的时刻（模型里）在 $[0,90]$ 上均匀；随机到站等车，等待在 $[0,H]$ 上均匀。',
              '**指数分布**：$P(T>t)=e^{-\\lambda t}$，$f=\\lambda e^{-\\lambda t}$，平均 $1/\\lambda$；超过平均的 $k$ 倍，概率 $e^{-k}$。',
              '**无记忆**：$P(T>s+t\\mid T>s)=P(T>t)$。原子不会变老。连续分布里只有指数分布无记忆（$G(s+t)=G(s)G(t)$ 的证明）。',
              '**半衰期** $=\\ln2/\\lambda$，指数分布的中位数：碳-14 约 5730 年（利比 1949，1960 年诺贝尔化学奖）；都灵裹尸布 1260–1390 年（《自然》1989）；药物的一级消除与用药间隔。',
              '**风险函数** $h=f/(1-F)$，$1-F(t)=e^{-\\int_0^th}$：指数分布是常数；冈珀茨（1825）的死亡率指数上升；浴盆曲线；世界杯进球的最后 15 分钟最多（1998–2014：' + pct(KT[5] / 795, 1) + '）。',
              '**埃尔朗**（1909）：来电次数是泊松、间隔是指数，排队论由此开始。',
              '**极限**：指数分布是切细的几何分布；泊松过程"数次数是泊松，量间隔是指数"。',
            ],
            next: '下一章：钟形。一届世界杯的总进球是 128 个泊松之和，它的分布长成一座钟；可文班亚马 2.22 米的身高，按钟形几乎不该存在——钟的中间很准，尾巴要小心。',
          });
        },
      },
    ],
  });
})();
