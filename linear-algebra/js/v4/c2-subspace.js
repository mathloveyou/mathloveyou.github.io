/* =========================================================
   《纵横》附卷 · 第二章 空间里的小空间（子空间）
   ---------------------------------------------------------
   幕表：
    1 grassmann · story     · 没人读懂的书（格拉斯曼 1844《线性扩张论》、1873–1877《梨俱吠陀》、1876 图宾根荣誉博士）
    2 closed    · lesson    · 关得住的一块                         → 卡 d2-test
    3 nullset   · lesson    · 右边是 0 的方程组                     → 卡 d2-null
      film      · film      · 长镜头：空间里的小空间（js/v4/films/f2-subspace.js，插在 nullset 之后）
    4 magicsub  · lesson    · 幻方是 9 维空间里的子空间              → 卡 d2-magic
    5 hamming   · world（编码）  · 会自己改错的码（汉明 1950，(7,4) 码）
    6 kcl       · world（电路）  · 回路电流（基尔霍夫 1845）
    7 market    · world（经济学）· 能复制出来的收益（阿罗 1953，完全市场）
    8 union     · puzzle    · 并与交
    9 affine    · deep      · 挪开了的子空间（仿射子空间；幻和 15 的幻方）
   10 quiz      · challenge · 子空间练习（gate，3 星）
   11 milestone · reward    · 里程碑：空间里的小空间
   色彩：空间里的向量（箭头、数阵、码字、电流、收益）金；子空间（直线、平面、幻方空间、解集）蓝；
         第二个子空间（并与交一幕的 V）绿；映射的输出 A x、右边 b、目标收益 紫；
         "跑出去了"、出错的位、不平衡的节点 朱（这一章没有"核"，朱只作警示）；不是子空间的形状 灰。
         看线的图里：行绿、列朱、对角线紫（与封面一致）。
   本章小工具挂在 window.Sub2 上，长镜头 f2-subspace.js 也用。
   规格见 zongheng/SPEC-v4.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const MG = LA.MAGIC, HM = LA.gf2.HAMMING;

  Book.card({ id: 'd2-test', chapter: 'subspace', name: '子空间', formula: '\\begin{gathered}\\vec 0\\in\\ck{U}\\\\ \\cx{\\vec u},\\cx{\\vec v}\\in\\ck{U}\\Rightarrow\\cx{\\vec u}+\\cx{\\vec v}\\in\\ck{U}\\\\ \\cx{\\vec u}\\in\\ck{U}\\Rightarrow k\\cx{\\vec u}\\in\\ck{U}\\end{gathered}', desc: '空间里的一块，含零向量，并且对加法与数乘**封闭**——加来加去、伸来伸去都跑不出去——它自己就是一个向量空间。三维里只有四种：原点、过原点的直线、过原点的平面、整个空间。' });
  Book.card({ id: 'd2-null', chapter: 'subspace', name: '齐次方程组的解集', formula: '\\begin{gathered}A\\cx{\\vec x}=\\vec 0,\\ A\\cx{\\vec y}=\\vec 0\\\\ \\Rightarrow\\ A(\\cx{\\vec x}+\\cx{\\vec y})=\\vec 0,\\ \\ A(k\\cx{\\vec x})=\\vec 0\\end{gathered}', desc: '右边全是 0 的方程组，全部解组成一个子空间（下一章叫它零空间、核）。右边不是 0 时，解集是挪开了原点的平面或直线，不是子空间。' });
  Book.card({ id: 'd2-magic', chapter: 'subspace', name: '幻方空间', formula: '\\begin{gathered}\\ck{\\{3\\times3\\text{ 幻方}\\}}\\\\ =\\{\\cx{\\vec x}\\in\\mathbb R^9:\\ M\\cx{\\vec x}=\\vec 0\\}\\end{gathered}', desc: '数阵按行排成 9 个数；"每条线的和 = 第一行的和"是 7 个右边为 0 的方程。所以 3×3 幻方组成 $\\mathbb R^9$ 的一个子空间：两个相加、乘一个数，仍是幻方。（幻和 15 的那些不是——它们是挪开了的子空间。）' });

  /* 本章额外的样式（只用 style.css 里已有的变量；类名带 z4s- 前缀） */
  if (!document.getElementById('css-z4-subspace')) {
    document.head.appendChild(el('style', { id: 'css-z4-subspace', text: [
      '.z4s-mat { padding: 8px 12px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z4s-mat .katex { font-size: 1em; }',
      '.z4s-mat .katex-display { margin: 0; }',
      '.z4s-q .num-input { margin: .2em 0 .4em; }',
      '.z4s-q .quiz-opt .katex { font-size: 1.02em; }',
      '.z4s-ok { color: var(--blue); }',
      '.z4s-no { color: var(--accent); }',
      '@media (max-width: 960px) { .z4s-mat { font-size: 12.5px; padding: 6px 8px; } }',
    ].join('\n') }));
  }

  /* =========================================================
     小工具
     ========================================================= */
  /** 把一组元素交给导演（不在幻灯片里时直接接在文字栏后面） */
  function more(ctx, text, els) { els = Array.isArray(els) ? els : [els]; if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); }
  const f1 = v => LA.fmt(v, 1), f2 = v => LA.fmt(v, 2);
  const OK = s => '<span class="z4s-ok">' + s + '</span>';
  const NO = s => '<span class="z4s-no">' + s + '</span>';
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const sc3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const nrm = a => { const L = LA.norm(a) || 1; return a.map(v => v / L); };
  /** 法向量 n 的平面上的一组正交单位基 { n, u, v } */
  function frameOf(n, ref) {
    const nh = nrm(n);
    let u = LA.cross(ref || [0.2, 1, 0], nh);
    if (LA.norm(u) < 1e-6) u = LA.cross([1, 0, 0], nh);
    u = nrm(u);
    return { n: nh, u, v: LA.cross(nh, u) };
  }
  /** 整数显示用真正的减号；非整数保留一位 */
  const numS = x => (Math.abs(x - Math.round(x)) < 1e-9 ? LA.fmt(Math.round(x), 0) : LA.fmt(x, 1));
  const sq = v => [v.slice(0, 3), v.slice(3, 6), v.slice(6, 9)];
  const sums8 = v => MG.lines(3).map(l => l.reduce((t, k) => t + v[k], 0));
  const isMagicV = v => { const s = sums8(v); return s.every(x => Math.abs(x - s[0]) < 1e-9); };
  const LOSHU = MG.LOSHU.flat();

  /* ---------- 三维（LA.cam 正交投影；画布用 0..1 的世界坐标，像素用 p.ix / p.iy 换算） ---------- */
  const toW = (p, cam, q) => { const P = cam.P(q[0], q[1], q[2]); return [p.ix(P[0]), p.iy(P[1])]; };
  function seg3(p, cam, a, b, o) { LA.line3(p, cam, [a, b], Object.assign({ glow: false }, o)); }
  function arrow3(p, cam, a, b, o) { LA.arrow3(p, cam, a, b, o); }
  function dot3(p, cam, q, o) { LA.dot3(p, cam, q[0], q[1], q[2], o); }
  function lab3(p, cam, q, s, o = {}) {
    const P = cam.P(q[0], q[1], q[2]);
    p.labelPx(s, P[0] + (o.dx != null ? o.dx : 9), P[1] + (o.dy != null ? o.dy : -10), Object.assign({ size: 13, bg: true }, o));
  }
  /** 淡淡的三条坐标轴（不用语义色：这一卷里蓝色留给子空间） */
  function axes0(p, cam, L, o = {}) {
    const c = C(), al = o.alpha != null ? o.alpha : 0.5;
    [[L, 0, 0, 'x'], [0, L, 0, 'y'], [0, 0, L, 'z']].forEach(([x, y, z, nm]) => {
      seg3(p, cam, [-x * 0.4, -y * 0.4, -z * 0.4], [x, y, z], { color: c.axis, width: 1, alpha: al });
      const q = cam.P(x * 1.08, y * 1.08, z * 1.08);
      p.labelPx(nm, q[0], q[1], { size: 13, color: c.muted, align: 'center', math: true, alpha: al * 1.6 });
    });
    const o0 = cam.P(0, 0, 0);
    p.dot(p.ix(o0[0]), p.iy(o0[1]), { color: c.ink2, r: 2.6, ring: 0, glow: false });
    if (o.origin !== false) p.labelPx('O', o0[0] - 7, o0[1] + 10, { size: 11, color: c.muted, align: 'right', num: true });
  }
  /** 平面片：c0 + a·e1 + b·e2，a ∈ [−sa, sa]、b ∈ [−sb, sb]，带淡格线。o: { fillAlpha, width, dash, alpha, lines, fill: false } */
  function patch(p, cam, c0, e1, e2, sa, sb, col, o = {}) {
    const P = (a, b) => add3(c0, add3(sc3(e1, a), sc3(e2, b)));
    p.group(o.alpha != null ? o.alpha : 1, () => {
      LA.poly3(p, cam, [P(-sa, -sb), P(sa, -sb), P(sa, sb), P(-sa, sb)], { fill: o.fill === false ? null : col, fillAlpha: o.fillAlpha != null ? o.fillAlpha : 0.13, color: col, width: o.width || 1.3, alpha: 0.85, glow: false, dash: o.dash });
      const n = o.lines != null ? o.lines : 4;
      for (let k = 1; k < n; k++) {
        const ta = -sa + 2 * sa * k / n, tb = -sb + 2 * sb * k / n;
        seg3(p, cam, P(ta, -sb), P(ta, sb), { color: col, width: 1, alpha: 0.22 });
        seg3(p, cam, P(-sa, tb), P(sa, tb), { color: col, width: 1, alpha: 0.22 });
      }
    });
    return P;
  }
  /** 参数曲面 F(a, b)，a、b ∈ [−s, s]：边界填色 + 格线（平的、弯的都能画） */
  function surface(p, cam, F, s, col, o = {}) {
    const N = 24, n = o.lines != null ? o.lines : 4, edge = [];
    const t = k => -s + 2 * s * k / N;
    for (let k = 0; k <= N; k++) edge.push(F(t(k), -s));
    for (let k = 0; k <= N; k++) edge.push(F(s, t(k)));
    for (let k = N; k >= 0; k--) edge.push(F(t(k), s));
    for (let k = N; k >= 0; k--) edge.push(F(-s, t(k)));
    p.group(o.alpha != null ? o.alpha : 1, () => {
      LA.poly3(p, cam, edge, { fill: o.fill === false ? null : col, fillAlpha: o.fillAlpha != null ? o.fillAlpha : 0.12, color: col, width: o.width || 1.3, alpha: 0.85, glow: false, dash: o.dash });
      for (let k = 1; k < n; k++) {
        const r = -s + 2 * s * k / n, A = [], B = [];
        for (let j = 0; j <= N; j++) { A.push(F(r, t(j))); B.push(F(t(j), r)); }
        LA.line3(p, cam, A, { color: col, width: 1, alpha: 0.22, glow: false });
        LA.line3(p, cam, B, { color: col, width: 1, alpha: 0.22, glow: false });
      }
    });
  }
  /** 拖动曲面上的点：找参数 (a, b)，使 F(a, b) 投影到像素 (X, Y)（高斯—牛顿，从上一次的位置出发） */
  function pick2(cam, F, ab0, X, Y, lo, hi) {
    let a = ab0[0], b = ab0[1];
    const h = 1e-3;
    for (let it = 0; it < 10; it++) {
      const q = cam.P(...F(a, b)), qa = cam.P(...F(a + h, b)), qb = cam.P(...F(a, b + h));
      const J = [[(qa[0] - q[0]) / h, (qb[0] - q[0]) / h], [(qa[1] - q[1]) / h, (qb[1] - q[1]) / h]];
      const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
      const rx = X - q[0], ry = Y - q[1];
      if (Math.abs(det) < 1e-6 || Math.hypot(rx, ry) < 0.25) break;
      let da = (J[1][1] * rx - J[0][1] * ry) / det, db = (-J[1][0] * rx + J[0][0] * ry) / det;
      const m = Math.hypot(da, db);
      if (m > 1.2) { da *= 1.2 / m; db *= 1.2 / m; }
      a = U.clamp(a + da, lo, hi); b = U.clamp(b + db, lo, hi);
    }
    return [a, b];
  }
  /** 拖动直线 F(s) = F(0) + s·d 上的点 */
  function pick1(cam, F, X, Y, lo, hi) {
    const q0 = cam.P(...F(0)), q1 = cam.P(...F(1));
    const dx = q1[0] - q0[0], dy = q1[1] - q0[1], L2 = dx * dx + dy * dy;
    if (L2 < 1e-6) return 0;
    return U.clamp(((X - q0[0]) * dx + (Y - q0[1]) * dy) / L2, lo, hi);
  }
  /** 三维里的可拖点：get / set 都换算成画布的 0..1 世界坐标 */
  function handle3(p, getCam, getPt, setPx, o = {}) {
    return p.handle(Object.assign({
      get: () => { const cam = getCam(); return cam ? toW(p, cam, getPt()) : [0, 0]; },
      set: (x, y) => { const cam = getCam(); if (cam) setPx(cam, p.X(x), p.Y(y)); },
    }, o));
  }

  /* ---------- 数阵（像素坐标） ---------- */
  /**
   * 画一个 3×3 数阵：左上角 (x0, y0)、格宽 cs；八条线的和标在旁边：行绿、列朱、对角线紫。
   * o: { sums（默认 true）, color（数字颜色）, hl（高亮的格）, alpha, title, verdict（下方写"幻方 ✓"）}
   */
  function drawSq(p, M, x0, y0, cs, o = {}) {
    const c = C(), v = Array.isArray(M[0]) ? M.flat() : M;
    const a = o.alpha != null ? o.alpha : 1;
    p.group(a, () => {
      p.px(g => {
        g.strokeStyle = Theme.a(c.ink2, 0.5); g.lineWidth = 1;
        for (let i = 0; i <= 3; i++) {
          g.beginPath(); g.moveTo(x0, y0 + i * cs); g.lineTo(x0 + 3 * cs, y0 + i * cs); g.stroke();
          g.beginPath(); g.moveTo(x0 + i * cs, y0); g.lineTo(x0 + i * cs, y0 + 3 * cs); g.stroke();
        }
        if (o.hl != null) {
          const k = o.hl;
          g.fillStyle = Theme.a(c.gold, 0.18);
          g.fillRect(x0 + (k % 3) * cs + 1, y0 + Math.floor(k / 3) * cs + 1, cs - 2, cs - 2);
        }
      });
      v.forEach((x, k) => {
        const cx = x0 + (k % 3 + 0.5) * cs, cy = y0 + (Math.floor(k / 3) + 0.5) * cs;
        const s = numS(x);
        p.labelPx(s, cx, cy + 1, { align: 'center', size: Math.round(cs * (s.length > 3 ? 0.3 : 0.4)), num: true, color: o.color || c.gold, weight: '500' });
      });
      if (o.sums !== false) {
        const s = sums8(v), fs = Math.max(10, Math.min(13, Math.round(cs * 0.28)));
        for (let i = 0; i < 3; i++) p.labelPx(numS(s[i]), x0 + 3 * cs + 5, y0 + (i + 0.5) * cs, { size: fs, mono: true, color: c.green, align: 'left' });
        for (let j = 0; j < 3; j++) p.labelPx(numS(s[3 + j]), x0 + (j + 0.5) * cs, y0 + 3 * cs + 5, { size: fs, mono: true, color: c.accent, align: 'center', base: 'top' });
        p.labelPx(numS(s[6]), x0 + 3 * cs + 4, y0 + 3 * cs + 5, { size: fs, mono: true, color: c.violet, align: 'left', base: 'top' });
        p.labelPx(numS(s[7]), x0 + 3 * cs + 4, y0 - 3, { size: fs, mono: true, color: c.violet, align: 'left', base: 'bottom' });
        p.px(g => {
          g.strokeStyle = Theme.a(c.violet, 0.5); g.lineWidth = 1;
          g.beginPath(); g.moveTo(x0 + 3 * cs - 4, y0 + 3 * cs - 4); g.lineTo(x0 + 3 * cs + 3, y0 + 3 * cs + 3); g.stroke();
          g.beginPath(); g.moveTo(x0 + 3 * cs - 4, y0 + 4); g.lineTo(x0 + 3 * cs + 3, y0 - 3); g.stroke();
        });
      }
      if (o.title) p.labelPx(o.title, x0 + 1.5 * cs, y0 - 15, { size: 12.5, align: 'center', color: o.titleColor || c.ink2, base: 'bottom' });
      if (o.verdict) {
        const ok = isMagicV(v);
        p.labelPx(ok ? '幻方 ✓  幻和 ' + numS(sums8(v)[0]) : '不是幻方', x0 + 1.5 * cs, y0 + 3 * cs + 24, { size: 12, align: 'center', base: 'top', color: ok ? c.blue : c.ink2 });
      }
    });
  }

  /* ---------- 汉明码的三个圈（像素坐标） ---------- */
  /** 位置 k（1…7）属于哪几个圈：圈 0 管 4·5·6·7，圈 1 管 2·3·6·7，圈 2 管 1·3·5·7（校验矩阵 H 的三行） */
  const inCircle = (k, i) => ((k >> (2 - i)) & 1) === 1;
  /**
   * 三圈图：r 是收到的 7 位；o: { c（原本的码字，标出翻掉的位）, cx, cy, R, showPos（标出伴随式指的位置）, data（数据位着金色）}
   * 返回每个位置的像素中心（点击用）。
   */
  function venn(p, r, o = {}) {
    const c = C(), R = o.R, G = [o.cx, o.cy];
    const dirs = [[0, -1], [-0.866, 0.5], [0.866, 0.5]];
    const ctr = dirs.map(d => [G[0] + d[0] * 0.6 * R, G[1] + d[1] * 0.6 * R]);
    const s = HM.syndrome(r);
    const names = ['4 · 5 · 6 · 7', '2 · 3 · 6 · 7', '1 · 3 · 5 · 7'];
    ctr.forEach((q, i) => {
      const odd = s[i] === 1;
      p.px(g => {
        g.beginPath(); g.arc(q[0], q[1], R, 0, Math.PI * 2);
        g.fillStyle = Theme.a(odd ? c.accent : c.blue, odd ? 0.1 : 0.05); g.fill();
        g.lineWidth = odd ? 2.4 : 1.4; g.strokeStyle = Theme.a(odd ? c.accent : c.blue, odd ? 0.95 : 0.7); g.stroke();
      });
      const d = dirs[i], lp = [q[0] + d[0] * (R + 12), q[1] + d[1] * (R + 12)];
      p.labelPx(names[i] + (odd ? '：奇' : '：偶'), lp[0], lp[1], { size: 11, align: i === 0 ? 'center' : i === 1 ? 'right' : 'left', color: odd ? c.accent : c.muted, base: i === 0 ? 'bottom' : 'middle' });
    });
    const pos = [];
    for (let k = 1; k <= 7; k++) {
      const S = [0, 1, 2].filter(i => inCircle(k, i));
      let q;
      if (S.length === 3) q = G;
      else if (S.length === 1) { const d = dirs[S[0]]; q = [G[0] + d[0] * 1.13 * R, G[1] + d[1] * 1.13 * R]; }
      else { const m = [0, 1, 2].find(i => !S.includes(i)), d = dirs[m]; q = [G[0] - d[0] * 0.62 * R, G[1] - d[1] * 0.62 * R]; }
      pos[k] = q;
      const flipped = o.c && o.c[k - 1] !== r[k - 1];
      const isData = k === 3 || k === 5 || k === 6 || k === 7;
      if (flipped) p.px(g => { g.beginPath(); g.arc(q[0], q[1] - 1, 14, 0, Math.PI * 2); g.fillStyle = Theme.a(c.accent, 0.18); g.fill(); });
      p.labelPx(String(r[k - 1]), q[0], q[1] - 2, { size: Math.round(Math.min(24, R * 0.3)), align: 'center', num: true, weight: '600', color: flipped ? c.accent : isData ? c.gold : c.ink2 });
      if (R >= 50) p.labelPx('第 ' + k + ' 位' + (isData ? '' : ' · 校验'), q[0], q[1] + Math.min(17, R * 0.22), { size: 9.5, align: 'center', color: c.muted });
    }
    const bad = s[0] * 4 + s[1] * 2 + s[2];
    if (o.showPos && bad) {
      const q = pos[bad];
      p.px(g => { g.setLineDash([4, 3]); g.beginPath(); g.arc(q[0], q[1] - 1, 19, 0, Math.PI * 2); g.lineWidth = 1.6; g.strokeStyle = c.accent; g.stroke(); g.setLineDash([]); });
    }
    return pos;
  }
  /** 一排 7 位（像素坐标）：o: { c（原码字，标出翻掉的位）, bw（每格宽）, label } 返回每格的 [x, y, w, h] */
  function strip7(p, r, x0, y0, bw, o = {}) {
    const c = C(), cells = [];
    for (let k = 0; k < 7; k++) {
      const x = x0 + k * bw, flipped = o.c && o.c[k] !== r[k], isData = k === 2 || k === 4 || k === 5 || k === 6;
      cells.push([x, y0, bw, bw]);
      p.px(g => {
        g.fillStyle = r[k] ? Theme.a(flipped ? c.accent : isData ? c.gold : c.ink2, 0.32) : Theme.a(c.ink2, 0.04);
        g.fillRect(x + 1.5, y0 + 1.5, bw - 3, bw - 3);
        g.lineWidth = flipped ? 2 : 1; g.strokeStyle = flipped ? c.accent : Theme.a(c.ink2, 0.5);
        g.strokeRect(x + 1.5, y0 + 1.5, bw - 3, bw - 3);
      });
      p.labelPx(String(r[k]), x + bw / 2, y0 + bw / 2 + 1, { size: Math.round(bw * 0.5), align: 'center', num: true, color: flipped ? c.accent : c.ink });
      if (o.index) p.labelPx(String(k + 1), x + bw / 2, y0 - 3, { size: 9.5, align: 'center', base: 'bottom', color: c.muted, num: true });
    }
    return cells;
  }

  window.Sub2 = { add3, sub3, sc3, nrm, frameOf, toW, seg3, arrow3, dot3, lab3, axes0, patch, surface, pick2, pick1, drawSq, numS };

  Book.chapter({
    id: "subspace",
    title: "空间里的小空间",
    subtitle: "子空间",
    blurb: "加来加去、伸来伸去，都跑不出去的一块。",
    question: "所有幻方组成的那一块，是 9 维空间里的什么形状？**什么样的子集，本身也是一个空间？**",
    outro: "过原点、对加法与数乘封闭：子空间。一个齐次方程组的全部解，就是一个子空间。",
    scenes: [
      /* ================= 1 叙事：没人读懂的书 ================= */
      {
        id: 'grassmann', kind: 'story', title: '没人读懂的书',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1844 年，普鲁士什切青（今属波兰）一所中学的数学教师格拉斯曼（Hermann Grassmann）出版了一本书：《线性扩张论》。',
            '书名里的"扩张"，可以这样想（右图）：一个方向伸缩，扫出一条直线；再添一个方向，直线扫成平面；再添一个，平面扫满整个空间……格拉斯曼不管空间是不是三维的——可以一直扩张下去，任意多维。',
            '这是第一次有人把"多维"的空间当成一门代数来研究。可这本书写得极抽象，又带着浓厚的哲学色彩，几乎没人读懂。他一辈子没能当上大学教授。',
            '格拉斯曼转向了另一门学问——梵语。1873 年起，他陆续出版印度最古老的诗集《梨俱吠陀》的词典；1876–1877 年，又出版了两卷德文译本。1876 年，图宾根大学因为这些语言学成就授予他荣誉博士学位。',
            '他在 1877 年去世。前后这些年，数学界才慢慢认识到他的思想：1867 年汉克尔在书里介绍了它；1888 年皮亚诺的《几何演算》，书名就写着"根据格拉斯曼的《扩张论》"——书里第一次写出了向量空间的公理（第一章）。',
            '右图点"再添一个方向"。注意第三个方向：它本来就躺在平面里，添了也**没有扩张**。',
            '格拉斯曼"扩张"出来的直线、平面都过原点，里面的向量照样能加、能伸缩——它们是**空间里的小空间**。这一章要问：所有幻方组成的那一块，是不是也是这样的一块？',
          ]);

          const VS = [[1.3, 0.35, 0.4], [-0.45, 1.15, 0.35], [0.85, 1.5, 0.75], [0.15, -0.4, 1.35]];
          const NAMES = ['一个点（0 维）', '一条直线（1 维）', '一个平面（2 维）', '整个空间（3 维）'];
          const SAY = [
            '还没有方向：只有原点一个点。',
            '一个方向 $\\cx{\\vec v_1}$ 乘上各种数，扫出一条过原点的{k|直线}。',
            '添上 $\\cx{\\vec v_2}$：直线沿着它扫过去，成了一个过原点的{k|平面}。',
            '$\\cx{\\vec v_3}=\\cx{\\vec v_1}+\\cx{\\vec v_2}$ 本来就在平面里（虚线是它的平行四边形）——**没有扩张**，还是平面。',
            '$\\cx{\\vec v_4}$ 指向平面外：平面扫满了整个三维空间。',
          ];
          let k = 0, g = 1, tw = null;
          const view = { yaw: -0.62, pitch: 0.42 };
          const F = W.figure(fig, { title: '一步一步"扩张"', legend: [['gold', '方向 $\\vec v_i$'], ['blue', '扩张出的空间']] });
          const p = new Plot(F.body, {
            height: 360, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 2.25, center: [0.15, 0.3, 0.45], dy: 6 });
              axes0(p, cam, 1.9, { alpha: 0.4 });
              const vs = VS.slice(0, k), d = LA.spanDim(vs);
              const grew = d > LA.spanDim(VS.slice(0, Math.max(0, k - 1)));
              const gr = grew ? U.smoother(g) : 1;
              if (d === 0) dot3(p, cam, [0, 0, 0], { color: c.blue, r: 6 });
              if (d >= 1) {
                const e = nrm(vs[0]), Ls = d === 1 ? 2.3 * gr : 2.3;
                seg3(p, cam, sc3(e, -Ls), sc3(e, Ls), { color: c.blue, width: 3, alpha: d === 1 ? 1 : 0.5, glow: true });
              }
              if (d >= 2) {
                const e1 = nrm(vs[0]), v2 = vs[1], e2 = nrm(sub3(v2, sc3(e1, LA.dot(v2, e1))));
                patch(p, cam, [0, 0, 0], e1, e2, 2.1, 2.1 * (d === 2 ? gr : 1), c.blue, { fillAlpha: 0.14, alpha: d === 2 ? 1 : 0.6 });
              }
              if (d === 3) {
                const s = 1.75 * gr, V = [];
                for (let m = 0; m < 8; m++) V.push([(m & 1 ? 1 : -1) * s, (m & 2 ? 1 : -1) * s, (m & 4 ? 1 : -1) * s]);
                [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i, j]) => seg3(p, cam, V[i], V[j], { color: c.blue, width: 1.3, alpha: 0.7 }));
                [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]].forEach(f => LA.poly3(p, cam, f.map(i => V[i]), { fill: c.blue, fillAlpha: 0.035 }));
              }
              if (k >= 3) {
                const a = VS[0], b = VS[1], s3 = VS[2];
                seg3(p, cam, a, s3, { color: c.ink2, width: 1.2, dash: [4, 4], alpha: 0.8 });
                seg3(p, cam, b, s3, { color: c.ink2, width: 1.2, dash: [4, 4], alpha: 0.8 });
              }
              vs.forEach((v, i) => {
                const fresh = i === k - 1 ? U.smoother(Math.min(1, g * 1.6)) : 1;
                arrow3(p, cam, [0, 0, 0], sc3(v, fresh), { color: c.gold, width: 2.6 });
                lab3(p, cam, v, 'v' + (i + 1), { color: c.gold, math: true, size: 14 });
              });
              p.labelPx('拖动画面旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view);
          const addB = W.btn('再添一个方向', () => {
            if (k >= VS.length) return;
            k++; g = 0;
            if (tw) tw.stop();
            tw = U.tween(1100, e => { g = e; p.request(); }, () => { g = 1; p.request(); }, x => x);
            upd();
          }, { kind: 'primary', small: true, icon: 'step' });
          const resetB = W.btn('重来', () => { if (tw) tw.stop(); k = 0; g = 1; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(addB, resetB);
          const ro = W.readouts(fig);
          const rN = W.readout('方向的个数', { parent: ro, color: 'gold' });
          const rD = W.readout('扩张出的是', { parent: ro, color: 'blue' });
          function upd() {
            const d = LA.spanDim(VS.slice(0, k));
            rN.set(String(k));
            rD.set(NAMES[d]);
            F.setCaption(SAY[k]);
            addB.disabled = k >= VS.length;
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：关得住的一块 ================= */
      {
        id: 'closed', kind: 'lesson', title: '关得住的一块',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '幻方住在所有 3×3 数阵组成的 9 维空间里，可它们只是其中的**一块**——八条线的和都相等的那些。第一章说，能相加、能伸缩，就是向量空间。**什么样的一块，本身也是一个空间？**先在看得见的三维里找答案。' });
          U.paras(text, [
            '从三维空间里挑出一块，要它自己也是空间，最要紧的是"**关得住**"：块里任意两个向量相加，结果还在块里；块里任意一个向量乘任意一个数，结果也还在块里。',
            '右图放了一块形状，两个{x|金色}向量 $\\cx{\\vec u},\\cx{\\vec v}$ 都在上面（拖动金点，它们只能在形状上滑；拖动空白处旋转）。图里画出 $\\cx{\\vec u}+\\cx{\\vec v}$ 和 $k\\cx{\\vec u}$：还在形状上，画成{k|蓝色}；跑出去了，画成{t|朱色}，虚线量出离开了多远。',
            '四种形状都试一试：过原点的平面、过原点的直线，怎么拖都关得住；挪开原点的平面、弯的碗面，都关不住。',
          ]);
          W.keybox(text, {
            title: '子空间', tex: '\\ck{U}\\text{ 是子空间}\\iff\\begin{cases}\\vec 0\\in\\ck{U}\\\\[2pt] \\cx{\\vec u},\\cx{\\vec v}\\in\\ck{U}\\ \\Rightarrow\\ \\cx{\\vec u}+\\cx{\\vec v}\\in\\ck{U}\\\\[2pt] \\cx{\\vec u}\\in\\ck{U}\\ \\Rightarrow\\ k\\cx{\\vec u}\\in\\ck{U}\\ \\ (\\text{任意数 }k)\\end{cases}',
            note: '后两条合起来叫"**对加法与数乘封闭**"。只要 $U$ 里有一个向量，取 $k=0$ 就得到 $\\vec 0$——所以子空间一定过原点。',
          });
          U.paras(text, [
            '子空间里的向量本来就是大空间里的向量，第一章的八条规则自动成立。所以**子空间自己就是一个向量空间**——"空间里的小空间"。',
            '三维空间的子空间只有四种：原点自己、过原点的直线、过原点的平面、整个空间。第四章会说清楚为什么只有这四种。',
            '**回到幻方**：两个幻方相加，每条线的和各自相加，八条线还是一样大；乘一个数，八个和都乘这个数；全是 0 的数阵也算幻方。看来幻方也是"关得住"的一块——后面一幕把这件事说透。',
          ]);

          const SH = {
            plane: { label: '过原点的平面', sub: true, F: (a, b) => [a, b, 0.3 * a - 0.4 * b], s: 2.1 },
            line: { label: '过原点的直线', sub: true, line: true, dir: nrm([1, 0.62, 0.5]) },
            shift: { label: '挪开的平面', F: (a, b) => [a, b, 0.3 * a - 0.4 * b + 1.2], s: 2.1 },
            bowl: { label: '碗面', F: (a, b) => [a, b, 0.18 * (a * a + b * b)], s: 1.95 },
          };
          let cur = 'plane', kk = 1.5, cam = null;
          const ab = { u: [1.2, -0.45], v: [-0.35, 1.15] }, tl = { u: 1.2, v: -0.7 };
          const view = { yaw: -0.62, pitch: 0.78 };
          const visited = new Set(['plane']), told = new Set();
          const ptOf = w => { const S = SH[cur]; return S.line ? sc3(S.dir, tl[w]) : S.F(ab[w][0], ab[w][1]); };
          const onS = q => { const S = SH[cur]; return S.line ? LA.norm(LA.cross(q, S.dir)) < 1e-6 : Math.abs(q[2] - S.F(q[0], q[1])[2]) < 1e-6; };
          const dropOf = q => { const S = SH[cur]; return S.line ? sc3(S.dir, LA.dot(q, S.dir)) : S.F(q[0], q[1]); };

          const F = W.figure(fig, { title: '这一块关得住吗？', legend: [['gold', '$\\vec u,\\vec v$'], ['blue', '还在里面'], ['accent', '跑出去了']] });
          const p = new Plot(F.body, {
            height: 380, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), S = SH[cur];
              cam = LA.camFit(p, view, { fit: 2.25, center: [0, 0, 0.3], dy: 4 });
              axes0(p, cam, 2.2, { alpha: 0.45 });
              const col = S.sub ? c.blue : c.ink2;
              if (S.line) seg3(p, cam, sc3(S.dir, -3.3), sc3(S.dir, 3.3), { color: col, width: 3, glow: true });
              else surface(p, cam, S.F, S.s, col, { fillAlpha: S.sub ? 0.14 : 0.1, lines: 6 });
              const u = ptOf('u'), v = ptOf('v'), w = add3(u, v), ku = sc3(u, kk);
              const res = (q, name, off) => {
                const ok = onS(q);
                if (!ok) {
                  const d = dropOf(q);
                  seg3(p, cam, q, d, { color: c.accent, width: 1.4, dash: [4, 4] });
                  dot3(p, cam, d, { color: c.accent, r: 3, ring: 0, glow: false, alpha: 0.8 });
                }
                arrow3(p, cam, [0, 0, 0], q, { color: ok ? c.blue : c.accent, width: 2.4 });
                lab3(p, cam, q, name, Object.assign({ color: ok ? c.blue : c.accent, math: true, size: 13.5 }, off));
              };
              seg3(p, cam, u, w, { color: c.ink2, width: 1.1, dash: [4, 4], alpha: 0.7 });
              seg3(p, cam, v, w, { color: c.ink2, width: 1.1, dash: [4, 4], alpha: 0.7 });
              res(ku, 'k u', { dx: -10, dy: 14, align: 'right' });
              res(w, 'u + v', {});
              arrow3(p, cam, [0, 0, 0], u, { color: c.gold, width: 2.8 });
              arrow3(p, cam, [0, 0, 0], v, { color: c.gold, width: 2.8 });
              lab3(p, cam, u, 'u', { color: c.gold, math: true, size: 15, dx: 12, dy: 4 });
              lab3(p, cam, v, 'v', { color: c.gold, math: true, size: 15, dx: -12, dy: -10, align: 'right' });
              if (!onS([0, 0, 0])) {
                const o0 = cam.P(0, 0, 0);
                p.px(g => { g.beginPath(); g.arc(o0[0], o0[1], 8, 0, Math.PI * 2); g.lineWidth = 1.6; g.strokeStyle = c.accent; g.stroke(); });
              }
              p.labelPx('拖动金点 · 拖动空白处旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
            },
          });
          ['u', 'v'].forEach(w => handle3(p, () => cam, () => ptOf(w), (cm, X, Y) => {
            const S = SH[cur];
            if (S.line) tl[w] = pick1(cm, s => sc3(S.dir, s), X, Y, -1.6, 1.6);
            else ab[w] = pick2(cm, S.F, ab[w], X, Y, -1.3, 1.3);
            upd();
          }, { color: 'gold' }));
          LA.orbit(p, view);
          const seg = W.seg(Object.keys(SH).map(key => ({ label: SH[key].label, value: key })), { value: cur, onChange: v => { cur = v; visited.add(v); upd(); tell(v); } });
          const sk = W.slider({ label: '$k$', min: -2, max: 2, step: 0.1, value: kk, onInput: v => { kk = v; upd(); } });
          F.controls.append(seg, sk);
          const ro = W.readouts(fig);
          const r0 = W.readout('零向量 $\\vec 0$', { parent: ro });
          const r1 = W.readout('$\\vec u+\\vec v$', { parent: ro });
          const r2 = W.readout('$k\\vec u$', { parent: ro });
          function tell(v) {
            if (visited.size >= 2) ctx.award('d2-test');
            if (told.has(v)) return;
            if (v === 'shift') { told.add(v); more(ctx, text, W.callout(null, { kind: 'think', title: '挪开的平面', text: '连 $\\vec 0$ 都不在上面（原点上的朱圈）。把 $k$ 拨到 0：$0\\cdot\\cx{\\vec u}=\\vec 0$ 落在原点，跑出了平面。$\\cx{\\vec u}+\\cx{\\vec v}$ 也总是高出一截——正好多出一份"挪开的距离"。' })); }
            if (v === 'bowl') { told.add(v); more(ctx, text, W.callout(null, { kind: 'think', title: '光过原点还不够', text: '碗面经过原点，$\\vec 0$ 在上面；可它是弯的：$k\\cx{\\vec u}$ 一般不在碗上，$\\cx{\\vec u}+\\cx{\\vec v}$ 多半也不在。偶尔碰巧落在碗上也不算——**对所有的向量、所有的数**都成立，才叫关得住。' })); }
          }
          function upd() {
            const S = SH[cur], u = ptOf('u'), v = ptOf('v');
            const z = onS([0, 0, 0]), a = onS(add3(u, v)), b = onS(sc3(u, kk));
            r0.set(z ? OK('在上面 ✓') : NO('不在 ✗'));
            r1.set(a ? OK('还在里面 ✓') : NO('跑出去了 ✗'));
            r2.set(b ? OK('还在里面 ✓') : NO('跑出去了 ✗'));
            F.setCaption(S.sub ? S.label + '：怎么拖、$k$ 取几都关得住——**子空间**。' : S.label + '：' + (z ? '过原点，可是' : '不过原点，而且') + '关不住——**不是子空间**。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：右边是 0 的方程组 ================= */
      {
        id: 'nullset', kind: 'lesson', title: '右边是 0 的方程组',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '要说"所有幻方组成子空间"，不必一个个去试。幻方的八条要求写出来是一组方程，右边全是 0。**右边是 0 的方程组，它的全部解为什么总是关得住？**' });
          U.paras(text, [
            '先看最简单的：一个方程 $x+y-2z=0$。写成矩阵 $A=\\begin{bmatrix}1&1&-2\\end{bmatrix}$，它就是 $A\\cx{\\vec x}=\\vec 0$。它的解在三维里铺成一个过原点的平面（右图{k|蓝色}）。',
            '拖动两个解 $\\cx{\\vec x}$、$\\cx{\\vec y}$：读数里的 $A\\cx{\\vec x}$、$A\\cx{\\vec y}$ 一直是 0，$A(\\cx{\\vec x}+\\cx{\\vec y})$ 也是 0。为什么？一步一步看：',
          ]);
          W.steps(text, [
            '$\\cx{\\vec x}$、$\\cx{\\vec y}$ 都是解：$A\\cx{\\vec x}=\\vec 0$，$A\\cx{\\vec y}=\\vec 0$。',
            '相加：$A(\\cx{\\vec x}+\\cx{\\vec y})=A\\cx{\\vec x}+A\\cx{\\vec y}=\\vec 0+\\vec 0=\\vec 0$——还是解。',
            '数乘：$A(k\\cx{\\vec x})=k\\,(A\\cx{\\vec x})=k\\,\\vec 0=\\vec 0$——还是解。',
            '$\\vec 0$ 自己也是解：$A\\vec 0=\\vec 0$。三条都满足：**解集是子空间**。',
          ], { onDone: () => ctx.award('d2-null') });
          W.keybox(text, {
            title: '齐次方程组的解集是子空间', tex: '\\ck{\\{\\cx{\\vec x}:\\ A\\cx{\\vec x}=\\vec 0\\}}\\ \\text{是子空间}',
            note: '右边全是 0 的方程组叫**齐次方程组**。证明只用了 $A(\\vec x+\\vec y)=A\\vec x+A\\vec y$ 和 $A(k\\vec x)=kA\\vec x$——几个方程、几个未知数都一样。下一章给它起名字：$A$ 的**零空间**（核）。',
          });
          U.paras(text, [
            '右边不是 0 呢？把滑块 $\\cb{b}$ 拨离 0：平面整体平移，离开了原点。两个解相加，$A(\\cx{\\vec x}+\\cx{\\vec y})=\\cb{b}+\\cb{b}=2\\cb{b}\\ne\\cb{b}$——跑到另一个平行的平面上去了（虚线）。$\\vec 0$ 也不再是解。**右边不是 0，解集就不是子空间。**',
            '切换到"两个方程"：两个平面交成一条直线。右边全是 0 时，它是过原点的直线；$\\cb{b}\\ne0$ 时，直线挪开了原点。',
            '**回到幻方**：3×3 数阵有 9 个数，"八条线的和都相等"可以写成 7 个右边为 0 的方程——幻方的全体正是一个齐次方程组的解集。先看一段长镜头，把"关得住"在三维里看个够。',
          ]);

          const N1 = [1, 1, -2], N2 = [1, -2, 1];
          const FR = frameOf(N1), DIR = nrm(LA.cross(N1, N2));
          let mode = 1, b = 0, cam = null, used = false;
          const pp = { x: [1.35, 0.45], y: [-0.6, 1.3] }, ll = { x: 1.3, y: -0.55 };
          const view = { yaw: -0.75, pitch: 0.34 };
          const base = bb => (mode === 1 ? sc3(N1, bb / 6) : LA.solve([N1, N2, DIR], [bb, 0, 0]));
          const pt = (w, bb = b) => (mode === 1 ? add3(base(bb), add3(sc3(FR.u, pp[w][0]), sc3(FR.v, pp[w][1]))) : add3(base(bb), sc3(DIR, ll[w])));
          const Aof = q => (mode === 1 ? [LA.dot(N1, q)] : [LA.dot(N1, q), LA.dot(N2, q)]);
          const vstr = a => (a.length === 1 ? f1(a[0]) : '(' + a.map(f1).join(', ') + ')');

          const F = W.figure(fig, { title: '$A\\vec x=\\vec b$ 的全部解', legend: [['gold', '解 $\\vec x,\\vec y$'], ['blue', '解集（子空间）'], ['accent', '跑出去了']] });
          const p = new Plot(F.body, {
            height: 360, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), zero = Math.abs(b) < 1e-9;
              cam = LA.camFit(p, view, { fit: 2.45, center: [0, 0, 0], dy: 4 });
              axes0(p, cam, 2.1, { alpha: 0.45 });
              const col = zero ? c.blue : c.ink2;
              if (!zero) {
                if (mode === 1) patch(p, cam, base(2 * b), FR.u, FR.v, 2.3, 2.3, c.ink2, { fill: false, dash: [5, 5], lines: 0, alpha: 0.7 });
                else seg3(p, cam, add3(base(2 * b), sc3(DIR, -3)), add3(base(2 * b), sc3(DIR, 3)), { color: c.ink2, width: 1.4, dash: [5, 5], alpha: 0.8 });
              }
              if (mode === 1) patch(p, cam, base(b), FR.u, FR.v, 2.3, 2.3, col, { fillAlpha: 0.14 });
              else seg3(p, cam, add3(base(b), sc3(DIR, -3)), add3(base(b), sc3(DIR, 3)), { color: col, width: 3, glow: true });
              const x = pt('x'), y = pt('y'), w = add3(x, y);
              seg3(p, cam, x, w, { color: c.ink2, width: 1.1, dash: [4, 4], alpha: 0.7 });
              seg3(p, cam, y, w, { color: c.ink2, width: 1.1, dash: [4, 4], alpha: 0.7 });
              arrow3(p, cam, [0, 0, 0], w, { color: zero ? c.blue : c.accent, width: 2.4 });
              lab3(p, cam, w, 'x + y', { color: zero ? c.blue : c.accent, math: true, size: 13.5 });
              arrow3(p, cam, [0, 0, 0], x, { color: c.gold, width: 2.8 });
              arrow3(p, cam, [0, 0, 0], y, { color: c.gold, width: 2.8 });
              lab3(p, cam, x, 'x', { color: c.gold, math: true, size: 15, dx: 12, dy: 6 });
              lab3(p, cam, y, 'y', { color: c.gold, math: true, size: 15, dx: -12, align: 'right' });
              if (!zero) {
                const q = cam.P(...w);
                p.labelPx('A(x+y) = 2b', q[0] + 10, q[1] + 12, { size: 11.5, color: c.accent, mono: true });
                const o0 = cam.P(0, 0, 0);
                p.px(g => { g.beginPath(); g.arc(o0[0], o0[1], 8, 0, Math.PI * 2); g.lineWidth = 1.6; g.strokeStyle = c.accent; g.stroke(); });
              }
              p.labelPx('拖动金点 · 拖动空白处旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
            },
          });
          ['x', 'y'].forEach(w => handle3(p, () => cam, () => pt(w), (cm, X, Y) => {
            if (mode === 1) pp[w] = pick2(cm, (s, t) => add3(base(b), add3(sc3(FR.u, s), sc3(FR.v, t))), pp[w], X, Y, -1.5, 1.5);
            else ll[w] = pick1(cm, s => add3(base(b), sc3(DIR, s)), X, Y, -1.9, 1.9);
            touch(); upd();
          }, { color: 'gold' }));
          LA.orbit(p, view);
          const strip = el('div', { class: 'z4s-mat' });
          F.body.appendChild(strip);
          const seg = W.seg([{ label: '一个方程', value: 1 }, { label: '两个方程', value: 2 }], { value: mode, onChange: v => { mode = v; touch(); upd(); } });
          const sb = W.slider({ label: '右边 $\\cb{b}$', min: -3, max: 3, step: 0.1, value: b, color: 'violet', onInput: v => { b = Math.abs(v) < 0.05 ? 0 : v; touch(); upd(); } });
          F.controls.append(seg, sb);
          const ro = W.readouts(fig);
          const rX = W.readout('$A\\vec x$', { parent: ro, color: 'violet' });
          const rY = W.readout('$A\\vec y$', { parent: ro, color: 'violet' });
          const rW = W.readout('$A(\\vec x+\\vec y)$', { parent: ro, color: 'violet' });
          const rS = W.readout('解集', { parent: ro });
          function touch() { if (!used) { used = true; ctx.award('d2-null'); } }
          function upd() {
            const zero = Math.abs(b) < 1e-9, bt = '\\cb{' + LA.texNum(b, { dec: 1 }) + '}';
            strip.innerHTML = U.tex(mode === 1 ? 'x+y-2z=' + bt : '\\begin{cases}x+y-2z=' + bt + '\\\\ x-2y+z=\\cb{0}\\end{cases}', false);
            rX.set(vstr(Aof(pt('x')))); rY.set(vstr(Aof(pt('y')))); rW.set(vstr(Aof(add3(pt('x'), pt('y')))));
            rS.set(zero ? OK('子空间 ✓') : NO('不是子空间'));
            F.setCaption(zero ? '右边是 0：解集是过原点的' + (mode === 1 ? '平面' : '直线') + '，解加解还是解。'
              : '右边 $b=' + f1(b) + '$：解集挪开了原点；$\\vec x+\\vec y$ 满足的是右边为 $2b=' + f1(2 * b) + '$ 的方程（虚线），不再是解。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：幻方是 9 维空间里的子空间 ================= */
      {
        id: 'magicsub', kind: 'lesson', title: '幻方组成的子空间',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S2 = L.split(body);
          W.why(text, { text: '幻方是一个**数阵**，不是箭头。要说"幻方组成一个子空间"，先得把 3×3 数阵看成某个空间里的向量——**它住在哪个空间？那八条"和相等"又是什么？**' });
          U.paras(text, [
            '一个 3×3 数阵有 9 个数。按行读下来排成一列，就是 9 个坐标——$\\mathbb R^9$ 里的一个{x|向量}。数阵相加是对应的格子相加，乘一个数是每格都乘：正好是 $\\mathbb R^9$ 里的加法与数乘（第一章）。',
            '右图随便造两个幻方 $\\cx{A}$、$\\cx{B}$，看它们相加、伸缩。八条线的和标在旁边：行{i|绿}、列{t|朱}、对角线{b|紫}。',
            '无论怎么换，结果的八条线总是一样大：$A+B$ 的幻和 = $A$ 的幻和 + $B$ 的幻和；$kA$ 的幻和 = $k$ 乘 $A$ 的幻和。',
          ]);
          U.paras(S2.text, [
            '为什么总是这样？给九格按行编号 $x_1,\\dots,x_9$。"第二行的和 = 第一行的和"写成 $$x_4+x_5+x_6-x_1-x_2-x_3=0.$$',
            '除第一行外，另外 7 条线各给一个这样的方程：7 个方程、9 个未知数，右边全是 0——一个齐次方程组 $M\\cx{\\vec x}=\\vec 0$，$M$ 是 $7\\times9$ 的矩阵。右图每一行的小方阵就是 $M$ 的一行：彩色格是 $+1$，灰格是 $-1$，空格是 0。',
            '点左边的格子改一个数：有的方程不再等于 0，数阵就不再是幻方。七个全是 0，才是幻方。',
          ]);
          W.keybox(S2.text, {
            title: '3×3 幻方组成子空间', tex: '\\ck{\\{3\\times3\\text{ 幻方}\\}}=\\{\\cx{\\vec x}\\in\\mathbb R^9:\\ M\\cx{\\vec x}=\\vec 0\\}',
            note: '上一幕说过：齐次方程组的解集是子空间。所以幻方的全体是 9 维空间里一个过原点、"平"的子空间。',
          });
          U.paras(S2.text, [
            '注意：幻和是 15 的幻方（比如洛书）**不**组成子空间——两个相加，幻和成了 30；全 0 的数阵（幻和 0）也不在里面。本章的高观点一幕会说，它们是"挪开了"的子空间。',
            '这个子空间有多大？9 个未知数、7 个方程，是 $9-7=2$ 维吗？第三章会揭晓：7 个方程里藏着一条多余的，答案是 **3 维**。',
          ]);

          /* ---- 图一：两个幻方相加、伸缩 ---- */
          const rnd = () => {
            let m;
            do { m = MG.LUCAS(U.randint(-2, 6), U.randint(-4, 4), U.randint(-4, 4)).flat(); } while (m.every(x => x === 0));
            return m;
          };
          let A = LOSHU.slice(), B = MG.LUCAS(2, -1, 3).flat(), op = 'add', kk = 2, used = false;
          const F1 = W.figure(fig, { title: '两个幻方，加一加、伸一伸', legend: [['green', '行'], ['accent', '列'], ['violet', '对角线']] });
          const p1 = new Plot(F1.body, {
            height: 240, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), two = op === 'scale';
              const gap = 30, extra = 30;
              const cs = Math.max(26, Math.min(54, two ? (p.W - 2 * extra - gap - 60) / 6 : (p.W - 3 * extra - 2 * gap - 20) / 9, (p.H - 80) / 3));
              const bw = 3 * cs + extra;
              const tot = two ? 2 * bw + gap + 30 : 3 * bw + 2 * gap;
              let x = (p.W - tot) / 2 + 4;
              const y0 = 34;
              const R = two ? A.map(v => v * kk) : A.map((v, i) => v + B[i]);
              drawSq(p, A, x, y0, cs, { title: 'A', verdict: true });
              x += bw;
              if (two) {
                p.labelPx('× ' + f1(kk) + ' =', x + (gap + 30) / 2 - 6, y0 + 1.5 * cs, { size: 15, align: 'center', color: c.ink2, num: true });
                x += gap + 30;
                drawSq(p, R, x, y0, cs, { title: 'kA', verdict: true });
              } else {
                p.labelPx('+', x + gap / 2 - 6, y0 + 1.5 * cs, { size: 20, align: 'center', color: c.ink2 });
                x += gap;
                drawSq(p, B, x, y0, cs, { title: 'B', verdict: true });
                x += bw;
                p.labelPx('=', x + gap / 2 - 6, y0 + 1.5 * cs, { size: 20, align: 'center', color: c.ink2 });
                x += gap;
                drawSq(p, R, x, y0, cs, { title: 'A + B', verdict: true });
              }
            },
          });
          const segOp = W.seg([{ label: '$A+B$', value: 'add' }, { label: '$kA$', value: 'scale' }], { value: op, onChange: v => { op = v; sk.style.display = v === 'scale' ? '' : 'none'; touch(); upd1(); } });
          const newB = W.btn('换一对', () => { A = rnd(); B = rnd(); touch(); upd1(); }, { small: true, icon: 'refresh' });
          const sk = W.slider({ label: '$k$', min: -3, max: 3, step: 0.5, value: kk, onInput: v => { kk = v; touch(); upd1(); } });
          sk.style.display = 'none';
          F1.controls.append(segOp, newB, sk);
          const ro1 = W.readouts(fig);
          const rA = W.readout('$A$ 的幻和', { parent: ro1, color: 'gold' });
          const rB = W.readout('$B$ 的幻和', { parent: ro1, color: 'gold' });
          const rR = W.readout('结果的幻和', { parent: ro1, color: 'blue' });
          function touch() { if (!used) { used = true; ctx.award('d2-magic'); } }
          function upd1() {
            const R = op === 'scale' ? A.map(v => v * kk) : A.map((v, i) => v + B[i]);
            rA.set(numS(sums8(A)[0])); rB.set(op === 'scale' ? '—' : numS(sums8(B)[0])); rR.set(numS(sums8(R)[0]));
            F1.setCaption(op === 'scale' ? '每一格都乘 $k$，八个和也都乘 $k$：$kA$ 仍是幻方。' : '对应的格子相加，八个和也各自相加：$A+B$ 仍是幻方。点"换一对"多试几次。');
            p1.request();
          }
          upd1();

          /* ---- 图二：七个齐次方程 ---- */
          const CM = MG.constraints(3);
          const EQN = ['第 2 行', '第 3 行', '第 1 列', '第 2 列', '第 3 列', '主对角线', '副对角线'];
          const ECOL = ['green', 'green', 'accent', 'accent', 'accent', 'violet', 'violet'];
          let X = LOSHU.slice(), sign = 1, last = null, geo = null;
          const F2 = W.figure(S2.fig, { title: '八条线 = 七个齐次方程', legend: [['gold', '$\\vec x\\in\\mathbb R^9$'], ['ink', '灰格：$-$第 1 行']] });
          const p2 = new Plot(F2.body, {
            height: 320, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), out = LA.mv(CM, X);
              const cs = Math.max(30, Math.min(58, p.W * 0.12, (p.H - 70) / 3));
              const gx = Math.max(14, p.W * 0.05), gy = (p.H - 3 * cs) / 2 - 6;
              geo = { gx, gy, cs };
              drawSq(p, X, gx, gy, cs, { sums: false, hl: last });
              for (let k = 0; k < 9; k++) p.labelPx('x' + (k + 1), gx + (k % 3) * cs + 4, gy + Math.floor(k / 3) * cs + 3, { size: 9.5, color: c.muted, base: 'top', math: true });
              p.labelPx('点格子：' + (sign > 0 ? '+1' : '−1'), gx + 1.5 * cs, gy + 3 * cs + 12, { size: 11.5, align: 'center', base: 'top', color: c.muted });
              const lx = gx + 3 * cs + Math.max(22, p.W * 0.06), rh = (p.H - 16) / 7, mc = Math.min(8.5, rh / 3.6);
              CM.forEach((row, i) => {
                const y = 8 + i * rh, my = y + (rh - 3 * mc) / 2;
                p.px(g => {
                  for (let k = 0; k < 9; k++) {
                    const x = lx + (k % 3) * mc, yy = my + Math.floor(k / 3) * mc, v = row[k];
                    g.fillStyle = v > 0 ? Theme.a(c[ECOL[i]], 0.85) : v < 0 ? Theme.a(c.ink2, 0.45) : Theme.a(c.ink2, 0.05);
                    g.fillRect(x + 0.5, yy + 0.5, mc - 1, mc - 1);
                  }
                });
                const val = out[i], zero = Math.abs(val) < 1e-9;
                p.labelPx(EQN[i] + ' − 第 1 行', lx + 3 * mc + 10, y + rh / 2, { size: 12, color: c[ECOL[i]] });
                p.labelPx('= ' + numS(val), p.W - 12, y + rh / 2, { size: 13, mono: true, align: 'right', color: zero ? c.muted : c.ink, weight: zero ? '400' : '700' });
                if (!zero) p.px(g => { g.strokeStyle = c.ink; g.lineWidth = 1.2; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(p.W - 60, y + rh / 2 + 9); g.lineTo(p.W - 12, y + rh / 2 + 9); g.stroke(); g.setLineDash([]); });
              });
            },
          });
          p2.pointer({
            down: (x, y) => {
              if (!geo) return;
              const px = p2.X(x), py = p2.Y(y), i = Math.floor((py - geo.gy) / geo.cs), j = Math.floor((px - geo.gx) / geo.cs);
              if (i < 0 || i > 2 || j < 0 || j > 2) return;
              const k = i * 3 + j;
              X[k] += sign; last = k; touch(); upd2();
            },
          });
          const segS = W.seg([{ label: '点一格 +1', value: 1 }, { label: '点一格 −1', value: -1 }], { value: sign, onChange: v => { sign = v; p2.request(); } });
          const back = W.btn('还原成洛书', () => { X = LOSHU.slice(); last = null; upd2(); }, { small: true, kind: 'quiet', icon: 'undo' });
          F2.controls.append(segS, back);
          const ro2 = W.readouts(S2.fig);
          const rE = W.readout('等于 0 的方程', { parent: ro2 });
          const rM = W.readout('是幻方吗', { parent: ro2 });
          function upd2() {
            const out = LA.mv(CM, X), z = out.filter(v => Math.abs(v) < 1e-9).length;
            rE.set(z + ' / 7');
            rM.set(z === 7 ? OK('是 ✓') : NO('不是'));
            F2.setCaption(z === 7 ? '七个方程都等于 0：$M\\vec x=\\vec 0$，这个数阵是幻方。' : '改了一格，有 ' + (7 - z) + ' 个方程不再是 0（加粗的那几行）——它不在幻方空间里了。');
            p2.request();
          }
          upd2();
        },
      },
      /* ================= 5 应用：会自己改错的码 ================= */
      {
        id: 'hamming', kind: 'world', tag: '编码', title: '会自己改错的码',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S2 = L.split(body);
          W.why(text, { text: '20 世纪 40 年代末，汉明（Richard Hamming）在贝尔实验室用一台继电器计算机（Bell Model V），程序和数据打在纸带上。机器能**查出**出了错，却不知道错在哪一位：工作日它停下来亮灯，等操作员来修；周末没人值班，它就扔下出错的任务，直接做下一个。**能不能让数据自己带着"错在哪里"的线索？**' });
          U.paras(text, [
            '汉明连着两个周末白等了一场。他后来回忆当时的念头：机器既然能发现出错，为什么不能找出错在哪一位、自己改过来？1950 年，他在《贝尔系统技术杂志》上发表了《检错码与纠错码》。',
            '先说一种新的算术。这里的数只有 0 和 1，加法只看奇偶："**$1+1=0$**"——奇数加奇数是偶数。其余照常：$0+0=0$，$0+1=1+0=1$；乘法也照常。这叫**模 2** 的算术。',
            '$$\\begin{array}{c|cc}+&0&1\\\\\\hline 0&0&1\\\\ 1&1&\\ct{0}\\end{array}\\qquad\\qquad\\begin{array}{c|cc}\\times&0&1\\\\\\hline 0&0&0\\\\ 1&0&1\\end{array}$$',
            '7 个这样的数排成一列，就是"模 2 的 7 维空间"里的一个{x|向量}——一共只有 $2^7=128$ 个。加法是逐位相加（模 2），数乘只有乘 0、乘 1 两种。',
            '汉明的 (7,4) 码：4 位数据放在第 3、5、6、7 位，再配 3 个校验位（第 1、2、4 位），一共 7 位。规则只有一条：**右图三个圈，每个圈里四个数的和都是偶数**（模 2 等于 0）。三个校验位各自只在一个圈里，正好用来把奇偶凑齐。',
            '在"写数据"状态点金色的数字改数据，校验位自动跟着变。再切到"传输出错"，随便点一位把它翻掉：含这一位的圈变成奇数（朱色）。出了毛病的那几个圈——而且只有它们——共有的那一块，就是出错的位置。',
          ]);
          U.paras(S2.text, [
            '合格的 7 位串叫**码字**。三条"偶数"规则是三个右边为 0 的方程：$$H\\cx{\\vec c}=\\vec 0\\pmod 2,\\qquad H=\\begin{bmatrix}0&0&0&1&1&1&1\\\\0&1&1&0&0&1&1\\\\1&0&1&0&1&0&1\\end{bmatrix}.$$',
            '又是齐次方程组！前面的证明只用了加法和数乘的规则，模 2 照样成立。所以码字组成一个{k|子空间}：两个码字逐位相加，还是码字。右图列出了全部 16 个码字，任点两个看看。',
            '4 个数据位随便取，$2^4=16$ 个码字——这个子空间是 4 维的，住在 128 个向量组成的 7 维空间里。',
            '纠错也来自"线性"：收到 $\\vec r=\\vec c+\\vec e$（$\\vec e$ 只在出错的那一位是 1），$H\\vec r=H\\vec c+H\\vec e=H\\vec e$——只和错误有关。$H$ 的第 $k$ 列恰好是 $k$ 的二进制，所以 $H\\vec r$ 读出来就是出错的位置。今天服务器里的纠错内存（ECC 内存），用的就是汉明码一类的思路。',
          ]);

          /* ---- 图一：三个圈 ---- */
          let data = [1, 0, 1, 1], cw = HM.encode(data), rv = cw.slice(), mode = 'write', regions = null, cells = null;
          const F = W.figure(fig, { title: '三个圈，每个圈里都是偶数', legend: [['gold', '数据位'], ['blue', '偶'], ['accent', '奇 · 翻掉的位']] });
          const p = new Plot(F.body, {
            height: 340, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C();
              const bw = Math.max(22, Math.min(34, (p.W - 40) / 7.5)), withStrip = p.H >= 250;
              const R = Math.max(18, Math.min(p.W * 0.15, (p.H - (withStrip ? bw + 70 : 46)) / 2.92));
              regions = venn(p, rv, { cx: p.W / 2, cy: 30 + 1.62 * R, R, c: cw, showPos: mode === 'err' });
              cells = withStrip ? strip7(p, rv, (p.W - 7 * bw) / 2, p.H - bw - 8, bw, { c: cw, index: true }) : null;
              p.labelPx(mode === 'write' ? '点金色数字改数据' : '点任意一位，把它翻掉', p.W - 10, 14, { align: 'right', size: 11, color: c.muted });
            },
          });
          p.pointer({
            down: (x, y) => {
              const X = p.X(x), Y = p.Y(y);
              let k = 0;
              if (cells) cells.forEach(([cx, cy, w, h], i) => { if (X >= cx && X <= cx + w && Y >= cy && Y <= cy + h) k = i + 1; });
              if (!k && regions) { let bd = 30; for (let j = 1; j <= 7; j++) { const q = regions[j], dd = Math.hypot(q[0] - X, q[1] - Y); if (dd < bd) { bd = dd; k = j; } } }
              if (k) click(k);
            },
          });
          const segM = W.seg([{ label: '写数据', value: 'write' }, { label: '传输出错', value: 'err' }], { value: mode, onChange: v => { mode = v; rv = cw.slice(); upd(); } });
          const fixB = W.btn('纠正', () => { rv = HM.decode(rv).c; upd(); }, { small: true, icon: 'undo' });
          F.controls.append(segM, fixB);
          const ro = W.readouts(fig);
          const rD = W.readout('数据', { parent: ro, color: 'gold' });
          const rR = W.readout('收到的 7 位', { parent: ro });
          const rS = W.readout('伴随式 $H\\vec r$', { parent: ro });
          let note = '';
          function click(k) {
            note = '';
            if (mode === 'write') {
              const di = [3, 5, 6, 7].indexOf(k);
              if (di < 0) note = '第 ' + k + ' 位是校验位：它由数据决定，用来把它所在的圈凑成偶数。';
              else { data[di] ^= 1; cw = HM.encode(data); rv = cw.slice(); }
            } else rv[k - 1] ^= 1;
            upd();
          }
          function upd() {
            const s = HM.syndrome(rv), pos = s[0] * 4 + s[1] * 2 + s[2];
            const bad = rv.map((v, i) => (v !== cw[i] ? i + 1 : 0)).filter(Boolean);
            rD.set(data.join(' '));
            rR.set(rv.join(''));
            rS.set(s.join('') + (pos ? ' → 第 ' + pos + ' 位' : ' → 合格'));
            fixB.style.display = mode === 'err' ? '' : 'none';
            fixB.disabled = !pos;
            let cap;
            if (mode === 'write') cap = note || '码字 ' + cw.join('') + '：三个圈都是偶数。改一位数据，有的圈会变奇，校验位跟着翻过来补齐。';
            else if (!bad.length) cap = '还没出错。点任意一位，把它翻掉。';
            else if (bad.length === 1) cap = '翻掉了第 ' + bad[0] + ' 位：变奇的圈共有的那一块正是它，伴随式 ' + s.join('') + ' 是 ' + pos + ' 的二进制。按"纠正"改回来。';
            else if (!pos) cap = '翻了 ' + bad.length + ' 位，三个圈却都是偶数——错成了另一个码字，查不出来。';
            else cap = '翻了 ' + bad.length + ' 位：伴随式指向第 ' + pos + ' 位，' + (bad.includes(pos) ? '只改得对其中一位' : '可那一位根本没错') + '——(7,4) 码只保证纠正**一位**错。';
            F.setCaption(cap);
            p.request();
          }
          upd();

          /* ---- 图二：16 个码字 ---- */
          const CW = U.range(16).map(m => HM.encode([m >> 3 & 1, m >> 2 & 1, m >> 1 & 1, m & 1]));
          let sel = [5, 10], boxes = null;
          const sumOf = () => CW[sel[0]].map((v, i) => v ^ CW[sel[1]][i]);
          const idxOf = w => CW.findIndex(x => x.every((v, i) => v === w[i]));
          const F2 = W.figure(S2.fig, { title: '16 个码字：加起来还是码字', legend: [['gold', '选中的两个'], ['blue', '它们的和']] });
          const p2 = new Plot(F2.body, {
            height: 230, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), cols = 4, cwid = (p.W - 20) / cols, rh = (p.H - 14) / 4;
              const bw = Math.max(8, Math.min(17, cwid / 8.4, rh * 0.5)), si = idxOf(sumOf());
              boxes = [];
              CW.forEach((w, i) => {
                const col = i % cols, row = Math.floor(i / cols);
                const x0 = 10 + col * cwid + (cwid - 7 * bw) / 2, y0 = 7 + row * rh + (rh - bw) / 2;
                boxes.push([10 + col * cwid, 7 + row * rh, cwid, rh]);
                const isSel = sel.includes(i), isSum = i === si;
                if (isSel || isSum) p.px(g => { g.lineWidth = isSum ? 2.4 : 2; g.strokeStyle = isSum ? c.blue : c.gold; p._rr(x0 - 5, y0 - 5, 7 * bw + 10, bw + 10, 5); g.stroke(); });
                if (isSel && isSum) p.px(g => { g.lineWidth = 1.6; g.strokeStyle = c.gold; p._rr(x0 - 8, y0 - 8, 7 * bw + 16, bw + 16, 7); g.stroke(); });
                strip7(p, w, x0, y0, bw, {});
              });
            },
          });
          p2.pointer({
            down: (x, y) => {
              if (!boxes) return;
              const X = p2.X(x), Y = p2.Y(y), i = boxes.findIndex(([bx, by, w, h]) => X >= bx && X <= bx + w && Y >= by && Y <= by + h);
              if (i < 0) return;
              sel = [sel[1], i]; upd2();
            },
          });
          const ro2 = W.readouts(S2.fig);
          const rC = W.readout('$\\vec c_1+\\vec c_2$（模 2）', { parent: ro2, color: 'blue' });
          const rH = W.readout('$H(\\vec c_1+\\vec c_2)$', { parent: ro2 });
          function upd2() {
            const s = sumOf(), h = HM.syndrome(s);
            rC.set(CW[sel[0]].join('') + ' + ' + CW[sel[1]].join('') + ' = ' + s.join(''));
            rH.set(h.join('') + (h.some(Boolean) ? '' : OK(' · 是码字 ✓')));
            F2.setCaption(sel[0] === sel[1] ? '同一个码字加它自己：$\\vec c+\\vec c=\\vec 0$（$1+1=0$）。全 0 的 0000000 也是码字——子空间都含零向量。'
              : '点两个码字（金框），它们逐位模 2 相加的结果总在这 16 个里面（蓝框）。再点同一个两次试试。');
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 6 应用：回路电流 ================= */
      {
        id: 'kcl', kind: 'world', tag: '电路', title: '回路电流',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1845 年，还在柯尼斯堡读大学的基尔霍夫（Gustav Kirchhoff）写下了电路的两条定律。第一条是**电流定律**：流进每个节点的电流，等于流出的电流——电荷不会在接头处堆起来。',
            '右图是一个小网络（示意）：4 个节点、5 根导线。给每根导线一个电流（顺着箭头为正，逆着为负），5 个数就是 $\\mathbb R^5$ 里的一个{x|向量} $\\cx{\\vec i}=(i_{AB},i_{BC},i_{CD},i_{DA},i_{BD})$。',
            '电流定律在每个节点给一个方程，比如节点 $B$：$i_{AB}-i_{BC}-i_{BD}=0$。右边都是 0——又是一个**齐次方程组**！所以合格的电流分配组成 $\\mathbb R^5$ 的一个{k|子空间}：两种合格的分配相加、或者整体乘一个数，仍然合格。',
            '最简单的合格分配是一圈"**回路电流**"：电流沿一个圈流一周，经过的每个节点都是进一份、出一份。拖动两个滑块，把左右两个回路叠加起来：中间的导线 $BD$ 上是两者之差，四个节点始终平衡。',
            '反过来，**每一种**合格的分配都是这两个回路电流的叠加：这个子空间是 2 维的。5 根导线 − 4 个节点 + 1 = 2——第五章会讲基尔霍夫怎样数出独立的回路。',
            '切到"外接电源"：从 $A$ 灌进 1 安、从 $C$ 取出 1 安。节点方程的右边不再全是 0，合格的分配就**不再**组成子空间——两种合格的分配相加，就成了灌进 2 安。切到"乱改一根"：只改 $AB$ 一根导线，$A$、$B$ 两个节点立刻失衡，这组电流跑出了子空间。',
            '这里的线性代数：满足电流定律的电流 = 一个齐次方程组的解 = 子空间；电路里的**叠加原理**，说的就是这个子空间对加法封闭。',
          ]);

          const ND = { A: [-2.3, 0], B: [0, 1.4], C: [2.3, 0], D: [0, -1.4] };
          const ED = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['B', 'D']];
          const LP1 = [1, 0, 0, 1, 1], LP2 = [0, 1, 1, 0, -1], PART = [1, 1, 0, 0, 0], PERT = [0.8, 0, 0, 0, 0];
          let J1 = 1, J2 = 0.5, mode = 'loops';
          const phase = [0, 0, 0, 0, 0];
          const cur = () => [0, 1, 2, 3, 4].map(e => J1 * LP1[e] + J2 * LP2[e] + (mode === 'ext' ? PART[e] : 0) + (mode === 'bad' ? PERT[e] : 0));
          const inj = n => (mode === 'ext' ? (n === 'A' ? 1 : n === 'C' ? -1 : 0) : 0);
          const net = (I, n) => ED.reduce((s, [a, b], e) => s + (b === n ? I[e] : 0) - (a === n ? I[e] : 0), 0) + inj(n);
          const elen = ED.map(([a, b]) => Math.hypot(ND[b][0] - ND[a][0], ND[b][1] - ND[a][1]));
          const F = W.figure(fig, { title: '每个节点：进 = 出', legend: [['gold', '电流'], ['blue', '回路'], ['accent', '失衡']] });
          const p = new Plot(F.body, {
            xmin: -3.3, xmax: 3.3, ymin: -2.05, ymax: 2.05, equal: true, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), I = cur();
              /* 两个回路（顺时针为正） */
              [[-0.8, 0, J1, '①'], [0.8, 0, J2, '②']].forEach(([x, y, J, nm]) => {
                const r = 0.4, al = Math.abs(J) < 1e-9 ? 0.25 : 0.85, sg = J < 0 ? -1 : 1;
                const a0 = Math.PI * 0.62, a1 = a0 - sg * Math.PI * 1.55;
                p.arc(x, y, r, Math.min(a0, a1), Math.max(a0, a1), { color: c.blue, width: 1.8, alpha: al });
                const ex = x + r * Math.cos(a1), ey = y + r * Math.sin(a1), tx = sg * Math.sin(a1), ty = -sg * Math.cos(a1);
                p.arrow(ex - tx * 0.12, ey - ty * 0.12, ex + tx * 0.02, ey + ty * 0.02, { color: c.blue, width: 1.8, head: 9, alpha: al });
                p.label(nm, x, y + 0.08, { align: 'center', size: 14, color: c.blue, alpha: al });
                p.label(f1(J) + ' 安', x, y - 0.17, { align: 'center', size: 11, mono: true, color: c.blue, alpha: al });
              });
              /* 导线、流动的电荷、电流箭头 */
              ED.forEach(([a, b], e) => {
                const A = ND[a], B = ND[b], v = I[e], L = elen[e], ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
                p.seg(A[0], A[1], B[0], B[1], { color: c.ink2, width: 1.6, alpha: 0.65 });
                if (Math.abs(v) > 1e-9) {
                  for (let m = 0; m < 6; m++) {
                    let t = (m / 6 + phase[e]) % 1; if (t < 0) t += 1;
                    const s = 0.14 + 0.72 * t;
                    p.dot(A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, { color: c.gold, r: 2 + Math.min(1.6, Math.abs(v)), ring: 0, glow: false, alpha: 0.7 });
                  }
                  const sg = Math.sign(v), tm = e === 4 ? 0.3 : 0.5, mx = A[0] + (B[0] - A[0]) * tm, my = A[1] + (B[1] - A[1]) * tm;
                  p.arrow(mx - sg * ux * 0.2, my - sg * uy * 0.2, mx + sg * ux * 0.2, my + sg * uy * 0.2, { color: c.gold, width: 1.6 + Math.min(2.4, Math.abs(v) * 1.2), head: 11 });
                }
                const tm = e === 4 ? 0.3 : 0.5, mx = A[0] + (B[0] - A[0]) * tm, my = A[1] + (B[1] - A[1]) * tm;
                let nx = -uy, ny = ux;
                if (e === 4) { nx = 1; ny = 0; } else if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; }
                p.label(f1(v), mx + nx * 0.3, my + ny * 0.3, { align: 'center', size: 12, mono: true, color: Math.abs(v) > 1e-9 ? c.gold : c.muted, bg: true });
              });
              /* 外接电源 */
              if (mode === 'ext') {
                p.arrow(-3.25, 0, -2.5, 0, { color: c.ink2, width: 2.2, head: 10 });
                p.label('灌进 1 安', -2.9, 0.22, { align: 'center', size: 11, color: c.ink2, bg: true });
                p.arrow(2.5, 0, 3.25, 0, { color: c.ink2, width: 2.2, head: 10 });
                p.label('取出 1 安', 2.9, 0.22, { align: 'center', size: 11, color: c.ink2, bg: true });
              }
              /* 节点 */
              Object.keys(ND).forEach(n => {
                const [x, y] = ND[n], ok = Math.abs(net(I, n)) < 1e-9;
                p.circle(x, y, 0.17, { fill: c.panel, color: ok ? c.ink2 : c.accent, width: ok ? 1.6 : 2.6 });
                p.label(n, x, y, { align: 'center', size: 13, math: true, color: ok ? c.ink : c.accent });
                if (!ok) p.label('进 ≠ 出', x, y + (y >= 0 ? 0.36 : -0.36), { align: 'center', size: 11, color: c.accent, bg: true });
              });
            },
          });
          U.loop(dt => {
            const I = cur();
            I.forEach((v, e) => { phase[e] = (phase[e] + v * dt * 0.5 / elen[e]) % 1; });
            p.request();
          });
          const s1 = W.slider({ label: '回路 ① $J_1$', min: -2, max: 2, step: 0.1, value: J1, color: 'blue', onInput: v => { J1 = v; upd(); } });
          const s2 = W.slider({ label: '回路 ② $J_2$', min: -2, max: 2, step: 0.1, value: J2, color: 'blue', onInput: v => { J2 = v; upd(); } });
          const segM = W.seg([{ label: '回路叠加', value: 'loops' }, { label: '外接电源', value: 'ext' }, { label: '乱改一根', value: 'bad' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(s1, s2, segM);
          const ro = W.readouts(fig);
          const rI = W.readout('$\\vec i$（安）', { parent: ro, color: 'gold' });
          const rN = W.readout('平衡的节点', { parent: ro });
          const rS = W.readout('这组电流', { parent: ro });
          function upd() {
            const I = cur(), n = Object.keys(ND).filter(k => Math.abs(net(I, k)) < 1e-9).length;
            rI.set('(' + I.map(f1).join(', ') + ')');
            rN.set(n === 4 ? '4 / 4' : NO(n + ' / 4'));
            rS.set(mode === 'loops' ? OK('合格 · 在子空间里') : mode === 'ext' ? '合格（右边不是 0）' : NO('不合格'));
            F.setCaption(mode === 'loops' ? '$\\vec i=J_1\\cdot$回路① $+\\,J_2\\cdot$回路②：$i_{BD}=J_1-J_2=' + f1(J1 - J2) + '$。叠加几圈回路电流，节点总是平衡。'
              : mode === 'ext' ? '外接电源：合格的分配 = 一种固定的流法（$A\\to B\\to C$）+ 任意回路电流。它们不过"原点"：全 0 的电流不合格。'
                : '只给 $AB$ 多加 0.8 安：$A$ 流出的多了，$B$ 流进的多了——两个节点失衡，跑出了子空间。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用：能复制出来的收益 ================= */
      {
        id: 'market', kind: 'world', tag: '经济学', title: '能复制出来的收益',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '假想明年只有两种可能（示意）：经济**好**，或者经济**差**。一种资产就是一张"在每种情况下付你多少钱"的单子——一个二维{x|向量}。比如债券 $(1,1)$：好坏都付 1 元；股票 $(2,\\,0.5)$：好时付 2 元，差时只付 5 角。',
            '买 $x$ 份债券、$y$ 份股票（份数可以是负的，叫"卖空"），明年拿到 $x(1,1)+y(2,\\,0.5)$——一个线性组合。所有能这样凑出来的收益，就是这几种资产**张成的子空间**。',
            '1953 年，阿罗（Kenneth Arrow）在一篇论文里指出：如果资产张成**整个**空间——任何一种收益都凑得出来——人们就能把风险分摊到最好。这样的市场后来叫**完全市场**。阿罗在 1972 年获得诺贝尔经济学奖。',
            '右图拖动{x|股票}的收益，再拖动{b|紫色}的目标收益，比如只在经济差时赔 1 元的"保险" $(0,1)$。股票和债券不共线时，它们张成整个平面：任何目标都能复制，图里画出了凑法。',
            '把股票拖到对角线上（好坏付一样的钱，和债券成比例）：张成只剩一条{k|直线}，市场不完全——"保险"买不到。再加一种只在经济好时付钱的资产（期权），又张成了整个平面。',
            '这里的线性代数：能复制的收益 = 资产张成的子空间；完全市场 ⇔ 这个子空间就是整个空间。可能的情况有几种，就至少需要几种"互不多余"的资产。现实里的情况多得数不清，资产却有限——大多数市场都是不完全的。',
          ]);

          const BOND = [1, 1], OPT = [1.5, 0], NAMES = ['债券', '股票', '期权'];
          let stock = [2, 0.5], tgt = [0, 1], mode = 'two';
          const assets = () => (mode === 'bond' ? [BOND] : mode === 'two' ? [BOND, stock] : [BOND, stock, OPT]);
          const F = W.figure(fig, { title: '资产张成的子空间', legend: [['gold', '资产'], ['blue', '张成'], ['violet', '目标收益']] });
          const p = new Plot(F.body, {
            xmin: -1.6, xmax: 3.6, ymin: -1.3, ymax: 2.9, equal: true, height: 330, xlabel: '', ylabel: '',
            draw(p) {
              const c = C(), vs = assets(), d = LA.spanDim(vs), r = LA.inSpan(vs, tgt), v = p.v;
              if (d === 2) {
                p.rect(v.xmin, v.ymin, v.xmax - v.xmin, v.ymax - v.ymin, { fill: Theme.a('blue', 0.07) });
                p.label('张成整个平面：完全市场', v.xmin + 0.12, v.ymax - 0.22, { size: 12, color: c.blue, bg: true });
              } else {
                const u = nrm(vs[0].concat(0)).slice(0, 2);
                p.seg(-9 * u[0], -9 * u[1], 9 * u[0], 9 * u[1], { color: c.blue, width: 2.6 });
                p.label('张成一条直线：不完全', v.xmin + 0.12, v.ymax - 0.22, { size: 12, color: c.blue, bg: true });
              }
              p.label('经济好时 →', v.xmax - 0.08, 0, { dy: 12, align: 'right', size: 11.5, color: c.muted });
              p.label('经济差时', 0, v.ymax - 0.1, { dx: 8, size: 11.5, color: c.muted, base: 'top' });
              if (r.ok) {
                let cu = [0, 0];
                vs.forEach((w, i) => {
                  const k = r.c[i];
                  if (Math.abs(k) < 1e-9) return;
                  const nx = [cu[0] + k * w[0], cu[1] + k * w[1]];
                  p.arrow(cu[0], cu[1], nx[0], nx[1], { color: c.gold, width: 1.6, dash: [5, 4], alpha: 0.8, head: 8 });
                  cu = nx;
                });
              } else {
                const u = nrm(vs[0].concat(0)).slice(0, 2), t = tgt[0] * u[0] + tgt[1] * u[1];
                p.seg(tgt[0], tgt[1], t * u[0], t * u[1], { color: c.accent, width: 1.4, dash: [4, 4] });
                p.label('凑不出来', tgt[0], tgt[1], { dx: -10, dy: 16, align: 'right', size: 11.5, color: c.accent, bg: true });
              }
              vs.forEach((w, i) => {
                p.vec(0, 0, w[0], w[1], { color: c.gold, width: 2.8 });
                p.label(NAMES[i] + ' (' + f1(w[0]) + ', ' + f1(w[1]) + ')', w[0], w[1], { dx: 9, dy: i === 2 ? 14 : -13, size: 11.5, color: c.gold, bg: true });
              });
              p.dot(tgt[0], tgt[1], { color: c.violet, r: 4 });
              p.label('目标 (' + f1(tgt[0]) + ', ' + f1(tgt[1]) + ')', tgt[0], tgt[1], { dx: -10, dy: -14, align: 'right', size: 11.5, color: c.violet, bg: true });
            },
          });
          const snap = (x, y, lx, hx, ly, hy) => [U.clamp(Math.round(x * 10) / 10, lx, hx), U.clamp(Math.round(y * 10) / 10, ly, hy)];
          p.handle({
            get: () => stock, color: 'gold', hidden: () => mode === 'bond',
            set: (x, y) => { const s = snap(x, y, -1.2, 3.3, -1.1, 2.7); if (Math.abs(s[0] - s[1]) < 0.15) s[1] = s[0]; if (Math.hypot(s[0], s[1]) < 0.3) return; stock = s; upd(); },
          });
          p.handle({ get: () => tgt, color: 'violet', set: (x, y) => { tgt = snap(x, y, -1.4, 3.4, -1.1, 2.7); upd(); } });
          const segM = W.seg([{ label: '只有债券', value: 'bond' }, { label: '债券 + 股票', value: 'two' }, { label: '再加期权', value: 'three' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(segM);
          const ro = W.readouts(fig);
          const rS = W.readout('张成', { parent: ro, color: 'blue' });
          const rC = W.readout('凑法（份数）', { parent: ro, color: 'gold' });
          const rT = W.readout('目标能复制吗', { parent: ro });
          function upd() {
            const vs = assets(), d = LA.spanDim(vs), r = LA.inSpan(vs, tgt);
            rS.set(d === 2 ? '整个平面' : '一条直线');
            if (r.ok) {
              const terms = vs.map((w, i) => [r.c[i], NAMES[i]]).filter(([k]) => Math.abs(k) > 1e-9);
              rC.set(terms.length ? terms.map(([k, nm], i) => (i ? (k < 0 ? ' − ' : ' + ') + f2(Math.abs(k)) : f2(k)) + ' ' + nm).join('') : '什么都不买');
            } else rC.set('—');
            rT.set(r.ok ? OK('能 ✓') : NO('不能 ✗'));
            F.setCaption(d === 2 ? '资产张成整个平面：任何一种收益都能用它们凑出来（虚线箭头是凑法）。'
              : mode === 'bond' ? '只有债券：能凑出的只是"好坏一样多"的收益——对角线。' : '股票和债券成比例，张成只剩对角线：只在经济差时赔钱的保险，凑不出来。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 趣题：并与交 ================= */
      {
        id: 'union', kind: 'puzzle', title: '并与交',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S2 = L.split(body);
          U.paras(text, ['手里有两个子空间 $\\ck{U}$、$\\ci{V}$，能不能用它们拼出新的子空间？先猜一猜。']);
          W.quiz(text, {
            q: '把两个子空间**合在一起**——并 $\\ck{U}\\cup\\ci{V}$：在 $U$ 里、或者在 $V$ 里的向量——它还是子空间吗？',
            options: ['总是', '一般不是', '从来不是'], answer: 1,
            explain: '右图：$\\cx{\\vec u}$ 在 $U$ 上、$\\cx{\\vec v}$ 在 $V$ 上，$\\cx{\\vec u}+\\cx{\\vec v}$ 却两条线都不在——加法关不住。只有一个包含另一个时（比如两条线重合），并才是子空间。',
          });
          U.paras(text, [
            '拖动右图的两个金点，它们各自决定一条过原点的直线 $\\ck{U}$、$\\ci{V}$——每条都是子空间。看 $\\cx{\\vec u}+\\cx{\\vec v}$ 落在哪里。',
            '最简单的例子：$x$ 轴 ∪ $y$ 轴。$(1,0)$ 和 $(0,1)$ 都在里面，$(1,1)$ 却哪条轴上都没有。',
          ]);
          W.quiz(S2.text, {
            q: '两个子空间**都包含**的向量——交 $\\ck{U}\\cap\\ci{V}$——组成子空间吗？',
            options: ['总是', '一般不是', '从来不是'], answer: 0,
            explain: '若 $\\vec a$、$\\vec b$ 同时在 $U$ 和 $V$ 里，$\\vec a+\\vec b$ 在 $U$ 里（$U$ 关得住），也在 $V$ 里（$V$ 关得住）——还在交里；数乘同理；$\\vec 0$ 两边都有。**交总是子空间。**',
          });
          U.paras(S2.text, [
            '右图两个过原点的平面，拖动滑块转动 $\\ci{V}$：交线一直是一条过原点的直线；转到和 $\\ck{U}$ 重合时，交就是整个平面。',
            '**回到幻方**：每一条"这条线的和 = 第一行的和"单独就是 $\\mathbb R^9$ 里的一个子空间（一个齐次方程的解集）。幻方空间是 7 个这样的子空间的**交**——又一次看出它是子空间。',
          ]);

          /* ---- 图一：并 ---- */
          let u = [2, 0.6], v = [0.4, 1.5];
          const crs = (a, b) => a[0] * b[1] - a[1] * b[0];
          const par = (a, b) => Math.abs(crs(a, b)) < 1e-9 * (1 + Math.hypot(...a) * Math.hypot(...b));
          const F1 = W.figure(fig, { title: '并：两条线合在一起', legend: [['blue', '$U$'], ['green', '$V$'], ['accent', '跑出去了']] });
          const p1 = new Plot(F1.body, {
            xmin: -3.2, xmax: 3.2, ymin: -2.5, ymax: 2.5, equal: true, height: 300,
            draw(p) {
              const c = C(), w = [u[0] + v[0], u[1] + v[1]];
              const ok = Math.hypot(...w) < 1e-9 || par(w, u) || par(w, v);
              const line = (a, col, nm) => {
                const L0 = Math.hypot(...a), e = [a[0] / L0, a[1] / L0];
                const t = 0.9 * Math.min(Math.abs(e[0]) > 1e-9 ? 2.9 / Math.abs(e[0]) : 9, Math.abs(e[1]) > 1e-9 ? 2.2 / Math.abs(e[1]) : 9);
                p.seg(-9 * e[0], -9 * e[1], 9 * e[0], 9 * e[1], { color: col, width: 2.4 });
                p.label(nm, t * e[0], t * e[1], { dx: 10, dy: -4, size: 14, math: true, color: col, bg: true });
              };
              line(u, c.blue, 'U'); line(v, c.green, 'V');
              p.seg(u[0], u[1], w[0], w[1], { color: c.ink2, width: 1.1, dash: [4, 4] });
              p.seg(v[0], v[1], w[0], w[1], { color: c.ink2, width: 1.1, dash: [4, 4] });
              p.vec(0, 0, w[0], w[1], { color: ok ? c.blue : c.accent, width: 2.4 });
              p.label('u + v', w[0], w[1], { dx: 10, dy: -10, size: 13.5, math: true, color: ok ? c.blue : c.accent, bg: true });
              p.vec(0, 0, u[0], u[1], { color: c.gold, width: 2.8 });
              p.vec(0, 0, v[0], v[1], { color: c.gold, width: 2.8 });
              p.label('u', u[0], u[1], { dx: 10, dy: 10, size: 15, math: true, color: c.gold, bg: true });
              p.label('v', v[0], v[1], { dx: -12, dy: -8, size: 15, math: true, color: c.gold, bg: true, align: 'right' });
            },
          });
          const clampV = (x, y) => [U.clamp(x, -2.9, 2.9), U.clamp(y, -2.2, 2.2)];
          const snapTo = (a, ref) => { const L0 = Math.hypot(...a) * Math.hypot(...ref); if (L0 > 0 && Math.abs(crs(a, ref)) / L0 < 0.07) { const t = (a[0] * ref[0] + a[1] * ref[1]) / (ref[0] * ref[0] + ref[1] * ref[1]); return [ref[0] * t, ref[1] * t]; } return a; };
          p1.handle({ get: () => u, color: 'gold', set: (x, y) => { const q = snapTo(clampV(x, y), v); if (Math.hypot(...q) < 0.3) return; u = q; upd1(); } });
          p1.handle({ get: () => v, color: 'gold', set: (x, y) => { const q = snapTo(clampV(x, y), u); if (Math.hypot(...q) < 0.3) return; v = q; upd1(); } });
          const sameB = W.btn('让两条线重合', () => { v = [-0.6 * u[0], -0.6 * u[1]]; upd1(); }, { small: true });
          const apartB = W.btn('分开', () => { u = [2, 0.6]; v = [0.4, 1.5]; upd1(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F1.controls.append(sameB, apartB);
          const ro1 = W.readouts(fig);
          const r1 = W.readout('$\\vec u+\\vec v$', { parent: ro1 });
          const r2 = W.readout('$U\\cup V$', { parent: ro1 });
          function upd1() {
            const w = [u[0] + v[0], u[1] + v[1]], ok = Math.hypot(...w) < 1e-9 || par(w, u) || par(w, v), same = par(u, v);
            r1.set(ok ? OK('在 U ∪ V 里 ✓') : NO('两条线都不在 ✗'));
            r2.set(same ? OK('就是一条线：子空间') : NO('两条线：不是子空间'));
            F1.setCaption(same ? '两条线重合，并就是这一条线——子空间。' : '$\\vec u+\\vec v$ 不在 $U$ 上，也不在 $V$ 上：并关不住加法。');
            p1.request();
          }
          upd1();

          /* ---- 图二：交 ---- */
          const N1 = [0, 0, 1], AX = nrm([1, 0.45, 0]), BU = [AX, LA.cross(N1, AX)];
          let phi = 50, cam = null;
          const view = { yaw: -1.2, pitch: 0.5 };
          const rotAbout = (x, k, t) => { const c = Math.cos(t), s = Math.sin(t), kx = LA.cross(k, x), kd = LA.dot(k, x); return [0, 1, 2].map(i => x[i] * c + kx[i] * s + k[i] * kd * (1 - c)); };
          const BV = () => { const n2 = rotAbout(N1, AX, phi * Math.PI / 180); return [AX, LA.cross(n2, AX)]; };
          const F2 = W.figure(S2.fig, { title: '交：两个平面都包含的', legend: [['blue', '$U$'], ['green', '$V$'], ['ink', '$U\\cap V$']] });
          const p2 = new Plot(F2.body, {
            height: 330, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), bv = BV(), d = LA.capDim(BU, bv);
              cam = LA.camFit(p, view, { fit: 2.5, center: [0, 0, 0], dy: 4 });
              axes0(p, cam, 2.1, { alpha: 0.4 });
              patch(p, cam, [0, 0, 0], BU[0], BU[1], 2, 2, c.blue, { fillAlpha: 0.13 });
              patch(p, cam, [0, 0, 0], bv[0], bv[1], 2, 1.7, c.green, { fillAlpha: 0.12 });
              if (d === 1) {
                seg3(p, cam, sc3(AX, -2.6), sc3(AX, 2.6), { color: c.ink, width: 3.4, glow: true });
                lab3(p, cam, sc3(AX, 2.6), 'U ∩ V', { color: c.ink, size: 13 });
                arrow3(p, cam, [0, 0, 0], sc3(AX, 1.4), { color: c.gold, width: 2.6 });
                arrow3(p, cam, [0, 0, 0], sc3(AX, -1.0), { color: c.gold, width: 2.2 });
                lab3(p, cam, sc3(AX, 1.4), 'a', { color: c.gold, math: true, size: 14, dx: 4, dy: 14 });
                lab3(p, cam, sc3(AX, -1.0), '−0.7a', { color: c.gold, math: true, size: 13, dx: -8, dy: 14, align: 'right' });
              }
              p.labelPx('拖动画面旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
            },
          });
          LA.orbit(p2, view);
          const sp = W.slider({ label: '转动 $V$', min: -90, max: 90, step: 1, value: phi, fmt: v => Math.round(v) + '°', onInput: v => { phi = Math.abs(v) < 2 ? 0 : v; upd2(); } });
          F2.controls.append(sp);
          const ro2 = W.readouts(S2.fig);
          const rD = W.readout('$\\dim(U\\cap V)$', { parent: ro2 });
          const rT = W.readout('交是', { parent: ro2 });
          function upd2() {
            const d = LA.capDim(BU, BV());
            rD.set(String(d));
            rT.set(d === 1 ? '过原点的直线' : '整个平面（$U=V$）');
            F2.setCaption(d === 1 ? '交线上的向量（金）两个平面都包含：加、减、伸缩，都还在交线上。' : '转到 0°：$V$ 和 $U$ 重合，交就是整个平面。');
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 9 高观点：挪开了的子空间 ================= */
      {
        id: 'affine', kind: 'deep', title: '挪开了的子空间',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S2 = L.split(body);
          W.why(text, { text: '$A\\cx{\\vec x}=\\cb{\\vec b}$（$\\vec b\\ne\\vec 0$）的解集不是子空间——可它也不是一堆乱七八糟的点：明明还是一条直线、一个平面，只是不过原点。**这种"挪开了的子空间"该怎样描述？**' });
          U.paras(text, [
            '把一个子空间 $\\ck{U}$ 整体平移一个向量 $\\cx{\\vec p}$，得到 $\\cx{\\vec p}+\\ck{U}=\\{\\cx{\\vec p}+\\vec u:\\ \\vec u\\in\\ck{U}\\}$，叫**仿射子空间**。不过原点的直线、平面都是。',
            '方程 $x+2y=\\cb{b}$ 的解是一条直线。右图拖动它上面的两个解 $\\cx{\\vec x_1}$、$\\cx{\\vec x_2}$：它们的差 $\\vec x_1-\\vec x_2$（从原点画出）始终落在{k|蓝线} $x+2y=0$ 上——那是齐次方程的解集。',
            '道理只有一行：$A(\\cx{\\vec x_1}-\\cx{\\vec x_2})=\\cb{\\vec b}-\\cb{\\vec b}=\\vec 0$。所以任意两个解只差一个齐次解；反过来，一个解加上任意一个齐次解，还是解。',
          ]);
          W.keybox(text, {
            title: '通解 = 特解 + 齐次解', tex: '\\{\\cx{\\vec x}:\\ A\\cx{\\vec x}=\\cb{\\vec b}\\}=\\cx{\\vec x_p}+\\ck{\\{\\vec x:\\ A\\vec x=\\vec 0\\}}',
            note: '$\\vec x_p$ 是随便哪一个特解（卷一第七章）；换一个特解，平移出来的还是同一个集合。所以方程组要么无解，要么解集是一个仿射子空间，它的"方向"就是齐次方程组的解空间。',
          });
          U.paras(S2.text, [
            '**回到幻方**：幻和是 15 的 3×3 幻方不组成子空间，可它们组成一个仿射子空间：$$\\{\\text{幻和 15 的幻方}\\}=\\text{洛书}+\\ck{\\{\\text{幻和 0 的幻方}\\}}.$$',
            '右图拖动金点 $(a,b)$：卢卡斯的通式（后面几章细讲）给出一个中心是 5、幻和是 15 的幻方 $\\cx{S}$。它减去洛书，每条线的和都变成 0——落进{k|幻和为 0 的子空间}。',
            '幻和为 0 的幻方只要 $a$、$b$ 两个数就定下来（2 维）。所以幻和 15 的幻方是 9 维空间里一张"挪开了"的平面。洛书在这张平面上，1 到 9 的另外 7 个幻方也在——终章会把它们找出来。',
          ]);

          /* ---- 图一：x + 2y = b ---- */
          const DN = (() => { const L0 = Math.hypot(2, 1); return [2 / L0, -1 / L0]; })();
          let b = 3, s1 = 1.3, s2 = -1.2;
          const xp = bb => [bb / 5, 2 * bb / 5];
          const Xof = s => [xp(b)[0] + s * DN[0], xp(b)[1] + s * DN[1]];
          const Aof = q => q[0] + 2 * q[1];
          const F1 = W.figure(fig, { title: '两个解的差', legend: [['gold', '解 $\\vec x_1,\\vec x_2$'], ['blue', '$A\\vec x=\\vec 0$ 的解'], ['ink', '$A\\vec x=b$ 的解']] });
          const p1 = new Plot(F1.body, {
            xmin: -4, xmax: 4, ymin: -3, ymax: 3, equal: true, height: 290,
            draw(p) {
              const c = C(), x1 = Xof(s1), x2 = Xof(s2), d = [x1[0] - x2[0], x1[1] - x2[1]], P = xp(b);
              p.seg(-9 * DN[0], -9 * DN[1], 9 * DN[0], 9 * DN[1], { color: c.blue, width: 2.6 });
              if (Math.abs(b) > 1e-9) {
                p.seg(P[0] - 9 * DN[0], P[1] - 9 * DN[1], P[0] + 9 * DN[0], P[1] + 9 * DN[1], { color: c.ink2, width: 2.2 });
                p.vec(0, 0, P[0], P[1], { color: c.ink2, width: 1.4, dash: [4, 4], head: 8 });
                p.label('平移', P[0] / 2, P[1] / 2, { dx: -8, align: 'right', size: 11, color: c.muted });
              }
              p.vec(x2[0], x2[1], d[0], d[1], { color: c.ink2, width: 1.3, dash: [5, 4], head: 8 });
              p.vec(0, 0, d[0], d[1], { color: c.blue, width: 2.8 });
              p.label('x₁ − x₂', d[0], d[1], { dx: 10, dy: 12, size: 13, math: true, color: c.blue, bg: true });
              p.vec(0, 0, x1[0], x1[1], { color: c.gold, width: 2.6 });
              p.vec(0, 0, x2[0], x2[1], { color: c.gold, width: 2.6 });
              p.label('x₁', x1[0], x1[1], { dx: 9, dy: -10, size: 14, math: true, color: c.gold, bg: true });
              p.label('x₂', x2[0], x2[1], { dx: 9, dy: -10, size: 14, math: true, color: c.gold, bg: true });
            },
          });
          [0, 1].forEach(h => p1.handle({
            get: () => Xof(h ? s2 : s1), color: 'gold',
            set: (x, y) => { const P = xp(b), s = U.clamp((x - P[0]) * DN[0] + (y - P[1]) * DN[1], -4, 4); if (h) s2 = s; else s1 = s; upd1(); },
          }));
          const sb = W.slider({ label: '右边 $\\cb{b}$', min: -4, max: 4, step: 0.5, value: b, color: 'violet', onInput: v => { b = v; upd1(); } });
          F1.controls.append(sb);
          const ro1 = W.readouts(fig);
          const rA1 = W.readout('$A\\vec x_1$', { parent: ro1, color: 'violet' });
          const rA2 = W.readout('$A\\vec x_2$', { parent: ro1, color: 'violet' });
          const rAd = W.readout('$A(\\vec x_1-\\vec x_2)$', { parent: ro1, color: 'blue' });
          function upd1() {
            const x1 = Xof(s1), x2 = Xof(s2);
            rA1.set(f1(Aof(x1))); rA2.set(f1(Aof(x2))); rAd.set(f1(Aof([x1[0] - x2[0], x1[1] - x2[1]])));
            F1.setCaption(Math.abs(b) < 1e-9 ? '$b=0$：解集就是蓝线本身，一个子空间。' : '解集（灰线）= 一个特解 + 蓝线：蓝线被平移了。两个解的差总在蓝线上。');
            p1.request();
          }
          upd1();

          /* ---- 图二：幻和 15 的幻方 ---- */
          let ab = [3, 1];
          const F2 = W.figure(S2.fig, { title: '幻和 15 的幻方 = 洛书 + 幻和 0 的幻方', legend: [['gold', '$S$'], ['blue', '$S-$洛书']] });
          const p2 = new Plot(F2.body, {
            xmin: -5.6, xmax: 16.6, ymin: -5.6, ymax: 5.6, equal: true, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C();
              for (let k = -5; k <= 5; k++) {
                p.seg(k, -5, k, 5, { color: k ? c.grid : c.axis, width: 1, glow: false, alpha: k ? 0.9 : 1 });
                p.seg(-5, k, 5, k, { color: k ? c.grid : c.axis, width: 1, glow: false, alpha: k ? 0.9 : 1 });
              }
              p.label('a', 5.2, 0, { size: 14, math: true, color: c.muted });
              p.label('b', 0, 5.3, { size: 14, math: true, color: c.muted, align: 'center', base: 'bottom' });
              p.circle(3, 1, 0.38, { color: c.ink2, width: 1.4 });
              p.label('洛书', 3, 1, { dx: 12, dy: 12, size: 11, color: c.ink2 });
              const S = MG.LUCAS(5, ab[0], ab[1]).flat(), Z = S.map((v, i) => v - LOSHU[i]);
              const cs = p.sx(1.15);
              drawSq(p, S, p.X(7.4), p.Y(4.25), cs, { title: 'S（幻和 15）', titleColor: c.gold });
              drawSq(p, Z, p.X(7.4), p.Y(-1.05), cs, { title: 'S − 洛书（幻和 0）', titleColor: c.blue, color: c.blue });
            },
          });
          p2.handle({ get: () => ab, color: 'gold', set: (x, y) => { const q = [U.clamp(Math.round(x), -5, 5), U.clamp(Math.round(y), -5, 5)]; if (q[0] === ab[0] && q[1] === ab[1]) return; ab = q; upd2(); } });
          const ro2 = W.readouts(S2.fig);
          const rP = W.readout('$(a,b)$', { parent: ro2, color: 'gold' });
          const rS = W.readout('$S$ 的幻和', { parent: ro2, color: 'gold' });
          const rZ = W.readout('$S-$洛书 的幻和', { parent: ro2, color: 'blue' });
          function upd2() {
            const S = MG.LUCAS(5, ab[0], ab[1]).flat(), Z = S.map((v, i) => v - LOSHU[i]);
            rP.set('(' + numS(ab[0]) + ', ' + numS(ab[1]) + ')');
            rS.set(numS(sums8(S)[0])); rZ.set(numS(sums8(Z)[0]));
            F2.setCaption(ab[0] === 3 && ab[1] === 1 ? '$(a,b)=(3,1)$：$S$ 就是洛书，$S-$洛书是全 0 的数阵。' : '拖动金点：$S$ 的八条线总是 15，$S-$洛书的八条线总是 0。');
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 10 挑战：子空间练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '子空间练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五道题：认子空间、数维数、幻和 15、汉明码纠错、两个平面的交。',
            '每道题第一次就答对，记一分：五分 ✦✦✦，四分 ✦✦，其余 ✦。',
          ]);
          const RV = [1, 1, 1, 0, 1, 0, 1], RPOS = HM.decode(RV).pos;
          const QS = [
            { kind: 'mc', fig: 'shapes', q: '右图四块，哪一块是 $\\mathbb R^3$ 的子空间？', options: ['A：平面 $z=1$', 'B：平面 $x-y+2z=0$', 'C：碗面 $z=x^2+y^2$', 'D：$xy$ 平面里的第一象限'], answer: 1, cols: 2,
              explain: 'B 过原点又"平"——它是齐次方程 $x-y+2z=0$ 的解集。A 不含 $\\vec 0$；C 是弯的，$2\\vec u$ 会离开碗面；D 乘 $-1$ 就跑到第三象限去了。' },
            { kind: 'num', fig: 'two', q: '方程组 $\\begin{cases}x+y+z=0\\\\ x-y=0\\end{cases}$ 的全部解，组成几维的子空间？', ans: 1, label: '维数', hint: '两个过原点的平面，交出的是什么？',
              sol: '两个过原点的平面交成一条过原点的直线：$x=y$、$z=-2x$，也就是 $t(1,1,-2)$——**1 维**。' },
            { kind: 'mc', fig: 'fifteen', q: '"幻和是 15 的所有 3×3 幻方"组成一个子空间吗？', options: ['是：两个幻方相加还是幻方', '不是：洛书 + 洛书的幻和是 30，全 0 的数阵也不在里面'], answer: 1,
              explain: '幻方加幻方仍是幻方，可幻和也加起来了：15 + 15 = 30，跑出了"幻和 15"这一块。所有幻方（幻和不限）才组成子空间；幻和 15 的那些是挪开了的子空间。' },
            { kind: 'num', fig: 'venn', q: '汉明 (7,4) 码：收到 1110101（从第 1 位写到第 7 位），只错了一位。错的是第几位？', ans: RPOS, label: '第', unit: '位', hint: '数一数每个圈里 1 的个数：哪几个圈是奇数？',
              sol: '圈 1·3·5·7 里是 1、1、1、1——偶；圈 2·3·6·7 里是 1、1、0、1——奇；圈 4·5·6·7 里是 0、1、0、1——偶。伴随式 010，是 2 的二进制：**第 2 位**错了，改回来是码字 1010101。' },
            { kind: 'mc', fig: 'cap', q: '两个**不同**的、都过原点的平面，它们的交是——', options: ['只有原点', '一条过原点的直线', '一个平面', '不是子空间'], answer: 1, cols: 2,
              explain: '交总是子空间。两个平面不同，交不出平面；又都过原点、在三维里不平行，所以交出一条过原点的直线（1 维）。' },
          ];
          let qi = 0, score = 0, revealed = false, cam = null;
          const view = { yaw: 0.2, pitch: 0.5 };
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          function twoPlanes(p, n1, n2, sol) {
            const c = C(), A = frameOf(n1), B = frameOf(n2);
            cam = LA.camFit(p, view, { fit: 2.5, center: [0, 0, 0], dy: 4 });
            axes0(p, cam, 2.1, { alpha: 0.4 });
            patch(p, cam, [0, 0, 0], A.u, A.v, 1.9, 1.9, c.blue, { fillAlpha: 0.13 });
            patch(p, cam, [0, 0, 0], B.u, B.v, 1.9, 1.9, c.green, { fillAlpha: 0.12 });
            if (revealed) {
              const d = nrm(LA.cross(n1, n2));
              seg3(p, cam, sc3(d, -2.6), sc3(d, 2.6), { color: c.ink, width: 3.4, glow: true });
              lab3(p, cam, sc3(d, 2.4), sol, { color: c.ink, size: 12.5 });
            }
            p.labelPx('拖动画面旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
          }
          const p = new Plot(F.body, {
            height: 360, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), q = QS[qi];
              if (q.fig === 'shapes') {
                const SH = [
                  (a, b) => [a, b, 1], (a, b) => [a, b, (b - a) / 2], (a, b) => [a, b, 0.45 * (a * a + b * b)], (a, b) => [a + 0.8, b + 0.8, 0],
                ];
                const S = [1.25, 1.0, 1.15, 0.8];
                SH.forEach((Fn, k) => {
                  const pw = p.W / 2, ph = p.H / 2, ox = (k % 2) * pw, oy = Math.floor(k / 2) * ph;
                  const cm = LA.cam({ yaw: -0.7, pitch: 0.38, scale: Math.min(pw, ph) / 4.6, cx: ox + pw / 2, cy: oy + ph * 0.58 });
                  axes0(p, cm, 1.5, { alpha: 0.4, origin: false });
                  const right = revealed && k === 1;
                  surface(p, cm, Fn, S[k], right ? c.blue : c.ink2, { fillAlpha: 0.13, lines: 4 });
                  p.labelPx('ABCD'[k], ox + 14, oy + 16, { size: 15, weight: '700', color: right ? c.blue : c.ink });
                  if (k) p.px(g => { g.strokeStyle = Theme.a(c.ink2, 0.25); g.lineWidth = 1; g.beginPath(); if (k % 2) { g.moveTo(ox, oy + 6); g.lineTo(ox, oy + ph - 6); } if (k >= 2) { g.moveTo(ox + 6, oy); g.lineTo(ox + pw - 6, oy); } g.stroke(); });
                });
              } else if (q.fig === 'two') twoPlanes(p, [1, 1, 1], [1, -1, 0], '解：t(1, 1, −2)');
              else if (q.fig === 'cap') twoPlanes(p, [0, 0, 1], [0.6, -0.5, 1], 'U ∩ V');
              else if (q.fig === 'fifteen') {
                const cs = Math.max(26, Math.min(48, (p.W - 170) / 9, (p.H - 120) / 3)), bw = 3 * cs + 30, gap = 30;
                let x = (p.W - (3 * bw + 2 * gap)) / 2 + 4;
                const y0 = (p.H - 3 * cs) / 2 - 10;
                drawSq(p, LOSHU, x, y0, cs, { title: '洛书', verdict: true }); x += bw;
                p.labelPx('+', x + gap / 2 - 6, y0 + 1.5 * cs, { size: 20, align: 'center', color: c.ink2 }); x += gap;
                drawSq(p, LOSHU, x, y0, cs, { title: '洛书', verdict: true }); x += bw;
                p.labelPx('=', x + gap / 2 - 6, y0 + 1.5 * cs, { size: 20, align: 'center', color: c.ink2 }); x += gap;
                drawSq(p, LOSHU.map(v => 2 * v), x, y0, cs, { title: '和', verdict: true, alpha: revealed ? 1 : 0.35 });
                if (revealed) p.labelPx('幻和 30：不在"幻和 15"这一块里', p.W / 2, p.H - 18, { size: 12.5, align: 'center', color: c.accent });
              } else {
                const R = Math.max(18, Math.min(p.W * 0.16, (p.H - 60) / 2.9));
                venn(p, RV, { cx: p.W / 2, cy: 28 + 1.62 * R, R, showPos: revealed });
                if (!revealed) p.labelPx('收到：1110101', 14, p.H - 16, { size: 12.5, mono: true, color: c.ink2 });
                else p.labelPx('伴随式 010 → 第 2 位', 14, p.H - 16, { size: 12.5, mono: true, color: c.accent });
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
            const q = QS[i], box = el('div', { class: 'z4s-q' });
            if (q.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + q.q);
              W.numInput(box, {
                label: q.label, unit: q.unit, answer: q.ans, tol: 1e-6, placeholder: '整数',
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '过原点、关得住——子空间你已经一眼认得出。' : '再做一遍：先看过不过原点，再看加法、数乘关不关得住。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 11 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：空间里的小空间',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题：所有 3×3 幻方组成的那一块，是 9 维空间里的什么形状？这一章回答了前一半：它是一个**子空间**——过原点、"平"的一块，加来加去、伸来伸去都跑不出去。',
              '理由只有一句：八条线的和都相等，可以写成 7 个右边为 0 的方程；齐次方程组的解集总是子空间。',
              '下面这个数阵从洛书出发。随便往上加幻方、乘数，看它的八条线：',
            ],
            extra(text) {
              let S = LOSHU.slice(), nOps = 0, lastOp = '';
              const F = W.figure(text, { title: '加来加去，还是幻方', legend: [['green', '行'], ['accent', '列'], ['violet', '对角线']] });
              const p = new Plot(F.body, {
                height: 210, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
                draw(p) {
                  const c = C(), cs = Math.max(28, Math.min(46, (p.H - 64) / 3));
                  drawSq(p, S, p.W / 2 - 1.5 * cs - 12, 26, cs, { verdict: true });
                  if (lastOp) p.labelPx(lastOp, 12, p.H - 14, { size: 11.5, color: c.muted });
                },
              });
              const addB = W.btn('加一个随机幻方', () => {
                const M = MG.LUCAS(U.randint(-3, 3), U.randint(-3, 3), U.randint(-3, 3)).flat();
                S = S.map((v, i) => v + M[i]); nOps++; lastOp = '第 ' + nOps + ' 步：加上幻和 ' + numS(sums8(M)[0]) + ' 的幻方'; p.request();
              }, { small: true, icon: 'step' });
              const mulB = W.btn('乘一个数', () => {
                const k = U.pick([-2, -1, 0.5, 2, 3]);
                S = S.map(v => v * k); nOps++; lastOp = '第 ' + nOps + ' 步：乘 ' + numS(k); p.request();
              }, { small: true });
              const rstB = W.btn('回到洛书', () => { S = LOSHU.slice(); nOps = 0; lastOp = ''; p.request(); }, { small: true, kind: 'quiet', icon: 'refresh' });
              F.controls.append(addB, mulB, rstB);
              W.keybox(text, { title: '这一章的一句话', tex: '\\ck{\\{3\\times3\\text{ 幻方}\\}}=\\{\\cx{\\vec x}\\in\\mathbb R^9:\\ M\\cx{\\vec x}=\\vec 0\\}\\ \\text{是子空间}', note: '还剩一个问题：这块有多大？9 个未知数、7 个方程——下一章会找出那条多余的方程，算出它是 3 维。' });
            },
            notes: [
              '**子空间**：含 $\\vec 0$、对加法与数乘封闭的一块；它自己就是向量空间。三维里只有原点、过原点的直线、过原点的平面、整个空间四种。',
              '挪开原点的平面、弯的曲面都不是子空间：前者连 $\\vec 0$ 都没有，后者加法、数乘都关不住。',
              '**齐次方程组的解集是子空间**：$A(\\vec x+\\vec y)=A\\vec x+A\\vec y$，$A(k\\vec x)=kA\\vec x$。右边不是 0 时，解集是挪开了的子空间（仿射子空间）：通解 = 特解 + 齐次解。',
              '**3×3 幻方组成 $\\mathbb R^9$ 的子空间**：7 个齐次方程的解集；幻和 15 的幻方 = 洛书 + 幻和 0 的幻方，不是子空间。',
              '汉明（1950）的 (7,4) 码：16 个码字是模 2 的 7 维空间里的 4 维子空间（$1+1=0$），伴随式 $H\\vec r$ 指出出错的位置。',
              '满足基尔霍夫电流定律（1845）的电流组成子空间——回路电流的叠加；能复制的收益是资产张成的子空间，张成整个空间就是完全市场（阿罗 1953）。',
              '两个子空间的**交**总是子空间，**并**一般不是。幻方空间是 7 个"一条线的和 = 第一行的和"子空间的交。',
              '格拉斯曼 1844 年的《线性扩张论》最早研究多维空间里这些"扩张"出来的小空间；他后来以《梨俱吠陀》的词典和译本闻名。',
            ],
            next: '下一章：被压成零的。把"满足方程"换个说法：被矩阵**压成零**的向量——核与像，以及数维数的公式"秩 + 零化度 = 未知数个数"。幻方空间的维数，就在那里揭晓。',
          });
        },
      },
    ],
  });
})();
