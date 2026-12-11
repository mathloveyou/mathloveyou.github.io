/* =========================================================
   LA —— 《纵横》卷一（变换）各章共用的小工具
   ---------------------------------------------------------
   数值：eye、T、mul、mv、add、sub、scale、dot、norm、det、inv、solve、rank、elim（记录每一步的高斯消元）
         rot2、rotX、rotY、rotZ、lerpM、fmt、frac
   排版：texMat、texVec（列可以带色彩宏：第一列 \ci 绿、第二列 \cj 朱、第三列 \ck 蓝）
   二维：grid（变换后的网格）、basis（î、ĵ 的像）、arrow、unitSquare（单位正方形的像，按行列式符号上色）
   三维：cam（正交投影相机）、line3、poly3、dot3、arrow3、axes3、box3（单位立方体的像）、globe（经纬线地球）
   定位：GPS（终章用的一组示意数据：北京上空的 5 颗卫星、0.6 毫秒钟差、伪距、线性化后的 4×4 方程组）
         ecef、latlon、enuBasis
   三维约定：x 向右、y 向纸里、z 向上；相机 yaw 绕 z 轴转，pitch 是俯视角（0 侧视，π/2 正上方）。
   颜色约定：î / 第一列 green，ĵ / 第二列 accent，k̂ / 第三列 blue，输入向量 x gold，输出 / 结果 b violet。
   ========================================================= */
(function () {
  'use strict';
  const LA = window.LA = {};
  const C = () => Theme.c;

  /* ---------- 数值 ---------- */
  LA.eye = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  LA.T = A => A[0].map((_, j) => A.map(r => r[j]));
  /** 矩阵 × 矩阵；B 是一维数组时按矩阵 × 向量 */
  LA.mul = (A, B) => (Array.isArray(B[0]) ? A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0))) : LA.mv(A, B));
  LA.mv = (A, v) => A.map(r => r.reduce((s, a, k) => s + a * v[k], 0));
  LA.add = (a, b) => (Array.isArray(a[0]) ? a.map((r, i) => r.map((v, j) => v + b[i][j])) : a.map((v, i) => v + b[i]));
  LA.sub = (a, b) => (Array.isArray(a[0]) ? a.map((r, i) => r.map((v, j) => v - b[i][j])) : a.map((v, i) => v - b[i]));
  LA.scale = (a, k) => (Array.isArray(a[0]) ? a.map(r => r.map(v => v * k)) : a.map(v => v * k));
  LA.dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  LA.norm = a => Math.sqrt(LA.dot(a, a));
  LA.cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /** 行列式（部分主元消元，任意 n） */
  LA.det = function (A) {
    const n = A.length;
    if (n === 1) return A[0][0];
    if (n === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
    const M = A.map(r => r.slice());
    let d = 1;
    for (let k = 0; k < n; k++) {
      let p = k;
      for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
      if (Math.abs(M[p][k]) < 1e-14) return 0;
      if (p !== k) { [M[k], M[p]] = [M[p], M[k]]; d = -d; }
      d *= M[k][k];
      for (let i = k + 1; i < n; i++) { const f = M[i][k] / M[k][k]; for (let j = k; j < n; j++) M[i][j] -= f * M[k][j]; }
    }
    return d;
  };
  /** 解 A x = b（部分主元）；奇异时返回 null */
  LA.solve = function (A, b) {
    const n = A.length, M = A.map((r, i) => [...r, b[i]]);
    for (let k = 0; k < n; k++) {
      let p = k;
      for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
      if (Math.abs(M[p][k]) < 1e-12) return null;
      [M[k], M[p]] = [M[p], M[k]];
      for (let i = k + 1; i < n; i++) { const f = M[i][k] / M[k][k]; for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j]; }
    }
    const x = new Array(n);
    for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
    return x;
  };
  /** 逆矩阵（高斯—若尔当）；奇异时返回 null */
  LA.inv = function (A) {
    const n = A.length, M = A.map((r, i) => [...r, ...LA.eye(n)[i]]);
    for (let k = 0; k < n; k++) {
      let p = k;
      for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
      if (Math.abs(M[p][k]) < 1e-12) return null;
      [M[k], M[p]] = [M[p], M[k]];
      const pv = M[k][k];
      for (let j = 0; j < 2 * n; j++) M[k][j] /= pv;
      for (let i = 0; i < n; i++) if (i !== k) { const f = M[i][k]; for (let j = 0; j < 2 * n; j++) M[i][j] -= f * M[k][j]; }
    }
    return M.map(r => r.slice(n));
  };
  /** 秩（容差 tol，相对于最大元素） */
  LA.rank = function (A, tol = 1e-9) {
    const M = A.map(r => r.slice()), m = M.length, n = M[0].length;
    const big = Math.max(1e-300, ...M.flat().map(Math.abs));
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r;
      for (let i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
      if (Math.abs(M[p][c]) <= tol * big) continue;
      [M[r], M[p]] = [M[p], M[r]];
      for (let i = r + 1; i < m; i++) { const f = M[i][c] / M[r][c]; for (let j = c; j < n; j++) M[i][j] -= f * M[r][j]; }
      r++;
    }
    return r;
  };
  /**
   * 记录每一步的高斯消元（不换行，除非主元为 0），用来做动画和"纸带"。
   * 输入增广矩阵 M（m 行，最后一列是右边）。返回 { steps, rank, x, M }：
   *   steps[k] = { op: 'swap' | 'add' | 'scale', i, j, f, before, after, text }
   *     swap：交换第 i、j 行；add：第 i 行加上第 j 行的 f 倍；scale：第 i 行乘 f
   *   o.reduce = true 时继续向上消、把主元化成 1（若尔当），x 为解（唯一解时）。
   */
  LA.elim = function (M0, o = {}) {
    const M = M0.map(r => r.slice()), m = M.length, n = M[0].length - 1;
    const steps = [];
    const snap = () => M.map(r => r.slice());
    const rowName = i => '第 ' + (i + 1) + ' 行';
    const piv = [];
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = -1;
      for (let i = r; i < m; i++) if (Math.abs(M[i][c]) > 1e-12) { p = i; break; }
      if (p < 0) continue;
      if (p !== r) { const before = snap(); [M[r], M[p]] = [M[p], M[r]]; steps.push({ op: 'swap', i: r, j: p, before, after: snap(), text: '交换' + rowName(r) + '和' + rowName(p) }); }
      for (let i = r + 1; i < m; i++) {
        if (Math.abs(M[i][c]) < 1e-12) continue;
        const f = -M[i][c] / M[r][c], before = snap();
        for (let j = c; j <= n; j++) M[i][j] += f * M[r][j];
        M[i][c] = 0;
        steps.push({ op: 'add', i, j: r, f, before, after: snap(), text: rowName(i) + '加上' + rowName(r) + '的 ' + LA.frac(f) + ' 倍' });
      }
      piv.push([r, c]);
      r++;
    }
    if (o.reduce) {
      for (let k = piv.length - 1; k >= 0; k--) {
        const [pr, pc] = piv[k];
        if (Math.abs(M[pr][pc] - 1) > 1e-12) {
          const f = 1 / M[pr][pc], before = snap();
          for (let j = pc; j <= n; j++) M[pr][j] *= f;
          steps.push({ op: 'scale', i: pr, f, before, after: snap(), text: rowName(pr) + '乘 ' + LA.frac(f) });
        }
        for (let i = 0; i < pr; i++) {
          if (Math.abs(M[i][pc]) < 1e-12) continue;
          const f = -M[i][pc], before = snap();
          for (let j = pc; j <= n; j++) M[i][j] += f * M[pr][j];
          M[i][pc] = 0;
          steps.push({ op: 'add', i, j: pr, f, before, after: snap(), text: rowName(i) + '加上' + rowName(pr) + '的 ' + LA.frac(f) + ' 倍' });
        }
      }
    }
    let x = null;
    if (piv.length === n && n === m) {
      x = new Array(n);
      for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
    }
    return { steps, rank: piv.length, pivots: piv, x, M };
  };
  /** 二维旋转（弧度） */
  LA.rot2 = t => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
  LA.rotX = t => [[1, 0, 0], [0, Math.cos(t), -Math.sin(t)], [0, Math.sin(t), Math.cos(t)]];
  LA.rotY = t => [[Math.cos(t), 0, Math.sin(t)], [0, 1, 0], [-Math.sin(t), 0, Math.cos(t)]];
  LA.rotZ = t => [[Math.cos(t), -Math.sin(t), 0], [Math.sin(t), Math.cos(t), 0], [0, 0, 1]];
  /** 两个矩阵之间线性插值（变换动画：从 I 渐变到 A） */
  LA.lerpM = (A, B, t) => A.map((r, i) => r.map((v, j) => v + (B[i][j] - v) * t));
  /** 数字格式：去掉多余的 0，−0 显示为 0 */
  LA.fmt = function (x, d = 2) {
    if (!isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : '—';
    let s = (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('-', '−');
  };
  /** 小分母的分数（|分母| ≤ maxDen），找不到时退回小数 */
  LA.frac = function (x, maxDen = 12, d = 3) {
    if (!isFinite(x)) return LA.fmt(x);
    for (let q = 1; q <= maxDen; q++) {
      const p = Math.round(x * q);
      if (Math.abs(p / q - x) < 1e-9) {
        if (q === 1) return LA.fmt(p, 0);
        return (p < 0 ? '−' : '') + Math.abs(p) + '/' + q;
      }
    }
    return LA.fmt(x, d);
  };
  /** TeX 用的数字：分数写成 \tfrac */
  LA.texNum = function (x, o = {}) {
    const s = o.dec != null ? LA.fmt(x, o.dec) : LA.frac(x, o.maxDen || 12, o.d || 3);
    const m = s.match(/^(−?)(\d+)\/(\d+)$/);
    const t = m ? m[1] + '\\tfrac{' + m[2] + '}{' + m[3] + '}' : s;
    return t.replace('−', '-');
  };

  /* ---------- 排版 ---------- */
  const COLM = ['\\ci', '\\cj', '\\ck', '\\cx', '\\cb'];
  /**
   * 矩阵的 TeX。o: { color: true（各列按 î ĵ k̂ 上色）| ['\\ci', null, …], dec, maxDen, aug（在第 aug 列前画竖线）, hl: [i, j]（高亮一格，朱色） }
   */
  LA.texMat = function (A, o = {}) {
    const n = A[0].length;
    // 增广矩阵：竖线右边的一列是右边 b（紫），不跟着未知数的列色走
    const cols = o.color === true ? COLM.slice(0, n).map((m, j) => (o.aug != null && j >= o.aug ? '\\cb' : m)) : (o.color || []);
    const spec = o.aug != null ? 'c'.repeat(o.aug) + '|' + 'c'.repeat(n - o.aug) : 'c'.repeat(n);
    const rows = A.map((r, i) => r.map((v, j) => {
      let t = LA.texNum(v, o);
      if (o.hl && o.hl[0] === i && o.hl[1] === j) return '\\ct{' + t + '}';
      if (o.rowColor && o.rowColor[i]) return o.rowColor[i] + '{' + t + '}';
      return cols[j] ? cols[j] + '{' + t + '}' : t;
    }).join(' & ')).join(' \\\\ ');
    return '\\left[\\begin{array}{' + spec + '}' + rows + '\\end{array}\\right]';
  };
  /** 列向量的 TeX；color 是宏名（如 '\\cx'）或空 */
  LA.texVec = function (v, color, o = {}) {
    const body = v.map(x => LA.texNum(x, o)).join(' \\\\ ');
    const t = '\\begin{bmatrix}' + body + '\\end{bmatrix}';
    return color ? color + '{' + t + '}' : t;
  };

  /* ---------- 二维（画在 Plot 上，世界坐标） ---------- */
  /**
   * 变换后的网格：把整数格线经 2×2 矩阵 M 送过去。
   * o: { range（格线条数的一半，默认按视窗估计）, color, alpha, width, step, axes（是否加粗两条轴线）}
   */
  LA.grid = function (p, M, o = {}) {
    const c = C();
    const R = o.range || Math.ceil(Math.max(Math.abs(p.v.xmin), Math.abs(p.v.xmax), Math.abs(p.v.ymin), Math.abs(p.v.ymax)) * 2.2) + 2;
    const step = o.step || 1, col = o.color || c.blue, al = o.alpha != null ? o.alpha : 0.45, w = o.width || 1;
    const P = (x, y) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y];
    for (let k = -R; k <= R; k += step) {
      const axis = Math.abs(k) < 1e-9;
      const a1 = P(k, -R), a2 = P(k, R), b1 = P(-R, k), b2 = P(R, k);
      const oo = { color: axis && o.axes !== false ? c.ink2 : col, width: axis && o.axes !== false ? w * 1.5 : w, alpha: axis ? Math.min(1, al * 1.6) : al, glow: false };
      p.seg(a1[0], a1[1], a2[0], a2[1], oo);
      p.seg(b1[0], b1[1], b2[0], b2[1], oo);
    }
  };
  /** î、ĵ 的像（矩阵的两列），从原点出发；o: { width, labels（true 时标 î ĵ）, alpha } */
  LA.basis = function (p, M, o = {}) {
    const c = C(), w = o.width || 3;
    p.vec(0, 0, M[0][0], M[1][0], { color: c.green, width: w, alpha: o.alpha });
    p.vec(0, 0, M[0][1], M[1][1], { color: c.accent, width: w, alpha: o.alpha });
    if (o.labels !== false) {
      p.label('î', M[0][0], M[1][0], { dx: 10, dy: -8, size: 16, color: c.green, bg: true });
      p.label('ĵ', M[0][1], M[1][1], { dx: 10, dy: -8, size: 16, color: c.accent, bg: true });
    }
  };
  /** 从 (x0, y0)（默认原点）出发的向量 v；o 同 p.vec，另有 label */
  LA.arrow = function (p, v, o = {}) {
    const x0 = o.from ? o.from[0] : 0, y0 = o.from ? o.from[1] : 0;
    p.vec(x0, y0, v[0], v[1], Object.assign({ color: C().gold, width: 2.6 }, o));
    if (o.label) p.label(o.label, x0 + v[0], y0 + v[1], Object.assign({ dx: 10, dy: -10, size: 15, color: o.color || C().gold, bg: true, math: o.math }, o.labelOpts || {}));
  };
  /** 单位正方形的像（平行四边形）：行列式为正蓝、为负朱，面积越小越淡 */
  LA.unitSquare = function (p, M, o = {}) {
    const c = C(), d = M[0][0] * M[1][1] - M[0][1] * M[1][0];
    const col = o.color || (d >= 0 ? 'blue' : 'accent');
    const pts = [[0, 0], [M[0][0], M[1][0]], [M[0][0] + M[0][1], M[1][0] + M[1][1]], [M[0][1], M[1][1]]];
    p.poly(pts, { fill: Theme.a(col, o.fillAlpha != null ? o.fillAlpha : 0.22), color: Theme.a(col, 0.8), width: 1.2, glow: false });
    return d;
  };

  /* ---------- 三维 ---------- */
  /**
   * 正交投影相机。o: { yaw, pitch, scale（每单位多少像素）, cx, cy（画布上的原点，像素）}
   * 返回 { P(x, y, z) → [px, py, depth], o }；depth 越大越靠近观者。
   */
  LA.cam = function (o = {}) {
    const yaw = o.yaw != null ? o.yaw : -0.6, pitch = o.pitch != null ? o.pitch : 0.42;
    const cy0 = Math.cos(yaw), sy0 = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const sc = o.scale || 80, cx = o.cx || 0, cy = o.cy || 0;
    return {
      o: { yaw, pitch, scale: sc, cx, cy },
      P(x, y, z) {
        const xr = x * cy0 - y * sy0, yr = x * sy0 + y * cy0;
        const v = z * cp + yr * sp;
        const d = -yr * cp + z * sp;
        return [cx + xr * sc, cy - v * sc, d];
      },
    };
  };
  /** 在 draw(p) 里按画布大小建相机：o 同 LA.cam，另有 fit（场景半径，世界单位）与 center（[x,y,z]） */
  LA.camFit = function (p, view, o = {}) {
    const r = o.fit || 3;
    const sc = Math.min(p.W, p.H) / (2.3 * r);
    const cam0 = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: 0, cy: 0 });
    const ce = o.center ? cam0.P(...o.center) : [0, 0];
    return LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: p.W / 2 - ce[0], cy: p.H / 2 - ce[1] + (o.dy || 0) });
  };
  /** 拖动画布旋转视角：view 是 { yaw, pitch }，会被直接修改 */
  LA.orbit = function (p, view, o = {}) {
    let last = null;
    p.pointer({
      down: (x, y, e) => { last = [e.clientX, e.clientY]; return true; },
      move: (x, y, pressed, e) => {
        if (!last || !pressed) return;
        view.yaw += (e.clientX - last[0]) * 0.01;
        view.pitch = U.clamp(view.pitch + (e.clientY - last[1]) * 0.008, o.minPitch != null ? o.minPitch : -0.2, o.maxPitch != null ? o.maxPitch : 1.45);
        last = [e.clientX, e.clientY];
        p.request();
        o.onChange && o.onChange();
      },
      up: () => { last = null; },
    });
  };
  LA.line3 = function (p, cam, pts, o = {}) {
    if (pts.length < 2) return;
    const c = p.ctx;
    c.beginPath();
    pts.forEach((q, i) => { const [x, y] = cam.P(q[0], q[1], q[2]); if (i) c.lineTo(x, y); else c.moveTo(x, y); });
    if (o.close) c.closePath();
    p._stroke(o, C().ink2, o.width || 1.4);
  };
  LA.poly3 = function (p, cam, pts, o = {}) {
    if (pts.length < 3) return;
    const c = p.ctx;
    c.beginPath();
    pts.forEach((q, i) => { const [x, y] = cam.P(q[0], q[1], q[2]); if (i) c.lineTo(x, y); else c.moveTo(x, y); });
    c.closePath();
    if (o.fill) { c.globalAlpha = (o.fillAlpha != null ? o.fillAlpha : 0.25) * p.ga; c.fillStyle = o.fill; c.fill(); c.globalAlpha = 1; }
    if (o.color) p._stroke(o, o.color, o.width || 1.2);
  };
  LA.dot3 = function (p, cam, x, y, z, o = {}) {
    const [px, py] = cam.P(x, y, z);
    return p.dot(p.ix(px), p.iy(py), o);
  };
  /** 三维箭头：从 a 到 b（屏幕上画箭头头部）；o: { color, width, head, label, labelOpts } */
  LA.arrow3 = function (p, cam, a, b, o = {}) {
    const A = cam.P(a[0], a[1], a[2]), B = cam.P(b[0], b[1], b[2]);
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (L < 0.5) return;
    p.seg(p.ix(A[0]), p.iy(A[1]), p.ix(B[0]), p.iy(B[1]), Object.assign({ arrow: true, width: 2.4 }, o, { head: Math.min(o.head || 10, L * 0.7) }));
    if (o.label) p.labelPx(o.label, B[0] + 8, B[1] - 8, Object.assign({ size: 15, color: o.color, bg: true }, o.labelOpts || {}));
  };
  /** 三条坐标轴（x 绿、y 朱、z 蓝，对应 î ĵ k̂ 的方向）；o: { len, labels: ['x','y','z'], alpha, mono（全灰）, colors } */
  LA.axes3 = function (p, cam, o = {}) {
    const c = C(), L = o.len || 2, al = o.alpha != null ? o.alpha : 0.55;
    const labs = o.labels || ['x', 'y', 'z'];
    const cols = o.mono ? [c.ink2, c.ink2, c.ink2] : (o.colors || [c.green, c.accent, c.blue]);   // o.mono：三条轴都用灰色（卷三、附卷里绿朱另有含义时）
    [[cols[0], [L, 0, 0]], [cols[1], [0, L, 0]], [cols[2], [0, 0, L]]].forEach(([col, e], i) => {
      LA.line3(p, cam, [[-e[0] * (o.neg ? 1 : 0), -e[1] * (o.neg ? 1 : 0), -e[2] * (o.neg ? 1 : 0)], e], { color: col, width: 1.1, alpha: al, glow: false });
      const [x, y] = cam.P(e[0] * 1.06, e[1] * 1.06, e[2] * 1.06);
      if (labs[i]) p.labelPx(labs[i], x, y, { size: 13, color: col, align: 'center' });
    });
  };
  /** 单位立方体经 3×3 矩阵 M 的像（平行六面体）；o: { color, fill, fillAlpha } */
  LA.box3 = function (p, cam, M, o = {}) {
    const c = C(), V = [];
    for (let k = 0; k < 8; k++) V.push(LA.mv(M, [k & 1, (k >> 1) & 1, (k >> 2) & 1]));
    const F = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]];
    const col = o.color || c.blue;
    F.forEach(f => LA.poly3(p, cam, f.map(i => V[i]), { fill: o.fill || col, fillAlpha: o.fillAlpha != null ? o.fillAlpha : 0.07, color: col, width: 1, alpha: 0.7, glow: false }));
    return V;
  };
  /** 经纬线地球（球心在原点，半径 R）；o: { color, lat（纬线条数）, lon（经线条数）, alpha } */
  LA.globe = function (p, cam, R, o = {}) {
    const c = C(), col = o.color || c.ink2, al = o.alpha != null ? o.alpha : 0.32, N = 72;
    const front = q => { const d = cam.P(q[0], q[1], q[2])[2], d0 = cam.P(0, 0, 0)[2]; return d >= d0; };
    const draw = pts => {
      for (const want of [false, true]) {
        const ctx = p.ctx; ctx.beginPath(); let pen = false;
        pts.forEach(q => {
          const [x, y] = cam.P(q[0], q[1], q[2]);
          if (front(q) === want) { if (pen) ctx.lineTo(x, y); else { ctx.moveTo(x, y); pen = true; } } else pen = false;
        });
        p._stroke({ color: col, width: 1, alpha: al * (want ? 1 : 0.35), glow: false }, col, 1);
      }
    };
    const nl = o.lat || 5, nm = o.lon || 12;
    for (let i = -nl + 1; i < nl; i++) {
      const la = i / nl * Math.PI / 2, pts = [];
      for (let k = 0; k <= N; k++) { const lo = k / N * Math.PI * 2; pts.push([R * Math.cos(la) * Math.cos(lo), R * Math.cos(la) * Math.sin(lo), R * Math.sin(la)]); }
      draw(pts);
    }
    for (let j = 0; j < nm; j++) {
      const lo = j / nm * Math.PI * 2, pts = [];
      for (let k = 0; k <= N; k++) { const la = -Math.PI / 2 + k / N * Math.PI; pts.push([R * Math.cos(la) * Math.cos(lo), R * Math.cos(la) * Math.sin(lo), R * Math.sin(la)]); }
      draw(pts);
    }
    // 轮廓
    const o2 = cam.P(0, 0, 0);
    p.ctx.beginPath(); p.ctx.arc(o2[0], o2[1], R * cam.o.scale, 0, Math.PI * 2);
    p._stroke({ color: col, width: 1.2, alpha: Math.min(1, al * 1.8), glow: false }, col, 1.2);
  };

  /* ---------- 定位 ---------- */
  const D2R = Math.PI / 180;
  /** 球形地球（半径 R）上纬度、经度（度）对应的地心坐标；单位跟着 R 走 */
  LA.ecef = (lat, lon, R) => [R * Math.cos(lat * D2R) * Math.cos(lon * D2R), R * Math.cos(lat * D2R) * Math.sin(lon * D2R), R * Math.sin(lat * D2R)];
  LA.latlon = X => ({ lat: Math.asin(X[2] / LA.norm(X)) / D2R, lon: Math.atan2(X[1], X[0]) / D2R, r: LA.norm(X) });
  /** 某地的"东、北、天"三个单位向量（地心坐标里） */
  LA.enuBasis = function (lat, lon) {
    const a = lat * D2R, b = lon * D2R;
    return {
      E: [-Math.sin(b), Math.cos(b), 0],
      N: [-Math.sin(a) * Math.cos(b), -Math.sin(a) * Math.sin(b), Math.cos(a)],
      U: [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)],
    };
  };
  /**
   * 终章的示意数据（单位：千公里 Mm；球形地球，不是某一时刻的真实星历）：
   *   接收机在北京（39.9042°N，116.4074°E），手机时钟快了 0.6 毫秒（钟差 b = c·δt ≈ 0.179875 Mm ≈ 180 km）；
   *   5 颗卫星都在半径 26.56 Mm 的轨道上（离地约 20 200 km），按方位角 / 仰角摆在天上，坐标取到 0.001 Mm（1 km）。
   *   伪距 ρᵢ = |sᵢ − x| + b。第 2–5 个方程各减去第 1 个，得到关于 (x, y, z, b) 的 4×4 线性方程组。
   */
  LA.GPS = (function () {
    const R = 6.371, RS = 26.56, CKM = 299792.458;
    const home = { name: '北京', lat: 39.9042, lon: 116.4074 };
    const X = LA.ecef(home.lat, home.lon, R);
    const B = LA.enuBasis(home.lat, home.lon);
    const azel = [[35, 68], [115, 40], [200, 28], [280, 47], [330, 18]];
    const sats = azel.map(([az, el]) => {
      const A = az * D2R, E = el * D2R;
      const u = LA.add(LA.add(LA.scale(B.E, Math.cos(E) * Math.sin(A)), LA.scale(B.N, Math.cos(E) * Math.cos(A))), LA.scale(B.U, Math.sin(E)));
      const bq = LA.dot(X, u), cq = LA.dot(X, X) - RS * RS, r = -bq + Math.sqrt(bq * bq - cq);
      return LA.add(X, LA.scale(u, r)).map(v => Math.round(v * 1000) / 1000);
    });
    const dt = 0.6e-3, b = CKM * dt / 1000;
    const rho = sats.map(s => LA.norm(LA.sub(s, X)) + b);
    /** 线性化：第 i 个减第 1 个（i = 2…n）。返回 { A, y }，未知数顺序 (x, y, z, b) */
    function linear(sv = sats, rv = rho) {
      const A = [], y = [], s1 = sv[0];
      for (let i = 1; i < sv.length; i++) {
        const s = sv[i];
        A.push([...LA.scale(LA.sub(s, s1), 2), -2 * (rv[i] - rv[0])]);
        y.push(LA.dot(s, s) - LA.dot(s1, s1) - rv[i] * rv[i] + rv[0] * rv[0]);
      }
      return { A, y };
    }
    return {
      R, RS, C: CKM, home, X, enu: B, azel, sats, dt, b, rho, linear,
      /** 解出 (x, y, z, b)；rv 可以换成带误差的伪距 */
      solve(rv = rho) { const L = linear(sats, rv); return LA.solve(L.A, L.y); },
    };
  })();
})();
