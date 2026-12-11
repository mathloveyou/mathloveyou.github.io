/* =========================================================
   《纵横》卷二 · 第六章 随机游走（马尔可夫链）
   ---------------------------------------------------------
   幕表：
    1 onegin      story     马尔可夫数字母（1913，《叶甫盖尼·奥涅金》：元音 / 辅音两状态链）
    2 weather     lesson    晴天与雨天（分布一天天变：x_{k+1} = P x_k）        → 卡 b6-chain
    3 stationary  lesson    不再变的分布（P π = π；网上乱点的人）               → 卡 b6-stat
    ＋ film       长镜头    分布流向平衡（js/v2/films/f6-markov.js，插在 stationary 之后）
    4 monopoly    world     大富翁的监狱（桌游 · 阿什与毕晓普 1972）
    5 cpg         world     DNA 里的 CpG 岛（遗传学 · 加德纳—加登与弗罗默 1987）
    6 mobility    world     父辈与子辈（社会学 · 普雷斯 1955；λ₂ 与"忘掉出身"）   → 卡 b6-mix
    7 credit      world     信用评级的迁移（金融 · 吸收态与多年违约概率）
    8 shuffle     puzzle    洗几次牌才够乱（贝耶尔与迪亚科尼斯 1992）            → 卡 b6-mix
    9 ehrenfest   deep      两个罐子（埃伦费斯特 1907：热平衡的统计解释）
   10 quiz        challenge 随机游走（3 星）
   11 milestone   reward    里程碑：乱点的人停在哪里
   色彩：分布 x_k 金、下一步 P x_k 紫、平稳分布 π 与特征值蓝；两状态链的两列绿、朱（第 j 列 = 从状态 j 出发）。
         概率"像水"：节点画成水箱，水位是此刻的概率。转移矩阵一律按"列"写（第 j 列是从状态 j 出发的概率）。
   规格见 zongheng/SPEC-v2.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TAU = Math.PI * 2;

  Book.card({ id: 'b6-chain', chapter: 'markov', name: '转移矩阵', formula: '\\begin{gathered}\\cb{\\vec x_{k+1}}=P\\,\\cx{\\vec x_k}\\\\ P_{ij}=\\text{从 }j\\text{ 走到 }i\\text{ 的概率}\\end{gathered}', desc: '第 $j$ 列是从状态 $j$ 出发、下一步去各处的概率：每个数都不小于 0，每列加起来是 1。分布（各状态的概率排成一列）每走一步乘一次 $P$，$k$ 步以后是 $P^k\\vec x_0$。' });
  Book.card({ id: 'b6-stat', chapter: 'markov', name: '平稳分布', formula: 'P\\ck{\\vec\\pi}=\\ck{\\vec\\pi},\\qquad \\textstyle\\sum_i\\ck{\\pi_i}=1', desc: '乘了 $P$ 以后不变的分布：特征值 1 的特征向量，各分量加起来是 1。走得够久，待在各状态的比例趋向它，与从哪里出发无关（链连成一片、又不来回跳时——第七章）。' });
  Book.card({ id: 'b6-mix', chapter: 'markov', name: '忘掉起点的快慢', formula: '\\cx{\\vec x_k}-\\ck{\\vec\\pi}\\;\\approx\\;\\ck{\\lambda_2}^{\\,k}\\,(\\cx{\\vec x_0}-\\ck{\\vec\\pi})', desc: '分布离平稳分布的差，每走一步大约乘一次第二大特征值 $\\lambda_2$（按模）。$|\\lambda_2|$ 越小，链越快"忘掉"它从哪里出发。' });

  /* 本章额外的样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z2-markov')) {
    document.head.appendChild(el('style', { id: 'css-z2-markov', text: [
      '.zm-strip { padding: 8px 12px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.zm-strip .katex { font-size: 1em; }',
      '.zm-strip .katex-display { margin: 0; }',
      '.zm-q .num-input { margin: .2em 0 .4em; }',
      '.zm-mat { font-size: 13px; overflow-x: auto; }',
      '.zm-mat .katex-display { margin: .3em 0; }',
      '@media (max-width: 960px) { .zm-strip { font-size: 12.5px; padding: 6px 8px; } }',
    ].join('\n') }));
  }

  /* =========================================================
     本章小工具（长镜头 f6-markov.js 也用：window.Markov6）
     ========================================================= */
  const more = (ctx, text, els) => { els = [].concat(els); if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const strip = () => el('div', { class: 'zm-strip' });
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  const pct = v => U.fmt(v * 100, 1, { fixed: true }) + '%';
  /** 可复现的伪随机数（mulberry32） */
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /** 按第 j 列的概率掷一次骰子：返回下一个状态 */
  function pick(P, j, r) {
    let s = 0;
    for (let i = 0; i < P.length; i++) { s += P[i][j]; if (r < s) return i; }
    return P.length - 1;
  }
  /** 两个分布的距离（总变差：差的绝对值之和的一半） */
  const tvd = (x, y) => 0.5 * x.reduce((s, v, i) => s + Math.abs(v - y[i]), 0);
  const lerpV = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  /* ---------- 画链：水箱一样的节点、带概率的弯箭头（全部是像素坐标） ---------- */
  const dirOf = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
  /** 从圆 a（半径 ra）到圆 b（半径 rb）的二次曲线；bend：中点向一侧偏出的像素 */
  function arcQ(a, b, ra, rb, bend) {
    const u = dirOf(a, b), n = [-u[1], u[0]];
    const m = [(a[0] + b[0]) / 2 + n[0] * bend, (a[1] + b[1]) / 2 + n[1] * bend];
    const s = dirOf(a, m), e = dirOf(b, m);
    return { q: [[a[0] + s[0] * ra, a[1] + s[1] * ra], m, [b[0] + e[0] * rb, b[1] + e[1] * rb]] };
  }
  /** 自环：在圆 a 的 ang 方向画一个小圈 */
  function loopC(a, r, ang, size) {
    const d = t => [Math.cos(t), Math.sin(t)];
    const A0 = d(ang - 0.45), A1 = d(ang + 0.45), B0 = d(ang - 0.95), B1 = d(ang + 0.95), R = r + size;
    return { c: [[a[0] + A0[0] * r, a[1] + A0[1] * r], [a[0] + B0[0] * R, a[1] + B0[1] * R], [a[0] + B1[0] * R, a[1] + B1[1] * R], [a[0] + A1[0] * r, a[1] + A1[1] * r]] };
  }
  function curveAt(cv, t) {
    const u = 1 - t;
    if (cv.q) { const [P0, P1, P2] = cv.q; return [u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]; }
    const [P0, P1, P2, P3] = cv.c;
    const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * P0[0] + b * P1[0] + c * P2[0] + d * P3[0], a * P0[1] + b * P1[1] + c * P2[1] + d * P3[1]];
  }
  /** 画一条曲线箭头；o: { color, width, alpha, head, dash } */
  function strokeCurve(p, cv, o) {
    const w = o.width || 1.6, hs = o.head || Math.min(13, 6 + w * 1.1), al = o.alpha != null ? o.alpha : 1;
    const N = 28, pts = [];
    for (let i = 0; i <= N; i++) pts.push(curveAt(cv, i / N));
    let L = 0; for (let i = 1; i <= N; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const tEnd = U.clamp(1 - hs * 0.7 / Math.max(1, L), 0.5, 1);
    const end = pts[N], pre = curveAt(cv, 0.9);
    p.px(g => {
      g.globalAlpha = al * p.ga;
      g.strokeStyle = o.color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
      if (o.dash) g.setLineDash(o.dash);
      g.beginPath();
      for (let i = 0; i <= N; i++) { const q = curveAt(cv, i / N * tEnd); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }
      g.stroke(); g.setLineDash([]);
      const ang = Math.atan2(end[1] - pre[1], end[0] - pre[0]);
      g.fillStyle = o.color; g.beginPath(); g.moveTo(end[0], end[1]);
      g.lineTo(end[0] - hs * Math.cos(ang - 0.42), end[1] - hs * Math.sin(ang - 0.42));
      g.lineTo(end[0] - hs * Math.cos(ang + 0.42), end[1] - hs * Math.sin(ang + 0.42));
      g.closePath(); g.fill();
    });
  }
  /** 水箱：圆里的水位 = level（0..1）；o: { ring（描边色）, ringW, pi（蓝色刻度线的水位）, fill } */
  function tank(p, x, y, r, level, o = {}) {
    const c = C();
    p.px(g => {
      g.save();
      g.beginPath(); g.arc(x, y, r, 0, TAU);
      g.fillStyle = Theme.a('ink2', 0.07); g.fill();
      g.clip();
      const lv = U.clamp(level, 0, 1), top = y + r - 2 * r * lv;
      g.fillStyle = o.fill || Theme.a('gold', 0.55);
      g.fillRect(x - r, top, 2 * r, y + r - top);
      g.strokeStyle = Theme.a('gold', 0.95); g.lineWidth = 1.4;
      if (lv > 0.005 && lv < 0.995) { g.beginPath(); g.moveTo(x - r, top); g.lineTo(x + r, top); g.stroke(); }
      if (o.pi != null) {
        const ty = y + r - 2 * r * U.clamp(o.pi, 0, 1);
        g.strokeStyle = c.blue; g.lineWidth = 2; g.setLineDash([4, 3]);
        g.beginPath(); g.moveTo(x - r, ty); g.lineTo(x + r, ty); g.stroke(); g.setLineDash([]);
      }
      g.restore();
      g.beginPath(); g.arc(x, y, r, 0, TAU);
      g.strokeStyle = o.ring || c.ink2; g.lineWidth = o.ringW || 1.5; g.stroke();
    });
  }
  /**
   * 一条链的图：nodes = [{ x, y, r, name, loop（自环方向，弧度）}]（像素），P 按列。
   * o: { x（水位）, flow（0..1：一步之中水流到哪里）, pi, cur（高亮的节点）, labels（是否标概率）, widthBy（按流量加粗）,
   *      colors（每个节点的描边色）, bend, fmt, names（是否写名字）, alpha }
   */
  function drawChain(p, nodes, P, o = {}) {
    const c = C(), n = nodes.length, x = o.x || null;
    const fmt = o.fmt || (v => U.fmt(v, 2));
    const has = (i, j) => P[i][j] > 1e-9;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      if (!has(i, j)) continue;
      const A = nodes[j], B = nodes[i];
      const amt = x ? x[j] * P[i][j] : 0;
      const w = o.widthBy && x ? 1.2 + 10 * amt : (o.width || 1.6);
      const col = o.edgeColor || Theme.a('ink2', 0.75);
      const cv = i === j ? loopC([A.x, A.y], A.r, A.loop != null ? A.loop : -Math.PI / 2, Math.max(20, A.r * 0.95))
        : arcQ([A.x, A.y], [B.x, B.y], A.r + 3, B.r + 4, has(j, i) ? (o.bend != null ? o.bend : 16) : 4);
      strokeCurve(p, cv, { color: col, width: w, alpha: o.alpha });
      if (o.labels !== false) {
        const m = curveAt(cv, 0.5);
        let lx = m[0], ly = m[1], align = 'center';
        if (i !== j) { const q = cv.q, u = dirOf(q[0], q[2]), nn = [-u[1], u[0]]; lx += nn[0] * 11; ly += nn[1] * 11; }
        else {
          const d = A.loop != null ? A.loop : -Math.PI / 2, cs = Math.cos(d);
          lx += cs * 7; ly += Math.sin(d) * 9;
          align = cs < -0.35 ? 'right' : cs > 0.35 ? 'left' : 'center';
        }
        p.labelPx(fmt(P[i][j]), lx, ly, { align, size: o.labelSize || 12, mono: true, color: c.ink2, bg: true, alpha: o.alpha });
      }
      if (o.flow != null && o.flow > 0 && o.flow < 1 && x && amt > 1e-4) {
        const q = curveAt(cv, U.smooth(o.flow));
        p.dot(p.ix(q[0]), p.iy(q[1]), { color: c.gold, r: 2 + 8 * Math.sqrt(amt), ring: 0, alpha: 0.9 * (o.alpha != null ? o.alpha : 1) });
      }
    }
    nodes.forEach((N, i) => {
      const ring = o.cur === i ? c.gold : (o.colors && o.colors[i]) || c.ink2;
      if (x) tank(p, N.x, N.y, N.r, x[i], { ring, ringW: o.cur === i ? 3 : 1.6, pi: o.pi ? o.pi[i] : null });
      else p.px(g => { g.beginPath(); g.arc(N.x, N.y, N.r, 0, TAU); g.fillStyle = Theme.a('ink2', 0.08); g.fill(); g.lineWidth = o.cur === i ? 3 : 1.6; g.strokeStyle = ring; g.stroke(); });
      if (o.names !== false && N.name) {
        if (o.nameInside) p.labelPx(N.name, N.x, N.y, { align: 'center', size: o.nameSize || 15, serif: true, weight: '700', color: (o.colors && o.colors[i]) || c.ink, alpha: o.alpha });
        else p.labelPx(N.name, N.x, N.y - N.r - 11, { align: 'center', size: o.nameSize || 14, serif: true, weight: '700', color: (o.colors && o.colors[i]) || c.ink, alpha: o.alpha });
      }
      if (x && o.values !== false) p.labelPx(f2(x[i]), N.x, N.y + (o.nameInside ? N.r + 12 : 0), { align: 'center', size: o.valueSize || 12.5, mono: true, color: c.ink, bg: !o.nameInside, alpha: o.alpha });
    });
  }

  /* ---------- 示意网络（LA.WEB）的版面：单位方框里的坐标 ---------- */
  const WEBPOS = [[0.15, 0.5], [0.36, 0.1], [0.48, 0.52], [0.86, 0.14], [0.88, 0.66], [0.56, 0.92]];
  /** 画 LA.WEB：box = { x, y, w, h }（像素）；o: { size(i) 半径, cur, hlEdge: [from, to], fill(i) 水位, pi, alpha } */
  function drawWeb(p, box, o = {}) {
    const c = C(), Wb = LA.WEB;
    const pos = WEBPOS.map(([u, v]) => [box.x + u * box.w, box.y + v * box.h]);
    const R = i => (o.size ? o.size(i) : 16);
    const has = (i, j) => Wb.links[j].includes(i);
    Wb.links.forEach((out, j) => out.forEach(i => {
      const hl = o.hlEdge && o.hlEdge[0] === j && o.hlEdge[1] === i;
      const cv = arcQ(pos[j], pos[i], R(j) + 2, R(i) + 3, has(j, i) ? 12 : 3);
      strokeCurve(p, cv, { color: hl ? c.violet : Theme.a('ink2', 0.55), width: hl ? 2.6 : 1.3, alpha: o.alpha });
    }));
    pos.forEach((q, i) => {
      const r = R(i);
      if (o.fill) tank(p, q[0], q[1], r, o.fill(i), { ring: o.cur === i ? c.gold : c.ink2, ringW: o.cur === i ? 3 : 1.4, pi: o.pi ? o.pi[i] : null });
      else p.px(g => {
        g.globalAlpha = (o.alpha != null ? o.alpha : 1) * p.ga;
        g.beginPath(); g.arc(q[0], q[1], r, 0, TAU);
        g.fillStyle = o.cur === i ? Theme.a('gold', 0.35) : Theme.a('ink2', 0.1); g.fill();
        g.lineWidth = o.cur === i ? 3 : 1.4; g.strokeStyle = o.cur === i ? c.gold : c.ink2; g.stroke();
      });
      if (o.nameBelow) p.labelPx(Wb.names[i], q[0], q[1] + r + 10, { align: 'center', size: o.nameSize || 12.5, weight: '600', color: c.ink, alpha: o.alpha });
      else p.labelPx(Wb.names[i], q[0], q[1], { align: 'center', size: o.nameSize || 12.5, weight: '600', color: c.ink, bg: !!o.fill, alpha: o.alpha });
    });
    return pos;
  }
  /** 一排柱子（像素）：vals 金色实心，pi 蓝色空心框；o: { vmax, labels, fmt, hl, gap } */
  function barsPx(p, box, vals, o = {}) {
    const c = C(), n = vals.length, vmax = o.vmax || Math.max(1e-9, ...vals, ...(o.pi || [0]));
    const gap = o.gap != null ? o.gap : Math.min(14, box.w / n * 0.28), bw = (box.w - gap * (n - 1)) / n;
    const base = box.y + box.h;
    p.px(g => { g.strokeStyle = Theme.a('ink2', 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(box.x - 4, base + 0.5); g.lineTo(box.x + box.w + 4, base + 0.5); g.stroke(); });
    for (let i = 0; i < n; i++) {
      const x0 = box.x + i * (bw + gap), h = box.h * U.clamp(vals[i] / vmax, 0, 1.05);
      p.px(g => {
        g.fillStyle = o.hl === i ? Theme.a('gold', 0.85) : Theme.a('gold', o.alphaFill || 0.6);
        g.fillRect(x0, base - h, bw, h);
        if (o.pi) {
          const hp = box.h * U.clamp(o.pi[i] / vmax, 0, 1.05);
          g.strokeStyle = c.blue; g.lineWidth = 2; g.strokeRect(x0 + 0.5, base - hp, bw - 1, hp);
        }
      });
      if (o.labels) p.labelPx(o.labels[i], x0 + bw / 2, base + 12, { align: 'center', size: o.labelSize || 11.5, color: c.ink2 });
      if (o.fmt) p.labelPx(o.fmt(vals[i]), x0 + bw / 2, base - h - 9, { align: 'center', size: 10.5, mono: true, color: c.gold });
    }
    return { bw, gap };
  }

  window.Markov6 = { rng, pick, tvd, lerpV, arcQ, loopC, curveAt, strokeCurve, tank, drawChain, drawWeb, barsPx, WEBPOS };

  /* ---------- 鸽尾式洗牌（数学家常用的模型：按二项分布切成两叠，按两叠剩下的张数比例落牌） ---------- */
  function riffle(deck, R) {
    const n = deck.length;
    let cut = 0; for (let i = 0; i < n; i++) if (R() < 0.5) cut++;
    const L = deck.slice(0, cut), Rt = deck.slice(cut), out = [];
    let a = 0, b = 0;
    while (a < L.length || b < Rt.length) {
      const la = L.length - a, lb = Rt.length - b;
      if (R() < la / (la + lb)) out.push(L[a++]); else out.push(Rt[b++]);
    }
    return out;
  }
  /** 上升段数：原来相邻的 c、c+1 两张，若 c+1 落到了 c 的前面，就多一段 */
  function risingSeq(deck) {
    const pos = []; deck.forEach((cd, i) => { pos[cd] = i; });
    let r = 1; for (let k = 1; k < deck.length; k++) if (pos[k] < pos[k - 1]) r++;
    return r;
  }
  /** 贝耶尔—迪亚科尼斯：n 张牌鸽尾洗 k 次后，离"完全随机"的总变差距离（BigInt 精确计算） */
  const tvCache = new Map();
  function riffleTV(n, k) {
    const key = n + ':' + k;
    if (tvCache.has(key)) return tvCache.get(key);
    let A = [1n];                                // 欧拉数：n 张牌里有 r 个上升段的排列数
    for (let m = 2; m <= n; m++) {
      const B = new Array(m).fill(0n);
      for (let r = 1; r <= m; r++) { const a1 = r <= m - 1 ? A[r - 1] : 0n, a0 = r >= 2 ? A[r - 2] : 0n; B[r - 1] = BigInt(r) * a1 + BigInt(m - r + 1) * a0; }
      A = B;
    }
    let fact = 1n; for (let i = 2n; i <= BigInt(n); i++) fact *= i;
    const two = 1n << BigInt(k * n), a = 1n << BigInt(k), N = BigInt(n);
    const binom = (x, y) => { if (y < 0n || y > x) return 0n; let r = 1n; for (let i = 0n; i < y; i++) r = r * (x - i) / (i + 1n); return r; };
    let sum = 0n;
    for (let r = 1; r <= n; r++) { let d = fact * binom(a + BigInt(n - r), N) - two; if (d < 0n) d = -d; sum += A[r - 1] * d; }
    const S = 10n ** 12n, v = Number(sum * S / (2n * two * fact)) / 1e12;
    tvCache.set(key, v);
    return v;
  }
  /** 3 张牌的 6×6 转移矩阵（第 j 列：从第 j 种排列洗一次，到各排列的概率） */
  function riffleMatrix3() {
    const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    const key = q => q.join('');
    const idx = new Map(perms.map((q, i) => [key(q), i]));
    const C3 = r => [0, 4, 1, 0][r] / 8;       // 一次洗牌得到有 r 个上升段的某个排列的概率 C(2+3−r, 3)/2³
    const M = perms.map(() => new Array(6).fill(0));
    perms.forEach((cur, j) => perms.forEach(t => { const nw = t.map(k => cur[k]); M[idx.get(key(nw))][j] += C3(risingSeq(t)); }));
    return { perms, M };
  }

  Book.chapter({
    id: "markov",
    title: "随机游走",
    subtitle: "马尔可夫链",
    blurb: "今天的状态只决定明天的概率；走得够久，分布就不再变。",
    question: "天气、棋盘上的棋子、网上乱点的人，每一步都是随机的。**为什么走得够久，它们待在各处的比例会稳定下来？**",
    outro: "转移矩阵作用在平稳分布上，得到的还是它自己：平稳分布是特征值 1 的特征向量。",
    scenes: [
      /* ================= 1 叙事：马尔可夫数字母 ================= */
      {
        id: 'onegin', kind: 'story', title: '马尔可夫数字母',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1913 年，俄国数学家马尔可夫（Andrey Markov）在彼得堡科学院报告了一项奇特的统计。他把普希金的诗体小说《叶甫盖尼·奥涅金》开头的 20 000 个俄文字母一个个抄下来，去掉空格和标点，只记每个字母是**元音**还是**辅音**。',
            '他数出：大约 43% 的字母是元音。这一章说的"概率"，就是这样的**比例**：随手指一个字母，它是元音的概率约是 0.43。',
            '如果字母之间互不相干，元音后面再跟元音的比例也该是 0.43 左右。马尔可夫数出来的却是：',
          ]);
          L.ul(text, ['元音后面跟元音：约 **0.128**（他数到 1104 次）；', '辅音后面跟元音：约 **0.663**。']);
          U.paras(text, [
            '下一个字母是什么，明显取决于这一个字母；而且几乎**只**取决于这一个，再往前的字母添不了多少新信息。这样一环扣一环的随机过程，后来就叫**马尔可夫链**。',
            '早在 1906 年前后，马尔可夫就从理论上研究过这种"链"。当时有人认为，"次数多了，比例会稳定下来"（大数定律）只对互不相干的事件成立。马尔可夫要说明：一环扣一环的事件，比例照样会稳定。',
            '右图用这两个数造一台"只看上一个字母"的机器：按"走一步"，它按上一个字母掷一次骰子，决定下一个是元音还是辅音。连走几千步，看元音的比例停在哪里。',
          ]);
          W.callout(text, { kind: 'note', title: '从字母到语言模型', text: '1948 年，香农（Claude Shannon）用同样的思路——只看前一两个字母、或前一个词——造出了读起来像英语的"假句子"。今天的语言模型看得远得多，但"下一个字取决于前面的字"这个想法，正是从这里开始的。' });

          const PV = [[0.128, 0.663], [0.872, 0.337]];     // 第 1 列：元音之后；第 2 列：辅音之后（行：元、辅）
          const PI = LA.stationary(PV);
          const LINE = 'Мой дядя самых честных правил';
          const VOW = 'аеёиоуыэюя';
          let cur = 1, n = 1, nv = 0, recent = [1], hist = [[1, 0]], auto = null, told = false;
          const F = W.figure(fig, { title: '只看上一个字母的机器', legend: [['green', '元音'], ['accent', '辅音'], ['gold', '元音的比例'], ['blue', '算出来的值']] });
          const p = new Plot(F.body, {
            height: 380, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H;
              /* 普希金的第一行：元音绿、辅音朱 */
              const fs = Math.min(19, Wd / 26);
              p.px(g => {
                g.font = '500 ' + fs + 'px ' + Plot.FONTS.SERIF;
                const tw = g.measureText(LINE).width;
                let xx = (Wd - tw) / 2;
                g.textBaseline = 'middle';
                for (const ch of LINE) {
                  const w = g.measureText(ch).width;
                  g.fillStyle = ch === ' ' ? c.ink : VOW.includes(ch.toLowerCase()) ? c.green : c.accent;
                  g.fillText(ch, xx, 20);
                  xx += w;
                }
              });
              p.labelPx('《奥涅金》第一行（元音标绿，辅音标朱）', Wd / 2, 42, { align: 'center', size: 11, color: c.muted });
              /* 两状态的链 */
              const r = Math.min(30, H * 0.075), yc = H * 0.245;
              const nodes = [{ x: Wd * 0.3, y: yc, r, name: '元', loop: Math.PI }, { x: Wd * 0.7, y: yc, r, name: '辅', loop: 0 }];
              drawChain(p, nodes, PV, { cur, labels: true, fmt: v => U.fmt(v, 3), colors: [c.green, c.accent], nameInside: true, nameSize: 17, bend: 20 });
              /* 最近生成的一串 */
              const K = Math.min(recent.length, Math.max(8, Math.floor((Wd - 30) / 21)));
              const bs = Math.min(19, (Wd - 30) / K - 2), y0 = H * 0.42;
              const x0 = (Wd - K * (bs + 2)) / 2;
              recent.slice(-K).forEach((s, i) => {
                const xx = x0 + i * (bs + 2);
                p.px(g => { g.fillStyle = Theme.a(s ? 'accent' : 'green', i === K - 1 ? 0.75 : 0.32); g.fillRect(xx, y0, bs, bs); });
                p.labelPx(s ? '辅' : '元', xx + bs / 2, y0 + bs / 2 + 0.5, { align: 'center', size: Math.max(9, bs * 0.6), color: c.ink });
              });
              /* 元音比例：横轴是步数（对数刻度） */
              const L0 = 44, R0 = Wd - 16, T0 = H * 0.55, B0 = H - 22;
              const lmax = Math.max(3, Math.log10(n) + 0.15);
              const X = m => L0 + (Math.log10(m) / lmax) * (R0 - L0);
              const Y = v => B0 - (v - 0.2) / 0.5 * (B0 - T0);
              p.px(g => {
                g.strokeStyle = Theme.a('ink2', 0.5); g.lineWidth = 1;
                g.beginPath(); g.moveTo(L0, T0); g.lineTo(L0, B0); g.lineTo(R0, B0); g.stroke();
              });
              [0.3, 0.4, 0.5, 0.6].forEach(v => {
                p.px(g => { g.strokeStyle = Theme.a('ink2', 0.12); g.beginPath(); g.moveTo(L0, Y(v)); g.lineTo(R0, Y(v)); g.stroke(); });
                p.labelPx(U.fmt(v, 1), L0 - 6, Y(v), { align: 'right', size: 10.5, num: true, color: c.muted });
              });
              for (let e = 0; e <= Math.floor(lmax); e++) p.labelPx(e ? '10' + '⁰¹²³⁴⁵⁶⁷'[e] : '1', X(Math.pow(10, e)), B0 + 11, { align: 'center', size: 10.5, num: true, color: c.muted });
              p.labelPx('步数', R0, B0 - 9, { align: 'right', size: 10.5, color: c.muted });
              p.px(g => { g.strokeStyle = c.blue; g.lineWidth = 1.6; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(L0, Y(PI[0])); g.lineTo(R0, Y(PI[0])); g.stroke(); g.setLineDash([]); });
              p.labelPx(f3(PI[0]), R0 - 2, Y(PI[0]) - 10, { align: 'right', size: 11.5, mono: true, color: c.blue, bg: true });
              p.px(g => {
                g.strokeStyle = c.gold; g.lineWidth = 2; g.beginPath();
                hist.forEach(([m, v], i) => { const xx = X(m), yy = Y(U.clamp(v, 0.2, 0.7)); if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy); });
                g.stroke();
              });
              const last = hist[hist.length - 1];
              p.dot(p.ix(X(last[0])), p.iy(Y(U.clamp(last[1], 0.2, 0.7))), { color: c.gold, r: 4 });
            },
          });
          const bStep = W.btn('走一步', () => { stopAuto(); go(1); }, { kind: 'primary', small: true, icon: 'step' });
          const play = W.playBtn(on => { if (!on) { stopAuto(); return; } auto = U.interval(() => go(n < 200 ? 1 : 7), 90); }, { small: true, label: '自动' });
          const bFast = W.btn('再走 1000 步', () => go(1000), { small: true });
          const bAgain = W.btn('重来', () => { stopAuto(); cur = 1; n = 1; nv = 0; recent = [1]; hist = [[1, 0]]; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(bStep, play, bFast, bAgain);
          F.setCaption('转移概率取马尔可夫的统计：元音之后 0.128 接元音，辅音之后 0.663 接元音。');
          const ro = W.readouts(fig);
          const rN = W.readout('已经走了', { parent: ro });
          const rV = W.readout('元音的比例', { parent: ro, color: 'gold' });
          const rP = W.readout('算出来的值', { parent: ro, color: 'blue', value: f3(PI[0]) });
          function stopAuto() { if (auto) { clearInterval(auto); auto = null; } play.playing = false; }
          function go(k) {
            for (let s = 0; s < k; s++) {
              cur = Math.random() < PV[0][cur] ? 0 : 1;
              n++; if (cur === 0) nv++;
              recent.push(cur); if (recent.length > 60) recent.shift();
              const every = n <= 400 ? 1 : Math.ceil(n / 400);
              if (n % every === 0) hist.push([n, nv / n]);
            }
            if (hist[hist.length - 1][0] !== n) hist.push([n, nv / n]);
            upd();
          }
          function upd() {
            rN.set(n.toLocaleString('en-US') + ' 个字母');
            rV.set(f3(nv / n));
            p.request();
            if (n >= 2000 && !told) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '停在 0.43 附近', text: '机器只知道"这一个字母之后，下一个是元音的比例"，走得久了，元音却总占 $' + f3(PI[0]) + '$ 左右——和普希金原文里的约 43% 几乎一样。这个数是怎么**算**出来的？这一章就来回答。' }));
            }
          }
          rP.set(f3(PI[0]));
          upd();
        },
      },

      /* ================= 2 讲解：晴天与雨天 ================= */
      {
        id: 'weather', kind: 'lesson', title: '晴天与雨天',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '马尔可夫链只规定了"从这一步到下一步"的概率。可我们想知道的往往是：**一个星期以后、一年以后**，处在各个状态的比例是多少？每一步都会分岔，分岔再分岔……要一条条路去数吗？不用：把各状态的概率排成一列，走一步就是乘一次矩阵。' });
          U.paras(text, [
            '一个最简单的例子（概率是示意的）：如果今天晴，明天晴的概率是 0.8、下雨 0.2；如果今天下雨，明天转晴 0.4、仍下雨 0.6。',
            '"概率 0.8"可以这样想：设想有很多个一模一样的"晴天"，其中大约 80% 的第二天也是晴天。',
            '把它们排成矩阵，**第 $j$ 列是从第 $j$ 个状态出发、去各处的概率**：',
            '$$P=\\begin{bmatrix}\\ci{0.8}&\\cj{0.4}\\\\\\ci{0.2}&\\cj{0.6}\\end{bmatrix}\\quad\\begin{matrix}\\leftarrow\\text{明天晴}\\\\\\leftarrow\\text{明天雨}\\end{matrix}$$',
            '{i|第一列}是"今天晴"出发，{j|第二列}是"今天雨"出发。每一列加起来都是 1：从一个状态出发，明天总得落在某个状态。',
            '设今天晴的概率是 $\\cx{a}$、下雨是 $\\cx{b}$（$a+b=1$）。明天的晴天从哪来？要么今天晴、明天接着晴（$0.8\\cx a$），要么今天下雨、明天转晴（$0.4\\cx b$）：',
            '$$\\cb{\\text{明天晴}}=0.8\\,\\cx a+0.4\\,\\cx b,\\qquad \\cb{\\text{明天雨}}=0.2\\,\\cx a+0.6\\,\\cx b$$',
            '这正是矩阵乘向量（卷一第三章）：用今天的两个概率，把 $P$ 的两列组合起来。',
          ]);
          W.keybox(text, { title: '一步 = 乘一次转移矩阵', tex: '\\cb{\\vec x_{k+1}}=P\\,\\cx{\\vec x_k},\\qquad \\cx{\\vec x_k}=P^k\\vec x_0', note: '$\\vec x_k$ 是第 $k$ 天的**分布**：各状态的概率排成一列，加起来是 1。$P$ 的每个数都不小于 0、每列和为 1，所以乘出来的仍是一个分布。' });
          U.paras(text, [
            '右图：选一个起点，按"过一天"。水箱里的水位是此刻的概率，箭头上的金色水滴是一天里"流过去"的概率——箭头越粗，流过去的越多。',
            '换几个起点试试，看下面的曲线最后停在哪里。',
          ]);

          const P = [[0.8, 0.4], [0.2, 0.6]];
          const PI = LA.stationary(P);
          let x0 = [1, 0], xs = [[1, 0]], ghosts = [], anim = 1, told = false, tw = null;
          const F = W.figure(fig, { title: '分布一天天地变（示意）', legend: [['gold', '此刻的概率'], ['green', '从晴出发'], ['accent', '从雨出发']] });
          const p = new Plot(F.body, {
            height: 360, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, k = xs.length - 1;
              const prev = xs[Math.max(0, k - 1)], now = xs[k];
              const show = anim < 1 && k > 0 ? lerpV(prev, now, U.smooth(anim)) : now;
              const r = Math.min(36, H * 0.095), yc = H * 0.26;
              const nodes = [{ x: Wd * 0.3, y: yc, r, name: '晴', loop: Math.PI }, { x: Wd * 0.7, y: yc, r, name: '雨', loop: 0 }];
              drawChain(p, nodes, P, { x: anim < 1 && k > 0 ? prev : now, flow: anim < 1 && k > 0 ? anim : null, widthBy: true, colors: [c.green, c.accent], bend: 22, labels: true, names: false, values: false });
              // 水位按动画插值重画一遍（水箱在最上层）
              nodes.forEach((N, i) => tank(p, N.x, N.y, N.r, show[i], { ring: i ? c.accent : c.green, ringW: 2 }));
              nodes.forEach((N, i) => { p.labelPx(N.name, N.x, N.y - N.r - 12, { align: 'center', size: 15, serif: true, weight: '700', color: i ? c.accent : c.green }); p.labelPx(f2(show[i]), N.x, N.y, { align: 'center', size: 13, mono: true, color: c.ink, bg: true }); });
              /* 下面：P(晴) 一天天的曲线 */
              const L0 = 42, R0 = Wd - 16, T0 = H * 0.53, B0 = H - 24;
              const days = Math.max(10, k, ...ghosts.map(g => g.xs.length - 1));
              const X = d => L0 + d / days * (R0 - L0), Y = v => B0 - v * (B0 - T0);
              p.px(g => { g.strokeStyle = Theme.a('ink2', 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(L0, T0 - 4); g.lineTo(L0, B0); g.lineTo(R0, B0); g.stroke(); });
              [0, 0.5, 1].forEach(v => p.labelPx(U.fmt(v, 1), L0 - 6, Y(v), { align: 'right', size: 10.5, num: true, color: c.muted }));
              for (let d = 0; d <= days; d += days > 20 ? 5 : 2) p.labelPx(String(d), X(d), B0 + 11, { align: 'center', size: 10.5, num: true, color: c.muted });
              p.labelPx('P(晴)', L0 + 6, T0 - 2, { size: 11, color: c.muted });
              p.labelPx('第几天', R0, B0 - 9, { align: 'right', size: 10.5, color: c.muted });
              if (k >= 4 || ghosts.length) {
                p.px(g => { g.strokeStyle = c.blue; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(L0, Y(PI[0])); g.lineTo(R0, Y(PI[0])); g.stroke(); g.setLineDash([]); });
                p.labelPx('停在这里？', R0 - 2, Y(PI[0]) - 10, { align: 'right', size: 11, color: c.blue, bg: true });
              }
              const path = (arr, col, al) => {
                p.px(g => { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); arr.forEach((v, d) => { if (d) g.lineTo(X(d), Y(v[0])); else g.moveTo(X(d), Y(v[0])); }); g.stroke(); });
                arr.forEach((v, d) => p.dot(p.ix(X(d)), p.iy(Y(v[0])), { color: col, r: 3, ring: 0, alpha: al, glow: false }));
              };
              const colOf = s => (s[0] > 0.99 ? c.green : s[0] < 0.01 ? c.accent : c.gold);
              ghosts.forEach(gh => path(gh.xs, colOf(gh.xs[0]), 0.35));
              path(xs.slice(0, anim < 1 ? k : k + 1), colOf(xs[0]), 1);
              if (anim < 1 && k > 0) p.dot(p.ix(X(k - 1 + anim)), p.iy(Y(show[0])), { color: c.gold, r: 4.5 });
            },
          });
          const seg = W.seg([{ label: '今天晴', value: 'sun' }, { label: '今天雨', value: 'rain' }, { label: '各一半', value: 'half' }], {
            value: 'sun', onChange: v => {
              if (xs.length > 1) { ghosts.push({ xs: xs.slice() }); if (ghosts.length > 3) ghosts.shift(); }
              x0 = v === 'sun' ? [1, 0] : v === 'rain' ? [0, 1] : [0.5, 0.5]; xs = [x0.slice()]; anim = 1; upd();
            },
          });
          const b1 = W.btn('过一天', () => step(1), { kind: 'primary', small: true, icon: 'step' });
          const b10 = W.btn('过十天', () => step(10), { small: true });
          F.controls.append(seg, b1, b10);
          const sp = strip();
          F.body.appendChild(sp);
          const ro = W.readouts(fig);
          const rK = W.readout('第几天', { parent: ro });
          const rS = W.readout('P(晴)', { parent: ro, color: 'gold' });
          const rR = W.readout('P(雨)', { parent: ro, color: 'gold' });
          function step(m) {
            for (let s = 0; s < m; s++) xs.push(LA.mv(P, xs[xs.length - 1]));
            if (xs.length > 41) xs = xs.slice(xs.length - 41);
            ctx.award('b6-chain');
            if (m === 1) {
              anim = 0;
              if (tw) tw.stop();
              tw = U.tween(700, t => { anim = t; p.request(); }, () => { anim = 1; p.request(); }, t => t);
            } else anim = 1;
            upd();
          }
          function upd() {
            const k = xs.length - 1, a = xs[Math.max(0, k - 1)], b = xs[k];
            rK.set(String(k));
            rS.set(f3(b[0])); rR.set(f3(b[1]));
            sp.innerHTML = U.tex(k === 0 ? '\\cx{\\vec x_0}=' + LA.texVec(b, '', { dec: 3 })
              : '\\cb{\\vec x_{' + k + '}}=\\begin{bmatrix}\\ci{0.8}&\\cj{0.4}\\\\\\ci{0.2}&\\cj{0.6}\\end{bmatrix}' + LA.texVec(a, '\\cx', { dec: 3 }) + '=' + LA.texVec(b, '\\cb', { dec: 3 }), false);
            p.request();
            if (!told && k >= 6) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '停住了', text: '几天以后，晴的概率停在 $0.667\\approx\\tfrac23$ 附近，再按也不动了——换个起点也一样。今天的天气只管得了几天：从晴出发和从雨出发的两条曲线，差距每过一天乘一次 $0.4$。这个停住的分布、这个 $0.4$，下一幕揭晓。' }));
            }
          }
          upd();
        },
      },

      /* ================= 3 讲解：不再变的分布 ================= */
      {
        id: 'stationary', kind: 'lesson', title: '不再变的分布',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S2 = L.split(body);
          W.why(text, { text: '上一幕里，分布一天天变，最后不再变了。**停下来的那个分布是什么？能不能不一天天地算，直接把它求出来？**' });
          U.paras(text, ['"不再变"的意思是：再乘一次 $P$，得到的还是它自己。']);
          W.keybox(text, { title: '平稳分布', tex: 'P\\ck{\\vec\\pi}=\\ck{\\vec\\pi},\\qquad \\ck{\\pi_1}+\\ck{\\pi_2}+\\cdots=1', note: '$\\vec\\pi$ 是 $P$ 的**特征向量**，特征值是 **1**（第二章）。第三章证明过：每列和为 1 的矩阵一定有特征值 1——所以总能解出来。' });
          U.paras(text, [
            '晴雨的例子：$(P-I)\\ck{\\vec\\pi}=\\vec 0$ 的第一行是 $-0.2\\,\\pi_1+0.4\\,\\pi_2=0$，所以 $\\pi_1=2\\pi_2$；再用 $\\pi_1+\\pi_2=1$ 定下倍数：$\\ck{\\vec\\pi}=(\\tfrac23,\\tfrac13)$。正是上一幕停住的地方。',
            '一般地，从 1 走到 2 的概率是 $p$、从 2 走到 1 的是 $q$，同样的算法给出 $\\ck{\\vec\\pi}=\\big(\\tfrac{q}{p+q},\\tfrac{p}{p+q}\\big)$。马尔可夫的字母链 $p=0.872$、$q=0.663$：元音占 $\\tfrac{0.663}{1.535}\\approx0.432$——第一幕那台机器停住的数。',
            '右图换个看法。所有分布 $(a,b)$ 都在线段 $a+b=1$ 上；{k|蓝线}是特征值 1 的特征方向，它和线段的交点就是 $\\ck{\\vec\\pi}$。拖动滑块改转移概率，拖动{x|金点}换起点，按"乘一次 $P$"。',
            '为什么一定走过去？$P$ 把整条线段压进它两列之间的那一段（紫色），一次比一次短。偏差 $\\cx{\\vec x_k}-\\ck{\\vec\\pi}$ 只能沿着线段的方向 $(1,-1)$——那是另一个特征方向，特征值 $\\ck{\\lambda_2}=1-p-q$。每乘一次 $P$，偏差就乘一次 $\\lambda_2$。',
          ]);
          W.callout(text, { kind: 'think', title: '与起点无关', text: '只要 $|\\lambda_2|<1$，偏差迟早消失：不管从哪里出发，最后都停在同一个 $\\ck{\\vec\\pi}$。这就是第五章说的"最大的特征值说了算"——这里最大的特征值恰好是 1，所以分布既不变大也不变小，只是**转向** $\\vec\\pi$。把 $p+q$ 调到大于 1 试试：$\\lambda_2<0$，分布在 $\\vec\\pi$ 两边来回跳着靠近。' });
          U.paras(S2.text, [
            '**回到终极问题。** 想象一个人在网上乱点：在每个网页上，从它的链接里随便挑一个点进去。这也是一条马尔可夫链——状态是网页，转移矩阵正是序章里的 $M$：第 $j$ 列把 1 平分给网页 $j$ 链接到的那几页。',
            '乱点很久以后，他停在各个网页的比例是多少？就是 $M$ 的平稳分布：$M\\ck{\\vec\\pi}=\\ck{\\vec\\pi}$。这正是序章里那个循环定义——"每页的分数 = 链接它的网页投给它的票之和"——的解。',
          ]);
          W.callout(S2.text, { kind: 'key', title: '排名的意思', text: '**排名 = 网上乱点的人，长期停在各页的比例。** 它是转移矩阵特征值 1 的特征向量。' });
          U.paras(S2.text, ['右图让一个"乱点的人"真的去点。金色柱是他到过各页的次数比例，蓝框是解 $(M-I)\\vec\\pi=\\vec0$ 算出来的平稳分布。']);

          /* ---------- 图一：线段上的分布 ---------- */
          let pp = 0.2, qq = 0.4, xs = [[1, 0]], awarded = false;
          const Pm = () => [[1 - pp, qq], [pp, 1 - qq]];
          const piOf = () => [qq / (pp + qq), pp / (pp + qq)];
          const F1 = W.figure(fig, { title: '所有的分布排在一条线段上', legend: [['gold', '$\\vec x_k$'], ['violet', '$P\\vec x_k$'], ['blue', '$\\vec\\pi$ 与特征方向']] });
          const offArc = (a, b, h) => {      // 线段上两点之间的一道弧（往右上方鼓出）
            const pts = [];
            for (let i = 0; i <= 20; i++) { const t = i / 20, s = Math.sin(Math.PI * t) * h; pts.push([a[0] + (b[0] - a[0]) * t + s * 0.7071, a[1] + (b[1] - a[1]) * t + s * 0.7071]); }
            return pts;
          };
          const p1 = new Plot(F1.body, {
            xmin: -0.12, xmax: 1.22, ymin: -0.12, ymax: 1.12, equal: true, height: 340, grid: false, xlabel: 'a', ylabel: 'b',
            draw(p) {
              const c = C(), P = Pm(), pi = piOf(), k = xs.length - 1, x = xs[k], y = LA.mv(P, x);
              p.line(0, 0, pi[1] / pi[0], { color: c.blue, width: 1.6, alpha: 0.75 });
              p.seg(1, 0, 0, 1, { color: c.ink2, width: 2.4, glow: false });
              p.label('a + b = 1', 0.1, 0.9, { dx: 10, size: 12, color: c.ink2, bg: true });
              const e1 = [P[0][0], P[1][0]], e2 = [P[0][1], P[1][1]];
              p.seg(e1[0], e1[1], e2[0], e2[1], { color: c.violet, width: 6, alpha: 0.45, glow: false });
              p.dot(e1[0], e1[1], { color: c.green, r: 4.5 });
              p.dot(e2[0], e2[1], { color: c.accent, r: 4.5 });
              p.label('第 1 列', e1[0], e1[1], { dx: 8, dy: 12, size: 11, color: c.green, bg: true });
              p.label('第 2 列', e2[0], e2[1], { dx: 8, dy: 12, size: 11, color: c.accent, bg: true });
              for (let i = 0; i < k; i++) p.path(offArc(xs[i], xs[i + 1], 0.06 + 0.25 * tvd(xs[i], xs[i + 1])), { color: c.gold, width: 1.3, alpha: 0.35 + 0.5 * (i + 1) / k, glow: false });
              xs.forEach((q, i) => { if (i < k) p.dot(q[0], q[1], { color: c.gold, r: 3, ring: 0, alpha: 0.3 + 0.5 * (i + 1) / Math.max(1, k), glow: false }); });
              p.path(offArc(x, y, 0.06 + 0.25 * tvd(x, y)), { color: c.violet, width: 1.4, dash: [4, 4], glow: false });
              p.hole(y[0], y[1], { color: c.violet, r: 5 });
              p.dot(pi[0], pi[1], { color: c.blue, r: 6 });
              p.label('π', pi[0], pi[1], { dx: -12, dy: -12, size: 16, math: true, color: c.blue, bg: true, align: 'right' });
            },
          });
          p1.handle({ get: () => xs[xs.length - 1], set: (x, y) => { const a = U.clamp((x - y + 1) / 2, 0, 1); xs = [[a, 1 - a]]; upd1(); }, color: 'gold' });
          const sP = W.slider({ label: '1→2 的概率 $p$', min: 0.05, max: 0.95, step: 0.05, value: pp, onInput: v => { pp = v; xs = [xs[0]]; upd1(); } });
          const sQ = W.slider({ label: '2→1 的概率 $q$', min: 0.05, max: 0.95, step: 0.05, value: qq, onInput: v => { qq = v; xs = [xs[0]]; upd1(); } });
          const bMul = W.btn('乘一次 $P$', () => { xs.push(LA.mv(Pm(), xs[xs.length - 1])); if (xs.length > 40) xs.shift(); upd1(); }, { kind: 'primary', small: true, icon: 'step' });
          F1.controls.append(sP, sQ, bMul);
          const ro1 = W.readouts(fig);
          const rPi = W.readout('$\\vec\\pi$', { parent: ro1, color: 'blue' });
          const rL = W.readout('$\\lambda_2=1-p-q$', { parent: ro1, color: 'blue' });
          const rD = W.readout('离 $\\vec\\pi$ 还差', { parent: ro1 });
          const rK = W.readout('乘了几次', { parent: ro1 });
          function upd1() {
            const pi = piOf(), x = xs[xs.length - 1], d = tvd(x, pi), k = xs.length - 1;
            rPi.set('(' + f3(pi[0]) + ', ' + f3(pi[1]) + ')');
            rL.set(U.fmt(1 - pp - qq, 2));
            rD.set(U.fmt(d, 4));
            rK.set(String(k));
            F1.setCaption(k === 0 ? '金点是起点。按"乘一次 $P$"，紫圈是它的下一步。' : (1 - pp - qq) < 0 ? '$\\lambda_2<0$：每一步跳到 $\\vec\\pi$ 的另一边，同时靠近。' : '每一步，离 $\\vec\\pi$ 的距离乘 $\\lambda_2=' + U.fmt(1 - pp - qq, 2) + '$。');
            p1.request();
            if (!awarded && k >= 2 && d < 0.01) {
              awarded = true;
              ctx.award('b6-stat');
              more(ctx, text, W.callout(null, { kind: 'good', title: '走到了', text: '再乘也几乎不动了：$P\\vec\\pi=\\vec\\pi$。拖动金点换一个起点再走一遍——终点还是同一个 $\\vec\\pi$，它只由 $P$ 决定。' }));
            }
          }
          upd1();

          /* ---------- 图二：网上乱点的人 ---------- */
          const Wb = LA.WEB, PIW = LA.stationary(Wb.M);
          let page = 0, visits = new Array(Wb.n).fill(0), clicks = 0, lastEdge = null, auto = null, told2 = false;
          visits[0] = 1;
          const F2 = W.figure(S2.fig, { title: '网上乱点的人', legend: [['gold', '到过各页的比例'], ['blue', '平稳分布'], ['violet', '刚点的链接']] });
          const p2 = new Plot(F2.body, {
            height: 380, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const Wd = p.W, H = p.H, tot = clicks + 1;
              const freq = visits.map(v => v / tot);
              const pad = Math.min(46, Wd * 0.08);
              drawWeb(p, { x: pad, y: 26, w: Wd - 2 * pad, h: H * 0.5 }, { cur: page, hlEdge: lastEdge, size: i => 13 + 30 * Math.sqrt(freq[i]) * Math.min(1, Wd / 520) });
              barsPx(p, { x: 30, y: H * 0.7, w: Wd - 60, h: H * 0.22 - 14 }, freq, { pi: PIW, labels: Wb.names, vmax: 0.5, hl: page });
            },
          });
          const one = () => { const out = Wb.links[page], nx = out[Math.floor(Math.random() * out.length)]; lastEdge = [page, nx]; page = nx; visits[page]++; clicks++; };
          const bOne = W.btn('点一次', () => { one(); upd2(); }, { kind: 'primary', small: true, icon: 'step' });
          const b100 = W.btn('点 100 次', () => { for (let i = 0; i < 100; i++) one(); upd2(); }, { small: true });
          const play = W.playBtn(on => { if (!on) { if (auto) { clearInterval(auto); auto = null; } return; } auto = U.interval(() => { for (let i = 0; i < (clicks < 60 ? 1 : 25); i++) one(); upd2(); }, 120); }, { small: true, label: '自动' });
          const bAgain = W.btn('重来', () => { page = 0; visits = new Array(Wb.n).fill(0); visits[0] = 1; clicks = 0; lastEdge = null; upd2(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F2.controls.append(bOne, b100, play, bAgain);
          const ro2 = W.readouts(S2.fig);
          const rC = W.readout('点了', { parent: ro2 });
          const rH = W.readout('停在首页的比例', { parent: ro2, color: 'gold' });
          const rB = W.readout('停在百科的比例', { parent: ro2, color: 'gold' });
          const rT = W.readout('平稳分布：首页', { parent: ro2, color: 'blue', value: f3(PIW[0]) });
          function upd2() {
            const tot = clicks + 1;
            rC.set(clicks.toLocaleString('en-US') + ' 次');
            rH.set(f3(visits[0] / tot)); rB.set(f3(visits[2] / tot));
            F2.setCaption(lastEdge ? '刚才从' + Wb.names[lastEdge[0]] + '点到' + Wb.names[lastEdge[1]] + '。节点越大，到过的次数越多。' : '他从首页出发。每一步在当前网页的链接里随便挑一个。');
            p2.request();
            if (clicks >= 3000 && !told2) {
              told2 = true;
              ctx.award('b6-stat');
              const ord = PIW.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).map(([v, i]) => Wb.names[i] + ' ' + f3(v)).join('、');
              more(ctx, S2.text, W.callout(null, { kind: 'good', title: '金柱贴近了蓝框', text: '平稳分布：' + ord + '。乱点的人最常停在**首页**——可入链最多的是百科（4 条）：百科把它的全部票数都投给了首页。（这是"只跟着链接走"的版本；佩奇与布林又加上"15% 的时候随便跳到任何网页"，数字略有变化，见第七、八章。）' }));
            }
          }
          upd2();
        },
      },

      /* ================= 4 应用：大富翁 ================= */
      {
        id: 'monopoly', kind: 'world', tag: '桌游', title: '大富翁的监狱',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '"大富翁"（Monopoly）的棋盘一圈 40 格。每回合掷两颗骰子，按点数之和往前走；走到"入狱"那一格，就直接被送进监狱。哪些格子最常被停在上面？买地的时候，这可是要紧的问题。',
            '1972 年，阿什（Robert Ash）和毕晓普（Richard Bishop）把这个游戏当作马尔可夫链来算：状态是棋子所在的格子，转移概率由两颗骰子的点数和决定。',
            '右图是一个简化的版本（示意）：只保留掷骰子和"入狱"格，不算机会卡、命运卡，也不算掷出对子再掷、在监狱里等几回合这些规则。',
            '拖动滑块，看从"起点"出发 $k$ 回合以后，棋子停在各格的概率（金）；蓝色是平稳分布。',
            '一开始，概率挤在前面几格——两颗骰子最常掷出 7。几十回合以后，分布摊平了，只有**监狱**高出一截，约是平均一格的两倍；监狱后面隔几格的地方也略高一些，因为从监狱出发的棋子特别多。',
            '切到"没有入狱格"：平稳分布变成每格一样，都是 $\\tfrac1{40}$。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '转移矩阵是 $40\\times40$ 的，每一列是"从这一格出发掷一次骰子，落到各格的概率"——只有 11 个不为 0 的数（点数和 2 到 12），加起来是 1。长期停留的比例就是平稳分布 $P\\vec\\pi=\\vec\\pi$。阿什与毕晓普把监狱、卡片的规则都算进去，结论也是：最常停留的是监狱。' });

          const NS = 40, JAIL = 10, GTJ = 30, KMAX = 60;
          const build = withJail => {
            const P = Array.from({ length: NS }, () => new Array(NS).fill(0));
            for (let j = 0; j < NS; j++) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
              let i = (j + a + b) % NS; if (withJail && i === GTJ) i = JAIL;
              P[i][j] += 1 / 36;
            }
            return P;
          };
          let mode = 'jail', k = 3, tok = 0, dice = null, P = null, PI = null, XS = null, rolls = 0, inJail = 0;
          function rebuild() {
            P = build(mode === 'jail'); PI = LA.stationary(P);
            XS = [new Array(NS).fill(0)]; XS[0][0] = 1;
            for (let s = 1; s <= KMAX; s++) XS.push(LA.mv(P, XS[s - 1]));
          }
          rebuild();
          const cellOf = i => (i <= 10 ? [10 - i, 10] : i <= 20 ? [0, 10 - (i - 10)] : i <= 30 ? [i - 20, 0] : [10, i - 30]);
          const F = W.figure(fig, { title: '简化的大富翁棋盘（示意）', legend: [['gold', '$k$ 回合后的概率'], ['blue', '平稳分布'], ['violet', '一枚棋子']] });
          const p = new Plot(F.body, {
            height: 400, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, x = XS[k];
              const s = Math.min(Wd, H) - 12, cs = s / 11, ox = (Wd - s) / 2, oy = (H - s) / 2;
              const vmax = 0.12;
              for (let i = 0; i < NS; i++) {
                const [col, row] = cellOf(i), X0 = ox + col * cs, Y0 = oy + row * cs;
                const heat = U.clamp(x[i] / 0.06, 0, 1);
                p.px(g => {
                  g.fillStyle = Theme.a('gold', 0.06 + 0.75 * heat); g.fillRect(X0 + 1, Y0 + 1, cs - 2, cs - 2);
                  g.strokeStyle = Theme.a('ink2', 0.35); g.lineWidth = 1; g.strokeRect(X0 + 0.5, Y0 + 0.5, cs - 1, cs - 1);
                });
                const lab = i === 0 ? '起点' : i === JAIL ? '监狱' : i === GTJ ? (mode === 'jail' ? '入狱' : '') : i === 20 ? '停车' : '';
                if (lab) p.labelPx(lab, X0 + cs / 2, Y0 + cs / 2, { align: 'center', size: Math.min(12, cs * 0.32), weight: '700', color: i === JAIL ? c.ink : c.ink2 });
              }
              if (mode === 'jail') {
                [GTJ, JAIL].forEach(i => { const q = cellOf(i); p.px(g => { g.strokeStyle = c.accent; g.lineWidth = 2; g.setLineDash(i === GTJ ? [4, 3] : []); g.strokeRect(ox + q[0] * cs + 2, oy + q[1] * cs + 2, cs - 4, cs - 4); g.setLineDash([]); }); });
                const q = cellOf(GTJ);
                p.labelPx('→ 监狱', ox + (q[0] + 0.5) * cs, oy + (q[1] + 1) * cs + 9, { align: 'center', size: Math.min(11, cs * 0.3), color: c.accent, bg: true });
              }
              const tc = cellOf(tok);
              p.dot(p.ix(ox + (tc[0] + 0.5) * cs), p.iy(oy + (tc[1] + 0.72) * cs), { color: c.violet, r: Math.max(4, cs * 0.16) });
              /* 中间：40 格排成一排的柱状图 */
              const bx = ox + cs * 1.35, by = oy + cs * 1.6, bw = s - cs * 2.7, bh = s - cs * 3.6;
              const w1 = bw / NS;
              p.px(g => { g.strokeStyle = Theme.a('ink2', 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by + bh + 0.5); g.lineTo(bx + bw, by + bh + 0.5); g.stroke(); });
              const avgY = by + bh - bh * (1 / NS) / vmax;
              p.px(g => { g.strokeStyle = Theme.a('ink2', 0.4); g.setLineDash([3, 4]); g.beginPath(); g.moveTo(bx, avgY); g.lineTo(bx + bw, avgY); g.stroke(); g.setLineDash([]); });
              p.labelPx('平均 1/40', bx + bw, avgY - 8, { align: 'right', size: 10, color: c.muted });
              for (let i = 0; i < NS; i++) {
                const h = bh * U.clamp(x[i] / vmax, 0, 1), hp = bh * U.clamp(PI[i] / vmax, 0, 1), X0 = bx + i * w1;
                p.px(g => {
                  g.fillStyle = Theme.a('gold', i === JAIL ? 0.9 : 0.6); g.fillRect(X0 + 0.5, by + bh - h, w1 - 1, h);
                  g.strokeStyle = c.blue; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X0 + 0.5, by + bh - hp); g.lineTo(X0 + w1 - 0.5, by + bh - hp); g.stroke();
                });
              }
              [0, 10, 20, 30].forEach(i => p.labelPx(String(i), bx + (i + 0.5) * w1, by + bh + 10, { align: 'center', size: 10, num: true, color: c.muted }));
              p.labelPx('第 ' + k + ' 回合', bx, by - 12, { size: 12, color: c.gold, weight: '600' });
              p.labelPx('监狱', bx + (JAIL + 0.5) * w1, by + bh - bh * Math.min(1, Math.max(x[JAIL], PI[JAIL]) / vmax) - 9, { align: 'center', size: 10.5, color: c.ink, bg: true });
            },
          });
          const sk = W.slider({ label: '回合 $k$', min: 0, max: KMAX, step: 1, value: k, decimals: 0, color: 'gold', onInput: v => { k = Math.round(v); upd(); } });
          const seg = W.seg([{ label: '有入狱格', value: 'jail' }, { label: '没有入狱格', value: 'none' }], { value: mode, onChange: v => { mode = v; rebuild(); upd(); } });
          const bRoll = W.btn('掷骰子', () => {
            const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
            tok = (tok + a + b) % NS; let jailed = false;
            if (mode === 'jail' && tok === GTJ) { tok = JAIL; jailed = true; }
            dice = [a, b, jailed]; rolls++; if (tok === JAIL) inJail++;
            upd();
          }, { small: true, icon: 'step' });
          F.controls.append(sk, seg, bRoll);
          const ro = W.readouts(fig);
          const rJ = W.readout('$k$ 回合后在监狱', { parent: ro, color: 'gold' });
          const rPJ = W.readout('长期：监狱', { parent: ro, color: 'blue' });
          const rA = W.readout('平均一格', { parent: ro, value: '0.025' });
          const rTop = W.readout('长期最常停的格', { parent: ro, color: 'blue' });
          function upd() {
            rJ.set(f3(XS[k][JAIL]));
            rPJ.set(f3(PI[JAIL]));
            const top = PI.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
            rTop.set(mode === 'jail' ? (top[0][1] === JAIL ? '监狱' : '第 ' + top[0][1] + ' 格') : '一样多');
            F.setCaption(dice ? '紫色棋子掷出 ' + dice[0] + ' + ' + dice[1] + ' = ' + (dice[0] + dice[1]) + (dice[2] ? '，走到"入狱"，进了监狱！' : '，走到第 ' + tok + ' 格。') + '（掷了 ' + rolls + ' 次，停在监狱 ' + inJail + ' 次）'
              : '格子越亮，$k$ 回合后停在那里的概率越大。按"掷骰子"让一枚棋子走一走。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 应用：CpG 岛 ================= */
      {
        id: 'cpg', kind: 'world', tag: '遗传学', title: 'DNA 里的 CpG 岛',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            'DNA 是由 A、C、G、T 四种碱基连成的长串。在人和其他脊椎动物的基因组里，"C 后面紧跟 G"（记作 CpG）比随便排列时少得多：这样的 C 常被加上一个甲基，日积月累，容易突变成 T。',
            '可是在许多基因的开头附近，有几百到上千个碱基的一段，CpG 并不少——这叫 **CpG 岛**，是找基因的路标。1987 年，加德纳—加登（Gardiner-Garden）与弗罗默（Frommer）给出了识别它的标准。',
            '另一种找法用两条马尔可夫链：一条描述"岛内"、一条描述"岛外"，各有一个 $4\\times4$ 的转移矩阵（下一个碱基只看上一个）。两条链最大的区别在"从 C 出发"那一列（示意数字）：',
          ]);
          const PLUS = { A: [0.18, 0.27, 0.43, 0.12], C: [0.17, 0.37, 0.27, 0.19], G: [0.16, 0.34, 0.38, 0.12], T: [0.08, 0.36, 0.38, 0.18] };
          const MINUS = { A: [0.30, 0.21, 0.28, 0.21], C: [0.32, 0.30, 0.08, 0.30], G: [0.25, 0.25, 0.30, 0.20], T: [0.18, 0.24, 0.29, 0.29] };
          const B = 'ACGT';
          const toM = T => B.split('').map((_, i) => B.split('').map(f => T[f][i]));       // 按列：第 j 列从 B[j] 出发
          const MP = toM(PLUS), MM = toM(MINUS);
          U.paras(text, [
            '$$\\text{C 之后：}\\ \\underbrace{\\begin{bmatrix}0.17\\\\0.37\\\\\\cx{0.27}\\\\0.19\\end{bmatrix}}_{\\text{岛内}}\\quad\\underbrace{\\begin{bmatrix}0.32\\\\0.30\\\\\\cx{0.08}\\\\0.30\\end{bmatrix}}_{\\text{岛外}}\\quad\\begin{matrix}\\leftarrow\\text{A}\\\\\\leftarrow\\text{C}\\\\\\leftarrow\\text{G}\\\\\\leftarrow\\text{T}\\end{matrix}$$',
            '一段序列在一条链下的概率，是一串转移概率连乘。比一比两条链谁更"像"这段序列：把每一步的 $\\log_2\\dfrac{\\text{岛内链的转移概率}}{\\text{岛外链的转移概率}}$ 加起来——C 后面跟 G 加 1.75 分，C 后面跟 A 扣近 1 分……总分为正，这段更像岛。',
            '右图在一条示意的序列上滑动一个窗口打分（每个碱基平均几分）。拖动金色的窗口，或者换一条序列。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '每条链就是一个转移矩阵；比较两个矩阵，看哪个更可能"生成"眼前的序列。1998 年出版的教科书《生物序列分析》（Durbin 等）就用 CpG 岛引入马尔可夫链。更进一步是**隐马尔可夫模型**：连"岛内 / 岛外"本身也当成一条看不见的链，一次把边界算出来。' });

          const beta = (MPm, MMm) => MPm.map((r, i) => r.map((v, j) => Math.log2(v / MMm[i][j])));
          const BETA = beta(MP, MM);
          const LEN = 300;
          let seed = 7, seq = [], isl = [0, 0], cpos = 150, win = 60;
          function gen() {
            const R = rng(seed * 7919 + 3);
            const a = 95 + Math.floor(R() * 40), b = a + 80 + Math.floor(R() * 30);
            isl = [a, b];
            seq = [Math.floor(R() * 4)];
            for (let t = 1; t < LEN; t++) { const M = t >= a && t < b ? MP : MM; seq.push(pick(M, seq[t - 1], R())); }
          }
          const score = c0 => {
            const a = U.clamp(Math.round(c0 - win / 2), 0, LEN - 1), b = U.clamp(a + win, 1, LEN - 1);
            let s = 0, cg = 0;
            for (let t = a; t < b; t++) { s += BETA[seq[t + 1]][seq[t]]; if (seq[t] === 1 && seq[t + 1] === 2) cg++; }
            return { s: s / Math.max(1, b - a), cg, a, b };
          };
          gen();
          let SC = [];
          const rescore = () => { SC = []; for (let t = 0; t < LEN; t++) SC.push(score(t).s); };
          rescore();
          const F = W.figure(fig, { title: '滑动窗口打分（示意序列）', legend: [['violet', '得分'], ['gold', '窗口'], ['ink', '事先埋进去的岛']] });
          let geo = null;
          const p = new Plot(F.body, {
            height: 360, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H;
              /* 上面：窗口附近的碱基 */
              const nShow = Math.max(14, Math.min(44, Math.floor((Wd - 20) / 13)));
              const cw = (Wd - 20) / nShow, a0 = U.clamp(Math.round(cpos - nShow / 2), 0, LEN - nShow);
              const sc = score(cpos);
              for (let t = a0; t < a0 + nShow; t++) {
                const xx = 10 + (t - a0) * cw, inWin = t >= sc.a && t <= sc.b;
                const cg = (seq[t] === 1 && seq[t + 1] === 2) || (t > 0 && seq[t - 1] === 1 && seq[t] === 2);
                p.px(g => { g.fillStyle = cg ? Theme.a('gold', 0.55) : inWin ? Theme.a('gold', 0.1) : Theme.a('ink2', 0.04); g.fillRect(xx + 1, 16, cw - 2, 26); });
                p.labelPx(B[seq[t]], xx + cw / 2, 29, { align: 'center', size: Math.min(15, cw * 0.9), mono: true, weight: '600', color: cg ? c.ink : c.ink2 });
              }
              p.labelPx('第 ' + a0 + '–' + (a0 + nShow - 1) + ' 个碱基（CG 标金）', 10, 54, { size: 10.5, color: c.muted });
              /* 下面：全长的得分曲线 */
              const L0 = 40, R0 = Wd - 14, T0 = 78, B0 = H - 34;
              const X = t => L0 + t / (LEN - 1) * (R0 - L0), Y = v => (T0 + B0) / 2 - v / 1.6 * (B0 - T0);
              geo = { X, Y, L0, R0 };
              p.px(g => {
                g.fillStyle = Theme.a('ink2', 0.14); g.fillRect(X(isl[0]), B0 + 6, X(isl[1]) - X(isl[0]), 7);
                g.strokeStyle = Theme.a('ink2', 0.45); g.lineWidth = 1; g.beginPath(); g.moveTo(L0, Y(0)); g.lineTo(R0, Y(0)); g.stroke();
                g.fillStyle = Theme.a('violet', 0.18);
                for (let t = 0; t < LEN - 1; t++) if (SC[t] > 0) g.fillRect(X(t), Y(SC[t]), X(t + 1) - X(t) + 0.5, Y(0) - Y(SC[t]));
                g.fillStyle = Theme.a('gold', 0.14); g.fillRect(X(sc.a), T0, X(sc.b) - X(sc.a), B0 - T0);
              });
              p.labelPx('埋进去的岛', X((isl[0] + isl[1]) / 2), B0 + 24, { align: 'center', size: 10.5, color: c.muted });
              [-0.6, 0.6].forEach(v => p.labelPx((v > 0 ? '+' : '−') + U.fmt(Math.abs(v), 1), L0 - 6, Y(v), { align: 'right', size: 10, num: true, color: c.muted }));
              p.labelPx('0', L0 - 6, Y(0), { align: 'right', size: 10, num: true, color: c.muted });
              p.labelPx('像岛', L0 + 4, T0 + 6, { size: 10.5, color: c.violet });
              p.labelPx('不像岛', L0 + 4, B0 - 6, { size: 10.5, color: c.muted });
              p.px(g => { g.strokeStyle = c.violet; g.lineWidth = 1.8; g.beginPath(); SC.forEach((v, t) => { if (t) g.lineTo(X(t), Y(v)); else g.moveTo(X(t), Y(v)); }); g.stroke(); });
            },
          });
          p.handle({ get: () => (geo ? [p.ix(geo.X(cpos)), p.iy(geo.Y(SC[cpos]))] : [0.5, 0.5]), set: (x) => { if (!geo) return; const t = (p.X(x) - geo.L0) / (geo.R0 - geo.L0) * (LEN - 1); cpos = U.clamp(Math.round(t), 0, LEN - 2); upd(); }, color: 'gold' });
          const sW = W.slider({ label: '窗口宽度', min: 20, max: 120, step: 10, value: win, decimals: 0, color: 'gold', onInput: v => { win = Math.round(v); rescore(); upd(); } });
          const bNew = W.btn('换一条序列', () => { seed++; gen(); rescore(); upd(); }, { small: true, icon: 'refresh' });
          F.controls.append(sW, bNew);
          const ro = W.readouts(fig);
          const rPos = W.readout('窗口中心', { parent: ro, color: 'gold' });
          const rCG = W.readout('窗口里的 CG', { parent: ro });
          const rS = W.readout('平均得分', { parent: ro, color: 'violet' });
          const rJ = W.readout('判断', { parent: ro });
          function upd() {
            const s = score(cpos);
            rPos.set('第 ' + cpos + ' 个');
            rCG.set(s.cg + ' 次');
            rS.set((s.s >= 0 ? '+' : '−') + U.fmt(Math.abs(s.s), 2));
            rJ.set(s.s > 0 ? '像 CpG 岛' : '像岛外');
            F.setCaption('紫色阴影是得分为正、被判成"岛"的地方；底下的灰条是生成序列时事先埋进去的岛。窗口太窄，判断忽高忽低；太宽，边界又变模糊。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用：社会流动 ================= */
      {
        id: 'mobility', kind: 'world', tag: '社会学', title: '父辈与子辈',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '父亲是工人，儿子会做什么？祖父的职业，还会影响孙子吗？1955 年，英国统计学家普雷斯（S. J. Prais）把一代代人的职业阶层看成一条马尔可夫链：状态是阶层，转移矩阵的第 $j$ 列是"父亲在阶层 $j$ 时，儿子落在各阶层的比例"。',
            '他用的是英国的调查数据。右图是一个三个阶层的示意版本（数字是示意的）：每一行是一种出身，往右一代代走；每根柱子是那一代人在上、中、下三个阶层的比例。',
            '平稳分布（右端的蓝柱）是"很多代以后"各阶层的比例——三种出身最后都走到这里。可是"多快忘掉出身"，取决于**第二大特征值** $\\ck{\\lambda_2}$：出身带来的差别，每过一代大约乘一次 $\\lambda_2$。',
            '拖动"流动性"滑块。社会越流动，$\\lambda_2$ 越小，两三代就看不出谁家原来在哪个阶层；流动性低，祖辈的影响要很多代才消退。留意右端的蓝柱：**平稳分布一点没变**。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '社会学家常用"流动表"——父辈阶层 × 子辈阶层的交叉计数——研究流动性；按列归一化，就是转移矩阵。平稳分布回答"长期的结构"，$\\lambda_2$ 回答"变化的速度"：有的流动性指标就是用 $\\lambda_2$ 定义的。' });

          const R = [[0.45, 0.10, 0.05], [0.45, 0.65, 0.40], [0.10, 0.25, 0.55]];
          const PI = LA.stationary(R), G = 8, NAMES = ['上', '中', '下'];
          let m = 1;
          const Pm = () => R.map((r, i) => r.map((v, j) => m * v + (i === j ? 1 - m : 0)));
          const lam2 = () => { const ev = LA.eigvals(Pm()); return Math.hypot(ev[1][0], ev[1][1]); };
          const F = W.figure(fig, { title: '三种出身，一代又一代（示意）', legend: [['gold', '各阶层的比例（深→浅：上、中、下）'], ['blue', '平稳分布']] });
          const p = new Plot(F.body, {
            height: 330, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, P = Pm();
              const L0 = 54, R0 = Wd - 12, T0 = 14, B0 = H - 26;
              const rowH = (B0 - T0) / 3, cols = G + 2, cw = (R0 - L0) / cols, bw = cw * 0.62;
              const shade = [0.92, 0.55, 0.22];
              for (let s = 0; s < 3; s++) {
                let x = [0, 0, 0]; x[s] = 1;
                const y0 = T0 + s * rowH, h = rowH - 14;
                p.labelPx('出身', 8, y0 + h / 2 - 8, { size: 10.5, color: c.muted });
                p.labelPx(NAMES[s], 8, y0 + h / 2 + 8, { size: 14, serif: true, weight: '700', color: c.ink });
                for (let g = 0; g <= G; g++) {
                  const xx = L0 + g * cw + (cw - bw) / 2;
                  let acc = 0;
                  for (let i = 0; i < 3; i++) {
                    const hh = h * x[i];
                    p.px(q => { q.fillStyle = Theme.a('gold', shade[i]); q.fillRect(xx, y0 + acc, bw, hh); });
                    acc += hh;
                  }
                  x = LA.mv(P, x);
                }
                const xx = L0 + (G + 1) * cw + (cw - bw) / 2;
                let acc = 0;
                for (let i = 0; i < 3; i++) {
                  const hh = h * PI[i];
                  p.px(q => { q.fillStyle = Theme.a('blue', shade[i] * 0.85); q.fillRect(xx, y0 + acc, bw, hh); q.strokeStyle = c.blue; q.lineWidth = 1; q.strokeRect(xx + 0.5, y0 + acc + 0.5, bw - 1, hh - 1); });
                  acc += hh;
                }
              }
              for (let g = 0; g <= G; g += 2) p.labelPx(g === 0 ? '本人' : '第 ' + g + ' 代', L0 + g * cw + cw / 2, B0 + 10, { align: 'center', size: 10, color: c.muted });
              p.labelPx('π', L0 + (G + 1) * cw + cw / 2, B0 + 10, { align: 'center', size: 13, math: true, color: c.blue });
            },
          });
          const sm = W.slider({ label: '流动性', min: 0.2, max: 1.2, step: 0.05, value: m, fmt: v => U.fmt(v, 2) + '×', onInput: v => { m = v; ctx.award('b6-mix'); upd(); } });
          F.controls.append(sm);
          const ro = W.readouts(fig);
          const rPi = W.readout('平稳分布 上 / 中 / 下', { parent: ro, color: 'blue' });
          const rL = W.readout('$\\lambda_2$', { parent: ro, color: 'blue' });
          const rG = W.readout('出身的影响小于 10% 要', { parent: ro });
          function upd() {
            const P = Pm();
            rPi.set(PI.map(v => U.fmt(v, 2, { fixed: true })).join(' / '));
            rL.set(f3(lam2()));
            let Pk = LA.eye(3), g = 0;
            const gap = () => Math.max(...[0, 1, 2].map(j => tvd(Pk.map(r => r[j]), PI)));
            while (gap() >= 0.1 && g < 200) { Pk = LA.mul(P, Pk); g++; }
            rG.set(g + ' 代');
            F.setCaption('"流动性"把示意矩阵的非对角部分放大或缩小：$P=(1-m)I+mR$。特征向量不变，所以平稳分布不变；$\\lambda_2=1-m+m\\cdot' + f3(LA.eigvals(R)[1][0]) + '$ 跟着变。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用：信用评级 ================= */
      {
        id: 'credit', kind: 'world', tag: '金融', title: '信用评级的迁移',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '公司发行债券，评级机构给它一个信用等级。标准普尔、穆迪这些机构每年公布**评级迁移矩阵**：年初是某个等级的公司，一年后落在各个等级（以及"违约"）的比例。',
            '它就是一个转移矩阵。右图用一个只有 A、B、C 三个等级加"违约"的示意矩阵（数字是示意的）：A 级一年后 94% 仍是 A，少数降级，极少数直接违约。',
            '一年的矩阵乘 $k$ 次，就是 $k$ 年的迁移矩阵 $P^k$。拖动滑块，看从某个等级出发的公司，$k$ 年后落在各处的比例。',
            '"违约"那一列是 $(0,0,0,1)$：进去就出不来，叫**吸收态**。这条链的平稳分布是"全部违约"——长期看，概率一点点漏进去。',
            '漏得多快？由第二大特征值 $\\ck{\\lambda_2}$ 决定：还没违约的比例，大约每年乘一次 $\\lambda_2$。示意矩阵的 $\\lambda_2$ 很接近 1，所以要漏几十年。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '银行和监管机构用这样的矩阵估计一笔贷款、一组债券在未来几年里的违约概率：一年期的矩阵连乘，就是多年期的矩阵。矩阵乘法在这里的意思是"把所有可能的中间路线加起来"——先降到 B 再违约、先降到 C 再违约……' });

          const P = [[0.94, 0.03, 0.005, 0], [0.05, 0.90, 0.06, 0], [0.009, 0.06, 0.855, 0], [0.001, 0.01, 0.08, 1]];
          const EV = LA.eigvals(P), L2 = EV[1][0];
          const NAMES = ['A', 'B', 'C', '违约'], KMAX = 30;
          let s0 = 0, k = 10;
          const traj = () => { let x = [0, 0, 0, 0]; x[s0] = 1; const out = [x]; for (let t = 0; t < KMAX; t++) { x = LA.mv(P, x); out.push(x); } return out; };
          const F = W.figure(fig, { title: '$k$ 年以后在哪里（示意矩阵）', legend: [['gold', 'A · B · C（深→浅）'], ['accent', '违约']] });
          const p = new Plot(F.body, {
            height: 300, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, T = traj();
              const L0 = 40, R0 = Wd - 22, T0 = 12, B0 = H - 26;
              const X = t => L0 + t / KMAX * (R0 - L0), Y = v => B0 - v * (B0 - T0);
              const fills = [Theme.a('gold', 0.85), Theme.a('gold', 0.5), Theme.a('gold', 0.22), Theme.a('accent', 0.6)];
              // 从下往上堆：违约在最下面，然后 C、B、A
              const order = [3, 2, 1, 0];
              const cum = T.map(x => { let a = 0; return order.map(i => { a += x[i]; return a; }); });
              order.forEach((i, oi) => {
                p.px(g => {
                  g.fillStyle = fills[i]; g.beginPath();
                  T.forEach((x, t) => { const v = cum[t][oi]; if (t) g.lineTo(X(t), Y(v)); else g.moveTo(X(t), Y(v)); });
                  for (let t = KMAX; t >= 0; t--) g.lineTo(X(t), Y(oi ? cum[t][oi - 1] : 0));
                  g.closePath(); g.fill();
                });
              });
              p.px(g => { g.strokeStyle = c.ink; g.lineWidth = 1.5; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(X(k), T0 - 4); g.lineTo(X(k), B0); g.stroke(); g.setLineDash([]); });
              for (let t = 0; t <= KMAX; t += 5) p.labelPx(String(t), X(t), B0 + 11, { align: 'center', size: 10.5, num: true, color: c.muted });
              p.labelPx('年', R0, B0 + 11, { align: 'left', size: 10.5, color: c.muted, dx: 6 });
              [0, 0.5, 1].forEach(v => p.labelPx(U.fmt(v, 1), L0 - 6, Y(v), { align: 'right', size: 10.5, num: true, color: c.muted }));
              const xk = T[k];
              order.forEach((i, oi) => {
                const lo = oi ? cum[k][oi - 1] : 0, hi = cum[k][oi];
                const right = k > KMAX * 0.7;
                if (hi - lo > 0.045) p.labelPx(NAMES[i] + ' ' + U.fmt(xk[i] * 100, 0) + '%', X(k) + (right ? -6 : 6), Y((lo + hi) / 2), { size: 11, align: right ? 'right' : 'left', color: i === 3 ? c.accent : c.ink, bg: true });
              });
            },
          });
          const seg = W.seg(['A', 'B', 'C'].map((t, i) => ({ label: '从 ' + t + ' 出发', value: i })), { value: s0, onChange: v => { s0 = v; upd(); } });
          const sk = W.slider({ label: '年数 $k$', min: 1, max: KMAX, step: 1, value: k, decimals: 0, onInput: v => { k = Math.round(v); upd(); } });
          F.controls.append(seg, sk);
          const sp = el('div', { class: 'zm-strip' });
          F.body.appendChild(sp);
          const ro = W.readouts(fig);
          const rSame = W.readout('$k$ 年后仍是原等级', { parent: ro, color: 'gold' });
          const rD = W.readout('$k$ 年后已违约', { parent: ro, color: 'accent' });
          const rL = W.readout('$\\lambda_2$', { parent: ro, color: 'blue', value: U.fmt(L2, 4) });
          function upd() {
            const T = traj(), xk = T[k];
            rSame.set(pct(xk[s0]));
            rD.set(pct(xk[3]));
            let Pk = LA.eye(4); for (let t = 0; t < k; t++) Pk = LA.mul(P, Pk);
            sp.innerHTML = U.tex('P^{' + k + '}=\\left[\\begin{array}{cccc}' + Pk.map((r, i) => r.map((v, j) => (j === s0 ? '\\cx{' + U.fmt(v, 3, { fixed: true }) + '}' : U.fmt(v, 3, { fixed: true }))).join('&')).join('\\\\') + '\\end{array}\\right]\\;\\begin{matrix}\\text{A}\\\\\\text{B}\\\\\\text{C}\\\\\\text{违约}\\end{matrix}', false);
            F.setCaption('$P^{' + k + '}$ 的第 ' + (s0 + 1) + ' 列（金色）就是从 ' + NAMES[s0] + ' 出发、' + k + ' 年后落在各处的比例。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 趣题：洗几次牌 ================= */
      {
        id: 'shuffle', kind: 'puzzle', title: '洗几次牌才够乱',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一副 52 张的牌，用"鸽尾式"洗法——分成两叠，拇指一松，两叠交错着落下——洗几次，才算真正洗乱？',
            '先在右边第一张图里亲手洗几次。牌按原来的顺序涂了颜色；洗一次以后，你会看到牌序其实是**两段递增的序列交错**在一起——还远没有乱。',
          ]);
          const FA = W.figure(fig, { title: '一副牌，洗一次', legend: [['gold', '原来的位置（颜色渐变）']] });
          const NC = 52;
          let deck = U.range(NC), times = 0, revealed = false;
          const R = rng(20251209);
          const pa = new Plot(FA.body, {
            height: 170, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, bw = (Wd - 24) / NC;
              const pos = []; deck.forEach((cd, i) => { pos[cd] = i; });
              deck.forEach((cd, i) => {
                const hue = 210 - cd / (NC - 1) * 175;
                p.px(g => { g.fillStyle = 'hsl(' + hue + ',62%,58%)'; g.fillRect(12 + i * bw + 0.5, 22, bw - 1, H - 58); });
              });
              // 上升段的分界：c+1 落到 c 前面的地方，在 c+1 那张牌上方画一个朱色小三角
              for (let k = 1; k < NC; k++) if (pos[k] < pos[k - 1]) {
                const xx = 12 + pos[k] * bw + bw / 2;
                p.px(g => { g.fillStyle = c.accent; g.beginPath(); g.moveTo(xx - 3.5, 8); g.lineTo(xx + 3.5, 8); g.lineTo(xx, 16); g.closePath(); g.fill(); });
              }
              p.labelPx('上升段：' + risingSeq(deck) + ' 段（完全洗乱的牌平均约 26.5 段）', Wd / 2, H - 20, { align: 'center', size: 12, color: c.ink2 });
            },
          });
          const bR = W.btn('洗一次', () => { deck = riffle(deck, R); times++; updA(); }, { kind: 'primary', small: true, icon: 'step' });
          const b0 = W.btn('新牌', () => { deck = U.range(NC); times = 0; updA(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          FA.controls.append(bR, b0);
          function updA() { FA.setCaption('洗了 ' + times + ' 次。朱色小三角标出新的一段从哪里开始。洗 $k$ 次，上升段最多 $2^k$ 段。'); pa.request(); }
          updA();

          /* 图二：离完全随机有多远（揭晓后才画） */
          let nDeck = 52;
          const FB = W.figure(fig, { title: '离"完全随机"有多远', legend: [['gold', '总变差距离'], ['blue', '洗 7 次']] });
          const pb = new Plot(FB.body, {
            height: 200, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, KM = 14;
              const L0 = 36, R0 = Wd - 12, T0 = 14, B0 = H - 26;
              const X = k => L0 + k / KM * (R0 - L0), Y = v => B0 - v * (B0 - T0);
              p.px(g => { g.strokeStyle = Theme.a('ink2', 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(L0, T0); g.lineTo(L0, B0); g.lineTo(R0, B0); g.stroke(); });
              for (let k = 0; k <= KM; k += 2) p.labelPx(String(k), X(k), B0 + 11, { align: 'center', size: 10.5, num: true, color: c.muted });
              p.labelPx('洗的次数', R0, B0 - 9, { align: 'right', size: 10.5, color: c.muted });
              [0, 0.5, 1].forEach(v => p.labelPx(U.fmt(v, 1), L0 - 6, Y(v), { align: 'right', size: 10.5, num: true, color: c.muted }));
              if (!revealed) { p.labelPx('先回答左边的问题', (L0 + R0) / 2, (T0 + B0) / 2, { align: 'center', size: 14, color: c.muted }); return; }
              p.px(g => { g.strokeStyle = Theme.a('blue', 0.8); g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(7), T0); g.lineTo(X(7), B0); g.stroke(); g.setLineDash([]); });
              const pts = []; for (let k = 0; k <= KM; k++) pts.push([X(k), Y(k === 0 ? 1 : riffleTV(nDeck, k))]);
              p.px(g => { g.strokeStyle = c.gold; g.lineWidth = 2.2; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); });
              pts.forEach(q => p.dot(p.ix(q[0]), p.iy(q[1]), { color: c.gold, r: 3, ring: 0 }));
            },
          });
          const sN = W.slider({ label: '牌的张数 $n$', min: 3, max: 104, step: 1, value: nDeck, decimals: 0, onInput: v => { nDeck = Math.round(v); updB(); } });
          FB.controls.append(sN);
          const ro = W.readouts(fig);
          const r7 = W.readout('洗 7 次后的距离', { parent: ro, color: 'gold' });
          const rNeed = W.readout('距离降到 0.5 以下要洗', { parent: ro });
          const rL = W.readout('3 张牌：$\\lambda_2$', { parent: ro, color: 'blue' });
          const M3 = riffleMatrix3();
          function updB() {
            if (!revealed) { r7.set('?'); rNeed.set('?'); rL.set('?'); pb.request(); return; }
            r7.set(f3(riffleTV(nDeck, 7)));
            let k = 1; while (k < 30 && riffleTV(nDeck, k) >= 0.5) k++;
            rNeed.set(k + ' 次');
            rL.set(f3(LA.eigvals(M3.M)[1][0]));
            FB.setCaption('$n=' + nDeck + '$ 张牌。$\\tfrac32\\log_2 n\\approx' + U.fmt(1.5 * Math.log2(nDeck), 1) + '$。');
            pb.request();
          }
          updB();

          W.quiz(text, {
            q: '一副 52 张的牌，大约要鸽尾式洗几次才够乱？',
            options: ['2–3 次', '大约 7 次', '大约 20 次', '至少 52 次'], answer: 1, cols: 2,
            explain: '对！看右边第二张图。', wrongExplain: '答案是大约 7 次。看右边第二张图。',
            onResult: () => {
              revealed = true; updB();
              ctx.award('b6-mix');
              const tmp = el('div');
              U.paras(tmp, [
                '1992 年，贝耶尔（Dave Bayer）与迪亚科尼斯（Persi Diaconis）给出了精确的答案：**大约 7 次**。洗 4 次以前，牌序几乎还看得出来；5 到 7 次之间，距离陡然掉下来；7 次以后，再洗的好处就很小了。',
                '洗牌也是马尔可夫链：状态是牌的一种排列（52 张牌有 $52!\\approx8\\times10^{67}$ 种），洗一次走一步。"完全洗乱"就是平稳分布：每种排列的概率都是 $\\tfrac1{52!}$。',
                '第二张图的纵轴是"总变差距离"：任挑一件事（比如"最上面一张是 A"），它在洗过的牌里发生的概率、和在完全随机的牌里发生的概率，最多差多少。0 是完全随机，1 是一眼就能分辨。曲线是用他们的公式精确算出来的。',
                '3 张牌只有 6 种排列，转移矩阵是 $6\\times6$，可以真的写出来（行和列按 123、132、213、231、312、321 排）：',
              ]);
              tmp.appendChild(el('div', { class: 'zm-mat', html: U.tex(LA.texMat(M3.M, { maxDen: 8 }), true) }));
              U.paras(tmp, [
                '它的特征值是 $1,\\tfrac12,\\tfrac12,\\tfrac12,\\tfrac14,\\tfrac14$。第二大特征值 $\\ck{\\lambda_2}=\\tfrac12$：离完全随机的距离，每洗一次大约减半。牌越多，要洗的次数越多——大约 $\\tfrac32\\log_2 n$ 次。拖动"张数"滑块，看曲线怎样平移。',
              ]);
              more(ctx, text, Array.from(tmp.children));
            },
          });
        },
      },

      /* ================= 9 高观点：两个罐子 ================= */
      {
        id: 'ehrenfest', kind: 'deep', title: '两个罐子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '热平衡从哪里来', text: '热茶会放凉，墨水会在水里散开，却从不倒过来自己聚拢。可是分子的运动规律本身，倒着放也成立。**单个分子没有方向，大量分子为什么有？** 1907 年，埃伦费斯特夫妇（Paul 与 Tatiana Ehrenfest）用一个极简的模型说明了这件事。' });
          U.paras(text, [
            '两个罐子，一共 $N$ 个球，开始全在左罐。每一步随便挑一个球（每个球被挑中的机会相等），把它挪到另一个罐子里。',
            '状态是"左罐里有几个球"：$0,1,\\dots,N$。左罐有 $k$ 个球时，下一步变成 $k-1$ 的概率是 $\\tfrac kN$，变成 $k+1$ 的概率是 $\\tfrac{N-k}N$——一个 $(N+1)\\times(N+1)$ 的转移矩阵。',
          ]);
          W.keybox(text, { title: '平稳分布是二项分布', tex: '\\ck{\\pi_k}=\\binom Nk\\Big/2^N', note: '相当于每个球各自抛一次硬币决定待在哪个罐子。验证：$\\pi_k\\cdot\\tfrac{N-k}N=\\pi_{k+1}\\cdot\\tfrac{k+1}N$——相邻两个状态之间，来回流的概率正好相等。' });
          U.paras(text, [
            '右图：按"开始"，看左罐球数的轨迹，以及它在各个 $k$ 上停留的时间比例（金）与二项分布（蓝框）。球多了，分布就挤在 $\\tfrac N2$ 附近，两边几乎一样多——这就是"平衡"。',
            '会不会又全部回到左罐？会，但要等。马尔可夫链有一个定理：从一个状态出发，平均要等 $\\tfrac1{\\pi}$ 步才回到它。"全在左罐"的 $\\pi_N=\\tfrac1{2^N}$，所以平均要等 $2^N$ 步。',
            '$N=100$ 时，$2^{100}\\approx1.3\\times10^{30}$ 步；即使每秒一步，也比宇宙的年龄（约 138 亿年，$4\\times10^{17}$ 秒）长得多。',
          ]);
          W.callout(text, { kind: 'deep', title: '统计意义上的不可逆', text: '每一步都只是随机地挪一个球，没有任何"方向"；可从"全在左罐"出发，几乎一定走向一半一半，而走回来要等上天文数字的步数。热力学第二定律是**统计**意义上的规律——这正是玻尔兹曼的解释，埃伦费斯特夫妇的罐子把它说得一清二楚。' });
          W.callout(text, { kind: 'think', title: '一个小细节', text: '每走一步，左罐的球数必定变一次奇偶。所以从"全在左罐"出发，$\\vec x_k$ 在奇数状态、偶数状态之间来回跳，**不会**收敛——矩阵有特征值 $-1$（右图读数）。可是"停留时间的比例"照样趋向平稳分布。这种"周期"陷阱，第七章专门讲。' });

          let N = 20, left = [], k = 0, t = 0, visits = [], trail = [], lastBall = -1, auto = null;
          function reset() { left = new Array(N).fill(true); k = N; t = 0; visits = new Array(N + 1).fill(0); visits[N] = 1; trail = [N]; lastBall = -1; }
          reset();
          const binom = () => { const out = []; let c0 = 1; for (let i = 0; i <= N; i++) { out.push(c0 / Math.pow(2, N)); c0 = c0 * (N - i) / (i + 1); } return out; };
          const stepOnce = () => { const b = Math.floor(Math.random() * N); left[b] = !left[b]; k += left[b] ? 1 : -1; lastBall = b; t++; visits[k]++; trail.push(k); if (trail.length > 400) trail.shift(); };
          const F = W.figure(fig, { title: '埃伦费斯特的罐子', legend: [['gold', '停留时间的比例'], ['blue', '二项分布'], ['violet', '刚挪的球']] });
          const p = new Plot(F.body, {
            height: 380, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H;
              /* 两个罐子 */
              const uw = Math.min(170, Wd * 0.36), uh = H * 0.3, uy = 10, ux = [Wd * 0.27 - uw / 2, Wd * 0.73 - uw / 2];
              ux.forEach((x0, s) => {
                p.px(g => { g.strokeStyle = c.ink2; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, uy + 6); g.lineTo(x0, uy + uh); g.lineTo(x0 + uw, uy + uh); g.lineTo(x0 + uw, uy + 6); g.stroke(); });
                p.labelPx((s ? '右罐 ' : '左罐 ') + (s ? N - k : k), x0 + uw / 2, uy + uh + 12, { align: 'center', size: 12, color: c.ink2, weight: '600' });
              });
              const cols = Math.ceil(Math.sqrt(N * 1.6)), rows = Math.ceil(N / cols);
              const br = Math.min((uw - 12) / cols, (uh - 14) / rows) * 0.42;
              for (let b = 0; b < N; b++) {
                const s = left[b] ? 0 : 1, ci = b % cols, ri = Math.floor(b / cols);
                const bx = ux[s] + 6 + (ci + 0.5) * (uw - 12) / cols, by = uy + uh - 6 - (ri + 0.5) * (uh - 14) / rows;
                p.dot(p.ix(bx), p.iy(by), { color: b === lastBall ? c.violet : c.gold, r: Math.max(2, br), ring: b === lastBall ? 2 : 0, glow: false, alpha: 0.9 });
              }
              /* 轨迹 */
              const T0 = H * 0.42, T1 = H * 0.6, L0 = 30, R0 = Wd - 12;
              const Yk = v => T1 - v / N * (T1 - T0);
              p.px(g => {
                g.strokeStyle = Theme.a('ink2', 0.35); g.setLineDash([3, 4]); g.beginPath(); g.moveTo(L0, Yk(N / 2)); g.lineTo(R0, Yk(N / 2)); g.stroke(); g.setLineDash([]);
                g.strokeStyle = c.gold; g.lineWidth = 1.5; g.beginPath();
                trail.forEach((v, i) => { const xx = L0 + i / 399 * (R0 - L0); if (i) g.lineTo(xx, Yk(v)); else g.moveTo(xx, Yk(v)); });
                g.stroke();
              });
              p.labelPx('N', L0 - 6, Yk(N), { align: 'right', size: 10, math: true, color: c.muted });
              p.labelPx('N/2', L0 - 6, Yk(N / 2), { align: 'right', size: 10, math: true, color: c.muted });
              p.labelPx('0', L0 - 6, Yk(0), { align: 'right', size: 10, num: true, color: c.muted });
              p.labelPx('左罐的球数（最近 400 步）', R0, T0 - 8, { align: 'right', size: 10.5, color: c.muted });
              /* 停留时间的比例 vs 二项分布 */
              const tot = t + 1, fr = visits.map(v => v / tot), pi = binom();
              barsPx(p, { x: L0, y: H * 0.7, w: R0 - L0, h: H * 0.3 - 26 }, fr, { pi, vmax: Math.max(...pi) * 1.25, gap: N > 30 ? 1 : 2, hl: k });
              [0, Math.round(N / 2), N].forEach(v => { const bw = (R0 - L0) / (N + 1); p.labelPx(String(v), L0 + (v + 0.5) * bw, H - 14, { align: 'center', size: 10, num: true, color: c.muted }); });
            },
          });
          const sN = W.slider({ label: '球数 $N$', min: 2, max: 60, step: 1, value: N, decimals: 0, onInput: v => { N = Math.round(v); reset(); upd(); } });
          const play = W.playBtn(on => { if (!on) { if (auto) { clearInterval(auto); auto = null; } return; } auto = U.interval(() => { stepOnce(); upd(); }, 60); }, { small: true, label: '开始' });
          const bFast = W.btn('快进 1 万步', () => { for (let i = 0; i < 10000; i++) stepOnce(); upd(); }, { small: true });
          F.controls.append(sN, play, bFast);
          const ro = W.readouts(fig);
          const rT = W.readout('走了', { parent: ro });
          const rK = W.readout('左罐', { parent: ro, color: 'gold' });
          const rRet = W.readout('回到"全在左罐"平均要等', { parent: ro, color: 'blue' });
          const rE = W.readout('最小的特征值', { parent: ro, color: 'blue' });
          function eigMin() {
            if (N > 14) return -1;             // 特征值是 1 − 2j/N（j = 0…N），最小的是 −1；大矩阵不必再数值求
            const P = Array.from({ length: N + 1 }, () => new Array(N + 1).fill(0));
            for (let j = 0; j <= N; j++) { if (j > 0) P[j - 1][j] = j / N; if (j < N) P[j + 1][j] = (N - j) / N; }
            const ev = LA.eigvals(P).map(z => z[0]);
            return Math.min(...ev);
          }
          let em = eigMin(), emN = N;
          function upd() {
            if (emN !== N) { em = eigMin(); emN = N; }
            rT.set(t.toLocaleString('en-US') + ' 步');
            rK.set(k + ' / ' + N);
            rRet.set(N <= 20 ? Math.pow(2, N).toLocaleString('en-US') + ' 步' : '2<sup>' + N + '</sup> ≈ ' + U.sig(Math.pow(2, N), 2).replace(/e\+?(\d+)/, '×10<sup>$1</sup>') + ' 步');
            rE.set(U.fmt(em, 3));
            F.setCaption('一共 $N=' + N + '$ 个球。特征值是 $1,\\,1-\\tfrac2N,\\,1-\\tfrac4N,\\,\\dots,\\,-1$。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 挑战：随机游走 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '随机游走', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '四道题。数值题可以写分数（如 5/6）。每道第一次就答对记一分：4 分 ✦✦✦，3 分 ✦✦，其余 ✦。',
            '前两道用同一个示意的例子：一座城市的共享单车分成 A、B 两区。停在 A 区的车，第二天 90% 仍在 A 区、10% 被骑到 B 区；停在 B 区的车，第二天 50% 被骑到 A 区、50% 留在 B 区。',
          ]);
          const PB = [[0.9, 0.5], [0.1, 0.5]];
          const QS = [
            { kind: 'num', fig: 'bike', q: '今天所有的车都在 A 区。**后天**在 A 区的比例是多少？', ans: 0.86, tol: 0.002, hint: '先算明天：$P\\,(1,0)=(0.9,0.1)$；再乘一次 $P$。',
              ex: '明天 $(0.9,\\,0.1)$；后天 A 区 $=0.9\\times0.9+0.5\\times0.1=0.86$。' },
            { kind: 'num', fig: 'bike', q: '很多天以后，在 A 区的车占多少？（平稳分布 $\\pi_A$）', ans: 5 / 6, tol: 0.003, hint: '平稳时 A 区流出去的 = 流进来的：$0.1\\,\\pi_A=0.5\\,\\pi_B$。',
              ex: '$0.1\\,\\pi_A=0.5\\,\\pi_B$，所以 $\\pi_A=5\\pi_B$；再用 $\\pi_A+\\pi_B=1$：$\\pi_A=\\tfrac56\\approx0.833$。' },
            { kind: 'mc', fig: 'cols', q: '下面哪一个可以是转移矩阵（第 $j$ 列是从状态 $j$ 出发的概率）？',
              mats: [[[0.3, 0.6], [0.7, 0.4]], [[0.3, 0.7], [0.6, 0.4]], [[1.2, 0], [-0.2, 1]], [[0.5, 0.5], [0.5, 0.6]]], answer: 0,
              explain: '转移矩阵的每个数都不小于 0，**每一列**加起来是 1。B 是每一行加起来是 1（行的写法），C 有负数，D 第二列加起来是 1.1。右图画出了每个矩阵两列的和。' },
            { kind: 'num', fig: 'decay', q: '一条链的 $\\lambda_2=0.5$。此刻分布离平稳分布差 $0.4$。再走 **3 步**，大约还差多少？', ans: 0.05, tol: 0.003, hint: '每走一步，差距乘一次 $\\lambda_2$。',
              ex: '$0.4\\times0.5^3=0.4\\times0.125=0.05$。' },
          ];
          QS[2].options = QS[2].mats.map(M => '$' + LA.texMat(M, { color: true, dec: 1 }) + '$');
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            height: 330, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, q = QS[qi];
              if (q.fig === 'bike') {
                const r = Math.min(34, H * 0.1);
                const nodes = [{ x: Wd * 0.3, y: H * 0.27, r, name: 'A 区', loop: Math.PI }, { x: Wd * 0.7, y: H * 0.27, r, name: 'B 区', loop: 0 }];
                let x = [1, 0]; const xs = [x];
                for (let d = 0; d < 12; d++) { x = LA.mv(PB, x); xs.push(x); }
                const show = qi === 0 ? (shown ? xs[2] : xs[0]) : (shown ? xs[12] : xs[0]);
                drawChain(p, nodes, PB, { x: show, colors: [c.green, c.accent], bend: 22, values: true, pi: shown && qi === 1 ? LA.stationary(PB) : null });
                const L0 = 40, R0 = Wd - 14, T0 = H * 0.55, B0 = H - 24, X = d => L0 + d / 12 * (R0 - L0), Y = v => B0 - v * (B0 - T0);
                p.px(g => { g.strokeStyle = Theme.a('ink2', 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(L0, T0); g.lineTo(L0, B0); g.lineTo(R0, B0); g.stroke(); });
                p.labelPx('A 区的比例', L0 + 6, T0 - 4, { size: 11, color: c.muted });
                [0, 0.5, 1].forEach(v => p.labelPx(U.fmt(v, 1), L0 - 6, Y(v), { align: 'right', size: 10.5, num: true, color: c.muted }));
                const upto = shown ? (qi === 0 ? 2 : 12) : 0;
                for (let d = 0; d <= upto; d++) p.dot(p.ix(X(d)), p.iy(Y(xs[d][0])), { color: c.gold, r: 3.5, ring: 0 });
                for (let d = 0; d <= 12; d += 2) p.labelPx(String(d), X(d), B0 + 11, { align: 'center', size: 10.5, num: true, color: c.muted });
                if (shown && qi === 1) { const pi = LA.stationary(PB)[0]; p.px(g => { g.strokeStyle = c.blue; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(L0, Y(pi)); g.lineTo(R0, Y(pi)); g.stroke(); g.setLineDash([]); }); p.labelPx('5/6', R0, Y(pi) - 10, { align: 'right', size: 11, color: c.blue, bg: true }); }
              } else if (q.fig === 'cols') {
                const n = q.mats.length, cw = (Wd - 40) / n;
                q.mats.forEach((M, mi) => {
                  const x0 = 20 + mi * cw, base = H * 0.78, unit = H * 0.5;
                  p.labelPx('ABCD'[mi], x0 + cw / 2, 18, { align: 'center', size: 15, weight: '700', color: c.ink });
                  [0, 1].forEach(j => {
                    const s = M[0][j] + M[1][j], xx = x0 + cw * (0.22 + j * 0.34), bw = cw * 0.24;
                    p.px(g => {
                      g.strokeStyle = Theme.a('ink2', 0.5); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x0 + 6, base - unit); g.lineTo(x0 + cw - 6, base - unit); g.stroke(); g.setLineDash([]);
                      if (shown) {
                        let acc = 0;
                        [0, 1].forEach(i => { const v = M[i][j], h = unit * v; g.fillStyle = Theme.a(j ? 'accent' : 'green', i ? 0.35 : 0.7); g.fillRect(xx, base - acc - Math.max(0, h), bw, Math.abs(h)); acc += h; });
                      }
                    });
                    if (shown) p.labelPx(U.fmt(s, 1), xx + bw / 2, base + 12, { align: 'center', size: 11, mono: true, color: Math.abs(s - 1) < 1e-9 && M[0][j] >= 0 && M[1][j] >= 0 ? c.ink : c.accent });
                  });
                  p.labelPx('列和 = 1', x0 + cw - 6, base - unit - 9, { align: 'right', size: 9.5, color: c.muted });
                });
                if (!shown) p.labelPx('答完后显示每一列的和', Wd / 2, H * 0.9, { align: 'center', size: 12, color: c.muted });
              } else {
                const L0 = 44, R0 = Wd - 16, T0 = 20, B0 = H - 30, X = d => L0 + d / 6 * (R0 - L0), Y = v => B0 - v / 0.45 * (B0 - T0);
                p.px(g => { g.strokeStyle = Theme.a('ink2', 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(L0, T0); g.lineTo(L0, B0); g.lineTo(R0, B0); g.stroke(); });
                for (let d = 0; d <= 6; d++) p.labelPx(String(d), X(d), B0 + 11, { align: 'center', size: 10.5, num: true, color: c.muted });
                [0, 0.2, 0.4].forEach(v => p.labelPx(U.fmt(v, 1), L0 - 6, Y(v), { align: 'right', size: 10.5, num: true, color: c.muted }));
                p.labelPx('离平稳分布的差', L0 + 6, T0 - 6, { size: 11, color: c.muted });
                p.labelPx('再走几步', R0, B0 - 9, { align: 'right', size: 10.5, color: c.muted });
                for (let d = 0; d <= (shown ? 6 : 0); d++) {
                  const v = 0.4 * Math.pow(0.5, d);
                  p.px(g => { g.fillStyle = Theme.a('gold', d === 3 ? 0.9 : 0.5); const bw = (R0 - L0) / 6 * 0.4; g.fillRect(X(d) - bw / 2, Y(v), bw, B0 - Y(v)); });
                  if (shown && d === 3) p.labelPx('0.05', X(d), Y(v) - 10, { align: 'center', size: 11.5, mono: true, color: c.gold, bg: true });
                }
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; shown = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            F.setCaption(QS[i].fig === 'bike' ? '水箱的水位是 A、B 两区车的比例。' : QS[i].fig === 'cols' ? '虚线是 1：转移矩阵的每一列都该到这里。' : '每一步，差距乘一次 $\\lambda_2$。');
            p.request();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'zm-q' });
            if (q.kind === 'num') {
              L.p(box, '**' + (i + 1) + '.**　' + q.q);
              let wrong = 0;
              W.numInput(box, {
                label: '答：', answer: q.ans, tol: q.tol, placeholder: '如 5/6',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + q.hint : '答案是 $' + U.fmt(q.ans, 3) + '$'); },
                onResult: (ok, val, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              L.p(box, '**' + (i + 1) + '.**　概念题');
              W.quiz(box, { q: q.q, options: q.options, answer: q.answer, explain: q.explain, cols: 2, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            shown = true; p.request();
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            const q = QS[i], els = [];
            if (q.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: q.ex }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, ask(i)); }
          function result() {
            const stars = score >= 4 ? 3 : score === 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '四题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '转移矩阵、平稳分布、$\\lambda_2$，都用得很顺手了。' : '记住三件事：按列写、乘 $P$ 走一步、$P\\vec\\pi=\\vec\\pi$。再做一遍试试。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 11 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：乱点的人停在哪里',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。网上乱点的人是一条马尔可夫链：状态是网页，转移矩阵是序章里的 $M$。乱点很久以后，他停在各页的比例就是平稳分布 $M\\ck{\\vec\\pi}=\\ck{\\vec\\pi}$——"排名"有了一个具体的意思：**特征值 1 的特征向量**。',
              '要算它，不必真的去点：从均匀分布出发一遍遍乘 $M$，分布就流向 $\\ck{\\vec\\pi}$，误差每步大约乘 $|\\lambda_2|$。下面拖动滑块试试。',
            ],
            extra(text) {
              const Wb = LA.WEB, PIW = LA.stationary(Wb.M);
              const ev = LA.eigvals(Wb.M), l2 = Math.hypot(ev[1][0], ev[1][1]);
              let k = 0;
              const F = W.figure(text, { title: '从均匀分布出发，乘 $k$ 次 $M$', legend: [['gold', '$M^k\\vec x_0$'], ['blue', '$\\vec\\pi$']] });
              const p = new Plot(F.body, {
                height: 170, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
                draw(p) {
                  let x = new Array(Wb.n).fill(1 / Wb.n);
                  for (let s = 0; s < k; s++) x = LA.mv(Wb.M, x);
                  barsPx(p, { x: 24, y: 14, w: p.W - 48, h: p.H - 44 }, x, { pi: PIW, labels: Wb.names, vmax: 0.5 });
                },
              });
              const sk = W.slider({ label: '$k$', min: 0, max: 30, step: 1, value: 0, decimals: 0, color: 'gold', onInput: v => { k = Math.round(v); upd(); } });
              F.controls.append(sk);
              function upd() {
                let x = new Array(Wb.n).fill(1 / Wb.n);
                for (let s = 0; s < k; s++) x = LA.mv(Wb.M, x);
                const d = tvd(x, PIW), dt = d < 1e-3 ? (d.toExponential(1).replace(/e([+-])(\d+)/, (_, sg, e) => '\\times10^{' + (sg === '-' ? '-' : '') + e + '}')) : U.fmt(d, 4);
                F.setCaption('乘了 ' + k + ' 次，离平稳分布还差 $' + dt + '$（$|\\lambda_2|\\approx' + f3(l2) + '$）。');
                p.request();
              }
              upd();
            },
            notes: [
              '**马尔可夫链**：下一步只取决于这一步。马尔可夫 1913 年统计《叶甫盖尼·奥涅金》的元音与辅音：元音后接元音约 0.128，辅音后接元音约 0.663。',
              '**转移矩阵**按列写：第 $j$ 列是从状态 $j$ 出发去各处的概率，每列和为 1。分布走一步乘一次 $P$：$\\vec x_{k+1}=P\\vec x_k$。',
              '**平稳分布** $P\\vec\\pi=\\vec\\pi$：特征值 1 的特征向量（各分量和为 1）。两状态时 $\\vec\\pi=\\big(\\tfrac q{p+q},\\tfrac p{p+q}\\big)$。',
              '**忘掉起点的快慢**：$\\vec x_k-\\vec\\pi$ 每步大约乘 $\\lambda_2$。洗牌（贝耶尔与迪亚科尼斯 1992：约 7 次）、社会流动（普雷斯 1955）都用它衡量。',
              '应用：大富翁的监狱（阿什与毕晓普 1972）、CpG 岛（加德纳—加登与弗罗默 1987）、信用评级的迁移与吸收态。',
              '埃伦费斯特的罐子（1907）：平稳分布是二项分布；回到"全在左罐"平均要等 $2^N$ 步——热平衡的统计解释。',
              '网上乱点的人：排名 = 长期停在各页的比例 = $M$ 的平稳分布。',
            ],
            next: '下一章：唯一的排名。有死胡同的网页、出不去的小圈子、来回跳的链，平稳分布可能不存在、不唯一、或者走不过去。佩龙与弗罗贝尼乌斯告诉我们：矩阵里的数全是正的时候，这些麻烦全都消失——这就是佩奇与布林加上"15% 随便跳"的原因。',
          });
        },
      },
    ],
  });
})();
