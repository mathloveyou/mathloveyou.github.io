/* =========================================================
   卷二 · 第六章 · 伸向无穷 —— 反常积分
   幕：
   1 托里拆利的号角（叙事）
   2 一直延伸的面积（讲解）              → 卡：反常积分
   3 1/x 与 1/x²（趣题）                 → 卡：p 积分
   4 指数的尾巴（讲解）
   5 逃离地球要做多少功（应用 · 航天）
   6 放射性的总量（应用 · 核医学）
   7 整座钟形山（讲解）                  → 卡：整座钟形山（拼图 ∞）
   8 Γ 函数：阶乘的积分（高观点）        → 卡：Γ 函数
   9 收敛还是发散（挑战，3 星）
  10 里程碑：伸向无穷的面积（收获）
   ＋ 长镜头「有限与无限」插在第 3 幕之后（js/vol2/films/g6-improper.js）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const LN2 = Math.LN2;

  Book.card({ id: 'i6-def', chapter: 'improper', name: '反常积分', formula: '\\int_a^{\\infty}f(x)\\,dx=\\lim_{b\\to\\infty}\\int_a^{b}f(x)\\,dx', desc: '先积到 $b$，再让 $b\\to\\infty$。极限存在（是一个有限的数）叫收敛，否则叫发散。' });
  Book.card({ id: 'i6-p', chapter: 'improper', name: 'p 积分', formula: '\\int_1^{\\infty}\\frac{dx}{x^p}=\\frac{1}{p-1}\\quad(p>1)', desc: '以 $p=1$ 为界：$p>1$ 收敛，$p\\le1$ 发散。$\\int_1^b\\frac{dx}{x}=\\ln b$ 涨得极慢，却没有上限。' });
  Book.card({ id: 'i6-mountain', chapter: 'improper', name: '整座钟形山', formula: '\\int_0^{\\infty}2\\pi r\\,\\mathrm{e}^{-r^2}dr=\\pi', desc: '没有山脚的钟形山 $z=\\mathrm{e}^{-(x^2+y^2)}$，体积恰好是 $\\pi$。终极问题的拼图 ∞。' });
  Book.card({ id: 'i6-gamma', chapter: 'improper', name: 'Γ 函数', formula: 'n!=\\int_0^{\\infty}x^n\\mathrm{e}^{-x}dx', desc: '欧拉把阶乘写成积分。$\\Gamma(s)=\\int_0^\\infty x^{s-1}\\mathrm{e}^{-x}dx$ 对非整数也有意义，$\\Gamma(\\frac12)=\\sqrt\\pi$。' });

  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const sup = n => String(n).split('').map(ch => SUP[ch] || ch).join('');
  /** 科学记数：2.31×10¹³ */
  const sci = (x, d = 2) => {
    if (x === 0) return '0';
    if (!isFinite(x)) return U.fmt(x);
    let e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e);
    if (Math.abs(+m.toFixed(d)) >= 10) { e++; m /= 10; }
    return m.toFixed(d).replace('-', '−') + '×10' + sup(e);
  };
  /** 很大的数：10⁵ 以下照常写，再大写成 10 的幂 */
  const big = x => {
    if (!isFinite(x)) return '∞';
    if (x < 1e5) return U.fmt(x, x < 10 ? 2 : x < 1000 ? 1 : 0);
    let e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
    if (+m.toFixed(1) >= 10) { e++; m /= 10; }
    const ms = m.toFixed(1);
    return (ms === '1.0' ? '' : ms + '×') + '10' + sup(e);
  };
  /** 很小的正数：0.001 以上照常写，再小用科学记数 */
  const tiny = (x, d = 2) => (x === 0 ? '0' : Math.abs(x) >= 1e-3 ? U.fmt(x, 6) : sci(x, d));
  /** 对数刻度的横轴标签：u → 10^u */
  const pow10 = u => (u < 0 ? String(Math.pow(10, u)) : u <= 2 ? String(Math.round(Math.pow(10, u))) : '10' + sup(Math.round(u)));
  /** 三维折线分前后两层描：比轴上参照点更靠近观者的算"前"，背面淡一些 */
  function stroke3(p, cam, pts, col, al, back, width, ref) {
    const c = p.ctx;
    const proj = pts.map(q => cam.P(q[0], q[1], q[2]));
    const front = pts.map((q, i) => proj[i][2] >= ref(q) - 1e-9);
    for (const want of [false, true]) {
      c.beginPath();
      let pen = false;
      for (let i = 0; i < proj.length; i++) {
        if (front[i] === want) { if (!pen) { c.moveTo(proj[i][0], proj[i][1]); pen = true; } else c.lineTo(proj[i][0], proj[i][1]); }
        else if (pen) { c.lineTo(proj[i][0], proj[i][1]); pen = false; }
      }
      p._stroke({ color: col, width, alpha: al * (want ? 1 : back), glow: want && width >= 1.8 }, col, width);
    }
  }
  /** 拖动画布转动三维视角（只改 yaw） */
  function spin(p, get, set) {
    let last = null;
    p.pointer({
      down: x => { last = x; },
      move: (x, y, down) => { if (!down || last == null) return; set(U.clamp(get() + (x - last) * 2.6, -1.25, 1.25)); last = x; p.request(); },
      up: () => { last = null; },
    });
  }
  /**
   * 推导链：外观同 W.steps，但每一步是独立的一拍——导演逐拍呈现、按页分，
   * 不会在分页之后才变高、把后面的段落挤出这一页。
   */
  function chain(parent, steps) {
    steps.forEach((md, i) => parent.appendChild(el('div', { class: 'steps improper-chain' + (i === 0 ? ' improper-first' : '') + (i === steps.length - 1 ? ' improper-last' : '') },
      el('div', { class: 'step' }, el('div', { class: 's-n', text: String(i + 1) }), el('div', { class: 's-body', html: U.md(md) })))));
  }
  if (!document.getElementById('css-v2-improper')) {
    document.head.appendChild(el('style', { id: 'css-v2-improper', text:
      '.prose .improper-chain{margin:0}.prose .improper-chain.improper-first{margin-top:1.2em}.prose .improper-chain.improper-last{margin-bottom:1.2em}'
      + '.improper-chain:not(.improper-last) .step::before{display:block}' }));
  }
  /** 水平的圆（三维），中心在竖直轴上 */
  const circleZ = (rho, z, n = 96) => { const pts = []; for (let k = 0; k <= n; k++) { const t = k / n * Math.PI * 2; pts.push([rho * Math.cos(t), rho * Math.sin(t), z]); } return pts; };
  /** 竖直的圆（三维），套在 x 轴上 */
  const circleX = (x, r, n = 72) => { const pts = []; for (let k = 0; k <= n; k++) { const t = k / n * Math.PI * 2; pts.push([x, r * Math.cos(t), r * Math.sin(t)]); } return pts; };

  Book.chapter({
    id: 'improper', volume: 'v2',
    title: '伸向无穷', subtitle: '反常积分',
    blurb: '一直延伸到无穷远的面积，有的有限、有的无限。整座钟形山的体积恰好是 π。',
    question: '17 世纪 40 年代，托里拆利发现一只"号角"：无限长，表面积无穷大，体积却只有 $\\pi$。**伸向无穷远的面积，能加出一个有限的数吗？**',
    outro: '有的无穷长面积有限，有的不是。整座钟形山的体积恰好是 $\\pi$——下一章，用它算出钟形曲线下的面积。',
    scenes: [
      /* ================= 1 叙事：托里拆利的号角 ================= */
      {
        id: 'torricelli', kind: 'story', title: '托里拆利的号角',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '17 世纪 40 年代初，意大利数学家托里拆利——伽利略晚年的助手，后来发明了水银气压计——研究过一个奇怪的物体：把双曲线 $y=\\frac1x$ 从 $x=1$ 起的那一段，绕 $x$ 轴转一圈。',
            '得到的是一只**无限长**的号角：越往右越细，却永远收不成一个尖。',
            '它装得下多少东西？用第五章的圆盘法，号角从 $1$ 到 $b$ 的那一段，体积是',
            '$$\\cv{V(b)}=\\int_1^{\\cx{b}}\\pi\\Big(\\cf{\\frac1x}\\Big)^2dx=\\pi\\Big(1-\\frac1{\\cx{b}}\\Big).$$',
            '号角越接越长，体积却永远到不了 $\\pi$。**无限长的号角，体积是有限的。**托里拆利的证明，是把号角看成一层层套在一起的圆柱面——有点像第五章的壳层。',
            '可它的**表面积**是无穷大。表面上 $x$ 到 $x+dx$ 的一圈细带，周长是 $\\frac{2\\pi}{x}$，宽度至少是 $dx$（斜着的只会更宽）。所以',
            '$$\\ct{S(b)}\\ \\ge\\ \\int_1^{\\cx{b}}\\frac{2\\pi}{x}\\,dx=2\\pi\\ln\\cx{b}.$$',
            '$b$ 每乘以 $10$，表面积至少多出 $2\\pi\\ln10\\approx14.5$，永无尽头。',
            '这个结论在当时引起了不小的争论，哲学家霍布斯就认为它违背常理。',
            '这一章就来回答：**伸向无穷远的面积（或体积），什么时候能加出一个有限的数？**终极问题里的钟形曲线，也是一直伸向无穷远的。',
          ]);
          W.callout(text, { kind: 'think', title: '油漆悖论', text: '后人还把号角编成了一个"悖论"：倒进 $\\pi$ 份油漆，就能把号角**灌满**；可要把它的内壁**刷一遍**，多少油漆都不够。这是怎么回事？' });
          // 答案在点按之后交给导演（ctx.more），成为新的一拍，参与分页
          const ask = el('div', { class: 'btn-row' });
          const askBtn = W.btn('这算矛盾吗？想好了再看', () => {
            askBtn.remove();
            const ans = el('div', { class: 'reveal-body' });
            U.paras(ans, [
              '"刷一遍"要刷出一层**有厚度**的漆，比如处处厚 $0.1$ 毫米。用量约等于面积乘以厚度，面积无穷大，用量也就无穷大。',
              '"灌满"却不同：到了 $x$ 处，号角的半径只剩 $\\frac1x$，灌进去的漆在那里的"厚度"也超不过 $\\frac1x$，越往后越薄，薄到趋于 $0$。它从来没有刷出一层固定厚度的漆。',
              '所以两件事并不矛盾。它只是提醒我们：和**无穷**打交道，直觉靠不住，得靠计算。',
            ]);
            if (!ctx.more([ans])) ask.appendChild(ans);
          }, { small: true, icon: 'eye' });
          ask.appendChild(askBtn);
          text.appendChild(ask);

          const XV = 7.4;                          // 画面里号角最远画到这里，再往右就出了画面
          const R = x => 1 / x;
          let b = 6, yaw = 0.42;
          const F = W.figure(fig, { title: '$y=\\frac1x$ 绕 $x$ 轴旋转', legend: [['blue', '号角'], ['violet', '体积'], ['accent', '表面积']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 320, cursor: 'grab',
            draw(p) {
              const c = C(), sc = Math.min(p.W / 8.1, p.H / 2.75);
              const cam = V2.cam({ yaw, pitch: 0.3, scale: sc, cx: p.W * 0.04, cy: p.H * 0.55 });
              const e = Math.min(b, XV + 1.4);
              V2.line3(p, cam, [[0, 0, 0], [XV + 2, 0, 0]], { color: c.axis, width: 1, dash: [4, 5], glow: false });
              // 号角：近处实，远处淡（快出画面了）
              const cut = Math.min(e, XV - 1);
              V2.revolveX(p, cam, R, 1, cut, { rings: U.clamp(Math.round((cut - 1) * 1.8), 1, 13), spokes: 18, color: c.blue, fill: c.blue, alpha: .85 });
              if (e > cut) V2.revolveX(p, cam, R, cut, e, { rings: 2, spokes: 18, color: c.blue, alpha: .32 });
              // 被旋转的那条曲线 y = 1/x
              const prof = [];
              for (let i = 0; i <= 90; i++) { const x = 1 + (e - 1) * i / 90; prof.push([x, 0, R(x)]); }
              V2.line3(p, cam, prof, { color: c.blue, width: 2.6 });
              const ref = q => cam.P(q[0], 0, 0)[2];
              if (b <= XV + 1.4) {
                stroke3(p, cam, circleX(b, R(b)), c.accent, 1, .4, 2, ref);
                const [px, py] = cam.P(b, 0, -R(b));
                p.labelPx('b = ' + big(b), px, py + 16, { align: 'center', size: 12, color: c.gold, bg: true });
              } else {
                const [px, py] = cam.P(XV + 0.9, 0, 0);
                p.labelPx('b = ' + big(b) + '，还在向右延伸 →', Math.min(px, p.W - 8), py + 22, { align: 'right', size: 12, color: c.gold, bg: true });
              }
              const [lx, ly] = cam.P(1.55, 0, R(1.55));
              p.texPx('lab', '\\cf{y=\\frac1x}', lx + 6, ly - 10, { ax: 0, ay: 1, size: 15 });
            },
          });
          spin(p, () => yaw, v => { yaw = v; });
          const sl = W.slider({ label: '号角长到 $b$', min: 1.2, max: 1e9, log: true, value: b, color: 'gold', fmt: big, onInput: v => { b = v; sync(); } });
          F.controls.append(sl);
          F.setCaption('左右拖动画面可以转动号角。滑块把号角一直接长：体积停在 $\\pi$ 之下，表面积却一直在涨。');
          const ro = W.readouts(fig);
          const rV = W.readout('体积 $V(b)$', { parent: ro, color: 'violet' });
          const rG = W.readout('离 $\\pi$ 还差', { parent: ro });
          const rS = W.readout('表面积 $S(b)$', { parent: ro, color: 'accent' });
          // S(b) = 2π∫₁ᵇ (1/x)√(1+1/x⁴) dx；令 x = eᵘ，化成 2π∫₀^{ln b} √(1+e^{−4u}) du
          const surf = bb => 2 * Math.PI * V2.simpson(u => Math.sqrt(1 + Math.exp(-4 * u)), 0, Math.log(bb), 400);
          function sync() {
            const V = Math.PI * (1 - 1 / b);
            rV.set(U.fmt(V, 8)); rG.set(tiny(Math.PI / b)); rS.set(U.fmt(surf(b), 2));
            p.request();
          }
          sync();
        },
      },

      /* ================= 2 讲解：一直延伸的面积 ================= */
      {
        id: 'tail', kind: 'lesson', title: '一直延伸的面积',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '终极问题里的钟形曲线 $y=\\e^{-x^2}$ 向左右一直延伸，**永远碰不到 $x$ 轴**。可定积分 $\\int_a^b$ 只管有限的一段 $[a,b]$。"整条曲线下的面积"到底是什么意思？得先给它一个定义。' });
          U.paras(text, [
            '先拿一条简单的曲线练手：$y=\\frac1{x^2}$，从 $x=1$ 一直到无穷远。',
            '办法还是卷一的老办法——**极限**：先算有限的一段 $[1,b]$，再让右端点 $b$ 跑向无穷。有限的一段，用基本定理（第三章）就能算：',
            '$$\\cv{A(b)}=\\int_1^{\\cx{b}}\\cf{\\frac{dx}{x^2}}=\\Big[-\\frac1x\\Big]_1^{\\cx{b}}=1-\\frac1{\\cx{b}}.$$',
            '拖动右端点 $b$（滑块是对数刻度，越往右涨得越快）。面积一直在长，却永远长不过 $1$，剩下的尾巴只有 $\\frac1b$。',
          ]);
          W.keybox(text, {
            title: '反常积分', tex: '\\int_a^{\\infty}\\cf{f(x)}\\,dx=\\lim_{\\cx{b}\\to\\infty}\\int_a^{\\cx{b}}\\cf{f(x)}\\,dx',
            note: '极限存在（是一个有限的数），就说这个反常积分**收敛**，它的值就是这个极限；否则说它**发散**。',
          });
          U.paras(text, ['所以 $\\int_1^\\infty\\frac{dx}{x^2}=1$：一块无限长的区域，面积恰好是 $1$。']);
          W.callout(text, {
            kind: 'note', title: '"反常"在哪里',
            text: '定积分本来要求区间有限、函数有界。区间伸到无穷远，或者函数在端点冲到无穷高，都超出了原来的定义，只能借极限来补。\n\n后一种也这样处理：$\\int_0^1\\frac{dx}{\\sqrt x}=\\lim\\limits_{a\\to0}\\big(2-2\\sqrt a\\big)=2$。无限高的一条，面积也可以有限。',
          });

          const f = x => 1 / (x * x);
          const XM = 8.4, UM = 6;                  // 上图画到 x = 8.4；下图横轴到 b = 10⁶
          let b = ctx.state.b || 3;
          const F = W.figure(fig, { title: '$y=\\frac1{x^2}$ 下，从 $1$ 到 $b$ 的面积', legend: [['blue', '面积'], ['accent', '剩下的尾巴'], ['violet', '$A(b)$']] });
          const top = new Plot(F.body, {
            xmin: -0.4, xmax: XM + 0.3, ymin: -0.14, ymax: 1.16, height: 220, ylabel: '',
            draw(p) {
              const c = C(), inView = b <= XM;
              p.shade(f, 1, Math.min(b, XM + 0.3), { fill: Theme.a('blue', .26) });
              if (inView) p.shade(f, b, XM + 0.3, { fill: Theme.a('accent', .14) });
              p.fn(f, { color: c.blue, from: 0.93 });
              if (inView) p.seg(b, 0, b, f(b) + 0.14, { color: c.accent, width: 1.8 });
              else p.labelPx('b = ' + big(b) + ' →', p.W - 10, p.Y(0.36), { align: 'right', size: 12.5, color: c.gold, bg: true });
              p.tex('lf', '\\cf{y=\\frac{1}{x^2}}', 1.4, f(1.4), { dx: 12, dy: -6, ax: 0, ay: 1, size: 15 });
              const mid = (1 + Math.min(b, 3.2)) / 2;
              if (b > 1.6) p.tex('la', '\\cv{' + U.fmt(1 - 1 / b, 4) + '}', mid, f(mid) * 0.4, { size: 14, alpha: U.smooth((b - 1.6) / 0.5) });
            },
          });
          top.handle({ get: () => [b, 0], set: x => { b = U.clamp(x, 1, XM); sl.value = b; sync(); }, hidden: () => b > XM, color: 'gold', onEnd: () => { ctx.state.b = b; ctx.save(); } });
          const bot = new Plot(F.body, {
            xmin: -0.35, xmax: UM + 0.3, ymin: -0.14, ymax: 1.25, height: 150, xstep: 1, ystep: 0.5, yaxis: false, xlabel: 'b', ylabel: '',
            xfmt: pow10,
            draw(p) {
              const c = C(), A = u => 1 - Math.pow(10, -u), u0 = Math.min(Math.log10(b), UM);
              p.hline(1, { color: Theme.a('violet', .55), dash: [5, 5], width: 1.2 });
              p.fn(A, { from: 0, to: UM, color: Theme.a('violet', .25), width: 1.3, dash: [3, 4] });
              p.fn(A, { from: 0, to: u0, color: c.violet, width: 2.4 });
              p.dot(u0, A(u0), { color: c.violet, r: 4.5 });
              p.labelPx('1', p.X(0), p.Y(0) + 7, { align: 'center', base: 'top', size: 11.5, num: true, color: c.muted });
              p.tex('lim', '\\cv{A(b)\\to1}', UM, 1, { dy: -11, ax: 1, ay: 1, size: 14 });
            },
          });
          const sl = W.slider({ label: '右端点 $b$', min: 1, max: 1e6, log: true, value: b, color: 'gold', fmt: big, onInput: v => { b = v; sync(); }, onChange: () => { ctx.state.b = b; ctx.save(); } });
          F.controls.append(sl);
          F.setCaption('上：已经算进来的面积（蓝）和剩下的尾巴（朱）。下：面积随 $b$ 的变化，横轴是对数刻度——紫线越来越贴近 $1$，却永远碰不到。');
          const ro = W.readouts(fig);
          const rb = W.readout('右端点 $b$', { parent: ro, color: 'gold' });
          const rA = W.readout('面积 $A(b)$', { parent: ro, color: 'violet' });
          const rT = W.readout('剩下的尾巴 $\\frac1b$', { parent: ro, color: 'accent' });
          function sync() {
            rb.set(big(b)); rA.set(U.fmt(1 - 1 / b, 8)); rT.set(tiny(1 / b));
            top.request(); bot.request();
            if (b >= 1000) ctx.award('i6-def');
          }
          sync();
        },
      },

      /* ================= 3 趣题：1/x 与 1/x² ================= */
      {
        id: 'harmonic', kind: 'puzzle', title: '1/x 与 1/x²',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '$\\frac1x$ 和 $\\frac1{x^2}$ 都随着 $x\\to\\infty$ 趋于 $0$，画出来也差不多：都是贴着 $x$ 轴、越走越低的曲线。',
            '上一幕算过，$\\frac1{x^2}$ 从 $1$ 到无穷远的面积是 $1$。换成 $\\frac1x$ 呢？',
          ]);
          const after = el('div');
          W.quiz(text, {
            q: '从 $x=1$ 到无穷远，哪一条曲线下的面积是**有限**的？',
            options: ['只有 $\\frac1{x^2}$', '只有 $\\frac1x$', '两个都有限', '两个都是无穷大'],
            answer: 0,
            explain: '对。$\\frac1{x^2}$ 下面是 $1$，$\\frac1x$ 下面却是无穷大，只是涨得非常慢。右图换成了"每翻一倍切一块"。',
            wrongExplain: '答案是**只有 $\\frac1{x^2}$**：它下面是 $1$，$\\frac1x$ 下面却是无穷大，只是涨得非常慢。右图换成了"每翻一倍切一块"。',
            onResult: () => solved(),
          });
          text.appendChild(after);

          const NB = 20;
          let mode = 'guess', pw = 1;              // pw：指数 p
          const g = x => Math.pow(x, -pw);
          const isOne = () => Math.abs(pw - 1) < 1e-9;
          /** 第 k 块 [2ᵏ, 2ᵏ⁺¹] 的面积 */
          const blockA = k => (isOne() ? LN2 : (Math.pow(2, (k + 1) * (1 - pw)) - Math.pow(2, k * (1 - pw))) / (1 - pw));
          /** 前 n 块之和 = ∫₁^{2ⁿ} x^{−p} dx */
          const sumA = n => (isOne() ? n * LN2 : (Math.pow(2, n * (1 - pw)) - 1) / (1 - pw));

          const F = W.figure(fig, { title: '两条尾巴', legend: [['blue', '$y=\\frac1x$，$y=\\frac1{x^2}$']] });
          const titleEl = F.head.querySelector('.fig-title');
          const top = new Plot(F.body, {
            xmin: 0, xmax: 17.4, ymin: -0.12, ymax: 1.16, height: 220, ticks: false, ylabel: '',
            draw(p) {
              const c = C();
              if (mode === 'guess') {
                p.shade(x => 1 / x, 1, 17.4, { fill: Theme.a('blue', .1) });
                p.shade(x => 1 / (x * x), 1, 17.4, { fill: Theme.a('blue', .2) });
                p.fn(x => 1 / x, { color: c.blue, from: 0.86 });
                p.fn(x => 1 / (x * x), { color: c.blue, from: 0.93, dash: [7, 5], width: 2.2 });
                p.tex('g1', '\\cf{y=\\frac1x}', 5.2, 1 / 5.2, { dy: -10, ay: 1, size: 15 });
                p.tex('g2', '\\cf{y=\\frac1{x^2}}', 2.3, 1 / (2.3 * 2.3), { dx: 10, dy: -4, ax: 0, ay: 1, size: 15 });
                p.label('面积 = ?', 11, 0.36, { align: 'center', size: 13, color: c.ink2, bg: true });
                p.label('1', 1, 0, { dy: 12, align: 'center', size: 11.5, num: true, color: c.muted });
                return;
              }
              for (let k = 0; k < 4; k++) {
                const a = Math.pow(2, k), bb = 2 * a;
                p.shade(g, a, bb, { fill: Theme.a('blue', k % 2 ? .14 : .3) });
                p.seg(a, 0, a, g(a), { color: Theme.a('gold', .85), width: 1.3, glow: false });
                p.label(String(a), a, 0, { dy: 12, align: 'center', size: 11.5, num: true, color: c.gold });
                p.label(U.fmt(blockA(k), 3), (a + bb) / 2, g(a) + 0.09, { align: 'center', size: 12, mono: true, color: c.ink, bg: true });
              }
              p.seg(16, 0, 16, g(16), { color: Theme.a('gold', .85), width: 1.3, glow: false });
              p.label('16', 16, 0, { dy: 12, align: 'center', size: 11.5, num: true, color: c.gold });
              p.fn(g, { color: c.blue, from: 0.86 });
              p.tex('gp', '\\cf{y=x^{-' + U.fmt(pw, 2) + '}}', 1.3, g(1.3), { dx: 10, dy: -4, ax: 0, ay: 1, size: 15 });
            },
          });
          const bars = new Plot(F.body, {
            xmin: -0.9, xmax: NB - 0.1, ymin: 0, ymax: 1, height: 150, ticks: false, grid: false, yaxis: false, xlabel: '', ylabel: '',
            draw(p) {
              const c = C();
              for (let k = 0; k < NB; k++) {
                const h = blockA(k);
                p.rect(k - 0.36, 0, 0.72, h, { fill: Theme.a('blue', k % 2 ? .22 : .4), color: Theme.a('blue', .85), width: 1, glow: false });
              }
              p.labelPx('第 1 块：[1, 2]', p.X(-0.36), p.H - 5, { base: 'bottom', size: 11, color: c.muted });
              p.labelPx('第 20 块：[2¹⁹, 2²⁰]', p.X(NB - 0.64), p.H - 5, { base: 'bottom', align: 'right', size: 11, color: c.muted });
              p.labelPx('每一块的面积', 10, 14, { size: 11.5, color: c.ink2 });
            },
          });
          bars.wrap.style.display = 'none';
          const sp = W.slider({
            label: '指数 $p$', min: 0.6, max: 3, step: 0.01, value: pw, fmt: v => U.fmt(v, 2, { fixed: true }),
            onInput: v => { pw = Math.abs(v - 1) < 0.025 ? 1 : Math.abs(v - 2) < 0.025 ? 2 : v; if (pw !== v) sp.value = pw; sync(); },
          });
          sp.style.display = 'none';
          F.controls.append(sp);
          F.setCaption('两条曲线都趋于 $0$，下面都是一块无限长的区域。哪一块的面积是有限的？');
          const ro = W.readouts(fig);
          const rq = W.readout('下一块 ÷ 这一块', { parent: ro });
          const rs = W.readout('前 20 块之和', { parent: ro, color: 'violet' });
          const rt = W.readout('全部加起来', { parent: ro, color: 'blue' });
          ro.style.display = 'none';

          function sync() {
            rq.set(U.fmt(Math.pow(2, 1 - pw), 4));
            rs.set(U.fmt(sumA(NB), 6));
            rt.set(pw > 1 + 1e-9 ? U.fmt(1 / (pw - 1), 4) : '∞');
            let hm = 0;
            for (let k = 0; k < NB; k++) hm = Math.max(hm, blockA(k));
            bars.setView(-0.9, NB - 0.1, -hm * 0.24, hm * 1.3);
            top.request();
            F.setCaption(isOne() ? '$p=1$：每一块都是 $\\ln2\\approx0.693$，块块一样大——加起来没有尽头。'
              : pw > 1 ? '$p>1$：每一块是上一块的 $2^{1-p}$ 倍，越来越小，加起来是 $\\frac1{p-1}$。'
                : '$p<1$：每一块比上一块还大，面积当然是无穷大。');
          }
          function solved() {
            if (mode !== 'guess') return;
            mode = 'blocks';
            titleEl.innerHTML = U.md('每翻一倍，切一块');
            F.extra.innerHTML = '';
            W.legend(F.extra, [['blue', '$y=x^{-p}$'], ['gold', '分点 $1,2,4,8,\\dots$']]);
            sp.style.display = ''; bars.wrap.style.display = ''; ro.style.display = '';
            sync();
            requestAnimationFrame(() => Book.fitFigs());
            ctx.award('i6-p');
            const tmp = el('div');
            U.paras(tmp, [
              '为什么差这么多？右图把 $[1,\\infty)$ **每翻一倍切一块**：$[1,2]$、$[2,4]$、$[4,8]$……',
              '对 $\\frac1x$，**每一块的面积都是 $\\ln2\\approx0.693$**——第四章说过，横向拉长 $2$ 倍、纵向压扁 $2$ 倍，双曲线下的面积不变。无穷多块一样大的面积，加起来是无穷大。',
              '对 $\\frac1{x^2}$，每一块只有上一块的一半：$\\frac12+\\frac14+\\frac18+\\cdots=1$，正是卷一第一章那个"一半，再一半"的级数。',
            ]);
            tmp.appendChild(W.keybox(null, {
              title: 'p 积分', tex: '\\int_1^{\\infty}\\cf{\\frac{dx}{x^{p}}}=\\frac{1}{p-1}\\qquad(p>1)',
              note: '$p\\le1$ 时发散。每翻一倍，下一块是上一块的 $2^{1-p}$ 倍：这个比小于 $1$，才加得出有限的数。',
            }));
            U.paras(tmp, ['拖动 $p$ 试试：$p$ 越靠近 $1$，面积越大（$p=1.1$ 时是 $10$，$p=1.01$ 时是 $100$）；可只要 $p>1$，它就是有限的。一到 $p=1$，就变成了无穷大。']);
            tmp.appendChild(W.quiz(null, {
              q: '$p=1$ 时，从 $1$ 到 $b$ 的面积是 $\\ln b$。要让面积达到 $10$，$b$ 大约要多大？',
              options: ['约 $100$', '约 $2200$', '约 $22000$', '约 $10^{10}$'],
              answer: 2,
              explain: '$\\ln b=10$，$b=\\e^{10}\\approx22026$：每翻一倍才多 $0.693$，要翻 $14$ 倍多。',
              wrongExplain: '是**约 22000**：$\\ln b=10$，$b=\\e^{10}\\approx22026$。每翻一倍才多 $0.693$，要翻 $14$ 倍多。',
              onResult: () => {
                const more = el('div');
                U.paras(more, ['想让面积达到 $100$，$b$ 得有 $\\e^{100}\\approx2.7\\times10^{43}$——要是 $x$ 以米计，这远远超出了可观测宇宙（直径约 $8.8\\times10^{26}$ 米）。可只要 $b$ 继续走，面积就继续涨：**没有上限**。']);
                const els2 = Array.from(more.children);
                if (!ctx.more(els2)) els2.forEach(e => after.appendChild(e));
              },
            }));
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
          }
        },
      },

      /* ================= 4 讲解：指数的尾巴 ================= */
      {
        id: 'exp', kind: 'lesson', title: '指数的尾巴',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '终极问题要的是钟形曲线 $\\e^{-x^2}$ 下的面积。动手去算它之前（第七章），得先弄清一件事：**这块面积是有限的吗？**要是无穷大，它就不可能是任何概率。可 $\\e^{-x^2}$ 没有初等原函数（第四章），没法像 $\\frac1{x^2}$ 那样先算出 $\\int_0^b$ 再取极限。' });
          U.paras(text, [
            '办法是找一个算得动的"参照物"：$\\e^{-x}$。它的原函数是 $-\\e^{-x}$，所以',
            '$$\\int_0^{\\cx{b}}\\e^{-x}dx=1-\\e^{-\\cx{b}}\\ \\xrightarrow{\\ b\\to\\infty\\ }\\ 1.$$',
            '指数函数的尾巴是有限的：$\\int_0^\\infty\\e^{-x}dx=1$。',
            '再比一比两条曲线：$x\\ge1$ 时 $x^2\\ge x$，所以 $\\e^{-x^2}\\le\\e^{-x}$。钟形曲线的尾巴，整条躲在指数曲线的**下面**。',
          ]);
          chain(text, [
            '在 $[0,1]$ 上，$\\e^{-x^2}\\le1$：这一段的面积不超过边长为 $1$ 的正方形，$\\int_0^1\\e^{-x^2}dx\\le1$。',
            '在 $[1,b]$ 上，$\\e^{-x^2}\\le\\e^{-x}$：面积不超过指数的尾巴，$\\int_1^b\\e^{-x^2}dx\\le\\int_1^\\infty\\e^{-x}dx=\\frac1{\\e}$。',
            '所以不管 $b$ 多大，$\\int_0^b\\e^{-x^2}dx\\le1+\\frac1{\\e}\\approx1.368$：钟形曲线下的面积被关在一个"笼子"里。',
            '$b$ 增大时，这块面积只增不减，又永远冲不出笼子，只能停在某个不超过 $1.368$ 的数上。所以 $\\int_0^\\infty\\e^{-x^2}dx$ **收敛**。',
          ]);
          W.keybox(text, {
            title: '比较', tex: '0\\le\\cf{f(x)}\\le g(x),\\ \\ \\int_a^{\\infty}g\\ \\text{收敛}\\ \\Longrightarrow\\ \\int_a^{\\infty}\\cf{f}\\ \\text{收敛}',
            note: '反过来，若 $f\\ge g\\ge0$ 而 $\\int_a^\\infty g$ 发散，$\\int_a^\\infty f$ 也发散。',
          });
          U.paras(text, [
            '右图的读数显示，半边钟形下的面积停在 $0.886227\\ldots$。它到底是个什么数？第七章揭晓。',
            '切换到"对数纵轴"看两条尾巴：指数的尾巴是一条直线，钟形的尾巴却一头扎了下去——它细得多。',
          ]);

          const bell = V2.bell, ex = x => Math.exp(-x), L10 = Math.LOG10E;
          const LIN = [-0.28, 4.3, -0.1, 1.2], LOG = [-0.28, 4.6, -9.4, 0.8];
          let b = 1.6, logY = false;
          const F = W.figure(fig, { title: '钟形曲线关在笼子里', legend: [['blue', '$\\e^{-x^2}$'], ['ink', '$\\e^{-x}$', 'dash'], ['violet', '面积']] });
          const p = new Plot(F.body, {
            xmin: LIN[0], xmax: LIN[1], ymin: LIN[2], ymax: LIN[3], height: 300, ylabel: '',
            yfmt: y => (logY ? '10' + sup(Math.round(y)) : U.fmt(y, 4)),
            draw(p) {
              const c = C();
              if (!logY) {
                const cage = [[0, 0], [0, 1], [1, 1]];
                for (let i = 0; i <= 60; i++) { const x = 1 + (LIN[1] + 0.3 - 1) * i / 60; cage.push([x, ex(x)]); }
                cage.push([LIN[1] + 0.3, 0]);
                p.poly(cage, { fill: Theme.a('ink2', .07), color: Theme.a('ink2', .45), width: 1.1, dash: [4, 4] });
                p.shade(bell, 0, b, { fill: Theme.a('blue', .3) });
                p.fn(ex, { color: Theme.a('ink2', .9), width: 1.8, dash: [6, 5], from: 0 });
                p.fn(bell, { color: c.blue, width: 2.6, from: 0 });
                p.seg(b, 0, b, bell(b) + 0.1, { color: c.accent, width: 1.8 });
                p.tex('lb', '\\cf{\\e^{-x^2}}', 0.62, bell(0.62), { dx: 8, dy: -4, ax: 0, ay: 1, size: 16 });
                p.tex('le', '\\e^{-x}', 2.15, ex(2.15), { dx: 4, dy: -6, ax: 0, ay: 1, size: 15, color: 'ink2' });
                p.label('笼子：面积 1 + 1/e', 2.95, 0.5, { align: 'center', size: 12, color: c.ink2, bg: true });
                if (b > 0.5) p.tex('la', '\\cv{' + U.fmt(V2.bellArea(0, b), 4) + '}', Math.min(b, 1.1) / 2, 0.3, { size: 14 });
              } else {
                p.fn(x => -x * L10, { color: Theme.a('ink2', .9), width: 1.8, dash: [6, 5], from: 0 });
                p.fn(x => -x * x * L10, { color: c.blue, width: 2.6, from: 0 });
                p.vline(b, { color: c.accent, width: 1.4, dash: [] });
                p.tex('lb', '\\cf{\\e^{-x^2}}', 2.3, -2.3 * 2.3 * L10, { dx: 12, ax: 0, size: 16 });
                p.tex('le', '\\e^{-x}', 3.6, -3.6 * L10, { dy: -10, ay: 1, size: 15, color: 'ink2' });
                p.labelPx('纵轴：每格缩小 100 倍', p.W - 10, p.H - 14, { align: 'right', size: 11.5, color: c.muted, bg: true });
              }
            },
          });
          p.handle({ get: () => [b, logY ? -b * b * L10 : 0], set: x => { b = U.clamp(x, 0, 4.2); sl.value = b; sync(); }, color: 'gold' });
          const seg = W.seg([{ label: '普通纵轴', value: false }, { label: '对数纵轴', value: true }], {
            value: logY, onChange: v => { logY = v; p.o.ystep = v ? 2 : null; p.setView(...(v ? LOG : LIN)); F.setCaption(v ? CAP_LOG : CAP_LIN); sync(); },
          });
          const sl = W.slider({ label: '$b$', min: 0, max: 4.2, step: 0.01, value: b, color: 'gold', onInput: v => { b = v; sync(); } });
          F.controls.append(seg, sl);
          const CAP_LIN = '虚线框是"笼子"：边长为 $1$ 的正方形，加上 $x\\ge1$ 时 $\\e^{-x}$ 下的尾巴。钟形曲线下的面积（蓝）怎么长，也出不了笼子。';
          const CAP_LOG = '对数纵轴：每往下一格，数值缩小 $100$ 倍。$\\e^{-x}$ 的尾巴是一条直线，$\\e^{-x^2}$ 越往右掉得越快。';
          F.setCaption(CAP_LIN);
          const ro = W.readouts(fig);
          const rA = W.readout('$\\int_0^b\\e^{-x^2}dx$', { parent: ro, color: 'violet' });
          const rC = W.readout('笼子 $1+\\frac1{\\e}$', { parent: ro });
          const rE = W.readout('尾巴 $\\int_b^\\infty\\e^{-x}dx$', { parent: ro });
          const rB = W.readout('尾巴 $\\int_b^\\infty\\e^{-x^2}dx$', { parent: ro, color: 'blue' });
          rC.set(U.fmt(1 + 1 / Math.E, 6));
          function sync() {
            rA.set(U.fmt(V2.bellArea(0, b), 8));
            rE.set(tiny(Math.exp(-b)));
            rB.set(tiny(V2.SQRTPI / 2 * (1 - V2.erf(b))));
            p.request();
          }
          sync();
        },
      },

      /* ================= 5 应用：逃逸速度 ================= */
      {
        id: 'escape', kind: 'world', tag: '航天', title: '逃离地球要做多少功',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const GM = 3.986e14, RE = 6.371e6;       // m³/s²，m
          const VESC = Math.sqrt(2 * GM / RE);      // m/s
          U.paras(text, [
            '要把一颗探测器送离地球、再也不回来，至少要对它做多少功？',
            '离地心 $r$ 处，地球对质量为 $m$ 的探测器的引力是 $\\cf{F(r)=\\frac{GMm}{r^2}}$：越远越弱，却永远不会变成 $0$。',
            '把探测器从地面（$r=R$）一直送到无穷远，要做的功是一个反常积分：',
            '$$W=\\int_R^{\\infty}\\cf{\\frac{GMm}{r^2}}\\,dr=\\lim_{\\cx{b}\\to\\infty}GMm\\Big(\\frac1R-\\frac1{\\cx{b}}\\Big)=\\frac{GMm}{R}.$$',
            '这就是 $\\int\\frac{dx}{x^2}$，只是多了几个常数：**有限**。拖动右图的探测器：飞到 $2R$ 时，已经做完一半的功；飞到月球（约 $60R$）时，做完了 $98\\%$。',
            '这份功全靠出发时的动能一次付清：$\\frac12mv^2=\\frac{GMm}{R}$，于是得到**逃逸速度**',
            '$$v=\\sqrt{\\frac{2GM}{R}}\\approx' + U.fmt(VESC / 1000, 2) + '\\ \\text{km/s}$$',
            '（$GM=3.986\\times10^{14}\\ \\mathrm{m^3/s^2}$，地球半径 $R=6371$ km。）右图最后一个读数，是飞到距离 $r$ 所需的出发速度：到月球那么远只要 $' + U.fmt(VESC * Math.sqrt(1 - 1 / 60.3) / 1000, 2) + '$ km/s，再快一点点，就能飞向无穷远。',
          ]);
          W.callout(text, { kind: 'world', title: '假如引力按 1/r 衰减', text: '切换到"假如 $F\\propto\\frac1r$"：要做的功变成 $\\int_R^\\infty\\frac{dr}{r}$，发散。那样的话，无论出发时多快，探测器迟早都会被拉回来。引力恰好是平方反比，飞离地球才成为可能。' });
          W.callout(text, { kind: 'note', title: '理想与现实', text: '$11.2$ km/s 是不计空气阻力、出发时一次给足速度的理想情形。真实的火箭一路加速，还要克服大气阻力，但"一共要付的功"仍是这个反常积分。' });

          const XM = 11.6;
          let r = 2, law = 2;
          const force = x => (law === 2 ? 1 / (x * x) : 1 / x);
          const F = W.figure(fig, { title: '引力 $F(r)$ 与已经做的功', legend: [['blue', '$F(r)$ 与功'], ['accent', '还没做的功'], ['gold', '探测器']] });
          const p = new Plot(F.body, {
            xmin: -1.25, xmax: XM, ymin: -0.1, ymax: 1.22, height: 280, xstep: 1, yaxis: false, xlabel: 'r / R', ylabel: '',
            xfmt: x => (x >= 1 ? String(x) : ''),
            draw(p) {
              const c = C();
              // 地球（按像素画成正圆）
              p.px(g => {
                const cx = p.X(0), cy = p.Y(0), rr = p.sx(1);
                g.beginPath(); g.arc(cx, cy, rr, Math.PI, 2 * Math.PI); g.closePath();
                g.fillStyle = Theme.a('ink2', .16); g.fill();
                g.lineWidth = 1.2; g.strokeStyle = Theme.a('ink2', .45); g.stroke();
              });
              p.labelPx('地球', p.X(0), p.Y(0) - p.sx(1) * 0.42, { align: 'center', size: 11.5, color: c.muted });
              p.shade(force, 1, Math.min(r, XM + 0.3), { fill: Theme.a('blue', .28) });
              if (r < XM) p.shade(force, r, XM + 0.3, { fill: Theme.a('accent', .12) });
              p.fn(force, { color: c.blue, from: 1 });
              if (r <= XM) p.seg(r, 0, r, force(r) + 0.12, { color: c.accent, width: 1.8 });
              else p.labelPx('r = ' + U.fmt(r, 1) + 'R →', p.W - 10, p.Y(0.34), { align: 'right', size: 12.5, color: c.gold, bg: true });
              p.tex('lF', law === 2 ? '\\cf{F\\propto\\frac{1}{r^2}}' : '\\text{假如 }\\cf{F\\propto\\frac{1}{r}}', 3.3, force(3.3), { dx: 8, dy: -6, ax: 0, ay: 1, size: 15 });
            },
          });
          p.handle({ get: () => [Math.min(r, XM), 0], set: x => { r = U.clamp(x, 1, XM); sl.value = r; sync(); }, hidden: () => r > XM, color: 'gold' });
          const seg = W.seg([{ label: '真实：$F\\propto\\frac1{r^2}$', value: 2 }, { label: '假如 $F\\propto\\frac1r$', value: 1 }], { value: law, onChange: v => { law = v; sync(); } });
          const sl = W.slider({ label: '飞到 $r$', min: 1, max: 1000, log: true, value: r, color: 'gold', fmt: v => U.fmt(v, v < 10 ? 2 : v < 100 ? 1 : 0) + ' R', onInput: v => { r = v; sync(); } });
          F.controls.append(seg, sl);
          F.setCaption('金点是探测器（可以拖动，滑块能把它送得更远）。蓝色面积是已经做的功，朱色是还没做的。');
          const ro = W.readouts(fig);
          const rR = W.readout('距离 $r$', { parent: ro, color: 'gold' });
          const rW = W.readout('已做的功 / 全部', { parent: ro, color: 'violet' });
          const rV = W.readout('需要的出发速度', { parent: ro });
          function sync() {
            const km = r * 6371;
            rR.set(U.fmt(r, r < 10 ? 2 : r < 100 ? 1 : 0) + ' R · ' + (km >= 1e4 ? U.fmt(km / 1e4, 1) + ' 万 km' : U.fmt(km, 0) + ' km'));
            if (law === 2) {
              rW.setLabel('已做的功 / 全部');
              rW.set(U.fmt((1 - 1 / r) * 100, 2) + ' %');
              rV.set(U.fmt(VESC * Math.sqrt(1 - 1 / r) / 1000, 2) + ' km/s');
            } else {
              rW.setLabel('已做的功（单位 $GMm/R$）');
              rW.set(U.fmt(Math.log(r), 3) + '　全部：∞');
              rV.set(U.fmt(VESC * Math.sqrt(Math.log(r)) / 1000, 2) + ' km/s');
            }
            p.request();
          }
          sync();
        },
      },

      /* ================= 6 应用：放射性的总量 ================= */
      {
        id: 'dose', kind: 'world', tag: '核医学', title: '放射性的总量',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '做骨扫描、心肌灌注显像时，医生会给病人注射微量的放射性药物，用得最多的是**锝-99m**：它放出的伽马射线被体外的相机接收，拍出器官的影像。全世界每年有数千万人次的检查用到它。',
            '锝-99m 的半衰期约 $6$ 小时：每过 $6$ 小时，**活度**（每秒衰变的次数）就减半：',
            '$$\\cf{A(t)=A_0\\,\\e^{-\\lambda t}},\\qquad \\lambda=\\frac{\\ln2}{T_{1/2}}.$$',
            '活度永远不会真正变成 $0$。那病人体内**一共**发生多少次衰变？这是活度曲线下、从 $0$ 一直到 $\\infty$ 的面积：',
            '$$\\cv{N}=\\int_0^{\\infty}A_0\\e^{-\\lambda t}\\,dt=\\frac{A_0}{\\lambda}=\\frac{A_0\\,T_{1/2}}{\\ln2}.$$',
            '（$\\int_0^\\infty\\e^{-\\lambda t}dt=\\frac1\\lambda$：就是"指数的尾巴"那一幕的 $\\int_0^\\infty\\e^{-x}dx=1$，换元 $x=\\lambda t$。）',
            '第一个半衰期衰变掉一半，第二个再衰变掉剩下的一半……$\\frac12+\\frac14+\\frac18+\\cdots=1$：尾巴无穷长，总数却有限。',
          ]);
          W.callout(text, { kind: 'world', title: '为什么是 6 小时', text: '6 小时足够注射、等药物分布到位、再拍片；两天后只剩 $2^{-8}\\approx0.4\\%$。起始活度相同时，总衰变数和半衰期**成正比**：拖动滑块换一个半衰期长的同位素，面积会大得多。（实际受到的剂量，还和药物排出体外的快慢、射线的种类有关。）' });
          W.callout(text, { kind: 'note', title: '一个朴素的事实', text: '活度 $A=\\lambda N$（$N$ 是还没衰变的原子数），所以总衰变数 $\\frac{A_0}{\\lambda}$ 恰好就是一开始的原子数 $N_0$：每个原子最终都会衰变一次。' });

          const A0 = 740;                           // MBq，示意
          const TM = 48;
          let T = 6.0, t = 12, anim = null;
          const act = x => Math.pow(0.5, x / T);
          const cum = x => 1 - Math.pow(0.5, x / T);
          const F = W.figure(fig, { title: '活度与已经发生的衰变', legend: [['blue', '活度 $A(t)/A_0$'], ['violet', '已衰变的比例'], ['gold', '每个半衰期']] });
          const p = new Plot(F.body, {
            xmin: -2.4, xmax: TM + 1.6, ymin: -0.1, ymax: 1.2, height: 280, xstep: 6, ystep: 0.25, xlabel: 't / h', ylabel: '',
            draw(p) {
              const c = C();
              p.hline(1, { color: Theme.a('violet', .5), dash: [5, 5], width: 1.1 });
              p.shade(act, 0, t, { fill: Theme.a('blue', .26) });
              p.fn(act, { color: c.blue, from: 0 });
              p.fn(cum, { color: Theme.a('violet', .3), from: t, width: 1.3, dash: [3, 4] });
              p.fn(cum, { color: c.violet, from: 0, to: t, width: 2.4 });
              const FR = ['½', '¼', '⅛', '1/16'];
              for (let k = 1; k <= 4 && k * T <= TM; k++) {
                p.dot(k * T, Math.pow(0.5, k), { color: c.gold, r: 3.2 });
                if (p.sx(T) > 30 || k === 1) p.label(FR[k - 1], k * T, Math.pow(0.5, k), { dx: 7, dy: -10, size: 11.5, color: c.gold });
              }
              p.seg(t, 0, t, 1.08, { color: c.accent, width: 1.6 });
              p.dot(t, cum(t), { color: c.violet, r: 4.5 });
              p.labelPx('全部衰变 = N₀', p.W - 10, p.Y(1) - 10, { align: 'right', size: 11.5, color: c.violet });
            },
          });
          p.handle({ get: () => [t, 0], set: x => { stop(); t = U.clamp(x, 0, TM); sync(); }, color: 'gold' });
          const play = W.playBtn(on => {
            if (on) {
              if (t >= TM - 0.01) t = 0;
              const t0 = t;
              anim = U.tween(6000 * (TM - t0) / TM + 200, e => { t = t0 + (TM - t0) * e; sync(); }, () => { anim = null; play.playing = false; }, x => x);
            } else stop();
          }, { small: true, label: '放一遍' });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          const sT = W.slider({ label: '半衰期 $T_{1/2}$', min: 1, max: 24, step: 0.1, value: T, fmt: v => U.fmt(v, 1, { fixed: true }) + ' h', onInput: v => { T = v; sync(); } });
          F.controls.append(play, sT);
          F.setCaption('以注射 $740$ MBq（兆贝可：每秒 $7.4$ 亿次衰变）为例，数值是示意。金点标出每个半衰期，活度依次剩下 ½、¼、⅛……');
          const ro = W.readouts(fig);
          const rA = W.readout('活度 $A(t)$', { parent: ro, color: 'blue' });
          const rN = W.readout('到 $t$ 为止的衰变', { parent: ro, color: 'violet' });
          const rT = W.readout('总数 $\\frac{A_0T_{1/2}}{\\ln2}$', { parent: ro });
          function sync() {
            const Ntot = A0 * 1e6 * T * 3600 / LN2;
            rA.set(U.fmt(A0 * act(t), 1) + ' MBq');
            rN.set(sci(Ntot * cum(t), 2) + '（' + U.fmt(cum(t) * 100, 1) + '%）');
            rT.set(sci(Ntot, 2) + ' 次');
            p.request();
          }
          sync();
        },
      },

      /* ================= 7 讲解：整座钟形山 ================= */
      {
        id: 'wholemountain', kind: 'lesson', title: '整座钟形山',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第五章用壳层法算过：钟形山 $z=\\e^{-(x^2+y^2)}$ 在半径 $R$ 以内的体积是 $\\pi(1-\\e^{-R^2})$。可这座山**没有山脚**——它向四面八方一直延伸，永远落不到地面。"整座山的体积"，只能用反常积分来定义。' });
          U.paras(text, [
            '把壳层一直剥到无穷远：',
            '$$\\cv{V}=\\int_0^{\\infty}2\\pi\\cx{r}\\,\\cf{\\e^{-r^2}}\\,d\\cx{r}=\\lim_{\\cx{R}\\to\\infty}\\pi\\big(1-\\e^{-\\cx{R}^2}\\big)=\\pi.$$',
            '$\\e^{-R^2}$ 衰减得极快：$R=3$ 时只剩约万分之一，$R=4$ 时约千万分之一。按右图的"推向无穷"，看读数一位一位地停下来：',
          ]);
          const tb = W.table(text, ['$R$', '$V(R)=\\pi(1-\\e^{-R^2})$', '$\\pi-V(R)$']);
          tb.rows([1, 2, 3, 4].map(R => [String(R), U.fmt(Math.PI * (1 - Math.exp(-R * R)), 9, { fixed: true }), tiny(Math.PI * Math.exp(-R * R))]));
          tb.el.style.margin = '0 0 1.3em';
          W.keybox(text, {
            title: '整座钟形山', tex: '\\cv{V}=\\int_0^{\\infty}2\\pi \\cx{r}\\,\\cf{\\e^{-r^2}}\\,d\\cx{r}=\\pi',
            note: '终极问题的拼图 ∞：一座无限延伸的山，体积恰好是 $\\pi$。',
          });
          U.paras(text, ['留意被积函数里那个 $r$：壳越往外越宽，周长 $2\\pi r$ 一直在长；可高度 $\\e^{-r^2}$ 掉得快得多，乘起来照样迅速趋于 $0$。']);
          W.callout(text, { kind: 'key', title: '回到终极问题', text: '这座山，就是钟形曲线 $\\e^{-x^2}$ 绕竖直轴转出来的。下一章换一种切法：沿 $y$ 方向一片一片地切，同一个体积会写成 $\\big(\\int_{-\\infty}^{\\infty}\\e^{-x^2}dx\\big)^2$。它等于 $\\pi$，所以钟形曲线下的面积就是 $\\sqrt\\pi$。' });

          const h = V2.bell, RV = 2.4;              // 三维图画到半径 2.4（再往外几乎贴地）
          const sh = r => 2 * Math.PI * r * Math.exp(-r * r);
          let R = 1, yaw = -0.6, anim = null;
          const F = W.figure(fig, { title: '剥壳，一直剥到无穷远', legend: [['blue', '钟形山 · $2\\pi r\\,\\e^{-r^2}$'], ['accent', '最外一层壳'], ['violet', '$V(R)$']] });
          const top = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 250, cursor: 'grab',
            draw(p) {
              const c = C(), sc = Math.min(p.W / (2 * RV + 0.7), p.H / 2.2);
              const cam = V2.cam({ yaw, pitch: 0.5, scale: sc, cx: p.W / 2, cy: p.H * 0.5 + 0.18 * sc });
              const ref = q => cam.P(0, 0, q[2])[2];
              stroke3(p, cam, circleZ(RV, 0), Theme.a('ink2', .5), 1, .6, 1, ref);
              V2.revolveZ(p, cam, h, RV, { rings: 9, spokes: 24, color: c.blue, alpha: .2, back: .5 });
              const Re = Math.min(R, RV);
              if (Re > 0.04) V2.revolveZ(p, cam, h, Re, { rings: U.clamp(Math.round(Re * 4), 2, 10), spokes: 24, color: c.blue, alpha: .9 });
              if (R <= RV) {
                const z = h(R);
                stroke3(p, cam, circleZ(R, z), c.accent, 1, .35, 2, ref);
                stroke3(p, cam, circleZ(R, 0), c.accent, .55, .35, 1.2, ref);
                for (let k = 0; k < 16; k++) {
                  const th = k / 16 * Math.PI * 2, a = [R * Math.cos(th), R * Math.sin(th), 0], b2 = [a[0], a[1], z];
                  const front = cam.P(a[0], a[1], 0)[2] >= cam.P(0, 0, 0)[2];
                  V2.line3(p, cam, [a, b2], { color: c.accent, width: 1, alpha: front ? .7 : .25, glow: false });
                }
              } else {
                p.labelPx('R = ' + U.fmt(R, 2) + '：最外一层壳已在画面之外', p.W - 10, p.H - 14, { align: 'right', size: 11.5, color: c.accent, bg: true });
              }
            },
          });
          spin(top, () => yaw, v => { yaw = v; });
          const bot = new Plot(F.body, {
            xmin: -0.18, xmax: 3.45, ymin: -0.28, ymax: 3.1, height: 150, xlabel: 'r', ylabel: '',
            draw(p) {
              const c = C(), e = Math.min(R, 3.45);
              p.shade(sh, 0, e, { fill: Theme.a('blue', .28) });
              if (R < 3.45) p.shade(sh, R, 3.45, { fill: Theme.a('accent', .14) });
              p.fn(sh, { color: c.blue, from: 0 });
              if (R <= 3.4) p.seg(R, 0, R, sh(R) + 0.3, { color: c.accent, width: 1.6 });
              const xm = Math.min(R, 1.6) * 0.55;
              if (R > 0.35) p.tex('lv', '\\cv{V(R)}', xm, sh(xm) * 0.42, { size: 14 });
              p.tex('lf', '\\cf{2\\pi r\\,\\e^{-r^2}}', 1.15, sh(1.15), { dx: 10, dy: -4, ax: 0, ay: 1, size: 14 });
            },
          });
          bot.handle({ get: () => [Math.min(R, 3.4), 0], set: x => { stop(); R = U.clamp(x, 0.05, 3.4); sync(); }, color: 'gold' });
          const sR = W.slider({ label: '半径 $R$', min: 0.05, max: 5, step: 0.01, value: R, color: 'gold', onInput: v => { stop(); R = v; sync(); } });
          const go = W.btn('推向无穷', () => {
            stop();
            const R0 = R >= 4.95 ? 0.05 : R;
            anim = U.tween(5200 * (5 - R0) / 5 + 400, e => { R = R0 + (5 - R0) * e; sync(); }, () => { anim = null; }, U.sine);
          }, { small: true, icon: 'playbtn' });
          function stop() { if (anim) { anim.stop(); anim = null; } }
          F.controls.append(go, sR);
          F.setCaption('上：钟形山，朱色是半径 $R$ 处的那层壳（左右拖动可以转动）。下：壳层法的被积函数，蓝色面积就是 $V(R)$。');
          const ro = W.readouts(fig);
          const rR = W.readout('半径 $R$', { parent: ro, color: 'gold' });
          const rV = W.readout('体积 $V(R)$', { parent: ro, color: 'violet', big: true });
          const rG = W.readout('离 $\\pi$ 还差', { parent: ro, color: 'accent' });
          function sync() {
            sR.value = R;
            const V = Math.PI * (1 - Math.exp(-R * R));
            rR.set(U.fmt(R, 2, { fixed: true }));
            rV.set(V.toFixed(10));
            rG.set(tiny(Math.PI * Math.exp(-R * R)));
            top.request(); bot.request();
            if (R >= 4) ctx.award('i6-mountain');
          }
          sync();
        },
      },

      /* ================= 8 高观点：Γ 函数 ================= */
      {
        id: 'gamma', kind: 'deep', title: 'Γ 函数：阶乘的积分',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '$n!=1\\times2\\times\\cdots\\times n$ 只对正整数有意义。$\\big(\\frac12\\big)!$ 该是多少？18 世纪 20 年代末，数学家们在通信里讨论过这个问题：有没有一条**光滑的曲线**，恰好穿过所有的点 $(n,\\,n!)$？' });
          U.paras(text, [
            '1729 年前后，年轻的欧拉找到了答案：阶乘可以写成一个积分。换成今天常用的写法，它是一个反常积分：',
            '$$n!=\\int_0^{\\infty}\\cf{x^n\\,\\e^{-x}}\\,dx.$$',
            '为什么？用第四章的分部积分，把 $x^n$ 降一次幂：',
          ]);
          chain(text, [
            '$\\int_0^b x^n\\e^{-x}dx=\\Big[-x^n\\e^{-x}\\Big]_0^b+n\\int_0^b x^{n-1}\\e^{-x}dx$。',
            '$b\\to\\infty$ 时 $b^n\\e^{-b}\\to0$（指数跑得比任何幂都快），边界项消失：$\\int_0^\\infty x^n\\e^{-x}dx=n\\int_0^\\infty x^{n-1}\\e^{-x}dx$。',
            '一路降到底：$=n(n-1)\\cdots1\\cdot\\int_0^\\infty\\e^{-x}dx=n!$。最后那个积分，就是"指数的尾巴" $1$。',
          ]);
          U.paras(text, ['这个积分对**非整数**也有意义。19 世纪初，勒让德把它平移一位，记作 $\\Gamma$：']);
          W.keybox(text, {
            title: 'Γ 函数', tex: '\\cv{\\Gamma(s)}=\\int_0^{\\infty}\\cf{x^{s-1}\\e^{-x}}\\,dx,\\qquad \\Gamma(n)=(n-1)!',
            note: '拖动 $s$：被积函数鼓成一座小山，山下的面积就是 $\\Gamma(s)$；$s$ 取整数时，面积恰好是 $(s-1)!$。',
          });
          W.callout(text, { kind: 'note', title: '另一种"反常"', text: '$s<1$ 时，被积函数在 $x=0$ 处冲到无穷高。这也是反常积分：先从 $a$ 积起，再让 $a\\to0$。就像 $\\int_0^1\\frac{dx}{\\sqrt x}=2$，高度无穷，面积却有限。' });
          U.paras(text, [
            '最特别的是 $s=\\frac12$：$\\Gamma\\big(\\frac12\\big)=\\int_0^\\infty\\frac{\\e^{-x}}{\\sqrt x}dx$。换元 $x=t^2$，它变成 $2\\int_0^\\infty\\e^{-t^2}dt$——又是钟形曲线！',
            '它的值是 $\\sqrt\\pi\\approx1.7725$，第七章会明白为什么。换句话说，$\\big(-\\frac12\\big)!=\\sqrt\\pi$，而 $\\big(\\frac12\\big)!=\\frac{\\sqrt\\pi}2\\approx0.8862$——正是"指数的尾巴"那一幕里，半边钟形下的面积。',
          ]);
          W.callout(text, { kind: 'deep', title: '无处不在的 Γ', text: '$n$ 维空间里半径为 $1$ 的球，体积是 $\\dfrac{\\pi^{n/2}}{\\Gamma(\\frac n2+1)}$：$n=2$ 时是 $\\pi$，$n=3$ 时是 $\\frac43\\pi$。统计学里 $t$ 分布、$\\chi^2$ 分布的公式里，也都有 $\\Gamma$。' });

          const FACT = [1, 1, 2, 6, 24, 120];
          let s = 3;
          const gi = x => Math.pow(x, s - 1) * Math.exp(-x);
          const xmaxOf = () => 4 + 2.2 * s;
          const ymaxOf = () => (s <= 1 ? 1.35 : Math.max(1.3 * Math.pow((s - 1) / Math.E, s - 1), 0.8));
          const F = W.figure(fig, { title: '$\\Gamma(s)$：一座小山下的面积', legend: [['blue', '$x^{s-1}\\e^{-x}$'], ['violet', '$\\Gamma(s)$'], ['ink', '阶乘', 'dot']] });
          const top = new Plot(F.body, {
            xmin: -0.3, xmax: xmaxOf(), ymin: -0.07 * ymaxOf(), ymax: ymaxOf(), height: 210, ylabel: '',
            draw(p) {
              const c = C(), cap = p.v.ymax * 1.6, fc = x => Math.min(gi(x), cap);
              p.shade(fc, 1e-4, p.v.xmax, { fill: Theme.a('blue', .28) });
              p.fn(gi, { color: c.blue, from: 1e-4 });
              const xc = s > 1.6 ? s - 1 : 1.1;
              p.tex('lg', '\\cv{\\Gamma(s)}', xc, gi(xc) * 0.42, { size: 15 });
              p.tex('lf', '\\cf{x^{s-1}\\e^{-x}}', xc + Math.max(1.2, Math.sqrt(s) * 1.4), gi(xc + Math.max(1.2, Math.sqrt(s) * 1.4)), { dx: 10, dy: -6, ax: 0, ay: 1, size: 14 });
            },
          });
          const bot = new Plot(F.body, {
            xmin: 0, xmax: 6.5, ymin: -0.45, ymax: 2.45, height: 160, xstep: 1, ystep: 1, yaxis: false, xlabel: 's', ylabel: '',
            yfmt: y => String(Math.round(Math.pow(10, y))),
            draw(p) {
              const c = C(), lg = x => Math.log10(V2.gamma(x));
              p.fn(lg, { color: c.violet, from: 0.22, width: 2.2 });
              FACT.forEach((v, i) => {
                p.dot(i + 1, Math.log10(v), { color: c.ink, r: 3.4 });
                p.label(i + '!', i + 1, Math.log10(v), { dy: -13, dx: i < 2 ? -2 : -8, align: 'center', size: 11, color: c.ink2 });
              });
              p.seg(s, p.v.ymin, s, lg(s), { color: Theme.a('accent', .6), width: 1.2, dash: [3, 3] });
              p.dot(s, lg(s), { color: c.violet, r: 5 });
              p.labelPx('纵轴：对数刻度', p.X(1.6), 14, { size: 11, color: c.muted });
            },
          });
          const ss = W.slider({
            label: '$s$', min: 0.5, max: 6, step: 0.01, value: s, color: 'gold', fmt: v => U.fmt(v, 2, { fixed: true }),
            onInput: v => { const n = Math.round(v * 2) / 2; s = Math.abs(v - n) < 0.035 ? n : v; if (s !== v) ss.value = s; sync(); },
            onChange: () => ctx.award('i6-gamma'),
          });
          F.controls.append(ss);
          F.setCaption('上：被积函数 $x^{s-1}\\e^{-x}$，蓝色面积是 $\\Gamma(s)$。下：$\\Gamma(s)$ 的图像，白点是 $0!,1!,2!,\\dots$——一条光滑的曲线穿过了所有的阶乘。');
          const ro = W.readouts(fig);
          const rG = W.readout('面积 $\\Gamma(s)$', { parent: ro, color: 'violet', big: true });
          const rF = W.readout('$(s-1)!$', { parent: ro });
          const rH = W.readout('$\\Gamma(s)\\div\\sqrt\\pi$', { parent: ro });
          function sync() {
            top.setView(-0.3, xmaxOf(), -0.07 * ymaxOf(), ymaxOf());
            const gv = V2.gamma(s), n = Math.round(s), half = Math.abs(2 * s - Math.round(2 * s)) < 1e-9;
            rG.set(U.fmt(gv, 6));
            rF.set(Math.abs(s - n) < 1e-9 ? (n - 1) + '! = ' + FACT[n - 1] : '—（不是整数）');
            rH.set(half && Math.abs(s - n) > 1e-9 ? U.fmt(gv / V2.SQRTPI, 6) : '—');
            bot.request();
          }
          sync();
        },
      },

      /* ================= 9 挑战：收敛还是发散 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '收敛还是发散', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '右边有六个反常积分。判断每一个是**收敛**（面积是一个有限的数），还是**发散**。',
            '可以用的工具：直接算出 $\\int_a^b$ 再取极限；或者看尾巴，和 $\\frac1{x^p}$、$\\e^{-x}$ 比一比。答完一题，右图会把 $b$ 推向无穷，让你亲眼看看面积的去向。',
          ]);
          L.ul(text, ['六题全对 —— ✦✦✦', '对四到五题 —— ✦✦', '其余 —— ✦']);
          W.callout(text, { kind: 'think', title: '诀窍', text: '只看尾巴：$x$ 很大时，被积函数像谁？' });
          const after = el('div');
          text.appendChild(after);

          const QS = [
            { tex: '\\int_1^{\\infty}\\frac{dx}{x^3}', conv: true, lim: 0.5, a: 1, f: x => 1 / (x * x * x), A: b => 0.5 - 0.5 / (b * b),
              xr: [0.4, 8.5, -0.1, 1.15], log: true, u: [0, 5], ar: [-0.06, 0.62],
              why: '$p=3>1$：$\\int_1^b x^{-3}dx=\\frac12-\\frac1{2b^2}\\to\\frac12$。' },
            { tex: '\\int_1^{\\infty}\\frac{dx}{\\sqrt x}', conv: false, a: 1, f: x => 1 / Math.sqrt(x), A: b => 2 * Math.sqrt(b) - 2,
              xr: [0.4, 8.5, -0.1, 1.15], log: true, u: [0, 4], ar: [-8, 210],
              why: '$p=\\frac12\\le1$：$\\int_1^b x^{-1/2}dx=2\\sqrt b-2$，没有上限。' },
            { tex: '\\int_0^{\\infty}\\e^{-x/2}\\,dx', conv: true, lim: 2, a: 0, f: x => Math.exp(-x / 2), A: b => 2 - 2 * Math.exp(-b / 2),
              xr: [-0.4, 9.5, -0.1, 1.15], log: true, u: [-1, 3], ar: [-0.1, 2.3],
              why: '指数的尾巴：$\\int_0^b\\e^{-x/2}dx=2-2\\e^{-b/2}\\to2$。' },
            { tex: '\\int_0^{\\infty}\\frac{dx}{1+x^2}', conv: true, lim: Math.PI / 2, a: 0, f: x => 1 / (1 + x * x), A: b => Math.atan(b),
              xr: [-0.4, 8.5, -0.1, 1.15], log: true, u: [-1, 4], ar: [-0.1, 1.8],
              why: '卷一第六章：$(\\arctan x)\'=\\frac1{1+x^2}$，所以 $\\int_0^b\\frac{dx}{1+x^2}=\\arctan b\\to\\frac\\pi2$。它的尾巴像 $\\frac1{x^2}$，当然收敛。' },
            { tex: '\\int_1^{\\infty}\\frac{x\\,dx}{1+x^2}', conv: false, a: 1, f: x => x / (1 + x * x), A: b => 0.5 * Math.log((1 + b * b) / 2),
              xr: [0.4, 9.5, -0.05, 0.6], log: true, u: [0, 6], ar: [-0.5, 14.5],
              why: '$x$ 很大时 $\\frac{x}{1+x^2}\\approx\\frac1x$。换元 $u=1+x^2$（第四章）：$\\int_1^b=\\frac12\\ln\\frac{1+b^2}2$，跟着 $\\ln b$ 慢慢涨到无穷。' },
            { tex: '\\int_0^{\\infty}\\sin x\\,dx', conv: false, a: 0, f: Math.sin, A: b => 1 - Math.cos(b),
              xr: [-0.4, 13, -1.25, 1.25], log: false, u: [0, 40], ar: [-0.25, 2.45],
              why: '$\\int_0^b\\sin x\\,dx=1-\\cos b$，在 $0$ 和 $2$ 之间来回摆，**没有极限**。发散不一定是涨到无穷大，也可能是定不下来。' },
          ];
          let qi = 0, b = 1, answered = false, right = 0, anim = null, lastResult = null;

          const F = W.figure(fig, { title: '', legend: [['blue', '$f$ 与面积'], ['violet', '$A(b)=\\int_a^b f$']] });
          const head = F.head.querySelector('.fig-title');
          const qline = el('div', { style: { padding: '8px 16px 2px', textAlign: 'center', fontSize: '19px', color: 'var(--ink)' } });
          F.body.appendChild(qline);
          const Q = () => QS[qi];
          const top = new Plot(F.body, {
            xmin: 0.4, xmax: 8.5, ymin: -0.1, ymax: 1.15, height: 180, ylabel: '',
            draw(p) {
              const c = C(), q = Q();
              if (answered) {
                const e = Math.min(b, p.v.xmax);
                if (e > q.a) {
                  p.shade(x => Math.max(q.f(x), 0), q.a, e, { fill: Theme.a('blue', .28) });
                  p.shade(x => Math.min(q.f(x), 0), q.a, e, { fill: Theme.a('accent', .26) });
                }
                if (b <= p.v.xmax) p.seg(b, 0, b, q.f(b), { color: c.accent, width: 1.6 });
                else p.labelPx('b = ' + big(b) + ' →', p.W - 10, 14, { align: 'right', size: 12, color: c.gold, bg: true });
              }
              p.fn(q.f, { color: c.blue, from: q.a });
            },
          });
          const bot = new Plot(F.body, {
            xmin: -0.2, xmax: 5.2, ymin: -0.06, ymax: 0.62, height: 130, yaxis: false, xlabel: 'b', ylabel: '',
            draw(p) {
              const c = C(), q = Q();
              if (!answered) { p.labelPx('答完以后，这里画出 A(b)，看它往哪里去', p.W / 2, p.H / 2 - 8, { align: 'center', size: 12.5, color: c.muted }); return; }
              const Af = q.log ? (u => q.A(Math.pow(10, u))) : q.A;
              const from = q.log ? Math.log10(Math.max(q.a, 0.1)) : q.a;
              const to = q.log ? Math.log10(b) : b;
              if (q.conv) {
                p.hline(q.lim, { color: Theme.a('violet', .5), dash: [5, 5], width: 1.1 });
                p.labelPx(U.fmt(q.lim, 4), p.W - 8, p.Y(q.lim) - 9, { align: 'right', size: 11.5, color: c.violet, num: true });
              }
              p.fn(Af, { from, to, color: c.violet, width: 2.2, res: q.log ? 1.5 : 1 });
              p.dot(to, Af(to), { color: c.violet, r: 4 });
              p.labelPx('A(b) = ' + U.fmt(Af(to), 4), 10, 14, { size: 12, mono: true, color: c.violet, bg: true });
            },
          });
          const yes = W.btn('收敛', () => answer(true), { kind: 'primary', small: true });
          const no = W.btn('发散', () => answer(false), { kind: 'primary', small: true });
          const nextBtn = W.btn('下一题', () => { qi++; if (qi < QS.length) load(); else finish(); }, { small: true, icon: 'right' });
          const prog = el('span', { class: 'small muted', style: { marginLeft: 'auto', fontFamily: 'var(--mono)', letterSpacing: '.12em' } });
          F.controls.append(yes, no, nextBtn, prog);
          const res = QS.map(() => 0);           // 0 未答 1 对 2 错

          function paintProg() { prog.textContent = res.map((r, i) => (r === 1 ? '●' : r === 2 ? '✕' : i === qi ? '◌' : '○')).join(' '); }
          function load() {
            const q = Q();
            if (anim) { anim.stop(); anim = null; }
            answered = false; b = Math.max(q.a, 0.1);
            head.innerHTML = '第 ' + (qi + 1) + ' / ' + QS.length + ' 题';
            qline.innerHTML = U.tex(q.tex + '\\quad\\text{收敛还是发散？}', false);
            top.setView(...q.xr);
            if (q.log) { bot.o.xstep = 1; bot.o.xfmt = pow10; bot.setView(q.u[0] - 0.2, q.u[1] + 0.2, ...q.ar); }
            else { bot.o.xstep = null; bot.o.xfmt = null; bot.setView(q.u[0] - 0.5, q.u[1] + 0.5, ...q.ar); }
            yes.style.display = ''; no.style.display = ''; yes.disabled = no.disabled = false;
            nextBtn.style.display = 'none';
            F.setCaption('先判断，再看右图把 $b$ 推向无穷。');
            paintProg(); top.request(); bot.request();
          }
          function answer(conv) {
            if (answered) return;
            const q = Q(), ok = conv === q.conv;
            answered = true;
            res[qi] = ok ? 1 : 2;
            if (ok) right++;
            yes.style.display = 'none'; no.style.display = 'none';
            nextBtn.style.display = '';
            nextBtn.setLabel(qi < QS.length - 1 ? '下一题' : '查看结果', 'right');
            F.setCaption('<b class="' + (ok ? 'hl-green' : 'hl-accent') + '">' + (ok ? '正确' : '不对') + '</b>　' + (q.conv ? '收敛' : '发散') + '。' + q.why);
            paintProg();
            const lo = q.log ? Math.log10(Math.max(q.a, 0.1)) : q.a, hi = q.u[1];
            anim = U.tween(2800, e => { const v = lo + (hi - lo) * e; b = q.log ? Math.pow(10, v) : v; top.request(); bot.request(); }, () => { anim = null; }, U.sine);
          }
          function finish() {
            qi = QS.length - 1;
            const stars = right >= 6 ? 3 : right >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            nextBtn.style.display = 'none';
            if (lastResult) lastResult.remove();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('答对 **' + right + '** 题。' + (right >= 6 ? '收敛与发散，你一眼就看得出。' : '记住两把尺子：$\\frac1{x^p}$ 以 $p=1$ 为界；指数的尾巴，比任何 $\\frac1{x^p}$ 都细。')) }));
            r.appendChild(W.btn('再做一遍', () => { qi = 0; right = 0; res.fill(0); load(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
            lastResult = r;
            if (!ctx.more([r])) after.appendChild(r);
          }
          load();
        },
      },

      /* ================= 10 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：伸向无穷的面积',
        render(body, ctx) {
          ctx.award('i6-mountain');
          Book.milestone(body, ctx, {
            text: [
              '伸向无穷远的面积，可能有限，也可能无限。办法只有一个：先算到 $b$，再让 $b\\to\\infty$——这就是**反常积分**。',
              '$\\frac1{x^p}$ 的尾巴以 $p=1$ 为界；指数的尾巴细得多，钟形的尾巴更细。托里拆利的号角、逃逸速度、放射性的总量，都是"无穷"里的有限。',
              '最要紧的一块：整座钟形山的体积 $\\int_0^\\infty2\\pi r\\,\\e^{-r^2}dr=\\pi$。终极问题的拼图 **∞**，到手了。',
            ],
            notes: [
              '反常积分 $\\int_a^\\infty f=\\lim\\limits_{b\\to\\infty}\\int_a^bf$：极限存在叫**收敛**，否则叫**发散**（涨到无穷，或者定不下来）。',
              '$\\int_1^\\infty\\frac{dx}{x^p}$：$p>1$ 时等于 $\\frac1{p-1}$，$p\\le1$ 时发散。$\\int_1^b\\frac{dx}x=\\ln b$ 涨得极慢，却没有上限。',
              '比较：$0\\le f\\le g$ 且 $\\int g$ 收敛，则 $\\int f$ 收敛。$x\\ge1$ 时 $\\e^{-x^2}\\le\\e^{-x}$，所以钟形曲线下的面积有限。',
              '号角：体积 $\\pi$，表面积无穷；逃逸速度 $\\sqrt{2GM/R}\\approx11.2$ km/s；总衰变数 $\\frac{A_0T_{1/2}}{\\ln2}$。',
              '整座钟形山：$\\int_0^\\infty2\\pi r\\,\\e^{-r^2}dr=\\lim\\limits_{R\\to\\infty}\\pi(1-\\e^{-R^2})=\\pi$。',
              '$\\Gamma(s)=\\int_0^\\infty x^{s-1}\\e^{-x}dx$，$\\Gamma(n)=(n-1)!$，$\\Gamma(\\frac12)=\\sqrt\\pi$。',
            ],
            next: '同一座钟形山，换一种切法：沿 $y$ 方向一片一片地切，体积变成 $\\big(\\int\\e^{-x^2}dx\\big)^2$。它等于 $\\pi$——钟形曲线下的面积，就是 $\\sqrt\\pi$。',
          });
        },
      },
    ],
  });
})();
