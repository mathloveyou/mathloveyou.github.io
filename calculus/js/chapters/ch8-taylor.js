/* =========================================================
   第八章 · 一瞬之中 —— 泰勒展开：终极问题的答案
   幕：
   1 回到终极问题（叙事）
   2 一次、二次近似（讲解）
   3 小角度近似与单摆（应用 · 工程）
   4 配系数（探索，关卡）          → 卡：系数公式
   5 为什么是 k!（讲解）
   6 泰勒公式（讲解）              → 卡：泰勒公式、eˣ 的展开、sin x 的展开
   7 余项：误差到底有多大（证明）  → 卡：余项的上限
   8 相对论里藏着 ½mv²（应用 · 物理）
   9 逐位点亮（探索）
   10 算出 π：一场赛跑（趣题）
   11 欧拉公式 e^{iπ}+1=0（高观点） → 卡：欧拉公式
   12 泰勒级数也会失灵（高观点）
   13 终章试炼（试炼，3 星）
   14 按下 sin 37°（尾声：终极问题的答案） → 卡：一瞬之中
   ＋ 长镜头「一项一项，长成整条曲线」插在第 6 幕之后（js/films/f8-taylor.js）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  if (!document.getElementById('css-taylor')) {
    document.head.appendChild(el('style', {
      id: 'css-taylor', text: `
.lamps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.lamp { border: 1px solid var(--rule); border-radius: 10px; padding: 8px 10px 9px; background: var(--panel-2); font: 500 12px/1.5 var(--sans); color: var(--muted); transition: border-color .25s, background .25s, box-shadow .25s, color .25s; }
.lamp .katex { font-size: 1.05em; }
.lamp .lv { font: 500 13px/1.5 var(--mono); color: var(--ink-2); white-space: nowrap; }
.lamp.on { border-color: var(--gold); background: var(--gold-soft); color: var(--gold); box-shadow: 0 0 0 3px var(--gold-soft); }
.lamp.on .lv { color: var(--ink); }
@media (max-width: 640px) { .lamps { grid-template-columns: repeat(2, 1fr); } }
.digits { font: 500 28px/1.35 var(--mono); letter-spacing: .03em; word-break: break-all; padding: 4px 16px 2px; font-variant-numeric: tabular-nums; }
.digits .ok { color: var(--gold); text-shadow: 0 0 14px var(--gold-soft); }
.digits .no { color: var(--muted); }
.digits-label { font: 500 12px/1.5 var(--sans); color: var(--muted); letter-spacing: .06em; padding: 12px 16px 0; }
.yterms { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 6px; padding: 20px 16px; font-size: 18px; min-height: 96px; }
.yterm { position: relative; padding: 4px 10px; border-radius: 8px; border: 1px solid var(--rule); background: var(--panel-2); transition: opacity .3s, border-color .3s, background .3s, box-shadow .3s; }
.yterm.dead { opacity: .25; }
.yterm.vanish { opacity: .45; }
.yterm.vanish::after { content: ""; position: absolute; left: 6px; right: 6px; top: 52%; border-top: 1.6px solid var(--accent); }
.yterm.live { border-color: var(--gold); background: var(--gold-soft); box-shadow: 0 0 0 3px var(--gold-soft); }
.yplus { color: var(--muted); }
.ylhs { margin-right: 4px; }
.yres { padding: 0 16px 16px; font-size: 18px; min-height: 40px; }
.boon-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
.boon { text-align: left; padding: 16px; border: 1px solid var(--rule); border-radius: 12px; background: var(--panel); cursor: pointer; font: inherit; color: var(--ink-2); transition: border-color .15s, transform .08s; }
.boon:hover:not(:disabled) { border-color: var(--gold); }
.boon:active:not(:disabled) { transform: translateY(1px); }
.boon:disabled { opacity: .45; cursor: not-allowed; }
.boon b { display: block; font: 700 16px/1.5 var(--serif); color: var(--ink); margin-bottom: 4px; }
.trial-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.trial-body { padding: 18px 18px 20px; }
@media (max-width: 640px) { .boon-row { grid-template-columns: 1fr; } }
`,
    }));
  }

  if (!document.getElementById('css-taylor-x')) {
    document.head.appendChild(el('style', {
      id: 'css-taylor-x', text: `
.digits .re { color: var(--violet); }
.digits.small-d { font-size: 22px; padding-top: 0; }
.race-row { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 10px 16px 0; font: 500 12px/1.5 var(--sans); color: var(--muted); letter-spacing: .06em; }
.race-row b { font-weight: 600; color: var(--ink-2); }
.ipow { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: center; margin: .6em 0 1em; font-size: 17px; }
.ipow > span { padding: 2px 10px; border: 1px solid var(--rule); border-radius: 8px; background: var(--panel); }
.ipow > i { font-style: normal; color: var(--muted); font-size: 13px; font-family: var(--sans); }
`,
    }));
  }

  const fact = k => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
  const SUPS = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pow10 = e => '10' + String(e).replace(/./g, ch => SUPS[ch] || ch);
  /** 科学计数法：1.5 × 10⁻¹⁷（中等大小的数照常显示） */
  function sci(x, d = 2) {
    if (!isFinite(x)) return U.fmt(x);
    if (x === 0) return '0';
    const ax = Math.abs(x);
    let e = Math.floor(Math.log10(ax));
    if (e >= -3 && e < 5) return U.sig(x, d + 1);
    let m = ax / Math.pow(10, e);
    if (+m.toFixed(d - 1) >= 10) { m /= 10; e += 1; }
    return (x < 0 ? '−' : '') + m.toFixed(d - 1) + ' × ' + pow10(e);
  }

  /** 多项式 → TeX；cs[k] 为 x^k 的系数 */
  function polyTex(cs, d = 2) {
    let s = '';
    for (let k = 0; k < cs.length; k++) {
      const v = Math.round(cs[k] * Math.pow(10, d)) / Math.pow(10, d);
      if (Math.abs(v) < 1e-9) continue;
      const abs = Math.abs(v);
      const coef = (abs === 1 && k > 0) ? '' : U.fmt(abs, d);
      const mono = k === 0 ? '' : k === 1 ? 'x' : 'x^{' + k + '}';
      s += (s ? (v < 0 ? ' - ' : ' + ') : (v < 0 ? '-' : '')) + coef + mono;
    }
    return s || '0';
  }

  Book.card({ id: 'y-coef', chapter: 'taylor', name: '系数的秘密', formula: 'c_k=\\frac{f^{(k)}(0)}{k!}', desc: '第 $k$ 个系数，由第 $k$ 阶导数决定。' });
  Book.card({ id: 'y-taylor', chapter: 'taylor', name: '泰勒公式', formula: 'f(x)=\\sum_{k=0}^{\\infty}\\frac{f^{(k)}(a)}{k!}(x-a)^k', desc: '一点处的全部导数，拼出整条曲线。' });
  Book.card({ id: 'y-exp', chapter: 'taylor', name: '指数的展开', formula: '\\e^x=1+x+\\frac{x^2}{2!}+\\frac{x^3}{3!}+\\cdots', desc: '令 $x=1$，就得到 $\\e=1+1+\\frac12+\\frac16+\\cdots$。' });
  Book.card({ id: 'y-sin', chapter: 'taylor', name: '正弦的展开', formula: '\\sin x=x-\\frac{x^3}{3!}+\\frac{x^5}{5!}-\\cdots', desc: '只有奇次项，正负交替。第一项 $x$ 正是 $\\sin x\\approx x$。' });
  Book.card({ id: 'y-rem', chapter: 'taylor', name: '余项的上限', formula: '|R_n(x)|\\le\\frac{M\\,|x|^{n+1}}{(n+1)!}', desc: '不知道真值，也能给误差打包票。阶乘终将打败幂。' });
  Book.card({ id: 'y-euler', chapter: 'taylor', name: '欧拉公式', formula: '\\e^{i\\theta}=\\cos\\theta+i\\sin\\theta', desc: '令 $\\theta=\\pi$：$\\e^{i\\pi}+1=0$。乘以 $i$，就是旋转 $90^\\circ$。' });
  Book.card({ id: 'y-finale', chapter: 'taylor', name: '一瞬之中', formula: '\\sin 37^\\circ=x-\\tfrac{x^3}{3!}+\\tfrac{x^5}{5!}-\\cdots=0.6018150231\\ldots', desc: '终极问题的答案：从原点的全部导数出发，只用加减乘除，算出了 $\\sin 37^\\circ$。一瞬之中，藏着整条曲线。' });

  /* ---------- 泰勒展开用到的函数 ---------- */
  const SERIES = {
    exp: {
      label: '$\\e^x$', name: '\\e^x', f: Math.exp, v: [-5, 4, -2, 12],
      c: k => 1 / fact(k),
      term: k => [1, k === 0 ? '1' : k === 1 ? 'x' : `\\frac{x^{${k}}}{${k}!}`],
    },
    sin: {
      label: '$\\sin x$', name: '\\sin x', f: Math.sin, v: [-9.5, 9.5, -3, 3],
      c: k => (k % 2 ? ((k - 1) / 2 % 2 ? -1 : 1) / fact(k) : 0),
      term: k => (k % 2 ? [((k - 1) / 2 % 2 ? -1 : 1), k === 1 ? 'x' : `\\frac{x^{${k}}}{${k}!}`] : null),
    },
    cos: {
      label: '$\\cos x$', name: '\\cos x', f: Math.cos, v: [-9.5, 9.5, -3, 3],
      c: k => (k % 2 ? 0 : (k / 2 % 2 ? -1 : 1) / fact(k)),
      term: k => (k % 2 ? null : [(k / 2 % 2 ? -1 : 1), k === 0 ? '1' : `\\frac{x^{${k}}}{${k}!}`]),
    },
    ln: {
      label: '$\\ln(1+x)$', name: '\\ln(1+x)', f: t => (t > -1 ? Math.log(1 + t) : NaN), v: [-1.7, 3.2, -3.6, 2.6], wall: true,
      c: k => (k === 0 ? 0 : (k % 2 ? 1 : -1) / k),
      term: k => (k === 0 ? null : [(k % 2 ? 1 : -1), k === 1 ? 'x' : `\\frac{x^{${k}}}{${k}}`]),
    },
    geo: {
      label: '$\\frac{1}{1-x}$', name: '\\frac{1}{1-x}', f: t => 1 / (1 - t), v: [-2.6, 2.4, -3, 6.5], wall: true,
      c: () => 1,
      term: k => [1, k === 0 ? '1' : k === 1 ? 'x' : `x^{${k}}`],
    },
  };
  function seriesTex(S, n) {
    const ts = [];
    for (let k = 0; k <= n; k++) { const t = S.term(k); if (t) ts.push(t); }
    if (!ts.length) return '0';
    const show = ts.length > 5 ? ts.slice(0, 4) : ts;
    let s = '';
    show.forEach(([sg, tx], i) => { s += (i ? (sg < 0 ? ' - ' : ' + ') : (sg < 0 ? '-' : '')) + tx; });
    if (ts.length > 5) { const [sg, tx] = ts[ts.length - 1]; s += ' + \\cdots ' + (sg < 0 ? '- ' : '+ ') + tx; }
    return s;
  }
  const evalT = (S, n, x) => { let s = 0, xp = 1; for (let k = 0; k <= n; k++) { s += S.c(k) * xp; xp *= x; } return s; };


  Book.chapter({
    id: 'taylor',
    title: '一瞬之中',
    subtitle: '泰勒展开：终极问题的答案',
    question: '$\\sin$ 在 $0$ 这一点的各阶导数是 $0,1,0,-1,0,1,\\dots$ **只凭这一点的信息，能把 $\\sin 37^\\circ$ 算到第 10 位吗？**',
    blurb: '只凭一个点上的全部导数，重建整条曲线——然后用加减乘除，亲手算出 sin 37°。',
    outro: '知道一点处的全部导数，就能重建整条（解析的）曲线；只用加减乘除，就能把 $\\sin 37^\\circ$ 算到第 10 位。终极问题解决了——**一瞬之中，藏着整条曲线**。',
    scenes: [
      /* ================= 1 叙事 ================= */
      {
        id: 'keeper', kind: 'story', title: '回到终极问题',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '终极问题只剩最后一步。我们手里有什么？$\\sin$ 在 $x=0$ 这一点的**全部**导数：$0,\\,1,\\,0,\\,-1,\\,0,\\,1,\\,\\dots$（第五章）。',
            '只凭**一个点**上的信息，能算出 $37^\\circ$ 处的值吗？$37^\\circ$ 换成弧度约是 $0.6458$——离原点可不算近。',
            '第四章的切线只用到了一阶导数，估出的 $\\sin 31^\\circ$ 只对了三位；第七章算过，用 $x$ 近似 $\\sin x$，误差可达 $0.08$。',
            '要更准，就得让近似不只贴住切线，还贴住曲线**弯曲**的方式、弯曲**变化**的方式……把每一阶导数都用上。右边先试试看。',
            '大约 1400 年，印度喀拉拉的数学家马德哈瓦已经写出了正弦的无穷级数；1669 年，牛顿独立地重新发现了它；1715 年，布鲁克·泰勒给出了对任意函数都适用的方法。这一章，我们亲手把它造出来。',
          ]);
          const X37 = 37 * Math.PI / 180, TRUE = Math.sin(X37);
          const P = (n, x) => { let s = 0, t = x; for (let k = 1; k <= n; k += 2) { s += t; t *= -x * x / ((k + 1) * (k + 2)); } return s; };
          let n = 1;
          const F = W.figure(fig, { title: '只用原点的信息，逼近 sin 37°', legend: [['blue', '$\\sin x$'], ['accent', '近似多项式'], ['gold', '$37^\\circ$']] });
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 4.4, ymin: -1.6, ymax: 1.6, height: 280, xlabel: 'x', ylabel: 'y',
            draw(p) {
              const c = Theme.c;
              p.fn(Math.sin, { color: c.blue, width: 2.6 });
              p.fn(x => P(n, x), { color: c.accent, width: 2.2 });
              p.vline(X37, { color: c.gold, width: 1.2, dash: [5, 4] });
              p.label('37°', X37, 1.45, { dx: 6, size: 12, color: c.gold });
              p.dot(X37, TRUE, { color: c.blue, r: 4.5 });
              p.dot(X37, P(n, X37), { color: c.accent, r: 4.5 });
              p.dot(0, 0, { color: c.ink, r: 4, glow: false });
              p.label('原点：全部信息都在这里', 0, 0, { dx: 10, dy: 16, size: 11.5, color: c.muted, bg: true });
            },
          });
          const seg = W.seg([1, 3, 5, 7, 9].map(k => ({ label: k + ' 次', value: k })), { value: n, onChange: v => { n = v; refresh(); } });
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rp = W.readout('近似值', { parent: ro, color: 'accent' });
          const rt = W.readout('$\\sin 37^\\circ$', { parent: ro, color: 'blue' });
          const re = W.readout('误差', { parent: ro, color: 'violet' });
          function refresh() {
            rp.set(P(n, X37).toFixed(10));
            rt.set(TRUE.toFixed(10));
            re.set(U.sig(Math.abs(P(n, X37) - TRUE), 2));
            p.request();
          }
          refresh();
        },
      },

      /* ================= 2 讲解：逐阶近似 ================= */
      {
        id: 'orders', kind: 'lesson', title: '一次、二次、三次',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "第四章的切线只匹配了一阶导数，第七章算出它的误差能到 $0.08$。要更准，下一步很自然：**再匹配二阶、三阶……导数**，让近似连曲线怎么弯都学会。" });
          U.paras(text, [
            `先拿 $f(x)=\\e^x$ 练手：假设我们只知道它在 $x=0$ 处的信息。第五章说过，$\\e^x$ 的导数还是它自己，所以在 $x=0$ 处，**每一阶导数都等于 $1$**。只靠这些信息，能把曲线画出多远？`,
            `**零阶**：只知道高度 $f(0)=1$。最好的猜测是一条水平线 $y=1$。`,
            `**一阶**：再知道坡度 $f'(0)=1$，就能画出切线 $y=1+x$——这就是第四章的线性近似。`,
            `**二阶**：再知道弯曲程度 $f''(0)=1$。直线不会弯，得加一个 $x^2$ 项。$\\tfrac12x^2$ 的二阶导数恰好是 $1$，于是 $$y=1+x+\\tfrac12x^2.$$`,
            `**三阶**：同理再加上 $\\tfrac16x^3$——它的三阶导数也恰好是 $1$。`,
            `每多匹配一阶导数，近似曲线就能在 $x=0$ 附近**贴得更远**。切换阶数，再拖动紫色圆点比较误差。`,
          ]);

          const P = (n, t) => { let s = 0, term = 1; for (let k = 0; k <= n; k++) { s += term; term *= t / (k + 1); } return s; };
          const NAMES = ['1', '1+x', '1+x+\\tfrac12x^2', '1+x+\\tfrac12x^2+\\tfrac16x^3'];
          let n = 1, x = 1.5, ghosts = true;
          const F = W.figure(fig, { title: '只用 $x=0$ 处的信息逼近 $\\e^x$' });
          const p = new Plot(F.body, {
            xmin: -3.2, xmax: 3, ymin: -1.4, ymax: 7.2, height: 340,
            draw(p) {
              const c = C();
              p.fn(Math.exp, { color: c.blue, width: 3 });
              if (ghosts) for (let k = 0; k < n; k++) p.fn(t => P(k, t), { color: Theme.a('ink2', .3), width: 1.4, dash: [5, 4] });
              p.fn(t => P(n, t), { color: c.accent, width: 2.4 });
              const y1 = Math.exp(x), y2 = P(n, x);
              p.seg(x, y1, x, y2, { color: c.violet, width: 2.6 });
              p.dot(x, y1, { color: c.blue, r: 4 });
              p.dot(x, y2, { color: c.accent, r: 4 });
              p.dot(0, 1, { color: c.ink, r: 4.5 });
              p.label('展开点', 0, 1, { dx: -8, dy: -14, align: 'right', size: 12, color: c.ink2, bg: true });
              p.label('y = eˣ', 1.75, Math.exp(1.75), { dx: -10, align: 'right', size: 13, color: c.blue, bg: true });
            },
          });
          p.handle({ get: () => [x, 0], set: nx => { x = U.clamp(nx, -3, 2.8); update(); }, color: 'violet' });
          const seg = W.seg([{ label: '零阶', value: 0 }, { label: '一阶', value: 1 }, { label: '二阶', value: 2 }, { label: '三阶', value: 3 }], { value: n, onChange: v => { n = v; update(); } });
          const tg = el('label', { class: 'toggle' }, el('input', { type: 'checkbox', checked: true }), el('span', { class: 'tg' }), el('span', { class: 'small', text: '显示前几阶' }));
          tg.querySelector('input').addEventListener('change', e => { ghosts = e.target.checked; p.request(); });
          F.controls.append(seg, tg);

          const ro = W.readouts(fig);
          const rp = W.readout('近似', { parent: ro, color: 'accent' });
          const rf = W.readout('$\\e^x$', { parent: ro, color: 'blue' });
          const ra = W.readout('近似值', { parent: ro, color: 'accent' });
          const re = W.readout('误差', { parent: ro, color: 'violet' });
          const tbl = W.table(fig, ['在 $x=0$ 处', '高度', '坡度', '弯曲', '三阶']);
          function update() {
            rp.set(U.tex('y=' + NAMES[n]));
            rf.set(U.fmt(Math.exp(x), 4));
            ra.set(U.fmt(P(n, x), 4));
            re.set(U.fmt(Math.abs(Math.exp(x) - P(n, x)), 4));
            const mark = k => (k <= n ? '<span class="hl-green">1 ✓</span>' : '<span class="hl-accent">0 ✗</span>');
            tbl.rows([[U.tex('\\e^x'), '1', '1', '1', '1'], ['近似曲线', mark(0), mark(1), mark(2), mark(3)]]);
            p.request();
          }
          update();
        },
      },

      /* ================= 应用：单摆 ================= */
      {
        id: 'pendulum', kind: 'world', tag: '工程', title: '小角度近似与单摆',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const G = 9.81, DEG = Math.PI / 180;
          const agm = (a, b) => { for (let i = 0; i < 40 && Math.abs(a - b) > 1e-15 * a; i++) { const m = (a + b) / 2; b = Math.sqrt(a * b); a = m; } return (a + b) / 2; };
          const ratio = deg => 1 / agm(1, Math.cos(deg * DEG / 2));     // T / T₀
          const pct = deg => (ratio(deg) - 1) * 100;
          U.paras(text, [
            `把"一阶近似"用在 $\\sin$ 上，就是物理学家最常说的一句话：$$\\sin\\theta\\approx\\theta\\qquad(\\theta\\ \\text{很小，用弧度})$$`,
            `单摆就是最好的例子。把摆锤拉回中间的力，与 $\\sin\\theta$ 成正比。把 $\\sin\\theta$ 换成 $\\theta$，方程立刻变得好解——摆动成了标准的"简谐振动"，周期是 $$T_0=2\\pi\\sqrt{\\frac{L}{g}}.$$`,
            `这个公式里**没有振幅**：摆得大一点、小一点，一个来回的时间都一样。据说伽利略年轻时在比萨大教堂里盯着摇晃的吊灯，用自己的脉搏计时，发现了这件事。`,
            `可它毕竟是近似。摆角一大，$\\sin\\theta$ 明显小于 $\\theta$，把摆锤拉回来的力变弱，摆就**慢**了下来。拖动振幅滑块，比较两只摆：蓝色是真实的摆（由计算机一步步解方程），朱色是按近似公式摆动的"影子"。`,
          ]);
          W.keybox(text, {
            title: '精确的周期',
            tex: 'T=\\frac{T_0}{\\mathrm{AGM}\\left(1,\\ \\cos\\frac{\\theta_0}{2}\\right)}',
            note: `$\\theta_0$ 是振幅。AGM 叫"算术–几何平均"：把两个数反复换成它们的算术平均 $\\frac{a+b}{2}$ 和几何平均 $\\sqrt{ab}$，两者会飞快地收拢到同一个数。右边的精确周期，就是这样实时算出来的。`,
          });
          U.paras(text, [
            `把精确周期本身也做泰勒展开，又是一串越来越小的修正：$$T=T_0\\left(1+\\frac{\\theta_0^2}{16}+\\frac{11\\,\\theta_0^4}{3072}+\\cdots\\right)$$`,
            `振幅 $10^\\circ$ 时，周期只比 $T_0$ 长约 $${U.fmt(pct(10), 2)}\\%$；$30^\\circ$ 时约 $${U.fmt(pct(30), 1)}\\%$；到了 $90^\\circ$，就长了约 $${U.fmt(pct(90), 0)}\\%$。所以摆钟要让摆幅保持很小，才能稳稳地走时。`,
          ]);
          W.callout(text, {
            kind: 'world', title: '工程师的"线性化"',
            text: `桥梁和高楼的微小晃动、电路里的小信号、飞机姿态的细微偏转……工程师处处使用同一招：只保留泰勒展开的一次项，把难解的问题变成好解的问题。\n\n代价就写在名字里——**小**角度近似，只在"小"的时候才可靠。`,
          });

          let th0 = 30, Lm = 1, t = 0, st = [th0 * DEG, 0], hist = [], running = true;
          const w0 = () => Math.sqrt(G / Lm), T0 = () => 2 * Math.PI / w0();
          const lin = tt => th0 * DEG * Math.cos(w0() * tt);
          function rk4(h) {
            const k = G / Lm, [a, b] = st;
            const k1a = b, k1b = -k * Math.sin(a);
            const k2a = b + h / 2 * k1b, k2b = -k * Math.sin(a + h / 2 * k1a);
            const k3a = b + h / 2 * k2b, k3b = -k * Math.sin(a + h / 2 * k2a);
            const k4a = b + h * k3b, k4b = -k * Math.sin(a + h * k3a);
            st = [a + h / 6 * (k1a + 2 * k2a + 2 * k3a + k4a), b + h / 6 * (k1b + 2 * k2b + 2 * k3b + k4b)];
          }
          function release() { t = 0; st = [th0 * DEG, 0]; hist = [[0, th0 * DEG, th0 * DEG]]; }
          release();

          const F = W.figure(fig, { title: '真实的摆与"影子"摆' });
          const p = new Plot(F.body, {
            xmin: -1.25, xmax: 1.25, ymin: -1.3, ymax: 0.16, equal: true, grid: false, axes: false, height: 230,
            draw(p) {
              const c = C(), a0 = th0 * DEG;
              p.seg(-0.45, 0, 0.45, 0, { color: c.ink2, width: 2.4 });
              p.arc(0, 0, 1, -Math.PI / 2 - a0, -Math.PI / 2 + a0, { color: Theme.a('ink2', .3), width: 1, dash: [3, 4] });
              p.seg(0, 0, 0, -1.08, { color: Theme.a('ink2', .2), width: 1, dash: [2, 4] });
              const al = lin(t), xl = Math.sin(al), yl = -Math.cos(al);
              p.seg(0, 0, xl, yl, { color: Theme.a('accent', .6), width: 1.6, dash: [5, 4] });
              p.circle(xl, yl, 0.075, { color: c.accent, width: 2, fill: Theme.a('accent', .12) });
              const a = st[0], x = Math.sin(a), y = -Math.cos(a);
              p.seg(0, 0, x, y, { color: c.ink2, width: 2 });
              p.circle(x, y, 0.075, { fill: c.blue, color: c.blue, width: 1.5 });
              p.dot(0, 0, { color: c.ink, r: 3.5 });
              p.labelPx('t = ' + U.fmt(t, 1, { fixed: true }) + ' s', p.W - 10, 14, { align: 'right', size: 12, color: c.muted, num: true });
              p.labelPx('● 真实', 10, 14, { size: 12, color: c.blue });
              p.labelPx('○ 近似（影子）', 10, 32, { size: 12, color: c.accent });
            },
          });
          const strip = new Plot(F.body, {
            xmin: 0, xmax: 6, ymin: -1.2, ymax: 1.2, height: 110, ticks: false, xlabel: '', ylabel: '',
            draw(q) {
              const c = C(), a0 = th0 * DEG;
              q.path(hist.map(h => [h[0], h[2] / a0]), { color: Theme.a('accent', .8), width: 1.6, dash: [5, 4] });
              q.path(hist.map(h => [h[0], h[1] / a0]), { color: c.blue, width: 2 });
              q.labelPx('摆角 θ(t)', 10, 13, { size: 11.5, color: c.muted, bg: true });
            },
          });
          p.animate(dt => {
            if (!running) return;
            const n = 10;
            for (let i = 0; i < n; i++) rk4(dt / n);
            t += dt;
            hist.push([t, st[0], lin(t)]);
            const win = 3 * T0();
            while (hist.length > 2 && hist[0][0] < t - win - 0.2) hist.shift();
            strip.setView(Math.max(0, t - win), Math.max(win, t), -1.2, 1.2);
          });

          const sA = W.slider({ label: '振幅 $\\theta_0$', min: 1, max: 150, step: 1, value: th0, fmt: v => v + '°', onInput: v => { th0 = v; release(); fitView(); update(); } });
          const sL = W.slider({ label: '摆长 $L$', min: 0.25, max: 2, step: 0.05, value: Lm, fmt: v => U.fmt(v, 2, { fixed: true }) + ' m', color: 'blue', onInput: v => { Lm = v; release(); update(); } });
          const pb = W.playBtn(on => { running = on; }, { small: true, playing: true });
          F.controls.append(sA, sL, pb, W.btn('重新放手', () => { release(); }, { small: true, kind: 'quiet', icon: 'refresh' }));

          const ro = W.readouts(fig);
          const r0 = W.readout('近似周期 $T_0$', { parent: ro, color: 'accent' });
          const r1 = W.readout('精确周期 $T$', { parent: ro, color: 'blue' });
          const r2 = W.readout('相差', { parent: ro });
          const r3 = W.readout('二阶修正 $T_0(1+\\theta_0^2/16)$', { parent: ro, color: 'violet' });

          const F2 = W.figure(fig, { title: '振幅越大，近似越差' });
          const ep = new Plot(F2.body, {
            xmin: -8, xmax: 158, ymin: -8, ymax: 84, height: 170, xlabel: 'θ₀', ylabel: '', xstep: 30, ystep: 20,
            xfmt: v => v + '°', yfmt: v => v + '%',
            draw(q) {
              const c = C();
              q.fn(d => d * d * DEG * DEG / 16 * 100, { color: Theme.a('violet', .85), width: 1.6, dash: [5, 4], from: 0, to: 150 });
              q.fn(pct, { color: c.blue, width: 2.4, from: 0, to: 150 });
              [10, 30, 90].forEach(d => {
                q.dot(d, pct(d), { color: c.ink2, r: 3 });
                q.label(U.fmt(pct(d), d < 20 ? 2 : 1) + '%', d, pct(d), { dx: d === 90 ? -8 : 6, dy: -12, align: d === 90 ? 'right' : 'left', size: 11, color: c.ink2, bg: true, num: true });
              });
              q.vline(th0, { color: Theme.a('accent', .5) });
              q.dot(th0, pct(th0), { color: c.accent, r: 5 });
              q.labelPx('精确周期比 T₀ 长出多少', 44, 14, { size: 12, color: c.blue, bg: true });
              q.labelPx('虚线：只取二阶修正', 44, 32, { size: 11.5, color: c.violet, bg: true });
            },
          });

          function fitView() {
            const top = Math.max(0.16, -Math.cos(th0 * DEG) + 0.16);
            p.setView(-1.25, 1.25, -1.3, top);
          }
          function update() {
            const T0v = T0(), T = T0v * ratio(th0), a = th0 * DEG;
            r0.set(U.fmt(T0v, 4, { fixed: true }) + ' s');
            r1.set(U.fmt(T, 4, { fixed: true }) + ' s');
            r2.set(U.fmt(pct(th0), 2, { fixed: true }) + '%');
            r3.set(U.fmt(T0v * (1 + a * a / 16), 4, { fixed: true }) + ' s');
            p.request(); strip.request(); ep.request();
          }
          fitView();
          update();
        },
      },

      /* ================= 3 探索：配系数 ================= */
      {
        id: 'tune', kind: 'play', title: '配系数', gate: true,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `现在换你来调灯。右边的多项式 $$p(x)=c_0+c_1x+c_2x^2+c_3x^3$$ 有四个旋钮。目标：让 $p(x)$ 在 $x=0$ 附近**尽可能贴住**目标曲线。`,
            `下方的四盏灯分别检查 $p$ 与目标在 $x=0$ 处的**高度、坡度、弯曲、三阶导数**是否一致。四盏灯全亮，就过关。`,
            `提示：看灯上的数字怎样随旋钮变化——转动 $c_2$ 时，$p''(0)$ 变化得比 $c_2$ 快，这是为什么？`,
          ]);
          const after = el('div');
          text.appendChild(after);

          const TARGET = {
            exp: { f: Math.exp, d: [1, 1, 1, 1], name: '\\e^x', v: [-2.6, 2.6, -1.2, 6.2] },
            cos: { f: Math.cos, d: [1, 0, -1, 0], name: '\\cos x', v: [-3.8, 3.8, -2.4, 2.4] },
          };
          const TOL = [0.02, 0.03, 0.05, 0.08];
          const LBL = ['高度 $p(0)$', "坡度 $p'(0)$", "弯曲 $p''(0)$", "三阶 $p'''(0)$"];
          let tk = 'exp';
          const cs = [0, 0, 0, 0];
          const poly = t => cs[0] + cs[1] * t + cs[2] * t * t + cs[3] * t * t * t;
          const pd = k => cs[k] * fact(k);

          const F = W.figure(fig, { title: '目标曲线与你的多项式' });
          const t0 = TARGET[tk];
          const p = new Plot(F.body, {
            xmin: t0.v[0], xmax: t0.v[1], ymin: t0.v[2], ymax: t0.v[3], height: 300,
            draw(p) {
              const c = C(), T = TARGET[tk];
              p.rect(-1, p.v.ymin - 1, 2, p.v.ymax - p.v.ymin + 2, { fill: Theme.a('gold', .06) });
              p.vline(-1, { color: Theme.a('gold', .5) }); p.vline(1, { color: Theme.a('gold', .5) });
              p.shade(T.f, -1, 1, { g: poly, fill: Theme.a('violet', .16) });
              p.fn(T.f, { color: c.blue, width: 3 });
              p.fn(poly, { color: c.accent, width: 2.4 });
              p.dot(0, T.f(0), { color: c.ink, r: 4 });
            },
          });
          const sliders = [
            W.slider({ label: '$c_0$', min: -2, max: 2, step: 0.01, value: 0, onInput: v => { cs[0] = v; update(); } }),
            W.slider({ label: '$c_1$', min: -2, max: 2, step: 0.01, value: 0, onInput: v => { cs[1] = v; update(); } }),
            W.slider({ label: '$c_2$', min: -1.5, max: 1.5, step: 0.01, value: 0, onInput: v => { cs[2] = v; update(); } }),
            W.slider({ label: '$c_3$', min: -1, max: 1, step: 0.01, value: 0, onInput: v => { cs[3] = v; update(); } }),
          ];
          const seg = W.seg([{ label: '目标 $\\e^x$', value: 'exp' }, { label: '目标 $\\cos x$', value: 'cos' }], {
            value: tk,
            onChange: v => {
              tk = v; const T = TARGET[tk];
              p.setView(T.v[0], T.v[1], T.v[2], T.v[3]);
              cs.fill(0); sliders.forEach(s => { s.value = 0; });
              after.innerHTML = '';
              update();
            },
          });
          F.controls.append(seg, ...sliders);

          const lamps = el('div', { class: 'lamps' });
          const lampEls = LBL.map(l => {
            const e = el('div', { class: 'lamp' }, el('div', { html: U.md(l) }), el('div', { class: 'lv' }));
            lamps.appendChild(e);
            return e;
          });
          fig.appendChild(lamps);
          const ro = W.readouts(fig);
          const rp = W.readout('$p(x)$', { parent: ro, color: 'accent' });
          const re = W.readout('$[-1,1]$ 上的最大误差', { parent: ro, color: 'violet' });

          let wonFor = null;
          function update() {
            const T = TARGET[tk];
            let all = true;
            lampEls.forEach((e, k) => {
              const on = Math.abs(pd(k) - T.d[k]) < TOL[k];
              if (!on) all = false;
              e.classList.toggle('on', on);
              e.querySelector('.lv').textContent = '目标 ' + U.fmt(T.d[k], 2) + ' · 现在 ' + U.fmt(pd(k), 2);
            });
            rp.set(U.tex(polyTex(cs)));
            let mx = 0;
            for (let i = 0; i <= 200; i++) { const t = -1 + i / 100; mx = Math.max(mx, Math.abs(T.f(t) - poly(t))); }
            re.set(U.fmt(mx, 3));
            p.request();
            if (all && wonFor !== tk) { wonFor = tk; win(); }
            else if (!all && wonFor === tk) wonFor = null;
          }
          function win() {
            ctx.complete();
            ctx.award('y-coef');
            ctx.state['done_' + tk] = true; ctx.save();
            after.innerHTML = '';
            W.callout(after, {
              kind: 'good', title: '四盏灯全亮',
              text: tk === 'exp'
                ? `你调出的多项式大约是 $1+x+0.5x^2+0.17x^3$。准确地说，是 $$1+x+\\frac{1}{2}x^2+\\frac{1}{6}x^3.$$`
                : `你调出的多项式大约是 $1-0.5x^2$。准确地说，是 $$1-\\frac{1}{2}x^2.$$ $\\cos x$ 的一阶、三阶导数在 $0$ 处都是 $0$，所以那两项不需要。`,
            });
            U.paras(after, [
              `秘密在于：$p'(0)=c_1$，$p''(0)=2c_2$，$p'''(0)=6c_3$。一般地，$p^{(k)}(0)=k!\\,c_k$。所以要让第 $k$ 阶导数对上，系数必须是`,
            ]);
            W.keybox(after, { title: '系数公式', tex: 'c_k=\\frac{f^{(k)}(0)}{k!}', note: `$k!=1\\times2\\times\\cdots\\times k$，读作"$k$ 的阶乘"。下一幕看看它是从哪里来的。` + (ctx.state['done_' + (tk === 'exp' ? 'cos' : 'exp')] ? '' : `也可以切换目标，再试一次 $${tk === 'exp' ? '\\cos x' : '\\e^x'}$。`) });
          }
          update();
        },
      },

      /* ================= 4 讲解：k! ================= */
      {
        id: 'factorial', kind: 'lesson', title: '为什么是 $k!$',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "配系数时冒出了 $2!,\\,3!,\\,4!$……它们是从哪里来的？弄清楚这一点，泰勒公式就呼之欲出了。" });
          U.paras(text, [
            `为什么系数要除以 $k!$？我们盯住一项 $x^4$，一次一次地求导：`,
          ]);
          W.steps(text, [
            `$(x^4)'=4x^3$`,
            `$(x^4)''=4\\cdot3\\,x^2=12x^2$`,
            `$(x^4)'''=4\\cdot3\\cdot2\\,x=24x$`,
            `$(x^4)^{(4)}=4\\cdot3\\cdot2\\cdot1=24=4!$——指数一路"掉"下来，乘在了前面。`,
            `再求一次导，常数 $24$ 变成 $0$。所以 $x^4$ 只在**第 4 阶**导数里留下痕迹，而且痕迹是 $4!$。`,
          ]);
          U.paras(text, [
            `右边的"求导机器"对整个多项式做同样的事。求 $k$ 次导以后，再令 $x=0$：比 $x^k$ 低的项早已变成 $0$，比它高的项还带着 $x$，代入 $0$ 也消失了——**只剩下 $k!\\,c_k$**。`,
            `$$p^{(k)}(0)=k!\\,c_k\\quad\\Longrightarrow\\quad c_k=\\frac{p^{(k)}(0)}{k!}$$`,
          ]);

          const KMAX = 5;
          let n = 0, atZero = false;
          const F = W.figure(fig, { title: '求导机器' });
          const row = el('div', { class: 'yterms' });
          const res = el('div', { class: 'yres' });
          F.body.append(row, res);
          const dBtn = W.btn('求一次导', () => { if (n < KMAX) { n++; render(); } }, { kind: 'primary', small: true, icon: 'step' });
          const zBtn = W.btn('令 $x=0$', () => { atZero = !atZero; render(); }, { small: true });
          const rBtn = W.btn('重置', () => { n = 0; atZero = false; render(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(dBtn, zBtn, rBtn);
          const tb = W.table(fig, ['$k$', '0', '1', '2', '3', '4', '5', '6', '10']);
          tb.rows([[U.tex('k!'), '1', '1', '2', '6', '24', '120', '720', '3628800']]);
          W.callout(fig, { kind: 'note', title: '阶乘长得飞快', text: '$10!$ 已经超过三百万。泰勒展开里的高次项要除以这么大的数，所以它们通常很小——这正是只取前几项就够用的原因。' });

          const lhs = () => {
            const prime = n === 0 ? '' : n <= 3 ? "'".repeat(n) : '^{(' + n + ')}';
            return 'p' + prime + '(' + (atZero ? '0' : 'x') + ')=';
          };
          function termTex(k) {
            if (k < n) return '0';
            const pow = k - n;
            let coef = 1;
            for (let j = 0; j < n; j++) coef *= (k - j);
            const cpart = (coef === 1 ? '' : coef + '\\,') + 'c_{' + k + '}';
            return cpart + (pow === 0 ? '' : pow === 1 ? 'x' : 'x^{' + pow + '}');
          }
          function render() {
            row.innerHTML = '';
            row.appendChild(el('span', { class: 'ylhs', html: U.tex(lhs()) }));
            for (let k = 0; k <= KMAX; k++) {
              if (k) row.appendChild(el('span', { class: 'yplus', html: U.tex('+') }));
              const pow = k - n;
              const cls = k < n ? 'dead' : (atZero && pow > 0) ? 'vanish' : (atZero && pow === 0) ? 'live' : '';
              row.appendChild(el('span', { class: 'yterm ' + cls, html: U.tex(termTex(k)) }));
            }
            if (atZero) {
              res.innerHTML = U.tex(lhs() + (n <= 1 ? 'c_{' + n + '}' : fact(n) + '\\,c_{' + n + '}=' + n + '!\\,c_{' + n + '}'), false);
            } else {
              res.innerHTML = '<span class="muted small">' + (n === 0 ? '按"求一次导"，看看每一项怎样变化。' : '再按"令 x = 0"，看看哪些项会留下来。') + '</span>';
            }
            dBtn.disabled = n >= KMAX;
            zBtn.setLabel(atZero ? '恢复 $x$' : '令 $x=0$');
          }
          render();
        },
      },

      /* ================= 5 讲解：泰勒公式 ================= */
      {
        id: 'formula', kind: 'lesson', title: '泰勒公式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `把前面的发现合在一起：一个足够光滑的函数，可以写成一个"无穷长的多项式"，第 $k$ 项的系数由它在一点处的第 $k$ 阶导数决定。`,
          ]);
          W.keybox(text, {
            title: '泰勒公式',
            tex: "\\begin{aligned}f(x)&=f(a)+f'(a)(x-a)\\\\&\\quad+\\frac{f''(a)}{2!}(x-a)^2+\\cdots\\\\&=\\sum_{k=0}^{\\infty}\\frac{f^{(k)}(a)}{k!}(x-a)^k\\end{aligned}",
            note: '在 $a$ 点展开。我们这里都取 $a=0$，这时也叫"麦克劳林展开"。',
          });
          U.paras(text, [
            `几个最有名的展开：`,
            `$$\\e^x=1+x+\\frac{x^2}{2!}+\\frac{x^3}{3!}+\\cdots$$`,
            `$$\\sin x=x-\\frac{x^3}{3!}+\\frac{x^5}{5!}-\\cdots$$`,
            `$$\\cos x=1-\\frac{x^2}{2!}+\\frac{x^4}{4!}-\\cdots$$`,
            `右边选一个函数，拖动"项数"滑块，看朱色的近似曲线如何一点一点**贴上**蓝色的真曲线。`,
          ]);
          const wall = el('div');
          text.appendChild(wall);

          let key = 'sin', n = 3, x = 2;
          const F = W.figure(fig, { title: '越加越像' });
          const S0 = SERIES[key];
          const p = new Plot(F.body, {
            xmin: S0.v[0], xmax: S0.v[1], ymin: S0.v[2], ymax: S0.v[3], height: 340,
            draw(p) {
              const c = C(), S = SERIES[key];
              if (S.wall) {
                p.rect(-1, p.v.ymin - 1, 2, p.v.ymax - p.v.ymin + 2, { fill: Theme.a('green', .08) });
                p.vline(-1, { color: Theme.a('green', .6) }); p.vline(1, { color: Theme.a('green', .6) });
                p.labelPx('收敛区间', p.X(0), 14, { align: 'center', size: 12, color: c.green, bg: true });
              }
              p.fn(S.f, { color: c.blue, width: 3 });
              p.fn(t => evalT(S, n, t), { color: c.accent, width: 2.2 });
              const y1 = S.f(x), y2 = evalT(S, n, x);
              if (isFinite(y1)) p.dot(x, y1, { color: c.blue, r: 4 });
              if (y2 > p.v.ymin && y2 < p.v.ymax) p.dot(x, y2, { color: c.accent, r: 4 });
              p.vline(x, { color: Theme.a('violet', .6) });
            },
          });
          p.handle({ get: () => [x, 0], set: nx => { x = U.clamp(nx, p.v.xmin + .1, p.v.xmax - .1); update(); }, color: 'violet' });
          const seg = W.seg(Object.keys(SERIES).map(k => ({ label: SERIES[k].label, value: k })), {
            value: key,
            onChange: v => {
              key = v; const S = SERIES[key];
              p.setView(S.v[0], S.v[1], S.v[2], S.v[3]);
              x = S.wall ? 0.6 : 2;
              update();
            },
          });
          const sl = W.slider({ label: '最高次数 $n$', min: 0, max: 15, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; update(); } });
          F.controls.append(seg, sl);
          const ro = W.readouts(fig);
          const rT = W.readout('近似多项式', { parent: ro, color: 'accent' });
          const rf = W.readout('$f(x)$', { parent: ro, color: 'blue' });
          const rt = W.readout('近似值', { parent: ro, color: 'accent' });
          const re = W.readout('误差', { parent: ro, color: 'violet' });

          let lastWall = null;
          function update() {
            const S = SERIES[key];
            rT.set(U.tex(seriesTex(S, n)));
            const y1 = S.f(x), y2 = evalT(S, n, x);
            rf.set(isFinite(y1) ? U.fmt(y1, 5) : '无定义');
            rt.set(U.fmt(y2, 5));
            re.set(isFinite(y1) ? U.sig(Math.abs(y1 - y2), 3) : '—');
            p.request();
            if (n >= 3) ctx.award('y-taylor');
            if (key === 'exp' && n >= 6) ctx.award('y-exp');
            if (key === 'sin' && n >= 7) ctx.award('y-sin');
            const w = !!S.wall;
            if (w !== lastWall) {
              lastWall = w;
              wall.innerHTML = '';
              if (w) W.callout(wall, {
                kind: 'think', title: '一堵看不见的墙',
                text: `这个函数的展开只在绿色区间 $-1<x<1$ 里管用（$\\ln(1+x)$ 在 $x=1$ 处也勉强成立）。在区间外，项加得越多，近似反而**越离谱**——试着把 $n$ 调大，再把紫色圆点拖到区间外面看看。\n\n项加得再多，也越不过这堵墙。`,
              });
              else W.callout(wall, {
                kind: 'note', title: '处处都能照到',
                text: `$\\e^x$、$\\sin x$、$\\cos x$ 的展开在**任何** $x$ 处都成立。只是离 $0$ 越远，需要的项越多。把 $n$ 调到 $15$，看看 $\\sin x$ 能被贴住多远。`,
              });
            }
          }
          update();
        },
      },

      /* ================= 证明：余项 ================= */
      {
        id: 'remainder', kind: 'proof', title: '余项：误差到底有多大',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "计算器不知道真值——它正是要去算真值。那它凭什么敢说\"误差小于 $10^{-10}$\"？我们需要一个**不依赖真值**的误差上限。" });
          U.paras(text, [
            `泰勒多项式只是近似。用它算 $\\sin 2$，误差到底有多大？更进一步：能不能在**不知道真值**的情况下，就给误差打包票？`,
            `记 $T_n(x)$ 为 $n$ 次泰勒多项式，**余项** $R_n(x)=f(x)-T_n(x)$ 就是误差。拉格朗日给出了一个上限：`,
          ]);
          W.keybox(text, {
            title: '余项的上限',
            tex: '|R_n(x)|\\le\\frac{M\\,|x|^{n+1}}{(n+1)!}',
            note: `$M$ 是 $|f^{(n+1)}|$ 在 $0$ 与 $x$ 之间的最大值。对 $\\sin x$、$\\cos x$，$M\\le1$；对 $\\e^x$，$M=\\e^{\\max(x,0)}$。`,
          });
          U.paras(text, [`右图紫色的带子就是这个上限：真曲线无论如何都逃不出带子。下面用第二章"区间测速"的想法来证明它（设 $x>0$；$x<0$ 同理）。`]);
          W.steps(text, [
            `$T_n$ 与 $f$ 在 $0$ 处的前 $n$ 阶导数全都相同，所以误差 $R=f-T_n$ 满足 $$R(0)=R'(0)=\\cdots=R^{(n)}(0)=0.$$`,
            `$T_n$ 是 $n$ 次多项式，求 $n+1$ 次导数就成了 $0$。所以 $R^{(n+1)}=f^{(n+1)}$，它的大小不超过 $M$。`,
            `**限速原理**：如果 $g(0)=0$，而 $g$ 变化的"速度" $|g'(t)|$ 始终不超过 $h'(t)$（并且 $h(0)=0$），那么 $|g(x)|\\le h(x)$——跑得不比对手快，就不会比对手跑得远。`,
            `从最高阶开始，一级一级往下用：$$|R^{(n)}(x)|\\le Mx,\\quad |R^{(n-1)}(x)|\\le \\frac{Mx^2}{2},\\quad |R^{(n-2)}(x)|\\le\\frac{Mx^3}{3!},\\ \\cdots$$`,
            `每往下一级，指数加一，分母乘上新的指数。一直走到底： $$|R_n(x)|\\le\\frac{M\\,x^{n+1}}{(n+1)!}.$$`,
          ], { onDone: () => ctx.award('y-rem') });
          W.qed(text);
          U.paras(text, [
            `**阶乘终将打败幂。** 每多一阶，上限的分子多乘一个 $|x|$，分母多乘一个 $n+2$。一旦 $n+2>|x|$，每一步都在缩小，而且越缩越快——无论 $x$ 多大，上限最终都会趋于 $0$。`,
            `对 $\\sin x$、$\\cos x$、$\\e^x$ 来说，$M$ 不会随 $n$ 变大，所以它们的泰勒级数在**任何** $x$ 处都收敛到真值。右下图画的是 $\\frac{|x|^k}{k!}$ 随 $k$ 的变化：先涨，后落，一路落向 $0$。`,
          ]);
          W.callout(text, {
            kind: 'think', title: '换成 ln(1+x) 呢？',
            text: `它的第 $n+1$ 阶导数在 $0$ 处是 $\\pm n!$，$M$ 跟着阶乘一起增长，上限只剩下 $\\frac{x^{n+1}}{n+1}$。当 $x>1$ 时，它不再趋于 $0$——这正是"泰勒公式"一幕里那堵看不见的墙。`,
          });

          const FN = {
            sin: { label: '$\\sin x$', f: Math.sin, d: k => [0, 1, 0, -1][k % 4], M: () => 1, v: [-8, 8, -3, 3], x: 2 },
            cos: { label: '$\\cos x$', f: Math.cos, d: k => [1, 0, -1, 0][k % 4], M: () => 1, v: [-8, 8, -3, 3], x: 2 },
            exp: { label: '$\\e^x$', f: Math.exp, d: () => 1, M: x => Math.exp(Math.max(x, 0)), v: [-4.2, 3.2, -2, 12], x: 1.5 },
          };
          const Tn = (S, n, x) => { let s = 0, t = 1; for (let k = 0; k <= n; k++) { s += S.d(k) * t; t *= x / (k + 1); } return s; };
          const bound = (S, n, x) => { let t = S.M(x); const ax = Math.abs(x); for (let k = 1; k <= n + 1; k++) t *= ax / k; return t; };
          let key = 'sin', n = 3, x = 2;

          const F = W.figure(fig, { title: '误差带：真曲线逃不出去' });
          const S0 = FN[key];
          const p = new Plot(F.body, {
            xmin: S0.v[0], xmax: S0.v[1], ymin: S0.v[2], ymax: S0.v[3], height: 280,
            draw(p) {
              const c = C(), S = FN[key], span = p.v.ymax - p.v.ymin;
              const cl = y => U.clamp(y, p.v.ymin - 2 * span, p.v.ymax + 2 * span);
              const up = t => cl(Tn(S, n, t) + bound(S, n, t)), dn = t => cl(Tn(S, n, t) - bound(S, n, t));
              p.shade(up, p.v.xmin, p.v.xmax, { g: dn, fill: Theme.a('violet', .15) });
              p.fn(up, { color: Theme.a('violet', .55), width: 1.2 });
              p.fn(dn, { color: Theme.a('violet', .55), width: 1.2 });
              p.fn(S.f, { color: c.blue, width: 3 });
              p.fn(t => Tn(S, n, t), { color: c.accent, width: 2.2 });
              p.vline(x, { color: Theme.a('violet', .6) });
              const y1 = S.f(x), y2 = Tn(S, n, x);
              if (y2 > p.v.ymin && y2 < p.v.ymax) p.dot(x, y2, { color: c.accent, r: 4 });
              p.dot(x, y1, { color: c.blue, r: 4 });
              p.labelPx('紫带 = 泰勒多项式 ± 上限', 10, 14, { size: 12, color: c.violet, bg: true });
            },
          });
          p.handle({ get: () => [x, 0], set: nx => { x = U.clamp(nx, p.v.xmin + .1, p.v.xmax - .1); update(); }, color: 'violet' });

          const bp = new Plot(F.body, {
            xmin: -0.8, xmax: 30.8, ymin: -0.1, ymax: 1.2, height: 140, xlabel: 'k', ylabel: '', xstep: 5,
            draw(q) {
              const c = C(), ax = Math.abs(x);
              let t = 1;
              for (let k = 0; k <= 30; k++) {
                if (k) t *= ax / k;
                const hl = k === n + 1;
                q.rect(k - 0.36, 0, 0.72, Math.min(t, q.v.ymax * 1.5), { fill: hl ? Theme.a('violet', .85) : Theme.a('ink2', .25) });
              }
              q.labelPx('|x|ᵏ / k!，x = ' + U.fmt(x, 2) + '　紫色：k = n + 1', q.W - 10, 14, { align: 'right', size: 11.5, color: c.ink2, bg: true });
            },
          });
          function fitBars() {
            const ax = Math.abs(x);
            let t = 1, mx = 1;
            for (let k = 1; k <= 30; k++) { t *= ax / k; mx = Math.max(mx, t); }
            bp.setView(-0.8, 30.8, -mx * 0.1, mx * 1.25);
          }

          const seg = W.seg(Object.keys(FN).map(k => ({ label: FN[k].label, value: k })), {
            value: key,
            onChange: v => { key = v; const S = FN[key]; p.setView(S.v[0], S.v[1], S.v[2], S.v[3]); x = S.x; update(); },
          });
          const sl = W.slider({ label: '次数 $n$', min: 0, max: 20, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; update(); } });
          F.controls.append(seg, sl);

          const ro = W.readouts(fig);
          const rE = W.readout('真实误差 $|R_n(x)|$', { parent: ro, color: 'accent' });
          const rB = W.readout('上限', { parent: ro, color: 'violet' });
          const rQ = W.readout('误差 ÷ 上限', { parent: ro });
          function update() {
            const S = FN[key], e = Math.abs(S.f(x) - Tn(S, n, x)), b = bound(S, n, x);
            const fl = 1e-16 * Math.max(1, Math.abs(S.f(x)));        // 双精度浮点数的舍入量级
            rB.set(sci(b, 3));
            if (b < 1e4 * fl) { rE.set('< ' + sci(1e4 * fl, 1)); rQ.set('已到计算机精度'); }
            else { rE.set(sci(e, 3)); rQ.set(U.fmt(Math.min(e / b, 1), 3) + (e <= b + 50 * fl ? '  ≤ 1 ✓' : '')); }
            fitBars();
            p.request(); bp.request();
          }
          update();
        },
      },

      /* ================= 应用：相对论 ================= */
      {
        id: 'relativity', kind: 'world', tag: '物理', title: '相对论里藏着 ½mv²',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `爱因斯坦说，质量为 $m$、速度为 $v$ 的物体，能量是 $$E=\\frac{mc^2}{\\sqrt{1-v^2/c^2}},$$ 其中 $c$ 是光速。可我们熟悉的动能公式是 $\\frac12mv^2$——两者是怎么对上的？`,
            `泰勒展开来搭桥。记 $u=\\dfrac{v^2}{c^2}$，把 $(1-u)^{-1/2}$ 在 $u=0$ 处展开，用 $c_k=\\frac{f^{(k)}(0)}{k!}$ 算出前几个系数：`,
            `$$(1-u)^{-1/2}=1+\\frac12u+\\frac38u^2+\\frac5{16}u^3+\\cdots$$`,
          ]);
          W.keybox(text, {
            title: '能量的展开',
            tex: 'E=mc^2+\\frac12mv^2+\\frac38\\,\\frac{mv^4}{c^2}+\\cdots',
            note: '第一项是物体静止时也有的能量；第二项正是牛顿的动能；后面各项是相对论的修正。',
          });
          U.paras(text, [
            `$v$ 比 $c$ 小得多时，$\\frac{v^2}{c^2}$ 小得惊人，后面的修正可以放心扔掉。**牛顿力学，就是相对论的一阶近似。**`,
            `拖动右图下方刻度尺上的圆点（或者点一个例子）：看看用 $\\frac12mv^2$ 算动能会差多少，加上第二项又能好多少。从步行到粒子对撞机，刻度上标出了一些真实的速度。`,
          ]);
          W.callout(text, {
            kind: 'world', title: '近似也要算清楚',
            text: `GPS 卫星上的原子钟，每天要扣除约 $38$ 微秒的相对论效应，否则定位误差每天会累积约 $10$ 公里。工程师计算这类修正时，用的也正是"只保留展开的前一两项"。\n\n泰勒展开在这里还有一种用法：不是用简单的去近似复杂的，而是从更深的理论里，**认出**旧的理论。`,
          });

          const CMS = 299792458;
          const OBJ = [
            { name: '步行', v: 1.4 }, { name: '汽车', v: 33 }, { name: '子弹', v: 900 }, { name: '近地卫星', v: 7800 },
            { name: '地球公转', v: 29800 }, { name: '帕克探测器', v: 1.9e5 }, { name: '显像管电子', K: 25 / 511 }, { name: 'LHC 质子', K: 6800 / 0.938272 - 1 },
          ];
          const Kof = o => { if (o.K != null) return o.K; const b = o.v / CMS, s = Math.sqrt(1 - b * b); return b * b / (s * (1 + s)); };
          /** 以 K = (γ−1)，即动能 / mc² 为自变量，避免小速度时的相消误差 */
          const S = lk => {
            const K = Math.pow(10, lk), g = 1 + K, q = K / g, b2 = K * (K + 2) / (g * g), beta = Math.sqrt(b2);
            return { K, beta, om: 1 / (g * g) / (1 + beta), e1: q * (1.5 - q / 2), e2: q * q * (2.5 - 1.875 * q + 0.375 * q * q) };
          };
          const XR = [-18, 4.3];
          let lk = Math.log10(Kof(OBJ[1]));

          const F = W.figure(fig, { title: '牛顿差了多少' });
          const ep = new Plot(F.body, {
            xmin: XR[0], xmax: XR[1], ymin: -37, ymax: 2, height: 210, axes: false, xstep: 2, ystep: 5,
            draw(q) {
              const c = C();
              for (let e = 0; e >= -35; e -= 5) q.labelPx(pow10(e), 6, q.Y(e), { size: 11, color: c.muted, num: true, bg: true });
              q.fn(L => Math.log10(S(L).e2), { color: c.violet, width: 2, dash: [6, 4] });
              q.fn(L => Math.log10(S(L).e1), { color: c.accent, width: 2.4 });
              q.vline(lk, { color: Theme.a('blue', .55) });
              const s = S(lk);
              q.dot(lk, Math.log10(s.e1), { color: c.accent, r: 5 });
              q.dot(lk, Math.log10(s.e2), { color: c.violet, r: 4.5 });
              q.labelPx('相对误差', 44, 13, { size: 11.5, color: c.muted, bg: true });
              q.labelPx('只用 ½mv²', 44, 31, { size: 12, color: c.accent, bg: true });
              q.labelPx('再加上第二项', 44, 49, { size: 12, color: c.violet, bg: true });
            },
          });
          const ruler = new Plot(F.body, {
            xmin: XR[0], xmax: XR[1], ymin: -1, ymax: 1, height: 74, grid: false, axes: false, cursor: 'pointer',
            draw(q) {
              const c = C();
              q.seg(XR[0], 0.35, XR[1], 0.35, { color: c.axis, width: 1.4 });
              OBJ.forEach((o, i) => {
                const L = Math.log10(Kof(o));
                q.seg(L, 0.2, L, 0.5, { color: c.ink2, width: 1.2 });
                const edge = L > XR[1] - 1.4;
                q.label(o.name, L, i % 2 ? -0.55 : -0.05, { align: edge ? 'right' : 'center', dx: edge ? 6 : 0, size: 11, color: c.ink2 });
              });
              q.labelPx('慢', 6, q.Y(0.35) - 10, { size: 11, color: c.muted });
              q.labelPx('快', q.W - 6, q.Y(0.35) - 10, { size: 11, color: c.muted, align: 'right' });
            },
          });
          const setLk = v => { lk = U.clamp(v, XR[0] + 0.3, XR[1] - 0.1); sl.value = lk; update(); };
          ruler.handle({ get: () => [lk, 0.35], set: v => setLk(v), color: 'blue' });
          ruler.pointer({ down: v => { let best = null, bd = 0.45; OBJ.forEach(o => { const d = Math.abs(Math.log10(Kof(o)) - v); if (d < bd) { bd = d; best = o; } }); setLk(best ? Math.log10(Kof(best)) : v); } });
          const kp = new Plot(F.body, {
            xmin: -0.04, xmax: 1.04, ymin: -0.15, ymax: 2.3, height: 150, xlabel: 'v/c', ylabel: '',
            draw(q) {
              const c = C();
              q.fn(b => (b < 0.9995 ? 1 / Math.sqrt(1 - b * b) - 1 : NaN), { color: c.blue, width: 2.6, from: 0, to: 0.9995 });
              q.fn(b => b * b / 2 + 3 * b * b * b * b / 8, { color: c.violet, width: 1.6, dash: [6, 4], from: 0, to: 1 });
              q.fn(b => b * b / 2, { color: c.accent, width: 2, from: 0, to: 1 });
              const s = S(lk);
              if (s.K < 2.3) q.dot(s.beta, s.K, { color: c.blue, r: 4.5 });
              q.labelPx('动能 ÷ mc²', 10, 13, { size: 11.5, color: c.muted, bg: true });
              q.label('精确', 0.9, 1 / Math.sqrt(1 - 0.81) - 1, { dx: -8, align: 'right', size: 12, color: c.blue, bg: true });
              q.label('½mv²', 1, 0.5, { dx: -4, dy: 12, align: 'right', size: 12, color: c.accent, bg: true });
            },
          });
          const sl = W.slider({ label: '速度（对数刻度）', min: XR[0] + 0.3, max: XR[1] - 0.1, step: 0.01, value: lk, fmt: v => { const s = S(v); return s.beta < 0.999 ? sci(s.beta, 2) + ' c' : '≈ c'; }, onInput: v => { lk = v; update(); } });
          F.controls.append(sl);

          const ro = W.readouts(fig);
          const rv = W.readout('速度 $v$', { parent: ro });
          const rb = W.readout('$v/c$', { parent: ro, color: 'blue' });
          const rk = W.readout('精确动能 $\\div\\,mc^2$', { parent: ro });
          const r1 = W.readout('$\\frac12mv^2$ 的误差', { parent: ro, color: 'accent' });
          const r2 = W.readout('加上第二项后', { parent: ro, color: 'violet' });
          function update() {
            const s = S(lk), v = s.beta * CMS;
            rv.set(v < 1e3 ? U.sig(v, 3) + ' m/s' : v < 1e8 ? U.sig(v / 1e3, 3) + ' km/s' : U.sig(v / 1e3, 6) + ' km/s');
            rb.set(s.beta < 0.999 ? sci(s.beta, 3) : '1 − ' + sci(s.om, 2));
            rk.set(sci(s.K, 3));
            r1.set(sci(s.e1 * 100, 2) + '%');
            r2.set(sci(s.e2 * 100, 2) + '%');
            ep.request(); ruler.request(); kp.request();
          }
          update();
        },
      },

      /* ================= 6 探索：逐位点亮 ================= */
      {
        id: 'light', kind: 'play', title: '逐位点亮',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `泰勒展开不只是画图的工具，它还是**计算**的工具。计算器里的 $\\e$、$\\sin$、$\\cos$，本质上就是这样一项一项加出来的。`,
            `选一个要计算的数，按"**加一项**"。已经算对的数字会被点亮，看看每加一项能多算对几位。`,
          ]);
          W.callout(text, {
            kind: 'think', title: '快与慢',
            text: `算 $\\e$ 时，第 $k$ 项是 $\\frac{1}{k!}$，它缩小得飞快，没几项就准确了。\n\n可试试 $\\ln 2=1-\\frac12+\\frac13-\\frac14+\\cdots$：它的项只是像 $\\frac1k$ 那样慢慢变小——加一百项，也只对两三位。级数也有快慢之分。`,
          });

          const TG = {
            e: { label: '$\\e$', value: Math.E, series: '\\e=1+1+\\frac{1}{2!}+\\frac{1}{3!}+\\cdots', term: k => 1 / fact(k), tex: k => (k === 0 ? '1' : `\\frac{1}{${k}!}`) },
            sin: { label: '$\\sin 0.5$', value: Math.sin(0.5), series: '\\sin 0.5=0.5-\\frac{0.5^3}{3!}+\\frac{0.5^5}{5!}-\\cdots', term: j => (j % 2 ? -1 : 1) * Math.pow(0.5, 2 * j + 1) / fact(2 * j + 1), tex: j => (j % 2 ? '-' : '') + (j === 0 ? '0.5' : `\\frac{0.5^{${2 * j + 1}}}{${2 * j + 1}!}`) },
            cos: { label: '$\\cos 1$', value: Math.cos(1), series: '\\cos 1=1-\\frac{1}{2!}+\\frac{1}{4!}-\\cdots', term: j => (j % 2 ? -1 : 1) / fact(2 * j), tex: j => (j % 2 ? '-' : '') + (j === 0 ? '1' : `\\frac{1}{${2 * j}!}`) },
            ln2: { label: '$\\ln 2$', value: Math.LN2, series: '\\ln 2=1-\\frac12+\\frac13-\\frac14+\\cdots', term: k => (k % 2 ? -1 : 1) / (k + 1), tex: k => (k % 2 ? '-' : '') + (k === 0 ? '1' : `\\frac{1}{${k + 1}}`), slow: true },
          };
          const DEC = 12;
          let tk = 'e', count = 0, sum = 0;
          const terms = [], hist = [];

          const F = W.figure(fig, { title: '点亮数字' });
          const sHead = el('div', { style: { padding: '14px 16px 0', textAlign: 'center' } });
          const dLabel = el('div', { class: 'digits-label' });
          const digits = el('div', { class: 'digits' });
          const truth = el('div', { class: 'digits-label', style: { paddingTop: '2px', paddingBottom: '10px' } });
          F.body.append(sHead, dLabel, digits, truth);

          // 误差的数量级：每加一项，误差缩小多少（纵轴是 10 的几次方）
          const beam = new Plot(F.body, {
            xmin: -1.6, xmax: 20.6, ymin: -17.5, ymax: 1.5, grid: false, axes: false, height: 160,
            draw(p) {
              const c = C();
              const from = Math.max(0, hist.length - 20);
              for (const e of [0, -5, -10, -15]) {
                p.seg(-0.6, e, 20.4, e, { color: c.grid, width: 1, glow: false });
                p.label('10' + (e ? '⁻' + String(-e).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('') : '⁰'), -0.9, e, { align: 'right', size: 11, num: true, color: c.muted });
              }
              p.seg(-0.6, -10, 20.4, -10, { color: c.accent, width: 1.2, dash: [5, 4] });
              p.label('计算器的要求', 20.4, -10, { dy: -9, align: 'right', size: 11, color: c.accent });
              hist.slice(from).forEach((s, i) => {
                const err = Math.abs(s - TG[tk].value);
                const y = err > 0 ? Math.max(-16.5, Math.log10(err)) : -16.5;
                const ok = err < 1e-10;
                p.rect(i + 0.15, -16.5, 0.7, y + 16.5, { fill: Theme.a(ok ? 'green' : 'gold', .45), color: ok ? c.green : c.gold, width: 1, glow: false });
              });
              if (hist.length) p.labelPx('第 ' + (from + 1) + '–' + hist.length + ' 项加完之后的误差', p.W - 10, 12, { align: 'right', size: 11, color: c.muted });
            },
          });

          const seg = W.seg(Object.keys(TG).map(k => ({ label: TG[k].label, value: k })), { value: tk, onChange: v => { tk = v; reset(); } });
          const add1 = W.btn('加一项', () => add(1), { kind: 'primary', small: true, icon: 'step' });
          const add10 = W.btn('加十项', () => add(10), { small: true });
          const rst = W.btn('重来', () => reset(), { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, add1, add10, rst);
          const ro = W.readouts(fig);
          const rc = W.readout('已加项数', { parent: ro });
          const rd = W.readout('点亮的小数位', { parent: ro, color: 'gold' });
          const tbl = W.table(fig, ['项', '这一项', '部分和']);

          function lit() {
            const T = TG[tk];
            const a = sum.toFixed(DEC), b = T.value.toFixed(DEC);
            let i = 0;
            while (i < a.length && a[i] === b[i]) i++;
            const dot = b.indexOf('.');
            const dec = count === 0 ? 0 : Math.max(0, i - dot - 1);
            return { html: '<span class="ok">' + (count ? a.slice(0, i) : '') + '</span><span class="no">' + (count ? a.slice(i) : a) + '</span>', dec };
          }
          function add(m) {
            const T = TG[tk];
            const lim = T.slow ? 2000 : 20;
            for (let j = 0; j < m && count < lim; j++) {
              const v = T.term(count);
              sum += v;
              hist.push(sum);
              terms.push([count + 1, U.tex(T.tex(count)) + ' <span class="muted">= ' + U.sig(v, 6) + '</span>', sum.toFixed(DEC)]);
              count++;
            }
            if (count >= lim) ctx.toast(T.slow ? '加了两千项……它还在慢慢爬。' : '已经加到双精度的极限了。');
            show();
          }
          function reset() { count = 0; sum = 0; terms.length = 0; hist.length = 0; show(); }
          function show() {
            const T = TG[tk];
            sHead.innerHTML = U.tex(T.series, true);
            dLabel.textContent = '部分和';
            const L = lit();
            digits.innerHTML = L.html;
            truth.innerHTML = '真值　<span style="font-family:var(--mono)">' + T.value.toFixed(DEC) + '…</span>';
            rc.set(String(count));
            rd.set(String(L.dec));
            beam.request();
            tbl.rows(terms.slice(-6), Math.min(terms.length, 6) - 1);
            add10.style.display = T.slow ? '' : 'none';
          }
          reset();
        },
      },

      /* ================= 趣题：算出 π ================= */
      {
        id: 'pirace', kind: 'puzzle', title: '算出 π：一场赛跑',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: "终极问题 · 还差一个 π", text: "把 $37^\\circ$ 换成弧度，要乘 $\\frac{\\pi}{180}$。可 $\\pi$ 本身就不是加减乘除能直接给出的数。第六章求出的 $(\\arctan x)'=\\frac{1}{1+x^2}$，指出了一条路。" });
          U.paras(text, [
            `正切的反函数 $\\arctan x$（若 $\\tan\\theta=x$，则 $\\theta=\\arctan x$）也有泰勒展开，在 $|x|\\le1$ 时成立：$$\\arctan x=x-\\frac{x^3}{3}+\\frac{x^5}{5}-\\frac{x^7}{7}+\\cdots$$`,
            `两位选手都用它来算 $\\pi$。**莱布尼茨**直接代入 $x=1$（因为 $\\tan45^\\circ=1$，即 $\\arctan1=\\frac\\pi4$）：$$\\frac\\pi4=1-\\frac13+\\frac15-\\frac17+\\cdots$$`,
            `**梅钦**先用一个巧妙的恒等式绕了个弯：$$\\frac\\pi4=4\\arctan\\frac15-\\arctan\\frac1{239}$$ 再把 $x=\\frac15$ 和 $x=\\frac1{239}$ 分别代进级数。`,
          ]);
          W.quiz(text, {
            q: '每一轮，两人各给自己的级数加一项。谁先算对 $\\pi$ 的 10 位小数？',
            options: ['莱布尼茨：他的式子最简单', '梅钦', '两人差不多同时', '谁也到不了：级数只能无限逼近'],
            answer: 1,
            explain: '梅钦遥遥领先。按右边的"**开跑**"，看看差距有多悬殊。',
            wrongExplain: '是梅钦，而且领先得惊人。按右边的"**开跑**"看看。',
          });
          W.reveal(text, {
            label: '揭晓：为什么差这么多',
            text: [
              `莱布尼茨的第 $k$ 项是 $\\frac{1}{2k-1}$，缩小得极慢：加了 $n$ 项之后，算出的 $\\pi$ 误差大约是 $\\frac1n$。要对 $10$ 位小数，得加上**上百亿**项——每秒加一项，要加好几百年。`,
              `梅钦的 $\\arctan\\frac15$ 每多一项，就多乘一个 $\\frac1{25}$，每轮多对约 $${U.fmt(Math.log10(25), 1)}$ 位；$\\arctan\\frac1{239}$ 的项更是每次缩小 $${239 * 239}$ 倍。`,
              `1706 年，梅钦用这个公式手算出了 $\\pi$ 的 $100$ 位小数。直到计算机时代，人们还在用这类"梅钦式公式"刷新纪录。（莱布尼茨的级数，印度的马德哈瓦在 14 世纪就已经知道了。）`,
            ],
          });
          W.callout(text, {
            kind: 'note', title: '梅钦公式从哪里来',
            text: `设 $\\tan\\alpha=\\frac15$。用正切的二倍角公式算两次：$\\tan2\\alpha=\\frac{5}{12}$，$\\tan4\\alpha=\\frac{120}{119}$——比 $1$ 只大一点点，所以 $4\\alpha$ 只比 $45^\\circ$ 多一点点。再用差角公式：$$\\tan\\left(4\\alpha-\\tfrac\\pi4\\right)=\\frac{\\frac{120}{119}-1}{1+\\frac{120}{119}}=\\frac1{239}.$$`,
          });
          const msg = el('div');
          text.appendChild(msg);

          const PI = Math.PI.toFixed(15), GOAL = 10, MMAX = 14;
          const atanS = (x, n) => { let s = 0; for (let k = n - 1; k >= 0; k--) s += (k % 2 ? -1 : 1) * Math.pow(x, 2 * k + 1) / (2 * k + 1); return s; };
          /** 莱布尼茨部分和：两两配对、从小到大累加，减少舍入误差 */
          const leib = n => { let s = 0; if (n % 2) s += 1 / (2 * n - 1); for (let j = Math.floor(n / 2) - 1; j >= 0; j--) s += 2 / ((4 * j + 1) * (4 * j + 3)); return 4 * s; };
          const machin = n => 4 * (4 * atanS(0.2, n) - atanS(1 / 239, n));
          let nL = 0, nM = 0, vL = 0, vM = 0, posL = 0, posM = 0, auto = null, won = false, weird = false;
          const gap = v => U.clamp(-Math.log10(Math.abs(v - Math.PI) || 1e-17), 0, 15);
          function lit(v, n) {
            if (!n) return { html: '<span class="no">—</span>', dec: 0, run: 0 };
            const s = v.toFixed(15), ok = [...s].map((ch, i) => ch === PI[i]);
            let pre = 0;
            while (pre < s.length && ok[pre]) pre++;
            const cls = ok.map((o, i) => (i < pre ? 'ok' : 'no'));
            let run = 0;
            for (let i = pre; i < s.length;) {
              if (!ok[i]) { i++; continue; }
              let j = i; while (j < s.length && ok[j]) j++;
              if (j - i >= 3) { for (let k = i; k < j; k++) cls[k] = 're'; run = Math.max(run, j - i); }
              i = j;
            }
            return { html: [...s].map((ch, i) => '<span class="' + cls[i] + '">' + ch + '</span>').join(''), dec: Math.max(0, pre - 2), run };
          }

          const F = W.figure(fig, { title: '赛道：算对的小数位' });
          const LANE = { M: 1.55, L: 0.55 };
          const rp = new Plot(F.body, {
            xmin: -0.5, xmax: 15.7, ymin: -0.5, ymax: 2.2, grid: false, axes: false, height: 134,
            draw(q) {
              const c = C();
              q.rect(0, 0.08, 15, 1.95, { fill: Theme.a('ink2', .035) });
              q.seg(0, 1.05, 15, 1.05, { color: Theme.a('ink2', .2), width: 1, dash: [3, 4] });
              for (let k = 0; k <= 15; k++) {
                q.seg(k, 0.08, k, 0.18, { color: c.axis, width: 1 });
                if (k % 5 === 0) q.label(String(k), k, -0.08, { align: 'center', size: 11, color: c.muted, num: true });
              }
              q.seg(GOAL, 0.08, GOAL, 2.03, { color: c.gold, width: 2, dash: [5, 3] });
              q.label('终点 · 10 位', GOAL, 2.03, { dy: 8, dx: 4, size: 11, color: c.gold, bg: true });
              q.label('梅钦', 0.15, LANE.M + 0.3, { size: 12, color: c.accent });
              q.label('莱布尼茨', 0.15, LANE.L + 0.3, { size: 12, color: c.blue });
              q.seg(0, LANE.M, posM, LANE.M, { color: Theme.a('accent', .35), width: 3 });
              q.seg(0, LANE.L, posL, LANE.L, { color: Theme.a('blue', .35), width: 3 });
              q.dot(posM, LANE.M, { color: c.accent, r: 7 });
              q.dot(posL, LANE.L, { color: c.blue, r: 7 });
            },
          });
          rp.animate(dt => {
            const k = Math.min(1, dt * 6);
            posM += ((nM ? gap(vM) : 0) - posM) * k;
            posL += ((nL ? gap(vL) : 0) - posL) * k;
          });
          const rowM = el('div', { class: 'race-row' }), dM = el('div', { class: 'digits small-d' });
          const rowL = el('div', { class: 'race-row' }), dL = el('div', { class: 'digits small-d' });
          const truth = el('div', { class: 'digits-label', style: { paddingBottom: '12px' } });
          F.body.append(rowM, dM, rowL, dL, truth);

          function stopAuto() { if (auto) { auto.stop(); auto = null; } play.playing = false; }
          const play = W.playBtn(on => {
            if (!on) { stopAuto(); return; }
            if (won) reset();
            let acc = 0.6;
            auto = U.loop(dt => {
              acc += dt;
              if (acc > 0.7) { acc = 0; round(); }
              if (won || nM >= MMAX) { play.playing = false; auto = null; return false; }
            });
          }, { small: true, label: '开跑' });
          const one = W.btn('加一轮', () => { stopAuto(); round(); }, { small: true, kind: 'primary', icon: 'step' });
          const rst = W.btn('重来', () => { stopAuto(); reset(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          const more = el('div', { class: 'btn-row' },
            el('span', { class: 'small muted', text: '让莱布尼茨单独再跑：' }),
            W.btn('+1000 项', () => { stopAuto(); nL += 1000; update(); }, { small: true }),
            W.btn('+100 万项', () => { stopAuto(); nL += 1e6; update(); }, { small: true }),
            W.btn('跳到第 50 万项', () => { stopAuto(); nL = 500000; update(); }, { small: true }));
          F.controls.append(play, one, rst, more);

          const ro = W.readouts(fig);
          const rR = W.readout('梅钦已加', { parent: ro, color: 'accent' });
          const rL = W.readout('莱布尼茨已加', { parent: ro, color: 'blue' });

          function round() { if (nM < MMAX) nM++; nL++; update(); }
          function reset() { nL = 0; nM = 0; won = false; weird = false; msg.innerHTML = ''; update(); }
          function update() {
            vL = nL ? leib(nL) : 0; vM = nM ? machin(nM) : 0;
            const A = lit(vM, nM), B = lit(vL, nL);
            rowM.innerHTML = '<span><b>梅钦</b>　每个 arctan 各取 ' + nM + ' 项</span><span>对了 <b>' + A.dec + '</b> 位</span>';
            rowL.innerHTML = '<span><b>莱布尼茨</b>　' + nL.toLocaleString('zh-CN') + ' 项</span><span>对了 <b>' + B.dec + '</b> 位</span>';
            dM.innerHTML = A.html; dL.innerHTML = B.html;
            truth.innerHTML = '真值　<span style="font-family:var(--mono)">π = ' + PI + '…</span>';
            rR.set(nM + ' 项 · ' + A.dec + ' 位');
            rL.set(nL.toLocaleString('zh-CN') + ' 项 · ' + B.dec + ' 位');
            if (!won && A.dec >= GOAL) {
              won = true;
              W.callout(msg, { kind: 'good', title: '梅钦冲线', text: `梅钦只用了 **${nM}** 轮，就算对了 ${A.dec} 位小数。同一时刻，莱布尼茨加了 ${nL} 项，只对了 ${B.dec} 位。` });
            }
            if (!weird && nL >= 100000 && B.run >= 5) {
              weird = true;
              W.callout(msg, {
                kind: 'think', title: '怪事：错了一位，后面又对上了',
                text: `看莱布尼茨的数字：错掉的只有一两位，后面<span class="hl-violet">紫色</span>的一长串，竟然又和 $\\pi$ 对上了！\n\n这不是巧合：加 $N$ 项时，误差几乎恰好是 $\\frac1N$。$N=500000$ 时它就是 $0.000002$——一个很"整齐"的数，所以只有一位被碰歪。`,
              });
            }
            rp.request();
          }
          update();
        },
      },

      /* ================= 高观点：欧拉公式 ================= */
      {
        id: 'euler', kind: 'deep', title: '欧拉公式：$\\e^{i\\pi}+1=0$',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `第五章预告过一件事：在单位圆上，导数把位置**旋转了 $90^\\circ$**；如果把"乘以 $i$"理解为"转 $90^\\circ$"，单位圆上的运动就是 $\\e^{i\\theta}$。现在，泰勒级数能把它真正算出来。`,
            `$i$ 是一个平方等于 $-1$ 的数：$i^2=-1$。在平面上，"乘以 $i$"恰好是**逆时针转 $90^\\circ$**。于是 $i$ 的幂四个一循环：`,
          ]);
          const tx = s => U.tex(s);
          text.appendChild(el('div', { class: 'ipow', html: ['1', 'i', '-1', '-i', '1'].map(s => '<span>' + tx(s) + '</span>').join('<i>× i →</i>') }));
          U.paras(text, [
            `大胆一点，把 $x=i\\theta$ 代进 $\\e^x$ 的展开：$$\\e^{i\\theta}=1+i\\theta+\\frac{(i\\theta)^2}{2!}+\\frac{(i\\theta)^3}{3!}+\\frac{(i\\theta)^4}{4!}+\\cdots$$`,
            `在平面上，每一项都比上一项**多转 $90^\\circ$**，长度是 $\\frac{\\theta^k}{k!}$。右图把这些项首尾相接，画成一条螺旋折线：<span class="hl-blue">蓝色</span>的项是实数（左右走），<span class="hl-green">绿色</span>的项带着 $i$（上下走）。`,
            `把实数项和带 $i$ 的项分别收拢，恰好是两位老朋友：$$\\begin{aligned}\\e^{i\\theta}&=\\Big(1-\\tfrac{\\theta^2}{2!}+\\tfrac{\\theta^4}{4!}-\\cdots\\Big)\\\\&\\quad+i\\Big(\\theta-\\tfrac{\\theta^3}{3!}+\\tfrac{\\theta^5}{5!}-\\cdots\\Big)\\end{aligned}$$`,
          ]);
          W.keybox(text, { title: '欧拉公式', tex: '\\e^{i\\theta}=\\cos\\theta+i\\sin\\theta', note: '折线的终点，恰好落在单位圆上角度为 $\\theta$ 的那一点。' });
          U.paras(text, [`把 $\\theta$ 调到 $\\pi$（半圈）：螺旋先荡出去一大圈，最后停在 $-1$。$$\\e^{i\\pi}+1=0$$ 自然常数 $\\e$、虚数单位 $i$、圆周率 $\\pi$，还有 $1$ 和 $0$，被一个等式连在了一起。它常被称为数学中最美的公式。`]);
          W.callout(text, {
            kind: 'deep', title: '高观点',
            text: `严格地说，"$\\e$ 的虚数次方"本来没有意义，数学家正是用这条级数来**定义**它的。这样定义出来的 $\\e^{i\\theta}$ 依然满足 $(\\e^{i\\theta})'=i\\,\\e^{i\\theta}$：速度总是位置转 $90^\\circ$——第五章的那个发现，原来就是它。\n\n电气工程师用它计算交流电，量子力学的波函数也离不开它。`,
          });

          let th = Math.PI, n = 14, shown = 14, anim = null, mode = 'all', touched = false;
          function sums(m) {
            const pts = [[0, 0]];
            let re = 0, im = 0, t = 1;
            for (let k = 0; k < m; k++) {
              const d = k % 4;
              re += [1, 0, -1, 0][d] * t; im += [0, 1, 0, -1][d] * t;
              pts.push([re, im]);
              t *= th / (k + 1);
            }
            return pts;
          }
          const F = W.figure(fig, { title: '复平面上的螺旋' });
          const p = new Plot(F.body, {
            xmin: -4.5, xmax: 1.6, ymin: -2.5, ymax: 3.5, equal: true, height: 330, xlabel: '实', ylabel: '虚',
            draw(p) {
              const c = C(), pts = sums(n);
              p.circle(0, 0, 1, { color: Theme.a('ink2', .55), width: 1.3 });
              const cx = Math.cos(th), cy = Math.sin(th);
              p.seg(0, 0, cx, cy, { color: Theme.a('gold', .8), width: 1.4 });
              if (th > 0.02) p.arc(0, 0, 0.3, 0, th, { color: c.gold, width: 1.4 });
              const full = Math.min(n, Math.floor(shown)), frac = shown - Math.floor(shown);
              const segm = (a, b, k) => {
                const col = k % 2 ? c.green : c.blue;
                const len = Math.hypot(p.sx(b[0] - a[0]), p.sy(b[1] - a[1]));
                if (len > 18) p.arrow(a[0], a[1], b[0], b[1], { color: col, width: 2.2, head: 8 });
                else p.seg(a[0], a[1], b[0], b[1], { color: col, width: 2.2 });
              };
              for (let k = 0; k < full; k++) segm(pts[k], pts[k + 1], k);
              let end = pts[full];
              if (full < n && frac > 0) {
                const a = pts[full], b = pts[full + 1];
                end = [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
                segm(a, end, full);
              }
              p.dot(cx, cy, { color: c.gold, r: 6, halo: true });
              p.label('(cos θ, sin θ)', cx, cy, { dx: cx >= 0 ? 12 : -12, dy: cy >= 0 ? -14 : 14, align: cx >= 0 ? 'left' : 'right', size: 12, color: c.gold, bg: true });
              p.dot(end[0], end[1], { color: c.accent, r: 4.5 });
            },
          });
          function fit() {
            if (mode === 'circle') { p.setView(-1.6, 1.6, -1.45, 1.45); return; }
            let x0 = -1.2, x1 = 1.2, y0 = -1.2, y1 = 1.2;
            sums(n).forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
            const px = (x1 - x0) * 0.08, py = (y1 - y0) * 0.08;
            p.setView(x0 - px, x1 + px, y0 - py, y1 + py);
          }
          const sT = W.slider({ label: '$\\theta$', min: 0, max: 2 * Math.PI, step: 0.001, value: th, fmt: v => U.fmt(v, 3, { fixed: true }) + (Math.abs(v - Math.PI) < 6e-4 ? ' = π' : ''), onInput: v => { th = v; touched = true; fit(); update(); } });
          const sN = W.slider({ label: '项数', min: 0, max: 30, step: 1, value: n, fmt: v => String(v), color: 'blue', onInput: v => { if (anim) { anim.stop(); anim = null; } n = v; shown = n; touched = true; fit(); update(); } });
          const piBtn = W.btn('θ = π', () => { th = Math.PI; sT.value = th; touched = true; fit(); update(); }, { small: true });
          const playB = W.btn('逐项相加', () => {
            if (anim) anim.stop();
            shown = 0; touched = true;
            anim = U.loop(dt => { shown = Math.min(n, shown + dt * 1.8); update(); if (shown >= n) { anim = null; return false; } });
          }, { small: true, kind: 'primary', icon: 'playbtn' });
          const vseg = W.seg([{ label: '全景', value: 'all' }, { label: '放大单位圆', value: 'circle' }], { value: mode, onChange: v => { mode = v; fit(); p.request(); } });
          F.controls.append(sT, sN, piBtn, playB, vseg);

          const ro = W.readouts(fig);
          const rS = W.readout('部分和', { parent: ro, color: 'accent' });
          const rE = W.readout('$\\cos\\theta+i\\sin\\theta$', { parent: ro, color: 'gold' });
          const rD = W.readout('两者相距', { parent: ro });
          const cfmt = (a, b) => U.fmt(a, 4, { fixed: true }) + (b < 0 ? ' − ' : ' + ') + U.fmt(Math.abs(b), 4, { fixed: true }) + 'i';
          function update() {
            const pts = sums(n), S = pts[Math.min(n, Math.floor(shown))];
            const ex = Math.cos(th), ey = Math.sin(th), d = Math.hypot(S[0] - ex, S[1] - ey);
            rS.set(cfmt(S[0], S[1]));
            rE.set(cfmt(ex, ey));
            rD.set(sci(d, 3));
            if (touched && shown >= n && Math.abs(th - Math.PI) < 1e-3 && Math.hypot(S[0] + 1, S[1]) < 0.01) ctx.award('y-euler');
            p.request();
          }
          fit();
          update();
        },
      },

      /* ================= 高观点：泰勒级数也会失灵 ================= */
      {
        id: 'fooled', kind: 'deep', title: '泰勒级数也会失灵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const sciTex = x => { const e = Math.floor(Math.log10(x)); return U.fmt(x / Math.pow(10, e), 1, { fixed: true }) + '\\times10^{' + e + '}'; };
          U.paras(text, [
            `这一章说："知道一点处的全部导数，就能画出整条曲线。"在合上这本书之前，我们得诚实一点——**泰勒级数也有失灵的时候**。`,
            `**骗局一：太平的函数。** 看 $f(x)=\\e^{-1/x^2}$（规定 $f(0)=0$）。它处处光滑，可在 $x=0$ 处，**每一阶导数都等于 $0$**。`,
            `于是无论加多少项，算出的泰勒多项式都是 $0$——一条平线。可函数明明不是 $0$：$f(1)=\\e^{-1}\\approx${U.fmt(Math.exp(-1), 3)}$。`,
            `它在 $0$ 附近平得超乎想象：$f(0.1)=\\e^{-100}\\approx${sciTex(Math.exp(-100))}$。右边下图用对数刻度画它：比起任何 $x^n$，它都更快地贴向 $0$。`,
            `**骗局二：看不见的墙。** 切换到 (b)。$g(x)=\\dfrac{1}{1+x^2}$ 像一座平缓的小山，处处光滑，实数轴上找不到任何"墙"。它的泰勒级数是 $$1-x^2+x^4-x^6+\\cdots$$ 可一到 $|x|>1$，项越加越离谱——发散了！`,
            `原因藏在**复数**里：$1+x^2=0$ 在 $x=\\pm i$ 处成立，$g$ 在那里"爆炸"。泰勒级数能照亮的范围是一个**圆盘**，半径等于到最近的"爆炸点"的距离。从 $0$ 到 $\\pm i$，距离恰好是 $1$。`,
            `把展开点搬到别处（拖动金色圆点 $a$），照亮的范围随之改变：半径变成 $\\sqrt{1+a^2}$，圆盘的边缘总是刚好碰到 $\\pm i$。`,
          ]);
          W.keybox(text, {
            title: '解析函数',
            tex: 'f(x)=\\sum_{k=0}^{\\infty}\\frac{f^{(k)}(a)}{k!}(x-a)^k\\quad(x\\ \\text{在}\\ a\\ \\text{附近})',
            note: '在每一点附近都能被自己的泰勒级数还原的函数，叫作**解析函数**。多项式、$\\e^x$、$\\sin x$、$\\cos x$、$\\frac{1}{1+x^2}$ 都是；$\\e^{-1/x^2}$ 在 $0$ 处不是。',
          });
          W.callout(text, {
            kind: 'deep', title: '诚实的结论',
            text: `所以"一瞬之中，藏着整条曲线"，严格地说，只对**解析函数**成立——而且只在它的收敛圆盘里。\n\n幸运的是，物理和工程里遇到的函数，绝大多数都是解析的。离展开点太远、算不准的地方，就把展开点搬过去。`,
          });

          let panel = 'a', xa = 0.8, nA = 20, a = 0, nB = 10, xb = 1.4, cs = [];
          const fa = t => (t === 0 ? 0 : Math.exp(-1 / (t * t)));
          const gb = t => 1 / (1 + t * t);
          const rad = () => Math.hypot(a, 1);
          function coefs() { const r = rad(), ph = Math.atan2(1, -a); cs = []; for (let k = 0; k <= nB; k++) cs.push(Math.pow(r, -(k + 1)) * Math.sin((k + 1) * ph)); }
          const Tb = t => { let s = 0, u = 1; const d = t - a; for (let k = 0; k <= nB; k++) { s += cs[k] * u; u *= d; } return s; };
          function cross(n) {
            if (n <= 2 * Math.E) return null;
            const h = x => 1 / (x * x) + n * Math.log(x);
            let lo = 1e-3, hi = Math.sqrt(2 / n);
            for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (h(m) > 0) lo = m; else hi = m; }
            return (lo + hi) / 2;
          }
          coefs();

          const F = W.figure(fig, { title: '泰勒级数看不到的东西' });
          const boxA = el('div'), boxB = el('div', { hidden: true });
          F.body.append(boxA, boxB);
          const pa = new Plot(boxA, {
            xmin: -3, xmax: 3, ymin: -0.25, ymax: 1.15, height: 210,
            draw(p) {
              const c = C();
              p.hline(1, { color: Theme.a('ink2', .25) });
              p.seg(p.v.xmin, 0, p.v.xmax, 0, { color: c.accent, width: 2.6 });
              p.fn(fa, { color: c.blue, width: 3 });
              p.seg(xa, 0, xa, fa(xa), { color: c.violet, width: 2.4 });
              p.dot(0, 0, { color: c.ink, r: 4.5 });
              p.label('展开点', 0, 0, { dy: 18, align: 'center', size: 11.5, color: c.ink2, bg: true });
              p.labelPx('泰勒多项式：永远是 0', p.W - 10, p.Y(0) - 13, { align: 'right', size: 12, color: c.accent, bg: true });
              p.labelPx('f(x) = e^(−1/x²)', 10, 14, { size: 12.5, color: c.blue, bg: true });
            },
          });
          pa.handle({ get: () => [xa, fa(xa)], set: x => { xa = U.clamp(x, -2.9, 2.9); if (Math.abs(xa) < 0.03) xa = 0.03 * (xa < 0 ? -1 : 1); update(); }, color: 'violet' });
          const pl = new Plot(boxA, {
            xmin: -0.04, xmax: 1.25, ymin: -84, ymax: 6, height: 160, xlabel: 'x', ylabel: '', ystep: 20,
            yfmt: v => (v ? pow10(v) : '1'),
            draw(q) {
              const c = C(), xc = cross(nA);
              if (xc) {
                q.rect(0, q.v.ymin - 5, xc, q.v.ymax - q.v.ymin + 10, { fill: Theme.a('blue', .07) });
                q.vline(xc, { color: Theme.a('blue', .5) });
              }
              q.fn(t => nA * Math.log10(t), { color: c.violet, width: 2, dash: [6, 4], from: 0.001 });
              q.fn(t => -1 / (t * t * Math.LN10), { color: c.blue, width: 2.6, from: 0.03 });
              q.labelPx(xc ? '蓝区（x < ' + U.fmt(xc, 3) + '）里：f(x) < xⁿ' : '这里处处有 f(x) < xⁿ', q.W - 10, q.H - 30, { align: 'right', size: 11.5, color: c.blue, bg: true });
              q.labelPx('对数刻度　虚线：xⁿ，n = ' + nA, q.W - 10, q.H - 52, { align: 'right', size: 11.5, color: c.violet, bg: true });
            },
          });

          const pb = new Plot(boxB, {
            xmin: -3.4, xmax: 3.4, ymin: -1.1, ymax: 1.9, height: 210,
            draw(p) {
              const c = C(), r = rad();
              p.rect(a - r, p.v.ymin - 1, 2 * r, p.v.ymax - p.v.ymin + 2, { fill: Theme.a('green', .08) });
              p.vline(a - r, { color: Theme.a('green', .6) }); p.vline(a + r, { color: Theme.a('green', .6) });
              p.fn(gb, { color: c.blue, width: 3 });
              p.fn(Tb, { color: c.accent, width: 2.2 });
              const yt = Tb(xb);
              p.seg(xb, gb(xb), xb, U.clamp(yt, p.v.ymin - 1, p.v.ymax + 1), { color: c.violet, width: 2.4 });
              p.labelPx('照亮的范围', p.X(a), 14, { align: 'center', size: 12, color: c.green, bg: true });
            },
          });
          pb.handle({ get: () => [a, 0], set: x => { a = U.clamp(x, -2.4, 2.4); coefs(); update(); }, color: 'gold', label: 'a', ldy: 16 });
          pb.handle({ get: () => [xb, gb(xb)], set: x => { xb = U.clamp(x, -3.3, 3.3); update(); }, color: 'violet' });
          const pc = new Plot(boxB, {
            xmin: -3.4, xmax: 3.4, ymin: -1.7, ymax: 1.7, equal: true, height: 150, ticks: false, grid: false,
            draw(q) {
              const c = C(), r = rad();
              q.circle(a, 0, r, { fill: Theme.a('green', .1), color: c.green, width: 1.4 });
              q.seg(a - r, 0, a + r, 0, { color: c.green, width: 3 });
              for (const s of [1, -1]) {
                q.seg(-0.11, s - 0.11, 0.11, s + 0.11, { color: c.accent, width: 2.4 });
                q.seg(-0.11, s + 0.11, 0.11, s - 0.11, { color: c.accent, width: 2.4 });
                q.label(s > 0 ? 'i' : '−i', 0, s, { dx: 12, size: 14, color: c.accent, num: true, italic: true });
              }
              q.dot(a, 0, { color: c.gold, r: 5 });
              q.labelPx('复平面', 10, 13, { size: 11.5, color: c.muted });
              q.labelPx('✕ 爆炸点', q.W - 10, 13, { align: 'right', size: 11.5, color: c.accent });
            },
          });

          const seg = W.seg([{ label: '(a) 太平的函数', value: 'a' }, { label: '(b) 看不见的墙', value: 'b' }], {
            value: panel,
            onChange: v => { panel = v; boxA.hidden = v !== 'a'; boxB.hidden = v !== 'b'; sA.style.display = v === 'a' ? '' : 'none'; sB.style.display = v === 'b' ? '' : 'none'; roA.style.display = v === 'a' ? '' : 'none'; roB.style.display = v === 'b' ? '' : 'none'; [pa, pl, pb, pc].forEach(q => q.resize()); update(); },
          });
          const sA = W.slider({ label: '对比 $x^n$ 的 $n$', min: 1, max: 60, step: 1, value: nA, fmt: v => String(v), color: 'violet', onInput: v => { nA = v; update(); } });
          const sB = W.slider({ label: '最高次数 $n$', min: 0, max: 40, step: 1, value: nB, fmt: v => String(v), onInput: v => { nB = v; coefs(); update(); } });
          sB.style.display = 'none';
          F.controls.append(seg, sA, sB);

          const roA = W.readouts(fig), roB = W.readouts(fig);
          roB.style.display = 'none';
          const rx = W.readout('$x$', { parent: roA, color: 'violet' });
          const rf = W.readout('$f(x)$', { parent: roA, color: 'blue' });
          const rt = W.readout('泰勒多项式', { parent: roA, color: 'accent', value: '0' });
          const ra = W.readout('展开点 $a$', { parent: roB, color: 'gold' });
          const rr = W.readout('照亮半径 $\\sqrt{1+a^2}$', { parent: roB, color: 'green' });
          const rg = W.readout('$g(x)$', { parent: roB, color: 'blue' });
          const rT = W.readout('泰勒多项式', { parent: roB, color: 'accent' });
          function update() {
            rx.set(U.fmt(xa, 3));
            rf.set(sci(fa(xa), 3));
            ra.set(U.fmt(a, 2, { fixed: true }));
            rr.set(U.fmt(rad(), 3, { fixed: true }));
            rg.set(U.fmt(gb(xb), 4) + '（x = ' + U.fmt(xb, 2) + '）');
            const yt = Tb(xb);
            rT.set(Math.abs(yt) < 1e5 ? U.fmt(yt, 4) : sci(yt, 2));
            pa.request(); pl.request(); pb.request(); pc.request();
          }
          update();
        },
      },

      /* ================= 7 试炼 ================= */
      {
        id: 'trial', kind: 'boss', title: '终章试炼', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            `终章测验：几道题，把整本书从头走一遍。`,
            `"要点亮最后一盏灯，得把这一路学到的东西都拿出来。"`,
            `**规则**：十道题，贯穿全书。你有 **三颗心**，答错一题失去一颗；心耗尽，试炼失败，可以重来。答完第五题后，有一次**补给**。最终剩下几颗心，就得几颗星。`,
          ]);
          const log = el('div');
          text.appendChild(log);

          const QS = [
            { q: '$\\lim\\limits_{x\\to3}\\dfrac{x^2-9}{x-3}=$？', o: ['$0$', '$3$', '$6$', '不存在'], a: 2, e: '$\\frac{x^2-9}{x-3}=x+3$（$x\\ne3$），所以极限是 $6$。' },
            { q: '一辆车的位置是 $s(t)=t^2$（米）。$t=3$ 秒时，它的**瞬时速度**是？', o: ['$3$ 米/秒', '$6$ 米/秒', '$9$ 米/秒', '算不出来——一瞬间车是静止的'], a: 1, e: "$s'(t)=2t$，所以 $s'(3)=6$。此刻的速度，是平均速度在时间间隔趋于零时的极限。" },
            { q: "导数 $f'(a)$ 在图像上表示什么？", o: ['曲线在 $x=a$ 处的高度', '曲线在 $x=a$ 处切线的斜率', '曲线与 $x$ 轴之间的面积', '曲线穿过 $x$ 轴的次数'], a: 1, e: '导数是切线的斜率——割线在两点无限靠近时的极限。' },
            { q: "$(x^5)'=$？", o: ['$x^4$', '$5x^4$', '$5x^5$', '$\\tfrac15x^6$'], a: 1, e: "幂法则：$(x^n)'=nx^{n-1}$。" },
            { q: "$\\left(\\e^{2x}\\right)'=$？", o: ['$\\e^{2x}$', '$2\\e^{2x}$', '$2x\\,\\e^{2x-1}$', '$\\tfrac12\\e^{2x}$'], a: 1, e: '链式法则：外层 $\\e^u$ 的导数还是 $\\e^u$，再乘以内层 $2x$ 的导数 $2$。' },
            { q: "$(x\\sin x)'=$？", o: ['$\\cos x$', '$\\sin x+x\\cos x$', '$x\\cos x$', '$\\sin x-x\\cos x$'], a: 1, e: "乘法法则：$(uv)'=u'v+uv'=1\\cdot\\sin x+x\\cos x$。" },
            { q: '用线性近似估算 $\\sqrt{4.1}$，最接近的是？', o: ['$2.025$', '$2.05$', '$2.01$', '$2.1$'], a: 0, e: '$\\sqrt{4+\\Delta x}\\approx2+\\frac{\\Delta x}{2\\sqrt4}=2+\\frac{0.1}{4}=2.025$（真值 $2.02485\\ldots$）。' },
            { q: '$f(x)=x^3-3x$ 在哪一点取得**极大值**（峰）？', o: ['$x=-1$', '$x=0$', '$x=1$', '$x=3$'], a: 0, e: "$f'(x)=3x^2-3=0$ 得 $x=\\pm1$。在 $x=-1$ 处 $f'$ 由正变负，是峰；$x=1$ 处是谷。" },
            { q: "如果在某段区间上 $f''(x)>0$，那么曲线在这一段……", o: ['开口向上，像碗 $\\cup$', '开口向下，像帽子 $\\cap$', '一定在上升', '一定在下降'], a: 0, e: "$f''>0$ 说明斜率在增大，曲线开口向上；它可以先降后升，不一定单调。" },
            { q: '$\\e^x$ 的泰勒展开中，$x^3$ 项的系数是？', o: ['$\\tfrac13$', '$\\tfrac16$', '$\\tfrac19$', '$\\tfrac1{24}$'], a: 1, e: "系数是 $\\frac{f'''(0)}{3!}=\\frac{1}{6}$。" },
          ];
          const MAXH = 3;
          let qi = 0, hearts = MAXH, hints = 0, boonTaken = false, over = false, rightN = 0;

          const F = W.figure(fig, { title: '最后一盏灯' });
          const hEl = W.hearts(MAXH, hearts);
          const prog = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          F.extra.append(prog);
          const head = el('div', { class: 'trial-head', style: { padding: '14px 18px 0' } }, hEl, el('span', { class: 'hint-count small muted', style: { fontFamily: 'var(--sans)' } }));
          const area = el('div', { class: 'trial-body' });
          F.body.append(head, area);

          function status() {
            hEl.set(hearts);
            prog.textContent = over ? '' : '第 ' + Math.min(qi + 1, QS.length) + ' / ' + QS.length + ' 题';
            head.querySelector('.hint-count').innerHTML = hints ? U.icon('hint') + ' 排除提示 ×' + hints : '';
          }
          function load() {
            status();
            area.innerHTML = '';
            const Q = QS[qi];
            const order = U.shuffle(Q.o.map((_, i) => i));
            const opts = order.map(i => Q.o[i]);
            const ans = order.indexOf(Q.a);
            area.appendChild(el('div', { class: 'quiz-q', html: U.md(Q.q) }));
            const qz = W.quiz(area, {
              options: opts, answer: ans, explain: Q.e,
              onResult: ok => {
                if (hintBtn) hintBtn.remove();
                if (ok) rightN++;
                else {
                  hearts--;
                  status();
                  if (hearts <= 0) { U.timeout(fail, 650); return; }
                }
                const last = qi >= QS.length - 1;
                const nb = W.btn(last ? '点亮最后一盏灯' : '下一题', () => {
                  if (last) return win();
                  if (qi === 4 && !boonTaken) return boon();
                  qi++; load();
                }, { kind: 'primary', small: true, icon: 'right' });
                nb.style.marginTop = '14px';
                area.appendChild(nb);
              },
            });
            let hintBtn = null;
            if (hints > 0) {
              hintBtn = W.btn('使用排除提示', () => {
                if (hints <= 0) return;
                hints--;
                const btns = U.$$('.quiz-opt', qz);
                const wrong = U.shuffle(btns.map((b, i) => i).filter(i => i !== ans)).slice(0, 2);
                wrong.forEach(i => { btns[i].disabled = true; btns[i].classList.add('dim'); });
                hintBtn.remove(); hintBtn = null;
                status();
              }, { small: true, kind: 'quiet', icon: 'hint' });
              hintBtn.style.marginTop = '10px';
              area.appendChild(hintBtn);
            }
          }
          function boon() {
            boonTaken = true;
            area.innerHTML = '';
            area.appendChild(el('div', { class: 'quiz-q', text: '补给站' }));
            area.appendChild(el('p', { class: 'muted', style: { margin: '0' }, text: '中场休息：两样奖励，只能挑一样。' }));
            const row = el('div', { class: 'boon-row' });
            const heal = el('button', { class: 'boon', type: 'button', html: '<b>' + U.icon('heart') + ' 补给</b>恢复一颗心' + (hearts >= MAXH ? '（你的心是满的）' : '。') });
            const lens = el('button', { class: 'boon', type: 'button', html: '<b>' + U.icon('hint') + ' 一面透镜</b>获得一次"排除提示"：在之后任意一题中去掉两个错误选项。' });
            if (hearts >= MAXH) heal.disabled = true;
            heal.addEventListener('click', () => { hearts = Math.min(MAXH, hearts + 1); qi++; load(); });
            lens.addEventListener('click', () => { hints++; qi++; load(); });
            row.append(heal, lens);
            area.appendChild(row);
            status();
          }
          function fail() {
            over = true; status();
            area.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '灯火熄灭了' }), W.hearts(MAXH, 0)),
              el('p', { html: '你走到了第 <b>' + (qi + 1) + '</b> 题。别灰心——翻回前面的章节看看，再来。' }));
            r.appendChild(W.btn('重新挑战', start, { kind: 'primary', small: true, icon: 'refresh' }));
            area.appendChild(r);
          }
          function win() {
            over = true; status();
            const stars = hearts;
            ctx.stars(stars);
            ctx.complete();
            area.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '最后一盏灯，亮了' }), W.starsRow(stars)),
              el('p', { html: '十道题答对 <b>' + rightN + '</b> 道，剩下 <b>' + hearts + '</b> 颗心。' + (stars === 3 ? '毫发无伤——这本书你读透了。' : '翻到下一页，去看看灯光照亮了什么。') }));
            r.appendChild(W.btn('再挑战一次', start, { small: true, kind: 'quiet', icon: 'refresh' }));
            area.appendChild(r);
            log.innerHTML = '';
            W.callout(log, { kind: 'good', title: '试炼完成', text: '翻到下一页，迎接尾声。' });
          }
          function start() { qi = 0; hearts = MAXH; hints = 0; boonTaken = false; over = false; rightN = 0; log.innerHTML = ''; load(); }
          start();
        },
      },

      /* ================= 8 尾声 ================= */
      {
        id: 'epilogue', kind: 'story', title: '按下 sin 37°',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '现在，回到序章的那个按键。',
            '第一步，把角度换成弧度：$x=37\\times\\dfrac{\\pi}{180}$。$\\pi$ 用这一章算出的 $3.14159265358979$——梅钦的公式只用了加减乘除。',
            '第二步，把 $\\sin$ 在原点的导数 $0,1,0,-1,\\dots$ 填进泰勒公式：$$\\sin x=x-\\frac{x^3}{3!}+\\frac{x^5}{5!}-\\frac{x^7}{7!}+\\cdots$$',
            '每一项都能从上一项得到：先乘 $x^2$，再除以两个整数。右边就是这张草稿：按"**下一项**"，一项一项地加。',
          ]);
          const after = U.el('div');
          text.appendChild(after);

          // 只用四则运算的草稿：x = 37·π/180；项 tₖ₊₂ = −tₖ·x²/((k+1)(k+2))
          const PI = 3.14159265358979;
          const x = 37 * PI / 180, x2 = x * x;
          const TRUE = Math.sin(37 * Math.PI / 180);
          const truth = TRUE.toFixed(13);
          const rows = [];
          let term = x, sum = 0, ops = 2, k = 1;
          function addTerm() {
            sum += term;
            rows.push({ k, term, sum, ops });
            term = -term * x2 / ((k + 1) * (k + 2));
            ops += 4;
            k += 2;
          }
          const F = W.figure(fig, { title: '一张只有加减乘除的草稿', legend: [['gold', '这一项'], ['accent', '累加'], ['green', '已经对了的位']] });
          const disp = U.el('div', { class: 'calc-disp' }, U.el('span', { class: 'cd-expr' }), U.el('span', { class: 'cd-val' }));
          const tape = U.el('div', { class: 'tape' });
          const keys = Book.calcKeys ? Book.calcKeys(['√']) : U.el('div');
          F.body.append(disp, tape, keys);
          const row = U.el('div', { class: 'btn-row' });
          const next = W.btn('下一项', () => { if (rows.length < 8) { addTerm(); refresh(true); } }, { kind: 'accent', small: true, icon: 'step' });
          const all = W.btn('一口气算完', () => { while (rows.length < 7) addTerm(); refresh(true); }, { kind: 'quiet', small: true });
          const again = W.btn('重来', () => { rows.length = 0; term = x; sum = 0; ops = 2; k = 1; done = false; refresh(false); }, { kind: 'quiet', small: true, icon: 'refresh' });
          row.append(next, all, again);
          F.controls.append(row);
          let done = false;
          const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
          const fmtTerm = r => {
            const v = Math.abs(r.term), e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e);
            return (r.term < 0 ? '− ' : '+ ') + m.toFixed(6) + (e ? ' × 10' + (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map(d => SUPD[d]).join('') : '');
          };
          function lit(sStr) {
            let m = 0;
            while (m < truth.length && sStr[m] === truth[m]) m++;
            const dec = Math.max(0, m - 2);
            return '<b>' + U.esc(sStr.slice(0, m)) + '</b>' + U.esc(sStr.slice(m)) + '<small>' + dec + ' 位</small>';
          }
          function refresh(anim) {
            tape.innerHTML = '';
            tape.appendChild(U.el('div', { class: 'tp-line tp-x', html: '<span>x = 37 × π ÷ 180</span><span>' + x.toFixed(13) + '</span>' }));
            rows.forEach((r, i) => {
              const s = r.sum.toFixed(13);
              const line = U.el('div', { class: 'tp-line' + (anim && i === rows.length - 1 ? ' fresh' : '') },
                U.el('span', { class: 'tp-k', html: U.tex(r.k === 1 ? 'x' : (i % 2 ? '-' : '+') + '\\frac{x^{' + r.k + '}}{' + r.k + '!}') }),
                U.el('span', { class: 'tp-t', text: fmtTerm(r) }),
                U.el('span', { class: 'tp-s', html: lit(s) }));
              tape.appendChild(line);
            });
            const last = rows[rows.length - 1];
            disp.firstChild.textContent = rows.length ? '已加 ' + rows.length + ' 项 · 共 ' + last.ops + ' 次四则运算' : '还没开始';
            disp.lastChild.textContent = rows.length ? last.sum.toFixed(10) : '—';
            const good = rows.length && Math.abs(last.sum - TRUE) < 5e-11;
            keys.querySelectorAll('.ck').forEach(kk => { if (kk.textContent === 'sin') kk.className = 'ck ' + (good ? 'lit' : 'off'); });
            if (good && !done) { done = true; solved(); }
          }
          let told = false;          // 收尾的段落只追加一次（"重来"只重置纸带）
          function solved() {
            if (told) return;
            told = true;
            const tmp = U.el('div');
            tmp.appendChild(W.callout(null, { kind: 'good', title: '终极问题 · 已解答', text: '加到第 6 项，前 10 位小数已经和计算器分毫不差：$$\\sin 37^\\circ=0.6018150231\\ldots$$ 一共只用了几十次加减乘除。' }));
            U.paras(tmp, [
              '真实的计算器还会再做两件事：先把角度"折"进很小的范围（比如用 $\\sin(90^\\circ-x)=\\cos x$），让级数收敛得更快；再把系数微调成误差最均匀的多项式。可背后的道理，就是你刚刚亲手做的这件事。',
              '回头看：一瞬之中——$\\sin$ 在 $0$ 这一点的全部导数——藏着整条曲线，也藏着 $\\sin 37^\\circ$。',
            ]);
            tmp.appendChild(U.el('div', { class: 'btn-row' }, W.btn('收下最后一张卡', () => ctx.award('y-finale'), { kind: 'primary', small: true, icon: 'cards' })));
            U.paras(tmp, ['这一路，我们都在把整体拆成一个个瞬间，看清每一瞬的变化。还有一件相反的事：把无数个瞬间重新加起来——那是**积分**，是卷二的故事。']);
            L.h(tmp, '全书手记');
            L.ul(tmp, [
                '**极限**：$\\lim\\limits_{x\\to a}f(x)=L$——无限靠近，却不必到达。',
                "**导数**：$f'(a)=\\lim\\limits_{h\\to0}\\dfrac{f(a+h)-f(a)}{h}$，是瞬时速度，也是切线斜率。",
                "**微分**：$\\dd y=f'(x)\\,\\dd x$，曲线在小范围内像一条直线。",
                "**常见导数**：$(x^n)'=nx^{n-1}$，$(\\sin x)'=\\cos x$，$(\\e^x)'=\\e^x$，$(\\ln x)'=\\frac1x$。",
                "**法则**：加法、乘法 $(uv)'=u'v+uv'$、链式 $\\frac{\\dd y}{\\dd x}=\\frac{\\dd y}{\\dd u}\\cdot\\frac{\\dd u}{\\dd x}$。",
                "**应用**：$f'=0$ 找峰谷，$f''$ 看弯曲。",
                '**泰勒**：$f(x)=\\sum\\frac{f^{(k)}(0)}{k!}x^k$——一点处的全部导数，拼出整条曲线。',
            ]);
            const els = Array.from(tmp.children);
            if (!(ctx.more && ctx.more(els))) els.forEach(e => after.appendChild(e));
          }
          refresh(false);
        },
      },
    ],
  });
})();
