/* =========================================================
   长镜头 · 卷三第七章 —— 只留几项
   一层 = 一列 × 一行：u₁、v₁ᵀ 两根条子乘出第一层，再叠上第二层
   → k 从 2 增到 96：山水图一层层清晰，右边的奇异值台阶一格格点亮
   → 停在 k = 8：被扔掉的台阶（朱）就是误差，误差图出现在台阶下面
   → 换成人脸：60 张简笔脸一张张平均进来，成了平均脸
   → 平均脸 + 特征脸：光照、发际线一点点出现；最后用 k 个系数搭出一张新照片
   画面是时间的纯函数；数据与画图小工具来自 c7-faces.js 的 window.Z7。
   ========================================================= */
(function () {
  'use strict';
  const lerp = U.lerp;
  const Z = () => window.Z7;
  const TARGET = 5;                                  // 最后一步重建的那张新照片（120 张测试照片之一）
  let geoNow = null, pNow = null;                    // 最近一帧的版面（手柄换算坐标用）

  /** 图像那几步的版面 */
  function layout(p, A) {
    const W = p.W, H = p.H;
    const big = Z().fit(34, 46, W * 0.6 - 40, H - 64, 128 / 96);
    const sh = A.reached('rest') && !A.reached('mean') ? A.e('rest', 0, 0.18) : 0;
    const cx = W * 0.64, cw = W - cx - 14;
    const y0 = Math.max(66, H * 0.17), chart = { x: cx + 26, y: lerp(y0, 66, sh), w: cw - 26, h: lerp(H - y0 - 40, (H - 66) * 0.42, sh) };
    const err = Z().fit(cx, chart.y + chart.h + 40, cw, H - chart.y - chart.h - 56, 128 / 96, 0);
    return { big, chart, err };
  }
  /** 此刻的 k（可以不是整数：两层之间交叉淡化） */
  function kOf(A) {
    if (A.on('outer')) return A.p('outer') < 0.55 ? 1 : 2;
    if (A.on('grow')) return A.param('k', Math.exp(lerp(Math.log(2), Math.log(96), A.e('grow', 0.04, 0.9, U.sine))));
    return A.param('k', A.reached('rest') ? 8 : 1);
  }

  Book.film('faces', {
    after: 'image', id: 'film', title: '长镜头：只留几项',
    intro: [
      '这一幕是一段**长镜头**：一口气看一张图怎样由一层层"秩一"叠出来，再看一张脸怎样由平均脸和特征脸搭出来。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去；在第二、三步暂停时，可以拖动台阶下面的点，自己选 $k$。',
    ],
    outro: [
      '留意"变化中的不变"：不管 $k$ 是几，误差的平方总是恰好等于还没点亮的那些台阶 $\\sigma_i^2$ 之和——图和台阶是同一件事的两种画法。',
    ],
    film: {
      title: '只留几项',
      aspect: 0.62,
      legend: [['gold', '原图'], ['violet', '近似 · 重建'], ['accent', '扔掉的部分'], ['blue', '$\\vec u_1,\\vec v_1$']],
      plot: { xmin: 0, xmax: 1, ymin: 0, ymax: 1 },
      steps: [
        { id: 'outer', dur: 13, title: '一层 = 一列 × 一行', tex: '\\sigma_1\\ck{\\vec u_1}\\ck{\\vec v_1}^{\\mathsf T}+\\sigma_2\\ci{\\vec u_2}\\ci{\\vec v_2}^{\\mathsf T}',
          say: [[0, '一张 96 × 128 的示意山水图：12 288 个亮度，就是一个矩阵。'], [0.14, '第一层：左边一列 $\\vec u_1$（各行多亮）乘上面一行 $\\vec v_1^{\\mathsf T}$（各列多亮），再乘 $\\sigma_1$。'], [0.55, '第二层（绿）叠上去：明暗开始有了位置。每一层只要 96 + 128 + 1 个数。']] },
        { id: 'grow', dur: 18, title: '$k$ 从 2 到 96：台阶一格格点亮', tex: '\\cb{A_k}=\\sum_{i\\le k}\\sigma_i\\vec u_i\\vec v_i^{\\mathsf T}',
          say: [[0, '一层一层往上加。右边的台阶是奇异值（对数刻度），点亮的是已经用上的。'], [0.22, '$k$ 到 5 左右，月亮和山的轮廓都出来了：误差已经降到一成上下。'], [0.5, '后面的台阶越来越矮，每加一层，图只清楚一点点。'], [0.8, '$k=96$ 时一模一样——但这时要存 21 600 个数，比原图还多。']] },
        { id: 'rest', dur: 11, title: '扔掉的台阶，就是误差', tex: '\\|A-A_k\\|^2=\\ct{\\sigma_{k+1}^2+\\sigma_{k+2}^2+\\cdots}',
          say: [[0, '停在 $k=8$。没点亮的台阶（朱）是被扔掉的层。'], [0.3, '把它们加起来，就是右下角的误差图 $A-A_8$；误差的平方和恰好是这些 $\\sigma_i^2$ 之和。'], [0.65, '埃卡特—扬：秩为 8 的矩阵里，没有谁比 $A_8$ 离 $A$ 更近。']] },
        { id: 'mean', dur: 12, title: '换成人脸：平均脸', tex: '\\bar{\\vec x}=\\tfrac1{60}(\\vec x_1+\\cdots+\\vec x_{60})',
          say: [[0, '换一张表：60 张简笔脸（示意），每张 1920 个像素，各占一列。'], [0.3, '一张张平均进来：每个像素取平均值。'], [0.7, '60 张的平均——平均脸。接下来只看每张脸和它的差别。']] },
        { id: 'eigen', dur: 16, title: '平均脸 + 特征脸', tex: '\\cb{\\vec x}\\approx\\bar{\\vec x}+c_1\\ck{\\vec u_1}+c_2\\ci{\\vec u_2}+\\cdots+c_k\\vec u_k',
          say: [[0, '减去平均脸再做 SVD，左奇异向量就是特征脸。改变第二张的系数：光从左边来、又从右边来。'], [0.3, '改变第一张：额头、发际线、肤色跟着变。'], [0.5, '来一张没见过的新照片：算出它的系数，一项项加上去。'], [0.8, '十几个数，就认得出是谁了。']] },
      ],
      draw(p, A) {
        const c = Theme.c, z = Z();
        if (!z) return;
        pNow = p;
        const d = z.land();
        const imgA = A.vis('outer', 'rest', 0.6, 0.8);
        if (imgA > 0) p.group(imgA, () => drawImage(p, A, d));
        const faceA = A.vis('mean', 'eigen', 0.8, 0.6);
        if (faceA > 0) p.group(faceA, () => drawFaces(p, A));
      },
      handles: [
        {
          param: 'k', color: 'violet',
          hidden: A => !(A.on('grow') || A.on('rest')),
          get(A) {
            if (!geoNow || !pNow) return [0, 0];
            const k = kOf(A), g = geoNow.chart, x = g.x + (Math.min(96, Math.max(1, k)) - 0.5) / 96 * g.w;
            return [pNow.ix(x), pNow.iy(g.y + g.h + 16)];
          },
          set(x) {
            if (!geoNow || !pNow) return 8;
            const g = geoNow.chart;
            return U.clamp(Math.round((pNow.X(x) - g.x) / g.w * 96 + 0.5), 1, 96);
          },
        },
      ],
    },
  });

  function drawImage(p, A, d) {
    const c = Theme.c, z = Z(), g = layout(p, A);
    geoNow = g;
    const k = kOf(A), k0 = Math.floor(k), fr = k - k0;
    /* 左：图 */
    if (A.on('outer')) {
      const e = A.p('outer');
      const orig = 1 - A.e('outer', 0.12, 0.2) * 0.85;
      z.blit(p, d.data, 128, 96, g.big, { frame: 'gold', alpha: orig, label: e < 0.16 ? '原图 96 × 128' : null });
      // 第一层：一行一行"刷"出来
      const sweep = A.e('outer', 0.2, 0.44);
      const col1 = A.p('outer') < 0.55 ? 'blue' : 'green';
      if (sweep > 0) {
        const L1 = z.recon(d, 1), cv = z.imgCanvas(L1, 128, 96);
        p.px(ctx => {
          ctx.save(); ctx.beginPath(); ctx.rect(g.big.x, g.big.y, g.big.w, g.big.h * sweep); ctx.clip();
          ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, g.big.x, g.big.y, g.big.w, g.big.h); ctx.restore();
        });
      }
      const two = A.e('outer', 0.58, 0.8);
      if (two > 0) z.blit(p, z.recon(d, 2), 128, 96, g.big, { alpha: two });
      if (sweep > 0) p.labelPx(two > 0.5 ? 'A₂ = 第一层 + 第二层' : 'A₁ = σ₁ u₁ v₁ᵀ', g.big.x, g.big.y - 24, { size: 12, weight: '600', color: two > 0.5 ? c.violet : c.blue });
      // 两根条子
      const sA = A.e('outer', 0.12, 0.22) * (1 - A.e('outer', 0.9, 1));
      if (sA > 0) {
        const t = two > 0.5 ? 1 : 0, u = d.u[t], v = d.v[t];
        z.blit(p, u, 1, 96, { x: g.big.x - 18, y: g.big.y, w: 10, h: g.big.h }, { mode: 'signed', scale: z.maxAbs(u), frame: col1, alpha: sA, lw: 1.2 });
        z.blit(p, v, 128, 1, { x: g.big.x, y: g.big.y - 14, w: g.big.w, h: 9 }, { mode: 'signed', scale: z.maxAbs(v), frame: col1, alpha: sA, lw: 1.2 });
        p.texPx('u', t ? '\\ci{\\vec u_2}' : '\\ck{\\vec u_1}', g.big.x - 13, g.big.y + g.big.h + 13, { size: 14, alpha: sA });
        p.texPx('v', t ? '\\ci{\\vec v_2^{\\mathsf T}}' : '\\ck{\\vec v_1^{\\mathsf T}}', g.big.x + g.big.w + 16, g.big.y - 10, { size: 14, alpha: sA });
      }
    } else {
      const R0 = z.recon(d, Math.max(1, k0));
      z.blit(p, R0, 128, 96, g.big, { frame: 'violet', label: 'A_k，k = ' + Math.round(k) });
      if (fr > 0.01 && k0 < 96) z.blit(p, z.recon(d, k0 + 1), 128, 96, g.big, { alpha: fr });
    }
    /* 右：奇异值台阶 */
    const chA = A.on('outer') ? A.e('outer', 0.36, 0.48) : 1;
    if (chA > 0) p.group(chA, () => {
      const lit = Math.ceil(k - 1e-6), rest = A.reached('rest');
      z.steps(p, g.chart, d.S, { n: 96, color: i => (i < lit ? c.violet : rest ? c.accent : null), label: 'σᵢ（对数刻度）' });
    });
    /* 误差图（第三步） */
    const eA = A.on('rest') ? A.e('rest', 0.22, 0.4) : 0;
    if (eA > 0) z.blit(p, z.errImg(d, Math.round(k)), 128, 96, g.err, { mode: 'err', scale: 4, frame: 'accent', alpha: eA, label: '误差 A − A_k（×4）' });
    /* 读数 */
    if (!A.on('outer')) {
      const kk = Math.round(k);
      Film.hud(p, [['误差', z.pct(z.relErr(d, kk)), 'accent'], ['要存的数 / 原图', z.pct(kk * 225 / 12288, 0), 'violet']], { right: true, x: 16, y: 10, row: true, gap: 118 });
    }
  }

  function drawFaces(p, A) {
    const c = Theme.c, z = Z(), F = z.faces(), FW = z.FW, FH = z.FH, W = p.W, H = p.H;
    if (A.on('mean') || !A.reached('eigen')) {
      /* 左：缩略图一张张飞进平均；右：平均脸 */
      const n = Math.max(1, Math.round(lerp(1, F.N, A.e('mean', 0.12, 0.82, U.sine))));
      const gw = W * 0.5, cols = 6, rows = 3, cw = (gw - 20) / cols, ch = (H - 60) / rows;
      for (let s = 0; s < cols * rows; s++) {
        const idx = n - cols * rows + s;
        if (idx < 0) continue;
        const r = z.fit(14 + (s % cols) * cw + 2, 36 + Math.floor(s / cols) * ch + 2, cw - 4, ch - 6, FW / FH);
        const fresh = idx === n - 1;
        z.blit(p, F.photos[idx].x, FW, FH, r, { frame: fresh ? 'gold' : null, alpha: fresh ? 1 : 0.55 });
      }
      p.labelPx('已经平均进来 ' + n + ' / ' + F.N + ' 张', 14, 20, { size: 12, color: c.gold, weight: '600' });
      const avg = meanOf(F, n), big = z.fit(W * 0.56, 40, W * 0.4, H - 56, FW / FH);
      z.blit(p, avg, FW, FH, big, { frame: 'violet', label: n === F.N ? '平均脸' : n + ' 张的平均', lw: 2 });
      return;
    }
    /* 平均脸 + 特征脸 */
    const e = A.p('eigen'), NE = 5, sd = j => F.S[j] / Math.sqrt(F.N);
    const coef = new Float64Array(F.KMAX);
    let kRec = 0, target = null, hl = -1;
    if (e < 0.3) { hl = 1; coef[1] = 2.2 * sd(1) * Math.sin(2 * Math.PI * A.p('eigen', 0.02, 0.3) * 1.5); }
    else if (e < 0.5) { hl = 0; coef[0] = 2.2 * sd(0) * Math.sin(2 * Math.PI * A.p('eigen', 0.3, 0.5)); }
    else {
      target = F.tests[TARGET];
      kRec = Math.round(lerp(0, 30, A.e('eigen', 0.55, 0.92, U.sine)));
      for (let j = 0; j < kRec; j++) coef[j] = target.c[j];
    }
    const img = F.rebuild(coef, F.KMAX);
    const big = z.fit(14, 40, W * 0.36, H - 166, FW / FH);
    z.blit(p, img, FW, FH, big, { frame: 'violet', lw: 2, label: target ? '平均脸 + 前 ' + kRec + ' 项' : '平均脸 + c · 特征脸' });
    if (hl >= 0) {
      const ur = z.fit(W * 0.42, 40, W * 0.3, H - 166, FW / FH), u = F.U[hl], lb = F.labels[hl];
      z.blit(p, u, FW, FH, ur, { mode: 'signed', scale: z.maxAbs(u), frame: hl ? 'green' : 'blue', lw: 2, label: '第 ' + (hl + 1) + ' 张特征脸' + (Math.abs(lb.r) >= 0.5 ? '：最像在管' + lb.name : '') });
    }
    if (target) {
      const tr = z.fit(W * 0.42, 40, W * 0.3, H - 166, FW / FH);
      z.blit(p, target.x, FW, FH, tr, { frame: 'gold', lw: 2, label: '新照片（第 ' + (target.pi + 1) + ' 号）' });
      const who = F.nearest(target.c, Math.max(1, kRec)).who;
      if (kRec > 0) p.labelPx('离它最近的档案：第 ' + (who + 1) + ' 号 ' + (who === target.pi ? '✓' : '✗'), tr.x, tr.y + tr.h + 16, { size: 12, weight: '600', color: who === target.pi ? c.blue : c.accent });
    }
    // 下排：特征脸与系数条
    const tw = (W - 28) / NE, ty = H - 84, th = 58;
    for (let j = 0; j < NE; j++) {
      const r = z.fit(14 + j * tw + 4, ty, tw * 0.45, th, FW / FH, 0), u = F.U[j];
      const col = j === 0 ? 'blue' : j === 1 ? 'green' : 'ink2';
      z.blit(p, u, FW, FH, r, { mode: 'signed', scale: z.maxAbs(u), frame: j === hl || (target && j < kRec) ? col : null, alpha: j === hl || (target && j < kRec) ? 1 : 0.5 });
      const bx = r.x + r.w + 8, bw = tw - r.w - 22, v = U.clamp(coef[j] / (2.5 * sd(j)), -1, 1), mid = bx + bw / 2;
      p.px(g => {
        g.strokeStyle = Theme.a('ink2', 0.4); g.lineWidth = 1; g.beginPath(); g.moveTo(bx, r.y + r.h / 2); g.lineTo(bx + bw, r.y + r.h / 2); g.stroke();
        g.fillStyle = c[col] || c.ink2; g.fillRect(Math.min(mid, mid + v * bw / 2), r.y + r.h / 2 - 5, Math.abs(v * bw / 2), 10);
      });
      p.labelPx('c' + (j + 1), bx, r.y + 6, { size: 11, color: c[col] || c.ink2 });
    }
    p.labelPx('前 5 张特征脸与它们的系数', 14, ty - 11, { size: 11, color: c.muted });
  }

  const meanCache = {};
  function meanOf(F, n) {
    if (meanCache[n]) return meanCache[n];
    const out = new Float64Array(F.photos[0].x.length);
    for (let s = 0; s < n; s++) { const x = F.photos[s].x; for (let i = 0; i < out.length; i++) out[i] += x[i] / n; }
    return (meanCache[n] = out);
  }
})();
