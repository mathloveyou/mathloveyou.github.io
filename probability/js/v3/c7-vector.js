/* =========================================================
   《偶然》卷三 · 第七章 两个一起（随机向量）
   ---------------------------------------------------------
   幕表：
    1 scores      案例 · 体育        比分矩阵（三节：64 个比分 · 独立模型的预测 · 迪克森—科尔斯修正）（先猜 v3.vector.zerozero）
    2 joint       讲解              联合分布表                     → 卡 d7-joint
    3 marginal    讲解              边缘与条件（两节：行和与列和 · 只看一列）→ 卡 d7-marg
      ＋ 长镜头「地形与切片」插在 marginal 之后（js/v3/films/f7-vector.js）
    5 indep       讲解              随机变量的独立（共有因素的示意模型）→ 卡 d7-indep
    6 maxmin      趣题              两颗骰子的最大与最小
    7 dollhill    应用 · 流行病学    吸烟与肺癌（多尔与希尔 1950 的 2×2 表）
    8 recsys      应用 · 互联网      看过 A 的人也看过 B（共现表与提升度，示意）
    9 bigram      应用 · 信息论      相邻两个字（卷二的玩具语言模型；香农 1948）
   10 bivnormal   讲解              二维正态（椭圆的倾斜 ρ、边缘、条件切片）
   11 gps         应用 · 导航        地图上的蓝圈（先猜 v3.vector.circle）
   12 galton      应用 · 遗传学      父母与子女的身高（高尔顿 1886；示意数据）
   13 icecream    应用 · 商业        气温与冰激凌销量（示意数据）
   14 notbiv      悖论              两个都是正态，合起来却不是二维正态（Y = SX）
   15 margproof   证明              边缘、独立与多项分布             → 卡 d7-multi
   16 matrixform  高观点            二维正态的矩阵写法（回看《纵横》卷三）
   17 quiz        挑战（3 星）       随机向量练习（六题）
   18 milestone   收获              里程碑：比分是一对数
   色彩：第一支球队 / X 朱，第二支球队 / Y / 条件 绿，理论分布 蓝，2022 年的数据、模拟与读者的猜测 金，
         对角线（平局）、边缘之积 紫。
   规格见 ouran/VOLUME3.md 第六节。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P = md => el('p', { html: U.md(md) });
  const pct = (v, d) => PR.pct(v, d);
  const f1 = v => U.fmt(v, 1, { fixed: true });
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  const tx = s => U.tex(s);
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（存档恢复时直接接在后面，只出现一次） */
  function guessThen(parent, ctx, o, reveal) {
    let restored = false;
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, r) => { if (r) restored = true; else more(ctx, parent, reveal(v)); },
    }));
    if (restored) reveal(g.value).forEach(e => parent.appendChild(e));
    return g;
  }

  /* ---------- 2022 年的数据（PR3.WC2022，实时算） ---------- */
  const WC = PR3.WC2022, LAM = PR3.lambda(), NM = WC.length;
  const SRC = '数据：维基百科"2022 FIFA World Cup"及各小组赛、淘汰赛页面；90 分钟比分（含补时，不含加时与点球）。';
  /** 经验联合表：EMP[i][j] = 先列者 i 球、后列者 j 球的场数 */
  const EMP = (() => { const T = []; for (let i = 0; i < 8; i++) T.push(new Array(8).fill(0)); WC.forEach(m => T[Math.min(7, m.x)][Math.min(7, m.y)]++); return T; })();
  const rowSum = (M, i) => M[i].reduce((a, b) => a + b, 0);
  const colSum = (M, j) => M.reduce((a, r) => a + r[j], 0);
  const EX = U.range(8).map(i => rowSum(EMP, i)), EY = U.range(8).map(j => colSum(EMP, j));
  const meanX = WC.reduce((s, m) => s + m.x, 0) / NM, meanY = WC.reduce((s, m) => s + m.y, 0) / NM;
  const DRAWS = WC.filter(m => m.x === m.y).length;
  const MODEL = PR3.scoreMatrix(LAM, LAM, 16);

  /**
   * 计数 / 概率的格子表：行 i 向上（第一支球队，朱），列 j 向右（第二支球队，绿）；格子 [j, j+1] × [i, i+1]。
   * o: { nr, nc, val(i,j), max, color, text(i,j,v), hl(i,j) → 颜色 | null, diag, labels }
   */
  function cells(p, o) {
    const c = C(), nr = o.nr, nc = o.nc, px = Math.abs(p.sx(1));
    let mx = o.max || 0;
    if (!mx) for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) mx = Math.max(mx, o.val(i, j));
    for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) {
      const v = o.val(i, j);
      p.rect(j + 0.03, i + 0.03, 0.94, 0.94, { fill: Theme.a(o.color || c.gold, v > 0 ? 0.1 + 0.75 * Math.sqrt(v / (mx || 1)) : 0.04), stroke: false });
      if (o.diag !== false && i === j) p.rect(j + 0.03, i + 0.03, 0.94, 0.94, { color: Theme.a(c.violet, 0.8), width: 1.2, glow: false });
      const h = o.hl ? o.hl(i, j) : null;
      if (h) p.rect(j + 0.06, i + 0.06, 0.88, 0.88, { color: h, width: 2.2, glow: false });
      const t = o.text ? o.text(i, j, v) : null;
      if (t && px >= 17) p.label(t, j + 0.5, i + 0.5, { align: 'center', size: U.clamp(px * 0.3, 9, 13), mono: true, color: c.ink });
    }
    if (o.labels !== false) {
      for (let i = 0; i < nr; i++) p.label(o.rowLab ? o.rowLab(i) : String(i), -0.3, i + 0.5, { align: 'center', size: 11, num: true, color: c.accent });
      for (let j = 0; j < nc; j++) p.label(o.colLab ? o.colLab(j) : String(j), j + 0.5, -0.3, { align: 'center', size: 11, num: true, color: c.green });
    }
  }
  /** 一维正态密度 */
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  /** 二元泊松（共有因素）：X = A + Cc，Y = B + Cc，A,B ~ Pois(l−mu)，Cc ~ Pois(mu) */
  function bivPois(l, mu, n) {
    const a = l - mu, M = [];
    for (let i = 0; i < n; i++) {
      M.push([]);
      for (let j = 0; j < n; j++) { let s = 0; for (let k = 0; k <= Math.min(i, j); k++) s += PR3.pois(a, i - k) * PR3.pois(a, j - k) * PR3.pois(mu, k); M[i].push(s); }
    }
    return M;
  }

  /**
   * 散点 + 竖条选一档 + 条件分布直方图（高尔顿、冰激凌两幕共用）。
   * o: { pts: [[x,y]], xr, yr, x0, w, bins: [lo, hi, step], t1, t2, xl, yl, ptLabel, unit, cap1, cap2, fmtX, fmtY, ymax }
   */
  function bandFigs(fig, o) {
    const st = { x0: o.x0 };
    const [blo, bhi, bst] = o.bins, nb = Math.round((bhi - blo) / bst);
    const xs = U.range(nb).map(k => blo + (k + 0.5) * bst);
    const histOf = list => { const h = new Array(nb).fill(0); list.forEach(([, y]) => { const k = Math.floor((y - blo) / bst); if (k >= 0 && k < nb) h[k]++; }); const N = list.length || 1; return h.map(v => v / N); };
    const marg = histOf(o.pts);
    const inBand = () => o.pts.filter(([x]) => Math.abs(x - st.x0) <= o.w / 2);
    const F1 = W.figure(fig, { title: o.t1, legend: [['gold', o.ptLabel], ['green', '选中的一档']] });
    const p = new Plot(F1.body, {
      xmin: o.xr[0], xmax: o.xr[1], ymin: o.yr[0], ymax: o.yr[1], height: 270, xlabel: o.xl, ylabel: o.yl,
      draw(p) {
        const c = C();
        p.rect(st.x0 - o.w / 2, o.yr[0], o.w, o.yr[1] - o.yr[0], { fill: Theme.a(c.green, 0.13), color: Theme.a(c.green, 0.7), width: 1, glow: false });
        p.px(g => {
          o.pts.forEach(([x, y]) => {
            const sel = Math.abs(x - st.x0) <= o.w / 2;
            g.fillStyle = sel ? c.gold : Theme.a(c.gold, 0.32);
            const r = sel ? 2.4 : 1.8;
            g.fillRect(p.X(x) - r, p.Y(y) - r, 2 * r, 2 * r);
          });
        });
      },
    });
    p.handle({ get: () => [st.x0, o.yr[0] + 0.06 * (o.yr[1] - o.yr[0])], color: 'green', set: x => { st.x0 = U.clamp(Math.round(x / o.snap) * o.snap, o.xr[0] + o.w / 2, o.xr[1] - o.w / 2); upd(); } });
    F1.setCaption(o.cap1);
    const F2 = W.figure(fig, { title: o.t2, legend: [['gold', '这一档'], ['blue', '全部（边缘）']] });
    let cond = marg;
    const q = new Plot(F2.body, {
      xmin: blo - bst * 0.6, xmax: bhi + bst * 0.6, ymin: 0, ymax: o.ymax, height: 190, xlabel: o.yl, ylabel: '比例', grid: false, xstep: o.xstep,
      draw(q) { PR.bars(q, { xs, theory: marg, sample: cond, w: bst * 0.86 }); },
    });
    if (o.cap2) F2.setCaption(o.cap2);
    const ro = W.readouts(fig);
    const rN = W.readout('这一档的点数', { parent: ro, color: 'green' });
    const rM = W.readout('这一档' + o.yName + '的平均', { parent: ro, color: 'gold' });
    const rA = W.readout('全部的平均', { parent: ro, color: 'blue' });
    const avgAll = o.pts.reduce((s, [, y]) => s + y, 0) / o.pts.length;
    function upd() {
      const b = inBand();
      cond = histOf(b);
      rN.set(String(b.length));
      rM.set(b.length ? o.fmtY(b.reduce((s, [, y]) => s + y, 0) / b.length) : '—');
      rA.set(o.fmtY(avgAll));
      p.request(); q.request();
    }
    upd();
    return { p, q, st };
  }

  Book.card({ id: 'd7-joint', chapter: 'vector', name: '联合分布', formula: 'p(i,j)=P(X=i,\\ Y=j),\\qquad \\sum_{i,j}p(i,j)=1', desc: '一对随机量一起取各种值的概率，排成一张表。关于 $(X,Y)$ 的任何事件都是表里的一片格子，概率是格子之和。连续时换成联合密度：概率 = 曲面下的体积。' });
  Book.card({ id: 'd7-marg', chapter: 'vector', name: '边缘与条件', formula: 'P(X=i)=\\sum_j p(i,j),\\qquad P(X=i\\mid Y=j)=\\frac{p(i,j)}{P(Y=j)}', desc: '边缘：按行（或按列）加起来，写在表的边上。条件：只看一列，再除以这一列的和——卷一的"切掉，再放大"。只知道两个边缘，一般定不出联合分布。' });
  Book.card({ id: 'd7-indep', chapter: 'vector', name: '随机变量的独立', formula: 'p(i,j)=P(X=i)\\,P(Y=j)\\quad\\text{对所有 }i,j', desc: '等价于：每个条件分布都等于边缘。独立的表由两个边缘相乘而得，每一行（列）都是同一组数按比例缩放。连续时 $f(x,y)=f_X(x)f_Y(y)$。' });
  Book.card({ id: 'd7-multi', chapter: 'vector', name: '多项分布', formula: 'P(N_1=n_1,\\dots,N_k=n_k)=\\frac{n!}{n_1!\\cdots n_k!}\\,p_1^{n_1}\\cdots p_k^{n_k}', desc: '$n$ 次独立试验、每次落进 $k$ 类之一时各类的计数。每个分量 $N_i\\sim B(n,p_i)$，但分量彼此不独立：它们加起来恒等于 $n$。64 场的胜、平、负场数就是一例。' });

  if (!document.getElementById('css-o7-vector')) {
    document.head.appendChild(el('style', { id: 'css-o7-vector', text: [
      '.o7-q .num-input { margin: .2em 0 .4em; }',
      '.o7-text { font: 500 15px/1.7 var(--serif, serif); letter-spacing: .08em; padding: 6px 12px; min-height: 2.2em; word-break: break-all; }',
      '.o7-text b { font-weight: 500; color: var(--gold); }',
    ].join('\n') }));
  }

  Book.chapter({
    id: "vector",
    title: "两个一起",
    subtitle: "随机向量",
    blurb: "两个随机量的联合分布：边缘、条件，以及独立的真正含义。",
    question: "比分是一对数。**主队进几个球，和客队进几个球，彼此独立吗？**",
    outro: "联合分布把两个随机量放在同一张表上。终章，我们用全部工具算那场 3:3。",
    scenes: [
      /* ================= 1 案例：比分矩阵 ================= */
      {
        id: 'scores', kind: 'case', tag: '体育', title: '比分矩阵',
        render(body, ctx) {
          const pred00 = NM * MODEL[0][0];
          const predDraw = NM * PR3.outcome(MODEL).draw;
          /* ---- 第一节：64 个比分 ---- */
          const s1 = L.split(body);
          let top = [0, 0];
          for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (EMP[i][j] > EMP[top[0]][top[1]]) top = [i, j];
          let un = [1, 0];
          for (let i = 0; i < 8; i++) for (let j = 0; j < i; j++) if (EMP[i][j] + EMP[j][i] > EMP[un[0]][un[1]] + EMP[un[1]][un[0]]) un = [i, j];
          U.paras(s1.text, [
            '2022 年卡塔尔世界杯踢了 ' + NM + ' 场。一场比赛的结果不是一个数，而是**一对数** $(\\cA{X},\\cB{Y})$：$\\cA X$ 是对阵表上先列出的那支队 90 分钟的进球，$\\cB Y$ 是后列的那支队的。',
            '右图把这 ' + NM + ' 对数摊在一张表上：第 $i$ 行、第 $j$ 列的格子写着有几场踢成 $i{:}j$。最多的一格是 ' + top[0] + ':' + top[1] + '，有 ' + EMP[top[0]][top[1]] + ' 场；不计先后，' + un[0] + ':' + un[1] + ' 有 ' + (EMP[un[0]][un[1]] + EMP[un[1]][un[0]]) + ' 场。紫框的对角线是平局，共 ' + DRAWS + ' 场。',
            SRC,
          ]);
          guessThen(s1.text, ctx, {
            id: 'v3.vector.zerozero',
            label: '第三章的模型：每队每场进球服从泊松分布，$\\lambda=' + LAM + '$。再假设两队的进球**互不影响**——' + NM + ' 场里应该有几场 0:0？（实际是 ' + EMP[0][0] + ' 场。）',
            min: 0, max: 16, step: 0.5, value: 8, fmt: v => U.fmt(v, 1) + ' 场', truth: pred00,
          }, v => [
            W.callout(null, { kind: 'key', title: '模型的答案', text: '$' + NM + '\\times e^{-\\lambda}\\times e^{-\\lambda}=' + NM + 'e^{-' + 2 * LAM + '}\\approx' + f2(pred00) + '$ 场。实际 ' + EMP[0][0] + ' 场，将近翻倍。' + (Math.abs(v - pred00) < 1 ? '你猜得很准。' : '') }),
            P('"互不影响"让我们把两个概率直接相乘。这一章要弄清楚：一对随机量的概率怎么写下来（**联合分布**），怎样从中读出单个的量（**边缘**）、"已知一个"时的另一个（**条件**），以及"互不影响"究竟是什么意思（**独立**）。'),
          ]);
          let view = 'data';
          const F = W.figure(s1.fig, { title: NM + ' 场的比分', legend: [['accent', '先列者 $X$'], ['green', '后列者 $Y$'], ['violet', '平局']] });
          const p = new Plot(F.body, {
            xmin: -0.75, xmax: 8.1, ymin: -0.75, ymax: 8.1, equal: true, height: 330, axes: false, grid: false,
            draw(p) {
              const pred = view === 'model';
              cells(p, {
                nr: 8, nc: 8, max: pred ? NM * MODEL[1][1] : 0, color: pred ? C().blue : C().gold,
                val: (i, j) => (pred ? NM * MODEL[i][j] : EMP[i][j]),
                text: (i, j, v) => (pred ? (v >= 0.05 ? f1(v) : '') : (v ? String(v) : '')),
                hl: (i, j) => (i === 0 && j === 0 ? C().accent : null),
              });
              p.label('X', -0.3, 7.95, { align: 'center', size: 12, math: true, color: C().accent });
              p.label('Y', 7.95, -0.3, { align: 'center', size: 12, math: true, color: C().green });
            },
          });
          const seg = W.seg([{ label: '实际（金）', value: 'data' }, { label: '独立泊松的预测（蓝）', value: 'model' }], { value: view, onChange: v => { view = v; p.request(); } });
          F.controls.append(seg);
          F.setCaption('预测 = ' + NM + ' × 两个泊松概率之积，$\\lambda=168/128=' + LAM + '$。朱框是 0:0。');
          const ro = W.readouts(s1.fig);
          W.readout('0:0 实际', { parent: ro, color: 'gold' }).set(EMP[0][0] + ' 场');
          W.readout('0:0 预测', { parent: ro, color: 'blue' }).set(f1(pred00) + ' 场');
          W.readout('平局 实际', { parent: ro, color: 'gold' }).set(DRAWS + ' 场');
          W.readout('平局 预测', { parent: ro, color: 'blue' }).set(f1(predDraw) + ' 场');

          /* ---- 第二节：迪克森—科尔斯修正 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '0:0 偏多不只是 2022 年的事。1997 年，迪克森与科尔斯用 1992–1995 年英格兰联赛与杯赛的比分拟合这个模型（"两队独立、各自泊松"最早由马厄 1982 年系统研究），发现低比分的平局比独立模型预测的多。',
            '他们的修正很朴素：只改左下角四个格子。乘上一个因子 $\\tau_\\rho(i,j)$，其余格子不动，再整体归一：',
          ]);
          W.keybox(s2.text, {
            title: '迪克森—科尔斯修正',
            tex: 'P(i,j)\\propto\\tau_\\rho(i,j)\\,\\cP{\\text{Pois}(i;\\lambda_1)\\,\\text{Pois}(j;\\lambda_2)},\\quad \\begin{aligned}&\\tau(0,0)=1-\\lambda_1\\lambda_2\\rho,&&\\tau(1,1)=1-\\rho\\\\&\\tau(0,1)=1+\\lambda_1\\rho,&&\\tau(1,0)=1+\\lambda_2\\rho\\end{aligned}',
            note: '$\\rho<0$ 时 0:0、1:1 变多，1:0、0:1 变少；$\\rho=0$ 就回到独立。',
          });
          U.paras(s2.text, [
            '拖动右图的 $\\rho$（示意）：0:0 能被拉向实际的 ' + EMP[0][0] + ' 场，可 1:1 也跟着变多——2022 年的 1:1 只有 ' + EMP[1][1] + ' 场，比独立模型预测的还少。',
            NM + ' 场太少，分不清哪些偏差是规律、哪些是运气。修正真正的依据是成千上万场联赛。它说明的是：**两队的进球并不完全独立**，联合分布不只是两个边缘的乘积。',
          ]);
          let rho = 0;
          const cats = ['0:0', '1:0 与 0:1', '1:1', '2:2 以上的平局'];
          const act = [EMP[0][0], EMP[1][0] + EMP[0][1], EMP[1][1], DRAWS - EMP[0][0] - EMP[1][1]];
          const predOf = M => { let hi = 0; for (let k = 2; k < M.length; k++) hi += M[k][k]; return [M[0][0], M[1][0] + M[0][1], M[1][1], hi].map(v => v * NM); };
          let pr = predOf(MODEL);
          const F2 = W.figure(s2.fig, { title: '低比分：实际与模型', legend: [['gold', '2022 年实际'], ['blue', '模型预测']] });
          const q = new Plot(F2.body, {
            xmin: -0.6, xmax: 3.6, ymin: -2.4, ymax: 15, height: 300, axes: false, grid: false,
            draw(q) {
              const c = C();
              for (let y = 0; y <= 14; y += 2) { q.seg(-0.5, y, 3.5, y, { color: Theme.a(c.ink2, 0.12), width: 1, glow: false }); if (y % 4 === 0) q.label(String(y), -0.55, y, { size: 10, num: true, color: c.muted, align: 'right' }); }
              PR.bars(q, { xs: [0, 1, 2, 3], theory: pr, sample: act, w: 0.6 });
              cats.forEach((t, k) => { q.label(t, k, -1.1, { size: 11, color: c.ink2, align: 'center' }); q.label(f1(pr[k]), k + 0.33, pr[k], { size: 11, mono: true, color: c.blue, dy: -9 }); });
            },
          });
          const sl = W.slider({ label: '$\\rho$（示意）', min: -0.3, max: 0.1, step: 0.01, value: rho, color: 'violet', onInput: v => { rho = v; upd2(); } });
          F2.controls.append(sl);
          F2.setCaption('$\\lambda_1=\\lambda_2=' + LAM + '$；纵轴是 ' + NM + ' 场里的场数。');
          const ro2 = W.readouts(s2.fig);
          const r00 = W.readout('0:0 预测', { parent: ro2, color: 'blue' });
          const r11 = W.readout('1:1 预测', { parent: ro2, color: 'blue' });
          const rD = W.readout('平局预测（实际 ' + DRAWS + '）', { parent: ro2, color: 'violet' });
          function upd2() {
            const M = PR3.dixonColes(LAM, LAM, rho, 16);
            pr = predOf(M);
            r00.set(f1(pr[0]) + ' 场'); r11.set(f1(pr[2]) + ' 场'); rD.set(f1(NM * PR3.outcome(M).draw) + ' 场');
            q.request();
          }
          upd2();
        },
      },

      /* ================= 2 讲解：联合分布表 ================= */
      {
        id: 'joint', kind: 'lesson', title: '联合分布表',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '问"平局的概率""两队都进球的概率"，要的不是某一队进几球，而是这一对数**一起**取各种值的概率。' });
          U.paras(text, [
            '把所有可能的 $(i,j)$ 排成一张表，每格写上 $P(\\cA X=i,\\ \\cB Y=j)$，就是随机向量 $(X,Y)$ 的**联合分布**。每格都不小于 0，全部加起来是 1。',
          ]);
          W.keybox(text, {
            title: '联合分布',
            tex: 'p(i,j)=P(\\cA{X}=i,\\ \\cB{Y}=j),\\qquad P\\big((X,Y)\\in D\\big)=\\sum_{(i,j)\\in D}p(i,j)',
            note: '关于比分的任何事件都是表里的一片格子，概率就是这些格子之和。',
          });
          U.paras(text, [
            '右图用两个泊松相乘来填表（这是"独立"的模型，第四幕再审视它）。选一个事件（金框；表只画到 5 球，6 球以上的格子也算在概率里）：平局是紫框的对角线，先列者获胜是对角线上方的三角，"两队都进球"是去掉第 0 行和第 0 列。',
            '连续的情形，表换成**联合密度** $f(x,y)\\ge0$：概率是曲面下面的体积，$P((X,Y)\\in D)=\\iint_D f(x,y)\\,dx\\,dy$。回看《瞬息》卷二：面积是积分，这里只是多了一个方向。第十幕会看到二维正态。',
          ]);
          let l1 = 1.3, l2 = 1.3, ev = 'draw';
          const EV = {
            draw: { label: '平局', f: (i, j) => i === j },
            win: { label: '先列者胜', f: (i, j) => i > j },
            over: { label: '共 ≥3 球', f: (i, j) => i + j >= 3 },
            btts: { label: '都进球', f: (i, j) => i > 0 && j > 0 },
          };
          let M = PR3.scoreMatrix(l1, l2, 16);
          const F = W.figure(fig, { title: '比分矩阵', legend: [['accent', '$X$'], ['green', '$Y$'], ['gold', '事件']] });
          const p = new Plot(F.body, {
            xmin: -0.8, xmax: 6.1, ymin: -0.8, ymax: 6.1, equal: true, height: 320, axes: false, grid: false,
            draw(p) {
              PR3.matrix(p, M, { n: 6 });
              const f = EV[ev].f;
              for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (f(i, j)) p.rect(j + 0.04, i + 0.04, 0.86, 0.86, { color: C().gold, width: 2, glow: false });
            },
          });
          const seg = W.seg(Object.keys(EV).map(k => ({ label: EV[k].label, value: k })), { value: ev, onChange: v => { ev = v; upd(); ctx.award('d7-joint'); } });
          const s1 = W.slider({ label: '$\\lambda_1$', min: 0.3, max: 3, step: 0.05, value: l1, color: 'accent', onInput: v => { l1 = v; upd(); ctx.award('d7-joint'); } });
          const s2 = W.slider({ label: '$\\lambda_2$', min: 0.3, max: 3, step: 0.05, value: l2, color: 'green', onInput: v => { l2 = v; upd(); ctx.award('d7-joint'); } });
          F.controls.append(seg, s1, s2);
          const ro = W.readouts(fig);
          const rE = W.readout('事件的概率', { parent: ro, color: 'gold' });
          const rD = W.readout('最可能的比分', { parent: ro });
          function upd() {
            M = PR3.scoreMatrix(l1, l2, 16);
            let s = 0, t = 0, best = [0, 0];
            M.forEach((r, i) => r.forEach((v, j) => { if (EV[ev].f(i, j)) s += v; if (i < 6 && j < 6) t += v; if (v > M[best[0]][best[1]]) best = [i, j]; }));
            rE.set(pct(s, 1)); rD.set(best[0] + ':' + best[1] + '（' + pct(M[best[0]][best[1]], 1) + '）');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：边缘与条件 ================= */
      {
        id: 'marginal', kind: 'lesson', title: '边缘与条件',
        render(body, ctx) {
          /* ---- 第一节：行和与列和 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '有了整张表，只关心一支队进几个球怎么办？把另一个量"取什么都行"的格子加起来。' });
          U.paras(s1.text, [
            '"$X=i$"这件事被 $Y$ 的取值切成互不相交的几块 $\\{X=i,Y=0\\},\\{X=i,Y=1\\},\\dots$，概率相加（卷二的可加性）。所以 $P(\\cA X=i)$ 是第 $i$ 行之和。',
          ]);
          W.keybox(s1.text, {
            title: '边缘分布',
            tex: 'P(\\cA{X}=i)=\\sum_j p(i,j),\\qquad P(\\cB{Y}=j)=\\sum_i p(i,j)',
            note: '和写在表的边上（margin），所以叫边缘分布。',
          });
          U.paras(s1.text, [
            '右图是 2022 年的 ' + NM + ' 场。点一个格子：它所在的行和、列和亮起来。先列的队平均每场进 ' + f2(meanX) + ' 球，后列的 ' + f2(meanY) + ' 球——两个边缘并不一样。',
            '反过来却不行：只知道两个边缘，一般**定不出**联合分布。同样的行和、列和，可以填出许多张不同的表；本幕之后的长镜头会看到这一点。',
          ]);
          let sel = [1, 0];
          const F = W.figure(s1.fig, { title: '行和与列和（场数）', legend: [['accent', '$X$ 的边缘'], ['green', '$Y$ 的边缘'], ['gold', '场数']] });
          const NR = 8, NC = 5;
          const p = new Plot(F.body, {
            xmin: -0.75, xmax: NC + 1.6, ymin: -0.75, ymax: NR + 1.4, equal: true, height: 340, axes: false, grid: false,
            draw(p) {
              const c = C();
              cells(p, { nr: NR, nc: NC, val: (i, j) => EMP[i][j], text: (i, j, v) => (v ? String(v) : '·'),
                hl: (i, j) => (i === sel[0] && j === sel[1] ? c.gold : null) });
              p.rect(-0.02, sel[0] + 0.01, NC + 1.3, 0.98, { color: Theme.a(c.accent, 0.8), width: 1.6, glow: false });
              p.rect(sel[1] + 0.01, -0.02, 0.98, NR + 1.3, { color: Theme.a(c.green, 0.8), width: 1.6, glow: false });
              for (let i = 0; i < NR; i++) { p.rect(NC + 0.25, i + 0.08, Math.max(0.02, EX[i] / 20), 0.84, { fill: Theme.a(c.accent, i === sel[0] ? 0.75 : 0.3), stroke: false }); p.label(String(EX[i]), NC + 0.32, i + 0.5, { size: 11, mono: true, color: c.ink }); }
              for (let j = 0; j < NC; j++) { p.rect(j + 0.08, NR + 0.2, 0.84, Math.max(0.02, EY[j] / 24), { fill: Theme.a(c.green, j === sel[1] ? 0.75 : 0.3), stroke: false }); p.label(String(EY[j]), j + 0.5, NR + 0.5, { size: 11, mono: true, color: c.ink, align: 'center' }); }
              p.label('行和', NC + 0.8, -0.3, { size: 10, color: c.accent, align: 'center' });
              p.label('列和', -0.3, NR + 0.5, { size: 10, color: c.green, align: 'center' });
            },
          });
          p.pointer({ down: (x, y) => { const i = Math.floor(y), j = Math.floor(x); if (i >= 0 && i < NR && j >= 0 && j < NC) { sel = [i, j]; upd(); ctx.award('d7-marg'); } } });
          F.setCaption('后列的队没有超过 4 球的，表只画到第 4 列。' + SRC);
          const ro = W.readouts(s1.fig);
          const rC = W.readout('选中的格子', { parent: ro, color: 'gold' });
          const rX = W.readout('$P(X=i)$', { parent: ro, color: 'accent' });
          const rY = W.readout('$P(Y=j)$', { parent: ro, color: 'green' });
          function upd() {
            const [i, j] = sel;
            rC.set(i + ':' + j + '，' + EMP[i][j] + ' 场');
            rX.setLabel('$P(X=' + i + ')$'); rY.setLabel('$P(Y=' + j + ')$');
            rX.set(EX[i] + '/' + NM + ' = ' + pct(EX[i] / NM, 1));
            rY.set(EY[j] + '/' + NM + ' = ' + pct(EY[j] / NM, 1));
            p.request();
          }
          upd();

          /* ---- 第二节：只看一列 ---- */
          const s2 = L.split(body);
          W.why(s2.text, { text: '"已知后列的队进了 1 球，先列的队进几球？"——已知 $Y$，就只看表里的一列。' });
          U.paras(s2.text, [
            '固定 $\\cB{Y=j}$，其余的列都不可能了。这一列加起来是 $P(Y=j)$，不是 1；除以它，就得到一个新的分布——**条件分布**。这正是卷一第五章的"切掉，再放大"。',
          ]);
          W.keybox(s2.text, {
            title: '条件分布',
            tex: 'P(\\cA{X}=i\\mid \\cB{Y}=j)=\\frac{p(i,j)}{P(\\cB{Y}=j)}',
            note: '对固定的 $j$，它关于 $i$ 加起来是 1：一列，重新归一。',
          });
          U.paras(s2.text, [
            '右图选一列。金色是 2022 年这一列里各种 $X$ 的比例，蓝色轮廓是 $X$ 的边缘分布（全部 ' + NM + ' 场）。如果两队进球互不影响，每一列的形状都该和边缘差不多。',
            '可每一列只有十几、二十几场，比例摆动很大：凭这张表，既看不出明显的相依，也证明不了独立。',
          ]);
          let jj = 1;
          const margX = EX.map(v => v / NM);
          const F2 = W.figure(s2.fig, { title: '已知 $Y=j$ 时 $X$ 的分布', legend: [['gold', '这一列（2022）'], ['blue', '$X$ 的边缘']] });
          let cond = [];
          const q = new Plot(F2.body, {
            xmin: -0.6, xmax: 7.6, ymin: 0, ymax: 0.62, height: 280, xlabel: 'i', ylabel: '比例', grid: false, xstep: 1,
            draw(q) { PR.bars(q, { xs: U.range(8), theory: margX, sample: cond, w: 0.66 }); },
          });
          const segJ = W.seg([0, 1, 2, 3].map(j => ({ label: '$Y=' + j + '$', value: j })), { value: jj, onChange: v => { jj = v; upd2(); ctx.award('d7-marg'); } });
          F2.controls.append(segJ);
          const ro2 = W.readouts(s2.fig);
          const rn = W.readout('这一列的场数', { parent: ro2, color: 'green' });
          const r0 = W.readout('$P(X=0\\mid Y=j)$', { parent: ro2, color: 'gold' });
          const rm = W.readout('这一列 $X$ 的平均', { parent: ro2, color: 'gold' });
          function upd2() {
            const n = EY[jj];
            cond = U.range(8).map(i => (n ? EMP[i][jj] / n : 0));
            rn.set(n + ' 场');
            r0.setLabel('$P(X=0\\mid Y=' + jj + ')$');
            r0.set(EMP[0][jj] + '/' + n + ' = ' + pct(cond[0], 0));
            rm.set(f2(cond.reduce((s, v, i) => s + v * i, 0)) + ' 球');
            q.request();
          }
          upd2();
        },
      },

      /* ================= 5 讲解：随机变量的独立 ================= */
      {
        id: 'indep', kind: 'lesson', title: '随机变量的独立',
        render(body, ctx) {
          const s1 = L.split(body);
          W.why(s1.text, { text: '卷一说，事件独立是 $P(A\\cap B)=P(A)P(B)$。两个随机量能取很多值，"互不影响"要对**每一对**取值都成立。' });
          W.keybox(s1.text, {
            title: '随机变量的独立',
            tex: 'P(\\cA{X}=i,\\ \\cB{Y}=j)=P(\\cA{X}=i)\\,P(\\cB{Y}=j)\\quad\\text{对所有 } i,j',
            note: '等价地：每个条件分布 $P(X=\\cdot\\mid Y=j)$ 都等于边缘 $P(X=\\cdot)$——知道 $Y$ 不改变 $X$ 的分布。连续时换成密度：$f(x,y)=f_X(x)\\,f_Y(y)$。',
          });
          U.paras(s1.text, [
            '用表来看：独立的表由两个边缘相乘而得，每一列都是同一组数按比例缩放。第一幕的"独立泊松模型"就是这样一张表。',
            '怎样会不独立？一种常见的写法：有一部分进球来自两队**共有**的因素（这场比赛整体更开放）。设 $X=A+S$，$Y=B+S$，$A$、$B$、$S$ 是独立的泊松，平均分别是 $\\lambda-\\mu$、$\\lambda-\\mu$、$\\mu$。',
            '拖动右图的 $\\mu$（示意）。两个边缘始终是 $\\text{Pois}(\\lambda)$（第三章：独立泊松之和仍是泊松），纹丝不动；联合分布却变了：对角线附近变亮，各列的条件分布开始随 $j$ 移动。',
          ]);
          let mu = 0, jj = 2, touched = false;
          let M = bivPois(LAM, mu, 14);
          const pois = PR3.poisPmf(LAM, 8);
          const F = W.figure(s1.fig, { title: '联合分布（示意模型）', legend: [['accent', '$X$'], ['green', '$Y$'], ['blue', '概率']] });
          const p = new Plot(F.body, {
            xmin: -0.8, xmax: 6.1, ymin: -0.8, ymax: 6.1, equal: true, height: 290, axes: false, grid: false,
            draw(p) {
              PR3.matrix(p, M, { n: 6 });
              p.rect(jj + 0.02, -0.02, 0.92, 6, { color: C().green, width: 2, glow: false });
            },
          });
          const sl = W.slider({ label: '共有部分 $\\mu$', min: 0, max: 1, step: 0.02, value: mu, color: 'violet', onInput: v => { mu = v; touched = true; upd(); } });
          F.controls.append(sl);
          const F2 = W.figure(s1.fig, { title: '已知 $Y=j$：条件分布 vs 边缘', legend: [['green', '条件分布'], ['blue', '边缘 $\\text{Pois}(\\lambda)$']] });
          let cond = [];
          const q = new Plot(F2.body, {
            xmin: -0.6, xmax: 6.6, ymin: 0, ymax: 0.62, height: 200, xlabel: 'i', ylabel: '', grid: false, xstep: 1,
            draw(q) { PR.bars(q, { xs: U.range(7), theory: pois.slice(0, 7), sample: cond, w: 0.66, sColor: C().green }); },
          });
          const segJ = W.seg([0, 1, 2, 3].map(j => ({ label: '$Y=' + j + '$', value: j })), { value: jj, onChange: v => { jj = v; upd(); } });
          F2.controls.append(segJ);
          const ro = W.readouts(s1.fig);
          const r00 = W.readout('$P(0{:}0)$', { parent: ro, color: 'blue' });
          const rpp = W.readout('$P(X=0)\\,P(Y=0)$', { parent: ro, color: 'violet' });
          const rDr = W.readout('平局', { parent: ro });
          function upd() {
            M = bivPois(LAM, mu, 14);
            const pj = M.reduce((s, r) => s + r[jj], 0);
            cond = U.range(7).map(i => M[i][jj] / pj);
            r00.set(pct(M[0][0], 1)); rpp.set(pct(pois[0] * pois[0], 1)); rDr.set(pct(PR3.outcome(M).draw, 1));
            if (touched && mu === 0) ctx.award('d7-indep');
            p.request(); q.request();
          }
          upd();

          const s2 = L.split(body);
          U.paras(s2.text, [
            '回到本章扉页的问题：**两队的进球独立吗？**',
            '2022 年的 ' + NM + ' 场，经验表与两个边缘之积差得不多，0:0 是最显眼的例外。' + NM + ' 场的数据不足以下结论；几千场联赛的数据说：**近似独立，但不完全**——低比分处有系统的偏离，这正是迪克森—科尔斯修正项的来历。',
            '右图把 2022 年的表和"边缘之积"逐格相减：金色是实际比独立的预测多，蓝色是少。大多数格子只差一两场。',
          ]);
          W.quiz(s2.text, {
            q: '一张联合分布表里，有一格是 0，而它所在的那一行、那一列的和都大于 0。$X$ 与 $Y$：',
            options: ['一定独立', '一定不独立', '无法判断'], answer: 1, cols: 3,
            explain: '独立要求这一格等于行和 × 列和 > 0。表里出现这样的"空格"，就一定不独立——下一幕的两颗骰子就是这样。',
            onResult: () => ctx.award('d7-indep'),
          });
          const F3 = W.figure(s2.fig, { title: '实际 − 边缘之积（场数）', legend: [['gold', '多于独立的预测'], ['blue', '少于']] });
          const D = U.range(6).map(i => U.range(5).map(j => EMP[i][j] - EX[i] * EY[j] / NM));
          new Plot(F3.body, {
            xmin: -0.75, xmax: 5.4, ymin: -0.75, ymax: 6.3, equal: true, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
                const d = D[i][j];
                p.rect(j + 0.03, i + 0.03, 0.94, 0.94, { fill: Theme.a(d > 0 ? c.gold : c.blue, Math.min(0.85, 0.08 + Math.abs(d) / 3.2)), stroke: false });
                if (i === j) p.rect(j + 0.03, i + 0.03, 0.94, 0.94, { color: Theme.a(c.violet, 0.8), width: 1.2, glow: false });
                p.label((d > 0 ? '+' : d < 0 ? '−' : '') + U.fmt(Math.abs(d), 1, { fixed: true }), j + 0.5, i + 0.5, { size: 11, mono: true, align: 'center', color: c.ink });
              }
              for (let i = 0; i < 6; i++) p.label(String(i), -0.3, i + 0.5, { align: 'center', size: 11, num: true, color: c.accent });
              for (let j = 0; j < 5; j++) p.label(String(j), j + 0.5, -0.3, { align: 'center', size: 11, num: true, color: c.green });
            },
          });
          F3.setCaption('边缘之积 = 行和 × 列和 ÷ ' + NM + '。0:0 多出 ' + f1(D[0][0]) + ' 场。');
        },
      },

      /* ================= 6 趣题：两颗骰子的最大与最小 ================= */
      {
        id: 'maxmin', kind: 'puzzle', title: '两颗骰子的最大与最小',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '掷两颗骰子，记 $\\cA{U}$ = 较小的点数，$\\cB{V}$ = 较大的点数（两颗相同时都等于它）。$(U,V)$ 的联合分布是什么？$U$ 和 $V$ 独立吗？',
          ]);
          W.quiz(text, {
            q: '$U$（较小）与 $V$（较大）独立吗？',
            options: ['独立', '不独立'], answer: 1, cols: 2,
            explain: '$P(U=6,\\ V=1)=0$——小的不可能比大的大；可 $P(U=6)\\,P(V=1)=\\tfrac1{36}\\times\\tfrac1{36}>0$。表里有一个"不该空的空格"，就一定不独立。',
          });
          U.paras(text, [
            '数格子：$u<v$ 时有两种掷法（$(u,v)$ 与 $(v,u)$），概率 $\\tfrac2{36}$；$u=v$ 只有一种，$\\tfrac1{36}$；$u>v$ 不可能。',
          ]);
          W.keybox(text, {
            title: '最小与最大',
            tex: 'P(\\cA U=u,\\cB V=v)=\\begin{cases}2/36,&u<v\\\\1/36,&u=v\\\\0,&u>v\\end{cases}\\qquad P(\\cB V=v)=\\frac{2v-1}{36},\\ \\ P(\\cA U=u)=\\frac{13-2u}{36}',
            note: '边缘：较大的点数偏向 6（$P(V=6)=11/36$），较小的偏向 1。',
          });
          U.paras(text, [
            '右图横轴是较小的 $U$，纵轴是较大的 $V$。掷骰子：每一格的金色是频率，蓝色数字是理论值（单位 1/36），对角线下方全是 0；两边的条是边缘的频率。',
          ]);
          const cnt = U.range(7).map(() => new Array(7).fill(0));
          let N = 0, seed = 7;
          let r = PR.rng(seed);
          const F = W.figure(fig, { title: '$(U,V)$ 的联合分布', legend: [['accent', '$U$ 较小'], ['green', '$V$ 较大'], ['gold', '频率'], ['blue', '理论']] });
          const p = new Plot(F.body, {
            xmin: -0.8, xmax: 7.9, ymin: -0.8, ymax: 7.7, equal: true, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let u = 1; u <= 6; u++) for (let v = 1; v <= 6; v++) {
                const x = u - 1, y = v - 1, th = u < v ? 2 : u === v ? 1 : 0, fr = N ? cnt[u][v] / N : 0;
                p.rect(x + 0.03, y + 0.03, 0.94, 0.94, { fill: Theme.a(c.gold, fr > 0 ? 0.1 + 0.8 * Math.min(1, fr * 18) : 0.03), color: th ? Theme.a(c.blue, 0.7) : Theme.a(c.ink2, 0.2), width: 1, glow: false });
                p.label(th ? th + '' : '0', x + 0.5, y + 0.5, { size: 12, mono: true, align: 'center', color: th ? c.blue : c.muted });
              }
              for (let k = 1; k <= 6; k++) {
                p.label(String(k), k - 0.5, -0.35, { size: 11, num: true, align: 'center', color: c.accent });
                p.label(String(k), -0.35, k - 0.5, { size: 11, num: true, align: 'center', color: c.green });
                const fu = N ? cnt[k].reduce((s, x) => s + x, 0) / N : 0;
                let fv = 0; if (N) for (let u = 1; u <= 6; u++) fv += cnt[u][k] / N;
                p.rect(k - 0.92, 6.15, 0.84, Math.max(0.01, fu * 4), { fill: Theme.a(c.accent, 0.6), stroke: false });
                p.rect(k - 0.92, 6.15, 0.84, (13 - 2 * k) / 36 * 4, { color: c.blue, width: 1.2, glow: false });
                p.rect(6.15, k - 0.92, Math.max(0.01, fv * 4), 0.84, { fill: Theme.a(c.green, 0.6), stroke: false });
                p.rect(6.15, k - 0.92, (2 * k - 1) / 36 * 4, 0.84, { color: c.blue, width: 1.2, glow: false });
              }
              p.label('U', 6.6, -0.35, { size: 13, math: true, color: c.accent });
              p.label('V', -0.35, 6.9, { size: 13, math: true, color: c.green, align: 'center' });
            },
          });
          const sim = PR.simPanel(F.controls, {
            steps: [1, 10, 100, 10000], verb: '掷',
            onStep: n => { for (let k = 0; k < n; k++) { const a = 1 + r.int(6), b = 1 + r.int(6); cnt[Math.min(a, b)][Math.max(a, b)]++; } N += n; upd(); },
            onReset: () => { cnt.forEach(row => row.fill(0)); N = 0; seed = PR.seed(); r = PR.rng(seed); upd(); },
          });
          const ro = W.readouts(fig);
          const rN = W.readout('掷了', { parent: ro, color: 'gold' });
          const rV = W.readout('$P(V=6)$ 频率（理论 11/36≈0.306）', { parent: ro, color: 'green' });
          function upd() {
            rN.set(PR.big(N) + ' 次');
            let v6 = 0; for (let u = 1; u <= 6; u++) v6 += cnt[u][6];
            rV.set(N ? f3(v6 / N) : '—');
            p.request();
          }
          upd();
          void sim;
        },
      },

      /* ================= 7 应用 · 流行病学：吸烟与肺癌 ================= */
      {
        id: 'dollhill', kind: 'world', tag: '流行病学', title: '吸烟与肺癌',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const a = 647, b = 2, c0 = 622, d = 27, n = 649;     // 男性：病例 吸烟 / 不吸烟；对照 吸烟 / 不吸烟
          const OR = a * d / (b * c0);
          U.paras(text, [
            '1950 年，多尔与希尔在《英国医学杂志》发表了一项**病例对照研究**：在伦敦 20 家医院里，为每个肺癌病人配一个同性别、年龄相近、同一家医院的非肺癌病人作对照，然后问他们吸不吸烟。',
            '男性的结果是一张 2×2 的表：' + n + ' 个肺癌病人里，吸烟的 ' + a + ' 人、不吸烟的 ' + b + ' 人；' + n + ' 个对照里，吸烟的 ' + c0 + ' 人、不吸烟的 ' + d + ' 人。',
            '这张表是这批人里 (组别, 吸不吸烟) 的联合分布。但**组别的边缘是研究者定下的**：每个病人配一个对照，各占一半，不是人群里肺癌的比例。',
            '所以能读的是按组别的条件分布：$P(\\text{不吸烟}\\mid\\text{肺癌})=' + b + '/' + n + '\\approx' + PR.pctTex(b / n, 1) + '$，$P(\\text{不吸烟}\\mid\\text{对照})=' + d + '/' + n + '\\approx' + PR.pctTex(d / n, 1) + '$。若吸烟与肺癌无关，两组的条件分布应该一样。',
          ]);
          W.quiz(text, {
            q: '从这张表能直接读出"吸烟的男性得肺癌的比例"吗？',
            options: ['能：$647/(647+622)$', '不能'], answer: 1, cols: 2,
            explain: '那是另一个方向的条件分布，要用人群里肺癌的比例（边缘），而这张表的边缘是按 1:1 配出来的。流行病学改用**比值比**：$\\frac{' + a + '\\times' + d + '}{' + b + '\\times' + c0 + '}\\approx' + U.fmt(OR, 0) + '$，它不受这个人为边缘的影响（卷一第七章的赔率）。',
          });
          U.paras(text, [
            '只有 2 个不吸烟的病人，会不会是运气？右图假设两者无关：' + (b + d) + ' 个不吸烟者随机落进 ' + 2 * n + ' 人里，数一数有几个落在病例组。',
          ]);
          const tot = 2 * n, K = b + d;
          const LF = [0]; for (let i = 1; i <= tot; i++) LF[i] = LF[i - 1] + Math.log(i);
          const lC = (N, k) => LF[N] - LF[k] - LF[N - k];
          const theo = U.range(K + 1).map(k => Math.exp(lC(K, k) + lC(tot - K, n - k) - lC(tot, n)));   // 超几何（用对数算，避免溢出）
          const hist = new Array(K + 1).fill(0);
          let N = 0, low = 0, seed = 1950, job = null;
          let rr = PR.rng(seed);
          const F = W.figure(fig, { title: '若无关：病例组里的不吸烟者', legend: [['gold', '模拟'], ['blue', '理论（超几何）'], ['accent', '实际 2 人']] });
          const p = new Plot(F.body, {
            xmin: -0.8, xmax: K + 0.8, ymin: 0, ymax: 0.17, height: 270, xlabel: '病例组里不吸烟的人数', ylabel: '比例', grid: false, xstep: 5,
            draw(p) {
              const c = C();
              PR.bars(p, { xs: U.range(K + 1), theory: theo, sample: N ? hist.map(h => h / N) : null, w: 0.72 });
              p.seg(b, 0, b, 0.15, { color: c.accent, width: 2, dash: [4, 3], glow: false });
              p.label('实际：2', b + 0.3, 0.155, { size: 11, color: c.accent });
            },
          });
          const one = () => { let k = 0, left = K, pool = tot, cases = n; for (let s = 0; s < tot && left > 0; s++) { if (rr() < left / pool) { left--; if (s < cases) k++; } pool--; } return k; };
          PR.simPanel(F.controls, {
            steps: [1, 100, 10000], verb: '重抽',
            onStep: m => {
              if (job) job.cancel();
              job = PR3.batch(m, 500, (k, cnt) => { for (let t = 0; t < cnt; t++) { const x = one(); hist[x]++; if (x <= b) low++; } N += cnt; upd(); }, () => { job = null; });
            },
            onReset: () => { if (job) job.cancel(); job = null; hist.fill(0); N = 0; low = 0; seed = PR.seed(); rr = PR.rng(seed); upd(); },
          });
          let pLow = 0; for (let k = 0; k <= b; k++) pLow += theo[k];
          text.appendChild(P('若无关，病例组平均会有 ' + f1(K / 2) + ' 个不吸烟者；只有 2 个或更少的概率约 $' + PR.sci(pLow, 1) + '$（超几何分布）。模拟一万次也难碰上一次。'));
          const ro = W.readouts(fig);
          const rN = W.readout('重抽', { parent: ro, color: 'gold' });
          const rL = W.readout('其中 ≤ 2 人', { parent: ro, color: 'accent' });
          function upd() { rN.set(PR.big(N) + ' 次'); rL.set(low + ' 次'); p.request(); }
          upd();
        },
      },

      /* ================= 8 应用 · 互联网：看过 A 的人也看过 B ================= */
      {
        id: 'recsys', kind: 'world', tag: '互联网', title: '看过 A 的人也看过 B',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '"看过这部剧的人也看过……"背后是一张共现表：所有用户里，"看没看 A"与"看没看 B"的联合分布。',
            '推荐用的是条件概率 $P(\\cB B\\mid\\cA A)$。它高，不一定说明 A、B 有关：B 若本来就人人都看，$P(B\\mid A)$ 自然高。',
            '把它和 $P(B)$ 比一比。比值 $\\dfrac{P(A\\cap B)}{P(A)P(B)}=\\dfrac{P(B\\mid A)}{P(B)}$ 叫**提升度**（lift）：等于 1 正是独立；远大于 1，"看过 A"才真带来了信息。',
            '亚马逊 2003 年公开的"物品对物品"协同过滤（林登、史密斯、约克，《IEEE 互联网计算》）就是从"买了这件的人还买了什么"这类共现统计出发的。右图是示意数据：一万个用户，热门综艺 60% 的人看过，科幻剧 20%，科幻片 15%，纪录片 10%。选一对看面积图。',
          ]);
          const PB = { H: 0.6, S: 0.2, M: 0.15, D: 0.1 };
          const NAME = { H: '综艺', S: '科幻剧', M: '科幻片', D: '纪录片' };
          const PAIRS = [
            { a: 'S', b: 'M', bA: 0.45 }, { a: 'S', b: 'H', bA: 0.62 },
            { a: 'D', b: 'H', bA: 0.55 }, { a: 'D', b: 'M', bA: 0.3 },
          ];
          let k = 0;
          const cur = () => { const q = PAIRS[k]; const pA = PB[q.a], pB = PB[q.b]; return { pA, pB, bA: q.bA, bN: (pB - pA * q.bA) / (1 - pA), q }; };
          const F = W.figure(fig, { title: '共现：面积 = 用户比例（示意）', legend: [['accent', '看过 A'], ['green', '看过 B']] });
          const p = new Plot(F.body, {
            xmin: -0.12, xmax: 1.1, ymin: -0.16, ymax: 1.12, equal: true, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C(), s = cur();
              PR.square(p, { pA: s.pA, bA: s.bA, bN: s.bN, hl: ['AB'] });
              p.seg(0, s.pB, 1, s.pB, { color: Theme.a(c.green, 0.8), width: 1.2, dash: [5, 4], glow: false });
              p.label('A：' + NAME[s.q.a], s.pA / 2, 1.05, { size: 11, color: c.accent, align: 'center' });
              p.label('没看 A', s.pA + (1 - s.pA) / 2, 1.05, { size: 11, color: c.blue, align: 'center' });
              p.label('B：' + NAME[s.q.b], 0.5, -0.08, { size: 11, color: c.green, align: 'center' });
              p.label('虚线：P(B)', 1.0, s.pB, { size: 10, color: c.green, align: 'right', dy: -8 });
            },
          });
          const seg = W.seg(PAIRS.map((q, i) => ({ label: NAME[q.a] + ' → ' + NAME[q.b], value: i })), { value: k, onChange: v => { k = v; upd(); } });
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rC = W.readout('$P(B\\mid A)$', { parent: ro, color: 'accent' });
          const rB = W.readout('$P(B)$', { parent: ro, color: 'green' });
          const rL = W.readout('提升度', { parent: ro, color: 'violet' });
          function upd() {
            const s = cur();
            rC.set(pct(s.bA, 0)); rB.set(pct(s.pB, 0)); rL.set(f2(s.bA / s.pB));
            p.request();
          }
          upd();
          U.paras(text, [
            '"看过科幻剧的人 62% 也看过热门综艺"听上去很强，提升度却只有 1.03——几乎独立，推荐它等于没推荐。"科幻剧 → 科幻片"只有 45%，提升度却是 3。',
          ]);
        },
      },

      /* ================= 9 应用 · 信息论：相邻两个字 ================= */
      {
        id: 'bigram', kind: 'world', tag: '信息论', title: '相邻两个字',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const LM = PR2.toyLM, V = LM.V, voc = LM.vocab;
          const TP = U.range(V).map(a => LM.probs(a));
          let pi = LM.probs(-1).slice();
          for (let it = 0; it < 300; it++) { const nx = new Array(V).fill(0); for (let a = 0; a < V; a++) for (let b = 0; b < V; b++) nx[b] += pi[a] * TP[a][b]; pi = nx; }
          const J = TP.map((row, a) => row.map(v => pi[a] * v));
          let jmax = 0; J.forEach(r => r.forEach(v => { jmax = Math.max(jmax, v); }));
          U.paras(text, [
            '卷二的玩具语言模型（' + V + ' 个字）每次只看上一个字，给出下一个字的概率表——它本身就是一张**条件分布表** $P(\\text{下}=b\\mid\\text{上}=a)$。',
            '让它一直写下去，"上一个字"出现的比例会稳定下来（这里按模型精确算出）。两者相乘就是相邻两个字的**联合分布**：$P(\\text{上}=a,\\ \\text{下}=b)=P(\\text{上}=a)\\,P(b\\mid a)$。右上图是这张 ' + V + '×' + V + ' 的表，亮格是常见的字对。',
            '香农在 1948 年的《通信的数学理论》里做过同样的事：按英文字母的频率**独立地**抽字母，得到一串乱码；按"字母对"的统计（上一个字母决定下一个的条件分布）来抽，就开始有英文的样子。',
            '下面两个按钮比一比：只按边缘分布独立地抽 30 个字，和按条件分布一个接一个地写 30 个字。玩具模型里写进了"看书""星光""我们"这样的常用词，金色标出抽到的词：独立地抽，词几乎凑不出来。',
          ]);
          let a0 = LM.idx('三');
          const F = W.figure(fig, { title: '联合分布 $P(\\text{上}=a,\\ \\text{下}=b)$', legend: [['blue', '概率'], ['accent', '选中的"上一个字"']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 250, axes: false, grid: false,
            draw(p) {
              const c = C(), s = Math.min(p.W, p.H) - 10, cs = s / V, ox = (p.W - s) / 2, oy = 5;
              p.px(g => {
                for (let a = 0; a < V; a++) for (let b = 0; b < V; b++) {
                  g.fillStyle = Theme.a(c.blue, 0.05 + 0.9 * Math.sqrt(J[a][b] / jmax));
                  g.fillRect(ox + b * cs, oy + a * cs, cs - 0.3, cs - 0.3);
                }
                g.strokeStyle = c.accent; g.lineWidth = 1.6;
                g.strokeRect(ox - 1, oy + a0 * cs - 1, s + 2, cs + 2);
                g.fillStyle = c.muted; g.font = '11px sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle';
                g.fillText('上 ↓', ox - 4, oy + 6); g.textAlign = 'left'; g.fillText('下 →', ox + s + 4, oy + 6);
              });
              p.box = { ox, oy, cs };
            },
          });
          p.pointer({ down: (x, y) => { const B = p.box; if (!B) return; const py = p.Y(y), a = Math.floor((py - B.oy) / B.cs); if (a >= 0 && a < V) { a0 = a; upd(); } } });
          F.setCaption('点一行，选"上一个字"。行和 = 这个字的长期比例（边缘）。');
          const F2 = W.figure(fig, { title: '', legend: [['blue', '$P(b\\mid a)$'], ['violet', '边缘 $P(b)$']] });
          const head = F2.head.querySelector('.fig-title');
          let top = [];
          const q = new Plot(F2.body, {
            xmin: -0.6, xmax: 9.6, ymin: -0.07, ymax: 0.3, height: 170, axes: false, grid: false,
            draw(q) {
              const c = C();
              top.forEach((b, k) => {
                q.rect(k - 0.35, 0, 0.7, TP[a0][b], { fill: Theme.a(c.blue, 0.4), color: c.blue, width: 1.4, glow: false });
                q.seg(k - 0.42, pi[b], k + 0.42, pi[b], { color: c.violet, width: 2, glow: false });
                q.label(voc[b], k, -0.035, { size: 13, color: c.ink, align: 'center', serif: true });
              });
            },
          });
          const out = el('div', { class: 'o7-text' });
          F2.body.appendChild(out);
          const WORD = U.range(V).map(a => LM.logits(a).map(v => v >= LM.B - 1e-9));   // 模型里写进去的常用词（logit 取到上界）
          let eC = 0, eI = 0;
          for (let a = 0; a < V; a++) for (let b = 0; b < V; b++) if (WORD[a][b]) { eC += pi[a] * TP[a][b]; eI += pi[a] * pi[b]; }
          F2.setCaption('每 30 个字里成词的字对，平均：按条件写 ' + f1(29 * eC) + ' 个，独立地抽 ' + f2(29 * eI) + ' 个（按模型精确算）。');
          let seed = 48;
          const gen = mode => {
            const r = PR.rng(seed++);
            const seq = [];
            if (mode === 'ind') for (let t = 0; t < 30; t++) { let u = r(), b = 0; while (b < V - 1 && (u -= pi[b]) > 0) b++; seq.push(b); }
            else LM.generate(r, 30, {}, -1).forEach(b => seq.push(b));
            let html = '', words = 0;
            for (let t = 0; t < seq.length; t++) {
              if (t + 1 < seq.length && WORD[seq[t]][seq[t + 1]]) { html += '<b>' + U.esc(voc[seq[t]] + voc[seq[t + 1]]) + '</b>'; words++; t++; }
              else html += U.esc(voc[seq[t]]);
            }
            out.innerHTML = '<span class="muted">' + (mode === 'ind' ? '独立' : '条件') + '：</span>' + html;
            rW.set(words + ' 个（' + (mode === 'ind' ? '独立' : '条件') + '）');
          };
          F2.controls.append(W.btn('独立地抽 30 个字', () => gen('ind'), { small: true }), W.btn('按条件写 30 个字', () => gen('cond'), { small: true, kind: 'primary' }));
          const ro = W.readouts(fig);
          const rP = W.readout('上一个字的边缘', { parent: ro, color: 'violet' });
          const rT = W.readout('最可能的下一个字', { parent: ro, color: 'blue' });
          const rW = W.readout('成词的字对', { parent: ro, color: 'gold' });
          function upd() {
            top = U.range(V).sort((x, y) => TP[a0][y] - TP[a0][x]).slice(0, 10);
            head.innerHTML = U.md('已知上一个字是"' + voc[a0] + '"');
            rP.setLabel('$P(\\text{上}=\\text{' + voc[a0] + '})$');
            rP.set(pct(pi[a0], 1));
            rT.set(voc[top[0]] + '（' + pct(TP[a0][top[0]], 1) + '）');
            p.request(); q.request();
          }
          upd();
          gen('cond');
        },
      },

      /* ================= 10 讲解：二维正态 ================= */
      {
        id: 'bivnormal', kind: 'lesson', title: '二维正态',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '身高与体重、两个方向的定位误差：许多成对的连续量各自是钟形，合起来是一座"钟形的山"。' });
          U.paras(text, [
            '最重要的一种是**二维正态**。把两个量都标准化（均值 0、标准差 1，第五章）之后，它只剩一个参数 $\\rho$：',
          ]);
          W.keybox(text, {
            title: '二维标准正态',
            tex: 'f(x,y)=\\frac{1}{2\\pi\\sqrt{1-\\rho^2}}\\exp\\!\\Big(-\\frac{x^2-2\\rho xy+y^2}{2(1-\\rho^2)}\\Big),\\quad -1<\\rho<1',
            note: '$\\rho=0$ 时 $f(x,y)=\\varphi(x)\\varphi(y)$：两个独立的标准正态。',
          });
          U.paras(text, [
            '密度相同的点连成**椭圆**。$\\rho=0$ 时是圆；$\\rho$ 越接近 $\\pm1$，椭圆越扁、越斜。这一卷只把 $\\rho$ 当作**椭圆的倾斜**；它叫相关系数，含义留到卷四。',
            '右图里看三件事。一，两个边缘总是标准正态，与 $\\rho$ 无关。二，竖着切一刀（已知 $X=x$），$Y$ 的条件分布还是钟形：中心在 $\\rho x$，宽度缩成 $\\sqrt{1-\\rho^2}$。三，$\\rho=0$ 时这条钟形不随 $x$ 移动——在二维正态里，**$\\rho=0$ 就是独立**。',
          ]);
          const r = PR.rng(2022), N = 700;
          const Z = U.range(N).map(() => [r.normal(), r.normal()]);
          let rho = 0.6, x0 = 1;
          const F = W.figure(fig, { title: '二维正态：点云、等高线与切片', legend: [['gold', '700 个样本'], ['blue', '等高线'], ['green', '已知 $X=x$ 时 $Y$ 的密度']] });
          const p = new Plot(F.body, {
            xmin: -3.6, xmax: 3.6, ymin: -3.4, ymax: 3.4, equal: true, height: 340, xlabel: 'x', ylabel: 'y',
            draw(p) {
              const c = C(), s = Math.sqrt(1 - rho * rho);
              p.px(g => { g.fillStyle = Theme.a(c.gold, 0.55); Z.forEach(([z1, z2]) => { const x = z1, y = rho * z1 + s * z2; g.fillRect(p.X(x) - 1.6, p.Y(y) - 1.6, 3.2, 3.2); }); });
              [1, 2, 3].forEach(R => p.param(t => R * Math.cos(t), t => R * (rho * Math.cos(t) + s * Math.sin(t)), 0, 2 * Math.PI, { color: Theme.a(c.blue, 1 - 0.22 * R), width: 1.8, n: 160 }));
              p.seg(x0, -3.4, x0, 3.4, { color: Theme.a(c.green, 0.7), width: 1.2, dash: [4, 4], glow: false });
              const k = 2.2 * Math.min(1, s / 0.6);
              p.param(t => x0 + k * phi((t - rho * x0) / s) / s, t => t, -3.4, 3.4, { color: c.green, width: 2.2, n: 200 });
              p.dot(x0, rho * x0, { r: 4, color: c.green });
            },
          });
          p.handle({ get: () => [x0, -3.0], color: 'green', set: x => { x0 = Math.round(U.clamp(x, -2.8, 2.8) * 10) / 10; upd(); } });
          const sl = W.slider({ label: '倾斜 $\\rho$', min: -0.95, max: 0.95, step: 0.05, value: rho, color: 'violet', onInput: v => { rho = v; upd(); } });
          F.controls.append(sl);
          F.setCaption('拖动底部的绿点移动切片。三圈等高线是"马氏距离"1、2、3。');
          const ro = W.readouts(fig);
          const rx = W.readout('切片 $x$', { parent: ro, color: 'green' });
          const rc = W.readout('条件中心 $\\rho x$', { parent: ro, color: 'green' });
          const rw = W.readout('条件宽度 $\\sqrt{1-\\rho^2}$', { parent: ro, color: 'blue' });
          function upd() { rx.set(f1(x0)); rc.set(f2(rho * x0)); rw.set(f2(Math.sqrt(1 - rho * rho))); p.request(); }
          upd();
        },
      },

      /* ================= 11 应用 · 导航：地图上的蓝圈 ================= */
      {
        id: 'gps', kind: 'world', tag: '导航', title: '地图上的蓝圈',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const truth = 1 - Math.exp(-0.5);
          U.paras(text, [
            '手机地图上，你的位置是一个点，外面套着一个半透明的蓝圈。定位误差有东西、南北两个方向，是一个二维随机向量。',
            '常用的模型：两个方向的误差独立，都是均值 0、标准差 $\\sigma$ 的正态——上一幕 $\\rho=0$ 的二维正态，等高线是圆。',
          ]);
          guessThen(text, ctx, {
            id: 'v3.vector.circle',
            label: '以真实位置为圆心、半径 $\\sigma$ 画一个圆。定位点落在圆里的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.68, fmt: v => pct(v), truth,
          }, v => [
            W.callout(null, { kind: 'key', title: '答案', text: '$1-e^{-1/2}\\approx' + PR.pctTex(truth, 1) + '$，不是一维的 68%。' + (Math.abs(v - truth) < 0.05 ? '你猜得很准。' : '两个方向都要"不太偏"，落在圆里比落在一条带子里难。') }),
            P('距离 $R=\\sqrt{X^2+Y^2}$ 的分布可以算出来：$P(R\\le r)=1-e^{-r^2/(2\\sigma^2)}$（推导要用极坐标下的积分，这里用模拟验证）。'),
            P('所以蓝圈的半径怎么定义很要紧。安卓系统的文档把定位精度定义为 **68% 置信**的半径：按上式，它约是 $\\sqrt{-2\\ln0.32}\\,\\sigma\\approx1.51\\sigma$。导航与测绘常用的**圆概率误差**（CEP）是 50% 的半径：$\\sqrt{2\\ln2}\\,\\sigma\\approx1.18\\sigma$。'),
          ]);
          const N = 2000;
          let seed = 9, pts = [];
          const draw = () => { const r = PR.rng(seed); pts = U.range(N).map(() => [PR3.sampleNormal(r), PR3.sampleNormal(r)]); };
          draw();
          let R = 1;
          const F = W.figure(fig, { title: '2000 次定位（单位：$\\sigma$）', legend: [['gold', '圈内'], ['blue', '圈外'], ['accent', '真实位置']] });
          const p = new Plot(F.body, {
            xmin: -3.6, xmax: 3.6, ymin: -3.6, ymax: 3.6, equal: true, height: 330, xlabel: '东', ylabel: '北',
            draw(p) {
              const c = C();
              p.circle(0, 0, R, { fill: Theme.a(c.blue, 0.12), color: c.blue, width: 2 });
              p.px(g => pts.forEach(([x, y]) => { const ins = x * x + y * y <= R * R; g.fillStyle = ins ? Theme.a(c.gold, 0.85) : Theme.a(c.blue, 0.35); g.fillRect(p.X(x) - 1.4, p.Y(y) - 1.4, 2.8, 2.8); }));
              p.dot(0, 0, { r: 5, color: c.accent });
            },
          });
          p.handle({ get: () => [R, 0], color: 'blue', set: x => { R = Math.round(U.clamp(x, 0.1, 3.4) * 100) / 100; upd(); } });
          const btns = [['$1\\sigma$', 1], ['CEP', Math.sqrt(2 * Math.log(2))], ['68%', Math.sqrt(-2 * Math.log(0.32))], ['95%', Math.sqrt(-2 * Math.log(0.05))]];
          btns.forEach(([lab, v]) => F.controls.appendChild(W.btn(lab, () => { R = v; upd(); }, { small: true })));
          F.controls.appendChild(W.btn('再定位 2000 次', () => { seed = PR.seed(); draw(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rS = W.readout('圈内（模拟）', { parent: ro, color: 'gold' });
          const rT = W.readout('理论', { parent: ro, color: 'blue' });
          function upd() {
            const k = pts.filter(([x, y]) => x * x + y * y <= R * R).length;
            rT.setLabel('理论（$r=' + f2(R) + '\\sigma$）'); rS.set(pct(k / N, 1)); rT.set(pct(1 - Math.exp(-R * R / 2), 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用 · 遗传学：父母与子女的身高 ================= */
      {
        id: 'galton', kind: 'world', tag: '遗传学', title: '父母与子女的身高',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1886 年，高尔顿发表了 205 对父母、928 个成年子女的身高表（单位英寸）。为了把男女放在一起，他把女性的身高乘以 1.08；父母两人取平均，叫"中亲"。',
            '这是一张联合分布的频数表：行是中亲身高，列是子女身高。高尔顿注意到，把频数相近的格子连起来，是一圈圈近似的椭圆——上一幕二维正态的等高线。',
            '右图是按这个量级造的**示意**数据（928 个点，不是高尔顿的原表）。拖动绿条选一档中亲身高：下图金色是这一档子女的身高分布（条件分布），蓝色轮廓是全部子女的分布（边缘）。',
            '条件分布的中心跟着中亲移动，却移得慢：示意数据按高尔顿报告的比例，中亲高 3 英寸，子女平均只高约 2 英寸。他称之为"向平庸回归"——那是卷四的事。这里只看到：**知道一个，另一个的分布就变了**，所以两者不独立。',
          ]);
          const r = PR.rng(1886);
          const pts = U.range(928).map(() => { const m = PR3.sampleNormal(r, 68.3, 1.8); return [m, PR3.sampleNormal(r, 68.1 + (2 / 3) * (m - 68.3), 2.2)]; });
          bandFigs(fig, {
            pts, xr: [63, 74], yr: [60, 77], x0: 70, w: 1, snap: 0.5, bins: [60, 77, 1], ymax: 0.34, xstep: 2,
            t1: '中亲与子女（示意）', t2: '这一档中亲的子女', xl: '中亲', yl: '子女', ptLabel: '一个子女', yName: '子女',
            cap1: '单位：英寸。女性已乘 1.08。', fmtY: v => f1(v) + ' 英寸',
          });
        },
      },

      /* ================= 13 应用 · 商业：气温与冰激凌销量 ================= */
      {
        id: 'icecream', kind: 'world', tag: '商业', title: '气温与冰激凌销量',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一家冰激凌店记下 120 个夏日的最高气温 $T$ 和当天的销量 $S$（示意数据）。每天是一个点：这 120 个点画出的是 $(T,S)$ 联合分布的样子。',
            '拖动绿条，只看气温在某一档的日子：这些天的销量就是销量的**条件分布**。气温越高，条件分布整体往上走——知道气温，你对销量的估计就变了：两者不独立。',
            '散点本身不说明谁影响谁。热天冰激凌卖得多，游泳的人也多；把冰激凌销量和游泳馆的人数画在一起，它们同样一起涨，可谁也没让谁变多。相关与因果，留到卷四。',
          ]);
          const r = PR.rng(35);
          const pts = U.range(120).map(() => { const t = 18 + 18 * r(); return [t, Math.max(40, 200 + 26 * (t - 18) + PR3.sampleNormal(r, 0, 70))]; });
          bandFigs(fig, {
            pts, xr: [17, 37], yr: [0, 900], x0: 30, w: 4, snap: 0.5, bins: [50, 850, 100], ymax: 0.6, xstep: 200,
            t1: '120 天：气温与销量（示意）', t2: '这一档气温的销量', xl: '°C', yl: '销量', ptLabel: '一天', yName: '销量',
            cap1: '横轴是当天最高气温，纵轴是卖出的支数。', fmtY: v => U.fmt(v, 0) + ' 支',
          });
        },
      },

      /* ================= 14 悖论：两个都是正态，合起来却不是二维正态 ================= */
      {
        id: 'notbiv', kind: 'paradox', title: '两个正态，拼不成二维正态',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['$X$ 是标准正态，$Y$ 也是标准正态。$(X,Y)$ 一定是二维正态吗？']);
          W.quiz(text, {
            q: '两个边缘都是标准正态，联合分布：',
            options: ['一定是二维正态', '不一定'], answer: 1, cols: 2,
            explain: '边缘只是联合分布的"影子"。下面是一个反例。',
          });
          U.paras(text, [
            '构造：$X$ 是标准正态；再抛一枚公平硬币 $S=\\pm1$，与 $X$ 独立，令 $Y=SX$。',
            '$Y$ 是标准正态：钟形关于 0 对称，随机翻个面，分布不变。可 $(X,Y)$ 的点全落在两条对角线 $y=\\pm x$ 上——二维正态的山是一整片，不会只长在两条线上。',
            '还有两处破绽。$X+Y$ 有一半的机会恰好是 0（硬币为负时），它连连续分布都不是；而二维正态的任何线性组合都是正态（高观点一幕说明原因）。点云没有倾斜的方向，可 $X$、$Y$ 显然不独立：$|Y|=|X|$。',
            '所以"$\\rho=0$ 就独立"只对二维正态成立。**两个影子都是钟形，立在后面的可以是一座山，也可以是两堵墙。**',
          ]);
          const r = PR.rng(1937), N = 1500;
          const raw = U.range(N).map(() => [r.normal(), r() < 0.5 ? 1 : -1, r.normal()]);
          let mode = 'sx';
          const F = W.figure(fig, { title: '点云与两个边缘', legend: [['gold', '$(X,Y)$'], ['blue', '标准正态密度'], ['accent', '$X$ 的边缘'], ['green', '$Y$ 的边缘']] });
          const B = 0.3;
          const bins = U.range(24).map(k => -3.6 + k * B);
          const p = new Plot(F.body, {
            xmin: -5.2, xmax: 3.8, ymin: -5.2, ymax: 3.8, equal: true, height: 340, axes: false, grid: false,
            draw(p) {
              const c = C();
              const pts = raw.map(([x, s, z]) => [x, mode === 'sx' ? s * x : z]);
              p.rect(-3.6, -3.6, 7.2, 7.2, { color: Theme.a(c.ink2, 0.3), width: 1, glow: false });
              p.px(g => { g.fillStyle = Theme.a(c.gold, 0.5); pts.forEach(([x, y]) => g.fillRect(p.X(x) - 1.4, p.Y(y) - 1.4, 2.8, 2.8)); });
              const hx = new Array(24).fill(0), hy = new Array(24).fill(0);
              pts.forEach(([x, y]) => { const i = Math.floor((x + 3.6) / B), j = Math.floor((y + 3.6) / B); if (i >= 0 && i < 24) hx[i]++; if (j >= 0 && j < 24) hy[j]++; });
              const k = 3.2;
              bins.forEach((b0, i) => {
                const hX = hx[i] / N / B * k, hY = hy[i] / N / B * k;
                p.rect(b0 + 0.02, -3.75 - hX, B - 0.04, hX, { fill: Theme.a(c.accent, 0.6), stroke: false });
                p.rect(-3.75 - hY, b0 + 0.02, hY, B - 0.04, { fill: Theme.a(c.green, 0.6), stroke: false });
              });
              p.fn(x => -3.75 - k * phi(x), { color: c.blue, width: 1.8, from: -3.6, to: 3.6 });
              p.param(t => -3.75 - k * phi(t), t => t, -3.6, 3.6, { color: c.blue, width: 1.8 });
            },
          });
          const seg = W.seg([{ label: '$Y=SX$', value: 'sx' }, { label: '换成独立的 $Y$', value: 'ind' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(seg);
          F.setCaption('下方、左侧是两个边缘的直方图：两种情形一模一样。');
          const ro = W.readouts(fig);
          const r0 = W.readout('$X+Y=0$ 的比例', { parent: ro, color: 'gold' });
          const rA = W.readout('$|Y|=|X|$ 的比例', { parent: ro, color: 'gold' });
          function upd() {
            const pts = raw.map(([x, s, z]) => [x, mode === 'sx' ? s * x : z]);
            r0.set(pct(pts.filter(([x, y]) => Math.abs(x + y) < 1e-12).length / N, 1));
            rA.set(pct(pts.filter(([x, y]) => Math.abs(Math.abs(x) - Math.abs(y)) < 1e-12).length / N, 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 证明：边缘、独立与多项分布 ================= */
      {
        id: 'margproof', kind: 'proof', title: '边缘、独立与多项分布',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['三个结论：边缘是联合的和；独立的两种说法等价；多项分布的分量是二项分布，但彼此不独立。']);
          U.paras(text, [
            '**边缘 = 联合求和。** 事件 $\\{X=i\\}$ 是互不相交的 $\\{X=i,Y=j\\}$（$j=0,1,2,\\dots$）之并。由可数可加性（卷二），$P(X=i)=\\sum_j p(i,j)$。连续时同理：$f_X(x)=\\int f(x,y)\\,dy$。',
            '**独立的两种说法。** (a) 对任意集合 $A,B$，$P(X\\in A,Y\\in B)=P(X\\in A)P(Y\\in B)$；(b) 对所有 $i,j$，$p(i,j)=p_X(i)\\,p_Y(j)$。(a)⇒(b)：取 $A=\\{i\\}$，$B=\\{j\\}$。',
            '(b)⇒(a)：$P(X\\in A,Y\\in B)=\\sum_{i\\in A}\\sum_{j\\in B}p_X(i)p_Y(j)=\\Big(\\sum_{i\\in A}p_X(i)\\Big)\\Big(\\sum_{j\\in B}p_Y(j)\\Big)$。乘积的和拆成和的乘积，靠的正是每一格都能分解。',
            '**多项分布。** $n$ 次独立试验，每次落进 $k$ 类之一，概率 $p_1,\\dots,p_k$。指定"哪几次落进哪一类"的一种排法，概率是 $p_1^{n_1}\\cdots p_k^{n_k}$；这样的排法有 $\\frac{n!}{n_1!\\cdots n_k!}$ 种（卷一第二章）。',
            '**分量是二项。** 把第 1 类以外的都并成"不是第 1 类"：每次试验独立、以 $p_1$ 的概率"成功"，所以 $N_1\\sim B(n,p_1)$（第一章）。这也是对其余分量求和得到的边缘。',
            '**分量不独立。** $N_1+\\dots+N_k=n$ 恒成立。取 $p_1,p_2>0$，$n\\ge1$：$P(N_1=n,N_2=n)=0$，而 $P(N_1=n)P(N_2=n)=p_1^n p_2^n>0$。知道 $N_1$，$N_2$ 的范围就变窄了。',
          ]);
          W.keybox(text, {
            title: '多项分布',
            tex: 'P(N_1=n_1,\\dots,N_k=n_k)=\\frac{n!}{n_1!\\cdots n_k!}\\,p_1^{n_1}\\cdots p_k^{n_k},\\qquad N_i\\sim B(n,p_i)',
            note: '$k=2$ 时就是二项分布。',
          });
          W.quiz(text, {
            q: '一届比赛里的胜场数 $N_{\\text{胜}}$ 与平局数 $N_{\\text{平}}$ 独立吗？',
            options: ['独立', '不独立'], answer: 1, cols: 2,
            explain: '平局多了，留给胜场的就少了：右图里已知平局数，胜场只能在 $0$ 到 $' + NM + '-N_{\\text{平}}$ 之间。',
            onResult: () => ctx.award('d7-multi'),
          });
          W.qed(text);
          /* 右图：64 场的胜、平、负 */
          const o = PR3.outcome(MODEL);
          const pw = o.win, pd = o.draw, n = NM;
          const aW = WC.filter(m => m.x > m.y).length, aD = DRAWS;
          const logF = (() => { const t = [0]; for (let i = 1; i <= n; i++) t[i] = t[i - 1] + Math.log(i); return t; })();
          const pm = (w, d) => Math.exp(logF[n] - logF[w] - logF[d] - logF[n - w - d] + w * Math.log(pw) + d * Math.log(pd) + (n - w - d) * Math.log(o.loss));
          let pmax = 0; for (let w = 0; w <= n; w++) for (let d = 0; d + w <= n; d++) pmax = Math.max(pmax, pm(w, d));
          let dSel = aD;
          const F = W.figure(fig, { title: NM + ' 场的（胜, 平）：多项分布', legend: [['blue', '概率'], ['gold', '2022 年'], ['green', '已知平局数']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 48, ymin: 0, ymax: 34, height: 300, xlabel: '胜（先列者）', ylabel: '平', xstep: 10, ystep: 10,
            draw(p) {
              const c = C();
              p.px(g => {
                for (let w = 0; w <= 48; w++) for (let d = 0; d <= 34 && d + w <= n; d++) {
                  const v = pm(w, d); if (v < pmax * 1e-3) continue;
                  g.fillStyle = Theme.a(c.blue, 0.08 + 0.85 * Math.sqrt(v / pmax));
                  g.fillRect(p.X(w - 0.5), p.Y(d + 0.5), p.X(1) - p.X(0) + 0.5, p.Y(0) - p.Y(1) + 0.5);
                }
              });
              p.rect(-0.5, dSel - 0.5, Math.min(48.5, n - dSel + 1), 1, { color: c.green, width: 1.6, glow: false });
              p.seg(0, n, n, 0, { color: Theme.a(c.ink2, 0.4), width: 1, dash: [4, 4], glow: false });
              p.dot(aW, aD, { r: 5, color: c.gold });
            },
          });
          const sl = W.slider({ label: '已知平局数 $N_{\\text{平}}$', min: 0, max: 34, step: 1, value: dSel, color: 'green', onInput: v => { dSel = v; upd(); ctx.award('d7-multi'); } });
          F.controls.append(sl);
          const ro = W.readouts(fig);
          const rD = W.readout('$P(N_{\\text{平}}=d)$，二项', { parent: ro, color: 'green' });
          const rA = W.readout('2022 年（胜, 平, 负）', { parent: ro, color: 'gold' });
          rA.set('(' + aW + ', ' + aD + ', ' + (n - aW - aD) + ')');
          function upd() {
            rD.set(pct(PR.binom(n, pd, dSel), 1) + '（' + tx('p=' + f3(pd)) + '）');
            F.setCaption('每场按独立泊松（$\\lambda=' + LAM + '$）分出胜、平、负；虚线外不可能。已知平局 ' + dSel + ' 场，胜场只能在 0 到 ' + (n - dSel) + ' 之间（绿框）。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 高观点：二维正态的矩阵写法 ================= */
      {
        id: 'matrixform', kind: 'deep', title: '二维正态的矩阵写法',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回看《纵横》卷三。把 $(X,Y)$ 写成列向量 $\\mathbf x$，一般的二维正态（均值 $\\boldsymbol\\mu$）可以写得和一维几乎一样：',
          ]);
          W.keybox(text, {
            title: '矩阵写法',
            tex: 'f(\\mathbf x)=\\frac{1}{2\\pi\\sqrt{\\det\\Sigma}}\\,e^{-\\frac12(\\mathbf x-\\boldsymbol\\mu)^{\\!\\top}\\Sigma^{-1}(\\mathbf x-\\boldsymbol\\mu)},\\qquad \\Sigma=\\begin{pmatrix}\\sigma_1^2&\\rho\\sigma_1\\sigma_2\\\\ \\rho\\sigma_1\\sigma_2&\\sigma_2^2\\end{pmatrix}',
            note: '$\\Sigma$ 叫协方差矩阵（含义留到卷四）；取 $\\sigma_1=\\sigma_2=1$，就回到上一幕的公式。',
          });
          U.paras(text, [
            '$\\Sigma$ 是对称矩阵。等高线 $\\mathbf x^\\top\\Sigma^{-1}\\mathbf x=c$ 是椭圆：由谱定理 $\\Sigma=Q\\Lambda Q^\\top$，两根轴沿 $\\Sigma$ 的特征向量，半轴长与 $\\sqrt{\\lambda_1},\\sqrt{\\lambda_2}$ 成正比——《纵横》卷三的主轴定理。',
            '另一个看法：取两个独立的标准正态 $Z_1,Z_2$，做线性变换 $\\mathbf X=A\\mathbf Z$，就得到二维正态，$\\Sigma=AA^\\top$。右图拖动 $A$ 的两列：圆形的点云被拉成椭圆，{e|紫色}的轴是 $\\Sigma$ 的特征向量。',
            '由此马上得到：任何线性组合 $aX+bY=(a,b)A\\mathbf Z$ 都是独立正态的线性组合，仍是正态（第五章）；取 $(1,0)$ 就是边缘。上一幕的 $Y=SX$ 过不了这一关。',
          ]);
          const r = PR.rng(1959), N = 500;
          const Z = U.range(N).map(() => [r.normal(), r.normal()]);
          let A = [[1.2, 0.3], [0.6, 0.8]];        // 列：a1 = (A00, A10)，a2 = (A01, A11)
          const sig = () => { const [[a, b], [c, d]] = A; return [[a * a + b * b, a * c + b * d], [a * c + b * d, c * c + d * d]]; };
          const eig = S => { const t = S[0][0] + S[1][1], dt = S[0][0] * S[1][1] - S[0][1] * S[1][0], disc = Math.sqrt(Math.max(0, t * t / 4 - dt)); const l1 = t / 2 + disc, l2 = t / 2 - disc;
            let v = Math.abs(S[0][1]) > 1e-9 ? [l1 - S[1][1], S[0][1]] : (S[0][0] >= S[1][1] ? [1, 0] : [0, 1]); const nv = Math.hypot(v[0], v[1]); v = [v[0] / nv, v[1] / nv]; return { l1, l2, v1: v, v2: [-v[1], v[0]] }; };
          const F = W.figure(fig, { title: '$\\mathbf X=A\\mathbf Z$', legend: [['accent', '$A$ 的第一列'], ['green', '第二列'], ['gold', '样本'], ['violet', '主轴']] });
          const p = new Plot(F.body, {
            xmin: -4, xmax: 4, ymin: -3.6, ymax: 3.6, equal: true, height: 340, xlabel: 'x', ylabel: 'y',
            draw(p) {
              const c = C(), [[a, b], [cc, d]] = A;
              p.px(g => { g.fillStyle = Theme.a(c.gold, 0.5); Z.forEach(([z1, z2]) => { g.fillRect(p.X(a * z1 + b * z2) - 1.3, p.Y(cc * z1 + d * z2) - 1.3, 2.6, 2.6); }); });
              [1, 2].forEach(R => p.param(t => R * (a * Math.cos(t) + b * Math.sin(t)), t => R * (cc * Math.cos(t) + d * Math.sin(t)), 0, 2 * Math.PI, { color: Theme.a(c.blue, R === 1 ? 0.9 : 0.55), width: 1.8, n: 160 }));
              const E = eig(sig());
              [[E.v1, E.l1], [E.v2, E.l2]].forEach(([v, l]) => { const s = Math.sqrt(Math.max(0, l)); p.seg(-v[0] * s, -v[1] * s, v[0] * s, v[1] * s, { color: c.violet, width: 2, glow: false }); });
              p.arrow(0, 0, a, cc, { color: c.accent, width: 2.4 });
              p.arrow(0, 0, b, d, { color: c.green, width: 2.4 });
            },
          });
          p.handle({ get: () => [A[0][0], A[1][0]], color: 'accent', set: (x, y) => { A[0][0] = U.clamp(x, -3, 3); A[1][0] = U.clamp(y, -3, 3); upd(); } });
          p.handle({ get: () => [A[0][1], A[1][1]], color: 'green', set: (x, y) => { A[0][1] = U.clamp(x, -3, 3); A[1][1] = U.clamp(y, -3, 3); upd(); } });
          F.controls.append(W.btn('还原成圆', () => { A = [[1, 0], [0, 1]]; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rS = W.readout('$\\Sigma=AA^\\top$', { parent: ro, color: 'blue' });
          const rRho = W.readout('倾斜 $\\rho$', { parent: ro, color: 'violet' });
          function upd() {
            const S = sig(), E = eig(S);
            rS.set(tx('\\begin{pmatrix}' + f2(S[0][0]) + '&' + f2(S[0][1]) + '\\\\' + f2(S[1][0]) + '&' + f2(S[1][1]) + '\\end{pmatrix}'));
            const den = Math.sqrt(S[0][0] * S[1][1]);
            rRho.set(den > 1e-9 ? f2(S[0][1] / den) : '—');
            F.setCaption('特征值 ' + f2(E.l1) + '、' + f2(E.l2) + '。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 17 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '随机向量练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：边缘、条件、独立、比分、多项分布、二维正态。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const TAB = [[0.3, 0.2], [0.1, 0.4]];   // TAB[i][j] = P(X=i, Y=j)
          const QS = [
            { kind: 'num', pic: 'tab', q: '右图是 $(X,Y)$ 的联合分布。$P(Y=1)=$ ？', ans: 0.6, hint: '把 $Y=1$ 那一列加起来。', ansTex: '0.2+0.4=0.6', sol: '列和：$0.2+0.4=0.6$。' },
            { kind: 'num', pic: 'tab', q: '同一张表：$P(X=1\\mid Y=1)=$ ？', ans: 2 / 3, tol: 0.005, hint: '这一列里 $X=1$ 的格子，除以列和。', ansTex: '0.4/0.6=2/3', sol: '$0.4/0.6=2/3\\approx0.667$。' },
            { kind: 'mc', pic: 'tab', q: '同一张表：$X$ 与 $Y$ 独立吗？', opts: ['独立', '不独立', '无法判断'], answer: 1, explain: '$P(X=0)=0.5$，$P(Y=0)=0.4$，乘积 $0.2\\ne0.3=P(X=0,Y=0)$。' },
            { kind: 'num', pic: 'pois', q: '两队进球独立、各自服从 $\\text{Pois}(1)$。踢成 0:0 的概率是多少？（小数）', ans: Math.exp(-2), tol: 0.002, hint: '$P(X=0)\\,P(Y=0)$，每个都是 $e^{-1}$。', ansTex: 'e^{-2}\\approx0.135', sol: '$e^{-1}\\times e^{-1}=e^{-2}\\approx0.135$。' },
            { kind: 'mc', pic: 'multi', q: NM + ' 场比赛独立地分出胜、平、负。平局场数服从：', opts: ['$B(' + NM + ',p_{\\text{平}})$', '均匀分布', '与胜场数独立', '无法确定'], answer: 0, explain: '多项分布的分量是二项分布（但与胜场数不独立）。' },
            { kind: 'mc', pic: 'bvn', q: '$(X,Y)$ 是二维正态，$\\rho=0$。则 $X$ 与 $Y$：', opts: ['独立', '不一定独立', '一定不独立'], answer: 0, explain: '密度分解成 $\\varphi(x)\\varphi(y)$。（只知道边缘是正态则不够：$Y=SX$。）' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -0.9, xmax: 4.1, ymin: -0.9, ymax: 3.6, equal: true, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.pic === 'tab') {
                for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
                  const hl = shown && ((qi === 0 && j === 1) || (qi === 1 && i === 1 && j === 1) || (qi === 2 && i === 0 && j === 0));
                  p.rect(j * 1.4 + 0.5, i * 1.4 + 0.3, 1.3, 1.3, { fill: Theme.a(c.blue, 0.1 + TAB[i][j]), color: hl ? c.accent : Theme.a(c.ink2, 0.3), width: hl ? 2.4 : 1, glow: false });
                  p.label(String(TAB[i][j]), j * 1.4 + 1.15, i * 1.4 + 0.95, { size: 18, mono: true, align: 'center', color: c.ink });
                }
                p.label('X=0', 0.1, 0.95, { size: 12, color: c.accent, align: 'center' }); p.label('X=1', 0.1, 2.35, { size: 12, color: c.accent, align: 'center' });
                p.label('Y=0', 1.15, 0.0, { size: 12, color: c.green, align: 'center' }); p.label('Y=1', 2.55, 0.0, { size: 12, color: c.green, align: 'center' });
              } else if (qq.pic === 'pois') {
                const M = PR3.scoreMatrix(1, 1, 8);
                p.group(1, () => { PR3.matrix(p, M, { n: 4, x0: 0, y0: 0, cell: 0.8, hl: shown ? [0, 0] : null }); });
              } else if (qq.pic === 'multi') {
                const o = PR3.outcome(MODEL);
                [['胜', o.win, c.accent], ['平', o.draw, c.violet], ['负', o.loss, c.green]].forEach(([s, v, col], k) => {
                  p.rect(0.4 + k * 1.2, 0, 0.8, v * 6, { fill: Theme.a(col, shown && k === 1 ? 0.7 : 0.35), color: col, width: 1.4, glow: false });
                  p.label(s, 0.8 + k * 1.2, -0.35, { size: 13, color: c.ink2, align: 'center' });
                  p.label(f2(v), 0.8 + k * 1.2, v * 6 + 0.25, { size: 12, mono: true, color: c.ink, align: 'center' });
                });
              } else if (qq.pic === 'bvn') {
                [0.6, 1.1, 1.6].forEach(R => p.circle(1.6, 1.35, R, { color: Theme.a(c.blue, 0.9 - 0.2 * R), width: 1.8 }));
                p.label('ρ = 0', 1.6, -0.5, { size: 13, color: c.violet, align: 'center' });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'o7-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol != null ? qq.tol : 1e-4, placeholder: '输入一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 $' + qq.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.opts, answer: qq.answer, cols: qq.opts.length > 3 ? 2 : qq.opts.length, explain: qq.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            shown = true; p.request();
            const qq = QS[i], els = [];
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '行和、列和、切一列，已经得心应手了。' : '记住三句话：边缘是按行（列）加；条件是切一列再归一；独立是每一格都等于行和 × 列和。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 18 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：比分是一对数',
        render(body, ctx) {
          const pred00 = NM * MODEL[0][0];
          Book.milestone(body, ctx, {
            text: [
              '比分是一对数 $(X,Y)$。它的联合分布是一张表——比分矩阵。两队进球独立时，这张表就是两个泊松分布相乘。',
              '2022 年的 ' + NM + ' 场，0:0 有 ' + EMP[0][0] + ' 场，独立泊松只预测 ' + f1(pred00) + ' 场；平局 ' + DRAWS + ' 场，预测 ' + f1(NM * PR3.outcome(MODEL).draw) + ' 场。第七块拼图：**比分矩阵，以及它和"独立"之间的小小裂缝**——迪克森与科尔斯用一个参数 $\\rho$ 补上了低比分的那几格。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v3'); },
            notes: [
              '**联合分布**：$p(i,j)=P(X=i,Y=j)$；事件是表里的一片格子。连续时是联合密度，概率是曲面下的体积。',
              '**边缘**：按行或按列加。**条件**：只看一列，再除以列和。只知道两个边缘，定不出联合分布。',
              '**独立**：每一格等于行和 × 列和；等价于每个条件分布都等于边缘。表里出现"不该空的空格"（两颗骰子的最大与最小）就一定不独立。',
              '**共有因素**：$X=A+S$、$Y=B+S$ 让两个边缘不变，联合分布却偏向对角线。2022 年的数据近似独立，0:0 偏多（' + EMP[0][0] + ' 对 ' + f1(pred00) + '）。',
              '**病例对照**（多尔与希尔 1950）：病例组的边缘是设计出来的，只能读按组别的条件分布；比值比约 14。**提升度**：$P(B\\mid A)/P(B)$，等于 1 就是独立。',
              '**相邻两个字**：条件分布表 × 上一个字的边缘 = 联合分布；香农 1948 的"字母对"近似。',
              '**二维正态**：椭圆等高线，$\\rho$ 是倾斜；边缘、条件都是正态；$\\rho=0$ 就是独立。定位误差落在 $1\\sigma$ 圆内只有 39%。',
              '**高尔顿 1886**：知道中亲的身高，子女身高的条件分布随之移动（但移得慢——卷四的回归）。',
              '**边缘是影子**：$Y=SX$ 的两个边缘都是标准正态，联合却不是二维正态，也不独立。',
              '**多项分布**：分量是二项，彼此不独立。**矩阵写法**：$\\mathbf X=A\\mathbf Z$，$\\Sigma=AA^\\top$，主轴是 $\\Sigma$ 的特征向量（《纵横》卷三）。',
            ],
            next: '终章：3:3。用决赛前 6 场估计阿根廷与法国的强度，填出这一场的比分矩阵，再踢 30 分钟加时、再罚点球——算出这样一场决赛有多罕见。',
          });
        },
      },
    ],
  });
})();
