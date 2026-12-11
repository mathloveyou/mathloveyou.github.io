/* =========================================================
   第三章 · 这里有多陡 —— 切线：导数的几何意义
   幕：
   1 坡度牌（叙事）
   2 放大，再放大（探索）
   3 割线变切线（讲解）              → 卡：导数
   4 抛物线上的直角（趣题）
   5 贴合切线（挑战，3 星）
   6 导函数（讲解）                  → 卡：导函数
   7 画出导函数（挑战，3 星）
   8 记号与切线方程（讲解）          → 卡：切线方程
   9 牛顿法：计算器怎样开平方（应用 · 数值计算）→ 卡：牛顿法
  10 抛物面天线与车灯（应用 · 光学）
  11 不可导的点（讲解）
  12 处处连续、处处不可导的怪物（高观点）
  13 圆的切线垂直于半径（证明）
  14 里程碑：导数与 √ 键（收获）
   ＋ 长镜头「放大、割线与导函数」插在第 6 幕之后（js/films/f3-tangent.js）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 't-deriv', chapter: 'tangent', name: '导数', formula: "f'(a)=\\lim_{h\\to0}\\dfrac{f(a+h)-f(a)}{h}", desc: '割线斜率的极限，也就是曲线在 $x=a$ 处切线的斜率。' });
  Book.card({ id: 't-fn', chapter: 'tangent', name: '导函数', formula: "x\\;\\longmapsto\\; f'(x)", desc: '把每一点的斜率收集起来，就得到一个新的函数。' });
  Book.card({ id: 't-line', chapter: 'tangent', name: '切线方程', formula: "y=f(a)+f'(a)\\,(x-a)", desc: '过点 $(a,f(a))$、斜率为 $f\'(a)$ 的直线。' });
  Book.card({ id: 't-newton', chapter: 'tangent', name: '牛顿法', formula: "x_{n+1}=x_n-\\dfrac{f(x_n)}{f'(x_n)}", desc: '沿切线滑到 $x$ 轴，得到更好的猜测；正确的位数大约每步翻一倍。' });

  /** 对称对数滑块：u∈[-1,1] → h，|h| ∈ [1e-3, hmax] */
  const H_LO = -3;
  const uToH = (u, hmax) => { const k = Math.log10(hmax) - H_LO; const s = u >= 0 ? 1 : -1; return s * Math.pow(10, H_LO + k * Math.abs(u)); };
  const hToU = (h, hmax) => { const k = Math.log10(hmax) - H_LO; return Math.sign(h || 1) * U.clamp((Math.log10(Math.abs(h)) - H_LO) / k, 0, 1); };

  /** 在点 P 处画直角记号：u1、u2 是两条边的方向（世界坐标），边长 px 像素 */
  function rightMark(p, P, u1, u2, px, color) {
    const X = p.X(P[0]), Y = p.Y(P[1]);
    const d1 = [p.sx(u1[0]), -p.sy(u1[1])], d2 = [p.sx(u2[0]), -p.sy(u2[1])];
    const n1 = Math.hypot(d1[0], d1[1]) || 1, n2 = Math.hypot(d2[0], d2[1]) || 1;
    const a = [d1[0] / n1 * px, d1[1] / n1 * px], b = [d2[0] / n2 * px, d2[1] / n2 * px];
    p.px(g => {
      g.beginPath();
      g.moveTo(X + a[0], Y + a[1]); g.lineTo(X + a[0] + b[0], Y + a[1] + b[1]); g.lineTo(X + b[0], Y + b[1]);
      g.strokeStyle = color; g.lineWidth = 1.4; g.setLineDash([]); g.stroke();
    });
  }
  /** 小开关 */
  function toggle(label, on, onChange) {
    const t = el('label', { class: 'toggle' }, el('input', { type: 'checkbox' }), el('span', { class: 'tg' }), el('span', { class: 'small', text: label }));
    const cb = t.querySelector('input');
    cb.checked = !!on;
    cb.addEventListener('change', () => onChange(cb.checked));
    return t;
  }
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  /** 科学记数：2.2×10⁻⁶ */
  const sci = (x, d = 1) => {
    if (x === 0) return '0';
    if (!isFinite(x)) return U.fmt(x);
    const ax = Math.abs(x);
    if (ax >= 1e-3 && ax < 1e5) return U.sig(x, d + 1);
    const [m, e] = x.toExponential(d).split('e');
    return m.replace('-', '−') + '×10' + String(+e).split('').map(ch => SUP[ch] || ch).join('');
  };
  /** 两个方向角之间的小圆弧（取不超过 π 的那一段） */
  function arcBetween(p, cx, cy, r, a1, a2, o) {
    let lo = Math.min(a1, a2), hi = Math.max(a1, a2);
    if (hi - lo > Math.PI) { const t = lo; lo = hi; hi = t + 2 * Math.PI; }
    p.arc(cx, cy, r, lo, hi, o);
  }

  Book.chapter({
    id: 'tangent',
    title: '这里有多陡',
    subtitle: '切线：导数的几何意义',
    question: '公路边的"陡坡 8%"，说的是每走 100 米升高 8 米。可真实的山路是弯的——**弯曲的路上，"这一点有多陡"该怎么量？**',
    blurb: '"陡坡 8%"只对直路说得通。弯曲的路上，"这一点"有多陡？量出来之后，还能拿它来开平方。',
    outro: '曲线放大后几乎是直线；那条直线就是切线，它的斜率就是**导数**。速度与坡度原来是同一件事——而沿着切线走，计算器的 $\\sqrt{\\ }$ 键亮了。',
    scenes: [
      /* ================= 1 叙事 ================= */
      {
        id: 'ridge', kind: 'story', title: '坡度牌',
        render(body, ctx) {
          const s = L.split(body);
          const F = W.figure(s.fig, { title: '一段山路的纵断面' });
          const f = x => 1.4 + 0.75 * Math.sin(0.9 * x + 0.3) + 0.3 * Math.sin(2.3 * x + 1) + 0.12 * Math.sin(5.1 * x);
          let xs = 1.2;
          const p = new Plot(F.body, {
            xmin: -0.2, xmax: 10.2, ymin: 0, ymax: 3, equal: true, grid: false, axes: false, height: 190,
            draw(p) {
              const c = C();
              p.shade(f, p.v.xmin, p.v.xmax, { fill: Theme.a('ink', .05), g: () => p.v.ymin });
              p.fn(f, { color: c.ink2, width: 1.8 });
              const m = U.deriv(f, xs);
              p.line(xs, f(xs), m, { span: 0.75, color: c.accent, width: 2 });
              p.seg(xs, f(xs), xs, f(xs) + 0.42, { color: c.ink2, width: 1.2 });
              p.poly([[xs, f(xs) + 0.42], [xs + 0.3, f(xs) + 0.34], [xs, f(xs) + 0.26]], { fill: c.accent });
              p.dot(xs, f(xs), { color: c.accent, r: 4 });
              p.label('坡度 ' + Math.round(m * 100) + '%', xs, f(xs) + 0.72, { align: 'center', size: 11.5, color: c.accent, bg: true });
            },
          });
          p.animate((dt, t) => { xs = 5 + 4.2 * Math.sin(t * 0.25); });
          F.setCaption('朱色短线是这一点的"方向"。它的斜率，就是牌子上该写的坡度。');
          U.paras(s.text, [
            '山区公路边常能看到这样的标志："陡坡 8%"。意思是每前进 100 米，升高 8 米——升高的高度 ÷ 水平距离，就是**坡度**。',
            '可这只对**直**路说得通。真实的山路是弯的，陡峭程度处处在变。"**这一点**有多陡"，该怎么量？',
            '这其实就是上一章"此刻有多快"换了一身衣服：把行程画成曲线，速度就是曲线在那一点的陡峭程度。',
            '17 世纪，这个问题困扰着一大批数学家。笛卡儿为了设计更好的透镜，需要知道曲线在每一点的方向；他在 1637 年写道，这是他所知道的几何问题里**最有用、最一般**的一个。',
            '这一章先学会量"这一点有多陡"，再用它点亮计算器上的第一个按键：$\\sqrt{\\ }$。',
          ]);
        },
      },

      /* ================= 2 探索：放大 ================= */
      {
        id: 'zoom', kind: 'play', title: '放大，再放大',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '上图是整段山路，下图是放大镜里的景象。拖动上图的圆点选一个位置，再把放大倍数一点点调高。',
            '放大到 100 倍、1000 倍、10000 倍……弯曲的山路，会变成什么样子？',
          ]);
          const insight = el('div');
          text.appendChild(insight);

          const FUN = {
            smooth: { f: x => 2 + 0.9 * Math.sin(0.9 * x + 0.3) + 0.35 * Math.sin(2.3 * x + 1), y: [0.2, 3.8] },
            corner: { f: x => 2 + 0.6 * Math.sin(0.8 * x) - 0.9 * Math.abs(x - 3.2), y: [-1.8, 3] },
          };
          let mode = 'smooth', a = 2.0, zoom = 1;
          const f = x => FUN[mode].f(x);

          const F = W.figure(fig, { title: '整段山路' });
          const big = new Plot(F.body, {
            xmin: -0.3, xmax: 6.6, ymin: 0.2, ymax: 3.8, height: 220,
            draw(p) {
              const c = C();
              p.fn(f, { color: c.blue });
              const w = 1.2 / zoom, fa = f(a);
              const pw = p.sx(w), ph = Math.max(pw * 0.6, 3);
              p.px(g => {
                g.strokeStyle = c.accent; g.lineWidth = 1.4; g.setLineDash([3, 3]);
                const cx = p.X(a), cy = p.Y(fa), hw = Math.max(pw, 6), hh = Math.max(ph, 4);
                g.strokeRect(cx - hw, cy - hh, hw * 2, hh * 2);
                g.setLineDash([]);
              });
              if (mode === 'corner') p.label('尖角', 3.2, f(3.2), { dy: -16, align: 'center', size: 11.5, color: c.muted });
            },
          });
          big.handle({
            get: () => [a, f(a)],
            set: x => { a = U.clamp(x, 0, 6.3); if (mode === 'corner' && Math.abs(a - 3.2) < 0.12) a = 3.2; update(); },
            color: 'accent',
          });
          const Z = W.figure(fig, { title: '放大镜' });
          const lens = new Plot(Z.body, {
            xmin: -1, xmax: 1, ymin: -1, ymax: 1, equal: true, height: 230, ticks: false, axes: false,
            draw(p) {
              const c = C();
              p.fn(f, { color: c.blue, width: 2.6, res: 1 });
              p.dot(a, f(a), { color: c.accent, r: 4.5 });
              p.labelPx('× ' + U.sig(zoom, 3), 12, 16, { size: 13, color: c.ink2, num: true });
              p.labelPx('视野宽度 ' + U.sig(p.v.xmax - p.v.xmin, 2), p.W - 12, 16, { align: 'right', size: 12, color: c.muted, num: true });
            },
          });
          const sl = W.slider({ label: '放大倍数', min: 1, max: 10000, log: true, value: 1, fmt: v => '×' + U.sig(v, 3), onInput: v => { zoom = v; update(); } });
          const seg = W.seg([{ label: '光滑的山路', value: 'smooth' }, { label: '有尖角的山路', value: 'corner' }], {
            value: mode, onChange: v => { mode = v; big.setView(-0.3, 6.6, ...FUN[mode].y); if (mode === 'corner') a = 3.2; update(); },
          });
          Z.controls.append(seg, sl);
          const ro = W.readouts(fig);
          const rb = W.readout('视野里的弯曲程度', { parent: ro, color: 'accent', big: true });
          const rs = W.readout('视野里的平均坡度', { parent: ro });
          function bend() {
            const v = lens.v, N = 200;
            const x0 = v.xmin, x1 = v.xmax, y0 = f(x0), y1 = f(x1);
            let dev = 0;
            for (let i = 1; i < N; i++) { const x = x0 + (x1 - x0) * i / N; dev = Math.max(dev, Math.abs(f(x) - (y0 + (y1 - y0) * (x - x0) / (x1 - x0)))); }
            return [dev / (x1 - x0), (y1 - y0) / (x1 - x0)];
          }
          function update() {
            const w = 1.2 / zoom, fa = f(a);
            lens.setView(a - w, a + w, fa - w * 0.7, fa + w * 0.7);
            lens.render();
            const [b, sl2] = bend();
            rb.set(U.fmt(b * 100, b * 100 < 0.1 ? 4 : 2) + ' %');
            rs.set(U.fmt(sl2, 4));
            big.request();
            insight.innerHTML = '';
            const atCorner = mode === 'corner' && Math.abs(a - 3.2) < 1e-9;
            if (zoom >= 80 && !atCorner) {
              W.callout(insight, { kind: 'key', title: '局部看，曲线是直的', text: '放得足够大，光滑的曲线就和一条**直线**几乎分不清——"弯曲程度"随着放大倍数一起下降。这条直线就是曲线在这一点的**切线**；它的坡度，就是我们要找的"**这一点有多陡**"。' });
              ctx.state.straight = true; ctx.save();
            }
            if (zoom >= 80 && atCorner) {
              W.callout(insight, { kind: 'think', title: '尖角永远是尖角', text: '无论放大多少倍，尖角处看到的始终是一个"折线"，"弯曲程度"始终降不下来。左边一个坡度、右边一个坡度——这一点**没有**确定的坡度。' });
            }
          }
          update();
        },
      },

      /* ================= 3 讲解：割线变切线 ================= */
      {
        id: 'secant', kind: 'lesson', title: '割线变切线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "\"这一点有多陡\"必须是一个**确切的数**，坡度牌才写得上去，计算器才用得上。可一个点没有\"升高多少、走了多远\"——又是 $\\frac00$。办法和上一章一样：先算两点之间，再让两点合拢。" });
          U.paras(text, [
            '怎样**算出**那条切线的斜率？办法和上一章一样：先算一条**割线**的斜率，再让它取极限。',
            '在曲线上取点 $P=(a,f(a))$，再往旁边走一小步 $h$，取点 $Q=(a+h,f(a+h))$。割线 $PQ$ 的斜率是',
            '$$\\frac{\\Delta y}{\\Delta x}=\\frac{f(a+h)-f(a)}{h}$$',
            '拖动滑块让 $h$ 靠近 $0$（向左拖时 $h$ 为负，$Q$ 跑到 $P$ 左边）。$Q$ 沿着曲线滑向 $P$，割线绕着 $P$ 转动……',
          ]);
          const more = el('div');
          text.appendChild(more);

          const f = x => 0.2 * x * x * x - 0.9 * x * x + 0.8 * x + 2;
          const df = x => 0.6 * x * x - 1.8 * x + 0.8;
          const HMAX = 1.5;
          let a = ctx.state.a != null ? ctx.state.a : 3.1, h = 1.2;
          const clampH = () => { if (a + h > 4.4) h = 4.4 - a; if (a + h < -0.4) h = -0.4 - a; if (Math.abs(h) < 1e-3) h = h < 0 ? -1e-3 : 1e-3; };
          const slope = () => (f(a + h) - f(a)) / h;

          const F = W.figure(fig, { title: "$y=f(x)$ 上的割线 $PQ$" });
          const p = new Plot(F.body, {
            xmin: -0.5, xmax: 4.5, ymin: 0.4, ymax: 4.4, height: 360,
            draw(p) {
              const c = C();
              p.fn(f, { color: c.blue });
              const q = a + h;
              const near = Math.abs(h) < 0.01;
              if (near) p.line(a, f(a), df(a), { color: c.green, width: 2.4 });
              else p.line(a, f(a), slope(), { color: c.accent, width: 2 });
              if (p.sx(Math.abs(h)) > 50) {
                p.measure(a, f(a), q, f(a), 'Δx = h', { color: c.ink2, side: f(q) > f(a) ? 1 : -1 });
                p.measure(q, f(a), q, f(q), 'Δy', { color: c.ink2, side: h > 0 ? -1 : 1 });
              }
              p.dot(a, f(a), { color: c.ink, r: 5 });
              p.label('P', a, f(a), { dx: -12, dy: -14, math: true, size: 15, color: c.ink });
              if (!near) { p.dot(q, f(q), { color: c.accent, r: 4.5 }); p.label('Q', q, f(q), { dx: 10, dy: -14, math: true, size: 15, color: c.accent }); }
              else p.label('切线', a + 0.55, f(a) + df(a) * 0.55, { dy: -14, color: c.green, size: 12.5, bg: true });
            },
          });
          p.handle({ get: () => [a, f(a)], set: x => { a = U.clamp(Math.round(x * 100) / 100, 0, 4); ctx.state.a = a; clampH(); update(); }, color: 'ink' });
          const sl = W.slider({ label: '$h$', min: -1, max: 1, step: 0.001, value: hToU(h, HMAX), fmt: () => U.sig(h, 2), onInput: u => { h = uToH(u, HMAX); clampH(); update(); } });
          F.controls.append(sl);
          const ro = W.readouts(fig);
          const rh = W.readout('$h$', { parent: ro });
          const rdy = W.readout('$\\Delta y$', { parent: ro });
          const rs = W.readout('割线斜率 $\\frac{\\Delta y}{h}$', { parent: ro, color: 'accent', big: true });
          const rt = W.readout("切线斜率 $f'(a)$", { parent: ro, color: 'green', big: true });
          const tbl = W.table(fig, ['$h$', '1', '0.1', '0.01', '0.001', '−0.001', '−0.01', '−0.1', '−1']);
          let told = ctx.has('t-deriv');
          function update() {
            sl.value = hToU(h, HMAX);
            rh.set(U.sig(h, 3)); rdy.set(U.sig(f(a + h) - f(a), 4)); rs.set(U.fmt(slope(), 5));
            rt.set(told || Math.abs(h) < 0.01 ? U.fmt(df(a), 5) : '?');
            const HS = [1, 0.1, 0.01, 0.001, -0.001, -0.01, -0.1, -1];
            tbl.rows([[U.tex('\\frac{\\Delta y}{h}')].concat(HS.map(x => U.fmt((f(a + x) - f(a)) / x, 4)))]);
            p.request();
            if (!told && Math.abs(h) < 0.01) { told = true; reveal(); ctx.award('t-deriv'); }
          }
          function reveal() {
            more.innerHTML = '';
            U.paras(more, ['……最后停在一个确定的位置。这条"极限位置"上的直线，就是曲线在 $P$ 点的**切线**；它的斜率，叫作函数在 $a$ 处的**导数**。']);
            W.keybox(more, {
              title: '导数', tex: "f'(a)=\\lim_{h\\to0}\\frac{f(a+h)-f(a)}{h}",
              note: '读作"$f$ 撇 $a$"。表格里，$h$ 从正、负两边趋于 $0$，割线斜率都夹向同一个数——这就是导数。',
            });
            W.callout(more, { kind: 'note', title: '和速度对照', text: '把 $f$ 换成位置 $s$、把 $h$ 换成 $\\Delta t$，这正是上一章的**瞬时速度**。速度是导数在物理中的一张面孔，坡度是它在几何中的另一张面孔。' });
          }
          if (told) reveal();
          clampH(); update();
        },
      },

      /* ================= 4 趣题：抛物线上的直角 ================= */
      {
        id: 'rightangle', kind: 'puzzle', title: '抛物线上的直角',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const AMIN = 0.115, AMAX = 2.17;
          let a = ctx.state.a != null ? ctx.state.a : 1.1;
          let traced = false, focus = false, sweeping = null;
          let lo = Infinity, hi = -Infinity;            // P 的足迹（横坐标范围）
          const geo = () => {
            const b = -1 / (4 * a);
            return { b, A: [a, a * a], B: [b, b * b], P: [(a + b) / 2, a * b] };
          };

          U.paras(text, [
            '在抛物线 $y=x^2$ 上取一点 $A$，过它作切线。抛物线上还有另一点 $B$，它的切线恰好与 $A$ 处的切线**垂直**。',
            '两条切线交于点 $P$，在那里拼成一个直角。拖动 $A$，$B$ 和 $P$ 都会跟着跑。',
          ]);
          W.callout(text, {
            kind: 'note', title: '怎样判断垂直',
            text: '把斜率为 $k$ 的直线转 $90^\\circ$："向右 $1$、向上 $k$" 变成 "向左 $k$、向上 $1$"，斜率变成 $-\\frac1k$。所以两条直线互相垂直，就是它们的**斜率相乘等于 $-1$**。',
          });
          W.quiz(text, {
            q: '$A$ 在抛物线上滑来滑去时，直角顶点 $P$ 走出的轨迹是什么形状？',
            options: ['另一条抛物线', '一个圆', '一条水平的直线', '乱七八糟，没有规律'],
            answer: 2,
            explain: '眼力不错！右图正在描出 $P$ 的足迹。',
            wrongExplain: '其实是一条**水平的直线**。看右图，它正在描出 $P$ 的足迹。',
            onResult: () => { traced = true; upd(); sweep(); },
          });
          W.reveal(text, {
            label: '为什么偏偏是直线？看推导',
            text: [
              '$y=x^2$ 在 $x=a$ 处的切线斜率是 $2a$（第二章里 $s=t^2$ 的速度 $2t$ 就是它），切线方程是 $y=2ax-a^2$。',
              '设两个切点的横坐标是 $a$ 和 $b$。两条切线垂直，斜率之积为 $-1$：$2a\\cdot 2b=-1$，也就是 $$4ab=-1.$$',
              '把两条切线 $y=2ax-a^2$ 与 $y=2bx-b^2$ 联立，解得交点 $$P=\\Big(\\frac{a+b}{2},\\ ab\\Big).$$',
              '所以 $P$ 的纵坐标永远是 $ab=-\\frac14$，**与 $a$ 无关**：$P$ 始终在直线 $y=-\\frac14$ 上跑。',
            ],
            build(b) {
              W.callout(b, {
                kind: 'deep', title: '准线与焦点',
                text: '这条直线叫作抛物线的**准线**。和它隔着顶点遥遥相对的点 $F=(0,\\frac14)$ 叫作**焦点**。打开右图的"显示焦点"：连接两个切点的弦 $AB$ 总是穿过焦点。后面"抛物面天线"那一幕，焦点会大显身手。',
              });
            },
            onReveal: () => { tf.style.display = ''; },
          });

          const F = W.figure(fig, { title: '$y=x^2$ 上两条互相垂直的切线' });
          const p = new Plot(F.body, {
            xmin: -3, xmax: 3, ymin: -0.9, ymax: 4.85, equal: true, height: 380,
            draw(p) {
              const c = C(), g = geo();
              p.fn(x => x * x, { color: c.blue });
              if (traced) {
                p.hline(-0.25, { color: Theme.a('gold', .55), dash: [6, 5], width: 1.2 });
                if (hi > lo) p.seg(lo, -0.25, hi, -0.25, { color: Theme.a('gold', .5), width: 7 });
              }
              if (focus) {
                p.seg(g.A[0], g.A[1], g.B[0], g.B[1], { color: c.violet, width: 1.4, dash: [5, 4] });
                p.dot(0, 0.25, { color: c.violet, r: 4.5 });
                p.label('F', 0, 0.25, { dx: a > 0 ? -16 : 8, dy: -11, math: true, size: 16, color: c.violet });
                p.labelPx('准线 y = −1/4', p.W - 10, p.Y(-0.25) + 15, { align: 'right', size: 12, color: c.gold, bg: true });
              }
              p.line(g.A[0], g.A[1], 2 * a, { color: c.accent, width: 2 });
              p.line(g.B[0], g.B[1], 2 * g.b, { color: c.green, width: 2 });
              rightMark(p, g.P, [g.A[0] - g.P[0], g.A[1] - g.P[1]], [g.B[0] - g.P[0], g.B[1] - g.P[1]], 12, c.ink2);
              p.dot(g.B[0], g.B[1], { color: c.green, r: 5.5 });
              p.label('B', g.B[0], g.B[1], { dx: g.b < 0 ? -18 : 10, dy: -14, math: true, size: 16, color: c.green });
              p.dot(g.P[0], g.P[1], { color: c.ink, r: 4.5 });
              p.label('P', g.P[0], g.P[1], { dx: 9, dy: 15, math: true, size: 16, color: c.ink });
            },
          });
          p.handle({
            get: () => [a, a * a],
            set: x => {
              let t = U.clamp(x, -AMAX, AMAX);
              if (Math.abs(t) < AMIN) t = (t < 0 ? -1 : 1) * AMIN;
              a = t; ctx.state.a = a; upd();
            },
            onStart: () => stopSweep(), onEnd: () => ctx.save(),
            color: 'accent', label: 'A',
          });
          const tf = toggle('显示焦点与弦 AB', false, v => { focus = v; p.request(); });
          tf.style.display = 'none';
          F.controls.append(tf);
          F.setCaption('拖动朱色的点 $A$。直角记号画在两条切线的交点 $P$ 处；答完题后，金色粗线是 $P$ 走过的足迹。');

          const ro = W.readouts(fig);
          const rA = W.readout('$A$ 处斜率 $2a$', { parent: ro, color: 'accent' });
          const rB = W.readout('$B$ 处斜率 $2b$', { parent: ro, color: 'green' });
          const rM = W.readout('两个斜率之积', { parent: ro });
          const rP = W.readout('直角顶点 $P$', { parent: ro, big: true });

          function upd() {
            const g = geo();
            rA.set(U.fmt(2 * a, 3)); rB.set(U.fmt(2 * g.b, 3)); rM.set(U.fmt(4 * a * g.b, 6));
            if (traced) {
              lo = Math.min(lo, g.P[0]); hi = Math.max(hi, g.P[0]);
              rP.set('(' + U.fmt(g.P[0], 3) + ', ' + U.fmt(g.P[1], 4) + ')');
            } else rP.set('( ?, ? )');
            p.request();
          }
          function stopSweep() { if (sweeping) { sweeping.stop(); sweeping = null; } }
          function sweep() {
            stopSweep();
            const s = a < 0 ? -1 : 1;
            const legs = [[Math.abs(a), 2.1], [2.1, 0.12], [0.12, 1.1]];
            let i = 0;
            const go = () => {
              if (i >= legs.length) { sweeping = null; return; }
              const [u, v] = legs[i++], lu = Math.log(u), lv = Math.log(v);
              sweeping = U.tween(1300 + 500 * (i === 2), e => { a = s * Math.exp(lu + (lv - lu) * e); upd(); }, go);
            };
            go();
          }
          upd();
        },
      },

      /* ================= 5 挑战：贴合切线 ================= */
      {
        id: 'fit', kind: 'challenge', title: '贴合切线', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '考考你的眼力：曲线上标出了一个点，请你**转动**那条朱色的直线，让它恰好成为这一点的切线。',
            '拖动直线两端的圆点来旋转。觉得贴合了，就按"确认"。共 **5** 回合，按平均角度误差评星：',
          ]);
          L.ul(text, ['平均误差 ≤ 3° —— ✦✦✦', '平均误差 ≤ 7° —— ✦✦', '其余 —— ✦']);
          W.callout(text, { kind: 'think', title: '诀窍', text: '切线在切点附近和曲线"贴"在一起：它不会从一侧**穿**到另一侧太多（拐点除外）。想象把曲线放大，它看起来像哪条直线？' });
          const status = el('div');
          text.appendChild(status);

          const POOL = [
            { f: x => 0.5 * x * x, r: [-1.8, 1.8], tex: 'y=\\tfrac12x^2' },
            { f: x => 1.4 * Math.sin(x), r: [-2.6, 2.6], tex: 'y=1.4\\sin x' },
            { f: x => 0.25 * x * x * x - x, r: [-2, 2], tex: 'y=\\tfrac14x^3-x' },
            { f: x => Math.exp(x / 2), r: [-2, 1.6], tex: 'y=\\e^{x/2}' },
            { f: x => 2 / (1 + x * x), r: [-2, 2], tex: 'y=\\dfrac{2}{1+x^2}' },
            { f: x => Math.sqrt(x + 3), r: [-2.3, 2], tex: 'y=\\sqrt{x+3}' },
          ];
          const R = 1.5;
          let rounds = [], ri = 0, cur = POOL[0], a = 0, fa = 0, th = 0, thTrue = 0, revealed = false, errs = [];
          const norm = t => { while (t > Math.PI / 2) t -= Math.PI; while (t <= -Math.PI / 2) t += Math.PI; return t; };
          function pickRound() {
            cur = rounds[ri];
            let tries = 0;
            do { a = U.rand(cur.r[0], cur.r[1]); tries++; } while (Math.abs(U.deriv(cur.f, a)) > 2.2 && tries < 50);
            a = Math.round(a * 100) / 100;
            fa = cur.f(a);
            thTrue = Math.atan(U.deriv(cur.f, a));
            th = norm(thTrue + (Math.random() < .5 ? -1 : 1) * U.rand(22, 42) * Math.PI / 180);
            revealed = false;
            p.setView(a - 2.8, a + 2.8, fa - 1.8, fa + 1.8);
            head.innerHTML = '第 <b>' + (ri + 1) + '</b> / 5 回合　' + U.tex(cur.tex);
            btn.disabled = false; nextBtn.style.display = 'none';
            status.innerHTML = '';
            live();
          }
          const F = W.figure(fig, { title: '转动直线' });
          const head = el('div', { style: { padding: '10px 16px 0', font: '500 13.5px/1.6 var(--sans)', color: 'var(--muted)' } });
          F.body.appendChild(head);
          const p = new Plot(F.body, {
            xmin: -3, xmax: 3, ymin: -2, ymax: 2, equal: true, height: 360,
            draw(p) {
              const c = C();
              p.fn(cur.f, { color: c.blue, width: 2.6 });
              if (revealed) p.line(a, fa, Math.tan(thTrue), { color: c.green, width: 2.2, dash: [7, 5] });
              const m = Math.tan(th);
              p.line(a, fa, m, { color: c.accent, width: 2.2 });
              p.dot(a, fa, { color: c.ink, r: 5 });
              if (revealed) p.labelPx('真正的切线', p.X(a + Math.cos(thTrue) * 2.2), p.Y(fa + Math.sin(thTrue) * 2.2) - 14, { align: 'center', color: c.green, size: 12.5, bg: true });
            },
          });
          p.handle({ get: () => [a + R * Math.cos(th), fa + R * Math.sin(th)], set: (x, y) => { if (revealed) return; th = norm(Math.atan2(y - fa, x - a)); live(); }, color: 'accent', hidden: () => revealed });
          p.handle({ get: () => [a - R * Math.cos(th), fa - R * Math.sin(th)], set: (x, y) => { if (revealed) return; th = norm(Math.atan2(fa - y, a - x)); live(); }, color: 'accent', hidden: () => revealed });
          const btn = W.btn('确认', () => submit(), { kind: 'primary', small: true, icon: 'check' });
          const nextBtn = W.btn('下一回合', () => { ri++; if (ri < 5) pickRound(); else finish(); }, { small: true, icon: 'right' });
          const info = el('span', { class: 'small muted' });
          F.controls.append(btn, nextBtn, info);
          const ro = W.readouts(fig);
          const rm = W.readout('你的斜率', { parent: ro, color: 'accent' });
          const rt = W.readout('真实斜率', { parent: ro, color: 'green' });
          const re = W.readout('角度误差', { parent: ro });
          const tbl = W.table(fig, ['回合', '函数', '误差']);
          function live() {
            rm.set(U.fmt(Math.tan(th), 3));
            rt.set(revealed ? U.fmt(Math.tan(thTrue), 3) : '?');
            re.set(revealed ? U.fmt(errs[errs.length - 1], 1) + '°' : '—');
            p.request();
          }
          function submit() {
            if (revealed) return;
            let d = Math.abs(th - thTrue) * 180 / Math.PI;
            d = Math.min(d, 180 - d);
            errs.push(d);
            revealed = true;
            btn.disabled = true; nextBtn.style.display = '';
            nextBtn.setLabel(ri < 4 ? '下一回合' : '查看结果', 'right');
            tbl.rows(errs.map((e, i) => [i + 1, U.tex(rounds[i].tex), U.fmt(e, 1) + '°']));
            status.innerHTML = '';
            const say = d <= 2 ? '几乎完美！' : d <= 5 ? '很接近了。' : d <= 10 ? '方向对了，还差一点。' : '偏得有点多——看看绿色虚线和曲线是怎么"贴"在一起的。';
            W.callout(status, { kind: d <= 5 ? 'good' : 'think', title: '误差 ' + U.fmt(d, 1) + '°', text: say });
            live();
          }
          function finish() {
            const avg = errs.reduce((x, y) => x + y, 0) / errs.length;
            const stars = avg <= 3 ? 3 : avg <= 7 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            nextBtn.style.display = 'none';
            status.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '测绘员资格考试' }), W.starsRow(stars)),
              el('p', { html: U.md('五回合平均误差 **' + U.fmt(avg, 1) + '°**。' + (stars === 3 ? '你的眼力，比不少量角器还准。' : '眼力可以练——不过从下一幕起，我们会学着用**算**的。')) }));
            r.appendChild(W.btn('再考一次', start, { small: true, kind: 'quiet', icon: 'refresh' }));
            status.appendChild(r);
          }
          function start() {
            rounds = U.shuffle(POOL).slice(0, 5); ri = 0; errs = [];
            tbl.rows([]);
            pickRound();
          }
          start();
        },
      },

      /* ================= 6 讲解：导函数 ================= */
      {
        id: 'derivfn', kind: 'lesson', title: '导函数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "一个点一个点地算导数，就像一块一块地立坡度牌。可计算器要的是 $\\sin$ 在**每一个**角度的变化率。能不能把\"每一点的斜率\"一次装进一个新的函数里？" });
          U.paras(text, [
            '曲线上**每一点**都有自己的切线斜率。如果把"每一点的斜率"都记下来，会得到什么？',
            '让上图的点沿着曲线走（按播放，或直接拖动）。它每到一处，就把那里的斜率画成下图中的一个点：横坐标还是 $x$，纵坐标是斜率。',
            '走完一遍，下图留下的轨迹，就是一个**新的函数**——叫作 $f$ 的**导函数**，记作 $f\'(x)$。',
          ]);
          W.callout(text, {
            kind: 'key', title: '对照着看',
            text: '$f$ **上升**的地方，$f\'>0$（下图在横轴上方）；$f$ **下降**的地方，$f\'<0$。\n\n$f$ 的**山顶和谷底**，切线是水平的，$f\'=0$——下图正好穿过横轴。\n\n$f$ 越**陡**，$f\'$ 离横轴越远。',
          });
          W.quiz(text, {
            q: '选"**波浪**"$f(x)=\\sin x$ 走一遍。它的导函数看起来像哪个熟悉的函数？',
            options: ['$\\sin x$ 本身', '$\\cos x$', '$-\\sin x$', '一条直线'],
            answer: 1, retry: true, hint: '看下图在 $x=0$ 处的高度：是 $0$，还是 $1$？',
            explain: '正是 $\\cos x$！在 $x=0$ 处 $\\sin x$ 最陡（斜率 $1$），在山顶 $x=\\frac{\\pi}{2}$ 处斜率为 $0$。第五章会解释为什么。',
          });

          const PRE = {
            sq: { label: '$x^2$', f: x => x * x, df: x => 2 * x, xr: [-2.6, 2.6], yr: [-0.8, 7], dr: [-5.6, 5.6] },
            cub: { label: '$\\frac13x^3-x$', f: x => x * x * x / 3 - x, df: x => x * x - 1, xr: [-2.6, 2.6], yr: [-3.2, 3.2], dr: [-1.8, 6] },
            wave: { label: '波浪 $\\sin x$', f: Math.sin, df: Math.cos, xr: [-3.4, 3.4], yr: [-1.6, 1.6], dr: [-1.6, 1.6] },
          };
          const N = 300;
          let key = 'sq', x = -2.2, trail = new Float64Array(N).fill(NaN), showFull = false, lastBin = null;
          const P = () => PRE[key];
          const bin = xx => Math.round((xx - P().xr[0]) / (P().xr[1] - P().xr[0]) * (N - 1));
          const binX = i => P().xr[0] + (P().xr[1] - P().xr[0]) * i / (N - 1);
          function mark() {
            const b = U.clamp(bin(x), 0, N - 1);
            const from = lastBin == null ? b : lastBin;
            for (let i = Math.min(from, b); i <= Math.max(from, b); i++) trail[i] = P().df(binX(i));
            lastBin = b;
            let n = 0; for (let i = 0; i < N; i++) if (!isNaN(trail[i])) n++;
            if (n / N > 0.7) ctx.award('t-fn');
          }

          const F = W.figure(fig, { title: '$y=f(x)$ 与它的导函数 $y=f\'(x)$' });
          const top = new Plot(F.body, {
            xmin: -2.6, xmax: 2.6, ymin: -0.8, ymax: 7, height: 230, ylabel: 'f',
            draw(p) {
              const c = C(), pr = P();
              p.fn(pr.f, { color: c.blue });
              p.vline(x, { color: Theme.a('accent', .5), width: 1 });
              p.line(x, pr.f(x), pr.df(x), { color: c.accent, width: 2, span: (p.v.xmax - p.v.xmin) * 0.16 });
              p.dot(x, pr.f(x), { color: c.accent, r: 4.5 });
              p.label('斜率 ' + U.fmt(pr.df(x), 2), x, pr.f(x), { dx: 12, dy: -18, size: 12, color: c.accent, bg: true });
            },
          });
          const bot = new Plot(F.body, {
            xmin: -2.6, xmax: 2.6, ymin: -5.6, ymax: 5.6, height: 210, ylabel: "f'",
            draw(p) {
              const c = C(), pr = P();
              if (showFull) p.fn(pr.df, { color: c.green, alpha: .35, dash: [6, 5], width: 2 });
              p.px(g => {
                g.strokeStyle = c.green; g.lineWidth = 2.6; g.lineCap = 'round';
                g.beginPath();
                let pen = false;
                for (let i = 0; i < N; i++) {
                  if (isNaN(trail[i])) { pen = false; continue; }
                  const px = p.X(binX(i)), py = p.Y(trail[i]);
                  if (!pen) { g.moveTo(px, py); pen = true; } else g.lineTo(px, py);
                }
                g.stroke();
              });
              p.vline(x, { color: Theme.a('accent', .5), width: 1 });
              p.dot(x, pr.df(x), { color: c.green, r: 5 });
            },
          });
          top.handle({ get: () => [x, P().f(x)], set: nx => { x = U.clamp(nx, P().xr[0], P().xr[1]); stop(); mark(); sync(); }, color: 'accent' });
          bot.handle({ get: () => [x, P().df(x)], set: nx => { x = U.clamp(nx, P().xr[0], P().xr[1]); stop(); mark(); sync(); }, color: 'green' });

          let anim = null;
          const play = W.playBtn(on => {
            if (on) {
              if (x >= P().xr[1] - 1e-6) { x = P().xr[0]; lastBin = null; }
              anim = U.loop(d => {
                x = Math.min(P().xr[1], x + d * (P().xr[1] - P().xr[0]) / 5);
                mark(); sync();
                if (x >= P().xr[1]) { play.playing = false; ctx.award('t-fn'); return false; }
              });
            } else if (anim) anim.stop();
          }, { small: true, label: '走一遍' });
          function stop() { if (anim) anim.stop(); play.playing = false; }
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), {
            value: key, onChange: v => { key = v; stop(); reset(); },
          });
          const full = el('label', { class: 'toggle' }, el('input', { type: 'checkbox' }), el('span', { class: 'tg' }), el('span', { class: 'small', text: '显示完整导函数' }));
          full.querySelector('input').addEventListener('change', e => { showFull = e.target.checked; bot.request(); });
          const clr = W.btn('清除轨迹', () => { trail.fill(NaN); lastBin = null; bot.request(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, play, full, clr);
          const ro = W.readouts(fig);
          const rx = W.readout('$x$', { parent: ro });
          const rf = W.readout('$f(x)$', { parent: ro, color: 'blue' });
          const rd = W.readout("斜率 $f'(x)$", { parent: ro, color: 'green' });
          function reset() {
            const pr = P();
            trail.fill(NaN); lastBin = null; x = pr.xr[0] + 0.15 * (pr.xr[1] - pr.xr[0]);
            top.setView(pr.xr[0], pr.xr[1], ...pr.yr);
            bot.setView(pr.xr[0], pr.xr[1], ...pr.dr);
            mark(); sync();
          }
          function sync() {
            const pr = P();
            rx.set(U.fmt(x, 2)); rf.set(U.fmt(pr.f(x), 3)); rd.set(U.fmt(pr.df(x), 3));
            top.request(); bot.request();
          }
          reset();
        },
      },

      /* ================= 7 挑战：画出导函数 ================= */
      {
        id: 'draw', kind: 'challenge', title: '画出导函数', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '现在反过来：上图给出 $f$，请你在下图**徒手画出**它的导函数 $f\'$。',
            '按住鼠标（或手指）在下图从左往右拖，就能画线；画错的地方重新画一遍即可覆盖。至少画满八成宽度才能提交。',
            '把鼠标停在**上图**，会显示那一点的切线，可以帮你判断斜率的正负和大小。',
          ]);
          W.callout(text, { kind: 'think', title: '先找关键点', text: '先找 $f$ 的山顶和谷底——那里 $f\'=0$，下图要穿过横轴。再看哪里最陡——那里 $f\'$ 离横轴最远。' });
          const status = el('div');
          text.appendChild(status);

          const ROUNDS = [
            { f: x => 0.5 * x * x, df: x => x, tex: 'f(x)=\\tfrac12x^2', yr: [-0.6, 4.9], dr: [-3.6, 3.6] },
            { f: Math.sin, df: Math.cos, tex: 'f(x)=\\sin x', yr: [-1.7, 1.7], dr: [-2.2, 2.2] },
            { f: x => x * x * x / 9 - x, df: x => x * x / 3 - 1, tex: 'f(x)=\\tfrac19x^3-x', yr: [-1.6, 1.6], dr: [-2.2, 3.2] },
          ];
          const XR = [-3, 3], N = 121;
          const bx = i => XR[0] + (XR[1] - XR[0]) * i / (N - 1);
          const bi = x => Math.round((x - XR[0]) / (XR[1] - XR[0]) * (N - 1));
          let ri = 0, user = new Float64Array(N).fill(NaN), last = null, hx = null, revealed = false, scores = [];
          const R = () => ROUNDS[ri];

          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const top = new Plot(F.body, {
            xmin: -3.2, xmax: 3.2, ymin: -0.6, ymax: 4.9, height: 200, ylabel: 'f',
            draw(p) {
              const c = C();
              p.fn(R().f, { color: c.blue });
              if (hx != null && hx >= XR[0] && hx <= XR[1]) {
                p.line(hx, R().f(hx), U.deriv(R().f, hx), { color: c.accent, width: 1.8, span: 0.9 });
                p.dot(hx, R().f(hx), { color: c.accent, r: 4 });
              }
            },
          });
          top.pointer({ move: x => { hx = x; top.request(); }, leave: () => { hx = null; top.request(); } });
          const bot = new Plot(F.body, {
            xmin: -3.2, xmax: 3.2, ymin: -3.6, ymax: 3.6, height: 250, ylabel: "f'", cursor: 'crosshair',
            draw(p) {
              const c = C();
              if (revealed) p.fn(R().df, { color: c.green, width: 2.6, from: XR[0], to: XR[1] });
              p.px(g => {
                g.strokeStyle = c.accent; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round';
                g.beginPath(); let pen = false;
                for (let i = 0; i < N; i++) {
                  if (isNaN(user[i])) { pen = false; continue; }
                  const px = p.X(bx(i)), py = p.Y(user[i]);
                  if (!pen) { g.moveTo(px, py); pen = true; } else g.lineTo(px, py);
                }
                g.stroke();
              });
              if (!revealed && cover() === 0) p.labelPx('在这里按住拖动，画出 f′(x)', p.W / 2, p.H * 0.25, { align: 'center', size: 13, color: c.muted });
            },
          });
          function put(x, y) {
            if (revealed) return;
            const b = U.clamp(bi(x), 0, N - 1);
            y = U.clamp(y, bot.v.ymin, bot.v.ymax);
            if (last && last.b !== b) {
              const s = Math.sign(b - last.b);
              for (let i = last.b + s; i !== b; i += s) user[i] = last.y + (y - last.y) * (i - last.b) / (b - last.b);
            }
            user[b] = y; last = { b, y };
            syncInfo();
          }
          bot.pointer({ down: (x, y) => { last = null; put(x, y); }, move: (x, y, down) => { if (down) put(x, y); }, up: () => { last = null; } });
          function cover() { let n = 0; for (let i = 0; i < N; i++) if (!isNaN(user[i])) n++; return n / N; }

          const submit = W.btn('提交', () => check(), { kind: 'primary', small: true, icon: 'check' });
          const clear = W.btn('清除', () => { if (revealed) return; user.fill(NaN); syncInfo(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          const next = W.btn('下一题', () => { if (ri + 1 < ROUNDS.length) { ri++; load(); } else finish(); }, { small: true, icon: 'right' });
          const info = el('span', { class: 'small muted' });
          F.controls.append(submit, clear, next, info);

          function syncInfo() {
            const cv = cover();
            info.textContent = '已画 ' + Math.round(cv * 100) + '%';
            submit.disabled = revealed || cv < 0.8;
            bot.request();
          }
          function load() {
            user.fill(NaN); last = null; revealed = false; hx = null;
            top.setView(-3.2, 3.2, ...R().yr);
            bot.setView(-3.2, 3.2, ...R().dr);
            head.innerHTML = '第 ' + (ri + 1) + ' / ' + ROUNDS.length + ' 题　' + U.tex(R().tex);
            next.style.display = 'none'; clear.style.display = '';
            status.innerHTML = '';
            syncInfo(); top.request();
          }
          function check() {
            if (revealed) return;
            let sum = 0, n = 0, lo = Infinity, hi = -Infinity;
            for (let i = 0; i < N; i++) {
              const t = R().df(bx(i)); lo = Math.min(lo, t); hi = Math.max(hi, t);
              if (!isNaN(user[i])) { sum += Math.abs(user[i] - t); n++; }
            }
            const err = (sum / n) / (hi - lo);
            scores.push(err);
            revealed = true;
            next.style.display = ''; clear.style.display = 'none';
            next.setLabel(ri < ROUNDS.length - 1 ? '下一题' : '查看结果', 'right');
            syncInfo();
            status.innerHTML = '';
            const pct = Math.round(err * 100);
            const say = err < 0.08 ? '非常接近！' : err < 0.16 ? '大体形状对了。' : '形状有些出入——对照绿色曲线，看看哪里的斜率估计偏了。';
            W.callout(status, { kind: err < 0.12 ? 'good' : 'think', title: '平均偏差 ' + pct + '%', text: say + '（偏差按导函数的高低幅度折算成百分比。）' });
          }
          function finish() {
            const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
            const stars = avg < 0.08 ? 3 : avg < 0.15 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            next.style.display = 'none';
            status.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '三题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('平均偏差 **' + Math.round(avg * 100) + '%**。第二题你画出来的，正是 $\\cos x$ 的样子；第三题则是一条抛物线——**三次函数的导函数是二次函数**，这不是巧合。') }));
            r.appendChild(W.btn('再画一遍', () => { ri = 0; scores = []; load(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
            status.appendChild(r);
          }
          load();
        },
      },

      /* ================= 8 讲解：记号与切线方程 ================= */
      {
        id: 'notation', kind: 'lesson', title: '记号与切线方程',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['导数有好几种写法，它们说的是同一件事：']);
          const tb = W.table(text, ['记号', '读法', '来历']);
          tb.rows([
            [U.tex("f'(x)"), 'f 撇 x', '拉格朗日'],
            [U.tex("y'"), 'y 撇', '拉格朗日'],
            [U.tex('\\dfrac{\\dd y}{\\dd x}'), 'dy 比 dx', '莱布尼茨'],
            [U.tex('\\dfrac{\\dd}{\\dd x}f(x)'), '对 x 求导', '莱布尼茨'],
          ]);
          tb.el.style.margin = '0 0 1.2em';
          tb.el.querySelectorAll('td, th').forEach(td => { td.style.fontFamily = 'var(--sans)'; td.style.textAlign = 'left'; });
          U.paras(text, [
            '莱布尼茨的写法最形象：$\\frac{\\Delta y}{\\Delta x}$ 是割线的斜率，当变化量小到"无穷小"时，把 $\\Delta$ 换成 $\\dd$，就成了 $\\frac{\\dd y}{\\dd x}$。下一章我们会认真对待这个 $\\dd$。',
            '有了导数，切线就能写成方程。切线过点 $(a,f(a))$、斜率为 $f\'(a)$，按"点斜式"：',
          ]);
          W.keybox(text, { title: '切线方程', tex: "y=f(a)+f'(a)\\,(x-a)" });
          W.callout(text, {
            kind: 'note', title: '还记得"窗口与带子"吗？',
            text: '第一章里，$f(x)=x^2+x+1$ 在 $x=1$ 附近，窗口宽度 $\\delta$ 总约是带子宽度 $\\varepsilon$ 的 $\\frac13$。现在可以解释了：$f\'(x)=2x+1$，所以 $f\'(1)=3$。\n\n在 $x=1$ 附近，曲线几乎就是一条斜率为 $3$ 的直线：$x$ 移动 $\\delta$，$f(x)$ 大约移动 $3\\delta$。要让 $3\\delta\\le\\varepsilon$，就得 $\\delta\\approx\\frac{\\varepsilon}{3}$。',
          });

          const FUN = {
            sq: { label: '$\\frac14x^2$', f: x => x * x / 4, df: x => x / 2, v: [-4, 4, -2, 4.6], tex: 'f(x)=\\tfrac14x^2' },
            sin: { label: '$\\sin x$', f: Math.sin, df: Math.cos, v: [-4, 4, -2.4, 2.4], tex: 'f(x)=\\sin x' },
          };
          let key = 'sq', a = ctx.state.a != null ? ctx.state.a : 2;
          const Fn = () => FUN[key];
          const F = W.figure(fig, { title: '切线随着切点移动' });
          const p = new Plot(F.body, {
            xmin: -4, xmax: 4, ymin: -2, ymax: 4.6, height: 340,
            draw(p) {
              const c = C(), fn = Fn();
              p.fn(fn.f, { color: c.blue });
              p.line(a, fn.f(a), fn.df(a), { color: c.accent, width: 2 });
              p.seg(a, 0, a, fn.f(a), { color: c.axis, dash: [3, 4], width: 1 });
              p.label('a', a, 0, { dy: 14, align: 'center', math: true, size: 14, color: c.accent });
            },
          });
          p.handle({ get: () => [a, Fn().f(a)], set: x => { a = U.clamp(Math.round(x * 100) / 100, -3.8, 3.8); ctx.state.a = a; upd(); }, color: 'accent', onEnd: () => { ctx.save(); ctx.award('t-line'); } });
          const seg = W.seg(Object.keys(FUN).map(k => ({ label: FUN[k].label, value: k })), { value: key, onChange: v => { key = v; p.setView(...Fn().v); upd(); } });
          F.controls.append(seg);
          const eq = el('div', { style: { padding: '14px 16px 16px', borderTop: '1px solid var(--grid)', textAlign: 'center', fontSize: '17px', overflowX: 'auto' } });
          F.el.insertBefore(eq, F.caption);
          const n2 = v => U.fmt(v, 2, { fixed: true });
          const term = (k, s) => (Math.abs(k) < 0.005 ? '' : (k < 0 ? '-' : '+') + n2(Math.abs(k)) + s);
          function upd() {
            const fn = Fn(), fa = fn.f(a), m = fn.df(a);
            const shift = Math.abs(a) < 0.005 ? 'x' : (a > 0 ? 'x-' + n2(a) : 'x+' + n2(-a));
            const b = fa - m * a;
            let simp = (Math.abs(m) < 0.005 ? '' : n2(m) + 'x') + (Math.abs(m) < 0.005 ? n2(b) : term(b, ''));
            if (!simp) simp = '0';
            eq.innerHTML = U.tex(fn.tex + ',\\quad a=' + n2(a), true) +
              U.tex("y=f(a)+f'(a)(x-a)=" + n2(fa) + (m < 0 ? '-' : '+') + n2(Math.abs(m)) + '\\,(' + shift + ')', true) +
              U.tex('\\phantom{y}=' + simp.replace(/^\+/, ''), true);
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用：牛顿法 ================= */
      {
        id: 'newton', kind: 'world', tag: '数值计算', title: '牛顿法：计算器怎样开平方',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: "终极问题 · 第一个按键", text: "序章里，我们一位一位地试出 $\\sqrt2$：每多一位，最多要试 10 次乘法。芯片只会加减乘除，**有没有快得多的开方办法？**切线给出了答案。" });
          const badF = x => x * x * x - 2 * x + 2;
          const badRoot = (() => {        // 二分法求真正的根，作为对照
            let lo = -3, hi = 0;
            for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (badF(lo) * badF(m) <= 0) hi = m; else lo = m; }
            return (lo + hi) / 2;
          })();
          const TGT = {
            r2: { label: '$\\sqrt2$', ftex: 'x^2-2', f: x => x * x - 2, df: x => 2 * x, root: Math.SQRT2, x0: 2, dom: [0.3, 3.3], view: [-0.5, 3.6, -2.8, 9.5] },
            r10: { label: '$\\sqrt{10}$', ftex: 'x^2-10', f: x => x * x - 10, df: x => 2 * x, root: Math.sqrt(10), x0: 5, dom: [0.8, 6.2], view: [-0.6, 6.6, -12, 30] },
            c2: { label: '$\\sqrt[3]{2}$', ftex: 'x^3-2', f: x => x * x * x - 2, df: x => 3 * x * x, root: Math.cbrt(2), x0: 2, dom: [0.5, 2.6], view: [-0.4, 2.9, -3.4, 16] },
            bad: { label: '会失败的例子', ftex: 'x^3-2x+2', f: badF, df: x => 3 * x * x - 2, root: badRoot, x0: 0, dom: [-2.4, 1.9], view: [-2.6, 2.1, -3, 6] },
          };
          const MAXN = 12;
          let key = 'r2', xs = [TGT.r2.x0], ghost = null, busy = false, autoT = null;
          const T = () => TGT[key];
          /** 与真值相同的前几位数字（相差不超过几个最小刻度时算全对） */
          const goodDigits = (x, r) => {
            if (!isFinite(x)) return 0;
            if (Math.abs(x - r) <= 4 * Number.EPSILON * Math.abs(r)) return 16;
            const s1 = x.toFixed(15), s2 = r.toFixed(15);
            let n = 0;
            for (let i = 0; i < Math.min(s1.length, s2.length); i++) { if (s1[i] !== s2[i]) break; if (/\d/.test(s1[i])) n++; }
            return n;
          };
          const hlDigits = (x, n) => {
            const s = x.toFixed(15);
            let k = 0, i = 0;
            for (; i < s.length && k < n; i++) if (/\d/.test(s[i])) k++;
            return '<span class="hl-green">' + s.slice(0, i) + '</span><span class="muted">' + s.slice(i) + '</span>';
          };

          U.paras(text, [
            '按下计算器的 √ 键，答案一眨眼就出来了。机器里并没有一张巨大的平方根表。求平方根的算法有好几种，其中最有名的一种已有三百多年历史：**牛顿法**。它的核心，正是切线。',
            '想求 $\\sqrt2$，就是找方程 $x^2-2=0$ 的根，也就是曲线 $f(x)=x^2-2$ 与 $x$ 轴的交点。',
            '先随便猜一个数 $x_0$。过曲线上的点 $(x_0,f(x_0))$ 作切线。切线比曲线简单得多，它与 $x$ 轴的交点一算就出来。把这个交点当作新的猜测 $x_1$，然后重复。',
          ]);
          W.keybox(text, {
            title: '牛顿法', tex: "x_{n+1}=x_n-\\frac{f(x_n)}{f'(x_n)}",
            note: '在切线方程 $y=f(x_n)+f\'(x_n)(x-x_n)$ 里令 $y=0$，解出 $x$ 就是它。对 $x^2-2$，它化简成 $x_{n+1}=\\frac12\\big(x_n+\\frac{2}{x_n}\\big)$：把 $x_n$ 和 $\\frac{2}{x_n}$ 取个平均。这个"取平均"的办法，约两千年前亚历山大的希罗就用过。',
          });
          U.paras(text, [
            '按"**下一步**"，盯住表格里**绿色**的正确数字。正确的位数大约**每一步翻一倍**，比如 $1\\to3\\to6\\to12$。不到六步，就用尽了计算机能存下的全部位数。',
            '打开"**跟随放大**"，每一步之后画面都会放大到下一条切线附近。留意左上角的视野宽度：放大的倍数一次比一次大得多。',
            '拖动 $x$ 轴上的圆点可以换个起点。也可以换一个目标：$\\sqrt{10}$，或者立方根 $\\sqrt[3]{2}$（解 $x^3-2=0$，要用到 $x^3$ 的斜率 $3x^2$，第五章会证明）。',
          ]);
          W.callout(text, {
            kind: 'think', title: '牛顿法也会失败',
            text: '选"**会失败的例子**" $f(x)=x^3-2x+2$，从 $x_0=0$ 出发：切线把你送到 $1$，从 $1$ 又送回 $0$……永远在两点之间打转，碰不到真正的根（约 $' + U.fmt(badRoot, 4) + '$）。起点选得不好，切线也会带错路。',
          });

          const F = W.figure(fig, { title: '' });
          const titleEl = F.head.querySelector('.fig-title');
          const v0 = TGT.r2.view;
          let follow = false, vt = null, pp = null;
          const decs = s => U.clamp(Math.ceil(-Math.log10(s) - 1e-9), 0, 12);
          const p = new Plot(F.body, {
            xmin: v0[0], xmax: v0[1], ymin: v0[2], ymax: v0[3], height: 340,
            xfmt: x => (pp ? U.fmt(x, decs(pp._steps()[0]), { fixed: true }) : U.fmt(x, 4)),
            yfmt: y => (pp ? U.fmt(y, decs(pp._steps()[1]), { fixed: true }) : U.fmt(y, 4)),
            draw(p) {
              const c = C(), t = T();
              p.fn(t.f, { color: c.blue });
              p.dot(t.root, 0, { color: c.green, r: 3.5 });
              for (let i = 0; i + 1 < xs.length; i++) {
                const x0 = xs[i], x1 = xs[i + 1], al = i + 2 < xs.length ? .45 : .9;
                p.seg(x0, 0, x0, t.f(x0), { color: Theme.a('ink2', .5), width: 1, dash: [3, 4] });
                p.seg(x0, t.f(x0), x1, 0, { color: Theme.a('accent', al), width: 1.8 });
                p.dot(x0, t.f(x0), { color: Theme.a('accent', al), r: 3, ring: 1 });
                p.dot(x1, 0, { color: Theme.a('accent', al), r: 3, ring: 1 });
                if (i < 3 && Math.abs(p.X(x1) - p.X(x0)) > 18) p.label('x' + '₁₂₃'[i], x1, 0, { dy: -12, align: 'center', size: 13, math: true, color: Theme.a('accent', al) });
              }
              const xn = xs[xs.length - 1];
              if (ghost) {
                const [ax, ay] = ghost.from, bx = ghost.to;
                const cx = ax + (bx - ax) * ghost.e, cy = ay * (1 - ghost.e);
                p.line(ax, ay, t.df(ax), { color: Theme.a('accent', .3), width: 1.2 });
                p.seg(ax, ay, cx, cy, { color: c.accent, width: 2.4 });
                if (ghost.up > 0) {
                  const fy = t.f(bx) * ghost.up;
                  p.seg(bx, 0, bx, fy, { color: c.ink2, width: 1.2, dash: [3, 4] });
                  p.dot(bx, fy, { color: c.accent, r: 4.5 });
                } else p.dot(cx, cy, { color: c.accent, r: 5 });
              } else {
                p.line(xn, t.f(xn), t.df(xn), { color: Theme.a('accent', .3), width: 1.2 });
                p.seg(xn, 0, xn, t.f(xn), { color: Theme.a('ink2', .5), width: 1, dash: [3, 4] });
                p.dot(xn, t.f(xn), { color: c.accent, r: 5 });
              }
              p.labelPx('绿点：真正的根', p.W - 10, p.H - 14, { align: 'right', size: 11.5, color: c.green, bg: true });
              if (follow) p.labelPx('视野宽度 ' + sci(p.v.xmax - p.v.xmin, 1), 12, 16, { size: 12.5, color: c.ink2, num: true, bg: true });
            },
          });
          p.handle({
            get: () => [xs[0], 0],
            set: x => { cancel(); const d = T().dom; xs = [U.clamp(x, d[0], d[1])]; sync(); },
            color: 'ink', label: 'x₀', ldy: 16,
          });
          pp = p;

          const seg = W.seg(Object.keys(TGT).map(k => ({ label: TGT[k].label, value: k })), { value: key, onChange: v => { cancel(); key = v; reset(); } });
          const stepBtn = W.btn('下一步', () => { stopAuto(); step(); }, { kind: 'primary', small: true, icon: 'step' });
          const play = W.playBtn(on => { if (on) runAuto(); else stopAuto(); }, { small: true, label: '自动' });
          const again = W.btn('重来', () => { cancel(); reset(true); }, { small: true, kind: 'quiet', icon: 'refresh' });
          const fz = toggle('跟随放大', follow, v => { follow = v; p.o.ticks = !v; aim(); });
          F.controls.append(seg, stepBtn, play, again, fz);

          const ro = W.readouts(fig);
          const rN = W.readout('步数 $n$', { parent: ro });
          const rX = W.readout('$x_n$', { parent: ro, color: 'accent' });
          const rF = W.readout('$f(x_n)$', { parent: ro });
          const rD = W.readout('正确位数', { parent: ro, color: 'green', big: true });
          const tbl = W.table(fig, ['$n$', '$x_n$', '误差 $|x_n-\\text{根}|$', '正确位数']);

          function step(done) {
            if (busy) return;
            const t = T(), xn = xs[xs.length - 1], fx = t.f(xn), m = t.df(xn);
            if (xs.length > MAXN) { ctx.toast('已经走了很多步了，按"重来"换个起点吧'); done && done(false); return; }
            if (Math.abs(m) < 1e-12) { ctx.toast('这里的切线是水平的，永远碰不到 x 轴'); done && done(false); return; }
            const x1 = xn - fx / m;
            if (!isFinite(x1) || Math.abs(x1) > 1e6) { ctx.toast('切线太平，新的猜测跑到天边去了'); done && done(false); return; }
            busy = true;
            ghost = { from: [xn, fx], to: x1, e: 0, up: 0 };
            tw = U.tween(520, e => { ghost.e = e; p.request(); }, () => {
              tw = U.tween(300, e => { ghost.up = e; p.request(); }, () => {
                tw = null; ghost = null; busy = false; xs.push(x1); sync(); aim();
                done && done(true);
              });
            });
          }
          let tw = null;
          /** 平滑地切换视窗：宽高按比例缩放，并让目标点一直留在画面里 */
          function tweenView(to) {
            if (vt) vt.stop();
            const b = p.base, fr = [b.xmin, b.xmax, b.ymin, b.ymax];
            const w0 = fr[1] - fr[0], w1 = to[1] - to[0], h0 = fr[3] - fr[2], h1 = to[3] - to[2];
            const cx0 = (fr[0] + fr[1]) / 2, cx1 = (to[0] + to[1]) / 2, cy0 = (fr[2] + fr[3]) / 2, cy1 = (to[2] + to[3]) / 2;
            // 中心随尺寸成比例地移向终点：尺寸缩小时，目标点不会滑出画面
            const ctr = (c0, c1, s0, s1, s, e) => (Math.abs(s0 - s1) > 1e-9 * Math.max(s0, s1) ? c1 + (c0 - c1) * (s - s1) / (s0 - s1) : c0 + (c1 - c0) * e);
            vt = U.tween(700, e => {
              const w = w0 * Math.pow(w1 / w0, e), h = h0 * Math.pow(h1 / h0, e);
              const cx = ctr(cx0, cx1, w0, w1, w, e), cy = ctr(cy0, cy1, h0, h1, h, e);
              p.setView(cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2);
            }, () => { vt = null; });
          }
          /** 跟随放大：把视窗对准下一条切线将要走的那一段 */
          function aim() {
            const t = T();
            if (!follow) { if (vt || p.base.xmin !== t.view[0] || p.base.xmax !== t.view[1]) tweenView(t.view); return; }
            const xn = xs[xs.length - 1], fx = t.f(xn), m = t.df(xn);
            const stepLen = Math.abs(m) > 1e-12 ? Math.abs(fx / m) : 1;
            const hw = U.clamp(2.2 * stepLen, 2e-9, (t.view[1] - t.view[0]) / 2);
            const lo = Math.min(0, fx), hi = Math.max(0, fx), pad = Math.max((hi - lo) * 0.3, hw * 0.4 * Math.abs(m), 1e-12);
            tweenView([xn - hw, xn + hw, lo - pad, hi + pad]);
          }
          function cancel() { stopAuto(); if (tw) { tw.stop(); tw = null; } ghost = null; busy = false; }
          const converged = () => {
            const n = xs.length, t = T();
            return goodDigits(xs[n - 1], t.root) >= 16 || (n >= 2 && xs[n - 1] === xs[n - 2]) || (key === 'bad' && n > 6);
          };
          function runAuto() {
            const go = () => {
              autoT = null;
              if (!play.playing) return;
              if (converged() || xs.length > MAXN) { play.playing = false; return; }
              step(ok => { if (!ok) { play.playing = false; return; } autoT = U.timeout(go, 420); });
            };
            go();
          }
          function stopAuto() { play.playing = false; if (autoT) { clearTimeout(autoT); autoT = null; } }
          function reset(keepX0) {
            const t = T();
            xs = [keepX0 ? U.clamp(xs[0], t.dom[0], t.dom[1]) : t.x0];
            if (vt) { vt.stop(); vt = null; }
            p.setView(...t.view);
            if (follow) aim();
            titleEl.innerHTML = U.md('$f(x)=' + t.ftex + '$，从 $x_0$ 出发');
            sync();
          }
          function sync() {
            const t = T(), xn = xs[xs.length - 1], dg = goodDigits(xn, t.root);
            rN.set(String(xs.length - 1));
            rX.set(U.fmt(xn, 10)); rF.set(sci(t.f(xn), 2));
            rD.set(key === 'bad' ? '0' : dg + ' 位');
            tbl.rows(xs.map((x, i) => {
              const d = goodDigits(x, t.root);
              return [String(i), hlDigits(x, key === 'bad' ? 0 : d), sci(Math.abs(x - t.root)), String(d)];
            }), xs.length - 1);
            if (key !== 'bad' && dg >= 12) ctx.award('t-newton');
            p.request();
          }
          reset();
        },
      },

      /* ================= 10 应用：抛物面天线与车灯 ================= */
      {
        id: 'parabolic', kind: 'world', tag: '光学', title: '抛物面天线与车灯',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '卫星电视的"锅"、射电望远镜、汽车大灯、手电筒的反光碗……它们的截面都是**抛物线**。为什么偏偏是抛物线？答案藏在切线里。',
            '光碰到镜面会反射：**入射角等于反射角**，两个角都从**法线**（与切线垂直的那条线）量起。弯曲的镜子在每一点上，都像一面沿着切线摆放的小平面镜。',
            '对抛物线 $y=\\dfrac{x^2}{4f}$，切线斜率是 $y\'=\\dfrac{x}{2f}$（$x^2$ 的斜率 $2x$，再乘上 $\\frac{1}{4f}$）。右图里每一条光线的反射方向，都是用这个斜率**当场算出来**的。',
            '拖动朱色的那条光线，或者改变焦距 $f$：所有平行于轴射来的光，反射后都**恰好**穿过同一点 $(0,f)$，它叫**焦点**。天线把微弱的信号聚到焦点，接收器就装在那里。',
          ]);
          W.callout(text, {
            kind: 'world', title: '反过来用：车灯',
            text: '切换到"**车灯**"：灯泡放在焦点，射向反光碗的光反射后变成一束**平行光**，可以照得很远。拖动灯泡离开焦点，光束马上散开。所以灯泡的位置必须装得很准。',
          });
          W.callout(text, {
            kind: 'note', title: '"焦点"的"焦"',
            text: '就是"烧焦"的焦：把阳光聚到这里，足以点燃纸片。每届奥运会的圣火，都是在希腊奥林匹亚用一面抛物面镜聚集阳光点燃的。',
          });

          const XR = 2.2, RAYS = [-2, -1.6, -1.2, -0.8, -0.4, 0.4, 0.8, 1.2, 1.6, 2];
          let f = 0.8, mode = 'dish', xh = 1.35, bulb = [0, 0.8], atFocus = true;
          const yP = x => x * x / (4 * f);
          const slope = x => x / (2 * f);                         // y' = x / (2f)
          const rim = () => Math.min(XR, Math.sqrt(4 * f * 3.2));
          /** 方向 d 的光照到切线斜率为 m 的镜面上，反射后的方向 */
          const reflect = (d, m) => {
            const n0 = -m / Math.hypot(m, 1), n1 = 1 / Math.hypot(m, 1), k = 2 * (d[0] * n0 + d[1] * n1);
            return [d[0] - k * n0, d[1] - k * n1];
          };
          /** 竖直入射光在 x 处反射后，穿过对称轴时的高度 */
          const crossY = x => { const r = reflect([0, -1], slope(x)); return yP(x) + (-x / r[0]) * r[1]; };
          /** 从 b 出发沿 d 的光线与抛物线的交点（只取前方的那个） */
          const hitFrom = (b, d) => {
            const A = d[0] * d[0], B = 2 * b[0] * d[0] - 4 * f * d[1], Cc = b[0] * b[0] - 4 * f * b[1];
            let t;
            if (A < 1e-12) { if (Math.abs(B) < 1e-12) return null; t = -Cc / B; }
            else { const D = B * B - 4 * A * Cc; if (D < 0) return null; t = (-B + Math.sqrt(D)) / (2 * A); }
            return t > 1e-9 ? [b[0] + t * d[0], b[1] + t * d[1]] : null;
          };
          let beam = 0;              // 车灯模式：反射光偏离竖直方向的最大角度（度）

          const F = W.figure(fig, { title: '抛物面反射镜（截面）' });
          const p = new Plot(F.body, {
            xmin: -2.6, xmax: 2.6, ymin: -0.35, ymax: 3.4, equal: true, grid: false, axes: false, height: 360,
            draw(p) {
              const c = C(), R = rim(), top = p.v.ymax;
              const ray = Theme.a('gold', .6);
              p.vline(0, { color: Theme.a('axis', .8), dash: [5, 5], width: 1 });
              if (mode === 'dish') {
                for (const x of RAYS) {
                  if (Math.abs(x) > R) continue;
                  const y = yP(x), r = reflect([0, -1], slope(x)), s = -x / r[0] + 0.5;
                  p.seg(x, top, x, y, { color: ray, width: 1.2 });
                  p.seg(x, y, x + r[0] * s, y + r[1] * s, { color: ray, width: 1.2 });
                }
                // 朱色的那一条：标出切线、法线和两个相等的角
                const y = yP(xh), m = slope(xh), r = reflect([0, -1], m), s = -xh / r[0];
                const nn = Math.hypot(m, 1), n = [-m / nn, 1 / nn];
                const ar = 26 / p.sx(1);
                p.line(xh, y, m, { px: 64, color: c.ink2, width: 1.4 });
                p.seg(xh - n[0] * 0.25, y - n[1] * 0.25, xh + n[0] * 0.75, y + n[1] * 0.75, { color: Theme.a('ink2', .7), width: 1, dash: [4, 4] });
                arcBetween(p, xh, y, ar, Math.PI / 2, Math.atan2(n[1], n[0]), { color: c.accent, width: 1.3 });
                arcBetween(p, xh, y, ar * 1.3, Math.atan2(n[1], n[0]), Math.atan2(r[1], r[0]), { color: c.accent, width: 1.3 });
                p.seg(xh, top, xh, y, { color: c.accent, width: 2.2 });
                p.arrow(xh, top, xh, (top + y) / 2, { color: c.accent, width: 2.2 });
                p.seg(xh, y, xh + r[0] * (s + 0.5), y + r[1] * (s + 0.5), { color: c.accent, width: 2.2 });
                p.arrow(xh, y, xh + r[0] * s * 0.55, y + r[1] * s * 0.55, { color: c.accent, width: 2.2 });
                p.dot(xh, y, { color: c.accent, r: 3.5 });
                // 接收器
                p.dot(0, f, { color: c.ink, r: 5.5, halo: true });
                p.label('焦点 (0, f)', 0, f, { dx: 12, dy: -14, size: 12, color: c.ink, bg: true });
              } else {
                beam = 0;
                const N = 36;
                for (let k = 0; k < N; k++) {
                  const th = (k + 0.5) / N * 2 * Math.PI, d = [Math.cos(th), Math.sin(th)];
                  const h = hitFrom(bulb, d);
                  if (h && Math.abs(h[0]) <= R) {
                    const r = reflect(d, slope(h[0]));
                    beam = Math.max(beam, Math.abs(Math.atan2(r[0], r[1])) * 180 / Math.PI);
                    const len = Math.max(0.5, (top + 0.5 - h[1]) / Math.max(0.15, r[1]));
                    p.seg(bulb[0], bulb[1], h[0], h[1], { color: ray, width: 1.2 });
                    p.seg(h[0], h[1], h[0] + r[0] * Math.min(len, 8), h[1] + r[1] * Math.min(len, 8), { color: ray, width: 1.2 });
                  } else {
                    p.seg(bulb[0], bulb[1], bulb[0] + d[0] * 6, bulb[1] + d[1] * 6, { color: Theme.a('gold', .16), width: 1 });
                  }
                }
                if (!atFocus) {
                  p.seg(-0.08, f, 0.08, f, { color: c.ink2, width: 1.4 });
                  p.seg(0, f - 0.08, 0, f + 0.08, { color: c.ink2, width: 1.4 });
                  p.label('焦点', 0, f, { dx: -10, dy: 12, align: 'right', size: 11.5, color: c.ink2, bg: true });
                }
              }
              // 反光碗
              p.shade(yP, -R, R, { g: x => yP(x) - 0.07, fill: Theme.a('ink2', .16) });
              p.fn(yP, { color: c.ink2, width: 2.6, from: -R, to: R });
            },
          });
          p.handle({
            get: () => [xh, p.v.ymax - 0.28],
            set: x => { const R = rim(); xh = U.clamp(x, -R, R); if (Math.abs(xh) < 0.05) xh = xh < 0 ? -0.05 : 0.05; upd(); },
            hidden: () => mode !== 'dish', color: 'accent',
          });
          p.handle({
            get: () => bulb,
            set: (x, y) => {
              x = U.clamp(x, -1.1, 1.1);
              y = U.clamp(y, yP(x) + 0.12, 2.6);
              atFocus = Math.hypot(x, y - f) < 0.08;
              bulb = atFocus ? [0, f] : [x, y];
              upd();
            },
            hidden: () => mode !== 'lamp', color: 'gold', r: 9,
          });
          const ms = W.seg([{ label: '天线：平行光 → 焦点', value: 'dish' }, { label: '车灯：焦点 → 平行光', value: 'lamp' }], {
            value: mode, onChange: v => { mode = v; upd(); },
          });
          const sf = W.slider({
            label: '焦距 $f$', min: 0.35, max: 1.6, step: 0.01, value: f, color: 'gold',
            onInput: v => {
              f = v;
              if (atFocus) bulb = [0, f]; else bulb = [bulb[0], Math.max(bulb[1], yP(bulb[0]) + 0.12)];
              const R = rim(); xh = U.clamp(xh, -R, R);
              upd();
            },
          });
          F.controls.append(ms, sf);

          const roD = W.readouts(fig);
          const rx = W.readout('入射点 $x$', { parent: roD });
          const rm = W.readout("切线斜率 $y'=\\frac{x}{2f}$", { parent: roD });
          const rang = W.readout('入射角 / 反射角', { parent: roD, color: 'accent' });
          const ry = W.readout('反射光穿过轴的高度', { parent: roD, color: 'accent', big: true });
          const rf = W.readout('焦点高度 $f$', { parent: roD, big: true });
          const rall = W.readout('10 条光线偏离焦点的最大距离', { parent: roD });
          const roL = W.readouts(fig);
          const rb = W.readout('灯泡离焦点', { parent: roL });
          const rbeam = W.readout('反射光束的最大偏角', { parent: roL, color: 'gold', big: true });

          function upd() {
            p.render();
            const dish = mode === 'dish';
            roD.style.display = dish ? '' : 'none';
            roL.style.display = dish ? 'none' : '';
            const m = slope(xh), nn = Math.hypot(m, 1), r = reflect([0, -1], m);
            const inc = Math.acos(1 / nn) * 180 / Math.PI;
            const out = Math.acos(U.clamp((r[0] * -m + r[1]) / nn, -1, 1)) * 180 / Math.PI;
            rx.set(U.fmt(xh, 3)); rm.set(U.fmt(m, 4));
            rang.set(U.fmt(inc, 2) + '° / ' + U.fmt(out, 2) + '°');
            ry.set(U.fmt(crossY(xh), 6)); rf.set(U.fmt(f, 6));
            const R = rim();
            let worst = 0;
            for (const x of RAYS) if (Math.abs(x) <= R) worst = Math.max(worst, Math.abs(crossY(x) - f));
            rall.set(sci(worst, 1));
            rb.set(atFocus ? '0（就在焦点）' : U.fmt(Math.hypot(bulb[0], bulb[1] - f), 3));
            rbeam.set(U.fmt(beam, 2, { fixed: true }) + '°');
            F.setCaption(dish ? '金色：平行于轴射来的光线；朱色那条可以拖动（拖上端的圆点），图中标出了它的切线、法线和两个相等的角。'
              : '拖动金色的灯泡。淡淡的光线没有碰到反光碗，直接射了出去。');
          }
          upd();
        },
      },

      /* ================= 11 讲解：不可导的点 ================= */
      {
        id: 'nondiff', kind: 'lesson', title: '不可导的点',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '不是每个点都有导数。导数存在，要求割线斜率从**左右两边**逼近**同一个有限的数**——回想第一章：左右极限必须一致。',
            '右图把视野固定在 $x=0$，并画出两条割线：**紫色**连向左边 $h$ 远处的点，**绿色**连向右边。放大视野（$h$ 随之变小），看看两条割线最后会不会重合。',
          ]);
          const verdict = el('div');
          text.appendChild(verdict);

          const FUN = {
            smooth: { label: '光滑（对照）', f: x => 0.5 * x * x + 0.3 * x, tex: 'f(x)=\\tfrac12x^2+0.3x', say: '两条割线越来越重合，斜率都趋于 $0.3$。导数存在：$f\'(0)=0.3$。', tag: ['可导', 'green'] },
            corner: { label: '尖角', f: Math.abs, tex: 'f(x)=|x|', say: '左边斜率永远是 $-1$，右边永远是 $1$。放大多少倍都是一个"V"字，两条割线永不重合。**不可导**。', tag: ['尖角', 'accent'] },
            cusp: { label: '尖点', f: x => Math.pow(Math.abs(x), 2 / 3), tex: 'f(x)=|x|^{2/3}', say: '越放大，尖得越厉害：左边斜率冲向 $-\\infty$，右边冲向 $+\\infty$。**不可导**。', tag: ['尖点', 'accent'] },
            jump: { label: '跳跃', f: x => (x < 0 ? x / 2 - 0.6 : x / 2 + 0.6), tex: 'f(x)=\\begin{cases}x/2-0.6,&x<0\\\\x/2+0.6,&x\\ge0\\end{cases}', say: '曲线在这里断开了。左边的割线要跨过那道"台阶"，斜率越来越大。函数连续都谈不上，自然**不可导**。', tag: ['不连续', 'accent'] },
            vert: { label: '竖直切线', f: x => Math.cbrt(x), tex: 'f(x)=\\sqrt[3]{x}', say: '曲线光滑，切线也存在——但它是**竖直**的。竖直线的斜率是"无穷大"，不是一个数。所以**不可导**。', tag: ['斜率无穷', 'accent'] },
          };
          let key = 'corner', zoom = 1;
          const fn = () => FUN[key];
          const F = W.figure(fig, { title: '盯住 $x=0$' });
          const p = new Plot(F.body, {
            xmin: -2, xmax: 2, ymin: -1.5, ymax: 1.5, equal: true, height: 340, ticks: false,
            draw(p) {
              const c = C(), f = fn().f, w = (p.v.xmax - p.v.xmin) / 2, hh = w / 2;
              if (key === 'jump') { p.fn(f, { color: c.blue, to: -1e-12, res: 1 }); p.fn(f, { color: c.blue, from: 0, res: 1 }); p.hole(0, -0.6); }
              else p.fn(f, { color: c.blue, res: 1 });
              const f0 = f(0);
              p.line(0, f0, (f(-hh) - f0) / -hh, { color: c.violet, width: 1.8 });
              p.line(0, f0, (f(hh) - f0) / hh, { color: c.green, width: 1.8 });
              p.dot(-hh, f(-hh), { color: c.violet, r: 4 });
              p.dot(hh, f(hh), { color: c.green, r: 4 });
              p.dot(0, f0, { color: c.ink, r: 4.5 });
              p.labelPx('× ' + U.sig(zoom, 3), 12, 16, { size: 13, color: c.ink2, num: true });
            },
          });
          const sl = W.slider({ label: '放大倍数', min: 1, max: 1000, log: true, value: 1, fmt: v => '×' + U.sig(v, 3), onInput: v => { zoom = v; upd(); } });
          const seg = W.seg(Object.keys(FUN).map(k => ({ label: FUN[k].label, value: k })), { value: key, onChange: v => { key = v; upd(); } });
          F.controls.append(seg, sl);
          const ro = W.readouts(fig);
          const rh = W.readout('$h$', { parent: ro });
          const rl = W.readout('左割线斜率', { parent: ro, color: 'violet' });
          const rr = W.readout('右割线斜率', { parent: ro, color: 'green' });
          function upd() {
            const f = fn().f, w = 2 / zoom, f0 = f(0), hh = w / 2;
            p.setView(-w, w, f0 - w * 0.75, f0 + w * 0.75);
            rh.set(U.sig(hh, 3));
            rl.set(U.fmt((f(-hh) - f0) / -hh, 3));
            rr.set(U.fmt((f(hh) - f0) / hh, 3));
            verdict.innerHTML = '';
            verdict.appendChild(el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', html: U.tex(fn().tex) }), W.tag(fn().tag[0], fn().tag[1])),
              el('div', { html: U.md(fn().say) })));
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 高观点：魏尔斯特拉斯的怪物 ================= */
      {
        id: 'monster', kind: 'deep', title: '处处连续、处处不可导的怪物',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '上一幕的"坏点"都是零零星星的几个：尖角、尖点、跳跃。有没有一条曲线，**每一点**都是坏点？',
            '1872 年，德国数学家魏尔斯特拉斯造出了这样一个"怪物"：',
            '$$W(x)=\\cos\\pi x+\\tfrac12\\cos3\\pi x+\\tfrac14\\cos9\\pi x+\\tfrac18\\cos27\\pi x+\\cdots$$',
            '每加一项，波纹的宽度缩成原来的 $\\frac13$，高度减半，一直加到无穷。高度加起来是 $1+\\frac12+\\frac14+\\cdots=2$，第一章的无穷级数保证了它不会"爆掉"。',
            '它处处**连续**：图像一笔就能画完，没有断开的地方。可是拿放大镜去看呢？拖动圆点选一个位置，调高放大倍数，或者按"**自动放大**"。',
            '"放大，再放大"那一幕里，光滑的山路放大后变成了直线。这条曲线却**放大多少倍都一样崎岖**，永远找不到切线。它在**每一点**都不可导。',
            '再把"项数"调成 $2$ 或 $3$ 放大试试：有限项加起来是光滑的，照样会变直。是**无穷多项**造出了怪物。',
          ]);
          W.callout(text, {
            kind: 'deep', title: '可导 ⇒ 连续，连续 ⇏ 可导',
            text: '能放大成直线的曲线，一定是连在一起的，所以**可导一定连续**。反过来却不对：连续只保证"不断开"，不保证"不起皱"。',
          });
          U.paras(text, ['当时不少数学家觉得它很"病态"。据说法国数学家埃尔米特在信里写道，他对这些没有导数的连续函数"感到恐惧"，只想转身走开。']);
          W.callout(text, {
            kind: 'deep', title: '怪物才是多数',
            text: '后来人们发现，在一种精确的意义下（巴拿赫等人 1931 年证明），处处不可导的连续函数**远比**光滑函数多，光滑曲线反倒是罕见的例外。花粉在水中乱窜的轨迹（布朗运动）、股价的走势图，都更像这个怪物，而不像光滑的山路。',
          });

          const AN = [], BN = [];
          for (let n = 0; n < 40; n++) { AN.push(Math.pow(0.5, n)); BN.push(Math.PI * Math.pow(3, n)); }
          let N = 25, a = 0.37, zoom = 1, box = [0, 0, 0, 0];
          const Wf = x => { let s = 0; for (let n = 0; n < N; n++) s += AN[n] * Math.cos(BN[n] * x); return s; };

          const F = W.figure(fig, { title: '魏尔斯特拉斯函数 $W(x)$（取前 $N$ 项）' });
          const big = new Plot(F.body, {
            xmin: -1, xmax: 1, ymin: -2.3, ymax: 2.45, height: 200,
            draw(p) {
              const c = C();
              p.fn(Wf, { color: c.blue, width: 1.3, res: 0.6 });
              const [x0, x1, y0, y1] = box;
              p.px(g => {
                const X0 = p.X(x0), X1 = p.X(x1), Y0 = p.Y(y1), Y1 = p.Y(y0);
                const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2, hw = Math.max((X1 - X0) / 2, 6), hh = Math.max((Y1 - Y0) / 2, 6);
                g.strokeStyle = c.gold; g.lineWidth = 1.4; g.setLineDash([3, 3]);
                g.strokeRect(cx - hw, cy - hh, 2 * hw, 2 * hh);
                g.setLineDash([]);
              });
            },
          });
          big.handle({ get: () => [a, Wf(a)], set: x => { a = U.clamp(x, -0.97, 0.97); update(); }, color: 'accent' });
          const lens = new Plot(F.body, {
            xmin: -1, xmax: 1, ymin: -1, ymax: 1, height: 250, axes: false,
            draw(p) {
              const c = C();
              p.fn(Wf, { color: c.blue, width: 1.8, res: 0.7 });
              p.dot(a, Wf(a), { color: c.accent, r: 4.5 });
              p.labelPx('× ' + U.sig(zoom, 3), 12, 16, { size: 13, color: c.gold, num: true, bg: true });
              p.labelPx('放大镜（纵向自动缩放）', p.W - 12, 16, { align: 'right', size: 11.5, color: c.muted, bg: true });
              p.px(g => { g.strokeStyle = Theme.a(c.gold, .7); g.lineWidth = 2; g.strokeRect(1, 1, p.W - 2, p.H - 2); });
            },
          });
          const ZMAX = 20000;
          const sz = W.slider({ label: '放大倍数', min: 1, max: ZMAX, log: true, value: zoom, fmt: v => '×' + U.sig(v, 3), color: 'gold', onInput: v => { stopAuto(); zoom = v; update(); } });
          const sn = W.slider({ label: '项数 $N$', min: 1, max: 25, step: 1, value: N, fmt: v => String(v), onInput: v => { N = v; update(); } });
          let anim = null;
          const play = W.playBtn(on => {
            if (on) {
              if (zoom >= ZMAX * 0.99) zoom = 1;
              const l0 = Math.log(zoom), l1 = Math.log(ZMAX);
              anim = U.tween(9000 * (l1 - l0) / l1 + 300, e => { zoom = Math.exp(l0 + (l1 - l0) * e); sz.value = zoom; update(); }, () => { play.playing = false; anim = null; }, t => t);
            } else stopAuto();
          }, { small: true, label: '自动放大' });
          function stopAuto() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          F.controls.append(play, sz, sn);
          F.setCaption('上：整条曲线，金框是放大镜盯住的区域。下：放大后的样子。$N=25$ 时，放大到两万倍也看不出和无穷多项的区别。');
          const ro = W.readouts(fig);
          const rZ = W.readout('放大倍数', { parent: ro, color: 'gold' });
          const rB = W.readout('视野里的弯曲程度', { parent: ro, color: 'accent', big: true });
          const rS = W.readout('视野两端连线的斜率', { parent: ro });

          function update() {
            const w = 2 / zoom, x0 = a - w / 2, x1 = a + w / 2, M = 500;
            const y0 = Wf(x0), y1 = Wf(x1);
            let lo = Infinity, hi = -Infinity, dev = 0;
            for (let i = 0; i <= M; i++) {
              const y = Wf(x0 + w * i / M);
              lo = Math.min(lo, y); hi = Math.max(hi, y);
              dev = Math.max(dev, Math.abs(y - (y0 + (y1 - y0) * i / M)));
            }
            const span = Math.max(hi - lo, w * lens.H / Math.max(1, lens.W)) * 1.2, cy = (lo + hi) / 2;
            lens.setView(x0, x1, cy - span / 2, cy + span / 2);
            box = [x0, x1, cy - span / 2, cy + span / 2];
            rZ.set('×' + U.sig(zoom, 3));
            const bend = dev / span * 100;
            rB.set(U.fmt(bend, bend < 1 ? 2 : 1, { fixed: true }) + ' %');
            rS.set(U.fmt((y1 - y0) / w, 2, { fixed: true }));
            big.request();
          }
          update();
        },
      },

      /* ================= 13 证明：圆的切线垂直于半径 ================= */
      {
        id: 'circle', kind: 'proof', title: '圆的切线垂直于半径',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '几何课上有一条定理：**圆的切线垂直于过切点的半径**。现在用这一章的新工具，也就是导数，把它重新证一遍。',
            '取单位圆（半径为 $1$）的上半部分 $y=\\sqrt{1-x^2}$，切点 $P=(x_0,y_0)$，其中 $y_0=\\sqrt{1-x_0^2}>0$。先按定义算切线的斜率：',
          ]);
          W.steps(text, [
            '割线斜率：$\\dfrac{\\sqrt{1-(x_0+h)^2}-\\sqrt{1-x_0^2}}{h}$。',
            '分子分母同乘 $\\sqrt{1-(x_0+h)^2}+\\sqrt{1-x_0^2}$（第一章"数值侦探"里用过这一招），分子变成 $$\\big(1-(x_0+h)^2\\big)-\\big(1-x_0^2\\big)=-2x_0h-h^2.$$',
            '约去 $h$：割线斜率 $=\\dfrac{-(2x_0+h)}{\\sqrt{1-(x_0+h)^2}+\\sqrt{1-x_0^2}}$。',
            '令 $h\\to0$，分母趋于 $2y_0$：$$f\'(x_0)=\\frac{-2x_0}{2y_0}=-\\frac{x_0}{y_0}.$$',
            '半径 $OP$ 的斜率是 $\\dfrac{y_0}{x_0}$。两者相乘：$-\\dfrac{x_0}{y_0}\\cdot\\dfrac{y_0}{x_0}=-1$，所以切线与半径**垂直**。（$x_0=0$ 时，切线水平、半径竖直，同样垂直。）',
          ]);
          U.paras(text, ['拖动 $P$ 沿半圆走：两条斜率一直在变，乘积却始终是 $-1$。把 $h$ 调小，紫色的割线就转到切线上。']);
          L.h(text, '不用计算的理由：对称');
          U.paras(text, [
            '沿直线 $OP$ 把整个图形对折：圆还是那个圆，$P$ 也待在原地。所以 $P$ 处的切线对折以后，**仍然是** $P$ 处的切线。',
            '可切线只有一条，它必须和自己的镜像**重合**。过 $P$ 的直线里，和镜像重合的只有两条：$OP$ 本身（它穿进圆里，不是切线），以及与 $OP$ **垂直**的那一条。',
            '切换到"**对称**"，转动过 $P$ 的那条直线，看它什么时候与镜像重合。',
          ]);
          W.qed(text);

          let th = ctx.state.th != null ? ctx.state.th : 1.05, h = 0.45, mode = 'calc', phi = 1.05 + 1.35;
          const P = () => [Math.cos(th), Math.sin(th)];
          const secant = () => {
            const [x0, y0] = P(), hs = x0 + h <= 0.999 ? h : -h, xq = x0 + hs, yq = Math.sqrt(Math.max(0, 1 - xq * xq));
            return { xq, yq, m: (yq - y0) / hs };
          };
          const mirror = () => {
            const [dx, dy] = P(), u = [Math.cos(phi), Math.sin(phi)], k = u[0] * dx + u[1] * dy;
            return { u, um: [2 * k * dx - u[0], 2 * k * dy - u[1]], k };
          };
          const angDeg = (u, v) => Math.acos(U.clamp(Math.abs(u[0] * v[0] + u[1] * v[1]), 0, 1)) * 180 / Math.PI;

          const F = W.figure(fig, { title: '单位圆上的切线与半径' });
          const p = new Plot(F.body, {
            xmin: -1.6, xmax: 1.6, ymin: -1.25, ymax: 1.5, equal: true, height: 360, xlabel: '', ylabel: '',
            draw(p) {
              const c = C(), [x0, y0] = P();
              p.circle(0, 0, 1, { color: Theme.a('ink2', .35), width: 1.2 });
              p.fn(x => Math.sqrt(Math.max(0, 1 - x * x)), { color: c.blue, from: -1, to: 1, width: 2.4 });
              p.dot(0, 0, { color: c.ink2, r: 3.5 });
              p.label('O', 0, 0, { dx: -10, dy: 12, math: true, size: 15, color: c.ink2 });
              if (mode === 'calc') {
                const s = secant();
                p.line(x0, y0, s.m, { color: Theme.a('violet', .85), width: 1.4 });
                p.dot(s.xq, s.yq, { color: c.violet, r: 4 });
                p.label('Q', s.xq, s.yq, { dx: 8, dy: -12, math: true, size: 14, color: c.violet });
                p.line(x0, y0, -x0 / y0, { color: c.accent, width: 2.2 });
                p.seg(0, 0, x0, y0, { color: c.ink, width: 2 });
                rightMark(p, [x0, y0], [-x0, -y0], [-y0, x0], 12, c.ink2);
              } else {
                const m = mirror();
                p.seg(-1.8 * x0, -1.8 * y0, 1.8 * x0, 1.8 * y0, { color: Theme.a('ink2', .6), width: 1.1, dash: [7, 5] });
                p.label('对折线 OP', 1.5 * x0, 1.5 * y0, { dx: 10, size: 11.5, color: c.ink2, bg: true });
                p.seg(0, 0, x0, y0, { color: c.ink, width: 2 });
                p.line(x0, y0, m.um[1] / m.um[0], { color: c.violet, width: 2, dash: [6, 5] });
                p.line(x0, y0, m.u[1] / m.u[0], { color: c.accent, width: 2.2 });
                const d = angDeg(m.u, m.um);
                if (d < 1 && Math.abs(m.k) < 0.05) rightMark(p, [x0, y0], [-x0, -y0], m.u, 12, c.ink2);
              }
            },
          });
          p.handle({
            get: P,
            set: (x, y) => { th = U.clamp(Math.atan2(Math.max(y, 0), x), 0.12, Math.PI - 0.12); ctx.state.th = th; upd(); },
            onEnd: () => ctx.save(), color: 'ink', label: 'P',
          });
          p.handle({
            get: () => { const [x0, y0] = P(); return [x0 + 0.62 * Math.cos(phi), y0 + 0.62 * Math.sin(phi)]; },
            set: (x, y) => {
              const [x0, y0] = P();
              phi = Math.atan2(y - y0, x - x0);
              const perp = th + Math.PI / 2;
              for (const t of [perp - 2 * Math.PI, perp - Math.PI, perp]) if (Math.abs(phi - t) < 0.025) phi = t;
              upd();
            },
            hidden: () => mode !== 'sym', color: 'accent',
          });
          const ms = W.seg([{ label: '导数', value: 'calc' }, { label: '对称', value: 'sym' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const sh = W.slider({ label: '$h$', min: 0.001, max: 0.8, log: true, value: h, color: 'violet', fmt: v => U.sig(v, 2), onInput: v => { h = v; upd(); } });
          F.controls.append(ms, sh);

          const roC = W.readouts(fig);
          const rP = W.readout('$P=(x_0,y_0)$', { parent: roC });
          const rq = W.readout('割线斜率', { parent: roC, color: 'violet' });
          const rt = W.readout('切线斜率 $-\\frac{x_0}{y_0}$', { parent: roC, color: 'accent' });
          const rr = W.readout('半径斜率 $\\frac{y_0}{x_0}$', { parent: roC });
          const rpr = W.readout('两者之积', { parent: roC, big: true });
          const roS = W.readouts(fig);
          const ra = W.readout('直线与 $OP$ 的夹角', { parent: roS, color: 'accent' });
          const rm = W.readout('直线与镜像的夹角', { parent: roS, color: 'violet', big: true });
          const say = el('div', { class: 'fig-caption' });
          F.el.insertBefore(say, F.caption);

          function upd() {
            const [x0, y0] = P(), calc = mode === 'calc';
            roC.style.display = calc ? '' : 'none';
            roS.style.display = calc ? 'none' : '';
            sh.style.display = calc ? '' : 'none';
            rP.set('(' + U.fmt(x0, 3) + ', ' + U.fmt(y0, 3) + ')');
            rq.set(U.fmt(secant().m, 4));
            rt.set(U.fmt(-x0 / y0, 4));
            if (Math.abs(x0) < 0.004) { rr.set('竖直'); rpr.set('水平 ⊥ 竖直'); }
            else { rr.set(U.fmt(y0 / x0, 4)); rpr.set(U.fmt((-x0 / y0) * (y0 / x0), 6)); }
            const m = mirror(), dm = angDeg(m.u, m.um), dr = angDeg(m.u, P());
            ra.set(U.fmt(dr, 1, { fixed: true }) + '°'); rm.set(U.fmt(dm, 1, { fixed: true }) + '°');
            say.innerHTML = calc ? U.md('割线 $PQ$（紫）随 $h\\to0$ 转向切线（朱）。黑色是半径 $OP$。')
              : dm < 1 ? (dr > 89 ? U.md('**重合了！** 这条直线与 $OP$ 垂直，它和镜像是同一条线，也正是切线。') : U.md('这是 $OP$ 本身：它也和镜像重合，但它穿进了圆里，不是切线。'))
                : U.md('朱色：你转动的直线；紫色虚线：它沿 $OP$ 对折后的镜像。两条线不重合。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 14 收获 ================= */
      {
        id: 'signs', kind: 'reward', title: '里程碑：导数与 √ 键',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '弯曲的山路上，"这一点有多陡"终于有了确切的答案：割线斜率在 $h\\to0$ 时的极限——**导数**，也就是切线的斜率。',
              '速度和坡度，算法一模一样：都是"$\\Delta$ 比 $\\Delta$"的极限。牛顿叫它"流数"，莱布尼茨写成 $\\frac{\\dd y}{\\dd x}$，今天统一叫导数。',
              '更要紧的是，切线不只是用来"看"的，还能用来**算**。沿着切线滑到 $x$ 轴，只用加减乘除，四五步就把 $\\sqrt2$ 算到十几位——计算器上的 $\\sqrt{\\ }$ 键，亮了。',
            ],
            extra(text) {
              const keys = Book.calcKeys ? Book.calcKeys(['√']) : null;
              if (keys) { const box = el('div', { class: 'fig calc-mini' }, keys); text.appendChild(box); }
            },
            notes: [
              '光滑的曲线放得足够大，就和一条直线分不清——那条直线就是**切线**。',
              '割线斜率 $\\frac{f(a+h)-f(a)}{h}$ 在 $h\\to0$ 时的极限，就是**导数** $f\'(a)$；导数 = 切线斜率 = 瞬时变化率。',
              '把每一点的导数收集起来，得到**导函数** $f\'(x)$。$f$ 上升处 $f\'>0$，下降处 $f\'<0$，山顶谷底 $f\'=0$。',
              '切线方程 $y=f(a)+f\'(a)(x-a)$；牛顿法 $x_{n+1}=x_n-\\frac{f(x_n)}{f\'(x_n)}$，正确的位数每步约翻一倍。',
              '尖角、尖点、跳跃、竖直切线处，导数不存在。可导一定连续，连续却不一定可导。',
            ],
            next: '每求一个导数都要算一遍极限，太累了。下一章换一个看法：导数是"以直代曲"的比例尺——先用它一步估出 $\\sin 31^\\circ$。',
          });
        },
      },
    ],
  });
})();
