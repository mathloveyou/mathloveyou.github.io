/* =========================================================
   卷三 · 最近 —— 分卷定义：终极问题、拼图、封面
   ---------------------------------------------------------
   终极问题：只给电脑一千多个欧洲人的 DNA，不告诉它任何人来自哪里，它能画出一张欧洲地图吗？
   能。2008 年诺文布雷等人在《自然》上发表：约 1400 名欧洲人、约 20 万个位点，取数据最"伸展"的两个方向（主成分）
   投影下去，散点自己排成欧洲的形状；旋转约 16°，就和地图对上。
   之后加载的章节都归入这一卷（js/v3/c0…c8）。
   ========================================================= */
(function () {
  'use strict';

  /**
   * 封面长动画（30 秒一轮）：
   * 一团斜着的椭圆形点云缓缓呼吸；一条蓝线转动着寻找"最伸展"的方向，每个点向它垂下一条朱色的误差线，
   * 读数是投影的方差；蓝线停在主轴上时方差最大、误差最小。随后所有点落到蓝线上（投影），再弹回原处。
   */
  function cloudArt(cv) {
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
    const R = LA.rng(16), N = 140, TH = 0.52;
    const pts = Array.from({ length: N }, () => {
      const a = LA.gauss(R) * 1.35, b = LA.gauss(R) * 0.42;
      return [a * Math.cos(TH) - b * Math.sin(TH), a * Math.sin(TH) + b * Math.cos(TH)];
    });
    const mx = pts.reduce((s, p) => s + p[0], 0) / N, my = pts.reduce((s, p) => s + p[1], 0) / N;
    pts.forEach(p => { p[0] -= mx; p[1] -= my; });
    let sxx = 0, sxy = 0, syy = 0; pts.forEach(([x, y]) => { sxx += x * x; sxy += x * y; syy += y * y; });
    const best = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
    U.loop((dt, t) => {
      if (!W) return;
      const P = Theme.stage;
      const al = (col, a) => { const save = Theme.c; Theme.c = P; const r = Theme.a(col, a); Theme.c = save; return r; };
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const narrow = W < 980;
      const ox = narrow ? W * 0.5 : W * 0.7, oy = narrow ? H * 0.76 : H * 0.53;
      const u = narrow ? Math.min(W / 9, 44) : Math.min(H / 7.5, 92);
      const S = (x, y) => [ox + x * u, oy - y * u];
      const CYCLE = 30, tau = t % CYCLE;
      const k = U.smooth(tau / 1.2) * (1 - U.smooth((tau - (CYCLE - 1.4)) / 1.2));
      // 方向：前 16 秒转着找，之后停在主轴上
      const search = U.smoother(U.clamp(tau / 16, 0, 1));
      const ang = best - 1.9 * (1 - search) + 0.35 * Math.sin(tau * 0.9) * (1 - search);
      const d = [Math.cos(ang), Math.sin(ang)];
      const drop = U.smoother(U.clamp((tau - 18) / 2.5, 0, 1)) * (1 - U.smoother(U.clamp((tau - 24.5) / 2.5, 0, 1)));
      let vr = 0;
      // 蓝线
      c.strokeStyle = al(P.blue, 0.14 * k); c.lineWidth = 8;
      let a = S(-d[0] * 5, -d[1] * 5), b = S(d[0] * 5, d[1] * 5);
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      c.strokeStyle = al(P.blue, 0.85 * k); c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      pts.forEach(p => {
        const s = p[0] * d[0] + p[1] * d[1]; vr += s * s;
        const q = [s * d[0], s * d[1]];
        const cur = [p[0] + (q[0] - p[0]) * drop, p[1] + (q[1] - p[1]) * drop];
        const P0 = S(cur[0], cur[1]), Q0 = S(q[0], q[1]);
        if (drop < 0.98) { c.strokeStyle = al(P.accent, 0.28 * k * (1 - drop)); c.lineWidth = 1; c.beginPath(); c.moveTo(P0[0], P0[1]); c.lineTo(Q0[0], Q0[1]); c.stroke(); }
        c.fillStyle = al(P.gold, 0.9 * k);
        c.beginPath(); c.arc(P0[0], P0[1], 2.4, 0, Math.PI * 2); c.fill();
      });
      vr /= N;
      const tot = (sxx + syy) / N;
      c.globalAlpha = k;
      c.textAlign = 'left';
      const rx = narrow ? W * 0.06 : W * 0.46, ry = narrow ? H * 0.5 : H * 0.2;
      c.font = '500 ' + (narrow ? 12 : 13) + 'px ' + MONO;
      c.fillStyle = al(P.muted || '#8b95a8', 0.95);
      c.fillText('沿蓝线的方差 / 总方差', rx, ry);
      c.font = '500 ' + (narrow ? 17 : 21) + 'px ' + MONO;
      c.fillStyle = al(P.blue, 1);
      c.fillText((vr / tot * 100).toFixed(1) + '%', rx, ry + (narrow ? 22 : 28));
      c.globalAlpha = 1;
    });
  }

  Book.volume({
    id: 'v3', no: '卷三', name: '最近', sub: '一部关于投影与分解的互动之书',
    question: '只给电脑一千多个欧洲人的 DNA，不告诉它任何人来自哪里，它能画出一张欧洲地图吗？',
    questionMd: '只给电脑一千多个欧洲人的 DNA，不告诉它任何人来自哪里，它能画出一张欧洲地图吗？——2008 年的答案是：能。',
    lede: '约 1400 个人，每人约 20 万个基因位点，排成一张巨大的表。<br>不告诉电脑谁来自哪里，它能从中看出欧洲的样子吗？<br>带着这个问题，我们从内积一路走到主成分分析。',
    motto: ['离得最近', '看得最清'],
    legend: [['gold', '数据 · 向量 b'], ['violet', '投影 · 拟合'], ['accent', '误差 · 残差'], ['blue', '子空间 · 主轴']],
    quest: [
      { ch: 'inner', key: '·', title: '有多像', text: '内积与夹角：$\\cos\\theta=\\dfrac{\\vec a\\cdot\\vec b}{|\\vec a|\\,|\\vec b|}$' },
      { ch: 'proj', key: '⊥', title: '压下去', text: '投影：误差和子空间垂直' },
      { ch: 'lsq', key: 'x̂', title: '最贴近', text: '最小二乘：$A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$' },
      { ch: 'ortho', key: 'Q', title: '互相垂直的坐标轴', text: '施密特正交化：$A=QR$，$Q^{\\mathsf T}Q=I$' },
      { ch: 'spectral', key: 'C', title: '数据云的主轴', text: '协方差矩阵对称：主轴互相垂直，特征值是方差' },
      { ch: 'svd', key: 'σ', title: '旋转、拉伸、再旋转', text: '$A=U\\Sigma V^{\\mathsf T}$：第一个奇异向量是最伸展的方向' },
      { ch: 'faces', key: 'k', title: '只留几项', text: '低秩近似：前几个奇异值就够认出一张脸' },
      { ch: 'pca', key: 'PC', title: '基因画出地图', text: '主成分分析：投影到前两个主成分，转一个角度就是欧洲' },
    ],
    art: cloudArt,
  });
})();
