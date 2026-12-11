/* =========================================================
   长镜头 · 卷三第三章 —— 最贴近（约 68 秒，插在 normaleq 之后）
   ① 三个点、一条候选直线：残差线段与残差正方形随直线变化，读数是残差平方和 S
   ② 每条直线是参数平面上的一点 (c, m)：S 的等高线是一圈圈椭圆（一只碗），顺着碗壁走到碗底
   ③ 换到三维：三个 y 值是向量 b，拟合值 Ax 在两列张成的平面（列空间）上走；|b − Ax|² 就是 S
   ④ Ax 滑到垂足：误差 e 垂直于两列 ⇒ 法方程；镜头转到侧面，e 笔直地立在平面上
   ⑤ 回到直线：Σe = 0、Σxe = 0；再一个个添点，每次重新投影
   画图小件来自第三章 c3-lsq.js 里的 window.Lsq3。
   色彩：金 数据 b · 紫 拟合值 Ax · 朱 残差 e · 蓝 直线与列空间（第二列）· 绿 第一列（全 1）
   ========================================================= */
(function () {
  'use strict';
  const Z = window.Lsq3;
  if (!Z) { console.warn('f3-lsq: 缺少 Lsq3（c3-lsq.js 要先加载）'); return; }
  const { panel, frame, cam3, colSpace, lineIn } = Z;
  const f3 = v => U.fmt(v, 3, { fixed: true });
  const XS = [0, 1, 2], YS = [0.6, 2.4, 2.2];
  const HAT = LA.lsq(XS.map(x => [1, x]), YS).x;
  const sseOf = (pts, q) => pts.reduce((s, [x, y]) => s + (y - q[0] - q[1] * x) ** 2, 0);
  const P3 = XS.map((x, i) => [x, YS[i]]);
  const SMIN = sseOf(P3, HAT);
  const V2 = { x0: -0.45, x1: 2.55, y0: -0.8, y1: 3.8 };
  const VB = { x0: -0.6, x1: 3, y0: -1, y1: 1.9 };

  /* 候选直线的参数沿几个关键点走（每段两头慢、中间快） */
  const K_TRY = [[0.3, 1.5], [2.6, -0.6], [0.6, 0.9], [2.3, -0.45]];
  const K_SPACE = [HAT, [2.3, -0.4], [0.1, 1.4], [1.8, 0.2], [0.45, 1.15]];
  function keyPath(K, t) {
    const n = K.length - 1, s = U.clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(s)), f = U.sine(s - i);
    return [U.lerp(K[i][0], K[i + 1][0], f), U.lerp(K[i][1], K[i + 1][1], f)];
  }
  /* 顺着碗壁下山：梯度下降的路径，按弧长取点 */
  const GD = (function () {
    let q = K_TRY[3].slice();
    const out = [q.slice()];
    for (let k = 0; k < 600; k++) {
      let gc = 0, gm = 0;
      XS.forEach((x, i) => { const e = YS[i] - q[0] - q[1] * x; gc -= 2 * e; gm -= 2 * x * e; });
      q = [q[0] - 0.012 * gc, q[1] - 0.012 * gm];
      out.push(q.slice());
    }
    const len = [0];
    for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    const L = len[len.length - 1];
    return { pts: out, len, L };
  })();
  function gdAt(t) {
    const want = U.clamp(t, 0, 1) * GD.L;
    let i = 1; while (i < GD.len.length - 1 && GD.len[i] < want) i++;
    const a = GD.pts[i - 1], b = GD.pts[i], seg = GD.len[i] - GD.len[i - 1] || 1, f = U.clamp((want - GD.len[i - 1]) / seg, 0, 1);
    return t >= 1 ? HAT.slice() : [U.lerp(a[0], b[0], f), U.lerp(a[1], b[1], f)];
  }
  function cand(A) {
    if (!A.reached('bowl')) return keyPath(K_TRY, A.p('try', 0.06, 0.92));
    if (!A.reached('space')) return gdAt(A.e('bowl', 0.2, 0.88, U.sine));
    if (!A.reached('drop')) return keyPath(K_SPACE, A.p('space', 0.24, 0.94));
    if (!A.reached('back')) { const k = A.e('drop', 0.06, 0.4, U.smoother); return [U.lerp(K_SPACE[4][0], HAT[0], k), U.lerp(K_SPACE[4][1], HAT[1], k)]; }
    return HAT.slice();
  }
  /* 第五步后半：一个个添上的点（示意） */
  const EXTRA = (function () { const R = LA.rng(303); return Array.from({ length: 9 }, () => { const x = 0.1 + 2.1 * R(); return [x, HAT[0] + HAT[1] * x + 0.42 * LA.gauss(R)]; }); })();
  const fitPts = pts => { const f = LA.fitLine(pts); return [f.c, f.m]; };

  /* 版面：每一步的几块区域（像素） */
  function layouts(Wd, H) {
    if (Wd >= 560 || H < Wd * 0.8) {
      const full = { x: 52, y: 30, w: Wd - 84, h: H - 74 };
      return {
        tr: full, bk: full,
        bw: { x: 46, y: 30, w: Wd * 0.5 - 62, h: H - 74 }, rb: { x: Wd * 0.56 + 12, y: 30, w: Wd * 0.44 - 40, h: H - 74 },
        sp: { x: 38, y: 40, w: Wd * 0.27 - 40, h: H * 0.36 }, r3: { x: Wd * 0.27, y: 2, w: Wd * 0.73 - 2, h: H - 4 },
      };
    }
    const full = { x: 40, y: 30, w: Wd - 56, h: H - 70 };
    return {
      tr: full, bk: full,
      bw: { x: 40, y: 30, w: Wd - 56, h: H * 0.4 }, rb: { x: 40, y: H * 0.56, w: Wd - 56, h: H * 0.36 },
      sp: { x: 36, y: 30, w: Wd * 0.46 - 40, h: H * 0.22 }, r3: { x: 0, y: H * 0.28, w: Wd, h: H * 0.72 - 2 },
    };
  }
  const lerpR = (a, b, t) => ({ x: U.lerp(a.x, b.x, t), y: U.lerp(a.y, b.y, t), w: U.lerp(a.w, b.w, t), h: U.lerp(a.h, b.h, t) });
  function view3(A) {
    if (!A.reached('drop')) return { yaw: U.lerp(0.25, 0.6, A.p('space')), pitch: 0.35 };
    const k = A.e('drop', 0.5, 0.9, U.sine);
    // 转到侧面：视线与列空间的法向 (1, −2, 1) 垂直，平面看成一条线
    return { yaw: U.lerp(0.6, 1.35, k), pitch: U.lerp(0.35, Math.atan(Math.sin(1.35) - 2 * Math.cos(1.35)), k) };
  }
  /** 残差正方形（像素），alpha 可淡入 */
  function squares(p, M, pts, f, al) {
    if (al <= 0.01) return;
    const c = Theme.c, mid = M.r.x + M.r.w * 0.62;
    pts.forEach(([x, y]) => {
      const px = M.X(x), y1 = M.Y(y), y2 = M.Y(f(x)), s = Math.abs(y1 - y2), dir = px > mid ? -1 : 1;
      p.px(g => {
        g.globalAlpha = al * p.ga * 0.2; g.fillStyle = c.accent; g.fillRect(dir > 0 ? px : px - s, Math.min(y1, y2), s, s);
        g.globalAlpha = al * p.ga * 0.6; g.strokeStyle = c.accent; g.lineWidth = 1; g.strokeRect(dir > 0 ? px + 0.5 : px - s + 0.5, Math.min(y1, y2) + 0.5, s, s);
      });
    });
  }

  Book.film('lsq', {
    after: 'normaleq', id: 'film', title: '长镜头：最贴近',
    intro: [
      '这一幕是一段**长镜头**：把"最贴近的直线"和"投影"连起来看一遍。',
      '颜色从头到尾不变：{x|金色}是数据 $\\vec b$，{b|紫色}是拟合值 $A\\vec x$，{t|朱色}是残差 $\\vec e$，{k|蓝色}是直线与列空间，{i|绿色}是全 1 的第一列。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '**变化中的不变**：直线怎样动，"残差平方和"与"$\\vec b$ 到平面上那一点的距离平方"始终是同一个数。所以最贴近的直线，就是 $\\vec b$ 在列空间上的投影。',
    ],
    film: {
      title: '最贴近',
      aspect: 0.66,
      legend: [['gold', '数据 $\\vec b$'], ['violet', '拟合 $A\\vec x$'], ['accent', '残差 $\\vec e$'], ['blue', '直线 · 列空间']],
      plot: { xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false },
      steps: [
        { id: 'try', dur: 14, title: '试一条直线', tex: '\\ct{e_i}=\\cx{y_i}-\\cb{(c+mx_i)},\\qquad S=\\sum_i\\ct{e_i}^2',
          say: [[0, '三个点，没有一条直线能穿过它们全部。先随手画一条。'], [0.22, '每个点到直线的竖直距离是残差：朱色的线段。'], [0.48, '把残差画成正方形：残差平方和 $S$ 就是这些正方形的面积之和。'], [0.75, '直线一动，$S$ 就跟着变。哪一条让 $S$ 最小？']] },
        { id: 'bowl', dur: 12, title: '残差平方和是一只碗', tex: 'S(c,m)=\\sum_i\\big(\\cx{y_i}-c-mx_i\\big)^2',
          say: [[0, '每一条直线 $y=c+mx$，对应右边参数平面上的一个点 $(c,m)$。'], [0.25, '$S$ 的等高线是一圈套一圈的椭圆——一只碗。'], [0.5, '顺着碗壁往下走……'], [0.8, '……碗底只有一个：最小二乘直线。']] },
        { id: 'space', dur: 16, title: '三个数是一个向量', tex: '\\cx{\\vec b}=\\begin{bmatrix}y_1\\\\y_2\\\\y_3\\end{bmatrix},\\qquad \\cb{A\\vec x}=c\\,\\ci{\\vec a_1}+m\\,\\ck{\\vec a_2}',
          say: [[0, '换一个看法：三个 $y$ 值合起来，是三维空间里的一个向量 $\\vec b$。'], [0.2, '一条直线给出三个拟合值，也是一个向量 $A\\vec x$——它总在两列 $\\vec a_1,\\vec a_2$ 张成的平面上。'], [0.48, '换一条直线，就是让紫点在平面上走。'], [0.72, '朱色线段 $\\vec b-A\\vec x$ 的三个分量，正是左边那三根残差：它的长度平方就是 $S$。']] },
        { id: 'drop', dur: 14, title: '落到垂足', tex: 'A^{\\mathsf T}(\\cx{\\vec b}-A\\hat x)=\\vec 0\\iff A^{\\mathsf T}A\\,\\hat x=A^{\\mathsf T}\\cx{\\vec b}',
          say: [[0, '$S$ 最小，就是平面上离 $\\vec b$ 最近的点：投影（第二章）。'], [0.3, '在垂足处，误差 $\\vec e$ 垂直于整张平面……'], [0.52, '……所以垂直于两列：$\\vec a_1\\cdot\\vec e=0$，$\\vec a_2\\cdot\\vec e=0$。合起来就是法方程。'], [0.78, '转到侧面看：平面成了一条线，$\\vec e$ 笔直地立在上面。']] },
        { id: 'back', dur: 12, title: '回到直线', tex: '\\textstyle\\sum_i\\ct{e_i}=0,\\qquad \\sum_i x_i\\,\\ct{e_i}=0',
          say: [[0, '回到直线：垂足给出的，正是碗底那一条。'], [0.18, '$\\vec a_1\\cdot\\vec e=0$：残差加起来是 0；$\\vec a_2\\cdot\\vec e=0$：按 $x$ 加权也是 0。'], [0.42, '点再多也一样：$n$ 个点，$\\vec b$ 在 $n$ 维空间里，列空间仍是两列张成的"平面"。'], [0.72, '每添一个点，就重新投影一次。']] },
      ],
      draw(p, A) {
        const c = Theme.c, Wd = p.W, H = p.H, Ly = layouts(Wd, H), small = Wd < 560;
        const tA = A.e('bowl', 0, 0.12), tB = A.e('space', 0, 0.14), tC = A.e('back', 0, 0.14);
        const r2 = lerpR(lerpR(lerpR(Ly.tr, Ly.bw, tA), Ly.sp, tB), Ly.bk, tC);
        const q = cand(A);

        /* ---------- 二维：点、直线、残差 ---------- */
        let pts = P3, line = q, fade = 0;
        if (A.reached('back')) {
          const s = A.p('back', 0.42, 0.92) * EXTRA.length, k = Math.floor(s + 1e-9), fr = U.smooth((s - k) / 0.7);
          const cur = P3.concat(EXTRA.slice(0, k)), nxt = P3.concat(EXTRA.slice(0, Math.min(EXTRA.length, k + 1)));
          const a = fitPts(cur), b = fitPts(nxt);
          line = k >= EXTRA.length ? a : [U.lerp(a[0], b[0], fr), U.lerp(a[1], b[1], fr)];
          pts = k >= EXTRA.length ? cur : (fr > 0.02 ? nxt : cur);
          fade = k >= EXTRA.length ? 1 : fr;
          pts.__k = k;
        }
        const f = x => line[0] + line[1] * x;
        const M = panel(p, r2, V2);
        const compact = r2.w < 220;
        frame(p, M, { xstep: 1, ystep: 1, xlabel: compact ? '' : 'x', ylabel: compact ? '' : 'y', mathLabels: true, ticks: !compact });
        const g2 = p.ctx; g2.save(); g2.beginPath(); g2.rect(r2.x - 12, r2.y - 8, r2.w + 24, r2.h + 16); g2.clip();
        lineIn(p, M, line[0], line[1], { color: c.blue, width: compact ? 1.8 : 2.4 });
        const sqA = (A.reached('bowl') ? 1 - tB : A.e('try', 0.44, 0.56)) * (1 - A.e('back', 0.4, 0.5));
        squares(p, M, pts, f, sqA);
        pts.forEach(([x, y], i) => {
          const isNew = A.reached('back') && i === pts.length - 1 && i >= 3 && fade < 1 && pts.__k < EXTRA.length;
          const al = isNew ? fade : 1;
          p.seg(M.wx(x), M.wy(y), M.wx(x), M.wy(f(x)), { color: c.accent, width: compact ? 1.5 : 2, alpha: al });
          p.dot(M.wx(x), M.wy(f(x)), { color: c.violet, r: compact ? 2.4 : 3.2, ring: 0, glow: false, alpha: al });
          p.dot(M.wx(x), M.wy(y), { color: c.gold, r: compact ? 3.4 : (i < 3 ? 5 : 4), alpha: al });
        });
        // 第三步：三根残差标上 e₁ e₂ e₃，对应三维里 b − Ax 的三个分量
        const eLab = A.reached('space') && !A.reached('back') ? A.e('space', 0.66, 0.78) : A.reached('back') ? (1 - A.e('back', 0.4, 0.48)) * A.e('back', 0.12, 0.22) : 0;
        if (eLab > 0.01) P3.forEach(([x, y], i) => {
          const e = y - f(x), txt = A.reached('back') ? 'e' + '₁₂₃'[i] + ' = ' + U.fmt(e, 2) : 'e' + '₁₂₃'[i];
          p.labelPx(txt, M.X(x) + 6, (M.Y(y) + M.Y(f(x))) / 2, { size: compact ? 10.5 : 12, color: c.accent, alpha: eLab, bg: !compact, math: !A.reached('back') });
        });
        g2.restore();

        /* ---------- 参数平面：残差平方和的等高线 ---------- */
        const ba = A.e('bowl', 0, 0.15) * (1 - A.e('space', 0, 0.12));
        if (ba > 0.01) p.group(ba, () => {
          const Mb = panel(p, Ly.rb, VB);
          frame(p, Mb, { xstep: 1, ystep: 0.5, xlabel: 'c', ylabel: 'm', mathLabels: true });
          const ev = LA.eigSym([[3, 3], [3, 5]]), v1 = [ev.vectors[0][0], ev.vectors[1][0]], v2 = [ev.vectors[0][1], ev.vectors[1][1]];
          [0.25, 0.7, 1.4, 2.6, 4.4, 7, 10.5].forEach((lv, k) => {
            const r = Math.sqrt(lv);
            p.px(g => {
              g.beginPath(); g.rect(Mb.r.x, Mb.r.y, Mb.r.w, Mb.r.h); g.clip();
              g.globalAlpha = p.ga * (0.75 - k * 0.07); g.strokeStyle = c.accent; g.lineWidth = 1.2; g.beginPath();
              for (let i = 0; i <= 90; i++) {
                const t = i / 90 * Math.PI * 2, a = r * Math.cos(t) / Math.sqrt(ev.values[0]), b = r * Math.sin(t) / Math.sqrt(ev.values[1]);
                const cc = HAT[0] + a * v1[0] + b * v2[0], mm = HAT[1] + a * v1[1] + b * v2[1];
                if (i) g.lineTo(Mb.X(cc), Mb.Y(mm)); else g.moveTo(Mb.X(cc), Mb.Y(mm));
              }
              g.stroke();
            });
          });
          const tr = A.e('bowl', 0.2, 0.88, U.sine);
          p.px(g => {
            g.strokeStyle = c.blue; g.lineWidth = 1.6; g.globalAlpha = p.ga * 0.8; g.beginPath();
            const N = 60; for (let i = 0; i <= N; i++) { const qq = gdAt(tr * i / N); if (i) g.lineTo(Mb.X(qq[0]), Mb.Y(qq[1])); else g.moveTo(Mb.X(qq[0]), Mb.Y(qq[1])); }
            g.stroke();
          });
          p.dot(Mb.wx(HAT[0]), Mb.wy(HAT[1]), { color: c.violet, r: 3.5, ring: 0 });
          p.labelPx('碗底', Mb.X(HAT[0]) + 8, Mb.Y(HAT[1]) + 12, { size: 11.5, color: c.violet, bg: true, alpha: A.e('bowl', 0.82, 0.92) });
          p.dot(Mb.wx(q[0]), Mb.wy(q[1]), { color: c.blue, r: 5.5 });
          p.labelPx('这条直线', Mb.X(q[0]) + 9, Mb.Y(q[1]) - 11, { size: 11, color: c.blue, bg: true, alpha: 1 - A.e('bowl', 0.7, 0.8) });
        });

        /* ---------- 三维：列空间 ---------- */
        const a3 = A.e('space', 0.05, 0.22) * (1 - A.e('back', 0, 0.12));
        if (a3 > 0.01) {
          const cam = cam3(Ly.r3, view3(A), 2.6, [0.9, 1.25, 1.55]);
          const footA = A.reached('drop') ? A.e('drop', 0.38, 0.5) : 0;
          colSpace(p, cam, { xs: XS, b: YS, x: q, foot: footA, alpha: a3, labels: true, clip: Ly.r3 });
          const dA = a3 * A.e('drop', 0.5, 0.62);
          if (dA > 0.01) {
            const e = XS.map((x, i) => YS[i] - q[0] - q[1] * x);
            const z3 = v => U.fmt(Math.abs(v) < 5e-4 ? 0 : v, 3, { fixed: true });
            const tx = small ? Ly.r3.x + 12 : 16, ty = small ? Ly.r3.y + 6 : H - 150;
            p.texPx('d1', '\\ci{\\vec a_1}\\cdot\\ct{\\vec e}=' + z3(e[0] + e[1] + e[2]), tx, ty, { ax: 0, ay: 0, size: small ? 13 : 15, alpha: dA });
            p.texPx('d2', '\\ck{\\vec a_2}\\cdot\\ct{\\vec e}=' + z3(e[1] + 2 * e[2]), tx, ty + (small ? 24 : 30), { ax: 0, ay: 0, size: small ? 13 : 15, alpha: dA });
            const nA = a3 * A.e('drop', 0.62, 0.74);
            if (nA > 0.01) p.texPx('ne', '\\begin{bmatrix}3&3\\\\3&5\\end{bmatrix}\\hat x=\\begin{bmatrix}5.2\\\\6.8\\end{bmatrix},\\ \\hat x=\\begin{bmatrix}' + U.fmt(HAT[0], 3) + '\\\\' + U.fmt(HAT[1], 3) + '\\end{bmatrix}', tx, ty + (small ? 50 : 64), { ax: 0, ay: 0, size: small ? 12 : 14, alpha: nA });
          }
        }

        /* ---------- 读数 ---------- */
        const hudA = 1 - A.e('back', 0, 0.1);
        if (hudA > 0.01) {
          const s = sseOf(P3, q);
          Film.hud(p, [[A.reached('space') ? '|b − Ax|² = S' : '残差平方和 S', f3(s), 'accent'], ['最小可能', A.reached('bowl') ? f3(SMIN) : '?', 'violet']], { right: true, x: 16, y: 10, size: small ? 13 : 15, alpha: hudA, row: small, gap: 120 });
        }
        const bA = A.e('back', 0.12, 0.24);
        if (bA > 0.01) {
          const e = pts.map(([x, y]) => y - f(x)), se = e.reduce((s, v) => s + v, 0), sxe = e.reduce((s, v, i) => s + pts[i][0] * v, 0);
          Film.hud(p, [['点数 n', String(pts.length), 'gold'], ['Σ eᵢ', U.fmt(se, 3, { fixed: true }), 'accent'], ['Σ xᵢ eᵢ', U.fmt(sxe, 3, { fixed: true }), 'accent']], { right: true, x: 16, y: 10, size: small ? 13 : 15, alpha: bA, row: true, gap: small ? 84 : 110 });
        }
      },
    },
  });
})();
