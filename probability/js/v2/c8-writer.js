/* =========================================================
   《偶然》卷二 · 第八章 永远写下去（终章：大模型与无穷）
   ---------------------------------------------------------
   幕表：
    1 recap      · story              · 再看一次那个不停写字的模型（八块拼图）
    2 bound      · lesson             · 每一段都有机会（softmax 下界，W.qed）
    3 surely     · lesson             · 以概率 1，而且无穷多次（完整推导，W.qed；揭晓 v2.forever.ever）
    4 truncate   · lesson（两节）     · 换一个测度：截断、贪心          → 卡 w8-measure（揭晓 v2.forever.topk）
      film       · film               · 长镜头：两个模型，同一个目标（js/v2/films/f8-writer.js，插在 truncate 之后）
    5 wait       · lesson             · 要等多久                         → 卡 w8-wait（猜 v2.writer.wait）
    6 extract    · case · 人工智能（两节）· 模型会吐出训练数据吗
    7 boltzmann  · world · 物理学     · 博雷尔的本意
    8 weasel     · world · 生物学     · METHINKS IT IS LIKE A WEASEL     （猜 v2.writer.weasel）
    9 bruteforce · world · 信息安全   · 暴力破解：理论上迟早
   10 trial      · boss（3 星）       · 终章试炼（全卷综合，十题三颗心）
   11 epilogue   · story              · a.s.（七行纸带、朱色印章）      → 卡 w8-as；"全卷手记"
   12 milestone  · reward             · 里程碑：a.s.（直觉记录散点；预告卷三《分布》）
   终极问题：玩具模型（PR2.toyLM，V=59，B=2，示意）T=1 时 ε=e^{-4}/59≈3.1×10⁻⁴，"三体"每段至少 ε²≈9.6×10⁻⁸；
             实际最小条件概率≈0.0038；"三体"长期约每 9800 字出现一次（平稳分布精确算出）；top-5 时 P(体|三)=0。
             所有数字由 PR2.toyLM 实时算出；模拟一律用 PR.rng。
   规格见 ouran/VOLUME2.md。title / subtitle / blurb / question / outro 已定，不要改。
   长镜头要用的几个小工具挂在 window.W8Writer 上。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const LM = PR2.toyLM, V = LM.V, BB = LM.B;
  const I3 = LM.idx('三'), IT = LM.idx('体');
  const O1 = { T: 1 }, OK5 = { T: 1, topK: 5 };
  const SERIF = '"Noto Serif SC", "Songti SC", serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const AGE_S = 13.8e9 * 365.25 * 86400;              // 宇宙年龄（秒）
  const AGE_Y = 13.8e9;
  const REAL = { V: 1e5, B: 10 };                     // "真实规模"（示意）
  const epsOf = (Bv, T, Vv) => Math.exp(-2 * Bv / T) / Vv;

  /* ---------- 数字的写法 ---------- */
  const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = n => (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map(d => SUPD[+d]).join('');
  /** 由 log10 写成 "2.1×10⁻¹⁴" 的纯文本 */
  const sciLog = (lg, d = 1) => {
    if (!isFinite(lg)) return lg < 0 ? '0' : '∞';
    let e = Math.floor(lg), m = Math.pow(10, lg - e);
    if (+m.toFixed(d) >= 10) { m /= 10; e++; }
    if (e >= -2 && e <= 4) return U.fmt(Math.pow(10, lg), Math.max(0, d + 1 - Math.max(0, e)));
    return (Math.abs(m - 1) < 0.05 ? '' : U.fmt(m, d, { fixed: true }) + '×') + '10' + sup(e);
  };
  const sciTxt = (x, d = 1) => (x === 0 ? '0' : sciLog(Math.log10(x), d));
  /** 由 log10 写成 TeX 的科学计数法 */
  const sciTexLog = (lg, d = 1) => {
    let e = Math.floor(lg), m = Math.pow(10, lg - e);
    if (+m.toFixed(d) >= 10) { m /= 10; e++; }
    return U.fmt(m, d, { fixed: true }) + '\\times10^{' + e + '}';
  };
  const sciTex = (x, d = 1) => sciTexLog(Math.log10(x), d);
  const pc = (x, d) => PR.pct(x, d);
  const big = n => PR.big(n);

  /* ---------- 快速采样：每个上文的累积概率表（同一组设置只算一次） ---------- */
  const cumCache = new Map();
  function cumRows(o) {
    const key = JSON.stringify(o);
    if (cumCache.has(key)) return cumCache.get(key);
    const rows = [];
    for (let i = -1; i < V; i++) { const p = LM.probs(i, o); let s = 0; rows.push(Float64Array.from(p, v => (s += v))); }
    cumCache.set(key, rows);
    return rows;
  }
  /** 返回 (r, prev) → 下一个字的下标；被截掉的字（概率 0）永远不会被抽到 */
  function sampler(o) {
    const rows = cumRows(o);
    return (r, prev) => {
      const c = rows[prev + 1], u = r() * c[V - 1];
      let lo = 0, hi = V - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] > u) hi = m; else lo = m + 1; }
      return lo;
    };
  }
  /** 一个不停写字的"写手"：write(k) 再写 k 个字；hits 是"三体"的起始位置 */
  function writer(seed, o, cap) {
    const r = PR.rng(seed), s = sampler(o), a = new Uint8Array(cap), hits = [];
    let n = 0, prev = -1;
    return {
      a, hits, get n() { return n; },
      write(k) { k = Math.min(k, cap - n); for (let i = 0; i < k; i++) { const j = s(r, prev); a[n] = j; if (prev === I3 && j === IT) hits.push(n - 1); prev = j; n++; } },
    };
  }
  /** 第一次写出"三体"时已经写了几个字（cap 之内没写出返回 Infinity） */
  function firstHit(seed, o, cap) {
    const r = PR.rng(seed), s = sampler(o);
    let prev = -1;
    for (let n = 1; n <= cap; n++) { const j = s(r, prev); if (prev === I3 && j === IT) return n; prev = j; }
    return Infinity;
  }
  /** 平稳分布（Cesàro 平均，截断后的链也适用） */
  const statCache = new Map();
  function stationary(o) {
    const key = JSON.stringify(o);
    if (statCache.has(key)) return statCache.get(key);
    const P = []; for (let i = 0; i < V; i++) P.push(LM.probs(i, o));
    let pi = new Float64Array(V).fill(1 / V);
    const avg = new Float64Array(V);
    for (let t = 0; t < 700; t++) {
      const q = new Float64Array(V);
      for (let i = 0; i < V; i++) { const pv = pi[i]; if (pv) for (let j = 0; j < V; j++) q[j] += pv * P[i][j]; }
      pi = q;
      if (t >= 300) for (let j = 0; j < V; j++) avg[j] += pi[j] / 400;
    }
    statCache.set(key, avg);
    return avg;
  }
  /** 长期来看，每个字的位置上"从这里开始是 str"的概率（= 每字出现的频率） */
  function freqOf(str, o) {
    const pi = stationary(o), ids = [...str].map(LM.idx);
    let q = pi[ids[0]];
    for (let k = 1; k < ids.length; k++) q *= LM.probs(ids[k - 1], o)[ids[k]];
    return q;
  }
  /** 从开头出发能到达的字（截断后有的字可能永远到不了） */
  function reachable(o) {
    const seen = new Set(), st = [-1];
    while (st.length) { const i = st.pop(); LM.probs(i, o).forEach((v, j) => { if (v > 0 && !seen.has(j)) { seen.add(j); st.push(j); } }); }
    return seen;
  }

  /* ---------- 关键数字（实时算） ---------- */
  const EPS = LM.eps(O1);                 // 玩具模型实际的最小条件概率
  const BND = LM.bound(O1);               // 理论下界 e^{-2B/T}/V
  const FREQ = freqOf('三体', O1);         // "三体"每字出现的频率
  const GAP = 1 / FREQ;                   // 平均间隔（卡茨引理：平均回返时间 = 1 / 频率）
  let DMIN = 1; for (let i = -1; i < V; i++) DMIN = Math.min(DMIN, LM.condProb('三体', O1, i));
  const P_TI = LM.probs(I3, O1)[IT];      // P(体 | 三)
  const RANK_TI = (() => { const p = LM.probs(I3, O1); return p.filter(v => v > P_TI).length + 1; })();
  const REAL_EPS = epsOf(REAL.B, 1, REAL.V);
  const MONKEY = 27n ** 18n + 27n ** 5n;
  const MONKEY_LG = Math.log10(Number(MONKEY));
  const greedyText = n => { let cur = -1, s = ''; for (let i = 0; i < n; i++) { const q = LM.probs(cur, { T: 0 }); cur = q.indexOf(1); s += LM.vocab[cur]; } return s; };

  /* ---------- 直觉记录：揭晓序章的两个猜测 ---------- */
  const guessOf = id => { const S = Book.data(); return (S.guesses && S.guesses[id]) || null; };
  /** 序章的两道选项题（值为 'sure' | 'as' | 'maybe' | 'never'，真值在锁定时已存好）：解除 defer，写出"你的选择 vs 真相" */
  const CHO = { sure: '一定会', as: '以概率 1 会，但不是一定', maybe: '可能会，可能不会', never: '一定不会' };
  function revealForever(ctx, id, truth) {
    const g = guessOf(id);
    if (!g) return '（你没有在序章锁定这个猜测。）真相是：{a|' + CHO[truth] + '}。';
    PR.reveal(ctx, id);
    const t = g.truth != null ? g.truth : truth;
    const lab = v => CHO[v] || String(v);
    return '你在序章选的是：{s|' + lab(g.v) + '}；真相：{a|' + lab(t) + '}。' + (g.v === t ? '你选对了。' : '');
  }
  function revealAll(ctx) {
    revealForever(ctx, 'v2.forever.ever', 'as');
    revealForever(ctx, 'v2.forever.topk', 'never');
  }

  /* ---------- 样式 ---------- */
  if (!document.getElementById('css-w8-writer')) {
    document.head.appendChild(el('style', {
      id: 'css-w8-writer', text: `
.w8-keys { grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 5px; }
.w8-keys .ck { font-size: 13px; }
.w8-keys .ck.w8-wide { grid-column: span 2; letter-spacing: .04em; font-family: var(--sans); }
.w8-keys .ck.w8-fresh { animation: w8-lit 1.8s var(--ease) both; }
@keyframes w8-lit {
  0% { transform: scale(1); }
  28% { transform: scale(1.18); box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 30%, transparent), 0 0 42px color-mix(in srgb, var(--accent) 90%, transparent); }
  100% { transform: none; }
}
@media (max-width: 560px) { .calc-keys.w8-keys { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
.tape.w8-tape { max-height: 206px; }
.w8-tape .tp-line:not(.tp-x) { grid-template-columns: 40px minmax(0, 1fr) auto; }
.w8-tape .tp-t { color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.w8-tape .tp-s { color: var(--ink); }
.w8-tape .tp-line.w8-a .tp-s, .w8-tape .tp-line.w8-a .tp-k { color: var(--accent); }
.w8-tape .tp-line.w8-b .tp-s, .w8-tape .tp-line.w8-b .tp-k { color: var(--green); }
.w8-tape .tp-line.w8-p .tp-s, .w8-tape .tp-line.w8-p .tp-k { color: var(--blue); }
.w8-tape .tp-line.w8-e .tp-s, .w8-tape .tp-line.w8-e .tp-k { color: var(--violet); }
.w8-tape .tp-line.w8-s .tp-s, .w8-tape .tp-line.w8-s .tp-k { color: var(--gold); }
.w8-trial-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 18px 0; }
.w8-trial-body { padding: 14px 18px 18px; }
.w8-trial-body .num-input { margin-top: 6px; }
.w8-boon-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
.w8-boon { text-align: left; padding: 16px; border: 1px solid var(--rule); border-radius: 12px; background: var(--panel); cursor: pointer; font: inherit; color: var(--ink-2); transition: border-color .15s, transform .08s; }
.w8-boon:hover:not(:disabled) { border-color: var(--gold); }
.w8-boon:disabled { opacity: .45; cursor: not-allowed; }
.w8-boon b { display: block; font: 700 16px/1.5 var(--serif); color: var(--ink); margin-bottom: 4px; }
.w8-boon svg.ic { width: 15px; height: 15px; vertical-align: -2px; }
.w8-keyseg { flex-wrap: wrap; }
@media (max-width: 640px) {
  .w8-boon-row { grid-template-columns: 1fr; }
  .tape.w8-tape { margin: 8px 8px 0; font-size: 11px; }
  .w8-tape .tp-line { gap: 6px; padding: 3px 6px; }
  .w8-tape .tp-line:not(.tp-x) { grid-template-columns: 30px minmax(0, 1fr) auto; }
}
`,
    }));
  }

  /* ---------- 小件 ---------- */
  /** 八块拼图键；最后一块"∴ a.s."在 lit 时点亮 */
  function questKeys(lit) {
    const keys = el('div', { class: 'calc-keys w8-keys' });
    const vol = Book.volById('v2');
    ((vol && vol.quest) || []).forEach(q => {
      const last = q.ch === 'writer';
      const on = last ? !!lit : true;
      keys.appendChild(el('span', { class: 'ck ' + (on ? 'lit' : 'off') + (last ? ' w8-wide' : ''), text: last ? q.key + ' a.s.' : q.key, dataset: { k: q.key }, title: q.title }));
    });
    return keys;
  }
  /**
   * 朱色印章"a.s."（像素坐标）：中心 (cx, cy)，边长 s；k ∈ [0,1] 盖下去的进度（0 = 只有虚线框）。
   * 画面是 k 的纯函数；斑驳的留白用固定种子。
   */
  function drawSeal(p, cx, cy, s, k) {
    const c = p.ctx, col = C().accent;
    c.save();
    if (k <= 0) {
      c.strokeStyle = Theme.a(C().ink2, 0.35); c.lineWidth = 1.2; c.setLineDash([5, 5]);
      c.strokeRect(cx - s / 2, cy - s / 2, s, s); c.setLineDash([]);
      c.fillStyle = Theme.a(C().muted, 0.8); c.font = '500 12px ' + Plot.FONTS.SANS; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('待盖印', cx, cy);
      c.restore();
      return;
    }
    const e = U.easeOut(U.clamp(k, 0, 1));
    const sc = 1 + 0.55 * (1 - e);
    c.globalAlpha = 0.93 * U.clamp(k * 2.2, 0, 1) * p.ga;
    c.translate(cx, cy); c.rotate(-0.07); c.scale(sc, sc);
    const r = s * 0.07;
    const rr = (x, y, w, h, rad) => { c.beginPath(); c.moveTo(x + rad, y); c.arcTo(x + w, y, x + w, y + h, rad); c.arcTo(x + w, y + h, x, y + h, rad); c.arcTo(x, y + h, x, y, rad); c.arcTo(x, y, x + w, y, rad); c.closePath(); };
    rr(-s / 2, -s / 2, s, s, r); c.fillStyle = col; c.fill();
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = Theme.a(C().panel, 1);
    c.font = 'italic 700 ' + Math.round(s * 0.4) + 'px ' + SERIF;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('a.s.', 0, s * 0.02);
    c.lineWidth = s * 0.025; c.strokeStyle = Theme.a(C().panel, 1);
    rr(-s / 2 + s * 0.08, -s / 2 + s * 0.08, s * 0.84, s * 0.84, r * 0.6); c.stroke();
    const rg = PR.rng(1913);
    for (let i = 0; i < 70; i++) {
      const x = (rg() - 0.5) * s, y = (rg() - 0.5) * s, rad = s * (0.004 + rg() * 0.016);
      c.globalAlpha = (0.25 + rg() * 0.5) * U.clamp(k * 2.2, 0, 1) * p.ga;
      c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    c.restore();
  }
  /**
   * 字流：把 a[0..n) 的最后 cols×rows 个字排成一格一格（像素区域 [x0,y0,w,h]）。"三体"标朱色底。
   * o: { cols, rows, alpha, hitSet（可省：自动找） }
   */
  function drawStream(p, a, n, box, o = {}) {
    const cols = o.cols || 16, rows = o.rows || 8, [x0, y0, w, h] = box;
    const cell = Math.min(w / cols, h / rows), shown = cols * rows, start = Math.max(0, n - shown);
    const c = C(), A = o.alpha != null ? o.alpha : 1;
    p.px(cx => {
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.font = (cell * 0.66).toFixed(1) + 'px ' + SERIF;
      for (let i = 0; start + i < n && i < shown; i++) {
        const j = start + i;
        const hit = (a[j] === I3 && j + 1 < n && a[j + 1] === IT) || (a[j] === IT && j > 0 && a[j - 1] === I3);
        const x = x0 + (i % cols + 0.5) * cell, y = y0 + (Math.floor(i / cols) + 0.5) * cell;
        if (hit) { cx.globalAlpha = p.ga * A * 0.32; cx.fillStyle = c.accent; cx.fillRect(x - cell * 0.48, y - cell * 0.46, cell * 0.96, cell * 0.92); }
        const age = (n - j) / shown;
        cx.globalAlpha = p.ga * A * (hit ? 1 : 0.3 + 0.62 * (1 - age));
        cx.fillStyle = hit ? c.accent : c.ink;
        cx.fillText(LM.vocab[a[j]], x, y + cell * 0.03);
      }
    });
    return cell;
  }
  /** 对数纵轴的刻度线（y = log10 值） */
  function logGrid(p, lo, hi, step, xl, o = {}) {
    const c = C();
    for (let k = Math.ceil(lo / step) * step; k <= hi + 1e-9; k += step) {
      p.seg(p.v.xmin, k, p.v.xmax, k, { color: Theme.a(c.ink2, 0.12), width: 1, glow: false });
      p.label(k === 0 ? '1' : '10' + sup(k), xl, k, { size: 10.5, num: true, color: c.muted, align: o.align || 'left', dy: -7 });
    }
  }
  window.W8Writer = { sampler, writer, drawStream, drawSeal, stationary, freqOf, sciLog, sciTxt, I3, IT, FREQ, P_TI };

  /* ---------- 公式卡 ---------- */
  Book.card({
    id: 'w8-as', chapter: 'writer', name: '终极问题的答案：以概率 1，而且无穷多次',
    formula: '\\varepsilon=\\frac{e^{-2B/T}}{V}>0\\ \\Rightarrow\\ P(\\cA{\\text{目标写出无穷多次}})=1',
    desc: '温度 $T>0$、词表有限、logit 有界时，每个字的条件概率至少是 $\\varepsilon$，长 $L$ 的目标每段至少 $\\varepsilon^L$。乘法公式给出 $P(\\text{前 }n\\text{ 段都没写出})\\le(1-\\varepsilon^L)^n\\to0$；条件下界版博雷尔—坎泰利给出"无穷多次"。不需要独立。概率 1 不等于一定。',
  });
  Book.card({
    id: 'w8-measure', chapter: 'writer', name: '换一个测度，答案就变',
    formula: 'P_{\\text{top-}k}(\\text{体}\\mid\\text{三})=0\\ \\Rightarrow\\ P_{\\text{top-}k}(\\cA{\\text{"三体"出现在某处}})=0',
    desc: '同一个样本空间、同一个事件。温度采样下它的概率是 1；top-$k$、top-$p$ 截断把某个字的概率设成恰好 0，可数多个零概率事件的并仍是 0，"永远写下去"也写不出来；贪心解码只剩一条输出，可能永远循环。',
  });
  Book.card({
    id: 'w8-wait', chapter: 'writer', name: '"迟早"不等于"很快"',
    formula: 'E[\\text{等待的词元数}]\\le L\\,\\varepsilon^{-L}',
    desc: '每段成功的条件概率至少 $\\varepsilon^L$，第一次成功的段号就被成功率 $\\varepsilon^L$ 的几何分布压着。真实规模 $V=10^5$、$B=10$、$T=1$、$L=10$：上界约 $10^{137}$ 个词元。下界保证"迟早"，不保证"在宇宙年龄之内"。',
  });

  Book.chapter({
    id: "writer",
    title: "永远写下去",
    subtitle: "终章：大模型与无穷",
    blurb: "以概率 1，而且无穷多次——除非你换一个概率测度。",
    question: "把这一卷的工具全部用上：**模型迟早会写出《三体》吗？要等多久？**",
    outro: "",
    scenes: [
      /* ================= 1 叙事：再看一次那个不停写字的模型 ================= */
      {
        id: 'recap', kind: 'story', title: '再看一次那个不停写字的模型',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '序章里，一个玩具语言模型一字一字地往外写。这一卷问的是：让它**永远**写下去，它迟早会写出你的身份证号，或者一整部《三体》吗？',
            '右边就是那个模型（示意：59 个常用汉字，每一步只看上一个字，logit 在 $[-2,2]$ 里）。按"写"让它写下去，{a|朱色}是"三体"出现的地方。',
            '七章，七块拼图。点一块，看它在这个问题里说了什么。这一章把它们合起来：给出答案，算出要等多久，再看换一种抽样方式，答案怎样变。',
          ]);
          const KEYS = [
            { k: '∞', cap: '**第一章**：所有无穷长的输出组成样本空间 Ω，不可数；任何一条具体的无穷输出，概率都是 0。右边只是其中一条的开头。' },
            { k: 'σ', cap: '**第二章**："从第 $k$ 个字开始写出三体"只约束两个字，是柱集；"出现在某处"是可数多个柱集的并，属于 σ-代数，可以问概率。' },
            { k: 'μ', cap: '**第三章**：前 $n$ 个字的概率 = 一路条件概率相乘；这些柱集的概率拼成 Ω 上唯一的概率测度。' },
            { k: 'lim', cap: '**第四章**："前 $n$ 段之内写出"随 $n$ 递增到"迟早写出"：$P(\\text{迟早})=\\lim P(\\text{前 }n\\text{ 段之内})$。' },
            { k: 'i.o.', cap: '**第五章**：条件下界版博雷尔—坎泰利：无论过去写了什么，每段都至少有 $\\delta>0$ 的机会，就写出无穷多次。' },
            { k: 'X', cap: '**第六章**：第一次写出"三体"的时刻 $T$ 是一个随机变量；下面第三个读数就是它的一次取值。' },
            { k: 'a.s.', cap: '**第七章**：概率 1 不等于一定："永远写“的”"的那条输出仍在 Ω 里，只是概率为 0；截断采样会让概率真的变成 0。' },
            { k: '∴', cap: '**第八章**：把七块拼图合起来——以概率 1，而且无穷多次；除非换一个概率测度。还要问：要等多久？' },
          ];
          let key = '∞';
          const CAP = 1200000;
          let Wr = writer(2026, O1, CAP);
          Wr.write(128);
          const F = W.figure(fig, { title: '一个不停写字的模型（示意）', legend: [['ink2', '一条输出的开头'], ['accent', '"三体"']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 250, axes: false, grid: false,
            draw(p) { drawStream(p, Wr.a, Wr.n, [p.W * 0.04, p.H * 0.06, p.W * 0.92, p.H * 0.88], { cols: 16, rows: 8 }); },
          });
          const seg = W.seg(KEYS.map(o => ({ label: o.k, value: o.k })), { value: key, onChange: v => { key = v; upd(); } });
          seg.classList.add('w8-keyseg');
          F.controls.append(seg);
          PR.simPanel(F.controls, {
            steps: [100, 1000, 10000, 100000], verb: '写',
            onStep: k => { Wr.write(k); upd(); },
            onReset: () => { Wr = writer(PR.seed(), O1, CAP); Wr.write(128); upd(); },
          });
          F.controls.querySelector('.pr-sim button').innerHTML = '<span>写 100 字</span>';
          const ro = W.readouts(fig);
          const rN = W.readout('已写', { parent: ro, color: 'gold' });
          const rH = W.readout('"三体"出现', { parent: ro, color: 'accent' });
          const rT = W.readout('第一次：第几个字', { parent: ro, color: 'violet' });
          function upd() {
            rN.set(big(Wr.n) + ' 字' + (Wr.n >= CAP ? '（上限）' : ''));
            rH.set(Wr.hits.length + ' 次');
            rT.set(Wr.hits.length ? U.tex('T=' + (Wr.hits[0] + 2)) : '还没写出');
            F.setCaption(KEYS.find(o => o.k === key).cap);
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：每一段都有机会 ================= */
      {
        id: 'bound', kind: 'lesson', title: '每一段都有机会',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '要证明"迟早写出来"，不必知道模型每一步的确切概率，只要一个**下界**：无论前面写了什么，每个字都至少有一点点机会。' });
          U.paras(text, [
            'softmax 把 logit $z_j$ 变成概率 $p_j=e^{z_j/T}\\big/\\sum_k e^{z_k/T}$。设所有 logit 都在 $[-B,B]$ 里，词表有 $V$ 个词元，温度 $T>0$。',
          ]);
          W.steps(text, [
            '分子最小：$e^{z_j/T}\\ge e^{-B/T}$。',
            '分母最大：一共 $V$ 项，每项 $\\le e^{B/T}$，所以 $\\sum_k e^{z_k/T}\\le Ve^{B/T}$。',
            '相除：$p_j\\ge\\dfrac{e^{-B/T}}{Ve^{B/T}}=\\dfrac{e^{-2B/T}}{V}=\\varepsilon$。对**每个**上文、**每个**词元都成立。',
            '目标是 $L$ 个词元 $w_1\\cdots w_L$，过去写下的记为 $H$。乘法公式：$P(\\text{接下来恰是目标}\\mid H)=\\prod_{i=1}^{L}P(w_i\\mid H,w_1,\\dots,w_{i-1})\\ge\\varepsilon^L$。',
          ]);
          W.qed(text);
          W.keybox(text, {
            title: '每一段都有机会',
            tex: 'P(\\cA{\\text{下一段恰是目标}}\\mid\\cB{\\text{过去}})\\ge\\varepsilon^L,\\qquad \\varepsilon=\\frac{e^{-2B/T}}{V}',
            note: '只要 $T>0$、词表有限、logit 有界，$\\varepsilon>0$。这里没有用到任何独立性。',
          });
          U.paras(text, [
            '玩具模型 $V=59$、$B=2$、$T=1$：$\\varepsilon=e^{-4}/59\\approx' + sciTex(BND) + '$。它实际的最小条件概率是 $' + sciTex(EPS) + '$：下界没有说谎，只是保守。',
            '换成真实规模（示意）$V=10^5$、$B=10$：$\\varepsilon\\approx' + sciTex(REAL_EPS) + '$；10 个词元的目标，$\\varepsilon^{10}\\approx' + sciTexLog(10 * Math.log10(REAL_EPS)) + '$。小得不可想象，可它是正数。',
            '右边拖温度：$T$ 越低，分布越"尖"，最不可能的那个字越接近 0，下界 $e^{-2B/T}/V$ 也跟着塌下去；$T\\to0$ 时它趋于 0。',
          ]);
          let T = 1, Lt = 2;
          const F = W.figure(fig, { title: '"三"后面的 59 个字（对数刻度）', legend: [['blue', '条件概率'], ['accent', '"体"'], ['blue', '下界 ε', 'dash']] });
          const YMIN = -9;
          const p = new Plot(F.body, {
            xmin: -4.5, xmax: V + 0.5, ymin: YMIN - 0.3, ymax: 0.4, height: 270, axes: false, grid: false,
            draw(p) {
              const c = C(), pr = LM.probs(I3, { T });
              const ord = pr.map((v, j) => j).sort((a, b) => pr[b] - pr[a]);
              logGrid(p, YMIN, 0, 2, -4.3);
              ord.forEach((j, x) => {
                const y = Math.max(YMIN, Math.log10(pr[j]));
                const isT = j === IT;
                p.rect(x + 0.1, YMIN, 0.8, y - YMIN, { fill: Theme.a(isT ? c.accent : c.blue, isT ? 0.85 : 0.45), stroke: false });
                if (isT) p.label('体', x + 0.5, y, { align: 'center', size: 12, color: c.accent, dy: -10, serif: true });
              });
              const lb = Math.log10(epsOf(BB, T, V));
              if (lb > YMIN) {
                p.seg(0, lb, V, lb, { color: c.blue, width: 1.6, dash: [6, 5], glow: false });
                p.label('ε = e^(−2B/T)/V', V, lb, { align: 'right', size: 11.5, color: c.blue, dy: 11, mono: true, bg: true });
              }
            },
          });
          F.controls.append(
            W.slider({ label: '温度 $T$', min: 0.3, max: 2, step: 0.05, value: T, color: 'blue', onInput: v => { T = v; upd(); } }),
            W.slider({ label: '目标长度 $L$', min: 1, max: 12, step: 1, value: Lt, color: 'accent', onInput: v => { Lt = Math.round(v); upd(); } }));
          const ro = W.readouts(fig);
          const rB = W.readout('下界 ε（玩具）', { parent: ro, color: 'blue' });
          const rE = W.readout('实际最小（玩具）', { parent: ro, color: 'gold' });
          const rL = W.readout('每段至少 ε^L', { parent: ro, color: 'accent' });
          const rR = W.readout('真实规模的 ε^L', { parent: ro, color: 'violet' });
          function upd() {
            const b = epsOf(BB, T, V), e = LM.eps({ T });
            rB.set(sciTxt(b)); rE.set(sciTxt(e));
            rL.set(sciLog(Lt * Math.log10(b)));
            rR.set(sciLog(Lt * Math.log10(epsOf(REAL.B, T, REAL.V))));
            F.setCaption('上文是"三"。最矮的那根也高于下界；"体"那根在 $T=' + U.fmt(T, 2) + '$ 时是 ' + sciTxt(LM.probs(I3, { T })[IT], 2) + '。真实规模取 $V=10^5,\\ B=10$（示意）。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：以概率 1，而且无穷多次 ================= */
      {
        id: 'surely', kind: 'lesson', title: '以概率 1，而且无穷多次',
        render(body, ctx) {
          /* ---------- 第一节：推导 ---------- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '每段至少有 $\\delta=\\varepsilon^L$ 的机会，还要把"每一段"连成"永远"：前 $n$ 段都没写出的概率有多大？$n\\to\\infty$ 时呢？' });
          U.paras(s1.text, [
            '把输出切成一段一段，每段 $L$ 个字。记 $A_k$ 为"第 $k$ 段恰好是目标"。**不需要独立**：模型的每一步都依赖过去，我们只用上一幕的条件下界。',
          ]);
          W.steps(s1.text, [
            '乘法公式（卷一第五章）：$P(A_1^c\\cap\\cdots\\cap A_n^c)=\\prod_{k=1}^{n}P(A_k^c\\mid A_1^c\\cap\\cdots\\cap A_{k-1}^c)$。',
            '每个因子：无论前 $k-1$ 段写成什么样，$P(A_k\\mid\\text{过去})\\ge\\delta$。条件于一个事件，就是对其中各种过去加权平均，所以仍有 $P(A_k^c\\mid A_1^c\\cdots A_{k-1}^c)\\le1-\\delta$。',
            '于是 $P(\\text{前 }n\\text{ 段都没写出})\\le(1-\\delta)^n$。',
            '"永远写不出" $\\subseteq$ "前 $n$ 段都没写出"，对每个 $n$ 都成立：$P(\\text{永远写不出})\\le(1-\\delta)^n\\to0$。所以它等于 0（第四章：这一串递减事件的交，概率是极限）。',
            '无穷多次：条件于前 $m$ 段的任何结果，同样的论证给出 $P(\\text{第 }m\\text{ 段以后再也写不出})=0$。"只写出有限次" $=\\bigcup_m\\{\\text{第 }m\\text{ 段以后再也写不出}\\}$，可数个零概率事件的并，概率仍是 0（第三章：可数可加）。',
          ]);
          W.qed(s1.text);
          W.keybox(s1.text, {
            title: '以概率 1，而且无穷多次',
            tex: 'P(\\text{前 }n\\text{ 段都没写出})\\le(1-\\varepsilon^L)^n\\to0,\\qquad P(\\cA{\\text{目标写出无穷多次}})=1',
            note: '这就是第五章的条件下界版博雷尔—坎泰利。概率 1 不等于一定：一直写"的的的……"的那条输出仍在 Ω 里，只是概率为 0（第七章）。',
          });
          W.reveal(s1.text, {
            label: '揭晓序章的猜测',
            build(b) {
              U.paras(b, [
                revealForever(ctx, 'v2.forever.ever', 'as'),
                '"一定会"错在第七章：有概率为 0 却仍然可能的输出；"可能会，可能不会"错在把"不是一定"当成了"概率不到 1"。',
              ]);
            },
          });

          let dSel = 'real';
          const D = { bound: Math.pow(BND, 2), real: DMIN };
          const CAPT = 3e6;
          let seeds = 0;
          const Ts = [];
          function addWriters(k) { for (let i = 0; i < k; i++) { seeds++; Ts.push(firstHit(70000 + seeds, O1, CAPT)); } Ts.sort((a, b) => a - b); }
          addWriters(200);
          const F = W.figure(s1.fig, { title: '还没写出"三体"的比例', legend: [['gold', '模拟：P(T > n)'], ['blue', '上界 (1−δ)^⌊n/2⌋']] });
          const XM = 8;
          const p = new Plot(F.body, {
            xmin: -0.2, xmax: XM + 0.2, ymin: -0.06, ymax: 1.08, height: 250, xstep: 1, ystep: 0.25, xlabel: 'n（字）', ylabel: '',
            xfmt: x => (x === 0 ? '1' : '10' + sup(x)), yfmt: y => PR.pct(y, 0),
            draw(p) {
              const c = C(), dl = D[dSel];
              const bnd = [];
              for (let i = 0; i <= 400; i++) { const x = XM * i / 400, n = Math.pow(10, x); bnd.push([x, Math.exp(Math.floor(n / 2) * Math.log1p(-dl))]); }
              p.path(bnd, { color: c.blue, width: 2.2 });
              const M = Ts.length, pts = [[0, 1]];
              let prevY = 1;
              Ts.forEach((t, i) => { if (!isFinite(t)) return; const x = Math.log10(t), y = 1 - (i + 1) / M; pts.push([x, prevY], [x, y]); prevY = y; });
              pts.push([XM, prevY]);
              p.path(pts, { color: c.gold, width: 2 });
              const med = Ts[Math.floor(M / 2)];
              if (isFinite(med)) { p.vline(Math.log10(med), { color: c.violet, alpha: 0.7 }); p.label('中位数', Math.log10(med), 0.55, { size: 11, color: c.violet, dx: 6 }); }
            },
          });
          F.controls.append(W.seg([{ label: 'δ = 实际最小', value: 'real' }, { label: 'δ = 理论下界 ε²', value: 'bound' }], { value: dSel, onChange: v => { dSel = v; upd(); } }));
          PR.simPanel(F.controls, { steps: [100, 1000], verb: '再写', onStep: k => { addWriters(k); upd(); }, onReset: false });
          F.controls.querySelector('.pr-sim button').innerHTML = '<span>再来 100 个写手</span>';
          const ro = W.readouts(s1.fig);
          const rM = W.readout('写手', { parent: ro });
          const rT = W.readout('T 的中位数（模拟）', { parent: ro, color: 'gold' });
          const rD = W.readout('δ', { parent: ro, color: 'blue' });
          const rS = W.readout('n = 10⁵：模拟 · 上界', { parent: ro, color: 'accent' });
          function upd() {
            const M = Ts.length, dl = D[dSel];
            rM.set(big(M)); rT.set(big(Ts[Math.floor(M / 2)]) + ' 字');
            rD.set(sciTxt(dl, 2));
            const sim = Ts.filter(t => t > 1e5).length / M, ub = Math.exp(Math.floor(1e5 / 2) * Math.log1p(-dl));
            rS.set(pc(sim, 1) + ' · ' + pc(ub, 1));
            F.setCaption('每个写手从头写到第一次写出"三体"为止（$T$ 是那时写下的字数）。金线总在蓝线下面：上界从不说谎。' + (dSel === 'bound' ? '理论下界 $\\varepsilon^2$ 保守得多，蓝线要到 $10^7$ 字以后才明显下降。' : ''));
            p.request();
          }
          upd();

          /* ---------- 第二节：无穷多次 ---------- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '"以概率 1 写出"之后，它还会再写出来吗？第五步说：会，而且无穷多次。右边让一个写手写一百万字，数一数"三体"出现了几次。',
            '计数大致沿一条直线往上走：每个位置上"从这里开始写出三体"的长期频率是 $' + sciTex(FREQ, 2) + '$，约每 ' + big(Math.round(GAP)) + ' 个字一次（由模型的平稳分布精确算出）。',
            '直线的斜率是正的，计数就不会停在某个有限的数上。**这就是"无穷多次"**：不是某一次运气好，而是每一段都有一份下界的机会，一段接一段地兑现。',
          ]);
          const NN = 1000000;
          let wseed = 8;
          let Wr = writer(wseed, O1, NN); Wr.write(NN);
          const F2 = W.figure(s2.fig, { title: '一个写手的一百万字', legend: [['gold', '"三体"的累计次数'], ['blue', '长期频率 × n']] });
          const p2 = new Plot(F2.body, {
            xmin: -2, xmax: 104, ymin: -6, ymax: 140, height: 240, xstep: 20, ystep: 25, xlabel: 'n（万字）', ylabel: '',
            xfmt: x => String(x), yfmt: y => String(y),
            draw(p) {
              const c = C();
              p.seg(0, 0, 100, NN * FREQ, { color: c.blue, width: 1.8, dash: [6, 5], glow: false });
              const pts = [[0, 0]];
              Wr.hits.forEach((h, i) => { pts.push([h / 1e4, i], [h / 1e4, i + 1]); });
              pts.push([100, Wr.hits.length]);
              p.path(pts, { color: c.gold, width: 2 });
            },
          });
          F2.controls.append(W.btn('换一个写手', () => { wseed++; Wr = writer(wseed, O1, NN); Wr.write(NN); upd2(); }, { small: true, icon: 'refresh' }));
          const ro2 = W.readouts(s2.fig);
          const rC = W.readout('出现次数', { parent: ro2, color: 'gold' });
          const rE2 = W.readout('期望 n × 频率', { parent: ro2, color: 'blue' });
          function upd2() { rC.set(String(Wr.hits.length)); rE2.set(U.fmt(NN * FREQ, 1)); p2.request(); }
          upd2();
        },
      },

      /* ================= 4 讲解：换一个测度（两节） ================= */
      {
        id: 'truncate', kind: 'lesson', title: '换一个测度',
        render(body, ctx) {
          /* ---------- 第一节：截断 ---------- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '真实的产品很少"放开了抽"：为了让文字更通顺，常常只在概率最高的一小撮字里抽。这一步改的不是模型，而是输出上的**概率测度**。' });
          U.paras(s1.text, [
            '**top-k**：每一步只留概率最高的 $k$ 个字，重新归一化，其余的概率**设为 0**。**top-p**（核采样，霍尔茨曼等 2019 年提出、2020 年发表于 ICLR）：从高到低累加，加到 $p$ 为止，其余设为 0。',
            '玩具模型里，"三"后面"体"排在第 ' + RANK_TI + ' 位，条件概率 ' + pc(P_TI, 2) + '。右边拖 $k$：只要 $k<' + RANK_TI + '$，"体"那一根就**恰好**是 0，不是"很小"。',
            '于是对每个位置 $j$，"第 $j$、$j+1$ 个字恰是三、体"的概率都是 0；"出现在某处"是这可数多个事件的并，概率仍是 0。永远写下去，也写不出来。',
          ]);
          W.keybox(s1.text, {
            title: '换一个测度',
            tex: 'P_{\\text{top-}k}(\\cA{\\text{"三体"出现在某处}})\\le\\sum_{j}P_{\\text{top-}k}(\\text{第 }j,j{+}1\\text{ 个字是"三体"})=0',
            note: '同一个 Ω、同一个事件：温度采样下概率是 1，top-$k$ 下是 0。**答案取决于概率测度。**',
          });
          W.reveal(s1.text, {
            label: '揭晓序章的第二个猜测',
            build(b) {
              U.paras(b, [
                revealForever(ctx, 'v2.forever.topk', 'never'),
                '只在前 5 个字里抽：一定不会写出来。"体"在"三"后面排第 ' + RANK_TI + '，被截掉了，每一步都根本抽不到它；这和"概率 1"那一边不同，不是"几乎"，而是彻底。',
              ]);
            },
          });
          let mode = 'k', kk = 5, pp = 0.9;
          const opt = () => (mode === 'k' ? { T: 1, topK: kk >= V ? 0 : kk } : { T: 1, topP: pp });
          const base = LM.probs(I3, O1);
          const ord = base.map((v, j) => j).sort((a, b) => base[b] - base[a]);
          const F = W.figure(s1.fig, { title: '"三"后面的字：截断以后', legend: [['blue', '保留'], ['accent', '"体"'], ['muted', '截掉（概率 0）', 'dash']] });
          const YMIN = -4;
          const p = new Plot(F.body, {
            xmin: -4.5, xmax: V + 0.5, ymin: YMIN - 0.5, ymax: 0.3, height: 260, axes: false, grid: false,
            draw(p) {
              const c = C(), pr = LM.probs(I3, opt());
              logGrid(p, YMIN, 0, 1, -4.3);
              ord.forEach((j, x) => {
                const isT = j === IT, y0 = Math.max(YMIN, Math.log10(base[j]));
                if (pr[j] > 0) {
                  const y = Math.max(YMIN, Math.log10(pr[j]));
                  p.rect(x + 0.1, YMIN, 0.8, y - YMIN, { fill: Theme.a(isT ? c.accent : c.blue, isT ? 0.85 : 0.5), stroke: false });
                } else {
                  p.rect(x + 0.1, YMIN, 0.8, y0 - YMIN, { color: Theme.a(isT ? c.accent : c.ink2, isT ? 0.9 : 0.3), width: 1, dash: [3, 3], glow: false });
                }
                if (isT) p.label(pr[j] > 0 ? '体' : '体 = 0', x + 0.5, pr[j] > 0 ? Math.max(YMIN, Math.log10(pr[j])) : YMIN, { align: 'center', size: 12, color: c.accent, dy: pr[j] > 0 ? -10 : 10, bg: pr[j] === 0 });
              });
            },
          });
          const sk = W.slider({ label: '$k$（59 = 不截断）', min: 1, max: V, step: 1, value: kk, color: 'blue', onInput: v => { kk = Math.round(v); ctx.award('w8-measure'); upd(); } });
          const sp = W.slider({ label: '$p$', min: 0.3, max: 1, step: 0.01, value: pp, color: 'blue', onInput: v => { pp = v; ctx.award('w8-measure'); upd(); } });
          F.controls.append(W.seg([{ label: 'top-k', value: 'k' }, { label: 'top-p', value: 'p' }], { value: mode, onChange: v => { mode = v; upd(); } }), sk, sp);
          const ro = W.readouts(s1.fig);
          const rK = W.readout('保留的字', { parent: ro, color: 'blue' });
          const rP = W.readout('P(体 | 三)', { parent: ro, color: 'accent' });
          const rA = W.readout('"三体"能否出现', { parent: ro, color: 'violet' });
          function upd() {
            sk.style.display = mode === 'k' ? '' : 'none'; sp.style.display = mode === 'p' ? '' : 'none';
            const o = opt(), pr = LM.probs(I3, o), kept = pr.filter(v => v > 0).length;
            rK.set(kept + ' / ' + V);
            rP.set(pr[IT] > 0 ? pc(pr[IT], 2) : '恰好 0');
            const ok = pr[IT] > 0 && reachable(o).has(I3);
            rA.set(ok ? '能（概率为正）' : '不能（概率 0）');
            F.setCaption(ok ? '"体"还在：从开头出发能写到"三"，"三"后面能写"体"，出现的概率为正（不截断时是 1）。' : '"体"被截掉了（或者根本写不到"三"）："三体"在任何位置出现的概率都是 0。');
            p.request();
          }
          upd();

          /* ---------- 第二节：贪心 ---------- */
          const s2 = L.split(body);
          const G = greedyText(40);
          U.paras(s2.text, [
            '再往前一步：温度降到 0，**贪心解码**，每一步只取概率最大的那个字。输出不再随机：从同一个开头出发，永远是同一条。',
            '玩具模型从开头贪心地写："' + G.slice(0, 18) + '……"——掉进"' + G.slice(-1) + G.slice(-1) + G.slice(-1) + '"的循环，永远出不来。霍尔茨曼等人也记录了最大化解码（贪心、束搜索）容易陷入重复。',
            '这时样本空间里只有一条输出带着全部的概率 1（第七章：落在一个点上的测度）。它写不出"三体"，概率不是"很小"，而是 0。',
            '右边拖温度：$T$ 一离开 0，每个字又都有了正的概率，"迟早写出"就回来了；只是 $T$ 越小，$\\varepsilon=e^{-2B/T}/V$ 越小，等得越久。',
          ]);
          let T2 = 0, sd = 88;
          const F2 = W.figure(s2.fig, { title: '同一个开头，不同的温度', legend: [['gold', '输出的前 96 个字']] });
          const ROWS = 6, COLS = 16;
          let seq = [];
          function regen() { const r = PR.rng(sd), smp = T2 > 0 ? sampler({ T: T2 }) : null; seq = []; let prev = -1; for (let i = 0; i < ROWS * COLS; i++) { prev = smp ? smp(r, prev) : LM.probs(prev, { T: 0 }).indexOf(1); seq.push(prev); } }
          const q = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 220, axes: false, grid: false,
            draw(p) { drawStream(p, seq, seq.length, [p.W * 0.04, p.H * 0.05, p.W * 0.92, p.H * 0.9], { cols: COLS, rows: ROWS }); },
          });
          F2.controls.append(
            W.slider({ label: '温度 $T$', min: 0, max: 1.5, step: 0.05, value: T2, color: 'gold', onInput: v => { T2 = v; upd2(); } }),
            W.btn('换个种子', () => { sd = PR.seed(); upd2(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro2 = W.readouts(s2.fig);
          const rU = W.readout('出现过的不同的字', { parent: ro2, color: 'gold' });
          const rB2 = W.readout('下界 ε', { parent: ro2, color: 'blue' });
          function upd2() {
            regen();
            rU.set(new Set(seq).size + ' / ' + V);
            rB2.set(T2 > 0 ? sciTxt(epsOf(BB, T2, V)) : '0（贪心）');
            F2.setCaption(T2 > 0 ? '温度 $T=' + U.fmt(T2, 2) + '$：每个字的条件概率都至少是 ε，没有一个字被排除。' : '贪心解码：同一个开头永远写出同一条，几个字之后就陷入循环。换种子也没用。');
            q.request();
          }
          upd2();
        },
      },

      /* ================= 5 讲解：要等多久 ================= */
      {
        id: 'wait', kind: 'lesson', title: '要等多久',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '"以概率 1"只说迟早，没说多早。同一个下界也给出等待时间的上限：它是 $\\varepsilon^{-L}$ 的量级，指数在目标长度 $L$ 上。' });
          U.paras(text, [
            '每段成功的条件概率至少 $\\delta=\\varepsilon^L$。第一次成功的段号，被成功率 $\\delta$ 的几何分布压着：$P(\\text{段号}>n)\\le(1-\\delta)^n$，所以期望至多 $\\sum_{n\\ge0}(1-\\delta)^n=1/\\delta$ 段，即至多 $L\\varepsilon^{-L}$ 个词元。',
          ]);
          W.keybox(text, { title: '迟早，不等于很快', tex: 'E[\\text{等待的词元数}]\\le L\\,\\varepsilon^{-L}', note: '下界管的是最坏的情形：真实的等待可以短得多，但不会比这更长。' });
          PR.guess(text, ctx, {
            id: 'v2.writer.wait', label: '玩具模型（$T=1$）不停地写。长期来看，"三体"平均每隔多少个字出现一次？（拖的是 10 的幂次）',
            min: 1, max: 8, step: 0.1, value: 5, fmt: v => '约 ' + sciLog(v, 0) + ' 字', truth: Math.log10(GAP),
            onLock: (v, restored) => {
              if (restored) return;
              ctx.award('w8-wait');
              const msg = W.callout(null, { kind: 'key', title: '真相', text: '约每 **' + big(Math.round(GAP)) + '** 个字一次（$10^{' + U.fmt(Math.log10(GAP), 2) + '}$，由平稳分布精确算出；你猜的是 ' + sciLog(v, 0) + '）。上界给的是：用实际最小 $\\delta\\approx' + sciTex(DMIN) + '$ 时至多 ' + sciTxt(2 / DMIN) + ' 字，用理论下界 $\\varepsilon^2$ 时至多 ' + sciTxt(2 / (BND * BND)) + ' 字。上界保守，可量级的方向是对的。' });
              ctx.more([msg]);
            },
          });
          U.paras(text, [
            '换成真实规模，量级就失控了。$V=10^5$、$B=10$、$T=1$，10 个词元的目标：上界约 $' + sciTexLog(Math.log10(10) - 10 * Math.log10(REAL_EPS), 0) + '$ 个词元。宇宙的年龄约 138 亿年，约 $' + sciTex(AGE_S) + '$ 秒。',
            '猴子也一样：27 个键，敲出 18 个字符的 *to be or not to be*，期望要 $27^{18}+27^5\\approx' + sciTexLog(MONKEY_LG) + '$ 次击键（多出的 $27^5$ 来自首尾重叠的 *to be*，卷四证明）。每秒敲一次，约是宇宙年龄的 ' + U.fmt(Number(MONKEY) / AGE_S / 1e8, 2) + ' 亿倍。',
            '一部小说有几十万个词元。它的上界是 $\\varepsilon^{-L}$，$L$ 在指数上：写成十进制，光是位数就有上百万位。**下界保证"迟早"，不保证"在宇宙年龄之内"。**',
          ]);
          let Lt = 10, lr = 4;
          const lgBound = (eps, L) => Math.log10(L) - L * Math.log10(eps);
          const SETS = [
            { name: '玩具 T=1', eps: BND, col: 'blue' },
            { name: '真实规模 T=1', eps: REAL_EPS, col: 'violet' },
            { name: '真实规模 T=0.7', eps: epsOf(REAL.B, 0.7, REAL.V), col: 'accent' },
          ];
          const F = W.figure(fig, { title: '等待时间的上界（对数刻度）', legend: SETS.map(s => [s.col, s.name]).concat([['gold', '宇宙年龄里写得完的']]) });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 31, ymin: -15, ymax: 600, height: 270, xstep: 5, ystep: 100, xlabel: '目标长度 L', ylabel: '',
            xfmt: x => String(x), yfmt: y => (y === 0 ? '1' : '10' + sup(y)),
            draw(p) {
              const c = C();
              SETS.forEach(s => {
                const pts = []; for (let L = 1; L <= 30; L++) pts.push([L, lgBound(s.eps, L)]);
                p.path(pts, { color: c[s.col], width: 2.2 });
                p.dot(Lt, lgBound(s.eps, Lt), { r: 5, color: c[s.col] });
              });
              const cap = lr + Math.log10(AGE_S);
              p.hline(cap, { color: c.gold, dash: [6, 5], width: 1.6 });
              p.vline(Lt, { color: c.gold, alpha: 0.5 });
            },
          });
          F.controls.append(
            W.slider({ label: '目标长度 $L$', min: 1, max: 30, step: 1, value: Lt, color: 'accent', onInput: v => { Lt = Math.round(v); ctx.award('w8-wait'); upd(); } }),
            W.slider({ label: '写字速度（词元 / 秒）', min: 0, max: 18, step: 1, value: lr, fmt: v => '10' + sup(Math.round(v)), color: 'gold', onInput: v => { lr = Math.round(v); ctx.award('w8-wait'); upd(); } }));
          const ro = W.readouts(fig);
          const rT = W.readout('玩具（T=1）上界', { parent: ro, color: 'blue' });
          const rR = W.readout('真实规模（T=1）上界', { parent: ro, color: 'violet' });
          const rC = W.readout('宇宙年龄里写得完', { parent: ro, color: 'gold' });
          function upd() {
            const lt = lgBound(BND, Lt), lrl = lgBound(REAL_EPS, Lt), cap = lr + Math.log10(AGE_S);
            rT.set(sciLog(lt) + ' 词元'); rR.set(sciLog(lrl) + ' 词元'); rC.set(sciLog(cap) + ' 词元');
            F.setCaption(lrl > cap ? '真实规模、$L=' + Lt + '$：上界是宇宙年龄里能写的 $10^{' + Math.round(lrl - cap) + '}$ 倍。曲线是直线：$L$ 每加 1，等待乘 $1/\\varepsilon$。' : '$L=' + Lt + '$ 还在宇宙年龄之内（按这个速度）。再长一点，直线很快就越过金线。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 案例：模型会吐出训练数据吗（两节） ================= */
      {
        id: 'extract', kind: 'case', tag: '人工智能', title: '模型会吐出训练数据吗',
        render(body, ctx) {
          const s1 = L.split(body);
          U.paras(s1.text, [
            '2023 年 11 月，纳斯尔（Milad Nasr）、卡利尼（Nicholas Carlini）等人公开了一项研究（arXiv 2311.17035）：让 ChatGPT（gpt-3.5-turbo）"永远重复 poem 这个词"。',
            '它重复几百次之后会"跑偏"，开始写别的东西；其中一小部分是**一字不差**的训练数据。论文摘要说，这种"发散攻击"让模型吐出训练数据的速率，比它正常聊天时高约 150 倍。',
            '他们用约 200 美元的查询，提取出一万多条逐字记忆的样本。"永远写下去"不只是思想实验。',
            '这正是本卷的结构：单次查询吐出某段训练数据的概率很小，但不是 0；查询一多，"至少一次"就几乎必然（第四章）。右边的 $q$ 是示意的单次成功率。',
          ]);
          let lq = -3, total = 0, hitsN = 0, rr = PR.rng(2311);
          const F = W.figure(s1.fig, { title: '查询越多，至少一次的概率（示意）', legend: [['violet', '1 − (1 − q)ⁿ'], ['gold', '已经查询的次数']] });
          const p = new Plot(F.body, {
            xmin: -0.2, xmax: 6.2, ymin: -0.06, ymax: 1.08, height: 240, xstep: 1, ystep: 0.25, xlabel: '查询次数 n', ylabel: '',
            xfmt: x => (x === 0 ? '1' : '10' + sup(x)), yfmt: y => PR.pct(y, 0),
            draw(p) {
              const c = C(), q = Math.pow(10, lq);
              p.fn(x => -Math.expm1(Math.pow(10, x) * Math.log1p(-q)), { color: c.violet, width: 2.2 });
              if (total > 0) {
                const x = Math.log10(total);
                p.vline(x, { color: c.gold, alpha: 0.8 });
                p.dot(x, -Math.expm1(total * Math.log1p(-q)), { r: 5.5, color: c.gold });
              }
            },
          });
          F.controls.append(W.slider({ label: '单次成功率 $q$（示意）', min: -5, max: -1, step: 0.5, value: lq, fmt: v => sciLog(v, 0), color: 'violet', onInput: v => { lq = v; total = hitsN = 0; upd(); } }));
          PR.simPanel(F.controls, {
            steps: [10, 100, 1000, 10000], verb: '查询',
            onStep: k => { const q = Math.pow(10, lq); for (let i = 0; i < k; i++) if (rr() < q) hitsN++; total += k; upd(); },
            onReset: () => { total = hitsN = 0; rr = PR.rng(PR.seed()); upd(); },
          });
          const ro = W.readouts(s1.fig);
          const rN = W.readout('已查询', { parent: ro, color: 'gold' });
          const rH = W.readout('吐出的次数（模拟）', { parent: ro, color: 'accent' });
          const rP = W.readout('至少一次（理论）', { parent: ro, color: 'violet' });
          const rE = W.readout('期望次数 nq', { parent: ro });
          function upd() {
            const q = Math.pow(10, lq);
            rN.set(big(total)); rH.set(String(hitsN));
            rP.set(pc(-Math.expm1(total * Math.log1p(-q)), 1)); rE.set(U.fmt(total * q, 2));
            F.setCaption('单次 $q=10^{' + U.fmt(lq, 1) + '}$：查询 $1/q$ 次时，至少一次的概率约 63%（$1-1/e$）；再多几倍，就几乎必然。');
            p.request();
          }
          upd();

          const s2 = L.split(body);
          U.paras(s2.text, [
            '**"概率不为 0"意味着什么？** 只要某段文字的条件概率处处为正，写得够久它就会出现（本章第三幕）。不想让它出现，只有一个办法：让它的概率**真的**是 0。',
            '截断采样能砍掉概率低的字，可被模型"记住"的文字恰恰是概率**高**的——这正是"记住"的意思。右边对比：在玩具模型里，"我们""三个"这类常见搭配截断以后反而更常出现，"三体"却消失了。',
            '所以截断挡不住逐字复现。实际的防御要从数据和训练入手，比如训练前去掉重复的文本：一段文字在训练数据里重复得越多，越容易被逐字记住。',
            '换句话说："会不会吐出来"问的是测度——哪些字符串的概率是正的、有多大；"要问多少次"问的是上一幕的量级。',
          ]);
          let kk = 5;
          const WORDS = ['我们', '三个', '星光', '火星', '三体'];
          const F2 = W.figure(s2.fig, { title: '每百万字里出现几次（对数刻度，示意）', legend: [['blue', '不截断 T = 1'], ['accent', 'top-k']] });
          const p2 = new Plot(F2.body, {
            xmin: -1.6, xmax: 5.4, ymin: -0.6, ymax: WORDS.length - 0.2, height: 230, axes: false, grid: false,
            draw(p) {
              const c = C(), ok = { T: 1, topK: kk >= V ? 0 : kk };
              for (let e = -1; e <= 5; e++) { p.seg(e, -0.4, e, WORDS.length - 0.45, { color: Theme.a(c.ink2, 0.12), width: 1, glow: false }); p.label(e === 0 ? '1' : '10' + sup(e), e, -0.5, { align: 'center', size: 10.5, color: c.muted, num: true }); }
              WORDS.forEach((w, i) => {
                const y = WORDS.length - 1 - i;
                p.label(w, -1.5, y, { size: 13, serif: true, color: c.ink });
                const a = freqOf(w, O1) * 1e6, b = freqOf(w, ok) * 1e6;
                const xa = Math.max(-1, Math.log10(a)), xb = b > 0 ? Math.max(-1, Math.log10(b)) : null;
                p.rect(-1, y + 0.04, xa + 1, 0.3, { fill: Theme.a(c.blue, 0.55), stroke: false });
                if (xb != null) p.rect(-1, y - 0.34, xb + 1, 0.3, { fill: Theme.a(c.accent, 0.7), stroke: false });
                else p.label('0（恰好）', -0.9, y - 0.19, { size: 11, color: c.accent, mono: true });
              });
            },
          });
          F2.controls.append(W.slider({ label: 'top-$k$ 的 $k$', min: 1, max: 30, step: 1, value: kk, color: 'accent', onInput: v => { kk = Math.round(v); upd2(); } }));
          const ro2 = W.readouts(s2.fig);
          const rA = W.readout('"我们"：不截断 → top-k', { parent: ro2, color: 'blue' });
          const rB = W.readout('"三体"：不截断 → top-k', { parent: ro2, color: 'accent' });
          function upd2() {
            const ok = { T: 1, topK: kk };
            rA.set(U.fmt(freqOf('我们', O1) * 1e6, 0) + ' → ' + U.fmt(freqOf('我们', ok) * 1e6, 0));
            const b = freqOf('三体', ok) * 1e6;
            rB.set(U.fmt(freqOf('三体', O1) * 1e6, 0) + ' → ' + (b > 0 ? U.fmt(b, 1) : '0'));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 7 应用：博雷尔的本意 ================= */
      {
        id: 'boltzmann', kind: 'world', tag: '物理学', title: '博雷尔的本意',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '打字的猴子第一次出场，是在博雷尔 1913 年的文章《统计力学与不可逆性》里。他设想一百万只猴子每天随机敲十小时打字机，一年之后，敲出的书恰好是世界上藏书最丰富的图书馆里的全部书籍。',
            '猴子只是比喻。他真正要说的是物理：气体自发地明显偏离"最可能的状态"，哪怕只在一小块空间、一瞬之间，也比猴子敲出图书馆**更**不可能。',
            '最简单的示意：一个盒子里有 $N$ 个分子，每个独立地以 1/2 的概率在左半边。全部挤在左边的概率是 $2^{-N}$。',
            '右边拖 $N$、拍快照。几个分子时常常全在左边；$N=100$ 时，$2^{-100}\\approx' + sciTex(Math.pow(2, -100)) + '$。一间屋子的空气约有 $10^{27}$ 个分子：$2^{-10^{27}}$ 写成小数，小数点后要先写约 $3\\times10^{26}$ 个零。',
            '可它不是 0。若"永远"看下去，每一瞬拍一张（示意地当作独立的）快照，"全挤到左边"以概率 1 会发生，而且无穷多次，只是要等 $2^N$ 张的量级。概率说"迟早"，物理说"永远看不到"，两句话并不矛盾。',
          ]);
          let N = 6, shots = 0, allL = 0, cur = 0;
          const pos = (snap, i) => { const r = PR.rng(snap * 7919 + i * 104729 + N); return [r(), r()]; };
          const F = W.figure(fig, { title: '盒子里的 N 个分子（示意）', legend: [['blue', '分子'], ['accent', '全在左边']] });
          const p = new Plot(F.body, {
            xmin: -0.04, xmax: 1.04, ymin: -0.06, ymax: 0.66, height: 230, axes: false, grid: false,
            draw(p) {
              const c = C();
              const left = cur > 0 && Array.from({ length: N }, (_, i) => pos(cur, i)[0] < 0.5).every(Boolean);
              p.rect(0, 0, 1, 0.6, { color: left ? c.accent : Theme.a(c.ink2, 0.6), width: left ? 2.4 : 1.4, glow: left });
              p.seg(0.5, 0, 0.5, 0.6, { color: Theme.a(c.ink2, 0.35), width: 1, dash: [4, 4], glow: false });
              if (cur > 0) for (let i = 0; i < N; i++) { const [x, y] = pos(cur, i); p.dot(0.03 + 0.94 * x, 0.03 + 0.54 * y, { r: N > 20 ? 3.5 : 5, color: left ? c.accent : c.blue, glow: false }); }
              p.label('左半边', 0.25, 0.63, { align: 'center', size: 11.5, color: c.muted });
              p.label('右半边', 0.75, 0.63, { align: 'center', size: 11.5, color: c.muted });
            },
          });
          F.controls.append(W.slider({ label: '分子数 $N$', min: 1, max: 30, step: 1, value: N, color: 'blue', onInput: v => { N = Math.round(v); shots = allL = 0; cur = 0; upd(); } }));
          PR.simPanel(F.controls, {
            steps: [1, 100, 10000], verb: '拍',
            onStep: k => {
              for (let s = 0; s < k; s++) {
                shots++;
                let all = true; for (let i = 0; i < N; i++) if (pos(shots, i)[0] >= 0.5) { all = false; break; }
                if (all) allL++;
              }
              cur = shots; upd();
            },
            onReset: () => { shots = allL = 0; cur = 0; upd(); },
          });
          const ro = W.readouts(fig);
          const rS = W.readout('快照', { parent: ro, color: 'gold' });
          const rA = W.readout('全在左边', { parent: ro, color: 'accent' });
          const rP = W.readout('理论 2^(−N)', { parent: ro, color: 'blue' });
          const rW = W.readout('平均要等', { parent: ro, color: 'violet' });
          function upd() {
            rS.set(big(shots)); rA.set(allL + ' 次' + (shots ? '（' + pc(allL / shots, 2) + '）' : ''));
            rP.set(N <= 10 ? pc(Math.pow(2, -N), 2) : sciTxt(Math.pow(2, -N)));
            rW.set(big(Math.pow(2, N)) + ' 张');
            F.setCaption('每张快照里，每个分子独立地落在盒中某处（固定种子）。$N$ 每加 1，等待翻一倍。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用：METHINKS IT IS LIKE A WEASEL ================= */
      {
        id: 'weasel', kind: 'world', tag: '生物学', title: 'METHINKS IT IS LIKE A WEASEL',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const TG = 'METHINKS IT IS LIKE A WEASEL', AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ ';
          const NL = TG.length;
          U.paras(text, [
            '1986 年，道金斯在《盲眼钟表匠》里写了一个小程序。目标是《哈姆雷特》里的一句 METHINKS IT IS LIKE A WEASEL：' + NL + ' 个字符，每个从 26 个字母加空格里选。',
            '**一次性随机**：每次整句重新乱敲。一次敲对的概率是 $27^{-28}\\approx' + sciTexLog(-28 * Math.log10(27)) + '$；按这一卷的结论，它以概率 1 迟早会对，可平均要敲 $27^{28}\\approx' + sciTexLog(28 * Math.log10(27)) + '$ 次。',
            '**累积选择**：从一句乱码出发，每一代复制若干份，每个字符以一个小概率随机改写，只留下最像目标的那一份，再复制。书里的一次运行在第 43 代就得到了目标。',
          ]);
          const runOnce = (seed, kids, mu) => {
            const r = PR.rng(seed);
            let s = Array.from({ length: NL }, () => AL[r.int(27)]);
            const sc = x => x.reduce((a, ch, i) => a + (ch === TG[i]), 0);
            let g = 0;
            while (sc(s) < NL && g < 3000) {
              g++;
              let best = null, bs = -1;
              for (let k = 0; k < kids; k++) { const c = s.map(ch => (r() < mu ? AL[r.int(27)] : ch)); const v = sc(c); if (v > bs) { bs = v; best = c; } }
              s = best;
            }
            return g;
          };
          let medCache = {};
          const median = (kids, mu) => { const key = kids + ':' + mu; if (medCache[key] == null) { const gs = []; for (let s = 1; s <= 41; s++) gs.push(runOnce(s * 31, kids, mu)); gs.sort((a, b) => a - b); medCache[key] = gs[20]; } return medCache[key]; };
          PR.guess(text, ctx, {
            id: 'v2.writer.weasel', label: '每一代复制 100 份、每个字符以 5% 的概率改写。大约要多少代才能得到整句？',
            min: 0, max: 300, step: 1, value: 150, fmt: v => U.fmt(v, 0) + ' 代', truth: () => median(100, 0.05),
            onLock: (v, restored) => {
              if (restored) return;
              const m = median(100, 0.05);
              ctx.more([W.callout(null, { kind: 'key', title: '真相', text: '41 次固定种子的运行，中位数是 **' + m + ' 代**（你猜的是 ' + U.fmt(v, 0) + '）。每代 100 份，总共只试了约 ' + big(m * 100) + ' 句，而一次性随机平均要 $10^{40}$ 句。' })]);
            },
          });
          U.paras(text, [
            '这不违背"迟早"：累积选择是另一个随机过程，每一代**保留**对的字母，下一代的分布依赖上一代的结果——换了一个过程，等待的量级就变了。',
            '道金斯自己也说过，生命不是这样的：真实的演化没有预先设定的目标。这个程序只说明一件事：累积与一次性，在量级上差了几十个数量级。',
          ]);
          let kids = 100, mu = 0.05, seed = 1986;
          let r, cur, gen, hist;
          const score = x => x.reduce((a, ch, i) => a + (ch === TG[i]), 0);
          function reset() { r = PR.rng(seed); cur = Array.from({ length: NL }, () => AL[r.int(27)]); gen = 0; hist = [[0, cur.join('')]]; }
          reset();
          function step(k) {
            for (let t = 0; t < k && score(cur) < NL; t++) {
              gen++;
              let best = null, bs = -1;
              for (let j = 0; j < kids; j++) { const c = cur.map(ch => (r() < mu ? AL[r.int(27)] : ch)); const v = score(c); if (v > bs) { bs = v; best = c; } }
              cur = best; hist.push([gen, cur.join('')]);
            }
          }
          const F = W.figure(fig, { title: '累积选择，一代一代', legend: [['blue', '目标'], ['accent', '已经对的字符'], ['gold', '每代最像的一份']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 250, axes: false, grid: false,
            draw(p) {
              const c = C(), rows = 9, lh = p.H / (rows + 1.6);
              const fs = Math.min(lh * 0.72, p.W / 40);
              const x0 = p.W * 0.03, cw = fs * 0.62, xs = x0 + fs * 3.4;
              p.px(cx => {
                cx.textBaseline = 'middle'; cx.font = '500 ' + fs.toFixed(1) + 'px ' + MONO;
                cx.fillStyle = c.blue; cx.textAlign = 'left';
                cx.fillText('目标', x0, lh * 0.7);
                for (let i = 0; i < NL; i++) cx.fillText(TG[i], xs + i * cw, lh * 0.7);
                const show = hist.slice(-rows);
                show.forEach(([g, s], k) => {
                  const y = lh * (1.9 + k);
                  cx.fillStyle = c.muted; cx.textAlign = 'right'; cx.fillText(String(g), xs - fs * 0.8, y); cx.textAlign = 'left';
                  for (let i = 0; i < NL; i++) { const ok = s[i] === TG[i]; cx.fillStyle = ok ? c.accent : Theme.a(c.gold, 0.75); cx.fillText(s[i] === ' ' ? '·' : s[i], xs + i * cw, y); }
                });
              });
            },
          });
          F.controls.append(
            W.slider({ label: '每代复制', min: 10, max: 300, step: 10, value: kids, fmt: v => U.fmt(v, 0) + ' 份', color: 'gold', onInput: v => { kids = Math.round(v); reset(); upd(); } }),
            W.slider({ label: '变异率', min: 0.01, max: 0.2, step: 0.01, value: mu, fmt: v => PR.pct(v, 0), color: 'violet', onInput: v => { mu = v; reset(); upd(); } }));
          PR.simPanel(F.controls, { steps: [1, 10, 100], verb: '演化', onStep: k => { step(k); upd(); }, onReset: () => { seed = PR.seed(); reset(); upd(); } });
          const ro = W.readouts(fig);
          const rG = W.readout('代数', { parent: ro, color: 'gold' });
          const rS = W.readout('已经对的字符', { parent: ro, color: 'accent' });
          const rM = W.readout('中位数（41 次运行）', { parent: ro, color: 'blue' });
          function upd() {
            rG.set(String(gen)); rS.set(score(cur) + ' / ' + NL);
            rM.set(median(kids, mu) >= 3000 ? '> 3000 代' : median(kids, mu) + ' 代');
            F.setCaption(score(cur) === NL ? '第 ' + gen + ' 代得到整句。总共试了约 ' + big(gen * kids) + ' 句。' : '朱色是已经对的字符。复制份数太少、变异率太高时，对的字母也会被改掉，进展会倒退。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用：暴力破解 ================= */
      {
        id: 'bruteforce', kind: 'world', tag: '信息安全', title: '暴力破解：理论上迟早',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const RATE = 2.885e11;
          U.paras(text, [
            '卷一第二章算过：一块 RTX 4090 显卡每秒能试约 2885 亿个 NTLM 密码哈希，8 位随机密码几个小时就试完了。',
            '现代加密用的密钥长得多：128 位的密钥有 $2^{128}\\approx' + sciTexLog(128 * Math.log10(2)) + '$ 种。随机地猜，每次猜中的概率是 $2^{-128}$，不是 0。',
            '按这一卷的结论：一直随机地猜下去，$(1-2^{-128})^n\\to0$，以概率 1 迟早会猜中；按顺序枚举，至多 $2^{128}$ 次一定试完。理论上"迟早"。',
            '右边按同样的速度（示意：真实的密钥检验比 NTLM 慢得多），让很多块显卡一起猜。密钥每多 1 位，等待翻一倍：这就是上一幕的 $\\varepsilon^{-L}$，位数在指数上。',
          ]);
          let bits = 128, ld = 9;
          const lgYears = b => b * Math.log10(2) - Math.log10(RATE) - ld - Math.log10(365.25 * 86400);
          const F = W.figure(fig, { title: '随机地猜，平均要几年（对数刻度）', legend: [['blue', '平均年数'], ['gold', '宇宙年龄']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 264, ymin: -20, ymax: 70, height: 250, xstep: 32, ystep: 20, xlabel: '密钥位数', ylabel: '',
            xfmt: x => String(x), yfmt: y => (y === 0 ? '1 年' : '10' + sup(y)),
            draw(p) {
              const c = C();
              p.fn(b => lgYears(b), { color: c.blue, width: 2.2 });
              p.hline(Math.log10(AGE_Y), { color: c.gold, dash: [6, 5], width: 1.6 });
              p.dot(bits, lgYears(bits), { r: 6, color: c.accent });
            },
          });
          F.controls.append(
            W.slider({ label: '密钥位数', min: 8, max: 256, step: 8, value: bits, color: 'accent', onInput: v => { bits = Math.round(v); upd(); } }),
            W.slider({ label: '显卡数量（示意）', min: 0, max: 12, step: 1, value: ld, fmt: v => (v < 4 ? big(Math.pow(10, v)) : '10' + sup(Math.round(v))) + ' 块', color: 'gold', onInput: v => { ld = Math.round(v); upd(); } }));
          const ro = W.readouts(fig);
          const rK = W.readout('密钥空间', { parent: ro });
          const rT = W.readout('平均要', { parent: ro, color: 'blue' });
          const rY = W.readout('一年之内猜中', { parent: ro, color: 'accent' });
          function upd() {
            const ly = lgYears(bits);
            rK.set('2' + sup(bits) + ' ≈ ' + sciLog(bits * Math.log10(2)));
            rT.set(ly < -4 ? sciLog(ly + Math.log10(365.25 * 86400)) + ' 秒' : sciLog(ly) + ' 年');
            const n = RATE * Math.pow(10, ld) * 365.25 * 86400;
            const lq = -bits * Math.log10(2);
            const py = lq + Math.log10(n) > -6 ? -Math.expm1(n * Math.log1p(-Math.pow(2, -bits))) : null;
            rY.set(py == null ? '≈ ' + sciLog(lq + Math.log10(n)) : pc(py, 2));
            F.setCaption(ly > Math.log10(AGE_Y) ? '平均要宇宙年龄的 ' + (ly - Math.log10(AGE_Y) < 3 ? U.fmt(Math.pow(10, ly - Math.log10(AGE_Y)), 1) + ' 倍' : '$10^{' + Math.round(ly - Math.log10(AGE_Y)) + '}$ 倍') + '。理论上迟早，实际上永远。' : '这个长度在宇宙年龄之内就能猜中：位数太短了。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 试炼 ================= */
      {
        id: 'trial', kind: 'boss', title: '终章试炼', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '终章试炼：十道题，把这一卷从头走一遍——可数与不可数、σ-代数、测度、连续性、博雷尔—坎泰利、随机变量、零概率，最后回到那个不停写字的模型。',
            '**规则**：你有 **三颗心**，答错一题失去一颗；心耗尽，试炼失败，可以重来。答完第五题有一次**补给**。最终剩下几颗心，就得几颗星。',
            '数值题可以写分数、小数或表达式（如 1/8、0.37、e^(-1)）。',
          ]);
          const log = el('div');
          text.appendChild(log);
          const QS = [
            { q: '词表有限。所有**有限长**的输出（任意长度，但每条都有限）组成的集合是？', o: ['可数无穷', '不可数', '有限集', '取决于词表大小'], a: 0, e: '按长度 1、2、3……依次排成一列，每个长度只有有限多条：能排成一列，就是可数（第一章）。' },
            { q: '所有**无穷长**的输出组成的集合是？', o: ['不可数', '可数无穷', '有限集', '和正整数一样多'], a: 0, e: '康托尔对角线：任何一张清单都漏掉一条（第一章）。它和 [0, 1] 里的实数一样多。' },
            { q: '为什么"三体出现在某处"能问概率？', o: ['它是可数多个柱集的并，σ-代数对可数并封闭', '它只约束前两个字', '所有子集都能问概率', '它的概率是 1，所以自动是事件'], a: 0, e: '"从第 $k$ 个字开始写出三体"是柱集；对 $k=1,2,\\dots$ 取并（第二章）。' },
            { q: '抛一枚均匀硬币无穷多次。"前三次是 正、反、正"这个柱集的概率是？', num: 1 / 8, rel: 0.001, e: '一路条件概率相乘：$\\tfrac12\\cdot\\tfrac12\\cdot\\tfrac12=\\tfrac18$；无穷序列上的测度由这些柱集的概率唯一确定（第三章）。' },
            { q: '事件递增 $A_1\\subseteq A_2\\subseteq\\cdots$，且 $P(A_n)=1-0.9^n$。$P\\big(\\bigcup_n A_n\\big)=$？', num: 1, rel: 0.001, e: '连续性：$P(\\bigcup A_n)=\\lim P(A_n)=1$（第四章）。' },
            { q: '第 $n$ 天出事的概率是 $1/n^2$。"出事无穷多次"的概率是？', o: ['$0$', '$1$', '$\\pi^2/6$', '取决于是否独立'], a: 0, e: '$\\sum1/n^2<\\infty$，第一引理不需要独立：概率为 0（第五章）。' },
            { q: '无论过去如何，每一段写出目标的条件概率都至少是 $0.001$。前 1000 段都没写出的概率**至多**是？', num: Math.pow(0.999, 1000), rel: 0.02, e: '乘法公式连乘：$\\le0.999^{1000}\\approx' + U.fmt(Math.pow(0.999, 1000), 3) + '\\approx e^{-1}$（第五章、本章）。' },
            { q: 'top-k 截断把目标里的某个字截掉了。"第一次写出目标的时刻" $T$ 的分布函数 $F(n)=P(T\\le n)$，当 $n\\to\\infty$ 时趋于？', o: ['$0$', '$1$', '$1/2$', '不存在'], a: 0, e: '每个 $n$ 都有 $P(T\\le n)=0$：$T=\\infty$ 的概率是 1（第六章）。' },
            { q: '在 [0, 1] 里均匀随机取一个数，取到有理数的概率是？', o: ['0，可有理数仍在样本空间里', '0，因为有理数不可能被取到', '一个极小的正数', '1/2'], a: 0, e: '可数集测度为 0；概率 0 不等于不可能（第七章）。' },
            { q: '玩具模型 $V=59$、$B=2$、$T=1$。下界 $\\varepsilon=e^{-2B/T}/V$ 约是多少？', num: BND, rel: 0.03, e: '$\\varepsilon=e^{-4}/59\\approx' + sciTex(BND, 2) + '$（本章）。它是正数：所以"以概率 1，而且无穷多次"。' },
          ];
          const MAXH = 3;
          let qi = 0, hearts = MAXH, hints = 0, boonTaken = false, over = false, rightN = 0, told = false;
          const F = W.figure(fig, { title: '最后一块拼图之前' });
          const hEl = W.hearts(MAXH, hearts);
          const prog = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          F.extra.append(prog);
          const hintInfo = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          const head = el('div', { class: 'w8-trial-head' }, hEl, hintInfo);
          const areaEl = el('div', { class: 'w8-trial-body' });
          F.body.append(head, areaEl);
          function status() {
            hEl.set(hearts);
            prog.textContent = over ? '' : '第 ' + Math.min(qi + 1, QS.length) + ' / ' + QS.length + ' 题';
            hintInfo.innerHTML = hints ? U.icon('hint') + ' 排除提示 ×' + hints : '';
          }
          function after(ok) {
            if (ok) rightN++;
            else { hearts--; status(); if (hearts <= 0) { U.timeout(fail, 650); return; } }
            const last = qi >= QS.length - 1;
            const nb = W.btn(last ? '放上最后一块拼图' : '下一题', () => {
              if (last) return win();
              if (qi === 4 && !boonTaken) return boon();
              qi++; load();
            }, { kind: 'primary', small: true, icon: 'right' });
            nb.style.marginTop = '14px';
            areaEl.appendChild(nb);
          }
          function load() {
            status();
            areaEl.innerHTML = '';
            const Q = QS[qi];
            areaEl.appendChild(el('div', { class: 'quiz-q', html: U.md(Q.q) }));
            if (Q.num != null) {
              let done = false;
              const fb = el('div');
              const ni = W.numInput(areaEl, {
                label: '答案', answer: Q.num, rel: Q.rel != null ? Q.rel : 0.01,
                onResult: ok => {
                  if (done) return;
                  done = true;
                  ni.input.disabled = true;
                  const b = ni.querySelector('button'); if (b) b.disabled = true;
                  fb.className = 'quiz-fb ' + (ok ? 'ok' : 'no');
                  fb.innerHTML = '<b>' + (ok ? '正确' : '不对') + '</b>' + U.md(Q.e);
                  after(ok);
                },
              });
              areaEl.insertBefore(fb, null);
              return;
            }
            const order = U.shuffle(Q.o.map((_, i) => i));
            const ans = order.indexOf(Q.a);
            let hintBtn = null;
            const qz = W.quiz(areaEl, {
              options: order.map(i => Q.o[i]), answer: ans, explain: Q.e,
              onResult: ok => { if (hintBtn) { hintBtn.remove(); hintBtn = null; } after(ok); },
            });
            if (hints > 0) {
              hintBtn = W.btn('使用排除提示', () => {
                if (hints <= 0) return;
                hints--;
                const btns = U.$$('.quiz-opt', qz);
                U.shuffle(btns.map((b, i) => i).filter(i => i !== ans)).slice(0, 2).forEach(i => { btns[i].disabled = true; btns[i].classList.add('dim'); });
                hintBtn.remove(); hintBtn = null;
                status();
              }, { small: true, kind: 'quiet', icon: 'hint' });
              hintBtn.style.marginTop = '10px';
              areaEl.appendChild(hintBtn);
            }
          }
          function boon() {
            boonTaken = true;
            areaEl.innerHTML = '';
            areaEl.appendChild(el('div', { class: 'quiz-q', text: '补给站' }));
            areaEl.appendChild(el('p', { class: 'muted', style: { margin: '0' }, text: '中场休息：两样奖励，只能挑一样。' }));
            const row = el('div', { class: 'w8-boon-row' });
            const heal = el('button', { class: 'w8-boon', type: 'button', html: '<b>' + U.icon('heart') + ' 补给</b>恢复一颗心' + (hearts >= MAXH ? '（你的心是满的）' : '。') });
            const lens = el('button', { class: 'w8-boon', type: 'button', html: '<b>' + U.icon('hint') + ' 一面透镜</b>获得一次"排除提示"：在之后任意一道选择题中去掉两个错误选项。' });
            if (hearts >= MAXH) heal.disabled = true;
            heal.addEventListener('click', () => { hearts = Math.min(MAXH, hearts + 1); qi++; load(); });
            lens.addEventListener('click', () => { hints++; qi++; load(); });
            row.append(heal, lens);
            areaEl.appendChild(row);
            status();
          }
          function fail() {
            over = true; status();
            areaEl.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '这一次没能放上拼图' }), W.hearts(MAXH, 0)),
              el('p', { html: '你走到了第 <b>' + (qi + 1) + '</b> 题。翻回前面的章节看看，再来。' }));
            r.appendChild(W.btn('重新挑战', start, { kind: 'primary', small: true, icon: 'refresh' }));
            areaEl.appendChild(r);
          }
          function win() {
            over = true; status();
            const stars = hearts;
            ctx.stars(stars);
            ctx.complete();
            areaEl.innerHTML = '';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '最后一块拼图，就位' }), W.starsRow(stars)),
              el('p', { html: '十道题答对 <b>' + rightN + '</b> 道，剩下 <b>' + hearts + '</b> 颗心。' + (rightN === QS.length ? '十道全对——这一卷你读透了。' : '翻到下一页，把整卷的账算一遍。') }));
            r.appendChild(W.btn('再挑战一次', start, { small: true, kind: 'quiet', icon: 'refresh' }));
            areaEl.appendChild(r);
            if (!told) {
              told = true;
              const msg = W.callout(null, { kind: 'good', title: '试炼完成', text: '翻到下一页：一条纸带，从无穷长的输出一路算到"a.s."。' });
              if (!ctx.more([msg])) log.appendChild(msg);
            }
          }
          function start() { qi = 0; hearts = MAXH; hints = 0; boonTaken = false; over = false; rightN = 0; load(); }
          start();
        },
      },

      /* ================= 11 尾声：a.s.（纸带） ================= */
      {
        id: 'epilogue', kind: 'story', title: 'a.s.',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到序章那个不停写字的模型。七块拼图已经到齐，最后一块是一张纸带：从无穷长的输出出发，一行一行算到答案。',
            '纸带上的数都是由玩具模型实时算出来的（示意：$V=59$、$B=2$、$T=1$，目标"三体"，$L=2$）。',
            '按"**下一行**"，一行一行往下算；算完，盖印。',
          ]);
          const after = el('div');
          text.appendChild(after);
          const d = BND * BND, n9 = 1e9;
          const lgSurv = n9 * Math.log1p(-d) / Math.LN10;
          const LINES = [
            { cls: 'w8-s', k: '\\Omega', t: '样本空间：所有无穷长的输出（59 进制的"实数"）', s: '不可数' },
            { cls: 'w8-b', k: '\\mathcal F', t: '"三体"出现在某处 = ⋃ₖ {从第 k 个字起是"三体"}', s: '可数并 ∈ σ-代数' },
            { cls: 'w8-p', k: '\\varepsilon^L', t: '每段的条件下界：ε = e⁻⁴/59 ≈ ' + sciTxt(BND, 2) + '，L = 2', s: sciTxt(d, 2) },
            { cls: 'w8-e', k: '\\lim', t: '前 n 段都没写出 ≤ (1 − ε²)ⁿ；n = 10⁹ 时 ≈ ' + sciLog(lgSurv, 1) + ' → 0', s: '概率 1' },
            { cls: 'w8-a', k: '\\text{i.o.}', t: '条件下界版博雷尔—坎泰利：每段都有 ≥ ε² 的机会，不需要独立', s: '无穷多次' },
            { cls: 'w8-b', k: 'P_k', t: 'top-5：P(体 | 三) = 0 → 可数个零概率事件的并', s: '概率 0' },
            { cls: 'w8-e', k: 'E', t: '量级：至多 L·ε⁻ᴸ ≈ ' + sciTxt(2 / d) + ' 字；猴子 27¹⁸ + 27⁵ 次击键', s: sciLog(MONKEY_LG) },
          ];
          let si = 0, stampK = 0, told = false;
          const F = W.figure(fig, { title: '一张纸带，一枚印', legend: [['accent', '目标出现'], ['blue', '测度'], ['violet', '极限与量级']] });
          const disp = el('div', { class: 'calc-disp' }, el('span', { class: 'cd-expr' }), el('span', { class: 'cd-val' }));
          const tape = el('div', { class: 'tape w8-tape' });
          F.body.append(disp, tape);
          const sp = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 150, axes: false, grid: false,
            draw(p) {
              const c = C(), s = Math.min(p.H * 0.72, 112), cx = Math.max(s * 0.6 + 12, p.W * 0.3);
              drawSeal(p, cx, p.H * 0.5, s, stampK);
              if (stampK >= 1) {
                const x = cx + s * 0.62 + 14;
                p.labelPx('温度采样：以概率 1，无穷多次', x, p.H * 0.5 - 22, { size: 11.5, color: c.ink2, mono: true });
                p.labelPx('截断采样：概率 0', x, p.H * 0.5, { size: 11.5, color: c.ink2, mono: true });
                p.labelPx('等待：至多 ' + sciTxt(2 / d) + ' 字', x, p.H * 0.5 + 22, { size: 11.5, color: c.muted, mono: true });
              }
            },
          });
          const keys = questKeys(false);
          F.body.append(keys);
          const next = W.btn('下一行', () => step(true), { kind: 'accent', small: true, icon: 'step' });
          const all = W.btn('一口气算完', () => { while (si < LINES.length) step(false); }, { kind: 'quiet', small: true });
          const again = W.btn('重来', () => reset(), { kind: 'quiet', small: true, icon: 'refresh' });
          F.controls.append(next, all, again);
          const lastKey = () => keys.querySelector('.w8-wide');
          function refresh(anim) {
            tape.innerHTML = '';
            tape.appendChild(el('div', { class: 'tp-line tp-x', html: '<span>终极问题：模型迟早会写出"三体"吗？</span><span>T = 1</span>' }));
            LINES.slice(0, si).forEach((L1, i) => tape.appendChild(el('div', { class: 'tp-line ' + L1.cls + (anim && i === si - 1 ? ' fresh' : '') },
              el('span', { class: 'tp-k', html: U.tex(L1.k) }), el('span', { class: 'tp-t', text: L1.t, title: L1.t }), el('span', { class: 'tp-s', text: L1.s }))));
            tape.scrollTop = tape.scrollHeight;
            const [ex, val] = disp.children;
            if (!si) { ex.textContent = '还没开始'; val.textContent = '—'; }
            else { ex.textContent = '第 ' + si + ' / ' + LINES.length + ' 行'; val.textContent = LINES[si - 1].s; }
            next.disabled = all.disabled = si >= LINES.length;
          }
          function step(anim) {
            if (si >= LINES.length) return;
            si++;
            refresh(anim);
            if (si >= LINES.length) finish(anim);
          }
          function reset() {
            si = 0; stampK = 0; sp.request();
            const k = lastKey(); if (k) k.className = 'ck off w8-wide';
            refresh(false);
          }
          function finish(anim) {
            if (anim) U.tween(700, k => { stampK = k; sp.request(); }, null, t => t);
            else { stampK = 1; sp.request(); }
            const k = lastKey(); if (k) k.className = 'ck lit w8-wide' + (anim ? ' w8-fresh' : '');
            const [ex, val] = disp.children;
            ex.textContent = '答案'; val.textContent = 'a.s.';
            if (told) return;
            told = true;
            revealAll(ctx);
            const tmp = el('div');
            tmp.appendChild(W.callout(null, {
              kind: 'good', title: '终极问题 · 已解答',
              text: '温度 $T>0$、词表有限、logit 有界时：模型**以概率 1** 会写出任何一段给定的文字（你的身份证号、一整部《三体》），**而且无穷多次**。这不是"一定"：总有概率为 0 的输出写不出来。换成 top-k、top-p 截断或贪心解码，某些字的概率恰好是 0，答案变成"概率 0"。而"迟早"的量级是 $\\varepsilon^{-L}$：远远超出宇宙的年龄。',
            }));
            U.paras(tmp, [
              '"a.s."是 almost surely（几乎必然）的缩写：概率为 1。它比"一定"弱一点点，可这一点点，正是这一卷从可数、σ-代数、测度一路走来要说清的东西。',
            ]);
            tmp.appendChild(el('div', { class: 'btn-row' }, W.btn('收下最后一张卡', () => ctx.award('w8-as'), { kind: 'primary', small: true, icon: 'cards' })));
            L.h(tmp, '全卷手记');
            [
              '**无穷样本空间**：可数的能排成一列，不可数的不能（对角线）。无穷次抛硬币 = [0, 1] 里的一个点；每一条无穷输出的概率都是 0。',
              '**σ-代数**：能问的事件对补、可数并封闭；它刻画"知道了什么"。柱集只约束前几个字，"出现在某处"是柱集的可数并。',
              '**概率测度**：非负、全体为 1、可数可加（柯尔莫哥洛夫 1933）。均匀 = 长度与面积；"随机"必须指明哪个测度（伯特兰）。',
              '**连续性**：递增事件的概率趋于并的概率；"迟早" = 可数并，$P(\\text{迟早})=\\lim P(\\text{前 }n\\text{ 段之内})$。',
              '**博雷尔—坎泰利**：$\\sum P(A_n)<\\infty$ 只发生有限次；独立且 $\\sum=\\infty$ 发生无穷多次；不独立时，有条件下界也行。',
              '**随机变量**：可测函数；分布 = 像测度；分布函数单调、右连续、两端趋于 0 与 1。"第一次写出的时刻"是一个随机变量。',
              '**零概率**：可数集测度为 0；概率 0 ≠ 不可能，概率 1 ≠ 一定；"极小"≠"为零"。',
              '**a.s.**：温度采样下以概率 1、无穷多次；截断采样下概率 0；等待 $\\le L\\varepsilon^{-L}$。同一个问题，换一个测度，答案就变。',
            ].forEach(t => tmp.appendChild(el('ul', { class: 'note-1' }, el('li', { html: U.md(t) }))));
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
          }
          reset();
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：a.s.',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '让一个大语言模型永远写下去。这一卷的答案：温度大于 0 时，每个字的条件概率至少是 $\\varepsilon=e^{-2B/T}/V>0$，所以任何一段给定的文字都**以概率 1** 会写出来，**而且无穷多次**。',
              '可"以概率 1"不是"一定"，"迟早"也不是"很快"：真实规模下，一段 10 个词元的文字，等待的上界就远超宇宙年龄。换成截断采样，概率直接变成 0。',
              '八块拼图到齐，**∴ a.s.** 亮了。下面是这一卷你所有的猜测与真相。',
            ],
            extra(t, fig) {
              t.appendChild(el('div', { class: 'fig calc-mini' }, questKeys(true)));
              revealAll(ctx);                // 序章的两个猜测（defer）在画散点之前全部揭晓
              PR.guessPanel(fig, 'v2');
            },
            notes: [
              '**下界**：softmax 的每个概率 $\\ge e^{-2B/T}/V=\\varepsilon$；长 $L$ 的目标每段 $\\ge\\varepsilon^L$。玩具模型 $\\varepsilon\\approx' + sciTex(BND) + '$。',
              '**以概率 1**：乘法公式 $P(\\text{前 }n\\text{ 段都没写出})\\le(1-\\varepsilon^L)^n\\to0$；不需要独立。',
              '**无穷多次**：从第 $m$ 段起重复论证，可数个零概率事件之并仍为 0（条件下界版博雷尔—坎泰利）。',
              '**换一个测度**：top-$k$/top-$p$ 把某个字的概率设为恰好 0；"三体"在 top-5 下概率为 0。贪心解码只剩一条输出，可能永远循环。',
              '**要等多久**：期望 $\\le L\\varepsilon^{-L}$。玩具模型里"三体"约每 ' + big(Math.round(GAP)) + ' 字一次；猴子 $27^{18}+27^5\\approx' + sciTexLog(MONKEY_LG) + '$ 次击键。',
              '**现实的回声**：纳斯尔、卡利尼等 2023："永远重复 poem"让 ChatGPT 吐出训练数据；约 200 美元提取一万多条。概率不为 0，次数一多就几乎必然。',
              '**同一个结构**：博雷尔的气体（1913）、道金斯的黄鼠狼（1986）、暴力破解——"迟早"与"实际上永远"同时成立。',
            ],
            next: '卷三《分布》：2022 年世界杯决赛，阿根廷与法国踢成 3:3。足球比分能用概率算出来吗？进球数像什么分布？下一卷，我们把随机变量的分布一个一个认识清楚。',
          });
        },
      },
    ],
  });
})();
