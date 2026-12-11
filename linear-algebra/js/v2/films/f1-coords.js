/* =========================================================
   长镜头 · 卷二第一章 —— 换一组基（插在 change 之后，约 76 秒）
   同一支金色箭头 x = (1, 2)：
   → 方格纸慢慢换成斜网格，箭头不动，坐标读数连续变化（两组不同的基）
   → 基排成矩阵 P：x = Pc；把 b₁ 拉长到 2 倍，c₁ 缩成一半（坐标反着变）
   → 回到方格纸作用 A：两个坐标搅在一起，(1, 2) → (4, 3.5)
   → 换上"最省事"的基（A 的特征方向，网格亮成蓝色），再作用 A：
     格线不转、只伸缩，坐标 (2, 1) → (5, 1)，B = P⁻¹AP = diag(2.5, 1)
   全程不变：箭头本身（暂停时可以拖动它，也可以拖动基向量）。
   ========================================================= */
(function () {
  'use strict';
  const I = [[1, 0], [0, 1]];
  const AM = [[2, 1], [0.5, 1.5]];                 // 特征值 2.5、1，特征方向 (2, 1)、(−1, 1)
  const Q1 = [[1.2, -0.3], [0.4, 1.0]];
  const Q2 = [[0.8, -0.6], [0.2, 1.6]];             // x = 2 b₁ + b₂
  const Q2d = [[1.6, -0.6], [0.4, 1.6]];           // b₁ 拉长到 2 倍：x = 1 b₁ + b₂
  const V = [[1, -1], [0.5, 1]];                   // 特征基：b₁ = (1, 0.5)，b₂ = (−1, 1)
  const XV = [1, 2];

  /* ---------- 二维小工具（与 js/v2/c1-coords.js 里的同名函数一致） ---------- */
  const mv2 = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv2 = M => { const d = det2(M); if (Math.abs(d) < 1e-9) return null; return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
  const mul2 = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const col = (M, j) => [M[0][j], M[1][j]];
  const fromCols = (a, b) => [[a[0], b[0]], [a[1], b[1]]];
  const tnum = v => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);
  const texM = (M, mac = ['\\ci', '\\cj']) => '\\left[\\begin{array}{rr}' + mac[0] + '{' + tnum(M[0][0]) + '}&' + mac[1] + '{' + tnum(M[0][1]) + '}\\\\' + mac[0] + '{' + tnum(M[1][0]) + '}&' + mac[1] + '{' + tnum(M[1][1]) + '}\\end{array}\\right]';
  const texV = (v, mac) => mac + '{\\left[\\begin{array}{r}' + tnum(v[0]) + '\\\\' + tnum(v[1]) + '\\end{array}\\right]}';
  const pstr = v => '(' + tnum(v[0]) + ', ' + tnum(v[1]) + ')';
  const snap = (v, step = 0.05, mag = 0.12) => { const r = Math.round(v); if (Math.abs(v - r) < mag) return r; return Math.round(v / step) * step; };
  /** 一组基的坐标网格：沿 b₁ 的线 col1、沿 b₂ 的线 col2 */
  function grid(p, P, col1, col2, al) {
    al *= p.ga;
    if (al <= 0.003) return;
    const g = p.ctx, Pi = inv2(P);
    if (!Pi || Math.abs(det2(P)) < 2e-3) return;
    const v = p.v, corners = [[v.xmin, v.ymin], [v.xmax, v.ymin], [v.xmin, v.ymax], [v.xmax, v.ymax]];
    const R = Math.min(Math.ceil(Math.max(...corners.map(q => { const w = mv2(Pi, q); return Math.max(Math.abs(w[0]), Math.abs(w[1])); }))) + 1, 50);
    const T = (a, b) => [p.X(P[0][0] * a + P[0][1] * b), p.Y(P[1][0] * a + P[1][1] * b)];
    g.save(); g.setLineDash([]); g.lineCap = 'butt';
    const fam = (along1, color, axis) => {
      g.beginPath();
      for (let k = -R; k <= R; k++) {
        if ((k === 0) !== axis) continue;
        const a = along1 ? T(-R, k) : T(k, -R), b = along1 ? T(R, k) : T(k, R);
        g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
      }
      g.strokeStyle = color; g.globalAlpha = al * (axis ? 0.85 : 0.42); g.lineWidth = axis ? 1.7 : 1.1; g.stroke();
    };
    fam(true, col1, false); fam(false, col2, false); fam(true, col1, true); fam(false, col2, true);
    g.restore();
  }
  function tipLabel(p, key, tex, v, o = {}) {
    const px = p.X(v[0]), py = p.Y(v[1]), dx = px - p.X(0), dy = py - p.Y(0), L = Math.hypot(dx, dy), off = o.off || 16;
    const ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 16, color: o.color, alpha: o.alpha });
  }

  /* ---------- 时间轴 ---------- */
  function basisAt(A) {
    if (!A.reached('tilt')) return I;
    if (A.on('tilt')) {
      const b = A.e('tilt', 0.55, 0.85, U.sine);
      return b > 0 ? LA.lerpM(Q1, Q2, b) : LA.lerpM(I, Q1, A.e('tilt', 0.05, 0.4, U.sine));
    }
    if (A.on('formula')) return LA.lerpM(Q2, Q2d, A.e('formula', 0.45, 0.7, U.sine));
    if (A.on('apply')) return LA.lerpM(Q2d, I, A.e('apply', 0, 0.25, U.sine));
    if (A.on('eigen')) return LA.lerpM(I, V, A.e('eigen', 0.15, 0.45, U.sine));
    return V;
  }
  function deformAt(A) {
    if (A.on('apply')) return LA.lerpM(I, AM, A.e('apply', 0.35, 0.7, U.sine));
    if (A.on('eigen')) {
      const back = A.e('eigen', 0, 0.13, U.sine);
      if (back < 1) return LA.lerpM(AM, I, back);
      return LA.lerpM(I, AM, A.e('eigen', 0.55, 0.85, U.sine));
    }
    if (A.past('eigen')) return AM;
    return I;
  }
  const exploring = A => Object.keys(A.over).length > 0;
  /** 暂停探索时，用户拖出的基向量、箭头优先 */
  function state(A) {
    const P0 = basisAt(A), b1 = A.param('b1', col(P0, 0)), b2 = A.param('b2', col(P0, 1));
    return { P: fromCols(b1, b2), D: deformAt(A), x: A.param('x', XV) };
  }
  const basisStep = A => A.on('tilt') || A.on('formula');

  Book.film('coords', {
    after: 'change', id: 'film', title: '长镜头：换一组基',
    intro: [
      '这一幕是一段**长镜头**：同一支金色箭头，底下的网格换了一组又一组，看坐标读数怎样跟着变；最后换上"最省事"的那组基，看一个变换在其中变成什么样。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或点下面的任意一步跳过去；暂停时可以拖动金色箭头（换基的几步里，还能拖基向量）。',
    ],
    outro: [
      '从头到尾，金色箭头本身没有动过；动的只是量它的那组基。变换也一样：$A$ 与 $B=P^{-1}AP$ 是同一个变换，只是换了坐标。在特征方向组成的基里，它只剩伸缩。',
    ],
    film: {
      title: '换一组基',
      aspect: 0.66,
      legend: [['green', '$\\vec b_1$'], ['accent', '$\\vec b_2$'], ['gold', '$\\vec x$'], ['violet', '$A\\vec x$'], ['blue', '特征方向']],
      plot: { xmin: -3.5, xmax: 5.6, ymin: -2.4, ymax: 4.2, equal: true, grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false },
      steps: [
        { id: 'arrow', dur: 10, title: '一支箭头，两个数', tex: '\\cx{\\vec x}=\\cx{1}\\,\\ci{\\hat\\imath}+\\cx{2}\\,\\cj{\\hat\\jmath}',
          say: [[0, '一支金色的箭头 $\\vec x$。在方格纸上，它是"向右 1 格、向上 2 格"：坐标 $(1,2)$。'], [0.5, '这两个数，是用 $\\hat\\imath$、$\\hat\\jmath$ 把它凑出来的系数。']] },
        { id: 'tilt', dur: 16, title: '换一组基', tex: '\\cx{\\vec x}=c_1\\,\\ci{\\vec b_1}+c_2\\,\\cj{\\vec b_2}',
          say: [[0, '换一组基：绿、朱两支箭头慢慢转开、伸长，方格纸变成斜网格。'], [0.35, '金色箭头一动不动，读数却连续地变——变的只是"用哪组基去量"。'], [0.62, '再换一组：又是另一列数。']] },
        { id: 'formula', dur: 13, title: '坐标反着变', tex: '\\cx{\\vec x}=P\\vec c,\\qquad\\vec c=P^{-1}\\cx{\\vec x}',
          say: [[0, '把两支基向量排成矩阵 $P$：$\\vec x=P\\vec c$，反过来 $\\vec c=P^{-1}\\vec x$。'], [0.45, '把 $\\vec b_1$ 拉长到 2 倍——$c_1$ 从 2 缩成 1：坐标跟着基反着变。']] },
        { id: 'apply', dur: 14, title: '作用一个变换', tex: 'A=\\begin{bmatrix}2&1\\\\0.5&1.5\\end{bmatrix}',
          say: [[0, '回到方格纸，来一个变换 $A$。'], [0.3, '整张网格被 $A$ 拉斜：$\\vec x=(1,2)$ 去了 $(4,\\,3.5)$。'], [0.72, '在标准基下，$A$ 把两个坐标搅在一起：新的每个数，都同时依赖旧的两个数。']] },
        { id: 'eigen', dur: 16, title: '最省事的基', tex: 'B=P^{-1}AP=\\begin{bmatrix}\\ck{2.5}&0\\\\0&\\ck{1}\\end{bmatrix}',
          say: [[0, '最后换上"最省事"的那组基：两条蓝色的方向。$\\vec x$ 在这里的坐标是 $(2,1)$。'], [0.5, '再作用一次 $A$：蓝色格线没有转，只是沿 $\\vec b_1$ 拉长到 2.5 倍，沿 $\\vec b_2$ 不变。'], [0.8, '新坐标 $(2,1)\\to(5,1)$：各乘各的倍数，不再搅在一起。']] },
        { id: 'sum', dur: 7, title: '特征方向', tex: 'A\\ck{\\vec v}=\\ck{\\lambda}\\ck{\\vec v}',
          say: [[0, '同一个变换，在这组基下只是伸缩。这两条方向叫作特征方向——下一章的主角。']] },
      ],
      camera(p) { p.camera(-3.5, 5.6, -2.4, 4.2); },
      draw(p, A) {
        const c = Theme.c, ex = exploring(A), S = state(A), P = S.P, D = S.D, x = S.x;
        const intro = A.e('arrow', 0, 0.12), xIn = ex ? 1 : A.e('arrow', 0.15, 0.4);
        const kb = ex ? (A.reached('eigen') ? 1 : 0) : A.reached('eigen') ? A.e('eigen', 0.22, 0.45) : 0;
        const G = mul2(D, P), Pi = inv2(P), ok = Pi && Math.abs(det2(P)) > 0.03;
        const cc = ok ? mv2(Pi, x) : [NaN, NaN];
        const dk = Math.min(1, Math.hypot(D[0][0] - 1, D[0][1], D[1][0], D[1][1] - 1) / Math.hypot(AM[0][0] - 1, AM[0][1], AM[1][0], AM[1][1] - 1));

        /* 网格：绿 / 朱 → 蓝 */
        grid(p, G, c.green, c.accent, intro * (1 - kb));
        grid(p, G, c.blue, c.blue, intro * kb);
        if (kb > 0) {
          const v1 = col(V, 0), v2 = col(V, 1);
          p.group(kb * 0.6, () => {
            p.seg(-9 * v1[0], -9 * v1[1], 9 * v1[0], 9 * v1[1], { color: c.blue, width: 1.2, dash: [6, 5] });
            p.seg(-9 * v2[0], -9 * v2[1], 9 * v2[0], 9 * v2[1], { color: c.blue, width: 1.2, dash: [6, 5] });
          });
        }

        /* x = c₁ b₁ + c₂ b₂（跟着变换一起走） */
        const Dx = mv2(D, x);
        if (ok) {
          const g1 = col(G, 0), mid = [cc[0] * g1[0], cc[0] * g1[1]];
          p.group(xIn, () => {
            p.seg(0, 0, mid[0], mid[1], { color: c.green, width: 2.2, dash: [7, 5], alpha: 0.9 });
            p.seg(mid[0], mid[1], Dx[0], Dx[1], { color: c.accent, width: 2.2, dash: [7, 5], alpha: 0.9 });
            if (Math.abs(cc[0]) > 0.04) p.dot(mid[0], mid[1], { color: c.green, r: 3 });
          });
        }
        p.group(xIn, () => {
          if (dk > 0.01) LA.arrow(p, x, { color: c.gold, width: 2, alpha: 0.3 * Math.min(1, dk * 3) });
          p.vec(0, 0, Dx[0], Dx[1], { color: c.gold, width: 3.4, head: 13, alpha: 1 - dk });
          p.vec(0, 0, Dx[0], Dx[1], { color: c.violet, width: 3.4, head: 13, alpha: dk });
        });
        tipLabel(p, 'lx', '\\cx{\\vec x}', Dx, { off: 22, alpha: xIn * (1 - dk) });
        tipLabel(p, 'lAx', '\\cb{A\\vec x}', Dx, { off: 26, alpha: xIn * dk });

        /* 基向量（变换之后的样子） */
        const g1 = col(G, 0), g2 = col(G, 1), named = A.reached('tilt') || ex;
        p.vec(0, 0, g1[0], g1[1], { color: c.green, width: 3.2, head: 12, alpha: intro });
        p.vec(0, 0, g2[0], g2[1], { color: c.accent, width: 3.2, head: 12, alpha: intro });
        tipLabel(p, 'l1', named ? (dk > 0.5 ? 'A\\vec b_1' : '\\vec b_1') : '\\hat\\imath', g1, { color: 'green', alpha: intro });
        tipLabel(p, 'l2', named ? (dk > 0.5 ? 'A\\vec b_2' : '\\vec b_2') : '\\hat\\jmath', g2, { color: 'accent', alpha: intro });
        p.dot(0, 0, { color: c.ink, r: 3.5, alpha: intro });

        /* 读数 */
        const rows = [['x 在这组基下的坐标', ok ? pstr(cc) : '—', 'gold']];
        if (dk > 0.4 && ok) rows.push(['Ax 在这组基下的坐标', pstr(mv2(Pi, Dx)), 'violet']);
        Film.hud(p, rows, { alpha: xIn, x: 16, y: 14 });
        const inApply = A.on('apply') && !ex, inEig = (A.reached('eigen') && !ex) || (ex && A.reached('eigen'));
        if (inEig) {
          const B = ok ? mul2(Pi, mul2(AM, P)) : null;
          if (B) p.texPx('hudM', 'B=P^{-1}AP=' + texM(B, kb > 0.5 ? ['\\ck', '\\ck'] : ['\\ci', '\\cj']), p.W - 14, p.H - 12, { ax: 1, ay: 1, size: 15, bg: true, alpha: Math.max(kb, 0.3) });
        } else if (inApply) {
          p.texPx('hudM', 'A=' + texM(AM, ['', '']), p.W - 14, p.H - 12, { ax: 1, ay: 1, size: 16, bg: true, alpha: A.e('apply', 0.2, 0.35) });
        } else if (A.reached('tilt') || ex) {
          p.texPx('hudM', 'P=' + texM(P), p.W - 14, p.H - 12, { ax: 1, ay: 1, size: 16, bg: true, alpha: ex ? 1 : A.reached('formula') ? 1 : 0.35 + 0.65 * A.e('tilt', 0, 0.2) });
        }
        const fA = ex ? (basisStep(A) ? 1 : 0) : A.on('formula') ? A.e('formula', 0, 0.12) * (1 - A.e('formula', 0.92, 1)) : 0;
        if (fA > 0 && ok) p.texPx('hudE', '\\cx{\\vec x}=P\\vec c:\\ ' + texV(x, '\\cx') + '=' + texM(P) + texV(cc, '\\cx'), 14, p.H - 12, { ax: 0, ay: 1, size: 14.5, bg: true, alpha: fA });
        const eA = ex ? 0 : A.reached('eigen') ? A.e('eigen', 0.82, 0.95) : 0;
        if (eA > 0) p.texPx('hudE2', '\\cx{c_1}\\times\\ck{2.5},\\quad\\cx{c_2}\\times\\ck{1}', 14, p.H - 12, { ax: 0, ay: 1, size: 16, bg: true, alpha: eA });
      },
      handles: [
        { param: 'x', color: 'gold', get: A => mv2(deformAt(A), state(A).x), set: (x, y, A) => { const Di = inv2(deformAt(A)) || I, w = mv2(Di, [x, y]); return [U.clamp(snap(w[0]), -3, 4.5), U.clamp(snap(w[1]), -2, 3.6)]; } },
        { param: 'b1', color: 'green', get: A => col(state(A).P, 0), set: (x, y) => [U.clamp(snap(x), -3, 4.5), U.clamp(snap(y), -2, 3.6)], hidden: A => !basisStep(A) },
        { param: 'b2', color: 'accent', get: A => col(state(A).P, 1), set: (x, y) => [U.clamp(snap(x), -3, 4.5), U.clamp(snap(y), -2, 3.6)], hidden: A => !basisStep(A) },
      ],
    },
  });
})();
