/* =========================================================
   卷二 · 积分 —— 分卷定义：终极问题、拼图、封面
   ---------------------------------------------------------
   终极问题：抛 100 枚硬币，正面朝上的个数落在 40 到 60 之间的概率是多少？
   1733 年棣莫弗发现，它就是钟形曲线下的一块面积。这一卷从"切成细条"开始，
   经过定积分、基本定理、换元、体积、反常积分，算出钟形曲线下的总面积 √π，
   最后逐项积分，只用加减乘除得到 96.43%（精确值 96.48%）。
   之后加载的章节都归入这一卷（js/vol2/c0…c8）。
   ========================================================= */
(function () {
  'use strict';

  /**
   * 封面长动画（30 秒一轮）：
   * 钟形曲线下，中点矩形一次次对半细分（n = 2 → 128），矩形面积之和收敛到 1.7724538…；
   * 随后一条竖线从左往右扫，身后的面积填满，紫色的累积曲线（面积随 x 的变化）长成一条 S 形，
   * 读数停在 √π。
   */
  function bellArt(cv) {
    const c = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    function size() {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    size();
    const ro = new ResizeObserver(size); ro.observe(cv); U.onDispose(() => ro.disconnect());
    const f = x => Math.exp(-x * x);
    const SQRTPI = Math.sqrt(Math.PI);
    // 累积面积 ∫_{-3}^{x} e^{-t²} dt（预先算好一张表，画 S 曲线用）
    const TAB = [], TN = 600, XA = -3.2, XB = 3.2;
    { let s = 0; TAB.push(0); for (let i = 1; i <= TN; i++) { const x0 = XA + (XB - XA) * (i - 1) / TN, x1 = XA + (XB - XA) * i / TN; s += (f(x0) + 4 * f((x0 + x1) / 2) + f(x1)) / 6 * (x1 - x0); TAB.push(s); } }
    const F = x => { const u = U.clamp((x - XA) / (XB - XA) * TN, 0, TN); const i = Math.min(TN - 1, Math.floor(u)); return TAB[i] + (TAB[i + 1] - TAB[i]) * (u - i); };
    const NS = [2, 4, 8, 16, 32, 64, 128];
    const STEP = 2.6, CYCLE = 30, SWEEP0 = NS.length * STEP + 0.6, SWEEP = 8.2;
    const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
    const NUMF = 'KaTeX_Main, "Times New Roman", serif';

    U.loop((dt, t) => {
      if (!W) return;
      const P = Theme.stage;
      const A = (col, a) => { const save = Theme.c; Theme.c = P; const r = Theme.a(col, a); Theme.c = save; return r; };
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const narrow = W < 980;
      const x0s = narrow ? W * 0.05 : W * 0.47, x1s = narrow ? W * 0.95 : W * 0.97;
      const base = narrow ? H * 0.9 : H * 0.74;
      const hgt = narrow ? Math.min(H * 0.17, 130) : Math.min(H * 0.44, 340);
      const xr = [-3.2, 3.2];
      const sc = (x1s - x0s) / (xr[1] - xr[0]);
      const PX = x => x0s + (x - xr[0]) * sc, PY = y => base - y * hgt;
      const tau = t % CYCLE;
      const fadeOut = 1 - U.smooth((tau - (CYCLE - 1.6)) / 1.4);
      const fadeIn = U.smooth(tau / 1.2);
      const k = fadeOut * fadeIn;

      // 地平线与极淡的刻度
      c.lineWidth = 1;
      c.strokeStyle = A('#7f8aa3', 0.16);
      c.beginPath(); c.moveTo(x0s - 20, Math.round(base) + .5); c.lineTo(W, Math.round(base) + .5); c.stroke();
      c.fillStyle = A('#7f8aa3', 0.3);
      for (let x = -3; x <= 3; x++) { const px = Math.round(PX(x)) + .5; c.fillRect(px - .5, base + 4, 1, 5); }

      // 第一段：中点矩形一次次对半细分
      let sum = 0, nNow = 0;
      if (tau < SWEEP0 + 1.2) {
        const kk = Math.min(NS.length - 1, Math.floor(tau / STEP));
        const local = U.clamp((tau - kk * STEP) / STEP, 0, 1);
        const n = NS[kk], prev = kk ? NS[kk - 1] : 1;
        nNow = n;
        const split = U.smooth(local / 0.45);              // 由上一层的矩形"裂开"成这一层
        const a = -3, b = 3, dx = (b - a) / n;
        const vanish = 1 - U.smooth((tau - SWEEP0) / 1.2);
        for (let i = 0; i < n; i++) {
          const xl = a + i * dx, xm = xl + dx / 2;
          const hNew = f(xm);
          const j = Math.floor(i * prev / n), dxp = (b - a) / prev;
          const hOld = f(a + j * dxp + dxp / 2);
          const h = kk ? hOld + (hNew - hOld) * split : hNew * split;
          sum += hNew * dx;
          const px0 = PX(xl), px1 = PX(xl + dx), py = PY(h);
          const gap = n > 40 ? 0 : 1;
          c.fillStyle = A(P.blue, 0.13 * k * vanish);
          c.fillRect(px0 + gap, py, px1 - px0 - gap * 2, base - py);
          if (n <= 64) {
            c.strokeStyle = A(P.gold, (n > 32 ? 0.3 : 0.55) * k * vanish);
            c.lineWidth = 1;
            c.strokeRect(Math.round(px0 + gap) + .5, Math.round(py) + .5, Math.max(0, Math.round(px1 - px0 - gap * 2) - 1), Math.max(0, Math.round(base - py) - 1));
          }
        }
      }

      // 第二段：一条竖线扫过，身后的面积填满，紫色累积曲线长成 S 形
      const sw = U.clamp((tau - SWEEP0) / SWEEP, 0, 1);
      if (sw > 0) {
        const xs = -3 + 6 * U.smoother(sw);
        c.beginPath();
        c.moveTo(PX(-3.2), base);
        for (let x = -3.2; x <= xs; x += 0.02) c.lineTo(PX(x), PY(f(x)));
        c.lineTo(PX(xs), PY(f(xs)));
        c.lineTo(PX(xs), base);
        c.closePath();
        c.fillStyle = A(P.blue, 0.2 * k);
        c.fill();
        // 累积曲线（缩放到与钟形同高：面积 √π 对应峰高 1）
        c.beginPath();
        for (let x = -3.2; x <= xs; x += 0.02) { const px = PX(x), py = PY(F(x) / SQRTPI); if (x === -3.2) c.moveTo(px, py); else c.lineTo(px, py); }
        c.strokeStyle = A(P.violet, 0.16 * k); c.lineWidth = 7; c.stroke();
        c.strokeStyle = A(P.violet, 0.9 * k); c.lineWidth = 1.8; c.stroke();
        // 扫动的竖线
        c.strokeStyle = A(P.accent, 0.85 * k * (1 - U.smooth((sw - 0.92) / 0.08)));
        c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(Math.round(PX(xs)) + .5, PY(f(xs)) - 8); c.lineTo(Math.round(PX(xs)) + .5, base); c.stroke();
        sum = F(xs);
      }

      // 曲线本身：左端渐隐融进标题区
      const fade = c.createLinearGradient(x0s, 0, x0s + Math.min(160, W * 0.14), 0);
      fade.addColorStop(0, A(P.blue, 0)); fade.addColorStop(1, A(P.blue, 0.95));
      c.beginPath();
      for (let px = x0s; px <= x1s; px += 2) { const x = xr[0] + (px - x0s) / sc; const py = PY(f(x)); if (px === x0s) c.moveTo(px, py); else c.lineTo(px, py); }
      c.strokeStyle = A(P.blue, 0.1); c.lineWidth = 9; c.stroke();
      c.strokeStyle = fade; c.lineWidth = 1.8; c.stroke();

      // 读数：矩形和 / 扫过的面积，最后停在 √π
      // 读数放在曲线左上方的空白里（右上角是竖排的题词）
      const rx = narrow ? PX(1.0) : PX(-3.05), ry = narrow ? PY(1.02) : PY(0.9);
      c.textBaseline = 'alphabetic';
      c.textAlign = 'left';
      c.globalAlpha = k;
      c.font = '500 ' + (narrow ? 12 : 13) + 'px ' + MONO;
      c.fillStyle = A(P.muted || '#8b95a8', 0.9);
      const lbl = sw > 0 ? '面积' : 'n = ' + nNow;
      c.fillText(lbl, rx, ry - 22);
      c.font = '500 ' + (narrow ? 17 : 21) + 'px ' + MONO;
      c.fillStyle = sw > 0 ? A(P.violet, 1) : A(P.gold, 1);
      c.fillText(sum.toFixed(10), rx, ry);
      const done = U.smooth((sw - 0.96) / 0.04);
      if (done > 0) {
        c.globalAlpha = k * done;
        c.font = 'italic 400 ' + (narrow ? 20 : 26) + 'px ' + NUMF;
        c.fillStyle = A(P.ink, 0.95);
        const w = c.measureText(sum.toFixed(10)).width;
        c.fillText('= √π', rx + w + 12 + (narrow ? 0 : 4), ry + 1);
      }
      c.globalAlpha = 1;
    });
  }

  Book.volume({
    id: 'v2', no: '卷二', name: '积分', sub: '一部关于累积的互动之书',
    question: '抛 100 枚硬币，正面朝上的个数落在 40 到 60 之间的概率是多少？',
    questionMd: '抛 100 枚硬币，正面朝上的个数落在 40 到 60 之间的概率是多少？——1733 年，棣莫弗发现它就是钟形曲线下的一块面积。',
    lede: '抛 100 枚硬币，正面朝上的个数落在 40 到 60 之间，<br>概率是多少？1733 年，棣莫弗发现：它就是钟形曲线下的一块面积。<br>带着这个问题，我们从"切成细条"一路走到 √π。',
    motto: ['积少成多', '无穷多个无穷小'],
    legend: [['blue', '被积函数 · 面积'], ['gold', '分割 · dx'], ['violet', '累积 · 原函数'], ['accent', '扫动的竖线']],
    quest: [
      { ch: 'riemann', key: 'Σ', title: '一条一条加起来', text: '面积 ≈ 许多细矩形之和，切得越细越准' },
      { ch: 'integral', key: '∫', title: '面积的确切定义', text: '定积分：矩形和的极限 $\\int_a^b f(x)\\,dx$' },
      { ch: 'ftc', key: 'F′', title: '面积怎样变化', text: '基本定理：面积函数的导数就是高度，$\\int_a^b f=F(b)-F(a)$' },
      { ch: 'antideriv', key: 'u', title: '倒着求导', text: '换元：$\\int 2x\\,\\mathrm{e}^{-x^2}dx=-\\mathrm{e}^{-x^2}+C$；可 $\\mathrm{e}^{-x^2}$ 本身没有初等原函数' },
      { ch: 'volume', key: 'V', title: '一层一层的壳', text: '壳层法：钟形山的体积 $=\\int 2\\pi r\\,\\mathrm{e}^{-r^2}dr$' },
      { ch: 'improper', key: '∞', title: '伸向无穷的面积', text: '反常积分：整座钟形山的体积恰好是 $\\pi$' },
      { ch: 'gauss', key: '√π', title: '钟形曲线下的面积', text: '同一座山切两种方式：$\\left(\\int\\mathrm{e}^{-x^2}dx\\right)^2=\\pi$' },
      { ch: 'series', key: 'Φ', title: '点亮 Φ 键', text: '逐项积分，只用加减乘除：$P(40\\le X\\le 60)\\approx 96.43\\%$' },
    ],
    art: bellArt,
  });
})();
