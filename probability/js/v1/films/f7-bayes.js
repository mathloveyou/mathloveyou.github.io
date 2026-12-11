/* =========================================================
   长镜头 · 卷一第七章 —— 一万个小人
   一万个小人（乳腺筛查：患病率 1%、灵敏度 80%、误报率 9.6%）
   → 患病的人亮起朱色 → 人群按"患病 / 没患病"分成一窄一宽两块
   → 筛查：患病者 80% 阳性，没患病者 9.6% 也阳性（绿）
   → 阳性的人飞到下方排成一队：朱色只占 7.8%
   → 患病率在 1% → 10% → 0.1% → 1% 之间滑动，两块的宽度与队伍里朱色的比例跟着变
   画面是时间的纯函数：每个人的身份由固定种子的随机排列决定，位置由当前患病率算出。
   ========================================================= */
(function () {
  'use strict';
  const lerp = U.lerp;
  const N = 10000, SENS = 0.8, FP = 0.096;
  const rank = PR.rng(7710).shuffle(U.range(N));          // rank[i]：第 i 个人在"患病顺序"里的位置
  const order2 = PR.rng(7711).shuffle(U.range(N));        // 没患病的人里，谁先被误报
  const hs = new Int32Array(N);                            // 没患病者在本组里的序号（阳性在前）
  const ROWS = 57, DX = 15.0 / 182, Y0 = 3.95, Y1 = 8.75, DY = (Y1 - Y0) / ROWS;
  const CCOLS = Math.ceil(N / ROWS), CX0 = 8 - CCOLS * DX / 2;
  const QY0 = 0.95, QY1 = 3.15, QROWS = 14;
  const GAP = 6;

  const crowd = i => [CX0 + (Math.floor(i / ROWS) + 0.5) * DX, Y1 - (i % ROWS + 0.5) * DY];
  const pct = (p, d) => PR.pct(p, d);

  /** 患病率随时间：前四步固定 1%；第五步在对数刻度上滑动 */
  function prevAt(A) {
    if (!A.reached('slide')) return 0.01;
    const t = A.p('slide');
    const L = (a, b, u) => Math.pow(10, lerp(Math.log10(a), Math.log10(b), U.smooth(u)));
    if (t < 0.08) return 0.01;
    if (t < 0.36) return L(0.01, 0.1, (t - 0.08) / 0.28);
    if (t < 0.46) return 0.1;
    if (t < 0.8) return L(0.1, 0.001, (t - 0.46) / 0.34);
    if (t < 0.88) return 0.001;
    return L(0.001, 0.01, (t - 0.88) / 0.12);
  }
  function counts(prev) {
    const s = Math.round(N * prev);
    return { s, tp: Math.round(s * SENS), fp: Math.round((N - s) * FP) };
  }

  Book.film('bayes', {
    after: 'natural', id: 'film', title: '长镜头：一万个小人',
    intro: [
      '这一幕是一段**长镜头**：把上一幕的一万名女性排一次队——先按"患病 / 没患病"分开，再按筛查结果挑出阳性的人，数一数队伍里朱色的占多少。',
      '它会自己播放；点击画面暂停，拖动时间轴，或者点下面的任意一步跳过去。',
    ],
    outro: [
      '留意"变化中的不变"：灵敏度 80%、误报率 9.6% 从头到尾没变，变的只是患病率。患病的那一条越窄，阳性队伍里的朱色就越少——检测再准，也要乘上基础比率。',
    ],
    film: {
      title: '一万个小人',
      aspect: 0.62,
      legend: [['accent', '患病'], ['green', '没患病但阳性'], ['blue', '没患病']],
      plot: { xmin: 0, xmax: 16, ymin: 0, ymax: 10, grid: false, axes: false },
      steps: [
        { id: 'crowd', dur: 12, title: '一万个人', tex: 'P(\\cA{\\text{患病}})=1\\%',
          say: [[0, '一万名接受乳腺筛查的女性，每个点是一个人。'], [0.35, '其中 1% 患病：一百个人亮起朱色，散落在人群里。']] },
        { id: 'split', dur: 13, title: '按患病分开', tex: '100\\ :\\ 9\\,900',
          say: [[0, '把患病的人挪到左边，没患病的人挪到右边，排得一样密。'], [0.55, '左边是窄窄的一条，右边是一大块：这就是基础比率。']] },
        { id: 'test', dur: 13, title: '做筛查', tex: 'P(\\cB{+}\\mid\\cA{\\text{患病}})=80\\%,\\quad P(\\cB{+}\\mid\\text{没患病})=9.6\\%',
          say: [[0, '患病的人里，80% 筛查阳性；没检出的 20% 暗下去。'], [0.4, '没患病的人里，9.6% 也呈阳性，变成绿色——比例小，人数却多：约 950 人。']] },
        { id: 'queue', dur: 16, title: '阳性的人排成一队', tex: 'P(\\cA{\\text{患病}}\\mid\\cB{+})=\\frac{\\cA{80}}{\\cA{80}+\\cB{950}}\\approx7.8\\%',
          say: [[0, '把所有阳性的人拉到下面，排成一队：朱色在前，绿色在后。'], [0.6, '一千零三十人的队伍里，朱色只占一小截：约 7.8%。这就是"阳性时患病"的概率。']] },
        { id: 'slide', dur: 18, title: '换一个基础比率', tex: 'P(\\cA{\\text{患病}}\\mid\\cB{+})=\\frac{0.8\\,\\cA{p}}{0.8\\,\\cA{p}+0.096\\,(1-\\cA{p})}',
          say: [[0, '现在让患病率滑动。'], [0.16, '升到 10%：左边那一条变宽，队伍里的朱色涨到将近一半。'], [0.66, '降到 0.1%：只剩十个病人，队伍里几乎全是绿色——朱色不到 1%。'], [0.88, '回到 1%。检测没变，变的是起点。']] },
      ],
      camera(p) { p.camera(0, 16, 0, 10); },
      draw(p, A) {
        const c = Theme.c, prev = prevAt(A), K = counts(prev);
        let h = 0;
        for (let n = 0; n < N; n++) { const i = order2[n]; if (rank[i] >= K.s) hs[i] = h++; }
        const sCols = Math.max(1, Math.ceil(K.s / ROWS)), hCols = Math.ceil((N - K.s) / ROWS);
        const gx0 = 8 - (sCols + GAP + hCols) * DX / 2;
        const npos = K.tp + K.fp;
        const qCols = Math.ceil(npos / QROWS), qdy = (QY1 - QY0) / QROWS, qdx = Math.min(qdy * p.sy(1) / p.sx(1), 15 / qCols), qx0 = 8 - qCols * qdx / 2;

        const eIn = A.e('crowd', 0, 0.3), eSick = A.p('crowd', 0.35, 0.75);
        const eSplit = A.reached('split') ? A.e('split', 0.05, 0.55) : 0;
        const tTest = A.reached('test') ? A.p('test', 0.05, 0.55) : 0;
        const tQ = A.reached('queue') ? A.p('queue', 0.05, 0.6) : 0;
        const s0 = Math.max(1.6, Math.min(p.sx(DX), p.sy(DY)) * 0.72);
        const sQ = Math.max(2, Math.min(p.sx(qdx), p.sy(qdy)) * 0.74);
        const col = { blue: Theme.a('blue', 0.55), red: c.accent, green: c.green };

        p.px(g => {
          const ga = g.globalAlpha;
          for (let i = 0; i < N; i++) {
            const k = rank[i], sick = k < K.s, pos = sick ? k < K.tp : hs[i] < K.fp;
            let [x, y] = crowd(i);
            if (eSplit > 0) {
              const slot = sick ? k : hs[i], c0 = sick ? 0 : sCols + GAP;
              const bx = gx0 + (c0 + Math.floor(slot / ROWS) + 0.5) * DX, by = Y1 - (slot % ROWS + 0.5) * DY;
              x = lerp(x, bx, eSplit); y = lerp(y, by, eSplit);
            }
            let size = s0, alpha = eIn, fill = col.blue;
            if (sick && eSick > (k / Math.max(1, K.s)) * 0.8) fill = col.red;
            if (tTest > 0) {
              if (sick && !pos) alpha *= lerp(1, 0.32, U.smooth(tTest * 2));
              if (!sick && pos && tTest > (hs[i] / Math.max(1, K.fp)) * 0.8) fill = col.green;
            }
            if (tQ > 0) {
              if (pos) {
                const qk = sick ? k : K.tp + hs[i];
                const d = 0.35 * qk / Math.max(1, npos), e = U.ease(U.clamp((tQ - d) / 0.6, 0, 1));
                const qx = qx0 + (Math.floor(qk / QROWS) + 0.5) * qdx, qy = QY1 - (qk % QROWS + 0.5) * qdy;
                x = lerp(x, qx, e); y = lerp(y, qy, e); size = lerp(s0, sQ, e);
              } else alpha *= lerp(1, 0.35, U.smooth(tQ * 1.6));
            }
            if (alpha <= 0.002) continue;
            g.globalAlpha = ga * alpha;
            g.fillStyle = fill;
            g.fillRect(p.X(x) - size / 2, p.Y(y) - size / 2, size, size);
          }
          g.globalAlpha = ga;
        });

        /* 标签 */
        const lA = eSplit;
        if (lA > 0.02) {
          p.tex('ls', '\\cA{\\text{患病 }' + PR.big(K.s) + '}', Math.max(0.3, gx0 + sCols * DX / 2), Y0 - 0.12, { ay: 0, size: 13, alpha: lA, align: sCols < 6 ? 'left' : 'center' });
          p.tex('lh', '\\cP{\\text{没患病 }' + PR.big(N - K.s) + '}', gx0 + (sCols + GAP + hCols / 2) * DX, Y0 - 0.12, { ay: 0, size: 13, alpha: lA });
        }
        const qA = A.reached('queue') ? U.smooth((tQ - 0.55) / 0.35) : 0;
        if (qA > 0.02 && npos > 0) {
          const wR = Math.ceil(K.tp / QROWS) * qdx;
          p.seg(qx0, QY0 - 0.12, qx0 + wR, QY0 - 0.12, { color: c.accent, width: 3, alpha: qA });
          p.seg(qx0 + wR, QY0 - 0.12, qx0 + qCols * qdx, QY0 - 0.12, { color: c.green, width: 3, alpha: qA, glow: false });
          p.tex('lq', '\\text{阳性 }' + PR.big(npos) + '\\text{ 人，其中 }\\cA{' + PR.big(K.tp) + '}\\text{ 人患病}', 8, 0.45, { size: 12, alpha: qA });
        }

        /* 读数 */
        const post = npos ? K.tp / npos : 0;
        Film.hud(p, [
          ['患病率', pct(prev, prev < 0.01 ? 2 : 1), 'accent'],
          ['阳性', A.reached('test') ? PR.big(npos) : '—', 'green'],
          ['阳性里患病', A.reached('queue') ? pct(post, 1) : '?', 'accent'],
        ], { row: true, x: 18, y: 12, gap: 118 });
      },
    },
  });
})();
