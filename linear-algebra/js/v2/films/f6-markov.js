/* =========================================================
   长镜头 · 卷二第六章 —— 分布流向平衡（约 72 秒，插在 stationary 之后）
   三个状态的天气（示意）：概率像水，一天天沿着箭头流动（第 j 列 = 从状态 j 出发）
   → 水位停在平稳分布：每个水箱流进的 = 流出的
   → 所有分布排成一个三角形：从三个角出发，都走到同一个点 π；P 把三角形压进它自己里面
   → 误差按 λ₂ 的倍数缩小（对数坐标上是直线）；换一条"黏一些"的链，λ₂ 变大，走得更慢
   → 网上乱点的人：六个网页的水位流向平稳分布——这就是排名
   画链、画网络、画柱子的小件来自第六章 c6-markov.js 里的 window.Markov6。
   ========================================================= */
(function () {
  'use strict';
  const M6 = window.Markov6;
  if (!M6) { console.warn('f6-markov: 缺少 Markov6（c6-markov.js 要先加载）'); return; }
  const { tvd, lerpV, drawChain, tank, drawWeb, barsPx } = M6;

  /* 三个状态的示意链：特征值 1、0.5、0.4，平稳分布 (0.3, 0.5, 0.2) */
  const P = [[0.6, 0.2, 0.1], [0.3, 0.7, 0.3], [0.1, 0.1, 0.6]];
  const S = P.map((r, i) => r.map((v, j) => 0.5 * v + (i === j ? 0.5 : 0)));     // "黏一些"的链：(P + I)/2
  const PI = LA.stationary(P);
  const EV = LA.eigvals(P), L2 = EV[1][0];
  const EVS = LA.eigvals(S), L2S = EVS[1][0];
  const NAMES = ['晴', '阴', '雨'];
  const orbit = (M, x0, n) => { const out = [x0.slice()]; for (let k = 0; k < n; k++) out.push(LA.mv(M, out[k])); return out; };
  const E3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const MAIN = orbit(P, E3[0], 40);
  const ORB = E3.map(e => orbit(P, e, 40));
  const ORBS = E3.map(e => orbit(S, e, 60));
  const WEB = LA.WEB, PIW = LA.stationary(WEB.M);
  const WORB = orbit(WEB.M, new Array(WEB.n).fill(1 / WEB.n), 40);
  const fmt3 = v => U.fmt(v, 3, { fixed: true });

  /** 连续的"第几天"：整数部分是天数，小数部分的前 75% 是水在流 */
  function dayState(orb, d) {
    const k = Math.floor(d + 1e-9), f = d - k;
    const fl = U.clamp(f / 0.75, 0, 1);
    const a = orb[Math.min(k, orb.length - 1)], b = orb[Math.min(k + 1, orb.length - 1)];
    return { k, fl, a, show: lerpV(a, b, U.smooth(fl)) };
  }
  function mainDay(A) {
    if (!A.reached('balance')) { const s = A.sec('pour'); return s < 2 ? 0 : Math.min(4, (s - 2) / 3); }
    return 4 + Math.min(10, A.sec('balance') / 1.15);
  }
  /** 三角形（所有分布）：x = x₁·V₁ + x₂·V₂ + x₃·V₃ */
  const tri = (V, x) => [x[0] * V[0][0] + x[1] * V[1][0] + x[2] * V[2][0], x[0] * V[0][1] + x[1] * V[1][1] + x[2] * V[2][1]];

  Book.film('markov', {
    after: 'stationary', id: 'film', title: '长镜头：分布流向平衡',
    intro: [
      '这一幕是一段**长镜头**：把"分布一步步变"连续地看一遍。',
      '三个状态的天气（概率是示意的）。概率像水：水箱的水位是此刻的概率，每过一天，水沿着箭头按转移概率流过去。蓝色虚线是平稳分布。',
      '它会自己播放。随时可以点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '颜色从头到尾不变：{x|金色}是此刻的分布 $\\vec x_k$，{k|蓝色}是平稳分布 $\\vec\\pi$ 与特征值，{b|紫色}是 $P$ 把所有分布压进去的那块三角形，{j|朱色}是误差。',
      '**变化中的不变**：水一直在流，平稳分布的水位却纹丝不动——每个水箱流进的正好等于流出的。$P\\vec\\pi=\\vec\\pi$。',
    ],
    film: {
      title: '分布流向平衡',
      aspect: 0.7,
      legend: [['gold', '分布 $\\vec x_k$'], ['blue', '平稳分布 $\\vec\\pi$'], ['violet', '$P$ 的像'], ['accent', '误差']],
      plot: { xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false },
      steps: [
        { id: 'pour', dur: 14, title: '概率像水', tex: '\\cb{\\vec x_{k+1}}=P\\,\\cx{\\vec x_k},\\qquad P=\\begin{bmatrix}0.6&0.2&0.1\\\\0.3&0.7&0.3\\\\0.1&0.1&0.6\\end{bmatrix}',
          say: [[0, '今天一定是晴天：所有的"水"都在晴的水箱里。'], [0.15, '过一天：水沿着箭头流走——第一列说，晴的水 60% 留下、30% 流到阴、10% 流到雨。'], [0.45, '箭头越粗，流过去的水越多。每一步就是乘一次 $P$。'], [0.75, '总水量始终是 1：每一列加起来是 1，水不会多也不会少。']] },
        { id: 'balance', dur: 14, title: '流进 = 流出', tex: 'P\\ck{\\vec\\pi}=\\ck{\\vec\\pi},\\qquad \\ck{\\vec\\pi}=(0.3,\\,0.5,\\,0.2)',
          say: [[0, '天数快进。水位朝蓝线靠拢……'], [0.45, '……停在蓝线上：$(0.3,0.5,0.2)$。水还在流，水位却不再变。'], [0.75, '因为每个水箱流进的正好等于流出的。比如晴：流出 $0.3\\times0.4=0.12$，流进 $0.5\\times0.2+0.2\\times0.1=0.12$。']] },
        { id: 'starts', dur: 15, title: '起点不同，终点一样', tex: '\\cx{\\vec x}=x_1\\,\\text{晴}+x_2\\,\\text{阴}+x_3\\,\\text{雨},\\quad x_1+x_2+x_3=1',
          say: [[0, '所有可能的分布排成一个三角形：三个角是"一定晴""一定阴""一定雨"。'], [0.22, '$P$ 把整个三角形压进紫色的小三角形里——它的三个角就是 $P$ 的三列。再乘一次，压得更小。'], [0.45, '从三个角分别出发，一天天走……'], [0.75, '……三条路都走到同一个蓝点 $\\vec\\pi$。平稳分布只由 $P$ 决定，与起点无关。']] },
        { id: 'error', dur: 16, title: '误差按 $\\lambda_2$ 缩小', tex: '\\ct{\\|\\vec x_k-\\vec\\pi\\|}\\approx c\\,\\ck{\\lambda_2}^{\\,k},\\qquad \\ck{\\lambda_2}=0.5\\ \\to\\ 0.75',
          say: [[0, '量一量离 $\\vec\\pi$ 还差多少。纵轴是对数刻度：每格是十倍。'], [0.18, '三条误差线都是直线，而且互相平行：每走一步，误差乘 $\\lambda_2=0.5$。'], [0.5, '换一条"黏一些"的链：每天有一半的机会原地不动，$(P+I)/2$。平稳分布不变……'], [0.72, '……可 $\\lambda_2$ 变成 0.75，误差线变缓，要走两倍多的步数。']] },
        { id: 'web', dur: 13, title: '网上乱点的人', tex: 'M\\ck{\\vec\\pi}=\\ck{\\vec\\pi}\\quad\\Rightarrow\\quad\\text{排名}',
          say: [[0, '同样的事发生在网上。很多人在六个网页上乱点，起初每页一样多。'], [0.3, '每一步，各页的人沿着链接平分出去：乘一次 $M$。'], [0.65, '水位停在平稳分布上：首页最高，然后是百科、商店……这就是**排名**。']] },
      ],
      draw(p, A) {
        const c = Theme.c, Wd = p.W, H = p.H, small = Wd < 520;
        const webA = A.e('web', 0, 0.15);
        const diagA = (1 - A.e('starts', 0, 0.14)) * (1 - webA);

        /* ---------- 一、二：三个水箱 ---------- */
        if (diagA > 0.01) p.group(diagA, () => {
          const d = mainDay(A), st = dayState(MAIN, d);
          const r = Math.min(small ? 32 : 44, H * 0.105);
          const nodes = [
            { x: Wd * 0.5, y: H * 0.28, r, name: NAMES[0], loop: -Math.PI / 2 },
            { x: Wd * 0.26, y: H * 0.71, r, name: NAMES[1], loop: Math.PI * 0.82 },
            { x: Wd * 0.74, y: H * 0.71, r, name: NAMES[2], loop: Math.PI * 0.18 },
          ];
          const piA = A.reached('balance') ? A.e('balance', 0, 0.12) : 0;
          drawChain(p, nodes, P, { x: st.a, flow: st.fl > 0 && st.fl < 1 ? st.fl : null, widthBy: true, labels: true, bend: 15, names: false, values: false, labelSize: small ? 10.5 : 12 });
          nodes.forEach((N, i) => {
            tank(p, N.x, N.y, N.r, st.show[i], { ring: c.ink2, ringW: 1.8, pi: piA > 0.5 ? PI[i] : null });
            p.labelPx(N.name, N.x, N.y - N.r * 0.48, { align: 'center', size: small ? 13 : 15, serif: true, weight: '700', color: c.ink });
            p.labelPx(fmt3(st.show[i]), N.x, N.y + N.r * 0.12, { align: 'center', size: small ? 11 : 13, mono: true, color: c.ink, bg: true });
          });
          Film.hud(p, [['第几天', String(st.k + (st.fl > 0 && st.fl < 1 ? 1 : 0)), 'gold'], ['离平稳分布', U.fmt(tvd(st.show, PI), 4, { fixed: true }), 'accent']], { x: 14, y: 12, size: small ? 13 : 15 });
          /* 平稳时：流进 = 流出 */
          const bal = A.reached('balance') ? A.e('balance', 0.72, 0.86) : 0;
          if (bal > 0) nodes.forEach((N, i) => {
            const out = PI[i] * (1 - P[i][i]);
            let inn = 0; for (let j = 0; j < 3; j++) if (j !== i) inn += PI[j] * P[i][j];
            p.labelPx('流出 ' + U.fmt(out, 2, { fixed: true }) + ' = 流进 ' + U.fmt(inn, 2, { fixed: true }), N.x, N.y + N.r + 14, { align: 'center', size: small ? 10 : 11.5, color: c.blue, bg: true, alpha: bal });
          });
        });

        /* ---------- 三、四：三角形 ---------- */
        const triA = (A.reached('starts') ? A.e('starts', 0.06, 0.2) : 0) * (1 - webA);
        const errOn = A.reached('error') ? A.e('error', 0, 0.15) : 0;
        if (triA > 0.01) p.group(triA, () => {
          const cx = U.lerp(Wd * 0.5, Wd * 0.28, errOn), cy = H * U.lerp(0.52, 0.55, errOn);
          const R = Math.min(H * U.lerp(0.4, 0.34, errOn), Wd * U.lerp(0.36, 0.21, errOn));
          const V = [[cx, cy - R], [cx - R * 0.866, cy + R * 0.5], [cx + R * 0.866, cy + R * 0.5]];
          p.px(g => { g.beginPath(); V.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = Theme.a('ink2', 0.06); g.fill(); g.strokeStyle = c.ink2; g.lineWidth = 1.5; g.stroke(); });
          V.forEach((q, i) => p.labelPx('一定' + NAMES[i], q[0], q[1] + (i ? 15 : -13), { align: 'center', size: small ? 10.5 : 12, color: c.ink2 }));
          /* P、P² 把三角形压进去 */
          const slowMix = A.reached('error') ? A.e('error', 0.5, 0.62) : 0;
          const Mx = slowMix > 0.5 ? S : P;
          const imA = A.reached('error') ? 1 : A.e('starts', 0.22, 0.34);
          if (imA > 0) {
            let Mk = LA.eye(3);
            for (let pw = 1; pw <= 3; pw++) {
              Mk = LA.mul(Mx, Mk);
              const cols = [0, 1, 2].map(j => tri(V, Mk.map(r => r[j])));
              p.px(g => { g.globalAlpha = imA * p.ga * [0.9, 0.55, 0.3][pw - 1]; g.beginPath(); cols.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = Theme.a('violet', 0.16); g.fill(); g.strokeStyle = c.violet; g.lineWidth = 1.3; g.stroke(); });
            }
          }
          /* 从三个角出发的轨迹 */
          const runA = A.reached('error') ? 1 : A.e('starts', 0.42, 0.5);
          if (runA > 0) {
            // 第三步：用 P 一天天走（6.5 秒后开始，每 0.6 秒一天）；第四步后半：换成黏一些的链，从头再走（每 0.25 秒一天）
            const slow = slowMix > 0.5;
            const orbs = slow ? ORBS : ORB;
            const dEff = slow ? U.clamp((A.sec('error') - 9.5) * 4, 0, 24)
              : A.reached('error') ? 12 : U.clamp((A.sec('starts') - 6.5) / 0.6, 0, 12);
            orbs.forEach(orb => {
              const st = dayState(orb, dEff);
              const pts = orb.slice(0, st.k + 1).map(x => tri(V, x));
              pts.push(tri(V, st.show));
              p.px(g => { g.globalAlpha = runA * p.ga; g.strokeStyle = c.gold; g.lineWidth = 1.5; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); });
              pts.slice(0, -1).forEach(q => p.dot(p.ix(q[0]), p.iy(q[1]), { color: c.gold, r: 2.6, ring: 0, glow: false, alpha: runA }));
              const last = pts[pts.length - 1];
              p.dot(p.ix(last[0]), p.iy(last[1]), { color: c.gold, r: 4.5, alpha: runA });
            });
          }
          const pp = tri(V, PI);
          p.dot(p.ix(pp[0]), p.iy(pp[1]), { color: c.blue, r: 6 });
          p.labelPx('π', pp[0] + 10, pp[1] - 12, { size: 16, math: true, color: c.blue, bg: true });
        });

        /* ---------- 四：误差的对数图 ---------- */
        const errA = (A.reached('error') ? A.e('error', 0.1, 0.24) : 0) * (1 - webA);
        if (errA > 0.01) p.group(errA, () => {
          const L0 = Wd * 0.57, R0 = Wd - 14, T0 = H * 0.14, B0 = H * 0.84, KM = 14, YM = -5;
          const X = k => L0 + k / KM * (R0 - L0), Y = v => T0 + (Math.max(YM, Math.log10(Math.max(1e-9, v)))) / YM * (B0 - T0);
          p.px(g => { g.strokeStyle = Theme.a('ink2', 0.55); g.lineWidth = 1; g.beginPath(); g.moveTo(L0, T0 - 6); g.lineTo(L0, B0); g.lineTo(R0, B0); g.stroke(); });
          for (let e = 0; e >= YM; e--) {
            p.px(g => { g.strokeStyle = Theme.a('ink2', 0.12); g.beginPath(); g.moveTo(L0, Y(Math.pow(10, e))); g.lineTo(R0, Y(Math.pow(10, e))); g.stroke(); });
            p.labelPx(e === 0 ? '1' : '10' + '⁻' + '¹²³⁴⁵'[-e - 1], L0 - 5, Y(Math.pow(10, e)), { align: 'right', size: 10, num: true, color: c.muted });
          }
          for (let k = 0; k <= KM; k += 2) p.labelPx(String(k), X(k), B0 + 11, { align: 'center', size: 10, num: true, color: c.muted });
          p.labelPx('步数', R0, B0 - 9, { align: 'right', size: 10, color: c.muted });
          p.labelPx('离 π 还差（对数刻度）', L0 + 4, T0 - 14, { size: small ? 10 : 11, color: c.muted });
          const kNow = A.e('error', 0.12, 0.45) * KM;
          const line = (orbs, upto, col, dash, al) => orbs.forEach(orb => p.px(g => {
            g.globalAlpha = al * p.ga; g.strokeStyle = col; g.lineWidth = 1.8; if (dash) g.setLineDash(dash);
            g.beginPath();
            for (let k = 0; k <= upto; k++) { const xx = X(k), yy = Y(tvd(orb[k], PI)); if (k) g.lineTo(xx, yy); else g.moveTo(xx, yy); }
            g.stroke(); g.setLineDash([]);
          }));
          line(ORB, Math.floor(kNow), c.accent, null, 1);
          const refA = A.e('error', 0.2, 0.32);
          if (refA > 0) {
            p.px(g => { g.globalAlpha = refA * p.ga; g.strokeStyle = c.blue; g.lineWidth = 1.4; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(X(0), Y(1)); g.lineTo(X(KM), Y(Math.pow(L2, KM))); g.stroke(); g.setLineDash([]); });
            p.labelPx('每步 ×' + U.fmt(L2, 2), X(4.2), Y(Math.pow(L2, 4.2)) - 12, { size: 11.5, color: c.blue, bg: true, alpha: refA });
          }
          const sA = A.e('error', 0.55, 0.68);
          if (sA > 0) {
            const kS = Math.min(KM, A.e('error', 0.6, 0.95) * KM);
            line(ORBS, Math.floor(kS), c.accent, [4, 3], sA * 0.85);
            p.px(g => { g.globalAlpha = sA * p.ga; g.strokeStyle = c.blue; g.lineWidth = 1.2; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(X(0), Y(1)); g.lineTo(X(KM), Y(Math.pow(L2S, KM))); g.stroke(); g.setLineDash([]); });
            p.labelPx('黏一些的链：每步 ×' + U.fmt(L2S, 2), X(7), Y(Math.pow(L2S, 7)) - 14, { size: 11.5, color: c.blue, bg: true, alpha: sA });
          }
          const kk = Math.max(1, Math.min(KM, Math.floor(kNow)));
          const ratio = tvd(ORB[1][kk], PI) / tvd(ORB[1][kk - 1], PI);
          if (small) Film.hud(p, [['相邻两步误差之比', U.fmt(ratio, 3, { fixed: true }), 'blue']], { x: 12, y: H - 36, size: 13, alpha: errA });
          else Film.hud(p, [['相邻两步误差之比', U.fmt(ratio, 3, { fixed: true }), 'blue'], ['第二大特征值 λ₂', (sA > 0.5 ? U.fmt(L2S, 2) : U.fmt(L2, 2)), 'blue']], { x: 14, y: 12, size: 15, alpha: errA });
        });

        /* ---------- 五：网上乱点的人 ---------- */
        if (webA > 0.01) p.group(webA, () => {
          const d = Math.min(25, Math.max(0, (A.sec('web') - 1.6) / 0.38));
          const st = dayState(WORB, d);
          const pad = small ? 18 : 30;
          const gw = small ? Wd - 2 * pad : Wd * 0.52;
          drawWeb(p, { x: pad + 14, y: 40, w: gw - 28, h: small ? H * 0.4 : H * 0.66 }, { size: () => (small ? 19 : 28), fill: i => U.clamp(st.show[i] / 0.5, 0, 1), pi: PIW.map(v => v / 0.5), nameSize: small ? 10.5 : 12, nameBelow: true });
          const bx = small ? pad : Wd * 0.6, by = small ? H * 0.62 : H * 0.18, bw = small ? Wd - 2 * pad : Wd * 0.36, bh = small ? H * 0.26 : H * 0.6;
          barsPx(p, { x: bx, y: by, w: bw, h: bh }, st.show, { pi: PIW, labels: WEB.names, vmax: 0.45, labelSize: small ? 10 : 11.5 });
          Film.hud(p, [['乘了几次 M', String(st.k), 'gold'], ['离平稳分布', U.fmt(tvd(st.show, PIW), 4, { fixed: true }), 'accent']], { x: 14, y: 12, size: small ? 13 : 15, row: true, gap: small ? 110 : 140 });
          const endA = A.e('web', 0.68, 0.8);
          if (endA > 0) {
            const ord = PIW.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([v, i]) => WEB.names[i] + ' ' + U.fmt(v, 2, { fixed: true })).join(' · ');
            p.labelPx('排名：' + ord + ' …', Wd / 2, H - 14, { align: 'center', size: small ? 11.5 : 13.5, color: c.blue, bg: true, alpha: endA, weight: '600' });
          }
        });
      },
    },
  });
})();
