/* =========================================================
   《偶然》卷三 · 第六章 换一个量（随机变量的函数与和）
   ---------------------------------------------------------
   幕表：
    1 boxmuller   叙事              计算机怎样造出钟形               （先猜 v3.transform.box）
    2 cdfmethod   讲解              分布函数法：先求 F_Y              → 卡 d6-g
      ＋ 长镜头「均匀长成任何分布」插在 cdfmethod 之后（js/v3/films/f6-transform.js）
    4 density     讲解              密度变换公式                      → 卡 d6-dens
    5 benford     应用 · 审计        本福特定律                        （先猜 v3.transform.benford）
    6 lognormal   应用 · 经济学      收入为什么右偏
    7 decibel     应用 · 声学        分贝
    8 wind        应用 · 能源        风速的立方
    9 conv        讲解              卷积（两节：两颗骰子 · 连续卷积）  → 卡 d6-conv
   10 catan       应用 · 桌游        《卡坦岛》的 7
   11 sicherman   趣题              换一种编号的骰子
   12 dice3       悖论              三颗骰子，9 和 10
   13 parlay      应用 · 体育        两场比赛的总进球
   14 goaldiff    讲解              终极问题：净胜球与平局            （先猜 v3.transform.draw）→ 卡 d6-skellam
   15 convproof   证明              卷积公式与"泊松 + 泊松 = 泊松"
   16 smooth      高观点            越卷越光滑
   17 quiz        挑战（3 星）       六道题
   18 milestone   收获              里程碑：±
   案例类（9）：boxmuller、benford、lognormal、decibel、wind、catan、sicherman、dice3、parlay
   色彩（卷三）：理论分布 / 密度 蓝；数据、模拟、猜测 金；事件、原像、焦点 / 第一支球队 朱；
         第二支球队 / 条件 绿；分布函数与累计 紫。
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
  const phi = x => PR3.normPdf(x);
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（从存档恢复时直接接在猜测框后面，只接一次） */
  function guessThen(parent, ctx, o, reveal) {
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, restored) => { if (!restored) more(ctx, parent, reveal(v)); if (o.after) o.after(v); },
    }));
    if (g.locked) reveal(g.value).forEach(e => parent.appendChild(e));
    return g;
  }
  /** 等宽直方图（画成密度：面积 = 频率） */
  function Hist(a, b, nb) {
    const h = { a, b, nb, w: (b - a) / nb, cnt: new Float64Array(nb), n: 0 };
    h.add = v => { h.n++; const i = Math.floor((v - h.a) / h.w); if (i >= 0 && i < nb) h.cnt[i]++; };
    h.reset = (a2, b2) => { if (a2 != null) { h.a = a2; h.b = b2; h.w = (b2 - a2) / nb; } h.cnt.fill(0); h.n = 0; };
    h.dens = i => (h.n ? h.cnt[i] / h.n / h.w : 0);
    h.draw = (p, o = {}) => {
      const col = o.color || C().gold, cap = o.cap != null ? o.cap : Infinity, sc = o.scale || 1, y0 = o.y0 || 0;
      for (let i = 0; i < nb; i++) { const d = Math.min(cap, h.dens(i)) * sc; if (d > 0) p.rect(h.a + i * h.w, y0, h.w * 0.94, d, { fill: Theme.a(col, o.alpha || 0.72), stroke: false }); }
    };
    return h;
  }
  /** 模拟 n 次：少的同步做完；多的交给 PR3.batch 分批（后台标签页里也能跑完） */
  function runSim(n, draw1, redraw) {
    if (n <= 2000) { for (let i = 0; i < n; i++) draw1(); redraw(); return; }
    PR3.batch(n, 1000, (k, m) => { for (let i = 0; i < m; i++) draw1(); redraw(); }, redraw);
  }
  /** 一堆小方点（像素坐标里画，快） */
  function dots(p, pts, col, r = 1.3, alpha = 0.75) {
    p.px(g => {
      g.fillStyle = col; g.globalAlpha = alpha * p.ga;
      for (const q of pts) g.fillRect(p.X(q[0]) - r, p.Y(q[1]) - r, 2 * r, 2 * r);
    });
  }
  /** Γ 函数（兰乔斯近似） */
  function gamma(z) {
    const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
    z -= 1; let x = c[0]; for (let i = 1; i < g + 2; i++) x += c[i] / (z + i);
    const t = z + g + 0.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
  }
  /** 离散卷积：a、b 是从 0 开始的概率数组 */
  function convolve(a, b) {
    const out = new Array(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) if (a[i]) for (let j = 0; j < b.length; j++) out[i + j] += a[i] * b[j];
    return out;
  }
  const DIE = [0, 1, 1, 1, 1, 1, 1].map((v, i) => (i ? 1 / 6 : 0));   // 下标 = 点数
  const ways2 = s => (s < 2 || s > 12 ? 0 : 6 - Math.abs(s - 7));
  /** 2022 年的平局数与 |净胜球| 的分布（90 分钟，实时由 PR3.WC2022 算） */
  function wcDiff() {
    const cnt = [0, 0, 0, 0, 0, 0];
    PR3.WC2022.forEach(m => { cnt[Math.min(5, Math.abs(m.x - m.y))]++; });
    return { cnt, draws: cnt[0], n: PR3.WC2022.length };
  }

  Book.card({ id: 'd6-g', chapter: 'transform', name: '分布函数法', formula: 'F_Y(y)=P\\big(g(X)\\le y\\big)=P\\big(X\\in\\{x:g(x)\\le y\\}\\big)', desc: '求 $Y=g(X)$ 的分布：把"$Y\\le y$"翻译成关于 $X$ 的事件（原像），再用 $X$ 的分布算它的概率。$g$ 递减时不等号翻转；不单调时原像可能是几段。例：$U$ 均匀时 $-\\ln U$ 服从指数分布，$\\sqrt{-2\\ln U}$ 是博克斯—穆勒的半径。' });
  Book.card({ id: 'd6-dens', chapter: 'transform', name: '密度变换', formula: 'f_Y(y)=f_X(x)\\left|\\frac{dx}{dy}\\right|,\\quad x=g^{-1}(y)', desc: '单调可导的 $g$ 把一窄条 $[x,x+dx]$ 送到 $[y,y+dy]$，概率不变：$f_Y\\,|dy|=f_X\\,|dx|$。条带被拉宽多少倍，密度就变矮多少倍。不单调时把每一段原像的贡献加起来。' });
  Book.card({ id: 'd6-conv', chapter: 'transform', name: '卷积：独立和的分布', formula: 'P(X+Y=n)=\\sum_k P(X=k)\\,P(Y=n-k)', desc: '$X,Y$ 独立时，和的分布是两个分布的卷积；连续时 $f_{X+Y}(s)=\\int f_X(t)f_Y(s-t)\\,dt$。两颗骰子卷出三角形；独立泊松之和仍是泊松：$\\text{Pois}(\\lambda)*\\text{Pois}(\\mu)=\\text{Pois}(\\lambda+\\mu)$。' });
  Book.card({ id: 'd6-skellam', chapter: 'transform', name: '两个泊松之差', formula: 'P(X-Y=k)=\\sum_{j\\ge0}P(X=j+k)\\,P(Y=j)', desc: '斯凯拉姆分布（1946）：$X\\sim\\text{Pois}(\\lambda_1)$、$Y\\sim\\text{Pois}(\\lambda_2)$ 独立时净胜球的分布。平局 $=P(X-Y=0)$：两队都按 2022 年的 $\\lambda=1.3125$ 时约 26.2%，2022 年 64 场实际 15 场（23.4%）。' });

  if (!document.getElementById('css-v3-transform')) {
    document.head.appendChild(el('style', { id: 'css-v3-transform', text: [
      '.t6-q .num-input { margin: .2em 0 .4em; }',
    ].join('\n') }));
  }

  Book.chapter({
    id: "transform",
    title: "换一个量",
    subtitle: "随机变量的函数与和",
    blurb: "函数改变分布的形状，相加让分布卷在一起。",
    question: "计算机只会造 0 到 1 之间均匀的随机数。**它怎样造出钟形、指数、任何你想要的分布？**",
    outro: "变换与卷积能由已知的分布造出新的分布。下一章，我们把两个随机量放在一起看：随机向量。",
    scenes: [
      /* ================= 1 叙事：计算机怎样造出钟形 ================= */
      {
        id: 'boxmuller', kind: 'story', title: '计算机怎样造出钟形',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const T39 = 1 - Math.exp(-0.5), E5 = Math.exp(-0.5);
          const gate = { on: false, upd: null };     // 锁定猜测之前不显示答案
          U.paras(text, [
            '游戏里的掉落、模拟里的噪声、训练神经网络时随机初始化的权重——追到最底层，几乎都来自同一种数：$[0,1)$ 上（近似）均匀的随机数 $U$。',
            '卷二第六章讲过逆变换抽样：$X=F^{-1}(U)$ 的分布函数就是 $F$。可正态分布的 $F$ 是一个写不成初等公式的积分，$F^{-1}$ 更写不出来。',
            '1958 年，博克斯（George Box）与穆勒（Mervin Muller）在《数理统计年刊》上发表了一篇两页的短文，给出一个巧办法：**一次取两个均匀数，一次造出两个独立的标准正态数。**',
          ]);
          W.keybox(text, {
            title: '博克斯—穆勒变换',
            tex: 'R=\\sqrt{-2\\ln U_1},\\quad \\Theta=2\\pi U_2;\\qquad Z_1=R\\cos\\Theta,\\quad Z_2=R\\sin\\Theta',
            note: '$U_2$ 定方向，$U_1$ 定离原点多远。为什么偏偏是 $\\sqrt{-2\\ln U_1}$？这一章会一步步弄明白。本书所有模拟里的正态随机数也是这样造的。',
          });
          guessThen(text, ctx, {
            id: 'v3.transform.box',
            label: '造出的点 $(Z_1,Z_2)$ 是一团中心最密的二维钟形云。离原点**不到 1** 的点，大约占多少？',
            min: 0, max: 1, step: 0.01, value: 0.6, fmt: v => pct(v), truth: T39,
            after: () => { gate.on = true; if (gate.upd) gate.upd(); },
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '只有 $1-e^{-1/2}\\approx' + PR.pctTex(T39, 1) + '$。' + (Math.abs(v - T39) < 0.06 ? '你猜得很准。' : v > T39 ? '你猜多了：' : '你猜少了。') + (v > T39 + 0.06 ? '一维时 $|Z|<1$ 占 68%，可二维要两个坐标"一起"小，圆盘里只剩四成。' : '') }),
            P('怎么算的：$R\\le1\\iff-2\\ln U_1\\le1\\iff U_1\\ge e^{-1/2}$。$U_1$ 均匀，这一段的长度就是 $1-e^{-1/2}$。右图正方形里那条{a|朱色}竖带，正是落进圆盘的那些 $(U_1,U_2)$。'),
            P('把"$R\\le r$"翻译成关于 $U_1$ 的事件，再量它的长度——这就是下一幕的**分布函数法**。'),
          ]);
          U.paras(text, [
            '**扉页问题**：计算机只会造均匀的数，怎样造出钟形、指数、任何分布？答案是本章的两件工具：**换一个量**（随机变量的函数）与**加起来**（卷积）。',
          ]);

          let seed = 1958, r = PR.rng(seed), n = 0, inside = 0, hu = [0.82, 0.12];
          const pts = [];                  // [u1, u2, z1, z2]，只留前 6000 个画出来
          const hist = Hist(-4, 4, 32);
          const OX = 2.6, OY = 0.5, S = 0.15;
          const bm = (u1, u2) => { const R = Math.sqrt(-2 * Math.log(u1)), th = 2 * Math.PI * u2; return [R * Math.cos(th), R * Math.sin(th), R]; };
          const F = W.figure(fig, { title: '两个均匀数 → 两个正态数', legend: [['gold', '$(U_1,U_2)$ 与它的像'], ['accent', '离原点不到 1']] });
          const p = new Plot(F.body, {
            xmin: -0.12, xmax: 3.62, ymin: -0.16, ymax: 1.16, height: 270, equal: true, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (gate.on) p.rect(E5, 0, 1 - E5, 1, { fill: Theme.a('accent', 0.13), stroke: false });
              p.rect(0, 0, 1, 1, { color: Theme.a('ink2', 0.55), width: 1.2, glow: false });
              p.label('U₁', 0.5, -0.08, { size: 12, color: c.muted, align: 'center' });
              p.label('U₂', -0.07, 0.5, { size: 12, color: c.muted, align: 'center' });
              p.label('0', 0, -0.07, { size: 10, num: true, color: c.muted, align: 'center' });
              p.label('1', 1, -0.07, { size: 10, num: true, color: c.muted, align: 'center' });
              if (gate.on) p.label('e^(−1/2)', E5, 1.07, { size: 10.5, color: c.accent, align: 'center' });
              // 平面
              p.seg(OX - 3.6 * S, OY, OX + 3.6 * S, OY, { color: c.axis, width: 1, glow: false });
              p.seg(OX, OY - 3.6 * S, OX, OY + 3.6 * S, { color: c.axis, width: 1, glow: false });
              [2, 3].forEach(k => p.circle(OX, OY, k * S, { color: Theme.a('ink2', 0.18), width: 1, glow: false }));
              p.circle(OX, OY, S, { color: c.accent, width: 1.6, dash: [5, 4] });
              p.label('Z₁', OX + 3.6 * S, OY, { size: 11, color: c.muted, dy: -9, align: 'right' });
              p.label('Z₂', OX, OY + 3.6 * S, { size: 11, color: c.muted, dx: 6 });
              p.arrow(1.14, 0.5, 1.78, 0.5, { color: Theme.a('ink2', 0.6), width: 1.4, head: 8, glow: false });
              const sq = [], sqIn = [], pl = [], plIn = [];
              for (const q of pts) {
                const isIn = gate.on && q[0] >= E5;
                (isIn ? sqIn : sq).push([q[0], q[1]]);
                if (Math.abs(q[2]) < 3.6 && Math.abs(q[3]) < 3.6) (isIn ? plIn : pl).push([OX + S * q[2], OY + S * q[3]]);
              }
              const rr = pts.length > 2000 ? 0.9 : 1.4;
              dots(p, sq, c.gold, rr); dots(p, pl, c.gold, rr);
              dots(p, sqIn, c.accent, rr); dots(p, plIn, c.accent, rr);
              // 手柄点与它的像
              const [z1, z2, R] = bm(Math.max(1e-6, hu[0]), hu[1]);
              const ix = OX + S * U.clamp(z1, -3.6, 3.6), iy = OY + S * U.clamp(z2, -3.6, 3.6);
              p.seg(OX, OY, ix, iy, { color: c.accent, width: 1.6 });
              p.dot(ix, iy, { r: 5, color: c.accent });
              p.label('R = ' + U.fmt(R, 2), ix, iy, { size: 11, mono: true, color: c.ink, dx: 8, dy: -10, bg: true });
            },
          });
          p.handle({ get: () => hu, color: 'accent', set: (x, y) => { hu = [U.clamp(x, 0.002, 1), U.clamp(y, 0, 1)]; p.request(); } });
          const F2 = W.figure(fig, { title: '$Z_1$ 的直方图', legend: [['gold', '模拟'], ['blue', '标准正态密度']] });
          const p2 = new Plot(F2.body, {
            xmin: -4, xmax: 4, ymin: 0, ymax: 0.5, height: 150, axes: true, grid: false, xstep: 1, ystep: 0.2, xlabel: '', ylabel: '',
            draw(p) { hist.draw(p); PR3.density(p, x => phi(x), { fill: false }); },
          });
          const draw1 = () => {
            const u1 = 1 - r(), u2 = r(), z = bm(u1, u2);
            n++; if (z[2] <= 1) inside++;
            hist.add(z[0]);
            if (pts.length < 6000) pts.push([u1, u2, z[0], z[1]]);
          };
          PR.simPanel(F.controls, { verb: '取', steps: [1, 100, 1000, 10000], onStep: k => runSim(k, draw1, upd), onReset: () => { seed = PR.seed(); r = PR.rng(seed); n = 0; inside = 0; pts.length = 0; hist.reset(); upd(); } });
          F.setCaption('拖{a|朱点}：$U_1$ 越接近 1，像离原点越近；$U_2$ 转动方向。');
          const ro = W.readouts(fig);
          const r1 = W.readout('已取', { parent: ro });
          const r2 = W.readout('离原点不到 1（模拟）', { parent: ro, color: 'gold' });
          const r3 = W.readout('$1-e^{-1/2}$', { parent: ro, color: 'accent' });
          function upd() {
            r1.set(PR.big(n) + ' 对');
            r2.set(!gate.on ? '锁定猜测后显示' : n ? pct(inside / n, 1) : '—');
            r3.set(gate.on ? pct(T39, 1) : '?');
            p.request(); p2.request();
          }
          gate.upd = upd;
          runSim(200, draw1, upd);
        },
      },

      /* ================= 2 讲解：分布函数法 ================= */
      {
        id: 'cdfmethod', kind: 'lesson', title: '分布函数法',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '知道了 $X$ 的分布，常常要的却是另一个量 $Y=g(X)$ 的分布。最可靠的一条路：先求 $Y$ 的分布函数。' });
          U.paras(text, [
            '回到上一幕的半径 $R=\\sqrt{-2\\ln U}$。"$R\\le r$" 是什么事件？把不等式解开：$$R\\le r\\iff -2\\ln U\\le r^2\\iff U\\ge e^{-r^2/2}.$$',
            '$U$ 均匀，"$U\\ge c$" 的概率就是那一段的长度 $1-c$。于是 $\\cE{F_R(r)}=1-e^{-r^2/2}$——不需要任何新工具。',
          ]);
          W.keybox(text, {
            title: '分布函数法',
            tex: '\\cE{F_Y(y)}=P\\big(g(X)\\le y\\big)=P\\big(X\\in\\cA{\\{x:\\,g(x)\\le y\\}}\\big)',
            note: '把"$Y\\le y$"翻译成关于 $X$ 的事件（{a|原像}），再用 $X$ 的分布算它的概率。$g$ 递减时不等号会翻转；$g$ 不单调时原像可能是好几段。',
          });
          U.paras(text, [
            '右图有三种 $g$。拖{e|紫色}水平线的高度 $y$：横轴上{a|朱色}的一段是原像 $\\{u:\\,g(u)\\le y\\}$，它的长度就是 $F_Y(y)$。',
            '$Y=-\\ln U$ 是**指数分布**：$F_Y(y)=P(U\\ge e^{-y})=1-e^{-y}$。这正是卷二逆变换抽样的一个例子——指数分布的 $F^{-1}(u)=-\\ln(1-u)$，而 $1-U$ 与 $U$ 同分布。',
            '有了 $F_Y$，求导就得到密度（下图的{p|蓝线}）。下一幕把这一步写成一般的公式。',
          ]);
          const MODES = {
            sq: { label: '$U^2$', g: u => u * u, top: 1.08, pre: y => [0, Math.sqrt(Math.max(0, Math.min(1, y)))], F: y => Math.sqrt(U.clamp(y, 0, 1)), f: y => (y > 0 && y < 1 ? 0.5 / Math.sqrt(y) : 0), yb: 1, fmax: 3, y0: 0.36 },
            log: { label: '$-\\ln U$', g: u => -Math.log(u), top: 4.6, pre: y => [Math.exp(-Math.max(0, y)), 1], F: y => (y < 0 ? 0 : 1 - Math.exp(-y)), f: y => (y < 0 ? 0 : Math.exp(-y)), yb: 4.5, fmax: 1.05, y0: 1 },
            ray: { label: '$\\sqrt{-2\\ln U}$（半径 $R$）', g: u => Math.sqrt(-2 * Math.log(u)), top: 3.6, pre: y => [Math.exp(-Math.max(0, y) * y / 2), 1], F: y => (y < 0 ? 0 : 1 - Math.exp(-y * y / 2)), f: y => (y < 0 ? 0 : y * Math.exp(-y * y / 2)), yb: 3.5, fmax: 0.7, y0: 1 },
          };
          let mk = 'ray', y = 1, seed = 6, r = PR.rng(seed);
          const hist = Hist(0, MODES[mk].yb, 30);
          const F = W.figure(fig, { title: '$Y=g(U)$ 与原像 $\\{g(U)\\le y\\}$', legend: [['blue', '$g$'], ['violet', '高度 $y$'], ['accent', '原像']] });
          const p = new Plot(F.body, {
            xmin: -0.12, xmax: 1.08, ymin: -0.12 * MODES[mk].top, ymax: MODES[mk].top, height: 250, axes: false, grid: false,
            draw(p) {
              const c = C(), M = MODES[mk], top = M.top;
              p.seg(0, 0, 1.04, 0, { color: c.axis, width: 1, glow: false });
              p.seg(0, 0, 0, top, { color: c.axis, width: 1, glow: false });
              p.label('u', 1.05, 0, { size: 12, math: true, color: c.muted, dy: -9 });
              p.label('1', 1, 0, { size: 10.5, num: true, color: c.muted, align: 'center', dy: 11 });
              p.label('0', 0, 0, { size: 10.5, num: true, color: c.muted, align: 'center', dy: 11 });
              p.fn(u => Math.min(top * 1.5, M.g(Math.max(1e-9, u))), { from: 0.0005, to: 1, color: c.blue, width: 2.4 });
              const [a, b] = M.pre(y);
              p.seg(-0.02, y, 1.04, y, { color: c.violet, width: 1.4, dash: [6, 4], glow: false });
              p.rect(a, -0.035 * top, b - a, 0.07 * top, { fill: Theme.a('accent', 0.85), stroke: false });
              [a, b].forEach(x => { if (x > 0.001 && x < 0.999) p.seg(x, 0, x, y, { color: Theme.a('accent', 0.6), width: 1, dash: [3, 3], glow: false }); });
              p.label('长度 = ' + f3(b - a), (a + b) / 2, -0.035 * top, { size: 11, mono: true, color: c.accent, align: 'center', dy: 14 });
              p.label('y = ' + f2(y), 1.04, y, { size: 11, mono: true, color: c.violet, align: 'right', dy: -10 });
            },
          });
          p.handle({ get: () => [0.06, y], color: 'violet', set: (_, v) => { y = U.clamp(v, 0.01, MODES[mk].yb * 0.98); upd(); }, onEnd: () => ctx.award('d6-g') });
          F.controls.append(W.seg(Object.keys(MODES).map(k => ({ label: MODES[k].label, value: k })), { value: mk, onChange: v => {
            mk = v; const M = MODES[v]; y = M.y0; p.setView(-0.12, 1.08, -0.12 * M.top, M.top);
            hist.reset(0, M.yb); samples.length = 0; p2.setView(0, M.yb, 0, M.fmax * 1.12); ctx.award('d6-g'); runSim(2000, draw1, upd);
          } }));
          const F2 = W.figure(fig, { title: '模拟 $Y$ 的直方图', legend: [['gold', '模拟'], ['blue', '密度 $F_Y\'$']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: MODES[mk].yb, ymin: 0, ymax: MODES[mk].fmax * 1.12, height: 150, axes: true, grid: false, xlabel: '', ylabel: '',
            draw(p) {
              const M = MODES[mk];
              hist.draw(p, { cap: M.fmax * 1.1 });
              PR3.density(p, t => Math.min(M.fmax * 1.1, M.f(t)), { fill: false });
              p.vline(y, { color: C().violet, width: 1.2 });
            },
          });
          const samples = [];
          const draw1 = () => { const v = MODES[mk].g(1 - r()); samples.push(v); hist.add(v); };
          PR.simPanel(F2.controls, { verb: '抽', steps: [100, 1000, 10000], onStep: k => runSim(k, draw1, upd), onReset: () => { seed = PR.seed(); r = PR.rng(seed); hist.reset(); samples.length = 0; upd(); } });
          const ro = W.readouts(fig);
          const r1 = W.readout('$F_Y(y)$ = 原像的长度', { parent: ro, color: 'violet' });
          const r2 = W.readout('模拟里 $Y\\le y$ 的比例', { parent: ro, color: 'gold' });
          function upd() {
            let below = 0; for (const v of samples) if (v <= y) below++;
            r1.set(f3(MODES[mk].F(y)));
            r2.set(samples.length ? f3(below / samples.length) + '（' + PR.big(samples.length) + ' 个）' : '—');
            p.request(); p2.request();
          }
          runSim(2000, draw1, upd);
        },
      },
      /* ================= 4 讲解：密度变换公式 ================= */
      {
        id: 'density', kind: 'lesson', title: '密度变换公式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '分布函数法总能用，但每次都要解不等式。单调变换下有一条现成的公式：概率一点不少，只是被拉伸或压缩了。' });
          U.paras(text, [
            '把 $X$ 的取值切出很窄的一条 $[x,x+dx]$，它的概率约是 $f_X(x)\\,dx$。经过 $g$，这一条变成 $[y,y+dy]$——同一批结果换了个名字，概率不变。',
            '于是 $f_Y(y)\\,|dy|=f_X(x)\\,|dx|$：条带被拉宽多少倍，密度就变矮多少倍。',
          ]);
          W.keybox(text, {
            title: '密度变换（$g$ 单调可导）',
            tex: '\\cP{f_Y(y)}=f_X(x)\\left|\\frac{dx}{dy}\\right|=\\frac{f_X(x)}{|g\'(x)|},\\qquad x=g^{-1}(y)',
            note: '$g$ 不单调时（如 $Y=X^2$），一个 $y$ 有好几个原像，把它们的贡献加起来：$f_Y(y)=\\sum_{g(x)=y}f_X(x)/|g\'(x)|$。回看《瞬息》卷二：这就是积分的换元。',
          });
          U.paras(text, [
            '右图里 $X$ 是标准正态（下方的{p|蓝色}密度），左侧是 $Y$ 的密度。拖{a|朱色}条带：两块朱色面积始终相等——这就是公式的全部内容。',
            '$Y=e^X$ 时，左侧的密度右偏、拖着长尾巴：这就是**对数正态分布**，后面"收入为什么右偏"那一幕还会见到。',
            '$Y=X^2$ 时，$x$ 与 $-x$ 落到同一个 $y$，左侧的朱色是两条原像之和。$y$ 越接近 0，$|g\'(x)|=2|x|$ 越小，密度越高——在 0 处甚至趋于无穷，面积却仍然有限。',
          ]);
          const MODES = {
            lin: { label: '$Y=2X+1$', xa: -3, xb: 3, ya: -5, yb: 7, g: x => 2 * x + 1, dg: () => 2, fY: y => phi((y - 1) / 2) / 2, capY: 0.22, x0: 0.5 },
            exp: { label: '$Y=e^X$', xa: -2.5, xb: 2.2, ya: 0, yb: 9.1, g: Math.exp, dg: Math.exp, fY: y => (y > 0 ? phi(Math.log(y)) / y : 0), capY: 0.7, x0: -0.3 },
            sq: { label: '$Y=X^2$', xa: -3, xb: 3, ya: 0, yb: 9, g: x => x * x, dg: x => Math.abs(2 * x), fY: y => (y > 0 ? phi(Math.sqrt(y)) / Math.sqrt(y) : 0), capY: 1.0, two: true, x0: 0.9 },
          };
          let mk = 'exp', x0 = MODES[mk].x0;
          const GX0 = 0.32, GX1 = 0.98, GY0 = 0.32, GY1 = 0.97, BX = 0.03, BY = 0.29;
          const M = () => MODES[mk];
          const dxw = () => (M().xb - M().xa) * 0.07;
          const mx = x => GX0 + (x - M().xa) / (M().xb - M().xa) * (GX1 - GX0);
          const my = y => GY0 + (y - M().ya) / (M().yb - M().ya) * (GY1 - GY0);
          const hX = 0.24 / 0.4, hY = () => 0.25 / M().capY;
          const F = W.figure(fig, { title: '条带的面积守恒', legend: [['blue', '$g$ · 密度'], ['accent', '条带 · 它的像']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C(), m = M(), d = dxw();
              // 坐标轴
              p.seg(GX0, GY0, GX1, GY0, { color: c.axis, width: 1, glow: false });
              p.seg(GX0, GY0, GX0, GY1, { color: c.axis, width: 1, glow: false });
              p.seg(GX0, BX, GX1, BX, { color: c.axis, width: 1, glow: false });
              p.seg(BY, GY0, BY, GY1, { color: c.axis, width: 1, glow: false });
              p.label('x', GX1, GY0, { size: 12, math: true, color: c.muted, dy: 10, align: 'right' });
              p.label('y', GX0, GY1, { size: 12, math: true, color: c.muted, dx: -10 });
              if (m.xa < 0 && m.xb > 0) p.label('0', mx(0), GY0, { size: 10, num: true, color: c.muted, align: 'center', dy: 10 });
              p.tex('fx', 'f_X', GX1, BX + 0.2, { size: 14, color: 'blue', ax: 1 });
              p.tex('fy', 'f_Y', 0.03, GY1, { size: 14, color: 'blue', ax: 0 });
              // g 的图像
              const pts = []; let seg = [];
              for (let i = 0; i <= 200; i++) { const x = m.xa + (m.xb - m.xa) * i / 200, yv = m.g(x); if (yv >= m.ya && yv <= m.yb) seg.push([mx(x), my(yv)]); else if (seg.length) { pts.push(seg); seg = []; } }
              if (seg.length) pts.push(seg);
              pts.forEach(s => p.path(s, { color: c.blue, width: 2.4 }));
              // f_X（下方）与 f_Y（左侧，向左长）
              p.path(U.range(161).map(i => { const x = m.xa + (m.xb - m.xa) * i / 160; return [mx(x), BX + hX * phi(x)]; }), { color: c.blue, width: 2 });
              const fyPts = [];
              for (let i = 0; i <= 200; i++) { const yv = m.ya + (m.yb - m.ya) * i / 200; fyPts.push([BY - hY() * Math.min(m.capY, m.fY(yv)), my(yv)]); }
              p.path(fyPts, { color: c.blue, width: 2 });
              // 条带
              const strips = [[x0, x0 + d]];
              if (m.two) strips.push([-x0 - d, -x0]);
              strips.forEach(([a, b], k) => {
                const al = k ? 0.4 : 0.62;
                const poly = [[mx(a), BX]];
                for (let i = 0; i <= 20; i++) { const x = a + (b - a) * i / 20; poly.push([mx(x), BX + hX * phi(x)]); }
                poly.push([mx(b), BX]);
                p.path(poly, { fill: Theme.a('accent', al), stroke: false, close: true });
                [a, b].forEach(x => {
                  const yv = m.g(x);
                  p.seg(mx(x), BX + hX * phi(x), mx(x), my(yv), { color: Theme.a('accent', 0.55), width: 1, dash: [3, 3], glow: false });
                  p.seg(mx(x), my(yv), BY, my(yv), { color: Theme.a('accent', 0.55), width: 1, dash: [3, 3], glow: false });
                });
              });
              const y1 = m.g(x0), y2 = m.g(x0 + d), lo = Math.min(y1, y2), hi = Math.max(y1, y2);
              const poly = [[BY, my(lo)]];
              for (let i = 0; i <= 30; i++) { const yv = lo + (hi - lo) * i / 30; poly.push([BY - hY() * Math.min(m.capY, m.fY(yv)), my(yv)]); }
              poly.push([BY, my(hi)]);
              p.path(poly, { fill: Theme.a('accent', 0.62), stroke: false, close: true });
              p.rect(BY - 0.004, my(lo), 0.008, my(hi) - my(lo), { fill: c.accent, stroke: false });
            },
          });
          p.handle({
            get: () => [mx(x0 + dxw() / 2), BX + 0.02], color: 'accent',
            set: u => { const m = M(), d = dxw(); const x = m.xa + (u - GX0) / (GX1 - GX0) * (m.xb - m.xa) - d / 2; x0 = U.clamp(x, m.two ? 0.05 : m.xa, m.xb - d); upd(); },
            onEnd: () => ctx.award('d6-dens'),
          });
          F.controls.append(W.seg(Object.keys(MODES).map(k => ({ label: MODES[k].label, value: k })), { value: mk, onChange: v => { mk = v; x0 = MODES[v].x0; ctx.award('d6-dens'); upd(); } }));
          F.setCaption('下方是 $X$ 的密度，左侧是 $Y$ 的密度（向左长）。虚线把条带的两端沿 $g$ 送过去。');
          const ro = W.readouts(fig);
          const r1 = W.readout('条带的概率', { parent: ro, color: 'accent' });
          const r2 = W.readout('$f_X(x)$', { parent: ro, color: 'blue' });
          const r3 = W.readout("$|g'(x)|$", { parent: ro });
          const r4 = W.readout('$f_Y(y)$', { parent: ro, color: 'blue' });
          function upd() {
            const m = M(), d = dxw(), xm = x0 + d / 2;
            let pr = PR3.normCdf(x0 + d) - PR3.normCdf(x0);
            if (m.two) pr *= 2;
            r1.set(f3(pr) + (m.two ? '（两条）' : ''));
            r2.set(f3(phi(xm))); r3.set(f3(m.dg(xm))); r4.set(f3(m.fY(m.g(xm))));
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 应用 · 审计：本福特定律 ================= */
      {
        id: 'benford', kind: 'world', tag: '审计', title: '本福特定律',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const B1 = Math.log10(2);
          const gate = { on: false, upd: null };
          U.paras(text, [
            '1881 年，天文学家纽康（Simon Newcomb）注意到：对数表的前几页（查首位是 1、2 的数）比后面的脏得多、磨损得多。1938 年，物理学家本福特（Frank Benford）独立地重新发现了这件事，并用约两万个数（河流面积、人口、物理常数……）检验了它。',
          ]);
          guessThen(text, ctx, {
            id: 'v3.transform.benford',
            label: '在许多"跨越好几个数量级"的真实数据里，**首位数字是 1** 的数大约占多少？',
            min: 0, max: 0.5, step: 0.005, value: 0.111, fmt: v => pct(v, 1), truth: B1,
            after: () => { gate.on = true; if (gate.upd) gate.upd(); },
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '约 $\\log_{10}2\\approx30.1\\%$，几乎是"九分之一"（11.1%）的三倍；首位是 9 的只有 4.6%。' + (Math.abs(v - B1) < 0.04 ? '你猜得很准。' : '') }),
          ]);
          U.paras(text, [
            '它来自一次**换量**：把 $X$ 换成 $\\log_{10}X$ 的小数部分 $V$。首位是 $d$ ⇔ $V$ 落在 $[\\log_{10}d,\\ \\log_{10}(d+1))$。若 $V$ 在 $[0,1)$ 上均匀，这一段的概率就是它的长度。',
          ]);
          W.keybox(text, { title: '本福特定律', tex: 'P(\\text{首位}=d)=\\log_{10}\\!\\Big(1+\\frac1d\\Big),\\qquad d=1,\\dots,9', note: '前提是"在对数刻度上均匀"：数据跨越好几个数量级、又没有人为的上下限。1 到 9999 上均匀的整数就不服从它。' });
          U.paras(text, [
            '右图顶上是一把对数刻度的尺子，金色短线是每个数的 $V$。$2^1,2^2,\\dots$ 的首位数字（精确计算，不是抽样）几乎完美地服从本福特定律。',
            '审计里，人为编造的数字常常首位分布得太"平均"。偏离本福特定律可以帮助筛出值得细查的账目——它只是线索，不是证据。',
          ]);
          let src = 'pow2', N = 300, seed = 1938;
          let P2 = null;
          const pow2 = () => { if (P2) return P2; P2 = []; let x = 1n; for (let k = 1; k <= 1000; k++) { x *= 2n; P2.push(+x.toString()[0]); } return P2; };
          let vals = [];                 // [V, 首位]
          function gen() {
            vals = [];
            if (src === 'pow2') { const d = pow2(); for (let k = 1; k <= N; k++) { const t = k * Math.log10(2); vals.push([t - Math.floor(t), d[k - 1]]); } }
            else {
              const r = PR.rng(seed);
              for (let k = 0; k < N; k++) {
                const X = src === 'logu' ? Math.pow(10, 6 * r()) : 1 + r.int(9999);
                const t = Math.log10(X), V = t - Math.floor(t);
                vals.push([V, Math.min(9, Math.max(1, Math.floor(Math.pow(10, V) + 1e-9)))]);
              }
            }
          }
          const RX = v => 0.5 + 9 * v;      // 尺子：V ∈ [0,1] → x ∈ [0.5, 9.5]
          const F = W.figure(fig, { title: '首位数字', legend: [['blue', '本福特 $\\log_{10}(1+1/d)$'], ['gold', '样本']] });
          const p = new Plot(F.body, {
            xmin: 0.2, xmax: 9.8, ymin: -0.06, ymax: 0.5, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (!gate.on) { p.label('先在左边锁定你的猜测', 5, 0.22, { size: 13, color: c.muted, align: 'center' }); return; }
              // 尺子
              for (let d = 1; d <= 9; d++) {
                const a = RX(Math.log10(d)), b = RX(Math.log10(d + 1));
                p.rect(a, 0.41, b - a, 0.035, { fill: Theme.a('blue', d % 2 ? 0.28 : 0.14), color: Theme.a('blue', 0.6), width: 1, glow: false });
                if (b - a > 0.3) p.label(String(d), (a + b) / 2, 0.4275, { size: 10.5, num: true, color: c.ink, align: 'center' });
              }
              p.label('log₁₀ 刻度上的位置 V', 0.5, 0.475, { size: 10.5, color: c.muted });
              p.px(g => { g.strokeStyle = Theme.a(c.gold, 0.55); g.lineWidth = 1; g.beginPath(); vals.slice(0, 400).forEach(([V]) => { const X = Math.round(p.X(RX(V))) + 0.5; g.moveTo(X, p.Y(0.405)); g.lineTo(X, p.Y(0.38)); }); g.stroke(); });
              // 柱
              const cnt = new Array(10).fill(0); vals.forEach(([, d]) => cnt[d]++);
              const n = vals.length || 1;
              PR.bars(p, { xs: U.range(9).map(i => i + 1), theory: U.range(9).map(i => Math.log10(1 + 1 / (i + 1))), sample: U.range(9).map(i => cnt[i + 1] / n), w: 0.66, highlight: i => i === 0 });
              for (let d = 1; d <= 9; d++) p.label(String(d), d, -0.03, { size: 11, num: true, color: c.muted, align: 'center' });
            },
          });
          const sl = W.slider({ label: '$N$', min: 10, max: 1000, step: 10, value: N, fmt: v => String(v), onInput: v => { N = v; gen(); upd(); } });
          F.controls.append(W.seg([{ label: '$2^1,\\dots,2^N$', value: 'pow2' }, { label: '$10^{6U}$', value: 'logu' }, { label: '1–9999 均匀', value: 'unif' }], { value: src, onChange: v => { src = v; seed = v === 'pow2' ? seed : PR.seed(); gen(); upd(); } }), sl);
          F.setCaption('换成"1–9999 上均匀的整数"：尺子上的金线不再均匀，首位数字几乎各占九分之一。');
          const ro = W.readouts(fig);
          const r1 = W.readout('首位是 1（样本）', { parent: ro, color: 'gold' });
          const r2 = W.readout('本福特：$\\log_{10}2$', { parent: ro, color: 'blue' });
          function upd() {
            const k = vals.filter(v => v[1] === 1).length;
            r1.set(gate.on ? k + ' / ' + vals.length + ' = ' + pct(k / (vals.length || 1), 1) : '?');
            r2.set(gate.on ? pct(B1, 1) : '?');
            p.request();
          }
          gate.upd = upd;
          gen(); upd();
        },
      },

      /* ================= 6 应用 · 经济学：收入为什么右偏 ================= */
      {
        id: 'lognormal', kind: 'world', tag: '经济学', title: '收入为什么右偏',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '收入、公司规模、城市人口……这些量的分布往往**右偏**：大多数挤在左边，一条长尾巴伸向右边。一个简单的解释：它们是许多**乘法**因素累积的结果。',
            '示意模型：一份收入每年乘上一个随机的增长因子 $1+r$（$r$ 在 $-10\\%$ 到 $+20\\%$ 之间均匀，各年独立）。$n$ 年后 $X=\\prod_{i=1}^n(1+r_i)$（起点记作 1）。',
            '取对数，乘积变成和：$\\ln X=\\sum\\ln(1+r_i)$。许多独立小量之和近似正态（第五章；卷五证明），所以 $\\ln X$ 近似正态，$X=e^{\\ln X}$ 就近似**对数正态**——它的密度由密度变换公式得到：$f_X(x)=f_{\\ln X}(\\ln x)/x$。',
            '右偏的后果：少数很大的值把平均数拉高，**平均数大于中位数**。把 $n$ 拉大看读数；再切到对数刻度，钟形就回来了。',
          ]);
          // ln(1+r) 的均值与方差（r ~ U[-0.1, 0.2]），辛普森积分
          const m1 = (() => { let s = 0, s2 = 0; const K = 400; for (let i = 0; i <= K; i++) { const rr = -0.1 + 0.3 * i / K, w = (i === 0 || i === K) ? 1 : i % 2 ? 4 : 2, l = Math.log(1 + rr); s += w * l; s2 += w * l * l; } s /= 3 * K; s2 /= 3 * K; return [s, Math.sqrt(s2 - s * s)]; })();
          let n = 20, logScale = false, seed = 7, xs = [];
          const NP = 4000;
          const hist = Hist(0, 1, 36);
          function gen() {
            const r = PR.rng(seed); xs = [];
            for (let k = 0; k < NP; k++) { let x = 1; for (let i = 0; i < n; i++) x *= 0.9 + 0.3 * r(); xs.push(x); }
            view();
          }
          const mu = () => n * m1[0], sd = () => Math.sqrt(n) * m1[1];
          function view() {
            const a = logScale ? mu() - 3.6 * sd() : 0, b = logScale ? mu() + 3.6 * sd() : Math.exp(mu() + 2.6 * sd());
            hist.reset(a, b);
            xs.forEach(x => hist.add(logScale ? Math.log(x) : x));
            const top = logScale ? 0.46 / sd() : 1.25 * phi(-sd()) / (sd() * Math.exp(mu() - sd() * sd()));
            p.setView(a, b, 0, top);
          }
          const F = W.figure(fig, { title: '$n$ 年后的收入（示意，起点 = 1）', legend: [['gold', '4000 个模拟'], ['blue', '对数正态 / 正态'], ['violet', '平均数'], ['accent', '中位数']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 3, ymin: 0, ymax: 1, height: 270, axes: true, grid: false, xlabel: '', ylabel: '', yfmt: () => '',
            draw(p) {
              const c = C();
              hist.draw(p);
              if (logScale) PR3.density(p, t => PR3.normPdf(t, mu(), sd()), { fill: false });
              else PR3.density(p, x => (x > 0 ? PR3.normPdf(Math.log(x), mu(), sd()) / x : 0), { fill: false, lineFrom: 1e-3 });
              const s = xs.slice().sort((a, b) => a - b), med = s[NP >> 1], avg = xs.reduce((a, b) => a + b, 0) / NP;
              const T = v => (logScale ? Math.log(v) : v);
              p.vline(T(avg), { color: c.violet, width: 1.6, dash: [6, 4] });
              p.vline(T(med), { color: c.accent, width: 1.6, dash: [6, 4] });
            },
          });
          F.controls.append(
            W.slider({ label: '年数 $n$', min: 1, max: 40, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; gen(); upd(); } }),
            W.seg([{ label: '原刻度', value: false }, { label: '对数刻度', value: true }], { value: logScale, onChange: v => { logScale = v; view(); upd(); } }),
          );
          const ro = W.readouts(fig);
          const r1 = W.readout('中位数', { parent: ro, color: 'accent' });
          const r2 = W.readout('平均数', { parent: ro, color: 'violet' });
          const r3 = W.readout('高于平均的人', { parent: ro, color: 'gold' });
          function upd() {
            const s = xs.slice().sort((a, b) => a - b), med = s[NP >> 1], avg = xs.reduce((a, b) => a + b, 0) / NP;
            r1.set(U.fmt(med, 2)); r2.set(U.fmt(avg, 2)); r3.set(pct(xs.filter(x => x > avg).length / NP, 0));
            p.request();
          }
          gen(); upd();
        },
      },

      /* ================= 7 应用 · 声学：分贝 ================= */
      {
        id: 'decibel', kind: 'world', tag: '声学', title: '分贝',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const I0 = 1e-12, LA = 40, LB = 80, IA = I0 * 1e4, IB = I0 * 1e8;
          const pBelow70 = { db: (70 - LA) / (LB - LA), int: (I0 * 1e7 - IA) / (IB - IA) };
          U.paras(text, [
            '人耳对声音的感觉大致按**倍数**走：声强变成 10 倍，听起来只像"高了一档"。所以声音的大小用对数来量：声强级 $L=10\\log_{10}(I/I_0)$ 分贝，$I_0=10^{-12}\\ \\text{W/m}^2$。',
            '"在 40 到 80 分贝之间随机取一个音量"和"在对应的声强 $10^{-8}$ 到 $10^{-4}\\ \\text{W/m}^2$ 之间随机取"，是两个完全不同的分布。',
            '分贝均匀时，声强 $I=I_0\\,10^{L/10}$ 的密度按密度变换公式 $\\propto 1/I$：绝大多数取值挤在很小的声强那一端。',
            '反过来，声强均匀时，分贝挤在高的那一端：低于 70 分贝的概率只有 $\\frac{10^{-5}-10^{-8}}{10^{-4}-10^{-8}}\\approx' + PR.pctTex(pBelow70.int, 1) + '$。',
            '所以"随机选一个音量"这句话，不说清在哪把尺子上均匀，就没有意义——卷二第三章伯特兰的弦，是同一个教训。',
          ]);
          let mode = 'db', seed = 80, us = [];
          const gen = () => { const r = PR.rng(seed); us = U.range(1500).map(() => r()); };
          // 两把尺子都画成 [0,1]：s = 分贝的位置，t = 声强的位置
          const sToI = s => IA * Math.pow(10, 4 * s), tFromI = I => (I - IA) / (IB - IA);
          const sFromT = t => Math.log10((IA + t * (IB - IA)) / IA) / 4;
          const pair = u => (mode === 'db' ? [u, tFromI(sToI(u))] : [sFromT(u), u]);
          const LN = Math.log(1e4);
          const densS = s => (mode === 'db' ? 1 : sToI(s) * LN / (IB - IA));
          const densT = t => (mode === 'int' ? 1 : (IB - IA) / ((IA + t * (IB - IA)) * LN));
          const TOP = 0.66, BOT = 0.34, HS = 0.09;
          const F = W.figure(fig, { title: '同一批声音，两把尺子', legend: [['gold', '样本'], ['blue', '密度'], ['accent', '低于 70 dB']] });
          const p = new Plot(F.body, {
            xmin: -0.06, xmax: 1.06, ymin: 0, ymax: 1, height: 310, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.seg(0, TOP, 1, TOP, { color: c.axis, width: 1.2, glow: false });
              p.seg(0, BOT, 1, BOT, { color: c.axis, width: 1.2, glow: false });
              for (let L = 40; L <= 80; L += 10) p.label(String(L), (L - 40) / 40, TOP, { size: 10.5, num: true, color: c.muted, align: 'center', dy: 11 });
              p.label('分贝 L', 1.05, TOP, { size: 11, color: c.muted, align: 'right', dy: -11 });
              for (let k = 0; k <= 4; k++) p.label(String(k * 2.5), k / 4, BOT, { size: 10.5, num: true, color: c.muted, align: 'center', dy: -11 });
              p.label('声强 I（×10⁻⁵ W/m²）', 1.05, BOT, { size: 11, color: c.muted, align: 'right', dy: 13 });
              // 70 dB
              const s70 = 0.75, t70 = tFromI(1e-5);
              p.rect(0, TOP - 0.008, s70, 0.016, { fill: Theme.a('accent', 0.5), stroke: false });
              p.rect(0, BOT - 0.008, t70, 0.016, { fill: Theme.a('accent', 0.5), stroke: false });
              // 连线（前 60 个）
              us.slice(0, 60).forEach(u => { const [s, t] = pair(u); p.seg(s, TOP - 0.01, t, BOT + 0.01, { color: Theme.a(c.gold, 0.35), width: 1, glow: false }); });
              // 直方图：上面向上、下面向下
              const NB = 25, cs = new Array(NB).fill(0), ct = new Array(NB).fill(0);
              us.forEach(u => { const [s, t] = pair(u); cs[Math.min(NB - 1, Math.floor(s * NB))]++; ct[Math.min(NB - 1, Math.floor(t * NB))]++; });
              const n = us.length;
              for (let i = 0; i < NB; i++) {
                const hs = Math.min(3.5, cs[i] / n * NB) * HS, ht = Math.min(3.5, ct[i] / n * NB) * HS;
                if (hs > 0) p.rect(i / NB, TOP + 0.02, 0.94 / NB, hs, { fill: Theme.a(c.gold, 0.7), stroke: false });
                if (ht > 0) p.rect(i / NB, BOT - 0.02 - ht, 0.94 / NB, ht, { fill: Theme.a(c.gold, 0.7), stroke: false });
              }
              p.path(U.range(201).map(i => { const s = i / 200; return [s, TOP + 0.02 + Math.min(3.5, densS(s)) * HS]; }), { color: c.blue, width: 2 });
              p.path(U.range(401).map(i => { const t = i / 400; return [t, BOT - 0.02 - Math.min(3.5, densT(t)) * HS]; }), { color: c.blue, width: 2 });
              p.label(mode === 'db' ? '在这把尺子上均匀' : '', 0.5, 0.98, { size: 11, color: c.blue, align: 'center' });
              p.label(mode === 'int' ? '在这把尺子上均匀' : '', 0.5, 0.02, { size: 11, color: c.blue, align: 'center' });
            },
          });
          F.controls.append(
            W.seg([{ label: '分贝均匀', value: 'db' }, { label: '声强均匀', value: 'int' }], { value: mode, onChange: v => { mode = v; upd(); } }),
            W.btn('换一批', () => { seed = PR.seed(); gen(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }),
          );
          F.setCaption('上：分贝；下：声强（线性刻度）。金线把每个样本的两种读法连起来。');
          const ro = W.readouts(fig);
          const r1 = W.readout('低于 70 dB（理论）', { parent: ro, color: 'accent' });
          const r2 = W.readout('低于 70 dB（样本）', { parent: ro, color: 'gold' });
          function upd() { r1.set(pct(pBelow70[mode], 1)); r2.set(pct(us.filter(u => pair(u)[0] < 0.75).length / us.length, 1)); p.request(); }
          gen(); upd();
        },
      },

      /* ================= 8 应用 · 能源：风速的立方 ================= */
      {
        id: 'wind', kind: 'world', tag: '能源', title: '风速的立方',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const CS = 7;
          U.paras(text, [
            '风力机从风里拿到的功率与风速的**立方**成正比：$P=\\tfrac12\\rho A v^3$（再乘上风机的效率）。风速时时在变，常用**韦布尔分布**描述（示意参数：尺度 $c=7$ m/s，形状 $k$ 可调；$k=2$ 是常见的取值）。',
            '风速的样本怎么造？还是逆变换：$v=c\\,(-\\ln U)^{1/k}$。功率是 $v$ 的函数，它的密度由密度变换得到：$f_P(p)=f_v(v)\\cdot\\frac{1}{3v^2}$，$v=p^{1/3}$。',
            '功率的分布比风速的偏得多：大部分时间功率很小，少数大风时段贡献了大部分电量。',
            '所以"拿平均风速算功率"会严重低估。右图读数比较两个数：平均风速的立方，与风速立方的平均。$k=2$ 时后者约是前者的 ' + U.fmt(gamma(2.5) / Math.pow(gamma(1.5), 3), 2) + ' 倍。',
            '（示意：真实风机在额定风速以上会限制功率，大风时还会停机。）',
          ]);
          let k = 2, show = 'v', seed = 11, vs = [];
          const fv = v => (v <= 0 ? 0 : (k / CS) * Math.pow(v / CS, k - 1) * Math.exp(-Math.pow(v / CS, k)));
          // q = (v/c)^3：以 v = 7 m/s 时的功率为 1
          const fq = q => (q <= 0 ? 0 : fv(CS * Math.cbrt(q)) * CS / (3 * Math.pow(q, 2 / 3)));
          const gen = () => { const r = PR.rng(seed); vs = U.range(3000).map(() => CS * Math.pow(-Math.log(1 - r()), 1 / k)); };
          const hist = Hist(0, 25, 40);
          const meanV = () => CS * gamma(1 + 1 / k), meanQ = () => gamma(1 + 3 / k);
          const F = W.figure(fig, { title: '风速与功率的分布（示意）', legend: [['gold', '逆变换抽样'], ['blue', '密度'], ['violet', '立方的平均'], ['accent', '平均的立方']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 25, ymin: 0, ymax: 0.16, height: 260, axes: true, grid: false, xlabel: '', ylabel: '', yfmt: () => '',
            draw(p) {
              const c = C();
              hist.draw(p, { cap: p.v.ymax * 0.98 });
              if (show === 'v') {
                PR3.density(p, fv, { fill: false });
                p.vline(meanV(), { color: c.accent, width: 1.6, dash: [6, 4] });
                p.label('平均风速', meanV(), p.v.ymax * 0.92, { size: 11, color: c.accent, dx: 6 });
              } else {
                PR3.density(p, q => Math.min(p.v.ymax * 0.98, fq(q)), { fill: false, lineFrom: 1e-3 });
                const a = Math.pow(meanV() / CS, 3), b = meanQ();
                p.vline(a, { color: c.accent, width: 1.6, dash: [6, 4] });
                p.vline(b, { color: c.violet, width: 1.6, dash: [6, 4] });
                p.label('(平均风速)³', a, p.v.ymax * 0.92, { size: 11, color: c.accent, align: 'right', dx: -6 });
                p.label('平均(风速³)', b, p.v.ymax * 0.8, { size: 11, color: c.violet, dx: 6 });
              }
            },
          });
          function view() {
            hist.reset(0, show === 'v' ? 22 : 6);
            vs.forEach(v => hist.add(show === 'v' ? v : Math.pow(v / CS, 3)));
            if (show === 'v') { let m = 0; for (let v = 0.1; v < 22; v += 0.1) m = Math.max(m, fv(v)); p.setView(0, 22, 0, m * 1.3); }
            else p.setView(0, 6, 0, 1.6);
          }
          F.controls.append(
            W.slider({ label: '形状 $k$', min: 1.4, max: 3.6, step: 0.1, value: k, onInput: v => { k = v; gen(); view(); upd(); } }),
            W.seg([{ label: '风速 $v$（m/s）', value: 'v' }, { label: '功率（7 m/s 时 = 1）', value: 'q' }], { value: show, onChange: v => { show = v; view(); upd(); } }),
          );
          F.setCaption('$k$ 越小，风越"阵"：偶尔的大风越多，立方的平均就越比平均的立方大。');
          const ro = W.readouts(fig);
          const r2 = W.readout('按平均风速算的功率', { parent: ro, color: 'accent' });
          const r3 = W.readout('平均功率', { parent: ro, color: 'violet' });
          const r4 = W.readout('倍数', { parent: ro });
          function upd() {
            const a = Math.pow(meanV() / CS, 3), b = meanQ();
            r2.set(f2(a) + '（' + U.fmt(meanV(), 1) + ' m/s）'); r3.set(f2(b)); r4.set(U.fmt(b / a, 2) + ' 倍');
            p.request();
          }
          gen(); view(); upd();
        },
      },

      /* ================= 9 讲解：卷积 ================= */
      {
        id: 'conv', kind: 'lesson', title: '卷积：和的分布',
        render(body, ctx) {
          /* ---- 第一节：两颗骰子 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '两个独立的随机量相加，和的分布是什么？不能把两张分布表直接相加，要把所有"凑成同一个和"的组合都找出来。' });
          U.paras(s1.text, [
            '两颗骰子，$S=X+Y$。"$S=s$" 在 $6\\times6$ 的格子里是一条斜线。',
            '斜线上每一格的概率是 $P(X=k)\\,P(Y=s-k)$（独立才能相乘），把它们加起来：',
          ]);
          W.keybox(s1.text, {
            title: '卷积（离散）',
            tex: 'P(X+Y=s)=\\sum_k P(X=k)\\,P(Y=s-k)',
            note: '和的分布叫 $X$ 与 $Y$ 的分布的**卷积**，记作 $p_X*p_Y$。斜线先变长、再变短，两颗均匀的骰子就卷出一个三角形。',
          });
          U.paras(s1.text, ['拖滑块选 $s$，看{a|斜线}怎样扫过格子；右边的柱高就是斜线上的格数 ÷ 36。']);
          let s = 7;
          const BX = x => 8 + (x - 2) * 1.05;
          const F1 = W.figure(s1.fig, { title: '斜线上的格子 → 柱', legend: [['accent', '$X+Y=s$'], ['blue', '$P(X+Y=s)$']] });
          const p1 = new Plot(F1.body, {
            xmin: -0.2, xmax: 19.3, ymin: -0.9, ymax: 7.3, height: 270, equal: true, axes: false, grid: false,
            draw(p) {
              const c = C();
              PR.grid36(p, { mark: (i, j) => (i + j === s ? c.accent : null), text: (i, j) => String(i + j) });
              p.label('X', 3.5, -0.45, { size: 12, math: true, color: c.muted, align: 'center' });
              p.label('Y', -0.15, 3.5, { size: 12, math: true, color: c.muted, align: 'center' });
              for (let t = 2; t <= 12; t++) {
                const h = ways2(t) * 0.95, hl = t === s;
                p.rect(BX(t) - 0.38, 0.55, 0.76, h, { fill: Theme.a(hl ? 'accent' : 'blue', hl ? 0.7 : 0.22), color: hl ? c.accent : c.blue, width: 1.4, glow: false });
                p.label(String(t), BX(t), 0.25, { size: 10.5, num: true, color: hl ? c.accent : c.muted, align: 'center' });
              }
              p.label(ways2(s) + '/36', BX(s), 0.55 + ways2(s) * 0.95, { size: 11, mono: true, color: c.accent, align: 'center', dy: -10 });
            },
          });
          F1.controls.append(W.slider({ label: '$s$', min: 2, max: 12, step: 1, value: s, fmt: v => String(v), onInput: v => { s = v; ctx.award('d6-conv'); upd1(); } }));
          const ro1 = W.readouts(s1.fig);
          const q1 = W.readout('斜线上的格子', { parent: ro1, color: 'accent' });
          const q2 = W.readout('$P(X+Y=s)$', { parent: ro1, color: 'blue' });
          function upd1() { q1.set(ways2(s) + ' 格'); q2.set(tx(PR.texFrac(ways2(s), 36)) + '　≈ ' + f3(ways2(s) / 36)); p1.request(); }
          upd1();

          /* ---- 第二节：连续卷积 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '连续的情形，求和换成积分（回看《瞬息》卷二：积分是无穷多细条的和）：',
            '$$\\cE{f_{X+Y}(s)}=\\int \\cP{f_X(t)}\\,\\cB{f_Y(s-t)}\\,dt.$$',
            '读法：把 $f_Y$ **翻过来**、平移到 $s$，与 $f_X$ 相乘；乘积曲线下的{a|面积}，就是和的密度在 $s$ 处的高度。',
            '两个 $[0,1]$ 上均匀的数相加：重叠部分先变长、再变短，卷出一个三角形——和两颗骰子一样，只是没有台阶。换成"均匀 + 指数"，三角形的右边拖出一条指数的尾巴。',
          ]);
          let mode = 'uu', sv = 0.6, playing = false;
          const fX = t => (t >= 0 && t <= 1 ? 1 : 0);
          const fY = t => (mode === 'uu' ? fX(t) : t >= 0 ? 2 * Math.exp(-2 * t) : 0);
          const conv = x => (mode === 'uu' ? (x <= 0 ? 0 : x <= 1 ? x : x <= 2 ? 2 - x : 0) : (x <= 0 ? 0 : x <= 1 ? 1 - Math.exp(-2 * x) : Math.exp(-2 * (x - 1)) - Math.exp(-2 * x)));
          const F2 = W.figure(s2.fig, { title: '翻过来、平移、相乘、求面积', legend: [['blue', '$f_X$'], ['green', '$f_Y(s-t)$'], ['accent', '乘积的面积'], ['violet', '$f_{X+Y}$']] });
          const p2 = new Plot(F2.body, {
            xmin: -1.3, xmax: 3.3, ymin: -0.12, ymax: 1.35, height: 270, axes: true, grid: false, xstep: 1, ystep: 0.5, xlabel: 't', ylabel: '',
            draw(p) {
              const c = C();
              const lo = Math.max(0, mode === 'uu' ? sv - 1 : -10), hi = Math.min(1, sv);
              if (hi > lo) p.shade(t => fX(t) * fY(sv - t), lo, hi, { fill: Theme.a('accent', 0.5) });
              p.fn(fX, { color: c.blue, width: 2.2 });
              p.fn(t => fY(sv - t), { color: c.green, width: 2 });
              p.fn(conv, { from: p.v.xmin, to: sv, color: c.violet, width: 2.6 });
              p.vline(sv, { color: Theme.a('green', 0.6), width: 1 });
              p.dot(sv, conv(sv), { r: 5, color: c.violet });
              p.label('s', sv, -0.07, { size: 12, math: true, color: c.green, align: 'center' });
            },
          });
          const playBtn = W.playBtn(on => { playing = on; if (on && sv >= 2.9) sv = -0.8; });
          F2.controls.append(
            W.seg([{ label: '均匀 + 均匀', value: 'uu' }, { label: '均匀 + 指数', value: 'ue' }], { value: mode, onChange: v => { mode = v; p2.setView(-1.3, 3.3, -0.12, v === 'uu' ? 1.35 : 2.25); upd2(); } }),
            playBtn,
          );
          const sl = W.slider({ label: '$s$', min: -0.8, max: 3, step: 0.01, value: sv, onInput: v => { sv = v; ctx.award('d6-conv'); upd2(); } });
          F2.controls.append(sl);
          const ro2 = W.readouts(s2.fig);
          const q3 = W.readout('$s$', { parent: ro2, color: 'green' });
          const q4 = W.readout('$f_{X+Y}(s)$ = 面积', { parent: ro2, color: 'violet' });
          function upd2() { q3.set(f2(sv)); q4.set(f3(conv(sv))); p2.request(); }
          U.loop(dt => { if (!playing) return; sv += dt * 0.45; if (sv > 3) { sv = 3; playing = false; playBtn.playing = false; } sl.value = sv; upd2(); });
          upd2();
        },
      },

      /* ================= 10 应用 · 桌游：《卡坦岛》的 7 ================= */
      {
        id: 'catan', kind: 'world', tag: '桌游', title: '《卡坦岛》的 7',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const PRE = { a: [6, 8, 5], b: [6, 9, 4], c: [2, 3, 12], d: [10, 11, 4] };
          U.paras(text, [
            '在桌游《卡坦岛》里，每回合掷两颗骰子，点数和决定哪些地块产出资源；掷出 7 时谁都不产出，**强盗**出动。',
            '点数和是两颗骰子的卷积：7 的概率是 $6/36=1/6$，是最常见的点数，所以强盗是游戏里最常见的"事件"。数字片上印的小圆点数（右图柱下），就是凑成这个点数的方法数：6 和 8 各 5 个点，2 和 12 各 1 个；7 没有数字片。',
            '一个路口挨着三块地。每回合它产出资源的概率，是三个点数的概率之和（同一回合只掷出一个和，这三件事互斥）。',
            '比如挨着 6、8、5：$\\frac{5+5+4}{36}=\\frac{14}{36}\\approx39\\%$；挨着 2、3、12：只有 $\\frac{1+2+1}{36}\\approx11\\%$。开局抢 6 和 8 的位置，道理就在这条三角形里。',
          ]);
          let pre = 'a', cnt = new Array(13).fill(0), n = 0, seed = 1995, r = PR.rng(seed);
          const F = W.figure(fig, { title: '两颗骰子的点数和', legend: [['blue', '理论'], ['gold', '频率'], ['green', '路口']] });
          const p = new Plot(F.body, {
            xmin: 1.2, xmax: 12.8, ymin: -0.05, ymax: 0.215, height: 260, axes: false, grid: false,
            draw(p) {
              const c = C(), sel = PRE[pre];
              PR.bars(p, { xs: U.range(11).map(i => i + 2), theory: U.range(11).map(i => ways2(i + 2) / 36), sample: n ? U.range(11).map(i => cnt[i + 2] / n) : null, w: 0.7, highlight: i => i === 5 });
              sel.forEach(t => p.rect(t - 0.42, 0, 0.84, ways2(t) / 36 + 0.006, { color: c.green, width: 2.2, glow: false }));
              for (let t = 2; t <= 12; t++) {
                p.label(String(t), t, -0.016, { size: 11, num: true, color: t === 7 ? c.accent : (t === 6 || t === 8) ? c.accent : c.muted, align: 'center' });
                const w = ways2(t);
                if (t !== 7) for (let k = 0; k < w; k++) p.dot(t + (k - (w - 1) / 2) * 0.13, -0.036, { r: 1.8, color: c.ink2, ring: 0, glow: false });
              }
              p.label('强盗', 7, ways2(7) / 36, { size: 11, color: c.accent, align: 'center', dy: -11 });
            },
          });
          const roll = () => { const t = 2 + r.int(6) + r.int(6); cnt[t]++; n++; };
          F.controls.append(W.seg([{ label: '6·8·5', value: 'a' }, { label: '6·9·4', value: 'b' }, { label: '2·3·12', value: 'c' }, { label: '10·11·4', value: 'd' }], { value: pre, onChange: v => { pre = v; upd(); } }));
          PR.simPanel(F.controls, { steps: [1, 100, 1000], onStep: k => runSim(k, roll, upd), onReset: () => { cnt.fill(0); n = 0; seed = PR.seed(); r = PR.rng(seed); upd(); } });
          const ro = W.readouts(fig);
          const r2 = W.readout('掷出 7 的频率', { parent: ro, color: 'accent' });
          const r3 = W.readout('路口每回合产出（理论）', { parent: ro, color: 'green' });
          const r4 = W.readout('路口产出（已掷的频率）', { parent: ro, color: 'gold' });
          function upd() {
            const sel = PRE[pre], th = sel.reduce((a, t) => a + ways2(t), 0);
            r2.set(n ? pct(cnt[7] / n, 1) + '（' + PR.big(n) + ' 次）' : '—');
            r3.set(tx(PR.texFrac(th, 36)) + ' ≈ ' + pct(th / 36, 0)); r4.set(n ? pct(sel.reduce((a, t) => a + cnt[t], 0) / n, 1) : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 趣题：换一种编号的骰子 ================= */
      {
        id: 'sicherman', kind: 'puzzle', title: '换一种编号的骰子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const PAIRS = { std: { A: [1, 2, 3, 4, 5, 6], B: [1, 2, 3, 4, 5, 6] }, sic: { A: [1, 2, 2, 3, 3, 4], B: [1, 3, 4, 5, 6, 8] } };
          let pair = 'sic', s = 7, answered = false;
          U.paras(text, [
            '两颗六面骰子，每面写一个正整数。一颗写 1、2、2、3、3、4，另一颗写 1、3、4、5、6、8。',
            '它们看上去毫无章法。掷这两颗骰子，**点数和**的分布会是什么样？',
          ]);
          W.quiz(text, {
            q: '与两颗普通骰子相比，这对骰子点数和的分布：',
            options: ['一模一样', '7 更常见', '7 更少见', '更集中在中间'], answer: 0, cols: 2,
            explain: '和的 36 种组合一个个数下来，每个和出现的次数都与普通骰子相同。右图已经亮出来了。',
            onResult: () => { answered = true; p.request(); upd(); more(ctx, text, after()); },
          });
          const after = () => [
            P('这对骰子叫**西歇尔曼骰子**，以发现者乔治·西歇尔曼（George Sicherman）命名；马丁·加德纳 1978 年 2 月在《科学美国人》的"数学游戏"专栏里介绍了它。'),
            P('为什么会这样？把一颗骰子写成多项式：普通骰子是 $x+x^2+\\dots+x^6$，"$x^k$ 的系数"是点数 $k$ 出现的面数。**两颗骰子的和的分布，就是两个多项式的乘积**——多项式乘法正是卷积。'),
            P('$x+x^2+\\dots+x^6=x(1+x)(1+x+x^2)(1-x+x^2)$。两颗普通骰子的乘积里，每个因子各出现两次；把两个 $(1-x+x^2)$ 都分给第二颗：$x(1+x)(1+x+x^2)=x+2x^2+2x^3+x^4$，$x(1+x)(1+x+x^2)(1-x+x^2)^2=x+x^3+x^4+x^5+x^6+x^8$。'),
            P('每颗骰子要有 6 面（代入 $x=1$ 得 6）、面上是正整数，于是每颗都必须分到 $x$、$(1+x)$、$(1+x+x^2)$ 各一个，只有 $(1-x+x^2)$ 的两个因子能自由分配：一颗一个是普通骰子，两个都给一颗就是西歇尔曼骰子。**再没有第三种。**'),
          ];
          const F = W.figure(fig, { title: '36 种组合', legend: [['accent', '和为 $s$'], ['blue', '每个和的格数']] });
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 20, ymin: -0.9, ymax: 7.3, height: 270, equal: true, axes: false, grid: false,
            draw(p) {
              const c = C(), P2 = PAIRS[pair], show = answered || pair === 'std';
              const cnt = {};
              for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
                const t = P2.A[i] + P2.B[j]; cnt[t] = (cnt[t] || 0) + 1;
                const hl = show && t === s;
                p.rect(j + 0.55, i + 0.55, 0.9, 0.9, { fill: hl ? Theme.a('accent', 0.55) : Theme.a('ink2', 0.06), color: hl ? c.accent : Theme.a('ink2', 0.25), width: hl ? 1.6 : 1, glow: false });
                p.label(show ? String(t) : '?', j + 1, i + 1, { size: 11, mono: true, align: 'center', color: c.ink });
              }
              for (let i = 0; i < 6; i++) {
                p.label(String(P2.A[i]), 0.15, i + 1, { size: 12, num: true, align: 'center', color: c.accent });
                p.label(String(P2.B[i]), i + 1, 0.15, { size: 12, num: true, align: 'center', color: c.green });
              }
              for (let t = 2; t <= 12; t++) {
                const x = 8.4 + (t - 2) * 1.05, h = show ? (cnt[t] || 0) * 0.95 : 0;
                p.rect(x - 0.38, 0.55, 0.76, ways2(t) * 0.95, { color: Theme.a('blue', 0.7), width: 1.2, dash: [3, 3], glow: false });
                if (h > 0) p.rect(x - 0.38, 0.55, 0.76, h, { fill: Theme.a(t === s ? 'accent' : 'blue', t === s ? 0.7 : 0.3), stroke: false });
                p.label(String(t), x, 0.25, { size: 10.5, num: true, color: c.muted, align: 'center' });
              }
              if (!show) p.label('先答左边的题', 13.65, 3.6, { size: 12, color: c.muted, align: 'center' });
            },
          });
          F.controls.append(
            W.seg([{ label: '西歇尔曼骰子', value: 'sic' }, { label: '普通骰子', value: 'std' }], { value: pair, onChange: v => { pair = v; upd(); } }),
            W.slider({ label: '$s$', min: 2, max: 12, step: 1, value: s, fmt: v => String(v), onInput: v => { s = v; upd(); } }),
          );
          F.setCaption('行是第一颗（朱），列是第二颗（绿）。虚线是普通骰子的柱。');
          const ro = W.readouts(fig);
          const r1 = W.readout('和为 $s$ 的格数', { parent: ro, color: 'accent' });
          function upd() {
            const P2 = PAIRS[pair]; let k = 0;
            P2.A.forEach(a => P2.B.forEach(b => { if (a + b === s) k++; }));
            r1.set(answered || pair === 'std' ? k + ' / 36' : '?'); p.request();
          }
          upd();
        },
      },

      /* ================= 12 悖论：三颗骰子，9 和 10 ================= */
      {
        id: 'dice3', kind: 'paradox', title: '三颗骰子，9 和 10',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          let n = 2, s = 10;
          const dist = m => { let d = [1]; for (let i = 0; i < m; i++) d = convolve(d, DIE); return d; };
          U.paras(text, [
            '卷一第一章的老问题：掷三颗骰子，9 和 10 都恰好有 6 种"凑法"——',
            '9 = 1+2+6 = 1+3+5 = 1+4+4 = 2+2+5 = 2+3+4 = 3+3+3；10 = 1+3+6 = 1+4+5 = 2+2+6 = 2+3+5 = 2+4+4 = 3+3+4。',
          ]);
          W.quiz(text, {
            q: '掷三颗骰子，点数和是 9 与是 10，哪个更常见？',
            options: ['9', '10', '一样常见'], answer: 1, cols: 3,
            explain: '10 更常见：$27/216$ 对 $25/216$。',
            wrongExplain: '是 10：$27/216$ 对 $25/216$。凑法一样多，概率却不一样。',
            onResult: () => { n = 3; sl.value = 3; upd(); more(ctx, text, after()); },
          });
          const after = () => [
            P('卷一用数有序三元组回答过：凑法是**无序**的，可 3+3+3 只对应 1 个有序结果，1+2+6 却对应 6 个。这次换一种办法：**卷积**。'),
            P('一颗骰子的分布与自己卷一次，得到两颗的三角形；三角形再卷一颗骰子，就得到三颗的整张分布表：$P_3(s)=\\sum_{k=1}^6P_2(s-k)\\cdot\\tfrac16$。右图把 $P_3(10)$ 拆成 6 段，每段来自一个 $k$。'),
            P('卷积自动数对了有序结果，一次算出所有的点数——不用再一个个列凑法。'),
          ];
          const F = W.figure(fig, { title: '$n$ 颗骰子的点数和', legend: [['blue', '$P_n(s)$'], ['accent', '拆成 $P_{n-1}(s-k)/6$']] });
          const p = new Plot(F.body, {
            xmin: 0.5, xmax: 13, ymin: -0.025, ymax: 0.2, height: 260, axes: false, grid: false,
            draw(p) {
              const c = C(), d = dist(n), prev = dist(n - 1), lo = n, hi = 6 * n;
              const bw = Math.min(0.8, 0.85 * (p.v.xmax - p.v.xmin) / (hi - lo + 2));
              for (let t = lo; t <= hi; t++) {
                const hl = t === s && n >= 2;
                if (hl) {
                  let y0 = 0;
                  for (let k = 1; k <= 6; k++) { const h = (prev[t - k] || 0) / 6; if (h > 0) { p.rect(t - bw / 2, y0, bw, h, { fill: Theme.a('accent', k % 2 ? 0.75 : 0.4), stroke: false }); y0 += h; } }
                  p.rect(t - bw / 2, 0, bw, d[t], { color: c.accent, width: 1.6, glow: false });
                } else p.rect(t - bw / 2, 0, bw, d[t], { fill: Theme.a('blue', 0.25), color: c.blue, width: 1.2, glow: false });
                if (hi - lo <= 16 || t % 2 === 0) p.label(String(t), t, -0.012, { size: 10, num: true, color: t === s ? c.accent : c.muted, align: 'center' });
              }
            },
          });
          const sl = W.slider({ label: '骰子数 $n$', min: 1, max: 6, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; s = U.clamp(s, n, 6 * n); sl2.value = s; upd(); } });
          const sl2 = W.slider({ label: '$s$', min: 1, max: 36, step: 1, value: s, fmt: v => String(v), onInput: v => { s = U.clamp(v, n, 6 * n); upd(); } });
          F.controls.append(sl, sl2);
          const ro = W.readouts(fig);
          const r1 = W.readout('$P_n(s)$', { parent: ro, color: 'accent' });
          const r2 = W.readout('三颗：9 与 10', { parent: ro, color: 'blue', value: '25/216 对 27/216' });
          function upd() {
            const d = dist(n), lo = n, hi = 6 * n, top = Math.max(...d);
            p.setView(lo - 1, hi + 1, -0.13 * top, top * 1.12);
            r1.set(PR.big(Math.round(d[s] * Math.pow(6, n))) + ' / ' + PR.big(Math.pow(6, n)) + ' ≈ ' + f3(d[s]));
            p.request();
          }
          upd(); void r2;
        },
      },

      /* ================= 13 应用 · 体育：两场比赛的总进球 ================= */
      {
        id: 'parlay', kind: 'world', tag: '体育', title: '两场比赛的总进球',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const lam = PR3.lambda(), W2 = PR3.WC2022;
          const tot = W2.map(m => m.x + m.y), pairs = [];
          for (let i = 0; i + 1 < tot.length; i += 2) pairs.push(tot[i] + tot[i + 1]);
          const NPAIR = pairs.length;
          U.paras(text, [
            '两场互不相干的比赛，总进球加起来是多少？第三章说过，一场比赛两队的总进球近似 $\\text{Pois}(2\\lambda)$，$\\lambda=' + U.fmt(lam, 4) + '$。两场之和，就是两个泊松分布的**卷积**。',
            '右边的格子：行是第一场的总进球，列是第二场的；"两场共 $n$ 球"又是一条斜线。把斜线上的概率加起来，结果恰好是 $\\text{Pois}(4\\lambda)=\\text{Pois}(' + U.fmt(4 * lam, 2) + ')$ 在 $n$ 处的值——本章的证明幕会说明为什么"泊松 + 泊松 = 泊松"。',
            '2022 年的 ' + W2.length + ' 场按赛程两两配对，得到 ' + NPAIR + ' 组"两场总进球"（数据：维基百科 2022 FIFA World Cup 各场比赛页面）。样本只有 ' + NPAIR + ' 个，摆动很大，但大体落在预测的轮廓里。',
          ]);
          let nn = 5;
          const pm = PR3.poisPmf(2 * lam, 11), pois4 = k => PR3.pois(4 * lam, k);
          const conv2 = k => { let s = 0; for (let i = 0; i <= k; i++) s += (pm[i] || 0) * (pm[k - i] || 0); return s; };
          const F1 = W.figure(fig, { title: '两场总进球的斜线', legend: [['accent', '两场共 $n$ 球'], ['blue', '每格 $P(T_1=i)P(T_2=j)$']] });
          const p1 = new Plot(F1.body, {
            xmin: -0.9, xmax: 9.1, ymin: -0.9, ymax: 9.1, height: 220, equal: true, axes: false, grid: false,
            draw(p) {
              const c = C(); let mx = 0;
              for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) mx = Math.max(mx, pm[i] * pm[j]);
              for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
                const v = pm[i] * pm[j], hl = i + j === nn;
                p.rect(j + 0.03, i + 0.03, 0.94, 0.94, { fill: Theme.a('blue', 0.06 + 0.8 * Math.sqrt(v / mx)), stroke: false });
                if (hl) p.rect(j + 0.03, i + 0.03, 0.94, 0.94, { color: c.accent, width: 2, glow: false });
              }
              for (let i = 0; i < 9; i++) { p.label(String(i), -0.4, i + 0.5, { size: 10.5, num: true, color: c.muted, align: 'center' }); p.label(String(i), i + 0.5, -0.4, { size: 10.5, num: true, color: c.muted, align: 'center' }); }
            },
          });
          F1.controls.append(W.slider({ label: '$n$', min: 0, max: 14, step: 1, value: nn, fmt: v => String(v), onInput: v => { nn = v; upd(); } }));
          const F2 = W.figure(fig, { title: '2022 年：' + NPAIR + ' 组两场总进球', legend: [['blue', NPAIR + '·Pois(' + U.fmt(4 * lam, 2) + ')'], ['gold', '实际组数']] });
          const cnt = new Array(16).fill(0); pairs.forEach(v => { cnt[Math.min(15, v)]++; });
          const p2 = new Plot(F2.body, {
            xmin: -0.7, xmax: 14.7, ymin: -1.2, ymax: 9, height: 170, axes: false, grid: false,
            draw(p) {
              const c = C();
              PR.bars(p, { xs: U.range(15), theory: U.range(15).map(k => NPAIR * pois4(k)), sample: U.range(15).map(k => cnt[k]), w: 0.7, highlight: i => i === nn });
              for (let k = 0; k <= 14; k += 2) p.label(String(k), k, -0.6, { size: 10.5, num: true, color: c.muted, align: 'center' });
            },
          });
          const ro = W.readouts(fig);
          const r1 = W.readout('斜线之和', { parent: ro, color: 'accent' });
          const r2 = W.readout('$\\text{Pois}(4\\lambda)$ 在 $n$ 处', { parent: ro, color: 'blue' });
          const r3 = W.readout('2022 实际', { parent: ro, color: 'gold' });
          function upd() { r1.set(f3(conv2(nn))); r2.set(f3(pois4(nn))); r3.set(cnt[nn] + ' 组（预测 ' + U.fmt(NPAIR * pois4(nn), 1) + '）'); p1.request(); p2.request(); }
          upd();
        },
      },

      /* ================= 14 讲解 · 终极问题：净胜球与平局 ================= */
      {
        id: 'goaldiff', kind: 'lesson', title: '净胜球与平局',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const lam = PR3.lambda(), WD = wcDiff(), P0 = PR3.skellam(lam, lam, 0);
          const [la, lf] = PR3.strength('Argentina', 'France');
          const gate = { on: false, upd: null };
          W.why(text, { text: '平局就是"净胜球为 0"。净胜球 $X-Y$ 是两个随机量之差，它的分布也要靠卷积来算。' });
          U.paras(text, [
            '把第一支球队的进球记作 $\\cA{X}$、第二支的记作 $\\cB{Y}$（下一章细看这一对数）。最简单的模型：两队独立，各自服从泊松分布。',
          ]);
          guessThen(text, ctx, {
            id: 'v3.transform.draw',
            label: '两队都按 2022 年的平均 $\\lambda=' + U.fmt(lam, 4) + '$ 独立进球。一场比赛 90 分钟**踢平**的概率大约是多少？',
            min: 0, max: 0.6, step: 0.005, value: 0.15, fmt: v => pct(v, 1), truth: P0,
            after: () => { ctx.award('d6-skellam'); gate.on = true; if (gate.upd) gate.upd(); },
          }, v => [
            W.callout(null, { kind: 'key', title: '揭晓', text: '模型给出约 **' + pct(P0, 1) + '**，比很多人想的高：四场里就有一场平局。' + (Math.abs(v - P0) < 0.04 ? '你猜得很准。' : '') + '2022 年的 ' + WD.n + ' 场里，90 分钟踢平的有 **' + WD.draws + '** 场（' + pct(WD.draws / WD.n, 1) + '），模型预测 ' + U.fmt(WD.n * P0, 1) + ' 场。' }),
            P('模型比实际多预测了约 ' + U.fmt(WD.n * P0 - WD.draws, 1) + ' 场平局——差距不大，可以是运气。可下一章会看到：0:0 实际 8 场、模型只预测 4.6 场，平局的结构并不简单。（数据：维基百科 2022 FIFA World Cup 各场比赛页面，90 分钟比分。）'),
            P('决赛两队按决赛前的数据（终章细讲）估计为 ' + f2(la) + ' 与 ' + f2(lf) + '，模型给出 90 分钟平局的概率 ' + pct(PR3.skellam(la, lf, 0), 1) + '。那场决赛 90 分钟正是 2:2。'),
          ]);
          W.keybox(text, {
            title: '两个泊松之差（斯凯拉姆分布）',
            tex: 'P(\\cA{X}-\\cB{Y}=k)=\\sum_{j\\ge0}P(\\cA{X}=j+k)\\,P(\\cB{Y}=j)',
            note: '$X-Y=X+(-Y)$：还是卷积，只是把 $Y$ 翻了个面。英国统计学家斯凯拉姆（J. G. Skellam）1946 年研究了它。它没有初等的闭式，交给计算机去加。',
          });
          U.paras(text, [
            '右边的比分矩阵里，净胜球为 $k$ 的格子排成一条与对角线平行的斜线；把斜线上的概率加起来，就是 $P(X-Y=k)$。平局是{e|紫色}的对角线。',
          ]);
          let l1 = lam, l2 = lam, k = 0, view = 'd';
          const F = W.figure(fig, { title: '比分矩阵与净胜球 $k$', legend: [['accent', '$X$ 进球（行）'], ['green', '$Y$ 进球（列）'], ['violet', '平局']] });
          const p = new Plot(F.body, {
            xmin: -0.8, xmax: 6.1, ymin: -0.8, ymax: 6.1, height: 250, equal: true, axes: false, grid: false,
            draw(p) {
              const c = C(), M = PR3.scoreMatrix(l1, l2, 8);
              PR3.matrix(p, M, { n: 6, diag: true, fontSize: 10 });
              for (let i = 0; i < 6; i++) { const j = i - k; if (j >= 0 && j < 6) p.rect(j, i, 0.94, 0.94, { color: c.accent, width: 2.4, glow: false }); }
            },
          });
          F.controls.append(
            W.slider({ label: '$\\lambda_X$', min: 0.3, max: 3, step: 0.01, value: l1, color: 'accent', onInput: v => { l1 = v; upd(); } }),
            W.slider({ label: '$\\lambda_Y$', min: 0.3, max: 3, step: 0.01, value: l2, color: 'green', onInput: v => { l2 = v; upd(); } }),
          );
          const F2 = W.figure(fig, { title: '净胜球的分布', legend: [['blue', '模型'], ['gold', '2022 实际（场数）'], ['accent', '$k$']] });
          const p2 = new Plot(F2.body, {
            xmin: -5.7, xmax: 5.7, ymin: -0.07, ymax: 0.47, height: 170, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (!gate.on) { p.label('先在左边锁定你的猜测', 0, 0.22, { size: 13, color: c.muted, align: 'center' }); return; }
              if (view === 'd') {
                PR.bars(p, { xs: U.range(11).map(i => i - 5), theory: U.range(11).map(i => PR3.skellam(l1, l2, i - 5)), w: 0.7, highlight: i => i - 5 === k });
                for (let t = -5; t <= 5; t++) p.label(String(t), t, -0.035, { size: 10.5, num: true, color: t === k ? c.accent : c.muted, align: 'center' });
              } else {
                const th = [0, 1, 2, 3, 4].map(t => (t ? 2 : 1) * PR3.skellam(l1, l2, t)); th.push(1 - th.reduce((a, b) => a + b, 0));
                PR.bars(p, { xs: U.range(6).map(i => 2 * i - 5), theory: th, sample: WD.cnt.map(v => v / WD.n), w: 1.3 });
                ['0', '1', '2', '3', '4', '≥5'].forEach((t, i) => p.label(t, 2 * i - 5, -0.035, { size: 10.5, num: true, color: c.muted, align: 'center' }));
                p.label('|净胜球|', 5.6, 0.42, { size: 11, color: c.muted, align: 'right' });
              }
            },
          });
          F2.controls.append(
            W.seg([{ label: '$X-Y$', value: 'd' }, { label: '$|X-Y|$ 对照 2022', value: 'a' }], { value: view, onChange: v => { view = v; upd(); } }),
            W.slider({ label: '$k$', min: -4, max: 4, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; ctx.award('d6-skellam'); upd(); } }),
          );
          const ro = W.readouts(fig);
          const r1 = W.readout('$P(X-Y=k)$', { parent: ro, color: 'accent' });
          const r2 = W.readout('模型：平局', { parent: ro, color: 'violet' });
          const r3 = W.readout('2022：90 分钟平局', { parent: ro, color: 'gold' });
          function upd() {
            r1.set(gate.on ? pct(PR3.skellam(l1, l2, k), 1) : '?');
            r2.set(gate.on ? pct(PR3.skellam(l1, l2, 0), 1) : '?');
            r3.set(gate.on ? WD.draws + ' / ' + WD.n + ' = ' + pct(WD.draws / WD.n, 1) : '?');
            p.request(); p2.request();
          }
          gate.upd = upd;
          upd();
        },
      },

      /* ================= 15 证明：卷积公式与泊松的可加性 ================= */
      {
        id: 'convproof', kind: 'proof', title: '卷积公式与"泊松 + 泊松 = 泊松"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '要证明什么', text: '两件事：独立随机变量之和的分布是卷积；两个独立的泊松变量之和仍是泊松，参数相加。' });
          U.paras(text, ['设 $X,Y$ 取非负整数值、相互独立。']);
          W.steps(text, [
            '按 $X$ 的值把事件拆成互不相交的几块：$\\{X+Y=n\\}=\\bigcup_{k=0}^{n}\\{X=k,\\ Y=n-k\\}$。由可加性，$P(X+Y=n)=\\sum_{k=0}^nP(X=k,\\ Y=n-k)$。',
            '独立：$P(X=k,\\ Y=n-k)=P(X=k)\\,P(Y=n-k)$。合起来就是**卷积公式**。',
            '现在设 $X\\sim\\text{Pois}(\\lambda)$、$Y\\sim\\text{Pois}(\\mu)$：$$P(X+Y=n)=\\sum_{k=0}^n e^{-\\lambda}\\frac{\\lambda^k}{k!}\\,e^{-\\mu}\\frac{\\mu^{n-k}}{(n-k)!}=\\frac{e^{-(\\lambda+\\mu)}}{n!}\\sum_{k=0}^n\\binom nk\\lambda^k\\mu^{n-k}.$$',
            '二项式定理：$\\sum_k\\binom nk\\lambda^k\\mu^{n-k}=(\\lambda+\\mu)^n$。所以 $P(X+Y=n)=e^{-(\\lambda+\\mu)}\\frac{(\\lambda+\\mu)^n}{n!}$——正是 $\\text{Pois}(\\lambda+\\mu)$。',
            '右图：卷积的各项（朱绿交替）恰好填满蓝框 $\\text{Pois}(\\lambda+\\mu)$。顺带看出：每一项除以总和，$P(X=k\\mid X+Y=n)=\\binom nk p^k(1-p)^{n-k}$，$p=\\frac{\\lambda}{\\lambda+\\mu}$。知道两队一共进了 $n$ 球，第一队的进球是二项分布——右图每根柱子里的分段。',
            '差也一样：把 $Y$ 换成 $-Y$，$\\{X-Y=k\\}=\\bigcup_j\\{X=j+k,\\ Y=j\\}$，得到斯凯拉姆分布的求和式。',
          ], { onDone: () => ctx.award('d6-conv') });
          W.qed(text);
          let l1 = 1.27, l2 = 1.38, nn = 3;
          const F = W.figure(fig, { title: '$X+Y$ 的柱，拆成卷积的各项', legend: [['accent', '各项'], ['blue', '$\\text{Pois}(\\lambda+\\mu)$']] });
          const p = new Plot(F.body, {
            xmin: -0.7, xmax: 10.7, ymin: -0.035, ymax: 0.4, height: 270, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let n = 0; n <= 10; n++) {
                let y0 = 0;
                for (let kk = 0; kk <= n; kk++) {
                  const h = PR3.pois(l1, kk) * PR3.pois(l2, n - kk);
                  if (h > 0) p.rect(n - 0.32, y0, 0.64, h, { fill: Theme.a(kk % 2 ? 'green' : 'accent', n === nn ? 0.8 : 0.4), stroke: false });
                  y0 += h;
                }
                p.rect(n - 0.36, 0, 0.72, PR3.pois(l1 + l2, n), { color: c.blue, width: 1.6, glow: false });
                p.label(String(n), n, -0.018, { size: 10.5, num: true, color: n === nn ? c.accent : c.muted, align: 'center' });
              }
              p.label('n = X + Y', 10.6, 0.37, { size: 11, color: c.muted, align: 'right' });
            },
          });
          F.controls.append(
            W.slider({ label: '$\\lambda$', min: 0.2, max: 3, step: 0.01, value: l1, color: 'accent', onInput: v => { l1 = v; upd(); } }),
            W.slider({ label: '$\\mu$', min: 0.2, max: 3, step: 0.01, value: l2, color: 'green', onInput: v => { l2 = v; upd(); } }),
            W.slider({ label: '$n$', min: 0, max: 10, step: 1, value: nn, fmt: v => String(v), onInput: v => { nn = v; upd(); } }),
          );
          const ro = W.readouts(fig);
          const r1 = W.readout('卷积 $\\sum_k$', { parent: ro, color: 'accent' });
          const r2 = W.readout('$\\text{Pois}(\\lambda+\\mu)$', { parent: ro, color: 'blue' });
          function upd() {
            let s = 0; for (let kk = 0; kk <= nn; kk++) s += PR3.pois(l1, kk) * PR3.pois(l2, nn - kk);
            r1.set(U.fmt(s, 5, { fixed: true })); r2.set(U.fmt(PR3.pois(l1 + l2, nn), 5, { fixed: true }));
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 高观点：越卷越光滑 ================= */
      {
        id: 'smooth', kind: 'deep', title: '越卷越光滑',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '卷积还有一种看法：把 $X$ 的分布**按 $Y$ 的每个取值平移一次、乘上那个取值的概率，再叠起来**。右图的细线就是这些平移后的副本，粗线是它们的和。',
            '于是卷积会让分布变光滑：均匀分布有两个跳，卷一次成三角形（连续，但有尖角），再卷一次成三段抛物线拼成的曲线（尖角也没了）……每卷一次，光滑一级。',
            '更惊人的是形状：从一颗两头重、中间轻的偏骰子（示意），或者一个只取 0 和 1 的量出发，反复卷积之后都越来越像同一座钟——右图的{a|虚线}是同样中心、同样宽度的正态密度。这是卷五**中心极限定理**的预告。',
            '图像处理里的"模糊"，就是把图像与一个小的权重块卷积。把同一个方块模糊做三四遍，效果已经很接近"高斯模糊"——同一件事。',
          ]);
          const BASES = {
            unif: { label: '均匀 $[0,1]$', cont: true },
            die: { label: '偏骰子（示意）', p: [0, 0.35, 0.05, 0.05, 0.05, 0.05, 0.45] },
            bern: { label: '0 / 1，$p=0.2$', p: [0.8, 0.2] },
          };
          const H = 0.02, UB = new Array(50).fill(H);   // [0,1] 均匀，切成 50 格（每格概率 0.02）
          let base = 'die', n = 4;
          function nfold(b, m) { let d = b; for (let i = 1; i < m; i++) d = convolve(d, b); return d; }
          function data() {
            const B = BASES[base];
            if (B.cont) {
              const d = nfold(UB, n), prev = n > 1 ? nfold(UB, n - 1) : null;
              return { cont: true, d, prev, x: i => (i + n * 0.5) * H, dens: v => v / H };
            }
            const d = nfold(B.p, n), prev = n > 1 ? nfold(B.p, n - 1) : null;
            return { cont: false, d, prev, x: i => i, dens: v => v };
          }
          const stats = D => { let m = 0, v = 0; D.d.forEach((q, i) => { m += q * D.x(i); }); D.d.forEach((q, i) => { v += q * (D.x(i) - m) ** 2; }); if (D.cont) v += n * H * H / 12; return [m, Math.sqrt(v)]; };
          const F = W.figure(fig, { title: '$n$ 个独立同分布之和', legend: [['blue', '和的分布'], ['green', '平移后的副本'], ['accent', '同中心同宽的钟形']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 280, axes: true, grid: false, xlabel: '', ylabel: '', yfmt: () => '',
            draw(p) {
              const c = C(), D = data(), [m, sd] = stats(D), B = BASES[base];
              if (D.prev && !D.cont) {
                // 副本：P_{n-1} 平移 v、乘 P(v)
                B.p.forEach((w, v) => { if (!w) return; D.prev.forEach((q, i) => { if (q * w > 1e-6) p.seg(i + v, 0, i + v, q * w, { color: Theme.a('green', 0.55), width: 2, glow: false }); }); });
              }
              if (D.cont) {
                p.path(D.d.map((q, i) => [D.x(i), D.dens(q)]), { color: c.blue, width: 2.4 });
                if (D.prev) [0.25, 0.5, 0.75].forEach(sh => p.path(D.prev.map((q, i) => [(i + (n - 1) * 0.5) * H + sh, D.dens(q) * 0.33]), { color: Theme.a('green', 0.6), width: 1.2, glow: false }));
              } else D.d.forEach((q, i) => { if (q > 1e-6) p.rect(i - 0.18, 0, 0.36, q, { fill: Theme.a('blue', 0.35), color: c.blue, width: 1.2, glow: false }); });
              PR3.density(p, x => PR3.normPdf(x, m, sd), { fill: false, color: c.accent, width: 1.6 });
            },
          });
          function upd() {
            const D = data(), [m, sd] = stats(D);
            const top = Math.max(...D.d.map(D.dens), PR3.normPdf(m, m, sd));
            const lo = D.cont ? 0 : D.d.findIndex(q => q > 1e-9), hi = D.cont ? n : D.d.length - 1;
            const pad = D.cont ? 0.1 * n : 0.8;
            p.setView(Math.max(lo - pad, m - 4.2 * sd), Math.min(hi + pad, m + 4.2 * sd), 0, top * 1.15);
            let dev = 0; D.d.forEach((q, i) => { dev = Math.max(dev, Math.abs(D.dens(q) - PR3.normPdf(D.x(i), m, sd))); });
            r2.set(pct(dev / top, 1));
            p.request();
          }
          F.controls.append(
            W.seg(Object.keys(BASES).map(k => ({ label: BASES[k].label, value: k })), { value: base, onChange: v => { base = v; upd(); } }),
            W.slider({ label: '$n$', min: 1, max: 16, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; upd(); } }),
          );
          F.setCaption('0 / 1 的情形就是二项分布 $B(n,0.2)$。');
          const ro = W.readouts(fig);
          const r2 = W.readout('与钟形的最大差距（相对峰高）', { parent: ro, color: 'accent' });
          upd();
        },
      },

      /* ================= 17 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '换量与卷积练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：分布函数法、密度变换、离散卷积、泊松的可加性。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'mc', pic: 'flip', q: '$U$ 在 $[0,1]$ 上均匀。$V=1-U$ 服从什么分布？', opts: ['$[0,1]$ 上均匀', '指数分布', '三角形分布', '不是连续分布'], answer: 0, explain: '$P(V\\le v)=P(U\\ge1-v)=v$：仍是均匀。这正是 $-\\ln U$ 与 $-\\ln(1-U)$ 同分布的原因。' },
            { kind: 'num', pic: 'cube', q: '$X$ 在 $[0,1]$ 上均匀，$Y=X^3$。$F_Y(0.125)=P(Y\\le0.125)$ 是多少？', ans: 0.5, tol: 1e-3, hint: '$Y\\le0.125$ 等于 $X\\le$ 多少？', ansTex: '0.5', sol: '$X^3\\le0.125\\iff X\\le0.5$，概率 0.5。' },
            { kind: 'num', pic: 'lin', q: '$X$ 在 $[0,1]$ 上均匀，$Y=2X+3$。$Y$ 在 $[3,5]$ 上的密度是多少？', ans: 0.5, tol: 1e-3, hint: '条带被拉宽了几倍？', ansTex: '\\tfrac12', sol: '$|dx/dy|=\\tfrac12$：$f_Y=1\\times\\tfrac12=0.5$。区间长度 2，面积仍是 1。' },
            { kind: 'num', pic: 'dice', q: '两颗骰子，点数和为 4 的概率是多少？（分数或小数）', ans: 3 / 36, tol: 2e-3, hint: '斜线 $(1,3),(2,2),(3,1)$。', ansTex: '\\tfrac3{36}=\\tfrac1{12}', sol: '3 格：$\\tfrac3{36}=\\tfrac1{12}\\approx0.083$。' },
            { kind: 'num', pic: 'pois', q: '$X\\sim\\text{Pois}(1.2)$、$Y\\sim\\text{Pois}(0.8)$ 独立。$P(X+Y=0)$ 是多少？（保留三位小数）', ans: Math.exp(-2), tol: 2e-3, hint: '$X+Y\\sim\\text{Pois}(?)$', ansTex: 'e^{-2}\\approx0.135', sol: '$X+Y\\sim\\text{Pois}(2)$，$P(X+Y=0)=e^{-2}\\approx0.135$。也可以直接算：$e^{-1.2}\\cdot e^{-0.8}$。' },
            { kind: 'mc', pic: 'tri', q: '两个独立的 $[0,1]$ 均匀随机数之和，密度是什么形状？', opts: ['$[0,2]$ 上的矩形', '三角形，峰在 1', '钟形（正态）', '两端高、中间低'], answer: 1, explain: '卷积：重叠长度先增后减，$f(s)=s$（$s\\le1$）、$2-s$（$s>1$）。要很多个相加才接近钟形。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 1.1, ymin: -0.12, ymax: 1.1, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.pic === 'flip') {
                p.seg(0.05, 0.7, 0.95, 0.7, { color: c.blue, width: 2 }); p.seg(0.05, 0.3, 0.95, 0.3, { color: c.gold, width: 2 });
                p.label('U', 0, 0.7, { size: 13, math: true, color: c.blue, align: 'right' }); p.label('1 − U', 0, 0.3, { size: 12, color: c.gold, align: 'right' });
                [0.1, 0.25, 0.4, 0.62, 0.85].forEach(u => p.arrow(0.05 + 0.9 * u, 0.68, 0.05 + 0.9 * (1 - u), 0.32, { color: Theme.a('ink2', 0.5), width: 1, head: 6, glow: false }));
              } else if (qq.pic === 'cube' || qq.pic === 'lin') {
                const cube = qq.pic === 'cube';
                p.seg(0.05, 0.05, 1, 0.05, { color: c.axis, width: 1, glow: false }); p.seg(0.05, 0.05, 0.05, 1, { color: c.axis, width: 1, glow: false });
                if (cube) {
                  p.fn(x => 0.05 + 0.9 * Math.pow((x - 0.05) / 0.9, 3), { from: 0.05, to: 0.95, color: c.blue, width: 2.2 });
                  p.seg(0.05, 0.05 + 0.9 * 0.125, 0.95, 0.05 + 0.9 * 0.125, { color: c.violet, width: 1.2, dash: [5, 4], glow: false });
                  if (shown) p.rect(0.05, 0.02, 0.45, 0.04, { fill: c.accent, stroke: false });
                } else {
                  p.rect(0.1, 0.05, 0.25, 0.8, { fill: Theme.a('blue', 0.3), color: c.blue, width: 1.4, glow: false });
                  p.label('X：[0,1]，高 1', 0.225, 0.9, { size: 11, color: c.blue, align: 'center' });
                  p.rect(0.45, 0.05, 0.5, shown ? 0.4 : 0.0, { fill: Theme.a('gold', 0.4), color: c.gold, width: 1.4, glow: false });
                  p.label(shown ? 'Y：[3,5]，高 1/2' : 'Y：[3,5]，高 ?', 0.7, shown ? 0.5 : 0.15, { size: 11, color: c.gold, align: 'center' });
                }
              } else if (qq.pic === 'dice') {
                for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
                  const hl = shown && i + j === 4;
                  p.rect(0.1 + (i - 1) * 0.135, 0.05 + (j - 1) * 0.15, 0.12, 0.135, { fill: Theme.a(hl ? 'accent' : 'blue', hl ? 0.6 : 0.12), color: Theme.a('ink2', 0.3), width: 1, glow: false });
                  p.label(String(i + j), 0.16 + (i - 1) * 0.135, 0.12 + (j - 1) * 0.15, { size: 12, mono: true, color: c.ink, align: 'center' });
                }
              } else if (qq.pic === 'pois') {
                for (let k = 0; k <= 7; k++) {
                  const h = PR3.pois(2, k) * 2.6;
                  p.rect(0.08 + k * 0.12, 0.05, 0.09, h, { fill: Theme.a(shown && k === 0 ? 'accent' : 'blue', 0.4), color: shown && k === 0 ? c.accent : c.blue, width: 1.2, glow: false });
                  p.label(String(k), 0.125 + k * 0.12, 0.0, { size: 11, num: true, color: c.muted, align: 'center' });
                }
                p.label(shown ? 'Pois(2)' : 'X + Y ~ ?', 0.95, 0.9, { size: 13, color: c.blue, align: 'right' });
              } else if (qq.pic === 'tri') {
                p.seg(0.05, 0.08, 1.05, 0.08, { color: c.axis, width: 1, glow: false });
                p.label('0', 0.05, 0.02, { size: 11, num: true, color: c.muted, align: 'center' }); p.label('1', 0.55, 0.02, { size: 11, num: true, color: c.muted, align: 'center' }); p.label('2', 1.05, 0.02, { size: 11, num: true, color: c.muted, align: 'center' });
                if (shown) p.path([[0.05, 0.08], [0.55, 0.88], [1.05, 0.08]], { color: c.violet, width: 2.4 });
                else p.label('?', 0.55, 0.5, { size: 30, color: c.muted, align: 'center' });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 't6-q' });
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '换量与卷积都已经用熟了。' : '记住两句话：求 $g(X)$ 的分布，先把 $g(X)\\le y$ 翻译成关于 $X$ 的事件；独立和的分布是卷积，泊松 + 泊松 = 泊松。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 18 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：净胜球',
        render(body, ctx) {
          const lam = PR3.lambda(), WD = wcDiff(), P0 = PR3.skellam(lam, lam, 0);
          const [la, lf] = PR3.strength('Argentina', 'France');
          Book.milestone(body, ctx, {
            text: [
              '计算机只会造均匀的数，可只要会**换量**与**相加**，就能造出任何分布：$-\\ln U$ 是指数，$F^{-1}(U)$ 是任何分布，博克斯—穆勒把两个均匀数变成两个正态数。',
              '回到世界杯：净胜球 $X-Y$ 是两个泊松之差，它的分布是一次卷积（斯凯拉姆分布）。两队都按 $\\lambda=' + U.fmt(lam, 4) + '$ 时，90 分钟平局的概率 ' + pct(P0, 1) + '；2022 年实际 ' + WD.draws + ' / ' + WD.n + ' = ' + pct(WD.draws / WD.n, 1) + '。决赛两队（' + f2(la) + ' 对 ' + f2(lf) + '）：平局 ' + pct(PR3.skellam(la, lf, 0), 1) + '。',
              '第六块拼图：**净胜球**。下一章把 $X$ 与 $Y$ 放在一起看——比分本身是一个随机向量。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v3'); },
            notes: [
              '**分布函数法**：$F_Y(y)=P(g(X)\\le y)$，把 $Y\\le y$ 翻译成关于 $X$ 的事件（原像）。$R=\\sqrt{-2\\ln U}$ 时 $F_R(r)=1-e^{-r^2/2}$；离原点不到 1 的概率 $1-e^{-1/2}\\approx39.3\\%$。',
              '**逆变换的深处**：$-\\ln U$ 服从指数分布；韦布尔风速 $c(-\\ln U)^{1/k}$。正态的 $F^{-1}$ 写不出来，博克斯与穆勒（1958）改用极坐标：$Z_1=R\\cos2\\pi U_2$、$Z_2=R\\sin2\\pi U_2$。',
              '**密度变换**：$f_Y(y)=f_X(x)\\,|dx/dy|$；不单调时把各段原像加起来。$e^X$ 是对数正态（收入右偏、平均数大于中位数）；分贝均匀时声强的密度 $\\propto1/I$；风速的立方让平均功率约是"平均风速的功率"的两倍（$k=2$）。',
              '**本福特定律**：$\\log_{10}X$ 的小数部分均匀时，首位为 $d$ 的概率 $\\log_{10}(1+1/d)$；首位是 1 约 30.1%。纽康 1881、本福特 1938。',
              '**卷积**：$P(X+Y=n)=\\sum_kP(X=k)P(Y=n-k)$；连续时 $\\int f_X(t)f_Y(s-t)\\,dt$。两颗骰子卷出三角形（《卡坦岛》的 7 占 1/6）；三颗骰子 10 比 9 常见（27 对 25）；西歇尔曼骰子（1–2–2–3–3–4 与 1–3–4–5–6–8）的和与普通骰子同分布。',
              '**泊松的可加性**：$\\text{Pois}(\\lambda)*\\text{Pois}(\\mu)=\\text{Pois}(\\lambda+\\mu)$（二项式定理）；给定和为 $n$，各自的份额是二项分布。两场比赛的总进球是 $\\text{Pois}(4\\lambda)$。',
              '**斯凯拉姆分布**（1946）：$P(X-Y=k)=\\sum_jP(X=j+k)P(Y=j)$。',
              '**越卷越光滑**：卷积 = 平移叠加；反复卷积趋向钟形（卷五的中心极限定理）。',
            ],
            next: '下一章：两个一起。比分是一对数 $(X,Y)$：它的联合分布是一张比分矩阵。2022 年 0:0 实际 8 场，独立泊松只预测 4.6 场——两队的进球真的互不相干吗？',
          });
        },
      },
    ],
  });
})();
