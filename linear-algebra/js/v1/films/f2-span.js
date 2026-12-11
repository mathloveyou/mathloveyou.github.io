/* =========================================================
   长镜头 · 卷一第二章 —— 凑出一个平面（插在 spanning 之后，约 70 秒）
   ① 系数 c₁、c₂ 扫过各种取值，组合的终点留下一串足迹
   ② 整数系数 → 间隔 1/2 → 1/4 → 所有实数：组合把平面一点点铺满
   ③ v₂ 慢慢转到与 v₁ 共线：斜网格压扁，铺满的区域塌成一条直线
   ④ v₂ 转回去，镜头倾斜进三维：平面原来是一张薄片；第三个向量 w 先贴在薄片上，再离开它
   ⑤ 薄片沿 w 一层层叠起来，填满整个空间；c₁v₁ + c₂v₂ + c₃w 走到空间里任意一点
   画面全程用同一台正交相机：前三步正上方俯视（就是平面本身），第四步起倾斜。
   色彩：绿 v₁ · 朱 v₂ · 蓝 w 与整数系数的网格 · 金 系数 · 紫 组合与张成的范围
   ========================================================= */
(function () {
  'use strict';
  const V1 = [1.5, 0.45, 0], V2 = [0.42, 1.26, 0];
  const L2 = Math.hypot(V2[0], V2[1]);
  const TH1 = Math.atan2(V1[1], V1[0]), TH2 = Math.atan2(V2[1], V2[0]);
  const W0 = LA.add(LA.scale(V1, 0.38), LA.scale(V2, 0.3));   // w 起初贴在薄片上
  const HW = 0.95;                                              // w 离开薄片的高度
  const R3 = 1.15;                                              // 三维里薄片的大小（±R3 倍的 v₁、v₂）
  const PITCH3 = 0.42, YAW3 = -0.62, YAW5 = -1.2;
  const GOAL = [0.9, -0.7, 1.4];                                // 最后一步：空间里一点的三个系数
  const OFF = [2.4, -1.5];                                      // 第三步：直线外凑不出来的目标
  const fx2 = v => U.fmt(v, 2, { fixed: true });
  const sine = U.sine;
  const add = LA.add, sc = LA.scale;
  const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];

  /** 第一步：系数沿一条利萨如曲线走，幅度慢慢放大 */
  function comboAt(s) {
    const env = 0.4 + 0.6 * U.smooth(s / 0.45);
    return [1.25 * env * Math.sin(2 * Math.PI * s + 0.5), 1.15 * env * Math.sin(2 * Math.PI * 1.6 * s + 1.2)];
  }
  /** v₂ 的方向角：第三步转向 v₁，第四步转回来 */
  function th2(A) {
    if (A.on('collapse')) return U.lerp(TH2, TH1, A.e('collapse', 0.08, 0.66, sine));
    if (A.on('lift')) return U.lerp(TH1, TH2, A.e('lift', 0, 0.2, sine));
    return TH2;
  }
  const v2At = A => { const t = th2(A); return [L2 * Math.cos(t), L2 * Math.sin(t), 0]; };
  /** 倾斜程度：0 俯视，1 三维 */
  const tilt = A => (A.on('lift') ? A.e('lift', 0.18, 0.6, sine) : A.reached('space') ? 1 : 0);
  function view(A) {
    const k = tilt(A);
    const yaw = A.reached('space') ? U.lerp(YAW3, YAW5, A.e('space', 0, 1, sine)) : U.lerp(0, YAW3, k);
    return { yaw, pitch: U.lerp(Math.PI / 2, PITCH3, k) };
  }
  const wH = A => (A.on('lift') ? HW * A.e('lift', 0.74, 0.97, sine) : A.reached('space') ? HW : 0);
  const wAt = A => add(W0, [0, 0, wH(A)]);
  function makeCam(p, A) {
    const vw = view(A), k = tilt(A);
    const s = Math.min(p.W, p.H * 1.15) / U.lerp(6.6, 6.1, k);
    const c0 = LA.cam({ yaw: vw.yaw, pitch: vw.pitch, scale: s });
    const ce = c0.P(U.lerp(0.3, 0.25, k), U.lerp(0, 0.2, k), U.lerp(0, 0.15, k));
    return LA.cam({ yaw: vw.yaw, pitch: vw.pitch, scale: s, cx: p.W / 2 - ce[0], cy: p.H / 2 - ce[1] });
  }
  /** 第一、二步里组合的系数：暂停时读者拖出来的点优先 */
  function coefs(A, v2) {
    const pt = A.param('pt', null);
    if (pt) { const d = cross2(V1, v2); if (Math.abs(d) > 1e-9) return [cross2(pt, v2) / d, cross2(V1, pt) / d]; }
    return comboAt(A.on('combo') ? A.p('combo', 0.12, 1) : 1);
  }
  const showPt = A => (A.on('combo') && A.p('combo') > 0.1) || A.on('fill');

  let lastCam = null, lastP = null;

  /* ---------- 画面小件 ---------- */
  function seg3(p, cam, a, b, o) { LA.line3(p, cam, [a, b], o); }
  /** 平面上（原点 o）由 u、v 张成的平行四边形 ±R，可带格线（间隔 step） */
  function patch(p, cam, o, u, v, R, opt) {
    const c = Theme.c, a = opt.alpha != null ? opt.alpha : 1;
    const P = (s, t) => add(o, add(sc(u, s), sc(v, t)));
    if (opt.fill) LA.poly3(p, cam, [P(-R, -R), P(R, -R), P(R, R), P(-R, R)], { fill: c.violet, fillAlpha: opt.fill * a, color: opt.edge ? c.violet : null, width: 1, alpha: 0.6 * a, glow: false });
    if (opt.step) {
      const n = Math.round(R / opt.step);
      for (let k = -n; k <= n; k++) {
        const s = k * opt.step;
        seg3(p, cam, P(s, -R), P(s, R), { color: c.blue, width: opt.lw || 1, alpha: (opt.gridA || 0.3) * a, glow: false });
        seg3(p, cam, P(-R, s), P(R, s), { color: c.blue, width: opt.lw || 1, alpha: (opt.gridA || 0.3) * a, glow: false });
      }
    }
  }
  function dot3(p, cam, q, o) { const s = cam.P(q[0], q[1], q[2]); p.dot(p.ix(s[0]), p.iy(s[1]), o); }
  function tex3(p, cam, key, tex, q, o) { const s = cam.P(q[0], q[1], q[2]); p.texPx(key, tex, s[0] + (o.dx || 0), s[1] + (o.dy || 0), o); }

  Book.film('span', {
    after: 'spanning', id: 'film', title: '长镜头：凑出一个平面',
    intro: [
      '这一幕是一段**长镜头**：一口气看完两个向量怎样铺满一个平面、怎样塌成一条线，再到三维里铺满整个空间。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或点下面的任意一步跳过去；前两步暂停时，可以拖动紫色的点，看它由哪一组系数凑成。',
    ],
    outro: [
      '颜色从头到尾不变：{i|绿}是 $\\vec v_1$，{j|朱}是 $\\vec v_2$，{k|蓝}是第三个向量 $\\vec w$ 和整数系数的网格，{x|金}是系数，{b|紫}是组合的结果与张成的范围。',
    ],
    film: {
      title: '凑出一个平面',
      aspect: 0.72,
      legend: [['green', '$\\vec v_1$'], ['accent', '$\\vec v_2$'], ['blue', '$\\vec w$ · 网格'], ['violet', '组合 · 张成']],
      plot: { xmin: 0, xmax: 1, ymin: 0, ymax: 1 },
      steps: [
        { id: 'combo', dur: 14, title: '伸缩，再相加', tex: '\\cx{c_1}\\ci{\\vec v_1}+\\cx{c_2}\\cj{\\vec v_2}',
          say: [[0, '两支箭头：{i|绿色}的 $\\vec v_1$，{j|朱色}的 $\\vec v_2$。'], [0.14, '把它们各自伸缩 $c_1$、$c_2$ 倍，首尾相接——{b|紫色}箭头是组合。'], [0.5, '系数一刻不停地变，组合的终点在平面上留下一串足迹。']] },
        { id: 'fill', dur: 13, title: '铺满整个平面', tex: '\\text{不共线的}\\ \\ci{\\vec v_1},\\cj{\\vec v_2}\\ \\text{张成整个平面}',
          say: [[0, '系数取整数，组合排成一张{k|斜的网格}。'], [0.3, '再取一半、四分之一……网格越织越密。'], [0.64, '系数取遍所有实数，平面上每一点都凑得出来。']] },
        { id: 'collapse', dur: 15, title: '共线：塌成一条线', tex: '\\cj{\\vec v_2}=k\\,\\ci{\\vec v_1}\\ \\Longrightarrow\\ \\text{只张成一条直线}',
          say: [[0, '现在让 $\\vec v_2$ 慢慢转向 $\\vec v_1$。'], [0.3, '斜网格越压越扁，铺满的区域越来越窄。'], [0.7, '共线了：所有的组合都挤在一条直线上。直线外的点，再也凑不出来。']] },
        { id: 'lift', dur: 15, title: '升到三维', tex: '\\ck{\\vec w}=a\\,\\ci{\\vec v_1}+b\\,\\cj{\\vec v_2}\\ \\Longrightarrow\\ \\text{还是那张薄片}',
          say: [[0, '$\\vec v_2$ 转回去，平面又铺满了。'], [0.2, '把镜头倾斜：原来这个"平面"只是三维空间里的一张薄片。'], [0.52, '第三个向量 {k|$\\vec w$} 贴在薄片上时，它是前两个的组合，什么也不添。'], [0.74, '让它离开薄片……']] },
        { id: 'space', dur: 13, title: '一层层，填满空间', tex: '\\cx{c_1}\\ci{\\vec v_1}+\\cx{c_2}\\cj{\\vec v_2}+\\cx{c_3}\\ck{\\vec w}\\ \\text{铺满整个空间}',
          say: [[0, '薄片沿着 $\\vec w$ 平移，一层，又一层。'], [0.36, '$c_3$ 取遍所有的数，这些薄片填满了整个空间。'], [0.58, '空间里任何一点，都是 $c_1\\vec v_1+c_2\\vec v_2+c_3\\vec w$：三个不共面的向量，张成三维。']] },
      ],
      draw(p, A) {
        const c = Theme.c, cam = lastCam = makeCam(p, A);
        lastP = p;
        const v2 = v2At(A), k3 = tilt(A);
        const O = [0, 0, 0];
        const introA = A.e('combo', 0, 0.1);

        /* ---- 张成的范围与网格 ---- */
        if (A.reached('fill')) {
          let fillA = 0, R = 8, gStep = 1, gA = 0;
          if (A.on('fill')) {
            gA = A.e('fill', 0, 0.22);
            fillA = 0.14 * A.e('fill', 0.64, 0.84);
          } else if (A.on('collapse')) { fillA = 0.14; gA = 1; }
          else if (A.on('lift')) { fillA = 0.14; gA = 1; R = U.lerp(8, R3, A.e('lift', 0.2, 0.55, sine)); }
          else { fillA = 0.14; gA = 1; R = R3; }
          if (A.reached('lift')) gStep = 0.5;
          patch(p, cam, O, V1, v2, R, { fill: fillA, edge: k3 > 0.3, step: gStep, alpha: 1, gridA: 0.3 * gA });
          // 越来越密的格线
          if (A.on('fill')) {
            const h2 = A.e('fill', 0.3, 0.44) * (1 - 0.6 * A.e('fill', 0.7, 0.9)), h4 = A.e('fill', 0.46, 0.6) * (1 - 0.7 * A.e('fill', 0.7, 0.9));
            if (h2 > 0) patch(p, cam, O, V1, v2, 6, { step: 0.5, gridA: 0.22 * h2, lw: 0.8 });
            if (h4 > 0) patch(p, cam, O, V1, v2, 6, { step: 0.25, gridA: 0.16 * h4, lw: 0.6 });
          }
          // 整数系数的格点
          let rr = 0, dA = 0;
          if (A.on('fill')) { rr = 5.5 * A.e('fill', 0, 0.28); dA = 1 - 0.55 * A.e('fill', 0.66, 0.86); }
          else if (A.on('collapse')) { rr = 5.5; dA = 0.45 + 0.4 * A.e('collapse', 0.1, 0.4); }
          if (dA > 0) {
            for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) {
              const r = Math.max(Math.abs(a), Math.abs(b)), al = U.clamp(rr - r, 0, 1) * dA;
              if (al > 0.01) dot3(p, cam, add(sc(V1, a), sc(v2, b)), { color: c.violet, r: 2.8, glow: false, ring: 0, alpha: al });
            }
          }
          // 共线时：那一条直线，以及直线外凑不出来的点
          if (A.on('collapse')) {
            const ln = A.e('collapse', 0.6, 0.72);
            if (ln > 0) {
              seg3(p, cam, sc(V1, -9), sc(V1, 9), { color: c.violet, width: 3, alpha: ln });
              const oa = A.e('collapse', 0.76, 0.86);
              if (oa > 0) {
                const s = cam.P(OFF[0], OFF[1], 0);
                p.px(g => { g.globalAlpha = oa * p.ga; g.strokeStyle = c.ink2; g.lineWidth = 1.6; g.setLineDash([3, 3]); g.beginPath(); g.arc(s[0], s[1], 10, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); });
                p.labelPx('凑不出来', s[0] + 16, s[1], { size: 12.5, color: c.ink2, bg: true, alpha: oa });
              }
            }
          }
        }

        /* ---- 三维：更多层薄片 ---- */
        if (A.reached('space')) {
          const w = wAt(A);
          const layers = [[1, 0, 0.16, 1], [-1, 0.06, 0.22, 1], [2, 0.14, 0.3, 0.75], [-2, 0.2, 0.36, 0.75], [0.5, 0.36, 0.48, 0.45], [-0.5, 0.4, 0.52, 0.45], [1.5, 0.44, 0.56, 0.45], [-1.5, 0.48, 0.6, 0.45]];
          layers.forEach(([k, a, b, m]) => {
            const al = A.e('space', a, b) * m;
            if (al > 0) patch(p, cam, sc(w, k), V1, v2, R3, { fill: 0.1 * al, edge: true, step: R3 / 2, gridA: 0.14 * al, alpha: al });
          });
        }

        /* ---- 坐标轴：俯视时只看得见 x、y，倾斜后 z 轴立起来 ---- */
        [[2.3, 0, 0], [0, 2.3, 0], [0, 0, 2.1]].forEach((e, i) => {
          const al = (i === 2 ? k3 : 0.45 + 0.4 * k3) * introA;
          if (al < 0.02) return;
          seg3(p, cam, O, e, { color: c.axis, width: 1, alpha: 0.8 * al, glow: false });
          const s = cam.P(e[0] * 1.08, e[1] * 1.08, e[2] * 1.08);
          p.labelPx('xyz'[i], s[0], s[1], { size: 12, color: c.muted, align: 'center', alpha: al });
        });

        /* ---- 第一步：组合与足迹 ---- */
        const comboA = A.on('combo') ? introA : (A.on('fill') ? (A.over.pt != null ? 1 : 1 - A.e('fill', 0, 0.12)) : 0);
        if (comboA > 0.01) {
          const [c1, c2] = coefs(A, v2);
          const a = sc(V1, c1), s = add(a, sc(v2, c2));
          if (A.on('combo') && A.over.pt == null) {
            const sNow = A.p('combo', 0.12, 1), n = Math.floor(110 * sNow);
            for (let k = 0; k < n; k++) {
              const [d1, d2] = comboAt(k / 110);
              dot3(p, cam, add(sc(V1, d1), sc(v2, d2)), { color: c.violet, r: 2.2, glow: false, ring: 0, alpha: comboA * (0.25 + 0.6 * k / Math.max(1, n)) });
            }
          }
          p.group(comboA, () => {
            seg3(p, cam, sc(v2, c2), s, { color: c.green, width: 1, dash: [4, 4], alpha: 0.5 });
            seg3(p, cam, O, sc(v2, c2), { color: c.accent, width: 1, dash: [4, 4], alpha: 0.5 });
            LA.arrow3(p, cam, O, a, { color: c.green, width: 3.2 });
            LA.arrow3(p, cam, a, s, { color: c.accent, width: 3.2 });
            LA.arrow3(p, cam, O, s, { color: c.violet, width: 2.6 });
          });
          if (A.on('combo') || A.over.pt != null) {
            Film.hud(p, [['c₁', fx2(c1), 'gold'], ['c₂', fx2(c2), 'gold'], ['c₁v₁ + c₂v₂', '(' + fx2(s[0]) + ', ' + fx2(s[1]) + ')', 'violet']], { x: 18, y: 16, alpha: comboA });
          }
        }

        /* ---- 三支向量 ---- */
        LA.arrow3(p, cam, O, V1, { color: c.green, width: 2.6, alpha: introA });
        LA.arrow3(p, cam, O, v2, { color: c.accent, width: 2.6, alpha: introA });
        tex3(p, cam, 'lv1', '\\ci{\\vec v_1}', V1, { dx: 14, dy: 12, size: 17, alpha: introA });
        tex3(p, cam, 'lv2', '\\cj{\\vec v_2}', v2, { dx: A.on('collapse') ? 4 : -14, dy: -12, size: 17, alpha: introA });
        const wA = A.on('lift') ? A.e('lift', 0.52, 0.62) : A.reached('space') ? 1 : 0;
        if (wA > 0) {
          const w = wAt(A);
          if (wH(A) > 0.02) seg3(p, cam, W0, w, { color: c.blue, width: 1.2, dash: [4, 4], alpha: 0.8 * wA, glow: false });
          LA.arrow3(p, cam, O, w, { color: c.blue, width: 2.8, alpha: wA });
          tex3(p, cam, 'lw', '\\ck{\\vec w}', w, { dx: 14, dy: -8, size: 17, alpha: wA });
        }

        /* ---- 最后一步：c₁v₁ + c₂v₂ + c₃w 走到空间里的一点 ---- */
        if (A.on('space')) {
          const w = wAt(A);
          const g1 = A.e('space', 0.56, 0.68), g2 = A.e('space', 0.68, 0.78), g3 = A.e('space', 0.78, 0.9);
          const P1 = sc(V1, GOAL[0] * g1), P2 = add(sc(V1, GOAL[0]), sc(v2, GOAL[1] * g2)), P3 = add(add(sc(V1, GOAL[0]), sc(v2, GOAL[1])), sc(w, GOAL[2] * g3));
          if (g1 > 0) LA.arrow3(p, cam, O, P1, { color: c.green, width: 3.2 });
          if (g2 > 0) LA.arrow3(p, cam, sc(V1, GOAL[0]), P2, { color: c.accent, width: 3.2 });
          if (g3 > 0) LA.arrow3(p, cam, P2, P3, { color: c.blue, width: 3.2 });
          if (g3 > 0.98) {
            const pa = A.e('space', 0.9, 0.96);
            LA.arrow3(p, cam, O, P3, { color: c.violet, width: 2.2, alpha: pa * 0.85 });
            dot3(p, cam, P3, { color: c.violet, r: 6.5, alpha: pa, halo: true });
            const s = cam.P(P3[0], P3[1], P3[2]);
            p.labelPx('空间里的一点', s[0] + 14, s[1] - 14, { size: 12, color: c.violet, bg: true, alpha: pa });
          }
        }

        /* ---- 读数 ---- */
        let rows = null, ha = 1;
        if (A.on('fill')) {
          const k = A.p('fill');
          rows = [['系数取', k < 0.3 ? '整数' : k < 0.46 ? '间隔 1/2' : k < 0.64 ? '间隔 1/4' : '所有实数', 'gold'], ['张成', k < 0.64 ? '……' : '整个平面', 'violet']];
          ha = A.e('fill', 0.04, 0.14);
        } else if (A.on('collapse')) {
          let ang = Math.abs(Math.atan2(cross2(V1, v2), LA.dot(V1, v2))) * 180 / Math.PI;
          const col = ang < 0.05;
          rows = [['两支箭头的夹角', U.fmt(ang, 1, { fixed: true }) + '°', null], ['张成', col ? '一条直线' : '整个平面', 'violet'], ['维数', col ? '1' : '2', 'violet']];
        } else if (A.on('lift')) {
          const h = wH(A);
          rows = [['张成', h > 0.01 ? '整个空间' : '一个平面', 'violet'], ['维数', h > 0.01 ? '3' : '2', 'violet']];
          if (A.p('lift') > 0.52) rows.push(['w 离开薄片', fx2(h), 'blue']);
        } else if (A.on('space')) {
          rows = [['张成', '整个空间', 'violet'], ['维数', '3', 'violet']];
          if (A.p('space') > 0.56) rows.push(['(c₁, c₂, c₃)', '(' + GOAL.map(v => U.fmt(v, 1, { fixed: true })).join(', ') + ')', 'gold']);
        }
        if (rows) Film.hud(p, rows, { right: true, x: 18, y: 16, alpha: ha });
      },
      handles: [
        { param: 'pt', color: 'violet', hidden: A => !showPt(A),
          get: A => {
            if (!lastCam || !lastP) return [0, 0];
            const v2 = v2At(A), [c1, c2] = coefs(A, v2), s = add(sc(V1, c1), sc(v2, c2));
            const q = lastCam.P(s[0], s[1], 0);
            return [lastP.ix(q[0]), lastP.iy(q[1])];
          },
          // 只在俯视的前两步可拖：屏幕坐标直接换回平面坐标
          set: (x, y) => {
            if (!lastCam || !lastP) return null;
            const o = lastCam.o, sx = lastP.X(x), sy = lastP.Y(y);
            return [U.clamp((sx - o.cx) / o.scale, -4, 4), U.clamp((o.cy - sy) / o.scale, -3, 3)];
          } },
      ],
    },
  });
})();
