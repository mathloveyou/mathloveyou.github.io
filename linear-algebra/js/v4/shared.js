/* =========================================================
   LA（附卷 · 空间）—— 在前三卷的 LA 上追加：行最简形、四个基本子空间、子空间的和与交、幻方、模 2 线性代数
   ---------------------------------------------------------
   LA.rref(A)              行最简形 { R, pivots（主元所在列）, rank }
   LA.nullspace(A)         零空间的一组基（列向量数组；每个自由变量一个）
   LA.colspace(A)          列空间的一组基（取主元列）
   LA.rowspace(A)          行空间的一组基（行最简形的非零行）
   LA.leftNull(A)          左零空间：Aᵀ 的零空间
   LA.spanDim(vs)          一组向量张成的维数
   LA.inSpan(vs, v)        v 是否在 span(vs) 里（以及组合系数）{ ok, c }
   LA.projSub(B, v)        v 在 span(B) 上的正交投影 { p, e, x }（B 是一组基向量）
   LA.sumDim(U, V)、LA.capDim(U, V)  两个子空间（各给一组基）的和与交的维数（维数公式 dim(U+V) = dimU + dimV − dim(U∩V)）
   LA.MAGIC                幻方：lines(n)、constraints(n)（"每条线的和都等于第一行的和"）、dim(n)、isMagic(M)、
                           LUCAS（3×3 的通式 c、a、b 三个参数）、LOSHU、DURER、basis3（3×3 幻方空间的一组基，3×3 数阵）、basis3v（同一组基拉成长 9 的向量）
   LA.gf2                  模 2：rref、mul、mv；HAMMING = { G（4×7 生成矩阵）, H（3×7 校验矩阵）, encode, syndrome, decode }
   约定：矩阵是行数组；基向量是普通数组。
   ========================================================= */
(function () {
  'use strict';
  const LA = window.LA;
  const TOL = 1e-9;

  LA.rref = function (A) {
    const M = A.map(r => r.slice()), m = M.length, n = m ? M[0].length : 0, pivots = [];
    const big = Math.max(1e-300, ...M.flat().map(Math.abs));
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r; for (let i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
      if (Math.abs(M[p][c]) <= TOL * big) { for (let i = r; i < m; i++) M[i][c] = 0; continue; }
      [M[r], M[p]] = [M[p], M[r]];
      const pv = M[r][c]; for (let j = 0; j < n; j++) M[r][j] /= pv;
      for (let i = 0; i < m; i++) if (i !== r && M[i][c]) { const f = M[i][c]; for (let j = 0; j < n; j++) M[i][j] -= f * M[r][j]; }
      pivots.push(c); r++;
    }
    M.forEach(row => row.forEach((v, j) => { if (Math.abs(v) < 1e-12) row[j] = 0; }));
    return { R: M, pivots, rank: pivots.length };
  };
  LA.nullspace = function (A) {
    const n = A[0].length, { R, pivots } = LA.rref(A);
    const free = [...Array(n).keys()].filter(c => !pivots.includes(c));
    return free.map(f => { const v = new Array(n).fill(0); v[f] = 1; pivots.forEach((c, i) => { v[c] = -R[i][f]; }); return v; });
  };
  LA.colspace = function (A) { const { pivots } = LA.rref(A); return pivots.map(c => A.map(r => r[c])); };
  LA.rowspace = function (A) { const { R, rank } = LA.rref(A); return R.slice(0, rank); };
  LA.leftNull = A => LA.nullspace(LA.T(A));
  LA.spanDim = vs => (vs.length ? LA.rref(vs).rank : 0);
  LA.inSpan = function (vs, v) {
    if (!vs.length) return { ok: LA.norm(v) < TOL, c: [] };
    const A = LA.T(vs), M = A.map((r, i) => [...r, v[i]]), { R, pivots } = LA.rref(M);
    const k = vs.length;
    if (pivots.includes(k)) return { ok: false, c: null };
    const c = new Array(k).fill(0); pivots.forEach((pc, i) => { c[pc] = R[i][k]; });
    return { ok: true, c };
  };
  /** B 是一组基向量（每个长度与 v 相同） */
  LA.projSub = function (B, v) {
    const A = LA.T(B), At = B, x = LA.solve(LA.mul(At, A), LA.mv(At, v));
    const p = x ? LA.mv(A, x) : v.map(() => 0);
    return { p, e: LA.sub(v, p), x };
  };
  LA.sumDim = (U, V) => LA.spanDim([...U, ...V]);
  LA.capDim = (U, V) => LA.spanDim(U) + LA.spanDim(V) - LA.sumDim(U, V);

  /* ---------- 幻方 ---------- */
  LA.MAGIC = (function () {
    /** n×n 的 2n+2 条线（行、列、两条对角线），每条是一组格子下标（按行展开） */
    function lines(n, diag = true) {
      const L = [];
      for (let i = 0; i < n; i++) L.push([...Array(n)].map((_, j) => i * n + j));
      for (let i = 0; i < n; i++) L.push([...Array(n)].map((_, j) => j * n + i));
      if (diag) { L.push([...Array(n)].map((_, j) => j * n + j)); L.push([...Array(n)].map((_, j) => j * n + n - 1 - j)); }
      return L;
    }
    /** 约束矩阵：每条线的和 − 第一行的和 = 0（2n+1 个方程，n² 个未知数） */
    function constraints(n, diag = true) {
      const L = lines(n, diag);
      return L.slice(1).map(l => { const r = new Array(n * n).fill(0); l.forEach(k => { r[k] += 1; }); L[0].forEach(k => { r[k] -= 1; }); return r; });
    }
    const dim = (n, diag = true) => n * n - LA.rref(constraints(n, diag)).rank;   // 幻方：n² − 2n（n ≥ 3）；半幻方：(n−1)² + 1
    const isMagic = (M, diag = true) => { const n = M.length, f = M.flat(), s = lines(n, diag).map(l => l.reduce((t, k) => t + f[k], 0)); return { ok: s.every(v => Math.abs(v - s[0]) < 1e-9), sums: s }; };
    /** 3×3 幻方的通式（卢卡斯）：中心 c，另两个参数 a、b；幻和 3c */
    const LUCAS = (c, a, b) => [[c - b, c + a + b, c - a], [c - a + b, c, c + a - b], [c + a, c - a - b, c + b]];
    const LOSHU = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];          // c = 5, a = 3, b = 1
    const DURER = [[16, 3, 2, 13], [5, 10, 11, 8], [9, 6, 7, 12], [4, 15, 14, 1]];   // 1514 年《忧郁 I》，幻和 34
    const basis3 = [LUCAS(1, 0, 0), LUCAS(0, 1, 0), LUCAS(0, 0, 1)];               // 全 1、两个"和为 0"的幻方（3×3 数阵）
    const basis3v = basis3.map(M => M.flat());                                     // 同一组基，拉成长 9 的向量（给 inSpan、spanDim 用）
    return { lines, constraints, dim, isMagic, LUCAS, LOSHU, DURER, basis3, basis3v };
  })();

  /* ---------- 模 2 ---------- */
  LA.gf2 = (function () {
    const mv = (A, v) => A.map(r => r.reduce((s, a, k) => s ^ (a & v[k]), 0));
    const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, a, k) => s ^ (a & B[k][j]), 0)));
    function rref(A) {
      const M = A.map(r => r.slice()), m = M.length, n = M[0].length, pivots = [];
      let r = 0;
      for (let c = 0; c < n && r < m; c++) {
        let p = -1; for (let i = r; i < m; i++) if (M[i][c]) { p = i; break; }
        if (p < 0) continue;
        [M[r], M[p]] = [M[p], M[r]];
        for (let i = 0; i < m; i++) if (i !== r && M[i][c]) for (let j = 0; j < n; j++) M[i][j] ^= M[r][j];
        pivots.push(c); r++;
      }
      return { R: M, pivots, rank: r };
    }
    // 汉明 (7,4) 码（1950）：4 位数据 → 7 位码字；校验矩阵的第 k 列是 k 的二进制，伴随式直接指出出错的位置
    const H = [[0, 0, 0, 1, 1, 1, 1], [0, 1, 1, 0, 0, 1, 1], [1, 0, 1, 0, 1, 0, 1]];
    // 码字位置 1…7：数据放在 3、5、6、7，校验位放在 1、2、4
    function encode(d) {
      const c = new Array(7).fill(0); [c[2], c[4], c[5], c[6]] = d;
      c[0] = c[2] ^ c[4] ^ c[6]; c[1] = c[2] ^ c[5] ^ c[6]; c[3] = c[4] ^ c[5] ^ c[6];
      return c;
    }
    const G = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]].map(encode);
    const syndrome = c => mv(H, c);
    function decode(r) {
      const s = syndrome(r), pos = s[0] * 4 + s[1] * 2 + s[2];
      const c = r.slice(); if (pos) c[pos - 1] ^= 1;
      return { pos, c, d: [c[2], c[4], c[5], c[6]] };
    }
    return { mv, mul, rref, HAMMING: { G, H, encode, syndrome, decode } };
  })();
})();
