/* =========================================================
   《偶然》卷一 · 第一章 所有可能（样本空间与事件）
   ---------------------------------------------------------
   幕表：
    1 wordle     叙事            一排颜色（小型 Wordle：一次猜测把词表切成几块；先猜 v1.space.split）
    2 omega      讲解            样本空间（两颗骰子 / 两次硬币 / 检测一篇作文）
    3 events     讲解            事件是子集（选句子点亮格子；点格子认句子）      → 卡 o1-omega
    4 ops        讲解            且、或、非（维恩图与 36 格同步；互斥）          → 卡 o1-ops
    ＋ 长镜头「一次猜测，切开词表」插在 ops 之后（js/v1/films/f1-space.js）
    6 dalembert  悖论            达朗贝尔的两种清单（先猜 v1.space.twoheads；模拟）
    7 galileo    应用 · 历史      伽利略的三颗骰子（两节：凑法与有序结果 · 模拟；先猜 v1.space.dice）
    8 mendel     应用 · 遗传学    孟德尔的 16 格（两节：方格里的事件 · 556 粒种子）
    9 blood      应用 · 医学      孩子可能是什么血型
   10 circuit    应用 · 工程      串联与并联
   11 filters    应用 · 计算机    筛选条件
   12 rain       案例 · 气象      "降水概率 30%"是什么事件（两节：五座城市的回答 · 气象局的定义）
   13 bertrand   趣题            贝特朗的三个盒子（先猜 v1.space.box；模拟）
   14 demorgan   证明            德摩根律与分配律（追踪一个元素；逐块验证）     → 卡 o1-demorgan
   15 partition  高观点          划分（Wordle 的 238 种反馈；布尔 1854）         → 卡 o1-partition
   16 quiz       挑战（3 星）     六题：句子与集合、数格子、互斥、德摩根、划分
   17 milestone  收获            里程碑：四格的舞台
   色彩：事件 A 朱、事件 B 绿、样本空间 Ω / 理论 蓝、模拟与读者的猜测 金；运算的结果用亮墨色填充。
   Wordle 的反馈格沿用游戏本身的绿 / 金 / 灰。词表是本书自选的 364 个常见五字母词（示意，不是官方答案表）。
   本文件导出 window.O1SPACE（词表与反馈函数、分块排布），供长镜头使用。
   规格见 ouran/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };

  Book.card({ id: 'o1-omega', chapter: 'space', name: '样本空间与事件', formula: '\\Omega=\\{\\text{所有可能的结果}\\},\\qquad A\\subseteq\\Omega', desc: '把一次试验所有可能的结果列成清单 $\\Omega$：互不重叠、一个不漏。一句话（"和为 7"）圈出清单里使它成立的那些结果，就是一个**事件**；结果落在 $A$ 里，就说 $A$ 发生了。' });
  Book.card({ id: 'o1-ops', chapter: 'space', name: '且、或、非', formula: 'A\\cap B,\\quad A\\cup B,\\quad \\bar A,\\qquad A\\cap B=\\varnothing\\ \\text{(互斥)}', desc: '"且"是交，"或"（至少一个）是并，"非"是补；"A 但不 B"是 $A\\cap\\bar B$。没有公共结果的两个事件叫**互斥**：不可能同时发生。' });
  Book.card({ id: 'o1-demorgan', chapter: 'space', name: '德摩根律', formula: '\\overline{A\\cup B}=\\bar A\\cap\\bar B,\\qquad \\overline{A\\cap B}=\\bar A\\cup\\bar B', desc: '"不（A 或 B）"就是"非 A 且非 B"。把"非"挪进括号，"或"与"且"互换。证明：追踪任意一个元素，每一步都是"当且仅当"。' });
  Book.card({ id: 'o1-partition', chapter: 'space', name: '划分', formula: 'B_i\\cap B_j=\\varnothing\\ (i\\ne j),\\qquad B_1\\cup B_2\\cup\\cdots\\cup B_k=\\Omega', desc: '一组两两互斥、并起来是整个 $\\Omega$ 的事件：每个结果恰好落在其中一块。Wordle 的一排颜色，就把答案表划分成了若干块。' });

  /* 本章额外的样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-o1-space')) {
    document.head.appendChild(el('style', { id: 'css-o1-space', text: [
      '.o1-tiles { display: inline-flex; gap: 3px; vertical-align: -3px; margin-right: 6px; }',
      '.o1-tiles i { display: inline-block; width: 15px; height: 15px; border-radius: 3px; font-style: normal; font: 600 10px/15px "JetBrains Mono", monospace; text-align: center; color: #111; }',
      '.o1-tiles i.t2 { background: var(--green); } .o1-tiles i.t1 { background: var(--gold); } .o1-tiles i.t0 { background: color-mix(in srgb, var(--muted) 70%, transparent); color: var(--ink); }',
      '.o1-in { width: 7.2em; font: 500 15px "JetBrains Mono", monospace; letter-spacing: .12em; text-transform: lowercase; padding: 5px 9px; border-radius: 7px; border: 1px solid var(--rule); background: transparent; color: var(--ink); }',
      '.o1-words { font-family: "JetBrains Mono", monospace; font-size: 12.5px; letter-spacing: .02em; }',
      '.o1-q .num-input { margin: .2em 0 .4em; }',
    ].join('\n') }));
  }

  /* ---------- Wordle：词表与反馈（长镜头也用） ---------- */
  /** 本书自选的常见五字母英文词（示意，不是 Wordle 的官方答案表） */
  const WORDS = ('above actor adopt adult after agent agree alarm album alert alive allow along alter among anger angle apart apple ' +
    'apply argue arise aside asset audio award aware bacon badge basic beach beard begin being below birth black blame ' +
    'blank blast bless blind blood bloom board bonus boost brain brand brave break brick brief bring broad brush build ' +
    'burst buyer cabin candy cargo catch cause chain chalk charm chase cheap check chess chest child chill choir claim ' +
    'class clear clerk click climb clock cloth cloud coach couch could court cover crack crane crash cream crime crisp ' +
    'crowd crown curve cycle daily dealt death depth dirty doubt draft drama dress drink drive early earth elbow elect ' +
    'empty enjoy enter equal error event exact exist faith false fancy feast fence field fifth fifty final flame fleet ' +
    'flesh float floor flour focus force forge found frame front frost fruit ghost giant glass globe glory grade grain ' +
    'grant grape grass green greet gross group guard guest guide happy harsh heart hello hobby horse hotel house humor ' +
    'hurry image index inner issue jelly judge juice knife known label laser later laugh learn least lemon level light ' +
    'linen lucky magic major maker match maybe medal metal meter minor model month moral motor mouse mouth music nerve ' +
    'never noble noise novel nurse ocean often olive order other ought owner paint paper party pasta peace pearl photo ' +
    'piano piece pitch pizza plain plane plant point pound press price pride print prize proud prove queen quiet quite ' +
    'raise range rapid reach ready reply right river robot rough route royal rural sauce scale scope score sense seven ' +
    'shade shall shape share sheep shelf shift shine shirt shoot short sight skill sleep slide small smile smoke snake ' +
    'solve sorry south space spare speed spend spoon sport staff stair stake start state steam stick still stone store ' +
    'storm stove study sugar suite sunny sweet swing taste teach thank there thick think third those throw tiger timer ' +
    'title toast topic total tough tower track train treat trial tribe trick truly trust twice under union upper upset ' +
    'usual valid value virus visit vivid voice waste water wheel which while white woman world worth would wound wrong ' +
    'yield youth zebra').split(' ');
  /** 反馈：2 绿（字母与位置都对）、1 黄（有这个字母、位置不对）、0 灰；重复字母按 Wordle 的规则计数 */
  function feedback(g, a) {
    const r = [0, 0, 0, 0, 0], cnt = {};
    for (let i = 0; i < 5; i++) { if (g[i] === a[i]) r[i] = 2; else cnt[a[i]] = (cnt[a[i]] || 0) + 1; }
    for (let i = 0; i < 5; i++) if (r[i] === 0 && cnt[g[i]] > 0) { r[i] = 1; cnt[g[i]]--; }
    return r;
  }
  const patCode = r => r.reduce((s, v) => s * 3 + v, 0);
  /** 按反馈把词表分块：[{ code, pat, words }]，大块在前 */
  function splitBy(g, list) {
    if (!g) return [{ code: -1, pat: null, words: list.slice() }];
    const m = new Map();
    list.forEach(w => { const pat = feedback(g, w), k = patCode(pat); if (!m.has(k)) m.set(k, { code: k, pat, words: [] }); m.get(k).words.push(w); });
    return [...m.values()].sort((a, b) => b.words.length - a.words.length || a.code - b.code);
  }
  /** 把若干块（每块 n 个小方格，排成近似正方形）装进 W×H 的框：搜索最大的格边长 s */
  function packBlocks(sizes, Wd, Ht, gapK = 0.75) {
    const tryPack = (s, force) => {
      const g = Math.max(2, s * gapK);
      let x = 0, y = 0, rowH = 0;
      const rects = [];
      for (const n of sizes) {
        const cols = Math.max(1, Math.ceil(Math.sqrt(n))), rows = Math.ceil(n / cols);
        const w = cols * s, h = rows * s;
        if (w > Wd && !force) return null;
        if (x > 0 && x + w > Wd) { x = 0; y += rowH + g; rowH = 0; }
        rects.push({ x, y, cols, rows, w, h });
        x += w + g; rowH = Math.max(rowH, h);
      }
      if (y + rowH > Ht && !force) return null;
      return { s, rects, height: y + rowH };
    };
    let lo = 1, hi = 60, best = null;
    for (let it = 0; it < 24; it++) { const s = (lo + hi) / 2, r = tryPack(s); if (r) { best = r; lo = s; } else hi = s; }
    return best || tryPack(1, true);
  }
  /** 第 k 块的颜色（黄金角取色相） */
  const hue = (k, a = 1, l = 64) => 'hsla(' + Math.round((k * 137.508 + 200) % 360) + ',58%,' + l + '%,' + a + ')';
  const tilesHtml = (pat, word) => '<span class="o1-tiles">' + pat.map((v, i) => '<i class="t' + v + '">' + (word ? word[i].toUpperCase() : '') + '</i>').join('') + '</span>';
  /** 在画布上画一排反馈格（像素坐标） */
  function drawTiles(p, x, y, s, pat, word, o = {}) {
    const c = C();
    const col = v => (v === 2 ? c.green : v === 1 ? c.gold : Theme.a('muted', 0.55));
    p.px(g => {
      for (let i = 0; i < 5; i++) {
        g.globalAlpha = (o.alpha != null ? o.alpha : 1) * p.ga;
        g.fillStyle = pat ? col(pat[i]) : Theme.a('ink2', 0.18);
        p._rr(x + i * (s + 3), y, s, s, Math.max(2, s * 0.16)); g.fill();
        if (!pat) { g.strokeStyle = Theme.a('ink2', 0.5); g.lineWidth = 1; g.stroke(); }
      }
    });
    if (word) for (let i = 0; i < 5; i++) p.labelPx(word[i].toUpperCase(), x + i * (s + 3) + s / 2, y + s / 2 + 1, { align: 'center', size: Math.round(s * 0.56), weight: '700', mono: true, color: pat && pat[i] ? '#14161b' : c.ink, alpha: o.alpha });
  }
  window.O1SPACE = { WORDS, feedback, patCode, splitBy, packBlocks, hue, drawTiles };

  /* ---------- 两颗骰子的 36 格 ---------- */
  const SENT = [
    { k: '和为 7', f: (i, j) => i + j === 7 },
    { k: '至少一个 6', f: (i, j) => i === 6 || j === 6 },
    { k: '两颗相同', f: (i, j) => i === j },
    { k: '第一颗比第二颗大', f: (i, j) => i > j },
    { k: '和至少为 10', f: (i, j) => i + j >= 10 },
  ];
  /** 只在"认句子"时用到的其他句子 */
  const SENT_MORE = [
    { k: '和为 12', f: (i, j) => i + j === 12 }, { k: '两颗都是 6', f: (i, j) => i === 6 && j === 6 },
    { k: '和为 2', f: (i, j) => i + j === 2 }, { k: '两颗都是 1', f: (i, j) => i === 1 && j === 1 },
    { k: '第一颗是 6', f: i => i === 6 }, { k: '第二颗是 6', f: (i, j) => j === 6 },
    { k: '和为偶数', f: (i, j) => (i + j) % 2 === 0 }, { k: '和为奇数', f: (i, j) => (i + j) % 2 === 1 },
    { k: '至少一个 1', f: (i, j) => i === 1 || j === 1 }, { k: '和不超过 4', f: (i, j) => i + j <= 4 },
    { k: '第二颗比第一颗大', f: (i, j) => j > i }, { k: '两颗不同', f: (i, j) => i !== j },
    { k: '和为 13（不可能事件 ∅）', f: () => false }, { k: '随便什么结果（必然事件 Ω）', f: () => true },
    { k: '一颗是 1、另一颗是 6', f: (i, j) => (i === 1 && j === 6) || (i === 6 && j === 1) },
  ];
  const cellsOf = f => { const s = new Set(); for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (f(i, j)) s.add(i * 10 + j); return s; };
  const sameSet = (a, b) => a.size === b.size && [...a].every(x => b.has(x));
  /**
   * 自己画的 36 格：o.fill(i,j) → 填充色或 null；o.a(i,j) / o.b(i,j) 在格角画朱 / 绿的小标记；o.ring(i,j) → 描边色；o.text(i,j)
   * 格心在 (i, j)，第一颗沿横轴、第二颗沿纵轴。
   */
  function grid(p, o = {}) {
    const c = C();
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
      const f = o.fill ? o.fill(i, j) : null;
      p.rect(i - 0.45, j - 0.45, 0.9, 0.9, { fill: f || Theme.a('ink2', 0.06), color: Theme.a('ink2', 0.25), width: 1, glow: false });
      if (o.a && o.a(i, j)) p.poly([[i - 0.45, j + 0.45], [i - 0.17, j + 0.45], [i - 0.45, j + 0.17]], { fill: c.accent, stroke: false });
      if (o.b && o.b(i, j)) p.poly([[i + 0.45, j - 0.45], [i + 0.17, j - 0.45], [i + 0.45, j - 0.17]], { fill: c.green, stroke: false });
      const rg = o.ring ? o.ring(i, j) : null;
      if (rg) p.rect(i - 0.45, j - 0.45, 0.9, 0.9, { color: rg, width: 2.2, glow: false });
      const t = o.text ? o.text(i, j) : null;
      if (t) p.label(t, i, j, { size: o.textSize || 11, mono: true, align: 'center', color: o.textColor ? o.textColor(i, j) : c.ink });
    }
    if (o.axes !== false) for (let i = 1; i <= 6; i++) {
      p.label(String(i), i, 0.3, { size: 12, num: true, align: 'center', color: c.muted });
      p.label(String(i), 0.3, i, { size: 12, num: true, align: 'center', color: c.muted });
    }
  }
  const cellAt = (x, y) => { const i = Math.round(x), j = Math.round(y); return i >= 1 && i <= 6 && j >= 1 && j <= 6 && Math.abs(x - i) < 0.47 && Math.abs(y - j) < 0.47 ? [i, j] : null; };
  /** 运算结果的填充：亮墨色 */
  const RES = () => Theme.a('ink', 0.42);

  /* ---------- 维恩图里两三个圆的标准位置（世界坐标） ---------- */
  function vennSets(cx, cy, R, n, apart) {
    const c = C();
    if (n === 2) {
      const d = apart ? R * 1.25 : R * 0.62;
      return [{ cx: cx - d, cy, r: R, color: c.accent, label: 'A' }, { cx: cx + d, cy, r: R, color: c.green, label: 'B' }];
    }
    return [
      { cx: cx - R * 0.55, cy: cy + R * 0.32, r: R, color: c.accent, label: 'A' },
      { cx: cx + R * 0.55, cy: cy + R * 0.32, r: R, color: c.green, label: 'B' },
      { cx, cy: cy - R * 0.62, r: R, color: c.blue, label: 'C', ly: cy - R * 0.62 - R, lx: cx },
    ];
  }

  /* ---------- 频率路径的小画板（对数横轴） ---------- */
  function freqPlot(F, o) {
    const st = { ys: [] };
    const p = new Plot(F.body, {
      xmin: -0.15, xmax: 4.3, ymin: o.ymin, ymax: o.ymax, height: o.height || 280, grid: true, axes: true,
      xlabel: '次数', ylabel: '', xstep: 1, ystep: o.ystep || 0.1,
      xfmt: v => (Math.abs(v - Math.round(v)) < 1e-6 ? PR.big(Math.pow(10, Math.round(v))) : ''), yfmt: v => U.fmt(v, 2),
      draw(p) {
        const c = C();
        (o.lines || []).forEach(L => {
          p.hline(L.y, { color: c[L.color] || L.color, width: 1.6, dash: L.dash ? [6, 5] : null, glow: false });
          p.label(L.label, p.v.xmax, L.y, { align: 'right', dx: -6, dy: L.below ? 11 : -10, size: 12, color: c[L.color] || L.color, bg: true });
        });
        if (st.ys.length) {
          PR.running(p, st.ys, { log: true, color: c.gold, width: 2.2 });
          p.dot(Math.log10(st.ys.length), st.ys[st.ys.length - 1], { r: 4.5, color: c.gold });
        }
      },
    });
    st.p = p;
    st.push = v => { st.ys.push(v); };
    st.fit = () => { const n = st.ys.length; p.setView(-0.15, Math.max(2.3, Math.log10(Math.max(1, n)) + 0.3), o.ymin, o.ymax); };
    return st;
  }

  /* =========================================================
     各幕
     ========================================================= */
  Book.chapter({
    id: "space",
    title: "所有可能",
    subtitle: "样本空间与事件",
    blurb: "把\"可能发生什么\"列成一张清单，把一句话变成一个集合。",
    question: "Wordle 每猜一个词，屏幕上亮出一排绿、黄、灰。**这排颜色把所有可能的答案切成了几块？**",
    outro: "样本空间是所有可能结果的清单，事件是它的子集，\"且、或、非\"是交、并、补。下一章，我们学会数清一个集合里有多少个结果。",
    scenes: [
      /* ================= 1 叙事：一排颜色 ================= */
      {
        id: 'wordle', kind: 'story', title: '一排颜色',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const N = WORDS.length;
          const truthSplit = splitBy('crane', WORDS).length;
          U.paras(text, [
            '2021 年 10 月，软件工程师乔希·沃德尔（Josh Wardle）把一个原本写给伴侣玩的猜词游戏放上了网：**Wordle**。每天一个五字母的英文单词，六次机会。两个月里，玩家从几十人涨到几十万；2022 年 1 月，《纽约时报》买下了它。',
            '每猜一个词，五个格子各亮一种颜色：{b|绿}——字母对，位置也对；{s|黄}——答案里有这个字母，但不在这一位；灰——答案里没有它。五格、每格三种颜色，一共 $3^5=243$ 种颜色排列。',
            '这排颜色到底告诉了你什么？换个角度看：它把**所有可能的答案**分成了好几堆——同一堆里的词，给出的颜色一模一样。看到颜色，你就知道答案在哪一堆。',
          ]);
          let firstCrane = !!ctx.state.tried;
          const G = PR.guess(text, ctx, {
            id: 'v1.space.split', label: '右边的词表有 ' + N + ' 个词。用 **crane** 当第一猜，它的颜色会把词表切成多少块？（最多 243 块）',
            min: 1, max: 243, step: 1, value: 30, fmt: v => U.fmt(v, 0) + ' 块', truth: truthSplit,
          });
          U.paras(text, [
            '右图是本书自选的 ' + N + ' 个常见五字母词（示意，不是 Wordle 的官方答案表）。输入一个猜测，看它把词表切成几块；点一块，看看里面是哪些词。',
            '好的第一猜，要让最大的一块尽量小。试试 crane、audio、fuzzy，或者你自己的词。',
            '这一章讲的就是这件事的语言：所有可能的结果列成一张清单，叫**样本空间**；一句话（"答案含 r，但不在第 2 位"）挑出清单里的一部分，叫**事件**。',
          ]);

          let guess = '', groups = splitBy('', WORDS), sel = -1, lay = null, layKey = '';
          const F = W.figure(fig, { title: '一次猜测，把词表切成几块' });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 360, grid: false, axes: false, cursor: 'pointer',
            draw(p) {
              const c = C(), pad = 12, top = guess ? 46 : 12;
              const key = p.W + 'x' + p.H + ':' + guess;
              if (key !== layKey) { lay = packBlocks(groups.map(g => g.words.length), p.W - 2 * pad, p.H - top - pad); layKey = key; }
              if (guess) {
                drawTiles(p, pad, 10, 24, null, guess);
                p.labelPx('的颜色把 ' + N + ' 个词切成 ' + groups.length + ' 块', pad + 5 * 27 + 8, 22, { size: 12.5, color: c.ink2 });
              }
              const s = lay.s, oy = top + Math.max(0, (p.H - top - pad - lay.height) / 2);
              p.px(g => {
                groups.forEach((gr, k) => {
                  const R = lay.rects[k];
                  const col = guess ? hue(k, sel < 0 || sel === k ? 0.9 : 0.28) : Theme.a('blue', 0.75);
                  g.fillStyle = col;
                  gr.words.forEach((w, n) => {
                    const cx = pad + R.x + (n % R.cols) * s, cy = oy + R.y + Math.floor(n / R.cols) * s;
                    const m = Math.max(0.6, s * 0.12);
                    g.fillRect(cx + m, cy + m, s - 2 * m, s - 2 * m);
                  });
                  if (sel === k) { g.strokeStyle = c.accent; g.lineWidth = 2; g.strokeRect(pad + R.x - 3, oy + R.y - 3, R.w + 6, R.h + 6); }
                });
              });
              p._hit2 = (px, py) => groups.findIndex((gr, k) => { const R = lay.rects[k]; return px >= pad + R.x - 2 && px <= pad + R.x + R.w + 2 && py >= oy + R.y - 2 && py <= oy + R.y + R.h + 2; });
            },
          });
          p.pointer({ down(x, y) { const k = p._hit2 ? p._hit2(p.X(x), p.Y(y)) : -1; sel = k === sel ? -1 : k; upd(); } });
          const inp = el('input', { class: 'o1-in', type: 'text', maxlength: 5, placeholder: '五个字母', autocomplete: 'off', spellcheck: 'false', 'aria-label': '你的猜测' });
          inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(inp.value); });
          const goBtn = W.btn('猜', () => go(inp.value), { small: true, kind: 'primary' });
          const presets = W.seg(['crane', 'audio', 'fuzzy'].map(w => ({ label: w, value: w })), { value: null, onChange: v => { inp.value = v; go(v); } });
          presets.value = null;
          F.controls.append(inp, goBtn, presets);
          const ro = W.readouts(fig);
          const rN = W.readout('词表', { parent: ro, color: 'blue', value: String(N) });
          const rK = W.readout('块数', { parent: ro, color: 'gold' });
          const rM = W.readout('最大的一块', { parent: ro });
          const rS = W.readout('选中的块', { parent: ro, color: 'accent' });
          function go(w) {
            w = String(w || '').trim().toLowerCase();
            if (!/^[a-z]{5}$/.test(w)) { ctx.toast('请输入五个英文字母'); return; }
            guess = w; groups = splitBy(w, WORDS); sel = -1; presets.value = ['crane', 'audio', 'fuzzy'].includes(w) ? w : null;
            upd();
            if (w === 'crane' && !firstCrane) {
              firstCrane = true; ctx.state.tried = true; ctx.save();
              const msg = G.locked ? '你猜的是 ' + U.fmt(G.value, 0) + ' 块；实际是 **' + groups.length + ' 块**，最大的一块 ' + groups[0].words.length + ' 个词。' : 'crane 把词表切成了 **' + groups.length + ' 块**，最大的一块 ' + groups[0].words.length + ' 个词。';
              more(ctx, text, [W.callout(null, { kind: 'note', title: '揭晓', text: msg + '大多数块只有一两个词：一次猜测就把 ' + N + ' 种可能缩小到了几个。243 种颜色排列里，用上的只是一小部分。' })]);
            }
          }
          function upd() {
            rK.set(guess ? String(groups.length) : '1');
            rM.set(String(groups[0].words.length));
            if (sel >= 0) {
              const gr = groups[sel], ws = gr.words;
              rS.set(ws.length + ' 个词');
              F.setCaption((gr.pat ? tilesHtml(gr.pat) : '') + '<span class="o1-words">' + ws.slice(0, 16).join(' · ') + (ws.length > 16 ? ' …' : '') + '</span>');
            } else {
              rS.set('—');
              F.setCaption(guess ? '每个小方格是一个词，同一种颜色是同一块：答案若在这一块，你看到的颜色就一样。点一块看看。' : '还没有猜：' + N + ' 个词都可能是答案。');
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：样本空间 ================= */
      {
        id: 'omega', kind: 'lesson', title: '样本空间',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '要谈"有多大可能"，得先说清楚"可能发生什么"。Wordle 的答案是词表里的某一个词；掷两颗骰子、抛两次硬币、把一篇作文交给检测器，又各有哪些可能？先把**所有可能**一个不漏地列出来。' });
          U.paras(text, [
            '掷两颗骰子，一次结果是一对数 $(i,j)$：第一颗 $i$ 点，第二颗 $j$ 点。$(1,6)$ 与 $(6,1)$ 是两个不同的结果——就算两颗骰子长得一样，也可以想象给它们编了号。',
          ]);
          W.keybox(text, {
            title: '样本空间',
            tex: '\\cP{\\Omega}=\\{(i,j)\\mid i,j=1,2,\\dots,6\\},\\qquad |\\cP{\\Omega}|=36',
            note: '一次试验所有可能结果的清单，记作 $\\Omega$。清单要**互不重叠**（每次恰好出现一个）、**一个不漏**（总会出现其中一个）。',
          });
          U.paras(text, [
            '换一个试验，清单就换一张。抛两次硬币：$\\Omega=\\{$正正, 正反, 反正, 反反$\\}$。',
            '把一篇作文交给检测器：它可能是 {a|AI 写的}或{p|人写的}，检测器可能{b|报警}或不报警——$\\Omega$ 是 2 × 2 = 4 个结果。这就是本卷终极问题的舞台。',
            '右图选一个试验，做 100 次、1000 次。骰子和硬币的格子长得差不多一样快；作文那四格却快慢悬殊（按全班两成用 AI、检测器 26% / 9% 模拟）——**清单上的结果不一定等可能**。',
            '第三章只在等可能时"数格子"算概率；作文那四格各有多大，要等到第五、七章。',
          ]);

          const MODES = {
            dice: { n: 36, label: '两颗骰子' },
            coin: { n: 4, label: '抛两次硬币', cells: ['正正', '正反', '反正', '反反'] },
            det: { n: 4, label: '检测一篇作文' },
          };
          let mode = 'dice', counts = {}, total = 0, last = null;
          let rng = PR.rng(101);
          const sample = () => {
            if (mode === 'dice') return [1 + rng.int(6), 1 + rng.int(6)];
            if (mode === 'coin') return [rng.int(2), rng.int(2)];
            const ai = rng() < 0.2, flag = rng() < (ai ? PR.DET.tpr : PR.DET.fpr);
            return [flag ? 0 : 1, ai ? 0 : 1];
          };
          const key = a => a[0] + ',' + a[1];
          const F = W.figure(fig, { title: '列出所有可能' });
          const p = new Plot(F.body, {
            xmin: -0.4, xmax: 6.8, ymin: -0.6, ymax: 6.8, equal: true, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C();
              if (mode === 'dice') {
                const mx = Math.max(1, ...Object.values(counts));
                grid(p, {
                  fill: (i, j) => (counts[i + ',' + j] ? Theme.a('gold', 0.12 + 0.5 * counts[i + ',' + j] / mx) : null),
                  ring: (i, j) => (last && last[0] === i && last[1] === j ? c.gold : null),
                  text: (i, j) => (total ? String(counts[i + ',' + j] || 0) : '(' + i + ',' + j + ')'),
                  textSize: total ? 11 : 10,
                });
                p.label('第一颗 →', 6.55, -0.25, { align: 'right', size: 12, color: c.muted });
                p.label('↑ 第二颗', -0.2, 6.62, { size: 12, color: c.muted });
                return;
              }
              // 2 × 2：横向 a ∈ {0,1}，纵向 b ∈ {0,1}（b=0 在上）
              const X0 = 0.9, Y0 = 0.4, S = 2.7;
              const head = mode === 'coin' ? [['第一次正', '第一次反'], ['第二次正', '第二次反']] : [['报警', '不报警'], ['AI 写', '人写']];
              for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
                const x = X0 + a * S, y = Y0 + (1 - b) * S, k = a + ',' + b, n = counts[k] || 0;
                const base = mode === 'det' ? (b === 0 ? c.accent : c.blue) : c.blue;
                p.rect(x + 0.06, y + 0.06, S - 0.12, S - 0.12, { fill: Theme.a(base, total ? 0.08 + 0.55 * n / Math.max(1, total) : 0.14), color: mode === 'det' && a === 0 ? c.green : Theme.a('ink2', 0.35), width: mode === 'det' && a === 0 ? 2 : 1, glow: false });
                if (last && key(last) === k) p.rect(x + 0.06, y + 0.06, S - 0.12, S - 0.12, { color: c.gold, width: 2.6, glow: false });
                const name = mode === 'coin' ? MODES.coin.cells[a * 2 + b] : (b === 0 ? 'AI 写' : '人写') + ' · ' + (a === 0 ? '报警' : '不报警');
                p.label(name, x + S / 2, y + S / 2 + 0.35, { align: 'center', size: 14, color: c.ink });
                if (total) p.label(PR.big(n) + '（' + PR.pct(n / total, 1) + '）', x + S / 2, y + S / 2 - 0.35, { align: 'center', size: 12, mono: true, color: c.gold });
              }
              head[0].forEach((t, a) => p.label(t, X0 + a * S + S / 2, Y0 + 2 * S + 0.3, { align: 'center', size: 12, color: mode === 'det' && a === 0 ? c.green : c.muted }));
              head[1].forEach((t, b) => p.label(t, X0 - 0.12, Y0 + (1 - b) * S + S / 2, { align: 'right', size: 12, color: mode === 'det' ? (b === 0 ? c.accent : c.blue) : c.muted }));
            },
          });
          const seg = W.seg(Object.keys(MODES).map(k => ({ label: MODES[k].label, value: k })), { value: mode, onChange: v => { mode = v; reset(); } });
          F.controls.append(seg);
          const sim = PR.simPanel(F.controls, { steps: [1, 100, 1000], verb: '做',
            onStep: n => { for (let k = 0; k < n; k++) { last = sample(); const kk = key(last); counts[kk] = (counts[kk] || 0) + 1; total++; } upd(); },
            onReset: () => reset() });
          const ro = W.readouts(fig);
          const rO = W.readout('$|\\Omega|$', { parent: ro, color: 'blue' });
          const rT = W.readout('做了几次', { parent: ro, color: 'gold' });
          const rL = W.readout('最近一次', { parent: ro });
          function reset() { counts = {}; total = 0; last = null; sim.total = 0; rng = PR.rng(PR.seed()); upd(); }
          function upd() {
            rO.set(String(MODES[mode].n));
            rT.set(PR.big(total));
            rL.set(!last ? '—' : mode === 'dice' ? '(' + last[0] + ', ' + last[1] + ')' : mode === 'coin' ? MODES.coin.cells[last[0] * 2 + last[1]] : (last[1] === 0 ? 'AI 写' : '人写') + '，' + (last[0] === 0 ? '报警' : '不报警'));
            F.setCaption(mode === 'dice' ? '36 个有序结果。格子里的数是出现次数，颜色越亮越多。' : mode === 'coin' ? '四个结果：正反与反正是两个不同的结果。' : '{b|绿框}是"报警"的两格。四格的大小相差很远：清单上的结果不等可能。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：事件是子集 ================= */
      {
        id: 'events', kind: 'lesson', title: '事件是子集',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '"两颗骰子的和是 7"——这样一句话，在 36 格的清单上是什么？要算它的概率，先得知道它到底指哪些结果。' });
          U.paras(text, [
            '一句话会挑出清单里**使它成立**的那些结果：和为 7 的是 $(1,6),(2,5),\\dots,(6,1)$ 这 6 格。把它们圈起来，得到 $\\Omega$ 的一个子集——这就是**事件**。',
          ]);
          W.keybox(text, {
            title: '事件',
            tex: '\\cA{A}\\subseteq\\cP{\\Omega},\\qquad \\text{结果}\\ \\omega\\in \\cA{A}\\iff \\cA{A}\\ \\text{发生}',
            note: '事件是样本空间的子集。掷出 $(2,5)$，"和为 7"就发生了，"两颗相同"没有发生。',
          });
          U.paras(text, [
            '右图选一句话，看它点亮哪些格子。也可以直接点格子，自己圈一个事件，看看它是哪句话。',
            '两个特殊的事件：一格不圈，是**不可能事件** $\\varnothing$；全部圈上，是**必然事件** $\\Omega$。每格可圈可不圈，36 格的事件一共有 $2^{36}=' + PR.big(Math.pow(2, 36)) + '$ 个——绝大多数说不出一句简单的话。',
            '措辞不同，也可以是同一个事件："和为 12"与"两颗都是 6"圈出的是同一格。事件只认集合，不认说法。',
          ]);
          W.quiz(text, {
            q: '下面哪一句话圈出的格子**最多**？',
            options: ['和为 7', '至少一个 6', '两颗相同', '和至少为 10'], answer: 1, cols: 2, retry: true, hint: '在右图里逐一点亮数一数。',
            explain: '"至少一个 6"有 11 格：第一颗是 6 的 6 格，加上第二颗是 6 的 6 格，$(6,6)$ 被数了两次，减去 1。其余三句各 6 格。',
            onResult: ok => { if (ok) ctx.award('o1-omega'); },
          });

          let cur = new Set(cellsOf(SENT[0].f)), which = 0;
          const F = W.figure(fig, { title: '一句话，一组格子', legend: [['accent', '事件 $A$'], ['blue', '$\\Omega$']] });
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 6.7, ymin: -0.1, ymax: 6.7, equal: true, height: 330, grid: false, axes: false, cursor: 'pointer',
            draw(p) {
              const c = C();
              grid(p, { fill: (i, j) => (cur.has(i * 10 + j) ? Theme.a('accent', 0.62) : null), ring: (i, j) => (cur.has(i * 10 + j) ? c.accent : null) });
            },
          });
          p.pointer({ down(x, y) { const ij = cellAt(x, y); if (!ij) return; const k = ij[0] * 10 + ij[1]; if (cur.has(k)) cur.delete(k); else cur.add(k); which = -1; seg.value = null; upd(); } });
          const seg = W.seg(SENT.map((s, k) => ({ label: s.k, value: k })), { value: 0, onChange: v => { which = v; cur = cellsOf(SENT[v].f); upd(); } });
          const clr = W.btn('清空', () => { cur = new Set(); which = -1; seg.value = null; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, clr);
          const ro = W.readouts(fig);
          const rN = W.readout('$|A|$（格数）', { parent: ro, color: 'accent' });
          const rW = W.readout('这组格子是', { parent: ro });
          function upd() {
            rN.set(cur.size + ' / 36');
            const hits = SENT.concat(SENT_MORE).filter(s => sameSet(cellsOf(s.f), cur)).map(s => s.k);
            rW.set(hits.length ? hits.slice(0, 2).join(' = ') : '<span style="font-size:.85em">说不出简单的话（仍是一个事件）</span>');
            F.setCaption(which >= 0 ? '"' + SENT[which].k + '"圈出 ' + cur.size + ' 格。点格子可以增删。' : '点格子增删；右下的读数会试着认出这是哪句话。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：且、或、非 ================= */
      {
        id: 'ops', kind: 'lesson', title: '且、或、非',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '句子会用"且""或""不"连起来："至少一个 6，**且**和至少为 10"是哪些格子？一句话是一个集合，那么连接句子的词，就该是集合之间的运算。' });
          U.paras(text, [
            '"A 且 B"：两句都成立，是两个集合的公共部分——**交** $A\\cap B$。"A 或 B"：至少一句成立（两句都成立也算）——**并** $A\\cup B$。"非 A"：$\\Omega$ 里 $A$ 以外的部分——**补** $\\bar A$。',
          ]);
          W.keybox(text, {
            title: '事件的运算',
            tex: '\\begin{aligned}\\cA{A}\\cap\\cB{B}&\\quad A\\ \\text{且}\\ B\\\\ \\cA{A}\\cup\\cB{B}&\\quad A\\ \\text{或}\\ B\\ \\text{（至少一个）}\\\\ \\bar{\\cA{A}}&\\quad \\text{非}\\ A\\\\ \\cA{A}\\cap\\bar{\\cB{B}}&\\quad A\\ \\text{但不}\\ B\\end{aligned}',
            note: '$A\\cap B=\\varnothing$ 时，说 $A$ 与 $B$ **互斥**：不可能同时发生。',
          });
          U.paras(text, [
            '右图左边是维恩图，右边是 36 格，同一个运算同时亮起来。格子左上角的{a|朱色}小角表示属于 $A$，右下角的{b|绿色}小角表示属于 $B$。',
            '换到第二组："两颗相同"与"和为 7"。它们没有一个公共的格子（相同的两颗，和总是偶数），维恩图上两个圆分开了：这两个事件**互斥**。',
            '留心日常语言里的"或"：有时是"二选一"（要么……要么……）。数学里的"或"默认**包括两个都**。',
          ]);
          W.quiz(text, {
            q: '$A$ = "考试及格"，$B$ = "作业交齐"。"及格了，但作业没交齐"是哪个事件？',
            options: ['$A\\cap B$', '$A\\cup\\bar B$', '$A\\cap\\bar B$', '$\\bar A\\cap B$'], answer: 2, cols: 2,
            explain: '"及格"是 $A$，"作业没交齐"是 $\\bar B$，"但"在这里就是"且"：$A\\cap\\bar B$，也写作 $A\\setminus B$。',
            onResult: () => ctx.award('o1-ops'),
          });

          const PAIRS = [
            { A: SENT[1], B: SENT[4], apart: false },
            { A: SENT[2], B: SENT[0], apart: true },
          ];
          const OPS = [
            { k: 'and', label: '$A\\cap B$', f: (a, b) => a && b, d: 'A 且 B' },
            { k: 'or', label: '$A\\cup B$', f: (a, b) => a || b, d: 'A 或 B' },
            { k: 'not', label: '$\\bar A$', f: a => !a, d: '非 A' },
            { k: 'diff', label: '$A\\cap\\bar B$', f: (a, b) => a && !b, d: 'A 但不 B' },
          ];
          let pi = 0, oi = 0;
          const seen = new Set([0]);
          const F = W.figure(fig, { title: '同一个运算，两种画法', legend: [['accent', '$A$'], ['green', '$B$'], ['ink', '结果']] });
          const p = new Plot(F.body, {
            xmin: -7.6, xmax: 6.75, ymin: -0.1, ymax: 6.9, equal: true, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), P = PAIRS[pi], op = OPS[oi];
              const sets = vennSets(-3.95, 3.15, 1.75, 2, P.apart);
              PR.venn(p, { sets, box: [-7.4, 0.2, -0.5, 6.3], shade: (a, b) => (op.f(a, b) ? RES() : null) });
              grid(p, {
                fill: (i, j) => (op.f(P.A.f(i, j), P.B.f(i, j)) ? RES() : null),
                a: (i, j) => P.A.f(i, j), b: (i, j) => P.B.f(i, j),
              });
              p.label('A：' + P.A.k, -7.3, 6.65, { size: 12, color: c.accent });
              p.label('B：' + P.B.k, -3.6, 6.65, { size: 12, color: c.green });
            },
          });
          const sp = W.seg([{ label: '至少一个 6 · 和 ≥ 10', value: 0 }, { label: '两颗相同 · 和为 7', value: 1 }], { value: 0, onChange: v => { pi = v; upd(); } });
          const so = W.seg(OPS.map((o, k) => ({ label: o.label, value: k })), { value: 0, onChange: v => { oi = v; seen.add(v); if (seen.size >= 3) ctx.award('o1-ops'); upd(); } });
          F.controls.append(sp, so);
          const ro = W.readouts(fig);
          const rA = W.readout('$|A|$', { parent: ro, color: 'accent' });
          const rB = W.readout('$|B|$', { parent: ro, color: 'green' });
          const rR = W.readout('结果的格数', { parent: ro });
          const rX = W.readout('$A\\cap B$', { parent: ro });
          function upd() {
            const P = PAIRS[pi], op = OPS[oi];
            let na = 0, nb = 0, nr = 0, nab = 0;
            for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
              const a = P.A.f(i, j), b = P.B.f(i, j);
              na += a; nb += b; nab += a && b; nr += op.f(a, b) ? 1 : 0;
            }
            rA.set(String(na)); rB.set(String(nb)); rR.set(String(nr));
            rX.set(nab ? nab + ' 格' : '∅（互斥）');
            F.setCaption(op.d + '：' + nr + ' 格。' + (oi === 1 && nab ? '注意：$|A\\cup B|=' + nr + '$，不是 $' + na + '+' + nb + '$——公共的 ' + nab + ' 格只算一次（第四章的话题）。' : oi === 2 ? '补：$\\Omega$ 里不属于 $A$ 的 ' + nr + ' 格，$36-' + na + '=' + nr + '$。' : ''));
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 悖论：达朗贝尔的两种清单 ================= */
      {
        id: 'dalembert', kind: 'paradox', title: '达朗贝尔的两种清单',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1754 年，狄德罗与达朗贝尔主编的《百科全书》第四卷里，有一个词条叫"正面还是反面"（*Croix ou pile*），作者是达朗贝尔——当时欧洲最有名的数学家之一。',
            '他问：抛两次硬币，**至少出现一次正面**的概率是多少？',
          ]);
          PR.guess(text, ctx, { id: 'v1.space.twoheads', label: '抛两次硬币，至少出现一次正面的概率是多少？', min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => PR.pct(v, 0), truth: 0.75 });
          U.paras(text, [
            '达朗贝尔的答案是 $\\tfrac23$。理由：第一次就是正面，就不必再抛了；所以只有三种结果——**正**、**反正**、**反反**，其中两种有正面。',
            '右图真的抛一抛：每局抛两次，记下"至少一次正面"的频率。{a|朱色虚线}是达朗贝尔的 $\\tfrac23$，{p|蓝线}是另一个候选 $\\tfrac34$。',
          ]);
          W.reveal(text, {
            label: '频率停在哪里？看推导',
            build(b) {
              U.paras(b, [
                '把两次都抛完（哪怕第一次已经是正面）：$\\cP{\\Omega}=\\{$正正, 正反, 反正, 反反$\\}$。两次抛掷对称，这四个结果**等可能**；含正面的有 3 个，所以是 $\\tfrac34$。',
                '达朗贝尔清单里的"正"，其实是"正正"和"正反"合在一起——它的机会是 $\\tfrac12$，不是 $\\tfrac13$。三个结果并不一样大。',
                '回看：清单可以有很多种写法，各自都没有列错；但只有**等可能**的清单，才能靠"数一数"来算概率。列清单时，宁可列得细一点。',
              ]);
            },
          });

          let rng = PR.rng(1754), games = 0, hits = 0, last = '';
          const F = W.figure(fig, { title: '至少一次正面的频率', legend: [['gold', '频率'], ['accent', '$\\tfrac23$', 'dash'], ['blue', '$\\tfrac34$']] });
          const fp = freqPlot(F, { ymin: 0.4, ymax: 1.02, ystep: 0.1, height: 300, lines: [{ y: 2 / 3, color: 'accent', dash: true, label: '达朗贝尔 2/3', below: true }, { y: 0.75, color: 'blue', label: '3/4' }] });
          const play = n => {
            for (let k = 0; k < n && games < 200000; k++) {
              const a = rng() < 0.5, b = rng() < 0.5;
              games++; if (a || b) hits++;
              if (n <= 100 || k > n - 2) last = (a ? '正' : '反') + (b ? '正' : '反');
              fp.push(hits / games);
            }
            fp.fit(); upd();
          };
          PR.simPanel(F.controls, { steps: [1, 10, 100, 10000], verb: '抛', onStep: play, onReset: () => { rng = PR.rng(PR.seed()); games = 0; hits = 0; last = ''; fp.ys.length = 0; fp.fit(); upd(); } });
          F.setCaption('横轴是局数（对数刻度）。每局抛两次硬币。');
          const ro = W.readouts(fig);
          const rG = W.readout('局数', { parent: ro });
          const rL = W.readout('最近一局', { parent: ro });
          const rF = W.readout('至少一次正面的频率', { parent: ro, color: 'gold' });
          function upd() { rG.set(PR.big(games)); rL.set(last || '—'); rF.set(games ? U.fmt(hits / games, 4, { fixed: true }) : '—'); fp.p.request(); }
          upd();
        },
      },

      /* ================= 7 应用 · 历史：伽利略的三颗骰子 ================= */
      {
        id: 'galileo', kind: 'world', tag: '历史', title: '伽利略的三颗骰子',
        render(body, ctx) {
          /* 全部分拆与有序结果 */
          const parts = s => { const r = []; for (let a = 6; a >= 1; a--) for (let b = a; b >= 1; b--) { const c3 = s - a - b; if (c3 >= 1 && c3 <= b) r.push([a, b, c3]); } return r; };
          const orders = q => (q[0] === q[1] && q[1] === q[2] ? 1 : q[0] === q[1] || q[1] === q[2] ? 3 : 6);
          const ways = s => parts(s).reduce((t, q) => t + orders(q), 0);
          /* ---- 第一节：凑法与有序结果 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '17 世纪初，伽利略写过一篇短文《关于骰子的发现》（*Sopra le scoperte dei dadi*），回答赌桌上的一个疑问：',
            '掷三颗骰子，点数和为 9 有六种凑法（6+2+1、5+3+1、5+2+2、4+4+1、4+3+2、3+3+3），和为 10 也有六种凑法。可是常玩的人觉得，10 比 9 出现得多。为什么？',
          ]);
          PR.guess(s1.text, ctx, { id: 'v1.space.dice', label: '三颗骰子，点数和为 9 与和为 10，哪个更常出现？', choices: [{ label: '9 更常见', value: 9 }, { label: '一样常见', value: 0 }, { label: '10 更常见', value: 10 }], truth: 10 });
          U.paras(s1.text, [
            '伽利略的回答：要数的不是"凑法"，而是三颗骰子**各自**的点数——有序结果。三颗骰子共有 $6^3=216$ 个有序结果，它们才是等可能的。',
            '凑法 6+2+1 可以是 (6,2,1)、(6,1,2)、(2,6,1)……共 6 个有序结果；5+2+2 只有 3 个；3+3+3 只有 1 个。右图切换 9 与 10，数一数。',
          ]);
          let sum = 9;
          const F1 = W.figure(s1.fig, { title: '凑法不等可能' });
          const p1 = new Plot(F1.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 7, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), ps = parts(sum), ds = Math.min(26, p.sy(0.72));
              ps.forEach((q, r) => {
                const y = 6.4 - r;
                q.forEach((f, k) => PR.die(p, 0.55 + k * (p.ix(ds * 1.18) - p.ix(0)), y, f, { size: ds }));
                const n = orders(q);
                for (let m = 0; m < 6; m++) p.rect(3.3 + m * 0.75, y - 0.3, 0.6, 0.6, { fill: m < n ? Theme.a('blue', 0.6) : Theme.a('ink2', 0.05), color: Theme.a('blue', m < n ? 0.9 : 0.25), width: 1, glow: false });
                p.label('× ' + n, 8.0, y, { size: 14, mono: true, color: c.blue });
              });
              p.label('共 ' + ways(sum) + ' 个有序结果', 8.0, 0.35, { size: 14, color: c.ink, align: 'left', dx: -60 });
            },
          });
          F1.controls.append(W.seg([{ label: '和为 9', value: 9 }, { label: '和为 10', value: 10 }], { value: 9, onChange: v => { sum = v; upd1(); } }));
          const ro1 = W.readouts(s1.fig);
          const rP = W.readout('凑法', { parent: ro1 });
          const rO = W.readout('有序结果', { parent: ro1, color: 'blue' });
          const rQ = W.readout('概率', { parent: ro1, color: 'blue' });
          function upd1() {
            rP.set(String(parts(sum).length)); rO.set(ways(sum) + ' / 216'); rQ.set(U.md('$' + PR.texFrac(ways(sum), 216) + '\\approx' + PR.pctTex(ways(sum) / 216, 1) + '$'));
            F1.setCaption('每一行是一种凑法；蓝色方块是它对应的有序结果。和为 ' + sum + '：' + parts(sum).map(q => q.join('+') + '（' + orders(q) + '）').join('、') + '。');
            p1.request();
          }
          upd1();

          /* ---- 第二节：模拟 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '数下来：和为 9 有 25 个有序结果，和为 10 有 27 个——$\\tfrac{25}{216}\\approx11.6\\%$ 对 $\\tfrac{27}{216}=12.5\\%$。',
            '差别不到一个百分点。右图掷 100 次、10 000 次：{p|蓝色轮廓}是理论，{s|金色}是频率。掷 100 次时，9 和 10 谁多常常说不准。',
            '能"凭经验"察觉这个差别，得掷非常多次——在本书第五卷，会算出到底要多少次。',
            '回看：和达朗贝尔一样，"凑法"是一张列得太粗的清单。三颗骰子编上号，216 个有序结果才是那张等可能的清单。',
          ]);
          const TH = []; for (let s = 3; s <= 18; s++) TH.push(ways(s) / 216);
          let cnt = new Array(16).fill(0), n = 0, rng = PR.rng(1610);
          const F2 = W.figure(s2.fig, { title: '三颗骰子的和', legend: [['blue', '理论'], ['gold', '频率'], ['accent', '9 与 10']] });
          const p2 = new Plot(F2.body, {
            xmin: 2.2, xmax: 18.8, ymin: -0.012, ymax: 0.16, height: 280, grid: true, axes: true, xstep: 1, ystep: 0.05, xlabel: '和', ylabel: '',
            xfmt: v => (v % 3 === 0 ? String(v) : ''), yfmt: v => U.fmt(v, 2),
            draw(p) {
              PR.bars(p, { xs: TH.map((_, k) => k + 3), theory: TH, sample: n ? cnt.map(v => v / n) : null, highlight: k => k + 3 === 9 || k + 3 === 10 });
            },
          });
          PR.simPanel(F2.controls, { steps: [1, 100, 10000], verb: '掷',
            onStep: m => { for (let k = 0; k < m && n < 1e6; k++) { cnt[rng.int(6) + rng.int(6) + rng.int(6)]++; n++; } upd2(); },
            onReset: () => { cnt.fill(0); n = 0; rng = PR.rng(PR.seed()); upd2(); } });
          const ro2 = W.readouts(s2.fig);
          const rN = W.readout('次数', { parent: ro2 });
          const r9 = W.readout('和为 9 的频率', { parent: ro2, color: 'gold' });
          const r10 = W.readout('和为 10 的频率', { parent: ro2, color: 'gold' });
          function upd2() {
            rN.set(PR.big(n));
            r9.set(n ? PR.pct(cnt[6] / n, 1) : '—'); r10.set(n ? PR.pct(cnt[7] / n, 1) : '—');
            F2.setCaption(n ? (cnt[7] > cnt[6] ? '这一回 10 比 9 多。' : cnt[7] < cnt[6] ? '这一回 9 反而比 10 多——次数还不够。' : '这一回一样多。') + '理论：9 是 ' + PR.pct(25 / 216, 1) + '，10 是 ' + PR.pct(27 / 216, 1) + '。' : '先掷几次。');
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 8 应用 · 遗传学：孟德尔的 16 格 ================= */
      {
        id: 'mendel', kind: 'world', tag: '遗传学', title: '孟德尔的 16 格',
        render(body, ctx) {
          const GAM = ['RY', 'Ry', 'rY', 'ry'];
          const round = (a, b) => a[0] === 'R' || b[0] === 'R', yellow = (a, b) => a[1] === 'Y' || b[1] === 'Y';
          const EV = [
            { k: '圆粒', f: (a, b) => round(a, b) },
            { k: '黄色', f: (a, b) => yellow(a, b) },
            { k: '圆且黄', f: (a, b) => round(a, b) && yellow(a, b) },
            { k: '圆或黄', f: (a, b) => round(a, b) || yellow(a, b) },
            { k: '皱且绿', f: (a, b) => !round(a, b) && !yellow(a, b) },
          ];
          /* ---- 第一节：方格里的事件 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '1866 年，孟德尔发表了他的豌豆杂交实验。他把圆粒黄色（$RRYY$）与皱粒绿色（$rryy$）的纯种杂交，第一代全是圆粒黄色（$RrYy$）；再让第一代自交。',
            '第一代每株产生四种配子：$RY$、$Ry$、$rY$、$ry$，各占四分之一（这里假设两对基因各自独立地分配——孟德尔的"自由组合"）。两个亲本各出一个配子，样本空间是 $4\\times4=16$ 个等可能的组合。',
            '圆粒（$R$）对皱粒、黄色（$Y$）对绿色是显性：只要有一个 $R$，就是圆粒。右图选一个事件，数它占几格。',
            '"圆粒"占 12 格，"黄色"也占 12 格，"圆且黄"是交：9 格；"圆且绿""皱且黄"各 3 格，"皱且绿"1 格——这就是著名的 **9 : 3 : 3 : 1**。',
          ]);
          let ev = 2;
          const F1 = W.figure(s1.fig, { title: '16 个等可能的组合（示意的豌豆）', legend: [['gold', '黄色'], ['green', '绿色'], ['accent', '事件']] });
          const p1 = new Plot(F1.body, {
            xmin: -1.2, xmax: 4.15, ymin: -0.15, ymax: 5.1, equal: true, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C();
              GAM.forEach((g, k) => {
                p.label(g, k + 0.5, 4.5, { align: 'center', size: 13, mono: true, color: c.ink2 });
                p.label(g, -0.35, 3.5 - k, { align: 'center', size: 13, mono: true, color: c.ink2 });
              });
              p.label('配子', -0.35, 4.5, { align: 'center', size: 11, color: c.muted });
              const rr = Math.max(6, p.sx(0.26));
              GAM.forEach((a, r) => GAM.forEach((b, k) => {
                const x = k, y = 3 - r, on = EV[ev].f(a, b);
                p.rect(x + 0.04, y + 0.04, 0.92, 0.92, { fill: on ? Theme.a('accent', 0.22) : Theme.a('ink2', 0.05), color: on ? c.accent : Theme.a('ink2', 0.25), width: on ? 2 : 1, glow: false });
                const col = yellow(a, b) ? c.gold : c.green, cx = p.X(x + 0.5), cy = p.Y(y + 0.6);
                p.px(g => {
                  g.fillStyle = col; g.beginPath();
                  if (round(a, b)) g.arc(cx, cy, rr, 0, Math.PI * 2);
                  else for (let t = 0; t <= 24; t++) { const th = t / 24 * Math.PI * 2, R = rr * (0.86 + 0.14 * Math.cos(6 * th)); g[t ? 'lineTo' : 'moveTo'](cx + R * Math.cos(th), cy + R * Math.sin(th)); }
                  g.fill();
                });
                const gt = [a[0], b[0]].sort().join('') + [a[1], b[1]].sort().join('');
                p.label(gt, x + 0.5, y + 0.18, { align: 'center', size: 10, mono: true, color: c.muted });
              }));
            },
          });
          F1.controls.append(W.seg(EV.map((e, k) => ({ label: e.k, value: k })), { value: ev, onChange: v => { ev = v; upd1(); } }));
          const ro1 = W.readouts(s1.fig);
          const rE = W.readout('事件的格数', { parent: ro1, color: 'accent' });
          function upd1() {
            let n = 0; GAM.forEach(a => GAM.forEach(b => { n += EV[ev].f(a, b) ? 1 : 0; }));
            rE.set(n + ' / 16');
            F1.setCaption('圆的是圆粒，带褶边的是皱粒；金色是黄色豆子，绿色是绿色豆子。每格下方是基因型。' + (ev === 3 ? '"圆或黄"是并：只排除了"皱且绿"那一格。' : ''));
            p1.request();
          }
          upd1();

          /* ---- 第二节：556 粒种子 ---- */
          const s2 = L.split(body);
          const OBS = [315, 108, 101, 32], LAB = ['圆黄', '圆绿', '皱黄', '皱绿'], RAT = [9, 3, 3, 1], TOT = 556;
          U.paras(s2.text, [
            '孟德尔在第二代里数了 ' + TOT + ' 粒种子：圆黄 315、圆绿 108、皱黄 101、皱绿 32。按 9 : 3 : 3 : 1，应该约是 ' + RAT.map(r => U.fmt(TOT * r / 16, 2)).join('、') + '。',
            '实验数据不会和理论分毫不差。右图按 9 : 3 : 3 : 1 随机"种"出 556 粒，看看一次随机实验通常偏离多少，再和孟德尔的数比一比。',
            '一桩著名的公案：1936 年，统计学家费希尔分析孟德尔的全部数据，认为它们与理论吻合得**好得过分**。这到底说明什么，至今仍有争论——第三章讲"频率"时，你会对这类偏差有更多感觉。',
          ]);
          let sim = null, rng = PR.rng(1866);
          const F2 = W.figure(s2.fig, { title: '理论、孟德尔与一次模拟', legend: [['blue', '9:3:3:1'], ['accent', '孟德尔'], ['gold', '模拟']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.6, xmax: 3.6, ymin: -18, ymax: 360, height: 270, grid: true, axes: true, xstep: 1, ystep: 100, xlabel: '', ylabel: '',
            xfmt: v => LAB[Math.round(v)] || '', yfmt: v => U.fmt(v, 0),
            draw(p) {
              const c = C();
              RAT.forEach((r, k) => {
                const th = TOT * r / 16;
                p.rect(k - 0.36, 0, 0.72, th, { fill: Theme.a('blue', 0.08), color: c.blue, width: 1.6, glow: false });
                p.rect(k - 0.3, 0, 0.26, OBS[k], { fill: Theme.a('accent', 0.75), stroke: false });
                if (sim) p.rect(k + 0.04, 0, 0.26, sim[k], { fill: Theme.a('gold', 0.8), stroke: false });
              });
            },
          });
          const ro2 = W.readouts(s2.fig);
          const rM = W.readout('孟德尔：与理论的最大偏差', { parent: ro2, color: 'accent' });
          const rS = W.readout('这次模拟：最大偏差', { parent: ro2, color: 'gold' });
          const dev = a => Math.max(...a.map((v, k) => Math.abs(v - TOT * RAT[k] / 16)));
          F2.controls.append(W.btn('随机种 556 粒', () => {
            sim = [0, 0, 0, 0];
            for (let i = 0; i < TOT; i++) { const u = rng.int(16); sim[u < 9 ? 0 : u < 12 ? 1 : u < 15 ? 2 : 3]++; }
            upd2();
          }, { small: true, kind: 'primary' }));
          function upd2() {
            rM.set(U.fmt(dev(OBS), 2) + ' 粒'); rS.set(sim ? U.fmt(dev(sim), 2) + ' 粒' : '—');
            F2.setCaption(sim ? '这次模拟：' + sim.map((v, k) => LAB[k] + ' ' + v).join('，') + '。多点几次，看偏差通常有多大。' : '点按钮，按 9:3:3:1 随机种一次。');
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 9 应用 · 医学：孩子可能是什么血型 ================= */
      {
        id: 'blood', kind: 'world', tag: '医学', title: '孩子可能是什么血型',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            'ABO 血型由一对基因决定，每人从父母那里各得一个。等位基因有 A、B、O 三种：A 与 B 都对 O 显性，A 与 B 同时出现时是 AB 型。所以基因型 AO 是 A 型，OO 才是 O 型。',
            '父母各把自己两个基因中的一个传给孩子，各有一半机会。于是孩子的基因型有 2 × 2 = 4 个等可能的组合——一个四格的样本空间。',
            '右图选父母的基因型。AO × BO：四格恰好是 A、B、AB、O 各一——一对 A 型和 B 型的父母，四种血型的孩子都可能生出来。',
            '再试 OO × AB：孩子只可能是 A 型或 B 型。"孩子是 O 型"这个事件，在这张清单上是空集——**不可能事件**。',
            '这是简化的模型，没有考虑罕见的变异（例如孟买血型）。血型只能用来**排除**某些可能，不能证明亲子关系。',
          ]);
          W.quiz(text, {
            q: '父母都是 AO（都是 A 型）。孩子是 O 型的概率是多少？',
            options: ['$0$', '$\\tfrac14$', '$\\tfrac12$', '$\\tfrac34$'], answer: 1, cols: 4,
            explain: '四格是 AA、AO、OA、OO，只有 OO 是 O 型：$\\tfrac14$。两个 A 型的父母，也可能生出 O 型的孩子。',
          });
          const GT = ['AA', 'AO', 'BB', 'BO', 'AB', 'OO'];
          const type = (x, y) => { const s = x + y; return s.includes('A') && s.includes('B') ? 'AB' : s.includes('A') ? 'A' : s.includes('B') ? 'B' : 'O'; };
          const TC = { A: 'accent', B: 'green', AB: 'gold', O: 'blue' };
          let fa = 'AO', mo = 'BO';
          const F = W.figure(fig, { title: '父母各给一个基因', legend: [['accent', 'A 型'], ['green', 'B 型'], ['gold', 'AB 型'], ['blue', 'O 型']] });
          const p = new Plot(F.body, {
            xmin: -1, xmax: 2.2, ymin: -0.15, ymax: 2.75, equal: true, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C();
              p.label('父亲 ' + fa, 1, 2.6, { align: 'center', size: 13, color: c.ink2 });
              p.label('母亲', -0.6, 1.2, { align: 'center', size: 13, color: c.ink2 });
              p.label(mo, -0.6, 0.9, { align: 'center', size: 13, mono: true, color: c.ink2 });
              for (let a = 0; a < 2; a++) {
                p.label(fa[a], a + 0.5, 2.25, { align: 'center', size: 15, mono: true, color: c.ink });
                p.label(mo[a], -0.15, 1.5 - a, { align: 'center', size: 15, mono: true, color: c.ink });
              }
              for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
                const t = type(fa[a], mo[b]), col = c[TC[t]], x = a, y = 1 - b;
                p.rect(x + 0.04, y + 0.04, 0.92, 0.92, { fill: Theme.a(col, 0.3), color: col, width: 1.6, glow: false });
                p.label(t + ' 型', x + 0.5, y + 0.6, { align: 'center', size: 15, color: c.ink });
                p.label([fa[a], mo[b]].sort().join(''), x + 0.5, y + 0.3, { align: 'center', size: 12, mono: true, color: c.muted });
              }
            },
          });
          const sf = W.seg(GT.map(g => ({ label: g, value: g })), { value: fa, onChange: v => { fa = v; upd(); } });
          const sm = W.seg(GT.map(g => ({ label: g, value: g })), { value: mo, onChange: v => { mo = v; upd(); } });
          F.controls.append(el('span', { class: 'small muted', text: '父' }), sf, el('span', { class: 'small muted', text: '母' }), sm);
          const ro = W.readouts(fig);
          const R = {};
          ['A', 'B', 'AB', 'O'].forEach(t => { R[t] = W.readout(t + ' 型', { parent: ro, color: TC[t] }); });
          function upd() {
            const n = { A: 0, B: 0, AB: 0, O: 0 };
            for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) n[type(fa[a], mo[b])]++;
            Object.keys(n).forEach(t => R[t].set(n[t] ? U.md('$' + PR.texFrac(n[t], 4) + '$') : '0（∅）'));
            F.setCaption('父亲 ' + fa + '（' + type(fa[0], fa[1]) + ' 型）× 母亲 ' + mo + '（' + type(mo[0], mo[1]) + ' 型）。四格等可能；读数是各血型占几格。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 应用 · 工程：串联与并联 ================= */
      {
        id: 'circuit', kind: 'world', tag: '工程', title: '串联与并联',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '两个开关、一盏灯。每个开关有通、断两种状态，样本空间是 4 个结果：(通, 通)、(通, 断)、(断, 通)、(断, 断)。',
            '**串联**：电流要依次穿过两个开关，两个都通，灯才亮。{灯亮} = {开关 1 通} $\\cap$ {开关 2 通}。',
            '**并联**：电流走哪条路都行，至少一个通，灯就亮。{灯亮} = {开关 1 通} $\\cup$ {开关 2 通}。',
            '右图点开关，或者切换接法；右上角的小方格是 4 个结果，亮着的是"灯亮"这个事件。',
            '反过来看"灯不亮"：串联时，只要**有一个**断就够——{开关 1 断} $\\cup$ {开关 2 断}；并联时，要**两个都**断。"且"的补是"或"，"或"的补是"且"：这是德摩根律，第十四幕证明它。',
            '工程里两种接法各有用处：要两把钥匙同时转动才能启动的装置，是串联——一个人弄错也启动不了；主电源与备用电源，是并联——一个坏了另一个顶上。它们各自有多可靠，要等第四、六章来算。',
          ]);
          let s = [true, false], mode = 'series';
          const lit = (a, b) => (mode === 'series' ? a && b : a || b);
          const SW = [[2.2, 2.6], [5.2, 2.6]];
          const F = W.figure(fig, { title: '点开关', legend: [['gold', '灯亮'], ['blue', '$\\Omega$ 的 4 个结果']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 5.4, equal: true, height: 300, grid: false, axes: false, cursor: 'pointer',
            draw(p) {
              const c = C(), on = lit(s[0], s[1]);
              const wire = (pts, live) => p.path(pts, { color: live ? c.gold : Theme.a('ink2', 0.55), width: live ? 2.6 : 1.6, glow: live });
              // 电池在左，灯在右
              const sw = (k, x, y) => {
                p.dot(x - 0.5, y, { r: 3.5, color: c.ink2, glow: false, ring: 0 }); p.dot(x + 0.5, y, { r: 3.5, color: c.ink2, glow: false, ring: 0 });
                const ang = s[k] ? 0 : 0.55;
                p.seg(x - 0.5, y, x - 0.5 + Math.cos(ang), y + Math.sin(ang), { color: s[k] ? c.gold : c.ink2, width: 3, glow: s[k] });
                p.label('开关 ' + (k + 1) + (s[k] ? '：通' : '：断'), x, y - 0.5, { align: 'center', size: 12, color: s[k] ? c.gold : c.muted });
              };
              if (mode === 'series') {
                SW[0] = [2.2, 2.6]; SW[1] = [5.2, 2.6];
                const live = on;
                wire([[0.6, 1.0], [0.6, 2.6], [1.7, 2.6]], live); wire([[2.7, 2.6], [4.7, 2.6]], live); wire([[5.7, 2.6], [7.4, 2.6], [7.4, 1.0], [0.6, 1.0]], live);
                sw(0, SW[0][0], SW[0][1]); sw(1, SW[1][0], SW[1][1]);
              } else {
                SW[0] = [3.7, 3.4]; SW[1] = [3.7, 1.9];
                wire([[0.6, 1.0], [0.6, 2.65], [2.0, 2.65]], on); wire([[2.0, 1.9], [2.0, 3.4], [3.2, 3.4]], on); wire([[2.0, 1.9], [3.2, 1.9]], on);
                wire([[4.2, 3.4], [5.4, 3.4], [5.4, 1.9], [4.2, 1.9]], on); wire([[5.4, 2.65], [7.4, 2.65], [7.4, 1.0], [0.6, 1.0]], on);
                sw(0, SW[0][0], SW[0][1]); sw(1, SW[1][0], SW[1][1]);
              }
              // 电池
              p.seg(0.35, 1.8, 0.85, 1.8, { color: c.ink2, width: 2.4, glow: false }); p.seg(0.48, 1.62, 0.72, 1.62, { color: c.ink2, width: 2.4, glow: false });
              // 灯
              const lx = 7.4, ly = 1.8;
              if (on) p.dot(lx, ly, { r: 20, color: Theme.a('gold', 0.35), glow: false, ring: 0 });
              p.circle(lx, ly, 0.38, { color: on ? c.gold : c.ink2, width: 2, fill: on ? Theme.a('gold', 0.8) : Theme.a('ink2', 0.08) });
              p.label(on ? '灯亮' : '灯不亮', lx, ly - 0.7, { align: 'center', size: 13, color: on ? c.gold : c.muted });
              // Ω 的 4 格
              const gx = 8.3, gy = 3.1, S = 0.68;
              p.label('Ω', gx + S, gy + 2 * S + 0.3, { align: 'center', size: 14, math: true, color: c.blue });
              for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
                const A1 = a === 0, B1 = b === 0, L1 = lit(A1, B1), cur = s[0] === A1 && s[1] === B1;
                p.rect(gx + a * S, gy + (1 - b) * S, S - 0.06, S - 0.06, { fill: L1 ? Theme.a('gold', 0.6) : Theme.a('blue', 0.1), color: cur ? c.accent : Theme.a('blue', 0.6), width: cur ? 2.4 : 1, glow: false });
              }
              p.label('1 通  1 断', gx + S, gy - 0.22, { align: 'center', size: 10, color: c.muted });
              p.label('2 通', gx - 0.1, gy + 1.5 * S, { align: 'right', size: 10, color: c.muted });
              p.label('2 断', gx - 0.1, gy + 0.5 * S, { align: 'right', size: 10, color: c.muted });
            },
          });
          p.pointer({ down(x, y) { SW.forEach((q, k) => { if (Math.hypot(x - q[0], y - q[1]) < 0.75) { s[k] = !s[k]; upd(); } }); } });
          const seg = W.seg([{ label: '串联', value: 'series' }, { label: '并联', value: 'parallel' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(seg, W.btn('开关 1', () => { s[0] = !s[0]; upd(); }, { small: true }), W.btn('开关 2', () => { s[1] = !s[1]; upd(); }, { small: true }));
          const ro = W.readouts(fig);
          const rE = W.readout('"灯亮"这个事件', { parent: ro, color: 'gold' });
          const rN = W.readout('占几个结果', { parent: ro });
          function upd() {
            rE.set(U.md(mode === 'series' ? '$S_1\\cap S_2$' : '$S_1\\cup S_2$'));
            rN.set(mode === 'series' ? '1 / 4' : '3 / 4');
            F.setCaption(mode === 'series' ? '串联：只有 (通, 通) 这一格亮。' : '并联：除了 (断, 断)，三格都亮。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 计算机：筛选条件 ================= */
      {
        id: 'filters', kind: 'world', tag: '计算机', title: '筛选条件',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '网店的筛选栏、搜索框的高级语法，背后都是交、并、补。常见的设计是：**同一栏**里勾选的几项之间是"或"（黑色**或**白色），**不同栏**之间是"且"（黑色或白色，**且**有货）。',
            '右图是 48 件示意的 T 恤：颜色有黑、白、红，右上角的金色小角表示正在打折，划掉的是缺货。选一条筛选，看留下哪些。',
            '比较后三条。"不要（红色或打折）"和"不要红色，且不要打折"挑出的是**同一批**——这就是德摩根律：$\\overline{A\\cup B}=\\bar A\\cap\\bar B$。',
            '而"不要红色，或不要打折"留下的多得多：它只排除了**又红又打折**的那几件，等于 $\\overline{A\\cap B}$。把"不"挪进括号时，"或"要变成"且"——忘了这一步，结果就差得远。',
          ]);
          const rng = PR.rng(2024);
          const ITEMS = [];
          for (let k = 0; k < 48; k++) ITEMS.push({ col: ['黑', '白', '红'][rng.int(3)], sale: rng() < 0.3, stock: rng() < 0.75 });
          const Q = [
            { label: '黑 且 有货', tex: '\\text{黑}\\cap\\text{有货}', f: t => t.col === '黑' && t.stock },
            { label: '黑 或 白', tex: '\\text{黑}\\cup\\text{白}', f: t => t.col === '黑' || t.col === '白' },
            { label: '(黑 或 白) 且 有货', tex: '(\\text{黑}\\cup\\text{白})\\cap\\text{有货}', f: t => (t.col === '黑' || t.col === '白') && t.stock },
            { label: '不要 (红 或 打折)', tex: '\\overline{\\cA{\\text{红}}\\cup\\cB{\\text{折}}}', f: t => !(t.col === '红' || t.sale) },
            { label: '不要红 且 不要打折', tex: '\\bar{\\cA{\\text{红}}}\\cap\\bar{\\cB{\\text{折}}}', f: t => t.col !== '红' && !t.sale },
            { label: '不要红 或 不要打折', tex: '\\bar{\\cA{\\text{红}}}\\cup\\bar{\\cB{\\text{折}}}', f: t => t.col !== '红' || !t.sale },
          ];
          let qi = 3;
          const F = W.figure(fig, { title: '48 件示意商品' });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 8, ymin: 0, ymax: 6, equal: true, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), q = Q[qi];
              const fill = { 黑: '#3a3e47', 白: '#e9e6de', 红: '#d4553f' };
              ITEMS.forEach((t, k) => {
                const x = (k % 8) + 0.5, y = 5.5 - Math.floor(k / 8), keep = q.f(t);
                p.group(keep ? 1 : 0.22, () => {
                  const s = 0.3;
                  p.poly([[x - s, y + s * 0.9], [x - s * 0.35, y + s * 1.1], [x, y + s * 0.85], [x + s * 0.35, y + s * 1.1], [x + s, y + s * 0.9], [x + s * 1.3, y + s * 0.35], [x + s * 0.8, y + s * 0.2], [x + s * 0.8, y - s * 1.05], [x - s * 0.8, y - s * 1.05], [x - s * 0.8, y + s * 0.2], [x - s * 1.3, y + s * 0.35]],
                    { fill: fill[t.col], color: Theme.a('ink2', 0.85), width: 1, glow: false });
                  if (t.sale) p.poly([[x + 0.47, y + 0.47], [x + 0.18, y + 0.47], [x + 0.47, y + 0.18]], { fill: c.gold, stroke: false });
                  if (!t.stock) p.seg(x - 0.38, y - 0.38, x + 0.38, y + 0.38, { color: c.muted, width: 1.6, glow: false });
                });
                if (keep) p.rect(x - 0.47, y - 0.47, 0.94, 0.94, { color: Theme.a('ink', 0.7), width: 1.2, glow: false });
              });
            },
          });
          const seg = W.seg(Q.map((q, k) => ({ label: q.label, value: k })), { value: qi, onChange: v => { qi = v; if (v >= 3) ctx.state.dm = (ctx.state.dm || 0) | (1 << v); upd(); } });
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rQ = W.readout('筛选条件', { parent: ro });
          const rN = W.readout('留下几件', { parent: ro, color: 'gold' });
          function upd() {
            const q = Q[qi], n = ITEMS.filter(q.f).length;
            rQ.set(U.tex(q.tex)); rN.set(n + ' / 48');
            F.setCaption(qi >= 3 ? '第 4、5 条总是留下同一批（' + ITEMS.filter(Q[3].f).length + ' 件）；第 6 条留下 ' + ITEMS.filter(Q[5].f).length + ' 件，只排除了又红又打折的 ' + ITEMS.filter(t => t.col === '红' && t.sale).length + ' 件。' : '同一栏内是"或"，不同栏之间是"且"。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 案例 · 气象：降水概率 30% ================= */
      {
        id: 'rain', kind: 'case', tag: '气象', title: '"降水概率 30%"是什么事件',
        render(body, ctx) {
          /* ---- 第一节：五座城市的回答 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '天气预报说："明天降水概率 30%。"30% 的**什么**？',
            '2005 年，心理学家吉仁泽（Gerd Gigerenzer）等人在阿姆斯特丹、雅典、柏林、米兰、纽约五座城市问路人这句话是什么意思，发表在《风险分析》（*Risk Analysis*）上。',
            '回答五花八门：明天有 30% 的**时间**会下雨；明天有 30% 的**地区**会下雨；在像明天这样的**日子**里，有 30% 会下雨……气象学家的意思是最后一种，但只有在纽约，选它的人才过半；在四座欧洲城市，它反而被认为是最不贴切的说法。',
            '每一种理解，背后是一个**不同的样本空间**和一个不同的事件。右图切换三种理解：清单换了，"下雨"圈出的东西也换了。',
            '吉仁泽等人的建议：说一个概率时，要把它指的是哪一类事情说清楚。用这一章的话说：**先说清 $\\Omega$ 和事件**，数字才有意思。',
          ]);
          let mode = 0;
          const HRS = U.range(24).map(h => [8, 9, 10, 11, 15, 16, 17].includes(h));
          const AREA = new Set(PR.rng(31).shuffle(U.range(100)).slice(0, 30));
          const DAYS = new Set([1, 4, 8]);
          const MODES = [
            { label: '30% 的时间', om: '$\\Omega$ = 明天的 24 个小时', ev: '事件 = 下雨的那些小时' },
            { label: '30% 的地区', om: '$\\Omega$ = 本地的 100 块地方', ev: '事件 = 下雨的那些地方' },
            { label: '像明天这样的日子', om: '$\\Omega$ = 许多个"像明天这样的日子"', ev: '事件 = 你这里下了雨的那些日子' },
          ];
          const F1 = W.figure(s1.fig, { title: '同一个 30%，三张清单', legend: [['blue', '$\\Omega$'], ['accent', '事件"下雨"']] });
          const p1 = new Plot(F1.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 7, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C();
              if (mode === 0) {
                for (let h = 0; h < 24; h++) {
                  const x = 0.6 + (h % 12) * 0.74, y = h < 12 ? 4.4 : 2.2;
                  p.rect(x, y, 0.66, 1.3, { fill: HRS[h] ? Theme.a('accent', 0.6) : Theme.a('blue', 0.12), color: HRS[h] ? c.accent : Theme.a('blue', 0.5), width: 1, glow: false });
                  p.label(String(h), x + 0.33, y - 0.25, { align: 'center', size: 10, num: true, color: c.muted });
                }
                p.label('7 / 24 ≈ 30% 的时间在下雨（示意）', 5, 1.0, { align: 'center', size: 13, color: c.ink2 });
              } else if (mode === 1) {
                for (let k = 0; k < 100; k++) {
                  const x = 2.6 + (k % 10) * 0.5, y = 6.1 - Math.floor(k / 10) * 0.5;
                  p.rect(x, y, 0.46, 0.46, { fill: AREA.has(k) ? Theme.a('accent', 0.6) : Theme.a('blue', 0.12), color: Theme.a('blue', 0.45), width: 1, glow: false });
                }
                p.label('30 / 100 块地方会下雨（示意）', 5, 0.75, { align: 'center', size: 13, color: c.ink2 });
              } else {
                for (let d = 0; d < 10; d++) {
                  const x = 0.55 + (d % 5) * 1.85, y = d < 5 ? 4.1 : 1.6;
                  const wet = DAYS.has(d);
                  p.rect(x, y, 1.6, 1.9, { fill: wet ? Theme.a('accent', 0.55) : Theme.a('blue', 0.12), color: wet ? c.accent : Theme.a('blue', 0.5), width: 1.2, glow: false });
                  p.label('第 ' + (d + 1) + ' 天', x + 0.8, y + 1.55, { align: 'center', size: 11, color: c.muted });
                  p.label(wet ? '下了' : '没下', x + 0.8, y + 0.75, { align: 'center', size: 13, color: wet ? c.ink : c.muted });
                }
                p.label('10 个"像明天这样的日子"里，3 个在你这里下了雨（示意）', 5, 0.7, { align: 'center', size: 12.5, color: c.ink2 });
              }
            },
          });
          F1.controls.append(W.seg(MODES.map((m, k) => ({ label: m.label, value: k })), { value: 0, onChange: v => { mode = v; upd1(); } }));
          const ro1 = W.readouts(s1.fig);
          const rO = W.readout('样本空间', { parent: ro1, color: 'blue' });
          const rE = W.readout('事件', { parent: ro1, color: 'accent' });
          function upd1() { rO.set(U.md(MODES[mode].om)); rE.set(U.md(MODES[mode].ev)); p1.request(); }
          upd1();

          /* ---- 第二节：气象局的定义 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '美国国家气象局的定义是：在预报的时段内，预报区域里**任一指定地点**降水至少 0.01 英寸（约 0.25 毫米）的概率。样本空间是"像明天这样的日子"，事件是"**你所在的那一点**下了雨"。',
            '照这个定义，两件事会乘在一起：明天这片区域会不会下（预报员的把握），下的话会覆盖多大面积。比如有五成把握会下、下起来覆盖六成地方，也报 30%。',
            '右图模拟 20 个"像明天这样的日子"，每一天是一张小地图，{a|朱色}是下了雨的地方，带圈的格子是你家。拖动两个滑块，数一数你家淋雨的日子。',
            '所以"30%"不是说明天三成的时间或地方在下雨——它说的是：在许多个像明天这样的日子里，你这一点大约三成会淋到雨。',
          ]);
          let cf = 0.5, cov = 0.6;
          const HOME = 27;
          const F2 = W.figure(s2.fig, { title: '20 个"像明天这样的日子"（示意）', legend: [['accent', '下了雨的地方'], ['gold', '你家']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 250, grid: false, axes: false,
            draw(p) {
              const c = C();
              const wetDays = Math.round(cf * 20), nCells = Math.round(cov * 49);
              const m = Math.max(28, Math.min((p.W - 16) / 10 - 8, (p.H - 16) / 2 - 10)), cs = m / 7;
              const gx = (p.W - 10 * m) / 11, gy = (p.H - 2 * m) / 3;
              p.px(g => {
                for (let d = 0; d < 20; d++) {
                  const ox = gx + (d % 10) * (m + gx), oy = gy + Math.floor(d / 10) * (m + gy);
                  const order = PR.rng(500 + d).shuffle(U.range(49));
                  const wet = d < wetDays ? new Set(order.slice(0, nCells)) : new Set();
                  for (let k = 0; k < 49; k++) {
                    g.fillStyle = wet.has(k) ? Theme.a('accent', 0.8) : Theme.a('blue', 0.16);
                    g.fillRect(ox + (k % 7) * cs + 0.5, oy + Math.floor(k / 7) * cs + 0.5, cs - 1, cs - 1);
                  }
                  g.strokeStyle = c.gold; g.lineWidth = 1.8;
                  g.strokeRect(ox + (HOME % 7) * cs - 0.5, oy + Math.floor(HOME / 7) * cs - 0.5, cs + 1, cs + 1);
                }
              });
            },
          });
          const sl1 = W.slider({ label: '把握（会下吗）', min: 0, max: 1, step: 0.05, value: cf, fmt: v => PR.pct(v, 0), onInput: v => { cf = v; upd2(); } });
          const sl2 = W.slider({ label: '覆盖（下的话多大面积）', min: 0, max: 1, step: 0.05, value: cov, fmt: v => PR.pct(v, 0), onInput: v => { cov = v; upd2(); } });
          F2.controls.append(sl1, sl2);
          const ro2 = W.readouts(s2.fig);
          const rP = W.readout('该报的数 = 把握 × 覆盖', { parent: ro2, color: 'blue' });
          const rH = W.readout('你家淋雨的日子', { parent: ro2, color: 'gold' });
          function upd2() {
            const wetDays = Math.round(cf * 20), nCells = Math.round(cov * 49);
            let h = 0;
            for (let d = 0; d < wetDays; d++) { const order = PR.rng(500 + d).shuffle(U.range(49)); if (order.slice(0, nCells).includes(HOME)) h++; }
            rP.set(PR.pct(cf * cov, 0)); rH.set(h + ' / 20');
            F2.setCaption('前 ' + wetDays + ' 天这片区域下了雨，每次覆盖 ' + nCells + ' / 49 块。20 天太少，你家的次数会围着 ' + U.fmt(20 * cf * cov, 1) + ' 上下摆动。');
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 13 趣题：贝特朗的三个盒子 ================= */
      {
        id: 'bertrand', kind: 'puzzle', title: '贝特朗的三个盒子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1889 年，法国数学家约瑟夫·贝特朗在《概率计算》里出了这样一道题：三个盒子，一个装两枚金币，一个装两枚银币，一个装一金一银。',
            '随便挑一个盒子，从里面随便摸出一枚：是**金币**。盒子里剩下的那一枚，也是金币的概率是多少？',
          ]);
          PR.guess(text, ctx, { id: 'v1.space.box', label: '摸出的是金币。另一枚也是金币的概率是多少？', min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => PR.pct(v, 0), truth: 2 / 3 });
          U.paras(text, [
            '常见的想法：摸到金币，就不是银银盒；剩下金金、金银两个盒子，一盒一半，所以是 $\\tfrac12$。',
            '右图模拟：每次挑盒、摸币；**只看摸到金币的那些次**，记下另一枚也是金币的比例。',
          ]);
          W.reveal(text, {
            label: '比例停在哪里？看清单',
            build(b) {
              U.paras(b, [
                '把清单列到**硬币**这一层：先等可能地挑盒子，再等可能地挑一枚，六枚硬币被摸到的机会都是 $\\tfrac16$。',
                '"摸到金币"是三枚金币之一——三个等可能的结果。其中两枚在金金盒里，另一枚也是金币；只有一枚在金银盒里。所以是 $\\tfrac23$。',
                '回看：按"盒子"列清单，丢掉了一个信息——金金盒有**两种**方式让你摸到金币，金银盒只有一种。和达朗贝尔是同一个坑：清单列得太粗，结果就不等可能了。第五章会专门讲这种"已知……之后"的概率。',
              ]);
            },
          });

          const BOX = [['G', 'G'], ['S', 'S'], ['G', 'S']];
          let rng = PR.rng(1889), gold = 0, both = 0, tries = 0, last = null;
          const ys = [];
          const F = W.figure(fig, { title: '只看摸到金币的那些次', legend: [['gold', '金币 · 频率'], ['blue', '$\\tfrac23$'], ['accent', '$\\tfrac12$', 'dash']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 10, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C();
              // 上半：三个盒子
              BOX.forEach((bx, k) => {
                const x = 1 + k * 3, y = 7.2;
                p.rect(x, y, 2.2, 2.2, { fill: Theme.a('ink2', 0.06), color: last && last.box === k ? c.accent : Theme.a('ink2', 0.5), width: last && last.box === k ? 2.2 : 1.2, glow: false });
                bx.forEach((m, j) => {
                  const cx = x + 0.6 + j * 1.0, cy = y + 1.1, picked = last && last.box === k && last.coin === j;
                  p.circle(cx, cy, 0.36, { fill: m === 'G' ? c.gold : '#b9bcc4', color: picked ? c.accent : Theme.a('ink2', 0.4), width: picked ? 2.6 : 1 });
                  p.label(m === 'G' ? '金' : '银', cx, cy, { align: 'center', size: 11, color: '#1a1c22' });
                });
              });
              // 下半：频率路径（对数横轴映射到 x∈[1,9.6]，频率 0.3..1 映射到 y∈[0.6,6]）
              const X = t => 1 + 8.6 * t / Math.max(2.3, Math.log10(Math.max(1, ys.length)) + 0.3), Y = f => 0.6 + (U.clamp(f, 0.3, 1) - 0.3) / 0.7 * 5.2;
              p.seg(1, 0.6, 9.6, 0.6, { color: c.axis, width: 1, glow: false });
              [[2 / 3, c.blue, '2/3', null], [0.5, c.accent, '1/2', [6, 5]]].forEach(([f, col, lab, dash]) => {
                p.seg(1, Y(f), 9.6, Y(f), { color: col, width: 1.4, dash, glow: false });
                p.label(lab, 9.6, Y(f), { align: 'right', dy: -9, size: 12, color: col });
              });
              if (ys.length) {
                const pts = [], step = Math.max(1, Math.floor(ys.length / 800));
                for (let i = 0; i < ys.length; i += step) pts.push([X(Math.log10(i + 1)), Y(ys[i])]);
                pts.push([X(Math.log10(ys.length)), Y(ys[ys.length - 1])]);
                p.path(pts, { color: c.gold, width: 2 });
              }
              p.label('摸到金币的次数（对数刻度）', 1, 0.15, { size: 11, color: c.muted });
            },
          });
          PR.simPanel(F.controls, { steps: [1, 10, 100, 10000], verb: '摸',
            onStep: n => {
              for (let k = 0; k < n && tries < 300000; k++) {
                const box = rng.int(3), coin = rng.int(2);
                tries++; last = { box, coin };
                if (BOX[box][coin] === 'G') { gold++; if (BOX[box][1 - coin] === 'G') both++; ys.push(both / gold); }
              }
              upd();
            },
            onReset: () => { rng = PR.rng(PR.seed()); gold = 0; both = 0; tries = 0; last = null; ys.length = 0; upd(); } });
          const ro = W.readouts(fig);
          const rT = W.readout('摸了几次', { parent: ro });
          const rG = W.readout('摸到金币', { parent: ro });
          const rF = W.readout('另一枚也是金', { parent: ro, color: 'gold' });
          function upd() {
            rT.set(PR.big(tries)); rG.set(PR.big(gold));
            rF.set(gold ? both + '（' + U.fmt(both / gold, 3, { fixed: true }) + '）' : '—');
            F.setCaption(last ? '最近一次：从' + ['金金', '银银', '金银'][last.box] + '盒里摸出' + (BOX[last.box][last.coin] === 'G' ? '金币' : '银币（不算）') + '。' : '每次先挑盒子、再摸一枚。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 14 证明：德摩根律 ================= */
      {
        id: 'demorgan', kind: 'proof', title: '德摩根律',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么总成立', text: '电路、筛选栏里都出现了同一件事："不（A 或 B）"等于"非 A 且非 B"。画几张图、试几个例子，不算证明——它必须对**任何**样本空间、**任何**两个事件都成立。怎么证？' });
          U.paras(text, [
            '办法是**追踪一个元素**：两个集合相等，就是对每一个元素，"属于左边"与"属于右边"同真同假。右图拖动{s|金色}的点，它在左右两张图里的位置相同——左边涂色时，右边也一定涂色。',
          ]);
          let law = 0;
          W.steps(text, [
            '任取 $\\omega\\in\\Omega$。$\\omega\\in\\overline{A\\cup B}$ 的意思是 $\\omega\\notin A\\cup B$。',
            '$\\omega\\notin A\\cup B$ 就是"$\\omega\\in A$ 或 $\\omega\\in B$"不成立。"或"不成立，就是两个都不成立：$\\omega\\notin A$ **且** $\\omega\\notin B$。',
            '也就是 $\\omega\\in\\bar A$ 且 $\\omega\\in\\bar B$，即 $\\omega\\in\\bar A\\cap\\bar B$。每一步都是"当且仅当"，所以两边恰好含有同样的元素：$$\\overline{A\\cup B}=\\bar A\\cap\\bar B.$$',
          ], { onDone: () => ctx.award('o1-demorgan') });
          U.paras(text, [
            '第二条不必重证：把第一条用在 $\\bar A$、$\\bar B$ 上，得 $\\overline{\\bar A\\cup\\bar B}=A\\cap B$（补的补是自己）；两边再取补：$$\\overline{A\\cap B}=\\bar A\\cup\\bar B.$$右图切换到"德摩根二"看一看。',
            '分配律 $A\\cap(B\\cup C)=(A\\cap B)\\cup(A\\cap C)$ 也一样追踪：$\\omega$ 在左边 ⇔ $\\omega\\in A$ 且（$\\omega\\in B$ 或 $\\omega\\in C$）。若 $\\omega\\in B$，它在 $A\\cap B$ 里；若 $\\omega\\in C$，它在 $A\\cap C$ 里——总之在右边。反过来，右边的元素属于 $A\\cap B$ 或 $A\\cap C$，都在 $A$ 里，也都在 $B\\cup C$ 里。右图的"分配律"用三个圆。',
            '还有一种同样严格的看法：三个事件把 $\\Omega$ 切成 $2^3=8$ 块（每个元素在不在 $A$、$B$、$C$ 里，共 8 种情形），每个元素恰好落在一块里。等式两边在这 8 块上**逐块一致**，就对所有元素一致。右图的维恩图，正是这样逐块着色的。',
          ]);
          W.qed(text);

          const LAWS = [
            { n: 2, L: '\\overline{\\cA{A}\\cup\\cB{B}}', R: '\\bar{\\cA{A}}\\cap\\bar{\\cB{B}}', fl: (a, b) => !(a || b), fr: (a, b) => !a && !b },
            { n: 2, L: '\\overline{\\cA{A}\\cap\\cB{B}}', R: '\\bar{\\cA{A}}\\cup\\bar{\\cB{B}}', fl: (a, b) => !(a && b), fr: (a, b) => !a || !b },
            { n: 3, L: '\\cA{A}\\cap(\\cB{B}\\cup\\cP{C})', R: '(\\cA{A}\\cap\\cB{B})\\cup(\\cA{A}\\cap\\cP{C})', fl: (a, b, cc) => a && (b || cc), fr: (a, b, cc) => (a && b) || (a && cc) },
          ];
          let pt = [-0.9, 0.2];
          const F = W.figure(fig, { title: '左边与右边，逐块比较', legend: [['gold', '追踪的元素 $\\omega$'], ['ink', '涂色 = 属于这一边']] });
          const p = new Plot(F.body, {
            xmin: -5.2, xmax: 5.2, ymin: -2.7, ymax: 2.75, equal: true, height: 280, grid: false, axes: false,
            draw(p) {
              const c = C(), Lw = LAWS[law];
              [[-2.6, Lw.fl, Lw.L], [2.6, Lw.fr, Lw.R]].forEach(([cx, f, tex], side) => {
                const sets = vennSets(cx, Lw.n === 3 ? 0.05 : -0.1, Lw.n === 3 ? 1.0 : 1.15, Lw.n, false);
                PR.venn(p, { sets, box: [cx - 2.45, -2.3, cx + 2.45, 2.0], shade: (a, b, cc) => (f(a, b, cc) ? RES() : null) });
                p.tex('lr' + side, tex, cx, 2.38, { size: 15 });
                p.dot(cx + pt[0], pt[1], { r: 5.5, color: c.gold });
              });
              p.label('=', 0, -0.1, { align: 'center', size: 24, color: c.ink2 });
            },
          });
          p.handle({ get: () => [-2.6 + pt[0], pt[1]], set: (x, y) => { pt = [U.clamp(x + 2.6, -2.3, 2.3), U.clamp(y, -2.2, 1.9)]; upd(); }, color: 'gold' });
          const seg = W.seg([{ label: '德摩根一', value: 0 }, { label: '德摩根二', value: 1 }, { label: '分配律', value: 2 }], { value: law, onChange: v => { law = v; upd(); } });
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rIn = W.readout('$\\omega$ 在哪些圆里', { parent: ro, color: 'gold' });
          const rL = W.readout('属于左边？', { parent: ro });
          const rR = W.readout('属于右边？', { parent: ro });
          function upd() {
            const Lw = LAWS[law], sets = vennSets(0, Lw.n === 3 ? 0.05 : -0.1, Lw.n === 3 ? 1.0 : 1.15, Lw.n, false);
            const m = sets.map(s => Math.hypot(pt[0] - s.cx, pt[1] - s.cy) <= s.r);
            rIn.set(sets.map((s, k) => s.label + (m[k] ? ' ✓' : ' ✗')).join('　'));
            rL.set(Lw.fl(m[0], m[1], m[2]) ? '是' : '否'); rR.set(Lw.fr(m[0], m[1], m[2]) ? '是' : '否');
            F.setCaption('拖动左图的金点：不论它落在哪一块，"属于左边"与"属于右边"总是同时为是、同时为否。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 高观点：划分 ================= */
      {
        id: 'partition', kind: 'deep', title: '划分',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: 'Wordle 的颜色把词表分成了几块：块与块不重叠，也没有漏掉任何一个词。这种"切蛋糕"式的一组事件到处都有——按和、按最大点数、按"AI 写 / 人写"——值得一个名字。' });
          W.keybox(text, {
            title: '划分',
            tex: '\\cB{B_i}\\cap\\cB{B_j}=\\varnothing\\ (i\\ne j),\\qquad \\cB{B_1}\\cup\\cB{B_2}\\cup\\cdots\\cup\\cB{B_k}=\\cP{\\Omega}',
            note: '两两互斥、并起来是整个 $\\Omega$：每个结果**恰好**落在一块里。',
          });
          U.paras(text, [
            '右图把 36 格按几种方式切开。最后一种不是划分：有的格子被两块抢着要（{a|朱框}），有的格子哪块都不要（灰）。',
            'Wordle 的第一猜给出 243 种颜色排列之一，它们把答案表划分成至多 243 块（有些块是空的）。其中 5 种排列**永远**不会出现：四绿一黄。四个位置都绿了，黄的那个字母只能在剩下那一位，可它偏偏"不在这一位"——矛盾。所以至多 238 块。',
            '划分为什么有用：一个难算的事件，按划分切成几块，每块分别算，再加起来——第五章的**全概率公式**。终极问题里，{AI 写, 人写}就是一个划分："报警"= AI 写且报警 ∪ 人写且报警。',
            '1854 年，英国数学家布尔在《思维规律》里，把"且、或、非"写成代数：$xy$、$x+y$（他只对互斥的两类用加法）、$1-x$，还有一条怪规则 $x^2=x$——"A 且 A"还是 A。今天的电路、搜索引擎，都建立在这套"布尔代数"上；同一本书的后半，他用它来算概率。',
          ]);
          W.quiz(text, {
            q: '同一次猜测下，两块不同颜色的词会不会有公共的词？会不会有词哪块都不属于？',
            options: ['会重叠，也会漏', '不重叠，但会漏', '会重叠，但不漏', '不重叠，也不漏'], answer: 3, cols: 2, retry: true, hint: '一个答案对同一个猜测，会给出几排颜色？',
            explain: '答案确定后，反馈就确定了：每个词恰好给出**一**排颜色。所以每个词恰好在一块里——这是一个划分。',
            onResult: ok => { if (ok) ctx.award('o1-partition'); },
          });

          const PART = [
            { label: '按和', blocks: U.range(11).map(k => ({ k: '和为 ' + (k + 2), f: (i, j) => i + j === k + 2 })) },
            { label: '按较大的点数', blocks: U.range(6).map(k => ({ k: '较大的是 ' + (k + 1), f: (i, j) => Math.max(i, j) === k + 1 })) },
            { label: '按第一颗', blocks: U.range(6).map(k => ({ k: '第一颗是 ' + (k + 1), f: i => i === k + 1 })) },
            { label: '不是划分', blocks: [{ k: '至少一个 6', f: (i, j) => i === 6 || j === 6 }, { k: '至少一个 5', f: (i, j) => i === 5 || j === 5 }, { k: '和不超过 4', f: (i, j) => i + j <= 4 }] },
          ];
          let pi = 0, pick = null;
          const F = W.figure(fig, { title: '把 36 格切成几块' });
          const which = (i, j) => PART[pi].blocks.map((b, k) => (b.f(i, j) ? k : -1)).filter(k => k >= 0);
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 6.7, ymin: -0.1, ymax: 6.7, equal: true, height: 320, grid: false, axes: false, cursor: 'pointer',
            draw(p) {
              const c = C();
              grid(p, {
                fill: (i, j) => { const w = which(i, j); return w.length === 1 ? hue(w[0], pick && which(pick[0], pick[1])[0] !== w[0] ? 0.25 : 0.75) : w.length > 1 ? Theme.a('accent', 0.35) : null; },
                ring: (i, j) => (which(i, j).length > 1 ? c.accent : pick && pick[0] === i && pick[1] === j ? c.ink : null),
                text: (i, j) => { const w = which(i, j); return w.length > 1 ? '×' + w.length : w.length ? '' : '∅'; },
                textColor: () => c.ink,
              });
            },
          });
          p.pointer({ down(x, y) { pick = cellAt(x, y); upd(); } });
          F.controls.append(W.seg(PART.map((q, k) => ({ label: q.label, value: k })), { value: 0, onChange: v => { pi = v; pick = null; upd(); } }));
          const ro = W.readouts(fig);
          const rB = W.readout('块数', { parent: ro, color: 'green' });
          const rO = W.readout('重叠的格', { parent: ro, color: 'accent' });
          const rU = W.readout('漏掉的格', { parent: ro });
          function upd() {
            let ov = 0, un = 0;
            for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) { const w = which(i, j).length; if (w > 1) ov++; if (!w) un++; }
            rB.set(String(PART[pi].blocks.length)); rO.set(String(ov)); rU.set(String(un));
            const w = pick ? which(pick[0], pick[1]) : [];
            F.setCaption(pick ? '(' + pick[0] + ', ' + pick[1] + ') 属于：' + (w.length ? w.map(k => PART[pi].blocks[k].k).join('，') : '哪一块都不属于') + '。' : (ov || un ? '这组事件有重叠、有遗漏：不是划分。' : '每格恰好一种颜色：这是一个划分。点一格看它属于哪一块。'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '把句子翻成集合', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：数事件里的结果、把句子写成集合运算、判断互斥、德摩根律、样本空间的大小、划分。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', ans: 10, q: '掷两颗骰子。"两颗的点数相差 1"（不论哪颗大）这个事件含有几个结果？', hint: '相差 1 的数对：(1,2),(2,3),…,(5,6)，再算上反过来的。', sol: '$(1,2),(2,3),(3,4),(4,5),(5,6)$ 五个，反过来又五个：共 10 个。', show: (i, j) => Math.abs(i - j) === 1 },
            { kind: 'mc', q: '$A$ = "第一颗是 6"，$B$ = "第二颗是 6"。"第一颗是 6，第二颗不是 6"是：', opts: ['$A\\cap B$', '$A\\cup B$', '$A\\cap\\bar B$', '$\\bar A\\cap B$'], answer: 2, explain: '"第二颗不是 6"是 $\\bar B$，"且"是交：$A\\cap\\bar B$，共 5 格。', show: (i, j) => i === 6 && j !== 6 },
            { kind: 'mc', q: '哪一对事件**互斥**？', opts: ['和为 7 / 两颗相同', '至少一个 6 / 和为 7', '第一颗是偶数 / 和为偶数', '和至少为 10 / 两颗相同'], answer: 0, explain: '两颗相同时和是偶数，不可能是 7。其余三对各有公共结果：$(1,6)$、$(2,2)$、$(5,5)$。', show: (i, j) => i + j === 7 || i === j },
            { kind: 'mc', q: '"不是（迟到或早退）"等于：', opts: ['不迟到，或不早退', '不迟到，且不早退', '迟到，且早退', '不迟到，但早退'], answer: 1, explain: '德摩根律：$\\overline{A\\cup B}=\\bar A\\cap\\bar B$。"或"的补是"且"。' },
            { kind: 'num', ans: 216, q: '掷三颗骰子，有序结果一共有多少个？', hint: '每颗 6 种，三颗依次相乘。', sol: '$6\\times6\\times6=216$——伽利略数的就是这张清单。' },
            { kind: 'mc', q: '掷两颗骰子。下面哪一组事件构成 $\\Omega$ 的一个**划分**？', opts: ['{和为偶数}，{和为奇数}', '{至少一个 6}，{至少一个 1}', '{和 ≤ 6}，{和 ≥ 6}', '{两颗相同}，{第一颗更大}'], answer: 0, explain: '和不是偶数就是奇数：不重叠、不遗漏。第二组漏掉了 $(2,3)$ 等、又重叠于 $(1,6)$；第三组在和为 6 处重叠；第四组漏掉了"第二颗更大"。', show: (i, j) => (i + j) % 2 === 0 },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 6.7, ymin: -0.1, ymax: 6.7, equal: true, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), qq = QS[qi];
              grid(p, { fill: (i, j) => (shown && qq.show && qq.show(i, j) ? Theme.a('accent', 0.6) : null), ring: (i, j) => (shown && qq.show && qq.show(i, j) ? c.accent : null) });
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; shown = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            F.setCaption(QS[i].show ? '答完之后，事件会在 36 格上亮出来。' : '这道题不需要图。');
            p.request();
          }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'o1-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: 1e-6, placeholder: '输入一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 ' + qq.ans); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.opts, answer: qq.answer, cols: 2, explain: qq.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            const qq = QS[i], els = [];
            shown = true; p.request();
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '句子和集合之间，你已经来去自如。' : '记住三件事：事件是 $\\Omega$ 的子集；且、或、非是交、并、补；把"非"挪进括号，"或"与"且"互换。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：四格的舞台',
        render(body, ctx) {
          const n = splitBy('crane', WORDS).length;
          Book.milestone(body, ctx, {
            text: [
              '回到扉页的问题：Wordle 的一排颜色，就是一个事件——"答案给出这排颜色"。243 种颜色排列，把答案表**划分**成至多 238 块；在本书的 ' + WORDS.length + ' 词表里，crane 切出 ' + n + ' 块。看到颜色，就是知道了答案落在哪一块。',
              '终极问题也有了它的舞台：一篇作文，{a|AI 写}或{p|人写}；检测器，{b|报警}或不报警。$\\Omega$ 是这四格，"被标记"是右边一列，"AI 写"是上面一行，"被标记且是 AI 写的"是它们的交。',
              '这四格不一样大。下一章先学会数清楚：一千篇作文里，每一格各有多少篇。',
            ],
            notes: [
              '**样本空间** $\\Omega$：所有可能结果的清单，互不重叠、一个不漏。两颗骰子 36 个有序结果；检测一篇作文 4 个结果。',
              '**事件**：$\\Omega$ 的子集；结果落在 $A$ 里，$A$ 就发生了。不可能事件 $\\varnothing$，必然事件 $\\Omega$。同一个事件可以有不同的说法。',
              '**且、或、非**：交 $A\\cap B$、并 $A\\cup B$（至少一个）、补 $\\bar A$；"A 但不 B"是 $A\\cap\\bar B$。$A\\cap B=\\varnothing$ 叫互斥。',
              '**清单要列到等可能**：达朗贝尔的"正、反正、反反"、伽利略之前的"凑法"、贝特朗题里的"盒子"，都列得太粗。',
              '**德摩根律** $\\overline{A\\cup B}=\\bar A\\cap\\bar B$、$\\overline{A\\cap B}=\\bar A\\cup\\bar B$；分配律。证明：追踪一个元素，或逐块（$2^3$ 块）验证。',
              '**划分**：两两互斥、并为 $\\Omega$。Wordle 的反馈、骰子的和、{AI 写, 人写}都是划分；第五章用它拆开算概率。',
              '**说清 $\\Omega$**："降水概率 30%"指的是"像明天这样的日子里，你这一点下雨"；Ω 不同，同一个数字意思就不同。',
            ],
            next: '下一章：数一数。列不完的清单要会数——8 位密码有多少种？一千篇作文落进四格，各有多少篇？',
            extra(t, f) { PR.guessPanel(f, 'v1'); },
          });
        },
      },
    ],
  });
})();
