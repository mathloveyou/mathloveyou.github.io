/* =========================================================
   卷一 · 变换 —— 分卷定义：终极问题、拼图、封面
   ---------------------------------------------------------
   终极问题：手机只收到几颗卫星发来的时间信号，怎样算出你在地球上的哪个位置？
   每颗卫星给出"你离我多远"——一个球面方程。两个球面方程相减，平方项消掉，只剩一次方程；
   再把手机时钟的误差当作第四个未知数，5 颗卫星就给出一个 4×4 的线性方程组，高斯消元解出它。
   之后加载的章节都归入这一卷（js/v1/c0…c8）。
   ========================================================= */
(function () {
  'use strict';

  /**
   * 封面长动画（32 秒一轮）：
   * 前 20 秒，整张网格跟着一串矩阵缓缓变形（旋转 → 剪切 → 压扁到一条线 → 翻面 → 回到原样），
   * 绿色的 î、朱色的 ĵ 是矩阵的两列，金色向量 x 和它的像 Ax（紫）一起跟着走——格线始终平行、等距，原点不动。
   * 后 12 秒，网格淡去，三个基站各自画出一圈"距离"，三个圆收拢到同一点：你在这里。
   */
  function gridArt(cv) {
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
    const I = [[1, 0], [0, 1]];
    const R30 = LA.rot2(Math.PI / 6);
    const KEYS = [I, R30, [[1, 0.9], [0, 1]], [[1.25, 0.5], [0.55, 1.1]], [[1, 2], [0.5, 1]], [[-0.9, 0.4], [0.3, 1.1]], I];
    const SEG = 20 / (KEYS.length - 1);
    const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
    const XV = [2, 1];
    const TOW = [[-3.2, -1.6], [2.8, -2.2], [0.6, 2.8]], ME = [0.9, -0.2];

    U.loop((dt, t) => {
      if (!W) return;
      const P = Theme.stage;
      const A = (col, a) => { const save = Theme.c; Theme.c = P; const r = Theme.a(col, a); Theme.c = save; return r; };
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const narrow = W < 980;
      const ox = narrow ? W * 0.5 : W * 0.7, oy = narrow ? H * 0.76 : H * 0.52;
      const u = narrow ? Math.min(W / 11, 40) : Math.min(H / 9, 78);
      const S = (x, y) => [ox + x * u, oy - y * u];
      const CYCLE = 32, tau = t % CYCLE;
      const fadeIn = U.smooth(tau / 1.2), fadeOut = 1 - U.smooth((tau - (CYCLE - 1.4)) / 1.2);
      const k = fadeIn * fadeOut;

      // 第一段：网格变形
      const gA = 1 - U.smooth((tau - 19.5) / 1.5);
      if (gA > 0) {
        const s = Math.min(KEYS.length - 2, Math.floor(Math.min(tau, 19.99) / SEG));
        const e = U.smoother(U.clamp((tau - s * SEG) / SEG, 0, 1));
        const M = LA.lerpM(KEYS[s], KEYS[s + 1], e);
        const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
        const T = (x, y) => S(M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y);
        const G = 9;
        // 原来的网格（极淡）
        c.lineWidth = 1;
        c.strokeStyle = A('#7f8aa3', 0.07 * k * gA);
        c.beginPath();
        for (let i = -G; i <= G; i++) { let a = S(i, -G), b = S(i, G); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); a = S(-G, i); b = S(G, i); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
        c.stroke();
        // 变换后的网格：左端渐隐，融进标题区
        const fade = c.createLinearGradient(narrow ? 0 : W * 0.38, 0, narrow ? 0 : W * 0.56, 0);
        fade.addColorStop(0, A(P.blue, 0)); fade.addColorStop(1, A(P.blue, 0.34 * k * gA));
        c.strokeStyle = narrow ? A(P.blue, 0.26 * k * gA) : fade;
        c.beginPath();
        for (let i = -G; i <= G; i++) { let a = T(i, -G), b = T(i, G); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); a = T(-G, i); b = T(G, i); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
        c.stroke();
        // 单位正方形的像
        const q = [T(0, 0), T(1, 0), T(1, 1), T(0, 1)];
        c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
        c.fillStyle = A(det >= 0 ? P.blue : P.accent, 0.16 * k * gA); c.fill();
        // î、ĵ、x、Ax
        const arrow = (to, col, w, from = S(0, 0)) => {
          const ang = Math.atan2(to[1] - from[1], to[0] - from[0]), L = Math.hypot(to[0] - from[0], to[1] - from[1]);
          if (L < 2) return;
          c.strokeStyle = A(col, 0.14 * k * gA); c.lineWidth = w + 6;
          c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo(to[0], to[1]); c.stroke();
          c.strokeStyle = A(col, 0.95 * k * gA); c.lineWidth = w;
          c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo(to[0] - Math.cos(ang) * 6, to[1] - Math.sin(ang) * 6); c.stroke();
          const hs = Math.min(11, L * 0.6);
          c.fillStyle = A(col, 0.95 * k * gA);
          c.beginPath(); c.moveTo(to[0], to[1]);
          c.lineTo(to[0] - hs * Math.cos(ang - 0.42), to[1] - hs * Math.sin(ang - 0.42));
          c.lineTo(to[0] - hs * Math.cos(ang + 0.42), to[1] - hs * Math.sin(ang + 0.42));
          c.closePath(); c.fill();
        };
        arrow(S(XV[0], XV[1]), P.gold, 1.6);
        arrow(T(XV[0], XV[1]), P.violet, 2.2);
        arrow(T(1, 0), P.green, 2.6);
        arrow(T(0, 1), P.accent, 2.6);
        // 矩阵读数
        const rx = narrow ? W * 0.06 : W * 0.45, ry = narrow ? H * 0.5 : H * 0.2;
        c.globalAlpha = k * gA;
        c.font = '500 ' + (narrow ? 13 : 15) + 'px ' + MONO;
        c.textAlign = 'right';
        const col = (v, x, y, cl) => { c.fillStyle = A(cl, 1); c.fillText(LA.fmt(v, 2).padStart(5), x, y); };
        const cw = narrow ? 50 : 60, lh = narrow ? 20 : 24;
        col(M[0][0], rx + cw, ry, P.green); col(M[0][1], rx + 2 * cw, ry, P.accent);
        col(M[1][0], rx + cw, ry + lh, P.green); col(M[1][1], rx + 2 * cw, ry + lh, P.accent);
        c.strokeStyle = A(P.ink, 0.5); c.lineWidth = 1;
        c.beginPath(); c.moveTo(rx + 6, ry - lh * 0.8); c.lineTo(rx + 2, ry - lh * 0.8); c.lineTo(rx + 2, ry + lh * 0.4); c.lineTo(rx + 6, ry + lh * 0.4);
        c.moveTo(rx + 2 * cw + 8, ry - lh * 0.8); c.lineTo(rx + 2 * cw + 12, ry - lh * 0.8); c.lineTo(rx + 2 * cw + 12, ry + lh * 0.4); c.lineTo(rx + 2 * cw + 8, ry + lh * 0.4); c.stroke();
        c.textAlign = 'left';
        c.font = '500 ' + (narrow ? 11 : 12) + 'px ' + MONO;
        c.fillStyle = A(Math.abs(det) < 0.05 ? P.accent : (P.muted || '#8b95a8'), 0.95);
        c.fillText('det = ' + LA.fmt(det, 2), rx, ry + lh * 2.1);
        c.globalAlpha = 1;
      }

      // 第二段：三个基站，三圈距离，交于一点
      const t2 = tau - 20.5;
      if (t2 > 0) {
        const kk = k * U.smooth(t2 / 0.8);
        TOW.forEach((tw, i) => {
          const g = U.smoother(U.clamp((t2 - 0.6 - i * 1.4) / 2.6, 0, 1));
          const d = Math.hypot(ME[0] - tw[0], ME[1] - tw[1]) * g;
          const [px, py] = S(tw[0], tw[1]);
          c.strokeStyle = A(P.violet, 0.12 * kk); c.lineWidth = 7;
          c.beginPath(); c.arc(px, py, d * u, 0, Math.PI * 2); c.stroke();
          c.strokeStyle = A(P.violet, 0.75 * kk); c.lineWidth = 1.4;
          c.beginPath(); c.arc(px, py, d * u, 0, Math.PI * 2); c.stroke();
          c.fillStyle = A(P.ink, 0.9 * kk);
          c.beginPath(); c.arc(px, py, 3.5, 0, Math.PI * 2); c.fill();
        });
        const hit = U.smooth((t2 - 6.4) / 1.2);
        if (hit > 0) {
          const [px, py] = S(ME[0], ME[1]);
          const pulse = 1 + 0.25 * Math.sin(t2 * 4);
          c.fillStyle = A(P.gold, 0.18 * kk * hit);
          c.beginPath(); c.arc(px, py, 16 * pulse, 0, Math.PI * 2); c.fill();
          c.fillStyle = A(P.gold, kk * hit);
          c.beginPath(); c.arc(px, py, 5.5, 0, Math.PI * 2); c.fill();
          c.globalAlpha = kk * hit;
          c.font = '500 ' + (narrow ? 12 : 14) + 'px ' + MONO;
          c.fillStyle = A(P.gold, 1);
          c.textAlign = 'left';
          c.fillText('你在这里', px + 14, py - 12);
          c.globalAlpha = 1;
        }
      }
    });
  }

  Book.volume({
    id: 'v1', no: '卷一', name: '变换', sub: '一部关于线性变换的互动之书',
    question: '手机只收到几颗卫星发来的时间信号，怎样算出你在地球上的哪个位置？',
    questionMd: '手机只收到几颗卫星发来的时间信号，怎样算出你在地球上的哪个位置？——答案藏在一个 $4\\times4$ 的线性方程组里。',
    lede: '你的手机只收到几颗卫星发来的"我在哪、现在几点"。<br>它怎样算出你站在地球上的哪一点？<br>带着这个问题，我们从一支箭头一路走到高斯消元。',
    motto: ['格线依旧平行', '原点始终不动'],
    legend: [['green', 'î · 第一列'], ['accent', 'ĵ · 第二列'], ['gold', '输入向量 x'], ['violet', '输出 Ax · 测得的距离']],
    quest: [
      { ch: 'vectors', key: 'x⃗', title: '位置是一个向量', text: '东、北、天三个数；离卫星多远，是向量差的长度 $\\sqrt{x^2+y^2+z^2}$' },
      { ch: 'span', key: 'Σ', title: '用几列凑出一列', text: '解方程组，就是问右边那一列能不能由左边几列凑出来' },
      { ch: 'matrix', key: 'A', title: '方程组是一个变换', text: '$A\\vec x=\\vec b$：找出被 $A$ 送到 $\\vec b$ 的那个 $\\vec x$' },
      { ch: 'compose', key: 'R', title: '换到你脚下', text: '两个旋转相乘：把地心坐标换成你脚下的东、北、天' },
      { ch: 'det', key: 'det', title: '卫星摆得好不好', text: '行列式接近 0 时，一点测距误差会放大成很大的位置误差' },
      { ch: 'elim', key: '⇣', title: '一行一行消去', text: '高斯消元：四个方程、四个未知数，只用加减乘除' },
      { ch: 'inverse', key: 'A⁻¹', title: '解是不是唯一', text: '满秩才有唯一解；逆矩阵告诉我们误差怎样传进位置' },
      { ch: 'fix', key: '◎', title: '你在这里', text: '球面两两相减变成平面，把钟差当第四个未知数：5 颗卫星解出位置' },
    ],
    art: gridArt,
  });
})();
