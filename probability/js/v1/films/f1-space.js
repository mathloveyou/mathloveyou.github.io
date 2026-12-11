/* =========================================================
   长镜头 · 卷一第一章 —— 一次猜测，切开词表（约 68 秒）
   词表（本书自选的 364 个常见五字母词，示意）排成点阵：这就是 Ω
   → 第一猜 crane：每个词按它给出的颜色归堆，点阵被切成 89 块（颜色 = 反馈模式）
   → 答案给出的颜色是"灰黄黄灰黄"：选中这一块，其余压暗，这一块放大成新的 Ω；
     左侧列出"这一块 = 哪几个条件的交"
   → 第二猜 alter 再切这一块：11 个词分成 10 小块
   → 答案只剩 water：两次反馈的交，把 364 种可能缩成 1 种
   词表、反馈、分块排布都来自 c1-space.js 导出的 window.O1SPACE；画面是时间的纯函数。
   ========================================================= */
(function () {
  'use strict';
  const S = window.O1SPACE;
  if (!S) { console.warn('f1-space: O1SPACE 未定义'); return; }
  const G1 = 'crane', G2 = 'alter', ANS = 'water';
  const WORDS = S.WORDS, N = WORDS.length;
  const g1 = S.splitBy(G1, WORDS);
  const k1 = g1.findIndex(g => g.words.includes(ANS));
  const blk = g1[k1].words;
  const g2 = S.splitBy(G2, blk);
  const k2 = g2.findIndex(g => g.words.includes(ANS));
  const pat1 = S.feedback(G1, ANS), pat2 = S.feedback(G2, ANS);
  const in1 = {}; g1.forEach((g, k) => g.words.forEach(w => { in1[w] = k; }));
  const in2 = {}; g2.forEach((g, k) => g.words.forEach(w => { in2[w] = k; }));
  const hue2 = (k, a) => S.hue(k + 7, a, 68);

  /** 一排反馈说了什么：[{ t: 文字, v: 0 灰 / 1 黄 / 2 绿 }] */
  function conds(g, pat) {
    const out = [], grays = [];
    for (let i = 0; i < 5; i++) {
      const ch = g[i];
      if (pat[i] === 2) out.push({ t: '第 ' + (i + 1) + ' 位是 ' + ch, v: 2 });
      else if (pat[i] === 1) out.push({ t: '含 ' + ch + '，但第 ' + (i + 1) + ' 位不是 ' + ch, v: 1 });
      else if ([...g].some((c, j) => c === ch && pat[j] > 0)) out.push({ t: '第 ' + (i + 1) + ' 位不是 ' + ch, v: 0 });
      else grays.push(ch);
    }
    if (grays.length) out.unshift({ t: '不含 ' + grays.join('、'), v: 0 });
    return out;
  }
  const C1 = conds(G1, pat1), C2 = conds(G2, pat2);

  /* ---------- 几何（随画布尺寸缓存） ---------- */
  let geo = null, gkey = '';
  function geom(p) {
    const key = p.W + 'x' + p.H;
    if (key === gkey) return geo;
    gkey = key;
    const LW = Math.max(160, p.W * 0.34);
    const R = { x: LW + 12, y: 14, w: p.W - LW - 26, h: p.H - 28 };
    const P0 = {}, P1 = {}, P2 = {}, P3 = {};
    // 0：点阵
    const cols = Math.ceil(Math.sqrt(N * R.w / R.h)), rows = Math.ceil(N / cols), s0 = Math.min(R.w / cols, R.h / rows);
    const ox = R.x + (R.w - cols * s0) / 2, oy = R.y + (R.h - rows * s0) / 2;
    WORDS.forEach((w, i) => { P0[w] = [ox + (i % cols + 0.5) * s0, oy + (Math.floor(i / cols) + 0.5) * s0]; });
    // 1：按第一次反馈分块
    const pk = S.packBlocks(g1.map(g => g.words.length), R.w, R.h, 0.8), s1 = pk.s, oy1 = R.y + (R.h - pk.height) / 2;
    g1.forEach((g, k) => { const r = pk.rects[k]; g.words.forEach((w, n) => { P1[w] = [R.x + r.x + (n % r.cols + 0.5) * s1, oy1 + r.y + (Math.floor(n / r.cols) + 0.5) * s1]; }); });
    // 2：选中的一块放大成一张卡片墙
    const bc = 4, br = Math.ceil(blk.length / bc);
    const tw = Math.min(R.w / bc * 0.84, 118), th = Math.max(16, tw * 0.36);
    const gapY = Math.min(th * 1.9, R.h / (br + 0.5));
    blk.forEach((w, n) => { P2[w] = [R.x + ((n % bc) + 0.5) * R.w / bc, R.y + R.h / 2 + (Math.floor(n / bc) - (br - 1) / 2) * gapY]; });
    // 3：第二次反馈再分
    const cc = 4, cr = Math.ceil(g2.length / cc), cellH = Math.min(th * 3, R.h / (cr + 0.2));
    g2.forEach((g, k) => {
      const cx = R.x + ((k % cc) + 0.5) * R.w / cc, cy = R.y + R.h / 2 + (Math.floor(k / cc) - (cr - 1) / 2) * cellH;
      g.words.forEach((w, n) => { P3[w] = [cx, cy + (n - (g.words.length - 1) / 2) * th * 1.18]; });
    });
    geo = { LW, R, P0, P1, P2, P3, s0, s1, tw, th, cellH };
    return geo;
  }
  const lerp = U.lerp, lp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  /** 一个词此刻的位置、大小、颜色、透明度 */
  function state(w, i, A, G) {
    const k = in1[w], inBlk = k === k1;
    let pos = G.P0[w], sw = G.s0 * 0.78, sh = sw, alpha = 1, colA = Theme.a('blue', 0.85), colB = null, mix = 0, text = 0;
    // 第 1 步：淡入
    if (!A.past('list')) alpha = U.clamp((A.p('list', 0, 0.55) * (N + 80) - i) / 80, 0, 1);
    // 第 2 步：归堆
    if (A.reached('cut1')) {
      const r = k / g1.length;
      const t = A.e('cut1', 0.12 + 0.3 * r, 0.42 + 0.3 * r);
      pos = lp(G.P0[w], G.P1[w], t); sw = sh = lerp(G.s0, G.s1, t) * 0.78;
      colB = S.hue(k, 0.92); mix = t;
    }
    // 第 3 步：选中答案所在的一块
    if (A.reached('zoom')) {
      if (inBlk) {
        const t = A.e('zoom', 0.3, 0.68);
        pos = lp(G.P1[w], G.P2[w], t); sw = lerp(G.s1 * 0.78, G.tw, t); sh = lerp(G.s1 * 0.78, G.th, t); text = U.clamp((t - 0.6) / 0.4, 0, 1);
      } else alpha = lerp(1, 0.13, A.e('zoom', 0.08, 0.32));
    }
    // 第 4 步：第二猜再切
    if (A.reached('cut2')) {
      if (inBlk) {
        const t = A.e('cut2', 0.28, 0.66);
        pos = lp(G.P2[w], G.P3[w], t); sw = G.tw; sh = G.th; text = 1;
        colA = S.hue(k1, 0.92); colB = hue2(in2[w], 0.92); mix = t;
      } else alpha = lerp(0.13, 0.05, A.e('cut2', 0, 0.2));
    }
    // 第 5 步：只剩答案
    if (A.reached('done') && inBlk) {
      if (w === ANS) {
        const t = A.e('done', 0.42, 0.72), R = G.R;
        pos = lp(G.P3[w], [R.x + R.w / 2, R.y + R.h / 2], t); sw = G.tw * lerp(1, 1.6, t); sh = G.th * lerp(1, 1.6, t);
      } else { alpha = lerp(1, 0.16, A.e('done', 0.36, 0.6)); text = lerp(1, 0, A.e('done', 0.36, 0.5)); }
    }
    return { pos, sw, sh, alpha, colA, colB, mix, text };
  }

  Book.film('space', {
    after: 'ops', id: 'film', title: '长镜头：一次猜测，切开词表',
    intro: [
      '这一幕是一段**长镜头**：一口气看一次 Wordle 的猜测怎样把所有可能切开——第一猜把词表切成许多块，答案给出的颜色挑中其中一块，第二猜再把这一块切细。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。词表是本书自选的示意词表，不是官方答案表。',
    ],
    outro: [
      '留意两件事：每一次反馈都把当前的清单**划分**成互不重叠、一个不漏的几块；而"答案在这一块里"，就是几个条件的**交**。两次反馈叠在一起，交越来越小，可能的答案就越来越少。',
    ],
    film: {
      title: '一次猜测，切开词表',
      aspect: 0.62,
      legend: [['blue', '$\\Omega$ = 词表'], ['green', '绿'], ['gold', '黄']],
      steps: [
        { id: 'list', dur: 10, title: '词表就是 Ω', tex: '\\cP{\\Omega}=\\{\\text{词表里的 ' + N + ' 个词}\\}',
          say: [[0, '每个小方格是一个词：' + N + ' 个常见的五字母词。答案是其中某一个——这张清单，就是样本空间 Ω。'], [0.55, '还没猜的时候，每个词都可能是答案。']] },
        { id: 'cut1', dur: 15, title: '第一猜：切成 ' + g1.length + ' 块', tex: '\\text{crane 的反馈把}\\ \\cP{\\Omega}\\ \\text{切成 ' + g1.length + ' 块}',
          say: [[0, '第一猜 crane。如果答案是某个词，屏幕会亮出一排确定的颜色。'], [0.12, '把给出同一排颜色的词放到一起：每一种颜色，就是一个事件。'], [0.62, g1.length + ' 块，互不重叠，一个不漏——一个划分。最大的一块有 ' + g1[0].words.length + ' 个词。']] },
        { id: 'zoom', dur: 15, title: '答案给出的颜色：选中一块', tex: '\\cA{A_1}=\\{\\text{不含 c、n}\\}\\cap\\{\\text{含 r，不在第 2 位}\\}\\cap\\cdots',
          say: [[0, '真正的答案亮出这一排：灰、黄、黄、灰、黄。'], [0.1, '其他块都不可能了，压暗；答案所在的这一块放大，成了新的 Ω。'], [0.55, '这一块是什么？左边写出来：几个条件同时成立——它们的交。只剩 ' + blk.length + ' 个词。']] },
        { id: 'cut2', dur: 14, title: '第二猜：再切一次', tex: '\\text{alter 把这 ' + blk.length + ' 个词切成 ' + g2.length + ' 块}',
          say: [[0, '第二猜 alter，只对剩下的 ' + blk.length + ' 个词再分一次堆。'], [0.3, '同样的规则：给出同一排颜色的词归一堆。' + blk.length + ' 个词分成了 ' + g2.length + ' 块，几乎每块只有一个词。']] },
        { id: 'done', dur: 14, title: '只剩一个', tex: '\\cA{A_1}\\cap\\cA{A_2}=\\{\\text{' + ANS + '}\\}',
          say: [[0, '答案又亮出一排：黄、灰、绿、绿、绿。'], [0.3, '两次反馈的条件全部成立，交里只剩一个词。'], [0.72, N + ' → ' + blk.length + ' → 1。每一次猜测，都是用一个划分去切当前的清单。']] },
      ],
      camera(p) { p.camera(0, 1, 0, 1); },
      draw(p, A) {
        const c = Theme.c, G = geom(p);
        /* ---- 右：词 ---- */
        const st = WORDS.map((w, i) => [w, state(w, i, A, G)]);
        p.px(g => {
          st.forEach(([w, s]) => {
            if (s.alpha <= 0.002) return;
            const x = s.pos[0] - s.sw / 2, y = s.pos[1] - s.sh / 2, rr = Math.min(4, s.sh * 0.2);
            if (s.mix < 1) { g.globalAlpha = s.alpha * (1 - s.mix) * p.ga; g.fillStyle = s.colA; p._rr(x, y, s.sw, s.sh, rr); g.fill(); }
            if (s.colB && s.mix > 0) { g.globalAlpha = s.alpha * s.mix * p.ga; g.fillStyle = s.colB; p._rr(x, y, s.sw, s.sh, rr); g.fill(); }
            if (w === ANS && A.reached('done') && A.p('done', 0.42) > 0) { g.globalAlpha = A.e('done', 0.42, 0.6) * p.ga; g.strokeStyle = c.accent; g.lineWidth = 2.4; p._rr(x - 3, y - 3, s.sw + 6, s.sh + 6, rr + 2); g.stroke(); }
          });
        });
        st.forEach(([w, s]) => {
          if (s.text > 0.01 && s.alpha > 0.05) p.labelPx(w, s.pos[0], s.pos[1] + 1, { align: 'center', size: Math.round(Math.min(15, s.sh * 0.62)), mono: true, weight: '600', color: '#14161b', alpha: s.text * s.alpha });
        });

        /* ---- 左：猜测、读数、条件 ---- */
        const small = p.H < 340, lx = 14, ts = small ? Math.min(15, (G.LW - 34) / 5.6) : Math.min(24, (G.LW - 34) / 5.6);
        let y = 14;
        if (A.reached('cut1')) {
          const a = A.e('cut1', 0, 0.1), k = A.reached('zoom') ? A.e('zoom', 0.02, 0.16) : 0;
          if (k < 1) S.drawTiles(p, lx, y, ts, null, G1, { alpha: a * (1 - k) });
          if (k > 0) S.drawTiles(p, lx, y, ts, pat1, G1, { alpha: k });
        }
        y += ts + (small ? 5 : 8);
        if (A.reached('cut2')) {
          const a = A.e('cut2', 0, 0.12), k = A.reached('done') ? A.e('done', 0.02, 0.16) : 0;
          if (k < 1) S.drawTiles(p, lx, y, ts, null, G2, { alpha: a * (1 - k) });
          if (k > 0) S.drawTiles(p, lx, y, ts, pat2, G2, { alpha: k });
        }
        y += ts + (small ? 8 : 16);
        const left = A.reached('done') && A.p('done', 0.3) > 0 ? 1 : A.reached('zoom') && A.p('zoom', 0.1) > 0 ? blk.length : N;
        const blocks = A.reached('cut2') && A.p('cut2', 0.4) > 0 ? g2.length : A.reached('cut1') && A.p('cut1', 0.4) > 0 && !(A.reached('zoom') && A.p('zoom', 0.1) > 0) ? g1.length : null;
        p.labelPx('可能的答案', lx, y, { size: 11, color: c.muted, base: 'top' });
        p.labelPx(String(left), lx, y + 14, { size: small ? 14 : 17, mono: true, color: c.blue, base: 'top' });
        if (blocks != null && left > 1) {
          p.labelPx('块数', lx + 92, y, { size: 11, color: c.muted, base: 'top' });
          p.labelPx(String(blocks), lx + 92, y + 14, { size: small ? 14 : 17, mono: true, color: c.gold, base: 'top' });
        }
        y += small ? 38 : 48;
        // 这一块 = 条件的交
        const lines = [];
        if (A.reached('zoom')) C1.forEach((q, i) => lines.push([q, A.e('zoom', 0.5 + i * 0.07, 0.6 + i * 0.07)]));
        if (A.reached('done')) C2.forEach((q, i) => lines.push([q, A.e('done', 0.12 + i * 0.06, 0.22 + i * 0.06)]));
        if (lines.length && p.H - y < (C1.length + C2.length + 1) * 10) {
          // 画布太矮（手机）：只写一句概括
          const shown = lines.filter(l => l[1] > 0.5).length;
          p.labelPx('答案所在的块 = ' + shown + ' 个条件的交', lx, Math.min(y, p.H - 18), { size: 11, color: c.ink2, base: 'top', alpha: lines[0][1] });
        } else if (lines.length) {
          const lh = Math.max(10, Math.min(19, (p.H - y - 8) / (C1.length + C2.length + 1))), fs = Math.round(Math.min(12.5, lh * 0.78));
          p.labelPx('答案所在的块 =', lx, y, { size: 11.5, color: c.ink2, base: 'top', alpha: lines[0][1] });
          y += lh + 2;
          lines.forEach(([q, a], i) => {
            const col = q.v === 2 ? c.green : q.v === 1 ? c.gold : c.ink2;
            p.labelPx((i ? '∩ ' : '　') + q.t, lx, y, { size: fs, color: col, base: 'top', alpha: a });
            y += lh;
          });
        }
      },
    },
  });
})();
