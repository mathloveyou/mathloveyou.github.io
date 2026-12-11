/* =========================================================
   卷二 · 第二章 · 积少成多（定积分：矩形和的极限）
   幕：
   1 莱布尼茨的长 S（叙事）
   2 矩形和的极限（讲解）              → 卡：定积分
   3 面积可以是负的（讲解）
   4 积分的几条性质（讲解）            → 卡：可加性
   5 平均高度（讲解）                  → 卡：平均值
   6 一场雨下了多少（应用 · 气象）
   7 面积就是概率（趣题）              → 卡：面积即概率
   8 不能积分的函数（高观点）
   9 积分的直觉（挑战，3 星）
  10 里程碑：面积的确切定义（收获）
   ＋ 长镜头「带符号的面积」插在第 3 幕之后（js/vol2/films/g2-integral.js）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const fx = (v, d = 3) => U.fmt(v, d, { fixed: true });

  Book.card({ id: 'i2-def', chapter: 'integral', name: '定积分', formula: '\\int_a^b f(x)\\,dx=\\lim_{n\\to\\infty}\\sum f(x_i)\\,\\Delta x', desc: '矩形和的极限。对连续函数，最宽的一条趋于 0 时，不论怎样切、怎样取点，矩形和都趋于这同一个数。' });
  Book.card({ id: 'i2-add', chapter: 'integral', name: '可加性', formula: '\\int_a^b f+\\int_b^c f=\\int_a^c f', desc: '在中间切一刀，两块加起来还是整块。约定 $\\int_b^a f=-\\int_a^b f$ 之后，$b$ 在哪里都成立。' });
  Book.card({ id: 'i2-avg', chapter: 'integral', name: '平均值', formula: '\\bar f=\\frac{1}{b-a}\\int_a^b f(x)\\,dx', desc: '无穷多个数的平均：以 $\\bar f$ 为高的长方形，面积与曲线下的面积相等。' });
  Book.card({ id: 'i2-prob', chapter: 'integral', name: '面积即概率', formula: 'P(a\\le X\\le b)=\\int_a^b p(x)\\,dx', desc: '概率密度下的面积就是概率。钉板与硬币的问题，就是钟形曲线下的一块面积。' });

  /* ---------- 小工具 ---------- */
  /** 可复现的伪随机数（mulberry32） */
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), s | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /** 两个整数 → [0,1) 里一个确定的数 */
  const hash2 = (i, j) => {
    let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  /** 自己画坐标轴（画布右边留给别的东西时用）：o = { x0, x1, y0, y1, xt, yt, xf, yf, xl, yl } */
  function axes(p, o) {
    const c = C();
    p.px(g => {
      g.strokeStyle = c.grid; g.lineWidth = 1;
      g.beginPath();
      (o.yt || []).forEach(y => { const py = Math.round(p.Y(y)) + .5; g.moveTo(p.X(Math.max(o.x0, 0)), py); g.lineTo(p.X(o.x1 - 0.4), py); });
      (o.xt || []).forEach(x => { const px = Math.round(p.X(x)) + .5; g.moveTo(px, p.Y(o.y0)); g.lineTo(px, p.Y(o.y1)); });
      g.stroke();
    });
    p.arrow(o.x0, 0, o.x1, 0, { color: c.axis, width: 1, head: 7, glow: false });
    p.arrow(0, o.y0, 0, o.y1, { color: c.axis, width: 1, head: 7, glow: false });
    (o.xt || []).forEach(x => p.label(o.xf ? o.xf(x) : U.fmt(x, 3), x, o.y0, { dy: 11, align: 'center', size: 11, num: true, color: c.muted }));
    (o.yt || []).forEach(y => p.label(o.yf ? o.yf(y) : U.fmt(y, 3), 0, y, { dx: -7, align: 'right', size: 11, num: true, color: c.muted }));
    if (o.xl) p.label(o.xl, o.x1, 0, { dx: -4, dy: -11, align: 'right', size: 14, math: true, color: c.ink2 });
    if (o.yl) p.label(o.yl, 0, o.y1, { dx: 9, dy: 2, base: 'top', size: 14, math: true, color: c.ink2 });
  }

  /* ---------- Σ 拉长成 ∫：同一条笔画的变形（单位框里，y 向上） ---------- */
  const SIG = [[0.9, 0.8], [0.9, 0.98], [0.08, 0.98], [0.56, 0.5], [0.08, 0.02], [0.92, 0.02], [0.92, 0.2]];
  const INT = [[0.84, 1.02], [0.78, 1.16], [0.65, 1.15], [0.57, 0.99], [0.5, 0.5], [0.43, 0.01], [0.35, -0.15], [0.22, -0.16], [0.16, -0.02]];
  /** Catmull-Rom 加密 */
  function dense(P, per) {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
      for (let k = 0; k < per; k++) {
        const t = k / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(d => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3)));
      }
    }
    out.push(P[P.length - 1].slice());
    return out;
  }
  /** 沿折线按弧长取 N 个点 */
  function byLength(P, N) {
    const L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const out = [];
    let j = 1;
    for (let k = 0; k < N; k++) {
      const s = L[L.length - 1] * k / (N - 1);
      while (j < L.length - 1 && L[j] < s) j++;
      const t = (s - L[j - 1]) / ((L[j] - L[j - 1]) || 1);
      out.push([U.lerp(P[j - 1][0], P[j][0], t), U.lerp(P[j - 1][1], P[j][1], t)]);
    }
    return out;
  }
  let GLY = null;
  const glyphPts = () => GLY || (GLY = [byLength(SIG, 150), byLength(dense(INT, 16), 150)]);
  /** 在像素坐标 (cx, cy) 处画高为 h 的笔画：k = 0 是 Σ，k = 1 是拉长的 S（∫） */
  function glyph(p, k, cx, cy, h, o = {}) {
    const al = o.alpha != null ? o.alpha : 1;
    if (al * p.ga <= 0.002) return;
    const [S, I] = glyphPts(), e = U.smooth(k), w = h * 0.78, g = p.ctx, col = o.color || C().ink;
    const pt = i => [cx + (U.lerp(S[i][0], I[i][0], e) - 0.5) * w, cy - (U.lerp(S[i][1], I[i][1], e) - 0.5) * h];
    g.beginPath();
    for (let i = 0; i < S.length; i++) { const q = pt(i); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }
    p._stroke({ color: col, width: Math.max(1.8, h * 0.05 * (1 - 0.2 * e)), alpha: al, glow: true });
    const r = h * 0.042 * U.smooth((k - 0.55) / 0.45);
    if (r > 0.4) {
      g.save(); g.globalAlpha = al * p.ga; g.fillStyle = col;
      [pt(0), pt(S.length - 1)].forEach(q => { g.beginPath(); g.arc(q[0], q[1], r, 0, Math.PI * 2); g.fill(); });
      g.restore();
    }
  }
  /** 笔画旁边的上下限与被加的那一项：Σ 时是 n、i=1、f(xᵢ)Δx，∫ 时是 b、a、f(x)dx */
  function glyphTex(p, key, k, cx, cy, h, o = {}) {
    const e = U.smooth(k), a = o.alpha != null ? o.alpha : 1, sz = h * 0.4, ls = sz * 0.62;
    let x = U.lerp(cx, cx + h * 0.4, e), y = U.lerp(cy - h * 0.5 - ls * 0.85, cy - h * 0.62, e);
    p.texPx(key + 'n', o.n || 'n', x, y, { size: ls, alpha: a * (1 - e), color: 'ink2' });
    p.texPx(key + 'b', o.b || 'b', x, y, { size: ls, alpha: a * e, color: 'ink2' });
    x = U.lerp(cx, cx + h * 0.08, e); y = U.lerp(cy + h * 0.5 + ls * 0.8, cy + h * 0.7, e);
    p.texPx(key + 'i', 'i=1', x, y, { size: ls, alpha: a * (1 - e), color: 'ink2' });
    p.texPx(key + 'a', o.a || 'a', x, y, { size: ls, alpha: a * e, color: 'ink2' });
    x = U.lerp(cx + h * 0.46, cx + h * 0.5, e);
    p.texPx(key + 'fs', '\\cf{f(x_i)}\\,\\cx{\\Delta x}', x, cy, { size: sz, ax: 0, alpha: a * (1 - e) });
    p.texPx(key + 'fi', '\\cf{f(x)}\\,\\cx{dx}', x, cy, { size: sz, ax: 0, alpha: a * e });
  }

  Book.chapter({
    id: 'integral', volume: 'v2',
    title: '积少成多', subtitle: '定积分：矩形和的极限',
    blurb: '无穷多条无穷细的矩形加起来，得到一个确定的数：定积分。它可以带符号，可以求平均，还可以是概率。',
    question: '雨时大时小，雨量计每 10 分钟记一次雨下得多急，气象台却报"今天下了 38 毫米"。**时时在变的量，怎样累计成一个总数？**',
    outro: '定积分是矩形和的极限：可以带符号，可以求平均，还可以是概率。可每次都去求极限太累了——下一章，面积和导数要握手了。',
    scenes: [
      /* ================= 1 叙事：莱布尼茨的长 S ================= */
      {
        id: 'leibniz', kind: 'story', title: '莱布尼茨的长 S',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '上一章，我们把弯曲的面积切成细条，一条一条加起来：$\\sum\\cf{f(x_i)}\\,\\cx{\\Delta x}$。切得越细，越准。',
            '可"越细越准"说的是一个永远做不完的过程。**切到无穷细，得到的究竟是什么？又该怎样把它写下来？**',
            '1675 年秋天，29 岁的莱布尼茨在巴黎琢磨的正是这件事。他的手稿里，"把所有的细条加起来"原先写作 omn.，是拉丁文 omnia（全部）的缩写，沿用自意大利数学家卡瓦列里。',
            '在 10 月底的一页手稿上，他写道：不如用 $\\int$ 来代替 omn.。这是一个拉长的 S，取自拉丁文 summa，意思是**总和**。',
            '不久，他又给细条的宽度起了名字：$\\cx{dx}$，$x$ 的一个"无穷小的差"（differentia）。于是 $\\int\\cf{f(x)}\\,\\cx{dx}$ 读作：把无穷多个 $\\cf{f(x)}\\,\\cx{dx}$，也就是无穷多条无穷细的矩形，**加起来**。',
            '拖动右边的滑块，或者按"对半切"：细条越切越多，矩形和停在一个确定的数上；切到足够细，$\\Sigma$ 就拉长成 $\\int$，$\\cx{\\Delta x}$ 缩成 $\\cx{dx}$。',
          ]);
          W.callout(text, { kind: 'note', title: '"长 s"', text: '$\\int$ 就是当时拉丁文印刷里常见的"长 s"（ſ）。1686 年，它第一次出现在莱布尼茨发表的论文里，三百多年来一直没变。' });
          W.callout(text, { kind: 'world', title: '"积分"这个词', text: '中文的"积分"，出自 1859 年李善兰与英国传教士伟烈亚力合译的《代微积拾级》。"积"就是累积：积少成多。' });
          U.paras(text, ['序章的钉板问题，要的是钟形曲线下的一块面积。这一章就来说清楚：这块面积**究竟是什么**。答案是一个定积分。']);

          const A = 0.5, B = 4.1;
          const f = x => 0.62 + 0.78 * Math.exp(-1.1 * (x - 1.55) ** 2) + 0.42 * Math.exp(-2 * (x - 3.15) ** 2);
          const I = V2.simpson(f, A, B, 800);
          let n = U.clamp(Math.round(ctx.state.n || 4), 1, 512), s = 0, anim = null;
          const lev = () => Math.min(8, Math.floor(s));
          /** 画出来的矩形（左端点取高）：静止时 n 条；"对半切"时每条裂成两条，右半条的高度滑到新的取样值 */
          function strips() {
            const out = [];
            if (anim) {
              const L0 = lev(), k = U.smooth((s - L0) / 0.6), m = 2 ** (L0 + 1), dx = (B - A) / m;
              for (let i = 0; i < m; i++) {
                const x0 = A + i * dx, h = f(x0);
                out.push({ x0, x1: x0 + dx, h: i % 2 ? U.lerp(f(x0 - dx), h, k) : h });
              }
              return out;
            }
            const dx = (B - A) / n;
            for (let i = 0; i < n; i++) { const x0 = A + i * dx; out.push({ x0, x1: x0 + dx, h: f(x0) }); }
            return out;
          }
          const logN = () => (anim ? lev() + U.smooth((s - lev()) / 0.6) : Math.log2(n));
          /* 记号：切到 64 条以上，Σ 就拉长成 ∫（一段 0.8 秒的变形；往回切再变回来） */
          let gk = n >= 64 ? 1 : 0, gWant = gk, gLoop = null;
          function morphTo(want) {
            if (want === gWant) return;
            gWant = want;
            if (gLoop) return;
            gLoop = U.loop(dt => {
              gk = U.clamp(gk + (gWant ? 1 : -1) * dt / 0.8, 0, 1);
              p.request();
              if (gk === gWant) { gLoop = null; return false; }
            });
          }

          const F = W.figure(fig, { title: '从 $\\Sigma$ 到 $\\int$', legend: [['blue', '$f$ · 面积'], ['gold', '$\\Delta x$']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 4.5, ymin: -0.5, ymax: 2.8, height: 330, ticks: false,
            draw(p) {
              const c = C(), st = strips(), m = st.length, lg = logN();
              const edge = U.clamp(1 - (lg - 5) / 2.5, 0, 1), soft = U.smooth((lg - 6) / 2);
              if (soft > 0) p.shade(f, A, B, { fill: Theme.a('blue', 0.24 * soft) });
              for (const r of st) {
                p.rect(r.x0, 0, r.x1 - r.x0, r.h, { fill: c.blue, fillAlpha: 0.22 * (1 - 0.6 * soft), color: c.gold, stroke: edge > 0.02, width: m > 64 ? 0.7 : 1.2, alpha: 0.9 * edge, glow: false });
              }
              p.fn(f, { color: c.blue, width: 2.4 });
              if (p.sx(st[0].x1 - st[0].x0) > 32) p.measure(st[0].x0, -0.18, st[0].x1, -0.18, 'Δx', { color: c.gold });
              p.label('a', A, 0, { dy: 12, dx: -7, align: 'center', math: true, size: 14, color: c.ink2 });
              p.label('b', B, 0, { dy: 12, align: 'center', math: true, size: 14, color: c.ink2 });
              const h = U.clamp(p.H * 0.2, 30, 66), cx = p.W * 0.6, cy = 14 + h * 0.72;     // 放在曲线较低的右半边上方
              glyph(p, gk, cx, cy, h);
              glyphTex(p, 'g', gk, cx, cy, h, { n: String(m) });
            },
          });
          const sl = W.slider({ label: '$n$', min: 1, max: 512, log: true, value: n, color: 'gold', fmt: v => String(Math.round(v)), onInput: v => { stop(); n = Math.round(v); ctx.state.n = n; upd(); } });
          const play = W.playBtn(on => { if (on) start(); else stop(); }, { small: true, label: '对半切' });
          F.controls.append(play, sl);
          F.setCaption('细条越切越多：金色的 $\\Delta x$ 缩成看不见的 $dx$，记号跟着变，矩形和停在一个确定的数上。');
          const ro = W.readouts(fig);
          const rn = W.readout('条数 $n$', { parent: ro });
          const rdx = W.readout('宽度 $\\Delta x$', { parent: ro, color: 'gold' });
          const rs = W.readout('矩形和', { parent: ro, color: 'blue', big: true });
          const rI = W.readout('极限：定积分', { parent: ro });
          function upd() {
            const st = strips();
            let sum = 0;
            for (const r of st) sum += r.h * (r.x1 - r.x0);
            rn.set(String(st.length)); rdx.set(U.sig((B - A) / st.length, 3)); rs.set(fx(sum, 5)); rI.set(fx(I, 5));
            morphTo(logN() >= 6 - 1e-9 ? 1 : 0);
            p.request();
          }
          function start() {
            if (anim) return;
            const lg = Math.floor(Math.log2(n) + 1e-9);
            s = lg >= 9 ? 0 : lg;
            anim = U.loop(dt => {
              s += dt / 1.1;
              if (s >= 9) { stop(); n = 512; sl.value = n; ctx.state.n = n; upd(); return false; }
              sl.value = 2 ** (lev() + 1);
              upd();
            });
          }
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          upd();
        },
      },

      /* ================= 2 讲解：矩形和的极限 ================= */
      {
        id: 'definition', kind: 'lesson', title: '矩形和的极限',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一章的矩形有好几种取法：左端点、右端点、中点……甚至每条的宽度都可以不一样，它们给出的数各不相同。**到底哪一个才是"那个"面积？**要是答案取决于怎么切，面积就不是一个确定的数了。' });
          U.paras(text, [
            '做个实验。右图把 $[a,b]$ 切成 $n$ 条，每条里取一个点 $\\cx{x_i}$，以 $\\cf{f(x_i)}$ 为高。点可以取在左端、右端，也可以**随便取**；选"随机"，连每条的宽度也是随机的。',
            '按"重新随机取点"，矩形忽高忽低，和也跟着变。可是 $n$ 越大，跳得越少：下图里三种取法的和收拢到同一个数。',
          ]);
          W.keybox(text, {
            title: '定积分', tex: '\\int_a^b\\cf{f(x)}\\,\\cx{dx}=\\lim_{\\cx{\\lambda}\\to0}\\sum_{i=1}^{n}\\cf{f(x_i)}\\,\\cx{\\Delta x_i}',
            note: '$\\cx{\\lambda}$ 是最宽那一条的宽度；等宽切分时 $\\cx{\\lambda}=\\frac{b-a}{n}$，就是 $n\\to\\infty$。$f$ 连续时，这个极限一定存在，而且与怎么切、怎么取点无关。',
          });
          U.paras(text, [
            '为什么都收拢到同一个数？每一条里，矩形的高总在这一条的最低点与最高点之间。所以任何取法的和，都夹在**下和**（每条都取最低点）与**上和**（每条都取最高点）之间，就是下图那条淡朱色的带子。',
            '曲线连续，切得越细，每一条里的高低差就越小。带子越收越窄，夹在中间的和只好跟着收拢。',
            '这个定义属于两位数学家：1823 年，柯西在巴黎综合理工学院的讲义里为连续函数写下了它；1854 年，黎曼把它推广到更一般的函数。所以矩形和也叫**黎曼和**。',
          ]);
          W.callout(text, { kind: 'think', title: '为什么要"最宽的那条"趋于 0', text: '只让条数 $n\\to\\infty$ 还不够。要是有一条始终宽得像半个区间，其余的切得再细，那一条里的高低差也消不掉。' });

          const A = 0, B = 4;
          const f = x => 1.2 + 0.8 * Math.sin(1.4 * x) + 0.3 * Math.cos(3.1 * x);
          const I = V2.simpson(f, A, B, 1200);
          let n = 6, mode = 'rand', seed = 1;
          /** 随机切分：每个分点在等分点左右 ±42% 的范围里挪动，每条里再随机取一点 */
          function randParts(m, sd) {
            const r = rng(sd * 7919 + m * 104729 + 17), dx = (B - A) / m, xs = [A], ts = [];
            for (let i = 1; i < m; i++) xs.push(A + (i + (r() - 0.5) * 0.84) * dx);
            xs.push(B);
            for (let i = 0; i < m; i++) ts.push(xs[i] + r() * (xs[i + 1] - xs[i]));
            return { xs, ts };
          }
          function eqParts(m, side) {
            const dx = (B - A) / m, xs = [], ts = [];
            for (let i = 0; i <= m; i++) xs.push(A + i * dx);
            for (let i = 0; i < m; i++) ts.push(side === 'right' ? xs[i + 1] : xs[i]);
            return { xs, ts };
          }
          const sumOf = P => { let s = 0; for (let i = 0; i < P.ts.length; i++) s += f(P.ts[i]) * (P.xs[i + 1] - P.xs[i]); return s; };
          /** 下和与上和（每条里取最低、最高） */
          function bounds(m) {
            const dx = (B - A) / m;
            let lo = 0, hi = 0;
            for (let i = 0; i < m; i++) {
              let a = Infinity, b = -Infinity;
              for (let k = 0; k <= 16; k++) { const y = f(A + (i + k / 16) * dx); if (y < a) a = y; if (y > b) b = y; }
              lo += a * dx; hi += b * dx;
            }
            return [lo, hi];
          }
          const NS = [];
          for (let j = 0; j <= 120; j++) { const v = Math.round(10 ** (j / 40)); if (NS[NS.length - 1] !== v) NS.push(v); }
          const EQ = NS.map(m => { const [lo, hi] = bounds(m); return { L: sumOf(eqParts(m, 'left')), R: sumOf(eqParts(m, 'right')), lo, hi }; });
          let RS = NS.map(m => sumOf(randParts(m, seed)));
          const parts = () => (mode === 'rand' ? randParts(n, seed) : eqParts(n, mode));
          const cur = () => ({ L: sumOf(eqParts(n, 'left')), R: sumOf(eqParts(n, 'right')), X: sumOf(randParts(n, seed)) });

          const F = W.figure(fig, { title: '三种取法，同一个极限', legend: [['blue', '$f$ · 定积分'], ['gold', '取样点'], ['accent', '上和与下和之间']] });
          const p = new Plot(F.body, {
            xmin: -0.25, xmax: 4.3, ymin: -0.25, ymax: 2.6, height: 236,
            draw(p) {
              const c = C(), P = parts(), m = P.ts.length, edge = m <= 120;
              for (let i = 0; i < m; i++) {
                const x0 = P.xs[i], x1 = P.xs[i + 1];
                p.rect(x0, 0, x1 - x0, f(P.ts[i]), { fill: c.blue, fillAlpha: 0.2, color: c.gold, stroke: edge, width: m > 40 ? 0.7 : 1.1, alpha: 0.85, glow: false });
              }
              p.fn(f, { color: c.blue, width: 2.4 });
              if (m <= 60) for (let i = 0; i < m; i++) p.dot(P.ts[i], f(P.ts[i]), { color: c.gold, r: m > 24 ? 2.3 : 3.4, ring: m > 24 ? 0 : 1.5, glow: m <= 24 });
              let lam = 0;
              for (let i = 1; i < P.xs.length; i++) lam = Math.max(lam, P.xs[i] - P.xs[i - 1]);
              p.labelPx('最宽一条 λ = ' + fx(lam, 3), p.W - 10, 14, { align: 'right', size: 12, mono: true, color: c.gold, bg: true });
            },
          });
          const X = Math.log10;
          const q = new Plot(F.body, {
            xmin: -0.12, xmax: 3.12, ymin: I - 1.05, ymax: I + 1.05, height: 150, xstep: 1, ystep: 0.5, xlabel: '', ylabel: '',
            xfmt: x => String(Math.round(10 ** x)),
            draw(q) {
              const c = C();
              q.poly(NS.map((m, j) => [X(m), EQ[j].hi]).concat(NS.map((m, j) => [X(m), EQ[j].lo]).reverse()), { fill: Theme.a('accent', 0.13), stroke: false });
              q.hline(I, { color: c.blue, width: 1.6, dash: [], alpha: 0.85 });
              q.path(NS.map((m, j) => [X(m), EQ[j].L]), { color: c.ink2, width: 1.2, dash: [5, 4], alpha: 0.75 });
              q.path(NS.map((m, j) => [X(m), EQ[j].R]), { color: c.ink2, width: 1.2, dash: [1.5, 3.5], alpha: 0.75 });
              q.path(NS.map((m, j) => [X(m), RS[j]]), { color: c.gold, width: 1.4, alpha: 0.9, glow: false });
              const xn = X(n), S = cur();
              q.vline(xn, { color: Theme.a('accent', 0.75), width: 1.2, dash: [3, 3] });
              q.dot(xn, S.L, { color: c.ink2, r: 3, glow: false });
              q.dot(xn, S.R, { color: c.ink2, r: 3, glow: false });
              q.dot(xn, S.X, { color: c.gold, r: 3.6 });
              q.labelPx('左、右（虚线）与随机（金）的和，随 n 变化', q.W - 10, 12, { align: 'right', size: 11, color: c.muted });
            },
          });
          const seg = W.seg([{ label: '左端点', value: 'left' }, { label: '右端点', value: 'right' }, { label: '随机', value: 'rand' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const again = W.btn('重新随机取点', () => { seed++; RS = NS.map(m => sumOf(randParts(m, seed))); mode = 'rand'; seg.value = 'rand'; upd(); }, { small: true, icon: 'refresh' });
          const sl = W.slider({ label: '$n$', min: 1, max: 1000, log: true, value: n, color: 'gold', fmt: v => String(Math.round(v)), onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(seg, again, sl);
          F.setCaption('下图横轴是条数 $n$（对数刻度），蓝线是定积分。');
          const ro = W.readouts(fig);
          const rL = W.readout('左端点的和', { parent: ro });
          const rR = W.readout('右端点的和', { parent: ro });
          const rX = W.readout('随机取点的和', { parent: ro, color: 'gold' });
          const rI = W.readout('定积分', { parent: ro, color: 'blue' });
          function upd() {
            const S = cur();
            rL.set(fx(S.L, 4)); rR.set(fx(S.R, 4)); rX.set(fx(S.X, 4)); rI.set(fx(I, 4));
            if (n >= 100) ctx.award('i2-def');
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：面积可以是负的 ================= */
      {
        id: 'signed', kind: 'lesson', title: '面积可以是负的',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一章的船一直往前开，速度总是正的。可电梯上上下下，地铁进站后还可能倒车：**速度有正有负。**速度曲线跑到横轴下面时，"面积"该怎么算？' });
          U.paras(text, [
            '把电梯向上的速度记为正、向下记为负。右图是一部电梯一分钟里的速度 $\\cf{v(t)}$（示意）。',
            '定积分里的每一项是 $\\cf{v(t_i)}\\,\\cx{\\Delta t}$。电梯往下走时 $v<0$，这一项是负的：它往下走了一段。所以横轴**下方**的面积，自动带上负号。',
          ]);
          W.keybox(text, {
            title: '带符号的面积', tex: '\\int_a^b\\cf{v(t)}\\,\\cx{dt}=\\cv{\\text{净位移}}\\qquad\\int_a^b\\big|\\cf{v(t)}\\big|\\,\\cx{dt}=\\text{总路程}',
            note: '{f|蓝色}的面积算正，{t|朱色}的面积算负。取绝对值 $|v|$，就把下方的面积翻上来，全部算正。',
          });
          U.paras(text, ['拖动朱色的竖线，或者按播放：电梯（{v|紫色}）跟着面积升降，{f|蓝色}的面积让它上升，{t|朱色}的面积让它下降。']);
          W.quiz(text, {
            q: '电梯从 10 楼下到 3 楼，再上到 6 楼，层高 3 米。$\\int v\\,dt$ 与 $\\int|v|\\,dt$ 分别是多少？',
            options: ['$-12$ 米，$30$ 米', '$12$ 米，$30$ 米', '$-12$ 米，$-30$ 米', '$30$ 米，$-12$ 米'], answer: 0,
            explain: '净位移只看起点和终点：从 10 楼到 6 楼，下降 4 层，是 $-12$ 米。总路程每一段都算正：下 7 层、上 3 层，共 10 层，$30$ 米。',
          });
          W.callout(text, { kind: 'note', title: '积分为 0，不等于没有面积', text: '$\\int_0^{2\\pi}\\sin x\\,dx=0$：横轴上下两块一样大，正负抵消了。电梯上 6 层再下 6 层，净位移是 0，可它实实在在跑了 36 米。' });

          const H = 3, T1 = 60;
          const PLANS = {
            a: { label: '1 → 9 → 4 楼', from: 1, trips: [[4, 22, 8], [34, 49, -5]] },
            b: { label: '1 → 7 → 1 楼', from: 1, trips: [[4, 19, 6], [31, 46, -6]] },
            c: { label: '8 → 1 → 5 楼', from: 8, trips: [[3, 19, -7], [31, 44, 4]] },
          };
          /** 每一趟的速度：平滑地加速、匀速、减速 */
          const ramp = u => (u <= 0 || u >= 1 ? 0 : U.smooth(u / 0.28) * U.smooth((1 - u) / 0.28));
          const RC = V2.simpson(ramp, 0, 1, 600);
          let key = PLANS[ctx.state.plan] ? ctx.state.plan : 'a', T = T1, anim = null;
          const v = t => {
            let s = 0;
            for (const [t0, t1, fl] of PLANS[key].trips) if (t > t0 && t < t1) s += fl * H / ((t1 - t0) * RC) * ramp((t - t0) / (t1 - t0));
            return s;
          };
          const vp = t => Math.max(0, v(t)), vn = t => Math.min(0, v(t));
          // 位置与路程：预先积好
          const DT = 0.05, NT = Math.round(T1 / DT);
          let POS = null, DIST = null;
          function tabulate() {
            POS = new Float64Array(NT + 1); DIST = new Float64Array(NT + 1);
            POS[0] = (PLANS[key].from - 1) * H;
            for (let i = 1; i <= NT; i++) {
              const t0 = (i - 1) * DT, a = v(t0), m = v(t0 + DT / 2), b = v(t0 + DT);
              POS[i] = POS[i - 1] + (a + 4 * m + b) / 6 * DT;
              DIST[i] = DIST[i - 1] + (Math.abs(a) + 4 * Math.abs(m) + Math.abs(b)) / 6 * DT;
            }
          }
          const at = (arr, t) => { const u = U.clamp(t / DT, 0, NT), i = Math.min(NT - 1, Math.floor(u)); return arr[i] + (arr[i + 1] - arr[i]) * (u - i); };
          tabulate();
          /** 右边的电梯井：1–10 楼，紫色的轿厢 */
          function shaft(p) {
            const c = C(), x0 = p.X(65), x1 = p.X(72), yb = p.Y(-2.45), yt = p.Y(2.45);
            const Y = s => yb + (yt - yb) * s / (9 * H + 2.2);
            const pos = at(POS, T), hh = Math.max(9, (yb - yt) / 10 * 0.78);
            p.px(g => {
              g.strokeStyle = Theme.a('ink2', 0.42); g.lineWidth = 1;
              g.strokeRect(Math.round(x0) + .5, Math.round(yt) + .5, Math.round(x1 - x0), Math.round(yb - yt));
              g.font = '500 10px ' + Plot.FONTS.NUM; g.fillStyle = c.muted; g.textAlign = 'right'; g.textBaseline = 'middle';
              for (let k = 0; k < 10; k++) {
                const y = Math.round(Y(k * H)) + .5;
                g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + 5, y); g.stroke();
                g.fillText(String(k + 1), x0 - 4, y - hh / 2);
              }
              const cy = Y(pos), mx = (x0 + x1) / 2;
              g.strokeStyle = Theme.a('ink2', 0.4); g.beginPath(); g.moveTo(mx, yt); g.lineTo(mx, cy - hh); g.stroke();
              g.fillStyle = Theme.a('violet', 0.32); g.strokeStyle = c.violet; g.lineWidth = 1.6;
              g.beginPath(); g.rect(x0 + 4, cy - hh, x1 - x0 - 8, hh); g.fill(); g.stroke();
            });
          }

          const F = W.figure(fig, { title: '电梯的速度 $\\cf{v(t)}$', legend: [['blue', '向上'], ['accent', '向下'], ['violet', '电梯']] });
          const p = new Plot(F.body, {
            xmin: -6, xmax: 75, ymin: -2.9, ymax: 2.75, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C();
              axes(p, { x0: -1.5, x1: 63, y0: -2.55, y1: 2.6, xt: [10, 20, 30, 40, 50, 60], yt: [-2, -1, 1, 2], xf: x => x + ' 秒', xl: 't', yl: 'v' });
              p.shade(vp, T, T1, { fill: Theme.a('blue', 0.07) });
              p.shade(vn, T, T1, { fill: Theme.a('accent', 0.07) });
              if (T > 0) { p.shade(vp, 0, T, { fill: Theme.a('blue', 0.34) }); p.shade(vn, 0, T, { fill: Theme.a('accent', 0.32) }); }
              p.fn(v, { color: c.blue, width: 2.4, from: 0, to: T1 });
              for (const [t0, t1, fl] of PLANS[key].trips) {
                if (T < t1) continue;
                const pk = fl * H / ((t1 - t0) * RC);
                p.label((fl > 0 ? '+' : '−') + Math.abs(fl * H) + ' 米', (t0 + t1) / 2, pk * 0.45, { align: 'center', size: 12, mono: true, color: fl > 0 ? c.blue : c.accent, bg: true });
              }
              p.seg(T, -2.5, T, 2.5, { color: c.accent, width: 1.6 });
              p.label('米/秒', 0, 2.6, { dx: 22, dy: 9, base: 'top', size: 11, color: c.muted });
              shaft(p);
            },
          });
          p.handle({ get: () => [T, 0], set: x => { stop(); T = U.clamp(x, 0, T1); upd(); }, color: 'accent' });
          const seg = W.seg(Object.keys(PLANS).map(k => ({ label: PLANS[k].label, value: k })), {
            value: key, onChange: k => { stop(); key = k; ctx.state.plan = k; ctx.save(); tabulate(); T = T1; upd(); },
          });
          const play = W.playBtn(on => {
            if (!on) { stop(); return; }
            if (T >= T1 - 1e-6) T = 0;
            anim = U.loop(dt => {
              T = Math.min(T1, T + dt * 7);
              upd();
              if (T >= T1) { anim = null; play.playing = false; return false; }
            });
          }, { small: true });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          F.controls.append(seg, play);
          F.setCaption('蓝色面积：往上走的米数；朱色面积：往下走的米数。速度的单位是米/秒，乘上秒，面积的单位就是米。');
          const ro = W.readouts(fig);
          const rt = W.readout('时刻 $t$', { parent: ro });
          const rn = W.readout('净位移 $\\int_0^t v\\,dt$', { parent: ro, color: 'violet', big: true });
          const rd = W.readout('总路程 $\\int_0^t|v|\\,dt$', { parent: ro });
          const rf = W.readout('所在楼层', { parent: ro });
          function upd() {
            const pos = at(POS, T), net = pos - POS[0], fl = 1 + pos / H;
            rt.set(fx(T, 1) + ' 秒');
            rn.set(U.fmt(net, 1) + ' 米');
            rd.set(U.fmt(at(DIST, T), 1) + ' 米');
            rf.set(Math.abs(fl - Math.round(fl)) < 0.03 ? Math.round(fl) + ' 楼' : fx(fl, 1) + ' 楼');
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：积分的几条性质 ================= */
      {
        id: 'props', kind: 'lesson', title: '积分的几条性质',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '每算一个积分都从矩形和的极限算起，太累了。要是积分也像加法、乘法那样有规律可循，就能把复杂的积分**拆**成简单的；有时不用算，就知道答案的正负与大小。' });
          U.paras(text, ['下面几条性质，全是从矩形和"继承"来的：对每一个矩形和都成立，取了极限，对积分也成立。']);
          W.keybox(text, { title: '可加性', tex: '\\int_{\\cx{a}}^{\\cx{b}}\\cf{f}+\\int_{\\cx{b}}^{\\cx{c}}\\cf{f}=\\int_{\\cx{a}}^{\\cx{c}}\\cf{f}', note: '在 $\\cx{b}$ 处切一刀，两块面积加起来就是整块。' });
          U.paras(text, [
            '**倒着积**：约定 $\\int_b^a f=-\\int_a^b f$。从右往左走，每个 $\\cx{\\Delta x}$ 都是负的，和也就变了号。有了这条约定，$b$ 跑到 $c$ 右边，可加性照样成立：把右图的 $b$ 拖过 $c$ 试试，多出来的那一段一正一负，正好抵消。',
            '**线性**：$\\int_a^b k\\,f=k\\int_a^b f$，$\\int_a^b(f+g)=\\int_a^b f+\\int_a^b g$。每个矩形的高都乘 $k$，和也乘 $k$。',
            '**比较**：如果处处 $f\\le g$，那么 $\\int_a^b f\\le\\int_a^b g$。特别地，$f$ 夹在它的最小值 $m$ 与最大值 $M$ 之间，所以 $$m(b-a)\\le\\int_a^b f\\le M(b-a).$$',
          ]);
          W.quiz(text, {
            q: '已知 $\\int_0^2 f=3$，$\\int_2^5 f=-1$。那么 $\\int_5^0 2f(x)\\,dx=$？',
            options: ['$-4$', '$4$', '$-8$', '$2$'], answer: 0,
            explain: '可加：$\\int_0^5 f=3+(-1)=2$；线性：$\\int_0^5 2f=4$；倒着积：变号，得 $-4$。',
          });

          const f = x => 1.05 + 0.55 * Math.sin(1.2 * x + 0.3) + 0.25 * Math.cos(2.9 * x);
          const g = x => f(x) + 0.5 + 0.3 * Math.sin(0.9 * x + 1);
          const S = (fn, u, w) => V2.simpson(fn, u, w, 400);
          let mode = 'add', a = 0.8, b = 3.1, c = 5.3, k = 1.6;
          const VIEW = { add: [-0.4, 6.4, -0.42, 2.7], lin: [-0.4, 6.4, -2.2, 3.9], cmp: [-0.4, 6.4, -0.42, 3.15] };
          const TITLE = { add: '可加性：$\\int_a^b+\\int_b^c=\\int_a^c$', lin: '线性：$\\int_a^b kf=k\\int_a^b f$', cmp: '比较：$f\\le g\\Rightarrow\\int_a^b f\\le\\int_a^b g$' };
          const CAP = {
            add: '拖动金色的 $a$、$b$、$c$。深蓝是 $\\int_a^b$，浅蓝是 $\\int_b^c$；把 $b$ 拖过 $c$，那一段变成朱色：倒着积，算负。',
            lin: '虚线是 $f$，蓝线是 $k\\cdot f$。$k<0$ 时整条曲线翻到横轴下面，积分变号。',
            cmp: '灰线 $g$ 处处高于蓝线 $f$。金色虚线框：以最小值 $m$、最大值 $M$ 为高的两个长方形。',
          };
          const mm = (u, w) => { let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 200; i++) { const y = f(u + (w - u) * i / 200); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };

          const F = W.figure(fig, { title: TITLE.add, legend: [['blue', '$f$ · 面积'], ['gold', '$a,b,c$'], ['accent', '倒着积']] });
          const p = new Plot(F.body, {
            xmin: VIEW.add[0], xmax: VIEW.add[1], ymin: VIEW.add[2], ymax: VIEW.add[3], height: 290, xfmt: () => '',
            draw(p) {
              const c0 = C();
              if (mode === 'add') {
                p.shade(f, Math.min(a, b), Math.max(a, b), { fill: a <= b ? Theme.a('blue', 0.32) : Theme.a('accent', 0.3) });
                p.shade(f, Math.min(b, c), Math.max(b, c), { fill: b <= c ? Theme.a('blue', 0.14) : Theme.a('accent', 0.3) });
                p.fn(f, { color: c0.blue, width: 2.4 });
                [a, b, c].forEach(x => p.seg(x, 0, x, f(x), { color: Theme.a('gold', 0.7), width: 1.2, dash: [3, 3] }));
                p.arrow(a, -0.14, b, -0.14, { color: a <= b ? c0.gold : c0.accent, width: 1.4, head: 7, alpha: Math.abs(p.sx(b - a)) > 12 ? 0.9 : 0 });
                p.arrow(b, -0.3, c, -0.3, { color: b <= c ? c0.gold : c0.accent, width: 1.4, head: 7, alpha: Math.abs(p.sx(c - b)) > 12 ? 0.9 : 0 });
              } else if (mode === 'lin') {
                const kf = x => k * f(x);
                p.fn(f, { color: c0.ink2, width: 1.4, dash: [5, 4], alpha: 0.7 });
                p.shade(x => Math.max(0, kf(x)), a, b, { fill: Theme.a('blue', 0.32) });
                p.shade(x => Math.min(0, kf(x)), a, b, { fill: Theme.a('accent', 0.3) });
                p.fn(kf, { color: c0.blue, width: 2.4 });
                [a, b].forEach(x => p.seg(x, 0, x, kf(x), { color: Theme.a('gold', 0.7), width: 1.2, dash: [3, 3] }));
                p.label('f', 6.1, f(6.1), { dx: 4, dy: -12, math: true, size: 14, color: c0.ink2 });
                p.label('k·f', 6.1, kf(6.1), { dx: -2, dy: k >= 0 ? -14 : 14, align: 'right', math: true, size: 14, color: c0.blue });
              } else {
                p.shade(g, a, b, { g: f, fill: Theme.a('ink2', 0.14) });
                p.shade(f, a, b, { fill: Theme.a('blue', 0.32) });
                p.fn(g, { color: c0.ink2, width: 1.8 });
                p.fn(f, { color: c0.blue, width: 2.4 });
                const [m, M] = mm(a, b);
                p.rect(a, 0, b - a, m, { color: c0.gold, dash: [5, 4], width: 1.3, glow: false });
                p.rect(a, 0, b - a, M, { color: c0.gold, dash: [2, 4], width: 1.3, glow: false });
                p.label('m', a, m, { dx: -6, align: 'right', math: true, size: 14, color: c0.gold });
                p.label('M', a, M, { dx: -6, align: 'right', math: true, size: 14, color: c0.gold });
                p.label('g', 6.1, g(6.1), { dx: 4, dy: -12, math: true, size: 14, color: c0.ink2 });
                p.label('f', 6.1, f(6.1), { dx: 4, dy: 12, math: true, size: 14, color: c0.blue });
              }
            },
          });
          const done = () => { if (mode === 'add') ctx.award('i2-add'); };
          p.handle({ get: () => [a, 0], set: x => { a = U.clamp(x, 0, 6); if (mode !== 'add') a = Math.min(a, b - 0.15); upd(); }, color: 'gold', label: 'a', ldx: 9, onEnd: done });
          p.handle({ get: () => [b, 0], set: x => { b = U.clamp(x, 0, 6); if (mode !== 'add') b = Math.max(b, a + 0.15); upd(); }, color: 'gold', label: 'b', ldx: 9, onEnd: done });
          p.handle({ get: () => [c, 0], set: x => { c = U.clamp(x, 0, 6); upd(); }, color: 'gold', label: 'c', ldx: 9, onEnd: done, hidden: () => mode !== 'add' });
          const sk = W.slider({ label: '$k$', min: -1, max: 2, step: 0.05, value: k, onInput: v => { k = v; upd(); } });
          const seg = W.seg([{ label: '可加性', value: 'add' }, { label: '线性', value: 'lin' }, { label: '比较', value: 'cmp' }], {
            value: mode, onChange: v => {
              mode = v;
              if (mode !== 'add' && a > b) { const t = a; a = b; b = t; }
              if (mode !== 'add' && b - a < 0.15) b = Math.min(6, a + 0.15);
              p.setView(...VIEW[mode]);
              upd();
            },
          });
          F.controls.append(seg, sk);
          const roA = W.readouts(fig);
          const rab = W.readout('$\\int_a^b f$', { parent: roA });
          const rbc = W.readout('$\\int_b^c f$', { parent: roA });
          const rsum = W.readout('两者相加', { parent: roA, color: 'blue' });
          const rac = W.readout('$\\int_a^c f$', { parent: roA, color: 'blue' });
          const roL = W.readouts(fig);
          const rf = W.readout('$\\int_a^b f$', { parent: roL });
          const rk = W.readout('$k$', { parent: roL });
          const rkf = W.readout('$\\int_a^b kf$', { parent: roL, color: 'blue' });
          const rkI = W.readout('$k\\int_a^b f$', { parent: roL, color: 'blue' });
          const roC = W.readouts(fig);
          const rcm = W.readout('$m(b-a)$', { parent: roC });
          const rcf = W.readout('$\\int_a^b f$', { parent: roC, color: 'blue' });
          const rcg = W.readout('$\\int_a^b g$', { parent: roC });
          const rcM = W.readout('$M(b-a)$', { parent: roC });
          const sgn = (r, v) => { r.classList.toggle('c-accent', v < -1e-9); r.set(fx(v, 3)); };
          function upd() {
            roA.style.display = mode === 'add' ? '' : 'none';
            roL.style.display = mode === 'lin' ? '' : 'none';
            roC.style.display = mode === 'cmp' ? '' : 'none';
            sk.style.display = mode === 'lin' ? '' : 'none';
            F.head.querySelector('.fig-title').innerHTML = U.md(TITLE[mode]);
            F.setCaption(CAP[mode]);
            if (mode === 'add') {
              const ab = S(f, a, b), bc = S(f, b, c);
              sgn(rab, ab); sgn(rbc, bc); rsum.set(fx(ab + bc, 3)); rac.set(fx(S(f, a, c), 3));
            } else if (mode === 'lin') {
              const I = S(f, a, b);
              rf.set(fx(I, 3)); rk.set(fx(k, 2)); rkf.set(fx(S(x => k * f(x), a, b), 3)); rkI.set(fx(k * I, 3));
            } else {
              const [m, M] = mm(a, b);
              rcm.set(fx(m * (b - a), 3)); rcf.set(fx(S(f, a, b), 3)); rcg.set(fx(S(g, a, b), 3)); rcM.set(fx(M * (b - a), 3));
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：平均高度 ================= */
      {
        id: 'average', kind: 'lesson', title: '平均高度',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '天气预报说"今天平均气温 15 度"。可气温一天里时时在变：几个数可以加起来再除以个数，**无穷多个时刻的气温，怎么求平均？**' });
          U.paras(text, [
            '长期以来，我国气象站用北京时间 2 时、8 时、14 时、20 时四次定时观测的平均，作为一天的平均气温。右图是某地一天的气温（示意，下午下过一阵雷雨），四个{x|金点}就是这四次观测。',
            '有了自动气象站的连续记录，可以每小时取一次、每分钟取一次……取得越密越准。把 $[a,b]$ 等分成 $n$ 段、每段取一个值，平均值是',
            '$$\\frac{f(x_1)+\\cdots+f(x_n)}{n}=\\frac{1}{b-a}\\sum_{i=1}^{n}\\cf{f(x_i)}\\,\\cx{\\Delta x},$$',
            '因为 $\\cx{\\Delta x}=\\frac{b-a}{n}$。右边正是矩形和！$n\\to\\infty$，它就变成积分：',
          ]);
          W.keybox(text, { title: '平均值', tex: '\\bar f=\\frac{1}{b-a}\\int_a^b\\cf{f(x)}\\,\\cx{dx}', note: '几何上：以 $\\bar f$ 为高、$[a,b]$ 为底的长方形，面积恰好等于曲线下的面积。' });
          U.paras(text, ['拖动右图的水平线，让线上方{f|多出的面积}与下方{t|缺少的面积}一样多。那时，线的高度就是平均气温。']);
          W.callout(text, { kind: 'key', title: '积分中值定理', text: '连续变化的气温，总有某个时刻 $\\xi$ 恰好等于全天的平均：$f(\\xi)=\\bar f$。曲线从平均线下面走到上面，中间一定穿过它。' });
          W.numInput(text, { label: '$f(x)=x^2$ 在 $[0,1]$ 上的平均高度是', answer: 1 / 3, tol: 0.002, okText: '✓ 正确：$\\int_0^1x^2dx=\\frac13$，再除以区间长度 $1$。'.replace(/\$([^$]+)\$/g, (_, m) => U.tex(m)) });
          L.p(text, '（提示：上一章算过 $\\int_0^1x^2\\,dx=\\frac13$。）', 'small muted');

          /* 某地一天的气温（示意）：凌晨最低、午后最高，下午一阵雷雨让气温掉了两度多 */
          const Tday = t => {
            let u;
            if (t >= 5.5 && t <= 14.5) u = (1 - Math.cos(Math.PI * (t - 5.5) / 9)) / 2;
            else { const w = ((t < 5.5 ? t + 24 : t) - 14.5) / 15; u = Math.pow((1 + Math.cos(Math.PI * w)) / 2, 1.4); }
            return 10 + 12 * u - 2.4 * Math.exp(-(((t - 16.8) / 1.0) ** 2));
          };
          const MEAN = V2.simpson(Tday, 0, 24, 2400) / 24;
          const OBS = [2, 8, 14, 20], OBSM = OBS.reduce((s, t) => s + Tday(t), 0) / 4;
          // 曲线与平均线的交点 ξ
          const XI = [];
          for (let i = 0; i < 2400; i++) {
            const t0 = i / 100, t1 = t0 + 0.01, d0 = Tday(t0) - MEAN, d1 = Tday(t1) - MEAN;
            if (d0 * d1 < 0) XI.push(t0 + 0.01 * d0 / (d0 - d1));
          }
          let h = ctx.state.found ? MEAN : 18.5, found = !!ctx.state.found;

          const F = W.figure(fig, { title: '一天的气温（示意）', legend: [['blue', '气温 $T(t)$'], ['accent', '缺少的面积'], ['gold', '四次观测']] });
          const p = new Plot(F.body, {
            xmin: -1.4, xmax: 25.8, ymin: 5.5, ymax: 25, height: 290, xstep: 4, ystep: 5, ylabel: '', xlabel: '',
            xfmt: x => (x >= 0 && x <= 24 ? x + ' 时' : ''), yfmt: y => y + '°',
            draw(p) {
              const c = C();
              p.shade(t => Math.max(Tday(t), h), 0, 24, { g: () => h, fill: Theme.a('blue', 0.36) });
              p.shade(t => Math.min(Tday(t), h), 0, 24, { g: () => h, fill: Theme.a('accent', 0.3) });
              p.fn(Tday, { color: c.blue, width: 2.4, from: 0, to: 24 });
              OBS.forEach(t => { p.seg(t, p.v.ymin, t, Tday(t), { color: Theme.a('gold', 0.45), width: 1, dash: [2, 3] }); p.dot(t, Tday(t), { color: c.gold, r: 3.6 }); });
              p.seg(0, h, 24.9, h, { color: found ? c.ink : c.ink2, width: found ? 2.2 : 1.6 });
              if (found) {
                XI.forEach(x => { p.dot(x, MEAN, { color: c.ink, r: 4 }); p.label('ξ', x, MEAN, { dy: -15, align: 'center', math: true, size: 15, color: c.ink }); });
                p.label('平均气温', 12, MEAN, { dy: 15, align: 'center', size: 12, color: c.ink, bg: true });
              }
              p.labelPx('℃', 34, 12, { size: 11, color: c.muted });
            },
          });
          let told = found;
          p.handle({
            get: () => [24.9, h],
            set: (x, y) => {
              h = U.clamp(y, 8, 23.5);
              if (Math.abs(h - MEAN) < 0.12) { h = MEAN; if (!found) { found = true; ctx.state.found = true; ctx.save(); ctx.award('i2-avg'); } }
              upd();
            },
            onEnd: () => { if (found && !told) { told = true; tell(); } },
            color: 'ink',
          });
          F.setCaption('拖动水平线右端的圆点。蓝色：气温高出这条线的部分；朱色：低于这条线的部分。');
          const ro = W.readouts(fig);
          const rh = W.readout('线的高度', { parent: ro });
          const rd = W.readout('多出 − 缺少', { parent: ro, color: 'accent' });
          const r4 = W.readout('四次观测的平均', { parent: ro, color: 'gold' });
          const rm = W.readout('积分平均 $\\bar T$', { parent: ro, color: 'blue', big: true });
          function upd() {
            const d = 24 * (MEAN - h);
            rh.set(fx(h, 2) + ' ℃');
            rd.set((d > 0.005 ? '+' : '') + U.fmt(Math.abs(d) < 0.005 ? 0 : d, 2) + ' ℃·时');
            r4.set(fx(OBSM, 2) + ' ℃');
            rm.set(found ? fx(MEAN, 2) + ' ℃' : '?');
            p.request();
          }
          function tell() {
            const box = el('div');
            W.callout(box, {
              kind: 'good', title: '找到了',
              text: '多出的和缺少的一样多：这条线的高度 ' + fx(MEAN, 2) + ' ℃ 就是全天的积分平均。四次观测的平均是 ' + fx(OBSM, 2) + ' ℃，差了 ' + fx(Math.abs(OBSM - MEAN), 2) + ' ℃：它们没赶上下午那阵雷雨。曲线与平均线相交的两个时刻，就是中值定理说的 $\\xi$。',
            });
            const els = Array.from(box.children);
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          upd();
        },
      },

      /* ================= 6 应用：一场雨下了多少 ================= */
      {
        id: 'rain', kind: 'world', tag: '气象', title: '一场雨下了多少',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到这一章开头的问题。雨下得急，量筒里的水面涨得快；雨小了，涨得慢。',
            '**降雨强度**说的是"此刻雨下得多急"，单位是毫米/小时。它乘上一小段时间，就是这段时间里的雨量。所以一整天的雨量，是强度曲线下的面积：',
          ]);
          W.keybox(text, { title: '雨量', tex: '\\text{雨量}=\\int_0^{24}\\cf{r(t)}\\,\\cx{dt}', note: '$r(t)$ 的单位是毫米/小时，$dt$ 的单位是小时，乘出来是毫米。' });
          U.paras(text, [
            '右图是一场雨的强度曲线（示意）。每隔一段时间记一次强度，再把每一段当成"强度不变"，加起来——又是矩形和。',
            '每小时记一次，最猛的那阵雨几乎漏掉了；每 10 分钟记一次，矩形和与曲线下的面积已经分不出来。按播放，看量筒里的水一点点涨上来。',
          ]);
          W.callout(text, { kind: 'world', title: '降水等级', text: '按国家标准《降水量等级》（GB/T 28592—2012），24 小时降水量 10–24.9 毫米为中雨，25–49.9 毫米为大雨，50–99.9 毫米为暴雨，100–249.9 毫米为大暴雨，250 毫米以上为特大暴雨。把"雨势"调大，看这场雨什么时候成了暴雨。' });
          W.callout(text, { kind: 'note', title: '天气雷达', text: '天气雷达每隔几分钟扫描一次，估出的也是各处的降雨强度。雷达估算的累计雨量，就是把每次扫描的强度乘上间隔、再加起来。' });

          const CELLS = [[5.2, 0.7, 1.2], [13.6, 0.35, 7], [14.55, 0.28, 24], [15.3, 0.4, 11], [16.8, 0.9, 3.2], [19.5, 0.6, 1.4]];
          const raw = t => { let s = 0; for (const [m, w, a] of CELLS) s += a * Math.exp(-(((t - m) / w) ** 2)); return s; };
          const K = 38 / V2.simpson(raw, 0, 24, 4800);                 // 雨势为 1 时，全天正好 38 毫米
          const DT = 0.01, NT = 2400, CUM = new Float64Array(NT + 1);
          for (let i = 1; i <= NT; i++) { const t0 = (i - 1) * DT; CUM[i] = CUM[i - 1] + (raw(t0) + 4 * raw(t0 + DT / 2) + raw(t0 + DT)) / 6 * DT * K; }
          let scale = 1, step = 10, T = 24, anim = null, clock = 0;
          const r = t => K * scale * raw(t);
          const cumAt = t => { const u = U.clamp(t / DT, 0, NT), i = Math.min(NT - 1, Math.floor(u)); return scale * (CUM[i] + (CUM[i + 1] - CUM[i]) * (u - i)); };
          const grade = mm => (mm < 0.1 ? '微量' : mm < 10 ? '小雨' : mm < 25 ? '中雨' : mm < 50 ? '大雨' : mm < 100 ? '暴雨' : mm < 250 ? '大暴雨' : '特大暴雨');
          const rectSum = () => { const d = step / 60; let s = 0; for (let i = 0; i < Math.round(24 / d); i++) s += r(i * d) * d; return s; };
          const GX0 = 26.6, GX1 = 28.8, GMM = 60, GTOP = 28;        // 量筒：0–60 毫米画在 y = 0..28
          const gy = mm => mm / GMM * GTOP;

          const F = W.figure(fig, { title: '降雨强度 $\\cf{r(t)}$（毫米/小时）', legend: [['blue', '强度'], ['gold', '记录间隔'], ['violet', '量筒']] });
          const p = new Plot(F.body, {
            xmin: -1.6, xmax: 32.2, ymin: -5.5, ymax: 46, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), d = step / 60, n = Math.round(24 / d), edge = n <= 48;
              axes(p, { x0: -0.6, x1: 25.4, y0: -2, y1: 44, xt: [4, 8, 12, 16, 20, 24], yt: [10, 20, 30, 40], xf: x => x + ' 时', xl: 't' });
              for (let i = 0; i < n; i++) {
                const t0 = i * d, past = t0 < T;
                p.rect(t0, 0, d, r(t0), { fill: c.blue, fillAlpha: past ? 0.2 : 0.06, color: c.gold, stroke: edge && past, width: 1, alpha: 0.8, glow: false });
              }
              p.fn(r, { color: c.blue, width: 2.2, from: 0, to: 24, res: 1 });
              p.seg(T, -1, T, 44, { color: c.accent, width: 1.5 });
              // 量筒
              const X0 = p.X(GX0), X1 = p.X(GX1), Yb = p.Y(0), Yt = p.Y(gy(GMM)), acc = cumAt(T), Yw = p.Y(gy(Math.min(acc, GMM)));
              p.px(g => {
                g.fillStyle = Theme.a('violet', 0.3); g.fillRect(X0, Yw, X1 - X0, Yb - Yw);
                g.strokeStyle = c.violet; g.lineWidth = 2; g.beginPath(); g.moveTo(X0, Yw); g.lineTo(X1, Yw); g.stroke();
                g.strokeStyle = Theme.a('ink2', 0.55); g.lineWidth = 1.2;
                g.beginPath(); g.moveTo(X0, Yt); g.lineTo(X0, Yb); g.lineTo(X1, Yb); g.lineTo(X1, Yt); g.stroke();
                g.font = '500 10.5px ' + Plot.FONTS.SANS; g.textBaseline = 'middle'; g.textAlign = 'left';
                [[10, '中雨'], [25, '大雨'], [50, '暴雨']].forEach(([mm, s]) => {
                  const y = Math.round(p.Y(gy(mm))) + .5;
                  g.strokeStyle = Theme.a('ink2', 0.5); g.beginPath(); g.moveTo(X1 - 6, y); g.lineTo(X1, y); g.stroke();
                  g.fillStyle = mm <= acc ? c.violet : c.muted; g.fillText(mm + ' ' + s, X1 + 5, y);
                });
                // 落进量筒的雨滴：雨下得越急，雨滴越密
                const dens = U.clamp(r(T) / 30, 0, 1), top = 6, bot = Yt - 4;
                if (dens > 0.01 && bot > top + 20) {
                  g.strokeStyle = Theme.a('blue', 0.6); g.lineWidth = 1.2; g.beginPath();
                  for (let i = 0; i < 46; i++) {
                    if (hash2(i, 3) > dens) continue;
                    const u = (hash2(i, 5) + clock * (1.1 + 0.5 * hash2(i, 7))) % 1, x = X0 + 2 + hash2(i, 11) * (X1 - X0 - 4), y = top + u * (bot - top);
                    g.moveTo(x, y); g.lineTo(x - 1.5, y + 7);
                  }
                  g.stroke();
                }
              });
              p.label(fx(acc, 1) + ' 毫米', (GX0 + GX1) / 2, gy(Math.min(acc, GMM)), { dy: -11, align: 'center', size: 11, mono: true, color: c.violet, bg: true });
            },
          });
          U.loop((dt, tt) => {
            clock = tt;
            if (anim) { T = Math.min(24, T + dt * 2); if (T >= 24) { anim = false; play.playing = false; } upd(); }
            else if (r(T) / 30 > 0.01) p.request();
          });
          p.handle({ get: () => [T, 0], set: x => { stop(); T = U.clamp(x, 0, 24); upd(); }, color: 'accent' });
          const seg = W.seg([{ label: '每 1 小时', value: 60 }, { label: '每 30 分钟', value: 30 }, { label: '每 10 分钟', value: 10 }], { value: step, onChange: v => { step = v; upd(); } });
          const ss = W.slider({ label: '雨势', min: 0.5, max: 1.5, step: 0.01, value: scale, fmt: v => '×' + fx(v, 2), onInput: v => { scale = v; upd(); } });
          const play = W.playBtn(on => { if (on) { if (T >= 24 - 1e-6) T = 0; anim = true; } else stop(); }, { small: true });
          function stop() { anim = false; play.playing = false; }
          F.controls.append(seg, play, ss);
          F.setCaption('金色边的矩形：每隔一段时间记一次强度，当作这一段里不变。右边的量筒接住的，是真实的雨量。');
          const ro = W.readouts(fig);
          const rE = W.readout('矩形和（全天）', { parent: ro });
          const rX = W.readout('曲线下的面积（全天）', { parent: ro, color: 'blue', big: true });
          const rG = W.readout('等级', { parent: ro });
          const rC = W.readout('量筒里（0 时到 $t$）', { parent: ro, color: 'violet' });
          function upd() {
            const tot = 38 * scale;
            rE.set(fx(rectSum(), 1) + ' 毫米');
            rX.set(fx(tot, 1) + ' 毫米');
            rG.set(grade(tot));
            rC.set(fx(cumAt(T), 1) + ' 毫米');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 趣题：面积就是概率 ================= */
      {
        id: 'probability', kind: 'puzzle', title: '面积就是概率',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么需要概率密度', text: '钉板上的小球落进哪一格，事先说不准；说不准的事也有规律：**落在某一段里的可能性有多大？**可对连续变化的量（比如随机取一个 0 到 1 之间的数），"恰好等于 0.5"的概率是 0。要谈概率，只能谈"落在一段里"。' });
          U.paras(text, [
            '最简单的情形：在 $[0,1]$ 里**均匀**地随机取一个数。它落在 $[a,b]$ 里的概率，就是这一段的长度 $b-a$。',
            '换个看法：在 $[0,1]$ 上方立一块高为 $1$ 的"平顶"，概率就是 $[a,b]$ 上方那一块的**面积**。这块"平顶"叫作**概率密度**。',
          ]);
          W.quiz(text, {
            q: '随机取**两个** $[0,1]$ 里的数，把它们加起来。和落在 $0.5$ 到 $1.5$ 之间的概率是多少？',
            options: ['$50\\%$', '$75\\%$', '约 $66.7\\%$', '$100\\%$'], answer: 1,
            explain: '和的密度是一个三角形（右图已切到"两数之和"）：两头的小三角各占 $\\frac12\\times\\frac12\\times\\frac12=\\frac18$，中间是 $1-\\frac18-\\frac18=\\frac34$。抽样的结果也在 $75\\%$ 附近。',
            wrongExplain: '是 $75\\%$。和的密度是一个三角形（右图已切到"两数之和"）：两头的小三角各占 $\\frac18$，中间是 $1-\\frac18-\\frac18=\\frac34$。',
            onResult: () => { setMode('tri'); a = 0.5; b = 1.5; sample(2000); ctx.award('i2-prob'); upd(); },
          });
          W.keybox(text, { title: '面积即概率', tex: 'P(\\cx{a}\\le X\\le\\cx{b})=\\int_{\\cx{a}}^{\\cx{b}}\\cf{p(x)}\\,\\cx{dx}', note: '密度 $p(x)\\ge0$，曲线下的总面积是 $1$：总会有一个结果。' });
          U.paras(text, ['右图还能"撒点"：在虚线长方形里随机撒点，落在曲线下的比例 × 长方形的面积 ≈ 曲线下的面积。反过来，面积也能靠"碰运气"来估计，第八章还会见到它。']);
          W.callout(text, { kind: 'key', title: '终极问题', text: '切到"钟形"：每次抛 100 枚硬币，记下正面的个数，柱子贴着一条钟形曲线。"正面在 40 到 60 个之间"的概率，就是钟形曲线下 $a$ 到 $b$ 的**面积**，一个定积分。抽样告诉你它大约是 96%；它的准确值怎样算出来，正是这一卷剩下的路。' });

          const MODES = {
            uni: { label: '均匀', p: x => (x >= 0 && x <= 1 ? 1 : 0), cdf: x => U.clamp(x, 0, 1), v: [-0.3, 1.3, -0.15, 1.3], ab: [0.2, 0.7], lim: [-0.2, 1.2], H: 1.1, bin: 0.05, lo: 0, nb: 20 },
            tri: { label: '两数之和', p: x => (x <= 0 || x >= 2 ? 0 : x < 1 ? x : 2 - x), cdf: x => (x <= 0 ? 0 : x <= 1 ? x * x / 2 : x < 2 ? 1 - (2 - x) * (2 - x) / 2 : 1), v: [-0.3, 2.3, -0.15, 1.3], ab: [0.5, 1.5], lim: [-0.2, 2.2], H: 1.1, bin: 0.05, lo: 0, nb: 40 },
            bell: { label: '钟形（100 枚硬币）', p: V2.phi, cdf: null, v: [-3.8, 3.8, -0.065, 0.5], ab: [-2.1, 2.1], lim: [-3.5, 3.5], H: 0.44 },
          };
          let mode = 'uni', a = 0.2, b = 0.7;
          const data = { uni: { xs: [] }, tri: { xs: [] }, bell: { cnt: new Array(101).fill(0), n: 0 } };
          let darts = [];
          const M = () => MODES[mode];
          const snapZ = z => Math.round((z - 0.1) / 0.2) * 0.2 + 0.1;        // 钟形：a、b 落在两个整数正面数的正中间
          const heads = z => Math.round(50 + 5 * z);
          const N = () => (mode === 'bell' ? data.bell.n : data[mode].xs.length);
          function sample(k) {
            if (mode === 'bell') {
              const d = data.bell;
              for (let i = 0; i < k; i++) { let h = 0; for (let j = 0; j < 100; j++) if (Math.random() < 0.5) h++; d.cnt[h]++; }
              d.n += k;
            } else {
              const xs = data[mode].xs;
              for (let i = 0; i < k; i++) xs.push(mode === 'uni' ? Math.random() : Math.random() + Math.random());
            }
          }
          function freq() {
            if (!N()) return null;
            if (mode === 'bell') { let s = 0; for (let h = heads(a + 0.1); h <= heads(b - 0.1); h++) s += data.bell.cnt[h]; return s / data.bell.n; }
            let s = 0; for (const x of data[mode].xs) if (x >= a && x <= b) s++;
            return s / data[mode].xs.length;
          }
          function throwDarts(k) {
            const H = M().H;
            for (let i = 0; i < k; i++) { const x = a + Math.random() * (b - a), y = Math.random() * H; darts.push([x, y, y <= M().p(x)]); }
          }
          function setMode(m) {
            if (mode === m) return;
            mode = m; seg.value = m;
            [a, b] = M().ab; darts = [];
            p.setView(...M().v);
          }

          const F = W.figure(fig, { title: '概率 = 面积', legend: [['blue', '密度 · 概率'], ['gold', '$a$、$b$']] });
          const p = new Plot(F.body, {
            xmin: MODES.uni.v[0], xmax: MODES.uni.v[1], ymin: MODES.uni.v[2], ymax: MODES.uni.v[3], height: 290, ylabel: '',
            draw(p) {
              const c = C(), m = M(), n = N();
              if (n) {
                p.px(g => {
                  g.fillStyle = Theme.a('ink2', 0.2);
                  const bar = (x0, x1, hgt) => { const X0 = p.X(x0), X1 = p.X(x1), Y = p.Y(hgt), Y0 = p.Y(0); g.fillRect(X0 + 0.5, Y, Math.max(1, X1 - X0 - 1), Y0 - Y); };
                  if (mode === 'bell') { for (let h = 30; h <= 70; h++) { const z = (h - 50) / 5; bar(z - 0.1, z + 0.1, data.bell.cnt[h] / (n * 0.2)); } }
                  else {
                    const cnt = new Array(m.nb).fill(0);
                    for (const x of data[mode].xs) cnt[Math.min(m.nb - 1, Math.floor((x - m.lo) / m.bin))]++;
                    cnt.forEach((k, i) => bar(m.lo + i * m.bin, m.lo + (i + 1) * m.bin, k / (n * m.bin)));
                  }
                });
              }
              p.shade(m.p, a, b, { fill: Theme.a('blue', 0.36) });
              p.fn(m.p, { color: c.blue, width: 2.4, res: 1 });
              [a, b].forEach(x => p.seg(x, 0, x, m.p(x), { color: Theme.a('gold', 0.75), width: 1.2, dash: [3, 3] }));
              if (darts.length) {
                p.rect(a, 0, b - a, m.H, { color: c.ink2, dash: [4, 4], width: 1, alpha: 0.8, glow: false });
                p.px(g => {
                  for (const [x, y, u] of darts) { g.fillStyle = u ? c.blue : Theme.a('ink2', 0.55); g.fillRect(p.X(x) - 1.2, p.Y(y) - 1.2, 2.4, 2.4); }
                });
              }
            },
          });
          const hset = which => (x) => {
            const lim = M().lim, gap = mode === 'bell' ? 0.2 : 0.02;
            let v = U.clamp(x, lim[0], lim[1]);
            if (mode === 'bell') v = snapZ(v);
            if (which === 'a') a = Math.min(v, b - gap); else b = Math.max(v, a + gap);
            darts = []; upd();
          };
          p.handle({ get: () => [a, 0], set: hset('a'), color: 'gold', label: 'a', ldx: -18 });
          p.handle({ get: () => [b, 0], set: hset('b'), color: 'gold', label: 'b' });
          const seg = W.seg(Object.keys(MODES).map(k => ({ label: MODES[k].label, value: k })), { value: mode, onChange: v => { mode = '';  setMode(v); upd(); } });
          const bS = W.btn('抽样 ×1000', () => { sample(1000); upd(); }, { small: true, icon: 'playbtn' });
          const bD = W.btn('撒点 ×300', () => { throwDarts(300); upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(seg, bS, bD);
          const ro = W.readouts(fig);
          const rP = W.readout('面积 $P(a\\le X\\le b)$', { parent: ro, color: 'blue', big: true });
          const rS = W.readout('抽样频率', { parent: ro });
          const rD = W.readout('撒点估计', { parent: ro });
          function upd() {
            const m = M(), fr = freq(), n = N();
            rP.set(mode === 'bell' ? '?' : fx(m.cdf(b) - m.cdf(a), 4));
            rS.setLabel('抽样频率' + (n ? ' · ' + n + ' 次' : ''));
            rS.set(fr == null ? '—' : fx(fr, 4));
            const under = darts.filter(d => d[2]).length;
            rD.setLabel('撒点估计' + (darts.length ? ' · ' + darts.length + ' 点' : ''));
            rD.set(darts.length ? fx(under / darts.length * (b - a) * m.H, 4) : '—');
            F.setCaption(mode === 'uni' ? '平顶密度 $p(x)=1$。拖动金色的 $a$、$b$：概率就是蓝色那一块的面积，也就是长度 $b-a$。'
              : mode === 'tri' ? '两个随机数之和：三角形密度。灰色柱子是抽样的结果，柱子的面积是落进那一格的比例。'
                : '每次抛 100 枚硬币，记正面数 $k$，横轴是 $(k-50)/5$。现在 $a$、$b$ 之间对应正面 ' + heads(a + 0.1) + ' 到 ' + heads(b - 0.1) + ' 个。这块面积等着这一卷来算。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 高观点：不能积分的函数 ================= */
      {
        id: 'dirichlet', kind: 'deep', title: '不能积分的函数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '定义说：对**连续**函数，所有取法都收敛到同一个数。**要是函数不连续呢？**是不是每个函数都有积分？1829 年，狄利克雷造出了一个处处不连续的函数。' });
          U.paras(text, [
            '$$D(x)=\\begin{cases}1, & x\\ \\text{是有理数}\\\\ 0, & x\\ \\text{是无理数}\\end{cases}$$',
            '它的图像画不出来：任意两个有理数之间都有无理数，任意两个无理数之间也有有理数。右图只能用两排"灰尘"示意。',
            '所以不论切得多细，**每一条里都既有有理数，又有无理数**。取样点全取有理数，每个矩形高都是 1，和是 1；全取无理数，和是 0。',
            '$n$ 再大也一样：上和永远是 1，下和永远是 0，带子一点也不收窄。按黎曼的定义，$D$ **没有积分**。',
            '1902 年，法国数学家勒贝格在博士论文里换了一种思路：不竖着切 $x$ 轴，而是**按函数值归类**——$D=1$ 的那些点，"总长度"是多少？',
            '有理数虽然有无穷多个，却能排成一列：$0,1,\\frac12,\\frac13,\\frac23,\\frac14,\\frac34,\\dots$ 给第 $k$ 个盖上一段长为 $\\cx{\\varepsilon/2^k}$ 的小区间，全部盖住，总长也不超过 $\\varepsilon\\big(\\frac12+\\frac14+\\cdots\\big)=\\varepsilon$。',
            '$\\varepsilon$ 要多小有多小，所以有理数的"总长度"是 0。勒贝格积分 $\\int_0^1 D=1\\times0+0\\times1=0$。',
          ]);
          W.callout(text, { kind: 'deep', title: '两种积分', text: '勒贝格积分今天是概率论的基础。对连续函数，它和黎曼积分给出同一个数；这一卷用到的函数都是这样的。' });

          // 有理数（按分母排列）与"无理数的灰尘"（黄金分割的整数倍取小数部分，都是无理数）
          const gcd = (x, y) => (y ? gcd(y, x % y) : x);
          const RAT = [[0, 1], [1, 1]];
          for (let q = 2; q <= 60; q++) for (let k = 1; k < q; k++) if (gcd(k, q) === 1) RAT.push([k, q]);
          const PHI = (Math.sqrt(5) - 1) / 2, IRR = [];
          for (let k = 1; k <= 900; k++) IRR.push((k * PHI) % 1);
          /** (l, r) 内部分母最小的有理数（端点 i/n 本身也是有理数，取在内部，各条的取样点才不会挤在一起） */
          const simplest = (l, r) => { for (let q = 1; q < 100000; q++) { const k = Math.floor(q * l + 1e-9) + 1; if (k < q * r - 1e-9) return [k, q]; } return [0, 1]; };
          let mode = 'riemann', rule = 'rat', n = 6, eps = 0.3, cover = 0, clock = 0;

          const F = W.figure(fig, { title: '狄利克雷函数 $D(x)$', legend: [['blue', '$D$ 的两排"灰尘"'], ['gold', '取样点 · 小区间']] });
          const p = new Plot(F.body, {
            xmin: -0.08, xmax: 1.08, ymin: -0.42, ymax: 1.42, height: 290, xstep: 0.25, ystep: 0.5, ylabel: '',
            draw(p) {
              const c = C();
              if (mode === 'riemann') {
                const dx = 1 / n;
                for (let i = 0; i < n; i++) {
                  const l = i * dx, r = l + dx, rat = rule === 'rat' || (rule === 'mix' && hash2(i + 31, n) < 0.5);
                  if (rat) {
                    const [k, q] = simplest(l, r), x = k / q;
                    p.rect(l, 0, dx, 1, { fill: c.blue, fillAlpha: 0.2, color: c.gold, width: n > 40 ? 0.7 : 1.1, alpha: 0.85, glow: false });
                    if (n <= 60) p.dot(x, 1, { color: c.gold, r: n > 24 ? 2.4 : 3.6, ring: n > 24 ? 0 : 1.5 });
                    if (n <= 8) p.label(k + '/' + q, x, 1, { dy: -15, align: 'center', size: 11.5, mono: true, color: c.gold, bg: true });
                  } else {
                    if (n <= 60) p.dot(l + dx / Math.SQRT2, 0, { color: c.gold, r: n > 24 ? 2.4 : 3.6, ring: n > 24 ? 0 : 1.5 });
                    p.seg(l, 0, l, 0.06, { color: c.gold, width: 1, alpha: 0.8 });
                  }
                }
              } else {
                // 一个一个盖住有理数：第 k 个盖一段长 ε/2^k 的小区间
                const K = Math.min(cover, RAT.length);
                p.px(g => {
                  for (let j = 0; j < K; j++) {
                    const [k, q] = RAT[j], len = eps / 2 ** (j + 1), X0 = p.X(k / q - len / 2), X1 = p.X(k / q + len / 2);
                    g.fillStyle = Theme.a('gold', j === K - 1 ? 0.95 : 0.6);
                    g.fillRect(X0, p.Y(1) - 5, Math.max(1.2, X1 - X0), 10);
                  }
                  // 总长度：从 0 开始排成一条
                  const tot = eps * (1 - 2 ** -K), Y = p.Y(-0.26);
                  g.fillStyle = Theme.a('gold', 0.75); g.fillRect(p.X(0), Y - 3, p.X(tot) - p.X(0), 6);
                  g.strokeStyle = c.ink2; g.lineWidth = 1.2;
                  g.beginPath(); g.moveTo(p.X(eps), Y - 8); g.lineTo(p.X(eps), Y + 8); g.stroke();
                });
                p.label('ε', eps, -0.26, { dy: 16, align: 'center', math: true, size: 14, color: c.ink2 });
                p.label('盖住的总长度', 0, -0.26, { dx: 2, dy: -12, size: 11, color: c.muted });
                if (K > 0 && K <= RAT.length) { const [k, q] = RAT[K - 1]; p.label(k + '/' + q, k / q, 1, { dy: -16, align: 'center', size: 11.5, mono: true, color: c.gold, bg: true }); }
              }
              // 两排灰尘
              p.px(g => {
                g.fillStyle = Theme.a('blue', 0.85);
                for (const [k, q] of RAT) g.fillRect(p.X(k / q) - 0.8, p.Y(1) - 0.8, 1.6, 1.6);
                g.fillStyle = Theme.a('blue', 0.6);
                for (const x of IRR) g.fillRect(p.X(x) - 0.8, p.Y(0) - 2.2, 1.6, 1.6);
              });
              p.label('有理数处：1', 1.02, 1, { dx: 4, dy: 14, align: 'right', size: 11, color: c.muted });
              p.label('无理数处：0', 1.02, 0, { dx: 4, dy: -14, align: 'right', size: 11, color: c.muted });
            },
          });
          U.loop(dt => {
            if (mode !== 'lebesgue' || cover >= 90) return;
            clock += dt;
            const k = Math.min(90, Math.floor(clock * 7) + 1);
            if (k !== cover) { cover = k; upd(); }
          });
          const sMode = W.seg([{ label: '黎曼：竖着切', value: 'riemann' }, { label: '勒贝格：盖住有理数', value: 'lebesgue' }], { value: mode, onChange: v => { mode = v; clock = 0; cover = 0; upd(); } });
          const sRule = W.seg([{ label: '全取有理点', value: 'rat' }, { label: '全取无理点', value: 'irr' }, { label: '随便取', value: 'mix' }], { value: rule, onChange: v => { rule = v; upd(); } });
          const sn = W.slider({ label: '$n$', min: 1, max: 200, log: true, value: n, color: 'gold', fmt: v => String(Math.round(v)), onInput: v => { n = Math.round(v); upd(); } });
          const se = W.slider({ label: '$\\varepsilon$', min: 0.02, max: 1, log: true, value: eps, color: 'gold', fmt: v => fx(v, 3), onInput: v => { eps = v; upd(); } });
          const again = W.btn('重新盖', () => { clock = 0; cover = 0; upd(); }, { small: true, icon: 'refresh', kind: 'quiet' });
          F.controls.append(sMode, sRule, sn, se, again);
          const roR = W.readouts(fig);
          const rn = W.readout('条数 $n$', { parent: roR });
          const rs = W.readout('这一次的矩形和', { parent: roR, color: 'blue', big: true });
          const ru = W.readout('上和', { parent: roR });
          const rl = W.readout('下和', { parent: roR });
          const roL = W.readouts(fig);
          const re = W.readout('$\\varepsilon$', { parent: roL });
          const rk = W.readout('已盖住的有理数', { parent: roL });
          const rt = W.readout('盖住的总长度 $<\\varepsilon$', { parent: roL, color: 'gold', big: true });
          function upd() {
            const R = mode === 'riemann';
            [sRule, sn].forEach(e => { e.style.display = R ? '' : 'none'; });
            [se, again].forEach(e => { e.style.display = R ? 'none' : ''; });
            roR.style.display = R ? '' : 'none';
            roL.style.display = R ? 'none' : '';
            if (R) {
              let s = 0;
              for (let i = 0; i < n; i++) if (rule === 'rat' || (rule === 'mix' && hash2(i + 31, n) < 0.5)) s += 1 / n;
              rn.set(String(n)); rs.set(fx(s, 4)); ru.set('1'); rl.set('0');
              F.setCaption('有理点取这一条里分母最小的分数，无理点取 $l+\\frac{\\Delta x}{\\sqrt2}$（$l$ 是这一条的左端）。不论 $n$ 多大，和只看你怎么取点。');
            } else {
              re.set(fx(eps, 3)); rk.set(cover >= 90 ? '90 个，还在继续……' : cover + ' 个');
              rt.set(fx(eps * (1 - 2 ** -cover), 6));
              F.setCaption('每个金色小区间盖住一个有理数，长度一个比一个短一半。下面那条金线是它们的总长度：永远到不了 $\\varepsilon$。');
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 挑战：积分的直觉 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '积分的直觉', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body, { even: true });
          U.paras(text, [
            '六道题：看图判断积分的正负，用性质算值，求平均高度。每题**只有一次机会**。',
            '小技巧：先看蓝色和朱色哪一块大；遇到上下限，先想"可加"和"倒着积变号"；平均高度 = 面积 ÷ 区间长度。',
          ]);
          L.ul(text, ['六题全对 —— ✦✦✦', '答对五题 —— ✦✦', '答对三题以上 —— ✦']);

          const quad = (() => { const g = 0.3, bb = -3.4 / 3, aa = 1.9 - bb / 2; return x => aa + bb * x + g * x * x; })();   // ∫₀¹ = 2，∫₀³ = 5
          const c4 = (6 - V2.simpson(x => 2 + 0.4 * Math.sin(2 * x), 1, 4, 400)) / 3;
          const QS = [
            { q: '右图曲线在 $[0,4]$ 上的积分 $\\int_0^4 f(x)\\,dx$ 是正还是负？', o: ['正', '负', '恰好是 $0$', '没法判断'], a: 1,
              e: '横轴下方（朱色）的面积明显比上方（蓝色）大，正负相抵，结果是负的。',
              v: [-0.3, 4.3, -1.65, 0.85], f: x => 0.9 * Math.sin(1.5 * x + 0.2) - 0.45, ab: [0, 4] },
            { q: '$\\int_{-1.6}^{1.6}(x^3-2x)\\,dx$ 等于多少？', o: ['正数', '负数', '$0$', '没法判断'], a: 2,
              e: '图形关于原点对称：右边一块和左边一块一样大，一正一负，正好抵消。',
              v: [-1.9, 1.9, -1.65, 1.65], f: x => x * x * x - 2 * x, ab: [-1.6, 1.6] },
            { q: '已知 $\\int_0^3 f=5$，$\\int_0^1 f=2$。那么 $\\int_1^3 f=$？', o: ['$3$', '$7$', '$-3$', '$2.5$'], a: 0,
              e: '可加性：$\\int_0^1 f+\\int_1^3 f=\\int_0^3 f$，所以 $\\int_1^3 f=5-2=3$。',
              v: [-0.3, 3.4, -0.3, 2.8], f: quad, ab: [0, 3], split: 1, tags: [[0.5, '2'], [2, '?']] },
            { q: '已知 $\\int_1^4 f=6$。那么 $\\int_4^1 3f(x)\\,dx=$？', o: ['$-18$', '$18$', '$-2$', '$2$'], a: 0,
              e: '线性：$\\int_1^4 3f=3\\times6=18$；上下限交换，变号，得 $-18$。',
              v: [-0.3, 4.6, -0.6, 2.9], f: x => 2 + 0.4 * Math.sin(2 * x) + c4, ab: [1, 4], back: true, tags: [[2.5, '6']] },
            { q: '右图折线在 $[0,4]$ 上的平均高度是多少？', o: ['$1.5$', '$3$', '$6$', '$0.75$'], a: 0,
              e: '三角形面积 $\\frac12\\times4\\times3=6$，平均高度 $=\\frac64=1.5$：以 $1.5$ 为高的长方形，面积也是 $6$。',
              v: [-0.3, 4.3, -0.3, 3.4], f: x => (x <= 2 ? 1.5 * x : 1.5 * (4 - x)), ab: [0, 4], avg: 1.5 },
            { q: '在 $[0,1]$ 上，$\\int_0^1x^2\\,dx$ 与 $\\int_0^1x^3\\,dx$ 哪个大？', o: ['$\\int_0^1x^2\\,dx$ 大', '$\\int_0^1x^3\\,dx$ 大', '一样大', '没法比较'], a: 0,
              e: '在 $[0,1]$ 上 $x^3=x\\cdot x^2\\le x^2$。由比较性质，前者大（$\\frac13>\\frac14$）。',
              v: [-0.12, 1.15, -0.1, 1.12], f: x => x * x, g: x => x * x * x, ab: [0, 1] },
          ];
          let qi = 0, right = 0, answered = false, told = null;
          let order = QS.map(Q => U.shuffle(Q.o.map((_, i) => i)));
          const F = W.figure(fig, { title: '积分的直觉' });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 4.3, ymin: -1.65, ymax: 0.85, height: 210, ylabel: '',
            draw(p) {
              const c = C(), Q = QS[Math.min(qi, QS.length - 1)], [u, w] = Q.ab;
              if (Q.g) {
                p.shade(Q.f, u, w, { fill: Theme.a('blue', 0.3) });
                p.shade(Q.g, u, w, { fill: Theme.a('ink2', 0.22) });
                p.fn(Q.g, { color: c.ink2, width: 2, from: u, to: w });
                p.label('x³', 0.93, Q.g(0.93), { dx: 8, dy: 6, size: 13, color: c.ink2 });
                p.label('x²', 0.8, Q.f(0.8), { dx: -10, dy: -10, align: 'right', size: 13, color: c.blue });
              } else {
                p.shade(x => Math.max(0, Q.f(x)), u, w, { fill: Theme.a('blue', 0.32) });
                p.shade(x => Math.min(0, Q.f(x)), u, w, { fill: Theme.a('accent', 0.3) });
              }
              p.fn(Q.f, { color: c.blue, width: 2.4, from: u, to: w });
              [u, w].forEach(x => p.seg(x, 0, x, Q.f(x), { color: Theme.a('gold', 0.7), width: 1.2, dash: [3, 3] }));
              if (Q.split != null) p.seg(Q.split, 0, Q.split, Q.f(Q.split), { color: c.gold, width: 1.6 });
              (Q.tags || []).forEach(([x, s]) => p.label(s, x, Q.f(x) * 0.45, { align: 'center', size: 15, mono: true, color: c.ink, bg: true }));
              if (Q.back) p.arrow(w, -0.32, u, -0.32, { color: c.accent, width: 1.6, head: 8 });
              if (Q.avg != null && answered) {
                p.rect(u, 0, w - u, Q.avg, { color: c.ink, dash: [5, 4], width: 1.4, glow: false });
                p.label('平均高度 1.5', (u + w) / 2, Q.avg, { dy: -12, align: 'center', size: 12, color: c.ink, bg: true });
              }
            },
          });
          const box = el('div', { style: { padding: '12px 16px 4px' } });
          F.body.appendChild(box);
          const prog = el('span', { class: 'score-line' });
          const next = W.btn('下一题', () => { qi++; if (qi < QS.length) load(); else finish(); }, { kind: 'primary', small: true, icon: 'right' });
          F.controls.append(prog, next);
          const paint = () => { prog.innerHTML = qi < QS.length ? '第 <b>' + (qi + 1) + '</b> / ' + QS.length + ' 题　·　答对 ' + right : '完成　·　答对 ' + right + ' / ' + QS.length; };
          function load() {
            answered = false;
            const Q = QS[qi], ord = order[qi];
            p.setView(...Q.v);
            box.innerHTML = '';
            next.style.display = 'none';
            paint();
            W.quiz(box, {
              q: Q.q, cols: 2, options: ord.map(i => Q.o[i]), answer: ord.indexOf(Q.a), explain: Q.e,
              onResult: ok => {
                answered = true;
                if (ok) right++;
                paint();
                next.setLabel(qi < QS.length - 1 ? '下一题' : '看成绩', 'right');
                next.style.display = '';
                p.request();
                Plot.refitAll();
              },
            });
            Plot.refitAll();
          }
          function finish() {
            const stars = right >= 6 ? 3 : right >= 5 ? 2 : right >= 3 ? 1 : 0;
            if (stars) ctx.stars(stars);
            ctx.complete();
            next.style.display = 'none';
            paint();
            box.innerHTML = '';
            const r = el('div', { class: 'result', style: { margin: '0 0 10px' } },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '积分的直觉 · 结业' }), W.starsRow(stars)),
              el('p', { html: '六题答对 <b>' + right + '</b> 题。' }));
            r.appendChild(W.btn('再考一次', () => { qi = 0; right = 0; order = QS.map(Q => U.shuffle(Q.o.map((_, i) => i))); load(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
            box.appendChild(r);
            Plot.refitAll();
            const say = right === 6 ? '六题全对。看图就能读出积分的正负、大小和平均——这正是"面积"这个直觉的力量。'
              : '回头看看错的那几题：正负看面积在横轴哪一边，上下限交换要变号，平均高度是面积除以区间长度。';
            if (told) { told.innerHTML = U.md(say); return; }
            told = el('p', { html: U.md(say) });
            if (!ctx.more([told])) text.appendChild(told);
          }
          load();
        },
      },

      /* ================= 10 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：面积的确切定义',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '"面积"终于有了确切的定义：矩形和的极限，**定积分**。对连续函数，最宽的一条趋于 0 时，不论怎样切、怎样取点，和都收拢到同一个数。',
              '它会带符号，所以能算净位移；除以区间长度，就是平均值；在概率密度下面，它就是**概率**。',
              '终极问题因此有了确切的说法：抛 100 枚硬币，正面在 40 到 60 个之间的概率，就是钟形曲线下的一块面积，也就是一个定积分。剩下的事，是把它算出来。',
            ],
            extra(text) {
              W.keybox(text, { title: '定积分', tex: '\\int_a^b\\cf{f(x)}\\,\\cx{dx}=\\lim_{n\\to\\infty}\\sum_{i=1}^{n}\\cf{f(x_i)}\\,\\cx{\\Delta x}' });
            },
            notes: [
              '莱布尼茨 1675 年的记号：$\\int$ 是拉长的 S（summa，总和），$dx$ 是无穷细的宽度。',
              '定积分是矩形和的极限；上和与下和把所有取法夹在中间，连续函数的上和与下和收拢到同一个数。',
              '横轴下方的面积为负：$\\int v\\,dt$ 是净位移，$\\int|v|\\,dt$ 是总路程。',
              '可加 $\\int_a^b+\\int_b^c=\\int_a^c$，倒着积变号，线性，比较；平均值 $\\bar f=\\frac1{b-a}\\int_a^bf$。',
              '面积即概率：$P(a\\le X\\le b)=\\int_a^b p(x)\\,dx$。',
              '不是每个函数都能积分：狄利克雷函数没有黎曼积分，勒贝格积分给它的答案是 0。',
            ],
            next: '可每算一个积分都要求一次极限，太累了。下一章，面积和导数要握手了：只要找到一个导数等于 $f$ 的函数，面积一减就出来。',
          });
        },
      },
    ],
  });
})();
