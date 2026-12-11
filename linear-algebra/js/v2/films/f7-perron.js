/* =========================================================
   长镜头 · 卷二第七章 —— 三角形缩进三角形（插在 cone 之后，约 70 秒）
   三个网页的全部分布 = 三维空间里的一个三角形（x₁ + x₂ + x₃ = 1，各分量 ≥ 0）
   → 正的转移矩阵把三角形送进三列围成的小三角形，一层套一层，缩成一点 π
   → 许多起点一起走，终点都是 π
   → 换成有死胡同的矩阵（第 3 列全是 0）：三角形漏出平面，一路沉向原点
   → 加上阻尼（死胡同改成随便跳）：又回到平面里，缩回一点
   色彩：分布 x_k 金；P^kΔ 紫；平稳分布 π 蓝；漏掉的概率、警示朱；坐标轴与三角形墨色
   ========================================================= */
(function () {
  'use strict';
  const mv = (A, v) => A.map(r => r.reduce((s, a, k) => s + a * v[k], 0));
  const mm = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)));
  const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const sum = v => v[0] + v[1] + v[2];
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const f2 = v => U.fmt(v, 2, { fixed: true });

  /* 三页小网：1 → 2、3；2 → 3；3 → 1。加阻尼 0.85 后每个数都是正的 */
  const M1 = [[0, 0, 1], [0.5, 0, 0], [0.5, 1, 0]];
  const damp = M => M.map(r => r.map(v => 0.85 * v + 0.05));
  const P1 = damp(M1);
  /* 死胡同：1 → 2、3；2 → 1、3；3 没有出链（第 3 列全是 0） */
  const MD = [[0, 0.5, 0], [0.5, 0, 0], [0.5, 0.5, 0]];
  /* 补上死胡同（第 3 列换成 1/3）再加阻尼 */
  const PD = damp(MD.map((r, i) => r.map((v, j) => (j === 2 ? 1 / 3 : v))));
  const KMAX = 9;
  const powers = P => { const out = [I3]; for (let k = 1; k <= KMAX; k++) out.push(mm(P, out[k - 1])); return out; };
  const POW = { P1: powers(P1), MD: powers(MD), PD: powers(PD) };
  const colOf = (M, j) => [M[0][j], M[1][j], M[2][j]];
  function stat(P) { let x = [1 / 3, 1 / 3, 1 / 3]; for (let k = 0; k < 400; k++) x = mv(P, x); return x; }
  const PI1 = stat(P1), PID = stat(PD);
  /* 一圈起点（第三步） */
  const STARTS = [[0.9, 0.05, 0.05], [0.05, 0.9, 0.05], [0.05, 0.05, 0.9], [0.5, 0.45, 0.05], [0.05, 0.5, 0.45], [0.45, 0.05, 0.5],
    [0.7, 0.25, 0.05], [0.2, 0.15, 0.65], [0.33, 0.6, 0.07], [0.6, 0.1, 0.3]];

  /** 第 k 次（可以是小数）作用后，三角形的三个顶点：在 P^⌊k⌋ 与 P^⌊k⌋+1 的列之间插值 */
  function triAt(pw, k) {
    const j = Math.min(KMAX - 1, Math.floor(k)), t = U.smoother(k - j);
    return [0, 1, 2].map(q => lerp3(colOf(pw[j], q), colOf(pw[j + 1], q), t));
  }
  function ptAt(P, x0, k) {
    let x = x0.slice();
    const j = Math.floor(k);
    for (let i = 0; i < j; i++) x = mv(P, x);
    return lerp3(x, mv(P, x), U.smoother(k - j));
  }

  Book.film('perron', {
    after: 'cone', id: 'film', title: '长镜头：三角形缩进三角形',
    intro: [
      '这一幕是一段**长镜头**：同一个三角形，被三种矩阵各乘许多次。',
      '它会自己播放。点击画面暂停，拖动时间轴，或点下面任意一步跳过去。',
    ],
    outro: [
      '颜色从头到尾不变：{x|金}是分布，{b|紫}是被矩阵送出去的三角形，{k|蓝}是最后剩下的那一点——平稳分布。朱色是漏掉的概率。',
    ],
    film: {
      title: '三角形缩进三角形',
      aspect: 0.66,
      legend: [['gold', '分布 $\\vec x_k$'], ['violet', '$P^k\\Delta$'], ['blue', '$\\vec\\pi$']],
      plot: { equal: false },
      steps: [
        { id: 'simplex', dur: 12, title: '所有分布组成一个三角形', tex: 'x_1+x_2+x_3=1,\\quad x_i\\ge0',
          say: [[0, '三个网页的一个分布，是三个不小于 0、加起来等于 1 的数——三维空间里的一个点。'], [0.3, '所有这样的点，恰好铺成一个三角形：三个顶点是"全在一页上"。'], [0.65, '金点在三角形里游走：不管走到哪里，三个坐标加起来总是 1。']] },
        { id: 'shrink', dur: 16, title: '正矩阵：一层套一层', tex: 'P\\Delta\\subset\\Delta,\\qquad P^k\\Delta\\to\\{\\ck{\\vec\\pi}\\}',
          say: [[0, '乘上一个每个数都是正的转移矩阵 $P$：三个顶点被送到 $P$ 的三列，整个三角形落进一个紫色的小三角形里。'], [0.35, '再乘一次，又落进更小的一个……'], [0.7, '一层套一层，缩成一个点：平稳分布 $\\vec\\pi$。它在三角形内部——每个分量都是正的。']] },
        { id: 'flow', dur: 12, title: '从哪里出发都一样', tex: 'P^k\\cx{\\vec x_0}\\to\\ck{\\vec\\pi}',
          say: [[0, '十个起点，分散在三角形各处，一起一步步走。'], [0.45, '它们被同一个矩阵一遍遍搬动，越走越近，最后落在同一个点上：排名只有一个。']] },
        { id: 'leak', dur: 14, title: '死胡同：漏出三角形', tex: '\\text{第 3 列全是 0}\\;\\Longrightarrow\\;\\textstyle\\sum x_i\\to0',
          say: [[0, '换一个网络：网页 3 是死胡同，没有出链，矩阵的第 3 列全是 0。'], [0.3, '顶点 3 被送到原点——三角形斜着离开了"加起来等于 1"的平面。'], [0.6, '一遍遍乘下去，整个三角形沉向原点：概率漏光，什么排名也剩不下。']] },
        { id: 'damp', dur: 16, title: '加上阻尼，缩回一点', tex: 'G=0.85\\,\\hat M+0.05\\cdot\\mathbf 1\\mathbf 1^{\\mathsf T}>0',
          say: [[0, '让冲浪者在死胡同里随便跳，再处处加上一点"随便跳"（$d=0.85$）。'], [0.3, '新的矩阵每个数都至少是 0.05：三角形回到平面里，紫色的小三角形碰不到边。'], [0.65, '一层层缩回一个点——唯一、全正的排名。误差每轮至多乘 0.85。']] },
      ],
      camera(p) { p.camera(0, 1, 0, 1); },
      draw(p, A) {
        const c = Theme.c;
        // 从三角形所在平面的斜下方看过去：原点落在三角形下面，"漏出平面"一目了然；视角随时间轻轻摆动
        const yaw = -2.25 + 0.12 * Math.sin(A.T / A.total * Math.PI * 2);
        const view = { yaw, pitch: -0.3 };
        const cam = LA.camFit(p, view, { fit: 0.78, center: [0.45, 0.45, 0.45] });
        const S = q => { const r = cam.P(q[0], q[1], q[2]); return [p.ix(r[0]), p.iy(r[1])]; };
        const seg3 = (a, b, o) => { const u = S(a), v = S(b); p.seg(u[0], u[1], v[0], v[1], o); };
        const tri3 = (V, o) => p.poly(V.map(S), o);
        const dot3 = (q, o) => { const u = S(q); p.dot(u[0], u[1], o); };
        const lab3 = (s, q, o) => { const u = S(q); p.label(s, u[0], u[1], o); };
        const E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
        const intro = A.e('simplex', 0, 0.15);

        /* 坐标轴与三角形 */
        p.group(intro, () => {
          ['网页 1', '网页 2', '网页 3'].forEach((nm, i) => {
            const e = [0, 0, 0]; e[i] = 1.28;
            seg3([0, 0, 0], e, { color: c.ink2, width: 1.1, alpha: 0.55, arrow: true, head: 7, glow: false });
            lab3('x' + '₁₂₃'[i], e, { dx: 8, dy: -6, size: 13, math: true, color: c.ink2 });
          });
          dot3([0, 0, 0], { color: c.ink2, r: 2.5, glow: false });
          lab3('原点（什么都不剩）', [0, 0, 0], { dx: 8, dy: 12, size: 10.5, color: c.muted });
          tri3(E, { fill: Theme.a('ink2', 0.1), color: Theme.a(c.ink2, 0.85), width: 1.4, glow: false });
          ['全在 1', '全在 2', '全在 3'].forEach((s, i) => lab3(s, E[i], { dx: i === 2 ? 10 : 0, dy: i === 2 ? -2 : 14, align: i === 2 ? 'left' : 'center', size: 11, color: c.ink2, bg: true }));
        });

        /* 第一步：游走的金点 */
        if (!A.past('simplex')) {
          const t = A.sec('simplex');
          const w = [1.2 + Math.sin(t * 0.9), 1.2 + Math.sin(t * 1.3 + 2), 1.2 + Math.sin(t * 0.7 + 4)];
          const s = sum(w), x = w.map(v => v / s);
          const a = A.vis('simplex', 'simplex', 0.8, 0.8) * A.e('simplex', 0.12, 0.3);
          p.group(a, () => {
            dot3(x, { color: c.gold, r: 5.5, halo: true });
            const g = [x[0], x[1], 0];
            seg3(x, g, { color: c.gold, width: 1, dash: [3, 3], alpha: 0.6 });
          });
          Film.hud(p, [['x₁ + x₂ + x₃', f2(x[0]) + ' + ' + f2(x[1]) + ' + ' + f2(x[2]) + ' = 1', 'gold']], { x: 18, y: 16, alpha: a });
        }

        /* 第二、三步：正矩阵 */
        const aPos = A.reached('shrink') ? A.vis('shrink', 'flow', 0.8, 1.2) : 0;
        if (aPos > 0.002) {
          const k = A.on('shrink') ? KMAX * 0.78 * A.p('shrink', 0.06, 0.92) : KMAX * 0.78;
          p.group(aPos * (A.reached('flow') ? 0.55 : 1), () => {
            for (let j = 1; j <= Math.ceil(k); j++) {
              const V = j <= Math.floor(k) ? [0, 1, 2].map(q => colOf(POW.P1[j], q)) : triAt(POW.P1, k);
              tri3(V, { fill: Theme.a('violet', 0.12), color: c.violet, width: j === 1 ? 1.8 : 1.3, alpha: Math.pow(0.82, j - 1) });
            }
          });
          const piA = aPos * U.smooth((k - 3) / 2);
          if (piA > 0.01) p.group(piA, () => { dot3(PI1, { color: c.blue, r: 5.5, halo: true }); lab3('π', PI1, { dx: 10, dy: -10, size: 14, math: true, color: c.blue }); });
          if (A.on('shrink')) {
            const kk = Math.floor(k), area = Math.pow(Math.abs(LA.det(P1)), kk);
            Film.hud(p, [['乘了几次 k', String(kk), 'violet'], ['Pᵏ Δ 的面积 ÷ Δ', area < 1e-3 ? '< 0.001' : f2(area), 'violet']], { x: 18, y: 16, alpha: aPos });
          }
        }
        if (A.reached('flow') && !A.past('flow')) {
          const a = A.vis('flow', 'flow', 0.6, 0.8);
          const k = 5 * A.p('flow', 0.15, 0.95);
          p.group(a, () => {
            STARTS.forEach(x0 => {
              const trail = [];
              let x = x0.slice();
              for (let j = 0; j <= Math.floor(k); j++) { trail.push(x); x = mv(P1, x); }
              trail.push(ptAt(P1, x0, k));
              p.path(trail.map(S), { color: c.gold, width: 1, alpha: 0.4, dash: [3, 3] });
              const q = trail[trail.length - 1];
              dot3(q, { color: c.gold, r: 4 });
            });
          });
          Film.hud(p, [['起点', '10 个'], ['终点', k > 3.5 ? '同一个 π' : '…', 'blue']], { x: 18, y: 16, alpha: a });
        }

        /* 第四步：死胡同 */
        if (A.reached('leak') && !A.past('leak')) {
          const a = A.vis('leak', 'leak', 0.8, 0.8);
          const k = KMAX * 0.7 * A.p('leak', 0.1, 0.92);
          p.group(a, () => {
            for (let j = 1; j <= Math.ceil(k); j++) {
              const V = j <= Math.floor(k) ? [0, 1, 2].map(q => colOf(POW.MD[j], q)) : triAt(POW.MD, k);
              tri3(V, { fill: Theme.a('violet', 0.12), color: c.violet, width: j === 1 ? 1.8 : 1.3, alpha: Math.pow(0.82, j - 1) });
            }
            const x = ptAt(MD, [1 / 3, 1 / 3, 1 / 3], k);
            const s = sum(x), onPlane = x.map(v => v / Math.max(1e-9, s));
            seg3(onPlane, x, { color: c.accent, width: 1.6, dash: [4, 3], alpha: 0.85 });
            dot3(onPlane, { color: c.accent, r: 3, alpha: 0.6, glow: false });
            dot3(x, { color: c.gold, r: 5 });
            if (k > 1.2) lab3('漏掉的概率', onPlane, { dx: 10, dy: -8, size: 11, color: c.accent, bg: true });
            Film.hud(p, [['总概率 Σx（从三角形中心出发）', f2(s), s < 0.999 ? 'accent' : 'gold']], { x: 18, y: 16 });
          });
        }

        /* 第五步：阻尼 */
        if (A.reached('damp')) {
          const a = A.vis('damp', 'damp', 0.8, 0);
          const k = KMAX * 0.78 * A.p('damp', 0.12, 0.9);
          p.group(a, () => {
            for (let j = 1; j <= Math.ceil(k); j++) {
              const V = j <= Math.floor(k) ? [0, 1, 2].map(q => colOf(POW.PD[j], q)) : triAt(POW.PD, k);
              tri3(V, { fill: Theme.a('violet', 0.12), color: c.violet, width: j === 1 ? 1.8 : 1.3, alpha: Math.pow(0.82, j - 1) });
            }
            const piA = U.smooth((k - 3) / 2);
            if (piA > 0.01) p.group(piA, () => { dot3(PID, { color: c.blue, r: 5.5, halo: true }); lab3('π', PID, { dx: 10, dy: -10, size: 14, math: true, color: c.blue }); });
            const x = ptAt(PD, [0, 0, 1], k);
            dot3(x, { color: c.gold, r: 5 });
          });
          Film.hud(p, [['每个数至少', '0.05', 'violet'], ['|λ₂| ≤ d', '0.85', 'accent'], ['π', '(' + PID.map(f2).join(', ') + ')', 'blue']], { x: 18, y: 16, alpha: a * A.e('damp', 0.05, 0.2) });
        }
      },
    },
  });
})();
