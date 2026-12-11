/* =========================================================
   长镜头 · 卷二第三章 —— 行列式等于 0 的时刻
   同一个矩阵 A = [[2, 1], [0.5, 1.5]]（特征值 1、2.5，特征方向 (1,−1)、(2,1)）：
   一圈向量几乎都被转开 → 改问 A − λI 把平面变成什么样
   → λ 从左往右扫：网格越来越扁，λ = 1 时压成一条线，下方 det 曲线过零，被压到原点的方向亮起蓝色
   → 继续扫：行列式变负（翻面），λ = 2.5 再次压扁 → 再往右，整条抛物线现形，两个交点就是特征值
   → 回到 A：只有两条蓝线上的向量不被转开 → 把 A 慢慢变成转动：抛物线浮起，两个根合并、离开横轴，特征方向消失
   上方是平面（像素坐标里的一块），下方是 det(A − λI) 的曲线；画面全是时间的纯函数，暂停时可以拖动 λ。
   ========================================================= */
(function () {
  'use strict';
  const lerp = U.lerp;
  const A0 = [[2, 1], [0.5, 1.5]];
  const B0 = [[1.2, -0.8], [0.8, 1.2]];
  const L0 = -0.5, L1 = 1, L2 = 2.5, L3 = 3.6;
  const LMIN = -0.7, LMAX = 4.1, FMIN = -1.2, FMAX = 5;
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const subL = (A, l) => [[A[0][0] - l, A[0][1]], [A[1][0], A[1][1] - l]];
  const unit = v => { const n = Math.hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; };
  const V1 = unit([1, -1]), V2 = unit([2, 1]);
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const tn = (v, d = 2) => LA.texNum(v, { dec: d });
  let lastP = null;

  const SCAN = A => A.on('sweep1') || A.on('sweep2') || A.on('beyond');
  /** 此刻扫描到的 λ */
  function lamAt(A) {
    let l = L0;
    if (A.on('sweep1')) l = lerp(L0, L1, A.e('sweep1', 0.04, 0.62, U.sine));
    else if (A.on('sweep2')) l = lerp(L1, L2, A.e('sweep2', 0.08, 0.66, U.sine));
    else if (A.on('beyond')) l = lerp(L2, L3, A.e('beyond', 0.1, 0.5, U.sine));
    else if (A.reached('back')) l = L3;
    if (SCAN(A)) l = A.param('lam', l);
    return l;
  }
  /** 此刻的矩阵 A：最后一步慢慢变成转动 */
  const matAt = A => (A.reached('rotate') ? LA.lerpM(A0, B0, A.e('rotate', 0.08, 0.8, U.sine)) : A0);
  /** 上方平面显示 A − k·λI：k = 0 是 A 本身，k = 1 是 A − λI */
  function kAt(A) {
    if (A.on('ask')) return A.e('ask', 0.62, 0.86);
    if (A.on('back')) return 1 - A.e('back', 0, 0.22);
    if (A.reached('rotate')) return 0;
    return 1;
  }
  /** 布局（像素） */
  function lay(p) {
    const topH = Math.round(p.H * 0.6);
    const u = Math.min(p.W / 8, topH / 4.4);
    const px0 = p.W * 0.1, px1 = p.W - 18, py0 = topH + 20, py1 = p.H - 22;
    return {
      topH, u, ox: p.W / 2, oy: topH / 2 + 4,
      LX: l => px0 + (l - LMIN) / (LMAX - LMIN) * (px1 - px0),
      FY: f => py1 - (f - FMIN) / (FMAX - FMIN) * (py1 - py0),
      lamOf: px => LMIN + (px - px0) / (px1 - px0) * (LMAX - LMIN),
      px0, px1, py0, py1,
    };
  }

  Book.film('chareq', {
    after: 'detzero', id: 'film', title: '长镜头：行列式等于 0 的时刻',
    intro: [
      '这一幕是一段**长镜头**：让 $\\lambda$ 从左扫到右，一口气看 $A-\\lambda I$ 怎样两次把平面压扁——每压扁一次，就找到一个特征值和一条特征方向。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去；在扫描的几步里，暂停后可以拖动下方的{x|金点}，自己选 $\\lambda$。',
    ],
    outro: [
      '留意"变化中的不变"：$\\lambda$ 连续地走，行列式连续地变；从正变到负、再变回正，必须两次经过 0——两个特征值，就是这两个时刻。矩阵变成转动以后，曲线不再碰到横轴，网格也就再也压不扁了。',
    ],
    film: {
      title: '行列式等于 0 的时刻',
      aspect: 0.78,
      legend: [['gold', '$\\lambda$ · $\\vec x$'], ['violet', '像'], ['blue', '特征方向 · 特征值'], ['accent', '翻面']],
      plot: { equal: false, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1 },
      steps: [
        { id: 'ask', dur: 11, title: '方向藏在哪里', tex: 'A\\vec v=\\lambda\\vec v\\iff(A-\\lambda I)\\,\\vec v=\\vec 0',
          say: [[0, '同一个矩阵 $A$ 作用在一圈{x|金色}向量上：几乎每一支的像（{b|紫色}）都被转开了。'], [0.32, '特征方向藏在哪里？换个问法：$A\\vec v=\\lambda\\vec v$，也就是 $(A-\\lambda I)\\vec v=\\vec 0$。'], [0.62, '那就看 $A-\\lambda I$ 对平面做了什么。先取 $\\lambda=-0.5$。']] },
        { id: 'sweep1', dur: 15, title: '$\\lambda=1$：第一次压扁', tex: '\\det(A-I)=0\\ \\Rightarrow\\ \\ck{\\lambda_1=1},\\ \\ck{\\vec v_1}=(1,-1)',
          say: [[0, '让 $\\lambda$ 从左往右走。下面记下此刻的行列式 $\\det(A-\\lambda I)$。'], [0.3, '网格越来越扁，面积越来越小……'], [0.62, '$\\lambda=1$：网格压成一条线，行列式等于 0。'], [0.78, '被压到原点的那条直线亮了起来：它上面的向量满足 $A\\vec v=1\\cdot\\vec v$。']] },
        { id: 'sweep2', dur: 15, title: '翻面，再一次压扁', tex: '\\det(A-2.5I)=0\\ \\Rightarrow\\ \\ck{\\lambda_2=2.5},\\ \\ck{\\vec v_2}=(2,1)',
          say: [[0, '继续往右：行列式变成负数，平面翻了面（{j|朱色}）。'], [0.42, '负到最低，又往回长……'], [0.66, '$\\lambda=2.5$：又一次压扁。第二条特征方向亮起。']] },
        { id: 'beyond', dur: 10, title: '整条抛物线', tex: '\\det(A-\\lambda I)=\\lambda^2-3.5\\lambda+2.5=(\\lambda-1)(\\lambda-2.5)',
          say: [[0, '再往右，行列式一路变大，再也回不到 0。'], [0.45, '整条曲线是一条抛物线 $\\lambda^2-3.5\\lambda+2.5$：它和横轴的两个交点，就是两个特征值。']] },
        { id: 'back', dur: 12, title: '回到 $A$：只伸缩、不转开', tex: 'A\\ck{\\vec v_1}=1\\cdot\\ck{\\vec v_1},\\qquad A\\ck{\\vec v_2}=2.5\\,\\ck{\\vec v_2}',
          say: [[0, '回到 $A$ 本身，把两条特征方向画上去。'], [0.28, '一圈向量里，只有落在{k|蓝线}上的不被转开：一条上原样不动，另一条上拉长 2.5 倍。'], [0.68, '先解方程求出 $\\lambda$，再回头解 $(A-\\lambda I)\\vec v=\\vec 0$ 求出方向。']] },
        { id: 'rotate', dur: 12, title: '变成转动：没有实根', tex: '\\operatorname{tr}^2<4\\det\\ \\Rightarrow\\ \\text{没有实的特征值}',
          say: [[0, '把 $A$ 慢慢变成一个"转动"。'], [0.28, '抛物线往上浮，两个交点越靠越近……'], [0.5, '合成一个，然后离开横轴：没有实根了。'], [0.72, '两条特征方向先合并、再消失——每个方向都被转开：这就是旋转。']] },
      ],
      camera(p) { p.camera(0, 1, 0, 1); },
      draw(p, A) {
        lastP = p;
        const c = Theme.c, G = lay(p), Mat = matAt(A), lam = lamAt(A), k = kAt(A);
        const M = subL(Mat, k * lam), d = det2(M);
        const W0 = q => [p.ix(q[0]), p.iy(q[1])];
        const S = (x, y) => [G.ox + x * G.u, G.oy - y * G.u];
        const segP = (a, b, o) => p.seg(p.ix(a[0]), p.iy(a[1]), p.ix(b[0]), p.iy(b[1]), o);
        const arrowP = (a, b, o) => { if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 3) p.arrow(p.ix(a[0]), p.iy(a[1]), p.ix(b[0]), p.iy(b[1]), Object.assign({ head: 8, width: 2 }, o)); };
        const mv = (T, v) => [T[0][0] * v[0] + T[0][1] * v[1], T[1][0] * v[0] + T[1][1] * v[1]];
        const f = l => det2(subL(Mat, l));
        const scanning = SCAN(A) || (A.on('ask') && k > 0.98);

        /* ---------- 上方：平面 ---------- */
        p.px(g => {
          g.beginPath(); g.rect(0, 0, p.W, G.topH); g.clip();
          const R = 9;
          for (let n = -R; n <= R; n++) {
            segP(S(n, -R), S(n, R), { color: c.grid, width: 1, glow: false });
            segP(S(-R, n), S(R, n), { color: c.grid, width: 1, glow: false });
          }
          for (let n = -R; n <= R; n++) {
            const ax = n === 0, o = { color: ax ? c.ink2 : c.ink2, width: ax ? 1.4 : 1, alpha: ax ? 0.55 : 0.28, glow: false };
            const a1 = mv(M, [n, -R]), a2 = mv(M, [n, R]), b1 = mv(M, [-R, n]), b2 = mv(M, [R, n]);
            segP(S(...a1), S(...a2), o); segP(S(...b1), S(...b2), o);
          }
          // 单位正方形的像：面积为正紫、为负朱
          const sq = [[0, 0], [1, 0], [1, 1], [0, 1]].map(q => S(...mv(M, q)));
          if (Math.abs(d) > 1e-4) p.poly(sq.map(W0), { fill: Theme.a(d > 0 ? 'violet' : 'accent', .26), color: Theme.a(d > 0 ? 'violet' : 'accent', .8), width: 1.2, glow: false });
          // 压扁：像所在的直线（紫）与被压到原点的方向（蓝）
          if (scanning) {
            [[L1, V1], [L2, V2]].forEach(([r, v]) => {
              const a = U.clamp(1 - Math.abs(lam - r) / 0.22, 0, 1);
              if (a <= 0) return;
              const col0 = [M[0][0], M[1][0]], col1 = [M[0][1], M[1][1]];
              const im = unit(Math.hypot(...col0) >= Math.hypot(...col1) ? col0 : col1);
              p.group(a * a, () => {
                segP(S(-im[0] * 9, -im[1] * 9), S(im[0] * 9, im[1] * 9), { color: Theme.a('violet', .55), width: 5, glow: false });
                segP(S(-v[0] * 9, -v[1] * 9), S(v[0] * 9, v[1] * 9), { color: c.blue, width: 3 });
                for (let j = -3; j <= 3; j++) if (j) { const q = S(v[0] * j * 0.6, v[1] * j * 0.6); p.dot(p.ix(q[0]), p.iy(q[1]), { color: c.blue, r: 3.5 }); }
              });
            });
          }
          // 已经找到的特征方向（扫描后保留淡淡的蓝线）
          if (A.reached('sweep1') && !A.reached('back')) {
            const found = [];
            if (A.past('sweep1') || (A.on('sweep1') && A.p('sweep1') > 0.8)) found.push(V1);
            if (A.past('sweep2') || (A.on('sweep2') && A.p('sweep2') > 0.8)) found.push(V2);
            if (A.on('ask')) found.length = 0;
            found.forEach(v => segP(S(-v[0] * 9, -v[1] * 9), S(v[0] * 9, v[1] * 9), { color: c.blue, width: 1.2, alpha: 0.35, dash: [6, 5], glow: false }));
          }
          // 两列（M 的像）
          arrowP(S(0, 0), S(M[0][0], M[1][0]), { color: c.green, width: 2.6 });
          arrowP(S(0, 0), S(M[0][1], M[1][1]), { color: c.accent, width: 2.6 });

          // 一圈向量：ask 的开头、back、rotate
          const ringA = A.on('ask') ? 1 - A.e('ask', 0.5, 0.64) : A.on('back') ? A.e('back', 0.18, 0.34) : A.reached('rotate') ? 1 : 0;
          if (ringA > 0) {
            p.group(ringA, () => {
              const N = 24, r0 = 0.85;
              const dirs = [];
              for (let j = 0; j < N; j++) { const t = j / N * Math.PI * 2 + 0.13; dirs.push([Math.cos(t), Math.sin(t)]); }
              if (A.on('back')) [V1, V2, [-V1[0], -V1[1]], [-V2[0], -V2[1]]].forEach(v => dirs.push(v));
              dirs.forEach(v => {
                const x = [v[0] * r0, v[1] * r0], y = mv(Mat, x);
                const cr = Math.abs(x[0] * y[1] - x[1] * y[0]) / (Math.hypot(...y) * r0 || 1);
                const onE = cr < 0.02;
                arrowP(S(0, 0), S(...x), { color: c.gold, width: 1.2, alpha: 0.5, head: 6 });
                arrowP(S(0, 0), S(...y), { color: onE ? c.blue : c.violet, width: onE ? 2.6 : 1.3, alpha: onE ? 1 : 0.6, head: onE ? 9 : 6 });
              });
            });
          }
          // 回到 A：两条特征方向；转动：特征方向随矩阵移动，合并、消失
          if (A.reached('back')) {
            const E = LA.eig2(Mat);
            const al = A.on('back') ? A.e('back', 0.2, 0.36) : E.real ? U.clamp((E.tr * E.tr - 4 * E.det) / 0.15, 0, 1) : 0;
            if (E.real && al > 0) {
              p.group(al, () => [E.v1, E.v2].forEach(v => segP(S(-v[0] * 9, -v[1] * 9), S(v[0] * 9, v[1] * 9), { color: c.blue, width: 2.4 })));
            }
          }
        });
        // 平面里的标签（DOM 叠层，不受裁剪）
        if (A.on('back')) {
          const al = A.e('back', 0.3, 0.42);
          const q1 = S(V1[0] * 2.1, V1[1] * 2.1), q2 = S(V2[0] * 2.7, V2[1] * 2.7);
          p.texPx('l1', '\\ck{\\lambda_1=1}', q1[0] + 8, q1[1], { ax: 0, size: 14, bg: true, alpha: al });
          p.texPx('l2', '\\ck{\\lambda_2=2.5}', Math.min(q2[0] + 8, p.W - 90), Math.max(14, q2[1]), { ax: 0, size: 14, bg: true, alpha: al });
        }
        if (scanning) {
          [[L1, V1, '\\ck{\\lambda=1}'], [L2, V2, '\\ck{\\lambda=2.5}']].forEach(([r, v, t], i) => {
            const a = U.clamp(1 - Math.abs(lam - r) / 0.12, 0, 1);
            if (a <= 0) return;
            const q = S(v[0] * 2.2, v[1] * 2.2);
            p.texPx('sq' + i, t + '\\ \\text{：压扁}', U.clamp(q[0] + 10, 10, p.W - 130), U.clamp(q[1], 14, G.topH - 14), { ax: 0, size: 14, bg: true, alpha: a });
          });
        }
        if (A.reached('rotate')) {
          const E = LA.eig2(Mat);
          if (!E.real) p.texPx('nor', '\\text{每个方向都被转开}', 14, G.topH - 12, { ax: 0, ay: 1, size: 14, bg: true, alpha: U.clamp(-(E.tr * E.tr - 4 * E.det) / 0.6, 0, 1) });
        }

        /* ---------- 下方：det(A − λI) 的曲线 ---------- */
        const lowA = A.on('ask') ? A.e('ask', 0.6, 0.8) : 1;
        if (lowA > 0) {
          p.group(lowA, () => {
            segP([0, G.topH + 6], [p.W, G.topH + 6], { color: c.rule, width: 1, glow: false });
            // 横轴与刻度
            segP([G.LX(LMIN), G.FY(0)], [G.LX(LMAX) + 6, G.FY(0)], { color: c.axis, width: 1, arrow: true, head: 7, glow: false });
            for (let t = 0; t <= 4; t++) {
              const x = G.LX(t);
              segP([x, G.FY(0) - 3], [x, G.FY(0) + 3], { color: c.axis, width: 1, glow: false });
              p.labelPx(String(t), x, G.FY(0) + 6, { size: 10.5, num: true, color: c.muted, align: 'center', base: 'top', alpha: lowA });
            }
            p.labelPx('λ', G.LX(LMAX) + 4, G.FY(0) - 6, { size: 13, math: true, color: c.ink2, align: 'right', base: 'bottom', alpha: lowA });
            p.labelPx('det(A − λI)', 12, G.py0 - 6, { size: 11, color: c.muted, base: 'top', alpha: lowA });
            // 曲线：扫描时只画到此刻的 λ
            const full = A.reached('beyond') && (!A.on('beyond') || A.p('beyond') > 0.45);
            const lEnd = A.on('ask') ? LMIN : full ? LMAX : Math.max(LMIN, lam);
            p.px(g => {
              g.beginPath(); g.rect(0, G.topH + 8, p.W, p.H - G.topH - 8); g.clip();
              const pts = [];
              for (let l = Math.min(L0, lEnd); l <= lEnd + 1e-9; l += 0.02) pts.push([G.LX(l), G.FY(f(l))]);
              if (full) { pts.length = 0; for (let l = LMIN; l <= LMAX + 1e-9; l += 0.02) pts.push([G.LX(l), G.FY(f(l))]); }
              if (pts.length > 1) p.path(pts.map(W0), { color: c.ink2, width: 2.2 });
              // 负的那一段，填上淡朱
              const neg = [];
              for (let l = L1; l <= Math.min(L2, lEnd) + 1e-9; l += 0.02) neg.push([G.LX(l), G.FY(Math.min(0, f(l)))]);
              if (neg.length > 1 && !A.reached('rotate')) {
                const poly = neg.concat([[neg[neg.length - 1][0], G.FY(0)], [neg[0][0], G.FY(0)]]);
                p.poly(poly.map(W0), { fill: Theme.a('accent', .2), stroke: false });
              }
            });
            // 根
            const roots = [];
            if (A.reached('rotate')) { const E = LA.eig2(Mat); if (E.real) roots.push(E.l1, E.l2); }
            else {
              if (!A.on('ask') && (A.past('sweep1') || lam >= L1 - 0.004)) roots.push(L1);
              if (A.reached('sweep2') && (A.past('sweep2') || lam >= L2 - 0.004)) roots.push(L2);
            }
            roots.forEach((r, i) => {
              const q = [G.LX(r), G.FY(0)];
              p.dot(p.ix(q[0]), p.iy(q[1]), { color: c.blue, r: 6 });
              if (!A.reached('rotate')) p.texPx('rt' + i, '\\ck{\\lambda_' + (r === L1 ? 1 : 2) + '=' + tn(r, 1) + '}', q[0], q[1] - 12, { ay: 1, size: 13.5, bg: true });
            });
            // 此刻的 λ
            if (scanning) {
              const fl = f(lam), q = [G.LX(lam), G.FY(U.clamp(fl, FMIN, FMAX))];
              segP([q[0], G.FY(0)], q, { color: c.gold, width: 1.2, dash: [4, 4], alpha: 0.85 });
              p.dot(p.ix(q[0]), p.iy(q[1]), { color: c.gold, r: 5 });
              p.dot(p.ix(q[0]), p.iy(G.FY(0)), { color: c.gold, r: 3.5 });
            }
          });
        }

        /* ---------- 读数 ---------- */
        const showM = k > 0.5 ? LA.texMat(M, { color: true, dec: 2 }) : LA.texMat(Mat, { color: true, dec: 2 });
        p.texPx('mat', (k > 0.5 ? 'A-\\lambda I=' : 'A=') + showM, 14, 12, { ax: 0, ay: 0, size: 14, bg: true });
        if (A.reached('rotate')) {
          const tr = Mat[0][0] + Mat[1][1], dt = det2(Mat), D = tr * tr - 4 * dt;
          Film.hud(p, [['tr² − 4 det', f2(D), D >= 0 ? 'blue' : 'accent']], { right: true, x: 16, y: 14 });
        } else if (k > 0.5) {
          const sq = Math.abs(d) < 0.005;
          Film.hud(p, [['λ', f2(lam), 'gold'], ['det(A − λI)', f2(d), sq ? 'blue' : d < 0 ? 'accent' : null]], { right: true, x: 16, y: 14 });
        }
      },
      handles: [
        {
          param: 'lam', color: 'gold', hidden: A => !SCAN(A),
          get: A => { const p = lastP; if (!p) return [0, 0]; const G = lay(p); return [p.ix(G.LX(lamAt(A))), p.iy(G.FY(0))]; },
          set: (x, y, A) => {
            const p = lastP; if (!p) return L0;
            const G = lay(p);
            let l = Math.round(U.clamp(G.lamOf(p.X(x)), LMIN, LMAX) * 100) / 100;
            [L1, L2].forEach(r => { if (Math.abs(l - r) < 0.05) l = r; });
            return l;
          },
        },
      ],
    },
  });
})();
