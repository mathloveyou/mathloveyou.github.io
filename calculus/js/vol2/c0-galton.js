/* =========================================================
   卷二 · 序章 · 一块钉板 —— 终极问题
   幕：1 一块钉板（叙事） 2 抛 100 枚硬币（探索，关卡） 3 路线图（叙事）
   终极问题：抛 100 枚硬币，正面朝上的个数落在 40 到 60 之间的概率是多少？
   ——1733 年棣莫弗发现，它就是钟形曲线下的一块面积。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({
    id: 'i0-q', chapter: 'galton', name: '终极问题',
    formula: 'P(40\\le X\\le 60)=\\;?',
    desc: '抛 100 枚硬币，正面朝上的个数落在 40 到 60 之间的概率。到第八章，你会只用加减乘除把它算出来。',
  });

  /** C(n, k) 的精确值（BigInt） */
  function binomBig(n, k) {
    let c = 1n;
    for (let i = 0; i < k; i++) c = c * BigInt(n - i) / BigInt(i + 1);
    return c;
  }
  const groupDigits = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '<span class="g-sep"></span>');

  Book.chapter({
    id: 'galton', volume: 'v2',
    title: '一块钉板', subtitle: '终极问题：钟形曲线下的面积',
    blurb: '小球落过一排排钉子，堆成一座钟形的小山。抛硬币的概率，就藏在这条曲线下面。',
    question: '抛 100 枚硬币，正面朝上的个数落在 40 到 60 之间，**概率是多少？**',
    outro: '终极问题已经摆在面前：钟形曲线下的一块面积。下一章，从最朴素的办法开始——切成细条。',
    scenes: [
      /* ---------------- 1 ---------------- */
      {
        id: 'board', kind: 'story', title: '一块钉板',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '19 世纪 70 年代，英国学者高尔顿做了一块木板：上面钉着一排排钉子，下面是一格格的槽。小球从顶上落下，每碰到一颗钉子，就向左或向右弹开——两边的机会一样大。',
            '单看一个小球，它落进哪一格完全说不准。可是放下几百个，槽里总会堆出同一个形状：中间高、两边低、左右对称，像一口钟。',
            '每碰一颗钉子，就像抛一次硬币：向右是"正面"，向左是"反面"。12 排钉子就是抛 12 次硬币；小球落进第几格，就是正面出现了几次。',
          ]);
          W.callout(text, {
            kind: 'think', title: '一个人说不准，一千个人说得准',
            text: '每一次弹跳都是随机的，堆出来的形状却几乎每次都一样。这条钟形曲线，以后会在考试分数、身高、测量误差里一次次出现。',
          });
          U.paras(text, [
            '这一卷要回答的问题，就藏在这条曲线下面。',
          ]);

          // ---- 钉板模拟 ----
          let R = 12;
          let bins = new Array(R + 1).fill(0), total = 0;
          let balls = [];            // { path:[±1…], t0 }
          let queue = 0, rate = 0, showCurve = true, simT = 0, acc = 0;
          const SPEED = 7;           // 每秒落过几排
          const F = W.figure(fig, { title: '高尔顿钉板', legend: [['gold', '小球'], ['blue', '每格的个数'], ['blue', '钟形曲线', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -8, xmax: 8, ymin: -9, ymax: 14, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C();
              const top = R + 0.8, H = R * 0.62;            // 槽的高度（世界单位）
              const sx = 12 / Math.max(R, 6);               // 横向缩放：让 R 排正好占满宽度
              const X = x => x * sx;
              // 钉子
              for (let r = 1; r <= R; r++) {
                const y = top - r;
                for (let j = 0; j < r; j++) p.dot(X(-(r - 1) / 2 + j), y, { r: 2, color: c.ink2, alpha: .55, glow: false, ring: 0 });
              }
              // 槽：竖线分隔 + 柱子
              const peak = Math.max(4, ...bins);
              const expect = k => total * V2.binomPMF(R, k);
              const scaleY = H / Math.max(peak, expect(Math.floor(R / 2)) * 1.08);
              for (let k = 0; k <= R; k++) {
                const x0 = X(-R / 2 + k - 0.5), x1 = X(-R / 2 + k + 0.5);
                const h = bins[k] * scaleY;
                if (h > 0) p.rect(x0 + 0.04, -H - 0.2, x1 - x0 - 0.08, h, { fill: c.blue, fillAlpha: .3, color: c.blue, width: 1, alpha: .7 });
                p.seg(x0, -H - 0.2, x0, 0.2, { color: c.axis, width: 1, alpha: .5, glow: false });
              }
              p.seg(X(-R / 2 + R + 0.5), -H - 0.2, X(-R / 2 + R + 0.5), 0.2, { color: c.axis, width: 1, alpha: .5, glow: false });
              p.seg(X(-R / 2 - 0.5), -H - 0.2, X(R / 2 + 0.5), -H - 0.2, { color: c.axis, width: 1, alpha: .7, glow: false });
              // 钟形曲线：均值 0、标准差 √R/2，高度按"期望个数"缩放
              if (showCurve && total >= 20) {
                const sd = Math.sqrt(R) / 2;
                p.fn(x => -H - 0.2 + total * Math.exp(-(x / sx) * (x / sx) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI)) * scaleY,
                  { from: X(-R / 2 - 0.5), to: X(R / 2 + 0.5), color: c.blue, width: 1.8, dash: [6, 4] });
              }
              // 正在落的小球
              balls.forEach(b => {
                const s = (simT - b.t0) * SPEED;          // 已落过的排数（小数）
                if (s < 0) return;
                const r = Math.floor(s), f = s - r;
                let x = 0;
                for (let i = 0; i < Math.min(r, R); i++) x += b.path[i] * 0.5;
                let y;
                if (r < R) {
                  const nx = x + b.path[r] * 0.5;
                  const xx = U.lerp(x, nx, f);
                  y = top - r - f + 0.9 * f * (1 - f) + 0.35;   // 每次弹起一点
                  p.dot(X(xx), y, { r: 3.4, color: c.gold });
                } else {
                  const fall = (s - R) / 2.2;
                  y = top - R - 0.2 - fall * (H + 0.6);
                  p.dot(X(x), y, { r: 3.4, color: c.gold });
                }
              });
              p.labelPx('小球 ' + total, 10, 16, { size: 12, mono: true, color: c.muted });
            },
          });
          function spawn() {
            const path = [];
            for (let i = 0; i < R; i++) path.push(Math.random() < 0.5 ? -1 : 1);
            balls.push({ path, t0: simT });
          }
          let lastNow = 0;
          U.loop(() => {
            // 用真实的时间推进（帧率被压低时也不至于慢成定格），单步最多 0.25 秒
            const now = performance.now(), d = lastNow ? Math.min(0.25, (now - lastNow) / 1000) : 0;
            lastNow = now;
            if (!queue && !balls.length) return;
            simT += d;
            if (queue > 0) {
              acc += rate * d;
              while (acc >= 1 && queue > 0) { spawn(); acc -= 1; queue--; }
            }
            balls = balls.filter(b => {
              if ((simT - b.t0) * SPEED >= R + 2.2) {
                const k = b.path.filter(v => v > 0).length;
                bins[k]++; total++;
                return false;
              }
              return true;
            });
            p.request();
          });
          const drop = (n, secs) => { queue += n; rate = Math.max(rate, n / secs); if (!balls.length) acc = 1; };
          const row = el('div', { class: 'btn-row' },
            W.btn('放 1 个', () => drop(1, 0.2), { small: true }),
            W.btn('放 100 个', () => drop(100, 4), { small: true, kind: 'accent' }),
            W.btn('放 1000 个', () => drop(1000, 6), { small: true }),
            W.btn('清空', () => { bins = new Array(R + 1).fill(0); total = 0; balls = []; queue = 0; rate = 0; p.request(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const sl = W.slider({
            label: '钉子排数', min: 6, max: 16, step: 1, value: R, fmt: v => v + ' 排',
            onInput: v => { R = v; bins = new Array(R + 1).fill(0); total = 0; balls = []; queue = 0; rate = 0; p.request(); },
          });
          const cv = el('label', { class: 'toggle' }, el('input', { type: 'checkbox', checked: true }), el('span', { class: 'tg' }), el('span', { class: 'small', text: '钟形曲线' }));
          cv.querySelector('input').addEventListener('change', e => { showCurve = e.target.checked; p.request(); });
          F.controls.append(row, sl, cv);
          F.setCaption('每颗钉子前，小球向左、向右的机会各一半。放得越多，柱子的顶端越贴着那条虚线。');
          // 一进来先放两百个
          U.timeout(() => drop(200, 5), 600);
        },
      },

      /* ---------------- 2 ---------------- */
      {
        id: 'coins', kind: 'play', title: '抛 100 枚硬币', gate: true,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '把钉板换成硬币：一次抛 100 枚，数一数正面朝上的有几枚。可能是 0 到 100 之间的任何一个数，但最可能在 50 附近。',
          ]);
          W.callout(text, {
            kind: 'key', title: '终极问题',
            text: '抛 100 枚硬币，正面朝上的个数落在 **40 到 60** 之间的概率是多少？',
          });
          const after = el('div');
          W.quiz(text, {
            q: '先凭直觉猜一猜：',
            options: ['大约 50%', '大约 75%', '大约 96%', '大约 99.9%'],
            answer: 2, retry: true,
            hint: '40 到 60，已经把 50 两边各 10 枚都包进来了。再想想右边柱子的形状。',
            explain: '精确值是 **96.48%**——100 次里约有 96 次会落在这个范围。',
            onResult: () => {
              ctx.complete();
              const tmp = el('div');
              U.paras(tmp, [
                '可是这个 96.48% 是怎么来的？恰好 $k$ 枚正面的概率是 $\\binom{100}{k}\\big/2^{100}$。40 到 60 一共 21 种情况，要把 21 个这样的数加起来。',
                '其中最大的 $\\binom{100}{50}$ 是一个 30 位数（右边的读数），分母 $2^{100}$ 也是 31 位。在没有计算机的 1733 年，这样的加法几乎不可能完成。',
                '那一年，住在伦敦的数学家棣莫弗想到一条近路：把每个概率画成一根**宽为 1 的柱子**，柱子的面积就是概率。硬币越多，柱子的顶端越贴近一条光滑的**钟形曲线**——打开右边的"钟形曲线"看看。',
              ]);
              W.keybox(tmp, {
                title: '棣莫弗的近路',
                tex: '\\begin{aligned}P(40\\le X\\le 60)&=\\text{21 根柱子的面积}\\\\&\\approx\\text{钟形曲线下 }39.5\\text{ 到 }60.5\\text{ 的面积}\\end{aligned}',
                note: '每根柱子占据 $k-0.5$ 到 $k+0.5$，所以 40 到 60 这 21 根，正好盖住 39.5 到 60.5。',
              });
              U.paras(tmp, ['于是问题变成：**一条曲线下面的面积，到底怎么求？**这正是"积分"要做的事。']);
              const els = Array.from(tmp.children);
              if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
              showCurve = true; cb.checked = true; p.request();
            },
          });
          text.appendChild(after);

          // ---- 二项分布的柱状图 ----
          let n = 100, showCurve = false;
          const range = () => [Math.ceil(0.4 * n - 1e-9), Math.floor(0.6 * n + 1e-9)];
          const F = W.figure(fig, { title: '抛 $n$ 枚硬币：正面个数的概率', legend: [['blue', '40%–60% 之间的柱子'], ['blue', '钟形曲线', 'dash']] });
          const p = new Plot(F.body, {
            xmin: 25, xmax: 75, ymin: -0.006, ymax: 0.09, height: 300, grid: false,
            xstep: 10, ystep: 0.02, xfmt: v => String(Math.round(v)), yfmt: v => (v * 100).toFixed(0) + '%',
            draw(p) {
              const c = C();
              const [lo, hi] = range();
              const sd = Math.sqrt(n) / 2, mu = n / 2;
              for (let k = Math.max(0, Math.floor(p.v.xmin)); k <= Math.min(n, Math.ceil(p.v.xmax)); k++) {
                const h = V2.binomPMF(n, k);
                const inside = k >= lo && k <= hi;
                p.rect(k - 0.5 + 0.06, 0, 0.88, h, inside
                  ? { fill: c.blue, fillAlpha: .32, color: c.blue, width: 1, alpha: .8 }
                  : { fill: c.ink2, fillAlpha: .1, color: c.axis, width: 1, alpha: .5 });
              }
              if (showCurve) {
                p.fn(x => Math.exp(-(x - mu) * (x - mu) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI)), { color: c.blue, width: 2, dash: [7, 4] });
                p.vline(lo - 0.5, { color: c.gold, dash: [3, 4], width: 1.2 });
                p.vline(hi + 0.5, { color: c.gold, dash: [3, 4], width: 1.2 });
              }
            },
          });
          function fitView() {
            const sd = Math.sqrt(n) / 2, mu = n / 2;
            const a = Math.max(-0.5, mu - 4.4 * sd), b = Math.min(n + 0.5, mu + 4.4 * sd);
            const top = V2.binomPMF(n, Math.floor(n / 2)) * 1.18;
            p.o.xstep = n >= 60 ? 10 : n >= 24 ? 5 : n >= 12 ? 2 : 1;
            p.o.ystep = top > 0.25 ? 0.1 : top > 0.12 ? 0.05 : 0.02;
            p.setView(a, b, -top * 0.06, top);
          }
          const sl = W.slider({ label: '硬币个数 $n$', min: 4, max: 100, step: 2, value: n, onInput: v => { n = v; fitView(); refresh(); } });
          const cb = el('input', { type: 'checkbox' });
          const cv = el('label', { class: 'toggle' }, cb, el('span', { class: 'tg' }), el('span', { class: 'small', text: '钟形曲线' }));
          cb.addEventListener('change', () => { showCurve = cb.checked; p.request(); });
          F.controls.append(sl, cv);
          F.setCaption('每根柱子宽 1、高是概率，所以面积就是概率。蓝色的是 $40\\%n$ 到 $60\\%n$ 之间的那些。');
          const ro = W.readouts(fig);
          const rP = W.readout('蓝色柱子的面积之和', { parent: ro, color: 'blue' });
          const rC = W.readout('最高那根的分子 $\\binom{n}{n/2}$', { parent: ro });
          function refresh() {
            const [lo, hi] = range();
            rP.set((V2.binomRange(n, lo, hi) * 100).toFixed(2) + '%');
            rC.set('<span class="g-num">' + groupDigits(binomBig(n, Math.floor(n / 2)).toString()) + '</span>');
            p.request();
          }
          fitView();
          refresh();
          if (!document.getElementById('css-v2-galton')) {
            document.head.appendChild(el('style', { id: 'css-v2-galton', text:
              '.g-num{font-size:12.5px;letter-spacing:0;word-break:break-all;white-space:normal}.g-sep{display:inline-block;width:.18em}' +
              '.readout:has(.g-num){flex:1 1 100%;min-width:0}.readout:has(.g-num) .r-value{white-space:normal}' }));
          }
        },
      },

      /* ---------------- 3 ---------------- */
      {
        id: 'route', kind: 'story', title: '路线图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '求曲线下的面积，古希腊人就在想了：阿基米德把抛物线下的一块切成三角形，一块块加起来。',
            '17 世纪，牛顿和莱布尼茨发现：**求面积和求切线是同一件事的两面**。卷一学的导数，在这里要倒过来用。研究"累积"的这一半学问，叫作**积分**。',
            '可钟形曲线偏偏刁钻：它的原函数写不出来。我们要绕好几个弯——把曲线转成一座山，让它伸向无穷远，再把它展开成无穷多项……',
            '右边是路线：八章，八块拼图。走完它，你会只用加减乘除，把这个概率算到小数点后好几位。',
          ]);
          const take = el('div', { class: 'btn-row' }, W.btn('收下「终极问题」卡', () => { ctx.award('i0-q'); }, { kind: 'primary', small: true, icon: 'cards' }));
          text.appendChild(take);
          Book.quest(fig, { upTo: 'galton', title: '八块拼图' });
        },
      },
    ],
  });
})();
