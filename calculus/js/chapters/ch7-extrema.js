/* =========================================================
   第七章 · 最高与最低 —— 导数的应用
   幕：
   1 开普勒的酒桶（叙事）
   2 上坡与下坡（讲解）            → 卡：单调性
   3 峰与谷（讲解）                → 卡：驻点
   4 费马定理：峰顶处导数为零（证明）
   5 弯曲的方向（讲解）            → 卡：弯曲的方向
   6 梯度下降：AI 如何"下山"（应用 · 人工智能）  → 卡：梯度下降
   7 凸性：为什么 AI 喜欢"碗"（高观点）
   8 折纸盒（探索，关卡）          → 卡：最优化
   9 救生员与光的折射（应用 · 物理 · 光学）     → 卡：折射定律
   10 易拉罐为什么不是"最省料"的形状（趣题）
   11 雾中寻峰（挑战，3 星）
   12 最速降线（高观点）
   13 里程碑：误差的上限（收获）
   ＋ 长镜头「下山」插在第 6 幕之后（js/films/f7-extrema.js）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;


  Book.card({ id: 'e-mono', chapter: 'extrema', name: '单调性', formula: "f'>0\\Rightarrow f\\nearrow\\qquad f'<0\\Rightarrow f\\searrow", desc: '导数的正负，决定函数在上坡还是下坡。' });
  Book.card({ id: 'e-stationary', chapter: 'extrema', name: '驻点', formula: "f'(x_0)=0", desc: '光滑曲线的峰顶与谷底，切线一定水平。反过来却不一定。' });
  Book.card({ id: 'e-concave', chapter: 'extrema', name: '弯曲的方向', formula: "f''>0\\;\\cup\\qquad f''<0\\;\\cap", desc: '二阶导数描述斜率怎样变化：开口向上，还是向下。' });
  Book.card({ id: 'e-gd', chapter: 'extrema', name: '梯度下降', formula: "x\\;\\leftarrow\\;x-\\eta\\,f'(x)", desc: '看坡度，往下坡挪一小步。人工智能的"学习"，大多就是这样一步一步走出来的。' });
  Book.card({ id: 'e-optimize', chapter: 'extrema', name: '最优化', formula: "\\text{最值}\\;\\Leftarrow\\;f'(x)=0", desc: '求最大最小：先找导数为零的点，再与端点比一比。' });
  Book.card({ id: 'e-snell', chapter: 'extrema', name: '折射定律', formula: '\\frac{\\sin\\theta_1}{v_1}=\\frac{\\sin\\theta_2}{v_2}', desc: '救生员的最快路线，也是光的路线：光总走最省时的路（费马原理）。' });

  /** 按 pick(x) 返回的颜色分段绘制曲线 */
  function colorCurve(p, f, a, b, pick, o = {}) {
    a = Math.max(a, p.v.xmin); b = Math.min(b, p.v.xmax);
    if (!(b > a)) return;
    const n = Math.max(4, Math.ceil(p.sx(b - a) / 2));
    const h = (b - a) / n;
    let col = pick(a + h / 2), pts = [[a, f(a)]];
    for (let i = 1; i <= n; i++) {
      const x = a + h * i;
      pts.push([x, f(x)]);
      if (i < n) {
        const nc = pick(x + h / 2);
        if (nc !== col) { p.path(pts, { color: col, width: o.width || 3 }); col = nc; pts = [[x, f(x)]]; }
      }
    }
    p.path(pts, { color: col, width: o.width || 3 });
  }

  /** 固定像素长度的切线段（陡峭时不会拉得很长） */
  function tangent(p, x, y, m, halfPx, o = {}) {
    const k = m * p.sy(1) / p.sx(1);
    const span = (halfPx / Math.sqrt(1 + k * k)) / p.sx(1);
    p.line(x, y, m, Object.assign({ span }, o));
  }

  /** 多项式 → TeX；cs[k] 为 x^k 的系数 */
  function polyTex(cs) {
    let s = '';
    for (let k = cs.length - 1; k >= 0; k--) {
      const v = Math.round(cs[k] * 100) / 100;
      if (Math.abs(v) < 1e-9) continue;
      const abs = Math.abs(v);
      const coef = (abs === 1 && k > 0) ? '' : U.fmt(abs, 2);
      const mono = k === 0 ? '' : k === 1 ? 'x' : 'x^{' + k + '}';
      s += (s ? (v < 0 ? ' - ' : ' + ') : (v < 0 ? '-' : '')) + coef + mono;
    }
    return s || '0';
  }

  /** 随机生成一座光滑的山（若干个高斯峰之和），保证最高峰明显、不在边缘 */
  function makeMountain() {
    for (let tries = 0; tries < 300; tries++) {
      const n = U.randint(3, 4);
      const G = U.range(n).map(() => ({ A: U.rand(1.1, 4.2), m: U.rand(0.8, 9.2), s: U.rand(0.75, 1.5) }));
      const h = x => 0.35 + G.reduce((acc, g) => acc + g.A * Math.exp(-((x - g.m) * (x - g.m)) / (2 * g.s * g.s)), 0);
      const N = 2000, ys = [];
      let best = -1, bx = 0;
      for (let i = 0; i <= N; i++) { const x = 10 * i / N, y = h(x); ys.push(y); if (y > best) { best = y; bx = x; } }
      if (bx < 0.8 || bx > 9.2 || best > 5.7 || best < 2.4) continue;
      const peaks = [];
      for (let i = 1; i < N; i++) if (ys[i] > ys[i - 1] && ys[i] >= ys[i + 1]) peaks.push(ys[i]);
      peaks.sort((u, v) => v - u);
      if (peaks.length >= 2 && peaks[1] > 0.9 * peaks[0]) continue;
      return { h, peakX: bx, peakY: best, nPeaks: peaks.length };
    }
    const h = x => 0.35 + 3.6 * Math.exp(-((x - 6.3) ** 2) / 1.8) + 2.1 * Math.exp(-((x - 2.4) ** 2) / 1.2);
    return { h, peakX: 6.3, peakY: h(6.3), nPeaks: 2 };
  }

  Book.chapter({
    id: 'extrema',
    title: '最高与最低',
    subtitle: '导数的应用：单调、极值与最优化',
    question: '1613 年，开普勒发现酒商量酒桶的办法暗藏玄机：**量杆一样长，什么形状的桶装得最多？在最高点，变化为什么会"停"下来？**',
    blurb: '最大、最小、最好、最省——它们都藏在导数为零的地方。顺便弄清楚：近似的误差最坏能有多大。',
    outro: '导数告诉你往哪儿走会更高，二阶导数告诉你路怎样弯。找最大与最小，从此只需一句话：**令导数为零**。',
    scenes: [
      /* ================= 1 叙事 ================= */
      {
        id: 'pasture', kind: 'story', title: '开普勒的酒桶',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1613 年秋天，开普勒为婚礼采购葡萄酒。他注意到，酒商量酒桶的办法很随意：从桶侧的加酒孔斜插进一根量杆，直抵桶底最远的边缘，看量杆浸湿了多长，就按这个长度收钱。',
            '开普勒觉得不对劲：同样长的量杆，桶可以细长，也可以矮胖，装的酒并不一样多。**量杆长度一定时，什么形状的桶装得最多？**',
            '把桶当作圆柱来算，答案是：长度约为直径的 $\\sqrt2\\approx1.41$ 倍。他发现奥地利的酒桶，恰好接近这个比例。',
            '更妙的是他注意到的另一件事：在最好的形状**附近**，形状稍微变一点，容积几乎不变——变化在最高点"停"了下来。拖动右边的滑块，亲自感受一下。',
            '二十多年后，费马把这个观察变成了寻找最大值、最小值的一般方法。用今天的话说：**在最高点和最低点，导数等于零**。',
            '终极问题也需要它：计算器要保证 10 位精度，就得知道近似的**误差最大**可能有多大——那正是一个求最大值的问题。',
          ]);
          const D0 = 2;                                     // 量杆长度
          const Dia = L => Math.sqrt(Math.max(0, D0 * D0 - L * L / 4));
          const Vol = L => Math.PI / 4 * (D0 * D0 - L * L / 4) * L;
          const LB = 2 * D0 / Math.sqrt(3), VB = Vol(LB);
          const GX = 2.9, GK = 1.0, VY = 0.35, VK = 0.55;  // 右侧图表：L → x，V → y
          let len = 1.4;
          const F = W.figure(fig, { title: '量杆一样长，哪个桶装得最多', legend: [['accent', '量杆'], ['blue', '容积'], ['gold', '桶长']] });
          const p = new Plot(F.body, {
            xmin: -2.3, xmax: 7.3, ymin: -0.4, ymax: 3.55, equal: true, grid: false, axes: false, height: 290,
            draw(p) {
              const c = Theme.c;
              const d = Dia(len), top = 1.75 + d / 2, bot = 1.75 - d / 2;
              // 桶（侧视）
              p.rect(-len / 2, bot, len, d, { fill: Theme.a('gold', .12), color: c.ink2, width: 1.4, glow: false });
              p.seg(-len / 2, bot - 0.16, len / 2, bot - 0.16, { color: c.gold, width: 1.6 });
              p.label('桶长 L', 0, bot - 0.16, { dy: 12, align: 'center', size: 11.5, color: c.gold });
              p.seg(len / 2 + 0.14, bot, len / 2 + 0.14, top, { color: c.axis, width: 1, glow: false });
              p.label('直径', len / 2 + 0.14, (top + bot) / 2, { dx: 8, size: 11.5, color: c.muted });
              p.dot(0, top, { color: c.ink2, r: 3.5, glow: false });
              p.seg(0, top + 0.12, -len / 2, bot, { color: c.accent, width: 2.4 });
              p.label('加酒孔', 0, top, { dy: -12, align: 'center', size: 11, color: c.muted });
              // 容积曲线
              p.arrow(GX - 0.05, VY, GX + 4.2, VY, { color: c.axis, width: 1, head: 7, glow: false });
              p.arrow(GX, VY - 0.05, GX, VY + VK * VB + 0.6, { color: c.axis, width: 1, head: 7, glow: false });
              p.label('L', GX + 4.1, VY, { dy: 12, align: 'center', size: 13, math: true, color: c.muted });
              p.label('容积', GX, VY + VK * VB + 0.6, { dx: 8, size: 11.5, color: c.muted });
              p.fn(x => VY + VK * Vol((x - GX) / GK), { from: GX, to: GX + GK * 3.98, color: c.blue, width: 2.4 });
              p.seg(GX + GK * LB, VY, GX + GK * LB, VY + VK * VB, { color: c.violet, width: 1, dash: [4, 4], alpha: .8 });
              p.label('最大', GX + GK * LB, VY + VK * VB, { dy: -12, align: 'center', size: 11, color: c.violet });
              const x0 = GX + GK * len, y0 = VY + VK * Vol(len);
              const slope = VK / GK * (Math.PI / 4) * (D0 * D0 - 3 * len * len / 4);
              p.line(x0, y0, slope, { color: c.accent, width: 1.8, px: 44 });
              p.dot(x0, y0, { color: c.gold, r: 5 });
            },
          });
          const sl = W.slider({ label: '桶长 $L$', min: 0.3, max: 3.7, step: 0.01, value: len, color: 'gold', fmt: v => (v / Dia(v)).toFixed(2) + ' 倍直径', onInput: v => { len = v; refresh(); } });
          F.controls.append(sl);
          F.setCaption('朱色短线是容积曲线在这一点的切线：越靠近最大值，它越平。');
          const ro = W.readouts(fig);
          const rr = W.readout('长度 ÷ 直径', { parent: ro, color: 'gold' });
          const rv = W.readout('容积（最大值的百分比）', { parent: ro, color: 'blue' });
          const rs = W.readout('切线斜率', { parent: ro, color: 'accent' });
          function refresh() {
            rr.set((len / Dia(len)).toFixed(3));
            rv.set((Vol(len) / VB * 100).toFixed(2) + '%');
            rs.set(U.fmt((Math.PI / 4) * (D0 * D0 - 3 * len * len / 4), 3, { fixed: true }));
            p.request();
          }
          refresh();
        },
      },

      /* ================= 2 讲解：单调性 ================= */
      {
        id: 'mono', kind: 'lesson', title: '上坡与下坡',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "近似的误差是在变大还是变小？一个量是在涨还是在跌？只看导数的正负，就能回答\"往哪个方向变\"——不必把函数值一个个算出来。" });
          U.paras(text, [
            `想象有个小人沿着曲线从左往右走。他脚下的**坡度**，就是导数 $f'(x)$。`,
            `坡度为正，每往右走一步，高度就增加——这是**上坡**，我们说函数**递增**；坡度为负，就是**下坡**，函数**递减**。`,
            `右边的上图把曲线按坡度的正负涂成了两种颜色：<span class="hl-green">绿色是上坡</span>，<span class="hl-accent">朱色是下坡</span>。下图画的是导函数 $f'(x)$ 本身——它在 $x$ 轴上方的部分，恰好对应上坡。`,
            `拖动圆点，或者让小人自己走一遍。`,
          ]);
          W.keybox(text, {
            title: '单调性',
            tex: "\\begin{gathered}f'(x)>0\\;\\Rightarrow\\;f\\ \\text{递增}\\\\ f'(x)<0\\;\\Rightarrow\\;f\\ \\text{递减}\\end{gathered}",
            note: '要知道函数在哪里上升、哪里下降，只要看导数的**正负号**。',
          });
          W.callout(text, {
            kind: 'think', title: '颜色在哪里切换？',
            text: `恰好在 $f'(x)=0$ 的地方——也就是下图的绿色曲线穿过 $x$ 轴的地方。下一幕，我们就去这些点上看看。`,
          });

          const FUN = {
            cubic: { f: t => 0.25 * t * t * t - 1.5 * t + 0.5, df: t => 0.75 * t * t - 1.5, tex: '\\tfrac14x^3-\\tfrac32x+\\tfrac12', v: [-3.2, 3.2, -2.4, 3.2], dv: [-2.2, 6.6] },
            wave: { f: t => Math.sin(t) + 0.3 * t, df: t => Math.cos(t) + 0.3, tex: '\\sin x+0.3x', v: [-6.6, 6.6, -2.8, 2.8], dv: [-1.1, 1.6] },
          };
          let key = 'cubic', x = -2.6;
          const seen = { up: false, down: false };
          const F = W.figure(fig, { title: '坡度的颜色' });
          const fv = FUN[key];
          const p = new Plot(F.body, {
            xmin: fv.v[0], xmax: fv.v[1], ymin: fv.v[2], ymax: fv.v[3], height: 270,
            draw(p) {
              const c = C(), fn = FUN[key];
              colorCurve(p, fn.f, p.v.xmin, p.v.xmax, t => (fn.df(t) >= 0 ? c.green : c.accent));
              tangent(p, x, fn.f(x), fn.df(x), 70, { color: c.ink, width: 1.8 });
              p.labelPx('f(x)', 10, 16, { math: true, size: 15, color: c.ink2 });
            },
          });
          p.handle({
            get: () => [x, FUN[key].f(x)],
            set: nx => { x = U.clamp(nx, p.v.xmin + .1, p.v.xmax - .1); update(); },
            color: () => (FUN[key].df(x) >= 0 ? Theme.c.green : Theme.c.accent),
          });
          const q = new Plot(F.body, {
            xmin: fv.v[0], xmax: fv.v[1], ymin: fv.dv[0], ymax: fv.dv[1], height: 160, ylabel: '',
            draw(q) {
              const c = C(), fn = FUN[key];
              q.shade(t => Math.max(fn.df(t), 0), q.v.xmin, q.v.xmax, { fill: Theme.a('green', .16) });
              q.shade(t => Math.min(fn.df(t), 0), q.v.xmin, q.v.xmax, { fill: Theme.a('accent', .14) });
              q.fn(fn.df, { color: c.green, width: 2.2 });
              q.vline(x, { color: c.ink2 });
              q.dot(x, fn.df(x), { color: fn.df(x) >= 0 ? c.green : c.accent, r: 4.5 });
              q.labelPx("f′(x)", 10, 16, { math: true, size: 15, color: c.green });
            },
          });

          let anim = null;
          const play = W.playBtn(on => {
            if (on) {
              if (x >= p.v.xmax - .15) x = p.v.xmin + .1;
              const speed = (p.v.xmax - p.v.xmin) / 7;
              anim = U.loop(dt => {
                x += dt * speed;
                if (x >= p.v.xmax - .1) { x = p.v.xmax - .1; update(); play.playing = false; return false; }
                update();
              });
            } else if (anim) anim.stop();
          }, { small: true, label: '让小人走一遍' });
          const seg = W.seg([{ label: '三次曲线', value: 'cubic' }, { label: '波浪', value: 'wave' }], {
            value: key,
            onChange: v => {
              key = v;
              const fn = FUN[key];
              p.setView(fn.v[0], fn.v[1], fn.v[2], fn.v[3]);
              q.setView(fn.v[0], fn.v[1], fn.dv[0], fn.dv[1]);
              x = fn.v[0] + .4;
              update();
            },
          });
          F.controls.append(seg, play);

          const ro = W.readouts(fig);
          const rf = W.readout('函数', { parent: ro });
          const rx = W.readout('$x$', { parent: ro });
          const rd = W.readout("坡度 $f'(x)$", { parent: ro, color: 'green' });
          const rs = W.readout('此处', { parent: ro });
          function update() {
            const fn = FUN[key], d = fn.df(x);
            rf.set(U.tex('f(x)=' + fn.tex));
            rx.set(U.fmt(x, 2));
            rd.set(U.fmt(d, 3));
            rd.className = 'readout ' + (d >= 0 ? 'c-green' : 'c-accent');
            rs.set(Math.abs(d) < 0.04 ? '平地 →' : d > 0 ? '上坡 ↗' : '下坡 ↘');
            if (d > 0.05) seen.up = true;
            if (d < -0.05) seen.down = true;
            if (seen.up && seen.down) ctx.award('e-mono');
            p.request(); q.request();
          }
          update();
        },
      },

      /* ================= 3 讲解：峰与谷 ================= */
      {
        id: 'peaks', kind: 'lesson', title: '峰与谷',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "开普勒的酒桶、最省料的包装、最大的利润、最坏的误差——都在问同一件事：**函数在哪里最大，在哪里最小？**" });
          U.paras(text, [
            `上坡转为下坡的地方是**峰**，下坡转为上坡的地方是**谷**。在这两种地方，切线既不朝上也不朝下——它是**水平**的：`,
            `$$f'(x_0)=0$$`,
            `导数为零的点叫作**驻点**——小人在这里"驻足"了一下。所以要找峰和谷，第一步就是解方程 $f'(x)=0$。`,
            `右边是三次曲线 $f(x)=ax^3+bx^2+cx$，它的导数是 $f'(x)=3ax^2+2bx+c$。调节系数，看驻点怎样出现、移动、合并、消失。把圆点拖到驻点附近，它会自动吸附，切线变成金色。`,
          ]);
          W.keybox(text, {
            title: '峰还是谷',
            tex: "\\begin{gathered}f'\\ \\text{由正变负}\\;\\Rightarrow\\;\\text{峰}\\\\ f'\\ \\text{由负变正}\\;\\Rightarrow\\;\\text{谷}\\end{gathered}",
            note: '峰和谷又叫**极大值**和**极小值**。"极"是局部的意思：它只比附近的点高（低），不一定是整条曲线的最高（最低）点。',
          });
          W.callout(text, {
            kind: 'think', title: '反过来可不一定',
            text: `驻点不一定是峰或谷。试试预设 $x^3$：在 $x=0$ 处 $f'(0)=0$，切线水平，可是曲线左边在上坡，右边**还是**上坡——它只是在那里歇了口气。判断峰谷，要看 $f'$ 在驻点两侧是否**变号**。`,
          });

          let a = 1, b = 0, c = -3, x = -2;
          const f = t => a * t * t * t + b * t * t + c * t;
          const df = t => 3 * a * t * t + 2 * b * t + c;
          function roots() {
            const A = 3 * a, B = 2 * b, Cc = c;
            if (Math.abs(A) < 1e-9) return Math.abs(B) < 1e-9 ? [] : [-Cc / B];
            const D = B * B - 4 * A * Cc;
            if (D < -1e-9) return [];
            if (Math.abs(D) <= 1e-9) return [-B / (2 * A)];
            const s = Math.sqrt(D);
            return [(-B - s) / (2 * A), (-B + s) / (2 * A)].sort((u, v) => u - v);
          }
          function kind(r) {
            const l = df(r - 1e-3), rr = df(r + 1e-3);
            if (l > 0 && rr < 0) return 'peak';
            if (l < 0 && rr > 0) return 'valley';
            return 'flat';
          }
          const KN = { peak: '峰', valley: '谷', flat: '驻点（非峰非谷）' };

          const F = W.figure(fig, { title: '$f(x)=ax^3+bx^2+cx$' });
          const p = new Plot(F.body, {
            xmin: -3.3, xmax: 3.3, ymin: -6.5, ymax: 6.5, height: 360,
            draw(p) {
              const k = C();
              p.fn(f, { color: k.blue });
              roots().forEach(r => {
                if (r < p.v.xmin || r > p.v.xmax) return;
                const y = f(r), kd = kind(r);
                if (y < p.v.ymin || y > p.v.ymax) return;
                const col = kd === 'flat' ? k.violet : k.gold;
                p.seg(r - .55, y, r + .55, y, { color: col, width: 2 });
                p.dot(r, y, { color: col, r: 5 });
                p.label(KN[kd], r, y, { dy: kd === 'valley' ? 22 : -22, align: 'center', color: col, size: 13, bg: true });
              });
              const d = df(x), flat = Math.abs(d) < 0.06;
              tangent(p, x, f(x), d, 80, { color: flat ? k.gold : k.accent, width: 2.2 });
            },
          });
          p.handle({
            get: () => [x, U.clamp(f(x), p.v.ymin + .3, p.v.ymax - .3)],
            set: nx => {
              x = U.clamp(nx, -3.2, 3.2);
              const r = roots().find(rt => Math.abs(rt - x) < 0.07);
              if (r != null) x = r;
              update();
            },
          });
          const sa = W.slider({ label: '$a$', min: -1.5, max: 1.5, step: 0.05, value: a, onInput: v => { a = v; update(); } });
          const sb = W.slider({ label: '$b$', min: -3, max: 3, step: 0.1, value: b, onInput: v => { b = v; update(); } });
          const sc = W.slider({ label: '$c$', min: -6, max: 6, step: 0.1, value: c, onInput: v => { c = v; update(); } });
          const presets = el('div', { class: 'btn-row' });
          [['$x^3-3x$', 1, 0, -3], ['$x^3$', 1, 0, 0], ['$-x^3+3x^2$', -1, 3, 0], ['$x^3+x$', 1, 0, 1]].forEach(([lab, A, B, Cc]) => {
            presets.appendChild(W.btn(lab, () => {
              a = A; b = B; c = Cc;
              sa.value = a; sb.value = b; sc.value = c;
              const rs = roots();
              x = rs.length ? rs[0] - 0.9 : -1.5;
              update();
            }, { small: true }));
          });
          F.controls.append(sa, sb, sc, presets);

          const ro = W.readouts(fig);
          const rd = W.readout("圆点处 $f'(x)$", { parent: ro, color: 'accent' });
          const rf = W.readout("导数 $f'(x)$", { parent: ro });
          const rr = W.readout("驻点（$f'(x)=0$）", { parent: ro, color: 'gold' });
          function update() {
            const d = df(x);
            rd.set(U.fmt(d, 3));
            rf.set(U.tex(polyTex([c, 2 * b, 3 * a])));
            const rs = roots();
            rr.set(rs.length ? rs.map(r => 'x=' + U.fmt(r, 2) + ' ' + ({ peak: '峰', valley: '谷', flat: '平台' })[kind(r)]).join('　') : '没有');
            if (Math.abs(d) < 0.06 && rs.some(r => Math.abs(r - x) < 1e-9 && kind(r) !== 'flat')) ctx.award('e-stationary');
            p.request();
          }
          update();
        },
      },

      /* ================= 证明：费马定理 ================= */
      {
        id: 'fermat', kind: 'proof', title: '费马定理：峰顶处导数为零',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const X0 = 1, Y0 = 2.4, SL = 1.2, SR = -0.6;
          U.paras(text, [
            `上一幕我们"看见"了：峰顶的切线是水平的。可看见不等于证明——会不会有一座峰，切线其实微微斜着，只是我们没看出来？`,
            `设 $x_0$ 是一座峰：在它附近，没有哪一点比它高。也就是说，只要 $h$ 足够小，不论正负，总有 $$f(x_0+h)\\le f(x_0).$$`,
            `右图从峰顶向两侧各拉一条割线。拖动圆点，或者按"**让 h 缩小**"，盯住两条割线的斜率。`,
          ]);
          W.steps(text, [
            `**右侧**（$h>0$）：分子 $f(x_0+h)-f(x_0)\\le0$，分母 $h>0$，所以 $$\\frac{f(x_0+h)-f(x_0)}{h}\\le0.$$ 右侧的割线总是朝下的（朱色）。`,
            `**左侧**（$h<0$）：分子仍然 $\\le0$，分母却是负数——负负得正： $$\\frac{f(x_0+h)-f(x_0)}{h}\\ge0.$$ 左侧的割线总是朝上的（绿色）。`,
            `令 $h\\to0$。如果 $f$ 在 $x_0$ 处可导，两侧的差商必须趋于**同一个数** $f'(x_0)$。`,
            `右侧的差商全都 $\\le0$，一串不大于零的数无法逼近一个正数，所以它们的极限 $\\le0$；同理，左侧的极限 $\\ge0$。一个数既 $\\le0$ 又 $\\ge0$，只能是 $0$： $$f'(x_0)=0.$$`,
          ]);
          W.callout(text, {
            kind: 'think', title: '前提：导数要存在',
            text: `切换到"**尖峰**"：左侧割线的斜率趋于 $${SL}$，右侧趋于 $${SR}$，两边谈不拢——这一点**没有导数**，费马定理管不到它。\n\n所以准确的说法是：**如果**峰顶处可导，那里的导数一定是 $0$。谷底同理，只要把不等号全部反过来。`,
          });
          W.qed(text);

          const FUN = {
            smooth: u => Y0 - 0.35 * u * u + 0.06 * u * u * u,
            sharp: u => Y0 + (u < 0 ? SL * u : SR * u) - 0.12 * u * u,
          };
          let key = 'smooth', h = 1.4, anim = null;
          const f = x => FUN[key](x - X0);
          const qR = () => (f(X0 + h) - Y0) / h;
          const qL = () => (f(X0 - h) - Y0) / -h;
          const secant = (p, xq, m, col) => {
            const a = Math.min(X0, xq) - 0.55, b = Math.max(X0, xq) + 0.55;
            p.seg(a, Y0 + m * (a - X0), b, Y0 + m * (b - X0), { color: col, width: 2 });
          };

          const F = W.figure(fig, { title: '从峰顶向两侧拉割线' });
          const p = new Plot(F.body, {
            xmin: -2.1, xmax: 4.1, ymin: -0.7, ymax: 3.3, height: 290, ticks: false,
            draw(p) {
              const c = C(), xr = X0 + h, xl = X0 - h;
              p.hline(Y0, { color: Theme.a('ink2', .3) });
              p.labelPx('峰顶的高度', 8, p.Y(Y0) - 11, { size: 11.5, color: c.muted });
              p.fn(f, { color: c.blue, width: 3 });
              p.seg(xr, 0, xr, f(xr), { color: Theme.a('accent', .5), width: 1, dash: [3, 4] });
              p.seg(xl, 0, xl, f(xl), { color: Theme.a('green', .55), width: 1, dash: [3, 4] });
              p.seg(X0, 0, X0, Y0, { color: Theme.a('ink2', .35), width: 1, dash: [3, 4] });
              secant(p, xl, qL(), c.green);
              secant(p, xr, qR(), c.accent);
              p.dot(X0, Y0, { color: c.ink, r: 5 });
              p.label('x₀', X0, 0, { dy: 13, align: 'center', size: 14, color: c.ink2, num: true, italic: true });
              if (p.sx(h) > 34) {
                p.label('x₀ + h', xr, 0, { dy: 13, align: 'center', size: 13, color: c.accent, num: true, italic: true });
                p.label('x₀ − h', xl, 0, { dy: 13, align: 'center', size: 13, color: c.green, num: true, italic: true });
              }
            },
          });
          p.handle({ get: () => [X0 + h, f(X0 + h)], set: x => setH(x - X0), color: 'accent' });
          p.handle({ get: () => [X0 - h, f(X0 - h)], set: x => setH(X0 - x), color: 'green' });

          const nl = new Plot(F.body, {
            xmin: -2.3, xmax: 2.3, ymin: -1.05, ymax: 1.05, grid: false, axes: false, height: 112,
            draw(q) {
              const c = C(), LY = 0.45, RY = -0.45;
              q.rect(0, LY - 0.25, 2.4, 0.5, { fill: Theme.a('green', .1) });
              q.rect(-2.4, RY - 0.25, 2.4, 0.5, { fill: Theme.a('accent', .08) });
              q.seg(-2.2, LY, 2.2, LY, { color: c.axis, width: 1 });
              q.seg(-2.2, RY, 2.2, RY, { color: c.axis, width: 1 });
              for (let t = -2; t <= 2; t++) {
                q.seg(t, LY - .07, t, LY + .07, { color: c.axis, width: 1 });
                q.seg(t, RY - .07, t, RY + .07, { color: c.axis, width: 1 });
                if (t) q.label(U.fmt(t), t, 0, { align: 'center', size: 11, color: c.muted, num: true });
              }
              q.seg(0, -0.82, 0, 0.82, { color: c.ink2, width: 1.4 });
              q.label('0', 0, 0, { align: 'center', size: 12.5, color: c.ink, num: true, bg: true });
              q.labelPx('左侧割线的斜率：只能 ≥ 0', q.W - 8, q.Y(LY) - 17, { align: 'right', size: 11.5, color: c.green });
              q.labelPx('右侧割线的斜率：只能 ≤ 0', 8, q.Y(RY) + 17, { size: 11.5, color: c.accent });
              q.dot(U.clamp(qL(), -2.2, 2.2), LY, { color: c.green, r: 6 });
              q.dot(U.clamp(qR(), -2.2, 2.2), RY, { color: c.accent, r: 6 });
            },
          });

          const seg = W.seg([{ label: '光滑的峰', value: 'smooth' }, { label: '尖峰', value: 'sharp' }], {
            value: key, onChange: v => { key = v; update(); },
          });
          const sl = W.slider({ label: '$h$', min: 0.002, max: 2.6, log: true, value: h, fmt: v => U.sig(v, 2), onInput: v => { if (anim) anim.stop(); h = v; update(); } });
          const shrink = W.btn('让 h 缩小', () => {
            if (anim) anim.stop();
            const h0 = h < 0.01 ? 1.4 : h;
            anim = U.tween(2800, e => { h = h0 * Math.pow(0.002 / h0, e); sl.value = h; update(); }, () => { anim = null; }, t => t);
          }, { small: true, icon: 'playbtn' });
          F.controls.append(seg, shrink, sl);

          const ro = W.readouts(fig);
          const rh = W.readout('$h$', { parent: ro });
          const rl = W.readout('左侧差商', { parent: ro, color: 'green' });
          const rr = W.readout('右侧差商', { parent: ro, color: 'accent' });
          const rg = W.readout('两者相差', { parent: ro });
          function setH(v) { if (anim) anim.stop(); h = U.clamp(v, 0.002, 2.6); sl.value = h; update(); }
          function update() {
            rh.set(U.sig(h, 3));
            rl.set(U.fmt(qL(), 4));
            rr.set(U.fmt(qR(), 4));
            rg.set(U.fmt(qL() - qR(), 4));
            p.request(); nl.request();
          }
          update();
        },
      },

      /* ================= 4 讲解：凹凸 ================= */
      {
        id: 'bend', kind: 'lesson', title: '弯曲的方向',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "一阶导数只告诉你往哪边走。可同样是上坡，有的越来越陡，有的越来越缓。终极问题的最后一步，要用到的正是这种\"弯曲\"——**导数的导数**。" });
          U.paras(text, [
            `知道了上坡下坡，还可以再追问一句：坡是越来越陡，还是越来越缓？`,
            `坡度 $f'(x)$ 本身也是一个函数。它的导数——**二阶导数** $f''(x)$——描述的就是"坡度变化得多快"。在第二章，它就是速度的变化率：加速度。`,
            `看右图中朱色的切线，让圆点从左往右走：在<span class="hl-blue">蓝色段</span>，切线**逆时针**转，斜率越来越大，$f''>0$，曲线**开口向上**，像一只碗 $\\cup$；在<span class="hl-gold">金色段</span>，切线**顺时针**转，$f''<0$，曲线**开口向下**，像一顶帽子 $\\cap$。`,
            `两段的分界点叫作**拐点**：在那里 $f''$ 改变正负号，曲线从"碗"变成"帽"（或反过来）。`,
          ]);
          W.keybox(text, { title: '弯曲的方向', tex: "\\begin{gathered}f''(x)>0\\;\\Rightarrow\\;\\text{开口向上}\\ \\cup\\\\ f''(x)<0\\;\\Rightarrow\\;\\text{开口向下}\\ \\cap\\end{gathered}" });
          W.callout(text, {
            kind: 'note', title: '二阶导数判别峰谷',
            text: `在驻点 $x_0$（$f'(x_0)=0$）处：若 $f''(x_0)<0$，那里是帽子顶——**峰**；若 $f''(x_0)>0$，那里是碗底——**谷**。\n\n还有一个好记的现象：开口向上时，曲线总在切线的**上方**；开口向下时，在切线的**下方**。`,
          });

          const FUN = {
            cubic: { f: t => t * t * t / 6 - t, df: t => t * t / 2 - 1, d2: t => t, infl: [0], v: [-3.4, 3.4, -2.4, 2.4], dv: [-3.6, 5.4], tex: '\\tfrac16x^3-x' },
            sine: { f: Math.sin, df: Math.cos, d2: t => -Math.sin(t), infl: [-2 * Math.PI, -Math.PI, 0, Math.PI, 2 * Math.PI], v: [-7, 7, -1.9, 1.9], dv: [-1.5, 1.5], tex: '\\sin x' },
          };
          let key = 'cubic', x = -2.6, showD1 = true, showD2 = true, lastSign = 0;
          const F = W.figure(fig, { title: '旋转的切线' });
          const fv = FUN[key];
          const p = new Plot(F.body, {
            xmin: fv.v[0], xmax: fv.v[1], ymin: fv.v[2], ymax: fv.v[3], height: 280,
            draw(p) {
              const c = C(), fn = FUN[key];
              colorCurve(p, fn.f, p.v.xmin, p.v.xmax, t => (fn.d2(t) >= 0 ? c.blue : c.gold));
              p.line(x, fn.f(x), fn.df(x), { color: c.accent, width: 1.8 });
              fn.infl.forEach(r => {
                if (r < p.v.xmin || r > p.v.xmax) return;
                p.hole(r, fn.f(r), { color: c.violet, r: 5 });
                p.label('拐点', r, fn.f(r), { dy: 18, dx: 6, size: 12, color: c.violet, bg: true });
              });
            },
          });
          p.handle({ get: () => [x, FUN[key].f(x)], set: nx => { x = U.clamp(nx, p.v.xmin + .1, p.v.xmax - .1); update(); } });
          const q = new Plot(F.body, {
            xmin: fv.v[0], xmax: fv.v[1], ymin: fv.dv[0], ymax: fv.dv[1], height: 160, ylabel: '',
            draw(q) {
              const c = C(), fn = FUN[key];
              if (showD2) {
                q.shade(t => Math.max(fn.d2(t), 0), q.v.xmin, q.v.xmax, { fill: Theme.a('blue', .10) });
                q.shade(t => Math.min(fn.d2(t), 0), q.v.xmin, q.v.xmax, { fill: Theme.a('gold', .14) });
                q.fn(fn.d2, { color: c.violet, width: 2 });
                q.dot(x, fn.d2(x), { color: c.violet, r: 4 });
              }
              if (showD1) { q.fn(fn.df, { color: c.green, width: 2 }); q.dot(x, fn.df(x), { color: c.green, r: 4 }); }
              q.vline(x, { color: c.ink2 });
              let ly = 16;
              if (showD1) { q.labelPx("f′(x) 斜率", 10, ly, { size: 13, color: c.green }); ly += 18; }
              if (showD2) q.labelPx("f″(x) 斜率的变化", 10, ly, { size: 13, color: c.violet });
            },
          });

          let anim = null;
          const play = W.playBtn(on => {
            if (on) {
              if (x >= p.v.xmax - .15) x = p.v.xmin + .1;
              const speed = (p.v.xmax - p.v.xmin) / 8;
              anim = U.loop(dt => {
                x += dt * speed;
                if (x >= p.v.xmax - .1) { x = p.v.xmax - .1; update(); play.playing = false; return false; }
                update();
              });
            } else if (anim) anim.stop();
          }, { small: true, label: '从左走到右' });
          const seg = W.seg([{ label: '$\\tfrac16x^3-x$', value: 'cubic' }, { label: '$\\sin x$', value: 'sine' }], {
            value: key,
            onChange: v => {
              key = v;
              const fn = FUN[key];
              p.setView(fn.v[0], fn.v[1], fn.v[2], fn.v[3]);
              q.setView(fn.v[0], fn.v[1], fn.dv[0], fn.dv[1]);
              x = fn.v[0] + .4; lastSign = 0;
              update();
            },
          });
          const t1 = el('label', { class: 'toggle' }, el('input', { type: 'checkbox', checked: true }), el('span', { class: 'tg' }), el('span', { class: 'small', html: U.md("$f'$") }));
          t1.querySelector('input').addEventListener('change', e => { showD1 = e.target.checked; q.request(); });
          const t2 = el('label', { class: 'toggle' }, el('input', { type: 'checkbox', checked: true }), el('span', { class: 'tg' }), el('span', { class: 'small', html: U.md("$f''$") }));
          t2.querySelector('input').addEventListener('change', e => { showD2 = e.target.checked; q.request(); });
          F.controls.append(seg, play, t1, t2);

          const ro = W.readouts(fig);
          const r1 = W.readout("斜率 $f'(x)$", { parent: ro, color: 'green' });
          const r2 = W.readout("$f''(x)$", { parent: ro, color: 'violet' });
          const r3 = W.readout('形状', { parent: ro });
          const r4 = W.readout('切线在', { parent: ro, color: 'accent' });
          function update() {
            const fn = FUN[key], d2 = fn.d2(x);
            r1.set(U.fmt(fn.df(x), 3));
            r2.set(U.fmt(d2, 3));
            const near = Math.abs(d2) < 0.03;
            r3.set(near ? '拐点附近' : d2 > 0 ? '∪ 开口向上' : '∩ 开口向下');
            r4.set(near ? '暂停转动' : d2 > 0 ? '逆时针转 ↺' : '顺时针转 ↻');
            const sg = d2 > 0.03 ? 1 : d2 < -0.03 ? -1 : 0;
            if (sg && lastSign && sg !== lastSign) ctx.award('e-concave');
            if (sg) lastSign = sg;
            p.request(); q.request();
          }
          update();
        },
      },

      /* ================= 应用：梯度下降 ================= */
      {
        id: 'gd', kind: 'world', tag: '人工智能', title: '梯度下降：AI 如何"下山"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `今天的人工智能，学本领的方式出奇地朴素：**找最低点**。`,
            `训练一个模型，就是一点点调整它内部的参数，让"**损失**"——它在练习题上犯错的程度——尽可能小。损失是参数的函数，训练就是在找这个函数的最低点。`,
            `可参数动辄上亿个，既画不出图，也没法直接解 $f'(x)=0$。办法就像在浓雾里下山：**看脚下的坡度，往下坡挪一小步**；再看，再挪。`,
          ]);
          W.keybox(text, {
            title: '梯度下降',
            tex: "x_{\\text{新}}=x-\\eta\\,f'(x)",
            note: `坡度为正（右边高）就往左挪，坡度为负就往右挪。$\\eta$（读作"艾塔"）叫**学习率**，管着步子的大小。`,
          });
          U.paras(text, [`右边是一条有两个谷的损失曲线。换几种学习率试试：`]);
          L.ul(text, [
            `$\\eta$ 很小：稳，但慢得让人着急；`,
            `$\\eta$ 适中：几步就滑到谷底；`,
            `$\\eta$ 太大：一步跨过谷底，来回振荡，甚至越跳越远——**发散**；`,
            `起点不巧，小球会落进右边那个**局部最低**。那里的坡度也是 $0$，它再也出不来。`,
          ]);
          W.callout(text, {
            kind: 'world', title: '真实的训练',
            text: `参数不止一个时，"坡度"变成一组数，叫作**梯度**，这个方法因此叫**梯度下降**。右下的小图是两个参数的情形：每一步都沿着最陡的下坡方向，也就是垂直于等高线。\n\n训练大模型时，工程师要花很多心思调学习率：常见的做法是先大步、后小步（学习率衰减），或者给小球加上"惯性"（动量法），让它有机会冲出小坑。`,
          });

          /* ---- 一维 ---- */
          const f = x => x * x * x * x / 20 - x * x / 2 + 0.3 * x + 2;
          const df = x => x * x * x / 5 - x + 0.3;
          const root = x => { for (let i = 0; i < 60; i++) x -= df(x) / (0.6 * x * x - 1); return x; };
          const XG = root(-2.4), XL = root(2.1), LIM = 4.4;
          const SAY = { ready: '准备出发', run: '下山中…', osc: '来回振荡', global: '到达全局最低 ✓', local: '困在局部最低', peak: '停在了山顶', diverged: '发散了！' };
          const SCOL = { global: 'c-green', local: 'c-gold', diverged: 'c-accent', osc: 'c-violet' };
          let eta = 0.1, path = [-0.6], bx = -0.6, by = f(-0.6), status = 'ready', busy = false, tw = null, auto = null;
          const last = () => path[path.length - 1];
          const over = () => ['global', 'local', 'peak', 'diverged'].includes(status);

          const F = W.figure(fig, { title: '一维：损失曲线上的小球（可拖动）' });
          const p = new Plot(F.body, {
            xmin: -3.8, xmax: 3.8, ymin: -0.6, ymax: 5.4, height: 250, ylabel: '', xfmt: () => '',
            draw(p) {
              const c = C();
              p.fn(f, { color: c.blue, width: 3 });
              p.labelPx('损失 f(x)', 10, 14, { size: 12.5, color: c.ink2 });
              p.dot(XG, f(XG), { color: c.green, r: 4 });
              p.label('全局最低', XG, f(XG), { dy: 18, align: 'center', size: 11.5, color: c.green, bg: true });
              p.dot(XL, f(XL), { color: c.gold, r: 4 });
              p.label('局部最低', XL, f(XL), { dy: 18, align: 'center', size: 11.5, color: c.gold, bg: true });
              for (let i = 1; i < path.length; i++) {
                const a = path[i - 1], b = path[i];
                if (Math.abs(a) > LIM || Math.abs(b) > LIM) continue;
                if (i === path.length - 1 && busy) continue;
                p.seg(a, f(a), b, f(b), { color: Theme.a('violet', .45), width: 1.3 });
              }
              path.forEach((x, i) => { if (Math.abs(x) <= LIM && i < path.length - 1) p.dot(x, f(x), { color: Theme.a('violet', .75), r: 2.6, ring: 1 }); });
              if (!busy && !over() && Math.abs(bx) <= LIM) {
                const m = df(bx), nx = U.clamp(bx - eta * m, p.v.xmin + .05, p.v.xmax - .05);
                tangent(p, bx, by, m, 46, { color: c.accent, width: 2 });
                const yA = p.v.ymin + 0.3;
                if (Math.abs(nx - bx) > 0.03) {
                  p.arrow(bx, yA, nx, yA, { color: c.accent, width: 2, head: 8 });
                  p.label('下一步 −η·f′(x)', (bx + nx) / 2, yA, { dy: -12, align: 'center', size: 11.5, color: c.accent, bg: true });
                }
              }
            },
          });
          p.handle({
            get: () => [U.clamp(bx, p.v.xmin - 1, p.v.xmax + 1), by],
            set: nx => { stopAuto(); start(U.clamp(nx, -3.6, 3.6)); },
            color: 'accent', r: 8,
          });

          function start(x) {
            if (tw) tw.stop();
            tw = null; busy = false;
            path = [x]; bx = x; by = f(x); status = 'ready';
            update();
          }
          function classify() {
            const n = path.length, x = path[n - 1];
            if (!isFinite(x) || Math.abs(x) > LIM) return 'diverged';
            if (n >= 2 && Math.abs(x - path[n - 2]) < 2e-4 && Math.abs(df(x)) < 2e-3) {
              if (Math.abs(x - XG) < 0.03) return 'global';
              if (Math.abs(x - XL) < 0.03) return 'local';
              return 'peak';
            }
            if (n >= 4) {
              const d1 = x - path[n - 2], d2 = path[n - 2] - path[n - 3], d3 = path[n - 3] - path[n - 4];
              if (d1 * d2 < 0 && d2 * d3 < 0) return 'osc';
            }
            return 'run';
          }
          function step() {
            if (busy || over()) return;
            const a = last(), b = a - eta * df(a);
            path.push(b);
            const bt = Math.abs(b) > LIM ? Math.sign(b) * (LIM + 1.2) : b;
            const ya = f(a), yb = f(bt), hop = 0.12 + 0.1 * Math.abs(bt - a);
            busy = true;
            tw = U.tween(auto ? 170 : 280, e => {
              bx = a + (bt - a) * e; by = ya + (yb - ya) * e + hop * 4 * e * (1 - e);
              p.request();
            }, () => { tw = null; busy = false; bx = bt; by = yb; status = classify(); update(); });
          }
          function stopAuto() { if (auto) { auto.stop(); auto = null; } play.playing = false; }

          const sEta = W.slider({ label: '学习率 $\\eta$', min: 0.01, max: 2, log: true, value: eta, fmt: v => U.sig(v, 2), onInput: v => { eta = v; run2(); p.request(); q.request(); } });
          const play = W.playBtn(on => {
            if (on) {
              if (over()) start(path[0]);
              let acc = 0;
              auto = U.loop(dt => {
                acc += dt;
                if (!busy && acc > 0.2) { acc = 0; step(); }
                if (over() || path.length > 800) { play.playing = false; auto = null; return false; }
              });
            } else stopAuto();
          }, { small: true, label: '自动' });
          const btns = el('div', { class: 'btn-row' },
            W.btn('单步', () => { stopAuto(); step(); }, { small: true, kind: 'primary', icon: 'step' }),
            play,
            W.btn('重置', () => { stopAuto(); start(path[0]); }, { small: true, kind: 'quiet', icon: 'refresh' }),
            W.btn('随机起点', () => { stopAuto(); start(U.rand(-3.4, 3.4)); }, { small: true }));
          F.controls.append(sEta, btns);

          const ro = W.readouts(fig);
          const rk = W.readout('步数', { parent: ro });
          const rx = W.readout('$x$', { parent: ro });
          const rl = W.readout('损失 $f(x)$', { parent: ro, color: 'blue' });
          const rd = W.readout("坡度 $f'(x)$", { parent: ro });
          const rs = W.readout('状态', { parent: ro });
          function update() {
            const x = last(), out = !isFinite(x) || Math.abs(x) > LIM;
            rk.set(String(path.length - 1));
            rx.set(out ? (x > 0 ? '→ +∞' : '→ −∞') : U.fmt(x, 4));
            rl.set(out ? '—' : U.fmt(f(x), 4));
            rd.set(out ? '—' : U.fmt(df(x), 4));
            rs.set(SAY[status]);
            rs.className = 'readout ' + (SCOL[status] || '');
            if (status === 'global') ctx.award('e-gd');
            p.request();
          }

          /* ---- 二维 ---- */
          const A2 = 0.1, B2 = 1;               // f(x, y) = 0.1x² + y²
          let s2 = [-4.3, 1.7], path2 = [], shown2 = 0, acc2 = 0, div2 = false;
          function run2() {
            path2 = [s2.slice()]; div2 = false;
            let [x, y] = s2;
            for (let i = 0; i < 90; i++) {
              x -= eta * 2 * A2 * x; y -= eta * 2 * B2 * y;
              path2.push([x, y]);
              const r = Math.hypot(x, y);
              if (r > 40) { div2 = true; break; }
              if (r < 2e-3) break;
            }
            shown2 = 0; acc2 = 0;
          }
          run2();
          const F2 = W.figure(fig, { title: '二维：等高线上的下山', caption: '点一下放一颗球，学习率与上图相同。绿箭头：最陡的下坡方向。' });
          const LV = [0.06, 0.2, 0.45, 0.8, 1.3, 2, 2.9, 4.2];
          const q = new Plot(F2.body, {
            xmin: -5.2, xmax: 5.2, ymin: -2.5, ymax: 2.5, equal: true, height: 180, grid: false, xlabel: '', ylabel: '', ticks: false, cursor: 'crosshair',
            draw(q) {
              const c = C();
              q.px(cx => {
                for (let i = LV.length - 1; i >= 0; i--) {
                  cx.beginPath();
                  cx.ellipse(q.X(0), q.Y(0), q.sx(Math.sqrt(LV[i] / A2)), q.sy(Math.sqrt(LV[i] / B2)), 0, 0, Math.PI * 2);
                  cx.fillStyle = Theme.a('blue', .045); cx.fill();
                  cx.strokeStyle = Theme.a('blue', .32); cx.lineWidth = 1; cx.stroke();
                }
              });
              q.dot(0, 0, { color: c.green, r: 3.5 });
              const pts = path2.slice(0, shown2 + 1).filter(pt => Math.hypot(pt[0], pt[1]) < 60);
              if (pts.length > 1) q.path(pts, { color: Theme.a('accent', .8), width: 1.6 });
              pts.forEach((pt, i) => { if (i < pts.length - 1) q.dot(pt[0], pt[1], { color: Theme.a('accent', .6), r: 2.4, ring: 1 }); });
              const cur = path2[Math.min(shown2, path2.length - 1)];
              if (cur && Math.hypot(cur[0], cur[1]) < 8) {
                const gx = -2 * A2 * cur[0], gy = -2 * B2 * cur[1], n = Math.hypot(gx, gy);
                if (n > 1e-3) q.arrow(cur[0], cur[1], cur[0] + gx / n * 0.9, cur[1] + gy / n * 0.9, { color: c.green, width: 1.8, head: 7 });
                q.dot(cur[0], cur[1], { color: c.accent, r: 5.5 });
              }
              const end = shown2 >= path2.length - 1;
              q.labelPx('第 ' + shown2 + ' 步' + (end && div2 ? ' · 发散了' : ''), q.W - 10, 14, { align: 'right', size: 12, color: end && div2 ? c.accent : c.muted, bg: true });
            },
          });
          q.pointer({ down: (x, y) => { s2 = [x, y]; run2(); } });
          q.animate(dt => { acc2 += dt; if (acc2 > 0.11 && shown2 < path2.length - 1) { acc2 = 0; shown2++; } });
          update();
        },
      },

      /* ================= 高观点：凸性 ================= */
      {
        id: 'convex', kind: 'deep', title: '凸性：为什么 AI 喜欢"碗"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `上一幕的小球有时会被困在局部最低。有没有一种地形，能**保证**它不被困住？`,
            `有——**碗**。数学上叫**凸函数**：在图像上任取两点连一条弦，弦总在图像的**上方**（最多贴着）。拖动右图的 $A$、$B$ 试试：弦在图像上方的部分是绿色，钻到下方的部分是朱色。`,
            `对光滑的函数，这等价于处处 $f''(x)\\ge0$——处处开口向上，就像"弯曲的方向"一幕里的那只碗。`,
          ]);
          W.keybox(text, { title: '凸函数的好处', tex: '\\text{局部最低}\\;=\\;\\text{全局最低}', note: '凸函数如果有谷底，就只有这一个（或者一段平平的谷底）。小球从哪里出发，都会滑到那里。' });
          W.callout(text, {
            kind: 'note', title: '为什么',
            text: `假如凸函数在 $x_1$ 处有个谷底，可别处还有更低的点 $x_2$。连接这两点的弦，从 $x_1$ 出发一路向下；而凸函数的图像在弦的**下方**——于是紧挨着 $x_1$ 就有比它更低的点，$x_1$ 根本不是谷底。矛盾。`,
          });
          U.paras(text, [`按"**撒一把小球**"：从 12 个随机起点同时做梯度下降。碗里的小球殊途同归；起伏的地形上，它们各奔东西。`]);
          W.callout(text, {
            kind: 'deep', title: '高观点',
            text: `凸性在多维空间里同样成立，研究它的学问叫**凸优化**。线性回归、逻辑回归、支持向量机等经典的机器学习方法，损失函数都是凸的，所以总能找到最好的答案。\n\n深度神经网络的损失却高度非凸，崎岖得难以想象。为什么梯度下降在那样的地形上依然好用？这至今仍是一个活跃的研究问题。`,
          });

          const FUN = {
            bowl: { f: x => 0.15 * (x - 0.7) * (x - 0.7) + 0.35 * Math.exp(0.4 * x), v: [-4, 4, -0.4, 3.8], dv: [-1, 1.4] },
            two: { f: x => x * x * x * x / 20 - x * x / 2 + 0.3 * x + 2, v: [-3.7, 3.7, -0.5, 5.4], dv: [-1.6, 7.6] },
            wavy: { f: x => 0.12 * x * x + 0.55 * Math.sin(2.2 * x) + 0.8, v: [-4, 4, -0.3, 3.4], dv: [-3.2, 3.4] },
          };
          const ETA = 0.12, COLS = ['green', 'gold', 'violet', 'blue', 'accent'];
          let key = 'bowl', xa = -2.8, xb = 2.6, balls = [], nEnd = null, loop = null;
          const fx = x => FUN[key].f(x);
          const d1 = x => U.deriv(fx, x), d2 = x => U.deriv2(fx, x);
          function chordOK() {
            const ya = fx(xa), yb = fx(xb);
            for (let i = 1; i < 300; i++) { const t = i / 300; if (ya + (yb - ya) * t < fx(xa + (xb - xa) * t) - 1e-9) return false; }
            return true;
          }

          const F = W.figure(fig, { title: '弦与图像' });
          const v0 = FUN[key].v;
          const p = new Plot(F.body, {
            xmin: v0[0], xmax: v0[1], ymin: v0[2], ymax: v0[3], height: 270, ylabel: '',
            draw(p) {
              const c = C(), ya = fx(xa), yb = fx(xb);
              const chord = t => ya + (yb - ya) * (t - xa) / (xb - xa);
              const lo = Math.min(xa, xb), hi = Math.max(xa, xb);
              if (hi - lo > 1e-6) p.shade(chord, lo, hi, { g: fx, fill: Theme.a(chordOK() ? 'green' : 'accent', .08) });
              p.fn(fx, { color: c.blue, width: 3 });
              const N = 150;
              for (let i = 0; i < N; i++) {
                const t0 = i / N, t1 = (i + 1) / N, tm = (t0 + t1) / 2;
                const ok = ya + (yb - ya) * tm >= fx(xa + (xb - xa) * tm) - 1e-9;
                p.seg(xa + (xb - xa) * t0, ya + (yb - ya) * t0, xa + (xb - xa) * t1, ya + (yb - ya) * t1, { color: ok ? c.green : c.accent, width: 2.6, cap: 'butt' });
              }
              p.label('A', xa, ya, { dx: -13, dy: -15, math: true, size: 16, color: c.ink });
              p.label('B', xb, yb, { dx: 13, dy: -15, math: true, size: 16, color: c.ink });
              balls.forEach(b => p.dot(b.x, fx(b.x), { color: b.c ? Theme.c[b.c] : c.ink2, r: 5.5 }));
            },
          });
          p.handle({ get: () => [xa, fx(xa)], set: x => { xa = U.clamp(x, p.v.xmin + .1, p.v.xmax - .1); update(); }, color: 'ink' });
          p.handle({ get: () => [xb, fx(xb)], set: x => { xb = U.clamp(x, p.v.xmin + .1, p.v.xmax - .1); update(); }, color: 'ink' });
          const q = new Plot(F.body, {
            xmin: v0[0], xmax: v0[1], ymin: FUN[key].dv[0], ymax: FUN[key].dv[1], height: 120, ylabel: '',
            draw(q) {
              const c = C();
              q.shade(t => Math.max(d2(t), 0), q.v.xmin, q.v.xmax, { fill: Theme.a('blue', .12) });
              q.shade(t => Math.min(d2(t), 0), q.v.xmin, q.v.xmax, { fill: Theme.a('gold', .16) });
              q.fn(d2, { color: c.violet, width: 2 });
              q.labelPx('f″(x)', 10, 14, { size: 13, color: c.violet, math: true });
            },
          });

          function group() {
            const idx = balls.map((b, i) => i).sort((i, j) => balls[i].x - balls[j].x);
            let g = 0;
            idx.forEach((i, k) => { if (k && balls[i].x - balls[idx[k - 1]].x > 0.06) g++; balls[i].c = COLS[g % COLS.length]; });
            nEnd = g + 1;
          }
          function scatter() {
            const [lo, hi] = FUN[key].v;
            balls = U.range(12).map(i => ({ x: lo + 0.25 + (hi - lo - 0.5) * (i + Math.random()) / 12, c: null }));
            nEnd = null;
            if (loop) loop.stop();
            let it = 0;
            loop = U.loop(() => {
              for (let k = 0; k < 2; k++) { balls.forEach(b => { b.x = U.clamp(b.x - ETA * d1(b.x), lo, hi); }); it++; }
              if (it >= 240) { group(); loop = null; update(); return false; }
              p.request();
            });
            update();
          }
          const seg = W.seg([{ label: '碗', value: 'bowl' }, { label: '两个谷', value: 'two' }, { label: '起伏', value: 'wavy' }], {
            value: key,
            onChange: v => {
              key = v; const fn = FUN[key];
              if (loop) { loop.stop(); loop = null; }
              balls = []; nEnd = null;
              p.setView(fn.v[0], fn.v[1], fn.v[2], fn.v[3]);
              q.setView(fn.v[0], fn.v[1], fn.dv[0], fn.dv[1]);
              xa = U.clamp(xa, fn.v[0] + .1, fn.v[1] - .1); xb = U.clamp(xb, fn.v[0] + .1, fn.v[1] - .1);
              update();
            },
          });
          F.controls.append(seg, W.btn('撒一把小球', scatter, { small: true, kind: 'primary', icon: 'playbtn' }));

          const ro = W.readouts(fig);
          const rc = W.readout('这条弦', { parent: ro });
          const rm = W.readout("$f''$ 的最小值", { parent: ro, color: 'violet' });
          const rb = W.readout('小球的终点', { parent: ro });
          function update() {
            const ok = chordOK();
            rc.set(ok ? '在图像上方 ✓' : '钻到了下方 ✗');
            rc.className = 'readout ' + (ok ? 'c-green' : 'c-accent');
            const [lo, hi] = FUN[key].v;
            let mn = Infinity;
            for (let i = 0; i <= 400; i++) mn = Math.min(mn, d2(lo + (hi - lo) * i / 400));
            rm.set(U.fmt(mn, 3) + (mn >= 0 ? '  ≥ 0' : '  < 0'));
            rb.set(nEnd == null ? (loop ? '滚动中…' : '—') : nEnd === 1 ? '全部到达同一点' : '散落在 ' + nEnd + ' 处');
            p.request(); q.request();
          }
          update();
        },
      },

      /* ================= 5 探索：折纸盒 ================= */
      {
        id: 'box', kind: 'play', title: '折纸盒', gate: true,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `一块边长 $12$ 的正方形纸板。四个角各锯掉一个边长为 $x$ 的小正方形，再把四条边折起来，就得到一个没有盖的盒子。`,
            `盒子的底面是边长 $12-2x$ 的正方形，高是 $x$，所以容积是 $$V(x)=x\\,(12-2x)^2.$$`,
            `$x$ 太小，盒子太浅；$x$ 太大，底面又太小。中间某处一定有个最好的 $x$。`,
            `拖动滑块（或下方曲线上的圆点），找出让容积**最大**的 $x$。卡住了就**看切线**：它朝上，说明再剪大一点容积还会增加；它朝下，说明剪多了。`,
          ]);
          const after = el('div');
          text.appendChild(after);

          const V = t => t * (12 - 2 * t) * (12 - 2 * t);
          const dV = t => (12 - 2 * t) * (12 - 6 * t);
          let x = ctx.state.x != null ? ctx.state.x : 0.8;
          let solved = ctx.done;

          const F = W.figure(fig, { title: '剪角、折边' });
          const row = el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr' } });
          const left = el('div'), right = el('div', { style: { borderLeft: '1px solid var(--grid)' } });
          row.append(left, right);
          F.body.appendChild(row);

          const sheet = new Plot(left, {
            xmin: -1.6, xmax: 13.6, ymin: -1.9, ymax: 13.4, equal: true, grid: false, axes: false, height: 240,
            draw(p) {
              const c = C();
              p.rect(0, 0, 12, 12, { fill: Theme.a('gold', .10), color: c.ink2, width: 1.4 });
              p.rect(x, x, 12 - 2 * x, 12 - 2 * x, { fill: Theme.a('gold', .14) });
              for (const [cx, cy] of [[0, 0], [12 - x, 0], [0, 12 - x], [12 - x, 12 - x]]) {
                if (x > 0.001) p.rect(cx, cy, x, x, { fill: Theme.a('accent', .2), color: c.accent, width: 1.2 });
              }
              const o = { color: c.blue, width: 1.1, dash: [4, 4] };
              p.seg(x, x, x, 12 - x, o); p.seg(12 - x, x, 12 - x, 12 - x, o);
              p.seg(x, x, 12 - x, x, o); p.seg(x, 12 - x, 12 - x, 12 - x, o);
              if (x > 0.5) p.measure(0, -0.8, x, -0.8, 'x', { color: c.accent });
              if (12 - 2 * x > 2) p.label('12 − 2x', 6, 6, { align: 'center', size: 12.5, color: c.ink2 });
              p.labelPx('展开图', 8, 12, { size: 11.5, color: c.muted });
            },
          });

          const K = 0.52, COS = Math.cos(Math.PI / 6);
          const P3 = (X, Y, Z) => [(X - Y) * COS * K, (-(X + Y) * 0.5 + Z) * K];
          const box = new Plot(right, {
            xmin: -6.6, xmax: 6.6, ymin: -3.9, ymax: 5.4, equal: true, grid: false, axes: false, height: 240,
            draw(p) {
              const c = C(), s = 12 - 2 * x, h = x, m = s / 2;
              const face = (pts, fill, solid) => {
                const q = pts.map(v => P3(v[0], v[1], v[2]));
                if (solid) p.poly(q, { fill: c.panel });
                p.poly(q, { fill, color: c.ink2, width: 1.1 });
              };
              face([[-m, -m, 0], [-m, m, 0], [-m, m, h], [-m, -m, h]], Theme.a('blue', .07));
              face([[-m, -m, 0], [m, -m, 0], [m, -m, h], [-m, -m, h]], Theme.a('blue', .11));
              face([[-m, -m, 0], [m, -m, 0], [m, m, 0], [-m, m, 0]], Theme.a('gold', .18));
              face([[m, -m, 0], [m, m, 0], [m, m, h], [m, -m, h]], Theme.a('blue', .2), true);
              face([[-m, m, 0], [m, m, 0], [m, m, h], [-m, m, h]], Theme.a('blue', .3), true);
              p.labelPx('折成盒子', 8, 12, { size: 11.5, color: c.muted });
              p.labelPx('V = ' + U.fmt(V(x), 1), p.W - 10, 13, { align: 'right', size: 14, color: c.accent, num: true });
            },
          });

          const vp = new Plot(F.body, {
            xmin: -0.3, xmax: 6.3, ymin: -14, ymax: 152, height: 210, ystep: 25, ylabel: 'V',
            draw(p) {
              const c = C();
              p.fn(V, { color: c.blue, from: 0, to: 6 });
              p.vline(x, { color: Theme.a('accent', .45) });
              tangent(p, x, V(x), dV(x), 60, { color: c.accent, width: 2.2 });
              if (solved) {
                p.dot(2, 128, { color: c.gold, r: 5 });
                p.label('最大 128', 2, 128, { dy: -15, align: 'center', size: 12, color: c.gold, bg: true });
              }
            },
          });
          vp.handle({ get: () => [x, V(x)], set: nx => setX(nx) });
          const sl = W.slider({ label: '剪去的边长 $x$', min: 0, max: 6, step: 0.01, value: x, onInput: v => setX(v) });
          F.controls.append(sl);

          const ro = W.readouts(fig);
          const rx = W.readout('$x$', { parent: ro });
          const rv = W.readout('容积 $V$', { parent: ro, color: 'accent' });
          const rd = W.readout("切线斜率 $V'(x)$", { parent: ro });
          const rh = W.readout('切线说', { parent: ro });

          function setX(v) {
            x = Math.round(U.clamp(v, 0, 6) * 100) / 100;
            sl.value = x;
            ctx.state.x = x;
            update();
          }
          function update() {
            const d = dV(x);
            rx.set(U.fmt(x, 2, { fixed: true }));
            rv.set(U.fmt(V(x), 2));
            rd.set(U.fmt(d, 2));
            rh.set(Math.abs(d) < 1.5 ? '几乎水平！' : d > 0 ? '再剪大一点 →' : '← 剪多了');
            sheet.request(); box.request(); vp.request();
            if (!solved && Math.abs(x - 2) < 0.05) {
              solved = true;
              ctx.complete();
              ctx.award('e-optimize');
              ctx.save();
              solution(false);
            }
          }
          function solution(instant) {
            after.innerHTML = '';
            W.callout(after, {
              kind: 'good', title: '找到了',
              text: `剪去 $x=2$ 时，盒子是 $8\\times8\\times2$，容积 $V=128$，再也大不了了。注意此刻的切线——它是**水平**的。`,
            });
            L.h(after, '不靠试，直接算');
            W.steps(after, [
              `容积：$V(x)=x\\,(12-2x)^2$，其中 $0\\le x\\le 6$。`,
              `用乘法法则和链式法则求导：$$V'(x)=(12-2x)^2+x\\cdot2(12-2x)\\cdot(-2).$$`,
              `提出公因式 $(12-2x)$：$$V'(x)=(12-2x)\\,(12-2x-4x)=(12-2x)(12-6x).$$`,
              `令 $V'(x)=0$，得 $x=6$ 或 $x=2$。$x=6$ 时木板被锯光了，$V=0$；`,
              `所以最大值在 $x=2$ 处：$V(2)=2\\times8^2=128$。再看端点：$V(0)=V(6)=0$，确实是它最大。`,
            ], { initial: instant ? 5 : 1 });
            vp.request();
          }
          if (solved) solution(true);
          update();
        },
      },

      /* ================= 应用：救生员与光的折射 ================= */
      {
        id: 'lifeguard', kind: 'world', tag: '物理 · 光学', title: '救生员与光的折射',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `救生员站在沙滩上，看见有人在水里呼救。他在沙滩上跑得快，在水里游得慢。该从哪里下水？`,
            `直奔过去（走直线）路程最短，可要在水里游很长一段；先沿沙滩跑到正对落水者的地方，游得最少，跑的路又太长。最快的路线在两者之间。`,
            `设入水点 $P$ 的横坐标是 $x$。总时间 = 跑的时间 + 游的时间：$$T(x)=\\frac{\\sqrt{x^2+a^2}}{v_1}+\\frac{\\sqrt{(d-x)^2+b^2}}{v_2}$$ 其中 $a$、$b$ 是两人离岸的距离，$d$ 是两人的水平距离。`,
            `拖动入水点 $P$，找出下方 $T(x)$ 曲线的最低点；再按"**出发**"，和走直线的"另一个你"比一比。`,
          ]);
          W.keybox(text, {
            title: '最快的入水点',
            tex: '\\frac{\\sin\\theta_1}{v_1}=\\frac{\\sin\\theta_2}{v_2}',
            note: `令 $T'(x)=0$ 就得到它：$\\frac{x}{\\sqrt{x^2+a^2}}$ 恰好是 $\\sin\\theta_1$，另一项恰好是 $\\sin\\theta_2$。$\\theta_1$、$\\theta_2$ 是路线与岸线的**垂线**所成的角。`,
          });
          U.paras(text, [
            `现在切换到"**光线**"。光从空气射进水里会拐弯——这就是**折射**。光在水中比在空气中慢，速度只有空气中的约 $\\frac{1}{1.33}$。`,
            `折射的规律，恰好就是同一个式子！光仿佛也会"算账"：从 $A$ 到 $B$，它走的正是**最省时**的那条路。在"光线"模式下，可以拖动光源和终点。`,
          ]);
          W.callout(text, {
            kind: 'world', title: '费马原理',
            text: `荷兰人斯涅尔在 1621 年前后从实验中总结出了折射定律；约四十年后，费马用"光走最省时的路"把它推导了出来——这就是**费马原理**。\n\n据说还有人做过实验：把球扔进湖里，让狗去追。狗选的入水点，竟然和这个公式算出来的相当接近。`,
          });
          const msg = el('div');
          text.appendChild(msg);

          const N1 = 1, N2 = 1.33, CL = 2.998e8, PLAY = 4;
          let mode = 'guard', v1 = 7, v2 = 2, A = [0, 30], B = [60, -25], px = 30, showOpt = false, found = false;
          let rt = 0, race = null;
          const spd = () => (mode === 'guard' ? [v1, v2] : [CL / N1, CL / N2]);
          const TT = x => { const [a, b] = spd(); return Math.hypot(x - A[0], A[1]) / a + Math.hypot(B[0] - x, B[1]) / b; };
          const gT = x => { const [a, b] = spd(); return (x - A[0]) / Math.hypot(x - A[0], A[1]) / a - (B[0] - x) / Math.hypot(B[0] - x, B[1]) / b; };
          function opt() {
            let lo = Math.min(A[0], B[0]), hi = Math.max(A[0], B[0]);
            for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; if (gT(m) > 0) hi = m; else lo = m; }
            return (lo + hi) / 2;
          }
          const entry = () => (mode === 'light' ? opt() : px);
          const straightX = () => A[0] + (B[0] - A[0]) * A[1] / (A[1] - B[1]);
          const fmtT = t => (mode === 'guard' ? U.fmt(t, 2, { fixed: true }) + ' s' : U.fmt(t * 1e9, 1, { fixed: true }) + ' ns');
          const lerp = (P, Q, k) => [P[0] + (Q[0] - P[0]) * k, P[1] + (Q[1] - P[1]) * k];
          function runner(x, t) {
            const [a, b] = spd(), P = [x, 0];
            const t1 = Math.hypot(x - A[0], A[1]) / a, t2 = Math.hypot(B[0] - x, B[1]) / b;
            if (t <= t1) return lerp(A, P, t / t1);
            if (t <= t1 + t2) return lerp(P, B, (t - t1) / t2);
            return B;
          }

          const F = W.figure(fig, { title: '沙滩与水' });
          const p = new Plot(F.body, {
            xmin: -12, xmax: 78, ymin: -36, ymax: 40, equal: true, grid: false, axes: false, height: 320,
            draw(p) {
              const c = C(), v = p.v, x = entry(), P = [x, 0], guard = mode === 'guard';
              p.rect(v.xmin - 5, 0, v.xmax - v.xmin + 10, v.ymax + 5, { fill: Theme.a('gold', guard ? .14 : .04) });
              p.rect(v.xmin - 5, v.ymin - 5, v.xmax - v.xmin + 10, -v.ymin + 5, { fill: Theme.a('blue', .13) });
              p.seg(v.xmin - 5, 0, v.xmax + 5, 0, { color: c.ink2, width: 1.4 });
              p.labelPx(guard ? '沙滩 · 跑 ' + U.fmt(v1, 1) + ' m/s' : '空气 · 折射率 1.00', 10, 14, { size: 12, color: c.ink2 });
              p.labelPx(guard ? '水 · 游 ' + U.fmt(v2, 1) + ' m/s' : '水 · 折射率 1.33', 10, p.H - 14, { size: 12, color: c.blue });
              p.seg(A[0], A[1], B[0], B[1], { color: Theme.a('ink2', .45), width: 1.3, dash: [5, 5] });
              if (guard && showOpt) { const xo = opt(); p.path([A, [xo, 0], B], { color: Theme.a('gold', .95), width: 2, dash: [2, 5] }); }
              p.seg(x, 15, x, -15, { color: Theme.a('violet', .7), width: 1.2, dash: [3, 3] });
              const X = p.X(x), Y = p.Y(0);
              const a1 = Math.atan2(p.Y(A[1]) - Y, p.X(A[0]) - X), up = -Math.PI / 2;
              const a2 = Math.atan2(p.Y(B[1]) - Y, p.X(B[0]) - X), dn = Math.PI / 2;
              p.px(cx => {
                cx.lineWidth = 1.6; cx.strokeStyle = c.violet;
                cx.beginPath(); cx.arc(X, Y, 28, Math.min(a1, up), Math.max(a1, up)); cx.stroke();
                cx.beginPath(); cx.arc(X, Y, 28, Math.min(a2, dn), Math.max(a2, dn)); cx.stroke();
              });
              const angLabel = (s, a, b) => {
                const d = Math.abs(a - b);
                if (d < 0.1) return;
                const rr = U.clamp(11 / Math.sin(d / 2), 44, 92), m = (a + b) / 2;
                p.labelPx(s, X + rr * Math.cos(m), Y + rr * Math.sin(m), { align: 'center', size: 14, math: true, color: c.violet, bg: true });
              };
              angLabel('θ₁', a1, up);
              angLabel('θ₂', a2, dn);
              if (guard) p.path([A, P, B], { color: c.accent, width: 2.4 });
              else { p.path([A, P, B], { color: Theme.a('gold', .3), width: 9 }); p.path([A, P, B], { color: c.gold, width: 2.4 }); }
              if (rt > 0 && guard) {
                const t = rt;
                const m = runner(x, t), s = runner(straightX(), t);
                p.dot(s[0], s[1], { color: c.ink2, r: 5.5 });
                p.dot(m[0], m[1], { color: c.accent, r: 6.5 });
                p.labelPx('t = ' + U.fmt(t, 1, { fixed: true }) + ' s', p.W - 10, 14, { align: 'right', size: 12.5, color: c.ink2, num: true, bg: true });
              }
              p.dot(A[0], A[1], { color: c.ink, r: 6 });
              p.label(guard ? '救生员 A' : '光源 A', A[0], A[1], { dy: -16, align: 'center', size: 12, color: c.ink, bg: true });
              p.dot(B[0], B[1], { color: c.blue, r: 6 });
              p.label(guard ? '落水者 B' : '水中一点 B', B[0], B[1], { dy: 17, align: 'center', size: 12, color: c.blue, bg: true });
              p.label('P', x, 0, { dx: 10, dy: 12, size: 14, math: true, color: c.accent });
            },
          });
          p.handle({ get: () => [entry(), 0], set: x => { px = U.clamp(x, -8, 74); stopRace(); update(); }, color: 'accent', hidden: () => mode === 'light' });
          p.handle({ get: () => A, set: (x, y) => { A = [U.clamp(x, -8, 74), U.clamp(y, 4, 37)]; update(); }, color: 'ink', hidden: () => mode !== 'light' });
          p.handle({ get: () => B, set: (x, y) => { B = [U.clamp(x, -8, 74), U.clamp(y, -33, -4)]; update(); }, color: 'blue', hidden: () => mode !== 'light' });

          const tp = new Plot(F.body, {
            xmin: -10, xmax: 76, ymin: 0, ymax: 1, height: 160, ylabel: '', xlabel: 'x',
            yfmt: v => (mode === 'guard' ? U.fmt(v, 1) : U.fmt(v * 1e9, 0)),
            draw(q) {
              const c = C(), x = entry(), xo = opt();
              q.fn(TT, { color: c.blue, width: 2.4 });
              if (showOpt || found || mode === 'light') {
                q.dot(xo, TT(xo), { color: c.gold, r: 4.5 });
                q.label('最快', xo, TT(xo), { dy: 15, align: 'center', size: 11.5, color: c.gold, bg: true });
              }
              q.vline(x, { color: Theme.a('accent', .45) });
              if (mode === 'light') q.dot(x, TT(x), { color: c.gold, r: 5 });
              q.labelPx(mode === 'guard' ? '总时间 T(x)（秒）' : '总时间 T(x)（纳秒）', q.W - 10, 14, { align: 'right', size: 12, color: c.ink2, bg: true });
            },
          });
          tp.handle({ get: () => [entry(), TT(entry())], set: x => { px = U.clamp(x, -8, 74); stopRace(); update(); }, color: 'accent', hidden: () => mode === 'light' });
          function fitT() {
            const lo = TT(opt());
            let hi = lo;
            for (let i = 0; i <= 80; i++) hi = Math.max(hi, TT(-10 + 86 * i / 80));
            hi = Math.min(hi, lo * 2.2);
            const d = hi - lo || lo * 0.1;
            tp.setView(-10, 76, lo - d * 0.14, hi + d * 0.06);
          }

          function stopRace() { if (race) { race.stop(); race = null; } rt = 0; }
          const go = W.btn('出发！', () => {
            stopRace();
            const end = Math.max(TT(px), TT(straightX())) + 0.8;
            race = p.animate(dt => { rt += dt * PLAY; if (rt >= end) { rt = end; race = null; p.request(); return false; } });
          }, { small: true, kind: 'primary', icon: 'playbtn' });
          const modeSeg = W.seg([{ label: '救生员', value: 'guard' }, { label: '光线', value: 'light' }], {
            value: mode,
            onChange: v => {
              mode = v; stopRace();
              if (mode === 'guard') { A = [0, 30]; B = [60, -25]; }
              const g = mode === 'guard';
              sv1.style.display = g ? '' : 'none'; sv2.style.display = g ? '' : 'none';
              go.style.display = g ? '' : 'none'; optT.style.display = g ? '' : 'none';
              update();
            },
          });
          const sv1 = W.slider({ label: '跑速 $v_1$', min: 3, max: 10, step: 0.1, value: v1, fmt: v => U.fmt(v, 1, { fixed: true }) + ' m/s', onInput: v => { v1 = v; stopRace(); update(); } });
          const sv2 = W.slider({ label: '游速 $v_2$', min: 0.5, max: 4, step: 0.1, value: v2, fmt: v => U.fmt(v, 1, { fixed: true }) + ' m/s', color: 'blue', onInput: v => { v2 = v; stopRace(); update(); } });
          const optT = el('label', { class: 'toggle' }, el('input', { type: 'checkbox' }), el('span', { class: 'tg' }), el('span', { class: 'small', text: '显示最快路线' }));
          optT.querySelector('input').addEventListener('change', e => { showOpt = e.target.checked; update(); });
          F.controls.append(modeSeg, go, optT, sv1, sv2);

          const ro = W.readouts(fig);
          const rT = W.readout('这条路线', { parent: ro, color: 'accent' });
          const rS = W.readout('走直线', { parent: ro });
          const rM = W.readout('最快可能', { parent: ro, color: 'gold' });
          const r1 = W.readout('$\\sin\\theta_1/v_1$', { parent: ro, color: 'violet' });
          const r2 = W.readout('$\\sin\\theta_2/v_2$', { parent: ro, color: 'violet' });
          const rA = W.readout('$\\theta_1\\ /\\ \\theta_2$', { parent: ro });
          function update() {
            const x = entry(), xo = opt(), [a, b] = spd();
            const s1 = (x - A[0]) / Math.hypot(x - A[0], A[1]), s2 = (B[0] - x) / Math.hypot(B[0] - x, B[1]);
            rT.set(fmtT(TT(x)));
            rS.set(fmtT(TT(straightX())));
            rM.set(fmtT(TT(xo)));
            if (mode === 'guard') {
              r1.setLabel('$\\sin\\theta_1/v_1$'); r2.setLabel('$\\sin\\theta_2/v_2$');
              r1.set(U.fmt(s1 / a, 4)); r2.set(U.fmt(s2 / b, 4));
            } else {
              r1.setLabel('$n_1\\sin\\theta_1$'); r2.setLabel('$n_2\\sin\\theta_2$');
              r1.set(U.fmt(N1 * s1, 4)); r2.set(U.fmt(N2 * s2, 4));
            }
            const deg = s => U.fmt(Math.abs(Math.asin(U.clamp(s, -1, 1))) * 180 / Math.PI, 1, { fixed: true }) + '°';
            rA.set(deg(s1) + ' / ' + deg(s2));
            if (mode === 'guard' && !found && Math.abs(x - xo) < 0.4) {
              found = true;
              ctx.award('e-snell');
              W.callout(msg, { kind: 'good', title: '找到了', text: `在最快的入水点，两个读数 $\\frac{\\sin\\theta_1}{v_1}$ 与 $\\frac{\\sin\\theta_2}{v_2}$ 恰好相等。改一改跑速和游速，再找一次——这个等式总成立。` });
            }
            fitT(); p.request(); tp.request();
          }
          update();
        },
      },

      /* ================= 趣题：易拉罐 ================= */
      {
        id: 'can', kind: 'puzzle', title: '易拉罐为什么不是"最省料"的形状',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const V = 355, RREAL = 3.3, HREAL = 12.2;
          const hOf = r => V / (Math.PI * r * r);
          const cost = (r, k) => 2 * V / r + 2 * k * Math.PI * r * r;
          const rOpt = k => Math.cbrt(V / (2 * k * Math.PI));
          let r = 5.4, k = 1, showMin = false, showK = false, tw = null;
          U.paras(text, [
            `一罐可乐，$355$ 毫升。如果你是罐头厂的工程师，要用**最少的铝皮**做一个装得下 $355\\ \\text{cm}^3$ 的圆柱形罐子，它该是什么形状？`,
            `太扁，上下两个圆盖太大；太高，侧面又太长。先猜一猜：`,
          ]);
          W.quiz(text, {
            q: '表面积最小的圆柱，高 $h$ 和底面半径 $r$ 是什么关系？',
            options: ['矮胖：$h=r$', '高恰好等于直径：$h=2r$', '略高：$h=3r$', '瘦高，像易拉罐那样：$h\\approx3.7r$'],
            answer: 1,
            explain: '从侧面看，最省料的罐子是一个**正方形**。右图的金点就是它。',
            wrongExplain: '最省料的罐子，高恰好等于直径——从侧面看是一个**正方形**。右图的金点就是它。',
            onResult: () => { showMin = true; redraw(); },
          });
          const r1 = rOpt(1);
          W.reveal(text, {
            label: '揭晓：动笔算一算',
            text: [
              `容积固定：$\\pi r^2h=V$，所以 $h=\\dfrac{V}{\\pi r^2}$。`,
              `表面积 = 上下两个圆 + 一圈侧面：$$A(r)=2\\pi r^2+2\\pi rh=2\\pi r^2+\\frac{2V}{r}.$$`,
              `求导，令它为零：$$A'(r)=4\\pi r-\\frac{2V}{r^2}=0\\;\\Longrightarrow\\;V=2\\pi r^3.$$`,
              `代回去：$h=\\dfrac{V}{\\pi r^2}=\\dfrac{2\\pi r^3}{\\pi r^2}=2r$。对 $355$ 毫升，$r\\approx${U.fmt(r1, 2)}$ cm，$h\\approx${U.fmt(2 * r1, 2)}$ cm。`,
            ],
            onReveal: () => { showMin = true; tweenR(r1); },
          });
          U.paras(text, [
            `可你手里的易拉罐，半径约 $${U.fmt(RREAL, 1)}$ cm、高约 $${U.fmt(HREAL, 1)}$ cm——比"最优"瘦高得多。难道罐头厂的工程师不会求导？`,
          ]);
          W.reveal(text, {
            label: '揭晓：工程师的账本',
            text: [
              `工程师在乎的不是面积，而是**成本**。罐壁可以压得极薄；顶盖要装拉环、扛住气压，罐底要冲压成向里拱起的形状，它们都比罐壁厚得多——大约厚两三倍。`,
              `设顶盖和罐底每平方厘米的用料是侧壁的 $k$ 倍，总用料就是 $$2\\pi rh+k\\cdot2\\pi r^2,$$ 同样求导，最省料的形状变成 $$h=2k\\,r.$$`,
              `右图多了一个 $k$ 滑块。$k=2$ 时，最省料的罐子半径约 $${U.fmt(rOpt(2), 2)}$ cm、高约 $${U.fmt(4 * rOpt(2), 1)}$ cm，已经和真罐子差不多高了。`,
            ],
            onReveal: () => {
              showK = true; sk.style.display = '';
              const k0 = k;
              U.tween(800, e => { k = k0 + (2 - k0) * e; sk.value = k; r = rOpt(k); sr.value = r; redraw(); });
            },
          });
          W.callout(text, {
            kind: 'think', title: '先想清楚要让什么最小',
            text: `真罐子顶部收口、底部内凹，还要留出一点空隙，所以它比同样容积的理想圆柱还要高一些。再加上瘦高的罐子更好握、更省货架……\n\n求导只是最后一步。先想清楚"**到底要让什么最小**"，往往才是最难、也最重要的一步。`,
          });

          const F = W.figure(fig, { title: '355 毫升的罐子' });
          const CX = 6.6, CXR = 17.2;
          function canPath(g, p, cx, R, H) {
            const ex = p.sx(R), ey = p.sy(R * 0.26), X = p.X(cx), T = p.Y(H), Bt = p.Y(0);
            g.beginPath();
            g.moveTo(X - ex, T); g.lineTo(X - ex, Bt);
            g.ellipse(X, Bt, ex, ey, 0, Math.PI, 0, true);
            g.lineTo(X + ex, T);
            g.ellipse(X, T, ex, ey, 0, 0, Math.PI, true);
            g.closePath();
          }
          const cp = new Plot(F.body, {
            xmin: -1, xmax: 21.4, ymin: -2.2, ymax: 18, equal: true, grid: false, axes: false, height: 280,
            draw(p) {
              const c = C(), H = hOf(r);
              p.seg(-2, 0, 24, 0, { color: Theme.a('ink2', .35), width: 1 });
              // 真实易拉罐（轮廓）
              const real = [[2.55, 0], [3.3, 0.75], [3.3, 10.7], [2.72, 11.75], [2.75, HREAL]];
              const pts = real.map(([u, y]) => [CXR - u, y]).concat(real.slice().reverse().map(([u, y]) => [CXR + u, y]));
              p.path(pts, { color: Theme.a('ink2', .55), width: 1.3, dash: [4, 3] });
              p.px(g => { g.beginPath(); g.ellipse(p.X(CXR), p.Y(HREAL), p.sx(2.75), p.sy(0.7), 0, 0, Math.PI * 2); g.strokeStyle = Theme.a(c.ink2, .55); g.setLineDash([4, 3]); g.lineWidth = 1.2; g.stroke(); g.setLineDash([]); });
              p.label('真实的易拉罐', CXR, -0.9, { align: 'center', size: 11.5, color: c.muted });
              // 现在的罐子
              p.px(g => {
                canPath(g, p, CX, r, H);
                const grd = g.createLinearGradient(p.X(CX - r), 0, p.X(CX + r), 0);
                grd.addColorStop(0, Theme.a(c.ink2, .16)); grd.addColorStop(0.35, Theme.a(c.ink2, .05)); grd.addColorStop(1, Theme.a(c.ink2, .22));
                g.fillStyle = grd; g.fill();
                g.strokeStyle = c.ink2; g.lineWidth = 1.4; g.stroke();
                g.beginPath(); g.ellipse(p.X(CX), p.Y(H), p.sx(r), p.sy(r * 0.26), 0, 0, Math.PI * 2);
                g.fillStyle = Theme.a(c.blue, .14); g.fill(); g.stroke();
              });
              p.seg(CX, H, CX + r, H, { color: c.accent, width: 1.6 });
              p.label('r = ' + U.fmt(r, 2), CX + r / 2, H, { dy: -14, align: 'center', size: 12, color: c.accent, bg: true });
              p.measure(CX + r + 0.9, 0, CX + r + 0.9, H, 'h = ' + U.fmt(H, 2), { color: c.blue, label: { math: false, size: 12 } });
            },
          });
          const ap = new Plot(F.body, {
            xmin: 2.2, xmax: 6.9, ymin: 0, ymax: 1, height: 180, xlabel: 'r', ylabel: '',
            draw(q) {
              const c = C();
              q.fn(t => 2 * V / t, { color: Theme.a('violet', .6), width: 1.4, dash: [5, 4] });
              q.fn(t => 2 * k * Math.PI * t * t, { color: Theme.a('gold', .8), width: 1.4, dash: [5, 4] });
              q.fn(t => cost(t, k), { color: c.blue, width: 2.6 });
              if (showMin) {
                const ro = rOpt(k);
                q.dot(ro, cost(ro, k), { color: c.gold, r: 5 });
                q.label('最省料', ro, cost(ro, k), { dy: 16, align: 'center', size: 11.5, color: c.gold, bg: true });
              }
              q.labelPx(showK ? '用料 = 侧面 + k × 两个圆盖' : '表面积 = 侧面 + 两个圆盖', q.W * 0.55, 14, { align: 'center', size: 12, color: c.blue, bg: true });
              q.labelPx('侧面', q.X(2.32), q.Y(2 * V / 2.32) + 12, { size: 11, color: c.violet });
              q.labelPx(showK ? 'k × 圆盖' : '圆盖', q.X(6.8), q.Y(2 * k * Math.PI * 6.8 * 6.8) + 12, { size: 11, color: c.gold, align: 'right' });
            },
          });
          ap.handle({ get: () => [r, cost(r, k)], set: x => setR(x), color: 'accent' });

          const sr = W.slider({ label: '半径 $r$', min: 2.6, max: 6.5, step: 0.01, value: r, fmt: v => U.fmt(v, 2, { fixed: true }) + ' cm', onInput: v => setR(v) });
          const sk = W.slider({ label: '圆盖厚度倍数 $k$', min: 1, max: 3, step: 0.05, value: k, fmt: v => U.fmt(v, 2, { fixed: true }), color: 'gold', onInput: v => { k = v; redraw(); } });
          sk.style.display = 'none';
          const realBtn = W.btn('真罐子的半径', () => tweenR(RREAL), { small: true });
          F.controls.append(sr, sk, realBtn);

          const ro = W.readouts(fig);
          const rr = W.readout('半径 $r$', { parent: ro });
          const rh = W.readout('高 $h$', { parent: ro, color: 'blue' });
          const rq = W.readout('$h/r$', { parent: ro, color: 'accent' });
          const rc = W.readout('用料（cm²）', { parent: ro });
          const rb = W.readout('最省料时 $h/r$', { parent: ro, color: 'gold' });
          function setR(v) { if (tw) { tw.stop(); tw = null; } r = U.clamp(v, 2.6, 6.5); sr.value = r; redraw(); }
          function tweenR(target) {
            if (tw) tw.stop();
            const r0 = r;
            tw = U.tween(700, e => { r = r0 + (target - r0) * e; sr.value = r; redraw(); }, () => { tw = null; });
          }
          function redraw() {
            const H = hOf(r);
            rr.set(U.fmt(r, 2, { fixed: true }) + ' cm');
            rh.set(U.fmt(H, 2, { fixed: true }) + ' cm');
            rq.set(U.fmt(H / r, 2, { fixed: true }));
            rc.set(U.fmt(cost(r, k), 1, { fixed: true }));
            rb.set(showMin ? U.fmt(2 * k, 2, { fixed: true }) : '?');
            const lo = cost(rOpt(k), k);
            ap.setView(2.2, 6.9, 0, Math.min(Math.max(cost(2.2, k), cost(6.9, k)), lo * 2.3) * 1.06);
            cp.request(); ap.request();
          }
          redraw();
        },
      },

      /* ================= 6 挑战：雾中寻峰 ================= */
      {
        id: 'fog', kind: 'challenge', title: '雾中寻峰', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `起雾了。你看不见山的形状，只能**探测**：在图上某处点一下，就在那里立起一根测杆，得到那一点的**高度**和**坡度**（一小段朱色的切线）。`,
            `每座山只有 **6 次**探测机会。探测之后，切换到"**插旗**"，在你认为的**最高峰**处插上旗子——离真正的峰顶不超过 $0.15$ 就算成功。一共三座山。`,
          ]);
          W.callout(text, {
            kind: 'think', title: '探路的诀窍',
            text: `坡度为正，峰在右边；坡度为负，峰在左边。如果相邻两次探测的坡度**一正一负**，它们之间一定藏着一个峰。\n\n但要当心：那可能只是一座**小山包**。真正的最高峰，也许在别处。`,
          });
          const status = el('div');
          text.appendChild(status);

          const BUDGET = 6, TOL = 0.15, ROUNDS = 3;
          let round = 0, M = makeMountain(), probes = [], flag = null, revealed = false, mode = 'probe', hoverX = null, fog = 1, finished = false;
          let used = 0, wins = 0, ft = 0;
          const results = [];

          const F = W.figure(fig, { title: '雾中的山' });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 10.3, ymin: -0.7, ymax: 6.4, height: 340, xlabel: 'x', ylabel: 'h', cursor: 'crosshair',
            draw(p) {
              const c = C();
              if (fog < 1) {
                const a = 1 - fog;
                p.shade(M.h, 0, 10, { fill: Theme.a('green', .16 * a) });
                p.fn(M.h, { color: c.green, width: 2.2, alpha: a, from: 0, to: 10 });
              }
              if (fog > 0) {
                p.px(cx => {
                  for (let i = 0; i < 8; i++) {
                    const wx = ((i * 1.73 + ft * 0.12 * (1 + i % 3)) % 12.4) - 1.2;
                    const wy = 0.7 + (i * 0.83) % 4.9;
                    cx.fillStyle = Theme.a(c.ink2, 0.035 * fog);
                    cx.beginPath();
                    cx.ellipse(p.X(wx), p.Y(wy), p.sx(2.3), p.sy(0.42), 0, 0, Math.PI * 2);
                    cx.fill();
                  }
                });
              }
              p.seg(0, 0, 10, 0, { color: c.ink2, width: 1.4 });
              if (hoverX != null && !revealed && mode === 'probe') p.vline(hoverX, { color: Theme.a('blue', .45), dash: [3, 4] });
              probes.forEach(q => {
                p.seg(q.x, 0, q.x, q.y, { color: Theme.a('ink2', .5), width: 1, dash: [3, 3] });
                tangent(p, q.x, q.y, q.m, 24, { color: c.accent, width: 2.4 });
                p.dot(q.x, q.y, { color: c.blue, r: 4.5 });
                p.label((q.m >= 0 ? '+' : '−') + U.fmt(Math.abs(q.m), 2), q.x, q.y, { dy: -17, align: 'center', size: 11.5, color: c.accent, num: true, bg: true });
              });
              if (flag != null) {
                p.seg(flag, 0, flag, 1.5, { color: c.ink, width: 2 });
                p.poly([[flag, 1.5], [flag + 0.55, 1.29], [flag, 1.08]], { fill: c.gold });
              }
              if (revealed) {
                p.dot(M.peakX, M.peakY, { color: c.gold, r: 6, halo: true });
                p.label('峰顶', M.peakX, M.peakY, { dy: -20, align: 'center', size: 12.5, color: c.gold, bg: true });
                if (flag != null) p.measure(flag, -0.35, M.peakX, -0.35, '差 ' + U.fmt(Math.abs(flag - M.peakX), 2), { color: c.ink2, label: { math: false, size: 12 } });
              }
            },
          });
          p.animate(dt => { ft += dt; });
          p.pointer({
            down: x => onClick(x),
            move: x => { hoverX = U.clamp(x, 0, 10); },
            leave: () => { hoverX = null; },
          });

          const modeSeg = W.seg([{ label: '探测', value: 'probe' }, { label: '插旗', value: 'flag' }], { value: 'probe', onChange: v => { mode = v; refresh(); } });
          const confirm = W.btn('确认插旗', () => reveal(), { kind: 'primary', small: true, icon: 'check' });
          const nextBtn = W.btn('下一座山', () => nextRound(), { kind: 'accent', small: true, icon: 'right' });
          F.controls.append(modeSeg, confirm, nextBtn);

          const ro = W.readouts(fig);
          const rR = W.readout('第几座山', { parent: ro });
          const rP = W.readout('剩余探测', { parent: ro, color: 'blue' });
          const rW = W.readout('成功', { parent: ro, color: 'green' });
          const tbl = W.table(fig, ['山', '探测', '旗子', '峰顶', '误差', '结果']);

          function onClick(x) {
            if (revealed || finished) return;
            x = U.clamp(x, 0, 10);
            if (mode === 'probe') {
              if (probes.length >= BUDGET) { mode = 'flag'; modeSeg.value = 'flag'; flag = x; refresh(); return; }
              if (probes.some(q => Math.abs(q.x - x) < 0.02)) return;
              probes.push({ x, y: M.h(x), m: U.deriv(M.h, x) });
              if (probes.length >= BUDGET) { mode = 'flag'; modeSeg.value = 'flag'; ctx.toast('探测次数用完了——去插旗吧'); }
            } else {
              flag = x;
            }
            refresh();
          }
          function reveal() {
            if (flag == null || revealed) return;
            revealed = true;
            const err = Math.abs(flag - M.peakX), ok = err < TOL;
            used += probes.length;
            if (ok) wins++;
            results.push([round + 1, probes.length, U.fmt(flag, 2), U.fmt(M.peakX, 2), U.fmt(err, 2), ok ? '<span class="hl-green">成功</span>' : '<span class="hl-accent">偏了</span>']);
            tbl.rows(results);
            U.tween(900, k => { fog = 1 - k; });
            status.innerHTML = '';
            if (ok) W.callout(status, { kind: 'good', title: '插中了', text: `旗子离峰顶只差 $${U.fmt(err, 2)}$。` + (probes.length < BUDGET ? `还省下了 ${BUDGET - probes.length} 次探测。` : '') });
            else {
              const slope = U.deriv(M.h, flag);
              const local = Math.abs(slope) < 0.35 && M.h(flag) < M.peakY - 0.3;
              W.callout(status, {
                kind: 'think', title: '偏了一点',
                text: local ? '你找到的是一座**小山包**——它也是一个峰（坡度为零），但不是最高的那一个。下一座山，记得多看看别处。'
                  : `旗子离峰顶差了 $${U.fmt(err, 2)}$。靠近峰顶时坡度会越来越接近 $0$：在坡度一正一负的两点之间再探一次，就能把范围缩小一半。`,
              });
            }
            if (round >= ROUNDS - 1) finish();
            refresh();
          }
          function nextRound() {
            round++;
            M = makeMountain();
            probes = []; flag = null; revealed = false; fog = 1; mode = 'probe'; modeSeg.value = 'probe';
            status.innerHTML = '';
            refresh();
          }
          function finish() {
            finished = true;
            const stars = wins === 3 ? (used <= 14 ? 3 : 2) : wins === 2 ? 1 : 0;
            if (stars) ctx.stars(stars);
            ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '登山报告' }), W.starsRow(stars)),
              el('p', { html: '三座山插中 <b>' + wins + '</b> 座，共用探测 <b>' + used + '</b> 次。' + (stars === 3 ? '雾再大也难不倒你。' : wins === 3 ? '全部插中！少用几次探测（不超过 14 次）就能拿满三星。' : '坡度会指路——相信它，也别忘了提防小山包。') }));
            r.appendChild(W.btn('再爬一次', () => {
              round = 0; used = 0; wins = 0; finished = false; results.length = 0; tbl.rows([]);
              M = makeMountain(); probes = []; flag = null; revealed = false; fog = 1; mode = 'probe'; modeSeg.value = 'probe';
              status.innerHTML = ''; refresh();
            }, { small: true, kind: 'quiet', icon: 'refresh' }));
            status.appendChild(r);
          }
          function refresh() {
            rR.set((round + 1) + ' / ' + ROUNDS);
            rP.set(String(BUDGET - probes.length));
            rW.set(String(wins));
            confirm.disabled = flag == null || revealed;
            nextBtn.style.display = revealed && !finished ? '' : 'none';
            modeSeg.style.pointerEvents = revealed ? 'none' : '';
            modeSeg.style.opacity = revealed ? '.5' : '';
            F.setCaption(revealed ? '雾散了。绿色是山的真实形状。' : mode === 'probe' ? '在图上点一下：立一根测杆。' : '在图上点一下：把旗子插在那里（可以反复调整），然后确认。');
          }
          refresh();
        },
      },

      /* ================= 高观点：最速降线 ================= */
      {
        id: 'brachisto', kind: 'deep', title: '最速降线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `这一章，我们一直在"一个数"里找最好：剪多大的角，从哪里下水。最后来看一个大胆得多的问题——在**所有曲线**里找最好的那一条。`,
            `1696 年，约翰·伯努利向全欧洲的数学家下了一封战书：从 $A$ 到更低、更远的 $B$ 修一条光滑的轨道，让珠子只靠重力、无摩擦地滑下去。**哪一条轨道用时最短？**`,
            `直线最短，可珠子起步太慢；先陡降、再放平，前面能攒足速度——但降得太猛，路又太长。答案是一条叫**摆线**的曲线：一个圆沿直线滚动时，圆周上一点画出的轨迹。`,
            `珠子下降高度 $y$ 时，速度由能量守恒决定：$v=\\sqrt{2gy}$。程序把每条轨道切成一千多小段，把每一段的"长度 ÷ 速度"实时加起来，就得到用时。`,
            `按"**放珠子**"看三条轨道比赛（慢放一半）。拖动 $B$，看看摆线是不是总赢。再打开"**你的轨道**"，拖动两个金色控制点，设计一条自己的轨道——你能打败摆线吗？`,
          ]);
          W.callout(text, {
            kind: 'deep', title: '变分法',
            text: `本章前面找的是让函数最小的**数** $x$；这里找的是让"用时"最小的**函数** $y(x)$。研究这类问题的数学叫**变分法**。\n\n把"导数为零"推广到函数的世界，就得到欧拉–拉格朗日方程。物理学里的"最小作用量原理"就建立在它上面：许多自然规律，都可以说成"某个量取了最小值"。`,
          });
          W.callout(text, {
            kind: 'note', title: '伯努利的妙招',
            text: `约翰·伯努利的解法借用了光：把空间切成许多水平薄层，越往下珠子越快，就像光穿过一层层越来越"快"的介质。在每个界面上，光都满足折射定律 $\\frac{\\sin\\theta}{v}=$ 常数——正是救生员那一幕的公式。\n\n打开"**分层**"，看看摆线上各处的 $\\frac{\\sin\\theta}{v}$ 是不是真的相等（$\\theta$ 是轨道与竖直方向的夹角）。`,
          });
          U.paras(text, [`据说牛顿收到挑战信后，一个晚上就解了出来，匿名寄回。伯努利一看便说："我从爪印认出了狮子。"`]);

          const G = 9.8, N = 1400, SPOTS = [0.3, 0.55, 0.8];
          const COL = { line: 'ink2', arc: 'blue', cyc: 'accent', mine: 'gold' };
          let B = [3, -1.5], C1 = [0.35, -1.75], C2 = [1.8, -1.95], mine = false, layers = false;
          let TR = [], cyc = null, tr = 0, raceLoop = null;
          function cycloid(L, H) {
            let lo = 1e-6, hi = 2 * Math.PI - 1e-6;
            const q = L / H;
            for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if ((m - Math.sin(m)) / (1 - Math.cos(m)) > q) hi = m; else lo = m; }
            const phi = (lo + hi) / 2;
            return { phi, R: H / (1 - Math.cos(phi)) };
          }
          /** 沿参数曲线 P(s)（s∈[0,1]）累加用时；每一小段按匀加速直线处理：Δt = 2Δs / (v₀+v₁) */
          function build(P) {
            const xs = new Float64Array(N + 1), ys = new Float64Array(N + 1), ts = new Float64Array(N + 1);
            for (let i = 0; i <= N; i++) { const u = i / N, q = P(u * u); xs[i] = q[0]; ys[i] = q[1]; }
            let stuck = false;
            for (let i = 1; i <= N; i++) {
              if (stuck || ys[i] > 1e-9) { stuck = true; ts[i] = Infinity; continue; }
              const l = Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]);
              const v0 = Math.sqrt(2 * G * Math.max(0, -ys[i - 1])), v1 = Math.sqrt(2 * G * Math.max(0, -ys[i]));
              ts[i] = ts[i - 1] + (v0 + v1 > 0 ? 2 * l / (v0 + v1) : (l > 1e-12 ? Infinity : 0));
            }
            return { xs, ys, ts, T: ts[N], stuck };
          }
          const bez = s => {
            const a = (1 - s) * (1 - s) * (1 - s), b = 3 * (1 - s) * (1 - s) * s, c2 = 3 * (1 - s) * s * s, d = s * s * s;
            return [b * C1[0] + c2 * C2[0] + d * B[0], b * C1[1] + c2 * C2[1] + d * B[1]];
          };
          function rebuild() {
            const L = B[0], H = -B[1];
            cyc = cycloid(L, H);
            const Rc = (L * L + H * H) / (2 * L), tB = Math.atan2(H / Rc, 1 - L / Rc), cy = cyc;
            const defs = [
              { id: 'line', P: s => [L * s, -H * s] },
              { id: 'arc', P: s => [Rc * (1 - Math.cos(tB * s)), -Rc * Math.sin(tB * s)] },
              { id: 'cyc', P: s => { const ph = cy.phi * s; return [cy.R * (ph - Math.sin(ph)), -cy.R * (1 - Math.cos(ph))]; } },
            ];
            if (mine) defs.push({ id: 'mine', P: bez });
            TR = defs.map(d => Object.assign(d, build(d.P)));
          }
          /** t 时刻珠子在轨道上的位置：[x, y, 浮点下标] */
          function at(T, t) {
            const ts = T.ts;
            if (!(t > 0)) return [T.xs[0], T.ys[0], 0];
            if (t >= T.T) return [T.xs[N], T.ys[N], N];
            let lo = 0, hi = N;
            while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ts[m] <= t) lo = m; else hi = m; }
            if (!isFinite(ts[hi])) return [T.xs[lo], T.ys[lo], lo];
            const k = (t - ts[lo]) / (ts[hi] - ts[lo] || 1);
            return [T.xs[lo] + (T.xs[hi] - T.xs[lo]) * k, T.ys[lo] + (T.ys[hi] - T.ys[lo]) * k, lo + k];
          }
          const track = id => TR.find(T => T.id === id);
          function snell(T, s) {
            const i = Math.round(Math.sqrt(s) * N);
            const dx = T.xs[i + 1] - T.xs[i - 1], dy = T.ys[i + 1] - T.ys[i - 1];
            return { x: T.xs[i], y: T.ys[i], sin: Math.abs(dx) / Math.hypot(dx, dy), v: Math.sqrt(2 * G * -T.ys[i]), dx, dy };
          }
          rebuild();

          const F = W.figure(fig, { title: '三条轨道的比赛' });
          const p = new Plot(F.body, {
            xmin: -0.35, xmax: 4.75, ymin: -2.75, ymax: 0.5, equal: true, grid: false, axes: false, height: 320,
            draw(p) {
              const c = C();
              p.seg(-1, 0, 6, 0, { color: Theme.a('ink2', .35), width: 1, dash: [2, 4] });
              if (layers) for (let d = 0.25; d < 3; d += 0.25) p.seg(-1, -d, 6, -d, { color: Theme.a('blue', .2), width: 1 });
              const cT = track('cyc');
              // 生成摆线的滚动圆
              const cb = at(cT, tr), ph = cyc.phi * Math.pow(cb[2] / N, 2);
              p.circle(cyc.R * ph, -cyc.R, cyc.R, { color: Theme.a('accent', .3), width: 1, dash: [3, 4] });
              p.seg(cyc.R * ph, -cyc.R, cb[0], cb[1], { color: Theme.a('accent', .3), width: 1 });
              TR.forEach(T => {
                const pts = [];
                for (let i = 0; i <= N; i += 4) { if (T.ys[i] > 1e-9) break; pts.push([T.xs[i], T.ys[i]]); }
                if (!T.stuck) pts.push([T.xs[N], T.ys[N]]);
                p.path(pts, { color: Theme.c[COL[T.id]], width: T.id === 'cyc' ? 2.8 : 2.1 });
              });
              if (mine) {
                const mT = track('mine');
                const pts = []; for (let i = 0; i <= N; i += 4) pts.push([mT.xs[i], mT.ys[i]]);
                if (mT.stuck) p.path(pts, { color: Theme.a('gold', .35), width: 1.4, dash: [4, 4] });
                p.seg(0, 0, C1[0], C1[1], { color: Theme.a('gold', .55), width: 1, dash: [3, 3] });
                p.seg(B[0], B[1], C2[0], C2[1], { color: Theme.a('gold', .55), width: 1, dash: [3, 3] });
              }
              if (layers) {
                SPOTS.forEach(s => {
                  const q = snell(cT, s), n = Math.hypot(q.dx, q.dy);
                  p.seg(q.x, q.y + 0.32, q.x, q.y - 0.32, { color: Theme.a('violet', .7), width: 1, dash: [2, 3] });
                  p.seg(q.x - q.dx / n * 0.32, q.y - q.dy / n * 0.32, q.x + q.dx / n * 0.32, q.y + q.dy / n * 0.32, { color: c.violet, width: 1.8 });
                  p.dot(q.x, q.y, { color: c.violet, r: 3.5 });
                });
              }
              TR.forEach(T => { const q = at(T, tr); p.dot(q[0], q[1], { color: Theme.c[COL[T.id]], r: 6 }); });
              p.dot(0, 0, { color: c.ink, r: 4.5 });
              p.label('A', 0, 0, { dx: -12, dy: -12, math: true, size: 16, color: c.ink });
              p.label('B', B[0], B[1], { dx: 15, dy: 12, math: true, size: 16, color: c.ink });
              p.labelPx('t = ' + U.fmt(tr, 2, { fixed: true }) + ' s', p.W - 10, 14, { align: 'right', size: 12.5, color: c.muted, num: true, bg: true });
            },
          });
          const changed = () => { if (raceLoop) { raceLoop.stop(); raceLoop = null; } tr = 0; rebuild(); update(); };
          p.handle({ get: () => B, set: (x, y) => { B = [U.clamp(x, 0.6, 4.5), U.clamp(y, -2.5, -0.3)]; changed(); }, color: 'ink' });
          p.handle({ get: () => C1, set: (x, y) => { C1 = [U.clamp(x, -0.25, 4.6), U.clamp(y, -2.65, 0.4)]; changed(); }, color: 'gold', hidden: () => !mine });
          p.handle({ get: () => C2, set: (x, y) => { C2 = [U.clamp(x, -0.25, 4.6), U.clamp(y, -2.65, 0.4)]; changed(); }, color: 'gold', hidden: () => !mine });

          function race() {
            if (raceLoop) raceLoop.stop();
            tr = 0;
            const end = Math.max(...TR.map(T => (isFinite(T.T) ? T.T : 0))) + 0.35;
            raceLoop = p.animate(dt => { tr += dt * 0.5; if (tr >= end) { tr = end; raceLoop = null; update(); return false; } });
          }
          const toggle = (label, on) => {
            const t = el('label', { class: 'toggle' }, el('input', { type: 'checkbox' }), el('span', { class: 'tg' }), el('span', { class: 'small', text: label }));
            t.querySelector('input').addEventListener('change', e => on(e.target.checked));
            return t;
          };
          F.controls.append(
            W.btn('放珠子！', race, { small: true, kind: 'primary', icon: 'playbtn' }),
            toggle('你的轨道', v => { mine = v; changed(); }),
            toggle('分层', v => { layers = v; update(); }),
            W.btn('B 回原处', () => { B = [3, -1.5]; changed(); }, { small: true, kind: 'quiet', icon: 'refresh' }));

          const ro = W.readouts(fig);
          const RO = {
            line: W.readout('直线', { parent: ro }),
            arc: W.readout('圆弧', { parent: ro, color: 'blue' }),
            cyc: W.readout('摆线', { parent: ro, color: 'accent' }),
            mine: W.readout('你的轨道', { parent: ro, color: 'gold' }),
          };
          const rSn = W.readout('摆线上三处的 $\\sin\\theta/v$', { parent: ro, color: 'violet' });
          function update() {
            const best = Math.min(...TR.map(T => T.T)), cT = track('cyc');
            RO.mine.style.display = mine ? '' : 'none';
            rSn.style.display = layers ? '' : 'none';
            TR.forEach(T => {
              let s = isFinite(T.T) ? U.fmt(T.T, 3, { fixed: true }) + ' s' : '到不了 B';
              if (isFinite(T.T) && T.T === best) s += ' ★';
              if (T.id === 'mine' && isFinite(T.T) && T.T > best) s += '（慢 ' + U.fmt((T.T / cT.T - 1) * 100, 1) + '%）';
              RO[T.id].set(s);
            });
            rSn.set(SPOTS.map(s => { const q = snell(cT, s); return U.fmt(q.sin / q.v, 4, { fixed: true }); }).join(' · '));
            F.setCaption(`摆线：数值累加 ${U.fmt(cT.T, 4, { fixed: true })} s，理论值 $\\varphi\\sqrt{R/g}=${U.fmt(cyc.phi * Math.sqrt(cyc.R / G), 4, { fixed: true })}$ s。虚线圆是生成摆线的滚动圆。`);
            p.request();
          }
          update();
        },
      },

      /* ================= 7 收获 ================= */
      {
        id: 'summit', kind: 'reward', title: '里程碑：误差的上限',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到开普勒：最好的桶，就藏在导数为零的地方；而在它附近，变化慢得几乎看不出来。',
              '这件事对终极问题同样要紧。计算器承诺"误差小于 $10^{-10}$"，就得知道近似的**最大误差**——这是一个求最大值的问题。',
              '举个例子：用 $x$ 近似 $\\sin x$，在 $0$ 到 $\\frac\\pi4$ 之间，误差 $e(x)=x-\\sin x$ 最大是多少？$e\'(x)=1-\\cos x\\ge0$，误差一路增大，最坏的情况在端点：$e\\big(\\tfrac\\pi4\\big)=0.0783\\ldots$',
              '只对了一位。最后一章要把这个误差压到 $10^{-10}$ 以下——办法，是让近似不只贴住切线，还贴住曲线弯曲的方式。',
            ],
            notes: [
                `$f'(x)>0$ 处函数递增（上坡），$f'(x)<0$ 处递减（下坡）。`,
                `光滑曲线的峰和谷都满足 $f'(x_0)=0$，这样的点叫**驻点**；但驻点不一定是峰谷（如 $x^3$ 在 $0$ 处）。`,
                `$f'$ 由正变负是峰，由负变正是谷；也可以看 $f''(x_0)$ 的正负。`,
                `$f''>0$ 开口向上 $\\cup$，$f''<0$ 开口向下 $\\cap$；$f''$ 变号的点是**拐点**。`,
                `求最大最小：写出函数，求导，令 $f'(x)=0$，再把这些点和端点比一比。`,
            ],
            next: '最后一章：只凭 $\\sin$ 在原点的全部导数，把 $\\sin 37^\\circ$ 算到第 10 位。',
          });
        },
      },
    ],
  });
})();
