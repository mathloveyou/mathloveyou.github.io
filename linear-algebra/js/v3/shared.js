/* =========================================================
   LA（卷三 · 最近）—— 在卷一、卷二的 LA 上追加：投影、最小二乘、正交化、SVD、主成分、欧洲 DNA 示意数据
   ---------------------------------------------------------
   LA.rng(seed)、LA.gauss(R)    可复现的随机数（同一个种子，每次结果一样）
   LA.projLine(b, a)            b 在直线 span(a) 上的投影 { p, e, t }（t 是倍数）
   LA.lsq(A, b)                 最小二乘：解 AᵀA x̂ = Aᵀb，返回 { x, p, e, normE }
   LA.fitLine(pts)              点集的最小二乘直线 y = c + m x：{ c, m, r2 }
   LA.gramSchmidt(cols)         施密特正交化（列向量数组）→ { Q（单位正交列）, R, steps }
   LA.svd2(A)                   2×2：A = U Σ Vᵀ，{ U, S: [σ1, σ2], V（列是右奇异向量）, th1（Vᵀ 的转角）, th2（U 的转角）, refl }
   LA.svd(A)                    任意 m×n（单边雅可比）：{ U（m×r）, S（长 r）, V（n×r）}，奇异值从大到小
   LA.lowRank(svd, k)           取前 k 项重建矩阵
   LA.pca(X, k, o)              行是样本：中心化（o.standardize 时再除以标准差）后取前 k 个主成分
                                { scores（n×k）, values（方差）, total（总方差）, explained（比例）}；n 远大于 m 时也快
   LA.procrustes(P, Q)          把点集 P 旋转（必要时翻面）、缩放、平移去贴 Q：{ deg, refl, scale, R2, residuals, map(p) }
   LA.EUROPE()                  终章的示意数据（第一次调用时生成，之后复用）：
                                约 430 个"欧洲人"、600 个位点，等位基因频率随地理位置平缓变化（隔离—距离模型）。
                                不是诺文布雷等人的真实数据；结构相同，规模小得多。
                                { people: [{ cn, code, lat, lon, p: [东向 km, 北向 km] }], G（n×m，0/1/2）, m, xy(lat, lon), regions }
   约定：向量都是普通数组；矩阵是行数组。
   ========================================================= */
(function () {
  'use strict';
  const LA = window.LA;

  LA.rng = function (seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  LA.gauss = R => { let u = 0; while (!u) u = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * R()); };

  LA.projLine = function (b, a) {
    const t = LA.dot(a, b) / LA.dot(a, a), p = LA.scale(a, t);
    return { t, p, e: LA.sub(b, p) };
  };
  LA.lsq = function (A, b) {
    const At = LA.T(A), x = LA.solve(LA.mul(At, A), LA.mv(At, b));
    if (!x) return null;
    const p = LA.mv(A, x), e = LA.sub(b, p);
    return { x, p, e, normE: LA.norm(e) };
  };
  LA.fitLine = function (pts) {
    const n = pts.length, mx = pts.reduce((s, q) => s + q[0], 0) / n, my = pts.reduce((s, q) => s + q[1], 0) / n;
    let sxx = 0, sxy = 0, syy = 0;
    pts.forEach(([x, y]) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (y - my); syy += (y - my) ** 2; });
    const m = sxy / sxx, c = my - m * mx;
    return { c, m, r2: sxx && syy ? sxy * sxy / (sxx * syy) : 1, mx, my };
  };
  LA.gramSchmidt = function (cols) {
    const Q = [], n = cols.length, R = Array.from({ length: n }, () => new Array(n).fill(0)), steps = [];
    cols.forEach((v, j) => {
      let w = v.slice();
      const parts = [];
      for (let i = 0; i < Q.length; i++) {
        const r = LA.dot(Q[i], w); R[i][j] = r;      // 用"当前剩下的 w"做内积（修正的施密特，数值上稳定；精确计算时与用 v 相同）
        parts.push(LA.scale(Q[i], r));
        w = LA.sub(w, LA.scale(Q[i], r));
      }
      const L = LA.norm(w); R[j][j] = L;
      const q = L > 1e-12 ? LA.scale(w, 1 / L) : w.map(() => 0);
      steps.push({ v, parts, w, q, len: L });
      Q.push(q);
    });
    return { Q, R, steps };
  };
  /**
   * 2×2 奇异值分解 A = U Σ Vᵀ（V 的两列是 AᵀA 的特征向量）。V 总取成旋转；det A < 0 时 U 是一个反射（refl = true）。
   * th1：Vᵀ 的转角（第一次旋转）；th2：U 的转角（第二次旋转；refl 时 U = R(th2)·diag(1, −1)）。
   */
  LA.svd2 = function (A) {
    const AtA = LA.mul(LA.T(A), A), e = LA.eigSym(AtA);
    let V = e.vectors;
    if (V[0][0] * V[1][1] - V[0][1] * V[1][0] < 0) V = V.map(r => [r[0], -r[1]]);
    const S = e.values.map(l => Math.sqrt(Math.max(0, l)));
    const v1 = [V[0][0], V[1][0]], v2 = [V[0][1], V[1][1]];
    const u1 = S[0] > 1e-14 ? LA.scale(LA.mv(A, v1), 1 / S[0]) : [1, 0];
    const u2 = S[1] > 1e-12 * Math.max(1, S[0]) ? LA.scale(LA.mv(A, v2), 1 / S[1]) : [-u1[1], u1[0]];
    const U = [[u1[0], u2[0]], [u1[1], u2[1]]];
    const refl = U[0][0] * U[1][1] - U[0][1] * U[1][0] < 0;
    return { U, S, V, th1: -Math.atan2(V[1][0], V[0][0]), th2: Math.atan2(U[1][0], U[0][0]), refl };
  };
  LA.svd = function (A) {
    const m = A.length, n = A[0].length;
    const U = A.map(r => r.slice()), V = LA.eye(n);
    for (let sweep = 0; sweep < 80; sweep++) {
      let rot = 0;
      for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
        let al = 0, be = 0, ga = 0;
        for (let i = 0; i < m; i++) { al += U[i][p] * U[i][p]; be += U[i][q] * U[i][q]; ga += U[i][p] * U[i][q]; }
        if (Math.abs(ga) < 1e-15 * Math.sqrt(al * be) || ga === 0) continue;
        rot++;
        const z = (be - al) / (2 * ga), t = Math.sign(z || 1) / (Math.abs(z) + Math.sqrt(1 + z * z));
        const c = 1 / Math.sqrt(1 + t * t), s = c * t;
        for (let i = 0; i < m; i++) { const x = U[i][p], y = U[i][q]; U[i][p] = c * x - s * y; U[i][q] = s * x + c * y; }
        for (let i = 0; i < n; i++) { const x = V[i][p], y = V[i][q]; V[i][p] = c * x - s * y; V[i][q] = s * x + c * y; }
      }
      if (!rot) break;
    }
    const S = [...Array(n).keys()].map(j => Math.sqrt(U.reduce((s, r) => s + r[j] * r[j], 0)));
    const idx = [...Array(n).keys()].sort((i, j) => S[j] - S[i]);
    const r = Math.min(m, n);
    const Sv = idx.slice(0, r).map(j => S[j]);
    const Uo = U.map(row => idx.slice(0, r).map((j, k) => (Sv[k] > 1e-14 ? row[j] / Sv[k] : 0)));
    const Vo = V.map(row => idx.slice(0, r).map(j => row[j]));
    return { U: Uo, S: Sv, V: Vo };
  };
  LA.lowRank = function (d, k) {
    const m = d.U.length, n = d.V.length, out = Array.from({ length: m }, () => new Array(n).fill(0));
    for (let t = 0; t < k && t < d.S.length; t++) {
      const s = d.S[t];
      for (let i = 0; i < m; i++) { const u = d.U[i][t] * s; if (!u) continue; for (let j = 0; j < n; j++) out[i][j] += u * d.V[j][t]; }
    }
    return out;
  };
  /** 主成分：对 X Xᵀ（n×n）做块幂迭代，不显式算 m×m 的协方差 */
  LA.pca = function (X, k = 2, o = {}) {
    const n = X.length, m = X[0].length;
    const Z = X.map(r => Float64Array.from(r));
    for (let l = 0; l < m; l++) {
      let mu = 0; for (let i = 0; i < n; i++) mu += Z[i][l]; mu /= n;
      let sd = 1;
      if (o.standardize) { let v = 0; for (let i = 0; i < n; i++) v += (Z[i][l] - mu) ** 2; sd = Math.sqrt(v / n) || 1; }
      for (let i = 0; i < n; i++) Z[i][l] = (Z[i][l] - mu) / sd;
    }
    const mulZZt = v => {
      const t = new Float64Array(m);
      for (let i = 0; i < n; i++) { const vi = v[i], r = Z[i]; if (vi) for (let l = 0; l < m; l++) t[l] += r[l] * vi; }
      const u = new Float64Array(n);
      for (let i = 0; i < n; i++) { let s = 0; const r = Z[i]; for (let l = 0; l < m; l++) s += r[l] * t[l]; u[i] = s; }
      return u;
    };
    const R = LA.rng(o.seed || 7);
    let V = Array.from({ length: k }, () => Float64Array.from({ length: n }, () => R() - 0.5));
    const orth = () => V.forEach((v, j) => {
      for (let i = 0; i < j; i++) { let c = 0; for (let t = 0; t < n; t++) c += v[t] * V[i][t]; for (let t = 0; t < n; t++) v[t] -= c * V[i][t]; }
      let L = 0; for (let t = 0; t < n; t++) L += v[t] * v[t]; L = Math.sqrt(L); for (let t = 0; t < n; t++) v[t] /= L;
    });
    orth();
    for (let it = 0; it < (o.iters || 120); it++) { V = V.map(mulZZt); orth(); }
    const values = V.map(v => { const u = mulZZt(v); let s = 0; for (let t = 0; t < n; t++) s += u[t] * v[t]; return s / n; });
    let total = 0; for (let i = 0; i < n; i++) for (let l = 0; l < m; l++) total += Z[i][l] * Z[i][l]; total /= n;
    const scores = Array.from({ length: n }, (_, i) => V.map((v, j) => v[i] * Math.sqrt(values[j] * n)));
    return { scores, values, total, explained: values.map(v => v / total), Z };
  };
  /** 普氏分析：P、Q 都是 [[x, y], …]（同样的顺序） */
  LA.procrustes = function (P, Q) {
    const n = P.length;
    const mean = A => [A.reduce((s, a) => s + a[0], 0) / n, A.reduce((s, a) => s + a[1], 0) / n];
    const mp = mean(P), mq = mean(Q);
    const Pc = P.map(a => [a[0] - mp[0], a[1] - mp[1]]), Qc = Q.map(a => [a[0] - mq[0], a[1] - mq[1]]);
    const tot = Qc.reduce((t, b) => t + b[0] * b[0] + b[1] * b[1], 0);
    let best = null;
    for (const refl of [false, true]) {
      const Pr = refl ? Pc.map(a => [a[0], -a[1]]) : Pc;
      let sxx = 0, sxy = 0;
      Pr.forEach((a, i) => { const b = Qc[i]; sxx += a[0] * b[0] + a[1] * b[1]; sxy += a[0] * b[1] - a[1] * b[0]; });
      const th = Math.atan2(sxy, sxx), c = Math.cos(th), s = Math.sin(th);
      const Rt = Pr.map(a => [c * a[0] - s * a[1], s * a[0] + c * a[1]]);
      const k = Rt.reduce((t, a, i) => t + a[0] * Qc[i][0] + a[1] * Qc[i][1], 0) / Rt.reduce((t, a) => t + a[0] * a[0] + a[1] * a[1], 0);
      const res = Rt.map((a, i) => Math.hypot(k * a[0] - Qc[i][0], k * a[1] - Qc[i][1]));
      const R2 = 1 - res.reduce((t, e) => t + e * e, 0) / tot;
      if (!best || R2 > best.R2) {
        best = { deg: th * 180 / Math.PI, refl, scale: k, R2, residuals: res,
          map: p => { const x = p[0] - mp[0], y = (refl ? -1 : 1) * (p[1] - mp[1]); return [k * (c * x - s * y) + mq[0], k * (s * x + c * y) + mq[1]]; } };
      }
    }
    return best;
  };
  /**
   * 终章示意数据。地区点（国名、代码、纬度、经度、人数），人在地区点附近随机散开；
   * 每个位点：一个随机方向的平缓梯度 + 一个随机的"斑块"，等位基因频率 f = logistic(…)，基因型 = 两次抽签（0/1/2）。
   * 种子固定为 20081113（诺文布雷等人的论文 2008 年 11 月发表），所以每次生成的数据完全一样。
   * 实测（标准化后）：PC1、PC2 各解释约 8%、7% 的方差；普氏对齐后 R² ≈ 0.97，中位误差约 140 km。
   */
  let EU = null;
  LA.EUROPE = function () {
    if (EU) return EU;
    const R = LA.rng(20081113), gauss = () => LA.gauss(R);
    const REG = [
      ['葡萄牙', 'PT', 39.6, -8.2, 24], ['西班牙', 'ES', 40.3, -3.7, 30], ['西班牙', 'ES', 37.6, -5.0, 14], ['西班牙', 'ES', 42.0, 1.0, 12],
      ['法国', 'FR', 48.5, 2.3, 18], ['法国', 'FR', 45.0, 0.5, 14], ['法国', 'FR', 45.5, 5.0, 14],
      ['英国', 'UK', 52.5, -1.5, 24], ['英国', 'UK', 56.0, -4.0, 10], ['爱尔兰', 'IE', 53.2, -7.8, 14],
      ['比利时', 'BE', 50.7, 4.5, 10], ['荷兰', 'NL', 52.3, 5.5, 12], ['德国', 'DE', 52.5, 10.0, 18], ['德国', 'DE', 49.0, 9.5, 16],
      ['瑞士', 'CH', 46.8, 8.2, 14], ['奥地利', 'AT', 47.5, 14.0, 12], ['捷克', 'CZ', 49.8, 15.5, 10], ['波兰', 'PL', 52.0, 19.5, 18],
      ['意大利', 'IT', 45.5, 9.5, 16], ['意大利', 'IT', 43.0, 12.0, 14], ['意大利', 'IT', 40.8, 15.5, 12], ['意大利', 'IT', 38.9, 16.5, 8], ['意大利', 'IT', 37.5, 14.0, 8],
      ['匈牙利', 'HU', 47.3, 19.3, 12], ['塞尔维亚', 'RS', 44.0, 20.8, 10], ['罗马尼亚', 'RO', 45.8, 25.0, 12], ['希腊', 'GR', 39.0, 22.0, 14],
      ['丹麦', 'DK', 55.8, 10.0, 8], ['瑞典', 'SE', 59.5, 16.0, 10], ['挪威', 'NO', 60.5, 9.0, 8], ['芬兰', 'FI', 62.0, 25.5, 10],
    ];
    const LAT0 = 48, D2R = Math.PI / 180;
    const xy = (lat, lon) => [lon * Math.cos(LAT0 * D2R) * 111.32, lat * 110.57];
    const people = [];
    REG.forEach(([cn, code, lat, lon, k]) => { for (let i = 0; i < k; i++) { const la = lat + gauss() * 0.9, lo = lon + gauss() * 1.2; people.push({ cn, code, lat: la, lon: lo, p: xy(la, lo) }); } });
    const n = people.length, m = 600;
    const cx = people.reduce((s, q) => s + q.p[0], 0) / n, cy = people.reduce((s, q) => s + q.p[1], 0) / n;
    const G = people.map(() => new Array(m).fill(0));
    for (let l = 0; l < m; l++) {
      const th = R() * Math.PI * 2, s = 0.4 + R() * 0.9, base = (R() - 0.5) * 1.2;
      const bx = cx + (R() - 0.5) * 3000, by = cy + (R() - 0.5) * 2400, bw = 400 + R() * 700, ba = (R() - 0.5) * 1.6;
      for (let i = 0; i < n; i++) {
        const [x, y] = people[i].p;
        const g = ((x - cx) * Math.cos(th) + (y - cy) * Math.sin(th)) / 1000 * s;
        const bump = ba * Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / (2 * bw * bw));
        const f = 1 / (1 + Math.exp(-(base + g + bump)));
        G[i][l] = (R() < f ? 1 : 0) + (R() < f ? 1 : 0);
      }
    }
    EU = { people, G, m, n, xy, regions: REG, LAT0 };
    return EU;
  };
})();
