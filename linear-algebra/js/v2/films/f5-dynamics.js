/* =========================================================
   长镜头 · 卷二第五章 —— 一年又一年
   相平面上撒下 24 个起点，同一个矩阵（狐兔模型，p = 0.05）一年年地乘：整团点被拉向主特征方向
   → 倒带，只看蓝线上的四个起点：不转弯，只按 λ₁、λ₂ 伸缩
   → 再倒带，每年缩回圆上只看方向：方向挤向 ±v₁（λ₂/λ₁ ≈ 0.5）
   → 调大捕食率 p：λ₁ 降到 1（直线上的点不动），再小于 1（全部缩向原点）
   → 继续调：两条特征方向合并、消失，特征值变成复数，轨迹卷成螺旋
   画面是时间的纯函数；小工具来自第五章（Book.byId('dynamics').kit）。
   ========================================================= */
(function () {
  'use strict';
  const ch = Book.byId('dynamics');
  const K = ch && ch.kit;
  if (!K) { console.warn('f5-dynamics：找不到第五章的小工具'); return; }
  const { foxA, eigInfo, orbit, eigLines } = K;
  const PI = Math.PI;
  const f3 = v => LA.fmt(v, 3);
  const E0 = eigInfo(foxA(0.05));
  /** 24 个一般的起点（单位圆上），外加正好落在两条特征方向上的 4 个 */
  const SEEDS = [];
  for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * 2 * PI; SEEDS.push([Math.cos(a), Math.sin(a)]); }
  const EIGS = [E0.v1, [-E0.v1[0], -E0.v1[1]], E0.v2, [-E0.v2[0], -E0.v2[1]]];
  const X0 = [1.5, 0.35];
  const norm = v => Math.hypot(v[0], v[1]);

  /** 第 y 年（可以是小数）的位置与走过的路；年与年之间平滑过渡 */
  function posAt(M, s, y) {
    y = Math.max(0, y);
    const k = Math.floor(y), f = U.smooth(y - k), pts = orbit(M, s, k + 1);
    const a = pts[k], b = pts[k + 1];
    return { pos: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], trail: pts.slice(0, k + 1) };
  }
  /** 每一刻的参数：捕食率 p、整体缩放 sg */
  function params(A) {
    if (A.reached('spiral')) {
      const u = A.p('spiral');
      if (u < 0.28) return { p: U.lerp(0.17, 0.225, U.smooth(u / 0.28)), sg: 1 };
      const k = U.smooth((u - 0.28) / 0.14);
      return { p: U.lerp(0.225, 0.45, k), sg: U.lerp(1, 1.15, k) };
    }
    if (A.reached('fate')) {
      const u = A.p('fate');
      if (u < 0.4) return { p: U.lerp(0.05, 0.125, U.smooth((u - 0.08) / 0.32)), sg: 1 };
      if (u < 0.6) return { p: 0.125, sg: 1 };
      return { p: U.lerp(0.125, 0.17, U.smooth((u - 0.6) / 0.3)), sg: 1 };
    }
    return { p: 0.05, sg: 1 };
  }

  let memoKey = null, memo = null;
  function state(A) {
    const xo = A.param('x0', X0);
    const key = A.T + '|' + xo[0] + ',' + xo[1];
    if (key === memoKey) return memo;
    const par = params(A), M = foxA(par.p, par.sg), E = eigInfo(M);
    const S = { par, M, E, items: [], eigA: 1, hh: 2, hud: [], stage: '', ring: 0 };
    const add = (it) => { S.items.push(it); return it; };
    let maxAbs = 1;
    const track = v => { maxAbs = Math.max(maxAbs, Math.abs(v[0]), Math.abs(v[1])); };

    if (A.on('seed') || A.T < 1e-9) {
      const t = A.sec('seed'), ap = U.smooth(t / 1.2), y = U.clamp((t - 3) / 1.0, 0, 10);
      S.eigA = U.smooth((t - 1.5) / 1.5);
      [...SEEDS, ...EIGS].forEach(s => { const q = posAt(M, s, y); add({ pos: q.pos, trail: q.trail, col: 'gold', alpha: ap, r: 3.6 }); track(q.pos); });
      S.hud = [['第几年', String(Math.floor(y))], ['捕食率 p', '0.05'], ['λ₁ · λ₂', f3(E.l1) + ' · ' + f3(E.l2), 'blue']];
      S.stage = y > 0 ? '一年又一年：x ← A x' : '24 个起点';
      S.hh = Math.max(2, 1.15 * maxAbs);
    } else if (A.on('lines')) {
      const t = A.sec('lines');
      const back = U.clamp(1 - t / 1.2, 0, 1), yb = 10 * U.smooth(back);
      const y = U.clamp((t - 2) / 1.05, 0, 9.5);
      const dim = 1 - 0.8 * U.smooth((t - 1.2) / 0.8);
      SEEDS.forEach(s => { const q = posAt(M, s, yb); add({ pos: q.pos, trail: q.trail, col: 'gold', alpha: dim, r: 3.2 }); track(q.pos); });
      EIGS.forEach(s => { const q = posAt(M, s, t < 1.2 ? yb : y); add({ pos: q.pos, trail: q.trail, col: t < 1.2 ? 'gold' : 'blue', alpha: 1, r: 5 }); track(q.pos); });
      const k = Math.floor(y);
      S.hud = [['第几年', String(t < 1.2 ? Math.floor(yb) : k)], ['沿 v₁：每年 ×', f3(E.l1), 'blue'], ['沿 v₂：每年 ×', f3(E.l2), 'blue']];
      S.stage = t < 1.2 ? '倒带' : '蓝线上的点：只伸缩，不转弯';
      S.hh = Math.max(2, 1.15 * maxAbs);
    } else if (A.on('turn')) {
      const t = A.sec('turn');
      const yb = 9.5 * U.smooth(U.clamp(1 - t / 1.0, 0, 1));
      const rad = U.lerp(1, 1.5, U.smooth(t - 1));
      const y = U.clamp((t - 2) / 1.4, 0, 8);
      S.ring = U.smooth(t - 1);
      let worst = 0;
      SEEDS.forEach(s => {
        if (t < 1) { const q = posAt(M, s, 0); add({ pos: q.pos, col: 'gold', alpha: 0.2 + 0.8 * U.smooth(t), r: 3.2 }); return; }
        const q = posAt(M, s, y), L = norm(q.pos) || 1, d = [q.pos[0] / L, q.pos[1] / L];
        add({ pos: [d[0] * rad, d[1] * rad], col: 'gold', alpha: 1, r: 3.6, spoke: true });
        const dev = Math.acos(Math.min(1, Math.abs(d[0] * E.v1[0] + d[1] * E.v1[1]))) * 180 / PI;
        worst = Math.max(worst, dev);
      });
      EIGS.forEach(s => {
        if (t < 1) { const q = posAt(M, s, yb); add({ pos: q.pos, trail: q.trail, col: 'blue', alpha: 1, r: 5 }); track(q.pos); return; }
        add({ pos: [s[0] * rad, s[1] * rad], col: 'blue', alpha: 1, r: 5, spoke: true });
      });
      S.hud = [['第几年', t < 2 ? '0' : String(Math.floor(y))], ['离 ±v₁ 最远的方向', t < 1 ? '—' : LA.fmt(worst, 1) + '°', 'gold']];
      S.stage = t < 1 ? '倒带' : '每年缩回圆上：只看方向';
      S.hh = Math.max(2, 1.15 * maxAbs);
    } else if (A.on('fate')) {
      const t = A.sec('fate'), fin = U.smooth((t - 0.3) / 0.9), ringOut = 1 - U.smooth(t / 0.8);
      S.ring = ringOut;
      if (ringOut > 0.002) {        // 上一步留在圆上的方向点，淡出
        const M0 = foxA(0.05);
        [...SEEDS, ...EIGS].forEach((s, i) => {
          const q = posAt(M0, s, 8).pos, L = norm(q) || 1;
          add({ pos: [q[0] / L * 1.5, q[1] / L * 1.5], col: i < SEEDS.length ? 'gold' : 'blue', alpha: ringOut, r: i < SEEDS.length ? 3.6 : 5, spoke: true });
        });
      }
      let mT = 1;
      SEEDS.forEach(s => {
        const pts = orbit(M, s, 12);
        pts.forEach(v => { mT = Math.max(mT, Math.abs(v[0]), Math.abs(v[1])); });
        add({ pos: pts[12], trail: pts.slice(0, 12), col: 'gold', alpha: fin, r: 3.4, thin: true });
      });
      S.eigA = 1;
      const l1 = E.l1;
      S.hud = [['捕食率 p', f3(par.p)], ['λ₁', f3(l1), 'blue'], ['12 年后', Math.abs(l1 - 1) < 0.002 ? '不动' : l1 > 1 ? '越来越多' : '越来越少']];
      S.stage = Math.abs(l1 - 1) < 0.002 ? 'λ₁ = 1：直线上的点不动' : l1 > 1 ? 'λ₁ > 1：增长' : 'λ₁ < 1：灭绝';
      S.hh = U.lerp(2, Math.max(2, 1.12 * mT), U.smooth(t / 1.5));
    } else {
      const u = A.p('spiral'), t = A.sec('spiral');
      const trailA = 1 - U.smooth((u - 0.4) / 0.06);
      if (trailA > 0.002) {
        SEEDS.forEach(s => {
          const pts = orbit(M, s, 12);
          add({ pos: pts[12], trail: pts.slice(0, 12), col: 'gold', alpha: trailA, r: 3.2, thin: true });
          if (trailA > 0.5) pts.forEach(track);
        });
      }
      const y = U.clamp((t - 0.44 * A.step.dur) / 0.28, 0, 30);
      const spA = U.smooth((u - 0.42) / 0.05);
      if (spA > 0.002) {
        SEEDS.forEach((s, i) => {
          if (i % 3) return;
          const q = posAt(M, s, y);
          add({ pos: q.pos, trail: q.trail, col: 'gold', alpha: spA * 0.55, r: 3, spiral: true });
          track(q.pos);
        });
        const q = posAt(M, xo, y);
        add({ pos: q.pos, trail: q.trail, col: 'gold', alpha: spA, r: 5.5, spiral: true, main: true });
        track(q.pos);
      }
      if (E.real) {
        S.hud = [['捕食率 p', f3(par.p)], ['λ₁ · λ₂', f3(E.l1) + ' · ' + f3(E.l2), 'blue']];
        S.stage = Math.abs(E.l1 - E.l2) < 0.02 ? '两条特征方向合成一条' : '两条特征方向靠拢';
      } else {
        const deg = E.th * 180 / PI;
        S.hud = [['λ', LA.fmt(E.re, 3) + ' ± ' + LA.fmt(E.im, 3) + 'i', 'blue'], ['r · θ', LA.fmt(E.r, 3) + ' · ' + LA.fmt(deg, 1) + '°', 'blue'], ['转一圈', '约 ' + LA.fmt(360 / deg, 1) + ' 年']];
        S.stage = y > 0 ? '复特征值：每年转 θ、乘 r' : '特征值变成一对复数';
      }
      S.hh = Math.max(2, 1.15 * maxAbs);
    }
    memoKey = key; memo = S;
    return S;
  }

  Book.film('dynamics', {
    after: 'foxrabbit', id: 'film', title: '长镜头：一年又一年',
    intro: [
      '这一幕是一段**长镜头**：同一个矩阵一年年地乘在许多起点上。先看整团点怎样被拉向主特征方向，再调系数，看增长、灭绝与转圈怎样一个接一个出现。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去；最后一步暂停时，金色的起点可以用手拖。',
    ],
    outro: [
      '颜色从头到尾不变：{x|金}是一年年的种群 $\\vec x_k$，{k|蓝}是特征方向与特征值——乘了以后方向不变的东西。',
    ],
    film: {
      title: '一年又一年',
      aspect: 0.64,
      legend: [['gold', '$\\vec x_k$'], ['blue', '特征方向 · λ']],
      plot: { xmin: -3, xmax: 3, ymin: -2, ymax: 2, equal: true },
      steps: [
        { id: 'seed', dur: 13, title: '许多起点，同一个矩阵', tex: '\\cb{\\vec x_{k+1}}=A\\,\\cx{\\vec x_k},\\qquad A=\\begin{bmatrix}1.1&-0.05\\\\0.4&0.5\\end{bmatrix}',
          say: [[0, '相平面上撒下 24 个起点：每个点是一种"兔子多少、狐狸多少"的组合。为了看清几何，负数也画上。'], [0.13, '两条蓝线是矩阵 A 的特征方向（狐兔模型，p = 0.05）。'], [0.25, '一年又一年：每个点都被同一个矩阵乘一次。整团点被拉长，越来越贴近一条蓝线。']] },
        { id: 'lines', dur: 12, title: '蓝线上的点不转弯', tex: 'A\\ck{\\vec v_1}=1.065\\,\\ck{\\vec v_1},\\qquad A\\ck{\\vec v_2}=0.535\\,\\ck{\\vec v_2}',
          say: [[0, '倒回第 0 年。这次只看正好落在蓝线上的四个起点。'], [0.17, '它们不转弯：沿 v₁ 的每年乘 λ₁ ≈ 1.065，往外走；沿 v₂ 的每年乘 λ₂ ≈ 0.535，缩向原点。'], [0.62, '在特征方向上，矩阵只是伸缩：A v = λ v。']] },
        { id: 'turn', dur: 14, title: '方向挤向 v₁', tex: '\\cx{\\vec x_k}=\\lambda_1^k\\Big(c_1\\ck{\\vec v_1}+c_2\\big(\\tfrac{\\lambda_2}{\\lambda_1}\\big)^k\\ck{\\vec v_2}\\Big)',
          say: [[0, '再倒回去。这次每年把每个点缩回圆上，只看方向。'], [0.15, '方向一年年挤向 ±v₁：λ₂ 那一份比起 λ₁ 那一份，每年乘 0.535 ÷ 1.065 ≈ 0.5。'], [0.68, '只有正好在 v₂ 上的两个点不动——它们没有 v₁ 的成分。其余的，不论从哪里出发，最后都朝同一个方向。']] },
        { id: 'fate', dur: 12, title: '调大捕食率：λ₁ 越过 1', tex: '\\ck{\\lambda_1}>1\\ \\text{增长}\\qquad\\ck{\\lambda_1}=1\\ \\text{不动}\\qquad\\ck{\\lambda_1}<1\\ \\text{灭绝}',
          say: [[0, '每条细线是一个起点走过的 12 年。现在把捕食率 p 慢慢调大……'], [0.4, 'λ₁ 降到 1：v₁ 那条直线上的点一动不动——狐狸和兔子稳定共存。'], [0.62, 'λ₁ 小于 1：所有轨迹都缩向原点——种群灭绝。']] },
        { id: 'spiral', dur: 16, title: '复特征值：卷成螺旋', tex: '\\ck{\\lambda}=r(\\cos\\theta\\pm i\\sin\\theta):\\ \\text{每年转 }\\theta\\text{，乘 }r',
          say: [[0, '继续调系数：两条蓝线越靠越近……'], [0.28, '……合成一条，然后消失：特征值变成了一对复数。'], [0.44, '没有不转的方向了。每个点每年转 θ ≈ 21°、乘 r ≈ 0.98，卷成一圈圈螺旋。'], [0.78, '大约 17 年转一圈：周期就是这样来的。']] },
      ],
      camera(p, A) {
        const S = state(A), hh = S.hh, hw = hh * p.W / Math.max(1, p.H);
        p.camera(-hw, hw, -hh, hh);
      },
      draw(p, A) {
        const c = Theme.c, S = state(A);
        // 坐标轴
        p.seg(p.v.xmin, 0, p.v.xmax, 0, { color: c.axis, width: 1, glow: false });
        p.seg(0, p.v.ymin, 0, p.v.ymax, { color: c.axis, width: 1, glow: false });
        p.label('R（兔）', p.v.xmax, 0, { dx: -8, dy: 12, align: 'right', size: 11.5, color: c.muted });
        p.label('F（狐）', 0, p.v.ymax, { dx: 8, dy: 12, size: 11.5, color: c.muted });
        if (S.ring > 0.002) p.circle(0, 0, 1.5, { color: Theme.a('ink2', 0.5), width: 1, dash: [3, 4], alpha: S.ring, glow: false });
        if (S.E.real) eigLines(p, S.E, { alpha: S.eigA, key: 'fv' });
        S.items.forEach(it => {
          const col = c[it.col] || it.col;
          if (it.alpha <= 0.002) return;
          if (it.trail && it.trail.length) {
            p.path([...it.trail, it.pos], { color: Theme.a(it.col, it.thin ? 0.32 : it.main ? 0.7 : 0.45), width: it.main ? 1.8 : 1.1, alpha: it.alpha, glow: false });
          }
          if (it.spoke) p.seg(0, 0, it.pos[0], it.pos[1], { color: Theme.a(it.col, 0.25), width: 1, alpha: it.alpha, glow: false });
          p.dot(it.pos[0], it.pos[1], { color: col, r: it.r, alpha: it.alpha, glow: it.main || it.col === 'blue', ring: it.main ? 2 : 0 });
        });
        Film.hud(p, S.hud, { x: 16, y: 14 });
        if (S.stage) p.labelPx(S.stage, p.W - 14, 22, { align: 'right', size: 13, color: c.ink2, bg: true });
      },
      handles: [
        { param: 'x0', color: 'gold', hidden: A => !(A.reached('spiral') && A.p('spiral') > 0.45),
          get: A => A.param('x0', X0),
          set: (x, y) => { let v = [U.clamp(x, -2.2, 2.2), U.clamp(y, -1.6, 1.6)]; if (Math.hypot(v[0], v[1]) < 0.2) v = [0.2, 0]; return v; } },
      ],
    },
  });
})();
