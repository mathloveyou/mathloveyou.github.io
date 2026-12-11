/* =========================================================
   《纵横》卷二 · 第八章 随机冲浪者（终章：PageRank）
   ---------------------------------------------------------
   幕表：
    1 backrub    · story              · 从 BackRub 到 Google
    2 walk       · lesson             · 随机冲浪者                  → 卡 b8-google
    3 dangling   · lesson             · 死胡同
    4 poweriter  · lesson             · 一遍遍地乘                  → 卡 b8-iter
      film       · film               · 长镜头：随机冲浪者（js/v2/films/f8-surfer.js，插在 poweriter 之后）
    5 contract   · proof              · 误差为什么每轮至多乘 d      → 卡 b8-iter（没拿到的话，乘三次补发）
    6 foodweb    · world · 生态学     · 谁倒下，会拖垮谁
    7 follow     · world · 社交网络   · 你可能想关注
    8 largest    · world · 计算       · 世界上最大的矩阵计算
    9 bestlink   · puzzle             · 哪一条新链接最值钱
   10 trial      · boss（3 星）       · 终章试炼
   11 epilogue   · story              · 点亮排名                    → 卡 b8-rank；点亮 G"排名"键
   12 milestone  · reward             · 里程碑：点亮排名
   终极问题：LA.WEB 的转移矩阵 M → 谷歌矩阵 G = 0.85M + 0.15/6 → 从均匀分布出发一轮轮乘 G（纸带每行一轮，
             只用加法和乘法）→ 一轮的变化小于 0.001 → 排名：首页 0.334、百科 0.234、商店 0.139、新闻 0.120、博客 0.104、论坛 0.069。
             纸带与正文里的数字全部由 LA.WEB 与矩阵运算实时算出。
   规格见 zongheng/SPEC-v2.md。title / subtitle / blurb / question / outro 已定，不要改。
   画网络的小工具挂在 window.Z2Surfer 上（长镜头共用）。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const WEB = LA.WEB, N6 = WEB.n, NAMES = WEB.names;
  const D85 = 0.85;
  const TAU = Math.PI * 2;
  const SUBD = '₀₁₂₃₄₅₆₇₈₉';
  const sub = n => String(n).split('').map(d => SUBD[+d] || d).join('');
  const SUPD = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
  const sup = n => String(n).split('').map(d => SUPD[d] || d).join('');
  /** 定宽三位小数（没有 −0） */
  const f3 = v => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(3);
  const fx = (v, d) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d).replace('-', '−');
  /** 科学计数（读数用）：3.2 × 10⁻⁵ */
  const sci = v => {
    if (!(v > 0)) return '0';
    if (v >= 0.01) return v.toFixed(v >= 0.1 ? 3 : 4);
    const e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e);
    return m.toFixed(1) + ' × 10' + sup(e);
  };
  const sum = a => a.reduce((s, v) => s + v, 0);
  const l1 = (a, b) => a.reduce((s, x, i) => s + Math.abs(x - (b ? b[i] : 0)), 0);

  if (!document.getElementById('css-z2-surfer')) {
    document.head.appendChild(el('style', {
      id: 'css-z2-surfer', text: `
.sf-eq { padding: 6px 16px 2px; font-size: 14px; color: var(--ink-2); overflow-x: auto; overflow-y: hidden; min-height: 2.1em; display: flex; align-items: center; justify-content: center; white-space: nowrap; }
.sf-eq .katex { font-size: 1em; }
.calc-keys.sf-keys { grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 5px; }
.sf-keys .ck { font-size: 13px; }
.sf-keys .ck.sf-wide { grid-column: span 2; letter-spacing: .04em; font-family: var(--sans); }
.sf-keys .ck.sf-fresh { animation: sf-lit 1.8s var(--ease) both; }
@keyframes sf-lit {
  0% { transform: scale(1); }
  28% { transform: scale(1.18); box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 30%, transparent), 0 0 42px color-mix(in srgb, var(--accent) 90%, transparent); }
  100% { transform: none; }
}
@media (max-width: 560px) { .calc-keys.sf-keys { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
.sf-mat { padding: 8px 12px 0; font-size: 11px; color: var(--ink-2); overflow-x: auto; overflow-y: hidden; min-height: 104px; display: flex; align-items: center; justify-content: center; }
.sf-mat .katex { font-size: 1em; }
.sf-mat .sf-ph { font: 500 12px/1.6 var(--sans); color: var(--muted); text-align: center; }
.tape.sf-tape { max-height: 150px; }
.sf-tape .tp-line:not(.tp-x) { grid-template-columns: 40px minmax(0, 1fr) auto; }
.sf-tape .tp-t { color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; }
.sf-tape .tp-s { color: var(--violet); }
.sf-tape .tp-line.sf-x .tp-t { color: var(--gold); }
.sf-tape .tp-line.sf-x .tp-k { color: var(--gold); }
.sf-tape .tp-line.sf-op .tp-k { color: var(--ink-2); }
.sf-tape .tp-line.sf-op .tp-s { color: var(--muted); }
.sf-tape .tp-line.sf-ans .tp-t, .sf-tape .tp-line.sf-ans .tp-k { color: var(--blue); }
.sf-tape .tp-line.sf-ans .tp-s { color: var(--blue); font-weight: 600; }
.sf-trial-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 18px 0; }
.sf-trial-body { padding: 14px 18px 18px; }
.sf-boon-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
.sf-boon { text-align: left; padding: 16px; border: 1px solid var(--rule); border-radius: 12px; background: var(--panel); cursor: pointer; font: inherit; color: var(--ink-2); transition: border-color .15s, transform .08s; }
.sf-boon:hover:not(:disabled) { border-color: var(--gold); }
.sf-boon:active:not(:disabled) { transform: translateY(1px); }
.sf-boon:disabled { opacity: .45; cursor: not-allowed; }
.sf-boon b { display: block; font: 700 16px/1.5 var(--serif); color: var(--ink); margin-bottom: 4px; }
.sf-boon svg.ic { width: 15px; height: 15px; vertical-align: -2px; }
.fig-controls .seg.sf-seg6 button { padding-left: 9px; padding-right: 9px; }
@media (max-width: 640px) {
  .sf-boon-row { grid-template-columns: 1fr; }
  .tape.sf-tape { margin: 8px 8px 0; font-size: 10.5px; }
  .sf-tape .tp-line { gap: 6px; padding: 3px 6px; }
  .sf-tape .tp-line:not(.tp-x) { grid-template-columns: 30px minmax(0, 1fr) auto; }
  .sf-eq { font-size: 12.5px; padding: 6px 10px 0; justify-content: flex-start; }
}
`,
    }));
  }

  /* =========================================================
     矩阵与网络（章节与长镜头共用）
     ========================================================= */
  /** 由出链表造列随机矩阵（第 j 列 = 网页 j 投出去的票）。o.dangling：'uniform'（当作链接到所有网页）| 'zero'（不管它） */
  function linkMatrix(links, o = {}) {
    const n = links.length, M = Array.from({ length: n }, () => new Array(n).fill(0));
    links.forEach((out, j) => {
      if (!out.length) { if (o.dangling !== 'zero') for (let i = 0; i < n; i++) M[i][j] = 1 / n; return; }
      out.forEach(i => { M[i][j] += 1 / out.length; });
    });
    return M;
  }
  /** 谷歌矩阵 G = d·M + (1 − d)·v·1ᵀ；v（跳转去向）默认均匀：每个数都加上 (1 − d)/n */
  function googleOf(M, d = D85, v) {
    const n = M.length;
    return M.map((r, i) => r.map(x => d * x + (1 - d) * (v ? v[i] : 1 / n)));
  }
  /** 平稳分布（去掉数值误差带来的 −0） */
  const stat = G => LA.stationary(G).map(v => (Math.abs(v) < 1e-13 ? 0 : v));
  const PI6 = stat(WEB.google(D85));                                  // 示意网络的 PageRank
  const ORDER6 = U.range(N6).sort((a, b) => PI6[b] - PI6[a]);          // 名次
  const NLINKS = sum(WEB.links.map(l => l.length));
  const EIG6 = LA.eigvals(WEB.google(D85));
  const LAM2 = Math.hypot(EIG6[1][0], EIG6[1][1]);                     // |λ₂(G)|
  const EIGM = LA.eigvals(WEB.M);
  const LAM2M = Math.hypot(EIGM[1][0], EIGM[1][1]);                    // |λ₂(M)|：G 的其余特征值是 d·λᵢ(M)
  /** 纸带停下来的轮数：一轮的变化（各分量之差的绝对值之和）小于 0.001 */
  const KF_ALL = (function () {
    const Gm = WEB.google(D85); let x = new Array(N6).fill(1 / N6), k = 0;
    while (k < 60) { const y = LA.mv(Gm, x); k++; if (l1(y, x) < 1e-3) break; x = y; }
    return k;
  })();
  /** 种子固定的伪随机数（长镜头要求画面是时间的纯函数） */
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /* ---------- 画网络（像素尺寸的节点、弯曲的箭头） ---------- */
  const POS6 = [[-1.8, 1.25], [-2.65, -0.85], [-0.35, -0.95], [3.0, -0.35], [1.35, 0.1], [1.0, 1.95]];
  const G6 = { pos: POS6, names: NAMES, links: WEB.links };
  const hasLink = (links, j, i) => links[j].includes(i);
  /** 从 a 到 b 的一条二次贝塞尔曲线（像素），两端各缩进节点半径 */
  function edgeGeom(p, a, b, ra, rb, bend) {
    const A = [p.X(a[0]), p.Y(a[1])], B = [p.X(b[0]), p.Y(b[1])];
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
    const nx = dy / L, ny = -dx / L;
    const Q = [(A[0] + B[0]) / 2 + nx * bend * L, (A[1] + B[1]) / 2 + ny * bend * L];
    const at = t => { const u = 1 - t; return [u * u * A[0] + 2 * u * t * Q[0] + t * t * B[0], u * u * A[1] + 2 * u * t * Q[1] + t * t * B[1]]; };
    const t0 = Math.min(0.45, (ra + 1) / L), t1 = Math.max(0.55, 1 - (rb + 2) / L);
    return { A, B, Q, at, t0, t1, L };
  }
  function strokeEdge(p, e, st) {
    const ctx = p.ctx, col = st.color || C().ink2, a = st.alpha != null ? st.alpha : 0.6, w = st.width || 1.4;
    ctx.beginPath();
    const K = 18;
    for (let k = 0; k <= K; k++) { const q = e.at(e.t0 + (e.t1 - e.t0) * k / K); if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
    p._stroke({ color: col, width: w, alpha: a, dash: st.dash, glow: st.glow }, col, w);
    if (st.head !== false && a * p.ga > 0.002) {
      const q1 = e.at(e.t1), q0 = e.at(e.t1 - 0.05), ang = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]);
      ctx.save(); ctx.globalAlpha = Math.min(1, a) * p.ga; p._head(q1[0], q1[1], ang, col, Math.min(16, 7 + w * 0.7)); ctx.restore();
    }
    if (st.label) {
      const m = e.at(st.labelAt != null ? st.labelAt : 0.5);
      p.labelPx(st.label, m[0], m[1], { align: 'center', size: st.labelSize || 11, mono: true, color: st.labelColor || col, bg: true, alpha: st.labelAlpha });
    }
  }
  const bendOf = (links, j, i) => (hasLink(links, i, j) ? 0.14 : 0.06);
  /**
   * 画一张有向图。g: { pos, names, links }
   * o: { r(i)（像素半径）, node(i) → { color, fill, alpha, ring, ringColor, dash, label, labelColor } | null,
   *      edge(j, i) → { color, width, alpha, dash, label, … } | null, extraEdges: [[j, i, st]] }
   */
  /** 窄画布上节点按比例缩小（半径是像素） */
  const pxScale = p => U.clamp(p.W / 560, 0.62, 1);
  function drawGraph(p, g, o = {}) {
    const c = C(), n = g.pos.length, ctx = p.ctx, sc = o.scale != null ? o.scale : pxScale(p);
    const R = i => sc * (typeof o.r === 'function' ? o.r(i) : (o.r || 16));
    g.links.forEach((out, j) => out.forEach(i => {
      const st = o.edge ? o.edge(j, i) : {};
      if (!st) return;
      strokeEdge(p, edgeGeom(p, g.pos[j], g.pos[i], R(j), R(i), st.bend != null ? st.bend : bendOf(g.links, j, i)), st);
    }));
    (o.extraEdges || []).forEach(([j, i, st]) => strokeEdge(p, edgeGeom(p, g.pos[j], g.pos[i], R(j), R(i), st.bend != null ? st.bend : 0.06), st));
    for (let i = 0; i < n; i++) {
      const s = o.node ? o.node(i) : {};
      if (!s) continue;
      const x = p.X(g.pos[i][0]), y = p.Y(g.pos[i][1]), r = R(i), col = s.color || c.blue, a = s.alpha != null ? s.alpha : 1;
      if (a * p.ga <= 0.002) continue;
      ctx.save(); ctx.globalAlpha = p.ga * a;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = Theme.a(col, s.fill != null ? s.fill : 0.22); ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
      p._stroke({ color: col, width: s.width || 1.6, alpha: a * 0.92, dash: s.dash, glow: s.glow }, col);
      if (s.ring) {
        ctx.beginPath(); ctx.arc(x, y, r + 5, 0, TAU);
        p._stroke({ color: s.ringColor || c.gold, width: 2, alpha: a, dash: s.ringDash, glow: false });
      }
      const lab = s.label != null ? s.label : g.names[i];
      if (lab) {
        const inside = !s.labelOut && r >= Math.max(15, lab.length * 6.3 + 3);
        p.labelPx(lab, x, inside ? y : y + r + 10, { align: 'center', size: s.labelSize || (inside ? 12 : 11.5), color: s.labelColor || c.ink, alpha: a, weight: '600', bg: !inside });
      }
    }
  }
  /** 点在哪个节点上（像素距离） */
  function nodeAt(p, pos, wx, wy, R) {
    const px = p.X(wx), py = p.Y(wy);
    let best = -1, bd = Infinity;
    pos.forEach((q, i) => {
      const d = Math.hypot(p.X(q[0]) - px, p.Y(q[1]) - py);
      const r = pxScale(p) * (typeof R === 'function' ? R(i) : R || 16) + 8;
      if (d < r && d < bd) { bd = d; best = i; }
    });
    return best;
  }
  /** 竖直柱状图：vals 金（或 o.colorOf），o.target 蓝色短横线（PageRank） */
  function drawBars(p, vals, o = {}) {
    const c = C(), n = vals.length, w = o.w || 0.56;
    p.seg(-0.5, 0, n - 0.5, 0, { color: c.axis, width: 1, glow: false });
    vals.forEach((v, i) => {
      const col = o.colorOf ? o.colorOf(i) : (o.color || c.gold);
      const al = o.alphaOf ? o.alphaOf(i) : 1;
      if (Math.abs(v) > 1e-9) p.group(al, () => p.rect(i - w / 2, 0, w, v, { fill: Theme.a(col, o.fillAlpha || 0.38), color: col, width: 1.3, glow: false, dash: o.dashOf && o.dashOf(i) }));
      let top = Math.max(v, 0);
      if (o.target) {
        const t = o.target[i];
        p.seg(i - w / 2 - 0.1, t, i + w / 2 + 0.1, t, { color: c.blue, width: 2.4, alpha: o.targetAlpha != null ? o.targetAlpha : 1 });
        top = Math.max(top, t);
      }
      if (o.values !== false) p.label(o.fmt ? o.fmt(v, i) : f3(v), i, top, { dy: -9, align: 'center', size: 10.5, mono: true, color: o.valueColor || col, alpha: al });
      if (o.names) p.label(o.names[i], i, Math.min(0, v), { dy: 12, align: 'center', size: 11.5, color: o.hl === i ? c.gold : c.ink2, weight: o.hl === i ? '700' : '500' });
    });
  }
  window.Z2Surfer = { POS6, G6, NAMES, PI6, ORDER6, NLINKS, LAM2, LAM2M, D85, pxScale, edgeGeom, strokeEdge, drawGraph, bendOf, hasLink, linkMatrix, googleOf, stat, rng, l1, f3, sub, sup };

  /* ---------- 公式卡 ---------- */
  Book.card({
    id: 'b8-google', chapter: 'surfer', name: '谷歌矩阵',
    formula: 'G=d\\,M+\\frac{1-d}{n}\\,\\mathbf 1\\mathbf 1^{\\mathsf T},\\quad d=0.85',
    desc: '随机冲浪者：85% 的时候沿链接走，15% 的时候跳到任意网页。$G$ 的第 $j$ 列是从网页 $j$ 出发去各处的概率；死胡同那一列先换成 $\\frac1n$。$G$ 的每个数都是正的，排名唯一、全正。',
  });
  Book.card({
    id: 'b8-iter', chapter: 'surfer', name: '幂迭代',
    formula: '\\cx{\\vec x_{k+1}}=G\\,\\cx{\\vec x_k},\\quad \\lVert\\cx{\\vec x_k}-\\ck{\\vec\\pi}\\rVert\\le 2\\,d^{\\,k}',
    desc: '从均匀分布出发，一遍遍乘 $G$：每一轮只沿着链接做乘法和加法。跳转的那份对两个分布一模一样、相减抵消，所以误差（各分量之差的绝对值之和）每轮至多乘 $d$。',
  });
  Book.card({
    id: 'b8-rank', chapter: 'surfer', name: '点亮排名',
    formula: 'G\\ck{\\vec\\pi}=\\ck{\\vec\\pi}:\\ ' + ORDER6.slice(0, 3).map(i => '\\text{' + NAMES[i] + '}\\ ' + f3(PI6[i])).join(',\\ ') + ',\\dots',
    desc: '终极问题的答案：把链接写成转移矩阵，修成全正的谷歌矩阵，再从均匀分布出发一轮轮乘——排名就是特征值为 1 的那个特征向量。入链最多的百科排第二：它把全部的票投给了首页。',
  });

  /** 进度面板：只有 + 与 ×；前七章各点亮一个键，G"排名"留给终章 */
  function surferKeys(litG) {
    const keys = el('div', { class: 'calc-keys sf-keys' });
    ['+', '×'].forEach(k => keys.appendChild(el('span', { class: 'ck on', text: k })));
    const vol = Book.volById('v2');
    ((vol && vol.quest) || []).forEach(q => {
      const isG = q.ch === 'surfer', on = isG ? !!litG : true;
      keys.appendChild(el('span', {
        class: 'ck ' + (on ? 'lit' : 'off') + (isG ? ' sf-wide' : ''), text: isG ? q.key + ' 排名' : q.key,
        dataset: { k: q.key }, title: q.title + (isG && !on ? '：终章会点亮它' : ''),
      }));
    });
    return keys;
  }
  /** 矩阵的 TeX：0 用灰；o.dec 位小数或分数；o.color 整体上色 */
  function texM(A, o = {}) {
    const cell = v => {
      if (Math.abs(v) < 1e-12) return '\\cm{0}';
      const t = o.dec != null ? v.toFixed(o.dec) : LA.texNum(v);
      return o.color ? o.color + '{' + t + '}' : t;
    };
    return '\\begin{bmatrix}' + A.map(r => r.map(cell).join(' & ')).join(' \\\\ ') + '\\end{bmatrix}';
  }
  const texV = (v, color, d = 3) => (color || '') + '{\\begin{bmatrix}' + v.map(x => f3(x)).join(' \\\\ ') + '\\end{bmatrix}}';

  Book.chapter({
    id: "surfer",
    title: "随机冲浪者",
    subtitle: "终章：PageRank",
    blurb: "一个随手点链接的人，偶尔跳到任意网页：谷歌矩阵与幂迭代。",
    question: "真实的网络有死胡同、有绕不出去的圈。**怎样修好转移矩阵，再用最简单的办法——一遍遍地乘——算出排名？**",
    outro: "85% 的时候跟着链接走，15% 的时候随便跳：谷歌矩阵的每个数都是正的，幂迭代一定收敛到唯一的排名。",
    scenes: [
      /* ================= 1 叙事：从 BackRub 到 Google ================= */
      {
        id: 'backrub', kind: 'story', title: '从 BackRub 到 Google',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1996 年，斯坦福大学的两个研究生——拉里·佩奇（Larry Page）和谢尔盖·布林（Sergey Brin）——做了一个叫 **BackRub** 的项目：把网页之间的链接抓下来，看谁链接了谁。名字来自"反向链接"（backlink）：指向一个网页的那些链接。',
            '当时的搜索引擎主要数关键词，把一个词重复一千遍就能挤到前面。他们换了个问法：**谁链接了你？** 一条链接是一张票；重要的网页投出的票更有分量（序章）。',
            '1998 年 4 月，在澳大利亚布里斯班举行的第七届万维网大会（WWW7）上，他们发表了论文《一个大规模超文本网络搜索引擎的剖析》，写下了 PageRank 的公式，还有一句"We usually set d to 0.85"——阻尼系数通常取 0.85。',
            '论文把 PageRank 讲成一个**随机冲浪者**：一个人随手点链接，偶尔烦了，就换到随便哪个网页。他走到某个网页的机会，就是这个网页的 PageRank。下一幕，我们就来模拟他。',
            '同年 9 月，他们成立了公司。名字 Google 来自 **googol**——$10^{100}$，1 后面跟 100 个 0：他们想做一个非常、非常大的搜索引擎。',
            'PageRank 的专利（US 6,285,999，2001 年授予）权利人是斯坦福大学，发明人是佩奇。Google 从斯坦福取得了独家许可，斯坦福得到了股票；据报道，这些股票后来卖出了约 3.36 亿美元。',
            '右边点一个网页，看谁给它投了票。箭头上的数是这张票的分量：$0.85\\times$ 投票网页的分数 $\\div$ 它的出链数；加上人人有份的 $\\frac{0.15}{6}=0.025$，就是这个网页的分数。',
            '这一章把前七章的拼图拼起来：修好转移矩阵，再用最简单的办法——一遍遍地乘——把排名算出来。',
          ]);

          let sel = 0;
          const vote = j => D85 * PI6[j] / WEB.links[j].length;      // 网页 j 沿每条链接投出的票
          const RAD = i => 13 + 34 * Math.sqrt(PI6[i]);
          const F = W.figure(fig, { title: '谁给谁投票（示意网络）', legend: [['blue', 'PageRank'], ['gold', '投给它的票']] });
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 3.8, ymin: -1.65, ymax: 2.6, equal: true, height: 250, axes: false, grid: false,
            draw(p) {
              const c = C();
              drawGraph(p, G6, {
                r: RAD,
                node: i => ({ color: c.blue, fill: i === sel ? 0.5 : 0.2, ring: i === sel }),
                edge: (j, i) => (i === sel
                  ? { color: c.gold, width: 1.4 + 22 * vote(j), alpha: 0.95, label: f3(vote(j)), labelAt: 0.42 }
                  : { color: c.ink2, width: 1.1, alpha: 0.32, glow: false }),
              });
            },
          });
          p.pointer({ down: (x, y) => { const k = nodeAt(p, POS6, x, y, RAD); if (k >= 0) { sel = k; seg.value = k; upd(); } } });
          const eq = el('div', { class: 'sf-eq' });
          F.body.appendChild(eq);
          /* 时间轴 */
          const EV = [
            [1996.2, '1996', 'BackRub', '**1996 年** · 佩奇和布林开始做 BackRub：抓下网页之间的链接，看谁链接了谁。'],
            [1998.03, '1998', '专利申请', '**1998 年 1 月** · 佩奇提交专利申请《链接数据库中节点排序的方法》，权利人是斯坦福大学。'],
            [1998.29, '1998', 'WWW7 论文', '**1998 年 4 月** · 布里斯班，第七届万维网大会：论文写下 PageRank 与阻尼系数 0.85。'],
            [1998.7, '1998', 'Google 成立', '**1998 年 9 月** · 公司成立。名字来自 googol，即 $10^{100}$。'],
            [2001.68, '2001', '专利授予', '**2001 年** · 专利 US 6,285,999 授予，权利人斯坦福大学；Google 取得独家许可。'],
            [2002.4, '2002', '27 亿个网页', '**2002 年** · 莫勒估计：Google 要算的这个矩阵，阶数约 27 亿（本章"世界上最大的矩阵计算"一幕）。'],
          ];
          let yr = EV[0][0];
          const nearest = () => EV.reduce((b, e) => (Math.abs(e[0] - yr) < Math.abs(b[0] - yr) ? e : b), EV[0]);
          const tl = new Plot(F.body, {
            xmin: 1995.3, xmax: 2003.2, ymin: -1, ymax: 1, height: 84, grid: false, axes: false,
            draw(p) {
              const c = C(), ne = nearest();
              p.seg(1995.6, 0, 2002.9, 0, { color: c.axis, width: 1.2, glow: false });
              for (let y = 1996; y <= 2002; y++) {
                p.seg(y, -0.08, y, 0.08, { color: c.axis, width: 1, glow: false });
                p.label(String(y), y, -0.45, { align: 'center', size: 10.5, num: true, color: c.muted });
              }
              EV.forEach(e => p.dot(e[0], 0, { r: e === ne ? 5 : 3.2, color: e === ne ? c.gold : c.ink2, ring: 0, glow: e === ne }));
              p.label(ne[2], U.clamp(ne[0], 1996.2, 2002.3), 0.52, { align: 'center', size: 12, color: c.gold, bg: true, weight: '600' });
            },
          });
          tl.handle({ get: () => [yr, 0], set: x => { yr = U.clamp(x, 1995.8, 2002.7); F.setCaption(nearest()[3]); }, color: 'gold' });
          F.setCaption(EV[0][3]);
          const seg = W.seg(NAMES.map((nm, i) => ({ label: nm, value: i })), { value: sel, onChange: v => { sel = v; upd(); } });
          seg.classList.add('sf-seg6');
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rIn = W.readout('入链（票数）', { parent: ro, color: 'gold' });
          const rP = W.readout('PageRank', { parent: ro, color: 'blue' });
          const rN = W.readout('名次', { parent: ro, color: 'blue' });
          function upd() {
            const from = WEB.links.map((o, j) => (o.includes(sel) ? j : -1)).filter(j => j >= 0);
            const terms = from.map(j => '\\cx{' + f3(vote(j)) + '}').join('+');
            eq.innerHTML = U.tex('\\ck{\\pi_{\\text{' + NAMES[sel] + '}}}=\\underbrace{0.025}_{\\text{跳转}}+' + terms + '=\\ck{' + f3(PI6[sel]) + '}');
            rIn.set(from.length + ' 条：' + from.map(j => NAMES[j]).join('、'));
            rP.set(f3(PI6[sel]));
            rN.set('第 ' + (ORDER6.indexOf(sel) + 1) + ' / 6');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：随机冲浪者 ================= */
      {
        id: 'walk', kind: 'lesson', title: '随机冲浪者',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '序章把排名写成 $\\cx{\\vec x}=M\\cx{\\vec x}$：每个网页的分数取决于别人的分数——一个循环定义。第七章说，只要矩阵的数全是正的，这样的向量存在而且唯一。可它到底"是"什么？能不能不解方程，直接**看见**它？' });
          U.paras(text, [
            '佩奇和布林的回答是想象一个**随机冲浪者**。他从随便一个网页出发，每一步掷一次骰子：',
          ]);
          L.ul(text, [
            '有 $0.85$ 的机会，在这一页的链接里随便点一个；',
            '有 $0.15$ 的机会，他烦了，跳到全网**任意**一个网页（每个网页机会相同，也可能跳回原地）。',
          ]);
          U.paras(text, [
            '他就这样一直点下去。点得越久，他停在各网页的**次数比例**越稳定——这些比例就是 PageRank。',
            '右边是他在示意网络上点。按"播放"慢慢看，或者"再点 1000 次"，看{x|金色}的柱子（停留比例）怎样贴近{k|蓝色}的短线（PageRank）。',
          ]);
          const G = WEB.google(D85);
          W.keybox(text, {
            title: '谷歌矩阵',
            tex: 'G=0.85\\,M+\\frac{0.15}{n}\\,\\mathbf 1\\mathbf 1^{\\mathsf T}',
            note: `$G$ 的第 $j$ 列是"冲浪者在网页 $j$ 时，下一步去各处的概率"：沿链接的那份 $0.85\\times\\frac1{\\text{出链数}}$，加上人人有份的 $\\frac{0.15}{6}=${f3(0.15 / 6)}$。例如首页 → 新闻：$0.85\\times\\frac13+0.025=${f3(G[1][0])}$；首页 → 论坛（没有链接）：$${f3(G[3][0])}$。`,
          });
          U.paras(text, [
            '所以冲浪者走的是一条马尔可夫链（第六章），转移矩阵是 $G$；停留比例趋向它的平稳分布 $G\\ck{\\vec\\pi}=\\ck{\\vec\\pi}$。$G$ 的每个数都是正的，佩龙—弗罗贝尼乌斯定理（第七章）保证这个 $\\ck{\\vec\\pi}$ 唯一、全正。',
          ]);
          W.callout(text, { kind: 'think', title: '蒙特卡洛', text: '用随机模拟去估计一个数，叫**蒙特卡洛方法**。它直观，可惜收敛得慢：点 $N$ 次，误差大约只按 $1/\\sqrt N$ 缩小——要准到小数点后 3 位，得点上百万次。后面的"一遍遍地乘"有更好的办法。' });
          const after = el('div');
          text.appendChild(after);

          let pos = U.randint(0, N6 - 1), N = 0, jumps = 0, playing = false, hop = null, told = false;
          let visits = new Array(N6).fill(0);
          const trail = [];
          function draw1() {
            const out = WEB.links[pos];
            const jump = !(Math.random() < D85 && out.length);
            const to = jump ? Math.floor(Math.random() * N6) : out[Math.floor(Math.random() * out.length)];
            return { from: pos, to, jump };
          }
          function commit(h) {
            pos = h.to; N++; visits[pos]++; if (h.jump) jumps++;
            trail.push(h); if (trail.length > 6) trail.shift();
          }
          const freq = () => visits.map(v => (N ? v / N : 0));
          const RAD = i => 14 + 30 * Math.sqrt(N ? visits[i] / N : 1 / N6);
          const F = W.figure(fig, { title: '一个随手点链接的人', legend: [['gold', '冲浪者 · 停留比例'], ['blue', 'PageRank']] });
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 3.8, ymin: -1.6, ymax: 2.6, equal: true, height: 240, axes: false, grid: false,
            draw(p) {
              const c = C(), fr = freq();
              drawGraph(p, G6, {
                r: RAD,
                node: i => ({ color: c.blue, fill: 0.12 + 0.9 * (N ? fr[i] : 0), ring: i === (hop ? -1 : pos), ringColor: c.gold }),
                edge: (j, i) => {
                  const recent = trail.length && trail[trail.length - 1].from === j && trail[trail.length - 1].to === i && !trail[trail.length - 1].jump;
                  return { color: recent ? c.gold : c.ink2, width: recent ? 2.2 : 1.1, alpha: recent ? 0.8 : 0.3, glow: false };
                },
              });
              // 冲浪者
              if (hop) {
                const t = U.smooth(hop.t);
                if (!hop.h.jump) {
                  const e = edgeGeom(p, POS6[hop.h.from], POS6[hop.h.to], RAD(hop.h.from) * pxScale(p), RAD(hop.h.to) * pxScale(p), bendOf(WEB.links, hop.h.from, hop.h.to));
                  const q = e.at(e.t0 + (e.t1 - e.t0) * t);
                  p.px(cx => { cx.beginPath(); cx.arc(q[0], q[1], 6, 0, TAU); cx.fillStyle = c.gold; cx.fill(); });
                } else {
                  const a = POS6[hop.h.from], b = POS6[hop.h.to];
                  p.seg(a[0], a[1], b[0], b[1], { color: c.gold, width: 1.2, dash: [3, 5], alpha: 0.6, glow: false });
                  const q = t < 0.5 ? a : b, al = t < 0.5 ? 1 - t * 2 : t * 2 - 1;
                  p.dot(q[0], q[1], { r: 6, color: c.gold, alpha: al, ring: 0 });
                  p.label('跳！', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { align: 'center', size: 12, color: c.gold, bg: true });
                }
              } else {
                const q = POS6[pos];
                p.dot(q[0], q[1], { r: 6, color: c.gold, halo: true, ring: 0 });
              }
            },
          });
          const bars = new Plot(F.body, {
            xmin: -0.6, xmax: N6 - 0.4, ymin: -0.09, ymax: 0.46, height: 140, axes: false, grid: false,
            draw(p) { drawBars(p, freq(), { names: NAMES, target: PI6, color: C().gold }); },
          });
          const play = W.playBtn(on => { playing = on; }, { small: true, label: '播放' });
          const many = W.btn('再点 1000 次', () => { if (hop) { commit(hop.h); hop = null; } for (let k = 0; k < 1000; k++) commit(draw1()); upd(); }, { small: true, kind: 'accent' });
          const again = W.btn('重来', () => { N = 0; jumps = 0; visits = new Array(N6).fill(0); trail.length = 0; hop = null; pos = U.randint(0, N6 - 1); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(play, many, again);
          const ro = W.readouts(fig);
          const rN = W.readout('点了几次', { parent: ro, color: 'gold' });
          const rJ = W.readout('其中跳走的', { parent: ro });
          const rE = W.readout('与 PageRank 最大相差', { parent: ro, color: 'accent' });
          function upd() {
            const fr = freq();
            const dev = N ? Math.max(...fr.map((v, i) => Math.abs(v - PI6[i]))) : NaN;
            rN.set(String(N));
            rJ.set(N ? (100 * jumps / N).toFixed(1) + '%' : '—');
            rE.set(N ? dev.toFixed(3) : '—');
            p.request(); bars.request();
            if (N >= 2000 && !told) {
              told = true;
              ctx.award('b8-google');
              const msg = W.callout(null, { kind: 'good', title: '比例稳定下来了', text: `点了 ${N} 次，停留比例和 PageRank 最多只差 ${dev.toFixed(3)}：首页最常去，论坛最少。跳走的次数约占 ${(100 * jumps / N).toFixed(0)}%——正是那 15%。` });
              if (!ctx.more([msg])) after.appendChild(msg);
            }
          }
          U.loop(dt => {
            if (!playing) return;
            if (!hop) hop = { h: draw1(), t: 0 };
            hop.t += dt / 0.7;
            if (hop.t >= 1) { commit(hop.h); hop = null; upd(); }
            p.request();
          });
          upd();
        },
      },

      /* ================= 3 讲解：死胡同 ================= */
      {
        id: 'dangling', kind: 'lesson', title: '死胡同',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '真实的网络里，有许多网页**没有出链**：一份 PDF、一张图片、一个还没被抓取的网页。冲浪者走到这里，没有链接可点。矩阵 $M$ 里，这一页的那一列全是 $0$——列和不再是 $1$，第三章"每列和为 1 就一定有特征值 1"的保证也没了。' });
          U.paras(text, [
            '右边在示意网络里加了第 7 个网页"文档"：新闻和论坛都链接到它，它自己不链接任何网页。',
            '先**不管它**：照样一轮轮做 $\\cx{\\vec x_{k+1}}=G\\cx{\\vec x_k}$。按"乘一次"，盯住概率的总和——冲浪者每走进一次死胡同，就有一部分概率从网络里{t|漏掉}。',
            '佩奇和布林的修正：**把死胡同当作链接到所有网页**——走进去的冲浪者，下一步随便跳到一个网页。这一列换成 $\\frac1n$，列和又是 $1$。',
          ]);
          W.keybox(text, {
            title: '修好转移矩阵',
            tex: '\\hat M_{ij}=\\begin{cases}1\\,/\\,\\text{出链数}_j&j\\text{ 链接到 }i\\\\ 1\\,/\\,n&j\\text{ 是死胡同}\\\\ 0&\\text{其他}\\end{cases}',
            note: '修好之后，$\\hat M$ 的每一列和为 $1$；谷歌矩阵 $G=d\\,\\hat M+\\frac{1-d}{n}\\mathbf 1\\mathbf 1^{\\mathsf T}$ 的每个数都是正的。',
          });
          U.paras(text, [
            '切到"修正"再乘：总和保持 $1$，分布稳定下来——一个全正、唯一的排名。',
          ]);
          W.callout(text, { kind: 'note', title: '另外两种毛病', text: '1998 年前后，佩奇、布林等人的技术报告里，是先把死胡同暂时拿掉，算完再加回来；今天更常见的是"链接到所有网页"。第七章的另外两种毛病——网络分成互不往来的几块、在几个网页之间来回打转——都由那 15% 的跳转治好：跳转让 $G$ 的每个数都是正的。' });
          const after = el('div');
          text.appendChild(after);

          const DOC = 6, NN = 7;
          const LINKS7 = WEB.links.map(l => l.slice()).concat([[]]);
          LINKS7[1].push(DOC); LINKS7[3].push(DOC);
          const POS7 = POS6.concat([[1.0, -2.05]]);
          const G7 = { pos: POS7, names: NAMES.concat(['文档']), links: LINKS7 };
          let mode = 'zero', xs = [new Array(NN).fill(1 / NN)], told = false;
          const Gof = m => googleOf(linkMatrix(LINKS7, { dangling: m === 'zero' ? 'zero' : 'uniform' }), D85);
          let Gm = Gof(mode);
          const PI7 = stat(Gof('fix'));
          function reset() { Gm = Gof(mode); xs = [new Array(NN).fill(1 / NN)]; upd(); }
          function step(k) { for (let s = 0; s < k; s++) xs.push(LA.mv(Gm, xs[xs.length - 1])); upd(); }
          const cur = () => xs[xs.length - 1];
          const RAD = i => 12 + 34 * Math.sqrt(Math.max(0, cur()[i]));
          const F = W.figure(fig, { title: '一个没有出链的网页', legend: [['gold', '这一轮的分布'], ['accent', '漏掉的概率'], ['blue', '修正后的排名']] });
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 3.8, ymin: -2.45, ymax: 2.5, equal: true, height: 240, axes: false, grid: false,
            draw(p) {
              const c = C();
              drawGraph(p, G7, {
                r: RAD,
                node: i => (i === DOC ? { color: mode === 'zero' ? c.accent : c.blue, fill: 0.25, dash: [4, 3] } : { color: c.blue, fill: 0.22 }),
                edge: (j, i) => ({ color: i === DOC ? c.accent : c.ink2, width: i === DOC ? 1.6 : 1.1, alpha: i === DOC ? 0.85 : 0.32, glow: false }),
              });
              if (mode === 'fix') {
                const q = POS7[DOC];
                [0, 1, 2, 3, 4, 5].forEach(i => { const b = POS7[i]; p.seg(q[0], q[1], q[0] + (b[0] - q[0]) * 0.28, q[1] + (b[1] - q[1]) * 0.28, { color: c.blue, width: 1, dash: [3, 4], alpha: 0.55, glow: false }); });
                p.label('跳到任意网页', q[0], q[1], { dx: RAD(DOC) * pxScale(p) + 8, size: 11, color: c.blue, bg: true });
              } else p.label('没有出链', POS7[DOC][0], POS7[DOC][1], { dx: RAD(DOC) * pxScale(p) + 8, size: 11, color: c.accent, bg: true });
            },
          });
          const bars = new Plot(F.body, {
            xmin: -0.6, xmax: NN + 0.6, ymin: -0.1, ymax: 0.44, height: 140, axes: false, grid: false,
            draw(p) {
              const c = C(), x = cur(), leak = 1 - sum(x);
              drawBars(p, x, { names: G7.names, target: mode === 'fix' && xs.length > 1 ? PI7 : null, color: c.gold, w: 0.52 });
              if (leak > 1e-4) {
                const h = Math.min(leak, 0.36);
                p.rect(NN - 0.26, 0, 0.52, h, { fill: Theme.a(c.accent, 0.3), color: c.accent, width: 1.3, dash: [4, 3], glow: false });
                p.label(f3(leak), NN, h, { dy: -9, align: 'center', size: 10.5, mono: true, color: c.accent });
              }
              p.label('漏掉', NN, 0, { dy: 12, align: 'center', size: 11.5, color: c.accent });
            },
          });
          const seg = W.seg([{ label: '不管它', value: 'zero' }, { label: '修正：链接到所有网页', value: 'fix' }], { value: mode, onChange: v => { mode = v; reset(); } });
          const one = W.btn('乘一次', () => step(1), { small: true, kind: 'accent', icon: 'step' });
          const ten = W.btn('连乘 10 次', () => step(10), { small: true });
          F.controls.append(seg, one, ten);
          const ro = W.readouts(fig);
          const rK = W.readout('轮数 $k$', { parent: ro, color: 'gold' });
          const rS = W.readout('概率总和', { parent: ro, color: 'accent' });
          const rC = W.readout('"文档"那一列加起来', { parent: ro });
          const rT = W.readout('排名第一', { parent: ro, color: 'blue' });
          function upd() {
            const x = cur(), k = xs.length - 1, s = sum(x);
            rK.set(String(k));
            rS.set(fx(s, 4) + (s < 0.9995 ? '（漏掉 ' + f3(1 - s) + '）' : ''));
            rC.set(f3(sum(Gm.map(r => r[DOC]))));
            const top = U.range(NN).sort((a, b) => x[b] - x[a])[0];
            rT.set(k ? G7.names[top] + ' ' + f3(x[top] / s) : '—');
            p.request(); bars.request();
            if (mode === 'fix' && k >= 8 && !told) {
              told = true;
              const ord = U.range(NN).sort((a, b) => PI7[b] - PI7[a]);
              const msg = W.callout(null, { kind: 'good', title: '修好了', text: `总和一直是 1，分布稳定在：${ord.map(i => G7.names[i] + ' ' + f3(PI7[i])).join('、')}。没有出链的"文档"也分到了一份——它的票被平分给了所有网页。` });
              if (!ctx.more([msg])) after.appendChild(msg);
            }
          }
          reset();
        },
      },

      /* ================= 4 讲解：一遍遍地乘 ================= */
      {
        id: 'poweriter', kind: 'lesson', title: '一遍遍地乘',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '排名是 $G\\ck{\\vec\\pi}=\\ck{\\vec\\pi}$ 的解，也就是线性方程组 $(G-I)\\ck{\\vec\\pi}=\\vec 0$（再加上"分量之和为 1"）。卷一的消元法当然能解它。可是 $n$ 有几十亿：消元大约要 $\\frac23n^3$ 次运算，光是存下 $G$ 就要 $n^2$ 个数——没有哪台计算机做得到。' });
          U.paras(text, [
            '**幂迭代**（第四章、第六章）：从均匀分布 $\\cx{\\vec x_0}$ 出发，一遍遍地乘 $G$：$\\cx{\\vec x_{k+1}}=G\\,\\cx{\\vec x_k}$。',
            '每一轮做的事极其简单：每个网页把自己分数的 85% 平分给它链接的网页，再给每个网页添上 $\\frac{0.15}{n}$。',
          ]);
          W.keybox(text, {
            title: '一轮幂迭代',
            tex: '\\cb{x_{k+1}(i)}=\\frac{1-d}{n}+d\\sum_{j\\to i}\\frac{\\cx{x_k(j)}}{\\text{网页 }j\\text{ 的出链数}}',
            note: '求和只对"链接到 $i$ 的网页 $j$"进行：一轮的运算量和**链接的总数**差不多，而不是 $n^2$。真实网页的出链只有寥寥几条到几十条，这张大矩阵几乎全是 $0$——它是**稀疏**的。',
          });
          U.paras(text, [
            '按"乘一次"，看{x|金色}的 $\\cx{\\vec x_k}$ 怎样一轮轮稳定下来。下图是误差——各网页与排名之差的绝对值加起来，对数刻度：它每一轮至多乘 $d$（灰色虚线是 $d^k$ 的上限，长镜头之后证明）。',
            '拖动 $d$：越小，收敛越快；可 $d$ 太小，跳转太多，排名就不怎么看链接了。0.85 是论文里的折中。',
          ]);
          const after = el('div');
          text.appendChild(after);

          let d = D85, xs = [new Array(N6).fill(1 / N6)], told = false;
          let G = WEB.google(d), PI = stat(G);
          function rebuild(k) {
            G = WEB.google(d); PI = stat(G);
            xs = [new Array(N6).fill(1 / N6)];
            for (let s = 0; s < k; s++) xs.push(LA.mv(G, xs[xs.length - 1]));
            upd();
          }
          const cur = () => xs[xs.length - 1];
          const errs = () => xs.map(x => l1(x, PI));
          const F = W.figure(fig, { title: '$\\vec x_{k+1}=G\\,\\vec x_k$', legend: [['gold', '$\\vec x_k$'], ['blue', '排名 $\\vec\\pi$']] });
          const bars = new Plot(F.body, {
            xmin: -0.6, xmax: N6 - 0.4, ymin: -0.09, ymax: 0.44, height: 170, axes: false, grid: false,
            draw(p) { drawBars(p, cur(), { names: NAMES, target: PI, color: C().gold, targetAlpha: 0.85 }); },
          });
          const one = W.btn('乘一次 $G$', () => { xs.push(LA.mv(G, cur())); upd(); }, { small: true, kind: 'accent', icon: 'step' });
          const ten = W.btn('再乘 10 次', () => { for (let s = 0; s < 10; s++) xs.push(LA.mv(G, cur())); upd(); }, { small: true });
          const again = W.btn('重来', () => rebuild(0), { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(one, ten, again);
          const ro = W.readouts(fig);
          const rK = W.readout('轮数 $k$', { parent: ro, color: 'gold' });
          const rE = W.readout('误差 $\\lVert\\vec x_k-\\vec\\pi\\rVert$', { parent: ro, color: 'accent' });
          const rR = W.readout('与上一轮之比', { parent: ro });
          const rO = W.readout('名次', { parent: ro, color: 'blue' });
          const F2 = W.figure(fig, { title: '误差（对数刻度）', legend: [['accent', '误差'], ['ink2', '$d^k$ 的上限', 'dash'], ['blue', '$|\\lambda_2|^k$', 'dash']] });
          const KMAX = 30;
          const ep = new Plot(F2.body, {
            xmin: -1.2, xmax: KMAX + 0.8, ymin: -8.4, ymax: 0.9, height: 160, xaxis: false, xlabel: 'k', ylabel: '', xstep: 5, ystep: 2,
            yfmt: v => '10' + sup(v),
            draw(p) {
              const c = C(), e = errs(), e0 = e[0];
              p.fn(k => (k >= 0 ? Math.log10(e0 * Math.pow(d, k)) : null), { from: 0, to: KMAX, color: c.ink2, width: 1.4, dash: [5, 4], glow: false });
              p.fn(k => (k >= 0 ? Math.log10(e0 * Math.pow(LAM2M * d, k)) : null), { from: 0, to: KMAX, color: c.blue, width: 1, alpha: 0.35, dash: [2, 4], glow: false });
              const pts = e.map((v, k) => [k, Math.log10(Math.max(v, 1e-16))]).filter(q => q[0] <= KMAX);
              p.path(pts, { color: c.accent, width: 1.8 });
              pts.forEach(q => p.dot(q[0], q[1], { r: 3, color: c.accent, ring: 0 }));
              p.hline(-4, { color: c.muted, alpha: 0.5 });
              p.label('10⁻⁴', KMAX, -4, { dy: -8, align: 'right', size: 10.5, color: c.muted });
            },
          });
          const sl = W.slider({ label: '阻尼系数 $d$', min: 0.5, max: 0.99, step: 0.01, value: d, color: 'blue', onInput: v => { d = v; rebuild(xs.length - 1); } });
          F2.controls.append(sl);
          function upd() {
            const e = errs(), k = xs.length - 1;
            rK.set(String(k));
            rE.set(sci(e[k]));
            rR.set(k ? (e[k] / e[k - 1]).toFixed(3) + '（d = ' + d.toFixed(2) + '）' : '—');
            const ord = U.range(N6).sort((a, b) => cur()[b] - cur()[a]);
            const same = ord.every((v, i) => v === ORDER6[i]);
            rO.set(ord.slice(0, 3).map(i => NAMES[i]).join(' > ') + ' …' + (same && k ? ' ✓' : ''));
            bars.request(); ep.request();
            if (k >= 10 && !told) {
              told = true;
              ctx.award('b8-iter');
              const kk = e.findIndex(v => v < 1e-4);
              const tmp = el('div');
              tmp.appendChild(W.callout(null, { kind: 'good', title: '稳定了', text: `第 ${k} 轮，误差已经只有 ${sci(e[k])}${kk >= 0 ? `（第 ${kk} 轮就小于 $10^{-4}$）` : ''}。名次早就不动了：${ORDER6.map(i => NAMES[i]).join(' > ')}。` }));
              U.paras(tmp, [
                `仔细看"与上一轮之比"：它比 $d$ 还小，稳定在约 ${(LAM2M * d).toFixed(2)}。这正是 $G$ 的第二大特征值的模 $|\\lambda_2|=d\\,|\\lambda_2(M)|$（$d=0.85$ 时为 ${LAM2.toFixed(3)}）——第四章说过，乘很多次以后，第二大的特征值决定收敛快慢。`,
              ]);
              const els = Array.from(tmp.children);
              if (!ctx.more(els)) els.forEach(x => after.appendChild(x));
            }
          }
          rebuild(0);
        },
      },

      /* ================= 5 证明：误差为什么每轮至多乘 d ================= */
      {
        id: 'contract', kind: 'proof', title: '误差为什么每轮至多乘 d',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一幕看到：误差每一轮至多乘 $d$。为什么？还有——从两个不同的起点出发，会不会停在两个不同的"排名"上？一个只用加法和绝对值的证明，同时回答这两个问题。' });
          U.paras(text, [
            '量两个分布差多远，用**差的总量**——各分量之差的绝对值加起来：',
            '$$\\lVert\\vec x-\\vec y\\rVert=|x_1-y_1|+|x_2-y_2|+\\dots+|x_n-y_n|$$',
            '右边从两个起点出发——{x|金色}从均匀分布，{b|紫色}从你选的地方——一起乘 $G$。',
          ]);
          U.paras(text, [
            '**① 跳转的那份抵消了。** $G\\vec x=d\\,M\\vec x+\\frac{1-d}{n}(x_1+\\dots+x_n)\\mathbf 1=d\\,M\\vec x+\\frac{1-d}{n}\\mathbf 1$：分量加起来是 $1$，跳转给每个网页的都是 $\\frac{1-d}{n}$。$\\vec y$ 也一样。相减：$$G\\vec x-G\\vec y=d\\,M(\\vec x-\\vec y)$$（右图柱子底部的灰色，两边一模一样。）',
            '**② 沿链接分票，差的总量不会变大。** 记 $\\vec z=\\vec x-\\vec y$，有正有负。$M\\vec z$ 就是让每个网页把自己的 $z_j$ 平分给它链接的网页：分出去的绝对值加起来还是 $|z_j|$；正的和负的落到同一个网页上，还会互相抵消。所以 $\\lVert M\\vec z\\rVert\\le\\lVert\\vec z\\rVert$。',
            '**③ 合起来：** $\\lVert G\\vec x-G\\vec y\\rVert\\le d\\,\\lVert\\vec x-\\vec y\\rVert$。取 $\\vec y=\\ck{\\vec\\pi}$（$G\\ck{\\vec\\pi}=\\ck{\\vec\\pi}$）：$$\\lVert\\cx{\\vec x_{k}}-\\ck{\\vec\\pi}\\rVert\\le d^{\\,k}\\lVert\\cx{\\vec x_0}-\\ck{\\vec\\pi}\\rVert\\le 2\\,d^{\\,k}$$ 误差每轮至多乘 $d$。',
            '**④ 排名唯一。** 如果 $\\ck{\\vec\\pi}$ 和 $\\ck{\\vec\\pi\'}$ 都满足 $G\\vec\\pi=\\vec\\pi$，那么 $\\lVert\\vec\\pi-\\vec\\pi\'\\rVert\\le d\\,\\lVert\\vec\\pi-\\vec\\pi\'\\rVert$。$d<1$，只能 $\\lVert\\vec\\pi-\\vec\\pi\'\\rVert=0$：两个排名是同一个。',
          ]);
          W.qed(text);
          U.paras(text, [
            `这个论证比算特征值"粗"，却更结实：不用知道 $\\lambda_2$ 是多少，只用"每列和为 1、每个数不小于 0"。真实的收敛往往更快——示意网络里每轮约乘 ${LAM2.toFixed(2)}（$|\\lambda_2|$），而 $|\\lambda_2|\\le d$ 总成立（第七章）。`,
          ]);

          const G = WEB.google(D85);
          const STARTS = { forum: [0, 0, 0, 1, 0, 0], home: [1, 0, 0, 0, 0, 0], rank: PI6.slice() };
          let ys0 = 'forum', X = [new Array(N6).fill(1 / N6)], Y = [[0, 0, 0, 1, 0, 0]];
          function reset() { X = [new Array(N6).fill(1 / N6)]; Y = [STARTS[ys0].slice()]; upd(); }
          function step() { X.push(LA.mv(G, X[X.length - 1])); Y.push(LA.mv(G, Y[Y.length - 1])); upd(); if (X.length > 3) ctx.award('b8-iter'); }
          const K = () => X.length - 1;
          const F = W.figure(fig, { title: '两个起点，一起乘 G', legend: [['gold', '$\\vec x_k$'], ['violet', '$\\vec y_k$'], ['ink2', '跳转的那份']] });
          const JUMP = 0.15 / N6;
          const pair = new Plot(F.body, {
            xmin: -0.6, xmax: N6 - 0.4, ymin: -0.11, ymax: 1.08, height: 170, axes: false, grid: false,
            draw(p) {
              const c = C(), x = X[K()], y = Y[K()], w = 0.34;
              const top = Math.max(0.42, ...x, ...y) * 1.12;
              p.camera(-0.6, N6 - 0.4, -top * 0.17, top);
              p.seg(-0.5, 0, N6 - 0.5, 0, { color: c.axis, width: 1, glow: false });
              for (let i = 0; i < N6; i++) {
                [[x[i], i - w / 2 - 0.02, c.gold], [y[i], i + w / 2 + 0.02, c.violet]].forEach(([v, cx, col]) => {
                  if (v > 1e-9) p.rect(cx - w / 2, 0, w, v, { fill: Theme.a(col, 0.38), color: col, width: 1.2, glow: false });
                  if (K() > 0) p.rect(cx - w / 2, 0, w, Math.min(v, JUMP), { fill: Theme.a(c.ink2, 0.55), color: null, stroke: false });
                });
                p.label(NAMES[i], i, 0, { dy: 12, align: 'center', size: 11.5, color: c.ink2 });
              }
            },
          });
          const diff = new Plot(F.body, {
            xmin: -0.6, xmax: N6 - 0.4, ymin: -0.92, ymax: 0.92, height: 110, axes: false, grid: false,
            draw(p) {
              const c = C(), x = X[K()], y = Y[K()];
              p.seg(-0.5, 0, N6 - 0.5, 0, { color: c.axis, width: 1, glow: false });
              p.label('差 x − y', -0.5, 0.75, { size: 11, color: c.muted });
              for (let i = 0; i < N6; i++) {
                const z = x[i] - y[i];
                if (Math.abs(z) > 1e-9) p.rect(i - 0.2, 0, 0.4, z, { fill: Theme.a(c.accent, 0.35), color: c.accent, width: 1.2, glow: false });
              }
            },
          });
          const seg = W.seg([{ label: '$\\vec y_0$ 全在论坛', value: 'forum' }, { label: '全在首页', value: 'home' }, { label: '就是排名 $\\vec\\pi$', value: 'rank' }], { value: ys0, onChange: v => { ys0 = v; reset(); } });
          const go = W.btn('两个都乘一次 $G$', step, { small: true, kind: 'accent', icon: 'step' });
          const again = W.btn('重来', reset, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, go, again);
          const ro = W.readouts(fig);
          const rK = W.readout('轮数 $k$', { parent: ro, color: 'gold' });
          const rD = W.readout('差的总量 $\\lVert\\vec x_k-\\vec y_k\\rVert$', { parent: ro, color: 'accent' });
          const rR = W.readout('这一轮缩小为', { parent: ro });
          const rB = W.readout('上限 $d^k\\lVert\\vec x_0-\\vec y_0\\rVert$', { parent: ro });
          function upd() {
            const k = K(), dk = l1(X[k], Y[k]), d0 = l1(X[0], Y[0]);
            rK.set(String(k));
            rD.set(sci(dk));
            rR.set(k && l1(X[k - 1], Y[k - 1]) > 1e-15 ? '× ' + (dk / l1(X[k - 1], Y[k - 1])).toFixed(3) + ' ≤ 0.85' : '—');
            rB.set(sci(d0 * Math.pow(D85, k)));
            pair.request(); diff.request();
          }
          reset();
        },
      },

      /* ================= 6 应用 · 生态学：谁倒下，会拖垮谁 ================= */
      {
        id: 'foodweb', kind: 'world', tag: '生态学', title: '谁倒下，会拖垮谁',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一个物种灭绝，靠它为食的物种可能跟着灭绝，如此连锁下去。哪一个物种倒下，会拖垮最多的物种？',
            '2009 年，阿莱西纳（Stefano Allesina）和帕斯夸尔（Mercedes Pascual）在《PLoS 计算生物学》上发表论文《"谷歌"一下食物网》，用的正是 PageRank 的想法——只是方向反过来：一个物种重要，是因为**重要的物种靠它为食**。',
            '看票的流向：每个物种把票平分给它的食物，票沿着"谁吃谁"往下流，流到植物、藻类这些生产者。为了让票能流回来，他们加了一个"**根**"：它代表外界的物质来源，向所有生产者输送物质；每个物种死后又化作碎屑回到它。于是生产者把票交给根，根再把票平分给所有物种。',
            '这样网络里既没有死胡同，也没有出不去的圈——**不用阻尼**，佩龙—弗罗贝尼乌斯定理照样保证排名唯一、全正。',
            '右边是一个示意的湖泊食物网。点一个物种让它消失，看谁跟着灭绝；也可以按排名、按"连着几条线"依次移除，比一比哪种顺序垮得快。',
            '论文在 12 个真实的食物网上做了这个实验：按这种排名依次移除，几乎总是最快引起崩溃——12 个里有 11 个达到了计算机搜出的最坏顺序；只数连接数的办法，一次也没做到。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '排名还是一个特征值为 1 的特征向量，只是矩阵换成了食物网；"根"代替了阻尼，让矩阵不可约、非周期（第七章）。要紧的是一个物种在网里的**位置**，而不只是它连着几条线。' });

          const SP = ['根', '藻类', '水草', '浮游动物', '螺', '虾', '小鱼', '大鱼', '水鸟'];
          const EATS = { 3: [1], 4: [2], 5: [1, 3], 6: [3, 5], 7: [6, 5], 8: [6, 7, 4] };
          const POS = [[0, -2.25], [-2.2, -1.15], [2.8, -1.15], [-3.7, 0.1], [3.9, 0.2], [-0.6, 0.15], [-2.0, 1.3], [0.7, 2.15], [3.3, 1.6]];
          const NS = SP.length;
          let gone = new Set(), dead = new Set(), log = [];
          /** 活着的物种的"票"：根 → 所有物种，生产者 → 根，消费者 → 它的食物 */
          function rankNow() {
            const alive = U.range(NS).filter(i => i === 0 || !(gone.has(i) || dead.has(i)));
            const idx = new Map(alive.map((v, k) => [v, k])), m = alive.length;
            const M = Array.from({ length: m }, () => new Array(m).fill(0));
            alive.forEach((s, k) => {
              const out = s === 0 ? alive.filter(i => i !== 0) : !EATS[s] ? [0] : EATS[s].filter(q => idx.has(q));
              out.forEach(t => { M[idx.get(t)][k] += 1 / out.length; });
            });
            const pi = m > 1 ? stat(M) : [1];
            const r = new Array(NS).fill(0); alive.forEach((s, k) => { r[s] = pi[k]; });
            return r;
          }
          const isAlive = i => i > 0 && !gone.has(i) && !dead.has(i);
          const degree = i => (EATS[i] || []).filter(isAlive).length + Object.keys(EATS).filter(k => isAlive(+k) && EATS[k].includes(i)).length;
          function cascade() {
            let ch = true, n0 = dead.size;
            while (ch) {
              ch = false;
              for (let s = 1; s < NS; s++) if (isAlive(s) && EATS[s] && !EATS[s].some(isAlive)) { dead.add(s); ch = true; }
            }
            return dead.size - n0;
          }
          function remove(i, why) {
            if (!isAlive(i)) return;
            gone.add(i);
            const k = cascade();
            log.push(SP[i] + (why ? '（' + why + '）' : '') + (k ? ' → 连锁 ' + k + ' 种' : ''));
            upd();
          }
          let R = rankNow();
          const LINKS = U.range(NS).map(s => (s === 0 ? [] : !EATS[s] ? [] : EATS[s]));
          const GW = { pos: POS, names: SP, links: LINKS };
          const RAD = i => (i === 0 ? 16 : 11 + 36 * Math.sqrt(R[i]));
          const F = W.figure(fig, { title: '一个湖泊（示意食物网）', legend: [['ink2', '靠谁为食（票的方向）'], ['blue', 'PageRank'], ['accent', '连锁灭绝']] });
          const p = new Plot(F.body, {
            xmin: -4.5, xmax: 4.6, ymin: -2.75, ymax: 2.75, equal: true, height: 280, axes: false, grid: false,
            draw(p) {
              const c = C();
              // 根的票（淡淡的虚线）
              for (let s = 1; s < NS; s++) if (isAlive(s)) p.seg(POS[0][0], POS[0][1], POS[s][0], POS[s][1], { color: c.muted, width: 0.8, dash: [2, 5], alpha: 0.35, glow: false });
              drawGraph(p, GW, {
                r: RAD,
                node: i => (i === 0 ? { color: c.ink2, fill: 0.15, dash: [4, 3], label: '根' }
                  : gone.has(i) ? { color: c.muted, fill: 0.05, dash: [3, 3], alpha: 0.6, labelColor: c.muted, labelOut: true }
                  : dead.has(i) ? { color: c.accent, fill: 0.18, dash: [3, 3], labelColor: c.accent, labelOut: true }
                  : { color: c.blue, fill: 0.15 + R[i] * 2.4, labelOut: RAD(i) < 15 }),
                edge: (j, i) => (isAlive(j) && isAlive(i) ? { color: c.ink2, width: 1.3, alpha: 0.55, glow: false } : { color: c.muted, width: 0.9, alpha: 0.18, glow: false, dash: [3, 4] }),
                extraEdges: [1, 2].map(s => [s, 0, { color: c.muted, width: 1, alpha: isAlive(s) ? 0.5 : 0.15, dash: [3, 4], glow: false }]),
              });
              [...gone].forEach(i => { const q = POS[i]; p.label('×', q[0], q[1], { align: 'center', size: 20, color: c.muted }); });
            },
          });
          p.pointer({ down: (x, y) => { const k = nodeAt(p, POS, x, y, RAD); if (k > 0) remove(k, '点选'); } });
          const byRank = W.btn('移除排名最高的', () => { const a = U.range(NS).filter(isAlive); if (a.length) remove(a.sort((x, y) => R[y] - R[x])[0], '排名最高'); }, { small: true, kind: 'accent' });
          const byDeg = W.btn('移除连接最多的', () => { const a = U.range(NS).filter(isAlive); if (a.length) remove(a.sort((x, y) => degree(y) - degree(x) || x - y)[0], '连接最多'); }, { small: true });
          const again = W.btn('重来', () => { gone = new Set(); dead = new Set(); log = []; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(byRank, byDeg, again);
          const ro = W.readouts(fig);
          const rG = W.readout('移除了', { parent: ro });
          const rD = W.readout('连锁灭绝', { parent: ro, color: 'accent' });
          const rA = W.readout('还剩', { parent: ro, color: 'blue' });
          const rT = W.readout('现在排名第一', { parent: ro, color: 'blue' });
          function upd() {
            R = rankNow();
            rG.set(gone.size + ' 种');
            rD.set(dead.size + ' 种');
            rA.set(U.range(NS).filter(isAlive).length + ' / 8 种');
            const a = U.range(NS).filter(isAlive).sort((x, y) => R[y] - R[x]);
            rT.set(a.length ? SP[a[0]] + ' ' + f3(R[a[0]]) : '—');
            F.setCaption(log.length ? '移除顺序：' + log.join('；') : '圈的大小 = PageRank（根占的那份没有画）。连接最多的是虾和小鱼（各 4 条），排名最高的却是藻类。数据为示意。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 社交网络：你可能想关注 ================= */
      {
        id: 'follow', kind: 'world', tag: '社交网络', title: '你可能想关注',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: 'PageRank 给全网排一个名次，人人看到的一样。可"重要"常常因人而异：一个天文爱好者想认识的账号，和一个球迷想认识的，很不一样。能不能给**每个人**各排一个名次？' });
          U.paras(text, [
            '推特（今天的 X）在 2010 年夏天上线了"你可能想关注"（Who to Follow）。2013 年，几位工程师在 WWW 会议上发表论文，介绍它背后的算法。',
            '第一步，是从**你**出发做随机游走：沿着"关注"的箭头往前走，每一步都有一定的机会被"重置"——回到你自己。走到得最多的那些账号，组成你的"信任圈"。论文说，这与**个性化 PageRank** 相似。',
            '个性化 PageRank 只改了谷歌矩阵的一处：跳转时不再跳到任意网页，**只跳回"家"**：',
          ]);
          W.keybox(text, {
            title: '个性化 PageRank',
            tex: 'G_{\\text{你}}=d\\,M+(1-d)\\,\\cx{\\vec e_{\\text{你}}}\\mathbf 1^{\\mathsf T}',
            note: '$\\cx{\\vec e_{\\text{你}}}$ 只在"你"那一格是 $1$。跳转的那 15% 全部回到你身上：离你近的账号、被你关注的人所关注的账号，分数更高。',
          });
          U.paras(text, [
            '右边是一个示意的关注网络（8 个账号）。点一个账号，把它设成"你"：排名立刻换了一个样子。推荐的，就是分数高、你还没关注的账号。（论文里，信任圈之后还有一步叫 SALSA 的算法，这里不细说。）',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '同一张网、同一个 $M$，只换了跳转的去向，特征向量就换了：每个人有自己的排名。$G_{\\text{你}}$ 不再每个数都正——从你出发走不到的账号，分数是 $0$；但能走到的那一块仍然不可约，排名照样唯一（第七章）。' });

          const AC = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
          const FOL = [[1, 3], [2, 3], [0, 3, 6], [1, 2], [5, 7, 3], [6, 7], [4, 7], [5, 6]];
          const POS = [[-2.9, 0.35], [-1.85, 1.75], [-0.75, 0.55], [-1.75, -1.05], [0.85, -0.95], [2.0, 1.85], [0.95, 0.95], [2.85, 0.25]];
          const NA = AC.length;
          const M8 = linkMatrix(FOL);
          const GLOBAL = stat(googleOf(M8, D85));
          let home = 0, mode = 'mine';
          const prOf = h => (mode === 'all' ? GLOBAL : stat(googleOf(M8, D85, U.range(NA).map(i => (i === h ? 1 : 0)))));
          let PR = prOf(home);
          const recs = () => U.range(NA).filter(i => i !== home && !FOL[home].includes(i)).sort((a, b) => PR[b] - PR[a]);
          const GA = { pos: POS, names: AC, links: FOL };
          const RAD = i => 11 + 40 * Math.sqrt(PR[i]);
          const F = W.figure(fig, { title: '一张关注网络（示意）', legend: [['gold', '你 · 你关注的'], ['blue', '分数'], ['accent', '推荐']] });
          const p = new Plot(F.body, {
            xmin: -3.6, xmax: 3.6, ymin: -1.7, ymax: 2.5, equal: true, height: 250, axes: false, grid: false,
            draw(p) {
              const c = C(), rc = recs().slice(0, 2);
              drawGraph(p, GA, {
                r: RAD,
                node: i => ({ color: i === home ? c.gold : c.blue, fill: i === home ? 0.45 : 0.12 + 1.6 * PR[i], ring: rc.includes(i), ringColor: c.accent, ringDash: [4, 3], labelOut: RAD(i) < 15 }),
                edge: (j, i) => (j === home ? { color: c.gold, width: 2, alpha: 0.85 } : { color: c.ink2, width: 1.1, alpha: 0.32, glow: false }),
              });
              rc.forEach((i, k) => { const q = POS[i]; p.label('推荐 ' + (k + 1), q[0], q[1], { dy: -RAD(i) * pxScale(p) - 14, align: 'center', size: 11, color: c.accent, bg: true }); });
            },
          });
          p.pointer({ down: (x, y) => { const k = nodeAt(p, POS, x, y, RAD); if (k >= 0) { home = k; upd(); } } });
          const bars = new Plot(F.body, {
            xmin: -0.6, xmax: NA - 0.4, ymin: -0.09, ymax: 0.42, height: 120, axes: false, grid: false,
            draw(p) { const c = C(); drawBars(p, PR, { names: AC, hl: home, colorOf: i => (i === home ? c.gold : c.blue), values: true }); },
          });
          const seg = W.seg([{ label: '个性化：跳回"你"', value: 'mine' }, { label: '全局：跳到任意账号', value: 'all' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rY = W.readout('你是', { parent: ro, color: 'gold' });
          const rR = W.readout('推荐', { parent: ro, color: 'accent' });
          const rG = W.readout('全局排名前两位', { parent: ro, color: 'blue' });
          function upd() {
            PR = prOf(home);
            const rc = recs();
            rY.set(AC[home] + '（关注 ' + FOL[home].map(i => AC[i]).join('、') + '）');
            rR.set(rc.slice(0, 2).map(i => AC[i] + ' ' + f3(PR[i])).join('，'));
            const g = U.range(NA).sort((a, b) => GLOBAL[b] - GLOBAL[a]);
            rG.set(g.slice(0, 2).map(i => AC[i] + ' ' + f3(GLOBAL[i])).join('，'));
            F.setCaption(mode === 'mine' ? '点一个账号把它设成"你"。金色箭头是你关注的人。' : '全局 PageRank：人人看到同一个名次，只是推荐时去掉你已经关注的。');
            p.request(); bars.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 计算：世界上最大的矩阵计算 ================= */
      {
        id: 'largest', kind: 'world', tag: '计算', title: '世界上最大的矩阵计算',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2002 年 10 月，MATLAB 的创始人莫勒（Cleve Moler）写了一篇文章，题目就叫《世界上最大的矩阵计算》：2002 年 5 月，Google 要算的这个矩阵，阶数 $n$ 大约是 **27 亿**；大约每个月重算一次。他写道，对这么大的 $n$，幂迭代几乎是唯一可行的办法。',
            '为什么？比一比两种办法。**消元**（卷一第六章）：大约 $\\frac23n^3$ 次运算，还得存下 $n^2$ 个数。**幂迭代**：每一轮只沿着链接做乘法和加法，大约是链接数的两倍；要存的只是链接本身。',
            '右边拖动网页数 $n$：从 6 个到上千亿个。假设每个网页平均 10 条出链、计算机每秒做 $10^9$ 次运算、幂迭代做 50 轮（都是示意）。',
            '1998 年的论文里写着：为 2600 万个网页算一次 PageRank，在一台中等的工作站上要几个小时。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '这就是**稀疏**：$M$ 是 $n\\times n$ 的，却几乎全是 $0$。$G$ 本身倒是满的——跳转让每个数都是正的——可 $G\\vec x=d\\,M\\vec x+\\frac{1-d}{n}\\mathbf 1$（分量之和为 1 时）：只要稀疏的 $M$ 乘一次，再给每个分量加同一个数。大规模的科学计算，几乎都靠这种"只拿矩阵去乘、不拆开它"的迭代。' });

          const OUT = 10, SPEED = 1e9, ROUNDS = 50;
          const elimOps = n => (2 / 3) * n * n * n;
          const powOps = n => ROUNDS * (2 * n * OUT + 2 * n);
          const fmtT = s => {
            if (s < 1e-3) return '不到 1 毫秒';
            if (s < 1) return (s * 1000).toFixed(0) + ' 毫秒';
            if (s < 60) return s.toFixed(s < 10 ? 1 : 0) + ' 秒';
            if (s < 3600) return (s / 60).toFixed(0) + ' 分钟';
            if (s < 86400) return (s / 3600).toFixed(1) + ' 小时';
            const y = s / 3.156e7;
            if (y < 1) return (s / 86400).toFixed(0) + ' 天';
            if (y < 1e4) return y.toFixed(y < 10 ? 1 : 0) + ' 年';
            if (y < 1e8) return (y / 1e4).toFixed(0) + ' 万年';
            if (y < 1e12) return (y / 1e8).toFixed(y < 1e10 ? 1 : 0) + ' 亿年';
            const e = Math.floor(Math.log10(y));
            return (y / Math.pow(10, e)).toFixed(1) + ' × 10' + sup(e) + ' 年';
          };
          const fmtB = b => {
            const U8 = [['B', 1], ['KB', 1e3], ['MB', 1e6], ['GB', 1e9], ['TB', 1e12], ['PB', 1e15], ['EB', 1e18], ['ZB', 1e21], ['YB', 1e24]];
            let k = 0; while (k < U8.length - 1 && b >= U8[k + 1][1]) k++;
            const v = b / U8[k][1];
            return (v < 10 ? v.toFixed(1) : v.toFixed(0)) + ' ' + U8[k][0];
          };
          const fmtN = n => (n < 1e4 ? String(Math.round(n)) : n < 1e8 ? (n / 1e4).toFixed(n < 1e5 ? 1 : 0) + ' 万' : (n / 1e8).toFixed(n < 1e9 ? 2 : 1) + ' 亿');
          let n = 2.7e9;
          const REF = [[0, '1 秒'], [Math.log10(86400), '1 天'], [Math.log10(3.156e7), '1 年'], [Math.log10(13.8e9 * 3.156e7), '宇宙的年龄']];
          const F = W.figure(fig, { title: '要算多久（示意）', legend: [['accent', '消元'], ['gold', '幂迭代 50 轮']] });
          const p = new Plot(F.body, {
            xmin: 0.3, xmax: 11.6, ymin: -9.5, ymax: 25, height: 270, xlabel: 'n', ylabel: '秒', xstep: 2, ystep: 5,
            xfmt: v => '10' + sup(v), yfmt: v => '10' + sup(v),
            draw(p) {
              const c = C(), lx = Math.log10(n);
              REF.forEach(([y, s]) => { p.hline(y, { color: c.muted, alpha: 0.55 }); p.label(s, 1.5, y, { dy: -8, size: 10.5, color: c.muted }); });
              [[Math.log10(2.6e7), '1998：2600 万'], [Math.log10(2.7e9), '2002：27 亿']].forEach(([x, s], k) => {
                p.vline(x, { color: c.ink2, alpha: 0.4 }); p.label(s, x, -4.6 - k * 1.9, { dx: 4, size: 10.5, color: c.ink2, bg: true });
              });
              p.fn(x => Math.log10(elimOps(Math.pow(10, x)) / SPEED), { from: Math.log10(6), to: 11.6, color: c.accent, width: 2.2 });
              p.fn(x => Math.log10(powOps(Math.pow(10, x)) / SPEED), { from: Math.log10(6), to: 11.6, color: c.gold, width: 2.2 });
              p.vline(lx, { color: c.gold, alpha: 0.8, dash: [3, 3] });
              p.dot(lx, Math.log10(elimOps(n) / SPEED), { r: 5, color: c.accent });
              p.dot(lx, Math.log10(powOps(n) / SPEED), { r: 5, color: c.gold });
            },
          });
          p.handle({ get: () => [Math.log10(n), -8.2], set: x => { n = Math.pow(10, U.clamp(x, Math.log10(6), 11.3)); sl.value = n; upd(); }, color: 'gold' });
          const sl = W.slider({ label: '网页数 $n$', min: 6, max: 2e11, log: true, value: n, color: 'gold', fmt: v => fmtN(v), onInput: v => { n = v; upd(); } });
          F.controls.append(sl);
          const ro = W.readouts(fig);
          const rE = W.readout('消元（卷一）', { parent: ro, color: 'accent' });
          const rP = W.readout('幂迭代 50 轮', { parent: ro, color: 'gold' });
          const rS = W.readout('存下满矩阵', { parent: ro, color: 'accent' });
          const rL = W.readout('只存链接', { parent: ro, color: 'gold' });
          function upd() {
            rE.set(fmtT(elimOps(n) / SPEED));
            rP.set(fmtT(powOps(n) / SPEED));
            rS.set(fmtB(n * n * 8));
            rL.set(fmtB(n * OUT * 8));
            p.request();
          }
          F.setCaption('横轴网页数、纵轴所需时间，都是对数刻度：每一格是 10 倍。存储按每个数 8 字节、每条链接 8 字节估算。');
          upd();
        },
      },

      /* ================= 9 趣题：哪一条新链接最值钱 ================= */
      {
        id: 'bestlink', kind: 'puzzle', title: '哪一条新链接最值钱',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const FORUM = 3;
          const prWith = j => {
            if (j == null) return PI6.slice();
            const L1 = WEB.links.map(l => l.slice()); L1[j].push(FORUM);
            return stat(googleOf(linkMatrix(L1), D85));
          };
          const CAND = [0, 1, 2, 5];
          const RES = {}; CAND.forEach(j => { RES[j] = prWith(j); });
          const best = CAND.slice().sort((a, b) => RES[b][FORUM] - RES[a][FORUM])[0];
          U.paras(text, [
            `论坛排在最后，PageRank 只有 ${f3(PI6[FORUM])}。假如能说服另一个网页加一条链接指向论坛，该去找谁？（博客已经链接了论坛。）`,
          ]);
          let revealed = false, pick = null;
          W.quiz(text, {
            q: '哪一个网页加一条指向论坛的链接，论坛涨得最多？',
            options: CAND.map(j => NAMES[j] + '（PageRank ' + f3(PI6[j]) + '，已有 ' + WEB.links[j].length + ' 条出链）'),
            answer: CAND.indexOf(best), shuffle: true,
            explain: '它只有一条出链——新加的链接能分走它一半的票。',
            wrongExplain: '答案是' + NAMES[best] + '：它只有一条出链，新加的链接能分走它一半的票。',
            onResult: () => {
              revealed = true; if (pick == null) { pick = best; seg.value = best; } upd();
              const h = PI6[0] / (WEB.links[0].length + 1), w = PI6[2] / (WEB.links[2].length + 1);
              const tmp = el('div');
              U.paras(tmp, [
                `首页的票多（${f3(PI6[0])}），可它已经有 3 条出链，新加一条只能分到四分之一：$\\frac{${f3(PI6[0])}}{4}\\approx${f3(h)}$。百科的票少一些（${f3(PI6[2])}），却只有一条出链，新链接能分走一半：$\\frac{${f3(PI6[2])}}{2}\\approx${f3(w)}$。`,
                `还有回流：论坛涨了，它链接的百科、博客、商店也跟着涨，一部分又流回论坛。最后论坛从 ${f3(PI6[FORUM])} 涨到 ${f3(RES[best][FORUM])}，约 ${(RES[best][FORUM] / PI6[FORUM]).toFixed(1)} 倍。代价是首页：百科原来把全部的票投给它，现在只投一半。`,
                '这正是"搜索引擎优化"的门道：一条来自高分、出链少的网页的链接最值钱。于是有人花钱买链接、建一堆假网页互相链接；搜索引擎也只好花大力气识别这些刷出来的票。',
              ]);
              const els = Array.from(tmp.children);
              if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
            },
          });

          const cur = () => (revealed ? (pick == null ? PI6 : RES[pick]) : PI6);
          const RAD = i => 13 + 34 * Math.sqrt(cur()[i]);
          const F = W.figure(fig, { title: '给论坛加一条链接', legend: [['gold', '新链接'], ['blue', 'PageRank']] });
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 3.8, ymin: -1.65, ymax: 2.6, equal: true, height: 250, axes: false, grid: false,
            draw(p) {
              const c = C();
              drawGraph(p, G6, {
                r: RAD,
                node: i => ({ color: c.blue, fill: 0.2, ring: i === FORUM, ringColor: c.gold }),
                edge: () => ({ color: c.ink2, width: 1.1, alpha: 0.35, glow: false }),
                extraEdges: pick != null ? [[pick, FORUM, { color: c.gold, width: 2.6, dash: [6, 4], alpha: 0.95, bend: 0.1, label: revealed ? '新链接' : '?', labelColor: c.gold }]] : [],
              });
            },
          });
          const bars = new Plot(F.body, {
            xmin: -0.6, xmax: N6 - 0.4, ymin: -0.09, ymax: 0.44, height: 130, axes: false, grid: false,
            draw(p) {
              const c = C(), now = cur();
              drawBars(p, now, { names: NAMES, hl: FORUM, color: c.blue, fmt: (v, i) => (revealed || pick == null ? f3(v) : '?') });
              if (revealed && pick != null) PI6.forEach((v, i) => p.seg(i - 0.36, v, i + 0.36, v, { color: c.ink2, width: 1.4, dash: [3, 3], glow: false }));
            },
          });
          const seg = W.seg([{ label: '不加', value: null }].concat(CAND.map(j => ({ label: NAMES[j] + ' → 论坛', value: j }))), { value: pick, onChange: v => { pick = v; upd(); } });
          seg.classList.add('sf-seg6');
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rF = W.readout('论坛的 PageRank', { parent: ro, color: 'blue' });
          const rX = W.readout('变成原来的', { parent: ro, color: 'gold' });
          const rL = W.readout('跌得最多的', { parent: ro });
          function upd() {
            const now = cur();
            if (!revealed && pick != null) { rF.set('先答题，再看'); rX.set('?'); rL.set('?'); }
            else {
              rF.set(f3(PI6[FORUM]) + (pick != null ? ' → ' + f3(now[FORUM]) : ''));
              rX.set(pick != null ? (now[FORUM] / PI6[FORUM]).toFixed(2) + ' 倍' : '—');
              const drop = U.range(N6).filter(i => i !== FORUM).sort((a, b) => (now[a] - PI6[a]) - (now[b] - PI6[b]))[0];
              rL.set(pick != null ? NAMES[drop] + ' ' + f3(PI6[drop]) + ' → ' + f3(now[drop]) : '—');
            }
            F.setCaption(revealed ? '虚线是加链接之前的 PageRank。换一换，比较四种选择。' : '先在左边猜一猜。可以先选一条链接看看它画在哪里，答完题才揭晓数字。');
            p.request(); bars.request();
          }
          upd();
        },
      },

      /* ================= 10 试炼 ================= */
      {
        id: 'trial', kind: 'boss', title: '终章试炼', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '终章试炼：十道题，把这一卷从头走一遍——从换一组基、方向不变的向量，到特征值、对角化、马尔可夫链，一直到谷歌矩阵。',
            '**规则**：你有 **三颗心**，答错一题失去一颗；心耗尽，试炼失败，可以重来。答完第五题后有一次**补给**。最终剩下几颗心，就得几颗星。',
            '答完之后，就去亲手算出排名。',
          ]);
          const log = el('div');
          text.appendChild(log);

          const QS = [
            { q: '基 $\\vec b_1=(1,1)$、$\\vec b_2=(1,-1)$。向量 $(3,\\,1)$ 在这组基下的坐标是？', o: ['$(2,\\,1)$', '$(1,\\,2)$', '$(3,\\,1)$', '$(4,\\,2)$'], a: 0, e: '$2(1,1)+1(1,-1)=(3,1)$。坐标就是"用基凑出这个向量"的系数：$\\vec c=P^{-1}\\vec x$（第一章）。' },
            { q: '下面哪个向量是 $\\begin{bmatrix}2&1\\\\0&3\\end{bmatrix}$ 的特征向量？', o: ['$(1,\\,1)$', '$(0,\\,1)$', '$(1,\\,-1)$', '$(1,\\,2)$'], a: 0, e: '$A(1,1)=(3,3)=3\\,(1,1)$：方向不变，只伸长 3 倍，特征值 $\\lambda=3$。$(0,1)$ 被送到 $(1,3)$，方向变了（第二章）。' },
            { q: '$\\begin{bmatrix}4&1\\\\2&3\\end{bmatrix}$ 的两个特征值是？', o: ['$5$ 和 $2$', '$4$ 和 $3$', '$7$ 和 $10$', '$6$ 和 $1$'], a: 0, e: '$\\lambda^2-7\\lambda+10=0$：两根之和是迹 $4+3=7$，之积是行列式 $12-2=10$，所以是 $5$ 和 $2$（第三章）。' },
            { q: '一个矩阵每一**列**的和都是 $1$。它一定……', o: ['有特征值 $1$', '可逆', '是对称矩阵', '所有特征值都是 $1$'], a: 0, e: '$A^{\\mathsf T}$ 把 $(1,\\dots,1)$ 送回它自己，所以 $A^{\\mathsf T}$ 有特征值 $1$；$A$ 与 $A^{\\mathsf T}$ 的特征多项式相同（第三章）。' },
            { q: '$A=P\\Lambda P^{-1}$，$\\Lambda=\\begin{bmatrix}2&0\\\\0&0.5\\end{bmatrix}$。那么 $A^{10}=$？', o: ['$P\\begin{bmatrix}2^{10}&0\\\\0&0.5^{10}\\end{bmatrix}P^{-1}$', '$P\\begin{bmatrix}20&0\\\\0&5\\end{bmatrix}P^{-1}$', '$P^{10}\\Lambda P^{-10}$', '$\\begin{bmatrix}2^{10}&0\\\\0&0.5^{10}\\end{bmatrix}$'], a: 0, e: '$A^{10}=P\\Lambda P^{-1}P\\Lambda P^{-1}\\cdots$，中间的 $P^{-1}P$ 两两抵消，只剩 $P\\Lambda^{10}P^{-1}$；对角矩阵的乘方就是对角元各自乘方（第四章）。' },
            { q: '一个物种按年龄分组的莱斯利矩阵，最大特征值 $\\lambda_1=0.97$。长期来看，种群……', o: ['每年减少约 3%', '每年增加 97%', '保持不变', '一定会周期振荡'], a: 0, e: '长期每过一年都约乘 $\\lambda_1$：$0.97$ 就是每年少 3%；年龄结构趋向主特征向量（第五章）。' },
            { q: '晴天之后 0.9 晴、0.1 雨；雨天之后 0.5 晴、0.5 雨。很多天以后，晴天的比例是？', o: ['$\\frac56$', '$\\frac9{10}$', '$\\frac12$', '$\\frac23$'], a: 0, e: '平稳分布：从晴流向雨的 $0.1\\,\\pi_{\\text{晴}}$ 等于从雨流向晴的 $0.5\\,\\pi_{\\text{雨}}$，所以 $\\pi_{\\text{晴}}=5\\pi_{\\text{雨}}$，$\\pi_{\\text{晴}}=\\frac56$（第六章）。' },
            { q: '谷歌矩阵里那 15% 的"随便跳"，最要紧的作用是？', o: ['让矩阵的每个数都是正的：排名存在、唯一、全正', '让入链最多的网页排第一', '让所有网页的分数一样', '把矩阵变成对称矩阵'], a: 0, e: '全正的矩阵满足佩龙—弗罗贝尼乌斯定理：最大特征值 1 唯一，特征向量全正。分成几块、来回打转的网络，都被它"治好"（第七章）。' },
            { q: '一个网页没有任何出链（死胡同）。谷歌矩阵里它那一列，通常怎样修补？', o: ['每个数都换成 $\\frac1n$：当作链接到所有网页', '全部填 $0$', '删掉这一列，矩阵变成长方形', '只在对角线上放 $1$：让它链接到自己'], a: 0, e: '全是 $0$ 的列会让概率"漏掉"；换成 $\\frac1n$ 后列和又是 $1$。让它只链接自己，冲浪者会被困在那里（本章）。' },
            { q: '从任意分布出发，一遍遍乘 $G=0.85M+\\frac{0.15}{n}\\mathbf 1\\mathbf 1^{\\mathsf T}$。每一轮，"各网页误差的绝对值之和"至多乘几？', o: ['$0.85$', '$0.15$', '$1$', '$\\frac1n$'], a: 0, e: '跳转的那份对两个分布一模一样，相减抵消，剩下 $0.85\\,M(\\vec x-\\vec\\pi)$；$M$ 只是把差额分出去，不会让总量变大（本章）。' },
          ];
          const MAXH = 3;
          let qi = 0, hearts = MAXH, hints = 0, boonTaken = false, over = false, rightN = 0, told = false;
          const F = W.figure(fig, { title: '最后一块拼图之前' });
          const hEl = W.hearts(MAXH, hearts);
          const prog = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          F.extra.append(prog);
          const hintInfo = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          const head = el('div', { class: 'sf-trial-head' }, hEl, hintInfo);
          const areaEl = el('div', { class: 'sf-trial-body' });
          F.body.append(head, areaEl);

          function status() {
            hEl.set(hearts);
            prog.textContent = over ? '' : '第 ' + Math.min(qi + 1, QS.length) + ' / ' + QS.length + ' 题';
            hintInfo.innerHTML = hints ? U.icon('hint') + ' 排除提示 ×' + hints : '';
          }
          function load() {
            status();
            areaEl.innerHTML = '';
            const Q = QS[qi];
            const order = U.shuffle(Q.o.map((_, i) => i));
            const ans = order.indexOf(Q.a);
            areaEl.appendChild(el('div', { class: 'quiz-q', html: U.md(Q.q) }));
            let hintBtn = null;
            const qz = W.quiz(areaEl, {
              options: order.map(i => Q.o[i]), answer: ans, explain: Q.e,
              onResult: ok => {
                if (hintBtn) { hintBtn.remove(); hintBtn = null; }
                if (ok) rightN++;
                else {
                  hearts--;
                  status();
                  if (hearts <= 0) { U.timeout(fail, 650); return; }
                }
                const last = qi >= QS.length - 1;
                const nb = W.btn(last ? '放上最后一块拼图' : '下一题', () => {
                  if (last) return win();
                  if (qi === 4 && !boonTaken) return boon();
                  qi++; load();
                }, { kind: 'primary', small: true, icon: 'right' });
                nb.style.marginTop = '14px';
                areaEl.appendChild(nb);
              },
            });
            if (hints > 0) {
              hintBtn = W.btn('使用排除提示', () => {
                if (hints <= 0) return;
                hints--;
                const btns = U.$$('.quiz-opt', qz);
                U.shuffle(btns.map((b, i) => i).filter(i => i !== ans)).slice(0, 2).forEach(i => { btns[i].disabled = true; btns[i].classList.add('dim'); });
                hintBtn.remove(); hintBtn = null;
                status();
              }, { small: true, kind: 'quiet', icon: 'hint' });
              hintBtn.style.marginTop = '10px';
              areaEl.appendChild(hintBtn);
            }
          }
          function boon() {
            boonTaken = true;
            areaEl.innerHTML = '';
            areaEl.appendChild(el('div', { class: 'quiz-q', text: '补给站' }));
            areaEl.appendChild(el('p', { class: 'muted', style: { margin: '0' }, text: '中场休息：两样奖励，只能挑一样。' }));
            const row = el('div', { class: 'sf-boon-row' });
            const heal = el('button', { class: 'sf-boon', type: 'button', html: '<b>' + U.icon('heart') + ' 补给</b>恢复一颗心' + (hearts >= MAXH ? '（你的心是满的）' : '。') });
            const lens = el('button', { class: 'sf-boon', type: 'button', html: '<b>' + U.icon('hint') + ' 一面透镜</b>获得一次"排除提示"：在之后任意一题中去掉两个错误选项。' });
            if (hearts >= MAXH) heal.disabled = true;
            heal.addEventListener('click', () => { hearts = Math.min(MAXH, hearts + 1); qi++; load(); });
            lens.addEventListener('click', () => { hints++; qi++; load(); });
            row.append(heal, lens);
            areaEl.appendChild(row);
            status();
          }
          function fail() {
            over = true; status();
            areaEl.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '这一次没能放上拼图' }), W.hearts(MAXH, 0)),
              el('p', { html: '你走到了第 <b>' + (qi + 1) + '</b> 题。翻回前面的章节看看，再来。' }));
            r.appendChild(W.btn('重新挑战', start, { kind: 'primary', small: true, icon: 'refresh' }));
            areaEl.appendChild(r);
          }
          function win() {
            over = true; status();
            const stars = hearts;
            ctx.stars(stars);
            ctx.complete();
            areaEl.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '最后一块拼图，就位' }), W.starsRow(stars)),
              el('p', { html: '十道题答对 <b>' + rightN + '</b> 道，剩下 <b>' + hearts + '</b> 颗心。' + (rightN === QS.length ? '十道全对——这一卷你读透了。' : '翻到下一页，去亲手算出排名。') }));
            r.appendChild(W.btn('再挑战一次', start, { small: true, kind: 'quiet', icon: 'refresh' }));
            areaEl.appendChild(r);
            if (!told) {
              told = true;
              const msg = W.callout(null, { kind: 'good', title: '试炼完成', text: '翻到下一页：6 个网页、一张只有加法和乘法的草稿——算出排名。' });
              if (!ctx.more([msg])) log.appendChild(msg);
            }
          }
          function start() { qi = 0; hearts = MAXH; hints = 0; boonTaken = false; over = false; rightN = 0; load(); }
          start();
        },
      },

      /* ================= 11 尾声：点亮排名（纸带） ================= */
      {
        id: 'epilogue', kind: 'story', title: '点亮排名',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到序章的问题：一个网页的重要性取决于链接它的网页有多重要——一个循环定义。八块拼图已经到齐了七块，只差动手算。',
            '**第一步**，写出转移矩阵 $M$：第 $j$ 列是网页 $j$ 投出去的票，$\\frac1{\\text{出链数}}$；每列和为 $1$（序章、第三章）。',
            '**第二步**，修好它：$G=0.85M+\\frac{0.15}{6}$，每个数都加上 $0.025$。示意网络里没有死胡同，不用别的修补；$G$ 的每个数都是正的（第七章）。',
            '**第三步**，从均匀分布 $\\cx{\\vec x_0}=(\\frac16,\\dots,\\frac16)$ 出发，一轮轮地乘：$\\cb{\\vec x_{k+1}}=G\\,\\cx{\\vec x_k}$。纸带上每一行是一轮，只用加法和乘法。',
            '**第四步**，什么时候停？一轮下来，各网页的变化加起来不到 $0.001$，就停——排名稳定到小数点后 3 位。',
            '右边就是这张草稿。按"**下一步**"，一行一行往下算。',
          ]);
          const after = el('div');
          text.appendChild(after);

          const M = WEB.M, Gm = WEB.google(D85), TOL = 1e-3;
          const XS = [new Array(N6).fill(1 / N6)];
          while (XS.length < 60) {
            const x = LA.mv(Gm, XS[XS.length - 1]);
            XS.push(x);
            if (l1(x, XS[XS.length - 2]) < TOL) break;
          }
          const KF = XS.length - 1, XF = XS[KF];
          const CHECK = stat(Gm);
          const agree = XF.every((v, i) => f3(v) === f3(CHECK[i]));
          const ORD = U.range(N6).sort((a, b) => XF[b] - XF[a]);
          const OPS_G = N6 * N6 * 2;                 // 0.85 × M 再加 0.025：36 次乘法、36 次加法
          const OPS_R = N6 * N6 + N6 * (N6 - 1);     // 一轮：36 次乘法、30 次加法
          const stages = [{ k: 'M' }, { k: 'G' }, { k: 'x0' }].concat(U.range(KF).map(r => ({ k: 'round', r: r + 1 })), [{ k: 'check' }, { k: 'rank' }]);
          let si = 0, ops = 0, told = false;
          const lines = [];

          const F = W.figure(fig, { title: '一张只有加法和乘法的草稿', legend: [['gold', '$\\vec x_k$'], ['violet', '$\\vec x_{k+1}$'], ['blue', '排名']] });
          const disp = el('div', { class: 'calc-disp' }, el('span', { class: 'cd-expr' }), el('span', { class: 'cd-val' }));
          const matEl = el('div', { class: 'sf-mat' });
          const tape = el('div', { class: 'tape sf-tape' });
          const keys = surferKeys(false);
          F.body.append(disp, matEl, tape, keys);
          const next = W.btn('下一步', () => step(true), { kind: 'accent', small: true, icon: 'step' });
          const all = W.btn('一口气算完', () => { while (si < stages.length) step(false); refresh(true); }, { kind: 'quiet', small: true });
          const again = W.btn('重来', () => reset(), { kind: 'quiet', small: true, icon: 'refresh' });
          F.controls.append(next, all, again);

          const line = (cls, k, t, s) => ({ cls, k, t, s });
          const vals = x => x.map(f3).join(' ');
          function reset() {
            si = 0; ops = 0; lines.length = 0;
            lines.push(line('tp-x', '', '示意网络：' + N6 + ' 个网页、' + NLINKS + ' 条链接（' + NAMES.join(' ') + '）', 'n = ' + N6));
            const key = keys.querySelector('[data-k="G"]');
            if (key) { key.className = 'ck off sf-wide'; key.title = '点亮排名：终章会点亮它'; }
            refresh(false);
          }
          function step(anim) {
            if (si >= stages.length) return;
            const st = stages[si++];
            if (st.k === 'M') lines.push(line('sf-op', 'M', '第 j 列 = 网页 j 的票：1 ÷ 出链数', '每列和 = 1'));
            else if (st.k === 'G') { ops += OPS_G; lines.push(line('sf-op', 'G', '0.85 × M + 0.15 ÷ 6：每个数加上 0.025', '最小 ' + f3(Math.min(...Gm.flat())) + ' > 0')); }
            else if (st.k === 'x0') lines.push(line('sf-x', '\\vec x_0', vals(XS[0]), '均匀分布'));
            else if (st.k === 'round') { ops += OPS_R; lines.push(line('sf-x', '\\vec x_{' + st.r + '}', vals(XS[st.r]), '变化 ' + l1(XS[st.r], XS[st.r - 1]).toFixed(4))); }
            else if (st.k === 'check') lines.push(line('tp-x', '', '核对：用消元法解 (G − I)π = 0、Σπ = 1（卷一）', agree ? '三位小数一致 ✓' : '略有出入'));
            else if (st.k === 'rank') {
              lines.push(line('sf-ans', '\\vec\\pi', ORD.slice(0, 3).map(i => NAMES[i] + ' ' + f3(XF[i])).join(' > '), '排名'));
              lines.push(line('sf-ans', '', ORD.slice(3).map(i => NAMES[i] + ' ' + f3(XF[i])).join(' > '), ''));
            }
            refresh(anim);
            if (si >= stages.length) finish();
          }
          function refresh(anim) {
            tape.innerHTML = '';
            lines.forEach((L1, i) => {
              const fresh = anim && i >= lines.length - (stages[si - 1] && stages[si - 1].k === 'rank' ? 2 : 1) ? ' fresh' : '';
              if (L1.cls === 'tp-x') tape.appendChild(el('div', { class: 'tp-line tp-x' + fresh, html: '<span>' + U.esc(L1.t) + '</span><span>' + U.esc(L1.s) + '</span>' }));
              else tape.appendChild(el('div', { class: 'tp-line ' + L1.cls + fresh },
                el('span', { class: 'tp-k', html: L1.k ? U.tex(L1.k) : '' }),
                el('span', { class: 'tp-t', text: L1.t, title: L1.t }),
                el('span', { class: 'tp-s', text: L1.s })));
            });
            tape.scrollTop = tape.scrollHeight;
            const st = stages[si - 1];
            let tex = null;
            if (!st) matEl.innerHTML = '<div class="sf-ph">' + U.md('网页 $j$ 把自己的分数平分给它链接的网页。<br>按"下一步"：先写出转移矩阵 $M$。') + '</div>';
            else if (st.k === 'M') tex = 'M=' + texM(M);
            else if (st.k === 'G') tex = 'G=0.85\\,M+0.025=' + texM(Gm, { dec: 3 });
            else if (st.k === 'x0') tex = '\\cx{\\vec x_0}=' + texV(XS[0], '\\cx');
            else if (st.k === 'round') tex = texM(Gm, { dec: 3 }) + texV(XS[st.r - 1], '\\cx') + '=' + texV(XS[st.r], '\\cb');
            else {
              const rows = ORD.map(i => '\\text{' + NAMES[i] + '} & \\ck{' + f3(XF[i]) + '}').join(' \\\\ ');
              tex = '\\ck{\\vec\\pi}:\\ \\begin{array}{lr}' + rows + '\\end{array}';
            }
            if (tex) matEl.innerHTML = U.tex(tex, false);
            const [ex, val] = disp.children;
            const done = si >= stages.length;
            if (done) { ex.textContent = KF + ' 轮 · 共 ' + ops + ' 次加法和乘法'; val.textContent = NAMES[ORD[0]] + ' ' + f3(XF[ORD[0]]); }
            else if (si === 0) { ex.textContent = '还没开始'; val.textContent = '—'; }
            else {
              ex.textContent = '第 ' + si + ' / ' + stages.length + ' 步 · ' + ops + ' 次加法和乘法';
              val.textContent = st.k === 'round' ? '第 ' + st.r + ' 轮' : st.k === 'x0' ? '1/6 × 6' : st.k === 'check' ? '核对' : st.k;
            }
            next.disabled = done; all.disabled = done;
          }
          function finish() {
            const key = keys.querySelector('[data-k="G"]');
            if (key) { key.className = 'ck lit sf-wide sf-fresh'; key.title = '点亮排名'; }
            ctx.award('b8-rank');
            if (told) return;
            told = true;
            const tmp = el('div');
            tmp.appendChild(W.callout(null, {
              kind: 'good', title: '终极问题 · 已解答',
              text: `从均匀分布出发，乘了 ${KF} 轮，一轮的变化就小于 $0.001$。排名：**${ORD.map(i => NAMES[i] + ' ' + f3(XF[i])).join(' > ')}**。入链最多的百科（${WEB.indeg[2]} 条）排第二，首页才是第一：百科把全部的票都投给了首页。`,
            }));
            U.paras(tmp, [
              `整张草稿一共只用了 ${ops} 次加法和乘法。**G 排名**键亮了。`,
              '真实的搜索引擎还要再做很多事：先找出和你搜的词有关的网页，再把 PageRank 和许多别的信号合在一起排序。但"谁链接了谁"变成一个特征向量、再一遍遍乘出来——骨架就是你刚刚亲手做的这件事。',
            ]);
            L.h(tmp, '全卷手记');
            [
              '**换一组基**：同一个向量，换一组基就是另一列数：$\\vec c=P^{-1}\\vec x$；同一个变换，在新基下是 $P^{-1}AP$。',
              '**特征向量**：$A\\vec v=\\lambda\\vec v$——被矩阵作用以后方向不变，只伸缩 $\\lambda$ 倍。',
              '**特征值**：$\\det(A-\\lambda I)=0$；每列和为 $1$ 的矩阵一定有特征值 $1$。',
              '**对角化**：$A=P\\Lambda P^{-1}$，$A^k=P\\Lambda^kP^{-1}$；乘很多次以后，最大的特征值说了算。',
              '**动力系统**：$\\vec x_{k+1}=A\\vec x_k$；种群的比例趋向主特征向量，增长率是 $\\lambda_1$。',
              '**马尔可夫链**：转移矩阵的平稳分布 $P\\vec\\pi=\\vec\\pi$，与从哪里出发无关。',
              '**佩龙—弗罗贝尼乌斯**：每个数都正的矩阵，最大特征值唯一、为正，特征向量全正——排名唯一。',
              '**PageRank**：$G=0.85M+\\frac{0.15}{n}$，从均匀分布出发一轮轮乘 $G$；误差每轮至多乘 $0.85$，几十亿个网页也算得动。',
            ].forEach(t => tmp.appendChild(el('ul', { class: 'note-1' }, el('li', { html: U.md(t) }))));
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
          }
          reset();
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：点亮排名',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '一个网页的重要性取决于链接它的网页有多重要——这个循环定义，原来是一个**特征向量**：被转移矩阵乘了以后不变，特征值为 $1$。',
              `真实的网络有死胡同、有出不去的圈。修好它：死胡同当作链接到所有网页，再让冲浪者 15% 的时候随便跳——谷歌矩阵的每个数都是正的，排名唯一、全正。从均匀分布出发一遍遍地乘，误差每轮至多乘 0.85；示意网络里 ${KF_ALL} 轮就稳定到小数点后 3 位：首页 ${f3(PI6[0])}、百科 ${f3(PI6[2])}……`,
              '终极问题有了答案。八块拼图全部到齐，**G 排名**键亮了。',
            ],
            extra(t) { t.appendChild(el('div', { class: 'fig calc-mini' }, surferKeys(true))); },
            notes: [
              '**随机冲浪者**：85% 沿链接走、15% 跳到任意网页；他停在各网页的比例就是 PageRank。谷歌矩阵 $G=0.85M+\\frac{0.15}{n}\\mathbf 1\\mathbf 1^{\\mathsf T}$。',
              '**死胡同**：没有出链的那一列全是 $0$，概率会漏掉；换成 $\\frac1n$。',
              '**幂迭代**：$\\vec x_{k+1}=G\\vec x_k$，每轮只沿链接做乘加；跳转的那份相减抵消，误差每轮至多乘 $d$，排名也因此唯一。',
              '**应用**：食物网里"重要的物种靠它为食"的物种最要紧；个性化 PageRank 只跳回自己，用来推荐关注；几十亿阶的稀疏矩阵，只能靠迭代。',
              '**趣题**：一条来自高分、出链少的网页的链接最值钱。',
            ],
            next: '卷三《最近》：只给电脑一千多个欧洲人的 DNA，不告诉它任何人来自哪里，它能画出一张欧洲地图吗？2008 年，诺文布雷等人在《自然》上给出了答案：能。工具是投影、最小二乘与奇异值分解——在所有可能里，找"最接近"的那一个。',
          });
        },
      },
    ],
  });

})();
