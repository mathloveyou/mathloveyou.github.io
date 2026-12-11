/* =========================================================
   《纵横》卷三 · 第七章 只留几项（低秩近似）
   ---------------------------------------------------------
   幕表：
    1 eigenfaces  story      一百张脸（西罗维奇与柯比 1987；特克与彭特兰 1991）
    2 image       lesson     一层一层叠出来（灰度图当矩阵，秩 k 近似）            → 卡 c7-store
    ＋ film       长镜头      只留几项（js/v3/films/f7-faces.js，插在 image 之后）
    3 spectrum    lesson     台阶一级比一级低（奇异值、能量、埃卡特—扬 1936）     → 卡 c7-energy、c7-eckart
    4 faces       lesson     平均脸与特征脸（两节：特征脸 · 用几个数认人）        → 卡 c7-eigenface
    5 video       world      计算机视觉：把背景和行人分开（坎德斯等 2011，鲁棒主成分分析）
    6 congress    world      政治学：国会里的一条线（普尔与罗森塔尔 1985）
    7 spectra     world      化学：混合物里有几种成分（比尔—朗伯定律，化学计量学）
    8 howmany     puzzle     要几层才认得出（横平竖直便宜，斜线贵）
    9 randomized  deep       不必算完整的 SVD（哈尔科、马丁松与特罗普 2011）
   10 quiz        challenge  低秩近似练习（3 星）
   11 milestone   reward     里程碑：只留两项
   色彩：原始数据 / 原图 金；重建 A_k、平均脸 + 特征脸 紫；误差 / 被扔掉的部分 朱；
         第一奇异方向 蓝、第二奇异方向 绿。灰度图本身画成黑白（0 黑 1 白），图框与标签按上面的颜色。
   数据全部在代码里程序生成（固定种子）：山水图、简笔人脸、监控录像、投票表、光谱都是示意数据；
   基因表用 LA.EUROPE()（示意）。window.Z7 把数据与画图小工具交给长镜头 f7-faces.js。
   规格见 zongheng/SPEC-v3.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'c7-store', chapter: 'faces', name: '存储量', formula: 'k\\,(m+n+1)\\quad\\text{对}\\quad mn', desc: '$m\\times n$ 的表只留 SVD 的前 $k$ 层：每层存 1 个奇异值、一列 $\\vec u$（$m$ 个数）、一行 $\\vec v^{\\mathsf T}$（$n$ 个数）。$k$ 远小于 $m$、$n$ 时，省下一大截。' });
  Book.card({ id: 'c7-energy', chapter: 'faces', name: '保留的比例', formula: '\\frac{\\sigma_1^2+\\cdots+\\sigma_k^2}{\\sigma_1^2+\\sigma_2^2+\\cdots+\\sigma_r^2}', desc: '各层两两垂直，所以所有格子的平方和 = 全部奇异值的平方和（勾股定理）。前 $k$ 层留下的就是这个比例；扔掉的 $\\sigma_{k+1}^2+\\cdots$ 恰好是误差的平方和。' });
  Book.card({ id: 'c7-eckart', chapter: 'faces', name: '埃卡特—扬定理', formula: '\\min_{\\operatorname{rank}B\\le k}\\|A-B\\|=\\|A-\\cb{A_k}\\|=\\sqrt{\\sigma_{k+1}^2+\\sigma_{k+2}^2+\\cdots}', desc: '在所有秩不超过 $k$ 的矩阵里，SVD 前 $k$ 层之和 $A_k$ 离 $A$ 最近（距离：各格之差的平方和再开方）。1936 年埃卡特与扬证明。' });
  Book.card({ id: 'c7-eigenface', chapter: 'faces', name: '平均脸 + 特征脸', formula: '\\cb{\\vec x}\\approx\\bar{\\vec x}+c_1\\ck{\\vec u_1}+c_2\\ci{\\vec u_2}+\\cdots+c_k\\vec u_k', desc: '许多张脸各拉成一列，减去平均脸 $\\bar{\\vec x}$ 再做 SVD：左奇异向量就是"特征脸"。一张脸只记 $k$ 个系数 $c_i=\\vec u_i\\cdot(\\vec x-\\bar{\\vec x})$；认人时比较系数，看离谁最近。' });

  /* 本章额外的样式（只用 style.css 里已有的变量；类名加 z7- 前缀） */
  if (!document.getElementById('css-z3-faces')) {
    document.head.appendChild(el('style', { id: 'css-z3-faces', text: [
      '.z7-q .num-input { margin: .2em 0 .4em; }',
      '.z7-q .quiz-opt .katex { font-size: .98em; }',
      '.z7-lg .lg.c-pa { --c: #E58FB8; }',
      '.z7-lg .lg.c-pb { --c: #A9C46A; }',
      '.z7-lg .lg.c-muted { --c: var(--muted); }',
      '.prose .seg.z7-guess { margin: .2em 0 .7em; flex-wrap: wrap; }',
      '.z7-mile .fig { margin: .4em 0 .8em; }',
    ].join('\n') }));
  }

  /* GEN-BEGIN ===========================================================
     数据：全部在代码里程序生成（固定种子，每次一样），不用外部图片。这一段不碰 DOM。
     ===================================================================== */
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const hyp = (a, b) => Math.sqrt(a * a + b * b);           // 比 Math.hypot 快得多
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  /** 示意的水墨山水：h 行 × w 列，行优先的 Float64Array（0 黑 1 白） */
  function landscape(w = 128, h = 96) {
    const A = new Float64Array(w * h);
    const mx = 0.735 * w, my = 0.235 * h, mr = 0.085 * h, horizon = 0.665 * h;
    const far = x => h * (0.405 + 0.06 * Math.sin(x / w * 7.1 + 1.0) + 0.03 * Math.sin(x / w * 19 + 0.4));
    const near = x => h * (0.50 + 0.085 * Math.sin(x / w * 4.4 + 2.5) + 0.028 * Math.sin(x / w * 23 + 1.3) + 0.012 * Math.sin(x / w * 61));
    const above = (X, Y) => {
      let v = mix(0.26, 0.8, Math.pow(Math.max(0, Y) / horizon, 1.25));
      const d = hyp(X - mx, Y - my);
      if (d > mr) v += 0.2 * Math.exp(-((d - mr) ** 2) / (2 * (mr * 1.4) ** 2));
      v = mix(v, 0.98, sm(mr + 0.7, mr - 0.7, d));
      const fy = far(X); v = mix(v, mix(0.5, 0.68, sm(fy, horizon, Y)), sm(fy - 0.6, fy + 0.6, Y) * 0.95);
      const ny = near(X); v = mix(v, mix(0.17, 0.46, sm(ny + 3, horizon + 1, Y)), sm(ny - 0.6, ny + 0.6, Y));
      return Math.min(1, v);
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const yy = y + 0.5, xx = x + 0.5;
      let v;
      if (yy < horizon) v = above(xx, yy);
      else {
        const dep = (yy - horizon) / (h - horizon), wob = 1.6 * Math.sin(yy * 1.3 + 0.7) * (0.3 + dep);
        v = above(xx + wob, 2 * horizon - yy) * mix(0.78, 0.55, dep);
        v += 0.035 * Math.sin(yy * 2.1 + 1.7 * Math.sin(xx * 0.19)) * (0.4 + dep);
        const streak = Math.exp(-((xx - mx) ** 2) / (2 * (1.6 + dep * 3) ** 2)) * (0.5 + 0.5 * Math.sin(yy * 2.1 + 1.7 * Math.sin(xx * 0.19)));
        v = mix(v, 0.85, 0.45 * streak * (1 - dep));
      }
      const bx = 0.3 * w, by = horizon + 0.12 * h, bw = 0.07 * w;                       // 小船
      const hull = Math.abs(xx - bx) < bw - (yy - by) * 1.4 && yy > by && yy < by + 0.032 * h;
      const mast = Math.abs(xx - bx + 0.012 * w) < 0.6 && yy > by - 0.075 * h && yy < by;
      const person = hyp(xx - bx - 0.022 * w, yy - by + 0.018 * h) < 0.022 * h;
      if (hull || mast || person) v = 0.08;
      const tx = 0.885 * w, base = 0.985 * h;                                            // 松树
      for (let k = 0; k < 4; k++) {
        const ty = base - 0.105 * h * k - 0.055 * h, half = (0.095 - 0.017 * k) * w, top = ty - 0.13 * h;
        if (yy < ty && yy > top && Math.abs(xx - tx) < half * (yy - top) / (ty - top)) v = 0.06 + 0.025 * k;
      }
      if (Math.abs(xx - tx) < 1.2 && yy > base - 0.06 * h) v = 0.07;
      A[y * w + x] = Math.max(0, Math.min(1, v));
    }
    return A;
  }

  /** 随机噪点（同样大小，用来对照：没有结构的图压缩不了） */
  function noiseImg(w = 128, h = 96, seed = 7) {
    const R = LA.rng(seed), A = new Float64Array(w * h);
    for (let i = 0; i < w * h; i++) A[i] = R();
    return A;
  }

  /** 趣题：一座塔（64×64，3×3 超采样抗锯齿）；deg 是整张图转的角度 */
  function pagoda(N = 64, deg = 0) {
    const th = deg * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
    const f = (u, v) => {
      let val = mix(0.86, 0.58, v);                                                   // 天
      if (hyp(u - 0.24, v - 0.28) < 0.08) val = 0.98;                        // 太阳
      if (v > 0.905) return 0.3;                                                      // 地
      const cx = 0.56, dx = Math.abs(u - cx);
      if (v > 0.845 && v <= 0.905 && dx < 0.21) return 0.08;                          // 台基
      for (let i = 0; i < 5; i++) {
        const bw = 0.12 - 0.019 * i, yb = 0.845 - 0.125 * i, yt = yb - 0.095;
        if (v > yt && v <= yb && dx < bw) {                                           // 塔身（中间一扇亮门）
          if (dx < 0.022 && v > yb - 0.06) return 0.72;
          return 0.08;
        }
        const ew = bw + 0.075, ex = (dx - bw) / 0.075, lift = ex > 0 ? 0.03 * ex * ex : 0;
        if (dx < ew && v > yt - 0.03 - lift && v <= yt + 0.002 - lift * 0.6) return 0.06; // 飞檐，两头翘起
      }
      const top = 0.845 - 0.125 * 4 - 0.095 - 0.03;
      if (dx < 0.009 && v > top - 0.13 && v <= top) return 0.06;                       // 塔刹
      for (let k = 0; k < 3; k++) if (hyp(u - cx, v - (top - 0.035 - 0.03 * k)) < 0.022 - 0.004 * k) return 0.06;
      return val;
    };
    const A = new Float64Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let acc = 0;
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
        const u0 = (x + (a + 0.5) / 3) / N - 0.5, v0 = (y + (b + 0.5) / 3) / N - 0.5;
        acc += f(c * u0 + s * v0 + 0.5, -s * u0 + c * v0 + 0.5);
      }
      A[y * N + x] = acc / 9;
    }
    return A;
  }

  /* ---------- 简笔脸 ---------- */
  const FW = 40, FH = 48, FP = FW * FH;
  /**
   * 一张简笔脸（FH 行 × FW 列）。身份参数 id（脸宽 fw、脸长 fh、眼距 es、眼高 ey、眼大 er、鼻长 nl、发际线 hl、肤色 skin、眼镜 glasses）
   * 与这一张照片的参数 ph（笑 smile、光照 light、眉 brow、张嘴 open）。
   */
  function face(id, ph) {
    const out = new Float64Array(FP), px = 2 / FW;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const u = ((x + 0.5) / FW) * 2 - 1, v = ((y + 0.5) / FH) * 2 - 1;
      const light = 1 + 0.42 * ph.light * u;
      let val = 0.34 + 0.06 * ph.light * u;
      const hx = u / id.fw, hy = (v - 0.06) / id.fh, hd = (hyp(hx, hy) - 1) * Math.min(id.fw, id.fh);
      const inHead = sm(px * 0.7, -px * 0.7, hd);
      const skin = id.skin * light * (1 - 0.18 * Math.max(0, hyp(hx, hy) - 0.6));
      val = mix(val, skin, inHead);
      const hairTop = (hyp(u / (id.fw * 1.06), (v - 0.02) / (id.fh * 1.05)) - 1) * id.fw;
      const hair = sm(px * 0.7, -px * 0.7, hairTop) * sm(id.hl + px, id.hl - px, v + 0.04 * Math.cos(u * 3));
      val = mix(val, 0.12 + 0.05 * ph.light * u, hair);
      for (let sg = -1; sg <= 1; sg += 2) {
        const dx = u - sg * id.es, dy = v - id.ey;
        const ed = (hyp(dx / id.er, dy / (id.er * 0.78)) - 1) * id.er;
        val = mix(val, 0.1, sm(px * 0.6, -px * 0.6, ed) * inHead);
        const by = id.ey - id.er * 1.5 - 0.06 * ph.brow - 0.03, tilt = -0.25 * ph.brow * sg;
        const bd = Math.abs(dy + (id.ey - by) - tilt * dx) - 0.022;
        if (Math.abs(dx) < id.er * 1.25) val = mix(val, 0.14, sm(px * 0.6, -px * 0.6, bd) * inHead);
        if (id.glasses) {
          const gd = Math.abs(hyp(dx, dy) - id.er * 1.75) - 0.016;
          val = mix(val, 0.2, sm(px * 0.6, -px * 0.6, gd) * inHead);
        }
      }
      if (id.glasses) {
        const bd = Math.max(Math.abs(v - id.ey + 0.02) - 0.016, Math.abs(u) - (id.es - id.er * 1.75));
        val = mix(val, 0.2, sm(px * 0.6, -px * 0.6, bd) * inHead);
      }
      const nd = Math.max(Math.abs(u + 0.04 * ph.light) - 0.025, Math.abs(v - (id.ey + id.nl / 2 + 0.05)) - id.nl / 2);
      val = mix(val, skin * 0.62, sm(px * 0.6, -px * 0.6, nd) * inHead);
      const my = id.ey + id.nl + 0.21, mw = 0.24 + 0.06 * ph.smile;
      if (Math.abs(u) < mw + px) {
        const cy = my - 0.2 * ph.smile * ((u / mw) ** 2 - 0.35);
        const md = Math.abs(v - cy) - (0.032 + 0.07 * ph.open * (1 - (u / mw) ** 2));
        val = mix(val, 0.13, sm(px * 0.6, -px * 0.6, md) * sm(mw + px * 0.5, mw - px * 0.5, Math.abs(u)) * inHead);
      }
      out[y * FW + x] = Math.max(0, Math.min(1, val));
    }
    return out;
  }
  const randPhoto = R => ({ smile: R() * 2 - 1, light: R() * 2 - 1, brow: R() * 2 - 1, open: R() < 0.3 ? R() : 0 });

  /* ---------- 秩一层与重建（图像都是行优先的 Float64Array） ---------- */
  /** 图像矩阵（m 行 × n 列）的 SVD：A = Σ σ_t u_t v_tᵀ；u_t 长 m，v_t 长 n */
  function svdImage(data, m, n) {
    const t0 = now();
    const rows = [];
    for (let i = 0; i < m; i++) rows.push(Array.from(data.subarray(i * n, i * n + n)));
    let U, V, S;
    // 单边雅可比的用时 ∝ 列数² × 行数：让列数取较小的一边
    if (m >= n) { const d = LA.svd(rows); U = d.U; V = d.V; S = d.S; }
    else { const d = LA.svd(LA.T(rows)); U = d.V; V = d.U; S = d.S; }
    const r = S.length;
    const u = [], v = [];
    for (let t = 0; t < r; t++) { u.push(Float64Array.from(U, row => row[t])); v.push(Float64Array.from(V, row => row[t])); }
    let total = 0; for (let i = 0; i < m * n; i++) total += data[i] * data[i];
    return { m, n, r, S, u, v, data, total, ms: now() - t0, rec: [new Float32Array(m * n)], lay: [] };
  }
  /** 第 t 层（从 0 数）σ_t u_t v_tᵀ */
  function layer(d, t) {
    if (d.lay[t]) return d.lay[t];
    const { m, n } = d, out = new Float32Array(m * n), s = d.S[t], u = d.u[t], v = d.v[t];
    for (let i = 0; i < m; i++) { const a = s * u[i]; for (let j = 0; j < n; j++) out[i * n + j] = a * v[j]; }
    return (d.lay[t] = out);
  }
  /** 前 k 层之和 A_k（逐层累加并缓存） */
  function recon(d, k) {
    k = Math.max(0, Math.min(d.r, Math.round(k)));
    if (d.rec[k]) return d.rec[k];
    let j = k; while (!d.rec[j]) j--;
    for (let t = j; t < k; t++) {
      const prev = d.rec[t], L = layer(d, t), out = new Float32Array(prev.length);
      for (let i = 0; i < out.length; i++) out[i] = prev[i] + L[i];
      d.rec[t + 1] = out;
    }
    return d.rec[k];
  }
  /** 只用指定的几层（趣味实验：随便挑几层） */
  function reconSet(d, set) {
    const out = new Float32Array(d.m * d.n);
    set.forEach(t => { const L = layer(d, t); for (let i = 0; i < out.length; i++) out[i] += L[i]; });
    return out;
  }
  const energy = (d, k) => { let s = 0; for (let t = 0; t < k && t < d.r; t++) s += d.S[t] * d.S[t]; return s / d.total; };
  /** 前 k 层的相对误差 ‖A − A_k‖ / ‖A‖ */
  const relErr = (d, k) => Math.sqrt(Math.max(0, 1 - energy(d, k)));
  /** 保留 frac 的能量最少要几层 */
  const kFor = (d, frac) => { let s = 0; for (let t = 0; t < d.r; t++) { s += d.S[t] * d.S[t]; if (s / d.total >= frac) return t + 1; } return d.r; };

  /**
   * "又高又瘦"的表（P 行、N 列，P ≫ N）的 SVD：特克与彭特兰的小窍门——
   * 不分解 P×P 的大矩阵，只分解 N×N 的 AᵀA（它的特征向量是 V、特征值是 σ²），再用 u = Av/σ。
   * cols：N 个长 P 的 Float64Array（A 的各列）。
   */
  function svdTall(cols, kMax) {
    const N = cols.length, P = cols[0].length, G = Array.from({ length: N }, () => new Array(N).fill(0));
    for (let a = 0; a < N; a++) for (let b = a; b < N; b++) { let s = 0; const x = cols[a], y = cols[b]; for (let i = 0; i < P; i++) s += x[i] * y[i]; G[a][b] = G[b][a] = s; }
    const e = LA.eigSym(G), K = Math.min(kMax || N, N);
    const S = e.values.map(l => Math.sqrt(Math.max(0, l)));
    const U = [];
    for (let j = 0; j < K; j++) {
      const u = new Float64Array(P);
      if (S[j] > 1e-9) { for (let k = 0; k < N; k++) { const w = e.vectors[k][j] / S[j]; if (w) { const x = cols[k]; for (let i = 0; i < P; i++) u[i] += w * x[i]; } } }
      U.push(u);
    }
    return { S, U, V: e.vectors };
  }

  /** 人脸数据：12 个人 × 5 张（训练），平均脸、特征脸、档案；另有 120 张新照片用来测认人的正确率 */
  let FACES = null;
  function faces() {
    if (FACES) return FACES;
    const t0 = now(), R = LA.rng(1991);
    const people = Array.from({ length: 12 }, (_, i) => ({
      fw: 0.6 + 0.16 * R(), fh: 0.74 + 0.12 * R(), es: 0.26 + 0.1 * R(), ey: -0.1 + 0.1 * R(), er: 0.075 + 0.04 * R(),
      nl: 0.14 + 0.12 * R(), hl: -0.52 + 0.16 * R(), skin: 0.66 + 0.2 * R(), glasses: i % 4 === 2,
    }));
    const photos = [];
    people.forEach((id, pi) => { for (let k = 0; k < 5; k++) { const ph = randPhoto(R); photos.push({ pi, ph, x: face(id, ph) }); } });
    const N = photos.length, mean = new Float64Array(FP);
    photos.forEach(q => { for (let i = 0; i < FP; i++) mean[i] += q.x[i] / N; });
    const cols = photos.map(q => q.x.map((v, i) => v - mean[i]));
    const d = svdTall(cols, 40), KMAX = d.U.length;
    let total = 0; d.S.forEach(s => { total += s * s; });
    const coef = (x, k = KMAX) => { const c = new Float64Array(k); for (let j = 0; j < k; j++) { const u = d.U[j]; let s = 0; for (let i = 0; i < FP; i++) s += (x[i] - mean[i]) * u[i]; c[j] = s; } return c; };
    photos.forEach(q => { q.c = coef(q.x); });
    // 档案：每个人 5 张照片系数的平均
    const files = people.map((_, pi) => { const f = new Float64Array(KMAX); const own = photos.filter(q => q.pi === pi); own.forEach(q => { for (let j = 0; j < KMAX; j++) f[j] += q.c[j] / own.length; }); return f; });
    const R2 = LA.rng(2024), tests = [];
    for (let s = 0; s < 120; s++) { const pi = Math.floor(R2() * 12), ph = randPhoto(R2), x = face(people[pi], ph); tests.push({ pi, ph, x, c: coef(x) }); }
    const nearest = (c, k) => { let best = 0, bd = Infinity; files.forEach((f, i) => { let s = 0; for (let j = 0; j < k; j++) s += (f[j] - c[j]) ** 2; if (s < bd) { bd = s; best = i; } }); return { who: best, dist: Math.sqrt(bd) }; };
    const accuracy = k => tests.reduce((s, q) => s + (nearest(q.c, k).who === q.pi ? 1 : 0), 0) / tests.length;
    const rebuild = (c, k) => { const out = Float64Array.from(mean); for (let j = 0; j < k; j++) { const a = c[j], u = d.U[j]; for (let i = 0; i < FP; i++) out[i] += a * u[i]; } return out; };
    // 不减平均脸时的第一个奇异向量（挑战题用）
    const raw = svdTall(photos.map(q => q.x), 1).U[0];
    // 每张特征脸和"画脸参数"的相关系数（我们知道每张脸是怎么画的，所以能核对它管什么）
    const PARAMS = [['光照方向', q => q.ph.light], ['笑容', q => q.ph.smile], ['眉毛', q => q.ph.brow], ['张嘴', q => q.ph.open],
      ['肤色', q => people[q.pi].skin], ['发际线', q => people[q.pi].hl], ['眼镜', q => (people[q.pi].glasses ? 1 : 0)], ['脸宽', q => people[q.pi].fw],
      ['脸长', q => people[q.pi].fh], ['眼距', q => people[q.pi].es], ['眼睛大小', q => people[q.pi].er], ['眼睛高低', q => people[q.pi].ey], ['鼻长', q => people[q.pi].nl]];
    const corr = (a, b) => { const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n; let ab = 0, aa = 0, bb = 0; for (let i = 0; i < n; i++) { ab += (a[i] - ma) * (b[i] - mb); aa += (a[i] - ma) ** 2; bb += (b[i] - mb) ** 2; } return aa && bb ? ab / Math.sqrt(aa * bb) : 0; };
    const labels = d.U.slice(0, 8).map((_, j) => {
      const cj = photos.map(q => q.c[j]);
      return PARAMS.map(([name, g]) => ({ name, r: corr(cj, photos.map(g)) })).sort((a, b) => Math.abs(b.r) - Math.abs(a.r))[0];
    });
    FACES = { people, photos, N, mean, U: d.U, S: d.S, total, KMAX, coef, files, tests, nearest, accuracy, rebuild, raw, labels, ms: now() - t0 };
    return FACES;
  }

  /* ---------- 监控录像（示意）：40×30 像素、36 帧 ---------- */
  const VW = 40, VH = 30, VF = 36;
  function video() {
    const bg = new Float64Array(VW * VH);
    for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
      const xx = x + 0.5, yy = y + 0.5;
      let v = mix(0.62, 0.78, yy / VH);
      const b1 = xx > 2 && xx < 14 && yy > 6, b2 = xx > 16 && xx < 25 && yy > 3, b3 = xx > 27 && xx < 38 && yy > 9;
      if (b1) v = 0.42; if (b2) v = 0.33; if (b3) v = 0.47;
      if ((b1 || b2 || b3) && yy < 21 && Math.floor(xx) % 3 === 1 && Math.floor(yy) % 3 === 1) v = 0.82;
      if (yy > 21) { v = 0.25; if (yy > 25.5 && yy < 26.5 && Math.floor(xx / 3) % 2 === 0) v = 0.72; }
      if (Math.abs(xx - 30) < 0.6 && yy > 12 && yy < 22) v = 0.12;
      if (hyp(xx - 31, yy - 12) < 1.3) v = 0.95;
      bg[y * VW + x] = v;
    }
    const frames = [], masks = [], gains = [];
    for (let t = 0; t < VF; t++) {
      const g = 1 + 0.1 * Math.sin(t / VF * Math.PI * 2 * 1.3);                 // 云影：整幅画面一起变亮、变暗
      const f = new Float64Array(VW * VH), mask = new Uint8Array(VW * VH);
      for (let i = 0; i < f.length; i++) f[i] = bg[i] * g;
      const p1 = -2 + (VW + 4) * t / (VF - 1), p2 = VW + 1 - (VW + 2) * U.clamp((t - 10) / (VF - 11), 0, 1) * 1.0;
      const cx = VW + 6 - (VW + 14) * t / (VF - 1);
      for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
        const xx = x + 0.5, yy = y + 0.5, i = y * VW + x;
        for (const [px, py, step] of [[p1, 15.5, t % 2], [p2, 16.5, (t + 1) % 2]]) {
          const body = Math.abs(xx - px) < 1.1 && yy > py && yy < py + 5.5;
          const head = hyp(xx - px, yy - py + 0.4) < 1.3;
          const leg = yy > py + 5 && yy < py + 7.5 && Math.abs(xx - px + (step ? 0.9 : -0.9)) < 0.6;
          if (body || head || leg) { f[i] = 0.06; mask[i] = 1; }
        }
        const car = (xx > cx - 4.5 && xx < cx + 4.5 && yy > 22.3 && yy < 25) || (xx > cx - 2.5 && xx < cx + 2.8 && yy > 20.3 && yy < 22.5);
        const wheel = hyp(xx - cx + 2.7, yy - 25.1) < 1 || hyp(xx - cx - 2.7, yy - 25.1) < 1;
        if (car) { f[i] = 0.92; mask[i] = 1; }
        if (wheel) { f[i] = 0.04; mask[i] = 1; }
      }
      frames.push(f); masks.push(mask); gains.push(g);
    }
    return { frames, masks, gains, bg };
  }
  /** 对 P×F 的表做"奇异值收缩"（SVT）：σ → max(σ − τ, 0)；借助 F×F 的 MᵀM */
  function svt(M, P, F, tau) {
    const G = Array.from({ length: F }, () => new Array(F).fill(0));
    for (let i = 0; i < P; i++) { const r = M[i]; for (let a = 0; a < F; a++) { const ra = r[a]; if (!ra) continue; const Ga = G[a]; for (let b = a; b < F; b++) Ga[b] += ra * r[b]; } }
    for (let a = 0; a < F; a++) for (let b = 0; b < a; b++) G[a][b] = G[b][a];
    const e = LA.eigSym(G), out = Array.from({ length: P }, () => new Float64Array(F));
    let rank = 0;
    for (let j = 0; j < F; j++) {
      const s = Math.sqrt(Math.max(0, e.values[j]));
      if (s <= tau) break;
      rank++;
      const f = (s - tau) / s, vj = e.vectors.map(row => row[j]);
      for (let i = 0; i < P; i++) { const r = M[i]; let av = 0; for (let k = 0; k < F; k++) av += r[k] * vj[k]; av *= f; if (!av) continue; const o = out[i]; for (let k = 0; k < F; k++) o[k] += av * vj[k]; }
    }
    return { L: out, rank, s1: Math.sqrt(Math.max(0, e.values[0])) };
  }
  /**
   * 鲁棒主成分分析（主成分追踪，非精确增广拉格朗日法）：M = L（低秩）+ S（稀疏）。
   * λ = 1/√max(P, F)（坎德斯等人建议的取值）。
   */
  function pcp(M, P, F) {
    const t0 = now(), lam = 1 / Math.sqrt(Math.max(P, F));
    let fro = 0, inf = 0;
    M.forEach(r => r.forEach(v => { fro += v * v; inf = Math.max(inf, Math.abs(v)); }));
    fro = Math.sqrt(fro);
    const n2 = svt(M, P, F, Infinity).s1;
    const Y = M.map(r => r.map(v => v / Math.max(n2, inf / lam)));
    let mu = 1.25 / n2, S = M.map(r => new Float64Array(F)), L = null, rank = 0, it = 0;
    for (it = 1; it <= 40; it++) {
      const T = M.map((r, i) => r.map((v, j) => v - S[i][j] + Y[i][j] / mu));
      const o = svt(T, P, F, 1 / mu); L = o.L; rank = o.rank;
      const th = lam / mu;
      S = M.map((r, i) => r.map((v, j) => { const x = v - L[i][j] + Y[i][j] / mu; return x > th ? x - th : x < -th ? x + th : 0; }));
      let err = 0;
      for (let i = 0; i < P; i++) for (let j = 0; j < F; j++) { const z = M[i][j] - L[i][j] - S[i][j]; Y[i][j] += mu * z; err += z * z; }
      mu *= 1.6;
      if (Math.sqrt(err) / fro < 1e-5) break;
    }
    return { L, S, rank, iters: it, ms: now() - t0 };
  }
  let VID = null;
  function videoData() {
    if (VID) return VID;
    const v = video(), P = VW * VH;
    const M = Array.from({ length: P }, (_, i) => Float64Array.from(v.frames, f => f[i]));
    // 只留前 1 项
    const d = svdTall(v.frames.map(f => Float64Array.from(f)), 1);
    const u = d.U[0], s = d.S[0], vv = d.V.map(r => r[0]);
    const L1 = Array.from({ length: P }, (_, i) => Float64Array.from(vv, x => s * u[i] * x));
    VID = { v, M, P, L1, S1: M.map((r, i) => r.map((x, j) => x - L1[i][j])), rob: null };
    return VID;
  }
  function videoRobust() { const D = videoData(); if (!D.rob) D.rob = pcp(D.M, D.P, VF); return D.rob; }

  /* ---------- 国会表决（示意）：60 位议员 × 80 项议案 ---------- */
  function votes(pol) {
    const R = LA.rng(1985), n = 60, m = 80;
    const legs = Array.from({ length: n }, (_, i) => { const party = i % 2; return { party, x: (party ? 1 : -1) * pol * 0.6 + LA.gauss(R) * 0.34, y: LA.gauss(R) * 0.6 }; });
    const bills = Array.from({ length: m }, () => ({ c: (R() * 2 - 1) * 0.95, s: R() < 0.5 ? 1 : -1, w2: R() < 0.2 ? (R() * 2 - 1) * 1.2 : 0 }));
    const Vt = legs.map(l => bills.map(b => (b.s * (l.x - b.c) + b.w2 * l.y + 0.3 * LA.gauss(R) > 0 ? 1 : -1)));
    const mu = bills.map((_, j) => Vt.reduce((s, r) => s + r[j], 0) / n);
    const Z = Vt.map(r => r.map((v, j) => v - mu[j]));
    const d = LA.svd(LA.T(Z));                              // Zᵀ（80×60）= U S Vᵀ：V 的列给议员，U 的列给议案
    let total = 0; d.S.forEach(s => { total += s * s; });
    const xLeg = d.V.map(r => r[0]), xBill = d.U.map(r => r[0]), s1 = d.S[0];
    let hit = 0;
    Vt.forEach((r, i) => r.forEach((v, j) => { const pred = mu[j] + s1 * xLeg[i] * xBill[j]; if ((pred >= 0 ? 1 : -1) === v) hit++; }));
    let base = 0;
    Vt.forEach(r => r.forEach((v, j) => { if ((mu[j] >= 0 ? 1 : -1) === v) base++; }));
    return { n, m, legs, bills, V: Vt, S: d.S, total, share: d.S.map(s => s * s / total), xLeg, xBill, acc: hit / (n * m), base: base / (n * m) };
  }

  /* ---------- 光谱（示意）：24 个样品 × 120 个波长 ---------- */
  const PURE = [[455, 26, 1.0], [505, 30, 0.85], [548, 24, 0.95], [600, 34, 0.8], [640, 22, 0.7]];
  const WL = Array.from({ length: 120 }, (_, i) => 400 + i * 300 / 119);
  function spectra(nComp, noise, seed = 1852) {
    const R = LA.rng(seed + nComp * 7), pure = PURE.slice(0, nComp).map(([c, w, h]) => WL.map(l => h * Math.exp(-((l - c) ** 2) / (2 * w * w))));
    const conc = Array.from({ length: 24 }, () => pure.map(() => 0.15 + 0.85 * R()));
    const RN = LA.rng(seed + 99);
    const X = conc.map(cs => WL.map((_, k) => cs.reduce((s, c, j) => s + c * pure[j][k], 0) + noise * LA.gauss(RN)));
    const d = LA.svd(LA.T(X));
    const floor = noise * (Math.sqrt(24) + Math.sqrt(120));                // 纯噪声的奇异值大约不超过 ε(√m + √n)
    const est = d.S.filter(s => s > 1.6 * floor).length;
    return { pure, conc, X, S: d.S, floor, est, nComp };
  }

  /* ---------- 随机化 SVD（哈尔科、马丁松、特罗普 2011） ---------- */
  /**
   * A：n 行（每行 Float64Array，长 m）。ℓ 个随机方向，q 轮幂迭代。
   * 返回 { S, U（n×ℓ，按列）, V（m×ℓ，按列）, ms }。
   */
  function rsvd(A, l, q, seed) {
    const t0 = now(), n = A.length, m = A[0].length, R = LA.rng(seed || 11);
    const mulA = X => { const L = X[0].length, out = Array.from({ length: n }, () => new Float64Array(L)); for (let i = 0; i < n; i++) { const r = A[i], o = out[i]; for (let k = 0; k < m; k++) { const a = r[k]; if (!a) continue; const x = X[k]; for (let j = 0; j < L; j++) o[j] += a * x[j]; } } return out; };
    const mulAt = Y => { const L = Y[0].length, out = Array.from({ length: m }, () => new Float64Array(L)); for (let i = 0; i < n; i++) { const r = A[i], y = Y[i]; for (let k = 0; k < m; k++) { const a = r[k]; if (!a) continue; const o = out[k]; for (let j = 0; j < L; j++) o[j] += a * y[j]; } } return out; };
    const orth = Y => { const L = Y[0].length, N = Y.length; for (let j = 0; j < L; j++) { for (let i = 0; i < j; i++) { let c = 0; for (let t = 0; t < N; t++) c += Y[t][i] * Y[t][j]; for (let t = 0; t < N; t++) Y[t][j] -= c * Y[t][i]; } let s = 0; for (let t = 0; t < N; t++) s += Y[t][j] * Y[t][j]; s = Math.sqrt(s) || 1; for (let t = 0; t < N; t++) Y[t][j] /= s; } return Y; };
    const Om = Array.from({ length: m }, () => Float64Array.from({ length: l }, () => LA.gauss(R)));
    let Q = orth(mulA(Om));
    for (let k = 0; k < q; k++) Q = orth(mulA(orth(mulAt(Q))));
    const Bt = mulAt(Q);                                              // m × ℓ：Bᵀ = AᵀQ
    const d = LA.svd(Bt.map(r => Array.from(r)));                     // Bᵀ = U′ S V′ᵀ ⇒ A ≈ Q B = (Q V′) S U′ᵀ
    const Uc = [], Vc = [];
    for (let j = 0; j < d.S.length; j++) {
      const u = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let t = 0; t < l; t++) s += Q[i][t] * d.V[t][j]; u[i] = s; }
      Uc.push(u); Vc.push(Float64Array.from(d.U, r => r[j]));
    }
    return { S: d.S, U: Uc, V: Vc, ms: now() - t0 };
  }
  /** 终章的基因表（示意数据）：标准化后的 n×m 表与它的总方差 */
  let GENE = null;
  function gene() {
    if (GENE) return GENE;
    const E = LA.EUROPE(), n = E.G.length, m = E.G[0].length;
    const Z = E.G.map(r => Float64Array.from(r));
    for (let l = 0; l < m; l++) {
      let mu = 0; for (let i = 0; i < n; i++) mu += Z[i][l]; mu /= n;
      let v = 0; for (let i = 0; i < n; i++) v += (Z[i][l] - mu) ** 2;
      const sd = Math.sqrt(v / n) || 1; for (let i = 0; i < n; i++) Z[i][l] = (Z[i][l] - mu) / sd;
    }
    let total = 0; Z.forEach(r => r.forEach(v => { total += v * v; }));
    GENE = { E, Z, n, m, total };
    return GENE;
  }
  /* GEN-END */

  /* =========================================================
     画图小工具（画在 Plot 的画布上，像素坐标）
     ========================================================= */
  const GR0 = [13, 15, 21], GR1 = [240, 236, 226];
  const PARTY = ['#E58FB8', '#A9C46A'];
  function rgbOf(c) {
    const s = String(c || '').trim();
    let m = /^#([0-9a-f]{6})$/i.exec(s);
    if (m) { const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(s);
    return m ? [+m[1], +m[2], +m[3]] : [255, 122, 92];
  }
  const cache = new WeakMap();
  /**
   * 把一张 w×h 的图（行优先数组）变成一张小画布（按数组缓存）。mode：
   *   'gray'：0 黑 1 白；'signed'：0 是中灰，±scale 对应白 / 黑；'err'：|值|×scale 越大越朱（0 是黑）
   */
  function imgCanvas(data, w, h, mode = 'gray', scale = 1) {
    const acc = Theme.stage.accent || '#FF7A5C';
    const key = mode + ':' + scale + ':' + w + 'x' + h + (mode === 'err' ? acc : '');
    let m = cache.get(data);
    if (!m) { m = new Map(); cache.set(data, m); }
    let cv = m.get(key);
    if (cv) return cv;
    cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), im = g.createImageData(w, h), D = im.data, A = rgbOf(acc);
    for (let i = 0; i < w * h; i++) {
      const v = data[i];
      if (mode === 'err') {
        const t = Math.min(1, Math.abs(v) * scale);
        D[4 * i] = GR0[0] + (A[0] - GR0[0]) * t; D[4 * i + 1] = GR0[1] + (A[1] - GR0[1]) * t; D[4 * i + 2] = GR0[2] + (A[2] - GR0[2]) * t;
      } else {
        let t = mode === 'signed' ? 0.5 + 0.5 * v / scale : v;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        D[4 * i] = GR0[0] + (GR1[0] - GR0[0]) * t; D[4 * i + 1] = GR0[1] + (GR1[1] - GR0[1]) * t; D[4 * i + 2] = GR0[2] + (GR1[2] - GR0[2]) * t;
      }
      D[4 * i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    if (m.size > 6) m.delete(m.keys().next().value);
    m.set(key, cv);
    return cv;
  }
  /** 在像素矩形里画一张图。o: { mode, scale, alpha, frame（色名）, label, lw, smooth, dash } */
  function blit(p, data, w, h, r, o = {}) {
    const a = o.alpha != null ? o.alpha : 1;
    if (!data || a <= 0.002) return;
    const cv = imgCanvas(data, w, h, o.mode, o.scale);
    p.px(c => {
      c.globalAlpha *= a;
      c.imageSmoothingEnabled = !!o.smooth;
      c.drawImage(cv, r.x, r.y, r.w, r.h);
      if (o.frame) {
        c.strokeStyle = Theme.c[o.frame] || o.frame; c.lineWidth = o.lw || 1.5;
        if (o.dash) c.setLineDash(o.dash);
        c.strokeRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2);
        c.setLineDash([]);
      }
    });
    if (o.label) p.labelPx(o.label, r.x, r.y - 9, { size: 11.5, weight: '600', color: Theme.c[o.frame] || Theme.c.ink2, alpha: a });
  }
  /** 在 (x, y, w, h) 里放一个宽高比为 asp（宽 / 高）的矩形，居中 */
  function fit(x, y, w, h, asp, alignX = 0.5) {
    let W = w, H = w / asp;
    if (H > h) { H = h; W = h * asp; }
    return { x: Math.round(x + (w - W) * alignX), y: Math.round(y + (h - H) / 2), w: Math.round(W), h: Math.round(H) };
  }
  const inR = (r, px, py) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  /**
   * 奇异值台阶（对数纵轴）。o: { n, color(i) → 色或 null, outline, floor, lo, hi, label, values（直接给要画的数）}
   * 返回 { x(i) 中心, bw, at(px) → 序号 }
   */
  function steps(p, r, S, o = {}) {
    const c = C(), n = Math.min(o.n || S.length, S.length);
    const vals = S.slice(0, n).map(s => Math.max(s, 1e-12));
    const hi = o.hi || Math.max(...vals) * 1.4, lo = o.lo || Math.max(Math.min(...vals) / 1.6, hi * 1e-4);
    const Y = v => r.y + r.h - (Math.log(Math.max(v, lo)) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) * r.h;
    const bw = r.w / n;
    p.px(g => {
      g.strokeStyle = Theme.a('ink2', 0.5); g.lineWidth = 1;
      g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x, r.y + r.h); g.lineTo(r.x + r.w, r.y + r.h); g.stroke();
      // 每 10 倍一道淡线
      for (let e = Math.ceil(Math.log10(lo)); e <= Math.floor(Math.log10(hi)); e++) {
        const y = Y(Math.pow(10, e));
        g.strokeStyle = Theme.a('ink2', 0.12); g.beginPath(); g.moveTo(r.x, y + 0.5); g.lineTo(r.x + r.w, y + 0.5); g.stroke();
      }
      vals.forEach((v, i) => {
        const col = o.color ? o.color(i) : c.blue, x0 = r.x + i * bw + Math.max(0.5, bw * 0.12), w0 = Math.max(1, bw * 0.76), y = Y(v);
        if (col) { g.fillStyle = Theme.a(col, 0.85); g.fillRect(x0, y, w0, r.y + r.h - y); }
        else { g.strokeStyle = Theme.a('ink2', 0.45); g.lineWidth = 1; g.strokeRect(x0 + 0.5, y + 0.5, w0 - 1, r.y + r.h - y - 1); }
      });
      if (o.floor) {
        const y = Y(o.floor);
        g.strokeStyle = c.accent; g.setLineDash([4, 4]); g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(r.x, y); g.lineTo(r.x + r.w, y); g.stroke(); g.setLineDash([]);
      }
    });
    for (let e = Math.ceil(Math.log10(lo)); e <= Math.floor(Math.log10(hi)); e++) {
      const y = Y(Math.pow(10, e));
      if (y > r.y + 6 && y < r.y + r.h - 4) p.labelPx(e === 0 ? '1' : e === 1 ? '10' : e === 2 ? '100' : '10' + String(e).replace('-', '⁻').replace(/\d/g, ch => '⁰¹²³⁴⁵⁶⁷⁸⁹'[ch]), r.x - 5, y, { align: 'right', size: 10, num: true, color: c.muted });
    }
    if (o.label) p.labelPx(o.label, r.x + 4, r.y - 8, { size: 11, color: c.muted });
    const tick = n <= 12 ? 1 : n <= 32 ? 5 : 10;
    for (let i = tick; i <= n; i += tick) p.labelPx(String(i), r.x + (i - 0.5) * bw, r.y + r.h + 9, { align: 'center', size: 10, num: true, color: c.muted });
    if (tick > 1) p.labelPx('1', r.x + 0.5 * bw, r.y + r.h + 9, { align: 'center', size: 10, num: true, color: c.muted });
    return { x: i => r.x + (i + 0.5) * bw, bw, Y, at: px => Math.floor((px - r.x) / bw) };
  }
  const more = (ctx, text, els) => { els = [].concat(els); if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const pct = (v, d = 1) => U.fmt(v * 100, d, { fixed: true }) + '%';
  const num = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  /* ---------- 共用的数据（第一次用到时才算，之后复用） ---------- */
  const DATA = {};
  const land = () => DATA.land || (DATA.land = svdImage(landscape(128, 96), 96, 128));
  const noise = () => DATA.noise || (DATA.noise = svdImage(noiseImg(128, 96, 7), 96, 128));
  const pag = deg => DATA['pag' + deg] || (DATA['pag' + deg] = svdImage(pagoda(64, deg), 64, 64));
  /** 误差 A − A_k（缓存） */
  function errImg(d, k) {
    d.err = d.err || [];
    if (d.err[k]) return d.err[k];
    const R = recon(d, k), out = new Float32Array(R.length);
    for (let i = 0; i < out.length; i++) out[i] = d.data[i] - R[i];
    return (d.err[k] = out);
  }
  const maxAbs = a => { let m = 0; for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > m) m = v; } return m || 1; };

  window.Z7 = { land, recon, layer, energy, relErr, errImg, faces, imgCanvas, blit, fit, steps, maxAbs, FW, FH, pct };

  Book.chapter({
    id: "faces",
    title: "只留几项",
    subtitle: "低秩近似",
    blurb: "一张照片、一张脸，只留前几个奇异值就认得出。",
    question: "一张照片有几十万个像素。**能不能只记住少数几个\"成分\"，就把它大致还原？**",
    outro: "只留前 k 个奇异值，就是最好的秩 k 近似（埃卡特—扬定理）：最重要的信息，集中在最大的几个奇异值里。",
    scenes: [
      /* ================= 1 叙事：一百张脸 ================= */
      {
        id: 'eigenfaces', kind: 'story', title: '一百张脸',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1987 年，布朗大学的应用数学家**西罗维奇**（Lawrence Sirovich）和**柯比**（Michael Kirby）做了一个实验：把一百来张人脸照片，每张都看成一长串像素的亮度——一个很长很长的向量。',
            '他们求出这批脸的主成分，发现每张脸都可以写成"平均脸"加上若干张"特征图"的组合：**几十张**就够把一张脸大致还原出来。一张照片有上万个像素，记几十个数就够了。',
            '1991 年，麻省理工学院媒体实验室的**特克**（Matthew Turk）与**彭特兰**（Alex Pentland）把这些图叫作"特征脸"（eigenfaces），并用它们**认人**：把新照片投影到特征脸上，得到一组系数，看它离谁的系数最近。',
            '为什么行得通？人脸彼此太像了：眼睛、鼻子、嘴总在差不多的位置。在上万维的空间里，所有的脸都挤在一个低维"子空间"的附近，几个方向就描述得差不多。',
            '右图是 12 张程序画出的简笔脸（示意）：脸宽、眼距、发际线、笑容、光照各不相同。点一点，挑几张求平均——每个像素取平均值，得到的仍然像一张脸。',
            '这一章回答：为什么"只留前几项"就够，留几项、丢掉多少。终章那张基因表也是这样：几百个人、几百个位点，真正起作用的只有前两项。',
          ]);

          const F = faces();
          const shown = F.people.map((_, pi) => F.photos[pi * 5]);
          const pick = new Set(shown.map((_, i) => i));
          let avg = new Float64Array(FP);
          function recompute() {
            avg = new Float64Array(FP);
            const n = pick.size;
            if (n) pick.forEach(i => { const x = shown[i].x; for (let j = 0; j < FP; j++) avg[j] += x[j] / n; });
          }
          recompute();
          const geo = p => {
            const gx = 8, gy = 24, gw = p.W * 0.6, gh = p.H - 32, cw = gw / 4, ch = gh / 3;
            const cells = shown.map((_, i) => fit(gx + (i % 4) * cw + 3, gy + Math.floor(i / 4) * ch + 3, cw - 6, ch - 14, FW / FH));
            const big = fit(p.W * 0.64, 30, p.W * 0.34, p.H - 44, FW / FH);
            return { cells, big };
          };
          const Fg = W.figure(fig, { title: '十二张简笔脸，和它们的平均（示意）', legend: [['gold', '选中的脸'], ['violet', '平均脸']] });
          const p = new Plot(Fg.body, {
            height: w => U.clamp(w * 0.56, 220, 340), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), g = geo(p);
              p.labelPx('点一张脸：选上 / 去掉', 8, 11, { size: 11, color: c.muted });
              g.cells.forEach((r, i) => {
                const on = pick.has(i);
                blit(p, shown[i].x, FW, FH, r, { frame: on ? 'gold' : null, alpha: on ? 1 : 0.32, lw: 1.4 });
                p.labelPx(String(i + 1), r.x + r.w / 2, r.y + r.h + 7, { align: 'center', size: 10, num: true, color: on ? c.gold : c.muted });
              });
              if (pick.size) blit(p, avg, FW, FH, g.big, { frame: 'violet', label: pick.size + ' 张的平均', lw: 2 });
              else p.labelPx('一张也没选', g.big.x + g.big.w / 2, g.big.y + g.big.h / 2, { align: 'center', size: 13, color: c.muted });
            },
          });
          p.pointer({
            down(x, y) {
              const g = geo(p), px = p.X(x), py = p.Y(y);
              const i = g.cells.findIndex(r => inR(r, px, py));
              if (i < 0) return;
              if (pick.has(i)) pick.delete(i); else pick.add(i);
              upd();
            },
          });
          const bAll = W.btn('全选', () => { shown.forEach((_, i) => pick.add(i)); upd(); }, { small: true, kind: 'quiet' });
          const bNone = W.btn('清空', () => { pick.clear(); upd(); }, { small: true, kind: 'quiet' });
          Fg.controls.append(bAll, bNone);
          Fg.setCaption('这些脸是按参数画出来的示意图（不是真人照片）。只选一张时，平均就是它自己；选得越多，平均脸越"大众"。');
          const ro = W.readouts(fig);
          const rN = W.readout('参与平均', { parent: ro, color: 'violet' });
          const rP = W.readout('每张脸的像素', { parent: ro, value: FW + ' × ' + FH + ' = ' + FP });
          function upd() { recompute(); rN.set(pick.size + ' 张'); p.request(); }
          upd();
        },
      },

      /* ================= 2 讲解：一层一层叠出来 ================= */
      {
        id: 'image', kind: 'lesson', title: '一层一层叠出来',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '一张图有很多像素。右边这张示意的山水图是 96 行 × 128 列，就有 12 288 个数；手机拍的照片有上千万个。要存、要传，能不能少记一些，又大致看得出原样？' });
          U.paras(text, [
            '把灰度图当成矩阵：第 $i$ 行、第 $j$ 列的数，是那个像素的亮度（0 黑，1 白）。',
            '上一章说过，任何矩阵都能拆成一层层"秩一"的表格之和，奇异值从大到小排：',
            '$$A=\\sigma_1\\ck{\\vec u_1}\\ck{\\vec v_1}^{\\mathsf T}+\\sigma_2\\ci{\\vec u_2}\\ci{\\vec v_2}^{\\mathsf T}+\\cdots+\\sigma_r\\vec u_r\\vec v_r^{\\mathsf T}$$',
            '每一层都是"一列乘一行"：$\\vec u_i$ 有 96 个数（各行多亮），$\\vec v_i$ 有 128 个数（各列多亮），乘出来是一张横横竖竖的格子图。切到"只看第 $k$ 层"看看。',
            '只留前 $k$ 层，得到**秩 $k$ 近似** $\\cb{A_k}$。拖动滑块：$k=1$ 只有几道明暗条带；$k$ 到 5 左右，月亮和山的轮廓都出来了；再往后，船、松树这些细节一点点清楚。右下角是{t|误差} $A-A_k$（放大 4 倍）。',
          ]);
          W.keybox(text, {
            title: '存储量',
            tex: '\\underbrace{k\\,(m+n+1)}_{\\text{只留 }k\\text{ 层}}\\quad\\text{对}\\quad \\underbrace{mn}_{\\text{原图}}',
            note: '每一层只要存 1 个 $\\sigma$、一列 $\\vec u$（$m$ 个数）、一行 $\\vec v^{\\mathsf T}$（$n$ 个数）。',
          });
          const qbox = el('div', { class: 'z7-q' });
          L.p(qbox, '这张图 $m=96$、$n=128$。只留 $k=10$ 层，一共要存多少个数？');
          W.numInput(qbox, {
            label: '答：', answer: 2250, tol: 0.5, placeholder: '一个整数',
            noText: () => '✗ ' + U.md('提示：$10\\times(96+128+1)$'),
            onResult: ok => {
              if (!ok) return;
              ctx.award('c7-store');
              more(ctx, text, W.callout(null, { kind: 'good', title: '只要 18%', text: '$10\\times225=2250$，是原来 12 288 个数的 18%，看上去已经八九不离十。但 $k$ 不能太大：$k=96$ 时要存 $96\\times225=21\\,600$ 个数，比原图还多——只有 $k$ 远小于 $m$、$n$ 时才划算。' }));
            },
          });
          text.appendChild(qbox);

          const d = land();
          let k = U.clamp(ctx.state.k || 5, 1, d.r), mode = 'approx';
          const geo = p => {
            const big = fit(22, 40, p.W * 0.66 - 26, p.H - 48, 128 / 96);
            const cx = p.W * 0.69, cw = p.W * 0.31 - 8, ch = (p.H - 70) / 2;
            return { big, t1: fit(cx, 26, cw, ch, 128 / 96, 0), t2: fit(cx, 26 + ch + 30, cw, ch, 128 / 96, 0) };
          };
          const F = W.figure(fig, { title: '秩 $k$ 近似（示意的山水图，96 × 128）', legend: [['gold', '原图'], ['violet', '$A_k$'], ['accent', '误差']] });
          const p = new Plot(F.body, {
            height: w => U.clamp(w * 0.56, 220, 350), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), g = geo(p);
              if (mode === 'approx') blit(p, recon(d, k), 128, 96, g.big, { frame: 'violet', label: 'A_k，k = ' + k, lw: 2 });
              else {
                const L1 = layer(d, k - 1), col = k === 1 ? 'blue' : k === 2 ? 'green' : 'ink2';
                blit(p, L1, 128, 96, g.big, { mode: 'signed', scale: maxAbs(L1), frame: col, label: '第 ' + k + ' 层：σ' + k + ' · u' + k + ' · v' + k + 'ᵀ（灰 = 0）', lw: 2 });
                const u = d.u[k - 1], v = d.v[k - 1];
                blit(p, u, 1, 96, { x: g.big.x - 14, y: g.big.y, w: 9, h: g.big.h }, { mode: 'signed', scale: maxAbs(u), frame: col, lw: 1 });
                blit(p, v, 128, 1, { x: g.big.x, y: g.big.y - 30, w: g.big.w, h: 8 }, { mode: 'signed', scale: maxAbs(v), frame: col, lw: 1 });
              }
              blit(p, d.data, 128, 96, g.t1, { frame: 'gold', label: '原图' });
              blit(p, errImg(d, k), 128, 96, g.t2, { mode: 'err', scale: 4, frame: 'accent', label: '误差 A − A_k（×4）' });
            },
          });
          const sk = W.slider({ label: '$k$', min: 1, max: d.r, log: true, value: k, color: 'violet', fmt: v => String(Math.round(v)),
            onInput: v => { k = Math.round(v); upd(); }, onChange: () => { ctx.state.k = k; ctx.save(); } });
          const seg = W.seg([{ label: '前 $k$ 层之和', value: 'approx' }, { label: '只看第 $k$ 层', value: 'layer' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(sk, seg);
          F.setCaption('"只看第 $k$ 层"时，左边的竖条是 $\\vec u_k$、上面的横条是 $\\vec v_k^{\\mathsf T}$：这一层的每个格子 = 它所在行的竖条 × 所在列的横条。');
          const ro = W.readouts(fig);
          const rE = W.readout('误差 $\\|A-A_k\\|/\\|A\\|$', { parent: ro, color: 'accent' });
          const rS = W.readout('要存的数', { parent: ro, color: 'violet' });
          const rR = W.readout('占原图', { parent: ro });
          function upd() {
            rE.set(pct(relErr(d, k)));
            const s = k * (96 + 128 + 1);
            rS.set(num(s));
            rR.set(pct(s / (96 * 128), 0));
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：台阶一级比一级低 ================= */
      {
        id: 'spectrum', kind: 'lesson', title: '台阶一级比一级低',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '为什么前几层最要紧？要是每一层都同样重要，只留几层就会丢掉一大半。答案写在奇异值的大小里。' });
          U.paras(text, [
            '把奇异值从大到小画成一级级台阶，纵轴取对数（每高一格，大 10 倍）。山水图的第一级远远高出其余：它管整体的明暗。后面的台阶一级比一级低。',
            '各层两两"垂直"：把每一层也拉成一长串数，任意两层的内积都是 0。于是勾股定理成立——所有像素的平方和，等于全部奇异值的平方和。第 $i$ 层贡献 $\\sigma_i^2$，不妨叫它这一层的"能量"。',
          ]);
          W.keybox(text, {
            title: '保留的比例',
            tex: '\\frac{\\cb{\\sigma_1^2+\\cdots+\\sigma_k^2}}{\\sigma_1^2+\\sigma_2^2+\\cdots+\\sigma_r^2},\\qquad \\|A-A_k\\|^2=\\ct{\\sigma_{k+1}^2+\\cdots+\\sigma_r^2}',
            note: '扔掉的那些层加起来就是误差；误差的平方和，恰好是被扔掉的 $\\sigma_i^2$ 之和。',
          });
          U.paras(text, [
            '点右图的台阶，自己挑留哪几层（{b|紫色}是留下的）。只准留 5 层：你能挑得比"最大的 5 层"误差更小吗？',
            '1936 年，埃卡特（Carl Eckart）与扬（Gale Young）在《心理测量学》（Psychometrika）杂志上证明：不可能。而且不只是在这些层里挑——**任何**秩不超过 $k$ 的矩阵，都不会比前 $k$ 层之和离 $A$ 更近。',
          ]);
          W.keybox(text, {
            title: '埃卡特—扬定理',
            tex: '\\min_{\\operatorname{rank}B\\le k}\\|A-B\\|=\\|A-\\cb{A_k}\\|=\\sqrt{\\ct{\\sigma_{k+1}^2+\\sigma_{k+2}^2+\\cdots}}',
            note: '$\\|\\cdot\\|$：各格之差的平方和再开方。最好的秩 $k$ 近似，就是 SVD 的前 $k$ 层。',
          });
          const qbox = el('div', { class: 'z7-q' });
          L.p(qbox, '一张表的奇异值是 $10,\\ 4,\\ 3,\\ 1$。最好的秩 2 近似，误差 $\\|A-A_2\\|$ 是多少？');
          W.numInput(qbox, {
            label: '答：', answer: Math.sqrt(10), tol: 0.01, placeholder: '可以写 sqrt(…)',
            noText: () => '✗ ' + U.md('提示：扔掉的是 $3$ 和 $1$，平方相加再开方。'),
            onResult: ok => {
              if (!ok) return;
              ctx.award('c7-eckart');
              more(ctx, text, W.callout(null, { kind: 'good', title: '对了', text: '$\\sqrt{3^2+1^2}=\\sqrt{10}\\approx3.16$。保留的比例是 $\\dfrac{100+16}{126}\\approx92\\%$。' }));
            },
          });
          text.appendChild(qbox);
          U.paras(text, ['切到"随机噪点"：除了第一级（整体的平均亮度），台阶几乎一样高——每层都同样要紧，只留几层什么也看不出。能压缩，是因为图里有规律。']);

          const N = 30;
          let src = 'land', d = land(), sel = new Set([0, 1, 2, 3, 4]), toggled = false;
          const geo = p => {
            const chart = { x: 40, y: 26, w: p.W * 0.6 - 48, h: p.H - 58 };
            const rw = p.W * 0.4 - 14, rx = p.W * 0.6 + 6, rh = (p.H - 64) / 2;
            return { chart, prev: fit(rx, 28, rw, rh, 128 / 96, 0), orig: fit(rx, 28 + rh + 30, rw, rh, 128 / 96, 0) };
          };
          let prevImg = reconSet(d, [0, 1, 2, 3, 4]);
          const F = W.figure(fig, { title: '奇异值台阶（点一级：留下 / 扔掉）', legend: [['violet', '留下的层'], ['gold', '原图']] });
          const p = new Plot(F.body, {
            height: w => U.clamp(w * 0.56, 230, 340), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), g = geo(p);
              steps(p, g.chart, d.S, { n: N, color: i => (sel.has(i) ? c.violet : null), label: 'σᵢ（对数刻度）· 前 ' + N + ' 级' });
              blit(p, prevImg, 128, 96, g.prev, { frame: 'violet', label: '只用留下的 ' + sel.size + ' 层' });
              blit(p, d.data, 128, 96, g.orig, { frame: 'gold', label: src === 'land' ? '原图' : '原图（随机噪点）' });
            },
          });
          p.pointer({
            down(x, y) {
              const g = geo(p), px = p.X(x), py = p.Y(y);
              if (!inR({ x: g.chart.x, y: g.chart.y - 10, w: g.chart.w, h: g.chart.h + 24 }, px, py)) return;
              const i = U.clamp(Math.floor((px - g.chart.x) / (g.chart.w / N)), 0, N - 1);
              if (sel.has(i)) sel.delete(i); else sel.add(i);
              if (!toggled) { toggled = true; ctx.award('c7-energy'); }
              upd();
            },
          });
          const seg = W.seg([{ label: '山水图', value: 'land' }, { label: '随机噪点', value: 'noise' }], { value: src, onChange: v => { src = v; d = v === 'land' ? land() : noise(); upd(); } });
          const bTop = W.btn('留最大的 5 层', () => { sel = new Set([0, 1, 2, 3, 4]); upd(); }, { small: true, kind: 'quiet' });
          const bClr = W.btn('全部扔掉', () => { sel.clear(); upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(seg, bTop, bClr);
          const ro = W.readouts(fig);
          const rK = W.readout('留了几层', { parent: ro });
          const rE = W.readout('保留的比例', { parent: ro, color: 'violet' });
          const rX = W.readout('误差 $\\|A-B\\|/\\|A\\|$', { parent: ro, color: 'accent' });
          function upd() {
            const list = [...sel].sort((a, b) => a - b);
            prevImg = reconSet(d, list);
            let e = 0; list.forEach(i => { e += d.S[i] * d.S[i]; }); e /= d.total;
            rK.set(String(list.length)); rE.set(pct(e, 2)); rX.set(pct(Math.sqrt(Math.max(0, 1 - e)), 2));
            const n = list.length, best = n ? relErr(d, n) : 1, mine = Math.sqrt(Math.max(0, 1 - e));
            const top = n && list.every((v, i) => v === i);
            F.setCaption(!n ? '一层也没留：误差是 100%。'
              : top ? '留的正是最大的 ' + n + ' 层：误差 ' + pct(best, 2) + '，这是秩 ' + n + ' 能做到的最好。'
                : '你挑的 ' + n + ' 层：误差 ' + pct(mine, 2) + '；换成最大的 ' + n + ' 层只有 ' + pct(best, 2) + '。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：平均脸与特征脸（两节） ================= */
      {
        id: 'faces', kind: 'lesson', title: '平均脸与特征脸',
        render(body, ctx) {
          const Fc = faces();
          /* ---- 第一节：特征脸 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '认脸：一张 40×48 的小脸有 1920 个像素，是 1920 维空间里的一个点。一个像素一个像素地比，又慢又容易被光照骗——同一个人，左边打光和右边打光，像素差得很远。人与人的不同，是不是只沿着少数几个方向？' });
          U.paras(s1.text, [
            '照西罗维奇与柯比的做法：60 张简笔脸（12 个人，每人 5 张，表情、光照各不相同；示意），每张拉成一列，排成一张 1920 × 60 的表。',
            '先减去**平均脸** $\\bar{\\vec x}$（每个像素取 60 张的平均），再做 SVD。左奇异向量 $\\ck{\\vec u_1},\\ci{\\vec u_2},\\dots$ 也各有 1920 个数，画成图就是"**特征脸**"：比中灰亮的地方是正，暗的地方是负。',
            '右图选一张特征脸，拖动滑块看"平均脸 + $t$ × 特征脸"。这些脸是我们按参数画的，所以能核对每张特征脸在管什么：读数给出它和哪个画脸参数最相关。',
            '有的特征脸很"纯"（几乎只管左右光照），有的几种变化混在一起：SVD 只认方差的大小，并不认得"眼睛""嘴巴"。',
            '小窍门：脸只有 60 张，像素却有 1920 个。特克与彭特兰没有去分解 1920 × 1920 的大矩阵，而是分解 60 × 60 的 $A^{\\mathsf T}A$——上一章说过，它的特征向量就是 $V$、特征值是 $\\sigma^2$；再用 $\\vec u_i=A\\vec v_i/\\sigma_i$ 得到特征脸。本幕就是这样算的。',
          ]);
          let ej = 0, t = 1.5;
          const NE = 6, sd = j => Fc.S[j] / Math.sqrt(Fc.N);
          let morph = Float64Array.from(Fc.mean, (m, i) => m + t * sd(ej) * Fc.U[ej][i]);
          const geo1 = p => {
            const tw = (p.W - 16) / (NE + 1), th = Math.min(p.H * 0.3, tw / (FW / FH) + 4);
            const tiles = Array.from({ length: NE + 1 }, (_, i) => fit(8 + i * tw + 3, 22, tw - 6, th, FW / FH));
            const y0 = 22 + th + 34, bh = p.H - y0 - 8;
            return { tiles, big: fit(8, y0, p.W * 0.5 - 12, bh, FW / FH), ef: fit(p.W * 0.5 + 4, y0, p.W * 0.5 - 12, bh, FW / FH) };
          };
          const efCol = j => (j === 0 ? 'blue' : j === 1 ? 'green' : 'ink2');
          const F1 = W.figure(s1.fig, { title: '平均脸与前 6 张特征脸（示意）', legend: [['violet', '平均脸 + $t\\,\\vec u_j$'], ['blue', '$\\vec u_1$'], ['green', '$\\vec u_2$']] });
          const p1 = new Plot(F1.body, {
            height: w => U.clamp(w * 0.62, 240, 360), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), g = geo1(p);
              blit(p, Fc.mean, FW, FH, g.tiles[0], { frame: 'violet', label: '平均' });
              for (let j = 0; j < NE; j++) {
                const u = Fc.U[j];
                blit(p, u, FW, FH, g.tiles[j + 1], { mode: 'signed', scale: maxAbs(u), frame: j === ej ? efCol(j) : null, lw: j === ej ? 2.2 : 1, label: 'u' + (j + 1), alpha: j === ej ? 1 : 0.75 });
              }
              blit(p, morph, FW, FH, g.big, { frame: 'violet', label: '平均脸 ' + (t >= 0 ? '+ ' : '− ') + U.fmt(Math.abs(t), 1, { fixed: true }) + ' × u' + (ej + 1), lw: 2 });
              const u = Fc.U[ej];
              blit(p, u, FW, FH, g.ef, { mode: 'signed', scale: maxAbs(u), frame: efCol(ej), label: '第 ' + (ej + 1) + ' 张特征脸 u' + (ej + 1), lw: 2 });
            },
          });
          p1.pointer({
            down(x, y) {
              const g = geo1(p1), px = p1.X(x), py = p1.Y(y);
              const i = g.tiles.findIndex(r => inR(r, px, py));
              if (i >= 1) { ej = i - 1; segE.value = ej; upd1(); }
            },
          });
          const segE = W.seg(Array.from({ length: NE }, (_, j) => ({ label: '$\\vec u_' + (j + 1) + '$', value: j })), { value: ej, onChange: v => { ej = v; upd1(); } });
          const st = W.slider({ label: '$t$（倍标准差）', min: -2.5, max: 2.5, step: 0.1, value: t, color: 'violet', onInput: v => { t = v; upd1(); } });
          F1.controls.append(segE, st);
          F1.setCaption('点上面的小图，或用左下的按钮，选一张特征脸。特征脸里中灰是 0，亮是正，暗是负。');
          const ro1 = W.readouts(s1.fig);
          const rV = W.readout('这一张占的方差', { parent: ro1, color: 'blue' });
          const rL = W.readout('最像在管', { parent: ro1 });
          function upd1() {
            const u = Fc.U[ej], a = t * sd(ej);
            morph = Float64Array.from(Fc.mean, (m, i) => m + a * u[i]);
            rV.set(pct(Fc.S[ej] * Fc.S[ej] / Fc.total));
            const lb = Fc.labels[ej];
            rL.set(Math.abs(lb.r) >= 0.5 ? lb.name + '（相关 ' + U.fmt(Math.abs(lb.r), 2, { fixed: true }) + '）' : '几样混在一起');
            rV.classList.toggle('c-blue', ej === 0); rV.classList.toggle('c-green', ej === 1);
            p1.request();
          }
          upd1();

          /* ---- 第二节：用几个数认人 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '现在一张脸只要记 $k$ 个数：它在前 $k$ 张特征脸上的**系数** $c_i=\\vec u_i\\cdot(\\vec x-\\bar{\\vec x})$——就是第二章的投影。用这些系数，又能把脸搭回来：',
          ]);
          W.keybox(s2.text, {
            title: '平均脸 + 特征脸',
            tex: '\\cb{\\vec x}\\approx\\bar{\\vec x}+c_1\\ck{\\vec u_1}+c_2\\ci{\\vec u_2}+\\cdots+c_k\\vec u_k',
            note: '1920 个像素，换成 $k$ 个系数。',
          });
          U.paras(s2.text, [
            '认人：给 12 个人各建一份"档案"——他那 5 张照片系数的平均。来了一张新照片（新的表情、新的光照），算出它的 $k$ 个系数，看离哪份档案最近。',
            '按"来一张新照片"多试几次，再改改 $k$。读数里还有另外 120 张新照片的总成绩：$k$ 太小，光照和发际线就会把人认错；$k$ 到十几，十张里能认对九张。',
          ]);
          let k = 12, qn = 0, q = null;
          const R = LA.rng(77);
          const newPhoto = () => { const pi = Math.floor(R() * 12), ph = randPhoto(R), x = face(Fc.people[pi], ph); q = { pi, ph, x, c: Fc.coef(x) }; qn++; };
          newPhoto();
          const gallery = Fc.people.map((_, pi) => Fc.photos[pi * 5].x);
          let rec = Fc.rebuild(q.c, k), res = Fc.nearest(q.c, k);
          const geo2 = p => {
            const lw = p.W * 0.42, fh = p.H - 44;
            const a = fit(8, 30, lw / 2 - 10, fh, FW / FH), b = fit(8 + lw / 2, 30, lw / 2 - 10, fh, FW / FH);
            const gx = p.W * 0.45, gw = p.W * 0.55 - 8, cw = gw / 4, ch = (p.H - 28) / 3;
            const cells = gallery.map((_, i) => fit(gx + (i % 4) * cw + 3, 22 + Math.floor(i / 4) * ch + 4, cw - 6, ch - 16, FW / FH));
            return { a, b, cells };
          };
          const F2 = W.figure(s2.fig, { title: '用 $k$ 个系数认人', legend: [['gold', '新照片'], ['violet', '$k$ 个数重建'], ['blue', '离它最近的档案']] });
          const p2 = new Plot(F2.body, {
            height: w => U.clamp(w * 0.56, 220, 330), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), g = geo2(p);
              blit(p, q.x, FW, FH, g.a, { frame: 'gold', label: '新照片 #' + qn, lw: 2 });
              blit(p, rec, FW, FH, g.b, { frame: 'violet', label: k + ' 个数重建', lw: 2 });
              p.labelPx('12 个人的档案照', g.cells[0].x, 11, { size: 11, color: c.muted });
              g.cells.forEach((r, i) => {
                const hit = i === res.who, truth = i === q.pi;
                blit(p, gallery[i], FW, FH, r, { frame: hit ? (truth ? 'blue' : 'accent') : truth ? 'green' : null, lw: hit ? 2.6 : 1.6, dash: !hit && truth ? [4, 3] : null, alpha: hit || truth ? 1 : 0.55 });
                p.labelPx(String(i + 1), r.x + r.w / 2, r.y + r.h + 8, { align: 'center', size: 10, num: true, color: hit ? (truth ? c.blue : c.accent) : truth ? c.green : c.muted });
              });
            },
          });
          const sk = W.slider({ label: '$k$', min: 1, max: Fc.KMAX, step: 1, value: k, decimals: 0, color: 'violet', onInput: v => { k = Math.round(v); upd2(); } });
          const bNew = W.btn('来一张新照片', () => { newPhoto(); upd2(); ctx.award('c7-eigenface'); }, { small: true, icon: 'refresh' });
          F2.controls.append(sk, bNew);
          F2.setCaption('蓝框：离新照片的系数最近的档案（认成了谁）。认错时它变成朱框，绿色虚线框是真正的那个人。');
          const ro2 = W.readouts(s2.fig);
          const rW = W.readout('认成了', { parent: ro2, color: 'blue' });
          const rA = W.readout('另 120 张新照片认对', { parent: ro2, color: 'violet' });
          function upd2() {
            rec = Fc.rebuild(q.c, k);
            res = Fc.nearest(q.c, k);
            const ok = res.who === q.pi;
            rW.set('第 ' + (res.who + 1) + ' 号 ' + (ok ? '✓' : '✗（是第 ' + (q.pi + 1) + ' 号）'));
            rW.classList.toggle('c-blue', ok); rW.classList.toggle('c-accent', !ok);
            rA.set(pct(Fc.accuracy(k), 0));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 5 应用 · 计算机视觉：把背景和行人分开 ================= */
      {
        id: 'video', kind: 'world', tag: '计算机视觉', title: '把背景和行人分开',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '路口的监控摄像头一动不动：背景每一帧几乎都一样，只有行人和车在动。能不能让电脑自己把两者分开？',
            '把每一帧拉成一列：一段 36 帧、每帧 40 × 30 个像素的示意录像，排成 1200 × 36 的表。',
            '背景每帧都一样（顶多云影让整幅画面一起变亮变暗），所以背景那部分的各列互成倍数：**秩 1**。动的东西只占很少的格子：一张**稀疏**的表，大多数格子是 0。',
            '最直接的办法：只留前 1 项当背景。可是行人和车也被"平均"了进去：背景里留下一道道淡淡的鬼影，前景里也混着背景的残渣。',
            '2011 年，坎德斯（Emmanuel Candès）等人提出"**鲁棒主成分分析**"：把表拆成"低秩 + 稀疏"两部分，用一种叫"主成分追踪"的优化同时求出来。切换过去看：鬼影没了，行人和车干干净净地落进稀疏的那一张。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '低秩 = 少数几个"成分"就能描述的规律（背景）；稀疏 = 少数几个例外（行人、车）。主成分追踪反复做两件事：对一张表做 SVD、把小的奇异值压成 0（得到低秩部分）；把小的格子压成 0（得到稀疏部分）。示意数据是我们画的，所以知道真正的背景，可以量出误差。' });

          const D = videoData();
          const P = D.P;
          const col = (Mat, j) => Float64Array.from({ length: P }, (_, i) => Mat[i][j]);
          const frames = { plain: { L: [], S: [] }, rob: { L: [], S: [] } };
          const get = (m, which, j) => {
            const store = frames[m][which];
            if (!store[j]) store[j] = col(m === 'plain' ? (which === 'L' ? D.L1 : D.S1) : (which === 'L' ? D.rob.L : D.rob.S), j);
            return store[j];
          };
          let j = 20, m = 'plain', loop = null;
          const geo = p => {
            const w = (p.W - 32) / 3;
            return [0, 1, 2].map(i => fit(8 + i * (w + 8), 30, w, p.H - 40, 4 / 3));
          };
          const F = W.figure(fig, { title: '原录像 = 背景（低秩）+ 前景（稀疏）', legend: [['gold', '原录像'], ['violet', '低秩'], ['accent', '稀疏']] });
          const p = new Plot(F.body, {
            height: w => U.clamp(w * 0.34, 150, 240), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const g = geo(p);
              blit(p, D.v.frames[j], VW, VH, g[0], { frame: 'gold', label: '原录像 · 第 ' + (j + 1) + ' 帧' });
              blit(p, get(m, 'L', j), VW, VH, g[1], { frame: 'violet', label: m === 'plain' ? '只留前 1 项（背景？）' : '低秩部分（背景）' });
              blit(p, get(m, 'S', j), VW, VH, g[2], { mode: 'err', scale: 2.2, frame: 'accent', label: m === 'plain' ? '剩下的' : '稀疏部分（前景）' });
            },
          });
          const sj = W.slider({ label: '帧', min: 1, max: VF, step: 1, value: j + 1, decimals: 0, color: 'gold', onInput: v => { j = Math.round(v) - 1; p.request(); } });
          const play = W.playBtn(on => {
            if (loop) { loop.stop(); loop = null; }
            if (on) { let acc = 0; loop = U.loop(dt => { acc += dt; if (acc > 0.14) { acc = 0; j = (j + 1) % VF; sj.value = j + 1; p.request(); } }); }
          }, { small: true });
          const seg = W.seg([{ label: '只留前 1 项', value: 'plain' }, { label: '鲁棒主成分分析', value: 'rob' }], { value: m, onChange: v => { m = v; if (v === 'rob') videoRobust(); upd(); } });
          F.controls.append(sj, play, seg);
          const ro = W.readouts(fig);
          const rR = W.readout('背景的秩', { parent: ro, color: 'violet' });
          const rS = W.readout('前景里不为 0 的格子', { parent: ro, color: 'accent' });
          const rE = W.readout('背景和真背景差多少', { parent: ro });
          function upd() {
            const Lm = m === 'plain' ? D.L1 : D.rob.L, Sm = m === 'plain' ? D.S1 : D.rob.S;
            let nz = 0, se = 0;
            for (let i = 0; i < P; i++) for (let t = 0; t < VF; t++) {
              if (Math.abs(Sm[i][t]) > 0.02) nz++;
              se += (Lm[i][t] - D.v.bg[i] * D.v.gains[t]) ** 2;
            }
            rR.set(String(m === 'plain' ? 1 : D.rob.rank));
            rS.set(pct(nz / (P * VF)));
            rE.set(U.fmt(Math.sqrt(se / (P * VF)), 3, { fixed: true }));
            F.setCaption(m === 'plain' ? '留意中间那张：路面上有一条车留下的亮带，楼前有行人留下的暗影——它们本不该在背景里。'
              : '主成分追踪迭代了 ' + D.rob.iters + ' 次（用时 ' + Math.round(D.rob.ms) + ' 毫秒）。背景是秩 ' + D.rob.rank + '，前景只剩行人和车。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用 · 政治学：国会里的一条线 ================= */
      {
        id: 'congress', kind: 'world', tag: '政治学', title: '国会里的一条线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '美国国会的每一次唱名表决都有记录：哪位议员赞成，哪位反对。几十年下来，就是一张巨大的"议员 × 议案"表。',
            '1985 年，政治学家**普尔**（Keith Poole）与**罗森塔尔**（Howard Rosenthal）分析这些表决，发现：给每位议员在一条线上（从左到右）标一个位置，就能预测他绝大部分的投票。',
            '右图是示意数据：60 位议员、80 项议案，赞成画亮、反对画暗。按原来的顺序，看不出什么规律。',
            '做 SVD（先把每项议案的平均票减掉）：第一个奇异向量给每位议员一个数，也给每项议案一个数。按这两个数把行和列重新排一排——乱糟糟的表变成了整齐的"阶梯"：每项议案都在这条线上的某处切一刀，一边赞成、一边反对。',
            '只用秩 1 近似去猜每一票（近似值是正就猜赞成），能猜对绝大多数；只看每项议案"多数人怎么投"就差得多。拖动滑块，让两党分歧变大或变小。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '投票表几乎是"秩 1 + 噪声"：$V\\approx\\bar v+\\sigma_1\\ck{\\vec u_1}\\ck{\\vec v_1}^{\\mathsf T}$。普尔与罗森塔尔用的不是 SVD，而是一个"理想点"模型（NOMINATE）；但核心发现一样——这张表几乎只由一个维度决定。图里的两种颜色只是党派标签，计算时没有用到。' });

          let pol = 1, order = 'raw', Vd = null, imgs = {};
          function rebuild() {
            Vd = votes(pol);
            if (Vd.legs.reduce((s, l, i) => s + (l.party ? 1 : -1) * Vd.xLeg[i], 0) < 0) { Vd.xLeg = Vd.xLeg.map(x => -x); Vd.xBill = Vd.xBill.map(x => -x); }
            imgs = {};
          }
          rebuild();
          const img = o => {
            if (imgs[o]) return imgs[o];
            const rows = [...Array(Vd.n).keys()], cols = [...Array(Vd.m).keys()];
            if (o === 'sort') { rows.sort((a, b) => Vd.xLeg[a] - Vd.xLeg[b]); cols.sort((a, b) => Vd.xBill[a] - Vd.xBill[b]); }
            const A = new Float64Array(Vd.n * Vd.m);
            rows.forEach((i, r) => cols.forEach((jj, c) => { A[r * Vd.m + c] = Vd.V[i][jj] > 0 ? 0.86 : 0.13; }));
            return (imgs[o] = { A, rows });
          };
          const F = W.figure(fig, { title: '议员 × 议案（示意）', class: 'z7-lg', legend: [['pa', '甲党'], ['pb', '乙党'], ['blue', '第一个奇异方向']] });
          const p = new Plot(F.body, {
            height: w => U.clamp(w * 0.62, 250, 360), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), I = img(order), hx = 22, hy = 22, hw = p.W - 30, hh = p.H - 96;
              blit(p, I.A, Vd.m, Vd.n, { x: hx, y: hy, w: hw, h: hh }, { frame: 'gold', label: order === 'raw' ? '原来的顺序（亮：赞成，暗：反对）' : '按第一个奇异向量排好的行与列' });
              // 每一行左边一小格：党派颜色
              const rh = hh / Vd.n;
              p.px(g => I.rows.forEach((i, r) => { g.fillStyle = PARTY[Vd.legs[i].party]; g.fillRect(hx - 10, hy + r * rh, 6, Math.max(1, rh - 0.4)); }));
              // 下方：每位议员在第一个奇异方向上的位置
              const ly = p.H - 34, x0 = 30, x1 = p.W - 30, mx = Math.max(...Vd.xLeg.map(Math.abs)) || 1;
              p.px(g => {
                g.strokeStyle = c.blue; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, ly); g.lineTo(x1, ly); g.stroke();
                Vd.xLeg.forEach((x, i) => {
                  const X = (x0 + x1) / 2 + x / mx * (x1 - x0) / 2, off = (i % 5 - 2) * 3.2;
                  g.fillStyle = PARTY[Vd.legs[i].party]; g.beginPath(); g.arc(X, ly + off, 3.4, 0, Math.PI * 2); g.fill();
                });
              });
              p.labelPx('议员在第一个奇异向量上的位置', x0, ly - 18, { size: 11, color: c.blue });
              p.labelPx('← 一端', x0, ly + 18, { size: 10.5, color: c.muted });
              p.labelPx('另一端 →', x1, ly + 18, { size: 10.5, color: c.muted, align: 'right' });
            },
          });
          const seg = W.seg([{ label: '原来的顺序', value: 'raw' }, { label: '按第一成分排', value: 'sort' }], { value: order, onChange: v => { order = v; p.request(); } });
          const sp = W.slider({ label: '两党分歧', min: 0.2, max: 1.8, step: 0.1, value: pol, color: 'blue', onInput: v => { pol = v; rebuild(); upd(); } });
          F.controls.append(seg, sp);
          const ro = W.readouts(fig);
          const r1 = W.readout('第一项占的比例', { parent: ro, color: 'blue' });
          const r2 = W.readout('秩 1 猜对的票', { parent: ro, color: 'violet' });
          const r0 = W.readout('只按多数票猜', { parent: ro });
          const r3 = W.readout('第二项占的比例', { parent: ro, color: 'green' });
          function upd() {
            r1.set(pct(Vd.share[0])); r2.set(pct(Vd.acc)); r0.set(pct(Vd.base)); r3.set(pct(Vd.share[1]));
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 化学：混合物里有几种成分 ================= */
      {
        id: 'spectra', kind: 'world', tag: '化学', title: '混合物里有几种成分',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '化学家常用光谱分析溶液：让光穿过样品，测每个波长被吸收了多少。比尔—朗伯定律说：吸光度与浓度成正比；几种成分混在一起，吸收就是各自吸收的**和**。',
            '所以每个样品的光谱 = 各成分的"纯光谱"按浓度加权相加。测 24 个样品、每个 120 个波长，排成 24 × 120 的表：不论样品有多少个，这张表的**秩就是成分的种数**。',
            '右图（示意）：混合后的峰挤成一团，肉眼数不出有几种成分。看奇异值：前几级台阶高高在上，然后一下子落到一片平平的"噪声地板"——高出噪声线的台阶有几级，就有几种成分。',
            '换一组样品猜一猜，再按"显示纯成分"核对。测量总有噪声：把噪声调大，最小的那个成分的台阶会被淹没——数据再多，也看不出它了。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '每个样品都落在几条"纯光谱"张成的子空间里，噪声只是让它稍微离开一点。不必先知道有哪些成分，就能先数出有几种——这是 20 世纪 70 年代兴起的"化学计量学"里常用的第一步。纯噪声的奇异值大约不超过 $\\varepsilon(\\sqrt{m}+\\sqrt{n})$（$\\varepsilon$ 是噪声的大小），图中噪声线取它的 1.6 倍。' });

          const GROUPS = { A: 3, B: 2, C: 4 };
          let g = 'A', eps = 0.01, show = false, sp = null;
          const rebuild = () => { sp = spectra(GROUPS[g], eps); };
          rebuild();
          const COLS = ['blue', 'green', 'violet', 'accent', 'gold'];
          const F = W.figure(fig, { title: '24 个样品的光谱与奇异值（示意）', legend: [['gold', '样品光谱'], ['blue', '高出噪声线'], ['accent', '噪声线']] });
          const p = new Plot(F.body, {
            height: w => U.clamp(w * 0.7, 270, 370), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), x0 = 34, x1 = p.W - 12, y0 = 22, y1 = p.H * 0.5;
              const ymax = Math.max(...sp.X.map(r => Math.max(...r))) * 1.08;
              const X = k => x0 + (WL[k] - 400) / 300 * (x1 - x0), Y = v => y1 - Math.max(0, v) / ymax * (y1 - y0);
              p.px(q => {
                q.strokeStyle = Theme.a('ink2', 0.5); q.lineWidth = 1; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x0, y1); q.lineTo(x1, y1); q.stroke();
                q.lineWidth = 1; q.strokeStyle = Theme.a('gold', 0.5);
                sp.X.forEach(r => { q.beginPath(); r.forEach((v, k) => { if (k) q.lineTo(X(k), Y(v)); else q.moveTo(X(k), Y(v)); }); q.stroke(); });
                if (show) sp.pure.forEach((r, jj) => {
                  q.strokeStyle = c[COLS[jj]]; q.lineWidth = 2; q.setLineDash([5, 3]);
                  q.beginPath(); r.forEach((v, k) => { if (k) q.lineTo(X(k), Y(v)); else q.moveTo(X(k), Y(v)); }); q.stroke(); q.setLineDash([]);
                });
              });
              [400, 500, 600, 700].forEach(l => p.labelPx(l + ' nm', x0 + (l - 400) / 300 * (x1 - x0), y1 + 9, { align: l === 700 ? 'right' : l === 400 ? 'left' : 'center', size: 10, num: true, color: c.muted }));
              p.labelPx('吸光度', x0 + 4, y0 - 8, { size: 11, color: c.muted });
              const r = { x: x0 + 14, y: y1 + 44, w: x1 - x0 - 14, h: p.H - y1 - 70 };
              steps(p, r, sp.S, { n: 10, color: i => (sp.S[i] > 1.6 * sp.floor ? c.blue : null), floor: 1.6 * sp.floor, lo: sp.floor * 0.3, label: '奇异值（对数刻度）· 前 10 级' });
            },
          });
          const seg = W.seg([{ label: '样品组 甲', value: 'A' }, { label: '乙', value: 'B' }, { label: '丙', value: 'C' }], { value: g, onChange: v => { g = v; show = false; bShow.setLabel('显示纯成分'); rebuild(); upd(); } });
          const se = W.slider({ label: '噪声 $\\varepsilon$', min: 0.002, max: 0.15, log: true, value: eps, color: 'accent', fmt: v => U.fmt(v, 3, { fixed: true }), onInput: v => { eps = v; rebuild(); upd(); } });
          const bShow = W.btn('显示纯成分', () => { show = !show; bShow.setLabel(show ? '藏起纯成分' : '显示纯成分'); upd(); }, { small: true, kind: 'quiet', icon: 'eye' });
          F.controls.append(seg, se, bShow);
          const ro = W.readouts(fig);
          const rE = W.readout('高出噪声线的台阶', { parent: ro, color: 'blue' });
          const rT = W.readout('实际混进去的成分', { parent: ro });
          function upd() {
            rE.set(sp.est + ' 级');
            rT.set(show ? sp.nComp + ' 种' : '？');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 趣题：要几层才认得出 ================= */
      {
        id: 'howmany', kind: 'puzzle', title: '要几层才认得出',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '右图是一张 64 × 64 的小图，现在只用了 **1** 层，看不出画的是什么。先别拖滑块——猜一猜：要留几层，你才认得出它？',
          ]);
          let guess = ctx.state.guess || null;
          const segG = W.seg([{ label: '1–3 层', value: '1–3' }, { label: '4–8 层', value: '4–8' }, { label: '9–16 层', value: '9–16' }, { label: '17 层以上', value: '17+' }], { value: guess, onChange: v => { guess = v; ctx.state.guess = v; ctx.save(); } });
          segG.classList.add('z7-guess');
          text.appendChild(segG);
          U.paras(text, ['猜好了，就慢慢把 $k$ 往上拖；一认出来，马上按"认出来了"。']);

          let phase = 0, k = 1, shown = false, kUp = null, kRot = null;
          const dd = () => pag(phase ? 30 : 0);
          const geo = p => ({ big: fit(10, 30, p.W * 0.58 - 14, p.H - 40, 1), orig: fit(p.W * 0.6, 30, p.W * 0.4 - 10, p.H - 40, 1) });
          const F = W.figure(fig, { title: '一张 64 × 64 的图，只留 $k$ 层', legend: [['violet', '$A_k$'], ['gold', '原图']] });
          const p = new Plot(F.body, {
            height: w => U.clamp(w * 0.6, 220, 330), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), g = geo(p), d = dd();
              blit(p, recon(d, k), 64, 64, g.big, { frame: 'violet', label: 'k = ' + k + (phase ? '（转了 30°）' : ''), lw: 2 });
              if (shown) blit(p, d.data, 64, 64, g.orig, { frame: 'gold', label: '原图' });
              else p.labelPx('原图：认出来以后再看', g.orig.x + g.orig.w / 2, g.orig.y + g.orig.h / 2, { align: 'center', size: 12, color: c.muted });
            },
          });
          const sk = W.slider({ label: '$k$', min: 1, max: 64, log: true, value: 1, color: 'violet', fmt: v => String(Math.round(v)), onInput: v => { k = Math.round(v); upd(); } });
          const bGo = W.btn('认出来了', () => act(), { small: true, icon: 'eye' });
          F.controls.append(sk, bGo);
          const ro = W.readouts(fig);
          const rE = W.readout('保留的比例', { parent: ro, color: 'violet' });
          const rX = W.readout('误差', { parent: ro, color: 'accent' });
          function act() {
            const d = dd();
            if (!shown) {
              shown = true;
              if (phase === 0) {
                kUp = k;
                bGo.setLabel('转 30° 再来一次', 'refresh');
                more(ctx, text, [el('p', { html: U.md('是一座塔。你在 **' + k + '** 层时认出了它' + (guess ? '（猜的是 ' + guess + ' 层）' : '') + '，这时保留了 ' + pct(energy(d, k), 2) + ' 的能量，误差 ' + pct(relErr(d, k)) + '。') }),
                  el('p', { html: U.md('再来一次：**同一张图**，只是整个转了 30°。会更快、更慢，还是一样？') })]);
              } else {
                kRot = k;
                bGo.style.display = 'none';
                const d0 = pag(0), d1 = pag(30);
                more(ctx, text, [
                  el('p', { html: U.md('正放时你用了 **' + kUp + '** 层，转过来用了 **' + kRot + '** 层。按"保留 99.9% 的能量"来算：正放要 ' + kFor(d0, 0.999) + ' 层，转了 30° 要 ' + kFor(d1, 0.999) + ' 层——同一张图，多了一倍还不止。') }),
                  W.callout(null, { kind: 'think', title: '为什么转一转就变贵', text: '每一层都是"一列乘一行"，天生是横平竖直的格子图。单独一道水平的长条、一根竖直的杆，都只要一层；斜着的边却要用很多层的"小台阶"去拼。所以按 SVD 压缩，横平竖直的结构便宜、斜线贵——一张图要几层才够，跟它摆的方向有关。' }),
                ]);
              }
            } else if (phase === 0) {
              phase = 1; shown = false; k = 1; sk.value = 1;
              bGo.setLabel('认出来了', 'eye');
            }
            upd();
          }
          function upd() {
            const d = dd();
            rE.set(pct(energy(d, k), 2)); rX.set(pct(relErr(d, k)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 高观点：不必算完整的 SVD ================= */
      {
        id: 'randomized', kind: 'deep', title: '不必算完整的 SVD',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么需要它', text: '真正的数据表动辄几万行、几十万列：诺文布雷那张原始基因表有 1387 行、约 20 万列。完整的 SVD（例如本书用的单边雅可比法）要让每两列都"转一转"，20 万列就有约 200 亿对。可我们往往只要前几项。' });
          U.paras(text, ['2011 年，哈尔科（Nathan Halko）、马丁松（Per-Gunnar Martinsson）与特罗普（Joel Tropp）总结了一类"随机化"算法，几步就能抓住一张大表的前几项：']);
          W.steps(text, [
            '随手取 $\\ell$ 个随机方向 $\\vec\\omega_1,\\dots,\\vec\\omega_\\ell$（$\\ell$ 比想要的 $k$ 多几个），算出 $A\\vec\\omega_j$：像从随机的角度给这张表拍 $\\ell$ 张"快照"。',
            '快照里，最伸展的方向最显眼：随机方向总有一点点落在 $\\ck{\\vec v_1}$ 上，乘了 $A$ 就被放大 $\\sigma_1$ 倍，别的方向放大得少。',
            '把这 $\\ell$ 张快照施密特正交化（第四章），得到单位正交的 $\\ell$ 列 $Q$：$A$ 的主要方向，差不多都在它们张成的子空间里。',
            '把 $A$ 投影进去：$B=Q^{\\mathsf T}A$ 只有 $\\ell$ 行。对这张小表做完整的 SVD，又快又准；再乘回 $Q$，就是 $A$ 的前几项。',
            '台阶降得不够快时，先多乘几次 $AA^{\\mathsf T}$——卷二的**幂迭代**——让大的方向更突出，再拍快照。',
          ]);
          U.paras(text, [
            '右图：$\\ell$ 是随机方向的个数，$q$ 是幂迭代的轮数。{b|紫点}是随机化算出来的，灰框是精确值。',
            '山水图的台阶降得快：$\\ell=10$、不做幂迭代就已经很准。基因表除了前两级，其余都差不多高（那是噪声）：不做幂迭代时前两级被低估了一大截；做一轮，几乎分毫不差。',
          ]);
          W.callout(text, { kind: 'deep', title: '随机为什么管用', text: '第一章的趣题说：高维空间里随手取的方向，几乎总和一个给定方向接近垂直。可"接近垂直"不是"恰好垂直"——那一点点分量乘一次 $A$ 就放大 $\\sigma_1$ 倍；乘 $(AA^{\\mathsf T})^q$，大小方向的差距再放大 $q$ 回。终章要分解的正是基因表：这样算，前两个主成分一眨眼就出来了。' });

          let src = 'img', l = 10, q = 0, seed = 1, res = null;
          const exact = { img: null, gene: null };
          const rowsImg = () => { const d = land(); return Array.from({ length: 96 }, (_, i) => Float64Array.from(d.data.subarray(i * 128, i * 128 + 128))); };
          let RI = null;
          function ref() {
            if (src === 'img') { const d = land(); return { S: d.S.slice(0, 10), ms: d.ms, n: 10 }; }
            if (!exact.gene) {
              // 参考值：多做 8 轮幂迭代（前两项与其余的差距很大，8 轮后早已收敛）
              const t0 = now(), r8 = rsvd(gene().Z, 12, 8, 99);
              exact.gene = { S: r8.S.slice(0, 2), ms: now() - t0, n: 2 };
            }
            return exact.gene;
          }
          function run() {
            if (src === 'img') { RI = RI || rowsImg(); res = rsvd(RI, l, q, seed); }
            else res = rsvd(gene().Z, l, q, seed);
          }
          run();
          const F = W.figure(fig, { title: '随机化 SVD 算出的前几项', legend: [['violet', '随机化'], ['muted', '精确值']], class: 'z7-lg' });
          const p = new Plot(F.body, {
            height: w => U.clamp(w * 0.55, 220, 320), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), R0 = ref(), n = 10, r = { x: 44, y: 28, w: p.W - 60, h: p.H - 60 };
              const all = R0.S.concat(res.S.slice(0, n)).filter(v => v > 0);
              const hi = Math.max(...all) * 1.5, lo = Math.min(...all) / 1.8;
              const Y = v => r.y + r.h - (Math.log(Math.max(v, lo)) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) * r.h;
              const bw = r.w / n;
              p.px(g => {
                g.strokeStyle = Theme.a('ink2', 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x, r.y + r.h); g.lineTo(r.x + r.w, r.y + r.h); g.stroke();
                R0.S.forEach((v, i) => { if (i >= n) return; const y = Y(v); g.strokeStyle = Theme.a('ink2', 0.6); g.strokeRect(r.x + i * bw + bw * 0.15 + 0.5, y + 0.5, bw * 0.7 - 1, r.y + r.h - y - 1); });
              });
              res.S.slice(0, Math.min(n, l)).forEach((v, i) => p.dot(p.ix(r.x + (i + 0.5) * bw), p.iy(Y(v)), { color: c.violet, r: 5 }));
              for (let i = 1; i <= n; i++) p.labelPx(String(i), r.x + (i - 0.5) * bw, r.y + r.h + 10, { align: 'center', size: 10, num: true, color: c.muted });
              p.labelPx(src === 'img' ? '山水图 96 × 128 的奇异值（对数刻度）' : '基因表 ' + gene().n + ' × ' + gene().m + ' 的奇异值（对数刻度）', r.x + 4, r.y - 12, { size: 11, color: c.muted });
              if (src === 'gene') p.labelPx('精确值只算了前两项', r.x + r.w, r.y - 12, { size: 10.5, color: c.muted, align: 'right' });
              if (l < n) p.labelPx('ℓ = ' + l + '：最多只能看到前 ' + l + ' 项', r.x + r.w, r.y + 10, { size: 10.5, color: c.muted, align: 'right' });
            },
          });
          const segS = W.seg([{ label: '山水图', value: 'img' }, { label: '基因表', value: 'gene' }], { value: src, onChange: v => { src = v; run(); upd(); } });
          const sl = W.slider({ label: '$\\ell$', min: 2, max: 30, step: 1, value: l, decimals: 0, color: 'violet', onInput: v => { l = Math.round(v); run(); upd(); } });
          const segQ = W.seg([{ label: '$q=0$', value: 0 }, { label: '$q=1$', value: 1 }, { label: '$q=2$', value: 2 }], { value: q, onChange: v => { q = v; run(); upd(); } });
          const bRe = W.btn('重新抽一次', () => { seed++; run(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(segS, sl, segQ, bRe);
          const ro = W.readouts(fig);
          const rT = W.readout('随机化用时', { parent: ro, color: 'violet' });
          const rF = W.readout('精确值用时', { parent: ro });
          const rD = W.readout('前两项的误差', { parent: ro, color: 'accent' });
          function upd() {
            const R0 = ref();
            rT.set(U.fmt(res.ms, 1, { fixed: true }) + ' ms');
            rF.set(Math.round(R0.ms) + ' ms');
            const e = [0, 1].map(i => Math.abs((res.S[i] || 0) - R0.S[i]) / R0.S[i]);
            rD.set(pct(Math.max(...e)));
            F.setCaption(src === 'img' ? '精确值来自完整的单边雅可比 SVD（第一次打开本章时算好、存下来的）。'
              : '精确值：同样的算法多做 8 轮幂迭代——前两项比其余大得多，早已收敛。第 3 项以后都是噪声，高低差不多。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 挑战：低秩近似练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '低秩近似练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五道题：存储量、保留的比例、最好的误差、哪张图最"便宜"、为什么先减平均脸。数值题可以写 `sqrt(6)` 这样的式子。',
            '每道第一次就答对记一分：5 分 ✦✦✦，3–4 分 ✦✦，其余 ✦。',
          ].map(s => s.replace(/`([^`]+)`/g, '$1')));
          const SIG = [5, 3, 2, 1, 1];
          const QS = [
            { kind: 'num', fig: 'store', q: '一张 600 × 800 的灰度照片，只留前 $k=40$ 层，一共要存多少个数？', ans: 40 * 1401, tol: 0.5, ansTex: '56\\,040',
              hint: '每层：1 个 $\\sigma$、一列 $\\vec u$（600 个数）、一行 $\\vec v^{\\mathsf T}$（800 个数）。',
              sol: '$40\\times(600+800+1)=56\\,040$，约是原图 $480\\,000$ 个数的 12%。' },
            { kind: 'num', fig: 'sig', q: '一张表的奇异值是 $5,\\ 3,\\ 2,\\ 1,\\ 1$。只留前 2 层，保留的"能量"比例是多少？（写成小数）', ans: 0.85, tol: 0.003, ansTex: '0.85',
              hint: '用平方：$\\dfrac{5^2+3^2}{5^2+3^2+2^2+1^2+1^2}$。',
              sol: '$\\dfrac{25+9}{25+9+4+1+1}=\\dfrac{34}{40}=0.85$。' },
            { kind: 'num', fig: 'sig', q: '还是这张表。最好的秩 2 近似，误差 $\\|A-A_2\\|$（各格之差的平方和再开方）是多少？', ans: Math.sqrt(6), tol: 0.01, ansTex: '\\sqrt6\\approx2.449',
              hint: '埃卡特—扬：误差的平方 = 被扔掉的那些 $\\sigma_i^2$ 之和。',
              sol: '扔掉的是 $2,1,1$：$\\sqrt{4+1+1}=\\sqrt6\\approx2.449$。' },
            { kind: 'mc', fig: 'imgs', q: '右边四张 64 × 64 的图，哪一张只要 **1** 层就能完全还原（秩 1）？', options: ['A 圆盘', 'B 斜条纹', 'C 横条纹', 'D 十字'], answer: 2,
              explain: 'C 的每一行都是"全亮"或"全暗"，都是 $(1,1,\\dots,1)$ 的倍数：秩 1。十字是"一道竖条 + 一道横条"，要 2 层；斜条纹和圆盘要的层数多得多——右图标出了每张图的秩。' },
            { kind: 'mc', fig: 'center', q: '做特征脸之前，为什么要先减去平均脸？', options: ['不减也一样，结果完全相同', '不减的话，第一个奇异方向几乎就是平均脸本身，白白占掉一层', '为了让所有像素都变成正数', '为了让表变成方阵'], answer: 1,
              explain: '右图：不减平均脸时，第一个左奇异向量（中）几乎就是平均脸（左）——它只说"这是一张脸"，不告诉我们脸和脸有什么不同。减掉以后（右），第一项才开始管"差别"。终章分析基因表，第一步也是中心化。' },
          ];
          const SHAPES = (() => {
            const mk = f => { const A = new Float64Array(64 * 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) A[y * 64 + x] = f(x + 0.5, y + 0.5) ? 0.9 : 0.15; return A; };
            const list = [mk((x, y) => (x - 32) ** 2 + (y - 32) ** 2 < 400), mk((x, y) => Math.floor(x + y) % 16 < 8), mk((x, y) => Math.floor(y) % 16 < 8), mk((x, y) => Math.abs(x - 32) < 6 || Math.abs(y - 32) < 6)];
            return list.map(A => { const d = svdImage(A, 64, 64); return { A, rank: d.S.filter(s => s > 1e-9 * d.S[0]).length }; });
          })();
          let qi = 0, score = 0, shown = false;
          const Fc = faces();
          // 不减平均时的 u₁ 全是同一个符号：按平均脸的亮度范围画出来，一眼看出它就是"平均脸"
          const rawImg = (() => { const r = Fc.raw, sg = r.reduce((a, v) => a + v, 0) < 0 ? -1 : 1, mr = maxAbs(r), mm = maxAbs(Fc.mean); return Float64Array.from(r, v => sg * v / mr * mm); })();
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            height: w => U.clamp(w * 0.56, 220, 330), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), q = QS[qi], Wd = p.W, H = p.H;
              if (q.fig === 'store') {
                const s = Math.min((Wd - 80) / 800, (H - 70) / 600), ox = 40, oy = 34, w = 800 * s, h = 600 * s, kk = 40 * s;
                p.px(g => {
                  g.strokeStyle = c.gold; g.lineWidth = 1.6; g.strokeRect(ox, oy, w, h);
                  g.fillStyle = Theme.a('gold', 0.08); g.fillRect(ox, oy, w, h);
                  if (shown) {
                    g.fillStyle = Theme.a('violet', 0.55); g.fillRect(ox, oy, kk, h); g.fillRect(ox + kk + 6, oy, w - kk - 6, kk);
                  }
                });
                p.labelPx('原图 600 × 800 = 480 000 个数', ox, oy - 12, { size: 11.5, color: c.gold });
                if (shown) {
                  p.labelPx('40 列 u：40 × 600', ox + kk + 8, oy + h / 2, { size: 11.5, color: c.violet, bg: true });
                  p.labelPx('40 行 vᵀ：40 × 800', ox + kk + 14, oy + kk + 12, { size: 11.5, color: c.violet, bg: true });
                  p.labelPx('另加 40 个 σ', ox + w, oy + h + 14, { size: 11, color: c.muted, align: 'right' });
                }
              } else if (q.fig === 'sig') {
                const x0 = 50, y0 = 30, bw = (Wd - 80) / 5, base = H - 40, unit = (base - y0) / 25;
                SIG.forEach((s, i) => {
                  const keep = i < 2, h = s * s * unit;
                  p.px(g => {
                    g.fillStyle = shown ? Theme.a(keep ? 'violet' : 'accent', 0.7) : Theme.a('ink2', 0.35);
                    g.fillRect(x0 + i * bw + bw * 0.2, base - h, bw * 0.6, h);
                  });
                  p.labelPx('σ' + (i + 1) + ' = ' + s, x0 + (i + 0.5) * bw, base + 12, { align: 'center', size: 11.5, num: true, color: c.ink2 });
                  p.labelPx(String(s * s), x0 + (i + 0.5) * bw, base - h - 9, { align: 'center', size: 11, mono: true, color: shown ? (keep ? c.violet : c.accent) : c.muted });
                });
                p.labelPx('柱高 = σᵢ²（"能量"）', x0, 14, { size: 11, color: c.muted });
                if (shown) p.labelPx(qi === 1 ? '留下 34 / 40' : '扔掉 4 + 1 + 1 = 6', Wd - 16, 14, { size: 12, color: qi === 1 ? c.violet : c.accent, align: 'right', weight: '600' });
              } else if (q.fig === 'imgs') {
                const w = (Wd - 50) / 4;
                SHAPES.forEach((S, i) => {
                  const r = fit(10 + i * (w + 10), 34, w, H - 70, 1);
                  blit(p, S.A, 64, 64, r, { frame: shown && i === 2 ? 'violet' : 'gold', label: 'ABCD'[i] });
                  if (shown) p.labelPx('秩 ' + S.rank, r.x + r.w / 2, r.y + r.h + 13, { align: 'center', size: 12, color: i === 2 ? c.violet : c.ink2, weight: '600' });
                });
              } else {
                const w = (Wd - 40) / 3, rs = [0, 1, 2].map(i => fit(10 + i * (w + 10), 34, w, H - 64, FW / FH));
                blit(p, Fc.mean, FW, FH, rs[0], { frame: 'violet', label: '平均脸' });
                if (shown) {
                  blit(p, rawImg, FW, FH, rs[1], { frame: 'ink2', label: '不减平均：u₁' });
                  blit(p, Fc.U[0], FW, FH, rs[2], { mode: 'signed', scale: maxAbs(Fc.U[0]), frame: 'blue', label: '减了平均：u₁' });
                } else [1, 2].forEach(i => p.labelPx('？', rs[i].x + rs[i].w / 2, rs[i].y + rs[i].h / 2, { align: 'center', size: 28, color: c.muted }));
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
            F.setCaption(QS[i].fig === 'store' ? '答完后画出要存的部分。' : QS[i].fig === 'sig' ? '每根柱子的高是 $\\sigma_i^2$。' : QS[i].fig === 'imgs' ? '答完后标出每张图的秩。' : '答完后揭晓中间和右边两张。');
            p.request();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'z7-q' });
            if (q.kind === 'num') {
              L.p(box, '**' + (i + 1) + '.**　' + q.q);
              let wrong = 0;
              W.numInput(box, {
                label: '答：', answer: q.ans, tol: q.tol, placeholder: '输入一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + q.hint : '答案是 $' + q.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + q.q, options: q.options, answer: q.answer, explain: q.explain, cols: i === 3 ? 2 : 1, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            shown = true; p.request();
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            const q = QS[i], els = [];
            if (q.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: q.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, ask(i)); }
          function result() {
            const stars = score >= 5 ? 3 : score >= 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '五题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '存储、能量、误差，三笔账都算得清清楚楚。' : '记住三笔账：存 $k(m+n+1)$ 个数；保留 $\\sum_{i\\le k}\\sigma_i^2$ 的能量；误差是扔掉的 $\\sigma_i^2$ 之和再开方。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 11 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：只留两项',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '一张图、一张脸、一段录像、一张投票表、一组光谱：它们都是大表，可真正起作用的只有前几项。SVD 把各层按重要性排好队，只留前 $k$ 层，就是最好的秩 $k$ 近似（埃卡特—扬）。',
              '回到终极问题。终章那张基因表（示意数据：' + gene().n + ' 人 × ' + gene().m + ' 个位点，每个位点先减平均、再除以标准差）也是一张大表。下面是它的前 10 级台阶：**前两级高出一大截**，后面是一片平平的噪声。',
              '只留前两项，乱糟糟的表里浮现出平缓的条纹——那就是地理。终章会把这两项画成一张散点图。',
            ],
            extra(text) {
              const G = gene();
              const R = rsvd(G.Z, 16, 3, 3);
              const ang = Float64Array.from({ length: G.m }, (_, l) => Math.atan2(R.V[1][l], R.V[0][l]));
              const ord = [...Array(G.m).keys()].sort((a, b) => ang[a] - ang[b]);
              const cache2 = {};
              // 先按 3 行 × 4 列一块求平均，再画（直接把 426 × 600 缩到一百多像素会出摩尔纹）
              const BR = 3, BC = 4, IR = Math.floor(G.n / BR), IC = Math.floor(G.m / BC);
              const img = k => {
                if (cache2[k]) return cache2[k];
                const A = new Float64Array(IR * IC);
                for (let i = 0; i < IR * BR; i++) for (let c = 0; c < IC * BC; c++) {
                  const l = ord[c];
                  let z = 0;
                  if (k === 0) z = G.Z[i][l];
                  else for (let j = 0; j < k; j++) z += R.S[j] * R.U[j][i] * R.V[j][l];
                  A[Math.floor(i / BR) * IC + Math.floor(c / BC)] += z / (BR * BC);
                }
                let sd = 0; for (let t = 0; t < A.length; t++) sd += A[t] * A[t];
                const amp = 5 * Math.sqrt(sd / A.length) || 1;                    // 每张图各自拉开对比度（±2.5 个标准差）
                for (let t = 0; t < A.length; t++) A[t] = 0.5 + A[t] / amp;
                return (cache2[k] = A);
              };
              let k = 2;
              const wrap = el('div', { class: 'z7-mile' });
              text.appendChild(wrap);
              const F = W.figure(wrap, { title: '基因表（示意）：只留前 $k$ 项', legend: [['blue', '第一项'], ['green', '第二项']] });
              const p = new Plot(F.body, {
                height: 190, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
                draw(p) {
                  const c = C(), hw = p.W * 0.66, r = { x: 8, y: 22, w: hw - 14, h: p.H - 30 };
                  blit(p, img(k), IC, IR, r, { frame: k ? 'violet' : 'gold', label: k ? '只留前 ' + k + ' 项' : '原表（标准化后）', smooth: true });
                  const bx = hw + 14, bw = (p.W - bx - 10) / 10, base = p.H - 22, top = 44;
                  const sh = R.S.slice(0, 10).map(s => s * s / G.total), mx = sh[0];
                  sh.forEach((v, i) => {
                    const h = v / mx * (base - top);
                    p.px(g => { g.fillStyle = Theme.a(i === 0 ? 'blue' : i === 1 ? 'green' : 'ink2', i < 2 ? 0.85 : 0.35); g.fillRect(bx + i * bw + 1, base - h, bw - 2, h); });
                  });
                  p.labelPx('各项占的方差', bx, 11, { size: 10.5, color: c.muted });
                  p.labelPx(pct(sh[0]), bx, top - 8, { size: 10.5, color: c.blue, mono: true });
                  p.labelPx(pct(sh[1]), bx + bw * 1.2, top + (1 - sh[1] / mx) * (base - top) - 8, { size: 10.5, color: c.green, mono: true });
                  p.labelPx('1', bx + bw / 2, base + 9, { align: 'center', size: 10, num: true, color: c.muted });
                  p.labelPx('10', bx + 9.5 * bw, base + 9, { align: 'center', size: 10, num: true, color: c.muted });
                },
              });
              const seg = W.seg([{ label: '原表', value: 0 }, { label: '前 1 项', value: 1 }, { label: '前 2 项', value: 2 }, { label: '前 5 项', value: 5 }], { value: k, onChange: v => { k = v; p.request(); } });
              F.controls.append(seg);
              F.setCaption('行是人（按国家从葡萄牙排到芬兰），列是位点（按它在前两项里的方向排好，原表也用同一个顺序）；每张图各自调了对比度。第 3 项以后是噪声：多留几项，条纹反而又糊了。');
            },
            notes: [
              '**秩 $k$ 近似**：只留 SVD 的前 $k$ 层 $A_k=\\sum_{i\\le k}\\sigma_i\\vec u_i\\vec v_i^{\\mathsf T}$；存 $k(m+n+1)$ 个数，代替 $mn$ 个。',
              '**能量**：所有格子的平方和 $=\\sum\\sigma_i^2$（各层互相垂直）；保留的比例 $\\sum_{i\\le k}\\sigma_i^2/\\sum\\sigma_i^2$，误差的平方是扔掉的 $\\sigma_i^2$ 之和。',
              '**埃卡特—扬**（1936）：在所有秩不超过 $k$ 的矩阵里，$A_k$ 离 $A$ 最近。',
              '**特征脸**：西罗维奇与柯比（1987）、特克与彭特兰（1991）——平均脸 + 几十张特征脸；认人时比较系数。小窍门：分解小的 $A^{\\mathsf T}A$。',
              '**低秩 + 稀疏**：监控录像 = 秩 1 的背景 + 稀疏的行人（坎德斯等，2011，鲁棒主成分分析）。',
              '**一条线**：国会表决几乎由一个维度决定（普尔与罗森塔尔，1985）。**数成分**：混合物光谱表的秩 = 成分数，看高出噪声线的台阶。',
              '**横平竖直便宜，斜线贵**：每层都是"一列乘一行"；同一张图转 30°，要多一倍以上的层。',
              '**随机化 SVD**（哈尔科、马丁松与特罗普，2011）：随机拍几张快照 → 正交化 → 分解小表；配合一两轮幂迭代。',
            ],
            next: '终章：基因画出地图。中心化、找出最伸展的两个方向（主成分），把每个人投影上去——散点会排成什么形状？再用一次旋转（卷一）去对齐地图。',
          });
        },
      },
    ],
  });
})();
