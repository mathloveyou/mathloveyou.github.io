/* =========================================================
   LA（卷二 · 不变）—— 在卷一的 LA 上追加：特征值、幂迭代、马尔可夫链、PageRank
   ---------------------------------------------------------
   LA.eig2(A)          2×2：特征值（实或复）与特征向量；A = λI 时 all = true（每个方向都是）
   LA.charPoly(A)      特征多项式系数（法捷耶夫—勒威耶），c[0]λⁿ + c[1]λⁿ⁻¹ + … + c[n]
   LA.roots(c)         多项式全部根（杜兰德—克尔纳），返回 [re, im]
   LA.eigvals(A)       任意小矩阵的特征值（按模从大到小），[re, im]
   LA.eigSym(A)        对称矩阵：雅可比方法，{ values（从大到小）, vectors（列）}
   LA.eigvec(A, λ)     实特征值 λ 的一个特征向量（解 (A−λI)v = 0）
   LA.power(A, x0, k, { norm: 'sum' | 'max' | '2', shift }) 幂迭代的全过程 { xs, ratios }
   LA.stationary(P)    列随机矩阵（每列和为 1）的平稳分布（要求平稳分布唯一：可约的矩阵会得到 null 或不可靠的结果，请改用幂迭代）
   LA.WEB              终章的示意网络（6 个网页）与 google(d)、pagerank(d, k)
   LA.fib(n)           第 n 个斐波那契数（BigInt 字符串）
   约定：转移矩阵按"列"写——第 j 列是从状态 j 出发去各处的概率（与 PageRank 文献一致），x_{k+1} = P x_k。
   ========================================================= */
(function () {
  'use strict';
  const LA = window.LA;

  /** 2×2 的特征值与特征向量。返回 { real, l1, l2, v1, v2, re, im }（复根时 v1/v2 为 null） */
  LA.eig2 = function (A) {
    const [[a, b], [c, d]] = A;
    const tr = a + d, det = a * d - b * c, disc = tr * tr / 4 - det;
    if (disc < -1e-14) {
      const re = tr / 2, im = Math.sqrt(-disc);
      return { real: false, re, im, l1: null, l2: null, v1: null, v2: null, tr, det };
    }
    const s = Math.sqrt(Math.max(0, disc)), l1 = tr / 2 + s, l2 = tr / 2 - s;
    const vec = l => {
      let v = Math.abs(b) > 1e-12 ? [b, l - a] : Math.abs(c) > 1e-12 ? [l - d, c] : (Math.abs(l - a) < 1e-12 ? [1, 0] : [0, 1]);
      const L = Math.hypot(v[0], v[1]); return [v[0] / L, v[1] / L];
    };
    let v1 = vec(l1), v2 = vec(l2);
    // A = λI：每个方向都是特征向量（all = true）
    const all = Math.abs(a - d) < 1e-12 * Math.max(1, Math.abs(a)) && Math.abs(b) < 1e-12 && Math.abs(c) < 1e-12;
    if (all) { v1 = [1, 0]; v2 = [0, 1]; }
    return { real: true, l1, l2, v1, v2, tr, det, all };
  };
  /** 特征多项式 det(λI − A) 的系数，c[0] = 1 */
  LA.charPoly = function (A) {
    const n = A.length;
    let M = LA.eye(n).map(r => r.map(() => 0));
    const c = [1];
    for (let k = 1; k <= n; k++) {
      const AM = LA.mul(A, M);
      M = AM.map((r, i) => r.map((v, j) => v + (i === j ? c[k - 1] : 0)));
      const AMk = LA.mul(A, M);
      let tr = 0; for (let i = 0; i < n; i++) tr += AMk[i][i];
      c.push(-tr / k);
    }
    return c;
  };
  /** 多项式根（复数 [re, im]），c[0]xⁿ + … + c[n] */
  LA.roots = function (c) {
    c = c.slice(); while (c.length > 1 && Math.abs(c[0]) < 1e-15) c.shift();
    const n = c.length - 1;
    if (n < 1) return [];
    const a = c.map(v => v / c[0]);
    const cm = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]];
    const cd = (x, y) => { const q = y[0] * y[0] + y[1] * y[1]; return [(x[0] * y[0] + x[1] * y[1]) / q, (x[1] * y[0] - x[0] * y[1]) / q]; };
    const ev = z => { let r = [1, 0]; for (let i = 1; i <= n; i++) r = [cm(r, z)[0] + a[i], cm(r, z)[1]]; return r; };
    const R = 1 + Math.max(...a.slice(1).map(Math.abs));
    let z = Array.from({ length: n }, (_, k) => { const t = 2 * Math.PI * k / n + 0.4; return [R * 0.9 * Math.cos(t), R * 0.9 * Math.sin(t)]; });
    for (let it = 0; it < 500; it++) {
      let move = 0;
      z = z.map((zi, i) => {
        let den = [1, 0];
        z.forEach((zj, j) => { if (j !== i) den = cm(den, [zi[0] - zj[0], zi[1] - zj[1]]); });
        const d = cd(ev(zi), den);
        move = Math.max(move, Math.hypot(d[0], d[1]));
        return [zi[0] - d[0], zi[1] - d[1]];
      });
      if (move < 1e-14) break;
    }
    // 重根：迭代会把它散成一小簇对称分布的近似值，取簇的平均值能把精度从约 1e-5 提回到 1e-10 左右
    const used = new Array(n).fill(false), out = [];
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      const grp = [i]; used[i] = true;
      for (let j = i + 1; j < n; j++) if (!used[j] && Math.hypot(z[j][0] - z[i][0], z[j][1] - z[i][1]) < 2e-4 * Math.max(1, Math.hypot(z[i][0], z[i][1]))) { grp.push(j); used[j] = true; }
      const m = [grp.reduce((t, k) => t + z[k][0], 0) / grp.length, grp.reduce((t, k) => t + z[k][1], 0) / grp.length];
      grp.forEach(() => out.push(m.slice()));
    }
    return out.map(([re, im]) => [Math.abs(re) < 1e-12 ? 0 : re, Math.abs(im) < 1e-7 * Math.max(1, Math.abs(re)) ? 0 : im]);
  };
  /** 特征值（按模从大到小）；实根的虚部为 0 */
  LA.eigvals = A => LA.roots(LA.charPoly(A)).sort((p, q) => Math.hypot(q[0], q[1]) - Math.hypot(p[0], p[1]) || q[0] - p[0]);
  /** 对称矩阵的特征分解（雅可比旋转） */
  LA.eigSym = function (A) {
    const n = A.length, M = A.map(r => r.slice()), V = LA.eye(n);
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += M[p][q] * M[p][q];
      if (off < 1e-22) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(M[p][q]) < 1e-300) continue;
        const th = (M[q][q] - M[p][p]) / (2 * M[p][q]);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const mkp = M[k][p], mkq = M[k][q]; M[k][p] = c * mkp - s * mkq; M[k][q] = s * mkp + c * mkq; }
        for (let k = 0; k < n; k++) { const mpk = M[p][k], mqk = M[q][k]; M[p][k] = c * mpk - s * mqk; M[q][k] = s * mpk + c * mqk; }
        for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
      }
    }
    const idx = [...Array(n).keys()].sort((i, j) => M[j][j] - M[i][i]);
    return { values: idx.map(i => M[i][i]), vectors: V.map(r => idx.map(i => r[i])) };
  };
  /** 实特征值 λ 的一个特征向量（单位长度，第一个非零分量为正） */
  LA.eigvec = function (A, lam) {
    const n = A.length, B = A.map((r, i) => r.map((v, j) => v - (i === j ? lam : 0)));
    // 行化简找零空间的一个方向
    const M = B.map(r => r.slice()), piv = [];
    let r = 0;
    const big = Math.max(1e-300, ...M.flat().map(Math.abs));
    for (let c = 0; c < n && r < n; c++) {
      let p = r; for (let i = r + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
      if (Math.abs(M[p][c]) < 1e-9 * big) continue;
      [M[r], M[p]] = [M[p], M[r]];
      const pv = M[r][c]; for (let j = 0; j < n; j++) M[r][j] /= pv;
      for (let i = 0; i < n; i++) if (i !== r) { const f = M[i][c]; for (let j = 0; j < n; j++) M[i][j] -= f * M[r][j]; }
      piv.push(c); r++;
    }
    const free = [...Array(n).keys()].find(c => !piv.includes(c));
    if (free == null) {
      // λ 只是近似值（数值误差让 A − λI 没被判成奇异）：改用反幂迭代
      const sc = Math.max(1, Math.abs(lam)), sh = lam + 1e-9 * sc;
      const Bs = A.map((r, i) => r.map((v, j) => v - (i === j ? sh : 0)));
      let v = A.map((_, i) => 1 + 0.1 * i);
      for (let it = 0; it < 4; it++) { const w = LA.solve(Bs, v); if (!w) break; const L = LA.norm(w); v = w.map(x => x / L); }
      const s0 = Math.sign(v.find(x => Math.abs(x) > 1e-12) || 1);
      const res = LA.norm(LA.sub(LA.mv(A, v), LA.scale(v, lam)));
      return res < 1e-6 * sc ? v.map(x => s0 * x) : null;
    }
    const v = new Array(n).fill(0); v[free] = 1;
    piv.forEach((c, i) => { v[c] = -M[i][free]; });
    const L = LA.norm(v), s = Math.sign(v.find(x => Math.abs(x) > 1e-12) || 1);
    return v.map(x => s * x / L);
  };
  /** 幂迭代：返回每一步的向量与"相邻两步的放大倍数"估计 */
  LA.power = function (A, x0, k = 30, o = {}) {
    const nrm = o.norm || '2';
    const N = v => nrm === 'sum' ? v.reduce((s, x) => s + x, 0) : nrm === 'max' ? v.reduce((m, x) => (Math.abs(x) > Math.abs(m) ? x : m), 0) : LA.norm(v);
    let x = x0.slice(); const n0 = N(x); x = x.map(v => v / n0);
    const xs = [x.slice()], ratios = [];
    for (let i = 0; i < k; i++) {
      let y = LA.mv(A, x);
      if (o.shift) y = y.map((v, j) => v - o.shift * x[j]);
      const s = N(y); ratios.push(s);
      x = y.map(v => v / s); xs.push(x.slice());
    }
    return { xs, ratios, x };
  };
  /** 列随机矩阵的平稳分布：解 (P − I)π = 0，Σπ = 1 */
  LA.stationary = function (P) {
    const n = P.length;
    const A = P.map((r, i) => r.map((v, j) => v - (i === j ? 1 : 0)));
    A[n - 1] = new Array(n).fill(1);
    const b = new Array(n).fill(0); b[n - 1] = 1;
    return LA.solve(A, b);
  };
  /**
   * 终章的示意网络：6 个网页，箭头表示"链接到"。
   * 入链最多的是"百科"（4 条），排名第一的却是"首页"：百科把全部的票都投给了首页。
   * d = 0.85 时 PageRank ≈ 首页 0.334、百科 0.234、商店 0.139、新闻 0.120、博客 0.104、论坛 0.069；
   * 从均匀分布出发，幂迭代 11 步误差小于 10⁻⁴、20 步小于 10⁻⁶。
   */
  LA.WEB = (function () {
    const names = ['首页', '新闻', '百科', '论坛', '博客', '商店'];
    const links = [[1, 2, 5], [0, 2], [0], [2, 4, 5], [3, 2], [0, 4]];
    const n = names.length;
    const M = Array.from({ length: n }, () => new Array(n).fill(0));
    links.forEach((out, j) => out.forEach(i => { M[i][j] = 1 / out.length; }));
    const indeg = names.map((_, i) => links.filter(l => l.includes(i)).length);
    /** 谷歌矩阵 G = d·M + (1−d)/n·全 1 */
    const google = (d = 0.85) => M.map(r => r.map(v => d * v + (1 - d) / n));
    /** 幂迭代的全过程：从均匀分布出发 */
    function pagerank(d = 0.85, k = 60) {
      const G = google(d);
      let x = new Array(n).fill(1 / n); const xs = [x.slice()];
      for (let i = 0; i < k; i++) { x = LA.mv(G, x); xs.push(x.slice()); }
      return { x, xs };
    }
    return { names, links, n, M, indeg, google, pagerank };
  })();
  LA.fib = function (n) { let a = 0n, b = 1n; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a.toString(); };
  LA.PHI = (1 + Math.sqrt(5)) / 2;
})();
