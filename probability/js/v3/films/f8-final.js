/* =========================================================
   长镜头 · 卷三第八章 —— 一千场决赛（插在 matrix 之后，约 70 秒）
   两队进球是两条泊松过程（λ阿、λ法 由 PR3.strength 实时算出；固定种子 2022 的一次模拟）：
   → 一场：沿 120 分钟的时间轴，进球一个个出现，右边的比分矩阵里一个点跳格
   → 一千场同时踢到 90 分钟：一千个点在比分矩阵里散开；蓝色数字是理论预期 1000 × P(i:j)
   → 90 分钟：分出胜负的比赛结束（变暗），平局的留在紫色对角线上
   → 加时 30 分钟：只有平局的继续；3:3 那一格偶尔亮起，约每百场一次
   → 最后换上真实的那一场：23′、36′、80′、81′、108′、118′，3:3，点球 4:2
   画面是时间的纯函数。
   ========================================================= */
(function () {
  'use strict';
  if (!window.PR3 || !window.PR) return;
  const N = 1000, SEED = 2022, NR = 28;
  const [LA, LF] = PR3.strength('Argentina', 'France');
  const M90 = PR3.scoreMatrix(LA, LF, 12);
  let P33E = 0; for (let k = 0; k <= 3; k++) P33E += M90[k][k] * PR3.pois(LA / 3, 3 - k) * PR3.pois(LF / 3, 3 - k);
  const REAL = [{ t: 23, s: 0 }, { t: 36, s: 0 }, { t: 80, s: 1 }, { t: 81, s: 1 }, { t: 108, s: 0 }, { t: 118, s: 1 }];

  /* 一千场的进球时刻（第一次画的时候才抽） */
  let D = null;
  function data() {
    if (D) return D;
    const r = PR.rng(SEED);
    const proc = l => { const out = []; let t = 0; for (;;) { t += PR3.sampleExp(r, l / 90); if (t > 120) return out; out.push(t); } };
    const games = [];
    for (let m = 0; m < N; m++) {
      const a = proc(LA), b = proc(LF);
      const a90 = a.filter(t => t <= 90).length, b90 = b.filter(t => t <= 90).length;
      games.push({ a, b, et: a90 === b90, jx: r(), jy: r() });
    }
    // 第一步展示的"一场"：90 分钟打平、两边都有进球、走进加时的那一场
    let one = games.findIndex(g => g.et && g.a.length >= 2 && g.b.length >= 2);
    if (one < 0) one = 0;
    D = { games, one };
    return D;
  }
  /** 第 m 场在 minute 分钟时的比分（90 分钟分出胜负的比赛停在 90 分钟） */
  function scoreAt(g, minute) {
    const mm = minute > 90 && !g.et ? 90 : minute;
    let a = 0, b = 0;
    for (const t of g.a) if (t <= mm) a++;
    for (const t of g.b) if (t <= mm) b++;
    return [a, b];
  }

  const TX0 = 5, TX1 = 46;                         // 时间轴（世界坐标）
  const X = m => TX0 + (TX1 - TX0) * m / 120;
  const MX0 = 56, MY0 = 8, CELL = 6, NC = 7;      // 比分矩阵：行 = 阿根廷（向上），列 = 法国（向右）

  Book.film('final', {
    after: 'matrix', id: 'film', title: '长镜头：一千场决赛',
    intro: [
      '这段**长镜头**让同一场决赛踢一千遍。两队的进球是两条泊松过程（$\\lambda_{\\text{阿}}\\approx' + U.fmt(LA, 2) + '$、$\\lambda_{\\text{法}}\\approx' + U.fmt(LF, 2) + '$ 每 90 分钟），每场的结局落进右边的比分矩阵。',
    ],
    outro: [
      '一千场是固定种子的一次模拟（`PR.rng`），蓝色数字由 `PR3.scoreMatrix` 实时算出。下一幕把加时这一步算精确。',
    ],
    film: {
      title: '一千场决赛',
      aspect: 0.62,
      legend: [['accent', '阿根廷'], ['green', '法国'], ['gold', '模拟'], ['blue', '理论预期']],
      plot: { grid: false, axes: false },
      steps: [
        { id: 'one', dur: 14, title: '一场：两条泊松过程', tex: 'N_{\\cA{\\text{阿}}}(t)\\sim\\mathrm{Pois}\\!\\left(\\lambda_{\\cA{\\text{阿}}}\\tfrac{t}{90}\\right),\\quad N_{\\cB{\\text{法}}}(t)\\sim\\mathrm{Pois}\\!\\left(\\lambda_{\\cB{\\text{法}}}\\tfrac{t}{90}\\right)',
          say: ['一场模拟的决赛。时间从 0 走到 120 分钟。', '两队的进球各是一条泊松过程：间隔是指数分布，互不相干。', '每进一球，右边比分矩阵里的那个点就跳一格。'] },
        { id: 'many', dur: 16, title: '一千场同时踢', tex: '\\frac{\\#\\{\\cS{i:j}\\}}{1000}\\ \\approx\\ P(\\cA{X}=i)\\,P(\\cB{Y}=j)',
          say: ['现在一千场同时开球。', '左边是其中 ' + NR + ' 场的进球记录；右边，一千个点从 0:0 出发，随着进球散向各格。', '90 分钟时，每一格里的点数接近蓝色的理论预期。'] },
        { id: 'ninety', dur: 12, title: '90 分钟：分出胜负的结束', tex: 'P(\\text{平})=\\sum_k P(k{:}k)\\approx' + PR.pctTex(PR3.outcome(M90).draw, 1),
          say: ['90 分钟到。分出胜负的比赛结束，变暗。', '留在紫色对角线上的，是要进加时的平局：约四分之一。'] },
        { id: 'extra', dur: 14, title: '加时：只有平局的继续', tex: 'P(3{:}3,\\,120′)\\approx' + PR.pctTex(P33E, 2),
          say: ['加时 30 分钟，只有平局的比赛继续踢；进球率仍是每分钟 λ/90。', '有的平局被打破，离开对角线；有的走到 3:3。', '3:3 那一格偶尔亮起：大约每一百场一次。'] },
        { id: 'real', dur: 14, title: '真实的那一场', tex: '2{:}0\\to2{:}2\\to3{:}2\\to3{:}3,\\quad\\text{点球 }4{:}2',
          say: ['最后换上真实的那一场。', '23′、36′ 阿根廷两球；80′、81′ 姆巴佩扳平；108′ 梅西，118′ 姆巴佩点球。', '它落在一千场里最稀少的几格之一，再靠点球分出了冠军。'] },
      ],
      camera(p) { p.camera(0, 100, 0, 62); },
      draw(p, A) {
        const c = Theme.c, d = data(), G = d.games;
        /* 现在是第几分钟 */
        let minute;
        if (!A.reached('many')) minute = 120 * A.p('one', 0.06, 0.92);
        else if (!A.reached('ninety')) minute = 90 * A.p('many', 0.08, 0.8);
        else if (!A.reached('extra')) minute = 90;
        else minute = 90 + 30 * A.p('extra', 0.08, 0.75);
        const isOne = !A.reached('many'), isReal = A.reached('real');
        const after90 = A.reached('ninety');

        /* ---------- 左：时间轴 ---------- */
        const leftA = isReal ? 1 - A.e('real', 0, 0.15) : 1;
        const axis = (y0, y1, a) => p.group(a, () => {
          p.rect(X(90), y0, X(120) - X(90), y1 - y0, { fill: Theme.a(c.violet, 0.08), stroke: false });
          [0, 45, 90, 120].forEach(m => {
            p.seg(X(m), y0, X(m), y1, { color: Theme.a(c.ink2, m === 90 ? 0.45 : 0.16), width: 1, dash: m === 90 ? null : [3, 4], glow: false });
            p.label(m + '′', X(m), y0 - 1.6, { align: 'center', size: 10.5, num: true, color: c.muted });
          });
          p.label('加时', (X(90) + X(120)) / 2, y1 + 1.4, { align: 'center', size: 10.5, color: c.violet });
        });
        if (isOne || isReal) {
          const g = isReal ? { a: REAL.filter(e => e.s === 0).map(e => e.t), b: REAL.filter(e => e.s === 1).map(e => e.t), et: true } : G[d.one];
          const mm = isReal ? 120 * A.p('real', 0.12, 0.7) : minute;
          const al = isReal ? A.e('real', 0.1, 0.22) : A.e('one', 0, 0.08);
          p.group(al, () => {
            axis(20, 46, 1);
            p.seg(X(0), 39, X(120), 39, { color: Theme.a(c.accent, 0.4), width: 1.2, glow: false });
            p.seg(X(0), 27, X(120), 27, { color: Theme.a(c.green, 0.4), width: 1.2, glow: false });
            p.label('阿根廷', TX0 - 4.5, 39, { size: 11.5, color: c.accent, weight: '600', align: 'left' });
            p.label('法国', TX0 - 4.5, 27, { size: 11.5, color: c.green, weight: '600', align: 'left' });
            const lane = (ts, y, ly, col) => ts.forEach((t, i) => {
              if (t > mm) return;
              p.dot(X(t), y, { r: 5.5, color: col });
              if (i > 0 && t - ts[i - 1] < 6) return;                       // 挨得太近的两球合写一个标签
              const nx = ts[i + 1], txt = nx != null && nx - t < 6 && nx <= mm ? Math.ceil(t) + '′ ' + Math.ceil(nx) + '′' : Math.ceil(t) + '′';
              p.label(txt, X(t), ly, { align: 'center', size: 10, num: true, color: col });
            });
            lane(g.a, 39, 41.8, c.accent);
            lane(g.b, 27, 24.2, c.green);
            
            if (mm < 120) p.seg(X(mm), 21, X(mm), 45, { color: c.gold, width: 2, glow: false });
            const [sa, sb] = scoreAt(g, mm);
            p.label(sa + ' : ' + sb, (TX0 + TX1) / 2, 53, { align: 'center', size: 26, mono: true, color: c.ink, weight: '600' });
            p.label(isReal ? '2022 年 12 月 18 日 · 真实的决赛' : '一场模拟的决赛（第 ' + (d.one + 1) + ' 场）', (TX0 + TX1) / 2, 58.5, { align: 'center', size: 12, color: isReal ? c.accent : c.gold });
            if (isReal && mm >= 120) {
              const pa = A.e('real', 0.72, 0.85);
              p.label('点球 4 : 2', (TX0 + TX1) / 2, 12, { align: 'center', size: 15, mono: true, color: c.accent, weight: '600', alpha: pa });
            }
          });
        } else {
          /* 一千场里的 NR 场：每行一场 */
          p.group(leftA * A.e('many', 0, 0.1), () => {
            axis(4, 56, 1);
            p.label('一千场里的 ' + NR + ' 场', TX0, 59.6, { size: 12, color: c.gold });
            for (let m = 0; m < NR; m++) {
              const g = G[m], y = 54 - m * (49 / NR);
              const end = Math.min(minute, g.et ? 120 : 90);
              const dim = after90 && !g.et;
              p.seg(X(0), y, X(end), y, { color: Theme.a(dim ? c.ink2 : c.gold, dim ? 0.25 : 0.5), width: 1.2, glow: false });
              g.a.forEach(t => { if (t <= end) p.seg(X(t), y, X(t), y + 1.15, { color: Theme.a(c.accent, dim ? 0.35 : 1), width: 2, glow: false }); });
              g.b.forEach(t => { if (t <= end) p.seg(X(t), y, X(t), y - 1.15, { color: Theme.a(c.green, dim ? 0.35 : 1), width: 2, glow: false }); });
              if (A.reached('extra')) {
                const [sa, sb] = scoreAt(g, minute);
                if (g.et && sa === 3 && sb === 3) p.dot(X(end) + 1.2, y, { r: 3.5, color: c.accent, glow: false });
              }
            }
          });
        }

        /* ---------- 右：比分矩阵 ---------- */
        const cnt = Array.from({ length: NC }, () => new Array(NC).fill(0));
        const pts = [];
        const live = isOne ? [d.one] : G.map((_, i) => i);
        const mNow = isReal ? 120 : minute;
        live.forEach(i => {
          const g = G[i], [a, b] = scoreAt(g, mNow), ii = Math.min(a, NC - 1), jj = Math.min(b, NC - 1);
          cnt[ii][jj]++;
          pts.push([i, ii, jj, g]);
        });
        const n33 = G.filter(g => g.et && scoreAt(g, 120)[0] === 3 && scoreAt(g, 120)[1] === 3).length;
        // 格子与标签
        for (let i = 0; i < NC; i++) for (let j = 0; j < NC; j++) {
          const x = MX0 + j * CELL, y = MY0 + i * CELL;
          p.rect(x, y, CELL * 0.95, CELL * 0.95, { fill: Theme.a(c.ink2, 0.05), stroke: false });
          if (i === j) p.rect(x, y, CELL * 0.95, CELL * 0.95, { color: Theme.a(c.violet, after90 ? 0.9 : 0.5), width: after90 ? 1.8 : 1.1, glow: false });
        }
        for (let i = 0; i < NC; i++) {
          p.label(i === NC - 1 ? '6+' : String(i), MX0 - 1.8, MY0 + i * CELL + CELL * 0.47, { align: 'center', size: 11, num: true, color: c.accent });
          p.label(i === NC - 1 ? '6+' : String(i), MX0 + i * CELL + CELL * 0.47, MY0 - 1.8, { align: 'center', size: 11, num: true, color: c.green });
        }
        p.label('阿根廷 ↑', MX0 - 4.2, MY0 + NC * CELL + 2.4, { size: 11, color: c.accent });
        p.label('法国 →', MX0 + NC * CELL - 0.5, MY0 - 4.6, { size: 11, color: c.green, align: 'right' });
        // 3:3 格
        const x33 = MX0 + 3 * CELL, y33 = MY0 + 3 * CELL;
        const show33 = A.reached('extra') ? A.e('extra', 0, 0.15) : 0;
        if (show33 > 0) {
          const pulse = isReal ? 0.6 + 0.4 * Math.abs(Math.sin(A.sec('real') * 3)) : 1;
          p.rect(x33 - 0.2, y33 - 0.2, CELL * 0.95 + 0.4, CELL * 0.95 + 0.4, { color: Theme.a(c.accent, show33 * pulse), width: 2.6, glow: false });
        }
        // 点
        const isNow = A.reached('many');
        p.px(cx => {
          pts.forEach(([i, ii, jj, g]) => {
            const dim = after90 && !g.et;
            const big = !isNow;
            const px = p.X(MX0 + jj * CELL + 0.45 + g.jx * (CELL * 0.95 - 0.9)), py = p.Y(MY0 + ii * CELL + 0.45 + g.jy * (CELL * 0.95 - 0.9));
            const hot = ii === 3 && jj === 3 && A.reached('extra');
            cx.globalAlpha = p.ga * (dim ? 0.18 : hot ? 1 : 0.8);
            cx.fillStyle = hot ? c.accent : c.gold;
            cx.beginPath(); cx.arc(big ? p.X(MX0 + jj * CELL + CELL * 0.47) : px, big ? p.Y(MY0 + ii * CELL + CELL * 0.47) : py, big ? 7 : (hot ? 2.6 : 1.5), 0, 6.2832); cx.fill();
          });
        });
        // 计数与理论预期
        const numA = A.reached('many') ? A.e('many', 0.82, 0.95) : 0;
        if (numA > 0 && !A.reached('extra')) p.group(numA, () => {
          for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
            const x = MX0 + j * CELL + CELL * 0.47, y = MY0 + i * CELL;
            p.label(String(cnt[i][j]), x, y + CELL * 0.68, { align: 'center', size: 11, mono: true, color: c.ink, bg: true });
            p.label(String(Math.round(N * M90[i][j])), x, y + CELL * 0.24, { align: 'center', size: 10, mono: true, color: c.blue });
          }
        });
        /* ---------- 读数 ---------- */
        const hud = (s, y, col, a) => p.label(s, MX0 + NC * CELL / 2, y, { align: 'center', size: 12.5, mono: true, color: col, alpha: a });
        if (isOne) hud('第 ' + Math.floor(minute) + ' 分钟', 59, c.gold, 1);
        else if (!after90) hud('第 ' + Math.floor(minute) + ' 分钟 · 1000 场', 59, c.gold, 1);
        else if (!A.reached('extra')) {
          const dr = G.filter(g => g.et).length;
          hud('90 分钟平局：' + dr + ' / 1000（模型 ' + PR.pct(PR3.outcome(M90).draw, 1) + '）', 59, c.violet, A.e('ninety', 0.1, 0.3));
        } else {
          const k33 = pts.filter(([, ii, jj, g]) => g.et && ii === 3 && jj === 3).length;
          hud((isReal ? '120 分钟' : '第 ' + Math.floor(minute) + ' 分钟') + ' · 3:3：' + (isReal ? n33 : k33) + ' / 1000', 59, c.accent, 1);
          if (isReal || minute >= 119.5) hud('模型 ' + PR.pct(P33E, 2) + ' → 约 ' + U.fmt(N * P33E, 1) + ' 场', 55.6, c.blue, isReal ? 1 : A.e('extra', 0.75, 0.9));
        }
        if (isReal) {
          const a = A.e('real', 0.2, 0.35);
          p.label('真实的那一场在这里', x33 + CELL * 0.47, y33 + CELL + 1.6, { align: 'center', size: 11.5, color: c.accent, bg: true, alpha: a, weight: '600' });
        }
      },
    },
  });
})();
