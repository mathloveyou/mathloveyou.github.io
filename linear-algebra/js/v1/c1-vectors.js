/* =========================================================
   《纵横》卷一 · 第一章 箭头与数组（向量）
   ---------------------------------------------------------
   幕表：
    1 stevin    · story              · 斯蒂文的一串球
    2 arrow     · lesson             · 有方向的量
    3 coords    · lesson             · 一列数                         → 卡 a1-vec
    4 ops       · lesson             · 加法与数乘                     → 卡 a1-ops
    5 film      · film               · 长镜头：箭头与坐标（js/v1/films/f1-vectors.js，插在 ops 之后）
    6 wind      · world（航空）      · 侧风中的飞机
    7 ant       · world（生物学）    · 沙漠蚂蚁的回家路
    8 rgb       · world（计算机）    · 颜色是三维向量
    9 length    · lesson             · 长度与距离（终极问题：到卫星的距离）→ 卡 a1-len
   10 rn        · lesson             · n 维向量（两节：ℝⁿ 的定义、运算律与竖条图 / 8×8 小图 = ℝ⁶⁴ 的点）→ 卡 a1-rn
   11 fourd     · deep               · 看见四维（三节：维数阶梯 / 4×4 旋转 + 透视投影 / 超平面切片）→ 卡 a1-4d
   12 triangle  · proof              · 两边之和大于第三边
   13 sail      · puzzle             · 帆船怎样逆风走
   14 quiz      · challenge（3 星）  · 向量小测（第 5 题是经济学的"一篮子价格"，第 6 题是 ℝ⁵ 中的距离）
   15 milestone · reward             · 里程碑：位置是一个向量
   色彩：î / 第一分量 / 东 绿 · ĵ / 第二分量 / 北 朱 · k̂ / 第三分量 / 天 蓝 · 输入向量、你的位置 金 · 结果、测得的距离 紫
         两支输入向量相加时，第一支绿、第二支朱（与矩阵的第一、二列同色），和为紫。
         rgb 一幕的立方体坐标轴用通道本色（红、绿、蓝），不用 î ĵ k̂ 色。
         rn、fourd 两幕：第 1、2、3 个分量 / x、y、z 方向绿、朱、蓝，第 4 个起（w 方向）墨色；截面、结果紫。
   规格见 zongheng/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const D2R = Math.PI / 180;

  Book.card({ id: 'a1-vec', chapter: 'vectors', name: '向量', formula: '\\vec v=\\begin{bmatrix}v_1\\\\v_2\\\\v_3\\end{bmatrix}=v_1\\hat\\imath+v_2\\hat\\jmath+v_3\\hat k', desc: '同一个向量有两张脸：一支有大小、有方向的箭头，一列数。平移箭头，向量不变。' });
  Book.card({ id: 'a1-ops', chapter: 'vectors', name: '加法与数乘', formula: '\\vec a+\\vec b=\\begin{bmatrix}a_1+b_1\\\\a_2+b_2\\end{bmatrix},\\ \\ c\\,\\vec v=\\begin{bmatrix}cv_1\\\\cv_2\\end{bmatrix}', desc: '加法：首尾相接，或平行四边形的对角线；对应分量相加。数乘：伸缩 $c$ 倍，$c<0$ 时掉头。' });
  Book.card({ id: 'a1-len', chapter: 'vectors', name: '长度与距离', formula: '|\\vec v|=\\sqrt{v_1^2+v_2^2+v_3^2}', desc: '勾股定理用两次。两点之间的距离是差向量的长度 $|\\vec s-\\vec x|$——手机到卫星有多远，就这样算。' });
  Book.card({ id: 'a1-rn', chapter: 'vectors', name: 'n 维向量', formula: '\\vec v=(v_1,\\dots,v_n)\\in\\mathbb R^n,\\ \\ |\\vec v|=\\sqrt{v_1^2+\\cdots+v_n^2}', desc: '一列 $n$ 个数。加法、数乘逐分量做，运算律照旧；长度与距离是勾股定理一用再用。一张 8×8 的小图就是 $\\mathbb R^{64}$ 里的一个点。' });
  Book.card({ id: 'a1-4d', chapter: 'vectors', name: '四维立方体', formula: 'f_k(n)=\\binom nk2^{\\,n-k}', desc: '$n$ 维立方体有 $2^n$ 个顶点、$n2^{n-1}$ 条棱；四维：16 顶点、32 棱、24 个正方形、8 个立方体胞。四维里转、投影到三维、用超平面切片，都能"看见"它。' });

  if (!document.getElementById('css-z1-vectors')) {
    document.head.appendChild(el('style', { id: 'css-z1-vectors', text: [
      '.z1v-eq { padding: 8px 16px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 15px; line-height: 1.5; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z1v-eq .katex { font-size: 1.02em; }',
      '.z1v-eq .katex-display { margin: 0; }',
      '.z1v-q .num-input { margin: .2em 0 .4em; }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const snap = (v, s = 0.5) => Math.round(v / s) * s;
  const tn = (v, d = 2) => LA.fmt(v, d).replace('−', '-');
  /** 一列数的 TeX：mac 为宏名或宏名数组（每个分量一个） */
  const colTex = (v, mac, d = 2) => '\\begin{bmatrix}' + v.map((x, i) => { const m = Array.isArray(mac) ? mac[i] : mac; const t = tn(x, d); return m ? m + '{' + t + '}' : t; }).join('\\\\') + '\\end{bmatrix}';
  /** 线性组合的 TeX：3\,î − 2\,ĵ */
  function lin(cs, macs, bases, d = 2) {
    let s = '';
    cs.forEach((v, i) => {
      const a = LA.fmt(Math.abs(v), d), term = (macs[i] ? macs[i] + '{' + a + '}' : a) + '\\,' + bases[i];
      s += (i === 0 ? (v < 0 ? '-' : '') : (v < 0 ? '-' : '+')) + term;
    });
    return s;
  }
  const pairTxt = (v, d = 1) => '(' + v.map(x => LA.fmt(x, d)).join(', ') + ')';
  /** 方位角：0° 正北，顺时针 */
  function bearing(dx, dy) { let b = Math.atan2(dx, dy) / D2R; if (b < 0) b += 360; return b; }
  function bearingText(dx, dy) {
    if (Math.hypot(dx, dy) < 1e-9) return '—';
    const b = bearing(dx, dy), r = x => LA.fmt(x, 1), near = x => Math.abs(b - x) < 0.05;
    if (near(0) || near(360)) return '正北';
    if (near(90)) return '正东';
    if (near(180)) return '正南';
    if (near(270)) return '正西';
    if (b < 90) return '北偏东 ' + r(b) + '°';
    if (b < 180) return '南偏东 ' + r(180 - b) + '°';
    if (b < 270) return '南偏西 ' + r(b - 180) + '°';
    return '北偏西 ' + r(360 - b) + '°';
  }
  /** 图框里、控件上方的一行算式 */
  function eqStrip(F) { const e = el('div', { class: 'z1v-eq' }); F.el.insertBefore(e, F.controls); return e; }
  /** ctx.more 接手不了时自己追加 */
  function more(ctx, text, els) { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); }

  /* ---------- 三维小工具（LA.cam 正交投影，画在 Plot 上） ---------- */
  const P3 = (cam, q) => cam.P(q[0], q[1], q[2] || 0);
  const toW = (p, cam, q) => { const P = P3(cam, q); return [p.ix(P[0]), p.iy(P[1])]; };
  function seg3(p, cam, a, b, o) { const A = P3(cam, a), B = P3(cam, b); p.seg(p.ix(A[0]), p.iy(A[1]), p.ix(B[0]), p.iy(B[1]), o); }
  function vec3(p, cam, a, b, o) { LA.arrow3(p, cam, [a[0], a[1], a[2] || 0], [b[0], b[1], b[2] || 0], o); }
  function tex3(p, cam, key, src, q, o = {}) { const P = P3(cam, q); p.texPx(key, src, P[0] + (o.dx || 0), P[1] + (o.dy || 0), o); }
  /** 直角记号：在 c 处，沿单位方向 u1、u2 各走 s */
  function corner3(p, cam, c, u1, u2, s, o) {
    const a = [c[0] + u1[0] * s, c[1] + u1[1] * s, c[2] + u1[2] * s];
    const b = [a[0] + u2[0] * s, a[1] + u2[1] * s, a[2] + u2[2] * s];
    const d = [c[0] + u2[0] * s, c[1] + u2[1] * s, c[2] + u2[2] * s];
    seg3(p, cam, a, b, o); seg3(p, cam, b, d, o);
  }
  function floorGrid(p, cam, R, o = {}) {
    const st = { color: Theme.c.ink2, width: 1, alpha: o.alpha != null ? o.alpha : 0.12, glow: false };
    for (let k = -R; k <= R; k++) { seg3(p, cam, [k, -R, 0], [k, R, 0], st); seg3(p, cam, [-R, k, 0], [R, k, 0], st); }
  }
  const unit = v => { const n = Math.hypot(...v) || 1; return v.map(x => x / n); };

  /* ---------- n 维小工具（rn、fourd 两幕用） ---------- */
  /** 第 i 个分量 / 第 i 个方向的颜色名：前三个绿、朱、蓝，第 4 个起墨色 */
  const compName = i => ['green', 'accent', 'blue'][i] || 'ink2';
  const compCol = i => C()[compName(i)];
  const binom = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  /** n 维立方体的 k 维面的个数 */
  const faceCount = (n, k) => binom(n, k) * Math.pow(2, n - k);
  /** 四维立方体 [-1,1]^4：16 个顶点，32 条棱 [a, b, 方向] */
  const TV = Array.from({ length: 16 }, (_, m) => [0, 1, 2, 3].map(j => ((m >> j) & 1 ? 1 : -1)));
  const TE = [];
  for (let m = 0; m < 16; m++) for (let j = 0; j < 4; j++) if (!((m >> j) & 1)) TE.push([m, m | (1 << j), j]);
  const DW = 3;                                            // 透视：眼睛在 w 轴上 w = 3 处
  const proj4 = q => { const f = DW / (DW - q[3]); return [q[0] * f, q[1] * f, q[2] * f]; };
  /** 在第 i、j 两个坐标张成的平面里转角 t 的 4×4 旋转矩阵 */
  const rot4 = (i, j, t) => { const R = LA.eye(4), c = Math.cos(t), s = Math.sin(t); R[i][i] = c; R[j][j] = c; R[i][j] = -s; R[j][i] = s; return R; };
  /** 按深度（远的先画）画一组三维线段：segs = [[A, B, o], …] */
  function segsByDepth(p, cam, segs) {
    segs.map(s => [s, (P3(cam, s[0])[2] + P3(cam, s[1])[2]) / 2]).sort((a, b) => a[1] - b[1]).forEach(([s]) => seg3(p, cam, s[0], s[1], s[2]));
  }
  /** 一组共面的点（三维）绕质心排好次序；n 是面的大致法向 */
  function orderFace(pts, n) {
    const g = pts.reduce((s, q) => LA.add(s, q), [0, 0, 0]).map(v => v / pts.length);
    const nn = unit(n);
    let e1 = LA.sub(pts[0], g);
    e1 = unit(LA.sub(e1, LA.scale(nn, LA.dot(e1, nn))));
    const e2 = LA.cross(nn, e1);
    return pts.slice().sort((a, b) => { const da = LA.sub(a, g), db = LA.sub(b, g); return Math.atan2(LA.dot(da, e2), LA.dot(da, e1)) - Math.atan2(LA.dot(db, e2), LA.dot(db, e1)); });
  }
  const pushUniq = (arr, q) => { if (!arr.some(r => r.reduce((s, v, i) => s + Math.abs(v - q[i]), 0) < 1e-7)) arr.push(q); };
  /** 超平面 x+y+z+w = c 切 [0,1]^4：截面的顶点（超平面里的三维坐标）与各面 */
  const HB = [[1, 1, -1, -1], [1, -1, 1, -1], [1, -1, -1, 1]].map(r => r.map(x => x / 2));   // 超平面里的一组标准正交基
  function slice4(c) {
    const pts = [];
    TE.forEach(([a, b]) => {
      const A = TV[a].map(x => (x + 1) / 2), B = TV[b].map(x => (x + 1) / 2);
      const t = c - A.reduce((s, x) => s + x, 0);         // 棱上坐标和从 s 变到 s + 1
      if (t < -1e-9 || t > 1 + 1e-9) return;
      pushUniq(pts, A.map((x, i) => x + (B[i] - x) * U.clamp(t, 0, 1)));
    });
    const to3 = P => HB.map(h => h.reduce((s, x, i) => s + x * (P[i] - c / 4), 0));
    const faces = [];
    for (let i = 0; i < 4; i++) for (const val of [0, 1]) {
      const f = pts.filter(P => Math.abs(P[i] - val) < 1e-7).map(to3);
      if (f.length < 3) continue;
      const g = f.reduce((s, q) => LA.add(s, q), [0, 0, 0]);
      if (LA.norm(g) < 1e-9) continue;
      faces.push(orderFace(f, g));
    }
    return { V: pts.map(to3), faces };
  }
  /** 平面 x+y+z = c 切 [0,1]^3：截面多边形（以立方体中心为原点） */
  function slice3(c) {
    const pts = [];
    for (let m = 0; m < 8; m++) for (let j = 0; j < 3; j++) if (!((m >> j) & 1)) {
      const A = [0, 1, 2].map(k => (m >> k) & 1), t = c - A[0] - A[1] - A[2];
      if (t < -1e-9 || t > 1 + 1e-9) continue;
      const P = A.slice(); P[j] += U.clamp(t, 0, 1);
      pushUniq(pts, P.map(v => v - 0.5));
    }
    return pts.length >= 3 ? orderFace(pts, [1, 1, 1]) : pts;
  }
  /** 8×8 的黑白小图（示意）：'#' 亮、'.' 暗 */
  const glyph = rows => rows.join('').split('').map(ch => (ch === '#' ? 1 : 0));
  const DIGITS = {
    0: glyph(['..####..', '.##..##.', '.#....#.', '.#....#.', '.#....#.', '.#....#.', '.##..##.', '..####..']),
    1: glyph(['...##...', '..###...', '.#.##...', '...##...', '...##...', '...##...', '...##...', '.######.']),
    7: glyph(['.######.', '......#.', '.....##.', '....##..', '...##...', '...#....', '..##....', '..#.....']),
  };

  Book.chapter({
    id: 'vectors',
    title: '箭头与数组',
    subtitle: '向量',
    blurb: '同一个向量有两张脸：一支有方向的箭头，一列数。',
    question: "只说\"离卫星 2 万公里\"还不够，还得说往哪边。**位置、位移、力、颜色——怎样用一个对象同时说清大小和方向？**",
    outro: '向量既是箭头，也是一列数。你的位置是一个向量，你到卫星的距离，是两个向量之差的长度。',
    scenes: [
      /* ================= 1 叙事：斯蒂文的一串球 ================= */
      {
        id: 'stevin', kind: 'story', title: '斯蒂文的一串球',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1586 年，荷兰数学家、工程师斯蒂文（Simon Stevin）出版了一本讲杠杆、重心与斜面的书——《静力学原理》。书里有一幅后来很出名的图：一串 14 颗一样重的球，像项链一样挂在一个三角形上。',
            '三角形一边的坡比另一边长一倍：长坡上躺着 4 颗球，短坡上躺着 2 颗，下面松松地垂着 8 颗。4 颗会不会把 2 颗拉过去，让整串链子转起来？',
            '斯蒂文的回答是：不会。要是链子会自己转，转过一颗球的距离之后，样子和原来一模一样——那它就会永远转下去，成了永动机。所以它一定静止不动。',
            '下面垂着的 8 颗左右对称，剪掉也不影响平衡。于是：**长坡上的 4 颗，正好拉得住短坡上的 2 颗。**坡越缓，每颗球沿着坡往下"溜"的劲就越小。',
            '他还把一颗球受的重力拆成两份：一份{i|沿着坡面往下拉}，一份{j|压在坡面上}。**力不只有大小，还有方向**；要拆开、要合起来，都得连方向一起算。这幅图下面，斯蒂文写了一句："Wonder en is gheen wonder"——奇妙，却并不神秘。',
            '右图可以拖动三角形的金色顶点，改变坡度：两边坡上的球数跟着变，可两边沿坡往下拉的力始终相等，链子从不自己转起来。',
            '把"有大小、有方向"的量写成一个能计算的数学对象，又过了两百多年：1843 年，哈密顿（William Rowan Hamilton）发明四元数，并给其中的一部分起名"向量"（vector，拉丁文原意是"运载者"）；19 世纪 80 年代，吉布斯（Josiah Willard Gibbs）与亥维赛（Oliver Heaviside）把它整理成今天物理课本里的样子。',
            '这一章就从这种"带方向的量"讲起。手机定位要算的正是这样的对象：你的位置、卫星的位置，都是"从地心出发，往某个方向，走某个距离"。',
          ]);

          const BL = [-3.2, 0], BR = [2.2, 0], CH = BR[0] - BL[0];
          const AP0 = [1.0066, 2];                       // 左坡长恰好是右坡的两倍
          const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
          const NB = 14, NF = 48;
          const PER = NB * dist(AP0, BR) / 2;            // 链长：14 个球距
          let ap = Array.isArray(ctx.state.ap) ? ctx.state.ap.slice() : AP0.slice();
          let shift = 0, spin = null;
          const festArc = f => { let s = 0, px = BR[0], py = 0; for (let i = 1; i <= NF; i++) { const u = i / NF, x = BR[0] - CH * u, y = -4 * f * u * (1 - u); s += Math.hypot(x - px, y - py); px = x; py = y; } return s; };
          /** 链子的形状：右坡、下垂的一段（抛物线，长度凑够）、左坡 */
          function geom(a) {
            const lL = dist(BL, a), lR = dist(a, BR), Lf = PER - lL - lR;
            let lo = 0, hi = 9;
            for (let k = 0; k < 44; k++) { const m = (lo + hi) / 2; if (festArc(m) < Lf) lo = m; else hi = m; }
            const f = (lo + hi) / 2, F = [], cum = [0];
            for (let i = 0; i <= NF; i++) { const u = i / NF; F.push([BR[0] - CH * u, -4 * f * u * (1 - u)]); if (i) cum.push(cum[i - 1] + dist(F[i - 1], F[i])); }
            return { lL, lR, F, cum, fl: cum[NF], T: lR + cum[NF] + lL };
          }
          const allowed = a => { const s = PER - dist(BL, a) - dist(a, BR); return s <= 10.2 && s >= CH + 0.5; };
          /** 沿链子走 s 处的那颗球（坡上的球垫高半径，躺在坡面上） */
          function bead(g, s, r) {
            const T = g.T;
            s = ((s % T) + T) % T;
            if (s < g.lR) {
              const d = [(BR[0] - ap[0]) / g.lR, (BR[1] - ap[1]) / g.lR], k = Math.min(1, Math.min(s, g.lR - s) / (1.3 * r));
              return { q: [ap[0] + d[0] * s - d[1] * r * k, ap[1] + d[1] * s + d[0] * r * k], side: 'R' };
            }
            s -= g.lR;
            if (s < g.fl) {
              let i = 1;
              while (i < NF && g.cum[i] < s) i++;
              const t = (s - g.cum[i - 1]) / ((g.cum[i] - g.cum[i - 1]) || 1), a = g.F[i - 1], b = g.F[i];
              return { q: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], side: 'H' };
            }
            s -= g.fl;
            const d = [(ap[0] - BL[0]) / g.lL, (ap[1] - BL[1]) / g.lL], k = Math.min(1, Math.min(s, g.lL - s) / (1.3 * r));
            return { q: [BL[0] + d[0] * s - d[1] * r * k, BL[1] + d[1] * s + d[0] * r * k], side: 'L', s };
          }

          const F = W.figure(fig, { title: '斯蒂文的球链', legend: [['gold', '重力'], ['green', '沿坡'], ['accent', '压向坡面']] });
          const p = new Plot(F.body, {
            xmin: -4.4, xmax: 3.6, ymin: -4.5, ymax: 3.4, equal: true, grid: false, axes: false, height: 370,
            draw(p) {
              const c = C(), g = geom(ap), sp = g.T / NB, r = sp * 0.38;
              const al = Math.atan2(ap[1], ap[0] - BL[0]), be = Math.atan2(ap[1], BR[0] - ap[0]);
              p.poly([BL, ap, BR], { fill: Theme.a('ink2', .08), color: Theme.a('ink2', .6), width: 1.4, glow: false });
              p.path(g.F, { color: Theme.a('ink2', .22), width: 1, glow: false });
              p.arc(BL[0], BL[1], 0.75, 0, al, { color: Theme.a('ink2', .55), width: 1, glow: false });
              p.arc(BR[0], BR[1], 0.75, Math.PI - be, Math.PI, { color: Theme.a('ink2', .55), width: 1, glow: false });
              p.tex('al', '\\alpha', BL[0] + 0.98 * Math.cos(al / 2), 0.98 * Math.sin(al / 2), { color: 'muted', size: 14 });
              p.tex('be', '\\beta', BR[0] - 0.98 * Math.cos(be / 2), 0.98 * Math.sin(be / 2), { color: 'muted', size: 14 });
              let pick = null, best = Infinity;
              for (let k = 0; k < NB; k++) {
                const b = bead(g, (k + 0.5 + shift) * sp, r);
                const hang = b.side === 'H';
                p.circle(b.q[0], b.q[1], r, { fill: hang ? Theme.a('muted', .5) : Theme.a('ink2', .88), color: c.panel, width: 1.2, glow: false });
                if (b.side === 'L' && Math.abs(b.s - g.lL / 2) < best) { best = Math.abs(b.s - g.lL / 2); pick = b.q; }
              }
              // 一颗球的重力，拆成沿坡与垂直坡面两份
              if (pick) {
                p.group(spin ? 0.18 : 1, () => {
                  const G = [0, -1.35], t = [(BL[0] - ap[0]) / g.lL, (BL[1] - ap[1]) / g.lL];
                  const k = G[0] * t[0] + G[1] * t[1], A = [k * t[0], k * t[1]], N = [G[0] - A[0], G[1] - A[1]];
                  const [x, y] = pick;
                  p.seg(x + A[0], y + A[1], x + G[0], y + G[1], { color: Theme.a('ink2', .5), width: 1, dash: [3, 4] });
                  p.seg(x + N[0], y + N[1], x + G[0], y + G[1], { color: Theme.a('ink2', .5), width: 1, dash: [3, 4] });
                  p.vec(x, y, G[0], G[1], { color: c.gold, width: 2.6 });
                  p.vec(x, y, A[0], A[1], { color: c.green, width: 2.6 });
                  p.vec(x, y, N[0], N[1], { color: c.accent, width: 2.6 });
                  p.label('重力', x + G[0], y + G[1], { dx: 8, dy: 6, size: 12, color: c.gold, bg: true });
                  p.label('沿坡', x + A[0], y + A[1], { dx: -8, dy: -12, align: 'right', size: 12, color: c.green, bg: true });
                });
              }
              p.labelPx('Wonder en is gheen wonder', p.W / 2, p.H - 16, { align: 'center', size: 12, serif: true, italic: true, color: c.muted });
            },
          });
          p.handle({
            get: () => ap,
            set: (x, y) => { const q = [U.clamp(x, -2.4, 1.6), U.clamp(y, 1.3, 2.9)]; if (allowed(q)) { ap = q; upd(); } },
            color: 'gold', onEnd: () => { ctx.state.ap = ap.slice(); ctx.save(); },
          });
          const btnSpin = W.btn('让链子转一格', () => {
            if (spin) return;
            spin = U.tween(1600, e => { shift = e; p.request(); }, () => { shift = 0; spin = null; p.request(); }, U.smoother);
          }, { small: true, icon: 'refresh' });
          const btnReset = W.btn('回到斯蒂文的图', () => { ap = AP0.slice(); ctx.state.ap = ap.slice(); ctx.save(); upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(btnSpin, btnReset);
          F.setCaption('拖动金色顶点（链子总长不变）。拉力按链长折算，每颗球一样重。转一格之后，链子的样子和原来一模一样。');
          const ro = W.readouts(fig);
          const rL = W.readout('左坡上的链子', { parent: ro });
          const rR = W.readout('右坡上的链子', { parent: ro });
          const rPL = W.readout('沿坡下拉 · 左', { parent: ro, color: 'green' });
          const rPR = W.readout('沿坡下拉 · 右', { parent: ro, color: 'green' });
          function upd() {
            const g = geom(ap), sp = g.T / NB;
            const al = Math.atan2(ap[1], ap[0] - BL[0]), be = Math.atan2(ap[1], BR[0] - ap[0]);
            rL.set(LA.fmt(g.lL / sp, 2) + ' 颗 · ' + LA.fmt(al / D2R, 1) + '°');
            rR.set(LA.fmt(g.lR / sp, 2) + ' 颗 · ' + LA.fmt(be / D2R, 1) + '°');
            rPL.set(U.fmt(g.lL / sp * Math.sin(al), 3, { fixed: true }));
            rPR.set(U.fmt(g.lR / sp * Math.sin(be), 3, { fixed: true }));
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：有方向的量 ================= */
      {
        id: 'arrow', kind: 'lesson', title: '有方向的量',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '"从这里出发，走 5 公里。"——走到哪里？往东走和往北走，到的是完全不同的地方；离出发点 5 公里的地方，围成整整一圈。**光有一个数不够，还得带上方向。**力、速度、风，还有手机要算的"你在哪"，都是这样的量。' });
          U.paras(text, [
            '既有大小、又有方向的量，叫作**向量**。画出来就是一支箭头：箭头的**长短**是大小，**指向**是方向。',
            '右图的{x|金色箭头}从尾（起点）指到头（终点）。拖动箭头的头，改变它的长短和指向；读数给出它有多长、朝哪个方向。灰色虚线圈上，是和它一样长的所有可能的终点。',
            '再拖动箭头的尾：整支箭头跟着平移，长短、指向都没变——**还是同一个向量**。淡金色的几支，是它刚才待过的地方。',
            '向量只记"往哪走、走多远"，不记"从哪出发"。从家门口往东北走 5 公里，和从学校往东北走 5 公里，是同一个向量。',
          ]);
          W.quiz(text, {
            q: '一架飞机从北京往正东飞 1000 公里，另一架从上海往正东飞 1000 公里。两段位移是不是同一个向量？',
            options: ['是：大小、方向都一样', '不是：起点不同', '不是：终点不同'],
            answer: 0,
            explain: '向量只看大小和方向。两段位移都是"往正东 1000 公里"，画在地图上是两支平行、等长的箭头——同一个向量，摆在不同的地方。（这里把地图当作平面。）',
            wrongExplain: '是同一个向量。向量只看大小和方向，不管起点：两支箭头平行、等长，就是同一个向量。（这里把地图当作平面。）',
          });

          let T = Array.isArray(ctx.state.T) ? ctx.state.T.slice() : [-3, -2];
          let H = Array.isArray(ctx.state.H) ? ctx.state.H.slice() : [0, 2];
          const ghosts = [];
          let from = null;
          const F = W.figure(fig, { title: '一支箭头：多远、往哪', legend: [['gold', '向量'], ['ink', '一样长的终点', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -6.5, xmax: 6.5, ymin: -4.6, ymax: 4.6, equal: true, height: 360, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), v = [H[0] - T[0], H[1] - T[1]], Lv = Math.hypot(v[0], v[1]);
              ghosts.forEach((g, i) => p.vec(g[0], g[1], v[0], v[1], { color: c.gold, width: 2, alpha: 0.14 + 0.05 * i, glow: false }));
              if (Lv > 0.05) p.circle(T[0], T[1], Lv, { color: Theme.a('ink2', .42), width: 1.2, dash: [5, 6] });
              p.dot(T[0], T[1], { color: c.ink2, r: 3.5 });
              p.vec(T[0], T[1], v[0], v[1], { color: c.gold, width: 3.2 });
              const cx = p.v.xmax - 0.75, cy = p.v.ymax - 1.1;
              p.arrow(cx, cy - 0.45, cx, cy + 0.45, { color: c.muted, width: 1.2, head: 7, glow: false });
              p.label('北', cx, cy + 0.45, { dy: -11, align: 'center', size: 11.5, color: c.muted });
              p.labelPx('每格 1 公里', 12, p.H - 14, { size: 11.5, color: c.muted });
            },
          });
          const save = () => { ctx.state.T = T.slice(); ctx.state.H = H.slice(); ctx.save(); };
          p.handle({
            get: () => T, color: 'ink2',
            set: (x, y) => {
              const nx = U.clamp(snap(x), -6, 6), ny = U.clamp(snap(y), -4.5, 4.5), dx = nx - T[0], dy = ny - T[1];
              if (!dx && !dy) return;
              const h2 = [H[0] + dx, H[1] + dy];
              if (Math.abs(h2[0]) > 6.5 || Math.abs(h2[1]) > 4.6) return;
              T = [nx, ny]; H = h2; upd();
            },
            onStart: () => { from = T.slice(); },
            onEnd: () => {
              if (from && (from[0] !== T[0] || from[1] !== T[1])) { ghosts.push(from); if (ghosts.length > 5) ghosts.shift(); }
              from = null; save(); p.request();
            },
          });
          p.handle({ get: () => H, set: (x, y) => { H = [U.clamp(snap(x), -6.5, 6.5), U.clamp(snap(y), -4.5, 4.5)]; upd(); }, color: 'gold', onEnd: save });
          F.setCaption('拖动金色的头：长短、指向都变。拖动白色的尾：整支箭头平移，向量不变。');
          const ro = W.readouts(fig);
          const rLen = W.readout('长度', { parent: ro, color: 'gold' });
          const rDir = W.readout('方向', { parent: ro, color: 'gold' });
          function upd() {
            const v = [H[0] - T[0], H[1] - T[1]];
            rLen.set(LA.fmt(Math.hypot(v[0], v[1]), 2) + ' 公里');
            rDir.set(bearingText(v[0], v[1]));
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：一列数 ================= */
      {
        id: 'coords', kind: 'lesson', title: '一列数',
        render(body, ctx) {
          /* ---- 二维 ---- */
          const A = L.split(body);
          W.why(A.text, { text: '箭头画在纸上一目了然，可手机的芯片里没有纸，只有数。**怎样把一支箭头变成几个数，交给计算机去算？**' });
          U.paras(A.text, [
            '在平面上铺一张方格，取两支"标准箭头"：向东一格的 {i|$\\hat\\imath$}，向北一格的 {j|$\\hat\\jmath$}。',
            '把箭头的尾放在原点。任何一支箭头都可以拆成两段：先往东走 $\\ci{v_1}$ 格，再往北走 $\\cj{v_2}$ 格。记下这两个数，箭头就确定了：',
          ]);
          W.keybox(A.text, {
            title: '向量 = 一列数',
            tex: '\\cx{\\vec v}=\\begin{bmatrix}\\ci{v_1}\\\\\\cj{v_2}\\end{bmatrix}=\\ci{v_1}\\,\\hat\\imath+\\cj{v_2}\\,\\hat\\jmath',
            note: '竖着写的一列数叫**列向量**，排版时也常横着写成 $(v_1,v_2)$。往西、往南走，分量就是负数。',
          });
          U.paras(A.text, ['拖动右图的金点：{i|绿色}与{j|朱色}两段分量跟着变，下面那一列数也跟着变。拖到左下方，看看负号出现在哪里。']);
          W.quiz(A.text, {
            q: '向量 $(-2,\\,3)$ 是哪一支箭头？',
            options: ['往西 2 格、往北 3 格', '往东 2 格、往南 3 格', '往北 2 格、往西 3 格', '往南 2 格、往东 3 格'],
            answer: 0, cols: 2,
            explain: '第一个数管东西（负数往西），第二个数管南北（正数往北）。次序不能乱：$(3,-2)$ 是另一支箭头。',
            onResult: () => ctx.award('a1-vec'),
          });

          let v = Array.isArray(ctx.state.v) ? ctx.state.v.slice() : [3, 2];
          const FA = W.figure(A.fig, { title: '箭头 ↔ 一列数', legend: [['green', '$v_1\\hat\\imath$ · 东'], ['accent', '$v_2\\hat\\jmath$ · 北'], ['gold', '$\\vec v$']] });
          const pa = new Plot(FA.body, {
            xmin: -5.5, xmax: 5.5, ymin: -4.2, ymax: 4.2, equal: true, height: 340, xstep: 1, ystep: 1,
            draw(p) {
              const c = C();
              p.vec(0, 0, 1, 0, { color: c.green, width: 3.4, alpha: 0.45 });
              p.vec(0, 0, 0, 1, { color: c.accent, width: 3.4, alpha: 0.45 });
              if (Math.abs(v[0]) > 1e-9 && Math.abs(v[1]) > 1e-9) p.seg(0, v[1], v[0], v[1], { color: Theme.a('ink2', .4), width: 1, dash: [4, 4] });
              if (Math.abs(v[0]) > 1e-9) p.vec(0, 0, v[0], 0, { color: c.green, width: 2.8 });
              if (Math.abs(v[1]) > 1e-9) p.vec(v[0], 0, 0, v[1], { color: c.accent, width: 2.8 });
              p.vec(0, 0, v[0], v[1], { color: c.gold, width: 3.2 });
              if (Math.abs(v[0]) > 0.6) p.tex('l1', '\\ci{' + tn(v[0], 1) + '\\,\\hat\\imath}', v[0] / 2, 0, { dy: v[1] >= 0 ? 15 : -15, size: 15 });
              if (Math.abs(v[1]) > 0.6) p.tex('l2', '\\cj{' + tn(v[1], 1) + '\\,\\hat\\jmath}', v[0], v[1] / 2, { dx: v[0] >= 0 ? 10 : -10, ax: v[0] >= 0 ? 0 : 1, size: 15 });
              p.tex('lv', '\\cx{\\vec v}', v[0], v[1], { dx: v[0] >= 0 ? 12 : -12, dy: v[1] >= 0 ? -12 : 12, ax: v[0] >= 0 ? 0 : 1, size: 16 });
            },
          });
          pa.handle({
            get: () => v, color: 'gold',
            set: (x, y) => { v = [U.clamp(snap(x), -5, 5), U.clamp(snap(y), -4, 4)]; updA(); },
            onEnd: () => { ctx.state.v = v.slice(); ctx.save(); ctx.award('a1-vec'); },
          });
          const eqA = eqStrip(FA);
          FA.setCaption('每格 1 个单位，金点停在半格上。半透明的两支短箭头是 $\\hat\\imath$ 与 $\\hat\\jmath$。');
          function updA() {
            const ln = (Math.abs(v[0]) < 1e-9 && Math.abs(v[1]) < 1e-9) ? '\\vec 0' : lin(v.filter(x => Math.abs(x) > 1e-9), ['\\ci', '\\cj'].filter((_, i) => Math.abs(v[i]) > 1e-9), ['\\hat\\imath', '\\hat\\jmath'].filter((_, i) => Math.abs(v[i]) > 1e-9), 1);
            eqA.innerHTML = U.tex('\\cx{\\vec v}=' + colTex(v, ['\\ci', '\\cj'], 1) + '=' + ln, false);
            pa.request();
          }
          updA();

          /* ---- 三维 ---- */
          const B = L.split(body);
          L.h(B.text, '三维：东、北、天');
          const s1 = LA.GPS.sats[0];
          U.paras(B.text, [
            '站在地面上，还能往上走：定位需要第三个方向。在你脚下取三支标准箭头：向东的 $\\ci{\\hat\\imath}$、向北的 $\\cj{\\hat\\jmath}$、朝天的 $\\ck{\\hat k}$。',
            '$$\\cx{\\vec v}=\\begin{bmatrix}\\ci{v_1}\\\\\\cj{v_2}\\\\\\ck{v_3}\\end{bmatrix}=\\ci{v_1}\\,\\hat\\imath+\\cj{v_2}\\,\\hat\\jmath+\\ck{v_3}\\,\\hat k$$',
            '右图三个滑块分别管东、北、天；拖动画面空白处，可以转动视角。从原点出发，依次往东、往北、往上走，最后到达金色箭头的头。',
            '卫星离你两万公里，用东北天不方便。卫星和手机都用**地心坐标**：原点在地心，第三根轴指向北极。终章要用的一颗卫星，位置就是一列三个数 $(' + s1.map(x => tn(x, 3)).join(',\\ ') + ')$，单位是千公里。',
            '一列数也不必只有三个。后面会看到：颜色是三个数，一张购物清单可以有十几个数；手机要解的未知数，加上钟差一共四个。',
          ]);
          const view = { yaw: -0.62, pitch: 0.42 };
          let w = Array.isArray(ctx.state.w) ? ctx.state.w.slice() : [2, 1.5, 2.5];
          const FB = W.figure(B.fig, { title: '东、北、天', legend: [['green', '东'], ['accent', '北'], ['blue', '天'], ['gold', '$\\vec v$']] });
          const pb = new Plot(FB.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 3.3, center: [0.2, 0.2, 0.9] });
              floorGrid(p, cam, 3);
              LA.axes3(p, cam, { len: 3.5, labels: ['东', '北', '天'], alpha: 0.55 });
              const a = [w[0], 0, 0], b = [w[0], w[1], 0];
              seg3(p, cam, [0, 0, 0], b, { color: Theme.a('ink2', .4), width: 1, dash: [4, 4] });
              if (Math.abs(w[0]) > 1e-9) vec3(p, cam, [0, 0, 0], a, { color: c.green, width: 2.8 });
              if (Math.abs(w[1]) > 1e-9) vec3(p, cam, a, b, { color: c.accent, width: 2.8 });
              if (Math.abs(w[2]) > 1e-9) vec3(p, cam, b, w, { color: c.blue, width: 2.8 });
              vec3(p, cam, [0, 0, 0], w, { color: c.gold, width: 3.2 });
              tex3(p, cam, 'lv', '\\cx{\\vec v}', w, { dx: 10, dy: -10, ax: 0, size: 16 });
            },
          });
          LA.orbit(pb, view);
          const eqB = eqStrip(FB);
          const mk = (i, lab, col) => W.slider({ label: lab, min: -3, max: 3, step: 0.5, value: w[i], color: col, onInput: x => { w[i] = x; updB(); }, onChange: () => { ctx.state.w = w.slice(); ctx.save(); ctx.award('a1-vec'); } });
          FB.controls.append(mk(0, '东 $v_1$', 'green'), mk(1, '北 $v_2$', 'accent'), mk(2, '天 $v_3$', 'blue'));
          function updB() {
            eqB.innerHTML = U.tex('\\cx{\\vec v}=' + colTex(w, ['\\ci', '\\cj', '\\ck'], 1), false);
            pb.request();
          }
          updB();
        },
      },

      /* ================= 4 讲解：加法与数乘 ================= */
      {
        id: 'ops', kind: 'lesson', title: '加法与数乘',
        render(body, ctx) {
          /* ---- 加法 ---- */
          const A = L.split(body);
          W.why(A.text, { text: '先往东北走一段，再往东南走一段——最后离出发点多远、在哪个方向？两段路各是一个向量。**我们需要一种把向量"加"起来的办法。**' });
          U.paras(A.text, [
            '走完 $\\ci{\\vec a}$ 再走 $\\cj{\\vec b}$：把 $\\vec b$ 的尾接在 $\\vec a$ 的头上，从起点直指终点的那支{b|紫色}箭头，就是它们的和 $\\cb{\\vec a+\\vec b}$。这叫**首尾相接**。',
            '换个次序，先走 $\\vec b$ 再走 $\\vec a$，到的是同一个地方：两条路线围成一个平行四边形，紫色的和是它的对角线。所以加法可以交换次序：$$\\ci{\\vec a}+\\cj{\\vec b}=\\cj{\\vec b}+\\ci{\\vec a}$$',
            '用坐标算更简单：**对应的分量相加**。东边的和东边的加，北边的和北边的加：$$\\cb{\\vec a+\\vec b}=\\begin{bmatrix}\\ci{a_1}+\\cj{b_1}\\\\\\ci{a_2}+\\cj{b_2}\\end{bmatrix}$$',
            '拖动两支箭头的头，看下面的算式；按"换个次序"，看平行四边形的另一半。',
          ]);
          let a = [3, 1], b = [-1, 2.5], k = 0, tw = null;
          const FA = W.figure(A.fig, { title: '首尾相接', legend: [['green', '$\\vec a$'], ['accent', '$\\vec b$'], ['violet', '$\\vec a+\\vec b$']] });
          const pa = new Plot(FA.body, {
            xmin: -4, xmax: 6, ymin: -3, ymax: 5, equal: true, height: 330, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), s = [a[0] + b[0], a[1] + b[1]];
              if (k > 0.01) p.poly([[0, 0], a, s, b], { fill: Theme.a('violet', .12 * k), stroke: false });
              p.group(k, () => {
                p.vec(0, 0, b[0], b[1], { color: c.accent, width: 2.4, alpha: 0.75 });
                p.vec(b[0], b[1], a[0], a[1], { color: c.green, width: 2.4, alpha: 0.75 });
              });
              p.vec(0, 0, a[0], a[1], { color: c.green, width: 3 });
              p.vec(a[0], a[1], b[0], b[1], { color: c.accent, width: 3 });
              p.vec(0, 0, s[0], s[1], { color: c.violet, width: 3.2 });
              p.tex('la', '\\ci{\\vec a}', a[0] / 2, a[1] / 2, { dx: 10, dy: 12, ax: 0, size: 16 });
              p.tex('lb', '\\cj{\\vec b}', a[0] + b[0] / 2, a[1] + b[1] / 2, { dx: 12, ax: 0, size: 16 });
              p.tex('ls', '\\cb{\\vec a+\\vec b}', s[0], s[1], { dx: 10, dy: -12, ax: 0, size: 15, bg: true });
            },
          });
          pa.handle({ get: () => a, set: (x, y) => { a = [U.clamp(snap(x), -3.5, 5.5), U.clamp(snap(y), -2.5, 4.5)]; updA(); }, color: 'green' });
          pa.handle({ get: () => [a[0] + b[0], a[1] + b[1]], set: (x, y) => { const s = [U.clamp(snap(x), -3.5, 5.5), U.clamp(snap(y), -2.5, 4.5)]; b = [s[0] - a[0], s[1] - a[1]]; updA(); }, color: 'accent' });
          const eqA = eqStrip(FA);
          const order = W.btn('换个次序', () => {
            const from = k, to = k > 0.5 ? 0 : 1;
            if (tw) tw.stop();
            tw = U.tween(700, e => { k = from + (to - from) * e; pa.request(); }, null, U.smoother);
          }, { small: true, icon: 'refresh' });
          FA.controls.append(order);
          function updA() {
            const s = [a[0] + b[0], a[1] + b[1]];
            eqA.innerHTML = U.tex(colTex(a, '\\ci', 1) + '+' + colTex(b, '\\cj', 1) + '=' + colTex(s, '\\cb', 1), false);
            pa.request();
          }
          updA();

          /* ---- 数乘 ---- */
          const B = L.split(body);
          L.h(B.text, '数乘：伸缩与掉头');
          U.paras(B.text, ['往同一个方向走两倍远，是 $2\\vec v$；走一半，是 $\\tfrac12\\vec v$。一个数 $c$ 乘一个向量，叫**数乘**：每个分量都乘 $c$。']);
          W.keybox(B.text, {
            title: '加法与数乘',
            tex: '\\cb{\\vec a+\\vec b}=\\begin{bmatrix}a_1+b_1\\\\a_2+b_2\\end{bmatrix},\\qquad \\cb{c\\,\\cx{\\vec v}}=\\begin{bmatrix}c\\,v_1\\\\c\\,v_2\\end{bmatrix}',
            note: '三维、更多维也一样：一个分量一个分量地加，一个分量一个分量地乘。',
          });
          U.paras(B.text, [
            '拖动滑块：$c>1$ 时箭头伸长，$0<c<1$ 时缩短；$c=0$ 时缩成一个点，叫**零向量** $\\vec 0$；$c<0$ 时箭头**掉头**，指向反面。',
            '所有的 $c\\vec v$ 都排在同一条过原点的直线上（虚线）。下一章的主角"线性组合"，就是把加法和数乘合起来用。',
          ]);
          W.quiz(B.text, {
            q: '$\\vec v=(2,\\,-1)$，那么 $-3\\vec v=$ ？',
            options: ['$(-6,\\,3)$', '$(6,\\,-3)$', '$(-6,\\,-3)$', '$(-1,\\,-4)$'],
            answer: 0, cols: 2,
            explain: '每个分量都乘 $-3$：$\\big(-3\\times2,\\ -3\\times(-1)\\big)=(-6,\\,3)$。箭头掉了头，长度变成原来的 3 倍。',
            onResult: () => ctx.award('a1-ops'),
          });
          let v = [2, 1], cs = 1.5, anim = null;
          const FB = W.figure(B.fig, { title: '伸缩与掉头', legend: [['gold', '$\\vec v$'], ['violet', '$c\\,\\vec v$']] });
          const pb = new Plot(FB.body, {
            xmin: -5, xmax: 5, ymin: -3.8, ymax: 3.8, equal: true, height: 320, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), cv = [cs * v[0], cs * v[1]], Lv = Math.hypot(v[0], v[1]) || 1, K = 14 / Lv;
              p.seg(-K * v[0], -K * v[1], K * v[0], K * v[1], { color: Theme.a('ink2', .35), width: 1, dash: [5, 6] });
              if (Math.abs(cs) < 0.025) p.dot(0, 0, { color: c.violet, r: 5.5 });
              else p.vec(0, 0, cv[0], cv[1], { color: c.violet, width: 3.4 });
              p.vec(0, 0, v[0], v[1], { color: c.gold, width: 2.2, alpha: 0.9 });
              p.tex('lv', '\\cx{\\vec v}', v[0], v[1], { dx: -10, dy: 14, ax: 1, size: 15 });
              if (Math.abs(cs) >= 0.025) p.tex('lc', '\\cb{' + tn(cs, 2) + '\\,\\vec v}', cv[0], cv[1], { dx: cv[0] >= 0 ? 10 : -10, dy: -12, ax: cv[0] >= 0 ? 0 : 1, size: 15, bg: true });
              else p.tex('lc', '\\cb{\\vec 0}', 0, 0, { dx: 10, dy: -12, ax: 0, size: 15, bg: true });
            },
          });
          pb.handle({ get: () => v, set: (x, y) => { const q = [U.clamp(snap(x), -4.5, 4.5), U.clamp(snap(y), -3.5, 3.5)]; if (q[0] || q[1]) { v = q; updB(); } }, color: 'gold' });
          const eqB = eqStrip(FB);
          const sl = W.slider({ label: '$c$', min: -3, max: 3, step: 0.05, value: cs, color: 'violet', onInput: x => { stop(); cs = x; updB(); } });
          const play = W.playBtn(on => {
            if (on) {
              let t = 0;
              anim = U.loop(dt => {
                t += dt;
                cs = 3 * Math.cos(t * 0.9);
                sl.value = cs; updB();
                if (t > 2 * Math.PI / 0.9) { cs = 3; sl.value = cs; updB(); stop(); return false; }
              });
            } else stop();
          }, { small: true, label: '演示' });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          FB.controls.append(sl, play);
          function updB() {
            const cv = [cs * v[0], cs * v[1]];
            eqB.innerHTML = U.tex('\\cb{' + tn(cs, 2) + '}\\,' + colTex(v, '\\cx', 1) + '=' + colTex(cv, '\\cb', 2), false);
            if (cs < -0.2) ctx.award('a1-ops');
            pb.request();
          }
          updB();
        },
      },

      /* ================= 6 应用：侧风中的飞机（航空） ================= */
      {
        id: 'wind', kind: 'world', tag: '航空', title: '侧风中的飞机',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '飞机是在**空气**里飞的。机头指向哪里、空速多大，决定了它相对空气怎么走；可空气本身也在动——那就是风。',
            '所以飞机对地面的速度，是两个向量之和：$$\\cb{\\vec v_{\\text{地}}}=\\cx{\\vec v_{\\text{空}}}+\\ck{\\vec w}$$机头方向的{x|空速}，加上{k|风}，得到真正的{b|航迹}。飞行员把这个三角形叫作**风三角**。',
            '有侧风时，机头对着目的地飞，飞机会被风吹偏。要让紫色的航迹正对目的地，机头必须偏向上风一侧——偏多少度？',
            '右图：目的地在正北 260 公里，空速 200 km/h（示意）。先用滑块选风向、风速，再拖动金色的机头，让紫色航迹对准目的地。',
          ]);
          W.callout(text, { kind: 'world', title: 'E6B 计算尺', text: '20 世纪 30 年代末，美国海军预备役飞行员道尔顿（Philip Dalton）设计了一种手持的风三角计算尺，后来定型为 E6B，据说第二次世界大战期间生产了 40 多万把。在它背面透明的转盘上点出风向、风速，配合滑板，就能读出修正角和地速——今天的飞行学员还要学用它。' });

          const TAS = 200, K = 1 / 50, DEST = 260;
          let wFrom = ctx.state.wf != null ? ctx.state.wf : 270, wSpd = ctx.state.ws != null ? ctx.state.ws : 50, hd = 0, solved = false;
          const wind = () => { const r = wFrom * D2R; return [-wSpd * Math.sin(r), -wSpd * Math.cos(r)]; };
          const air = () => [TAS * Math.sin(hd * D2R), TAS * Math.cos(hd * D2R)];
          const gnd = () => { const w = wind(), v = air(); return [v[0] + w[0], v[1] + w[1]]; };
          const PLANE = [[0, 0.95], [0.1, 0.8], [0.12, 0.25], [0.95, -0.05], [0.95, -0.2], [0.12, -0.08], [0.09, -0.6], [0.38, -0.78], [0.38, -0.9], [0, -0.84]];
          function planePts(th, s) {
            const f = [Math.sin(th), Math.cos(th)], r = [Math.cos(th), -Math.sin(th)];
            const all = PLANE.concat(PLANE.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
            return all.map(([x, y]) => [s * (x * r[0] + y * f[0]), s * (x * r[1] + y * f[1])]);
          }
          const F = W.figure(fig, { title: '风三角（示意）', legend: [['gold', '空速 · 机头'], ['blue', '风'], ['violet', '对地 · 航迹']] });
          const p = new Plot(F.body, {
            xmin: -4.3, xmax: 4.3, ymin: -1.3, ymax: 6.1, equal: true, height: 360, axes: false,
            draw(p) {
              const c = C(), w = wind(), v = air(), g = gnd();
              if (wSpd > 0) {
                for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
                  const x0 = -3.9 + i * 1.6 + (j % 2) * 0.8, y0 = -0.9 + j * 1.5;
                  p.vec(x0, y0, w[0] * K * 0.4, w[1] * K * 0.4, { color: c.blue, width: 1.2, head: 5, alpha: 0.25, glow: false });
                }
              }
              p.seg(0, 0, 0, DEST * K, { color: Theme.a('ink2', .45), width: 1.2, dash: [6, 6] });
              p.dot(0, DEST * K, { color: c.ink, r: 5.5 });
              p.label('目的地', 0, DEST * K, { dx: 10, dy: -2, size: 12, color: c.ink2 });
              if (g[1] > 1) {
                const k = DEST / g[1], X = g[0] * k * K;
                p.seg(0, 0, X, DEST * K, { color: Theme.a('violet', .6), width: 1.4, dash: [3, 5] });
                p.dot(X, DEST * K, { color: c.violet, r: 4 });
              }
              p.poly(planePts(hd * D2R, 0.62), { fill: Theme.a('ink2', .85), color: c.panel, width: 1, glow: false });
              p.vec(0, 0, v[0] * K, v[1] * K, { color: c.gold, width: 3 });
              if (wSpd > 0) p.vec(v[0] * K, v[1] * K, w[0] * K, w[1] * K, { color: c.blue, width: 2.6 });
              p.vec(0, 0, g[0] * K, g[1] * K, { color: c.violet, width: 3 });
              p.tex('lv', '\\cx{\\vec v_{\\text{空}}}', v[0] * K, v[1] * K, { dx: v[0] >= 0 ? -12 : 12, dy: -4, ax: v[0] >= 0 ? 1 : 0, ay: 1, size: 14 });
              if (wSpd > 0) p.tex('lw', '\\ck{\\vec w}', (v[0] + w[0] / 2) * K, (v[1] + w[1] / 2) * K, { dy: -12, size: 14 });
              p.tex('lg', '\\cb{\\vec v_{\\text{地}}}', g[0] * K / 2, g[1] * K / 2, { dx: g[0] >= 0 ? 12 : -12, ax: g[0] >= 0 ? 0 : 1, size: 14 });
              p.labelPx('箭头长度：1 小时飞多远', 12, p.H - 14, { size: 11.5, color: c.muted });
            },
          });
          p.handle({
            get: () => { const v = air(); return [v[0] * K, v[1] * K]; },
            set: (x, y) => { hd = U.clamp(snap(Math.atan2(x, y) / D2R, 0.5), -60, 60); upd(); },
            color: 'gold',
          });
          const sFrom = W.slider({
            label: '风从哪边来', min: 0, max: 355, step: 5, value: wFrom,
            fmt: x => { const nm = { 0: '北风', 45: '东北风', 90: '东风', 135: '东南风', 180: '南风', 225: '西南风', 270: '西风', 315: '西北风' }[x]; return x + '°' + (nm ? ' ' + nm : ''); },
            onInput: x => { wFrom = x; upd(); }, onChange: () => { ctx.state.wf = wFrom; ctx.save(); },
          });
          const sSpd = W.slider({ label: '风速', min: 0, max: 80, step: 5, value: wSpd, color: 'blue', fmt: x => x + ' km/h', onInput: x => { wSpd = x; upd(); }, onChange: () => { ctx.state.ws = wSpd; ctx.save(); } });
          F.controls.append(sFrom, sSpd);
          F.setCaption('拖动金色箭头的头来转机头。紫色虚线是照这样飞下去的航迹，落点就是你到达目的地纬度时的位置。');
          const ro = W.readouts(fig);
          const rH = W.readout('机头', { parent: ro, color: 'gold' });
          const rT = W.readout('航迹', { parent: ro, color: 'violet' });
          const rG = W.readout('地速', { parent: ro, color: 'violet' });
          const rO = W.readout('到达时偏离', { parent: ro });
          function upd() {
            const g = gnd(), w = wind();
            rH.set(bearingText(Math.sin(hd * D2R), Math.cos(hd * D2R)));
            rT.set(bearingText(g[0], g[1]));
            rG.set(LA.fmt(Math.hypot(g[0], g[1]), 0) + ' km/h');
            const off = g[1] > 1 ? g[0] * DEST / g[1] : NaN;
            rO.set(isFinite(off) ? LA.fmt(Math.abs(off), 1) + ' km' + (Math.abs(off) < 0.05 ? '' : off > 0 ? ' 偏东' : ' 偏西') : '—');
            p.request();
            if (!solved && wSpd >= 10 && Math.abs(w[0]) >= 5 && isFinite(off) && Math.abs(off) <= 3) {
              solved = true;
              const need = -Math.asin(w[0] / TAS) / D2R;
              more(ctx, text, [W.callout(null, {
                kind: 'good', title: '对准了',
                text: '机头偏了约 ' + LA.fmt(Math.abs(need), 1) + '°，地速 ' + LA.fmt(Math.hypot(g[0], g[1]), 0) + ' km/h。把每个速度拆成东、北两个分量：要正对北方飞，对地速度的东分量必须是 0，也就是 $$\\cx{v}\\sin\\theta+\\ck{w_1}=0,$$ $\\ck{w_1}$ 是风的东分量。这里的线性代数，就是**向量加法**，外加"东分量为零"这一个方程。顶风、顺风只改地速，只有侧风才需要偏机头。',
              })]);
            }
          }
          upd();
        },
      },

      /* ================= 7 应用：沙漠蚂蚁的回家路（生物学） ================= */
      {
        id: 'ant', kind: 'world', tag: '生物学', title: '沙漠蚂蚁的回家路',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '北非的盐碱荒漠白天热得发烫，一马平川，几乎没有可以认路的地标。沙漠箭蚁（Cataglyphis fortis）就在这里单独出门，寻找死去的小虫子当食物。',
            '它出门走的是一条弯弯曲曲的路，有时离巢一两百米。可一旦找到食物，它会掉过头，朝着巢穴**笔直**地跑回去。',
            '苏黎世大学的韦纳（Rüdiger Wehner）和同事研究了它几十年。蚂蚁靠的是**路径积分**：一路上不断把每一小段位移加起来，随时知道"家在哪个方向、有多远"。',
            '右图按"出门觅食"，看它随机走一趟；也可以点击地面，指定它下一段往哪走。{x|金色}是一段段位移，{b|紫色}是它心里的"回家向量"。按"回家"，看它笔直跑回去。',
            '这里的线性代数：**回家向量 = −（所有位移之和）**。加法可以随时加、不论次序，所以蚂蚁不必记住整条路，只要记两个数：一路累计往东走了多少、往北走了多少。',
          ]);
          W.callout(text, { kind: 'world', title: '把蚂蚁挪走', text: '研究者在食物旁把蚂蚁捉住，放进小瓶，搬到另一片空地上放走。它会朝"原来家的方向"跑出原来那么远，然后停下来，在一片根本没有巢的地方来回打转——它记的确实是一个向量，而不是一路的地标。按"挪走它"试试。' });
          W.callout(text, { kind: 'note', title: '它怎样量方向和距离', text: '方向靠天空的偏振光，像一个天然的罗盘；距离靠数步子：2006 年的一项实验给蚂蚁的腿接上"高跷"，它回家时就走过了头，把腿剪短，它就走不到家。1988 年的实验还发现，它做的其实是一种近似的加法，带着小小的系统误差——不过足以把它带到家门口附近。' });

          const NEST = [0, 0], SPEED = 24;
          let path = [[0, 0]], pos = [0, 0], dir = [0, 1], mode = 'idle', seg = 0, segT = 0;
          let homeTrail = [], tgt = null, homeInt = null, fict = null, rel = null, searchT = 0, told = false, walked = 0;
          function genPath() {
            for (let tries = 0; tries < 30; tries++) {
              const pts = [[0, 0]];
              let h = U.rand(0, 2 * Math.PI), x = 0, y = 0;
              const n = U.randint(11, 16);
              for (let i = 0; i < n; i++) {
                h += U.rand(-1, 1) * 1.1;
                const Lg = U.rand(5, 13);
                let nx = x + Lg * Math.sin(h), ny = y + Lg * Math.cos(h);
                if (Math.abs(nx) > 54 || Math.abs(ny) > 36) { h += Math.PI * 0.8; nx = x + Lg * Math.sin(h); ny = y + Lg * Math.cos(h); }
                nx = U.clamp(nx, -54, 54); ny = U.clamp(ny, -36, 36);
                pts.push([nx, ny]); x = nx; y = ny;
              }
              if (Math.hypot(x, y) > 24) return pts;
            }
            return [[0, 0], [20, 10], [28, 26]];
          }
          const legLen = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
          function trip(animate) {
            path = genPath(); homeTrail = []; homeInt = null; fict = null; rel = null; tgt = null;
            walked = 0;
            if (animate) { pos = [0, 0]; seg = 0; segT = 0; mode = 'out'; }
            else { pos = path[path.length - 1].slice(); seg = path.length - 1; mode = 'idle'; for (let i = 1; i < path.length; i++) walked += legLen(path[i - 1], path[i]); }
          }
          trip(false);

          const F = W.figure(fig, { title: '路径积分', legend: [['gold', '一段段位移'], ['violet', '回家向量']] });
          const p = new Plot(F.body, {
            xmin: -60, xmax: 60, ymin: -42, ymax: 42, equal: true, grid: false, axes: false, height: 360, cursor: 'crosshair',
            draw(p) {
              const c = C();
              // 巢
              p.circle(NEST[0], NEST[1], 2.4, { fill: Theme.a('ink2', .2), color: c.ink2, width: 1.4, glow: false });
              p.label('巢', NEST[0], NEST[1], { dx: 10, dy: 10, size: 12, color: c.ink2 });
              // 出门的路：走过的部分
              const done = mode === 'out' ? seg : path.length - 1;
              for (let i = 1; i <= done; i++) p.vec(path[i - 1][0], path[i - 1][1], path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], { color: c.gold, width: 1.7, head: 7, alpha: fict ? 0.35 : 0.85 });
              if (mode === 'out' && seg < path.length - 1) p.seg(path[seg][0], path[seg][1], pos[0], pos[1], { color: c.gold, width: 1.7 });
              if (mode !== 'out' && path.length > 1) { const f = path[path.length - 1]; p.rect(f[0] - 1.2, f[1] - 1.2, 2.4, 2.4, { fill: Theme.a('gold', .8), stroke: false }); }
              // 回家的足迹 / 挪走之后的足迹
              if (homeTrail.length > 1) p.path(homeTrail, { color: Theme.a('violet', .55), width: 1.4, dash: [2, 4] });
              if (fict) {
                p.circle(fict[0], fict[1], 2.4, { color: Theme.a('violet', .6), width: 1.2, dash: [3, 3] });
                p.label('"家"应该在这儿', fict[0], fict[1], { dx: 10, dy: -12, size: 11.5, color: c.violet, bg: true });
                p.seg(pos[0], pos[1], NEST[0], NEST[1], { color: Theme.a('ink2', .35), width: 1, dash: [5, 6] });
                if (rel) { p.circle(rel[0], rel[1], 1.6, { color: c.muted, width: 1.2 }); p.label('放下处', rel[0], rel[1], { dx: 9, dy: 10, size: 11.5, color: c.muted }); }
              }
              // 回家向量：蚂蚁心里记的
              const hv = homeVec();
              if (Math.hypot(hv[0], hv[1]) > 1) p.vec(pos[0], pos[1], hv[0], hv[1], { color: c.violet, width: 2.6, head: 10 });
              antGlyph(p, pos, dir, c);
              // 比例尺
              const x0 = 14, y0 = p.H - 16, Lp = p.sx(20);
              p.px(g => { g.strokeStyle = c.muted; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, y0 - 4); g.lineTo(x0, y0); g.lineTo(x0 + Lp, y0); g.lineTo(x0 + Lp, y0 - 4); g.stroke(); });
              p.labelPx('20 米', x0 + Lp / 2, y0 - 9, { align: 'center', size: 11, color: c.muted });
            },
          });
          function antGlyph(p, q, d, c) {
            const X = p.X(q[0]), Y = p.Y(q[1]), ang = Math.atan2(-d[1], d[0]);
            p.px(g => {
              g.translate(X, Y); g.rotate(ang);
              g.strokeStyle = c.ink; g.lineWidth = 1;
              g.beginPath();
              for (const lx of [-1.5, 0.5, 2.5]) { g.moveTo(lx, 0); g.lineTo(lx - 2, -5); g.moveTo(lx, 0); g.lineTo(lx - 2, 5); }
              g.stroke();
              g.fillStyle = c.ink;
              g.beginPath(); g.ellipse(-5, 0, 4.2, 3, 0, 0, Math.PI * 2); g.fill();
              g.beginPath(); g.ellipse(0.5, 0, 2.6, 1.8, 0, 0, Math.PI * 2); g.fill();
              g.beginPath(); g.ellipse(5, 0, 2.3, 2.1, 0, 0, Math.PI * 2); g.fill();
            });
          }
          /** 蚂蚁心里记的回家向量 */
          function homeVec() {
            if (homeInt) return homeInt;
            return [NEST[0] - pos[0], NEST[1] - pos[1]];
          }
          function moveToward(q, d) {
            const v = [q[0] - pos[0], q[1] - pos[1]], Lv = Math.hypot(v[0], v[1]);
            if (Lv < 1e-6) return 0;
            const s = Math.min(d, Lv);
            dir = [v[0] / Lv, v[1] / Lv];
            pos = [pos[0] + dir[0] * s, pos[1] + dir[1] * s];
            return s;
          }
          U.loop(dt => {
            if (mode === 'idle') return;
            let d = SPEED * dt;
            if (mode === 'out') {
              while (d > 1e-9 && seg < path.length - 1) {
                const s = moveToward(path[seg + 1], d);
                walked += s; d -= s;
                if (legLen(pos, path[seg + 1]) < 1e-6) seg++;
                if (s === 0) break;
              }
              if (seg >= path.length - 1) mode = 'idle';
            } else if (mode === 'home') {
              const s = moveToward(NEST, d); walked += s;
              homeTrail.push(pos.slice());
              if (legLen(pos, NEST) < 1e-6) { mode = 'idle'; path = [[0, 0]]; walked = 0; }
            } else if (mode === 'moved') {
              const s = moveToward(fict, d); walked += s;
              homeInt = [fict[0] - pos[0], fict[1] - pos[1]];
              homeTrail.push(pos.slice());
              if (legLen(pos, fict) < 1e-6) { mode = 'search'; searchT = 0; homeInt = [0, 0]; }
            } else if (mode === 'search') {
              searchT += dt;
              const t = searchT * 2.2, r = 1.5 + 1.6 * t;
              const q = [fict[0] + r * Math.cos(t * 2.1), fict[1] + r * Math.sin(t * 2.1)];
              dir = unit([q[0] - pos[0], q[1] - pos[1]]);
              pos = q; homeTrail.push(pos.slice());
              if (searchT > 3.2) {
                mode = 'idle';
                if (!told) {
                  told = true;
                  more(ctx, text, [W.callout(null, { kind: 'think', title: '一个平移过的"家"', text: '它把"回家向量"跑完了，却停在离真正的巢很远的地方，开始绕圈搜索。它并没有算错：从被放下的地方出发，回家向量指向的是一个**平移过的**家。向量只记方向和距离，不记起点。' })]);
                }
              }
            }
            upd();
          });
          p.pointer({
            down: (x, y) => {
              if (mode !== 'idle' || fict) return;
              const q = [U.clamp(x, -56, 56), U.clamp(y, -38, 38)];
              if (legLen(q, pos) < 1) return;
              if (legLen(path[path.length - 1], pos) > 1e-6) path = [pos.slice()];
              path.push(q); seg = path.length - 2; mode = 'out';
            },
          });
          const bTrip = W.btn('出门觅食', () => { trip(true); upd(); }, { small: true, icon: 'playbtn' });
          const bHome = W.btn('回家', () => {
            if (fict) { trip(false); upd(); return; }
            if (legLen(pos, NEST) < 1) return;
            homeTrail = [pos.slice()]; mode = 'home'; upd();
          }, { small: true, icon: 'undo' });
          const bMove = W.btn('挪走它', () => {
            if (fict || legLen(pos, NEST) < 10 || mode !== 'idle') return;
            homeInt = [NEST[0] - pos[0], NEST[1] - pos[1]];
            // 放到另一片空地：绕巢转过一个角度，保证"假想的家"仍在画面里
            let best = null;
            for (let k = 0; k < 24; k++) {
              const q = [U.rand(-50, 50), U.rand(-34, 34)], f = [q[0] + homeInt[0], q[1] + homeInt[1]];
              if (Math.abs(f[0]) > 52 || Math.abs(f[1]) > 34 || legLen(q, pos) < 25 || legLen(f, NEST) < 22) continue;
              best = q; break;
            }
            if (!best) return;
            pos = best; rel = best.slice(); fict = [pos[0] + homeInt[0], pos[1] + homeInt[1]];
            homeTrail = [pos.slice()]; mode = 'moved'; upd();
          }, { small: true, kind: 'quiet' });
          F.controls.append(bTrip, bHome, bMove);
          F.setCaption('点击地面，蚂蚁就往那里走一段。巢在中央；金色小方块是它找到的食物。');
          const ro = W.readouts(fig);
          const rW = W.readout('走过的路程', { parent: ro, color: 'gold' });
          const rD = W.readout('离巢直线距离', { parent: ro });
          const rV = W.readout('回家向量（东, 北）', { parent: ro, color: 'violet' });
          function upd() {
            const hv = homeVec();
            rW.set(LA.fmt(walked, 0) + ' 米');
            rD.set(LA.fmt(legLen(pos, NEST), 0) + ' 米');
            rV.set(pairTxt(hv, 0) + ' 米');
            bHome.setLabel(fict ? '重新开始' : '回家', fict ? 'refresh' : 'undo');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用：颜色是三维向量（计算机） ================= */
      {
        id: 'rgb', kind: 'world', tag: '计算机', title: '颜色是三维向量',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '凑近看手机屏幕，每个像素都是三盏小灯：红、绿、蓝。每盏灯的亮度用 0 到 255 之间的一个整数记录——**一个颜色就是一列三个数** $(R,G,B)$。',
            '三个数各有 256 种取法，一共 $256^3=16\\,777\\,216$ 种颜色。它们挤在一个立方体里：黑 $(0,0,0)$ 在一个角，白 $(255,255,255)$ 在对角。',
            '**调暗 = 数乘。**把 $(R,G,B)$ 乘 0.5，三盏灯一起减半：颜色的"色调"不变，只是变暗——沿着指向黑色那个角的直线走。乘大于 1 的数会变亮，直到某个分量顶到 255 被"截断"，这时就不再是单纯的数乘了，颜色也会跑偏。',
            '**混色 = 加权相加。**$$\\cb{\\vec c}=(1-t)\\,\\vec a+t\\,\\vec b$$ $t$ 从 0 走到 1，颜色沿着立方体里的一条线段，从 $\\vec a$ 走到 $\\vec b$。视频剪辑里两个画面的"叠化"，就是每个像素都做一次这样的加权相加。',
            '右图拖动立方体可以旋转。选一对颜色，拖动两个滑块：先混色，再调亮。',
          ]);
          W.callout(text, { kind: 'note', title: '一点说明', text: '严格地说，屏幕上的数值和人眼感到的亮度之间，还隔着一道叫"伽马"的换算；为了简单，这里把数值直接当作亮度。' });

          const PAIRS = {
            rb: { label: '红 · 蓝', a: [255, 0, 0], b: [0, 0, 255] },
            yc: { label: '黄 · 青', a: [255, 220, 0], b: [0, 200, 255] },
            og: { label: '橙 · 绿', a: [255, 140, 0], b: [40, 170, 60] },
          };
          let key = PAIRS[ctx.state.key] ? ctx.state.key : 'rb', t = 0.5, kb = 1;
          const view = { yaw: -0.78, pitch: 0.48 };
          const mix = () => { const A = PAIRS[key].a, B = PAIRS[key].b; return A.map((x, i) => Math.round((1 - t) * x + t * B[i])); };
          const raw = () => mix().map(x => kb * x);
          const clip = v => v.map(x => U.clamp(Math.round(x), 0, 255));
          const css = v => 'rgb(' + clip(v).join(',') + ')';
          const hex = v => '#' + clip(v).map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
          const CH3 = ['rgb(255,80,80)', 'rgb(80,230,110)', 'rgb(90,150,255)'];
          const F = W.figure(fig, { title: '颜色立方体' });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 370,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 0.92, center: [0.5, 0.5, 0.46], dy: -18 });
              const S = v => v.map(x => x / 255);
              const V = [];
              for (let k = 0; k < 8; k++) V.push([k & 1, (k >> 1) & 1, (k >> 2) & 1]);
              for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
                const d = i ^ j;
                if (d !== 1 && d !== 2 && d !== 4) continue;
                if (i === 0) seg3(p, cam, V[i], V[j], { color: CH3[d === 1 ? 0 : d === 2 ? 1 : 2], width: 2, glow: false });
                else seg3(p, cam, V[i], V[j], { color: Theme.a('ink2', .28), width: 1, glow: false });
              }
              V.forEach(q => LA.dot3(p, cam, q[0], q[1], q[2], { color: css(q.map(x => x * 255)), r: 4.5, glow: false }));
              const lab = (s, q, col, o) => { const P = P3(cam, q); p.labelPx(s, P[0] + (o.dx || 0), P[1] + (o.dy || 0), { size: 12.5, color: col, align: o.align || 'center' }); };
              lab('R', [1.12, 0, 0], CH3[0], {}); lab('G', [0, 1.12, 0], CH3[1], {}); lab('B', [0, 0, 1.12], CH3[2], {});
              lab('黑', [0, 0, 0], c.muted, { dx: -12, dy: 10 }); lab('白', [1, 1, 1], c.muted, { dx: 12, dy: -8 });
              const A = PAIRS[key].a, B = PAIRS[key].b, M = mix(), Rw = raw(), Kc = clip(Rw);
              seg3(p, cam, S(A), S(B), { color: Theme.a('ink2', .55), width: 1.2, dash: [4, 4] });
              // 过黑色角的直线：所有 kM
              const mx = Math.max(...M, 1), far = M.map(x => x / mx);
              seg3(p, cam, [0, 0, 0], far, { color: Theme.a('ink2', .3), width: 1, dash: [2, 5] });
              LA.dot3(p, cam, ...S(A), { color: css(A), r: 6 });
              LA.dot3(p, cam, ...S(B), { color: css(B), r: 6 });
              LA.dot3(p, cam, ...S(M), { color: css(M), r: 6.5 });
              const clipped = Rw.some(x => x > 255.5);
              if (clipped) {
                seg3(p, cam, S(Rw), S(Kc), { color: Theme.a('accent', .8), width: 1.2, dash: [3, 3] });
                const P = P3(cam, S(Rw));
                p.px(g => { g.strokeStyle = c.accent; g.lineWidth = 1.5; g.beginPath(); g.arc(P[0], P[1], 5, 0, Math.PI * 2); g.stroke(); });
              }
              if (Kc.some(x => x > 0)) vec3(p, cam, [0, 0, 0], S(Kc), { color: css(Kc), width: 3, glow: false });
              const lp = (s, q, o) => { const P = P3(cam, q); p.labelPx(s, P[0] + (o.dx || 10), P[1] + (o.dy || -10), { size: 12, color: c.ink2, bg: true, align: o.align || 'left' }); };
              lp('a', S(A), { dx: 10, dy: -10 }); lp('b', S(B), { dx: 10, dy: -10 });
              // 色块
              const sw = Math.min(46, p.W * 0.08), y0 = p.H - sw - 12;
              const box = (x, col, s) => p.px(g => { g.fillStyle = col; g.fillRect(x, y0, sw, sw); g.strokeStyle = Theme.a('ink2', .35); g.lineWidth = 1; g.strokeRect(x + .5, y0 + .5, sw - 1, sw - 1); p.labelPx(s, x + sw / 2, y0 - 9, { align: 'center', size: 11, color: c.muted }); });
              if (p.H >= 280) { box(12, css(A), 'a'); box(12 + sw + 8, css(M), '混合'); box(12 + 2 * (sw + 8), css(B), 'b'); }
              const bx = p.W - 12 - sw * 1.6;
              p.px(g => { g.fillStyle = css(Kc); g.fillRect(bx, y0 - sw * 0.6, sw * 1.6, sw * 1.6); g.strokeStyle = Theme.a('ink2', .35); g.strokeRect(bx + .5, y0 - sw * 0.6 + .5, sw * 1.6 - 1, sw * 1.6 - 1); });
              p.labelPx('× k', bx + sw * 0.8, y0 - sw * 0.6 - 9, { align: 'center', size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view);
          const seg = W.seg(Object.keys(PAIRS).map(k2 => ({ label: PAIRS[k2].label, value: k2 })), { value: key, onChange: v => { key = v; ctx.state.key = v; ctx.save(); upd(); } });
          const sT = W.slider({ label: '混合 $t$', min: 0, max: 1, step: 0.01, value: t, onInput: v => { t = v; upd(); } });
          const sK = W.slider({ label: '亮度 $k$', min: 0, max: 2, step: 0.01, value: kb, color: 'violet', onInput: v => { kb = v; upd(); } });
          F.controls.append(seg, sT, sK);
          F.setCaption('坐标轴的颜色就是通道本身的颜色。粗箭头从黑色的角指向最后的颜色 $k\\big((1-t)\\vec a+t\\vec b\\big)$；朱色小圈是被截断之前的位置。');
          const ro = W.readouts(fig);
          const rM = W.readout('混合 $(1-t)\\vec a+t\\vec b$', { parent: ro });
          const rK = W.readout('再乘 $k$', { parent: ro, color: 'violet' });
          const rH = W.readout('网页里的写法', { parent: ro });
          function upd() {
            const M = mix(), Rw = raw(), Kc = clip(Rw);
            rM.set(pairTxt(M, 0));
            rK.set(pairTxt(Kc, 0) + (Rw.some(x => x > 255.5) ? ' 截断' : ''));
            rH.set(hex(Kc));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 讲解：长度与距离 ================= */
      {
        id: 'length', kind: 'lesson', title: '长度与距离',
        render(body, ctx) {
          /* ---- 勾股定理两次 ---- */
          const A = L.split(body);
          W.why(A.text, { text: '到卫星有多远——手机真正测到的就是这个数。可它手里只有坐标：自己的三个数、卫星的三个数。**怎样从一列数算出箭头有多长？**' });
          U.paras(A.text, [
            '平面上，$\\vec v=(\\ci{v_1},\\cj{v_2})$ 的两段分量和箭头本身围成一个直角三角形。勾股定理：$|\\vec v|=\\sqrt{\\ci{v_1}^2+\\cj{v_2}^2}$。',
            '三维里用两次。先在地面上：东、北两段分量和虚线围成直角三角形，虚线长 $\\sqrt{\\ci{v_1}^2+\\cj{v_2}^2}$。再竖起来：虚线、朝天的 $\\ck{v_3}$ 和金色箭头，又围成一个直角三角形。',
          ]);
          W.keybox(A.text, {
            title: '向量的长度',
            tex: '|\\cx{\\vec v}|=\\sqrt{\\ci{v_1}^2+\\cj{v_2}^2+\\ck{v_3}^2}',
            note: '先把虚线的长度平方，正好是 $v_1^2+v_2^2$，根号套根号就消掉了。只有零向量的长度是 0。',
          });
          U.paras(A.text, ['右图一开始 $v_3=0$，箭头躺在地面上。把"天"的滑块往上拉，看第二个直角三角形立起来。']);
          W.numInput(A.text, {
            label: '算一算：$|(2,\\,3,\\,6)|=$', answer: 7, tol: 1e-3,
            okText: '✓ ' + U.md('$\\sqrt{4+9+36}=\\sqrt{49}=7$'),
            noText: () => '✗ ' + U.md('先把三个分量平方再相加，最后开方。'),
            onResult: (ok, v, tries) => { if (ok || tries >= 2) ctx.award('a1-len'); },
          });
          const view = { yaw: -0.55, pitch: 0.4 };
          let w = [3, 4, 0];
          const FA = W.figure(A.fig, { title: '勾股定理，用两次', legend: [['green', '东'], ['accent', '北'], ['blue', '天'], ['gold', '$\\vec v$']] });
          const pa = new Plot(FA.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 4.3, center: [0.6, 0.8, 1.4] });
              floorGrid(p, cam, 4, { alpha: 0.1 });
              LA.axes3(p, cam, { len: 4.6, labels: ['东', '北', '天'], alpha: 0.5 });
              const a = [w[0], 0, 0], b = [w[0], w[1], 0], O = [0, 0, 0];
              const dxy = Math.hypot(w[0], w[1]);
              if (Math.abs(w[0]) > 1e-9) vec3(p, cam, O, a, { color: c.green, width: 2.8 });
              if (Math.abs(w[1]) > 1e-9) vec3(p, cam, a, b, { color: c.accent, width: 2.8 });
              if (dxy > 1e-9 && Math.abs(w[2]) > 1e-9) seg3(p, cam, O, b, { color: c.ink2, width: 1.6, dash: [5, 4] });
              if (Math.abs(w[2]) > 1e-9) vec3(p, cam, b, w, { color: c.blue, width: 2.8 });
              vec3(p, cam, O, w, { color: c.gold, width: 3.2 });
              const st = { color: Theme.a('ink2', .7), width: 1, glow: false };
              if (Math.abs(w[0]) > 0.4 && Math.abs(w[1]) > 0.4) corner3(p, cam, a, [-Math.sign(w[0]), 0, 0], [0, Math.sign(w[1]), 0], 0.32, st);
              if (dxy > 0.4 && Math.abs(w[2]) > 0.4) corner3(p, cam, b, [-w[0] / dxy, -w[1] / dxy, 0], [0, 0, Math.sign(w[2])], 0.32, st);
              if (dxy > 0.8 && Math.abs(w[2]) > 1e-9) tex3(p, cam, 'ld', '\\sqrt{\\ci{' + tn(w[0], 1) + '}^2+\\cj{' + tn(w[1], 1) + '}^2}', [b[0] / 2, b[1] / 2, 0], { dy: 14, ay: 0, size: 13, bg: true });
              tex3(p, cam, 'lv', '|\\cx{\\vec v}|=' + LA.fmt(Math.hypot(...w), 3), [w[0] / 2, w[1] / 2, w[2] / 2], { dx: -10, dy: -8, ax: 1, ay: 1, size: 14, bg: true });
            },
          });
          LA.orbit(pa, view);
          const eqA = eqStrip(FA);
          const mk = (i, lab, col) => W.slider({ label: lab, min: -4, max: 4, step: 0.5, value: w[i], color: col, onInput: x => { w[i] = x; updA(); } });
          FA.controls.append(mk(0, '东 $v_1$', 'green'), mk(1, '北 $v_2$', 'accent'), mk(2, '天 $v_3$', 'blue'));
          const roA = W.readouts(A.fig);
          const rD = W.readout('地面上的虚线', { parent: roA });
          const rV = W.readout('$|\\vec v|$', { parent: roA, color: 'gold' });
          function updA() {
            const s2 = w[0] * w[0] + w[1] * w[1], s3 = s2 + w[2] * w[2];
            eqA.innerHTML = U.tex('|\\cx{\\vec v}|=\\sqrt{\\ci{' + tn(w[0], 1) + '}^2+\\cj{' + tn(w[1], 1) + '}^2+\\ck{' + tn(w[2], 1) + '}^2}=\\sqrt{' + tn(s3, 2) + '}\\approx' + tn(Math.sqrt(s3), 3), false);
            rD.set(U.fmt(Math.sqrt(s2), 3, { fixed: true }));
            rV.set(U.fmt(Math.sqrt(s3), 3, { fixed: true }));
            pa.request();
          }
          updA();

          /* ---- 两点之间的距离：到卫星有多远 ---- */
          const B = L.split(body);
          L.h(B.text, '两点之间的距离');
          const G = LA.GPS, X = G.X;
          const r1 = LA.norm(LA.sub(G.sats[0], X));
          U.paras(B.text, [
            '两个点相距多远？从 $\\cx{\\vec x}$ 指到 $\\vec s$ 的那支箭头是**差向量** $\\vec s-\\cx{\\vec x}$（因为 $\\cx{\\vec x}+(\\vec s-\\cx{\\vec x})=\\vec s$）。距离就是它的长度：',
            '$$\\cb{|\\vec s-\\cx{\\vec x}|}=\\sqrt{(s_1-x_1)^2+(s_2-x_2)^2+(s_3-x_3)^2}$$',
            '**回到终极问题。**右图是地球和北京上空的 5 颗卫星（示意数据，地心坐标，单位千公里）。选一颗卫星，看看手机离它多远。',
            '以第 1 颗为例：相减、平方、相加、开方，得到约 ' + LA.fmt(r1 * 1000, 0) + ' 公里。信号以光速走完这段路，要 ' + LA.fmt(r1 * 1000 / G.C * 1000, 1) + ' 毫秒。',
            '手机面对的却是反过来的难题：它测到了到每颗卫星的距离，不知道的是自己的 $\\cx{\\vec x}$——三个未知数藏在平方和的根号里。（手机的钟也不准，测到的距离还多出一段，第八章再说。）',
          ]);
          const sats = G.sats;
          const cen = LA.scale(sats.reduce((s, q) => LA.add(s, q), [0, 0, 0]), 0.5 / sats.length);
          const fit = Math.max(...sats.map(q => LA.norm(LA.sub(q, cen))), LA.norm(cen) + G.R) * 1.04;
          // 从东边看过去：北京所在的经线平面正对着读者，北京的地平线成了一条切线，卫星都在它上方
          const viewB = { yaw: -G.home.lon * D2R, pitch: 0.12 };
          const NB = G.enu.N;
          let si = 0;
          const FB = W.figure(B.fig, { title: '到卫星的距离（示意数据）', legend: [['gold', '你（北京）'], ['ink', '卫星'], ['violet', '$\\vec s-\\vec x$']] });
          const pb = new Plot(FB.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 340,
            draw(p) {
              const c = C(), cam = LA.camFit(p, viewB, { fit, center: cen });
              LA.globe(p, cam, G.R, { lat: 6, lon: 12, alpha: 0.28 });
              const O = [0, 0, 0];
              const H1 = LA.add(X, LA.scale(NB, 11)), H2 = LA.add(X, LA.scale(NB, -11));
              seg3(p, cam, H1, H2, { color: Theme.a('gold', .4), width: 1, dash: [6, 5] });
              const PH = P3(cam, LA.add(X, LA.scale(NB, 10.5)));
              p.labelPx('北京的地平线', PH[0] - 6, PH[1] - 8, { size: 11, color: c.muted, align: 'right' });
              seg3(p, cam, O, X, { color: Theme.a('gold', .55), width: 1.2, dash: [3, 4] });
              seg3(p, cam, O, sats[si], { color: Theme.a('ink2', .35), width: 1, dash: [3, 4] });
              sats.forEach((q, i) => {
                LA.dot3(p, cam, q[0], q[1], q[2], { color: c.ink2, r: i === si ? 6 : 4, alpha: i === si ? 1 : 0.55 });
                const P = P3(cam, q);
                p.labelPx(String(i + 1), P[0] + 9, P[1] - 9, { size: 12, color: i === si ? c.ink : c.muted, num: true });
              });
              vec3(p, cam, X, sats[si], { color: c.violet, width: 2.6 });
              LA.dot3(p, cam, X[0], X[1], X[2], { color: c.gold, r: 5 });
              const PX = P3(cam, X), PO = P3(cam, O);
              p.labelPx('北京', PX[0] - 10, PX[1] + 12, { size: 12, color: c.gold, align: 'right', bg: true });
              p.labelPx('地心', PO[0], PO[1] + 14, { size: 11, color: c.muted, align: 'center' });
              const mid = LA.scale(LA.add(X, sats[si]), 0.5), PM = P3(cam, mid);
              p.texPx('ld', '\\cb{' + LA.fmt(LA.norm(LA.sub(sats[si], X)) * 1000, 0) + '\\ \\text{km}}', PM[0] + 10, PM[1], { ax: 0, size: 14, bg: true });
            },
          });
          LA.orbit(pb, viewB);
          const eqB = eqStrip(FB);
          const sg = W.seg(sats.map((_, i) => ({ label: '卫星 ' + (i + 1), value: i })), { value: si, onChange: v => { si = v; updB(); ctx.award('a1-len'); } });
          FB.controls.append(sg);
          FB.setCaption('从东边看过去，金色虚线是北京的地平线，5 颗卫星都在它上方。拖动画面可以转动。球形地球，半径 6371 km；卫星离地心约 26 560 km。');
          const roB = W.readouts(B.fig);
          const rS = W.readout('$\\vec s-\\vec x$（千公里）', { parent: roB, color: 'violet' });
          const rR = W.readout('距离', { parent: roB, color: 'violet' });
          const rT = W.readout('光要走', { parent: roB });
          function updB() {
            const d = LA.sub(sats[si], X), r = LA.norm(d);
            eqB.innerHTML = U.tex('\\cb{|\\vec s_' + (si + 1) + '-\\cx{\\vec x}|}=\\sqrt{(' + d.map(x => tn(x, 3)).join(')^2+(') + ')^2}=' + tn(r, 3) + '\\ \\text{千公里}', false);
            rS.set('(' + d.map(x => LA.fmt(x, 3)).join(', ') + ')');
            rR.set(LA.fmt(r * 1000, 0) + ' km');
            rT.set(LA.fmt(r * 1000 / G.C * 1000, 2) + ' ms');
            pb.request();
          }
          updB();
        },
      },

      /* ================= 10 讲解：n 维向量 ================= */
      {
        id: 'rn', kind: 'lesson', title: 'n 维向量',
        render(body, ctx) {
          /* ---- ℝⁿ：n 根竖条 ---- */
          const A = L.split(body);
          W.why(A.text, { text: '一张 28×28 的手写数字图片有 784 个像素，每个像素一个灰度值（MNIST 数据集，LeCun 等人 1998 年整理）；一张血常规化验单有十几项指标；一个基金的持仓清单上有几百只股票。**"一列数"天然不止三个。**箭头画不出来了——加法、数乘、长度还算得动吗？' });
          U.paras(A.text, ['把一列数的长度放开，什么都不用改：']);
          W.keybox(A.text, {
            title: '定义 · n 维向量',
            tex: '\\mathbb R^n=\\left\\{\\vec v=\\begin{bmatrix}v_1\\\\ v_2\\\\ \\vdots\\\\ v_n\\end{bmatrix}\\;\\middle|\\;v_1,\\dots,v_n\\in\\mathbb R\\right\\}',
            note: '$v_i$ 叫 $\\vec v$ 的第 $i$ 个**分量**；两个向量相等，指对应分量全都相等。$\\mathbb R^2$ 是平面，$\\mathbb R^3$ 是空间；$\\mathbb R^{784}$ 里的一个点，就是一张手写数字图片。',
          });
          W.keybox(A.text, {
            title: '定义 · 运算、长度与距离（逐分量）',
            tex: '\\begin{gathered}\\vec u+\\vec v=\\begin{bmatrix}u_1+v_1\\\\ \\vdots\\\\ u_n+v_n\\end{bmatrix},\\qquad c\\,\\vec v=\\begin{bmatrix}cv_1\\\\ \\vdots\\\\ cv_n\\end{bmatrix}\\\\[4pt] |\\vec v|=\\sqrt{v_1^2+v_2^2+\\cdots+v_n^2},\\qquad d(\\vec u,\\vec v)=|\\vec u-\\vec v|\\end{gathered}',
            note: '零向量 $\\vec 0=(0,\\dots,0)$，负向量 $-\\vec v=(-1)\\vec v$，减法 $\\vec u-\\vec v=\\vec u+(-\\vec v)$。长度公式就是勾股定理一次接一次地用下去。',
          });
          W.keybox(A.text, {
            title: '定理 · 运算律（对任意 $\\vec u,\\vec v,\\vec w\\in\\mathbb R^n$ 与实数 $c,d$）',
            tex: '\\begin{aligned}&\\vec u+\\vec v=\\vec v+\\vec u, &&(\\vec u+\\vec v)+\\vec w=\\vec u+(\\vec v+\\vec w),\\\\ &\\vec v+\\vec 0=\\vec v, &&\\vec v+(-\\vec v)=\\vec 0,\\\\ &c(\\vec u+\\vec v)=c\\vec u+c\\vec v, &&(c+d)\\vec v=c\\vec v+d\\vec v,\\\\ &c(d\\vec v)=(cd)\\vec v, &&1\\,\\vec v=\\vec v.\\end{aligned}',
            note: '**证明**：每一条都逐分量看。例如交换律两边的第 $i$ 个分量分别是 $u_i+v_i$ 与 $v_i+u_i$，由实数加法的交换律相等；其余七条同理，都归结为实数的运算律。',
          });
          U.paras(A.text, ['**例** 在 $\\mathbb R^5$ 中，$\\vec u=(1,-2,0,3,1)$，$\\vec v=(2,1,-1,0,2)$。求 $\\vec u+\\vec v$、$2\\vec u-\\vec v$、$|\\vec u|$，以及两点的距离。']);
          W.steps(A.text, [
            '$\\vec u+\\vec v=(1+2,\\ -2+1,\\ 0-1,\\ 3+0,\\ 1+2)=(3,-1,-1,3,3)$。',
            '$2\\vec u-\\vec v=(2-2,\\ -4-1,\\ 0+1,\\ 6-0,\\ 2-2)=(0,-5,1,6,0)$。',
            '$|\\vec u|=\\sqrt{1^2+(-2)^2+0^2+3^2+1^2}=\\sqrt{15}\\approx3.873$。',
            '$\\vec u-\\vec v=(-1,-3,1,3,-1)$，所以 $d(\\vec u,\\vec v)=\\sqrt{1+9+1+9+1}=\\sqrt{21}\\approx4.583$。',
          ]);
          U.paras(A.text, ['右图把每个分量画成一根竖条：前三个分量照旧用{i|绿}、{j|朱}、{k|蓝}，第 4 个起用墨色。拖动竖条的顶端改分量，滑块改维数 $n$ 与倍数 $c$。$c=-1$ 时，最下面一行是 $\\vec u-\\vec v$，它的长度就是两点的距离。']);
          W.numInput(A.text, {
            label: '算一算：$\\mathbb R^9$ 中 $(1,1,\\dots,1)$ 的长度 $=$', answer: 3, tol: 1e-3,
            okText: '✓ ' + U.md('$\\sqrt{1+1+\\cdots+1}=\\sqrt 9=3$。一般地，$n$ 维单位立方体的对角线长 $\\sqrt n$：维数越高，对角线越长。'),
            noText: () => '✗ ' + U.md('九个分量都是 1：平方、相加、开方。'),
            onResult: (ok, v, tries) => { if (ok || tries >= 2) ctx.award('a1-rn'); },
          });

          const st = ctx.state;
          let n = st.n || 6, cc = 1;
          const u = Array.isArray(st.u) ? st.u.slice() : [2, 1, -1, 3, 0, 2, -2, 1, 1, -1, 2, 0];
          const v = Array.isArray(st.v) ? st.v.slice() : [1, -2, 2, 1, -1, 1, 1, -1, 2, 1, -1, 1];
          const RY = [0, -9, -18.6], BH = 3.6;            // 三行竖条的基线；结果一行略高
          const res = () => u.map((x, i) => x + cc * v[i]);
          const save = () => { st.n = n; st.u = u.slice(); st.v = v.slice(); ctx.save(); };
          const FA = W.figure(A.fig, { title: '$n$ 个分量，$n$ 根竖条', legend: [['green', '$v_1$'], ['accent', '$v_2$'], ['blue', '$v_3$'], ['ink', '$v_4,v_5,\\dots$'], ['violet', '结果']] });
          const pa = new Plot(FA.body, {
            xmin: -2.1, xmax: n + 0.15, ymin: -23.4, ymax: 4.4, grid: false, axes: false, height: 360,
            draw(p) {
              const c = C(), r = res();
              const sgn = cc < 0 ? '-' : '+', mag = LA.fmt(Math.abs(cc), 2);
              const rows = [[u, '\\vec u', 0], [v, '\\vec v', 0], [r, '\\cb{\\vec u' + sgn + (mag === '1' ? '' : mag) + '\\vec v}', 1]];
              rows.forEach(([vals, lab, out], k) => {
                const y0 = RY[k], bh = out ? BH * 1.25 : BH;
                if (out) p.rect(-0.08, y0 - bh, n + 0.16, 2 * bh, { fill: Theme.a('violet', .06), color: Theme.a('violet', .32), width: 1, glow: false });
                p.seg(0, y0, n, y0, { color: c.axis, width: 1, glow: false });
                for (let i = 0; i < n; i++) {
                  const val = vals[i], h = U.clamp(val, -bh, bh), nm = compName(i);
                  if (Math.abs(val) > 1e-9) p.rect(i + 0.2, y0, 0.6, h, { fill: Theme.a(nm, out ? .45 : .72), color: out ? c.violet : compCol(i), width: out ? 1.4 : 1.1, glow: false });
                  if (Math.abs(val) > bh) p.label('…', i + 0.5, y0 + h, { dy: val > 0 ? -7 : 9, align: 'center', size: 11, color: c.muted });
                  p.label(LA.fmt(val, 2), i + 0.5, y0 + (val >= 0 ? -0.15 : 0.15), { dy: val >= 0 ? 13 : -13, align: 'center', size: n > 9 ? 9.5 : 11, color: c.muted, num: true });
                }
                p.tex('row' + k, lab, -1.05, y0, { size: out ? 13 : 16 });
              });
              for (let i = 0; i < n; i++) p.label(String(i + 1), i + 0.5, RY[2] - BH * 1.25, { dy: 12, align: 'center', size: 10.5, color: compCol(i), num: true });
            },
          });
          [u, v].forEach((arr, k) => {
            for (let i = 0; i < 12; i++) {
              pa.handle({
                get: () => [i + 0.5, RY[k] + arr[i]], hidden: () => i >= n, color: compName(i), r: 6,
                set: (x, y) => { const q = U.clamp(Math.round(y - RY[k]), -3, 3); if (q !== arr[i]) { arr[i] = q; upd(); } },
                onEnd: () => { save(); if (n > 3) ctx.award('a1-rn'); },
              });
            }
          });
          const eqA = eqStrip(FA);
          const sn = W.slider({ label: '维数 $n$', min: 2, max: 12, step: 1, value: n, onInput: x => { n = x; pa.setView(-2.1, n + 0.15, -23.4, 4.4); upd(); }, onChange: () => { save(); if (n > 3) ctx.award('a1-rn'); } });
          const sc = W.slider({ label: '倍数 $c$', min: -2, max: 2, step: 0.5, value: cc, color: 'violet', onInput: x => { cc = x; upd(); } });
          FA.controls.append(sn, sc);
          FA.setCaption('分量取 −3 到 3 的整数；超出画框的竖条用"…"示意。');
          const roA = W.readouts(A.fig);
          const rU = W.readout('$|\\vec u|$', { parent: roA });
          const rV = W.readout('$|\\vec v|$', { parent: roA });
          const rR = W.readout('$|\\vec u+c\\vec v|$', { parent: roA, color: 'violet' });
          function upd() {
            const r = res().slice(0, n), nu = Math.hypot(...u.slice(0, n)), nv = Math.hypot(...v.slice(0, n)), nr = Math.hypot(...r);
            const sq = r.map(x => (x < 0 ? '(' + tn(x, 1) + ')' : tn(x, 1)) + '^2').join('+');
            const mg = LA.fmt(Math.abs(cc), 1);
            eqA.innerHTML = U.tex('\\cb{\\vec u' + (cc < 0 ? '-' : '+') + (mg === '1' ? '' : mg) + '\\vec v}=(' + r.map(x => tn(x, 1)).join(',') + '),\\quad |\\cdot|=\\sqrt{' + sq + '}\\approx' + tn(nr, 3), false);
            rU.set(U.fmt(nu, 3, { fixed: true }));
            rV.set(U.fmt(nv, 3, { fixed: true }));
            rR.set(U.fmt(nr, 3, { fixed: true }) + (cc === -1 ? ' = 距离' : ''));
            pa.request();
          }
          upd();

          /* ---- 一张图 = 64 维的一个点 ---- */
          const B = L.split(body);
          L.h(B.text, '一张小图，一列 64 个数');
          U.paras(B.text, [
            '右图是一张 8×8 的黑白小图：亮的像素记 1，暗的记 0。一行接一行读下来——第 $r$ 行第 $s$ 列的像素记作第 $8(r-1)+s$ 个分量——整张图就**摊成了一列 64 个数**，$\\mathbb R^{64}$ 里的一个点。',
            '这样一来，"两张图像不像"就成了"两个点离得远不远"。对黑白图，差向量的每个分量是 0 或 ±1，所以 $$d^2=\\text{不一样的像素个数}.$$',
            '在左边的格子里点按、拖动来画一个数字（点亮的格子再点会擦掉），看它离右上角三张示意的"标准字"各有多远。按"摊开"，看 64 个像素排成一列。',
          ]);
          W.callout(B.text, { kind: 'world', title: '最近邻', text: '"离谁最近就认成谁"叫**最近邻分类**，是最早的机器识别办法之一。MNIST 数据集有 6 万张训练图、1 万张测试图，每张 28×28；只用最朴素的距离做最近邻，就能认对大约 95% 的测试图（LeCun 等人 1998 年论文里的对照结果）。' });

          const pix = Array.isArray(st.pix) ? st.pix.slice() : glyph(['....#...', '...##...', '...##...', '...#....', '...#....', '..##....', '..##....', '..##....']);
          let lay = null, paint = null, hov = -1, fly = 1, flyTw = null;
          const dist = t => Math.sqrt(pix.reduce((s, x, k) => s + (x - DIGITS[t][k]) * (x - DIGITS[t][k]), 0));
          const KEYS = ['0', '1', '7'];
          const FB = W.figure(B.fig, { title: '8×8 = 64 维', legend: [['ink', '像素 = 1'], ['gold', '光标所在的分量'], ['violet', '最近的标准字']] });
          const pb = new Plot(FB.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 360, cursor: 'crosshair',
            draw(p) {
              const c = C(), W0 = p.W, H0 = p.H;
              const g = Math.max(10, Math.min((H0 - 128) / 8, W0 * 0.46 / 8)), gx = 16, gy = 30;
              const sx = 16, bw = (W0 - 32) / 64, by = H0 - 52, bh = 30;
              lay = { g, gx, gy };
              p.labelPx('画一个数字', gx, 14, { size: 12, color: c.muted });
              // 一列 64 个数（横着画）
              p.labelPx('摊开：ℝ⁶⁴ 里的一个点', sx, by - 14, { size: 12, color: c.muted });
              p.px(x => {
                for (let r = 0; r < 8; r++) { x.fillStyle = Theme.a('ink2', r % 2 ? .05 : .1); x.fillRect(sx + r * 8 * bw, by, 8 * bw, bh); }
                const done = k => U.clamp((fly - Math.floor(k / 8) * 0.09) / 0.37, 0, 1) >= 1;
                for (let k = 0; k < 64; k++) if (pix[k] && done(k)) { x.fillStyle = c.ink; x.fillRect(sx + k * bw + 0.5, by + 2, Math.max(1, bw - 1), bh - 4); }
                if (hov >= 0) { x.strokeStyle = c.gold; x.lineWidth = 2; x.strokeRect(sx + hov * bw - 1, by - 2, bw + 2, bh + 4); }
              });
              [1, 9, 17, 25, 33, 41, 49, 57, 64].forEach(k => p.labelPx(String(k), sx + (k - 0.5) * bw, by + bh + 11, { size: 10, color: c.muted, align: 'center', num: true }));
              // 8×8 的格子
              p.px(x => {
                for (let r = 0; r < 8; r++) for (let s = 0; s < 8; s++) {
                  const k = 8 * r + s, X = gx + s * g, Y = gy + r * g;
                  x.fillStyle = pix[k] ? Theme.a('ink', fly < 1 ? .35 : .92) : Theme.a('ink2', .07);
                  x.fillRect(X + 1, Y + 1, g - 2, g - 2);
                }
                x.strokeStyle = Theme.a('ink2', .35); x.lineWidth = 1; x.strokeRect(gx + 0.5, gy + 0.5, 8 * g, 8 * g);
                if (hov >= 0) { x.strokeStyle = c.gold; x.lineWidth = 2; x.strokeRect(gx + (hov % 8) * g + 1, gy + Math.floor(hov / 8) * g + 1, g - 2, g - 2); }
                // 摊开的动画：亮像素一行一行飞到下面那一列
                if (fly < 1) for (let k = 0; k < 64; k++) {
                  if (!pix[k]) continue;
                  const e = U.smoother(U.clamp((fly - Math.floor(k / 8) * 0.09) / 0.37, 0, 1));
                  if (e <= 0 || e >= 1) continue;
                  const X0 = gx + (k % 8) * g + 1, Y0 = gy + Math.floor(k / 8) * g + 1, X1 = sx + k * bw + 0.5, Y1 = by + 2;
                  x.fillStyle = c.ink;
                  x.fillRect(U.lerp(X0, X1, e), U.lerp(Y0, Y1, e), U.lerp(g - 2, Math.max(1, bw - 1), e), U.lerp(g - 2, bh - 4, e));
                }
              });
              if (hov >= 0) p.labelPx('第 ' + (hov + 1) + ' 个分量 = ' + pix[hov], gx, gy + 8 * g + 14, { size: 12, color: c.gold });
              // 三张标准字
              const ds = KEYS.map(dist), best = ds.indexOf(Math.min(...ds));
              const x0 = gx + 8 * g + 22, room = W0 - x0 - 12, t = Math.max(3, Math.min(7, (room - 24) / 3 / 8)), gap = (room - 3 * 8 * t) / 2;
              p.labelPx('标准字（示意）', x0, 14, { size: 12, color: c.muted });
              KEYS.forEach((key, j) => {
                const X = x0 + j * (8 * t + gap), Y = gy;
                p.px(x => {
                  for (let k = 0; k < 64; k++) { x.fillStyle = DIGITS[key][k] ? Theme.a('ink', .8) : Theme.a('ink2', .06); x.fillRect(X + (k % 8) * t, Y + Math.floor(k / 8) * t, t - 0.6, t - 0.6); }
                  if (j === best) { x.strokeStyle = c.violet; x.lineWidth = 2; x.strokeRect(X - 3, Y - 3, 8 * t + 5, 8 * t + 5); }
                });
                p.labelPx('d = ' + LA.fmt(ds[j], 2), X + 4 * t, Y + 8 * t + 14, { size: 12, color: j === best ? c.violet : c.ink2, align: 'center', num: true });
              });
            },
          });
          const cellAt = (x, y) => {
            if (!lay) return -1;
            const px = pb.X(x), py = pb.Y(y), s = Math.floor((px - lay.gx) / lay.g), r = Math.floor((py - lay.gy) / lay.g);
            return s >= 0 && s < 8 && r >= 0 && r < 8 ? 8 * r + s : -1;
          };
          pb.pointer({
            down: (x, y) => { const k = cellAt(x, y); if (k < 0) return; paint = pix[k] ? 0 : 1; pix[k] = paint; hov = k; updB(); },
            move: (x, y, pressed) => {
              const k = cellAt(x, y);
              if (pressed && paint != null && k >= 0 && pix[k] !== paint) { pix[k] = paint; updB(); }
              if (k !== hov) { hov = k; pb.request(); }
            },
            up: () => { if (paint != null) { paint = null; st.pix = pix.slice(); ctx.save(); ctx.award('a1-rn'); } },
            leave: () => { hov = -1; pb.request(); },
          });
          const segB = W.seg([{ label: '「0」', value: '0' }, { label: '「1」', value: '1' }, { label: '「7」', value: '7' }, { label: '清空', value: 'c' }], {
            value: null, onChange: k => { const src = k === 'c' ? new Array(64).fill(0) : DIGITS[k]; src.forEach((x, i) => { pix[i] = x; }); st.pix = pix.slice(); ctx.save(); updB(); },
          });
          const bFly = W.btn('摊开', () => {
            if (flyTw) flyTw.stop();
            fly = 0;
            flyTw = U.tween(2600, e => { fly = e; pb.request(); }, () => { fly = 1; flyTw = null; pb.request(); }, t => t);
            ctx.award('a1-rn');
          }, { small: true, icon: 'playbtn' });
          FB.controls.append(segB, bFly);
          FB.setCaption('一行 8 个像素占下面那一列的一段（深浅相间）。$d$ 是到标准字的距离，紫框是最近的一张。');
          const roB = W.readouts(B.fig);
          const rOn = W.readout('亮的像素', { parent: roB });
          const rNear = W.readout('最近的标准字', { parent: roB, color: 'violet' });
          const rD = W.readout('最近距离 $d$', { parent: roB, color: 'violet' });
          function updB() {
            const ds = KEYS.map(dist), j = ds.indexOf(Math.min(...ds));
            rOn.set(String(pix.reduce((s, x) => s + x, 0)) + ' / 64');
            rNear.set('「' + KEYS[j] + '」');
            rD.set(LA.fmt(ds[j], 3) + '（' + LA.fmt(ds[j] * ds[j], 0) + ' 处不同）');
            pb.request();
          }
          updB();
        },
      },

      /* ================= 11 高观点：看见四维 ================= */
      {
        id: 'fourd', kind: 'deep', title: '看见四维',
        render(body, ctx) {
          const st = ctx.state;
          const NAMES = ['一个点', '线段', '正方形', '立方体', '四维立方体'];
          let live = false;            // 初次绘制时不授卡
          /* ---- 一、维数阶梯 ---- */
          const A = L.split(body);
          W.why(A.text, { text: '$\\mathbb R^4$ 的点 $(x,y,z,w)$ 写得出、算得动——GPS 要找的 $(x,y,z,b)$ 就是一个——却画不出来：纸是二维的，我们的眼睛只见过三维。办法是学一个住在平面上的"二维人"怎样想象三维：**类比、投影、切片。**' });
          U.paras(A.text, [
            '先看高维的立方体是怎样一步步"造"出来的：一个点沿一个方向拖出一份，两点连起来是**线段**；线段沿垂直的新方向拖出一份，对应端点连起来是**正方形**；正方形再拖一次是**立方体**。',
            '再拖一次——沿第四个、与前三个都垂直的方向 $w$——对应顶点连起来，就是**四维立方体**。英国数学家欣顿（Charles Howard Hinton）在 1888 年的《思维的新纪元》里给它起名 tesseract，中文常叫"超立方体"。',
            '右图拖动滑块或按"播放"，看它一维一维长出来；拖动画面可以转动视角。棱的颜色表示方向：$x$ {i|绿}、$y$ {j|朱}、$z$ {k|蓝}，第四个方向 $w$ 用墨色。',
          ]);
          W.keybox(A.text, {
            title: '定理 · n 维立方体的面数',
            tex: 'f_k(n)=\\binom{n}{k}\\,2^{\\,n-k}',
            note: '$f_k(n)$ 是 $n$ 维立方体 $[-1,1]^n$ 的 $k$ 维面的个数。$k=0$：$2^n$ 个顶点；$k=1$：$n\\,2^{n-1}$ 条棱。',
          });
          W.steps(A.text, [
            '**顶点**：$n$ 个坐标各取 $+1$ 或 $-1$，共 $2^n$ 种取法。',
            '**$k$ 维面**：先选出哪 $k$ 个坐标可以在 $[-1,1]$ 里自由变动（$\\binom nk$ 种），其余 $n-k$ 个坐标各固定为 $+1$ 或 $-1$（$2^{n-k}$ 种）。乘起来就是 $\\binom nk2^{n-k}$。',
            '**另一种数法**（正是右图的拖法）：$n$ 维立方体 = 两份 $(n-1)$ 维立方体，加上连接对应顶点的 $2^{n-1}$ 条新棱。所以 $f_1(n)=2f_1(n-1)+2^{n-1}$，由 $f_1(1)=1$ 推出 $f_1(n)=n\\,2^{n-1}$。',
          ]);
          const tb = W.table(A.text, ['$n$', '', '顶点', '棱', '正方形', '立方体']);
          tb.rows([0, 1, 2, 3, 4].map(k => [String(k), NAMES[k], faceCount(k, 0), faceCount(k, 1), faceCount(k, 2), faceCount(k, 3)].map(String)), 4);
          U.paras(A.text, ['**例** 四维：$2^4=16$ 个顶点，$4\\cdot2^3=32$ 条棱，$\\binom42\\cdot2^2=24$ 个正方形，$\\binom43\\cdot2=8$ 个立方体"胞"。验证一下欧拉的关系：三维立方体 $8-12+6=2$；四维立方体 $16-32+24-8=0$——凸多面体总是 2，四维的凸多胞体总是 0。']);

          let s = st.s != null ? st.s : 3, climb = null;
          const view1 = { yaw: -0.52, pitch: 0.36 };
          /** 维数阶梯：s ∈ [0,4]；前 k 个方向已拖满（±1），第 k 个方向拖到 ±fr */
          function ladder(sv) {
            const k = Math.min(3, Math.floor(sv)), fr = sv >= 4 ? 1 : sv - k, nv = 1 << (k + 1), V = [], E = [];
            for (let m = 0; m < nv; m++) { const q = [0, 0, 0, 0]; for (let j = 0; j <= k; j++) { const b = (m >> j) & 1 ? 1 : -1; q[j] = j < k ? b : b * fr; } V.push(q); }
            for (let m = 0; m < nv; m++) for (let j = 0; j <= k; j++) if (!((m >> j) & 1)) E.push([m, m | (1 << j), j]);
            return { V, E, k, fr };
          }
          const F1 = W.figure(A.fig, { title: '一维一维拖出来', legend: [['green', '$x$'], ['accent', '$y$'], ['blue', '$z$'], ['ink', '$w$'], ['gold', '正被拖出的一份']] });
          const p1 = new Plot(F1.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 340,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view1, { fit: 2.25 }), Ld = ladder(s);
              const V3 = Ld.V.map(proj4), moving = Ld.fr > 0 && Ld.fr < 1;
              const segs = [];
              Ld.E.forEach(([a, b, j]) => {
                if (LA.norm(LA.sub(V3[a], V3[b])) < 1e-6) return;
                const fresh = j === Ld.k && moving;
                segs.push([V3[a], V3[b], { color: compCol(j), width: fresh ? 3 : j === 3 ? 1.5 : 2, alpha: j === 3 ? 0.75 : 0.9 }]);
              });
              segsByDepth(p, cam, segs);
              V3.forEach((q, m) => {
                const copy = moving && ((m >> Ld.k) & 1);
                LA.dot3(p, cam, q[0], q[1], q[2], { color: copy ? c.gold : c.ink, r: s < 0.02 ? 6 : copy ? 3.6 : 2.8 });
              });
              const n = Math.ceil(s - 1e-9);
              p.labelPx(moving ? '正在拖出第 ' + (Ld.k + 1) + ' 个方向' : NAMES[Math.round(s)], 14, 18, { size: 13, color: moving ? c.gold : c.ink2 });
              p.labelPx('n = ' + n, p.W - 14, 18, { size: 13, color: c.muted, align: 'right', num: true });
            },
          });
          LA.orbit(p1, view1);
          const s1 = W.slider({ label: '维数', min: 0, max: 4, step: 0.01, value: s, fmt: x => LA.fmt(x, 2), onInput: x => { stopClimb(); s = x; upd1(); }, onChange: () => { st.s = s; ctx.save(); } });
          const play1 = W.playBtn(on => {
            if (!on) { stopClimb(); return; }
            let t = 0;
            climb = U.loop(dt => {
              t += dt;
              const k = Math.floor(t / 2.2), lt = t - 2.2 * k;
              s = Math.min(4, k + U.smoother(Math.min(1, lt / 1.6)));
              s1.value = s; upd1();
              if (t >= 8.8) { s = 4; s1.value = 4; upd1(); stopClimb(); return false; }
            });
          }, { small: true, label: '从一个点开始' });
          function stopClimb() { if (climb) { climb.stop(); climb = null; } play1.playing = false; }
          F1.controls.append(s1, play1);
          F1.setCaption('第四个方向画不进纸面：这里用透视画它（下一节细说）——$w=-1$ 的一份画得小，$w=+1$ 的一份画得大。');
          const ro1 = W.readouts(A.fig);
          const rV1 = W.readout('顶点', { parent: ro1 });
          const rE1 = W.readout('棱', { parent: ro1 });
          const rF1 = W.readout('正方形', { parent: ro1 });
          const rC1 = W.readout('立方体', { parent: ro1 });
          function upd1() {
            const n = Math.ceil(s - 1e-9);
            rV1.set(String(faceCount(n, 0))); rE1.set(String(faceCount(n, 1))); rF1.set(String(faceCount(n, 2))); rC1.set(String(faceCount(n, 3)));
            if (s >= 3.999 && live) ctx.award('a1-4d');
            p1.request();
          }
          upd1();

          /* ---- 二、在四维里转，再投影 ---- */
          const B = L.split(body);
          L.h(B.text, '在四维里转，再投影');
          U.paras(B.text, [
            '二维人画立方体，常画成"大正方形套小正方形"：离他近的面大，远的面小。我们对四维立方体也这样做——**透视**：把眼睛放在 $w$ 轴上 $w=d$ 处，$w$ 越大（越近）画得越大：',
          ]);
          W.keybox(B.text, {
            title: '透视投影 ℝ⁴ → ℝ³',
            tex: '(x,\\,y,\\,z,\\,w)\\;\\longmapsto\\;\\frac{d}{d-w}\\,(x,\\,y,\\,z)',
            note: '本图取 $d=3$：$w=-1$ 的立方体缩成 $\\tfrac34$，$w=+1$ 的放大到 $\\tfrac32$。于是四维立方体画出来是"大立方体套小立方体"，8 对对应顶点用墨色的 $w$ 方向棱连起来；其余 6 个立方体胞被画成了 6 个截头棱锥。',
          });
          U.paras(B.text, ['四维里的旋转，要选一个**平面**来转。在 $xw$ 平面里转角 $\\theta$，$y$、$z$ 两个坐标不动：']);
          W.keybox(B.text, {
            title: '在 xw 平面里的旋转',
            tex: 'R_{xw}(\\theta)=\\begin{bmatrix}\\cos\\theta&0&0&-\\sin\\theta\\\\0&1&0&0\\\\0&0&1&0\\\\\\sin\\theta&0&0&\\cos\\theta\\end{bmatrix}',
            note: '它不改变长度：$(x\\cos\\theta-w\\sin\\theta)^2+(x\\sin\\theta+w\\cos\\theta)^2=x^2+w^2$。所以 32 条棱在四维里始终一样长（都是 2）；图上的伸缩，全是投影造成的。',
          });
          U.paras(B.text, ['**例** $\\theta=90^\\circ$ 时 $x\'=-w$，$w\'=x$。']);
          W.steps(B.text, [
            '顶点 $(1,1,1,1)\\mapsto(-1,1,1,1)$；投影：$\\tfrac{3}{3-1}(-1,1,1)=(-1.5,\\,1.5,\\,1.5)$。',
            '原来的内层立方体（$w=-1$）的顶点 $(x,y,z,-1)$ 变成 $(1,y,z,x)$：$x\'$ 全是 1，$w\'$ 有正有负——它转成了**侧面**的一个胞。',
            '转到 $180^\\circ$：$R=\\operatorname{diag}(-1,1,1,-1)$，$w\'=-w$，内外两个立方体正好对调。',
          ]);
          U.paras(B.text, ['右图滑块转四维的角，拖动画面转三维的视角。看起来像是"里面的立方体翻到了外面"——其实没有任何东西变形，它只是在四维里转了个身。选"$xy$"对比一下：那是普通的三维旋转，内外两层各转各的。']);
          W.callout(B.text, { kind: 'deep', title: '数学与艺术', text: '19 世纪 50 年代，瑞士数学家施莱夫利（Ludwig Schläfli）系统研究了高维空间里的正多胞形：四维有 6 种，五维及以上每一维只有 3 种（单纯形、立方体、正轴形）。1954 年，达利画了《超立方体上的受难》（Corpus Hypercubus）：十字架是四维立方体的三维展开图——8 个立方体，正如一个立方体能展开成 6 个正方形。' });

          const PL = { xy: [0, 1], xw: [0, 3], zw: [2, 3] };
          let plane = st.plane && PL[st.plane] ? st.plane : 'xw', th = 35 * D2R, spin = null;
          const view2 = { yaw: -0.55, pitch: 0.34 };
          const F2 = W.figure(B.fig, { title: '四维立方体的旋转投影', legend: [['green', '$x$ 棱'], ['accent', '$y$ 棱'], ['blue', '$z$ 棱'], ['ink', '$w$ 棱']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 340,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view2, { fit: 2.45 });
              const R = rot4(PL[plane][0], PL[plane][1], th), V4 = TV.map(q => LA.mv(R, q)), V3 = V4.map(proj4);
              const wn = w => U.clamp((w + 1.42) / 2.84, 0, 1);
              segsByDepth(p, cam, TE.map(([a, b, j]) => {
                const k = wn((V4[a][3] + V4[b][3]) / 2);
                return [V3[a], V3[b], { color: compCol(j), width: 1.1 + 1.9 * k, alpha: 0.32 + 0.68 * k }];
              }));
              V3.forEach((q, m) => { const k = wn(V4[m][3]); LA.dot3(p, cam, q[0], q[1], q[2], { color: c.ink, r: 1.6 + 2.6 * k, alpha: 0.45 + 0.55 * k }); });
              p.labelPx('越粗越亮 = w 越大（离"四维的眼睛"越近）', 14, p.H - 14, { size: 11.5, color: c.muted });
            },
          });
          LA.orbit(p2, view2);
          const eq2 = eqStrip(F2);
          const sg2 = W.seg([{ label: '$xy$', value: 'xy' }, { label: '$xw$', value: 'xw' }, { label: '$zw$', value: 'zw' }], { value: plane, onChange: v => { plane = v; st.plane = v; ctx.save(); upd2(); } });
          const s2 = W.slider({ label: '转角 $\\theta$', min: 0, max: 360, step: 1, value: Math.round(th / D2R), fmt: x => Math.round(x) + '°', onInput: x => { stopSpin(); th = x * D2R; upd2(); } });
          const play2 = W.playBtn(on => {
            if (!on) { stopSpin(); return; }
            spin = U.loop(dt => { th = (th + dt * 0.55) % (2 * Math.PI); s2.value = th / D2R; upd2(); });
          }, { small: true, label: '转起来' });
          function stopSpin() { if (spin) { spin.stop(); spin = null; } play2.playing = false; }
          F2.controls.append(sg2, s2, play2);
          const ro2 = W.readouts(B.fig);
          const rL4 = W.readout('四维里的棱长', { parent: ro2 });
          const rL3 = W.readout('画出来的棱长', { parent: ro2 });
          function upd2() {
            const [i, j] = PL[plane], R = rot4(i, j, th), V4 = TV.map(q => LA.mv(R, q)), V3 = V4.map(proj4);
            const L4 = TE.map(([a, b]) => LA.norm(LA.sub(V4[a], V4[b]))), L3 = TE.map(([a, b]) => LA.norm(LA.sub(V3[a], V3[b])));
            const nm = 'xyzw'[i] + 'xyzw'[j];
            const MAC = ['\\ci', '\\cj', '\\ck', ''];
            const tex = '\\begin{bmatrix}' + R.map(r => r.map((x, k) => { const t = tn(x, 2); return MAC[k] ? MAC[k] + '{' + t + '}' : t; }).join('&')).join('\\\\') + '\\end{bmatrix}';
            eq2.innerHTML = U.tex('R_{' + nm + '}(' + Math.round(th / D2R) + '^\\circ)=' + tex, false);
            rL4.set(Math.max(...L4) - Math.min(...L4) < 1e-9 ? LA.fmt(L4[0], 3) + '（全都相等）' : LA.fmt(Math.min(...L4), 3) + ' – ' + LA.fmt(Math.max(...L4), 3));
            rL3.set(LA.fmt(Math.min(...L3), 2) + ' – ' + LA.fmt(Math.max(...L3), 2));
            if (plane !== 'xy' && live) ctx.award('a1-4d');
            p2.request();
          }
          upd2();

          /* ---- 三、切片 ---- */
          const Cs = L.split(body);
          L.h(Cs.text, '切片：让它穿过我们的空间');
          U.paras(Cs.text, [
            '二维人看不见整个立方体，但能看它**穿过**自己所在的平面：每一刻他看到一个截面，截面随时间变化。',
            '用平面 $x+y+z=c\'$ 切单位立方体 $[0,1]^3$：$c\'$ 从 0 增到 3，截面从一个点长成正三角形，$c\'=1.5$ 时是正六边形，再缩回三角形、缩成一点。',
            '四维：用三维的"超平面" $x+y+z+w=c$ 切 $[0,1]^4$，截面是一个**立体**——这是我们能真正看到的、四维立方体的"一刻"。',
          ]);
          W.keybox(Cs.text, {
            title: '截面随 c 的变化',
            tex: '\\begin{array}{r|l}0<c\\le1&\\text{正四面体}\\\\1<c<2&\\text{截角四面体}\\\\c=2&\\text{正八面体}\\\\2<c<3&\\text{截角四面体}\\\\3\\le c<4&\\text{正四面体}\\end{array}',
            note: '$c=2$ 时，截面的顶点是坐标里恰有两个 1、两个 0 的点，共 $\\binom42=6$ 个——正八面体的 6 个顶点。$c=1.5$ 时顶点是 $(1,\\tfrac12,0,0)$ 的 12 种排列，各棱等长。',
          });
          U.paras(Cs.text, ['怎么算出来的：超平面和 32 条棱各交于至多一点（沿一条棱走，坐标之和从 $s$ 增到 $s+1$）；这些交点就是截面的顶点，截面的每个面落在四维立方体的一个立方体胞里。拖动滑块，左右两边的 $c$ 按比例一起变。']);

          let cs = st.cs != null ? st.cs : 1.5, sweep = null;
          const view3 = { yaw: -2.05, pitch: 0.5 };   // 大致迎着 (1,1,1) 看，截面不至于侧对读者
          const F3 = W.figure(Cs.fig, { title: '三维切立方体 · 四维切四维立方体', legend: [['violet', '截面'], ['green', '$x$'], ['accent', '$y$'], ['blue', '$z$']] });
          const p3 = new Plot(F3.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), sc = Math.min(p.W / 2, p.H) / 2.5;
              const camL = LA.cam({ yaw: view3.yaw, pitch: view3.pitch, scale: sc * 1.15, cx: p.W * 0.25, cy: p.H * 0.56 });
              const camR = LA.cam({ yaw: view3.yaw, pitch: view3.pitch, scale: sc * 0.95, cx: p.W * 0.74, cy: p.H * 0.56 });
              p.px(x => { x.strokeStyle = Theme.a('ink2', .14); x.lineWidth = 1; x.beginPath(); x.moveTo(p.W / 2, 34); x.lineTo(p.W / 2, p.H - 26); x.stroke(); });
              // 左：立方体与平面截出的多边形
              const cubeSegs = [];
              for (let m = 0; m < 8; m++) for (let j = 0; j < 3; j++) if (!((m >> j) & 1)) {
                const a = [0, 1, 2].map(k => ((m >> k) & 1) - 0.5), b = a.slice(); b[j] += 1;
                cubeSegs.push([a, b, { color: compCol(j), width: 1.2, alpha: 0.55, glow: false }]);
              }
              segsByDepth(p, camL, cubeSegs);
              const c3 = cs * 0.75, poly = slice3(c3);
              if (poly.length >= 3) LA.poly3(p, camL, poly, { fill: c.violet, fillAlpha: 0.4, color: c.violet, width: 2 });
              else if (poly.length) LA.dot3(p, camL, ...poly[0], { color: c.violet, r: 4 });
              const d3 = Math.min(c3, 3 - c3);
              const n3 = d3 < 0.004 ? '一个点' : d3 <= 1.004 ? '正三角形' : Math.abs(d3 - 1.5) < 0.004 ? '正六边形' : '六边形';
              p.labelPx('三维', p.W * 0.25, 16, { size: 12.5, color: c.muted, align: 'center' });
              p.labelPx('x+y+z = ' + LA.fmt(c3, 2) + ' → ' + n3, p.W * 0.25, p.H - 12, { size: 11.5, color: c.violet, align: 'center' });
              // 右：四维立方体的截面（超平面里的三维坐标）
              const S = slice4(cs);
              const faces = S.faces.map(f => [f, f.reduce((s0, q) => s0 + camR.P(q[0], q[1], q[2])[2], 0) / f.length]).sort((a, b) => a[1] - b[1]);
              faces.forEach(([f]) => LA.poly3(p, camR, f, { fill: c.violet, fillAlpha: 0.2, color: c.violet, width: 1.6, alpha: 0.95 }));
              if (S.V.length && !faces.length) LA.dot3(p, camR, ...S.V[0], { color: c.violet, r: 4 });
              S.V.forEach(q => LA.dot3(p, camR, q[0], q[1], q[2], { color: c.ink, r: 2.2, glow: false }));
              p.labelPx('四维', p.W * 0.74, 16, { size: 12.5, color: c.muted, align: 'center' });
              p.labelPx('x+y+z+w = ' + LA.fmt(cs, 2), p.W * 0.74, p.H - 12, { size: 11.5, color: c.violet, align: 'center' });
            },
          });
          LA.orbit(p3, view3);
          const s3 = W.slider({ label: '$c$', min: 0, max: 4, step: 0.01, value: cs, color: 'violet', fmt: x => LA.fmt(x, 2), onInput: x => { stopSweep(); cs = x; upd3(); }, onChange: () => { st.cs = cs; ctx.save(); } });
          const play3 = W.playBtn(on => {
            if (!on) { stopSweep(); return; }
            let t = 0;
            sweep = U.loop(dt => { t += dt; cs = Math.min(4, t * 0.45); s3.value = cs; upd3(); if (cs >= 4) { stopSweep(); return false; } });
          }, { small: true, label: '穿过去' });
          function stopSweep() { if (sweep) { sweep.stop(); sweep = null; } play3.playing = false; }
          F3.controls.append(s3, play3);
          F3.setCaption('左边的 $c\'=\\tfrac34c$，让两边同时开始、同时结束。截面画在超平面里的一组正交坐标上；拖动画面转动视角。');
          const ro3 = W.readouts(Cs.fig);
          const rN3 = W.readout('四维的截面', { parent: ro3, color: 'violet' });
          const rV3 = W.readout('顶点', { parent: ro3 });
          const rF3 = W.readout('面', { parent: ro3 });
          function upd3() {
            const S = slice4(cs), d = Math.min(cs, 4 - cs);
            rN3.set(d < 0.004 ? '一个点' : d <= 1.004 ? '正四面体' : Math.abs(d - 2) < 0.004 ? '正八面体' : Math.abs(d - 1.5) < 0.004 ? '截角四面体（棱等长）' : '截角四面体');
            rV3.set(String(S.V.length)); rF3.set(String(S.faces.length));
            if (Math.abs(cs - 2) < 0.05 && live) ctx.award('a1-4d');
            p3.request();
          }
          upd3();
          live = true;
        },
      },

      /* ================= 12 证明：两边之和大于第三边 ================= */
      {
        id: 'triangle', kind: 'proof', title: '两边之和大于第三边',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么还要证明', text: '沙漠蚂蚁弯弯曲曲走了几百米，离家却只有一百来米。"绕路比直走远"，人人都觉得显然。换成向量的语言，它是一个关于分量的不等式——**能不能只用加、减、乘和平方，把它证出来？**' });
          W.keybox(text, { title: '三角不等式', tex: '|\\ci{\\vec a}+\\cj{\\vec b}|\\le|\\ci{\\vec a}|+|\\cj{\\vec b}|', note: '左边是直走（紫色），右边是先走 $\\vec a$ 再走 $\\vec b$ 的路程。' });
          W.steps(text, [
            '设 $\\ci{\\vec a}=(a_1,a_2)$，$\\cj{\\vec b}=(b_1,b_2)$。两边都不是负数，所以只要比较它们的**平方**。',
            '左边平方：$|\\vec a+\\vec b|^2=(a_1+b_1)^2+(a_2+b_2)^2=|\\vec a|^2+|\\vec b|^2+2(a_1b_1+a_2b_2)$。',
            '右边平方：$(|\\vec a|+|\\vec b|)^2=|\\vec a|^2+|\\vec b|^2+2|\\vec a|\\,|\\vec b|$。所以只要证明 $$a_1b_1+a_2b_2\\le|\\vec a|\\,|\\vec b|.$$',
          ]);
          U.paras(text, ['关键的一步，是一个只用乘法就能验证的恒等式：']);
          W.steps(text, [
            '把两边平方后相减，展开、合并，恰好是一个完全平方：$$(a_1^2+a_2^2)(b_1^2+b_2^2)-(a_1b_1+a_2b_2)^2=(a_1b_2-a_2b_1)^2\\ge0.$$ 所以 $(a_1b_1+a_2b_2)^2\\le|\\vec a|^2|\\vec b|^2$，开方得 $|a_1b_1+a_2b_2|\\le|\\vec a|\\,|\\vec b|$，不带绝对值就更不用说了。',
            '等号成立，要 $a_1b_2-a_2b_1=0$（两支箭头共线），而且 $a_1b_1+a_2b_2\\ge0$（不是一正一反）：**只有两段路同向时，绕路才不比直走远。**',
          ]);
          W.callout(text, { kind: 'note', title: '一个以后会再见的数', text: '$a_1b_2-a_2b_1$ 正是右图蓝色平行四边形的面积（带正负号）。第五章，它会以"行列式"的名字回来。' });
          U.paras(text, ['很多段也一样，一次加一段：$|\\vec v_1+\\vec v_2+\\cdots+\\vec v_n|\\le|\\vec v_1|+|\\vec v_2|+\\cdots+|\\vec v_n|$——蚂蚁走过的路程，总不小于它离家的距离。']);
          W.qed(text);

          let a = [3, 1], b = [1, 2.5], told = false;
          const F = W.figure(fig, { title: '绕路与直走', legend: [['green', '$\\vec a$'], ['accent', '$\\vec b$'], ['violet', '$\\vec a+\\vec b$'], ['blue', '平行四边形']] });
          const p = new Plot(F.body, {
            xmin: -3.5, xmax: 6.5, ymin: -3, ymax: 5, equal: true, height: 330, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), s = [a[0] + b[0], a[1] + b[1]];
              p.poly([[0, 0], a, s, b], { fill: Theme.a('blue', .18), color: Theme.a('blue', .5), width: 1, glow: false });
              p.vec(0, 0, a[0], a[1], { color: c.green, width: 3 });
              p.vec(a[0], a[1], b[0], b[1], { color: c.accent, width: 3 });
              p.vec(0, 0, s[0], s[1], { color: c.violet, width: 3.2 });
              p.tex('la', '\\ci{\\vec a}', a[0] / 2, a[1] / 2, { dx: 8, dy: 12, ax: 0, size: 16 });
              p.tex('lb', '\\cj{\\vec b}', a[0] + b[0] / 2, a[1] + b[1] / 2, { dx: 12, ax: 0, size: 16 });
            },
          });
          p.handle({ get: () => a, set: (x, y) => { a = [U.clamp(snap(x), -3, 6), U.clamp(snap(y), -2.5, 4.5)]; upd(); }, color: 'green' });
          p.handle({ get: () => [a[0] + b[0], a[1] + b[1]], set: (x, y) => { const s = [U.clamp(snap(x), -3, 6), U.clamp(snap(y), -2.5, 4.5)]; b = [s[0] - a[0], s[1] - a[1]]; upd(); }, color: 'accent' });
          const eq = eqStrip(F);
          F.setCaption('拖动绿点和朱点。试着把两支箭头摆到同一个方向上：平行四边形压扁，直走和绕路一样长。');
          const ro = W.readouts(fig);
          const rP = W.readout('$|\\vec a|+|\\vec b|$', { parent: ro });
          const rS = W.readout('$|\\vec a+\\vec b|$', { parent: ro, color: 'violet' });
          const rA = W.readout('面积 $a_1b_2-a_2b_1$', { parent: ro, color: 'blue' });
          function upd() {
            const s = [a[0] + b[0], a[1] + b[1]], na = Math.hypot(...a), nb = Math.hypot(...b);
            const dot = a[0] * b[0] + a[1] * b[1], det = a[0] * b[1] - a[1] * b[0];
            rP.set(U.fmt(na + nb, 3, { fixed: true }));
            rS.set(U.fmt(Math.hypot(...s), 3, { fixed: true }));
            rA.set(LA.fmt(det, 2));
            eq.innerHTML = U.tex('\\underbrace{' + tn(na * na, 2) + '\\times' + tn(nb * nb, 2) + '}_{|\\vec a|^2|\\vec b|^2}-\\underbrace{(' + tn(dot, 2) + ')^2}_{(a_1b_1+a_2b_2)^2}=' + tn(det * det, 2) + '=(' + tn(det, 2) + ')^2', false);
            p.request();
            if (!told && Math.abs(det) < 1e-9 && dot > 0 && na > 0 && nb > 0) {
              told = true;
              more(ctx, text, [W.callout(null, { kind: 'good', title: '等号成立', text: '两支箭头同向共线：平行四边形压成一条线，面积 $a_1b_2-a_2b_1=0$，$|\\vec a+\\vec b|=|\\vec a|+|\\vec b|$。再把其中一支拖得偏一点点，绕路立刻比直走长。' })]);
            }
          }
          upd();
        },
      },

      /* ================= 13 趣题：帆船怎样逆风走 ================= */
      {
        id: 'sail', kind: 'puzzle', title: '帆船怎样逆风走',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '风从正北吹来，港口却在正北方。帆靠风推——风往南吹，帆船似乎只能往南走。',
            '先猜一猜，再看右图。',
          ]);
          let th = 45, ph = 70, revealed = false, mode = 'force', good = false, phase = 0;
          const fwd = () => { const t = th * D2R, f = ph * D2R; return Math.sin(f) * Math.sin(t - f); };
          const side = () => { const t = th * D2R, f = ph * D2R; return Math.sin(f) * Math.cos(t - f); };
          const best = () => 0.5 * (1 - Math.cos(th * D2R));
          W.quiz(text, {
            q: '风从正北吹来，港口在正北方。帆船能不能开到港口？',
            options: ['不能：帆船只能顺着风走', '能：斜着逆风走，走"之"字形', '能：对着风直直地开过去'],
            answer: 1,
            explain: '能，但要斜着走。',
            wrongExplain: '答案是：能，但要斜着走，一折一折地走"之"字形。',
            onResult: () => {
              revealed = true; F.controls.style.display = ''; upd();
              const tmp = el('div');
              U.paras(tmp, [
                '秘密在于**拆两次向量**。第一次拆**风**：风吹到帆上，平行于帆面的那一份"擦"过去，只有垂直于帆面的那一份在推帆——就是右图{x|金色}的推力（这里用最简单的平板帆模型，示意）。',
                '第二次拆**推力**：分成{i|沿着船身向前}的一份，和{j|横着推船}的一份。船底的**龙骨**（或稳向板）像一把插进水里的刀，船很难横着走，横向的那一份几乎全被水挡住。',
                '只要向前的那一份大于零，船就往前走——哪怕船头斜对着风。拖动两个滑块：先选航向，再调帆，让{i|绿色}的向前分力尽量大。',
              ]);
              W.callout(tmp, { kind: 'note', title: '为什么要走"之"字', text: '正对着风（航向 0°）时，怎么调帆，向前的力都不会是正的。所以船先向东北斜着走一段，再掉头向西北走一段，一折一折地逼近上风处的港口，这叫"抢风行驶"。切到"航线"看看。真实的帆像机翼一样还会产生升力，船也有阻力：一般的帆船大约只能贴近风向 45° 左右。' });
              more(ctx, text, Array.from(tmp.children));
            },
          });

          const HULL = [[0, 1.75], [0.42, 0.9], [0.5, 0], [0.42, -1.1], [0.28, -1.45], [-0.28, -1.45], [-0.42, -1.1], [-0.5, 0], [-0.42, 0.9]];
          const hullAt = (t, s, o) => { const f = [Math.sin(t), Math.cos(t)], r = [Math.cos(t), -Math.sin(t)]; return HULL.map(([x, y]) => [o[0] + s * (x * r[0] + y * f[0]), o[1] + s * (x * r[1] + y * f[1])]); };
          const F = W.figure(fig, { title: '风、帆与龙骨（示意）', legend: [['blue', '风'], ['gold', '帆受的推力'], ['green', '向前'], ['accent', '横向（龙骨挡住）']] });
          const p = new Plot(F.body, {
            xmin: -4, xmax: 4, ymin: -3.6, ymax: 3.6, equal: true, grid: false, axes: false, height: 360,
            draw(p) {
              const c = C(), t = th * D2R, f = ph * D2R;
              const h = [Math.sin(t), Math.cos(t)], hp = [Math.cos(t), -Math.sin(t)];
              for (let i = 0; i < 7; i++) for (let j = 0; j < (mode === 'force' ? 3 : 1); j++) p.vec(-3.6 + i * 1.2 + (j % 2) * 0.6, 3.3 - j * 0.55, 0, -0.38, { color: c.blue, width: 1.2, head: 5, alpha: 0.35, glow: false });
              p.label('风', 3.65, 2.9, { size: 12, color: c.blue, align: 'right' });
              if (mode === 'force') {
                const O = [0, -0.6], mast = [O[0] + 0.35 * h[0] * 1.15, O[1] + 0.35 * h[1] * 1.15];
                p.poly(hullAt(t, 1.15, O), { fill: Theme.a('ink2', .16), color: Theme.a('ink2', .75), width: 1.4, glow: false });
                let u = [Math.sin(f), Math.cos(f)];
                if (u[0] * h[0] + u[1] * h[1] > 0) u = [-u[0], -u[1]];
                p.seg(mast[0], mast[1], mast[0] + 1.9 * u[0], mast[1] + 1.9 * u[1], { color: c.ink, width: 4, glow: false });
                p.dot(mast[0], mast[1], { color: c.ink, r: 4, glow: false });
                if (revealed) {
                  const n = [Math.cos(f), -Math.sin(f)], SC = 4.2, k = Math.sin(f) * SC, Fv = [k * n[0], k * n[1]];
                  const fw = fwd() * SC, sd = side() * SC, Fw = [fw * h[0], fw * h[1]], Sd = [sd * hp[0], sd * hp[1]];
                  p.seg(mast[0] + Fw[0], mast[1] + Fw[1], mast[0] + Fv[0], mast[1] + Fv[1], { color: Theme.a('ink2', .45), width: 1, dash: [3, 4] });
                  p.seg(mast[0] + Sd[0], mast[1] + Sd[1], mast[0] + Fv[0], mast[1] + Fv[1], { color: Theme.a('ink2', .45), width: 1, dash: [3, 4] });
                  p.vec(mast[0], mast[1], Sd[0], Sd[1], { color: c.accent, width: 2.2, dash: [6, 4], alpha: 0.8 });
                  p.vec(mast[0], mast[1], Fv[0], Fv[1], { color: c.gold, width: 3 });
                  p.vec(mast[0], mast[1], Fw[0], Fw[1], { color: c.green, width: 3.2 });
                  if (Math.abs(sd) > 0.3) p.label('龙骨挡住', mast[0] + Sd[0], mast[1] + Sd[1], { dx: Sd[0] >= 0 ? 8 : -8, dy: 10, align: Sd[0] >= 0 ? 'left' : 'right', size: 11.5, color: c.accent, bg: true });
                  if (Math.abs(fw) > 0.12) p.label(fw > 0 ? '向前' : '向后！', mast[0] + Fw[0], mast[1] + Fw[1], { dx: 8, dy: -10, size: 11.5, color: c.green, bg: true });
                }
              } else {
                // 航线：从下方出发，一折一折逼近上风的港口
                const S0 = [0, -3.2], HB = [0, 2.5];
                p.dot(HB[0], HB[1], { color: c.ink, r: 5.5 });
                p.label('港口', HB[0], HB[1], { dx: 10, dy: -4, size: 12, color: c.ink2, bg: true });
                p.dot(S0[0], S0[1], { color: c.muted, r: 4 });
                const tt = th * D2R, ok = th > 2 && th < 88 && fwd() > 1e-3;
                if (!ok) {
                  p.labelPx(th >= 88 ? '这个航向不往上风走，到不了港口' : '帆没调好：船不往前走', p.W / 2, p.H / 2, { align: 'center', size: 13, color: c.accent, bg: true });
                } else {
                  const D = HB[1] - S0[1], lat = 1.8;
                  let n = Math.max(2, Math.ceil(D * Math.tan(tt) / lat));
                  if (n % 2) n++;
                  const Lg = D / (n * Math.cos(tt)), pts = [S0.slice()];
                  for (let i = 0; i < n; i++) { const q = pts[i], sgn = i % 2 ? -1 : 1; pts.push([q[0] + sgn * Lg * Math.sin(tt), q[1] + Lg * Math.cos(tt)]); }
                  p.path(pts, { color: Theme.a('violet', .7), width: 1.6, dash: [5, 4] });
                  // 小船沿着航线走
                  const total = n * Lg, sNow = (phase % 1) * total;
                  const i = Math.min(n - 1, Math.floor(sNow / Lg)), u = (sNow - i * Lg) / Lg, q = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u];
                  const hd = i % 2 ? -tt : tt;
                  p.poly(hullAt(hd, 0.3, q), { fill: Theme.a('ink2', .85), color: c.panel, width: 1, glow: false });
                  p.labelPx('掉头 ' + (n - 1) + ' 次', 12, p.H - 14, { size: 11.5, color: c.muted });
                }
              }
            },
          });
          const sg = W.seg([{ label: '受力', value: 'force' }, { label: '航线', value: 'route' }], { value: mode, onChange: v => { mode = v; p.request(); } });
          const sTh = W.slider({ label: '航向（偏离风向）', min: 0, max: 180, step: 1, value: th, fmt: x => x + '°', onInput: x => { th = x; upd(); } });
          const sPh = W.slider({ label: '帆的朝向', min: 0, max: 179, step: 1, value: ph, color: 'gold', fmt: x => x + '°', onInput: x => { ph = x; upd(); } });
          F.controls.append(sg, sTh, sPh);
          F.controls.style.display = 'none';
          F.setCaption('角度都从正北量起，顺时针为正。航向 45° 就是船头朝东北；帆的朝向是帆面所在直线的方向。');
          const ro = W.readouts(fig);
          const rF = W.readout('向前的力', { parent: ro, color: 'green' });
          const rS = W.readout('横向的力', { parent: ro, color: 'accent' });
          const rB = W.readout('这个航向最多', { parent: ro });
          const rU = W.readout('朝上风前进', { parent: ro, color: 'violet' });
          U.loop(dt => { if (mode === 'route' && revealed && fwd() > 1e-3) { phase += dt * 0.12 * (0.4 + fwd() * 4); p.request(); } });
          function upd() {
            const pc = x => (revealed ? LA.fmt(Math.round(x * 100), 0) + '%' : '?');
            rF.set(pc(fwd())); rS.set(pc(Math.abs(side()))); rB.set(pc(best()));
            rU.set(pc(Math.max(0, fwd()) * Math.cos(th * D2R)));
            p.request();
            if (revealed && !good && th >= 20 && th <= 80 && fwd() >= 0.95 * best()) {
              good = true;
              more(ctx, text, [W.callout(null, { kind: 'good', title: '帆调好了', text: '帆面大约落在风向与船头的**正中间**时，向前的力最大（在这个示意模型里恰好如此）。换一个航向再调一次：偏离风向越多，向前的力越大，可朝着上风港口的那一份越小——"之"字形就是在两者之间找平衡。' })]);
            }
          }
          upd();
        },
      },

      /* ================= 14 挑战：向量小测 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '向量小测', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：读箭头、加法、数乘、到卫星的距离、一道经济学，最后一道在 $\\mathbb R^5$ 里。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'mc', title: '读出一支箭头', q: '**1.** 右图金色箭头从起点指到终点。它代表哪个向量？', options: ['$(4,\\,-3)$', '$(3,\\,-2)$', '$(-1,\\,1)$', '$(2,\\,-1)$'], answer: 0,
              sol: '终点减起点：$\\big(3-(-1),\\ -2-1\\big)=(4,\\,-3)$。往东 4 格、往南 3 格；起点在哪不要紧。', view: [-3, 5, -3.5, 3] },
            { kind: 'mc', title: '加法', q: '**2.** $\\ci{\\vec a}=(2,\\,1)$，$\\cj{\\vec b}=(-1,\\,3)$。$\\cb{\\vec a+\\vec b}=$ ？', options: ['$(1,\\,4)$', '$(3,\\,-2)$', '$(1,\\,2)$', '$(-2,\\,3)$'], answer: 0,
              sol: '对应分量相加：$\\big(2+(-1),\\ 1+3\\big)=(1,\\,4)$。右图把 $\\vec b$ 接在 $\\vec a$ 的头上。', view: [-3, 4, -1.2, 4.8] },
            { kind: 'mc', title: '数乘', q: '**3.** $\\cx{\\vec v}=(1,\\,-2)$。$\\cb{-2\\vec v}=$ ？', options: ['$(-2,\\,4)$', '$(2,\\,-4)$', '$(-2,\\,-4)$', '$(-1,\\,0)$'], answer: 0,
              sol: '每个分量乘 $-2$：$(-2,\\,4)$。长度变成原来的 2 倍，方向掉头。', view: [-4, 4, -3.5, 4.8] },
            { kind: 'num', title: '到卫星的距离', q: '**4.** 接收机在 $\\cx{\\vec x}=(1,\\,1,\\,1)$，卫星在 $\\vec s=(3,\\,4,\\,7)$（示意，单位千公里）。它们相距多少千公里？', ans: 7,
              hint: '先算差向量 $\\vec s-\\vec x$，再把三个分量平方、相加、开方。', ansTex: '7', sol: '先算差向量 $\\vec s-\\vec x=(2,\\,3,\\,6)$，再用勾股定理：$|\\vec s-\\vec x|=\\sqrt{4+9+36}=\\sqrt{49}=7$。' },
            { kind: 'mc', title: '一篮子的价格', q: '**5.** 经济学家常把一组价格写成向量。一斤米 3 元、一斤菜 5 元、一斤肉 15 元（示意），价格向量 $\\vec p=(3,\\,5,\\,15)$。所有东西都涨价 10%，新的价格向量是？', options: ['$(3.3,\\,5.5,\\,16.5)$', '$(3.1,\\,5.1,\\,15.1)$', '$(13,\\,15,\\,25)$', '$(0.3,\\,0.5,\\,1.5)$'], answer: 0,
              sol: '涨 10% 就是每个分量都乘 1.1：$1.1\\,\\vec p=(3.3,\\,5.5,\\,16.5)$——数乘。"每样都加 1 角钱"就不是数乘了：便宜的东西涨得多，贵的涨得少。' },
            { kind: 'num', title: 'ℝ⁵ 中的距离', q: '**6.** 在 $\\mathbb R^5$ 中，$\\vec u=(3,\\,4,\\,0,\\,5,\\,2)$，$\\vec v=(2,\\,2,\\,2,\\,1,\\,2)$。两点的距离 $d(\\vec u,\\vec v)=|\\vec u-\\vec v|$ 是多少？', ans: 5, unit: '', label: '$d=$', placeholder: '如 sqrt(30)',
              hint: '先逐分量算出 $\\vec u-\\vec v$，再平方、相加、开方。', ansTex: '5', sol: '$\\vec u-\\vec v=(1,\\,2,\\,-2,\\,4,\\,0)$，$|\\vec u-\\vec v|=\\sqrt{1+4+4+16+0}=\\sqrt{25}=5$。五维也好、一百维也好，距离公式都是"差、平方、相加、开方"。' },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -3, xmax: 5, ymin: -3.5, ymax: 3, equal: true, height: 400, xstep: 1, ystep: 1,
            draw(p) {
              const c = C();
              if (qi === 0) {
                const T0 = [-1, 1], H0 = [3, -2];
                if (revealed) { p.vec(T0[0], T0[1], 4, 0, { color: c.green, width: 2.4 }); p.vec(3, 1, 0, -3, { color: c.accent, width: 2.4 }); }
                p.dot(T0[0], T0[1], { color: c.ink2, r: 4 });
                p.vec(T0[0], T0[1], H0[0] - T0[0], H0[1] - T0[1], { color: c.gold, width: 3.2 });
                p.label('起点', T0[0], T0[1], { dx: -8, dy: -12, align: 'right', size: 12, color: c.ink2, bg: true });
                p.label('终点', H0[0], H0[1], { dx: 10, dy: 10, size: 12, color: c.gold, bg: true });
              } else if (qi === 1) {
                p.vec(0, 0, 2, 1, { color: c.green, width: 3 });
                p.vec(0, 0, -1, 3, { color: c.accent, width: 3, alpha: revealed ? 0.35 : 1 });
                p.tex('a', '\\ci{\\vec a}', 2, 1, { dx: 10, ax: 0, size: 15 });
                p.tex('b', '\\cj{\\vec b}', -1, 3, { dx: -10, ax: 1, size: 15 });
                if (revealed) { p.vec(2, 1, -1, 3, { color: c.accent, width: 3 }); p.vec(0, 0, 1, 4, { color: c.violet, width: 3.2 }); p.tex('s', '\\cb{\\vec a+\\vec b}', 1, 4, { dx: 10, ax: 0, size: 15, bg: true }); }
              } else if (qi === 2) {
                p.seg(-3, 6, 3, -6, { color: Theme.a('ink2', .3), width: 1, dash: [5, 6] });
                p.vec(0, 0, 1, -2, { color: c.gold, width: 3 });
                p.tex('v', '\\cx{\\vec v}', 1, -2, { dx: 10, ax: 0, size: 15 });
                if (revealed) { p.vec(0, 0, -2, 4, { color: c.violet, width: 3.2 }); p.tex('s', '\\cb{-2\\vec v}', -2, 4, { dx: 10, ax: 0, size: 15, bg: true }); }
              } else if (qi === 3) {
                const cam = LA.camFit(p, { yaw: -0.6, pitch: 0.36 }, { fit: 5.4, center: [2.8, 2.8, 3.4] });
                const gs = { color: c.ink2, width: 1, alpha: 0.1, glow: false };
                for (let k = 0; k <= 5; k++) { seg3(p, cam, [k, 0, 0], [k, 5, 0], gs); seg3(p, cam, [0, k, 0], [5, k, 0], gs); }
                LA.axes3(p, cam, { len: 7.6, labels: ['x', 'y', 'z'], alpha: 0.45 });
                const X0 = [1, 1, 1], S0 = [3, 4, 7];
                if (revealed) {
                  const st = { width: 1.6, dash: [4, 3], glow: false };
                  seg3(p, cam, X0, [3, 1, 1], Object.assign({ color: c.green }, st));
                  seg3(p, cam, [3, 1, 1], [3, 4, 1], Object.assign({ color: c.accent }, st));
                  seg3(p, cam, [3, 4, 1], S0, Object.assign({ color: c.blue }, st));
                  vec3(p, cam, X0, S0, { color: c.violet, width: 3 });
                  tex3(p, cam, 'd', '\\cb{7}', [2, 2.5, 4], { dx: -10, ax: 1, size: 16, bg: true });
                }
                LA.dot3(p, cam, ...X0, { color: c.gold, r: 5.5 });
                LA.dot3(p, cam, ...S0, { color: c.ink2, r: 5.5 });
                tex3(p, cam, 'x', '\\cx{\\vec x}=(1,1,1)', X0, { dx: 10, dy: 8, ax: 0, ay: 0, size: 14, bg: true });
                tex3(p, cam, 's', '\\vec s=(3,4,7)', S0, { dx: 10, ax: 0, size: 14, bg: true });
              } else if (qi === 5) {
                const U5 = [3, 4, 0, 5, 2], V5 = [2, 2, 2, 1, 2], D5 = U5.map((x, k) => x - V5[k]);
                [[U5, '\\vec u', 0], [V5, '\\vec v', 1], [D5, '\\cb{\\vec u-\\vec v}', 2]].forEach(([vals, lab, r]) => {
                  const y0 = 13 - r * 8.2, out = r === 2;
                  if (out && !revealed) { p.tex('q6r', '\\cb{\\vec u-\\vec v=\\ ?}', 2.5, y0, { size: 15 }); return; }
                  p.seg(0, y0, 5, y0, { color: c.axis, width: 1, glow: false });
                  vals.forEach((v0, k) => {
                    if (v0) p.rect(k + 0.2, y0, 0.6, v0 * 0.62, { fill: Theme.a(compName(k), out ? .45 : .72), color: out ? c.violet : compCol(k), width: 1.2, glow: false });
                    p.label(String(v0).replace('-', '−'), k + 0.5, y0, { dy: v0 >= 0 ? 12 : -12, align: 'center', size: 11.5, color: c.muted, num: true });
                  });
                  p.tex('q6' + r, lab, -0.75, y0 + 1.2, { size: 15 });
                });
              } else {
                const P0 = [3, 5, 15], NM = ['米', '菜', '肉'];
                p.seg(0.3, 0, 9.7, 0, { color: c.axis, width: 1, glow: false });
                P0.forEach((v, i) => {
                  const x = 1.6 + 3.1 * i;
                  p.rect(x - 0.95, 0, 0.9, v, { fill: Theme.a('gold', .55), color: c.gold, width: 1.2, glow: false });
                  p.label(LA.fmt(v, 1), x - 0.5, v, { dy: -10, align: 'center', size: 12, color: c.gold });
                  if (revealed) { p.rect(x + 0.05, 0, 0.9, 1.1 * v, { fill: Theme.a('violet', .55), color: c.violet, width: 1.2, glow: false }); p.label(LA.fmt(1.1 * v, 1), x + 0.5, 1.1 * v, { dy: -10, align: 'center', size: 12, color: c.violet }); }
                  p.label(NM[i], x, 0, { dy: 14, align: 'center', size: 12.5, color: c.ink2 });
                });
                p.labelPx('元 / 斤（示意）', 12, 14, { size: 11.5, color: c.muted, base: 'top' });
                if (revealed) p.labelPx('紫：每样都乘 1.1', p.W - 12, 14, { size: 11.5, color: c.violet, base: 'top', align: 'right' });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; revealed = false;
            const q = QS[i];
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题　' + U.esc(q.title);
            const flat = i >= 3;
            p.o.grid = !flat; p.o.axes = !flat; p.o.equal = i < 4;
            if (i === 5) p.setView(-1.4, 5.3, -5.2, 17.6);
            else if (i === 4) p.setView(0, 10, -2.4, 19.5);
            else if (i === 3) p.setView(0, 1, 0, 1);
            else p.setView(...q.view);
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'z1v-q' });
            if (q.kind === 'num') {
              L.p(box, q.q);
              let wrong = 0;
              W.numInput(box, {
                label: q.label || '距离 =', answer: q.ans, tol: 1e-3, unit: q.unit != null ? q.unit : '千公里', placeholder: q.placeholder || '如 sqrt(50)',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + q.hint : '答案是 $' + q.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: q.q, options: q.options, answer: q.answer, cols: 2, explain: q.sol, wrongExplain: q.sol, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            revealed = true; p.request();
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            const els = [];
            if (QS[i].kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: QS[i].sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            if (els.length) more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score === 5 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '箭头和一列数，你已经能来回切换了。' : '向量的运算都是"一个分量一个分量地来"——再做一遍试试。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 15 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：位置是一个向量',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。手机要算的"你在哪"，是一个向量：在地心坐标里是一列三个数 $\\cx{\\vec x}=(x_1,x_2,x_3)$；换到你脚下，就是东、北、天。',
              '卫星的位置也是一个向量 $\\vec s$。你到它的距离，是差向量的长度：$$\\cb{\\rho}=|\\vec s-\\cx{\\vec x}|=\\sqrt{(s_1-x_1)^2+(s_2-x_2)^2+(s_3-x_3)^2}$$',
              '手机测得到 $\\cb{\\rho}$，不知道的是 $\\cx{\\vec x}$。几颗卫星给出几个这样的方程，三个未知数藏在平方和的根号里。要把它们解出来，先得学会：怎样用几列数"凑"出另一列数。',
            ],
            notes: [
              '**向量**既有大小、又有方向：画出来是一支箭头，平移之后还是同一个向量。',
              '取定 $\\hat\\imath$、$\\hat\\jmath$、$\\hat k$（东、北、天），箭头就是**一列数**：$\\vec v=v_1\\hat\\imath+v_2\\hat\\jmath+v_3\\hat k$。',
              '**加法**：首尾相接，或平行四边形的对角线；对应分量相加。**数乘**：伸缩 $c$ 倍，$c<0$ 时掉头，$c=0$ 得零向量。',
              '**长度**：勾股定理用两次，$|\\vec v|=\\sqrt{v_1^2+v_2^2+v_3^2}$。两点之间的距离是差向量的长度。',
              '**三角不等式** $|\\vec a+\\vec b|\\le|\\vec a|+|\\vec b|$：证明的关键是 $(a_1^2+a_2^2)(b_1^2+b_2^2)-(a_1b_1+a_2b_2)^2=(a_1b_2-a_2b_1)^2$。',
              '**$n$ 维向量**：一列 $n$ 个数，$\\mathbb R^n$；运算逐分量，八条运算律照旧；$|\\vec v|=\\sqrt{v_1^2+\\cdots+v_n^2}$。一张 8×8 的小图是 $\\mathbb R^{64}$ 的一个点，像不像 = 距离远不远。',
              '**四维立方体**：$2^n$ 个顶点、$n2^{n-1}$ 条棱，一般 $f_k(n)=\\binom nk2^{n-k}$；用 $4\\times4$ 旋转矩阵在 $xw$ 平面里转、透视投影到三维，或用超平面 $x+y+z+w=c$ 切片（四面体 → 八面体 → 四面体）。',
              '应用：飞机的风三角（速度相加）、沙漠蚂蚁的路径积分（位移相加）、颜色立方体（调暗是数乘、混色是加权相加）、帆船抢风（力的分解）、价格向量（涨价是数乘）。',
            ],
            next: '下一章：凑出来。只用两支箭头的伸缩与相加，能到达平面上的哪些地方？鸡兔同笼、配平化学方程式，都是在"凑"。',
          });
        },
      },
    ],
  });
})();
