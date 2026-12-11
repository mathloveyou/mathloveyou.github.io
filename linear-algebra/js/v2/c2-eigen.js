/* =========================================================
   《纵横》卷二 · 第二章 方向不变（特征向量）
   ---------------------------------------------------------
   幕表：
    1 dzhanibekov  叙事              翻身的螺母
    2 hunt         讲解              找一找：不转的方向            → 卡 b2-def
      ＋ 长镜头「方向不变」插在 hunt 之后（js/v2/films/f2-eigen.js）
    4 lambda       讲解              λ 的大小与符号                → 卡 b2-line、b2-lambda
    5 eigenspace   讲解              特征空间（E_λ = N(A−λI)、几何重数、不同 λ 的特征向量无关） → 卡 b2-espace、b2-indep 〔增补〕
    6 invariant    讲解              跑不出去的子空间（直观版：不变平面的寻找）           → 卡 b2-invsub 〔增补〕
    7 zoo          讲解              特征向量图鉴
    8 building     应用 · 结构工程    楼怎样摇
    9 chladni      应用 · 声学        沙子画出的振动
   10 stress       应用 · 材料力学    从哪里裂开
   11 guess        趣题              猜一猜：哪条线不转
   12 complex      高观点            转圈的特征值
   13 quiz         挑战（3 星）       特征向量练习（六题，第 5 题是 3×3 的几何重数）
   14 milestone    收获              里程碑：排名是一个特征向量
   色彩：î / 第一列 绿 · ĵ / 第二列 朱 · 输入 x 金 · 输出 Ax 紫 · 特征方向、特征向量、λ 蓝；
         与 ĵ 同图时，警示用墨色虚线。
   规格见 zongheng/SPEC-v2.md（增补幕见 SPEC-v2-plus.md）。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const D2R = Math.PI / 180;

  Book.card({ id: 'b2-def', chapter: 'eigen', name: '特征向量', formula: 'A\\ck{\\vec v}=\\ck{\\lambda}\\,\\ck{\\vec v}\\quad(\\vec v\\ne\\vec 0)', desc: '被矩阵作用以后仍在原来那条直线上的非零向量叫特征向量，伸缩的倍数 $\\lambda$ 叫特征值。网页的排名是 $\\lambda=1$ 的特征向量：$M\\vec x=\\vec x$。' });
  Book.card({ id: 'b2-line', chapter: 'eigen', name: '特征直线', formula: 'A(c\\,\\ck{\\vec v})=\\ck{\\lambda}\\,(c\\,\\ck{\\vec v})', desc: '特征向量的任何非零倍数也是特征向量，特征值不变：它们铺成一条过原点的直线（特征空间）。所以排名只定到一个倍数，要规定分数加起来等于 1。' });
  Book.card({ id: 'b2-lambda', chapter: 'eigen', name: 'λ 的大小与符号', formula: '\\ck{\\lambda}>1\\ \\text{伸长}\\quad 0<\\ck{\\lambda}<1\\ \\text{缩短}\\quad \\ck{\\lambda}<0\\ \\text{反向}\\quad \\ck{\\lambda}=0\\ \\text{压扁}', desc: '在特征直线上，矩阵只做一件事：乘上 $\\lambda$。$\\lambda=1$ 时纹丝不动——排名就是这样的向量。' });

  Book.card({ id: 'b2-espace', chapter: 'eigen', name: '特征空间', formula: '\\ck{E_\\lambda}=N(A-\\lambda I),\\quad \\dim \\ck{E_\\lambda}=n-\\operatorname{rank}(A-\\lambda I)', desc: '$\\lambda$ 的全部特征向量连同 $\\vec 0$ 组成一个子空间：可以是一条线，也可以是一个平面甚至更大。它的维数叫几何重数。一点点扰动，就能让一个平面的特征空间裂成几条线。' });
  Book.card({ id: 'b2-indep', chapter: 'eigen', name: '不同特征值，特征向量无关', formula: '\\lambda_i\\ \\text{两两不同}\\ \\Rightarrow\\ \\ck{\\vec v_1},\\dots,\\ck{\\vec v_k}\\ \\text{线性无关}', desc: '证明：设它们的组合为 $\\vec 0$，"乘 $A$"减去"乘 $\\lambda_k$"，最后一项消掉，对个数归纳。所以 $n\\times n$ 矩阵有 $n$ 个不同的特征值时，特征向量组成一组基。' });
  Book.card({ id: 'b2-invsub', chapter: 'eigen', name: '不变子空间', formula: 'A(\\ck{U})\\subseteq\\ck{U}', desc: '$U$ 里的向量被 $A$ 送过去还在 $U$ 里。一维的不变子空间就是特征方向；三维旋转的转轴与垂直于它的平面都不变。三维里，不变平面的法线是 $A^{\\mathsf T}$ 的特征向量。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z2-eigen')) {
    document.head.appendChild(el('style', { id: 'css-z2-eigen', text: [
      '.z2e-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 15px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z2e-eq .katex { font-size: 1.02em; }',
      '.z2e-q .num-input { margin: .2em 0 .4em; }',
      '.z2e-q .quiz-opt .katex { font-size: .98em; }',
      '.fig-controls .seg.z2e-seg button { padding-left: 9px; padding-right: 9px; }',
    ].join('\n') }));
  }

  /* =========================================================
     二维小工具
     ========================================================= */
  const I2 = () => [[1, 0], [0, 1]];
  const mv2 = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv2 = M => { const d = det2(M); if (Math.abs(d) < 1e-9) return null; return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
  const col = (M, j) => [M[0][j], M[1][j]];
  const fromCols = (a, b) => [[a[0], b[0]], [a[1], b[1]]];
  const mm2 = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const f2 = (v, d = 2) => U.fmt(v, d, { fixed: true });
  const vstr = (v, d = 2) => '(' + LA.fmt(v[0], d) + ', ' + LA.fmt(v[1], d) + ')';
  const dirv = t => [Math.cos(t * D2R), Math.sin(t * D2R)];
  const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
  const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
  /** 角度（度）归到 (−180, 180] */
  const wrap180 = a => { let d = ((a + 180) % 360 + 360) % 360 - 180; if (d <= -180) d += 360; return d; };
  /** 两条直线方向（度）之间的夹角，0–90 */
  const lineDiff = (a, b) => { const d = ((a - b) % 180 + 180) % 180; return Math.min(d, 180 - d); };
  /** 向量所在直线的方向角，[0, 180) */
  const lineAng = v => { let t = Math.atan2(v[1], v[0]) / D2R; t = ((t % 180) + 180) % 180; return t >= 179.9999 ? 0 : t; };
  const tnum = (v, d, fixed) => {
    if (fixed) return (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d);
    return LA.fmt(v, d).replace('−', '-');
  };
  /** 2×2 矩阵的 TeX：第一列绿、第二列朱 */
  function texM(M, o = {}) {
    const d = o.d != null ? o.d : 2, mac = o.plain ? ['', ''] : ['\\ci', '\\cj'];
    const rows = M.map(r => r.map((v, j) => (mac[j] ? mac[j] + '{' + tnum(v, d, o.fixed) + '}' : tnum(v, d, o.fixed))).join('&')).join('\\\\');
    return '\\left[\\begin{array}{' + (o.fixed ? 'rr' : 'cc') + '}' + rows + '\\end{array}\\right]';
  }
  const plane = o => Object.assign({ grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false, equal: true }, o);
  const more = (ctx, text, els) => { els = [].concat(els); if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  /** 图框里、画布下方的一行公式 */
  function eqStrip(F) {
    const d = el('div', { class: 'z2e-eq' });
    F.el.insertBefore(d, F.controls);
    let last = null;
    d.set = html => { if (html !== last) { last = html; d.innerHTML = html; } };
    return d;
  }
  /**
   * 特征方向：kind = 'two'（两条）| 'one'（只有一条）| 'all'（每个方向都是，λI）| 'none'（复特征值）
   * dirs 是直线方向角（度，[0,180)），vals 是对应的 λ，vecs 是单位向量
   */
  function eigInfo(A) {
    const [[a, b], [c, d]] = A;
    const s = Math.max(1, Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d));
    if (Math.abs(b) < 1e-9 * s && Math.abs(c) < 1e-9 * s && Math.abs(a - d) < 1e-9 * s) return { kind: 'all', dirs: [], vals: [(a + d) / 2], vecs: [], l: (a + d) / 2 };
    const E = LA.eig2(A);
    if (!E.real) return { kind: 'none', dirs: [], vals: [], vecs: [], re: E.re, im: E.im };
    if (Math.abs(E.l1 - E.l2) < 1e-9 * s) return { kind: 'one', dirs: [lineAng(E.v1)], vals: [E.l1], vecs: [E.v1] };
    return { kind: 'two', dirs: [lineAng(E.v1), lineAng(E.v2)], vals: [E.l1, E.l2], vecs: [E.v1, E.v2] };
  }
  /**
   * 变换后的网格（同卷一第三章）：整数格线经 M 送过去（蓝），半格的细线更淡，两条轴的像更亮。
   * o: { alpha, minor, color, width, axes, maxR }
   */
  function warpGrid(p, M, o = {}) {
    const c = C(), g = p.ctx, al = (o.alpha != null ? o.alpha : 1) * p.ga;
    if (al <= 0.003) return;
    const v = p.v, corners = [[v.xmin, v.ymin], [v.xmax, v.ymin], [v.xmin, v.ymax], [v.xmax, v.ymax]];
    let R = Math.max(...corners.map(q => Math.max(Math.abs(q[0]), Math.abs(q[1]))));
    const Mi = inv2(M);
    if (Mi && Math.abs(det2(M)) > 2e-3) R = Math.max(R, ...corners.map(q => { const w = mv2(Mi, q); return Math.max(Math.abs(w[0]), Math.abs(w[1])); }));
    else R *= 4;
    R = Math.min(Math.ceil(R) + 1, o.maxR || 40);
    const P = (x, y) => [p.X(M[0][0] * x + M[0][1] * y), p.Y(M[1][0] * x + M[1][1] * y)];
    const lines = ks => {
      g.beginPath();
      for (const k of ks) {
        let a = P(k, -R), b = P(k, R); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
        a = P(-R, k); b = P(R, k); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
      }
    };
    const colr = o.color || c.blue;
    g.save();
    g.lineCap = 'butt'; g.setLineDash([]);
    if (o.minor !== false) {
      const ks = []; for (let k = -R; k < R; k++) ks.push(k + 0.5);
      lines(ks); g.strokeStyle = colr; g.globalAlpha = al * 0.13; g.lineWidth = 0.8; g.stroke();
    }
    const ks = []; for (let k = -R; k <= R; k++) if (k) ks.push(k);
    lines(ks); g.strokeStyle = colr; g.globalAlpha = al * 0.42; g.lineWidth = o.width || 1.1; g.stroke();
    if (o.axes !== false) { lines([0]); g.strokeStyle = c.ink; g.globalAlpha = al * 0.62; g.lineWidth = 1.5; g.stroke(); }
    g.restore();
  }
  /** 箭头尖外侧的 KaTeX 标签 */
  function tipLabel(p, key, tex, v, o = {}) {
    const px = p.X(v[0]), py = p.Y(v[1]), dx = px - p.X(0), dy = py - p.Y(0), L = Math.hypot(dx, dy);
    const off = o.off || 16;
    const ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 16, color: o.color, alpha: o.alpha, bg: o.bg });
  }
  /** 过原点、方向角 t（度）的一条直线，贯穿视窗 */
  function eigLine(p, t, o = {}) {
    const u = dirv(t), R = 30;
    p.seg(-R * u[0], -R * u[1], R * u[0], R * u[1], Object.assign({ color: C().blue, width: 2, alpha: 0.6 }, o));
  }
  /** î、ĵ 的像（矩阵的两列） */
  function basisArrows(p, M, o = {}) {
    const c = C(), a = o.alpha != null ? o.alpha : 1, w = o.width || 2.6;
    if (a <= 0.003) return;
    p.vec(0, 0, M[0][0], M[1][0], { color: c.green, width: w, alpha: a, head: 11 });
    p.vec(0, 0, M[0][1], M[1][1], { color: c.accent, width: w, alpha: a, head: 11 });
  }

  /* =========================================================
     三维小工具（叙事幕的刚体）
     ========================================================= */
  const I3 = () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  /** 绕单位轴转的旋转矩阵：exp(h [w]×)（罗德里格斯公式） */
  function rodrigues(w, h) {
    const n = Math.hypot(w[0], w[1], w[2]), th = n * h;
    if (th < 1e-12) return I3();
    const x = w[0] / n, y = w[1] / n, z = w[2] / n, c = Math.cos(th), s = Math.sin(th), k = 1 - c;
    return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
  }
  /** 按列做施密特正交化（消掉积分累积的误差） */
  function orthoCols(R) {
    const cl = j => [R[0][j], R[1][j], R[2][j]];
    const unit = v => { const n = LA.norm(v) || 1; return v.map(x => x / n); };
    const a = unit(cl(0)), b0 = cl(1), b = unit(LA.sub(b0, LA.scale(a, LA.dot(a, b0)))), c = LA.cross(a, b);
    return [[a[0], b[0], c[0]], [a[1], b[1], c[1]], [a[2], b[2], c[2]]];
  }

  /* ---------- 三维小工具（特征空间、不变子空间两幕） ---------- */
  const unit3 = v => { const n = Math.hypot(v[0], v[1], v[2]) || 1; return v.map(x => x / n); };
  /** 两个向量是否共线（相对容差） */
  const par3 = (a, b) => LA.norm(LA.cross(a, b)) <= 1e-6 * Math.max(1e-12, LA.norm(a) * LA.norm(b));
  /** 以 n 为法线的平面的一组单位正交基 */
  function planeBasis(n) { const a = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]; const e1 = unit3(LA.cross(n, a)); return [e1, LA.cross(unit3(n), e1)]; }
  /** 平面片：顶点 ±s·e1 ± s·e2；o: { fillAlpha, grid（每半边的格线数）, width, alpha, dash } */
  function sheet(p, cam, e1, e2, s, color, o = {}) {
    const P = (a, b) => LA.add(LA.scale(e1, a * s), LA.scale(e2, b * s));
    LA.poly3(p, cam, [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], { fill: color, fillAlpha: o.fillAlpha != null ? o.fillAlpha : 0.14, color, width: o.width || 1.2, alpha: o.alpha != null ? o.alpha : 0.8, glow: false, dash: o.dash || null });
    const g = o.grid || 0;
    for (let k = 1; k < 2 * g; k++) {
      const t = -1 + k / g;
      LA.line3(p, cam, [P(t, -1), P(t, 1)], { color, width: 0.8, alpha: 0.3, glow: false });
      LA.line3(p, cam, [P(-1, t), P(1, t)], { color, width: 0.8, alpha: 0.3, glow: false });
    }
  }
  const line3d = (p, cam, d, L, o) => LA.line3(p, cam, [LA.scale(d, -L), LA.scale(d, L)], Object.assign({ glow: false }, o));
  /** 三维点旁的 KaTeX 标签 */
  function lab3(p, cam, key, tex, X, dx, dy, o = {}) { const q = cam.P(X[0], X[1], X[2]); p.texPx(key, tex, q[0] + dx, q[1] + dy, Object.assign({ size: 14 }, o)); }
  /** LA.cam 的逆：屏幕右 xr、屏幕上 v、朝向观者 d → 世界坐标 */
  function unproject(cam, xr, v, d) {
    const cy = Math.cos(cam.o.yaw), sy = Math.sin(cam.o.yaw), cp = Math.cos(cam.o.pitch), sp = Math.sin(cam.o.pitch);
    const z = v * cp + d * sp, yr = v * sp - d * cp;
    return [xr * cy + yr * sy, -xr * sy + yr * cy, z];
  }

  /* =========================================================
     克拉德尼板（近似）：f = cos α·cos mπx cos nπy + sin α·cos nπx cos mπy，x, y ∈ [0, 1]
     ========================================================= */
  function chladniF(m, n, al) {
    const ca = Math.cos(al), sa = Math.sin(al), PI = Math.PI;
    return (x, y) => {
      const cmx = Math.cos(m * PI * x), smx = Math.sin(m * PI * x), cny = Math.cos(n * PI * y), sny = Math.sin(n * PI * y);
      const cnx = Math.cos(n * PI * x), snx = Math.sin(n * PI * x), cmy = Math.cos(m * PI * y), smy = Math.sin(m * PI * y);
      return [
        ca * cmx * cny + sa * cnx * cmy,
        -PI * (ca * m * smx * cny + sa * n * snx * cmy),
        -PI * (ca * n * cmx * sny + sa * m * cnx * smy),
      ];
    };
  }
  /** 节线（f = 0）：在 N×N 的格子上做行进方块，返回线段列表 */
  function nodalSegs(F, N) {
    const val = [];
    for (let i = 0; i <= N; i++) { const row = []; for (let j = 0; j <= N; j++) row.push(F(j / N, i / N)[0]); val.push(row); }
    const segs = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const v = [val[i][j], val[i][j + 1], val[i + 1][j + 1], val[i + 1][j]];
      const P = [[j, i], [j + 1, i], [j + 1, i + 1], [j, i + 1]];
      const pts = [];
      for (let k = 0; k < 4; k++) {
        const a = v[k], b = v[(k + 1) % 4];
        if ((a < 0) !== (b < 0)) {
          const t = a / (a - b), A = P[k], B = P[(k + 1) % 4];
          pts.push([(A[0] + (B[0] - A[0]) * t) / N, (A[1] + (B[1] - A[1]) * t) / N]);
        }
      }
      if (pts.length >= 2) segs.push([pts[0], pts[1]]);
      if (pts.length === 4) segs.push([pts[2], pts[3]]);
    }
    return segs;
  }
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 2;

  Book.chapter({
    id: "eigen",
    title: "方向不变",
    subtitle: "特征向量",
    blurb: "变换以后，仍在原来那条直线上的向量。",
    question: "矩阵几乎把每个向量都转开了。**有没有向量，变换以后方向不变、只是伸缩？**",
    outro: "$A\\vec v=\\lambda\\vec v$：这样的向量叫特征向量。网页的排名，就是一个特征向量。",
    scenes: [
      /* ================= 1 叙事：翻身的螺母 ================= */
      {
        id: 'dzhanibekov', kind: 'story', title: '翻身的螺母',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1985 年，苏联宇航员**贾尼别科夫**在礼炮 7 号空间站里拆一件货物。他拧下一只蝶形螺母，螺母离开螺杆，在失重的舱里一边转、一边慢慢飘开。',
            '奇怪的事发生了：飘了几秒，螺母忽然**翻了个身**，换成反方向转；又过几秒，再翻回来……一次又一次，没有任何东西碰它。',
            '这其实是力学里早就知道的事，叫作"网球拍定理"。18 世纪 60 年代，**欧拉**研究刚体的转动：每个物体都有三条互相垂直的**主轴**。绕转动惯量（转起来的"惰性"）最大、最小的两条轴转，很稳；绕中间那条轴转，稍有偏差就会翻过去。',
            '右图是一块长、宽、厚各不相同的板（示意，按欧拉的方程实时计算），开始时转轴都只偏了一点点。换着绕三条轴转，看哪一种会翻身。也可以自己试：用橡皮筋捆好一本书向上抛，让它绕三条轴各转一次。',
            '主轴从哪里来？物体对转动的"惰性"由一个 $3\\times3$ 的矩阵描述，叫**惯性张量**。一般来说，它把转动的方向送到另一个方向去；只有沿着主轴转时，送过去的方向**和原来一样**。主轴就是这个矩阵的**特征向量**。',
            '"特征"译自德语 eigen，意思是"自己的、固有的"；希尔伯特在 1904 年前后研究积分方程时用开了这个词。物理学里也译作"本征"。',
            '这一章就找这种**被矩阵作用以后方向不变**的向量。网页的排名也是一个：$M\\vec x=\\vec x$。',
          ]);

          const DIM = [2.0, 1.0, 0.36];                                       // 板的长、宽、厚（沿三条主轴）
          const IN = [DIM[1] * DIM[1] + DIM[2] * DIM[2], DIM[0] * DIM[0] + DIM[2] * DIM[2], DIM[0] * DIM[0] + DIM[1] * DIM[1]];
          const AXN = ['最长的轴', '中间的轴', '最短的轴'];
          const OMEGA = 3.4, EPS = 0.03;
          const view = { yaw: -0.55, pitch: 0.3 };
          let ax = ctx.state.ax != null ? ctx.state.ax : 1, R = I3(), w = [0, 0, 0], simT = 0, flips = 0, sgn = 1, frames = 0;
          function reset() {
            const k = ax, set = (j, v) => { for (let i = 0; i < 3; i++) R[i][j] = v[i]; };
            R = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
            // 第 k 条主轴竖直向上，另两条按右手系排开
            set(k, [0, 0, 1]); set((k + 1) % 3, [1, 0, 0]); set((k + 2) % 3, [0, 1, 0]);
            w = [0, 0, 0]; w[k] = OMEGA; w[(k + 1) % 3] = OMEGA * EPS * 0.6; w[(k + 2) % 3] = OMEGA * EPS * 0.8;
            simT = 0; flips = 0; sgn = 1;
          }
          const deriv = v => [(IN[1] - IN[2]) / IN[0] * v[1] * v[2], (IN[2] - IN[0]) / IN[1] * v[2] * v[0], (IN[0] - IN[1]) / IN[2] * v[0] * v[1]];
          const addk = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
          function step(h) {
            const k1 = deriv(w), k2 = deriv(addk(w, k1, h / 2)), k3 = deriv(addk(w, k2, h / 2)), k4 = deriv(addk(w, k3, h));
            const w1 = w.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
            R = LA.mul(R, rodrigues([(w[0] + w1[0]) / 2, (w[1] + w1[1]) / 2, (w[2] + w1[2]) / 2], h));
            w = w1;
          }
          reset();
          const F = W.figure(fig, { title: '一块板，绕三条主轴转', legend: [['blue', '三条主轴'], ['gold', '开始时的转轴']] });
          const LIGHT = (() => { const v = [-0.35, -0.55, 0.76], n = LA.norm(v); return v.map(x => x / n); })();
          const p = new Plot(F.body, {
            xmin: -1, xmax: 1, ymin: -1, ymax: 1, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 1.18 });
              const half = DIM.map(d => d / 2);
              const Wd = v => LA.mv(R, v);
              // 六个面：按深度从远到近画（半透明）
              const faces = [];
              for (let j = 0; j < 3; j++) for (const s of [-1, 1]) {
                const a = (j + 1) % 3, b = (j + 2) % 3, pts = [];
                for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = [0, 0, 0]; q[j] = s * half[j]; q[a] = u * half[a]; q[b] = v * half[b]; pts.push(Wd(q)); }
                const nrm = [0, 0, 0]; nrm[j] = s;
                const nw = Wd(nrm), depth = pts.reduce((m, q) => m + cam.P(q[0], q[1], q[2])[2], 0) / 4;
                faces.push({ pts, j, depth, lit: 0.5 + 0.5 * LA.dot(nw, LIGHT) });
              }
              faces.sort((f, g) => f.depth - g.depth);
              faces.forEach(f => {
                const spin = f.j === ax;
                LA.poly3(p, cam, f.pts, { fill: spin ? c.gold : c.ink2, fillAlpha: (spin ? 0.16 : 0.08) + 0.26 * f.lit, color: c.ink2, width: 1.1, alpha: 0.75, glow: false });
              });
              // 三条主轴（惯性张量的特征向量）
              for (let j = 0; j < 3; j++) {
                const L = half[j] + 0.32, e = [0, 0, 0]; e[j] = L;
                LA.line3(p, cam, [Wd(LA.scale(e, -1)), Wd(e)], { color: c.blue, width: j === ax ? 1.2 : 1.8, alpha: 0.85 });
              }
              // 开始时的转轴：金色箭头（看它翻身）
              const e = [0, 0, 0]; e[ax] = half[ax] + 0.62;
              LA.arrow3(p, cam, [0, 0, 0], Wd(e), { color: c.gold, width: 2.8, head: 11 });
              p.labelPx('拖动画面可以换个角度看', 12, p.H - 14, { size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view);
          const seg = W.seg(AXN.map((t, i) => ({ label: '绕' + t.replace('的轴', ''), value: i })), { value: ax, onChange: v => { ax = v; ctx.state.ax = v; ctx.save(); reset(); cap(); upd(); } });
          F.controls.append(seg, W.btn('重来', () => { reset(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rT = W.readout('转了', { parent: ro });
          const rF = W.readout('金色转轴翻身', { parent: ro, color: 'gold' });
          const rI = W.readout('这条轴的转动惯量', { parent: ro, color: 'blue' });
          function cap() {
            F.setCaption(ax === 1 ? '绕中间的轴：转轴开始只偏一点点，几秒后整块板翻过去，过一会儿又翻回来。' : ax === 0 ? '绕最长的轴（转动惯量最小）：转轴只轻轻晃，一直不翻。' : '绕最短的轴（转动惯量最大，像飞盘）：很稳，一直不翻。');
          }
          function upd() {
            rT.set(U.fmt(simT, 1, { fixed: true }) + ' 秒');
            rF.set(flips + ' 次');
            rI.set(['最小', '中间', '最大'][ax]);
            p.request();
          }
          cap(); upd();
          U.loop(dt => {
            const n = 8;
            for (let i = 0; i < n; i++) step(dt / n);
            simT += dt;
            if (++frames % 30 === 0) R = orthoCols(R);
            const s = Math.sign(R[2][ax]);
            if (s && s !== sgn) { sgn = s; flips++; }
            upd();
          });
        },
      },

      /* ================= 2 讲解：找一找：不转的方向 ================= */
      {
        id: 'hunt', kind: 'lesson', title: '找一找：不转的方向',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '矩阵把一个向量送到另一个向量，一般连方向都变了：$\\cx{\\vec x}$ 和 $\\cb{A\\vec x}$ 指向不同的地方。要看清一个矩阵到底"做了什么"，最省事的办法是先找出它**不改变方向**的向量——在那些方向上，矩阵只做一件事：伸缩。' });
          U.paras(text, [
            '右图：金色的 $\\cx{\\vec x}$ 在单位圆上，紫色的 $\\cb{A\\vec x}$ 是它被矩阵 $A$ 送到的地方。拖动 $\\vec x$ 的箭头尖，绕着圆走一圈（或者按"转一圈"）。',
            '几乎每个方向都被转开了一个角度。下面的小图记下"转开了多少度"：曲线碰到 $0^\\circ$（或 $\\pm180^\\circ$）的地方，$A\\vec x$ 和 $\\vec x$ 落在同一条直线上。',
            '把 $\\vec x$ 拖到那里——它会被吸住，和 $A\\vec x$ 一起变成{k|蓝色}。',
          ]);

          const MATS = [
            { label: '例一', M: [[1.6, 0.6], [0.3, 0.9]], cap: '例一：两个方向不转，一个伸长、一个缩短。两条线并不垂直。' },
            { label: '例二', M: [[0.5, 1], [1, 0.5]], cap: '例二：有一个方向上的 $A\\vec x$ 指向正对面——转开 $180^\\circ$，仍在同一条直线上（$\\lambda$ 是负数）。' },
            { label: '例三', M: LA.scale(LA.rot2(40 * D2R), 1.1), cap: '例三：转 $40^\\circ$ 再放大 1.1 倍。曲线始终不碰 0——每个方向都被转开了，这个矩阵没有（实数的）特征向量。' },
          ];
          let mi = 0, th = 140, told = false, sweep = null, hold = 0, swept = 0;
          const found = new Set();
          let info = eigInfo(MATS[0].M);
          const A = () => MATS[mi].M;
          const turnAt = t => { const x = dirv(t), y = mv2(A(), x); return Math.atan2(cross2(x, y), dot2(x, y)) / D2R; };
          /** 小图的纵向范围：跟着这个矩阵最大的转角走 */
          const rangeOf = () => { let m = 0; for (let t = 0; t < 360; t += 2) m = Math.max(m, Math.abs(turnAt(t))); return Math.max(45, Math.ceil(m * 1.15 / 5) * 5); };
          let SR = rangeOf();
          const eigAngles = () => info.dirs.flatMap(d => [d, d + 180]);
          const eigIdx = () => { for (let i = 0; i < info.dirs.length; i++) if (lineDiff(th, info.dirs[i]) < 0.05) return i; return -1; };
          const F = W.figure(fig, { title: '单位圆上的 x 与它的像 Ax', legend: [['gold', '$\\vec x$'], ['violet', '$A\\vec x$'], ['blue', '方向不变']] });
          const p = new Plot(F.body, plane({
            xmin: -2.2, xmax: 2.2, ymin: -1.4, ymax: 1.4, height: 320,
            draw(p) {
              const c = C(), M = A(), x = dirv(th), y = mv2(M, x), k = eigIdx(), eig = k >= 0;
              found.forEach(i => { if (info.dirs[i] != null) eigLine(p, info.dirs[i], { width: 1.6, alpha: 0.5 }); });
              p.circle(0, 0, 1, { color: c.ink2, width: 1.2, alpha: 0.4, glow: false });
              const ell = [];
              for (let j = 0; j <= 120; j++) { const t = j / 120 * 2 * Math.PI; ell.push(mv2(M, [Math.cos(t), Math.sin(t)])); }
              p.path(ell, { color: c.violet, width: 1.2, alpha: 0.45, dash: [5, 5], glow: false });
              const phi = turnAt(th);
              if (!eig && Math.abs(phi) > 1) p.arc(0, 0, 0.42, th * D2R, (th + phi) * D2R, { color: c.ink2, width: 1.4, alpha: 0.7, glow: false });
              p.vec(0, 0, y[0], y[1], { color: eig ? c.blue : c.violet, width: 3, head: 12 });
              p.vec(0, 0, x[0], x[1], { color: eig ? c.blue : c.gold, width: 2.6, head: 11, alpha: eig ? 0.75 : 1 });
              tipLabel(p, 'lx', eig ? '\\ck{\\vec x}' : '\\cx{\\vec x}', x, { off: 18 });
              tipLabel(p, 'ly', eig ? '\\ck{A\\vec x=' + LA.fmt(dot2(x, y), 2) + '\\,\\vec x}' : '\\cb{A\\vec x}', y, { off: eig ? 44 : 22, bg: eig });
              p.dot(0, 0, { color: c.ink, r: 3 });
              p.texPx('M', 'A=' + texM(M), 12, 12, { ax: 0, ay: 0, size: 15, bg: true });
            },
          }));
          const q = new Plot(F.body, {
            xmin: -16, xmax: 366, ymin: -SR, ymax: SR * 1.12, height: 116, grid: false, axes: false,
            draw(q) {
              const c = C(), g = q.ctx;
              [[0, 0.75], [180, 0.4], [-180, 0.4]].forEach(([y, a]) => { if (Math.abs(y) < SR) q.seg(0, y, 360, y, { color: c.blue, width: 1, dash: [4, 4], alpha: a, glow: false }); });
              q.seg(0, -SR, 0, SR, { color: c.axis, width: 1, glow: false });
              // 转角曲线（跨过 ±180° 时断开）
              g.save(); g.beginPath();
              let last = null;
              for (let t = 0; t <= 360; t += 1) {
                const ph = turnAt(t), X = q.X(t), Y = q.Y(ph);
                if (last == null || Math.abs(ph - last) > 180) g.moveTo(X, Y); else g.lineTo(X, Y);
                last = ph;
              }
              q._stroke({ color: c.violet, width: 1.8 }, c.violet, 1.8);
              g.restore();
              eigAngles().forEach(e => { const ee = ((e % 360) + 360) % 360; q.dot(ee, turnAt(ee), { color: c.blue, r: 3.6, alpha: 0.9 }); });
              q.seg(th, -SR, th, SR, { color: c.gold, width: 1.2, dash: [3, 3], alpha: 0.9, glow: false });
              q.dot(th, turnAt(th), { color: eigIdx() >= 0 ? c.blue : c.gold, r: 4.5 });
              [0, 90, 180, 270, 360].forEach(t => q.labelPx(t + '°', q.X(t), q.H - 7, { size: 10.5, num: true, color: c.muted, align: 'center' }));
              q.labelPx('转开的角度', q.X(4), 11, { size: 11, color: c.muted });
              q.labelPx('0°', q.X(-3), q.Y(0), { size: 10, num: true, color: c.muted, align: 'right' });
              if (SR > 180) q.labelPx('±180°', q.X(-3), q.Y(-180) - 2, { size: 9.5, num: true, color: c.muted, align: 'right' });
              q.labelPx('x 的方向 →', q.W - 8, 11, { size: 11, color: c.muted, align: 'right' });
            },
          });
          q.pointer({ down: x => { stopSweep(); setTh(x, true); }, move: (x, y, pressed) => { if (pressed) setTh(x, true); } });
          p.handle({ get: () => dirv(th), set: (px, py) => { stopSweep(); setTh(Math.atan2(py, px) / D2R, true); }, color: () => (eigIdx() >= 0 ? C().blue : C().gold) });
          const seg = W.seg(MATS.map((m, i) => ({ label: m.label, value: i })), { value: mi, onChange: v => { stopSweep(); mi = v; info = eigInfo(A()); found.clear(); SR = rangeOf(); q.setView(-16, 366, -SR, SR * 1.12); F.setCaption(MATS[v].cap); upd(); } });
          const play = W.playBtn(on => { if (on) startSweep(); else stopSweep(); }, { small: true, label: '转一圈' });
          F.controls.append(seg, play);
          F.setCaption(MATS[0].cap);
          const ro = W.readouts(fig);
          const rTh = W.readout('$\\vec x$ 的方向', { parent: ro, color: 'gold' });
          const rPh = W.readout('转开的角度', { parent: ro });
          const rL = W.readout('$|A\\vec x|\\div|\\vec x|$', { parent: ro, color: 'violet' });
          const rE = W.readout('特征值 $\\lambda$', { parent: ro, color: 'blue' });

          function setTh(t, snapOK) {
            th = ((t % 360) + 360) % 360;
            if (snapOK) for (const e of eigAngles()) if (Math.abs(wrap180(th - e)) < 2.5) { th = ((e % 360) + 360) % 360; break; }
            upd();
          }
          function startSweep() {
            if (sweep) sweep.stop();
            swept = 0; hold = 0;
            sweep = U.loop(dt => {
              if (hold > 0) { hold -= dt; return; }
              const stepA = 48 * dt;
              const hits = eigAngles().map(e => ((e - th) % 360 + 360) % 360).filter(d => d > 0.02 && d <= stepA).sort((a, b) => a - b);
              if (hits.length) { setTh(th + hits[0], false); swept += hits[0]; hold = 1.2; }
              else { setTh(th + stepA, false); swept += stepA; }
              if (swept >= 360) { stopSweep(); }
            });
          }
          function stopSweep() { if (sweep) { sweep.stop(); sweep = null; } if (play.playing) play.playing = false; }
          function upd() {
            const x = dirv(th), y = mv2(A(), x), k = eigIdx();
            if (k >= 0) found.add(k);
            rTh.set(Math.round(th) + '°');
            const ph = turnAt(th);
            rPh.set(k >= 0 ? (Math.abs(ph) > 90 ? '180°（掉头）' : '0°') : (ph > 0 ? '+' : '−') + U.fmt(Math.abs(ph), 1, { fixed: true }) + '°');
            rL.set(f2(LA.norm(y)));
            rE.set(k >= 0 ? f2(dot2(x, y)) : '—');
            p.request(); q.request();
            if (k >= 0 && !told) { told = true; ctx.award('b2-def'); reveal(); }
          }
          function reveal() {
            const tmp = el('div');
            W.keybox(tmp, {
              title: '特征向量与特征值',
              tex: 'A\\ck{\\vec v}=\\ck{\\lambda}\\,\\ck{\\vec v}\\qquad(\\ck{\\vec v}\\ne\\vec 0)',
              note: '被 $A$ 作用以后仍在原来那条直线上的非零向量 $\\vec v$，叫作 $A$ 的**特征向量**；伸缩的倍数 $\\lambda$ 叫作对应的**特征值**。',
            });
            U.paras(tmp, [
              '找到了！在这个方向上，$A$ 不转、只伸缩，伸缩的倍数读在"特征值 $\\lambda$"里。',
              '换个例子再找一找：例一有两个方向；例二有一个方向是"掉头"的，$\\lambda$ 是负数；例三一个也没有。$\\vec v=\\vec 0$ 不算——零向量没有方向。',
            ]);
            W.callout(tmp, { kind: 'world', title: '终极问题', text: [
              '序章里，网页的排名 $\\cx{\\vec x}$ 要满足 $M\\vec x=\\vec x$：被转移矩阵乘了以后**原封不动**。这正是 $\\lambda=1$ 的特征向量。',
              LA.WEB.n + ' 个网页的 $M$ 是 $' + LA.WEB.n + '\\times' + LA.WEB.n + '$ 的，画不出单位圆，道理却一样：排名是 $M$ 不转、也不伸缩的那个方向。',
            ] });
            more(ctx, text, Array.from(tmp.children));
          }
          upd();
        },
      },

      /* ================= 4 讲解：λ 的大小与符号 ================= */
      {
        id: 'lambda', kind: 'lesson', title: 'λ 的大小与符号',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '找到了方向不变的向量，事情还没完：在这些方向上，矩阵到底做了什么？有的被拉长，有的缩短，有的掉头，有的被压成一个点。还有，特征向量是**一支**箭头，还是**一整条**线？' });
          U.paras(text, [
            '右图的矩阵有两条方向不变的直线（{k|蓝色}）：粗的那条上，每个向量都乘上 $\\ck{\\lambda_1}$；细的那条上乘 $\\ck{\\lambda_2}=0.6$。',
            '用按钮或滑块改 $\\lambda_1$，再按"变形"，看网格从原样变过去。盯住粗蓝线上的点：它们始终沿着这条线走，从不离开。',
          ]);
          W.callout(text, { kind: 'key', title: 'λ 告诉你什么', text: [
            '$\\lambda>1$：沿这个方向**伸长**；$0<\\lambda<1$：**缩短**；',
            '$\\lambda<0$：**掉头**，穿过原点到另一侧；',
            '$\\lambda=0$：整条线**压扁**成原点；$\\lambda=1$：**纹丝不动**。',
          ] });
          U.paras(text, [
            '再拖金色的 $\\cx{\\vec x}$。把它放到粗蓝线上任何地方——近一点、远一点、原点的另一侧——它都是特征向量，而且 $\\lambda$ 都一样。',
          ]);
          W.quiz(text, {
            q: '$\\ck{\\vec v}$ 是 $A$ 的特征向量，$\\lambda=-2$。那么 $3\\vec v$ 呢？',
            options: ['也是特征向量，$\\lambda=-2$', '也是特征向量，$\\lambda=-6$', '不是特征向量', '也是特征向量，$\\lambda=6$'],
            answer: 0, cols: 2,
            explain: '$A(3\\vec v)=3\\,A\\vec v=3\\cdot(-2\\vec v)=-2\\,(3\\vec v)$。向量变长 3 倍，像也变长 3 倍，伸缩的倍数不变。',
            onResult: ok => { if (ok) gotLineFn(); },
          });

          const T1 = 24, T2 = 118, L2 = 0.6;
          const v1 = dirv(T1), v2 = dirv(T2), P = fromCols(v1, v2), Pi = inv2(P);
          const Aof = l => mm2(mm2(P, [[l, 0], [0, L2]]), Pi);
          const CAT = { grow: '伸长', shrink: '缩短', flip: '反向（掉头）', zero: '压扁成原点', one: '纹丝不动' };
          const cat = l => (Math.abs(l) < 1e-9 ? 'zero' : Math.abs(l - 1) < 1e-9 ? 'one' : l < 0 ? 'flip' : l < 1 ? 'shrink' : 'grow');
          let l1 = 2, t = 1, x = [-1.35, 1.05], tw = null, gotLine = false, gotLam = false;
          const seen = new Set(['grow']);
          const sOn = [[], []];
          /** x 在哪条特征直线上（0 粗、1 细、−1 都不在） */
          const lineOf = v => (Math.abs(cross2(v, v1)) < 1e-6 ? 0 : Math.abs(cross2(v, v2)) < 1e-6 ? 1 : -1);
          const F = W.figure(fig, { title: '两条不转的直线', legend: [['blue', '特征直线'], ['gold', '$\\vec x$'], ['violet', '$A\\vec x$']] });
          const p = new Plot(F.body, plane({
            xmin: -3.1, xmax: 3.1, ymin: -2.35, ymax: 2.35, height: 380,
            draw(p) {
              const c = C(), A = Aof(l1), At = LA.lerpM(I2(), A, t);
              warpGrid(p, At, { alpha: 0.5 });
              eigLine(p, T1, { width: 2.6, alpha: 0.8 });
              eigLine(p, T2, { width: 1.3, alpha: 0.45 });
              p.tex('l1', '\\ck{\\lambda_1=' + tnum(l1, 2) + '}', 2.55 * v1[0], 2.55 * v1[1], { dy: 16, size: 15, bg: true });
              p.tex('l2', '\\ck{\\lambda_2=0.6}', -2.0 * v2[0], -2.0 * v2[1], { dx: 40, size: 14, bg: true });
              // 粗线上的一排点：都被乘上同一个 λ₁
              const k = 1 + t * (l1 - 1);
              [-2.1, -1.4, -0.75, 0.75, 1.4, 2.1].forEach(s => {
                const a = [s * v1[0], s * v1[1]], b = [k * s * v1[0], k * s * v1[1]];
                if (Math.abs(k - 1) > 0.02) p.seg(a[0], a[1], b[0], b[1], { color: c.blue, width: 1.2, alpha: 0.45, glow: false });
                p.dot(a[0], a[1], { color: c.gold, r: 3, alpha: 0.55, glow: false });
                p.dot(b[0], b[1], { color: c.blue, r: 4.2 });
              });
              const y = mv2(At, x), on = lineOf(x) >= 0;
              LA.arrow(p, x, { color: c.gold, width: 2.4 });
              p.vec(0, 0, y[0], y[1], { color: on ? c.blue : c.violet, width: 3, head: 11 });
              tipLabel(p, 'lx', '\\cx{\\vec x}', x, { off: 18 });
              tipLabel(p, 'ly', on ? '\\ck{A\\vec x}' : '\\cb{A\\vec x}', y, { off: 22 });
              p.dot(0, 0, { color: c.ink, r: 3 });
            },
          }));
          p.handle({
            get: () => x, color: 'gold',
            set: (px, py) => {
              let v = [U.clamp(px, -2.9, 2.9), U.clamp(py, -2.2, 2.2)];
              for (const u of [v1, v2]) if (Math.abs(cross2(v, u)) < 0.09) { const s = dot2(v, u); v = [s * u[0], s * u[1]]; break; }
              if (Math.hypot(v[0], v[1]) < 0.15) return;
              x = v; upd();
            },
          });
          const PRE = [{ label: '伸长', value: 2 }, { label: '缩短', value: 0.5 }, { label: '反向', value: -1 }, { label: '压扁', value: 0 }, { label: '不动', value: 1 }];
          const seg = W.seg(PRE, { value: l1, onChange: v => { setL(v); morph(); } });
          seg.classList.add('z2e-seg');
          const sl = W.slider({ label: '$\\lambda_1$', min: -1.5, max: 2.5, step: 0.05, value: l1, color: 'blue', fmt: v => f2(v), onInput: v => { stopMorph(); t = 1; setL(v); } });
          const play = W.playBtn(on => { if (on) morph(); else stopMorph(); }, { small: true, label: '变形' });
          F.controls.append(seg, sl, play);
          F.setCaption('暗淡的方格是原来的平面，蓝色网格是变形后的平面。金点是粗线上原来的位置，蓝点是它们的像。');
          const ro = W.readouts(fig);
          const rL = W.readout('$\\lambda_1$', { parent: ro, color: 'blue' });
          const rC = W.readout('粗线上的向量', { parent: ro, color: 'blue' });
          const rX = W.readout('$\\vec x$', { parent: ro, color: 'gold' });
          function stopMorph() { if (tw) { tw.stop(); tw = null; } if (play.playing) play.playing = false; }
          function morph() { stopMorph(); t = 0; play.playing = true; tw = U.tween(1500, e => { t = e; p.request(); }, () => { tw = null; play.playing = false; }, U.sine); }
          function setL(v) {
            l1 = Math.round(v * 100) / 100;
            if (Math.abs(l1) < 1e-9) l1 = 0;
            sl.value = l1; seg.value = l1;
            seen.add(cat(l1));
            upd();
            if (!gotLam && ['grow', 'shrink', 'flip', 'zero'].every(k => seen.has(k))) gotLamFn();
          }
          function gotLineFn() {
            if (gotLine) return;
            gotLine = true; ctx.award('b2-line');
            const tmp = el('div');
            W.keybox(tmp, { title: '特征直线', tex: 'A\\ck{\\vec v}=\\ck{\\lambda}\\ck{\\vec v}\\ \\Longrightarrow\\ A(c\\,\\ck{\\vec v})=\\ck{\\lambda}\\,(c\\,\\ck{\\vec v})', note: '特征向量的任何非零倍数也是特征向量，特征值相同。它们铺成一条过原点的直线，叫作**特征空间**（这里是一条线）。' });
            const s = LA.stationary(LA.WEB.M);
            W.callout(tmp, { kind: 'world', title: '终极问题', text: [
              '所以排名向量只定到一个**倍数**：$\\vec x$ 满足 $M\\vec x=\\vec x$，$2\\vec x$、$10\\vec x$ 也满足。',
              '规定所有网页的分数**加起来等于 1**，才定下唯一的一支。序章的 6 个网页里，按这条规定，首页约 ' + f2(s[0], 3) + '，百科约 ' + f2(s[2], 3) + '（不加任何修正时的值，终章还会修正）。',
            ] });
            more(ctx, text, Array.from(tmp.children));
          }
          function gotLamFn() {
            gotLam = true; ctx.award('b2-lambda');
            more(ctx, text, W.callout(null, { kind: 'good', title: '四种情形都看过了', text: [
              '伸长、缩短、掉头、压扁：在特征直线上，矩阵只是乘上一个数 $\\lambda$。',
              '还有一种最特别：$\\lambda=1$，纹丝不动（按"不动"看看）。网页排名要找的，正是这一种。',
            ] }));
          }
          function upd() {
            const k = lineOf(x);
            if (k >= 0) {
              const s = dot2(x, k ? v2 : v1);
              sOn[k].push(s);
              const a = sOn[k], lo = Math.min(...a), hi = Math.max(...a);
              if (hi - lo > 0.6 || (lo < -0.1 && hi > 0.1)) gotLineFn();
            }
            rL.set(f2(l1));
            rC.set(CAT[cat(l1)]);
            rX.set(k >= 0 ? U.md('在特征直线上，$\\lambda=' + tnum(k ? L2 : l1, 2) + '$') : '不在特征直线上');
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：特征空间（增补） ================= */
      {
        id: 'eigenspace', kind: 'lesson', title: '特征空间',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '特征向量乘任何非零数还是特征向量——上一幕看到，它们铺成一条直线。可一个特征值只能有一条线吗？$\\lambda I$ 把**每个**向量都乘 $\\lambda$，所有方向都是特征方向。**同一个 $\\lambda$ 的特征向量合在一起，到底是什么形状？**' });
          U.paras(text, [
            '把 $A\\vec v=\\lambda\\vec v$ 移项：$A\\vec v-\\lambda\\vec v=(A-\\lambda I)\\vec v=\\vec 0$。所以 $\\lambda$ 的特征向量，正是齐次方程组 $(A-\\lambda I)\\vec x=\\vec 0$ 的非零解——卷一第七章的**零空间**。',
          ]);
          W.keybox(text, {
            title: '特征空间与几何重数',
            tex: '\\begin{gathered}\\ck{E_\\lambda}=N(A-\\lambda I)=\\{\\vec x\\in\\mathbb R^n:\\ A\\vec x=\\lambda\\vec x\\}\\\\[2pt]\\dim\\ck{E_\\lambda}=n-\\operatorname{rank}(A-\\lambda I)\\end{gathered}',
            note: '$A$ 是 $n\\times n$ 矩阵，$\\lambda$ 是它的特征值（$A-\\lambda I$ 不可逆）。$E_\\lambda$ 由 $\\lambda$ 的全部特征向量再加上 $\\vec 0$ 组成，叫 $\\lambda$ 的**特征空间**；它的维数叫 $\\lambda$ 的**几何重数**。',
          });
          U.paras(text, ['"空间"二字不是随便叫的。**定理**：$E_\\lambda$ 是 $\\mathbb R^n$ 的子空间。']);
          W.steps(text, [
            '含零向量：$A\\vec 0=\\vec 0=\\lambda\\vec 0$。',
            '对加法封闭：若 $A\\vec u=\\lambda\\vec u$、$A\\vec w=\\lambda\\vec w$，则 $A(\\vec u+\\vec w)=A\\vec u+A\\vec w=\\lambda\\vec u+\\lambda\\vec w=\\lambda(\\vec u+\\vec w)$。',
            '对数乘封闭：$A(c\\vec u)=c\\,A\\vec u=c\\lambda\\vec u=\\lambda(c\\vec u)$。三条都满足，$E_\\lambda$ 是子空间（卷一第二章的判别法）。',
            '维数：由秩—零化度，$\\dim N(B)=n-\\operatorname{rank}B$，取 $B=A-\\lambda I$。证毕。',
          ]);
          U.paras(text, ['**例**　$A=\\begin{bmatrix}3&0&1\\\\1&2&1\\\\2&0&4\\end{bmatrix}$ 的特征值是 $2,2,5$（第三章教你算；这里先求特征空间）。']);
          W.steps(text, [
            '$A-2I=\\begin{bmatrix}1&0&1\\\\1&0&1\\\\2&0&2\\end{bmatrix}$。第二行减第一行、第三行减第一行的 2 倍，得 RREF $\\begin{bmatrix}1&0&1\\\\0&0&0\\\\0&0&0\\end{bmatrix}$，秩 1。',
            '只剩一个方程 $x+z=0$；$y$、$z$ 是自由变量。令 $y=s$、$z=t$：$\\vec x=(-t,\\,s,\\,t)=s\\,(0,1,0)+t\\,(-1,0,1)$。',
            '所以 $E_2$ 是平面 $x+z=0$，基 $\\{(0,1,0),\\,(-1,0,1)\\}$，几何重数 $3-1=2$。验算：$A(0,1,0)=(0,2,0)$，$A(-1,0,1)=(-2,0,2)$ ✓',
            '$A-5I=\\begin{bmatrix}-2&0&1\\\\1&-3&1\\\\2&0&-1\\end{bmatrix}$ 的 RREF 是 $\\begin{bmatrix}1&0&-\\tfrac12\\\\0&1&-\\tfrac12\\\\0&0&0\\end{bmatrix}$，秩 2：$E_5$ 是直线，基 $(1,1,2)$。验算 $A(1,1,2)=(5,5,10)$ ✓',
          ]);
          U.paras(text, [
            '右图画出这两个特征空间：{k|蓝色}平面是 $E_2$，平面里的每一支向量都只被乘 2，不转向；蓝色虚线是 $E_5$；平面外的{x|金色}向量被转开（{b|紫}）。按"作用 $A$"看它们怎样动，拖动画面换个角度。',
            '再拖滑块 $\\varepsilon$，把 $a_{22}$ 从 2 改成 $2+\\varepsilon$。$A\\vec e_2$ 只剩第二个分量，于是特征值变成 $2,\\ 2+\\varepsilon,\\ 5$——平面"裂"成两条线：$(-1,0,1)$ 仍属于 2，$(0,1,0)$ 改属 $2+\\varepsilon$，平面里其余的向量都被转开一点。',
          ]);
          W.quiz(text, {
            q: '$A$ 是 $4\\times4$ 矩阵，$\\operatorname{rank}(A-3I)=2$。特征值 3 的几何重数是？',
            options: ['$2$', '$1$', '$3$', '$4$'], answer: 0, cols: 4,
            explain: '$\\dim E_3=n-\\operatorname{rank}(A-3I)=4-2=2$：特征值 3 的特征向量铺成一个平面（四维空间里的二维子空间）。',
            onResult: ok => { if (ok) ctx.award('b2-espace'); },
          });
          U.paras(text, ['不同的特征空间之间又是什么关系？']);
          W.keybox(text, {
            title: '定理：不同特征值的特征向量线性无关',
            tex: '\\begin{gathered}A\\ck{\\vec v_i}=\\lambda_i\\ck{\\vec v_i},\\ \\ \\ck{\\vec v_i}\\ne\\vec 0\\ (i=1,\\dots,k),\\ \\ \\lambda_1,\\dots,\\lambda_k\\ \\text{两两不同}\\\\ \\Longrightarrow\\ \\ck{\\vec v_1},\\dots,\\ck{\\vec v_k}\\ \\text{线性无关}\\end{gathered}',
          });
          W.steps(text, [
            '**两个**：设 $c_1\\vec v_1+c_2\\vec v_2=\\vec 0$。两边乘 $A$：$c_1\\lambda_1\\vec v_1+c_2\\lambda_2\\vec v_2=\\vec 0$；原式乘 $\\lambda_2$：$c_1\\lambda_2\\vec v_1+c_2\\lambda_2\\vec v_2=\\vec 0$。',
            '相减：$c_1(\\lambda_1-\\lambda_2)\\vec v_1=\\vec 0$。$\\lambda_1\\ne\\lambda_2$、$\\vec v_1\\ne\\vec 0$，所以 $c_1=0$；代回去 $c_2\\vec v_2=\\vec 0$，$c_2=0$。',
            '**一般**：对 $k$ 归纳。设前 $k-1$ 个已经无关，而 $c_1\\vec v_1+\\cdots+c_k\\vec v_k=\\vec 0$。同样"乘 $A$"减去"乘 $\\lambda_k$"，$\\vec v_k$ 那一项消掉：$c_1(\\lambda_1-\\lambda_k)\\vec v_1+\\cdots+c_{k-1}(\\lambda_{k-1}-\\lambda_k)\\vec v_{k-1}=\\vec 0$。',
            '由归纳假设，每个 $c_i(\\lambda_i-\\lambda_k)=0$；$\\lambda_i\\ne\\lambda_k$，所以 $c_1=\\cdots=c_{k-1}=0$，于是 $c_k\\vec v_k=\\vec 0$，$c_k=0$。证毕。',
          ], { onDone: () => ctx.award('b2-indep') });
          U.paras(text, [
            '推论：各个特征空间的基放在一起，仍然线性无关（先把属于同一个 $\\lambda$ 的项合并成一个特征向量，再用这个定理）。例题里 $E_2$ 的两支加上 $E_5$ 的一支，正好是 $\\mathbb R^3$ 的一组基——第四章就用它把 $A$ 对角化。',
          ]);

          const view = { yaw: -0.95, pitch: 0.36 };
          const U1 = [0, 1, 0], U2 = unit3([-1, 0, 1]);
          const RING = U.range(12).map(k => { const th = k * 30 * D2R; return LA.add(LA.scale(U1, Math.cos(th)), LA.scale(U2, Math.sin(th))); });
          const G0 = [0.9, -0.6, -0.5];
          let eps = 0, t = 1, tw = null, split = false;
          const Aof = () => [[3, 0, 1], [1, 2 + eps, 1], [2, 0, 4]];
          const v5 = () => unit3([1, 3 / (3 - eps), 2]);
          const F = W.figure(fig, { title: '同一个 λ 的特征向量，铺成一个平面', legend: [['blue', '特征空间'], ['gold', '$\\vec x$'], ['violet', '被转开的 $A\\vec x$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 380, grid: false, axes: false,
            draw(p) {
              const c = C(), A = Aof(), At = LA.lerpM(I3(), A, U.sine(t)), cam = LA.camFit(p, view, { fit: 2.3, dy: 8 });
              const flat = eps === 0;
              LA.axes3(p, cam, { len: 2.0, mono: true, alpha: 0.4 });
              sheet(p, cam, U1, U2, 2.1, flat ? c.blue : c.ink2, { fillAlpha: flat ? 0.15 : 0.04, grid: flat ? 2 : 0, alpha: flat ? 0.75 : 0.4, dash: flat ? null : [5, 5] });
              if (!flat) [U1, U2].forEach(u => line3d(p, cam, u, 2.4, { color: c.blue, width: 2.4, alpha: 0.9 }));
              const e5 = v5();
              line3d(p, cam, e5, 2.4, { color: c.blue, width: 1.4, alpha: 0.6, dash: [6, 4] });
              RING.forEach(x => {
                const y = LA.mv(At, x), only = par3(x, LA.mv(A, x));
                LA.line3(p, cam, [[0, 0, 0], x], { color: c.gold, width: 1.2, alpha: 0.45, glow: false });
                LA.arrow3(p, cam, [0, 0, 0], y, { color: only ? c.blue : c.violet, width: 1.8, head: 8, alpha: 0.9 });
              });
              const gy = LA.mv(At, G0);
              LA.arrow3(p, cam, [0, 0, 0], G0, { color: c.gold, width: 2.4, head: 10 });
              LA.arrow3(p, cam, [0, 0, 0], gy, { color: c.violet, width: 2.4, head: 10 });
              lab3(p, cam, 'g', '\\cx{\\vec x}', G0, 10, 10);
              lab3(p, cam, 'gy', '\\cb{A\\vec x}', gy, 14, -8);
              lab3(p, cam, 'e5', '\\ck{E_5}', LA.scale(e5, 2.4), 10, -6);
              if (flat) lab3(p, cam, 'E2', '\\ck{E_2\\ (\\lambda=2)}', LA.add(LA.scale(U1, 2.1), LA.scale(U2, -2.1)), 0, 14, { bg: true });
              else {
                lab3(p, cam, 'l1', '\\ck{\\lambda=' + tnum(2 + eps, 2) + '}', LA.scale(U1, 2.4), 10, -6, { bg: true });
                lab3(p, cam, 'l2', '\\ck{\\lambda=2}', LA.scale(U2, 2.4), 10, -6, { bg: true });
              }
              p.texPx('A', 'A=' + LA.texMat(A, { dec: 2 }), 12, 10, { ax: 0, ay: 0, size: 14, bg: true });
              p.labelPx('拖动画面可以换个角度看', 12, p.H - 14, { size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view);
          const sl = W.slider({ label: '$\\varepsilon$（$a_{22}=2+\\varepsilon$）', min: -0.8, max: 0.8, step: 0.02, value: 0, color: 'blue', fmt: v => f2(v), onInput: v => { eps = Math.abs(v) < 0.03 ? 0 : Math.round(v * 100) / 100; upd(); } });
          const play = W.playBtn(on => { if (on) act(); else stopAct(); }, { small: true, label: '作用 $A$' });
          F.controls.append(sl, play, W.btn('$\\varepsilon=0$', () => { eps = 0; sl.value = 0; upd(); }, { small: true, kind: 'quiet', icon: 'undo' }));
          const ro = W.readouts(fig);
          const rL = W.readout('特征值', { parent: ro, color: 'blue' });
          const rG = W.readout('几何重数', { parent: ro, color: 'blue' });
          const rR = W.readout('$\\operatorname{rank}(A-2I)$', { parent: ro });
          function stopAct() { if (tw) { tw.stop(); tw = null; } t = 1; if (play.playing) play.playing = false; p.request(); }
          function act() { if (tw) tw.stop(); t = 0; tw = U.tween(1500, e => { t = e; p.request(); }, () => { tw = null; t = 1; play.playing = false; p.request(); }, x => x); }
          function upd() {
            const A = Aof(), flat = eps === 0;
            rL.set(flat ? '2，2，5' : '2，' + f2(2 + eps) + '，5');
            rG.set(U.md(flat ? '$\\dim E_2=2$，$\\dim E_5=1$' : '三个特征空间都是 1 维'));
            rR.set(String(LA.rank(LA.sub(A, LA.scale(I3(), 2)))));
            F.setCaption(flat ? '平面 $x+z=0$ 上的每个向量都只被乘 2（蓝）；平面外的金色向量被转开（紫）。'
              : '平面裂成两条蓝线：$(-1,0,1)$ 仍乘 2，$(0,1,0)$ 乘 $' + tnum(2 + eps, 2) + '$；平面里其余的向量被转开了一点（紫），却仍落在这个平面里。');
            if (!flat && Math.abs(eps) >= 0.1 && !split) {
              split = true; ctx.award('b2-espace');
              more(ctx, text, W.callout(null, { kind: 'good', title: '平面裂成了两条线', text: [
                '只改了一个数，一个 2 维的特征空间就散成两个 1 维的：重复的特征值很"脆弱"，一碰就分开。数值计算里几乎碰不到恰好重复的特征值，原因就在这里。',
                '还要留意：裂开以后，平面 $x+z=0$ 不再是特征空间，可 $A$ 仍把它送回它自己（紫色的像都还在平面里）。这样"跑不出去"的子空间，下一幕细看。',
              ] }));
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 讲解：跑不出去的子空间（直观版，增补） ================= */
      {
        id: 'invariant', kind: 'lesson', title: '跑不出去的子空间（直观版）',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '特征方向是"乘了以后还在这条线上"。推广一步：有没有**平面**，乘了以后还在这个平面上？三维的旋转就有：除了转轴，哪条直线都被转开了——可是垂直于转轴的那个平面，转来转去还是它自己。只找特征向量，会漏掉这样的结构。' });
          W.keybox(text, {
            title: '不变子空间',
            tex: 'A(\\ck U)\\subseteq\\ck U\\quad\\Longleftrightarrow\\quad\\vec x\\in\\ck U\\ \\Rightarrow\\ A\\vec x\\in\\ck U',
            note: '$A$ 是 $n\\times n$ 矩阵，$U$ 是 $\\mathbb R^n$ 的子空间。$U$ 里的每个向量被 $A$ 送过去还在 $U$ 里，$U$ 就叫 $A$ 的**不变子空间**。$\\{\\vec 0\\}$ 与 $\\mathbb R^n$ 总是不变的。',
          });
          U.paras(text, [
            '**一维的不变子空间就是特征方向。** 设 $U$ 是 $\\vec v\\ne\\vec 0$ 张成的直线：$A\\vec v\\in U$ 就是 $A\\vec v=\\lambda\\vec v$（某个数 $\\lambda$）。上一幕的特征空间也都是不变的：$\\vec x\\in E_\\lambda$ 时 $A\\vec x=\\lambda\\vec x$ 还在 $E_\\lambda$ 里。',
          ]);
          W.keybox(text, {
            title: '定理：只需检验一组基',
            tex: 'U=\\operatorname{span}\\{\\vec u_1,\\dots,\\vec u_k\\}\\ \\text{不变}\\iff A\\vec u_1,\\dots,A\\vec u_k\\in U',
            note: '证明："⇒"显然。"⇐"：$U$ 里任一 $\\vec x=c_1\\vec u_1+\\cdots+c_k\\vec u_k$，$A\\vec x=c_1A\\vec u_1+\\cdots+c_kA\\vec u_k$ 是 $U$ 里向量的组合；子空间对加法、数乘封闭，所以 $A\\vec x\\in U$。',
          });
          U.paras(text, ['**例一：轮换坐标。** $A=\\begin{bmatrix}0&0&1\\\\1&0&0\\\\0&1&0\\end{bmatrix}$ 把 $(x,y,z)$ 送到 $(z,x,y)$——三个坐标转一圈，其实是绕直线 $x=y=z$ 转 $120^\\circ$。']);
          W.steps(text, [
            '转轴：$A(1,1,1)=(1,1,1)$，直线 $x=y=z$ 不变（$\\lambda=1$）。',
            '平面 $U:\\ x+y+z=0$，基 $\\vec u_1=(1,-1,0)$、$\\vec u_2=(0,1,-1)$。$A\\vec u_1=(0,1,-1)=\\vec u_2$，$A\\vec u_2=(-1,0,1)=-\\vec u_1-\\vec u_2$：都在 $U$ 里，由定理，$U$ 不变。',
            '在 $U$ 里，$A$ 是转 $120^\\circ$（$A^3=I$），$U$ 里没有一条直线不被转开。$U$ 是不变子空间，里面却没有特征向量——这正是只找特征向量会漏掉的。',
          ]);
          U.paras(text, [
            '**例二：分块上三角。** 若 $A=\\begin{bmatrix}B&C\\\\0&D\\end{bmatrix}$（$B$ 是 $k\\times k$ 的块），前 $k$ 个坐标轴张成的子空间不变：$A\\vec e_j$ 是第 $j$ 列，$j\\le k$ 时它的后 $n-k$ 个分量都是 0。反过来也对：',
          ]);
          W.keybox(text, {
            title: '定理：有不变子空间，就能化成分块上三角',
            tex: 'P=[\\,\\vec u_1\\ \\cdots\\ \\vec u_k\\ \\ \\vec u_{k+1}\\ \\cdots\\ \\vec u_n\\,]\\ \\Longrightarrow\\ P^{-1}AP=\\begin{bmatrix}B&C\\\\0&D\\end{bmatrix}',
            note: '把不变子空间 $U$ 的一组基 $\\vec u_1,\\dots,\\vec u_k$ 补成 $\\mathbb R^n$ 的基。第一章：$P^{-1}AP$ 的第 $j$ 列是 $A\\vec u_j$ 在新基下的坐标；$j\\le k$ 时 $A\\vec u_j\\in U$，只用得着前 $k$ 个基向量，后 $n-k$ 个坐标都是 0。',
          });
          U.paras(text, [
            '右图选一个矩阵，拖动法线 $\\vec n$ 的箭头尖，转动{x|金色}的平面 $U$。平面上的几个金点被 $A$ 送到紫点，{b|紫色}的平面是 $A(U)$。把 $A(U)$ 转到与 $U$ 重合——它会被吸住、变成{k|蓝色}。每个矩阵有几个不变平面？都找出来。',
          ]);
          W.reveal(text, {
            label: '怎样把不变平面直接算出来？',
            text: [
              '平面 $U$ 的法线是 $\\vec n$，即 $U=\\{\\vec x:\\ \\vec n\\cdot\\vec x=0\\}$。卷一第三章：$\\vec n\\cdot(A\\vec u)=\\vec n^{\\mathsf T}A\\vec u=(A^{\\mathsf T}\\vec n)\\cdot\\vec u$。',
              '$U$ 不变 ⇔ 对 $U$ 里每个 $\\vec u$ 都有 $\\vec n\\cdot(A\\vec u)=0$ ⇔ $A^{\\mathsf T}\\vec n$ 与 $U$ 里每个向量垂直 ⇔ $A^{\\mathsf T}\\vec n$ 落在法线上，$A^{\\mathsf T}\\vec n=\\mu\\vec n$。',
              '所以：**三维里，不变平面的法线恰好是 $A^{\\mathsf T}$ 的实特征向量。** 轮换坐标的 $A^{\\mathsf T}$ 只有 $(1,1,1)$ 一条实特征方向，于是只有一个不变平面；右图"三个特征值"那个矩阵有三个。',
            ],
          });
          W.quiz(text, {
            q: '$A$ 是 $3\\times3$ 的**上三角**矩阵。下面哪一组子空间**一定**是不变的？',
            options: ['$x$ 轴与 $xy$ 平面', '$z$ 轴与 $yz$ 平面', '只有 $z$ 轴', '只有 $xz$ 平面'], answer: 0, cols: 2,
            explain: '$A\\vec e_1$ 是第一列 $(a_{11},0,0)$，还在 $x$ 轴上；$A\\vec e_2=(a_{12},a_{22},0)$ 在 $xy$ 平面里。$z$ 轴一般不行：第三列 $(a_{13},a_{23},a_{33})$ 可以指向任何地方。一条直线套在一个平面里、都不变——第三章、第四章还会用到这种"一层套一层"。',
          });
          W.callout(text, {
            kind: 'note', title: '后面还会再见',
            text: '附卷第七章会系统地讲不变子空间：直和、分块对角、若尔当块。这里先看见它——**特征方向是一维的不变子空间，不变子空间是特征方向的推广。**',
          });

          const PRE = {
            perm: { label: '轮换坐标', M: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], start: [0.55, -0.45, 0.7],
              cap: '$A(x,y,z)=(z,x,y)$：绕直线 $x=y=z$ 转 $120^\\circ$。',
              done: '轮换坐标只有这一个不变平面 $x+y+z=0$，它垂直于转轴 $(1,1,1)$，平面里的点被转了 $120^\\circ$。' },
            block: { label: '分块上三角', M: [[1, -1, 1], [1, 1, 1], [0, 0, 2]], start: [0.6, 0.5, 0.62],
              cap: '左上角是 $2\\times2$ 的块 $\\begin{bmatrix}1&-1\\\\1&1\\end{bmatrix}$，左下角全是 0。',
              done: '只有一个不变平面：前两个坐标轴张成的 $z=0$。左上角的块就是 $A$ 在这个平面里的样子——转 $45^\\circ$ 再放大 $\\sqrt2$ 倍，所以平面里也没有特征方向。' },
            tri: { label: '三个特征值', M: [[1, 1, 0], [0, 2, 1], [0, 0, 3]], start: [-0.5, 0.65, 0.55],
              cap: '上三角矩阵，特征值 1、2、3，特征向量 $(1,0,0)$、$(1,1,0)$、$(1,2,2)$。',
              done: '三个不变平面，每两条特征方向张成一个；其中 $z=0$ 就是上三角矩阵"前两个坐标轴"的那一个。特征方向越多，不变平面越多。' },
          };
          Object.values(PRE).forEach(q => {
            const AT = LA.T(q.M);
            q.targets = LA.eigvals(AT).filter(z => Math.abs(z[1]) < 1e-9).map(z => LA.eigvec(AT, z[0])).filter(Boolean).map(unit3);
            q.AiT = LA.T(LA.inv(q.M));
            q.found = new Set();
          });
          const LEN = 1.5, view = { yaw: -0.7, pitch: 0.45 };
          let key = 'perm', n = unit3(PRE.perm.start), firstFound = false;
          const cur = () => PRE[key];
          const camOf = p => LA.camFit(p, view, { fit: 2.35, dy: 6 });
          /** 法线朝向观者的那一支 */
          const nFront = cam => (cam.P(n[0], n[1], n[2])[2] < 0 ? LA.scale(n, -1) : n);
          /** U 与 A(U) 的夹角（度）：A(U) 的法线是 A⁻ᵀ n */
          const misAng = () => { const m = LA.mv(cur().AiT, n); return Math.acos(Math.min(1, Math.abs(LA.dot(n, m)) / LA.norm(m))) / D2R; };
          const samples = (e1, e2) => U.range(8).map(k => { const a = (k * 45 + 20) * D2R; return LA.add(LA.scale(e1, 0.95 * Math.cos(a)), LA.scale(e2, 0.95 * Math.sin(a))); });
          const F = W.figure(fig, { title: 'A 把平面 U 送回它自己吗？', legend: [['gold', '平面 $U$'], ['violet', '$A(U)$'], ['blue', '不变平面']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 380, grid: false, axes: false,
            draw(p) {
              const c = C(), q = cur(), A = q.M, cam = camOf(p), inv = misAng() < 0.05, nf = nFront(cam);
              LA.axes3(p, cam, { len: 2.0, mono: true, alpha: 0.4 });
              q.targets.forEach((tg, i) => {
                if (!q.found.has(i) || (inv && Math.abs(LA.dot(tg, n)) > 0.9999)) return;
                const [f1, f2] = planeBasis(tg);
                sheet(p, cam, f1, f2, 1.55, c.blue, { fillAlpha: 0.04, alpha: 0.4, dash: [4, 5] });
              });
              const [e1, e2] = planeBasis(n);
              if (!inv) { const [g1, g2] = planeBasis(unit3(LA.mv(q.AiT, n))); sheet(p, cam, g1, g2, 1.65, c.violet, { fillAlpha: 0.08, alpha: 0.55 }); }
              sheet(p, cam, e1, e2, 1.65, inv ? c.blue : c.gold, { fillAlpha: inv ? 0.2 : 0.11, grid: 2, alpha: 0.85, width: inv ? 2 : 1.2 });
              samples(e1, e2).forEach(x => {
                const y = LA.mv(A, x), on = Math.abs(LA.dot(n, y)) < 1e-3 * Math.max(1, LA.norm(y));
                if (!on) LA.line3(p, cam, [x, y], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.55, glow: false });
                LA.dot3(p, cam, x[0], x[1], x[2], { color: c.gold, r: 3.4, glow: false });
                LA.dot3(p, cam, y[0], y[1], y[2], { color: on ? c.blue : c.violet, r: 3.4, glow: false });
              });
              LA.arrow3(p, cam, [0, 0, 0], LA.scale(nf, LEN), { color: c.ink, width: 1.8, head: 9, alpha: 0.85 });
              lab3(p, cam, 'n', '\\vec n', LA.scale(nf, LEN), 14, -12, { size: 13 });
              lab3(p, cam, 'U', inv ? '\\ck{U}' : '\\cx{U}', LA.add(LA.scale(e1, 1.65), LA.scale(e2, 1.65)), 8, -6);
              p.texPx('A', 'A=' + LA.texMat(A), 12, 10, { ax: 0, ay: 0, size: 14, bg: true });
              p.labelPx('拖法线箭头尖转平面，拖其余地方转视角', 12, p.H - 14, { size: 11, color: c.muted });
            },
          });
          p.handle({
            get: () => { const cam = camOf(p), t3 = LA.scale(nFront(cam), LEN), q = cam.P(t3[0], t3[1], t3[2]); return [p.ix(q[0]), p.iy(q[1])]; },
            set: (x, y) => {
              const cam = camOf(p), O = cam.P(0, 0, 0), s = LEN * cam.o.scale;
              if (s < 1e-6) return;
              let X = (p.X(x) - O[0]) / s, V = -(p.Y(y) - O[1]) / s;
              const r = Math.hypot(X, V); if (r > 0.999) { X *= 0.999 / r; V *= 0.999 / r; }
              setN(unproject(cam, X, V, Math.sqrt(Math.max(0, 1 - X * X - V * V))));
            },
            color: () => (misAng() < 0.05 ? C().blue : C().gold), r: 7,
          });
          LA.orbit(p, view);
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: key, onChange: v => { key = v; n = unit3(PRE[v].start); upd(); } });
          const bRand = W.btn('换个起点', () => { let v; do { v = [U.rand(-1, 1), U.rand(-1, 1), U.rand(-1, 1)]; } while (LA.norm(v) < 0.3 || cur().targets.some(tg => Math.abs(LA.dot(unit3(v), tg)) > 0.95)); n = unit3(v); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, bRand);
          const ro = W.readouts(fig);
          const rA = W.readout('$A(U)$ 与 $U$ 的夹角', { parent: ro, color: 'violet' });
          const rS = W.readout('像落在 $U$ 上的取样点', { parent: ro });
          const rF = W.readout('找到的不变平面', { parent: ro, color: 'blue' });
          function setN(v) {
            n = unit3(v);
            const q = cur();
            q.targets.forEach((tg, i) => {
              const d = LA.dot(n, tg);
              if (Math.abs(d) > Math.cos(5 * D2R)) {
                n = d < 0 ? LA.scale(tg, -1) : tg.slice();
                if (!q.found.has(i)) { q.found.add(i); found(); }
              }
            });
            upd();
          }
          function found() {
            const q = cur(), els = [];
            if (!firstFound) {
              firstFound = true; ctx.award('b2-invsub');
              els.push(W.callout(null, { kind: 'good', title: '找到一个不变平面', text: [
                '平面上的金点都被送到了这个平面里的别处：$A$ 把它们挪了位置，却一个也没送出去。',
                '检验其实只要两个点：由"只需检验一组基"，平面里两支不共线的向量的像都在平面里，整个平面就不变。',
              ] }));
            }
            if (q.found.size === q.targets.length) els.push(W.callout(null, { kind: 'world', title: q.label + '：全部找到', text: q.done }));
            if (els.length) more(ctx, text, els);
          }
          function upd() {
            const q = cur(), a = misAng(), inv = a < 0.05, [e1, e2] = planeBasis(n);
            const k = samples(e1, e2).filter(x => { const y = LA.mv(q.M, x); return Math.abs(LA.dot(n, y)) < 1e-3 * Math.max(1, LA.norm(y)); }).length;
            rA.set(inv ? '0° ✓' : U.fmt(a, 1, { fixed: true }) + '°');
            rS.set(k + ' / 8');
            rF.set(q.found.size + ' / ' + q.targets.length);
            F.setCaption(inv ? '不变平面：法线 $\\vec n\\approx(' + nFront(LA.cam(view)).map(v => LA.fmt(v, 2)).join(',\\ ') + ')$。' + q.cap : q.cap + '金点被送到紫点：有的跑出了 $U$。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 讲解：特征向量图鉴 ================= */
      {
        id: 'zoo', kind: 'lesson', title: '特征向量图鉴',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '会算特征向量还不够，还要一眼看出它们在哪里。熟悉的几种变换，各有几条不转的方向？有没有一条也没有的？' });
          U.paras(text, [
            '卷一第三章的变换图鉴，这次只问一件事：**哪些方向不转？**',
            '**投影**：落在直线上的向量原样不动，垂直于直线的被压成 $\\vec 0$——两条特征直线，$\\lambda=1$ 和 $\\lambda=0$。',
            '**反射**：镜子上的向量不动，垂直于镜子的正好掉头——$\\lambda=1$ 和 $\\lambda=-1$。',
            '**旋转**：每个向量都转开同一个角度，没有实数的特征向量（转 $0^\\circ$、$180^\\circ$ 除外）。高观点一幕再看它的"复数特征值"。',
            '**剪切**：横轴上的向量不动，别的都被推歪了——只有**一条**特征直线。',
            '右图选一种，拖动滑块。{k|蓝线}是不转的方向；一圈金色向量的像画成紫色，落在蓝线上的画成蓝色。',
          ]);
          W.quiz(text, {
            q: '剪切 $\\begin{bmatrix}\\ci1&\\cj1\\\\\\ci0&\\cj1\\end{bmatrix}$ 有几条方向不变的直线？',
            options: ['没有', '一条', '两条', '每一条都是'],
            answer: 1, cols: 2,
            explain: '只有横轴：$(1,0)$ 被送到它自己，$\\lambda=1$。别的向量都被往右推歪了。"两个特征值都是 1，却只有一条特征直线"——第四章会看到，这让剪切成了一个特别难对付的矩阵。',
          });

          const degf = v => Math.round(v) + '°';
          const TY = {
            proj: { label: '投影', s: { label: '直线方向', min: 0, max: 180, step: 1, value: 30, fmt: degf }, line: true,
              M: a => { const cs = Math.cos(a * D2R), sn = Math.sin(a * D2R); return [[cs * cs, cs * sn], [cs * sn, sn * sn]]; },
              cap: '投影到虚线上：线上的向量不动（$\\lambda=1$），垂直于它的向量被压成原点（$\\lambda=0$）。' },
            refl: { label: '反射', s: { label: '镜子方向', min: 0, max: 180, step: 1, value: 60, fmt: degf }, line: true,
              M: a => { const r = 2 * a * D2R; return [[Math.cos(r), Math.sin(r)], [Math.sin(r), -Math.cos(r)]]; },
              cap: '对虚线反射：镜子上的向量不动（$\\lambda=1$），垂直于镜子的向量掉头（$\\lambda=-1$）。' },
            rot: { label: '旋转', s: { label: '角度 $\\theta$', min: 0, max: 180, step: 1, value: 50, fmt: degf },
              M: a => LA.rot2(a * D2R),
              cap: '旋转：每个向量都转开同一个角度，一条蓝线也没有。拖到 $0^\\circ$ 或 $180^\\circ$ 看看会怎样。' },
            shear: { label: '剪切', s: { label: '$k$', min: -1.5, max: 1.5, step: 0.05, value: 1, fmt: v => f2(v) },
              M: k => [[1, k], [0, 1]],
              cap: '剪切 $\\begin{bmatrix}1&k\\\\0&1\\end{bmatrix}$：只有横轴不转（$\\lambda=1$）。$k=0$ 时什么都不动，每个方向都是。' },
          };
          let ty = 'proj', t = 1, tw = null;
          const par = {}; Object.keys(TY).forEach(k => { par[k] = TY[k].s.value; });
          const curM = () => (ty === 'rot' ? LA.rot2(par.rot * D2R * t) : LA.lerpM(I2(), TY[ty].M(par[ty]), t));
          const RING = U.range(16).map(j => j * 22.5 + 11.25);
          const F = W.figure(fig, { title: '哪些方向不转', legend: [['gold', '$\\vec x$'], ['violet', '$A\\vec x$'], ['blue', '不转的方向']] });
          const p = new Plot(F.body, plane({
            xmin: -2.6, xmax: 2.6, ymin: -2.0, ymax: 2.1, height: 370,
            draw(p) {
              const c = C(), M = curM(), info = eigInfo(M);
              if (TY[ty].line) { const u = dirv(par[ty]); p.seg(-9 * u[0], -9 * u[1], 9 * u[0], 9 * u[1], { color: c.ink2, width: 1.3, dash: [7, 6], alpha: 0.7 }); }
              warpGrid(p, M, { alpha: 0.42 });
              info.dirs.forEach(d => eigLine(p, d, { width: 2, alpha: 0.55 }));
              RING.forEach(a => {
                const x = dirv(a), y = mv2(M, x);
                const eig = info.kind === 'all' || info.dirs.some(d => lineDiff(a, d) < 0.6);
                p.vec(0, 0, x[0], x[1], { color: c.gold, width: 1.4, alpha: 0.3, head: 7 });
                p.vec(0, 0, y[0], y[1], { color: eig ? c.blue : c.violet, width: eig ? 2.4 : 1.6, alpha: eig ? 1 : 0.75, head: 8 });
              });
              info.dirs.forEach((d, i) => [d, d + 180].forEach(a => {
                const x = dirv(a), y = LA.scale(x, info.vals[i]);
                p.vec(0, 0, x[0], x[1], { color: c.gold, width: 2.2, alpha: 0.6, head: 9 });
                p.vec(0, 0, y[0], y[1], { color: c.blue, width: 3, head: 11 });
              }));
              p.dot(0, 0, { color: c.ink, r: 3 });
              p.texPx('M', 'A=' + texM(M, { fixed: true }), 12, 12, { ax: 0, ay: 0, size: 15, bg: true });
            },
          }));
          const seg = W.seg(Object.keys(TY).map(k => ({ label: TY[k].label, value: k })), { value: ty, onChange: v => { ty = v; showSlider(); F.setCaption(TY[v].cap); sweep(); } });
          const sliders = {};
          Object.keys(TY).forEach(k => {
            const s = TY[k].s;
            sliders[k] = W.slider({ label: s.label, min: s.min, max: s.max, step: s.step, value: s.value, fmt: s.fmt, onInput: v => { par[k] = Math.round(v * 100) / 100; upd(); } });
          });
          F.controls.append(seg, ...Object.values(sliders));
          function showSlider() { Object.keys(sliders).forEach(k => { sliders[k].style.display = k === ty ? '' : 'none'; }); }
          function sweep() { if (tw) tw.stop(); t = 0; tw = U.tween(1300, e => { t = e; upd(); }, () => { tw = null; }, U.sine); }
          const ro = W.readouts(fig);
          const rN = W.readout('不转的直线', { parent: ro, color: 'blue' });
          const rL = W.readout('特征值 $\\lambda$', { parent: ro, color: 'blue' });
          function upd() {
            const info = eigInfo(curM());
            rN.set({ two: '两条', one: '一条', all: '每一条', none: '没有' }[info.kind]);
            rL.set(info.kind === 'none' ? '没有实数的' : info.kind === 'all' ? '都是 ' + LA.fmt(info.l, 2) : info.vals.map(v => LA.fmt(v, 2)).join('，'));
            p.request();
          }
          showSlider(); F.setCaption(TY[ty].cap); upd();
        },
      },

      /* ================= 6 应用 · 结构工程：楼怎样摇 ================= */
      {
        id: 'building', kind: 'world', tag: '结构工程', title: '楼怎样摇',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '地震或大风来时，楼会左右摇晃。可它不是随便乱晃：一栋楼有几种固有的摇法，工程上叫作**振型**。',
            '右图是一栋两层楼的示意模型：两层楼板一样重，柱子一样硬。楼板偏离原位时，柱子把它往回拉，拉力是 $-K\\cx{\\vec x}$：矩阵 $K$ 乘上两层的位移 $\\cx{\\vec x}=(x_1,x_2)$（示意数值）：',
            '$$K=\\begin{bmatrix}2&-1\\\\-1&1\\end{bmatrix}$$',
            '拖动两层楼板（或右边小图里的金点）定一个初始推法，再按"放手"。小图把两层的位移画成一个点 $(x_1,x_2)$，并留下它走过的轨迹。',
            '一般的推法，两层的比例一直在变，轨迹乱成一团。可如果 $\\cb{K\\vec x}$ 恰好和 $\\cx{\\vec x}$ **同方向**——$\\vec x$ 是 $K$ 的特征向量——两层受的力与各自的位移成同一个比例，楼就一直保持这个形状来回摆：轨迹是蓝线上的一段直线。',
            '这个模型有两个振型：**同向摇**，上层的摆幅是下层的 1.618 倍；**反向摇**，两层朝相反方向。1.618 是黄金比，第四章还会遇见它。',
          ]);
          W.callout(text, { kind: 'world', title: '真实的高楼', text: [
            '真实的高楼有几十、几百层，矩阵就有几十、几百行。我国的建筑抗震设计规范（GB 50011）规定：除了不太高、又很规则的楼，一般要用**振型分解反应谱法**计算地震作用——先求出振型（特征向量），再把地震对每个振型的作用叠加起来。',
            '台北 101 大楼（2004 年落成）在 87 至 92 层之间挂着一个约 660 吨的调谐质量阻尼器。它按大楼最主要的那个振型的节奏调好，反着摆，把晃动吸收掉。',
          ] });

          const PHI = LA.PHI;
          const V1 = [1, PHI], V2 = [1, -1 / PHI];               // 两个振型（K 的特征向量）
          const MU = [2 - PHI, 2 + 1 / PHI];                      // 特征值 (3 ∓ √5)/2
          const OM = MU.map(Math.sqrt), SPEED = 4.6, ZETA = 0.012;
          const K = [[2, -1], [-1, 1]];
          const Pm = fromCols(V1, V2), Pinv = inv2(Pm);
          const BX = 2.0, BW = 1.0, H1 = 1.5, H2 = 3.0, DS = 0.55;
          const VC = [7.55, 1.75], VS = 0.92;
          let x0 = [0.9, 0.25], running = false, tau = 0, trail = [], loop = null;
          const coef = v => mv2(Pinv, v);
          const pos = tt => { const cc = coef(x0); return [0, 1].map(i => cc[0] * V1[i] * Math.cos(OM[0] * tt) * Math.exp(-ZETA * OM[0] * tt) + cc[1] * V2[i] * Math.cos(OM[1] * tt) * Math.exp(-ZETA * OM[1] * tt)); };
          const cur = () => (running ? pos(tau) : x0);
          const ang1 = lineAng(V1), ang2 = lineAng(V2);
          const F = W.figure(fig, { title: '两层楼（示意）与它的位移', legend: [['gold', '位移 $\\vec x$'], ['violet', '受力 $K\\vec x$'], ['blue', '振型']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 10.2, ymin: -0.55, ymax: 3.95, height: 340, equal: true, grid: false, axes: false,
            draw(p) {
              const c = C(), x = cur(), g = p.ctx;
              /* ---- 楼 ---- */
              p.seg(BX - 1.9, 0, BX + 1.9, 0, { color: c.ink2, width: 2, glow: false });
              for (let k = -9; k <= 9; k++) p.seg(BX + k * 0.2, 0, BX + k * 0.2 - 0.14, -0.16, { color: c.ink2, width: 1, alpha: 0.45, glow: false });
              const sx = [0, DS * x[0], DS * x[1]], ys = [0, H1, H2];
              for (let s = 0; s < 2; s++) for (const side of [-1, 1]) {
                const pts = [];
                for (let k = 0; k <= 20; k++) { const u = k / 20, sm = 3 * u * u - 2 * u * u * u; pts.push([BX + side * BW + sx[s] + (sx[s + 1] - sx[s]) * sm, ys[s] + (ys[s + 1] - ys[s]) * u]); }
                p.path(pts, { color: c.ink2, width: 2.4, alpha: 0.85, glow: false });
              }
              [1, 2].forEach(i => {
                const cx = BX + sx[i];
                p.rect(cx - BW - 0.16, ys[i] - 0.09, 2 * BW + 0.32, 0.18, { fill: Theme.a('ink', 0.5), color: c.ink, width: 1.2, glow: false });
                p.label(i === 1 ? '一层' : '二层', cx - BW - 0.3, ys[i], { size: 11.5, color: c.muted, align: 'right' });
              });
              if (!running) {
                const Fv = mv2(K, x);
                [1, 2].forEach(i => { const f = -Fv[i - 1] * 0.5; if (Math.abs(f) > 0.02) p.vec(BX + sx[i], ys[i] - 0.32, f, 0, { color: c.violet, width: 2.4, head: 9 }); });
                p.label('柱子的拉力', BX + 1.95, H1 - 0.55, { size: 10.5, color: c.violet, align: 'left' });
              }
              /* ---- 位移平面 ---- */
              const P = v => [VC[0] + VS * v[0], VC[1] + VS * v[1]];
              p.seg(VC[0] - 2.0, VC[1], VC[0] + 2.0, VC[1], { color: c.axis, width: 1, glow: false, arrow: true, head: 6 });
              p.seg(VC[0], VC[1] - 2.05, VC[0], VC[1] + 2.1, { color: c.axis, width: 1, glow: false, arrow: true, head: 6 });
              p.label('x₁（一层）', VC[0] + 2.0, VC[1] - 0.2, { size: 10.5, color: c.muted, align: 'right' });
              p.label('x₂（二层）', VC[0] + 0.1, VC[1] + 2.05, { size: 10.5, color: c.muted });
              g.save(); g.beginPath(); g.rect(p.X(VC[0] - 2.1), p.Y(VC[1] + 2.15), p.sx(4.2), p.sy(4.3)); g.clip();
              [[ang1, '同向'], [ang2, '反向']].forEach(([a, lab]) => {
                const u = dirv(a), L = 2.3;
                p.seg(VC[0] - L * u[0], VC[1] - L * u[1], VC[0] + L * u[0], VC[1] + L * u[1], { color: c.blue, width: 1.6, alpha: 0.6 });
                p.label(lab, VC[0] + 1.5 * u[0] + 0.12, VC[1] + 1.5 * u[1], { size: 10.5, color: c.blue, bg: true });
              });
              if (trail.length > 1) p.path(trail.map(P), { color: c.gold, width: 1.3, alpha: 0.55, glow: false });
              g.restore();
              const q = P(x);
              if (!running) {
                const kx = mv2(K, x);
                p.seg(VC[0], VC[1], q[0], q[1], { color: c.gold, width: 2.4, arrow: true, head: 9 });
                const r = P(LA.scale(kx, 0.42));
                const par = Math.abs(cross2(x, kx)) < 1e-6 * (1 + LA.norm(x) * LA.norm(kx));
                p.seg(VC[0], VC[1], r[0], r[1], { color: par ? c.blue : c.violet, width: 2.2, arrow: true, head: 9, alpha: 0.9 });
              }
              p.dot(q[0], q[1], { color: c.gold, r: 4.5 });
            },
          });
          const clampX = v => U.clamp(v, -1.7, 1.7);
          const snapV = v => {
            for (const a of [ang1, ang2]) {
              const u = dirv(a);
              if (Math.abs(cross2(v, u)) < 0.07) { const s = dot2(v, u); return [s * u[0], s * u[1]]; }
            }
            return v;
          };
          const setX = v => { stop(); x0 = v; trail = []; upd(); };
          p.handle({ get: () => [BX + DS * cur()[0], H1], set: px => setX(snapV([clampX((px - BX) / DS), x0[1]])), color: 'gold', hidden: () => running });
          p.handle({ get: () => [BX + DS * cur()[1], H2], set: px => setX(snapV([x0[0], clampX((px - BX) / DS)])), color: 'gold', hidden: () => running });
          p.handle({ get: () => [VC[0] + VS * cur()[0], VC[1] + VS * cur()[1]], set: (px, py) => setX(snapV([clampX((px - VC[0]) / VS), clampX((py - VC[1]) / VS)])), color: 'gold', hidden: () => running });
          const unitV = v => LA.scale(v, 1 / LA.norm(v));
          const play = W.playBtn(on => { if (on) start(); else stop(); }, { small: true, label: '放手' });
          F.controls.append(
            W.btn('同向振型', () => setX(LA.scale(unitV(V1), 1.45)), { small: true, kind: 'quiet' }),
            W.btn('反向振型', () => setX(LA.scale(unitV(V2), 1.45)), { small: true, kind: 'quiet' }),
            play);
          const ro = W.readouts(fig);
          const rR = W.readout('$x_2\\div x_1$', { parent: ro, color: 'gold' });
          const rM = W.readout('振型成分（同向 : 反向）', { parent: ro, color: 'blue' });
          const rS = W.readout('摇法', { parent: ro });
          let told = false, lastCap = '';
          function shares() {
            const cc = coef(x0), a = Math.abs(cc[0]) * LA.norm(V1), b = Math.abs(cc[1]) * LA.norm(V2), s = a + b || 1;
            return [a / s, b / s];
          }
          function start() {
            stop(); running = true; tau = 0; trail = [x0.slice()]; play.playing = true;
            loop = U.loop(dt => { tau += dt * SPEED; trail.push(pos(tau)); if (trail.length > 900) trail.shift(); upd(); });
            const sh = shares();
            if (!told && Math.max(...sh) > 0.995) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '只有一个振型', text: [
                '这一推正好是一个特征向量：$K\\vec x=\\lambda\\vec x$。两层所受的力与位移成同一个比例，楼就保持这个形状来回摆，位移平面上的轨迹是一段直线。',
                '同向振型摆得慢、反向振型摆得快：快慢由特征值决定（$\\lambda\\approx' + f2(MU[0], 3) + '$ 与 $' + f2(MU[1], 3) + '$）。',
              ] }));
            }
          }
          function stop() { if (loop) { loop.stop(); loop = null; } running = false; if (play.playing) play.playing = false; }
          function upd() {
            const x = cur(), sh = shares();
            rR.set(Math.abs(x[0]) < 1e-3 ? '—' : f2(x[1] / x[0]));
            rM.set(Math.round(sh[0] * 100) + '% : ' + Math.round(sh[1] * 100) + '%');
            rS.set(Math.max(...sh) > 0.995 ? '只有一个振型' : '两个振型混在一起');
            const capNow = Math.max(...sh) > 0.995 ? '这一推是一个振型：放手后两层的比例始终不变，轨迹沿着蓝线。' : '这一推是两个振型的混合：放手后两层的比例不停地变，轨迹乱成一团。试试两个"振型"按钮。';
            if (capNow !== lastCap) { lastCap = capNow; F.setCaption(capNow); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 声学：沙子画出的振动 ================= */
      {
        id: 'chladni', kind: 'world', tag: '声学', title: '沙子画出的振动',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1787 年，德国物理学家**克拉德尼**出版了一本讲声音的书。他在金属板上撒一层细沙，用琴弓拉板的边缘：板发出一个音，沙子跳起来，聚成一幅对称的图案。',
            '板振动时，有些线上一动不动（**节线**），其余地方上下起伏。沙子在起伏大的地方被抛开，最后落在节线上。',
            '每一个能稳定发声的图案，都是板的一个**振动模式**。把板分成许多小格，各格的位移排成一个很长的向量，板的弹力把它送到另一个向量——一个巨大的矩阵。振动模式就是**方向不变**的向量：弹力处处与位移成同一比例，所以整块板保持同一个形状，只是幅度一涨一落。',
            '右图用一个常见的近似公式（示意）：$f=\\cos\\alpha\\,f_{mn}+\\sin\\alpha\\,f_{nm}$，其中 $f_{mn}=\\cos m\\pi x\\cos n\\pi y$。选一组 $(m,n)$，看沙子落到哪里。',
            '$f_{mn}$ 与 $f_{nm}$ 只差一个 $90^\\circ$ 的转动，频率相同——**同一个特征值有两个方向**。于是它们的任何混合也是振动模式：拖"混合"滑块，图案连续地变，每一幅都是。真实的板上最常见的是 $\\alpha=\\pm45^\\circ$，即 $f_{mn}\\pm f_{nm}$。',
            '1808 年，克拉德尼在巴黎科学院演示，拿破仑也在场，随后设奖征求它的数学解释。1816 年，**索菲·热尔曼**第三次投稿，获得了这项大奖，是第一位获得该院奖项的女性。今天的提琴制作师仍用撒沙的办法检查面板。',
          ]);

          const MODES = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 5]];
          const N = 2600;
          let mi = 3, al = 45, Fn = null, segs = [], sand = [], settle = 0;
          const pts = () => { sand = []; for (let i = 0; i < N; i++) sand.push([Math.random(), Math.random()]); settle = 0; };
          function setMode() { const [m, n] = MODES[mi]; Fn = chladniF(m, n, al * D2R); segs = nodalSegs(Fn, 96); }
          setMode(); pts();
          const F = W.figure(fig, { title: '克拉德尼图形（近似）', legend: [['ink', '沙子'], ['blue', '节线（$f=0$）']] });
          const p = new Plot(F.body, {
            xmin: -0.05, xmax: 1.05, ymin: -0.05, ymax: 1.05, height: 360, equal: true, grid: false, axes: false,
            draw(p) {
              const c = C(), g = p.ctx;
              p.rect(0, 0, 1, 1, { fill: Theme.a('ink2', 0.1), color: c.ink2, width: 1.2, glow: false });
              g.save(); g.beginPath();
              segs.forEach(([a, b]) => { g.moveTo(p.X(a[0]), p.Y(a[1])); g.lineTo(p.X(b[0]), p.Y(b[1])); });
              g.strokeStyle = c.blue; g.globalAlpha = 0.18 + 0.45 * U.smooth((settle - 1.5) / 2); g.lineWidth = 1.2; g.stroke();
              g.restore();
              g.save(); g.fillStyle = c.ink; g.globalAlpha = 0.82;
              const s = Math.max(1.4, p.W / 360);
              sand.forEach(q => g.fillRect(p.X(q[0]) - s / 2, p.Y(q[1]) - s / 2, s, s));
              g.restore();
              p.labelPx('(' + MODES[mi][0] + ', ' + MODES[mi][1] + ')　α = ' + Math.round(al) + '°', p.W - 10, 14, { size: 12, mono: true, color: c.ink2, align: 'right', bg: true });
            },
          });
          const seg = W.seg(MODES.map((mn, i) => ({ label: '(' + mn[0] + ',' + mn[1] + ')', value: i })), { value: mi, onChange: v => { mi = v; setMode(); pts(); upd(); } });
          seg.classList.add('z2e-seg');
          const sl = W.slider({ label: '混合 $\\alpha$', min: -90, max: 90, step: 1, value: al, fmt: v => Math.round(v) + '°', onInput: v => { al = v; setMode(); settle = Math.min(settle, 1.2); upd(); } });
          F.controls.append(seg, sl, W.btn('重新撒沙', () => { pts(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F.setCaption('板的四边自由；沙子在振动大的地方乱跳，在节线上停下。$\\alpha=45^\\circ$ 是 $f_{mn}+f_{nm}$，$-45^\\circ$ 是 $f_{mn}-f_{nm}$，$0^\\circ$ 只有 $f_{mn}$。');
          const ro = W.readouts(fig);
          const rMix = W.readout('混合 $f_{mn}:f_{nm}$', { parent: ro, color: 'blue' });
          const rOn = W.readout('落在节线上的沙子', { parent: ro });
          function stepSand(dt) {
            for (const q of sand) {
              const [f, fx, fy] = Fn(q[0], q[1]);
              const k = 1.7 * f / (fx * fx + fy * fy + 4) * dt, jit = 0.05 * Math.abs(f) * Math.sqrt(dt);
              q[0] += -k * fx + jit * gauss();
              q[1] += -k * fy + jit * gauss();
              for (let j = 0; j < 2; j++) { if (q[j] < 0) q[j] = -q[j]; if (q[j] > 1) q[j] = 2 - q[j]; }
            }
            settle += dt;
          }
          let fr = 0;
          function upd() {
            rMix.set(f2(Math.cos(al * D2R)) + ' : ' + f2(Math.sin(al * D2R)));
            if (fr % 10 === 0) {
              let on = 0;
              for (const q of sand) { const [f, fx, fy] = Fn(q[0], q[1]); if (Math.abs(f) / Math.sqrt(fx * fx + fy * fy + 1e-9) < 0.012) on++; }
              rOn.set(Math.round(on / sand.length * 100) + '%');
            }
            p.request();
          }
          U.loop(dt => { stepSand(Math.max(dt, 1 / 120)); fr++; upd(); });
          upd();
        },
      },

      /* ================= 8 应用 · 材料力学：从哪里裂开 ================= */
      {
        id: 'stress', kind: 'world', tag: '材料力学', title: '从哪里裂开',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '拉一根钢筋、扭一支粉笔，材料里每一点都在受力。可"受多大的力"要看从哪个方向切开看：同一点上，不同方向的截面受的力不一样。',
            '这件事只要一个对称的 $2\\times2$ 矩阵就能说清，叫**应力张量** $\\sigma$：截面的法向是 $\\cx{\\vec n}$ 时，截面上受的力就是 $\\cb{\\sigma\\vec n}$（柯西在 19 世纪 20 年代提出）。',
            '右图小方块右侧面的法向是 $\\hat\\imath$，它受的力就是 $\\sigma$ 的第一列（{i|绿}）；顶面受的力是第二列（{j|朱}）。拖动这两支箭头尖改受力——两列共用一个数，所以 $\\sigma$ 总是对称的。',
            '再拖金色的 $\\vec n$ 转动截面。一般来说 $\\sigma\\vec n$ 是斜的：既有把截面拉开的**正应力**，也有让两侧错开的**剪应力**。转到某个角度，剪应力消失，$\\sigma\\vec n$ 与 $\\vec n$ 同方向——这是 $\\sigma$ 的特征向量，叫**主方向**；特征值叫**主应力**。',
            '对称矩阵总有两个互相垂直的主方向（卷三再证明）。1882 年，莫尔把各个方向上的应力画成一个圆（莫尔圆），工程师至今还在用。',
            '玻璃、粉笔、铸铁这类**脆性**材料，沿着垂直于最大拉应力的方向裂开。选"扭转"：主方向转到 $45^\\circ$。找一支粉笔扭断它，断口正是一条 $45^\\circ$ 的螺旋线。',
          ]);

          const PRE = {
            pull: { label: '单向拉伸', s: [1.1, 0, 0] },
            twist: { label: '扭转', s: [0, 0, 0.9] },
            mix: { label: '一般受力', s: [0.8, -0.35, 0.55] },
          };
          const H = 0.72, S = 0.78;
          let [sx, sy, sxy] = PRE.pull.s, th = 35, cracked = false, mode = 'pull';
          const sig = () => [[sx, sxy], [sxy, sy]];
          const prin = () => { const E = LA.eigSym(sig()); return { vals: E.values, vecs: [[E.vectors[0][0], E.vectors[1][0]], [E.vectors[0][1], E.vectors[1][1]]] }; };
          const JAG = [0, 0.07, -0.05, 0.09, -0.08, 0.04, -0.07, 0.1, -0.04, 0.06, -0.09, 0.05, -0.06, 0.08, -0.03, 0.05, 0];
          const F = W.figure(fig, { title: '一小块材料，和一个截面', legend: [['green', '第一列'], ['accent', '第二列'], ['gold', '$\\vec n$'], ['violet', '$\\sigma\\vec n$'], ['blue', '主方向']] });
          const p = new Plot(F.body, {
            xmin: -2.75, xmax: 2.75, ymin: -2.25, ymax: 2.3, height: 370, equal: true, grid: false, axes: false,
            draw(p) {
              const c = C(), M = sig(), n = dirv(th), T = mv2(M, n), d = [-n[1], n[0]];
              const sn = dot2(T, n), tau = dot2(T, d), principal = Math.abs(tau) < 1e-6;
              const Pr = prin();
              // 小方块
              p.rect(-H, -H, 2 * H, 2 * H, { fill: Theme.a('ink', 0.07), color: c.ink2, width: 1.4, glow: false });
              // 主方向（找到或裂开后显示）
              if (cracked || principal) Pr.vecs.forEach((v, i) => { const a = lineAng(v); eigLine(p, a, { width: i ? 1.2 : 2, alpha: i ? 0.4 : 0.65 }); });
              // 裂缝：垂直于最大拉应力
              if (cracked && Pr.vals[0] > 0.02) {
                const u = Pr.vecs[1], w = Pr.vecs[0], n1 = JAG.length - 1, pts = JAG.map((j, k) => { const s = -1.05 + 2.1 * k / n1; return [s * u[0] + j * w[0], s * u[1] + j * w[1]]; });
                const g = p.ctx; g.save(); g.beginPath(); g.rect(p.X(-H), p.Y(H), p.sx(2 * H), p.sy(2 * H)); g.clip();
                g.lineJoin = 'miter';
                p.path(pts, { color: c.panel, width: 6, glow: false, cap: 'butt' });
                p.path(pts, { color: c.ink, width: 2.2, glow: false, cap: 'butt' });
                g.restore();
              }
              // 四个面上的力：右面 = 第一列，顶面 = 第二列（对面相反）
              const c1 = col(M, 0), c2 = col(M, 1);
              p.vec(H, 0, S * c1[0], S * c1[1], { color: c.green, width: 2.8, head: 11 });
              p.vec(-H, 0, -S * c1[0], -S * c1[1], { color: c.green, width: 2, head: 9, alpha: 0.45 });
              p.vec(0, H, S * c2[0], S * c2[1], { color: c.accent, width: 2.8, head: 11 });
              p.vec(0, -H, -S * c2[0], -S * c2[1], { color: c.accent, width: 2, head: 9, alpha: 0.45 });
              // 截面
              p.seg(-1.15 * d[0], -1.15 * d[1], 1.15 * d[0], 1.15 * d[1], { color: c.ink, width: 1.5, dash: [6, 5], alpha: 0.8 });
              p.vec(0, 0, 1.05 * n[0], 1.05 * n[1], { color: c.gold, width: 2.4, head: 10 });
              tipLabel(p, 'ln', '\\cx{\\vec n}', [1.05 * n[0], 1.05 * n[1]], { off: 14, size: 15 });
              // 截面上的力与它的分解
              const Ts = LA.scale(T, S), Ns = LA.scale(n, S * sn);
              if (!principal && LA.norm(Ts) > 0.05) {
                p.seg(0, 0, Ns[0], Ns[1], { color: c.ink2, width: 1.3, dash: [4, 4], alpha: 0.8 });
                p.seg(Ns[0], Ns[1], Ts[0], Ts[1], { color: c.ink2, width: 1.3, dash: [4, 4], alpha: 0.8 });
              }
              p.vec(0, 0, Ts[0], Ts[1], { color: principal ? c.blue : c.violet, width: 3, head: 11 });
              if (LA.norm(Ts) > 0.05) tipLabel(p, 'lT', principal ? '\\ck{\\sigma\\vec n=' + LA.fmt(sn, 2) + '\\,\\vec n}' : '\\cb{\\sigma\\vec n}', Ts, { off: principal ? 40 : 18, size: 15, bg: principal });
              p.circle(0, 0, 1.9, { color: c.gold, width: 1, dash: [3, 5], alpha: 0.35, glow: false });
              p.texPx('S', '\\sigma=' + texM(M, { fixed: true }), 12, 12, { ax: 0, ay: 0, size: 15, bg: true });
            },
          });
          const cl = v => U.clamp(v, -1.3, 1.3);
          const snapTh = t => { for (const v of prin().vecs) for (const a of [lineAng(v), lineAng(v) + 180]) if (Math.abs(wrap180(t - a)) < 2.5) return a; return t; };
          p.handle({ get: () => { const n = dirv(th); return [1.9 * n[0], 1.9 * n[1]]; }, set: (px, py) => { th = ((snapTh(Math.atan2(py, px) / D2R) % 360) + 360) % 360; upd(); }, color: 'gold' });
          p.handle({ get: () => [H + S * sx, S * sxy], set: (px, py) => { sx = cl(Math.round((px - H) / S * 20) / 20); sxy = cl(Math.round(py / S * 20) / 20); changed(); }, color: 'green' });
          p.handle({ get: () => [S * sxy, H + S * sy], set: (px, py) => { sxy = cl(Math.round(px / S * 20) / 20); sy = cl(Math.round((py - H) / S * 20) / 20); changed(); }, color: 'accent' });
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: mode, onChange: v => { mode = v; [sx, sy, sxy] = PRE[v].s; changed(); } });
          const crackBtn = W.btn('加大拉力，直到断开', () => { cracked = !cracked; crackBtn.setLabel(cracked ? '复原' : '加大拉力，直到断开'); upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(seg, crackBtn);
          const ro = W.readouts(fig);
          const rTh = W.readout('截面法向', { parent: ro, color: 'gold' });
          const rN = W.readout('正应力', { parent: ro, color: 'violet' });
          const rT = W.readout('剪应力', { parent: ro, color: 'violet' });
          const rP = W.readout('主应力 $\\sigma_1,\\ \\sigma_2$', { parent: ro, color: 'blue' });
          function changed() { if (cracked) { cracked = false; crackBtn.setLabel('加大拉力，直到断开'); } upd(); }
          function upd() {
            const M = sig(), n = dirv(th), T = mv2(M, n), Pr = prin();
            const tau = dot2(T, [-n[1], n[0]]);
            rTh.set(Math.round(th % 180) + '°');
            rN.set(f2(dot2(T, n)));
            rT.set(Math.abs(tau) < 1e-6 ? '0（主方向）' : f2(tau));
            rP.set(f2(Pr.vals[0]) + '，' + f2(Pr.vals[1]));
            const a1 = Math.round(lineAng(Pr.vecs[0]));
            F.setCaption(cracked
              ? (Pr.vals[0] > 0.02 ? '最大拉应力 $\\sigma_1=' + LA.fmt(Pr.vals[0], 2) + '$ 沿 ' + a1 + '° 方向，裂缝垂直于它。' : '这组受力里没有拉应力，脆性材料不会被拉开（它会被压碎或沿斜面剪坏）。')
              : '转动截面，找剪应力为 0 的方向：那里 $\\sigma\\vec n$ 与 $\\vec n$ 同向，会被吸住、变成蓝色。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 趣题：猜一猜：哪条线不转 ================= */
      {
        id: 'guess', kind: 'puzzle', title: '猜一猜：哪条线不转',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '只看网格怎么变形，你能猜出不转的直线在哪吗？',
            '右图的网格在原样与变形之间来回变。留意那些小点的轨迹：大多数点斜着走；**特征方向上的点只沿着过原点的直线进进出出**。',
            '拖动金色手柄，把虚线摆到你认为的方向，再按"揭晓"。有的图不止一条，摆中其中一条就算；有的图一条也没有——那就按"都被转开了"。',
            '一共五张图。',
          ]);
          const ROUNDS = [
            { M: [[1.2, 0.6], [0.6, 1.2]], note: '两条：$45^\\circ$ 方向伸长到 1.8 倍，$135^\\circ$ 方向缩成 0.6 倍。这个矩阵是对称的，两条线互相垂直。' },
            { M: [[1.5, 1], [0, 0.5]], note: '两条：横轴（$\\lambda=1.5$）和 $-45^\\circ$ 的斜线（$\\lambda=0.5$）。它们并不垂直。' },
            { M: [[1, 0.8], [0, 1]], note: '剪切只有一条：横轴上的点一动不动，其余的点都横着滑。' },
            { M: LA.scale(LA.rot2(40 * D2R), 1.1), note: '转 $40^\\circ$ 再放大 1.1 倍：每个方向都被转开了，一条也没有。' },
            { M: [[0.4, 1.2], [0.9, -0.2]], note: '两条，其中一条 $\\lambda\\approx-0.98$：那条线上的点穿过原点、跑到另一侧——方向反了，却还在同一条直线上。' },
          ];
          let ri = 0, gth = 150, revealed = false, saidNone = false, hits = 0, tt = 0;
          const res = [];
          let info = eigInfo(ROUNDS[0].M);
          const tracers = () => {
            const out = [];
            for (let k = 0; k < 12; k++) out.push(LA.scale(dirv(k * 30 + 8), 1.75));
            for (let k = 0; k < 12; k++) out.push(LA.scale(dirv(k * 30 + 23), 1.0));
            info.dirs.forEach(d => { out.push(LA.scale(dirv(d), 1.38)); out.push(LA.scale(dirv(d + 180), 1.38)); });
            return out;
          };
          let TR = tracers();
          const F = W.figure(fig, { title: '', legend: [['gold', '你的猜测'], ['blue', '不转的直线']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, plane({
            xmin: -3.0, xmax: 3.0, ymin: -2.35, ymax: 2.35, height: 370,
            draw(p) {
              const c = C(), M = ROUNDS[ri].M, k = U.sine(tt <= 1 ? tt : 2 - tt), Mt = LA.lerpM(I2(), M, k);
              warpGrid(p, Mt, { alpha: 0.3, minor: false });
              if (revealed) info.dirs.forEach(d => eigLine(p, d, { width: 2.2, alpha: 0.75 }));
              TR.forEach(x => {
                const y = mv2(M, x), on = revealed && info.dirs.some(d => Math.abs(cross2(x, dirv(d))) < 1e-6);
                p.seg(x[0], x[1], y[0], y[1], { color: on ? c.blue : c.ink2, width: 1.1, alpha: on ? 0.75 : 0.38, glow: false });
                const z = mv2(Mt, x);
                p.dot(z[0], z[1], { color: on ? c.blue : c.ink, r: on ? 4 : 3, alpha: 0.9, glow: false });
              });
              const u = dirv(gth);
              if (!saidNone) p.seg(-9 * u[0], -9 * u[1], 9 * u[0], 9 * u[1], { color: c.gold, width: 1.8, dash: [7, 6], alpha: 0.9 });
              p.dot(0, 0, { color: c.ink, r: 3 });
            },
          }));
          p.handle({ get: () => LA.scale(dirv(gth), 2.05), set: (px, py) => { if (revealed) return; saidNone = false; gth = ((Math.atan2(py, px) / D2R) % 360 + 360) % 360; upd(); }, color: 'gold', hidden: () => revealed });
          const bRev = W.btn('揭晓', () => judge(false), { small: true, icon: 'eye' });
          const bNone = W.btn('都被转开了', () => judge(true), { small: true, kind: 'quiet' });
          const bNext = W.btn('下一张', () => load(ri + 1), { small: true, icon: 'right' });
          bNext.style.display = 'none';
          F.controls.append(bRev, bNone, bNext);
          const ro = W.readouts(fig);
          const rK = W.readout('第几张', { parent: ro });
          const rE = W.readout('与最近一条的夹角', { parent: ro, color: 'gold' });
          const rH = W.readout('猜中', { parent: ro, color: 'blue' });
          // 网格在原样与变形之间来回变（每 4.8 秒一个来回）
          U.loop(dt => { tt = (tt + dt / 2.4) % 2; p.request(); });
          function judge(none) {
            if (revealed) return;
            revealed = true; saidNone = none;
            let ok, err = null;
            if (info.kind === 'none') ok = none;
            else if (none) ok = false;
            else { err = Math.min(...info.dirs.map(d => lineDiff(gth, d))); ok = err < 8; }
            if (ok) hits++;
            res.push(ok);
            rE.set(err == null ? '—' : U.fmt(err, 1, { fixed: true }) + '°');
            rH.set(hits + ' / ' + res.length);
            F.setCaption((ok ? '✓ 猜中了。' : '✗ 没猜中。') + ROUNDS[ri].note);
            bRev.disabled = true; bNone.disabled = true;
            if (ri < ROUNDS.length - 1) bNext.style.display = '';
            else finish();
            p.request();
          }
          function finish() {
            more(ctx, text, W.callout(null, { kind: hits >= 4 ? 'good' : 'think', title: '五张图猜中 ' + hits + ' 张', text: [
              '诀窍是盯住那些**径直进出原点**的点：它们的轨迹延长后穿过原点，就在一条特征直线上。',
              '对称的矩阵（第一张），两条线互相垂直；一般的矩阵（第二、五张）不一定；剪切只有一条；旋转一条也没有。下一章用代数把它们直接算出来，不用再猜。',
            ] }));
          }
          function load(i) {
            ri = i; revealed = false; saidNone = false; gth = [150, 100, 60, 20, 120][i];
            info = eigInfo(ROUNDS[i].M); TR = tracers();
            head.innerHTML = '第 ' + (i + 1) + ' / ' + ROUNDS.length + ' 张';
            bRev.disabled = false; bNone.disabled = false; bNext.style.display = 'none';
            rE.set('—');
            F.setCaption('网格来回变形；拖金色手柄摆好虚线，再按"揭晓"。');
            upd();
          }
          function upd() { rK.set((ri + 1) + ' / ' + ROUNDS.length); rH.set(hits + ' / ' + res.length); p.request(); }
          load(0);
        },
      },

      /* ================= 10 高观点：转圈的特征值 ================= */
      {
        id: 'complex', kind: 'deep', title: '转圈的特征值',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '旋转把每个方向都转开了，哪里也找不到特征向量。可是下一章求特征值的公式照样会给出答案——只不过是**复数**。一个复数的"伸缩倍数"，在平面上是什么意思？' });
          U.paras(text, [
            '复数 $z=a+bi$ 可以看成平面上的点 $(a,b)$。乘上一个固定的复数 $\\lambda=r(\\cos\\theta+i\\sin\\theta)$，等于把每个点**转 $\\theta$、再伸缩 $r$ 倍**。这是一个线性变换，矩阵是',
            '$$r\\begin{bmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{bmatrix}$$',
            '在复数的世界里，每个 $z$ 都只是被乘上了一个数 $\\lambda$——也就是说，$z$ 是"特征向量"，$\\lambda$ 是特征值，只不过伸缩的倍数是复数。放回实数的平面上看，**复数倍就是旋转加伸缩**。',
            '所以，一个 $2\\times2$ 实矩阵如果有一对复特征值 $r(\\cos\\theta\\pm i\\sin\\theta)$（也写作 $re^{\\pm i\\theta}$），它的作用就是：在一组合适的、可能是斜着的基下，每乘一次就**转 $\\theta$、伸缩 $r$**。',
            '右图从金点出发，一次次乘 $A$。$r<1$ 时螺旋着缩向原点，$r>1$ 时向外转出去，$r=1$ 时绕着一个圈（"斜着看"时是一个椭圆）走。右上角是 $\\lambda$ 在复平面上的位置。',
            '这个直观第五章会用上：猞猁与雪兔的数量一涨一落，正是一对复特征值在"转圈"。',
          ]);

          let r = 0.96, thd = 32, skew = false, x0 = [1.55, 0.35];
          const PS = [[1, 0.75], [0, 0.62]];
          const Amat = () => { const B = LA.scale(LA.rot2(thd * D2R), r); return skew ? mm2(mm2(PS, B), inv2(PS)) : B; };
          const F = W.figure(fig, { title: '一次次乘 A', legend: [['gold', '$\\vec x_0$'], ['violet', '$A^k\\vec x_0$'], ['blue', '$\\lambda,\\ \\bar\\lambda$']] });
          const p = new Plot(F.body, plane({
            xmin: -2.7, xmax: 2.7, ymin: -2.1, ymax: 2.1, height: 370,
            draw(p) {
              const c = C(), A = Amat();
              if (skew) warpGrid(p, PS, { alpha: 0.28, axes: false });
              // 连续的螺旋：A 的"分数次幂"（在斜基下转 sθ、伸缩 r^s）
              const Pm = skew ? PS : I2(), Pi = inv2(Pm), y0 = mv2(Pi, x0), cont = [];
              for (let s = 0; s <= 30; s += 0.05) { const B = LA.scale(LA.rot2(s * thd * D2R), Math.pow(r, s)); const z = mv2(Pm, mv2(B, y0)); if (Math.hypot(z[0], z[1]) > 8) break; cont.push(z); }
              p.path(cont, { color: c.violet, width: 1.1, alpha: 0.35, dash: [4, 4], glow: false });
              let x = x0.slice();
              const pts = [x];
              for (let k = 0; k < 30; k++) { x = mv2(A, x); if (Math.hypot(x[0], x[1]) > 8) break; pts.push(x); }
              pts.forEach((q, k) => { if (k) p.dot(q[0], q[1], { color: c.violet, r: Math.max(2.2, 4.4 - k * 0.1), alpha: Math.max(0.3, 1 - k * 0.025), glow: false }); });
              for (let k = 1; k < Math.min(4, pts.length); k++) p.vec(0, 0, pts[k][0], pts[k][1], { color: c.violet, width: 1.6, alpha: 0.55 - k * 0.1, head: 8 });
              LA.arrow(p, x0, { color: c.gold, width: 2.6 });
              tipLabel(p, 'l0', '\\cx{\\vec x_0}', x0, { off: 16 });
              if (pts[1]) p.tex('l1', '\\cb{A\\vec x_0}', pts[1][0], pts[1][1], { dx: 18, dy: -12, size: 14 });
              p.dot(0, 0, { color: c.ink, r: 3 });
              // 右上角：复平面上的 λ
              const R0 = 46, cx = p.W - R0 - 22, cy = R0 + 24;
              p.px(g => {
                g.fillStyle = Theme.a('panel', 0.88); p._rr(cx - R0 - 14, cy - R0 - 16, 2 * R0 + 28, 2 * R0 + 30, 8); g.fill();
                g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - R0 - 8, cy); g.lineTo(cx + R0 + 8, cy); g.moveTo(cx, cy - R0 - 8); g.lineTo(cx, cy + R0 + 8); g.stroke();
                g.strokeStyle = c.ink2; g.globalAlpha = 0.5; g.setLineDash([3, 3]); g.beginPath(); g.arc(cx, cy, R0 / 1.2, 0, 2 * Math.PI); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
                const u = R0 / 1.2 * r, a = thd * D2R;
                g.strokeStyle = c.blue; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + u * Math.cos(a), cy - u * Math.sin(a)); g.stroke();
                g.beginPath(); g.arc(cx, cy, 12, -a, 0); g.stroke();
                [[1, 1], [1, -1]].forEach(([, s]) => { g.fillStyle = c.blue; g.beginPath(); g.arc(cx + u * Math.cos(a), cy - s * u * Math.sin(a), 4, 0, 2 * Math.PI); g.fill(); });
              });
              p.labelPx('复平面', cx - R0 - 6, cy - R0 - 6, { size: 10, color: c.muted });
              p.labelPx('|λ|=1', cx + 2, cy + R0 / 1.2 + 8, { size: 9.5, color: c.muted });
            },
          }));
          p.handle({ get: () => x0, set: (px, py) => { const v = [U.clamp(px, -2.4, 2.4), U.clamp(py, -1.9, 1.9)]; if (Math.hypot(v[0], v[1]) > 0.2) { x0 = v; upd(); } }, color: 'gold' });
          const seg = W.seg([{ label: '正着看', value: false }, { label: '斜着看', value: true }], { value: skew, onChange: v => { skew = v; upd(); } });
          const sr = W.slider({ label: '$r=|\\lambda|$', min: 0.8, max: 1.12, step: 0.01, value: r, color: 'blue', fmt: v => f2(v), onInput: v => { r = v; upd(); } });
          const st = W.slider({ label: '$\\theta$', min: 5, max: 175, step: 1, value: thd, color: 'blue', fmt: v => Math.round(v) + '°', onInput: v => { thd = v; upd(); } });
          F.controls.append(seg, sr, st);
          const eq = eqStrip(F);
          const ro = W.readouts(fig);
          const rL = W.readout('特征值 $\\lambda$', { parent: ro, color: 'blue' });
          const rR = W.readout('每乘一次伸缩', { parent: ro, color: 'blue' });
          const rT = W.readout('每乘一次转', { parent: ro, color: 'blue' });
          function upd() {
            const A = Amat(), E = LA.eig2(A);
            if (!E.real) { rL.set(f2(E.re) + ' ± ' + f2(E.im) + 'i'); rR.set(f2(Math.hypot(E.re, E.im)) + ' 倍'); rT.set(U.fmt(Math.atan2(E.im, E.re) / D2R, 1, { fixed: true }) + '°'); }
            else { rL.set(f2(E.l1) + '，' + f2(E.l2)); rR.set('—'); rT.set('—'); }
            eq.set(U.tex('A=' + texM(A, { fixed: true }) + '\\qquad\\ck{\\lambda}=' + f2(r) + '(\\cos' + Math.round(thd) + '^\\circ\\pm i\\sin' + Math.round(thd) + '^\\circ)'));
            F.setCaption(skew ? '斜着看：$A$ 在一组斜的基下才是"转 θ、伸缩 r"，所以轨迹是椭圆形的螺旋。特征值不变。' : '正着看：$A$ 就是旋转加伸缩。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 挑战：特征向量练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '特征向量练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：算出 λ、认出特征向量、投影与旋转、一个 3×3 的特征空间，最后回到网页排名。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const projM = (() => { const a = Math.atan(0.5), cs = Math.cos(a), sn = Math.sin(a); return [[cs * cs, cs * sn], [cs * sn, sn * sn]]; })();
          const WEB3 = [[0, 0, 1], [0.5, 0, 0], [0.5, 1, 0]], X3 = [0.4, 0.2, 0.4];
          const QS = [
            { kind: 'num', A: [[3, 1], [0, 2]], v: [1, -1], ans: 2, ansTex: '2',
              q: '$A=\\begin{bmatrix}\\ci3&\\cj1\\\\\\ci0&\\cj2\\end{bmatrix}$，$\\cx{\\vec v}=(1,-1)$。算出 $A\\vec v$：它是 $\\vec v$ 的几倍？$\\lambda=$ ？',
              hint: '$A\\vec v=1\\cdot(3,0)+(-1)\\cdot(1,2)$。', sol: '$A\\vec v=(3-1,\\ 0-2)=(2,-2)=2\\vec v$，所以 $\\vec v$ 是特征向量，$\\lambda=2$。' },
            { kind: 'mc', A: [[1, 1], [0.5, 1.5]], cands: [[1, 0], [0, 1], [1, -1], [2, -1]], answer: 3,
              q: '右图的网格经过 $A=\\begin{bmatrix}\\ci1&\\cj1\\\\\\ci{0.5}&\\cj{1.5}\\end{bmatrix}$ 变形。四支金色箭头里，哪一支是特征向量？',
              options: ['A：$(1,0)$', 'B：$(0,1)$', 'C：$(1,-1)$', 'D：$(2,-1)$'],
              explain: '$A(2,-1)=(2-1,\\ 1-1.5)=(1,-0.5)$，正好是 $(2,-1)$ 的一半：$\\lambda=0.5$。另外三支的像都转开了（右图紫色）。' },
            { kind: 'mc', A: projM, line: Math.atan(0.5) / D2R,
              q: '把平面**投影**到右图的虚线上。它的特征值是？',
              options: ['$1$ 和 $0$', '$1$ 和 $-1$', '只有 $1$', '没有实数特征值'], answer: 0,
              explain: '线上的向量不动：$\\lambda=1$；垂直于线的向量被压成 $\\vec 0$：$\\lambda=0$。' },
            { kind: 'mc', A: [[0, -1], [1, 0]],
              q: '把平面逆时针转 $90^\\circ$。有几条方向不变的直线？',
              options: ['没有', '一条', '两条', '每一条都是'], answer: 0,
              explain: '每个向量都转开 $90^\\circ$，没有一个还在原来的直线上。它的特征值是一对复数 $\\pm i$：转 $90^\\circ$、长度不变。' },
            { kind: 'num', m3: [[2, 1, 0], [0, 2, 0], [0, 0, 2]], ans: 2, ansTex: '2',
              q: '$A=\\begin{bmatrix}2&1&0\\\\0&2&0\\\\0&0&2\\end{bmatrix}$ 只有一个特征值 2。它的几何重数 $\\dim E_2$ 是多少？',
              hint: '$\\dim E_2=3-\\operatorname{rank}(A-2I)$：$A-2I$ 的秩是几？',
              sol: '$A-2I=\\begin{bmatrix}0&1&0\\\\0&0&0\\\\0&0&0\\end{bmatrix}$，秩 1，$\\dim E_2=3-1=2$：特征空间是平面 $y=0$（右图蓝色）。$\\vec e_2$ 被送到 $(1,2,0)$，转开了。三维空间里只凑得出两个无关的特征向量——第四章会说，这样的矩阵对不了角。' },
            { kind: 'num', web: true, ans: 1, ansTex: '1',
              q: '三个网页：1 链接 2 和 3，2 链接 3，3 链接 1。$M=\\begin{bmatrix}0&0&1\\\\\\tfrac12&0&0\\\\\\tfrac12&1&0\\end{bmatrix}$，$\\cx{\\vec x}=(0.4,\\ 0.2,\\ 0.4)$。算出 $M\\vec x$：它是 $\\vec x$ 的几倍？',
              hint: '第一个分量是 $0\\cdot0.4+0\\cdot0.2+1\\cdot0.4$；三个分量都算一算。', sol: '$M\\vec x=(0.4,\\ 0.2,\\ 0.4)=\\vec x$，$\\lambda=1$：这就是三个网页的排名，网页 1 和 3 并列第一。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const NODES = [[-1.55, 1.15], [1.55, 1.15], [0, -1.1]];
          const LINKS = [[0, 1], [0, 2], [1, 2], [2, 0]];
          const p = new Plot(F.body, plane({
            xmin: -3.2, xmax: 3.2, ymin: -2.4, ymax: 2.6, height: 390,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.m3) {
                p.drawBg();
                const cam = LA.camFit(p, { yaw: -0.8, pitch: 0.42 }, { fit: 1.9, dy: 10 });
                LA.axes3(p, cam, { len: 1.8, mono: true, alpha: 0.5 });
                if (shown) sheet(p, cam, [1, 0, 0], [0, 0, 1], 1.5, c.blue, { fillAlpha: 0.16, grid: 2, alpha: 0.8 });
                const e2 = [0, 1, 0], Ae2 = LA.mv(qq.m3, e2);
                LA.arrow3(p, cam, [0, 0, 0], e2, { color: c.gold, width: 2.6, head: 10 });
                lab3(p, cam, 'q3e', '\\cx{\\vec e_2}', e2, 10, 10);
                if (shown) { LA.arrow3(p, cam, [0, 0, 0], Ae2, { color: c.violet, width: 2.6, head: 10 }); lab3(p, cam, 'q3a', '\\cb{A\\vec e_2}', Ae2, 12, -8); }
                p.texPx('qM3', 'A=' + LA.texMat(qq.m3), p.W - 12, 12, { ax: 1, ay: 0, size: 15, bg: true });
                return;
              }
              if (qq.web) {
                p.drawBg();
                LINKS.forEach(([a, b]) => {
                  const A = NODES[a], B = NODES[b], d = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L];
                  const both = LINKS.some(([x, y]) => x === b && y === a), off = both ? 0.12 : 0, nrm = [-u[1] * off, u[0] * off];
                  p.seg(A[0] + u[0] * 0.42 + nrm[0], A[1] + u[1] * 0.42 + nrm[1], B[0] - u[0] * 0.46 + nrm[0], B[1] - u[1] * 0.46 + nrm[1], { color: c.ink2, width: 1.6, arrow: true, head: 9, glow: false });
                });
                const Mx = LA.mv(WEB3, X3);
                NODES.forEach((q, i) => {
                  p.circle(q[0], q[1], 0.36, { fill: Theme.a('panel2', 0.95), color: c.ink2, width: 1.4, glow: false });
                  p.label(String(i + 1), q[0], q[1], { size: 15, weight: '700', color: c.ink, align: 'center' });
                  const bx = q[0] + (i === 0 ? -1.22 : 0.6), by = q[1] - 0.35;
                  p.rect(bx, by, 0.18, X3[i] * 2.2, { fill: Theme.a('gold', 0.75), stroke: false });
                  if (shown) p.rect(bx + 0.4, by, 0.18, Mx[i] * 2.2, { fill: Theme.a('violet', 0.8), stroke: false });
                  p.label(LA.fmt(X3[i], 1), bx + 0.09, by - 0.2, { size: 11, color: c.gold, align: 'center', mono: true });
                  if (shown) p.label(LA.fmt(Mx[i], 1), bx + 0.49, by - 0.2, { size: 11, color: c.violet, align: 'center', mono: true });
                });
                p.labelPx(shown ? '金：x　紫：Mx——一样高' : '金色柱：x 的三个分量', 12, p.H - 14, { size: 11.5, color: c.muted });
                return;
              }
              const M = qq.A, info = eigInfo(M);
              if (qq.line != null) { const u = dirv(qq.line); p.seg(-9 * u[0], -9 * u[1], 9 * u[0], 9 * u[1], { color: c.ink2, width: 1.3, dash: [7, 6], alpha: 0.7 }); }
              warpGrid(p, M, { alpha: 0.45 });
              basisArrows(p, M, { alpha: 0.85 });
              if (shown) info.dirs.forEach(d => eigLine(p, d, { width: 1.8, alpha: 0.6 }));
              if (qq.v) {
                LA.arrow(p, qq.v, { color: c.gold, width: 2.6 });
                tipLabel(p, 'qv', '\\cx{\\vec v}', qq.v, { off: 16 });
                if (shown) { const y = mv2(M, qq.v); p.vec(0, 0, y[0], y[1], { color: c.blue, width: 3, head: 11 }); tipLabel(p, 'qAv', '\\ck{A\\vec v}', y, { off: 20 }); }
              }
              if (qq.cands) qq.cands.forEach((v, i) => {
                LA.arrow(p, v, { color: c.gold, width: 2.3 });
                p.label('ABCD'[i], v[0], v[1], { dx: v[0] >= 0 ? 10 : -16, dy: v[1] >= 0 ? -10 : 12, size: 13, weight: '700', color: c.gold, bg: true });
                if (shown) { const y = mv2(M, v), e = Math.abs(cross2(v, y)) < 1e-9; p.vec(0, 0, y[0], y[1], { color: e ? c.blue : c.violet, width: e ? 3 : 1.8, head: 10, alpha: e ? 1 : 0.8 }); }
              });
              if (!qq.v && !qq.cands) U.range(12).forEach(j => {
                const x = dirv(j * 30 + 15), y = mv2(M, x);
                p.vec(0, 0, x[0], x[1], { color: c.gold, width: 1.3, alpha: 0.3, head: 7 });
                if (shown) p.vec(0, 0, y[0], y[1], { color: info.dirs.some(d => lineDiff(j * 30 + 15, d) < 0.5) ? c.blue : c.violet, width: 1.6, alpha: 0.85, head: 8 });
              });
              p.dot(0, 0, { color: c.ink, r: 3 });
              p.texPx('qM', 'A=' + texM(M, { d: 2 }), p.W - 12, 12, { ax: 1, ay: 0, size: 15, bg: true });
            },
          }));
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function sync() { info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function load(i) {
            qi = i; shown = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            nextBtn.style.display = 'none';
            sync();
          }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'z2e-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: 1e-6, placeholder: '输入一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 $' + qq.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.options, answer: qq.answer, cols: 2, explain: qq.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            shown = true; sync();
            const qq = QS[i], els = [];
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '方向不变的向量，已经一眼就能认出来了。' : '记住一句话就够：$A\\vec v=\\lambda\\vec v$——乘了以后还在原来那条直线上，倍数就是 $\\lambda$。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：排名是一个特征向量',
        render(body, ctx) {
          const s = LA.stationary(LA.WEB.M), Ms = LA.mv(LA.WEB.M, s);
          const err = Math.max(...s.map((v, i) => Math.abs(Ms[i] - v)));
          Book.milestone(body, ctx, {
            text: [
              '回到网页排名。序章把规则写成了 $M\\vec x=\\vec x$：每个网页把分数平分给它链接的网页，所有分数要"自洽"。',
              '这一章给了它名字：$\\vec x$ 是转移矩阵 $M$ 的**特征向量**，特征值 $\\lambda=1$——被 $M$ 乘了以后，方向不变，长短也不变。',
            ],
            extra(t) {
              U.paras(t, [
                '序章那 ' + LA.WEB.n + ' 个网页（不加任何修正）的这个向量是：',
                '$$\\ck{\\vec x}\\approx(' + s.map(v => f2(v, 3)).join(',\\ ') + ')$$',
                '依次是' + LA.WEB.names.join('、') + '。乘上 $M$ 以后，每个分量的变化不超过 $' + (err < 1e-12 ? '10^{-12}' : U.sig(err, 2)) + '$——它确实"乘了以后不变"。',
                '特征向量铺成一条直线，所以还要规定分数加起来等于 1。这条直线是不是只有一条、分数会不会出现负数，第七章细说；下一个问题是：几十亿个网页的 $M$，怎样**找到**这个向量？',
              ]);
            },
            notes: [
              '**特征向量与特征值**：$A\\vec v=\\lambda\\vec v$，$\\vec v\\ne\\vec 0$。被矩阵作用以后仍在原来那条直线上，只是伸缩了 $\\lambda$ 倍。',
              '**特征直线**：特征向量的任何非零倍数也是特征向量，特征值不变——排名只定到一个倍数。',
              '**λ 的大小与符号**：$\\lambda>1$ 伸长，$0<\\lambda<1$ 缩短，$\\lambda<0$ 掉头，$\\lambda=0$ 压扁，$\\lambda=1$ 纹丝不动。',
              '图鉴：投影 $1,0$；反射 $1,-1$；旋转没有实数的；剪切只有一条；$\\lambda I$ 每个方向都是。',
              '**特征空间** $E_\\lambda=N(A-\\lambda I)$ 是子空间，维数（几何重数）$=n-\\operatorname{rank}(A-\\lambda I)$；不同特征值的特征向量线性无关。',
              '**不变子空间** $A(U)\\subseteq U$：一维的就是特征方向；三维旋转的转轴与垂直平面都不变；有不变子空间就能化成分块上三角。',
              '主轴（惯性张量）、楼的振型、克拉德尼图形、主应力方向：都是"方向不变"的向量。同一个特征值可以有一整个平面的特征向量。',
              '**复特征值** $r(\\cos\\theta\\pm i\\sin\\theta)$：在合适的基下，每乘一次转 $\\theta$、伸缩 $r$。',
            ],
            next: '第三章：找出 λ。不用转着找：$A\\vec v=\\lambda\\vec v$ 有非零解，$A-\\lambda I$ 就必须把平面压扁——$\\det(A-\\lambda I)=0$。每列和为 1 的矩阵，一定有特征值 1。',
          });
        },
      },
    ],
  });
})();
