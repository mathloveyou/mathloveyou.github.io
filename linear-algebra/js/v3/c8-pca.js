/* =========================================================
   《纵横》卷三 · 第八章 基因画出地图（终章：主成分分析）
   ---------------------------------------------------------
   幕表：
    1 cavalli    · story                  · 从血型地图到基因地图
    2 center     · lesson                 · 先减去平均
    3 pcs        · lesson                 · 在浏览器里算主成分          → 卡 c8-pca
    4 align      · lesson                 · 转一个角度：普氏分析        → 卡 c8-procrustes
      film       · film                   · 长镜头：基因画出地图（js/v3/films/f8-pca.js，插在 align 之后）
    5 loci       · puzzle                 · 要多少个位点
    6 gwas       · world · 医学           · 假相关
    7 ancient    · world · 考古学         · 把古人投影到今天的地图上
    8 iris       · world · 植物学 · 统计  · 一百五十朵鸢尾花
    9 horseshoe  · deep                   · 大陆的形状，主成分的花纹
   10 trial      · boss（3 星）           · 终章试炼
   11 epilogue   · story                  · 基因画出地图                → 卡 c8-map；点亮"PC 地图"键
   12 milestone  · reward                 · 里程碑：基因画出地图
   终极问题：LA.EUROPE()（示意数据，426 人 × 600 位点）→ 标准化 → 块幂迭代求协方差矩阵前两个特征向量
             → 投影 → 普氏对齐（翻面 / 旋转 / 缩放）→ 散点贴上欧洲海岸线。
             纸带与读数里的数字全部由 LA.pca、LA.procrustes 在浏览器里实时算出（结果缓存，只算一次）。
   真实研究（诺文布雷等，2008）：约 3000 人质控后 1387 人、约 19.7 万个位点、旋转约 16°、一半的人 310 km 以内、90% 在 700 km 以内。
   鸢尾花：费希尔 1936 年论文里的 150 × 4 真实数据（与 R 的 datasets::iris 一致；UCI 版有两处抄错）。
   规格见 zongheng/SPEC-v3.md。title / subtitle / blurb / question / outro 已定，不要改。
   长镜头要用的数据与画图小工具挂在 window.Z3Pca 上。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const sum = a => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s; };
  const mean2 = A => [sum(A.map(a => a[0])) / A.length, sum(A.map(a => a[1])) / A.length];
  const quant = (a, q) => {
    const s = Array.from(a).sort((x, y) => x - y), i = (s.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
    return s[lo] + (s[hi] - s[lo]) * (i - lo);
  };
  /** 定宽小数，用真正的减号 */
  const fx = (v, d) => (v < 0 && Math.abs(v) >= 0.5 * Math.pow(10, -d) ? '−' : '') + Math.abs(v).toFixed(d);
  const pct = (v, d = 1) => (v * 100).toFixed(d) + '%';
  const degN = a => { a = ((a + 180) % 360 + 360) % 360 - 180; return a; };
  const dotA = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const normA = a => Math.sqrt(dotA(a, a));
  const angDeg = (a, b) => Math.acos(U.clamp(Math.abs(dotA(a, b)) / (normA(a) * normA(b) || 1), 0, 1)) / D2R;

  if (!document.getElementById('css-z3-pca')) {
    document.head.appendChild(el('style', {
      id: 'css-z3-pca', text: `
.calc-keys.pc8-keys { grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 5px; }
.pc8-keys .ck { font-size: 13px; }
.pc8-keys .ck.pc8-wide { grid-column: span 2; letter-spacing: .04em; font-family: var(--sans); }
.pc8-keys .ck.pc8-fresh { animation: pc8-lit 1.8s var(--ease) both; }
@keyframes pc8-lit {
  0% { transform: scale(1); }
  28% { transform: scale(1.18); box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 30%, transparent), 0 0 42px color-mix(in srgb, var(--accent) 90%, transparent); }
  100% { transform: none; }
}
@media (max-width: 560px) { .calc-keys.pc8-keys { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
.tape.pc8-tape { max-height: 136px; }
.pc8-tape .tp-line:not(.tp-x) { grid-template-columns: 42px minmax(0, 1fr) auto; }
.pc8-tape .tp-t { color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; }
.pc8-tape .tp-s { color: var(--violet); }
.pc8-tape .tp-line.pc8-it .tp-k, .pc8-tape .tp-line.pc8-it .tp-s { color: var(--blue); }
.pc8-tape .tp-line.pc8-op .tp-k { color: var(--ink-2); }
.pc8-tape .tp-line.pc8-op .tp-s { color: var(--muted); }
.pc8-tape .tp-line.pc8-x .tp-k, .pc8-tape .tp-line.pc8-x .tp-s { color: var(--gold); }
.pc8-tape .tp-line.pc8-ans .tp-k, .pc8-tape .tp-line.pc8-ans .tp-s { color: var(--green); font-weight: 600; }
.pc8-trial-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 18px 0; }
.pc8-trial-body { padding: 14px 18px 18px; }
.pc8-boon-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
.pc8-boon { text-align: left; padding: 16px; border: 1px solid var(--rule); border-radius: 12px; background: var(--panel); cursor: pointer; font: inherit; color: var(--ink-2); transition: border-color .15s, transform .08s; }
.pc8-boon:hover:not(:disabled) { border-color: var(--gold); }
.pc8-boon:active:not(:disabled) { transform: translateY(1px); }
.pc8-boon:disabled { opacity: .45; cursor: not-allowed; }
.pc8-boon b { display: block; font: 700 16px/1.5 var(--serif); color: var(--ink); margin-bottom: 4px; }
.pc8-boon svg.ic { width: 15px; height: 15px; vertical-align: -2px; }
@media (max-width: 640px) {
  .pc8-boon-row { grid-template-columns: 1fr; }
  .tape.pc8-tape { margin: 8px 8px 0; font-size: 11px; }
  .pc8-tape .tp-line { gap: 6px; padding: 3px 6px; }
  .pc8-tape .tp-line:not(.tp-x) { grid-template-columns: 32px minmax(0, 1fr) auto; }
}
`,
    }));
  }

  /* =========================================================
     地图：视窗与粗略的海岸线（经度、纬度；示意，只为认出轮廓）
     ========================================================= */
  const MAPV = { xmin: -950, xmax: 2500, ymin: 4000, ymax: 7050 };
  const COAST_LL = [
    { pts: [ // 黑海西岸 → 地中海北岸 → 直布罗陀 → 大西洋 → 北海 → 波罗的海 → 芬兰、瑞典、挪威
      31.5, 46.6, 30.75, 46.5, 30.2, 45.85, 29.7, 45.2, 29.1, 44.8, 28.65, 44.2, 28.6, 43.75, 27.9, 43.2, 27.6, 42.45, 28.0, 42.0, 28.2, 41.5, 29.0, 41.0,
      27.5, 40.9, 26.2, 40.05, 26.6, 40.45, 25.95, 40.8, 25.3, 40.95, 24.4, 40.9, 23.9, 40.7, 23.7, 40.2, 22.95, 40.6, 22.55, 40.4, 22.6, 39.9, 22.95, 39.35,
      22.9, 39.0, 23.4, 38.6, 24.0, 38.2, 24.05, 37.65, 23.7, 37.9, 23.15, 37.95, 22.75, 37.55, 22.9, 37.2, 23.15, 36.45, 22.8, 36.75, 22.45, 36.4, 22.0, 36.8,
      21.65, 37.0, 21.35, 37.8, 21.65, 38.3, 21.1, 38.4, 20.75, 38.95, 20.4, 39.3, 20.0, 39.7, 19.5, 40.45, 19.45, 41.3, 19.45, 41.75, 19.1, 42.05, 18.6, 42.4,
      18.1, 42.65, 17.4, 43.0, 16.5, 43.4, 15.95, 43.5, 15.2, 44.1, 14.9, 44.6, 14.3, 45.25, 13.9, 44.85, 13.6, 45.1, 13.8, 45.65, 13.0, 45.65, 12.3, 45.4,
      12.3, 44.8, 12.6, 44.1, 13.6, 43.55, 14.2, 42.45, 15.15, 41.95, 16.1, 41.9, 16.0, 41.45, 16.9, 41.1, 17.95, 40.65, 18.5, 40.15, 18.35, 39.8, 17.9, 40.3,
      17.2, 40.45, 16.6, 39.95, 17.0, 39.6, 17.15, 39.05, 16.6, 38.45, 16.0, 37.95, 15.65, 38.05, 16.05, 38.9, 15.85, 39.4, 15.65, 40.05, 15.0, 40.3, 14.5, 40.6,
      14.25, 40.8, 13.9, 41.2, 13.1, 41.25, 12.4, 41.65, 11.8, 42.05, 11.2, 42.4, 10.6, 42.9, 10.3, 43.5, 9.8, 44.1, 8.9, 44.4, 8.2, 43.9, 7.3, 43.7, 6.2, 43.1,
      5.4, 43.25, 4.9, 43.35, 4.2, 43.45, 3.2, 43.2, 3.05, 42.6, 3.3, 42.3, 3.2, 41.9, 2.2, 41.4, 0.9, 40.7, 0.0, 40.0, -0.3, 39.4, 0.2, 38.75, -0.5, 38.3,
      -0.9, 37.6, -1.65, 37.4, -2.2, 36.75, -3.5, 36.75, -4.4, 36.7, -5.4, 36.15, -5.6, 36.0, -6.3, 36.5, -6.4, 36.8, -7.4, 37.2, -8.0, 37.0, -8.9, 37.0,
      -8.8, 37.9, -8.8, 38.5, -9.5, 38.75, -9.3, 39.4, -8.9, 40.2, -8.65, 41.15, -8.85, 41.9, -9.0, 42.5, -9.3, 42.9, -8.4, 43.4, -7.7, 43.75, -6.9, 43.55,
      -5.7, 43.6, -4.5, 43.4, -3.4, 43.45, -2.3, 43.3, -1.6, 43.4, -1.25, 44.6, -1.15, 45.5, -1.25, 46.2, -2.1, 46.8, -2.5, 47.3, -3.5, 47.7, -4.4, 47.8,
      -4.75, 48.35, -4.2, 48.65, -3.0, 48.8, -2.0, 48.65, -1.55, 48.75, -1.95, 49.7, -1.25, 49.7, -1.0, 49.4, 0.1, 49.45, 0.6, 49.85, 1.45, 50.15, 1.6, 50.85,
      2.5, 51.05, 3.4, 51.35, 3.9, 51.55, 4.1, 51.95, 4.55, 52.45, 4.75, 52.95, 5.4, 53.25, 6.3, 53.45, 7.1, 53.65, 8.0, 53.6, 8.6, 53.9, 8.9, 54.4, 8.6, 54.9,
      8.6, 55.4, 8.15, 55.6, 8.1, 56.6, 8.6, 57.1, 9.9, 57.6, 10.6, 57.75, 10.45, 57.25, 10.3, 56.6, 10.9, 56.4, 10.6, 56.1, 10.2, 55.8, 9.65, 55.45, 9.75, 54.9,
      10.05, 54.6, 10.25, 54.4, 11.0, 54.15, 11.85, 54.15, 12.5, 54.45, 13.4, 54.6, 14.25, 53.9, 15.5, 54.15, 16.6, 54.55, 17.6, 54.8, 18.5, 54.75, 18.7, 54.4,
      19.6, 54.45, 20.5, 54.95, 21.1, 55.65, 21.05, 56.4, 21.55, 57.3, 22.6, 57.75, 23.3, 57.2, 24.1, 57.05, 24.35, 57.8, 23.6, 58.4, 23.5, 59.2, 24.75, 59.45,
      26.0, 59.6, 27.8, 59.45, 28.7, 59.75, 30.2, 59.9, 29.3, 60.15, 28.0, 60.5, 26.5, 60.4, 25.0, 60.15, 23.5, 59.95, 22.9, 59.8, 22.3, 60.4, 21.4, 61.0,
      21.4, 61.9, 21.2, 62.5, 21.6, 63.1, 22.5, 63.6, 23.6, 64.1, 24.6, 64.8, 25.4, 65.0, 25.3, 65.5, 24.15, 65.8, 23.2, 65.75, 22.15, 65.55, 21.4, 64.95,
      21.1, 64.2, 20.25, 63.75, 19.2, 63.3, 18.3, 62.8, 17.6, 62.35, 17.3, 61.75, 17.2, 60.7, 18.4, 60.3, 18.85, 59.75, 18.4, 59.4, 17.9, 58.95, 16.9, 58.4,
      16.6, 57.6, 16.45, 56.7, 15.9, 56.1, 14.6, 56.1, 14.25, 55.45, 12.95, 55.4, 12.95, 55.85, 12.55, 56.3, 12.3, 56.8, 11.9, 57.55, 11.3, 58.5, 11.05, 59.05,
      10.65, 59.9, 10.25, 59.15, 9.6, 58.95, 8.6, 58.25, 7.0, 58.0, 5.6, 58.55, 5.65, 59.3, 5.2, 60.0, 4.95, 61.0, 5.15, 62.0, 6.2, 62.55, 7.5, 63.0, 8.6, 63.45,
      9.9, 64.0, 11.0, 64.9, 12.4, 65.9, 13.4, 66.7, 14.4, 67.3, 15.3, 68.1, 16.5, 68.9, 18.0, 69.45, 19.0, 69.75, 20.6, 70.0, 22.0, 70.3, 23.7, 70.7,
      25.8, 71.1, 27.6, 71.0, 29.5, 70.6, 30.8, 69.8] },
    { closed: true, pts: [ // 大不列颠
      -5.7, 50.05, -5.0, 50.15, -4.1, 50.35, -3.4, 50.6, -2.45, 50.6, -1.3, 50.8, -0.1, 50.8, 1.35, 51.1, 1.4, 51.4, 0.8, 51.55, 1.3, 51.9, 1.75, 52.5, 1.65, 52.85,
      1.0, 52.95, 0.3, 52.85, 0.35, 53.3, 0.1, 53.6, -0.2, 54.1, -0.6, 54.5, -1.2, 54.65, -1.55, 55.25, -1.85, 55.65, -2.4, 55.95, -3.1, 56.0, -2.6, 56.3,
      -2.55, 56.6, -2.0, 57.15, -1.8, 57.5, -2.1, 57.7, -3.3, 57.7, -4.1, 57.6, -3.3, 58.2, -3.1, 58.6, -4.4, 58.55, -5.0, 58.6, -5.2, 58.1, -5.6, 57.3, -5.8, 56.8,
      -5.6, 56.3, -5.4, 55.8, -4.9, 55.7, -4.8, 55.2, -5.1, 54.85, -4.4, 54.7, -3.6, 54.9, -3.4, 54.6, -3.1, 54.1, -3.0, 53.75, -3.1, 53.35, -4.2, 53.3, -4.65, 52.8,
      -4.1, 52.35, -4.8, 52.0, -5.2, 51.75, -4.3, 51.65, -3.2, 51.45, -3.0, 51.25, -4.2, 51.2, -4.5, 51.0, -4.75, 50.6] },
    { closed: true, pts: [ // 爱尔兰
      -6.05, 53.3, -6.1, 52.85, -6.35, 52.25, -7.0, 52.15, -7.85, 51.95, -8.5, 51.65, -9.45, 51.55, -10.2, 51.85, -9.9, 52.15, -9.6, 52.6, -9.3, 53.15, -9.9, 53.4,
      -10.05, 54.0, -9.75, 54.3, -8.6, 54.35, -8.65, 54.75, -8.25, 55.15, -7.4, 55.35, -6.2, 55.2, -5.55, 54.65, -6.1, 54.05, -6.25, 53.7] },
    { closed: true, pts: [12.4, 37.8, 12.9, 38.05, 13.35, 38.2, 14.0, 38.0, 15.0, 38.1, 15.6, 38.25, 15.2, 37.6, 15.1, 37.1, 15.1, 36.7, 14.5, 36.75, 14.0, 37.1, 13.0, 37.5, 12.55, 37.6] },
    { closed: true, pts: [8.2, 40.9, 8.8, 40.95, 9.2, 41.25, 9.75, 40.9, 9.65, 40.25, 9.6, 39.45, 9.05, 39.15, 8.6, 38.9, 8.4, 39.15, 8.4, 39.7, 8.55, 40.25, 8.2, 40.6] },
    { closed: true, pts: [9.4, 43.0, 9.55, 42.6, 9.5, 42.0, 9.25, 41.4, 8.85, 41.55, 8.6, 41.9, 8.6, 42.35, 8.85, 42.65, 9.3, 42.7] },
    { closed: true, pts: [23.55, 35.55, 24.3, 35.35, 25.4, 35.35, 26.3, 35.25, 26.1, 35.0, 25.0, 34.95, 24.0, 35.1, 23.55, 35.25] },
    { closed: true, pts: [11.0, 55.7, 11.6, 55.95, 12.6, 56.05, 12.6, 55.65, 12.1, 55.25, 11.6, 55.05, 11.2, 55.2] },
    { closed: true, pts: [9.75, 55.55, 10.4, 55.55, 10.8, 55.35, 10.65, 55.05, 10.1, 55.05, 9.7, 55.25] },
  ];
  let COASTc = null;
  function coastLines() {
    if (COASTc) return COASTc;
    const E = LA.EUROPE();
    COASTc = COAST_LL.map(L => {
      const pts = [];
      for (let k = 0; k < L.pts.length; k += 2) pts.push(E.xy(L.pts[k + 1], L.pts[k]));
      return { pts, closed: !!L.closed };
    });
    return COASTc;
  }
  function drawCoast(p, o = {}) {
    const c = C();
    coastLines().forEach(L => p.path(L.pts, { color: o.color || c.ink2, width: o.width || 1.1, alpha: o.alpha != null ? o.alpha : 0.42, glow: false, close: L.closed }));
  }
  /** 很多个小圆点（不带柔光，快）：pts[i] = [x, y]；o.col(i) 给颜色 */
  function dots(p, pts, o = {}) {
    const a = (o.alpha != null ? o.alpha : 1) * p.ga;
    if (a <= 0.002) return;
    const cx = p.ctx, r = o.r || 2.6;
    cx.save(); cx.globalAlpha = a;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i]; if (!q) continue;
      cx.fillStyle = o.col ? o.col(i) : (o.color || C().gold);
      cx.beginPath(); cx.arc(p.X(q[0]), p.Y(q[1]), r, 0, TAU); cx.fill();
    }
    cx.restore();
  }
  /** 误差线：从 a[i] 到 b[i] */
  function errLines(p, a, b, o = {}) {
    const al = (o.alpha != null ? o.alpha : 0.22) * p.ga;
    if (al <= 0.002) return;
    const cx = p.ctx;
    cx.save(); cx.globalAlpha = al; cx.strokeStyle = o.color || C().accent; cx.lineWidth = o.width || 1;
    cx.beginPath();
    for (let i = 0; i < a.length; i++) { cx.moveTo(p.X(a[i][0]), p.Y(a[i][1])); cx.lineTo(p.X(b[i][0]), p.Y(b[i][1])); }
    cx.stroke(); cx.restore();
  }

  /* =========================================================
     终章数据：LA.EUROPE()（示意）上的主成分与普氏对齐 —— 只算一次，缓存
     ========================================================= */
  let EUc = null;
  function eu() {
    if (EUc) return EUc;
    const E = LA.EUROPE(), n = E.n, m = E.m;
    const t0 = performance.now();
    const P = LA.pca(E.G, 2, { standardize: true });
    const ms = performance.now() - t0;
    const Z = P.Z;
    const geo = E.people.map(q => q.p);
    const pr = LA.procrustes(P.scores, geo);
    const fit = P.scores.map(s => pr.map(s));
    const mp = mean2(P.scores), mq = mean2(geo);
    const Pc = P.scores.map(s => [s[0] - mp[0], s[1] - mp[1]]), Qc = geo.map(g => [g[0] - mq[0], g[1] - mq[1]]);
    const Qtot = sum(Qc.map(q => q[0] * q[0] + q[1] * q[1]));
    // 每个位点的平均值与标准差（与 LA.pca 的标准化一致）
    const mu = new Float64Array(m), sd = new Float64Array(m);
    E.G.forEach(r => { for (let l = 0; l < m; l++) mu[l] += r[l] / n; });
    E.G.forEach(r => { for (let l = 0; l < m; l++) sd[l] += (r[l] - mu[l]) ** 2 / n; });
    for (let l = 0; l < m; l++) sd[l] = Math.sqrt(sd[l]) || 1;
    // 主成分方向（600 维的单位向量）：W_j = Zᵀ s_j / (n λ_j)，于是 z_i · W_j 正好是第 i 人的第 j 个得分
    const W = [0, 1].map(j => {
      const w = new Float64Array(m);
      for (let i = 0; i < n; i++) { const s = P.scores[i][j], r = Z[i]; for (let l = 0; l < m; l++) w[l] += r[l] * s; }
      const k = 1 / (n * P.values[j]);
      for (let l = 0; l < m; l++) w[l] *= k;
      return w;
    });
    // 国家：成员、地理中心、颜色（只是标签：按地理位置给一组柔和的颜色，方便认出谁是谁）
    const countries = [], byCode = {}, cOf = new Array(n);
    E.people.forEach((q, i) => {
      let c = byCode[q.code];
      if (!c) { c = byCode[q.code] = { code: q.code, cn: q.cn, idx: [] }; countries.push(c); }
      c.idx.push(i); cOf[i] = c;
    });
    countries.forEach(c => { c.geo = mean2(c.idx.map(i => geo[i])); });
    const gc = mean2(countries.map(c => c.geo));
    countries.forEach(c => {
      const dx = c.geo[0] - gc[0], dy = c.geo[1] - gc[1];
      const h = ((Math.atan2(dy, dx) / D2R + 380) % 360), d = U.clamp(Math.hypot(dx, dy) / 1100, 0, 1);
      c.col = 'hsl(' + h.toFixed(0) + ',' + (34 + 38 * d).toFixed(0) + '%,' + (76 - 12 * d).toFixed(0) + '%)';
    });
    EUc = {
      E, P, ms, n, m, Z, geo, pr, fit, mp, mq, Pc, Qc, Qtot, mu, sd, W, countries, byCode, cOf,
      med: quant(pr.residuals, 0.5), p90: quant(pr.residuals, 0.9),
      colOf: i => cOf[i].col,
    };
    return EUc;
  }
  /** 手动对齐：先（可选）翻面，再转 th（弧度），缩放取最优（不取负），平移到地图中心 */
  function alignAt(D, th, refl) {
    const c = Math.cos(th), s = Math.sin(th);
    let num = 0, den = 0;
    const R = D.Pc.map(p => { const y = refl ? -p[1] : p[1]; return [c * p[0] - s * y, s * p[0] + c * y]; });
    R.forEach((a, i) => { num += a[0] * D.Qc[i][0] + a[1] * D.Qc[i][1]; den += a[0] * a[0] + a[1] * a[1]; });
    const k = Math.max(0, num / den);
    const pos = R.map(a => [k * a[0] + D.mq[0], k * a[1] + D.mq[1]]);
    const err = pos.map((q, i) => Math.hypot(q[0] - D.geo[i][0], q[1] - D.geo[i][1]));
    return { pos, err, k, R2: 1 - sum(err.map(e => e * e)) / D.Qtot };
  }
  /** 国家名标在各国成员的平均位置上 */
  function countryLabels(p, D, pos, o = {}) {
    const a = o.alpha != null ? o.alpha : 1;
    if (a <= 0.01) return;
    D.countries.forEach(c => {
      const q = mean2(c.idx.map(i => pos[i]));
      p.label(c.cn, q[0], q[1], { align: 'center', size: o.size || 11, color: c.col, bg: true, alpha: a, weight: '600' });
    });
  }
  /** 散点的坐标范围（对称），给视窗用 */
  const spread = pts => 1.12 * Math.max(...pts.map(q => Math.max(Math.abs(q[0]), Math.abs(q[1])))) || 1;

  /* ---------- 第一幕：按地区平均的"合成地图" ---------- */
  let REGc = null;
  function regionData() {
    if (REGc) return REGc;
    const E = LA.EUROPE(), m = E.m;
    let i0 = 0;
    const regs = E.regions.map(r => { const o = { cn: r[0], code: r[1], lat: r[2], lon: r[3], k: r[4], i0, xy: E.xy(r[2], r[3]) }; i0 += r[4]; return o; });
    const F = regs.map(r => {
      const f = new Array(m).fill(0);
      for (let i = r.i0; i < r.i0 + r.k; i++) { const g = E.G[i]; for (let l = 0; l < m; l++) f[l] += g[l]; }
      return f.map(v => v / (2 * r.k));
    });
    const P = LA.pca(F, 2, {});
    const A = regs.map(r => [1, r.xy[0] / 1000, r.xy[1] / 1000]);
    const STEP = 70, RMAX = 430, cells = [];
    for (let x = MAPV.xmin; x < MAPV.xmax; x += STEP) for (let y = MAPV.ymin; y < MAPV.ymax; y += STEP) {
      const cx = x + STEP / 2, cy = y + STEP / 2;
      let dmin = Infinity;
      const w = regs.map(r => { const d = Math.hypot(cx - r.xy[0], cy - r.xy[1]); dmin = Math.min(dmin, d); return 1 / (d * d + 120 * 120); });
      if (dmin > RMAX) continue;
      const s = sum(w);
      cells.push({ x, y, w: w.map(v => v / s), fade: U.clamp((RMAX - dmin) / 160, 0, 1) });
    }
    REGc = { E, regs, F, P, A, cells, STEP };
    return REGc;
  }
  const COMPASS = ['东', '东北', '北', '西北', '西', '西南', '南', '东南'];

  /* ---------- 第二幕：不减平均时的"第一方向"（真实数据上，只算一次） ---------- */
  let UNCc = null;
  function uncenteredAngle() {
    if (UNCc != null) return UNCc;
    const E = LA.EUROPE(), G = E.G, n = E.n, m = E.m;
    const mu = new Float64Array(m);
    G.forEach(r => { for (let l = 0; l < m; l++) mu[l] += r[l] / n; });
    const R = LA.rng(3);
    let v = Float64Array.from({ length: m }, () => R() - 0.5);
    for (let it = 0; it < 30; it++) {
      const t = G.map(r => { let s = 0; for (let l = 0; l < m; l++) s += r[l] * v[l]; return s; });
      const u = new Float64Array(m);
      G.forEach((r, i) => { const ti = t[i]; for (let l = 0; l < m; l++) u[l] += r[l] * ti; });
      const L = normA(u); for (let l = 0; l < m; l++) u[l] /= L;
      v = u;
    }
    UNCc = angDeg(v, mu);
    return UNCc;
  }

  /* ---------- 第五幕：只用前 m 个位点 ---------- */
  const LOCI = {};
  function lociFit(mm) {
    if (LOCI[mm]) return LOCI[mm];
    const D = eu();
    if (mm >= D.m) { LOCI[mm] = { pos: D.fit, R2: D.pr.R2, med: D.med }; return LOCI[mm]; }
    const P = LA.pca(D.E.G.map(r => r.slice(0, mm)), 2, { standardize: true });
    const pr = LA.procrustes(P.scores, D.geo);
    LOCI[mm] = { pos: P.scores.map(s => pr.map(s)), R2: pr.R2, med: quant(pr.residuals, 0.5) };
    return LOCI[mm];
  }

  /* ---------- 正态分布的尾部（门槛 |z|） ---------- */
  function erfc(x) {
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  /** 双侧 p 值为 pv 的门槛 |z| */
  function zCut(pv) { let lo = 0, hi = 10; for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if (erfc(mid / Math.SQRT2) > pv) lo = mid; else hi = mid; } return (lo + hi) / 2; }

  /* ---------- 鸢尾花：费希尔 1936 年论文里的真实数据（萼片长、萼片宽、花瓣长、花瓣宽，单位 0.1 cm；每 50 朵一个品种） ---------- */
  const IRIS_ENC = [
    '51351402493014024732130246311502503614025439170446341403503415024429140249311501543715024834160248301401433011015840120257441504543913045135140357381703513815035434170251371504463610025133170548341902',
    '50301602503416045235150252341402473216024831160254341504524115015542140249311502503212025535130249361401443013025134150250351303452313034432130250351606513819044830140351381602463214025337150250331402',
    '70324714643245156931491555234013652846155728451363334716492433106629461352273914502035105930421560224010612947145629361367314414563045155827411062224515562539115932481861284013632549156128471264294313',
    '66304414682848146730501760294515572635105524381155243710582739126027511654304515603445166731471563234413563041135525401355264412613046145826401250233310562742135730421257294213622943135125301157284113',
    '63336025582751197130592163295618653058227630662149254517732963186725581872366125653251206427531968305521572550205828512464325323653055187738672277266923602250156932572356284920772867206327491867335721',
    '72326018622848186130491864285621723058167428611979386420642856226328511561265614773061236334562464315518603048186931542167315624693151235827511968325923673357256730522363255019653052206234542359305118',
  ].join('');
  const IRIS = [];
  for (let i = 0; i < 150; i++) IRIS.push([0, 1, 2, 3].map(k => parseInt(IRIS_ENC.substr(i * 8 + k * 2, 2), 10) / 10));
  const IRIS_SP = i => (i < 50 ? 0 : i < 100 ? 1 : 2);

  /* =========================================================
     公式卡
     ========================================================= */
  Book.card({
    id: 'c8-pca', chapter: 'pca', name: '主成分分析',
    formula: '\\tfrac1n Z^{\\mathsf T}Z\\,\\ck{\\vec v_j}=\\lambda_j\\,\\ck{\\vec v_j},\\qquad \\cb{\\mathrm{PC}_j}=Z\\,\\ck{\\vec v_j}',
    desc: '先把表的每一列中心化（必要时标准化）得到 $Z$；协方差矩阵 $\\tfrac1nZ^{\\mathsf T}Z$ 的前 $k$ 个特征向量是数据最伸展的 $k$ 个方向，$\\lambda_j$ 是沿它的方差；每个人投影上去（内积），得到 $k$ 个数。也可以改用较小的 $ZZ^{\\mathsf T}$，或者 $Z$ 的奇异值分解。',
  });
  Book.card({
    id: 'c8-procrustes', chapter: 'pca', name: '普氏对齐',
    formula: '\\min_{\\theta,\\,s}\\sum_i\\big|s\\,R(\\theta)\\cx{\\vec p_i}-\\vec q_i\\big|^2,\\quad \\tan\\theta^*=\\frac{\\sum\\cx{\\vec p_i}\\times\\vec q_i}{\\sum\\cx{\\vec p_i}\\cdot\\vec q_i}',
    desc: '两团点先各自减去中心；旋转（必要时先翻面）、缩放，让误差平方和最小——最小二乘。最优转角由内积与"叉积" $p_xq_y-p_yq_x$ 算出，缩放 $s^*=\\sum R\\vec p_i\\cdot\\vec q_i/\\sum|\\vec p_i|^2$。',
  });
  Book.card({
    id: 'c8-map', chapter: 'pca', name: '基因画出地图',
    formula: '\\cx{G}_{426\\times600}\\;\\to\\;(\\ck{\\mathrm{PC}_1},\\ci{\\mathrm{PC}_2})\\;\\xrightarrow{\\;R(\\theta)\\;}\\;\\text{欧洲}',
    desc: '只给电脑 0、1、2 的表，不告诉它任何人来自哪里：标准化、求最伸展的两个方向、投影、普氏旋转——散点贴上了欧洲的海岸线。2008 年诺文布雷等人用 1387 人、约 19.7 万个位点做到了它（旋转约 16°）。终极问题的答案。',
  });

  /** 进度面板的按键：前七章各一个，"PC 地图"留给终章 */
  function mapKeys(lit) {
    const keys = el('div', { class: 'calc-keys pc8-keys' });
    const vol = Book.volById('v3');
    ((vol && vol.quest) || []).forEach(q => {
      const isMap = q.ch === 'pca', on = isMap ? !!lit : true;
      keys.appendChild(el('span', {
        class: 'ck ' + (on ? 'lit' : 'off') + (isMap ? ' pc8-wide' : ''), text: isMap ? q.key + ' 地图' : q.key,
        dataset: { k: q.key }, title: q.title + (isMap && !on ? '：终章会点亮它' : ''),
      }));
    });
    return keys;
  }

  window.Z3Pca = { eu, alignAt, MAPV, coastLines, drawCoast, dots, errLines, countryLabels, spread, quant, fx, pct };

  /* =========================================================
     章节
     ========================================================= */
  Book.chapter({
    id: "pca",
    title: "基因画出地图",
    subtitle: "终章：主成分分析",
    blurb: "20 万维压到 2 维，散点长成欧洲的形状。",
    question: "我们已经有了全部工具：内积、投影、谱定理、奇异值。**把它们用在那张大表上，会看到什么？**",
    outro: "基因随距离慢慢变化，所以数据最伸展的两个方向，恰好是地理上的两个方向。转一个角度，它就是欧洲地图。",
    scenes: [
      /* ================= 1 叙事：从血型地图到基因地图 ================= */
      {
        id: 'cavalli', kind: 'story', title: '从血型地图到基因地图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1978 年，意大利的梅诺齐（Paolo Menozzi）、皮亚扎（Alberto Piazza）和卡瓦利—斯福扎（Luigi Luca Cavalli-Sforza）在《科学》上发表《欧洲人基因频率的合成地图》。他们手里是欧洲各地人群的"经典遗传标记"——血型、蛋白质的类型等：10 个基因座上的 38 个独立的等位基因。',
            '每个标记都能画一张地图，可是 38 张地图各说各的。他们用**主成分分析**把它们"合成"成几张：第一主成分的地图上，是一道从近东向西北欧缓缓变化的梯度——他们认为这与农业从近东向欧洲扩散的路线一致。',
            '右边是同样的画法，用在本章的示意数据上：先算出 31 个地区各自的等位基因频率，再插值成一整张地图。看一个位点，换一个，再看第一、第二主成分。',
            '三十年后，2008 年 11 月，诺文布雷（John Novembre）等人不再先求各地的平均，而是直接对**每一个人**做主成分：1387 个人、约 19.7 万个位点。散点自己排成了欧洲的形状。',
            '同一年，诺文布雷和斯蒂芬斯（Matthew Stephens）又提醒大家：即使从没发生过哪一次大迁徙，只要基因随距离慢慢变化（"隔离—距离"），主成分地图上也会出现梯度、马鞍形之类的规则花纹。花纹不一定是历史事件的脚印——本章的"高观点"一幕会细看。',
            '这一章，我们把前七章的工具一样一样拿出来，亲手把那张大表变成地图。',
          ]);

          const RD = regionData();
          const LR = LA.rng(1978);
          let mode = 'pc1', locus = Math.floor(LR() * RD.E.m);
          const cache = {};
          const values = () => (mode === 'locus' ? RD.F.map(f => f[locus]) : RD.P.scores.map(s => s[mode === 'pc1' ? 0 : 1]));
          const colName = () => (mode === 'locus' ? 'gold' : mode === 'pc1' ? 'blue' : 'green');
          function cellVals() {
            const key = mode + (mode === 'locus' ? locus : '');
            if (cache[key]) return cache[key];
            const v = values(), lo = Math.min(...v), hi = Math.max(...v);
            const raw = RD.cells.map(c => { let s = 0; for (let r = 0; r < v.length; r++) s += c.w[r] * v[r]; return s; });
            const clo = Math.min(...raw), chi = Math.max(...raw);
            const cv = raw.map(s => (s - clo) / (chi - clo || 1));
            cache[key] = { cv, v, lo, hi };
            return cache[key];
          }
          const F = W.figure(fig, { title: '一张"合成地图"（示意数据）', legend: [['gold', '一个位点'], ['blue', '第一主成分'], ['green', '第二主成分']] });
          const p = new Plot(F.body, {
            ...MAPV, equal: true, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), cv = cellVals(), col = c[colName()], S = RD.STEP;
              p.px(cx => {
                RD.cells.forEach((cell, k) => {
                  cx.globalAlpha = p.ga * cell.fade;
                  cx.fillStyle = Theme.a(col, 0.03 + 0.8 * cv.cv[k] * cv.cv[k]);
                  const x0 = Math.round(p.X(cell.x)), x1 = Math.round(p.X(cell.x + S)), y0 = Math.round(p.Y(cell.y + S)), y1 = Math.round(p.Y(cell.y));
                  cx.fillRect(x0, y0, x1 - x0, y1 - y0);
                });
              });
              drawCoast(p, { alpha: 0.5 });
              RD.regs.forEach((r, i) => {
                const t = (cv.v[i] - cv.lo) / (cv.hi - cv.lo || 1);
                p.circle(r.xy[0], r.xy[1], 22 + 3 * Math.sqrt(r.k), { color: c.ink, width: 1, alpha: 0.35 + 0.4 * t, glow: false });
              });
              p.labelPx(mode === 'locus' ? '第 ' + (locus + 1) + ' 号位点的频率' : (mode === 'pc1' ? '第一' : '第二') + '主成分', 14, 18, { size: 12, color: col, bg: true });
            },
          });
          const seg = W.seg([{ label: '一个位点', value: 'locus' }, { label: '第一主成分', value: 'pc1' }, { label: '第二主成分', value: 'pc2' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const swap = W.btn('换一个位点', () => { locus = Math.floor(LR() * RD.E.m); mode = 'locus'; seg.value = 'locus'; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, swap);
          const ro = W.readouts(fig);
          const rD = W.readout('由低到高的方向', { parent: ro });
          const rR = W.readout('一张平面能解释的比例 $R^2$', { parent: ro, color: 'violet' });
          F.setCaption('示意数据 LA.EUROPE()：31 个地区、600 个位点。先求各地区的平均频率，再插值成整张地图（1978 年的画法）；海岸线是粗略示意。');
          function upd() {
            const v = cellVals().v;
            const s = LA.lsq(RD.A, v), mu = sum(v) / v.length, tot = sum(v.map(x => (x - mu) ** 2));
            const ang = Math.atan2(s.x[2], s.x[1]);
            rD.set('向' + COMPASS[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8] + '升高');
            rR.set((1 - s.normE * s.normE / tot).toFixed(2));
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：先减去平均 ================= */
      {
        id: 'center', kind: 'lesson', title: '先减去平均',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '主成分要找数据云**最伸展**的方向，而"伸展"是相对于云的**中心**说的。第五章的协方差矩阵 $C=\\tfrac1nX^{\\mathsf T}X$ 里，$X$ 的每一列都已经减去了平均值。如果忘了这一步，直接拿原始的表去算，会得到什么？' });
          U.paras(text, [
            '右边是两个位点的示意数据，每个金点是一个人。蓝线是这团云自己最长的方向。灰色虚线是**不减平均**算出的"最伸展的方向"——它从原点量起，几乎直直地指向云的中心。',
            '拖动滑块，把整团云挪向原点：每个坐标减去 $t$ 倍的平均值。$t=1$ 时，两条线重合。',
          ]);
          W.keybox(text, {
            title: '中心化与标准化',
            tex: '\\cx{z_{il}}=\\frac{\\cx{g_{il}}-\\mu_l}{\\sigma_l}',
            note: '$g_{il}$ 是第 $i$ 个人在第 $l$ 个位点的基因型（0、1、2），$\\mu_l$、$\\sigma_l$ 是这一列的平均值和标准差（离平均值的距离的平方的平均，再开方）。减去 $\\mu_l$ 是**中心化**；再除以 $\\sigma_l$ 是**标准化**：每个位点的方差都变成 1。',
          });
          const ang0 = uncenteredAngle();
          U.paras(text, [
            `在 EUROPE 数据上试一试：不减平均算出的第一个方向，和 600 个平均值组成的"平均的人"只差 ${ang0.toFixed(2)}°。它只学到了"平均的欧洲人长什么样"，对谁住在哪里一无所知。`,
            '标准化改的是"单位"：切换到"标准化"，两个位点各自除以自己的标准差，蓝线的方向会变。不标准化，方差大的位点嗓门大；标准化之后，常见的和罕见的位点同样有发言权。遗传学里的常规做法是两步都做。',
          ]);

          const R = LA.rng(48);
          const RAW = Array.from({ length: 90 }, () => {
            const a = LA.gauss(R) * 1.05, b = LA.gauss(R) * 0.3, th = -0.5;
            return [a * Math.cos(th) - b * Math.sin(th) + 2.4, a * Math.sin(th) + b * Math.cos(th) + 1.9];
          });
          const MU = mean2(RAW);
          const SD = [0, 1].map(j => Math.sqrt(sum(RAW.map(q => (q[j] - MU[j]) ** 2)) / RAW.length));
          let t = 0, std = false;
          const cur = () => RAW.map(q => [(q[0] - t * MU[0]) / (std ? SD[0] : 1), (q[1] - t * MU[1]) / (std ? SD[1] : 1)]);
          /** 2×2 对称矩阵 [[a,b],[b,c]] 的主轴角 */
          const axis = (a, b, c) => 0.5 * Math.atan2(2 * b, a - c);
          function lines() {
            const P = cur(), n = P.length, m = mean2(P);
            let sxx = 0, sxy = 0, syy = 0, uxx = 0, uxy = 0, uyy = 0;
            P.forEach(([x, y]) => { sxx += (x - m[0]) ** 2; sxy += (x - m[0]) * (y - m[1]); syy += (y - m[1]) ** 2; uxx += x * x; uxy += x * y; uyy += y * y; });
            return { P, m, a1: axis(sxx / n, sxy / n, syy / n), a0: axis(uxx / n, uxy / n, uyy / n) };
          }
          const F = W.figure(fig, { title: '不减平均，"最伸展"指向哪里', legend: [['gold', '数据'], ['blue', '云的主轴'], ['ink2', '不减平均', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -3.2, xmax: 6.6, ymin: -3, ymax: 6.4, equal: true, height: 320, xlabel: '位点 A', ylabel: '位点 B',
            draw(p) {
              const c = C(), S = lines(), u1 = [Math.cos(S.a1), Math.sin(S.a1)], u0 = [Math.cos(S.a0), Math.sin(S.a0)];
              p.seg(-12 * u0[0], -12 * u0[1], 12 * u0[0], 12 * u0[1], { color: c.ink2, width: 1.6, dash: [6, 5], alpha: 0.9 });
              p.seg(S.m[0] - 12 * u1[0], S.m[1] - 12 * u1[1], S.m[0] + 12 * u1[0], S.m[1] + 12 * u1[1], { color: c.blue, width: 2.4 });
              dots(p, S.P, { r: 3, color: c.gold, alpha: 0.9 });
              if (Math.hypot(S.m[0], S.m[1]) > 0.15) {
                p.arrow(0, 0, S.m[0], S.m[1], { color: c.violet, width: 1.8, head: 8 });
                p.label('平均', S.m[0], S.m[1], { dx: 10, dy: -12, size: 12, color: c.violet, bg: true });
              }
              p.dot(S.m[0], S.m[1], { r: 4.5, color: c.violet });
            },
          });
          const sl = W.slider({ label: '减去 $t$ 倍的平均', min: 0, max: 1, step: 0.01, value: t, color: 'violet', onInput: v => { t = v; upd(); } });
          const seg = W.seg([{ label: '原始单位', value: false }, { label: '标准化', value: true }], { value: std, onChange: v => { std = v; upd(); } });
          F.controls.append(sl, seg);
          const ro = W.readouts(fig);
          const rA = W.readout('灰线与蓝线的夹角', { parent: ro });
          const rB = W.readout('蓝线的方向', { parent: ro, color: 'blue' });
          const rE = W.readout('EUROPE：不减平均的第一方向与平均值的夹角', { parent: ro, color: 'violet' });
          F.setCaption('示意数据：90 个人、两个位点（为了看得清，用了连续的数）。');
          function upd() {
            const S = lines();
            let d = Math.abs(degN((S.a0 - S.a1) / D2R)); if (d > 90) d = 180 - d;
            rA.set(d.toFixed(1) + '°');
            rB.set(fx(degN(S.a1 / D2R), 1) + '°');
            rE.set(ang0.toFixed(2) + '°');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：在浏览器里算主成分 ================= */
      {
        id: 'pcs', kind: 'lesson', title: '在浏览器里算主成分',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第五、六章说：数据云最伸展的方向，是协方差矩阵的第一个特征向量，也是数据矩阵的第一个右奇异向量。现在的数据是 426 个人 × 600 个位点——600 维空间里的一团点。最伸展的两个方向在哪里？沿着它们，每个人又落在哪里？' });
          U.paras(text, [
            '做法只有三步。**一**，把表中心化、标准化，得到 $Z$（上一幕）。**二**，求 $600\\times600$ 的协方差矩阵 $\\tfrac1nZ^{\\mathsf T}Z$ 的前两个特征向量 $\\ck{\\vec v_1}$、$\\ci{\\vec v_2}$——它们互相垂直（谱定理）。**三**，把每个人投影上去：两个内积，就是这个人在图上的两个坐标。',
          ]);
          W.keybox(text, {
            title: '主成分分析',
            tex: '\\tfrac1n Z^{\\mathsf T}Z\\,\\ck{\\vec v_j}=\\lambda_j\\,\\ck{\\vec v_j},\\qquad \\cb{s_{ij}}=\\cx{\\vec z_i}\\cdot\\ck{\\vec v_j}',
            note: '$\\cx{\\vec z_i}$ 是 $Z$ 的第 $i$ 行（第 $i$ 个人），$\\cb{s_{ij}}$ 是他的第 $j$ 个主成分得分。$\\lambda_j$ 是沿 $\\ck{\\vec v_j}$ 的方差；$\\lambda_j$ 除以总方差，就是这个主成分"解释"的比例。',
          });
          const BIG = 197000, PPL = 1387;
          U.paras(text, [
            '电脑其实不必写出 $600\\times600$ 的矩阵：$ZZ^{\\mathsf T}$ 只有 $426\\times426$，它的非零特征值和 $Z^{\\mathsf T}Z$ 一模一样（第六章）；再用卷二的**幂迭代**一遍遍地乘，就能求出前两个方向。',
            `真实数据更需要这个窍门：约 19.7 万个位点的协方差矩阵有约 $${(BIG * BIG / 1e10).toFixed(1)}\\times10^{10}$ 个数，要约 ${Math.round(BIG * BIG * 8 / 1e9 / 10) * 10} GB 才存得下；${PPL} 个人的 $ZZ^{\\mathsf T}$ 只有约 ${Math.round(PPL * PPL / 1e4)} 万个数，约 ${Math.round(PPL * PPL * 8 / 1e6)} MB。`,
            '按"**开始计算**"：就在你的浏览器里，从 0、1、2 的表算出前两个主成分。',
          ]);
          const after = el('div');
          text.appendChild(after);

          let D = null, grow = 0, view = 'scatter', colored = true, hover = -1, scree = null, ms = 0, told = false;
          const F = W.figure(fig, { title: '426 个人，投影到两个方向', legend: [['blue', 'PC1'], ['green', 'PC2']] });
          const p = new Plot(F.body, {
            xmin: -22, xmax: 22, ymin: -22, ymax: 22, equal: true, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C();
              if (view === 'scree') {
                const pad = { l: 44, r: 14, t: 26, b: 34 }, Wd = p.W - pad.l - pad.r, Hd = p.H - pad.t - pad.b;
                if (!scree) { p.labelPx('先按"开始计算"', p.W / 2, p.H / 2, { align: 'center', size: 14, color: c.muted }); return; }
                const top = Math.max(...scree) * 1.15, bw = Wd / scree.length;
                p.px(cx => {
                  cx.strokeStyle = c.axis; cx.lineWidth = 1;
                  cx.beginPath(); cx.moveTo(pad.l, pad.t); cx.lineTo(pad.l, pad.t + Hd); cx.lineTo(pad.l + Wd, pad.t + Hd); cx.stroke();
                  scree.forEach((v, k) => {
                    const h = v / top * Hd, x = pad.l + k * bw + bw * 0.18;
                    cx.fillStyle = k === 0 ? c.blue : k === 1 ? c.green : Theme.a(c.ink2, 0.45);
                    cx.fillRect(x, pad.t + Hd - h, bw * 0.64, h);
                  });
                });
                scree.forEach((v, k) => {
                  const x = pad.l + (k + 0.5) * bw;
                  p.labelPx('PC' + (k + 1), x, pad.t + Hd + 14, { align: 'center', size: 10.5, color: c.muted });
                  p.labelPx(pct(v, 1), x, pad.t + Hd - v / top * Hd - 10, { align: 'center', size: 10.5, mono: true, color: k < 2 ? (k ? c.green : c.blue) : c.ink2 });
                });
                p.labelPx('各主成分解释的方差', pad.l + 6, 12, { size: 11.5, color: c.muted });
                return;
              }
              p.seg(-40, 0, 40, 0, { color: c.blue, width: 1.2, alpha: 0.55, glow: false });
              p.seg(0, -40, 0, 40, { color: c.green, width: 1.2, alpha: 0.55, glow: false });
              p.label('PC1', p.v.xmax, 0, { dx: -30, dy: -10, size: 12, color: c.blue });
              p.label('PC2', 0, p.v.ymax, { dx: 8, dy: 12, size: 12, color: c.green });
              if (!D) { p.labelPx('按"开始计算"', p.W / 2, p.H / 2 - 28, { align: 'center', size: 14, color: c.muted }); return; }
              const k = U.smoother(grow), S = D.P.scores;
              const pts = S.map(s => [s[0] * k, s[1] * k]);
              dots(p, pts, { r: 2.6, alpha: 0.9, col: colored ? D.colOf : () => c.gold });
              if (colored && grow >= 1) countryLabels(p, D, pts, { alpha: 0.95, size: 10.5 });
              if (hover >= 0 && grow >= 1) {
                const q = pts[hover];
                p.circle(q[0], q[1], 0.9, { color: c.ink, width: 1.6, glow: false });
                p.label(D.cOf[hover].cn + '（这一点）', q[0], q[1], { dx: 10, dy: -14, size: 12, color: c.ink, bg: true });
              }
            },
          });
          p.pointer({
            move(x, y) {
              if (!D || view !== 'scatter' || grow < 1) return;
              let best = -1, bd = 14;
              D.P.scores.forEach((s, i) => { const d = Math.hypot(p.X(s[0]) - p.X(x), p.Y(s[1]) - p.Y(y)); if (d < bd) { bd = d; best = i; } });
              if (best !== hover) { hover = best; p.request(); }
            },
            leave() { if (hover >= 0) { hover = -1; p.request(); } },
          });
          const go = W.btn('开始计算', () => run(), { kind: 'primary', small: true, icon: 'step' });
          const segV = W.seg([{ label: '散点', value: 'scatter' }, { label: '碎石图', value: 'scree' }], { value: view, onChange: v => { view = v; if (v === 'scree' && D && !scree) makeScree(); p.request(); } });
          const segC = W.seg([{ label: '按国家着色', value: true }, { label: '不着色', value: false }], { value: colored, onChange: v => { colored = v; p.request(); } });
          F.controls.append(go, segV, segC);
          const ro = W.readouts(fig);
          const rT = W.readout('计算用时', { parent: ro });
          const r1 = W.readout('PC1 解释的方差', { parent: ro, color: 'blue' });
          const r2 = W.readout('PC2 解释的方差', { parent: ro, color: 'green' });
          const rN = W.readout('表的大小', { parent: ro, color: 'gold' });
          rN.set(LA.EUROPE().n + ' × ' + LA.EUROPE().m);
          F.setCaption('示意数据 LA.EUROPE()：不是论文的真实数据。颜色只是国家标签，计算时没有用到。');
          function makeScree() {
            const Q = LA.pca(D.E.G, 10, { standardize: true, iters: 30 });
            const rest = Q.explained.slice(2).sort((a, b) => b - a);
            scree = [D.P.explained[0], D.P.explained[1]].concat(rest);
          }
          function run() {
            if (EUc) { const t0 = performance.now(); LA.pca(EUc.E.G, 2, { standardize: true }); ms = performance.now() - t0; D = EUc; }
            else { D = eu(); ms = D.ms; }
            const L0 = spread(D.P.scores);
            p.setView(-L0, L0, -L0, L0);
            rT.set(ms.toFixed(0) + ' ms');
            r1.set(pct(D.P.explained[0]));
            r2.set(pct(D.P.explained[1]));
            go.setLabel('再算一次', 'refresh');
            grow = 0;
            U.loop(dt => { grow = Math.min(1, grow + dt / 1.3); p.request(); return grow < 1; });
            U.timeout(() => { grow = 1; p.request(); }, 1600);
            if (view === 'scree' && !scree) makeScree();
            ctx.award('c8-pca');
            if (told) return;
            told = true;
            if (!scree) makeScree();
            const tmp = el('div');
            U.paras(tmp, [
              `用了 ${ms.toFixed(0)} 毫秒。PC1 解释了 ${pct(D.P.explained[0])} 的方差，PC2 解释了 ${pct(D.P.explained[1])}；切换到"碎石图"，第三个以后的每一个都只有约 ${pct(scree[2], 1)} 甚至更少——和随机的噪声差不多。只有两个方向"特别伸展"。`,
              '散点按国家着色——**颜色只是标签**：计算时电脑只看到 0、1、2，根本不知道谁来自哪里。可是同一个国家的人自己聚在了一起，而且邻国挨着邻国：葡萄牙挨着西班牙，芬兰挨着瑞典，希腊挨着塞尔维亚。整团点像一张被转过、也许还翻过面的欧洲地图。',
              '真实数据里，PC1、PC2 各自只解释零点几个百分点的方差——信号弱得多，但人和位点多得多，照样排出了地图。',
            ]);
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
          }
        },
      },

      /* ================= 4 讲解：转一个角度：普氏分析 ================= */
      {
        id: 'align', kind: 'lesson', title: '转一个角度：普氏分析',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '主成分只给出两条互相垂直的轴，却不知道哪边是北：$\\ck{\\vec v_1}$ 和 $-\\ck{\\vec v_1}$ 一样"伸展"，正负号可以随便翻；整张图也可以整体转动，任何两个人之间的距离都不变。要拿它和真正的地图比，先得把它**摆正**。' });
          U.paras(text, [
            '摆正，就是找一个旋转（必要时先翻个面）和一个缩放，让每个人的散点位置 $\\cx{\\vec p_i}$ 尽量贴近他真实的位置 $\\vec q_i$：误差的平方和最小——又是最小二乘。这叫**普氏分析**，名字来自希腊神话里把客人拉长、截短去适应床铺的普罗克鲁斯忒斯。',
            '两团点都先减去各自的中心。转 $\\theta$ 角之后，误差平方和里只有一项随 $\\theta$ 变：$\\sum R(\\theta)\\cx{\\vec p_i}\\cdot\\vec q_i=\\cos\\theta\\sum\\cx{\\vec p_i}\\cdot\\vec q_i+\\sin\\theta\\sum\\cx{\\vec p_i}\\times\\vec q_i$。要让它最大：',
          ]);
          W.keybox(text, {
            title: '普氏对齐',
            tex: '\\tan\\theta^*=\\frac{\\sum_i\\cx{\\vec p_i}\\times\\vec q_i}{\\sum_i\\cx{\\vec p_i}\\cdot\\vec q_i},\\qquad s^*=\\frac{\\sum_i R(\\theta^*)\\cx{\\vec p_i}\\cdot\\vec q_i}{\\sum_i|\\cx{\\vec p_i}|^2}',
            note: '$\\vec p\\times\\vec q=p_xq_y-p_yq_x$，是以两者为边的平行四边形的有向面积（卷一的行列式）；$R(\\theta)=\\begin{bmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{bmatrix}$ 是卷一的旋转矩阵。翻面就是先把每个点的第二个坐标变号，再做一遍，取误差小的那个。',
          });
          U.paras(text, [
            '先自己试：拖动转角，必要时翻面，让彩色的散点贴上海岸线；朱色细线是每个人的误差。然后按"**最优对齐**"，看公式给出的答案。',
            '第六章的卡布施算法，就是这件事在三维里的版本：用一个 $3\\times3$ 矩阵的奇异值分解求最优旋转。',
          ]);
          const after = el('div');
          text.appendChild(after);

          const D = eu(), pr = D.pr;
          let th = 0, refl = false, awarded = false, told = false, anim = null;
          let A = alignAt(D, 0, false);
          const F = W.figure(fig, { title: '把散点转到地图上', legend: [['gold', '散点（按国家着色）'], ['accent', '误差']] });
          const p = new Plot(F.body, {
            ...MAPV, equal: true, height: 340, grid: false, axes: false,
            draw(p) {
              drawCoast(p, { alpha: 0.5 });
              errLines(p, A.pos, D.geo, { alpha: 0.2 });
              dots(p, A.pos, { r: 2.5, alpha: 0.92, col: D.colOf });
              countryLabels(p, D, A.pos, { size: 10.5, alpha: 0.95 });
            },
          });
          const sl = W.slider({ label: '转角 $\\theta$', min: -180, max: 180, step: 1, value: 0, color: 'blue', fmt: v => fx(v, 0) + '°', onInput: v => { stop(); th = v; upd(); } });
          const seg = W.seg([{ label: '不翻面', value: false }, { label: '翻面', value: true }], { value: refl, onChange: v => { stop(); refl = v; upd(); } });
          const best = W.btn('最优对齐', () => toBest(), { kind: 'primary', small: true, icon: 'step' });
          F.controls.append(sl, seg, best);
          const ro = W.readouts(fig);
          const rT = W.readout('转角', { parent: ro, color: 'blue' });
          const rR = W.readout('$R^2$', { parent: ro, color: 'violet' });
          const rM = W.readout('一半的人在……以内', { parent: ro, color: 'accent' });
          const r9 = W.readout('90% 的人在……以内', { parent: ro, color: 'accent' });
          F.setCaption('示意数据：缩放和平移已取最优，你只管转。海岸线是粗略示意。');
          function stop() { if (anim) { anim.stop(); anim = null; } }
          function upd() {
            A = alignAt(D, th * D2R, refl);
            rT.set((refl ? '翻面 + ' : '') + fx(th, 0) + '°');
            rR.set(A.R2.toFixed(3));
            rM.set(Math.round(quant(A.err, 0.5)) + ' km');
            r9.set(Math.round(quant(A.err, 0.9)) + ' km');
            p.request();
            if (refl === pr.refl && A.R2 > pr.R2 - 0.003) win();
          }
          function finishBest() { stop(); th = degN(pr.deg); refl = pr.refl; sl.value = th; seg.value = refl; upd(); win(); }
          function toBest() {
            stop();
            refl = pr.refl; seg.value = refl;
            const from = th, d = degN(pr.deg - th);
            let s = 0;
            anim = U.loop(dt => { s = Math.min(1, s + dt / 1.1); th = from + d * U.smoother(s); sl.value = degN(th); upd(); if (s >= 1) { finishBest(); return false; } });
            U.timeout(() => { if (Math.abs(degN(th - pr.deg)) > 0.01) finishBest(); }, 1500);
          }
          function win() {
            if (!awarded) { awarded = true; ctx.award('c8-procrustes'); }
            if (told) return;
            told = true;
            const tmp = el('div');
            tmp.appendChild(W.callout(null, {
              kind: 'good', title: '对上了',
              text: `示意数据要${pr.refl ? '先翻个面、再' : ''}转 ${fx(degN(pr.deg), 1)}°，每单位主成分得分约合 ${pr.scale.toFixed(0)} 千米：$R^2=${pr.R2.toFixed(3)}$，一半的人误差在 ${Math.round(D.med)} 千米以内，90% 在 ${Math.round(D.p90)} 千米以内。`,
            }));
            U.paras(tmp, [
              '真实的数据呢？诺文布雷等人把主成分图旋转约 16°，它就和欧洲地图对上了；据此可以把一半的人定位在离其报告来源地 310 千米以内，90% 在 700 千米以内。',
              '示意数据的转角只取决于主成分轴恰好指向哪里，和 16° 没有关系；它的数据又小又"干净"，误差也就更小。要紧的是：**存在**一个转角，让基因图变成地图。',
            ]);
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
          }
          upd();
        },
      },

      /* ================= 5 趣题：要多少个位点 ================= */
      {
        id: 'loci', kind: 'puzzle', title: '要多少个位点',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '诺文布雷用了约 19.7 万个位点，示意数据只有 600 个。每一个位点只带着一丝丝地理信息：频率随位置平缓变化，再加上抽签一样的随机性——单看一个，几乎什么也看不出（序章）。',
            '那么，要多少个位点，主成分图才能"认出"欧洲？',
          ]);
          const BUCKET = [20, 100, 300];
          const ans = (() => { for (let k = 0; k < BUCKET.length; k++) if (lociFit(BUCKET[k]).R2 >= 0.8) return k; return 3; })();
          let answered = false;
          W.quiz(text, {
            q: '只用前 $m$ 个位点做主成分、再普氏对齐。$R^2$ 超过 $0.8$（地图"认得出来"）大约要多少个位点？',
            options: ['不到 20 个', '20 到 100 个', '100 到 300 个', '300 个以上'],
            answer: ans,
            explain: `用 20 个位点时 $R^2=${lociFit(20).R2.toFixed(2)}$，用 100 个时 $R^2=${lociFit(100).R2.toFixed(2)}$。几十个位点，欧洲的轮廓就出来了。`,
            onResult: () => {
              answered = true; upd();
              const tmp = el('div');
              U.paras(tmp, [
                '拖动右边的滑块，看地图怎样一点点清楚：$R^2$ 很快升上去，而误差还在继续变小——位点越多，每个人的位置越准。',
                '为什么"积少成多"管用？每多一个位点，同一个地理方向上的信号就叠加一次；随机的抽签误差却互相抵消掉一部分。粗略地说，信号随位点数 $m$ 成比例增长，噪声只像 $\\sqrt m$ 那样增长。',
                '真实数据里，每个位点带的地理信息比示意数据少得多（PC1、PC2 各只解释零点几个百分点的方差），所以要几十万个位点。',
              ]);
              const els = Array.from(tmp.children);
              if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
            },
          });

          const D = eu();
          const MS = [5, 10, 20, 30, 50, 80, 120, 200, 300, 450, 600];
          let mi = 1;
          const F = W.figure(fig, { title: '只用前 $m$ 个位点', legend: [['gold', '散点（按国家着色）'], ['accent', '误差']] });
          const p = new Plot(F.body, {
            ...MAPV, equal: true, height: 340, grid: false, axes: false,
            draw(p) {
              const Fm = lociFit(MS[mi]);
              drawCoast(p, { alpha: 0.5 });
              errLines(p, Fm.pos, D.geo, { alpha: 0.16 });
              dots(p, Fm.pos, { r: 2.5, alpha: 0.92, col: D.colOf });
              countryLabels(p, D, Fm.pos, { size: 10.5, alpha: 0.9 });
            },
          });
          const sl = W.slider({ label: '位点数 $m$', min: 0, max: MS.length - 1, step: 1, value: mi, color: 'gold', fmt: v => String(MS[Math.round(v)]), onInput: v => { mi = Math.round(v); upd(); } });
          F.controls.append(sl);
          const ro = W.readouts(fig);
          const rM = W.readout('位点数', { parent: ro, color: 'gold' });
          const rR = W.readout('$R^2$', { parent: ro, color: 'violet' });
          const rE = W.readout('一半的人在……以内', { parent: ro, color: 'accent' });
          F.setCaption('示意数据：每换一个 $m$，都重新做一次主成分与普氏对齐（算过的会记住）。');
          function upd() {
            const Fm = lociFit(MS[mi]);
            rM.set(MS[mi] + ' / ' + D.m);
            rR.set(answered ? Fm.R2.toFixed(3) : '答题后揭晓');
            rE.set(answered ? Math.round(Fm.med) + ' km' : '答题后揭晓');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用：假相关（医学） ================= */
      {
        id: 'gwas', kind: 'world', tag: '医学', title: '假相关',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const D = eu(), n = D.n, m = D.m, G = D.E.G;
          const NT = m, PV = 0.05 / NT, ZC = zCut(PV);
          U.paras(text, [
            '**全基因组关联研究**想找出和某种病有关的位点：把病人（病例）和健康人（对照）的基因型逐个位点比较，看哪个位点上两组差得特别多。',
            '陷阱是**人群结构**：如果病例恰好更多来自北方，那么所有"北方常见"的位点都会显得和病有关——它们其实只和"北方"有关。',
            '2006 年，普赖斯（Alkes Price）等人提出 EIGENSTRAT 方法：先算出前几个主成分，把每个位点的基因型、每个人的患病情况都减去它们在主成分方向上的投影，只比较剩下的部分。',
            `右边是示意：用 EUROPE 数据造一种"病"，它只和一个位点（金圈）真正有关，同时北方更常见（滑块 $\\gamma$，比如由环境造成）。纵轴 $|z|=|r|\\sqrt n$，$r$ 是基因型与患病的相关系数（第一章）。虚线是门槛：${NT} 个位点一起检验，"纯属巧合"的概率要小于 $0.05\\div${NT}$，对应 $|z|>${ZC.toFixed(2)}$。`,
            '把 $\\gamma$ 拉大，朱色的"假相关"成片冒出来；切换到"用 PC1、PC2 校正"，它们消失，只剩真正的那一个。',
            '这里的线性代数：校正就是投影。每一列基因型减去它在 $\\mathbf 1$、$\\mathrm{PC}_1$、$\\mathrm{PC}_2$ 张成的子空间上的投影（第二、三章），剩下的误差与地理无关。',
          ]);

          const CAUS = 137, BETA = 0.8;
          const Q = LA.gramSchmidt([new Array(n).fill(1), D.P.scores.map(s => s[0]), D.P.scores.map(s => s[1])]).Q;
          const resid = v => { let r = v.slice(); Q.forEach(q => { const c = LA.dot(q, v); for (let i = 0; i < n; i++) r[i] -= c * q[i]; }); return r; };
          const center = v => { const mu = sum(v) / v.length; return v.map(x => x - mu); };
          const cols = [], rcols = [];
          for (let l = 0; l < m; l++) { const g = G.map(r => r[l]); cols.push(center(g)); rcols.push(resid(g)); }
          const cn = cols.map(normA), rn = rcols.map(normA);
          const ys = D.geo.map(g => g[1]), ybar = sum(ys) / n, muC = sum(G.map(r => r[CAUS])) / n;
          const RU = LA.rng(2006), UU = Array.from({ length: n }, () => RU());
          let gam = 1.5, fixPC = false, Z0 = null, Z1 = null, cases = 0;
          function compute() {
            const y = D.E.people.map((q, i) => { const z = gam * (q.p[1] - ybar) / 1000 + BETA * (G[i][CAUS] - muC); return UU[i] < 1 / (1 + Math.exp(-z)) ? 1 : 0; });
            cases = sum(y);
            const yc = center(y), yr = resid(y), ycn = normA(yc), yrn = normA(yr);
            Z0 = cols.map((c, l) => (cn[l] && ycn ? dotA(c, yc) / (cn[l] * ycn) : 0) * Math.sqrt(n));
            Z1 = rcols.map((c, l) => (rn[l] && yrn ? dotA(c, yr) / (rn[l] * yrn) : 0) * Math.sqrt(n - 3));
          }
          compute();
          const F = W.figure(fig, { title: '600 个位点，哪个和病有关', legend: [['gold', '真正的致病位点（示意）'], ['accent', '越过门槛']] });
          const p = new Plot(F.body, {
            xmin: -12, xmax: m + 12, ymin: 0, ymax: 12, height: 300, grid: false, xlabel: '位点', ylabel: '|z|', xstep: 100, ystep: 2,
            draw(p) {
              const c = C(), Zs = fixPC ? Z1 : Z0;
              p.seg(-20, ZC, m + 20, ZC, { color: c.accent, width: 1.2, dash: [6, 4], alpha: 0.8, glow: false });
              p.label('门槛 ' + ZC.toFixed(2), m, ZC, { dy: -10, align: 'right', size: 11, color: c.accent });
              const lo = [], hi = [];
              Zs.forEach((z, l) => { if (l === CAUS) return; const q = [l, Math.min(11.8, Math.abs(z))]; (Math.abs(z) > ZC ? hi : lo).push(q); });
              dots(p, lo, { r: 2, color: c.ink2, alpha: 0.5 });
              dots(p, hi, { r: 2.6, color: c.accent, alpha: 0.95 });
              const zc = Math.min(11.8, Math.abs(Zs[CAUS]));
              p.px(cx => { cx.beginPath(); cx.arc(p.X(CAUS), p.Y(zc), 7, 0, TAU); cx.lineWidth = 2; cx.strokeStyle = c.gold; cx.stroke(); });
              p.dot(CAUS, zc, { r: 3, color: c.gold, ring: 0 });
              p.label('致病位点', CAUS, zc, { dx: 10, dy: -12, size: 11.5, color: c.gold, bg: true });
            },
          });
          const sl = W.slider({ label: '病和纬度的关系 $\\gamma$', min: 0, max: 3, step: 0.1, value: gam, color: 'accent', onInput: v => { gam = v; upd(); } });
          const seg = W.seg([{ label: '不校正', value: false }, { label: '用 PC1、PC2 校正', value: true }], { value: fixPC, onChange: v => { fixPC = v; upd(); } });
          F.controls.append(sl, seg);
          const ro = W.readouts(fig);
          const rC = W.readout('病例 / 对照', { parent: ro });
          const rH = W.readout('越过门槛的位点', { parent: ro, color: 'accent' });
          const rZ = W.readout('致病位点的 $|z|$', { parent: ro, color: 'gold' });
          F.setCaption('示意：病只与第 ' + (CAUS + 1) + ' 号位点和纬度有关；$\\gamma$ 是每向北 1000 千米、患病的"对数几率"增加多少。');
          function upd() {
            compute();
            const Zs = fixPC ? Z1 : Z0;
            rC.set(cases + ' / ' + (n - cases));
            rH.set(String(Zs.filter(z => Math.abs(z) > ZC).length));
            rZ.set(Math.abs(Zs[CAUS]).toFixed(2));
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用：把古人投影到今天的地图上（考古学） ================= */
      {
        id: 'ancient', kind: 'world', tag: '考古学', title: '把古人投影到今天的地图上',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '古 DNA 从几千年前的骨骼里提取，常常残缺不全，一个人只读得出一部分位点。研究者的办法是：用今天的人算出主成分，再把古人**投影**上去——只用读到的那些位点做内积。',
            '2015 年，哈克（Wolfgang Haak）等人测了 69 个生活在 8000 到 3000 年前的欧洲人。在这样的主成分图上，约 4500 年前德国的绳纹陶文化人群明显移向东方：他们约四分之三的祖先可以追溯到黑海、里海以北草原上的颜那亚牧人——一次从东方草原涌入欧洲腹地的大迁徙。',
            '右边是示意：两个"来源"的等位基因频率由今天的样本外推出来（每个位点用一张最小二乘平面拟合频率随位置的变化，第三章），按比例 $\\alpha$ 混合，再抽签生成 12 个"古人"，投影到 PC1、PC2 上，并用上一幕的普氏结果放到地图上。',
            '投影是**线性**的：$\\alpha$ 份 B 加 $1-\\alpha$ 份 A 的混血者，落在两个来源的投影点 A、B 的连线上，离 A 约 $\\alpha$ 那么远。试试 $\\alpha=0.75$。再把"测到的位点"调低：点散开了，中心却几乎不动。',
            '这里的线性代数：投影就是内积。缺失的位点不参加内积，再按比例放大——只用一部分坐标，也能估计出投影。',
          ]);

          const D = eu(), m = D.m;
          const A3 = D.geo.map(g => [1, g[0] / 1000, g[1] / 1000]);
          const coef = [];
          for (let l = 0; l < m; l++) coef.push(LA.lsq(A3, D.E.G.map(r => r[l] / 2)).x);
          const SRC = [{ name: 'A 南方来源', lat: 40.5, lon: 16 }, { name: 'B 东方草原来源', lat: 48, lon: 38 }];
          SRC.forEach(s => { const [x, y] = D.E.xy(s.lat, s.lon); s.f = coef.map(c => U.clamp(c[0] + c[1] * x / 1000 + c[2] * y / 1000, 0.02, 0.98)); });
          /** 一个人的基因型 g（obs 标出读到的位点）→ 主成分得分 → 地图坐标 */
          function place(g, obs) {
            let s0 = 0, s1 = 0, k = 0;
            for (let l = 0; l < m; l++) { if (obs && !obs[l]) continue; k++; const z = (g[l] - D.mu[l]) / D.sd[l]; s0 += z * D.W[0][l]; s1 += z * D.W[1][l]; }
            const f = m / Math.max(1, k);
            return D.pr.map([s0 * f, s1 * f]);
          }
          SRC.forEach(s => { s.at = place(s.f.map(v => 2 * v)); });
          const NA = 12;
          let alpha = 0.5, cov = 0.3, batch = 0, U3 = null, pts = [], told = false;
          function draws() { const R = LA.rng(4500 + batch * 7919); U3 = Array.from({ length: NA }, () => Array.from({ length: m * 3 }, () => R())); }
          function simulate() {
            pts = U3.map(u => {
              const g = new Array(m), obs = new Array(m);
              for (let l = 0; l < m; l++) { const f = (1 - alpha) * SRC[0].f[l] + alpha * SRC[1].f[l]; g[l] = (u[3 * l] < f ? 1 : 0) + (u[3 * l + 1] < f ? 1 : 0); obs[l] = u[3 * l + 2] < cov; }
              return place(g, obs);
            });
          }
          draws();
          const VIEW = { xmin: -950, xmax: 3150, ymin: 3950, ymax: 7150 };
          const F = W.figure(fig, { title: '古人落在哪里（示意）', legend: [['violet', '投影的古人'], ['gold', '两个来源']] });
          const p = new Plot(F.body, {
            ...VIEW, equal: true, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), [a, b] = [SRC[0].at, SRC[1].at];
              drawCoast(p, { alpha: 0.45 });
              dots(p, D.fit, { r: 2, alpha: 0.38, col: D.colOf });
              p.seg(a[0], a[1], b[0], b[1], { color: c.violet, width: 1.4, dash: [6, 5], alpha: 0.8, glow: false });
              SRC.forEach((s, k) => {
                p.px(cx => { cx.beginPath(); cx.arc(p.X(s.at[0]), p.Y(s.at[1]), 8, 0, TAU); cx.lineWidth = 2.2; cx.strokeStyle = c.gold; cx.stroke(); });
                p.label(s.name + '（示意）', s.at[0], s.at[1], { dx: k ? -12 : 12, dy: k ? -16 : 16, align: k ? 'right' : 'left', size: 11.5, color: c.gold, bg: true });
              });
              const e = [a[0] + alpha * (b[0] - a[0]), a[1] + alpha * (b[1] - a[1])];
              p.circle(e[0], e[1], 30, { color: c.violet, width: 1.2, alpha: 0.6, dash: [3, 3], glow: false });
              pts.forEach(q => p.dot(q[0], q[1], { r: 4, color: c.violet }));
            },
          });
          const sA = W.slider({ label: '草原成分的比例 $\\alpha$', min: 0, max: 1, step: 0.05, value: alpha, color: 'violet', onInput: v => { alpha = v; upd(); } });
          const sC = W.slider({ label: '测到的位点', min: 0.05, max: 1, step: 0.05, value: cov, color: 'gold', fmt: v => Math.round(v * 100) + '%', onInput: v => { cov = v; upd(); } });
          const re = W.btn('再抽一批', () => { batch++; draws(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sA, sC, re);
          const ro = W.readouts(fig);
          const rT = W.readout('平均落点在 A→B 上的位置', { parent: ro, color: 'violet' });
          const rS = W.readout('散开程度', { parent: ro });
          const rK = W.readout('每人测到的位点', { parent: ro, color: 'gold' });
          F.setCaption('示意：来源的频率是外推出来的，不是真实的古 DNA；虚线圈是按比例 $\\alpha$ 该落的地方。');
          function upd() {
            simulate();
            const a = SRC[0].at, b = SRC[1].at, mm = mean2(pts), ab = [b[0] - a[0], b[1] - a[1]];
            const tt = ((mm[0] - a[0]) * ab[0] + (mm[1] - a[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1]);
            rT.set(fx(tt, 2) + '（α = ' + alpha.toFixed(2) + '）');
            rS.set(Math.round(Math.sqrt(sum(pts.map(q => (q[0] - mm[0]) ** 2 + (q[1] - mm[1]) ** 2)) / pts.length)) + ' km');
            rK.set('约 ' + Math.round(cov * m) + ' / ' + m);
            p.request();
            if (!told && Math.abs(alpha - 0.75) < 0.01) {
              told = true;
              const msg = W.callout(null, { kind: 'world', title: 'α = 0.75', text: '四分之三来自草原、四分之一来自当地早期农人——这正是哈克等人对德国绳纹陶文化人群的估计。投影点落在连线上靠近 B 的四分之三处。' });
              if (!ctx.more([msg])) text.appendChild(msg);
            }
          }
          upd();
        },
      },

      /* ================= 8 应用：一百五十朵鸢尾花（植物学 · 统计） ================= */
      {
        id: 'iris', kind: 'world', tag: '植物学 · 统计', title: '一百五十朵鸢尾花',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const NAMES = ['萼片长', '萼片宽', '花瓣长', '花瓣宽'], SPN = ['山鸢尾', '变色鸢尾', '维吉尼亚鸢尾'];
          const SPC = ['#F0A884', '#8EC6E8', '#B8DB8A'];
          const n = IRIS.length;
          function pca(stdz) {
            const mu = [0, 1, 2, 3].map(k => sum(IRIS.map(r => r[k])) / n);
            const sd = [0, 1, 2, 3].map(k => Math.sqrt(sum(IRIS.map(r => (r[k] - mu[k]) ** 2)) / n));
            const Zr = IRIS.map(r => r.map((v, k) => (v - mu[k]) / (stdz ? sd[k] : 1)));
            const Cm = [0, 1, 2, 3].map(a => [0, 1, 2, 3].map(b => sum(Zr.map(r => r[a] * r[b])) / n));
            const e = LA.eigSym(Cm);
            const V = [0, 1].map(j => { const v = e.vectors.map(r => r[j]); const s = j === 0 ? Math.sign(v[2]) || 1 : Math.sign(v[1]) || 1; return v.map(x => x * s); });
            const tot = sum(e.values);
            return { V, ex: e.values.map(v => v / tot), S: Zr.map(r => [LA.dot(r, V[0]), LA.dot(r, V[1])]) };
          }
          const PA = pca(false), PS = pca(true);
          U.paras(text, [
            '1936 年，统计学家费希尔（Ronald Fisher）在一篇讨论分类的论文里用了一组数据：三种鸢尾花——山鸢尾、变色鸢尾、维吉尼亚鸢尾——各 50 朵，每朵量了 4 个数：萼片的长和宽、花瓣的长和宽（厘米）。测量者是植物学家安德森（Edgar Anderson）。',
            '费希尔用它演示"判别分析"；后来，它成了主成分分析最常用的示范数据。右边就是这 150 朵花的真实测量值。',
            '每朵花是 4 维空间里的一个点。任选两个测量值画散点，变色鸢尾和维吉尼亚鸢尾总有一部分挤在一起；切换到"主成分"：中心化，求 $4\\times4$ 协方差矩阵的特征向量，投影到前两个上。',
            `不标准化时，第一主成分一个方向就解释了 ${pct(PA.ex[0])} 的方差；它的"配方"（右下读数）里花瓣长的系数最大——大致是"这朵花有多大、花瓣有多长"。**颜色只是品种标签**，计算时没有用到；三种花却自己沿着这个方向排开，山鸢尾分得最开。`,
            `标准化之后，四个测量值同样重要，比例变成 ${pct(PS.ex[0])} 和 ${pct(PS.ex[1])}。灰色箭头是每个测量值在两个主成分上的系数：箭头越长，这个测量值在图上的分量越重。这里的线性代数，是 $4\\times4$ 对称矩阵的谱分解（第五章）。`,
          ]);
          let view = 'pca', stdz = false;
          const RANGES = { sepal: [4, 8.2, 1.8, 4.6], petal: [0.6, 7.2, -0.2, 2.8] };
          const F = W.figure(fig, { title: '费希尔的鸢尾花（真实数据）' });
          const p = new Plot(F.body, {
            xmin: -4, xmax: 4.4, ymin: -1.6, ymax: 1.6, equal: true, height: 310, grid: true, xlabel: 'PC1', ylabel: 'PC2',
            draw(p) {
              const c = C(), P = stdz ? PS : PA;
              const pts = view === 'pca' ? P.S : IRIS.map(r => (view === 'sepal' ? [r[0], r[1]] : [r[2], r[3]]));
              if (view === 'pca') {
                const sc = stdz ? 2.2 : 2.6;
                NAMES.forEach((nm, k) => {
                  const v = [P.V[0][k] * sc, P.V[1][k] * sc];
                  if (Math.hypot(v[0], v[1]) < 0.12) return;
                  p.arrow(0, 0, v[0], v[1], { color: c.ink2, width: 1.4, head: 7, alpha: 0.75, glow: false });
                  p.label(nm, v[0], v[1], { dx: v[0] >= 0 ? 6 : -6, dy: v[1] >= 0 ? -9 : 10, align: v[0] >= 0 ? 'left' : 'right', size: 11, color: c.ink2, bg: true });
                });
              }
              dots(p, pts, { r: 3, alpha: 0.88, col: i => SPC[IRIS_SP(i)] });
              SPN.forEach((s, k) => {
                p.px(cx => { cx.fillStyle = SPC[k]; cx.beginPath(); cx.arc(18, 16 + k * 18, 4, 0, TAU); cx.fill(); });
                p.labelPx(s, 28, 16 + k * 18, { size: 11.5, color: SPC[k] });
              });
            },
          });
          function setView() {
            if (view === 'pca') {
              const P = stdz ? PS : PA, L0 = 1.08 * Math.max(...P.S.map(q => Math.abs(q[0]))), H0 = 1.25 * Math.max(...P.S.map(q => Math.abs(q[1])));
              p.o.xlabel = 'PC1'; p.o.ylabel = 'PC2'; p.setView(-L0, L0, -H0, H0);
            } else {
              const R = RANGES[view];
              p.o.xlabel = view === 'sepal' ? '萼片长' : '花瓣长'; p.o.ylabel = view === 'sepal' ? '萼片宽' : '花瓣宽';
              p.setView(R[0], R[1], R[2], R[3]);
            }
          }
          const segV = W.seg([{ label: '萼片', value: 'sepal' }, { label: '花瓣', value: 'petal' }, { label: '主成分', value: 'pca' }], { value: view, onChange: v => { view = v; upd(); } });
          const segS = W.seg([{ label: '不标准化', value: false }, { label: '标准化', value: true }], { value: stdz, onChange: v => { stdz = v; upd(); } });
          F.controls.append(segV, segS);
          const ro = W.readouts(fig);
          const r1 = W.readout('PC1 解释', { parent: ro, color: 'blue' });
          const r2 = W.readout('PC2 解释', { parent: ro, color: 'green' });
          const rV = W.readout('PC1 的配方', { parent: ro });
          F.setCaption('150 朵花 × 4 个测量值（厘米），费希尔 1936 年论文中的数据。坐标轴单位：厘米（主成分图上是投影后的厘米）。');
          function upd() {
            const P = stdz ? PS : PA;
            r1.set(pct(P.ex[0]));
            r2.set(pct(P.ex[1]));
            rV.set(P.V[0].map((v, k) => (k ? (v < 0 ? ' − ' : ' + ') : (v < 0 ? '−' : '')) + Math.abs(v).toFixed(2) + ['萼长', '萼宽', '瓣长', '瓣宽'][k]).join(''));
            setView();
          }
          upd();
        },
      },

      /* ================= 9 高观点：大陆的形状，主成分的花纹 ================= */
      {
        id: 'horseshoe', kind: 'deep', title: '大陆的形状，主成分的花纹',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第一幕的提醒：主成分地图上的规则花纹，不一定是某一次迁徙留下的。为什么只靠"离得越远越不像"，就能画出梯度？换一块形状不同的大陆，又会画出什么？' });
          U.paras(text, [
            '设想一片长方形的土地上，均匀地住着许多小人群。最简单的"隔离—距离"模型：两个人群的遗传协方差只取决于它们之间的距离 $d$，离得越远越小，比如 $e^{-d/L}$。',
            '这样的协方差矩阵，特征向量近似是一族互相垂直的**余弦波**（第四章的傅里叶）：$\\cos\\frac{p\\pi x}{a}\\cos\\frac{q\\pi y}{b}$，$a$、$b$ 是长和宽。波越长，特征值越大，越排在前面。',
            '于是 PC1 总是沿长边的一道梯度（$p=1$、$q=0$）。PC2 有两个候选：沿短边的梯度（$p=0$、$q=1$），或者沿长边的"U 形"（$p=2$、$q=0$）。比一比波长：长宽比 $a/b$ 超过 2 时，U 形胜出。',
            '拖动长宽比。小于 2 时，PC1–PC2 散点是一张被拉伸的网格——一张地图；大于 2 时，网格对折成一个**马蹄形**：PC2 不是新的地理方向，只是 PC1 的"二次谐波"。',
            '这正是诺文布雷与斯蒂芬斯 2008 年的论证：梯度、马鞍形、波纹，是对空间数据做主成分分析时普遍会出现的数学结果，不一定对应具体的迁徙事件。欧洲的样本区域东西、南北差不多一样宽，所以两个主成分都是真正的地理方向。',
          ]);

          const cache = {};
          function model(r) {
            const key = r.toFixed(1);
            if (cache[key]) return cache[key];
            const N = 96, nx = Math.max(2, Math.round(Math.sqrt(N * r))), ny = Math.max(2, Math.round(Math.sqrt(N / r)));
            const pts = [];
            for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pts.push([(i + 0.5) / nx * r, (j + 0.5) / ny]);
            const n = pts.length, Lc = 0.5;
            const Cm = pts.map(a => pts.map(b => Math.exp(-Math.hypot(a[0] - b[0], a[1] - b[1]) / Lc)));
            const rm = Cm.map(row => sum(row) / n), gm = sum(rm) / n;
            const Cc = Cm.map((row, i) => row.map((v, j) => v - rm[i] - rm[j] + gm));
            const e = LA.eigSym(Cc);
            const corr = (a, b) => { const ma = sum(a) / a.length, mb = sum(b) / b.length; let s = 0, sa = 0, sb = 0; a.forEach((x, i) => { s += (x - ma) * (b[i] - mb); sa += (x - ma) ** 2; sb += (b[i] - mb) ** 2; }); return sa && sb ? s / Math.sqrt(sa * sb) : 0; };
            const X = pts.map(q => q[0]), Y = pts.map(q => q[1]), X2 = pts.map(q => Math.cos(2 * Math.PI * q[0] / r));
            let v1 = e.vectors.map(row => row[0]), v2 = e.vectors.map(row => row[1]);
            if (corr(v1, X) < 0) v1 = v1.map(x => -x);
            const cy = corr(v2, Y), c2 = corr(v2, X2);
            if (Math.abs(cy) >= Math.abs(c2) ? cy < 0 : c2 < 0) v2 = v2.map(x => -x);
            const kind = Math.max(Math.abs(cy), Math.abs(c2)) < 0.8 ? 'square' : Math.abs(cy) > Math.abs(c2) ? 'ns' : 'u';
            const sc = Math.sqrt(n);
            cache[key] = { r, nx, ny, pts, v1: v1.map(x => x * sc), v2: v2.map(x => x * sc), kind, lam: e.values.slice(0, 3) };
            return cache[key];
          }
          let r = 1.6, show = 'pc2';
          const hue = (x, r0) => 'hsl(' + (210 - 180 * x / r0).toFixed(0) + ',62%,66%)';
          const F = W.figure(fig, { title: '一块长方形的大陆', legend: [['blue', 'PC1'], ['green', 'PC2']] });
          const ph = new Plot(F.body, {
            xmin: -0.15, xmax: 4.15, ymin: -0.2, ymax: 1.2, equal: true, height: 150, grid: false, axes: false,
            draw(p) {
              const c = C(), M = model(r), v = show === 'pc1' ? M.v1 : M.v2, lo = Math.min(...v), hi = Math.max(...v);
              const col = show === 'pc1' ? c.blue : c.green, cw = M.r / M.nx, chh = 1 / M.ny;
              p.px(cx => {
                M.pts.forEach((q, i) => {
                  cx.fillStyle = Theme.a(col, 0.08 + 0.85 * (v[i] - lo) / (hi - lo || 1));
                  cx.fillRect(p.X(q[0] - cw / 2) + 0.5, p.Y(q[1] + chh / 2) + 0.5, p.sx(cw) - 1, p.sy(chh) - 1);
                });
              });
              p.rect(0, 0, M.r, 1, { color: c.ink2, width: 1.2, glow: false });
              p.label((show === 'pc1' ? 'PC1' : 'PC2') + ' 在大陆上的样子（亮 = 大）', 0, 1, { dy: -10, size: 11.5, color: col });
            },
          });
          const ps = new Plot(F.body, {
            xmin: -2.1, xmax: 2.1, ymin: -2.1, ymax: 2.1, equal: true, height: 210, grid: false, axes: false,
            draw(p) {
              const c = C(), M = model(r), P = M.pts.map((_, i) => [M.v1[i], M.v2[i]]);
              p.seg(-3, 0, 3, 0, { color: c.blue, width: 1, alpha: 0.5, glow: false });
              p.seg(0, -3, 0, 3, { color: c.green, width: 1, alpha: 0.5, glow: false });
              p.label('PC1', p.v.xmax, 0, { dx: -30, dy: -10, size: 11.5, color: c.blue });
              p.label('PC2', 0, p.v.ymax, { dx: 8, dy: 12, size: 11.5, color: c.green });
              p.px(cx => {
                cx.strokeStyle = Theme.a(c.ink2, 0.35); cx.lineWidth = 1; cx.beginPath();
                for (let j = 0; j < M.ny; j++) for (let i = 0; i < M.nx; i++) {
                  const k = j * M.nx + i;
                  if (i + 1 < M.nx) { cx.moveTo(p.X(P[k][0]), p.Y(P[k][1])); cx.lineTo(p.X(P[k + 1][0]), p.Y(P[k + 1][1])); }
                  if (j + 1 < M.ny) { cx.moveTo(p.X(P[k][0]), p.Y(P[k][1])); cx.lineTo(p.X(P[k + M.nx][0]), p.Y(P[k + M.nx][1])); }
                }
                cx.stroke();
              });
              dots(p, P, { r: 3, alpha: 0.95, col: i => hue(M.pts[i][0], M.r) });
              p.labelPx('PC1–PC2 散点（颜色：由西到东）', 10, 14, { size: 11.5, color: c.muted });
            },
          });
          const sl = W.slider({ label: '长宽比 $a/b$', min: 1, max: 4, step: 0.1, value: r, color: 'gold', onInput: v => { r = Math.round(v * 10) / 10; upd(); } });
          const seg = W.seg([{ label: '看 PC1', value: 'pc1' }, { label: '看 PC2', value: 'pc2' }], { value: show, onChange: v => { show = v; upd(); } });
          F.controls.append(sl, seg);
          const ro = W.readouts(fig);
          const rK = W.readout('PC2 像什么', { parent: ro, color: 'green' });
          const rL = W.readout('前三个特征值', { parent: ro });
          F.setCaption('约 96 个小人群排成网格，协方差 $e^{-d/L}$（$L$ 是短边的一半）；中心化后取前两个特征向量。');
          function upd() {
            const M = model(r);
            rK.set(M.kind === 'ns' ? '南北方向的梯度' : M.kind === 'u' ? '东西方向的"U"形' : '两个方向一样伸展');
            rL.set(M.lam.map(v => v.toFixed(1)).join(' · '));
            ph.request(); ps.request();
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
            '终章试炼：十道题，把这一卷从头走一遍——从内积、投影、最小二乘，到谱定理、奇异值分解，再到主成分与普氏对齐。',
            '**规则**：你有 **三颗心**，答错一题失去一颗；心耗尽，试炼失败，可以重来。答完第五题后有一次**补给**。最终剩下几颗心，就得几颗星。',
            '答完之后，就去亲手把那张大表变成地图。',
          ]);
          const log = el('div');
          text.appendChild(log);

          const QS = [
            { q: '$\\vec a=(1,2,2)$，$\\vec b=(2,0,1)$。夹角的余弦 $\\cos\\theta=$？', o: ['$\\dfrac{4}{3\\sqrt5}$', '$\\dfrac49$', '$\\dfrac45$', '$\\dfrac23$'], a: 0, e: '$\\vec a\\cdot\\vec b=2+0+2=4$，$|\\vec a|=3$，$|\\vec b|=\\sqrt5$，所以 $\\cos\\theta=\\frac{4}{3\\sqrt5}\\approx0.60$（第一章）。' },
            { q: '把 $\\vec b=(2,3)$ 投影到 $\\vec a=(1,1)$ 所在的直线上，投影 $\\vec p=$？', o: ['$(2.5,\\,2.5)$', '$(2,\\,3)$', '$(5,\\,5)$', '$(2,\\,2)$'], a: 0, e: '$\\vec p=\\frac{\\vec a\\cdot\\vec b}{\\vec a\\cdot\\vec a}\\vec a=\\frac52(1,1)$；误差 $(-0.5,\\,0.5)$ 与 $\\vec a$ 垂直（第二章）。' },
            { q: '三个点 $(0,0)$、$(1,1)$、$(2,1)$ 的最小二乘直线是？', o: ['$y=\\frac16+\\frac12x$', '$y=\\frac12x$', '$y=x$', '$y=\\frac13+\\frac13x$'], a: 0, e: '平均点 $(1,\\frac23)$；斜率 = 协方差 ÷ 方差 $=1\\div2$；直线过平均点，截距 $\\frac23-\\frac12=\\frac16$（第三章）。' },
            { q: '$Q$ 的列是一组单位正交基。$Q^{-1}=$？', o: ['$Q^{\\mathsf T}$', '$Q$', '$-Q$', '$\\frac{1}{\\det Q}\\,Q$'], a: 0, e: '$Q^{\\mathsf T}Q=I$：每一格都是两列的内积，自己和自己是 1，和别人是 0（第四章）。' },
            { q: '一团数据的协方差矩阵是 $\\begin{bmatrix}2&1\\\\1&2\\end{bmatrix}$。最伸展的方向和沿它的方差是？', o: ['$(1,1)/\\sqrt2$，方差 3', '$(1,0)$，方差 2', '$(1,-1)/\\sqrt2$，方差 3', '$(1,1)/\\sqrt2$，方差 4'], a: 0, e: '特征值 3 和 1，特征向量 $(1,1)$ 和 $(1,-1)$ 互相垂直（谱定理）；沿第一特征向量的方差最大，就是 3（第五章）。' },
            { q: '矩阵 $A$ 的奇异值是 3 和 2。单位圆被 $A$ 变成的椭圆，面积是？', o: ['$6\\pi$', '$5\\pi$', '$9\\pi$', '$\\pi$'], a: 0, e: '椭圆的两个半轴就是奇异值 3 和 2，面积 $\\pi\\cdot3\\cdot2$；也等于 $|\\det A|\\,\\pi=\\sigma_1\\sigma_2\\,\\pi$（第六章）。' },
            { q: '一张 $100\\times200$ 的表只留前 5 项（秩 5 近似），要存多少个数？', o: ['1505', '20000', '1000', '500'], a: 0, e: '每一项是一个 $\\sigma$、一列 100 个数、一行 200 个数：$5\\times(100+200+1)=1505$，不到原来的 8%（第七章）。' },
            { q: '做主成分分析之前，为什么要先减去每个位点的平均？', o: ['不减的话，第一个方向几乎只指向"平均的人"', '为了让表里都是整数', '为了让总方差变大', '其实不减也一样'], a: 0, e: '"最伸展"要从云的中心量起；不减平均就从原点量起，最长的方向指向云的中心（本章）。' },
            { q: '标准化后的表 $Z$ 是 426 人 × 600 个位点。第一主成分是哪个矩阵的特征向量？', o: ['$\\frac1nZ^{\\mathsf T}Z$', '$Z$ 本身', '$Z+Z^{\\mathsf T}$', '$Z^{-1}$'], a: 0, e: '$600\\times600$ 的协方差矩阵 $\\frac1nZ^{\\mathsf T}Z$。电脑也可以改用 $426\\times426$ 的 $ZZ^{\\mathsf T}$：两者的非零特征值相同（第六章、本章）。' },
            { q: '普氏分析把主成分散点对到地图上，找的是……', o: ['让每个人到真实位置的距离平方和最小的旋转（必要时翻面）与缩放', '让 PC1 正好指向正北的旋转', '让散点面积最大的旋转', '一个看着顺眼的角度'], a: 0, e: '又是最小二乘；最优转角由内积与叉积算出：$\\tan\\theta^*=\\frac{\\sum\\vec p_i\\times\\vec q_i}{\\sum\\vec p_i\\cdot\\vec q_i}$（本章）。' },
          ];
          const MAXH = 3;
          let qi = 0, hearts = MAXH, hints = 0, boonTaken = false, over = false, rightN = 0, told = false;
          const F = W.figure(fig, { title: '最后一块拼图之前' });
          const hEl = W.hearts(MAXH, hearts);
          const prog = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          F.extra.append(prog);
          const hintInfo = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          const head = el('div', { class: 'pc8-trial-head' }, hEl, hintInfo);
          const areaEl = el('div', { class: 'pc8-trial-body' });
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
            const row = el('div', { class: 'pc8-boon-row' });
            const heal = el('button', { class: 'pc8-boon', type: 'button', html: '<b>' + U.icon('heart') + ' 补给</b>恢复一颗心' + (hearts >= MAXH ? '（你的心是满的）' : '。') });
            const lens = el('button', { class: 'pc8-boon', type: 'button', html: '<b>' + U.icon('hint') + ' 一面透镜</b>获得一次"排除提示"：在之后任意一题中去掉两个错误选项。' });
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
              el('p', { html: '十道题答对 <b>' + rightN + '</b> 道，剩下 <b>' + hearts + '</b> 颗心。' + (rightN === QS.length ? '十道全对——这一卷你读透了。' : '翻到下一页，去亲手画出地图。') }));
            r.appendChild(W.btn('再挑战一次', start, { small: true, kind: 'quiet', icon: 'refresh' }));
            areaEl.appendChild(r);
            if (!told) {
              told = true;
              const msg = W.callout(null, { kind: 'good', title: '试炼完成', text: '翻到下一页：一张 0、1、2 的大表、一张草稿——让基因画出地图。' });
              if (!ctx.more([msg])) log.appendChild(msg);
            }
          }
          function start() { qi = 0; hearts = MAXH; hints = 0; boonTaken = false; over = false; rightN = 0; load(); }
          start();
        },
      },

      /* ================= 11 尾声：基因画出地图（纸带） ================= */
      {
        id: 'epilogue', kind: 'story', title: '基因画出地图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到序章的那张大表：426 个"欧洲人"、600 个位点，每格是 0、1 或 2。电脑不知道任何人来自哪里。八块拼图已经到齐了七块，只差动手算。',
            '**第一步**，每个位点减去平均、除以标准差（本章）：每一列的方差都是 1，总方差正好等于位点数。',
            '**第二步**，从两个随机方向出发，一遍遍地乘协方差矩阵（卷二的幂迭代）：每乘一次，方向就向"最伸展"的地方转一些。每一轮再做两件小事：把两个方向重新掰成互相垂直的单位向量（第四章，施密特正交化），并在它们张成的平面里找一次主轴（第五章，$2\\times2$ 的谱定理）。',
            '**第三步**，方向不再转动，就是 PC1、PC2。把每个人投影上去（第二章），再用普氏分析转一个角度（卷一的旋转矩阵、本章的最小二乘）。',
            '右边就是这张草稿。按"**下一步**"，一行一行往下算——看每一轮方向转过的角度怎样变小。',
          ]);
          const after = el('div');
          text.appendChild(after);

          const D = eu(), Z = D.Z, n = D.n, m = D.m, P = D.P, pr = D.pr;
          /* ---- 块幂迭代（带平面内的主轴校正），每一轮记下来 ---- */
          const Cv = v => {
            const t = new Float64Array(n);
            for (let i = 0; i < n; i++) { const r = Z[i]; let s = 0; for (let l = 0; l < m; l++) s += r[l] * v[l]; t[i] = s; }
            const u = new Float64Array(m);
            for (let i = 0; i < n; i++) { const r = Z[i], ti = t[i]; for (let l = 0; l < m; l++) u[l] += r[l] * ti; }
            for (let l = 0; l < m; l++) u[l] /= n;
            return u;
          };
          const lin = (a, ca, b, cb) => { const o = new Float64Array(a.length); for (let i = 0; i < a.length; i++) o[i] = ca * a[i] + (b ? cb * b[i] : 0); return o; };
          const projOf = V => Z.map(r => [dotA(r, V[0]), dotA(r, V[1])]);
          const R0 = LA.rng(20081113 % 9973);
          let V = [0, 1].map(() => Float64Array.from({ length: m }, () => LA.gauss(R0)));
          { const a = lin(V[0], 1 / normA(V[0])); let b = lin(V[1], 1, a, -dotA(V[1], a)); b = lin(b, 1 / normA(b)); V = [a, b]; }
          let CV = V.map(Cv);
          const ITS = [{ V, lam: [dotA(V[0], CV[0]), dotA(V[1], CV[1])], proj: projOf(V) }];
          for (let k = 1; k <= 14; k++) {
            const prev = V;
            // 施密特正交化：CV 的两列 → N（同时把 C·N 算出来）
            const a = lin(CV[0], 1 / normA(CV[0]));
            let b = lin(CV[1], 1, a, -dotA(CV[1], a)); b = lin(b, 1 / normA(b));
            const N = [a, b], CN = N.map(Cv);
            // 平面里的 2×2 协方差，转到它的主轴上
            const h11 = dotA(N[0], CN[0]), h12 = dotA(N[0], CN[1]), h22 = dotA(N[1], CN[1]);
            const th = 0.5 * Math.atan2(2 * h12, h11 - h22), c = Math.cos(th), s = Math.sin(th);
            let v1 = lin(N[0], c, N[1], s), v2 = lin(N[0], -s, N[1], c), c1 = lin(CN[0], c, CN[1], s), c2 = lin(CN[0], -s, CN[1], c);
            if (dotA(v1, prev[0]) < 0) { v1 = lin(v1, -1); c1 = lin(c1, -1); }
            if (dotA(v2, prev[1]) < 0) { v2 = lin(v2, -1); c2 = lin(c2, -1); }
            V = [v1, v2]; CV = [c1, c2];
            const turn = [angDeg(v1, prev[0]), angDeg(v2, prev[1])];
            ITS.push({ V, lam: [dotA(v1, c1), dotA(v2, c2)], proj: projOf(V), turn });
            if (turn[0] < 1e-3 && turn[1] < 1e-3) break;
          }
          const LAST = ITS[ITS.length - 1];
          // 后几轮：这一轮转角 ÷ 上一轮转角（几何平均），说明收敛有多快
          const RAT = [];
          for (let k = 3; k < ITS.length; k++) if (ITS[k].turn[0] > 1e-9 && ITS[k - 1].turn[0] > 1e-9) RAT.push(ITS[k].turn[0] / ITS[k - 1].turn[0]);
          const SHRINK = RAT.length ? Math.max(2, Math.round(1 / Math.exp(sum(RAT.map(Math.log)) / RAT.length))) : 10;
          const CHECK = Math.max(angDeg(LAST.V[0], D.W[0]), angDeg(LAST.V[1], D.W[1]));
          const OPS_IT = 2 * 2 * n * m;              // 每一轮：两个方向各乘一次 C（先乘 Z、再乘 Zᵀ）
          const stages = [{ k: 'center' }, { k: 'start' }].concat(ITS.slice(1).map((_, i) => ({ k: 'iter', i: i + 1 })), [{ k: 'check' }, { k: 'pcs' }, { k: 'scatter' }, { k: 'procrustes' }, { k: 'fit' }, { k: 'map' }]);
          let si = 0, ops = 0, told = false;
          const lines = [];

          /* ---- 画布：表 → 散点 → 地图 ---- */
          let IMG = null;
          function heat(kind) {
            IMG = IMG || {};
            if (IMG[kind]) return IMG[kind];
            const cv = document.createElement('canvas'); cv.width = m; cv.height = n;
            const g = cv.getContext('2d'), im = g.createImageData(m, n);
            const hex = s => { const q = /^#([0-9a-f]{6})$/i.exec(s || ''); const v = q ? parseInt(q[1], 16) : 0xe0b85a; return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
            const gold = hex(Theme.c.gold), blue = hex(Theme.c.blue), base = [24, 27, 34];
            for (let i = 0; i < n; i++) for (let l = 0; l < m; l++) {
              let col, k;
              if (kind === 'raw') { k = D.E.G[i][l] / 2; col = gold; }
              else { const z = Z[i][l]; k = U.clamp(Math.abs(z) / 2.2, 0, 1); col = z >= 0 ? gold : blue; }
              const o = 4 * (i * m + l);
              for (let c = 0; c < 3; c++) im.data[o + c] = Math.round(base[c] + (col[c] - base[c]) * k * 0.92);
              im.data[o + 3] = 255;
            }
            g.putImageData(im, 0, 0);
            IMG[kind] = cv;
            return cv;
          }
          const LV = spread(P.scores);
          const F = W.figure(fig, { title: '一张只有乘法和加法的草稿', legend: [['gold', '表 · 数据'], ['blue', '方向'], ['green', '答案']] });
          const disp = el('div', { class: 'calc-disp' }, el('span', { class: 'cd-expr' }), el('span', { class: 'cd-val' }));
          const p = new Plot(F.body, {
            xmin: -LV, xmax: LV, ymin: -LV, ymax: LV, equal: true, height: 230, grid: false, axes: false,
            draw(p) {
              const c = C(), st = stages[si - 1], k = st ? st.k : 'table';
              if (k === 'table' || k === 'center') {
                const img = heat(k === 'table' ? 'raw' : 'z');
                const w = p.W - 36, h = p.H - 40;
                p.px(cx => { cx.imageSmoothingEnabled = true; cx.drawImage(img, 18, 26, w, h); cx.strokeStyle = Theme.a(c.ink2, 0.5); cx.strokeRect(18.5, 26.5, w, h); });
                p.labelPx(k === 'table' ? '426 人（按地区排）× 600 个位点：0 暗、2 亮' : '标准化后：金 = 高于平均，蓝 = 低于平均', 18, 13, { size: 11.5, color: c.muted });
                return;
              }
              if (k === 'procrustes' || k === 'fit' || k === 'map') {
                p.camera(MAPV.xmin, MAPV.xmax, MAPV.ymin, MAPV.ymax);
                drawCoast(p, { alpha: 0.5 });
                if (k !== 'procrustes') errLines(p, D.fit, D.geo, { alpha: 0.18 });
                dots(p, D.fit, { r: 2.3, alpha: 0.92, col: D.colOf });
                if (k === 'map') countryLabels(p, D, D.fit, { size: 10.5 });
                return;
              }
              p.camera(-LV, LV, -LV, LV);
              const it = k === 'start' ? ITS[0] : k === 'iter' ? ITS[st.i] : LAST;
              p.seg(-99, 0, 99, 0, { color: c.blue, width: 1, alpha: 0.5, glow: false });
              p.seg(0, -99, 0, 99, { color: c.green, width: 1, alpha: 0.5, glow: false });
              dots(p, it.proj, { r: 2.3, alpha: 0.9, col: D.colOf });
              p.labelPx(k === 'start' ? '投影到两个随机方向' : k === 'iter' ? '第 ' + st.i + ' 轮的两个方向' : 'PC1、PC2', 12, 14, { size: 11.5, color: c.muted });
            },
          });
          const tape = el('div', { class: 'tape pc8-tape' });
          const keys = mapKeys(false);
          F.body.insertBefore(disp, F.body.firstChild);
          F.body.append(tape, keys);
          const next = W.btn('下一步', () => step(true), { kind: 'accent', small: true, icon: 'step' });
          const all = W.btn('一口气算完', () => { while (si < stages.length) step(false); refresh(true); }, { kind: 'quiet', small: true });
          const again = W.btn('重来', () => reset(), { kind: 'quiet', small: true, icon: 'refresh' });
          F.controls.append(next, all, again);

          const line = (cls, k, t, s) => ({ cls, k, t, s });
          const sub = n0 => String(n0).split('').map(d => '₀₁₂₃₄₅₆₇₈₉'[+d] || d).join('');
          function reset() {
            si = 0; ops = 0; lines.length = 0;
            lines.push(line('tp-x', '', '一张表：' + n + ' 人 × ' + m + ' 个位点，每格 0、1、2（示意数据）', n * m + ' 格'));
            const key = keys.querySelector('[data-k="PC"]');
            if (key) { key.className = 'ck off pc8-wide'; key.title = '基因画出地图：终章会点亮它'; }
            refresh(false);
          }
          function step(anim) {
            if (si >= stages.length) return;
            const st = stages[si++];
            if (st.k === 'center') { ops += 2 * n * m; lines.push(line('pc8-op', 'Z', '每列减去平均、除以标准差', '总方差 = ' + P.total.toFixed(1))); }
            else if (st.k === 'start') lines.push(line('pc8-x', '\\vec v', '两个随机方向（' + m + ' 维）', 'λ = ' + ITS[0].lam.map(v => v.toFixed(2)).join('、')));
            else if (st.k === 'iter') {
              ops += OPS_IT;
              const it = ITS[st.i];
              const tf = a => (a < 1e-4 ? '不到 0.0001' : a.toFixed(a < 0.01 ? 4 : 2));
              lines.push(line('pc8-it', 'k=' + st.i, '×C，正交化，转正：v' + sub(1) + ' 转 ' + tf(it.turn[0]) + '°，v' + sub(2) + ' 转 ' + tf(it.turn[1]) + '°', 'λ₁ = ' + it.lam[0].toFixed(2)));
            } else if (st.k === 'check') lines.push(line('tp-x', '', '核对：与 LA.pca 算出的方向相差 ' + CHECK.toFixed(4) + '°', CHECK < 0.01 ? '一致 ✓' : '略有出入'));
            else if (st.k === 'pcs') lines.push(line('pc8-it', '\\lambda', 'PC1、PC2 的方差 ' + P.values.map(v => v.toFixed(2)).join('、') + '（总方差 ' + P.total.toFixed(0) + '）', pct(P.explained[0]) + ' · ' + pct(P.explained[1])));
            else if (st.k === 'scatter') { ops += 2 * n * m; lines.push(line('pc8-op', '\\cdot', '每个人投影到 v' + sub(1) + '、v' + sub(2) + '：两个内积', n + ' 个点')); }
            else if (st.k === 'procrustes') lines.push(line('pc8-op', 'R', '普氏对齐：' + (pr.refl ? '翻面、' : '') + '转 ' + fx(degN(pr.deg), 1) + '°、每单位 ' + pr.scale.toFixed(0) + ' km', 'R² = ' + pr.R2.toFixed(3)));
            else if (st.k === 'fit') lines.push(line('pc8-op', 'e', '误差：一半的人 ' + Math.round(D.med) + ' km 以内，90% 在 ' + Math.round(D.p90) + ' km 以内', '中位 ' + Math.round(D.med) + ' km'));
            else if (st.k === 'map') lines.push(line('pc8-ans', 'PC', '散点贴上了海岸线：电脑没被告知任何人来自哪里', '欧洲'));
            refresh(anim);
            if (si >= stages.length) finish();
          }
          function refresh(anim) {
            tape.innerHTML = '';
            lines.forEach((L1, i) => {
              const fresh = anim && i === lines.length - 1 ? ' fresh' : '';
              if (L1.cls === 'tp-x') tape.appendChild(el('div', { class: 'tp-line tp-x' + fresh, html: '<span>' + U.esc(L1.t) + '</span><span>' + U.esc(L1.s) + '</span>' }));
              else tape.appendChild(el('div', { class: 'tp-line ' + L1.cls + fresh },
                el('span', { class: 'tp-k', html: L1.k ? U.tex(L1.k) : '' }),
                el('span', { class: 'tp-t', text: L1.t, title: L1.t }),
                el('span', { class: 'tp-s', text: L1.s })));
            });
            tape.scrollTop = tape.scrollHeight;
            const [ex, val] = disp.children, done = si >= stages.length, st = stages[si - 1];
            if (done) { ex.textContent = (ITS.length - 1) + ' 轮 · 约 ' + Math.round(ops / 1e4) + ' 万次乘加'; val.textContent = 'R² = ' + pr.R2.toFixed(3); }
            else if (si === 0) { ex.textContent = '还没开始'; val.textContent = n + ' × ' + m; }
            else {
              ex.textContent = '第 ' + si + ' / ' + stages.length + ' 步 · 约 ' + Math.round(ops / 1e4) + ' 万次乘加';
              val.textContent = st.k === 'iter' ? 'λ₁ = ' + ITS[st.i].lam[0].toFixed(2) : st.k === 'start' ? 'λ₁ = ' + ITS[0].lam[0].toFixed(2) : st.k === 'center' ? '方差 1 × ' + m : st.k === 'pcs' ? pct(P.explained[0] + P.explained[1]) : st.k === 'procrustes' ? fx(degN(pr.deg), 1) + '°' : st.k === 'fit' ? Math.round(D.med) + ' km' : st.k === 'check' ? '✓' : n + ' 点';
            }
            next.disabled = done; all.disabled = done;
            p.request();
          }
          function finish() {
            const key = keys.querySelector('[data-k="PC"]');
            if (key) { key.className = 'ck lit pc8-wide pc8-fresh'; key.title = '基因画出地图'; }
            ctx.award('c8-map');
            if (told) return;
            told = true;
            const tmp = el('div');
            tmp.appendChild(W.callout(null, {
              kind: 'good', title: '终极问题 · 已解答',
              text: `两个方向转了 ${ITS.length - 1} 轮就停住了（到后来，每一轮转过的角度只有上一轮的约 1/${SHRINK}）。PC1、PC2 解释 ${pct(P.explained[0])}、${pct(P.explained[1])} 的方差；${pr.refl ? '翻面、' : ''}转 ${fx(degN(pr.deg), 1)}° 之后 $R^2=${pr.R2.toFixed(3)}$：一半的人落在离真实位置 ${Math.round(D.med)} 千米以内，90% 在 ${Math.round(D.p90)} 千米以内。电脑没被告知任何人来自哪里，却画出了欧洲。`,
            }));
            U.paras(tmp, [
              '这是示意数据。真实的论文用了 1387 个人、约 19.7 万个位点：旋转约 16° 就和地图对上，一半的人定位在离其报告来源地 310 千米以内、90% 在 700 千米以内。**PC 地图**键亮了。',
              '为什么能行？基因频率随距离平缓变化，离得近的人更像；于是数据里最伸展的两个方向，恰好是地理上的两个方向。',
            ]);
            L.h(tmp, '全卷手记');
            [
              '**内积**：$\\vec a\\cdot\\vec b=|\\vec a||\\vec b|\\cos\\theta$，用一个数说清"有多像"；两个人的基因有多像，就是中心化后的内积。',
              '**投影**：$\\vec p=\\frac{\\vec a\\cdot\\vec b}{\\vec a\\cdot\\vec a}\\vec a$；误差与子空间垂直，投影就是最近的点。',
              '**最小二乘**：方程比未知数多时，把 $\\vec b$ 投影到列空间：$A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$。',
              '**正交基**：互相垂直的单位向量做坐标轴，坐标就是内积；施密特正交化一个个减去投影，$A=QR$。',
              '**谱定理**：协方差矩阵对称，主轴互相垂直，特征值就是沿主轴的方差。',
              '**奇异值分解**：$A=U\\Sigma V^{\\mathsf T}$——旋转、拉伸、再旋转；第一个奇异方向是最伸展的方向。',
              '**低秩近似**：只留前几项 $\\sum_{i\\le k}\\sigma_i\\vec u_i\\vec v_i^{\\mathsf T}$，是最好的秩 $k$ 近似。',
              '**主成分分析**：中心化 → 协方差矩阵的特征向量 → 投影 → 普氏旋转：基因画出了欧洲地图。',
            ].forEach(t => tmp.appendChild(el('ul', { class: 'note-1' }, el('li', { html: U.md(t) }))));
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
          }
          reset();
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：基因画出地图',
        render(body, ctx) {
          const D = eu();
          Book.milestone(body, ctx, {
            text: [
              '只给电脑一张 0、1、2 的大表，不告诉它任何人来自哪里。中心化，求协方差矩阵最伸展的两个方向，把每个人投影上去——散点自己排成了欧洲的形状；再用普氏分析转一个角度，它就和地图对上。',
              `示意数据上，PC1、PC2 解释 ${pct(D.P.explained[0])}、${pct(D.P.explained[1])} 的方差，对齐后 $R^2=${D.pr.R2.toFixed(3)}$。真实的论文：1387 人、约 19.7 万个位点，旋转约 16°，一半的人定位在 310 千米以内。`,
              '终极问题有了答案。八块拼图全部到齐，**PC 地图**键亮了。',
              '三卷合起来是一句话：矩阵把空间变形（卷一）；有些方向在变形里保持不变（卷二）；在所有可能里，总能找到离得最近的那一个（卷三）。',
            ],
            extra(t) { t.appendChild(el('div', { class: 'fig calc-mini' }, mapKeys(true))); },
            notes: [
              '**中心化与标准化**：每个位点减去平均、除以标准差；不减平均，第一个方向只会指向"平均的人"。',
              '**主成分**：$\\tfrac1nZ^{\\mathsf T}Z$ 的前两个特征向量是最伸展的两个方向，投影上去每人得到两个数；电脑改用较小的 $ZZ^{\\mathsf T}$ 和幂迭代来算。',
              '**普氏分析**：旋转（必要时翻面）、缩放，使误差平方和最小；$\\tan\\theta^*=\\sum\\vec p_i\\times\\vec q_i\\,/\\sum\\vec p_i\\cdot\\vec q_i$。',
              '**应用**：EIGENSTRAT 用主成分校正关联研究里的假相关；古 DNA 投影到今天的主成分图上；鸢尾花的 4 个测量值，两维就把三个品种排开。',
              '**小心解读**：隔离—距离本身就会在主成分图上画出梯度和马蹄形；花纹不一定是迁徙。',
            ],
            next: '附卷《空间》：一个 $3\\times3$ 的数阵，每行、每列、两条对角线的和都相同——这样的"幻方"一共有多少种？把所有幻方放在一起，它们组成一个"空间"：在那里，向量不再只是箭头和数组。',
          });
        },
      },
    ],
  });
})();
