/* =========================================================
   卷二 · 第三章 · 扫过的面积 —— 微积分基本定理
   幕：
   1 两个难题，一把钥匙（叙事）
   2 面积函数（讲解）                    → 卡：面积函数
   3 面积长得多快（探索）                → 卡：基本定理 Ⅰ
   4 用原函数算面积（讲解）              → 卡：基本定理 Ⅱ
   5 一张图看懂基本定理（证明）
   6 水库的水量（应用 · 水利）
   7 速度表与里程表（趣题）
   8 边界说了算（高观点）
   9 基本定理练习（挑战，3 星）
  10 里程碑：面积怎样变化（收获）
   ＋ 长镜头「扫过的面积」插在第 3 幕之后（js/vol2/films/g3-ftc.js）
   色彩（卷二）：蓝 f 与它下面的面积 · 金 x、h、dx 与矩形 · 紫 面积函数 A / 原函数 F
                · 绿 斜率与变化率 · 朱 扫动的竖线、细条、负的面积
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'i3-area', chapter: 'ftc', name: '面积函数', formula: 'A(x)=\\int_a^x f(t)\\,dt', desc: '让右端点动起来：每个 $x$ 对应一块面积，面积成了 $x$ 的函数。' });
  Book.card({ id: 'i3-ftc1', chapter: 'ftc', name: '基本定理 Ⅰ', formula: '\\dfrac{d}{dx}\\int_a^x f(t)\\,dt=f(x)', desc: '面积函数的导数就是原来的函数：面积长得多快，取决于此处曲线有多高。' });
  Book.card({ id: 'i3-ftc2', chapter: 'ftc', name: '基本定理 Ⅱ', formula: '\\int_a^b f(x)\\,dx=F(b)-F(a)', desc: "只要找到任何一个 $F'=f$，面积就是两个高度之差。" });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-v2-ftc')) {
    document.head.appendChild(el('style', { id: 'css-v2-ftc', text: [
      '.ftc-q3 .quiz-opts { grid-template-columns: repeat(3, minmax(0, 1fr)); }',
      '.ftc-eq { padding: 9px 16px 10px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 15px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.ftc-eq .katex { font-size: 1.04em; }',
      '.ftc-q .num-input { margin: .2em 0 .4em; }',
      '.ftc-q .num-input .ni-label .katex { font-size: 1.1em; }',
    ].join('\n') }));
  }

  /**
   * 累积面积 A(x)=∫_a^x f(t)dt：先在 [lo, hi] 上打一张辛普森表，最后一小段再补一次辛普森。
   * 返回的函数在 [lo, hi] 内任意取值都准到 1e-9 左右；超出范围时按端点截断。
   */
  function accumulator(f, a, lo, hi, N = 480) {
    const h = (hi - lo) / N, T = new Float64Array(N + 1);
    for (let i = 1; i <= N; i++) { const x0 = lo + (i - 1) * h; T[i] = T[i - 1] + (f(x0) + 4 * f(x0 + h / 2) + f(x0 + h)) * h / 6; }
    const raw = x => {
      const xc = U.clamp(x, lo, hi);
      const i = Math.min(N - 1, Math.floor((xc - lo) / h)), x0 = lo + i * h, d = xc - x0;
      return T[i] + (f(x0) + 4 * f(x0 + d / 2) + f(x0 + d)) * d / 6;
    };
    const base = raw(a);
    return x => raw(x) - base;
  }
  /** 数值斜率（对称差商） */
  const dslope = (F, x, e = 1e-4) => (F(x + e) - F(x - e)) / (2 * e);
  /** h 的读数：越小保留越多位 */
  const fmtH = h => U.fmt(h, h >= 0.1 ? 2 : h >= 0.01 ? 3 : 4, { fixed: true });
  const fx4 = v => U.fmt(v, 4, { fixed: true });
  /** 带正负号 */
  const sgn = (v, d) => (v >= 0 ? '+' : '') + U.fmt(v, d, { fixed: true });
  /** 只在曲线的正、负部分分别上色：上方蓝、下方朱 */
  function signedShade(p, f, a, b, alpha, g) {
    if (!(b > a)) return;
    const base = g || (() => 0);
    p.shade(t => Math.max(base(t), f(t)), a, b, { g: base, fill: Theme.a('blue', alpha) });
    p.shade(t => Math.min(base(t), f(t)), a, b, { g: base, fill: Theme.a('accent', alpha) });
  }

  Book.chapter({
    id: 'ftc', volume: 'v2',
    title: '扫过的面积', subtitle: '微积分基本定理',
    blurb: '面积随着右端点移动而增长，增长的速度恰好是曲线的高度。求面积，变成了找原函数。',
    question: '矩形和的极限算起来又慢又累。牛顿和莱布尼茨各自发现了一条捷径——**求面积和求切线，竟是同一件事的两面？**',
    outro: '面积函数的导数就是原来的函数。从此求面积只要找原函数——下一章，学会倒着求导。',
    scenes: [
      /* ================= 1 叙事：两个难题 ================= */
      {
        id: 'barrow', kind: 'story', title: '两个难题，一把钥匙',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '17 世纪的数学家手里有两类难题。一类是**求切线**：曲线在一点朝哪个方向走、有多陡——卷一讲的全是它。',
            '另一类是**求面积**：曲线下面围出多大一块。前两章用细矩形把它定义清楚了，可每换一条曲线，都得从头求一次极限。',
            '两类问题看上去毫不相干：切线只关心**一点**附近，面积却要把**一整段**都算进去。右图是同一条曲线，切换着看看这两个问题。',
            '牛顿在剑桥的老师巴罗（Isaac Barrow），在 1670 年出版的《几何讲义》里证明了一个几何命题。用今天的话说，它讲的正是：**求切线与求面积，互为逆运算。**可在他的书里，这只是众多命题中的一个。',
            '其实更早，1665—1666 年伦敦大瘟疫，剑桥停课，回到乡下老家的牛顿已经把这种互逆关系变成了一套能算的方法，后来叫作"流数术"。',
            '1675—1676 年间，莱布尼茨在巴黎独立地走到了同一处，还发明了沿用至今的记号 $\\int$ 和 $d$。',
            '对抛硬币的问题，这是个好消息：钟形曲线下的那块面积，也许不必再一条一条地加。这一章就来看看，这把钥匙究竟是什么。',
          ]);

          const g = t => 0.95 + 0.42 * Math.sin(1.35 * t - 0.9) + 0.07 * t;
          const G = accumulator(g, 0, 0, 4.6);
          let k = 0, x = ctx.state.x != null ? ctx.state.x : 1.6, tw = null;
          const seen = { slope: true, area: false };
          const F = W.figure(fig, { title: '同一条曲线，两个问题', legend: [['blue', '曲线'], ['green', '切线'], ['accent', '竖线']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 4.75, ymin: -0.3, ymax: 2.3, height: 380, grid: false,
            draw(p) {
              const c = C(), y = g(x), m = dslope(g, x);
              // 面积：从 0 到 x
              p.group(k, () => {
                p.shade(g, 0, x, { fill: Theme.a('blue', .26) });
                p.seg(x, 0, x, y, { color: c.accent, width: 2.4 });
                if (x > 0.75) p.label('面积 ' + U.fmt(G(x), 2, { fixed: true }), x / 2, Math.min(g(x / 2) * 0.45, 0.62), { align: 'center', size: 12.5, color: c.blue, bg: true, mono: true });
              });
              p.fn(g, { color: c.blue, width: 2.6, from: -0.2, to: 4.62 });
              // 切线：只看 x 附近
              p.group(1 - k, () => {
                p.line(x, y, m, { color: c.green, width: 2.2, px: 150 });
                const run = x > 3.5 ? -0.7 : 0.7;
                p.seg(x, y, x + run, y, { color: c.gold, width: 1.4, dash: [4, 4] });
                p.seg(x + run, y, x + run, y + m * run, { color: c.green, width: 1.8 });
                p.label('斜率 ' + U.fmt(m, 2, { fixed: true }), x + run, y + m * run / 2, { dx: run > 0 ? 9 : -9, align: run > 0 ? 'left' : 'right', size: 12.5, color: c.green, bg: true, mono: true });
              });
              header(p, c);
            },
          });
          /** 顶上一行小标题：求切线 ⇄ 求面积 */
          function header(p, c) {
            const short = p.W < 520, y0 = 19;
            p.labelPx(short ? '求切线' : '求切线 · 一点有多陡', p.W * 0.25, y0, { align: 'center', size: 12.5, color: k < 0.5 ? c.green : c.muted, alpha: 0.45 + 0.55 * (1 - k) });
            p.labelPx(short ? '求面积' : '求面积 · 一段有多大', p.W * 0.75, y0, { align: 'center', size: 12.5, color: k >= 0.5 ? c.blue : c.muted, alpha: 0.45 + 0.55 * k });
            const cx = p.W / 2, w = 17;
            p.arrow(p.ix(cx - w), p.iy(y0 - 4), p.ix(cx + w), p.iy(y0 - 4), { color: c.gold, width: 1.3, head: 6, glow: false });
            p.arrow(p.ix(cx + w), p.iy(y0 + 4), p.ix(cx - w), p.iy(y0 + 4), { color: c.gold, width: 1.3, head: 6, glow: false });
            p.labelPx('互逆？', cx, y0 + 19, { align: 'center', size: 11, color: c.gold, alpha: seen.area ? 1 : 0.45 });
          }
          p.handle({
            get: () => [x, U.lerp(g(x), 0, k)],
            set: nx => { x = U.clamp(nx, 0.2, 4.4); upd(); },
            color: 'gold', onEnd: () => { ctx.state.x = x; ctx.save(); },
          });
          const seg = W.seg([{ label: '看斜率', value: 'slope' }, { label: '看面积', value: 'area' }], { value: 'slope', onChange: setMode });
          F.controls.append(seg);
          F.setCaption('同一条曲线，两种问法：切线只看金点附近，面积要把左边一整段都算进来。拖动金点，再切换着看。');
          const ro = W.readouts(fig);
          const rx = W.readout('$x$', { parent: ro, color: 'gold' });
          const rm = W.readout('切线斜率', { parent: ro, color: 'green' });
          const ra = W.readout('左边的面积', { parent: ro, color: 'blue' });
          function setMode(v) {
            seen[v] = true;
            const from = k, to = v === 'area' ? 1 : 0;
            if (tw) tw.stop();
            tw = U.tween(560, e => { k = from + (to - from) * e; p.request(); }, null, U.smoother);
          }
          function upd() {
            rx.set(U.fmt(x, 2, { fixed: true }));
            rm.set(U.fmt(dslope(g, x), 3, { fixed: true }));
            ra.set(U.fmt(G(x), 3, { fixed: true }));
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：面积函数 ================= */
      {
        id: 'accum', kind: 'lesson', title: '面积函数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '前两章里，每块面积都要从头算：$\\int_0^1$ 算一遍，$\\int_0^2$ 又算一遍。可右端点往右挪一点，面积只是多出一点。**与其一块一块地问，不如让右端点动起来**，看面积怎样跟着变。' });
          U.paras(text, ['固定左端点 $a$，让右端点 $\\cx{x}$ 自由移动。每一个 $x$ 都对应一块面积，于是得到一个新的函数：']);
          W.keybox(text, {
            title: '面积函数', tex: '\\cv{A(\\cx{x})}=\\int_a^{\\cx{x}}\\cf{f(t)}\\,dt',
            note: '积分号里的变量改叫 $t$，因为 $x$ 已经被右端点占用了。$t$ 只是 $a$ 到 $x$ 之间扫过的位置，换成什么字母都一样。',
          });
          U.paras(text, [
            '拖动右图的金点，或者按"扫一遍"：{t|朱色竖线}往右扫，身后的面积一路累计，下图描出 $\\cv{A(x)}$ 的图像。',
            '它是一个货真价实的函数：可以画图，可以问它在哪里增、哪里减、哪里最陡——卷一的那一套，全都用得上。',
          ]);
          W.quiz(text, {
            q: '选"有正有负"。在 $f(x)<0$ 的那一段，$A(x)$ 怎样变化？',
            options: ['继续增大', '减小', '保持不变', '立刻变成负数'],
            answer: 1, cols: 2,
            explain: '$x$ 轴下方的面积带负号（第二章）。竖线扫过那里，累计的面积在**减少**；但 $A(x)$ 本身不一定是负的，要看之前攒下了多少。',
          });
          W.callout(text, { kind: 'note', title: '钟形曲线的面积函数', text: '选"钟形"从 $a=0$ 扫起：紫色曲线越爬越慢，最后停在约 $0.886$ 的高度——这个数的来历，第七章揭晓。棣莫弗要的那块面积，就藏在这条 S 形曲线的高度差里。' });

          const X1 = 3.6;
          const PRE = {
            hill: { label: '一座小山', f: t => 0.45 + 1.15 * Math.exp(-1.6 * (t - 1.6) * (t - 1.6)), fy: [-0.4, 1.85], Ay: [-0.4, 3.6] },
            wave: { label: '有正有负', f: t => 0.25 + 1.05 * Math.sin(1.7 * t), fy: [-1.12, 1.55], Ay: [-0.32, 2.05] },
            bell: { label: '钟形 $\\mathrm e^{-t^2}$', f: t => Math.exp(-t * t), fy: [-0.3, 1.3], Ay: [-0.15, 1.08] },
          };
          const ACC = {};
          const accOf = kk => ACC[kk] || (ACC[kk] = accumulator(PRE[kk].f, 0, 0, X1 + 0.3));
          let key = PRE[ctx.state.key] ? ctx.state.key : 'hill', x = 1.2, maxX = 1.2, anim = null;
          let f = PRE[key].f, A = accOf(key);

          const F = W.figure(fig, { title: '右端点动起来', legend: [['blue', '$f$'], ['accent', '竖线'], ['violet', '$A(x)$']] });
          const top = new Plot(F.body, {
            xmin: -0.25, xmax: X1 + 0.25, ymin: PRE[key].fy[0], ymax: PRE[key].fy[1], height: 228, ylabel: 'f',
            draw(p) {
              const c = C();
              signedShade(p, f, 0, x, .26);
              p.fn(f, { color: c.blue, width: 2.6, from: -0.1, to: X1 + 0.2 });
              p.seg(x, 0, x, f(x), { color: c.accent, width: 2.4 });
              // 面积的值记在面积里：放在扫过部分最高处的下方
              if (x > 0.55) {
                let tm = 0, fm = -Infinity;
                for (let i = 0; i <= 40; i++) { const t = x * i / 40, y = f(t); if (y > fm) { fm = y; tm = t; } }
                tm = U.clamp(tm, Math.min(0.32, x / 2), x - 0.22);
                if (f(tm) > 0.42) p.tex('lA', '\\cv{A(x)}', tm, f(tm) * 0.42, { size: 15, alpha: U.smooth((x - 0.55) / 0.3) });
              }
            },
          });
          const bot = new Plot(F.body, {
            xmin: -0.25, xmax: X1 + 0.25, ymin: PRE[key].Ay[0], ymax: PRE[key].Ay[1], height: 200, ylabel: 'A',
            draw(p) {
              const c = C();
              if (maxX > X1 - 0.05) p.fn(A, { from: 0, to: X1, color: c.violet, width: 1.6, alpha: .3, dash: [5, 5] });
              if (x > 0) p.fn(A, { from: 0, to: x, color: c.violet, width: 2.6 });
              p.seg(x, 0, x, A(x), { color: Theme.a('violet', .5), width: 1, dash: [3, 4] });
              p.label(U.fmt(A(x), 3, { fixed: true }), x, A(x), { dx: x > X1 - 0.6 ? -12 : 12, dy: -14, align: x > X1 - 0.6 ? 'right' : 'left', size: 12, color: c.violet, mono: true, bg: true });
            },
          });
          top.handle({ get: () => [x, 0], set: nx => { stop(); x = U.clamp(nx, 0, X1); track(); }, color: 'gold' });
          bot.handle({ get: () => [x, A(x)], set: nx => { stop(); x = U.clamp(nx, 0, X1); track(); }, color: 'violet' });

          const play = W.playBtn(on => {
            if (on) {
              if (x >= X1 - 1e-3) x = 0;
              anim = U.loop(dt => {
                x = Math.min(X1, x + dt * X1 / 5.5);
                track();
                if (x >= X1) { play.playing = false; anim = null; return false; }
              });
            } else stop();
          }, { small: true, label: '扫一遍' });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          const seg = W.seg(Object.keys(PRE).map(kk => ({ label: PRE[kk].label, value: kk })), {
            value: key,
            onChange: v => {
              stop(); key = v; f = PRE[v].f; A = accOf(v); maxX = x;
              ctx.state.key = v; ctx.save();
              top.setView(-0.25, X1 + 0.25, ...PRE[v].fy);
              bot.setView(-0.25, X1 + 0.25, ...PRE[v].Ay);
              track();
            },
          });
          F.controls.append(seg, play);
          F.setCaption('这里取 $a=0$。$x$ 轴上方的面积记正（蓝），下方记负（朱）；下图的高度，就是累计到 $x$ 的面积。');
          const ro = W.readouts(fig);
          const rx = W.readout('$x$', { parent: ro, color: 'gold' });
          const rf = W.readout('$f(x)$', { parent: ro, color: 'blue' });
          const rA = W.readout('$A(x)$', { parent: ro, color: 'violet', big: true });
          function track() {
            maxX = Math.max(maxX, x);
            if (maxX >= X1 - 0.1) ctx.award('i3-area');
            rx.set(U.fmt(x, 2, { fixed: true }));
            rf.set(U.fmt(f(x), 3, { fixed: true }));
            rA.set(U.fmt(A(x), 4, { fixed: true }));
            top.request(); bot.request();
          }
          track();
        },
      },

      /* ================= 3 探索：面积长得多快 ================= */
      {
        id: 'slope', kind: 'play', title: '面积长得多快',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '紫色曲线时陡时缓。想知道它在一点有多陡，卷一的办法是求导。可 $A(x)$ 是一块块面积凑出来的，**没有公式**——不知道公式，怎么求导？' });
          U.paras(text, [
            '回到导数最初的定义：让 $x$ 往前挪一小步 $\\cx{h}$，看 $A$ 变了多少，再除以 $h$。',
            '$A$ 的改变量 $\\ct{\\Delta A}=A(x+h)-A(x)$，就是右图那条朱色细条的面积。',
            '细条窄的时候，几乎就是一个矩形：宽 $\\cx{h}$，高 $\\cf{f(x)}$（金色虚线框）。所以 $$\\ct{\\Delta A}\\approx\\cf{f(x)}\\,\\cx{h},\\qquad \\frac{\\ct{\\Delta A}}{\\cx{h}}\\approx\\cf{f(x)}.$$',
            '把 $h$ 往 0 拖。下图里，$\\frac{\\Delta A}{h}$ 是紫色曲线的割线斜率；它的极限，就是 $A$ 在 $x$ 处的切线斜率。它会停在哪个数上？',
          ]);

          const f = t => 0.75 + 0.5 * Math.sin(1.6 * t - 0.5) + 0.06 * t;
          const Aa = accumulator(f, 0, 0, 4.3);
          let x = ctx.state.x != null ? ctx.state.x : 1.35, h = 0.7;
          let told = ctx.has('i3-ftc1') || !!ctx.state.told;
          const F = W.figure(fig, { title: '右端点往前挪一小步', legend: [['blue', '$f$'], ['accent', '$\\Delta A$'], ['violet', '$A$'], ['green', '切线']] });
          const top = new Plot(F.body, {
            xmin: -0.2, xmax: 4.2, ymin: -0.42, ymax: 1.62, height: 240, ylabel: 'f',
            draw(p) {
              const c = C(), fx = f(x);
              p.shade(f, 0, x, { fill: Theme.a('blue', .16) });
              p.shade(f, x, x + h, { fill: Theme.a('accent', .42) });
              p.rect(x, 0, h, fx, { color: c.gold, width: 1.4, dash: [5, 4] });
              p.fn(f, { color: c.blue, width: 2.6, from: -0.1, to: 4.15 });
              p.seg(x, 0, x, fx, { color: c.accent, width: 2 });
              if (p.sx(h) > 30) p.measure(x, -0.17, x + h, -0.17, 'h', { color: c.gold });
              if (p.sx(h) > 36) p.tex('ldA', '\\ct{\\Delta A}', x + h / 2, fx * 0.45, { size: 15 });
            },
          });
          const bot = new Plot(F.body, {
            xmin: -0.2, xmax: 4.2, ymin: -0.35, ymax: 4.0, height: 232, ylabel: 'A',
            draw(p) {
              const c = C(), Ax = Aa(x), Ah = Aa(x + h), m = (Ah - Ax) / h, s = f(x);
              const near = U.smooth((0.06 - h) / 0.05);
              p.fn(Aa, { color: c.violet, width: 2.6, from: 0, to: 4.15 });
              p.line(x, Ax, s, { color: c.green, width: 2.2, px: 170, alpha: 0.3 + 0.7 * near });
              p.line(x, Ax, m, { color: c.accent, width: 1.6, px: 220, alpha: 1 - near });
              p.seg(x, Ax, x + h, Ax, { color: c.gold, width: 1.6, alpha: 1 - 0.8 * near });
              p.seg(x + h, Ax, x + h, Ah, { color: c.accent, width: 2.4, alpha: 1 - 0.8 * near });
              p.dot(x + h, Ah, { color: c.accent, r: 4, alpha: 1 - near });
              if (p.sy(Ah - Ax) > 24) p.tex('ldA2', '\\ct{\\Delta A}', x + h, (Ax + Ah) / 2, { dx: 8, ax: 0, size: 14 });
              if (p.sx(h) > 24) p.tex('lh2', '\\cx{h}', x + h / 2, Ax, { dy: 9, ay: 0, size: 14 });
              if (near > 0.5) p.label('切线斜率 = f(x)', x, Ax, { dx: -14, dy: -16, align: 'right', size: 12, color: c.green, bg: true, alpha: near });
            },
          });
          top.handle({ get: () => [x, 0], set: nx => { x = U.clamp(nx, 0.3, 3.1); upd(); }, color: 'gold', onEnd: () => { ctx.state.x = x; ctx.save(); } });
          bot.handle({ get: () => [x, Aa(x)], set: nx => { x = U.clamp(nx, 0.3, 3.1); upd(); }, color: 'violet', onEnd: () => { ctx.state.x = x; ctx.save(); } });
          const sl = W.slider({ label: '$h$', min: 0.002, max: 1, log: true, value: h, color: 'gold', fmt: fmtH, onInput: v => { h = v; upd(); } });
          F.controls.append(sl);
          const ro = W.readouts(fig);
          const rd = W.readout('$\\Delta A$', { parent: ro, color: 'accent' });
          const rr = W.readout('$f(x)\\cdot h$', { parent: ro, color: 'gold' });
          const rq = W.readout('$\\Delta A/h$', { parent: ro, color: 'accent', big: true });
          const rf = W.readout('$f(x)$', { parent: ro, color: 'blue', big: true });
          function upd() {
            const dA = Aa(x + h) - Aa(x);
            rd.set(U.sig(dA, 4)); rr.set(U.sig(f(x) * h, 4));
            rq.set(fx4(dA / h)); rf.set(fx4(f(x)));
            top.request(); bot.request();
            if (!told && h < 0.01) { told = true; ctx.state.told = true; ctx.save(); reveal(); ctx.award('i3-ftc1'); }
          }
          function reveal() {
            const tmp = el('div');
            U.paras(tmp, ['……停在 $\\cf{f(x)}$——蓝色曲线在 $x$ 处的**高度**。拖动金点换一个 $x$，次次如此。']);
            W.keybox(tmp, {
              title: '微积分基本定理 · 第一部分', tex: '\\frac{d}{d\\cx{x}}\\int_a^{\\cx{x}}\\cf{f(t)}\\,dt=\\cf{f(\\cx{x})}',
              note: "也就是 $\\cd{A'(x)}=\\cf{f(x)}$：**面积长得多快，取决于此处曲线有多高。**",
            });
            W.callout(tmp, { kind: 'key', title: '莱布尼茨的记号', text: '竖线往前扫 $dx$，扫过一条高 $f(x)$、宽 $dx$ 的细条：$dA=f(x)\\,dx$。两边除以 $dx$，就是 $\\frac{dA}{dx}=f(x)$——莱布尼茨的记号，几乎把定理写在了脸上。' });
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          if (told) reveal();
          upd();
        },
      },

      /* ================= 4 讲解：用原函数算面积 ================= */
      {
        id: 'ftc2', kind: 'lesson', title: '用原函数算面积',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第一章为了算出 $\\int_0^1x^2\\,dx=\\frac13$，先推平方和公式，再取极限，绕了一大圈。换成 $\\sin x$、$\\mathrm e^x$，又得各想各的办法。**有没有一条通用的捷径？**' });
          U.paras(text, [
            '上一幕说：面积函数 $A$ 的导数是 $f$。假如我们恰好**认识**一个函数 $F$，它的导数也是 $f$——比如 $f(x)=x^2$ 时，$F(x)=\\frac{x^3}{3}$——那 $F$ 和 $A$ 是什么关系？',
            '两者导数处处相等，所以差 $A-F$ 的导数处处为 0：它的图像哪里都不升不降，只能是一条水平线。于是 $\\cv{A(x)=F(x)+C}$。',
            '令 $x=a$：$A(a)=0$，所以 $C=-F(a)$。再令 $x=b$，就得到：',
          ]);
          W.keybox(text, {
            title: '微积分基本定理 · 第二部分', tex: '\\int_a^b\\cf{f(x)}\\,dx=\\cv{F(b)}-\\cv{F(a)}',
            note: '$F$ 叫作 $f$ 的**原函数**：任何一个导数等于 $f$ 的函数都行。常记作 $\\big[F(x)\\big]_a^b$。',
          });
          U.paras(text, [
            '第一章那道题，现在一行就够：$$\\int_0^1x^2\\,dx=\\Big[\\frac{x^3}{3}\\Big]_0^1=\\frac13-0=\\frac13.$$',
            '右图可以换函数、拖动 $a$ 和 $b$，还可以给 $F$ 加上一个常数 $C$：紫色曲线整体上下平移，两个高度一起变，**差却不变**，始终等于蓝色的面积。',
          ]);
          W.numInput(text, {
            label: '试一试：$\\int_0^{\\pi/2}\\cos x\\,dx=$', answer: 1, tol: 1e-3,
            okText: '✓ ' + U.md('$\\big[\\sin x\\big]_0^{\\pi/2}=1-0=1$'),
            noText: () => '✗ ' + U.md("想想谁的导数是 $\\cos x$：$(\\sin x)'=\\cos x$。"),
            onResult: ok => { if (ok) ctx.award('i3-ftc2'); },
          });

          const FUN = {
            sq: { label: '$x^2$', f: x => x * x, F: x => x * x * x / 3, ftex: 'x^2', Ftex: '\\frac{x^3}{3}', a: 0, b: 1, lim: [-0.2, 1.55], v: [-0.35, 1.8], fy: [-0.34, 2.6], Fy: [-1.3, 2.5] },
            sin: { label: '$\\sin x$', f: Math.sin, F: x => -Math.cos(x), ftex: '\\sin x', Ftex: '-\\cos x', a: 0, b: Math.PI, lim: [-0.2, 3.5], v: [-0.4, 3.85], fy: [-0.5, 1.35], Fy: [-2.3, 2.3] },
            exp: { label: '$\\mathrm e^x$', f: Math.exp, F: Math.exp, ftex: '\\mathrm e^x', Ftex: '\\mathrm e^x', a: 0, b: 1, lim: [-1.2, 1.4], v: [-1.35, 1.62], fy: [-0.45, 4.3], Fy: [-1.15, 5.3] },
          };
          let key = FUN[ctx.state.key] ? ctx.state.key : 'sq', a = FUN[key].a, b = FUN[key].b, Cs = 0;
          const Fn = () => FUN[key];
          const G = t => Fn().F(t) + Cs;
          const area = () => V2.simpson(Fn().f, a, b, 400);

          const Fg = W.figure(fig, { title: '面积 = 两个高度之差', legend: [['blue', '$f$ 与面积'], ['violet', '原函数 $F$']] });
          const top = new Plot(Fg.body, {
            xmin: FUN[key].v[0], xmax: FUN[key].v[1], ymin: FUN[key].fy[0], ymax: FUN[key].fy[1], height: 208, ylabel: 'f',
            draw(p) {
              const c = C(), fn = Fn();
              signedShade(p, fn.f, a, b, .3);
              p.fn(fn.f, { color: c.blue, width: 2.6 });
            },
          });
          const bot = new Plot(Fg.body, {
            xmin: FUN[key].v[0], xmax: FUN[key].v[1], ymin: FUN[key].Fy[0], ymax: FUN[key].Fy[1], height: 204, ylabel: 'F',
            draw(p) {
              const c = C(), Fa = G(a), Fb = G(b), ar = area();
              const d = (p.v.xmax - p.v.xmin) * 0.034;
              p.fn(G, { color: c.violet, width: 2.6 });
              p.seg(a, 0, a, Fa, { color: Theme.a('violet', .7), width: 1.2, dash: [3, 4] });
              p.seg(b, 0, b, Fb, { color: Theme.a('violet', .7), width: 1.2, dash: [3, 4] });
              p.seg(a, Fa, b + 2.6 * d, Fa, { color: Theme.a('violet', .5), width: 1, dash: [5, 5] });
              p.seg(b + d, Fa, b + d, Fb, { color: c.violet, width: 4, cap: 'butt' });
              p.seg(b + 2 * d, Fa, b + 2 * d, Fa + ar, { color: c.blue, width: 4, cap: 'butt', alpha: .9 });
              p.dot(a, Fa, { color: c.violet, r: 4.5 });
              p.dot(b, Fb, { color: c.violet, r: 4.5 });
              p.tex('lFa', '\\cv{F(a)}', a, Fa, { dx: -9, dy: -12, ax: 1, size: 14 });
              p.tex('lFb', '\\cv{F(b)}', b, Fb, { dx: -9, dy: -12, ax: 1, size: 14 });
            },
          });
          const clampAB = () => { const L0 = Fn().lim; a = U.clamp(a, L0[0], L0[1] - 0.1); b = U.clamp(b, a + 0.05, L0[1]); };
          top.handle({ get: () => [a, 0], set: nx => { a = Math.min(nx, b - 0.05); clampAB(); upd(); }, color: 'gold', label: 'a', ldx: -20, onEnd: () => ctx.award('i3-ftc2') });
          top.handle({ get: () => [b, 0], set: nx => { b = Math.max(nx, a + 0.05); clampAB(); upd(); }, color: 'gold', label: 'b', onEnd: () => ctx.award('i3-ftc2') });
          const eq = el('div', { class: 'ftc-eq' });
          Fg.el.insertBefore(eq, Fg.controls);
          const seg = W.seg(Object.keys(FUN).map(kk => ({ label: FUN[kk].label, value: kk })), {
            value: key,
            onChange: v => {
              key = v; a = FUN[v].a; b = FUN[v].b;
              ctx.state.key = v; ctx.save();
              const fn = FUN[v];
              top.setView(fn.v[0], fn.v[1], ...fn.fy);
              bot.setView(fn.v[0], fn.v[1], ...fn.Fy);
              upd();
            },
          });
          const sc = W.slider({ label: '常数 $C$', min: -1, max: 1, step: 0.01, value: 0, color: 'violet', onInput: v => { Cs = v; upd(); } });
          Fg.controls.append(seg, sc);
          const ro = W.readouts(fig);
          const rA = W.readout('蓝色面积（数值积分）', { parent: ro, color: 'blue' });
          const rFb = W.readout('$F(b)$', { parent: ro, color: 'violet' });
          const rFa = W.readout('$F(a)$', { parent: ro, color: 'violet' });
          const rD = W.readout('$F(b)-F(a)$', { parent: ro, color: 'violet', big: true });
          const n2 = v => U.fmt(v, 2);
          const n3 = v => U.fmt(v, 3, { fixed: true });
          const par = v => (v < 0 ? '(' + n3(v) + ')' : n3(v));
          function upd() {
            const fn = Fn(), Fa0 = fn.F(a), Fb0 = fn.F(b);
            rA.set(n3(area()));
            rFb.set(n3(G(b))); rFa.set(n3(G(a))); rD.set(n3(G(b) - G(a)));
            eq.innerHTML = U.tex('\\int_{' + n2(a) + '}^{' + n2(b) + '}\\cf{' + fn.ftex + '}\\,dx=\\Big[\\cv{' + fn.Ftex + '}\\Big]_{' + n2(a) + '}^{' + n2(b) + '}=' + n3(Fb0) + '-' + par(Fa0) + '=' + n3(Fb0 - Fa0), false);
            top.request(); bot.request();
          }
          upd();
        },
      },

      /* ================= 5 证明：一张图看懂基本定理 ================= */
      {
        id: 'proof', kind: 'proof', title: '一张图看懂基本定理',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么还要证明', text: '前面说"细条几乎是一个矩形"。可"几乎"不是证明：它到底差多少？要让论证站得住，得把约等号换成**两个不等号**。' });
          U.paras(text, ['右图把细条夹在两个矩形之间：里面的矩形高 $\\cx{m_h}$，是 $f$ 在细条上的最小值；外面的高 $\\cx{M_h}$，是最大值。']);
          W.steps(text, [
            '设 $f$ 连续。在细条 $[x,x+h]$ 上，$f$ 有最小值 $\\cx{m_h}$ 和最大值 $\\cx{M_h}$。',
            '细条夹在两个矩形之间：$\\cx{m_h}\\,h\\le\\ct{\\Delta A}\\le\\cx{M_h}\\,h$。',
            '同除以 $h$：$\\cx{m_h}\\le\\dfrac{\\ct{\\Delta A}}{h}\\le\\cx{M_h}$。',
            '$h\\to0$ 时，细条缩成一点。$f$ 连续，所以 $m_h$ 和 $M_h$ 都趋于 $\\cf{f(x)}$。',
            "夹在中间的 $\\frac{\\Delta A}{h}$ 别无选择，也趋于 $f(x)$：$\\cd{A'(x)}=\\cf{f(x)}$。（$h<0$ 时细条在 $x$ 左边，论证一样。）",
          ]);
          W.callout(text, { kind: 'think', title: '连续性用在哪里', text: '第 4 步。假如 $f$ 在 $x$ 处跳了一下，右边的细条夹出右侧的高度，左边的细条夹出左侧的高度，两者不相等：$A$ 在这里折出一个尖角，没有导数。' });
          W.qed(text);

          const f = t => 1.05 + 0.6 * Math.sin(1.4 * t - 0.3);
          const Af = accumulator(f, 0, 0, 4.6);
          let x = ctx.state.x != null ? ctx.state.x : 1.0, h = 0.9, m = 0, M = 0;
          const ext = () => {
            let lo = Infinity, hi = -Infinity;
            for (let i = 0; i <= 96; i++) { const y = f(x + h * i / 96); if (y < lo) lo = y; if (y > hi) hi = y; }
            m = lo; M = hi;
          };
          ext();
          /** 两个矩形 + 细条：主图与放大图共用 */
          function strip(p, c, labels) {
            p.rect(x, 0, h, M, { fill: Theme.a('gold', .1), color: c.gold, width: 1.3, dash: [5, 4] });
            p.shade(f, x, x + h, { fill: Theme.a('accent', .38) });
            p.rect(x, 0, h, m, { fill: Theme.a('gold', .16), color: c.gold, width: 1.7 });
            if (labels) {
              p.tex('lM', '\\cx{M_h}', x + h, M, { dx: 8, ax: 0, size: 14 });
              p.tex('lm', '\\cx{m_h}', x + h, m, { dx: 8, ax: 0, size: 14 });
            }
          }
          const F = W.figure(fig, { title: '细条夹在两个矩形之间', legend: [['accent', '细条 $\\Delta A$'], ['gold', '内、外矩形'], ['blue', '$f$']] });
          const main = new Plot(F.body, {
            xmin: -0.2, xmax: 4.45, ymin: -0.28, ymax: 1.9, height: 238, ylabel: 'f',
            draw(p) {
              const c = C();
              p.shade(f, 0, x, { fill: Theme.a('blue', .13) });
              strip(p, c, false);
              p.fn(f, { color: c.blue, width: 2.6, from: -0.1, to: 4.4 });
              if (p.sx(h) < 60) p.label('↓ 放大', x + h, M, { dx: 8, dy: -10, size: 11, color: c.muted });
            },
          });
          const zoom = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 222, grid: false, axes: false,
            draw(p) {
              const c = C(), fx = f(x);
              strip(p, c, true);
              p.fn(f, { color: c.blue, width: 2.6 });
              p.seg(p.v.xmin, fx, p.v.xmax, fx, { color: Theme.a('blue', .55), width: 1, dash: [4, 4] });
              p.tex('lfx', '\\cf{f(x)}', x, fx, { dx: -8, ax: 1, dy: -11, size: 14 });
              p.labelPx('放大：细条的顶部（横向跟着 h 一起缩小）', 14, 16, { size: 11.5, color: c.muted });
              p.labelPx('宽 h = ' + fmtH(h), p.W - 14, p.H - 14, { align: 'right', size: 11.5, color: c.gold, mono: true });
            },
          });
          main.handle({ get: () => [x, 0], set: nx => { x = U.clamp(nx, 0.15, 3.2); upd(); }, color: 'gold', onEnd: () => { ctx.state.x = x; ctx.save(); } });
          const sl = W.slider({ label: '$h$', min: 0.003, max: 1.2, log: true, value: h, color: 'gold', fmt: fmtH, onInput: v => { h = v; upd(); } });
          F.controls.append(sl);
          const ro = W.readouts(fig);
          const rm = W.readout('$m_h$', { parent: ro, color: 'gold' });
          const rq = W.readout('$\\Delta A/h$', { parent: ro, color: 'accent', big: true });
          const rM = W.readout('$M_h$', { parent: ro, color: 'gold' });
          const rf = W.readout('$f(x)$', { parent: ro, color: 'blue' });
          function upd() {
            ext();
            const fx = f(x), Wy = Math.max(0.42, 1.2 * Math.max(M - fx, fx - m));
            zoom.setView(x - 0.32 * h, x + 1.32 * h, fx - Wy, fx + Wy);
            rm.set(fx4(m)); rM.set(fx4(M)); rf.set(fx4(fx));
            rq.set(fx4((Af(x + h) - Af(x)) / h));
            main.request(); zoom.request();
          }
          upd();
        },
      },

      /* ================= 6 应用：水库的水量 ================= */
      {
        id: 'reservoir', kind: 'world', tag: '水利', title: '水库的水量',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '汛期，上游的洪水一阵阵涌进水库。水库一边接住来水，一边开闸放水。水文站盯着两个数：**入库流量**和**出库流量**，单位是立方米每秒。',
            '库里的水，是一天一天攒出来的：$$\\cv{S(t)}=S_0+\\int_0^t\\cf{\\big(Q_{\\text{入}}-Q_{\\text{出}}\\big)}\\,d\\tau$$',
            "由基本定理，蓄水曲线的斜率就是**净流量**：$\\cd{S'(t)}=\\cf{Q_{\\text{入}}(t)-Q_{\\text{出}}(t)}$。入大于出，水位上涨；出大于入，水位回落。",
            '右图是一场洪水（数据为示意）。拖动"放水流量"：放得太少，水库会漫过库容；放得太多，汛期结束时库里又剩不下水。目标是最高不超过 52 亿立方米，汛末至少留下 30 亿。',
            "找一找：蓄水**最高**的那一刻在哪里？不在洪峰到来时，而在入库流量回落到与出库**相等**的那一刻（紫色虚线）。洪水来的这些天里入大于出，水一直在涨；过了这一刻，出大于入，水位开始回落。这正是卷一的极值条件 $S'(t)=0$。",
          ]);
          W.callout(text, { kind: 'world', title: '真实的水库', text: '大型水库汛前会把水位降下来，腾出一块专门接洪水的"防洪库容"。例如三峡水库，总库容约 393 亿立方米，其中约 221.5 亿立方米是防洪库容。调度员算的，正是这块面积。' });

          const DAYS = 20, K = 86400 / 1e8;             // 流量 1 立方米/秒持续一天 = 0.000864 亿立方米
          const S0 = 30, CAP = 52, KEEP = 30, TP = 4.5;
          const Qin = t => 1500 + 7500 * Math.pow(Math.max(0, t) / TP, 3) * Math.exp(3 * (1 - t / TP));
          const Vin = accumulator(Qin, 0, 0, DAYS, 600);  // ∫ Q入 dt（立方米/秒 · 天）
          let q = ctx.state.q || 2500, t = 6, solved = !!ctx.state.solved;
          const S = tt => S0 + K * (Vin(tt) - q * tt);
          let peak = { t: 0, S: S0 }, tEq = null;
          function analyse() {
            tEq = null;
            if (Qin(TP) > q && Qin(DAYS) < q) {
              let lo = TP, hi = DAYS;
              for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (Qin(mid) > q) lo = mid; else hi = mid; }
              tEq = (lo + hi) / 2;
            }
            peak = { t: 0, S: S(0) };
            for (let i = 1; i <= 400; i++) { const tt = DAYS * i / 400, v = S(tt); if (v > peak.S) peak = { t: tt, S: v }; }
            if (tEq != null && S(tEq) >= peak.S - 1e-9) peak = { t: tEq, S: S(tEq) };
          }
          analyse();

          const F = W.figure(fig, { title: '一场洪水（示意）', legend: [['blue', '入库流量'], ['violet', '蓄水量'], ['green', '斜率']] });
          const top = new Plot(F.body, {
            xmin: -2.7, xmax: 20.7, ymin: -900, ymax: 9900, height: 220, xlabel: 't', ylabel: 'Q', ystep: 2000,
            draw(p) {
              const c = C();
              p.shade(Qin, 0, DAYS, { g: tt => Math.min(Qin(tt), q), fill: Theme.a('blue', .3) });
              p.shade(() => q, 0, DAYS, { g: tt => Math.min(Qin(tt), q), fill: Theme.a('accent', .22) });
              p.fn(Qin, { color: c.blue, width: 2.6, from: 0, to: DAYS });
              p.seg(0, q, DAYS, q, { color: c.ink2, width: 1.8 });
              if (tEq != null) p.seg(tEq, -900, tEq, 9900, { color: Theme.a('violet', .75), width: 1.2, dash: [4, 4] });
              p.seg(t, 0, t, Math.max(Qin(t), q), { color: Theme.a('accent', .8), width: 1.4 });
              p.label('入库', TP, Qin(TP), { dx: 10, dy: -2, size: 11.5, color: c.blue });
              p.label('出库（闸门）', DAYS, q, { align: 'right', dy: -10, size: 11.5, color: c.ink2 });
              p.labelPx('立方米/秒', 10, 12, { size: 11, color: c.muted, base: 'top' });
            },
          });
          const bot = new Plot(F.body, {
            xmin: -2.7, xmax: 20.7, ymin: -5, ymax: 80, height: 216, xlabel: 't', ylabel: 'S', ystep: 20,
            draw(p) {
              const c = C();
              p.seg(0, CAP, DAYS, CAP, { color: Theme.a('accent', .85), width: 1.2, dash: [6, 5] });
              p.label('库容 ' + CAP, 0.3, CAP, { dy: -9, size: 11, color: c.accent });
              p.seg(0, KEEP, DAYS, KEEP, { color: c.muted, width: 1, dash: [2, 5] });
              p.label('汛末至少 ' + KEEP, DAYS, KEEP, { align: 'right', dy: 10, size: 11, color: c.muted });
              p.shade(tt => Math.max(S(tt), CAP), 0, DAYS, { g: () => CAP, fill: Theme.a('accent', .25) });
              p.fn(S, { color: c.violet, width: 2.6, from: 0, to: DAYS });
              p.fn(tt => (S(tt) > CAP ? S(tt) : NaN), { color: c.accent, width: 2.6, from: 0, to: DAYS });
              if (tEq != null) p.seg(tEq, -5, tEq, 80, { color: Theme.a('violet', .55), width: 1, dash: [4, 4] });
              p.line(t, S(t), K * (Qin(t) - q), { color: c.green, width: 2.2, px: 62 });
              p.label('最高 ' + U.fmt(peak.S, 1, { fixed: true }), peak.t, peak.S, { dy: -14, align: 'center', size: 11.5, color: peak.S > CAP ? c.accent : c.violet, bg: true });
              p.labelPx('亿立方米', 10, 12, { size: 11, color: c.muted, base: 'top' });
            },
          });
          top.handle({ get: () => [t, 0], set: nx => { t = U.clamp(nx, 0, DAYS); upd(); }, color: 'gold' });
          bot.handle({ get: () => [t, S(t)], set: nx => { t = U.clamp(nx, 0, DAYS); upd(); }, color: 'violet' });
          const sl = W.slider({
            label: '放水流量', min: 1500, max: 5500, step: 50, value: q, fmt: v => U.fmt(v, 0) + ' m³/s',
            onInput: v => { q = v; upd(); }, onChange: () => { ctx.state.q = q; ctx.save(); },
          });
          F.controls.append(sl);
          F.setCaption('蓝色的面积存进水库，朱色的面积从库里多放走。拖动时间点看绿色切线：它的斜率就是此刻的净流量。');
          const ro = W.readouts(fig);
          const rt = W.readout('时刻', { parent: ro, color: 'gold' });
          const rn = W.readout('净流量（即斜率）', { parent: ro, color: 'green' });
          const rM = W.readout('最高蓄水', { parent: ro, color: 'violet' });
          const rE = W.readout('汛末蓄水', { parent: ro, color: 'violet' });
          const tint = (r, bad) => { r.classList.toggle('c-accent', bad); r.classList.toggle('c-violet', !bad); };
          function upd() {
            analyse();
            const end = S(DAYS);
            rt.set('第 ' + U.fmt(t, 1, { fixed: true }) + ' 天');
            rn.set(sgn(Qin(t) - q, 0) + ' m³/s');
            rM.set(U.fmt(peak.S, 1, { fixed: true }) + ' 亿 m³'); tint(rM, peak.S > CAP);
            rE.set(U.fmt(end, 1, { fixed: true }) + ' 亿 m³'); tint(rE, end < KEEP);
            top.request(); bot.request();
            if (!solved && peak.S <= CAP && end >= KEEP) {
              solved = true; ctx.state.solved = true; ctx.save();
              const c1 = W.callout(null, { kind: 'good', title: '守住了', text: '最高蓄水出现在洪峰过后好几天：恰好是入库流量回落到你设定的放水流量的那一刻（紫色虚线），$S\'(t)=0$。之后出大于入，水位开始回落。' });
              if (!ctx.more([c1])) text.appendChild(c1);
            }
          }
          upd();
        },
      },

      /* ================= 7 趣题：速度表与里程表 ================= */
      {
        id: 'odometer', kind: 'puzzle', title: '速度表与里程表',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '汽车仪表盘上有两块表：**速度表**告诉你此刻开得多快，**里程表**告诉你一共走了多远。',
            '它们正好是基本定理的两头：里程是速度曲线下的面积，速度是里程曲线的斜率。来考考眼力——可以点选项，也可以直接点右图里的小图。',
          ]);

          const TT = 10;
          const ss = u => { u = U.clamp(u, 0, 1); return u * u * (3 - 2 * u); };
          const v1 = t => 60 * ss(t / 2.4) * ss((TT - t) / 3.2);
          const d1 = accumulator(t => v1(t) / 60, 0, 0, TT);
          const D1 = d1(TT);
          const v2 = t => 30 * ss(t / 0.9) * ss((3.2 - t) / 0.8) + 72 * ss((t - 5.2) / 1.0) * ss((TT - t) / 1.2);
          const d2 = accumulator(t => v2(t) / 60, 0, 0, TT);
          const D2 = d2(TT);
          const ROUNDS = [
            {
              given: { f: v1, max: 70, color: 'blue', label: '速度（千米/时）' },
              cands: [t => D1 * v1(t) / 60, d1, t => D1 * (1 - Math.exp(-t / 2.2)) / (1 - Math.exp(-TT / 2.2))],
              cmax: D1 * 1.15, ccolor: 'violet', clabel: '里程', answer: 1,
            },
            {
              given: { f: d2, max: D2 * 1.15, color: 'violet', label: '里程（千米）' },
              cands: [t => 72 * d2(t) / D2, t => 72 * ss(t / 0.9) * ss((3.2 - t) / 0.8) + 30 * ss((t - 5.2) / 1.0) * ss((TT - t) / 1.2), v2],
              cmax: 82, ccolor: 'blue', clabel: '速度', answer: 2,
            },
          ];
          const GIVEN = [0.085, 0.6, 0.865, 0.31];
          const CAND = [0, 1, 2].map(i => [0.05 + i * 0.32, 0.09, 0.26, 0.3]);
          let round = 0, answered = false, el0 = 0, clock = 0, anim = null, quizBox = null;

          const F = W.figure(fig, { title: '这是速度图——哪张是里程图？' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 420, grid: false, axes: false, cursor: 'pointer',
            draw(p) {
              const c = C(), R = ROUNDS[round];
              const u = answered ? U.clamp((clock - el0 - 0.4) / 4.2, 0, 1) : 0;
              const tm = TT * U.smooth(u);
              // 题目给出的图
              panel(p, GIVEN, R.given.f, R.given.max, c[R.given.color], 1, null);
              p.label(R.given.label, GIVEN[0], GIVEN[1] + GIVEN[3], { dy: -2, size: 11.5, color: c.muted, base: 'bottom' });
              p.label('时间（分钟）', GIVEN[0] + GIVEN[2], GIVEN[1], { dy: 12, align: 'right', size: 11, color: c.muted });
              if (answered && u > 0) {
                const X = tt => GIVEN[0] + tt / TT * GIVEN[2], Y = v => GIVEN[1] + v / R.given.max * GIVEN[3];
                if (round === 0) {
                  p.shade(xw => Y(v1((xw - GIVEN[0]) / GIVEN[2] * TT)), X(0), X(tm), { g: () => GIVEN[1], fill: Theme.a('blue', .3) });
                } else {
                  const sw = (v2(tm) / 60) * (GIVEN[3] / R.given.max) / (GIVEN[2] / TT);
                  p.line(X(tm), Y(d2(tm)), sw, { color: c.green, width: 2, span: 0.07 });
                }
                p.seg(X(tm), GIVEN[1], X(tm), Y(R.given.f(tm)), { color: c.accent, width: 1.4 });
              }
              // 三张候选
              R.cands.forEach((fn, i) => {
                const ok = i === R.answer;
                const al = answered ? (ok ? 1 : 0.28) : 1;
                panel(p, CAND[i], fn, R.cmax, c[R.ccolor], al, answered && ok ? tm : null);
                p.label('ABC'[i], CAND[i][0], CAND[i][1] + CAND[i][3], { dy: -3, size: 13, weight: '700', color: c.ink, alpha: al, base: 'bottom', num: true });
                p.label(R.clabel, CAND[i][0] + 0.035, CAND[i][1] + CAND[i][3], { dy: -3, size: 10.5, color: c.muted, alpha: al, base: 'bottom' });
                if (answered && ok) p.label('✓ 正确', CAND[i][0] + CAND[i][2], CAND[i][1] + CAND[i][3], { dy: -3, align: 'right', size: 11.5, color: c.ink, base: 'bottom' });
              });
            },
          });
          /** 一张小图：坐标轴 + 曲线；trace 不为空时，把 0..trace 那一段描粗，并在端点放一个点 */
          function panel(p, r, fn, ymax, color, alpha, trace) {
            const X = tt => r[0] + tt / TT * r[2], Y = v => r[1] + v / ymax * r[3];
            p.group(alpha, () => {
              p.seg(r[0], r[1], r[0] + r[2], r[1], { color: Theme.c.axis, width: 1 });
              p.seg(r[0], r[1], r[0], r[1] + r[3], { color: Theme.c.axis, width: 1 });
              p.param(X, tt => Y(fn(tt)), 0, TT, { color, width: trace != null ? 1.4 : 2.2, n: 160, alpha: trace != null ? 0.5 : 1 });
              if (trace != null && trace > 0.01) {
                p.param(X, tt => Y(fn(tt)), 0, trace, { color, width: 2.6, n: 120 });
                p.dot(X(trace), Y(fn(trace)), { color, r: 4 });
              }
            });
          }
          p.pointer({
            down: (x, y) => {
              if (answered || !quizBox) return;
              const i = CAND.findIndex(r => x >= r[0] - 0.01 && x <= r[0] + r[2] + 0.01 && y >= r[1] - 0.04 && y <= r[1] + r[3] + 0.06);
              const btns = quizBox.querySelectorAll('.quiz-opt');
              if (i >= 0 && btns[i]) btns[i].click();
            },
          });
          const nextBtn = W.btn('下一题：反过来', () => toRound(1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          F.controls.append(nextBtn);
          F.setCaption('上面是题目给出的图，下面是三张候选。答完之后，时间点会走一遍，让你看清两张图怎样对应。');

          function ask(r) {
            const R = r === 0
              ? { q: '右图上方是一段 10 分钟行程的**速度**图。下面三张图，哪一张是同一段行程的**里程**图？', ex: '对。速度一直为正，里程就一直增加；中间速度最大的那几分钟，里程长得最快、图像最陡；最后车停下，里程图变平。', wr: '是图 B。速度一直为正，里程只增不减（A 却在后半段往回掉）；刚起步时速度是 0，里程图开头应该是平的（C 一开始就最陡）。' }
              : { q: '反过来：上方是另一段行程的**里程**图，中途停过一次车。哪一张是它的**速度**图？', ex: '对。速度是里程图的斜率：中间那两分钟里程图是平的，速度为 0；后半段比前半段陡，速度更大。', wr: '是图 C。速度是里程图的**斜率**，不是它的高度：里程图平的那两分钟，速度为 0（A 照搬了里程图的形状）；后半段更陡，速度更大（B 把快慢弄反了）。' };
            const box = W.quiz(null, { q: R.q, options: ['图 A', '图 B', '图 C'], answer: ROUNDS[r].answer, explain: R.ex, wrongExplain: R.wr, onResult: () => onAnswer(r) });
            box.classList.add('ftc-q3');
            return box;
          }
          function onAnswer(r) {
            answered = true; el0 = clock;
            if (!anim) anim = U.loop((dt, tot) => { clock = tot; if (clock - el0 < 5.4) p.render(); });
            if (r === 0) nextBtn.style.display = '';
            else {
              ctx.state.done = true; ctx.save();
              const tmp = el('div');
              W.callout(tmp, { kind: 'key', title: '看图的口诀', text: '**里程图在速度为正处上升，速度最大处最陡，速度为 0 处变平。**反过来，速度图的高度，就是里程图的斜率。' });
              W.callout(tmp, { kind: 'note', title: '里程表只增不减', text: '倒车时，里程表的读数照样增加：它记的是总路程 $\\int|v|\\,dt$，而不是带符号的位移 $\\int v\\,dt$（第二章）。' });
              const els = Array.from(tmp.children);
              if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
            }
          }
          function toRound(r) {
            round = r; answered = false;
            nextBtn.style.display = 'none';
            head.innerHTML = U.md('这是里程图——哪张是速度图？');
            quizBox = ask(r);
            if (!ctx.more([quizBox])) text.appendChild(quizBox);
            p.request();
          }
          quizBox = ask(0);
          text.appendChild(quizBox);
          head.innerHTML = U.md('这是速度图——哪张是里程图？');
        },
      },

      /* ================= 8 高观点：边界说了算 ================= */
      {
        id: 'stokes', kind: 'deep', title: '边界说了算',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '一个奇怪的地方', text: "换个角度读基本定理：左边 $\\int_a^b F'(x)\\,dx$ 要用到 $[a,b]$ 里**每一点**的变化率，右边 $F(b)-F(a)$ 却只用**两个端点**。中间的信息都到哪儿去了？" });
          U.paras(text, [
            '把 $[a,b]$ 切成几段，每段的变化是 $F(x_{i+1})-F(x_i)$。把它们加起来，中间每个值都一加一减，全部抵消——只剩两端。',
            '右图左半边：{d|绿色}小箭头是每一段的变化。拖动"抵消"，把它们首尾相接地挪到右边，正好拼成从 $F(a)$ 到 $F(b)$ 的那一段{v|紫色}。',
            '同样的事在平面上也成立。把一块区域切成小方格，每一格都沿边界逆时针走一圈，把沿途受到的"推动"加起来——这叫**环流**。',
            '相邻两格共用一条边：一格从这头走，另一格从那头走，两段正好抵消。内部的箭头两两湮灭，只剩外面一圈。',
            '于是：所有小格的环流之和，等于沿整个边界走一圈的环流。这就是**格林公式**的直观（以 19 世纪英国数学家格林命名）；推广到曲面上，叫**斯托克斯公式**。',
          ]);
          W.callout(text, { kind: 'deep', title: '一句话', text: '**内部的总变化，由边界决定。**基本定理是这句话在一维的样子：一段区间的"边界"，就是它的两个端点。' });

          const Fu = u => 0.3 + 0.75 * u + 0.22 * Math.sin(6 * u);
          const X1 = u => 0.45 + 2.6 * u, Y1 = v => 0.75 + 3.3 * v;
          const SX = 3.5;                                   // 箭头收拢到的那条竖线
          const LX = 5.25, LY = 0.6, SQ = 4.5;              // 方格区域
          let n = 4, k = 0, anim = null;
          const F = W.figure(fig, { title: '中间全部抵消，只剩边界', legend: [['green', '每一小段 / 每一小格'], ['violet', '边界'], ['accent', '抵消']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 5.6, equal: true, grid: false, axes: false, height: 350,
            draw(p) {
              const c = C();
              const slide = U.smooth(k / 0.62), merge = U.smooth((k - 0.66) / 0.3);
              /* ---- 一维：首尾相接 ---- */
              p.label('一维', 0.5, 5.25, { size: 12.5, color: c.ink2, serif: true, weight: '600' });
              p.seg(X1(0) - 0.25, 0.5, SX + 0.35, 0.5, { color: c.axis, width: 1 });
              for (let i = 0; i <= n; i++) p.seg(X1(i / n), 0.44, X1(i / n), 0.56, { color: c.axis, width: 1 });
              p.tex('ta', 'a', X1(0), 0.5, { dy: 11, ay: 0, color: 'muted', size: 13 });
              p.tex('tb', 'b', X1(1), 0.5, { dy: 11, ay: 0, color: 'muted', size: 13 });
              p.param(u => X1(u), u => Y1(Fu(u)), 0, 1, { color: c.violet, width: 2, alpha: 0.75 });
              for (let i = 0; i < n; i++) {
                const F0 = Fu(i / n), F1 = Fu((i + 1) / n);
                const xa = U.lerp(X1((i + 1) / n), SX + 0.07 * (i - (n - 1) / 2) * (1 - merge), slide);
                p.seg(X1(i / n), Y1(F0), X1((i + 1) / n), Y1(F0), { color: Theme.a('violet', .45), width: 1, dash: [3, 3], alpha: 1 - slide });
                p.vec(xa, Y1(F0), 0, Y1(F1) - Y1(F0), { color: c.green, width: 2.2, head: 8, alpha: 1 - merge });
              }
              p.vec(SX, Y1(Fu(0)), 0, Y1(Fu(1)) - Y1(Fu(0)), { color: c.violet, width: 3, head: 10, alpha: merge });
              for (let i = 0; i <= n; i++) {
                const inner = i > 0 && i < n;
                p.dot(X1(i / n), Y1(Fu(i / n)), { color: c.violet, r: inner ? 3.5 : 4.5, alpha: inner ? 1 - U.smooth((k - 0.25) / 0.4) : 1 });
              }
              p.seg(X1(0), Y1(Fu(0)), SX, Y1(Fu(0)), { color: Theme.a('violet', .4), width: 1, dash: [4, 4], alpha: slide });
              p.seg(X1(1), Y1(Fu(1)), SX, Y1(Fu(1)), { color: Theme.a('violet', .4), width: 1, dash: [4, 4], alpha: slide });
              p.tex('Fa', '\\cv{F(a)}', X1(0), Y1(Fu(0)), { dx: -6, dy: 14, ax: 0.5, ay: 0, size: 13 });
              p.tex('Fb', '\\cv{F(b)}', X1(1), Y1(Fu(1)), { dx: -8, dy: -10, ax: 1, ay: 1, size: 13 });
              p.tex('FbFa', '\\cv{F(b)-F(a)}', SX, Y1((Fu(0) + Fu(1)) / 2), { dx: 10, ax: 0, size: 12.5, alpha: merge });
              /* ---- 二维：内部抵消 ---- */
              p.label('二维', LX, 5.25, { size: 12.5, color: c.ink2, serif: true, weight: '600' });
              const cs = SQ / n, inset = (1 - k) * 0.17 * cs, gap = 0.13 * cs;
              const fadeIn = 1 - U.smooth((k - 0.7) / 0.24), toV = U.smooth((k - 0.6) / 0.38);
              p.rect(LX, LY, SQ, SQ, { fill: Theme.a('green', .05), color: Theme.a('violet', .35), width: 1 });
              p.group(toV * 0.85, () => p.rect(LX, LY, SQ, SQ, { color: c.violet, width: 2.4 }));
              const hs = Math.min(9, p.sx(cs) * 0.22);
              for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                const x0 = LX + i * cs, y0 = LY + j * cs, x1 = x0 + cs, y1 = y0 + cs;
                const E = [
                  [x0 + gap, y0 + inset, x1 - gap, y0 + inset, j === 0],
                  [x1 - inset, y0 + gap, x1 - inset, y1 - gap, i === n - 1],
                  [x1 - gap, y1 - inset, x0 + gap, y1 - inset, j === n - 1],
                  [x0 + inset, y1 - gap, x0 + inset, y0 + gap, i === 0],
                ];
                for (const [ax, ay, bx, by, bd] of E) {
                  if (bd) {
                    p.arrow(ax, ay, bx, by, { color: c.green, width: 1.8, head: hs, alpha: 1 - toV });
                    p.arrow(ax, ay, bx, by, { color: c.violet, width: 2.2, head: hs, alpha: toV });
                  } else p.arrow(ax, ay, bx, by, { color: c.green, width: 1.6, head: hs, alpha: fadeIn });
                }
              }
              const fl = Math.sin(Math.PI * U.clamp((k - 0.7) / 0.27, 0, 1));
              if (fl > 0.01 && n > 1) {
                p.group(fl * 0.9, () => {
                  for (let i = 1; i < n; i++) {
                    p.seg(LX + i * cs, LY, LX + i * cs, LY + SQ, { color: c.accent, width: 2.6 });
                    p.seg(LX, LY + i * cs, LX + SQ, LY + i * cs, { color: c.accent, width: 2.6 });
                  }
                });
              }
            },
          });
          const sn = W.slider({ label: '切成 $n$ 份', min: 1, max: 8, step: 1, value: n, decimals: 0, onInput: v => { n = Math.round(v); upd(); } });
          const sk = W.slider({ label: '抵消', min: 0, max: 1, step: 0.01, value: k, color: 'accent', fmt: v => Math.round(v * 100) + '%', onInput: v => { stop(); k = v; upd(); } });
          const play = W.playBtn(on => {
            if (on) {
              if (k >= 0.999) k = 0;
              anim = U.loop(dt => { k = Math.min(1, k + dt / 3.2); sk.value = k; upd(); if (k >= 1) { play.playing = false; anim = null; return false; } });
            } else stop();
          }, { small: true, label: '演示' });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          F.controls.append(sn, sk, play);
          const ro = W.readouts(fig);
          const rc = W.readout('小格', { parent: ro });
          const ri = W.readout('抵消掉的内部边', { parent: ro, color: 'accent' });
          const rb = W.readout('剩下的边界边', { parent: ro, color: 'violet' });
          function upd() {
            rc.set(n + ' × ' + n);
            ri.set(String(2 * n * (n - 1)));
            rb.set(String(4 * n));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 挑战：基本定理练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '基本定理练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '四道题。前三道：先找一个原函数，再代入上下限相减；第四道是概念题。',
            '每道题第一次就答对，记一分：四分 ✦✦✦，三分 ✦✦，其余 ✦。',
          ]);
          const cos2 = t => Math.cos(t * t);
          const A4 = accumulator(cos2, 0, 0, 3.4);
          const QS = [
            { kind: 'num', tex: '\\int_1^2 x^3\\,dx', ans: 3.75, f: t => t * t * t, F: t => t ** 4 / 4, Ftex: '\\tfrac{x^4}{4}', a: 1, b: 2, v: [-0.15, 2.45, -0.9, 8.6],
              hint: '谁的导数是 $x^3$？试试 $\\frac{x^4}{4}$。', ansTex: '\\frac{15}{4}', sol: '$\\Big[\\frac{x^4}{4}\\Big]_1^2=\\frac{16}{4}-\\frac14=\\frac{15}{4}=3.75$。' },
            { kind: 'num', tex: '\\int_0^{\\pi}\\sin x\\,dx', ans: 2, f: Math.sin, F: t => -Math.cos(t), Ftex: '-\\cos x', a: 0, b: Math.PI, v: [-0.3, 3.75, -1.35, 1.55],
              hint: "$(-\\cos x)'=\\sin x$。", ansTex: '2', sol: '$\\big[-\\cos x\\big]_0^{\\pi}=-\\cos\\pi+\\cos0=1+1=2$。一道正弦拱下的面积，恰好是整数 2。' },
            { kind: 'num', tex: '\\int_0^1 \\mathrm e^x\\,dx', ans: Math.E - 1, f: Math.exp, F: Math.exp, Ftex: '\\mathrm e^x', a: 0, b: 1, v: [-0.45, 1.42, -0.35, 4.2],
              hint: '$\\mathrm e^x$ 的导数还是它自己。', ansTex: '\\mathrm e-1', sol: '$\\big[\\mathrm e^x\\big]_0^1=\\mathrm e-1\\approx1.718$。$\\mathrm e^x$ 是它自己的原函数。' },
            { kind: 'mc', tex: '\\frac{d}{dx}\\int_0^x\\cos(t^2)\\,dt', options: ['$\\cos(x^2)$', '$\\sin(x^2)$', '$2x\\cos(x^2)$', '$\\cos(x^2)-1$'], answer: 0, v: [-0.2, 3.3, -1.25, 1.35],
              explain: '基本定理第一部分：面积函数的导数，就是被积函数在 $x$ 处的值。' },
          ];
          let qi = 0, score = 0, revealed = false, x4 = 1.1;
          const F = W.figure(fig, { title: '', legend: [['blue', '$f$ 与面积'], ['violet', '原函数']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: QS[0].v[0], xmax: QS[0].v[1], ymin: QS[0].v[2], ymax: QS[0].v[3], height: 430,
            draw(p) {
              const c = C(), q = QS[qi];
              if (q.kind === 'num') {
                signedShade(p, q.f, q.a, q.b, .3);
                p.fn(q.f, { color: c.blue, width: 2.6 });
                // 上下限：金色短刻度（π 不在刻度上，单独标出）
                p.px(g => {
                  g.strokeStyle = c.gold; g.lineWidth = 2;
                  g.beginPath();
                  for (const v of [q.a, q.b]) { const X = Math.round(p.X(v)) + .5, Y = p.Y(0); g.moveTo(X, Y - 6); g.lineTo(X, Y + 6); }
                  g.stroke();
                });
                if (q.b === Math.PI) p.tex('qb', '\\cx{\\pi}', q.b, 0, { dy: 8, ay: 0, size: 15 });
                if (revealed) {
                  const Fa = q.F(q.a), Fb = q.F(q.b), d = (p.v.xmax - p.v.xmin) * 0.03;
                  p.fn(q.F, { color: c.violet, width: 2.4 });
                  p.seg(q.a, Fa, q.b + 2.6 * d, Fa, { color: Theme.a('violet', .5), width: 1, dash: [5, 5] });
                  p.seg(q.b + d, Fa, q.b + d, Fb, { color: c.violet, width: 4, cap: 'butt' });
                  p.seg(q.b + 2 * d, Fa, q.b + 2 * d, Fa + V2.simpson(q.f, q.a, q.b, 200), { color: c.blue, width: 4, cap: 'butt', alpha: .9 });
                  p.dot(q.a, Fa, { color: c.violet, r: 4 }); p.dot(q.b, Fb, { color: c.violet, r: 4 });
                  p.tex('qF', '\\cv{F(x)=' + q.Ftex + '}', p.v.xmin, p.v.ymax, { dx: 62, dy: 12, ax: 0, ay: 0, size: 15, bg: true });
                }
              } else {
                signedShade(p, cos2, 0, x4, .28);
                p.fn(cos2, { color: c.blue, width: 2.6, from: 0, to: 3.25 });
                p.seg(x4, 0, x4, cos2(x4), { color: c.accent, width: 2.2 });
                if (revealed) {
                  p.fn(A4, { color: c.violet, width: 2.4, from: 0, to: 3.25 });
                  p.line(x4, A4(x4), cos2(x4), { color: c.green, width: 2.2, px: 80 });
                  p.dot(x4, A4(x4), { color: c.violet, r: 4 });
                  p.tex('qA', '\\cv{A(x)=\\int_0^x\\cos(t^2)\\,dt}', p.v.xmin, p.v.ymax, { dx: 62, dy: 12, ax: 0, ay: 0, size: 14, bg: true });
                }
              }
            },
          });
          p.handle({ get: () => [x4, 0], set: nx => { x4 = U.clamp(nx, 0.05, 3.2); sync(); }, color: 'gold', hidden: () => QS[qi].kind !== 'mc' });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          const ro = W.readouts(fig);
          const r1 = W.readout('', { parent: ro, color: 'blue' });
          const r2 = W.readout('', { parent: ro, color: 'violet' });
          function sync() {
            const q = QS[qi];
            if (q.kind === 'num') {
              r1.setLabel('蓝色面积（数值积分）'); r2.setLabel('$F(b)-F(a)$');
              r1.set(revealed ? fx4(V2.simpson(q.f, q.a, q.b, 400)) : '?');
              r2.set(revealed ? fx4(q.F(q.b) - q.F(q.a)) : '?');
            } else {
              r1.setLabel('$\\cos(x^2)$'); r2.setLabel("$A'(x)$（切线斜率）");
              r1.set(fx4(cos2(x4)));
              r2.set(revealed ? fx4(dslope(A4, x4)) : '?');
            }
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function load(i) {
            qi = i; revealed = false;
            const q = QS[i];
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题　' + U.tex(q.tex);
            p.setView(...q.v);
            nextBtn.style.display = 'none';
            sync();
          }
          function ask(i) {
            const q = QS[i];
            const box = el('div', { class: 'ftc-q' });
            if (q.kind === 'num') {
              let wrong = 0;
              W.numInput(box, {
                label: '**' + (i + 1) + '.**　$\\displaystyle ' + q.tex + '=$', answer: q.ans, tol: 2e-3, placeholder: '如 7/2',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + q.hint : '答案是 $' + q.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) {
                    box.querySelectorAll('input, button').forEach(e => { e.disabled = true; });
                    finish(i, false);
                  }
                },
              });
            } else {
              L.p(box, '**' + (i + 1) + '.**　概念题：先拖动右图的金点，看看这个面积函数。');
              W.quiz(box, { q: '$\\displaystyle ' + q.tex + '=$ ？', options: q.options, answer: q.answer, explain: q.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            revealed = true; sync();
            const q = QS[i], els = [];
            if (q.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: q.sol }));
            else els.push(W.callout(null, { kind: 'note', title: '没有公式也不要紧', text: '$\\cos(t^2)$ 的原函数写不出初等公式（下一章会遇到更多这样的函数），可这不妨碍我们知道它的导数。右图的绿色切线，斜率处处等于蓝色曲线的高度。' }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          function go(i) {
            load(i);
            const box = ask(i);
            if (!ctx.more([box])) text.appendChild(box);
          }
          function result() {
            const stars = score >= 4 ? 3 : score === 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '四题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '基本定理已经用得很顺手了。' : '找原函数、代入、相减——再做一遍，熟能生巧。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 10 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：面积怎样变化',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到硬币问题。棣莫弗说：正面朝上的个数落在 40 到 60 之间的概率，约等于钟形曲线下的一块面积。',
              '前两章告诉我们，这块面积是矩形和的极限——能算，可要切很多很多条。',
              "基本定理给出一条捷径：只要找到一个函数 $\\cv{F}$，使 $\\cv{F}'(x)=\\cf{\\mathrm e^{-x^2}}$，这块面积就是 $\\cv{F(b)-F(a)}$——两次代入，一次减法。",
              '问题于是变成：**谁的导数是 $\\mathrm e^{-x^2}$？**',
            ],
            extra(text) {
              const F = W.figure(text, { title: '求面积与求切线，互为逆运算' });
              loopDiagram(F.body);
            },
            notes: [
              '**面积函数** $A(x)=\\int_a^x f(t)\\,dt$：让右端点动起来，面积就成了 $x$ 的函数。',
              "**基本定理 Ⅰ**：$A'(x)=f(x)$。竖线往前扫 $h$，多出的细条约为 $f(x)\\,h$——面积长得多快，取决于曲线有多高。",
              '**基本定理 Ⅱ**：$\\int_a^b f=F(b)-F(a)$，$F$ 是任意一个原函数；差一个常数 $C$ 不影响结果。',
              '证明的关键：细条夹在高 $m_h$、$M_h$ 的两个矩形之间；$f$ 连续时两边一起收紧到 $f(x)$。',
              "水库：蓄水量的斜率等于净流量；入 = 出 时 $S'(t)=0$，蓄水最多。",
              '内部的总变化由边界决定：一维是两个端点，平面上是格林公式，曲面上是斯托克斯公式。',
            ],
            next: '下一章：倒着求导。原函数怎样找？换元、分部……可 $\\mathrm e^{-x^2}$ 的原函数，偏偏写不出来。',
          });
        },
      },
    ],
  });

  /**
   * 里程碑里的一张小图：f —（求面积）→ A —（求切线）→ f。
   * 9 秒一轮：竖线扫过 f，面积累计成 A；A 的切线斜率再描回 f。
   */
  function loopDiagram(box) {
    const g = u => 0.25 + 0.75 * Math.exp(-9 * (u - 0.45) * (u - 0.45));
    const Ag = accumulator(g, 0, 0, 1);
    const Amax = Ag(1);
    const P1 = [0.25, 2.85], P2 = [3.75, 6.35], P3 = [7.25, 9.85];
    const Y0 = 0.45, HH = 1.55;
    let tt = 0;
    const p = new Plot(box, {
      xmin: 0, xmax: 10.1, ymin: 0, ymax: 2.45, height: 150, grid: false, axes: false,
      draw(p) {
        const c = C();
        const ph = (tt % 9) / 9, u = U.smooth(ph / 0.7), fade = 1 - U.smooth((ph - 0.9) / 0.1);
        const X = (P, s) => P[0] + (P[1] - P[0]) * s;
        for (const P of [P1, P2, P3]) p.seg(P[0], Y0, P[1], Y0, { color: c.axis, width: 1 });
        // f 与扫过的面积
        p.shade(xw => Y0 + HH * g((xw - P1[0]) / (P1[1] - P1[0])), P1[0], X(P1, u), { g: () => Y0, fill: Theme.a('blue', .28 * fade) });
        p.param(s => X(P1, s), s => Y0 + HH * g(s), 0, 1, { color: c.blue, width: 2.2 });
        p.seg(X(P1, u), Y0, X(P1, u), Y0 + HH * g(u), { color: c.accent, width: 1.8, alpha: fade });
        // A
        p.param(s => X(P2, s), s => Y0 + HH * Ag(s) / Amax, 0, 1, { color: c.violet, width: 1.4, alpha: .25 });
        if (u > 0.002) p.param(s => X(P2, s), s => Y0 + HH * Ag(s) / Amax, 0, u, { color: c.violet, width: 2.4, alpha: fade });
        const m = g(u) * (HH / Amax) / (P2[1] - P2[0]);
        p.line(X(P2, u), Y0 + HH * Ag(u) / Amax, m, { color: c.green, width: 1.8, px: 26, alpha: fade });
        // 斜率描回 f
        p.param(s => X(P3, s), s => Y0 + HH * g(s), 0, 1, { color: c.blue, width: 1.4, alpha: .3 });
        if (u > 0.002) p.param(s => X(P3, s), s => Y0 + HH * dslope(Ag, U.clamp(s, 1e-3, 1 - 1e-3)), 0, u, { color: c.green, width: 2.4, alpha: fade });
        // 箭头与说明
        p.arrow(2.98, 1.25, 3.6, 1.25, { color: c.ink2, width: 1.2, head: 7, glow: false });
        p.arrow(6.48, 1.25, 7.1, 1.25, { color: c.ink2, width: 1.2, head: 7, glow: false });
        p.tex('i1', '\\int', 3.29, 1.25, { dy: -14, size: 15, color: 'muted' });
        p.tex('i2', '\\tfrac{d}{dx}', 6.79, 1.25, { dy: -16, size: 14, color: 'muted' });
        p.label('求面积', 3.29, 1.25, { dy: 15, align: 'center', size: 10.5, color: c.muted });
        p.label('求切线', 6.79, 1.25, { dy: 15, align: 'center', size: 10.5, color: c.muted });
        p.tex('n1', '\\cf{f}', P1[0], Y0 + HH * g(0), { dx: -4, dy: -10, ax: 1, size: 14 });
        p.tex('n2', '\\cv{A}', P2[0], Y0, { dx: -4, dy: -12, ax: 1, size: 14 });
        p.tex('n3', "\\cd{A'}=\\cf{f}", P3[1], Y0 + HH * g(1), { dx: 2, dy: -12, ax: 1, size: 13 });
      },
    });
    p.animate((dt, t) => { tt = t; });
    return p;
  }
})();
