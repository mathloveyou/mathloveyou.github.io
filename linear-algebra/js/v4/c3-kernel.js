/* =========================================================
   《纵横》附卷 · 第三章 被压成零的（核、像与维数公式）
   ---------------------------------------------------------
   幕表：
    1 sylvester · story     · 一个新词：零化度（西尔维斯特 1850 matrix、1884 nullity 与零化度定律；影子）
    2 kerim     · lesson    · 核与像                                → 卡 d3-ker、d3-im
    3 ranknull  · lesson    · 秩 + 零化度 = 未知数的个数              → 卡 d3-rn
      film      · film      · 长镜头：被压成零的（js/v4/films/f3-kernel.js，插在 ranknull 之后）
    4 magicnull · lesson    · 幻方的核（两节：消元 · 三个自由的格子） → 卡 d3-three
    5 reactions · world（化学）    · 独立的反应有几个（阿里斯 1965）
    6 truss     · world（结构工程）· 麦克斯韦的桁架（1864）
    7 ghosts    · world（医学影像）· CT 里看不见的图案（路易斯 1981）
    8 redundant · puzzle    · 多余的那一条
    9 quotient  · deep      · 把核压成一个点（两节：平行线 · 数阵模掉幻方）
   10 quiz      · challenge · 核与像练习（gate，3 星）
   11 milestone · reward    · 里程碑：9 − 6 = 3
   色彩：空间里的向量（输入、数阵、反应、物体）金；核、被压掉的方向、多余的约束、机构、鬼影 朱；
         像、列空间、输出、影子、主元列 紫；子空间（反应张成的部分）蓝。
         看线的图里：行绿、列朱、对角线紫（与封面一致）。
   规格见 zongheng/SPEC-v4.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const MG = LA.MAGIC, LINES = MG.lines(3);

  Book.card({ id: 'd3-ker', chapter: 'kernel', name: '核', formula: '\\ct{\\ker A}=\\{\\cx{\\vec x}:\\ A\\cx{\\vec x}=\\vec 0\\}', desc: '被压成零的输入组成一个子空间（也叫零空间）。$A\\vec x=A\\vec y\\iff\\vec x-\\vec y\\in\\ker A$：两个输入落到同一处，恰好因为它们差一个核里的向量。' });
  Book.card({ id: 'd3-im', chapter: 'kernel', name: '像', formula: '\\cb{\\operatorname{im}A}=\\{A\\cx{\\vec x}\\}=\\operatorname{span}(\\text{各列})', desc: '所有能得到的输出，也组成一个子空间：$A$ 的列空间。它的维数就是秩。' });
  Book.card({ id: 'd3-rn', chapter: 'kernel', name: '秩—零化度定理', formula: '\\cb{\\operatorname{rank}A}+\\ct{\\dim\\ker A}=n', desc: '$n$ 是列（未知数）的个数。从左到右看，每一列要么给像添一个新方向，要么给核添一个向量。西尔维斯特 1884 年把 $\\dim\\ker A$ 叫作零化度。' });
  Book.card({ id: 'd3-three', chapter: 'kernel', name: '幻方：9 − 6 = 3', formula: '\\dim\\{3\\times3\\text{ 幻方}\\}=9-\\operatorname{rank}A=9-6=\\ct{3}', desc: '8 条线的和相等，是 9 个未知数的 7 个齐次方程；三行之和等于三列之和，有一条多余，秩是 6。幻方空间是约束矩阵的核：3 维。' });

  /* 本章额外的样式（只用 style.css 里已有的变量；类名带 kn- 前缀） */
  if (!document.getElementById('css-z4-kernel')) {
    document.head.appendChild(el('style', { id: 'css-z4-kernel', text: [
      '.kn-q .num-input { margin: .2em 0 .4em; }',
      '.kn-q .quiz-opt .katex { font-size: .98em; }',
      '.kn-tg button { padding: 5px 11px; }',
      '.kn-rx { margin: .2em 0 1em; padding-left: 1.2em; }',
      '.kn-rx li { margin: .15em 0; }',
      '.kn-rx li .katex { font-size: .98em; }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const fx = (v, d = 2) => U.fmt(v, d, { fixed: true });
  const unit = v => { const n = LA.norm(v); return n > 1e-12 ? LA.scale(v, 1 / n) : v.slice(); };
  /** 让方向的"最大分量"为正，拖动时不会忽然掉头 */
  const orient = v => { let m = 0; for (let i = 1; i < v.length; i++) if (Math.abs(v[i]) > Math.abs(v[m]) + 1e-9) m = i; return v[m] < 0 ? LA.scale(v, -1) : v; };
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sub = n => String(n).split('').map(d => SUB[+d]).join('');
  const CIRC = '①②③④⑤⑥⑦⑧⑨';
  /** 把一组元素交给导演（不在幻灯片里时直接接在文字栏后面） */
  function more(ctx, text, els) { els = Array.isArray(els) ? els : [els]; if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); }
  /** 只在像素矩形里作图 */
  function clipPx(p, x, y, w, h, fn) { const c = p.ctx; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); try { fn(); } finally { c.restore(); } }
  /** 多选开关（外观同 W.seg）：on 是布尔数组，会被直接修改 */
  function toggles(items, on, onChange) {
    const wrap = el('div', { class: 'seg kn-tg' });
    const btns = items.map((it, i) => {
      const b = el('button', { type: 'button', html: U.md(it) });
      b.addEventListener('click', () => { on[i] = !on[i]; paint(); onChange(i); });
      wrap.appendChild(b);
      return b;
    });
    function paint() { btns.forEach((b, i) => b.classList.toggle('on', !!on[i])); }
    paint();
    wrap.paint = paint;
    return wrap;
  }
  /** 二维凸包（单调链） */
  function hull(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-12) lo.pop(); lo.push(q); }
    for (const q of P.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 1e-12) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  /** 点到线段的像素距离 */
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    const t = L2 ? U.clamp(((px - ax) * dx + (py - ay) * dy) / L2, 0, 1) : 0;
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
  /**
   * 在像素坐标 (gx, gy) 画一个 n×n 数阵。
   * o: { n, fill(k) → [色名, alpha] | null, color(k) → 色名, size, frac, dec, gridA }
   */
  function drawSquare(p, vals, gx, gy, cs, o = {}) {
    const c = C(), n = o.n || 3;
    p.px(g => {
      for (let k = 0; k < n * n; k++) {
        const f = o.fill && o.fill(k);
        if (f) { g.fillStyle = Theme.a(f[0], f[1]); g.fillRect(gx + (k % n) * cs + 1, gy + Math.floor(k / n) * cs + 1, cs - 2, cs - 2); }
      }
      g.strokeStyle = Theme.a(c.ink, o.gridA != null ? o.gridA : 0.32); g.lineWidth = 1;
      for (let i = 0; i <= n; i++) {
        g.beginPath(); g.moveTo(gx, gy + i * cs); g.lineTo(gx + n * cs, gy + i * cs); g.stroke();
        g.beginPath(); g.moveTo(gx + i * cs, gy); g.lineTo(gx + i * cs, gy + n * cs); g.stroke();
      }
    });
    if (!vals) return;
    vals.forEach((v, k) => {
      if (v == null) return;
      const col = o.color ? o.color(k) : null;
      const s = typeof v === 'string' ? v : o.frac ? LA.frac(v, 6) : LA.fmt(v, o.dec != null ? o.dec : 1);
      p.labelPx(s, gx + (k % n + 0.5) * cs, gy + (Math.floor(k / n) + 0.5) * cs,
        { align: 'center', size: o.size || Math.max(10, Math.round(cs * (s.length > 4 ? 0.26 : 0.34))), mono: true, weight: '500', color: col ? (C()[col] || col) : c.ink });
    });
  }
  /** 3×3 数阵的 8 条线：画在格子上（看线的图），返回每条线的标签位置 */
  function lineGeom(gx, gy, cs, i) {
    const e = 0.55 * cs;
    if (i < 3) { const y = gy + (i + 0.5) * cs; return { a: [gx - e, y], b: [gx + 3 * cs + e, y], lab: [gx + 3 * cs + e + 16, y] }; }
    if (i < 6) { const x = gx + (i - 3 + 0.5) * cs; return { a: [x, gy - e], b: [x, gy + 3 * cs + e], lab: [x, gy + 3 * cs + e + 12] }; }
    const k = e * 0.75;
    if (i === 6) return { a: [gx - k, gy - k], b: [gx + 3 * cs + k, gy + 3 * cs + k], lab: [gx + 3 * cs + k + 13, gy + 3 * cs + k + 11] };
    return { a: [gx + 3 * cs + k, gy - k], b: [gx - k, gy + 3 * cs + k], lab: [gx - k - 13, gy + 3 * cs + k + 11] };
  }
  const lineCol = i => (i < 3 ? 'green' : i < 6 ? 'accent' : 'violet');
  const lineSums = v => LINES.map(l => l.reduce((s, k) => s + v[k], 0));
  /** 只保留若干条线时的约束（每条线的和 = 第一条保留下来的线的和） */
  function consOf(keep) {
    const L = keep.map(i => LINES[i]);
    if (L.length < 2) return [];
    return L.slice(1).map(l => { const r = new Array(9).fill(0); l.forEach(k => { r[k] += 1; }); L[0].forEach(k => { r[k] -= 1; }); return r; });
  }
  /** 平面桁架：刚度（相容）矩阵的秩、核的维数、去掉整体平移与转动之后的"机构" */
  function trussInfo(P, bars) {
    const n = P.length, N2 = 2 * n;
    const R = bars.map(([a, b]) => {
      const r = new Array(N2).fill(0), d = [P[a][0] - P[b][0], P[a][1] - P[b][1]];
      r[2 * a] = d[0]; r[2 * a + 1] = d[1]; r[2 * b] = -d[0]; r[2 * b + 1] = -d[1];
      return r;
    });
    const rank = R.length ? LA.rank(R) : 0;
    const nMech = Math.max(0, N2 - rank - 3);
    // 演示用的代表：把第一根杆（通常是 AB）钉住，整体平移、转动就被排除，结实的部分不动、松的部分在动
    const g = bars[0];
    if (g) {
      const fix = [2 * g[0], 2 * g[0] + 1, 2 * g[1], 2 * g[1] + 1].map(k => { const r = new Array(N2).fill(0); r[k] = 1; return r; });
      const Kg = LA.nullspace([...R, ...fix]), mech = [];
      Kg.forEach(v => { let w = v.slice(); for (const b of mech) w = LA.sub(w, LA.scale(b, LA.dot(w, b))); const L0 = LA.norm(w); if (L0 > 1e-6) mech.push(LA.scale(w, 1 / L0)); });
      if (mech.length === nMech) return { rank, ker: N2 - rank, mech, redundant: bars.length - rank };
    }
    const K = R.length ? LA.nullspace(R) : LA.eye(N2);
    const cx = P.reduce((s, q) => s + q[0], 0) / n, cy = P.reduce((s, q) => s + q[1], 0) / n;
    const rig = [P.flatMap(() => [1, 0]), P.flatMap(() => [0, 1]), P.flatMap(q => [-(q[1] - cy), q[0] - cx])];
    const basis = [];
    rig.forEach(v => { let w = v.slice(); for (const b of basis) w = LA.sub(w, LA.scale(b, LA.dot(w, b))); const L0 = LA.norm(w); if (L0 > 1e-9) basis.push(LA.scale(w, 1 / L0)); });
    const mech = [];
    K.forEach(v => {
      let w = v.slice();
      for (const b of basis) w = LA.sub(w, LA.scale(b, LA.dot(w, b)));
      const L0 = LA.norm(w);
      if (L0 > 1e-6) { w = LA.scale(w, 1 / L0); basis.push(w); mech.push(w); }
    });
    return { rank, ker: N2 - rank, mech: mech.slice(0, nMech), redundant: bars.length - rank };
  }
  /** 一个机构（或两个机构的叠加）在时刻 t 的位移，最大位移 amp */
  function mechDisp(mech, t, amp) {
    if (!mech.length) return null;
    let d = LA.scale(mech[0], Math.sin(t * 2.2));
    if (mech[1]) d = LA.add(d, LA.scale(mech[1], 0.8 * Math.sin(t * 1.5 + 1.1)));
    let m0 = 0; const peak = mech[1] ? LA.add(mech[0], LA.scale(mech[1], 0.8)) : mech[0];
    for (let i = 0; i < peak.length; i += 2) m0 = Math.max(m0, Math.hypot(peak[i], peak[i + 1]));
    return LA.scale(d, amp / Math.max(1e-9, m0));
  }

  /* 第三章的幻方数据：7 × 9 约束矩阵、它的消元过程、最简形 */
  const A7 = MG.constraints(3);
  const ELIM = LA.elim(A7.map(r => [...r, 0]), { reduce: true });
  const NSTEP = ELIM.steps.length;
  const RF = LA.rref(A7);
  const FREE = [...Array(9).keys()].filter(c => !RF.pivots.includes(c));
  /** 最后一行（自由的格子）定下之后，其余格子 */
  function fromFree(fr) {
    const x = new Array(9).fill(0);
    FREE.forEach((f, i) => { x[f] = fr[i]; });
    RF.pivots.forEach((pc, i) => { x[pc] = -FREE.reduce((s, f, k) => s + RF.R[i][f] * fr[k], 0); });
    return x;
  }

  Book.chapter({
    id: "kernel",
    title: "被压成零的",
    subtitle: "核、像与维数公式",
    blurb: "线性映射把一些向量压成零，把空间送进它的像里：两者的维数加起来是个定数。",
    question: "9 个格子，8 条\"和相等\"的要求。**为什么最后剩下 3 个自由度，而不是 1 个？**",
    outro: "秩 + 零化度 = 未知数的个数。约束里藏着一条多余的，所以剩 3 维。",
    scenes: [
      /* ================= 1 叙事：一个新词 ================= */
      {
        id: 'sylvester', kind: 'story', title: '一个新词：零化度',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1850 年，英国数学家**西尔维斯特**（James Joseph Sylvester）给排成长方形的数表起了个名字：**matrix**（矩阵）。这个拉丁词有"母体"的意思——在他看来，矩阵是生出许多行列式的母体。',
            '三十多年后的 1884 年，年近七十的西尔维斯特刚从美国的约翰斯·霍普金斯大学回到英国，在牛津大学任几何学教授。这一年，他又造了一个词：**nullity**，中文译作**零化度**。',
            '矩阵乘向量，有时会把一些非零向量压成零向量。零化度数的是：**被压成零的向量铺满了几维**。它和矩阵的秩恰好互补——两者相加，正是矩阵的阶数。',
            '他还写下了"零化度定律"：两个方阵相乘，乘积的零化度不小于任何一个因子的零化度，也不超过两者之和。先被压扁的东西，后面再怎么变换，也回不来了。',
            '被压掉的东西，每天都看得见：影子。太阳光几乎是平行的，它把三维的点 $(x,y,z)$ 投到二维的地面上。这是一个线性映射：两个向量之和的影子，等于它们的影子之和。',
            '右图用滑块移动太阳，拖动画面换个角度。沿着光线排成一列的{x|金珠}，影子全落在同一处：被压掉的，正是{t|光线}这一个方向。三维 = 影子的二维 + 被压掉的一维。',
            '北回归线一带，夏至正午太阳正在头顶，竖直的竿子没有影子——"立竿无影"。把太阳升到 90° 看看：这一刻，竿子的方向恰好就是被压掉的方向。',
          ]);
          W.callout(text, { kind: 'note', title: '这一章的问题', text: '幻方有 9 个格子、8 条"和相等"的要求。要是一条要求压掉一维，应该只剩 $9-8=1$ 维；可封面上说，写出全部幻方要三个数。**被压掉的和留下来的，到底怎么数？**' });

          const D2R = Math.PI / 180;
          let elev = 50, azim = 215, told = false;
          const view = { yaw: -0.5, pitch: 0.5 };
          const POLE = [-1.05, 0.6], PH = 1.35;
          const BOX = { x: 0.25, y: -1.15, s: 0.7, h: 0.6 };
          const G0 = [1.15, 0.75, 0];
          const BEADS = [0.45, 0.85, 1.25, 1.65];
          const sun = () => { const e = elev * D2R, a = azim * D2R; return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; };
          const shadow = (q, d) => [q[0] - q[2] * d[0] / d[2], q[1] - q[2] * d[1] / d[2], 0];
          const corners = [];
          for (const dx of [0, 1]) for (const dy of [0, 1]) for (const dz of [0, 1]) corners.push([BOX.x + dx * BOX.s, BOX.y + dy * BOX.s, dz * BOX.h]);
          const edges = [];
          for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if ([1, 2, 4].includes(i ^ j)) edges.push([i, j]);
          const F = W.figure(fig, { title: '影子：沿光线被压掉的一维', legend: [['gold', '物体'], ['violet', '影子'], ['accent', '光线方向']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), d = sun(), cam = LA.camFit(p, view, { fit: 2.3, center: [0, 0, 0.5] });
              for (let k = -4; k <= 4; k++) {
                const u = k * 0.55, al = k ? 0.13 : 0.26;
                LA.line3(p, cam, [[u, -2.2, 0], [u, 2.2, 0]], { color: c.ink2, width: 1, alpha: al, glow: false });
                LA.line3(p, cam, [[-2.2, u, 0], [2.2, u, 0]], { color: c.ink2, width: 1, alpha: al, glow: false });
              }
              // 影子
              const H = hull(corners.map(q => shadow(q, d)));
              LA.poly3(p, cam, H.map(q => [q[0], q[1], 0]), { fill: c.violet, fillAlpha: 0.3, color: Theme.a('violet', 0.6), width: 1 });
              const top = [POLE[0], POLE[1], PH], tip = shadow(top, d);
              LA.line3(p, cam, [[POLE[0], POLE[1], 0], tip], { color: c.violet, width: 4.5, alpha: 0.8 });
              // 光线
              LA.line3(p, cam, [tip, LA.add(top, LA.scale(d, 0.7))], { color: c.accent, width: 1.3, dash: [5, 4], alpha: 0.75 });
              const rayEnd = LA.add(G0, LA.scale(d, 2.1));
              LA.line3(p, cam, [G0, rayEnd], { color: c.accent, width: 2.2, alpha: 0.85 });
              LA.dot3(p, cam, G0[0], G0[1], G0[2], { color: c.violet, r: 6, halo: true });
              // 物体
              edges.forEach(([i, j]) => LA.line3(p, cam, [corners[i], corners[j]], { color: c.gold, width: 1.8, alpha: 0.9 }));
              LA.line3(p, cam, [[POLE[0], POLE[1], 0], top], { color: c.gold, width: 3.2 });
              LA.dot3(p, cam, top[0], top[1], top[2], { color: c.gold, r: 3.5, glow: false });
              BEADS.forEach(s => { const q = LA.add(G0, LA.scale(d, s)); LA.dot3(p, cam, q[0], q[1], q[2], { color: c.gold, r: 4.5 }); });
              // 太阳
              const S = LA.add([0, 0, 0.5], LA.scale(d, 2.25));
              LA.dot3(p, cam, S[0], S[1], S[2], { color: c.gold, r: 9, halo: true });
              const sp = cam.P(S[0], S[1], S[2]);
              p.labelPx('太阳', sp[0] + 14, sp[1] - 2, { size: 12, color: c.gold, bg: true });
              const rp = cam.P(rayEnd[0], rayEnd[1], rayEnd[2]);
              p.labelPx('光线方向：被压掉', rp[0] + 8, rp[1] - 13, { size: 12, color: c.accent, bg: true });
              const gp = cam.P(G0[0], G0[1], G0[2]);
              p.labelPx('四颗珠子，一个影子', gp[0] + 12, gp[1] + 16, { size: 11.5, color: c.violet, bg: true });
              p.labelPx('拖动画面可以旋转', 14, p.H - 14, { size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view);
          const sE = W.slider({ label: '太阳高度', min: 20, max: 90, step: 1, value: elev, fmt: v => Math.round(v) + '°', onInput: v => { elev = v; upd(); } });
          const sA = W.slider({ label: '方位', min: 0, max: 360, step: 1, value: azim, fmt: v => Math.round(v) + '°', onInput: v => { azim = v; upd(); } });
          F.controls.append(sE, sA);
          F.setCaption('光线是平行的（示意）。地面上的影子是整个平面：二维；沿光线的方向全被压成一点：一维。');
          const ro = W.readouts(fig);
          const rL = W.readout('竿影长 ÷ 竿高', { parent: ro, color: 'violet' });
          const rD = W.readout('被压掉的方向', { parent: ro, color: 'accent' });
          const rN = W.readout('维数', { parent: ro });
          rN.set('3 = 2 + 1');
          function upd() {
            const d = sun();
            rL.set(elev >= 89.5 ? '0' : fx(1 / Math.tan(elev * D2R)));
            rD.set('(' + d.map(v => fx(v)).join(', ') + ')');
            if (elev >= 89.5 && !told) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '立竿无影', text: '太阳在头顶时，光线是竖直的：竖直的竿子整根落在"被压掉的方向"上，影子缩成一个点。被压成零的，正是一个方向上的所有向量。' }));
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：核与像 ================= */
      {
        id: 'kerim', kind: 'lesson', title: '核与像',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '线性映射常常不是一一对应的：有些不同的输入落到同一个输出，有些输出根本到不了。**想说清一个映射"丢掉了什么、能到哪里"，需要两个新的子空间。**' });
          U.paras(text, [
            '矩阵 $A$ 把向量 $\\cx{\\vec x}$ 送到 $A\\cx{\\vec x}$。所有被送到零向量的输入，组成 $A$ 的**核**（kernel），也叫零空间：它就是齐次方程组 $A\\vec x=\\vec 0$ 的解集——上一章说过，这是一个子空间。',
            '所有能得到的输出，组成 $A$ 的**像**（image）。$A\\vec x$ 是各列以 $\\vec x$ 的分量为系数的组合（卷一第三章），所以像就是各列张成的子空间：**列空间**。',
          ]);
          W.keybox(text, { title: '核与像', tex: '\\ct{\\ker A}=\\{\\cx{\\vec x}:A\\cx{\\vec x}=\\vec 0\\},\\qquad \\cb{\\operatorname{im}A}=\\{A\\cx{\\vec x}\\}=\\operatorname{span}(\\cb{\\vec a_1},\\dots,\\cb{\\vec a_n})', note: '核在输入空间里，像在输出空间里。像的维数就是秩。' });
          U.paras(text, [
            '右图的 $A$ 是 $2\\times3$ 的：把三维空间送进平面。左边是输入，右边是输出。拖动右边三个{b|紫点}——它们是 $A$ 的三列，也就是 $\\hat\\imath,\\hat\\jmath,\\hat k$ 的像。',
            '左边的{t|朱色}直线是核。拖动滑块，让{x|金点} $\\vec x$ 沿着核滑动：输入在动，右边的输出 $A\\vec x$ 纹丝不动。',
            '道理只有一行：$\\vec n$ 在核里，$A(\\vec x+t\\vec n)=A\\vec x+tA\\vec n=A\\vec x$。反过来也对：$A\\vec x=A\\vec y\\iff A(\\vec x-\\vec y)=\\vec 0$。**两个输入落到同一处，恰好因为它们差一个核里的向量。**',
            '把三个紫点拖到同一条直线上：像缩成一条线，核长成一张平面。一个维数变小，另一个就变大——下一幕说为什么。',
          ]);
          W.callout(text, { kind: 'think', title: '两个极端', text: '核只有原点时，不同的输入永远落在不同的地方：映射是"一对一"的。像是整个输出空间时，每个输出都到得了。' });

          const A0 = [[1, 0.5], [-0.5, 1], [0.5, 1.5]];
          let cols = A0.map(a => a.slice()), t = 0, gotK = false, gotI = false;
          const X0 = [0.75, -0.55, 0.35];
          const view = { yaw: -0.62, pitch: 0.38 };
          const OX = 3.65, S2 = 1.35;
          const Am = () => [[cols[0][0], cols[1][0], cols[2][0]], [cols[0][1], cols[1][1], cols[2][1]]];
          function kerInfo() {
            const A = Am(), r = LA.rank(A, 1e-9);
            if (r === 2) return { r, basis: [orient(unit(LA.cross(A[0], A[1])))] };
            if (r === 1) {
              const row = unit(LA.norm(A[0]) > 1e-9 ? A[0] : A[1]);
              const tmp = Math.abs(row[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
              const u1 = orient(unit(LA.cross(row, tmp))), u2 = unit(LA.cross(row, u1));
              return { r, basis: [u1, u2] };
            }
            return { r: 0, basis: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] };
          }
          let K = kerInfo();
          const xNow = () => LA.add(X0, LA.scale(K.basis[0], t));
          const LAT = [];
          for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const k of [-1, 0, 1]) LAT.push([i * 0.8, j * 0.8, k * 0.8]);
          const F = W.figure(fig, { title: '$A$：三维 → 平面', legend: [['gold', '输入 $\\vec x$'], ['accent', '核'], ['violet', '列 · 像']] });
          const p = new Plot(F.body, {
            xmin: -7.2, xmax: 7.2, ymin: -3.3, ymax: 3.3, equal: true, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), mid = p.X(0), A = Am(), x = xNow(), y = LA.mv(A, x);
              /* 左：输入空间 */
              clipPx(p, 0, 0, mid - 3, p.H, () => {
                const sc = Math.min(p.sx(1) * 1.12, mid / 4.4);
                const cam = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: mid * 0.5, cy: p.H * 0.55 });
                LA.axes3(p, cam, { len: 1.9, alpha: 0.32, mono: true, labels: ['x₁', 'x₂', 'x₃'] });
                LAT.forEach(q => LA.dot3(p, cam, q[0], q[1], q[2], { color: c.gold, r: 2.2, alpha: 0.32, glow: false }));
                if (K.r === 2) {
                  const n = K.basis[0];
                  LA.line3(p, cam, [LA.scale(n, -2.3), LA.scale(n, 2.3)], { color: c.accent, width: 2.8 });
                  const e = cam.P(...LA.scale(n, 2.15));
                  p.labelPx('核', e[0] + 8, e[1] - 6, { size: 13, color: c.accent, bg: true });
                } else {
                  const [u1, u2] = K.r === 1 ? K.basis : [[1, 0, 0], [0, 1, 0]], R = 1.9;
                  LA.poly3(p, cam, [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => LA.add(LA.scale(u1, a * R), LA.scale(u2, b * R))), { fill: c.accent, fillAlpha: 0.16, color: Theme.a('accent', 0.6), width: 1.2 });
                  const e = cam.P(...LA.add(LA.scale(u1, R), LA.scale(u2, R)));
                  p.labelPx(K.r === 1 ? '核：一张平面' : '核：整个空间', e[0] + 6, e[1] - 6, { size: 12.5, color: c.accent, bg: true });
                }
                const n0 = K.basis[0];
                LA.line3(p, cam, [LA.add(X0, LA.scale(n0, -2)), LA.add(X0, LA.scale(n0, 2))], { color: c.gold, width: 1.1, alpha: 0.5, dash: [4, 4] });
                LA.arrow3(p, cam, [0, 0, 0], x, { color: c.gold, width: 2.4 });
                LA.dot3(p, cam, x[0], x[1], x[2], { color: c.gold, r: 5 });
                const xp = cam.P(x[0], x[1], x[2]);
                p.labelPx('x', xp[0] + 9, xp[1] - 9, { size: 15, math: true, color: c.gold, bg: true });
                p.labelPx('输入：三维', 12, 16, { size: 12, color: c.muted });
                p.labelPx('拖动这一半可以旋转', 12, p.H - 14, { size: 11, color: c.muted });
              });
              /* 中间的箭头 */
              p.arrow(-0.55, 0, 0.55, 0, { color: c.ink2, width: 1.4, head: 8, glow: false });
              p.label('A', 0, 0, { dy: -14, align: 'center', size: 15, math: true, color: c.ink2 });
              /* 右：输出平面 */
              clipPx(p, mid + 3, 0, p.W - mid - 3, p.H, () => {
                const vx0 = 0.4, vx1 = 7.2;
                for (let k = -4; k <= 4; k++) {
                  const gx = OX + k * S2;
                  if (gx > vx0 && gx < vx1) p.seg(gx, -4, gx, 4, { color: c.ink2, width: 1, alpha: k ? 0.1 : 0.32, glow: false });
                  p.seg(vx0, k * S2, vx1, k * S2, { color: c.ink2, width: 1, alpha: k ? 0.1 : 0.32, glow: false });
                }
                if (K.r === 2) p.rect(vx0, -4, vx1 - vx0, 8, { fill: Theme.a('violet', 0.07), stroke: false });
                else if (K.r === 1) {
                  const a = [cols[0], cols[1], cols[2]].reduce((m, v) => (Math.hypot(v[0], v[1]) > Math.hypot(m[0], m[1]) ? v : m));
                  const u = unit(a);
                  p.seg(OX - u[0] * 9, -u[1] * 9, OX + u[0] * 9, u[1] * 9, { color: c.violet, width: 4, alpha: 0.5 });
                }
                LAT.forEach(q => { const w = LA.mv(A, q); p.dot(OX + w[0] * S2, w[1] * S2, { color: c.violet, r: 2, alpha: 0.35, glow: false }); });
                cols.forEach((a, i) => {
                  p.vec(OX, 0, a[0] * S2, a[1] * S2, { color: c.violet, width: 2.6 });
                  p.label('a' + sub(i + 1), OX + a[0] * S2, a[1] * S2, { dx: 12, dy: 14, size: 14, math: true, color: c.violet, bg: true });
                });
                p.dot(OX, 0, { color: c.accent, r: 5.5 });
                p.dot(OX + y[0] * S2, y[1] * S2, { color: c.violet, r: 6.5, halo: true });
                p.label('Ax', OX + y[0] * S2, y[1] * S2, { dx: -12, dy: -14, align: 'right', size: 15, math: true, color: c.violet, bg: true });
                p.labelPx(K.r === 2 ? '像：整个平面' : K.r === 1 ? '像：一条直线' : '像：只有原点', p.W - 12, p.H - 14, { size: 12, align: 'right', color: c.violet, bg: true });
              });
              if (p.W >= 480) p.texPx('mA', 'A=' + LA.texMat(Am(), { color: ['\\cb', '\\cb', '\\cb'], dec: 2 }), mid + 12, 10, { ax: 0, ay: 0, size: 14, bg: true });
            },
          });
          cols.forEach((_, i) => p.handle({
            color: 'violet', r: 6.5,
            get: () => [OX + cols[i][0] * S2, cols[i][1] * S2],
            set: (x, y) => {
              const snap = (v, m) => Math.round(U.clamp(v, -m, m) * 4) / 4;
              cols[i] = [snap((x - OX) / S2, 2.5), snap(y / S2, 2.25)];
              upd();
            },
            onEnd: () => { if (!gotI) { gotI = true; ctx.award('d3-im'); } },
          }));
          let last = null;
          p.pointer({
            down: (x, y, e) => { if (p.X(x) > p.X(0)) return; last = [e.clientX, e.clientY]; },
            move: (x, y, pressed, e) => {
              if (!last || !pressed) return;
              view.yaw += (e.clientX - last[0]) * 0.01;
              view.pitch = U.clamp(view.pitch + (e.clientY - last[1]) * 0.008, -0.2, 1.45);
              last = [e.clientX, e.clientY];
              p.request();
            },
            up: () => { last = null; },
          });
          const sT = W.slider({ label: '沿核滑动 $t$', min: -1.6, max: 1.6, step: 0.01, value: 0, onInput: v => { t = v; if (Math.abs(t) > 0.3 && !gotK) { gotK = true; ctx.award('d3-ker'); } upd(); } });
          const reset = W.btn('复原', () => { cols = A0.map(a => a.slice()); t = 0; sT.value = 0; upd(); }, { small: true, kind: 'quiet', icon: 'undo' });
          F.controls.append(sT, reset);
          F.setCaption('$\\vec x$ 沿朱色的核滑动时，$A\\vec x$ 不动。三个紫点可以拖动，落在 0.25 的格点上。');
          const ro = W.readouts(fig);
          const rR = W.readout('秩 = dim 像', { parent: ro, color: 'violet' });
          const rK = W.readout('dim 核', { parent: ro, color: 'accent' });
          const rX = W.readout('$\\vec x$', { parent: ro, color: 'gold' });
          const rY = W.readout('$A\\vec x$', { parent: ro, color: 'violet' });
          function upd() {
            K = kerInfo();
            const x = xNow(), y = LA.mv(Am(), x);
            rR.set(String(K.r)); rK.set(String(3 - K.r));
            rX.set('(' + x.map(v => fx(v)).join(', ') + ')');
            rY.set('(' + y.map(v => fx(v)).join(', ') + ')');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：秩 + 零化度 ================= */
      {
        id: 'ranknull', kind: 'lesson', title: '秩 + 零化度 = 未知数的个数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一幕里，像一缩小，核就变大。是巧合吗？要知道幻方空间有几维，正需要这样一条规律：**被压掉的维数和留下来的维数，加起来是多少？**' });
          U.paras(text, [
            '$A$ 有 $n$ 列，也就是 $n$ 个未知数。像的维数是**秩**；核的维数，西尔维斯特叫它**零化度**。',
            '从左到右，一列一列地看。每一列只有两种可能：',
          ]);
          L.ul(text, [
            '它**不能**由前面的列凑出来：像多了一个{b|新方向}，秩加 1。',
            '它**能**由前面的列凑出来，比如 $\\vec a_4=2\\vec a_1-\\vec a_2$。移项：$-2\\vec a_1+\\vec a_2+\\vec a_4=\\vec 0$，于是 $(-2,1,0,1,0,0)$ 在{t|核}里。核多了一个向量。',
          ]);
          U.paras(text, [
            '第二种情形给出的核向量，在"自己那一格"是 1，在其余凑得出的列上都是 0，所以它们彼此无关。核里任何一个向量，减去它们的适当倍数，可以让这些格子全变成 0——剩下的只用到"新方向"的列，而它们线性无关，只能全是 0。所以核的维数，正是"凑得出"的列数。',
            '每一列不是给像添一维，就是给核添一维，不会两样都占，也不会两样都不占：',
          ]);
          W.keybox(text, { title: '秩—零化度定理', tex: '\\cb{\\operatorname{rank}A}+\\ct{\\dim\\ker A}=n\\ (\\text{列数})', note: '"凑得出"的列，就是卷一第六章消元时的**自由变量**。' });
          U.paras(text, [
            '右图是一个 $4\\times6$ 的矩阵。选一个秩，按"下一列"逐列检查，看两排方块怎样一格一格长起来。试试秩 0（全是 0 的矩阵）和秩 4。',
          ]);
          W.callout(text, { kind: 'note', title: '回头看', text: '卷一第七章那句"铺开的维数 + 压掉的维数 = 列数"，现在有了名字和证明。它对任何大小的矩阵都成立——包括 $7\\times9$ 的幻方约束矩阵。' });

          const M_ = 4, N_ = 6;
          let r = ctx.state.r != null ? ctx.state.r : 2, seed = ctx.state.seed || 1, A = null, RR = null, status = [], jj = 0, awarded = false;
          function gen() {
            const rnd = LA.rng(seed * 977 + r * 31 + 5);
            const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
            if (r === 0) { A = Array.from({ length: M_ }, () => new Array(N_).fill(0)); }
            else {
              const pool = [1, 2, 3, 4, 5];
              for (let i = pool.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [pool[i], pool[k]] = [pool[k], pool[i]]; }
              const pc = [0, ...pool.slice(0, r - 1)].sort((a, b) => a - b);
              const Cm = Array.from({ length: r }, () => new Array(N_).fill(0));
              for (let k = 0; k < r; k++) { Cm[k][pc[k]] = 1; for (let j = pc[k] + 1; j < N_; j++) if (!pc.includes(j)) Cm[k][j] = ri(-2, 2); }
              for (let j = 0; j < N_; j++) {
                if (pc.includes(j)) continue;
                if (Cm.every(row => row[j] === 0)) { const k = pc.filter(q => q < j).length - 1; Cm[k][j] = rnd() < 0.5 ? 1 : -1; }
              }
              let B, tries = 0;
              do { B = Array.from({ length: M_ }, () => Array.from({ length: r }, () => ri(-2, 2))); tries++; } while (LA.rank(B) < r && tries < 200);
              A = LA.mul(B, Cm);
            }
            status = []; let rk = 0;
            for (let j = 0; j < N_; j++) { const r2 = LA.rank(A.map(row => row.slice(0, j + 1))); status.push(r2 > rk ? 'new' : 'dep'); rk = r2; }
            RR = LA.rref(A);
            jj = 0;
          }
          function comboMd(j) {
            const terms = [];
            RR.pivots.forEach((pc, i) => { if (pc < j) { const v = RR.R[i][j]; if (Math.abs(v) > 1e-9) terms.push([v, pc]); } });
            const rhs = terms.length ? terms.map(([v, pc], k) => { const a = Math.abs(v); return (v < 0 ? '-' : k ? '+' : '') + (Math.abs(a - 1) < 1e-9 ? '' : LA.texNum(a)) + '\\vec a_{' + (pc + 1) + '}'; }).join('') : '\\vec 0';
            const v = new Array(N_).fill(0); v[j] = 1; terms.forEach(([val, pc]) => { v[pc] = -val; });
            return '第 ' + (j + 1) + ' 列能由前面凑出：$\\vec a_{' + (j + 1) + '}=' + rhs + '$，所以 $\\ct{(' + v.map(x => LA.texNum(x)).join(',') + ')}$ 在核里。';
          }
          gen();
          const F = W.figure(fig, { title: '逐列检查：新方向，还是凑得出？', legend: [['violet', '新方向 → 像'], ['accent', '凑得出 → 核']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C();
              const cw = Math.min(66, (p.W - 70) / N_), ch = Math.min(30, (p.H - 160) / M_);
              const x0 = (p.W - cw * N_) / 2, y0 = 62;
              for (let j = 0; j < N_; j++) {
                const st = j < jj ? status[j] : null, cx = x0 + (j + 0.5) * cw, col = st === 'new' ? 'violet' : 'accent';
                if (st) p.px(g => { g.fillStyle = Theme.a(col, 0.16); g.fillRect(x0 + j * cw + 3, y0 - 6, cw - 6, ch * M_ + 12); });
                if (j === jj - 1) p.px(g => { g.strokeStyle = c.gold; g.lineWidth = 1.6; g.strokeRect(x0 + j * cw + 2.5, y0 - 26, cw - 5, ch * M_ + 33); });
                p.labelPx('a' + sub(j + 1), cx, y0 - 15, { align: 'center', size: 14, math: true, color: st ? c[col] : c.ink2 });
                if (st) p.labelPx(st === 'new' ? '新方向' : '凑得出', cx, y0 - 38, { align: 'center', size: 11, color: c[col] });
                for (let i = 0; i < M_; i++) {
                  const v = A[i][j];
                  p.labelPx(LA.frac(v), cx, y0 + (i + 0.5) * ch, { align: 'center', size: 13, mono: true, color: Math.abs(v) < 1e-9 ? c.muted : c.ink });
                }
              }
              // 方括号
              p.px(g => {
                g.strokeStyle = Theme.a(c.ink, 0.6); g.lineWidth = 1.3;
                const yT = y0 - 4, yB = y0 + ch * M_ + 4, xl = x0 - 4, xr = x0 + cw * N_ + 4;
                g.beginPath(); g.moveTo(xl + 6, yT); g.lineTo(xl, yT); g.lineTo(xl, yB); g.lineTo(xl + 6, yB); g.stroke();
                g.beginPath(); g.moveTo(xr - 6, yT); g.lineTo(xr, yT); g.lineTo(xr, yB); g.lineTo(xr - 6, yB); g.stroke();
              });
              // 两排方块
              const yb = y0 + ch * M_ + 26, bw = Math.min(30, (p.W - 150) / N_);
              const rows = [['像（秩）', 'new', 'violet'], ['核（零化度）', 'dep', 'accent']];
              rows.forEach(([lab, kind, col], k) => {
                const y = yb + k * (bw + 12);
                p.labelPx(lab, x0, y + bw / 2, { size: 12, color: c[col] });
                let n = 0;
                for (let j = 0; j < jj; j++) {
                  if (status[j] !== kind) continue;
                  const bx = x0 + 92 + n * (bw + 5);
                  p.px(g => { g.fillStyle = Theme.a(col, 0.5); g.fillRect(bx, y, bw, bw); });
                  p.labelPx(String(j + 1), bx + bw / 2, y + bw / 2, { align: 'center', size: 12, mono: true, color: c.ink });
                  n++;
                }
                for (let q = n; q < N_; q++) p.px(g => { g.strokeStyle = Theme.a(c.ink, 0.12); g.lineWidth = 1; g.strokeRect(x0 + 92 + q * (bw + 5) + 0.5, y + 0.5, bw - 1, bw - 1); });
              });
              if (jj === N_) {
                const nr = status.filter(s => s === 'new').length;
                p.labelPx('秩 ' + nr + ' + 零化度 ' + (N_ - nr) + ' = ' + N_ + ' 列', p.W / 2, yb + 2 * (bw + 12) + 10, { align: 'center', size: 14, color: c.ink, bg: true });
              }
            },
          });
          const sR = W.slider({ label: '秩', min: 0, max: 4, step: 1, value: r, fmt: v => String(Math.round(v)), onInput: v => { const nv = Math.round(v); if (nv === r) return; r = nv; ctx.state.r = r; ctx.save(); gen(); upd(); } });
          const bNext = W.btn('下一列', () => step(), { small: true, icon: 'step' });
          const bNew = W.btn('换一个矩阵', () => { seed++; ctx.state.seed = seed; ctx.save(); gen(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sR, bNext, bNew);
          const ro = W.readouts(fig);
          const rn = W.readout('列数 $n$', { parent: ro });
          const rr = W.readout('秩', { parent: ro, color: 'violet' });
          const rk = W.readout('零化度', { parent: ro, color: 'accent' });
          const rj = W.readout('已检查', { parent: ro, color: 'gold' });
          rn.set(String(N_));
          function step() {
            if (jj >= N_) { jj = 0; upd(); return; }
            jj++;
            if (jj === N_ && !awarded) { awarded = true; ctx.award('d3-rn'); }
            upd();
          }
          function upd() {
            const nr = status.slice(0, jj).filter(s => s === 'new').length, nd = jj - nr;
            rr.set(jj === N_ ? String(nr) : nr + ' …');
            rk.set(jj === N_ ? String(nd) : nd + ' …');
            rj.set(jj + ' / ' + N_);
            bNext.setLabel(jj >= N_ ? '从头再查' : '下一列', jj >= N_ ? 'refresh' : 'step');
            if (jj === 0) F.setCaption('秩 ' + r + '：先看第 1 列。');
            else if (status[jj - 1] === 'new') F.setCaption('第 ' + jj + ' 列不能由前面的列凑出：像多了一个新方向，到这里秩是 ' + nr + '。');
            else F.setCaption(comboMd(jj - 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：幻方的核 ================= */
      {
        id: 'magicnull', kind: 'lesson', title: '幻方的核',
        render(body, ctx) {
          /* ---- 第一节：约束矩阵的消元 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '终极问题走到了关键一步。上一章说，所有 3×3 幻方组成 9 维空间里的一个子空间。**它有几维？**有了秩—零化度定理，问题变成：约束矩阵的秩是多少。' });
          U.paras(s1.text, [
            '把数阵按行读成 9 个数 $x_1,\\dots,x_9$。"8 条线的和都相等"，就是：其余 7 条线的和都等于第一行的和——**7 个齐次方程**。例如第一列：$x_1+x_4+x_7=x_1+x_2+x_3$，即 $-x_2-x_3+x_4+x_7=0$。',
            '7 个方程排成一个 $7\\times9$ 的约束矩阵 $A$，幻方正是它的**核**：$\\dim\\{\\text{幻方}\\}=9-\\operatorname{rank}A$。',
            '右图就是 $A$：每一列对应一个格子（列顶的小方格标出是哪一格），每一行是一条方程：①② 是第二、三行，③④⑤ 是三列，⑥⑦ 是两条对角线（都减去第一行）。拖动滑块或按"下一步"，看消元一步一步进行。',
            '消元做完，只剩 6 行不全是 0：秩是 **6**，不是 7。有一行被消成了 $0=0$——7 个方程里有一条是多余的。',
            '为什么？三行之和、三列之和都等于 9 个数的总和，所以对**任何**数阵，$(\\text{行}_1+\\text{行}_2+\\text{行}_3)-(\\text{列}_1+\\text{列}_2+\\text{列}_3)=0$。换成方程的编号：③ + ④ + ⑤ − ① − ② 的左边恒等于 0。其余 6 条成立，剩下那一条自动成立。',
          ]);
          W.keybox(s1.text, { title: '幻方空间的维数', tex: '\\dim\\{3\\times3\\text{ 幻方}\\}=9-\\operatorname{rank}A=9-6=\\ct{3}', note: '两处"差一"：8 条线相等只是 7 个方程；7 个方程里又有一条多余。所以是 $9-6=3$，不是 $9-8=1$。' });

          let k = 0, done = false;
          const stateAt = q => (q === 0 ? A7 : ELIM.steps[q - 1].after.map(r => r.slice(0, 9)));
          const NAMES0 = ['① 行₂', '② 行₃', '③ 列₁', '④ 列₂', '⑤ 列₃', '⑥ ↘', '⑦ ↙'];
          const F1 = W.figure(s1.fig, { title: '约束矩阵 $A$（7 × 9）的消元', legend: [['gold', '这一步改的行'], ['violet', '主元列'], ['accent', '自由的格子 · 0 = 0']] });
          const p1 = new Plot(F1.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 310, grid: false, axes: false,
            draw(p) {
              const c = C(), M = stateAt(k), st = k ? ELIM.steps[k - 1] : null, fin = k === NSTEP;
              const lab = 56, cw = Math.min(52, (p.W - lab - 14) / 9), ch = Math.min(30, (p.H - 92) / 7);
              const x0 = lab + Math.max(0, (p.W - lab - 14 - cw * 9) / 2), y0 = 44;
              const zeroRow = i => M[i].every(v => Math.abs(v) < 1e-9);
              // 列的底色与列顶的小方格
              for (let j = 0; j < 9; j++) {
                const pv = RF.pivots.includes(j);
                if (fin) p.px(g => { g.fillStyle = Theme.a(pv ? 'violet' : 'accent', 0.12); g.fillRect(x0 + j * cw + 2, y0 - 3, cw - 4, ch * 7 + 6); });
                const ms = Math.min(5, cw / 8), mx = x0 + j * cw + cw / 2 - 1.5 * ms, my = 10;
                p.px(g => {
                  for (let q = 0; q < 9; q++) {
                    g.fillStyle = q === j ? (fin ? (pv ? c.violet : c.accent) : c.gold) : Theme.a(c.ink, 0.14);
                    g.fillRect(mx + (q % 3) * ms + 0.5, my + Math.floor(q / 3) * ms + 0.5, ms - 1, ms - 1);
                  }
                });
                p.labelPx('x' + sub(j + 1), x0 + (j + 0.5) * cw, my + 3 * ms + 9, { align: 'center', size: 10.5, math: true, color: fin ? (pv ? c.violet : c.accent) : c.muted });
              }
              for (let i = 0; i < 7; i++) {
                const y = y0 + i * ch;
                let hl = null;
                if (st && (i === st.i || (st.op === 'swap' && i === st.j))) hl = ['gold', 0.2];
                else if (st && st.op === 'add' && i === st.j) hl = ['gold', 0.07];
                if (fin && zeroRow(i)) hl = ['accent', 0.22];
                if (hl) p.px(g => { g.fillStyle = Theme.a(hl[0], hl[1]); g.fillRect(x0 - 2, y + 1, cw * 9 + 4, ch - 2); });
                p.labelPx(k === 0 ? NAMES0[i] : CIRC[i], x0 - 8, y + ch / 2, { align: 'right', size: 11.5, color: fin && zeroRow(i) ? c.accent : c.muted });
                for (let j = 0; j < 9; j++) {
                  const v = M[i][j], s = LA.frac(v);
                  p.labelPx(s, x0 + (j + 0.5) * cw, y + ch / 2, { align: 'center', size: s.length > 3 ? 11 : 12.5, mono: true, color: Math.abs(v) < 1e-9 ? Theme.a(c.muted, 0.7) : c.ink });
                }
              }
              p.labelPx(k ? '第 ' + k + ' 步：' + st.text : '原来的约束矩阵：7 个方程 × 9 个格子', p.W / 2, y0 + 7 * ch + 18, { align: 'center', size: 12.5, color: c.ink2 });
              if (fin) p.labelPx('非零的行只有 6 行：秩 6；第 7 行是 0 = 0', p.W / 2, y0 + 7 * ch + 38, { align: 'center', size: 12.5, color: c.accent, bg: true });
            },
          });
          const sk = W.slider({ label: '步骤', min: 0, max: NSTEP, step: 1, value: 0, fmt: v => Math.round(v) + ' / ' + NSTEP, onInput: v => setK(Math.round(v)) });
          const bStep = W.btn('下一步', () => setK(Math.min(NSTEP, k + 1)), { small: true, icon: 'step' });
          const bAll = W.btn('做完', () => setK(NSTEP), { small: true, kind: 'quiet' });
          F1.controls.append(sk, bStep, bAll);
          const ro1 = W.readouts(s1.fig);
          const rNZ = W.readout('非零的行', { parent: ro1 });
          const rRk = W.readout('秩', { parent: ro1, color: 'violet' });
          const rFr = W.readout('自由的格子', { parent: ro1, color: 'accent' });
          const rDm = W.readout('幻方空间', { parent: ro1, color: 'accent' });
          function setK(q) {
            k = q; sk.value = q;
            const M = stateAt(k), nz = M.filter(r => r.some(v => Math.abs(v) > 1e-9)).length, fin = k === NSTEP;
            rNZ.set(String(nz));
            rRk.set(fin ? '6' : '?');
            rFr.set(fin ? FREE.map(f => 'x' + sub(f + 1)).join(' ') : '?');
            rDm.set(fin ? '9 − 6 = 3 维' : '?');
            if (fin && !done) {
              done = true;
              ctx.award('d3-three');
              more(ctx, s1.text, W.callout(null, { kind: 'good', title: '秩是 6', text: '七行里只有六行留下了主元，第七行全是 0。主元落在前 6 列，最后 3 列（最后一行的三个格子）是自由的：幻方空间 $9-6=3$ 维。' }));
            }
            p1.request();
          }
          setK(0);

          /* ---- 第二节：三个自由的格子 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '再看最简形（上一张图的最后一步）：紫色的 6 列各有一个主元，对应前两行的 6 个格子；朱色的 3 列是自由的，对应最后一行。',
            '最简形的每一行都在说：前两行的某一格 = 最后一行三个数的某个组合。例如第一行：$x_1=\\tfrac23x_7+\\tfrac23x_8-\\tfrac13x_9$。',
            '所以，**最后一行的三个数可以随便填，前两行的六个数被方程逼出来**。三个自由的格子——三维。',
            '右图拖动三个滑块。不管填什么，8 条线的和总是相等。试着把最后一行填成 8、1、6。',
          ]);
          let fr = [6, 2, 4], seenLo = false;
          const F2 = W.figure(s2.fig, { title: '填最后一行，定下全部', legend: [['gold', '自由的格子'], ['green', '行'], ['accent', '列'], ['violet', '对角线']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), x = fromFree(fr), S = lineSums(x);
              const cs = Math.min(70, (p.H - 80) / 3.5, (p.W - 120) / 3.9);
              const gx = p.W / 2 - 1.5 * cs, gy = Math.max(26, (p.H - 3 * cs) / 2 - 16);
              LINES.forEach((_, i) => {
                const g = lineGeom(gx, gy, cs, i), col = c[lineCol(i)];
                p.px(q => { q.strokeStyle = col; q.globalAlpha = 0.28; q.lineWidth = 1.4; q.beginPath(); q.moveTo(g.a[0], g.a[1]); q.lineTo(g.b[0], g.b[1]); q.stroke(); });
                p.labelPx(LA.frac(S[i], 6), g.lab[0], g.lab[1], { align: 'center', size: 12.5, mono: true, color: col, bg: true });
              });
              drawSquare(p, x, gx, gy, cs, {
                frac: true,
                fill: q => (FREE.includes(q) ? ['gold', 0.22] : null),
                color: q => (FREE.includes(q) ? 'gold' : null),
              });
              p.labelPx('算出来的', gx - 0.62 * cs - 8, gy + cs, { align: 'right', size: 11.5, color: c.muted });
              p.labelPx('自由', gx - 0.62 * cs - 8, gy + 2.5 * cs, { align: 'right', size: 11.5, color: c.gold });
            },
          });
          const mk = i => W.slider({ label: '$x_' + (FREE[i] + 1) + '$', min: -4, max: 14, step: 0.5, value: fr[i], color: 'gold', onInput: v => { fr[i] = v; upd2(); } });
          const sl = [0, 1, 2].map(mk);
          F2.controls.append(...sl);
          const ro2 = W.readouts(s2.fig);
          const rS = W.readout('8 条线的和', { parent: ro2 });
          const rSp = W.readout('最大 − 最小', { parent: ro2 });
          function upd2() {
            const x = fromFree(fr), S = lineSums(x);
            rS.set('都是 ' + LA.frac(S[0], 6));
            rSp.set(fx(Math.max(...S) - Math.min(...S)));
            if (!seenLo && fr[0] === 8 && fr[1] === 1 && fr[2] === 6) {
              seenLo = true;
              more(ctx, s2.text, W.callout(null, { kind: 'good', title: '洛书', text: '洛书 $\\begin{smallmatrix}4&9&2\\\\3&5&7\\\\8&1&6\\end{smallmatrix}$ 出现了：它也只是这个三维空间里的一个点。下一章会换一组更好看的"三个数"——中心和两个偏移，那时洛书的坐标是 $(5,3,1)$。' }));
            }
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 5 应用 · 化学：独立的反应有几个 ================= */
      {
        id: 'reactions', kind: 'world', tag: '化学', title: '独立的反应有几个',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '今天工业上的氢气，大多来自天然气的**水蒸气重整**：甲烷和水蒸气在高温和催化剂下反应。反应器里有 5 种物质：$\\mathrm{CH_4}$、$\\mathrm{H_2O}$、$\\mathrm{CO}$、$\\mathrm{CO_2}$、$\\mathrm{H_2}$。化学书上能写出好几个反应：',
          ]);
          text.appendChild(el('ol', { class: 'kn-rx' }, [
            '$R_1$：$\\mathrm{CH_4+H_2O\\to CO+3H_2}$（重整）',
            '$R_2$：$\\mathrm{CO+H_2O\\to CO_2+H_2}$（水煤气变换）',
            '$R_3$：$\\mathrm{CH_4+2H_2O\\to CO_2+4H_2}$',
            '$R_4$：$\\mathrm{CH_4+CO_2\\to 2CO+2H_2}$（干重整）',
          ].map(t => el('li', { html: U.md(t) }))));
          U.paras(text, [
            '把一个反应写成 5 维向量：生成的记正、消耗的记负，例如 $R_1=(-1,-1,1,0,3)$。反应排成的矩阵叫**化学计量矩阵**。',
            '1965 年，化学工程师**阿里斯**（Rutherford Aris）用线性代数整理化学反应体系，指出：**独立反应的个数，等于化学计量矩阵的秩**。这里秩只有 2：$R_3=R_1+R_2$，$R_4=R_1-R_2$。',
            '为什么不会更多？任何反应都要原子守恒：C、H、O 三种原子，反应前后一个不多、一个不少——3 个齐次方程。**所有配平的反应，正是"原子矩阵" $E$ 的核**：5 种物质、秩 3，核是 $5-3=2$ 维。',
            '右图就是这个二维的核（以 $R_1$、$R_2$ 的份数为坐标）。开关反应，看秩；拖动{x|金点}，在核里随便挑一点——它就是一个配平了的反应。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '反应 $\\in\\ker E$，$\\dim\\ker E=5-\\operatorname{rank}E=2$。不管写出多少个反应，反应器里各物质的变化只有两个自由度：模拟它，只需追踪两个"反应进度"。' });

          const SP = ['\\mathrm{CH_4}', '\\mathrm{H_2O}', '\\mathrm{CO}', '\\mathrm{CO_2}', '\\mathrm{H_2}'];
          const EM = [[1, 0, 1, 1, 0], [4, 2, 0, 0, 2], [0, 1, 1, 2, 0]];
          const R1 = [-1, -1, 1, 0, 3], R2 = [0, -1, -1, 1, 1];
          const RX = [[1, 0], [0, 1], [1, 1], [1, -1]];
          const NU = RX.map(([a, b]) => LA.add(LA.scale(R1, a), LA.scale(R2, b)));
          const on = [true, true, true, false];
          let g = [2, 1];
          function eqTex(nu) {
            const lhs = [], rhs = [];
            nu.forEach((v, i) => { if (Math.abs(v) < 1e-9) return; const a = Math.abs(v); (v < 0 ? lhs : rhs).push((Math.abs(a - 1) < 1e-9 ? '' : LA.texNum(a)) + SP[i]); });
            if (!lhs.length && !rhs.length) return '\\text{（什么也没发生）}';
            return (lhs.join('+') || '0') + '\\;\\longrightarrow\\;' + (rhs.join('+') || '0');
          }
          const F = W.figure(fig, { title: '配平的反应 = 原子矩阵的核（二维）', legend: [['gold', '你挑的反应'], ['blue', '选中的反应张成的'], ['accent', '核']] });
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 3.4, ymin: -2.45, ymax: 2.45, equal: true, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), v = p.v;
              p.rect(v.xmin, v.ymin, v.xmax - v.xmin, v.ymax - v.ymin, { fill: Theme.a('accent', 0.05), stroke: false });
              for (let k = -5; k <= 5; k++) {
                p.seg(k, -5, k, 5, { color: c.ink2, width: 1, alpha: k ? 0.1 : 0.35, glow: false });
                p.seg(-6, k, 6, k, { color: c.ink2, width: 1, alpha: k ? 0.1 : 0.35, glow: false });
              }
              const sel = NU.filter((_, i) => on[i]), rk = sel.length ? LA.rank(sel) : 0;
              if (rk === 2) p.rect(v.xmin, v.ymin, v.xmax - v.xmin, v.ymax - v.ymin, { fill: Theme.a('blue', 0.1), stroke: false });
              else if (rk === 1) { const d = unit(RX[on.indexOf(true)]); p.seg(-d[0] * 9, -d[1] * 9, d[0] * 9, d[1] * 9, { color: c.blue, width: 5, alpha: 0.45 }); }
              RX.forEach((q, i) => {
                p.vec(0, 0, q[0], q[1], { color: on[i] ? c.ink : c.ink2, width: on[i] ? 2.6 : 1.4, alpha: on[i] ? 0.95 : 0.4, dash: on[i] ? null : [4, 4] });
                p.label('R' + sub(i + 1), q[0], q[1], { dx: q[0] >= 0 ? 8 : -8, dy: q[1] >= 0 ? -10 : 12, align: q[0] >= 0 ? 'left' : 'right', size: 13, math: true, color: on[i] ? c.ink : c.muted, bg: true });
              });
              p.seg(0, 0, g[0], g[1], { color: c.gold, width: 1.4, dash: [4, 4], alpha: 0.7 });
              p.labelPx('横：R₁ 的份数　竖：R₂ 的份数', 12, 16, { size: 11.5, color: c.muted });
              p.labelPx('整个平面都在核里：每一点都是一个配平的反应', 12, 34, { size: 11.5, color: c.accent });
              const nu = LA.add(LA.scale(R1, g[0]), LA.scale(R2, g[1]));
              p.texPx('eq', eqTex(nu), p.W / 2, p.H - 22, { size: 15, bg: true });
            },
          });
          p.handle({ get: () => g, color: 'gold', set: (x, y) => { g = [Math.round(U.clamp(x, -3, 3)), Math.round(U.clamp(y, -2, 2))]; upd(); } });
          const tg = toggles(['$R_1$', '$R_2$', '$R_3$', '$R_4$'], on, () => upd());
          F.controls.append(tg);
          F.setCaption('金点只落在整数格点上。左右是反应物与生成物，系数由 $R_1$、$R_2$ 的份数算出。');
          const ro = W.readouts(fig);
          const rS = W.readout('选中的反应', { parent: ro });
          const rR = W.readout('秩 = 独立反应数', { parent: ro, color: 'blue' });
          const rA = W.readout('金点：C、H、O 的变化', { parent: ro, color: 'gold' });
          const rK = W.readout('$\\dim\\ker E$', { parent: ro, color: 'accent' });
          rK.set('5 − 3 = 2');
          function upd() {
            const sel = NU.filter((_, i) => on[i]);
            rS.set(String(sel.length));
            rR.set(String(sel.length ? LA.rank(sel) : 0));
            const nu = LA.add(LA.scale(R1, g[0]), LA.scale(R2, g[1]));
            rA.set(LA.mv(EM, nu).map(v => LA.fmt(v, 0)).join(', '));
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用 · 结构工程：麦克斯韦的桁架 ================= */
      {
        id: 'truss', kind: 'world', tag: '结构工程', title: '麦克斯韦的桁架',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '铁路桥、塔吊、屋顶的钢架，常常是一根根直杆在节点处铰接起来的**桁架**。杆只会被拉、被压；一个桁架会不会"晃"，要看杆够不够、放得对不对。',
            '1864 年，**麦克斯韦**（James Clerk Maxwell，就是写出电磁场方程组的那位）给出一个计数法则：平面上 $j$ 个节点的桁架，要稳固，至少需要 $b=2j-3$ 根杆。',
            '为什么是 $2j-3$？每个节点在平面上能朝 2 个方向动，一共 $2j$ 个未知的速度。每根杆给出一个齐次方程："这根杆的长度不变"——两端的速度在杆方向上的分量相等。',
            '满足全部方程的运动，组成这个 $b\\times2j$ 矩阵的**核**。整体平移（2 种）和整体转动（1 种）永远在核里——它们不改变任何杆长。核里要是还有别的，桁架就会变形：这叫**机构**。',
            '秩—零化度：$\\dim\\ker=2j-\\operatorname{rank}\\ge2j-b$。要让核只剩那 3 维，秩必须是 $2j-3$，所以至少要 $2j-3$ 根杆——这就是麦克斯韦法则。',
            '右图 5 个节点，需要 7 根杆。点一根杆，把它拆掉或装上；会动的方式会实时演示出来（{t|朱色}箭头是核里的那个运动）。',
            '再试试"数目对、却会动"：杆数是 7，可秩只有 6——左边那块多装了一根，右边的节点却只挂着一根杆。**只数方程的个数不够，要看秩**——和幻方一样。',
          ]);

          const P = [[0, 0], [1.2, 0], [2.4, 0], [0.6, 1.04], [1.8, 1.04]];
          const NM = ['A', 'B', 'C', 'D', 'E'];
          const CAND = [[0, 1], [1, 2], [3, 4], [0, 3], [1, 3], [1, 4], [2, 4], [0, 4], [2, 3]];
          const key = (a, b) => Math.min(a, b) + '-' + Math.max(a, b);
          const PRE = {
            miss: [[0, 1], [1, 2], [3, 4], [0, 3], [1, 3], [2, 4]],
            warren: [[0, 1], [1, 2], [3, 4], [0, 3], [1, 3], [1, 4], [2, 4]],
            trick: [[0, 1], [0, 3], [1, 3], [0, 4], [3, 4], [1, 4], [1, 2]],
          };
          let mode = 'miss', bars = new Set(PRE.miss.map(([a, b]) => key(a, b))), info = null, told = false, T = 0;
          const list = () => CAND.filter(([a, b]) => bars.has(key(a, b)));
          const F = W.figure(fig, { title: '5 个节点的平面桁架', legend: [['ink', '杆'], ['accent', '核里的运动（机构）']] });
          const p = new Plot(F.body, {
            xmin: -0.55, xmax: 2.95, ymin: -0.5, ymax: 1.5, equal: true, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C();
              const d = info && info.mech.length ? mechDisp(info.mech, T, 0.16) : null;
              const pos = P.map((q, i) => (d ? [q[0] + d[2 * i], q[1] + d[2 * i + 1]] : q));
              CAND.forEach(([a, b]) => {
                const has = bars.has(key(a, b));
                if (has) p.seg(pos[a][0], pos[a][1], pos[b][0], pos[b][1], { color: c.ink2, width: 4, alpha: 0.9, glow: false });
                else p.seg(P[a][0], P[a][1], P[b][0], P[b][1], { color: c.ink2, width: 1.3, alpha: 0.32, dash: [5, 5], glow: false });
              });
              if (info && info.mech.length) {
                const m = info.mech[0];
                let mx = 0; for (let i = 0; i < m.length; i += 2) mx = Math.max(mx, Math.hypot(m[i], m[i + 1]));
                pos.forEach((q, i) => { const v = [m[2 * i] / mx * 0.32, m[2 * i + 1] / mx * 0.32]; if (Math.hypot(v[0], v[1]) > 0.03) p.vec(q[0], q[1], v[0], v[1], { color: c.accent, width: 2.2, head: 8 }); });
              }
              pos.forEach((q, i) => { p.dot(q[0], q[1], { color: c.ink, r: 6 }); p.label(NM[i], q[0], q[1], { dy: i < 3 ? 17 : -17, align: 'center', size: 12, color: c.muted }); });
              const ok = info && !info.mech.length;
              p.labelPx(ok ? '稳固：核里只有平移和转动' : '会动：' + (info ? info.mech.length : 0) + ' 种机构', 12, 16, { size: 12.5, color: ok ? c.green : c.accent, bg: true });
              p.labelPx('点一根杆：拆掉 / 装上', 12, p.H - 14, { size: 11, color: c.muted });
            },
          });
          p.pointer({
            down: (x, y) => {
              const px = p.X(x), py = p.Y(y);
              let best = null, bd = 14;
              CAND.forEach(([a, b]) => { const dd = segDist(px, py, p.X(P[a][0]), p.Y(P[a][1]), p.X(P[b][0]), p.Y(P[b][1])); if (dd < bd) { bd = dd; best = key(a, b); } });
              if (!best) return;
              if (bars.has(best)) bars.delete(best); else bars.add(best);
              mode = null; seg.value = null; upd();
            },
          });
          const seg = W.seg([{ label: '少一根', value: 'miss' }, { label: '刚好 7 根', value: 'warren' }, { label: '数目对、却会动', value: 'trick' }], {
            value: mode, onChange: v => { mode = v; bars = new Set(PRE[v].map(([a, b]) => key(a, b))); upd(); },
          });
          F.controls.append(seg);
          F.setCaption('"刚好 7 根"是工程上常见的华伦式桁架。演示的变形幅度放大了；真正的机构在这个方向上可以自由地动。');
          const ro = W.readouts(fig);
          const rb = W.readout('杆数 $b$', { parent: ro });
          const rr = W.readout('秩', { parent: ro, color: 'violet' });
          const rk = W.readout('dim 核（$2j$ − 秩）', { parent: ro, color: 'accent' });
          const rm = W.readout('机构（核 − 3）', { parent: ro, color: 'accent' });
          U.loop((dt, t) => { T = t; if (info && info.mech.length) p.request(); });
          function upd() {
            const B = list();
            info = trussInfo(P, B);
            rb.set(B.length + '（需要 ' + (2 * P.length - 3) + '）');
            rr.set(String(info.rank));
            rk.set(String(info.ker));
            rm.set(String(info.mech.length));
            if (!told && B.length === 2 * P.length - 3 && info.mech.length) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'think', title: '数目对了，还是会动', text: '7 根杆、7 个方程，可秩只有 ' + info.rank + '：有一个方程是别的方程的组合（左边的四边形装了两根斜杆，多了一根），核于是多出一维。和幻方约束一样——**方程的个数说了不算，秩说了算。**' }));
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 医学影像：CT 里看不见的图案 ================= */
      {
        id: 'ghosts', kind: 'world', tag: '医学影像', title: 'CT 里看不见的图案',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            'CT（计算机断层扫描）让 X 射线从许多方向穿过身体，测出每条射线一路上被吸收了多少——也就是它经过的那些小格子的"密度"之和。再由这些读数反推每个小格子的密度，画出一张断面图。',
            '1971 年，英国工程师**豪斯菲尔德**（Godfrey Hounsfield）造的第一台 CT 扫描了第一位病人；1979 年，他和物理学家**科马克**（Allan Cormack）因此获得诺贝尔生理学或医学奖。',
            '把图像切成 $4\\times4=16$ 个小格，密度是 16 个未知数；每条射线的读数是其中几个之和。测量是一个线性映射：从 16 维送到"读数的个数"那么多维。',
            '只拍横、竖两个方向：8 条射线，可秩只有 7（横着的读数之和 = 竖着的读数之和 = 总密度）。核是 $16-7=9$ 维：有些"图案"加到图像上，所有读数一个都不变。',
            '1981 年，德国数学家**路易斯**（Alfred K. Louis）把这类图案称作"鬼影"（ghosts）：它们就是测量映射的核。',
            '右图开关射线的方向，再拖动滑块把一个鬼影加到图像上：图像变了，右边的读数一个也不变。四个方向全开：22 条射线，秩 15，仍剩一个鬼影。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '**读数相同的两张图，差一个核里的图案。**方向只有有限个时，数学上总有鬼影；真实的 CT 拍几百个角度，剩下的鬼影只是极细碎、忽正忽负的图案，再加上"密度不能为负"之类的常识，重建出的图像就可靠了。' });

          const n = 4, N = 16;
          const IMG = [1, 2, 2, 1, 2, 4, 3, 2, 2, 3, 5, 2, 1, 2, 2, 1];
          const DIRS = ['横', '竖', '↘', '↙'];
          const on = [true, true, false, false];
          function rays(d) {
            const R = [];
            if (d === 0) for (let r = 0; r < n; r++) { const v = new Array(N).fill(0); for (let c = 0; c < n; c++) v[r * n + c] = 1; R.push(v); }
            if (d === 1) for (let c = 0; c < n; c++) { const v = new Array(N).fill(0); for (let r = 0; r < n; r++) v[r * n + c] = 1; R.push(v); }
            if (d === 2) for (let k = -(n - 1); k <= n - 1; k++) { const v = new Array(N).fill(0); for (let r = 0; r < n; r++) { const c = r + k; if (c >= 0 && c < n) v[r * n + c] = 1; } R.push(v); }
            if (d === 3) for (let k = 0; k <= 2 * n - 2; k++) { const v = new Array(N).fill(0); for (let r = 0; r < n; r++) { const c = k - r; if (c >= 0 && c < n) v[r * n + c] = 1; } R.push(v); }
            return R;
          }
          const RAYS = [0, 1, 2, 3].map(rays);
          const FACT = [[[1, -1]], [[1], [-1]], [[1, 0], [0, -1]], [[0, 1], [-1, 0]]];
          const conv = (a, b) => {
            const h = a.length + b.length - 1, w = a[0].length + b[0].length - 1, o = Array.from({ length: h }, () => new Array(w).fill(0));
            a.forEach((ra, i) => ra.forEach((va, j) => { if (va) b.forEach((rb, k) => rb.forEach((vb, l) => { o[i + k][j + l] += va * vb; })); }));
            return o;
          };
          let t = 0, gi = 0, A = [], rank = 0, ghosts = [];
          function rebuild() {
            A = [0, 1, 2, 3].filter(d => on[d]).flatMap(d => RAYS[d]);
            rank = A.length ? LA.rank(A) : 0;
            let G = [[1]];
            [0, 1, 2, 3].forEach(d => { if (on[d]) G = conv(G, FACT[d]); });
            ghosts = [];
            for (let dr = 0; dr + G.length <= n; dr++) for (let dc = 0; dc + G[0].length <= n; dc++) {
              const v = new Array(N).fill(0);
              G.forEach((row, i) => row.forEach((x, j) => { v[(dr + i) * n + dc + j] = x; }));
              ghosts.push(v);
            }
            // 保险：不在核里（或个数不对）时退回零空间的基
            const okAll = ghosts.every(v => !A.length || LA.norm(LA.mv(A, v)) < 1e-9);
            if (!okAll || ghosts.length !== N - rank) ghosts = A.length ? LA.nullspace(A) : LA.eye(N);
            gi = gi % Math.max(1, ghosts.length);
          }
          rebuild();
          const cur = () => { const g = ghosts[gi] || new Array(N).fill(0); return IMG.map((v, i) => v + t * g[i]); };
          const F = W.figure(fig, { title: '4 × 4 的断面（示意）与它的读数', legend: [['ink', '密度'], ['accent', '鬼影'], ['violet', '读数']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: w => (w < 520 ? 250 : 320), grid: false, axes: false,
            draw(p) {
              const c = C(), img = cur(), g = ghosts[gi] || [], narrow = p.W < 520;
              const cs = narrow ? Math.min(46, (p.H - 40) / 4.1, p.W * 0.38 / 4) : Math.min(56, (p.H - 60) / 4.3, p.W * 0.4 / 4);
              const gx = narrow ? 10 : 26, gy = (p.H - 4 * cs) / 2 + (narrow ? 8 : 0), labW = narrow ? 18 : 26;
              // 像素
              p.px(q => {
                for (let k = 0; k < N; k++) {
                  const x = gx + (k % n) * cs, y = gy + Math.floor(k / n) * cs;
                  q.fillStyle = Theme.a(c.ink, U.clamp(img[k] / 6.5, 0, 1) * 0.85 + 0.03);
                  q.fillRect(x + 1, y + 1, cs - 2, cs - 2);
                }
              });
              // 射线
              const ctr = k => [gx + (k % n + 0.5) * cs, gy + (Math.floor(k / n) + 0.5) * cs];
              [0, 1, 2, 3].forEach(d => {
                if (!on[d]) return;
                RAYS[d].forEach(v => {
                  const ks = v.map((x, i) => (x ? i : -1)).filter(i => i >= 0);
                  const a = ctr(ks[0]), b = ctr(ks[ks.length - 1]);
                  let dx = b[0] - a[0], dy = b[1] - a[1], L0 = Math.hypot(dx, dy);
                  if (L0 < 1) { dx = d === 2 ? 1 : d === 3 ? -1 : d === 0 ? 1 : 0; dy = d === 2 || d === 3 ? 1 : d === 1 ? 1 : 0; L0 = Math.hypot(dx, dy); }
                  const ux = dx / L0, uy = dy / L0, e = cs * 0.62;
                  p.px(q => { q.strokeStyle = c.violet; q.globalAlpha = 0.4; q.lineWidth = 1; q.beginPath(); q.moveTo(a[0] - ux * e, a[1] - uy * e); q.lineTo(b[0] + ux * e, b[1] + uy * e); q.stroke(); });
                });
              });
              // 鬼影的格子
              if (Math.abs(t) > 0.001) p.px(q => {
                for (let k = 0; k < N; k++) {
                  if (!g[k]) continue;
                  const x = gx + (k % n) * cs, y = gy + Math.floor(k / n) * cs;
                  q.strokeStyle = c.accent; q.lineWidth = 2; q.globalAlpha = Math.min(1, Math.abs(t) * 2 + 0.3);
                  q.strokeRect(x + 3, y + 3, cs - 6, cs - 6);
                }
              });
              for (let k = 0; k < N; k++) {
                const [x, y] = ctr(k);
                p.labelPx(LA.fmt(img[k], 2), x, y, { align: 'center', size: Math.max(10, cs * 0.26), mono: true, color: img[k] > 3.4 ? c.panel : c.ink, weight: '500' });
              }
              // 读数
              const rx0 = gx + 4 * cs + (narrow ? 14 : 34), ry0 = gy - 2;
              const bw = Math.min(40, (p.W - rx0 - labW - 8) / 7), rh = Math.min(cs, 52);
              const b = A.length ? LA.mv(A, img) : [];
              let off = 0;
              p.labelPx(narrow ? '读数' : '读数（射线经过的密度之和）', rx0, ry0 - 4, { size: 11, color: c.muted, base: 'bottom' });
              [0, 1, 2, 3].forEach((d, k) => {
                const y = ry0 + 6 + k * rh, cnt = RAYS[d].length;
                p.labelPx(DIRS[d], rx0, y + rh * 0.38, { size: 12.5, color: on[d] ? c.violet : c.muted });
                for (let i = 0; i < cnt; i++) {
                  const bx = rx0 + labW + i * bw;
                  p.px(q => { q.strokeStyle = Theme.a(on[d] ? 'violet' : 'ink', on[d] ? 0.6 : 0.15); q.lineWidth = 1; q.strokeRect(bx + 1.5, y + 2.5, bw - 3, rh * 0.62); });
                  if (on[d]) p.labelPx(LA.fmt(b[off + i], 2), bx + bw / 2, y + 2 + rh * 0.31, { align: 'center', size: Math.min(12, bw * 0.42), mono: true, color: c.violet });
                }
                if (on[d]) off += cnt;
                else p.labelPx('未测', rx0 + labW + cnt * bw / 2, y + 2 + rh * 0.31, { align: 'center', size: 11, color: c.muted, bg: true });
              });
            },
          });
          const tg = toggles(DIRS, on, () => { rebuild(); upd(); });
          const sT = W.slider({ label: '加上鬼影', min: -1, max: 1, step: 0.05, value: 0, color: 'accent', onInput: v => { t = v; upd(); } });
          const bG = W.btn('换一个鬼影', () => { gi = (gi + 1) % Math.max(1, ghosts.length); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(tg, sT, bG);
          F.setCaption('数据是示意。朱框标出鬼影改动的格子：有的加、有的减，每条被测的射线上恰好抵消。');
          const ro = W.readouts(fig);
          const rm = W.readout('射线数', { parent: ro });
          const rr = W.readout('秩', { parent: ro, color: 'violet' });
          const rk = W.readout('鬼影（dim 核）', { parent: ro, color: 'accent' });
          const rd = W.readout('读数最大变化', { parent: ro, color: 'violet' });
          function upd() {
            rm.set(String(A.length)); rr.set(String(rank)); rk.set(String(N - rank));
            const d = A.length ? Math.max(...LA.mv(A, cur()).map((v, i) => Math.abs(v - LA.mv(A, IMG)[i]))) : 0;
            rd.set(fx(d, 3));
            bG.setLabel('换一个鬼影（' + (gi + 1) + ' / ' + ghosts.length + '）', 'refresh');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 趣题：多余的那一条 ================= */
      {
        id: 'redundant', kind: 'puzzle', title: '多余的那一条',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '幻方的 8 条要求里藏着一条多余的：只要其余 7 条成立，它就自动成立。**是哪一条？**',
          ]);
          W.quiz(text, {
            q: '拿掉哪一条，满足要求的数阵一个也不会多出来？',
            options: ['只能是第一行', '只能是一条对角线', '任何一行、任何一列都行', '哪一条都不多余'], answer: 2, cols: 2,
            explain: '任何一行或一列都行——"多余"的不是某一条线，而是行与列之间的一个关系。右图自己验证。',
            wrongExplain: '答案是：任何一行、任何一列都行。右图把各条线一一拿掉看看。',
          });
          U.paras(text, [
            '右图点一条线，把它拿掉（再点一下放回去）。读数实时算出剩下 7 条要求的秩和解空间的维数；按"随机试一个"，会找一个满足其余 7 条的数阵，看看被拿掉的那条线是不是自动相等。',
          ]);
          W.reveal(text, {
            label: '为什么是行和列，不是对角线',
            text: [
              '设除了第一行，其余 7 条线的和都等于 $s$。三列之和是 $3s$，它等于 9 个数的总和，也等于三行之和 = 第一行 + $2s$。于是第一行 = $s$：它自动成立。拿掉的是哪一行、哪一列，道理都一样。',
              '对角线不在这个关系里。拿掉一条对角线，剩下"行、列都相等，再加一条对角线"，解空间从 3 维变成 4 维：比如 $\\begin{smallmatrix}6&8&1\\\\1&6&8\\\\8&1&6\\end{smallmatrix}$，行、列和副对角线都是 15，主对角线却是 18。',
            ],
            onReveal: () => {
              const tmp = el('div');
              U.paras(tmp, [
                '所以"多余的那一条"其实是一个关系：$(\\text{行}_1+\\text{行}_2+\\text{行}_3)-(\\text{列}_1+\\text{列}_2+\\text{列}_3)=0$。它是约束矩阵各行之间的一个线性关系——第六章会把这样的关系也看成一个子空间（左零空间）。',
                '4×4 也一样：10 条线、9 个方程，秩 8，也恰好多出一条。',
              ]);
              more(ctx, text, Array.from(tmp.children));
            },
          });

          const CE = { 6: [6, 8, 1, 1, 6, 8, 8, 1, 6], 7: [1, 8, 6, 8, 6, 1, 6, 1, 8] };
          let off = -1, vals = MG.LOSHU.flat(), tried = new Set(), told = false, info = null;
          const rnd = LA.rng(20251209);
          function analyze() {
            const keep = [...Array(8).keys()].filter(i => i !== off), A = consOf(keep);
            const rk = LA.rank(A);
            info = { eqs: A.length, rank: rk, dim: 9 - rk, A };
          }
          analyze();
          const F = W.figure(fig, { title: '点一条线，把它拿掉', legend: [['green', '行'], ['accent', '列'], ['violet', '对角线']] });
          let geo = null;
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), S = lineSums(vals);
              const cs = Math.min(72, (p.H - 86) / 3.4, (p.W - 120) / 3.8);
              const gx = p.W / 2 - 1.5 * cs, gy = Math.max(34, (p.H - 3 * cs) / 2 - 14);
              geo = { gx, gy, cs };
              const others = S.filter((_, i) => i !== off), ref = others[0];
              LINES.forEach((_, i) => {
                const g = lineGeom(gx, gy, cs, i), col = c[lineCol(i)], gone = i === off;
                p.px(q => {
                  q.strokeStyle = gone ? c.muted : col; q.globalAlpha = gone ? 0.6 : 0.55; q.lineWidth = gone ? 1.4 : 2.2;
                  q.setLineDash(gone ? [5, 5] : []); q.beginPath(); q.moveTo(g.a[0], g.a[1]); q.lineTo(g.b[0], g.b[1]); q.stroke(); q.setLineDash([]);
                });
                const bad = gone && Math.abs(S[i] - ref) > 1e-6;
                p.labelPx((gone ? '✕ ' : '') + LA.fmt(S[i], 2), g.lab[0], g.lab[1], { align: 'center', size: 12.5, mono: true, color: bad ? c.accent : gone ? c.muted : col, bg: true });
              });
              drawSquare(p, vals, gx, gy, cs, { dec: 2 });
              const msg = off < 0 ? '8 条线都在：洛书' : info.dim === 3 ? '拿掉' + ['第一行', '第二行', '第三行', '第一列', '第二列', '第三列', '主对角线', '副对角线'][off] + '：解空间仍是 3 维' : '拿掉对角线：解空间变成 ' + info.dim + ' 维';
              p.labelPx(msg, p.W / 2, 16, { align: 'center', size: 12.5, color: off >= 0 && info.dim > 3 ? c.accent : c.ink2, bg: true });
            },
          });
          p.pointer({
            down: (x, y) => {
              if (!geo) return;
              const px = p.X(x), py = p.Y(y);
              let best = -1, bd = 12;
              LINES.forEach((_, i) => { const g = lineGeom(geo.gx, geo.gy, geo.cs, i); const d = segDist(px, py, g.a[0], g.a[1], g.b[0], g.b[1]); if (d < bd) { bd = d; best = i; } });
              if (best < 0) return;
              setOff(best === off ? -1 : best);
            },
          });
          const bRand = W.btn('随机试一个', () => randomTry(), { small: true, icon: 'refresh' });
          const bBack = W.btn('全部放回', () => setOff(-1), { small: true, kind: 'quiet', icon: 'undo' });
          F.controls.append(bRand, bBack);
          F.setCaption('点格子外面的线头也可以。被拿掉的线画成虚线；它的和若与其余的不同，标成朱色。');
          const ro = W.readouts(fig);
          const rOff = W.readout('拿掉的', { parent: ro });
          const rE = W.readout('剩下的方程', { parent: ro });
          const rR = W.readout('秩', { parent: ro, color: 'violet' });
          const rD = W.readout('解空间', { parent: ro, color: 'accent' });
          function setOff(i) {
            off = i;
            analyze();
            vals = i >= 6 ? CE[i].slice() : MG.LOSHU.flat();
            if (i >= 0) tried.add(i);
            upd();
          }
          function randomTry() {
            const N0 = LA.nullspace(info.A);
            let v = new Array(9).fill(0);
            N0.forEach(b => { const w = Math.round((rnd() * 8 - 4) * 2) / 2; v = LA.add(v, LA.scale(b, w)); });
            vals = v.map(x => Math.round(x * 100) / 100);
            if (LA.norm(LA.mv(info.A, vals)) > 1e-6) vals = v;
            if (off >= 0) tried.add(off);
            upd();
          }
          function upd() {
            rOff.set(off < 0 ? '—' : ['行₁', '行₂', '行₃', '列₁', '列₂', '列₃', '↘', '↙'][off]);
            rE.set(String(info.eqs));
            rR.set(String(info.rank));
            rD.set(info.dim + ' 维');
            const rowcol = [...tried].some(i => i < 6), diag = [...tried].some(i => i >= 6);
            if (!told && rowcol && diag) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '你找到了', text: '拿掉任何一行或一列，秩仍是 6、解空间仍是 3 维：它是多余的。拿掉一条对角线，秩降到 5，多出一维——对角线一条也少不得。' }));
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 高观点：把核压成一个点 ================= */
      {
        id: 'quotient', kind: 'deep', title: '把核压成一个点',
        render(body, ctx) {
          /* ---- 第一节：平行线 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '核里的向量对输出毫无影响。那么，"只差一个核里的向量"的两个输入，何不干脆看成**同一个**？这样得到的新空间，和像是什么关系？' });
          U.paras(s1.text, [
            '例子：$f(x,y)=x+2y$，从平面送到数轴。核是直线 $x+2y=0$。',
            '与核平行的每一条直线 $x+2y=c$ 上，所有的点都被送到同一个数 $c$。平面被这些平行线分成一条一条，每一条叫一个**陪集**：$\\vec x+\\ker f$。',
            '把每一条平行线当作一个"点"，这些"点"组成的新空间叫**商空间**，记作 $V/\\ker f$。它们也能相加、伸缩：从两条线上各取一点相加，落在哪一条线上，与取的是哪两点无关。',
            '右图拖动"压扁"滑块：每条平行线缩成一个点，平面缩成一条线——它和像（所有的输出 $c$）恰好一一对应。',
          ]);
          W.keybox(s1.text, { title: '商空间与像', tex: 'V/\\ct{\\ker f}\\;\\cong\\;\\cb{\\operatorname{im}f},\\qquad \\dim\\cb{\\operatorname{im}f}=\\dim V-\\dim\\ct{\\ker f}', note: '每条平行线是 1 维，压掉它们，2 维的平面只剩 $2-1=1$ 维。秩—零化度定理换一个说法。' });
          U.paras(s1.text, [
            '拖动两个{x|金点}。它们落在同一条平行线上，恰好是 $\\vec x-\\vec y$ 在核里的时候——这时 $f(\\vec x)=f(\\vec y)$。',
          ]);

          const KD = unit([2, -1]), f = q => q[0] + 2 * q[1];
          let X = [1.4, 0.6], Y = [-1.3, 1.1], s = 0;
          const dispP = q => LA.sub(q, LA.scale(KD, s * LA.dot(q, KD)));
          const F1 = W.figure(s1.fig, { title: '$f(x,y)=x+2y$：平行线与它们的"点"', legend: [['gold', '$\\vec x,\\vec y$'], ['accent', '核'], ['violet', '压扁后的线 ≅ 像']] });
          const p1 = new Plot(F1.body, {
            xmin: -4, xmax: 4, ymin: -2.8, ymax: 2.8, equal: true, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), Lh = 7 * (1 - s) + 0.001, TD = unit([1, 2]);
              for (let cc = -8; cc <= 8; cc++) {
                const base = LA.scale([1, 2], cc / 5);
                const a = LA.add(base, LA.scale(KD, -Lh)), b = LA.add(base, LA.scale(KD, Lh));
                const hot = Math.abs(cc - f(X)) < 1e-9 || Math.abs(cc - f(Y)) < 1e-9;
                if (cc === 0) p.seg(a[0], a[1], b[0], b[1], { color: c.accent, width: 2.6 });
                else p.seg(a[0], a[1], b[0], b[1], { color: c.ink2, width: 1, alpha: hot ? 0.5 : 0.2, glow: false });
              }
              [X, Y].forEach(q => {
                const cc = f(q), base = LA.scale([1, 2], cc / 5);
                const a = LA.add(base, LA.scale(KD, -Lh)), b = LA.add(base, LA.scale(KD, Lh));
                p.seg(a[0], a[1], b[0], b[1], { color: c.gold, width: 1.6, alpha: 0.7, dash: [6, 4] });
              });
              if (s > 0.02) {
                p.group(U.smooth(s * 1.5), () => {
                  p.seg(-TD[0] * 5, -TD[1] * 5, TD[0] * 5, TD[1] * 5, { color: c.violet, width: 2.6 });
                  for (let cc = -6; cc <= 6; cc += 2) { const q = LA.scale([1, 2], cc / 5); p.dot(q[0], q[1], { color: c.violet, r: 3.5, glow: false }); p.label(String(cc), q[0], q[1], { dx: 10, dy: 2, size: 11, mono: true, color: c.violet }); }
                });
              }
              [[X, 'x'], [Y, 'y']].forEach(([q, nm]) => { const d = dispP(q); p.dot(d[0], d[1], { color: c.gold, r: 6 }); p.label(nm, d[0], d[1], { dx: 10, dy: -12, size: 15, math: true, color: c.gold, bg: true }); });
              const kl = LA.scale(KD, Math.min(3.2, Lh));
              p.label(s > 0.97 ? '核 → 原点这一个点' : '核：x + 2y = 0', kl[0], kl[1], { dx: 6, dy: 14, size: 12, color: c.accent, bg: true });
            },
          });
          [0, 1].forEach(i => p1.handle({
            color: 'gold', r: 6.5, hidden: () => s > 0.02,
            get: () => (i ? Y : X),
            set: (x, y) => { const q = [Math.round(U.clamp(x, -3.8, 3.8) * 5) / 5, Math.round(U.clamp(y, -2.6, 2.6) * 5) / 5]; if (i) Y = q; else X = q; upd1(); },
          }));
          const sS = W.slider({ label: '压扁', min: 0, max: 1, step: 0.01, value: 0, fmt: v => Math.round(v * 100) + '%', onInput: v => { s = v; upd1(); } });
          const bSame = W.btn('把 $\\vec y$ 挪到 $\\vec x$ 那条线上', () => { const d = (f(X) - f(Y)) / 5; Y = [Y[0] + d, Y[1] + 2 * d]; Y = Y.map(v => Math.round(v * 100) / 100); upd1(); }, { small: true, kind: 'quiet' });
          F1.controls.append(sS, bSame);
          const ro1 = W.readouts(s1.fig);
          const rfx = W.readout('$f(\\vec x)$', { parent: ro1, color: 'gold' });
          const rfy = W.readout('$f(\\vec y)$', { parent: ro1, color: 'gold' });
          const rin = W.readout('$\\vec x-\\vec y$ 在核里？', { parent: ro1, color: 'accent' });
          const rdm = W.readout('商空间的维数', { parent: ro1, color: 'violet' });
          rdm.set('2 − 1 = 1');
          function upd1() {
            rfx.set(fx(f(X))); rfy.set(fx(f(Y)));
            rin.set(Math.abs(f(X) - f(Y)) < 1e-9 ? '是' : '否');
            p1.request();
          }
          upd1();

          /* ---- 第二节：数阵模掉幻方 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '回到 3×3 数阵（9 维）。约束矩阵 $A$ 把一个数阵送到 7 个读数：其余 7 条线的和各减去第一行的和。它的核是幻方。',
            '两个数阵读数相同，恰好是它们差一个幻方的时候。右图从 1, 2, …, 9 顺着排的数阵出发，用三个滑块给它加上一个幻方（中心 $c$、偏移 $a$、$b$，第四章细讲）：九个数都变了，7 个读数一个不变。',
            '所以"一个数阵离幻方差多少"，只看它在商空间 $\\mathbb R^9/\\{\\text{幻方}\\}$ 里是哪一点。这个商空间是 $9-3=6$ 维的——正好是像的维数，也就是秩 6。',
          ]);
          W.callout(s2.text, { kind: 'deep', title: '再往前一步', text: '"把等价的东西看成一个"是数学里反复出现的想法：钟表上的 14 点就是 2 点（模 12），分数 $\\tfrac12=\\tfrac24$。线性代数里，模掉的是一个子空间。' });
          const BASE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
          let cab = [0, 0, 0];
          const curArr = () => LA.add(BASE, MG.LUCAS(cab[0], cab[1], cab[2]).flat());
          const reads = v => { const S = lineSums(v); return S.slice(1).map(x => x - S[0]); };
          const R0 = reads(BASE);
          const F2 = W.figure(s2.fig, { title: '加上一个幻方，读数不变', legend: [['gold', '数阵'], ['violet', '7 个读数（像里的一点）']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), v = curArr(), R = reads(v);
              const cs = Math.min(64, (p.H - 60) / 3.3, p.W * 0.42 / 3);
              const gx = Math.max(18, p.W * 0.3 - 1.5 * cs), gy = (p.H - 3 * cs) / 2;
              drawSquare(p, v, gx, gy, cs, { dec: 1, color: () => 'gold', fill: () => ['gold', 0.1] });
              p.labelPx('数阵', gx + 1.5 * cs, gy - 12, { align: 'center', size: 12, color: c.muted });
              const rx = Math.min(p.W - 150, gx + 3 * cs + 50), names = ['行₂', '行₃', '列₁', '列₂', '列₃', '↘', '↙'], rh = Math.min(26, (p.H - 40) / 7.5), ry = (p.H - 7 * rh) / 2;
              p.arrow(p.ix(gx + 3 * cs + 10), p.iy(p.H / 2), p.ix(rx - 14), p.iy(p.H / 2), { color: c.ink2, width: 1.3, head: 7, glow: false });
              p.labelPx('A', (gx + 3 * cs + rx) / 2 - 2, p.H / 2 - 12, { align: 'center', size: 15, math: true, color: c.ink2 });
              R.forEach((x, i) => {
                const y = ry + (i + 0.5) * rh;
                p.labelPx(names[i] + ' − 行₁', rx, y, { size: 11.5, color: c.muted });
                p.labelPx(LA.fmt(x, 2), rx + 92, y, { size: 13.5, mono: true, color: c.violet, weight: '500' });
              });
            },
          });
          const mk = (i, lab) => W.slider({ label: lab, min: -5, max: 5, step: 0.5, value: 0, onInput: v => { cab[i] = v; upd2(); } });
          F2.controls.append(mk(0, '$c$'), mk(1, '$a$'), mk(2, '$b$'));
          const ro2 = W.readouts(s2.fig);
          const rM = W.readout('加上的幻方 $(c,a,b)$', { parent: ro2, color: 'gold' });
          const rD = W.readout('读数的变化', { parent: ro2, color: 'violet' });
          function upd2() {
            rM.set('(' + cab.map(v => LA.fmt(v, 1)).join(', ') + ')');
            rD.set(fx(Math.max(...reads(curArr()).map((x, i) => Math.abs(x - R0[i]))), 3));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 10 挑战：核与像练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '核与像练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五道题：维数、影子、核里的向量、4×4 幻方、桁架。',
            '每道题第一次就答对，记一分：五分 ✦✦✦，四分 ✦✦，其余 ✦。',
          ]);
          const TJ = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
          const TB = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5], [0, 4], [1, 3]];
          const TI = trussInfo(TJ, TB);
          const D4 = MG.DURER.flat(), L4 = MG.lines(4);
          const QS = [
            { kind: 'num', q: '一个 $4\\times7$ 的矩阵，秩是 4。它的核是几维？', label: '$\\dim\\ker A=$', ans: 3, hint: '秩 + 零化度 = 列数。', sol: '7 列，秩 4：$\\dim\\ker A=7-4=3$。右图：4 列是新方向，3 列凑得出。' },
            { kind: 'mc', q: '太阳斜照，把三维空间沿光线投到地面上（第一幕的影子）。这个映射的**核**是什么？', options: ['地面这个平面', '沿光线方向、过原点的直线', '只有原点', '整个空间'], answer: 1, cols: 2, explain: '沿光线方向的向量，影子都缩成原点的影子。像是整个地面（2 维），核是那条光线（1 维）：$2+1=3$。' },
            { kind: 'mc', q: '$A=\\begin{bmatrix}1&2&-1\\\\2&4&-2\\end{bmatrix}$。哪一个向量在 $\\ker A$ 里？', options: ['$(1,1,1)$', '$(2,-1,0)$', '$(1,2,-1)$', '$(0,1,1)$'], answer: 1, cols: 2, explain: '$1\\cdot2+2\\cdot(-1)+(-1)\\cdot0=0$，第二行同理。第二行是第一行的 2 倍，秩 1，核是 $3-1=2$ 维的平面 $x+2y-z=0$（右图朱色）。' },
            { kind: 'num', q: '4×4 幻方：16 个格子、10 条线（4 行、4 列、2 条对角线），写成 9 个方程（其余 9 条都等于第一行），秩是 8。4×4 幻方组成的空间是几维？', label: '维数 =', ans: 8, hint: '核的维数 = 未知数个数 − 秩。', sol: '$16-8=8$ 维。9 个方程里又有一条多余（还是"行之和 = 列之和"）。右图是丢勒 1514 年《忧郁 I》里的幻方，它是这个 8 维空间里的一点。' },
            { kind: 'mc', q: '右图的平面桁架有 6 个节点、9 根杆（$9=2\\times6-3$），它的矩阵秩是 ' + TI.rank + '。它有几种变形的方式（机构）？', options: ['0 种：杆数够了', '1 种', '2 种', '3 种'], answer: 1, cols: 2, explain: '核的维数 $=2\\times6-' + TI.rank + '=' + TI.ker + '$；减去整体平移、转动的 3 维，还剩 ' + TI.mech.length + ' 种机构。左边的方格装了两根斜杆（多一根），右边的方格一根也没有——它会被推歪（右图朱色箭头）。' },
          ];
          let qi = 0, score = 0, revealed = false;
          const view = { yaw: -0.6, pitch: 0.4 };
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C();
              if (qi === 0) {
                const bw = Math.min(54, (p.W - 60) / 7), x0 = (p.W - 7 * bw) / 2, y0 = p.H / 2 - bw / 2;
                for (let j = 0; j < 7; j++) {
                  const col = !revealed ? null : j < 4 ? 'violet' : 'accent';
                  p.px(g => { g.fillStyle = col ? Theme.a(col, 0.45) : Theme.a(c.ink, 0.06); g.fillRect(x0 + j * bw + 2, y0, bw - 4, bw); g.strokeStyle = Theme.a(c.ink, 0.3); g.strokeRect(x0 + j * bw + 2.5, y0 + 0.5, bw - 5, bw - 1); });
                  p.labelPx('a' + sub(j + 1), x0 + (j + 0.5) * bw, y0 + bw / 2, { align: 'center', size: 15, math: true, color: c.ink });
                }
                p.labelPx('7 列', p.W / 2, y0 - 22, { align: 'center', size: 13, color: c.muted });
                if (revealed) {
                  p.labelPx('新方向：4（秩）', x0 + 2 * bw, y0 + bw + 22, { align: 'center', size: 13, color: c.violet });
                  p.labelPx('凑得出：3（核）', x0 + 5.5 * bw, y0 + bw + 22, { align: 'center', size: 13, color: c.accent });
                }
              } else if (qi === 1 || qi === 2) {
                const cam = LA.camFit(p, view, { fit: 2.3, center: [0, 0, 0.4] });
                if (qi === 1) {
                  const d = unit([0.55, 0.35, 0.75]);
                  for (let k = -4; k <= 4; k++) {
                    const u = k * 0.5;
                    LA.line3(p, cam, [[u, -2, 0], [u, 2, 0]], { color: c.ink2, width: 1, alpha: 0.14, glow: false });
                    LA.line3(p, cam, [[-2, u, 0], [2, u, 0]], { color: c.ink2, width: 1, alpha: 0.14, glow: false });
                  }
                  LA.poly3(p, cam, [[-2, -2, 0], [2, -2, 0], [2, 2, 0], [-2, 2, 0]], { fill: c.violet, fillAlpha: revealed ? 0.12 : 0.04 });
                  const top = [-0.6, 0.3, 1.3], tip = [top[0] - top[2] * d[0] / d[2], top[1] - top[2] * d[1] / d[2], 0];
                  LA.line3(p, cam, [[-0.6, 0.3, 0], top], { color: c.gold, width: 3 });
                  LA.line3(p, cam, [[-0.6, 0.3, 0], tip], { color: c.violet, width: 4, alpha: 0.8 });
                  LA.line3(p, cam, [tip, LA.add(top, LA.scale(d, 0.6))], { color: c.ink2, width: 1.2, dash: [4, 4], alpha: 0.6 });
                  if (revealed) {
                    LA.line3(p, cam, [LA.scale(d, -1.2), LA.scale(d, 2.2)], { color: c.accent, width: 2.8 });
                    const e = cam.P(...LA.scale(d, 2.2));
                    p.labelPx('核：光线方向的直线', e[0] + 8, e[1], { size: 12, color: c.accent, bg: true });
                  }
                  LA.dot3(p, cam, 0, 0, 0, { color: c.ink, r: 4, glow: false });
                } else {
                  LA.axes3(p, cam, { len: 1.8, alpha: 0.3, mono: true });
                  if (revealed) {
                    const u1 = unit([2, -1, 0]), u2 = unit(LA.cross([1, 2, -1], u1)), R = 1.7;
                    LA.poly3(p, cam, [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => LA.add(LA.scale(u1, a * R), LA.scale(u2, b * R))), { fill: c.accent, fillAlpha: 0.16, color: Theme.a('accent', 0.6), width: 1 });
                  }
                  const opts = [[1, 1, 1], [2, -1, 0], [1, 2, -1], [0, 1, 1]];
                  opts.forEach((v, i) => {
                    const w = LA.scale(v, 0.6), hot = revealed && i === 1;
                    LA.arrow3(p, cam, [0, 0, 0], w, { color: hot ? c.accent : c.gold, width: hot ? 3 : 2.2, alpha: revealed && !hot ? 0.45 : 1 });
                    const e = cam.P(w[0], w[1], w[2]);
                    p.labelPx('ABCD'[i], e[0] + 7, e[1] - 7, { size: 13, weight: '700', color: hot ? c.accent : c.gold, bg: true });
                  });
                }
                p.labelPx('拖动画面可以旋转', 14, p.H - 14, { size: 11, color: c.muted });
              } else if (qi === 3) {
                const cs = Math.min(52, (p.H - 70) / 4.4), gx = p.W / 2 - 2 * cs, gy = (p.H - 4 * cs) / 2 - 6;
                L4.forEach((l, i) => {
                  const a = l[0], b = l[3], ctr = k => [gx + (k % 4 + 0.5) * cs, gy + (Math.floor(k / 4) + 0.5) * cs];
                  const A0 = ctr(a), B0 = ctr(b), dx = B0[0] - A0[0], dy = B0[1] - A0[1], dl = Math.hypot(dx, dy), e = 0.5 * cs;
                  const col = c[i < 4 ? 'green' : i < 8 ? 'accent' : 'violet'];
                  p.px(g => { g.strokeStyle = col; g.globalAlpha = 0.3; g.lineWidth = 1.3; g.beginPath(); g.moveTo(A0[0] - dx / dl * e, A0[1] - dy / dl * e); g.lineTo(B0[0] + dx / dl * e, B0[1] + dy / dl * e); g.stroke(); });
                });
                drawSquare(p, D4, gx, gy, cs, { n: 4, dec: 0, fill: k => (k === 13 || k === 14 ? ['gold', 0.2] : null) });
                p.labelPx('丢勒《忧郁 I》（1514）：每条线的和都是 34', p.W / 2, gy - 14, { align: 'center', size: 12, color: c.muted });
                if (revealed) p.labelPx('16 个格子 − 秩 8 = 8 维', p.W / 2, gy + 4 * cs + 22, { align: 'center', size: 14, color: c.accent, bg: true });
              } else {
                const sc = Math.min((p.W - 80) / 2, (p.H - 90) / 1), ox = (p.W - 2 * sc) / 2, oy = p.H / 2 + sc / 2;
                const X = q => ox + q[0] * sc, Y = q => oy - q[1] * sc;
                TB.forEach(([a, b]) => p.px(g => { g.strokeStyle = c.ink2; g.lineWidth = 3.2; g.globalAlpha = 0.9; g.beginPath(); g.moveTo(X(TJ[a]), Y(TJ[a])); g.lineTo(X(TJ[b]), Y(TJ[b])); g.stroke(); }));
                if (revealed && TI.mech.length) {
                  const m = TI.mech[0]; let mx = 0; for (let i = 0; i < m.length; i += 2) mx = Math.max(mx, Math.hypot(m[i], m[i + 1]));
                  TJ.forEach((q, i) => { const v = [m[2 * i] / mx * 0.3 * sc, -m[2 * i + 1] / mx * 0.3 * sc]; if (Math.hypot(v[0], v[1]) > 3) p.seg(p.ix(X(q)), p.iy(Y(q)), p.ix(X(q) + v[0]), p.iy(Y(q) + v[1]), { color: c.accent, width: 2.2, arrow: true, head: 8 }); });
                }
                TJ.forEach(q => p.dot(p.ix(X(q)), p.iy(Y(q)), { color: c.ink, r: 6 }));
                p.labelPx('6 个节点、9 根杆', p.W / 2, 18, { align: 'center', size: 12, color: c.muted });
              }
            },
          });
          LA.orbit(p, view);
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; revealed = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'kn-q' });
            if (q.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + q.q);
              W.numInput(box, {
                label: q.label, answer: q.ans, tol: 1e-6, placeholder: '一个整数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + q.hint : '答案是 ' + q.ans); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + q.q, options: q.options, answer: q.answer, cols: q.cols, explain: q.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            revealed = true;
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
            const els = [];
            if (QS[i].kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: QS[i].sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            if (els.length) more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, ask(i)); }
          function result() {
            const stars = score >= 5 ? 3 : score === 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '五题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '核、像和维数公式，你都看得清清楚楚。' : '再做一遍：先数列数，再找秩，剩下的就是核。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 11 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：9 − 6 = 3',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到幻方。9 个格子是 9 个未知数；8 条线的和都相等，是 7 个齐次方程。**幻方，就是约束矩阵的核。**',
              '秩—零化度定理：$\\dim\\ker A=9-\\operatorname{rank}A$。消元算出秩是 ' + RF.rank + '——三行之和等于三列之和，7 个方程里有一条多余。所以幻方空间是 **' + (9 - RF.rank) + ' 维**：随便填最后一行，其余六格就被逼出来。',
              '还差一步：说"三维"，就该有三个坐标。哪三个数最好用？洛书在这三个坐标下是什么？下一章：数一数维数。',
            ],
            extra(text) {
              W.keybox(text, { title: '这一章的一句话', tex: '\\cb{\\operatorname{rank}A}+\\ct{\\dim\\ker A}=n,\\quad 9=\\cb{6}+\\ct{3}', note: '每一列不是给像添一维，就是给核添一维。' });
            },
            notes: [
              '**核** $\\ker A=\\{\\vec x:A\\vec x=\\vec 0\\}$：被压成零的输入，一个子空间。$A\\vec x=A\\vec y\\iff\\vec x-\\vec y\\in\\ker A$。',
              '**像** $\\operatorname{im}A$：所有输出，也就是列空间；维数是秩。影子：像是地面，核是光线方向。',
              '**秩—零化度** $\\operatorname{rank}A+\\dim\\ker A=n$：逐列看，新方向进像，凑得出的进核。西尔维斯特 1884 年命名零化度（nullity）。',
              '**幻方** $7\\times9$ 约束矩阵，秩 6：$(\\text{行}_1+\\text{行}_2+\\text{行}_3)-(\\text{列}_1+\\text{列}_2+\\text{列}_3)=0$ 让一条约束多余；任何一行、一列都可以拿掉，对角线不行。',
              '**化学**（阿里斯 1965）：独立反应数 = 化学计量矩阵的秩；配平的反应 = 原子矩阵的核，$5-3=2$ 维。',
              '**桁架**（麦克斯韦 1864）：$b=2j-3$ 根杆；能动的方式是核去掉整体平移与转动。数目对了，秩不够照样会动。',
              '**CT 的鬼影**（路易斯 1981）：测量映射的核，读数相同的图差一个鬼影；4×4、四个方向仍剩 1 个。',
              '**商空间** $V/\\ker f\\cong\\operatorname{im}f$：把只差一个核向量的输入看成同一个。',
            ],
            next: '下一章：数一数维数。基、维数与坐标——幻方空间的一组基是全 1 方阵和两个"每条线和为 0"的幻方，洛书的坐标是 $(5,3,1)$。',
          });
        },
      },
    ],
  });
})();
