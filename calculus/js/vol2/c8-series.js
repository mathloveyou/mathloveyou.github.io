/* =========================================================
   卷二 · 第八章 · 一项一项（逐项积分与数值积分：终极问题的答案）
   幕：
   1 棣莫弗的算法（叙事）
   2 逐项积分（讲解）                    → 卡：逐项积分
   3 加到第几项（探索）
   4 开普勒的酒桶公式（讲解）            → 卡：辛普森（开普勒）公式
   5 计算器里的正态分布（应用 · 计算机）
   6 蒙特卡洛：随机撒点（应用 · 计算物理）
   7 由积分定义的函数（高观点）          → 卡：误差函数
   8 终章试炼（试炼，3 星）
   9 回到钉板（叙事：终极问题的答案）    → 卡：终极问题的答案；点亮 Φ 键
  10 里程碑：点亮 Φ 键（收获）
   ＋ 长镜头「一项一项，积出钟形」插在第 2 幕之后（js/vol2/films/g8-series.js）
   终极问题：P(40 ≤ 正面数 ≤ 60) ≈ 2Φ(2.1) − 1 = 0.9642711589（精确值 0.9647997998）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  if (!document.getElementById('css-v2-series')) {
    document.head.appendChild(el('style', {
      id: 'css-v2-series', text: `
.calc-keys.series-keys { grid-template-columns: repeat(11, minmax(0, 1fr)); }
@media (max-width: 560px) { .calc-keys.series-keys { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
.series-keys .ck.series-fresh { animation: series-lit 1.8s var(--ease) both; }
@keyframes series-lit {
  0% { transform: scale(1); }
  28% { transform: scale(1.22); box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 30%, transparent), 0 0 42px color-mix(in srgb, var(--accent) 90%, transparent); }
  100% { transform: none; }
}
.series-tape .tp-s { color: var(--violet); }
.series-tape .tp-line.series-res { color: var(--ink-2); }
.series-tape .tp-line.series-res span:last-child { color: var(--ink); font-weight: 600; }
.series-tape .tp-line.series-res.series-ans span:last-child { color: var(--green); }
.series-ms { padding: 10px 16px 2px; font-size: 16px; overflow-x: auto; overflow-y: hidden; color: var(--ink-2); }
.series-ms .katex { font-size: 1em; }
.series-dlabel { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 12px; padding: 8px 16px 0; font: 500 11.5px/1.5 var(--sans); color: var(--muted); letter-spacing: .06em; }
.series-dlabel b { font-family: var(--mono); font-weight: 500; color: var(--ink-2); letter-spacing: 0; }
.series-digits { padding: 0 16px 10px; font: 500 26px/1.4 var(--mono); letter-spacing: .03em; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; }
.series-digits .ok { color: var(--green); text-shadow: 0 0 14px var(--green-soft); }
.series-digits .no { color: var(--muted); }
.series-trial-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 18px 0; }
.series-trial-body { padding: 14px 18px 18px; }
.series-boon-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
.series-boon { text-align: left; padding: 16px; border: 1px solid var(--rule); border-radius: 12px; background: var(--panel); cursor: pointer; font: inherit; color: var(--ink-2); transition: border-color .15s, transform .08s; }
.series-boon:hover:not(:disabled) { border-color: var(--gold); }
.series-boon:active:not(:disabled) { transform: translateY(1px); }
.series-boon:disabled { opacity: .45; cursor: not-allowed; }
.series-boon b { display: block; font: 700 16px/1.5 var(--serif); color: var(--ink); margin-bottom: 4px; }
.series-boon svg.ic { width: 15px; height: 15px; vertical-align: -2px; }
@media (max-width: 640px) {
  .series-boon-row { grid-template-columns: 1fr; }
  .series-digits { font-size: 21px; }
  .series-tape { margin: 8px 8px 0; font-size: 11px; }
  .series-tape .tp-line { gap: 6px; padding: 3px 6px; }
  .series-tape .tp-line:not(.tp-x) { grid-template-columns: 30px minmax(0, 1fr) auto; }
  .series-tape .tp-s small { display: none; }
}
`,
    }));
  }

  /* ---------- 数值小工具 ---------- */
  const SQPI = Math.sqrt(Math.PI), SQ2PI = Math.sqrt(2 * Math.PI);
  const FACT = [1];
  for (let i = 1; i <= 170; i++) FACT[i] = FACT[i - 1] * i;
  const bell = x => Math.exp(-x * x);
  const phi = z => Math.exp(-z * z / 2) / SQ2PI;
  /** ∫₀ˣ e^{-t²} dt（精确到 1e-15 左右） */
  const area = x => SQPI / 2 * V2.erf(x);
  /** 逐项积分的各项 tₙ = (−1)ⁿ x^{2n+1} / (n!(2n+1))，n = 0..N−1；每一项都由上一项乘出来 */
  function terms(x, N) {
    const out = [];
    let t = x;
    for (let n = 0; n < N; n++) { out.push(t); t = -t * x * x * (2 * n + 1) / ((n + 1) * (2 * n + 3)); }
    return out;
  }
  /** 前 N 项之和 S_N(x) */
  function psum(x, N) {
    let s = 0, t = x;
    for (let n = 0; n < N; n++) { s += t; t = -t * x * x * (2 * n + 1) / ((n + 1) * (2 * n + 3)); }
    return s;
  }
  /** e^{-t²} 的泰勒多项式：前 N 项 1 − t² + t⁴/2! − … */
  function tpoly(t, N) {
    let s = 0, a = 1;
    for (let n = 0; n < N; n++) { s += a; a *= -t * t / (n + 1); }
    return s;
  }
  /** 交错级数：从最大的一项往后，第一项小于 tol 的位置 = 需要加的项数（误差不超过下一项） */
  function needTerms(x, tol) {
    const ts = terms(x, 400);
    let peak = 0;
    ts.forEach((t, i) => { if (Math.abs(t) > Math.abs(ts[peak])) peak = i; });
    for (let n = peak + 1; n < ts.length; n++) if (Math.abs(ts[n]) < tol) return { need: n, peak, peakT: ts[peak] };
    return { need: Infinity, peak, peakT: ts[peak] };
  }
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sup = e => String(e).split('').map(ch => SUP[ch] || ch).join('');
  const sub = n => String(n).split('').map(d => SUB[+d]).join('');
  /** 科学计数法：1.35 × 10⁻³（中等大小的数照常显示）；d 为有效数字 */
  function sci(x, d = 3) {
    if (!isFinite(x)) return U.fmt(x);
    if (x === 0) return '0';
    const ax = Math.abs(x);
    let e = Math.floor(Math.log10(ax));
    if (e >= -3 && e < 4) return U.sig(x, d);
    let m = ax / Math.pow(10, e);
    if (+m.toFixed(d - 1) >= 10) { m /= 10; e += 1; }
    return (x < 0 ? '−' : '') + m.toFixed(d - 1) + ' × 10' + sup(e);
  }
  /** 同上，但保留末尾的 0：用来并排比较两个数（固定 d 位有效数字） */
  function sciF(x, d) {
    if (!isFinite(x)) return U.fmt(x);
    if (x === 0) return '0';
    const ax = Math.abs(x), sg = x < 0 ? '−' : '';
    let e = Math.floor(Math.log10(ax));
    if (e >= -3 && e < 4) return sg + ax.toFixed(Math.max(0, d - 1 - e));
    let m = ax / Math.pow(10, e);
    if (+m.toFixed(d - 1) >= 10) { m /= 10; e += 1; }
    return sg + m.toFixed(d - 1) + ' × 10' + sup(e);
  }
  /** 与真值逐位比对：对上的前缀标绿 */
  function litDigits(v, truth, d) {
    const s = v.toFixed(d), t = truth.toFixed(d);
    let m = 0;
    while (m < s.length && s[m] === t[m]) m++;
    return { html: '<span class="ok">' + s.slice(0, m) + '</span><span class="no">' + s.slice(m) + '</span>', dec: Math.max(0, m - t.indexOf('.') - 1) };
  }
  /** 正的部分蓝、负的部分朱（带符号的面积） */
  function shadeSigned(p, f, a, b, alpha) {
    if (b < a) { const t = a; a = b; b = t; }
    if (!(b > a)) return;
    p.shade(x => Math.max(0, f(x)), a, b, { fill: Theme.a('blue', alpha) });
    p.shade(x => Math.min(0, f(x)), a, b, { fill: Theme.a('accent', alpha) });
  }
  /** 计算器按键：卷一的十个键之后，加一个 Φ 键 */
  function seriesKeys(lit) {
    const keys = el('div', { class: 'calc-keys series-keys' });
    ['+', '−', '×', '÷'].forEach(k => keys.appendChild(el('span', { class: 'ck on', text: k })));
    ['√', 'eˣ', 'ln', 'sin', 'cos', 'π', 'Φ'].forEach(k => {
      const on = lit.includes(k);
      keys.appendChild(el('span', { class: 'ck ' + (on ? 'lit' : 'off'), text: k, dataset: { k }, title: on ? '' : (k === 'Φ' ? '标准正态分布函数：这一章会点亮它' : '') }));
    });
    return keys;
  }
  /** 逐项积分多项式 S_N(x) 的 TeX */
  function intPolyTex(N) {
    const term = k => (k === 0 ? 'x' : k === 1 ? '-\\frac{x^3}{3}'
      : (k % 2 ? '-' : '+') + '\\frac{x^{' + (2 * k + 1) + '}}{' + (2 * k + 1) + '\\cdot ' + k + '!}');
    if (N <= 4) { let s = ''; for (let k = 0; k < N; k++) s += term(k); return s; }
    return term(0) + term(1) + term(2) + '\\cdots' + term(N - 1);
  }
  /** 精确的二项分布区间概率（BigInt：21 个二项式系数相加，再除以 2ⁿ） */
  function exactRange(n, lo, hi) {
    let c = 1n, s = 0n;
    for (let k = 0; k <= n; k++) {
      if (k >= lo && k <= hi) s += c;
      c = c * BigInt(n - k) / BigInt(k + 1);
    }
    return Number(s * 10n ** 16n / 2n ** BigInt(n)) / 1e16;
  }

  Book.card({ id: 'i8-series', chapter: 'series', name: '逐项积分', formula: '\\int_0^x\\e^{-t^2}dt=\\sum_{n\\ge0}\\frac{(-1)^nx^{2n+1}}{n!\\,(2n+1)}', desc: '写不出原函数，就把被积函数展开成幂级数，一项一项地积。右边只有加减乘除。' });
  Book.card({ id: 'i8-simpson', chapter: 'series', name: '辛普森（开普勒）公式', formula: '\\int_a^bf\\approx\\frac h3\\left(f_0+4f_1+2f_2+\\cdots+f_n\\right)', desc: '每两段用一条抛物线去贴，误差约按 $1/n^4$ 减小。开普勒 1615 年用 $n=2$ 的情形估算酒桶的容积。' });
  Book.card({ id: 'i8-erf', chapter: 'series', name: '误差函数', formula: '\\operatorname{erf}x=\\frac{2}{\\sqrt\\pi}\\int_0^x\\e^{-t^2}dt', desc: '一个由积分定义的函数。$\\Phi(z)=\\frac12\\left(1+\\operatorname{erf}\\frac{z}{\\sqrt2}\\right)$。' });
  Book.card({ id: 'i8-finale', chapter: 'series', name: '终极问题的答案', formula: 'P(40\\le X\\le60)\\approx96.43\\%', desc: '均值 $50$、标准差 $5$，修正后 $z=\\pm2.1$：$2\\Phi(2.1)-1=0.9643$（精确值 $0.9648$）。只用加减乘除，一项一项地积了出来。' });

  Book.chapter({
    id: 'series', volume: 'v2',
    title: '一项一项', subtitle: '逐项积分与数值积分：终极问题的答案',
    blurb: '写不出原函数，就把被积函数展开成幂级数，一项一项地积。终极问题在这里得到答案。',
    question: '1733 年，棣莫弗手里只有纸和笔，却算出钟形曲线在 ±1 个标准差之间的面积约为 $0.682688$。**写不出原函数的曲线，下面的面积怎样一位一位算出来？**',
    outro: '从钉板上的一堆小球出发，经过矩形和、定积分、基本定理、换元、体积和反常积分，我们得到了 √π，又一项一项地积出了 96.43%。积少成多，是这一卷的全部秘密。',
    scenes: [
      /* ================= 1 叙事：棣莫弗的算法 ================= */
      {
        id: 'demoivre', kind: 'story', title: '棣莫弗的算法',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const TRUE = 2 * V2.Phi(1) - 1;
          U.paras(text, [
            '1733 年，定居伦敦的法国数学家棣莫弗（Abraham de Moivre）印发了一篇只有几页的拉丁文短文。他算的正是钉板上的问题：抛很多次硬币，正面的次数落在中间某个范围里，概率是多少？',
            '精确答案是一串二项式系数之和。抛 100 次，光是中间那一项 $\\binom{100}{50}$ 就有 30 位数——纸笔时代，这根本算不动。',
            '棣莫弗发现：次数很多时，柱状图的轮廓贴着一条钟形曲线，于是"柱子之和"约等于"曲线下的面积"。可这条曲线写不出原函数（第四章），基本定理用不上。',
            '他的办法是：把被积函数展开成幂级数，**一项一项地积**。每一项都是幂，积分只需套公式；剩下的，只有加减乘除。',
          ]);
          W.keybox(text, {
            title: '均值左右各一个标准差',
            tex: 'P(-1\\le Z\\le 1)=\\frac{2}{\\sqrt{2\\pi}}\\Big(1-\\frac{1}{6}+\\frac{1}{40}-\\frac{1}{336}+\\frac{1}{3456}-\\cdots\\Big)',
            note: '括号里第 $n$ 项是 $\\int_0^1\\frac{z^{2n}}{2^n\\,n!}\\,dz=\\frac{1}{2^n\\,n!\\,(2n+1)}$，正负交替。$\\sqrt{2\\pi}$ 来自斯特林的阶乘公式（第七章）。',
          });
          U.paras(text, [
            '右边按"**加一项**"，跟着他把这串数加起来，看数字怎样一位一位地稳定下来。',
            `他指出，这串数收敛得很快，加七八项就能准到小数点后六七位。他给出的结果是 $0.682688$；今天算得的真值约为 $${TRUE.toFixed(7)}$，只差百万分之一点五。`,
            '这一章的主角就是他的办法：**逐项积分**。最后，我们要用它回到钉板，只用加减乘除，算出终极问题的答案。',
          ]);

          const K = 2 / SQ2PI, NMAX = 10;
          const den = n => Math.pow(2, n) * FACT[n] * (2 * n + 1);
          const tk = n => (n % 2 ? -1 : 1) / den(n);
          const sumK = n => { let s = 0; for (let k = 0; k < n; k++) s += tk(k); return K * s; };
          /** 正态密度的泰勒多项式（前 n 项） */
          const phiPoly = (z, n) => { let s = 0, a = 1; for (let k = 0; k < n; k++) { s += a; a *= -z * z / 2 / (k + 1); } return s / SQ2PI; };
          let N = 0, auto = null;
          const F = W.figure(fig, { title: '一项一项地加', legend: [['blue', '$\\varphi(z)$'], ['accent', '泰勒多项式'], ['green', '稳定下来的位']] });
          const p = new Plot(F.body, {
            xmin: -3.3, xmax: 3.3, ymin: -0.1, ymax: 0.53, height: 245, xlabel: 'z', ylabel: '',
            draw(p) {
              const c = C();
              const poly = z => phiPoly(z, N);
              if (N > 0) shadeSigned(p, poly, -1, 1, .24);
              else p.shade(phi, -1, 1, { fill: Theme.a('blue', .1) });
              p.fn(phi, { color: c.blue, width: 2.6 });
              if (N > 0) p.fn(poly, { color: c.accent, width: 2.2 });
              for (const z of [-1, 1]) p.seg(z, 0, z, 0.5, { color: c.gold, width: 1.2, dash: [4, 4], glow: false });
              p.label('−1σ', -1, 0.49, { dx: -6, align: 'right', size: 12, color: c.gold });
              p.label('+1σ', 1, 0.49, { dx: 6, size: 12, color: c.gold });
              if (N > 0) p.labelPx('阴影 = 多项式下的面积', 10, 14, { size: 11.5, color: c.muted, bg: true });
            },
          });
          const ms = el('div', { class: 'series-ms' });
          const dl = el('div', { class: 'series-dlabel' });
          const dg = el('div', { class: 'series-digits' });
          F.body.append(ms, dl, dg);
          const add = W.btn('加一项', () => { stop(); step(); }, { kind: 'primary', small: true, icon: 'step' });
          const play = W.playBtn(on => { if (on) run(); else stop(); }, { small: true, label: '自动' });
          const rst = W.btn('重来', () => { stop(); N = 0; refresh(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(add, play, rst);
          const ro = W.readouts(fig);
          const rN = W.readout('已加项数', { parent: ro });
          const rT = W.readout('这一项', { parent: ro, color: 'gold' });
          const rE = W.readout('误差', { parent: ro, color: 'accent' });
          const rD = W.readout('稳定的小数位', { parent: ro, color: 'green' });

          function msTex() {
            const term = k => (k === 0 ? '1' : (k % 2 ? '-' : '+') + '\\tfrac{1}{' + den(k) + '}');
            const wrap = (k, s) => (k === N - 1 ? '\\ct{' + s + '}' : k < N ? s : '\\cm{' + s + '}');
            let s = '';
            for (let k = 0; k < 5; k++) s += wrap(k, term(k));
            if (N > 5) { if (N > 6) s += '\\,\\cdots\\,'; s += wrap(N - 1, term(N - 1)); }
            const nx = Math.max(N, 5);
            s += '\\cm{' + (nx % 2 ? '-' : '+') + '\\cdots}';
            return '\\tfrac{2}{\\sqrt{2\\pi}}\\Big(' + s + '\\Big)';
          }
          function step() { if (N < NMAX) { N++; refresh(); } }
          function run() {
            if (N >= NMAX) N = 0;
            let acc = 0.6;
            refresh();
            auto = U.loop(dt => {
              acc += dt;
              if (acc > 0.9) { acc = 0; step(); }
              if (N >= NMAX) { play.playing = false; auto = null; return false; }
            });
          }
          function stop() { if (auto) { auto.stop(); auto = null; } play.playing = false; }
          function refresh() {
            ms.innerHTML = U.tex(msTex());
            const v = sumK(N);
            dl.innerHTML = '<span>' + (N ? '前 ' + N + ' 项之和 × 2/√(2π)' : '按"加一项"开始') + '</span><span>棣莫弗（1733）<b>0.682688</b>　真值 <b>' + TRUE.toFixed(10) + '…</b></span>';
            if (N) {
              const L1 = litDigits(v, TRUE, 10);
              dg.innerHTML = L1.html;
              rD.set(L1.dec + ' 位');
              const k = N - 1;
              rT.set(k === 0 ? '+1' : (k % 2 ? '−' : '+') + '1/' + den(k));
              rE.set(sci(Math.abs(v - TRUE), 2));
            } else {
              dg.innerHTML = '<span class="no">0.··········</span>';
              rD.set('0 位'); rT.set('—'); rE.set('—');
            }
            rN.set(String(N));
            add.disabled = N >= NMAX;
            p.request();
          }
          refresh();
        },
      },

      /* ================= 2 讲解：逐项积分 ================= */
      {
        id: 'termwise', kind: 'lesson', title: '逐项积分',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '$\\e^{-x^2}$ 写不出原函数（第四章），基本定理没法一步算出它下面的面积。可卷一第八章说过，它能写成一串幂：$$\\e^{-x^2}=1-x^2+\\frac{x^4}{2!}-\\frac{x^6}{3!}+\\cdots$$ 而每一个幂，积分都轻而易举。' });
          U.paras(text, [
            '这串幂从哪里来？把 $\\e^{u}=1+u+\\frac{u^2}{2!}+\\frac{u^3}{3!}+\\cdots$ 里的 $u$ 换成 $-t^2$ 就行，它对所有的 $t$ 都成立。',
            '每一项的积分，都是第四章的第一条公式：$$\\int_0^{x}t^{2n}\\,dt=\\frac{x^{2n+1}}{2n+1}$$ 把各项分别积出来，再加起来：',
          ]);
          W.keybox(text, {
            title: '逐项积分',
            tex: '\\cv{\\int_0^{\\cx{x}}\\e^{-t^2}dt}=x-\\frac{x^3}{3}+\\frac{x^5}{5\\cdot 2!}-\\frac{x^7}{7\\cdot 3!}+\\cdots',
            note: '第 $n$ 项是 $\\frac{(-1)^n x^{2n+1}}{n!\\,(2n+1)}$（$n=0,1,2,\\dots$），右边只有加、减、乘、除。幂级数在收敛的范围里可以一项一项地积分，这一点可以严格证明；$\\e^{-t^2}$ 的级数处处收敛。',
          });
          U.paras(text, [
            '右图上半是被积函数：蓝色的钟形，朱色的泰勒多项式，阴影是多项式下的面积。下半是面积函数：紫色的光带是真正的 $\\int_0^x\\e^{-t^2}dt$，紫色细线是逐项积出来的多项式。',
            '拖动金色的 $x$，再增加项数：上面的阴影有多大，下面的紫线就有多高。',
          ]);
          const n1 = needTerms(1, 5e-7).need, n2 = needTerms(2, 5e-7).need;
          W.callout(text, { kind: 'think', title: '离 0 越远，越难贴住', text: `要准到小数点后 6 位，$x=1$ 时加 ${n1} 项就够；$x=2$ 时要 ${n2} 项。下一幕仔细数一数：到底要加到第几项。` });

          let N = 3, x = 1.2;
          const F = W.figure(fig, { title: '先展开，再一项一项地积', legend: [['blue', '$\\e^{-t^2}$'], ['accent', '泰勒多项式'], ['violet', '面积函数'], ['gold', '$x$']] });
          const top = new Plot(F.body, {
            xmin: -3.1, xmax: 3.1, ymin: -0.55, ymax: 1.3, height: 172, xlabel: 't', ylabel: '',
            draw(p) {
              const c = C(), poly = t => tpoly(t, N);
              shadeSigned(p, poly, 0, x, .26);
              p.fn(bell, { color: c.blue, width: 2.6 });
              p.fn(poly, { color: c.accent, width: 2 });
              p.seg(x, 0, x, U.clamp(poly(x), p.v.ymin, p.v.ymax), { color: c.gold, width: 1.4, dash: [4, 4], glow: false });
              p.tex('lf', '\\cf{\\e^{-t^2}}', -1.25, bell(-1.25), { dx: -8, ax: 1, ay: 1, size: 14 });
            },
          });
          const bot = new Plot(F.body, {
            xmin: -3.1, xmax: 3.1, ymin: -1.2, ymax: 1.2, height: 172, xlabel: 'x', ylabel: '',
            draw(p) {
              const c = C(), P = v => psum(v, N);
              for (const s of [-1, 1]) p.hline(s * SQPI / 2, { color: Theme.a('violet', .45), dash: [3, 5] });
              p.label('√π/2', 3.02, SQPI / 2, { dy: -10, align: 'right', size: 11.5, color: c.violet });
              p.fn(area, { color: Theme.a('violet', .3), width: 8, glow: false });
              p.fn(P, { color: c.violet, width: 2.2 });
              const y0 = area(x), y1 = P(x);
              p.seg(x, 0, x, U.clamp(y1, p.v.ymin, p.v.ymax), { color: c.gold, width: 1.4, dash: [4, 4], glow: false });
              if (Math.abs(p.Y(y1) - p.Y(y0)) > 3) p.seg(x, y0, x, U.clamp(y1, p.v.ymin, p.v.ymax), { color: c.accent, width: 2.6 });
              if (y1 > p.v.ymin && y1 < p.v.ymax) p.dot(x, y1, { color: c.violet, r: 4.5 });
              p.dot(x, y0, { color: c.ink, r: 3, ring: 0, glow: false });
            },
          });
          const setX = v => { x = U.clamp(v, 0, 3); upd(); };
          top.handle({ get: () => [x, 0], set: setX, color: 'gold' });
          bot.handle({ get: () => [x, 0], set: setX, color: 'gold' });
          const sl = W.slider({ label: '项数 $N$', min: 1, max: 16, step: 1, value: N, color: 'violet', fmt: v => String(v),
            onInput: v => { N = v; upd(); if (N >= 6) ctx.award('i8-series'); } });
          F.controls.append(sl);
          const ro = W.readouts(fig);
          const rS = W.readout('逐项积分 $S_N(x)$', { parent: ro, color: 'violet' });
          const rA = W.readout('真值 $\\int_0^x\\e^{-t^2}dt$', { parent: ro });
          const rE = W.readout('误差', { parent: ro, color: 'accent' });
          function upd() {
            const s = psum(x, N), a = area(x);
            rS.set(s.toFixed(6));
            rA.set(a.toFixed(6));
            rE.set(sci(Math.abs(s - a), 2));
            F.setCaption('$x=' + x.toFixed(2) + '$　　$S_{' + N + '}(x)=' + intPolyTex(N) + '$');
            top.request(); bot.request();
          }
          upd();
        },
      },

      /* ================= 3 探索：加到第几项 ================= */
      {
        id: 'partial', kind: 'play', title: '加到第几项',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '级数有无穷多项，实际只能加有限项。停在哪里才够？更要紧的是：**不知道真值**的时候，怎么知道自己已经准到了第几位？' });
          U.paras(text, ['好消息是：这串数正负交替，而且从某一项起越来越小。这时误差有一个现成的上限：']);
          W.keybox(text, {
            title: '停在这里，误差多大',
            tex: '\\big|\\,\\cv{S}-\\cv{S_N}\\,\\big|\\le\\big|\\,t_N\\,\\big|',
            note: '$S_N=t_0+t_1+\\cdots+t_{N-1}$ 是前 $N$ 项的和，$t_N$ 是**还没加上的第一项**。条件是从 $t_N$ 起各项正负交替、越来越小：每加一项，和就在真值两侧来回跳，跳的幅度越来越小，真值始终夹在中间。',
          });
          U.paras(text, ['坏消息是：$x$ 大的时候，项会**先变大、再变小**。右图把每一项的大小画成一根柱子，纵轴按 $10$ 的幂排列。']);
          const R = needTerms(2.5, 5e-7);
          const opts = [Math.max(3, Math.round(R.need / 4)), Math.round(R.need / 2), R.need, 100];
          const ratio = Math.round(Math.abs(R.peakT) / area(2.5));
          W.quiz(text, {
            q: '$x=2.5$ 时，要准到小数点后 6 位，大约要加多少项？',
            options: opts.map((v, i) => (i === 3 ? '$100$ 项以上' : '$' + v + '$ 项左右')),
            answer: 2,
            explain: `要 $${R.need}$ 项左右。最大的一项是 $t_{${R.peak}}\\approx${U.fmt(R.peakT, 2)}$，比答案 $${area(2.5).toFixed(3)}$ 大 ${ratio} 倍；项要先涨上去、再落到 $5\\times10^{-7}$ 以下才行。把右边的 $x$ 拖到 $2.5$ 看看。`,
          });
          const need10 = needTerms(2.1 / Math.SQRT2, 5e-11).need;
          U.paras(text, [
            '项为什么会先变大？第 $n$ 项的分子是 $x^{2n+1}$，分母是 $n!\\,(2n+1)$。$n$ 小的时候分子长得快；可阶乘终将胜出（卷一第八章）。',
            '代价是：几个大项正负相消，最后只剩下一个小得多的答案。计算机里的数只有 16 位有效数字，相消时会丢掉一些——$x$ 再大，就得换别的算法（"计算器里的正态分布"一幕会讲）。',
            `好在终极问题只需要 $x\\approx1.48$：那里最大的一项就是第一项，加 ${need10} 项就够 10 位小数。`,
          ]);

          const NB = 40, TOL = 5e-7, BASE = -13.4;
          let x = 1.5, N = 8, ts = terms(x, NB), info = needTerms(x, TOL);
          const F = W.figure(fig, { title: '每一项有多大', legend: [['blue', '正项'], ['accent', '负项'], ['gold', '下一项 = 误差上限']] });
          const p = new Plot(F.body, {
            xmin: -3.6, xmax: 40.4, ymin: -14.6, ymax: 2.9, height: 262, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (const e of [0, -3, -6, -9, -12]) {
                p.seg(-0.6, e, 39.6, e, { color: c.grid, width: 1, glow: false });
                p.label(e === 0 ? '1' : '10' + sup(e), -0.9, e, { align: 'right', size: 11, num: true, color: c.muted });
              }
              p.seg(-0.6, BASE, 39.6, BASE, { color: c.axis, width: 1, glow: false });
              for (let n = 0; n < NB; n += 5) p.label(String(n), n, BASE, { dy: 9, align: 'center', size: 11, num: true, color: c.muted });
              p.label('n', 39.6, BASE, { dy: 9, align: 'right', size: 12, math: true, color: c.ink2 });
              const lim = Math.log10(TOL);
              p.seg(-0.6, lim, 39.6, lim, { color: Theme.a('green', .85), width: 1.2, dash: [5, 4], glow: false });
              p.label('5×10⁻⁷：6 位小数', 39.4, lim, { dy: -10, align: 'right', size: 11, color: c.green, bg: true });
              const big = Math.log10(Math.abs(area(x)));
              p.seg(-0.6, big, 39.6, big, { color: Theme.a('violet', .8), width: 1.2, dash: [2, 4], glow: false });
              p.label('答案的大小', 39.4, big, { dy: -10, align: 'right', size: 11, color: c.violet, bg: true });
              for (let n = 0; n < NB; n++) {
                const y = Math.max(BASE, Math.log10(Math.abs(ts[n]) || 1e-300));
                if (y <= BASE) continue;
                const nm = n % 2 ? 'accent' : 'blue', on = n < N;
                p.rect(n - 0.36, BASE, 0.72, y - BASE, { fill: Theme.a(nm, on ? .6 : .13), color: on ? c[nm] : Theme.a(nm, .32), width: 1, glow: false });
              }
              if (N < NB) {
                const y = Math.max(BASE, Math.log10(Math.abs(ts[N]) || 1e-300));
                p.rect(N - 0.5, BASE, 1, Math.max(0.15, y - BASE), { color: c.gold, width: 1.8, glow: false });
              }
              if (info.need < NB) {
                p.seg(info.need - 0.5, BASE, info.need - 0.5, 2.5, { color: Theme.a('gold', .75), width: 1.2, dash: [6, 4], glow: false });
                p.label('加 ' + info.need + ' 项就够', info.need - 0.5, 2.25, { dx: 6, size: 11.5, color: c.gold, bg: true });
              }
            },
          });
          const sX = W.slider({ label: '$x$', min: 0.2, max: 2.5, step: 0.05, value: x, color: 'gold', onInput: v => { x = v; upd(); } });
          const sN = W.slider({ label: '项数 $N$', min: 1, max: NB, step: 1, value: N, color: 'violet', fmt: v => String(v), onInput: v => { N = v; upd(); } });
          F.controls.append(sX, sN);
          const ro = W.readouts(fig);
          const rS = W.readout('$S_N$', { parent: ro, color: 'violet' });
          const rE = W.readout('误差', { parent: ro, color: 'accent' });
          const rB = W.readout('下一项 $|t_N|$', { parent: ro, color: 'gold' });
          const rK = W.readout('准到 6 位要', { parent: ro });
          const tbl = W.table(fig, ['$n$', '这一项 $t_n$', '加上之后的和']);
          function upd() {
            ts = terms(x, NB);
            info = needTerms(x, TOL);
            const s = psum(x, N), a = area(x);
            rS.set(s.toFixed(7));
            rE.set(sci(Math.abs(s - a), 2));
            rB.set(sci(Math.abs(ts[N] != null ? ts[N] : psum(x, N + 1) - s), 2));
            rK.set(isFinite(info.need) ? info.need + ' 项' : '很多项');
            const rows = [];
            let acc = 0;
            for (let n = 0; n < N; n++) { acc += ts[n]; if (n >= N - 4) rows.push([String(n), sci(ts[n], 4), acc.toFixed(7)]); }
            tbl.rows(rows, rows.length - 1);
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：开普勒的酒桶公式 ================= */
      {
        id: 'simpson', kind: 'lesson', title: '开普勒的酒桶公式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '逐项积分靠的是一个现成的幂级数。可很多时候，手里只有一条曲线，甚至只有几个测量值：几个位置的截面积、几个时刻的速度，没有公式可展开。这时只能直接用曲线上的几个值去估面积——而且要比第一章的矩形和准得多。' });
          U.paras(text, [
            '第一章用**水平线段**去贴曲线，左右端点的误差约按 $1/n$ 减小。换成**斜线段**，每一条都是梯形，误差约按 $1/n^2$ 减小。',
            '再进一步：每两段并在一起，用一条过三个点的**抛物线**去贴。抛物线下的面积有一个整齐的公式：宽 $2h$ 的一块，面积是 $\\frac h3(f_0+4f_1+f_2)$。一块块加起来：',
          ]);
          W.keybox(text, {
            title: '辛普森公式',
            tex: '\\int_a^b\\cf{f(x)}\\,dx\\approx\\frac{\\cx h}{3}\\left(f_0+4f_1+2f_2+4f_3+\\cdots+4f_{n-1}+f_n\\right)',
            note: '$n$ 取偶数，$h=\\frac{b-a}{n}$，$f_i=f(a+ih)$，系数是 $1,4,2,4,\\dots,2,4,1$。误差约按 $1/n^4$ 减小：分段数加倍，误差缩小到约 $\\frac1{16}$。',
          });
          U.paras(text, [
            '这个公式以英国数学家托马斯·辛普森的名字命名（1743 年）。可早在 1615 年，开普勒就在《酒桶的新立体几何》里用它估算酒桶的容积（第五章）：$$V\\approx\\frac{H}{6}\\left(A_{\\text{底}}+4A_{\\text{中}}+A_{\\text{顶}}\\right)$$ 只要量出桶底、桶腰、桶口三个截面的面积。这正是 $n=2$ 的辛普森公式，德语里至今叫它"开普勒酒桶公式"。',
            '右图估的是终极问题要用的那个积分：$\\int_0^{1.4849}\\e^{-x^2}dx$。切换方法、拖动分段数，看下方的误差图：两条线的斜率不同，正是 $1/n^2$ 与 $1/n^4$ 的区别。',
            '考考你：用酒桶公式算一个半径为 $R$ 的球，误差有多大？',
          ]);
          W.reveal(text, {
            label: '揭晓：酒桶公式量球',
            text: [
              '把球竖着看：高 $H=2R$，底和顶的截面积是 $0$，腰部是 $\\pi R^2$。于是 $$V\\approx\\frac{2R}{6}\\left(0+4\\pi R^2+0\\right)=\\frac43\\pi R^3$$ ——**一点误差都没有**。',
              '原因是：球的截面积 $\\pi(R^2-z^2)$ 是高度 $z$ 的二次函数，而辛普森公式对三次以内的多项式都是精确的。圆柱、圆锥也一样。',
            ],
          });

          const f = bell, A0 = 0, B0 = 2.1 / Math.SQRT2;
          const TRUE = area(B0);
          const est = (n, m) => {
            const h = (B0 - A0) / n;
            let s = 0;
            if (m === 'trap') { s = (f(A0) + f(B0)) / 2; for (let i = 1; i < n; i++) s += f(A0 + i * h); return s * h; }
            if (m === 'simp') { s = f(A0) + f(B0); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(A0 + i * h); return s * h / 3; }
            for (let i = 0; i < n; i++) s += f(A0 + i * h);
            return s * h;
          };
          /** 近似用的分段曲线：梯形是折线，辛普森是一段段抛物线 */
          const shape = (n, m) => {
            const h = (B0 - A0) / n;
            if (m === 'trap') return x => { const i = U.clamp(Math.floor((x - A0) / h), 0, n - 1), x0 = A0 + i * h, t = (x - x0) / h; return f(x0) * (1 - t) + f(x0 + h) * t; };
            return x => {
              const i = U.clamp(Math.floor((x - A0) / (2 * h)), 0, n / 2 - 1);
              const x0 = A0 + 2 * i * h, x1 = x0 + h, x2 = x0 + 2 * h;
              return f(x0) * (x - x1) * (x - x2) / (2 * h * h) - f(x1) * (x - x0) * (x - x2) / (h * h) + f(x2) * (x - x0) * (x - x1) / (2 * h * h);
            };
          };
          const NS = [];
          for (let k = 2; k <= 128; k += 2) NS.push(k);
          const ERR = {};
          ['left', 'trap', 'simp'].forEach(m => { ERR[m] = NS.map(k => Math.abs(est(k, m) - TRUE)); });
          let n = 2, method = 'trap';
          const F = W.figure(fig, { title: '用曲线上的几个点估面积', legend: [['blue', '$\\e^{-x^2}$'], ['accent', '贴上去的线与误差'], ['gold', '取样点']] });
          const p = new Plot(F.body, {
            xmin: -0.14, xmax: 1.64, ymin: -0.1, ymax: 1.14, height: 235, xlabel: 'x', ylabel: '',
            draw(p) {
              const c = C(), g = shape(n, method), h = (B0 - A0) / n;
              p.shade(g, A0, B0, { fill: Theme.a('blue', .2) });
              p.shade(f, A0, B0, { g, fill: Theme.a('accent', .42) });
              p.fn(f, { color: c.blue, width: 2.6 });
              p.fn(g, { from: A0, to: B0, color: c.accent, width: 1.7, res: 1 });
              for (let i = 0; i <= n; i++) {
                const xi = A0 + i * h;
                p.seg(xi, 0, xi, f(xi), { color: Theme.a('gold', .5), width: 1, glow: false });
                p.dot(xi, f(xi), { color: c.gold, r: n > 24 ? 2.3 : 3.6, ring: n > 24 ? 0 : 1.5, glow: n <= 24 });
              }
              p.seg(B0, 0, B0, 1.02, { color: Theme.a('ink2', .4), width: 1, dash: [3, 4], glow: false });
              p.label('b = 2.1/√2 ≈ 1.4849', B0, 1.04, { align: 'right', dx: 4, size: 11, color: c.muted });
            },
          });
          const seg = W.seg([{ label: '梯形', value: 'trap' }, { label: '辛普森', value: 'simp' }], {
            value: method,
            onChange: v => { method = v; if (v === 'simp') ctx.award('i8-simpson'); upd(); },
          });
          const sl = W.slider({ label: '分段数 $n$', min: 1, max: 32, step: 1, value: n / 2, color: 'gold', fmt: v => String(2 * v), onInput: v => { n = 2 * v; upd(); } });
          F.controls.append(seg, sl);
          const ro = W.readouts(fig);
          const rV = W.readout('估计值', { parent: ro, color: 'blue' });
          const rT = W.readout('真值', { parent: ro, color: 'violet' });
          const rE = W.readout('误差', { parent: ro, color: 'accent' });

          const F2 = W.figure(fig, { title: '误差随分段数的变化（对数坐标）', legend: [['ink', '左端点'], ['gold', '梯形'], ['accent', '辛普森']] });
          const lg2 = Math.log2;
          const q = new Plot(F2.body, {
            xmin: 0.55, xmax: 7.45, ymin: -11.6, ymax: 0.6, height: 165, axes: false, grid: false,
            draw(q) {
              const c = C();
              for (const e of [0, -3, -6, -9]) {
                q.seg(0.9, e, 7.3, e, { color: c.grid, width: 1, glow: false });
                q.label(e === 0 ? '1' : '10' + sup(e), 0.85, e, { align: 'right', size: 10.5, num: true, color: c.muted });
              }
              for (let k = 1; k <= 7; k++) q.label(String(Math.pow(2, k)), k, -11.6, { dy: -9, align: 'center', size: 10.5, num: true, color: c.muted });
              const line = (m, col, on) => q.path(NS.map((k, i) => [lg2(k), Math.log10(ERR[m][i])]), { color: col, width: on ? 2.4 : 1.4, alpha: on ? 1 : .55, glow: on });
              line('left', c.ink2, false);
              line('trap', c.gold, method === 'trap');
              line('simp', c.accent, method === 'simp');
              q.label('∝ 1/n', 6.2, Math.log10(ERR.left[NS.indexOf(64)]), { dy: -11, size: 11, color: c.ink2 });
              q.label('∝ 1/n²', 6.2, Math.log10(ERR.trap[NS.indexOf(64)]), { dy: -11, size: 11, color: c.gold });
              q.label('∝ 1/n⁴', 6.2, Math.log10(ERR.simp[NS.indexOf(64)]), { dy: -11, size: 11, color: c.accent });
              const i = NS.indexOf(n), xx = lg2(n);
              q.seg(xx, -11.2, xx, 0.4, { color: Theme.a('gold', .5), width: 1, dash: [4, 4], glow: false });
              q.dot(xx, Math.log10(ERR[method][i]), { color: method === 'simp' ? c.accent : c.gold, r: 5 });
            },
          });
          function upd() {
            const v = est(n, method);
            rV.set(v.toFixed(10));
            rT.set(TRUE.toFixed(10));
            rE.set(sci(Math.abs(v - TRUE), 2));
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 5 应用：计算器里的正态分布 ================= */
      {
        id: 'calculator', kind: 'world', tag: '计算机', title: '计算器里的正态分布',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么不能只用级数', text: '级数在 $z$ 小的时候又快又准。可在尾部，人们要的往往是很小的概率 $1-\\Phi(z)$，比如"超过均值 5 个标准差"。用级数，得先算出一个极接近 $1$ 的 $\\Phi(z)$，再拿 $1$ 去减——有效数字在相减时几乎全部抵消。' });
          U.paras(text, [
            '很多科学计算器上有正态分布的功能，统计软件里有 pnorm，电子表格里有 NORM.S.DIST。它们算的都是 $\\Phi(z)$：标准正态曲线下、$z$ 左边的面积。',
            '$|z|$ 小的时候，可以直接用本章的级数：$$\\Phi(z)=\\frac12+\\frac{1}{\\sqrt{2\\pi}}\\Big(z-\\frac{z^3}{6}+\\frac{z^5}{40}-\\cdots\\Big)$$',
            '尾部则换一种写法。19 世纪初，拉普拉斯给出过一个连分式（$\\varphi$ 是正态密度）：$$1-\\Phi(z)=\\cfrac{\\varphi(z)}{z+\\cfrac{1}{z+\\cfrac{2}{z+\\cfrac{3}{z+\\cdots}}}}$$ $z$ 越大，它收敛得越快。',
            '右图比较两者：要把 $1-\\Phi(z)$ 算到 6 位有效数字，各要几项（几层）。拖动金色的 $z$，再调级数的项数，看看对了几位。',
          ]);
          W.callout(text, { kind: 'world', title: '真实的软件怎么做', text: '统计软件 R 的 pnorm 用的是 W. J. Cody 的算法（ACM 算法 715，1993 年）：把 $|z|$ 分成三段，每一段用一个事先算好系数的有理函数——两个多项式相除。道理和右图一样：哪种写法在哪一段又快又准，就用哪种。' });
          U.paras(text, ['同一个积分，换一种写法，难易可以天差地别。数值计算的手艺，很大一部分就在这里。']);

          const TOL = 1e-6, NSER = 320;
          const qSeries = (z, N) => { let s = 0, t = z; for (let n = 0; n < N; n++) { s += t / (2 * n + 1); t *= -z * z / 2 / (n + 1); } return 0.5 - s / SQ2PI; };
          /** 连分式的逐层近似（修正的 Lentz 法）：返回第 1..maxIt 层的 R = (1−Φ)/φ */
          function cfConvergents(z, maxIt, cb) {
            const tiny = 1e-300;
            let f = z, Cc = z, D = 0;
            for (let j = 1; j <= maxIt; j++) {
              D = z + j * D; if (D === 0) D = tiny; D = 1 / D;
              Cc = z + j / Cc; if (Cc === 0) Cc = tiny;
              const d = Cc * D; f *= d;
              if (cb(j, 1 / f, d) === false) return 1 / f;
            }
            return 1 / f;
          }
          /** 准确的尾部 1 − Φ(z)（z 小用级数，z 大用收敛到底的连分式） */
          function qTrue(z) {
            if (z < 2.5) { let s = 0, t = z; for (let n = 0; n < 300; n++) { s += t / (2 * n + 1); t *= -z * z / 2 / (n + 1); if (Math.abs(t) < 1e-30) break; } return 0.5 - s / SQ2PI; }
            return phi(z) * cfConvergents(z, 50000, (j, R, d) => Math.abs(d - 1) >= 1e-16);
          }
          /** 级数（双精度）要几项，之后每一项都保持 6 位有效数字；永远做不到时返回 ∞ */
          function seriesNeed(z, Q) {
            let s = 0, t = z;
            const ok = [];
            for (let n = 0; n < NSER; n++) { s += t / (2 * n + 1); t *= -z * z / 2 / (n + 1); ok.push(Math.abs(0.5 - s / SQ2PI - Q) / Q < TOL); }
            if (!ok[NSER - 1]) return Infinity;
            let lastBad = -1;
            for (let n = NSER - 1; n >= 0; n--) if (!ok[n]) { lastBad = n; break; }
            return lastBad + 2;
          }
          function cfNeed(z, Q) {
            let need = Infinity, run = 0;
            cfConvergents(z, 20000, (j, R) => {
              if (Math.abs(phi(z) * R - Q) / Q < TOL) { if (!run) need = j; run++; if (run >= 6) return false; }
              else { run = 0; need = Infinity; }
              return true;
            });
            return need;
          }
          const ZS = [];
          for (let k = 5; k <= 140; k++) ZS.push(k * 0.05);
          const QT = ZS.map(qTrue);
          const NS = ZS.map((z, i) => seriesNeed(z, QT[i]));
          const NC = ZS.map((z, i) => cfNeed(z, QT[i]));
          const failAt = ZS.find((z, i) => !isFinite(NS[i]) && ZS.slice(i).every((_, j) => !isFinite(NS[i + j])));
          const lg = v => Math.log10(v);
          let z = 3, N = 20;
          const F = W.figure(fig, { title: '把 $1-\\Phi(z)$ 算到 6 位有效数字，要几项？', legend: [['violet', '级数'], ['blue', '连分式'], ['gold', '$z$']] });
          const p = new Plot(F.body, {
            xmin: -0.55, xmax: 7.35, ymin: -0.42, ymax: 3.55, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let e = 0; e <= 3; e++) {
                p.seg(0, e, 7.2, e, { color: c.grid, width: 1, glow: false });
                p.label(['1', '10', '100', '1000'][e], -0.08, e, { align: 'right', size: 11, num: true, color: c.muted });
              }
              for (let k = 0; k <= 7; k++) p.label(String(k), k, -0.24, { align: 'center', size: 11, num: true, color: c.muted });
              p.label('z', 7.25, -0.24, { align: 'right', size: 13, math: true, color: c.ink2 });
              p.labelPx('项数（层数）', 8, 12, { size: 11, color: c.muted });
              if (failAt) {
                p.rect(failAt, 0, 7.2 - failAt, 3.2, { fill: Theme.a('accent', .09) });
                p.label('双精度下，级数', (failAt + 7.2) / 2, 2.62, { align: 'center', size: 11.5, color: c.accent });
                p.label('怎么加都不够', (failAt + 7.2) / 2, 2.38, { align: 'center', size: 11.5, color: c.accent });
              }
              const ptsS = [], ptsC = [];
              ZS.forEach((zz, i) => {
                if (isFinite(NS[i])) ptsS.push([zz, lg(NS[i])]);
                if (isFinite(NC[i]) && lg(NC[i]) <= 3.25) ptsC.push([zz, lg(NC[i])]);
              });
              p.path(ptsC, { color: c.blue, width: 2.4 });
              p.path(ptsS, { color: c.violet, width: 2.4 });
              if (ptsS.length) { const e = ptsS[ptsS.length - 1]; p.label('×', e[0], e[1], { dx: 4, size: 15, color: c.accent, align: 'left' }); }
              p.seg(z, 0, z, 3.2, { color: Theme.a('gold', .75), width: 1.2, dash: [5, 4], glow: false });
              const i = U.clamp(Math.round(z / 0.05) - 5, 0, ZS.length - 1);
              if (isFinite(NS[i])) p.dot(z, lg(NS[i]), { color: c.violet, r: 3.5, ring: 0 });
              if (isFinite(NC[i]) && lg(NC[i]) <= 3.25) p.dot(z, lg(NC[i]), { color: c.blue, r: 3.5, ring: 0 });
              const ok = isFinite(NS[i]) && N >= NS[i];
              p.circle(z, lg(N), 0.07, { color: ok ? c.green : c.accent, width: 2 });
              p.label('N = ' + N, z, lg(N), { dx: 10, size: 11.5, color: ok ? c.green : c.accent, bg: true, mono: true });
            },
          });
          p.handle({ get: () => [z, 0], set: v => { z = Math.round(U.clamp(v, 0.25, 7) / 0.05) * 0.05; upd(); }, color: 'gold' });
          const sN = W.slider({ label: '级数项数 $N$', min: 1, max: 80, step: 1, value: N, color: 'violet', fmt: v => String(v), onInput: v => { N = v; upd(); } });
          F.controls.append(sN);
          const ro = W.readouts(fig);
          const rQ = W.readout('$1-\\Phi(z)$', { parent: ro });
          const rS = W.readout('级数算出的', { parent: ro, color: 'violet' });
          const rNs = W.readout('级数要几项', { parent: ro, color: 'violet' });
          const rNc = W.readout('连分式要几层', { parent: ro, color: 'blue' });
          function upd() {
            const i = U.clamp(Math.round(z / 0.05) - 5, 0, ZS.length - 1);
            const Q = QT[i], qs = qSeries(z, N), rel = Math.abs(qs - Q) / Q;
            const good = rel >= 1 ? 0 : U.clamp(Math.floor(-Math.log10(rel || 1e-17)), 0, 15);
            rQ.setLabel('$1-\\Phi(' + z.toFixed(2) + ')$');
            rQ.set(sciF(Q, 6));
            rS.set(sciF(qs, 6) + '　' + (rel >= 1 ? '全错' : '对 ' + good + ' 位'));
            rNs.set(isFinite(NS[i]) ? NS[i] + ' 项' : '做不到');
            rNc.set(isFinite(NC[i]) ? NC[i] + ' 层' : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用：蒙特卡洛 ================= */
      {
        id: 'montecarlo', kind: 'world', tag: '计算物理', title: '蒙特卡洛：随机撒点',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '辛普森法要在网格上取点。一个变量，取十来个点就很准；可物理、金融里的积分常有几十个变量，每个方向都取 $10$ 个点，网格点就是 $10$ 的几十次方个——算到宇宙终结也算不完。需要一种不怕"维数"的办法。' });
          U.paras(text, [
            '办法出奇地简单：**随机撒点**。在一个长方形里均匀地撒 $N$ 个点，数一数落在曲线下面的有几个：$$\\text{面积}\\approx\\text{长方形面积}\\times\\frac{\\text{曲线下的点数}}{N}$$ 这正是第二章说的"面积就是概率"。',
            '右边在 $[-4,4]\\times[0,1]$ 里撒点，估钟形曲线下的面积 $\\sqrt\\pi$（$\\pm4$ 以外的面积不到一亿分之三，可以忽略）。',
            '20 世纪 40 年代，洛斯阿拉莫斯的乌拉姆、冯·诺依曼等人用这种"掷骰子"的办法模拟中子在材料里的运动，并给它取了个代号：蒙特卡洛——摩纳哥那座以赌场闻名的城市。',
          ]);
          W.quiz(text, {
            q: '点数 $N$ 变成原来的 100 倍，误差大约变成原来的多少？',
            options: ['$\\frac{1}{100}$', '$\\frac{1}{10}$', '$\\frac{1}{2}$', '几乎不变'],
            answer: 1,
            explain: '误差约按 $1/\\sqrt N$ 减小，而 $\\sqrt{100}=10$。想多准一位小数，点数就得乘 $100$。右下的误差图里，朱色的点大致沿着斜率为 $-\\frac12$ 的虚线往下走。',
          });
          W.callout(text, { kind: 'think', title: '这么慢，为什么还要用', text: '和辛普森比，它慢得惊人：同样取一万个点，辛普森法能准到十几位，随机撒点只准到两位左右。\n\n可它的误差**与维数无关**，始终约是 $1/\\sqrt N$；网格法的点数却随维数成倍地涨。几十、几百个变量的积分——粒子物理、金融定价、电影画面的光线追踪——靠的都是随机撒点。' });

          const XA = -4, XB = 4, RECT = XB - XA, MAXN = 2000000, MAXP = 4500;
          const TRUE = SQPI;
          let n = 0, hit = 0, auto = null;
          const pts = [], hist = [];
          let nextMark = 10;
          const F = W.figure(fig, { title: '在长方形里撒点', legend: [['blue', '落在曲线下'], ['ink', '落在曲线上方']] });
          const p = new Plot(F.body, {
            xmin: -4.3, xmax: 4.3, ymin: -0.09, ymax: 1.1, height: 200, xlabel: 'x', ylabel: '',
            draw(p) {
              const c = C();
              p.rect(XA, 0, RECT, 1, { fill: Theme.a('ink2', .035), color: Theme.a('ink2', .35), width: 1, glow: false });
              const r = pts.length > 2500 ? 1.5 : 2.2;
              p.px(g => {
                for (const want of [false, true]) {
                  g.fillStyle = want ? c.blue : c.muted;
                  g.globalAlpha = (want ? .85 : .55) * p.ga;
                  for (const q of pts) if (q[2] === want) g.fillRect(p.X(q[0]) - r / 2, p.Y(q[1]) - r / 2, r, r);
                }
              });
              p.fn(bell, { color: c.blue, width: 2.6 });
            },
          });
          const one = W.btn('撒 100 个', () => { stop(); drop(100); }, { kind: 'primary', small: true });
          const ten = W.btn('撒 1000 个', () => { stop(); drop(1000); }, { small: true });
          const play = W.playBtn(on => { if (on) run(); else stop(); }, { small: true, label: '连续撒' });
          const rst = W.btn('重来', () => { stop(); reset(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(one, ten, play, rst);
          const ro = W.readouts(fig);
          const rN = W.readout('点数 $N$', { parent: ro });
          const rU = W.readout('曲线下', { parent: ro, color: 'blue' });
          const rV = W.readout('估计值', { parent: ro, color: 'blue' });
          const rE = W.readout('误差', { parent: ro, color: 'accent' });

          const simpErr = m => Math.abs(V2.simpson(bell, -6, 6, m) - TRUE);
          const SIMP = [];
          for (let m = 8; m <= 64; m += 4) { const e = lg(simpErr(m) || 1e-17); SIMP.push([lg(m + 1), e]); if (e < -8.5) break; }   // 跌出图外就停
          function lg(v) { return Math.log10(v); }
          const F2 = W.figure(fig, { title: '误差与点数（对数坐标）', legend: [['accent', '随机撒点'], ['gold', '辛普森（同样多的点）']] });
          const q = new Plot(F2.body, {
            xmin: 0.22, xmax: 6.55, ymin: -7.6, ymax: 0.65, height: 160, axes: false, grid: false,
            draw(q) {
              const c = C();
              for (const e of [0, -2, -4, -6]) {
                q.seg(0.8, e, 6.4, e, { color: c.grid, width: 1, glow: false });
                q.label(e === 0 ? '1' : '10' + sup(e), 0.75, e, { align: 'right', size: 10.5, num: true, color: c.muted });
              }
              for (let k = 1; k <= 6; k++) q.label('10' + sup(k), k, -7.6, { dy: -9, align: 'center', size: 10.5, num: true, color: c.muted });
              q.seg(1, lg(3.3) - 0.5, 6.3, lg(3.3) - 3.15, { color: Theme.a('ink2', .6), width: 1.2, dash: [5, 4], glow: false });
              q.label('∝ 1/√N', 5.2, lg(3.3) - 2.6, { dy: -12, size: 11, color: c.ink2 });
              q.path(SIMP, { color: c.gold, width: 2 });
              q.label('辛普森', SIMP[2][0], SIMP[2][1], { dx: 8, size: 11, color: c.gold });
              if (hist.length > 1) q.path(hist.map(h => [lg(h[0]), Math.max(-7.4, lg(h[1] || 1e-9))]), { color: Theme.a('accent', .55), width: 1.2, glow: false });
              hist.forEach(h => q.dot(lg(h[0]), Math.max(-7.4, lg(h[1] || 1e-9)), { color: c.accent, r: 2.6, ring: 0, glow: false }));
            },
          });
          function drop(k) {
            k = Math.min(k, MAXN - n);
            for (let i = 0; i < k; i++) {
              const x = XA + RECT * Math.random(), y = Math.random(), u = y < bell(x);
              if (u) hit++;
              n++;
              if (i >= k - MAXP) pts.push([x, y, u]);
              if (n >= nextMark) { hist.push([n, Math.abs(RECT * hit / n - TRUE)]); nextMark = Math.ceil(nextMark * 1.25); }
            }
            if (pts.length > MAXP) pts.splice(0, pts.length - MAXP);
            show();
          }
          function run() {
            if (n >= MAXN) reset();
            let rate = 60;
            auto = U.loop(() => {
              drop(Math.round(rate));
              rate = Math.min(25000, rate * 1.035);
              if (n >= MAXN) { play.playing = false; auto = null; return false; }
            });
          }
          function stop() { if (auto) { auto.stop(); auto = null; } play.playing = false; }
          function reset() { n = 0; hit = 0; pts.length = 0; hist.length = 0; nextMark = 10; show(); }
          function show() {
            const v = n ? RECT * hit / n : NaN;
            rN.set(n.toLocaleString('zh-CN'));
            rU.set(hit.toLocaleString('zh-CN'));
            rV.set(n ? v.toFixed(4) : '—');
            rE.set(n ? sci(Math.abs(v - TRUE), 2) : '—');
            one.disabled = ten.disabled = n >= MAXN;
            p.request(); q.request();
          }
          show();
        },
      },

      /* ================= 7 高观点：由积分定义的函数 ================= */
      {
        id: 'erf', kind: 'deep', title: '由积分定义的函数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '终极问题的答案会写成 $2\\Phi(2.1)-1$。可 $\\Phi$ 究竟是什么？它没法用加减乘除、根号、指数、对数、三角函数拼出来（第四章）。我们能做的，是**把积分本身当作定义**。' });
          U.paras(text, ['这并不稀奇。$\\ln x$ 就可以这样定义：$$\\ln x=\\int_1^x\\frac{dt}{t}$$ 这正是第四章双曲线下的面积。先有积分，后有名字；有了名字，就能研究它的性质、为它编表、把它做成按键。']);
          W.keybox(text, {
            title: '误差函数',
            tex: '\\operatorname{erf}\\cx{x}=\\frac{2}{\\sqrt\\pi}\\int_0^{\\cx x}\\cf{\\e^{-t^2}}\\,dt',
            note: '系数 $\\frac{2}{\\sqrt\\pi}$ 让 $\\operatorname{erf}(\\infty)=1$（第七章：整条钟形曲线下的面积是 $\\sqrt\\pi$）。它是奇函数：$\\operatorname{erf}(-x)=-\\operatorname{erf}x$。1871 年，格莱舍给它起了"误差函数"这个名字，因为它在测量误差的理论里随处可见。',
          });
          U.paras(text, [
            '标准正态分布函数只是换了一把尺子（第四章的换元）：$$\\Phi(z)=\\frac12\\Big(1+\\operatorname{erf}\\frac{z}{\\sqrt2}\\Big)$$',
            '所以终极问题的答案 $2\\Phi(2.1)-1$ 就是 $\\operatorname{erf}\\frac{2.1}{\\sqrt2}$。剩下的，只是把它一项一项地算出来。',
          ]);
          W.callout(text, { kind: 'deep', title: '一座由积分建成的动物园', text: '这样的函数还有很多。卷一第八章单摆的精确周期是一个"椭圆积分"，当时用 AGM 算了出来；$\\operatorname{Si}x=\\int_0^x\\frac{\\sin t}{t}dt$ 常见于信号处理；第六章的 $\\Gamma$ 函数也是一个积分。它们都没有初等公式，却都能一项一项、一段一段地算到任意精度。' });

          const MODES = {
            ln: { label: '$\\ln x$', f: t => 1 / t, F: Math.log, base: 1, x0: 2.5, dom: [0.25, 6], vx: [-0.35, 6.3], vf: [-0.4, 4.2], vF: [-1.7, 2.1],
              ftex: '\\cf{\\tfrac1t}', Ftex: '\\cv{\\ln x}', asym: [], chk: ['$-\\ln\\frac1x$', x => -Math.log(1 / x)] },
            erf: { label: '$\\operatorname{erf}x$', f: t => 2 / SQPI * Math.exp(-t * t), F: V2.erf, base: 0, x0: 1, dom: [-3, 3], vx: [-3.2, 3.2], vf: [-0.15, 1.3], vF: [-1.25, 1.25],
              ftex: '\\cf{\\tfrac{2}{\\sqrt\\pi}\\e^{-t^2}}', Ftex: '\\cv{\\operatorname{erf}x}', asym: [-1, 1], chk: ['$-\\operatorname{erf}(-x)$', x => -V2.erf(-x)] },
            Phi: { label: '$\\Phi(z)$', f: phi, F: V2.Phi, base: -Infinity, x0: 1, dom: [-3.5, 3.5], vx: [-3.8, 3.8], vf: [-0.05, 0.48], vF: [-0.15, 1.15],
              ftex: '\\cf{\\varphi(t)}', Ftex: '\\cv{\\Phi(z)}', asym: [0, 1], chk: ['$\\tfrac12\\big(1+\\operatorname{erf}\\tfrac{z}{\\sqrt2}\\big)$', z => 0.5 * (1 + V2.erf(z / Math.SQRT2))] },
          };
          let mode = 'ln', x = MODES.ln.x0;
          const M = () => MODES[mode];
          const F = W.figure(fig, { title: '先有积分，后有名字', legend: [['blue', '被积函数与面积'], ['violet', '由面积定义的函数'], ['gold', '上限']] });
          const m0 = MODES.ln;
          const top = new Plot(F.body, {
            xmin: m0.vx[0], xmax: m0.vx[1], ymin: m0.vf[0], ymax: m0.vf[1], height: 160, xlabel: 't', ylabel: '',
            draw(p) {
              const c = C(), m = M();
              const lo = isFinite(m.base) ? m.base : p.v.xmin;
              if (x >= lo) p.shade(m.f, lo, x, { fill: Theme.a('blue', .26) });
              else p.shade(m.f, x, lo, { fill: Theme.a('accent', .26) });
              p.fn(m.f, { color: c.blue, width: 2.6, from: mode === 'ln' ? 0.16 : null });
              p.seg(x, 0, x, U.clamp(m.f(x), p.v.ymin, p.v.ymax), { color: c.gold, width: 1.4, dash: [4, 4], glow: false });
              p.texPx('ft', m.ftex, p.W - 14, 16, { ax: 1, ay: 0, size: 15, bg: true });
              if (mode === 'ln' && x < 1) p.labelPx('x < 1：面积记作负的', 12, 16, { size: 11.5, color: c.accent, bg: true });
            },
          });
          const bot = new Plot(F.body, {
            xmin: m0.vx[0], xmax: m0.vx[1], ymin: m0.vF[0], ymax: m0.vF[1], height: 160, xlabel: mode === 'Phi' ? 'z' : 'x', ylabel: '',
            draw(p) {
              const c = C(), m = M();
              m.asym.forEach(y => p.hline(y, { color: Theme.a('violet', .45), dash: [3, 5] }));
              p.fn(m.F, { color: c.violet, width: 2.6, from: mode === 'ln' ? 0.16 : null });
              const y = m.F(x);
              p.seg(x, 0, x, y, { color: c.gold, width: 1.4, dash: [4, 4], glow: false });
              p.seg(p.v.xmin, y, x, y, { color: Theme.a('violet', .55), width: 1, dash: [3, 4], glow: false });
              p.dot(x, y, { color: c.violet, r: 5 });
              p.texPx('Ft', m.Ftex, (p.v.xmin < 0 && p.v.xmax > 0 ? p.X(0) : 0) + 12, 14, { ax: 0, ay: 0, size: 15, bg: true });
            },
          });
          const setX = v => { const d = M().dom; x = U.clamp(v, d[0], d[1]); upd(); };
          top.handle({ get: () => [x, 0], set: setX, color: 'gold' });
          bot.handle({ get: () => [x, 0], set: setX, color: 'gold' });
          const seg = W.seg(Object.keys(MODES).map(k => ({ label: MODES[k].label, value: k })), {
            value: mode,
            onChange: v => {
              mode = v; const m = M();
              x = m.x0;
              top.setView(m.vx[0], m.vx[1], m.vf[0], m.vf[1]);
              bot.setView(m.vx[0], m.vx[1], m.vF[0], m.vF[1]);
              bot.o.xlabel = v === 'Phi' ? 'z' : 'x';
              if (v !== 'ln') ctx.award('i8-erf');
              upd();
            },
          });
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rX = W.readout('上限', { parent: ro, color: 'gold' });
          const rF = W.readout('面积 = 函数值', { parent: ro, color: 'violet' });
          const rC = W.readout('对照', { parent: ro });
          function upd() {
            const m = M();
            rX.set((mode === 'Phi' ? 'z = ' : 'x = ') + x.toFixed(2));
            rF.set(m.F(x).toFixed(8));
            rC.setLabel(m.chk[0]);
            rC.set(m.chk[1](x).toFixed(8));
            top.request(); bot.request();
          }
          upd();
        },
      },

      /* ================= 8 试炼 ================= */
      {
        id: 'trial', kind: 'boss', title: '终章试炼', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '终章测验：十道题，把这一卷从头走一遍——从矩形和、定积分、基本定理，一直到钟形曲线下的面积。',
            '**规则**：你有 **三颗心**，答错一题失去一颗；心耗尽，试炼失败，可以重来。答完第五题后有一次**补给**。最终剩下几颗心，就得几颗星。',
            '答完之后，就去放上最后一块拼图。',
          ]);
          const log = el('div');
          text.appendChild(log);

          const QS = [
            { q: '用 $n=2$ 个**中点**矩形估计 $\\int_0^2x^2\\,dx$，矩形和是？', o: ['$2$', '$2.5$', '$\\tfrac83$', '$5$'], a: 1, e: '两个中点是 $0.5$ 和 $1.5$，矩形和 $=(0.25+2.25)\\times1=2.5$。真值是 $\\tfrac83\\approx2.667$（第一章）。' },
            { q: '$\\int_0^{2\\pi}\\sin x\\,dx=$？', o: ['$0$', '$2$', '$4$', '$2\\pi$'], a: 0, e: '前半段的面积是 $+2$，后半段是 $-2$，带符号相加为 $0$。按总路程算的 $\\int_0^{2\\pi}|\\sin x|\\,dx$ 才是 $4$（第二章）。' },
            { q: '$\\dfrac{d}{dx}\\displaystyle\\int_0^x\\cos(t^2)\\,dt=$？', o: ['$\\cos(x^2)$', '$\\sin(x^2)$', '$2x\\cos(x^2)$', '算不出来：没有原函数'], a: 0, e: '基本定理：面积函数的导数就是被积函数在右端点的高度。原函数写不出来也不要紧（第三章）。' },
            { q: '$\\int_1^2x^3\\,dx=$？', o: ['$\\tfrac{15}{4}$', '$4$', '$7$', '$9$'], a: 0, e: '原函数 $F(x)=\\frac{x^4}{4}$，所以 $F(2)-F(1)=4-\\frac14=\\frac{15}{4}$（第三章）。' },
            { q: '$\\int_0^1 2x\\,\\e^{-x^2}\\,dx=$？', o: ['$1-\\tfrac1\\e$', '$\\e-1$', '$\\tfrac1\\e$', '$2-\\tfrac2\\e$'], a: 0, e: '令 $u=x^2$，$du=2x\\,dx$：$\\int_0^1\\e^{-u}du=1-\\e^{-1}\\approx0.632$（第四章）。' },
            { q: '钟形山 $z=\\e^{-(x^2+y^2)}$ 在半径 $R$ 以内的体积，用壳层法写出来是？', o: ['$\\int_0^R2\\pi r\\,\\e^{-r^2}dr$', '$\\int_0^R\\pi\\,\\e^{-2r^2}dr$', '$\\int_0^R\\e^{-r^2}dr$', '$\\int_0^R\\pi r^2\\e^{-r^2}dr$'], a: 0, e: '半径 $r$、高 $\\e^{-r^2}$、厚 $dr$ 的圆柱壳，展开成薄板，体积约 $2\\pi r\\,\\e^{-r^2}dr$。积出来是 $\\pi(1-\\e^{-R^2})$（第五章）。' },
            { q: '下面哪个反常积分**发散**？', o: ['$\\int_1^\\infty\\frac{dx}{x}$', '$\\int_1^\\infty\\frac{dx}{x^2}$', '$\\int_0^\\infty\\e^{-x}dx$', '$\\int_0^\\infty2\\pi r\\,\\e^{-r^2}dr$'], a: 0, e: '$\\int_1^b\\frac{dx}{x}=\\ln b\\to\\infty$。其余三个分别等于 $1$、$1$、$\\pi$（第六章）。' },
            { q: '$\\int_{-\\infty}^{\\infty}\\e^{-x^2}dx=$？', o: ['$\\sqrt\\pi$', '$\\pi$', '$1$', '$\\sqrt{2\\pi}$'], a: 0, e: '同一座山两种切法：剥壳得到体积 $\\pi$，切片得到面积的平方，所以面积是 $\\sqrt\\pi\\approx1.7725$（第七章）。' },
            { q: '抛 100 枚硬币，正面个数的标准差是？', o: ['$5$', '$10$', '$25$', '$50$'], a: 0, e: '$\\sigma=\\sqrt{100\\cdot\\frac12\\cdot\\frac12}=5$。40 到 60 就是均值左右各 2 个标准差，连续性修正后是 $2.1$ 个。' },
            { q: '$\\int_0^x\\e^{-t^2}dt=x-\\dfrac{x^3}{3}+\\cdots$，下一项是？', o: ['$+\\dfrac{x^5}{10}$', '$+\\dfrac{x^5}{5}$', '$+\\dfrac{x^5}{2}$', '$+\\dfrac{x^5}{120}$'], a: 0, e: '$\\e^{-t^2}$ 的第三项是 $\\frac{t^4}{2!}$，积分得 $\\frac{x^5}{5\\cdot2!}=\\frac{x^5}{10}$（本章）。' },
          ];
          const MAXH = 3;
          let qi = 0, hearts = MAXH, hints = 0, boonTaken = false, over = false, rightN = 0, told = false;

          const F = W.figure(fig, { title: '最后一块拼图之前' });
          const hEl = W.hearts(MAXH, hearts);
          const prog = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          F.extra.append(prog);
          const hintInfo = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          const head = el('div', { class: 'series-trial-head' }, hEl, hintInfo);
          const areaEl = el('div', { class: 'series-trial-body' });
          F.body.append(head, areaEl);

          function status() {
            hEl.set(hearts);
            prog.textContent = over ? '' : '第 ' + Math.min(qi + 1, QS.length) + ' / ' + QS.length + ' 题';
            hintInfo.innerHTML = hints ? U.icon('hint') + ' 排除提示 ×' + hints : '';
          }
          function load() {
            status();
            areaEl.innerHTML = '';
            const Q = QS[qi];
            const order = U.shuffle(Q.o.map((_, i) => i));
            const ans = order.indexOf(Q.a);
            areaEl.appendChild(el('div', { class: 'quiz-q', html: U.md(Q.q) }));
            let hintBtn = null;
            const qz = W.quiz(areaEl, {
              options: order.map(i => Q.o[i]), answer: ans, explain: Q.e,
              onResult: ok => {
                if (hintBtn) { hintBtn.remove(); hintBtn = null; }
                if (ok) rightN++;
                else {
                  hearts--;
                  status();
                  if (hearts <= 0) { U.timeout(fail, 650); return; }
                }
                const last = qi >= QS.length - 1;
                const nb = W.btn(last ? '放上最后一块拼图' : '下一题', () => {
                  if (last) return win();
                  if (qi === 4 && !boonTaken) return boon();
                  qi++; load();
                }, { kind: 'primary', small: true, icon: 'right' });
                nb.style.marginTop = '14px';
                areaEl.appendChild(nb);
              },
            });
            if (hints > 0) {
              hintBtn = W.btn('使用排除提示', () => {
                if (hints <= 0) return;
                hints--;
                const btns = U.$$('.quiz-opt', qz);
                U.shuffle(btns.map((b, i) => i).filter(i => i !== ans)).slice(0, 2).forEach(i => { btns[i].disabled = true; btns[i].classList.add('dim'); });
                hintBtn.remove(); hintBtn = null;
                status();
              }, { small: true, kind: 'quiet', icon: 'hint' });
              hintBtn.style.marginTop = '10px';
              areaEl.appendChild(hintBtn);
            }
          }
          function boon() {
            boonTaken = true;
            areaEl.innerHTML = '';
            areaEl.appendChild(el('div', { class: 'quiz-q', text: '补给站' }));
            areaEl.appendChild(el('p', { class: 'muted', style: { margin: '0' }, text: '中场休息：两样奖励，只能挑一样。' }));
            const row = el('div', { class: 'series-boon-row' });
            const heal = el('button', { class: 'series-boon', type: 'button', html: '<b>' + U.icon('heart') + ' 补给</b>恢复一颗心' + (hearts >= MAXH ? '（你的心是满的）' : '。') });
            const lens = el('button', { class: 'series-boon', type: 'button', html: '<b>' + U.icon('hint') + ' 一面透镜</b>获得一次"排除提示"：在之后任意一题中去掉两个错误选项。' });
            if (hearts >= MAXH) heal.disabled = true;
            heal.addEventListener('click', () => { hearts = Math.min(MAXH, hearts + 1); qi++; load(); });
            lens.addEventListener('click', () => { hints++; qi++; load(); });
            row.append(heal, lens);
            areaEl.appendChild(row);
            status();
          }
          function fail() {
            over = true; status();
            areaEl.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '这一次没能放上拼图' }), W.hearts(MAXH, 0)),
              el('p', { html: '你走到了第 <b>' + (qi + 1) + '</b> 题。翻回前面的章节看看，再来。' }));
            r.appendChild(W.btn('重新挑战', start, { kind: 'primary', small: true, icon: 'refresh' }));
            areaEl.appendChild(r);
          }
          function win() {
            over = true; status();
            const stars = hearts;
            ctx.stars(stars);
            ctx.complete();
            areaEl.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '最后一块拼图，就位' }), W.starsRow(stars)),
              el('p', { html: '十道题答对 <b>' + rightN + '</b> 道，剩下 <b>' + hearts + '</b> 颗心。' + (rightN === QS.length ? '十道全对——这一卷你读透了。' : '翻到下一页，去亲手算出那个数。') }));
            r.appendChild(W.btn('再挑战一次', start, { small: true, kind: 'quiet', icon: 'refresh' }));
            areaEl.appendChild(r);
            if (!told) {
              told = true;
              const msg = W.callout(null, { kind: 'good', title: '试炼完成', text: '翻到下一页：回到钉板，只用加减乘除，算出 $P(40\\le X\\le60)$。' });
              if (!ctx.more([msg])) log.appendChild(msg);
            }
          }
          function start() { qi = 0; hearts = MAXH; hints = 0; boonTaken = false; over = false; rightN = 0; load(); }
          start();
        },
      },

      /* ================= 9 尾声：回到钉板 ================= */
      {
        id: 'epilogue', kind: 'story', title: '回到钉板',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const x = 2.1 / Math.SQRT2, x2 = x * x;
          const TRUE_S = area(x);
          const SQPI10 = 1.7724538509;
          const EXACT = exactRange(100, 40, 60);
          U.paras(text, [
            '回到序章的钉板：抛 100 枚硬币，正面朝上的个数落在 40 到 60 之间，概率是多少？八块拼图，已经到齐了七块。',
            '**第一步，量一量。**均值 $\\mu=100\\times\\frac12=50$，标准差 $\\sigma=\\sqrt{100\\cdot\\frac14}=5$。40 到 60 这 21 根柱子，每根宽 $1$，合起来盖住 $39.5$ 到 $60.5$——这叫连续性修正。换成标准单位：$z=\\frac{60.5-50}{5}=2.1$，左边对称是 $-2.1$。',
            `**第二步，换元。**令 $z=\\sqrt2\\,t$，标准正态曲线下的面积就换成了钟形曲线 $\\e^{-t^2}$ 下的面积：$$P\\approx\\frac{1}{\\sqrt{2\\pi}}\\int_{-2.1}^{2.1}\\e^{-z^2/2}dz=\\frac{2}{\\sqrt\\pi}\\int_0^{x}\\e^{-t^2}dt$$ 其中 $x=\\frac{2.1}{\\sqrt2}$。$\\sqrt2$ 用卷一点亮的 √ 键：$x=${x.toFixed(10)}$。`,
            '**第三步，一项一项地积。**第 $n$ 项是 $t_n=\\frac{(-1)^n x^{2n+1}}{n!\\,(2n+1)}$，而且每一项都能从上一项得到：$$t_n=t_{n-1}\\times(-x^2)\\times\\frac{2n-1}{n\\,(2n+1)}$$ 乘一个数，再乘、除几个整数——只用加减乘除。',
            '右边就是这张草稿。按"**下一项**"，一项一项地加；已经对了的位，用绿色标出。',
          ]);
          const after = el('div');
          text.appendChild(after);

          const rows = [];
          let term = x, sum = 0, n = 0, ops = 2, phase = 'series', told = false;
          const F = W.figure(fig, { title: '一张只有加减乘除的草稿', legend: [['gold', '这一项 $t_n$'], ['violet', '累加 $S$'], ['green', '已经对了的位']] });
          const disp = el('div', { class: 'calc-disp' }, el('span', { class: 'cd-expr' }), el('span', { class: 'cd-val' }));
          const tape = el('div', { class: 'tape series-tape' });
          const keys = seriesKeys(['√', 'π', 'sin']);
          F.body.append(disp, tape, keys);
          const next = W.btn('下一项', () => step(), { kind: 'accent', small: true, icon: 'step' });
          const all = W.btn('一口气算完', () => { while (phase === 'series') addTerm(); finalize(); }, { kind: 'quiet', small: true });
          const again = W.btn('重来', () => reset(), { kind: 'quiet', small: true, icon: 'refresh' });
          F.controls.append(next, all, again);

          /** 加上一项；下一项已经小到不影响第 10 位小数时，级数这一步就完成了 */
          function addTerm() {
            if (n > 0) ops += 5;                 // ×x²、×(2n−1)、÷n、÷(2n+1)，再加到和里
            sum += term;
            rows.push({ n, term, sum });
            term = -term * x2 * (2 * n + 1) / ((n + 1) * (2 * n + 3));
            n++;
            if (Math.abs(term) < 5e-11) phase = 'ready';
          }
          function step() {
            if (phase === 'series') { addTerm(); refresh(true); }
            else if (phase === 'ready') finalize();
          }
          function finalize() {
            if (phase === 'done') return;
            phase = 'done';
            ops += 2;                              // ×2、÷√π
            refresh(true);
            const phiKey = keys.querySelector('[data-k="Φ"]');
            if (phiKey) { phiKey.className = 'ck lit series-fresh'; phiKey.title = ''; }
            if (!told) { told = true; solved(); }
          }
          function reset() {
            rows.length = 0; term = x; sum = 0; n = 0; ops = 2; phase = 'series';
            const phiKey = keys.querySelector('[data-k="Φ"]');
            if (phiKey) phiKey.className = 'ck off';
            refresh(false);
          }
          const fmtTerm = t => {
            const v = Math.abs(t), e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e);
            return (t < 0 ? '− ' : '+ ') + m.toFixed(6) + (e ? ' × 10' + sup(e) : '');
          };
          const truthS = TRUE_S.toFixed(10);
          function litSum(s) {
            const str = s.toFixed(10);
            let m = 0;
            while (m < str.length && str[m] === truthS[m]) m++;
            return '<b>' + U.esc(str.slice(0, m)) + '</b>' + U.esc(str.slice(m)) + '<small>' + Math.max(0, m - 2) + ' 位</small>';
          }
          function refresh(anim) {
            tape.innerHTML = '';
            [['σ = √(100 × ¼)', '5'], ['z = (60.5 − 50) ÷ σ', '2.1'], ['x = z ÷ √2', x.toFixed(10)], ['x² = x × x', x2.toFixed(3)]]
              .forEach(([a, b]) => tape.appendChild(el('div', { class: 'tp-line tp-x', html: '<span>' + a + '</span><span>' + b + '</span>' })));
            rows.forEach((r, i) => tape.appendChild(el('div', { class: 'tp-line' + (anim && phase !== 'done' && i === rows.length - 1 ? ' fresh' : '') },
              el('span', { class: 'tp-k', html: U.tex('t_{' + r.n + '}') }),
              el('span', { class: 'tp-t', text: fmtTerm(r.term) }),
              el('span', { class: 'tp-s', html: litSum(r.sum) }))));
            const P = sum * 2 / SQPI10;
            if (phase === 'done') {
              tape.appendChild(el('div', { class: 'tp-line tp-x series-res series-ans' + (anim ? ' fresh' : ''), html: '<span>P = S × 2 ÷ √π（√π = 1.7724538509）</span><span>' + P.toFixed(10) + '</span>' }));
              tape.appendChild(el('div', { class: 'tp-line tp-x series-res' + (anim ? ' fresh' : ''), html: '<span>精确值：21 个二项式概率之和</span><span>' + EXACT.toFixed(10) + '</span>' }));
            }
            tape.scrollTop = tape.scrollHeight;
            const [ex, val] = disp.children;
            if (phase === 'done') { ex.textContent = 'P ≈ 2Φ(2.1) − 1 · 共 ' + ops + ' 次四则运算'; val.textContent = P.toFixed(10); }
            else if (rows.length) { ex.textContent = 'S = t₀ + … + t' + sub(n - 1) + ' · ' + ops + ' 次四则运算'; val.textContent = sum.toFixed(10); }
            else { ex.textContent = '还没开始'; val.textContent = '—'; }
            next.setLabel(phase === 'series' ? '下一项' : '× 2 ÷ √π', 'step');
            next.disabled = phase === 'done';
            all.disabled = phase === 'done';
          }
          function solved() {
            const P = sum * 2 / SQPI10;
            const tmp = el('div');
            tmp.appendChild(W.callout(null, {
              kind: 'good', title: '终极问题 · 已解答',
              text: `加到 $t_{${n - 1}}$，下一项已经小于 $10^{-10}$，所以 $$S=\\int_0^{x}\\e^{-t^2}dt=${sum.toFixed(10)}$$ **第四步**，乘 $2$、除以 $\\sqrt\\pi=1.7724538509$（第七章）：$$P\\approx${P.toFixed(10)}\\approx\\mathbf{${(P * 100).toFixed(2)}\\%}$$`,
            }));
            U.paras(tmp, [
              `**第五步，对照精确值。**把 21 个二项式概率 $\\binom{100}{k}\\big/2^{100}$（$k=40,\\dots,60$）一个个加起来，得到 $${EXACT.toFixed(10)}$，即 $${(EXACT * 100).toFixed(2)}\\%$。两者只差约 $${((EXACT - P) * 100).toFixed(2)}$ 个百分点——差在"用一条光滑的曲线，代替一根根柱子"。`,
              `整张草稿只用了 ${ops} 次加减乘除。计算器上的 **Φ 键**（标准正态分布函数）亮了：$P\\approx2\\Phi(2.1)-1$。`,
            ]);
            tmp.appendChild(el('div', { class: 'btn-row' }, W.btn('收下最后一张卡', () => ctx.award('i8-finale'), { kind: 'primary', small: true, icon: 'cards' })));
            U.paras(tmp, ['卷一把整体拆成一个个瞬间，看清每一瞬的变化；卷二把无数个瞬间重新加起来。一个问"此刻有多快"，一个问"一共有多少"——基本定理说，它们是同一枚硬币的两面。']);
            L.h(tmp, '全卷手记');
            [
              '**分割求和**：面积 $\\approx\\sum f(x_i)\\,\\Delta x$，切得越细越准；中点比端点准得多。',
              '**定积分**：$\\int_a^bf(x)\\,dx$ 是矩形和的极限；面积可以带符号，面积也就是概率。',
              '**基本定理**：$\\frac{d}{dx}\\int_a^xf(t)\\,dt=f(x)$，$\\int_a^bf=F(b)-F(a)$——求面积变成找原函数。',
              '**原函数**：换元、分部是链式法则与乘法法则倒过来；可 $\\e^{-x^2}$ 没有初等原函数。',
              '**体积**：$V=\\int A(x)\\,dx$；壳层法 $\\int2\\pi r\\,h(r)\\,dr$ 算出钟形山的体积 $\\pi(1-\\e^{-R^2})$。',
              '**反常积分**：$\\int_a^\\infty f=\\lim\\limits_{b\\to\\infty}\\int_a^bf$；整座钟形山的体积恰好是 $\\pi$。',
              '**高斯积分**：同一座山两种切法，$\\int_{-\\infty}^{\\infty}\\e^{-x^2}dx=\\sqrt\\pi$。',
              '**逐项积分**：写不出原函数，就展开成幂级数一项一项地积——只用加减乘除，$P(40\\le X\\le60)\\approx96.43\\%$。',
            ].forEach(t => tmp.appendChild(el('ul', { class: 'note-1' }, el('li', { html: U.md(t) }))));
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
          }
          refresh(false);
        },
      },

      /* ================= 10 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：点亮 Φ 键',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '写不出原函数的曲线，面积照样能一位一位算出来：把被积函数展开成幂级数，**一项一项地积**——1733 年的棣莫弗就是这样算的。没有级数可用时，还有梯形、辛普森（开普勒的酒桶公式）和不怕维数的随机撒点。',
              '终极问题有了答案：抛 100 枚硬币，正面朝上的个数落在 40 到 60 之间的概率约为 **96.43%**（精确值 96.48%）。八块拼图全部到齐，计算器上的 Φ 键亮了。',
            ],
            extra(t) { t.appendChild(el('div', { class: 'fig calc-mini' }, seriesKeys(['√', 'π', 'sin', 'Φ']))); },
            notes: [
              '**逐项积分**：$\\e^{-t^2}=\\sum\\frac{(-t^2)^n}{n!}$，一项一项地积：$\\int_0^x\\e^{-t^2}dt=x-\\frac{x^3}{3}+\\frac{x^5}{10}-\\cdots$。',
              '**加到第几项**：交错级数停在哪里，误差就不超过下一项；$x$ 大时项先变大再变小，要多加几项。',
              '**数值积分**：梯形误差约 $\\propto1/n^2$，辛普森约 $\\propto1/n^4$；随机撒点约 $\\propto1/\\sqrt N$，却不怕维数高。',
              '**由积分定义的函数**：$\\operatorname{erf}x=\\frac{2}{\\sqrt\\pi}\\int_0^x\\e^{-t^2}dt$，$\\Phi(z)=\\frac12\\big(1+\\operatorname{erf}\\frac{z}{\\sqrt2}\\big)$；尾部改用连分式或有理逼近。',
              '**终极问题**：$\\mu=50$，$\\sigma=5$，修正后 $z=\\pm2.1$，$P\\approx2\\Phi(2.1)-1=96.43\\%$（精确值 $96.48\\%$）。',
            ],
            next: '这一卷到这里就结束了。钟形曲线还会再出现：许多独立的小随机量加在一起，总和的分布都会贴近它——这就是概率论里的**中心极限定理**，棣莫弗的发现是它最早的一个特例。',
          });
        },
      },
    ],
  });
})();
