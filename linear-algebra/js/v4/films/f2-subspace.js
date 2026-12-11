/* =========================================================
   长镜头 · 附卷第二章 —— 空间里的小空间（约 70 秒，插在 nullset 之后）
   一个过原点的平面，平面上两个向量 u、v，u + v 落在平面上
   → 平面绕原点转动：u、v 跟着转，整数组合 a u + b v 铺成一张网，全在平面里
   → 数乘：k 从 2 扫到 −2，k u 经过原点（0·u = 0）
   → 平面沿法线挪开原点：u + v 跑到"上面一层"（高出挪开的距离 d），原点也不在平面上
   → 回到原点后再弯成碗：仍过原点，可 u + v 又跑出去了；最后放平
   平面的姿态是一个旋转矩阵 R(t) 乘上局部坐标 (a, b, d + κ(a² + b²))，画面是时间的纯函数。
   画法与小工具来自第二章 c2-subspace.js 里的 window.Sub2。暂停时可以拖动 u、v（局部坐标存进 A.param）。
   ========================================================= */
(function () {
  'use strict';
  const S = window.Sub2;
  if (!S) { console.warn('f2-subspace: 缺少 Sub2（c2-subspace.js 要先加载）'); return; }
  const { add3, sc3, toW, seg3, arrow3, dot3, lab3, axes0, surface, pick2 } = S;
  const UA = [1.2, 0.2], VA = [0.55, 1.05];             // u、v 在平面上的局部坐标
  const LAT = [];
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (a || b) LAT.push([a, b]);
  let P0 = null;                                         // 最近一帧的画布（手柄换算坐标用）

  /** 平面的姿态：转动一步里绕 z 轴转一整圈，同时倾角稍稍变大再回来（倾角始终小于镜头的俯角，平面不会侧对镜头） */
  function rotM(A) {
    const t = A.e('turn', 0.04, 0.96, U.sine);
    const al = 2 * Math.PI * t, be = 0.3 + 0.12 * Math.sin(Math.PI * t);
    return LA.mul(LA.rotZ(al), LA.rotX(be));
  }
  /** 沿法线挪开的距离 d、弯曲程度 κ */
  const dOf = A => 1.1 * A.e('lift', 0.08, 0.4) - 1.1 * A.e('bend', 0, 0.18);
  const kapOf = A => 0.14 * A.e('bend', 0.32, 0.55) - 0.14 * A.e('bend', 0.84, 0.98);
  /** 数乘的 k：1 → 2 → −2 → 1 */
  const kOf = A => 1 + A.e('scale', 0, 0.15) - 4 * A.e('scale', 0.15, 0.7) + 3 * A.e('scale', 0.78, 0.95);
  function geo(A) {
    const R = rotM(A), d = dOf(A), kap = kapOf(A);
    const F = (a, b) => LA.mv(R, [a, b, d + kap * (a * a + b * b)]);
    const ua = A.param('ua', UA), va = A.param('va', VA);
    return { R, Rt: LA.T(R), d, kap, F, ua, va, u: F(ua[0], ua[1]), v: F(va[0], va[1]) };
  }
  /** 点 q 离曲面多高（局部坐标里竖直方向的差） */
  function gapOf(G, q) {
    const l = LA.mv(G.Rt, q);
    return { l, gap: l[2] - (G.d + G.kap * (l[0] * l[0] + l[1] * l[1])) };
  }
  const camAt = (p, A) => LA.camFit(p, { yaw: -0.72 + 0.18 * Math.sin(A.T / 11), pitch: 0.62 }, { fit: 2.75, center: [0, 0, 0.5], dy: 6 });
  function dragHandle(param, idx) {
    return {
      param, color: 'gold',
      get(A) { if (!P0) return [0, 0]; const G = geo(A); return toW(P0, camAt(P0, A), idx ? G.v : G.u); },
      set(x, y, A) { const G = geo(A); return pick2(camAt(P0, A), G.F, idx ? G.va : G.ua, P0.X(x), P0.Y(y), -1.6, 1.6); },
    };
  }

  Book.film('subspace', {
    after: 'nullset', id: 'film', title: '长镜头：空间里的小空间',
    intro: [
      '这一幕是一段**长镜头**：在三维里把"关得住"看个够。',
      '一个过原点的平面转来转去，平面里的向量怎么加、怎么伸缩都留在里面；平面一旦离开原点，或者弯起来，两个向量一加就跑出去了。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴；暂停时还能拖动金色的 $\\vec u$、$\\vec v$。',
    ],
    outro: [
      '颜色从头到尾不变：{x|金色}是平面上的向量 $\\vec u$、$\\vec v$；{k|蓝色}是子空间，以及留在里面的结果；{t|朱色}是跑出去的结果。',
      '**变化中的不变**：平面怎么转，都关得住；只有"过原点"和"平"同时成立，加法和数乘才都关得住——这就是子空间。',
    ],
    film: {
      title: '空间里的小空间',
      aspect: 0.72,
      legend: [['gold', '$\\vec u,\\vec v$'], ['blue', '子空间 · 留在里面'], ['accent', '跑出去了']],
      plot: { xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false },
      steps: [
        { id: 'plane', dur: 12, title: '一个过原点的平面', tex: '\\cx{\\vec u},\\cx{\\vec v}\\in\\ck{U}\\ \\Rightarrow\\ \\cx{\\vec u}+\\cx{\\vec v}\\in\\ck{U}',
          say: [[0, '三维空间里，一个过原点的平面。'], [0.25, '平面上取两个向量 $\\vec u$、$\\vec v$。'], [0.55, '$\\vec u+\\vec v$ 是平行四边形的对角——仍在平面上。']] },
        { id: 'turn', dur: 16, title: '平面转动，关系不变', tex: 'a\\cx{\\vec u}+b\\cx{\\vec v}\\in\\ck{U}',
          say: [[0, '让平面绕着原点转动……'], [0.2, '$\\vec u$、$\\vec v$ 跟着转；它们的整数组合 $a\\vec u+b\\vec v$ 铺成一张网，全在平面上。'], [0.65, '不管转到哪里，$\\vec u+\\vec v$ 都留在平面里。']] },
        { id: 'scale', dur: 12, title: '伸缩：经过原点', tex: 'k\\cx{\\vec u}\\in\\ck{U},\\qquad 0\\cdot\\cx{\\vec u}=\\vec 0\\in\\ck{U}',
          say: [[0, '数乘：$k\\vec u$ 沿着一条过原点的直线伸缩。'], [0.18, '$k$ 从 2 一路变到 −2……'], [0.36, '$k=0$ 时落在原点：子空间必须含零向量。'], [0.72, '$k$ 取负数就反向——还在平面上。']] },
        { id: 'lift', dur: 15, title: '挪开原点：跑出去了', tex: '\\vec n\\cdot\\cx{\\vec u}=d,\\ \\ \\vec n\\cdot\\cx{\\vec v}=d\\ \\Rightarrow\\ \\vec n\\cdot(\\cx{\\vec u}+\\cx{\\vec v})=\\ct{2d}',
          say: [[0, '现在把平面沿法线方向挪开原点……'], [0.4, '$\\vec u$、$\\vec v$ 还在平面上，$\\vec u+\\vec v$ 却到了上面一层——正好高出挪开的距离 $d$。'], [0.74, '原点也不在平面上了：$0\\cdot\\vec u=\\vec 0$ 跑了出去。']] },
        { id: 'bend', dur: 15, title: '弯了也不行', tex: '\\ck{U}\\text{ 是子空间}\\iff\\vec 0\\in\\ck{U}\\text{，且对加法、数乘封闭}',
          say: [[0, '平面回到原点，$\\vec u+\\vec v$ 也回到了平面上。'], [0.28, '把平面弯成一只碗：它仍然过原点……'], [0.55, '可 $\\vec u+\\vec v$ 又跑出去了。'], [0.86, '过原点、又是平的——加法、数乘都关得住，才是子空间。']] },
      ],
      draw(p, A) {
        P0 = p;
        const c = Theme.c, G = geo(A), cam = camAt(p, A);
        const show = A.e('plane', 0, 0.18);
        axes0(p, cam, 2.3, { alpha: 0.42 });
        const curved = G.kap > 1e-3, lifted = G.d > 1e-3, sub = !curved && !lifted;

        /* 挪开时：u + v 所在的"上面一层"（虚线） */
        if (lifted && !curved) {
          const ga = U.clamp(G.d / 0.5, 0, 1);
          p.group(ga, () => surface(p, cam, (a, b) => LA.mv(G.R, [a, b, 2 * G.d]), 2.4, c.ink2, { fill: false, dash: [5, 5], lines: 0 }));
          if (ga > 0.5) lab3(p, cam, LA.mv(G.R, [2.4, -2.4, 2 * G.d]), '上面一层：n·x = 2d', { color: c.ink2, size: 11.5, alpha: ga });
        }
        /* 平面（或碗） */
        p.group(show, () => surface(p, cam, G.F, 2.4 - 0.4 * G.kap / 0.14, sub ? c.blue : c.ink2, { fillAlpha: 0.14, lines: 6 }));

        /* 转动时：整数组合铺成的网 */
        const latA = A.vis('turn', 'turn', 0.8, 1.2) * A.e('turn', 0.18, 0.42);
        if (latA > 0) LAT.forEach(([a, b]) => dot3(p, cam, add3(sc3(G.u, a), sc3(G.v, b)), { color: c.blue, r: 2.6, ring: 0, glow: false, alpha: latA * 0.9 }));

        /* u + v */
        const sumA = A.e('plane', 0.55, 0.7);
        const w = add3(G.u, G.v), gw = gapOf(G, w), okW = Math.abs(gw.gap) < 0.02;
        if (sumA > 0) p.group(sumA, () => {
          seg3(p, cam, G.u, w, { color: c.ink2, width: 1.1, dash: [4, 4], alpha: 0.7 });
          seg3(p, cam, G.v, w, { color: c.ink2, width: 1.1, dash: [4, 4], alpha: 0.7 });
          if (!okW) {
            const foot = G.F(gw.l[0], gw.l[1]);
            seg3(p, cam, w, foot, { color: c.accent, width: 1.5, dash: [4, 4] });
            dot3(p, cam, foot, { color: c.accent, r: 3, ring: 0, glow: false, alpha: 0.8 });
          }
          arrow3(p, cam, [0, 0, 0], w, { color: okW ? c.blue : c.accent, width: 2.5 });
          lab3(p, cam, w, 'u + v', { color: okW ? c.blue : c.accent, math: true, size: 14 });
        });

        /* 数乘 k u */
        const kA = A.vis('scale', 'scale', 0.6, 0.8);
        if (kA > 0) {
          const k = kOf(A), q = sc3(G.u, k);
          p.group(kA, () => {
            seg3(p, cam, sc3(G.u, -2.2), sc3(G.u, 2.2), { color: c.blue, width: 1.2, dash: [3, 4], alpha: 0.6 });
            arrow3(p, cam, [0, 0, 0], q, { color: c.blue, width: 2.6 });
            if (Math.abs(k) >= 0.18) lab3(p, cam, q, 'k u（k = ' + U.fmt(k, 1, { fixed: true }) + '）', { color: c.blue, size: 12.5, dx: 10, dy: 14 });
          });
          if (Math.abs(k) < 0.18) {
            const o0 = cam.P(0, 0, 0);
            p.px(g => { g.globalAlpha = kA; g.beginPath(); g.arc(o0[0], o0[1], 10, 0, Math.PI * 2); g.lineWidth = 2; g.strokeStyle = c.blue; g.stroke(); g.globalAlpha = 1; });
            p.labelPx('0 · u = 0', o0[0] - 14, o0[1] + 16, { size: 12.5, color: c.blue, align: 'right', bg: true, alpha: kA });
          }
        }

        /* 挪开时：原点不在平面上 */
        if (G.d > 0.05 && !curved) {
          const a = U.clamp((G.d - 0.05) / 0.4, 0, 1), o0 = cam.P(0, 0, 0);
          p.px(g => { g.globalAlpha = a; g.beginPath(); g.arc(o0[0], o0[1], 9, 0, Math.PI * 2); g.lineWidth = 1.8; g.strokeStyle = c.accent; g.stroke(); g.globalAlpha = 1; });
          p.labelPx('原点不在平面上', o0[0] - 14, o0[1] + 16, { size: 12, color: c.accent, align: 'right', bg: true, alpha: a });
        }

        /* u、v */
        const vA = A.e('plane', 0.22, 0.38);
        if (vA > 0) p.group(vA, () => {
          arrow3(p, cam, [0, 0, 0], G.u, { color: c.gold, width: 2.8 });
          arrow3(p, cam, [0, 0, 0], G.v, { color: c.gold, width: 2.8 });
          lab3(p, cam, G.u, 'u', { color: c.gold, math: true, size: 15, dx: 12, dy: 4 });
          lab3(p, cam, G.v, 'v', { color: c.gold, math: true, size: 15, dx: -12, dy: -10, align: 'right' });
        });

        /* 读数 */
        Film.hud(p, [
          ['u + v', okW ? '在里面 ✓' : '跑出去了 ✗', okW ? 'blue' : 'accent'],
          ['平面离原点 d', U.fmt(G.d, 2, { fixed: true })],
          ['弯曲 κ', U.fmt(G.kap, 2, { fixed: true })],
        ], { alpha: sumA, size: p.W < 520 ? 12.5 : 14 });
      },
      handles: [dragHandle('ua', 0), dragHandle('va', 1)],
    },
  });
})();
