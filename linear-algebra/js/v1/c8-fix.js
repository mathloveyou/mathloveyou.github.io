/* =========================================================
   《纵横》卷一 · 第八章 你在这里（终章：三边测量与定位）
   ---------------------------------------------------------
   幕表：
    1 sputnik    · story            · 从斯普特尼克到 GPS
    2 circles2   · lesson           · 两个圆相减                  → 卡 a8-tri
    3 spheres    · lesson           · 球面相减变成平面
    4 twopoints  · puzzle           · 三个球面，两个交点
    5 clock      · lesson           · 钟差是第四个未知数          → 卡 a8-clock
      film       · film             · 长镜头：你在这里（js/v1/films/f8-fix.js，插在 clock 之后）
    6 quake2     · world · 地震学   · 震中在哪
    7 relativity · world · 物理学   · 相对论在你口袋里
    8 godwit     · world · 生态学   · 一只鸟的不停歇飞行
    9 iterate    · deep             · 从地心出发，一步步逼近
   10 trial      · boss（3 星）     · 终章试炼
   11 epilogue   · story            · 你在这里                    → 卡 a8-fix；点亮 ◎"定位"键
   12 milestone  · reward           · 里程碑：你在这里
   终极问题：5 颗卫星（LA.GPS，示意数据）→ 第 2–5 个方程减去第 1 个 → 4×4 线性方程组 → 高斯消元
             → (x, y, z, b) → 39.9042°N，116.4074°E，钟差 0.6 ms。纸带上的数字全部由 LA.GPS 与 LA.elim 实时算出。
   规格见 zongheng/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   长镜头要用的几个三维小工具（球面"展平"成平面的动画等）挂在 window.Z1Fix 上。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const G = LA.GPS;
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const NUMC = ['①', '②', '③', '④', '⑤', '⑥'];
  const SUBD = '₀₁₂₃₄₅₆₇₈₉';
  const sub = n => String(n).split('').map(d => SUBD[+d] || d).join('');
  /** TeX 里用的数字（去掉多余的 0） */
  const tn = (v, d = 2) => LA.fmt(v, d).replace('−', '-');
  /** 定宽小数（保留末尾的 0，用真正的减号） */
  const fx = (v, d) => (v < 0 && Math.abs(v) >= 0.5 * Math.pow(10, -d) ? '−' : '') + Math.abs(v).toFixed(d);
  const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  if (!document.getElementById('css-z1-fix')) {
    document.head.appendChild(el('style', {
      id: 'css-z1-fix', text: `
.fix-eq { padding: 8px 16px 2px; font-size: 14.5px; color: var(--ink-2); overflow-x: auto; overflow-y: hidden; display: grid; gap: 4px; }
.fix-eq .katex { font-size: 1em; }
.fix-eq > div { white-space: nowrap; min-height: 1.6em; }
.fix-eq .fix-eq-l { display: inline-block; min-width: 5.8em; font: 500 11.5px/1 var(--sans); color: var(--muted); letter-spacing: .04em; }
.calc-keys.fix-keys { grid-template-columns: repeat(13, minmax(0, 1fr)); gap: 5px; }
.fix-keys .ck { font-size: 13px; }
.fix-keys .ck.fix-wide { grid-column: span 2; letter-spacing: .04em; font-family: var(--sans); }
.fix-keys .ck.fix-fresh { animation: fix-lit 1.8s var(--ease) both; }
@keyframes fix-lit {
  0% { transform: scale(1); }
  28% { transform: scale(1.18); box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 30%, transparent), 0 0 42px color-mix(in srgb, var(--accent) 90%, transparent); }
  100% { transform: none; }
}
@media (max-width: 560px) { .calc-keys.fix-keys { grid-template-columns: repeat(7, minmax(0, 1fr)); } }
.fix-mat { padding: 10px 14px 0; font-size: 12.5px; color: var(--ink-2); overflow-x: auto; overflow-y: hidden; min-height: 96px; display: flex; align-items: center; justify-content: center; }
.fix-mat .katex { font-size: 1em; }
.fix-mat .fix-mat-ph { font: 500 12px/1.6 var(--sans); color: var(--muted); text-align: center; }
.tape.fix-tape { max-height: 188px; }
.fix-tape .tp-line:not(.tp-x) { grid-template-columns: 46px minmax(0, 1fr) auto; }
.fix-tape .tp-line.tp-x span:first-child { min-width: 0; }
.fix-tape .tp-t { color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; }
.fix-tape .tp-s { color: var(--violet); }
.fix-tape .tp-line.fix-u .tp-s { color: var(--gold); }
.fix-tape .tp-line.fix-u .tp-k { color: var(--gold); }
.fix-tape .tp-line.fix-op .tp-k { color: var(--ink-2); }
.fix-tape .tp-line.fix-op .tp-s { color: var(--muted); }
.fix-tape .tp-line.fix-ans .tp-s { color: var(--green); font-weight: 600; }
.fix-tape .tp-line.fix-ans .tp-k { color: var(--green); }
.fix-trial-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 18px 0; }
.fix-trial-body { padding: 14px 18px 18px; }
.fix-boon-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
.fix-boon { text-align: left; padding: 16px; border: 1px solid var(--rule); border-radius: 12px; background: var(--panel); cursor: pointer; font: inherit; color: var(--ink-2); transition: border-color .15s, transform .08s; }
.fix-boon:hover:not(:disabled) { border-color: var(--gold); }
.fix-boon:active:not(:disabled) { transform: translateY(1px); }
.fix-boon:disabled { opacity: .45; cursor: not-allowed; }
.fix-boon b { display: block; font: 700 16px/1.5 var(--serif); color: var(--ink); margin-bottom: 4px; }
.fix-boon svg.ic { width: 15px; height: 15px; vertical-align: -2px; }
@media (max-width: 640px) {
  .fix-boon-row { grid-template-columns: 1fr; }
  .tape.fix-tape { margin: 8px 8px 0; font-size: 11px; }
  .fix-tape .tp-line { gap: 6px; padding: 3px 6px; }
  .fix-tape .tp-line:not(.tp-x) { grid-template-columns: 34px minmax(0, 1fr) auto; }
  .fix-eq { font-size: 13px; padding: 6px 10px 0; }
}
`,
    }));
  }

  /* =========================================================
     三维小工具（章节与长镜头共用）
     ========================================================= */
  const unit = v => LA.scale(v, 1 / (LA.norm(v) || 1));
  /** 与 n（单位向量）垂直的两个单位向量 */
  function frame3(n) {
    const a = Math.abs(n[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
    const e1 = unit(LA.cross(n, a));
    return [e1, LA.cross(n, e1)];
  }
  /** 圆周上的点：圆心 c，两条正交的单位向量 e1、e2，半径 r，角度 a */
  const onCircle = (c, e1, e2, r, a) => { const x = Math.cos(a) * r, y = Math.sin(a) * r; return [c[0] + x * e1[0] + y * e2[0], c[1] + x * e1[1] + y * e2[1], c[2] + x * e1[2] + y * e2[2]]; };
  function ringPts(c, n, r, N = 72) {
    const [e1, e2] = frame3(unit(n)), pts = [];
    for (let k = 0; k <= N; k++) pts.push(onCircle(c, e1, e2, r, k / N * TAU));
    return pts;
  }
  /** 三维空间里的圆（圆心 c、法向 n、半径 r） */
  function circle3(p, cam, c, n, r, o = {}) { LA.line3(p, cam, ringPts(c, n, r, o.n || 72), o); }
  /** 球面：正交投影下是一个圆（轮廓 + 极淡的填充） */
  function sphere3(p, cam, c, r, o = {}) {
    const [px, py] = cam.P(c[0], c[1], c[2]), R = r * cam.o.scale, ctx = p.ctx;
    if (!(R > 0.5) || R > 1e6) return;
    const col = o.color || C().violet;
    ctx.beginPath(); ctx.arc(px, py, R, 0, TAU);
    if (o.fillAlpha !== 0) { ctx.globalAlpha = (o.fillAlpha != null ? o.fillAlpha : 0.05) * p.ga; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1; }
    p._stroke({ color: col, width: o.width || 1.5, alpha: o.alpha != null ? o.alpha : 0.75, glow: o.glow === true }, col, 1.5);
  }
  /** 一块圆形的平面（圆心 c、法向 n、半径 r），带两圈细线 */
  function disk3(p, cam, c, n, r, o = {}) {
    const col = o.color || C().blue, al = o.alpha != null ? o.alpha : 0.7;
    LA.poly3(p, cam, ringPts(c, n, r, 64), { fill: col, fillAlpha: o.fillAlpha != null ? o.fillAlpha : 0.09, color: col, width: o.width || 1.2, alpha: al, glow: false });
    (o.rings || [0.5]).forEach(f => circle3(p, cam, c, n, r * f, { color: col, width: 0.8, alpha: al * 0.4, glow: false, n: 48 }));
  }
  /** 平面 n·x = d 上离 near 最近的点 */
  const planeFoot = (n, d, near) => LA.sub(near, LA.scale(n, (LA.dot(n, near) - d) / LA.dot(n, n)));
  /** 朝向观者的方向 w → 相机的 yaw / pitch（LA.cam 的约定） */
  function viewFrom(w) { w = unit(w); return { yaw: Math.atan2(-w[0], -w[1]), pitch: Math.asin(U.clamp(w[2], -1, 1)) }; }
  /** 地球：一块深色的圆盘挡住背后的东西，再画经纬线 */
  function earth(p, cam, R, o = {}) {
    const [ox, oy] = cam.P(0, 0, 0), r = R * cam.o.scale, ctx = p.ctx;
    ctx.beginPath(); ctx.arc(ox, oy, r, 0, TAU);
    const g = ctx.createRadialGradient(ox - r * 0.3, oy - r * 0.35, 0, ox, oy, r);
    g.addColorStop(0, Theme.a(C().blue, 0.2)); g.addColorStop(1, Theme.a(C().panel, 0.92));
    ctx.globalAlpha = p.ga * (o.alpha != null ? o.alpha : 1); ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1;
    LA.globe(p, cam, R, { lat: o.lat || 6, lon: o.lon || 12, alpha: o.lines != null ? o.lines : 0.3 });
  }
  /** 以地心为球心、半径 R 的一层"壳"（虚线轮廓）：GPS 卫星的轨道高度 */
  function shell(p, cam, R, o = {}) {
    const [ox, oy] = cam.P(0, 0, 0), ctx = p.ctx;
    ctx.beginPath(); ctx.arc(ox, oy, R * cam.o.scale, 0, TAU);
    p._stroke({ color: o.color || C().ink2, width: o.width || 1, alpha: o.alpha != null ? o.alpha : 0.2, dash: [3, 5], glow: false });
  }
  /** 两种颜色之间插值（#rrggbb） */
  function mixCol(a, b, k) {
    const h = s => { const m = /^#([0-9a-f]{6})$/i.exec(s || ''); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const A = h(a), B = h(b);
    if (!A || !B) return k < 0.5 ? a : b;
    return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')';
  }
  /**
   * 球面 i 与球面 1 的"铅笔"：方程 i 减去 t 份方程 1，S_i − t·S_1 = 0。
   * 平方项的系数是 1 − t：t 从 0 到 1，球面越鼓越大，始终穿过两球面的交线圆，最后展平成平面。
   */
  function pencilGeom(c1, r1, ci, ri) {
    const dv = LA.sub(ci, c1), D = LA.norm(dv), n = LA.scale(dv, 1 / D);
    const zo = (D * D + r1 * r1 - ri * ri) / (2 * D), a2 = r1 * r1 - zo * zo;
    if (!(a2 > 0)) return null;
    const a = Math.sqrt(a2);
    const [e1, e2] = frame3(n);
    return { c1, ci, r1, ri, n, e1, e2, D, zo, a, o: LA.add(c1, LA.scale(n, zo)), outer0: ri * Math.atan2(a, zo - D) };
  }
  const pencilPt = (g, z, rho, psi) => { const c = Math.cos(psi) * rho, s = Math.sin(psi) * rho; return [0, 1, 2].map(k => g.c1[k] + z * g.n[k] + c * g.e1[k] + s * g.e2[k]); };
  /**
   * 画出铅笔里的一员（经线 + 几圈纬线）。o: { color, alpha, width, extent（展平后圆周外再画多宽）, meridians, silhouette }
   * 返回 { center, R }（球心与半径；平面时 R = Infinity）
   */
  function pencil3(p, cam, g, t, o = {}) {
    const E = o.extent != null ? o.extent : g.a * 0.5, NM = o.meridians || 14, NS = 34;
    const col = o.color || C().violet, al = o.alpha != null ? o.alpha : 0.5;
    let curve, rings, info;
    if (t > 0.9995) {
      const Rm = g.a + E;
      curve = u => [g.zo, u * Rm];
      rings = [g.a * 0.35, g.a * 0.7, g.a + E * 0.5, g.a + E].map(r => [g.zo, r]);
      info = { center: null, R: Infinity };
    } else {
      const zC = g.D / (1 - t), R = Math.hypot(g.a, zC - g.zo);
      const al0 = Math.atan2(g.a, g.zo - zC);
      const Lout = Math.min(R * al0, E + Math.max(0, g.outer0 - E) * (1 - t));
      const aMin = al0 - Lout / R;
      const at = a => [zC + R * Math.cos(a), R * Math.sin(a)];
      curve = u => at(Math.PI + (aMin - Math.PI) * u);
      rings = [al0 + 0.65 * (Math.PI - al0), al0 + 0.3 * (Math.PI - al0), al0 - 0.5 * Lout / R, aMin].map(at);
      info = { center: LA.add(g.c1, LA.scale(g.n, zC)), R };
      const sil = o.silhouette != null ? o.silhouette : 1 - U.smooth(t / 0.35);
      if (sil > 0.01) sphere3(p, cam, info.center, R, { color: col, alpha: al * 1.3 * sil, fillAlpha: 0.05 * sil, width: 1.3 });
    }
    const st = { color: col, width: o.width || 0.9, alpha: al, glow: false };
    for (let k = 0; k < NM; k++) {
      const psi = k / NM * TAU, pts = [];
      for (let j = 0; j <= NS; j++) { const [z, rho] = curve(j / NS); pts.push(pencilPt(g, z, rho, psi)); }
      LA.line3(p, cam, pts, st);
    }
    rings.forEach(([z, rho]) => {
      if (rho < 1e-6) return;
      const pts = [];
      for (let k = 0; k <= 64; k++) pts.push(pencilPt(g, z, rho, k / 64 * TAU));
      LA.line3(p, cam, pts, st);
    });
    if (t > 0.9995) LA.poly3(p, cam, Array.from({ length: 64 }, (_, k) => pencilPt(g, g.zo, g.a + E, k / 64 * TAU)), { fill: col, fillAlpha: (o.fillAlpha != null ? o.fillAlpha : 0.08) });
    return info;
  }
  window.Z1Fix = { frame3, ringPts, circle3, sphere3, disk3, planeFoot, viewFrom, earth, shell, mixCol, pencilGeom, pencil3, unit };

  /* ---------- 二维：圆与直线 ---------- */
  /** 方程 i 减去 t 份方程 1（圆）：返回 { line } 或 { C, R } */
  function pencil2(c1, r1, ci, ri, t) {
    const k = 1 - t;
    if (k < 1e-3) return { line: true };
    const Cc = [(ci[0] - t * c1[0]) / k, (ci[1] - t * c1[1]) / k];
    const cst = (ci[0] * ci[0] + ci[1] * ci[1] - ri * ri) - t * (c1[0] * c1[0] + c1[1] * c1[1] - r1 * r1);
    return { C: Cc, R: Math.sqrt(Math.max(0, Cc[0] * Cc[0] + Cc[1] * Cc[1] - cst / k)) };
  }
  /** 直线 n·x = d，贯穿视窗 */
  function line2(p, n, d, o = {}) {
    const nn = n[0] * n[0] + n[1] * n[1];
    if (!(nn > 1e-12)) return;
    const x0 = [n[0] * d / nn, n[1] * d / nn], L = Math.sqrt(nn), dir = [-n[1] / L, n[0] / L], S = 400;
    p.seg(x0[0] - S * dir[0], x0[1] - S * dir[1], x0[0] + S * dir[0], x0[1] + S * dir[1], o);
  }
  /** 两个"相减后的方程"：第 i 个减第 1 个，2(s_i − s_1)·x = |s_i|² − |s_1|² − r_i² + r_1²（与 LA.GPS.linear 同一个写法） */
  function radical(s1, r1, si, ri) {
    return { n: LA.scale(LA.sub(si, s1), 2), d: LA.dot(si, si) - LA.dot(s1, s1) - ri * ri + r1 * r1 };
  }
  /** 一次方程的 TeX：系数按列上色（x 绿、y 朱、z 蓝、b 金），右边紫 */
  function texLin(coefs, rhs, d = 2, vars = ['x', 'y', 'z', 'b']) {
    const cols = ['\\ci', '\\cj', '\\ck', '\\cx'];
    let s = '';
    coefs.forEach((v, k) => {
      if (Math.abs(v) < 0.5 * Math.pow(10, -d)) return;
      const neg = v < 0;
      s += (s ? (neg ? '-' : '+') : (neg ? '-' : '')) + cols[k] + '{' + tn(Math.abs(v), d) + '}\\,\\cx{' + vars[k] + '}';
    });
    return (s || '0') + '=\\cb{' + tn(rhs, d) + '}';
  }

  /* ---------- 终章数据（全部由 LA.GPS 实时算出） ---------- */
  const SOL = G.solve();
  const SOL_LL = LA.latlon(SOL.slice(0, 3));
  const fmtLL = ll => Math.abs(ll.lat).toFixed(4) + '°' + (ll.lat >= 0 ? 'N' : 'S') + '，' + Math.abs(ll.lon).toFixed(4) + '°' + (ll.lon >= 0 ? 'E' : 'W');
  const DT_MS = SOL[3] / G.C * 1e6;            // b（千公里）÷ c（km/s）→ 毫秒

  /* ---------- 公式卡 ---------- */
  Book.card({
    id: 'a8-tri', chapter: 'fix', name: '相减：二次变一次',
    formula: '2(\\vec s_2-\\vec s_1)\\cdot\\cx{\\vec x}=|\\vec s_2|^2-|\\vec s_1|^2-\\cb{r_2^2}+\\cb{r_1^2}',
    desc: '两个圆（球面）的方程 $|\\vec x-\\vec s_i|^2=r_i^2$ 相减，平方项 $|\\vec x|^2$ 消掉，剩下一条直线（一张平面）；它穿过两者的交点。',
  });
  Book.card({
    id: 'a8-clock', chapter: 'fix', name: '伪距与钟差',
    formula: '\\cb{\\rho_i}=|\\vec s_i-\\cx{\\vec x}|+\\cx{b},\\quad \\cx{b}=c\\,\\delta t',
    desc: '手机的钟差让每个距离都多出同一段 $b$。把 $b$ 当作第四个未知数：平方后两两相减，它也只以一次方出现。5 颗卫星 → 4 个方程、4 个未知数。',
  });
  Book.card({
    id: 'a8-fix', chapter: 'fix', name: '你在这里',
    formula: '(\\cx{x},\\cx{y},\\cx{z},\\cx{b})\\;\\Rightarrow\\;' + SOL_LL.lat.toFixed(4) + '^\\circ\\mathrm N,\\ ' + SOL_LL.lon.toFixed(4) + '^\\circ\\mathrm E',
    desc: '5 颗卫星、4 个相减后的方程、一次高斯消元：解出位置和钟差 $b\\approx' + (SOL[3] * 1000).toFixed(0) + '$ km（' + DT_MS.toFixed(1) + ' ms），再换算成经纬度——北京。终极问题的答案。',
  });

  /** 进度面板上的八个键：+ − × ÷ 之外，前七章各点亮一个，◎"定位"留给终章 */
  function fixKeys(litFix) {
    const keys = el('div', { class: 'calc-keys fix-keys' });
    ['+', '−', '×', '÷'].forEach(k => keys.appendChild(el('span', { class: 'ck on', text: k })));
    const vol = Book.volById('v1');
    const quest = (vol && vol.quest) || [];
    quest.forEach(q => {
      const isFix = q.ch === 'fix';
      const on = isFix ? !!litFix : true;
      keys.appendChild(el('span', {
        class: 'ck ' + (on ? 'lit' : 'off') + (isFix ? ' fix-wide' : ''), text: isFix ? q.key + ' 定位' : q.key,
        dataset: { k: q.key }, title: q.title + (isFix && !on ? '：终章会点亮它' : ''),
      }));
    });
    return keys;
  }

  Book.chapter({
    id: 'fix',
    title: '你在这里',
    subtitle: '终章：三边测量与定位',
    blurb: '球面相减变成平面，钟差是第四个未知数：终极问题的答案。',
    question: '每颗卫星只给出一个距离，而距离的方程是二次的。**怎样把它变成一个线性方程组，一口气解出你的位置？**',
    outro: '四个球面两两相减，变成平面；手机时钟的误差当作第四个未知数。一个 $4\\times4$ 的方程组，一次消元，你就在地图上了。',
    scenes: [
      /* ================= 1 叙事：从斯普特尼克到 GPS ================= */
      {
        id: 'sputnik', kind: 'story', title: '从斯普特尼克到 GPS',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1957 年 10 月 4 日，苏联发射了斯普特尼克 1 号——第一颗人造卫星。它绕着地球转，一路发出"哔——哔——"的无线电信号。',
            '美国约翰斯·霍普金斯大学应用物理实验室的吉尔（William Guier）和魏芬巴赫（George Weiffenbach）守在接收机旁。卫星飞来时，信号的频率略高；飞走时，略低——这是**多普勒频移**，和救护车驶过时警笛声的变化是一回事。',
            '频率怎样随时间变化，取决于卫星飞得多快、离你多近。他们就从这样一条频率曲线，推算出了卫星的轨道。',
            '右边是示意（信号 20 MHz，卫星高 500 km、每秒 7.8 km，直线飞过）：上图俯视，中图是频移随时间的变化。拖动金色的接收者，离轨迹近一些、远一些——离得越近，频率在"最近的那一刻"变得越陡。',
            '**反过来想**：如果卫星的位置已经知道，同一条曲线就能告诉**地面上的接收者**它在哪里。美国海军的"子午仪"导航系统（1964 年投入使用）就是这样来的。',
            '1973 年，美国国防部开始规划 GPS；1978 年发射第一颗卫星，1995 年全面运行。2000 年 5 月，美国取消了故意降低民用精度的"选择可用性"。中国的北斗在 2020 年完成全球组网。（拖动右下时间轴上的金点。）',
            '今天的接收机不再数频率，而是直接量**距离**：每颗卫星都在广播"我在哪里、现在几点"。这一章，我们只用前七章的工具，把这些距离变成你在地图上的位置。',
          ]);

          /* ----- 图 1：多普勒 ----- */
          const H = 500, V = 7.8, F0 = 20e6, CK = 299792.458, TMAX = 330;   // 示意：高 500 km、7.8 km/s、20 MHz
          let rx = 260, ry = 420, ts = -TMAX, playing = true;
          const rng = t => Math.hypot(V * t - rx, ry, H);
          const shift = t => -F0 / CK * V * (V * t - rx) / rng(t);
          const F = W.figure(fig, { title: '听出卫星在哪里（示意）', legend: [['gold', '接收者'], ['violet', '到卫星的距离'], ['blue', '频移']] });
          const map = new Plot(F.body, {
            xmin: -2700, xmax: 2700, ymin: -1250, ymax: 1250, equal: true, height: 168, axes: false, grid: true, xstep: 500, ystep: 500, minor: false,
            draw(p) {
              const c = C();
              p.seg(-4000, 0, 4000, 0, { color: c.ink2, width: 1.3, dash: [7, 5], alpha: 0.8, glow: false });
              p.label('卫星的地面轨迹', -2600, 0, { dy: -11, size: 11.5, color: c.muted });
              const sx = V * ts;
              p.seg(rx, ry, rx, 0, { color: c.muted, width: 1, dash: [3, 4], glow: false });
              p.dot(rx, 0, { r: 2.6, color: c.muted, ring: 0, glow: false });
              p.seg(sx, 0, rx, ry, { color: c.violet, width: 2 });
              p.dot(sx, 0, { r: 6, color: c.ink });
              p.label('卫星（高 500 km）', sx, 0, { dy: 15, align: 'center', size: 11.5, color: c.ink2, bg: true });
              const yb = p.v.ymin + (p.v.ymax - p.v.ymin) * 0.12;
              p.label('1000 km', 2600, yb, { dy: -9, align: 'right', size: 11, color: c.muted });
              p.seg(1600, yb, 2600, yb, { color: c.muted, width: 1.2, glow: false });
            },
          });
          map.handle({ get: () => [rx, ry], set: (x, y) => { const ym = map.v.ymax * 0.82; rx = U.clamp(x, -1800, 1800); ry = U.clamp(y, -ym, ym); if (Math.abs(ry) < 40) ry = ry < 0 ? -40 : 40; }, color: 'gold' });
          const fq = new Plot(F.body, {
            xmin: -TMAX, xmax: TMAX, ymin: -620, ymax: 620, height: 132, xlabel: 't', ylabel: 'Δf', xstep: 100, ystep: 250,
            draw(p) {
              const c = C(), t0 = rx / V, d = Math.hypot(ry, H), slope = -F0 * V * V / (CK * d);
              p.fn(shift, { color: c.blue, width: 2.4 });
              p.seg(t0, -600, t0, 600, { color: c.gold, width: 1.2, dash: [4, 4], glow: false });
              p.label('最近', t0, 560, { dx: 6, size: 11.5, color: c.gold });
              const h = Math.min(60, 420 / Math.abs(slope));      // 过零处的切线：y = slope·(t − t0)
              p.seg(t0 - h, -slope * h, t0 + h, slope * h, { color: c.ink2, width: 1.4, dash: [5, 3], glow: false });
              p.dot(ts, shift(ts), { r: 4.5, color: c.ink });
            },
          });
          const play = W.playBtn(on => { playing = on; }, { small: true, playing: true, label: '飞过' });
          F.controls.append(play);
          const ro = W.readouts(fig);
          const rF = W.readout('此刻的频移', { parent: ro, color: 'blue' });
          const rD = W.readout('离轨迹最近时的距离', { parent: ro, color: 'violet' });
          const rS = W.readout('过零处的斜率', { parent: ro });
          U.loop(dt => {
            if (playing) { ts += dt * 36; if (ts > TMAX) ts = -TMAX; }
            const d = Math.hypot(ry, H);
            rF.set((shift(ts) >= 0 ? '+' : '−') + Math.abs(shift(ts)).toFixed(0) + ' Hz');
            rD.set(d.toFixed(0) + ' km');
            rS.set('−' + (F0 * V * V / (CK * d)).toFixed(2) + ' Hz/s');
            map.request(); fq.request();
          });

          /* ----- 图 2：时间轴 ----- */
          const EV = [
            [1957.76, '1957', '斯普特尼克 1 号', '**1957 年 10 月** · 苏联发射斯普特尼克 1 号；吉尔和魏芬巴赫由多普勒频移推算出它的轨道。'],
            [1964, '1964', '子午仪', '**1964 年** · 美国海军的"子午仪"导航系统投入使用：反过来，由已知的卫星推算接收者的位置。'],
            [1973, '1973', '规划 GPS', '**1973 年** · 美国国防部开始规划全球定位系统 GPS。'],
            [1978, '1978', '第一颗 GPS 卫星', '**1978 年** · 第一颗 GPS 卫星发射。'],
            [1995, '1995', 'GPS 全面运行', '**1995 年** · GPS 全面运行。'],
            [2000.35, '2000', '取消"选择可用性"', '**2000 年 5 月** · 美国取消故意降低民用精度的"选择可用性"。'],
            [2020, '2020', '北斗全球组网', '**2020 年** · 中国的北斗卫星导航系统完成全球组网。'],
          ];
          let yr = EV[0][0];
          const nearest = () => EV.reduce((b, e) => (Math.abs(e[0] - yr) < Math.abs(b[0] - yr) ? e : b), EV[0]);
          const tl = new Plot(F.body, {
            xmin: 1950, xmax: 2027, ymin: -1.05, ymax: 1.05, height: 104, grid: false, axes: false,
            draw(p) {
              const c = C(), ne = nearest();
              p.seg(1952, 0, 2025, 0, { color: c.axis, width: 1.2, glow: false });
              for (let y = 1960; y <= 2020; y += 10) p.seg(y, -0.06, y, 0.06, { color: c.axis, width: 1, glow: false });
              EV.forEach((e, i) => {
                const on = e === ne, up = i % 2 === 0;
                p.seg(e[0], 0, e[0], up ? 0.32 : -0.32, { color: on ? c.gold : c.muted, width: 1, glow: false });
                p.dot(e[0], 0, { r: on ? 5 : 3.5, color: on ? c.gold : c.ink2, ring: 0, glow: on });
                p.label(e[1], e[0], up ? 0.42 : -0.42, { align: 'center', size: 11, num: true, color: on ? c.gold : c.muted });
                p.label(e[2], e[0], up ? 0.72 : -0.72, { align: 'center', size: 11.5, color: on ? c.ink : c.ink2, bg: on });
              });
            },
          });
          tl.handle({ get: () => [yr, 0], set: x => { yr = U.clamp(x, 1955, 2023); F.setCaption(nearest()[3]); }, color: 'gold' });
          F.setCaption(EV[0][3]);
        },
      },

      /* ================= 2 讲解：两个圆相减 ================= */
      {
        id: 'circles2', kind: 'lesson', title: '两个圆相减',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '每个基站给出一个距离：你在一个圆上，$(x-p_1)^2+(y-q_1)^2=r_1^2$。几个圆联立，是一个**二次**方程组——又是平方、又是开方，还要挑根。有没有办法把它变成第六章那样的**一次**方程组？' });
          U.paras(text, [
            '办法出奇地简单：把两个圆的方程**相减**。每个圆的方程展开后都是这个样子：$$(x-p_i)^2+(y-q_i)^2=\\cm{x^2+y^2}-2p_ix-2q_iy+p_i^2+q_i^2$$',
            '灰色的 $x^2+y^2$ 在每个方程里都一模一样。方程②减去方程①，它一下就没了：',
          ]);
          W.keybox(text, {
            title: '两个圆相减',
            tex: '\\begin{aligned}&2(p_1-p_2)\\,\\cx x+2(q_1-q_2)\\,\\cx y\\\\&\\quad=\\cb{r_2^2}-\\cb{r_1^2}+p_1^2+q_1^2-p_2^2-q_2^2\\end{aligned}',
            note: '只剩 $x$、$y$ 的一次项：这是一条**直线**。两个圆的交点同时满足两个方程，当然也满足它们的差——所以这条直线正好穿过两个交点。',
          });
          U.paras(text, [
            '右边的滑块把"相减"拆成慢动作：从方程②里减去 $t$ 份方程①，平方项的系数是 $1-t$。$t$ 从 $0$ 走到 $1$，圆越鼓越大，却始终穿过那两个交点——最后展平成一条直线。',
            '两个圆一般交于两点，还分不出你在哪一个。第三个基站再给一个圆：③ 减 ①，又是一条直线。两条直线的交点就是你——一个 $2\\times2$ 的线性方程组，第六章的消元一下就解出来。',
            '拖动金色的"你"和三个基站，看两条直线怎样始终交在你身上。',
          ]);

          const ST = [[-4.2, -1.3], [3.8, -1.7], [0.9, 2.6]];
          let me = [0.5, -0.1], t = 0, three = false, awarded = false;
          const R = () => ST.map(s => dist2(s, me));
          const F = W.figure(fig, { title: '相减：圆变成直线', legend: [['gold', '你'], ['violet', '测得的距离'], ['blue', '相减后的方程']] });
          const p = new Plot(F.body, {
            xmin: -6.4, xmax: 6.4, ymin: -5, ymax: 5, equal: true, height: 330, xlabel: 'x', ylabel: 'y',
            draw(p) {
              const c = C(), r = R(), n = three ? 3 : 2;
              for (let i = 0; i < n; i++) p.circle(ST[i][0], ST[i][1], r[i], { color: c.violet, width: 1.8, alpha: i === 0 ? 0.95 : 0.6 });
              const kk = U.smooth(t / 0.12);
              for (let i = 1; i < n; i++) {
                const m = pencil2(ST[0], r[0], ST[i], r[i], t), dash = i === 2 ? [7, 5] : null;
                if (m.line || p.sx(m.R) > 40000) { const L1 = radical(ST[0], r[0], ST[i], r[i]); line2(p, L1.n, L1.d, { color: c.blue, width: 2.2, dash, alpha: kk }); }
                else if (kk > 0.01) p.circle(m.C[0], m.C[1], m.R, { color: c.blue, width: 2.2, dash, alpha: kk });
              }
              // ① 与 ② 的两个交点
              const L1 = radical(ST[0], r[0], ST[1], r[1]);
              const nn = Math.hypot(L1.n[0], L1.n[1]), u = [L1.n[0] / nn, L1.n[1] / nn];
              const h = (L1.d - LA.dot(L1.n, ST[0])) / nn, foot = [ST[0][0] + u[0] * h, ST[0][1] + u[1] * h];
              const w = Math.sqrt(Math.max(0, r[0] * r[0] - h * h));
              [1, -1].forEach(sg => p.dot(foot[0] - u[1] * w * sg, foot[1] + u[0] * w * sg, { r: 3.6, color: c.ink, ring: 0 }));
              if (three && t > 0.999) {
                const L2 = radical(ST[0], r[0], ST[2], r[2]);
                const q = LA.solve([L1.n, L2.n], [L1.d, L2.d]);
                if (q) { p.circle(q[0], q[1], 0.32, { color: c.gold, width: 2 }); p.label('两条直线的交点', q[0], q[1], { dx: 16, dy: 16, size: 11.5, color: c.gold, bg: true }); }
              }
              ST.slice(0, n).forEach((s, i) => p.label(NUMC[i], s[0], s[1], { dx: -16, dy: -14, size: 14, color: c.ink2, bg: true }));
            },
          });
          const touch = () => { if (!awarded) { awarded = true; ctx.award('a8-tri'); } };
          p.handle({ get: () => me, set: (x, y) => { me = [U.clamp(x, -5, 5), U.clamp(y, -4.2, 4.2)]; upd(); }, color: 'gold', label: '你', onEnd: () => { if (t > 0.5) touch(); } });
          ST.forEach((s, i) => p.handle({ get: () => s, set: (x, y) => { s[0] = U.clamp(x, -6, 6); s[1] = U.clamp(y, -4.6, 4.6); upd(); }, color: 'ink2', r: 6, hidden: () => i === 2 && !three }));
          const eq = el('div', { class: 'fix-eq' });
          F.body.appendChild(eq);
          const sl = W.slider({ label: '减去 $t$ 份方程①', min: 0, max: 1, step: 0.01, value: t, color: 'blue', onInput: v => { t = v; upd(); if (t >= 1 && three) touch(); } });
          const seg = W.seg([{ label: '两个基站', value: false }, { label: '三个基站', value: true }], { value: three, onChange: v => { three = v; upd(); if (t >= 1 && three) touch(); } });
          F.controls.append(sl, seg);
          const ro = W.readouts(fig);
          const rK = W.readout('平方项的系数 $1-t$', { parent: ro, color: 'blue' });
          const rQ = W.readout('解出的位置', { parent: ro, color: 'gold' });
          function member(i, r) {
            const s1 = ST[0], si = ST[i], k = 1 - t;
            const A = 2 * (t * s1[0] - si[0]), B = 2 * (t * s1[1] - si[1]);
            const K = t * (s1[0] * s1[0] + s1[1] * s1[1] - r[0] * r[0]) - (si[0] * si[0] + si[1] * si[1] - r[i] * r[i]);
            const sq = k > 0.004 ? (k > 0.995 ? '' : '\\cm{' + tn(k, 2) + '}') + '(\\cx x^2+\\cx y^2)' : '';
            const lin = texLin([A, B], K, 1);
            return sq ? sq + (lin[0] === '-' ? '' : '+') + lin : lin;
          }
          function upd() {
            const r = R();
            const rows = [['① ', '(\\cx x' + (ST[0][0] < 0 ? '+' : '-') + tn(Math.abs(ST[0][0]), 1) + ')^2+(\\cx y' + (ST[0][1] < 0 ? '+' : '-') + tn(Math.abs(ST[0][1]), 1) + ')^2=\\cb{' + tn(r[0], 2) + '}^2']];
            const tl = t > 0.999 ? ' − ①' : ' − t·①';
            rows.push(['②' + tl, member(1, r)]);
            if (three) rows.push(['③' + tl, member(2, r)]);
            eq.innerHTML = rows.map(([l, tx]) => '<div><span class="fix-eq-l">' + l + '</span>' + U.tex(tx) + '</div>').join('');
            rK.set(fx(1 - t, 2));
            if (three && t > 0.999) {
              const L1 = radical(ST[0], r[0], ST[1], r[1]), L2 = radical(ST[0], r[0], ST[2], r[2]);
              const q = LA.solve([L1.n, L2.n], [L1.d, L2.d]);
              rQ.set(q ? '(' + fx(q[0], 2) + ', ' + fx(q[1], 2) + ')' : '两线平行');
            } else rQ.set(three ? '把 t 拉到 1' : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：球面相减变成平面 ================= */
      {
        id: 'spheres', kind: 'lesson', title: '球面相减变成平面',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '到了空间里，一个距离就是一个**球面**：$(x-p_i)^2+(y-q_i)^2+(z-w_i)^2=r_i^2$。三个未知数 $x,y,z$，方程照样是二次的。圆相减的把戏，到三维还管用吗？' });
          U.paras(text, [
            '管用。两个球面方程相减，$x^2+y^2+z^2$ 又一起消掉，剩下 $x,y,z$ 的一次方程——一张**平面**。两个球面相交成一个圆，这个圆就躺在这张平面上。',
          ]);
          W.keybox(text, {
            title: '球面相减 → 平面',
            tex: '2(\\vec s_i-\\vec s_1)\\cdot\\cx{\\vec x}=|\\vec s_i|^2-|\\vec s_1|^2-\\cb{r_i^2}+\\cb{r_1^2}',
            note: '这里把第 $i$ 个方程减去第 1 个，再整理成"未知数在左、已知数在右"。$\\vec s_i$ 是第 $i$ 个球心，$\\cdot$ 是对应分量相乘再相加。',
          });
          U.paras(text, [
            '滑块还是"减去 $t$ 份方程①"：球面越鼓越大，最后展平成平面。留意那个亮着的交线圆——不管 $t$ 取多少，它都纹丝不动。',
            '四个球面 → ②−①、③−①、④−① 三张平面 → 三张平面交于一点（第六章）。一个 $3\\times3$ 的线性方程组，未知数在左边绿、朱、蓝三列。',
            '拖动画面可以转着看。',
          ]);
          W.callout(text, { kind: 'note', title: '回到卫星', text: 'GPS 卫星离地约 20 200 千米（轨道半径约 26 560 千米），每颗都在广播"我在哪里、现在几点"。**如果**手机的钟和卫星一样准，4 颗卫星就够了。可惜它不准——第 5 幕再说。' });

          const S = [[-2.8, -1.4, 3.6], [2.9, -1.6, 3.0], [0.2, 3.2, 2.8], [-0.4, 0.6, 5.0]];
          const P0 = [0.3, 0.2, 0.4];
          const RR = S.map(s => LA.norm(LA.sub(s, P0)));
          const PG = [1, 2, 3].map(i => pencilGeom(S[0], RR[0], S[i], RR[i]));
          const PL = [1, 2, 3].map(i => radical(S[0], RR[0], S[i], RR[i]));
          const view = { yaw: -0.55, pitch: 0.32 };
          let t = 0, nsh = 1;
          const F = W.figure(fig, { title: '四个球面，三张平面', legend: [['violet', '球面'], ['blue', '相减后的平面'], ['gold', '交点']] });
          const p = new Plot(F.body, {
            height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 5.4, center: [0, 0.5, 2.3] });
              // 地面网格
              for (let k = -4; k <= 4; k += 2) {
                LA.line3(p, cam, [[k, -4, 0], [k, 4, 0]], { color: c.ink2, width: 0.8, alpha: 0.16, glow: false });
                LA.line3(p, cam, [[-4, k, 0], [4, k, 0]], { color: c.ink2, width: 0.8, alpha: 0.16, glow: false });
              }
              sphere3(p, cam, S[0], RR[0], { color: c.violet, alpha: 0.85, fillAlpha: 0.06, width: 1.8 });
              const col = mixCol(c.violet, c.blue, U.smooth(t));
              for (let k = 0; k < nsh; k++) {
                pencil3(p, cam, PG[k], t, { color: col, alpha: (nsh > 1 ? 0.16 : 0.24) + 0.26 * t, extent: 0.9, meridians: nsh > 1 ? 9 : 12 });
                circle3(p, cam, PG[k].o, PG[k].n, PG[k].a, { color: c.violet, width: 2.2, alpha: 0.95 });
              }
              if (t > 0.999 && nsh === 3) {
                LA.dot3(p, cam, P0[0], P0[1], P0[2], { r: 6, color: c.gold });
                const [x, y] = cam.P(...P0);
                p.labelPx('三张平面的交点', x + 12, y - 14, { size: 12, color: c.gold, bg: true });
              }
              S.forEach((s, i) => {
                if (i > nsh) return;
                LA.dot3(p, cam, s[0], s[1], s[2], { r: 4.5, color: c.ink, ring: 0 });
                const [x, y] = cam.P(...s);
                p.labelPx(NUMC[i], x + 9, y - 10, { size: 13, color: c.ink2, bg: true });
              });
            },
          });
          LA.orbit(p, view);
          const eq = el('div', { class: 'fix-eq' });
          F.body.appendChild(eq);
          const sl = W.slider({ label: '减去 $t$ 份方程①', min: 0, max: 1, step: 0.01, value: t, color: 'blue', onInput: v => { t = v; upd(); } });
          const seg = W.seg([{ label: '②', value: 1 }, { label: '②③', value: 2 }, { label: '②③④', value: 3 }], { value: nsh, onChange: v => { nsh = v; upd(); } });
          F.controls.append(sl, seg);
          const ro = W.readouts(fig);
          const rK = W.readout('平方项的系数 $1-t$', { parent: ro, color: 'blue' });
          const rN = W.readout('方程 · 未知数', { parent: ro });
          const rQ = W.readout('交点', { parent: ro, color: 'gold' });
          function upd() {
            rK.set(fx(1 - t, 2));
            rN.set(nsh + ' 个 · 3 个');
            if (t > 0.999) {
              const M = PL.slice(0, nsh).map(l => [...l.n, l.d]);
              eq.innerHTML = '<div><span class="fix-eq-l">增广矩阵</span>' + U.tex(LA.texMat(M, { color: ['\\ci', '\\cj', '\\ck', '\\cb'], aug: 3, dec: 1 })) + '</div>';
              if (nsh === 3) {
                const q = LA.solve(PL.map(l => l.n), PL.map(l => l.d));
                rQ.set(q ? '(' + q.map(v => fx(v, 2)).join(', ') + ')' : '—');
              } else rQ.set(nsh === 1 ? '一整张平面' : '一条直线');
            } else {
              const k = 1 - t, s1 = S[0], si = S[1];
              const co = [0, 1, 2].map(j => 2 * (t * s1[j] - si[j]));
              const K = t * (LA.dot(s1, s1) - RR[0] * RR[0]) - (LA.dot(si, si) - RR[1] * RR[1]);
              const lin = texLin(co, K, 1);
              eq.innerHTML = '<div><span class="fix-eq-l">② − t·①</span>' + U.tex((k > 0.995 ? '' : '\\cm{' + tn(k, 2) + '}') + '(\\cx x^2+\\cx y^2+\\cx z^2)' + (lin[0] === '-' ? '' : '+') + lin) + '</div>';
              rQ.set('把 t 拉到 1');
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 趣题：三个球面，两个交点 ================= */
      {
        id: 'twopoints', kind: 'puzzle', title: '三个球面，两个交点',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const S3 = G.sats.slice(0, 3), DD = G.rho.slice(0, 3).map(r => r - G.b);
          // 两个相减后的平面交成一条直线；直线与球面 1 交于两点（关于三颗卫星所在的平面对称）
          const L1 = radical(S3[0], DD[0], S3[1], DD[1]), L2 = radical(S3[0], DD[0], S3[2], DD[2]);
          const nrm = unit(LA.cross(L1.n, L2.n));
          const x0 = LA.solve([L1.n, L2.n, nrm], [L1.d, L2.d, LA.dot(nrm, S3[0])]);
          const lam = Math.sqrt(Math.max(0, DD[0] * DD[0] - LA.dot(LA.sub(x0, S3[0]), LA.sub(x0, S3[0]))));
          const PA = LA.add(x0, LA.scale(nrm, lam)), PB = LA.sub(x0, LA.scale(nrm, lam));
          const [NEAR, FAR] = LA.norm(PA) < LA.norm(PB) ? [PA, PB] : [PB, PA];
          const farKm = LA.norm(FAR) * 1000, nearKm = LA.norm(NEAR) * 1000;
          U.paras(text, [
            '假如手机的钟和卫星一样准，那么三颗卫星就给出三个球面。三个球面一般交于**两点**：两两相减得到两张平面，交成一条直线；直线穿过球面，一进一出，正好两点。',
            '右边是终章的示意数据里的三颗卫星，北京上空。两个交点都画成了问号。',
          ]);
          let revealed = false;
          W.quiz(text, {
            q: '手机怎么知道你在哪一个点上？',
            options: [
              '其中一个点远在太空里，不可能是你',
              '两个点都在地面上，只能随便猜一个',
              '要等卫星飞走一段，再测一次',
              '三个球面其实只会交于一点',
            ],
            answer: 0, shuffle: true,
            explain: '两个交点关于三颗卫星所在的平面**对称**。卫星都在你头顶，你在平面的这一边、贴着地面；另一个点就被"照镜子"甩到了平面的另一边——离地心约 ' + Math.round(farKm / 100) * 100 + ' 千米，比 GPS 卫星还远。',
            onResult: () => {
              revealed = true; upd();
              const tmp = el('div');
              U.paras(tmp, [
                `算一算：一个交点离地心 ${nearKm.toFixed(0)} 千米——正好是地球半径，在地面上；另一个离地心 ${farKm.toFixed(0)} 千米，在太空深处。手机只要看一眼"这个点在不在地面附近"，就能把它扔掉。`,
                '另一个办法是再加一颗卫星：第四个球面只会穿过其中一个点。代数上，这是又一次"相减"——第四个方程减去第一个，得到第三张平面，把直线上的那一点钉死。',
              ]);
              const els = Array.from(tmp.children);
              if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
            },
          });

          const view = viewFrom(LA.add(LA.scale(G.enu.E, 0.95), LA.scale(G.enu.U, -0.15)));
          view.pitch += 0.25;
          const F = W.figure(fig, { title: '三颗卫星，三个球面', legend: [['violet', '球面'], ['blue', '两张平面的交线'], ['gold', '交点']] });
          const p = new Plot(F.body, {
            height: 360, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 25, center: LA.scale(LA.add(NEAR, FAR), 0.5) });
              S3.forEach((s, i) => sphere3(p, cam, s, DD[i], { color: c.violet, alpha: 0.5, fillAlpha: 0.035, width: 1.3 }));
              earth(p, cam, G.R, { lines: 0.28 });
              shell(p, cam, G.RS, { alpha: 0.2 });
              if (revealed) LA.poly3(p, cam, S3, { fill: c.ink2, fillAlpha: 0.07, color: c.ink2, width: 1, alpha: 0.4, glow: false });
              const A = LA.add(NEAR, LA.scale(LA.sub(NEAR, FAR), 0.25)), B = LA.add(FAR, LA.scale(LA.sub(FAR, NEAR), 0.2));
              LA.line3(p, cam, [A, B], { color: c.blue, width: 1.6, dash: [7, 5], alpha: 0.9, glow: false });
              S3.forEach((s, i) => {
                LA.dot3(p, cam, s[0], s[1], s[2], { r: 4.5, color: c.ink, ring: 0 });
                const [x, y] = cam.P(...s);
                p.labelPx('卫星' + NUMC[i], x + 9, y - 10, { size: 12, color: c.ink2, bg: true });
              });
              [[NEAR, '北京（在地面上）'], [FAR, '离地心 ' + Math.round(farKm) + ' km']].forEach(([q, lab]) => {
                const [x, y] = cam.P(...q);
                if (revealed) LA.dot3(p, cam, q[0], q[1], q[2], { r: 5.5, color: c.gold });
                else p.px(cx => { cx.beginPath(); cx.arc(x, y, 7, 0, TAU); cx.lineWidth = 2; cx.strokeStyle = c.gold; cx.stroke(); });
                p.labelPx(revealed ? lab : '?', x + 12, y - 12, { size: revealed ? 12 : 15, color: c.gold, bg: true, weight: '600' });
              });
            },
          });
          LA.orbit(p, view);
          F.setCaption('示意数据：球形地球；卫星的位置是构造的。虚线圈是 GPS 卫星的轨道高度。拖动画面可以转着看。');
          const ro = W.readouts(fig);
          const rA = W.readout('交点 A 离地心', { parent: ro, color: 'gold' });
          const rB = W.readout('交点 B 离地心', { parent: ro, color: 'gold' });
          function upd() {
            rA.set(revealed ? nearKm.toFixed(0) + ' km' : '?');
            rB.set(revealed ? farKm.toFixed(0) + ' km' : '?');
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：钟差是第四个未知数 ================= */
      {
        id: 'clock', kind: 'lesson', title: '钟差是第四个未知数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '卫星上是原子钟，手机里只有便宜的石英钟。光 1 毫秒就走 300 千米：手机的钟只要快 1 毫秒，量出的每个距离都多出 300 千米——几个球面再也交不到一点。手机的钟又没法做得和原子钟一样准。怎么办？' });
          U.paras(text, [
            '办法是：**不去修钟，而把钟差当成一个未知数**。手机的钟快了 $\\delta t$，每个"距离"就都多出**同一段** $b=c\\,\\delta t$。这样量出来的叫**伪距**：',
          ]);
          W.keybox(text, {
            title: '伪距',
            tex: '\\cb{\\rho_i}=|\\vec s_i-\\cx{\\vec x}|+\\cx{b}',
            note: '$\\vec s_i$：第 $i$ 颗卫星的位置（它自己广播）；$\\cx{\\vec x}$：你的位置；$\\cx{b}$：钟差乘光速。三个坐标、一个钟差，一共 **4 个未知数**。',
          });
          U.paras(text, [
            '右边是平面上的示意：三个基站量出伪距（钟差也折成了距离，示意单位）。滑块是你**猜**的钟差 $b$，圆的半径是 $\\rho_i-b$。',
            '拖动滑块：只有猜对了，三个圆才交于一点。',
          ]);

          const ST = [[0.0, 4.4], [-4.4, 1.0], [4.6, 1.4], [-3.6, -3.6]];     // 前三个基站都在你"头顶"一侧，像天上的卫星
          const BMIN = -1, BMAX = 3;
          let me = [0.3, -3.0], bT = 1.3, rho = [], b = 0, four = false, solved = false, told = false;
          function setup() { rho = ST.map(s => dist2(s, me) + bT); }
          setup();
          /** 钟差取 b 时，②−①、③−① 两条直线的交点 */
          const lineAt = (i, bb) => radical(ST[0], rho[0] - bb, ST[i], rho[i] - bb);
          const qAt = bb => { const a = lineAt(1, bb), c2 = lineAt(2, bb); return LA.solve([a.n, c2.n], [a.d, c2.d]); };
          const misfit = bb => { const q = qAt(bb); return q ? dist2(q, ST[0]) - (rho[0] - bb) : NaN; };
          /** 第四个基站：三个相减后的方程、三个未知数 (x, y, b)，直接解出来 */
          function solve3() {
            const rows = [1, 2, 3].map(i => [2 * (ST[i][0] - ST[0][0]), 2 * (ST[i][1] - ST[0][1]), -2 * (rho[i] - rho[0])]);
            const rhs = [1, 2, 3].map(i => LA.dot(ST[i], ST[i]) - LA.dot(ST[0], ST[0]) - rho[i] * rho[i] + rho[0] * rho[0]);
            return LA.solve(rows, rhs);
          }
          /** 换一个钟差：保证滑块范围里只有一个解 */
          function shuffle() {
            for (let tries = 0; tries < 40; tries++) {
              me = [U.rand(-1.2, 1.2), U.rand(-3.4, -2.4)];
              bT = Math.round(U.rand(0.5, 2.3) * 100) / 100;
              setup();
              let roots = 0, prev = misfit(BMIN - 0.3);
              for (let bb = BMIN - 0.3; bb <= BMAX + 0.3; bb += 0.01) { const v = misfit(bb); if (isFinite(v) && isFinite(prev) && (v > 0) !== (prev > 0)) roots++; prev = v; }
              if (roots === 1) break;
            }
            solved = false;
            b = 0; sl.value = 0; upd();
          }
          const F = W.figure(fig, { title: '猜一猜手机的钟差', legend: [['violet', '半径 ρ − b'], ['blue', '相减后的直线'], ['gold', '交点 · 钟差']] });
          const p = new Plot(F.body, {
            xmin: -8, xmax: 8, ymin: -4.9, ymax: 5.0, equal: true, height: 330, xlabel: 'x', ylabel: 'y',
            draw(p) {
              const c = C(), n = four ? 4 : 3;
              // 交点随 b 滑过的那条直线
              const qa = qAt(BMIN - 2), qb = qAt(BMAX + 2);
              if (qa && qb) p.seg(qa[0], qa[1], qb[0], qb[1], { color: c.gold, width: 1.6, dash: [5, 5], alpha: 0.8, glow: false });
              for (let i = 0; i < n; i++) { const r = rho[i] - b; if (r > 0) p.circle(ST[i][0], ST[i][1], r, { color: c.violet, width: solved ? 2.4 : 1.8, alpha: solved ? 0.95 : 0.7 }); }
              for (let i = 1; i < n; i++) { const l = lineAt(i, b); line2(p, l.n, l.d, { color: c.blue, width: 1.8, alpha: 0.85, dash: i === 1 ? null : i === 2 ? [7, 5] : [2, 4] }); }
              const q = qAt(b);
              if (q) {
                if (solved) { p.dot(q[0], q[1], { r: 6.5, color: c.gold, halo: true }); p.label('你在这里', q[0], q[1], { dx: 14, dy: -14, size: 12.5, color: c.gold, bg: true }); }
                else p.circle(q[0], q[1], 0.28, { color: c.gold, width: 2 });
              }
              ST.slice(0, n).forEach((s, i) => { p.dot(s[0], s[1], { r: 5, color: c.ink2 }); p.label(NUMC[i], s[0], s[1], { dx: -15, dy: -13, size: 14, color: c.ink2, bg: true }); });
            },
          });
          const sl = W.slider({
            label: '猜的钟差 $b$', min: BMIN, max: BMAX, step: 0.01, value: b, color: 'gold',
            onInput: v => { b = v; if (Math.abs(b - bT) < 0.04) { b = bT; sl.value = bT; } upd(); },
          });
          const seg = W.seg([{ label: '三个基站', value: false }, { label: '四个基站', value: true }], { value: four, onChange: v => { four = v; upd(); } });
          const again = W.btn('换一个钟差', () => shuffle(), { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sl, seg, again);
          const ro = W.readouts(fig);
          const rB = W.readout('猜的钟差 $b$', { parent: ro, color: 'gold' });
          const rM = W.readout('三个圆差了多少', { parent: ro, color: 'violet' });
          const rS = W.readout('四个基站解出的 $b$', { parent: ro, color: 'gold' });
          function upd() {
            const m = misfit(b);
            solved = Math.abs(b - bT) < 1e-9;
            rB.set(fx(b, 2));
            rM.set(isFinite(m) ? (solved ? '0 · 交于一点' : fx(Math.abs(m), 2)) : '—');
            const s3 = four ? solve3() : null;
            rS.set(s3 ? fx(s3[2], 2) : '选"四个基站"');
            p.request();
            if (solved && !told) { told = true; explain(); }
          }
          function explain() {
            ctx.award('a8-clock');
            const tmp = el('div');
            tmp.appendChild(W.callout(null, { kind: 'good', title: '交于一点', text: `钟差 $b=${tn(bT, 2)}$：三个圆的半径各减去同一段，正好交在你身上。你刚才是在用眼睛解一个三元方程组。` }));
            U.paras(tmp, ['线性代数的办法：把 $\\rho_i-b=|\\vec s_i-\\vec x|$ 两边平方，再把第 $i$ 个减去第 1 个：']);
            W.keybox(tmp, {
              title: '相减之后，b 只剩一次方',
              tex: '\\begin{aligned}&2(\\vec s_i-\\vec s_1)\\cdot\\cx{\\vec x}-2(\\cb{\\rho_i}-\\cb{\\rho_1})\\,\\cx b\\\\&\\qquad=|\\vec s_i|^2-|\\vec s_1|^2-\\cb{\\rho_i^2}+\\cb{\\rho_1^2}\\end{aligned}',
              note: '$(\\rho_i-b)^2=\\rho_i^2-2\\rho_ib+b^2$。平方项 $|\\vec x|^2$ 和 $b^2$ 在每个方程里一模一样，一减就没了。',
            });
            U.paras(tmp, [
              '三个基站只给出两个相减后的方程，未知数却有三个（$x,y,b$）：$b$ 每取一个值，两条直线就交出一个点——这些点排成一条直线（图里金色的虚线）。',
              '再加第四个基站，就多一个方程：选"四个基站"，三个方程、三个未知数，消元直接解出 $b$，不用猜。',
              '三维也一样：$x,y,z,b$ 四个未知数，要 4 个相减后的方程，也就是 **5 颗卫星**。',
            ]);
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          upd();
        },
      },

      /* ================= 6 应用 · 地震学：震中在哪 ================= */
      {
        id: 'quake2', kind: 'world', tag: '地震学', title: '震中在哪',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const VP = 6.0, VS = 3.5, KD = VP * VS / (VP - VS);
          U.paras(text, [
            '地震时，地下同时发出两种波：**纵波**（P 波，在地壳里约 6–8 km/s）跑得快，先到；**横波**（S 波）慢一些，后到。台站离震中越远，两种波拉开的时间差越大。',
            `示意数据：纵波 6 km/s、横波 3.5 km/s。离震中 $d$ 千米的台站，两种波相差 $\\Delta t=\\frac{d}{3.5}-\\frac{d}{6}$ 秒，所以 $d\\approx${KD.toFixed(1)}\\,\\Delta t$。`,
            '妙处在于：台站不必知道地震是几点发生的，只看两种波的**时间差**——和上一幕的钟差一样，一个不知道的"起点"被减掉了。',
            '一个台站只知道"震中离我多远"：一个圆。三个台站，三个圆，交出震中。拖动金色的震中，看三台地震仪的记录怎样变。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '和第 2 幕一模一样：三个圆的方程两两相减，平方项消掉，剩下一个 $2\\times2$ 线性方程组。真实的震源还有深度、地下的波速也不均匀，地震学家要解的方程组大得多，但每一步都离不开它（第七章"反推震源"）。' });

          const ST = [[-62, -38], [70, -30], [8, 74]], NAME = ['A', 'B', 'C'];
          let ep = [18, 6];
          const dd = () => ST.map(s => dist2(s, ep));
          const F = W.figure(fig, { title: '三个台站，三个圆（示意）', legend: [['gold', '震中'], ['violet', '由时间差算出的距离'], ['blue', '相减后的直线']] });
          const map = new Plot(F.body, {
            xmin: -110, xmax: 110, ymin: -80, ymax: 100, equal: true, height: 220, axes: false, grid: true, xstep: 50, ystep: 50, minor: false,
            draw(p) {
              const c = C(), d = dd();
              ST.forEach((s, i) => p.circle(s[0], s[1], d[i], { color: c.violet, width: 1.8, alpha: 0.8 }));
              const L1 = radical(ST[0], d[0], ST[1], d[1]), L2 = radical(ST[0], d[0], ST[2], d[2]);
              line2(p, L1.n, L1.d, { color: c.blue, width: 1.5, alpha: 0.7 });
              line2(p, L2.n, L2.d, { color: c.blue, width: 1.5, alpha: 0.7, dash: [7, 5] });
              ST.forEach((s, i) => {
                const px = p.X(s[0]), py = p.Y(s[1]);
                p.px(cx => { cx.beginPath(); cx.moveTo(px, py - 8); cx.lineTo(px + 7, py + 5); cx.lineTo(px - 7, py + 5); cx.closePath(); cx.fillStyle = c.ink; cx.fill(); });
                p.label('台站 ' + NAME[i], s[0], s[1], { dx: 10, dy: 12, size: 11.5, color: c.ink2, bg: true });
              });
              p.label('50 km', 100, -72, { align: 'right', size: 11, color: c.muted });
              p.seg(50, -64, 100, -64, { color: c.muted, width: 1.2, glow: false });
            },
          });
          map.handle({ get: () => ep, set: (x, y) => { ep = [U.clamp(x, -95, 95), U.clamp(y, -70, 90)]; upd(); }, color: 'gold', label: '震中' });
          /** 地震仪的记录：P 波到达后小幅抖动，S 波到达后大幅抖动（确定性的"噪声"） */
          const wig = (t, s) => Math.sin(t * 19.3 + s) * 0.55 + Math.sin(t * 31.7 + 2 * s) * 0.3 + Math.sin(t * 47.1 + 3 * s) * 0.15;
          function trace(t, d, i) {
            const tp = d / VP, ts = d / VS;
            let y = 0.04 * wig(t * 1.7, i * 5);
            if (t > tp) y += 0.28 * Math.exp(-(t - tp) / 5) * wig(t, i);
            if (t > ts) y += 0.75 * Math.exp(-(t - ts) / 4.5) * wig(t * 0.62, i + 1.3);
            return y;
          }
          const TM = 46;
          const sg = new Plot(F.body, {
            xmin: -3, xmax: TM, ymin: -0.6, ymax: 3.1, height: 170, axes: false, grid: false,
            draw(p) {
              const c = C(), d = dd();
              for (let s = 0; s <= 40; s += 10) { p.seg(s, -0.5, s, 3.0, { color: c.grid, width: 1, glow: false }); p.label(s + ' s', s, -0.5, { dy: -6, align: 'center', size: 10.5, color: c.muted, num: true }); }
              d.forEach((di, i) => {
                const y0 = 2.45 - i * 1.05;
                p.label(NAME[i], -1.5, y0, { align: 'center', size: 12, color: c.ink2 });
                p.fn(t => y0 + trace(t, di, i), { from: 0, to: TM, color: c.ink2, width: 1.1, glow: false, res: 1 });
                const tp = di / VP, ts = di / VS;
                p.seg(tp, y0 - 0.4, tp, y0 + 0.4, { color: c.blue, width: 1.4, glow: false });
                p.seg(ts, y0 - 0.4, ts, y0 + 0.4, { color: c.accent, width: 1.4, glow: false });
                if (ts < TM - 1) {
                  p.seg(tp, y0 + 0.36, ts, y0 + 0.36, { color: c.violet, width: 2, arrow: true, arrow2: true, head: 6 });
                  p.label('Δt = ' + (ts - tp).toFixed(1) + ' s', Math.min(ts + 1, TM - 9), y0 + 0.36, { size: 11, color: c.violet, bg: true });
                }
              });
              p.label('P', 1, 2.98, { size: 11, color: c.blue }); p.label('S', 3.5, 2.98, { size: 11, color: c.accent });
            },
          });
          F.setCaption('上：俯视地图；下：三台地震仪的记录（蓝线 P 波到达，朱线 S 波到达）。示意数据，震源取在地表。');
          const ro = W.readouts(fig);
          const rR = NAME.map(n => W.readout('台站 ' + n + ' 的距离', { parent: ro, color: 'violet' }));
          const rE = W.readout('相减后解出的震中', { parent: ro, color: 'gold' });
          function upd() {
            const d = dd();
            d.forEach((di, i) => rR[i].set(KD.toFixed(1) + ' × ' + (di / VS - di / VP).toFixed(1) + ' = ' + di.toFixed(0) + ' km'));
            const L1 = radical(ST[0], d[0], ST[1], d[1]), L2 = radical(ST[0], d[0], ST[2], d[2]);
            const q = LA.solve([L1.n, L2.n], [L1.d, L2.d]);
            rE.set(q ? '(' + q[0].toFixed(0) + ', ' + q[1].toFixed(0) + ') km' : '—');
            map.request(); sg.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 物理学：相对论在你口袋里 ================= */
      {
        id: 'relativity', kind: 'world', tag: '物理学', title: '相对论在你口袋里',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const GR = 45.7, SR = -7.2, NET = GR + SR, CKM = G.C;
          U.paras(text, [
            '定位全靠"时间 × 光速"。可卫星上的原子钟，和地面上的钟走得并不一样快——爱因斯坦的两个理论各管一份：',
            '**广义相对论**：离地球越远，引力越弱，钟走得越**快**。卫星钟因此每天快约 45.7 微秒。**狭义相对论**：运动的钟走得**慢**。卫星每秒飞约 3.9 千米，因此每天慢约 7.2 微秒。',
            `两者相加（$45.7-7.2=${NET.toFixed(1)}$），每天快约 38 微秒。听上去微不足道——可乘上光速，就是 ${(NET * 1e-6 * CKM).toFixed(1)} 千米。常被引用的说法是：如果不修正，定位误差每天会累积约 11 千米。`,
            '拖动天数，看看不修正会怎样。',
          ]);
          W.callout(text, { kind: 'note', title: '工程师的办法', text: '发射之前，就在地面上把卫星钟的频率调低一点点：把 $10.23$ MHz 调成 $10.229\\,999\\,995\\,43$ MHz，相差约百亿分之 4.5。到了天上，它正好和地面的钟走得一样快（Ashby，2003）。' });
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: `两个很小的修正可以直接相加：$45.7+(-7.2)=${NET.toFixed(1)}$——小量叠加，正是"线性"的味道；误差也随天数成正比地增长。更要紧的是**数未知数**：手机的钟差只有一个 $b$，所有方程共用它，所以解得出来。如果每颗卫星的钟也各偏各的，每个方程就多出一个未知数，方程永远比未知数少——所以卫星钟必须事先修正，卫星还会在信号里播报自己的钟差改正数。` });

          let day = 1, fix = false;
          const F = W.figure(fig, { title: '卫星钟每天快多少', legend: [['accent', '合起来 · 测距误差'], ['gold', '天数']] });
          const bars = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: -14, ymax: 58, height: 140, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.seg(0.4, 0, 9.6, 0, { color: c.axis, width: 1, glow: false });
              const bar = (x, v, col, lab) => {
                p.rect(x - 0.9, Math.min(0, v), 1.8, Math.abs(v), { fill: Theme.a(col, 0.35), color: col, width: 1.4, glow: false });
                p.label((v > 0 ? '+' : '−') + Math.abs(v).toFixed(1) + ' μs', x, v, { dy: v > 0 ? -10 : 12, align: 'center', size: 12, mono: true, color: col });
                p.label(lab, x, 0, { dy: v > 0 ? 12 : -12, align: 'center', size: 11.5, color: c.ink2 });
              };
              bar(1.8, GR, c.ink2, '引力弱 → 快');
              bar(5, SR, c.muted, '飞得快 → 慢');
              bar(8.2, fix ? 0.001 : NET, c.accent, fix ? '出厂调慢 → 0' : '每天合计');
              p.label('+', 3.4, 22, { align: 'center', size: 20, color: c.muted }); p.label('=', 6.6, 22, { align: 'center', size: 20, color: c.muted });
            },
          });
          const plot = new Plot(F.body, {
            xmin: -0.3, xmax: 7.4, ymin: -9, ymax: 92, height: 200, xlabel: '天', ylabel: 'km', xstep: 1, ystep: 20,
            draw(p) {
              const c = C(), k = NET * 1e-6 * CKM;
              p.fn(d => d * k, { from: 0, to: 7.4, color: c.accent, width: 2.4, alpha: fix ? 0.25 : 1, dash: fix ? [5, 4] : null });
              p.fn(() => 0, { from: 0, to: 7.4, color: c.ink2, width: 2.4, alpha: fix ? 1 : 0.3 });
              const y = fix ? 0 : day * k;
              p.seg(day, 0, day, y, { color: c.accent, width: 1, dash: [3, 4], glow: false });
              p.label(fix ? '修正后几乎为 0' : (y.toFixed(0) + ' km'), day, y, { dx: 10, dy: -12, size: 12, color: fix ? c.ink2 : c.accent, bg: true });
            },
          });
          plot.handle({ get: () => [day, fix ? 0 : day * NET * 1e-6 * CKM], set: x => { day = U.clamp(Math.round(x * 4) / 4, 0, 7); upd(); }, color: 'gold' });
          const seg = W.seg([{ label: '不修正', value: false }, { label: '出厂时修正', value: true }], { value: fix, onChange: v => { fix = v; upd(); } });
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rD = W.readout('天数', { parent: ro, color: 'gold' });
          const rT = W.readout('卫星钟快了', { parent: ro, color: 'accent' });
          const rL = W.readout('× 光速 = 测距误差', { parent: ro, color: 'accent' });
          function upd() {
            rD.set(String(day));
            const us = fix ? 0 : day * NET;
            rT.set(fix ? '≈ 0 μs' : us.toFixed(1) + ' μs');
            rL.set(fix ? '≈ 0 km' : (us * 1e-6 * CKM).toFixed(1) + ' km');
            bars.request(); plot.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 生态学：一只鸟的不停歇飞行 ================= */
      {
        id: 'godwit', kind: 'world', tag: '生态学', title: '一只鸟的不停歇飞行',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2022 年 10 月，一只装了卫星定位标签的斑尾塍鹬幼鸟，从美国阿拉斯加起飞，一路不落地，11 天后降落在澳大利亚的塔斯马尼亚，飞了约 13 560 千米。',
            '标签每隔一段时间记下一个位置。把每个位置写成地心坐标里的一个向量 $\\cx{\\vec x_k}$（三个数），整段旅程就是**一串向量**。',
            '相邻两个点相减，得到这一段的位移 $\\cb{\\vec x_{k+1}-\\vec x_k}$；再除以经过的时间，就是这一段的**平均速度**。',
            '右边是示意航迹（不是真实的轨迹），每 12 小时一个点。拖动滑块，读出每一段飞得多快。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '速度 = 两个位置向量相减、再乘一个数 $\\frac1{\\Delta t}$——第一章的减法与数乘。所有位移加起来，中间的点一减一加全消掉，恰好剩下从起点指向终点的那一个向量；而一段段的长度加起来是路程，总比两点间的直线距离长。' });

          // 示意航迹：大圆上插值，再往东鼓出一些、略有起伏；各段快慢不一
          const R = G.R * 1000, N = 22, HRS = 12;
          const A0 = LA.ecef(61.0, -164.6, 1), B0 = LA.ecef(-41.0, 148.2, 1);
          const om = Math.acos(LA.dot(A0, B0)), nn = unit(LA.cross(A0, B0));
          const wts = U.range(N).map(k => 1 + 0.16 * Math.sin(1.7 * k + 0.4) + 0.08 * Math.sin(4.1 * k));
          const tot = wts.reduce((s, v) => s + v, 0);
          let acc = 0;
          const SS = [0].concat(wts.map(w => (acc += w) / tot));
          const PTS = SS.map(s => {
            const q = LA.add(LA.scale(A0, Math.sin((1 - s) * om) / Math.sin(om)), LA.scale(B0, Math.sin(s * om) / Math.sin(om)));
            const off = 0.6 * Math.sin(Math.PI * s) + 0.06 * Math.sin(3 * Math.PI * s);
            return LA.scale(unit(LA.add(q, LA.scale(nn, off))), R);
          });
          const SEG = PTS.slice(1).map((q, k) => LA.norm(LA.sub(q, PTS[k])));
          const PATH = SEG.reduce((s, v) => s + v, 0), CHORD = LA.norm(LA.sub(PTS[N], PTS[0]));
          let k = 9;
          // 从航迹所在平面的侧面看过去：位置向量都是一根根看得清的"半径"
          const view = viewFrom(LA.add(nn, LA.scale(unit(PTS[N >> 1]), 0.55)));
          const F = W.figure(fig, { title: '一串位置向量（示意航迹）', legend: [['gold', '位置 $\\vec x_k$'], ['violet', '这 12 小时的位移']] });
          const p = new Plot(F.body, {
            height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: R * 1.12, center: [0, 0, 0] });
              earth(p, cam, R, { lines: 0.24, lat: 6, lon: 12 });
              LA.line3(p, cam, PTS, { color: c.gold, width: 1.4, alpha: 0.45, glow: false });
              PTS.forEach((q, i) => LA.dot3(p, cam, q[0], q[1], q[2], { r: i === k || i === k + 1 ? 4.5 : 2.4, color: c.gold, ring: 0, glow: i === k + 1 }));
              const o = [0, 0, 0];
              LA.arrow3(p, cam, o, PTS[k], { color: c.gold, width: 1.6, alpha: 0.55, head: 8 });
              LA.arrow3(p, cam, o, PTS[k + 1], { color: c.gold, width: 2, head: 9 });
              LA.arrow3(p, cam, PTS[k], PTS[k + 1], { color: c.violet, width: 3, head: 10 });
              const lab = (q, s, col) => { const [x, y] = cam.P(...q); p.labelPx(s, x + 8, y - 10, { size: 11.5, color: col, bg: true }); };
              lab(PTS[0], '阿拉斯加', c.ink2); lab(PTS[N], '塔斯马尼亚', c.ink2);
              const [ox, oy] = cam.P(0, 0, 0); p.labelPx('地心', ox + 6, oy + 12, { size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view);
          const sl = W.slider({ label: '第几段（每段 12 小时）', min: 0, max: N - 1, step: 1, value: k, color: 'violet', fmt: v => (v + 1) + ' / ' + N, onInput: v => { k = v; upd(); } });
          F.controls.append(sl);
          F.setCaption(`示意航迹：${N} 段的长度加起来 ${PATH.toFixed(0)} km（路程）；起点到终点的位移向量长 ${CHORD.toFixed(0)} km（直线穿过地球内部）。`);
          const ro = W.readouts(fig);
          const rT = W.readout('时间', { parent: ro, color: 'gold' });
          const rP = W.readout('位置', { parent: ro, color: 'gold' });
          const rL = W.readout('位移的长度', { parent: ro, color: 'violet' });
          const rV = W.readout('平均速度', { parent: ro, color: 'violet' });
          function upd() {
            const ll = LA.latlon(PTS[k + 1]);
            rT.set('第 ' + (k * HRS) + '–' + ((k + 1) * HRS) + ' 小时');
            rP.set(Math.abs(ll.lat).toFixed(1) + '°' + (ll.lat >= 0 ? 'N' : 'S') + ' ' + Math.abs(ll.lon).toFixed(1) + '°' + (ll.lon >= 0 ? 'E' : 'W'));
            rL.set(SEG[k].toFixed(0) + ' km');
            rV.set((SEG[k] / HRS).toFixed(0) + ' km/h');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 高观点：从地心出发，一步步逼近 ================= */
      {
        id: 'iterate', kind: 'deep', title: '从地心出发，一步步逼近',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '"两两相减"漂亮又干净，可真实的接收机常常看到 8–12 颗卫星，伪距又各有误差。工程上更常用另一种思路：**先猜一个位置，再一步步修正**。每一步，靠的还是一个线性方程组。' });
          U.paras(text, [
            '在猜测点附近，距离可以近似成一次式：你挪动一小段 $\\Delta\\vec x$，到一颗遥远卫星的距离大约改变 $-\\vec u_i\\cdot\\Delta\\vec x$——这一小段在"朝向卫星"方向上的分量（$\\vec u_i$ 是从猜测点指向卫星的单位向量）。',
          ]);
          W.keybox(text, {
            title: '每一步：一个 4×4 线性方程组',
            tex: '\\begin{aligned}&-\\vec u_i\\cdot\\Delta\\cx{\\vec x}+\\Delta\\cx b\\\\&\\quad=\\cb{\\rho_i}-\\big(|\\vec s_i-\\vec x_k|+b_k\\big)\\end{aligned}',
            note: '$i=1,2,3,4$：4 颗卫星，4 个方程。左边是 4 个未知的修正量（$\\Delta x,\\Delta y,\\Delta z,\\Delta b$）；右边是"量到的伪距 − 按猜测算出的伪距"。解出修正量，加到猜测上，再来一遍。',
          });
          U.paras(text, [
            '右边用终章数据里的 4 颗卫星，从一个很差的猜测出发（比如地心——离你 6371 千米），按"**迭代一步**"。',
          ]);
          const after = el('div');
          text.appendChild(after);

          const IDX = [0, 1, 2, 3];
          const STARTS = { center: [0, 0, 0], pole: [0, 0, -G.R] };
          let start = 'center', hist = [{ x: STARTS.center.slice(), b: 0 }], told = false;
          function reset() { hist = [{ x: STARTS[start].slice(), b: 0 }]; upd(); }
          function step() {
            const { x, b } = hist[hist.length - 1];
            const A = [], r = [];
            IDX.forEach(i => { const d = LA.sub(G.sats[i], x), L0 = LA.norm(d), u = LA.scale(d, 1 / L0); A.push([-u[0], -u[1], -u[2], 1]); r.push(G.rho[i] - L0 - b); });
            const dx = LA.solve(A, r);
            if (!dx) return;
            hist.push({ x: LA.add(x, dx.slice(0, 3)), b: b + dx[3] });
            upd();
            if (hist.length >= 5 && !told) { told = true; explain(); }
          }
          const err = h => LA.norm(LA.sub(h.x, G.X)) * 1e6;   // 米
          const fmtM = m => (m >= 1000 ? (m / 1000).toFixed(m >= 1e5 ? 0 : 2) + ' km' : m >= 1 ? m.toFixed(2) + ' m' : m >= 0.01 ? (m * 100).toFixed(1) + ' cm' : '< 1 cm');
          const view = viewFrom(LA.add(LA.scale(G.enu.E, 0.9), LA.scale(G.enu.N, -0.5)));
          view.pitch += 0.15;
          const F = W.figure(fig, { title: '一步一步，修正猜测', legend: [['gold', '猜测 → 你'], ['violet', '到卫星的距离']] });
          const p = new Plot(F.body, {
            height: 270, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 15, center: LA.scale(G.X, 1.3) });
              earth(p, cam, G.R, { lines: 0.26 });
              IDX.forEach(i => {
                const s = G.sats[i];
                LA.line3(p, cam, [s, hist[hist.length - 1].x], { color: c.violet, width: 1, alpha: 0.35, dash: [3, 5], glow: false });
                LA.dot3(p, cam, s[0], s[1], s[2], { r: 4.5, color: c.ink });
                const [x, y] = cam.P(...s); p.labelPx(NUMC[i], x + 8, y - 9, { size: 12, color: c.ink2, bg: true });
              });
              LA.line3(p, cam, hist.map(h => h.x), { color: c.gold, width: 1.8, alpha: 0.8 });
              hist.forEach((h, i) => LA.dot3(p, cam, h.x[0], h.x[1], h.x[2], { r: i === hist.length - 1 ? 5.5 : 3.2, color: c.gold, ring: i === hist.length - 1 ? 2 : 0 }));
              const [bx, by] = cam.P(...G.X);
              p.px(cx => { cx.beginPath(); cx.arc(bx, by, 9, 0, TAU); cx.lineWidth = 1.2; cx.strokeStyle = c.ink2; cx.setLineDash([3, 3]); cx.stroke(); cx.setLineDash([]); });
              p.labelPx('北京', bx - 12, by + 14, { size: 11.5, color: c.ink2, align: 'right' });
            },
          });
          LA.orbit(p, view);
          const tape = el('div', { class: 'tape fix-tape' });
          F.body.appendChild(tape);
          const go = W.btn('迭代一步', () => step(), { kind: 'accent', small: true, icon: 'step' });
          const rs = W.btn('重来', () => reset(), { kind: 'quiet', small: true, icon: 'refresh' });
          const seg = W.seg([{ label: '从地心', value: 'center' }, { label: '从南极', value: 'pole' }], { value: start, onChange: v => { start = v; reset(); } });
          F.controls.append(go, rs, seg);
          function upd() {
            tape.innerHTML = '';
            hist.forEach((h, i) => tape.appendChild(el('div', { class: 'tp-line fix-u' + (i && i === hist.length - 1 ? ' fresh' : '') },
              el('span', { class: 'tp-k', html: U.tex('\\vec x_{' + i + '}') }),
              el('span', { class: 'tp-t', text: i ? '钟差估计 ' + (h.b * 1000).toFixed(3) + ' km' : (start === 'center' ? '起点：地心' : '起点：南极') + '，钟差猜 0' }),
              el('span', { class: 'tp-s', text: '离你 ' + fmtM(err(h)) }))));
            tape.scrollTop = tape.scrollHeight;
            go.disabled = hist.length > 7;
            p.request();
          }
          function explain() {
            const e = hist.map(err);
            const tmp = el('div');
            U.paras(tmp, [
              `误差大约每一步**平方**一次：${fmtM(e[0])} → ${fmtM(e[1])} → ${fmtM(e[2])} → ${fmtM(e[3])} → ${fmtM(e[4])}。离得近了以后，每一步正确的位数大约翻一倍：几步之内，就从一个很差的猜测走到了北京。`,
              '这是**牛顿法**（《瞬息》卷一第三章）：在猜测点附近用直线（这里是"平面"）代替弯曲的东西，一步一步逼近。线性代数负责每一步——解一个 $4\\times4$ 方程组。',
              '卫星多于 4 颗时，方程比未知数多，又各有误差，没有一个点同时满足所有方程，就改求"最接近"的那个：最小二乘（卷三）。方程组的行是 $(-\\vec u_i,\\,1)$：卫星在天上摆得好不好、这个矩阵是不是接近"压扁"，决定误差会被放大多少——第五章的精度因子。',
            ]);
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(x => after.appendChild(x));
          }
          reset();
        },
      },

      /* ================= 10 试炼 ================= */
      {
        id: 'trial', kind: 'boss', title: '终章试炼', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '终章试炼：十道题，把这一卷从头走一遍——从一支箭头、一列数，到矩阵、行列式、消元，一直到球面相减。',
            '**规则**：你有 **三颗心**，答错一题失去一颗；心耗尽，试炼失败，可以重来。答完第五题后有一次**补给**。最终剩下几颗心，就得几颗星。',
            '答完之后，就去亲手算出你的位置。',
          ]);
          const log = el('div');
          text.appendChild(log);

          const QS = [
            { q: '向量 $\\vec v=(3,\\,4,\\,12)$ 的长度是？', o: ['$13$', '$19$', '$12$', '$169$'], a: 0, e: '$|\\vec v|=\\sqrt{3^2+4^2+12^2}=\\sqrt{169}=13$：勾股定理用两次（第一章）。' },
            { q: '鸡 $=(1,2)$（一个头、两只脚），兔 $=(1,4)$。几只鸡加几只兔，凑出 $(35,\\,94)$？', o: ['鸡 23、兔 12', '鸡 12、兔 23', '鸡 20、兔 15', '鸡 25、兔 10'], a: 0, e: '$23(1,2)+12(1,4)=(35,\\,46+48)=(35,94)$。解方程组，就是问右边那一列能不能由左边几列凑出来（第二章）。' },
            { q: '矩阵 $\\begin{bmatrix}2&1\\\\0&3\\end{bmatrix}$ 把 $\\hat\\imath$ 送到哪里？', o: ['$(2,\\,0)$', '$(2,\\,1)$', '$(1,\\,3)$', '$(0,\\,3)$'], a: 0, e: '矩阵的第一列就是 $\\hat\\imath$ 的去向，第二列 $(1,3)$ 是 $\\hat\\jmath$ 的去向（第三章）。' },
            { q: '先做旋转 $R$，再做伸缩 $S$。合起来的矩阵是？', o: ['$SR$', '$RS$', '$S+R$', '$R^{-1}S$'], a: 0, e: '矩阵写在向量左边，先做的离向量近：$S(R\\vec x)=(SR)\\vec x$。而且 $SR$ 一般不等于 $RS$（第四章）。' },
            { q: '$\\det\\begin{bmatrix}3&1\\\\2&4\\end{bmatrix}=$？', o: ['$10$', '$14$', '$11$', '$-10$'], a: 0, e: '$ad-bc=3\\times4-1\\times2=10$：单位正方形的面积被放大 10 倍（第五章）。' },
            { q: '两个基站几乎在同一个方向上时，测距的一点误差会让定位误差……', o: ['变得很大', '变小', '不变', '变成 0'], a: 0, e: '指向两个基站的单位向量几乎共线，以它们为行的矩阵行列式接近 0，误差平行四边形被拉得又细又长（第五章，精度因子）。' },
            { q: '下面哪一种做法**会**改变方程组的解？', o: ['把一个方程乘 $0$', '交换两个方程', '把一个方程乘 $3$', '把一个方程加上另一个方程的 $2$ 倍'], a: 0, e: '乘 $0$ 把一个方程整个抹掉了，信息丢失。另外三种都可以倒回去，所以解不变（第六章）。' },
            { q: '$\\begin{bmatrix}2&1\\\\5&3\\end{bmatrix}^{-1}=$？', o: ['$\\begin{bmatrix}3&-1\\\\-5&2\\end{bmatrix}$', '$\\begin{bmatrix}3&1\\\\5&2\\end{bmatrix}$', '$\\begin{bmatrix}-3&1\\\\5&-2\\end{bmatrix}$', '$\\begin{bmatrix}2&-5\\\\-1&3\\end{bmatrix}$'], a: 0, e: '行列式 $2\\times3-1\\times5=1$，所以逆矩阵 $=\\frac11\\begin{bmatrix}3&-1\\\\-5&2\\end{bmatrix}$。乘回去验算得 $I$（第七章）。' },
            { q: '两个球面的方程相减，得到的是？', o: ['一张平面', '一个更小的球面', '一个点', '什么也得不到'], a: 0, e: '$x^2+y^2+z^2$ 两边一起消掉，只剩一次方程：一张平面，两个球面的交线圆就躺在上面（本章）。' },
            { q: '手机的钟不准。按本章"两两相减"的办法（未知数 $x,y,z,b$），至少要几颗卫星？', o: ['5 颗', '3 颗', '4 颗', '6 颗'], a: 0, e: '4 个未知数要 4 个方程；相减会用掉一个，所以要 5 颗卫星（本章）。' },
          ];
          const MAXH = 3;
          let qi = 0, hearts = MAXH, hints = 0, boonTaken = false, over = false, rightN = 0, told = false;
          const F = W.figure(fig, { title: '最后一块拼图之前' });
          const hEl = W.hearts(MAXH, hearts);
          const prog = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          F.extra.append(prog);
          const hintInfo = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          const head = el('div', { class: 'fix-trial-head' }, hEl, hintInfo);
          const areaEl = el('div', { class: 'fix-trial-body' });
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
            const row = el('div', { class: 'fix-boon-row' });
            const heal = el('button', { class: 'fix-boon', type: 'button', html: '<b>' + U.icon('heart') + ' 补给</b>恢复一颗心' + (hearts >= MAXH ? '（你的心是满的）' : '。') });
            const lens = el('button', { class: 'fix-boon', type: 'button', html: '<b>' + U.icon('hint') + ' 一面透镜</b>获得一次"排除提示"：在之后任意一题中去掉两个错误选项。' });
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
              el('p', { html: '十道题答对 <b>' + rightN + '</b> 道，剩下 <b>' + hearts + '</b> 颗心。' + (rightN === QS.length ? '十道全对——这一卷你读透了。' : '翻到下一页，去亲手算出你的位置。') }));
            r.appendChild(W.btn('再挑战一次', start, { small: true, kind: 'quiet', icon: 'refresh' }));
            areaEl.appendChild(r);
            if (!told) {
              told = true;
              const msg = W.callout(null, { kind: 'good', title: '试炼完成', text: '翻到下一页：5 颗卫星、一张只有加减乘除的草稿——算出你在哪里。' });
              if (!ctx.more([msg])) log.appendChild(msg);
            }
          }
          function start() { qi = 0; hearts = MAXH; hints = 0; boonTaken = false; over = false; rightN = 0; load(); }
          start();
        },
      },

      /* ================= 11 尾声：你在这里（纸带） ================= */
      {
        id: 'epilogue', kind: 'story', title: '你在这里',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到序章的那个蓝点。手机收到 5 颗卫星的信号：每颗都说了"我在哪里、现在几点"，手机由此量出 5 个伪距。八块拼图，已经到齐了七块。',
            '**第一步**，把 5 个球面方程 $(\\cb{\\rho_i}-\\cx b)^2=|\\vec s_i-\\cx{\\vec x}|^2$ 的第 2–5 个各减去第 1 个：平方项全部消掉，剩下 4 个一次方程、4 个未知数 $(\\cx x,\\cx y,\\cx z,\\cx b)$——一个 $4\\times4$ 的增广矩阵。',
            '**第二步**，高斯消元：每一步把某一行加上另一行的若干倍，把对角线下面的数一个个消成 $0$（第六章）。**第三步**，从最后一行往上回代。',
            '**第四步**，钟差 $b$ 除以光速，得到手机的钟快了多少；再把地心坐标换成纬度、经度，换到你脚下的东、北、天（第四章）。',
            '右边就是这张草稿。按"**下一步**"，一行一行往下算。',
          ]);
          const after = el('div');
          text.appendChild(after);

          const LIN = G.linear();
          const M0 = LIN.A.map((r, i) => [...r, LIN.y[i]]);
          const EL = LA.elim(M0);
          const n = 4;
          const VARS = ['x', 'y', 'z', 'b'];
          // 回代（只用加减乘除）
          const U4 = EL.M, XS = new Array(n);
          for (let i = n - 1; i >= 0; i--) { let s = U4[i][n]; for (let j = i + 1; j < n; j++) s -= U4[i][j] * XS[j]; XS[i] = s / U4[i][i]; }
          const POS = XS.slice(0, 3), LL = LA.latlon(POS), BMM = XS[3];
          const ENU = LA.enuBasis(LL.lat, LL.lon);
          const los = unit(LA.sub(G.sats[0], POS));
          const EL1 = Math.asin(LA.dot(los, ENU.U)) / D2R, AZ1 = (Math.atan2(LA.dot(los, ENU.E), LA.dot(los, ENU.N)) / D2R + 360) % 360;
          // 四则运算计数：|sᵢ|²（5×5）、ρᵢ²（5）、每个相减后的方程 11 次；消元第 c 列每行 1 + 2(n − c) 次；回代第 i 个 2(n − 1 − i) + 1 次
          const OPS_SUB = 25 + 5 + 11 * (n);
          const stepOps = s => 1 + 2 * (n - s.j);   // add：第 j 列（主元列 = j，因为不换行）
          const stages = [{ k: 'sub' }].concat(EL.steps.map(s => ({ k: 'elim', s })), [3, 2, 1, 0].map(v => ({ k: 'back', v })), [{ k: 'clock' }, { k: 'radius' }, { k: 'latlon' }]);
          let si = 0, ops = 0, mat = null, changed = -1, told = false;
          const lines = [];

          const F = W.figure(fig, { title: '一张只有加减乘除的草稿', legend: [['violet', '伪距 · 右边'], ['gold', '未知数'], ['green', '答案']] });
          const disp = el('div', { class: 'calc-disp' }, el('span', { class: 'cd-expr' }), el('span', { class: 'cd-val' }));
          const matEl = el('div', { class: 'fix-mat' });
          const tape = el('div', { class: 'tape fix-tape' });
          const keys = fixKeys(false);
          F.body.append(disp, matEl, tape, keys);
          const next = W.btn('下一步', () => step(true), { kind: 'accent', small: true, icon: 'step' });
          const all = W.btn('一口气算完', () => { while (si < stages.length) step(false); refresh(true); }, { kind: 'quiet', small: true });
          const again = W.btn('重来', () => reset(), { kind: 'quiet', small: true, icon: 'refresh' });
          F.controls.append(next, all, again);

          const line = (cls, k, t, s) => ({ cls, k, t, s });
          const R_ = i => 'R_{' + (i + 1) + '}';         // TeX
          const Rn = i => 'R' + sub(i + 1);               // 纯文本
          /** 增广矩阵的 TeX：x 绿、y 朱、z 蓝、b 金，右边紫；消成的 0 用灰；刚改过的一行右边标出 */
          function texAug(M, ch, note) {
            const cols = ['\\ci', '\\cj', '\\ck', '\\cx', '\\cb'];
            const rows = M.map(r => r.map((v, j) => (Math.abs(v) < 1e-12 ? '\\cm{0}' : cols[j] + '{' + tn(v, 3) + '}')).join(' & ')).join(' \\\\ ');
            const tag = M.map((_, i) => (i === ch ? '\\cm{\\leftarrow\\ ' + note + '}' : '\\phantom{\\leftarrow}')).join(' \\\\ ');
            return '\\left[\\begin{array}{cccc|c}' + rows + '\\end{array}\\right]\\begin{array}{l}' + tag + '\\end{array}';
          }
          function reset() {
            si = 0; ops = 0; mat = null; changed = -1; lines.length = 0;
            lines.push(line('tp-x', '', '5 颗卫星的位置与伪距（千公里，示意数据）', 'ρ'));
            G.sats.forEach((s, i) => lines.push(line('', '\\vec s_{' + (i + 1) + '}', '(' + s.map(v => fx(v, 3)).join(', ') + ')', 'ρ' + sub(i + 1) + ' = ' + G.rho[i].toFixed(6))));
            const key = keys.querySelector('[data-k="◎"]');
            if (key) { key.className = 'ck off fix-wide'; key.title = '你在这里：终章会点亮它'; }
            refresh(false);
          }
          function step(anim) {
            if (si >= stages.length) return;
            const st = stages[si++];
            changed = -1;
            if (st.k === 'sub') {
              mat = M0.map(r => r.slice());
              ops += OPS_SUB;
              lines.push(line('fix-op', '−', '方程 ②…⑤ 各减去方程 ①：平方项消掉', '4 × 4'));
            } else if (st.k === 'elim') {
              const s = st.s;
              mat = s.after.map(r => r.slice());
              changed = s.i;
              ops += stepOps(s);
              const was = s.before[s.i][s.j], pv = s.before[s.j][s.j];
              const par = v => (v < 0 ? '(' + fx(v, 3) + ')' : fx(v, 3));
              lines.push(line('fix-op', R_(s.i), Rn(s.i) + ' + ' + par(s.f) + ' × ' + Rn(s.j) + '　倍数 = −' + par(was) + ' ÷ ' + par(pv), fx(was, 3) + ' → 0'));
            } else if (st.k === 'back') {
              const v = st.v, row = U4[v];
              let expr = fx(row[n], 3);
              for (let j = v + 1; j < n; j++) expr += (row[j] > 0 ? ' − ' : ' + ') + Math.abs(row[j]).toFixed(2) + VARS[j];
              expr = (v < n - 1 ? '(' + expr + ')' : expr) + ' ÷ ' + (row[v] < 0 ? '(' + fx(row[v], 3) + ')' : fx(row[v], 3));
              ops += 2 * (n - 1 - v) + 1;
              lines.push(line('fix-u', '\\cx{' + VARS[v] + '}', expr, fx(XS[v], 6)));
            } else if (st.k === 'clock') {
              ops += 1;
              lines.push(line('fix-u', '\\delta t', 'b ÷ c = ' + (BMM * 1000).toFixed(3) + ' km ÷ ' + G.C.toFixed(3) + ' km/s', (BMM / G.C * 1e6).toFixed(4) + ' ms'));
            } else if (st.k === 'radius') {
              ops += 5;
              lines.push(line('fix-u', 'r', '√(x² + y² + z²)：离地心多远', (LL.r * 1000).toFixed(1) + ' km'));
            } else if (st.k === 'latlon') {
              lines.push(line('fix-ans', '◎', '纬度 = arcsin(z ÷ r)，经度 = arctan(y ÷ x)', fmtLL(LL)));
              lines.push(line('tp-x', '', '换到你脚下（东、北、天）：卫星① 在方位 ' + AZ1.toFixed(0) + '°、仰角 ' + EL1.toFixed(0) + '° 的天上', '北京'));
            }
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
            if (mat) {
              const st = stages[si - 1];
              const note = st && st.k === 'elim' ? R_(st.s.i) + (st.s.f < 0 ? '-' : '+') + tn(Math.abs(st.s.f), 3) + '\\,' + R_(st.s.j) : '';
              matEl.innerHTML = U.tex(texAug(mat, changed, note), false);
            } else matEl.innerHTML = '<div class="fix-mat-ph">方程 $(\\rho_i-b)^2=|\\vec s_i-\\vec x|^2$ 还是二次的。<br>按"下一步"：第 2–5 个减去第 1 个。</div>'.replace(/\$([^$]+)\$/g, (_, m) => U.tex(m));
            const [ex, val] = disp.children;
            const done = si >= stages.length;
            if (done) { ex.textContent = '共 ' + ops + ' 次加减乘除'; val.textContent = fmtLL(LL); }
            else if (si === 0) { ex.textContent = '还没开始'; val.textContent = '—'; }
            else {
              const st = stages[si - 1];
              ex.textContent = '第 ' + si + ' / ' + stages.length + ' 步 · ' + ops + ' 次加减乘除';
              val.textContent = st.k === 'back' ? VARS[st.v] + ' = ' + fx(XS[st.v], 6) : st.k === 'clock' ? 'δt = ' + (BMM / G.C * 1e6).toFixed(4) + ' ms' : st.k === 'radius' ? 'r = ' + (LL.r * 1000).toFixed(1) + ' km' : st.k === 'elim' ? '消去第 ' + (st.s.j + 1) + ' 列' : '4 × 4';
            }
            next.disabled = done; all.disabled = done;
          }
          function finish() {
            const key = keys.querySelector('[data-k="◎"]');
            if (key) { key.className = 'ck lit fix-wide fix-fresh'; key.title = '你在这里'; }
            if (told) return;
            told = true;
            const tmp = el('div');
            tmp.appendChild(W.callout(null, {
              kind: 'good', title: '终极问题 · 已解答',
              text: `解出 $\\cx x=${XS[0].toFixed(6)}$，$\\cx y=${XS[1].toFixed(6)}$，$\\cx z=${XS[2].toFixed(6)}$（千公里），钟差 $\\cx b=${(BMM * 1000).toFixed(3)}$ 千米，即手机的钟快了 ${(BMM / G.C * 1e6).toFixed(1)} 毫秒。离地心 ${(LL.r * 1000).toFixed(1)} 千米——正好在地面上：$$${LL.lat.toFixed(4)}^\\circ\\mathrm N,\\quad ${LL.lon.toFixed(4)}^\\circ\\mathrm E$$ 北京。`,
            }));
            U.paras(tmp, [
              `整张草稿一共只用了 ${ops} 次加减乘除（最后算离地心多远、换算经纬度，还要开方和反三角函数——《瞬息》说过，它们也只靠加减乘除算出来）。**◎ 定位**键亮了。`,
              '真实的手机还要再做几件事：用更精确的椭球地球、修正信号穿过电离层和大气时的延迟、同时用上十几颗卫星做最小二乘——但骨架就是你刚刚亲手做的这件事。',
            ]);
            tmp.appendChild(el('div', { class: 'btn-row' }, W.btn('收下最后一张卡', () => ctx.award('a8-fix'), { kind: 'primary', small: true, icon: 'cards' })));
            L.h(tmp, '全卷手记');
            [
              '**向量**：位置是一列数 $(x,y,z)$；两点的距离是差向量的长度 $|\\vec s-\\vec x|$。',
              '**线性组合**：解方程组，就是问右边那一列能不能由左边几列凑出来。',
              '**矩阵**：矩阵的列是 $\\hat\\imath,\\hat\\jmath,\\hat k$ 的去向；$A\\vec x=\\vec b$ 问的是"哪个 $\\vec x$ 被送到 $\\vec b$"。',
              '**矩阵乘法**：$AB$ 是先做 $B$ 再做 $A$；两个旋转相乘，把地心坐标换成你脚下的东、北、天。',
              '**行列式**：面积（体积）的倍数；接近 $0$ 时，一点测距误差被放大成很大的位置误差。',
              '**消元**：三种行变换不改变解，化成三角形再回代——四个未知数也只用加减乘除。',
              '**逆与秩**：满秩才有唯一解；伪距只取到 1 米，位置就偏几十米。',
              '**定位**：球面两两相减变成平面，钟差当作第四个未知数；5 颗卫星，一个 $4\\times4$ 方程组，你在这里。',
            ].forEach(t => tmp.appendChild(el('ul', { class: 'note-1' }, el('li', { html: U.md(t) }))));
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
          }
          reset();
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：你在这里',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '每颗卫星只给出一个距离，而距离的方程是二次的。两个方程**相减**，平方项消掉，二次变成一次：圆变成直线，球面变成平面。',
              `手机的钟不准，就把钟差 $b$ 当作第四个未知数。5 颗卫星、4 个相减后的方程、4 个未知数：一次高斯消元，你就在地图上了——${fmtLL(SOL_LL)}，北京；手机的钟快了 ${DT_MS.toFixed(1)} 毫秒。`,
              '终极问题有了答案。八块拼图全部到齐，**◎ 定位**键亮了。',
            ],
            extra(t) { t.appendChild(el('div', { class: 'fig calc-mini' }, fixKeys(true))); },
            notes: [
              '**圆 / 球面相减**：$|\\vec x-\\vec s_2|^2=r_2^2$ 减去 $|\\vec x-\\vec s_1|^2=r_1^2$，平方项消掉，剩下 $2(\\vec s_2-\\vec s_1)\\cdot\\vec x=\\dots$：一条直线 / 一张平面。',
              '**两个交点**：三个球面交于两点，一个在地面，一个远在太空；第四个方程把它钉死。',
              '**伪距**：$\\rho_i=|\\vec s_i-\\vec x|+b$，$b=c\\,\\delta t$；平方后两两相减，$b$ 也只以一次方出现。$x,y,z,b$ 四个未知数 → 5 颗卫星。',
              '**应用**：S−P 时间差定震中；相对论让卫星钟每天快约 38 微秒，出厂时就要调慢；一串位置向量相减，得到候鸟的速度。',
              '**迭代**：真实的接收机多从一个猜测出发，每一步解一个线性方程组（牛顿法），卫星多时用最小二乘。',
            ],
            next: '卷二《不变》：网页的重要性取决于链接它的网页有多重要——Google 怎样给几十亿个网页排名？答案藏在一类特别的向量里：矩阵作用在它身上，它的方向不变，只是伸缩。它叫**特征向量**。',
          });
        },
      },
    ],
  });
})();
