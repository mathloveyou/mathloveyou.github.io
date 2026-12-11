/* =========================================================
   长镜头 · 卷二第六章 —— 有限与无限
   两条尾巴 → 把数轴压一压（面积不变）→ 托里拆利的号角 → 钟形的尾巴 → 整座钟形山
   二维部分画在世界坐标里；三维部分用 V2.cam 投影到像素。
   平面上的曲线"立"成三维时，逐点在两种画法之间插值，所以整段没有剪辑。
   ========================================================= */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const VA = { xmin: -0.95, xmax: 10.85, ymin: -2.5, ymax: 1.95 };   // 两个面板：上 1/x，下 1/x²
  const VB = { xmin: -0.5, xmax: 4.5, ymin: -0.38, ymax: 1.34 };     // 钟形的尾巴
  const VC = { xmin: -3.3, xmax: 3.3, ymin: -0.9, ymax: 2.0 };       // 整条钟形曲线
  const Y1 = 0.3, Y2 = -2.0, HK = 1.1;                               // 两个面板的基线、高度比例
  const SMAX = 10.6;                                                 // 面板里画到的最右端（画面横坐标）
  const XH = 14;                                                     // 号角画到 x = 14（早已出了画面）
  const XP = 3.3;                                                    // 钟形山画到半径 3.3
  const fA = x => 1 / x, fB = x => 1 / (x * x), ex = x => Math.exp(-x), bell = V2.bell;
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const sup = n => String(n).split('').map(ch => SUP[ch] || ch).join('');
  const fix = (x, d) => U.fmt(x, d, { fixed: true });
  const big = x => {
    if (x < 1e5) return U.fmt(x, x < 10 ? 2 : x < 1000 ? 1 : 0);
    let e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
    if (+m.toFixed(1) >= 10) { e++; m /= 10; }
    const ms = m.toFixed(1);
    return (ms === '1.0' ? '' : ms + '×') + '10' + sup(e);
  };
  const tiny = x => {
    if (x >= 1e-3) return U.fmt(x, 5);
    const e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
    return m.toFixed(2) + '×10' + sup(e);
  };
  const bellTail = a => V2.SQRTPI / 2 * (1 - V2.erf(a));
  // 号角的表面积：2π∫₁ᵇ (1/x)√(1+1/x⁴) dx，令 x = eᵘ
  const surf = b => 2 * Math.PI * V2.simpson(u => Math.sqrt(1 + Math.exp(-4 * u)), 0, Math.log(b), 160);

  /* ---------- 数轴的伸缩：画面横坐标 s = 1 + (1−t)(x−1) + t·ln x；高度除以 ds/dx，面积不变 ---------- */
  const sOf = (x, t) => 1 + (1 - t) * (x - 1) + t * Math.log(x);
  const dS = (x, t) => (1 - t) + t / x;
  function xOf(s, t) {                  // sOf 的反函数（x ≥ 1 时单调，二分）
    if (s <= 1) return 1;
    let lo = 0, hi = 16;
    for (let i = 0; i < 48; i++) { const m = (lo + hi) / 2; if (sOf(Math.exp(m), t) < s) lo = m; else hi = m; }
    return Math.exp((lo + hi) / 2);
  }
  /** 面板里的曲线（画面坐标）：x 从 1 到 x1，按几何级数取样 */
  function curve(f, t, Y0, x1, n = 200) {
    const pts = [], L = Math.log(Math.max(x1, 1.000001));
    for (let i = 0; i <= n; i++) { const x = Math.exp(L * i / n); pts.push([sOf(x, t), Y0 + HK * f(x) / dS(x, t)]); }
    return pts;
  }

  /* ---------- 像素坐标里的小工具 ---------- */
  function drawPx(p, pts, o) {
    const c = p.ctx;
    c.beginPath();
    pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    p._stroke(o, o.color, o.width);
  }
  const mix = (a2, a3, k) => a2.map((q, i) => [U.lerp(q[0], a3[i][0], k), U.lerp(q[1], a3[i][1], k)]);
  /** 三维折线分前后两层：比轴上参照点更靠近观者的算"前"，背面淡一些 */
  function stroke3(p, cam, pts, col, al, back, width, ref) {
    const c = p.ctx;
    const proj = pts.map(q => cam.P(q[0], q[1], q[2]));
    const front = pts.map((q, i) => proj[i][2] >= ref(q) - 1e-9);
    for (const want of [false, true]) {
      c.beginPath();
      let pen = false;
      for (let i = 0; i < proj.length; i++) {
        if (front[i] === want) { if (!pen) { c.moveTo(proj[i][0], proj[i][1]); pen = true; } else c.lineTo(proj[i][0], proj[i][1]); }
        else if (pen) { c.lineTo(proj[i][0], proj[i][1]); pen = false; }
      }
      p._stroke({ color: col, width, alpha: al * (want ? 1 : back), glow: want && width >= 1.8 }, col, width);
    }
  }
  const circleZ = (rho, z, n = 96) => { const pts = []; for (let k = 0; k <= n; k++) { const t = k / n * TAU; pts.push([rho * Math.cos(t), rho * Math.sin(t), z]); } return pts; };
  function ticks(p, Y0, xs, t, al) {
    if (al <= 0.01) return;
    const C = Theme.c;
    for (const x of xs) {
      const s = sOf(x, t);
      if (s > SMAX + 0.05) continue;
      p.seg(s, Y0 - 0.05, s, Y0 + 0.05, { color: C.axis, width: 1, alpha: al, glow: false });
      p.label(x >= 1000 ? '10' + sup(Math.round(Math.log10(x))) : String(x), s, Y0, { dy: 12, align: 'center', size: 11, num: true, color: C.muted, alpha: al });
    }
  }

  /* ---------- 时间线 ---------- */
  const morphT = A => (A.on('squeeze') ? A.e('squeeze', 0.03, 0.34, U.sine) * (1 - A.e('squeeze', 0.86, 1, U.sine)) : 0);
  function bLine(A) {
    if (!A.reached('squeeze')) return U.lerp(1, 10, A.e('race', 0.16, 0.86, U.sine));
    return Math.exp(U.lerp(Math.log(10), Math.log(1e4), A.e('squeeze', 0.4, 0.8, U.sine)));
  }
  const bNow = A => A.param('b', bLine(A));
  const small = p => p.H < 300 || p.W < 480;                          // 窄屏上画布很矮：只留最要紧的标注
  const handleOn = A => A.on('race') && A.p('race') > 0.2;

  /* ---------- 第 1、2 步：两条尾巴，压缩数轴 ---------- */
  function drawTails(p, A) {
    const C = Theme.c;
    const t = morphT(A), b = bNow(A);
    const x1 = xOf(SMAX, t);
    const grow = A.e('race', 0, 0.16, U.sine);                       // 开场：曲线从左往右画出来
    const xs = Math.exp(Math.log(x1) * grow);
    const fadeB = 1 - A.e('squeeze', 0.84, 0.95);                    // 末尾：下面板、阴影、读数退场
    const lineA = A.e('race', 0.12, 0.2) * fadeB;
    const tickInt = 1 - U.smooth((t - 0.05) / 0.3), tickPow = U.smooth((t - 0.6) / 0.3);
    const cellA = A.e('squeeze', 0.3, 0.38) * (1 - A.e('squeeze', 0.8, 0.86));
    const noteA = A.e('squeeze', 0.62, 0.68) * (1 - A.e('squeeze', 0.8, 0.85));
    [[fA, Y1, 1, 'a'], [fB, Y2, fadeB, 'b']].forEach(([f, Y0, al, key]) => p.group(al, () => {
      Film.axisH(p, Y0, -0.45, SMAX + 0.15, { label: 'x', key: 'ax' + key });
      ticks(p, Y0, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], t, tickInt);
      ticks(p, Y0, [1, 10, 100, 1000, 10000], t, tickPow);
      const bb = Math.min(b, x1);
      if (bb > 1.001 && lineA > 0) p.group(lineA, () => {
        const pts = curve(f, t, Y0, bb);
        pts.push([sOf(bb, t), Y0], [1, Y0]);
        p.poly(pts, { fill: Theme.a('blue', .26), stroke: false });
      });
      if (xs > 1.0001) p.path(curve(f, t, Y0, xs), { color: C.blue, width: 2.4 });
    }));
    const sm = small(p), fs = sm ? 12 : 15;
    p.tex('fa', '\\cf{y=\\frac1x}', sOf(1.5, t), Y1 + HK * fA(1.5) / dS(1.5, t), { dx: 10, dy: -4, ax: 0, ay: 1, size: fs, alpha: grow });
    p.tex('fb', '\\cf{y=\\frac1{x^2}}', sOf(1.3, t), Y2 + HK * fB(1.3) / dS(1.3, t), { dx: 10, dy: -4, ax: 0, ay: 1, size: fs, alpha: grow * fadeB });
    // 每一格（x 乘以 e）下面积都是 1
    if (cellA > 0) {
      for (let k = 0; k <= 9; k++) {
        const x = Math.exp(k), s = sOf(x, t), s2 = sOf(x * Math.E, t);
        if (s > SMAX) break;
        p.seg(s, Y1, s, Y1 + HK * fA(x) / dS(x, t), { color: C.gold, width: 1, alpha: .75 * cellA, glow: false });
        if (s2 <= SMAX + 0.05 && x * Math.E <= b * 1.0001) p.label('1', (s + s2) / 2, Y1 + HK * 0.5, { align: 'center', size: sm ? 11 : 13, num: true, color: C.ink, alpha: cellA });
      }
    }
    // 右端点 b
    if (lineA > 0) {
      const sb = sOf(b, t);
      if (sb <= SMAX + 0.1) {
        p.seg(sb, Y2, sb, Y1 + HK + 0.06, { color: C.accent, width: 1.5, alpha: .85 * lineA });
        p.dot(sb, Y1, { color: C.gold, r: 4.5, alpha: lineA });
        if (!handleOn(A)) p.dot(sb, Y2, { color: C.gold, r: 4.5, alpha: lineA });
        p.tex('lb', '\\cx{b}', sb, Y1 + HK + 0.06, { dy: -3, ay: 1, size: fs, alpha: lineA });
      }
      // 读数：两块面积
      if (sm) {
        p.label('ln b = ' + fix(Math.log(b), 4), SMAX, Y1 + 0.75, { align: 'right', mono: true, size: 12, color: C.violet, alpha: lineA, bg: true });
        p.label('1 − 1/b = ' + fix(1 - 1 / b, 4), SMAX, Y2 + 0.75, { align: 'right', mono: true, size: 12, color: C.violet, alpha: lineA, bg: true });
      } else {
        p.tex('ha', '\\cv{\\int_1^{b}\\frac{dx}{x}=\\ln b}', SMAX, Y1 + 0.8, { ax: 1, ay: .5, size: 14, alpha: lineA, bg: true });
        p.label(fix(Math.log(b), 4), SMAX, Y1 + 0.38, { align: 'right', mono: true, size: 16, color: C.violet, alpha: lineA, bg: true });
        p.tex('hb', '\\cv{\\int_1^{b}\\frac{dx}{x^2}=1-\\frac1b}', SMAX, Y2 + 0.8, { ax: 1, ay: .5, size: 14, alpha: lineA, bg: true });
        p.label(fix(1 - 1 / b, 4), SMAX, Y2 + 0.38, { align: 'right', mono: true, size: 16, color: C.violet, alpha: lineA, bg: true });
      }
      if (A.reached('squeeze')) p.labelPx('b = ' + big(b), 12, sm ? 8 : 16, { base: 'top', size: sm ? 11.5 : 13, mono: true, color: C.gold, alpha: lineA });
    }
    if (noteA > 0 && !sm) {
      p.label('平带无限长：面积没有上限', 4.1, Y1 + HK + 0.3, { align: 'center', size: 13, color: C.ink, alpha: noteA, bg: true, serif: true });
      p.label('尾巴迅速变细：面积停在 1', 4.1, Y2 + 0.62, { align: 'center', size: 13, color: C.ink, alpha: noteA, bg: true, serif: true });
    }
  }

  /* ---------- 第 3 步：托里拆利的号角 ---------- */
  const RINGS = [1, 1.35, 1.75, 2.2, 2.8, 3.5, 4.3, 5.2, 6.2, 7.3, 8.5, 9.8, 11.2, 12.6];
  function hornCam(p, A) {
    const sc = Math.min(p.W / 8.2, p.H / 3.0);
    return V2.cam({ yaw: 0.46 - 0.14 * A.e('horn', 0.1, 1, U.sine), pitch: 0.3, scale: sc, cx: p.W * 0.07, cy: p.H * 0.48 });
  }
  function drawHorn(p, A) {
    const C = Theme.c, cam = hornCam(p, A);
    const k = A.e('horn', 0, 0.16, U.sine);                         // 平面上的曲线"立"起来
    const th = TAU * A.e('horn', 0.17, 0.42, U.sine);               // 扫过的角度
    const ref = q => cam.P(q[0], 0, 0)[2];
    const pt = (x, a) => [x, -fA(x) * Math.sin(a), fA(x) * Math.cos(a)];
    const geo = i => Math.exp(Math.log(XH) * i / 90);
    drawPx(p, mix([[p.X(-0.45), p.Y(Y1)], [p.X(SMAX + 0.15), p.Y(Y1)]], [cam.P(0, 0, 0), cam.P(XH, 0, 0)], k), { color: C.axis, width: 1, glow: false, dash: k > 0.6 ? [4, 5] : null });
    if (th > 0) {
      for (const x of RINGS) {
        const n = Math.max(2, Math.ceil(th / TAU * 72)), pts = [];
        for (let j = 0; j <= n; j++) pts.push(pt(x, th * j / n));
        stroke3(p, cam, pts, C.blue, .8, .3, 1, ref);
      }
      for (let s = 1; s < 16; s++) {
        const a = s / 16 * TAU;
        if (a > th + 1e-6) break;
        const pts = [];
        for (let i = 0; i <= 90; i++) pts.push(pt(geo(i), a));
        stroke3(p, cam, pts, C.blue, .55, .3, 1, ref);
      }
      if (th < TAU - 1e-4) {
        const pts = [];
        for (let i = 0; i <= 90; i++) pts.push(pt(geo(i), th));
        stroke3(p, cam, pts, C.blue, 1, .5, 2.2, ref);
      }
    }
    // 被旋转的那条曲线：先从面板里的位置过渡过来
    const p2 = [], p3 = [];
    for (let i = 0; i <= 120; i++) { const x = Math.exp(Math.log(XH) * i / 120); p2.push([p.X(x), p.Y(Y1 + HK * fA(x))]); p3.push(cam.P(x, 0, fA(x))); }
    drawPx(p, mix(p2, p3, k), { color: C.blue, width: 2.6 });
    // 读数：b 走向无穷，体积停在 π，表面积一直涨
    const hudA = A.e('horn', 0.42, 0.5);
    if (hudA > 0) {
      const b = Math.exp(U.lerp(Math.log(10), Math.log(1e9), A.e('horn', 0.46, 0.94, U.sine)));
      Film.hud(p, [['号角长到 b', big(b), 'gold'], ['体积 V(b)', fix(Math.PI * (1 - 1 / b), 6), 'violet'], ['表面积 S(b)', fix(surf(b), 2), 'accent']],
        { alpha: hudA, row: true, gap: Math.min(150, (p.W - 30) / 3), size: small(p) ? 12.5 : 15, x: small(p) ? 12 : 18, y: small(p) ? 8 : 16 });
    }
    const sm = small(p), vA = A.e('horn', 0.44, 0.52) * (sm ? 1 - A.e('horn', 0.66, 0.7) : 1);
    p.texPx('hv', '\\cv{V}=\\int_1^{b}\\pi\\,\\cf{\\frac{1}{x^2}}\\,dx\\ \\to\\ \\pi', sm ? 10 : 18, p.H - (sm ? 8 : 16), { ax: 0, ay: 1, size: sm ? 12 : 15, alpha: vA, bg: true });
    p.texPx('hs', '\\ct{S}\\ \\ge\\int_1^{b}2\\pi\\,\\cf{\\frac{1}{x}}\\,dx\\ \\to\\ \\infty', p.W - (sm ? 10 : 18), p.H - (sm ? 8 : 16), { ax: 1, ay: 1, size: sm ? 12 : 15, alpha: A.e('horn', 0.68, 0.76), bg: true });
  }

  /* ---------- 第 4 步：钟形的尾巴 ---------- */
  function drawBell(p, A) {
    const C = Theme.c;
    const inA = A.e('bell', 0, 0.08);
    const panA = A.e('bell', 0.8, 1, U.sine);                         // 镜头拉开，露出整条钟形
    const cmpA = 1 - A.e('bell', 0.8, 0.9);                          // e^{-x} 与读数退场
    const a = U.lerp(0.5, 3, A.e('bell', 0.12, 0.6, U.sine));
    const tailA = A.e('bell', 0.1, 0.16) * (1 - A.e('bell', 0.6, 0.66));
    const cageA = A.e('bell', 0.64, 0.72) * cmpA;
    p.group(inA, () => {
      Film.axisH(p, 0, U.lerp(-0.45, -3.2, panA), U.lerp(4.4, 3.2, panA), { label: 'x', key: 'axb' });
      Film.axisV(p, 0, -0.06, 1.24, { label: 'y', key: 'ayb', alpha: 1 - panA });
      p.group(cmpA, () => {
        if (tailA > 0) p.group(tailA, () => {
          p.shade(ex, a, 4.6, { fill: Theme.a('ink2', .16) });
          p.shade(bell, a, 4.6, { fill: Theme.a('blue', .55) });
          p.seg(a, 0, a, ex(a) + 0.1, { color: C.accent, width: 1.6 });
          p.tex('la', '\\cx{a}', a, ex(a) + 0.1, { dy: -3, ay: 1, size: 15 });
        });
        if (cageA > 0) p.group(cageA, () => {
          const cage = [[0, 0], [0, 1], [1, 1]];
          for (let i = 0; i <= 50; i++) { const x = 1 + 3.6 * i / 50; cage.push([x, ex(x)]); }
          cage.push([4.6, 0]);
          p.poly(cage, { fill: Theme.a('ink2', .08), color: Theme.a('ink2', .55), width: 1.2, dash: [4, 4] });
          p.shade(bell, 0, 4.6, { fill: Theme.a('blue', .32) });
          p.label('笼子：面积 1 + 1/e ≈ 1.368', 2.6, 0.52, { align: 'center', size: 13, color: C.ink2, bg: true });
        });
        p.fn(ex, { color: C.ink2, width: 1.8, dash: [6, 5], from: 0, to: 4.6, alpha: .9 });
        p.tex('le', '\\e^{-x}', 3.55, ex(3.55), { dy: -8, ay: 1, size: 15, color: 'ink2' });
      });
      p.fn(bell, { color: C.blue, width: 2.6, from: -3.6, to: 4.6 });
      p.tex('lbl', '\\cf{y=\\e^{-x^2}}', 0.08, 1, { dx: 10, dy: -8, ax: 0, ay: 1, size: 16, alpha: 1 - panA });
    });
    if (tailA * cmpA > 0) {
      Film.hud(p, [['e⁻ˣ 从 a 往后的尾巴', tiny(ex(a)), 'ink2'], ['e⁻ˣ² 从 a 往后的尾巴', tiny(bellTail(a)), 'blue']], { alpha: tailA * cmpA, right: true, x: small(p) ? 10 : 18, y: small(p) ? 6 : 16, size: small(p) ? 12.5 : 15 });
    }
    if (cageA > 0) p.texPx('cg', '\\int_0^{\\infty}\\cf{\\e^{-x^2}}\\,dx\\ \\le\\ 1+\\tfrac{1}{\\e}', p.W - (small(p) ? 8 : 18), small(p) ? 6 : 18, { ax: 1, ay: 0, size: small(p) ? 13 : 16, alpha: cageA, bg: true });
  }

  /* ---------- 第 5 步：整座钟形山 ---------- */
  function hillCam(p, A) {
    const k = A.e('mountain', 0, 0.16, U.sine);
    const sc = Math.min(p.W / 7.0, p.H / 2.6);
    return V2.cam({ yaw: U.lerp(0, -0.62, k) + 0.32 * A.e('mountain', 0.16, 1), pitch: U.lerp(0.02, 0.5, k), scale: sc, cx: p.W / 2, cy: p.H * 0.56 });
  }
  function drawMountain(p, A) {
    const C = Theme.c, cam = hillCam(p, A);
    const k = A.e('mountain', 0, 0.16, U.sine);
    const th = Math.PI * A.e('mountain', 0.17, 0.42, U.sine);
    const shellA = A.e('mountain', 0.42, 0.48);
    const R = U.lerp(0.12, 3.05, A.e('mountain', 0.44, 0.9, U.sine));
    const ref = q => cam.P(0, 0, q[2])[2];
    const pt = (r, a) => [r * Math.cos(a), r * Math.sin(a), bell(Math.abs(r))];
    // 地面上的轴与圆
    drawPx(p, mix([[p.X(-3.2), p.Y(0)], [p.X(3.2), p.Y(0)]], [cam.P(-XP, 0, 0), cam.P(XP, 0, 0)], k), { color: C.axis, width: 1, glow: false });
    if (k > 0) stroke3(p, cam, circleZ(XP, 0), Theme.a('ink2', .5), k, .6, 1, ref);
    // 旋转：剖面（过山顶的一条直线）绕竖直轴转半圈，就扫出整座山
    if (th > 0) {
      const al = U.lerp(.85, .3, shellA);
      for (let j = 1; j <= 10; j++) {
        const r = XP * j / 10, n = Math.max(2, Math.ceil(th / Math.PI * 48)), P1 = [], P2 = [];
        for (let i = 0; i <= n; i++) { const a = th * i / n; P1.push(pt(r, a)); P2.push(pt(-r, a)); }
        stroke3(p, cam, P1, C.blue, .8 * al, .3, 1, ref);
        stroke3(p, cam, P2, C.blue, .8 * al, .3, 1, ref);
      }
      for (let s = 1; s < 12; s++) {
        const a = s / 12 * Math.PI;
        if (a > th + 1e-6) break;
        const pts = [];
        for (let i = 0; i <= 80; i++) pts.push(pt(-XP + 2 * XP * i / 80, a));
        stroke3(p, cam, pts, C.blue, .6 * al, .3, 1, ref);
      }
      if (th < Math.PI - 1e-4) {
        const pts = [];
        for (let i = 0; i <= 80; i++) pts.push(pt(-XP + 2 * XP * i / 80, th));
        stroke3(p, cam, pts, C.blue, 1, .5, 2.2, ref);
      }
    }
    // 剥壳：半径 R 以内亮起来，朱色是最外一层壳
    if (shellA > 0) {
      p.group(shellA, () => {
        V2.revolveZ(p, cam, bell, R, { rings: U.clamp(Math.round(R * 4), 2, 12), spokes: 24, color: C.blue, alpha: .95 });
        const z = bell(R);
        stroke3(p, cam, circleZ(R, z), C.accent, 1, .35, 2, ref);
        stroke3(p, cam, circleZ(R, 0), C.accent, .5, .35, 1.1, ref);
        for (let s = 0; s < 16; s++) {
          const a = s / 16 * TAU, q0 = [R * Math.cos(a), R * Math.sin(a), 0];
          const front = cam.P(q0[0], q0[1], 0)[2] >= cam.P(0, 0, 0)[2];
          V2.line3(p, cam, [q0, [q0[0], q0[1], z]], { color: C.accent, width: 1, alpha: front ? .75 : .25, glow: false });
        }
      });
    }
    // 剖面：平面上的钟形曲线"立"起来
    const p2 = [], p3 = [];
    for (let i = 0; i <= 120; i++) { const x = -XP + 2 * XP * i / 120; p2.push([p.X(x), p.Y(bell(x))]); p3.push(cam.P(x, 0, bell(x))); }
    drawPx(p, mix(p2, p3, k), { color: C.blue, width: U.lerp(2.6, 1.8, shellA), alpha: U.lerp(1, .8, shellA) });
    // 读数
    const sm = small(p);
    if (shellA > 0) {
      const V = Math.PI * (1 - Math.exp(-R * R));
      Film.hud(p, [['半径 R', fix(R, 2), 'gold'], ['体积 V(R)', V.toFixed(7), 'violet']],
        { alpha: shellA, row: true, gap: Math.min(150, p.W * 0.3), size: sm ? 12.5 : 15, x: sm ? 12 : 18, y: sm ? 8 : 16 });
      if (!sm) {
        [1, 2, 3].forEach((r0, i) => {
          const a = shellA * U.smooth((R - r0 + 0.12) / 0.12);
          if (a > 0) p.labelPx('R = ' + r0 + '　' + (Math.PI * (1 - Math.exp(-r0 * r0))).toFixed(4) + '…', p.W - 16, 24 + i * 24, { align: 'right', size: 12.5, mono: true, color: C.violet, alpha: a, bg: true });
        });
      }
    }
    const endA = A.e('mountain', 0.9, 0.97);
    if (endA > 0) {
      if (sm) p.texPx('pi', '\\cv{V=\\pi=3.14159265\\ldots}', p.W / 2, p.H - 8, { ay: 1, size: 16, alpha: endA, bg: true });
      else p.texPx('pi', '\\cv{V=\\pi=3.14159265\\ldots}', p.W / 2, p.H * 0.18, { size: 24, alpha: endA, bg: true });
    }
  }

  Book.film('improper', {
    after: 'harmonic', id: 'film', title: '长镜头：有限与无限',
    intro: [
      '这一幕是一段**长镜头**：不剪辑，一口气看完"有限"与"无限"的分界——从两条尾巴，到号角，再到整座钟形山。',
      '它会自己播放。你可以随时**点击画面暂停**，拖动时间轴来回看，或者点下面任意一步直接跳过去。第一步暂停时，金色的 $b$ 可以拖动。',
    ],
    outro: [
      '颜色始终不变：{f|蓝}是被积函数和它下面的面积，{v|紫}是累积起来的面积与体积，{x|金}是跑向无穷的右端点，{t|朱}是扫过去的竖线、发散的表面积和最外一层壳。',
    ],
    film: {
      title: '有限与无限',
      aspect: 0.72,
      legend: [['blue', '$f$ 与面积'], ['violet', '累积'], ['gold', '$b$'], ['accent', '扫动 · 发散']],
      plot: { grid: false, axes: false },
      steps: [
        { id: 'race', dur: 14, title: '两条尾巴',
          tex: '\\int_1^{\\cx{b}}\\cf{\\frac{dx}{x}}=\\cv{\\ln b}\\qquad \\int_1^{\\cx{b}}\\cf{\\frac{dx}{x^2}}=\\cv{1-\\frac1b}',
          say: ['上面是 $y=\\frac1x$，下面是 $y=\\frac1{x^2}$：两条曲线都贴着 $x$ 轴，越走越低。', '让右端点 $b$ 向右走，两块面积一起长……', '到 $b=10$，一个是 $2.30$，一个是 $0.90$。看上去差不多——可 $b$ 还要一直走下去。'] },
        { id: 'squeeze', dur: 18, title: '把数轴压一压',
          tex: 'x=\\e^{u}:\\qquad \\cf{\\frac{dx}{x}}=du,\\qquad \\cf{\\frac{dx}{x^2}}=\\e^{-u}\\,du',
          say: [[0, '画面放不下了。把数轴按对数压缩：$x$ 每乘以 $\\e$，就向右走一格；高度跟着调整，面积一点不变（第四章的"伸缩的数轴"）。'],
            [0.38, '$\\frac1x$ 被压成了一条高度为 $1$ 的平带：每一格的面积都是 $1$，$b$ 走多远，面积就涨多少。'],
            [0.6, '$\\frac1{x^2}$ 却被压成了 $\\e^{-u}$，一条迅速变细的尾巴。$b=10^4$ 时，一个是 $\\ln b\\approx9.21$，一个是 $0.9999$。'],
            [0.84, '记住上面这条 $\\frac1x$：它马上要转起来。']] },
        { id: 'horn', dur: 16, title: '托里拆利的号角',
          tex: '\\cv{V}=\\int_1^{\\infty}\\pi\\,\\cf{\\frac{1}{x^2}}\\,dx=\\pi,\\qquad \\ct{S}\\ \\ge\\int_1^{\\infty}2\\pi\\,\\cf{\\frac{1}{x}}\\,dx=\\infty',
          say: [[0, '把 $y=\\frac1x$ 绕 $x$ 轴转一圈：托里拆利的号角。'],
            [0.44, '体积是 $\\int\\pi\\cdot\\frac1{x^2}dx$——正是下面那条收敛的尾巴，停在 $\\pi$。'],
            [0.7, '表面积至少是 $\\int2\\pi\\cdot\\frac1x\\,dx$——正是上面那条平带，没有尽头。']] },
        { id: 'bell', dur: 13, title: '钟形的尾巴',
          tex: '\\cf{\\e^{-x^2}}\\le\\e^{-x}\\ (x\\ge1)\\ \\Longrightarrow\\ \\int_0^{\\infty}\\cf{\\e^{-x^2}}\\,dx\\le1+\\tfrac{1}{\\e}',
          say: [[0, '指数的尾巴也是有限的：$\\int_0^\\infty\\e^{-x}dx=1$。'],
            [0.14, '钟形曲线 $\\e^{-x^2}$ 的尾巴细得多：从 $a$ 往后，它比 $\\e^{-x}$ 的尾巴小得越来越多。'],
            [0.62, '$x\\ge1$ 时它整条躲在 $\\e^{-x}$ 下面，被关进一个面积为 $1+\\frac1{\\e}$ 的笼子：钟形曲线下的面积是有限的。']] },
        { id: 'mountain', dur: 16, title: '整座钟形山',
          tex: '\\cv{V}=\\int_0^{\\infty}2\\pi r\\,\\cf{\\e^{-r^2}}\\,dr=\\lim_{R\\to\\infty}\\pi\\big(1-\\e^{-R^2}\\big)=\\pi',
          say: [[0, '把整条钟形曲线立起来，绕竖直轴转一圈：一座没有山脚的山。'],
            [0.42, '一层一层剥壳，半径 $R$ 越来越大：$1.9859$、$3.0841$、$3.1412$……'],
            [0.86, '整座山的体积，恰好是 $\\pi$。下一章，用它算出钟形曲线下的面积。']] },
      ],
      camera(p, A) {
        const v = A.reached('bell') ? Film.lerpView(VB, VC, A.e('bell', 0.8, 1, U.sine)) : VA;
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        if (!A.reached('horn')) drawTails(p, A);
        else if (!A.reached('bell')) drawHorn(p, A);
        else if (!A.reached('mountain')) drawBell(p, A);
        else drawMountain(p, A);
      },
      handles: [
        { param: 'b', color: 'gold', hidden: A => !handleOn(A),
          get: A => [bNow(A), Y2], set: x => U.clamp(x, 1, 10.4) },
      ],
    },
  });
})();
