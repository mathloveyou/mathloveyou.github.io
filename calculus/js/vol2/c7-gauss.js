/* =========================================================
   卷二 · 第七章 · 一座山，两种切法 —— 高斯积分：钟形曲线下的面积
   幕：
   1 拉普拉斯与高斯（叙事）
   2 一座山，两种切法（讲解）
   3 一片一片叠起来（探索）
   4 A² = π（讲解）                         → 卡：高斯积分
   5 把面积变成 1（讲解）                   → 卡：正态分布、68–95–99.7
   6 高斯模糊（应用 · 图像处理）
   7 圆环的面积（高观点，两节）
   8 阶乘里的 √(2π)（趣题）                 → 卡：斯特林公式
   9 钟形曲线测验（挑战，3 星）
  10 里程碑：钟形曲线下的面积（收获）
   ＋ 长镜头「从一条曲线到一座山」插在第 2 幕之后（js/vol2/films/g7-gauss.js），全章共 11 幕
   三维画面：钟形山 z = e^{-(x²+y²)} 用"画家算法"从远到近画——一叠竖直薄片（切片）
   或一圈圈圆柱壳（剥壳），前面的挡住后面的。竖直方向放大 1.4 倍只为看得清楚，
   所有读数都按真实高度计算。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TAU = Math.PI * 2;
  const SQRTPI = Math.sqrt(Math.PI);
  const bell = x => Math.exp(-x * x);

  Book.card({ id: 'i7-gauss', chapter: 'gauss', name: '高斯积分', formula: '\\int_{-\\infty}^{\\infty}\\e^{-x^2}\\,dx=\\sqrt{\\pi}', desc: '同一座钟形山切两种方式：剥壳得 $\\pi$，切片得 $A^2$，所以 $A=\\sqrt\\pi\\approx1.7724538509$。' });
  Book.card({ id: 'i7-normal', chapter: 'gauss', name: '正态分布', formula: '\\dfrac{1}{\\sigma\\sqrt{2\\pi}}\\,\\e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}', desc: '中心 $\\mu$、标准差 $\\sigma$ 的钟形曲线；换元 $x=\\mu+\\sigma\\sqrt2\\,u$ 让总面积等于 1。' });
  Book.card({ id: 'i7-689', chapter: 'gauss', name: '68–95–99.7', formula: 'P(|Z|<1,2,3)\\approx68\\%,\\,95\\%,\\,99.7\\%', desc: '离中心 1、2、3 个标准差以内的面积，与 $\\mu$、$\\sigma$ 无关。' });
  Book.card({ id: 'i7-stirling', chapter: 'gauss', name: '斯特林公式', formula: 'n!\\approx\\sqrt{2\\pi n}\\,\\Big(\\dfrac{n}{\\e}\\Big)^n', desc: '阶乘里也藏着钟形曲线的 $\\sqrt\\pi$；两边之比约为 $1+\\frac{1}{12n}$。' });

  /* ---------- 小工具 ---------- */
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  /** 科学记数：2.2×10⁻¹⁶ */
  const sci = (x, d = 1) => {
    if (x === 0) return '0';
    if (!isFinite(x)) return U.fmt(x);
    const ax = Math.abs(x);
    if (ax >= 1e-3 && ax < 1e5) return U.sig(x, d + 1);
    const [m, e] = x.toExponential(d).split('e');
    return m.replace('-', '−') + '×10' + String(+e).split('').map(ch => SUP[ch] || ch).join('');
  };
  /** 与真值逐位比较：已经对上的位用绿色 */
  const matchHtml = (s, truth) => {
    let m = 0;
    while (m < s.length && m < truth.length && s[m] === truth[m]) m++;
    return '<span style="color:var(--green)">' + U.esc(s.slice(0, m)) + '</span>' + U.esc(s.slice(m));
  };
  const hexRgb = (h, d) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(h || '').trim());
    if (!m) return d;
    const n = parseInt(m[1], 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  };
  /** 四角星：望远镜里的"真实位置" */
  function sparkle(p, x, y, col, r = 7) {
    const X = p.X(x), Y = p.Y(y);
    p.px(g => {
      g.fillStyle = col;
      g.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * 0.3 : r; g.lineTo(X + rr * Math.cos(a), Y + rr * Math.sin(a)); }
      g.closePath(); g.fill();
    });
  }

  /* =========================================================
     三维：钟形山
     ========================================================= */
  const RM = 2.3;            // 画出来的山的半径：再往外，山高不到 0.6%
  const ZS = 1.4;            // 竖直方向的放大，只为看得清楚

  /**
   * 按画布大小定相机。o: { yaw, pitch, R, square（方形底座）, ref（离轴 ref 处、高 1 的点也要放得下）, margin, wpad }
   * 圆形底座的投影与转角无关，所以拖动转圈时画面大小不变。
   */
  function cam3(p, o = {}) {
    const R = o.R || RM, zs = ZS;
    const yaw = o.yaw != null ? o.yaw : -0.5, pitch = o.pitch != null ? o.pitch : 0.42;
    const sp = Math.sin(pitch), cp = Math.cos(pitch);
    let hx = R, yr = R;
    if (o.square) { hx = R * (Math.abs(Math.cos(yaw)) + Math.abs(Math.sin(yaw))); yr = hx; }
    let top = yr * sp;
    const bot = -yr * sp;
    for (let i = 0; i <= 48; i++) { const r = R * i / 48; top = Math.max(top, zs * Math.exp(-r * r) * cp + r * sp); }
    if (o.ref) top = Math.max(top, zs * cp + o.ref * sp);
    if (o.axes !== false) top = Math.max(top, zs * 1.2 * cp + 0.06);      // z 轴的箭头也要露出来
    const m = o.margin || [14, 14, 14, 12];
    const w = Math.max(10, p.W - m[0] - m[2]), h = Math.max(10, p.H - m[1] - m[3]);
    const sc = Math.max(1, Math.min(w / (2 * hx * (o.wpad || 1.16)), h / Math.max(0.2, top - bot)));
    const cam = V2.cam({ yaw, pitch, scale: sc, cx: m[0] + w / 2, cy: m[1] + h / 2 + (top + bot) / 2 * sc });
    return { P: (x, y, z) => cam.P(x, y, z * zs), yaw, pitch, sc, R };
  }
  /** 屏幕上的小箭头（像素坐标，从 a 指向 b） */
  function head(p, a, b, color, alpha, size = 7) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    if (L < 3 || alpha <= 0) return;
    const ux = dx / L, uy = dy / L;
    p.px(g => {
      g.globalAlpha = alpha * p.ga;
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(b[0], b[1]);
      g.lineTo(b[0] - ux * size - uy * size * 0.42, b[1] - uy * size + ux * size * 0.42);
      g.lineTo(b[0] - ux * size + uy * size * 0.42, b[1] - uy * size - ux * size * 0.42);
      g.closePath(); g.fill();
    });
  }
  function arrow3(p, cam, a, b, o) {
    V2.line3(p, cam, [a, b], o);
    const A = cam.P(a[0], a[1], a[2]), B = cam.P(b[0], b[1], b[2]);
    head(p, A, B, o.color, o.alpha != null ? o.alpha : 1, 8);
  }
  /** 坐标轴 x、y、z（先画：被山挡住的部分自然看不见） */
  function axes3(p, cam, o = {}) {
    const c = C(), a = o.alpha != null ? o.alpha : 0.85, L = cam.R + 0.34;
    const list = [['x', [-L, 0, 0], [L, 0, 0]], ['y', [0, -L, 0], [0, L, 0]], ['z', [0, 0, 0], [0, 0, 1.2]]];
    for (const [nm, a0, a1] of list) {
      V2.line3(p, cam, [a0, a1], { color: c.axis, width: 1, alpha: a, glow: false });
      const s = cam.P(a0[0], a0[1], a0[2]), e = cam.P(a1[0], a1[1], a1[2]);
      const b = cam.P(a1[0] - (a1[0] - a0[0]) * 0.05, a1[1] - (a1[1] - a0[1]) * 0.05, a1[2] - (a1[2] - a0[2]) * 0.05);
      head(p, b, e, c.axis, a);
      const dx = e[0] - s[0], dy = e[1] - s[1], n = Math.hypot(dx, dy);
      if (n > 40) p.texPx('ax-' + nm, nm, e[0] + (nm === 'z' ? 12 : dx / n * 12), e[1] + (nm === 'z' ? 4 : dy / n * 12), { color: 'muted', size: 15, alpha: a });
    }
  }
  /** 圆形底座 */
  function ground(p, cam, o = {}) {
    const c = C(), pts = [];
    for (let i = 0; i <= 96; i++) { const t = i / 96 * TAU; pts.push([cam.R * Math.cos(t), cam.R * Math.sin(t), 0]); }
    V2.poly3(p, cam, pts, { fill: c.blue, fillAlpha: o.fill != null ? o.fill : 0.035, color: c.axis, width: 1, alpha: 0.45, glow: false });
  }
  /** y = y0 处的一片截面：顶边是 k·e^{-x²}（k 默认 e^{-y0²}），x ∈ [−w, w]；o.mask 用底色挡住后面 */
  function sheet(p, cam, y0, o = {}) {
    const R = cam.R, w = o.w != null ? o.w : Math.sqrt(Math.max(0, R * R - y0 * y0));
    if (w < 0.03) return;
    const k = o.k != null ? o.k : Math.exp(-y0 * y0), n = o.n || 64;
    const top = [];
    for (let i = 0; i <= n; i++) { const x = -w + 2 * w * i / n; top.push([x, y0, k * Math.exp(-x * x)]); }
    const poly = top.concat([[w, y0, 0], [-w, y0, 0]]);
    if (o.mask) V2.poly3(p, cam, poly, { fill: C().panel, fillAlpha: o.mask });
    if (o.fill) V2.poly3(p, cam, poly, { fill: o.fill, fillAlpha: o.fillAlpha != null ? o.fillAlpha : 0.2 });
    if (o.color) V2.line3(p, cam, top, { color: o.color, width: o.width || 1.2, alpha: o.alpha, glow: o.glow, dash: o.dash });
  }
  /**
   * 一层圆柱壳（半径 r0 到 r1、高 h）的后半圈或前半圈。
   * 剥壳的阶梯山：后半圈从外往里画，前半圈从里往外画，正好前挡后。
   */
  function shellHalf(p, cam, r0, r1, h, half, o) {
    const N = 40, a0 = (half === 'back' ? 0 : Math.PI) - cam.yaw;
    const arc = (r, z, rev) => {
      const out = [];
      for (let i = 0; i <= N; i++) { const t = rev ? 1 - i / N : i / N, th = a0 + Math.PI * t; out.push([r * Math.cos(th), r * Math.sin(th), z]); }
      return out;
    };
    const c = C(), rim = arc(r1, h, false);
    if (o.ghost) { V2.line3(p, cam, rim, { color: c.blue, width: 1, alpha: o.alpha != null ? o.alpha : 0.2, glow: false }); return; }
    const mask = o.mask != null ? o.mask : 0.95, fa = o.fillAlpha != null ? o.fillAlpha : 0.18;
    if (half === 'front') {
      const wall = rim.concat(arc(r1, 0, true));
      V2.poly3(p, cam, wall, { fill: c.panel, fillAlpha: mask });
      V2.poly3(p, cam, wall, { fill: o.fill, fillAlpha: fa * 0.55 });
    }
    const top = r0 > 1e-9 ? rim.concat(arc(r0, h, true)) : rim.concat([[0, 0, h]]);
    V2.poly3(p, cam, top, { fill: c.panel, fillAlpha: mask });
    V2.poly3(p, cam, top, { fill: o.fill, fillAlpha: fa });
    V2.line3(p, cam, rim, { color: o.color || o.fill, width: o.width || 1, alpha: o.alpha != null ? o.alpha : 0.7, glow: false });
  }
  /** n 层圆柱壳叠成的阶梯山；style(k) 返回第 k 层的样式，null 表示只画一道虚的顶边 */
  function terraces(p, cam, n, style) {
    const dr = cam.R / n, H = k => bell((k + 0.5) * dr);
    for (let k = n - 1; k >= 0; k--) shellHalf(p, cam, k * dr, (k + 1) * dr, H(k), 'back', style(k) || { ghost: true });
    for (let k = 0; k < n; k++) shellHalf(p, cam, k * dr, (k + 1) * dr, H(k), 'front', style(k) || { ghost: true });
  }
  /** 屏幕点 (px,py) 投到"过 o、方向 d"的三维直线的屏幕像上，返回参数 t */
  function alongDir(cam, o, d, px, py) {
    const a = cam.P(o[0], o[1], o[2]), b = cam.P(o[0] + d[0], o[1] + d[1], o[2] + d[2]);
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    return L2 < 4 ? null : ((px - a[0]) * dx + (py - a[1]) * dy) / L2;
  }
  /** 拖动画面转动视角：左右拖改方位，上下拖改俯角 */
  function rotatable(p, view, o = {}) {
    let s = null;
    p.o.cursor = 'grab';
    p.pointer({
      down(x, y, e) { s = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch }; p.canvas.style.cursor = 'grabbing'; },
      move(x, y, down, e) {
        if (!down || !s) return;
        view.yaw = s.yaw + (e.clientX - s.x) * 0.009;
        view.pitch = U.clamp(s.pitch - (e.clientY - s.y) * 0.006, o.min != null ? o.min : 0.16, o.max != null ? o.max : 0.95);
        p.request();
      },
      up() { s = null; p.canvas.style.cursor = 'grab'; },
    });
  }

  /* =========================================================
     高斯模糊：程序生成的小图（第 6 幕）
     ========================================================= */
  const IMW = 96, IMH = 60;
  function makeImage() {
    const cv = document.createElement('canvas');
    cv.width = IMW; cv.height = IMH;
    const g = cv.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, IMW, IMH);
    let s = 20261207;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 64; i++) {
      const b = 0.3 + 0.7 * rnd();
      g.fillStyle = 'rgba(255,255,255,' + b.toFixed(3) + ')';
      g.fillRect(Math.floor(rnd() * IMW), Math.floor(rnd() * IMH * 0.6), 1, 1);
    }
    // 一弯新月
    g.fillStyle = '#fff'; g.beginPath(); g.arc(IMW * 0.8, IMH * 0.24, IMH * 0.13, 0, TAU); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.arc(IMW * 0.8 + IMH * 0.065, IMH * 0.2, IMH * 0.12, 0, TAU); g.fill();
    // 一座钟形的山和它的山脊
    const ridge = x => IMH * (0.97 - 0.5 * Math.exp(-Math.pow((x - IMW * 0.42) / (IMW * 0.17), 2)) - 0.08 * Math.exp(-Math.pow((x - IMW * 0.86) / (IMW * 0.1), 2)));
    g.fillStyle = 'rgba(255,255,255,0.2)';
    g.beginPath(); g.moveTo(0, IMH);
    for (let x = 0; x <= IMW; x++) g.lineTo(x, ridge(x));
    g.lineTo(IMW, IMH); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 1;
    g.beginPath(); for (let x = 0; x <= IMW; x++) { if (x) g.lineTo(x, ridge(x)); else g.moveTo(x, ridge(x)); } g.stroke();
    // 题字
    g.fillStyle = '#fff'; g.font = 'bold ' + Math.round(IMH * 0.3) + 'px serif'; g.textBaseline = 'alphabetic';
    g.fillText('√π', IMW * 0.06, IMH * 0.42);
    const d = g.getImageData(0, 0, IMW, IMH).data;
    const out = new Float64Array(IMW * IMH);
    for (let i = 0; i < IMW * IMH; i++) out[i] = d[4 * i] / 255;
    return out;
  }
  const gaussKernel = sig => {
    const r = Math.max(1, Math.ceil(3 * sig)), w = [];
    let s = 0;
    for (let i = -r; i <= r; i++) { const v = Math.exp(-i * i / (2 * sig * sig)); w.push(v); s += v; }
    return { r, k: 2 * r + 1, w: w.map(v => v / s) };
  };
  /** 一个方向的一维模糊（边界外取最近的像素） */
  function blur1(img, K, horiz) {
    const out = new Float64Array(IMW * IMH), r = K.r, w = K.w;
    for (let y = 0; y < IMH; y++) for (let x = 0; x < IMW; x++) {
      let s = 0;
      for (let i = -r; i <= r; i++) {
        const xx = horiz ? Math.min(IMW - 1, Math.max(0, x + i)) : x;
        const yy = horiz ? y : Math.min(IMH - 1, Math.max(0, y + i));
        s += w[i + r] * img[yy * IMW + xx];
      }
      out[y * IMW + x] = s;
    }
    return out;
  }
  /** 二维核一步到位：k×k 次乘法 */
  function blur2(img, K) {
    const out = new Float64Array(IMW * IMH), r = K.r, w = K.w;
    for (let y = 0; y < IMH; y++) for (let x = 0; x < IMW; x++) {
      let s = 0;
      for (let j = -r; j <= r; j++) {
        const row = Math.min(IMH - 1, Math.max(0, y + j)) * IMW, wj = w[j + r];
        for (let i = -r; i <= r; i++) s += wj * w[i + r] * img[row + Math.min(IMW - 1, Math.max(0, x + i))];
      }
      out[y * IMW + x] = s;
    }
    return out;
  }

  Book.chapter({
    id: 'gauss', volume: 'v2',
    title: '一座山，两种切法', subtitle: '高斯积分：钟形曲线下的面积',
    blurb: '把钟形曲线转成一座山：剥壳得到 π，切片得到面积的平方。于是面积是 √π。',
    question: '$\\mathrm{e}^{-x^2}$ 写不出原函数，基本定理用不上。可拉普拉斯还是算出了它下面的面积——**秘诀是把一条曲线变成一座山。**',
    outro: '钟形曲线下的总面积是 $\\sqrt\\pi$。最后一章要的不是总面积，而是 40 到 60 之间的那一块——用逐项积分，只靠加减乘除把它算出来。',
    scenes: [
      /* ================= 1 叙事：拉普拉斯与高斯 ================= */
      {
        id: 'laplace', kind: 'story', title: '拉普拉斯与高斯',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '序章的钉板上，小球堆成一座钟形的小山。1733 年，棣莫弗在抛硬币的计算里碰到了这条曲线；此后几十年，它在概率论里一次又一次地出现。',
            '1774 年，拉普拉斯在一篇讨论概率的论文里，算出了它下面的总面积：$$\\int_{-\\infty}^{\\infty}\\cf{\\e^{-x^2}}\\,dx=\\sqrt\\pi$$',
            '1801 年元旦，皮亚齐在意大利巴勒莫发现了一颗缓缓移动的"星"——谷神星。他观测了 24 次，2 月 11 日因病中断；等别的天文学家再去找，它已经靠近太阳，淹没在阳光里。',
            '只凭几个星期的观测，能推出整条轨道吗？24 岁的高斯想出一套新办法，预报了它重新出现的位置。1801 年的最后一天，冯·扎赫在预报的位置附近重新找到了谷神星，第二天奥伯斯也看到了它。',
            '高斯的诀窍之一，是认真对待**误差**。同一颗星测很多次，结果总有出入：小的误差多，大的误差少，正负大致对称。',
            '1809 年，他在《天体运动论》里用钟形曲线描述误差的分布，并且注明：这条曲线下面积的积分，是拉普拉斯先算出来的。',
            '右边模拟多次观测同一颗星（示意）：每次的误差，是许多微小扰动加在一起。按"观测 100 次"，看误差堆成什么形状。',
            '钉板、硬币、测量误差——同一条钟形曲线。终极问题里的概率，就是它下面的一块面积；要把面积当概率用，先得知道整条曲线下的面积是多少。',
            '可是第四章说过，$\\e^{-x^2}$ 写不出原函数，基本定理用不上。$\\sqrt\\pi$ 是怎么算出来的？',
          ]);

          const F = W.figure(fig, { title: '多次观测同一颗星（示意）', legend: [['gold', '一次观测'], ['blue', '误差的分布']] });
          const XM = 4, BW = 0.25, NB = Math.round(2 * XM / BW), FALL = 0.6, HMAX = 1.12;
          const B0 = 1.5, B1 = 2.12, BM = (B0 + B1) / 2;
          const counts = new Array(NB).fill(0);
          let obs = [], clock = 0, landed = 0, s1 = 0, s2 = 0, queue = 14, acc = 0, top = 6, changed = false;
          const noise = () => { let s = 0; for (let i = 0; i < 12; i++) s += Math.random(); return s - 6; };
          const binOf = e => U.clamp(Math.floor((e + XM) / BW), 0, NB - 1);
          const p = new Plot(F.body, {
            xmin: -XM - 0.2, xmax: XM + 0.2, ymin: -0.24, ymax: 2.26, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C();
              // 望远镜视野
              p.rect(-XM - 0.05, B0, 2 * XM + 0.1, B1 - B0, { fill: Theme.a('ink', 0.04), color: Theme.a('ink', 0.16), width: 1, glow: false });
              p.seg(0, B0, 0, B1, { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.7 });
              p.seg(-XM, BM, XM, BM, { color: c.ink2, width: 0.8, dash: [2, 5], alpha: 0.3 });
              sparkle(p, 0, BM, c.ink, 7);
              p.label('望远镜里测到的位置', -XM, B1, { dy: -10, size: 11, color: c.muted });
              p.label('真实位置', 0, B1, { dy: -10, align: 'center', size: 11, color: c.ink2 });
              // 直方图
              p.seg(-XM - 0.1, 0, XM + 0.1, 0, { color: c.axis, width: 1, glow: false });
              for (let i = 0; i < NB; i++) {
                if (!counts[i]) continue;
                p.rect(-XM + i * BW + 0.014, 0, BW - 0.028, counts[i] / top * HMAX, { fill: Theme.a('blue', 0.3), color: c.blue, width: 1, alpha: 0.55, glow: false });
              }
              const ba = U.smooth((landed - 25) / 40);
              if (ba > 0) p.fn(x => landed * BW * V2.phi(x) / top * HMAX, { from: -XM, to: XM, color: c.blue, width: 2.2, alpha: ba });
              p.label('误差', XM, 0, { dy: 14, align: 'right', size: 11, color: c.muted });
              p.label('0', 0, 0, { dy: 13, align: 'center', size: 11, color: c.muted, num: true });
              // 观测点：视野里留下的点，以及正在落下的点
              for (const o of obs) {
                const age = clock - o.t0, yb = BM + U.clamp(o.ey, -3.4, 3.4) * 0.085;
                const fade = U.clamp(1 - (age - FALL) / 5, 0, 1);
                if (fade > 0) p.dot(o.ex, yb, { color: c.gold, r: 2.3, alpha: 0.25 + 0.6 * fade, glow: false, ring: 0 });
                if (age < FALL) {
                  const k = U.clamp(age / FALL, 0, 1), i = binOf(o.ex);
                  p.dot(o.ex, U.lerp(yb, (counts[i] + 0.5) / top * HMAX, k * k), { color: c.gold, r: 3.4 });
                }
              }
            },
          });
          const ro = W.readouts(fig);
          const rN = W.readout('观测次数', { parent: ro });
          const rM = W.readout('平均位置', { parent: ro, color: 'gold' });
          const rS = W.readout('误差的标准差', { parent: ro, color: 'blue' });
          function upd() {
            rN.set(String(landed));
            const m = landed ? s1 / landed : 0;
            rM.set(landed ? U.fmt(m, 3, { fixed: true }) : '—');
            rS.set(landed > 1 ? U.fmt(Math.sqrt(Math.max(0, s2 / landed - m * m)), 3, { fixed: true }) : '—');
          }
          p.animate(dt => {
            clock += dt;
            acc += dt * (queue > 30 ? 70 : 9);
            while (acc >= 1 && queue > 0) {
              obs.push({ ex: U.clamp(noise(), -XM + 1e-6, XM - 1e-6), ey: noise(), t0: clock, done: false });
              queue--; acc -= 1;
            }
            if (!queue) acc = 0;
            for (const o of obs) {
              if (o.done || clock - o.t0 < FALL) continue;
              o.done = true; counts[binOf(o.ex)]++; landed++; s1 += o.ex; s2 += o.ex * o.ex; changed = true;
            }
            obs = obs.filter(o => !o.done || clock - o.t0 < FALL + 5);
            const want = Math.max(6, Math.max(...counts) * 1.08, landed * BW * V2.phi(0) * 1.15);
            top += (want - top) * Math.min(1, dt * 4);
            if (changed) { changed = false; upd(); }
          });
          const row = el('div', { class: 'btn-row' },
            W.btn('观测 1 次', () => { queue += 1; }, { small: true }),
            W.btn('观测 100 次', () => { queue += 100; }, { small: true, kind: 'primary' }),
            W.btn('重来', () => { obs = []; counts.fill(0); landed = 0; s1 = 0; s2 = 0; queue = 0; top = 6; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.controls.append(row);
          F.setCaption('示意：每次观测的误差 = 12 个微小扰动之和。金点是一次次观测，落下去堆成直方图。');
          upd();
        },
      },

      /* ================= 2 讲解：一座山，两种切法 ================= */
      {
        id: 'separable', kind: 'lesson', title: '一座山，两种切法',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '$\\e^{-x^2}$ 写不出原函数（第四章），基本定理用不上；矩形和又只给近似值。可要把钟形曲线当概率用，必须知道它下面**确切**的面积。正面强攻不行，只能绕路。' });
          U.paras(text, [
            '把一维的积分变成二维的"山"，是拉普拉斯、泊松那一代人的妙招。下面这种算法，今天的教科书里最常见：**把一条曲线变成一座山**。',
            '记整条钟形曲线下的面积为 {f|$A$}。再看这座"钟形山"：$$z=\\e^{-(x^2+y^2)}$$ 中心最高（高度为 1），往四周越来越低。它的体积，有两种切法。',
            '**第一种：剥壳**（第五、六章）。山高只与到中心的距离 $r$ 有关：$z=\\e^{-r^2}$。一层一层剥壳，再让半径伸向无穷：$$\\cv{V}=\\int_0^{\\infty}2\\pi\\cx{r}\\,\\cf{\\e^{-r^2}}\\,d\\cx{r}=\\cv{\\pi}$$ 右图选"剥壳"，看体积怎样一层层涨上去。',
            '**第二种：切片**。在 $y=\\cx{y_0}$ 处竖着切一刀，截面的高度是 $$\\e^{-(x^2+\\cx{y_0}^2)}=\\e^{-\\cx{y_0}^2}\\cdot\\cf{\\e^{-x^2}}$$',
            '（这一步用的是 $\\e^{a+b}=\\e^a\\e^b$。）对这一刀来说，$\\e^{-y_0^2}$ 只是一个固定的数。所以截面就是那条钟形曲线，整体压低了 $\\e^{-y_0^2}$ 倍——面积也压低同样的倍数：截面积 $=\\cf{A}\\,\\e^{-\\cx{y_0}^2}$。',
            '右图选"切片"，拖动金色的刀口：虚线是原来那条钟形曲线，蓝色的截面是它压低后的样子。拖动画面还可以转动这座山。',
          ]);
          W.quiz(text, {
            q: '在 $y_0=1$ 处切一刀，截面积是中间那一片（$y_0=0$）的几倍？',
            options: ['$\\tfrac12$', '$\\e^{-1}\\approx0.37$', '$\\e^{-2}\\approx0.14$', '一样大'],
            answer: 1, cols: 2,
            explain: '压低的倍数是 $\\e^{-1^2}=\\e^{-1}\\approx0.368$，面积也是中间那片的 $0.368$ 倍。把刀口拖到 $y_0=1$ 看看。',
            wrongExplain: '截面是整体压低了 $\\e^{-y_0^2}$ 倍的钟形曲线。$y_0=1$ 时倍数是 $\\e^{-1}\\approx0.368$，面积也一样。',
          });
          U.paras(text, [
            '所有截面叠起来，就是整座山。体积等于截面积对 $y$ 的积分（第五章的截面法）：$$\\cv{V}=\\int_{-\\infty}^{\\infty}\\cf{A}\\,\\e^{-\\cx{y}^2}\\,d\\cx{y}=\\cf{A}\\int_{-\\infty}^{\\infty}\\e^{-\\cx{y}^2}\\,d\\cx{y}=\\cf{A}\\cdot\\cf{A}$$',
            '最后一步只是换了个字母：$\\int\\e^{-y^2}dy$ 和 $\\int\\e^{-x^2}dx$ 是同一块面积，都是 $A$。',
          ]);
          W.keybox(text, { title: '同一座山，两种切法', tex: '\\cf{A}\\cdot\\cf{A}=\\cv{V}=\\cv{\\pi}', note: '左边来自切片，右边来自剥壳。下一幕的长镜头，把这件事从头到尾演一遍。' });

          const YS = U.range(23).map(i => -2.2 + i * 0.2);
          const NS = 16, DRS = RM / NS;
          let mode = 'slice', y0 = -0.5, r0 = 7 * DRS, cam = null;
          const view = { yaw: -0.3, pitch: 0.42 };
          const F = W.figure(fig, { title: '钟形山 $z=\\e^{-(x^2+y^2)}$', legend: [['blue', '截面 · 壳'], ['accent', '这一刀 · 这一层'], ['gold', '刀口']] });
          function drawSlices(p) {
            const c = C(), d = y => cam.P(0, y, 0)[2], dc = d(y0);
            const back = YS.filter(y => d(y) < dc - 1e-9).sort((a, b) => d(a) - d(b));
            const front = YS.filter(y => d(y) >= dc - 1e-9);
            back.forEach((y, i) => sheet(p, cam, y, { mask: 0.95, fill: c.blue, fillAlpha: 0.06, color: c.blue, alpha: 0.3 + 0.4 * (i + 1) / back.length, width: 1.1, glow: false }));
            const k = Math.exp(-y0 * y0), w0 = Math.sqrt(RM * RM - y0 * y0);
            sheet(p, cam, y0, { mask: 0.9, fill: c.blue, fillAlpha: 0.34, color: c.blue, width: 2.6 });
            const ref = [];
            for (let i = 0; i <= 64; i++) { const x = -w0 + 2 * w0 * i / 64; ref.push([x, y0, Math.exp(-x * x)]); }
            V2.line3(p, cam, ref, { color: c.ink2, width: 1.3, dash: [5, 5], alpha: 0.8 });
            if (1 - k > 0.05) arrow3(p, cam, [0, y0, 1], [0, y0, k + 0.015], { color: c.accent, width: 1.8 });
            V2.line3(p, cam, [[-w0, y0, 0], [w0, y0, 0]], { color: c.accent, width: 2, alpha: 0.9 });
            front.forEach(y => sheet(p, cam, y, { color: c.blue, alpha: 0.12, width: 1, glow: false }));
            if (1 - k > 0.14) { const q = cam.P(0, y0, (1 + k) / 2); p.texPx('shrink', '\\times\\e^{-y_0^2}', q[0] + 10, q[1], { ax: 0, color: 'accent', size: 14, bg: true }); }
          }
          function drawShells(p) {
            const c = C(), sel = Math.min(NS - 1, Math.round(r0 / DRS) - 1);
            terraces(p, cam, NS, k => (k === sel ? { fill: c.accent, fillAlpha: 0.5, color: c.accent, alpha: 1, width: 1.6 }
              : k < sel ? { fill: c.blue, fillAlpha: 0.16, color: c.blue, alpha: 0.6 } : null));
          }
          const p = new Plot(F.body, {
            height: 360, grid: false, axes: false,
            draw(p) {
              cam = cam3(p, { yaw: view.yaw, pitch: view.pitch, ref: 1.8 });
              ground(p, cam);
              axes3(p, cam);
              if (mode === 'slice') drawSlices(p); else drawShells(p);
            },
          });
          rotatable(p, view);
          const snapR = v => U.clamp(Math.round(v / DRS), 1, NS) * DRS;
          p.handle({
            color: 'gold', r: 7,
            hidden: () => !cam,
            get: () => {
              if (!cam) return [0, 0];
              const q = mode === 'slice' ? cam.P(0, y0, 0) : cam.P(r0 * Math.cos(-view.yaw), r0 * Math.sin(-view.yaw), 0);
              return [p.ix(q[0]), p.iy(q[1])];
            },
            set: (x, y) => {
              if (!cam) return;
              const px = p.X(x), py = p.Y(y);
              if (mode === 'slice') {
                const t = alongDir(cam, [0, 0, 0], [0, 1, 0], px, py);
                if (t != null) { y0 = U.clamp(t, -1.8, 1.8); slY.value = y0; }
              } else {
                const th = -view.yaw, t = alongDir(cam, [0, 0, 0], [Math.cos(th), Math.sin(th), 0], px, py);
                if (t != null) { r0 = snapR(t); slR.value = r0; }
              }
              upd();
            },
          });
          const seg = W.seg([{ label: '剥壳', value: 'shell' }, { label: '切片', value: 'slice' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const slY = W.slider({ label: '刀口 $y_0$', min: -1.8, max: 1.8, step: 0.01, value: y0, color: 'gold', onInput: v => { y0 = v; upd(); } });
          const slR = W.slider({ label: '半径 $r$', min: DRS, max: RM, step: DRS, value: r0, color: 'gold', fmt: v => U.fmt(v, 2, { fixed: true }), onInput: v => { r0 = snapR(v); upd(); } });
          F.controls.append(seg, slY, slR);
          F.setCaption('拖动画面可以转动这座山。竖直方向放大了 1.4 倍，只为看得清楚。');
          const ro = W.readouts(fig);
          const rA = W.readout('', { parent: ro, color: 'gold' });
          const rB = W.readout('', { parent: ro });
          const rC = W.readout('', { parent: ro, color: 'blue' });
          function upd() {
            slY.style.display = mode === 'slice' ? '' : 'none';
            slR.style.display = mode === 'shell' ? '' : 'none';
            if (mode === 'slice') {
              const k = Math.exp(-y0 * y0);
              rA.setLabel('刀口 $y_0$'); rA.set(U.fmt(y0, 2, { fixed: true }));
              rB.setLabel('压低的倍数 $\\e^{-y_0^2}$'); rB.set(U.fmt(k, 3, { fixed: true }));
              rC.className = 'readout c-blue'; rC.setLabel('截面积'); rC.set('A × ' + U.fmt(k, 3, { fixed: true }));
            } else {
              const rm = r0 - DRS / 2;
              rA.setLabel('半径 $r$'); rA.set(U.fmt(r0, 2, { fixed: true }));
              rB.setLabel('这一层壳 $2\\pi r\\,\\e^{-r^2}\\Delta r$'); rB.set(U.fmt(TAU * rm * Math.exp(-rm * rm) * DRS, 4, { fixed: true }));
              rC.className = 'readout c-violet'; rC.setLabel('到 $r$ 为止的体积'); rC.set(U.fmt(Math.PI * (1 - Math.exp(-r0 * r0)), 4, { fixed: true }) + ' <small style="color:var(--muted)">→ π</small>');
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 探索：一片一片叠起来 ================= */
      {
        id: 'slicesplay', kind: 'play', title: '一片一片叠起来',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '长镜头里，山被切成了无穷多片。真动手切，只能切有限片：把 $y$ 从 $-4$ 到 $4$ 等分成 $n$ 段，每段宽 $\\cx{\\Delta y}$，换成一块厚片。（再往外，山高不到千万分之二，可以不管。）',
            '第 $i$ 块厚片的截面积是 $\\cf{A}\\,\\e^{-\\cx{y_i}^2}$，厚 $\\cx{\\Delta y}$。全部加起来：$$\\cv{V_n}=\\sum_i\\cf{A}\\,\\e^{-\\cx{y_i}^2}\\,\\cx{\\Delta y}=\\cf{A}\\cdot\\sum_i\\e^{-\\cx{y_i}^2}\\,\\cx{\\Delta y}$$',
            '公共的因子 $A$ 提到外面，剩下的正是第一章的矩形和——$\\e^{-y^2}$ 的黎曼和。$n\\to\\infty$ 时，它趋向 $\\int\\e^{-y^2}dy$，也就是 $A$ 本身。',
            '拖动滑块增加片数，或者按"一片片加"。看下面那张图：每一片的面积排成一排，又是一条钟形曲线，只是高了 $A$ 倍。',
          ]);
          W.quiz(text, {
            q: '片数很多时，厚片的总体积 $V_n$ 稳定在哪个数附近？',
            options: ['$1.7725$', '$3.1416$', '$2.5066$', '$1$'],
            answer: 1, cols: 2,
            explain: '$3.14159\\ldots=\\pi$——正是剥壳算出的体积。切片给出 $A\\cdot A$，剥壳给出 $\\pi$，在数值上也对上了。',
            wrongExplain: '把片数拉到 20 以上看看：$V_n$ 停在 $3.14159\\ldots=\\pi$，正是剥壳算出的体积。$1.7725$ 是 $\\sum\\e^{-y_i^2}\\Delta y$，也就是 $A$ 本身。',
          });
          U.paras(text, ['你可能注意到了：片数到 10 左右，读数就几乎不动了。钟形曲线又光滑、尾巴又细，矩形和收敛得出奇地快。']);

          const AN = V2.bellArea(-9, 9);       // A 的数值（由 erf 算出）
          const YL = 4, LV = 2.4;              // 求和范围 ±4；画出来的范围 ±2.4
          let n = 6, cam = null;
          const sumS = m => { const dy = 2 * YL / m; let s = 0; for (let i = 0; i < m; i++) { const y = -YL + (i + 0.5) * dy; s += Math.exp(-y * y) * dy; } return s; };
          /** 厚片：y ∈ [ya, yb]，截面 k·e^{-x²}；先画顶面，再画正面 */
          function slab(p, ya, yb, k) {
            const c = C(), N = 44;
            const curve = y => { const pts = []; for (let i = 0; i <= N; i++) { const x = -LV + 2 * LV * i / N; pts.push([x, y, k * Math.exp(-x * x)]); } return pts; };
            const near = cam.P(0, ya, 0)[2] > cam.P(0, yb, 0)[2];
            const yf = near ? ya : yb, yk = near ? yb : ya;
            const front = curve(yf), back = curve(yk);
            const band = front.concat(back.slice().reverse()), face = front.concat([[LV, yf, 0], [-LV, yf, 0]]);
            V2.poly3(p, cam, band, { fill: c.panel, fillAlpha: 0.96 });
            V2.poly3(p, cam, band, { fill: c.blue, fillAlpha: 0.07 + 0.25 * k });
            V2.poly3(p, cam, face, { fill: c.panel, fillAlpha: 0.96 });
            V2.poly3(p, cam, face, { fill: c.blue, fillAlpha: 0.1 });
            V2.line3(p, cam, back, { color: c.blue, width: 0.9, alpha: 0.5, glow: false });
            V2.line3(p, cam, front, { color: c.blue, width: 1.4, alpha: 0.95, glow: false });
          }
          const F = W.figure(fig, { title: '$n$ 块厚片叠成的山', legend: [['blue', '厚片'], ['gold', '$\\Delta y$']] });
          const p = new Plot(F.body, {
            height: 270, grid: false, axes: false,
            draw(p) {
              const c = C();
              cam = cam3(p, { yaw: -0.32, pitch: 0.38, R: LV, square: true, wpad: 1.06, axes: false });
              V2.poly3(p, cam, [[-LV, -LV, 0], [LV, -LV, 0], [LV, LV, 0], [-LV, LV, 0]], { fill: c.blue, fillAlpha: 0.03, color: c.axis, width: 1, alpha: 0.45, glow: false });
              const dy = 2 * YL / n, list = [];
              for (let i = 0; i < n; i++) {
                const ya = -YL + i * dy, yb = ya + dy, ym = (ya + yb) / 2;
                const a = Math.max(ya, -LV), b = Math.min(yb, LV);
                if (b - a > 1e-6) list.push({ a, b, k: Math.exp(-ym * ym) });
              }
              for (let i = 0; i <= n; i++) {
                const y = -YL + i * dy;
                if (y < -LV - 1e-9 || y > LV + 1e-9) continue;
                V2.line3(p, cam, [[-LV, y, 0], [-LV - 0.22, y, 0]], { color: c.gold, width: 1.5, alpha: 0.95, glow: false });
              }
              const d = s => cam.P(0, (s.a + s.b) / 2, 0)[2];
              list.sort((s, t) => d(s) - d(t)).forEach(s => slab(p, s.a, s.b, s.k));
              p.texPx('dy', '\\cx{\\Delta y}=' + U.fmt(dy, 3), 14, 12, { ax: 0, ay: 0, size: 14 });
            },
          });
          const sl = W.slider({ label: '片数 $n$', min: 1, max: 40, step: 1, value: n, color: 'gold', onInput: v => { n = Math.round(v); upd(); } });
          let timer = 0;
          const stop = () => { if (timer) { clearInterval(timer); timer = 0; } };
          const pb = W.playBtn(on => {
            stop();
            if (!on) return;
            if (n >= 40) n = 0;
            timer = U.interval(() => { if (n < 40) { n++; sl.value = n; upd(); } if (n >= 40) { stop(); pb.playing = false; } }, 420);
          }, { small: true, label: '一片片加' });
          F.controls.append(sl, pb);
          const ro = W.readouts(fig);
          const rS = W.readout('$\\sum\\e^{-y_i^2}\\,\\Delta y$', { parent: ro, color: 'blue' });
          const rV = W.readout('总体积 $V_n=A\\times\\sum$', { parent: ro, color: 'violet' });
          const rP = W.readout('剥壳算出的 $\\pi$', { parent: ro, value: Math.PI.toFixed(6) });
          const G = W.figure(fig, { title: '每一片的面积 $A\\,\\e^{-y_i^2}$', legend: [['blue', '$A\\,\\e^{-y^2}$'], ['ink', '$\\e^{-y^2}$', 'dash']] });
          const q = new Plot(G.body, {
            xmin: -4.3, xmax: 4.3, ymin: -0.2, ymax: 2.05, height: 160, xlabel: 'y', ylabel: '', ystep: 0.5,
            draw(q) {
              const c = C(), f = y => AN * Math.exp(-y * y);
              q.riemann(f, -YL, YL, n, { mode: 'mid', fill: c.blue, color: c.gold, fillAlpha: 0.22, width: n > 24 ? 0.8 : 1.1 });
              q.fn(f, { color: c.blue, width: 2.2 });
              q.fn(bell, { color: c.ink2, width: 1.2, dash: [4, 5], alpha: 0.7 });
              q.label('A', 0, AN, { dx: 10, dy: -8, math: true, size: 14, color: c.blue });
            },
          });
          function upd() {
            const s = sumS(n);
            rS.set(U.fmt(s, 6, { fixed: true }));
            rV.set(matchHtml((AN * s).toFixed(6), Math.PI.toFixed(6)));
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：A² = π ================= */
      {
        id: 'sqrtpi', kind: 'lesson', title: '$A^2=\\pi$',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '我们得到的是 $A\\cdot A=\\pi$，可终极问题要的是 $A$ 本身：下一幕要靠它把钟形曲线变成概率。推理里还用到了"伸向无穷"，最好再用数值核对一遍。' });
          U.paras(text, ['同一座山，两种切法，体积必须相同：$$\\cf{A}^2=\\cv{\\pi}$$ 面积 $A$ 是正数，只能取正的平方根。']);
          W.keybox(text, { title: '高斯积分', tex: '\\int_{-\\infty}^{\\infty}\\cf{\\e^{-x^2}}\\,dx=\\sqrt{\\pi}\\approx1.7724538509', note: '写不出原函数的曲线，下面的面积却是一个干净的数。' });
          U.paras(text, [
            '用矩形和核对：右图在 $[-6,6]$ 上画 $n$ 个中点矩形（再往外，曲线高度不到 $10^{-15}$）。拖动 $n$，看矩形和一位一位对上 $\\sqrt\\pi$（绿色）。',
            '收敛快得出奇：$n=20$ 时，十位小数已经全部正确。',
            '右边的正方形，边长就是矩形和；圆的半径是 1，面积为 $\\pi$。$A^2=\\pi$ 说的正是：**以 $A$ 为边的正方形，和单位圆一样大**。',
          ]);
          W.callout(text, { kind: 'deep', title: '化圆为方', text: '古希腊人想用直尺和圆规作出与圆等面积的正方形。1882 年，林德曼证明了 $\\pi$ 是超越数，这件事永远做不到。积分却轻轻松松给出了那条边：钟形曲线下的面积。' });
          U.paras(text, [
            '钟形曲线左右对称，半边的面积是一半：$$\\int_0^{\\infty}\\cf{\\e^{-x^2}}\\,dx=\\frac{\\sqrt\\pi}{2}\\approx0.8862269255$$ 第六章里那个停在 $0.886227\\ldots$ 的读数，就是它。',
            '第六章说过 $\\Gamma(\\tfrac12)=\\sqrt\\pi$，现在可以看清为什么：',
          ]);
          W.steps(text, [
            '$\\Gamma(\\tfrac12)=\\int_0^{\\infty}x^{-1/2}\\,\\e^{-x}\\,dx$。令 $x=\\cx{u}^2$，则 $dx=2\\cx{u}\\,d\\cx{u}$。',
            '$\\Gamma(\\tfrac12)=\\int_0^{\\infty}\\dfrac{1}{\\cx{u}}\\,\\e^{-\\cx{u}^2}\\cdot2\\cx{u}\\,d\\cx{u}=2\\int_0^{\\infty}\\e^{-\\cx{u}^2}\\,d\\cx{u}$',
            '$=2\\cdot\\dfrac{\\sqrt\\pi}{2}=\\sqrt\\pi$。第六章留下的那个 $\\sqrt\\pi$，正是钟形曲线下的面积。',
          ]);

          const TRUTH = SQRTPI.toFixed(10);
          let n = 8;
          const midSum = m => { const h = 12 / m; let s = 0; for (let i = 0; i < m; i++) { const x = -6 + (i + 0.5) * h; s += Math.exp(-x * x) * h; } return s; };
          const F = W.figure(fig, { title: '矩形和、正方形与单位圆', legend: [['blue', '$\\e^{-x^2}$ · 正方形'], ['gold', '矩形'], ['violet', '单位圆']] });
          const XR = 3.35;
          const p = new Plot(F.body, {
            xmin: -3.45, xmax: 7.6, ymin: -0.14, ymax: 1.2, height: 260, grid: false, axes: false,
            draw(p, g) {
              const c = C(), s = midSum(n);
              p.seg(-3.38, 0, XR, 0, { color: c.axis, width: 1, glow: false });
              g.save();
              g.beginPath(); g.rect(p.X(-3.42), 0, p.X(XR + 0.02) - p.X(-3.42), p.H); g.clip();
              p.riemann(bell, -6, 6, n, { mode: 'mid', fill: c.blue, color: c.gold, fillAlpha: 0.2, width: n > 22 ? 0.8 : 1.1 });
              g.restore();
              p.fn(bell, { from: -3.38, to: XR, color: c.blue, width: 2.4 });
              p.label('O', 0, 0, { dy: 12, align: 'center', size: 11, color: c.muted, num: true });
              // 右边：单位圆与以矩形和为边的正方形
              const x0 = p.X(XR + 0.4), x1 = p.W - 10, cx = (x0 + x1) / 2, cy = p.H * 0.5;
              const u = Math.max(8, Math.min((x1 - x0) / 2.75, (p.H - 34) / 2.75));
              const side = Math.min(s, 2.65) * u;
              p.px(gg => {
                gg.beginPath(); gg.arc(cx, cy, u, 0, TAU);
                gg.fillStyle = Theme.a('violet', 0.16); gg.fill();
                gg.lineWidth = 1.8; gg.strokeStyle = c.violet; gg.stroke();
                gg.fillStyle = Theme.a('blue', 0.18); gg.fillRect(cx - side / 2, cy - side / 2, side, side);
                gg.lineWidth = 2; gg.strokeStyle = c.blue; gg.strokeRect(cx - side / 2, cy - side / 2, side, side);
              });
              const ext = Math.max(u, side / 2);
              p.labelPx('边长 = 矩形和', cx, cy - ext - 9, { align: 'center', size: 11.5, color: c.blue });
              p.labelPx('单位圆：面积 π', cx, cy + ext + 10, { align: 'center', size: 11.5, color: c.violet });
            },
          });
          const sl = W.slider({ label: '矩形个数 $n$', min: 4, max: 30, step: 1, value: n, color: 'gold', onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(sl);
          F.setCaption('中点矩形和。正方形的面积 = (矩形和)²，越来越接近圆的面积 $\\pi$。');
          const ro = W.readouts(fig);
          const rS = W.readout('矩形和', { parent: ro, color: 'blue' });
          const rQ = W.readout('（矩形和）²', { parent: ro, color: 'violet' });
          const rE = W.readout('与 $\\sqrt\\pi$ 相差', { parent: ro, color: 'accent' });
          function upd() {
            const s = midSum(n), err = Math.abs(s - SQRTPI);
            rS.set(matchHtml(s.toFixed(10), TRUTH));
            rQ.set(matchHtml((s * s).toFixed(8), Math.PI.toFixed(8)));
            rE.set(sci(err, 1));
            if (err < 1e-10 && !ctx.has('i7-gauss')) ctx.award('i7-gauss');
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：把面积变成 1 ================= */
      {
        id: 'normal', kind: 'lesson', title: '把面积变成 1',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '概率有一条铁律：所有可能加起来是 1。所以钟形曲线下的总面积必须是 1，可 $\\e^{-x^2}$ 下面是 $\\sqrt\\pi$。何况硬币问题的钟形中心在 50、宽约为 5，也不是 $\\e^{-x^2}$ 本来的样子。' });
          U.paras(text, [
            '第一步，除以 $\\sqrt\\pi$：$$\\int_{-\\infty}^{\\infty}\\frac{1}{\\sqrt\\pi}\\,\\cf{\\e^{-x^2}}\\,dx=1$$',
            '第二步，平移、伸缩。把中心挪到 $\\mu$，宽度用**标准差** $\\sigma$ 来量，曲线写成 $\\e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}$。它下面的面积，用第四章的换元来算：',
          ]);
          W.steps(text, [
            '令 $x=\\mu+\\sigma\\sqrt2\\,\\cx{u}$，则 $\\dfrac{(x-\\mu)^2}{2\\sigma^2}=\\cx{u}^2$，$dx=\\sigma\\sqrt2\\,d\\cx{u}$。',
            '$\\displaystyle\\int_{-\\infty}^{\\infty}\\e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}dx=\\sigma\\sqrt2\\int_{-\\infty}^{\\infty}\\e^{-\\cx{u}^2}d\\cx{u}$',
            '$=\\sigma\\sqrt2\\cdot\\sqrt\\pi=\\sigma\\sqrt{2\\pi}$。所以除以 $\\sigma\\sqrt{2\\pi}$，面积就是 1。',
          ], { initial: 3 });
          W.keybox(text, { title: '正态分布', tex: 'f(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}\\,\\e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}', note: '$\\mu$ 是中心（均值），$\\sigma$ 是标准差。分母里的 $\\sqrt{2\\pi}$，就是这一章的 $\\sqrt\\pi$ 换元以后的样子。' });
          U.paras(text, [
            '拖动 $\\mu$、$\\sigma$：曲线左右移动、变胖变瘦，总面积却始终是 1——变胖就得变矮。',
            '再切换 $k$，看中心两侧 $k$ 个标准差以内的面积：',
          ]);
          W.callout(text, { kind: 'key', title: '68–95–99.7', text: '$\\pm1\\sigma$ 以内约 68.27%，$\\pm2\\sigma$ 以内约 95.45%，$\\pm3\\sigma$ 以内约 99.73%。它们与 $\\mu$、$\\sigma$ 无关：换元以后，都是同一条曲线下的同一块面积。统计里常把它叫作"68–95–99.7 法则"。' });
          U.paras(text, ['回到硬币：100 枚硬币，$\\mu=50$，$\\sigma=\\sqrt{100\\cdot\\frac14}=5$。40 到 60 正好是 $\\mu\\pm2\\sigma$，钟形曲线给出约 95.45%。更准的估计还要把柱子的宽度算进去，并且要"只用加减乘除"把这块面积算出来——那是第八章的事。']);

          let mu = 0, sg = 1, k = 1;
          const seen = new Set(ctx.state.ks || []);
          const pdf = x => Math.exp(-(x - mu) * (x - mu) / (2 * sg * sg)) / (sg * Math.sqrt(2 * Math.PI));
          const F = W.figure(fig, { title: '正态分布：中心 $\\mu$，标准差 $\\sigma$', legend: [['blue', '$f(x)$'], ['gold', '$\\mu\\pm k\\sigma$'], ['ink', '标准正态', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -5, xmax: 5, ymin: -0.06, ymax: 0.8, height: 270, ylabel: '', ystep: 0.2,
            draw(p) {
              const c = C(), a = mu - k * sg, b = mu + k * sg;
              p.fn(V2.phi, { color: c.ink2, width: 1.2, dash: [4, 5], alpha: 0.5 });
              p.shade(pdf, Math.max(a, p.v.xmin), Math.min(b, p.v.xmax), { fill: Theme.a('blue', 0.26) });
              p.fn(pdf, { color: c.blue, width: 2.6 });
              p.seg(mu, 0, mu, pdf(mu), { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.8 });
              for (const x of [a, b]) if (x > p.v.xmin && x < p.v.xmax) p.seg(x, 0, x, pdf(x), { color: c.gold, width: 1.8 });
              const yb = pdf(mu) * 0.22;
              if (p.sx(b - a) > 60) p.measure(Math.max(a, p.v.xmin + 0.05), yb, Math.min(b, p.v.xmax - 0.05), yb, '±' + k + 'σ', { color: c.gold, label: { size: 13 } });
              p.label(U.fmt(V2.erf(k / Math.SQRT2) * 100, 2, { fixed: true }) + '%', mu, pdf(mu) * 0.55, { align: 'center', size: 13, color: c.ink, mono: true, bg: true });
            },
          });
          const touched = () => { if (!ctx.has('i7-normal')) ctx.award('i7-normal'); };
          const slM = W.slider({ label: '中心 $\\mu$', min: -2, max: 2, step: 0.05, value: mu, onInput: v => { mu = v; touched(); upd(); } });
          const slS = W.slider({ label: '标准差 $\\sigma$', min: 0.55, max: 2, step: 0.01, value: sg, onInput: v => { sg = v; touched(); upd(); } });
          const sgK = W.seg([{ label: '$\\pm1\\sigma$', value: 1 }, { label: '$\\pm2\\sigma$', value: 2 }, { label: '$\\pm3\\sigma$', value: 3 }], { value: k, onChange: v => { k = v; touched(); upd(); } });
          F.controls.append(slM, slS, sgK);
          F.setCaption('虚线是标准正态 $\\mu=0,\\ \\sigma=1$。阴影里的百分比，就是落在 $\\mu\\pm k\\sigma$ 之间的概率。');
          const ro = W.readouts(fig);
          const rT = W.readout('总面积', { parent: ro, color: 'blue' });
          const rP = W.readout('阴影面积', { parent: ro, color: 'blue' });
          const rH = W.readout('峰高 $\\frac{1}{\\sigma\\sqrt{2\\pi}}$', { parent: ro });
          function upd() {
            rT.set(U.fmt(V2.simpson(pdf, mu - 12 * sg, mu + 12 * sg, 600), 6, { fixed: true }));
            rP.set(U.fmt(V2.erf(k / Math.SQRT2), 6, { fixed: true }));
            rH.set(U.fmt(1 / (sg * Math.sqrt(2 * Math.PI)), 4, { fixed: true }));
            if (!seen.has(k)) { seen.add(k); ctx.state.ks = Array.from(seen); ctx.save(); }
            if (seen.has(1) && seen.has(2) && seen.has(3) && !ctx.has('i7-689')) ctx.award('i7-689');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用：高斯模糊 ================= */
      {
        id: 'blur', kind: 'world', tag: '图像处理', title: '高斯模糊',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么要模糊', text: '模糊听上去是坏事，却很常用：照片降噪、背景虚化；缩小图片之前先模糊一点，还能避免锯齿和摩尔纹。最常用的一种叫**高斯模糊**。' });
          U.paras(text, [
            '它把每个像素换成周围像素的**加权平均**：离得越近，权重越大。权重按钟形山来分：$$w(x,y)\\propto\\e^{-\\frac{x^2+y^2}{2\\sigma^2}}$$',
            '权重还要除以它们的总和，让加起来等于 1——和上一幕"把面积变成 1"是同一件事，不然图片会整体变亮或变暗。',
            '核一般取到中心两侧各 $3\\sigma$ 左右：一维的钟形曲线，$3\\sigma$ 以外只剩约 0.27% 的面积。',
            '一个 $k\\times k$ 的核，每个像素要做 $k^2$ 次乘法。可是钟形山能拆开：$$\\e^{-\\frac{x^2+y^2}{2\\sigma^2}}=\\e^{-\\frac{x^2}{2\\sigma^2}}\\cdot\\e^{-\\frac{y^2}{2\\sigma^2}}$$',
            '于是可以先把每一行横着模糊一遍，再把每一列竖着模糊一遍，结果**一模一样**，每个像素只要 $2k$ 次乘法。这正是钟形山"切片"时用的那个乘法。',
            '右图切换两种算法：图片完全相同（差别只在电脑舍入的最后几位），乘法次数却差了很多。把 $\\sigma$ 调大，差距更明显。',
          ]);

          const img = makeImage();
          let sig = 1.6, mode = 'sep', K = null, mid = null, outS = null, out2 = null, diff = 0, dirty = true;
          const mkCanvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
          const cvO = mkCanvas(IMW, IMH), cvM = mkCanvas(IMW, IMH), cvR = mkCanvas(IMW, IMH);
          function paint(cv, data) {
            const g = cv.getContext('2d'), id = g.createImageData(IMW, IMH), st = Theme.stage;
            const bg = hexRgb(st.panel, [13, 17, 24]), bl = hexRgb(st.blue, [99, 183, 255]);
            for (let i = 0; i < IMW * IMH; i++) {
              const v = U.clamp(data[i], 0, 1), t1 = Math.min(1, v / 0.65), t2 = Math.max(0, (v - 0.65) / 0.35);
              for (let ch = 0; ch < 3; ch++) { const a = bg[ch] + (bl[ch] - bg[ch]) * t1; id.data[4 * i + ch] = Math.round(a + (255 - a) * t2); }
              id.data[4 * i + 3] = 255;
            }
            g.putImageData(id, 0, 0);
          }
          function compute() {
            K = gaussKernel(sig);
            mid = blur1(img, K, true);
            outS = blur1(mid, K, false);
            out2 = blur2(img, K);
            diff = 0;
            for (let i = 0; i < outS.length; i++) diff = Math.max(diff, Math.abs(outS[i] - out2[i]));
            paint(cvM, mid); paint(cvR, mode === 'sep' ? outS : out2);
            dirty = false;
          }
          paint(cvO, img);
          const F = W.figure(fig, { title: '高斯模糊（程序生成的小图）', legend: [['blue', '亮度'], ['gold', '权重']] });
          const slot = p => { const pad = 10, gap = 30, w = (p.W - 2 * pad - 2 * gap) / 3; return { pad, gap, w, h: w * IMH / IMW, top: 24 }; };
          const p = new Plot(F.body, {
            height: w => Math.round((w - 80) / 3 * IMH / IMW + 54), grid: false, axes: false,
            draw(p, g) {
              if (dirty) compute();
              const c = C(), S = slot(p), xs = [0, 1, 2].map(i => S.pad + i * (S.w + S.gap));
              g.imageSmoothingEnabled = false;
              g.drawImage(cvO, xs[0], S.top, S.w, S.h);
              g.drawImage(cvR, xs[2], S.top, S.w, S.h);
              if (mode === 'sep') g.drawImage(cvM, xs[1], S.top, S.w, S.h);
              else {
                // 二维核：k×k 个权重（越亮越大）
                const n = K.k, cell = Math.min(S.w, S.h) / n, ox = xs[1] + (S.w - cell * n) / 2, oy = S.top + (S.h - cell * n) / 2, wmax = K.w[K.r] * K.w[K.r];
                p.px(gg => {
                  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
                    gg.fillStyle = Theme.a('gold', 0.06 + 0.94 * K.w[i] * K.w[j] / wmax);
                    gg.fillRect(ox + i * cell, oy + j * cell, Math.max(0.5, cell - (cell > 3 ? 0.6 : 0)), Math.max(0.5, cell - (cell > 3 ? 0.6 : 0)));
                  }
                });
              }
              p.px(gg => { gg.strokeStyle = Theme.a('ink', 0.18); gg.lineWidth = 1; xs.forEach(x => gg.strokeRect(Math.round(x) + 0.5, Math.round(S.top) + 0.5, Math.round(S.w) - 1, Math.round(S.h) - 1)); });
              // 箭头与一维核的小图
              const ym = S.top + S.h / 2;
              for (let i = 0; i < 2; i++) {
                const xa = xs[i] + S.w + 5, xb = xs[i + 1] - 5;
                if (mode === 'sep' || i === 1) {
                  p.px(gg => { gg.strokeStyle = c.ink2; gg.lineWidth = 1.2; gg.beginPath(); gg.moveTo(xa, ym); gg.lineTo(xb - 2, ym); gg.stroke(); });
                  head(p, [xa, ym], [xb, ym], c.ink2, 1, 6);
                } else p.labelPx('⊛', (xa + xb) / 2, ym, { align: 'center', size: 16, color: c.ink2 });
                if (mode === 'sep') {
                  // 1×k（横）或 k×1（竖）的权重
                  const n = K.k, len = Math.min(S.gap - 6, 26), cell = len / n, cx = (xa + xb) / 2;
                  p.px(gg => {
                    for (let t = 0; t < n; t++) {
                      gg.fillStyle = Theme.a('gold', 0.1 + 0.9 * K.w[t] / K.w[K.r]);
                      if (i === 0) gg.fillRect(cx - len / 2 + t * cell, ym - 13, Math.max(0.6, cell), 5);
                      else gg.fillRect(cx - 2.5, ym - 15 - len + t * cell, 5, Math.max(0.6, cell));
                    }
                  });
                }
              }
              const lab = mode === 'sep' ? ['原图', '先横向模糊', '再纵向模糊'] : ['原图', '二维核 ' + K.k + '×' + K.k, '结果'];
              lab.forEach((t, i) => p.labelPx(t, xs[i] + S.w / 2, S.top + S.h + 15, { align: 'center', size: 11.5, color: i === 1 && mode !== 'sep' ? c.gold : c.ink2 }));
              p.labelPx('σ = ' + U.fmt(sig, 1, { fixed: true }) + ' 像素', S.pad, 12, { size: 11, color: c.muted });
            },
          });
          const sl = W.slider({ label: '$\\sigma$', min: 0.5, max: 4, step: 0.1, value: sig, color: 'gold', onInput: v => { sig = v; dirty = true; upd(); } });
          const seg = W.seg([{ label: '二维核', value: '2d' }, { label: '先行后列', value: 'sep' }], { value: mode, onChange: v => { mode = v; dirty = true; upd(); } });
          F.controls.append(sl, seg);
          F.setCaption('每个格子代表一个像素。两种算法得到的图片完全相同。');
          const ro = W.readouts(fig);
          const rK = W.readout('核宽 $k$', { parent: ro, color: 'gold' });
          const rM = W.readout('每个像素的乘法', { parent: ro, color: 'accent' });
          const rD = W.readout('两种算法之差', { parent: ro });
          // 核本身就是一座小钟形山：每一行都是同一条钟形曲线乘一个数（和切片一模一样）
          const G = W.figure(fig, { title: '权重：一座小小的钟形山', legend: [['gold', '权重 $w_iw_j$'], ['blue', '中间那一行']] });
          const q = new Plot(G.body, {
            height: 190, grid: false, axes: false,
            draw(q) {
              if (!K) return;
              const c = C(), r = K.r, s = RM / (r + 0.5), wm = K.w[r] * K.w[r], e = RM;
              const cam = cam3(q, { yaw: -0.3, pitch: 0.46, square: true, wpad: 1.04, axes: false });
              V2.poly3(q, cam, [[-e, -e, 0], [e, -e, 0], [e, e, 0], [-e, e, 0]], { fill: c.gold, fillAlpha: 0.03, color: c.axis, width: 1, alpha: 0.4, glow: false });
              const d = j => cam.P(0, j * s, 0)[2];
              const rows = U.range(K.k).map(j => j - r).sort((a, b) => d(a) - d(b));
              rows.forEach((j, n) => {
                const wj = K.w[j + r], hl = mode === 'sep' && j === 0, pts = [];
                for (let i = -r; i <= r; i++) pts.push([i * s, j * s, K.w[i + r] * wj / wm]);
                const poly = pts.concat([[r * s, j * s, 0], [-r * s, j * s, 0]]);
                V2.poly3(q, cam, poly, { fill: c.panel, fillAlpha: 0.93 });
                V2.poly3(q, cam, poly, { fill: hl ? c.blue : c.gold, fillAlpha: hl ? 0.3 : 0.08 });
                V2.line3(q, cam, pts, { color: hl ? c.blue : c.gold, width: hl ? 2.2 : 1.1, alpha: hl ? 1 : 0.35 + 0.55 * (n + 1) / rows.length, glow: hl });
              });
            },
          });
          G.setCaption('每一行都是同一条钟形曲线，只是乘了不同的数——所以可以先横着模糊、再竖着模糊。');
          function upd() {
            if (dirty) compute();
            rK.set(String(K.k));
            rM.set((mode === 'sep' ? 2 * K.k : K.k * K.k) + ' 次 <small style="color:var(--muted)">（另一种 ' + (mode === 'sep' ? K.k * K.k : 2 * K.k) + ' 次）</small>');
            rD.set(sci(diff, 1));
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 7 高观点：圆环的面积（两节） ================= */
      {
        id: 'polar', kind: 'deep', title: '圆环的面积',
        render(body, ctx) {
          /* ---- 第一节：把圆环拉直 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '剥壳时我们说：半径 $r$、厚 $dr$ 的一圈，面积约是 $2\\pi r\\,dr$。圆环明明是弯的，凭什么当成长方形来算？答案里的 $\\pi$ 就是从这里来的，值得看清楚。' });
          U.paras(s1.text, [
            '把细圆环沿一条半径剪开，慢慢拉直。弯着的时候外圈被压短、内圈被拉长，中间那条线的长度不变，面积也不变。',
            '拉直以后，是一个长 $2\\pi(r+\\tfrac{dr}{2})$、宽 $\\cx{dr}$ 的长方形，面积 $$2\\pi r\\,\\cx{dr}+\\pi(\\cx{dr})^2=\\pi(r+\\cx{dr})^2-\\pi r^2$$ 正好等于圆环的面积。',
            '多出来的 $\\pi(dr)^2$ 比 $dr$ 小得多：$dr$ 缩小 10 倍，它缩小 100 倍，积分时可以不计。所以剥壳用 $2\\pi r\\,dr$。',
            '圆环再按角度切成小块（右图的金线），每一块近似一个长方形，两边是 $dr$ 和弧长 $r\\,d\\theta$。这就是**极坐标的面积元**：$$dA=r\\,dr\\,d\\theta$$',
            '钟形山的体积 = 高度 × 面积元，全部加起来：$$V=\\int_0^{2\\pi}\\!\\!\\int_0^{\\infty}\\e^{-r^2}\\,r\\,dr\\,d\\theta=2\\pi\\cdot\\frac12=\\pi$$ 一圈的 $2\\pi$，就是答案里那个 $\\pi$ 的来历。',
          ]);
          const R0 = 1.0;
          let u = 0, dr = 0.32;
          /** 圆环上的点：s ∈ [−½, ½] 沿中线，t ∈ [−½, ½] 横跨宽度（正 = 外圈）；u = 拉直的程度 */
          const ring = (s, t) => {
            const rm = R0 + dr / 2, off = t * dr;
            if (u > 0.9995) return [TAU * rm * s, -rm - off];
            const rho = rm / (1 - u), a = -Math.PI / 2 + s * TAU * (1 - u);
            return [(rho + off) * Math.cos(a), -rm + rho + (rho + off) * Math.sin(a)];
          };
          const F1 = W.figure(s1.fig, { title: '把圆环拉直', legend: [['blue', '圆环'], ['gold', '$dr$ · 小块'], ['accent', '剪开处']] });
          const p1 = new Plot(F1.body, {
            xmin: -4.5, xmax: 4.5, ymin: -1.95, ymax: 1.6, equal: true, height: 280, grid: false, axes: false,
            draw(p) {
              const c = C(), N = 160;
              p.circle(0, 0, R0, { color: c.axis, width: 1, dash: [4, 5], alpha: 0.7 });
              p.circle(0, 0, R0 + dr, { color: c.axis, width: 1, dash: [4, 5], alpha: 0.7 });
              p.dot(0, 0, { color: c.ink2, r: 3, glow: false });
              p.seg(0, 0, R0 * Math.cos(2.3), R0 * Math.sin(2.3), { color: c.ink2, width: 1.2, alpha: 0.8 });
              p.label('r', R0 * 0.5 * Math.cos(2.3), R0 * 0.5 * Math.sin(2.3), { dx: -8, dy: -8, math: true, size: 15, color: c.ink2 });
              const outer = [], inner = [];
              for (let i = 0; i <= N; i++) { const s = -0.5 + i / N; outer.push(ring(s, 0.5)); inner.push(ring(s, -0.5)); }
              p.poly(outer.concat(inner.slice().reverse()), { fill: Theme.a('blue', 0.3), color: c.blue, width: 1.6 });
              for (let j = 1; j < 24; j++) { const s = -0.5 + j / 24, a = ring(s, -0.5), b = ring(s, 0.5); p.seg(a[0], a[1], b[0], b[1], { color: c.gold, width: 1, alpha: 0.7, glow: false }); }
              for (const s of [-0.5, 0.5]) { const a = ring(s, -0.5), b = ring(s, 0.5); p.seg(a[0], a[1], b[0], b[1], { color: c.accent, width: 2 }); }
              const ma = U.smooth((u - 0.85) / 0.12);
              if (ma > 0) {
                const rm = R0 + dr / 2, L = Math.PI * rm, yb = -rm - dr / 2 - 0.3;
                p.measure(-L, yb, L, yb, '2π(r + dr/2)', { color: c.ink2, alpha: ma, side: -1 });
                p.measure(L + 0.22, -rm + dr / 2, L + 0.22, -rm - dr / 2, 'dr', { color: c.gold, alpha: ma, side: -1 });
              }
            },
          });
          const slU = W.slider({ label: '拉直', min: 0, max: 1, step: 0.005, value: u, fmt: v => Math.round(v * 100) + '%', onInput: v => { u = v; upd1(); } });
          const slD = W.slider({ label: '$dr$', min: 0.05, max: 0.5, step: 0.01, value: dr, color: 'gold', onInput: v => { dr = v; upd1(); } });
          F1.controls.append(slU, slD);
          F1.setCaption('中线的长度 $2\\pi(r+\\frac{dr}{2})$ 始终不变；金线把圆环分成角度相等的小块。');
          const ro1 = W.readouts(s1.fig);
          const rA = W.readout('圆环面积', { parent: ro1, color: 'blue' });
          const rB = W.readout('$2\\pi r\\,dr$', { parent: ro1 });
          const rC = W.readout('相差 $\\pi(dr)^2$', { parent: ro1, color: 'accent' });
          function upd1() {
            rA.set(U.fmt(Math.PI * ((R0 + dr) ** 2 - R0 * R0), 4, { fixed: true }));
            rB.set(U.fmt(TAU * R0 * dr, 4, { fixed: true }));
            rC.set(U.fmt(Math.PI * dr * dr, 4, { fixed: true }));
            p1.request();
          }
          upd1();

          /* ---- 第二节：正方形夹在两个圆之间 ---- */
          const s2 = L.split(body);
          W.callout(s2.text, { kind: 'think', title: '严格一点', text: '切片时，我们把整个平面都算了进去；剥壳时，是让圆的半径伸向无穷。这两种"无穷"真的是一回事吗？' });
          U.paras(s2.text, [
            '只看边长为 $2R$ 的正方形。用切片算，它上面的体积是 $$\\Big(\\int_{-R}^{R}\\e^{-x^2}dx\\Big)^2=\\cf{A_R}^2$$',
            '这个正方形装得下半径为 $R$ 的圆，又被半径为 $\\sqrt2R$ 的圆装着。山高处处为正，地盘越大体积越大：$$\\cv{\\pi(1-\\e^{-R^2})}\\le\\cf{A_R}^2\\le\\cv{\\pi(1-\\e^{-2R^2})}$$',
            '$R\\to\\infty$ 时，左右两边都趋向 $\\pi$，夹在中间的 $A_R^2$ 只能也趋向 $\\pi$。$A^2=\\pi$ 就这样站稳了。',
          ]);
          let R = 1.2;
          const heat = document.createElement('canvas');
          { const n = 128, g = heat.getContext('2d'); heat.width = n; heat.height = n; const id = g.createImageData(n, n), bl = hexRgb(Theme.stage.blue, [99, 183, 255]);
            for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = -3.3 + 6.6 * (i + 0.5) / n, y = 3.3 - 6.6 * (j + 0.5) / n, v = Math.exp(-x * x - y * y), q = 4 * (j * n + i);
              id.data[q] = bl[0]; id.data[q + 1] = bl[1]; id.data[q + 2] = bl[2]; id.data[q + 3] = Math.round(150 * v); }
            g.putImageData(id, 0, 0); }
          const F2 = W.figure(s2.fig, { title: '从正上方看钟形山', legend: [['blue', '正方形'], ['violet', '内、外两个圆']] });
          const p2 = new Plot(F2.body, {
            xmin: -3.3, xmax: 3.3, ymin: -3.3, ymax: 3.3, equal: true, height: 290, grid: false, axes: false,
            draw(p, g) {
              const c = C();
              g.save(); g.imageSmoothingEnabled = true; g.drawImage(heat, p.X(-3.3), p.Y(3.3), p.X(3.3) - p.X(-3.3), p.Y(-3.3) - p.Y(3.3)); g.restore();
              p.seg(-3.2, 0, 3.2, 0, { color: c.axis, width: 1, alpha: 0.6, glow: false });
              p.seg(0, -3.2, 0, 3.2, { color: c.axis, width: 1, alpha: 0.6, glow: false });
              p.circle(0, 0, R * Math.SQRT2, { color: c.violet, width: 1.6, dash: [6, 5] });
              p.rect(-R, -R, 2 * R, 2 * R, { fill: Theme.a('blue', 0.12), color: c.blue, width: 2 });
              p.circle(0, 0, R, { color: c.violet, width: 2 });
              p.label('R', R, 0, { dx: 8, dy: -10, math: true, size: 14, color: c.ink2 });
              p.label('√2 R', 0, R * Math.SQRT2, { dy: -11, align: 'center', size: 13, color: c.violet, bg: true });
            },
          });
          p2.handle({ color: 'gold', get: () => [R, R], set: x => { R = U.clamp(x, 0.2, 2.3); slR.value = R; upd2(); } });
          const slR = W.slider({ label: '$R$', min: 0.2, max: 2.3, step: 0.01, value: R, color: 'gold', onInput: v => { R = v; upd2(); } });
          F2.controls.append(slR);
          F2.setCaption('蓝色越亮，山越高。拖动正方形的角，或者拖滑块。');
          const ro2 = W.readouts(s2.fig);
          const rI = W.readout('内圆 $\\pi(1-\\e^{-R^2})$', { parent: ro2, color: 'violet' });
          const rS = W.readout('正方形 $A_R^2$', { parent: ro2, color: 'blue' });
          const rO = W.readout('外圆 $\\pi(1-\\e^{-2R^2})$', { parent: ro2, color: 'violet' });
          function upd2() {
            const a = V2.bellArea(-R, R);
            rI.set(U.fmt(Math.PI * (1 - Math.exp(-R * R)), 5, { fixed: true }));
            rS.set(U.fmt(a * a, 5, { fixed: true }));
            rO.set(U.fmt(Math.PI * (1 - Math.exp(-2 * R * R)), 5, { fixed: true }));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 8 趣题：阶乘里的 √(2π) ================= */
      {
        id: 'stirling', kind: 'puzzle', title: '阶乘里的 $\\sqrt{2\\pi}$',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '棣莫弗的难题', text: '估算抛 100 枚硬币的概率，要算 $\\binom{100}{50}=\\frac{100!}{50!\\,50!}$。$100!$ 是一个 158 位的数，18 世纪的纸笔根本算不动——需要一个阶乘的近似公式。' });
          U.paras(text, [
            '1730 年前后，棣莫弗得到了 $n!\\approx C\\,\\sqrt n\\,(n/\\e)^n$ 的形式，常数 $C$ 却只能算出近似值。同一年，苏格兰数学家斯特林在《微分法》里给出了它的确切值：$$n!\\approx\\sqrt{2\\pi n}\\,\\Big(\\frac{n}{\\e}\\Big)^n$$',
            '阶乘只是一串整数相乘，怎么会冒出 $\\pi$？先猜一猜：',
          ]);
          const after = el('div');
          W.quiz(text, {
            q: '斯特林公式里的 $\\sqrt{2\\pi}$，和这一章的哪个结果是"同一个东西"？',
            options: ['圆的周长 $2\\pi r$', '钟形曲线下的面积 $\\sqrt\\pi$', '纯属巧合，没有关系'],
            answer: 1,
            explain: '正是它。下面看看为什么。',
            wrongExplain: '其实是钟形曲线下的面积。下面看看为什么。',
            onResult: () => {
              ctx.award('i7-stirling');
              const tmp = el('div');
              U.paras(tmp, [
                '抛 $2m$ 枚硬币，恰好 $m$ 个正面的概率是 $\\binom{2m}{m}/4^m$。用斯特林公式化简，它约等于 $\\dfrac{1}{\\sqrt{\\pi m}}$。',
                '另一方面，这堆柱子贴着一条 $\\sigma=\\sqrt{m/2}$ 的钟形曲线，峰高 $\\frac{1}{\\sigma\\sqrt{2\\pi}}$ 也正是 $\\dfrac{1}{\\sqrt{\\pi m}}$。峰高里的 $\\sqrt\\pi$，就是让面积等于 1 的那个 $\\sqrt\\pi$——它跑进了阶乘里。',
              ]);
              W.reveal(tmp, {
                label: '验算：恰好一半正面的概率',
                build(b) {
                  const t = W.table(b, ['$2m$ 枚', '精确 $\\binom{2m}{m}/4^m$', '$\\frac{1}{\\sqrt{\\pi m}}$']);
                  t.rows([5, 50, 500].map(m => [String(2 * m), U.fmt(V2.binomPMF(2 * m, m), 6, { fixed: true }), U.fmt(1 / Math.sqrt(Math.PI * m), 6, { fixed: true })]));
                  U.paras(b, ['$m$ 越大，两列越接近。100 枚硬币恰好 50 个正面，概率约 8%。']);
                },
              });
              U.paras(tmp, ['右图：$n$ 越大，$n!$ 与斯特林公式之比越接近 1，大约是 $1+\\frac{1}{12n}$。$n=10$ 时，误差已经不到 1%。']);
              const els = Array.from(tmp.children);
              if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
            },
          });
          text.appendChild(after);

          const NMAX = 30;
          let n = 10;
          const ratio = m => Math.exp(V2.lgamma(m + 1) - (0.5 * Math.log(TAU * m) + m * Math.log(m) - m));
          const big = lv => { const e = Math.floor(lv / Math.LN10), mant = Math.exp(lv - e * Math.LN10); return e < 6 ? U.fmt(Math.exp(lv), 2) : U.fmt(mant, 4, { fixed: true }) + '×10' + String(e).split('').map(ch => SUP[ch] || ch).join(''); };
          const F = W.figure(fig, { title: '$n!$ 与 $\\sqrt{2\\pi n}\\,(n/\\e)^n$ 之比', legend: [['gold', '比值'], ['ink', '$1+\\frac{1}{12n}$', 'dash']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: NMAX + 1, ymin: 0.991, ymax: 1.095, height: 240, xlabel: 'n', ylabel: '', xstep: 5, ystep: 0.02, yfmt: v => U.fmt(v, 2, { fixed: true }),
            draw(p) {
              const c = C();
              p.hline(1, { color: c.ink2, width: 1.2, dash: [], alpha: 0.6 });
              p.fn(m => 1 + 1 / (12 * m), { from: 0.9, color: c.ink2, width: 1.2, dash: [4, 5], alpha: 0.75 });
              for (let m = 1; m <= NMAX; m++) if (m !== n) p.dot(m, ratio(m), { color: c.gold, r: 3.2, glow: false });
              p.seg(n, 0.991, n, ratio(n), { color: c.accent, width: 1, dash: [3, 4], alpha: 0.7 });
              p.label('1', NMAX + 1, 1, { dx: -4, dy: -9, align: 'right', size: 11, color: c.muted, num: true });
            },
          });
          p.handle({ color: 'accent', get: () => [n, ratio(n)], set: x => { n = U.clamp(Math.round(x), 1, NMAX); sl.value = n; upd(); } });
          const sl = W.slider({ label: '$n$', min: 1, max: NMAX, step: 1, value: n, color: 'accent', onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(sl);
          F.setCaption('金点是各个 $n$ 的比值，虚线是 $1+\\frac{1}{12n}$。拖动朱色的点。');
          const ro = W.readouts(fig);
          const rF = W.readout('$n!$', { parent: ro });
          const rT = W.readout('$\\sqrt{2\\pi n}\\,(n/\\e)^n$', { parent: ro });
          const rR = W.readout('比值', { parent: ro, color: 'accent' });
          const rG = W.readout('$1+\\frac{1}{12n}$', { parent: ro });
          function upd() {
            rF.set(big(V2.lgamma(n + 1)));
            rT.set(big(0.5 * Math.log(TAU * n) + n * Math.log(n) - n));
            rR.set(U.fmt(ratio(n), 6, { fixed: true }));
            rG.set(U.fmt(1 + 1 / (12 * n), 6, { fixed: true }));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 挑战：钟形曲线测验 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '钟形曲线测验', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['五道题。数值题可以输入 sqrt(pi)、pi/2 这样的式子，答错可以再试；**一次答对**的题越多，星越多。']);
          const box = el('div');
          text.appendChild(box);
          const pIn = V2.binomRange(100, 45, 55);
          const Q = [
            { kind: 'num', fig: 'mountain', q: '整座钟形山 $z=\\e^{-(x^2+y^2)}$ 的体积是多少？', answer: Math.PI, tol: 0.003,
              explain: '剥壳：$\\int_0^{\\infty}2\\pi r\\,\\e^{-r^2}dr=\\pi\\approx3.1416$。' },
            { kind: 'choice', fig: 'slice', q: '在 $y=1$ 处竖着切这座山，截面积是多少？', options: ['$\\sqrt\\pi$', '$\\e^{-1}$', '$\\sqrt\\pi\\,\\e^{-1}$', '$\\pi\\,\\e^{-1}$'], answer: 2,
              explain: '截面是压低了 $\\e^{-1}$ 倍的钟形曲线，面积 $A\\,\\e^{-1}=\\sqrt\\pi\\,\\e^{-1}\\approx' + U.fmt(SQRTPI / Math.E, 3) + '$。' },
            { kind: 'num', fig: 'half', q: '$\\displaystyle\\int_0^{\\infty}\\e^{-x^2}\\,dx=\\ ?$', answer: SQRTPI / 2, tol: 0.004,
              explain: '左右对称，取一半：$\\frac{\\sqrt\\pi}{2}\\approx0.8862$。' },
            { kind: 'num', fig: 'wide', q: '$\\displaystyle\\int_{-\\infty}^{\\infty}\\e^{-x^2/2}\\,dx=\\ ?$（提示：令 $x=\\sqrt2\\,u$）', answer: Math.sqrt(TAU), tol: 0.005,
              explain: '$dx=\\sqrt2\\,du$，所以等于 $\\sqrt2\\cdot\\sqrt\\pi=\\sqrt{2\\pi}\\approx2.5066$——正态分布分母里的那个数。' },
            { kind: 'choice', fig: 'coin', q: '100 枚硬币：$\\mu=50$，$\\sigma=5$。用钟形曲线估计，正面次数在 45 到 55 之间的概率最接近：', options: ['50%', '68%', '95%', '99.7%'], answer: 1,
              explain: '45 到 55 是 $\\mu\\pm1\\sigma$，钟形曲线给出约 68%。把 11 根柱子精确加起来是 ' + U.fmt(pIn * 100, 2, { fixed: true }) + '%——柱子有宽度，第八章会把这一点算进去。' },
          ];
          let qi = 0, first = 0;
          const status = Q.map(() => 0);        // 0 未做 1 一次答对 2 答对 3 看了答案
          const F = W.figure(fig, { title: '题目配图' });
          const VIEWS = {
            mountain: [-5, 5, -3, 3], slice: [-3.2, 3.2, -0.12, 1.15], half: [-3.2, 3.2, -0.12, 1.15],
            wide: [-4.2, 4.2, -0.12, 1.15], coin: [28, 72, -0.006, 0.092],
          };
          const p = new Plot(F.body, {
            xmin: -3.2, xmax: 3.2, ymin: -0.12, ymax: 1.15, height: 280, grid: false, xlabel: 'x', ylabel: '',
            draw(p) {
              const c = C(), k = Q[qi] ? Q[qi].fig : 'mountain';
              if (k === 'mountain') {
                const cam = cam3(p, { yaw: -0.28, pitch: 0.42 });
                ground(p, cam); axes3(p, cam);
                const ys = U.range(23).map(i => -2.2 + i * 0.2), d = y => cam.P(0, y, 0)[2];
                ys.sort((a, b) => d(a) - d(b)).forEach((y, i) => sheet(p, cam, y, { mask: 0.95, fill: c.blue, fillAlpha: 0.07, color: c.blue, alpha: 0.35 + 0.5 * i / 22, width: 1.1, glow: false }));
              } else if (k === 'slice' || k === 'half') {
                const f = k === 'slice' ? x => Math.exp(-1 - x * x) : bell;
                if (k === 'slice') p.fn(bell, { color: c.ink2, width: 1.3, dash: [5, 5], alpha: 0.75 });
                p.shade(f, k === 'half' ? 0 : -3.2, 3.2, { fill: Theme.a('blue', 0.28) });
                p.fn(f, { color: c.blue, width: 2.6 });
                p.label(k === 'slice' ? '截面 e⁻¹·e^(−x²)' : '这一半的面积 = ?', k === 'slice' ? 0.6 : 1.1, k === 'slice' ? 0.5 : 0.62, { size: 12, color: c.blue, bg: true });
              } else if (k === 'wide') {
                p.fn(bell, { color: c.ink2, width: 1.3, dash: [5, 5], alpha: 0.75 });
                p.shade(x => Math.exp(-x * x / 2), -4.2, 4.2, { fill: Theme.a('blue', 0.26) });
                p.fn(x => Math.exp(-x * x / 2), { color: c.blue, width: 2.6 });
                p.label('e^(−x²/2)', 1.4, 0.72, { size: 12, color: c.blue, bg: true });
              } else if (k === 'coin') {
                for (let m = 30; m <= 70; m++) {
                  const pr = V2.binomPMF(100, m), on = m >= 45 && m <= 55;
                  p.rect(m - 0.42, 0, 0.84, pr, { fill: Theme.a('blue', on ? 0.42 : 0.14), color: c.blue, width: 0.8, alpha: on ? 0.8 : 0.35, glow: false });
                }
                p.fn(x => Math.exp(-(x - 50) * (x - 50) / 50) / (5 * Math.sqrt(TAU)), { color: c.blue, width: 2.4 });
                for (const x of [45, 55]) p.seg(x, 0, x, 0.088, { color: c.gold, width: 1.6, dash: [4, 4] });
              }
            },
          });
          const prog = el('div', { class: 'btn-row', style: { gap: '6px' } });
          F.controls.appendChild(prog);
          function paintProg() {
            prog.innerHTML = '';
            Q.forEach((q, i) => {
              const st = status[i];
              prog.appendChild(W.tag((i + 1) + (st === 1 || st === 2 ? ' ✓' : st === 3 ? ' ·' : ''), st === 1 ? 'green' : st === 2 ? 'gold' : st === 3 ? '' : (i === qi ? 'accent' : '')));
            });
          }
          function setFig() {
            const q = Q[qi], v = VIEWS[q.fig];
            p.o.axes = q.fig !== 'mountain';
            p.o.xlabel = q.fig === 'coin' ? 'k' : 'x';
            p.o.ystep = q.fig === 'coin' ? 0.02 : null;
            p.setView(v[0], v[1], v[2], v[3]);
          }
          function load() {
            const q = Q[qi];
            box.innerHTML = '';
            setFig(); paintProg();
            const card = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '第 ' + (qi + 1) + ' 题' }), W.tag((qi + 1) + ' / ' + Q.length, 'gold')),
              el('p', { html: U.md(q.q), style: { margin: '4px 0 10px' } }));
            box.appendChild(card);
            const after = el('div');
            const finish = (st) => {
              status[qi] = st;
              if (st === 1) first++;
              after.innerHTML = '';
              after.appendChild(el('p', { class: 'small', html: U.md(q.explain), style: { margin: '10px 0 8px', color: 'var(--ink-2)' } }));
              after.appendChild(W.btn(qi < Q.length - 1 ? '下一题' : '结算', () => { qi++; if (qi < Q.length) load(); else done(); }, { kind: 'primary', small: true, icon: 'right' }));
              paintProg();
            };
            if (q.kind === 'num') {
              const peek = W.btn('看答案', () => {
                inp.querySelector('input').disabled = true;
                inp.querySelectorAll('button').forEach(b => { b.disabled = true; });
                peek.remove(); finish(3);
              }, { small: true, kind: 'quiet', icon: 'eye' });
              peek.style.display = 'none';
              const inp = W.numInput(card, {
                label: '答：', answer: q.answer, tol: q.tol,
                onResult: (ok, v, tries) => { if (ok) { peek.remove(); finish(tries === 1 ? 1 : 2); } else if (tries >= 2) peek.style.display = ''; },
              });
              card.appendChild(peek);
            } else {
              W.quiz(card, { options: q.options, answer: q.answer, cols: 2, onResult: ok => finish(ok ? 1 : 3) });
            }
            card.appendChild(after);
          }
          let result = null;
          function done() {
            qi = Q.length - 1;
            const stars = first >= 5 ? 3 : first >= 4 ? 2 : first >= 2 ? 1 : 0;
            if (stars) ctx.stars(stars);
            ctx.complete();
            box.innerHTML = '';
            paintProg();
            if (result) result.remove();
            result = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '测验结算' }), W.starsRow(stars)),
              el('p', { html: '五道题里一次答对 <b>' + first + '</b> 道。' + (first === 5 ? '剥壳、切片、换元、68–95–99.7——这座山你已经了如指掌。' : '回头再看看长镜头，或者再来一轮。') }));
            result.appendChild(W.btn('再来一轮', () => { qi = 0; first = 0; status.fill(0); if (result) { result.remove(); result = null; } load(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
            if (!ctx.more([result])) text.appendChild(result);
          }
          load();
        },
      },

      /* ================= 10 收获：里程碑 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：钟形曲线下的面积',
        render(body, ctx) {
          if (!ctx.has('i7-gauss')) ctx.award('i7-gauss');
          Book.milestone(body, ctx, {
            text: [
              '$\\e^{-x^2}$ 写不出原函数，可它下面的总面积有一个干净的值：$$\\int_{-\\infty}^{\\infty}\\e^{-x^2}\\,dx=\\sqrt\\pi\\approx1.7724538509$$',
              '秘诀是把曲线变成一座山 $z=\\e^{-x^2}\\e^{-y^2}$：剥壳，体积是 $\\pi$；切片，每一片都是压低了的钟形曲线，体积是 $A\\cdot A$。同一座山，所以 $A^2=\\pi$。',
              '回到钉板和硬币：有了 $\\sqrt\\pi$，钟形曲线才能当概率用——标准正态密度 $\\frac{1}{\\sqrt{2\\pi}}\\e^{-z^2/2}$ 下的总面积是 1。100 枚硬币的问题，变成了这条曲线下中间的一块面积；把柱子的宽度也算进去，就是 $z=-2.1$ 到 $2.1$ 之间。',
            ],
            notes: [
              '钟形山 $z=\\e^{-(x^2+y^2)}=\\e^{-x^2}\\,\\e^{-y^2}$。**剥壳**：$V=\\int_0^{\\infty}2\\pi r\\,\\e^{-r^2}dr=\\pi$。',
              '**切片**：$y$ 处的截面是压低了 $\\e^{-y^2}$ 倍的钟形曲线，面积 $A\\,\\e^{-y^2}$；叠起来 $V=\\int A\\,\\e^{-y^2}dy=A^2$。',
              '**高斯积分** $\\int_{-\\infty}^{\\infty}\\e^{-x^2}dx=\\sqrt\\pi$；半边 $\\frac{\\sqrt\\pi}{2}$；$\\Gamma(\\tfrac12)=\\sqrt\\pi$。',
              '**正态分布** $\\frac{1}{\\sigma\\sqrt{2\\pi}}\\e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}$ 由换元 $x=\\mu+\\sigma\\sqrt2\\,u$ 得到，总面积为 1；$\\pm1,2,3\\sigma$ 以内约 68%、95%、99.7%。',
              '极坐标面积元 $r\\,dr\\,d\\theta$：一圈的 $2\\pi$，就是答案里 $\\pi$ 的来历；正方形夹在两个圆之间，让推理站得住。',
              '同一个乘法 $\\e^{-x^2-y^2}=\\e^{-x^2}\\e^{-y^2}$，让高斯模糊可以先行后列；斯特林公式 $n!\\approx\\sqrt{2\\pi n}\\,(n/\\e)^n$ 里也藏着这个 $\\sqrt\\pi$。',
            ],
            next: '终极问题要的不是整条曲线下的面积，而是中间那一块。没有原函数，就把 $\\e^{-x^2}$ 展开成级数、一项一项地积——只用加减乘除，点亮 Φ 键。',
          });
        },
      },
    ],
  });
})();
