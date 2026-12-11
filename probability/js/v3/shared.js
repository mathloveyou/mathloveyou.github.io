/* =========================================================
   《偶然》卷三共用工具 PR3（卷一的 PR、卷二的 PR2 照常可用）
   ---------------------------------------------------------
   数据
     PR3.WC2022                     2022 年世界杯 64 场：{ stage, date, a, b, x, y, xe, ye, pens }
                                      x, y：90 分钟比分（含补时，不含加时、点球）；xe, ye：加时后比分或 null；
                                      pens：[a 进, a 罚, b 进, b 罚] 或 null。来源：维基百科 2022 FIFA World Cup 各小组、淘汰赛与决赛页面；
                                      合计 90 分钟 168 球、加时后 172 球；点球大战 41 罚 26 中（ouran/data/wc2022.tsv 同源）。
     PR3.teamGoals()                128 个"队·场"的 90 分钟进球数（每场先 a 后 b）
     PR3.lambda()                   168 / 128 = 1.3125
     PR3.teamRecord(name, o)        { played, scored, conceded, matches }；o.before = 'Final'、'SF' 等（只算该队这一阶段比赛之前的场次）
     PR3.STAGES                     ['A'…'H'（小组）, 'R16', 'QF', 'SF', '3rd', 'Final'] 的顺序；注意小组 'F' 与决赛 'Final' 不同
   概率质量与密度
     pois(l,k)  poisPmf(l,n)  poisCdf(l,k)  geom(p,k)（第 k 次首次成功，k≥1）  negbin(r,p,k)（失败 k 次后第 r 次成功；r 可非整数）
     skellam(l1,l2,k)（X−Y=k，X~Pois(l1)、Y~Pois(l2) 独立）  expPdf(l,x)  expCdf(l,x)
     normPdf(x,mu,s)  normCdf(x,mu,s)（误差 < 1e-7）  normSf(x,mu,s)（上尾，远处也精确）  normInv(p)（标准正态分位数）
   比分
     scoreMatrix(l1, l2, n)         n×n 矩阵 M[i][j] = P(第一队 i 球, 第二队 j 球)（独立泊松；n 默认 10）
     dixonColes(l1, l2, rho, n)     迪克森—科尔斯（1997）低比分修正（rho 为负时 0:0、1:1 变多），重新归一
     outcome(M)                     { win, draw, loss }
     extraTime(l1, l2, from, o)     从 90 分钟比分 from=[i,j] 出发，再踢 o.minutes（默认 30）分钟，返回加时后比分的矩阵
     strength(a, b, o)              用两队决赛前（o.before，默认 'Final'）90 分钟的进失球估计 [λa, λb] = [a 场均进 × b 场均失 / λ, …]
     shootout(p1, p2, o)            点球大战第一队获胜的概率（五轮，提前结束的规则照算，之后突然死亡；精确计算）
                                      另返回 { win, levelAfter5 }：调用 PR3.shootoutDetail(p1, p2)
   抽样（r 为 PR.rng）
     sampleExp(r,l)  samplePois(r,l)  sampleGeom(r,p)  sampleNormal(r,mu,s)  sampleNegbin(r,rr,p)
     prdC(p)                        伪随机分布（PRD）中名义概率 p 对应的常数 C（第 n 次的发生概率为 min(1, nC)）；prdC(0.25)≈0.08474
     prd(r, C)                      返回一个函数：每调用一次，按 PRD 返回 true（发生）/ false
   画图（p 为 Plot）
     hist(p, values, o)             金色频率直方图：o = { bins: [左端点…], w（离散时柱宽，默认 0.7）, discrete: true/false, normalize: true（画概率）, color }
                                      离散时 values 是整数，柱心在整数上；返回每柱的计数或频率
     density(p, f, o)               蓝色密度曲线：o = { from, to, fill: true, color, alpha }
     matrix(p, M, o)                比分矩阵热图：o = { n（显示到几球）, x0, y0（左下角）, cell（格宽，默认 1）, diag: true, hl: [i,j], label: true（格子不足 30 像素时自动不写字）, fontSize }
                                      行 i（第一队）向上、列 j（第二队）向右；颜色深浅 ∝ 概率；对角线紫框
     fitTable(parent, obs, exp, labels, o) 实测 vs 预测的小表（HTML），末行给出 χ² 与自由度；返回 { chi2, df }
   批量模拟
     batch(total, chunk, step, done) 用 U.timeout 分批：step(k, n) 处理第 k 批（n 个）；全部完成后 done()；返回 { cancel() }
                                      后台标签页里 requestAnimationFrame 会停住，所以长模拟一律用它（或自己用 U.timeout 分批）
   ========================================================= */
(function () {
  'use strict';
  const PR3 = window.PR3 = {};

  /* ---------- 数据 ---------- */
  const RAW = [
    ['A', '2022-11-20', 'Qatar', 0, 2, 'Ecuador'], ['A', '2022-11-21', 'Senegal', 0, 2, 'Netherlands'], ['A', '2022-11-25', 'Qatar', 1, 3, 'Senegal'],
    ['A', '2022-11-25', 'Netherlands', 1, 1, 'Ecuador'], ['A', '2022-11-29', 'Ecuador', 1, 2, 'Senegal'], ['A', '2022-11-29', 'Netherlands', 2, 0, 'Qatar'],
    ['B', '2022-11-21', 'England', 6, 2, 'Iran'], ['B', '2022-11-21', 'United States', 1, 1, 'Wales'], ['B', '2022-11-25', 'Wales', 0, 2, 'Iran'],
    ['B', '2022-11-25', 'England', 0, 0, 'United States'], ['B', '2022-11-29', 'Wales', 0, 3, 'England'], ['B', '2022-11-29', 'Iran', 0, 1, 'United States'],
    ['C', '2022-11-22', 'Argentina', 1, 2, 'Saudi Arabia'], ['C', '2022-11-22', 'Mexico', 0, 0, 'Poland'], ['C', '2022-11-26', 'Poland', 2, 0, 'Saudi Arabia'],
    ['C', '2022-11-26', 'Argentina', 2, 0, 'Mexico'], ['C', '2022-11-30', 'Poland', 0, 2, 'Argentina'], ['C', '2022-11-30', 'Saudi Arabia', 1, 2, 'Mexico'],
    ['D', '2022-11-22', 'Denmark', 0, 0, 'Tunisia'], ['D', '2022-11-22', 'France', 4, 1, 'Australia'], ['D', '2022-11-26', 'Tunisia', 0, 1, 'Australia'],
    ['D', '2022-11-26', 'France', 2, 1, 'Denmark'], ['D', '2022-11-30', 'Australia', 1, 0, 'Denmark'], ['D', '2022-11-30', 'Tunisia', 1, 0, 'France'],
    ['E', '2022-11-23', 'Germany', 1, 2, 'Japan'], ['E', '2022-11-23', 'Spain', 7, 0, 'Costa Rica'], ['E', '2022-11-27', 'Japan', 0, 1, 'Costa Rica'],
    ['E', '2022-11-27', 'Spain', 1, 1, 'Germany'], ['E', '2022-12-01', 'Japan', 2, 1, 'Spain'], ['E', '2022-12-01', 'Costa Rica', 2, 4, 'Germany'],
    ['F', '2022-11-23', 'Morocco', 0, 0, 'Croatia'], ['F', '2022-11-23', 'Belgium', 1, 0, 'Canada'], ['F', '2022-11-27', 'Belgium', 0, 2, 'Morocco'],
    ['F', '2022-11-27', 'Croatia', 4, 1, 'Canada'], ['F', '2022-12-01', 'Croatia', 0, 0, 'Belgium'], ['F', '2022-12-01', 'Canada', 1, 2, 'Morocco'],
    ['G', '2022-11-24', 'Switzerland', 1, 0, 'Cameroon'], ['G', '2022-11-24', 'Brazil', 2, 0, 'Serbia'], ['G', '2022-11-28', 'Cameroon', 3, 3, 'Serbia'],
    ['G', '2022-11-28', 'Brazil', 1, 0, 'Switzerland'], ['G', '2022-12-02', 'Serbia', 2, 3, 'Switzerland'], ['G', '2022-12-02', 'Cameroon', 1, 0, 'Brazil'],
    ['H', '2022-11-24', 'Uruguay', 0, 0, 'South Korea'], ['H', '2022-11-24', 'Portugal', 3, 2, 'Ghana'], ['H', '2022-11-28', 'South Korea', 2, 3, 'Ghana'],
    ['H', '2022-11-28', 'Portugal', 2, 0, 'Uruguay'], ['H', '2022-12-02', 'Ghana', 0, 2, 'Uruguay'], ['H', '2022-12-02', 'South Korea', 2, 1, 'Portugal'],
    ['R16', '2022-12-03', 'Netherlands', 3, 1, 'United States'], ['R16', '2022-12-03', 'Argentina', 2, 1, 'Australia'],
    ['R16', '2022-12-04', 'France', 3, 1, 'Poland'], ['R16', '2022-12-04', 'England', 3, 0, 'Senegal'],
    ['R16', '2022-12-05', 'Japan', 1, 1, 'Croatia', 1, 1, [1, 4, 3, 4]], ['R16', '2022-12-05', 'Brazil', 4, 1, 'South Korea'],
    ['R16', '2022-12-06', 'Morocco', 0, 0, 'Spain', 0, 0, [3, 4, 0, 3]], ['R16', '2022-12-06', 'Portugal', 6, 1, 'Switzerland'],
    ['QF', '2022-12-09', 'Croatia', 0, 0, 'Brazil', 1, 1, [4, 4, 2, 4]], ['QF', '2022-12-09', 'Netherlands', 2, 2, 'Argentina', 2, 2, [3, 5, 4, 5]],
    ['QF', '2022-12-10', 'Morocco', 1, 0, 'Portugal'], ['QF', '2022-12-10', 'England', 1, 2, 'France'],
    ['SF', '2022-12-13', 'Argentina', 3, 0, 'Croatia'], ['SF', '2022-12-14', 'France', 2, 0, 'Morocco'],
    ['3rd', '2022-12-17', 'Croatia', 2, 1, 'Morocco'],
    ['Final', '2022-12-18', 'Argentina', 2, 2, 'France', 3, 3, [4, 4, 2, 4]],
  ];
  PR3.WC2022 = RAW.map(r => ({ stage: r[0], date: r[1], a: r[2], x: r[3], y: r[4], b: r[5], xe: r[6] != null ? r[6] : null, ye: r[7] != null ? r[7] : null, pens: r[8] || null }));
  PR3.STAGES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'R16', 'QF', 'SF', '3rd', 'Final'];
  PR3.teamGoals = () => { const out = []; PR3.WC2022.forEach(m => out.push(m.x, m.y)); return out; };
  PR3.lambda = () => { const g = PR3.teamGoals(); return g.reduce((a, b) => a + b, 0) / g.length; };
  /** 比赛的先后：按日期（同一天按表里的顺序） */
  PR3.teamRecord = function (name, o = {}) {
    let list = PR3.WC2022.filter(m => m.a === name || m.b === name);
    if (o.before) {
      const cut = PR3.WC2022.find(m => m.stage === o.before && (m.a === name || m.b === name));
      if (cut) list = list.filter(m => m.date < cut.date);
    }
    let scored = 0, conceded = 0;
    list.forEach(m => { if (m.a === name) { scored += m.x; conceded += m.y; } else { scored += m.y; conceded += m.x; } });
    return { played: list.length, scored, conceded, matches: list };
  };

  /* ---------- 概率质量与密度 ---------- */
  const lfact = (() => { const t = [0]; for (let i = 1; i <= 400; i++) t[i] = t[i - 1] + Math.log(i); return n => (n <= 400 ? t[n] : n * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI * n)); })();
  PR3.pois = (l, k) => (k < 0 || k !== Math.floor(k) ? 0 : l === 0 ? (k === 0 ? 1 : 0) : Math.exp(-l + k * Math.log(l) - lfact(k)));
  PR3.poisPmf = (l, n) => { const out = []; for (let k = 0; k < n; k++) out.push(PR3.pois(l, k)); return out; };
  PR3.poisCdf = (l, k) => { let s = 0; for (let i = 0; i <= k; i++) s += PR3.pois(l, i); return s; };
  PR3.geom = (p, k) => (k >= 1 ? Math.pow(1 - p, k - 1) * p : 0);
  const lgamma = z => {                               // 兰乔斯近似
    const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
    z -= 1; let x = c[0]; for (let i = 1; i < g + 2; i++) x += c[i] / (z + i);
    const t = z + g + 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  };
  PR3.negbin = (r, p, k) => (k < 0 ? 0 : Math.exp(lgamma(r + k) - lgamma(r) - lfact(k) + r * Math.log(p) + k * Math.log(1 - p)));
  PR3.skellam = (l1, l2, k) => { let s = 0; for (let j = Math.max(0, -k); j < 60; j++) s += PR3.pois(l1, j + k) * PR3.pois(l2, j); return s; };
  PR3.expPdf = (l, x) => (x < 0 ? 0 : l * Math.exp(-l * x));
  PR3.expCdf = (l, x) => (x < 0 ? 0 : 1 - Math.exp(-l * x));
  PR3.normPdf = (x, mu = 0, s = 1) => Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  /** Φ：用 erfc 的连分式 / 有理逼近（误差 < 1e-7） */
  PR3.normCdf = function (x, mu = 0, s = 1) {
    const z = (x - mu) / (s * Math.SQRT2);
    const t = 1 / (1 + 0.5 * Math.abs(z));
    const y = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    // y = erfc(|z|)；Φ(x) = ½·erfc(−z)
    return z >= 0 ? 1 - 0.5 * y : 0.5 * y;
  };
  /** 上尾 P(X > x)：远处的尾巴直接由 erfc 给出，不用 1 − Φ（避免相减丢精度） */
  PR3.normSf = (x, mu = 0, s = 1) => PR3.normCdf(-(x - mu) / s);
  /** 标准正态分位数（阿克拉姆的有理逼近 + 一步牛顿修正） */
  PR3.normInv = function (p) {
    if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
    const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239];
    const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
    const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425; let q, x;
    if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else if (p <= 1 - pl) { q = p - 0.5; const r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    else { q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    const e = PR3.normCdf(x) - p; const u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2);
    return x - u / (1 + x * u / 2);
  };

  /* ---------- 比分 ---------- */
  PR3.scoreMatrix = function (l1, l2, n = 10) {
    const a = PR3.poisPmf(l1, n), b = PR3.poisPmf(l2, n);
    return a.map(pa => b.map(pb => pa * pb));
  };
  PR3.dixonColes = function (l1, l2, rho, n = 10) {
    const M = PR3.scoreMatrix(l1, l2, n);
    const tau = (i, j) => (i === 0 && j === 0 ? 1 - l1 * l2 * rho : i === 0 && j === 1 ? 1 + l1 * rho : i === 1 && j === 0 ? 1 + l2 * rho : i === 1 && j === 1 ? 1 - rho : 1);
    let s = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { M[i][j] *= Math.max(0, tau(i, j)); s += M[i][j]; }
    return M.map(r => r.map(v => v / s));
  };
  PR3.outcome = function (M) {
    let win = 0, draw = 0, loss = 0;
    M.forEach((r, i) => r.forEach((v, j) => { if (i > j) win += v; else if (i === j) draw += v; else loss += v; }));
    return { win, draw, loss };
  };
  PR3.extraTime = function (l1, l2, from = [0, 0], o = {}) {
    const f = (o.minutes || 30) / 90, n = o.n || 10;
    const M = [];
    for (let i = 0; i < n; i++) { M.push([]); for (let j = 0; j < n; j++) M[i].push(i >= from[0] && j >= from[1] ? PR3.pois(l1 * f, i - from[0]) * PR3.pois(l2 * f, j - from[1]) : 0); }
    return M;
  };
  PR3.strength = function (a, b, o = {}) {
    const before = o.before || 'Final', L = o.lambda || PR3.lambda();
    const A = PR3.teamRecord(a, { before }), B = PR3.teamRecord(b, { before });
    const atkA = A.scored / A.played, defA = A.conceded / A.played, atkB = B.scored / B.played, defB = B.conceded / B.played;
    return [atkA * defB / L, atkB * defA / L];
  };
  /** 点球大战：五轮（某方已不可能追上时提前结束——结果相同，所以按踢满五轮算胜负即可），平则突然死亡 */
  PR3.shootoutDetail = function (p1, p2) {
    const b = (n, p, k) => PR.Cn(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
    let win5 = 0, level = 0;
    for (let i = 0; i <= 5; i++) for (let j = 0; j <= 5; j++) { const q = b(5, p1, i) * b(5, p2, j); if (i > j) win5 += q; else if (i === j) level += q; }
    const sdWin = p1 * (1 - p2), sdLose = (1 - p1) * p2;
    const sd = sdWin + sdLose > 0 ? sdWin / (sdWin + sdLose) : 0.5;
    return { win: win5 + level * sd, win5, levelAfter5: level, suddenDeathWin: sd };
  };
  PR3.shootout = (p1, p2) => PR3.shootoutDetail(p1, p2).win;

  /* ---------- 抽样 ---------- */
  PR3.sampleExp = (r, l) => { let u = 0; while (u === 0) u = r(); return -Math.log(u) / l; };
  PR3.samplePois = function (r, l) {
    if (l < 30) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
    return Math.max(0, Math.round(l + Math.sqrt(l) * r.normal()));   // 大 λ 时用正态近似（足够画图）
  };
  PR3.sampleGeom = (r, p) => { let u = 0; while (u === 0) u = r(); return Math.max(1, Math.ceil(Math.log(u) / Math.log(1 - p))); };
  PR3.sampleNormal = (r, mu = 0, s = 1) => mu + s * r.normal();
  PR3.sampleNegbin = function (r, rr, p) {                  // 伽马—泊松混合（rr 可非整数）
    const gamma = k => {                                     // 马萨利亚—曾（k ≥ 1）；k < 1 时用提升
      if (k < 1) return gamma(k + 1) * Math.pow(r() || 1e-12, 1 / k);
      const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
      for (;;) { let x, v; do { x = r.normal(); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = r(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; }
    };
    return PR3.samplePois(r, gamma(rr) * (1 - p) / p);
  };
  PR3.prdC = function (p) {
    const avg = C => { let s = 0, q = 1; for (let n = 1; n < 2000; n++) { const pn = Math.min(1, C * n); s += n * q * pn; q *= 1 - pn; if (q < 1e-15) break; } return 1 / s; };
    let lo = 0, hi = p;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (avg(m) < p) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };
  PR3.prd = function (r, C) { let n = 0; return () => { n++; if (r() < Math.min(1, n * C)) { n = 0; return true; } return false; }; };

  /* ---------- 画图 ---------- */
  const T = () => Theme.c;
  PR3.hist = function (p, values, o = {}) {
    const col = o.color || T().gold;
    if (o.discrete !== false && !o.bins) {
      const cnt = new Map();
      values.forEach(v => cnt.set(v, (cnt.get(v) || 0) + 1));
      const w = o.w || 0.7, N = values.length || 1, out = {};
      cnt.forEach((c, v) => { const h = o.normalize === false ? c : c / N; out[v] = h; p.rect(v - w / 2, 0, w, h, { fill: Theme.a(col, 0.78), stroke: false }); });
      return out;
    }
    const bins = o.bins, cnt = new Array(bins.length - 1).fill(0);
    values.forEach(v => { for (let i = 0; i < bins.length - 1; i++) if (v >= bins[i] && v < bins[i + 1]) { cnt[i]++; break; } });
    const N = values.length || 1;
    return cnt.map((c, i) => {
      const wdt = bins[i + 1] - bins[i], h = o.normalize === false ? c : c / N / wdt;   // 归一化时画"密度"
      if (h > 0) p.rect(bins[i], 0, wdt, h, { fill: Theme.a(col, 0.72), color: Theme.a(col, 0.95), width: 1, glow: false });
      return h;
    });
  };
  PR3.density = function (p, f, o = {}) {
    const col = o.color || T().blue, a = o.from != null ? o.from : p.v.xmin, b = o.to != null ? o.to : p.v.xmax;
    if (o.fill) {
      const pts = [[a, 0]]; const n = 240;
      for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; pts.push([x, f(x)]); }
      pts.push([b, 0]);
      p.path(pts, { fill: Theme.a(col, o.alpha != null ? o.alpha : 0.22), stroke: false, close: true });
    }
    p.fn(f, { color: col, width: o.width || 2.2, from: o.lineFrom != null ? o.lineFrom : p.v.xmin, to: o.lineTo != null ? o.lineTo : p.v.xmax });
    return p;
  };
  PR3.matrix = function (p, M, o = {}) {
    const n = Math.min(o.n || 6, M.length), x0 = o.x0 || 0, y0 = o.y0 || 0, c = o.cell || 1;
    let mx = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) mx = Math.max(mx, M[i][j]);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = M[i][j], x = x0 + j * c, y = y0 + i * c;
      p.rect(x, y, c * 0.94, c * 0.94, { fill: Theme.a(T().blue, 0.06 + 0.8 * Math.sqrt(v / (mx || 1))), stroke: false });
      if (o.diag !== false && i === j) p.rect(x, y, c * 0.94, c * 0.94, { color: Theme.a(T().violet, 0.85), width: 1.4, glow: false });
      if (o.hl && o.hl[0] === i && o.hl[1] === j) p.rect(x, y, c * 0.94, c * 0.94, { color: T().accent, width: 2.4, glow: false });
      // 标签随格子大小缩放：格子太小（< 30 像素）就不写字，免得挤在一起
      const px = Math.abs(p.sx(c));
      if (o.label !== false && px >= 30 && v > 0) {   // 概率恰为 0 的格子（如加时后不可能的比分）不写字
        const txt = v >= 0.095 ? PR.pct(v, 0) : v >= 0.0095 ? PR.pct(v, 1) : v >= 0.001 ? PR.pct(v, 1) : '<0.1%';
        p.label(txt, x + c * 0.47, y + c * 0.47, { align: 'center', size: o.fontSize || Math.max(9, Math.min(12, px * 0.2)), mono: true, color: T().ink });
      }
    }
    for (let i = 0; i < n; i++) {
      p.label(String(i), x0 - c * 0.3, y0 + i * c + c * 0.47, { align: 'center', size: 11, num: true, color: T().accent });
      p.label(String(i), x0 + i * c + c * 0.47, y0 - c * 0.3, { align: 'center', size: 11, num: true, color: T().green });
    }
    return p;
  };
  PR3.fitTable = function (parent, obs, exp, labels, o = {}) {
    let chi2 = 0;
    obs.forEach((v, i) => { if (exp[i] > 0) chi2 += (v - exp[i]) ** 2 / exp[i]; });
    const df = o.df != null ? o.df : obs.length - 1 - (o.params || 0);
    const t = U.el('table', { class: 'tbl pr3-fit' });
    const row = (head, cells, cls) => t.appendChild(U.el('tr', { class: cls || null }, U.el('th', { html: U.md(head) }), ...cells.map(c => U.el('td', { html: c }))));
    row(o.labelHead || '', labels.map(String));
    row(o.obsHead || '{s|实际}', obs.map(v => String(Math.round(v * 10) / 10)));
    row(o.expHead || '{p|预测}', exp.map(v => U.fmt(v, 1, { fixed: true })));
    const foot = U.el('div', { class: 'pr3-fit-foot', html: U.md('$\\chi^2\\approx' + U.fmt(chi2, 2, { fixed: true }) + '$（' + df + ' 个自由度）') });
    const wrap = U.el('div', { class: 'pr3-fit-wrap' }, t, foot);
    if (parent) parent.appendChild(wrap);
    return { chi2, df, el: wrap };
  };

  /* ---------- 批量模拟 ---------- */
  PR3.batch = function (total, chunk, step, done) {
    // 用原生 setTimeout 续批，只在创建时登记一次清理：离开这一幕时自动取消，
    // 不会把后续批次登记到读者翻到的下一幕里
    let k = 0, cancelled = false, id = 0;
    const run = () => {
      if (cancelled) return;
      const t0 = performance.now();
      while (k * chunk < total && performance.now() - t0 < 20) { step(k, Math.min(chunk, total - k * chunk)); k++; }
      if (k * chunk < total) id = setTimeout(run, 0); else if (done) done();
    };
    id = setTimeout(run, 0);
    const job = { cancel() { cancelled = true; clearTimeout(id); } };
    U.onDispose(() => job.cancel());
    return job;
  };

  if (!document.getElementById('css-pr3')) {
    document.head.appendChild(U.el('style', { id: 'css-pr3', text: [
      '.pr3-fit-wrap { margin: 6px 12px 4px; overflow-x: auto; }',
      '.pr3-fit { border-collapse: collapse; font: 500 12px/1.5 var(--mono); width: 100%; }',
      '.pr3-fit th, .pr3-fit td { padding: 2px 6px; text-align: right; border-bottom: 1px solid color-mix(in srgb, var(--rule) 60%, transparent); }',
      '.pr3-fit th { text-align: left; font-family: var(--sans); font-weight: 500; color: var(--muted); }',
      '.pr3-fit-foot { font-size: 12px; color: var(--muted); margin-top: 4px; }',
    ].join('\n') }));
  }
})();
