/* =========================================================
   《偶然》卷一 · 机会 —— 分卷定义：终极问题、拼图、封面
   ---------------------------------------------------------
   终极问题：你的作文被 AI 检测器标成"可能是 AI 写的"，老师据此判你作弊。
   你真的用了 AI 的概率有多大？换三个检测器都报警，就能确定了吗？
   之后加载的章节都归入这一卷（js/v1/c0…c8）。
   ========================================================= */
(function () {
  'use strict';

  /**
   * 封面长动画（30 秒一轮）：
   * 0–9 秒：500 篇作文排成点阵，其中两成（朱）是 AI 写的，其余（蓝）是人写的；
   * 9–17 秒：一道绿色的扫描线扫过，被检测器标记的作文亮起绿环（AI 写的 26%、人写的 9%）；
   * 17–30 秒：被标记的作文飞到右边排成一列，按真相分开——人写的反而更多。
   */
  function flaggedArt(cv) {
    const c = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    function size() {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    size();
    const ro = new ResizeObserver(size); ro.observe(cv); U.onDispose(() => ro.disconnect());
    const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
    const N = 500, COLS = 25;
    const r = PR.rng(7);
    const items = [];
    for (let i = 0; i < N; i++) {
      const ai = r() < 0.2;
      items.push({ ai, flag: r() < (ai ? PR.DET.tpr : PR.DET.fpr), i });
    }
    const flagged = items.filter(d => d.flag);
    const fa = flagged.filter(d => d.ai), fh = flagged.filter(d => !d.ai);
    fa.forEach((d, k) => { d.slot = k; d.side = 0; });
    fh.forEach((d, k) => { d.slot = k; d.side = 1; });

    U.loop((dt, t) => {
      if (!W) return;
      const P = Theme.stage;
      const A = (col, a) => { const save = Theme.c; Theme.c = P; const res = Theme.a(col, a); Theme.c = save; return res; };
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const narrow = W < 980;
      const CYCLE = 30, tau = t % CYCLE;
      const k = U.smooth(tau / 1.2) * (1 - U.smooth((tau - (CYCLE - 1.4)) / 1.2));
      // 点阵区域
      const gx = narrow ? W * 0.08 : W * 0.46, gy = narrow ? H * 0.52 : H * 0.18;
      const gw = narrow ? W * 0.5 : W * 0.3, rows = Math.ceil(N / COLS);
      const cell = Math.min(gw / COLS, (narrow ? H * 0.42 : H * 0.62) / rows);
      const pos = i => [gx + (i % COLS + 0.5) * cell, gy + (Math.floor(i / COLS) + 0.5) * cell];
      // 右侧两列
      const rx = narrow ? W * 0.66 : W * 0.82, ry = gy;
      const slotPos = d => [rx + d.side * cell * 4.2 + (d.slot % 3) * cell * 1.1, ry + Math.floor(d.slot / 3) * cell * 1.1 + cell * 1.4];
      const scan = U.clamp((tau - 9) / 8, 0, 1);            // 扫描线进度（按行）
      const fly = U.smoother(U.clamp((tau - 17.5) / 3, 0, 1));
      const rad = Math.max(1.4, cell * 0.28);
      items.forEach(d => {
        let [x, y] = pos(d.i);
        const row = Math.floor(d.i / COLS) / rows;
        const seen = scan > row;
        if (d.flag && fly > 0) { const [sx, sy] = slotPos(d); x += (sx - x) * fly; y += (sy - y) * fly; }
        const col = d.ai ? P.accent : P.blue;
        const dim = d.flag ? 1 : (1 - 0.55 * fly);
        c.fillStyle = A(col, (d.ai ? 0.95 : 0.6) * k * dim);
        c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
        if (d.flag && seen) {
          c.strokeStyle = A(P.green, 0.9 * k);
          c.lineWidth = 1.4;
          c.beginPath(); c.arc(x, y, rad + 2.6, 0, Math.PI * 2); c.stroke();
        }
      });
      // 扫描线
      if (scan > 0 && scan < 1) {
        const y = gy + scan * rows * cell;
        c.strokeStyle = A(P.green, 0.5 * k); c.lineWidth = 2;
        c.beginPath(); c.moveTo(gx - 6, y); c.lineTo(gx + COLS * cell + 6, y); c.stroke();
        c.strokeStyle = A(P.green, 0.12 * k); c.lineWidth = 9;
        c.beginPath(); c.moveTo(gx - 6, y); c.lineTo(gx + COLS * cell + 6, y); c.stroke();
      }
      // 文字
      c.font = '500 ' + (narrow ? 11 : 12) + 'px ' + MONO;
      c.textAlign = 'left';
      c.fillStyle = A(P.ink, 0.75 * k);
      c.fillText('500 篇作文 · 两成由 AI 写', gx, gy - 12);
      if (scan > 0) {
        c.fillStyle = A(P.green, 0.85 * k * U.smooth((tau - 9) / 0.8));
        c.fillText('检测器：AI 写的标出 26%，人写的误标 9%', gx, gy + rows * cell + 22);
      }
      if (fly > 0.6) {
        const a = k * U.smooth((fly - 0.6) / 0.4);
        c.fillStyle = A(P.accent, a); c.fillText('AI 写 ' + fa.length, rx, ry);
        c.fillStyle = A(P.blue, a); c.fillText('人写 ' + fh.length, rx + cell * 4.2, ry);
        if (tau > 22) {
          c.fillStyle = A(P.ink, k * U.smooth((tau - 22) / 1));
          c.font = '500 ' + (narrow ? 12 : 14) + 'px ' + MONO;
          c.fillText('被标记的 ' + flagged.length + ' 篇里，真是 AI 写的：' + PR.pct(fa.length / flagged.length), rx, ry + Math.ceil(Math.max(fa.length, fh.length) / 3) * cell * 1.1 + cell * 3);
        }
      }
    });
  }

  Book.volume({
    id: 'v1', no: '卷一', name: '机会', sub: '一部关于概率的互动之书',
    question: '你的作文被 AI 检测器标成"可能是 AI 写的"。你真的用了 AI 的概率有多大？三个检测器都报警，就能确定了吗？',
    questionMd: '你的作文被 AI 检测器标成"可能是 AI 写的"，老师据此判你作弊。**你真的用了 AI 的概率有多大？换三个检测器都报警，就能确定了吗？**',
    lede: '一个检测器亮了红灯。<br>它"只有 9% 的误报率"，可这不等于你只有 9% 的可能是被冤枉的。<br>带着这个问题，我们从掷两颗骰子一路走到贝叶斯公式。',
    motto: ['P(报警 | 人写) ≠ P(人写 | 报警)', '相乘之前，先问独立'],
    legend: [['accent', 'AI 写的 · 事件 A'], ['blue', '人写的'], ['green', '被标记 · 已知条件'], ['gold', '模拟的频率']],
    quest: [
      { ch: 'space', key: 'Ω', title: '列出所有可能', text: '"AI 写 / 人写"与"报警 / 不报警"组成一个样本空间；每句话都是它的一个子集' },
      { ch: 'count', key: 'C', title: '数一数', text: '自然频率：1000 篇作文里，各有多少篇落在每一格' },
      { ch: 'classical', key: 'P', title: '比例与频率', text: '26% 与 9% 是怎么测出来的：在已知来源的文本上数频率' },
      { ch: 'union', key: '∪', title: '或者', text: '"至少一个检测器报警"：91 篇托福作文里 97.8% 被至少一个误判' },
      { ch: 'cond', key: '|', title: '知道了以后', text: '$P(\\text{报警}\\mid\\text{人写})$ 与 $P(\\text{人写}\\mid\\text{报警})$ 是两个不同的数' },
      { ch: 'indep', key: '⊥', title: '互不影响？', text: '检测器的误报并不独立，误报率不能直接相乘' },
      { ch: 'bayes', key: '⇄', title: '倒过来', text: '贝叶斯：后验赔率 = 先验赔率 × 似然比（一个检测器只有 2.9 倍）' },
      { ch: 'verdict', key: '?', title: '存疑', text: '一个红灯让 20% 变成 42%；三个红灯也只到 58%，对非母语写作者只有 7%' },
    ],
    art: flaggedArt,
  });
})();
