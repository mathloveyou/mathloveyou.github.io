/* =========================================================
   《偶然》卷三 · 第五章 钟形（正态分布）
   ---------------------------------------------------------
   幕表：
    1 wemby      叙事              2.22 米                            （先猜 v3.normal.wemby）
    2 bell       讲解 ★            一座钟，两个参数                    → 卡 d5-normal
    3 heights    应用 · 人体测量    中国人的身高：两座钟叠在一起
    4 zscore     讲解 ★            标准化与 Φ                          （先猜 v3.normal.p180）→ 卡 d5-z
    5 gaokao     悖论              排前 2%，换一门却只是中上
    6 iq         应用 · 心理学      均值 100、标准差 15
    7 rule       讲解 ★            68–95–99.7                          → 卡 d5-689
    8 sixsigma   应用 · 工业        六西格玛与 1.5σ 的约定
    9 measure    应用 · 测量        量一根木棍十次                      → 卡 d5-linear
   10 ceres      应用 · 天文        谷神星与最小二乘
   11 quetelet   应用 · 社会学      凯特勒的"平均人"
   12 herschel   证明              赫歇尔—麦克斯韦：旋转不变 + 独立 ⇒ 正态
      ＋ 长镜头「旋转不变 + 独立」插在 herschel 之后（js/v3/films/f5-normal.js）
   14 maxwell    应用 · 物理学      分子的速度
   15 goalsum    讲解 ★            一届世界杯的总进球（终极问题）      （先猜 v3.normal.spread）
   16 tails      高观点            正态不是"正常"：尾巴
   17 quiz       挑战（3 星）       正态分布练习（六题）
   18 milestone  收获              里程碑：钟形
   色彩（卷三）：理论分布与密度 蓝；数据、模拟与猜测 金；事件 / 焦点 / 尾巴 朱；
         第二组（女性、语文）绿；分布函数 Φ、累积与平均 紫。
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
  const f1 = v => U.fmt(v, 1, { fixed: true });
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  const phi = (x, mu = 0, s = 1) => PR3.normPdf(x, mu, s);
  const Phi = (x, mu = 0, s = 1) => PR3.normCdf(x, mu, s);
  /** 上尾 P(X ≥ x)：走 Φ(−z)，远处的尾巴也有相对精度 */
  const upper = (x, mu = 0, s = 1) => PR3.normCdf(-(x - mu) / s);
  /** 很小的数写成科学计数法（HTML） */
  const tiny = (x, d = 1) => (x === 0 ? '0' : x >= 0.01 ? U.fmt(x, 3) : tx(PR.sci(x, d)));
  /** 10 的幂写成上标字符（画布标签用）：sup(-15) → '10⁻¹⁵' */
  const pow10 = k => '10' + String(k).split('').map(ch => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }[ch] || ch)).join('');
  const range = (a, b, s) => { const r = []; for (let x = a; x <= b + 1e-9; x += s) r.push(+x.toFixed(6)); return r; };
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（从存档恢复时直接接在猜测框后面，只出现一次） */
  function guessThen(parent, ctx, o, reveal) {
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, restored) => { if (!restored) more(ctx, parent, reveal(v)); },
    }));
    if (g.locked) reveal(g.value).forEach(e => parent.appendChild(e));
    return g;
  }
  /** 水平基线与刻度（世界坐标） */
  function axisX(p, y, ticks, o = {}) {
    const c = C();
    p.seg(o.from != null ? o.from : p.v.xmin, y, o.to != null ? o.to : p.v.xmax, y, { color: c.axis, width: 1, glow: false });
    ticks.forEach(t => {
      p.px(g => { const X = Math.round(p.X(t)) + 0.5, Y = p.Y(y); g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(X, Y - 3); g.lineTo(X, Y + 3); g.stroke(); });
      p.label(o.fmt ? o.fmt(t) : String(t), t, y, { size: 10.5, num: true, color: o.color || c.muted, align: 'center', dy: o.dy != null ? o.dy : 11 });
    });
    if (o.unit) p.label(o.unit, o.to != null ? o.to : p.v.xmax, y, { size: 10.5, color: c.muted, align: 'right', dy: o.dy != null ? o.dy + 13 : 24 });
  }

  /* ---------- 数据 ---------- */
  /** 5738 名苏格兰士兵的胸围（英寸，33–48）。凯特勒 1846《关于概率论的书信》；高尔顿 1869《遗传的天才》转载；R 包 HistData::ChestSizes */
  const CHEST = [3, 18, 81, 185, 420, 749, 1073, 1079, 934, 658, 370, 92, 50, 21, 4, 1];
  const CHEST_X = CHEST.map((_, i) => 33 + i);
  const CHEST_N = CHEST.reduce((a, b) => a + b, 0);
  const CHEST_MU = CHEST.reduce((s, c, i) => s + c * CHEST_X[i], 0) / CHEST_N;
  const CHEST_SD = Math.sqrt(CHEST.reduce((s, c, i) => s + c * (CHEST_X[i] - CHEST_MU) ** 2, 0) / CHEST_N);

  const MU_M = 169.7, MU_F = 158.0, SD_M = 7, SD_F = 6;   // 报告的均值；标准差是示意

  Book.card({ id: 'd5-normal', chapter: 'normal', name: '正态分布', formula: 'f(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}\\,e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}', desc: '$N(\\mu,\\sigma^2)$：$\\mu$ 是中心，$\\sigma$ 是宽度（拐点在 $\\mu\\pm\\sigma$），峰高 $\\frac1{\\sigma\\sqrt{2\\pi}}$。曲线下总面积为 1；分母里的 $\\sqrt{2\\pi}$ 来自 $\\int e^{-x^2/2}dx=\\sqrt{2\\pi}$。' });
  Book.card({ id: 'd5-z', chapter: 'normal', name: '标准化', formula: 'Z=\\frac{X-\\mu}{\\sigma}\\sim N(0,1)', desc: '量一量"离平均有几个标准差"，所有正态就都成了同一条标准曲线：$P(X\\le x)=\\Phi\\big(\\frac{x-\\mu}{\\sigma}\\big)$。$\\Phi$ 没有初等公式，靠数值计算；反函数 $\\Phi^{-1}$ 给出分位数（标准分、智商量表）。' });
  Book.card({ id: 'd5-689', chapter: 'normal', name: '68–95–99.7', formula: 'P(|X-\\mu|\\le k\\sigma)\\approx68,\\,95,\\,99.7\\%', desc: '$k=1,2,3$ 时，心里有数的三个数。反过来看尾巴：超出 2σ 约 1/22，超出 3σ 约 1/370，超出 5σ（双侧）约 170 万分之一。' });
  Book.card({ id: 'd5-linear', chapter: 'normal', name: '线性变换与独立和', formula: 'X+Y\\sim N(\\mu_1+\\mu_2,\\,\\sigma_1^2+\\sigma_2^2)', desc: '$aX+b\\sim N(a\\mu+b,\\,a^2\\sigma^2)$：正态做线性变换还是正态；独立正态之和还是正态，方差相加（标准差不相加）。十次读数的平均 $\\sim N(\\mu,\\sigma^2/10)$。证明要用卷积（第六章）。' });

  if (!document.getElementById('css-o5-normal')) {
    document.head.appendChild(el('style', { id: 'css-o5-normal', text: [
      '.n5-q .num-input { margin: .2em 0 .4em; }',
    ].join('\n') }));
  }

  Book.chapter({
    id: "normal",
    title: "钟形",
    subtitle: "正态分布",
    blurb: "许多小量加起来，长成一座钟——可钟的尾巴并不总是靠得住。",
    question: "文班亚马身高约 2.22 米。按正态分布算，这么高的人几乎不该存在，**可他就在那里。正态分布哪里说对了，哪里说错了？**",
    outro: "正态分布的中间很准，尾巴要小心。下一章，我们学会由一个分布造出另一个：换一个量，或者加起来。",
    scenes: [
      /* ================= 1 叙事：2.22 米 ================= */
      {
        id: 'wemby', kind: 'story', title: '2.22 米',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const N7 = 7e8, H0 = 222;
          const expN = (h, s) => N7 * upper(h, MU_M, s);
          const lg = Math.log10(expN(H0, 7));
          U.paras(text, [
            '2023 年 6 月，圣安东尼奥马刺队公布了新秀文班亚马的官方身高：赤脚 7 英尺 3.5 英寸，约 **2.22 米**。',
            '把这个身高放进中国男性的身高分布里看。《中国居民营养与慢性病状况报告（2020 年）》给出 18–44 岁男性的平均身高 {p|169.7 cm}；标准差我们取 7 cm（示意）。',
            '人们常说身高"近似正态分布"——右图那条蓝色的钟形曲线。',
          ]);
          guessThen(text, ctx, {
            id: 'v3.normal.wemby',
            label: '就算 7 亿中国男性都按这条曲线长，**期望**有多少人不矮于 2.22 米？（滑块按 10 的幂次走）',
            min: -10, max: 6, step: 0.5, value: 0,
            fmt: v => '约 10<sup>' + U.fmt(v, 1) + '</sup> 人', truth: lg,
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '$z=\\frac{222-169.7}{7}\\approx' + f2((H0 - MU_M) / 7) + '$，正态给出 $P(X\\ge222)\\approx' + PR.sci(upper(H0, MU_M, 7), 1) + '$；7 亿人里期望只有 $' + PR.sci(expN(H0, 7), 1) + '$ 人。' + (Math.abs(v - lg) <= 1 ? '你猜的量级对了。' : '你猜得' + (v > lg ? '偏多' : '偏少') + '，差了约 $10^{' + U.fmt(Math.abs(v - lg), 0) + '}$ 倍。') }),
            P('可现实里，比他还高的中国男子不止一位：篮球运动员姚明的官方身高就是 2.26 米。曲线说"几乎不可能"，世界说"就在这里"。'),
          ]);
          U.paras(text, [
            '**扉页问题**：正态分布哪里说对了，哪里说错了？先把答案说在前面：**钟的中间很准，最远的尾巴不准**。',
            '右图把纵轴换成对数，才看得见 2.22 米处那条细得不能再细的尾巴。再把标准差从 7 cm 拖到 8 cm：期望人数一下变了几百倍——尾巴对假设极其敏感。',
          ]);

          let h = H0, sg = 7, logMode = false;
          const VLIN = [128, 238, -0.013, 0.07], VLOG = [128, 238, -19.2, 0.6];
          const F = W.figure(fig, { title: '中国男性的身高（标准差为示意）', legend: [['blue', '正态模型'], ['accent', '不矮于 $h$']] });
          const p = new Plot(F.body, {
            xmin: VLIN[0], xmax: VLIN[1], ymin: VLIN[2], ymax: VLIN[3], height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              const base = logMode ? -17.5 : 0;
              const y = logMode ? (x => Math.max(base, Math.log10(Math.max(1e-300, phi(x, MU_M, sg))))) : (x => phi(x, MU_M, sg));
              p.shade(y, 128, h, { fill: Theme.a('blue', 0.14), g: () => base });
              p.shade(y, h, 238, { fill: Theme.a('accent', 0.5), g: () => base });
              p.fn(y, { color: c.blue, width: 2.2 });
              axisX(p, base, range(130, 230, 20), { unit: 'cm' });
              if (logMode) {
                [-15, -10, -5].forEach(k => {
                  p.seg(128, k, 238, k, { color: Theme.a('ink2', 0.18), width: 1, dash: [3, 4], glow: false });
                  p.label(pow10(k), 129, k, { size: 10, num: true, color: c.muted, dy: -7 });
                });
              }
              p.vline(H0, { color: Theme.a('ink2', 0.5), dash: [2, 4] });
              p.label('2.22 m', H0, logMode ? -4 : 0.045, { size: 11, color: c.ink2, align: 'right', dx: -5, bg: true });
              p.vline(h, { color: c.accent, width: 1.4, dash: [5, 4] });
              p.label('h', h, logMode ? -0.8 : 0.068, { size: 13, math: true, color: c.accent, align: 'center', dy: 4 });
              p.dot(MU_M, base, { r: 3.5, color: c.blue, ring: 0, glow: false });
            },
          });
          p.handle({ get: () => [h, logMode ? -17.5 : 0], color: 'accent', set: x => { h = Math.round(U.clamp(x, 150, 236)); upd(); } });
          F.controls.append(
            W.seg([{ label: '普通纵轴', value: 'lin' }, { label: '对数纵轴', value: 'log' }], { value: 'lin', onChange: v => { logMode = v === 'log'; const V = logMode ? VLOG : VLIN; p.setView(V[0], V[1], V[2], V[3]); upd(); } }),
            W.slider({ label: '$\\sigma$（示意）', min: 5, max: 10, step: 0.1, value: sg, fmt: v => f1(v) + ' cm', onInput: v => { sg = v; upd(); } }),
          );
          F.setCaption('拖动朱色的 $h$。对数纵轴上，正态的密度是一条向下开口的抛物线：每远离一步，就再掉好几个数量级。');
          const ro = W.readouts(fig);
          const rZ = W.readout('$z=(h-\\mu)/\\sigma$', { parent: ro });
          const rP = W.readout('$P(X\\ge h)$', { parent: ro, color: 'accent' });
          const rN = W.readout('7 亿人里的期望人数', { parent: ro, color: 'blue' });
          function upd() {
            rZ.set(f2((h - MU_M) / sg));
            rP.set(tiny(upper(h, MU_M, sg)));
            const n = expN(h, sg);
            rN.set(n >= 100 ? PR.big(Math.round(n)) : n >= 0.01 ? U.fmt(n, 2) : tx(PR.sci(n, 1)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：正态密度 ================= */
      {
        id: 'bell', kind: 'lesson', title: '一座钟，两个参数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '身高、测量误差、一届比赛的总进球，画成直方图都是中间高、两边低、左右对称的一座钟。我们需要一条公式来描述它。' });
          U.paras(text, [
            '主案例还是身高（示意：平均 169.7 cm、标准差 7 cm）。右图金色是随机抽出的身高画成的直方图；抽得越多，它越贴近那条{p|蓝色曲线}。',
          ]);
          W.keybox(text, {
            title: '正态分布 N(μ, σ²)',
            tex: '\\cP{f(x)}=\\frac{1}{\\sigma\\sqrt{2\\pi}}\\,e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}',
            note: '$\\mu$ 是中心（均值），$\\sigma$ 是宽度（标准差），$\\sigma^2$ 叫方差。两个参数决定整条曲线。',
          });
          U.paras(text, [
            '拖动滑块：$\\mu$ 让钟左右平移，形状不变；$\\sigma$ 让钟变胖变矮或变瘦变高。曲线下的总面积始终是 1（回看《瞬息》卷二：$\\int_{-\\infty}^{\\infty} e^{-x^2/2}dx=\\sqrt{2\\pi}$，分母里的 $\\sqrt{2\\pi}$ 就是这么来的）。',
            '$\\sigma$ 在图上看得见：曲线在 $\\mu\\pm\\sigma$ 处由"向下弯"变成"向上弯"（拐点，图上的{e|紫点}）。峰高是 $\\frac{1}{\\sigma\\sqrt{2\\pi}}$：$\\sigma$ 加倍，峰就矮一半。',
            '注意金色直方图：它是同一批人，只是换了 $\\mu$、$\\sigma$ 的刻度重画——每个人的身高都是 $\\mu+\\sigma Z$，$Z$ 不变。',
            '**为什么偏偏是这条曲线**？身高由许多基因与环境的小因素叠加而成，许多小量之和总会长成这座钟——这是中心极限定理，卷五证明它。本章还会看到另一个理由（赫歇尔的证明）。',
          ]);
          let mu = MU_M, sg = SD_M;
          const Z = [];
          const r = PR.rng(1697);
          const BINS = range(100, 240, 2);
          const F = W.figure(fig, { title: '身高的直方图与正态曲线', legend: [['gold', '抽到的身高'], ['blue', '$N(\\mu,\\sigma^2)$'], ['violet', '拐点 $\\mu\\pm\\sigma$']] });
          const p = new Plot(F.body, {
            xmin: 118, xmax: 222, ymin: -0.013, ymax: 0.094, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (Z.length) PR3.hist(p, Z.map(z => mu + sg * z), { bins: BINS });
              const f = x => phi(x, mu, sg);
              PR3.density(p, f, { fill: true, alpha: 0.1 });
              p.seg(mu, 0, mu, f(mu), { color: Theme.a('blue', 0.6), width: 1, dash: [3, 3], glow: false });
              p.measure(mu, f(mu + sg), mu + sg, f(mu + sg), 'σ', { color: c.violet, label: { color: c.violet } });
              p.dot(mu - sg, f(mu - sg), { r: 4, color: c.violet });
              p.dot(mu + sg, f(mu + sg), { r: 4, color: c.violet });
              axisX(p, 0, range(120, 220, 20), { unit: 'cm' });
              p.label('μ', mu, 0, { size: 13, math: true, color: c.blue, align: 'center', dy: 26 });
            },
          });
          const award = () => ctx.award('d5-normal');
          const draw = () => { award(); for (let k = 0; k < 500; k++) Z.push(r.normal()); upd(); };
          const bDraw = W.btn('抽 500 人', () => { if (Z.length >= 20000) Z.length = 0; draw(); }, { small: true, kind: 'primary' });
          F.controls.append(
            W.slider({ label: '$\\mu$', min: 150, max: 190, step: 0.1, value: mu, fmt: v => f1(v), onInput: v => { mu = v; award(); upd(); } }),
            W.slider({ label: '$\\sigma$', min: 4.5, max: 15, step: 0.1, value: sg, fmt: v => f1(v), onInput: v => { sg = v; award(); upd(); } }),
            bDraw,
          );
          F.setCaption('直方图画的是"密度"：柱的面积 = 落在这一格的比例，所以它和曲线用同一把纵尺。');
          const ro = W.readouts(fig);
          const rMu = W.readout('$\\mu$', { parent: ro, color: 'blue' });
          const rS = W.readout('$\\sigma$', { parent: ro, color: 'violet' });
          const rH = W.readout('峰高 $\\frac{1}{\\sigma\\sqrt{2\\pi}}$', { parent: ro, color: 'blue' });
          const rN = W.readout('已抽', { parent: ro, color: 'gold' });
          function upd() {
            rMu.set(f1(mu) + ' cm'); rS.set(f1(sg) + ' cm'); rH.set(U.fmt(1 / (sg * Math.sqrt(2 * Math.PI)), 4));
            rN.set(PR.big(Z.length) + ' 人');
            bDraw.setLabel(Z.length >= 20000 ? '清空重抽' : '抽 500 人');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 应用：中国人的身高（混合） ================= */
      {
        id: 'heights', kind: 'world', tag: '人体测量', title: '两座钟叠在一起',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '同一份报告：18–44 岁女性平均 {b|158.0 cm}，男性 {a|169.7 cm}。标准差男、女分别取 7 cm、6 cm（示意）。',
            '把男女混在一起画直方图，会是"双峰"吗？右图的{p|蓝线}是混合后的分布：一半来自朱色的钟，一半来自绿色的钟。',
          ]);
          W.quiz(text, {
            q: '男女各半混在一起，身高分布有几个峰？',
            options: ['两个峰', '一个峰'], answer: 1, cols: 2,
            explain: '两座钟的中心只差 11.7 cm，还不到标准差的两倍。等方差时，两个正态各半混合，中心至少要相差 $2\\sigma$ 才会出现两个峰。把滑块拉大试试。',
            onResult: () => more(ctx, text, [
            '一个峰，却**不是**正态：和同均值、同标准差的正态（白色虚线）比，它的顶更平、肩更宽。2002 年希林等人在《美国统计学家》上专门写过一篇《人的身高是双峰的吗？》，答案是否定的。',
            '**回看终极问题**：第三章里，强队、弱队混在一起，进球数比单一泊松更"散"。混合会改变分布的形状——这里也一样。',
            ].map(P)),
          });
          let d = MU_M - MU_F;
          const mix = x => 0.5 * phi(x, MU_M, SD_M) + 0.5 * phi(x, MU_M - d, SD_F);
          const mMu = () => MU_M - d / 2, mSd = () => Math.sqrt(0.5 * SD_M * SD_M + 0.5 * SD_F * SD_F + d * d / 4);
          const peaks = () => { let n = 0, a = mix(105), b = mix(105.1); for (let x = 105.2; x < 205; x += 0.1) { const c2 = mix(x); if (b > a && b >= c2) n++; a = b; b = c2; } return n; };
          const F = W.figure(fig, { title: '男女混合的身高', legend: [['accent', '男 · 一半'], ['green', '女 · 一半'], ['blue', '混合']] });
          const p = new Plot(F.body, {
            xmin: 106, xmax: 204, ymin: -0.0065, ymax: 0.047, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.fn(x => 0.5 * phi(x, MU_M, SD_M), { color: c.accent, width: 1.6 });
              p.fn(x => 0.5 * phi(x, MU_M - d, SD_F), { color: c.green, width: 1.6 });
              PR3.density(p, mix, { fill: true, alpha: 0.16 });
              p.fn(x => phi(x, mMu(), mSd()), { color: Theme.a('ink', 0.7), width: 1.3, dash: [5, 4], glow: false });
              axisX(p, 0, range(110, 200, 10), { unit: 'cm' });
              p.label('男', MU_M, 0.5 * phi(MU_M, MU_M, SD_M), { size: 12, color: c.accent, align: 'center', dy: -10 });
              p.label('女', MU_M - d, 0.5 * phi(0, 0, SD_F), { size: 12, color: c.green, align: 'center', dy: -10 });
            },
          });
          const sl = W.slider({ label: '两个中心相差', min: 0, max: 32, step: 0.1, value: d, fmt: v => f1(v) + ' cm', onInput: v => { d = v; upd(); } });
          F.controls.append(sl, W.btn('回到 11.7 cm', () => { d = MU_M - MU_F; sl.value = d; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.setCaption('拖滑块：女性的钟往左移（示意）。中心相差超过约两个标准差，蓝线中间才凹下去。');
          const ro = W.readouts(fig);
          const rD = W.readout('相差几个 σ', { parent: ro });
          const rK = W.readout('峰的个数', { parent: ro, color: 'blue' });
          const rS = W.readout('混合的标准差', { parent: ro, color: 'blue' });
          function upd() {
            rD.set(f2(d / Math.sqrt((SD_M * SD_M + SD_F * SD_F) / 2)));
            rK.set(String(peaks()));
            rS.set(f1(mSd()) + ' cm');
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：标准化与 Φ ================= */
      {
        id: 'zscore', kind: 'lesson', title: '标准化与 Φ',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '身高用厘米、智商用分、误差用毫米，每换一组 μ、σ 就重新算面积太麻烦。把任何正态都换算成同一条标准曲线，一张表就够了。' });
          U.paras(text, ['办法是量一量"离平均有几个标准差"：']);
          W.keybox(text, {
            title: '标准化',
            tex: 'Z=\\frac{X-\\mu}{\\sigma}\\sim N(0,1),\\qquad P(X\\le x)=\\cE{\\Phi}\\Big(\\frac{x-\\mu}{\\sigma}\\Big)',
            note: '$\\Phi(z)=P(Z\\le z)$ 是标准正态的分布函数：钟形曲线在 $z$ 左边的面积。它没有初等公式，只能数值计算（回看《瞬息》卷二的误差函数）；从前查表，现在交给计算机。',
          });
          const z180 = (180 - MU_M) / SD_M, t180 = Phi(z180) * 100;
          guessThen(text, ctx, {
            id: 'v3.normal.p180',
            label: '按平均 169.7 cm、标准差 7 cm（示意），一位 **180 cm** 的中国男性比百分之多少的男性高？',
            min: 50, max: 100, step: 1, value: 75, fmt: v => v + '%', truth: t180,
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '$z=\\frac{180-169.7}{7}\\approx' + f2(z180) + '$，$\\Phi(' + f2(z180) + ')\\approx' + PR.pctTex(t180 / 100, 1) + '$。' + (Math.abs(v - t180) <= 4 ? '你猜得很准。' : '你猜得' + (v < t180 ? '偏低' : '偏高') + '：钟形中间陡，离平均 1.5 个标准差，就已经超过九成的人。') }),
          ]);
          U.paras(text, [
            '右图上下两排刻度量的是同一条曲线：下排是厘米，上排是 $z$。拖动{a|朱点}，{e|紫色}阴影的面积就是 $\\Phi(z)$。',
            '反过来，$X=\\mu+\\sigma Z$：正态做线性变换还是正态，只是平移、伸缩了刻度。这一条记在第九幕的公式卡里。',
          ]);
          let x = 180, mode = 'pdf';
          const XA = MU_M - 4 * SD_M, XB = MU_M + 4 * SD_M;
          const F = W.figure(fig, { title: '一条曲线，两排刻度', legend: [['blue', '密度'], ['violet', '$\\Phi(z)$'], ['accent', '$x$']] });
          const p = new Plot(F.body, {
            xmin: XA - 1, xmax: XB + 1, ymin: -0.013, ymax: 0.074, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              const f = t => phi(t, MU_M, SD_M), TOP = 0.066;
              if (mode === 'pdf') {
                p.shade(f, XA, x, { fill: Theme.a('violet', 0.42) });
                PR3.density(p, f, { from: XA, to: XB });
                p.label('Φ(z)', (XA + Math.min(x, MU_M)) / 2 + 3, 0.012, { size: 13, color: c.violet, align: 'center', bg: true });
              } else {
                const g = t => 0.06 * Phi(t, MU_M, SD_M);
                p.fn(f, { color: Theme.a('blue', 0.45), width: 1.4 });
                p.fn(g, { color: c.violet, width: 2.4 });
                p.seg(XA, 0.06, XB, 0.06, { color: Theme.a('ink2', 0.25), width: 1, dash: [3, 4], glow: false });
                p.label('1', XB + 0.6, 0.06, { size: 10.5, num: true, color: c.muted });
                p.seg(XA, g(x), x, g(x), { color: Theme.a('violet', 0.6), width: 1, dash: [3, 3], glow: false });
                p.dot(x, g(x), { r: 5, color: c.violet });
              }
              axisX(p, 0, range(145, 195, 10), { unit: 'cm' });
              axisX(p, TOP, [-3, -2, -1, 0, 1, 2, 3].map(k => MU_M + k * SD_M), { fmt: t => U.fmt((t - MU_M) / SD_M, 0), color: c.gold, dy: -10 });
              p.label('z', XB + 0.6, TOP, { size: 13, math: true, color: c.gold });
              p.seg(x, 0, x, TOP, { color: c.accent, width: 1.3, dash: [5, 4], glow: false });
            },
          });
          p.handle({ get: () => [x, 0], color: 'accent', set: v => { x = Math.round(U.clamp(v, XA, XB) * 10) / 10; upd(); }, onEnd: () => ctx.award('d5-z') });
          F.controls.append(W.seg([{ label: '密度与面积', value: 'pdf' }, { label: '分布函数 Φ', value: 'cdf' }], { value: mode, onChange: v => { mode = v; ctx.award('d5-z'); upd(); } }));
          F.setCaption('下排厘米、上排 $z$：$z=(x-169.7)/7$。左边的面积（或紫色曲线的高度）就是 $\\Phi(z)$。');
          const ro = W.readouts(fig);
          const rX = W.readout('$x$', { parent: ro, color: 'accent' });
          const rZ = W.readout('$z$', { parent: ro, color: 'gold' });
          const rF = W.readout('$\\Phi(z)$：比你矮', { parent: ro, color: 'violet' });
          const rU = W.readout('比你高', { parent: ro });
          function upd() {
            const z = (x - MU_M) / SD_M;
            rX.set(f1(x) + ' cm'); rZ.set(f2(z)); rF.set(PR.pct(Phi(z), 1)); rU.set(PR.pct(1 - Phi(z), 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 悖论：两门考试 ================= */
      {
        id: 'gaokao', kind: 'paradox', title: '排前 2%，换一门却只是中上',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const A = { mu: 60, s: 8 }, B = { mu: 75, s: 15 };
          U.paras(text, [
            '同一位考生，数学 77 分，语文也是 77 分（示意分数）。哪一门考得更好？',
            '只看原始分，一样好。可两门的分数分布不同：{a|数学}平均 60、标准差 8；{b|语文}平均 75、标准差 15（示意）。',
          ]);
          W.quiz(text, {
            q: '在全体考生里，这位考生哪一门排得更靠前？',
            options: ['数学', '语文', '一样'], answer: 0, cols: 3,
            explain: '数学的 77 是 $z=\\frac{77-60}{8}\\approx2.1$，约前 ' + PR.pct(upper(77, A.mu, A.s), 1) + '；语文的 77 是 $z\\approx0.13$，约前 ' + PR.pct(upper(77, B.mu, B.s), 0) + '，只是中上。',
          });
          U.paras(text, [
            '这就是"标准分"的想法：分数先减平均、再除以标准差，换成"离平均几个标准差"，不同的考试才能放在一起比。右图切到"标准分"，两座钟就重合成一座。',
            '**提醒**：用 $\\Phi$ 把 $z$ 换成百分位，前提是分数近似正态。题目太难、分数挤在低分端的考试，钟是歪的，就该直接看排名。',
          ]);
          let s = 77, mode = 'raw';
          const F = W.figure(fig, { title: '两门考试（示意）', legend: [['accent', '数学 $N(60,8^2)$'], ['green', '语文 $N(75,15^2)$']] });
          const p = new Plot(F.body, {
            xmin: 22, xmax: 128, ymin: -0.008, ymax: 0.056, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (mode === 'raw') {
                p.shade(x => phi(x, A.mu, A.s), s, 128, { fill: Theme.a('accent', 0.4) });
                p.shade(x => phi(x, B.mu, B.s), s, 128, { fill: Theme.a('green', 0.3) });
                p.fn(x => phi(x, A.mu, A.s), { color: c.accent, width: 2.2 });
                p.fn(x => phi(x, B.mu, B.s), { color: c.green, width: 2.2 });
                axisX(p, 0, range(30, 120, 10), { unit: '分' });
                p.vline(s, { color: c.gold, width: 1.4, dash: [5, 4] });
                p.label(String(s) + ' 分', s, 0.052, { size: 12, color: c.gold, align: 'center', bg: true });
              } else {
                const X = z => 75 + 12 * z, g = x => phi((x - 75) / 12) / 12 * 0.8;
                const zA = (s - A.mu) / A.s, zB = (s - B.mu) / B.s;
                p.shade(g, X(zA), 128, { fill: Theme.a('accent', 0.4) });
                p.shade(g, X(zB), 128, { fill: Theme.a('green', 0.25) });
                p.fn(g, { color: c.green, width: 3.2 });
                p.fn(g, { color: c.accent, width: 1.6, dash: [6, 5] });
                axisX(p, 0, [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(X), { fmt: t => U.fmt((t - 75) / 12, 0), unit: 'z' });
                p.vline(X(zA), { color: c.accent, width: 1.4, dash: [5, 4] });
                p.vline(X(zB), { color: c.green, width: 1.4, dash: [5, 4] });
                p.label('数学', X(zA), 0.045, { size: 12, color: c.accent, align: 'center', bg: true });
                p.label('语文', X(zB), 0.038, { size: 12, color: c.green, align: 'center', bg: true });
              }
            },
          });
          p.handle({ get: () => [s, 0], color: 'gold', hidden: () => mode !== 'raw', set: v => { s = Math.round(U.clamp(v, 30, 120)); upd(); } });
          F.controls.append(W.seg([{ label: '原始分', value: 'raw' }, { label: '标准分', value: 'z' }], { value: mode, onChange: v => { mode = v; upd(); } }));
          F.setCaption('拖动金点改分数。阴影是"比你考得好"的人：数学的阴影小得多。');
          const ro = W.readouts(fig);
          const rA = W.readout('数学 $z$', { parent: ro, color: 'accent' });
          const rA2 = W.readout('数学 排在前', { parent: ro, color: 'accent' });
          const rB = W.readout('语文 $z$', { parent: ro, color: 'green' });
          const rB2 = W.readout('语文 排在前', { parent: ro, color: 'green' });
          function upd() {
            rA.set(f2((s - A.mu) / A.s)); rA2.set(PR.pct(upper(s, A.mu, A.s), 1));
            rB.set(f2((s - B.mu) / B.s)); rB2.set(PR.pct(upper(s, B.mu, B.s), 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用：智商量表 ================= */
      {
        id: 'iq', kind: 'world', tag: '心理学', title: '均值 100、标准差 15',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '韦克斯勒智力量表把成绩换算成"均值 100、标准差 15"的分数。这不是发现了人的智力恰好是正态——而是**规定**它是。',
            '做法是先排名、再换算：一个人的原始成绩比同龄常模里比例为 $q$ 的人好，就给他 $100+15\\,\\Phi^{-1}(q)$ 分。$\\Phi^{-1}$ 是 $\\Phi$ 的反函数（分位数）。',
            '右图上方是原始成绩的分布（示意，故意画得偏斜）；同样大小的{e|紫色面积}搬到下方的标准钟形上，就得到智商分。',
            '130 分对应前 ' + PR.pct(upper(2), 1) + '，70 分对应后 ' + PR.pct(upper(2), 1) + '。所以"智商是正态分布"是量表的**定义**，不是一条关于大脑的定理。',
          ]);
          // 原始成绩（示意）：伽马分布，形状 4、尺度 6
          const K = 4, TH = 6;
          const raw = x => (x <= 0 ? 0 : Math.pow(x, K - 1) * Math.exp(-x / TH) / (Math.pow(TH, K) * 6));
          const rawF = x => { if (x <= 0) return 0; const u = x / TH; return 1 - Math.exp(-u) * (1 + u + u * u / 2 + u * u * u / 6); };
          let x = 36;
          const RX = v => v / 70 * 10, IX = v => (v - 40) / 120 * 10;   // 原始 0..70、IQ 40..160 都映到 0..10
          const F = W.figure(fig, { title: '排名 → Φ⁻¹ → 智商分', legend: [['blue', '分布'], ['violet', '比例 $q$']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 10.3, ymin: -0.5, ymax: 6.4, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C();
              const top = t => 3.6 + 2.4 * raw(t * 7) / 0.045, bot = t => 0.0 + 2.4 * phi(40 + t * 12, 100, 15) / 0.0266;
              const q = rawF(x), iq = 100 + 15 * PR3.normInv(Math.min(1 - 1e-12, Math.max(1e-12, q)));
              p.shade(top, 0, RX(x), { fill: Theme.a('violet', 0.42), g: () => 3.6 });
              p.fn(top, { from: 0, to: 10, color: c.blue, width: 2.2 });
              p.seg(0, 3.6, 10, 3.6, { color: c.axis, width: 1, glow: false });
              [0, 10, 20, 30, 40, 50, 60, 70].forEach(v => p.label(String(v), RX(v), 3.6, { size: 10, num: true, color: c.muted, align: 'center', dy: 10 }));
              p.label('原始成绩（示意）', 10, 6.1, { size: 11, color: c.muted, align: 'right' });
              const ix = IX(U.clamp(iq, 40, 160));
              p.shade(bot, 0, ix, { fill: Theme.a('violet', 0.42), g: () => 0 });
              p.fn(bot, { from: 0, to: 10, color: c.blue, width: 2.2 });
              p.seg(0, 0, 10, 0, { color: c.axis, width: 1, glow: false });
              [55, 70, 85, 100, 115, 130, 145].forEach(v => p.label(String(v), IX(v), 0, { size: 10, num: true, color: c.muted, align: 'center', dy: 10 }));
              p.label('智商分 N(100, 15²)', 10, 2.6, { size: 11, color: c.muted, align: 'right' });
              p.seg(RX(x), 3.6, ix, 0.02, { color: Theme.a('violet', 0.7), width: 1.2, dash: [4, 4], glow: false });
              p.label('q = ' + PR.pct(q, 1), (RX(x) + ix) / 2, 1.9, { size: 12, color: c.violet, align: 'center', bg: true });
            },
          });
          p.handle({ get: () => [RX(x), 3.6], color: 'violet', set: v => { x = Math.round(U.clamp(v / 10 * 70, 2, 68) * 2) / 2; upd(); } });
          F.setCaption('拖动上方的紫点。上下两块紫色面积相等：同一个排名，换一把"钟形的尺子"读出来。');
          const ro = W.readouts(fig);
          const rR = W.readout('原始成绩', { parent: ro });
          const rQ = W.readout('比例 $q$', { parent: ro, color: 'violet' });
          const rI = W.readout('$100+15\\,\\Phi^{-1}(q)$', { parent: ro, color: 'blue' });
          function upd() {
            const q = rawF(x);
            rR.set(f1(x)); rQ.set(PR.pct(q, 1)); rI.set(U.fmt(100 + 15 * PR3.normInv(q), 0));
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 讲解：68–95–99.7 ================= */
      {
        id: 'rule', kind: 'lesson', title: '68–95–99.7',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '算 Φ 要靠计算机，可很多时候只需要心里有数。记住三个数就够：一、二、三个标准差以内各占多少。' });
          W.keybox(text, {
            title: '68–95–99.7',
            tex: '\\begin{aligned}P(|X-\\mu|\\le\\sigma)&\\approx68\\%\\\\P(|X-\\mu|\\le2\\sigma)&\\approx95\\%\\\\P(|X-\\mu|\\le3\\sigma)&\\approx99.7\\%\\end{aligned}',
            note: '对任何 $\\mu$、$\\sigma$ 都一样：标准化之后，它们都是 $\\Phi(k)-\\Phi(-k)$。',
          });
          U.paras(text, [
            '回到身高（示意 169.7、7）：约 68% 的男性在 162.7–176.7 cm 之间，约 95% 在 155.7–183.7 cm 之间，约 99.7% 在 148.7–190.7 cm 之间。',
            '右图随机抽人：金色是落在 $\\mu\\pm k\\sigma$ 以内的频率，蓝色是理论值。拖动 $k$ 试试。',
            '反过来看尾巴：超出 1σ 的约三分之一，超出 2σ 的约 1/22，超出 3σ 的约 1/370，超出 5σ 的只有约 170 万分之一。物理学家宣布"发现"新粒子的门槛就叫"5σ"。',
            '可别忘了扉页：这些小数字只在钟形真的成立时才可信。越往尾巴走，越要先问一句"真的是正态吗"。',
          ]);
          let k = 1;
          const Zs = [], Ys = [];
          const r = PR.rng(689);
          const XA = MU_M - 4.2 * SD_M, XB = MU_M + 4.2 * SD_M;
          const F = W.figure(fig, { title: '$\\mu\\pm k\\sigma$ 以内', legend: [['blue', '理论'], ['gold', '抽到的人'], ['accent', '在外面的人']] });
          const p = new Plot(F.body, {
            xmin: XA, xmax: XB, ymin: -0.034, ymax: 0.066, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              const f = t => phi(t, MU_M, SD_M), a = MU_M - k * SD_M, b = MU_M + k * SD_M;
              p.shade(f, a, b, { fill: Theme.a('blue', 0.3) });
              PR3.density(p, f);
              p.seg(a, 0, a, f(a), { color: c.blue, width: 1.4, glow: false });
              p.seg(b, 0, b, f(b), { color: c.blue, width: 1.4, glow: false });
              p.label(PR.pct(Phi(k) - Phi(-k), 1), MU_M, f(MU_M) * 0.4, { size: 14, mono: true, color: c.ink, align: 'center', bg: true });
              axisX(p, 0, [-3, -2, -1, 0, 1, 2, 3].map(j => MU_M + j * SD_M), { fmt: t => { const j = Math.round((t - MU_M) / SD_M); return j === 0 ? 'μ' : (j > 0 ? '+' : '−') + Math.abs(j) + 'σ'; } });
              // 抽到的人：画在轴下方的一条带子里（最近 1500 个）
              const from = Math.max(0, Zs.length - 1500);
              p.px(g => {
                for (let i = from; i < Zs.length; i++) {
                  const v = MU_M + SD_M * Zs[i];
                  if (v < XA || v > XB) continue;
                  g.fillStyle = Math.abs(Zs[i]) <= k ? c.gold : c.accent;
                  g.fillRect(p.X(v) - 1, p.Y(-0.014 - 0.017 * Ys[i]) - 1, 2.2, 2.2);
                }
              });
            },
          });
          const award = () => ctx.award('d5-689');
          const sl = W.slider({ label: '$k$', min: 0.5, max: 4, step: 0.1, value: k, fmt: v => f1(v), onInput: v => { k = v; award(); upd(); } });
          F.controls.append(sl,
            W.btn('抽 1000 人', () => { award(); for (let i = 0; i < 1000; i++) { Zs.push(r.normal()); Ys.push(r()); } upd(); }, { small: true, kind: 'primary' }),
            W.btn('重置', () => { Zs.length = 0; Ys.length = 0; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.setCaption('下方的点是抽到的人（只画最近 1500 个）：金色在带子以内，朱色在外面。');
          const ro = W.readouts(fig);
          const rT = W.readout('理论 $\\Phi(k)-\\Phi(-k)$', { parent: ro, color: 'blue' });
          const rS = W.readout('模拟频率', { parent: ro, color: 'gold' });
          const rN = W.readout('已抽', { parent: ro });
          const rO = W.readout('在外面：约几分之一', { parent: ro, color: 'accent' });
          function upd() {
            const th = Phi(k) - Phi(-k);
            rT.set(PR.pct(th, 2));
            let n = 0; Zs.forEach(z => { if (Math.abs(z) <= k) n++; });
            rS.set(Zs.length ? PR.pct(n / Zs.length, 1) : '—');
            rN.set(PR.big(Zs.length) + ' 人');
            const out = 1 - th;
            rO.set('1 / ' + PR.big(Math.round(1 / out)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用：六西格玛 ================= */
      {
        id: 'sixsigma', kind: 'world', tag: '工业', title: '六西格玛与 1.5σ',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1986 年前后，摩托罗拉工程师比尔·史密斯提出"六西格玛"：把生产过程做得足够稳，让规格的上下限离过程中心各有 6 个标准差那么远。',
            '按正态算，超出 $\\pm6\\sigma$ 的比例约十亿分之 ' + U.fmt(2 * upper(6) * 1e9, 0) + '。可六西格玛的口号是"每百万次机会 **3.4** 个缺陷"——差了一千多倍。',
            '差别来自一个约定：假定过程中心在长期里会漂移最多 **1.5σ**。中心偏了 1.5σ，离近的那条界限就只剩 4.5σ：$1-\\Phi(4.5)\\approx' + PR.sci(upper(4.5), 1) + '$，正是百万分之 3.4。',
            '这个 1.5σ 是经验约定，不是定理；它的来历（史密斯的可靠性推理，还是后来哈里的解释）至今说法不一。拖动右图的漂移，看缺陷率怎样随它变。',
          ]);
          let L6 = 6, dl = 1.5;
          const dpmo = () => 1e6 * (upper(L6 - dl) + upper(L6 + dl));
          const F = W.figure(fig, { title: '规格界限与过程的漂移', legend: [['blue', '过程'], ['accent', '规格界限 · 超出的部分']] });
          const p = new Plot(F.body, {
            xmin: -7.6, xmax: 7.6, ymin: -0.075, ymax: 0.46, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              const f = x => phi(x, dl, 1);
              p.shade(f, L6, 7.6, { fill: Theme.a('accent', 0.6) });
              p.shade(f, -7.6, -L6, { fill: Theme.a('accent', 0.6) });
              PR3.density(p, f, { fill: true, alpha: 0.14 });
              p.seg(-L6, 0, -L6, 0.43, { color: c.accent, width: 2 });
              p.seg(L6, 0, L6, 0.43, { color: c.accent, width: 2 });
              p.label('下限', -L6, 0.43, { size: 11, color: c.accent, align: 'center', dy: -8 });
              p.label('上限', L6, 0.43, { size: 11, color: c.accent, align: 'center', dy: -8 });
              p.seg(0, 0, 0, 0.42, { color: Theme.a('ink2', 0.4), width: 1, dash: [3, 4], glow: false });
              if (dl > 0.05) { p.arrow(0, 0.36, dl, 0.36, { color: c.gold, width: 1.6, head: 7 }); p.label('漂移', dl / 2, 0.36, { size: 11, color: c.gold, align: 'center', dy: -10 }); }
              p.measure(dl, 0.2, L6, 0.2, '', { color: Theme.a('ink2', 0.7) });
              p.label(f1(L6 - dl) + 'σ', (dl + L6) / 2, 0.2, { size: 12, mono: true, color: c.ink2, align: 'center', dy: -12 });
              axisX(p, 0, range(-6, 6, 1), { fmt: t => (t === 0 ? '目标' : (t > 0 ? '+' : '−') + Math.abs(t) + 'σ') });
            },
          });
          F.controls.append(
            W.slider({ label: '界限在 ±', min: 3, max: 6, step: 0.5, value: L6, fmt: v => f1(v) + 'σ', onInput: v => { L6 = v; upd(); } }),
            W.slider({ label: '中心漂移', min: 0, max: 2, step: 0.1, value: dl, fmt: v => f1(v) + 'σ', onInput: v => { dl = v; upd(); } }),
          );
          F.setCaption('超出界限的部分在 6σ 时细得看不见，只能读数。');
          const ro = W.readouts(fig);
          const rN = W.readout('离近界限', { parent: ro });
          const rD = W.readout('每百万次缺陷', { parent: ro, color: 'accent' });
          const r0 = W.readout('不漂移时', { parent: ro, color: 'blue' });
          function upd() {
            const d = dpmo(), d0 = 1e6 * 2 * upper(L6);
            rN.set(f1(L6 - dl) + 'σ');
            rD.set(d >= 0.1 ? U.fmt(d, d >= 100 ? 0 : 1) : tx(PR.sci(d, 1)));
            r0.set(d0 >= 0.1 ? U.fmt(d0, d0 >= 100 ? 0 : 1) : tx(PR.sci(d0, 1)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用：量一根木棍十次 ================= */
      {
        id: 'measure', kind: 'world', tag: '测量', title: '量一根木棍十次',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const TRUE = 50, SE = 0.1;
          U.paras(text, [
            '用同一把尺子量同一根木棍十次，读数不会完全一样（示意数据）。每次的误差来自许多小原因：对齐、视线、手抖、刻线的粗细。',
            '许多小误差叠在一起，散布近似正态——18、19 世纪的天文学家正是这样给"误差"建立模型的（下一幕）。',
            '右图每按一次"再量十次"，金点是这十个读数，{e|紫线}是它们的平均。量得越多组，就看得越清楚：平均比单次读数稳得多。',
          ]);
          W.keybox(text, {
            title: '线性变换与独立和',
            tex: '\\begin{aligned}aX+b&\\sim N(a\\mu+b,\\ a^2\\sigma^2)\\\\X+Y&\\sim N(\\mu_1+\\mu_2,\\ \\sigma_1^2+\\sigma_2^2)\\ \\ (\\text{独立})\\end{aligned}',
            note: '方差相加，标准差不相加。十个读数之和 $\\sim N(10\\mu,\\,10\\sigma^2)$，除以 10：平均 $\\bar X\\sim N(\\mu,\\,\\sigma^2/10)$，标准差缩成 $1/\\sqrt{10}\\approx0.32$ 倍。证明要用卷积，第六章再讲。',
          });
          U.paras(text, ['这条性质卷四、卷五还会反复用到：**多量几次取平均**，是一切测量与抽样调查的出发点。']);
          let r = PR.rng(5000);
          const singles = [], means = [];
          let cur = null;
          const BINS = range(49.6, 50.4, 0.02);
          const F = W.figure(fig, { title: '读数与平均（示意）', legend: [['gold', '单次读数'], ['violet', '十次平均'], ['blue', '理论']] });
          const p = new Plot(F.body, {
            xmin: 49.6, xmax: 50.4, ymin: -2.6, ymax: 24, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (singles.length) PR3.hist(p, singles, { bins: BINS });
              if (means.length) PR3.hist(p, means, { bins: BINS, color: c.violet });
              p.fn(x => phi(x, TRUE, SE), { color: c.blue, width: 2 });
              p.fn(x => phi(x, TRUE, SE / Math.sqrt(10)), { color: c.blue, width: 1.6, dash: [5, 4] });
              axisX(p, 0, range(49.7, 50.3, 0.1), { fmt: t => U.fmt(t, 1), unit: 'cm' });
              // 上方：这一组的十个读数
              const y = 21;
              p.seg(49.6, y, 50.4, y, { color: c.axis, width: 1, glow: false });
              p.seg(TRUE, y - 0.6, TRUE, y + 0.6, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              if (cur) {
                cur.forEach(v => p.dot(v, y, { r: 4, color: c.gold, ring: 0 }));
                const m = cur.reduce((a, b) => a + b, 0) / cur.length;
                p.seg(m, y - 1.3, m, y + 1.3, { color: c.violet, width: 2.6 });
              }
              p.label(cur ? '这一组的十个读数' : '按"再量十次"', 49.61, y + 1.5, { size: 11, color: c.muted });
            },
          });
          const one = () => { const g = []; for (let i = 0; i < 10; i++) g.push(TRUE + SE * r.normal()); singles.push(...g); means.push(g.reduce((a, b) => a + b, 0) / 10); cur = g; };
          F.controls.append(
            W.btn('再量十次', () => { ctx.award('d5-linear'); one(); upd(); }, { small: true, kind: 'primary' }),
            W.btn('× 200 组', () => { ctx.award('d5-linear'); for (let k = 0; k < 200; k++) one(); upd(); }, { small: true }),
            W.btn('重置', () => { singles.length = 0; means.length = 0; cur = null; r = PR.rng(PR.seed()); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.setCaption('示意：真值 50 cm，单次误差 $\\sim N(0,\\,0.1^2)$（1 mm）。实线是单次读数的理论分布，虚线是十次平均的 $N(50,\\,0.1^2/10)$。');
          const ro = W.readouts(fig);
          const rG = W.readout('组数', { parent: ro });
          const rS = W.readout('单次的标准差', { parent: ro, color: 'gold' });
          const rM = W.readout('平均的标准差', { parent: ro, color: 'violet' });
          const rR = W.readout('比值（理论 0.32）', { parent: ro, color: 'blue' });
          const sd = a => { if (a.length < 2) return NaN; const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
          function upd() {
            const s1 = sd(singles), s2 = sd(means);
            rG.set(PR.big(means.length));
            rS.set(isNaN(s1) ? '—' : U.fmt(s1 * 10, 2) + ' mm');
            rM.set(isNaN(s2) ? '—' : U.fmt(s2 * 10, 2) + ' mm');
            rR.set(isNaN(s1) || isNaN(s2) ? '—' : f2(s2 / s1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 应用：谷神星 ================= */
      {
        id: 'ceres', kind: 'world', tag: '天文', title: '谷神星与最小二乘',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1801 年 1 月 1 日，巴勒莫天文台的皮亚齐发现了一颗缓慢移动的"星"——后来叫谷神星。他追踪了约六个星期，它就隐没在太阳的光芒里，丢了。',
            '24 岁的高斯只用其中几次观测就算出了轨道。1801 年的最后一天，冯·察赫在高斯预言的位置附近重新找到了它。',
            '每次观测都有误差。高斯在 1809 年的《天体运动论》里给出一个原则：误差服从正态分布时，"最可能"的轨道恰好是让**误差平方和最小**的那一条——最小二乘法（勒让德 1805 年先发表了这个方法）。',
            '为什么？各次误差独立时，观测到这组数据的"可能性"（似然）是密度的乘积：$\\prod_i \\varphi(e_i)\\propto e^{-\\sum e_i^2/2\\sigma^2}$。平方和越小，似然越大。',
            '右图是一个示意：一串带正态误差的观测点。拖动直线两端的{p|蓝点}，让{a|朱色}的误差平方和变小，再按"最小二乘"对答案。',
          ]);
          const SG = 0.35;
          let seed = 1801, pts = [];
          const gen = () => { const r = PR.rng(seed); pts = []; for (let i = 0; i < 10; i++) { const x = 0.8 + i * 0.95; pts.push([x, 1.0 + 0.42 * x + SG * r.normal()]); } };
          gen();
          let yA = 1.6, yB = 4.4;
          const XA = 0.3, XB = 9.7;
          const lineY = x => yA + (yB - yA) * (x - XA) / (XB - XA);
          const ss = () => pts.reduce((s, [x, y]) => s + (y - lineY(x)) ** 2, 0);
          const lsq = () => {
            const n = pts.length, mx = pts.reduce((s, q) => s + q[0], 0) / n, my = pts.reduce((s, q) => s + q[1], 0) / n;
            let sxy = 0, sxx = 0; pts.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; });
            const b = sxy / sxx, a = my - b * mx;
            return [a + b * XA, a + b * XB];
          };
          const ssMin = () => { const [a, b] = lsq(); return pts.reduce((s, [x, y]) => s + (y - (a + (b - a) * (x - XA) / (XB - XA))) ** 2, 0); };
          const F = W.figure(fig, { title: '观测点与一条候选轨迹（示意）', legend: [['gold', '观测'], ['blue', '候选'], ['accent', '误差']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 6.6, height: 300, axes: false, grid: true, xstep: 1, ystep: 1,
            draw(p) {
              const c = C();
              pts.forEach(([x, y]) => p.seg(x, y, x, lineY(x), { color: c.accent, width: 1.8 }));
              p.seg(XA, yA, XB, yB, { color: c.blue, width: 2.2 });
              pts.forEach(([x, y]) => p.dot(x, y, { r: 4.5, color: c.gold }));
              p.label('观测时刻 →', 9.9, 0.3, { size: 11, color: c.muted, align: 'right' });
            },
          });
          p.handle({ get: () => [XA, yA], color: 'blue', set: (x, y) => { yA = U.clamp(y, 0.1, 6.5); upd(); } });
          p.handle({ get: () => [XB, yB], color: 'blue', set: (x, y) => { yB = U.clamp(y, 0.1, 6.5); upd(); } });
          F.controls.append(
            W.btn('最小二乘', () => { [yA, yB] = lsq(); upd(); }, { small: true, kind: 'primary' }),
            W.btn('换一组观测', () => { seed = PR.seed(); gen(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.setCaption('观测误差（示意）$\\sim N(0,\\,0.35^2)$。似然按"相对于最好的那条线"读：1 表示最可能。');
          const ro = W.readouts(fig);
          const rS = W.readout('误差平方和', { parent: ro, color: 'accent' });
          const rM = W.readout('最小可能', { parent: ro });
          const rL = W.readout('相对似然', { parent: ro, color: 'blue' });
          function upd() {
            const s = ss(), m = ssMin();
            rS.set(f3(s)); rM.set(f3(m));
            const lr = Math.exp(-(s - m) / (2 * SG * SG));
            rL.set(lr >= 0.001 ? f3(lr) : tx(PR.sci(lr, 1)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用：凯特勒的平均人 ================= */
      {
        id: 'quetelet', kind: 'world', tag: '社会学', title: '凯特勒的"平均人"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '比利时天文学家、统计学家凯特勒把天文学的误差曲线搬到了人身上。1835 年的《论人》里，他提出"平均人"：人群的特征围绕一个平均值散布，就像观测围绕真值散布。',
            '他最有名的例子是 **5738 名苏格兰士兵的胸围**：数据刊于一份爱丁堡的医学杂志，凯特勒 1846 年在《关于概率论的书信》里分析了它。右图金色是真实的人数，蓝色轮廓是正态的预测：先拖滑块自己拟合，再按按钮换成样本的均值与标准差。',
            '吻合得惊人。凯特勒由此相信：偏离平均就像"误差"。这个想法影响深远，也一直被批评——平均人不是理想的人。',
            '2020 年加拉格尔在《美国统计学家》上重新检验这份数据：多数正态性检验其实**拒绝**了正态，主要原因是胸围按整英寸记录。"看着像"与"严格是"是两回事。',
          ]);
          let mu = 38, sg = 2.6;
          const expC = (m, s) => CHEST_X.map(x => CHEST_N * (Phi(x + 0.5, m, s) - Phi(x - 0.5, m, s)));
          const chi = (m, s) => expC(m, s).reduce((acc, e, i) => acc + (CHEST[i] - e) ** 2 / Math.max(e, 1e-9), 0);
          const F = W.figure(fig, { title: '5738 名苏格兰士兵的胸围', legend: [['gold', '实际人数'], ['blue', '正态预测']] });
          const p = new Plot(F.body, {
            xmin: 31.8, xmax: 49.2, ymin: -140, ymax: 1250, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              PR.bars(p, { xs: CHEST_X, sample: CHEST, theory: expC(mu, sg), w: 0.78 });
              p.fn(x => CHEST_N * phi(x, mu, sg), { color: Theme.a('blue', 0.5), width: 1.3 });
              axisX(p, 0, range(34, 48, 2), { unit: '英寸' });
            },
          });
          const sMu = W.slider({ label: '$\\mu$', min: 36, max: 43, step: 0.05, value: mu, fmt: v => f2(v), onInput: v => { mu = v; upd(); } });
          const sSg = W.slider({ label: '$\\sigma$', min: 1, max: 4, step: 0.05, value: sg, fmt: v => f2(v), onInput: v => { sg = v; upd(); } });
          F.controls.append(sMu, sSg, W.btn('用样本均值与标准差', () => { mu = CHEST_MU; sg = CHEST_SD; sMu.value = mu; sSg.value = sg; upd(); }, { small: true, kind: 'primary' }));
          F.setCaption('数据：凯特勒 1846；高尔顿《遗传的天才》（1869）转载。样本均值 ' + f2(CHEST_MU) + ' 英寸、标准差 ' + f2(CHEST_SD) + ' 英寸。');
          const ro = W.readouts(fig);
          const rM = W.readout('$\\mu$', { parent: ro, color: 'blue' });
          const rS = W.readout('$\\sigma$', { parent: ro, color: 'blue' });
          const rC = W.readout('偏差 $\\chi^2$', { parent: ro, color: 'accent' });
          function upd() { rM.set(f2(mu)); rS.set(f2(sg)); rC.set(U.fmt(chi(mu, sg), 1)); p.request(); }
          upd();
        },
      },

      /* ================= 12 证明：赫歇尔—麦克斯韦 ================= */
      {
        id: 'herschel', kind: 'proof', title: '赫歇尔的论证',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '要证明什么', text: '常见的解释是"许多小原因叠加"。赫歇尔 1850 年给了一个完全不同的理由：只要误差不偏爱任何方向、横纵又互不相干，钟形就是唯一的可能。' });
          U.paras(text, [
            '朝靶心投飞镖（或用望远镜对准一颗星）。落点相对靶心的误差是 $(X,Y)$，设它有连续的密度，并假定两条：',
            '**独立**：横向、纵向误差互不影响，联合密度是 $\\varphi(x)\\varphi(y)$。**旋转不变**：密度只与到靶心的距离有关，$\\varphi(x)\\varphi(y)=h(x^2+y^2)$。',
          ]);
          U.paras(text, [
            '**一、**令 $y=0$：$h(x^2)=\\varphi(x)\\varphi(0)$。若 $\\varphi(0)=0$，则 $h\\equiv0$，密度处处为 0，不可能；所以 $\\varphi(0)>0$，且 $\\varphi(x)=h(x^2)/\\varphi(0)$ 是偶函数。',
            '**二、**$\\varphi$ 处处为正：若 $\\varphi(a)=0$，则 $h(a^2+y^2)=0$ 对一切 $y$ 成立；再由 $\\varphi(t)^2=h(2t^2)$，$\\varphi$ 在 $|t|\\ge|a|/\\sqrt2$ 处为 0。如此反复，$\\varphi$ 只能处处为 0，矛盾。',
            '**三、**代回原式并除以 $\\varphi(0)^2$：记 $g(u)=\\ln\\dfrac{h(u)}{\\varphi(0)^2}$，则 $g(x^2+y^2)=g(x^2)+g(y^2)$，即 $g(u+v)=g(u)+g(v)$ 对 $u,v\\ge0$ 成立。',
            '**四、**这是柯西方程：先得 $g(nu)=ng(u)$，再得 $g(\\tfrac mn)=\\tfrac mn g(1)$；$g$ 连续，所以 $g(u)=cu$。于是 $\\varphi(x)=\\varphi(0)\\,e^{cx^2}$。',
            '**五、**密度要能积分到 1，必须 $c<0$，记 $c=-\\dfrac{1}{2\\sigma^2}$。由《瞬息》卷二第七章，$\\int_{-\\infty}^{\\infty}e^{-x^2/2\\sigma^2}dx=\\sigma\\sqrt{2\\pi}$，所以 $\\varphi(0)=\\dfrac1{\\sigma\\sqrt{2\\pi}}$：$\\varphi$ 正是 $N(0,\\sigma^2)$ 的密度。',
          ]);
          W.qed(text);
          U.paras(text, [
            '两条假设缺一不可。右图换成均匀分布：坐标照样独立，点云却是个正方形，一转，横坐标的分布就变了。换成"只旋转不变"而坐标不独立的分布（比如均匀撒在圆盘里），也不是正态。',
            '1860 年，麦克斯韦把同样的论证用到三维的分子速度上（后面一幕）。',
          ]);
          let kind = 'normal', th = 0;
          const N = 1600, r = PR.rng(1850);
          const U01 = [], NN = [];
          for (let i = 0; i < 2 * N; i++) { U01.push(r()); NN.push(r.normal()); }
          const sample = (i) => {   // 方差都是 1
            const a = 2 * i, b = 2 * i + 1;
            if (kind === 'normal') return [NN[a], NN[b]];
            if (kind === 'uniform') return [(2 * U01[a] - 1) * Math.sqrt(3), (2 * U01[b] - 1) * Math.sqrt(3)];
            const lap = u => { const s = u < 0.5 ? -1 : 1, w = Math.max(1e-12, 1 - 2 * Math.abs(u - 0.5)); return s * -Math.log(w) / Math.SQRT2; };
            return [lap(U01[a]), lap(U01[b])];
          };
          const marg = x => (kind === 'normal' ? phi(x) : kind === 'uniform' ? (Math.abs(x) <= Math.sqrt(3) ? 1 / (2 * Math.sqrt(3)) : 0) : Math.SQRT2 / 2 * Math.exp(-Math.SQRT2 * Math.abs(x)));
          const kurt = () => { const cs = Math.cos(th), sn = Math.sin(th); let m2 = 0, m4 = 0; for (let i = 0; i < N; i++) { const [x, y] = sample(i), u = x * cs - y * sn; m2 += u * u; m4 += u ** 4; } m2 /= N; m4 /= N; return m4 / (m2 * m2); };
          const F = W.figure(fig, { title: '误差云：转一转，横坐标的分布变不变', legend: [['gold', '落点 · 横坐标'], ['blue', '转动前横坐标的分布']] });
          const p = new Plot(F.body, {
            xmin: -4.6, xmax: 4.6, ymin: -4.3, ymax: 4.5, height: 340, axes: false, grid: false,
            draw(p) {
              const c = C(), cs = Math.cos(th), sn = Math.sin(th);
              // 点云（像素正圆：按较小的缩放）
              const k = Math.min(p.W / 9.2, p.H / 8.8), ox = p.X(0), oy = p.Y(1.4);
              const xs = [];
              p.px(g => {
                g.fillStyle = Theme.a('gold', 0.55);
                for (let i = 0; i < N; i++) {
                  const [x, y] = sample(i), u = x * cs - y * sn, v = x * sn + y * cs;
                  xs.push(u);
                  if (Math.abs(u) < 4.4 && Math.abs(v) < 3.05) g.fillRect(ox + u * k - 1, oy - v * k - 1, 2, 2);
                }
                g.strokeStyle = Theme.a('ink2', 0.35); g.lineWidth = 1;
                g.beginPath(); g.moveTo(ox - 4.3 * k, oy); g.lineTo(ox + 4.3 * k, oy); g.moveTo(ox, oy - 3 * k); g.lineTo(ox, oy + 3 * k); g.stroke();
                // 转动的坐标轴
                g.strokeStyle = Theme.a('accent', 0.7); g.setLineDash([4, 4]);
                g.beginPath(); g.moveTo(ox - 3 * k * cs, oy + 3 * k * sn); g.lineTo(ox + 3 * k * cs, oy - 3 * k * sn); g.stroke(); g.setLineDash([]);
              });
              // 横坐标直方图（下方；横向按 0.95 缩放）
              const S = 0.95, y0 = -4.0, H = 2.2 / 0.75, bins = range(-4.2, 4.2, 0.3);
              const cnt = new Array(bins.length - 1).fill(0);
              xs.forEach(u => { const j = Math.floor((u + 4.2) / 0.3); if (j >= 0 && j < cnt.length) cnt[j]++; });
              cnt.forEach((n, j) => { const hgt = n / N / 0.3; if (hgt > 0) p.rect(bins[j] * S, y0, 0.3 * S, Math.min(2.2, hgt * H), { fill: Theme.a('gold', 0.7), stroke: false }); });
              p.fn(x => y0 + Math.min(2.2, marg(x / S) * H), { from: -4.4, to: 4.4, color: c.blue, width: 2 });
              p.seg(-4.4, y0, 4.4, y0, { color: c.axis, width: 1, glow: false });
              p.label('转动后的横坐标', -4.4, y0 - 0.25, { size: 10.5, color: c.muted, base: 'top' });
            },
          });
          F.controls.append(
            W.seg([{ label: '正态', value: 'normal' }, { label: '均匀', value: 'uniform' }, { label: '拉普拉斯', value: 'laplace' }], { value: kind, onChange: v => { kind = v; upd(); } }),
            W.slider({ label: '转动', min: 0, max: 90, step: 1, value: 0, fmt: v => v + '°', onInput: v => { th = v * Math.PI / 180; upd(); } }),
          );
          F.setCaption('三种分布的两个坐标都独立、方差都是 1。只有正态的点云是圆的：转多少度，下面的直方图都贴着蓝线。峰度衡量尾巴的粗细，正态恒为 3。');
          const ro = W.readouts(fig);
          const rK = W.readout('峰度 $E[X^4]/E[X^2]^2$', { parent: ro, color: 'gold' });
          const rT = W.readout('转动前（理论）', { parent: ro, color: 'blue' });
          function upd() {
            rK.set(f2(kurt()));
            p.request();
            rT.set(kind === 'normal' ? '3' : kind === 'uniform' ? '1.8' : '6');
          }
          upd();
        },
      },

      /* ================= 14 应用：分子的速度 ================= */
      {
        id: 'maxwell', kind: 'world', tag: '物理学', title: '分子的速度',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1860 年，麦克斯韦把赫歇尔的论证搬进了气体：分子速度的三个分量 $(v_x,v_y,v_z)$ 互相独立，分布又不偏爱任何方向，所以每个分量都是正态，方差 $\\sigma^2=kT/m$（$T$ 是温度，$m$ 是分子质量）。',
            '可分子的**速率** $v=\\sqrt{v_x^2+v_y^2+v_z^2}$ 不是正态：它不会是负数，分布向右拖着尾巴。这就是麦克斯韦分布：',
            '$$\\cP{f(v)}=\\sqrt{\\frac{2}{\\pi}}\\,\\frac{v^2}{\\sigma^3}\\,e^{-v^2/2\\sigma^2},\\quad v\\ge0.$$',
            '右图模拟一盒氮气分子（4000 个）。左边是 $v_x$ 的直方图——钟形；右边是速率的直方图。升高温度，两条都变宽。',
            '这也是下一章的预告：正态变量的函数（平方、相加、开方）会生出新的分布。',
          ]);
          let T = 300;
          const N = 4000, r = PR.rng(1860), V = [];
          for (let i = 0; i < 3 * N; i++) V.push(r.normal());
          const sig = () => 298.3 * Math.sqrt(T / 300);   // 氮气：sqrt(kT/m)，300 K 时约 298 m/s
          const mx = (v, s) => Math.sqrt(2 / Math.PI) * v * v / (s ** 3) * Math.exp(-v * v / (2 * s * s));
          const F = W.figure(fig, { title: '氮气分子的速度', legend: [['gold', '模拟'], ['blue', '理论']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: -0.6, ymax: 5.4, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), s = sig();
              // 左：v_x ∈ [−2000, 2000] → [0.2, 4.6]；右：v ∈ [0, 2400] → [5.4, 9.8]
              const LX = v => 2.4 + v / 2000 * 2.2, RX = v => 5.4 + v / 2400 * 4.4, H = 4.2 / 0.0025;
              const bw = 100, binsL = new Array(40).fill(0), binsR = new Array(24).fill(0);
              for (let i = 0; i < N; i++) {
                const a = V[3 * i] * s, b = V[3 * i + 1] * s, d = V[3 * i + 2] * s, sp = Math.hypot(a, b, d);
                const j = Math.floor((a + 2000) / bw); if (j >= 0 && j < 40) binsL[j]++;
                const k = Math.floor(sp / bw); if (k >= 0 && k < 24) binsR[k]++;
              }
              binsL.forEach((n, j) => { if (n) p.rect(LX(-2000 + j * bw), 0, LX(bw) - LX(0), Math.min(4.6, n / N / bw * H), { fill: Theme.a('gold', 0.72), stroke: false }); });
              binsR.forEach((n, k) => { if (n) p.rect(RX(k * bw), 0, RX(bw) - RX(0), Math.min(4.6, n / N / bw * H), { fill: Theme.a('gold', 0.72), stroke: false }); });
              p.fn(x => Math.min(4.8, phi((x - 2.4) / 2.2 * 2000, 0, s) * H), { from: 0.2, to: 4.6, color: c.blue, width: 2 });
              p.fn(x => Math.min(4.8, mx((x - 5.4) / 4.4 * 2400, s) * H), { from: 5.4, to: 9.8, color: c.blue, width: 2 });
              p.seg(0.2, 0, 4.6, 0, { color: c.axis, width: 1, glow: false });
              p.seg(5.4, 0, 9.8, 0, { color: c.axis, width: 1, glow: false });
              [-1500, 0, 1500].forEach(v => p.label(String(v), LX(v), 0, { size: 10, num: true, color: c.muted, align: 'center', dy: 10 }));
              [0, 800, 1600, 2400].forEach(v => p.label(String(v), RX(v), 0, { size: 10, num: true, color: c.muted, align: 'center', dy: 10 }));
              p.label('分量 v_x（m/s）', 0.2, 5.1, { size: 11, color: c.ink2 });
              p.label('速率 v（m/s）', 5.4, 5.1, { size: 11, color: c.ink2 });
              const vp = Math.SQRT2 * s;
              p.seg(RX(vp), 0, RX(vp), Math.min(4.8, mx(vp, s) * H), { color: c.violet, width: 1.3, dash: [3, 3], glow: false });
            },
          });
          F.controls.append(W.slider({ label: '温度 $T$', min: 50, max: 1500, step: 10, value: T, fmt: v => v + ' K', onInput: v => { T = v; upd(); } }));
          F.setCaption('紫色虚线是最可能的速率 $\\sqrt2\\,\\sigma$。同一批随机数，温度只改变刻度 $\\sigma\\propto\\sqrt T$。');
          const ro = W.readouts(fig);
          const rS = W.readout('$v_x$ 的标准差 $\\sigma$', { parent: ro, color: 'blue' });
          const rP = W.readout('最可能速率', { parent: ro, color: 'violet' });
          const rM = W.readout('平均速率 $\\sqrt{8/\\pi}\\,\\sigma$', { parent: ro });
          function upd() {
            const s = sig();
            rS.set(U.fmt(s, 0) + ' m/s'); rP.set(U.fmt(Math.SQRT2 * s, 0) + ' m/s'); rM.set(U.fmt(Math.sqrt(8 / Math.PI) * s, 0) + ' m/s');
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 讲解：一届世界杯的总进球 ================= */
      {
        id: 'goalsum', kind: 'lesson', title: '一届世界杯的总进球',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const lam = PR3.lambda(), G = PR3.teamGoals(), NG = G.length, MEAN = NG * lam, SD = Math.sqrt(MEAN);
          const gm = G.reduce((a, b) => a + b, 0) / NG, gv = G.reduce((s, v) => s + (v - gm) ** 2, 0) / (NG - 1);
          const tot90 = PR3.WC2022.reduce((s, m) => s + m.x + m.y, 0);
          const totET = PR3.WC2022.reduce((s, m) => s + (m.xe != null ? m.xe + m.ye : m.x + m.y), 0);
          const half = 1.96 * SD;
          W.why(text, { text: '前四章都在看一场比赛。把 64 场加起来，一届世界杯的总进球是 128 个泊松数之和——它的分布长什么样？' });
          U.paras(text, [
            '**终极问题**：设每队每场的进球都是 $\\lambda=' + U.fmt(lam, 4) + '$ 的泊松、彼此独立（第三章）。一届 64 场、' + NG + ' 个"队·场"，总进球 $S$ 平均 $' + NG + '\\lambda=' + U.fmt(MEAN, 0) + '$ 个。',
          ]);
          guessThen(text, ctx, {
            id: 'v3.normal.spread',
            label: '在这个模型里，一届的总进球有 95% 的可能落在 ' + U.fmt(MEAN, 0) + ' ± 多少球之内？',
            min: 0, max: 60, step: 1, value: 10, fmt: v => '± ' + v + ' 球', truth: half,
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '$S$ 的标准差是 $\\sqrt{' + U.fmt(MEAN, 0) + '}\\approx' + f1(SD) + '$，95% 的范围约 $\\pm1.96\\times' + f1(SD) + '\\approx\\pm' + U.fmt(half, 0) + '$ 球：从 ' + U.fmt(MEAN - half, 0) + ' 到 ' + U.fmt(MEAN + half, 0) + '。' + (Math.abs(v - half) <= 5 ? '你猜得很准。' : '你猜得' + (v < half ? '偏窄' : '偏宽') + '。') }),
          ]);
          U.paras(text, [
            '右图模拟很多届"假世界杯"：每届抽 ' + NG + ' 个泊松数相加，{s|金色}直方图记下总数。',
            '泊松之和还是泊松：$S\\sim\\text{Pois}(' + U.fmt(MEAN, 0) + ')$，方差也是 ' + U.fmt(MEAN, 0) + '。它几乎就是一座钟——{p|蓝线} $N(' + U.fmt(MEAN, 0) + ',\\,' + U.fmt(MEAN, 0) + ')$ 和精确的泊松概率几乎重合。',
          ]);
          W.keybox(text, {
            title: '许多泊松之和',
            tex: 'S=X_1+\\cdots+X_{' + NG + '}\\sim\\text{Pois}(' + NG + '\\lambda)\\ \\approx\\ N(' + NG + '\\lambda,\\ ' + NG + '\\lambda)',
            note: '期望与方差都相加。"许多独立小量之和近似正态"就是中心极限定理——卷五的主角，这里先看到它的影子。',
          });
          U.paras(text, [
            '2022 年的真实总数：90 分钟 {s|' + tot90 + '} 球（$\\lambda$ 正是由它算出的，所以落在正中间），含加时 {s|' + totET + '} 球。"创纪录"的 172 只比 1998、2014 年的 171 多一个球——都在 ±' + U.fmt(half, 0) + ' 的随机摆动之内。',
            '这些球并不都按同一个 $\\lambda$ 进：第三章看到，真实的每队进球方差是均值的 ' + f2(gv / gm) + ' 倍。按真实方差算，一届总数的标准差约 $\\sqrt{' + NG + '\\times' + f2(gv) + '}\\approx' + U.fmt(Math.sqrt(NG * gv), 0) + '$，钟更宽一点。',
          ]);
          const sums = [];
          let r = PR.rng(2022), job = null;
          const one = () => { let s = 0; for (let i = 0; i < NG; i++) s += PR3.samplePois(r, lam); return s; };
          const BINS = range(100, 240, 4);
          const F = W.figure(fig, { title: '一届世界杯的总进球（模型）', legend: [['gold', '模拟的届次'], ['blue', '$N(168,168)$'], ['accent', '2022 实际']] });
          const p = new Plot(F.body, {
            xmin: 106, xmax: 232, ymin: -0.006, ymax: 0.042, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.shade(x => phi(x, MEAN, SD), MEAN - half, MEAN + half, { fill: Theme.a('blue', 0.1) });
              if (sums.length) PR3.hist(p, sums, { bins: BINS });
              PR3.density(p, x => phi(x, MEAN, SD));
              for (let k = 110; k <= 230; k += 2) { const q = PR3.pois(MEAN, k); p.dot(k, q, { r: 1.8, color: Theme.a('blue', 0.9), ring: 0, glow: false }); }
              axisX(p, 0, range(110, 230, 20), { unit: '球' });
              p.seg(tot90, 0, tot90, 0.036, { color: c.accent, width: 1.6, dash: [5, 4], glow: false });
              p.label(tot90 + '（90 分钟）', tot90, 0.038, { size: 11, color: c.accent, align: 'right', dx: -2 });
              p.seg(totET, 0, totET, 0.032, { color: Theme.a('accent', 0.6), width: 1.2, dash: [2, 3], glow: false });
              p.label(totET + '（含加时）', totET, 0.034, { size: 11, color: c.accent, align: 'left', dx: 2 });
              if (sums.length) { const last = sums[sums.length - 1]; p.dot(last, 0, { r: 4.5, color: c.gold }); }
            },
          });
          const run = (n) => {
            if (job) return;
            if (n <= 100) { for (let k = 0; k < n; k++) sums.push(one()); upd(); return; }
            job = PR3.batch(n, 50, (k, m) => { for (let i = 0; i < m; i++) sums.push(one()); upd(); }, () => { job = null; upd(); });
          };
          F.controls.append(
            W.btn('踢 1 届', () => run(1), { small: true, kind: 'primary' }),
            W.btn('× 5000', () => run(5000), { small: true }),
            W.btn('重置', () => { if (job) { job.cancel(); job = null; } sums.length = 0; r = PR.rng(PR.seed()); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.setCaption('蓝点是精确的泊松概率 $P(S=k)$，蓝线是正态近似；浅蓝带是 $168\\pm' + U.fmt(half, 0) + '$。');
          const ro = W.readouts(fig);
          const rN = W.readout('模拟了几届', { parent: ro });
          const rM = W.readout('平均 · 标准差', { parent: ro, color: 'gold' });
          const rIn = W.readout('落在 ±' + U.fmt(half, 0) + ' 内', { parent: ro, color: 'gold' });
          const rL = W.readout('最近一届', { parent: ro, color: 'gold' });
          function upd() {
            const n = sums.length;
            rN.set(PR.big(n));
            if (n) {
              const m = sums.reduce((a, b) => a + b, 0) / n, s = Math.sqrt(sums.reduce((a, v) => a + (v - m) ** 2, 0) / Math.max(1, n - 1));
              let k = 0; sums.forEach(v => { if (Math.abs(v - MEAN) <= half) k++; });
              rM.set(f1(m) + ' · ' + (n > 1 ? f1(s) : '—')); rIn.set(PR.pct(k / n, 1)); rL.set(sums[n - 1] + ' 球');
            } else { rM.set('—'); rIn.set('—'); rL.set('—'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 高观点：尾巴 ================= */
      {
        id: 'tails', kind: 'deep', title: '正态不是"正常"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '尾巴有多细', text: '正态的尾巴按 $e^{-z^2/2}$ 下降，比任何指数衰减都快。现实里的许多量，尾巴要粗得多。' });
          U.paras(text, [
            '回到扉页：正态说 2.22 米的人几乎不存在。问题不在中间，在尾巴——正态的尾巴每多一个 σ，就缩小成原来的几十、几百、几千分之一。',
            '收入、城市人口、地震释放的能量、股市的单日涨跌……这些量的尾巴都粗得多。1987 年 10 月 19 日，道琼斯指数一天跌了 22.6%；若日涨跌是标准差约 1% 的正态（示意），这是二十多个标准差的事件，概率比 $10^{-100}$ 还小。',
            '右图用对数纵轴画"超过 $k$ 个标准差的概率"。{p|正态}是一条急速下坠的抛物线；{a|厚尾分布}（示意：自由度为 3 的 $t$ 分布，缩放到同样的标准差）只是缓缓下降。',
            '在中间，两条曲线差不多；到了 5σ、10σ，它们相差许多个数量级。**用正态估计极端事件，常常严重低估**。',
            '身高的尾巴为什么偏粗？最极端的身高常常另有原因（罕见的内分泌疾病、特别的家族遗传），并不在"许多小因素相加"的那座钟里。卷五会专门讲厚尾。',
          ]);
          const t3 = t => 0.5 - (t / (Math.sqrt(3) * (1 + t * t / 3)) + Math.atan(t / Math.sqrt(3))) / Math.PI;   // P(T > t)，自由度 3
          const heavy = k => t3(k * Math.sqrt(3));
          let k = 5;
          const F = W.figure(fig, { title: '超过 $k\\sigma$ 的概率（对数纵轴）', legend: [['blue', '正态'], ['accent', '厚尾（示意）']] });
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 10.4, ymin: -26, ymax: 1.6, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              [0, -5, -10, -15, -20, -25].forEach(e => {
                p.seg(0, e, 10, e, { color: Theme.a('ink2', 0.16), width: 1, dash: [3, 4], glow: false });
                p.label(e === 0 ? '1' : pow10(e), -0.1, e, { size: 10, num: true, color: c.muted, align: 'right' });
              });
              p.fn(x => Math.log10(upper(x)), { from: 0, to: 10, color: c.blue, width: 2.4 });
              p.fn(x => Math.log10(heavy(x)), { from: 0, to: 10, color: c.accent, width: 2.4 });
              axisX(p, -26, range(0, 10, 1), { fmt: t => t + 'σ', dy: -10 });
              p.vline(k, { color: Theme.a('ink2', 0.6), dash: [4, 4] });
              p.dot(k, Math.log10(upper(k)), { r: 5, color: c.blue });
              p.dot(k, Math.log10(heavy(k)), { r: 5, color: c.accent });
              const zw = (222 - MU_M) / SD_M;
              p.dot(zw, Math.log10(upper(zw)), { r: 3.5, color: c.ink2, ring: 0, glow: false });
              p.label('2.22 m（z≈' + f1(zw) + '）', zw, Math.log10(upper(zw)), { size: 10.5, color: c.ink2, align: 'right', dx: -8, dy: 2 });
            },
          });
          F.controls.append(W.slider({ label: '$k$', min: 0, max: 10, step: 0.1, value: k, fmt: v => f1(v) + 'σ', onInput: v => { k = v; upd(); } }));
          F.setCaption('纵轴每一格是 10 万倍。两条曲线方差相同，中间几乎一样高。');
          const ro = W.readouts(fig);
          const rN = W.readout('正态 $P(X>k\\sigma)$', { parent: ro, color: 'blue' });
          const rH = W.readout('厚尾', { parent: ro, color: 'accent' });
          const rR = W.readout('厚尾是正态的几倍', { parent: ro });
          function upd() {
            const a = upper(k), b = heavy(k), ratio = b / a;
            rN.set(tiny(a)); rH.set(tiny(b));
            rR.set(ratio < 1000 ? U.fmt(ratio, 2) : tx(PR.sci(ratio, 1)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 17 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '正态分布练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：标准化、68–95–99.7、独立和、尾巴，以及一届世界杯的总进球。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', q: '身高 $X\\sim N(170,\\,7^2)$（示意）。$P(X\\le177)$ 约是多少？（小数，两位）', ans: Phi(1), tol: 0.01, hint: '177 离平均几个标准差？', ansTex: '\\Phi(1)\\approx0.84', sol: '$z=\\frac{177-170}{7}=1$，$\\Phi(1)\\approx0.841$。', pic: { lo: -4, hi: 1 } },
            { kind: 'mc', q: '智商量表均值 100、标准差 15。130 分以上的人约占多少？', opts: ['$2.3\\%$', '$5\\%$', '$16\\%$', '$0.3\\%$'], answer: 0, explain: '130 是 $+2\\sigma$；两侧共约 5% 在 $\\pm2\\sigma$ 之外，一侧约 2.3%。', pic: { lo: 2, hi: 4 } },
            { kind: 'num', q: '一门考试平均 72、标准差 8。考 88 分的标准分 $z$ 是多少？', ans: 2, tol: 1e-6, hint: '$z=(x-\\mu)/\\sigma$。', ansTex: '2', sol: '$z=\\frac{88-72}{8}=2$：比约 97.7% 的人考得好。', pic: { mark: 2 } },
            { kind: 'mc', q: '$X\\sim N(1,2^2)$、$Y\\sim N(3,1^2)$ 独立，$X+Y\\sim$ ？', opts: ['$N(4,\\,5)$', '$N(4,\\,3)$', '$N(4,\\,9)$', '不一定是正态'], answer: 0, explain: '方差相加：$4+1=5$。标准差是 $\\sqrt5$，不是 $3$。', pic: { sum: true } },
            { kind: 'mc', q: '哪一个**最不适合**用正态描述？', opts: ['男性身高', '仪器的测量误差', '各城市的人口', '一届世界杯总进球'], answer: 2, explain: '城市人口跨好几个数量级：右偏、厚尾。其余三个都近似钟形。', pic: { tail: true } },
            { kind: 'num', q: '每队每场进球 $\\sim\\text{Pois}(1.3125)$，彼此独立。一届 128 个"队·场"的总进球，标准差约是多少？', ans: Math.sqrt(168), tol: 0.3, hint: '泊松的方差等于均值；独立时方差相加。', ansTex: '\\sqrt{168}\\approx13', sol: '总数 $\\sim\\text{Pois}(168)$，方差 168，标准差 $\\sqrt{168}\\approx12.96$。', pic: { lo: -1.96, hi: 1.96 } },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -4.4, xmax: 4.4, ymin: -0.09, ymax: 0.5, height: 280, axes: false, grid: false,
            draw(p) {
              const c = C(), qq = QS[qi].pic;
              if (qq.sum) {
                p.fn(x => phi(x, -1.5, 0.8) * 0.9, { color: c.accent, width: 2 });
                p.fn(x => phi(x, 0.2, 0.4) * 0.45, { color: c.green, width: 2 });
                if (shown) PR3.density(p, x => phi(x, 1.6, 0.894) * 0.9, { fill: true });
                p.label('X', -1.5, 0.47, { size: 14, math: true, color: c.accent, align: 'center' });
                p.label('Y', 0.2, 0.47, { size: 14, math: true, color: c.green, align: 'center' });
                if (shown) p.label('X + Y', 1.6, 0.44, { size: 14, math: true, color: c.blue, align: 'center' });
              } else if (qq.tail) {
                p.fn(x => phi(x), { color: c.blue, width: 2.2 });
                const pa = x => (x <= -2 ? 0 : 0.55 * Math.pow(1 + (x + 2) / 0.6, -1.8));
                if (shown) p.fn(pa, { from: -2, to: 4.4, color: c.accent, width: 2.2 });
                p.label(shown ? '城市人口：右偏、厚尾' : '钟形', shown ? 1.0 : 0, shown ? 0.46 : 0.44, { size: 12, color: shown ? c.accent : c.blue, align: 'center' });
              } else {
                PR3.density(p, x => phi(x));
                if (qq.lo != null && shown) p.shade(x => phi(x), Math.max(-4.4, qq.lo), Math.min(4.4, qq.hi), { fill: Theme.a('violet', 0.45) });
                if (qq.mark != null && shown) { p.vline(qq.mark, { color: c.accent, width: 1.4 }); p.dot(qq.mark, 0, { r: 5, color: c.accent }); }
              }
              axisX(p, 0, [-3, -2, -1, 0, 1, 2, 3], { fmt: t => (t === 0 ? 'μ' : (t > 0 ? '+' : '−') + Math.abs(t) + 'σ') });
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'n5-q' }), stem = P('**' + (i + 1) + '.**　' + qq.q);
            if (qq.kind === 'num') {
              let wrong = 0;
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol, placeholder: '输入一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 $' + qq.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { options: qq.opts, answer: qq.answer, cols: 2, explain: qq.explain, onResult: ok => finish(i, ok) });
            }
            return [stem, box];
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
          function go(i) { load(i); more(ctx, text, ask(i)); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '标准化、三个数、方差相加，都已经很熟了。' : '记住三句话：先算 $z$；独立时方差相加；尾巴要先问"真是正态吗"。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          ask(0).forEach(e => text.appendChild(e));
        },
      },

      /* ================= 18 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：钟形',
        render(body, ctx) {
          const lam = PR3.lambda(), MEAN = 128 * lam, half = 1.96 * Math.sqrt(MEAN);
          ['d5-normal', 'd5-z', 'd5-689', 'd5-linear'].forEach(id => ctx.award(id));
          Book.milestone(body, ctx, {
            text: [
              '一届世界杯的总进球是 128 个泊松数之和：$S\\sim\\text{Pois}(' + U.fmt(MEAN, 0) + ')\\approx N(' + U.fmt(MEAN, 0) + ',\\,' + U.fmt(MEAN, 0) + ')$。约 95% 的届次落在 ' + U.fmt(MEAN - half, 0) + ' 到 ' + U.fmt(MEAN + half, 0) + ' 球之间；2022 年的 168（90 分钟）与 172（含加时）都在钟的中间。',
              '第五块拼图：**许多小量之和，长成一座钟**。为什么一定是钟，卷五的中心极限定理会回答。',
              '扉页的答案：正态在中间很准——身高、误差、总进球；在最远的尾巴上不准——2.22 米、股市暴跌。用它之前，先问"这是许多小量之和吗"。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v3'); },
            notes: [
              '**正态密度**：$f(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}e^{-(x-\\mu)^2/2\\sigma^2}$；$\\mu$ 是中心，$\\sigma$ 是宽度（拐点在 $\\mu\\pm\\sigma$），总面积 1。',
              '**标准化**：$Z=(X-\\mu)/\\sigma\\sim N(0,1)$，$P(X\\le x)=\\Phi\\big(\\frac{x-\\mu}{\\sigma}\\big)$。180 cm（示意 169.7、7）比约 93% 的男性高。',
              '**68–95–99.7**：一、二、三个标准差以内。超出 5σ（双侧）约 170 万分之一。',
              '**线性与独立和**：$aX+b$、独立的 $X+Y$ 仍是正态，方差相加；十次平均的标准差缩成 $1/\\sqrt{10}$。',
              '**混合不是正态**：男女身高各半混合只有一个峰（中心差不到 $2\\sigma$），却比正态平顶。',
              '**标准分与分位数**：不同考试比 $z$；智商分 $=100+15\\,\\Phi^{-1}(\\text{排名})$ 是定义出来的正态。',
              '**六西格玛**：$\\pm6\\sigma$ 本是十亿分之二；按 1.5σ 漂移的约定，才是百万分之 3.4。',
              '**前世**：高斯与谷神星（1801）、最小二乘（勒让德 1805，高斯 1809）；凯特勒的平均人（1835、1846，5738 名士兵的胸围）。',
              '**赫歇尔—麦克斯韦**（1850、1860）：独立 + 旋转不变 ⇒ 正态。分子速率是麦克斯韦分布。',
              '**尾巴**：正态的尾巴按 $e^{-z^2/2}$ 下坠；收入、城市、股市是厚尾。',
            ],
            next: '下一章：换一个量。计算机只会造均匀的随机数，它怎样造出钟形？博克斯与穆勒 1958 年用两个均匀数的极坐标变换一次造出两个正态数——用的正是本章赫歇尔的"旋转不变"。',
          });
        },
      },
    ],
  });
})();
