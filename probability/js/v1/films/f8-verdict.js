/* =========================================================
   长镜头 · 卷一第八章 —— 两种三个红灯（插在 three 之后，约 74 秒）
   左右两个一千篇作文的点阵（两成 AI 写：朱；人写：蓝），布局相同。
   左：三个检测器相互独立（26% / 9%）；右：相依的示意模型 PR.LATENT（看不见的"类型"，金色衬底）。
   → 三个检测器依次扫过，没被这一个标记的作文暗下去
   → 三个都报警的作文飞出来排队：左边几乎全是朱色，右边朱蓝参半
   → 右边换成非母语写作者（人写按 PR.LATENT.nonnative），重新扫一遍：队伍几乎全是蓝色
   → 三个数并排：85.8%、57.9%、6.8%（理论值由 PR 实时算出；点阵是固定种子 182 的一次模拟）
   画面是时间的纯函数。
   ========================================================= */
(function () {
  'use strict';
  if (!window.PR || !PR.LATENT) return;
  const DET = PR.DET, LH = PR.LATENT.human, LAI = PR.LATENT.ai, LNN = PR.LATENT.nonnative;
  const PRIOR = 0.2;
  const postInd = PR.bayes(PRIOR, Math.pow(DET.tpr, 3), Math.pow(DET.fpr, 3));
  const postDep = PR.bayes(PRIOR, PR.allFlag(LAI, 3), PR.allFlag(LH, 3));
  const postNN = PR.bayes(PRIOR, PR.allFlag(LAI, 3), PR.allFlag(LNN, 3));
  const pc = x => PR.pct(x, 1);

  /* ---------- 一次固定种子的模拟 ---------- */
  const N = 1000, COLS = 40, ROWS = 25, CELL = 1.1;
  const E = (() => {
    const r = PR.rng(182);
    const ord = r.shuffle(Array.from({ length: N }, (_, i) => i));
    const out = [];
    for (let i = 0; i < N; i++) {
      const ai = ord[i] < N * PRIOR;
      const u0 = r(), u = [r(), r(), r()], v = [r(), r(), r()];
      const M = ai ? LAI : LH, t = u0 < M.w, q = t ? M.a : M.b;
      const Mn = ai ? LAI : LNN, tn = u0 < Mn.w, qn = tn ? Mn.a : Mn.b;
      out.push({
        i, ai, t, tn,
        fi: v.map(x => x < (ai ? DET.tpr : DET.fpr)),     // 若独立
        fd: u.map(x => x < q),                              // 相依（母语写作者）
        fn: u.map(x => x < qn),                             // 相依（非母语写作者；AI 写的不变）
      });
    }
    return out;
  })();
  const all3 = f => f[0] && f[1] && f[2];
  /** 队列：三个都报警的作文，朱色在前、蓝色在后 */
  function queue(key) {
    const q = E.filter(e => all3(e[key]));
    q.sort((a, b) => (b.ai - a.ai) || (a.i - b.i));
    const slot = new Map();
    q.forEach((e, k) => slot.set(e.i, k));
    return { list: q, slot, ai: q.filter(e => e.ai).length, hu: q.filter(e => !e.ai).length };
  }
  const QI = queue('fi'), QD = queue('fd'), QN = queue('fn');

  const PAN = [{ x0: 3, key: 'fi', Q: QI }, { x0: 53, key: 'fd', Q: QD }];
  const TOP = 58;
  const gridPos = (x0, i) => [x0 + (i % COLS + 0.5) * CELL, TOP - (Math.floor(i / COLS) + 0.5) * CELL];
  const rowFrac = i => (Math.floor(i / COLS) + 0.5) / ROWS;
  const QTOP = 26;
  const qPos = (x0, k) => [x0 + (k % COLS + 0.5) * CELL, QTOP - (Math.floor(k / COLS) + 0.5) * CELL];

  Book.film('verdict', {
    after: 'three', id: 'film', title: '长镜头：两种三个红灯',
    intro: [
      '这段**长镜头**把左右两种算法摆在一起：同样一千篇作文、同样三个检测器，左边假设它们相互独立，右边按"看不见的类型"相依。最后把右边的写作者换成非母语者。',
    ],
    outro: [
      '点阵是固定种子的一次模拟，读数里的理论值由 `PR` 实时算出；相依的部分是示意模型。下一幕，换一个写作者，把最后那一步看仔细。',
    ],
    film: {
      title: '两种三个红灯',
      aspect: 0.66,
      legend: [['accent', 'AI 写'], ['blue', '人写'], ['green', '检测器'], ['gold', '看不见的类型']],
      plot: { grid: false, axes: false },
      steps: [
        { id: 'essays', dur: 12, title: '两千篇作文，两种假设', tex: 'P(\\cA{\\text{AI}})=0.2,\\quad P(\\cB{\\text{报警}}\\mid\\cA{\\text{AI}})=0.26,\\quad P(\\cB{\\text{报警}}\\mid\\text{人写})=0.09',
          say: ['左右各一千篇作文，布局完全相同：两成是 AI 写的（朱色）。', '左边：三个检测器相互独立。右边：每篇文本有一个看不见的类型（金色衬底），给定类型后才独立。', '两边每个检测器单独看，成绩单都一样：检出 26%，误报 9%。'] },
        { id: 'sweep', dur: 21, title: '三个检测器依次扫过', tex: '\\text{若独立}:\\ 0.09^3\\approx0.07\\%\\qquad\\text{相依}:\\ 0.15\\times0.5^3+\\cdots\\approx' + PR.pctTex(PR.allFlag(LH, 3), 2),
          say: ['第一个检测器扫过：没被它标记的作文暗下去。', '第二个、第三个依次扫过。左边的蓝点几乎全部熄灭。', '右边不一样：亮着的多是金色衬底的"规整型"——骗过一个检测器的，多半也骗过另一个。'] },
        { id: 'queue', dur: 14, title: '三个都报警的，出来排队', tex: '\\text{若独立}\\ ' + PR.pctTex(postInd, 1) + '\\qquad\\text{相依}\\ ' + PR.pctTex(postDep, 1),
          say: ['三个都报警的作文飞出来排队，朱色在前、蓝色在后。', '左边几乎全是朱色：独立的算法说，三个红灯就够定案了。', '右边朱蓝参半：误报扎堆时，三个红灯只把 20% 推到六成左右。'] },
        { id: 'nonnative', dur: 18, title: '换成非母语写作者', tex: 'P(\\cB{\\text{三个都报警}}\\mid\\text{非母语者写})\\approx' + PR.pctTex(PR.allFlag(LNN, 3), 1),
          say: ['右边换一批写作者：人写的作文出自非英语母语者。将近一半是"规整型"。', '三个检测器再扫一遍。这一回，蓝点大片地亮着。', '队伍几乎全是蓝色：三个红灯之后，AI 写的只占百分之七左右。'] },
        { id: 'verdict', dur: 9, title: '存疑', tex: PR.pctTex(postInd, 1) + '\\ \\to\\ ' + PR.pctTex(postDep, 1) + '\\ \\to\\ ' + PR.pctTex(postNN, 1),
          say: ['同样三个红灯：若独立 ' + pc(postInd) + '；相依 ' + pc(postDep) + '；非母语写作者 ' + pc(postNN) + '。', '能不能相乘、是谁写的，决定了红灯的分量。'] },
      ],
      camera(p) { p.camera(0, 100, 0, 66); },
      draw(p, A) {
        const c = Theme.c;
        const rad = Math.max(1.2, p.sx(CELL) * 0.32);
        const appear = A.e('essays', 0, 0.22);
        const typeA = A.e('essays', 0.55, 0.8);
        const fin = A.reached('verdict') ? 1 - 0.86 * A.e('verdict', 0, 0.25) : 1;
        const nnOn = A.reached('nonnative');
        const sweepS = j => A.p('sweep', 0.04 + j / 3, 0.26 + j / 3);
        const sweepN = j => A.p('nonnative', 0.14 + j * 0.15, 0.26 + j * 0.15);

        p.group(appear * fin, () => {
          PAN.forEach((P, side) => {
            const right = side === 1, nn = right && nnOn;
            const key = nn ? 'fn' : P.key;
            const Q = nn ? QN : P.Q;
            const sw = nn ? sweepN : sweepS;
            const fly = nn ? A.e('nonnative', 0.66, 0.84, U.smoother) : A.e('queue', 0, 0.35, U.smoother);
            const oldQ = right && nnOn ? 1 - A.e('nonnative', 0, 0.1) : 0;
            const relight = nn ? A.e('nonnative', 0.02, 0.12) : 1;
            /* 标题 */
            const title = side === 0 ? '若独立' : nn ? '相依（示意）· 非母语写作者' : '相依（示意）';
            p.label(title, P.x0, 62.2, { size: 14, color: side === 0 ? c.violet : c.blue, weight: '600' });
            p.px(cx => {
              E.forEach(e => {
                let [x, y] = gridPos(P.x0, e.i);
                const f = e[key];
                let alive = true;
                for (let j = 0; j < 3; j++) if (sw(j) > rowFrac(e.i) && !f[j]) alive = false;
                const inQ = Q.slot.has(e.i);
                if (inQ && fly > 0) { const [qx, qy] = qPos(P.x0, Q.slot.get(e.i)); x += (qx - x) * fly; y += (qy - y) * fly; }
                const X = p.X(x), Y = p.Y(y);
                // 看不见的类型（只在右边）
                const typ = right && (nn ? e.tn : e.t);
                if (typ && typeA > 0 && !(inQ && fly > 0.5)) { cx.globalAlpha = p.ga * typeA * (alive ? 0.2 : 0.07); cx.fillStyle = c.gold; cx.fillRect(X - rad * 1.45, Y - rad * 1.45, rad * 2.9, rad * 2.9); }
                // 被换掉写作者的那一瞬：先熄灭再亮起
                let a = alive ? (e.ai ? 0.95 : 0.72) : 0.13;
                if (nn && !e.ai) a *= relight;
                cx.globalAlpha = p.ga * a;
                cx.fillStyle = e.ai ? c.accent : c.blue;
                const rr = rad * (inQ ? 1 + 0.3 * fly : 1);
                cx.beginPath(); cx.arc(X, Y, rr, 0, Math.PI * 2); cx.fill();
                if (alive && inQ && sw(2) > rowFrac(e.i) && fly < 0.5) {
                  cx.globalAlpha = p.ga * 0.9; cx.strokeStyle = c.green; cx.lineWidth = 1.2;
                  cx.beginPath(); cx.arc(X, Y, rad + 1.8, 0, Math.PI * 2); cx.stroke();
                }
              });
              // 右边：上一轮的队伍淡出
              if (oldQ > 0.01) {
                QD.list.forEach((e, k) => {
                  const [qx, qy] = qPos(P.x0, k);
                  cx.globalAlpha = p.ga * oldQ * 0.9; cx.fillStyle = e.ai ? c.accent : c.blue;
                  cx.beginPath(); cx.arc(p.X(qx), p.Y(qy), rad * 1.3, 0, Math.PI * 2); cx.fill();
                });
              }
            });
            /* 扫描线 */
            for (let j = 0; j < 3; j++) {
              const s = sw(j);
              if (s <= 0 || s >= 1) continue;
              const y = TOP - s * ROWS * CELL;
              p.seg(P.x0 - 0.8, y, P.x0 + COLS * CELL + 0.8, y, { color: c.green, width: 2 });
              p.label('检测器 ' + (j + 1), P.x0 + COLS * CELL, y, { align: 'right', size: 11, color: c.green, dy: -9 });
            }
            /* 读数：还亮着的 / 队伍 */
            const started = nn ? A.reached('nonnative') : A.reached('sweep');
            if (started) {
              let la = 0, lh = 0;
              E.forEach(e => {
                let alive = true;
                for (let j = 0; j < 3; j++) if (sw(j) > rowFrac(e.i) && !e[key][j]) alive = false;
                if (alive) { if (e.ai) la++; else lh++; }
              });
              const qa = nn ? A.past('nonnative') || A.p('nonnative') > 0.86 : A.p('queue') > 0.4 || A.past('queue');
              const txt = qa ? '三个都报警：AI ' + Q.ai + ' · 人写 ' + Q.hu : '还亮着：AI ' + la + ' · 人写 ' + lh;
              p.label(txt, P.x0, 28.3, { size: 12, mono: true, color: c.ink2 });
              if (qa) {
                const qrows = Math.ceil(Q.list.length / COLS);
                const yb = QTOP - qrows * CELL - 3.4;
                const share = Q.ai / Math.max(1, Q.ai + Q.hu);
                p.label('队伍里 AI 写的 ' + pc(share), P.x0, yb, { size: 13, mono: true, color: c.accent, weight: '600' });
                const th = side === 0 ? postInd : nn ? postNN : postDep;
                p.label('理论值 ' + pc(th), P.x0, yb - 3.6, { size: 11.5, mono: true, color: c.muted });
              }
            }
          });
          p.seg(50, 4, 50, 63, { color: Theme.a(c.ink2, 0.25), width: 1, glow: false });
        });

        /* 结尾：三个数并排 */
        const v = A.e('verdict', 0.15, 0.45);
        if (v > 0) p.group(v, () => {
          const rows = [['若独立', postInd, c.violet], ['相依（示意）', postDep, c.blue], ['非母语写作者', postNN, c.accent]];
          rows.forEach(([name, val, col], k) => {
            const x = 18 + k * 32;
            p.label(name, x, 40, { align: 'center', size: 13, color: c.ink2, bg: true });
            p.label(pc(val), x, 33, { align: 'center', size: 26, mono: true, color: col, weight: '600', bg: true });
          });
          p.label('三个红灯之后，AI 写的概率', 50, 49, { align: 'center', size: 13.5, color: c.ink, bg: true });
          p.label('存疑', 50, 20, { align: 'center', size: 30, serif: true, weight: '900', color: c.accent, alpha: A.e('verdict', 0.45, 0.7) });
        });
      },
    },
  });
})();
