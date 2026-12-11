/* =========================================================
   长镜头 · 卷二第一章 —— 劈开线段
   [0, 1] 上抛一次劈两半、再抛再劈：金色的区间一路缩小，镜头跟着放大，序列收缩成一个点
   → 许多条序列各自落成一个点：点云均匀铺满线段；"前几位是某某"的点所占比例 = 区间长度
   → 换成 10 进制：π 的小数 1, 4, 1, 5, 9, 2, 6, 5 一位一位把区间缩向 0.14159265
   → 换成玩具模型（59 个字）：每一段按模型的条件概率切，区间长度 = 写出这几个字的概率
   → 最后，对角线论证在一张清单上划过：d 与每一行都不同
   画面是时间的纯函数（种子固定）。
   ========================================================= */
(function () {
  'use strict';
  const LM = PR2.toyLM;
  const SUP = s => String(s).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const sciTxt = (x, d = 1) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(x)); return U.fmt(x / Math.pow(10, e), d, { fixed: true }) + '×10' + SUP(e); };

  /* ---------- 数据（固定种子） ---------- */
  const BITS = (() => { const r = PR.rng(1913); return U.range(18).map(() => r.int(2)); })();
  const PI8 = [1, 4, 1, 5, 9, 2, 6, 5];
  const CLOUD = (() => { const r = PR.rng(7); return U.range(360).map(() => [PR2.seqToReal(U.range(30).map(() => r.int(2)), 2), r() * 1.1 - 0.55, r()]); })();
  const MSEQ = LM.generate(PR.rng(11), 5, { T: 1 });
  const DIAG = (() => { const r = PR.rng(1891); return U.range(8).map(() => U.range(12).map(() => r.int(2))); })();

  /** 等分进制的嵌套区间：[{ a, w }]，k = 0..n */
  function evenNest(digits, b) { const out = [{ a: 0, w: 1 }]; digits.forEach((d, k) => { const o = out[k]; out.push({ a: o.a + d * o.w / b, w: o.w / b }); }); return out; }
  /** 按模型条件概率切的嵌套区间：每层还记下切点 cuts（相对于父区间的累计比例） */
  const MNEST = (() => {
    const out = [{ a: 0, w: 1, prev: -1 }];
    MSEQ.forEach((d, k) => {
      const o = out[k], q = LM.probs(o.prev, { T: 1 });
      let acc = 0; const cuts = [0];
      q.forEach(v => { acc += v; cuts.push(acc); });
      o.cuts = cuts; o.d = d;
      out.push({ a: o.a + cuts[d] * o.w, w: q[d] * o.w, prev: d });
    });
    return out;
  })();
  const NB = evenNest(BITS, 2), ND = evenNest(PI8, 10);

  /** 第 k 位在本步内出现的时刻（本步进度 0..1） */
  const tk = (k, u0, du) => u0 + (k - 1) * du;
  /** 连续的"已揭晓位数" */
  function kfOf(A, id, n, u0, du) {
    const u = A.p(id);
    let kf = 0;
    for (let k = 1; k <= n; k++) kf += U.smooth((u - tk(k, u0, du)) / (du * 0.7));
    return kf;
  }
  /** 镜头：在嵌套区间之间按对数宽度插值 */
  function zoomView(nest, kf, pad = 0.8) {
    const k0 = Math.min(nest.length - 1, Math.floor(kf)), k1 = Math.min(nest.length - 1, k0 + 1), f = kf - k0;
    const w = Math.exp(U.lerp(Math.log(nest[k0].w), Math.log(nest[k1].w), f));
    const c0 = nest[k0].a + nest[k0].w / 2, c1 = nest[k1].a + nest[k1].w / 2;
    const cx = U.lerp(c0, c1, f);
    const hw = Math.max(w * pad, 1e-12);
    return { xmin: cx - hw, xmax: cx + hw };
  }

  Book.film('infinite', {
    after: 'real', id: 'film', title: '长镜头：劈开线段',
    intro: [
      '这一幕是一段**长镜头**：一口气看完"无穷长的序列怎样变成一个点"。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：不论是硬币、十进制，还是按模型的概率去切，每多一位，区间就缩小一截；无穷多位之后，只剩一个点。一条具体序列的概率，就是这个点的"长度"——0。',
    ],
    film: {
      title: '劈开线段',
      aspect: 0.6,
      legend: [['blue', '$[0,1]$'], ['gold', '一条序列'], ['green', '前几位对应的区间'], ['accent', '对角线']],
      plot: { equal: false },
      steps: [
        { id: 'halve', dur: 15, title: '抛一次，劈一半', tex: '\\text{前 }n\\text{ 次}\\ \\longrightarrow\\ \\text{长 }2^{-n}\\text{ 的区间}',
          say: [[0, '线段 $[0,1]$。抛一次硬币：正面取右半，反面取左半。'], [0.2, '再抛，再劈。区间每次缩小一半，镜头跟着放大。'], [0.5, '抛了 $n$ 次，区间长 $2^{-n}$：十几次之后已经不到万分之一。'], [0.8, '无穷次之后，区间缩成一个点：一条无穷序列 = 一个实数。']] },
        { id: 'many', dur: 13, title: '许多条序列，许多个点', tex: 'P(\\cB{\\text{前 }n\\text{ 位是某某}})=\\cB{\\text{区间长度}}',
          say: [[0, '镜头拉回。每条随机序列各自落成一个点。'], [0.15, '点均匀地铺满整条线段：无穷次抛硬币 = 在 $[0,1]$ 上均匀取点。'], [0.45, '"前两位是 01"的序列，落在 $[\\tfrac14,\\tfrac12]$ 里，约占四分之一。'], [0.72, '"前三位是 011"：$[\\tfrac38,\\tfrac12]$，约占八分之一。概率就是长度。']] },
        { id: 'decimal', dur: 12, title: '换成 10 进制', tex: '0.14159265\\cdots\\ \\longrightarrow\\ \\text{每一位缩小 }10\\text{ 倍}',
          say: [[0, '换成 10 进制：每一位把区间切成 10 段。'], [0.2, '按 π 的小数 1, 4, 1, 5, 9, 2, 6, 5 一位一位地选。'], [0.75, '区间缩向 $0.14159265\\ldots$：π − 3 也只是线段上的一个点。']] },
        { id: 'model', dur: 13, title: '换成模型：按概率切', tex: '\\cB{\\text{区间长度}}=P(\\text{前 }n\\text{ 个字})=\\prod_k P(\\text{第 }k\\text{ 个字}\\mid\\text{上文})',
          say: [[0, '换成玩具模型（示意）：' + LM.V + ' 个字，就是 ' + LM.V + ' 进制。'], [0.15, '这次每一段不再等长：按模型在当前上文下的条件概率来切。'], [0.45, '写下一个字，就留下那一段。区间长度正是"写出这几个字"的概率。'], [0.8, '写得越长，区间越短；一条无穷长的输出，概率是 0。']] },
        { id: 'diag', dur: 12, title: '清单漏掉的那一条', tex: '\\cA{d_k}=1-x_{k,k}\\ \\Rightarrow\\ \\cA{d}\\ne x_k',
          say: [[0, '最后，假设有人把所有无穷 0/1 序列排成了一张清单。'], [0.12, '沿对角线走：第 $k$ 行取第 $k$ 位，取反，写进 $d$。'], [0.78, '$d$ 与每一行都在对角线上不同：它不在清单里。无穷序列数不完。']] },
      ],
      camera(p, A) {
        let v = { xmin: -0.12, xmax: 1.12 };
        if (A.on('halve')) {
          const kf = kfOf(A, 'halve', BITS.length, 0.08, 0.045);
          if (kf < 1) { const z = zoomView(NB, kf); v = { xmin: U.lerp(-0.12, z.xmin, kf), xmax: U.lerp(1.12, z.xmax, kf) }; } else v = zoomView(NB, kf);
        } else if (A.on('many')) {
          const z = zoomView(NB, BITS.length), e = A.e('many', 0, 0.14);
          const zc = (z.xmin + z.xmax) / 2, zw = (z.xmax - z.xmin) / 2;
          const hw = Math.exp(U.lerp(Math.log(zw), Math.log(0.62), e)), cx = U.lerp(zc, 0.5, U.smooth(e));
          v = { xmin: cx - hw, xmax: cx + hw };
        } else if (A.on('decimal')) {
          const kf = kfOf(A, 'decimal', PI8.length, 0.18, 0.08);
          if (kf < 1) { const z = zoomView(ND, kf); v = { xmin: U.lerp(-0.12, z.xmin, kf), xmax: U.lerp(1.12, z.xmax, kf) }; } else v = zoomView(ND, kf);
        } else if (A.on('model')) {
          const kf = kfOf(A, 'model', MSEQ.length, 0.16, 0.14);
          if (kf < 1) { const z = zoomView(MNEST, kf); v = { xmin: U.lerp(-0.12, z.xmin, kf), xmax: U.lerp(1.12, z.xmax, kf) }; } else v = zoomView(MNEST, kf);
        }
        p.camera(v.xmin, v.xmax, -0.7, 1.3);
      },
      draw(p, A) {
        const c = Theme.c;
        if (A.on('diag')) return drawDiag(p, A, c);
        // 底线：[0, 1] 的可见部分
        const lo = Math.max(0, p.v.xmin), hi = Math.min(1, p.v.xmax);
        if (hi > lo) p.seg(lo, 0, hi, 0, { color: c.blue, width: 2.2 });
        [0, 1].forEach(x => { if (x >= p.v.xmin && x <= p.v.xmax) { p.seg(x, -0.08, x, 0.08, { color: c.blue, width: 1.4, glow: false }); p.label(String(x), x, -0.2, { size: 12, num: true, color: c.muted, align: 'center' }); } });
        if (A.on('halve')) drawNest(p, A, c, 'halve', NB, BITS, 2, d => (d ? '正' : '反'), 0.08, 0.045);
        else if (A.on('many')) drawMany(p, A, c);
        else if (A.on('decimal')) drawNest(p, A, c, 'decimal', ND, PI8, 10, d => String(d), 0.18, 0.08);
        else if (A.on('model')) drawModel(p, A, c);
      },
    },
  });

  /** 等分的嵌套区间：当前区间（绿）、正在劈的那一刀、选中的一段（金） */
  function drawNest(p, A, c, id, nest, digits, b, lab, u0, du) {
    const kf = kfOf(A, id, digits.length, u0, du), n = Math.floor(kf + 1e-6), f = kf - n;
    const cur = nest[Math.min(n, nest.length - 1)];
    const al = A.e(id, 0, 0.05);
    p.group(al, () => {
      p.rect(cur.a, -0.14, cur.w, 0.28, { fill: Theme.a(c.green, 0.35), color: c.green, width: 1.6, glow: false });
      if (n < digits.length) {
        // 下一刀：切成 b 段
        const show = U.smooth((A.p(id) - tk(n + 1, u0, du) + du * 0.6) / (du * 0.4));
        if (show > 0) p.group(show, () => {
          for (let j = 1; j < b; j++) p.seg(cur.a + j * cur.w / b, -0.22, cur.a + j * cur.w / b, 0.22, { color: c.ink2, width: 1.2, glow: false });
          if (b <= 10) for (let j = 0; j < b; j++) p.label(b === 2 ? (j ? '正' : '反') : String(j), cur.a + (j + 0.5) * cur.w / b, 0.36, { size: 12, color: j === digits[n] ? c.gold : c.muted, align: 'center' });
        });
        if (f > 0) { const nx = nest[n + 1]; p.rect(nx.a, -0.14, nx.w, 0.28, { fill: Theme.a(c.gold, 0.55 * f), color: Theme.a(c.gold, f), width: 1.8, glow: false }); }
      }
    });
    const shown = b === 2 ? digits.slice(0, n).map(lab).join('') : '0.' + digits.slice(0, n).join('');
    Film.hud(p, [
      [b === 2 ? '抛出（正 = 1，反 = 0）' : '已选的位', shown.length > 14 ? '…' + shown.slice(-13) : (n ? shown : '—'), 'gold'],
      ['区间长度', b + SUP('-' + n) + (n ? ' ≈ ' + sciTxt(Math.pow(b, -n)) : ' = 1'), 'green'],
    ], { x: 16, y: 12 });
    Film.scaleBar(p, { alpha: n > 2 ? 1 : 0 });
  }

  function drawMany(p, A, c) {
    const nShow = Math.floor(CLOUD.length * A.e('many', 0.1, 0.45));
    const pts = CLOUD.slice(0, nShow);
    pts.forEach(([x, y]) => p.dot(x, y * 0.75, { r: 2.4, color: c.gold, ring: 0, glow: false }));
    const k1 = A.e('many', 0.45, 0.55), k2 = A.e('many', 0.72, 0.8);
    if (k1 * (1 - k2) > 0) p.group(k1 * (1 - k2), () => PR2.cylinder(p, [0, 1], 2, { y: 0, h: 1.3, color: c.green, label: '前两位 01' }));
    if (k2 > 0) p.group(k2, () => PR2.cylinder(p, [0, 1, 1], 2, { y: 0, h: 1.3, color: c.green, label: '前三位 011' }));
    const pre = k2 > 0.5 ? [0, 1, 1] : k1 > 0 ? [0, 1] : null;
    if (pre) {
      const [a, b] = PR2.interval(pre, 2);
      const inside = pts.filter(([x]) => x >= a && x < b).length;
      Film.hud(p, [['落进区间的比例', pts.length ? (inside / pts.length * 100).toFixed(1) + '%' : '—', 'gold'], ['区间长度', (b - a) * 100 + '%', 'green']], { right: true, x: 16, y: 12 });
    }
    Film.hud(p, [['序列（点）的个数', String(nShow), 'gold']], { x: 16, y: 12 });
  }

  function drawModel(p, A, c) {
    const u0 = 0.16, du = 0.14, n0 = MSEQ.length;
    const kf = kfOf(A, 'model', n0, u0, du), n = Math.floor(kf + 1e-6), f = kf - n;
    const cur = MNEST[Math.min(n, MNEST.length - 1)];
    p.rect(cur.a, -0.14, cur.w, 0.28, { fill: Theme.a(c.green, 0.35), color: c.green, width: 1.6, glow: false });
    if (n < n0) {
      const show = U.smooth((A.p('model') - tk(n + 1, u0, du) + du * 0.7) / (du * 0.4));
      if (show > 0) p.group(show, () => {
        const pxw = p.sx(cur.w);
        cur.cuts.forEach((t, j) => {
          if (j === 0 || j === cur.cuts.length - 1) return;
          const x = cur.a + t * cur.w;
          if (pxw * (t - cur.cuts[j - 1]) > 1.2) p.seg(x, -0.2, x, 0.2, { color: Theme.a(c.ink2, 0.7), width: 1, glow: false });
        });
        // 宽的几段写上字
        for (let j = 0; j < LM.V; j++) {
          const wj = (cur.cuts[j + 1] - cur.cuts[j]) * pxw;
          if (wj > 16 || j === cur.d) p.label(LM.vocab[j], cur.a + (cur.cuts[j] + cur.cuts[j + 1]) / 2 * cur.w, j === cur.d ? 0.42 : 0.32, { size: j === cur.d ? 15 : 11, color: j === cur.d ? c.gold : c.muted, align: 'center', weight: j === cur.d ? '700' : '500' });
        }
      });
      if (f > 0) { const nx = MNEST[n + 1]; p.rect(nx.a, -0.14, nx.w, 0.28, { fill: Theme.a(c.gold, 0.55 * f), color: Theme.a(c.gold, f), width: 1.8, glow: false }); }
    }
    Film.hud(p, [
      ['已写', LM.text(MSEQ.slice(0, n)) || '—', 'gold'],
      ['区间长度 = 写出这几个字的概率', n ? sciTxt(MNEST[n].w, 2) : '1', 'green'],
    ], { x: 16, y: 12 });
    Film.scaleBar(p, { alpha: n > 1 ? 1 : 0 });
  }

  function drawDiag(p, A, c) {
    const R = DIAG.length, Cn = DIAG[0].length;
    const cell = Math.min((p.W - 90) / (Cn + 1), (p.H - 40) / (R + 2.6));
    const x0 = 58, y0 = 18;
    const u = A.p('diag');
    const kOf = k => U.smooth((u - (0.14 + k * 0.075)) / 0.05);
    const a0 = A.e('diag', 0, 0.08);
    p.group(a0, () => {
      DIAG.forEach((row, i) => {
        const y = y0 + (i + 0.5) * cell;
        p.labelPx('x' + (i + 1), x0 - 14, y, { size: 13, math: true, color: c.ink2, align: 'right' });
        row.forEach((v, j) => {
          const x = x0 + (j + 0.5) * cell, on = i === j ? kOf(i) : 0;
          p.px(g => {
            g.fillStyle = Theme.a(c.blue, v ? 0.4 : 0.08); g.fillRect(x - cell / 2 + 1.5, y - cell / 2 + 1.5, cell - 3, cell - 3);
            if (on > 0) { g.globalAlpha = on; g.strokeStyle = c.accent; g.lineWidth = 2; g.strokeRect(x - cell / 2 + 1.5, y - cell / 2 + 1.5, cell - 3, cell - 3); g.globalAlpha = 1; }
          });
          p.labelPx(String(v), x, y, { size: Math.min(15, cell * 0.55), num: true, color: on > 0.5 ? c.accent : c.ink, align: 'center' });
        });
        p.labelPx('…', x0 + (Cn + 0.4) * cell, y, { size: 13, color: c.muted, align: 'center' });
        const ne = U.smooth((u - 0.78) / 0.08);
        if (ne > 0) p.labelPx('≠ d', x0 + (Cn + 1.1) * cell, y, { size: 12, color: c.accent, alpha: ne });
      });
      const yd = y0 + (R + 1.3) * cell;
      p.labelPx('d', x0 - 14, yd, { size: 15, math: true, color: c.accent, align: 'right' });
      DIAG.forEach((row, k) => {
        const on = kOf(k);
        if (on <= 0) return;
        const x = x0 + (k + 0.5) * cell;
        p.px(g => { g.globalAlpha = on; g.fillStyle = Theme.a(c.accent, 0.4); g.fillRect(x - cell / 2 + 1.5, yd - cell / 2 + 1.5, cell - 3, cell - 3); g.globalAlpha = 1; });
        p.labelPx(String(1 - row[k]), x, yd, { size: Math.min(15, cell * 0.55), num: true, color: c.ink, align: 'center', weight: '700', alpha: on });
      });
      p.labelPx('⋮', x0 + 3.5 * cell, y0 + (R + 0.45) * cell, { size: 14, color: c.muted, align: 'center' });
    });
  }
})();
