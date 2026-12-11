/* =========================================================
   《纵横》卷二 · 第一章 换一组基（基与坐标变换）
   ---------------------------------------------------------
   幕：
    1 datum      同一个点，两列数（叙事：2000 国家大地坐标系；两套坐标轴下的同一个点）
    2 basis2     坐标 = 组合的系数（讲解）                      → 卡：b1-coord
    3 change     换基矩阵（讲解）                              → 卡：b1-change
      ＋ 长镜头「换一组基」插在第 3 幕之后（js/v2/films/f1-coords.js）
    5 polycoords 多项式的坐标（讲解；换基 {(1+x)ᵏ}、求导矩阵 D、D⁴ = 0）→ 卡：b1-poly、b1-deriv   〔增补，SPEC-v2-plus〕
    6 similar    同一个变换，换一副面孔（讲解；两个网站的访问流） → 卡：b1-sim
    7 manhattan  偏了 29° 的网格（应用 · 城市规划）
    8 ycbcr      亮度与色差（应用 · 电视与影像）
    9 crystal    六方晶格的坐标（应用 · 晶体学）
   10 scale      基变长，坐标变短（趣题）
   11 invariant  换基不变的数（高观点：长度、行列式、迹）
   12 quiz       换基五题（挑战，3 星）
   13 milestone  里程碑：换一组基（收获）
   色彩：基向量 b₁ / 第一列 绿 · b₂ / 第二列 朱 · 向量 x 与坐标 金 · 输出 Ax 紫 · 特征方向、不变量、排名 蓝
   规格见 zongheng/SPEC-v2.md（增补幕见 SPEC-v2-plus.md）。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const D2R = Math.PI / 180;

  Book.card({ id: 'b1-coord', chapter: 'coords', name: '坐标', formula: '\\cx{\\vec x}=c_1\\ci{\\vec b_1}+c_2\\cj{\\vec b_2}\\iff[\\cx{\\vec x}]_B=\\begin{bmatrix}c_1\\\\c_2\\end{bmatrix}', desc: '一个向量在一组基下的坐标，就是用这组基把它凑出来的组合系数。同一个向量，换一组基，就是另一列数。' });
  Book.card({ id: 'b1-change', chapter: 'coords', name: '换基矩阵', formula: '\\cx{\\vec x}=P\\vec c,\\qquad\\vec c=P^{-1}\\cx{\\vec x}', desc: '$P$ 的两列是新基（用标准坐标写）。新坐标翻译成标准坐标乘 $P$，反过来乘 $P^{-1}$。' });
  Book.card({ id: 'b1-poly', chapter: 'coords', name: '多项式的坐标', formula: 'p(x)=a_0+a_1x+a_2x^2+a_3x^3\\iff[p]=\\begin{bmatrix}a_0\\\\a_1\\\\a_2\\\\a_3\\end{bmatrix}', desc: '次数不超过 3 的多项式可以相加、伸缩，在基 $1,x,x^2,x^3$ 下就是一列四个数。换成基 $1,\\,1+x,\\,(1+x)^2,\\,(1+x)^3$，换基矩阵的列是杨辉三角。' });
  Book.card({ id: 'b1-deriv', chapter: 'coords', name: '求导是一个矩阵', formula: 'D=\\begin{bmatrix}0&1&0&0\\\\0&0&2&0\\\\0&0&0&3\\\\0&0&0&0\\end{bmatrix},\\quad D^4=0', desc: '规则 $x^k\\mapsto kx^{k-1}$ 是线性变换：把系数往低一次挪一格、再乘原来的次数。它的矩阵只在对角线上方有 1、2、3；作用四次什么也不剩。' });
  Book.card({ id: 'b1-sim', chapter: 'coords', name: '相似矩阵', formula: 'B=P^{-1}AP', desc: '同一个变换，在基 $P$ 下的矩阵：先翻译成标准坐标，作用 $A$，再翻译回来。找对了基，$B$ 是对角矩阵——变换只沿两个方向各自伸缩。' });

  if (!document.getElementById('css-z2-coords')) {
    document.head.appendChild(el('style', { id: 'css-z2-coords', text: [
      '.z2c-eq { padding: 9px 14px 10px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14.5px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z2c-eq .katex { font-size: 1.02em; }',
      '.z2c-eq .z2c-note { display: inline-block; font: 500 12px/1.4 var(--sans); color: var(--muted); letter-spacing: .04em; margin: 0 10px; white-space: nowrap; }',
      '.z2c-q4 .quiz-opts { grid-template-columns: repeat(4, minmax(0, 1fr)); }',
      '.z2c-q4 .quiz-opt { justify-content: center; }',
    ].join('\n') }));
  }

  /* =========================================================
     二维小工具（长镜头文件里有一份同样的副本）
     ========================================================= */
  const I2 = () => [[1, 0], [0, 1]];
  const mv2 = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv2 = M => { const d = det2(M); if (Math.abs(d) < 1e-9) return null; return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
  const mul2 = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const col = (M, j) => [M[0][j], M[1][j]];
  const fromCols = (a, b) => [[a[0], b[0]], [a[1], b[1]]];
  const rot = LA.rot2;
  const vstr = (v, d = 2) => '(' + LA.fmt(v[0], d) + ', ' + LA.fmt(v[1], d) + ')';
  const snap = (v, step = 0.1, mag = 0.13) => {
    const r = Math.round(v);
    if (Math.abs(v - r) < mag) return r;
    const h = Math.round(v * 2) / 2;
    if (Math.abs(v - h) < mag * 0.6) return h;
    return Math.round(v / step) * step;
  };
  const tnum = (v, d = 2) => LA.fmt(v, d).replace('−', '-');
  /** 2×2 矩阵的 TeX：第一列绿、第二列朱；o: { d, plain, cell(i, j, s) → 包装后的字符串 } */
  function texM(M, o = {}) {
    const d = o.d != null ? o.d : 2, mac = o.plain ? ['', ''] : ['\\ci', '\\cj'];
    const rows = M.map((r, i) => r.map((v, j) => {
      const s = tnum(v, d);
      if (o.cell) return o.cell(i, j, s);
      return mac[j] ? mac[j] + '{' + s + '}' : s;
    }).join('&')).join('\\\\');
    return '\\left[\\begin{array}{cc}' + rows + '\\end{array}\\right]';
  }
  const texV = (v, mac, d = 2) => { const t = '\\begin{bmatrix}' + tnum(v[0], d) + '\\\\' + tnum(v[1], d) + '\\end{bmatrix}'; return mac ? mac + '{' + t + '}' : t; };
  const plane = o => Object.assign({ grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false, equal: true }, o);

  /**
   * 一组基 P（两列 b₁、b₂）的坐标网格：沿 b₁ 的线（c₂ = 常数）绿，沿 b₂ 的线（c₁ = 常数）朱；
   * o: { alpha, color（两族同色，例如特征基用蓝）, origin, width, lineAlpha, axes, maxR }
   */
  function basisGrid(p, P, o = {}) {
    const c = C(), g = p.ctx, al = (o.alpha != null ? o.alpha : 1) * p.ga;
    if (al <= 0.003) return;
    const O = o.origin || [0, 0], Pi = inv2(P), sing = !Pi || Math.abs(det2(P)) < 2e-3;
    const v = p.v, corners = [[v.xmin, v.ymin], [v.xmax, v.ymin], [v.xmin, v.ymax], [v.xmax, v.ymax]];
    let R = 8;
    if (!sing) R = Math.max(...corners.map(q => { const w = mv2(Pi, [q[0] - O[0], q[1] - O[1]]); return Math.max(Math.abs(w[0]), Math.abs(w[1])); }));
    R = Math.min(Math.ceil(R) + 1, o.maxR || 60);
    const T = (a, b) => [p.X(O[0] + P[0][0] * a + P[0][1] * b), p.Y(O[1] + P[1][0] * a + P[1][1] * b)];
    const c1 = o.color || c.green, c2 = o.color || c.accent, la = o.lineAlpha != null ? o.lineAlpha : 0.4;
    g.save(); g.setLineDash([]); g.lineCap = 'butt';
    if (!sing) {
      const fam = (along1, color) => {
        g.beginPath();
        for (let k = -R; k <= R; k++) {
          if (k === 0 && o.axes !== false) continue;
          const a = along1 ? T(-R, k) : T(k, -R), b = along1 ? T(R, k) : T(k, R);
          g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
        }
        g.strokeStyle = color; g.globalAlpha = al * la; g.lineWidth = o.width || 1.1; g.stroke();
      };
      fam(true, c1); fam(false, c2);
    }
    if (o.axes !== false) {
      let a = T(-R, 0), b = T(R, 0);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = c1; g.globalAlpha = al * 0.8; g.lineWidth = 1.6; g.stroke();
      a = T(0, -R); b = T(0, R);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = c2; g.globalAlpha = al * 0.8; g.lineWidth = 1.6; g.stroke();
    }
    g.restore();
  }
  /** 箭头尖外侧的 KaTeX 标签 */
  function tipLabel(p, key, tex, v, o = {}) {
    const O = o.from || [0, 0];
    const px = p.X(O[0] + v[0]), py = p.Y(O[1] + v[1]), dx = px - p.X(O[0]), dy = py - p.Y(O[1]), L = Math.hypot(dx, dy);
    const off = o.off || 16, ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 16, color: o.color, alpha: o.alpha, bg: o.bg });
  }
  /** 基向量 b₁、b₂（P 的两列） */
  function basisArrows(p, P, o = {}) {
    const c = C(), a = o.alpha != null ? o.alpha : 1, w = o.width || 3, k = o.key || 'b';
    if (a <= 0.003) return;
    const b1 = col(P, 0), b2 = col(P, 1), O = o.from || [0, 0];
    p.vec(O[0], O[1], b1[0], b1[1], { color: c.green, width: w, alpha: a, head: 12 });
    p.vec(O[0], O[1], b2[0], b2[1], { color: c.accent, width: w, alpha: a, head: 12 });
    if (o.labels !== false) {
      tipLabel(p, k + '1', o.n1 || '\\vec b_1', b1, { color: 'green', alpha: a, from: O });
      tipLabel(p, k + '2', o.n2 || '\\vec b_2', b2, { color: 'accent', alpha: a, from: O });
    }
  }
  /** c₁ 份 b₁（绿虚线）接 c₂ 份 b₂（朱虚线） */
  function decomp(p, P, cc, o = {}) {
    const c = C(), b1 = col(P, 0), mid = [cc[0] * b1[0], cc[0] * b1[1]], end = mv2(P, cc), a = o.alpha != null ? o.alpha : 0.95;
    p.seg(0, 0, mid[0], mid[1], { color: c.green, width: 2.2, dash: [7, 5], alpha: a });
    p.seg(mid[0], mid[1], end[0], end[1], { color: c.accent, width: 2.2, dash: [7, 5], alpha: a });
    if (Math.abs(cc[0]) > 0.04) p.dot(mid[0], mid[1], { color: c.green, r: 3, alpha: a });
  }
  /** 图框里、画布下方的一行公式 */
  function eqStrip(F) {
    const d = el('div', { class: 'z2c-eq' });
    F.el.insertBefore(d, F.controls);
    let last = null;
    d.set = html => { if (html !== last) { last = html; d.innerHTML = html; } };
    return d;
  }
  const toggleEl = (label, on, onChange) => {
    const cb = el('input', { type: 'checkbox' });
    cb.checked = !!on;
    cb.addEventListener('change', () => onChange(cb.checked));
    return el('label', { class: 'toggle' }, cb, el('span', { class: 'tg' }), el('span', { class: 'small', text: label }));
  };
  const more = (ctx, parent, paras) => {
    const tmp = el('div');
    U.paras(tmp, paras);
    const els = Array.from(tmp.children);
    if (!ctx.more(els)) els.forEach(e => parent.appendChild(e));
  };
  /** v 的方向离 ±d 不到 tol 度时，吸到 d 的方向上（保持长度与朝向） */
  function snapDir(v, dirs, tol = 4) {
    const L = Math.hypot(v[0], v[1]);
    if (L < 1e-6) return { v, k: -1 };
    for (let k = 0; k < dirs.length; k++) {
      const d = dirs[k], dot = (v[0] * d[0] + v[1] * d[1]) / L;
      if (Math.abs(dot) > Math.cos(tol * D2R)) { const s = Math.sign(dot) * L; return { v: [d[0] * s, d[1] * s], k }; }
    }
    return { v, k: -1 };
  }

  Book.chapter({
    id: "coords",
    title: "换一组基",
    subtitle: "基与坐标变换",
    blurb: "同一个向量，换一组基，就是另一列数。",
    question: "同一个位置，用\"东、北\"说是一列数，用\"沿街、过街\"说是另一列数。**换一组坐标轴，数要怎么换？什么样的坐标轴最省事？**",
    outro: "换基就是乘一个矩阵。下一章我们去找最省事的那组基：变换只把它们伸缩，不把它们转开。",
    scenes: [
      /* ================= 1 叙事：同一个点，两列数 ================= */
      {
        id: 'datum', kind: 'story', title: '同一个点，两列数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '楼下的一盏路灯：在手机地图上，它是一对经纬度；在城市的规划图上，它是另一对数；在测绘部门的档案里，也许还有第三对。',
            '路灯没有动，变的是**坐标系**：原点放在哪里，坐标轴朝哪个方向，单位多长。',
            '中国曾长期使用两套大地坐标系：1954 北京坐标系（沿用苏联的参考椭球），与 1980 西安坐标系（大地原点在陕西泾阳县永乐镇）。经国务院批准，自 **2008 年 7 月 1 日**起启用 **2000 国家大地坐标系**（CGCS2000），原点放在整个地球（连同海洋和大气）的质心。',
            '同一个点，在新旧坐标系里的坐标并不相同。全国的地图与测绘成果都要换算一遍，为此留了 8 到 10 年的过渡期。',
            '右图是一个示意：同一个{x|金色的点}，在甲、乙两个坐标系里各是一列数。拖动它，转动乙的坐标轴，看两列数怎样跟着变。',
            '一般的换算既有平移（原点挪了），也有旋转（轴转了），有时还有缩放。这一章抓住最核心的一件：**原点不动，只换坐标轴**——用线性代数的话说，**换一组基**。打开"原点重合"看看。',
            '换了基，坐标怎么换？什么样的基最省事？后一个问题会一路通向网页排名：序章里那个"乘了以后不变"的排名向量，正是某组最省事的基里的一支。',
          ]);

          let P = [1.7, 1.9], th = 25, same = false;
          const O2 = () => (same ? [0, 0] : [-1.5, -1.3]);
          const inB = () => { const o = O2(); return mv2(rot(-th * D2R), [P[0] - o[0], P[1] - o[1]]); };
          const F = W.figure(fig, { title: '同一个点，两套坐标（示意）', legend: [['ink', '坐标系甲'], ['green', '乙的第一根轴'], ['accent', '乙的第二根轴'], ['gold', '这个点']] });
          const p = new Plot(F.body, plane({
            xmin: -4.2, xmax: 4.4, ymin: -3.0, ymax: 3.4, height: 380,
            draw(p) {
              const c = C(), o = O2(), R = rot(th * D2R), e1 = col(R, 0), e2 = col(R, 1), q = inB();
              basisGrid(p, R, { origin: o, lineAlpha: 0.22, alpha: 1 });
              // 乙的两根轴（带箭头）
              p.arrow(o[0] - 6 * e1[0], o[1] - 6 * e1[1], o[0] + 3.6 * e1[0], o[1] + 3.6 * e1[1], { color: c.green, width: 2, head: 10 });
              p.arrow(o[0] - 6 * e2[0], o[1] - 6 * e2[1], o[0] + 3.2 * e2[0], o[1] + 3.2 * e2[1], { color: c.accent, width: 2, head: 10 });
              p.tex('xb', "\\ci{x'}", o[0] + 3.6 * e1[0], o[1] + 3.6 * e1[1], { dx: 6, dy: 14, size: 15 });
              p.tex('yb', "\\cj{y'}", o[0] + 3.2 * e2[0], o[1] + 3.2 * e2[1], { dx: 14, dy: 4, size: 15 });
              p.dot(o[0], o[1], { color: c.ink, r: 3.5 });
              if (!same) p.label("乙的原点", o[0], o[1], { dx: 8, dy: 14, size: 11.5, color: c.muted, bg: true });
              p.label('甲的原点', 0, 0, { dx: -8, dy: 14, size: 11.5, color: c.muted, bg: true, align: 'right' });
              // 投到两套坐标轴上
              p.seg(P[0], P[1], P[0], 0, { color: c.ink2, width: 1.2, dash: [4, 4], alpha: 0.75 });
              p.seg(P[0], P[1], 0, P[1], { color: c.ink2, width: 1.2, dash: [4, 4], alpha: 0.75 });
              const f1 = [o[0] + q[0] * e1[0], o[1] + q[0] * e1[1]], f2 = [o[0] + q[1] * e2[0], o[1] + q[1] * e2[1]];
              p.seg(P[0], P[1], f1[0], f1[1], { color: c.green, width: 1.4, dash: [4, 4], alpha: 0.85 });
              p.seg(P[0], P[1], f2[0], f2[1], { color: c.accent, width: 1.4, dash: [4, 4], alpha: 0.85 });
              p.dot(f1[0], f1[1], { color: c.green, r: 3 }); p.dot(f2[0], f2[1], { color: c.accent, r: 3 });
              p.dot(P[0], P[1], { color: c.gold, r: 6, halo: true });
              p.label('甲：' + vstr(P, 2), P[0], P[1], { dx: 14, dy: -22, size: 12.5, color: c.ink, bg: true, mono: true });
              p.label('乙：' + vstr(q, 2), P[0], P[1], { dx: 14, dy: -2, size: 12.5, color: c.gold, bg: true, mono: true });
            },
          }));
          p.handle({ get: () => P, set: (x, y) => { P = [U.clamp(snap(x), -3.6, 3.8), U.clamp(snap(y), -2.6, 3)]; upd(); }, color: 'gold', r: 8 });
          const sl = W.slider({ label: '乙的轴转过', min: -60, max: 60, step: 1, value: th, fmt: v => Math.round(v) + '°', onInput: v => { th = v; upd(); } });
          F.controls.append(sl, toggleEl('原点重合', same, v => { same = v; upd(); }));
          F.setCaption('灰色方格与黑色坐标轴是坐标系甲；绿、朱两根轴是坐标系乙。真实的新旧大地坐标系之间差得很小，这里把差别放大了很多倍。');
          const ro = W.readouts(fig);
          const rA = W.readout('在甲里的坐标', { parent: ro });
          const rB = W.readout('在乙里的坐标', { parent: ro, color: 'gold' });
          function upd() { rA.set(vstr(P)); rB.set(vstr(inB())); p.request(); }
          upd();
        },
      },

      /* ================= 2 讲解：坐标 = 组合的系数 ================= */
      {
        id: 'basis2', kind: 'lesson', title: '坐标是组合的系数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '城里有一片街道整体斜着：要说"沿街走 3 个路口、再横穿 2 条街"，换成东、北，就得算出一对带根号、带小数的数。晶体里的原子排成斜的格子，也是一样。**能不能直接拿"沿街"与"过街"两个方向当坐标轴？**',
          });
          U.paras(text, [
            '可以。卷一第二章说过：平面上任意两个不共线的向量 $\\ci{\\vec b_1}$、$\\cj{\\vec b_2}$ 都是一组**基**——每个向量都能用**唯一**的一种方式写成它们的组合。',
          ]);
          W.keybox(text, {
            title: '坐标',
            tex: '\\cx{\\vec x}=c_1\\ci{\\vec b_1}+c_2\\cj{\\vec b_2}\\quad\\Longleftrightarrow\\quad[\\cx{\\vec x}]_B=\\begin{bmatrix}c_1\\\\c_2\\end{bmatrix}',
            note: '组合的两个系数，就是 $\\vec x$ 在基 $B=\\{\\vec b_1,\\vec b_2\\}$ 下的**坐标**。',
          });
          U.paras(text, [
            '我们平常写的 $(x,y)$，是 $\\vec x$ 在**标准基** $\\hat\\imath,\\hat\\jmath$ 下的坐标——它只是无数组基中的一组。',
            '右图拖动{i|绿色} $\\vec b_1$、{j|朱色} $\\vec b_2$ 的箭头尖，斜网格跟着变；{x|金色}的 $\\vec x$ 一动不动，它的新坐标却在变。新坐标就是在斜网格上数格子：先沿 $\\vec b_1$ 走 $c_1$ 步，再沿 $\\vec b_2$ 走 $c_2$ 步。',
            '把 $\\vec b_1$、$\\vec b_2$ 拖到同一条直线上试试：它们不再是一组基，大多数向量凑不出来，坐标也就无从谈起。',
          ]);
          W.quiz(text, {
            q: '$\\ci{\\vec b_1}=(1,1)$，$\\cj{\\vec b_2}=(-1,1)$。$\\cx{\\vec x}=(2,0)$ 在这组基下的坐标是？',
            options: ['$(1,\\,-1)$', '$(2,\\,0)$', '$(1,\\,1)$', '$(-1,\\,1)$'],
            answer: 0, cols: 2, retry: true,
            hint: '要 $c_1(1,1)+c_2(-1,1)=(2,0)$：看第二个分量，$c_1+c_2=0$。',
            explain: '$1\\cdot(1,1)+(-1)\\cdot(-1,1)=(2,0)$。同一个向量，在标准基下是 $(2,0)$，在这组基下是 $(1,-1)$。',
            onResult: ok => { if (ok) ctx.award('b1-coord'); },
          });

          let B = [[1, -0.5], [0.5, 1]], x = [2, 2], tw = null, awarded = false;
          const F = W.figure(fig, { title: '一支箭头，换一组基', legend: [['green', '$\\vec b_1$'], ['accent', '$\\vec b_2$'], ['gold', '$\\vec x$']] });
          const p = new Plot(F.body, plane({
            xmin: -3.2, xmax: 4.4, ymin: -1.7, ymax: 3.5, height: 400,
            draw(p) {
              const c = C(), ok = Math.abs(det2(B)) > 0.06;
              basisGrid(p, B, { alpha: ok ? 1 : 0.35 });
              if (ok) {
                const cc = mv2(inv2(B), x);
                decomp(p, B, cc);
                p.label('新坐标 ' + vstr(cc, 2), x[0], x[1], { dx: 14, dy: 18, size: 12.5, color: c.gold, bg: true, mono: true });
              } else {
                p.label('b₁、b₂ 共线：不是一组基', 0, 0, { dx: 14, dy: 26, size: 13, color: c.accent, bg: true });
              }
              LA.arrow(p, x, { color: c.gold, width: 3.2 });
              basisArrows(p, B);
              tipLabel(p, 'lx', '\\cx{\\vec x}', x, { off: 18 });
              p.dot(0, 0, { color: c.ink, r: 3.2 });
            },
          }));
          const lim = (v, a = 3) => U.clamp(snap(v), -a, a);
          const end = () => { if (!awarded) { awarded = true; ctx.award('b1-coord'); } };
          p.handle({ get: () => col(B, 0), set: (px, py) => { stop(); B = fromCols([lim(px), lim(py)], col(B, 1)); upd(); }, color: 'green', onEnd: end });
          p.handle({ get: () => col(B, 1), set: (px, py) => { stop(); B = fromCols(col(B, 0), [lim(px), lim(py)]); upd(); }, color: 'accent', onEnd: end });
          p.handle({ get: () => x, set: (px, py) => { x = [U.clamp(snap(px), -2.8, 4), U.clamp(snap(py), -1.4, 3.2)]; upd(); }, color: 'gold', r: 8 });
          const goTo = T => { stop(); const A0 = B; tw = U.tween(650, e => { B = LA.lerpM(A0, T, e); upd(); }, () => { tw = null; }); };
          const c30 = Math.cos(30 * D2R), s30 = Math.sin(30 * D2R);
          F.controls.append(el('div', { class: 'btn-row' },
            W.btn('标准基 $\\hat\\imath,\\hat\\jmath$', () => goTo(I2()), { small: true, kind: 'quiet', icon: 'undo' }),
            W.btn('斜街：转 30°', () => goTo([[c30, -s30], [s30, c30]]), { small: true }),
            W.btn('晶格：夹角 60°', () => goTo([[1, 0.5], [0, c30]]), { small: true })));
          F.setCaption('暗淡的方格是标准基的网格；绿、朱两族斜线是新基的网格。{x|金色}箭头始终不动。');
          const ro = W.readouts(fig);
          const rX = W.readout('$\\vec x$ 的标准坐标', { parent: ro });
          const rC = W.readout('$\\vec x$ 的新坐标 $(c_1,c_2)$', { parent: ro, color: 'gold' });
          const rB = W.readout('$\\vec b_1$ ； $\\vec b_2$', { parent: ro });
          function stop() { if (tw) { tw.stop(); tw = null; } }
          function upd() {
            rX.set(vstr(x));
            rC.set(Math.abs(det2(B)) > 0.06 ? vstr(mv2(inv2(B), x)) : '—');
            rB.set(vstr(col(B, 0)) + ' ； ' + vstr(col(B, 1)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：换基矩阵 ================= */
      {
        id: 'change', kind: 'lesson', title: '换基矩阵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '上一幕的新坐标是"看图数格子"数出来的。可要把一整张地图、一整幅图像的几百万个点换到新基下，就得有个**公式**。',
          });
          U.paras(text, ['把新基的两支向量当作两列，排成一个矩阵——**换基矩阵**：']);
          W.keybox(text, {
            title: '换基矩阵',
            tex: 'P=\\begin{bmatrix}\\ci{\\vec b_1}&\\cj{\\vec b_2}\\end{bmatrix}',
            note: '第一列是 $\\vec b_1$（用标准坐标写），第二列是 $\\vec b_2$。',
          });
          U.paras(text, ['卷一第三章：矩阵乘向量，就是用向量的分量去组合矩阵的列。所以 $c_1\\vec b_1+c_2\\vec b_2$ 正是 $P\\vec c$：']);
          W.keybox(text, {
            title: '换基',
            tex: '\\cx{\\vec x}=P\\vec c\\qquad\\Longleftrightarrow\\qquad\\vec c=P^{-1}\\cx{\\vec x}',
            note: '新坐标 → 标准坐标：乘 $P$。标准坐标 → 新坐标：乘 $P^{-1}$。$\\vec b_1,\\vec b_2$ 是一组基（不共线），正好保证 $P$ 可逆。',
          });
          U.paras(text, [
            '例：$\\vec b_1=(2,1)$，$\\vec b_2=(1,1)$，$P=\\begin{bmatrix}2&1\\\\1&1\\end{bmatrix}$，$P^{-1}=\\begin{bmatrix}1&-1\\\\-1&2\\end{bmatrix}$。$\\cx{\\vec x}=(3,2)$ 的新坐标是 $P^{-1}\\vec x=(1,1)$：一份 $\\vec b_1$ 加一份 $\\vec b_2$，正好是 $(3,2)$。',
            '右图按"换网格"：方格纸一点点变成斜网格，{x|金色}箭头始终不动，读数从 $(3,2)$ 连续地变到 $(1,1)$。换完以后，可以拖 $\\vec b_1$、$\\vec b_2$ 改 $P$。',
          ]);
          W.callout(text, {
            kind: 'note', title: '最容易弄反的地方',
            text: '$P$ 的列是新基，所以**乘 $P$ 是把新坐标翻译回标准坐标**；从标准坐标求新坐标，要乘 $P^{-1}$。拿不准时，用 $\\vec c=(1,0)$ 试一试：$P\\vec c$ 应该正好是 $\\vec b_1$。',
          });
          W.quiz(text, {
            q: '$\\ci{\\vec b_1}=(1,0)$，$\\cj{\\vec b_2}=(1,2)$。一个向量在这组基下的坐标是 $(2,1)$，它的标准坐标是？',
            options: ['$(3,\\,2)$', '$(2,\\,1)$', '$(1.5,\\,0.5)$', '$(4,\\,1)$'],
            answer: 0, cols: 2, retry: true,
            hint: '新坐标翻译成标准坐标，乘 $P$：$2\\vec b_1+1\\cdot\\vec b_2$。',
            explain: '$P\\vec c=2(1,0)+1\\cdot(1,2)=(3,2)$。选 $(1.5,0.5)$ 是乘了 $P^{-1}$——方向弄反了。',
            onResult: ok => { if (ok) ctx.award('b1-change'); },
          });

          let P = [[2, 1], [1, 1]], x = [3, 2], t = 0, anim = null;
          const Bt = () => LA.lerpM(I2(), P, U.sine(t));
          const F = W.figure(fig, { title: '方格纸换成斜网格，箭头不动', legend: [['green', '$\\vec b_1$'], ['accent', '$\\vec b_2$'], ['gold', '$\\vec x$ 与它的坐标']] });
          const p = new Plot(F.body, plane({
            xmin: -2.6, xmax: 4.6, ymin: -1.6, ymax: 3.4, height: 360,
            draw(p) {
              const c = C(), Bm = Bt(), ok = Math.abs(det2(Bm)) > 0.03;
              basisGrid(p, Bm, { alpha: 0.35 + 0.65 * U.smooth(t * 4) });
              if (ok) decomp(p, Bm, mv2(inv2(Bm), x));
              LA.arrow(p, x, { color: c.gold, width: 3.2 });
              basisArrows(p, Bm, { n1: t > 0.02 ? '\\vec b_1' : '\\hat\\imath', n2: t > 0.02 ? '\\vec b_2' : '\\hat\\jmath' });
              tipLabel(p, 'lx', '\\cx{\\vec x}', x, { off: 18 });
              p.texPx('P', 'P=' + texM(P), p.W - 14, 14, { ax: 1, ay: 0, size: 16, bg: true, alpha: 0.4 + 0.6 * t });
            },
          }));
          const lim = v => U.clamp(snap(v), -3, 3.5);
          p.handle({ get: () => col(P, 0), set: (px, py) => { P = fromCols([lim(px), lim(py)], col(P, 1)); upd(); }, color: 'green', hidden: () => t < 0.995 });
          p.handle({ get: () => col(P, 1), set: (px, py) => { P = fromCols(col(P, 0), [lim(px), lim(py)]); upd(); }, color: 'accent', hidden: () => t < 0.995 });
          p.handle({ get: () => x, set: (px, py) => { x = [U.clamp(snap(px), -2.2, 4.2), U.clamp(snap(py), -1.3, 3.1)]; upd(); }, color: 'gold', r: 8 });
          const eq = eqStrip(F);
          const sl = W.slider({ label: '换网格', min: 0, max: 1, step: 0.01, value: t, fmt: v => Math.round(v * 100) + '%', onInput: v => { stop(); t = v; upd(); } });
          const play = W.playBtn(on => {
            if (!on) { stop(); return; }
            const from = t >= 0.999 ? 0 : t;
            t = from;
            anim = U.tween(2200 * (1 - from) + 200, e => { t = from + (1 - from) * e; sl.value = t; upd(); }, () => { anim = null; play.playing = false; }, x => x);
          }, { small: true, label: '换网格' });
          F.controls.append(sl, play);
          const ro = W.readouts(fig);
          const rC = W.readout('$\\vec x$ 在当前网格里的坐标', { parent: ro, color: 'gold' });
          const rP = W.readout('$\\det P$', { parent: ro });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          function upd() {
            const Bm = Bt(), Bi = inv2(Bm), Pi = inv2(P);
            rC.set(Bi && Math.abs(det2(Bm)) > 0.03 ? vstr(mv2(Bi, x)) : '—');
            rP.set(LA.fmt(det2(P), 2) + (Math.abs(det2(P)) < 0.03 ? '（不可逆）' : ''));
            if (Pi && Math.abs(det2(P)) > 0.03) {
              const cc = mv2(Pi, x);
              eq.set(U.tex('\\cx{\\vec x}=P\\vec c:\\ ' + texV(x, '\\cx') + '=' + texM(P) + texV(cc, '\\cx')) + '<span class="z2c-note">反过来</span>' +
                U.tex('\\vec c=P^{-1}\\cx{\\vec x}:\\ ' + texV(cc, '\\cx') + '=' + texM(Pi, { plain: true }) + texV(x, '\\cx')));
            } else eq.set('<span class="z2c-note">两列共线：P 不可逆，这不是一组基</span>');
            p.request();
          }
          upd();
          U.timeout(() => { if (t === 0 && !anim) play.click(); }, 1800);
        },
      },

      /* ================= 5 讲解：多项式的坐标（增补） ================= */
      {
        id: 'polycoords', kind: 'lesson', title: '多项式的坐标',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '坐标、换基，到这里都是箭头的事。可有些东西不是箭头，也能相加、伸缩：次数不超过 3 的多项式 $a_0+a_1x+a_2x^2+a_3x^3$ 由四个数决定，两个相加就是系数相加，乘一个数就是每个系数都乘它。**它们也有坐标吗？换一组基、做一个变换，也能写成矩阵吗？**',
          });
          U.paras(text, [
            '把次数不超过 3 的多项式（包括常数和 0）放在一起，记作 $\\mathcal P_3$。加法、数乘都逐个系数地做——和 $\\mathbb R^4$ 里逐个分量地做一模一样。',
          ]);
          W.keybox(text, {
            title: '多项式的坐标',
            tex: 'p(x)=a_0\\cdot1+a_1\\,x+a_2\\,x^2+a_3\\,x^3\\quad\\Longleftrightarrow\\quad[p]=\\begin{bmatrix}\\cx{a_0}\\\\\\cx{a_1}\\\\\\cx{a_2}\\\\\\cx{a_3}\\end{bmatrix}',
            note: '$1,x,x^2,x^3$ 是 $\\mathcal P_3$ 的一组基（**标准基**）：每个 $p$ 都是它们的组合，而且写法唯一——两种写法相减，得到一个处处为 0 的多项式；不是 0 的多项式（次数不超过 3）最多有 3 个根，所以它的系数全是 0。',
          });
          U.paras(text, [
            '于是一个多项式 ↔ 一列四个数。右图上方是曲线 $y=p(x)$，下方四根{x|金色}的条是它的坐标；拖动条的顶端，曲线跟着变。',
            '**换一组基。** 按 $x+1$ 的幂展开，取 $B=\\{1,\\ 1+x,\\ (1+x)^2,\\ (1+x)^3\\}$。和第三幕一样，换基矩阵 $P$ 的列是新基的（标准）坐标——把 $(1+x)^k$ 展开，第 $k$ 列正是杨辉三角的一行：',
            '$$P=\\begin{bmatrix}1&1&1&1\\\\0&1&2&3\\\\0&0&1&3\\\\0&0&0&1\\end{bmatrix},\\qquad P^{-1}=\\begin{bmatrix}1&-1&1&-1\\\\0&1&-2&3\\\\0&0&1&-3\\\\0&0&0&1\\end{bmatrix}$$',
            '$P^{-1}$ 也能直接写出：把 $x=(1+x)-1$ 代进 $x^k$ 展开，得到正负相间的杨辉三角。（可以验算 $PP^{-1}=I$。）',
          ]);
          W.steps(text, [
            '**例**　$p(x)=1+2x+x^3$，$[p]=(1,2,0,1)$。新坐标 $[p]_B=P^{-1}[p]=(1-2+0-1,\\ \\ 2-0+3,\\ \\ 0-3,\\ \\ 1)=(-2,\\,5,\\,-3,\\,1)$。',
            '验算：$-2+5(1+x)-3(1+x)^2+(1+x)^3=(-2+5-3+1)+(5-6+3)x+(-3+3)x^2+x^3=1+2x+x^3$ ✓',
            '第一个新坐标 $b_0=-2=p(-1)$：在 $x=-1$ 处，含 $(1+x)$ 的项全是 0，只剩 $b_0$。打开右图的"换基"开关，下方会并排出现两列坐标。',
          ], { onDone: () => ctx.award('b1-poly') });
          U.paras(text, [
            '**再看一个变换。** 规定 $D$ 把 $x^k$ 变成 $kx^{k-1}$（把 1 变成 0），对一般的多项式逐项这样做：',
            '$$D(a_0+a_1x+a_2x^2+a_3x^3)=a_1+2a_2\\,x+3a_3\\,x^2$$',
            '读过《瞬息》的读者会认出这是**求导**。这里不需要极限，只把它当作一条挪系数的规则：每个系数往低一次挪一格，再乘上原来的次数。',
          ]);
          W.keybox(text, {
            title: '定理：D 是线性变换',
            tex: 'D(p+q)=Dp+Dq,\\qquad D(c\\,p)=c\\,Dp',
            note: '证明：$Dp$ 的系数 $(a_1,\\,2a_2,\\,3a_3,\\,0)$ 都是 $p$ 的系数的倍数，没有常数项——两个多项式相加时它们跟着相加，乘 $c$ 时跟着乘 $c$。',
          });
          U.paras(text, [
            '线性变换就有矩阵。卷一第三章：矩阵的第 $j$ 列，是第 $j$ 个基向量的像的坐标。$D1=0$，$Dx=1$，$Dx^2=2x$，$Dx^3=3x^2$，四个像的坐标排成四列：',
          ]);
          W.keybox(text, {
            title: '求导矩阵',
            tex: '[Dp]=D\\,[p],\\qquad D=\\begin{bmatrix}0&1&0&0\\\\0&0&2&0\\\\0&0&0&3\\\\0&0&0&0\\end{bmatrix}',
            note: '主对角线上方一条 1、2、3，其余全是 0。',
          });
          U.paras(text, [
            '右图按"求导 $D$"：四根条一起往左挪一格，再分别乘 1、2、3，最左边那根掉出去；曲线与下方的 $D[p]$ 同步变化。',
            '$D$ 每作用一次，次数至少降 1，所以三次多项式求导四次，什么也不剩：$D^4=0$，而 $D^3\\ne0$（$D^3x^3=6$）。一个不是零的矩阵，乘几次却成了零矩阵——卷一里没见过这样的。',
          ]);
          W.quiz(text, {
            q: '$p(x)=4-x+2x^2+x^3$，$[p]=(4,-1,2,1)$。$D[p]$ 是？',
            options: ['$(-1,\\,4,\\,3,\\,0)$', '$(-1,\\,2,\\,1,\\,0)$', '$(0,\\,4,\\,-1,\\,2)$', '$(4,\\,-2,\\,6,\\,4)$'],
            answer: 0, cols: 2,
            explain: '左挪一格得 $(-1,2,1,0)$，再按原来的次数乘 1、2、3：$(-1,4,3,0)$，即 $Dp=-1+4x+3x^2$。',
            wrongExplain: '挪一格之后还要乘原来的次数：$(-1\\cdot1,\\ 2\\cdot2,\\ 1\\cdot3,\\ 0)=(-1,4,3,0)$。',
          });
          U.paras(text, [
            '打开"换基"再求导看看：$D(1+x)^2=D(1+2x+x^2)=2+2x=2(1+x)$，$D(1+x)^3=3+6x+3x^2=3(1+x)^2$。在新基下，$D$ 仍是"挪一格、乘 $k$"，矩阵和标准基下**一模一样**——用下一节的话说，$P^{-1}DP=D$。',
          ]);
          W.callout(text, {
            kind: 'deep', title: '预告：一个对不了角的矩阵',
            text: [
              '$D$ 有没有"方向不变"的多项式？若 $Dp=\\lambda p$、$\\lambda\\ne0$，比较最高次项：左边的次数比 $p$ 低，右边和 $p$ 一样高，只能 $p=0$。所以 $D$ 只有一个特征值 $0$，方向不变的只有常数（$D1=0$）——四维空间里**只有一条**特征方向。',
              '第四章会看到：这样的矩阵怎么换基也变不成对角矩阵，那里的若尔当形会回到这个 $D$。',
            ],
          });

          const PB = [[1, 1, 1, 1], [0, 1, 2, 3], [0, 0, 1, 3], [0, 0, 0, 1]];
          const PBi = [[1, -1, 1, -1], [0, 1, -2, 3], [0, 0, 1, -3], [0, 0, 0, 1]];
          const DM = [[0, 1, 0, 0], [0, 0, 2, 0], [0, 0, 0, 3], [0, 0, 0, 0]];
          const ev = (q, x) => q[0] + x * (q[1] + x * (q[2] + x * q[3]));
          const Dof = q => [q[1], 2 * q[2], 3 * q[3], 0];
          const zero = q => q.every(v => Math.abs(v) < 1e-9);
          /** 多项式的 TeX；base 是 'x' 或 '(1+x)' */
          const polyTex = (q, base = 'x') => {
            const ts = [];
            q.forEach((v, k) => {
              if (Math.abs(v) < 1e-9) return;
              const mon = k === 0 ? '' : k === 1 ? base : base + '^{' + k + '}';
              const cf = k > 0 && Math.abs(Math.abs(v) - 1) < 1e-9 ? '' : LA.texNum(Math.abs(v));
              ts.push((v < 0 ? '-' : ts.length ? '+' : '') + cf + mon);
            });
            return ts.length ? ts.join('') : '0';
          };
          let a = [1, 2, 0, 1], orig = a.slice(), prev = null, nD = 0, showB = false, busy = false, tA = 0, from = null, tw = null;
          let R = 3, toldZero = false, gotD = false;
          const coefNow = () => (busy ? from.map((v, j) => v + (Dof(from)[j] - v) * tA) : a);
          const F = W.figure(fig, { title: '一个多项式，四个坐标', legend: [['gold', '$p(x)$ 与坐标 $[p]$'], ['ink', '上一步 · 新基下的坐标']] });
          const pc = new Plot(F.body, {
            xmin: -2.6, xmax: 1.6, ymin: -4, ymax: 6, height: 220, grid: true, axes: true, ticks: true, xstep: 1, xlabel: '', ylabel: '', minor: false,
            draw(pc) {
              const c = C(), q = coefNow();
              if (showB) pc.seg(-1, pc.v.ymin - 1, -1, pc.v.ymax + 1, { color: c.ink2, width: 1.2, dash: [5, 5], alpha: 0.75 });
              const ghost = busy ? from : prev;
              if (ghost) pc.fn(x => ev(ghost, x), { color: c.ink2, width: 1.4, dash: [6, 5], alpha: 0.65 });
              pc.fn(x => ev(q, x), { color: c.gold, width: 2.6 });
              if (showB && !busy) {
                const y0 = ev(q, -1);
                pc.dot(-1, y0, { color: c.ink, r: 4.5 });
                pc.label('p(−1) = b₀ = ' + LA.frac(y0), -1, y0, { dx: 10, dy: y0 > (pc.v.ymin + pc.v.ymax) / 2 ? 16 : -16, size: 12, color: c.ink, bg: true });
              }
              pc.texPx('px', 'p(x)=' + polyTex(busy ? from : a), 12, 10, { ax: 0, ay: 0, size: 15, bg: true });
            },
          });
          const SH = () => (showB ? 0.19 : 0), BW = () => (showB ? 0.3 : 0.44);
          const pb = new Plot(F.body, {
            xmin: -0.65, xmax: 3.65, ymin: -1.85 * R, ymax: 1.4 * R, height: 170, grid: false, axes: false,
            draw(pb) {
              const c = C(), sh = SH(), w = BW();
              pb.seg(-0.62, 0, 3.62, 0, { color: c.ink2, width: 1.2, alpha: 0.7, glow: false });
              const bar = (x, h, o) => {
                const al = o.alpha != null ? o.alpha : 1;
                if (Math.abs(h) < 1e-9) { pb.seg(x - w / 2, 0, x + w / 2, 0, { color: o.color, width: 2.4, alpha: al, glow: false }); return; }
                pb.rect(x - w / 2, Math.min(0, h), w, Math.abs(h), { fill: o.fill, fillAlpha: al, color: o.color, width: 1.2, alpha: al, glow: false });
              };
              const val = (x, h, col) => pb.label(LA.frac(h), x, h, { dy: h >= 0 ? -19 : 19, size: 11, mono: true, color: col, align: 'center', bg: true });
              const gold = { fill: Theme.a('gold', 0.7), color: c.gold };
              if (busy) {
                // 第 k 根条（k ≥ 1）挪到第 k−1 格，高度乘 k；第 0 根掉出去
                for (let k = 0; k < 4; k++) {
                  const x = k - tA - sh, h = from[k] * (k === 0 ? 1 : 1 + (k - 1) * tA), al = k === 0 ? 1 - tA : 1;
                  if (al > 0.01) bar(x, h, Object.assign({ alpha: al }, gold));
                }
              } else {
                for (let k = 0; k < 4; k++) { bar(k - sh, a[k], gold); val(k - sh, a[k], c.gold); }
                if (showB) {
                  const b = LA.mv(PBi, a);
                  for (let k = 0; k < 4; k++) { bar(k + sh, b[k], { fill: Theme.a('ink2', 0.2), color: c.ink2 }); val(k + sh, b[k], c.ink2); }
                }
              }
              const mon = k => (k === 0 ? '1' : k === 1 ? 'x' : 'x^{' + k + '}');
              for (let k = 0; k < 4; k++) {
                pb.texPx('sx' + k, mon(k), pb.X(k - sh), pb.H - 20, { size: 13, color: 'gold' });
                if (showB) pb.texPx('sb' + k, k === 0 ? '1' : k === 1 ? '1{+}x' : '(1{+}x)^{' + k + '}', pb.X(k + sh), pb.H - 7, { size: 11.5, color: 'ink2' });
              }
            },
          });
          for (let k = 0; k < 4; k++) {
            pb.handle({
              get: () => [k - SH(), a[k]], color: 'gold', r: 6.5, hidden: () => busy,
              set: (x, y) => { a[k] = U.clamp(Math.round(y * 2) / 2, -R, R); orig = a.slice(); prev = null; nD = 0; upd(); },
              onEnd: () => { setR(barR(a)); fitY(); upd(); },
            });
          }
          const eq = eqStrip(F);
          const bD = W.btn('求导 $D$', () => {
            if (busy) return;
            if (zero(a)) { ctx.toast('已经是 0 了：D⁴ = 0'); return; }
            from = a.slice(); busy = true; tA = 0;
            const to = Dof(from), R1 = barR(to);
            if (R1 > R) setR(R1);
            tw = U.tween(900, e => { tA = e; pc.request(); pb.request(); }, () => {
              busy = false; tw = null; prev = from; a = to; nD++;
              setR(Math.max(barR(a), 3)); fitY(); upd();
              if (!gotD) { gotD = true; ctx.award('b1-deriv'); }
              if (zero(a) && !toldZero) {
                toldZero = true;
                more(ctx, text, [
                  '求导 ' + nD + ' 次，什么也不剩：$D^{' + nD + '}[p]=\\vec 0$。不管从哪个 $p$ 出发，最多四次就到 0——$D^4$ 是零矩阵。',
                  '按"还原"回到开始的多项式；拖动条重新出一个，再一次次求导看看。',
                ]);
              }
            }, U.sine);
          }, { small: true, icon: 'step' });
          const bR = W.btn('还原', () => { if (busy) return; a = orig.slice(); prev = null; nD = 0; setR(Math.max(barR(a), 3)); fitY(); upd(); }, { small: true, kind: 'quiet', icon: 'undo' });
          F.controls.append(bD, bR, toggleEl('换基 (1+x)ᵏ', showB, v => { showB = v; if (v) ctx.award('b1-poly'); setR(Math.max(barR(a), 3)); upd(); }));
          F.setCaption('拖动金色条的顶端改系数（每格 0.5）。虚线是上一步的多项式。');
          const ro = W.readouts(fig);
          const rN = W.readout('已经求导', { parent: ro });
          const rA = W.readout('标准坐标 $[p]$', { parent: ro, color: 'gold' });
          const rB = W.readout('新坐标 $[p]_B$', { parent: ro });
          function barR(q) { const m = Math.max(...q.map(Math.abs), ...(showB ? LA.mv(PBi, q).map(Math.abs) : [0])); return Math.max(3, Math.ceil(m)); }
          function setR(r) { if (r === R) return; R = r; pb.setView(-0.65, 3.65, -1.85 * R, 1.4 * R); }
          function fitY() {
            let lo = 0, hi = 0;
            for (let i = 0; i <= 80; i++) { const x = -2.6 + 4.2 * i / 80, y = ev(a, x); lo = Math.min(lo, y); hi = Math.max(hi, y); }
            const pad = Math.max(1, (hi - lo) * 0.12);
            lo = Math.max(-40, lo - pad); hi = Math.min(40, hi + pad);
            if (hi - lo < 6) { const m = (hi + lo) / 2; lo = m - 3; hi = m + 3; }
            pc.setView(-2.6, 1.6, lo, hi + (hi - lo) * 0.12);
          }
          const vtex = (v, mac) => LA.texVec(v, mac);
          function upd() {
            const b = LA.mv(PBi, a);
            rN.set(nD + ' 次');
            rA.set('(' + a.map(v => LA.frac(v)).join(', ') + ')');
            rB.set(showB ? '(' + b.map(v => LA.frac(v)).join(', ') + ')' : '—');
            if (showB) eq.set(U.tex('[p]_B=P^{-1}[p]:\\ ' + vtex(b, '\\cx') + '=' + LA.texMat(PBi) + vtex(a, '\\cx')));
            else eq.set(U.tex('D\\,[p]:\\ ' + LA.texMat(DM) + vtex(a, '\\cx') + '=' + vtex(Dof(a), '\\cb')) + '<span class="z2c-note">即</span>' + U.tex('Dp=\\cb{' + polyTex(Dof(a)) + '}'));
            pc.request(); pb.request();
          }
          fitY(); upd();
        },
      },

      /* ================= 5 讲解：同一个变换，换一副面孔 ================= */
      {
        id: 'similar', kind: 'lesson', title: '同一个变换，换一副面孔',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '一个变换 $A$ 在标准基下的矩阵，四个数往往都不是 0：作用一次，$\\vec x$ 的两个坐标就搅在了一起。可换一组基去看，它也许只是"沿两个方向各自伸缩"——简单得多。**同一个变换，在新基下的矩阵是什么？**',
          });
          U.paras(text, ['设 $\\vec x$ 在新基下的坐标是 $\\vec c$。要求 $A\\vec x$ 的新坐标，分三步：']);
          W.callout(text, {
            kind: 'key', title: '翻译 · 作用 · 翻译回来',
            text: ['① 乘 $P$：新坐标翻译成标准坐标，$P\\vec c$；', '② 在标准坐标里作用 $A$：$AP\\vec c$；', '③ 乘 $P^{-1}$：翻译回新坐标，$P^{-1}AP\\vec c$。'],
          });
          W.keybox(text, {
            title: '同一个变换，不同的坐标',
            tex: 'B=P^{-1}AP',
            note: '$A$ 是变换在标准基下的矩阵，$B$ 是它在基 $P$ 下的矩阵。这样的两个矩阵叫作**相似**。',
          });
          U.paras(text, [
            '右图拖动 {i|$\\vec b_1$}、{j|$\\vec b_2$} 换一组基，左上角实时显示 $B$；按"作用一次"，看 $A$ 怎样搬动这组基。试着让 $B$ 的两个{t|非对角元}都变成 0。',
            '做到的时候，$\\vec b_1$、$\\vec b_2$ 落在两条特别的方向上，网格亮成{k|蓝色}：$A$ 把它们**只伸缩、不转动**。在这组基下 $B=\\begin{bmatrix}\\lambda_1&0\\\\0&\\lambda_2\\end{bmatrix}$——两个坐标各乘各的，不再搅在一起。',
            '这两条方向叫作 $A$ 的**特征方向**，倍数 $\\lambda_1$、$\\lambda_2$ 叫作**特征值**。不靠拖、直接把它们算出来，是第二、三章的事。',
          ]);
          W.callout(text, {
            kind: 'world', title: '回到网页排名',
            text: '切到"两个网站的访问流"（示意）：每列和为 1，和投票矩阵一样。在它的特征基下 $B=\\begin{bmatrix}1&0\\\\0&0.4\\end{bmatrix}$：沿第一条方向**乘了不变**——那就是长期的访问比例，也就是排名；另一个坐标每乘一次缩成 0.4 倍，乘几次就没了。所以一遍遍重算，最后停在排名上（第四章）。',
          });

          const MATS = {
            A: { M: [[2, 1], [0.5, 1.5]], name: 'A', best: [[1.2, 0.8], [0.6, -0.8]],
              cap: '$A=\\begin{bmatrix}2&1\\\\0.5&1.5\\end{bmatrix}$（示意）。拖动箭头尖换基；靠近特别的方向时会吸过去。' },
            W: { M: [[0.6, 0.2], [0.4, 0.8]], name: 'M', best: [[1, 1], [2, -1]],
              cap: '两个网站的访问流（示意）：在网站 1 的人，下一次点击 60% 仍在网站 1、40% 去网站 2；在网站 2 的人，20% 去网站 1、80% 留下。长期比例是 $\\tfrac13:\\tfrac23$。' },
          };
          let which = 'A', P = I2(), t = 0, busy = false, showEig = false, found = false, tw = null;
          const cur = () => MATS[which];
          const E = () => LA.eig2(cur().M);
          const Bof = () => { const Pi = inv2(P); return Pi && Math.abs(det2(P)) > 0.03 ? mul2(Pi, mul2(cur().M, P)) : null; };
          const isDiag = B => B && Math.abs(B[0][1]) < 1e-6 && Math.abs(B[1][0]) < 1e-6;
          const F = W.figure(fig, { title: '同一个变换，换一组基去看', legend: [['green', '$\\vec b_1$'], ['accent', '$\\vec b_2$'], ['blue', '特征方向']] });
          const p = new Plot(F.body, plane({
            xmin: -3.0, xmax: 4.2, ymin: -2.3, ymax: 3.2, height: 390,
            draw(p) {
              const c = C(), Mm = cur().M, Mt = LA.lerpM(I2(), Mm, U.sine(t)), B = Bof(), diag = isDiag(B), e = E();
              if (showEig || diag) [e.v1, e.v2].forEach(v => p.seg(-9 * v[0], -9 * v[1], 9 * v[0], 9 * v[1], { color: c.blue, width: 1.4, dash: [6, 5], alpha: 0.7 }));
              const G = mul2(Mt, P);
              basisGrid(p, G, diag ? { color: c.blue, lineAlpha: 0.45 } : {});
              if (t > 0.01) basisArrows(p, P, { alpha: 0.3 * U.smooth(t * 3), labels: false, width: 2 });
              basisArrows(p, G, { n1: t > 0.5 ? (diag ? '\\lambda_1\\vec b_1' : 'A\\vec b_1') : '\\vec b_1', n2: t > 0.5 ? (diag ? '\\lambda_2\\vec b_2' : 'A\\vec b_2') : '\\vec b_2' });
              p.dot(0, 0, { color: c.ink, r: 3.2 });
              if (B) {
                const tex = 'B=P^{-1}' + cur().name + 'P=' + texM(B, { cell: (i, j, s) => (diag ? '\\ck{' + s + '}' : i !== j && Math.abs(B[i][j]) > 1e-6 ? '\\ct{' + s + '}' : s) });
                p.texPx('B', tex, 14, 14, { ax: 0, ay: 0, size: 16, bg: true });
              } else p.labelPx('b₁、b₂ 共线：不是一组基', 16, 24, { size: 13, color: c.accent, bg: true });
            },
          }));
          function setCol(j, px, py) {
            if (busy) return;
            let v = [U.clamp(snap(px), -2.8, 3.8), U.clamp(snap(py), -2.1, 3)];
            const e = E(), s = snapDir(v, [e.v1, e.v2]);
            v = s.v;
            P = j === 0 ? fromCols(v, col(P, 1)) : fromCols(col(P, 0), v);
            upd();
          }
          p.handle({ get: () => col(P, 0), set: (x, y) => setCol(0, x, y), color: 'green', hidden: () => t > 0.005 });
          p.handle({ get: () => col(P, 1), set: (x, y) => setCol(1, x, y), color: 'accent', hidden: () => t > 0.005 });
          const seg = W.seg([{ label: '一般的变换 $A$', value: 'A' }, { label: '两个网站的访问流', value: 'W' }], {
            value: which, onChange: v => { if (busy) { seg.value = which; return; } which = v; P = I2(); showEig = false; F.setCaption(cur().cap); upd(); },
          });
          const act = W.btn('作用一次', () => {
            if (busy) return;
            busy = true;
            tw = U.tween(1100, e => { t = e; p.request(); }, () => {
              U.timeout(() => { tw = U.tween(700, e => { t = 1 - e; p.request(); }, () => { t = 0; busy = false; tw = null; p.request(); }, x => x); }, 900);
            }, x => x);
          }, { small: true, icon: 'playbtn' });
          const show = W.btn('给我看最省事的基', () => {
            if (busy) return;
            showEig = true;
            const P0 = P, T = cur().best;
            busy = true;
            tw = U.tween(800, e => { P = LA.lerpM(P0, T, e); upd(); }, () => { P = T; busy = false; tw = null; upd(); });
          }, { small: true, kind: 'quiet', icon: 'eye' });
          F.controls.append(seg, el('div', { class: 'btn-row' }, act, show));
          F.setCaption(cur().cap);
          const ro = W.readouts(fig);
          const rO = W.readout('$B$ 的非对角元', { parent: ro, color: 'accent' });
          const rS = W.readout('在新基下作用一次', { parent: ro });
          function upd() {
            const B = Bof(), diag = isDiag(B);
            if (!B) { rO.set('—'); rS.set('—'); }
            else {
              rO.set(diag ? '0 ， 0 ✓' : LA.fmt(B[0][1], 2) + ' ， ' + LA.fmt(B[1][0], 2));
              rS.set(diag ? U.md('$c_1\\times' + tnum(B[0][0]) + '$，$c_2\\times' + tnum(B[1][1]) + '$') : '两个坐标搅在一起');
            }
            if (diag && !found) { found = true; ctx.award('b1-sim'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用 · 城市规划：偏了 29° 的网格 ================= */
      {
        id: 'manhattan', kind: 'world', tag: '城市规划', title: '偏了 29° 的网格',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1811 年，纽约州任命的委员会公布了曼哈顿的街道规划：一张巨大的方格网，南北向的是大道（avenue），东西向的是街（street），后来大体照此修建。',
            '网格顺着狭长的岛，相对正北偏了约 **29°**。纽约人口中的"北"（上城方向），其实是北偏东 29°。',
            '在曼哈顿问路，人们说"沿第五大道往上城走 25 个街区"——从第 34 街的帝国大厦走到第 59 街的中央公园东南角。这是**街区坐标**：南北相邻两条街约 80 米（20 个街区约 1 英里）；中城一带相邻两条大道约 270 米（各段不一，这里取 270 米示意）。',
            '地图软件要的却是"向东多少米、向北多少米"。两组基：{i|$\\vec b_1$} = 过一条大道（与大道垂直，约 270 米）；{j|$\\vec b_2$} = 往上城一个街区（沿大道，约 80 米）。右图拖动{x|金色}的目的地（它会停在路口上），读出两种坐标。',
          ]);
          W.quiz(text, {
            q: '沿第五大道往上城走 10 个街区（约 800 米），向北走了多少？',
            options: ['约 700 米', '800 米', '约 390 米', '约 915 米'],
            answer: 0, cols: 2,
            explain: '$\\vec b_2$ 的东、北坐标是 $80\\,(\\sin29^\\circ,\\cos29^\\circ)\\approx(39,\\,70)$ 米：每个街区向北 70 米、向东 39 米。10 个街区：向北约 700 米，同时向东约 390 米。',
          });
          W.callout(text, {
            kind: 'note', title: '这里的线性代数',
            text: '换基矩阵 $P=\\begin{bmatrix}270\\cos29^\\circ&80\\sin29^\\circ\\\\-270\\sin29^\\circ&80\\cos29^\\circ\\end{bmatrix}$（米）：一个旋转乘一个伸缩。街区坐标 → 东北坐标，乘 $P$；地图软件把你的位置换成"在哪两条街之间"，乘 $P^{-1}$——旋转的逆，就是转回来。',
          });
          U.paras(text, [
            '网格的这一斜还带来一景：每年 5 月底与 7 月中旬各有几天，夕阳正好落在东西向街道的尽头，整条街被照亮——天文学家泰森叫它"曼哈顿悬日"（Manhattanhenge）。打开右图的开关，看日落的方向。',
          ]);

          const TH = 29 * D2R, LAV = 0.27, LST = 0.08;          // 公里
          const E1 = [Math.cos(TH), -Math.sin(TH)], E2 = [Math.sin(TH), Math.cos(TH)];
          const PM = fromCols([LAV * E1[0], LAV * E1[1]], [LST * E2[0], LST * E2[1]]), PMi = inv2(PM);
          const toEN = cc => mv2(PM, cc);
          const A0 = -4, A1 = 1, S0 = -5, S1 = 30;
          let dest = [0, 25], mode = 'block', henge = false;
          const F = W.figure(fig, { title: '曼哈顿中城（示意）', legend: [['green', '过一条大道 $\\vec b_1$'], ['accent', '上城一个街区 $\\vec b_2$'], ['gold', '目的地']] });
          const p = new Plot(F.body, {
            xmin: -1.35, xmax: 2.25, ymin: -0.85, ymax: 2.75, equal: true, grid: true, axes: false, ticks: false, xstep: 0.5, ystep: 0.5, minor: false, height: 400,
            draw(p) {
              const c = C(), blk = mode === 'block', cc = dest, D = toEN(cc), g = p.ctx;
              const seg = (a, b, o) => { const P1 = toEN(a), P2 = toEN(b); p.seg(P1[0], P1[1], P2[0], P2[1], o); };
              // 中央公园
              const park = [[-3, 25], [0, 25], [0, S1 + 0.5], [-3, S1 + 0.5]].map(toEN);
              p.poly(park, { fill: Theme.a('green', 0.16), color: Theme.a('green', 0.5), width: 1, glow: false });
              const pc = toEN([-1.5, 28.2]);
              p.label('中央公园', pc[0], pc[1], { size: 12, color: c.green, align: 'center' });
              // 街与大道
              for (let k = S0; k <= S1; k++) seg([A0 - 0.3, k], [A1 + 0.3, k], { color: c.ink2, width: k % 5 === 0 ? 1.2 : 0.8, alpha: blk ? (k % 5 === 0 ? 0.5 : 0.3) : 0.16, glow: false });
              for (let a = A0; a <= A1; a++) seg([a, S0 - 0.5], [a, S1 + 0.5], { color: c.ink2, width: a === 0 ? 2.4 : 1.6, alpha: blk ? (a === 0 ? 0.75 : 0.5) : 0.22, glow: false });
              const lab5 = toEN([0, S0 - 0.5]);
              p.label('第五大道', lab5[0], lab5[1], { dy: 12, size: 11.5, color: c.ink2, align: 'center', bg: true });
              for (let k = 0; k <= S1; k += 5) { const q = toEN([A0 - 0.4, k]); p.label('第 ' + (34 + k) + ' 街', q[0], q[1], { size: 10.5, color: c.muted, align: 'right', bg: true }); }
              // 东、北的分解（看东北网格时）
              if (!blk) {
                p.seg(0, 0, D[0], 0, { color: c.ink, width: 1.8, dash: [6, 4], alpha: 0.85 });
                p.seg(D[0], 0, D[0], D[1], { color: c.ink, width: 1.8, dash: [6, 4], alpha: 0.85 });
              } else decomp(p, PM, cc);
              // 日落方向
              if (henge) {
                const far = [D[0] - E1[0] * 3, D[1] - E1[1] * 3];
                p.seg(D[0], D[1], far[0], far[1], { color: c.gold, width: 2, dash: [3, 5], alpha: 0.9 });
                const sx = U.clamp(p.X(far[0]), 22, p.W - 22), sy = U.clamp(p.Y(far[1]), 22, p.H - 22);
                p.px(gg => {
                  gg.globalAlpha = p.ga; gg.fillStyle = c.gold; gg.strokeStyle = c.gold; gg.lineWidth = 1.6;
                  gg.beginPath(); gg.arc(sx, sy, 8, 0, Math.PI * 2); gg.fill();
                  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; gg.beginPath(); gg.moveTo(sx + 11 * Math.cos(a), sy + 11 * Math.sin(a)); gg.lineTo(sx + 15 * Math.cos(a), sy + 15 * Math.sin(a)); gg.stroke(); }
                });
                p.labelPx('日落：方位约 299°', U.clamp(sx + 20, 0, p.W - 120), sy + 24, { size: 11.5, color: c.gold, bg: true });
              }
              // 起点与目的地
              p.dot(0, 0, { color: c.ink, r: 4.5 });
              p.label('帝国大厦（第 34 街）', 0, 0, { dx: 10, dy: 14, size: 11.5, color: c.ink, bg: true });
              p.vec(0, 0, D[0], D[1], { color: c.gold, width: 3, head: 11 });
              // 指北针（右下角，像素坐标）
              const cx = p.W - 64, cy = p.H - 18, L = 34;
              p.px(gg => {
                gg.globalAlpha = p.ga; gg.lineWidth = 2; gg.lineCap = 'round';
                gg.strokeStyle = c.ink; gg.beginPath(); gg.moveTo(cx, cy); gg.lineTo(cx, cy - L); gg.stroke();
                gg.fillStyle = c.ink; gg.beginPath(); gg.moveTo(cx, cy - L - 6); gg.lineTo(cx - 5, cy - L + 3); gg.lineTo(cx + 5, cy - L + 3); gg.closePath(); gg.fill();
                const ux = Math.sin(TH), uy = -Math.cos(TH);
                gg.strokeStyle = c.accent; gg.beginPath(); gg.moveTo(cx, cy); gg.lineTo(cx + ux * L, cy + uy * L); gg.stroke();
                gg.lineWidth = 1.2; gg.beginPath(); gg.arc(cx, cy, 18, -Math.PI / 2, -Math.PI / 2 + TH); gg.stroke();
              });
              p.labelPx('正北', cx, cy - L - 14, { size: 11, color: c.ink, align: 'center' });
              p.labelPx('上城', cx + Math.sin(TH) * L + 6, cy - Math.cos(TH) * L - 4, { size: 11, color: c.accent });
              p.labelPx('29°', cx + 14, cy - 26, { size: 10.5, color: c.accent, num: true });
            },
          });
          p.handle({
            get: () => toEN(dest),
            set: (x, y) => { const cc = mv2(PMi, [x, y]); dest = [U.clamp(Math.round(cc[0]), A0, A1), U.clamp(Math.round(cc[1]), S0, S1)]; upd(); },
            color: 'gold', r: 8,
          });
          const seg = W.seg([{ label: '看街区网格', value: 'block' }, { label: '看东北网格', value: 'en' }], { value: mode, onChange: v => { mode = v; p.o.gridAlpha = v === 'en' ? 1 : 0.5; upd(); } });
          p.o.gridAlpha = 0.5;
          F.controls.append(seg, toggleEl('曼哈顿悬日', henge, v => { henge = v; upd(); }));
          F.setCaption('灰色方格是正东、正北每 500 米一格。大道间距统一示意为 270 米（第五大道以东实际更密）。');
          const ro = W.readouts(fig);
          const rC = W.readout('街区坐标', { parent: ro, color: 'gold' });
          const rE = W.readout('东、北（米）', { parent: ro, color: 'gold' });
          const rD = W.readout('直线距离', { parent: ro });
          function upd() {
            const D = toEN(dest), parts = [];
            if (dest[0]) parts.push((dest[0] > 0 ? '向东' : '向西') + '过 ' + Math.abs(dest[0]) + ' 条大道');
            if (dest[1]) parts.push((dest[1] > 0 ? '上城 ' : '下城 ') + Math.abs(dest[1]) + ' 个街区');
            rC.set(vstr(dest, 0) + (parts.length ? '：' + parts.join('，') : '：原地'));
            rE.set(vstr([D[0] * 1000, D[1] * 1000], 0));
            rD.set(U.fmt(Math.hypot(D[0], D[1]), 2, { fixed: true }) + ' 公里');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 电视与影像：亮度与色差 ================= */
      {
        id: 'ycbcr', kind: 'world', tag: '电视与影像', title: '亮度与色差',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1953 年 12 月，美国联邦通信委员会批准了 NTSC 彩色电视标准。难题是**兼容**：几千万台黑白电视机还在用，新的彩色信号必须让它们照样能看。',
            '办法是换一组基。不直接传红、绿、蓝三个数，而是传**亮度** $Y=0.30R+0.59G+0.11B$——黑白电视只用它——外加两个**色差**信号（由 $B-Y$、$R-Y$ 组成）。彩色电视收到这三个数，再换回红、绿、蓝。',
            '今天的数字视频和 JPEG 照片沿用同一个思路，系数取得更细（ITU-R BT.601）：',
          ]);
          W.keybox(text, {
            title: '从 RGB 到 YCbCr',
            tex: '\\begin{bmatrix}Y\\\\C_b\\\\C_r\\end{bmatrix}=\\begin{bmatrix}0.299&0.587&0.114\\\\-0.169&-0.331&0.5\\\\0.5&-0.419&-0.081\\end{bmatrix}\\begin{bmatrix}R\\\\G\\\\B\\end{bmatrix}',
            note: '$C_b=(B-Y)/1.772$，$C_r=(R-Y)/1.402$。绿的系数最大，因为人眼对绿光最敏感。',
          });
          U.paras(text, [
            '右边拖动三个滑块调颜色：左边是彩色电视与黑白电视各自看到的样子，右边是这个颜色在"色差平面"上的位置。',
            '为什么要换？眼睛对亮度的细节很敏感，对颜色的细节却很迟钝。JPEG 常把每 $2\\times2$ 个像素的 $C_b$、$C_r$ 只留一份，数据少了一半，照片几乎看不出变化——换一组基，好坏分得清，才好丢掉不要紧的那部分。',
          ]);
          W.quiz(text, {
            q: '纯白 $(R,G,B)=(1,1,1)$ 的 $C_b$、$C_r$ 是多少？',
            options: ['都是 0', '都是 1', '$C_b=0.114$，$C_r=0.299$', '都是 0.5'],
            answer: 0, cols: 2,
            explain: '$Y=0.299+0.587+0.114=1$，于是 $B-Y=R-Y=0$。所有的灰（$R=G=B$）都落在色差平面的正中心：只有亮度，没有颜色。',
          });
          W.callout(text, {
            kind: 'note', title: '这里的线性代数',
            text: '$(Y,C_b,C_r)$ 是同一个颜色向量在另一组基下的坐标。上面的矩阵是 $P^{-1}$；它的逆 $P$ 的三列——新基——是三个颜色方向：灰 $(1,1,1)$、偏蓝的 $(0,-0.344,1.772)$、偏红的 $(1.402,-0.714,0)$。',
          });

          let rgb = [0.93, 0.55, 0.18];
          const toYCC = ([r, g, b]) => { const Y = 0.299 * r + 0.587 * g + 0.114 * b; return [Y, (b - Y) / 1.772, (r - Y) / 1.402]; };
          const css = v => 'rgb(' + v.map(q => Math.round(U.clamp(q, 0, 1) * 255)).join(',') + ')';
          // 色差平面（Y = 0.5），预先画好
          const NP = 96, plane0 = document.createElement('canvas');
          plane0.width = NP; plane0.height = NP;
          (() => {
            const g = plane0.getContext('2d'), img = g.createImageData(NP, NP);
            for (let j = 0; j < NP; j++) for (let i = 0; i < NP; i++) {
              const cb = -0.5 + (i + 0.5) / NP, cr = 0.5 - (j + 0.5) / NP, Y = 0.5;
              let r = Y + 1.402 * cr, gg = Y - 0.344136 * cb - 0.714136 * cr, b = Y + 1.772 * cb;
              const inside = r >= 0 && r <= 1 && gg >= 0 && gg <= 1 && b >= 0 && b <= 1, k = (j * NP + i) * 4, dim = inside ? 1 : 0.32;
              img.data[k] = Math.round(U.clamp(r, 0, 1) * 255 * dim); img.data[k + 1] = Math.round(U.clamp(gg, 0, 1) * 255 * dim); img.data[k + 2] = Math.round(U.clamp(b, 0, 1) * 255 * dim); img.data[k + 3] = 255;
            }
            g.putImageData(img, 0, 0);
          })();
          const F = W.figure(fig, { title: '同一个颜色，两组坐标', legend: [['gold', '这个颜色的 $(C_b,C_r)$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), [Y, cb, cr] = toYCC(rgb), wide = p.W >= 500 || p.H < 300;
              const S = wide ? Math.min(p.H - 44, p.W * 0.44) : Math.min(p.W - 70, p.H * 0.5);
              const sw = wide ? [16, 22, p.W - S - 70, (p.H - 52) / 2] : [12, 18, p.W - 24, (p.H - S - 80) / 2];
              const px0 = wide ? p.W - S - 26 : (p.W - S) / 2, py0 = wide ? 22 : sw[1] + 2 * sw[3] + 40;
              p.px(g => {
                g.globalAlpha = p.ga;
                g.fillStyle = css(rgb); g.fillRect(sw[0], sw[1], sw[2], sw[3]);
                g.fillStyle = css([Y, Y, Y]); g.fillRect(sw[0], sw[1] + sw[3] + 22, sw[2], sw[3]);
                g.strokeStyle = c.rule; g.lineWidth = 1; g.strokeRect(sw[0] + 0.5, sw[1] + 0.5, sw[2], sw[3]); g.strokeRect(sw[0] + 0.5, sw[1] + sw[3] + 22.5, sw[2], sw[3]);
                g.imageSmoothingEnabled = true; g.drawImage(plane0, px0, py0, S, S);
                g.strokeStyle = Theme.a('ink', 0.5); g.lineWidth = 1;
                g.beginPath(); g.moveTo(px0, py0 + S / 2); g.lineTo(px0 + S, py0 + S / 2); g.moveTo(px0 + S / 2, py0); g.lineTo(px0 + S / 2, py0 + S); g.stroke();
                const dx = px0 + (cb + 0.5) * S, dy = py0 + (0.5 - cr) * S;
                g.strokeStyle = c.panel; g.lineWidth = 4; g.beginPath(); g.arc(dx, dy, 8, 0, Math.PI * 2); g.stroke();
                g.strokeStyle = c.gold; g.lineWidth = 2.4; g.beginPath(); g.arc(dx, dy, 8, 0, Math.PI * 2); g.stroke();
              });
              p.labelPx('彩色电视', sw[0] + 8, sw[1] + 14, { size: 12, color: Y > 0.55 ? '#222' : '#eee' });
              p.labelPx('黑白电视（只用 Y）', sw[0] + 8, sw[1] + sw[3] + 36, { size: 12, color: Y > 0.55 ? '#222' : '#eee' });
              p.labelPx('Cb →', px0 + S - 2, py0 + S / 2 - 9, { size: 11, color: c.ink, align: 'right', bg: true });
              p.labelPx('Cr ↑', px0 + S / 2 + 6, py0 + 10, { size: 11, color: c.ink, bg: true });
              p.labelPx('色差平面（Y = 0.5 时）', px0 + S / 2, py0 + S + 12, { size: 11, color: c.muted, align: 'center' });
            },
          });
          const mk = (lab, k) => W.slider({ label: lab, min: 0, max: 255, step: 1, value: Math.round(rgb[k] * 255), fmt: v => String(Math.round(v)), onInput: v => { rgb[k] = v / 255; upd(); } });
          F.controls.append(mk('红 $R$', 0), mk('绿 $G$', 1), mk('蓝 $B$', 2));
          F.setCaption('严格说，这些公式作用在经过伽马校正的 $R\'G\'B\'$ 上。色差平面的暗处是 $Y=0.5$ 时凑不出来的颜色。');
          const ro = W.readouts(fig);
          const rY = W.readout('亮度 $Y$', { parent: ro });
          const rB = W.readout('偏蓝 $C_b$', { parent: ro, color: 'gold' });
          const rR = W.readout('偏红 $C_r$', { parent: ro, color: 'gold' });
          function upd() { const [Y, cb, cr] = toYCC(rgb); rY.set(U.fmt(Y, 3, { fixed: true })); rB.set(U.fmt(cb, 3, { fixed: true })); rR.set(U.fmt(cr, 3, { fixed: true })); p.request(); }
          upd();
        },
      },

      /* ================= 8 应用 · 晶体学：六方晶格的坐标 ================= */
      {
        id: 'crystal', kind: 'world', tag: '晶体学', title: '六方晶格的坐标',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '晶体里的原子排成整齐的格子。可"整齐"不一定是方格：石墨的每一层（单独一层就是石墨烯）里，碳原子排成蜂窝状的六边形；冰的晶体也是六方的——雪花有六个角，根源在这里。',
            '描述六方格子，最自然的基是两支等长、夹角 120° 的**格矢** {i|$\\vec a_1$}、{j|$\\vec a_2$}（石墨层内长约 2.46 埃，1 埃 = $10^{-10}$ 米）。整块晶体就是一个小格子沿着 $m\\vec a_1+n\\vec a_2$（$m,n$ 为整数）平移出来的。',
            '用这组基写坐标，原子的位置变得很简单：每个格子里两个碳原子，坐标是 $(\\tfrac13,\\tfrac23)$ 与 $(\\tfrac23,\\tfrac13)$。换成直角坐标，就到处是 $\\sqrt3$。右图拖动{x|金点}（它会吸到原子上），切换两种坐标看看。',
            '1839 年，英国矿物学家米勒在《晶体学论》里用几个小整数标记晶体的平面，就是今天的**米勒指数**。在晶格坐标 $(u,v)$ 里，平面族 $(h\\,k)$ 就是 $hu+kv=$ 整数——最简单的直线方程；换到直角坐标，方程里又冒出了 $\\sqrt3$。选一组 $(h\\,k)$ 看看。',
          ]);
          W.quiz(text, {
            q: '晶格坐标 $(\\tfrac13,\\tfrac23)$ 与 $(\\tfrac43,\\tfrac23)$ 的两个原子，差了什么？',
            options: ['正好一支 $\\vec a_1$：两个格子里"同一个位置"的原子', '1 埃', '一根碳—碳键', '没有关系'],
            answer: 0, cols: 2,
            explain: '$u$ 差 1、$v$ 不变：差了一支 $\\vec a_1$，长 2.46 埃。晶格坐标的整数部分说"在哪个格子"，小数部分说"在格子里的哪里"。',
          });
          W.callout(text, {
            kind: 'note', title: '这里的线性代数',
            text: '晶体学的数据库记录原子位置，用的正是这种"分数坐标"——晶格基下的坐标。要算键长、键角，再乘换基矩阵换回直角坐标：$(\\tfrac13,\\tfrac23)$ 与 $(\\tfrac23,\\tfrac13)$ 相距 $2.46/\\sqrt3\\approx1.42$ 埃，正是石墨里碳—碳键的长度。',
          });

          const A0 = 2.46, S3 = Math.sqrt(3);
          const a1 = [A0, 0], a2 = [-A0 / 2, A0 * S3 / 2], PL = fromCols(a1, a2), PLi = inv2(PL);
          const atoms = [], bonds = [];
          for (let m = -5; m <= 6; m++) for (let n = -5; n <= 6; n++) {
            const A = mv2(PL, [1 / 3 + m, 2 / 3 + n]);
            atoms.push({ f: [1 / 3 + m, 2 / 3 + n], P: A });
            atoms.push({ f: [2 / 3 + m, 1 / 3 + n], P: mv2(PL, [2 / 3 + m, 1 / 3 + n]) });
            [[2 / 3 + m, 1 / 3 + n], [-1 / 3 + m, 1 / 3 + n], [2 / 3 + m, 4 / 3 + n]].forEach(f => bonds.push([A, mv2(PL, f)]));
          }
          const MIL = { none: null, h10: [1, 0], h11: [1, 1], h21: [2, 1] };
          let mode = 'cart', mil = 'none', probe = mv2(PL, [1 / 3, 2 / 3]), onAtom = true;
          const F = W.figure(fig, { title: '石墨的一层（示意）', legend: [['green', '$\\vec a_1$'], ['accent', '$\\vec a_2$'], ['gold', '探针']] });
          const p = new Plot(F.body, plane({
            xmin: -4.4, xmax: 6.2, ymin: -3.0, ymax: 4.4, height: 360, axes: true,
            draw(p) {
              const c = C(), lat = mode === 'lat';
              if (lat) basisGrid(p, PL, { lineAlpha: 0.4 });
              const hk = MIL[mil];
              if (hk) {
                const [h, k] = hk;
                for (let n = -12; n <= 12; n++) {
                  const pts = [];
                  for (let s = -8; s <= 8; s += 0.5) {
                    const f = k !== 0 ? [s, (n - h * s) / k] : [n / h, s];
                    pts.push(mv2(PL, f));
                  }
                  p.path(pts, { color: c.violet, width: 1.6, alpha: 0.75 });
                }
              }
              bonds.forEach(([A, B]) => p.seg(A[0], A[1], B[0], B[1], { color: c.ink2, width: 1.6, alpha: 0.55, glow: false }));
              atoms.forEach(a => p.dot(a.P[0], a.P[1], { color: c.ink2, r: 4.2, glow: false }));
              basisArrows(p, PL, { n1: '\\vec a_1', n2: '\\vec a_2', key: 'a' });
              p.dot(0, 0, { color: c.ink, r: 3 });
              if (onAtom) p.circle(probe[0], probe[1], 0.36, { color: c.gold, width: 1.6, alpha: 0.9 });
              p.dot(probe[0], probe[1], { color: c.gold, r: 5.5, halo: true });
            },
          }));
          p.handle({
            get: () => probe,
            set: (x, y) => {
              let best = null, bd = 0.42;
              atoms.forEach(a => { const d = Math.hypot(a.P[0] - x, a.P[1] - y); if (d < bd) { bd = d; best = a; } });
              if (best) { probe = best.P.slice(); onAtom = true; }
              else { probe = [U.clamp(Math.round(x * 20) / 20, -4, 5.8), U.clamp(Math.round(y * 20) / 20, -2.7, 4.1)]; onAtom = false; }
              upd();
            },
            color: 'gold', r: 7,
          });
          const eq = eqStrip(F);
          const segM = W.seg([{ label: '直角坐标', value: 'cart' }, { label: '晶格坐标', value: 'lat' }], { value: mode, onChange: v => { mode = v; p.o.gridAlpha = v === 'lat' ? 0 : 1; upd(); } });
          const segH = W.seg([{ label: '不画晶面', value: 'none' }, { label: '$(1\\,0)$', value: 'h10' }, { label: '$(1\\,1)$', value: 'h11' }, { label: '$(2\\,1)$', value: 'h21' }], { value: mil, onChange: v => { mil = v; upd(); } });
          F.controls.append(segM, segH);
          F.setCaption('灰点是碳原子，灰线是碳—碳键（长 1.42 埃）。坐标的单位：直角坐标用埃，晶格坐标用格矢的个数。');
          const ro = W.readouts(fig);
          const rX = W.readout('直角坐标（埃）', { parent: ro });
          const rU = W.readout('晶格坐标 $(u,v)$', { parent: ro, color: 'gold' });
          const fr = v => { const s = LA.frac(v, 6, 2); return s; };
          function upd() {
            const f = mv2(PLi, probe);
            rX.set(vstr(probe, 2));
            rU.set('(' + fr(f[0]) + ', ' + fr(f[1]) + ')');
            const hk = MIL[mil];
            if (hk) {
              const [h, k] = hk, cy = (h + 2 * k) / S3;
              eq.set('<span class="z2c-note">晶格坐标里</span>' + U.tex((h === 1 ? '' : h) + 'u' + (k ? '+' + (k === 1 ? '' : k) + 'v' : '') + '=n') +
                '<span class="z2c-note">直角坐标里</span>' + U.tex((h === 1 ? '' : h) + 'x+' + U.fmt(cy, 3) + 'y=' + A0 + 'n'));
            } else eq.set(U.tex('\\begin{bmatrix}x\\\\y\\end{bmatrix}=u\\,\\ci{\\vec a_1}+v\\,\\cj{\\vec a_2}=\\begin{bmatrix}\\ci{2.46}&\\cj{-1.23}\\\\\\ci{0}&\\cj{2.13}\\end{bmatrix}\\begin{bmatrix}\\cx{u}\\\\\\cx{v}\\end{bmatrix}'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 趣题：基变长，坐标变短 ================= */
      {
        id: 'scale', kind: 'puzzle', title: '基变长，坐标变短',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一张桌子长 3 米。用厘米量，是 300 厘米：**单位**变成原来的 $\\tfrac1{100}$，**读数**却变成 100 倍。',
            '向量的坐标也是这样吗？先猜一猜。',
          ]);
          let s = 1, th = 0, x = [2, 1.5], told = false;
          W.quiz(text, {
            q: '把基向量 $\\ci{\\vec b_1}$、$\\cj{\\vec b_2}$ 都拉长到原来的 **2 倍**，同一个向量 $\\cx{\\vec x}$ 的坐标会怎样？',
            options: ['也变成 2 倍', '变成一半', '不变', '说不准，看方向'],
            answer: 1, cols: 2,
            explain: '变成一半。',
            wrongExplain: '答案是：变成一半。',
            onResult: () => {
              F.controls.style.display = '';
              if (told) return;
              told = true;
              const tmp = el('div');
              U.paras(tmp, [
                '$\\vec x=c_1\\vec b_1+c_2\\vec b_2$ 不能变；$\\vec b$ 长了 2 倍，$c$ 只好缩成一半，乘起来才保持原样。右图拖"基向量的长度"验证：右上角的小图是坐标 $\\vec c$ 本身。',
                '再猜一个：把基向量**逆时针**转 30°，坐标会怎样？拖"基向量的方向"——坐标那支小箭头**顺时针**转了 30°。',
              ]);
              W.callout(tmp, {
                kind: 'note', title: '反着变',
                text: '基怎么变，坐标就**反着**变，好让 $c_1\\vec b_1+c_2\\vec b_2$ 保持不变。用矩阵说：新基 = 旧基乘 $P$，新坐标 = 旧坐标乘 $P^{-1}$。物理学家把这种"跟着基反着变"的量叫作**逆变**（contravariant）的。',
              });
              const els = Array.from(tmp.children);
              if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
            },
          });

          const Bm = () => LA.scale(rot(th * D2R), s);
          const F = W.figure(fig, { title: '基与坐标，反着变', legend: [['green', '$\\vec b_1$'], ['accent', '$\\vec b_2$'], ['gold', '$\\vec x$ 与坐标 $\\vec c$']] });
          const p = new Plot(F.body, plane({
            xmin: -2.8, xmax: 4.6, ymin: -1.6, ymax: 3.4, height: 360,
            draw(p) {
              const c = C(), B = Bm(), cc = mv2(inv2(B), x);
              basisGrid(p, B, { maxR: 40 });
              decomp(p, B, cc);
              LA.arrow(p, x, { color: c.gold, width: 3.2 });
              basisArrows(p, B);
              tipLabel(p, 'lx', '\\cx{\\vec x}', x, { off: 18 });
              // 右上角：坐标 c 自己的小坐标系
              const bw = 140, bx = p.W - bw - 12, by = 12, cx = bx + bw / 2, cy = by + bw / 2, u = 17;
              const c0 = x;           // s = 1、不转时的坐标（就是 x 的标准坐标）
              p.px(g => {
                g.globalAlpha = p.ga; g.fillStyle = Theme.a('panel', 0.9); p._rr(bx, by, bw, bw, 8); g.fill();
                g.strokeStyle = c.rule; g.lineWidth = 1; g.stroke();
                g.strokeStyle = Theme.a('ink', 0.35); g.beginPath(); g.moveTo(bx + 8, cy); g.lineTo(bx + bw - 8, cy); g.moveTo(cx, by + 8); g.lineTo(cx, by + bw - 8); g.stroke();
                const arrow = (v, col, a, w) => {
                  let ex = v[0] * u, ey = -v[1] * u; const L = Math.hypot(ex, ey), Lm = bw / 2 - 10;
                  const capped = L > Lm;
                  if (capped) { ex *= Lm / L; ey *= Lm / L; }
                  g.globalAlpha = a * p.ga; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w;
                  if (capped) g.setLineDash([5, 3]);
                  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + ex, cy + ey); g.stroke(); g.setLineDash([]);
                  const ang = Math.atan2(ey, ex); g.beginPath(); g.moveTo(cx + ex, cy + ey); g.lineTo(cx + ex - 7 * Math.cos(ang - 0.45), cy + ey - 7 * Math.sin(ang - 0.45)); g.lineTo(cx + ex - 7 * Math.cos(ang + 0.45), cy + ey - 7 * Math.sin(ang + 0.45)); g.closePath(); g.fill();
                };
                arrow(c0, c.ink2, 0.35, 1.4);
                arrow(cc, c.gold, 1, 2.4);
              });
              p.labelPx('坐标 c', bx + 8, by + 12, { size: 11, color: c.muted });
            },
          }));
          p.handle({ get: () => x, set: (px, py) => { x = [U.clamp(snap(px), -2.4, 4.2), U.clamp(snap(py), -1.2, 3.1)]; upd(); }, color: 'gold', r: 8 });
          const sS = W.slider({ label: '基向量的长度', min: 0.4, max: 3, log: true, value: s, fmt: v => '×' + U.fmt(v, 2, { fixed: true }), onInput: v => { s = v; upd(); } });
          const sT = W.slider({ label: '基向量的方向', min: -90, max: 90, step: 1, value: th, fmt: v => (v > 0 ? '逆时针 ' : v < 0 ? '顺时针 ' : '') + Math.abs(Math.round(v)) + '°', onInput: v => { th = v; upd(); } });
          F.controls.append(sS, sT);
          F.controls.style.display = 'none';
          F.setCaption('右上角的小图：灰箭头是标准基下的坐标，{x|金箭头}是当前这组基下的坐标 $\\vec c$（太长时画成虚线，截在框边）。');
          const ro = W.readouts(fig);
          const rC = W.readout('坐标 $\\vec c$', { parent: ro, color: 'gold' });
          const rL = W.readout('$|\\vec c|$ ÷ 原来', { parent: ro });
          const rX = W.readout('$c_1\\vec b_1+c_2\\vec b_2$', { parent: ro });
          function upd() {
            const B = Bm(), cc = mv2(inv2(B), x), L0 = Math.hypot(x[0], x[1]);
            rC.set(vstr(cc));
            rL.set(L0 > 1e-6 ? '×' + U.fmt(Math.hypot(cc[0], cc[1]) / L0, 2, { fixed: true }) : '—');
            rX.set(vstr(mv2(B, cc)) + ' = ' + U.tex('\\cx{\\vec x}'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 高观点：换基不变的数 ================= */
      {
        id: 'invariant', kind: 'deep', title: '换基不变的数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            title: '为什么要找不变的量',
            text: '坐标是我们选的，自然界并不知道我们用了哪一组基。换一组基，所有的数都跟着变——那么，**哪些数是"真的"**，不管换哪组基都一样？',
          });
          U.paras(text, [
            '物理学家很早就在问这个问题：从伽利略、牛顿起，写下一条定律，总要检查"换一组坐标轴，它还成立吗"。爱因斯坦更把"定律的形式不依赖坐标的选法"当作建立广义相对论的指导原则之一。',
            '最简单的例子是**长度**。把坐标轴转一个角度（换一组互相垂直的单位基），坐标 $(c_1,c_2)$ 变了，$c_1^2+c_2^2$ 却不变——长度是箭头自己的性质。右图选"向量的长度"转转看。（斜的基里，$c_1^2+c_2^2$ 就不再是长度了。）',
            '变换也有这样的量。$A$ 换到新基下成了 $B=P^{-1}AP$，四个数全变了，却有两个数始终不变：',
          ]);
          W.keybox(text, {
            title: '换基不变的两个数',
            tex: '\\ck{\\det B=\\det A},\\qquad\\ck{\\operatorname{tr}B=\\operatorname{tr}A}',
            note: '迹 $\\operatorname{tr}$ 是对角线上两个数之和。',
          });
          U.paras(text, [
            '行列式不变，卷一第五章就能证：$\\det(P^{-1}AP)=\\det P^{-1}\\cdot\\det A\\cdot\\det P=\\det A$。它是"面积放大几倍"，是变换自己的性质——右图选"变换"，不管基怎么选，那块平行四边形被 $A$ 作用后，面积总放大同样的倍数。',
            '迹不变，要用一个小事实：',
          ]);
          W.steps(text, [
            '对任意两个 $2\\times2$ 矩阵 $X$、$Y$：$XY$ 的对角线是 $x_{11}y_{11}+x_{12}y_{21}$ 与 $x_{21}y_{12}+x_{22}y_{22}$。',
            '$YX$ 的对角线是 $y_{11}x_{11}+y_{12}x_{21}$ 与 $y_{21}x_{12}+y_{22}x_{22}$——同样的四项，只是分组不同。所以 $\\operatorname{tr}(XY)=\\operatorname{tr}(YX)$。',
            '取 $X=P^{-1}$、$Y=AP$：$\\operatorname{tr}(P^{-1}AP)=\\operatorname{tr}(AP\\,P^{-1})=\\operatorname{tr}A$。',
          ]);
          U.paras(text, [
            '这两个不变的数是什么？在特征基下 $B=\\begin{bmatrix}\\lambda_1&0\\\\0&\\lambda_2\\end{bmatrix}$，于是 $\\operatorname{tr}A=\\lambda_1+\\lambda_2$，$\\det A=\\lambda_1\\lambda_2$。**换基不变的，正是由特征值决定的量**——第三章就用这两个数把 $\\lambda$ 找出来。',
          ]);

          const A = [[2, 1], [0.5, 1.5]];
          let mode = 'len', phi = 20, x = [2.2, 1], P = [[1.2, 0.3], [0.2, 0.9]], tw = null;
          const F = W.figure(fig, { title: '', legend: [['green', '$\\vec b_1$'], ['accent', '$\\vec b_2$'], ['violet', '作用 $A$ 之后'], ['blue', '不变的量']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, plane({
            xmin: -2.8, xmax: 4.4, ymin: -2.2, ymax: 3.2, height: 380,
            draw(p) {
              const c = C();
              if (mode === 'len') {
                const R = rot(phi * D2R), cc = mv2(LA.T(R), x), Lx = Math.hypot(x[0], x[1]);
                basisGrid(p, R, {});
                p.circle(0, 0, Lx, { color: c.blue, width: 1.4, dash: [6, 5], alpha: 0.75 });
                decomp(p, R, cc);
                LA.arrow(p, x, { color: c.gold, width: 3.2 });
                basisArrows(p, R);
                tipLabel(p, 'lx', '\\cx{\\vec x}', x, { off: 18 });
                p.texPx('cc', '(c_1,c_2)=(' + tnum(cc[0]) + ',\\ ' + tnum(cc[1]) + ')', 14, 14, { ax: 0, ay: 0, size: 15, bg: true });
              } else {
                const Pi = inv2(P), ok = Pi && Math.abs(det2(P)) > 0.05;
                basisGrid(p, P, { lineAlpha: 0.25, alpha: ok ? 1 : 0.3 });
                const b1 = col(P, 0), b2 = col(P, 1), AP = mul2(A, P), q1 = col(AP, 0), q2 = col(AP, 1);
                p.poly([[0, 0], b1, [b1[0] + b2[0], b1[1] + b2[1]], b2], { fill: Theme.a('ink', 0.12), color: Theme.a('ink', 0.55), width: 1.2, glow: false });
                p.poly([[0, 0], q1, [q1[0] + q2[0], q1[1] + q2[1]], q2], { fill: Theme.a('violet', 0.16), color: Theme.a('violet', 0.75), width: 1.4, glow: false });
                p.vec(0, 0, q1[0], q1[1], { color: c.violet, width: 2, head: 9, alpha: 0.85 });
                p.vec(0, 0, q2[0], q2[1], { color: c.violet, width: 2, head: 9, alpha: 0.85 });
                basisArrows(p, P);
                if (ok) {
                  const B = mul2(Pi, AP);
                  p.texPx('B', 'B=P^{-1}AP=' + texM(B, { plain: true }), 14, 14, { ax: 0, ay: 0, size: 15, bg: true });
                } else p.labelPx('b₁、b₂ 共线：不是一组基', 16, 24, { size: 13, color: c.accent, bg: true });
              }
            },
          }));
          const lim = v => U.clamp(snap(v), -2.4, 3.2);
          p.handle({ get: () => { const R = rot(phi * D2R); return col(R, 0); }, set: (px, py) => { phi = Math.round(Math.atan2(py, px) / D2R); sP.value = U.clamp(phi, -180, 180); upd(); }, color: 'green', hidden: () => mode !== 'len' });
          p.handle({ get: () => x, set: (px, py) => { x = [U.clamp(snap(px), -2.4, 4), U.clamp(snap(py), -1.9, 3)]; upd(); }, color: 'gold', r: 8, hidden: () => mode !== 'len' });
          p.handle({ get: () => col(P, 0), set: (px, py) => { stop(); P = fromCols([lim(px), lim(py)], col(P, 1)); upd(); }, color: 'green', hidden: () => mode !== 'map' });
          p.handle({ get: () => col(P, 1), set: (px, py) => { stop(); P = fromCols(col(P, 0), [lim(px), lim(py)]); upd(); }, color: 'accent', hidden: () => mode !== 'map' });
          const seg = W.seg([{ label: '向量的长度', value: 'len' }, { label: '变换：迹与行列式', value: 'map' }], { value: mode, onChange: v => { mode = v; layout(); upd(); } });
          const sP = W.slider({ label: '坐标轴转过', min: -180, max: 180, step: 1, value: phi, fmt: v => Math.round(v) + '°', onInput: v => { phi = v; upd(); } });
          const rnd = W.btn('随便换一组基', () => {
            stop();
            let T;
            do { T = [[U.rand(-1.5, 2.2), U.rand(-1.2, 1.6)], [U.rand(-1.2, 1.8), U.rand(-1.5, 2)]].map(r => r.map(v => Math.round(v * 10) / 10)); } while (Math.abs(det2(T)) < 0.5);
            const P0 = P; tw = U.tween(700, e => { P = LA.lerpM(P0, T, e); upd(); }, () => { tw = null; });
          }, { small: true, icon: 'refresh' });
          F.controls.append(seg, sP, rnd);
          const ro = W.readouts(fig);
          const r1 = W.readout('', { parent: ro, color: 'gold' });
          const r2 = W.readout('', { parent: ro, color: 'blue' });
          const r3 = W.readout('', { parent: ro, color: 'blue' });
          function stop() { if (tw) { tw.stop(); tw = null; } }
          function layout() {
            const len = mode === 'len';
            sP.style.display = len ? '' : 'none';
            rnd.style.display = len ? 'none' : '';
            head.innerHTML = len ? '转动坐标轴，长度不变' : '换一组基，迹与行列式不变';
            F.setCaption(len ? '绿、朱是一组转过 $\\varphi$ 的单位正交基；拖绿色箭头尖或滑块转动它。{k|蓝色虚线圆}的半径是 $|\\vec x|$。' :
              '$A=\\begin{bmatrix}2&1\\\\0.5&1.5\\end{bmatrix}$。灰色平行四边形由 $\\vec b_1$、$\\vec b_2$ 张成；{b|紫色}是它被 $A$ 作用后的样子。');
            r1.setLabel(len ? '坐标 $(c_1,c_2)$' : '$B$ 的四个数');
            r2.setLabel(len ? '$c_1^2+c_2^2$' : '$\\operatorname{tr}B$');
            r3.setLabel(len ? '面积之比（紫 ÷ 灰）' : '$\\det B$ ＝ 面积之比');
            r3.style.display = len ? 'none' : '';
          }
          function upd() {
            if (mode === 'len') {
              const cc = mv2(LA.T(rot(phi * D2R)), x);
              r1.set(vstr(cc));
              r2.set(U.fmt(cc[0] * cc[0] + cc[1] * cc[1], 3, { fixed: true }) + ' ＝ ' + U.tex('|\\vec x|^2'));
            } else {
              const Pi = inv2(P);
              if (Pi && Math.abs(det2(P)) > 0.05) {
                const B = mul2(Pi, mul2(A, P));
                r1.set(B.flat().map(v => LA.fmt(v, 2)).join('，'));
                r2.set(U.fmt(B[0][0] + B[1][1], 3, { fixed: true }));
                r3.set(U.fmt(det2(B), 3, { fixed: true }) + ' ＝ ' + U.fmt(Math.abs(det2(mul2(A, P)) / det2(P)), 3, { fixed: true }));
              } else { r1.set('—'); r2.set('—'); r3.set('—'); }
            }
            p.request();
          }
          layout(); upd();
        },
      },

      /* ================= 11 挑战：换基五题 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '换基五题', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五道题：读坐标、换回标准坐标、求新坐标、亲手找出最省事的基，最后一道概念题。',
            '每道题第一次就答对，记一分：五分 ✦✦✦，三到四分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'mc', title: '读坐标', P: [[2, 1], [0, 1]], x: [3, 2], view: [-1.6, 4.4, -1.2, 3.2],
              q: '右图里，金色的 $\\cx{\\vec x}$ 在 {i|$\\vec b_1$}、{j|$\\vec b_2$} 这组基下的坐标是？',
              options: ['$(\\tfrac12,\\,2)$', '$(2,\\,\\tfrac12)$', '$(3,\\,2)$', '$(1,\\,2)$'], answer: 0, cols: 4,
              sol: '先看高度：只有 $\\vec b_2=(1,1)$ 有竖直分量，所以 $c_2=2$；再补横向：$c_1\\cdot2+2\\cdot1=3$，$c_1=\\tfrac12$。验算 $\\tfrac12(2,0)+2(1,1)=(3,2)$。' },
            { kind: 'mc', title: '换回标准坐标', P: [[1, 1], [0, 2]], c: [3, -1], view: [-2.2, 4.4, -2.8, 2.4],
              q: '$P=\\begin{bmatrix}\\ci1&\\cj1\\\\\\ci0&\\cj2\\end{bmatrix}$。一个向量在这组基下的坐标是 $\\vec c=(3,-1)$，它的标准坐标是？',
              options: ['$(2,\\,-2)$', '$(3,\\,-1)$', '$(3.5,\\,-0.5)$', '$(4,\\,-2)$'], answer: 0, cols: 4,
              sol: '$P\\vec c=3\\cdot(1,0)+(-1)\\cdot(1,2)=(2,-2)$。选 $(3.5,-0.5)$ 是乘了 $P^{-1}$——方向弄反了。' },
            { kind: 'num', title: '求新坐标', P: [[2, 1], [1, 1]], x: [5, 3], view: [-1.6, 5.6, -1.4, 3.8],
              q: '$P=\\begin{bmatrix}\\ci2&\\cj1\\\\\\ci1&\\cj1\\end{bmatrix}$，$\\cx{\\vec x}=(5,3)$。新坐标 $\\vec c=P^{-1}\\cx{\\vec x}$ 的第一个数 $c_1$ 是多少？',
              answer: 2, sol: '$P^{-1}=\\begin{bmatrix}1&-1\\\\-1&2\\end{bmatrix}$，$\\vec c=(5-3,\\,-5+6)=(2,1)$。验算：$2(2,1)+1(1,1)=(5,3)$。' },
            { kind: 'drag', title: '找出最省事的基', A: [[1, 2], [2, 1]], view: [-3, 3, -2.4, 2.6],
              q: '$A=\\begin{bmatrix}1&2\\\\2&1\\end{bmatrix}$。拖动 {i|$\\vec b_1$}、{j|$\\vec b_2$}，让 $A$ 在新基下的矩阵 $B=P^{-1}AP$ 变成对角矩阵，再点"确认"。',
              sol: '$A$ 把 $(1,1)$ 拉长 3 倍，把 $(1,-1)$ 翻成反向（乘 $-1$）。在这组基下 $B=\\begin{bmatrix}3&0\\\\0&-1\\end{bmatrix}$（两支对调也行）。' },
            { kind: 'mc', title: '概念题', A: [[3, 1], [0, 2]], view: [-3, 3.4, -2.4, 2.6],
              q: '$A=\\begin{bmatrix}3&1\\\\0&2\\end{bmatrix}$。下面哪一个**可能**是 $A$ 在另一组基下的矩阵 $P^{-1}AP$？',
              options: ['$\\begin{bmatrix}2&0\\\\0&3\\end{bmatrix}$', '$\\begin{bmatrix}2&0\\\\0&2\\end{bmatrix}$', '$\\begin{bmatrix}1&0\\\\0&6\\end{bmatrix}$', '$\\begin{bmatrix}3&1\\\\1&2\\end{bmatrix}$'], answer: 0, cols: 4,
              sol: '换基不变的有迹（$3+2=5$）与行列式（$3\\cdot2-0=6$）。只有第一个两样都对，它正是 $A$ 在特征基下的样子（右图蓝线：$(1,0)$ 拉长 3 倍，$(1,-1)$ 拉长 2 倍）。第四个迹对了，行列式却是 5。' },
          ];
          let qi = 0, score = 0, revealed = false, DP = I2();
          const F = W.figure(fig, { title: '', legend: [['green', '$\\vec b_1$'], ['accent', '$\\vec b_2$'], ['gold', '$\\vec x$'], ['blue', '特征方向']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, plane({
            xmin: QS[0].view[0], xmax: QS[0].view[1], ymin: QS[0].view[2], ymax: QS[0].view[3], height: 380,
            draw(p) {
              const c = C(), q = QS[qi];
              if (q.P) {
                basisGrid(p, q.P);
                const xx = q.x || mv2(q.P, q.c);
                if (q.x || revealed) {
                  if (revealed) decomp(p, q.P, q.c || mv2(inv2(q.P), q.x));
                  LA.arrow(p, xx, { color: c.gold, width: 3 });
                  tipLabel(p, 'qx', '\\cx{\\vec x}', xx, { off: 18 });
                }
                basisArrows(p, q.P);
              } else if (q.kind === 'drag') {
                const B = inv2(DP) && Math.abs(det2(DP)) > 0.05 ? mul2(inv2(DP), mul2(q.A, DP)) : null;
                const diag = B && Math.abs(B[0][1]) < 1e-6 && Math.abs(B[1][0]) < 1e-6;
                if (revealed || diag) { const e = LA.eig2(q.A); [e.v1, e.v2].forEach(v => p.seg(-9 * v[0], -9 * v[1], 9 * v[0], 9 * v[1], { color: c.blue, width: 1.4, dash: [6, 5], alpha: 0.75 })); }
                basisGrid(p, DP, diag ? { color: c.blue } : {});
                const AP = mul2(q.A, DP);
                p.vec(0, 0, AP[0][0], AP[1][0], { color: c.violet, width: 1.8, head: 8, alpha: 0.7 });
                p.vec(0, 0, AP[0][1], AP[1][1], { color: c.violet, width: 1.8, head: 8, alpha: 0.7 });
                basisArrows(p, DP);
                if (B) p.texPx('qB', 'B=' + texM(B, { cell: (i, j, s) => (diag ? '\\ck{' + s + '}' : i !== j && Math.abs(B[i][j]) > 1e-6 ? '\\ct{' + s + '}' : s) }), 14, 14, { ax: 0, ay: 0, size: 16, bg: true });
                p.labelPx('紫色细箭头：A 把 b₁、b₂ 送到哪里', p.W - 14, p.H - 14, { size: 11, color: c.violet, align: 'right', bg: true });
              } else if (q.A) {
                for (let k = -8; k <= 8; k++) {
                  const a = mv2(q.A, [k, -8]), b = mv2(q.A, [k, 8]), a2 = mv2(q.A, [-8, k]), b2 = mv2(q.A, [8, k]);
                  p.seg(a[0], a[1], b[0], b[1], { color: c.ink2, width: 1, alpha: 0.35, glow: false });
                  p.seg(a2[0], a2[1], b2[0], b2[1], { color: c.ink2, width: 1, alpha: 0.35, glow: false });
                }
                if (revealed) { const e = LA.eig2(q.A); [e.v1, e.v2].forEach(vv => p.seg(-9 * vv[0], -9 * vv[1], 9 * vv[0], 9 * vv[1], { color: c.blue, width: 2, alpha: 0.85 })); }
                LA.basis(p, q.A, { labels: false });
                p.texPx('qA', 'A=' + texM(q.A), 14, 14, { ax: 0, ay: 0, size: 16, bg: true });
                p.labelPx('灰色网格：标准网格被 A 变形之后', p.W - 14, p.H - 14, { size: 11, color: c.muted, align: 'right', bg: true });
              }
            },
          }));
          p.handle({
            get: () => col(DP, 0), color: 'green', hidden: () => QS[qi].kind !== 'drag' || revealed,
            set: (px, py) => { const e = LA.eig2(QS[qi].A); const v = snapDir([U.clamp(snap(px), -2.6, 2.6), U.clamp(snap(py), -2, 2.2)], [e.v1, e.v2], 5).v; DP = fromCols(v, col(DP, 1)); p.request(); },
          });
          p.handle({
            get: () => col(DP, 1), color: 'accent', hidden: () => QS[qi].kind !== 'drag' || revealed,
            set: (px, py) => { const e = LA.eig2(QS[qi].A); const v = snapDir([U.clamp(snap(px), -2.6, 2.6), U.clamp(snap(py), -2, 2.2)], [e.v1, e.v2], 5).v; DP = fromCols(col(DP, 0), v); p.request(); },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function sync() { info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function load(i) {
            qi = i; revealed = false; DP = [[1, 0.4], [-0.5, 1]];
            const q = QS[i];
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题　' + U.esc(q.title);
            p.setView(...q.view);
            nextBtn.style.display = 'none';
            sync();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'z2c-quiz' + (q.cols === 4 ? ' z2c-q4' : '') });
            const lab = '**' + (i + 1) + '.**　' + q.q;
            if (q.kind === 'mc') {
              W.quiz(box, { q: lab, options: q.options, answer: q.answer, cols: q.cols === 4 ? null : 2, onResult: ok => finish(i, ok) });
            } else if (q.kind === 'num') {
              L.p(box, lab);
              const ni = W.numInput(box, {
                label: '$c_1=$', answer: q.answer, tol: 1e-6,
                noText: () => '✗ 再算算：$P^{-1}=\\frac1{\\det P}\\begin{bmatrix}d&-b\\\\-c&a\\end{bmatrix}$'.replace(/\$([^$]+)\$/, (_, m) => U.tex(m)),
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { ni.input.disabled = true; ni.querySelector('button').disabled = true; ni.querySelector('.ni-fb').innerHTML = '✗ 答案是 2'; finish(i, false); }
                },
              });
            } else {
              L.p(box, lab);
              let tries = 0;
              const fb = el('span', { class: 'small' });
              const btn = W.btn('确认', () => {
                const B = inv2(DP) && Math.abs(det2(DP)) > 0.05 ? mul2(inv2(DP), mul2(q.A, DP)) : null;
                const ok = B && Math.abs(B[0][1]) < 1e-6 && Math.abs(B[1][0]) < 1e-6;
                tries++;
                if (ok) { btn.disabled = true; fb.textContent = '✓ 对角了'; fb.style.color = 'var(--green)'; finish(i, tries === 1); }
                else if (tries < 2) { fb.innerHTML = '✗ 还不是对角的。提示：试试 $(1,1)$ 与 $(1,-1)$ 这两个方向。'.replace(/\$([^$]+)\$/g, (_, m) => U.tex(m)); fb.style.color = 'var(--accent)'; }
                else { btn.disabled = true; DP = [[1, 1], [1, -1]]; fb.textContent = '✗ 已把基摆到正确的方向'; fb.style.color = 'var(--accent)'; finish(i, false); }
              }, { small: true });
              box.appendChild(el('div', { class: 'btn-row' }, btn, fb));
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            revealed = true; sync();
            const q = QS[i], els = [W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: q.sol })];
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          function go(i) { load(i); const box = ask(i); if (!ctx.more([box])) text.appendChild(box); }
          function result() {
            const stars = score >= 5 ? 3 : score >= 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '五题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '换基的来回已经很熟了。' : '记住一句话：$P$ 的列是新基；新坐标乘 $P$ 回到标准坐标，反过来乘 $P^{-1}$。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：换一组基',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到网页排名。序章把排名写成了 $M\\vec x=\\vec x$：一个被投票矩阵乘了以后**不变**的向量。',
              '这一章换了个角度看矩阵：同一个变换，换一组基，就换一副面孔 $B=P^{-1}AP$。有一组基最省事——变换在其中只沿坐标轴各自伸缩，$B$ 是对角矩阵。',
              '"两个网站的访问流"已经露出了端倪：在那组基里，矩阵沿一条方向**乘了不变**（倍数是 1），那条方向就是排名；另一个方向每乘一次就缩一截。找出这组基——特征向量——是接下来几章的事。',
            ],
            notes: [
              '**坐标** = 用基把向量凑出来的组合系数：$\\vec x=c_1\\vec b_1+c_2\\vec b_2$。标准坐标只是标准基下的坐标。',
              '**换基矩阵** $P=[\\,\\vec b_1\\ \\vec b_2\\,]$：$\\vec x=P\\vec c$，$\\vec c=P^{-1}\\vec x$。$P$ 的列是新基，乘 $P$ 是"翻译回标准坐标"。',
              '**相似**：同一个变换在新基下的矩阵 $B=P^{-1}AP$（翻译、作用、翻译回来）。基选在特征方向上，$B$ 是对角的。',
              '**反着变**：基拉长 2 倍，坐标缩成一半；基逆时针转，坐标顺时针转（逆变）。',
              '**多项式的坐标**：$\\mathcal P_3$ 里 $[p]=(a_0,a_1,a_2,a_3)$；按 $(1+x)^k$ 展开，换基矩阵是杨辉三角。求导 $D$ 是线性变换，矩阵只在对角线上方有 1、2、3，$D^4=0$。',
              '**换基不变**：向量的长度（正交基之间）、变换的行列式与迹；$\\operatorname{tr}A=\\lambda_1+\\lambda_2$，$\\det A=\\lambda_1\\lambda_2$。',
              '应用：2000 国家大地坐标系（2008 年 7 月 1 日启用）；曼哈顿网格偏北 29°；电视与 JPEG 的亮度—色差 $Y=0.299R+0.587G+0.114B$；晶体的分数坐标与米勒指数。',
            ],
            next: '第二章：方向不变。几乎每个向量都会被矩阵转开，只有少数方向不转、只伸缩——特征向量 $A\\vec v=\\lambda\\vec v$。排名向量，就是投票矩阵的一个特征向量。',
          });
        },
      },
    ],
  });
})();
