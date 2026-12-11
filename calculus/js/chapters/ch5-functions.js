/* =========================================================
   第五章 · 常用函数的导数 —— 幂、正弦、指数、对数
   幕：
   1 一张导数表（叙事）
   2 常数与直线（讲解）                → 卡：常数与直线
   3 幂函数（探索）                    → 卡：幂法则
   4 幂法则：二项式展开（证明）
   5 幂法则速答（挑战，3 星）
   6 正弦与余弦（讲解）                    → 卡：正弦的导数、余弦的导数
   7 为什么一定要用弧度（高观点）
   8 弹簧与交流电（应用 · 物理 · 电气）
   9 指数：寻找 e（探索，关卡）      → 卡：自然指数
  10 72 法则：多少年翻一番（应用 · 金融）
  11 对数：镜像（讲解）              → 卡：对数的导数、任意底数
  12 e^π 和 π^e，哪个大？（趣题）
  13 欧拉公式的预告（高观点）
  14 导数记忆（挑战，3 星）
  15 里程碑：sin 的全部导数（收获）
   ＋ 长镜头「转动的点」插在第 6 幕之后（js/films/f5-functions.js）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'f-const', chapter: 'functions', name: '常数与直线', formula: "(C)'=0,\\ \\ (kx+b)'=k", desc: '不变的东西，变化率为零；直线处处一样陡。' });
  Book.card({ id: 'f-power', chapter: 'functions', name: '幂法则', formula: "(x^n)'=n\\,x^{n-1}", desc: '指数搬下来当系数，指数减一。对负数、分数指数也成立。' });
  Book.card({ id: 'f-sin', chapter: 'functions', name: '正弦的导数', formula: "(\\sin x)'=\\cos x", desc: '圆上匀速转动的点，高度的变化率是速度的竖直分量。' });
  Book.card({ id: 'f-cos', chapter: 'functions', name: '余弦的导数', formula: "(\\cos x)'=-\\sin x", desc: '水平位置的变化率是速度的水平分量——向左，所以带负号。' });
  Book.card({ id: 'f-exp', chapter: 'functions', name: '自然指数', formula: "(\\e^x)'=\\e^x", desc: '唯一一个导数等于自己的指数函数，底数 $\\e\\approx2.71828$。' });
  Book.card({ id: 'f-ln', chapter: 'functions', name: '对数的导数', formula: "(\\ln x)'=\\dfrac1x", desc: '$\\e^x$ 的镜像：斜率三角形翻转，斜率变成倒数。' });
  Book.card({ id: 'f-ax', chapter: 'functions', name: '任意底数', formula: "(a^x)'=a^x\\ln a", desc: '指数函数的导数与自身成正比，比例系数是 $\\ln a$。' });

  /* 注入本章样式（翻牌游戏） */
  function ensureCss() {
    if (document.getElementById('css-functions')) return;
    const s = document.createElement('style');
    s.id = 'css-functions';
    s.textContent = `
      .mem-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
      @media (max-width: 560px) { .mem-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
      .mem-card { position: relative; aspect-ratio: 4 / 3.2; perspective: 900px; cursor: pointer; border: 0; padding: 0; background: none; font: inherit; }
      .mem-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 12px; }
      .mem-inner { position: absolute; inset: 0; transition: transform .5s cubic-bezier(.2,.7,.2,1); transform-style: preserve-3d; }
      .mem-card.up .mem-inner { transform: rotateY(180deg); }
      .mem-face { position: absolute; inset: 0; -webkit-backface-visibility: hidden; backface-visibility: hidden; border-radius: 12px; display: grid; place-items: center; border: 1px solid var(--rule); box-shadow: var(--shadow-sm); overflow: hidden; }
      .mem-back { background: var(--panel-2); background-image: repeating-linear-gradient(45deg, transparent 0 9px, var(--gold-soft) 9px 10px); }
      .mem-back span { width: 34px; height: 34px; display: grid; place-items: center; border: 1px solid var(--gold-line); border-radius: 50%; background: var(--panel); font: 700 15px/1 var(--serif); color: var(--gold); }
      .mem-front { background: var(--panel); transform: rotateY(180deg); font-size: 17px; color: var(--ink); }
      .mem-front .mem-k { position: absolute; top: 6px; left: 9px; font: 600 11.5px/1.2 var(--sans); color: var(--muted); letter-spacing: .06em; }
      .mem-front .mem-k .katex { font-size: 1em; }
      .mem-card.matched .mem-front { border-color: var(--green); background: var(--green-soft); }
      .mem-card.matched { cursor: default; }
      .mem-card.bad .mem-front { border-color: var(--accent); background: var(--accent-soft); }
      .deriv-table .katex-display { margin: 0; }
    `;
    document.head.appendChild(s);
  }

  /* π 刻度 */
  const piFmt = x => {
    const k = Math.round(x / (Math.PI / 2));
    if (Math.abs(x - k * Math.PI / 2) > 1e-6) return U.fmt(x, 2);
    if (k === 0) return '0';
    const even = k % 2 === 0, num = even ? k / 2 : k;
    return (num < 0 ? '−' : '') + (Math.abs(num) === 1 ? '' : Math.abs(num)) + 'π' + (even ? '' : '/2');
  };

  Book.chapter({
    id: 'functions',
    title: '常用函数的导数',
    subtitle: '幂、正弦、指数、对数',
    question: '要算 $\\sin$，先得知道它变化得多快、变化的快慢又变化得多快……**$\\sin$、$\\e^x$、$\\ln$ 的导数各是什么？为什么非用弧度不可？**',
    blurb: '计算器上的每个按键，都需要知道它的导数。把最常用的那几张，一张张亲手推出来。',
    outro: '幂、正弦、余弦、指数、对数——最常用的导数，你都亲手推出来、亲眼验证过了；$\\sin$ 在原点的全部导数也到手了。下一站，学习如何把它们**组合**起来。',
    scenes: [
      /* ================= 1 叙事 ================= */
      {
        id: 'arrive', kind: 'story', title: '一张导数表',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '终极问题绕不开 $\\sin$。要从一个已知的值推出别的值，就得知道 $\\sin$ 变化得多快——而且不止一次：变化的快慢又变化得多快，再往下……',
            '计算器上的其他按键也一样：$x^n$、$\\e^x$、$\\ln$，各自都需要知道导数。每次都从极限算起太慢了，最好有一张**导数表**，像查字典一样。',
            '这一章就把右边这张表编出来。我们不背公式：每一行都要亲眼看到它是从哪里来的。',
            '顺带回答两个历史上的疑问：为什么数学家坚持用**弧度**量角？为什么偏偏选中 $\\e$ 作为指数的底？答案是同一个——只有这样，导数才最干净。',
            '1748 年，欧拉在《无穷分析引论》里用单位圆和 $\\e$，把三角函数和指数函数安放进了同一个框架。这一章走的，就是他铺下的路。',
          ]);
          const F = W.figure(fig, { title: '要编的表', legend: [['accent', '终极问题要用'], ['ink', '其他按键']] });
          F.body.appendChild(U.el('div', { class: 'deriv-todo', html: U.tex("\\def\\arraystretch{1.7}\\begin{array}{c|c|l} \\quad f(x)\\quad & \\quad f'(x)\\quad & \\\\ \\hline x^n & \\cm{?} & \\cm{\\text{多项式}}\\\\ \\ct{\\sin x} & \\cm{?} & \\ct{\\text{终极问题}}\\\\ \\ct{\\cos x} & \\cm{?} & \\ct{\\text{终极问题}}\\\\ \\e^x & \\cm{?} & \\cm{\\text{复利、生长、衰变}}\\\\ \\ln x & \\cm{?} & \\cm{\\text{对数}} \\end{array}", true) }));
          F.setCaption('读完这一章，问号会全部填上。');
        },
      },

      /* ================= 2 讲解：常数与直线 ================= */
      {
        id: 'lines', kind: 'lesson', title: '常数与直线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '先在浅滩热身。最简单的函数是**常数** $f(x)=C$：图像是一条水平线，$x$ 怎么变，$y$ 都纹丝不动——变化率处处是 $0$。',
            '再看**一次函数** $f(x)=kx+b$：$x$ 每增加 $1$，$y$ 就增加 $k$，在哪里都一样。直线的切线就是它自己，斜率处处是 $k$。',
            '拖动滑块和直线上的点。注意 $b$ 只是把直线上下平移，**不改变陡峭程度**，所以导数里没有 $b$。',
          ]);
          W.keybox(text, {
            title: '浅滩的规则', tex: "(C)'=0,\\qquad (kx+b)'=k",
            note: '把 $k$ 拖到 $0$，一次函数就变回了常数函数，导数也随之变成 $0$。',
          });
          W.callout(text, {
            kind: 'note', title: '一个推论',
            text: '给任何函数加上一个常数，图像整体上下平移，每一点的陡峭程度都不变：$\\big(f(x)+C\\big)\'=f\'(x)$。',
          });

          let k = 1.2, b = 0.5, x0 = 1;
          const F = W.figure(fig, { title: '$y=kx+b$ 与它的导数' });
          const p = new Plot(F.body, {
            xmin: -4, xmax: 4, ymin: -3.6, ymax: 3.6, equal: true, height: 300,
            draw(p) {
              const c = C();
              const y0 = k * x0 + b;
              p.line(x0, y0, k, { color: Theme.a('accent', .35), width: 9, cap: 'butt' });
              p.line(0, b, k, { color: c.blue, width: 2.6 });
              p.poly([[x0, y0], [x0 + 1, y0], [x0 + 1, y0 + k]], { fill: Theme.a('accent', .12) });
              p.seg(x0, y0, x0 + 1, y0, { color: c.ink2, width: 1.6 });
              p.seg(x0 + 1, y0, x0 + 1, y0 + k, { color: c.accent, width: 2.4 });
              p.label('1', x0 + .5, y0, { dy: k >= 0 ? 12 : -12, align: 'center', size: 13, num: true, color: c.ink2 });
              if (Math.abs(k) > .15) p.label('k', x0 + 1, y0 + k / 2, { dx: 8, math: true, size: 15, color: c.accent });
              p.dot(0, b, { color: c.blue, r: 3.5 });
              p.label('b', 0, b, { dx: -10, dy: -10, align: 'right', math: true, size: 14, color: c.blue });
            },
          });
          p.handle({ get: () => [x0, k * x0 + b], set: x => { x0 = U.clamp(x, -3.4, 2.6); p.request(); }, color: 'accent' });
          const q = new Plot(F.body, {
            xmin: -4, xmax: 4, ymin: -3.6, ymax: 3.6, height: 130, ylabel: "y'",
            draw(q) {
              const c = C();
              // 与上图共用横轴刻度
              if (Math.abs(q.base.xmin - p.v.xmin) > 1e-9 || Math.abs(q.base.xmax - p.v.xmax) > 1e-9) q.setView(p.v.xmin, p.v.xmax, -3.6, 3.6);
              q.hline(k, { color: c.green, width: 2.6, dash: [] });
              q.dot(x0, k, { color: c.green, r: 4.5 });
              q.labelPx("导数 f′(x) = " + U.fmt(k, 2), 10, 14, { size: 12.5, color: c.green, bg: true });
            },
          });
          const sk = W.slider({ label: '斜率 $k$', min: -3, max: 3, step: 0.1, value: k, onInput: v => { k = v; upd(); } });
          const sb = W.slider({ label: '截距 $b$', min: -3, max: 3, step: 0.1, value: b, color: 'blue', onInput: v => { b = v; upd(); } });
          const zero = W.btn('变成常数 ($k=0$)', () => { k = 0; sk.value = 0; upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(sk, sb, zero);
          const ro = W.readouts(fig);
          const rf = W.readout('函数', { parent: ro, color: 'blue' });
          const rd = W.readout('导数', { parent: ro, color: 'green' });
          let touched = 0;
          function upd() {
            rf.set(U.tex('f(x)=' + (k === 0 ? U.fmt(b, 2) : (U.fmt(k, 2) + 'x' + (b >= 0 ? '+' : '') + U.fmt(b, 2)).replace('−', '-'))));
            rd.set(U.tex("f'(x)=" + U.fmt(k, 2).replace('−', '-')));
            p.request(); q.request();
            if (++touched > 2) ctx.award('f-const');
          }
          upd();
        },
      },

      /* ================= 3 探索：幂函数 ================= */
      {
        id: 'power', kind: 'play', title: '幂函数',
        render(body, ctx) {
          /* ---- 立方体 ---- */
          const A = L.split(body);
          W.why(A.text, { text: '多项式是芯片最拿手的东西——只用乘法和加法就能算出来。$x^n$ 的导数，是一切多项式求导的基础；到第八章，它还会是计算 $\\sin 37^\\circ$ 的主力。' });
          U.paras(A.text, [
            '先看**幂函数** $x^n$。上一章的钢板已经告诉我们 $(x^2)\'=2x$：正方形多出两条边条。',
            '换成**立方体**呢？棱长为 $x$ 的立方体，体积是 $x^3$。棱长多出 $\\dd x$，多出来的体积由三种零件组成：',
          ]);
          L.ul(A.text, [
            '三块薄板（==朱色==），每块 $x^2\\,\\dd x$；',
            '三根细棍（<span class="hl-gold">金色</span>），每根 $x\\,(\\dd x)^2$；',
            '一个小角块（<span class="hl-violet">紫色</span>），$(\\dd x)^3$。',
          ]);
          U.paras(A.text, [
            '打开"**分解**"看清每一块，再把 $\\dd x$ 调小：细棍和角块越来越不值一提。于是',
            "$$\\dd(x^3)\\approx 3x^2\\,\\dd x,\\qquad (x^3)'=3x^2.$$",
          ]);

          const K30 = Math.cos(Math.PI / 6);
          const proj = (X, Y, Z) => [(Y - X) * K30, Z - (X + Y) * 0.5];
          let x = 1.8, dx = 0.5, g = 0, explode = false;
          const F = W.figure(A.fig, { title: '长大的立方体' });
          const p = new Plot(F.body, {
            xmin: -3.2, xmax: 3.2, ymin: -3.65, ymax: 3.65, equal: true, grid: false, axes: false, height: 340,
            draw(p) {
              const c = C();
              const box = (x0, y0, z0, a, b, h, col) => {
                const top = [proj(x0, y0, z0 + h), proj(x0 + a, y0, z0 + h), proj(x0 + a, y0 + b, z0 + h), proj(x0, y0 + b, z0 + h)];
                const fx = [proj(x0 + a, y0, z0), proj(x0 + a, y0 + b, z0), proj(x0 + a, y0 + b, z0 + h), proj(x0 + a, y0, z0 + h)];
                const fy = [proj(x0, y0 + b, z0), proj(x0 + a, y0 + b, z0), proj(x0 + a, y0 + b, z0 + h), proj(x0, y0 + b, z0 + h)];
                for (const [face, al] of [[fx, .42], [fy, .6], [top, .22]]) {
                  p.poly(face, { fill: c.panel });
                  p.poly(face, { fill: Theme.a(c[col], al), color: Theme.a(c.ink, .5), width: 1 });
                }
              };
              const pieces = [
                [0, 0, 0, x, x, x, 'blue'],
                [x + g, 0, 0, dx, x, x, 'accent'], [0, x + g, 0, x, dx, x, 'accent'], [0, 0, x + g, x, x, dx, 'accent'],
                [x + g, x + g, 0, dx, dx, x, 'gold'], [x + g, 0, x + g, dx, x, dx, 'gold'], [0, x + g, x + g, x, dx, dx, 'gold'],
                [x + g, x + g, x + g, dx, dx, dx, 'violet'],
              ];
              pieces.sort((u, v) => (u[0] + u[1] + u[2] + (u[3] + u[4] + u[5]) / 2) - (v[0] + v[1] + v[2] + (v[3] + v[4] + v[5]) / 2));
              pieces.forEach(pc => box(...pc));
              if (g > 0.5 * x) {
                const at = (X, Y, Z) => proj(X, Y, Z);
                const lab = (t, P, col, dx0, al) => p.label(t, P[0], P[1], { dx: dx0 || 0, align: al || 'center', math: true, size: 14, color: c[col], bg: true });
                lab('x³', at(x, x * 0.3, x * 0.45), 'blue');
                lab('x²·dx', at(x / 2, x / 2, x + g + dx), 'accent');
                lab('x·(dx)²', at(x + g + dx, x + g + dx, x / 2), 'gold', 14, 'left');
                lab('(dx)³', at(x + g + dx, x + g + dx, x + g + dx), 'violet', 16, 'left');
              }
            },
          });
          const sx = W.slider({ label: '棱长 $x$', min: 1, max: 2.4, step: 0.05, value: x, onInput: v => { const r = g / x; x = v; g = r * x; fitCube(); upd(); } });
          const sdx = W.slider({ label: '多出 $\\dd x$', min: 0.02, max: 0.9, log: true, value: dx, fmt: v => U.sig(v, 2), onInput: v => { dx = v; upd(); } });
          let gt = null;
          const ex = W.btn('分解', () => {
            explode = !explode;
            ex.setLabel(explode ? '合拢' : '分解');
            if (gt) gt.stop();
            const g0 = g / x, g1 = explode ? 1.08 : 0;
            gt = U.tween(650, e => { g = (g0 + (g1 - g0) * e) * x; fitCube(); });
          }, { small: true, kind: 'primary' });
          function fitCube() {
            const M = 3.3 + 2.7 * (g / x), u = M * K30 + 0.35, v = M + 0.35;
            p.setView(-u, u, -v, v);
          }
          F.controls.append(ex, sx, sdx);
          const ro = W.readouts(A.fig);
          const rV = W.readout('多出的体积 $\\Delta V$', { parent: ro });
          const r1 = W.readout('三块薄板 $3x^2\\,\\dd x$', { parent: ro, color: 'accent' });
          const r2 = W.readout('细棍 + 角块', { parent: ro, color: 'gold' });
          const r3 = W.readout('细棍 + 角块所占比例', { parent: ro, color: 'violet' });
          function upd() {
            const dV = Math.pow(x + dx, 3) - x * x * x, main = 3 * x * x * dx, rest = dV - main;
            rV.set(U.sig(dV, 4)); r1.set(U.sig(main, 4)); r2.set(U.sig(rest, 3)); r3.set(U.fmt(rest / dV * 100, 2) + '%');
            p.request();
          }
          upd();

          /* ---- 规律与验证 ---- */
          body.appendChild(el('div', { style: { height: '48px' } }));
          const B = L.split(body);
          L.h(B.text, '规律');
          U.paras(B.text, ['把已知的排在一起：', "$$(x)'=1,\\qquad (x^2)'=2x,\\qquad (x^3)'=3x^2,\\qquad \\ldots$$"]);
          const after = el('div');
          W.quiz(B.text, {
            q: "先猜一猜：$(x^4)'$ 等于什么？",
            options: ['$4x^3$', '$4x^4$', '$3x^4$', '$x^3$'],
            answer: 0, retry: true,
            hint: '看规律：$x^2\\to 2x$，$x^3\\to 3x^2$。系数从哪来？指数又怎么变了？',
            explain: '指数 $4$ 搬下来当系数，指数自己减 $1$。在右边选 $x^4$ 验证一下。',
            onResult: () => reveal(),
          });
          B.text.appendChild(after);
          function reveal() {
            if (after.childNodes.length) return;
            W.keybox(after, { title: '幂法则', tex: "(x^n)'=n\\,x^{n-1}", note: '指数搬下来当系数，指数自己减 $1$。它对**负数、分数**指数同样成立。' });
            U.paras(after, ['右边还可以选 $x^{-1}=\\frac1x$ 和 $x^{1/2}=\\sqrt x$：']);
            L.ul(after, [
              "$\\left(\\dfrac1x\\right)'=(x^{-1})'=-x^{-2}=-\\dfrac{1}{x^2}$",
              "$(\\sqrt x)'=(x^{1/2})'=\\tfrac12x^{-1/2}=\\dfrac{1}{2\\sqrt x}$",
            ]);
            U.paras(after, ['还记得上一章"$\\sqrt x$ 在 $4$ 处斜率是 $\\tfrac14$"吗？现在你能自己算了：$\\dfrac{1}{2\\sqrt4}=\\dfrac14$。']);
            ctx.award('f-power');
          }
          if (ctx.has('f-power')) reveal();

          const NS = [
            { label: '$x$', value: 1 }, { label: '$x^2$', value: 2 }, { label: '$x^3$', value: 3 }, { label: '$x^4$', value: 4 },
            { label: '$x^5$', value: 5 }, { label: '$x^{-1}$', value: -1 }, { label: '$x^{1/2}$', value: 0.5 },
          ];
          let n = 3, x0 = 1.2;
          const f = t => (n === 0.5 ? (t >= 0 ? Math.sqrt(t) : NaN) : Math.pow(t, n));
          const fp = t => (n === 0.5 ? (t > 0 ? 0.5 / Math.sqrt(t) : NaN) : n * Math.pow(t, n - 1));
          const dom = () => (n === 0.5 ? [0.05, 2.7] : n === -1 ? [-2.7, 2.7] : [-2.5, 2.5]);
          const fixX = t => { const d = dom(); t = U.clamp(t, d[0], d[1]); if (n === -1 && Math.abs(t) < 0.3) t = t < 0 ? -0.3 : 0.3; return t; };
          const G = W.figure(B.fig, { title: '验证幂法则' });
          const q = new Plot(G.body, {
            xmin: -2.8, xmax: 2.8, ymin: -3.2, ymax: 4.2, height: 320,
            draw(q) {
              const c = C();
              q.fn(fp, { color: c.green, width: 2.2, from: n === 0.5 ? 0.004 : undefined });
              q.fn(f, { color: c.blue, width: 2.6, from: n === 0.5 ? 0 : undefined });
              const y0 = f(x0), m = fp(x0);
              q.line(x0, y0, m, { color: c.accent, width: 1.7, span: 1.1 });
              q.seg(x0, y0, x0, m, { color: Theme.a('green', .6), dash: [3, 4], width: 1.2 });
              q.dot(x0, m, { color: c.green, r: 4.5 });
              q.labelPx('f(x)', 10, 14, { size: 13, color: c.blue, math: true, bg: true });
              q.labelPx("f′(x)", 58, 14, { size: 13, color: c.green, math: true, bg: true });
            },
          });
          q.handle({ get: () => [x0, f(x0)], set: t => { x0 = fixX(t); upd2(); }, color: 'accent' });
          const sn = W.seg(NS, { value: n, onChange: v => { n = v; x0 = fixX(x0 === 0 ? 1 : x0); upd2(); } });
          G.controls.append(sn);
          G.setCaption('蓝：$f(x)=x^n$；绿：按公式 $nx^{n-1}$ 画出的导数。拖动朱色圆点，切线斜率总落在绿线上。');
          const ro2 = W.readouts(B.fig);
          const rdef = W.readout('按定义算的斜率（$h=10^{-6}$）', { parent: ro2, color: 'accent' });
          const rfor = W.readout('公式 $nx^{n-1}$', { parent: ro2, color: 'green' });
          function upd2() {
            const h = 1e-6;
            rdef.set(U.fmt((f(x0 + h) - f(x0)) / h, 5));
            rfor.set(U.fmt(fp(x0), 5));
            q.request();
          }
          upd2();
        },
      },

      /* ================= 证明：二项式展开 ================= */
      {
        id: 'binomial', kind: 'proof', title: '幂法则：二项式展开',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '立方体让我们"看见"了 $(x^3)\'=3x^2$。可是 $x^{10}$ 呢？十维的立方体可画不出来。这一次不画立体图，直接把 $(x+h)^n$ **乘开**。',
            '$(x+h)^n$ 是 $n$ 个括号 $(x+h)$ 连乘。乘开时，从**每个**括号里挑出 $x$ 或 $h$ 中的一个，乘在一起得到一项；所有挑法得到的项加起来，就是结果。',
            '按"挑了几个 $h$"把这些项分成几组：',
          ]);
          W.steps(text, [
            '**一个 $h$ 也不挑**：每个括号都挑 $x$，只有 $1$ 种挑法，得到 $x^n$。',
            '**恰好挑一个 $h$**：这个 $h$ 可以来自 $n$ 个括号里的任何一个，共 $n$ 种挑法，每种都得到 $x^{n-1}h$，合起来是 $n\\,x^{n-1}h$。',
            '**挑两个或更多 $h$**：这些项都至少含有 $h^2$，可以统一写成 $h^2\\cdot(\\cdots)$：$$(x+h)^n=x^n+n\\,x^{n-1}h+h^2\\cdot(\\cdots)$$',
            '代入导数的定义。$x^n$ 恰好被减掉，剩下的每一项都至少带一个 $h$，可以约掉：$$\\frac{(x+h)^n-x^n}{h}=n\\,x^{n-1}+h\\cdot(\\cdots)$$',
            '让 $h\\to0$。括号 $(\\cdots)$ 里只有有限多项，不会变成无穷大，所以 $h\\cdot(\\cdots)\\to0$，只剩下 $$(x^n)\'=n\\,x^{n-1}.$$',
          ]);
          U.paras(text, [
            '那些"挑法的个数"排成一个三角形：第 $n$ 行正是 $(x+h)^n$ 乘开后各项的系数。南宋数学家杨辉在 1261 年的书里记下了它，并注明出自更早的贾宪，所以叫**杨辉三角**；西方叫它帕斯卡三角形。',
            '在右边点选任意一行。幂法则只用到每一行**开头的两个数**：$1$ 和 $n$。后面的数再大，在 $(x+h)^n$ 里也都乘着 $h^2$ 或更高的次方，除以 $h$ 之后仍带着 $h$，在 $h\\to0$ 时统统消失。',
            '下面的图把这件事算给你看：拖动圆点（或按"让 $h\\to0$"），差商一路滑向那个小洞——洞的高度正是 $n\\,x^{n-1}$。',
          ]);
          W.callout(text, { kind: 'note', title: '适用范围', text: '这个证明只对正整数 $n$ 有效。负数、分数指数的幂法则，要用下一章的除法法则、链式法则来证明。' });
          W.qed(text);

          const NMAX = 10;
          const binom = (m, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (m - k + i) / i; return Math.round(r); };
          let n = U.clamp(ctx.state.n || 4, 1, NMAX), hov = null, xv = 1, hf = 0.7;
          const hmax = () => Math.min(1, 1.5 * xv / Math.max(1, n - 1));
          const hh = () => hf * hmax();
          const dq = t => (Math.pow(xv + t, n) - Math.pow(xv, n)) / t;
          const lim = () => n * Math.pow(xv, n - 1);

          const F = W.figure(fig, { title: '杨辉三角：$(x+h)^n$ 的系数' });
          const tri = new Plot(F.body, {
            xmin: -6.2, xmax: 6.2, ymin: -NMAX - 0.7, ymax: 0.75, grid: false, axes: false, height: 250,
            draw(p) {
              const c = C(), sz = U.clamp(p.sx(1) * 0.34, 9.5, 14);
              p.rect(-n / 2 - 0.62, -n - 0.46, n + 1.24, 0.92, { fill: Theme.a('accent', .08) });
              if (hov && hov[0] > 0) {
                const [r, k] = hov;
                [k - 1, k].forEach(kk => { if (kk >= 0 && kk <= r - 1) p.seg(kk - (r - 1) / 2, -(r - 1) - 0.22, k - r / 2, -r + 0.26, { color: c.gold, width: 1.5 }); });
              }
              for (let r = 0; r <= NMAX; r++) {
                for (let k = 0; k <= r; k++) {
                  const cur = r === n;
                  let col = Theme.a('ink2', .45);
                  if (cur) col = k === 1 ? c.accent : k === 0 ? c.blue : c.ink2;
                  if (hov && ((hov[0] === r && hov[1] === k) || (hov[0] === r + 1 && (k === hov[1] || k === hov[1] - 1)))) col = c.gold;
                  p.label(String(binom(r, k)), k - r / 2, -r, { align: 'center', size: cur ? sz + 1 : sz, color: col, num: true, weight: cur ? '700' : '400' });
                }
                if (p.W > 440) p.labelPx('n = ' + r, 8, p.Y(-r), { size: 11, color: r === n ? c.accent : c.muted, num: true });
              }
              p.px(cx => {
                cx.beginPath(); cx.arc(p.X(1 - n / 2), p.Y(-n), sz * 0.9 + 5, 0, Math.PI * 2);
                cx.strokeStyle = c.accent; cx.lineWidth = 1.4; cx.stroke();
              });
              if (hov && hov[0] > 0) {
                const [r, k] = hov;
                const s = (k === 0 || k === r) ? '两边上都是 1' : binom(r - 1, k - 1) + ' + ' + binom(r - 1, k) + ' = ' + binom(r, k);
                p.labelPx(s, p.W - 10, 14, { align: 'right', size: 12.5, color: c.gold, bg: true });
              } else p.labelPx('每个数 = 肩上两数之和', p.W - 10, 14, { align: 'right', size: 12, color: c.muted });
            },
          });
          const pick = (x, y) => {
            const r = Math.round(-y);
            if (r < 0 || r > NMAX) return null;
            const k = Math.round(x + r / 2);
            if (k < 0 || k > r || Math.abs(x - (k - r / 2)) > 0.5) return null;
            return [r, k];
          };
          tri.pointer({
            down: (x, y) => { const h = pick(x, y); if (h && h[0] >= 1) setN(h[0]); },
            move: (x, y) => { const h = pick(x, y); if (String(h) !== String(hov)) { hov = h; tri.request(); } },
            leave: () => { hov = null; tri.request(); },
          });
          tri.o.cursor = 'pointer';
          const expo = el('div', { style: { padding: '2px 16px 14px', textAlign: 'center', overflowX: 'auto', overflowY: 'hidden', fontSize: '16px', color: 'var(--ink)' } });
          F.body.appendChild(expo);
          function expTex() {
            const term = k => {
              const cf = binom(n, k), xp = n - k;
              let s = cf === 1 ? '' : String(cf);
              if (xp > 0) s += 'x' + (xp > 1 ? '^{' + xp + '}' : '');
              if (k > 0) s += 'h' + (k > 1 ? '^{' + k + '}' : '');
              return s || '1';
            };
            const ks = n <= 5 ? U.range(n + 1) : [0, 1, 2, -1, n];
            const parts = ks.map(k => (k === -1 ? '\\cdots' : k === 1 ? '\\htmlClass{hl-accent}{' + term(1) + '}' : k >= 2 ? '\\htmlClass{muted}{' + term(k) + '}' : term(k)));
            return '(x+h)^{' + n + '}=' + parts.join('+');
          }

          const q = new Plot(F.body, {
            xmin: -1.1, xmax: 1.1, ymin: -1, ymax: 10, height: 200, xlabel: 'h', ylabel: '',
            draw(q) {
              const c = C(), m = lim(), h = hh(), y = dq(h);
              q.hline(m, { color: c.green, dash: [5, 4], width: 1.4 });
              q.fn(dq, { color: c.blue, width: 2.4 });
              q.hole(0, m, { color: c.blue });
              q.seg(h, 0, h, y, { color: Theme.a('accent', .5), dash: [3, 4], width: 1.2 });
              if (Math.abs(q.Y(y) - q.Y(m)) > 18) q.measure(h, m, h, y, 'h·(⋯)', { color: c.violet, side: h > 0 ? -1 : 1, label: { math: false, size: 12 } });
              q.labelPx('差商 ((x+h)ⁿ − xⁿ) / h', 10, 14, { size: 12.5, color: c.blue, bg: true });
              q.labelPx('n·xⁿ⁻¹ = ' + U.sig(m, 4), q.W - 10, q.Y(m) + (q.Y(m) > 40 ? -13 : 13), { align: 'right', size: 12.5, color: c.green, bg: true });
            },
          });
          q.handle({
            get: () => [hh(), dq(hh())],
            set: t => { hf = U.clamp(t / hmax(), -1, 1); if (Math.abs(hf) < 0.002) hf = hf < 0 ? -0.002 : 0.002; upd(); },
            color: 'accent',
          });
          function fitQ() {
            const m = hmax(), top = Math.max(dq(-m), dq(m), lim()) * 1.22;
            q.setView(-m * 1.12, m * 1.12, -top * 0.1, top);
          }
          const sn = W.slider({ label: '次数 $n$', min: 1, max: NMAX, step: 1, value: n, fmt: v => String(v), onInput: v => setN(v) });
          const sxv = W.slider({ label: '$x$', min: 0.5, max: 1.5, step: 0.05, value: xv, color: 'blue', onInput: v => { xv = v; fitQ(); upd(); } });
          let seq = null;
          const go0 = W.btn('让 $h\\to0$', () => {
            if (seq) seq.stop();
            const sgn = hf < 0 ? -1 : 1;
            const targets = [0.5, 0.25, 0.1, 0.04, 0.012, 0.003].map(v => v * sgn).filter(v => Math.abs(v) < Math.abs(hf) - 1e-9);
            if (!targets.length) targets.push(0.7 * sgn);
            let i = 0;
            const step = () => {
              if (i >= targets.length) return;
              const from = hf, to = targets[i++];
              seq = U.tween(420, e => { hf = from + (to - from) * e; upd(); }, () => U.timeout(step, 140));
            };
            step();
          }, { small: true, icon: 'right' });
          F.controls.append(sn, sxv, go0);
          F.setCaption('上：点选一行，悬停看"肩上两数之和"。下：蓝线是差商，它在 $h=0$ 处有个洞，洞的高度是 $n\\,x^{n-1}$。');
          const ro = W.readouts(fig);
          const rh = W.readout('$h$', { parent: ro });
          const rq = W.readout('差商', { parent: ro, color: 'blue' });
          const rm = W.readout('$n\\,x^{n-1}$', { parent: ro, color: 'green' });
          const rr = W.readout('其余 $h\\cdot(\\cdots)$', { parent: ro, color: 'violet' });
          function setN(v) {
            if (v === n) return;
            n = v; ctx.state.n = n; ctx.save();
            sn.value = n; fitQ(); upd();
          }
          function upd() {
            const h = hh(), d = dq(h), m = lim();
            rh.set(U.sig(h, 3)); rq.set(U.sig(d, 6)); rm.set(U.sig(m, 6)); rr.set(U.sig(d - m, 3));
            expo.innerHTML = U.tex(expTex(), true);
            tri.request(); q.request();
          }
          fitQ(); upd();
        },
      },

      /* ================= 4 挑战：幂法则速答 ================= */
      {
        id: 'power-quiz', kind: 'challenge', title: '幂法则速答', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body, { even: true });
          U.paras(text, [
            '考考你。六道题，每题**只有一次机会**。',
            '小技巧：先把函数写成 $x^n$ 的样子——$\\sqrt x=x^{1/2}$，$\\dfrac1x=x^{-1}$——再用幂法则。',
            '有一题带着系数 $3$：函数整体放大 $3$ 倍，每一点的斜率也放大 $3$ 倍，所以系数原样留着就好。',
          ]);
          W.keybox(text, { title: '幂法则', tex: "(x^n)'=n\\,x^{n-1}" });
          const Q = [
            { q: "$(x^5)'=$", o: ['$5x^4$', '$5x^5$', '$x^4$', '$4x^5$'], a: 0, e: '指数 $5$ 下来，指数变 $4$。' },
            { q: "$(3x^4)'=$", o: ['$12x^3$', '$3x^3$', '$12x^4$', '$7x^3$'], a: 0, e: '$3\\cdot 4x^3=12x^3$。' },
            { q: "$(x^{-2})'=$", o: ['$-2x^{-3}$', '$-2x^{-1}$', '$2x^{-3}$', '$-x^{-3}$'], a: 0, e: '$-2$ 下来，指数 $-2-1=-3$。' },
            { q: "$(\\sqrt{x})'=$", o: ['$\\dfrac{1}{2\\sqrt x}$', '$\\dfrac{\\sqrt x}{2}$', '$2\\sqrt x$', '$\\dfrac{1}{\\sqrt x}$'], a: 0, e: '$(x^{1/2})\'=\\tfrac12x^{-1/2}=\\dfrac{1}{2\\sqrt x}$。' },
            { q: "$\\left(\\dfrac1x\\right)'=$", o: ['$-\\dfrac{1}{x^2}$', '$\\dfrac{1}{x^2}$', '$\\ln x$', '$-\\dfrac1x$'], a: 0, e: '$(x^{-1})\'=-x^{-2}$。$\\dfrac1x$ 一路下降，导数当然是负的。' },
            { q: "$(x^{3/2})'=$", o: ['$\\tfrac32x^{1/2}$', '$\\tfrac32x^{5/2}$', '$\\tfrac23x^{1/2}$', '$x^{1/2}$'], a: 0, e: '$\\tfrac32$ 下来，指数 $\\tfrac32-1=\\tfrac12$。' },
          ];
          let qi = 0, right = 0;
          const order = Q.map(q => U.shuffle(q.o.map((_, i) => i)));
          const F = W.figure(fig, { title: '幂法则速答' });
          const box = el('div', { style: { padding: '16px 18px 6px' } });
          F.body.appendChild(box);
          const prog = el('div', { class: 'score-line' });
          F.controls.appendChild(prog);
          function paint() {
            prog.innerHTML = '第 <b>' + Math.min(qi + 1, Q.length) + '</b> / ' + Q.length + ' 题　·　答对 ' + right;
          }
          function load() {
            box.innerHTML = '';
            const it = Q[qi], ord = order[qi];
            paint();
            W.quiz(box, {
              q: '第 ' + (qi + 1) + ' 题　' + it.q, cols: 2,
              options: ord.map(i => it.o[i]), answer: ord.indexOf(it.a), explain: it.e,
              onResult: ok => {
                if (ok) right++;
                paint();
                const nb = W.btn(qi < Q.length - 1 ? '下一题' : '看成绩', () => { qi++; if (qi < Q.length) load(); else done(); }, { kind: 'primary', small: true, icon: 'right' });
                nb.style.margin = '12px 0 8px';
                box.appendChild(nb);
              },
            });
          }
          function done() {
            const stars = right >= 6 ? 3 : right >= 5 ? 2 : right >= 3 ? 1 : 0;
            if (stars) ctx.stars(stars);
            ctx.complete();
            box.innerHTML = '';
            const r = el('div', { class: 'result', style: { margin: '0 0 10px' } },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '幂法则 · 结业' }), W.starsRow(stars)),
              el('p', { html: '六题答对 <b>' + right + '</b> 题。' + (right === 6 ? '六题全对。' : '把函数先改写成 $x^n$，就不容易出错。'.replace('$x^n$', U.tex('x^n'))) }));
            r.appendChild(W.btn('再考一次', () => { qi = 0; right = 0; order.forEach((_, i) => { order[i] = U.shuffle(Q[i].o.map((__, j) => j)); }); load(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
            box.appendChild(r);
            prog.innerHTML = '完成';
          }
          load();
        },
      },

      /* ================= 5 讲解：正弦与余弦 ================= */
      {
        id: 'sine', kind: 'lesson', title: '正弦与余弦',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "终极问题的主角登场。只有知道了 $\\sin$ 的导数，才谈得上从 $\\sin 30^\\circ$ 推出 $\\sin 31^\\circ$——第四章借来用的那个\"$\\cos 30^\\circ$\"，在这里兑现。" });
          U.paras(text, [
            '让一个点 $P$ 沿着半径为 $1$ 的圆匀速转动，**每秒转过 $1$ 弧度**。',
            '半径是 $1$，转过的角度就等于走过的弧长，所以 $P$ 的**速率恰好是 $1$**。它的速度 $\\vec v$ 沿着圆的切线，和半径垂直。',
            '$P$ 的**高度**是 $\\sin\\theta$。高度变化得有多快？这正是速度的**竖直分量**。',
            '看图：半径与水平方向的夹角是 $\\theta$，速度和半径垂直，所以速度与**竖直**方向的夹角也是 $\\theta$。长度为 $1$ 的速度，竖直分量就是 <span class="hl-green">$\\cos\\theta$</span>，水平分量是 <span class="hl-violet">$-\\sin\\theta$</span>（指向左边）。',
            '拖动 $P$ 或按播放。下面的图里，朱色切线的斜率始终等于绿色描出的 $\\cos\\theta$。',
          ]);
          W.callout(text, {
            kind: 'note', title: '为什么速率是 1？',
            text: '在极短的时间里，$P$ 走过的那一小段弧几乎就是一条直线段——这正是第一章的 $\\lim\\limits_{x\\to0}\\dfrac{\\sin x}{x}=1$：小角的弧长与正弦几乎相等。',
          });
          const tail = el('div');
          text.appendChild(tail);

          let th = 0.7, total = 0, playing = false, showCos = false;
          const N = 360, seen = new Uint8Array(N + 1);
          const TAU = Math.PI * 2;
          const mod = t => ((t % TAU) + TAU) % TAU;
          function mark(a, b) {
            if (Math.abs(b - a) > 2) { seen[Math.round(mod(b) / TAU * N)] = 1; return; }
            const n = Math.ceil(Math.abs(b - a) / TAU * N) + 1;
            for (let i = 0; i <= n; i++) seen[Math.round(mod(a + (b - a) * i / n) / TAU * N)] = 1;
          }
          mark(th, th);

          const F = W.figure(fig, { title: '旋转的点' });
          const p = new Plot(F.body, {
            xmin: -2.0, xmax: 2.0, ymin: -1.75, ymax: 1.75, equal: true, grid: false, ticks: false, xlabel: '', ylabel: '', height: 280,
            draw(p) {
              const c = C();
              const s = Math.sin(th), co = Math.cos(th);
              p.circle(0, 0, 1, { color: c.axis, width: 1.3 });
              p.arc(0, 0, 0.24, 0, mod(th), { color: c.accent, width: 1.3 });
              p.label('θ', 0.34 * Math.cos(mod(th) / 2), 0.34 * Math.sin(mod(th) / 2), { align: 'center', math: true, size: 14, color: c.accent });
              p.seg(0, 0, co, s, { color: c.ink2, width: 1.4 });
              p.seg(co, s, co, 0, { color: c.blue, width: 2.4, dash: [5, 4] });
              p.label('sin θ', co, s / 2, { dx: co >= 0 ? 8 : -8, align: co >= 0 ? 'left' : 'right', math: true, size: 13.5, color: c.blue, bg: true });
              const vx = -s, vy = co;
              p.seg(co + vx, s, co + vx, s + vy, { color: Theme.a('ink', .3), width: 1, dash: [3, 3] });
              p.seg(co, s + vy, co + vx, s + vy, { color: Theme.a('ink', .3), width: 1, dash: [3, 3] });
              if (Math.abs(vy) > 0.03) p.arrow(co, s, co, s + vy, { color: c.green, width: 2.4, head: 8 });
              if (Math.abs(vx) > 0.03) p.arrow(co, s, co + vx, s, { color: c.violet, width: 2.4, head: 8 });
              p.arrow(co, s, co + vx, s + vy, { color: c.accent, width: 2.8, head: 10 });
              p.label('v', co + vx, s + vy, { dx: 8, dy: -8, math: true, size: 16, color: c.accent, bg: true });
              if (Math.abs(vy) > 0.15) p.label('cos θ', co, s + vy / 2, { dx: vx > 0 ? -8 : 8, align: vx > 0 ? 'right' : 'left', math: true, size: 13, color: c.green, bg: true });
              if (Math.abs(vx) > 0.15) p.label('−sin θ', co + vx / 2, s, { dy: vy > 0 ? 14 : -14, align: 'center', math: true, size: 13, color: c.violet, bg: true });
            },
          });
          p.handle({
            get: () => [Math.cos(th), Math.sin(th)],
            set: (x, y) => {
              const nt = Math.atan2(y, x);
              let d = nt - mod(th);
              if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
              const prev = th; th += d; total += Math.abs(d); mark(prev, th); upd();
            },
            color: 'ink2',
          });
          const q = new Plot(F.body, {
            xmin: -0.3, xmax: 6.75, ymin: -1.45, ymax: 1.45, height: 210, xstep: Math.PI / 2, xfmt: piFmt, ystep: 0.5, xlabel: 'θ', ylabel: '',
            draw(q) {
              const c = C();
              const t = mod(th);
              if (showCos) q.fn(Math.cos, { color: Theme.a('green', .55), width: 1.6, dash: [5, 4], from: 0, to: TAU });
              q.px(cx => {
                cx.beginPath();
                let pen = false;
                for (let i = 0; i <= N; i++) {
                  if (!seen[i]) { pen = false; continue; }
                  const a = i / N * TAU, X = q.X(a), Y = q.Y(Math.cos(a));
                  if (pen) cx.lineTo(X, Y); else { cx.moveTo(X, Y); pen = true; }
                }
                cx.strokeStyle = c.green; cx.lineWidth = 2.6; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.stroke();
              });
              q.fn(Math.sin, { color: c.blue, width: 2.4, from: 0, to: TAU });
              q.line(t, Math.sin(t), Math.cos(t), { color: c.accent, width: 1.8, span: 0.75 });
              q.seg(t, Math.sin(t), t, Math.cos(t), { color: Theme.a('green', .5), width: 1.2, dash: [3, 3] });
              q.dot(t, Math.sin(t), { color: c.blue, r: 4.5 });
              q.dot(t, Math.cos(t), { color: c.green, r: 4.5 });
            },
          });
          let anim = null;
          const pb = W.playBtn(on => {
            playing = on;
            if (on) anim = U.loop(dt => { const prev = th; th += dt * 0.9; total += dt * 0.9; mark(prev, th); upd(); });
            else if (anim) anim.stop();
          }, { small: true });
          const tg = el('label', { class: 'toggle' }, el('input', { type: 'checkbox' }), el('span', { class: 'tg' }), el('span', { class: 'small', text: '显示完整的 cos θ' }));
          tg.querySelector('input').addEventListener('change', e => { showCos = e.target.checked; q.request(); });
          F.controls.append(pb, tg);
          F.setCaption('下图：蓝色为 $\\sin\\theta$，绿色是 $P$ 走过时描下的"高度变化率"。');
          const ro = W.readouts(fig);
          const rt = W.readout('角 $\\theta$', { parent: ro });
          const rs = W.readout('高度 $\\sin\\theta$', { parent: ro, color: 'blue' });
          const rm = W.readout('切线斜率（数值）', { parent: ro, color: 'accent' });
          const rc = W.readout('$\\cos\\theta$', { parent: ro, color: 'green' });
          let revealed = false;
          function reveal() {
            revealed = true;
            W.keybox(tail, {
              title: '正弦与余弦的导数', tex: "(\\sin x)'=\\cos x,\\qquad (\\cos x)'=-\\sin x",
              note: '同样的道理：水平位置 $\\cos\\theta$ 的变化率是速度的水平分量 $-\\sin\\theta$。注意，$x$ 必须用**弧度**。',
            });
            ctx.award('f-sin'); ctx.award('f-cos');
          }
          function upd() {
            const t = mod(th);
            rt.set(U.fmt(t, 3)); rs.set(U.fmt(Math.sin(t), 4)); rm.set(U.fmt(U.deriv(Math.sin, t), 4)); rc.set(U.fmt(Math.cos(t), 4));
            p.request(); q.request();
            if (!revealed && total >= Math.PI) reveal();
          }
          if (ctx.has('f-sin')) reveal();
          upd();
        },
      },

      /* ================= 高观点：为什么用弧度 ================= */
      {
        id: 'radian', kind: 'deep', title: '为什么一定要用弧度',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '正弦的公式卡上有一行小字：$x$ 必须用**弧度**。可平时量角，我们用的是**度**。换成度，会怎样？',
            '"度"是把一圈分成 $360$ 份。为什么偏偏是 $360$？据说要追溯到古巴比伦人：360 能被 2、3、4、5、6、8、9、10、12 整除，分起来方便。这只是一个**人为**的约定。',
            '右图把"一圈分成几份"做成了一个旋钮 $N$：每一份当作一个角的单位，用它来量 $\\sin x$ 里的 $x$。',
            '转动旋钮，看朱色切线：$N=360$（度）时，曲线在 $0$ 处的坡度只有 $0.01745$，几乎是平的；$N=1$（以"圈"为单位）时，坡度是 $6.28$，陡得吓人。一般地：',
            '$$\\big(\\sin x\\big)\'\\Big|_{x=0}=\\frac{2\\pi}{N}$$',
            '让坡度**恰好等于 $1$** 的那个 $N$ 是 $2\\pi\\approx6.283$——它不是整数，却是唯一"自然"的选择。这就是**弧度**：一圈 $=2\\pi$ 弧度。',
            '为什么偏偏是它？看右下的小圆：$1$ 弧度的角，所对的弧长**恰好等于半径**。于是"角是多少"和"弧有多长"是同一个数；而小角的弧长与正弦几乎相等——这正是 $\\lim\\limits_{x\\to0}\\frac{\\sin x}{x}=1$。这句话只在弧度下成立。',
          ]);
          W.keybox(text, {
            title: '换成角度制', tex: "\\big(\\sin x^{\\circ}\\big)'=\\frac{\\pi}{180}\\cos x^{\\circ}",
            note: '用度量角，横轴被拉长了 $\\frac{180}{\\pi}$ 倍，每一处的坡度就缩小同样的倍数。每求一次导，都要多乘一个 $\\frac{\\pi}{180}$——麻烦透了。',
          });
          W.quiz(text, {
            q: '用度量角，$y=\\sin x^{\\circ}$ 在 $x=60$ 处的坡度是多少？',
            options: ['$\\dfrac12$', '$\\dfrac{\\pi}{360}$', '$\\dfrac{\\pi}{180}$', '$\\dfrac{\\sqrt3}{2}$'],
            answer: 1, cols: 2,
            explain: '$\\frac{\\pi}{180}\\cos60^{\\circ}=\\frac{\\pi}{180}\\cdot\\frac12=\\frac{\\pi}{360}\\approx0.0087$。用弧度时，$60^{\\circ}$ 处的坡度是 $\\cos\\frac{\\pi}{3}=\\frac12$。',
          });
          W.callout(text, {
            kind: 'deep', title: '弧度与 e：一对孪生的选择',
            text: '回想指数函数：$(a^x)\'=a^x\\ln a$，只有底数取 $\\e$，那个系数 $\\ln a$ 才变成 $1$。弧度也一样：只有用弧度，$(\\sin x)\'$ 前面的系数才是 $1$。\n\n数学家说的"自然"，往往就是"让导数最干净"。到了第八章你会看到，$\\sin x=x-\\frac{x^3}{6}+\\cdots$ 这样漂亮的公式，也只在弧度下成立。',
          });

          const TAU = Math.PI * 2;
          let N = ctx.state.N || 360;
          const kk = () => TAU / N;
          const f = t => Math.sin(kk() * t);
          const F = W.figure(fig, { title: '一圈分成 $N$ 份' });
          const p = new Plot(F.body, {
            xmin: -4.2, xmax: 4.2, ymin: -1.6, ymax: 1.6, equal: true, height: 250,
            draw(p) {
              const c = C(), k = kk();
              p.line(0, 0, 1, { color: Theme.a('gold', .75), width: 1.3, dash: [6, 5] });
              p.label('坡度 1', -1.25, -1.25, { dx: 8, dy: 4, size: 12, color: c.gold });
              p.fn(f, { color: c.blue, width: 2.6, res: 1 });
              p.line(0, 0, k, { color: c.accent, width: 2.2, px: 125 });
              p.dot(0, 0, { color: c.accent, r: 4.5 });
              p.labelPx('0 处的坡度 = 2π/N = ' + U.sig(k, 4), 10, 14, { size: 12.5, color: c.accent, bg: true });
              if (Math.abs(k - 1) < 0.006) p.labelPx('切线与 y = x 重合：这就是弧度', 10, 37, { size: 12.5, color: c.green, bg: true });
            },
          });
          const tip = () => { const k = kk(), n2 = Math.hypot(p.sx(1), p.sy(k)) || 1, t = 110 / n2; return [t, k * t]; };
          p.handle({
            get: tip,
            set: (x, y) => { if (x < 0.02) return; setN(TAU / U.clamp(y / x, TAU / 400, TAU)); },
            color: 'accent',
          });

          const q = new Plot(F.body, {
            xmin: -1.3, xmax: 4.4, ymin: -1.22, ymax: 1.22, equal: true, grid: false, axes: false, height: 160,
            draw(q) {
              const c = C(), k = kk(), a = Math.min(k, TAU);
              const pts = [[0, 0]];
              for (let i = 0; i <= 48; i++) pts.push([Math.cos(a * i / 48), Math.sin(a * i / 48)]);
              q.poly(pts, { fill: Theme.a('accent', .12) });
              q.circle(0, 0, 1, { color: c.axis, width: 1.2 });
              q.arc(0, 0, 1, 0, a, { color: c.accent, width: 3.4 });
              q.seg(0, 0, 1, 0, { color: c.ink2, width: 1.6 });
              if (a < TAU - 1e-6) q.seg(0, 0, Math.cos(a), Math.sin(a), { color: c.ink2, width: 1.6 });
              q.dot(0, 0, { color: c.ink2, r: 2.5, ring: 0 });
              const L2 = Math.min(k, 2.75), x0 = 1.55;
              q.seg(x0, 0.42, x0 + 1, 0.42, { color: c.ink2, width: 5, cap: 'butt' });
              q.label('半径 = 1', x0, 0.42, { dy: -15, size: 12, color: c.ink2 });
              q.seg(x0, -0.42, x0 + L2, -0.42, { color: c.accent, width: 5, cap: 'butt' });
              if (k > 2.75) q.label('…', x0 + L2, -0.42, { dx: 4, size: 14, color: c.accent });
              const same = Math.abs(k - 1) < 0.006;
              q.label('一份角的弧长 = ' + U.sig(k, 4) + (same ? '　= 半径！' : ''), x0, -0.42, { dy: -15, size: 12, color: same ? c.green : c.accent });
            },
          });

          const sN = W.slider({
            label: '一圈分成 $N$ 份', min: 1, max: 400, log: true, value: N,
            fmt: v => (Math.abs(v - TAU) < 1e-9 ? '2π' : U.fmt(v, v < 10 ? 2 : 0)),
            onInput: v => setN(v),
          });
          let tw = null;
          const glide = to => {
            if (tw) tw.stop();
            const from = N;
            tw = U.tween(700, e => { setN(from * Math.pow(to / from, e), true); }, () => setN(to));
          };
          const presets = el('div', { class: 'btn-row' },
            W.btn('圈 ($N=1$)', () => glide(1), { small: true, kind: 'quiet' }),
            W.btn('弧度 ($N=2\\pi$)', () => glide(TAU), { small: true }),
            W.btn('钟点 ($N=12$)', () => glide(12), { small: true, kind: 'quiet' }),
            W.btn('度 ($N=360$)', () => glide(360), { small: true, kind: 'quiet' }));
          F.controls.append(sN, presets);
          F.setCaption('拖动朱色切线的端点，或转动旋钮。下面的小圆画出"一份"有多大：$N=2\\pi$ 时，它的弧长恰好等于半径。');
          const ro = W.readouts(fig);
          const r1 = W.readout('一份 $=$ 多少度', { parent: ro });
          const r2 = W.readout('$0$ 处坡度（数值）', { parent: ro, color: 'accent' });
          const r3 = W.readout('$2\\pi/N$', { parent: ro });
          const r4 = W.readout('导数公式', { parent: ro, color: 'green' });
          function setN(v, quiet) {
            N = U.clamp(v, 1, 400);
            if (!quiet) { ctx.state.N = N; ctx.save(); }
            sN.value = N;
            const k = kk();
            r1.set(U.sig(360 / N, 4) + '°');
            r2.set(U.fmt(U.deriv(f, 0), 5));
            r3.set(U.fmt(k, 5));
            r4.set(U.tex(Math.abs(k - 1) < 0.006 ? "(\\sin x)'=\\cos x" : "(\\sin x)'=" + U.sig(k, 4) + '\\cos x'));
            p.request(); q.request();
          }
          setN(N, true);
        },
      },

      /* ================= 应用：弹簧与交流电 ================= */
      {
        id: 'spring', kind: 'world', tag: '物理 · 电气', title: '弹簧与交流电',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '正弦和余弦不只住在圆上。把一个小球拴在弹簧上，拉开再松手，它就会来回振动——位移随时间画出的，正是一条正弦曲线。',
            '设位移 $x=\\sin t$。速度是位移的导数，加速度是速度的导数。用正弦、余弦的两张卡，连续求两次导：',
            '$$x=\\sin t,\\qquad v=x\'=\\cos t,\\qquad a=v\'=-\\sin t$$',
            '看右图：小球在最右端时，速度为 $0$，加速度最大、**指向左**；经过平衡位置时，速度最大，加速度为 $0$。三条曲线依次错开四分之一个周期。',
            '注意 $a=-\\sin t=-x$：**加速度总等于负的位移**。这正是弹簧的脾气：胡克定律说弹力 $F=-kx$——拉得越远，往回拉的力越大；牛顿第二定律说 $F=ma$。合起来就是 $a=-\\frac{k}{m}\\,x$（这里取 $\\frac km=1$）。',
            '反过来想：什么函数求两次导，会变回自己的相反数？正是正弦和余弦。所以凡是"偏离多少、就往回拉多少"的东西——钟摆、吉他弦、高楼在风中的摇晃、分子的振动——都在画正弦曲线。',
          ]);
          L.h(text, '交流电：电流为什么"抢先一步"');
          U.paras(text, [
            '切换到右图的"**电容**"。家里的交流电，电压按正弦规律变化，每秒来回 $50$ 次（$50$ 赫兹）。',
            '电容器的两块金属板之间是绝缘的，电流并不"穿过"它，而是在给极板充电、放电。流过的电流与电压的**变化率**成正比：电压变得最快时，电流最大；电压到顶、一瞬间不变时，电流为 $0$。',
            '电压是正弦，它的导数是余弦，所以电流曲线就是电压曲线**提前了四分之一个周期**。工程师说："电容上的电流超前电压 $90^{\\circ}$。"对 $50$ 赫兹的交流电，四分之一个周期是 $5$ 毫秒。',
          ]);

          const TAU = Math.PI * 2, SPAN = 2 * TAU;
          let mode = 'spring', th = 0.6, playing = true, hz = 50;
          const mod = (t, m) => ((t % m) + m) % m;
          const per = () => 1000 / hz;            // 周期（毫秒）
          const F = W.figure(fig, { title: '同一个节拍' });
          const sc = new Plot(F.body, {
            xmin: -2.45, xmax: 2.45, ymin: -0.95, ymax: 1.2, equal: true, grid: false, axes: false, height: 170,
            draw(p) { if (mode === 'spring') drawSpring(p); else drawCircuit(p); },
          });
          function drawSpring(p) {
            const c = C(), x = Math.sin(th), v = Math.cos(th), a = -Math.sin(th);
            const wall = -2.1, fl = -0.27, bw = 0.46, bh = 0.5, yc = fl + bh / 2;
            p.seg(wall, fl, 2.3, fl, { color: c.axis, width: 1.4 });
            p.seg(wall, fl, wall, 0.78, { color: c.ink2, width: 2 });
            for (let i = 0; i < 6; i++) p.seg(wall - 0.14, fl + 0.06 + i * 0.18, wall, fl + 0.2 + i * 0.18, { color: c.axis, width: 1 });
            p.seg(0, fl - 0.12, 0, 1.0, { color: c.axis, width: 1, dash: [4, 4] });
            p.label('平衡位置', 0, fl - 0.3, { align: 'center', size: 11.5, color: c.muted });
            const x1 = x - bw / 2, lead = 0.14, nC = 12, pts = [[wall, yc], [wall + lead, yc]];
            for (let i = 0; i < nC; i++) pts.push([wall + lead + (x1 - wall - 2 * lead) * (i + 0.5) / nC, yc + (i % 2 ? -1 : 1) * 0.12]);
            pts.push([x1 - lead, yc], [x1, yc]);
            p.path(pts, { color: c.ink2, width: 1.5 });
            p.rect(x - bw / 2, fl, bw, bh, { fill: Theme.a('blue', .2), color: c.blue, width: 1.6 });
            if (Math.abs(x) > 0.06) p.arrow(0, fl - 0.12, x, fl - 0.12, { color: c.blue, width: 1.6, head: 7 });
            if (Math.abs(v) > 0.03) p.arrow(x, 0.52, x + 0.85 * v, 0.52, { color: c.green, width: 2.4, head: 8 });
            p.label('v', x, 0.52, { dx: v >= 0 ? -10 : 10, align: 'center', math: true, size: 14, color: c.green });
            if (Math.abs(a) > 0.03) p.arrow(x, 0.86, x + 0.85 * a, 0.86, { color: c.violet, width: 2.4, head: 8 });
            p.label('a', x, 0.86, { dx: a >= 0 ? -10 : 10, align: 'center', math: true, size: 14, color: c.violet });
          }
          function drawCircuit(p) {
            const c = C(), u = Math.sin(th), i = Math.cos(th);
            const L0 = -1.55, R0 = 1.55, T0 = 0.95, B0 = -0.72, wire = { color: c.ink2, width: 1.6 };
            p.path([[L0, 0.4], [L0, T0], [R0, T0], [R0, 0.22]], wire);
            p.path([[R0, 0.02], [R0, B0], [L0, B0], [L0, -0.2]], wire);
            p.circle(L0, 0.1, 0.3, { color: c.ink2, width: 1.6, fill: c.panel });
            p.param(t => L0 + t, t => 0.1 + 0.11 * Math.sin(t / 0.18 * Math.PI), -0.18, 0.18, { color: c.blue, width: 1.8, n: 60 });
            p.label('交流电源', L0, 0.1, { dx: 30, size: 12, color: c.muted });
            p.seg(R0 - 0.36, 0.22, R0 + 0.36, 0.22, { color: c.ink, width: 3.2, cap: 'butt' });
            p.seg(R0 - 0.36, 0.02, R0 + 0.36, 0.02, { color: c.ink, width: 3.2, cap: 'butt' });
            p.label('电容', R0, 0.12, { dx: -46, size: 12, color: c.muted, align: 'right' });
            const nq = Math.round(Math.abs(u) * 4);
            for (let j = 0; j < nq; j++) {
              const xx = R0 - 0.27 + j * 0.18;
              p.label(u > 0 ? '+' : '−', xx, 0.34, { align: 'center', size: 13, color: u > 0 ? c.accent : c.blue, weight: '700' });
              p.label(u > 0 ? '−' : '+', xx, -0.11, { align: 'center', size: 13, color: u > 0 ? c.blue : c.accent, weight: '700' });
            }
            if (Math.abs(i) > 0.04) {
              p.arrow(-0.45 * i, T0, 0.45 * i, T0, { color: c.green, width: 2.6, head: 8 });
              p.arrow(0.45 * i, B0, -0.45 * i, B0, { color: c.green, width: 2.6, head: 8 });
            }
            p.label('电流 i', 0, T0, { dy: -15, align: 'center', size: 12, color: c.green });
            p.label('电压 u = ' + U.fmt(u, 2), 0.2, -0.36, { align: 'center', size: 12.5, color: c.blue, bg: true });
          }

          const gr = new Plot(F.body, {
            xmin: -0.3, xmax: SPAN + 0.3, ymin: -1.45, ymax: 1.45, height: 200, xstep: Math.PI, xfmt: piFmt, ystep: 0.5, xlabel: 't', ylabel: '',
            draw(q) {
              const c = C();
              if (mode === 'spring') {
                const tt = mod(th, SPAN);
                q.fn(t => -Math.sin(t), { color: c.violet, width: 2, from: 0, to: SPAN });
                q.fn(Math.cos, { color: c.green, width: 2.2, from: 0, to: SPAN });
                q.fn(Math.sin, { color: c.blue, width: 2.8, from: 0, to: SPAN });
                q.vline(tt, { color: c.accent, dash: [], width: 1.2, alpha: .55 });
                q.dot(tt, -Math.sin(tt), { color: c.violet, r: 4 });
                q.dot(tt, Math.cos(tt), { color: c.green, r: 4 });
              } else {
                const P = per(), tt = mod(th, SPAN) / TAU * P;
                const u = t => Math.sin(TAU * t / P), i = t => Math.cos(TAU * t / P);
                q.fn(i, { color: c.green, width: 2.4, from: 0, to: 2 * P });
                q.fn(u, { color: c.blue, width: 2.8, from: 0, to: 2 * P });
                q.dot(P, 1, { color: c.green, r: 3.5 }); q.dot(P * 1.25, 1, { color: c.blue, r: 3.5 });
                q.measure(P, 1.24, P * 1.25, 1.24, '', { color: c.accent });
                q.label('超前 ' + U.fmt(P / 4, 2) + ' ms', P * 1.25, 1.24, { dx: 8, size: 12, color: c.accent, bg: true });
                q.vline(tt, { color: c.accent, dash: [], width: 1.2, alpha: .55 });
                q.dot(tt, i(tt), { color: c.green, r: 4 });
              }
            },
          });
          gr.handle({
            get: () => (mode === 'spring' ? [mod(th, SPAN), Math.sin(mod(th, SPAN))] : [mod(th, SPAN) / TAU * per(), Math.sin(mod(th, SPAN))]),
            set: x => {
              const t = mode === 'spring' ? x : x / per() * TAU;
              th = U.clamp(t, 0, SPAN - 1e-6);
              if (playing) { playing = false; pb.playing = false; }
              upd();
            },
            color: 'blue',
          });
          const ms = W.seg([{ label: '弹簧振子', value: 'spring' }, { label: '电容', value: 'cap' }], { value: mode, onChange: v => { mode = v; layout(); upd(); } });
          const pb = W.playBtn(on => { playing = on; }, { small: true, playing: true });
          const hzSeg = W.seg([{ label: '50 Hz（中国）', value: 50 }, { label: '60 Hz（美国）', value: 60 }], { value: hz, onChange: v => { hz = v; layout(); upd(); } });
          F.controls.append(ms, pb, hzSeg);
          const ro = W.readouts(fig);
          const rx = W.readout('位移 $x$', { parent: ro, color: 'blue' });
          const rv = W.readout('速度 $v$（数值求导）', { parent: ro, color: 'green' });
          const ra = W.readout('加速度 $a$（再求一次）', { parent: ro, color: 'violet' });
          const rs = W.readout('$a+x$', { parent: ro });
          const ru = W.readout('电压 $u$（相对）', { parent: ro, color: 'blue' });
          const ri = W.readout('电流 $i$（相对）', { parent: ro, color: 'green' });
          const rl = W.readout('电流超前', { parent: ro, color: 'accent' });
          function layout() {
            const s = mode === 'spring';
            [rx, rv, ra, rs].forEach(r => { r.style.display = s ? '' : 'none'; });
            [ru, ri, rl].forEach(r => { r.style.display = s ? 'none' : ''; });
            hzSeg.style.display = s ? 'none' : '';
            F.head.querySelector('.fig-title').innerHTML = s ? '弹簧振子' : '电容与交流电（慢动作）';
            if (s) { gr.o.xstep = Math.PI; gr.o.xfmt = piFmt; gr.o.xlabel = 't'; gr.setView(-0.3, SPAN + 0.3, -1.45, 1.45); }
            else { const P = per(); gr.o.xstep = 5; gr.o.xfmt = v => U.fmt(v, 0); gr.o.xlabel = 'ms'; gr.setView(-P * 0.05, 2 * P * 1.04, -1.45, 1.6); }
            F.setCaption(s
              ? '<span class="hl-blue">蓝：位移 $x$</span>　<span class="hl-green">绿：速度 $v$</span>　<span class="hl-violet">紫：加速度 $a$</span>。拖动蓝线上的圆点可以控制时间。'
              : '<span class="hl-blue">蓝：电压 $u$</span>　<span class="hl-green">绿：电流 $i$</span>（都按最大值缩放成 $1$）。电流的波峰总比电压早到四分之一个周期。');
          }
          function upd() {
            const t = mod(th, SPAN);
            rx.set(U.fmt(Math.sin(t), 3));
            rv.set(U.fmt(U.deriv(Math.sin, t), 3));
            ra.set(U.fmt(U.deriv2(Math.sin, t), 3));
            const sum = U.deriv2(Math.sin, t) + Math.sin(t);
            rs.set(U.fmt(Math.abs(sum) < 5e-4 ? 0 : sum, 3));
            ru.set(U.fmt(Math.sin(t), 3)); ri.set(U.fmt(Math.cos(t), 3));
            rl.set(U.fmt(per() / 4, 2) + ' ms');
            sc.request(); gr.request();
          }
          U.loop(dt => { if (playing) { th = mod(th + dt * 1.3, SPAN); upd(); } });
          layout(); upd();
        },
      },

      /* ================= 6 探索：指数函数 ================= */
      {
        id: 'exp', kind: 'play', title: '指数：寻找 e', gate: true,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "计算器的 $\\e^x$ 键要算的函数，有一个与众不同的性质：它增长的速度，与它自己的大小成正比——复利、细菌繁殖、放射性衰变都是这样。**哪个底数让这个比例恰好等于 $1$？**" });
          U.paras(text, [
            '接下来是长得飞快的**指数函数** $a^x$。',
            '它有一个奇特的性质：**导数与函数本身成正比**。拖动图上的圆点，看最后一个读数——无论在哪一点，$f\'(x)\\div f(x)$ 都是同一个数，只与底数 $a$ 有关。记作 $k(a)$：',
            "$$(a^x)'=k(a)\\cdot a^x$$",
            '于是有一个自然的问题：**有没有一个底数，让 $k=1$？** 那样的话，函数的导数就是它自己——绿线会和蓝线完全重合。',
            '调节底数 $a$，找到它。（提示：$a=2$ 时 $k$ 比 $1$ 小，$a=3$ 时比 $1$ 大。）',
          ]);
          const tail = el('div');
          text.appendChild(tail);

          let a = ctx.done ? Math.E : 2, x0 = 0.8, found = false;
          const f = x => Math.pow(a, x);
          const fp = x => (Math.pow(a, x + 1e-5) - Math.pow(a, x - 1e-5)) / 2e-5;
          const F = W.figure(fig, { title: '$f(x)=a^x$ 与它的导数' });
          const p = new Plot(F.body, {
            xmin: -2.6, xmax: 2.6, ymin: -0.6, ymax: 6.4, height: 340,
            draw(p) {
              const c = C();
              p.fn(f, { color: c.blue, width: 3.2 });
              p.fn(fp, { color: c.green, width: 2.2, dash: found ? [6, 5] : [] });
              const y0 = f(x0), m = fp(x0);
              p.line(x0, y0, m, { color: c.accent, width: 1.6, span: 0.9 });
              p.seg(x0, 0, x0, Math.max(y0, m), { color: c.axis, width: 1, dash: [3, 4] });
              p.dot(x0, m, { color: c.green, r: 4 });
              p.labelPx('f(x) = aˣ', 10, 14, { size: 13, color: c.blue, math: true, bg: true });
              p.labelPx("f′(x)", 92, 14, { size: 13, color: c.green, math: true, bg: true });
            },
          });
          p.handle({ get: () => [x0, f(x0)], set: x => { x0 = U.clamp(x, -2.4, 1.6); upd(); }, color: 'blue' });
          const sa = W.slider({ label: '底数 $a$', min: 1.5, max: 4, step: 0.001, value: a, fmt: v => v.toFixed(3), onInput: v => { a = v; upd(); } });
          const nudge = d => () => { a = U.clamp(Math.round((a + d) * 1000) / 1000, 1.5, 4); sa.value = a; upd(); };
          F.controls.append(sa,
            el('div', { class: 'btn-row' },
              W.btn('−0.01', nudge(-0.01), { small: true }), W.btn('−0.001', nudge(-0.001), { small: true, kind: 'quiet' }),
              W.btn('+0.001', nudge(0.001), { small: true, kind: 'quiet' }), W.btn('+0.01', nudge(0.01), { small: true })));
          const ro = W.readouts(fig);
          const rf = W.readout('$f(x)$', { parent: ro, color: 'blue' });
          const rd = W.readout("$f'(x)$", { parent: ro, color: 'green' });
          const rk = W.readout("$k(a)=f'(x)\\div f(x)$", { parent: ro, color: 'accent', big: true });
          const st = el('div', { class: 'score-line', style: { marginTop: '2px' } });
          fig.appendChild(st);

          function reveal() {
            if (found) return;
            found = true;
            ctx.complete(); ctx.award('f-exp');
            tail.innerHTML = '';
            W.callout(tail, { kind: 'good', title: '找到了', text: '这个特别的底数是 $\\e=2.71828\\ldots$——正是第一章"数值侦探"里的 $\\lim\\limits_{x\\to0}(1+x)^{1/x}$。' });
            W.keybox(tail, { title: '自然指数', tex: "(\\e^x)'=\\e^x", note: '底数为 $\\e$ 的指数函数，导数就是它自己。' });
            U.paras(tail, ['"变化率等于自身"意味着：**越多，长得越快**。细菌繁殖、复利增长、放射性衰变……背后都是 $\\e^x$。']);
            tail.appendChild(W.btn('精确对齐到 e', () => { a = Math.E; sa.value = a; upd(); }, { small: true, kind: 'quiet' }));
          }
          function upd() {
            const k = fp(0);
            rf.set(U.fmt(f(x0), 4)); rd.set(U.fmt(fp(x0), 4)); rk.set(U.fmt(k, 4));
            if (Math.abs(a - Math.E) < 0.02) { st.innerHTML = '<span class="hl-green">两条曲线重合了！</span>　$a\\approx$ '.replace('$a\\approx$', U.tex('a\\approx')) + a.toFixed(3); reveal(); }
            else st.innerHTML = k < 1 ? '绿线在蓝线<b>下方</b>：导数比函数本身小——把底数调<b>大</b>一点。' : '绿线在蓝线<b>上方</b>：导数比函数本身大——把底数调<b>小</b>一点。';
            p.request();
          }
          upd();
        },
      },

      /* ================= 应用：72 法则 ================= */
      {
        id: 'rule72', kind: 'world', tag: '金融', title: '72 法则：多少年翻一番',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '理财广告里常有这样的话："年化收益 6%，12 年翻一番。"这个 12 是怎么来的？$72\\div6=12$。',
            '这就是流传了五百多年的 **72 法则**：年利率 $r\\%$ 时，本金翻一倍大约需要 $\\dfrac{72}{r}$ 年。早在 1494 年，意大利数学家帕乔利的书里就写着这条法则。',
            '精确地算：设年利率为 $r$（写成小数，$6\\%$ 就是 $r=0.06$）。每过一年，本金乘以 $1+r$；$n$ 年后变成 $(1+r)^n$。要翻倍，就要 $(1+r)^n=2$，两边取自然对数：',
            '$$n=\\frac{\\ln2}{\\ln(1+r)}$$',
            '导数在这里帮了大忙。$(\\ln x)\'=\\frac1x$，所以 $\\ln x$ 在 $x=1$ 处的斜率是 $1$，切线是 $y=x-1$。在 $1$ 附近用切线代替曲线，就是 $\\ln(1+r)\\approx r$。于是',
            '$$n\\approx\\frac{\\ln 2}{r}\\approx\\frac{0.693}{r}$$',
            '把 $r$ 换回百分号前面的那个数（$0.06$ 换成 $6$），分子也要乘以 $100$：$n\\approx\\frac{69.3}{6}\\approx11.6$。这叫"69.3 法则"。',
            '那为什么人们用 $72$，不用 $69.3$？一来，$\\ln x$ 的图像向下弯，切线在曲线**上方**，$\\ln(1+r)$ 总比 $r$ 小一点，真实的年数比 $\\frac{69.3}{r}$ 略长；在最常见的 5%～10% 利率附近，$72$ 恰好补上了这个差。二来，72 的因数特别多，2、3、4、6、8、9、12 都能整除它，心算方便。',
            '拖动利率，比较三种算法。物价上涨也是同样的计算：通胀率 3% 时，大约 $72\\div3=24$ 年物价翻一番——同样的钱，只能买原来一半的东西。',
          ]);
          W.callout(text, {
            kind: 'world', title: '反过来：减半',
            text: '如果某样东西每年（或每小时）**减少** $r\\%$——比如药物在体内被代谢——它减半所需的时间约为 $\\frac{69.3}{r}$。切换到"**衰减**"看看：这时 $\\ln(1-r)$ 比 $-r$ 更小，真实时间比 $\\frac{69.3}{r}$ 略短，$72$ 就不如 $69.3$ 准了。',
          });

          const LN2 = Math.log(2);
          let r = ctx.state.r || 6, mode = 'grow';
          const exact = (rr, m) => ((m || mode) === 'grow' ? LN2 / Math.log(1 + rr / 100) : LN2 / -Math.log(1 - rr / 100));
          const err = (approx, rr) => (approx / exact(rr) - 1) * 100;
          // 72 法则恰好精确的利率（增长时，二分法）
          const r72 = (() => { let lo = 2, hi = 15; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (72 / m > exact(m, 'grow')) lo = m; else hi = m; } return (lo + hi) / 2; })();

          const F = W.figure(fig, { title: '1 元钱的旅程' });
          const p = new Plot(F.body, {
            xmin: -0.8, xmax: 16, ymin: -0.15, ymax: 2.5, height: 210, xlabel: '年', ylabel: '',
            draw(p) {
              const c = C(), g = mode === 'grow', T = exact(r), target = g ? 2 : 0.5;
              const val = t => Math.pow(g ? 1 + r / 100 : 1 - r / 100, t);
              p.hline(target, { color: c.gold, dash: [5, 4], width: 1.3 });
              p.labelPx(g ? '翻倍：2 元' : '减半：0.5 元', p.W - 10, p.Y(target) + (g ? -12 : 12), { align: 'right', size: 12, color: c.gold, bg: true });
              p.fn(val, { color: c.blue, width: 2.6, from: 0 });
              if (p.sx(1) > 7) for (let n = 0; n <= p.v.xmax; n++) p.dot(n, val(n), { color: c.blue, r: 2.4, ring: 1 });
              p.seg(T, 0, T, target, { color: c.blue, dash: [3, 4], width: 1.2 });
              [[72 / r, c.accent, '72 / r', -1], [69.3 / r, c.violet, '69.3 / r', 1]].forEach(([t, col, lab, sd]) => {
                p.seg(t, target - 0.13, t, target + 0.13, { color: col, width: 2.6, cap: 'butt' });
                p.label(lab, t, target, { dy: sd * 24, align: sd < 0 ? 'left' : 'right', dx: sd < 0 ? 4 : -4, size: 12, color: col, bg: true });
              });
              p.dot(T, target, { color: c.blue, r: 5 });
              p.label('精确：' + U.fmt(T, 2) + ' 年', T, 0, { dy: -12, dx: 6, size: 12, color: c.blue, bg: true });
              p.labelPx('本金（元）', p.X(0) + 8, 13, { size: 12, color: c.muted });
            },
          });
          const q = new Plot(F.body, {
            xmin: -0.6, xmax: 21, ymin: -10, ymax: 5, height: 170, xlabel: 'r %', ylabel: '', ystep: 2, xstep: 5,
            draw(q) {
              const c = C();
              q.fn(t => err(72 / t, t), { from: 1, to: 20, color: c.accent, width: 2.4 });
              q.fn(t => err(69.3 / t, t), { from: 1, to: 20, color: c.violet, width: 2, dash: [6, 4] });
              if (mode === 'grow') {
                q.dot(r72, 0, { color: c.accent, r: 3.5 });
                q.label('72 恰好精确：r ≈ ' + U.fmt(r72, 2) + '%', r72, 0, { dy: 16, dx: 4, size: 11.5, color: c.accent, bg: true });
              }
              q.vline(r, { color: c.ink2, alpha: .45 });
              q.dot(r, err(69.3 / r, r), { color: c.violet, r: 4.5 });
              q.labelPx('误差（%）', q.X(0) + 8, 13, { size: 12, color: c.muted });
            },
          });
          q.handle({ get: () => [r, err(72 / r, r)], set: x => setR(U.clamp(Math.round(x * 10) / 10, 1, 20)), color: 'accent' });
          const sr = W.slider({ label: '利率 $r$', min: 1, max: 20, step: 0.1, value: r, fmt: v => U.fmt(v, 1) + '%', onInput: v => setR(v) });
          const sm = W.seg([{ label: '增长：翻倍', value: 'grow' }, { label: '衰减：减半', value: 'decay' }], { value: mode, onChange: v => { mode = v; fit(); upd(); } });
          F.controls.append(sm, sr);
          F.setCaption('上：本金随年份增长（圆点是每年年末）。下：<span class="hl-accent">72 法则</span>与<span class="hl-violet">69.3 法则</span>的相对误差，随利率变化。');
          const ro = W.readouts(fig);
          const rT = W.readout('精确年数', { parent: ro, color: 'blue' });
          const r1 = W.readout('$72/r$', { parent: ro, color: 'accent' });
          const r2 = W.readout('$69.3/r$', { parent: ro, color: 'violet' });
          const e1 = W.readout('72 法则误差', { parent: ro });
          const e2 = W.readout('69.3 法则误差', { parent: ro });
          function fit() {
            const top = Math.max(exact(r), 72 / r) * 1.3 + 0.6;
            if (mode === 'grow') { p.setView(-top * 0.05, top, -0.15, 2.5); q.setView(-0.6, 21, -10, 5); }
            else { p.setView(-top * 0.05, top, -0.07, 1.12); q.setView(-0.6, 21, -2, 18); }
          }
          function setR(v) { r = v; ctx.state.r = r; ctx.save(); sr.value = r; fit(); upd(); }
          const pct = v => (v > 0 ? '+' : '') + U.fmt(v, 2) + '%';
          function upd() {
            const T = exact(r);
            rT.set(U.fmt(T, 3) + ' 年'); r1.set(U.fmt(72 / r, 3) + ' 年'); r2.set(U.fmt(69.3 / r, 3) + ' 年');
            e1.set(pct(err(72 / r, r))); e2.set(pct(err(69.3 / r, r)));
            p.request(); q.request();
          }
          fit(); upd();
        },
      },

      /* ================= 7 讲解：对数 ================= */
      {
        id: 'log', kind: 'lesson', title: '对数：镜像',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "$\\ln$ 键做的是 $\\e^x$ 的\"反操作\"：已知结果，反求指数。它的导数，不必从头算——可以从 $\\e^x$ 的导数直接\"照镜子\"得到。" });
          U.paras(text, [
            '**对数函数** $\\ln x$ 是 $\\e^x$ 的反函数：如果 $y=\\e^x$，那么 $x=\\ln y$。在图上，它们关于直线 $y=x$ **互为镜像**——沿 $y=x$ 把纸对折，蓝线就和绿线重合。',
            '镜像会把"横"和"竖"对调。一个斜率三角形照进镜子，底和高互换，**斜率就变成了倒数**。',
            '拖动蓝线上的点 $P(a,\\e^a)$：它的斜率是 $\\e^a$。镜像点 $Q(\\e^a,a)$ 落在 $\\ln x$ 上，斜率是 $\\dfrac{1}{\\e^a}$。而 $Q$ 的横坐标正是 $x=\\e^a$，所以：',
          ]);
          W.keybox(text, { title: '对数的导数', tex: "(\\ln x)'=\\frac1x", note: '只对 $x>0$ 有意义——$\\ln x$ 只住在右半边。' });

          L.h(text, '顺带一提：任意底数');
          U.paras(text, ['上一幕的 $k(a)$ 其实就是 $\\ln a$。拖动下面的底数验证一下：']);
          let base = 2;
          const vb = el('div', { class: 'fig', style: { padding: '12px 16px 14px' } });
          const sb = W.slider({ label: '底数 $a$', min: 1.2, max: 10, step: 0.1, value: base, onInput: v => { base = v; updB(); ctx.award('f-ax'); } });
          const rb = W.readouts(null);
          const rk = W.readout('数值算出的 $k(a)$', { parent: rb, color: 'accent' });
          const rl = W.readout('$\\ln a$', { parent: rb, color: 'green' });
          rb.style.marginTop = '10px';
          vb.append(sb, rb);
          text.appendChild(vb);
          function updB() { const h = 1e-7; rk.set(U.fmt((Math.pow(base, h) - 1) / h, 5)); rl.set(U.fmt(Math.log(base), 5)); }
          updB();
          W.keybox(text, { title: '任意底数', tex: "(a^x)'=a^x\\ln a", note: '当 $a=\\e$ 时 $\\ln\\e=1$，又回到 $(\\e^x)\'=\\e^x$。' });

          let a = 0.4;
          const F = W.figure(fig, { title: '$y=\\e^x$ 与 $y=\\ln x$' });
          const p = new Plot(F.body, {
            xmin: -2.6, xmax: 5.6, ymin: -2.6, ymax: 5.6, equal: true, aspect: 0.92, minHeight: 300, maxHeight: 470,
            draw(p) {
              const c = C();
              const E = Math.exp(a);
              p.line(0, 0, 1, { color: Theme.a('gold', .6), width: 1.2, dash: [6, 5] });
              p.label('y = x', 4.9, 4.9, { dx: -6, dy: -12, align: 'right', math: true, size: 13, color: c.gold });
              p.fn(Math.exp, { color: c.blue, width: 2.6, to: 1.8 });
              p.fn(Math.log, { color: c.green, width: 2.6, from: 0.005 });
              const r = Math.min(0.7, 1.6 / E, 1.6);
              p.poly([[a, E], [a + r, E], [a + r, E + r * E]], { fill: Theme.a('blue', .14), color: c.blue, width: 1.2 });
              p.poly([[E, a], [E, a + r], [E + r * E, a + r]], { fill: Theme.a('green', .14), color: c.green, width: 1.2 });
              p.line(a, E, E, { color: Theme.a('accent', .8), width: 1.5, span: 0.9 });
              p.line(E, a, 1 / E, { color: Theme.a('accent', .8), width: 1.5, span: 0.9 * E });
              p.seg(a, E, E, a, { color: Theme.a('gold', .7), width: 1.2, dash: [3, 4] });
              p.dot(E, a, { color: c.green, r: 5 });
              p.label('Q', E, a, { dx: 8, dy: 14, math: true, size: 15, color: c.green, bg: true });
              p.label('P', a, E, { dx: -12, dy: -6, align: 'right', math: true, size: 15, color: c.blue, bg: true });
              p.labelPx('eˣ', p.X(1.62) - 18, p.Y(Math.exp(1.62)) + 8, { size: 14, color: c.blue, math: true });
              p.labelPx('ln x', p.X(5.2), p.Y(Math.log(5.2)) + 16, { size: 14, color: c.green, math: true, align: 'right' });
            },
          });
          let dragged = false;
          p.handle({ get: () => [a, Math.exp(a)], set: x => { a = U.clamp(x, -2.3, 1.6); upd(); }, color: 'blue', onEnd: () => { dragged = true; ctx.award('f-ln'); } });
          F.setCaption('蓝色三角形照进镜子，变成绿色三角形：底和高互换，斜率取倒数。');
          const ro = W.readouts(fig);
          const ra = W.readout('$a$', { parent: ro });
          const rp = W.readout('$P$ 处斜率 $\\e^a$', { parent: ro, color: 'blue' });
          const rx = W.readout('$Q$ 的横坐标 $x=\\e^a$', { parent: ro });
          const rq = W.readout('$Q$ 处斜率', { parent: ro, color: 'green' });
          const ri = W.readout('$\\dfrac1x$', { parent: ro, color: 'green' });
          function upd() {
            const E = Math.exp(a);
            ra.set(U.fmt(a, 3)); rp.set(U.fmt(E, 4)); rx.set(U.fmt(E, 4));
            rq.set(U.fmt(U.deriv(Math.log, E), 4)); ri.set(U.fmt(1 / E, 4));
            p.request();
          }
          upd();
        },
      },

      /* ================= 趣题：e^π 与 π^e ================= */
      {
        id: 'epi', kind: 'puzzle', title: '$\\e^\\pi$ 和 $\\pi^\\e$，哪个大？',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一道有名的趣题：**不用计算器**，比较 $\\e^\\pi$ 和 $\\pi^\\e$ 的大小。',
            '两个数都是"一个数的若干次方"，而且底数和指数恰好互换了位置。凭感觉，你猜哪个大？',
          ]);
          W.quiz(text, {
            q: '你的直觉：', options: ['$\\e^\\pi$ 大', '$\\pi^\\e$ 大', '一样大'], answer: 0,
            explain: '猜对了。不过猜对还不够——下面我们来**证明**它，一个数也不用算。',
            wrongExplain: '其实是 $\\e^\\pi$ 大一点点。先别急着按计算器——下面我们来**证明**它，一个数也不用算。',
          });
          U.paras(text, [
            '难点在于底数和指数缠在一起。诀窍是把它们"拆开"：两边同时开 $\\e\\pi$ 次方——两个正数开同样的次方，大的还是大的：',
            '$$\\big(\\e^{\\pi}\\big)^{\\frac{1}{\\e\\pi}}=\\e^{1/\\e},\\qquad \\big(\\pi^{\\e}\\big)^{\\frac{1}{\\e\\pi}}=\\pi^{1/\\pi}$$',
            '现在两边长得一模一样：都是函数 $y=x^{1/x}$ 的值，一个在 $x=\\e$，一个在 $x=\\pi$。右图画的就是这条曲线。',
            '同样的道理，对任意两个正数 $a$、$b$：**$a$ 在这条曲线上比 $b$ 高，就有 $a^b>b^a$**。拖动两个圆点验证一下。',
          ]);
          W.reveal(text, {
            label: '这条曲线的最高点在哪里？',
            build(bx) {
              const pk = Math.pow(Math.E, 1 / Math.E), pp = Math.pow(Math.PI, 1 / Math.PI);
              const A = Math.exp(Math.PI), B = Math.pow(Math.PI, Math.E);
              U.paras(bx, [
                '最高点恰好在 $x=\\e$！高度是 $\\e^{1/\\e}\\approx' + U.fmt(pk, 4) + '$。',
                '既然 $x=\\e$ 是整条曲线的最高处，$x=\\pi$ 处当然更低：$\\pi^{1/\\pi}\\approx' + U.fmt(pp, 4) + '<\\e^{1/\\e}$。两边再同时 $\\e\\pi$ 次方回去：',
                '$$\\e^{\\pi}>\\pi^{\\e}$$',
                '核对一下：$\\e^\\pi\\approx' + U.fmt(A, 3) + '$，$\\pi^\\e\\approx' + U.fmt(B, 3) + '$，只差约 $' + U.fmt((A / B - 1) * 100, 1) + '\\%$。',
                '为什么最高点偏偏在 $\\e$？在最高点，切线是水平的，导数等于 $0$——这正是第七章"峰谷之地"的看家本领。到了那里，你可以回来亲手证明它。',
              ]);
            },
            onReveal: () => {
              revealed = true;
              if (!epBtn.isConnected) F.controls.appendChild(epBtn);
              moveTo(Math.E, Math.PI);
            },
          });
          W.callout(text, { kind: 'think', title: '意外的一对', text: '把两个点拖到 $2$ 和 $4$：它们**一样高**！所以 $2^4=4^2=16$。在正整数里，满足 $a^b=b^a$ 而 $a\\neq b$ 的，只有这一对。' });

          const g = t => Math.pow(t, 1 / t);
          const PEAK = Math.pow(Math.E, 1 / Math.E);
          let a = 2, b = 3, revealed = false;
          const F = W.figure(fig, { title: '$y=x^{1/x}$' });
          const p = new Plot(F.body, {
            xmin: -0.35, xmax: 8.6, ymin: -0.15, ymax: 1.78, height: 230, ylabel: '',
            draw(p) {
              const c = C();
              if (revealed) {
                p.seg(Math.E - 1.6, PEAK, Math.E + 1.6, PEAK, { color: c.gold, dash: [5, 4], width: 1.3 });
                p.dot(Math.E, PEAK, { color: c.gold, r: 5 });
              }
              p.fn(g, { from: 0.03, color: c.blue, width: 2.6 });
              [[a, c.green], [b, c.accent]].forEach(([v, col]) => {
                p.seg(v, 0, v, g(v), { color: Theme.a(col, .6), dash: [3, 4], width: 1.2 });
                p.seg(0, g(v), v, g(v), { color: Theme.a(col, .6), dash: [3, 4], width: 1.2 });
              });
              if (Math.abs(g(a) - g(b)) < 1e-3 && Math.abs(a - b) > 0.05) p.label('一样高！', (a + b) / 2, g(a), { dy: 18, align: 'center', size: 12.5, color: c.green, bg: true });
              p.rect(1.6, 1.36, 3.6, 0.1, { color: Theme.a('ink2', .35), width: 1, dash: [3, 3] });
            },
          });
          // 放大镜：曲线顶部，高度差只有千分之几
          const zm = new Plot(F.body, {
            xmin: 1.6, xmax: 5.2, ymin: 1.36, ymax: 1.46, height: 150, xstep: 0.5, ystep: 0.02, xlabel: '', ylabel: '',
            draw(z) {
              const c = C();
              z.fn(g, { color: c.blue, width: 2.6 });
              if (revealed) {
                z.hline(PEAK, { color: c.gold, dash: [5, 4], width: 1.2 });
                z.dot(Math.E, PEAK, { color: c.gold, r: 4.5 });
                z.label('最高点：x = e', Math.E, PEAK, { dy: 18, align: 'center', size: 12, color: c.gold, bg: true });
              }
              [[a, c.green], [b, c.accent]].forEach(([v, col]) => {
                if (v < 1.6 || v > 5.2) return;
                z.seg(v, 1.3, v, g(v), { color: Theme.a(col, .6), dash: [3, 4], width: 1.2 });
                z.hline(g(v), { color: Theme.a(col, .5), dash: [3, 4], width: 1 });
                z.dot(v, g(v), { color: col, r: 5 });
              });
              const mag = ((p.v.ymax - p.v.ymin) / p.H) / ((z.v.ymax - z.v.ymin) / z.H);
              z.labelPx('放大镜：曲线的顶部（纵向放大约 ' + Math.round(mag) + ' 倍）', 10, 13, { size: 11.5, color: c.muted, bg: true });
            },
          });
          const snap = v => {
            const pts = (revealed ? [Math.E, Math.PI] : []).concat([1, 2, 3, 4, 5, 6, 7, 8]);
            for (const s of pts) if (Math.abs(v - s) < 0.07) return s;
            return v;
          };
          const nm = v => (v === Math.E ? '\\e' : v === Math.PI ? '\\pi' : U.fmt(v, 2).replace('−', '-'));
          const hA = p.handle({ get: () => [a, g(a)], set: x => { a = snap(U.clamp(x, 0.3, 8.4)); upd(); }, color: 'green', label: 'a', ldx: -14, ldy: 20 });
          const hB = p.handle({ get: () => [b, g(b)], set: x => { b = snap(U.clamp(x, 0.3, 8.4)); upd(); }, color: 'accent', label: 'b' });
          let tw = null;
          function moveTo(na, nb) {
            if (tw) tw.stop();
            const a0 = a, b0 = b;
            tw = U.tween(750, e => { a = a0 + (na - a0) * e; b = b0 + (nb - b0) * e; upd(); }, () => { a = na; b = nb; upd(); });
          }
          const epBtn = W.btn('$\\e$ 与 $\\pi$', () => moveTo(Math.E, Math.PI), { small: true });
          F.controls.append(W.btn('$2$ 与 $3$', () => moveTo(2, 3), { small: true, kind: 'quiet' }), W.btn('$2$ 与 $4$', () => moveTo(2, 4), { small: true, kind: 'quiet' }));
          F.setCaption('拖动绿点 $a$ 与朱点 $b$。虚线标出它们在曲线上的高度 $a^{1/a}$、$b^{1/b}$。');
          const ro = W.readouts(fig);
          const rA = W.readout('$a$ 的高度 $a^{1/a}$', { parent: ro, color: 'green' });
          const rB = W.readout('$b$ 的高度 $b^{1/b}$', { parent: ro, color: 'accent' });
          const rC = W.readout('比较两个乘方', { parent: ro, big: true });
          function upd() {
            hA.label = 'a = ' + (a === Math.E ? 'e' : a === Math.PI ? 'π' : U.fmt(a, 2));
            hB.label = 'b = ' + (b === Math.E ? 'e' : b === Math.PI ? 'π' : U.fmt(b, 2));
            rA.set(U.fmt(g(a), 5)); rB.set(U.fmt(g(b), 5));
            const ab = Math.pow(a, b), ba = Math.pow(b, a);
            const rel = Math.abs(ab - ba) <= 1e-9 * Math.max(ab, ba) ? '=' : ab > ba ? '>' : '<';
            rC.set(U.tex(nm(a) + '^{' + nm(b) + '}=' + U.sig(ab, 5) + '\\;' + rel + '\\;' + U.sig(ba, 5) + '=' + nm(b) + '^{' + nm(a) + '}'));
            p.request(); zm.request();
          }
          upd();
        },
      },

      /* ================= 高观点：欧拉公式的预告 ================= */
      {
        id: 'euler', kind: 'deep', title: '欧拉公式的预告',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到那个在单位圆上转动的点 $P=(\\cos\\theta,\\ \\sin\\theta)$。把两个坐标分别求导，得到它的速度：',
            '$$P\'=(-\\sin\\theta,\\ \\cos\\theta)$$',
            '把位置和速度都画成箭头：速度箭头和位置箭头**一样长**，而且恰好**逆时针转了 90°**。右图把速度箭头平移到原点（虚线），看得更清楚。',
            '也就是说：对这个转动的点求导，等于把它**旋转 90°**。',
            '这让人想起指数函数。$\\e^{kx}=(\\e^k)^x$，用任意底数的公式：$(\\e^{kx})\'=\\e^{kx}\\cdot\\ln\\e^k=k\\,\\e^{kx}$。对 $\\e^{kx}$ 求导，等于**乘以 $k$**。',
            '那么，如果有一个"数" $i$，**乘以 $i$ 就等于旋转 90°**，转动的点就满足"导数 $=i\\times$ 自己"——它应该就是 $\\e^{i\\theta}$！',
          ]);
          W.keybox(text, {
            title: '欧拉公式', tex: '\\e^{i\\theta}=\\cos\\theta+i\\sin\\theta',
            note: '把平面上的点 $(a,b)$ 写成 $a+bi$，平面就成了**复平面**；单位圆上角度为 $\\theta$ 的点，就是 $\\e^{i\\theta}$。',
          });
          U.paras(text, [
            '这样的 $i$ 真的存在，它就是复数里的**虚数单位**。旋转两次 90° 等于旋转 180°，也就是乘以 $-1$，所以 $i^2=-1$。',
            '切换到"**一小步一小步**"，把这个想法变成计算：从 $1$ 出发，每一步都朝"自己转 90°"的方向走一小段，也就是每一步乘以 $1+\\frac{i\\theta}{n}$。步数越多，折线越贴近圆周，终点越靠近 $\\e^{i\\theta}$：',
            '$$\\left(1+\\frac{i\\theta}{n}\\right)^n\\ \\longrightarrow\\ \\e^{i\\theta}$$',
            '这和第一章的 $\\left(1+\\frac1n\\right)^n\\to\\e$ 是同一个故事：每一步"按自己的大小长一点"，得到 $\\e$；每一步"朝垂直于自己的方向挪一点"，就转出了一个圆。',
          ]);
          W.callout(text, {
            kind: 'deep', title: '最美的等式',
            text: '取 $\\theta=\\pi$：转半圈，到达 $-1$。于是 $\\e^{i\\pi}=-1$，也就是\n\n$$\\e^{i\\pi}+1=0$$\n\n$\\e$、$i$、$\\pi$、$1$、$0$——五个最重要的数，被一个等式连在一起。第八章会用泰勒展开换一种办法，再看它一次。',
          });

          const TAU = Math.PI * 2;
          const mod = t => ((t % TAU) + TAU) % TAU;
          let th = ctx.state.th != null ? ctx.state.th : 0.9, mode = 'rot', n = 6, playing = false;
          const stepPts = () => {
            const pts = [[1, 0]], t = mod(th) / n;
            let re = 1, im = 0;
            for (let k = 0; k < n; k++) { const nr = re - im * t, ni = im + re * t; re = nr; im = ni; pts.push([re, im]); }
            return pts;
          };
          const F = W.figure(fig, { title: '转动的点与它的速度' });
          const p = new Plot(F.body, {
            xmin: -2.1, xmax: 2.1, ymin: -1.72, ymax: 1.72, equal: true, height: 330, ticks: false, xlabel: '', ylabel: '',
            draw(p) {
              const c = C();
              p.circle(0, 0, 1, { color: mode === 'rot' ? c.axis : Theme.a('axis', .8), width: 1.2, dash: mode === 'rot' ? [] : [4, 4] });
              [['1', 1, 0, 9, 12, 'left'], ['i', 0, 1, 8, -10, 'left'], ['−1', -1, 0, -9, 12, 'right'], ['−i', 0, -1, 8, 10, 'left']]
                .forEach(([s, x, y, dx, dy, al]) => p.label(s, x, y, { dx, dy, align: al, size: 13, color: c.muted, math: true }));
              if (mode === 'rot') drawRot(p, c); else drawSteps(p, c);
            },
          });
          function drawRot(p, c) {
            const P = [Math.cos(th), Math.sin(th)], V = [-Math.sin(th), Math.cos(th)];
            p.arc(0, 0, 0.24, 0, mod(th), { color: c.accent, width: 1.3 });
            p.label('θ', 0.36 * Math.cos(mod(th) / 2), 0.36 * Math.sin(mod(th) / 2), { align: 'center', math: true, size: 14, color: c.accent });
            const s = 0.13;
            p.path([[P[0] * s, P[1] * s], [(P[0] + V[0]) * s, (P[1] + V[1]) * s], [V[0] * s, V[1] * s]], { color: c.ink2, width: 1.1 });
            p.arrow(0, 0, V[0], V[1], { color: Theme.a('accent', .6), width: 1.8, dash: [5, 4], head: 8 });
            p.arrow(0, 0, P[0], P[1], { color: c.blue, width: 2.6, head: 10 });
            p.arrow(P[0], P[1], P[0] + V[0], P[1] + V[1], { color: c.accent, width: 2.6, head: 10 });
            p.label('P', P[0], P[1], { dx: P[0] >= 0 ? 10 : -10, dy: P[1] >= 0 ? 12 : -12, align: P[0] >= 0 ? 'left' : 'right', math: true, size: 14, color: c.blue, bg: true });
            p.label('P′ = iP', P[0] + V[0], P[1] + V[1], { dx: 8, dy: -10, math: true, size: 14, color: c.accent, bg: true });
          }
          function drawSteps(p, c) {
            const pts = stepPts();
            p.path(pts, { color: c.accent, width: 2 });
            pts.forEach((q, k) => { if (k) p.dot(q[0], q[1], { color: c.accent, r: k === n ? 5 : 2.8, ring: 1.2 }); });
            p.dot(1, 0, { color: c.ink2, r: 3.5, ring: 1.2 });
            p.hole(Math.cos(th), Math.sin(th), { color: c.blue, r: 6.5 });
            const E2 = pts[pts.length - 1];
            p.label('(1 + iθ/n)ⁿ', E2[0], E2[1], { dx: 10, dy: -12, math: true, size: 13.5, color: c.accent, bg: true });
            p.labelPx('n = ' + n, 10, 14, { size: 12.5, color: c.accent, bg: true, num: true });
          }
          p.handle({
            get: () => [Math.cos(th), Math.sin(th)],
            set: (x, y) => {
              let d = Math.atan2(y, x) - mod(th);
              if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
              th += d; upd();
            },
            color: 'blue',
          });
          const sm = W.seg([{ label: '速度 = 转 90°', value: 'rot' }, { label: '一小步一小步', value: 'steps' }], { value: mode, onChange: v => { mode = v; layout(); upd(); } });
          const sn = W.slider({ label: '步数 $n$', min: 1, max: 60, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; upd(); } });
          let acc = 0;
          const pb = W.playBtn(on => {
            playing = on;
            if (on && mode === 'steps' && n >= 60) { n = 1; sn.value = 1; }
          }, { small: true });
          U.loop(dt => {
            if (!playing) return;
            if (mode === 'rot') { th += dt * 0.8; upd(); }
            else {
              acc += dt;
              if (acc > 0.28) { acc = 0; n = Math.min(60, n + 1); sn.value = n; upd(); if (n >= 60) { playing = false; pb.playing = false; } }
            }
          });
          F.controls.append(sm, pb, sn);
          const ro = W.readouts(fig);
          const rt = W.readout('$\\theta$', { parent: ro });
          const rp = W.readout('位置 $P$', { parent: ro, color: 'blue' });
          const rv = W.readout("速度 $P'$（数值求导）", { parent: ro, color: 'accent' });
          const ra = W.readout('两箭头的长度、夹角', { parent: ro });
          const re = W.readout('终点 $(1+\\frac{i\\theta}{n})^n$', { parent: ro, color: 'accent' });
          const rg = W.readout('目标 $\\e^{i\\theta}$', { parent: ro, color: 'blue' });
          const rd = W.readout('差距', { parent: ro });
          const cfmt = (x, y) => U.fmt(x, 3) + (y < 0 ? ' − ' : ' + ') + U.fmt(Math.abs(y), 3) + 'i';
          function layout() {
            const r = mode === 'rot';
            [rp, rv, ra].forEach(e => { e.style.display = r ? '' : 'none'; });
            [re, rg, rd].forEach(e => { e.style.display = r ? 'none' : ''; });
            sn.style.display = r ? 'none' : '';
            F.head.querySelector('.fig-title').innerHTML = r ? '转动的点与它的速度' : '每一步乘以 1 + iθ/n';
            F.setCaption(r ? '拖动蓝点 $P$ 或按播放。<span class="hl-blue">蓝</span>：位置；<span class="hl-accent">朱</span>：速度。两支箭头一样长，夹角永远是 $90^{\\circ}$。'
              : '从 $1$ 出发，每一步朝"自己转 $90^{\\circ}$"的方向走自身长度的 $\\frac{\\theta}{n}$。蓝色空心圈是 $\\e^{i\\theta}=(\\cos\\theta,\\sin\\theta)$；拖动它改变 $\\theta$。');
            if (r) p.setView(-2.1, 2.1, -1.72, 1.72);
          }
          function upd() {
            const t = mod(th);
            ctx.state.th = t;
            rt.set(U.fmt(t, 3) + '（' + U.fmt(t * 180 / Math.PI, 1) + '°）');
            const px = Math.cos(t), py = Math.sin(t), vx = U.deriv(Math.cos, t), vy = U.deriv(Math.sin, t);
            rp.set(cfmt(px, py)); rv.set(cfmt(vx, vy));
            let ang = (Math.atan2(vy, vx) - Math.atan2(py, px)) * 180 / Math.PI;
            ang = ((ang % 360) + 360) % 360;
            ra.set(U.fmt(Math.hypot(px, py), 3) + ' / ' + U.fmt(Math.hypot(vx, vy), 3) + '，' + U.fmt(ang, 2) + '°');
            if (mode === 'steps') {
              const pts = stepPts(), E2 = pts[pts.length - 1];
              re.set(cfmt(E2[0], E2[1])); rg.set(cfmt(px, py)); rd.set(U.sig(Math.hypot(E2[0] - px, E2[1] - py), 3));
              let x0 = -1.3, x1 = 1.3, y0 = -1.3, y1 = 1.3;
              pts.forEach(([x, y]) => { x0 = Math.min(x0, x - 0.25); x1 = Math.max(x1, x + 0.25); y0 = Math.min(y0, y - 0.25); y1 = Math.max(y1, y + 0.25); });
              p.setView(x0, x1, y0, y1);
            }
            p.request();
          }
          layout(); upd();
        },
      },

      /* ================= 8 挑战：导数记忆 ================= */
      {
        id: 'memory', kind: 'challenge', title: '导数记忆', gate: true, stars: 3,
        render(body, ctx) {
          ensureCss();
          const { text, fig } = L.split(body);
          U.paras(text, [
            '最后一道考题：桌上十二张牌背面朝上，每张写着一个**函数**（标 $f$）或一个**导数**（标 $f\'$）。',
            '每次翻开两张：如果恰好是"一个函数和它的导数"，它们就留在桌上；否则会翻回去。',
            '用尽量少的步数配完六对。',
          ]);
          W.callout(text, { kind: 'think', title: '小心陷阱', text: '$\\cos x$ 既是 $\\sin x$ 的导数，又是一个能被求导的函数——看清牌面左上角的标记。' });
          const res = el('div');
          text.appendChild(res);

          const PAIRS = [
            { id: 'pow', f: 'x^n', d: 'n\\,x^{n-1}' },
            { id: 'sin', f: '\\sin x', d: '\\cos x' },
            { id: 'cos', f: '\\cos x', d: '-\\sin x' },
            { id: 'exp', f: '\\e^x', d: '\\e^x' },
            { id: 'ln', f: '\\ln x', d: '\\dfrac1x' },
            { id: 'ax', f: 'a^x', d: 'a^x\\ln a' },
          ];
          const F = W.figure(fig, { title: '翻牌配对' });
          const grid = el('div', { class: 'mem-grid', style: { padding: '16px' } });
          F.body.appendChild(grid);
          const info = el('div', { class: 'score-line' });
          const again = W.btn('重新洗牌', () => start(), { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(info, again);
          let cards = [], open = [], moves = 0, matched = 0, lock = false;

          function start() {
            res.innerHTML = '';
            moves = 0; matched = 0; open = []; lock = false;
            cards = U.shuffle(PAIRS.flatMap(pr => [{ pid: pr.id, kind: 'f', tex: pr.f }, { pid: pr.id, kind: 'd', tex: pr.d }]));
            grid.innerHTML = '';
            cards.forEach(cd => {
              const b = el('button', { class: 'mem-card', type: 'button', 'aria-label': '翻开一张牌' },
                el('div', { class: 'mem-inner' },
                  el('div', { class: 'mem-face mem-back' }, el('span', { text: '导' })),
                  el('div', { class: 'mem-face mem-front' },
                    el('span', { class: 'mem-k', html: cd.kind === 'f' ? '函数 ' + U.tex('f') : '导数 ' + U.tex("f'") }),
                    el('span', { html: U.tex(cd.tex) }))));
              b.addEventListener('click', () => flip(cd));
              cd.el = b;
              grid.appendChild(b);
            });
            paint();
          }
          function paint() { info.innerHTML = '步数 <b>' + moves + '</b>　·　已配对 ' + matched + ' / 6'; }
          function flip(cd) {
            if (lock || cd.up || cd.done) return;
            cd.up = true; cd.el.classList.add('up');
            open.push(cd);
            if (open.length < 2) return;
            moves++;
            const [a, b] = open;
            open = [];
            if (a.pid === b.pid && a.kind !== b.kind) {
              a.done = b.done = true;
              U.timeout(() => { a.el.classList.add('matched'); b.el.classList.add('matched'); }, 380);
              matched++;
              paint();
              if (matched === 6) U.timeout(finish, 650);
            } else {
              lock = true;
              paint();
              U.timeout(() => { a.el.classList.add('bad'); b.el.classList.add('bad'); }, 380);
              U.timeout(() => {
                [a, b].forEach(x => { x.up = false; x.el.classList.remove('up', 'bad'); });
                lock = false;
              }, 1150);
            }
          }
          function finish() {
            const stars = moves <= 10 ? 3 : moves <= 14 ? 2 : 1;
            ctx.stars(stars);
            ctx.complete();
            res.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六对全部配齐' }), W.starsRow(stars)),
              el('p', { html: '用了 <b>' + moves + '</b> 步（最少需要 6 步）。' + (stars === 3 ? '好记性！' : '10 步以内可以拿满三颗星。') }));
            res.appendChild(r);
          }
          start();
        },
      },

      /* ================= 9 收获 ================= */
      {
        id: 'table', kind: 'reward', title: '里程碑：sin 的全部导数',
        render(body, ctx) {
          ensureCss();
          Book.milestone(body, ctx, {
            text: [
              '表编好了，每一行你都亲手推过、亲眼验证过：立方体的薄板、转动的点、等于自身导数的曲线、镜子里的倒影。',
              '对终极问题，最要紧的是 $\\sin$ 那两行：$(\\sin x)\'=\\cos x$，$(\\cos x)\'=-\\sin x$。一路求导下去，四步一循环：$$\\sin\\to\\cos\\to-\\sin\\to-\\cos\\to\\sin\\to\\cdots$$',
              '在 $x=0$ 处取值：$0,\;1,\;0,\;-1,\;0,\;1,\;0,\;-1,\;\\dots$ ——$\\sin$ 在原点的**全部**导数，我们都知道了。别忘了：这只在**弧度**下成立。',
            ],
            extra(text) {
              text.appendChild(U.el('div', { class: 'keybox deriv-table' }, U.el('div', { class: 'k-title', text: '导数表' }),
                U.el('div', { class: 'k-body', html: U.tex("\\def\\arraystretch{1.55}\\begin{array}{c|c} \\quad f(x)\\quad & \\quad f'(x)\\quad\\\\ \\hline C & 0\\\\ x^n & n\\,x^{n-1}\\\\ \\sin x & \\cos x\\\\ \\cos x & -\\sin x\\\\ \\e^x & \\e^x\\\\ a^x & a^x\\ln a\\\\ \\ln x & \\dfrac1x \\end{array}", true) })));
            },
            notes: [
                '**幂法则**来自立方体（以及正方形）的"薄板"：多出的体积主要是 $3x^2\\,\\dd x$。它对负数、分数指数同样成立。',
                '**正弦与余弦**：圆上匀速转动的点，速度分解成竖直分量 $\\cos\\theta$、水平分量 $-\\sin\\theta$。',
                '**指数**：$a^x$ 的导数与自身成正比；比例恰好为 $1$ 的底数就是 $\\e$。',
                '**对数**：$\\ln x$ 是 $\\e^x$ 关于 $y=x$ 的镜像，斜率取倒数，得到 $\\dfrac1x$。',
            ],
            next: '表里只有单个的函数。可 $x^2\\sin x$、$\\e^{x^2}$、$\\arctan x$ 呢？下一章学会把它们拆开——顺便打开通往 $\\pi$ 的门。',
          });
        },
      },
    ],
  });
})();
