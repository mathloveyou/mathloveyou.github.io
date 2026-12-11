/* =========================================================
   长镜头 · 卷二第四章 —— 乘一百次
   一个向量被同一个矩阵 A 一次次地乘，轨迹越来越贴近主特征方向 v₁
   → 换到特征基：斜网格拉直成方格，同样的点排成一条贴向横轴的曲线
   → 在特征坐标里重放：横坐标每次乘 λ₁ = 1.2，纵坐标乘 λ₂ = 0.7，各乘各的
   → 只看方向，乘到第 100 次：v₂ 那一份与 v₁ 那一份之比约 10⁻²³；换回原坐标，x₁₀₀ 躺在 v₁ 上
   → 回到排名：六个网页的幂迭代，偏差每轮乘约 |λ₂(G)| ≈ 0.59
   画面是时间的纯函数；小工具来自第四章（Book.byId('diag').kit）。
   ========================================================= */
(function () {
  'use strict';
  const ch = Book.byId('diag');
  const K = ch && ch.kit;
  if (!K) { console.warn('f4-diag：找不到第四章的小工具'); return; }
  const { gridAt, eigLine, sciTex, sup, webRun, WEB } = K;
  const PI = Math.PI, D2R = PI / 180;
  const A1 = 22 * D2R, A2 = 118 * D2R;
  const V1 = [Math.cos(A1), Math.sin(A1)], V2 = [Math.cos(A2), Math.sin(A2)];
  const P = [[V1[0], V2[0]], [V1[1], V2[1]]], Pi = LA.inv(P);
  const L1 = 1.2, L2 = 0.7;
  const AM = LA.mul(LA.mul(P, [[L1, 0], [0, L2]]), Pi);
  const X0 = LA.mv(P, [0.55, 1.35]);
  const KP = 10;                 // 前两步乘的次数
  const KW = 20;                 // 网页一步乘的轮数
  const RUN = webRun('G', 24);
  const RN = 2.3;                // 第四步：只看方向时，圆画多大
  const HV = { xmin: -3.7, xmax: 3.7, ymin: -2.65, ymax: 2.65 };

  /** 纯文本的科学记数法：9.7×10⁻²⁴ */
  function sciTxt(x, d = 2) {
    if (!isFinite(x)) return '∞';
    if (x === 0) return '0';
    const ax = Math.abs(x);
    if (ax >= 1e-3 && ax < 1e5) return LA.fmt(x, d + 1);
    let e = Math.floor(Math.log10(ax)), m = ax / Math.pow(10, e);
    if (+m.toFixed(d - 1) >= 10) { e++; m /= 10; }
    return (x < 0 ? '−' : '') + m.toFixed(d - 1) + '×10' + sup(e);
  }
  const lineAngle = (a, b) => Math.acos(Math.min(1, Math.abs(LA.dot(a, b)) / (LA.norm(a) * LA.norm(b) || 1))) / D2R;
  /** 特征坐标 → 画面：s = 0 时是 P（平常的坐标），s = 1 时是 I（拉直成方格）；两列各自转过去 */
  function Ms(s) {
    const t1 = U.lerp(A1, 0, s), t2 = U.lerp(A2, PI / 2, s);
    return [[Math.cos(t1), Math.cos(t2)], [Math.sin(t1), Math.sin(t2)]];
  }
  const x0Of = A => A.param('x0', X0);
  const ckOf = c0 => k => [c0[0] * Math.pow(L1, k), c0[1] * Math.pow(L2, k)];
  const rNeed = (c0, k) => Math.max(2.2, 1.3 * LA.norm(LA.mv(P, ckOf(c0)(k))));
  const VIEW = R => ({ xmin: -0.85 * R, xmax: 1.3 * R, ymin: -0.45 * R, ymax: 1.05 * R });
  /** 一步之内"一次一次地乘"：每次先动、再停一下 */
  function stepK(t) {
    const kI = Math.floor(t + 1e-9);
    return { kI, fr: U.sine(U.clamp((t - kI) / 0.65, 0, 1)) };
  }

  /** 每一刻画面的状态 */
  function state(A) {
    const st = { s: 0, kf: 0, discrete: true, eg: 0, std: 1, dec: 0, bars: 0, norm: 0, lineA: 0.4 };
    if (A.on('push')) {
      st.kf = KP * A.p('push', 0.06, 0.9);
      st.lineA = 0.35 + 0.5 * A.e('push', 0.66, 0.92);
    } else if (A.on('eigen')) {
      st.kf = KP; st.lineA = 0.85;
      st.eg = A.e('eigen', 0.04, 0.2);
      st.dec = A.e('eigen', 0.1, 0.26);
      st.s = A.e('eigen', 0.36, 0.8, U.sine);
      st.std = 1 - 0.8 * st.s;
    } else if (A.on('twonums')) {
      st.s = 1; st.eg = 1; st.std = 0.2; st.lineA = 0.85;
      st.kf = KP * A.p('twonums', 0.12, 0.88);
      st.bars = A.e('twonums', 0.03, 0.12);
    } else if (A.on('hundred')) {
      st.s = 1 - A.e('hundred', 0.62, 0.9, U.sine);
      st.eg = 0.35 + 0.65 * st.s; st.std = 0.2 + 0.8 * (1 - st.s); st.lineA = 0.85;
      st.kf = KP + (100 - KP) * Math.pow(A.p('hundred', 0.04, 0.52), 1.5);
      st.discrete = false;
      st.norm = A.e('hundred', 0, 0.1);
    } else {
      st.s = 0; st.eg = 0.35; st.std = 1; st.lineA = 0.85; st.kf = 100; st.discrete = false; st.norm = 1;
    }
    return st;
  }

  function plane(p, A, st) {
    const c = Theme.c, M = Ms(st.s), Mstd = LA.mul(M, Pi);
    const x0 = x0Of(A), c0 = LA.mv(Pi, x0), ck = ckOf(c0);
    const toS = v => LA.mv(M, v);
    gridAt(p, Mstd, { range: 14, color: c.ink2, alpha: 0.13 * st.std, axes: true });
    if (st.eg > 0.003) gridAt(p, M, { step: 0.5, range: 28, alpha: 0.26 * st.eg, axes: false });
    const m1 = [M[0][0], M[1][0]], m2 = [M[0][1], M[1][1]];
    eigLine(p, m1, { width: 2.6, alpha: st.lineA, len: 80 });
    eigLine(p, m2, { width: 1.4, alpha: st.lineA * 0.65, len: 80, dash: [6, 5] });
    const v = p.v;
    const t1 = Math.min(v.xmax * 0.9 / Math.max(Math.abs(m1[0]), 1e-6), v.ymax * 0.88 / Math.max(Math.abs(m1[1]), 1e-6));
    const t2 = Math.min(v.ymax * 0.68 / Math.max(Math.abs(m2[1]), 1e-6), Math.abs(v.xmin) * 0.9 / Math.max(Math.abs(m2[0]), 1e-6));
    p.tex('v1', '\\ck{\\vec v_1}', m1[0] * t1, m1[1] * t1, { dy: 14, ay: 0, size: 15, alpha: Math.min(1, st.lineA + 0.15) });
    p.tex('v2', '\\ck{\\vec v_2}', m2[0] * t2, m2[1] * t2, { dx: 10, ax: 0, size: 15, alpha: Math.min(1, st.lineA + 0.15) });

    let cur, kShow;
    if (st.discrete) {
      const { kI, fr } = stepK(st.kf);
      const a = ck(Math.min(kI, KP)), b = ck(Math.min(kI + 1, KP));
      cur = st.kf >= KP - 1e-6 ? ck(KP) : [U.lerp(a[0], b[0], fr), U.lerp(a[1], b[1], fr)];
      kShow = Math.min(KP, fr > 0.5 ? kI + 1 : kI);
    } else {
      cur = ck(st.kf); kShow = Math.round(st.kf);
    }
    // 轨迹（只看方向时淡出）
    const n = Math.min(Math.floor(st.kf + 1e-9), KP);
    if (st.norm < 0.999) {
      p.group(1 - st.norm, () => {
        for (let j = 1; j <= n; j++) { const q0 = toS(ck(j - 1)), q1 = toS(ck(j)); p.seg(q0[0], q0[1], q1[0], q1[1], { color: Theme.a('violet', 0.55), width: 1.2, glow: false }); }
        for (let j = 0; j <= n; j++) { const q = toS(ck(j)); p.dot(q[0], q[1], { color: j ? c.violet : c.gold, r: j ? 3.6 : 4.5, alpha: j ? 0.55 + 0.45 * j / KP : 1 }); }
      });
    }
    let curS = toS(cur);
    if (st.norm > 0) {
      // 只看方向：画在半径 RN 的圆上
      p.group(st.norm, () => {
        p.circle(0, 0, RN, { color: Theme.a('ink2', 0.3), width: 1, glow: false });
        for (let j = 0; j <= Math.min(40, Math.floor(st.kf)); j++) {
          const q = toS(ck(j)), L0 = LA.norm(q) || 1;
          p.dot(q[0] / L0 * RN, q[1] / L0 * RN, { color: j ? c.violet : c.gold, r: j ? 3 : 4.2, alpha: j ? 0.5 : 0.9, glow: false });
        }
      });
      const L0 = LA.norm(curS) || 1, k = st.norm;
      curS = [U.lerp(curS[0], curS[0] / L0 * RN, k), U.lerp(curS[1], curS[1] / L0 * RN, k)];
    }
    // 起点拆成两份
    if (st.dec > 0) {
      const a1 = toS([c0[0], 0]), a2 = toS([0, c0[1]]), xx = toS(c0);
      p.group(st.dec, () => {
        p.vec(0, 0, a1[0], a1[1], { color: c.blue, width: 2.4 });
        p.vec(0, 0, a2[0], a2[1], { color: c.blue, width: 2.4 });
        p.seg(a1[0], a1[1], xx[0], xx[1], { color: c.blue, width: 1.2, dash: [4, 4], alpha: 0.85 });
        p.seg(a2[0], a2[1], xx[0], xx[1], { color: c.blue, width: 1.2, dash: [4, 4], alpha: 0.85 });
      });
      p.tex('d1', '\\ck{c_1\\vec v_1}', a1[0], a1[1], { dx: 8, dy: 12, ax: 0, ay: 0, size: 13, alpha: st.dec, bg: true });
      p.tex('d2', '\\ck{c_2\\vec v_2}', a2[0] / 2, a2[1] / 2, { dx: -10, ax: 1, size: 13, alpha: st.dec, bg: true });
    }
    // 两个坐标，各乘各的
    if (st.bars > 0) {
      const h = toS([cur[0], 0]), vv = toS([0, cur[1]]);
      p.group(st.bars, () => {
        p.seg(0, 0, h[0], h[1], { color: c.blue, width: 6, alpha: 0.75 });
        p.seg(0, 0, vv[0], vv[1], { color: c.blue, width: 6, alpha: 0.75 });
        p.seg(curS[0], curS[1], h[0], h[1], { color: Theme.a('violet', 0.7), width: 1, dash: [3, 4] });
        p.seg(curS[0], curS[1], vv[0], vv[1], { color: Theme.a('violet', 0.7), width: 1, dash: [3, 4] });
      });
      const kk = Math.min(KP, kShow);
      p.tex('b1', '\\ck{' + LA.fmt(c0[0], 2) + '\\times1.2^{' + kk + '}}', h[0], h[1], { dy: 14, ay: 0, size: 13, alpha: st.bars, bg: true });
      p.tex('b2', '\\ck{' + LA.fmt(c0[1], 2) + '\\times0.7^{' + kk + '}}', vv[0], vv[1], { dx: -10, ax: 1, size: 13, alpha: st.bars, bg: true });
    }
    // 起点与当前的向量
    const xs = toS(c0);
    if (st.norm < 0.5) {
      p.vec(0, 0, xs[0], xs[1], { color: c.gold, width: kShow ? 1.6 : 2.6, alpha: kShow ? 0.55 : 1 });
      p.tex('x0', '\\cx{\\vec x_0}', xs[0], xs[1], { dx: -8, dy: -8, ax: 1, ay: 1, size: 15, alpha: 1 - st.norm * 2 });
    }
    if (kShow > 0 || st.kf > 0.05) {
      p.vec(0, 0, curS[0], curS[1], { color: c.violet, width: 3 });
      p.tex('xk', '\\cb{\\vec x_{' + kShow + '}}', curS[0], curS[1], { dx: 10, dy: -8, ax: 0, ay: 1, size: 15, bg: true });
    }
    return { cur, curS, c0, kShow, m1 };
  }

  function webBars(p, A) {
    const c = Theme.c;
    const t = KW * A.p('web', 0.16, 0.86), { kI, fr } = stepK(t);
    const a = RUN.xs[Math.min(kI, KW)], b = RUN.xs[Math.min(kI + 1, KW)];
    const x = a.map((v, i) => U.lerp(v, b[i], fr));
    const base = 1.25, sc = 11.5;
    p.seg(0.3, base, 9.7, base, { color: c.axis, width: 1, glow: false });
    WEB.names.forEach((nm, i) => {
      const cx = 1.05 + i * 1.58, w = 1.0;
      p.rect(cx - w / 2, base, w, x[i] * sc, { fill: Theme.a(kI || fr > 0 ? 'violet' : 'gold', 0.3), color: kI || fr > 0 ? c.violet : c.gold, width: 1.5, glow: false });
      const pv = base + RUN.pi[i] * sc;
      p.seg(cx - w / 2 - 0.14, pv, cx + w / 2 + 0.14, pv, { color: c.blue, width: 2.8 });
      p.label(nm, cx, base, { dy: 13, align: 'center', size: 13, color: c.ink2 });
      p.label(LA.fmt(x[i], 3), cx, base + Math.max(x[i], RUN.pi[i]) * sc, { dy: -11, align: 'center', size: 11.5, color: c.ink2, mono: true });
    });
    const k = Math.min(KW, fr > 0.5 ? kI + 1 : kI);
    return { k };
  }

  Book.film('diag', {
    after: 'power', id: 'film', title: '长镜头：乘一百次',
    intro: [
      '这一幕是一段**长镜头**：一个向量被同一个矩阵乘了一次又一次。先在平常的坐标里看它怎样转向，再换到特征基里看——同样的过程，只是两个数各乘各的。最后回到六个网页。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去；暂停时，第一步里带光晕的起点可以用手拖。',
    ],
    outro: [
      '颜色从头到尾不变：{x|金}是起点 $\\vec x_0$，{b|紫}是乘过以后的 $\\vec x_k$，{k|蓝}是特征方向、特征值与最后的排名。',
    ],
    film: {
      title: '乘一百次',
      aspect: 0.72,
      legend: [['gold', '起点 $\\vec x_0$'], ['violet', '$\\vec x_k$'], ['blue', '特征方向 · 排名']],
      plot: { xmin: -2, xmax: 3, ymin: -1, ymax: 2.4, equal: true },
      steps: [
        { id: 'push', dur: 14, title: '一次又一次', tex: '\\cb{\\vec x_{k+1}}=A\\,\\cb{\\vec x_k}',
          say: [[0, '金色的起点 $\\vec x_0$，被同一个矩阵 $A$ 乘一次，再乘一次……'], [0.34, '每乘一次，它都被拉长一点，也被拉向那条粗的蓝线。'], [0.72, '乘了 10 次，几乎贴在蓝线上了——那是 $A$ 的主特征方向 $\\vec v_1$。']] },
        { id: 'eigen', dur: 14, title: '换到特征基', tex: '\\cx{\\vec x_0}=c_1\\ck{\\vec v_1}+c_2\\ck{\\vec v_2},\\qquad\\vec c_0=P^{-1}\\cx{\\vec x_0}',
          say: [[0, '换一组基：就用两条特征方向当坐标轴。'], [0.1, '起点拆成 $c_1\\vec v_1+c_2\\vec v_2$，沿着斜网格走。'], [0.36, '把斜网格拉直：两条特征方向变成横轴和纵轴。'], [0.82, '同样的十个点，在特征坐标里排成一条贴向横轴的曲线。']] },
        { id: 'twonums', dur: 14, title: '两个数，各乘各的', tex: '\\vec c_k=\\Lambda^k\\vec c_0=\\begin{bmatrix}c_1\\,\\ck{1.2}^k\\\\c_2\\,\\ck{0.7}^k\\end{bmatrix}',
          say: [[0, '在特征坐标里重放一遍。'], [0.12, '每乘一次 $A$：横坐标乘 1.2，纵坐标乘 0.7。'], [0.5, '两个数各乘各的，没有交叉项——这就是对角矩阵 $\\Lambda$。'], [0.8, '纵横之比每次乘 $0.7\\div1.2\\approx0.58$。']] },
        { id: 'hundred', dur: 15, title: '第 100 次', tex: '\\frac{c_2\\,\\ck{0.7}^{100}}{c_1\\,\\ck{1.2}^{100}}\\approx' + sciTex((LA.mv(Pi, X0)[1] / LA.mv(Pi, X0)[0]) * Math.pow(L2 / L1, 100), 2),
          say: [[0, '只看方向，接着乘下去。'], [0.22, '第二份与第一份之比每次乘 0.58：到第 30 次，已不到百万分之一。'], [0.48, '到第 100 次，比值约 $10^{-23}$——画面上、计算器上都看不见了。'], [0.62, '换回原来的坐标：$\\vec x_{100}$ 就躺在主特征方向 $\\vec v_1$ 上。']] },
        { id: 'web', dur: 13, title: '回到排名', tex: '\\vec x_{k+1}=G\\,\\vec x_k\\;\\longrightarrow\\;\\ck{\\vec\\pi}',
          say: [[0, '六个网页也一样：从均匀分布出发，一遍遍地乘谷歌矩阵 $G$。'], [0.3, '$G$ 的最大特征值是 1，排名就是它的特征向量（蓝色短线）。'], [0.6, '其余的成分每轮乘约 ' + LA.fmt(RUN.lam2, 2) + '，偏差很快就消失了——这就是幂迭代。']] },
      ],
      camera(p, A) {
        const c0 = LA.mv(Pi, x0Of(A)), R10 = rNeed(c0, KP);
        let V;
        if (A.on('push')) {
          const { kI, fr } = stepK(KP * A.p('push', 0.06, 0.9));
          V = VIEW(U.lerp(rNeed(c0, Math.min(kI, KP)), rNeed(c0, Math.min(kI + 1, KP)), fr));
        } else if (A.on('eigen')) V = VIEW(R10);
        else if (A.on('twonums')) {
          const { kI, fr } = stepK(KP * A.p('twonums', 0.12, 0.88)), ck = ckOf(c0);
          const rt = j => Math.max(2.4, 1.35 * LA.norm(ck(Math.min(j, KP))));
          V = VIEW(U.lerp(R10, U.lerp(rt(kI), rt(kI + 1), fr), A.e('twonums', 0, 0.1)));
        } else if (A.on('hundred')) V = Film.lerpView(VIEW(R10), HV, A.e('hundred', 0, 0.1));
        else if (A.p('web') < 0.07) V = HV;
        else V = { xmin: 0, xmax: 10, ymin: 0, ymax: 7.2 };
        p.camera(V.xmin, V.xmax, V.ymin, V.ymax);
      },
      draw(p, A) {
        const c = Theme.c;
        if (A.on('web')) {
          const q = A.p('web');
          if (q < 0.07) { p.group(1 - q / 0.07, () => plane(p, A, state(A))); return; }
          const al = U.smooth((q - 0.07) / 0.07);
          p.group(al, () => {
            const { k } = webBars(p, A);
            const e = RUN.err[k], r = k ? RUN.err[k] / RUN.err[k - 1] : null;
            Film.hud(p, [['第几轮 k', String(k)], ['最大偏差', sciTxt(e, 3), 'accent'], ['这一轮 ÷ 上一轮', r == null ? '—' : LA.fmt(r, 3)]], { right: true, x: 18, y: 14 });
            p.labelPx('六个网页：柱子是第 k 轮的分数，蓝线是排名', 16, 22, { size: 12.5, color: c.ink2, bg: true });
          });
          return;
        }
        const st = state(A), R = plane(p, A, st);
        // 读数
        const ang = lineAngle(R.curS, R.m1);
        if (A.on('push')) {
          Film.hud(p, [['乘了几次 k', String(R.kShow)], ['与 v₁ 的夹角', LA.fmt(ang, 1) + '°', 'violet']], { x: 16, y: 14 });
          p.texPx('Am', 'A=' + LA.texMat(AM, { color: true, dec: 2 }), p.W - 14, 12, { ax: 1, ay: 0, size: 14, bg: true });
        } else if (A.on('eigen')) {
          Film.hud(p, [['起点的特征坐标', '(' + LA.fmt(R.c0[0], 2) + ', ' + LA.fmt(R.c0[1], 2) + ')', 'blue']], { x: 16, y: 14 });
          const kk = A.e('eigen', 0.78, 0.9);
          if (kk > 0) p.texPx('Lm', '\\Lambda=\\begin{bmatrix}\\ck{1.2}&0\\\\0&\\ck{0.7}\\end{bmatrix}', p.W - 14, 12, { ax: 1, ay: 0, size: 14, alpha: kk, bg: true });
        } else if (A.on('twonums')) {
          const r = R.cur[1] / R.cur[0];
          Film.hud(p, [['乘了几次 k', String(Math.min(KP, R.kShow))], ['横坐标 ×1.2', LA.fmt(R.cur[0], 3), 'blue'], ['纵坐标 ×0.7', LA.fmt(R.cur[1], 3), 'blue'], ['纵 ÷ 横', LA.fmt(r, 4)]], { x: 16, y: 14 });
          p.texPx('Lm', '\\Lambda=\\begin{bmatrix}\\ck{1.2}&0\\\\0&\\ck{0.7}\\end{bmatrix}', p.W - 14, 12, { ax: 1, ay: 0, size: 14, bg: true });
        } else if (A.on('hundred')) {
          const r = R.cur[1] / R.cur[0], big = LA.norm(LA.mv(P, R.cur));
          Film.hud(p, [['乘了几次 k', String(R.kShow)], ['v₂ 那份 ÷ v₁ 那份', sciTxt(r, 2), 'violet'], ['向量的长度', sciTxt(big, 3)]], { x: 16, y: 14 });
          if (st.s < 0.5) p.labelPx('换回平常的坐标', p.W - 14, 22, { align: 'right', size: 12.5, color: c.ink2, bg: true });
          else p.labelPx('只看方向（缩回固定长度）', p.W - 14, 22, { align: 'right', size: 12.5, color: c.ink2, bg: true });
        }
      },
      handles: [
        { param: 'x0', color: 'gold', hidden: A => !A.on('push'),
          get: A => x0Of(A),
          set: (x, y) => { const L0 = Math.hypot(x, y); const s = L0 > 2 ? 2 / L0 : L0 < 0.4 ? 0.4 / (L0 || 1) : 1; return [x * s, y * s]; } },
      ],
    },
  });
})();
