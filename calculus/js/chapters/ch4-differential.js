/* =========================================================
   第四章 · 以直代曲 —— 微分与线性近似
   幕：
   1 钢板的热胀（叙事）
   2 生长的正方形（探索）              → 卡：正方形的微分
   3 绕地球的绳子（趣题）
   4 Δy 与 dy（讲解）                  → 卡：微分
   5 线性近似（探索）                  → 卡：线性近似
   6 摆钟校准（应用 · 机械工程）
   7 估算订单（挑战，3 星）
   8 dy/dx：一个比（讲解）             → 卡：微分之比
   9 计算机里的 dx 不能太小（应用 · 计算机）
  10 微分就是"局部的线性变换"（高观点）
  11 线性近似的误差 ≈ ½ f″(a)·Δx²（证明）→ 卡：线性近似的误差
  12 里程碑：一阶近似（收获）
   ＋ 长镜头「弯曲的网格，在局部是直的」插在第 5 幕之后（js/films/f4-differential.js）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'd-square', chapter: 'differential', name: '正方形的微分', formula: '\\dd(x^2)=2x\\,\\dd x', desc: '边长多出 $\\dd x$，面积约多出两条细边 $2x\\,\\dd x$；角落的 $(\\dd x)^2$ 可以忽略。' });
  Book.card({ id: 'd-diff', chapter: 'differential', name: '微分', formula: "\\dd y=f'(x)\\,\\dd x", desc: '沿切线走出的改变量。$\\dd x$ 越小，它与真实的 $\\Delta y$ 越难分辨。' });
  Book.card({ id: 'd-linear', chapter: 'differential', name: '线性近似', formula: "f(a+\\Delta x)\\approx f(a)+f'(a)\\,\\Delta x", desc: '在一点附近，用切线代替曲线：新值 ≈ 旧值 + 斜率 × 改变量。' });
  Book.card({ id: 'd-ratio', chapter: 'differential', name: '微分之比', formula: "\\dfrac{\\dd y}{\\dd x}=f'(x)", desc: '莱布尼茨的记号：导数是两个微小改变量的比。' });
  Book.card({ id: 'd-gap', chapter: 'differential', name: '线性近似的误差', formula: "f(a+\\Delta x)-\\big[f(a)+f'(a)\\Delta x\\big]\\approx\\tfrac12f''(a)(\\Delta x)^2", desc: '曲线与切线之间的缝隙，约与 $(\\Delta x)^2$ 成正比，比例系数是 $\\tfrac12f\'\'(a)$。' });

  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const pow10 = k => '10' + String(k).split('').map(ch => SUP[ch] || ch).join('');
  /** 科学记数：2.2×10⁻⁶ */
  const sci = (x, d = 1) => {
    if (x === 0) return '0';
    if (!isFinite(x)) return U.fmt(x);
    const ax = Math.abs(x);
    if (ax >= 1e-3 && ax < 1e5) return U.sig(x, d + 1);
    const [m, e] = x.toExponential(d).split('e');
    return m.replace('-', '−') + '×' + pow10(+e);
  };
  /** 小开关 */
  function toggle(label, on, onChange) {
    const t = el('label', { class: 'toggle' }, el('input', { type: 'checkbox' }), el('span', { class: 'tg' }), el('span', { class: 'small', text: label }));
    const cb = t.querySelector('input');
    cb.checked = !!on;
    cb.addEventListener('change', () => onChange(cb.checked));
    return t;
  }
  /** 长度：自动选用 km / m / cm */
  const fmtLen = m => (m >= 1000 ? U.fmt(m / 1000, 3) + ' km' : m >= 1 ? U.fmt(m, 3) + ' m' : U.fmt(m * 100, 1) + ' cm');
  /** 一只趴下或站起的猫（侧影）：cx 为身体中心，gy 为地面，k∈[0,1] 从趴下到站直，高度 0.125 + 0.13k 米 */
  function drawCat(p, cx, gy, k, col, phase) {
    const s = p.sx(1), X = q => p.X(cx + q), Y = q => p.Y(gy + q);
    const legs = 0.11 * k, sw = 0.018 * Math.sin(phase) * k;
    p.px(g => {
      g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
      if (legs > 0.004) {
        g.lineWidth = Math.max(2, 0.022 * s);
        g.beginPath();
        [[-0.1, sw], [-0.065, -sw], [0.07, -sw], [0.105, sw]].forEach(([lx, d]) => { g.moveTo(X(lx + d), Y(0.006)); g.lineTo(X(lx), Y(legs + 0.02)); });
        g.stroke();
      }
      g.beginPath(); g.ellipse(X(0), Y(legs + 0.045), 0.15 * s, 0.045 * s, 0, 0, Math.PI * 2); g.fill();
      g.lineWidth = Math.max(2, 0.016 * s);
      g.beginPath(); g.moveTo(X(-0.14), Y(legs + 0.055));
      g.quadraticCurveTo(X(-0.25), Y(legs + 0.05), X(-0.235), Y(legs + 0.08 + 0.05 * k)); g.stroke();
      const hx = 0.165, hy = legs + 0.06 + 0.02 * k;
      g.beginPath(); g.arc(X(hx), Y(hy), 0.04 * s, 0, Math.PI * 2); g.fill();
      g.beginPath();
      g.moveTo(X(hx - 0.036), Y(hy + 0.012)); g.lineTo(X(hx - 0.026), Y(hy + 0.065)); g.lineTo(X(hx - 0.004), Y(hy + 0.034)); g.closePath();
      g.moveTo(X(hx + 0.036), Y(hy + 0.012)); g.lineTo(X(hx + 0.026), Y(hy + 0.065)); g.lineTo(X(hx + 0.004), Y(hy + 0.034)); g.closePath();
      g.fill();
      g.fillStyle = Theme.c.panel;
      g.beginPath(); g.arc(X(hx + 0.017), Y(hy + 0.008), Math.max(1.2, 0.006 * s), 0, Math.PI * 2); g.fill();
    });
  }

  /* 第 3、6 幕共用的曲线 */
  const curve = x => 0.12 * x * x * x - 0.75 * x * x + 1.3 * x + 1;
  const curveD = x => 0.36 * x * x - 1.5 * x + 1.3;

  Book.chapter({
    id: 'differential',
    title: '以直代曲',
    subtitle: '微分与线性近似',
    question: '编正弦表的人不可能每个角度都从头算起。已知 $\\sin 30^\\circ=0.5$，**$\\sin 31^\\circ$ 能不能一步估出来？误差有多大？**',
    blurb: '钢板升温，边长多出 0.12 毫米，面积多出多少？在很小的范围里，弯的可以当直的用。',
    outro: '你学会了"**以直代曲**"：在一点附近，切线就是曲线最好的替身——新值 ≈ 旧值 + 斜率 × 改变量。$\\sin 31^\\circ$ 一步就估到了三位。',
    scenes: [
      /* ================= 1 叙事 ================= */
      {
        id: 'workshop', kind: 'story', title: '钢板的热胀',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '夏天的正午，钢轨和桥面会悄悄"长大"：钢每升温 $1^\\circ$C，每米大约伸长 $0.012$ 毫米。铁路和桥梁上都要留伸缩缝，就是这个缘故。',
            '一块边长 $1$ 米的正方形钢板，升温 $10^\\circ$C，边长多出 $0.12$ 毫米。**面积多出多少？**',
            '直接算 $1000.12^2-1000^2$ 当然可以。可工程里要算的"小变化"成千上万，人们想要一个更省事、也更看得清的说法。',
            '拖动右边的温度。你会发现：多出来的面积，几乎全在两条细边上；角上那一小块，小到可以不计。',
            '1684 年，莱布尼茨发表了第一篇微积分论文，用 $\\dd x$ 表示"很小很小的改变量"。这一章研究的，正是这些微小改变量之间的简单关系——**微分**。',
            '它也是终极问题的下一块拼图：已知 $\\sin 30^\\circ=0.5$，能不能**一步**估出 $\\sin 31^\\circ$？',
          ]);
          const ALPHA = 1.2e-5, X = 1000;        // 钢的线膨胀系数（每摄氏度）、边长（毫米）
          const EXAG = 900;                      // 细边画宽 900 倍，否则看不见
          let dT = 10;
          const F = W.figure(fig, { title: '边长 1 米的钢板，升温之后', legend: [['blue', '原来的面积'], ['accent', '两条细边'], ['violet', '角上的小块']] });
          const p = new Plot(F.body, {
            xmin: -0.5, xmax: 4.4, ymin: -0.5, ymax: 4.4, equal: true, grid: false, axes: false, height: 300,
            draw(p) {
              const c = Theme.c, s = 3;
              const w = s * (ALPHA * dT) * EXAG;
              p.rect(0, 0, s, s, { fill: Theme.a('blue', .12), color: c.blue, width: 1.4 });
              if (w > 0.002) {
                p.rect(s, 0, w, s, { fill: Theme.a('accent', .34), color: c.accent, width: 1, glow: false });
                p.rect(0, s, s, w, { fill: Theme.a('accent', .34), color: c.accent, width: 1, glow: false });
                p.rect(s, s, w, w, { fill: Theme.a('violet', .6), color: c.violet, width: 1, glow: false });
              }
              p.label('1 米', s / 2, -0.24, { align: 'center', size: 12, color: c.muted });
              p.tex('x2', '\\cf{x^2}', s / 2, s / 2, { size: 22 });
            },
          });
          const sl = W.slider({ label: '升温', min: 0, max: 40, step: 1, value: dT, color: 'gold', fmt: v => v + ' °C', onInput: v => { dT = v; refresh(); } });
          F.controls.append(sl);
          F.setCaption('细边的宽度画大了 900 倍，否则根本看不见。钢的线膨胀系数取每摄氏度 $1.2\\times10^{-5}$。');
          const ro = W.readouts(fig);
          const rx = W.readout('边长多出 $\\Delta x$', { parent: ro, color: 'gold' });
          const ra = W.readout('面积多出 $\\Delta A$', { parent: ro });
          const r2 = W.readout('两条细边 $2x\\,\\Delta x$', { parent: ro, color: 'accent' });
          const rc = W.readout('角上 $(\\Delta x)^2$', { parent: ro, color: 'violet' });
          function refresh() {
            const dx = ALPHA * X * dT;
            rx.set(U.fmt(dx, 3, { fixed: true }) + ' mm');
            ra.set(U.fmt(2 * X * dx + dx * dx, 4) + ' mm²');
            r2.set(U.fmt(2 * X * dx, 4) + ' mm²');
            rc.set(U.fmt(dx * dx, 4) + ' mm²');
            p.request();
          }
          refresh();
        },
      },

      /* ================= 2 探索：生长的正方形 ================= */
      {
        id: 'square', kind: 'play', title: '生长的正方形',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一块边长为 $x$ 的钢板，面积是 $x^2$。现在让边长多出一点点 $\\dd x$，新的面积是 $(x+\\dd x)^2$。',
            '把多出来的部分拆开看，它由三块组成：',
          ]);
          L.ul(text, [
            '两条细长的边条（==朱色==），每条面积 $x\\cdot\\dd x$；',
            '角落里一个小方块（<span class="hl-violet">紫色</span>），面积 $(\\dd x)^2$。',
          ]);
          L.math(text, '\\Delta A=(x+\\dd x)^2-x^2=2x\\,\\dd x+(\\dd x)^2');
          U.paras(text, ['用滑块把 $\\dd x$ 调小，或者按"**让 dx 缩小**"，看看那个小方块在多出来的面积里还占多大分量。']);
          const concl = el('div');
          text.appendChild(concl);

          let x = 2.2, dx = 0.6;
          const F = W.figure(fig, { title: '边长 $x$ 的钢板，长出 $\\dd x$' });
          const p = new Plot(F.body, {
            xmin: -0.75, xmax: 5.0, ymin: -0.75, ymax: 5.0, equal: true, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C();
              p.rect(0, 0, x, x, { fill: Theme.a('blue', .12), color: c.blue, width: 1.4 });
              p.rect(x, 0, dx, x, { fill: Theme.a('accent', .3), color: c.accent, width: 1.1 });
              p.rect(0, x, x, dx, { fill: Theme.a('accent', .3), color: c.accent, width: 1.1 });
              p.rect(x, x, dx, dx, { fill: Theme.a('violet', .55), color: c.violet, width: 1.1 });
              p.label('x²', x / 2, x / 2, { align: 'center', math: true, size: 26, color: c.blue });
              p.label('x · dx', x + dx, x / 2, { dx: 10, math: true, size: 15, color: c.accent });
              p.label('x · dx', x / 2, x + dx, { dy: -13, align: 'center', math: true, size: 15, color: c.accent });
              p.label('(dx)²', x + dx, x + dx, { dx: 8, dy: -12, math: true, size: 15, color: c.violet });
              p.measure(0, -0.32, x, -0.32, 'x', { color: c.ink2 });
              p.measure(-0.32, 0, -0.32, x, 'x', { color: c.ink2, side: -1 });
              if (p.sx(dx) > 24) p.measure(x, -0.32, x + dx, -0.32, 'dx', { color: c.accent });
              else p.label('dx', x + dx / 2, -0.32, { dy: 16, align: 'center', math: true, size: 14, color: c.accent });
            },
          });
          const bar = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 66,
            draw(p) {
              const c = C();
              const dA = 2 * x * dx + dx * dx, s1 = 2 * x * dx / dA;
              const L0 = 0.03, Wd = 0.94;
              p.rect(L0, .12, Wd * s1, .4, { fill: Theme.a('accent', .55) });
              p.rect(L0 + Wd * s1, .12, Wd * (1 - s1), .4, { fill: c.violet });
              p.labelPx('两条边条  ' + U.fmt(s1 * 100, 2) + '%', p.X(L0), 16, { size: 12.5, color: c.accent });
              p.labelPx('角块  ' + U.fmt((1 - s1) * 100, 2) + '%', p.X(L0 + Wd), 16, { size: 12.5, color: c.violet, align: 'right' });
            },
          });

          const sx = W.slider({ label: '边长 $x$', min: 1, max: 3, step: 0.05, value: x, onInput: v => { x = v; update(); } });
          const sdx = W.slider({ label: '多出 $\\dd x$', min: 0.004, max: 1, log: true, value: dx, fmt: v => U.sig(v, 2), onInput: v => { dx = v; update(); } });
          let anim = null;
          const shrink = W.btn('让 dx 缩小', () => {
            if (anim) anim.stop();
            const d0 = Math.max(dx, 0.3), d1 = 0.004;
            anim = U.tween(2800, e => { dx = d0 * Math.pow(d1 / d0, e); sdx.value = dx; update(); });
          }, { small: true, icon: 'zoom' });
          F.controls.append(shrink, sx, sdx);

          const ro = W.readouts(fig);
          const rA = W.readout('多出的面积 $\\Delta A$', { parent: ro });
          const r1 = W.readout('边条 $2x\\,\\dd x$', { parent: ro, color: 'accent' });
          const r2 = W.readout('角块 $(\\dd x)^2$', { parent: ro, color: 'violet' });
          const r3 = W.readout('$\\Delta A\\div\\dd x$', { parent: ro });

          let revealed = false;
          function reveal() {
            revealed = true;
            concl.innerHTML = '';
            U.paras(concl, ['$\\dd x$ 越小，角块就越不值一提：$\\dd x=0.01$ 时，$(\\dd x)^2=0.0001$，只有 $\\dd x$ 的百分之一。所以']);
            W.keybox(concl, {
              title: '捷径', tex: '\\Delta A\\approx 2x\\,\\dd x',
              note: '更精确的说法是：$\\Delta A\\div\\dd x=2x+\\dd x\\to 2x$。这个 $2x$ 正是 $x^2$ 的导数——第二章里 $s=t^2$ 的速度 $2t$，原来就是正方形的两条边条。',
            });
            W.callout(concl, {
              kind: 'good', title: '试一试',
              text: '边长 $10$ 厘米的钢板，边长多出 $0.1$ 厘米，面积约多 $2\\times10\\times0.1=2$ 平方厘米。精确值是 $2.01$——差的那 $0.01$ 就是角块。',
            });
            ctx.award('d-square');
          }
          function update() {
            const dA = (x + dx) * (x + dx) - x * x;
            rA.set(U.sig(dA, 5)); r1.set(U.sig(2 * x * dx, 5)); r2.set(U.sig(dx * dx, 4));
            r3.set(U.fmt(dA / dx, 4));
            p.request(); bar.request();
            if (!revealed && dx <= 0.02) reveal();
          }
          if (ctx.has('d-square')) reveal();
          update();
        },
      },

      /* ================= 3 趣题：绕地球的绳子 ================= */
      {
        id: 'rope', kind: 'puzzle', title: '绕地球的绳子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const BODIES = {
            ball: { label: '篮球', R: 0.12, fill: 'gold', note: '半径约 12 厘米' },
            earth: { label: '地球', R: 6378137, fill: 'blue', note: '赤道半径约 6378 千米' },
            jup: { label: '木星', R: 71492000, fill: 'gold', note: '赤道半径约 71492 千米' },
          };
          let key = 'earth', dC = 1, answered = false, catX = -0.7, catK = 1, phase = 0, catLoop = null, blockedNow = false;
          const B = () => BODIES[key];
          /** 加长后的绳长 → 新半径 → 缝隙（按定义直接算，不用公式） */
          const gapOf = (R, d) => (2 * Math.PI * R + d) / (2 * Math.PI) - R;
          const ringOf = (R, d) => { const g = gapOf(R, d); return Math.PI * g * (2 * R + g); };
          const g1 = gapOf(BODIES.earth.R, 1) * 100;

          U.paras(text, [
            '一根绳子紧贴着赤道，绕地球一圈，足足 ' + U.fmt(2 * Math.PI * BODIES.earth.R / 1000, 0) + ' 千米长。',
            '现在把绳子**加长 1 米**，再把它均匀地撑起来，让它处处离地一样高。绳子和地面之间，会留出一道缝。',
          ]);
          W.quiz(text, {
            q: '这道缝有多高？能钻过一只猫吗？',
            options: ['不到 1 毫米，连一张纸都塞不进', '约 16 厘米，猫趴下就能钻过去', '约 1 米，人弯腰就能走过去', '要看地球有多大，没法回答'],
            answer: 1,
            explain: '猜对了！很多人的第一感觉是：四万千米才多出 1 米，缝隙一定小得可怜。',
            wrongExplain: '缝隙其实约有 ' + U.fmt(g1, 1) + ' 厘米，一只猫趴下就能钻过去。',
            onResult: () => { answered = true; upd(); },
          });
          W.reveal(text, {
            label: '为什么？揭晓答案',
            text: [
              '设球的半径为 $R$，绳长原来是 $C=2\\pi R$。加长 $1$ 米后，半径变为 $R+\\Delta r$：$$2\\pi(R+\\Delta r)=2\\pi R+1.$$',
              '两边同时减去 $2\\pi R$，得到 $\\Delta r=\\dfrac{1}{2\\pi}$ 米，约 ' + U.fmt(100 / (2 * Math.PI), 1) + ' 厘米。',
              '$R$ 被消掉了！缝隙**与球的大小无关**：绕篮球、绕地球、绕木星，加长 1 米，缝隙都一样高。在右图切换球体试试。',
            ],
            build(b) {
              W.callout(b, {
                kind: 'key', title: '微分的眼光',
                text: '周长 $C=2\\pi r$ 的图像是一条**直线**（斜率 $2\\pi$），所以 $\\Delta C=2\\pi\\,\\Delta r$ **精确**成立，没有正方形角落里那块 $(\\dd x)^2$。对直线来说，线性近似就是精确值。',
              });
              W.callout(b, {
                kind: 'think', title: '面积可就不一样了',
                text: '缝隙下面那一圈细细的圆环，面积是 $\\Delta A=2\\pi R\\,\\Delta r+\\pi(\\Delta r)^2$，它和 $R$ 有关：对地球约有 ' + U.fmt(ringOf(BODIES.earth.R, 1) / 1e6, 2) + ' 平方千米，对篮球只有约 ' + U.fmt(ringOf(BODIES.ball.R, 1), 2) + ' 平方米。$A=\\pi r^2$ 不是直线，线性近似之外还多出一项。',
              });
            },
            onReveal: () => { answered = true; upd(); },
          });

          const F = W.figure(fig, { title: '真实比例：球与绳子' });
          const ov = new Plot(F.body, {
            xmin: -1.3, xmax: 1.3, ymin: -1.18, ymax: 1.22, equal: true, grid: false, axes: false, height: 210,
            draw(p) {
              const c = C(), b = B(), S = 1 / (b.R + gapOf(b.R, dC));
              p.circle(0, 0, b.R * S, { fill: Theme.a(b.fill, b.fill === 'blue' ? .16 : .3), color: c[b.fill], width: 1.4 });
              p.circle(0, 0, 1, { color: c.accent, width: 1.6 });
              if (answered) {
                p.px(g => { g.beginPath(); g.arc(p.X(0), p.Y(1), 11, 0, Math.PI * 2); g.strokeStyle = c.ink2; g.lineWidth = 1.2; g.setLineDash([3, 3]); g.stroke(); g.setLineDash([]); });
                p.label('放大镜看这里', 0, 1, { dx: 16, dy: -8, size: 11.5, color: c.ink2, bg: true });
              }
              p.labelPx(b.label + '：' + b.note, 10, p.H - 14, { size: 11.5, color: c.muted });
              p.labelPx('朱色：加长后撑起的绳子', p.W - 10, p.H - 14, { align: 'right', size: 11.5, color: c.accent });
            },
          });
          const sb = W.seg(Object.keys(BODIES).map(k => ({ label: BODIES[k].label, value: k })), { value: key, onChange: v => { key = v; upd(); } });
          const sd = W.slider({ label: '绳子加长 $\\Delta C$', min: 0.1, max: 3, step: 0.05, value: dC, fmt: v => U.fmt(v, 2, { fixed: true }) + ' m', onInput: v => { dC = v; upd(); } });
          F.controls.append(sb, sd);

          const Z = W.figure(fig, { title: '放大镜：顺着赤道方向看过去' });
          const zm = new Plot(Z.body, {
            xmin: -0.55, xmax: 0.55, ymin: -0.3, ymax: 0.4, equal: true, axes: false, height: 240,
            draw(p) {
              const c = C(), b = B(), R = b.R, g = gapOf(R, dC);
              if (R < 1) p.circle(0, -R, R, { fill: Theme.a(b.fill, .3), color: c[b.fill], width: 1.6 });
              else {
                const pts = [];
                for (let i = 0; i <= 80; i++) { const x = p.v.xmin + (p.v.xmax - p.v.xmin) * i / 80; pts.push([x, -x * x / (Math.sqrt(R * R - x * x) + R)]); }
                p.poly(pts.concat([[p.v.xmax, p.v.ymin - 1], [p.v.xmin, p.v.ymin - 1]]), { fill: Theme.a(b.fill, .14), stroke: false });
                p.path(pts, { color: c[b.fill], width: 1.6 });
                drawCat(p, catX, 0, catK, Theme.a('ink2', .88), phase);
                if (blockedNow) p.label('钻不过去！', catX + 0.17, 0.16, { dx: -6, dy: -12, align: 'right', size: 12, color: c.accent, bg: true });
              }
              p.seg(0, 0, 0, g, { color: c.accent, width: 1.2, dash: [3, 3] });
              p.label('Δr = ' + U.fmt(g * 100, 1) + ' cm', 0, g * 0.45, { dx: 8, size: 12.5, color: c.accent, bg: true });
              p.dot(0, g, { color: c.accent, r: 4.5 });
              p.label('绳子（横截面）', 0, g, { dx: 10, dy: -12, size: 11.5, color: c.accent, bg: true });
              const x0 = p.v.xmax - 0.17, y0 = p.v.ymin + 0.05;
              p.seg(x0, y0, x0 + 0.1, y0, { color: c.ink2, width: 2.2, cap: 'butt' });
              p.label('10 cm', x0 + 0.05, y0, { dy: -11, align: 'center', size: 11, color: c.ink2 });
            },
          });

          const ro = W.readouts(fig);
          const rR = W.readout('半径 $R$', { parent: ro });
          const rC = W.readout('原来的绳长 $2\\pi R$', { parent: ro });
          const rrel = W.readout('绳长增加了', { parent: ro });
          const rg = W.readout('缝隙 $\\Delta r$', { parent: ro, color: 'accent', big: true });

          function startCat() {
            if (catLoop) return;
            catLoop = zm.animate(dt => {
              if (B().R < 1) return;
              const clear = gapOf(B().R, dC) - 0.006 - 0.008;        // 减去绳子的半径和一点余量
              const blocked = clear < 0.125;
              const near = catX > -0.4 && catX < 0.28;
              const target = near ? U.clamp((clear - 0.125) / 0.13, 0, 1) : 1;
              catK += (target - catK) * Math.min(1, dt * 6);
              const v = 0.18 * (0.4 + 0.6 * catK), stopX = -0.215;
              blockedNow = blocked && catX <= stopX + 1e-9 && catX > stopX - 0.2;
              if (blocked && catX <= stopX && catX + v * dt > stopX) catX = stopX;
              else if (!(blocked && Math.abs(catX - stopX) < 1e-9)) { catX += v * dt; phase += v * dt * 40; }
              if (catX > 0.72) catX = -0.72;
            });
          }
          function upd() {
            const b = B(), C0 = 2 * Math.PI * b.R, g = gapOf(b.R, dC);
            rR.set(fmtLen(b.R)); rC.set(fmtLen(C0)); rrel.set(sci(dC / C0 * 100, 1) + ' %');
            rg.set(answered ? U.fmt(g * 100, 2) + ' cm' : '?');
            F.controls.style.display = answered ? '' : 'none';
            Z.el.style.display = answered ? '' : 'none';
            F.setCaption(answered ? '真实比例下，地球和木星上的绳子与地面完全重合，篮球的却松松垮垮——可缝隙一样高。' : '先在左边猜一猜。答题之后，这里会出现放大镜和更多选项。');
            Z.setCaption(b.R < 1 ? '篮球比猫还小，猫只好在旁边看着。绳子缩成了一个点，离球顶同样是 ' + U.fmt(g * 100, 1) + ' 厘米。'
              : '绳子缩成了一个点。' + b.label + '太大，在这么小的范围里地面看起来是平的；猫趴下时高约 12.5 厘米。');
            if (answered) startCat();
            ov.request(); zm.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：Δy 与 dy ================= */
      {
        id: 'dy', kind: 'lesson', title: 'Δy 与 dy',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "钢板上\"两条细边是主角、角上一块可以不计\"，只是巧合吗？换成任何一条光滑的曲线：自变量变一点，函数值变多少？我们想要一个**又简单、又够准**的说法。" });
          U.paras(text, [
            '钢板告诉我们：多出的面积 $\\Delta A$ 里，主角是 $2x\\,\\dd x$，配角 $(\\dd x)^2$ 微不足道。这件事对**任何**光滑的曲线都成立。',
            '设 $y=f(x)$，让 $x$ 增加一点点 $\\Delta x$。$y$ 的改变有两种算法：',
          ]);
          L.ul(text, [
            '<span class="hl-blue">**$\\Delta y$**</span>：沿着**曲线**走，真实的改变量 $f(x+\\Delta x)-f(x)$；',
            "==**$\\dd y$**==：沿着**切线**走，改变量 $f'(x)\\,\\Delta x$。",
          ]);
          U.paras(text, [
            '对自变量 $x$ 来说，$\\Delta x$ 和 $\\dd x$ 是一回事。',
            '拖动两个圆点，或者用滑块把 $\\dd x$ 调小。盯住<span class="hl-violet">紫色</span>的差距 $\\Delta y-\\dd y$：它不仅变小，而且比 $\\dd x$ 本身**小得更快**——看表格最后一列。',
          ]);
          W.keybox(text, {
            title: '微分', tex: "\\dd y=f'(x)\\,\\dd x",
            note: '$\\dd y$ 叫作 $y$ 的**微分**。$\\dd x$ 很小时，$\\Delta y\\approx\\dd y$，二者之差与 $\\dd x$ 相比可以忽略。',
          });
          W.callout(text, {
            kind: 'think', title: '为什么差距小得更快？',
            text: '因为曲线在切点附近"几乎是直的"，它偏离切线的程度大约与 $(\\dd x)^2$ 成正比——就像正方形角落那块 $(\\dd x)^2$。',
          });

          const f = curve, df = curveD;
          let x0 = 3.5, h = 1.1, zoom = false;
          const BASE = [-0.5, 5.4, -0.4, 4.2];
          const F = W.figure(fig, { title: '沿曲线 vs. 沿切线' });
          const p = new Plot(F.body, {
            xmin: BASE[0], xmax: BASE[1], ymin: BASE[2], ymax: BASE[3], height: 340,
            draw(p) {
              const c = C();
              const x1 = x0 + h, f0 = f(x0), f1 = f(x1), dy = df(x0) * h;
              const off = (p.v.xmax - p.v.xmin) / p.W * 4.5;
              p.fn(f, { color: c.blue });
              p.line(x0, f0, df(x0), { color: c.accent, width: 1.6 });
              p.seg(x0, f0, x1, f0, { color: c.ink2, width: 1.2, dash: [4, 4] });
              // 差距底色
              const gpx = Math.abs(p.Y(f1) - p.Y(f0 + dy));
              p.rect(x1 - 3 * off, Math.min(f1, f0 + dy), 6 * off, Math.abs(f1 - f0 - dy), { fill: Theme.a('violet', .28) });
              p.seg(x1 - off, f0, x1 - off, f1, { color: c.blue, width: 3, cap: 'butt' });
              p.seg(x1 + off, f0, x1 + off, f0 + dy, { color: c.accent, width: 3, cap: 'butt' });
              p.dot(x1, f0 + dy, { color: c.accent, r: 3.5 });
              const tiny = Math.abs(p.Y(f1) - p.Y(f0)) < 16;
              if (!tiny) {
                p.label('Δy', x1 - off, (f0 + f1) / 2, { dx: -8, align: 'right', math: true, size: 15, color: c.blue, bg: true });
                p.label('dy', x1 + off, f0 + dy / 2, { dx: 8, math: true, size: 15, color: c.accent, bg: true });
              }
              if (gpx > 18) p.label('Δy − dy', x1 + 3 * off, (f1 + f0 + dy) / 2, { dx: 6, math: true, size: 13.5, color: c.violet, bg: true });
              if (p.sx(h) > 30) p.label('dx', (x0 + x1) / 2, f0, { dy: 13, align: 'center', math: true, size: 15, color: c.ink2, bg: true });
            },
          });
          p.handle({ get: () => [x0, f(x0)], set: x => { x0 = U.clamp(x, 0, 4.4); h = Math.min(h, 5.2 - x0); sl.value = h; update(true); }, color: 'accent' });
          p.handle({ get: () => [x0 + h, f(x0 + h)], set: x => { h = U.clamp(x - x0, 0.001, 5.2 - x0); sl.value = h; update(); }, color: 'blue' });
          const sl = W.slider({ label: '$\\dd x$', min: 0.001, max: 1.6, log: true, value: h, fmt: v => U.sig(v, 2), onInput: v => { h = Math.min(v, 5.2 - x0); update(); } });
          const zb = el('label', { class: 'toggle' }, el('input', { type: 'checkbox' }), el('span', { class: 'tg' }), el('span', { class: 'small', text: '跟随放大' }));
          zb.querySelector('input').addEventListener('change', e => { zoom = e.target.checked; update(); });
          F.controls.append(sl, zb);

          const ro = W.readouts(fig);
          const rdx = W.readout('$\\dd x=\\Delta x$', { parent: ro });
          const rDy = W.readout('$\\Delta y$', { parent: ro, color: 'blue' });
          const rdy = W.readout('$\\dd y$', { parent: ro, color: 'accent' });
          const rg = W.readout('$\\Delta y-\\dd y$', { parent: ro, color: 'violet' });
          const rr = W.readout('$(\\Delta y-\\dd y)\\div\\dd x$', { parent: ro });
          const tbl = W.table(fig, ['$\\dd x$', '$\\Delta y$', '$\\dd y$', '$\\Delta y-\\dd y$', '$(\\Delta y-\\dd y)\\div\\dd x$']);

          function update() {
            const f0 = f(x0), Dy = f(x0 + h) - f0, dy = df(x0) * h;
            rdx.set(U.sig(h, 3)); rDy.set(U.sig(Dy, 4)); rdy.set(U.sig(dy, 4));
            rg.set(U.sig(Dy - dy, 3)); rr.set(U.sig((Dy - dy) / h, 3));
            tbl.rows([1, 0.5, 0.1, 0.05, 0.01, 0.001].map(hh => {
              const D = f(x0 + hh) - f0, d = df(x0) * hh;
              return [U.sig(hh, 3), U.sig(D, 4), U.sig(d, 4), U.sig(D - d, 3), U.sig((D - d) / hh, 3)];
            }));
            if (zoom) {
              const w = 2.8 * h;
              const ys = [f0, f(x0 + h), f0 + dy];
              const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
              const hy = w * (BASE[3] - BASE[2]) / (BASE[1] - BASE[0]) / 2;
              if (w < BASE[1] - BASE[0]) p.setView(x0 - 0.75 * h, x0 + 2.05 * h, cy - hy, cy + hy);
              else p.setView(...BASE);
            } else p.setView(...BASE);
            p.request();
            if (h < 0.06) ctx.award('d-diff');
          }
          update();
        },
      },

      /* ================= 5 探索：线性近似 ================= */
      {
        id: 'linear', kind: 'play', title: '线性近似',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "编表的人知道 $\\sin 30^\\circ=0.5$，却要算 $\\sin 31^\\circ$、$\\sin 32^\\circ$……不可能每个都从头算起。**已知一个点，能不能一步估出它旁边的点？**" });
          U.paras(text, [
            '既然在一点附近曲线和切线几乎重合，想算曲线上的值，就可以**用切线上的值来代替**。',
            "在点 $a$ 处，切线是 $y=f(a)+f'(a)(x-a)$。令 $x=a+\\Delta x$，就得到：",
          ]);
          W.keybox(text, {
            title: '线性近似', tex: "f(a+\\Delta x)\\approx f(a)+f'(a)\\,\\Delta x",
            note: '口诀：**新值 ≈ 旧值 + 斜率 × 改变量**。',
          });
          U.paras(text, ['右边有四个函数。拖动蓝色圆点：离 $a$ 越远，切线这个"替身"错得越厉害；离得越近，它又准得惊人。']);
          W.callout(text, {
            kind: 'note', title: '斜率从哪来？',
            text: '这里的几个斜率暂时直接告诉你：$\\sqrt x$ 在 $4$ 处斜率是 $\\tfrac14$，$\\tfrac1x$ 在 $1$ 处是 $-1$，$\\sin x$ 在 $0$ 处是 $1$。它们是怎么算出来的，第五章揭晓。',
          });
          const tail = el('div');
          text.appendChild(tail);

          const PRE = {
            sqrt: { f: Math.sqrt, a: 4, m: 0.25, tex: '\\sqrt{x}', mtex: "f'(4)=\\tfrac14", view: [-0.6, 10, -0.9, 3.8], dom: [0, 9.6], from: 0, x: 7 },
            sq: { f: x => x * x, a: 3, m: 6, tex: 'x^2', mtex: "f'(3)=6", view: [0.4, 5.4, -3, 27], dom: [0.6, 5.2], from: null, x: 4.4 },
            inv: { f: x => 1 / x, a: 1, m: -1, tex: '\\tfrac1x', mtex: "f'(1)=-1", view: [-0.1, 3.4, -1.4, 4.2], dom: [0.24, 3.2], from: 0.08, x: 2 },
            sin: { f: Math.sin, a: 0, m: 1, tex: '\\sin x', mtex: "f'(0)=1", view: [-3.6, 3.6, -1.8, 1.8], dom: [-3.4, 3.4], from: null, x: 1.2 },
          };
          let key = 'sqrt', x = PRE.sqrt.x;
          const P = () => PRE[key];
          const F = W.figure(fig, { title: '切线：曲线在 $a$ 附近的替身' });
          const v0 = PRE.sqrt.view;
          const p = new Plot(F.body, {
            xmin: v0[0], xmax: v0[1], ymin: v0[2], ymax: v0[3], height: 340,
            draw(p) {
              const c = C(), Q = P();
              const fa = Q.f(Q.a), est = fa + Q.m * (x - Q.a), tru = Q.f(x);
              p.fn(Q.f, { color: c.blue, from: Q.from != null ? Q.from : undefined });
              p.line(Q.a, fa, Q.m, { color: c.accent, width: 1.8 });
              p.vline(Q.a, { color: c.axis });
              p.seg(x, est, x, tru, { color: c.violet, width: 3.2, cap: 'butt' });
              p.dot(Q.a, fa, { color: c.ink, r: 4.5 });
              p.label('a', Q.a, fa, { dx: 8, dy: Q.m >= 0 ? 14 : -14, math: true, size: 15, color: c.ink, bg: true });
              p.dot(x, est, { color: c.accent, r: 4.5 });
              const up = est > tru;
              p.label('切线估计', x, est, { dx: 10, dy: up ? -12 : 12, size: 12.5, color: c.accent, bg: true });
              p.label('真实值', x, tru, { dx: 10, dy: up ? 12 : -12, size: 12.5, color: c.blue, bg: true });
            },
          });
          p.handle({
            get: () => [x, P().f(x)],
            set: nx => { const d = P().dom; x = U.clamp(nx, d[0], d[1]); update(); },
            color: 'blue', onEnd: () => ctx.award('d-linear'),
          });
          const seg = W.seg([
            { label: '$\\sqrt{x}$ 在 $4$', value: 'sqrt' }, { label: '$x^2$ 在 $3$', value: 'sq' },
            { label: '$\\tfrac1x$ 在 $1$', value: 'inv' }, { label: '$\\sin x$ 在 $0$', value: 'sin' },
          ], { value: key, onChange: v => { key = v; x = PRE[v].x; p.setView(...PRE[v].view); update(); ctx.award('d-linear'); } });
          F.controls.append(seg);

          const ro = W.readouts(fig);
          const rm = W.readout('已知', { parent: ro });
          const rd = W.readout('$\\Delta x$', { parent: ro });
          const rt = W.readout('真实值', { parent: ro, color: 'blue' });
          const re = W.readout('切线估计', { parent: ro, color: 'accent' });
          const rerr = W.readout('误差', { parent: ro, color: 'violet' });
          const tbl = W.table(fig, ['$\\Delta x$', '真实值', '切线估计', '误差', '误差 $\\div(\\Delta x)^2$']);

          U.paras(tail, [
            '看表格最后一列：$\\Delta x$ 缩小 $10$ 倍，误差大约缩小 $100$ 倍——误差与 $(\\Delta x)^2$ 成正比。这就是为什么线性近似在"很近"的地方如此好用。',
            '（$\\sin x$ 在 $0$ 处更特别：误差缩小得还要快，最后一列甚至趋于 $0$。因为那里的曲线几乎不弯——第八章会告诉你其中的道理。）',
          ]);

          function update() {
            const Q = P(), fa = Q.f(Q.a);
            const dX = x - Q.a, est = fa + Q.m * dX, tru = Q.f(x);
            rm.set(U.tex('f(x)=' + Q.tex + ',\\ ' + Q.mtex));
            rd.set(U.fmt(dX, 3)); rt.set(U.fmt(tru, 5)); re.set(U.fmt(est, 5)); rerr.set(U.sig(Math.abs(est - tru), 3));
            tbl.rows([1, 0.1, 0.01, 0.001].map(d => {
              const xx = Q.a + d, t = Q.f(xx), e = fa + Q.m * d, er = Math.abs(t - e);
              return [String(d), U.fmt(t, 7), U.fmt(e, 7), U.sig(er, 3), U.sig(er / (d * d), 3)];
            }));
            p.request();
          }
          update();
        },
      },

      /* ================= 6 应用：摆钟校准 ================= */
      {
        id: 'pendulum', kind: 'world', tag: '机械工程', title: '摆钟校准',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const G = 9.80665, DAY = 86400;
          const Tof = L => 2 * Math.PI * Math.sqrt(L / G);
          /** 每天慢多少秒（负数表示快）：钟把每个周期 T′ 都当成 T 来数 */
          const lossExact = (L, d) => DAY * (1 - Math.sqrt(L / (L + d)));
          const lossLin = (L, d) => DAY * 0.5 * d / L;
          const say = s => (Math.abs(s) < 0.005 ? '分秒不差' : (s > 0 ? '慢 ' : '快 ') + U.fmt(Math.abs(s), 2, { fixed: true }) + ' 秒');
          const d1 = Math.abs(lossExact(1, 0.001) - lossLin(1, 0.001));

          U.paras(text, [
            '老式摆钟靠摆的来回摆动计时。摆长为 $L$ 的摆，来回一次的时间（**周期**）是 $$T=2\\pi\\sqrt{\\frac{L}{g}},$$ 其中 $g\\approx9.8\\ \\text{m/s}^2$ 是重力加速度。摆长 $1$ 米时，$T\\approx' + U.fmt(Tof(1), 3) + '$ 秒。',
            '摆锤下面有一颗**调节螺母**。钟走快了，就把螺母往下旋，让摆长一点；走慢了，就往上旋。可是，**该旋多少？**',
            '用微分来算。周期与 $\\sqrt L$ 成正比，而 $\\sqrt x$ 的斜率是 $\\frac{1}{2\\sqrt x}$（"线性近似"那一幕里，$\\sqrt x$ 在 $4$ 处的斜率 $\\frac14$ 就是这样来的）。于是：',
          ]);
          W.keybox(text, {
            title: '相对变化减半', tex: '\\frac{\\dd T}{T}=\\frac12\\cdot\\frac{\\dd L}{L}',
            note: '由 $\\dd T=\\frac{2\\pi}{\\sqrt g}\\cdot\\frac{1}{2\\sqrt L}\\,\\dd L$，两边除以 $T=\\frac{2\\pi}{\\sqrt g}\\sqrt L$ 即得：摆长的相对变化，有一半传给了周期。',
          });
          U.paras(text, [
            '摆长 $1$ 米，螺母调长 $1$ 毫米：$\\frac{\\dd L}{L}=\\frac{1}{1000}$，周期就变长 $\\frac{1}{2000}$。一天有 $86400$ 秒，钟每天约慢 $86400\\times\\frac12\\times\\frac{1}{1000}=' + U.fmt(lossLin(1, 0.001), 1) + '$ 秒。',
            '在右边旋动螺母，再按"**快进一天**"，看钟面上的指针（朱色虚线是标准时间）。调 $1$ 毫米时，微分估计和精确值只差 $' + U.fmt(d1, 2) + '$ 秒；下图里，精确的误差曲线和它的切线几乎贴在一起。',
          ]);
          W.callout(text, {
            kind: 'world', title: '热胀冷缩',
            text: '钢的温度每升高 $1^\\circ\\mathrm{C}$，大约伸长十万分之一点二。夏天比冬天热 $10^\\circ\\mathrm{C}$，$1$ 米长的钢摆杆就伸长约 $0.12$ 毫米，钟每天慢约 ' + U.fmt(lossLin(1, 1.2e-4), 1) + ' 秒。所以精密的摆钟要做"温度补偿"：用两种热胀程度不同的金属，让伸长互相抵消。',
          });
          W.callout(text, {
            kind: 'note', title: '同一个公式，换个字母',
            text: '对 $g$ 也一样：$\\frac{\\dd T}{T}=-\\frac12\\cdot\\frac{\\dd g}{g}$。1672 年，法国天文学家里歇尔把在巴黎校准好的摆钟带到靠近赤道的卡宴，据记载它每天慢了约两分半钟。按上式，那里的重力比巴黎弱了约 ' + U.fmt(2 * 150 / DAY * 100, 2) + '%。这后来成了"地球是扁的"的证据之一。',
          });

          let Lm = 1, dmm = 1, tTrue = 0, tClock = 0, ffFrom = null, tReal = 0;
          const F = W.figure(fig, { title: '摆钟' });
          const p = new Plot(F.body, {
            xmin: -1.2, xmax: 1.2, ymin: -1.72, ymax: 0.86, equal: true, grid: false, axes: false, height: 380,
            draw(p) {
              const c = C(), T0 = Tof(Lm), T1 = Tof(Lm + dmm / 1000);
              p.px(g => {
                const x0 = p.X(-0.48), x1 = p.X(0.48), y0 = p.Y(0.82), y1 = p.Y(-1.66), r = 14;
                g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x1, y0, x1, y1, r); g.arcTo(x1, y1, x0, y1, r); g.arcTo(x0, y1, x0, y0, r); g.arcTo(x0, y0, x1, y0, r); g.closePath();
                g.fillStyle = Theme.a('gold', .07); g.fill(); g.strokeStyle = Theme.a('ink2', .5); g.lineWidth = 1.4; g.stroke();
              });
              // 钟面
              const cx = 0, cy = 0.46, R = 0.28;
              p.circle(cx, cy, R, { fill: c.panel, color: c.ink2, width: 1.6 });
              for (let k = 0; k < 60; k++) {
                const a = Math.PI / 2 - k * Math.PI / 30, big = k % 5 === 0, r0 = big ? R * 0.82 : R * 0.9;
                p.seg(cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), cx + R * 0.96 * Math.cos(a), cy + R * 0.96 * Math.sin(a), { color: big ? c.ink2 : Theme.a('ink2', .4), width: big ? 1.6 : 0.8, cap: 'butt' });
              }
              const hand = (frac, len, w, col, dash) => { const a = Math.PI / 2 - frac * 2 * Math.PI; p.seg(cx, cy, cx + len * Math.cos(a), cy + len * Math.sin(a), { color: col, width: w, dash }); };
              hand((tTrue % 43200) / 43200, R * 0.5, 2.2, Theme.a('accent', .6), [3, 3]);
              hand((tTrue % 3600) / 3600, R * 0.78, 1.6, Theme.a('accent', .6), [3, 3]);
              hand((tClock % 43200) / 43200, R * 0.5, 3, c.ink);
              hand((tClock % 3600) / 3600, R * 0.78, 2, c.ink);
              if (ffFrom == null) hand((tClock % 60) / 60, R * 0.86, 1, c.accent);
              p.dot(cx, cy, { color: c.ink, r: 3 });
              // 摆（螺母的位移放大 30 倍显示）
              const base = 0.62 + 0.42 * (Lm - 0.25) / 1.25;
              const Lv = base + U.clamp(30 * dmm / 1000 * base / Lm, -0.3, 0.55);
              const th = 0.16 * Math.sin(2 * Math.PI * tReal / T1);
              const piv = [0, 0.1], sn = Math.sin(th), cs = Math.cos(th);
              const bx = piv[0] + Lv * sn, by = piv[1] - Lv * cs, nx = bx + 0.135 * sn, ny = by - 0.135 * cs;
              p.seg(piv[0], piv[1], nx, ny, { color: c.ink2, width: 1.6 });
              p.circle(bx, by, 0.1, { fill: Theme.a('gold', .75), color: c.gold, width: 1.4 });
              p.px(g => {
                g.save(); g.translate(p.X(nx), p.Y(ny)); g.rotate(-th);
                const w = p.sx(0.075), h = p.sx(0.036);
                g.fillStyle = c.ink2; g.fillRect(-w / 2, -h / 2, w, h);
                g.restore();
              });
              p.dot(piv[0], piv[1], { color: c.ink2, r: 3 });
              p.label('调节螺母', nx, ny, { dx: 16, size: 11.5, color: c.ink2, bg: true });
              p.labelPx('周期 ' + U.fmt(T1, 4) + ' s', 12, 16, { size: 12, color: c.ink2, num: true, bg: true });
            },
          });
          const ff = W.playBtn(on => { ffFrom = on ? tTrue : null; clockRO(); }, { small: true, label: '快进一天' });
          const rst = W.btn('对表', () => { tTrue = 0; tClock = 0; ffFrom = null; ff.playing = false; clockRO(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          const sd = W.slider({ label: '螺母调节 $\\Delta L$', min: -20, max: 20, step: 0.1, value: dmm, color: 'accent', fmt: v => (v > 0 ? '+' : v < 0 ? '−' : '') + U.fmt(Math.abs(v), 1, { fixed: true }) + ' mm', onInput: v => { dmm = v; upd(); } });
          const sL = W.slider({ label: '摆长 $L$', min: 0.25, max: 1.5, step: 0.01, value: Lm, fmt: v => U.fmt(v, 2, { fixed: true }) + ' m', onInput: v => { Lm = v; upd(); } });
          F.controls.append(ff, rst, sd, sL);
          F.setCaption('朱色虚线指针是标准时间，黑色指针是这台摆钟显示的时间。（螺母的位移放大了 30 倍显示。）');
          const roC = W.readouts(fig);
          const rTt = W.readout('标准时间', { parent: roC });
          const rTc = W.readout('摆钟显示', { parent: roC });
          const rTd = W.readout('摆钟比标准', { parent: roC, color: 'accent', big: true });

          const F2 = W.figure(fig, { title: '每天的误差：精确值与微分估计' });
          const q = new Plot(F2.body, {
            xmin: -21, xmax: 21, ymin: -1000, ymax: 1000, height: 200, xlabel: 'ΔL (mm)', ylabel: '秒/天',
            draw(q) {
              const c = C();
              q.fn(x => lossLin(Lm, x / 1000), { color: c.accent, width: 1.6, dash: [6, 4] });
              q.fn(x => lossExact(Lm, x / 1000), { color: c.blue, width: 2.2 });
              q.dot(dmm, lossLin(Lm, dmm / 1000), { color: c.accent, r: 3.5 });
              q.dot(dmm, lossExact(Lm, dmm / 1000), { color: c.blue, r: 4.5 });
              q.labelPx('蓝：精确值　朱色虚线：微分估计（切线）', q.W - 10, q.H - 14, { align: 'right', size: 11.5, color: c.muted, bg: true });
            },
          });
          const ro = W.readouts(fig);
          const rT = W.readout('校准时周期 $T$', { parent: ro });
          const rT1 = W.readout("调节后周期 $T'$", { parent: ro });
          const rEx = W.readout('每天（精确）', { parent: ro, color: 'blue', big: true });
          const rLi = W.readout('每天（微分估计）', { parent: ro, color: 'accent', big: true });
          const rDf = W.readout('两者相差', { parent: ro });

          const two = n => String(Math.floor(n)).padStart(2, '0');
          const hms = t => two(t / 3600) + ':' + two(t % 3600 / 60) + ':' + U.fmt(t % 60, 1, { fixed: true }).padStart(4, '0');
          function clockRO() {
            rTt.set(hms(tTrue)); rTc.set(hms(tClock)); rTd.set(say(tTrue - tClock));
          }
          let acc = 0;
          p.animate(dt => {
            tReal += dt;
            const ratio = Tof(Lm) / Tof(Lm + dmm / 1000);
            let step = dt;
            if (ffFrom != null) {
              step = dt * 7200;
              if (tTrue + step >= ffFrom + DAY) { step = ffFrom + DAY - tTrue; ffFrom = null; ff.playing = false; acc = 1; }
            }
            tTrue += step; tClock += step * ratio;
            acc += dt;
            if (acc > 0.2 || ffFrom != null) { acc = 0; clockRO(); }
          });
          function upd() {
            const d = dmm / 1000, T0 = Tof(Lm), T1 = Tof(Lm + d), ex = lossExact(Lm, d), li = lossLin(Lm, d);
            rT.set(U.fmt(T0, 5, { fixed: true }) + ' s'); rT1.set(U.fmt(T1, 5, { fixed: true }) + ' s');
            rEx.set(say(ex)); rLi.set(say(li)); rDf.set(U.fmt(Math.abs(ex - li), 3, { fixed: true }) + ' 秒');
            const Y = lossLin(Lm, 0.021) * 1.12;
            q.setView(-21, 21, -Y, Y);
            p.request(); q.request();
          }
          upd(); clockRO();
        },
      },

      /* ================= 7 挑战：估算订单 ================= */
      {
        id: 'orders', kind: 'challenge', title: '估算订单', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '订单来了。每一单都要你算一个数——**不许用计算器开方或乘方**，只用线性近似：',
            "$$f(a+\\Delta x)\\approx f(a)+f'(a)\\,\\Delta x$$",
            '需要的斜率会直接给出。估计值写到小数点后两三位就够了。答错可以再试；**一次答对**的订单越多，星越多。',
          ]);
          const box = el('div');
          text.appendChild(box);

          const ORD = [
            { title: '方铜柱', story: '客人要一根截面积为 $4.04$ 平方厘米的方铜柱。截面的边长是多少厘米？', ask: '\\sqrt{4.04}', f: Math.sqrt, a: 4, dx: 0.04, fa: '2', m: 0.25, ftex: '\\sqrt{x}', mtex: '\\tfrac14' },
            { title: '小方板', story: '一块正方形铜板，边长 $1.02$ 分米。面积是多少平方分米？', ask: '1.02^2', f: x => x * x, a: 1, dx: 0.02, fa: '1', m: 2, ftex: 'x^2', mtex: '2' },
            { title: '大铜柱', story: '另一根方铜柱，截面积 $9.06$ 平方厘米。边长是多少？', ask: '\\sqrt{9.06}', f: Math.sqrt, a: 9, dx: 0.06, fa: '3', m: 1 / 6, ftex: '\\sqrt{x}', mtex: '\\tfrac16' },
            { title: '铜立方', story: '一个铜立方体，棱长 $2.01$ 厘米。体积是多少立方厘米？', ask: '2.01^3', f: x => x * x * x, a: 2, dx: 0.01, fa: '8', m: 12, ftex: 'x^3', mtex: '12' },
            { title: '新炉子', story: '新炉子的火力是旧炉子的 $1.05$ 倍，烧一炉铜需要的时间变成原来的几倍？（也就是算 $\\tfrac{1}{1.05}$）', ask: '\\dfrac{1}{1.05}', f: x => 1 / x, a: 1, dx: 0.05, fa: '1', m: -1, ftex: '\\tfrac1x', mtex: '-1' },
          ];
          let oi = 0, first = 0;
          const status = ORD.map(() => 0);   // 0 未做 1 一次答对 2 答对 3 看了答案

          const F = W.figure(fig, { title: '订单图纸' });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300,
            draw(p) {
              const c = C(), o = ORD[oi];
              if (!o) return;
              const fa = o.f(o.a), x1 = o.a + o.dx, est = fa + o.m * o.dx, tru = o.f(x1);
              p.fn(o.f, { color: c.blue });
              p.line(o.a, fa, o.m, { color: c.accent, width: 1.6 });
              p.vline(o.a, { color: c.axis }); p.vline(x1, { color: c.axis });
              p.dot(o.a, fa, { color: c.ink, r: 4.5 });
              p.label('a = ' + o.a, o.a, p.v.ymax, { dy: 14, align: 'center', size: 12, color: c.ink2, bg: true, num: true });
              p.label('a + Δx', x1, p.v.ymax, { dy: 14, align: 'center', size: 12, color: c.ink2, bg: true });
              if (status[oi]) {
                p.dot(x1, est, { color: c.accent, r: 4.5 });
                p.dot(x1, tru, { color: c.blue, r: 3.5 });
                p.label('估计 ' + U.fmt(est, 4), x1, est, { dx: 10, dy: o.m > 0 ? -12 : 12, size: 12, color: c.accent, bg: true });
              }
            },
          });
          F.setCaption('图纸画的是 $a$ 附近很小的一段：曲线（蓝）和切线（朱）几乎分不开。');
          const prog = el('div', { class: 'score-line' });
          F.controls.appendChild(prog);

          function paintProg() {
            prog.innerHTML = '';
            const row = el('div', { class: 'btn-row', style: { gap: '6px' } });
            ORD.forEach((o, i) => {
              const st = status[i];
              row.appendChild(W.tag((i + 1) + ' · ' + o.title + (st === 1 ? ' ✓' : st === 2 ? ' ✓' : st === 3 ? ' ·' : ''), st === 1 ? 'green' : st === 2 ? 'gold' : st === 3 ? '' : (i === oi ? 'accent' : '')));
            });
            prog.appendChild(row);
          }
          function setView() {
            const o = ORD[oi];
            const fa = o.f(o.a), span = o.dx * 6;
            const ys = [o.f(o.a - 2 * o.dx), o.f(o.a + 3.5 * o.dx), fa];
            const lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.35 + 1e-6;
            p.setView(o.a - span * 0.35, o.a + span * 0.65, lo - pad, hi + pad);
          }
          function load() {
            const o = ORD[oi];
            box.innerHTML = '';
            setView(); paintProg(); p.request();
            const card = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '订单 ' + (oi + 1) + ' · ' + o.title }), W.tag('第 ' + (oi + 1) + ' / ' + ORD.length + ' 单', 'gold')),
              el('p', { html: U.md(o.story), style: { margin: '4px 0 6px' } }),
              el('div', { class: 'math-block', html: U.tex(o.ask + '\\approx\\ ?', true) }),
              el('p', { class: 'small', style: { color: 'var(--muted)', margin: '0' }, html: U.md("提示：$f(x)=" + o.ftex + "$，$a=" + o.a + "$，$f(a)=" + o.fa + "$，$f'(a)=" + o.mtex + "$，$\\Delta x=" + o.dx + "$。") }));
            box.appendChild(card);
            const est = o.f(o.a) + o.m * o.dx, tru = o.f(o.a + o.dx);
            const after = el('div');
            let peeked = false;
            const peek = W.btn('看看解法', () => { peeked = true; finish(3); }, { small: true, kind: 'quiet', icon: 'hint' });
            peek.style.display = 'none';
            const inp = W.numInput(box, {
              label: '你的估计：', answer: (est + tru) / 2, tol: Math.abs(tru - est) / 2 + 0.0025,
              onResult: (ok, v, tries) => {
                if (ok) finish(tries === 1 ? 1 : 2);
                else {
                  inp.querySelector('.ni-fb').innerHTML = Math.abs(v - o.f(o.a)) < 1e-9 ? U.md('这只是 $f(a)$，还要加上"斜率 × 改变量"。') : '✗ 再想想：' + U.tex("f(a)+f'(a)\\cdot\\Delta x");
                  if (tries >= 2) peek.style.display = '';
                }
              },
            });
            box.append(peek, after);
            function finish(st) {
              status[oi] = st;
              if (st === 1) first++;
              if (peeked) { inp.querySelector('input').disabled = true; inp.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
              peek.remove();
              after.innerHTML = '';
              W.steps(after, [
                "$f(a)+f'(a)\\,\\Delta x=" + o.fa + "+" + (o.m < 0 ? '(' + o.mtex + ')' : o.mtex) + "\\times" + o.dx + "=" + U.fmt(est, 4) + "$",
                '精确值：$' + o.ask + '=' + U.fmt(tru, 7) + (Math.abs(tru - +tru.toFixed(7)) > 1e-12 ? '\\ldots' : '') + '$，误差只有 $' + U.sig(Math.abs(tru - est), 2) + '$。',
              ], { initial: 2 });
              const nb = W.btn(oi < ORD.length - 1 ? '下一单' : '结算', () => { oi++; if (oi < ORD.length) load(); else done(); }, { kind: 'primary', small: true, icon: 'right' });
              after.appendChild(nb);
              paintProg(); p.request();
            }
          }
          function done() {
            oi = ORD.length - 1;
            const stars = first >= 5 ? 3 : first >= 4 ? 2 : first >= 2 ? 1 : 0;
            if (stars) ctx.stars(stars);
            ctx.complete();
            box.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '本日结算' }), W.starsRow(stars)),
              el('p', { html: '五单里一次答对 <b>' + first + '</b> 单。' + (first === 5 ? '五单全对："旧值 + 斜率 × 改变量"已经是你的本能了。' : '多练几次，"旧值 + 斜率 × 改变量"会变成本能。') }));
            r.appendChild(W.btn('再接一轮订单', () => { oi = 0; first = 0; status.fill(0); load(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
            box.appendChild(r);
            paintProg();
          }
          load();
        },
      },

      /* ================= 8 讲解：dy/dx 是一个比 ================= */
      {
        id: 'ratio', kind: 'lesson', title: 'dy/dx：一个比',
        render(body, ctx) {
          /* ---- 上半：莱布尼茨的放大镜 ---- */
          const A = L.split(body);
          U.paras(A.text, [
            '十七世纪，莱布尼茨给导数发明了一个记号：',
            "$$f'(x)=\\frac{\\dd y}{\\dd x}$$",
            '他把 $\\dd x$、$\\dd y$ 想象成"**无穷小**"的改变量——小到曲线和切线已经分不开。这时，曲线上的一小段就是一个微小的直角三角形，导数就是它的**高与底之比**。',
            '下方的放大镜盯着曲线上的一点。把放大倍数调高：曲线越来越直，三角形的底 $\\dd x$ 和高 $\\dd y$ 都缩到微乎其微，可它们的**比值纹丝不动**。',
          ]);
          W.callout(A.text, {
            kind: 'note', title: '一点提醒',
            text: '严格地说，"无穷小"要用极限来理解：$\\frac{\\dd y}{\\dd x}$ 是 $\\frac{\\Delta y}{\\Delta x}$ 在 $\\Delta x\\to0$ 时的极限。但把它当作一个"比"来想，常常又直观又好用——第六章的链式法则会让你见识它的威力。',
          });

          const f = curve, df = curveD;
          let x0 = 0.5, Z = 4;
          const F = W.figure(A.fig, { title: '莱布尼茨的放大镜' });
          const BASE = [-0.5, 5.4, -0.4, 4.2];
          const MAIN_H = 230, MAG_H = 230;
          const half = () => {
            const hw = (BASE[1] - BASE[0]) / 2 / Z;
            return [hw, hw * (BASE[3] - BASE[2]) / (BASE[1] - BASE[0])];
          };
          const main = new Plot(F.body, {
            xmin: BASE[0], xmax: BASE[1], ymin: BASE[2], ymax: BASE[3], height: MAIN_H,
            draw(p) {
              const c = C();
              p.fn(f, { color: c.blue });
              const [hw, hh] = half();
              const f0 = f(x0);
              if (Z > 1.05) {
                p.rect(x0 - hw, f0 - hh, 2 * hw, 2 * hh, { fill: Theme.a('gold', .1), color: c.gold, width: 1.2, dash: [4, 3] });
                if (p.sx(2 * hw) < 16) p.px(cx => { cx.beginPath(); cx.arc(p.X(x0), p.Y(f0), 14, 0, Math.PI * 2); cx.strokeStyle = c.gold; cx.lineWidth = 1.4; cx.setLineDash([3, 3]); cx.stroke(); });
              }
            },
          });
          main.handle({ get: () => [x0, f(x0)], set: x => { x0 = U.clamp(x, 0.1, 4.9); update(); }, color: 'accent' });
          const mag = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: MAG_H, grid: false, axes: false,
            draw(p) {
              const c = C();
              const f0 = f(x0), m = df(x0);
              const [hw] = half();
              const run = hw * 0.55, rise = m * run;
              p.line(x0, f0, m, { color: Theme.a('accent', .55), width: 1.4 });
              p.fn(f, { color: c.blue, width: 2.6 });
              p.poly([[x0, f0], [x0 + run, f0], [x0 + run, f0 + rise]], { fill: Theme.a('accent', .1) });
              p.seg(x0, f0, x0 + run, f0, { color: c.ink2, width: 2 });
              p.seg(x0 + run, f0, x0 + run, f0 + rise, { color: c.accent, width: 2.4 });
              p.dot(x0, f0, { color: c.accent, r: 4.5 });
              p.label('dx = ' + U.sig(run, 3), x0 + run / 2, f0, { dy: rise >= 0 ? 14 : -14, align: 'center', size: 12.5, color: c.ink2, bg: true });
              p.label('dy = ' + U.sig(rise, 3), x0 + run, f0 + rise / 2, { dx: 8, size: 12.5, color: c.accent, bg: true });
              p.labelPx('× ' + U.sig(Z, 3), 10, 16, { size: 13, color: c.gold, num: true, bg: true });
              p.px(cx => { cx.strokeStyle = Theme.a(c.gold, .7); cx.lineWidth = 2; cx.strokeRect(1, 1, p.W - 2, p.H - 2); });
            },
          });
          const sz = W.slider({ label: '放大倍数', min: 1, max: 3000, log: true, value: Z, fmt: v => '×' + U.sig(v, 3), color: 'gold', onInput: v => { Z = v; update(); } });
          F.controls.append(sz);
          F.setCaption('上：整条曲线，金框是放大镜盯着的区域（拖动朱色圆点换个位置）。下：放大后的样子。');
          const ro = W.readouts(A.fig);
          const rdx = W.readout('$\\dd x$', { parent: ro });
          const rdy = W.readout('$\\dd y$', { parent: ro, color: 'accent' });
          const rq = W.readout('$\\dd y\\div\\dd x$', { parent: ro, color: 'accent', big: true });
          const rcurve = W.readout('沿曲线 $\\Delta y\\div\\Delta x$', { parent: ro, color: 'blue' });

          function update() {
            const [hw, hh] = half();
            const f0 = f(x0), run = hw * 0.55, m = df(x0);
            mag.setView(x0 - hw, x0 + hw, f0 - hh, f0 + hh);
            rdx.set(U.sig(run, 3)); rdy.set(U.sig(m * run, 3)); rq.set(U.fmt(m, 4));
            rcurve.set(U.fmt((f(x0 + run) - f0) / run, 4));
            main.request(); mag.request();
            if (Z >= 50) ctx.award('d-ratio');
          }
          update();

          /* ---- 下半：误差的传递 ---- */
          const sep = el('div', { style: { height: '48px' } });
          body.appendChild(sep);
          const B = L.split(body);
          L.h(B.text, '应用：测量误差会放大多少？');
          U.paras(B.text, [
            '要做一块圆形钢板，用尺子量半径 $r$，可尺子总有误差 $\\dd r$。算出的面积 $A=\\pi r^2$ 会差多少？',
            '用微分：$\\pi r^2$ 的导数是 $2\\pi r$（$x^2$ 的导数是 $2x$，整体再乘上常数 $\\pi$），所以',
            '$$\\dd A=2\\pi r\\,\\dd r$$',
            '几何上，$2\\pi r\\,\\dd r$ 就是"**周长 × 厚度**"：把那圈细细的圆环剪开、拉直，差不多是一条长 $2\\pi r$、宽 $\\dd r$ 的窄条。',
            '两边再除以 $A=\\pi r^2$：',
            '$$\\frac{\\dd A}{A}=2\\cdot\\frac{\\dd r}{r}$$',
            '**半径量错 $1\\%$，面积就会错约 $2\\%$。** 误差被放大了一倍。',
          ]);
          let r = 4, dr = 0.3;
          const G = W.figure(B.fig, { title: '圆板与它多出的一圈' });
          const q = new Plot(G.body, {
            xmin: -5.9, xmax: 5.9, ymin: -5.9, ymax: 5.9, equal: true, grid: false, axes: false, height: 300,
            draw(p) {
              const c = C();
              p.px(cx => {
                const X0 = p.X(0), Y0 = p.Y(0);
                cx.beginPath(); cx.arc(X0, Y0, p.sx(r + dr), 0, Math.PI * 2); cx.arc(X0, Y0, p.sx(r), 0, Math.PI * 2, true);
                cx.fillStyle = Theme.a('accent', .38); cx.fill();
                cx.beginPath(); cx.arc(X0, Y0, p.sx(r), 0, Math.PI * 2);
                cx.fillStyle = Theme.a('blue', .1); cx.fill();
              });
              p.circle(0, 0, r, { color: c.blue, width: 1.6 });
              p.circle(0, 0, r + dr, { color: c.accent, width: 1.1 });
              p.measure(0, 0, r, 0, 'r', { color: c.ink2 });
              p.dot(0, 0, { color: c.ink2, r: 3 });
              const a = Math.PI / 4;
              p.label('dr', (r + dr) * Math.cos(a), (r + dr) * Math.sin(a), { dx: 8, dy: -8, math: true, size: 15, color: c.accent, bg: true });
              p.label('A = πr²', 0, -r / 2, { align: 'center', math: true, size: 15, color: c.blue });
            },
          });
          const s1 = W.slider({ label: '半径 $r$（cm）', min: 1, max: 5, step: 0.1, value: r, color: 'blue', onInput: v => { r = v; upd2(); } });
          const s2 = W.slider({ label: '误差 $\\dd r$（cm）', min: 0.01, max: 0.6, step: 0.01, value: dr, color: 'accent', onInput: v => { dr = v; upd2(); } });
          G.controls.append(s1, s2);
          const ro2 = W.readouts(B.fig);
          const ra = W.readout('面积 $A$', { parent: ro2, color: 'blue' });
          const rDA = W.readout('真实 $\\Delta A$', { parent: ro2 });
          const rdA = W.readout('$\\dd A=2\\pi r\\,\\dd r$', { parent: ro2, color: 'accent' });
          const rrel1 = W.readout('半径相对误差', { parent: ro2 });
          const rrel2 = W.readout('面积相对误差', { parent: ro2, color: 'accent' });
          function upd2() {
            const A0 = Math.PI * r * r, DA = Math.PI * (r + dr) * (r + dr) - A0, dA = 2 * Math.PI * r * dr;
            ra.set(U.fmt(A0, 3) + ' cm²'); rDA.set(U.fmt(DA, 4)); rdA.set(U.fmt(dA, 4));
            rrel1.set(U.fmt(dr / r * 100, 2) + '%'); rrel2.set('≈ ' + U.fmt(dA / A0 * 100, 2) + '%');
            q.request();
          }
          upd2();
        },
      },

      /* ================= 9 应用：计算机里的 dx 不能太小 ================= */
      {
        id: 'roundoff', kind: 'world', tag: '计算机', title: '计算机里的 dx 不能太小',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const EPS = Number.EPSILON;
          const epsTex = (([m, e]) => m + '\\times10^{' + (+e) + '}')(EPS.toExponential(1).split('e'));
          U.paras(text, [
            '上一幕说，$\\frac{\\dd y}{\\dd x}$ 是 $\\frac{\\Delta y}{\\Delta x}$ 在 $\\Delta x\\to0$ 时的极限。让计算机求导数，最直接的办法就是取一个很小的 $h$，算 $$\\frac{f(x+h)-f(x)}{h}.$$',
            '那么，$h$ 是不是越小越好？',
            '右图是此刻在你的浏览器里**实时算出来**的：横轴是 $h$（越往右越小），纵轴是这个差商与真正导数之间的误差，都按 $10$ 的幂次来画。',
            '左半边，$h$ 每缩小 $10$ 倍，误差也缩小 $10$ 倍。这是曲线与切线之间的"缝隙"带来的**截断误差**，它与 $h$ 成正比。',
            '可是过了 $h\\approx10^{-8}$，误差反而**越来越大**，整条线成了一个 V 字。',
            '原因在于，计算机里的小数只保存大约 $16$ 位有效数字。$h$ 很小时，$f(x+h)$ 与 $f(x)$ 的前十几位完全相同，一减就同归于尽，只剩下末尾几位，而末尾恰恰是被四舍五入弄脏的。这叫**舍入误差**，它与 $\\frac1h$ 成正比。拖动圆点到右半边，看看图下列出的实际数字。',
          ]);
          W.callout(text, {
            kind: 'note', title: '两种误差拔河',
            text: '两种误差差不多大时，总误差最小。对这个"向前差商"，最好的 $h$ 约为 $\\sqrt{\\varepsilon}\\approx10^{-8}$，其中 $\\varepsilon=' + epsTex + '$ 是双精度小数的"最小刻度"。这时也只剩大约 $8$ 位正确数字，$16$ 位丢了一半。换成"**中心差商**" $\\frac{f(x+h)-f(x-h)}{2h}$ 会好一些，但 V 字依然存在。',
          });
          W.callout(text, {
            kind: 'world', title: '所以 AI 不用差商',
            text: '训练一个神经网络，要对成千上万、乃至上千亿个参数求导。PyTorch、JAX 这些 AI 框架用的是**自动微分**：按照求导法则，把导数一步一步**精确地**算出来，既没有 V 字的烦恼，速度也快得多。第六章会介绍其中一种巧妙的办法：**对偶数**。',
          });

          const FUN = {
            sin: { label: '$\\sin x$，$x=1$', tex: 'f(x)=\\sin x,\\ x=1', f: Math.sin, d1: Math.cos, d2: x => -Math.sin(x), d3: x => -Math.cos(x), x: 1 },
            exp: { label: '$\\e^x$，$x=1$', tex: 'f(x)=\\e^x,\\ x=1', f: Math.exp, d1: Math.exp, d2: Math.exp, d3: Math.exp, x: 1 },
            sqrt: { label: '$\\sqrt x$，$x=2$', tex: 'f(x)=\\sqrt x,\\ x=2', f: Math.sqrt, d1: x => 0.5 / Math.sqrt(x), d2: x => -0.25 * Math.pow(x, -1.5), d3: x => 0.375 * Math.pow(x, -2.5), x: 2 },
          };
          const TMAX = 16.5;
          let key = 'sin', scheme = 'fwd', t = 4, pts = [], best = null;
          const Fn = () => FUN[key];
          const quot = h => { const o = Fn(), x = o.x; return scheme === 'fwd' ? (o.f(x + h) - o.f(x)) / h : (o.f(x + h) - o.f(x - h)) / (2 * h); };
          const errAt = tt => Math.abs(quot(Math.pow(10, -tt)) - Fn().d1(Fn().x));
          const ly = e => Math.log10(Math.max(e, 1e-18));
          function compute() {
            pts = []; best = null;
            for (let i = 0; i <= TMAX / 0.02; i++) {
              const tt = i * 0.02, e = errAt(tt);
              pts.push([tt, ly(e)]);
              if (!best || e < best.e) best = { t: tt, e };
            }
          }
          compute();

          const F = W.figure(fig, { title: '' });
          const titleEl = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -1.8, xmax: 17, ymin: -19.7, ymax: 1.5, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), o = Fn(), x = o.x;
              for (let k = 0; k <= 16; k += 2) {
                p.seg(k, -18, k, 1, { color: c.grid, width: 1 });
                p.label(pow10(-k), k, -18, { dy: 14, align: 'center', size: 11, color: c.muted, num: true });
              }
              for (let k = -18; k <= 0; k += 2) {
                p.seg(0, k, TMAX, k, { color: c.grid, width: 1 });
                p.label(pow10(k), 0, k, { dx: -6, align: 'right', size: 11, color: c.muted, num: true });
              }
              p.seg(0, -18, TMAX, -18, { color: c.axis, width: 1.2 });
              p.seg(0, -18, 0, 1, { color: c.axis, width: 1.2 });
              p.labelPx('h（越往右越小）→', p.X(TMAX), p.Y(-18) - 10, { align: 'right', size: 11.5, color: c.ink2 });
              p.labelPx('↑ 误差', p.X(0) + 6, p.Y(1) + 2, { size: 11.5, color: c.ink2 });
              // 两条参考线：截断误差 ∝ h（或 h²），舍入误差 ∝ 1/h
              const fx = Math.abs(o.f(x)) || 1;
              const tr0 = scheme === 'fwd' ? Math.log10(Math.abs(o.d2(x)) / 2) : Math.log10(Math.abs(o.d3(x)) / 6), tr1 = scheme === 'fwd' ? 1 : 2;
              const ro0 = Math.log10(EPS * fx);
              p.fn(tt => tr0 - tr1 * tt, { color: Theme.a('violet', .75), width: 1.3, dash: [6, 5], from: 0, to: TMAX });
              p.fn(tt => ro0 + tt, { color: Theme.a('gold', .9), width: 1.3, dash: [6, 5], from: 0, to: TMAX });
              const tl = 1.2, tR = 13.6;
              p.label(scheme === 'fwd' ? '截断误差 ∝ h' : '截断误差 ∝ h²', tl, tr0 - tr1 * tl, { dx: 6, dy: 14, size: 11.5, color: c.violet, bg: true });
              p.label('舍入误差 ∝ 1/h', tR, ro0 + tR, { dx: -8, dy: -2, align: 'right', size: 11.5, color: c.gold, bg: true });
              p.path(pts, { color: c.blue, width: 1.7 });
              p.dot(best.t, ly(best.e), { color: c.green, r: 4.5 });
              p.label('最小', best.t, ly(best.e), { dy: 15, align: 'center', size: 11.5, color: c.green, bg: true });
              p.seg(t, -18, t, 1, { color: Theme.a('accent', .5), width: 1, dash: [3, 4] });
            },
          });
          p.handle({ get: () => [t, ly(errAt(t))], set: x => { t = U.clamp(x, 0.2, TMAX - 0.1); upd(); }, color: 'accent' });
          const sf = W.seg(Object.keys(FUN).map(k => ({ label: FUN[k].label, value: k })), { value: key, onChange: v => { key = v; compute(); upd(); } });
          const ss = W.seg([{ label: '向前差商', value: 'fwd' }, { label: '中心差商', value: 'mid' }], { value: scheme, onChange: v => { scheme = v; compute(); upd(); } });
          F.controls.append(sf, ss);
          const ro = W.readouts(fig);
          const rh = W.readout('$h$', { parent: ro, color: 'accent' });
          const re = W.readout('误差', { parent: ro, color: 'accent', big: true });
          const rbh = W.readout('误差最小时的 $h$', { parent: ro, color: 'green' });
          const rbe = W.readout('最小误差', { parent: ro, color: 'green', big: true });
          const tbl = W.table(fig, ['', '浏览器里实际算出的数（17 位）']);

          /** 两串数字从头开始相同的部分（返回字符位置）与其中的有效数字个数 */
          const common = (a, b) => {
            let i = 0, sig = 0, started = false;
            for (; i < Math.min(a.length, b.length) && a[i] === b[i]; i++) {
              if (/[1-9]/.test(a[i])) started = true;
              if (started && /\d/.test(a[i])) sig++;
            }
            return { i, sig };
          };
          const mark = (s, i, cls) => '<span class="muted">' + s.slice(0, i) + '</span><span class="' + cls + '">' + s.slice(i) + '</span>';
          function upd() {
            const o = Fn(), x = o.x, h = Math.pow(10, -t), fwd = scheme === 'fwd';
            const A = o.f(x + h), Bv = fwd ? o.f(x) : o.f(x - h);
            const sA = A.toPrecision(17), sB = Bv.toPrecision(17), cm = common(sA, sB);
            const dq = quot(h), d1 = o.d1(x), err = Math.abs(dq - d1);
            const sQ = dq.toPrecision(17), sD = d1.toPrecision(17), cq = common(sQ, sD);
            const left = Math.max(0, 16 - cm.sig);
            tbl.rows([
              [U.tex('h'), sci(h, 2)],
              [U.tex('f(x+h)'), mark(sA, cm.i, 'hl-accent')],
              [U.tex(fwd ? 'f(x)' : 'f(x-h)'), mark(sB, cm.i, 'hl-accent')],
              ['相减', sci(A - Bv, 3) + '<span class="muted">（只剩约 ' + left + ' 位可信）</span>'],
              [fwd ? '÷ h' : '÷ 2h', '<span class="hl-green">' + sQ.slice(0, cq.i) + '</span><span class="hl-accent">' + sQ.slice(cq.i) + '</span>'],
              ['真正的导数', sD],
              ['误差', sci(err, 2)],
            ]);
            rh.set(sci(h, 2)); re.set(sci(err, 2));
            rbh.set(sci(Math.pow(10, -best.t), 1)); rbe.set(sci(best.e, 1));
            titleEl.innerHTML = U.md('差商的误差（$' + o.tex + '$）');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 高观点：局部的线性变换 ================= */
      {
        id: 'jacobian', kind: 'deep', title: '微分就是"局部的线性变换"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '到目前为止，函数都是"一个数进、一个数出"。导数告诉我们：在一点附近，函数近似于"**乘以一个数**"，$\\Delta y\\approx f\'(x)\\,\\Delta x$，把一小段拉长 $f\'(x)$ 倍。',
            '如果函数是"**两个数进、两个数出**"呢？比如把平面上的每个点 $(x,y)$ 搬到',
            '$$(u,v)=(x+k\\sin y,\\ y+k\\sin x).$$',
            '整张方格纸被扭得弯弯曲曲（右上图，$k$ 可调）。拖动圆点，再调高放大镜的倍数：放大镜里弯曲的格子（蓝），渐渐和一组整整齐齐的**平行四边形**格子（朱色虚线）重合。',
            '平行四边形格子，正是"**线性变换**"的样子：每个输出的改变量，都是输入改变量的"倍数之和"：',
            '$$\\Delta u\\approx a\\,\\Delta x+b\\,\\Delta y,\\qquad \\Delta v\\approx c\\,\\Delta x+d\\,\\Delta y.$$',
            '对这个例子，$a=d=1$，$b=k\\cos y$，$c=k\\cos x$（用到了 $\\sin$ 的斜率是 $\\cos$，第三章画导函数时见过）。四个数排成一张表 $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}$，叫作**雅可比矩阵**，它就是这个"两进两出"的函数在这一点的导数。',
          ]);
          W.callout(text, {
            kind: 'deep', title: '导数的本质',
            text: '无论一元还是多元，导数都是同一个想法：**在一点附近，用一个线性的东西去逼近函数，误差比改变量本身小得多**。数学家把这句话写成 $$\\Delta y=f\'(x)\\,\\Delta x+o(\\Delta x),$$ 其中 $o(\\Delta x)$ 读作"小 o"，表示"比 $\\Delta x$ 小得更快的量"。还记得"Δy 与 dy"那一幕表格的最后一列吗？它趋于 $0$，说的就是这件事。',
          });
          U.paras(text, ['小方格的面积被放大的倍数是 $ad-bc$，叫作**行列式**。到了大学，这些是"多元微积分"和"线性代数"的核心工具；控制机器人手臂、让动画里的物体自然地变形，都离不开它。']);

          let k = 0.3, P = [0.9, 0.6], zoom = 3;
          const Fm = (x, y) => [x + k * Math.sin(y), y + k * Math.sin(x)];
          const Jm = () => [[1, k * Math.cos(P[1])], [k * Math.cos(P[0]), 1]];
          const lin = q => { const F0 = Fm(P[0], P[1]), J = Jm(), dx = q[0] - P[0], dy = q[1] - P[1]; return [F0[0] + J[0][0] * dx + J[0][1] * dy, F0[1] + J[1][0] * dx + J[1][1] * dy]; };
          /** 反解：找出被搬到 (u,v) 的点（不动点迭代，k<1 时收敛） */
          const inv = (u, v) => { let x = u, y = v; for (let i = 0; i < 80; i++) { const nx = u - k * Math.sin(y), ny = v - k * Math.sin(x); x = nx; y = ny; } return [x, y]; };
          const half = () => 1.2 / zoom;

          const F = W.figure(fig, { title: '$(x,y)\\mapsto(x+k\\sin y,\\ y+k\\sin x)$' });
          const ov = new Plot(F.body, {
            xmin: -3.3, xmax: 3.3, ymin: -2.3, ymax: 2.3, equal: true, grid: false, axes: false, height: 240,
            draw(p) {
              const c = C(), col = Theme.a('blue', .5);
              const line = (f, n) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(f(i / n)); p.path(pts, { color: col, width: 1.1 }); };
              for (let i = -10; i <= 10; i++) { const x = i * 0.4; line(s => Fm(x, -3.2 + 6.4 * s), 60); }
              for (let j = -8; j <= 8; j++) { const y = j * 0.4; line(s => Fm(-4.4 + 8.8 * s, y), 90); }
              const Q = Fm(P[0], P[1]), s = half();
              if (p.sx(2 * s) > 14) p.rect(Q[0] - s, Q[1] - s, 2 * s, 2 * s, { color: c.gold, width: 1.4, dash: [4, 3], fill: Theme.a('gold', .1) });
              else p.px(g => { g.beginPath(); g.arc(p.X(Q[0]), p.Y(Q[1]), 14, 0, 2 * Math.PI); g.strokeStyle = c.gold; g.lineWidth = 1.4; g.setLineDash([3, 3]); g.stroke(); g.setLineDash([]); });
            },
          });
          ov.handle({ get: () => Fm(P[0], P[1]), set: (u, v) => { P = inv(U.clamp(u, -3, 3), U.clamp(v, -2, 2)); upd(); }, color: 'accent' });
          const mg = new Plot(F.body, {
            xmin: -1, xmax: 1, ymin: -1, ymax: 1, equal: true, grid: false, axes: false, height: 270,
            draw(p) {
              const c = C(), d = half() / 2.2, n = 5;
              const q00 = P, q10 = [P[0] + d, P[1]], q11 = [P[0] + d, P[1] + d], q01 = [P[0], P[1] + d];
              const cell = [];
              const edge = (a, b) => { for (let i = 0; i <= 12; i++) { const t = i / 12; cell.push(Fm(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)); } };
              edge(q00, q10); edge(q10, q11); edge(q11, q01); edge(q01, q00);
              p.poly(cell, { fill: Theme.a('blue', .16), stroke: false });
              for (let i = -n; i <= n; i++) {
                const a = [], b = [], a2 = [], b2 = [];
                for (let j = 0; j <= 40; j++) {
                  const tt = (-n - 0.5 + (2 * n + 1) * j / 40) * d;
                  const qa = [P[0] + i * d, P[1] + tt], qb = [P[0] + tt, P[1] + i * d];
                  a.push(Fm(qa[0], qa[1])); b.push(Fm(qb[0], qb[1])); a2.push(lin(qa)); b2.push(lin(qb));
                }
                p.path(a2, { color: Theme.a('accent', .7), width: 1.2, dash: [5, 4] });
                p.path(b2, { color: Theme.a('accent', .7), width: 1.2, dash: [5, 4] });
                p.path(a, { color: Theme.a('blue', .85), width: 1.5 });
                p.path(b, { color: Theme.a('blue', .85), width: 1.5 });
              }
              p.poly([lin(q00), lin(q10), lin(q11), lin(q01)], { color: c.accent, width: 2 });
              const Q = Fm(P[0], P[1]);
              p.dot(Q[0], Q[1], { color: c.accent, r: 4.5 });
              p.labelPx('× ' + U.sig(zoom, 3), 12, 16, { size: 13, color: c.gold, num: true, bg: true });
              p.px(g => { g.strokeStyle = Theme.a(c.gold, .7); g.lineWidth = 2; g.strokeRect(1, 1, p.W - 2, p.H - 2); });
            },
          });
          const sz = W.slider({ label: '放大倍数', min: 1, max: 1000, log: true, value: zoom, color: 'gold', fmt: v => '×' + U.sig(v, 3), onInput: v => { zoom = v; upd(); } });
          const sk = W.slider({ label: '扭曲程度 $k$', min: 0, max: 0.6, step: 0.01, value: k, onInput: v => { k = v; upd(); } });
          F.controls.append(sz, sk);
          F.setCaption('上：被扭曲的整张方格纸，拖动朱色圆点换个位置。下：放大镜。蓝色是真实的弯曲格子，朱色虚线是雅可比矩阵给出的平行四边形格子；浅蓝小块和朱色框是同一个小方格的两种"像"。');
          const ro = W.readouts(fig);
          const rJ = W.readout('雅可比矩阵', { parent: ro, big: true });
          const rDet = W.readout('面积放大倍数 $ad-bc$', { parent: ro, color: 'violet' });
          const rDev = W.readout('弯曲格子偏离平行四边形', { parent: ro, color: 'accent', big: true });

          function upd() {
            const s = half(), Q = Fm(P[0], P[1]), J = Jm();
            mg.setView(Q[0] - s, Q[0] + s, Q[1] - s, Q[1] + s);
            let dev = 0;
            for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
              const q = [P[0] + i * s / 4, P[1] + j * s / 4], A = Fm(q[0], q[1]), B = lin(q);
              dev = Math.max(dev, Math.hypot(A[0] - B[0], A[1] - B[1]));
            }
            const f3 = v => U.fmt(v, 3, { fixed: true });
            rJ.set(U.tex('\\begin{pmatrix}' + f3(J[0][0]) + '&' + f3(J[0][1]) + '\\\\' + f3(J[1][0]) + '&' + f3(J[1][1]) + '\\end{pmatrix}'));
            rDet.set(U.fmt(J[0][0] * J[1][1] - J[0][1] * J[1][0], 4, { fixed: true }));
            const pc = dev / s * 100;
            rDev.set(U.fmt(pc, pc < 1 ? 3 : 1, { fixed: true }) + ' %');
            ov.request(); mg.request();
          }
          upd();
        },
      },

      /* ================= 11 证明：线性近似的误差 ================= */
      {
        id: 'gap', kind: 'proof', title: '线性近似的误差 ≈ ½ f″(a)·Δx²',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '线性近似总有误差：曲线和切线之间，有一道"**缝隙**"，记作 $g$：',
            "$$g(\\Delta x)=f(a+\\Delta x)-\\big[f(a)+f'(a)\\,\\Delta x\\big]$$",
            '"线性近似"那一幕的表格暗示：缝隙大约与 $(\\Delta x)^2$ 成正比。比例系数是多少？先看最简单的 $f(x)=x^2$：',
          ]);
          W.steps(text, [
            "曲线：$(a+\\Delta x)^2=a^2+2a\\,\\Delta x+(\\Delta x)^2$；切线：$f(a)+f'(a)\\,\\Delta x=a^2+2a\\,\\Delta x$。",
            '相减：$g(\\Delta x)=(\\Delta x)^2$。缝隙**恰好**是 $(\\Delta x)^2$，正是钢板角落里的那块小方块！',
          ]);
          U.paras(text, [
            "一般的曲线呢？想一想缝隙是怎样\"长\"出来的。从切点往前走 $t$，曲线的斜率是 $f'(a+t)$，切线的斜率始终是 $f'(a)$。缝隙**增长的速度**，就是两者之差。",
            "对 $f'$ 本身再用一次线性近似：$f'(a+t)\\approx f'(a)+f''(a)\\,t$。这里的 $f''$ 是\"斜率的变化率\"，第二章说过，它叫**二阶导数**。于是缝隙的增长速度约为 $f''(a)\\,t$：从 $0$ 开始，均匀地变大。",
            "什么量从 $0$ 出发，增长速度是 $f''(a)\\,t$？钢板早就告诉过我们：$t^2$ 的增长速度是 $2t$，所以 $\\frac12f''(a)\\,t^2$ 的增长速度正是 $f''(a)\\,t$。两样东西从同一处出发、增长得一样快，就始终一样大，就像速度相同、同时出发的两个驿使。",
          ]);
          W.keybox(text, {
            title: '线性近似的误差', tex: "f(a+\\Delta x)-\\big[f(a)+f'(a)\\Delta x\\big]\\approx\\tfrac12f''(a)\\,(\\Delta x)^2",
            note: "对 $x^2$：$f''=2$，$\\frac12\\times2=1$，与上面的精确结果一致。",
          });
          U.paras(text, ["右边的表格实时计算 $g\\div(\\Delta x)^2$：$\\Delta x$ 越小，它越接近 $\\frac12f''(a)$（这里的 $f''(a)$ 也是用数值方法当场算出的）。换几个函数、拖动切点试试。"]);
          W.callout(text, {
            kind: 'note', title: '泰勒的伏笔',
            text: "切线 $f(a)+f'(a)\\Delta x$ 再加上这一项 $\\frac12f''(a)(\\Delta x)^2$，就得到一条贴得更紧的抛物线（图中金色虚线）。再往后加上三次、四次……的项，就是第八章的**泰勒公式**。",
          });
          W.qed(text);

          const FUN = {
            sq: { label: '$x^2$', f: x => x * x, df: x => 2 * x, a: 1, dom: [-1.3, 3], view: [-1.6, 3.4, -1.2, 7.5] },
            cube: { label: '$x^3$', f: x => x * x * x, df: x => 3 * x * x, a: 1, dom: [-1.5, 2], view: [-1.9, 2.4, -3.4, 8] },
            sin: { label: '$\\sin x$', f: Math.sin, df: Math.cos, a: 0.9, dom: [-2.4, 3.8], view: [-2.8, 4.2, -1.8, 2] },
            exp: { label: '$\\e^x$', f: Math.exp, df: Math.exp, a: 0, dom: [-2.2, 1.9], view: [-2.6, 2.3, -0.8, 6.6] },
            sqrt: { label: '$\\sqrt x$', f: Math.sqrt, df: x => 0.5 / Math.sqrt(x), a: 1, dom: [0.1, 4.4], view: [-0.3, 4.7, -0.6, 2.6] },
          };
          let key = 'sq', a = 1, dx = 0.8, showPar = true;
          const Fn = () => FUN[key];
          const half2 = () => U.deriv2(Fn().f, a, 1e-4) / 2;           // 数值二阶导数的一半
          const gap = t => { const o = Fn(); return o.f(a + t) - o.f(a) - o.df(a) * t; };
          const clampDx = () => {
            const d = Fn().dom;
            if (a + dx > d[1]) dx = d[1] - a;
            if (a + dx < d[0]) dx = d[0] - a;
            if (Math.abs(dx) < 0.001) dx = dx < 0 ? -0.001 : 0.001;
          };

          const F = W.figure(fig, { title: '曲线、切线和它们之间的缝隙' });
          const v0 = FUN.sq.view;
          const p = new Plot(F.body, {
            xmin: v0[0], xmax: v0[1], ymin: v0[2], ymax: v0[3], height: 300,
            draw(p) {
              const c = C(), o = Fn(), fa = o.f(a), m = o.df(a), k2 = half2(), x1 = a + dx;
              if (showPar) p.fn(x => fa + m * (x - a) + k2 * (x - a) * (x - a), { color: Theme.a('gold', .9), width: 1.6, dash: [6, 5] });
              p.fn(o.f, { color: c.blue, from: key === 'sqrt' ? 0 : undefined });
              p.line(a, fa, m, { color: c.accent, width: 1.8 });
              const yt = fa + m * dx, yc = o.f(x1);
              p.seg(x1, yt, x1, yc, { color: c.violet, width: 3.2, cap: 'butt' });
              p.dot(x1, yt, { color: c.accent, r: 3.5 });
              if (Math.abs(p.Y(yc) - p.Y(yt)) > 18) p.label('缝隙 g', x1, (yt + yc) / 2, { dx: dx > 0 ? 10 : -10, align: dx > 0 ? 'left' : 'right', size: 12, color: c.violet, bg: true });
            },
          });
          p.handle({ get: () => [a, Fn().f(a)], set: x => { const d = Fn().dom; a = U.clamp(x, d[0], d[1]); clampDx(); upd(); }, color: 'ink', label: 'a', ldy: 18 });
          p.handle({
            get: () => [a + dx, Fn().f(a + dx)],
            set: x => { dx = x - a; clampDx(); sdx.value = Math.abs(dx); upd(); },
            color: 'violet',
          });
          const q = new Plot(F.body, {
            xmin: -1.6, xmax: 1.6, ymin: -0.5, ymax: 2.6, height: 170, xlabel: 'Δx', ylabel: 'g',
            draw(q) {
              const c = C(), k2 = half2();
              q.fn(t => k2 * t * t, { color: Theme.a('gold', .9), width: 1.6, dash: [6, 5] });
              q.fn(gap, { color: c.violet, width: 2.2 });
              q.dot(dx, gap(dx), { color: c.violet, r: 4.5 });
              q.labelPx('紫：缝隙 g　金色虚线：½ f″(a)·Δx²', q.W - 10, 14, { align: 'right', size: 11.5, color: c.muted, bg: true });
            },
          });
          const sf = W.seg(Object.keys(FUN).map(k => ({ label: FUN[k].label, value: k })), {
            value: key, onChange: v => { key = v; a = FUN[v].a; clampDx(); p.setView(...FUN[v].view); upd(); },
          });
          const sdx = W.slider({ label: '$|\\Delta x|$', min: 0.001, max: 1.5, log: true, value: Math.abs(dx), color: 'violet', fmt: v => U.sig(v, 2), onInput: v => { dx = (dx < 0 ? -1 : 1) * v; clampDx(); upd(); } });
          const tp = toggle('金色抛物线', showPar, v => { showPar = v; p.request(); });
          F.controls.append(sf, sdx, tp);
          F.setCaption('拖动黑点（切点 $a$）和紫点（$a+\\Delta x$）。下图：缝隙 $g$ 随 $\\Delta x$ 的变化，和抛物线 $\\frac12f\'\'(a)\\Delta x^2$ 几乎重合。');
          const ro = W.readouts(fig);
          const rdx = W.readout('$\\Delta x$', { parent: ro });
          const rg = W.readout('缝隙 $g$', { parent: ro, color: 'violet' });
          const rr = W.readout('$g\\div(\\Delta x)^2$', { parent: ro, color: 'violet', big: true });
          const rk = W.readout("$\\frac12f''(a)$（数值）", { parent: ro, color: 'gold', big: true });
          const tbl = W.table(fig, ['$\\Delta x$', '缝隙 $g$', '$g\\div(\\Delta x)^2$']);

          function upd() {
            const k2 = half2(), g = gap(dx), s = dx < 0 ? -1 : 1;
            rdx.set(U.fmt(dx, 4)); rg.set(sci(g, 3)); rr.set(U.fmt(g / (dx * dx), 5, { fixed: true })); rk.set(U.fmt(k2, 5, { fixed: true }));
            const rows = [1, 0.5, 0.1, 0.01, 0.001].map(d => { const t = s * d, gg = gap(t); return [U.fmt(t, 3), sci(gg, 3), U.fmt(gg / (t * t), 6, { fixed: true })]; });
            rows.push(['→ 0', '', '½ f″(a) = ' + U.fmt(k2, 6, { fixed: true })]);
            tbl.rows(rows, rows.length - 1);
            // 下图的纵向范围
            let lo = 0, hi = 0;
            for (let i = 0; i <= 80; i++) {
              const t = -1.6 + 3.2 * i / 80;
              for (const y of [gap(t), k2 * t * t]) if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
            }
            const pad = (hi - lo) * 0.15 + 1e-6;
            q.setView(-1.6, 1.6, lo - pad, hi + pad);
            p.request(); q.request();
            if (Math.abs(dx) <= 0.05) ctx.award('d-gap');
          }
          clampDx(); upd();
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'outro', kind: 'reward', title: '里程碑：一阶近似',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。已知 $\\sin 30^\\circ=0.5$，而 $\\sin$ 在 $30^\\circ$ 处的斜率是 $\\cos 30^\\circ=\\frac{\\sqrt3}{2}$（第五章会讲清楚为什么）。$1^\\circ$ 换成弧度是 $\\frac{\\pi}{180}$。',
              '新值 ≈ 旧值 + 斜率 × 改变量：$$\\sin 31^\\circ\\approx 0.5+0.8660254\\times0.0174533=0.5151150$$',
              '真实值是 $0.5150381$。前三位对了，第四位开始走样——一步估算，误差约 $8\\times10^{-5}$。',
              '要算到 10 位，光靠切线不够：还得知道曲线**怎么弯**。在那之前，先把常用函数的导数一个个弄清楚。',
            ],
            notes: [
                '自变量改变 $\\dd x$：沿曲线的真实改变是 $\\Delta y$，沿切线的改变是**微分** $\\dd y=f\'(x)\\,\\dd x$。',
                '$\\dd x\\to0$ 时，$\\Delta y-\\dd y$ 比 $\\dd x$ 小得更快，所以 $\\Delta y\\approx\\dd y$。',
                '正方形：$\\dd(x^2)=2x\\,\\dd x$——两条细边是主角，角落的 $(\\dd x)^2$ 可以忽略。',
                '**线性近似**：$f(a+\\Delta x)\\approx f(a)+f\'(a)\\,\\Delta x$，误差约为 $\\frac12f\'\'(a)(\\Delta x)^2$。对直线来说它是精确的：绳子加长 1 米，缝隙总是 $\\frac{1}{2\\pi}$ 米。',
                '莱布尼茨记号：$f\'(x)=\\dfrac{\\dd y}{\\dd x}$，导数是两个微小改变量的比。',
                '误差传递：$A=\\pi r^2\\Rightarrow \\dd A=2\\pi r\\,\\dd r$，相对误差翻倍；摆钟 $\\frac{\\dd T}{T}=\\frac12\\frac{\\dd L}{L}$，相对误差减半。',
                '计算机里的差商，$h$ 不能太小：截断误差与舍入误差拔河，最好也只剩一半的位数。',
            ],
            next: '下一章，把 $x^n$、$\\sin x$、$\\e^x$、$\\ln x$ 的导数一个个推出来——尤其要弄明白：为什么非用弧度不可。',
          });
        },
      },
    ],
  });
})();
