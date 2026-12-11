/* =========================================================
   长镜头 · 卷二第三章 —— 三种随机的弦（插在 bertrand 之后）
   方法一：两个端点 → 弦一条条落下，中点贴着圆周，"够长"的频率走向 1/3
   → 方法二：半径上一点 → 1/2
   → 方法三：圆内一点 → 1/4
   → 三朵中点云并排：形状各不相同，比例各自稳定
   → 写成中点距离 d 上的三个测度：密度曲线下 d < 1/2 的面积 = 1/3、1/2、1/4
   画面是时间的纯函数；三组弦都用固定种子预先撒好。
   ========================================================= */
(function () {
  'use strict';
  const lerp = U.lerp;
  const C = () => Theme.c;
  const TAU = Math.PI * 2;
  const NC = 2000;

  /** 单位圆里按方法 m 取一条弦：[ax, ay, bx, by, mx, my, d] */
  function chord(r, m) {
    let ax, ay, bx, by, mx, my, d;
    if (m === 0) {
      const t1 = r() * TAU, t2 = r() * TAU;
      ax = Math.cos(t1); ay = Math.sin(t1); bx = Math.cos(t2); by = Math.sin(t2);
      mx = (ax + bx) / 2; my = (ay + by) / 2; d = Math.hypot(mx, my);
    } else {
      let th;
      if (m === 1) { d = r(); th = r() * TAU; }
      else { let x, y; do { x = 2 * r() - 1; y = 2 * r() - 1; } while (x * x + y * y > 1); d = Math.hypot(x, y); th = Math.atan2(y, x); }
      mx = d * Math.cos(th); my = d * Math.sin(th);
      const h = Math.sqrt(Math.max(0, 1 - d * d)), ux = -Math.sin(th), uy = Math.cos(th);
      ax = mx + h * ux; ay = my + h * uy; bx = mx - h * ux; by = my - h * uy;
    }
    return [ax, ay, bx, by, mx, my, d];
  }
  /* 三组弦（固定种子）与"够长"的累计频率 */
  const SETS = [0, 1, 2].map(m => {
    const r = PR.rng(1889 + 7 * m), ch = [], fr = [];
    let k = 0;
    for (let i = 0; i < NC; i++) { const c = chord(r, m); ch.push(c); if (c[6] < 0.5) k++; fr.push(k / (i + 1)); }
    return { ch, fr };
  });
  const TRUTH = [1 / 3, 1 / 2, 1 / 4];
  const TTEX = ['\\tfrac13', '\\tfrac12', '\\tfrac14'];
  const NAME = ['两个端点', '半径上一点', '圆内一点'];
  const DEN = [d => 2 / (Math.PI * Math.sqrt(Math.max(1e-9, 1 - d * d))), () => 1, d => 2 * d];
  const MUTEX = ['\\mu_1:\\ \\tfrac{2}{\\pi\\sqrt{1-d^2}}', '\\mu_2:\\ 1', '\\mu_3:\\ 2d'];

  /** 圆的像素框架：圆心 (cx, cy)，半径 R（世界单位，按较小的轴向缩放成正圆） */
  function frame(p, cx, cy, R) {
    const k = Math.min(Math.abs(p.sx(R)), Math.abs(p.sy(R))), ox = p.X(cx), oy = p.Y(cy);
    return { k, ox, oy, X: x => ox + x * k, Y: y => oy - y * k };
  }
  /** 一个圆里画前 n 条弦（或只画中点） */
  function drawSet(p, fr, set, n, o) {
    const c = C(), a = o.alpha;
    p.px(g => {
      g.globalAlpha = a * p.ga;
      if (o.chords) {
        g.lineWidth = 0.6;
        const from = Math.max(0, n - 500);
        for (const long of [false, true]) {
          g.strokeStyle = long ? Theme.a('accent', 0.32) : Theme.a('blue', 0.22);
          g.beginPath();
          for (let i = from; i < n; i++) { const ch = set.ch[i]; if ((ch[6] < 0.5) !== long) continue; g.moveTo(fr.X(ch[0]), fr.Y(ch[1])); g.lineTo(fr.X(ch[2]), fr.Y(ch[3])); }
          g.stroke();
        }
      }
      const s = o.dot || 1.6;
      for (let i = 0; i < n; i++) { const ch = set.ch[i]; g.fillStyle = ch[6] < 0.5 ? c.accent : Theme.a('gold', 0.8); g.fillRect(fr.X(ch[4]) - s / 2, fr.Y(ch[5]) - s / 2, s, s); }
      g.globalAlpha = a * p.ga;
      g.strokeStyle = c.ink2; g.lineWidth = 1.5; g.beginPath(); g.arc(fr.ox, fr.oy, fr.k, 0, TAU); g.stroke();
      g.strokeStyle = Theme.a('violet', 0.85); g.lineWidth = 1.1; g.setLineDash([4, 3]); g.beginPath(); g.arc(fr.ox, fr.oy, fr.k / 2, 0, TAU); g.stroke(); g.setLineDash([]);
    });
  }

  const STEP = ['ends', 'radius', 'mid'];

  Book.film('measure', {
    after: 'bertrand', id: 'film', title: '长镜头：三种随机的弦',
    intro: [
      '这一段**长镜头**里，三种方法各撒 2000 条弦：先一种一种地看弦落下、频率稳定；再把三朵"中点云"并排；最后把三种方法写成三个测度。',
      '它会自己播放；点击画面暂停，拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：每一种方法里，频率从乱跳到稳定，稳定在各自的数上——稳定的不是"弦"，而是那个测度。',
    ],
    film: {
      title: '三种随机的弦',
      aspect: 0.62,
      legend: [['accent', '够长的弦'], ['gold', '中点 · 频率'], ['blue', '理论'], ['violet', '$d=\\tfrac12$']],
      plot: { equal: false },
      steps: [
        { id: 'ends', dur: 13, title: '方法一：两个端点', tex: '\\cS{f_n}\\to\\cP{\\tfrac13}',
          say: [[0, '在圆周上随机取两个点，连成弦。'], [0.3, '朱色的弦比内接正三角形的边长；它们的中点落在紫色小圆里。'], [0.65, '中点在圆周附近格外密（圆心附近也密）。"够长"的频率稳定在 $\\tfrac13$。']] },
        { id: 'radius', dur: 13, title: '方法二：半径上一点', tex: '\\cS{f_n}\\to\\cP{\\tfrac12}',
          say: [[0, '随机取一条半径，在上面随机取一点，作垂直的弦。'], [0.4, '中点到圆心的距离均匀分布：越靠里，点越密。'], [0.7, '频率稳定在 $\\tfrac12$。']] },
        { id: 'mid', dur: 13, title: '方法三：圆内一点', tex: '\\cS{f_n}\\to\\cP{\\tfrac14}',
          say: [[0, '在圆内均匀地取一点，以它为中点作弦。'], [0.4, '中点铺得均匀。落进小圆的比例是面积比。'], [0.7, '频率稳定在 $\\tfrac14$。']] },
        { id: 'clouds', dur: 13, title: '三朵中点云', tex: '\\tfrac13,\\ \\tfrac12,\\ \\tfrac14',
          say: [[0, '三朵中点云并排：一朵在圆周附近格外密，一朵往圆心聚，一朵铺得均匀。'], [0.45, '同一个问题"弦够不够长"，在三朵云上量出三个不同的比例。'], [0.75, '每一朵都稳定——各自稳定在自己的数上。']] },
        { id: 'measures', dur: 14, title: '三个测度', tex: '\\mu_i(d<\\tfrac12)=\\tfrac13,\\ \\tfrac12,\\ \\tfrac14',
          say: [[0, '把每条弦记成中点到圆心的距离 $d$。三种方法，就是 $d$ 上的三个测度。'], [0.4, '密度曲线下、$d<\\tfrac12$ 的面积就是"够长"的概率。'], [0.75, '"随机地画一条弦"不是一个问题，而是三个：先说清是哪一个测度。']] },
      ],
      camera(p) { p.camera(0, 10, 0, 6.2); },
      draw(p, A) {
        const c = C();

        /* ---------- 前三步：一种一种地撒 ---------- */
        STEP.forEach((id, m) => {
          const al = A.vis(id, id, 0.6, 0.6);
          if (al <= 0) return;
          const set = SETS[m];
          const n = Math.max(1, Math.round(NC * A.e(id, 0.04, 0.82, x => x * x)));
          const fr = frame(p, 2.75, 3.05, 2.55);
          drawSet(p, fr, set, n, { alpha: al, chords: true, dot: 1.7 });
          p.group(al, () => {
            p.tex('nm' + m, '\\text{方法' + '一二三'[m] + '：' + NAME[m] + '}', 2.75, 0.22, { size: 15, color: 'ink2' });
            // 右侧：频率路径
            const x0 = 6.0, x1 = 9.6, y0 = 1.0, y1 = 5.4, X = i => lerp(x0, x1, i / NC), Y = v => lerp(y0, y1, v / 0.8);
            Film.axisH(p, y0, x0, x1 + 0.2, { alpha: al, key: 'fx' + m });
            Film.axisV(p, x0, y0, y1 + 0.2, { alpha: al, key: 'fy' + m });
            [0, 0.25, 0.5, 0.75].forEach(v => p.label(U.fmt(v, 2), x0, Y(v), { align: 'right', dx: -6, size: 10.5, num: true, color: c.muted }));
            [1000, 2000].forEach(i => p.label(String(i), X(i), y0, { align: 'center', dy: 11, size: 10.5, num: true, color: c.muted }));
            p.seg(x0, Y(TRUTH[m]), x1, Y(TRUTH[m]), { color: c.blue, width: 1.6, dash: [6, 4] });
            p.tex('tr' + m, '\\cP{' + TTEX[m] + '}', x1, Y(TRUTH[m]), { size: 16, dy: -14, ax: 1 });
            const pts = [];
            const step = Math.max(1, Math.floor(n / 600));
            for (let i = 0; i < n; i += step) pts.push([X(i + 1), Y(set.fr[i])]);
            pts.push([X(n), Y(set.fr[n - 1])]);
            p.path(pts, { color: c.gold, width: 2 });
            p.dot(X(n), Y(set.fr[n - 1]), { r: 4, color: c.gold });
          });
          Film.hud(p, [['弦', PR.big(n)], ['够长的频率', U.fmt(set.fr[n - 1], 3, { fixed: true }), 'gold']], { right: true, x: 16, y: 10, alpha: al });
        });

        /* ---------- 第四步：三朵中点云 ---------- */
        const cA = A.vis('clouds', 'clouds', 0.6, 0.6);
        if (cA > 0) {
          [1.75, 5, 8.25].forEach((x, m) => {
            const fr = frame(p, x, 3.5, 1.45);
            const n = Math.max(1, Math.round(NC * Math.min(1, 0.25 + A.e('clouds', 0, 0.35))));
            drawSet(p, fr, SETS[m], n, { alpha: cA, chords: false, dot: 1.5 });
            p.group(cA, () => {
              p.tex('cn' + m, '\\text{' + NAME[m] + '}', x, 1.55, { size: 14, color: 'ink2' });
              const k = A.e('clouds', 0.4, 0.6);
              if (k > 0) p.tex('cf' + m, '\\cS{' + U.fmt(SETS[m].fr[n - 1], 3, { fixed: true }) + '}\\approx\\cP{' + TTEX[m] + '}', x, 0.85, { size: 16, alpha: k, bg: true });
            });
          });
        }

        /* ---------- 第五步：三个测度 ---------- */
        const mA = A.vis('measures', 'measures', 0.6, 0.6);
        if (mA > 0) p.group(mA, () => {
          const x0 = 1.2, x1 = 8.6, y0 = 0.9, y1 = 5.5, X = d => lerp(x0, x1, d), Y = v => lerp(y0, y1, v / 3.2);
          Film.axisH(p, y0, x0, x1 + 0.4, { alpha: mA, key: 'mx', label: 'd' });
          Film.axisV(p, x0, y0, y1 + 0.3, { alpha: mA, key: 'my' });
          [0, 0.5, 1].forEach(d => p.label(U.fmt(d, 1), X(d), y0, { align: 'center', dy: 12, size: 11, num: true, color: c.muted }));
          p.seg(X(0.5), y0, X(0.5), y1, { color: Theme.a('violet', 0.8), width: 1.2, dash: [4, 3], glow: false });
          const cols = [c.violet, c.blue, c.green];
          const LAB = [[0.04, 3.0], [0.04, 2.55], [0.04, 2.1]];
          [0, 1, 2].forEach(m => {
            const g = A.e('measures', 0.05 + m * 0.1, 0.25 + m * 0.1);
            if (g <= 0) return;
            const to = 0.999 * g;
            const f = d => Y(Math.min(3.1, DEN[m](d)));
            const hl = A.e('measures', 0.42 + m * 0.12, 0.5 + m * 0.12) * (1 - A.e('measures', 0.54 + m * 0.12, 0.62 + m * 0.12));
            const pts = []; for (let i = 0; i <= 160; i++) { const d = to * i / 160; pts.push([X(d), f(d)]); }
            if (hl > 0) {
              const sh = [[X(0), y0]]; for (let i = 0; i <= 80; i++) { const d = 0.5 * i / 80; sh.push([X(d), f(d)]); } sh.push([X(0.5), y0]);
              p.poly(sh, { fill: Theme.a('accent', 0.35 * hl), stroke: false });
              p.tex('ar' + m, '\\cA{' + TTEX[m] + '}', X(0.25), y0 + 0.35, { size: 18, alpha: hl, bg: true });
            }
            p.path(pts, { color: cols[m], width: 2.2 });
            p.tex('mt' + m, MUTEX[m], X(LAB[m][0]), Y(LAB[m][1]), { size: 14, alpha: g, ax: 0, bg: true, color: m === 0 ? 'violet' : m === 1 ? 'blue' : 'green' });
          });
          const fin = A.e('measures', 0.82, 0.95);
          if (fin > 0) p.tex('fin', '\\mu_1(d<\\tfrac12)=\\tfrac13\\quad\\mu_2(d<\\tfrac12)=\\tfrac12\\quad\\mu_3(d<\\tfrac12)=\\tfrac14', 5, 6.0, { size: 15, alpha: fin, bg: true });
        });
      },
    },
  });
})();
