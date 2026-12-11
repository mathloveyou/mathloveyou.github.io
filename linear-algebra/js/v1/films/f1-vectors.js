/* =========================================================
   长镜头 · 卷一第一章 —— 箭头与坐标（约 70 秒，插在 ops 之后）
   1 一支箭头分解成绿色 v₁î 与朱色 v₂ĵ；箭头转一圈，两段分量一路跟着（v 始终等于 v₁î + v₂ĵ）
   2 分量相加本身就是向量加法：两段分量变成任意的 a、b，首尾相接，再补成平行四边形
   3 数乘：c 从 1 伸到 2.4、缩到 0（零向量）、变负（掉头），始终在一条过原点的直线上
   4 镜头俯身：平面放倒成地面，竖起"天"；金色箭头升起，拉出东、北、天三段分量
   5 勾股定理用两次：先地面上的对角线，再竖起来的直角三角形，得到长度
   全程用 LA.cam 正交投影：前三步是正上方俯视（与平面图完全一致），第四步镜头俯身，升到三维。
   ========================================================= */
(function () {
  'use strict';
  const TOP = { yaw: 0, pitch: Math.PI / 2 };
  const V3 = { yaw: -0.62, pitch: 0.4 };
  const A_END = [3, 1], B_END = [-1, 2.5];
  const TOUR = [[3, 2], [-1.5, 3], [-3, -1.5], [2, -2.5], [3, 2]];
  const CS = [1, 2.4, 0.5, 0, -1.6, 1];
  let lastP = null, lastCam = null;

  const lerp = U.lerp;
  const lerpV = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const snap = v => Math.round(v * 2) / 2;
  const tn = (v, d = 1) => LA.fmt(v, d).replace('−', '-');
  const pair = (v, d = 1) => '(' + v.map(x => LA.fmt(x, d)).join(', ') + ')';
  const colTex = (v, mac, d = 1) => '\\begin{bmatrix}' + v.map((x, i) => { const m = Array.isArray(mac) ? mac[i] : mac; return m ? m + '{' + tn(x, d) + '}' : tn(x, d); }).join('\\\\') + '\\end{bmatrix}';
  const rot = (v, t) => [v[0] * Math.cos(t) - v[1] * Math.sin(t), v[0] * Math.sin(t) + v[1] * Math.cos(t)];

  /* ---------- 三维小件 ---------- */
  const P3 = (cam, q) => cam.P(q[0], q[1], q[2] || 0);
  function seg3(p, cam, a, b, o) { const A = P3(cam, a), B = P3(cam, b); p.seg(p.ix(A[0]), p.iy(A[1]), p.ix(B[0]), p.iy(B[1]), o); }
  function vec3(p, cam, a, b, o) { LA.arrow3(p, cam, [a[0], a[1], a[2] || 0], [b[0], b[1], b[2] || 0], o); }
  function tex3(p, cam, key, src, q, o = {}) { const P = P3(cam, q); p.texPx(key, src, P[0] + (o.dx || 0), P[1] + (o.dy || 0), o); }
  function corner3(p, cam, c, u1, u2, s, o) {
    const a = [c[0] + u1[0] * s, c[1] + u1[1] * s, c[2] + u1[2] * s], b = [a[0] + u2[0] * s, a[1] + u2[1] * s, a[2] + u2[2] * s];
    seg3(p, cam, a, b, o); seg3(p, cam, b, [c[0] + u2[0] * s, c[1] + u2[1] * s, c[2] + u2[2] * s], o);
  }
  /** 镜头：前三步正上方俯视；第四步俯身到斜上方；第五步末尾缓缓绕一点 */
  function camOf(p, A) {
    const k = A.reached('lift') ? A.e('lift', 0, 0.38, U.sine) : 0;
    const orb = A.reached('len') ? 0.5 * A.e('len', 0.66, 1, U.sine) : 0;
    const yaw = lerp(TOP.yaw, V3.yaw, k) + orb, pitch = lerp(TOP.pitch, V3.pitch, k);
    const sc = lerp(Math.min(p.W / 10.6, p.H / 7.8), Math.min(p.W, p.H) / 6.9, k);
    const ce = lerpV([0.5, 0.6, 0], [1.3, 1.0, 1.15], k);
    const q = LA.cam({ yaw, pitch, scale: sc, cx: 0, cy: 0 }).P(ce[0], ce[1], ce[2]);
    return LA.cam({ yaw, pitch, scale: sc, cx: p.W / 2 - q[0], cy: p.H / 2 - q[1] });
  }
  /** 手柄用：俯视时画布世界坐标 ↔ 平面坐标 */
  function from2D(x, y) {
    if (!lastP || !lastCam) return [0, 0];
    const o = lastCam.o;
    return [(lastP.X(x) - o.cx) / o.scale, (o.cy - lastP.Y(y)) / o.scale];
  }
  function to2D(q) {
    if (!lastP || !lastCam) return [0, 0];
    const P = P3(lastCam, q);
    return [lastP.ix(P[0]), lastP.iy(P[1])];
  }

  /* ---------- 时间轴上的几个量 ---------- */
  function tour(u) {
    const n = TOUR.length - 1, s = Math.min(n - 1e-9, Math.max(0, u) * n), i = Math.floor(s);
    return lerpV(TOUR[i], TOUR[i + 1], U.smoother(s - i));
  }
  function vSplit(A) {
    const u = A.p('split', 0.55, 0.95);
    if (u > 0 && u < 1) return tour(u);
    const g = A.e('split', 0.12, 0.25);
    return [3 * g, 2 * g];
  }
  const vNow = A => A.param('v', vSplit(A));
  function a0(A) {
    const m = A.e('add', 0.14, 0.34), u = A.p('add', 0.68, 0.98);
    return rot(lerpV([3, 0], A_END, m), 0.55 * Math.sin(2 * Math.PI * u));
  }
  function b0(A) {
    const m = A.e('add', 0.14, 0.34), u = A.p('add', 0.68, 0.98);
    return rot(lerpV([0, 2], B_END, m), -0.8 * Math.sin(2 * Math.PI * u));
  }
  const aNow = A => A.param('a', a0(A));
  const bNow = A => A.param('b', b0(A));
  function cNow(A) {
    const u = A.p('scale', 0.12, 0.95), n = CS.length - 1, s = Math.min(n - 1e-9, u * n), i = Math.floor(s);
    return lerp(CS[i], CS[i + 1], U.smoother(s - i));
  }
  const svNow = A => A.param('sv', [2, 1]);
  /** 第三到第五步的金色箭头 */
  function vGold(A) {
    if (!A.reached('lift')) { const s = svNow(A); return [s[0], s[1], 0]; }
    const m = A.e('lift', 0.05, 0.35), r = A.e('lift', 0.38, 0.55);
    return [lerp(2, 3, m), lerp(1, 2, m), 2.5 * r];
  }

  Book.film('vectors', {
    after: 'ops', id: 'film', title: '长镜头：箭头与坐标',
    intro: [
      '这一幕是一段**长镜头**：一口气看完箭头怎样变成一列数、怎样相加和伸缩，最后升到三维、算出长度。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去；暂停时，带光晕的点可以用手拖。',
    ],
    outro: [
      '颜色从头到尾不变：{i|绿}是东（第一个分量），{j|朱}是北（第二个分量），{k|蓝}是天（第三个分量），{x|金}是被拆开的向量，{b|紫}是运算的结果。',
    ],
    film: {
      title: '箭头与坐标',
      aspect: 0.72,
      legend: [['green', '东 · $\\hat\\imath$'], ['accent', '北 · $\\hat\\jmath$'], ['blue', '天 · $\\hat k$'], ['gold', '$\\vec v$'], ['violet', '结果']],
      plot: { grid: false, axes: false },
      steps: [
        { id: 'split', dur: 14, title: '一支箭头，两段分量', tex: '\\cx{\\vec v}=\\ci{v_1}\\,\\hat\\imath+\\cj{v_2}\\,\\hat\\jmath=\\begin{bmatrix}\\ci{v_1}\\\\\\cj{v_2}\\end{bmatrix}',
          say: [[0, '$\\hat\\imath$ 向东一格，$\\hat\\jmath$ 向北一格。'], [0.2, '金色箭头 $\\vec v$：先往东走 3 个 $\\hat\\imath$，再往北走 2 个 $\\hat\\jmath$。'], [0.55, '箭头转到哪里，两段分量就跟到哪里：$\\vec v$ 始终等于 $v_1\\hat\\imath+v_2\\hat\\jmath$。']] },
        { id: 'add', dur: 15, title: '首尾相接', tex: '\\cb{\\vec a+\\vec b}=\\begin{bmatrix}\\ci{a_1}+\\cj{b_1}\\\\\\ci{a_2}+\\cj{b_2}\\end{bmatrix}',
          say: [[0, '其实刚才的两段分量就是在做加法：绿色接上朱色，终点就是它们的和。'], [0.14, '换成任意两支箭头 $\\vec a$、$\\vec b$：$\\vec b$ 的尾接在 $\\vec a$ 的头上，紫色从起点直指终点。'], [0.42, '反过来先走 $\\vec b$ 再走 $\\vec a$，到的是同一点——两条路线围成平行四边形。'], [0.68, '两支箭头怎么转，紫色都是对角线：对应的分量相加。']] },
        { id: 'scale', dur: 13, title: '伸缩与掉头', tex: '\\cb{c\\,\\cx{\\vec v}}=\\begin{bmatrix}c\\,v_1\\\\c\\,v_2\\end{bmatrix}',
          say: [[0, '数乘：$c\\vec v$ 把箭头伸长或缩短 $c$ 倍，方向不变。'], [0.5, '$c$ 减到 0，箭头缩成一个点：零向量 $\\vec 0$。'], [0.64, '$c$ 变成负数，箭头掉头，指向反面。'], [0.86, '所有的 $c\\vec v$，都落在同一条过原点的直线上。']] },
        { id: 'lift', dur: 15, title: '升到三维', tex: '\\cx{\\vec v}=\\ci{v_1}\\,\\hat\\imath+\\cj{v_2}\\,\\hat\\jmath+\\ck{v_3}\\,\\hat k',
          say: [[0, '把平面放倒，当作地面；再竖起第三个方向：天。'], [0.36, '金色箭头离开地面，往上升起。'], [0.55, '它照样拆成三段：东 $v_1\\hat\\imath$、北 $v_2\\hat\\jmath$、天 $v_3\\hat k$。'], [0.82, '一列三个数，就是空间里的一支箭头。']] },
        { id: 'len', dur: 13, title: '勾股定理，用两次', tex: '|\\cx{\\vec v}|=\\sqrt{\\ci{v_1}^2+\\cj{v_2}^2+\\ck{v_3}^2}',
          say: [[0, '先在地面上：东、北两段分量和虚线围成直角三角形，虚线长 $\\sqrt{v_1^2+v_2^2}$。'], [0.36, '虚线、朝天的那一段和金色箭头，又围成一个直角三角形。'], [0.56, '勾股定理用两次：$|\\vec v|=\\sqrt{v_1^2+v_2^2+v_3^2}$。'], [0.8, '手机到卫星的距离，就是这样从三个分量算出来的。']] },
      ],
      draw(p, A) {
        const c = Theme.c, cam = camOf(p, A), O = [0, 0, 0];
        lastP = p; lastCam = cam;
        const intro = A.e('split', 0, 0.08);

        /* 地面方格与两条轴 */
        p.group(intro, () => {
          const st = { color: c.ink2, width: 1, alpha: 0.11, glow: false };
          for (let i = -4; i <= 5; i++) seg3(p, cam, [i, -3.5, 0], [i, 4.5, 0], st);
          for (let j = -3; j <= 4; j++) seg3(p, cam, [-4.5, j, 0], [5.5, j, 0], st);
          const ax = { color: c.ink2, width: 1.1, alpha: 0.42, glow: false };
          seg3(p, cam, [-4.5, 0, 0], [5.6, 0, 0], ax);
          seg3(p, cam, [0, -3.5, 0], [0, 4.6, 0], ax);
          const E = P3(cam, [5.85, 0, 0]), N = P3(cam, [0.22, 4.25, 0]);
          p.labelPx('东', E[0], E[1], { align: 'center', size: 12.5, color: c.green });
          p.labelPx('北', N[0], N[1], { align: 'left', size: 12.5, color: c.accent });
        });
        const zA = A.reached('lift') ? A.e('lift', 0.12, 0.4) : 0;
        if (zA > 0) {
          seg3(p, cam, O, [0, 0, 3.4 * zA], { color: c.blue, width: 1.2, alpha: 0.6, glow: false });
          const Z = P3(cam, [0, 0, 3.4 * zA + 0.3]);
          p.labelPx('天', Z[0], Z[1], { align: 'center', size: 12.5, color: c.blue, alpha: zA });
        }

        /* 第一步：î、ĵ */
        const ijA = A.e('split', 0.03, 0.12) * (1 - A.e('split', 0.5, 0.62));
        if (ijA > 0) {
          p.group(ijA, () => {
            vec3(p, cam, O, [1, 0, 0], { color: c.green, width: 3.6 });
            vec3(p, cam, O, [0, 1, 0], { color: c.accent, width: 3.6 });
          });
          tex3(p, cam, 'ii', '\\hat\\imath', [0.6, 0, 0], { dy: 13, color: 'green', size: 16, alpha: ijA });
          tex3(p, cam, 'jj', '\\hat\\jmath', [0, 0.6, 0], { dx: -12, color: 'accent', size: 16, alpha: ijA });
        }

        /* 第一、二步：两段分量 / 两支箭头，首尾相接 */
        const f12 = A.reached('scale') ? 1 - A.e('scale', 0, 0.12) : 1;
        if (f12 > 0 && intro > 0) {
          let a, b, gA = 1, gB = 1;
          if (!A.reached('add')) { const v = vNow(A); a = [v[0], 0]; b = [0, v[1]]; gA = A.e('split', 0.25, 0.36); gB = A.e('split', 0.36, 0.47); }
          else { a = aNow(A); b = bNow(A); }
          const s = [a[0] + b[0], a[1] + b[1]];
          const toV = A.reached('add') ? A.e('add', 0, 0.12) : 0;           // 金色的 v 变成紫色的和
          const par = A.reached('add') ? A.e('add', 0.42, 0.6) : 0;
          p.group(f12, () => {
            if (par > 0) {
              const pts = [O, [a[0], a[1], 0], [s[0], s[1], 0], [b[0], b[1], 0]].map(q => to2DP(p, cam, q));
              p.poly(pts, { fill: Theme.a('violet', .1 * par), stroke: false });
              p.group(par, () => {
                vec3(p, cam, O, [b[0], b[1], 0], { color: c.accent, width: 2.2, alpha: 0.7 });
                vec3(p, cam, [b[0], b[1], 0], [s[0], s[1], 0], { color: c.green, width: 2.2, alpha: 0.7 });
              });
            }
            if (!A.reached('add') && A.p('split') > 0.25 && Math.abs(a[0]) > 1e-6 && Math.abs(b[1]) > 1e-6) seg3(p, cam, [0, s[1], 0], [s[0], s[1], 0], { color: c.ink2, width: 1, alpha: 0.3 * gB, dash: [4, 4] });
            p.group(gA, () => vec3(p, cam, O, [a[0], a[1], 0], { color: c.green, width: 3 }));
            p.group(gB, () => vec3(p, cam, [a[0], a[1], 0], [s[0], s[1], 0], { color: c.accent, width: 3 }));
            const grow = A.reached('add') ? 1 : A.e('split', 0.12, 0.25);
            if (grow > 0) {
              if (toV < 1) vec3(p, cam, O, [s[0], s[1], 0], { color: c.gold, width: 3.2, alpha: 1 - toV });
              if (toV > 0) vec3(p, cam, O, [s[0], s[1], 0], { color: c.violet, width: 3.2, alpha: toV });
            }
          });
          // 标签
          const L1 = 1 - toV;
          if (!A.reached('add') || L1 > 0) {
            if (Math.abs(a[0]) > 0.6) tex3(p, cam, 'la1', '\\ci{' + tn(a[0]) + '\\,\\hat\\imath}', [a[0] / 2, 0, 0], { dy: b[1] >= 0 ? 15 : -15, size: 15, alpha: gA * L1 * f12 });
            if (Math.abs(b[1]) > 0.6) tex3(p, cam, 'lb1', '\\cj{' + tn(b[1]) + '\\,\\hat\\jmath}', [a[0], b[1] / 2, 0], { dx: a[0] >= 0 ? 10 : -10, ax: a[0] >= 0 ? 0 : 1, size: 15, alpha: gB * L1 * f12 });
            if (Math.hypot(...s) > 0.3) tex3(p, cam, 'lv1', '\\cx{\\vec v}', [s[0], s[1], 0], { dx: s[0] >= 0 ? 12 : -12, dy: s[1] >= 0 ? -12 : 12, ax: s[0] >= 0 ? 0 : 1, size: 16, alpha: A.e('split', 0.12, 0.25) * L1 * f12 });
          }
          if (toV > 0) {
            tex3(p, cam, 'la2', '\\ci{\\vec a}', [a[0] / 2, a[1] / 2, 0], { dx: 8, dy: 12, ax: 0, size: 16, alpha: toV * f12 });
            tex3(p, cam, 'lb2', '\\cj{\\vec b}', [a[0] + b[0] / 2, a[1] + b[1] / 2, 0], { dx: 12, ax: 0, size: 16, alpha: toV * f12 });
            tex3(p, cam, 'ls2', '\\cb{\\vec a+\\vec b}', [s[0], s[1], 0], { dx: 10, dy: -12, ax: 0, size: 15, bg: true, alpha: toV * f12 });
          }
          // 右上角：一列数
          if (!A.reached('add')) {
            const v = [s[0], s[1]];
            p.texPx('col', '\\cx{\\vec v}=' + colTex(v, ['\\ci', '\\cj']), p.W - 18, 18, { ax: 1, ay: 0, size: 17, bg: true, alpha: A.e('split', 0.3, 0.42) });
            Film.hud(p, [['东 v₁', LA.fmt(v[0], 1), 'green'], ['北 v₂', LA.fmt(v[1], 1), 'accent']], { alpha: A.e('split', 0.3, 0.42) });
          } else if (A.on('add')) {
            p.texPx('col', colTex(a, '\\ci') + '+' + colTex(b, '\\cj') + '=' + colTex(s, '\\cb'), p.W - 18, 18, { ax: 1, ay: 0, size: 16, bg: true, alpha: A.e('add', 0.14, 0.26) * f12 });
            Film.hud(p, [['a', pair(a), 'green'], ['b', pair(b), 'accent'], ['a + b', pair(s), 'violet']], { alpha: A.e('add', 0.14, 0.26) });
          }
        }

        /* 第三步：数乘 */
        if (A.reached('scale')) {
          const v = vGold(A), cc = A.on('scale') ? cNow(A) : 1;
          const inA = A.e('scale', 0.04, 0.14), out = A.reached('lift') ? 1 - A.e('lift', 0, 0.12) : 1;
          const s3 = inA * out;
          const n = Math.hypot(v[0], v[1]) || 1, K = 12 / n;
          if (s3 > 0) {
            seg3(p, cam, [-K * v[0], -K * v[1], 0], [K * v[0], K * v[1], 0], { color: c.ink2, width: 1, alpha: 0.32 * s3, dash: [5, 6] });
            const cv = [cc * v[0], cc * v[1], 0];
            if (Math.abs(cc) < 0.03) LA.dot3(p, cam, 0, 0, 0, { color: c.violet, r: 5.5, alpha: s3 });
            else p.group(s3, () => vec3(p, cam, O, cv, { color: c.violet, width: 3.4 }));
            tex3(p, cam, 'lc', Math.abs(cc) < 0.03 ? '\\cb{\\vec 0}' : '\\cb{' + tn(cc, 2) + '\\,\\vec v}', Math.abs(cc) < 0.03 ? O : cv, { dx: cv[0] >= 0 ? 12 : -12, dy: -12, ax: cv[0] >= 0 ? 0 : 1, size: 15, bg: true, alpha: s3 });
            if (A.on('scale')) {
              p.texPx('col', '\\cb{' + tn(cc, 2) + '}\\,' + colTex([v[0], v[1]], '\\cx') + '=' + colTex([cc * v[0], cc * v[1]], '\\cb', 2), p.W - 18, 18, { ax: 1, ay: 0, size: 16, bg: true, alpha: s3 });
              Film.hud(p, [['c', LA.fmt(cc, 2), 'ink'], ['c · v', pair([cc * v[0], cc * v[1]], 2), 'violet']], { alpha: s3 });
            }
          }
        }

        /* 金色箭头（第三步起）与三段分量（第四步起） */
        if (A.reached('scale')) {
          const v = vGold(A);
          const gA = A.e('scale', 0.04, 0.14);
          const cg = A.reached('lift') ? A.e('lift', 0.55, 0.63) : 0, ca = A.reached('lift') ? A.e('lift', 0.63, 0.71) : 0, cb = A.reached('lift') ? A.e('lift', 0.71, 0.79) : 0;
          const a1 = [v[0], 0, 0], a2 = [v[0], v[1], 0];
          if (cg > 0) p.group(cg, () => vec3(p, cam, O, a1, { color: c.green, width: 2.8 }));
          if (ca > 0) p.group(ca, () => vec3(p, cam, a1, a2, { color: c.accent, width: 2.8 }));
          if (cb > 0 && v[2] > 0.05) p.group(cb, () => vec3(p, cam, a2, v, { color: c.blue, width: 2.8 }));
          if (cg > 0) tex3(p, cam, 'c1', '\\ci{' + tn(v[0]) + '\\,\\hat\\imath}', [v[0] / 2, 0, 0], { dy: 14, size: 15, alpha: cg });
          if (ca > 0) tex3(p, cam, 'c2', '\\cj{' + tn(v[1]) + '\\,\\hat\\jmath}', [v[0], v[1] / 2, 0], { dx: 12, ax: 0, size: 15, alpha: ca });
          if (cb > 0) tex3(p, cam, 'c3', '\\ck{' + tn(v[2]) + '\\,\\hat k}', [v[0], v[1], v[2] / 2], { dx: 12, ax: 0, size: 15, alpha: cb });

          /* 第五步：勾股定理两次 */
          if (A.reached('len')) {
            const d1 = A.e('len', 0.04, 0.2), l1 = A.e('len', 0.12, 0.3), d2 = A.e('len', 0.36, 0.5), l2 = A.e('len', 0.45, 0.62);
            const dxy = Math.hypot(v[0], v[1]);
            seg3(p, cam, O, a2, { color: c.ink2, width: 1.8, dash: [6, 4], alpha: d1 });
            const st = { color: c.ink2, width: 1.1, glow: false };
            p.group(d1, () => corner3(p, cam, a1, [-1, 0, 0], [0, 1, 0], 0.3, st));
            p.group(d2, () => corner3(p, cam, a2, [-v[0] / dxy, -v[1] / dxy, 0], [0, 0, 1], 0.3, st));
            tex3(p, cam, 'q1', '\\sqrt{\\ci{3}^2+\\cj{2}^2}=\\sqrt{13}', [1.75, 0.55, 0], { size: 13, bg: true, alpha: l1 });
            tex3(p, cam, 'q2', '|\\cx{\\vec v}|=\\sqrt{13+\\ck{2.5}^2}\\approx4.39', [v[0] / 2, v[1] / 2, v[2] / 2], { dx: -20, dy: -26, ax: 1, ay: 1, size: 14, bg: true, alpha: l2 });
            Film.hud(p, [['地面上的虚线', U.fmt(dxy, 3, { fixed: true }), 'ink'], ['|v|', U.fmt(Math.hypot(...v), 3, { fixed: true }), 'gold']], { alpha: d1 });
          }
          vec3(p, cam, O, v, { color: c.gold, width: A.reached('len') ? lerp(3.2, 4, A.e('len', 0.36, 0.5)) : 3.2, alpha: gA });
          if (A.reached('lift')) {
            tex3(p, cam, 'lv3', '\\cx{\\vec v}', v, { dx: 10, dy: -10, ax: 0, size: 16, alpha: 1 });
            if (A.on('lift')) {
              const al = A.e('lift', 0.4, 0.55);
              p.texPx('col', '\\cx{\\vec v}=' + colTex(v, ['\\ci', '\\cj', '\\ck']), p.W - 18, 18, { ax: 1, ay: 0, size: 16, bg: true, alpha: al });
              Film.hud(p, [['东 v₁', LA.fmt(v[0], 1), 'green'], ['北 v₂', LA.fmt(v[1], 1), 'accent'], ['天 v₃', LA.fmt(v[2], 1), 'blue']], { alpha: al });
            }
          } else tex3(p, cam, 'lv3', '\\cx{\\vec v}', v, { dx: -10, dy: 14, ax: 1, size: 15, alpha: gA });
        }
      },
      handles: [
        { param: 'v', color: 'gold', hidden: A => !(A.on('split') && A.p('split') > 0.25),
          get: A => { const v = vNow(A); return to2D([v[0], v[1], 0]); },
          set: (x, y) => { const q = from2D(x, y); return [U.clamp(snap(q[0]), -4, 5), U.clamp(snap(q[1]), -3, 4)]; } },
        { param: 'a', color: 'green', hidden: A => !(A.on('add') && A.p('add') > 0.34),
          get: A => { const a = aNow(A); return to2D([a[0], a[1], 0]); },
          set: (x, y) => { const q = from2D(x, y); return [U.clamp(snap(q[0]), -4, 5), U.clamp(snap(q[1]), -3, 4)]; } },
        { param: 'b', color: 'accent', hidden: A => !(A.on('add') && A.p('add') > 0.34),
          get: A => { const a = aNow(A), b = bNow(A); return to2D([a[0] + b[0], a[1] + b[1], 0]); },
          set: (x, y, A) => { const q = from2D(x, y), a = aNow(A); return [U.clamp(snap(q[0]), -4, 5) - a[0], U.clamp(snap(q[1]), -3, 4) - a[1]]; } },
        { param: 'sv', color: 'gold', hidden: A => !(A.on('scale') && A.p('scale') > 0.12),
          get: A => { const v = svNow(A); return to2D([v[0], v[1], 0]); },
          set: (x, y) => { const q = from2D(x, y), r = [U.clamp(snap(q[0]), -3, 3), U.clamp(snap(q[1]), -2, 2)]; return r[0] || r[1] ? r : [2, 1]; } },
      ],
    },
  });

  /** 三维点 → 画布世界坐标（p.poly 用） */
  function to2DP(p, cam, q) { const P = P3(cam, q); return [p.ix(P[0]), p.iy(P[1])]; }
})();
