/* =========================================================
   卷二 · 不变 —— 分卷定义：终极问题、拼图、封面
   ---------------------------------------------------------
   终极问题：网页的重要性取决于链接它的网页有多重要——这是一个循环定义。Google 怎样给几十亿个网页排名？
   答案是转移矩阵的特征向量（特征值 1），用幂迭代求：一轮轮做乘法和加法，排名就稳定下来。
   之后加载的章节都归入这一卷（js/v2/c0…c8）。
   ========================================================= */
(function () {
  'use strict';

  /**
   * 封面长动画（30 秒一轮）：
   * 前 16 秒，单位圆上一圈金色向量 x 和它们的像 Ax（紫）——几乎每一支都被转开了，只有两条蓝色直线上的向量方向不变；
   * 后 14 秒，一支金色箭头被同一个矩阵一遍遍地乘、再缩回单位长度，越来越贴近最"强"的那条蓝线，读数收敛到 λ₁。
   */
  function eigenArt(cv) {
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
    const A = [[1.6, 0.6], [0.3, 0.9]];
    const E = LA.eig2(A);
    const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
    U.loop((dt, t) => {
      if (!W) return;
      const P = Theme.stage;
      const al = (col, a) => { const save = Theme.c; Theme.c = P; const r = Theme.a(col, a); Theme.c = save; return r; };
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const narrow = W < 980;
      const ox = narrow ? W * 0.5 : W * 0.7, oy = narrow ? H * 0.76 : H * 0.52;
      const u = narrow ? Math.min(W / 7, 52) : Math.min(H / 5.4, 120);
      const S = (x, y) => [ox + x * u, oy - y * u];
      const CYCLE = 30, tau = t % CYCLE;
      const k = U.smooth(tau / 1.2) * (1 - U.smooth((tau - (CYCLE - 1.4)) / 1.2));
      const line = (a, b, col, w, alpha) => { c.strokeStyle = al(col, alpha); c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
      const arrow = (from, to, col, w, alpha) => {
        const ang = Math.atan2(to[1] - from[1], to[0] - from[0]), L = Math.hypot(to[0] - from[0], to[1] - from[1]);
        if (L < 2) return;
        line(from, [to[0] - Math.cos(ang) * 5, to[1] - Math.sin(ang) * 5], col, w, alpha);
        const hs = Math.min(8, L * 0.6);
        c.fillStyle = al(col, alpha);
        c.beginPath(); c.moveTo(to[0], to[1]);
        c.lineTo(to[0] - hs * Math.cos(ang - 0.45), to[1] - hs * Math.sin(ang - 0.45));
        c.lineTo(to[0] - hs * Math.cos(ang + 0.45), to[1] - hs * Math.sin(ang + 0.45));
        c.closePath(); c.fill();
      };
      // 两条特征方向（蓝）
      [E.v1, E.v2].forEach((v, i) => {
        const R = 4;
        line(S(-v[0] * R, -v[1] * R), S(v[0] * R, v[1] * R), P.blue, i ? 1 : 1.6, (i ? 0.35 : 0.6) * k);
      });
      const phase1 = 1 - U.smooth((tau - 15) / 1.4);
      if (phase1 > 0) {
        const N = 24, sweep = U.smooth(tau / 6);
        for (let j = 0; j < N; j++) {
          const th = j / N * Math.PI * 2 + t * 0.05;
          const x = [Math.cos(th), Math.sin(th)], y = LA.mv(A, x);
          const yy = [x[0] + (y[0] - x[0]) * sweep, x[1] + (y[1] - x[1]) * sweep];
          const cross = Math.abs(x[0] * y[1] - x[1] * y[0]) / LA.norm(y);
          const onEig = cross < 0.06;
          arrow(S(0, 0), S(x[0], x[1]), P.gold, 1, 0.32 * k * phase1);
          arrow(S(0, 0), S(yy[0], yy[1]), onEig ? P.blue : P.violet, onEig ? 2.4 : 1.2, (onEig ? 0.95 : 0.55) * k * phase1);
        }
      }
      const t2 = tau - 15.5;
      if (t2 > 0) {
        const kk = k * U.smooth(t2 / 0.8);
        let x = [Math.cos(2.2), Math.sin(2.2)];
        const steps = Math.min(9, Math.floor(t2 / 1.3));
        const frac = U.smoother(U.clamp((t2 - steps * 1.3) / 1.0, 0, 1));
        let ratio = 0;
        for (let s = 0; s < steps; s++) {
          const y = LA.mv(A, x); ratio = LA.norm(y); const nx = LA.scale(y, 1 / ratio);
          arrow(S(0, 0), S(x[0] * 1.6, x[1] * 1.6), P.gold, 1.2, 0.18 * kk);
          x = nx;
        }
        const y = LA.mv(A, x), L = LA.norm(y), nx = LA.scale(y, 1 / L);
        const cur = [x[0] + (nx[0] - x[0]) * frac, x[1] + (nx[1] - x[1]) * frac], cl = LA.norm(cur);
        arrow(S(0, 0), S(cur[0] / cl * 1.6, cur[1] / cl * 1.6), P.gold, 2.6, 0.95 * kk);
        c.globalAlpha = kk;
        c.font = '500 ' + (narrow ? 12 : 14) + 'px ' + MONO;
        c.fillStyle = al(P.muted || '#8b95a8', 0.95);
        c.textAlign = 'left';
        const rx = narrow ? W * 0.06 : W * 0.46, ry = narrow ? H * 0.5 : H * 0.2;
        c.fillText('|Ax| / |x|', rx, ry);
        c.font = '500 ' + (narrow ? 17 : 21) + 'px ' + MONO;
        c.fillStyle = al(P.blue, 1);
        c.fillText((steps ? ratio : L).toFixed(6), rx, ry + (narrow ? 22 : 28));
        c.font = '500 ' + (narrow ? 11 : 12) + 'px ' + MONO;
        c.fillStyle = al(P.muted || '#8b95a8', 0.85);
        c.fillText('λ₁ = ' + E.l1.toFixed(6), rx, ry + (narrow ? 40 : 50));
        c.globalAlpha = 1;
      }
    });
  }

  Book.volume({
    id: 'v2', no: '卷二', name: '不变', sub: '一部关于特征向量的互动之书',
    question: '网页的重要性取决于链接它的网页有多重要——这是一个循环定义。Google 怎样给几十亿个网页排名？',
    questionMd: '网页的重要性取决于链接它的网页有多重要——这是一个循环定义。Google 怎样给几十亿个网页排名？——答案是一个"乘了以后不变"的向量。',
    lede: '一个网页重不重要，要看谁链接了它；<br>而它们重不重要，又要看谁链接了它们。<br>带着这个循环，我们从换一组基一路走到 PageRank。',
    motto: ['方向不变', '只是伸缩'],
    legend: [['gold', '输入 x · 迭代'], ['violet', '输出 Ax'], ['blue', '特征方向 · λ'], ['green', 'î · 第一列']],
    quest: [
      { ch: 'coords', key: 'B', title: '换一组基', text: '同一个向量，换一组基就是另一列数：新坐标 $=P^{-1}\\vec x$' },
      { ch: 'eigen', key: 'v', title: '方向不变的向量', text: '$A\\vec v=\\lambda\\vec v$：排名向量就是一个特征向量' },
      { ch: 'chareq', key: 'λ', title: '先找出 λ', text: '$\\det(A-\\lambda I)=0$；每列和为 1 的矩阵一定有特征值 1' },
      { ch: 'diag', key: 'Λ', title: '乘一百次', text: '$A^k=P\\Lambda^kP^{-1}$：最大的特征值说了算' },
      { ch: 'dynamics', key: '↻', title: '一年又一年', text: '$\\vec x_{k+1}=A\\vec x_k$：比例趋向最大特征值的特征向量' },
      { ch: 'markov', key: 'P', title: '随机游走', text: '马尔可夫链的平稳分布：$P\\vec\\pi=\\vec\\pi$' },
      { ch: 'perron', key: 'ρ', title: '唯一的排名', text: '全正的矩阵：最大特征值唯一，特征向量全正（佩龙—弗罗贝尼乌斯）' },
      { ch: 'surfer', key: 'G', title: '点亮排名', text: '谷歌矩阵 $0.85M+0.15\\cdot\\tfrac1n$ + 幂迭代：一轮轮乘加，排名稳定' },
    ],
    art: eigenArt,
  });
})();
