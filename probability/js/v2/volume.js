/* =========================================================
   《偶然》卷二 · 无穷 —— 分卷定义：终极问题、拼图、封面
   ---------------------------------------------------------
   终极问题：让一个大语言模型永远写下去。它迟早会一字不差地写出你的身份证号，或者一整部《三体》吗？
   之后加载的章节都归入这一卷（js/v2/c0…c8）。
   ========================================================= */
(function () {
  'use strict';

  /**
   * 封面长动画（30 秒一轮）：两个玩具模型同时不停地写（PR2.toyLM，示意）。
   * 左边按温度采样：字流里"三体"一次又一次地亮起；右边只在前 5 个字里抽：一次也不出现。
   * 底部是两条累计曲线："已经写出过"的比例，左边爬向 1，右边贴着 0。
   */
  function streamArt(cv) {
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
    const LM = PR2.toyLM, N = 60000, CPS = N / 26;            // 26 秒写完 6 万字
    const left = LM.generate(PR.rng(2023), N, { T: 1 });
    const right = LM.generate(PR.rng(2023), N, { T: 1, topK: 5 });
    const hitsL = LM.hits(left, '三体');
    const SERIF = '"Noto Serif SC", "Songti SC", serif', MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';

    U.loop((dt, t) => {
      if (!W) return;
      const P = Theme.stage;
      const A = (col, a) => { const save = Theme.c; Theme.c = P; const res = Theme.a(col, a); Theme.c = save; return res; };
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const narrow = W < 980;
      const CYCLE = 30, tau = t % CYCLE;
      const k = U.smooth(tau / 1.2) * (1 - U.smooth((tau - (CYCLE - 1.4)) / 1.2));
      const n = Math.min(N, Math.floor(Math.max(0, tau - 1) * CPS));
      const COLS = narrow ? 12 : 16, ROWS = narrow ? 8 : 12;
      const cell = narrow ? Math.min(W * 0.036, 16) : Math.min(W * 0.017, H * 0.038, 22);
      const gy = narrow ? H * 0.5 : H * 0.17;
      const panels = [
        { seq: left, x: narrow ? W * 0.06 : W * 0.46, label: '温度采样 T = 1', hits: hitsL },
        { seq: right, x: narrow ? W * 0.54 : W * 0.72, label: '只在前 5 个字里抽', hits: [] },
      ];
      panels.forEach((pn, pi) => {
        const shown = COLS * ROWS, start = Math.max(0, n - shown);
        c.font = '500 ' + (narrow ? 10 : 12) + 'px ' + MONO;
        c.textAlign = 'left';
        c.fillStyle = A(pi ? P.blue : P.gold, 0.85 * k);
        c.fillText(pn.label, pn.x, gy - 14);
        c.font = (cell * 0.78).toFixed(1) + 'px ' + SERIF;
        c.textAlign = 'center';
        for (let i = 0; i < shown && start + i < n; i++) {
          const j = start + i, ch = LM.vocab[pn.seq[j]];
          const isHit = pn.hits.some(h => j === h || j === h + 1);
          const x = pn.x + (i % COLS + 0.5) * cell, y = gy + (Math.floor(i / COLS) + 0.75) * cell;
          const age = (n - j) / shown;
          c.fillStyle = isHit ? A(P.accent, k) : A(P.ink, (0.18 + 0.5 * (1 - age)) * k);
          c.fillText(ch, x, y);
        }
        // 累计计数
        const cnt = pn.hits.filter(h => h + 1 < n).length;
        c.font = '500 ' + (narrow ? 11 : 13) + 'px ' + MONO;
        c.textAlign = 'left';
        c.fillStyle = A(cnt ? P.accent : P.muted || P.ink, 0.9 * k);
        c.fillText('"三体" × ' + cnt, pn.x, gy + ROWS * cell + 22);
        c.fillStyle = A(P.ink, 0.55 * k);
        c.fillText('已写 ' + PR.big(n) + ' 字', pn.x, gy + ROWS * cell + 40);
      });
    });
  }

  Book.volume({
    id: 'v2', no: '卷二', name: '无穷', sub: '一部关于概率的互动之书',
    question: '让一个大语言模型永远写下去。它迟早会一字不差地写出你的身份证号，或者一整部《三体》吗？',
    questionMd: '让一个大语言模型永远写下去。**它迟早会一字不差地写出你的身份证号，或者一整部《三体》吗？**',
    lede: '每一步，模型都从"下一个字"的分布里抽一个。<br>只要写下去，什么都会写出来吗？"永远"该怎么算？<br>带着这个问题，我们从抛无穷次硬币一路走到博雷尔—坎泰利引理。',
    motto: ['概率为 1', '不等于一定'],
    legend: [['gold', '一条输出 · 样本'], ['accent', '目标出现 · 事件 A'], ['green', '看得到的信息'], ['blue', '测度 · 长度与面积']],
    quest: [
      { ch: 'infinite', key: '∞', title: '无穷长的输出', text: '所有无穷长的输出组成的样本空间不可数；每一条输出的概率都是 0' },
      { ch: 'sigma', key: 'σ', title: '能问的事件', text: '"目标出现在某处"是柱集的可数并：它属于 σ-代数，可以问概率' },
      { ch: 'measure', key: 'μ', title: '长度、面积与概率', text: '每一步的条件概率，拼成无穷序列上唯一的概率测度' },
      { ch: 'limit', key: 'lim', title: '一点一点逼近', text: '$P(\\text{永远写不出})\\le\\lim(1-\\varepsilon^L)^n=0$' },
      { ch: 'borel', key: 'i.o.', title: '一次又一次', text: '只要每段都有一个下界的机会，就会写出无穷多次——不需要独立' },
      { ch: 'variable', key: 'X', title: '把结果变成数', text: '"第一次写出目标的时刻" $T$ 是一个随机变量，有自己的分布函数' },
      { ch: 'null', key: 'a.s.', title: '概率为 1 ≠ 一定', text: '"永远重复同一个字"仍在样本空间里，只是概率为 0；top-k 让概率真的变成 0' },
      { ch: 'writer', key: '∴', title: '永远写下去', text: '温度采样：以概率 1、无穷多次；截断采样：可能永远写不出。答案取决于概率测度' },
    ],
    art: streamArt,
  });
})();
