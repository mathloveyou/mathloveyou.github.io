/* =========================================================
   《偶然》卷三 · 分布 —— 分卷定义：终极问题、拼图、封面
   ---------------------------------------------------------
   终极问题：2022 年世界杯决赛阿根廷与法国 3:3，最后靠点球大战决出冠军。
   足球比分能用概率算出来吗？这样的决赛有多罕见？
   之后加载的章节都归入这一卷（js/v3/c0…c8）。
   ========================================================= */
(function () {
  'use strict';

  /**
   * 封面长动画（30 秒一轮）：
   * 0–16 秒：2022 年 128 个"队·场"的真实进球数，一个个落进直方图（金），蓝色轮廓是 λ = 1.3125 的泊松预测；
   * 16–28 秒：换成决赛的比分矩阵（阿根廷 1.27、法国 1.38，独立泊松），格子一格格亮起，最后 3:3 那一格描朱、写出 1.05%。
   */
  function goalsArt(cv) {
    const c = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    function size() {
      const rc = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = rc.width; H = rc.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    size();
    const ro = new ResizeObserver(size); ro.observe(cv); U.onDispose(() => ro.disconnect());
    const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
    const goals = PR3.teamGoals(), lam = PR3.lambda(), N = goals.length;
    const theory = PR3.poisPmf(lam, 8).map(p => p * N);
    const [la, lf] = PR3.strength('Argentina', 'France');
    const M = PR3.scoreMatrix(la, lf, 6);
    let mx = 0; M.forEach(r => r.forEach(v => { mx = Math.max(mx, v); }));

    U.loop((dt, t) => {
      if (!W) return;
      const P = Theme.stage;
      const A = (col, a) => { const save = Theme.c; Theme.c = P; const res = Theme.a(col, a); Theme.c = save; return res; };
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const narrow = W < 980;
      const CYCLE = 30, tau = t % CYCLE;
      const k = U.smooth(tau / 1.2) * (1 - U.smooth((tau - (CYCLE - 1.4)) / 1.2));
      const gx = narrow ? W * 0.1 : W * 0.5, gy = narrow ? H * 0.9 : H * 0.78;
      const gw = narrow ? W * 0.8 : W * 0.4, gh = narrow ? H * 0.34 : H * 0.55;
      const fade1 = 1 - U.smooth((tau - 15) / 1.2), fade2 = U.smooth((tau - 16) / 1.2);
      c.font = '500 ' + (narrow ? 10 : 12) + 'px ' + MONO;
      c.textAlign = 'left';
      if (fade1 > 0) {
        const bw = gw / 8, sc = gh / 50;
        const shown = Math.min(N, Math.floor(Math.max(0, tau - 1) * 10));
        const cnt = new Array(8).fill(0);
        for (let i = 0; i < shown; i++) cnt[Math.min(7, goals[i])]++;
        for (let g = 0; g < 8; g++) {
          const x = gx + g * bw;
          c.fillStyle = A(P.gold, 0.8 * k * fade1);
          c.fillRect(x + bw * 0.15, gy - cnt[g] * sc, bw * 0.7, cnt[g] * sc);
          c.strokeStyle = A(P.blue, 0.9 * k * fade1); c.lineWidth = 1.6;
          c.strokeRect(x + bw * 0.15, gy - theory[g] * sc, bw * 0.7, theory[g] * sc);
          c.fillStyle = A(P.ink, 0.6 * k * fade1);
          c.fillText(String(g), x + bw * 0.43, gy + 16);
        }
        c.fillStyle = A(P.ink, 0.75 * k * fade1);
        c.fillText('2022 世界杯 · 每队每场进球（90 分钟）', gx, gy - gh - 10);
        c.fillStyle = A(P.gold, 0.9 * k * fade1);
        c.fillText('实际 ' + shown + ' / ' + N, gx, gy - gh + 8);
        c.fillStyle = A(P.blue, 0.9 * k * fade1);
        c.fillText('泊松 λ = ' + lam.toFixed(4), gx + gw * 0.45, gy - gh + 8);
      }
      if (fade2 > 0) {
        const n = 6, cell = Math.min(gw, gh) / (n + 0.6), x0 = gx + cell * 0.6, y0 = gy - cell * 0.2;
        const lit = Math.min(n * n, Math.floor(Math.max(0, tau - 16.5) * 5));
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const idx = i * n + j; if (idx >= lit) continue;
          const v = M[i][j], x = x0 + j * cell, y = y0 - (i + 1) * cell;
          c.fillStyle = A(P.blue, (0.08 + 0.8 * Math.sqrt(v / mx)) * k * fade2);
          c.fillRect(x + 1, y + 1, cell - 2, cell - 2);
          if (i === j) { c.strokeStyle = A(P.violet, 0.7 * k * fade2); c.lineWidth = 1.2; c.strokeRect(x + 1, y + 1, cell - 2, cell - 2); }
        }
        for (let i = 0; i < n; i++) {
          c.fillStyle = A(P.accent, 0.8 * k * fade2); c.fillText(String(i), x0 - cell * 0.4, y0 - (i + 0.4) * cell);
          c.fillStyle = A(P.green, 0.8 * k * fade2); c.fillText(String(i), x0 + (i + 0.4) * cell, y0 + 14);
        }
        c.fillStyle = A(P.ink, 0.75 * k * fade2);
        c.fillText('决赛 · 阿根廷（行）× 法国（列）', x0, y0 - n * cell - 10);
        if (tau > 24) {
          const a = k * U.smooth((tau - 24) / 0.8), x = x0 + 3 * cell, y = y0 - 4 * cell;
          c.strokeStyle = A(P.accent, a); c.lineWidth = 2.4; c.strokeRect(x, y, cell, cell);
          c.fillStyle = A(P.accent, a); c.font = '500 ' + (narrow ? 12 : 14) + 'px ' + MONO;
          c.fillText('3:3 · 90 分钟 ' + PR.pct(M[3][3], 2), x + cell + 8, y + cell * 0.6);
        }
      }
    });
  }

  Book.volume({
    id: 'v3', no: '卷三', name: '分布', sub: '一部关于概率的互动之书',
    question: '2022 年世界杯决赛，阿根廷与法国 3:3，最后靠点球大战决出冠军。足球比分能用概率算出来吗？这样的决赛有多罕见？',
    questionMd: '2022 年世界杯决赛，阿根廷与法国 3:3，最后靠点球大战决出冠军。**足球比分能用概率算出来吗？这样的决赛有多罕见？**',
    lede: '一场比赛九十分钟，几百次触球，只有两三个进球。<br>进球是稀有事件，比分是一对随机的数。<br>带着这个问题，我们从玻璃桥一路走到比分矩阵。',
    motto: ['每一种分布', '都有一个生成它的故事'],
    legend: [['gold', '真实数据 · 模拟'], ['blue', '理论分布'], ['accent', '第一队 · 阿根廷'], ['green', '第二队 · 法国']],
    quest: [
      { ch: 'binomial', key: 'B', title: '罚进几个', text: '点球大战每队五脚：二项分布；两队打平的概率是 $\\sum_k P(X=k)^2$' },
      { ch: 'geometric', key: 'G', title: '等到第一次', text: '突然死亡：第一次分出胜负的轮次是几何分布' },
      { ch: 'poisson', key: 'λ', title: '进球是稀有事件', text: '每队每场进球近似泊松，$\\lambda=1.3125$；方差是均值的 1.36 倍——每队强度不同' },
      { ch: 'continuous', key: 'f', title: '第几分钟进球', text: '进球时刻近似泊松过程，两球之间的间隔近似指数分布' },
      { ch: 'normal', key: 'N', title: '钟形', text: '一届比赛的总进球是许多泊松之和，近似正态' },
      { ch: 'transform', key: '±', title: '净胜球', text: '两个泊松之差（斯凯拉姆）：平局的概率约 26%' },
      { ch: 'vector', key: '(X,Y)', title: '比分是一对数', text: '比分矩阵；0:0 实际 8 场、独立泊松只预测 4.6 场' },
      { ch: 'final', key: '⚽', title: '3:3', text: '两队强度 → 比分矩阵 → 加时 → 点球：120 分钟后恰好 3:3 的概率约 0.9%' },
    ],
    art: goalsArt,
  });
})();
