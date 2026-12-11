/* =========================================================
   卷二 · 第四章 · 倒着求导（原函数、换元与分部积分）
   幕：
   1 一张反过来的表（叙事）
   2 原函数与 +C（讲解）                     → 卡：幂函数的积分
   3 1/x 的积分为什么是 ln（趣题）          → 卡：倒数的积分
   4 换元：链式法则倒过来（讲解）            → 卡：换元积分（拼图 u）
   5 伸缩的数轴（探索）
   6 分部积分：乘法法则倒过来（讲解）        → 卡：分部积分
   7 药物的"曲线下面积"（应用 · 医学）
   8 写不出来的原函数（高观点）
   9 换元还是分部？（挑战，3 星）
  10 里程碑：倒着求导（收获）
   ＋ 长镜头「伸缩的数轴」插在第 5 幕之后（js/vol2/films/g4-antideriv.js）
   色彩：蓝 被积函数与面积 · 金 x、dx、u · 紫 原函数 · 绿 斜率 · 朱 焦点与负的面积
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const E = Math.exp;
  const fx = (x, d = 4) => U.fmt(x, d, { fixed: true });

  Book.card({ id: 'i4-power', chapter: 'antideriv', name: '幂函数的积分', formula: '\\int x^n\\,dx=\\dfrac{x^{n+1}}{n+1}+C\\ \\ (n\\ne-1)', desc: '幂法则倒过来：指数加一，再除以新的指数。$n=-1$ 时要除以零，得另找出路。' });
  Book.card({ id: 'i4-log', chapter: 'antideriv', name: '倒数的积分', formula: '\\int\\dfrac{dx}{x}=\\ln|x|+C', desc: '双曲线下的面积把乘法变成加法：它就是自然对数。' });
  Book.card({ id: 'i4-sub', chapter: 'antideriv', name: '换元积分', formula: "\\int f(g(x))\\,g'(x)\\,dx=F(g(x))+C", desc: '链式法则倒过来（$F\'=f$）。令 $u=g(x)$、$du=g\'(x)\\,dx$：数轴伸缩，面积不变。' });
  Book.card({ id: 'i4-parts', chapter: 'antideriv', name: '分部积分', formula: '\\int u\\,dv=uv-\\int v\\,du', desc: '乘法法则倒过来：曲线把长方形 $uv$ 分成两块。' });

  /** 只注入一次的小样式（类名都带本章前缀） */
  function ensureCss() {
    if (document.getElementById('css-v2-antideriv')) return;
    const css = [
      '.antideriv-qhead { padding: 2px 16px 0; text-align: center; font-size: 17px; min-height: 52px; overflow-x: auto; overflow-y: hidden; }',
      '.antideriv-qbox { padding: 2px 18px 8px; }',
      '.antideriv-qbox .quiz { margin: .3em 0 .5em; }',
      '.antideriv-qbox .quiz-q { font: 500 13.5px/1.6 var(--sans); color: var(--muted); margin-bottom: .5em; }',
      '.antideriv-qbox .quiz-opts { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }',
      '.antideriv-qbox .quiz-opt { padding-top: 7px; padding-bottom: 7px; }',
      '.antideriv-qbox .quiz-fb { font-size: 14px; margin-top: 8px; }',
      '.antideriv-qbox .num-input { margin: .2em 0 .3em; }',
      '.antideriv-qbox .num-input .ni-label { font: 500 13.5px/1.6 var(--sans); color: var(--muted); }',
      '.antideriv-how { margin: 6px 0 4px; font: 400 14px/1.75 var(--sans); color: var(--ink-2); }',
      '.antideriv-how b { color: var(--green); font-weight: 600; margin-right: 6px; }',
      '.antideriv-qbox .btn-row { display: flex; gap: 10px; flex-wrap: wrap; margin: 8px 0 4px; }',
      '.antideriv-qbox .w-table td, .antideriv-qbox .w-table th { font-size: 13px; }',
    ].join('\n');
    document.head.appendChild(el('style', { id: 'css-v2-antideriv', html: css }));
  }
  /** 小开关（同卷一） */
  function toggle(label, on, onChange) {
    const t = el('label', { class: 'toggle' }, el('input', { type: 'checkbox' }), el('span', { class: 'tg' }), el('span', { class: 'small', text: label }));
    const cb = t.querySelector('input');
    cb.checked = !!on;
    cb.addEventListener('change', () => onChange(cb.checked));
    return t;
  }
  /** 累积面积 A(x)=∫_{x0}^{x} f（在 [lo,hi] 上用复合辛普森法预先算一张表，再线性插值） */
  function cumulative(f, lo, hi, x0, N = 1200) {
    const h = (hi - lo) / N, T = new Float64Array(N + 1);
    for (let i = 1; i <= N; i++) { const a = lo + (i - 1) * h, b = a + h; T[i] = T[i - 1] + (f(a) + 4 * f((a + b) / 2) + f(b)) * h / 6; }
    const at = x => { const u = U.clamp((x - lo) / h, 0, N); const i = Math.min(N - 1, Math.floor(u)); return T[i] + (T[i + 1] - T[i]) * (u - i); };
    const base = at(x0);
    return x => at(x) - base;
  }
  /** 多边形的形心（放标签用） */
  function centroid(pts) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], k = x0 * y1 - x1 * y0;
      a += k; cx += (x0 + x1) * k; cy += (y0 + y1) * k;
    }
    if (Math.abs(a) < 1e-12) return pts[0];
    return [cx / (3 * a), cy / (3 * a)];
  }
  /** 整理好的原函数表（里程碑用） */
  const TABLE_TEX = '\\def\\arraystretch{1.5}\\begin{array}{c|c}\\quad\\cf{f(x)}\\quad&\\quad\\cv{\\int f(x)\\,dx}\\quad\\\\\\hline '
    + 'x^n\\ (n\\ne-1)&\\dfrac{x^{n+1}}{n+1}+C\\\\ \\dfrac1x&\\ln|x|+C\\\\ \\mathrm e^x&\\mathrm e^x+C\\\\ a^x&\\dfrac{a^x}{\\ln a}+C\\\\ '
    + '\\cos x&\\sin x+C\\\\ \\sin x&-\\cos x+C\\end{array}';

  Book.chapter({
    id: 'antideriv', volume: 'v2',
    title: '倒着求导', subtitle: '原函数、换元与分部积分',
    blurb: '换元是链式法则倒过来，分部是乘法法则倒过来。可有的函数，原函数根本写不出来。',
    question: '基本定理把"求面积"变成了"找原函数"。可是 $x\\,\\mathrm{e}^{-x^2}$、$x\\cos x$ 的原函数是什么？**钟形曲线 $\\mathrm{e}^{-x^2}$ 呢？**',
    outro: '换元是链式法则倒过来，分部是乘法法则倒过来。$x\\,\\mathrm{e}^{-x^2}$ 有原函数，$\\mathrm{e}^{-x^2}$ 却没有——下一章换个方向绕过去：体积。',
    scenes: [
      /* ================= 1 叙事：一张反过来的表 ================= */
      {
        id: 'table', kind: 'story', title: '一张反过来的表',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '上一章的基本定理说：要算 $\\int_a^b f(x)\\,dx$，只要找到一个 $F$，使 $F\'=f$，答案就是 $F(b)-F(a)$。',
            '"求面积"于是变成了"**找原函数**"：已知导数，求原来的函数。这件事是**倒着求导**。',
            '卷一第五章编过一张导数表。倒着走，就需要一张**反过来的表**。右图把它一行一行翻过来。',
            '翻过来的行并不都整齐。$(x^{n+1})\'=(n+1)x^n$，所以 $x^n$ 的原函数要**除以 $n+1$**。$\\cos x$ 求导带出一个负号，翻过来，$\\sin x$ 的原函数就成了 $-\\cos x$。',
            '每一行右边还多了一个 $+C$：常数的导数是 $0$，所以原函数只能确定到"差一个常数"。下一幕细说。',
            '计算机普及之前，工程师和物理学家的案头常备厚厚的**积分表**。例如 1943 年初版、后来一再扩充的格拉德什泰因—雷日克《积分、级数和乘积表》，收录的公式数以千计，今天的英文版有一千多页。如今，计算机代数系统几秒钟就能查完、算完。',
            '可这张表有个怪脾气：导数表可以一直写下去，任何初等函数都能求导；积分表却怎么也写不全。这一章会看到原因，也会看到它和钟形曲线 $\\mathrm e^{-x^2}$ 的关系。',
          ]);

          const ROWS = [
            { F: 'C', f: '0', F2: 'C', f2: '0', noC: true, chk: '常数的导数是 $0$，所以 $\\int 0\\,dx=C$。这正是每一行都要带上 $+C$ 的原因。' },
            { F: 'x^n', f: 'n\\,x^{n-1}', F2: '\\frac{x^{n+1}}{n+1}', f2: 'x^n', chk: '验算：$\\left(\\frac{x^{n+1}}{n+1}\\right)\'=\\frac{(n+1)\\,x^{n}}{n+1}=x^n$ ✓。$n=-1$ 时分母为 $0$，这一行失效，第三幕再说。' },
            { F: '\\sin x', f: '\\cos x', F2: '\\sin x', f2: '\\cos x', chk: '验算：$(\\sin x)\'=\\cos x$ ✓' },
            { F: '\\cos x', f: '-\\sin x', F2: '-\\cos x', f2: '\\sin x', chk: '验算：$(-\\cos x)\'=-(-\\sin x)=\\sin x$ ✓。翻过来时，负号要跟着搬家。' },
            { F: '\\mathrm e^x', f: '\\mathrm e^x', F2: '\\mathrm e^x', f2: '\\mathrm e^x', chk: '验算：$(\\mathrm e^x)\'=\\mathrm e^x$ ✓。它是自己的导数，也是自己的原函数。' },
            { F: 'a^x', f: 'a^x\\ln a', F2: '\\frac{a^x}{\\ln a}', f2: 'a^x', chk: '验算：$\\left(\\frac{a^x}{\\ln a}\\right)\'=\\frac{a^x\\ln a}{\\ln a}=a^x$ ✓' },
            { F: '\\ln x', f: '\\frac1x', F2: '\\ln|x|', f2: '\\frac1x', chk: '验算：$x>0$ 时 $(\\ln x)\'=\\frac1x$；$x<0$ 时 $\\big(\\ln(-x)\\big)\'=\\frac{-1}{-x}=\\frac1x$ ✓。所以写成 $\\ln|x|$。' },
          ];
          const NR = ROWS.length;
          let T = 0, sel = -1, tw = null;
          /** 第 i 行的进度：各行错开 0.1，每行用 0.4 */
          const rowProg = i => U.clamp((T - i * 0.1) / 0.4, 0, 1);
          const geo = p => {
            const top = 44, rh = (p.H - top - 8) / NR;
            return { top, rh, xL: p.W * 0.25, xR: p.W * 0.75, fs: U.clamp(p.W / 36, 13, 18) };
          };
          const F = W.figure(fig, { title: '导数表，倒过来读', legend: [['violet', '原函数'], ['blue', '被积函数']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 360,
            draw(p) {
              const c = C(), g = geo(p);
              const hk = U.smooth((T - 0.2) / 0.5);
              p.texPx('h1', '\\cv{F(x)}', g.xL, 22, { size: 15, alpha: 1 - hk });
              p.texPx('h2', "\\cf{F'(x)}", g.xR, 22, { size: 15, alpha: 1 - hk });
              p.texPx('h3', '\\cf{f(x)}', g.xL, 22, { size: 15, alpha: hk });
              p.texPx('h4', '\\cv{\\int f(x)\\,dx}', g.xR, 22, { size: 15, alpha: hk });
              p.px(k => {
                k.strokeStyle = c.rule; k.lineWidth = 1;
                k.beginPath(); k.moveTo(16, g.top - 3.5); k.lineTo(p.W - 16, g.top - 3.5); k.stroke();
              });
              ROWS.forEach((r, i) => {
                const y = g.top + g.rh * (i + 0.5), r0 = rowProg(i);
                const sw = U.smooth(r0 / 0.62), td = U.smooth((r0 - 0.62) / 0.38);
                const lift = Math.sin(Math.PI * sw) * g.rh * 0.4;
                if (i === sel) {
                  p.px(k => {
                    k.fillStyle = Theme.a('accent', .1); k.fillRect(12, y - g.rh / 2 + 2, p.W - 24, g.rh - 4);
                    k.strokeStyle = Theme.a('accent', .45); k.lineWidth = 1; k.strokeRect(12.5, y - g.rh / 2 + 2.5, p.W - 25, g.rh - 5);
                  });
                }
                // 箭头：求导（绿）→ 积分（紫）；两格交换时让开
                const aA = 1 - 0.85 * Math.sin(Math.PI * sw);
                const x0 = p.W * 0.43, x1 = p.W * 0.57;
                p.px(k => {
                  k.globalAlpha = 0.55 * aA * p.ga;
                  k.strokeStyle = c.ink2; k.fillStyle = c.ink2; k.lineWidth = 1.2;
                  k.beginPath(); k.moveTo(x0, y); k.lineTo(x1 - 3, y); k.stroke();
                  k.beginPath(); k.moveTo(x1, y); k.lineTo(x1 - 7, y - 3.2); k.lineTo(x1 - 7, y + 3.2); k.closePath(); k.fill();
                });
                p.labelPx('求导', (x0 + x1) / 2, y - 10, { size: 11, color: c.green, align: 'center', alpha: aA * (1 - sw) });
                p.labelPx('积分', (x0 + x1) / 2, y - 10, { size: 11, color: c.violet, align: 'center', alpha: aA * sw });
                // 紫：原函数，从左格走上弧线到右格；蓝：导数，从右格走下弧线到左格
                const xv = U.lerp(g.xL, g.xR, sw), xb = U.lerp(g.xR, g.xL, sw);
                p.texPx('F' + i, r.F, xv, y - lift, { size: g.fs, color: 'violet', alpha: 1 - td });
                p.texPx('G' + i, r.F2 + (r.noC ? '' : '+C'), xv, y - lift, { size: g.fs, color: 'violet', alpha: td });
                p.texPx('f' + i, r.f, xb, y + lift, { size: g.fs, color: 'blue', alpha: 1 - td });
                p.texPx('g' + i, r.f2, xb, y + lift, { size: g.fs, color: 'blue', alpha: td });
              });
            },
          });
          p.pointer({
            down: (x, y) => {
              const g = geo(p), i = Math.floor((p.Y(y) - g.top) / g.rh);
              if (i < 0 || i >= NR) return;
              sel = i;
              F.setCaption(ROWS[i].chk);
              p.request();
            },
          });
          function flipTo(target) {
            if (tw) tw.stop();
            const from = T, dur = 2800 * Math.abs(target - from) + 1;
            tw = U.tween(dur, e => { T = from + (target - from) * e; p.request(); }, () => { tw = null; }, t => t);
          }
          const seg = W.seg([{ label: '导数表（卷一）', value: 0 }, { label: '倒过来：原函数表', value: 1 }], { value: 0, onChange: v => flipTo(v) });
          F.controls.append(seg);
          F.setCaption('点任意一行，看看怎样用求导来验算。');
          U.timeout(() => { if (T === 0 && !tw) { seg.value = 1; flipTo(1); } }, 2400);
        },
      },

      /* ================= 2 讲解：原函数与 +C ================= */
      {
        id: 'basic', kind: 'lesson', title: '原函数与 $+C$',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '$x^2$、$x^2+1$、$x^2-3$ 求导都得 $2x$。"已知导数找原函数"，答案不止一个。到底哪个才是 $2x$ 的原函数？算面积时，这个差别要紧吗？' });
          U.paras(text, [
            '如果 $F\'(x)=f(x)$，就说 $F$ 是 $f$ 的一个**原函数**。',
            '右图的{d|绿色短线}叫**斜率场**：在每一点画一小段斜率为 $f(x)$ 的线。$f$ 的原函数，就是处处顺着这些短线走的曲线。',
            '同一竖列上的短线全都平行：斜率只看 $x$，不看高度。所以把一条原函数整体上下平移，它仍然处处顺着短线走。拖动{v|紫色}的点，或者滑动 $C$ 试试。',
          ]);
          W.keybox(text, { title: '不定积分', tex: '\\int\\cf{f(x)}\\,dx=\\cv{F(x)}+C', note: '其中 $F\'=f$。$\\int$ 不写上下限，叫**不定积分**：它不是一个数，而是一整族函数；$C$ 叫积分常数。' });
          U.paras(text, [
            '反过来，$f$ 的任意两个原函数只差一个常数：它们之差的导数处处为 $0$，而在一个区间上，导数处处为 $0$ 的函数只能是常数（卷一第二章的中值定理）。',
            '算定积分时，$C$ 无关紧要，两次代入时它自己消掉了：',
            '$$[F(b)+C]-[F(a)+C]=F(b)-F(a)$$',
            '右图紫色竖线的长度，怎么平移都不变。',
          ]);
          W.keybox(text, {
            title: '几个基本积分',
            tex: '\\begin{aligned}\\int x^n\\,dx&=\\frac{x^{n+1}}{n+1}+C\\quad(n\\ne-1)\\\\\\int\\frac{dx}{x}&=\\ln|x|+C\\\\\\int\\mathrm e^x\\,dx&=\\mathrm e^x+C\\\\\\int\\cos x\\,dx&=\\sin x+C\\\\\\int\\sin x\\,dx&=-\\cos x+C\\end{aligned}',
          });
          W.quiz(text, {
            q: '$\\int x^3\\,dx=$ ？',
            options: ['$\\dfrac{x^4}{4}+C$', '$3x^2+C$', '$x^4+C$', '$\\dfrac{x^4}{3}+C$'],
            answer: 0,
            explain: '指数加一变成 $4$，再除以 $4$。求导验算：$\\left(\\frac{x^4}{4}\\right)\'=x^3$ ✓',
            wrongExplain: '是 $\\dfrac{x^4}{4}+C$。$3x^2$ 是 $x^3$ 的**导数**，方向反了；$x^4$ 求导得 $4x^3$，多出一个 $4$。',
            onResult: () => ctx.award('i4-power'),
          });

          const FUN = {
            sq: { label: '$x^2$', ftex: 'x^2', Ftex: '\\tfrac13x^3', f: x => x * x, F: x => x * x * x / 3, v: [-2.4, 2.4, -3.2, 3.2], lo: -2.4, hi: 2.4, a: -1, b: 1, xh: 0.5 },
            cos: { label: '$\\cos x$', ftex: '\\cos x', Ftex: '\\sin x', f: Math.cos, F: Math.sin, v: [-4.4, 4.4, -2.8, 2.8], lo: -4.4, hi: 4.4, a: 0, b: Math.PI / 2, xh: -1.4 },
            inv: { label: '$\\frac1x$', ftex: '\\tfrac1x', Ftex: '\\ln x', f: x => 1 / x, F: Math.log, v: [-0.4, 5.2, -3.2, 3.2], lo: 0.1, hi: 5.2, a: 1, b: 3, xh: 2 },
          };
          let key = 'sq', Cc = ctx.state.C != null ? ctx.state.C : 0.8, xh = FUN.sq.xh;
          const Fn = () => FUN[key];
          const G = x => Fn().F(x) + Cc;
          const Fg = W.figure(fig, { title: '', legend: [['green', '斜率场'], ['violet', '$F(x)+C$']] });
          const titleEl = Fg.head.querySelector('.fig-title');
          const p = new Plot(Fg.body, {
            xmin: -2.4, xmax: 2.4, ymin: -3.2, ymax: 3.2, height: 340,
            draw(p) {
              const c = C(), fn = Fn(), v = p.v;
              // 斜率场：每一列的短线平行
              const nx = Math.max(8, Math.round(p.W / 34)), ny = Math.max(6, Math.round(p.H / 34));
              p.px(k => {
                k.strokeStyle = c.green; k.globalAlpha = 0.4 * p.ga; k.lineWidth = 1.3; k.lineCap = 'round';
                k.beginPath();
                for (let i = 0; i < nx; i++) {
                  const x = v.xmin + (v.xmax - v.xmin) * (i + 0.5) / nx;
                  if (x < fn.lo || x > fn.hi) continue;
                  const dx = p.sx(1), dy = p.sy(fn.f(x)), L0 = Math.hypot(dx, dy) || 1, ux = dx / L0 * 7, uy = dy / L0 * 7, px = p.X(x);
                  for (let j = 0; j < ny; j++) { const py = (j + 0.5) / ny * p.H; k.moveTo(px - ux, py + uy); k.lineTo(px + ux, py - uy); }
                }
                k.stroke();
              });
              // 一族原函数
              for (let n = -6; n <= 6; n++) p.fn(x => fn.F(x) + n, { color: c.violet, width: 1, alpha: 0.2, from: fn.lo, to: fn.hi });
              // a、b 处的高度差
              const ya = G(fn.a), yb = G(fn.b), xm = fn.b + (v.xmax - v.xmin) * 0.05;
              for (const xx of [fn.a, fn.b]) p.seg(xx, v.ymin, xx, v.ymax, { color: Theme.a('gold', .32), width: 1, dash: [4, 5], glow: false });
              p.seg(fn.a, ya, xm, ya, { color: Theme.a('ink2', .5), width: 1, dash: [3, 4], glow: false });
              p.seg(xm, ya, xm, yb, { color: c.violet, width: 2.4 });
              p.seg(xm - (v.xmax - v.xmin) * 0.012, yb, xm + (v.xmax - v.xmin) * 0.012, yb, { color: c.violet, width: 1.6, glow: false });
              p.seg(xm - (v.xmax - v.xmin) * 0.012, ya, xm + (v.xmax - v.xmin) * 0.012, ya, { color: c.violet, width: 1.6, glow: false });
              // 标签：右边放得下就放右边，否则放在竖线上端（太靠上时放下端）
              if (p.X(xm) + 104 < p.W) p.tex('dF', '\\cv{F(b)-F(a)}', xm, (ya + yb) / 2, { dx: 8, ax: 0, size: 13.5, bg: true });
              else if (p.Y(Math.max(ya, yb)) > 34) p.tex('dF', '\\cv{F(b)-F(a)}', xm, Math.max(ya, yb), { dy: -14, ax: 0.75, ay: 1, size: 13.5, bg: true });
              else p.tex('dF', '\\cv{F(b)-F(a)}', xm, Math.min(ya, yb), { dy: 14, ax: 0.75, ay: 0, size: 13.5, bg: true });
              p.tex('la', '\\cx{a}', fn.a, v.ymin, { dy: -12, size: 14 });
              p.tex('lb', '\\cx{b}', fn.b, v.ymin, { dy: -12, size: 14 });
              // 选中的那一条原函数
              p.fn(G, { color: c.violet, width: 2.6, from: fn.lo, to: fn.hi });
              p.dot(fn.a, ya, { color: c.violet, r: 3.6 });
              p.dot(fn.b, yb, { color: c.violet, r: 3.6 });
              p.line(xh, G(xh), fn.f(xh), { color: c.green, width: 2, px: 44 });
            },
          });
          p.handle({
            get: () => [xh, G(xh)],
            set: (x, y) => { const fn = Fn(); xh = U.clamp(x, fn.lo + 0.06, fn.hi - 0.06); Cc = U.clamp(y - fn.F(xh), -2.5, 2.5); sync(); },
            onEnd: () => { ctx.state.C = Cc; ctx.save(); },
            color: 'violet',
          });
          const seg = W.seg(Object.keys(FUN).map(k => ({ label: '$f=' + FUN[k].ftex + '$', value: k })), {
            value: key, onChange: v => { key = v; xh = Fn().xh; p.setView(...Fn().v); sync(); },
          });
          const sC = W.slider({ label: '$C$', min: -2.5, max: 2.5, step: 0.01, value: Cc, color: 'violet', fmt: v => U.fmt(v, 2), onInput: v => { Cc = v; sync(); } });
          Fg.controls.append(seg, sC);
          const ro = W.readouts(fig);
          const rC = W.readout('$C$', { parent: ro, color: 'violet' });
          const rA = W.readout('$F(a)$', { parent: ro });
          const rB = W.readout('$F(b)$', { parent: ro });
          const rD = W.readout('$F(b)-F(a)$', { parent: ro, color: 'violet', big: true });
          function sync() {
            const fn = Fn();
            titleEl.innerHTML = U.md('$\\cf{f(x)=' + fn.ftex + '}$ 的原函数 $\\cv{F(x)=' + fn.Ftex + '+C}$');
            sC.value = Cc;
            rC.set(fx(Cc, 2)); rA.set(fx(G(fn.a), 3)); rB.set(fx(G(fn.b), 3)); rD.set(fx(G(fn.b) - G(fn.a), 4));
            p.request();
          }
          p.setView(...Fn().v);
          sync();
        },
      },

      /* ================= 3 趣题：∫dx/x 为什么是 ln ================= */
      {
        id: 'ln', kind: 'puzzle', title: '$1/x$ 的积分为什么是 $\\ln$',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          let a = 2, b = 1.5, s = 0, tw = null;
          W.why(text, { text: '幂法则 $\\int x^n dx=\\frac{x^{n+1}}{n+1}$ 到 $n=-1$ 时变成 $\\frac{x^0}{0}$：除以零，失效了。可双曲线 $y=\\frac1x$ 下面明明有面积。从 $1$ 到 $x$ 的这块面积，是 $x$ 的什么函数？' });
          U.paras(text, [
            '早在微积分诞生之前，就有人摸到了它的脾气。1647 年，佛兰德的耶稣会士圣文森特的格雷果瓦发表了一个发现：在双曲线下，只要两段区间端点的**比**相同，面积就相同。',
          ]);
          W.quiz(text, {
            q: '双曲线 $y=\\frac1x$ 下，从 $1$ 到 $2$ 的面积约是 $0.6931$。从 $2$ 到 $4$ 呢？',
            options: ['还是约 $0.6931$', '约 $1.3863$（两倍）', '约 $0.3466$（一半）', '约 $2$'],
            answer: 0,
            explain: '一样大。$[2,4]$ 比 $[1,2]$ 宽一倍，曲线却也矮了一半。右图已经把 $a$、$b$ 都设成 $2$，看 $[1,2]$ 那块怎样搬到 $[2,4]$。',
            wrongExplain: '其实一样大，还是约 $0.6931$。$[2,4]$ 比 $[1,2]$ 宽一倍，曲线却也矮了一半。右图已经把 $a$、$b$ 都设成 $2$，看 $[1,2]$ 那块怎样搬到 $[2,4]$。',
            onResult: () => { a = 2; b = 2; s = 0; upd(); U.timeout(() => play(1), 500); },
          });
          U.paras(text, [
            '为什么？把 $[1,b]$ 上的那块面积**横向拉伸 $a$ 倍**，它就落到 $[a,ab]$ 上。拉伸以后，双曲线恰好矮了 $a$ 倍：每条细条宽乘 $a$、高除以 $a$，面积不变。拖动"拉伸"看看。',
            '于是，$1$ 到 $ab$ 的面积 $=$ $1$ 到 $a$ 的面积 $+$ $a$ 到 $ab$ 的面积 $=$ $1$ 到 $a$ 的面积 $+$ $1$ 到 $b$ 的面积。**乘法变成了加法**，这正是对数的本性。1649 年，萨拉萨把这层关系明确写了出来。',
            '用今天的话说：记 $L(x)=\\int_1^x\\frac{dt}{t}$，刚才的发现就是',
            '$$L(ab)=L(a)+L(b),\\qquad L(1)=0.$$',
            '由基本定理，$L\'(x)=\\frac1x$；而卷一里 $(\\ln x)\'=\\frac1x$，$\\ln1=0$。导数处处相同、起点也相同的两个函数，只能是同一个：$L(x)=\\ln x$。',
          ]);
          W.keybox(text, { title: '倒数的积分', tex: '\\int\\frac{dx}{x}=\\ln|x|+C', note: '$x<0$ 时，$\\big(\\ln(-x)\\big)\'=\\frac{-1}{-x}=\\frac1x$，所以写成 $\\ln|x|$。' });
          W.callout(text, { kind: 'note', title: 'e 的另一张面孔', text: ['让双曲线下面积恰好等于 $1$ 的那个右端点，就是 $\\mathrm e$：', '$$\\int_1^{\\mathrm e}\\frac{dx}{x}=1,\\qquad \\mathrm e\\approx2.71828$$', '把右图的 $a$ 拖到 $\\mathrm e$ 附近试试。'] });

          const inv = x => 1 / x;
          const NS = 8;
          const F = W.figure(fig, { title: '双曲线 $y=\\frac1x$ 下的面积', legend: [['blue', '面积'], ['gold', '被拉伸的细条']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 7.1, ymin: -0.42, ymax: 1.55, height: 330, ticks: false, xstep: 1, ystep: 0.5,
            draw(p) {
              const c = C(), lam = 1 + (a - 1) * s, ab = a * b;
              p.shade(inv, 1, a, { fill: Theme.a('blue', .3) });
              p.shade(inv, lam, lam * b, { fill: Theme.a('blue', .14) });
              for (let j = 0; j <= NS; j++) {
                const xj = lam * (1 + (b - 1) * j / NS);
                p.seg(xj, 0, xj, 1 / xj, { color: c.gold, width: 1, alpha: j === 0 || j === NS ? 0.95 : 0.5, glow: false });
              }
              p.fn(inv, { color: c.blue, from: 0.62, to: 7.1 });
              // 刻度：1、ab
              p.seg(1, -0.04, 1, 0.04, { color: c.axis, width: 1, glow: false });
              p.labelPx('1', p.X(1), p.Y(0) + 8, { size: 11.5, num: true, color: c.muted, align: 'center', base: 'top' });
              p.seg(ab, 0, ab, 1 / ab + 0.2, { color: Theme.a('ink2', .6), width: 1, dash: [3, 4], glow: false });
              p.tex('ab', 'ab', ab, 1 / ab + 0.2, { dy: -9, ay: 1, size: 14, color: 'ink2' });
              // 区域里的标签：放在区域中线处曲线高度的某个比例上，两块重叠时也错得开
              const wa = p.sx(a - 1), wb = p.sx(lam * (b - 1)), xa = (1 + a) / 2, xb = lam * (1 + b) / 2;
              p.tex('ia', '\\int_1^{a}', xa, 0.7 / xa, { size: 15, color: 'ink', alpha: U.smooth((wa - 26) / 14) });
              p.tex('ib', '\\int_1^{b}', xb, 0.3 / xb, { size: 15, color: 'gold', alpha: U.smooth((wb - 26) / 14) });
              // 拉伸完：1 到 ab 的总面积
              if (s > 0.9) {
                const al = U.smooth((s - 0.9) / 0.1), y = -0.26;
                p.seg(1, y, ab, y, { color: c.ink2, width: 1.2, alpha: al, glow: false });
                p.seg(1, y - 0.04, 1, y + 0.04, { color: c.ink2, width: 1.2, alpha: al, glow: false });
                p.seg(ab, y - 0.04, ab, y + 0.04, { color: c.ink2, width: 1.2, alpha: al, glow: false });
                p.tex('iab', '\\int_1^{ab}=\\int_1^{a}+\\int_1^{b}', (1 + ab) / 2, y, { size: 14, color: 'ink', bg: true, alpha: al });
              }
            },
          });
          const ha = p.handle({ get: () => [a, 0], set: x => { let v = U.clamp(Math.round(x * 100) / 100, 1.1, 2.8); if (Math.abs(v - Math.E) < 0.03) v = Math.E; a = v; upd(); }, color: 'gold', label: 'a', ldx: 10, ldy: 20 });
          p.handle({ get: () => [b, 0], set: x => { b = U.clamp(Math.round(x * 100) / 100, 1.1, 2.4); upd(); }, color: 'gold', label: 'b', ldx: 10, ldy: 20 });
          const sS = W.slider({ label: '拉伸', min: 0, max: 1, step: 0.01, value: 0, color: 'gold', fmt: v => Math.round(v * 100) + '%', onInput: v => { if (tw) { tw.stop(); tw = null; } s = v; upd(); } });
          function play(to) {
            if (tw) tw.stop();
            const from = s;
            tw = U.tween(1800 * Math.abs(to - from) + 1, e => { s = from + (to - from) * e; upd(); }, () => { tw = null; }, U.sine);
          }
          const go = W.btn('拉伸过去', () => play(s < 0.5 ? 1 : 0), { small: true, icon: 'right' });
          F.controls.append(sS, go);
          F.setCaption('拖动 $a$、$b$。金色细条是 $[1,b]$ 上的那块面积：拉伸时它沿着双曲线滑到 $[a,ab]$，宽乘 $a$，高除以 $a$。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$1$ 到 $a$ 的面积', { parent: ro, color: 'blue' });
          const r2 = W.readout('$1$ 到 $b$ 的面积', { parent: ro, color: 'gold' });
          const r3 = W.readout('$1$ 到 $ab$ 的面积', { parent: ro, color: 'blue', big: true });
          const r4 = W.readout('前两块之和', { parent: ro, big: true });
          let awarded = false;
          function upd() {
            const A1 = V2.simpson(inv, 1, a, 200), A2 = V2.simpson(inv, 1, b, 200), A3 = V2.simpson(inv, 1, a * b, 400);
            ha.label = a === Math.E ? 'a = e' : 'a';
            r1.set(fx(A1, 4)); r2.set(fx(A2, 4)); r3.set(fx(A3, 4)); r4.set(fx(A1 + A2, 4));
            sS.value = s;
            go.setLabel(s < 0.5 ? '拉伸过去' : '拉回来', s < 0.5 ? 'right' : 'left');
            if (s >= 0.99 && !awarded) { awarded = true; ctx.award('i4-log'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：换元 ================= */
      {
        id: 'subst', kind: 'lesson', title: '换元：链式法则倒过来',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '$\\int 2x\\cos(x^2)\\,dx$ 不在表里。可卷一的链式法则说 $(\\sin x^2)\'=\\cos(x^2)\\cdot2x$：这个被积函数，正是某个复合函数求导的结果。能不能把链式法则倒过来用？' });
          U.paras(text, [
            '链式法则：$[F(g(x))]\'=F\'(g(x))\\,g\'(x)$。倒过来读：只要被积函数长成 $f(g(x))\\,g\'(x)$ 的样子，而 $F\'=f$，它的原函数就是 $F(g(x))$。',
          ]);
          W.keybox(text, { title: '换元积分', tex: "\\int\\cf{f(g(x))\\,g'(x)}\\,\\cx{dx}=\\cv{F(g(x))}+C", note: '记 $\\cx{u}=g(x)$，则 $\\cx{du}=g\'(x)\\,\\cx{dx}$，积分变成 $\\int f(u)\\,du$。莱布尼茨的记号让它看起来就像约分。' });
          U.paras(text, [
            '例：$\\int2x\\cos(x^2)\\,dx$。令 $u=x^2$，$du=2x\\,dx$，于是',
            '$$\\int\\cos u\\,du=\\sin u+C=\\sin(x^2)+C$$',
            '这一章要交给终极问题的拼图，就是下面这一个：',
          ]);
          W.steps(text, [
            '求 $\\int2x\\,\\mathrm e^{-x^2}dx$。令 $\\cx{u}=x^2$，则 $\\cx{du}=2x\\,dx$：被积式 $\\mathrm e^{-x^2}\\cdot2x\\,dx$ 正好是 $\\mathrm e^{-u}\\,du$。',
            '$\\int\\mathrm e^{-u}du=-\\mathrm e^{-u}+C$。（求导验算：$(-\\mathrm e^{-u})\'=\\mathrm e^{-u}$。）',
            '换回 $x$：$\\int2x\\,\\mathrm e^{-x^2}dx=-\\mathrm e^{-x^2}+C$。验算：$(-\\mathrm e^{-x^2})\'=-\\mathrm e^{-x^2}\\cdot(-2x)=2x\\,\\mathrm e^{-x^2}$ ✓',
            '定积分：$\\int_0^R2x\\,\\mathrm e^{-x^2}dx=\\big[-\\mathrm e^{-x^2}\\big]_0^R=1-\\mathrm e^{-R^2}$。$R$ 越大，它越接近 $1$。',
          ]);
          U.paras(text, [
            '右图上下两块面积始终相等。上面是 $x$ 的世界，下面是 $u$ 的世界；金色细线把 $x$ 送到 $u=x^2$。拖动 $R$。',
          ]);
          W.callout(text, {
            kind: 'key', title: '拼图 u',
            text: [
              '钟形曲线 $\\mathrm e^{-x^2}$ 只要多乘一个 $2x$，面积就有了公式。第五章算钟形山的体积时，壳层法给出的正是',
              '$$\\int_0^R2\\pi r\\,\\mathrm e^{-r^2}dr=\\pi\\big(1-\\mathrm e^{-R^2}\\big),$$',
              '靠的就是这个换元。可是没有那个 $2x$ 的 $\\mathrm e^{-x^2}$ 呢？换元无从下手。',
            ],
          });

          const h = x => 2 * x * E(-x * x), f = u => E(-u);
          const Y0 = 1.55;
          let R = ctx.state.R != null ? ctx.state.R : 1.2;
          const Fg = W.figure(fig, { title: '$x$ 的世界与 $u$ 的世界', legend: [['blue', '面积'], ['gold', '$u=x^2$']] });
          const p = new Plot(Fg.body, {
            xmin: -0.32, xmax: 5.3, ymin: -0.4, ymax: 2.56, height: 380, grid: false, axes: false,
            draw(p) {
              const c = C(), R2 = R * R;
              // 映射细线：x → u = x²
              for (let x = 0.25; x <= 2.01; x += 0.25) p.seg(x, Y0, x * x, 0, { color: c.gold, width: 1, alpha: x % 0.5 < 1e-9 ? 0.3 : 0.14, dash: [3, 5], glow: false });
              // 面积
              p.shade(x => Y0 + h(x), 0, R, { fill: Theme.a('blue', .32), g: () => Y0 });
              p.shade(f, 0, R2, { fill: Theme.a('blue', .32) });
              // 两条数轴
              p.arrow(-0.22, Y0, 2.62, Y0, { color: c.axis, width: 1, head: 7, glow: false });
              p.seg(0, Y0, 0, Y0 + 0.96, { color: c.axis, width: 1, glow: false });
              p.arrow(-0.22, 0, 5.22, 0, { color: c.gold, width: 1.2, head: 7, alpha: 0.85, glow: false });
              p.seg(0, 0, 0, 1.1, { color: c.axis, width: 1, glow: false });
              [0.5, 1, 1.5, 2].forEach(x => {
                p.seg(x, Y0 - 0.035, x, Y0 + 0.035, { color: c.axis, width: 1, glow: false });
                p.labelPx(U.fmt(x, 2), p.X(x), p.Y(Y0) + 7, { size: 11, num: true, color: c.muted, align: 'center', base: 'top' });
                const u = x * x;
                p.seg(u, -0.035, u, 0.035, { color: c.gold, width: 1, glow: false });
                p.labelPx(U.fmt(u, 3), p.X(u), p.Y(0) + 7, { size: 11, num: true, color: c.gold, align: 'center', base: 'top' });
              });
              // 曲线
              p.fn(x => Y0 + h(x), { color: c.blue, from: 0, to: 2.55 });
              p.fn(f, { color: c.blue, from: 0, to: 5.2 });
              // R ↦ R²
              p.seg(R, Y0, R2, 0, { color: c.gold, width: 1.8 });
              p.seg(R, Y0, R, Y0 + h(R), { color: c.accent, width: 1.6, glow: false });
              p.seg(R2, 0, R2, f(R2), { color: c.accent, width: 1.6, glow: false });
              p.dot(R2, 0, { color: c.gold, r: 4.5 });
              p.tex('R2', '\\cx{R^2}', R2, 0, { dy: 26, size: 14 });
              p.tex('lt', '\\cf{y=2x\\,\\mathrm e^{-x^2}}', 1.1, Y0 + 0.82, { ax: 0, size: 14 });
              p.tex('lb', '\\cf{y=\\mathrm e^{-u}}', 0.42, 0.9, { ax: 0, size: 14 });
              p.tex('axx', '\\cx{x}', 2.62, Y0, { dy: -11, ax: 1, size: 15 });
              p.tex('axu', '\\cx{u}=\\cx{x}^2', 5.22, 0, { dy: -12, ax: 1, size: 15 });
            },
          });
          p.handle({ get: () => [R, Y0], set: x => { R = U.clamp(x, 0.05, 2.2); upd(); }, onEnd: () => { ctx.state.R = R; ctx.save(); ctx.award('i4-sub'); }, color: 'gold', label: 'R', ldx: 10, ldy: 22 });
          const sR = W.slider({ label: '$R$', min: 0.05, max: 2.2, step: 0.01, value: R, color: 'gold', onInput: v => { R = v; upd(); }, onChange: () => { ctx.state.R = R; ctx.save(); ctx.award('i4-sub'); } });
          Fg.controls.append(sR);
          Fg.setCaption('上：$2x\\,\\mathrm e^{-x^2}$ 在 $[0,R]$ 下的面积。下：$\\mathrm e^{-u}$ 在 $[0,R^2]$ 下的面积。两块面积都是现算的（辛普森法）。');
          const ro = W.readouts(fig);
          const rR = W.readout('$R$', { parent: ro, color: 'gold' });
          const rT = W.readout('上方的面积', { parent: ro, color: 'blue' });
          const rB = W.readout('下方的面积', { parent: ro, color: 'blue' });
          const rF = W.readout('$1-\\mathrm e^{-R^2}$', { parent: ro, color: 'violet', big: true });
          function upd() {
            sR.value = R;
            rR.set(fx(R, 2));
            rT.set(fx(V2.simpson(h, 0, R, 200), 6));
            rB.set(fx(V2.simpson(f, 0, R * R, 200), 6));
            rF.set(fx(1 - E(-R * R), 6));
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 探索：伸缩的数轴 ================= */
      {
        id: 'stretch', kind: 'play', title: '伸缩的数轴',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '上一幕的公式 $\\int f(g(x))\\,g\'(x)\\,dx=\\int f(u)\\,du$ 背后，有一个看得见的画面：**把数轴伸缩**。',
            '把 $x$ 轴想成一根橡皮筋，每个点 $x$ 被搬到 $u=g(x)$ 处。这里 $u=x^2$：$x<\\frac12$ 的一段被压紧，往后越来越被拉开。',
            '宽 $dx$ 的细条被拉成宽 $du=g\'(x)\\,dx$：宽度乘了 $g\'(x)=2x$ 倍。要面积不变，高度就得除以 $2x$，于是 $2x\\,\\mathrm e^{-x^2}$ 变成了 $\\mathrm e^{-x^2}=\\mathrm e^{-u}$。',
            '拖动"变形进度"，或者直接拖数轴右端的金色圆点。细条变宽、变矮，面积读数一动不动；到终点，细条的顶端正好落在 $\\mathrm e^{-u}$ 上。点一下某条细条，可以盯住它。',
          ]);
          W.keybox(text, { title: '伸缩之下，面积不变', tex: "\\cf{f(g(x))\\,g'(x)}\\,\\cx{dx}=\\cf{f(u)}\\,\\cx{du}", note: '宽度多了 $g\'(x)$ 倍，高度少了 $g\'(x)$ 倍：高乘宽，原封不动。' });
          W.callout(text, {
            kind: 'note', title: '同一个画面，两种读法',
            text: '卷一第六章的长镜头里，数轴也这样伸缩：那里看**长度**被拉长多少倍，得到链式法则；这里看**面积**怎样保持不变，得到换元。',
          });

          const g = x => x * x, dg = x => 2 * x, f = u => E(-u), h = x => f(g(x)) * dg(x);
          const XS = (x, s) => (1 - s) * x + s * g(x), dXS = (x, s) => (1 - s) + s * dg(x);
          let s = 0, n = 12, k = 8, tw = null;
          const yS = x => (s > 1 - 1e-9 ? f(g(x)) : h(x) / dXS(x, s));
          const strip = i => {
            const dx = 2 / n, x0 = i * dx, x1 = x0 + dx, m = x0 + dx / 2, A = h(m) * dx, X0 = XS(x0, s), X1 = XS(x1, s);
            return { x0, x1, m, A, X0, X1, w: X1 - X0, H: A / (X1 - X0) };
          };
          const total = () => { let t = 0; for (let i = 0; i < n; i++) t += strip(i).A; return t; };
          const Fg = W.figure(fig, { title: '把 $x$ 轴拉成 $u$ 轴：$u=x^2$', legend: [['blue', '面积'], ['gold', '细条的宽'], ['accent', '盯住的一条']] });
          const p = new Plot(Fg.body, {
            xmin: -0.3, xmax: 4.46, ymin: -0.44, ymax: 1.2, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), lk = U.smooth((s - 0.3) / 0.4);
              // 曲线下的面积与曲线（随伸缩变形）
              const pts = [];
              for (let i = 0; i <= 240; i++) { const x = 2 * i / 240; pts.push([XS(x, s), yS(x)]); }
              p.path([[XS(0, s), 0]].concat(pts, [[XS(2, s), 0]]), { fill: Theme.a('blue', .1), stroke: false, close: true });
              // 细条
              for (let i = 0; i < n; i++) {
                const q = strip(i), hl = i === k;
                p.rect(q.X0, 0, q.w, q.H, { fill: hl ? c.accent : c.blue, fillAlpha: hl ? 0.45 : 0.16, color: hl ? c.accent : c.gold, width: hl ? 1.6 : 1, alpha: hl ? 1 : 0.7, glow: false });
              }
              p.path(pts, { color: c.blue, width: 2.4 });
              if (s > 0.98) p.fn(f, { color: c.blue, width: 1.2, dash: [5, 5], alpha: 0.6, from: 4, to: 4.4 });
              // 数轴：金色小刻度是橡皮筋上原本等距的记号
              p.arrow(-0.22, 0, 4.4, 0, { color: c.axis, width: 1, head: 7, glow: false });
              p.seg(0, 0, 0, 1.13, { color: c.axis, width: 1, glow: false });
              for (let j = 1; j < 20; j++) { const X = XS(j / 10, s); p.seg(X, -0.022, X, 0.022, { color: c.gold, width: 1, alpha: 0.5, glow: false }); }
              [0.5, 1, 1.5, 2].forEach(x => {
                const X = XS(x, s);
                p.seg(X, -0.045, X, 0.045, { color: c.gold, width: 1.3, glow: false });
                p.labelPx(U.fmt(x, 2), p.X(X), p.Y(0) + 8, { size: 11.5, num: true, color: c.muted, align: 'center', base: 'top', alpha: 1 - lk });
                p.labelPx(U.fmt(g(x), 3), p.X(X), p.Y(0) + 8, { size: 11.5, num: true, color: c.gold, align: 'center', base: 'top', alpha: lk });
              });
              p.tex('ax', '\\cx{x}', 4.4, 0, { dy: -26, ax: 1, size: 15, alpha: 1 - lk });
              p.tex('au', '\\cx{u}=\\cx{x}^2', 4.4, 0, { dy: -26, ax: 1, size: 15, alpha: lk });
              // 盯住的那一条：宽与高
              const q = strip(k), yb = -0.27;
              p.seg(q.X0, yb, q.X1, yb, { color: c.gold, width: 1.6, glow: false });
              p.seg(q.X0, yb - 0.03, q.X0, yb + 0.03, { color: c.gold, width: 1.4, glow: false });
              p.seg(q.X1, yb - 0.03, q.X1, yb + 0.03, { color: c.gold, width: 1.4, glow: false });
              p.tex('w0', '\\cx{dx}', (q.X0 + q.X1) / 2, yb, { dy: 14, size: 14, alpha: 1 - lk });
              p.tex('w1', '\\cx{du}=2x\\,\\cx{dx}', (q.X0 + q.X1) / 2, yb, { dy: 14, size: 14, alpha: lk });
              p.tex('h0', '\\cf{2x\\,\\mathrm e^{-x^2}}', q.X1, q.H, { dx: 8, dy: -4, ax: 0, ay: 1, size: 13.5, bg: true, alpha: 1 - lk });
              p.tex('h1', '\\cf{\\mathrm e^{-u}}', q.X1, q.H, { dx: 8, dy: -4, ax: 0, ay: 1, size: 13.5, bg: true, alpha: lk });
            },
          });
          p.handle({ get: () => [XS(2, s), 0], set: x => { stop(); s = U.clamp((x - 2) / 2, 0, 1); upd(); }, color: 'gold' });
          p.pointer({
            down: x => {
              for (let i = 0; i < n; i++) { const q = strip(i); if (x >= q.X0 && x <= q.X1) { k = i; upd(); return; } }
            },
          });
          function stop() { if (tw) { tw.stop(); tw = null; } }
          const sS = W.slider({ label: '变形进度', min: 0, max: 1, step: 0.005, value: s, color: 'gold', fmt: v => Math.round(v * 100) + '%', onInput: v => { stop(); s = v; upd(); } });
          const go = W.btn('拉伸', () => {
            stop();
            const from = s, to = s < 0.5 ? 1 : 0;
            tw = U.tween(2600 * Math.abs(to - from) + 1, e => { s = from + (to - from) * e; upd(); }, () => { tw = null; }, U.sine);
          }, { small: true, icon: 'right' });
          const sn = W.seg([{ label: '6 条', value: 6 }, { label: '12 条', value: 12 }, { label: '24 条', value: 24 }], { value: n, onChange: v => { const xm = strip(k).m; n = v; k = U.clamp(Math.floor(xm / (2 / n)), 0, n - 1); upd(); } });
          Fg.controls.append(sS, go, sn);
          const ro = W.readouts(fig);
          const rW = W.readout('这一条的宽', { parent: ro, color: 'gold' });
          const rH = W.readout('这一条的高', { parent: ro, color: 'blue' });
          const rA = W.readout('这一条的面积', { parent: ro, color: 'accent' });
          const rS = W.readout('细条面积之和', { parent: ro, color: 'blue', big: true });
          function upd() {
            const q = strip(k);
            sS.value = s;
            go.setLabel(s < 0.5 ? '拉伸' : '缩回', s < 0.5 ? 'right' : 'left');
            rW.set(fx(q.w, 4)); rH.set(fx(q.H, 4)); rA.set(fx(q.A, 5)); rS.set(fx(total(), 5));
            Fg.setCaption('盯住的这一条在 $x\\approx' + U.fmt(q.m, 3) + '$ 处，$2x\\approx' + U.fmt(2 * q.m, 3) + '$：拉到底时，宽度乘 $' + U.fmt(2 * q.m, 3) + '$，高度除以同一个数。精确面积 $1-\\mathrm e^{-4}\\approx' + fx(1 - E(-4), 5) + '$。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 讲解：分部积分 ================= */
      {
        id: 'parts', kind: 'lesson', title: '分部积分：乘法法则倒过来',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '$\\int x\\cos x\\,dx$、$\\int x\\,\\mathrm e^xdx$、$\\int\\ln x\\,dx$：既不在表里，也看不出是哪个复合函数求导的结果。被积函数是两样东西的**乘积**，那就把卷一的乘法法则倒过来。' });
          U.paras(text, [
            '乘法法则：$(uv)\'=u\'v+uv\'$。两边积分，再把 $u\'dx$ 记作 $du$、$v\'dx$ 记作 $dv$：',
            '$$uv=\\int v\\,du+\\int u\\,dv$$',
            '移一下项，就是',
          ]);
          W.keybox(text, { title: '分部积分', tex: '\\int u\\,dv=uv-\\int v\\,du', note: '想求的 $\\int u\\,dv$ 不好求，就换成 $\\int v\\,du$，希望它好求一些。' });
          U.paras(text, [
            '右图是它的几何样子：以 $u$ 为横轴、$v$ 为纵轴画出曲线，它把长方形 $uv$ 切成两块。{t|朱色}一块是 $\\int u\\,dv$，{f|蓝色}一块是 $\\int v\\,du$，拼起来正好是整个长方形。拖动曲线的端点。',
          ]);
          W.steps(text, [
            '求 $\\int x\\,\\mathrm e^xdx$。选 $u=x$（求导后变成 $1$，更简单），$dv=\\mathrm e^xdx$（积分后还是 $\\mathrm e^x$）。',
            '于是 $du=dx$，$v=\\mathrm e^x$。代入：$\\int x\\,\\mathrm e^xdx=x\\,\\mathrm e^x-\\int\\mathrm e^xdx$。',
            '$=x\\,\\mathrm e^x-\\mathrm e^x+C=(x-1)\\mathrm e^x+C$。验算：$\\big((x-1)\\mathrm e^x\\big)\'=\\mathrm e^x+(x-1)\\mathrm e^x=x\\,\\mathrm e^x$ ✓',
          ]);
          U.paras(text, [
            '再看 $\\int\\ln x\\,dx$。表里没有 $\\ln x$，可以把它看成 $\\ln x\\cdot1$，取 $u=\\ln x$、$dv=dx$：',
            '$$\\int\\ln x\\,dx=x\\ln x-\\int x\\cdot\\frac1x\\,dx=x\\ln x-x+C$$',
            '扉页上问的 $\\int x\\cos x\\,dx$ 也一样：取 $u=x$、$dv=\\cos x\\,dx$，得 $x\\sin x+\\cos x+C$。右图的三个例子可以逐一切换。',
          ]);
          W.callout(text, { kind: 'think', title: '怎样挑 u', text: '让 $u$ 求导后变简单，比如 $x$ 变成 $1$，$\\ln x$ 变成 $\\frac1x$；让 $dv$ 容易积出来。挑反了，积分只会越拆越难：试试 $u=\\mathrm e^x$、$dv=x\\,dx$。' });

          const EX = {
            xex: { label: '$x\\,\\mathrm e^x$', u: t => t, v: t => E(t), du: () => 1, dv: t => E(t), t0: 0, lo: 0.15, hi: 2, t1: 1.5, view: [-0.32, 2.5, -0.7, 8.2], ut: 'u=x', vt: 'v=\\mathrm e^x', ans: b => (b - 1) * E(b) + 1, at: '(b-1)\\mathrm e^b+1', it: '\\int_0^b x\\,\\mathrm e^x dx' },
            ln: { label: '$\\ln x$', u: t => Math.log(t), v: t => t, du: t => 1 / t, dv: () => 1, t0: 1, lo: 1.15, hi: 5, t1: 3.5, view: [-0.3, 1.95, -0.6, 5.7], ut: 'u=\\ln x', vt: 'v=x', ans: b => b * Math.log(b) - b + 1, at: 'b\\ln b-b+1', it: '\\int_1^b\\ln x\\,dx' },
            xcos: { label: '$x\\cos x$', u: t => t, v: Math.sin, du: () => 1, dv: Math.cos, t0: 0, lo: 0.15, hi: 1.55, t1: 1.2, view: [-0.3, 1.95, -0.16, 1.2], ut: 'u=x', vt: 'v=\\sin x', ans: b => b * Math.sin(b) + Math.cos(b) - 1, at: 'b\\sin b+\\cos b-1', it: '\\int_0^b x\\cos x\\,dx' },
          };
          let key = 'xex', t1 = EX.xex.t1;
          const X = () => EX[key];
          const curve = () => { const e = X(), pts = []; for (let i = 0; i <= 120; i++) { const t = e.t0 + (t1 - e.t0) * i / 120; pts.push([e.u(t), e.v(t)]); } return pts; };
          const Fg = W.figure(fig, { title: '', legend: [['accent', '$\\int u\\,dv$'], ['blue', '$\\int v\\,du$']] });
          const titleEl = Fg.head.querySelector('.fig-title');
          const p = new Plot(Fg.body, {
            xmin: -0.32, xmax: 2.5, ymin: -0.7, ymax: 8.2, height: 340, xlabel: 'u', ylabel: 'v',
            draw(p) {
              const c = C(), e = X(), pts = curve();
              const [u0, v0] = pts[0], [u1, v1] = pts[pts.length - 1];
              const blue = [[u0, 0]].concat(pts, [[u1, 0]]);
              const red = [[0, v0]].concat(pts, [[0, v1]]);
              p.poly(blue, { fill: Theme.a('blue', .3), stroke: false });
              p.poly(red, { fill: Theme.a('accent', .3), stroke: false });
              if (u0 * v0 > 1e-9) p.rect(0, 0, u0, v0, { fill: Theme.a('ink2', .1), stroke: false });
              p.rect(0, 0, u1, v1, { color: Theme.a('ink2', .7), width: 1.2, dash: [5, 4], glow: false });
              p.path(pts, { color: c.ink, width: 2.4 });
              p.dot(u0, v0, { color: c.ink2, r: 3.5 });
              const cb = centroid(blue), cr = centroid(red);
              p.tex('iv', '\\cf{\\int v\\,du}', cb[0], cb[1], { size: 14, alpha: U.smooth((p.sx(u1 - u0) - 50) / 20) });
              p.tex('iu', '\\ct{\\int u\\,dv}', cr[0], cr[1], { size: 14, alpha: U.smooth((p.sy(v1 - v0) - 40) / 20) * U.smooth((p.sx(u1) - 60) / 20) });
              p.tex('uv', 'u_1v_1', u1, v1, { dx: 10, dy: -10, ax: 0, ay: 1, size: 13, color: 'ink2', bg: true });
              p.tex('lu', '\\cm{' + e.ut + '}', p.v.xmax, 0, { dx: -6, dy: 12, ax: 1, ay: 0, size: 12.5 });
              p.tex('lv', '\\cm{' + e.vt + '}', 0, p.v.ymax, { dx: 22, dy: 6, ax: 0, ay: 0, size: 12.5 });
            },
          });
          p.handle({
            get: () => { const e = X(); return [e.u(t1), e.v(t1)]; },
            set: (x, y) => {
              const e = X();
              let best = t1, bd = Infinity;
              for (let i = 0; i <= 240; i++) {
                const t = e.lo + (e.hi - e.lo) * i / 240, d = Math.hypot(p.X(e.u(t)) - p.X(x), p.Y(e.v(t)) - p.Y(y));
                if (d < bd) { bd = d; best = t; }
              }
              t1 = best; upd();
            },
            onEnd: () => ctx.award('i4-parts'),
            color: 'ink',
          });
          const seg = W.seg(Object.keys(EX).map(k => ({ label: EX[k].label, value: k })), {
            value: key, onChange: v => { key = v; t1 = X().t1; p.setView(...X().view); upd(); ctx.award('i4-parts'); },
          });
          Fg.controls.append(seg);
          Fg.setCaption('横轴是 $u$，纵轴是 $v$。白线是曲线 $(u(x),v(x))$，虚线框是整个长方形 $u_1v_1$。');
          const ro = W.readouts(fig);
          const rU = W.readout('$\\int u\\,dv$（数值）', { parent: ro, color: 'accent' });
          const rV = W.readout('$\\int v\\,du$（数值）', { parent: ro, color: 'blue' });
          const rR = W.readout('$u_1v_1-u_0v_0$', { parent: ro });
          const rF = W.readout('', { parent: ro, color: 'violet', big: true });
          function upd() {
            const e = X();
            titleEl.innerHTML = U.md('$' + e.it + '$：取 $' + e.ut + '$，$' + e.vt + '$');
            const Iu = V2.simpson(t => e.u(t) * e.dv(t), e.t0, t1, 200), Iv = V2.simpson(t => e.v(t) * e.du(t), e.t0, t1, 200);
            rU.set(fx(Iu, 4)); rV.set(fx(Iv, 4)); rR.set(fx(e.u(t1) * e.v(t1) - e.u(e.t0) * e.v(e.t0), 4));
            rF.setLabel('公式 $' + e.at + '$，$b=' + U.fmt(t1, 2) + '$');
            rF.set(fx(e.ans(t1), 4));
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用：药物的曲线下面积 ================= */
      {
        id: 'auc', kind: 'world', tag: '医学', title: '药物的"曲线下面积"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '两种药，一种来得快、去得也快，一种来得慢、去得也慢。哪一种让身体"总共"接触了更多的药？只看最高浓度说不清，要看整条曲线。' });
          U.paras(text, [
            '口服一剂药后，药物先被吸收进血液，再被肝、肾慢慢清除，血液里的浓度 $C(t)$ 先升后降。最简单的"单室模型"给出右图这样的曲线（数值是示意）。',
            '曲线下的面积叫 **AUC**（area under the curve，曲线下面积），单位是"毫克·小时/升"。它衡量身体受到的**总暴露量**：浓度高一倍，或者维持久一倍，面积都翻一倍。',
            '单室模型里 $C(t)=A\\,(\\mathrm e^{-k_et}-\\mathrm e^{-k_at})$，$k_a$、$k_e$ 分别是吸收和消除的速率。用换元，$\\int\\mathrm e^{-kt}dt=-\\frac1k\\mathrm e^{-kt}+C$，AUC 就有了公式：',
            '$$\\int_0^{24}C\\,dt=A\\Big[\\frac{1-\\mathrm e^{-24k_e}}{k_e}-\\frac{1-\\mathrm e^{-24k_a}}{k_a}\\Big]$$',
            '可病人身上量不出一条连续的曲线，只能隔一段时间抽一次血。药代动力学里常用**梯形法**：把相邻的采样点连成直线，再把梯形面积加起来，正是第一章的办法。',
          ]);
          W.callout(text, {
            kind: 'world', title: '仿制药怎样证明"一样"',
            text: '仿制药上市前要做**生物等效性试验**：一批健康志愿者先后服用仿制药和原研药，比较两者的 AUC 与峰浓度。各国药监部门的通行标准是：两者之比（几何均值）的 90% 置信区间要落在 80%–125% 之内。',
          });
          U.paras(text, [
            '拖动吸收速率：峰变高或变矮，来得早或晚，可 0–24 小时的 AUC 几乎不变。为什么？第六章把面积算到无穷远，就能看清。',
          ]);

          const C0 = 10, TS = [0, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16, 24];
          let ka = 1.2, th = 6, showT = true;
          const ke = () => Math.LN2 / th;
          const amp = () => C0 * ka / (ka - ke());
          const conc = t => (t <= 0 ? 0 : amp() * (E(-ke() * t) - E(-ka * t)));
          const auc = T => amp() * ((1 - E(-ke() * T)) / ke() - (1 - E(-ka * T)) / ka);
          const tmax = () => Math.log(ka / ke()) / (ka - ke());
          const trap = () => { let s = 0; for (let i = 0; i + 1 < TS.length; i++) s += (conc(TS[i]) + conc(TS[i + 1])) / 2 * (TS[i + 1] - TS[i]); return s; };
          const Fg = W.figure(fig, { title: '口服一剂后的血药浓度（示意）', legend: [['blue', 'AUC'], ['gold', '采血点与梯形'], ['accent', '峰浓度']] });
          const p = new Plot(Fg.body, {
            xmin: -1.4, xmax: 25.8, ymin: -1.2, ymax: 10.9, height: 320, xstep: 4, ystep: 2, xlabel: 't', ylabel: 'C',
            draw(p) {
              const c = C();
              p.shade(conc, 0, 24, { fill: Theme.a('blue', .26) });
              if (showT) {
                for (let i = 0; i + 1 < TS.length; i++) {
                  const t0 = TS[i], t1 = TS[i + 1];
                  p.poly([[t0, 0], [t0, conc(t0)], [t1, conc(t1)], [t1, 0]], { color: c.gold, width: 1, alpha: 0.55, glow: false });
                }
              }
              p.fn(conc, { color: c.blue, from: 0, to: 25.8 });
              if (showT) TS.forEach(t => p.dot(t, conc(t), { color: c.gold, r: 3.2, ring: 1 }));
              p.seg(24, 0, 24, 9.9, { color: Theme.a('ink2', .5), width: 1, dash: [4, 4], glow: false });
              p.label('24 小时', 24, 9.9, { align: 'right', dx: -6, size: 11.5, color: c.muted });
              const tm = tmax(), cm = conc(tm);
              p.seg(tm, 0, tm, cm, { color: Theme.a('accent', .6), width: 1, dash: [3, 4], glow: false });
              p.dot(tm, cm, { color: c.accent, r: 5 });
              p.tex('cmax', '\\ct{C_{\\max}}', tm, cm, { dx: 12, dy: -12, ax: 0, size: 14 });
              const tl = Math.min(12, Math.max(6, tm + 6));
              p.tex('auc', '\\text{AUC}', tl, conc(tl) * 0.42, { size: 15, color: 'ink' });
              p.labelPx('mg/L', p.X(0) + 24, 8, { size: 11, color: c.muted, base: 'top' });
              p.labelPx('小时', p.W - 8, p.H - 6, { size: 11, color: c.muted, align: 'right', base: 'bottom' });
            },
          });
          const sa = W.slider({ label: '吸收速率 $k_a$', min: 0.3, max: 3, log: true, value: ka, color: 'blue', fmt: v => U.fmt(v, 2) + '/时', onInput: v => { ka = v; upd(); } });
          const sh = W.slider({ label: '半衰期 $T_{1/2}$', min: 3, max: 12, step: 0.5, value: th, color: 'blue', fmt: v => U.fmt(v, 1) + ' 时', onInput: v => { th = v; upd(); } });
          const tg = toggle('采血点与梯形', showT, v => { showT = v; upd(); });
          Fg.controls.append(sa, sh, tg);
          Fg.setCaption('蓝色面积是 0–24 小时的 AUC。金点是一种常见的采血时间表（示意），金框是梯形法用的梯形。消除速率 $k_e=\\ln2/T_{1/2}$。');
          const ro = W.readouts(fig);
          const rC = W.readout('峰浓度 $C_{\\max}$', { parent: ro, color: 'accent' });
          const rT = W.readout('达峰时间', { parent: ro, color: 'gold' });
          const rA = W.readout('AUC（公式）', { parent: ro, color: 'blue', big: true });
          const rQ = W.readout('梯形法估计', { parent: ro, color: 'gold' });
          function upd() {
            const tm = tmax();
            rC.set(fx(conc(tm), 2) + ' <small>mg/L</small>');
            rT.set(fx(tm, 2) + ' <small>小时</small>');
            rA.set(fx(auc(24), 1));
            rQ.set(fx(trap(), 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 高观点：写不出来的原函数 ================= */
      {
        id: 'liouville', kind: 'deep', title: '写不出来的原函数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '积分表为什么怎么写也写不全？是人们还不够聪明，还是有的原函数**根本**写不出来？' });
          U.paras(text, [
            '先说清楚"写出来"指什么。由多项式、根式、指数、对数、三角函数及它们的反函数，经过有限次加减乘除与复合得到的函数，叫**初等函数**。',
            '19 世纪 30 年代，法国数学家刘维尔建立了一套理论，由它可以证明：$\\mathrm e^{-x^2}$、$\\frac{\\sin x}{x}$、$\\frac{1}{\\ln x}$ 的原函数**都不是**初等函数。不是没找到，而是不存在。',
            '原函数本身照样存在：基本定理保证，面积函数 $A(x)=\\int_a^xf(t)\\,dt$ 就是一个原函数。右图用数值把它描出来（紫色）：$\\mathrm e^{-x^2}$ 的面积函数是一条漂亮的 S 形曲线，只是没有公式。',
            '对照 $x\\,\\mathrm e^{-x^2}$：只多一个 $x$，原函数就是 $-\\frac12\\mathrm e^{-x^2}$，换元一步到位。切换右图看看：白色虚线是公式，和紫色的数值曲线严丝合缝。',
          ]);
          W.reveal(text, {
            label: '刘维尔的思路（选读）',
            text: [
              '刘维尔理论的一个推论：设 $p(x)$、$q(x)$ 是有理函数（$q$ 不是常数）。$\\int p(x)\\,\\mathrm e^{q(x)}dx$ 是初等函数，当且仅当它能写成 $R(x)\\,\\mathrm e^{q(x)}+C$，其中 $R$ 也是有理函数。',
              '对 $\\mathrm e^{-x^2}$，就要找有理函数 $R$，使 $\\big(R\\,\\mathrm e^{-x^2}\\big)\'=\\mathrm e^{-x^2}$，也就是 $R\'-2xR=1$。',
              '$R$ 是多项式？比较最高次：$-2xR$ 比 $R\'$ 高两次，它的最高次项消不掉，左边不可能等于常数 $1$。$R$ 是分式？在分母的零点处，$R\'$ 比 $R$ 多"爆"一阶，也消不掉。所以这样的 $R$ 不存在。',
              '换成 $x\\,\\mathrm e^{-x^2}$：要 $R\'-2xR=x$，取 $R=-\\frac12$ 就行，这正是换元算出的答案。',
            ],
          });
          W.callout(text, {
            kind: 'key', title: '对终极问题意味着什么',
            text: '坏消息：钟形曲线下的面积 $\\int_a^b\\mathrm e^{-x^2}dx$ 不能靠"找原函数、代入 $F(b)-F(a)$"来算，基本定理这条直路走不通。这一卷剩下的几章都在绕路：第五、六章算体积，第七章用一座山的两种切法求出整片面积 $\\sqrt\\pi$，第八章逐项积分。到那时，这条 S 形曲线会有自己的名字：误差函数 erf。',
          });
          W.callout(text, { kind: 'deep', title: '今天的计算机怎么办', text: '1969 年，里施（R. Risch）给出一套算法：给定一个初等函数，判断它的原函数是不是初等函数，是的话就写出来。计算机代数系统求不定积分，用的就是这套思想。' });

          const FN = {
            xe: { label: '$x\\,\\mathrm e^{-x^2}$', f: x => x * E(-x * x), xr: [-3.2, 3.2], fr: [-0.62, 0.62], ar: [-0.62, 0.14], form: x => (E(-3.2 * 3.2) - E(-x * x)) / 2, ftex: '-\\tfrac12\\mathrm e^{-x^2}+C' },
            bell: { label: '$\\mathrm e^{-x^2}$', f: x => E(-x * x), xr: [-3.2, 3.2], fr: [-0.14, 1.14], ar: [-0.18, 1.98] },
            sinc: { label: '$\\frac{\\sin x}{x}$', f: x => (Math.abs(x) < 1e-8 ? 1 : Math.sin(x) / x), xr: [-12.6, 12.6], fr: [-0.36, 1.14], ar: [-0.3, 3.35] },
          };
          for (const k in FN) FN[k].A = cumulative(FN[k].f, FN[k].xr[0], FN[k].xr[1], FN[k].xr[0], 1600);
          let key = 'bell', x = 0.8, anim = null;
          const Fn = () => FN[key];
          const Fg = W.figure(fig, { title: '', legend: [['blue', '$f$'], ['violet', '$A(x)=\\int_a^x f$'], ['green', "$A'=f$"]] });
          const titleEl = Fg.head.querySelector('.fig-title');
          const top = new Plot(Fg.body, {
            xmin: -3.2, xmax: 3.2, ymin: -0.14, ymax: 1.14, height: 190, ylabel: 'f',
            draw(p) {
              const c = C(), fn = Fn(), a = fn.xr[0];
              p.shade(t => Math.max(0, fn.f(t)), a, x, { fill: Theme.a('blue', .32) });
              p.shade(t => Math.min(0, fn.f(t)), a, x, { fill: Theme.a('accent', .32) });
              p.fn(fn.f, { color: c.blue });
              p.seg(x, p.v.ymin, x, p.v.ymax, { color: c.accent, width: 1.6, alpha: 0.85 });
            },
          });
          const bot = new Plot(Fg.body, {
            xmin: -3.2, xmax: 3.2, ymin: -0.18, ymax: 1.98, height: 190, ylabel: 'A',
            draw(p) {
              const c = C(), fn = Fn(), a = fn.xr[0];
              p.fn(fn.A, { color: c.violet, width: 1.4, alpha: 0.28 });
              p.fn(fn.A, { color: c.violet, width: 2.6, from: a, to: Math.max(a + 1e-3, x) });
              if (fn.form) p.fn(fn.form, { color: c.ink, width: 1.4, dash: [6, 5], alpha: 0.9 });
              p.seg(x, p.v.ymin, x, p.v.ymax, { color: Theme.a('accent', .5), width: 1, glow: false });
              p.line(x, fn.A(x), fn.f(x), { color: c.green, width: 2, px: 46 });
              p.dot(x, fn.A(x), { color: c.violet, r: 4.5 });
              p.labelPx(fn.form ? '白色虚线：公式 −½e^(−x²) + C' : '没有初等公式', 12, 14, { size: 11.5, color: fn.form ? c.ink2 : c.muted, bg: true });
            },
          });
          top.handle({ get: () => [x, 0], set: v => { stop(); x = U.clamp(v, Fn().xr[0], Fn().xr[1]); upd(); }, color: 'gold' });
          bot.handle({ get: () => [x, Fn().A(x)], set: v => { stop(); x = U.clamp(v, Fn().xr[0], Fn().xr[1]); upd(); }, color: 'violet' });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          const play = W.playBtn(on => {
            if (!on) { stop(); return; }
            const fn = Fn(), a = fn.xr[0], b = fn.xr[1];
            if (x >= b - 1e-6) x = a;
            const from = x;
            anim = U.tween(6500 * (b - from) / (b - a) + 1, e => { x = from + (b - from) * e; upd(); }, () => { anim = null; play.playing = false; }, t => t);
          }, { small: true, label: '扫一遍' });
          const seg = W.seg(Object.keys(FN).map(k => ({ label: FN[k].label, value: k })), {
            value: key, onChange: v => {
              stop(); key = v;
              const fn = Fn();
              top.setView(fn.xr[0], fn.xr[1], ...fn.fr); bot.setView(fn.xr[0], fn.xr[1], ...fn.ar);
              x = fn.xr[0] + (fn.xr[1] - fn.xr[0]) * 0.62;
              upd();
            },
          });
          Fg.controls.append(seg, play);
          Fg.setCaption('上：被积函数，从左端 $a$ 扫到 $x$ 的面积（负的部分是朱色）。下：面积函数 $A(x)$，紫色是数值积分描出来的；绿线是它在 $x$ 处的切线，斜率恰好是 $f(x)$。');
          const ro = W.readouts(fig);
          const rx = W.readout('$x$', { parent: ro, color: 'gold' });
          const rA = W.readout('$A(x)$（数值）', { parent: ro, color: 'violet', big: true });
          const rF = W.readout('初等公式', { parent: ro });
          const rD = W.readout("斜率 $A'(x)=f(x)$", { parent: ro, color: 'green' });
          function upd() {
            const fn = Fn();
            titleEl.innerHTML = U.md('$\\cf{f(x)=' + fn.label.replace(/\$/g, '') + '}$ 与它的面积函数');
            rx.set(fx(x, 2)); rA.set(fx(fn.A(x), 5));
            rF.set(fn.form ? U.tex(fn.ftex) : '<span class="muted">写不出来</span>');
            rD.set(fx(fn.f(x), 4));
            top.request(); bot.request();
          }
          top.setView(-3.2, 3.2, ...FN.bell.fr); bot.setView(-3.2, 3.2, ...FN.bell.ar);
          upd();
        },
      },

      /* ================= 9 挑战：换元还是分部？ ================= */
      {
        id: 'quiz', kind: 'challenge', title: '换元还是分部？', gate: true, stars: 3,
        render(body, ctx) {
          ensureCss();
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六个定积分。每一题先判断该用哪种方法，再算出它的值（第六题只判断）。',
            '输入时可以写算式，比如 e-1、pi/2-1、ln(2)。方法判断对得 1 分；值第一次就算对，再得 1 分。满分 11 分：',
          ]);
          L.ul(text, ['10 分以上 —— ✦✦✦', '7 分以上 —— ✦✦', '其余 —— ✦']);
          W.callout(text, { kind: 'think', title: '先看形状', text: '被积函数里有"某个式子和它的导数"相乘？换元。两样不相干的东西相乘，其中一样求导后会变简单？分部。' });

          const Q = [
            { tex: '\\int_0^1 2x\\,\\mathrm e^{x^2}\\,dx', f: x => 2 * x * E(x * x), a: 0, b: 1, lo: -0.15, view: [-0.15, 1.25, -0.5, 6.1], m: 'sub', ans: Math.E - 1,
              why: '被积函数里有 $x^2$，旁边还跟着它的导数 $2x$：换元的标志。', how: '令 $u=x^2$，$du=2x\\,dx$，$u$ 从 $0$ 到 $1$：$\\int_0^1\\mathrm e^u\\,du=\\mathrm e-1\\approx1.71828$。' },
            { tex: '\\int_0^{\\pi/2} x\\cos x\\,dx', f: x => x * Math.cos(x), a: 0, b: Math.PI / 2, lo: -0.15, view: [-0.15, 1.8, -0.1, 0.72], m: 'parts', ans: Math.PI / 2 - 1,
              why: '$x$ 与 $\\cos x$ 相乘，谁也不是谁的导数。取 $u=x$，求导后变成 $1$：分部。', how: '$u=x$，$dv=\\cos x\\,dx$，$v=\\sin x$：$\\big[x\\sin x\\big]_0^{\\pi/2}-\\int_0^{\\pi/2}\\sin x\\,dx=\\frac\\pi2-1\\approx0.5708$。' },
            { tex: '\\int_0^1\\frac{2x}{1+x^2}\\,dx', f: x => 2 * x / (1 + x * x), a: 0, b: 1, lo: -0.15, view: [-0.15, 1.25, -0.1, 1.15], m: 'sub', ans: Math.LN2,
              why: '分母 $1+x^2$ 的导数正好是分子 $2x$：换元 $u=1+x^2$。', how: '令 $u=1+x^2$，$du=2x\\,dx$，$u$ 从 $1$ 到 $2$：$\\int_1^2\\frac{du}{u}=\\ln2\\approx0.6931$。' },
            { tex: '\\int_1^{\\mathrm e}\\ln x\\,dx', f: Math.log, a: 1, b: Math.E, lo: 0.3, view: [0.4, 3.0, -0.4, 1.15], m: 'parts', ans: 1,
              why: '表里没有 $\\ln x$ 的原函数。把它看成 $\\ln x\\cdot1$，取 $u=\\ln x$、$dv=dx$：分部。', how: '$u=\\ln x$，$dv=dx$：$\\big[x\\ln x\\big]_1^{\\mathrm e}-\\int_1^{\\mathrm e}dx=\\mathrm e-(\\mathrm e-1)=1$。' },
            { tex: '\\int_0^2 x\\,\\mathrm e^{-x^2}\\,dx', f: x => x * E(-x * x), a: 0, b: 2, lo: -0.15, view: [-0.15, 2.3, -0.05, 0.5], m: 'sub', ans: (1 - E(-4)) / 2,
              why: '又是"$x^2$ 和它的导数（差一个常数倍）"：换元，这正是本章的拼图。', how: '令 $u=x^2$，$x\\,dx=\\frac12du$，$u$ 从 $0$ 到 $4$：$\\frac12\\int_0^4\\mathrm e^{-u}du=\\frac12(1-\\mathrm e^{-4})\\approx0.4908$。' },
            { tex: '\\int_0^1\\mathrm e^{-x^2}\\,dx', f: x => E(-x * x), a: 0, b: 1, lo: -0.15, view: [-0.15, 1.25, -0.1, 1.15], m: 'none', ans: V2.bellArea(0, 1),
              why: '没有 $2x$ 可以配，分部也只会越拆越乱。刘维尔的理论说：它没有初等原函数。', how: '换元、分部都不行。它的值约为 $' + fx(V2.bellArea(0, 1), 6) + '$（数值积分），第八章会"只用加减乘除"把它算出来。' },
          ];
          const METHODS = ['sub', 'parts', 'none'];
          let qi = 0, score = 0, rec = [], result = null;
          const Fg = W.figure(fig, { title: '换元还是分部？', legend: [['blue', '要算的面积'], ['accent', '负的面积']] });
          const head = el('div', { class: 'antideriv-qhead' });
          Fg.body.appendChild(head);
          const p = new Plot(Fg.body, {
            xmin: -0.15, xmax: 1.25, ymin: -0.5, ymax: 6.1, height: 200,
            draw(p) {
              const c = C(), q = Q[Math.min(qi, Q.length - 1)];
              p.shade(t => Math.max(0, q.f(t)), q.a, q.b, { fill: Theme.a('blue', .32) });
              p.shade(t => Math.min(0, q.f(t)), q.a, q.b, { fill: Theme.a('accent', .32) });
              p.fn(q.f, { color: c.blue, from: Math.max(q.lo, p.v.xmin) });
              for (const xx of [q.a, q.b]) p.seg(xx, 0, xx, q.f(xx), { color: c.gold, width: 1.2, dash: [3, 4], glow: false });
            },
          });
          const box = el('div', { class: 'antideriv-qbox' });
          Fg.body.appendChild(box);
          const prog = el('div', { class: 'score-line' });
          Fg.controls.appendChild(prog);
          const refit = () => requestAnimationFrame(() => Book.fitFigs());
          function paint() {
            prog.innerHTML = '<span>第 <b>' + Math.min(qi + 1, Q.length) + '</b> / ' + Q.length + ' 题</span><span>得分 <b>' + score + '</b> / 11</span>';
          }
          function load() {
            const q = Q[qi];
            rec[qi] = { m: false, v: null };
            head.innerHTML = U.tex(q.tex, true);
            p.setView(...q.view);
            box.innerHTML = '';
            paint();
            W.quiz(box, {
              q: '第 ' + (qi + 1) + ' 题：先判断，用哪种方法？',
              options: ['换元', '分部', '都不行'],
              answer: METHODS.indexOf(q.m),
              explain: q.why, wrongExplain: q.why,
              onResult: ok => { if (ok) { score++; rec[qi].m = true; } paint(); value(); refit(); },
            });
            refit();
          }
          function value() {
            const q = Q[qi];
            if (q.m === 'none') { finishQ(); return; }
            let shown = false;
            const ni = W.numInput(box, {
              label: '再算出它的值：', answer: q.ans, rel: 2e-3, placeholder: '如 e-1',
              onResult: (ok, v, tries) => {
                if (ok) { if (tries === 1) { score++; rec[qi].v = true; } else rec[qi].v = false; paint(); finishQ(); }
                else if (tries >= 2 && !shown) {
                  shown = true;
                  const row = el('div', { class: 'btn-row' }, W.btn('看解法', () => {
                    rec[qi].v = false;
                    ni.querySelectorAll('input, button').forEach(x => { x.disabled = true; });
                    ni.className = 'num-input';
                    ni.querySelector('.ni-fb').textContent = '';
                    row.remove(); finishQ();
                  }, { small: true, kind: 'quiet', icon: 'eye' }));
                  box.appendChild(row); refit();
                }
              },
            });
            refit();
          }
          function finishQ() {
            const q = Q[qi];
            box.appendChild(el('div', { class: 'antideriv-how', html: '<b>解</b>' + U.md(q.how) }));
            const last = qi === Q.length - 1;
            box.appendChild(el('div', { class: 'btn-row' }, W.btn(last ? '看成绩' : '下一题', () => { if (last) done(); else { qi++; load(); } }, { kind: 'primary', small: true, icon: 'right' })));
            refit();
          }
          function done() {
            const stars = score >= 10 ? 3 : score >= 7 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            qi = Q.length;
            paint();
            box.innerHTML = '';
            const tb = W.table(box, ['题', '方法', '数值']);
            tb.rows(Q.map((q, i) => [U.tex(q.tex), rec[i].m ? '✓' : '✗', q.m === 'none' ? '—' : rec[i].v ? '✓' : '✗']));
            p.setView(...Q[Q.length - 1].view);
            refit();
            if (result) result.remove();
            result = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '换元还是分部 · 结算' }), W.starsRow(stars)),
              el('p', { html: U.md('11 分里得了 **' + score + '** 分。' + (stars === 3 ? '看形状、挑方法、算到底，一气呵成。' : '多看一眼被积函数的形状：有没有"某个式子和它的导数"？')) }));
            result.appendChild(W.btn('再做一遍', () => { qi = 0; score = 0; rec = []; load(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
            if (!ctx.more([result])) text.appendChild(result);
          }
          load();
        },
      },

      /* ================= 10 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：倒着求导',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '倒着求导，手里有了三样工具：一张反过来的表；换元，也就是链式法则倒过来；分部，也就是乘法法则倒过来。',
              '这一章交给钉板和硬币的拼图是 $u$。钟形曲线只要多乘一个 $2x$，面积就有了公式：',
              '$$\\int_0^R2x\\,\\mathrm e^{-x^2}dx=1-\\mathrm e^{-R^2}$$',
              '可钟形曲线本身 $\\mathrm e^{-x^2}$ 没有初等原函数，"找原函数、代入 $F(b)-F(a)$"这条直路走不通。从下一章起，我们绕路。',
            ],
            extra(text) {
              text.appendChild(el('div', { class: 'keybox' }, el('div', { class: 'k-title', text: '反过来的表' }), el('div', { class: 'k-body', html: U.tex(TABLE_TEX, true) })));
            },
            notes: [
              '$F\'=f$ 时，$F$ 是 $f$ 的**原函数**；全体原函数写成 $\\int f\\,dx=F+C$。定积分里 $C$ 相消。',
              '幂法则倒过来：$\\int x^n dx=\\frac{x^{n+1}}{n+1}+C$（$n\\ne-1$）。$n=-1$ 时是 $\\ln|x|$：双曲线下的面积把乘法变成加法。',
              '**换元**是链式法则倒过来：$u=g(x)$，$du=g\'(x)\\,dx$。画面上是数轴伸缩，宽乘 $g\'(x)$、高除以 $g\'(x)$，面积不变。',
              '**分部**是乘法法则倒过来：$\\int u\\,dv=uv-\\int v\\,du$。曲线把长方形 $uv$ 分成两块。',
              '药物的 AUC、各种"曲线下面积"，都靠原函数或数值积分算出来。',
              '刘维尔：$\\mathrm e^{-x^2}$、$\\frac{\\sin x}{x}$、$\\frac1{\\ln x}$ 的原函数存在，却不是初等函数。',
            ],
            next: '把钟形曲线绕竖直轴转一圈，就是一座钟形山。下一章把它一层层剥成圆柱壳，再加起来，这一章的换元正好派上用场：每层壳的体积约是 $2\\pi r\\,\\mathrm e^{-r^2}dr$。',
          });
        },
      },
    ],
  });
})();
