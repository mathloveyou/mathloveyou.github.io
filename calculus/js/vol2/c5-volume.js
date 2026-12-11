/* =========================================================
   卷二 · 第五章 · 一片一片（体积：截面、圆盘与壳层）
   幕：
   1 开普勒的酒桶（续）（叙事）
   2 截面积的积分（讲解）                  → 卡：截面法
   3 阿基米德的墓碑（证明）                → 卡：球
   4 圆盘法（讲解）                        → 卡：圆盘法
   5 CT 怎样算体积（应用 · 医学影像）
   6 壳层法（讲解）                        → 卡：壳层法
   7 钟形山（探索）
   8 餐巾环（趣题）
   9 体积挑战（挑战，3 星）
  10 里程碑：一层一层的壳（收获）
   ＋ 长镜头「切片与壳层」插在第 6 幕之后（js/vol2/films/g5-volume.js）
   ---------------------------------------------------------
   色彩：蓝 截面积 A(x)、半径 f(x)、壳高 h(r)、被量的立体；金 x、Δx、dx、片厚、r、dr；
         紫 累积的体积 V；朱 当前这一片 / 这一层、被减去的部分。
   三维：V2.cam 正交投影，拖动画布转动视角；线框前实后虚（下面的小工具）。
   这些三维小工具挂在章节对象上（Book.byId('volume').kit），长镜头也用它们。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TAU = Math.PI * 2;
  const bell = r => Math.exp(-r * r);
  const VB = R => Math.PI * (1 - Math.exp(-R * R));          // 钟形山半径 R 以内的体积

  Book.card({ id: 'i5-slice', chapter: 'volume', name: '截面法', formula: 'V=\\int_a^b A(x)\\,dx', desc: '把立体切成薄片：体积是截面积的积分。每个高度的截面积都相等，体积就相等（卡瓦列里原理）。' });
  Book.card({ id: 'i5-disk', chapter: 'volume', name: '圆盘法', formula: 'V=\\int_a^b \\pi f(x)^2\\,dx', desc: '曲线绕 $x$ 轴旋转：每个截面都是半径 $f(x)$ 的圆。' });
  Book.card({ id: 'i5-shell', chapter: 'volume', name: '壳层法', formula: 'V=\\int 2\\pi r\\,h(r)\\,dr', desc: '绕竖直轴旋转：剥成一层层圆柱壳，每一层摊平是 $2\\pi r\\times h(r)\\times dr$ 的薄板。' });
  Book.card({ id: 'i5-sphere', chapter: 'volume', name: '球', formula: 'V=\\tfrac43\\pi R^3', desc: '阿基米德：球的体积是外切圆柱的 $\\tfrac23$。' });

  /* =========================================================
     三维小工具：建立在 V2.cam 之上，画在 Plot 的画布上（像素坐标）。
     约定同 V2：x 向右、y 向纸里、z 向上。
     ========================================================= */
  /** 指向观者的单位向量 */
  const eye = cam => { const { yaw, pitch } = cam.o, cp = Math.cos(pitch); return [-Math.sin(yaw) * cp, -Math.cos(yaw) * cp, Math.sin(pitch)]; };
  const dotv = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** 绕 ax 轴（'x' 或 'z'）的圆（或椭圆，第二个半轴 r2）上的点：轴向坐标 s、角 t；at 是整体平移 */
  function circ(ax, s, r, t, at, r2) {
    const u = r * Math.cos(t), w = (r2 != null ? r2 : r) * Math.sin(t);
    const q = ax === 'x' ? [s, u, w] : [u, w, s];
    if (at) { q[0] += at[0]; q[1] += at[1]; q[2] += at[2]; }
    return q;
  }
  /** 圆周上正对观者的角 phi（|t − phi| < π/2 是前半）；va：视线在轴向上的分量 */
  function facing(cam, ax, r = 1, r2 = r) {
    const v = eye(cam);
    return ax === 'x' ? { phi: Math.atan2(v[2] / r2, v[1] / r), va: v[0] } : { phi: Math.atan2(v[1] / r2, v[0] / r), va: v[2] };
  }
  /** 沿三维点列走路径（只建路径）；cont 为真时接着上一段画 */
  function trace(p, cam, pts, cont) {
    const c = p.ctx;
    for (let i = 0; i < pts.length; i++) {
      const s = cam.P(pts[i][0], pts[i][1], pts[i][2]);
      if (i === 0 && !cont) c.moveTo(s[0], s[1]); else c.lineTo(s[0], s[1]);
    }
  }
  function arcPts(ax, s, r, t0, t1, at, r2) {
    const n = Math.max(6, Math.ceil(Math.abs(t1 - t0) * 15)), out = [];
    for (let i = 0; i <= n; i++) out.push(circ(ax, s, r, t0 + (t1 - t0) * i / n, at, r2));
    return out;
  }
  const line = (p, col, w, a, o) => p._stroke({ color: col, width: w, alpha: a, glow: o ? o.glow : false, dash: o ? o.dash : null }, col, w);
  const paint = (p, col, a, rule) => { const c = p.ctx; c.globalAlpha = a * p.ga; c.fillStyle = col; c.fill(rule || 'nonzero'); c.globalAlpha = 1; };

  /** 三维折线：按 front(q) 分前后两层，前实后虚；o.pass 为 'back' / 'front' 时只描其中一层 */
  function split3(p, cam, pts, front, o) {
    const c = p.ctx, pr = pts.map(q => cam.P(q[0], q[1], q[2])), fr = pts.map(front);
    const w = o.width || 1, al = o.alpha != null ? o.alpha : 0.9, bk = o.back != null ? o.back : 0.3;
    for (const want of [false, true]) {
      if ((o.pass === 'back' && want) || (o.pass === 'front' && !want)) continue;
      c.beginPath();
      let pen = false;
      for (let i = 0; i < pr.length; i++) {
        if (fr[i] === want) { if (pen) c.lineTo(pr[i][0], pr[i][1]); else { c.moveTo(pr[i][0], pr[i][1]); pen = true; } }
        else if (pen) { c.lineTo(pr[i][0], pr[i][1]); pen = false; }
      }
      line(p, o.color, w, al * (want ? 1 : bk), want ? o : null);
    }
  }
  /** 一圈截面的边：前半实、后半淡。o: { color, width, alpha, back, at, r2, fill, fillAlpha, pass } */
  function ring(p, cam, ax, s, r, o = {}) {
    if (!(r > 1e-6)) return;
    const c = p.ctx, r2 = o.r2 != null ? o.r2 : r, F = facing(cam, ax, r, r2), col = o.color || C().blue;
    const w = o.width || 1, al = o.alpha != null ? o.alpha : 0.9, bk = o.back != null ? o.back : 0.3;
    const ta = F.phi - Math.PI / 2;
    if (o.fill && o.pass !== 'back') { c.beginPath(); trace(p, cam, arcPts(ax, s, r, 0, TAU, o.at, r2)); c.closePath(); paint(p, o.fill, o.fillAlpha != null ? o.fillAlpha : 0.15); }
    if (o.pass !== 'front') { c.beginPath(); trace(p, cam, arcPts(ax, s, r, ta + Math.PI, ta + TAU, o.at, r2)); line(p, col, w, al * bk); }
    if (o.pass !== 'back') { c.beginPath(); trace(p, cam, arcPts(ax, s, r, ta, ta + Math.PI, o.at, r2)); line(p, col, w, al, o); }
  }
  /**
   * 圆柱（薄圆片、硬币、圆柱壳）：绕 ax 轴，轴向从 s0 到 s1，半径 r（可给第二个半轴 r2：椭圆柱）。
   * o: { color, width, alpha, back, fill, fillAlpha（侧面）, faceAlpha（朝向观者的端面）, inner（端面挖空的半径）, at, r2, pass }
   * pass: 'back' 只画背着观者的那半圈边，'front' 画其余部分；不给则一次画完。
   */
  function cyl(p, cam, ax, s0, s1, r, o = {}) {
    if (!(r > 1e-6)) return;
    const c = p.ctx, r2 = o.r2 != null ? o.r2 : r, F = facing(cam, ax, r, r2), col = o.color || C().blue;
    const w = o.width || 1.1, al = o.alpha != null ? o.alpha : 0.9, bk = o.back != null ? o.back : 0.3;
    const ta = F.phi - Math.PI / 2, tb = F.phi + Math.PI / 2;
    const near = F.va >= 0 ? s1 : s0, far = F.va >= 0 ? s0 : s1;      // 朝向观者的端面 / 背着的端面
    const A = (s, t0, t1, rr) => arcPts(ax, s, rr || r, t0, t1, o.at, rr ? rr * r2 / r : r2);
    if (o.pass !== 'front') {
      c.beginPath(); trace(p, cam, A(far, tb, ta + TAU)); line(p, col, w, al * bk);
      c.beginPath(); trace(p, cam, A(near, tb, ta + TAU)); line(p, col, w, al * 0.7);
    }
    if (o.pass === 'back') return;
    if (o.fill) {
      c.beginPath(); trace(p, cam, A(s0, ta, tb)); trace(p, cam, A(s1, tb, ta), true); c.closePath();
      paint(p, o.fill, o.fillAlpha != null ? o.fillAlpha : 0.1);
      if (o.faceAlpha !== 0) {
        c.beginPath(); trace(p, cam, A(near, 0, TAU)); c.closePath();
        if (o.inner > 1e-6) { trace(p, cam, A(near, TAU, 0, o.inner)); c.closePath(); }
        paint(p, o.fill, o.faceAlpha != null ? o.faceAlpha : 0.14, 'evenodd');
      }
    }
    c.beginPath(); trace(p, cam, A(far, ta, tb)); line(p, col, w, al, o);
    c.beginPath(); trace(p, cam, A(near, ta, tb)); line(p, col, w, al, o);
    c.beginPath();
    for (const t of [ta, tb]) trace(p, cam, [circ(ax, s0, r, t, o.at, r2), circ(ax, s1, r, t, o.at, r2)]);
    line(p, col, w, al, o);
  }
  /** 旋转面的轮廓线（表面法向与视线垂直的地方），绕 x 轴 */
  function silX(p, cam, r, a, b, o) {
    const c = p.ctx, v = eye(cam), F = facing(cam, 'x'), k = Math.hypot(v[1], v[2]), N = 140, e = (b - a) * 1e-4;
    for (const sg of [1, -1]) {
      c.beginPath();
      let pen = false;
      for (let i = 0; i <= N; i++) {
        const x = a + (b - a) * i / N, R = r(x);
        const x0 = Math.max(a, x - e), x1 = Math.min(b, x + e), d = (r(x1) - r(x0)) / (x1 - x0);
        const q = k > 1e-6 ? d * v[0] / k : 9;
        if (!(R > 1e-6) || !(Math.abs(q) <= 1)) { pen = false; continue; }
        const s = cam.P(...circ('x', x, R, F.phi + sg * Math.acos(q), o.at));
        if (pen) c.lineTo(s[0], s[1]); else { c.moveTo(s[0], s[1]); pen = true; }
      }
      line(p, o.color, o.width, o.alpha, o);
    }
  }
  /**
   * 绕 x 轴的旋转面 y = r(x)，x ∈ [a, b]：截面圆 + 母线，前实后虚；可选轮廓线。
   * o: { rings, spokes, color, alpha, width, back, sweep（0..1：只转出一部分）, sil, at, pass }
   */
  function revX(p, cam, r, a, b, o = {}) {
    const v = eye(cam), sw = o.sweep != null ? o.sweep : 1, T = TAU * sw;
    if (T < 1e-3) return;
    const col = o.color || C().blue, al = o.alpha != null ? o.alpha : 0.8, at = o.at || [0, 0, 0];
    const front = q => (q[1] - at[1]) * v[1] + (q[2] - at[2]) * v[2] > 0;
    const st = { color: col, width: o.width || 1, alpha: al, back: o.back != null ? o.back : 0.28, pass: o.pass };
    const rings = o.rings != null ? o.rings : 12, spokes = o.spokes != null ? o.spokes : 16;
    for (let i = 0; i <= rings; i++) {
      const x = a + (b - a) * i / rings, R = r(x);
      if (R > 1e-6) split3(p, cam, arcPts('x', x, R, 0, T, at), front, st);
    }
    const sp = Object.assign({}, st, { alpha: al * 0.7 });
    for (let k = 0; k < spokes; k++) {
      const t = k / spokes * TAU;
      if (t > T + 1e-9) break;
      const pts = [];
      for (let i = 0; i <= 64; i++) { const x = a + (b - a) * i / 64; pts.push(circ('x', x, r(x), t, at)); }
      split3(p, cam, pts, front, sp);
    }
    if (o.sil && sw >= 1 && o.pass !== 'back') silX(p, cam, r, a, b, { color: col, width: (o.width || 1) * 1.4, alpha: Math.min(1, al * 1.15), at });
  }
  /** 球（或上半球）线框：纬线、经线（前实后虚）与外轮廓。o: { color, alpha, width, lat, lon, half, at, pass } */
  function sphere(p, cam, R, o = {}) {
    const c = p.ctx, v = eye(cam), at = o.at || [0, 0, 0], col = o.color || C().blue, al = o.alpha != null ? o.alpha : 0.8;
    const st = { color: col, width: o.width || 1, alpha: al * 0.8, back: o.back != null ? o.back : 0.26, pass: o.pass };
    const front = q => (q[0] - at[0]) * v[0] + (q[1] - at[1]) * v[1] + (q[2] - at[2]) * v[2] > 0;
    const lat = o.lat || 6, lon = o.lon || 12;
    for (let i = o.half ? 0 : 1; i < lat; i++) {
      const ph = o.half ? i / lat * Math.PI / 2 : -Math.PI / 2 + i / lat * Math.PI;
      split3(p, cam, arcPts('z', R * Math.sin(ph), R * Math.cos(ph), 0, TAU, at), front, st);
    }
    for (let m = 0; m < lon; m++) {
      const al2 = m / lon * Math.PI, ca = Math.cos(al2), sa = Math.sin(al2), pts = [];
      const span = o.half ? Math.PI : TAU;
      for (let i = 0; i <= 72; i++) { const t = span * i / 72; pts.push([at[0] + R * Math.cos(t) * ca, at[1] + R * Math.cos(t) * sa, at[2] + R * Math.sin(t)]); }
      split3(p, cam, pts, front, st);
    }
    if (o.pass === 'back') return;
    const n = Math.hypot(v[0], v[1]);
    const e1 = n > 1e-6 ? [v[1] / n, -v[0] / n, 0] : [1, 0, 0];
    const e2 = n > 1e-6 ? [v[2] * v[0] / n, v[2] * v[1] / n, -n] : [0, 1, 0];
    const t0 = o.half ? Math.PI : 0, span = o.half ? Math.PI : TAU, pts = [];
    for (let i = 0; i <= 96; i++) {
      const t = t0 + span * i / 96, ct = Math.cos(t), s = Math.sin(t);
      pts.push([at[0] + R * (e1[0] * ct + e2[0] * s), at[1] + R * (e1[1] * ct + e2[1] * s), at[2] + R * (e1[2] * ct + e2[2] * s)]);
    }
    c.beginPath(); trace(p, cam, pts); line(p, col, (o.width || 1) * 1.4, Math.min(1, al * 1.1), o);
  }
  /** 凸多面体：朝向观者的面淡淡填色；看得见的棱实线，看不见的棱淡淡的虚线 */
  function polyhedron(p, cam, V, faces, o = {}) {
    const c = p.ctx, v = eye(cam), col = o.color || C().ink2, al = o.alpha != null ? o.alpha : 0.85, w = o.width || 1.2, bk = o.back != null ? o.back : 0.3;
    const ctr = [0, 1, 2].map(k => V.reduce((s, q) => s + q[k], 0) / V.length);
    const vis = faces.map(f => {
      const a = V[f[0]], b = V[f[1]], d = V[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], s = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let nr = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]];
      const fc = [0, 1, 2].map(k => f.reduce((t, i) => t + V[i][k], 0) / f.length);
      if (dotv(nr, [fc[0] - ctr[0], fc[1] - ctr[1], fc[2] - ctr[2]]) < 0) nr = nr.map(x => -x);
      return dotv(nr, v) > 1e-9;
    });
    if (o.fill) faces.forEach((f, i) => { if (!vis[i]) return; c.beginPath(); trace(p, cam, f.map(k => V[k])); c.closePath(); paint(p, o.fill, o.fillAlpha != null ? o.fillAlpha : 0.1); });
    if (!(al > 0)) return;
    const edges = new Map();
    faces.forEach((f, i) => f.forEach((a, j) => {
      const b = f[(j + 1) % f.length], key = Math.min(a, b) + '-' + Math.max(a, b);
      const e = edges.get(key) || { a, b, show: false };
      e.show = e.show || vis[i];
      edges.set(key, e);
    }));
    for (const want of [false, true]) {
      c.beginPath();
      edges.forEach(e => { if (e.show === want) trace(p, cam, [V[e.a], V[e.b]]); });
      line(p, col, w, al * (want ? 1 : bk), want ? o : { dash: [3, 4] });
    }
  }
  /** 三维多边形（平面片）：填色 + 描边 */
  function quad(p, cam, pts, o = {}) {
    const c = p.ctx;
    c.beginPath(); trace(p, cam, pts); c.closePath();
    if (o.fill) paint(p, o.fill, o.fillAlpha != null ? o.fillAlpha : 0.1);
    if (o.color) line(p, o.color, o.width || 1, o.alpha != null ? o.alpha : 0.9, o);
  }
  /** 三维的轴：细线，末端一个小箭头 */
  function axis3(p, cam, A, B, o = {}) {
    const a = cam.P(A[0], A[1], A[2]), b = cam.P(B[0], B[1], B[2]), c = p.ctx, col = o.color || C().axis, al = o.alpha != null ? o.alpha : 0.9;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]);
    line(p, col, 1, al, { dash: o.dash });
    c.globalAlpha = al * p.ga;
    p._head(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), col, 7);
    c.globalAlpha = 1;
  }
  /** 相机：比例由 half = [半宽, 半高]（世界单位）定，世界点 aim 落在画布中央；shift 是额外的像素平移 */
  function camFit(p, view, half, aim, shift) {
    const sc = Math.min(p.W / (2 * half[0]), p.H / (2 * half[1]));
    const c0 = V2.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc });
    const q = aim ? c0.P(aim[0], aim[1], aim[2]) : [0, 0];
    return V2.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: p.W / 2 - q[0] + (shift ? shift[0] : 0), cy: p.H / 2 - q[1] + (shift ? shift[1] : 0) });
  }
  /** 拖动画布转动视角：view = { yaw, pitch } 就地修改；第一次拖动后 view.touched 为真 */
  function orbit(p, view, o = {}) {
    let last = null;
    p.pointer({
      down: (x, y, e) => { last = [e.clientX, e.clientY]; view.touched = true; },
      move: (x, y, down, e) => {
        if (!down || !last) return;
        view.yaw += (e.clientX - last[0]) * 0.009;
        view.pitch = U.clamp(view.pitch + (e.clientY - last[1]) * 0.006, o.min != null ? o.min : 0.08, o.max != null ? o.max : 1.25);
        last = [e.clientX, e.clientY];
        p.request();
      },
      up: () => { last = null; },
    });
    p.o.cursor = 'grab';
  }
  /** 屏幕上的点 (px, py) 投到三维直线 A + t·D 上，返回 t */
  function along(cam, A, D, px, py) {
    const a = cam.P(A[0], A[1], A[2]), b = cam.P(A[0] + D[0], A[1] + D[1], A[2] + D[2]);
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    return L2 > 1e-9 ? ((px - a[0]) * dx + (py - a[1]) * dy) / L2 : 0;
  }
  /** 屏幕上的点落在水平面 z = z0 上的位置 [x, y] */
  function onPlaneZ(cam, z0, px, py) {
    const { yaw, pitch, scale, cx, cy } = cam.o;
    const sy = Math.sin(yaw), cw = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    const u = (px - cx) / scale;
    const w = sp > 0.15 ? ((cy - py) / scale - z0 * cp) / sp : 0;
    return [u * cw + w * sy, -u * sy + w * cw];
  }
  /** 把三维点放到 Plot 的世界坐标里（给手柄用） */
  const toWorld = (p, cam, q) => { const s = cam.P(q[0], q[1], q[2]); return [p.ix(s[0]), p.iy(s[1])]; };
  /** f 在 [x0, x1] 上的最小值（内接圆盘的半径） */
  const lowR = (f, x0, x1) => { let m = Math.min(f(x0), f(x1)); for (let k = 1; k < 24; k++) m = Math.min(m, f(x0 + (x1 - x0) * k / 24)); return m; };
  /** 一组同轴的圆柱壳（竖直轴）：list[i] = { r1, h, … }，由内到外。先画所有壳背面的边（由外到内），再画前面（由内到外） */
  function nest(p, cam, list, style) {
    for (let i = list.length - 1; i >= 0; i--) cyl(p, cam, 'z', 0, list[i].h, list[i].r1, Object.assign({ pass: 'back' }, style(list[i], i)));
    for (let i = 0; i < list.length; i++) cyl(p, cam, 'z', 0, list[i].h, list[i].r1, Object.assign({ pass: 'front' }, style(list[i], i)));
  }
  /**
   * 一层圆柱壳（竖直轴，半径 r、高 h、厚 dr）按进度 u 剪开、摊平：u = 0 是原样，u = 1 是一块平板。
   * 固定在角 th0 处那条竖线不动，剪口在它的正对面；off 把整块往外挪。
   * o: { th0, off, at, color（轮廓）, fill（板面）, band（厚度那条边）, alpha }
   * 返回板上几处的像素坐标（标注用）：{ bottom, side, top }
   */
  function unroll(p, cam, r, h, dr, u, o = {}) {
    const c = p.ctx, v = eye(cam), k = (1 - u) / r, L = Math.PI * r, th0 = o.th0 || 0, off = o.off || 0, at = o.at || [0, 0, 0];
    const ct = Math.cos(th0), st = Math.sin(th0);
    const P0 = [(r + off) * ct, (r + off) * st], T0 = [-st, ct], N0 = [-ct, -st];
    const geo = s => {                       // 板上弧长 s 处：水平位置与外法向
      if (k < 1e-6) return [P0[0] + T0[0] * s, P0[1] + T0[1] * s, -N0[0], -N0[1]];
      const a = k * s, sn = Math.sin(a), cs = Math.cos(a);
      return [P0[0] + T0[0] * sn / k + N0[0] * (1 - cs) / k, P0[1] + T0[1] * sn / k + N0[1] * (1 - cs) / k,
        T0[0] * sn - N0[0] * cs, T0[1] * sn - N0[1] * cs];
    };
    const N = 120, G = [];
    for (let i = 0; i <= N; i++) G.push(geo(-L + 2 * L * i / N));
    const P = (g, z, d) => [at[0] + g[0] + g[2] * (d || 0), at[1] + g[1] + g[3] * (d || 0), at[2] + z];
    const fr = G.map(g => g[2] * v[0] + g[3] * v[1] > 0);
    const col = o.color || C().accent, al = o.alpha != null ? o.alpha : 1, fill = o.fill || C().blue, band = o.band || C().gold;
    // 板面：按前后分段填色
    let i0 = 0;
    for (let i = 1; i <= N + 1; i++) {
      if (i <= N && fr[i] === fr[i0]) continue;
      const seg = G.slice(i0, Math.min(i, N) + 1);
      c.beginPath(); trace(p, cam, seg.map(g => P(g, 0))); trace(p, cam, seg.slice().reverse().map(g => P(g, h)), true); c.closePath();
      paint(p, fill, (fr[i0] ? 0.22 : 0.08) * al);
      i0 = i;
    }
    // 厚度：上沿的一条窄边
    c.beginPath(); trace(p, cam, G.map(g => P(g, h))); trace(p, cam, G.slice().reverse().map(g => P(g, h, dr)), true); c.closePath();
    paint(p, band, 0.5 * al);
    const st3 = { color: col, width: 1.6, alpha: al, back: 0.3 };
    const front = q => { const i = Math.round(q[3]); return fr[i]; };
    const tag = (z, d) => G.map((g, i) => P(g, z, d).concat(i));
    split3(p, cam, tag(0), front, st3);
    split3(p, cam, tag(h), front, st3);
    split3(p, cam, tag(h, dr), front, Object.assign({}, st3, { color: band, width: 1 }));
    // 剪口两边与侧影（前后交界处）的竖线
    c.beginPath();
    [0, N].forEach(i => trace(p, cam, [P(G[i], 0), P(G[i], h)]));
    for (let i = 0; i < N; i++) if (fr[i] !== fr[i + 1]) trace(p, cam, [P(G[i], 0), P(G[i], h)]);
    line(p, col, 1.4, al);
    const S = q => cam.P(q[0], q[1], q[2]);
    return { bottom: S(P(G[N / 2], 0)), side: S(P(G[N], h / 2)), top: S(P(G[Math.round(N * 0.82)], h, dr)), front: fr[N / 2] };
  }

  const KIT = { lowR, eye, circ, facing, trace, arcPts, line, paint, split3, ring, cyl, silX, revX, sphere, polyhedron, quad, axis3, camFit, orbit, along, onPlaneZ, toWorld, nest, unroll, bell, VB };

  const SCENES = [];

  /* ================= 1 叙事：开普勒的酒桶（续） ================= */
  SCENES.push({
    id: 'kepler', kind: 'story', title: '开普勒的酒桶（续）',
    render(body, ctx) {
      const { text, fig } = L.split(body);
      U.paras(text, [
        '卷一第七章说到，1613 年开普勒为婚礼买酒，发现酒商只把一根量杆从加酒孔斜插进桶里，按量杆浸湿的长度收钱。可同样长的量杆，桶可以细长，也可以矮胖。',
        '要弄清这样量公不公道，先得会算：**一只弯弯的酒桶，到底装了多少？** 桶壁是弯的，长方体、圆柱的公式都不管用。',
        '1615 年，开普勒出版了《酒桶的新立体几何》。书里的办法很大胆：把圆看成无数个以圆心为顶点的细三角形，把球看成无数个以球心为顶点的细圆锥，把酒桶看成**无数薄圆片叠成的一摞**。',
        '每一片薄圆片几乎就是一个矮圆柱：体积 = 截面积 × 厚度。把所有薄片加起来，就是酒桶的容积；片切得越薄，加出来的数越准。拖动右边的滑块试试。',
        '他用这种办法算了许多旋转体的体积，还给其中一些起了"苹果""柠檬"之类的名字。这时离牛顿、莱布尼茨发明微积分，还有半个多世纪。',
        '这一章沿着开普勒的路走：先切片，再切圆盘，最后像剥年轮一样剥壳。剥壳能算出一座"钟形山"的体积——它是终极问题里的钟形曲线绕竖直轴转出来的。两章之后，它会帮我们求出钟形曲线下的面积。',
      ]);
      // 示意尺寸（分米）：桶长 9.5、中间半径 3.5、两头半径 2.8，桶壁按抛物线鼓出
      const HL = 4.75, RB = 3.5, RE = 2.8, D = RB - RE;
      const rad = x => RB - D * (x / HL) * (x / HL);
      const VOL = 2 * Math.PI * HL * (RB * RB - 2 * RB * D / 3 + D * D / 5);
      const sumN = n => { let s = 0; const dx = 2 * HL / n; for (let i = 0; i < n; i++) { const r = rad(-HL + (i + 0.5) * dx); s += Math.PI * r * r * dx; } return s; };
      let n = 6;
      const view = { yaw: -0.5, pitch: 0.34 };
      const F = W.figure(fig, { title: '一只酒桶，切成一摞薄圆片', legend: [['blue', '截面'], ['gold', '片厚'], ['accent', '量杆']] });
      const p = new Plot(F.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
        draw(p) {
          const c = C(), cam = camFit(p, view, [6.3, 4.4]);
          const dx = 2 * HL / n;
          axis3(p, cam, [-HL - 1.3, 0, 0], [HL + 1.5, 0, 0], { alpha: 0.55 });
          revX(p, cam, rad, -HL, HL, { rings: 10, spokes: 18, alpha: 0.5, pass: 'back' });
          // 薄圆片：由远到近
          const order = U.range(n);
          if (cam.P(1, 0, 0)[2] < cam.P(0, 0, 0)[2]) order.reverse();
          const lw = n <= 16 ? 1.1 : n <= 36 ? 0.8 : 0.6, la = n <= 16 ? 0.9 : n <= 36 ? 0.6 : 0.42;
          order.forEach(i => {
            const x0 = -HL + i * dx;
            cyl(p, cam, 'x', x0, x0 + dx, rad(x0 + dx / 2), { color: c.gold, width: lw, alpha: la, fill: c.blue, fillAlpha: Math.min(0.08, 0.45 / n), faceAlpha: Math.min(0.12, 0.6 / n) });
          });
          // 量杆：从加酒孔斜插到对面桶底的边上
          const b = cam.P(0, 0, RB), e = cam.P(-HL, 0, -RE);
          p.ctx.beginPath(); p.ctx.moveTo(b[0], b[1]); p.ctx.lineTo(e[0], e[1]);
          line(p, c.accent, 1.8, 0.85);
          revX(p, cam, rad, -HL, HL, { rings: 10, spokes: 18, alpha: 0.5, pass: 'front', sil: true });
          V2.dot3(p, cam, 0, 0, RB, { color: c.ink2, r: 3, glow: false });
        },
      });
      const sl = W.slider({ label: '片数 $\\cx{n}$', min: 1, max: 60, step: 1, value: n, color: 'gold', fmt: v => v + ' 片', onInput: v => { n = Math.round(v); upd(); } });
      F.controls.append(sl);
      F.setCaption('示意尺寸：桶长 95 厘米，中间直径 70 厘米，两头直径 56 厘米。拖动画面可以转动酒桶；朱色斜线是卷一里酒商的量杆。');
      const ro = W.readouts(fig);
      const rS = W.readout('薄圆片体积之和', { parent: ro, color: 'violet' });
      const rV = W.readout('酒桶的容积', { parent: ro });
      const rE = W.readout('相差', { parent: ro, color: 'accent' });
      function upd() {
        const s = sumN(n);
        rS.set(U.fmt(s, 1, { fixed: true }) + ' 升');
        rV.set(U.fmt(VOL, 1, { fixed: true }) + ' 升');
        rE.set((s >= VOL ? '+' : '') + U.fmt(s - VOL, 2, { fixed: true }) + ' 升');
        p.request();
      }
      orbit(p, view);
      U.loop(dt => { if (!view.touched) { view.yaw += dt * 0.16; p.request(); } });
      upd();
    },
  });

  /* ================= 2 讲解：截面积的积分 ================= */
  SCENES.push({
    id: 'slices', kind: 'lesson', title: '截面积的积分',
    render(body, ctx) {
      /* ---- 上半：卡瓦列里原理 ---- */
      const A = L.split(body);
      W.why(A.text, { text: '长方体、圆柱的体积是"底面积 × 高"，因为每一层的截面都一样大。酒桶、肝脏、山丘可不是这样：截面一层一个样，"底面积 × 高"用不上了。' });
      U.paras(A.text, [
        '办法和第一章求面积一样：先切细，再加起来。沿一个方向把立体切成薄片，位置 $\\cx{x}$ 处的截面积记作 $\\cf{A(x)}$；厚 $\\cx{\\Delta x}$ 的一片，体积约为 $\\cf{A(x)}\\,\\cx{\\Delta x}$。',
        '所有薄片的体积加起来，再让片厚趋于 0，就是体积：',
      ]);
      W.keybox(A.text, { title: '截面法', tex: '\\cv{V}=\\int_a^b\\cf{A(x)}\\,\\cx{dx}', note: '只要知道每个位置的截面积，就能算出体积。' });
      U.paras(A.text, [
        '这个公式还说了一件事：体积只取决于各处截面积的**大小**，跟截面长什么样、摆在哪里都无关。',
        '1635 年，伽利略的学生卡瓦列里把它写成一条原理：**两个立体如果在每个高度上的截面积都相等，它们的体积就相等。**',
        '右边是一摞硬币。拖动最上面那枚，把这摞硬币推歪：每一枚都没变，体积读数也纹丝不动。',
      ]);
      const NC = 12, CT = 0.16, HS = NC * CT, RC = 1;
      let top = [0.95, 0.25], camA = null;
      const viewA = { yaw: -0.55, pitch: 0.45 };
      const offAt = k => { const s = (1 - Math.cos(Math.PI * k / (NC - 1))) / 2; return [top[0] * s, top[1] * s]; };
      const FA = W.figure(A.fig, { title: '推歪一摞硬币', legend: [['blue', '截面'], ['gold', '硬币'], ['violet', '体积']] });
      const pa = new Plot(FA.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 320,
        draw(p) {
          const c = C(), cam = camA = camFit(p, viewA, [2.7, 1.75], [0.45, 0.1, HS / 2]);
          ring(p, cam, 'z', 0, 1.9, { color: c.axis, alpha: 0.35, back: 1 });
          cyl(p, cam, 'z', 0, HS, RC, { color: c.ink2, alpha: 0.4, width: 1, dash: [4, 5] });
          for (let k = 0; k < NC; k++) {
            const o = offAt(k);
            cyl(p, cam, 'z', k * CT, (k + 1) * CT, RC, { at: [o[0], o[1], 0], color: c.gold, width: 1, alpha: 0.85, fill: c.blue, fillAlpha: 0.08, faceAlpha: k === NC - 1 ? 0.2 : 0.06 });
          }
        },
      });
      pa.handle({
        get: () => { if (!camA) return [0, 0]; const o = offAt(NC - 1); return toWorld(pa, camA, [o[0], o[1], HS]); },
        set: (x, y) => {
          if (!camA) return;
          const q = onPlaneZ(camA, HS, pa.X(x), pa.Y(y)), m = Math.hypot(q[0], q[1]), lim = 1.8;
          top = m > lim ? [q[0] * lim / m, q[1] * lim / m] : q;
          updA();
        },
        color: 'gold',
      });
      orbit(pa, viewA, { min: 0.25, max: 1.2 });
      FA.setCaption('虚线是笔直的一摞。拖动顶上的金色圆点推歪硬币，拖动空白处转动视角。');
      const roA = W.readouts(A.fig);
      const rA1 = W.readout('每一层的截面积 $\\cf{A}$', { parent: roA, color: 'blue' });
      const rA2 = W.readout('顶上偏出', { parent: roA, color: 'gold' });
      const rA3 = W.readout('体积 $\\cv{V}$', { parent: roA, color: 'violet' });
      function updA() {
        rA1.set(U.fmt(Math.PI * RC * RC, 4));
        rA2.set(U.fmt(Math.hypot(top[0], top[1]), 2, { fixed: true }));
        rA3.set(U.fmt(Math.PI * RC * RC * HS, 4));
        pa.request();
      }
      updA();

      /* ---- 下半：一行算出棱锥 ---- */
      const B = L.split(body);
      L.h(B.text, '一行算出棱锥');
      U.paras(B.text, [
        '棱锥的体积是同底等高棱柱的 $\\tfrac13$。欧几里得在《几何原本》里用穷竭法证明它，绕了好大一个圈子。有了截面法，只要一行。',
        '底面是边长 $s$ 的正方形、高为 $h$ 的棱锥，从顶点往下量 $\\cx{x}$：截面是边长 $\\frac{s}{h}\\cx{x}$ 的正方形，面积 $\\cf{A(x)}=\\frac{s^2}{h^2}\\cx{x}^2$。',
        '$$\\cv{V}=\\int_0^h\\frac{s^2}{h^2}\\cx{x}^2\\,\\cx{dx}=\\frac{s^2}{h^2}\\cdot\\frac{h^3}{3}=\\frac13s^2h$$',
        '其中 $\\int_0^hx^2dx=\\frac{h^3}3$ 用的是第三章的原函数。把截面从顶点扫到底面，紫色读数最后停在棱柱的三分之一。',
      ]);
      W.callout(B.text, { kind: 'note', title: '体积长得多快', text: '扫过的体积 $\\cv{V(x)}=\\int_0^x\\cf{A(t)}\\,dt$ 是一个累积函数。由第三章的基本定理，$\\cd{V\'(x)}=\\cf{A(x)}$：体积此刻增长的速度，就是此刻的截面积。' });
      const S = 2, HP = 2.4;
      const BOX = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [-1, -1, HP], [1, -1, HP], [1, 1, HP], [-1, 1, HP]];
      const BOX_F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
      const PYR = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [0, 0, HP]];
      const PYR_F = [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]];
      let xs = 1.4, camB = null;
      const viewB = { yaw: -0.62, pitch: 0.36 };
      const FB = W.figure(B.fig, { title: '棱锥：截面从顶点往下扫', legend: [['blue', '$A(x)$'], ['gold', '$x$ · 切面'], ['violet', '扫过的体积']] });
      const pb = new Plot(FB.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
        draw(p) {
          const c = C(), cam = camB = camFit(p, viewB, [2.25, 1.8], [0, 0, HP / 2]);
          const z = HP - xs, hs = S / 2 * xs / HP;
          polyhedron(p, cam, BOX, BOX_F, { color: c.ink2, alpha: 0.32, width: 1 });
          if (xs > 1e-3) polyhedron(p, cam, [[-hs, -hs, z], [hs, -hs, z], [hs, hs, z], [-hs, hs, z], [0, 0, HP]], PYR_F, { alpha: 0, fill: c.violet, fillAlpha: 0.2 });
          polyhedron(p, cam, PYR, PYR_F, { color: c.blue, alpha: 0.95, width: 1.5 });
          const w2 = 1.55;
          quad(p, cam, [[-w2, -w2, z], [w2, -w2, z], [w2, w2, z], [-w2, w2, z]], { color: c.gold, alpha: 0.5, width: 1, fill: c.gold, fillAlpha: 0.04 });
          if (hs > 1e-3) quad(p, cam, [[-hs, -hs, z], [hs, -hs, z], [hs, hs, z], [-hs, hs, z]], { color: c.blue, width: 2, alpha: 1, fill: c.blue, fillAlpha: 0.34 });
          const a = cam.P(0, 0, HP), b = cam.P(0, 0, z);
          p.ctx.beginPath(); p.ctx.moveTo(a[0], a[1]); p.ctx.lineTo(b[0], b[1]);
          line(p, c.gold, 2.2, 1, { glow: true });
          if (xs > 0.35) p.texPx('x', '\\cx{x}', (a[0] + b[0]) / 2 - 10, (a[1] + b[1]) / 2, { ax: 1, size: 16 });
          if (hs > 0.25) { const q = cam.P(hs, -hs, z); p.texPx('A', '\\cf{A(x)}', q[0] + 10, q[1] + 6, { ax: 0, ay: 0, size: 15, bg: true }); }
        },
      });
      pb.handle({
        get: () => (camB ? toWorld(pb, camB, [0, 0, HP - xs]) : [0, 0]),
        set: (x, y) => { if (!camB) return; xs = U.clamp(along(camB, [0, 0, HP], [0, 0, -1], pb.X(x), pb.Y(y)), 0, HP); slB.value = xs; updB(); },
        color: 'gold',
      });
      orbit(pb, viewB);
      const slB = W.slider({ label: '从顶点往下 $\\cx{x}$', min: 0, max: HP, step: 0.01, value: xs, color: 'gold', onInput: v => { xs = v; updB(); } });
      FB.controls.append(slB);
      FB.setCaption('底面边长 $s=2$，高 $h=2.4$。虚线框是同底等高的棱柱。');
      const roB = W.readouts(B.fig);
      const rB1 = W.readout('截面积 $\\cf{A(x)}$', { parent: roB, color: 'blue' });
      const rB2 = W.readout('扫过的体积 $\\cv{V(x)}$', { parent: roB, color: 'violet' });
      const rB3 = W.readout('占棱柱的比例', { parent: roB });
      function updB() {
        const Ax = (S * xs / HP) ** 2, Vx = S * S * xs ** 3 / (3 * HP * HP);
        rB1.set(U.fmt(Ax, 4, { fixed: true }));
        rB2.set(U.fmt(Vx, 4, { fixed: true }));
        rB3.set(U.fmt(Vx / (S * S * HP), 4, { fixed: true }));
        pb.request();
        if (xs >= HP - 0.005) ctx.award('i5-slice');
      }
      updB();
    },
  });

  /* ================= 3 证明：阿基米德的墓碑 ================= */
  /** 顶点朝下的圆锥：顶点在 at，高与底面半径都是 R。母线前实后虚，另加两条轮廓母线 */
  function coneDown(p, cam, at, R, o) {
    const c = p.ctx, v = eye(cam), col = o.color, al = o.alpha != null ? o.alpha : 0.8;
    const apex = cam.P(at[0], at[1], at[2]);
    for (let k = 0; k < 12; k++) {
      const t = k / 12 * TAU, fr = Math.cos(t) * v[0] + Math.sin(t) * v[1] > 0;
      if ((o.pass === 'back' && fr) || (o.pass === 'front' && !fr)) continue;
      const q = cam.P(...circ('z', R, R, t, at));
      c.beginPath(); c.moveTo(apex[0], apex[1]); c.lineTo(q[0], q[1]);
      line(p, col, 1, al * (fr ? 0.75 : 0.25));
    }
    ring(p, cam, 'z', R, R, { at, color: col, alpha: al, pass: o.pass, back: 0.55 });
    if (o.pass === 'back') return;
    // 轮廓母线：从顶点出发、与底面圆的投影相切
    let prev = null;
    const hits = [];
    for (let i = 0; i <= 240; i++) {
      const t = i / 240 * TAU, q = cam.P(...circ('z', R, R, t, at)), q2 = cam.P(...circ('z', R, R, t + 1e-3, at));
      const cr = (q[0] - apex[0]) * (q2[1] - q[1]) - (q[1] - apex[1]) * (q2[0] - q[0]);
      if (prev != null && Math.sign(cr) !== Math.sign(prev)) hits.push(t);
      prev = cr;
    }
    hits.slice(0, 2).forEach(t => { const q = cam.P(...circ('z', R, R, t, at)); c.beginPath(); c.moveTo(apex[0], apex[1]); c.lineTo(q[0], q[1]); line(p, col, 1.4, al); });
  }
  SCENES.push({
    id: 'archimedes', kind: 'proof', title: '阿基米德的墓碑',
    render(body, ctx) {
      const { text, fig } = L.split(body);
      W.why(text, { text: '球处处弯曲，没有现成的公式。截面法说只要知道截面积：高度 $\\cx{y}$ 处，半球的截面积是 $\\pi(R^2-y^2)$。能不能找两个熟悉的立体，把它"凑"出来？' });
      U.paras(text, [
        '阿基米德（公元前 3 世纪）在《论球与圆柱》里证明：**球的体积是外切圆柱的 $\\tfrac23$**，球的表面积也是圆柱全部表面积的 $\\tfrac23$。他最得意这个发现，希望墓碑上刻一个"圆柱里装着球"的图案。',
        '公元前 75 年，在西西里任职的西塞罗在叙拉古城外的荆棘丛里找到一座墓，墓上正刻着球与圆柱——那就是阿基米德的墓。',
        '用截面法，可以把他的发现重新证一遍。三个立体，半径和高都是 $R$：一个**半球**，一个**圆柱**，一个顶点朝下、放在圆柱里的**圆锥**。在高度 $\\cx{y}$ 处同时切一刀：',
      ]);
      U.paras(text, [
        '**① 半球**　截面半径 $\\sqrt{R^2-\\cx{y}^2}$，面积 $\\cf{\\pi(R^2-y^2)}$。',
        '**② 圆锥**　顶点在下，截面半径正好是 $\\cx{y}$，面积 $\\ct{\\pi y^2}$。',
        '**③ 相加**　$\\cf{\\pi(R^2-y^2)}+\\ct{\\pi y^2}=\\pi R^2$，恰好是圆柱的截面。也就是说，半球的截面与"圆柱挖去圆锥"剩下的圆环，**面积处处相等**。',
        '**④ 体积**　由卡瓦列里原理，半球的体积也等于圆柱减去圆锥：',
        '$$V_{\\text{半球}}=\\pi R^3-\\tfrac13\\pi R^3=\\tfrac23\\pi R^3$$',
        '**⑤ 比例**　所以整个球 $V=\\tfrac43\\pi R^3$。外切圆柱高 $2R$，体积 $2\\pi R^3$，两者之比恰好是 $\\tfrac23$——正是墓碑上的那个比。',
      ]);
      W.qed(text);
      let y = 0.45;
      const view = { yaw: -0.36, pitch: 0.42 };
      const LC = [-1.4, 0, 0], RC = [1.4, 0, 0];
      const F = W.figure(fig, { title: '同一高度的三个截面', legend: [['blue', '半球 · 圆环'], ['accent', '圆锥'], ['gold', '高度 $y$']] });
      const p = new Plot(F.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 320,
        draw(p) {
          const c = C(), cam = camFit(p, view, [2.95, 1.4], [0, 0, 0.45]), cc = p.ctx;
          const rs = Math.sqrt(Math.max(0, 1 - y * y));
          sphere(p, cam, 1, { at: LC, half: true, color: c.blue, alpha: 0.8, pass: 'back' });
          cyl(p, cam, 'z', 0, 1, 1, { at: RC, color: c.ink2, alpha: 0.55, pass: 'back' });
          coneDown(p, cam, RC, 1, { color: c.accent, alpha: 0.8, pass: 'back' });
          // 切面（金）与三个截面
          quad(p, cam, [[-2.55, -1.12, y], [2.55, -1.12, y], [2.55, 1.12, y], [-2.55, 1.12, y]], { color: c.gold, alpha: 0.5, width: 1, fill: c.gold, fillAlpha: 0.035 });
          ring(p, cam, 'z', y, rs, { at: LC, color: c.blue, width: 1.8, alpha: 1, back: 0.7, fill: c.blue, fillAlpha: 0.34 });
          cc.beginPath(); trace(p, cam, arcPts('z', y, 1, 0, TAU, RC)); cc.closePath();
          if (y > 1e-3) { trace(p, cam, arcPts('z', y, y, TAU, 0, RC)); cc.closePath(); }
          paint(p, c.blue, 0.34, 'evenodd');
          ring(p, cam, 'z', y, 1, { at: RC, color: c.ink2, width: 1.3, alpha: 0.9, back: 0.7 });
          ring(p, cam, 'z', y, y, { at: RC, color: c.accent, width: 1.8, alpha: 1, back: 0.7, fill: c.accent, fillAlpha: 0.34 });
          sphere(p, cam, 1, { at: LC, half: true, color: c.blue, alpha: 0.8, pass: 'front' });
          cyl(p, cam, 'z', 0, 1, 1, { at: RC, color: c.ink2, alpha: 0.55, pass: 'front' });
          coneDown(p, cam, RC, 1, { color: c.accent, alpha: 0.8, pass: 'front' });
          const l1 = cam.P(LC[0], LC[1] - 1.15, 0), l2 = cam.P(RC[0], RC[1] - 1.15, 0);
          p.labelPx('半球', l1[0], l1[1] + 14, { align: 'center', size: 12, color: c.muted, serif: true });
          p.labelPx('圆柱挖去圆锥', l2[0], l2[1] + 14, { align: 'center', size: 12, color: c.muted, serif: true });
        },
      });
      orbit(p, view, { min: 0.15, max: 1.15 });
      const seen = { lo: false, hi: false };
      const sl = W.slider({ label: '高度 $\\cx{y}$（$R=1$）', min: 0, max: 1, step: 0.01, value: y, color: 'gold', onInput: v => {
        y = v; upd();
        if (v < 0.15) seen.lo = true;
        if (v > 0.85) seen.hi = true;
        if (seen.lo && seen.hi) ctx.award('i5-sphere');
      } });
      F.controls.append(sl);
      F.setCaption('左边是半球的截面，右边是圆柱挖去圆锥后剩下的圆环。把高度从底拖到顶：两块蓝色的面积处处相等。');
      const ro = W.readouts(fig);
      const r1 = W.readout('半球截面 $\\cf{\\pi(R^2-y^2)}$', { parent: ro, color: 'blue' });
      const r2 = W.readout('圆锥截面 $\\ct{\\pi y^2}$', { parent: ro, color: 'accent' });
      const r3 = W.readout('两者之和', { parent: ro });
      function upd() {
        r1.set(U.fmt(Math.PI * (1 - y * y), 4, { fixed: true }));
        r2.set(U.fmt(Math.PI * y * y, 4, { fixed: true }));
        r3.set(U.fmt(Math.PI, 4, { fixed: true }) + ' = πR²');
        p.request();
      }
      upd();
    },
  });

  /* ================= 4 讲解：圆盘法 ================= */
  const VASE = { r: x => 1 + 0.3 * Math.sin(x), a: 0, b: TAU, exact: 2.09 * Math.PI * Math.PI };
  KIT.VASE = VASE;
  SCENES.push({
    id: 'disks', kind: 'lesson', title: '圆盘法',
    render(body, ctx) {
      const { text, fig } = L.split(body);
      W.why(text, { text: '酒桶、花瓶、灯泡、车床上车出来的零件……许多立体是一条曲线**绕一根轴转一圈**得来的。它们的截面都是圆：截面积不用量，直接从曲线算出来。' });
      U.paras(text, ['曲线 $\\cf{y=f(x)}$ 绕 $x$ 轴旋转一周，在 $\\cx{x}$ 处的截面是半径为 $\\cf{f(x)}$ 的圆，面积是 $\\pi\\cf{f(x)}^2$。代进截面法：']);
      W.keybox(text, { title: '圆盘法', tex: '\\cv{V}=\\int_a^b\\pi\\,\\cf{f(x)}^2\\,\\cx{dx}', note: '每一片是半径 $f(x)$、厚 $dx$ 的薄圆盘。' });
      U.paras(text, [
        '右边可以换三种形状。每一片取这一段上**最窄处**的半径，圆盘就都藏在立体里面；把圆盘数调大，圆盘体积之和从下面一步步逼近精确值。拖动画面，从别的角度看一看。',
        '**圆锥**　$f(x)=\\frac Rhx$：$\\displaystyle\\int_0^h\\pi\\frac{R^2}{h^2}x^2\\,dx=\\frac13\\pi R^2h$。',
        '**球**　$f(x)=\\sqrt{R^2-x^2}$：$\\displaystyle\\int_{-R}^{R}\\pi(R^2-x^2)\\,dx=\\frac43\\pi R^3$，和阿基米德的结果一样。',
        '**花瓶**　$f(x)=1+0.3\\sin x$，$0\\le x\\le2\\pi$。把平方展开：$0.6\\sin x$ 一项在一整周上积分为 $0$；$\\sin^2x$ 在一整周上的平均值是 $\\tfrac12$，积分为 $\\pi$。所以',
        '$$V=\\pi\\,(2\\pi+0.09\\pi)=2.09\\pi^2$$',
      ]);
      const SH = {
        cone: { r: x => 0.4 * x, a: 0, b: 3, exact: 1.44 * Math.PI, cap: '圆锥：$R=1.2$，$h=3$，$V=\\tfrac13\\pi R^2h=1.44\\pi$。' },
        ball: { r: x => Math.sqrt(Math.max(0, 2.25 - x * x)), a: -1.5, b: 1.5, exact: 4.5 * Math.PI, cap: '球：$R=1.5$，$V=\\tfrac43\\pi R^3=4.5\\pi$。' },
        vase: Object.assign({ cap: '花瓶：$f(x)=1+0.3\\sin x$，$V=2.09\\pi^2$。' }, VASE),
      };
      let key = 'vase', n = 8, sweep = 1, tw = null;
      const view = { yaw: -0.42, pitch: 0.34 };
      const F = W.figure(fig, { title: '曲线绕 $x$ 轴转一圈，再切成圆盘', legend: [['blue', '$f(x)$'], ['gold', '圆盘'], ['violet', '体积']] });
      const p = new Plot(F.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
        draw(p) {
          const c = C(), s = SH[key], mid = (s.a + s.b) / 2, Lh = (s.b - s.a) / 2, cc = p.ctx;
          const rr = x => s.r(x + mid), a = -Lh, b = Lh;
          let Rm = 0;
          for (let i = 0; i <= 40; i++) Rm = Math.max(Rm, rr(a + 2 * Lh * i / 40));
          const cam = camFit(p, view, [Lh + 0.75, Rm + Lh * 0.22 + 0.3]);
          axis3(p, cam, [a - 0.8, 0, 0], [b + 1.0, 0, 0], { alpha: 0.7 });
          revX(p, cam, rr, a, b, { rings: 12, spokes: 18, alpha: 0.5, sweep, pass: 'back' });
          // 曲线下方的那块面积：转出旋转体的就是它
          const prof = [];
          for (let i = 0; i <= 90; i++) { const x = a + 2 * Lh * i / 90; prof.push([x, 0, rr(x)]); }
          cc.beginPath(); trace(p, cam, [[a, 0, 0]].concat(prof, [[b, 0, 0]])); cc.closePath();
          paint(p, c.blue, 0.07);
          const show = U.clamp((sweep - 0.7) / 0.3, 0, 1);
          if (show > 0) p.group(show, () => {
            const dx = 2 * Lh / n, order = U.range(n);
            if (cam.P(1, 0, 0)[2] < cam.P(0, 0, 0)[2]) order.reverse();
            const lw = n <= 16 ? 1.1 : n <= 36 ? 0.8 : 0.6, la = n <= 16 ? 0.9 : n <= 36 ? 0.6 : 0.42;
            order.forEach(i => {
              const x0 = a + i * dx;
              cyl(p, cam, 'x', x0, x0 + dx, lowR(rr, x0, x0 + dx), { color: c.gold, width: lw, alpha: la, fill: c.blue, fillAlpha: Math.min(0.09, 0.5 / n), faceAlpha: Math.min(0.14, 0.7 / n) });
            });
          });
          cc.beginPath(); trace(p, cam, prof); line(p, c.blue, 2.4, 1, { glow: true });
          revX(p, cam, rr, a, b, { rings: 12, spokes: 18, alpha: 0.5, sweep, pass: 'front', sil: true });
          const lx = a + 2 * Lh * 0.3, q = cam.P(lx, 0, rr(lx));
          p.texPx('f', '\\cf{y=f(x)}', q[0], q[1] - 14, { ay: 1, size: 15, bg: true });
        },
      });
      const seg = W.seg([{ label: '圆锥', value: 'cone' }, { label: '球', value: 'ball' }, { label: '花瓶', value: 'vase' }], {
        value: key,
        onChange: v => {
          key = v;
          if (tw) tw.stop();
          sweep = 0;
          tw = U.tween(1400, e => { sweep = e; p.request(); }, () => { tw = null; }, U.easeOut);
          upd();
        },
      });
      const sl = W.slider({ label: '圆盘数 $\\cx{n}$', min: 1, max: 64, step: 1, value: n, color: 'gold', onInput: v => { n = Math.round(v); upd(); } });
      F.controls.append(seg, sl);
      const ro = W.readouts(fig);
      const rS = W.readout('内接圆盘体积之和', { parent: ro, color: 'violet' });
      const rX = W.readout('精确值', { parent: ro });
      const rE = W.readout('误差', { parent: ro, color: 'accent' });
      function upd() {
        const s = SH[key], dx = (s.b - s.a) / n;
        let sum = 0;
        for (let i = 0; i < n; i++) { const r = lowR(s.r, s.a + i * dx, s.a + (i + 1) * dx); sum += Math.PI * r * r * dx; }
        rS.set(U.fmt(sum, 4, { fixed: true }));
        rX.set(U.fmt(s.exact, 4, { fixed: true }));
        rE.set((sum >= s.exact ? '+' : '') + U.fmt(sum - s.exact, 4, { fixed: true }));
        F.setCaption(s.cap + '拖动画面可以转动视角。');
        p.request();
        if (n >= 32) ctx.award('i5-disk');
      }
      orbit(p, view);
      upd();
    },
  });

  /* ================= 5 应用：CT 怎样算体积 ================= */
  const hash = (i, j) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };
  SCENES.push({
    id: 'ct', kind: 'world', tag: '医学影像', title: 'CT 怎样算体积',
    render(body, ctx) {
      const { text, fig } = L.split(body);
      U.paras(text, [
        'CT（计算机断层成像）让 X 射线绕着身体转，一层一层地重建出身体横截面的图像。层厚通常从几毫米到不足 1 毫米。',
        '要知道一个器官有多大，医生（或软件）在每一层图像上圈出它的轮廓，数出轮廓里有多少个像素，乘上每个像素代表的面积，就得到这一层的截面积 $\\cf{A_i}$。',
        '每层的截面积乘以层厚，再全部加起来：',
        '$$\\cv{V}\\approx\\sum_i\\cf{A_i}\\,\\cx{\\Delta z}$$',
        '这正是截面法的黎曼和。层厚 $\\cx{\\Delta z}$ 越小，它越接近 $\\int A(z)\\,dz$。',
        '医院里天天在用：肝脏手术前，要估算切除之后剩下的肝脏够不够用；肿瘤随访时，要比较它的体积是在长大还是在缩小。',
        '右边是一个示意的"器官"。换不同的层厚，看估计值怎样逼近真值。层越薄越准，可每层图像的噪声更大，要处理的图像也更多。',
      ]);
      const ZH = 6;                                   // 示意器官高 12 厘米
      const ell = z => {
        const u = z / ZH, e = Math.sqrt(Math.max(0, 1 - u * u));
        return { a: 5.0 * e * (1 + 0.22 * u), b: 3.3 * e * (1 - 0.14 * u + 0.1 * Math.sin(3 * u)), cx: 1.1 * u * u - 0.4, cy: 0.45 * u };
      };
      const area = z => { const E = ell(z); return Math.PI * E.a * E.b; };
      const TRUE = V2.simpson(area, -ZH, ZH, 2000);
      const DZ = [1, 0.5, 0.25, 0.1];
      let dz = 0.5, pos = 0.5, held = false, lastK = -1;
      const nOf = () => Math.round(2 * ZH / dz);
      const layer = () => Math.min(nOf() - 1, Math.floor(pos * nOf()));
      const view = { yaw: -0.5, pitch: 0.52 };
      const F = W.figure(fig, { title: '一层一层地扫描', legend: [['blue', '截面'], ['gold', '层'], ['accent', '这一层']] });
      const p = new Plot(F.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
        draw(p) {
          const c = C(), n = nOf(), k = layer();
          const S = Math.min(p.W * 0.3, p.H * 0.56);
          const cam = camFit(p, view, [8.6, 7.5], [0.3, 0, 0], [-S * 0.45, 2]), ve = eye(cam);
          // 器官的外形：淡淡的线框
          const gst = { color: c.blue, width: 0.9, alpha: 0.32, back: 0.35 };
          for (let i = 1; i < 9; i++) { const z = -ZH + 2 * ZH * i / 9, E = ell(z); ring(p, cam, 'z', z, E.a, Object.assign({ r2: E.b, at: [E.cx, E.cy, 0] }, gst)); }
          for (let m = 0; m < 12; m++) {
            const t = m / 12 * TAU, pts = [];
            for (let i = 0; i <= 48; i++) { const z = -ZH + 2 * ZH * i / 48, E = ell(z); pts.push([E.cx + E.a * Math.cos(t), E.cy + E.b * Math.sin(t), z, E.a, E.b]); }
            split3(p, cam, pts, q => Math.cos(t) * ve[0] * q[4] + Math.sin(t) * ve[1] * q[3] > 0, gst);
          }
          // 一层层薄片：由下往上（俯视时上面的离观者更近）
          for (let i = 0; i < n; i++) {
            const z0 = -ZH + i * dz, E = ell(z0 + dz / 2), hl = i === k;
            if (E.a < 1e-3) continue;
            const at = [E.cx, E.cy, 0];
            if (n <= 48) cyl(p, cam, 'z', z0, z0 + dz, E.a, { r2: E.b, at, color: hl ? c.accent : c.gold, width: hl ? 1.6 : 0.8, alpha: hl ? 1 : (n <= 12 ? 0.7 : 0.42), fill: c.blue, fillAlpha: hl ? 0.2 : Math.min(0.06, 0.6 / n), faceAlpha: hl ? 0.34 : Math.min(0.08, 0.8 / n) });
            else ring(p, cam, 'z', z0 + dz / 2, E.a, { r2: E.b, at, color: hl ? c.accent : c.gold, width: hl ? 1.6 : 0.7, alpha: hl ? 1 : 0.32, fill: c.blue, fillAlpha: hl ? 0.34 : 0.025 });
          }
          // 右上角：被选中那一层的图像，数轮廓里的像素（示意）
          const G = 30, half = 6.5, px = S / G, x0 = p.W - S - 12, y0 = 12;
          const E = ell(-ZH + (k + 0.5) * dz);
          let cnt = 0;
          p.px(g => {
            g.fillStyle = '#03060b'; g.globalAlpha = 0.94; g.fillRect(x0, y0, S, S); g.globalAlpha = 1;
            for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
              const X = -half + (i + 0.5) * 2 * half / G, Y = half - (j + 0.5) * 2 * half / G;
              if (((X - E.cx) / E.a) ** 2 + ((Y - E.cy) / E.b) ** 2 > 1) continue;
              cnt++;
              g.fillStyle = Theme.a('blue', 0.42 + 0.3 * hash(i + 7 * k, j));
              g.fillRect(x0 + i * px + 0.5, y0 + j * px + 0.5, px - 1, px - 1);
            }
            g.beginPath();
            g.ellipse(x0 + (E.cx + half) / (2 * half) * S, y0 + (half - E.cy) / (2 * half) * S, Math.max(0.1, E.a / (2 * half) * S), Math.max(0.1, E.b / (2 * half) * S), 0, 0, TAU);
            g.strokeStyle = c.accent; g.lineWidth = 1.5; g.stroke();
            g.strokeStyle = Theme.a('ink', 0.22); g.lineWidth = 1; g.strokeRect(x0 + 0.5, y0 + 0.5, S - 1, S - 1);
          });
          p.labelPx('第 ' + (k + 1) + ' 层 · ' + cnt + ' 个像素', x0 + S / 2, y0 + S + 12, { align: 'center', size: 11, color: c.muted });
        },
      });
      const seg = W.seg(DZ.map(d => ({ label: (d * 10) + ' 毫米', value: d })), { value: dz, onChange: v => { dz = v; upd(); } });
      const slP = W.slider({ label: '查看', min: 0, max: 0.999, step: 0.001, value: pos, color: 'accent', fmt: () => '第 ' + (layer() + 1) + ' 层', onInput: v => { held = true; pos = v; p.request(); } });
      F.controls.append(seg, slP);
      F.setCaption('示意器官高 12 厘米。右上角是选中那一层的图像：数一数轮廓里的像素（示意，实际的像素要细得多）。');
      const ro = W.readouts(fig);
      const rN = W.readout('层数', { parent: ro });
      const rS = W.readout('估计 $\\sum A_i\\,\\Delta z$', { parent: ro, color: 'violet' });
      const rT = W.readout('真实体积', { parent: ro });
      const rE = W.readout('误差', { parent: ro, color: 'accent' });
      function upd() {
        const n = nOf();
        let s = 0;
        for (let i = 0; i < n; i++) s += area(-ZH + (i + 0.5) * dz) * dz;
        rN.set(String(n));
        rS.set(U.fmt(s, 2, { fixed: true }) + ' mL');
        rT.set(U.fmt(TRUE, 2, { fixed: true }) + ' mL');
        rE.set((s >= TRUE ? '+' : '') + U.fmt((s - TRUE) / TRUE * 100, 3, { fixed: true }) + '%');
        slP.value = pos;
        p.request();
      }
      orbit(p, view, { min: 0.2, max: 1.2 });
      // 没人拖"查看"滑块时，扫描层自己上下走
      U.loop((dt, t) => {
        if (held) return;
        pos = 0.5 + 0.46 * Math.sin(t * 0.32);
        const k = layer();
        if (k !== lastK) { lastK = k; slP.value = pos; }
        p.request();
      });
      upd();
    },
  });

  /* ================= 6 讲解：壳层法 ================= */
  SCENES.push({
    id: 'shells', kind: 'lesson', title: '壳层法',
    render(body, ctx) {
      const { text, fig } = L.split(body);
      W.why(text, { text: '钟形曲线 $\\mathrm e^{-x^2}$ 绕**竖直轴**转一圈，成了一座"钟形山"。横着切圆盘的话，每片的半径都得从 $z=\\mathrm e^{-r^2}$ 里反解出来，再去积一个对数。有更顺手的切法吗？' });
      U.paras(text, [
        '换一种切法：像树干的年轮那样，把立体剥成一层层同轴的**圆柱壳**。半径 $\\cx{r}$ 处的那一层，高 $\\cf{h(r)}$，厚 $\\cx{dr}$。',
        '把这一层沿竖直方向剪开、摊平（右图第一个滑块），它就成了一块薄板：长是周长 $2\\pi\\cx{r}$，高 $\\cf{h(r)}$，厚 $\\cx{dr}$。所以',
        '$$dV\\approx2\\pi\\cx{r}\\cdot\\cf{h(r)}\\cdot\\cx{dr}$$',
      ]);
      W.keybox(text, { title: '壳层法', tex: '\\cv{V}=\\int_0^R2\\pi\\cx{r}\\,\\cf{h(r)}\\,\\cx{dr}', note: '从中心到半径 $R$，把所有的壳加起来。' });
      U.paras(text, [
        '回到**钟形山** $z=\\mathrm e^{-(x^2+y^2)}=\\mathrm e^{-r^2}$。半径 $r$ 处那层壳的高是 $\\cf{\\mathrm e^{-r^2}}$，所以中心半径 $R$ 以内的体积是',
        '$$\\cv{V(R)}=\\int_0^R2\\pi r\\,\\mathrm e^{-r^2}\\,dr$$',
        '这个积分第四章刚算过：令 $\\cx{u}=r^2$，$d\\cx{u}=2r\\,dr$，',
        '$$\\cv{V(R)}=\\pi\\int_0^{R^2}\\mathrm e^{-\\cx{u}}\\,d\\cx{u}=\\pi\\big(1-\\mathrm e^{-R^2}\\big)$$',
      ]);
      W.callout(text, { kind: 'key', title: '终极问题的一块拼图', text: '$\\mathrm e^{-x^2}$ 本身没有初等原函数（第四章）。可转成山、剥成壳以后，多出来的周长 $2\\pi r$ 恰好凑出 $2r\\,\\mathrm e^{-r^2}$——它的原函数是 $-\\mathrm e^{-r^2}$。这就是拼图 V。' });
      const RM = 2.2, DR = 0.12;
      let r = 0.8, u = 0;
      const view = { yaw: -0.55, pitch: 0.3 };
      const TH0 = facing(V2.cam({ yaw: view.yaw, pitch: view.pitch }), 'z').phi - 0.45;      // 摊开的方向：起初略偏离正对观者
      const F = W.figure(fig, { title: '剥下一层壳，剪开、摊平', legend: [['blue', '$h(r)$'], ['gold', '$r$ · $dr$'], ['accent', '这一层']] });
      const p = new Plot(F.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
        draw(p) {
          const c = C(), cam = camFit(p, view, [3.6, 1.6], [0.55 * Math.cos(TH0), 0.55 * Math.sin(TH0), 0.45]);
          const h = bell(r), uu = U.smooth(u), cc = p.ctx;
          ring(p, cam, 'z', 0, RM, { color: c.axis, alpha: 0.45 });
          V2.revolveZ(p, cam, bell, RM, { rings: 10, spokes: 28, alpha: 0.4 });
          axis3(p, cam, [0, 0, 0], [0, 0, 1.4], { alpha: 0.55 });
          // 地面上的半径 r（金）
          const ra = TH0 - 1.15, g0 = cam.P(0, 0, 0), g1 = cam.P(r * Math.cos(ra), r * Math.sin(ra), 0);
          p.group(1 - uu, () => {
            cc.beginPath(); cc.moveTo(g0[0], g0[1]); cc.lineTo(g1[0], g1[1]);
            line(p, c.gold, 2, 1, { glow: true });
            p.texPx('r', '\\cx{r}', (g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2 + 12, { size: 15 });
          });
          const lab = unroll(p, cam, r, h, DR, uu, { th0: TH0, off: 1.3 * uu, color: c.accent, fill: c.blue, band: c.gold });
          const la = U.smooth((u - 0.55) / 0.3);
          if (la > 0) {
            p.texPx('len', '2\\pi\\cx{r}', lab.bottom[0], lab.bottom[1] + 10, { ay: 0, size: 15, alpha: la });
            p.texPx('ht', '\\cf{h(r)}', lab.side[0] + 10, lab.side[1], { ax: 0, size: 15, alpha: la });
            p.texPx('th', '\\cx{dr}', lab.top[0], lab.top[1] - 10, { ay: 1, size: 14, alpha: la });
          }
        },
      });
      const su = W.slider({ label: '剪开、摊平', min: 0, max: 1, step: 0.01, value: u, color: 'accent', fmt: v => Math.round(v * 100) + '%', onInput: v => { u = v; upd(); } });
      const sr = W.slider({ label: '半径 $\\cx{r}$', min: 0.15, max: 1.05, step: 0.01, value: r, color: 'gold', onInput: v => { r = v; upd(); } });
      F.controls.append(su, sr);
      F.setCaption('壳厚 $dr=0.12$。拖动画面可以转动视角。');
      const ro = W.readouts(fig);
      const r1 = W.readout('半径 $\\cx{r}$', { parent: ro, color: 'gold' });
      const r2 = W.readout('壳高 $\\cf{h(r)}=\\mathrm e^{-r^2}$', { parent: ro, color: 'blue' });
      const r3 = W.readout('薄板 $2\\pi r\\,h(r)\\,dr$', { parent: ro, color: 'accent' });
      function upd() {
        r1.set(U.fmt(r, 2, { fixed: true }));
        r2.set(U.fmt(bell(r), 4, { fixed: true }));
        r3.set(U.fmt(2 * Math.PI * r * bell(r) * DR, 4, { fixed: true }));
        p.request();
        if (u >= 0.98) ctx.award('i5-shell');
      }
      orbit(p, view);
      upd();
    },
  });

  /* ================= 7 探索：钟形山 ================= */
  SCENES.push({
    id: 'mountain', kind: 'play', title: '钟形山',
    render(body, ctx) {
      const { text, fig } = L.split(body);
      U.paras(text, [
        '把整座钟形山画出来：$z=\\mathrm e^{-(x^2+y^2)}$。过山顶的每一条剖面，都是终极问题里的钟形曲线 $\\mathrm e^{-x^2}$。',
        '拖动画面转一转。滑块 $\\cx{R}$ 圈出中心半径 $R$ 以内的部分，圆柱壳一层层套上去。紫色读数是这一部分的体积：',
        '$$\\cv{V(R)}=\\pi\\big(1-\\mathrm e^{-R^2}\\big)$$',
        '把 $R$ 从 1 拉到 2、再拉到 3，读数依次约为',
        '$$1.9859,\\qquad 3.0841,\\qquad 3.1412$$',
        '再往外，山几乎贴着地面，新套上去的壳都矮得可怜。',
      ]);
      W.quiz(text, {
        q: '让 $R$ 一直增大下去，$V(R)$ 会怎样？',
        options: ['一直增大，没有上限', '越来越接近 $\\pi$', '越来越接近 $\\sqrt\\pi$', '先增大，后减小'],
        answer: 1,
        explain: '$R\\to\\infty$ 时 $\\mathrm e^{-R^2}\\to0$，$V(R)=\\pi(1-\\mathrm e^{-R^2})$ 越来越接近 $\\pi$，却永远到不了。',
        wrongExplain: '看公式：$R\\to\\infty$ 时 $\\mathrm e^{-R^2}\\to0$，所以 $V(R)=\\pi(1-\\mathrm e^{-R^2})$ 越来越接近 $\\pi$。',
      });
      W.callout(text, { kind: 'note', title: '两章之后', text: '第七章会把同一座山换一种切法：沿 $y$ 方向切成一片一片，每一片的截面都是一条压低了的钟形曲线。两种切法算出的体积必须相等——钟形曲线下的面积，就藏在这里。' });
      const RMAX = 3.2, NS = 9;
      let R = 1, tw = null;
      const view = { yaw: -0.5, pitch: 0.3 };
      const F = W.figure(fig, { title: '钟形山 $z=\\mathrm e^{-(x^2+y^2)}$', legend: [['blue', '山'], ['gold', '壳 · $R$'], ['violet', '$V(R)$'], ['accent', '最外一层']] });
      const p = new Plot(F.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
        draw(p) {
          const c = C(), cam = camFit(p, view, [3.45, 1.45], [0, 0, 0.4]);
          ring(p, cam, 'z', 0, RMAX, { color: c.axis, alpha: 0.35 });
          ring(p, cam, 'z', 0, R, { color: c.violet, width: 1.4, alpha: 0.9, fill: c.violet, fillAlpha: 0.12 });
          V2.revolveZ(p, cam, bell, RMAX, { rFrom: R, rings: 8, spokes: 36, alpha: 0.22 });
          const dr = R / NS, list = U.range(NS).map(i => ({ r1: (i + 1) * dr, h: bell((i + 0.5) * dr), i }));
          nest(p, cam, list, s => {
            const last = s.i === NS - 1;
            return { color: last ? c.accent : c.gold, width: last ? 1.6 : 0.9, alpha: last ? 1 : 0.5, fill: c.blue, fillAlpha: last ? 0.14 : 0.05, faceAlpha: last ? 0.22 : 0.07, inner: s.r1 - dr };
          });
          V2.revolveZ(p, cam, bell, R, { rings: 7, spokes: 36, alpha: 0.65 });
          axis3(p, cam, [0, 0, 0], [0, 0, 1.35], { alpha: 0.55 });
          const q = cam.P(R * Math.cos(-1.9), R * Math.sin(-1.9), 0);
          p.texPx('R', 'R', q[0], q[1] + 10, { ay: 0, size: 15, color: 'gold' });
        },
      });
      const sl = W.slider({ label: '$\\cx{R}$', min: 0.2, max: 3, step: 0.01, value: R, color: 'gold', onInput: v => { stop(); R = v; upd(); } });
      const play = W.playBtn(on => {
        stop();
        if (!on) return;
        const r0 = R >= 2.95 ? 0.2 : R;
        tw = U.tween((3 - r0) / 2.8 * 7000, e => { R = r0 + (3 - r0) * e; sl.value = R; upd(); }, () => { tw = null; play.playing = false; }, t => t);
      }, { small: true, label: '让 R 长大' });
      function stop() { if (tw) { tw.stop(); tw = null; play.playing = false; } }
      F.controls.append(play, sl);
      F.setCaption('九层壳（金）近似中心半径 $R$ 以内的山，最外一层是朱色。拖动画面可以转动视角。');
      const ro = W.readouts(fig);
      const rV = W.readout('$\\cv{V(R)}=\\pi(1-\\mathrm e^{-R^2})$', { parent: ro, color: 'violet', big: true });
      const rD = W.readout('离 $\\pi$ 还差', { parent: ro, color: 'accent' });
      const rP = W.readout('占 $\\pi$ 的比例', { parent: ro });
      function upd() {
        const V = VB(R);
        rV.set(U.fmt(V, 4, { fixed: true }));
        rD.set(U.sig(Math.PI - V, 3));
        rP.set(U.fmt(V / Math.PI * 100, 2, { fixed: true }) + '%');
        p.request();
      }
      orbit(p, view);
      upd();
    },
  });

  /* ================= 8 趣题：餐巾环 ================= */
  SCENES.push({
    id: 'napkin', kind: 'puzzle', title: '餐巾环',
    render(body, ctx) {
      const { text, fig } = L.split(body);
      U.paras(text, [
        '一道有名的趣题：沿着一个球的直径钻一个圆柱形的孔，剩下的部分像一个**餐巾环**。只告诉你一件事：这个环高 $h$。',
        '它的体积是多少？题目没说球有多大——是不是少了条件？',
      ]);
      W.quiz(text, {
        q: '同样高 6 厘米的两个餐巾环：一个从篮球上钻出来，一个从网球上钻出来。哪个体积大？',
        options: ['篮球钻出来的大', '网球钻出来的大', '一样大'],
        answer: 2,
        explain: '一样大！拖动右边的"球半径"：环越来越宽、越来越薄，体积读数却纹丝不动。',
        wrongExplain: '其实**一样大**。拖动右边的"球半径"：环越来越宽、越来越薄，体积读数却纹丝不动。',
      });
      const DERIV = [
        '设球半径 $R$、孔半径 $a$。环的上下边缘就在球面上，所以 $a^2+\\big(\\tfrac h2\\big)^2=R^2$。',
        '在高度 $\\cx{y}$ 处横切一刀，截面是一个圆环：外半径 $\\sqrt{R^2-y^2}$，内半径 $a$。面积',
        '$$\\cf{A(y)}=\\pi(R^2-y^2)-\\pi a^2=\\pi\\Big(\\frac{h^2}{4}-y^2\\Big)$$',
        '$R$ 消失了！于是',
        '$$\\cv{V}=\\int_{-h/2}^{h/2}\\pi\\Big(\\frac{h^2}{4}-y^2\\Big)dy=\\frac{\\pi h^3}{6}$$',
        '这正是直径为 $h$ 的球的体积：每个高度上，圆环的面积都等于这个小球的截面积——卡瓦列里原理又一次出场。',
      ];
      const row = el('div', { class: 'btn-row' });
      const rb = W.btn('用截面法推一推', () => {
        rb.remove();
        const els = DERIV.map(t => { const d = el('div'); U.paras(d, [t]); return d.firstChild; });
        if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
      }, { small: true, icon: 'eye' });
      row.appendChild(rb);
      text.appendChild(row);
      const H = 2, HH = 1;
      let R = 1.8, yc = 0.35;
      const view = { yaw: -0.14, pitch: 0.4 };
      const C0 = [-1.35, 0, 0], C1 = [3.2, 0, 0];
      const F = W.figure(fig, { title: '高都是 $h$ 的餐巾环与小球', legend: [['blue', '截面'], ['gold', '高度 $y$'], ['violet', '体积']] });
      const p = new Plot(F.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 320,
        draw(p) {
          const c = C(), cam = camFit(p, view, [4.6, 1.75], [0.95, 0, 0.18]), v = eye(cam), cc = p.ctx;
          const a = Math.sqrt(Math.max(0, R * R - HH * HH));
          const front = q => (q[0] - C0[0]) * v[0] + (q[1] - C0[1]) * v[1] + (q[2] - C0[2]) * v[2] > 0;
          const zone = pass => {
            const o = { color: c.blue, width: 1, alpha: 0.75, back: 0.28, pass };
            for (let i = 0; i <= 6; i++) { const z = -HH + H * i / 6; split3(p, cam, arcPts('z', z, Math.sqrt(R * R - z * z), 0, TAU, C0), front, o); }
            const om = Object.assign({}, o, { alpha: 0.5 });
            for (let m = 0; m < 24; m++) {
              const t = m / 24 * TAU, pts = [];
              for (let i = 0; i <= 24; i++) { const z = -HH + H * i / 24, rz = Math.sqrt(R * R - z * z); pts.push([C0[0] + rz * Math.cos(t), C0[1] + rz * Math.sin(t), z]); }
              split3(p, cam, pts, front, om);
            }
          };
          if (a > 0.02) cyl(p, cam, 'z', -HH, HH, a, { at: C0, color: c.ink2, alpha: 0.45, width: 0.9, pass: 'back' });
          zone('back');
          sphere(p, cam, HH, { at: C1, color: c.ink2, alpha: 0.6, pass: 'back' });
          // 切面（金）与两个截面（蓝）
          const xa = C0[0] - R - 0.25, xb = C1[0] + 1.25, yw = R + 0.25;
          quad(p, cam, [[xa, -yw, yc], [xb, -yw, yc], [xb, yw, yc], [xa, yw, yc]], { color: c.gold, alpha: 0.4, width: 1, fill: c.gold, fillAlpha: 0.03 });
          const ro2 = Math.sqrt(R * R - yc * yc);
          cc.beginPath(); trace(p, cam, arcPts('z', yc, ro2, 0, TAU, C0)); cc.closePath();
          if (a > 1e-3) { trace(p, cam, arcPts('z', yc, a, TAU, 0, C0)); cc.closePath(); }
          paint(p, c.blue, 0.36, 'evenodd');
          ring(p, cam, 'z', yc, ro2, { at: C0, color: c.blue, width: 1.6, alpha: 1, back: 0.7 });
          ring(p, cam, 'z', yc, a, { at: C0, color: c.ink2, width: 1.1, alpha: 0.9, back: 0.7 });
          ring(p, cam, 'z', yc, Math.sqrt(Math.max(0, HH * HH - yc * yc)), { at: C1, color: c.blue, width: 1.6, alpha: 1, back: 0.7, fill: c.blue, fillAlpha: 0.36 });
          if (a > 0.02) cyl(p, cam, 'z', -HH, HH, a, { at: C0, color: c.ink2, alpha: 0.45, width: 0.9, pass: 'front' });
          zone('front');
          sphere(p, cam, HH, { at: C1, color: c.ink2, alpha: 0.6, pass: 'front' });
        },
      });
      orbit(p, view, { min: 0.12, max: 1.2 });
      const sR = W.slider({ label: '球半径 $R$', min: 1, max: 3, step: 0.01, value: R, onInput: v => { R = v; upd(); } });
      const sY = W.slider({ label: '截面高度 $\\cx{y}$', min: -0.95, max: 0.95, step: 0.01, value: yc, color: 'gold', onInput: v => { yc = v; upd(); } });
      F.controls.append(sR, sY);
      F.setCaption('环高 $h=2$ 不变。左：餐巾环；右：直径为 $h$ 的小球。同一高度的两个蓝色截面，面积总相等。');
      const ro = W.readouts(fig);
      const r1 = W.readout('球半径 $R$', { parent: ro });
      const r2 = W.readout('孔半径 $a$', { parent: ro });
      const r3 = W.readout('截面积 $\\cf{A(y)}$', { parent: ro, color: 'blue' });
      const r4 = W.readout('环的体积 $\\cv{V}$', { parent: ro, color: 'violet' });
      function upd() {
        const a2 = R * R - HH * HH, ring2 = y => Math.PI * (R * R - y * y) - Math.PI * a2;
        r1.set(U.fmt(R, 2, { fixed: true }));
        r2.set(U.fmt(Math.sqrt(Math.max(0, a2)), 3, { fixed: true }));
        r3.set(U.fmt(ring2(yc), 4, { fixed: true }));
        r4.set(U.fmt(V2.simpson(ring2, -HH, HH, 200), 4, { fixed: true }));
        p.request();
      }
      upd();
    },
  });

  /* ================= 9 挑战：体积挑战 ================= */
  SCENES.push({
    id: 'quiz', kind: 'challenge', title: '体积挑战', gate: true, stars: 3,
    render(body, ctx) {
      const { text, fig } = L.split(body);
      U.paras(text, [
        '四道题，把这一章的三种切法都用一遍。**一次答对**的题越多，星越多：四题全对 ✦✦✦，对三题 ✦✦，其余 ✦。',
        '数值题可以直接写式子，比如 5*pi、4/3*pi*8。',
      ]);
      const box = el('div');
      text.appendChild(box);
      const QS = [
        { tag: '圆锥', num: true, shape: 'cone', q: '一个圆锥形的沙堆，底面半径 3 米、高 4 米。它的体积是多少立方米？',
          ans: 12 * Math.PI, explain: '$V=\\tfrac13\\pi R^2h=\\tfrac13\\pi\\cdot3^2\\cdot4=12\\pi\\approx37.70$ 立方米。' },
        { tag: '球', num: true, shape: 'ball', q: '一个半径 3 厘米的钢球，体积是多少立方厘米？',
          ans: 36 * Math.PI, explain: '$V=\\tfrac43\\pi R^3=\\tfrac43\\pi\\cdot27=36\\pi\\approx113.1$ 立方厘米。' },
        { tag: '圆盘法', shape: 'parab', q: '把 $y=\\sqrt x$（$0\\le x\\le4$）下方的区域绕 $x$ 轴旋转一周，得到的立体体积是？',
          options: ['$4\\pi$', '$8\\pi$', '$16\\pi$', '$\\tfrac{16}{3}\\pi$'], answer: 1,
          explain: '圆盘法：$\\int_0^4\\pi(\\sqrt x)^2\\,dx=\\pi\\int_0^4x\\,dx=8\\pi$。' },
        { tag: '壳层法', shape: 'hill', q: '曲线 $z=1-r^2$（$0\\le r\\le1$）绕竖直轴转成一座"小丘"。用壳层法，它的体积是？',
          options: ['$\\tfrac{\\pi}{4}$', '$\\tfrac{\\pi}{2}$', '$\\pi$', '$\\tfrac{2\\pi}{3}$'], answer: 1,
          explain: '$\\int_0^12\\pi r(1-r^2)\\,dr=2\\pi\\big(\\tfrac12-\\tfrac14\\big)=\\tfrac\\pi2$：正好是同底等高圆柱的一半。' },
      ];
      let qi = 0, first = 0, shape = QS[0].shape;
      const view = { yaw: -0.5, pitch: 0.38 };
      const F = W.figure(fig, { title: '题目里的立体', legend: [['blue', '立体']] });
      const p = new Plot(F.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 320,
        draw(p) {
          const c = C(), cc = p.ctx;
          if (shape === 'cone') {
            const cam = camFit(p, view, [3.7, 2.75], [0, 0, 1.35]);
            axis3(p, cam, [0, 0, 0], [0, 0, 5], { alpha: 0.5 });
            V2.revolveZ(p, cam, rr => 4 * (1 - rr / 3), 3, { rings: 8, spokes: 28, alpha: 0.85 });
          } else if (shape === 'ball') {
            const cam = camFit(p, view, [3.6, 3.4]);
            sphere(p, cam, 3, { color: c.blue, alpha: 0.85, lat: 8, lon: 14 });
          } else if (shape === 'parab') {
            const cam = camFit(p, view, [3.1, 2.3]), rr = x => Math.sqrt(Math.max(0, x + 2));
            axis3(p, cam, [-2.8, 0, 0], [3.1, 0, 0], { alpha: 0.6 });
            revX(p, cam, rr, -2, 2, { rings: 10, spokes: 18, alpha: 0.7, sil: true });
            const prof = [];
            for (let i = 0; i <= 80; i++) { const x = -2 + 4 * i / 80; prof.push([x, 0, rr(x)]); }
            cc.beginPath(); trace(p, cam, prof); line(p, c.blue, 2.2, 1, { glow: true });
          } else {
            const cam = camFit(p, view, [1.45, 0.95], [0, 0, 0.4]);
            axis3(p, cam, [0, 0, 0], [0, 0, 1.35], { alpha: 0.55 });
            V2.revolveZ(p, cam, rr => 1 - rr * rr, 1, { rings: 8, spokes: 28, alpha: 0.85 });
          }
        },
      });
      orbit(p, view);
      U.loop(dt => { if (!view.touched) { view.yaw += dt * 0.2; p.request(); } });
      F.setCaption('拖动画面可以转动立体。');
      function load() {
        const q = QS[qi];
        shape = q.shape; p.request();
        box.innerHTML = '';
        box.appendChild(el('div', { class: 'score-line' }, el('span', { text: '第 ' + (qi + 1) + ' / ' + QS.length + ' 题' }), W.tag(q.tag, 'gold')));
        const after = el('div');
        const next = () => after.appendChild(W.btn(qi < QS.length - 1 ? '下一题' : '结算', () => { qi++; if (qi < QS.length) load(); else finish(); }, { kind: 'primary', small: true, icon: 'right' }));
        if (q.num) {
          L.p(box, q.q);
          let peeked = false;
          const peek = W.btn('看看解法', () => { peeked = true; done(false); }, { small: true, kind: 'quiet', icon: 'hint' });
          peek.style.display = 'none';
          const inp = W.numInput(box, { label: '答：', answer: q.ans, rel: 0.004, onResult: (ok, v, tries) => { if (ok) done(tries === 1); else if (tries >= 2) peek.style.display = ''; } });
          box.append(peek, after);
          const done = firstTry => {
            if (firstTry) first++;
            peek.remove();
            if (peeked) { inp.querySelector('input').disabled = true; inp.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
            L.p(after, q.explain);
            next();
          };
        } else {
          W.quiz(box, { q: q.q, options: q.options, answer: q.answer, explain: q.explain, cols: 2, onResult: ok => { if (ok) first++; next(); } });
          box.appendChild(after);
        }
      }
      function finish() {
        const stars = first >= 4 ? 3 : first >= 3 ? 2 : 1;
        ctx.stars(stars); ctx.complete();
        box.innerHTML = '';
        const r = el('div', { class: 'result' },
          el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '体积挑战' }), W.starsRow(stars)),
          el('p', { html: U.md('四题里一次答对 **' + first + '** 题。' + (first >= 4 ? '截面、圆盘、壳层，三种切法你都拿得起了。' : '回头看看圆盘法和壳层法那两幕，再来一次。')) }));
        r.appendChild(W.btn('再来一次', () => { r.remove(); qi = 0; first = 0; load(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
        if (!ctx.more([r])) text.appendChild(r);
      }
      load();
    },
  });

  /* ================= 10 收获 ================= */
  SCENES.push({
    id: 'milestone', kind: 'reward', title: '里程碑：一层一层的壳',
    render(body, ctx) {
      Book.milestone(body, ctx, {
        text: [
          '开普勒把酒桶看成一摞薄圆片；四百年后，CT 把人体看成一摞薄薄的图像。办法是同一个：**体积是截面积的积分**。',
          '绕轴旋转的立体有两种切法：垂直于轴切**圆盘**，或者顺着轴剥**圆柱壳**：',
          '$$\\int\\pi f(x)^2\\,dx\\qquad\\text{与}\\qquad\\int2\\pi r\\,h(r)\\,dr$$',
          '终极问题的拼图 V：钟形山 $z=\\mathrm e^{-(x^2+y^2)}$ 半径 $R$ 以内的体积是 $\\pi(1-\\mathrm e^{-R^2})$。$\\mathrm e^{-x^2}$ 自己没有原函数，剥壳时多出来的 $2\\pi r$ 却让它变得可以积了。',
        ],
        notes: [
          '截面法 $V=\\int_a^bA(x)\\,dx$；卡瓦列里原理：每个高度的截面积都相等，体积就相等。',
          '棱锥是同底等高棱柱的 $\\tfrac13$；球是外切圆柱的 $\\tfrac23$，$V=\\tfrac43\\pi R^3$（阿基米德的墓碑）。',
          '圆盘法：绕 $x$ 轴，$V=\\int_a^b\\pi f(x)^2\\,dx$。CT 的体积测量就是截面法的黎曼和 $\\sum A_i\\,\\Delta z$。',
          '壳层法：绕竖直轴，$V=\\int2\\pi r\\,h(r)\\,dr$；一层壳摊平是 $2\\pi r\\times h(r)\\times dr$ 的薄板。',
          '钟形山 $V(R)=\\pi(1-\\mathrm e^{-R^2})$：$R=1,2,3$ 时约为 $1.9859$、$3.0841$、$3.1412$。',
          '餐巾环的体积是 $\\tfrac{\\pi h^3}{6}$，与球的大小无关。',
        ],
        next: '$R$ 越大，$V(R)$ 越接近 $\\pi$——可这座山一直延伸到无穷远。下一章给"伸向无穷"的积分一个确切的意思：整座钟形山的体积恰好是 $\\pi$。',
      });
    },
  });

  const CH = Book.chapter({
    id: 'volume', volume: 'v2',
    title: '一片一片', subtitle: '体积：截面、圆盘与壳层',
    blurb: '立体切成薄片，体积就是截面积的积分；绕轴旋转的立体，可以切圆盘，也可以剥成一层层的壳。',
    question: '开普勒买酒时就琢磨过：酒桶这样弯弯的形状，**到底装了多少？**——把立体切成薄片，每一片都是积分里的一个 $dx$。',
    outro: '体积是截面积的积分；旋转体可以切圆盘，也可以剥壳。钟形山的体积是 $\\pi(1-\\mathrm{e}^{-R^2})$——可这座山一直延伸到无穷远。',
    scenes: SCENES,
  });
  CH.kit = KIT;
})();
