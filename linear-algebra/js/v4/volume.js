/* =========================================================
   附卷 · 空间 —— 分卷定义：终极问题、拼图、封面
   ---------------------------------------------------------
   终极问题：一个 3×3 的数阵，每行、每列、两条对角线的和都相同——这样的"幻方"一共有多少种？
   不限于 1 到 9 时有无穷多个，可它们组成一个三维的子空间：只要三个数（中心 c 和两个参数 a、b）就能写出全部。
   这一卷讲一般的向量空间、子空间、核与像、维数、直和、四个基本子空间与不变子空间。
   之后加载的章节都归入这一卷（js/v4/c0…c8）。
   ========================================================= */
(function () {
  'use strict';

  /**
   * 封面长动画（32 秒一轮）：
   * 一个 3×3 的数阵在幻方空间里缓缓漂移——三个参数 (c, a, b) 沿一条闭合的曲线连续变化，
   * 九个数都在变，可八条线（三行、三列、两条对角线）的和始终相同；
   * 每一轮有一刻恰好经过洛书 (5, 3, 1)：九个数变成 1…9 的整数，八条线一齐亮起 15。
   */
  function magicArt(cv) {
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
    const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
    const NUMF = 'KaTeX_Main, "Times New Roman", serif';
    const L = LA.MAGIC.lines(3);
    U.loop((dt, t) => {
      if (!W) return;
      const P = Theme.stage;
      const al = (col, a) => { const save = Theme.c; Theme.c = P; const r = Theme.a(col, a); Theme.c = save; return r; };
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const narrow = W < 980;
      const cell = narrow ? Math.min(W / 7, 56) : Math.min(H / 6.2, 104);
      const gx = narrow ? W * 0.5 - cell * 1.5 : W * 0.69 - cell * 1.5, gy = narrow ? H * 0.62 : H * 0.5 - cell * 1.5;
      const CYCLE = 32, tau = t % CYCLE;
      const k = U.smooth(tau / 1.2) * (1 - U.smooth((tau - (CYCLE - 1.4)) / 1.2));
      // 参数沿闭合曲线走；在 tau = 16 附近停留在洛书
      const s = tau / CYCLE * Math.PI * 2;
      const hold = Math.exp(-Math.pow((tau - 16) / 1.6, 2));
      const free = [5 + 2.2 * Math.sin(s + 0.4), 3 + 2.6 * Math.sin(2 * s + 1.1), 1 + 2.4 * Math.cos(3 * s + 0.2)];
      const pull = U.smoother(U.clamp(hold * 1.15, 0, 1));
      const pc = free.map((v, i) => v + ([5, 3, 1][i] - v) * pull);
      const M = LA.MAGIC.LUCAS(pc[0], pc[1], pc[2]).flat();
      const sum = 3 * pc[0];
      // 八条线：扫过的那一条更亮
      const hot = Math.floor(tau * 1.2) % 8;
      L.forEach((ln, i) => {
        const a = ln[0], b = ln[2];
        const ca = [gx + (a % 3 + 0.5) * cell, gy + (Math.floor(a / 3) + 0.5) * cell], cb = [gx + (b % 3 + 0.5) * cell, gy + (Math.floor(b / 3) + 0.5) * cell];
        const ext = 0.62 * cell, dx = cb[0] - ca[0], dy = cb[1] - ca[1], dl = Math.hypot(dx, dy);
        const A0 = [ca[0] - dx / dl * ext, ca[1] - dy / dl * ext], B0 = [cb[0] + dx / dl * ext, cb[1] + dy / dl * ext];
        const glow = i === hot ? 1 : 0.25 + 0.75 * pull;
        c.strokeStyle = al(i < 3 ? P.green : i < 6 ? P.accent : P.violet, (0.12 + 0.3 * glow) * k);
        c.lineWidth = i === hot ? 2.2 : 1.2;
        c.beginPath(); c.moveTo(A0[0], A0[1]); c.lineTo(B0[0], B0[1]); c.stroke();
        if (i === hot || pull > 0.5) {
          c.font = '500 ' + (narrow ? 11 : 12) + 'px ' + MONO;
          c.fillStyle = al(i < 3 ? P.green : i < 6 ? P.accent : P.violet, 0.9 * k);
          c.textAlign = 'center';
          c.fillText(LA.fmt(sum, pull > 0.9 ? 0 : 2), B0[0] + dx / dl * 16, B0[1] + dy / dl * 16 + 4);
        }
      });
      // 九格
      c.strokeStyle = al(P.ink, 0.35 * k); c.lineWidth = 1;
      for (let i = 0; i <= 3; i++) {
        c.beginPath(); c.moveTo(gx, gy + i * cell); c.lineTo(gx + 3 * cell, gy + i * cell); c.stroke();
        c.beginPath(); c.moveTo(gx + i * cell, gy); c.lineTo(gx + i * cell, gy + 3 * cell); c.stroke();
      }
      M.forEach((v, i) => {
        const x = gx + (i % 3 + 0.5) * cell, y = gy + (Math.floor(i / 3) + 0.5) * cell;
        c.font = (pull > 0.9 ? '500 ' : '400 ') + Math.round(cell * (pull > 0.9 ? 0.46 : 0.34)) + 'px ' + (pull > 0.9 ? NUMF : MONO);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = al(pull > 0.9 ? P.gold : P.ink, (0.55 + 0.45 * pull) * k);
        c.fillText(pull > 0.9 ? String(Math.round(v)) : LA.fmt(v, 1), x, y);
      });
      c.textBaseline = 'alphabetic';
      // 坐标读数
      c.globalAlpha = k;
      c.textAlign = 'left';
      const rx = narrow ? W * 0.06 : W * 0.45, ry = narrow ? H * 0.5 : H * 0.2;
      c.font = '500 ' + (narrow ? 12 : 13) + 'px ' + MONO;
      c.fillStyle = al(P.muted || '#8b95a8', 0.95);
      c.fillText('(c, a, b)', rx, ry);
      c.font = '500 ' + (narrow ? 16 : 19) + 'px ' + MONO;
      c.fillStyle = al(P.gold, 1);
      c.fillText('(' + pc.map(v => LA.fmt(v, pull > 0.9 ? 0 : 2)).join(', ') + ')', rx, ry + (narrow ? 22 : 27));
      if (pull > 0.9) { c.font = '500 ' + (narrow ? 12 : 13) + 'px ' + MONO; c.fillStyle = al(P.ink, 0.9); c.fillText('洛书', rx, ry + (narrow ? 42 : 52)); }
      c.globalAlpha = 1;
    });
  }

  Book.volume({
    id: 'v4', no: '附卷', name: '空间', sub: '一部关于向量空间与分解的互动之书',
    question: '一个 3×3 的数阵，每行、每列、两条对角线的和都相同——这样的"幻方"一共有多少种？',
    questionMd: '一个 $3\\times3$ 的数阵，每行、每列、两条对角线的和都相同——这样的"幻方"一共有多少种？——它们组成一个三维空间。',
    lede: '洛书的每一行、每一列、每条对角线，加起来都是 15。<br>允许填任意的数，这样的数阵有无穷多个——<br>可只要三个数，就能把它们全部写出来。为什么？',
    motto: ['横竖斜看', '总是一样'],
    legend: [['gold', '空间里的向量'], ['blue', '子空间'], ['violet', '像 · 列空间'], ['accent', '核 · 被压成零的']],
    quest: [
      { ch: 'spaces', key: 'V', title: '不只是箭头', text: '矩阵、多项式、函数、数列：能相加、能伸缩，就是向量' },
      { ch: 'subspace', key: 'U', title: '空间里的小空间', text: '子空间：对加法和数乘封闭；所有幻方组成一个子空间' },
      { ch: 'kernel', key: 'ker', title: '被压成零的', text: '核与像；秩 + 零化度 = 未知数个数' },
      { ch: 'dim', key: 'dim', title: '数一数维数', text: '9 个格子、6 条独立的约束：幻方空间是 3 维' },
      { ch: 'sum', key: '⊕', title: '拆成两块', text: '直和：幻方 = 常数幻方 ⊕ 和为 0 的幻方' },
      { ch: 'four', key: '⊥', title: '四个基本子空间', text: '行空间 ⊥ 零空间，列空间 ⊥ 左零空间' },
      { ch: 'invariant', key: '↺', title: '在里面打转', text: '不变子空间：转一转、翻一翻，幻方还是幻方' },
      { ch: 'magic', key: '洛', title: '所有的幻方', text: '$c\\cdot$全 1 $+\\,a M_a+b M_b$；洛书是 $(5,3,1)$；$n\\times n$ 幻方是 $n^2-2n$ 维' },
    ],
    art: magicArt,
  });
})();
