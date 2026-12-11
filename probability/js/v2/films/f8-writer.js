/* =========================================================
   长镜头 · 卷二第八章 —— 两个模型，同一个目标（插在 truncate 之后，约 68 秒）
   左：玩具模型按温度 T = 1 采样；右：同一个模型只在前 5 个字里抽（top-5）。PR2.toyLM，示意。
   → 两个模型从同一个开头一字一字地写，越写越快（固定种子 2023 的一次模拟，各 20 万字）
   → 左边"三体"一次又一次亮起，累计曲线沿直线往上爬；右边一次也没有
   → 放慢、放大："三"后面 59 个字的条件概率条；纵向放大 30 倍，左边"体"那根是正的，右边恰好是 0
   → 同一个 Ω、同一个事件，两个测度：P = 1（无穷多次）与 P = 0
   画面是时间的纯函数。
   ========================================================= */
(function () {
  'use strict';
  if (!window.PR2 || !window.W8Writer) return;
  const LM = PR2.toyLM, V = LM.V, WW = window.W8Writer;
  const I3 = WW.I3, IT = WW.IT;
  const O1 = { T: 1 }, OK = { T: 1, topK: 5 };
  const N = 200000, TW = 28, CK = 0.33;
  const SERIF = '"Noto Serif SC", "Songti SC", serif';

  /* 一次固定种子的模拟（第一次画的时候才算） */
  let D = null;
  function data() {
    if (D) return D;
    const L = WW.writer(2023, O1, N), R = WW.writer(2023, OK, N);
    L.write(N); R.write(N);
    const pl = LM.probs(I3, O1), pr = LM.probs(I3, OK);
    const ord = pl.map((v, j) => j).sort((a, b) => pl[b] - pl[a]);
    const pmax = Math.max(...pl, ...pr);
    D = { L, R, pl, pr, ord, pmax };
    return D;
  }
  /** 第 t 秒时已经写了几个字：先慢后快 */
  const written = t => (t >= TW ? N : Math.floor(N * (Math.exp(CK * Math.max(0, t)) - 1) / (Math.exp(CK * TW) - 1)));
  const countBefore = (hits, n) => { let k = 0; while (k < hits.length && hits[k] + 1 < n) k++; return k; };

  const PAN = [{ x0: 3, key: 'L', title: '温度采样 T = 1' }, { x0: 53, key: 'R', title: '只在前 5 个字里抽（top-5）' }];
  const PW = 44;

  Book.film('writer', {
    after: 'truncate', id: 'film', title: '长镜头：两个模型，同一个目标',
    intro: [
      '这段**长镜头**把两种抽样方式摆在一起：同一个玩具模型、同一个开头，左边按温度采样，右边只在概率最高的 5 个字里抽。两边都不停地写，我们盯着同一个目标："三体"。',
    ],
    outro: [
      '字流是固定种子的一次模拟，概率条由 `PR2.toyLM` 实时算出（示意模型）。下一幕问：左边"迟早"写出来，到底要等多久？',
    ],
    film: {
      title: '两个模型，同一个目标',
      aspect: 0.66,
      legend: [['gold', '输出'], ['accent', '"三体"'], ['blue', '条件概率']],
      plot: { grid: false, axes: false },
      steps: [
        { id: 'write', dur: 14, title: '两个模型，同一个开头', tex: 'P(\\cdot\\mid\\text{上一个字})\\quad\\text{vs}\\quad P_{\\text{top-}5}(\\cdot\\mid\\text{上一个字})',
          say: ['同一个玩具模型，同一个开头。左边按温度 T = 1 采样，每个字都有正的概率。', '右边每一步只留概率最高的 5 个字，其余的概率设为 0。', '两边一字一字地写，越写越快。'] },
        { id: 'hits', dur: 14, title: '一次又一次', tex: '\\#\\{\\cA{\\text{三体}}\\}\\approx n\\times' + PR.sci(WW.FREQ, 2),
          say: ['左边，"三体"一次又一次地亮起；累计次数沿一条直线往上爬。', '右边写了同样多的字，一次也没有。', '直线的斜率是正的：计数永远不会停下——无穷多次。'] },
        { id: 'zoom', dur: 14, title: '放慢，看"三"后面', tex: 'P(\\text{体}\\mid\\text{三})\\approx' + U.fmt(WW.P_TI, 4),
          say: ['放慢，盯住一个"三"。这是它后面 59 个字的条件概率。', '左边，"体"排在很靠后的位置，那一根很矮，但确实有。', '右边只剩 5 根，其余全部截掉。'] },
        { id: 'zero', dur: 14, title: '放大：恰好是 0', tex: 'P_{\\text{top-}5}(\\text{体}\\mid\\text{三})=0',
          say: ['纵向放大十倍、三十倍。左边"体"那一根长了出来。', '右边那个位置，放得再大也是空的：概率不是很小，而是恰好 0。', '每个位置都是 0；可数多个 0 加起来，还是 0。'] },
        { id: 'measure', dur: 12, title: '同一个 Ω，两个测度', tex: 'P_{T=1}(\\cA{\\text{三体出现无穷多次}})=1,\\qquad P_{\\text{top-}5}(\\cA{\\text{三体出现在某处}})=0',
          say: ['同一个样本空间，同一个事件，两个概率测度。', '左边：以概率 1，而且无穷多次。右边：概率 0。', '答案取决于测度。'] },
      ],
      camera(p) { p.camera(0, 100, 0, 66); },
      draw(p, A) {
        const c = Theme.c, d = data();
        const n = written(A.T);
        const gridA = A.reached('zoom') ? 1 - A.e('zoom', 0, 0.18) : A.e('write', 0, 0.1);
        const chartA = A.reached('zoom') ? 1 - A.e('zoom', 0, 0.18) : A.e('hits', 0, 0.15);
        const barsA = A.reached('measure') ? 1 - 0.75 * A.e('measure', 0, 0.2) : A.e('zoom', 0.12, 0.3);
        const zoomK = 1 + 29 * A.e('zero', 0.05, 0.45, U.smoother);
        const ymax = Math.max(6, d.L.hits.length);

        PAN.forEach((P, side) => {
          const Wr = d[P.key];
          p.label(P.title, P.x0, 62.5, { size: 13.5, color: side ? c.blue : c.gold, weight: '600' });
          /* 字流 */
          if (gridA > 0.01) p.group(gridA, () => {
            WW.drawStream(p, Wr.a, Math.max(1, n), [p.X(P.x0), p.Y(58.5), p.sx(PW), p.sy(28)], { cols: 16, rows: 10 });
            const k = countBefore(Wr.hits, n);
            p.label('已写 ' + PR.big(n) + ' 字', P.x0, 28.3, { size: 12, mono: true, color: c.ink2 });
            p.label('"三体" × ' + k, P.x0 + PW, 28.3, { size: 12.5, mono: true, color: k ? c.accent : c.muted, align: 'right', weight: '600' });
          });
          /* 累计曲线 */
          if (chartA > 0.01) p.group(chartA, () => {
            const y0 = 4, h = 18, X = v => P.x0 + PW * v / N, Y = k => y0 + h * k / ymax;
            p.seg(P.x0, y0, P.x0 + PW, y0, { color: Theme.a(c.ink2, 0.4), width: 1, glow: false });
            p.seg(P.x0, y0, P.x0, y0 + h, { color: Theme.a(c.ink2, 0.4), width: 1, glow: false });
            if (side === 0) p.seg(X(0), Y(0), X(N), Y(N * WW.FREQ), { color: Theme.a(c.blue, 0.7), width: 1.4, dash: [5, 4], glow: false });
            const pts = [[X(0), Y(0)]];
            let k = 0;
            for (const hh of Wr.hits) { if (hh + 1 >= n) break; pts.push([X(hh), Y(k)], [X(hh), Y(k + 1)]); k++; }
            pts.push([X(n), Y(k)]);
            p.path(pts, { color: k ? c.accent : c.gold, width: 2 });
            p.label('累计次数', P.x0 + 0.6, y0 + h + 1.6, { size: 11, color: c.muted });
          });
          /* 概率条："三"后面的 59 个字 */
          if (barsA > 0.01) p.group(barsA, () => {
            const pv = side ? d.pr : d.pl, y0 = 8, h = 44, bw = PW / V, cap = d.pmax / zoomK;
            p.label('"三"后面的字' + (zoomK > 1.05 ? '（纵向 ×' + Math.round(zoomK) + '）' : ''), P.x0, y0 + h + 4.5, { size: 12, color: c.ink2 });
            p.seg(P.x0, y0, P.x0 + PW, y0, { color: Theme.a(c.ink2, 0.5), width: 1, glow: false });
            d.ord.forEach((j, x) => {
              const v = pv[j], isT = j === IT, bx = P.x0 + x * bw;
              const hh = Math.min(1, v / cap) * h;
              if (v > 0) {
                p.rect(bx + bw * 0.12, y0, bw * 0.76, hh, { fill: Theme.a(isT ? c.accent : c.blue, isT ? 0.9 : 0.5), stroke: false });
                if (v > cap) p.seg(bx + bw * 0.12, y0 + h + 0.4, bx + bw * 0.88, y0 + h + 0.4, { color: c.blue, width: 1, glow: false });
              } else if (isT) {
                const ghost = Math.min(1, d.pl[IT] / cap) * h;
                p.rect(bx + bw * 0.12, y0, bw * 0.76, Math.max(0.6, ghost), { color: c.accent, width: 1.2, dash: [3, 3], glow: false });
              }
              if (isT) {
                const top = v > 0 ? y0 + hh : y0 + Math.max(0.6, Math.min(1, d.pl[IT] / cap) * h);
                p.label(v > 0 ? '体 ' + U.fmt(v, 4) : '体 = 0', bx + bw / 2, top + 2.2, { align: 'center', size: 12, color: c.accent, bg: true, weight: '600' });
              }
            });
          });
        });
        p.seg(50, 3, 50, 64, { color: Theme.a(c.ink2, 0.22), width: 1, glow: false });

        /* 结尾：两个测度 */
        const v = A.e('measure', 0.15, 0.45);
        if (v > 0) p.group(v, () => {
          const kL = d.L.hits.length;
          p.label('P = 1', 25, 40, { align: 'center', size: 30, mono: true, color: c.accent, weight: '600', bg: true });
          p.label('而且无穷多次（20 万字里 ' + kL + ' 次）', 25, 32, { align: 'center', size: 12.5, color: c.ink2, bg: true });
          p.label('P = 0', 75, 40, { align: 'center', size: 30, mono: true, color: c.blue, weight: '600', bg: true });
          p.label('永远写下去也写不出', 75, 32, { align: 'center', size: 12.5, color: c.ink2, bg: true });
          p.label('同一个 Ω，同一个事件，两个测度', 50, 20, { align: 'center', size: 15, color: c.ink, bg: true, serif: true, weight: '700', alpha: A.e('measure', 0.4, 0.7) });
        });
      },
    },
  });
})();
