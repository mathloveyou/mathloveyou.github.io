/* =========================================================
   《偶然》卷二 · 第二章 能问的事件（σ-代数）
   ---------------------------------------------------------
   幕表：
    1 stream        叙事            看到前十个字的人（玩具模型的字流；五个问题何时有答案；先猜 v2.sigma.when）
    2 questions     讲解            能回答的问题（0/1 模型的前三位；点选事件、取补；σ-代数的三条）   → 卡 w2-sigma
    3 partition     讲解            有限时：σ-代数 = 划分（3、4 个结果的全部划分；先猜 v2.sigma.count4）
    4 generated     讲解            从几个问题生成（骰子；64 个子集里一轮轮取补、取并）             → 卡 w2-generated
    ＋ 长镜头「问题长成 σ-代数」插在 generated 之后（js/v2/films/f2-sigma.js）
    6 cylinder      讲解            柱集（前缀 ↔ 区间；"出现在某处"是柱集的可数并）               → 卡 w2-cylinder
    7 twenty        应用 · 信息论    二十个问题（1 到 1000 里猜数；问过的问题切出的原子）
    8 poker         应用 · 博弈      德州扑克（你与对手的 σ-代数；先猜 v2.sigma.pair）
    9 checkup       应用 · 医学      体检单上只写"偏高"（同一条数轴的三种划分）
   10 market        应用 · 金融      今天知道昨天的价格（信息流；"偷看明天"的策略）              → 卡 w2-info
   11 context       应用 · 人工智能  上下文窗口（玩具模型的窗口只有 1 个字）
   12 rainback      案例 · 气象      降水概率，再看一次（两节：雨量站问不了"某处下雨" · 有理格点与开集）
   13 whycountable  悖论            为什么是"可数"并（两节：等待"11"的时间没有上限 · 有限太少、任意太多；先猜 v2.sigma.union）
   14 sigmaproof    证明            两个小定理（σ-代数的交；"出现在某处"属于柱集生成的 σ-代数）
   15 filtration    高观点          信息的增长（F₁ ⊆ F₂ ⊆ ⋯；悬而未决的柱集；P(E | Fₙ) 的路径）
   16 quiz          挑战（3 星）     六题
   17 milestone     收获            里程碑：能问，就能算
   色彩：信息 / σ-代数 / 柱集 绿；事件 A 朱；一条具体的输出与读者的猜测 金；Ω 与理论 蓝；累积的并 紫。
   本文件导出 window.V2SIGMA（几个小工具），供长镜头使用。
   规格见 ouran/VOLUME2.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const LM = PR2.toyLM;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P = md => el('p', { html: U.md(md) });
  /** 先猜；锁定后（或从存档恢复时）接上 mk(v) 给出的段落 */
  function guessThen(text, ctx, o, mk) {
    const G = PR.guess(text, ctx, Object.assign({}, o, { onLock: (v, r) => { if (!r) more(ctx, text, mk(v)); if (o.after) o.after(v, r); } }));
    if (G.locked) mk(G.value).forEach(e => text.appendChild(e));
    return G;
  }
  /** 多选的一排小按钮（样式借用 .seg） */
  function chips(items, sel, onChange) {
    const wrap = el('div', { class: 'seg' });
    items.forEach((it, k) => {
      const b = el('button', { type: 'button', html: U.md(it.label) });
      b.classList.toggle('on', sel.has(k));
      b.addEventListener('click', () => { if (sel.has(k)) sel.delete(k); else sel.add(k); b.classList.toggle('on', sel.has(k)); onChange(); });
      wrap.appendChild(b);
    });
    return wrap;
  }
  /** 集合族一轮轮取补、两两取并，直到封闭：返回每一轮的集合（位掩码数组） */
  function closureRounds(start, n) {
    const full = (1 << n) - 1;
    let S = new Set([0, full, ...start.map(m => m & full)]);
    const out = [[...S]];
    for (let it = 0; it < 40; it++) {
      const cur = [...S], nx = new Set(S);
      cur.forEach(a => { nx.add(full & ~a); cur.forEach(b => nx.add(a | b)); });
      if (nx.size === S.size) break;
      S = nx; out.push([...S]);
    }
    return out;
  }
  /** 斐波那契数 F₁ = F₂ = 1 */
  const FIB = [0, 1, 1]; for (let i = 3; i < 80; i++) FIB.push(FIB[i - 1] + FIB[i - 2]);
  /** 0/1 序列（每位等可能）里"11"第一次在第 n 位凑成的概率 */
  const p11 = n => (n < 2 ? 0 : FIB[n - 1] / Math.pow(2, n));
  /**
   * [0,1] 上"目标 t 从第 1..K 位之内开始出现"的并与"恰从第 K 位开始"的 A_K：返回区间列（分辨率 2^(K+L−1)）
   */
  const _runs = {};
  function targetRuns(t, K) {
    const key = t + ':' + K;
    if (_runs[key]) return _runs[key];
    const L = t.length, n = K + L - 1, N = 1 << n, tb = [...t].map(Number);
    const runsA = [], runsU = [];
    let cnt = 0, a0 = -1, u0 = -1;
    for (let s = 0; s <= N; s++) {
      let inU = false, inA = false;
      if (s < N) {
        for (let k = 0; k < K; k++) {
          let ok = true;
          for (let q = 0; q < L; q++) if (((s >> (n - 1 - k - q)) & 1) !== tb[q]) { ok = false; break; }
          if (ok) { inU = true; if (k === K - 1) inA = true; }
        }
      }
      if (inU) cnt++;
      if (inU && u0 < 0) u0 = s; if (!inU && u0 >= 0) { runsU.push([u0 / N, s / N]); u0 = -1; }
      if (inA && a0 < 0) a0 = s; if (!inA && a0 >= 0) { runsA.push([a0 / N, s / N]); a0 = -1; }
    }
    return (_runs[key] = { runsA, runsU, len: cnt / N, nA: Math.pow(2, K - 1) });
  }
  /** 在 Plot 上按像素列的覆盖比例画一串区间（区间比像素还窄时，用透明度表示疏密）；y0、y1 是世界坐标 */
  function coverRow(p, runs, y0, y1, col, alpha) {
    const L = Math.floor(p.X(0)), R = Math.ceil(p.X(1)), n = Math.max(1, R - L), cov = new Float32Array(n);
    runs.forEach(([a, b]) => {
      const x0 = p.X(a) - L, x1 = p.X(b) - L;
      for (let i = Math.max(0, Math.floor(x0)); i < Math.min(n, Math.ceil(x1)); i++) cov[i] += Math.min(i + 1, x1) - Math.max(i, x0);
    });
    const top = p.Y(y1), h = p.Y(y0) - top;
    p.px(g => { for (let i = 0; i < n; i++) if (cov[i] > 0.01) { g.fillStyle = Theme.a(col, alpha * Math.min(1, cov[i])); g.fillRect(L + i, top, 1, h); } });
  }
  /** 几种块的颜色 */
  const PAL = () => { const c = C(); return [c.green, c.gold, c.blue, c.violet, c.accent, '#7fd1c2', '#e3a2c4', '#a9b6c8']; };
  /** 一张固定的字流（种子 7：第一次写出"三体"在第 2041 个字） */
  let _stream = null;
  const stream = () => _stream || (_stream = LM.generate(PR.rng(7), 2100, { T: 1 }));
  window.V2SIGMA = { closureRounds, targetRuns, p11, FIB };

  Book.card({ id: 'w2-sigma', chapter: 'sigma', name: 'σ-代数', formula: '\\Omega\\in\\mathcal F;\\quad A\\in\\mathcal F\\Rightarrow\\bar A\\in\\mathcal F;\\quad A_1,A_2,\\dots\\in\\mathcal F\\Rightarrow\\textstyle\\bigcup_k A_k\\in\\mathcal F', desc: '"能回答的问题"组成的集合族：含 $\\Omega$，对"不是"（补）和"或者"（**可数**并）封闭。由此也对可数交、差封闭。概率只对 $\\mathcal F$ 里的事件来问。' });
  Book.card({ id: 'w2-generated', chapter: 'sigma', name: '生成的 σ-代数', formula: '\\sigma(\\mathcal A)=\\bigcap\\{\\mathcal F:\\ \\mathcal F\\supseteq\\mathcal A\\ \\text{是 σ-代数}\\}', desc: '包含 $\\mathcal A$ 的最小 σ-代数：从几个基本问题出发，取补、取可数并能得到的一切。任意多个 σ-代数的交仍是 σ-代数，所以它总存在。有限时，它对应 $\\mathcal A$ 切出的原子组成的划分。' });
  Book.card({ id: 'w2-cylinder', chapter: 'sigma', name: '柱集', formula: 'C(a_1\\cdots a_n)=\\{\\omega:\\ \\omega_1=a_1,\\dots,\\omega_n=a_n\\},\\qquad \\{\\text{出现在某处}\\}=\\bigcup_{k\\ge1}A_k', desc: '只约束前 $n$ 个字的事件；在 [0, 1] 上是一段区间。"目标从第 $k$ 个字开始"$A_k$ 是有限个柱集的并，"目标出现在某处"是可数并——所以它属于柱集生成的 σ-代数，可以问概率。' });
  Book.card({ id: 'w2-info', chapter: 'sigma', name: 'σ-代数 = 信息', formula: '\\mathcal F_1\\subseteq\\mathcal F_2\\subseteq\\cdots\\subseteq\\mathcal F=\\sigma\\Big(\\bigcup_n\\mathcal F_n\\Big)', desc: '$\\mathcal F_n$：看到前 $n$ 个字就能回答的问题。知道得越多，σ-代数越大（划分越细）。一个决定若只能依赖当时的信息，它就得属于当时的 $\\mathcal F_n$。' });

  /* =========================================================
     各幕
     ========================================================= */
  Book.chapter({
    id: "sigma",
    title: "能问的事件",
    subtitle: "σ-代数",
    blurb: "能问概率的事件组成一个集合族——它就是你掌握的信息。",
    question: "一个人只看到前十个字，另一个人看完了全文。**他们能回答的问题，有什么不同？**",
    outro: "σ-代数是\"能问的事件\"。下一章，我们给它们配上概率：长度、面积，与柯尔莫哥洛夫的三条公理。",
    scenes: [
      /* ================= 1 叙事：看到前十个字的人 ================= */
      {
        id: 'stream', kind: 'story', title: '看到前十个字的人',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const seq = stream(), first = LM.hits(seq, '三体')[0];
          const ch = i => LM.vocab[seq[i]];
          U.paras(text, [
            '一个语言模型正在写字：每一步从"下一个字"的分布里抽一个，写下来，再接着写。右边是本书的玩具模型（示意：59 个常用汉字，每一步只看上一个字）写出的开头。',
            '设想两个人。一个只看到了**前十个字**；另一个看完了**全文**——这个模型永远写下去，"全文"是无穷长的。',
            '他们能回答的问题不一样。拖动滑块，改变看到的字数，看看图下的五个问题，哪些已经有了答案。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.sigma.when', label: '"《三体》出现在某处吗？"——要看到多少个字，才**一定**能回答？',
            choices: [{ label: '前十个字', value: 10 }, { label: '前一百万个字', value: 1e6 }, { label: '看多少都不保证', value: 0 }], truth: 0,
          }, v => [
            W.callout(null, { kind: v === 0 ? 'good' : 'note', title: '揭晓', text: '看多少都不保证。如果它已经出现，看到的那一刻就能答"是"；如果还没出现，无论看到第几个字，后面都还可能出现——"否"永远说不出口。' }),
            P('可它仍然是一个清清楚楚的问题，我们还想问它的**概率**。这一章要说清楚：哪些问题能问概率。它们组成一个集合族，叫 **σ-代数**——它就是"你掌握的信息"。'),
          ]);

          let n = 10, full = false;
          const NSHOW = 120, COLS = 15;
          const Q = [
            { t: '第 3 个字是"的"吗？', f: () => (full || n >= 3 ? (ch(2) === '的' ? '是' : '否') : null) },
            { t: '前 10 个字里有"我"吗？', f: () => { const k = Math.min(full ? 10 : n, 10); for (let i = 0; i < k; i++) if (ch(i) === '我') return '是'; return full || n >= 10 ? '否' : null; } },
            { t: '第 100 个字是"的"吗？', f: () => (full || n >= 100 ? (ch(99) === '的' ? '是' : '否') : null) },
            { t: '"三体"出现在某处吗？', f: () => (full ? '是（第 ' + (first + 1) + ' 字）' : n >= first + 2 ? '是' : null) },
            { t: '"的"出现了无穷多次吗？', f: () => (full ? '看完全文才知道' : null) },
          ];
          const F = W.figure(fig, { title: '字流与五个问题（玩具模型，示意）', legend: [['ink', '看到的字'], ['green', '已有答案']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), pad = 10, rows = NSHOW / COLS;
              const cs = Math.min((p.W - 2 * pad) / COLS, 24), gx = (p.W - COLS * cs) / 2;
              const shown = full ? NSHOW : n;
              for (let i = 0; i < NSHOW; i++) {
                const x = gx + (i % COLS + 0.5) * cs, y = pad + (Math.floor(i / COLS) + 0.5) * cs;
                const seen = i < shown;
                p.labelPx(seen ? ch(i) : '·', x, y, { align: 'center', serif: true, size: Math.round(cs * 0.64), color: seen ? c.ink : Theme.a('muted', 0.7) });
              }
              if (shown > 0 && shown < NSHOW) {
                const i = shown - 1, x = gx + (i % COLS + 1) * cs, y = pad + Math.floor(i / COLS) * cs;
                p.px(g => { g.strokeStyle = c.green; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y + cs - 2); g.stroke(); });
              }
              const y0 = pad + rows * cs + 12, rh = Math.min(30, (p.H - y0 - 4) / Q.length);
              const pillW = Math.min(118, p.W * 0.3);
              Q.forEach((q, k) => {
                const a = q.f(), yy = y0 + k * rh + rh / 2;
                p.px(g => {
                  p._rr(pad, yy - 10, pillW, 20, 10);
                  g.fillStyle = a ? Theme.a('green', 0.28) : Theme.a('ink2', 0.08); g.fill();
                  g.strokeStyle = a ? c.green : Theme.a('ink2', 0.3); g.lineWidth = 1; g.stroke();
                });
                p.labelPx(a || '还不能回答', pad + pillW / 2, yy, { align: 'center', size: 11.5, color: a ? c.green : c.muted });
                p.labelPx(q.t, pad + pillW + 10, yy, { size: 12.5, color: c.ink });
              });
            },
          });
          const sl = W.slider({ label: '看到前 $n$ 个字', min: 0, max: NSHOW, step: 1, value: n, fmt: v => U.fmt(v, 0), onInput: v => { n = v; full = false; upd(); } });
          const bFull = W.btn('看完全文（想象）', () => { full = true; upd(); }, { small: true });
          F.controls.append(sl, bFull);
          const ro = W.readouts(fig);
          const rN = W.readout('看到的字数', { parent: ro, color: 'green' });
          const rK = W.readout('已有答案的问题', { parent: ro });
          function upd() {
            rN.set(full ? '∞' : String(n));
            rK.set(Q.filter(q => q.f()).length + ' / ' + Q.length);
            F.setCaption(full ? '看完全文的人什么都能回答——"三体"第一次出现在第 ' + (first + 1) + ' 个字。可没有人真能看完无穷长的全文。' : '前十个字之后的问题，只看前十个字的人回答不了；"三体出现在某处"在它出现之前，看多少都答不了。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：能回答的问题 ================= */
      {
        id: 'questions', kind: 'lesson', title: '能回答的问题',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '能问概率的，先得是一个"能回答的问题"。能回答的问题之间，有什么规矩？' });
          U.paras(text, [
            '把模型缩到最小：词表只有 0 和 1 两个词元，只看前三位。一共 $2^3=8$ 种输出，右图一列一个。',
            '只看到前 $k$ 位的人，分不清前 $k$ 位相同的输出——图下方的{b|绿色括号}把它们括成一组。点击各列，圈出一个事件 $A$（{a|朱色}）：只有当 $A$ 对每一组**要么整组圈进、要么整组不圈**，这个人才能回答"$A$ 发生了吗"。',
            '试几次会发现两条规矩：能回答 $A$，就能回答"**不是** $A$"（按"取补"看看）；能回答 $A$ 和 $B$，就能回答"$A$ **或** $B$"。再加上"发生了点什么"（$\\Omega$）总能回答，就是下面的定义。',
          ]);
          W.keybox(text, {
            title: 'σ-代数',
            tex: '\\begin{aligned}&\\cP{\\Omega}\\in\\cB{\\mathcal F}\\\\ &\\cA{A}\\in\\cB{\\mathcal F}\\ \\Rightarrow\\ \\bar{\\cA{A}}\\in\\cB{\\mathcal F}\\\\ &A_1,A_2,\\dots\\in\\cB{\\mathcal F}\\ \\Rightarrow\\ \\textstyle\\bigcup_{k}A_k\\in\\cB{\\mathcal F}\\end{aligned}',
            note: '满足这三条的集合族 $\\mathcal F$ 叫 **σ-代数**，它里面的集合叫**事件**。σ（sigma）提醒我们：第三条要的是**可数**并。',
          });
          U.paras(text, [
            '为什么要可数并，不只是两个两个地并？$A_k$ = "第 $k$ 个字是\'的\'"，每一个都能被看得足够多的人回答；"某个位置是\'的\'"是它们全体的并 $A_1\\cup A_2\\cup\\cdots$。为什么偏偏是"可数"，本章后面的悖论幕专门讲。',
            '由三条能推出更多：$\\varnothing=\\bar\\Omega$；可数交 $\\bigcap_k A_k=\\overline{\\bigcup_k\\bar A_k}$（德摩根律）；差 $A\\setminus B=A\\cap\\bar B$。"且""或""非"怎样组合，都跑不出去。',
            '**前世**：1933 年，柯尔莫哥洛夫在《概率论基本概念》里把概率论建在公理上：事件组成一个对补和可数并封闭的集合族（当时常叫"博雷尔域"），概率定义在它上面。这一章讲的就是这个集合族。',
          ]);

          let k = 2, A = 0, awarded = false;
          const blockOf = (i, kk) => i >> (3 - kk);
          const answerable = (m, kk) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (blockOf(i, kk) === blockOf(j, kk) && ((m >> i) & 1) !== ((m >> j) & 1)) return false; return true; };
          const F = W.figure(fig, { title: '8 种输出，只看前 $k$ 位', legend: [['gold', '一条输出'], ['green', '分不清的一组'], ['accent', '事件 $A$']] });
          const p = new Plot(F.body, {
            xmin: -1.0, xmax: 8.15, ymin: 0.25, ymax: 4.55, height: 280, grid: false, axes: false, cursor: 'pointer',
            draw(p) {
              const c = C();
              for (let b = 0; b < 3; b++) p.label('第 ' + (b + 1) + ' 位', -0.12, 3.9 - b * 0.75, { align: 'right', size: 11, color: b < k ? c.ink2 : c.muted });
              for (let i = 0; i < 8; i++) {
                if ((A >> i) & 1) p.rect(i + 0.08, 1.95, 0.84, 2.4, { fill: Theme.a('accent', 0.3), color: c.accent, width: 1.8, glow: false });
                for (let b = 0; b < 3; b++) {
                  const bit = (i >> (2 - b)) & 1, y = 3.6 - b * 0.75, vis = b < k;
                  p.rect(i + 0.2, y, 0.6, 0.6, { fill: bit ? Theme.a('gold', vis ? 0.85 : 0.22) : Theme.a('ink2', vis ? 0.12 : 0.04), color: Theme.a('ink2', vis ? 0.5 : 0.18), width: 1, glow: false });
                  p.label(String(bit), i + 0.5, y + 0.3, { align: 'center', size: 13, mono: true, color: bit && vis ? '#1b1d22' : c.ink2, alpha: vis ? 1 : 0.3 });
                }
              }
              const nb = 1 << k, w = 8 / nb;
              for (let b = 0; b < nb; b++) {
                const x0 = b * w + 0.12, x1 = (b + 1) * w - 0.12;
                let inA = 0; for (let i = 0; i < 8; i++) if (blockOf(i, k) === b && ((A >> i) & 1)) inA++;
                const mixed = inA > 0 && inA < 8 / nb;
                const col = mixed ? c.accent : c.green;
                p.seg(x0, 1.45, x1, 1.45, { color: col, width: 2.2, glow: false });
                p.seg(x0, 1.45, x0, 1.7, { color: col, width: 2.2, glow: false });
                p.seg(x1, 1.45, x1, 1.7, { color: col, width: 2.2, glow: false });
                const lab = k ? U.range(k).map(j => (b >> (k - 1 - j)) & 1).join('') + '…' : 'Ω：什么也没看到';
                p.label(mixed ? '分不开！' : lab, (x0 + x1) / 2, 1.0, { align: 'center', size: 11.5, mono: !mixed && k > 0, color: col });
              }
            },
          });
          p.pointer({ down(x, y) { const i = Math.floor(x); if (i >= 0 && i < 8 && y > 1.6) { A ^= 1 << i; upd(); } } });
          const seg = W.seg([0, 1, 2, 3].map(v => ({ label: '前 ' + v + ' 位', value: v })), { value: k, onChange: v => { k = v; upd(); } });
          F.controls.append(seg, W.btn('取补', () => { A = 255 & ~A; upd(); }, { small: true }), W.btn('清空', () => { A = 0; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rA = W.readout('$A$ 含几种输出', { parent: ro, color: 'accent' });
          const rOK = W.readout('能回答 $A$ 吗', { parent: ro, color: 'green' });
          const rF = W.readout('能回答的事件共有', { parent: ro });
          function upd() {
            let cnt = 0; for (let i = 0; i < 8; i++) if ((A >> i) & 1) cnt++;
            const ok = answerable(A, k);
            rA.set(String(cnt));
            rOK.set(ok ? '能' : '不能');
            rF.set(U.tex('2^{' + (1 << k) + '}=' + Math.pow(2, 1 << k)));
            F.setCaption(ok ? '每一组要么整组在 $A$ 里，要么整组不在：看前 ' + k + ' 位就知道 $A$ 发没发生。' : '有一组被 $A$ 劈开了（朱色括号）：组里的输出前 ' + k + ' 位相同，这个人分不清它们，也就答不出"$A$ 发生了吗"。');
            if (ok && cnt > 0 && cnt < 8 && !awarded) { awarded = true; ctx.award('w2-sigma'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：有限时，σ-代数 = 划分 ================= */
      {
        id: 'partition', kind: 'lesson', title: '有限时：σ-代数就是划分',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '结果只有有限个时，σ-代数可以一个不漏地列出来。它们长什么样？一共有几个？' });
          U.paras(text, [
            '下一个字只在"的、了、是"三个里选。一个人能回答哪些问题，取决于他分得清哪些结果：三个都分得清，能回答全部 $2^3=8$ 个问题；只分得清"是不是\'的\'"，能回答的是 $\\{\\varnothing,\\{\\text{的}\\},\\{\\text{了},\\text{是}\\},\\Omega\\}$ 这四个。',
            '反过来，给一个有限的 σ-代数，对每个结果，取所有含它的事件的交——这个最小的事件叫**原子**。原子两两不交、并起来是 $\\Omega$，组成一个**划分**；σ-代数里的每个事件，恰好是若干个原子的并。',
          ]);
          W.keybox(text, {
            title: '有限 Ω 上',
            tex: '\\cB{\\text{σ-代数}}\\ \\longleftrightarrow\\ \\cB{\\text{划分}},\\qquad |\\cB{\\mathcal F}|=2^{\\text{块数}}',
            note: '划分越细，能回答的问题越多。最粗的只有一块：什么也不知道，$\\mathcal F=\\{\\varnothing,\\Omega\\}$。最细的每个结果自成一块：什么都知道，$\\mathcal F$ 是全部子集。',
          });
          U.paras(text, [
            '右图把全部划分排成一张图：越往上越细，连线表示"把一块切成两块"。点一个划分，看它对应的 σ-代数。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.sigma.count4', label: '3 个结果上有 5 个 σ-代数。**4 个结果**（再加一个"我"）上有几个？',
            min: 1, max: 40, step: 1, value: 10, fmt: v => U.fmt(v, 0) + ' 个', truth: 15,
          }, v => [
            W.callout(null, { kind: 'note', title: '揭晓', text: '15 个（你猜的是 ' + U.fmt(v, 0) + ' 个）。右图切到"4 个结果"数一数：一块的 1 个，两块的 7 个，三块的 6 个，四块的 1 个。' }),
            P('这一串数 1, 2, 5, 15, 52, 203, … 叫**贝尔数**，长得飞快：10 个结果上就有 115 975 个 σ-代数。结果一旦有无穷多个，σ-代数就再也列不完了——只能用规则来描述它们。'),
          ]);

          const LAB = ['的', '了', '是', '我'];
          let n = 3, sel = 0, lay = null;
          function layout(nn) {
            const ps = PR2.partitions(nn), lv = {};
            ps.forEach((Pt, i) => { (lv[Pt.length] = lv[Pt.length] || []).push(i); });
            const pos = [];
            Object.keys(lv).forEach(kk => lv[kk].forEach((i, j) => { pos[i] = [(j + 0.5) / lv[kk].length, (+kk - 0.5) / nn]; }));
            const edges = [];
            ps.forEach((Pt, i) => ps.forEach((Q, j) => { if (Q.length === Pt.length - 1 && Pt.every(b => Q.some(q => (b & q) === b))) edges.push([i, j]); }));
            return { ps, pos, edges };
          }
          lay = layout(n);
          sel = lay.ps.findIndex(Pt => Pt.length === 2 && Pt.some(b => b === 1));
          let geo = null;
          const F = W.figure(fig, { title: '全部划分（越往上越细）', legend: [['green', '同色 = 同一块'], ['accent', '选中']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false, cursor: 'pointer',
            draw(p) {
              const c = C(), pal = PAL(), pad = 18;
              const maxW = Math.max(...[1, 2, 3, 4].map(kk => lay.ps.filter(Pt => Pt.length === kk).length));
              const ds = Math.min(26, (p.W - 2 * pad) / maxW / (n + 1.2)), big = ds >= 18;
              const XY = i => [pad + 22 + lay.pos[i][0] * (p.W - 2 * pad - 22), p.H - pad - 8 - lay.pos[i][1] * (p.H - 2 * pad - 16)];
              geo = { XY, ds };
              const bh = big ? 36 : 24;
              p.px(g => {
                g.strokeStyle = Theme.a('ink2', 0.28); g.lineWidth = 1;
                lay.edges.forEach(([i, j]) => { const a = XY(i), b = XY(j); g.beginPath(); g.moveTo(a[0], a[1] + bh / 2 - 3); g.lineTo(b[0], b[1] - bh / 2 + 3); g.stroke(); });
              });
              lay.ps.forEach((Pt, i) => {
                const [cx, cy] = XY(i), x0 = cx - (n - 1) * ds / 2;
                const isSel = i === sel;
                p.px(g => {
                  p._rr(x0 - ds * 0.7, cy - bh / 2, (n - 1) * ds + ds * 1.4, bh, 7);
                  g.fillStyle = Theme.a('panel', 0.92); g.fill();
                  g.strokeStyle = isSel ? c.accent : Theme.a('ink2', 0.25); g.lineWidth = isSel ? 2 : 1; g.stroke();
                  Pt.forEach((b, bi) => {
                    const mem = U.range(n).filter(e => b & (1 << e));
                    g.strokeStyle = pal[bi]; g.lineWidth = 1.6;
                    for (let q = 1; q < mem.length; q++) {
                      const xa = x0 + mem[q - 1] * ds, xb = x0 + mem[q] * ds;
                      const yc = cy + (big ? -6 : -2); g.beginPath(); g.moveTo(xa, yc); g.quadraticCurveTo((xa + xb) / 2, yc - 2 - 3 * (mem[q] - mem[q - 1]), xb, yc); g.stroke();
                    }
                    mem.forEach(e => { g.beginPath(); g.arc(x0 + e * ds, cy + (big ? -3 : 1), Math.min(6, ds * 0.28), 0, Math.PI * 2); g.fillStyle = pal[bi]; g.fill(); });
                  });
                });
                if (big) for (let e = 0; e < n; e++) p.labelPx(LAB[e], x0 + e * ds, cy + 10, { align: 'center', size: 10, serif: true, color: c.ink2 });
              });
              const kk = lay.ps[sel].length;
              for (let lv = 1; lv <= n; lv++) p.labelPx(lv + ' 块', 6, p.H - pad - 8 - (lv - 0.5) / n * (p.H - 2 * pad - 16), { size: 10.5, color: lv === kk ? c.accent : c.muted });
            },
          });
          p.pointer({
            down(x, y) {
              if (!geo) return;
              const px = p.X(x), py = p.Y(y);
              let best = -1, bd = 40;
              lay.ps.forEach((_, i) => { const [cx, cy] = geo.XY(i), d = Math.hypot(cx - px, cy - py); if (d < bd) { bd = d; best = i; } });
              if (best >= 0) { sel = best; upd(); }
            },
          });
          const seg = W.seg([{ label: '3 个结果', value: 3 }, { label: '4 个结果', value: 4 }], { value: n, onChange: v => { n = v; lay = layout(n); sel = lay.ps.findIndex(Pt => Pt.length === 2 && Pt.some(b => b === 1)); upd(); } });
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rB = W.readout('选中的划分', { parent: ro, color: 'green' });
          const rS = W.readout('它的 σ-代数有几个事件', { parent: ro });
          const rT = W.readout(n + ' 个结果上的 σ-代数', { parent: ro, color: 'blue' });
          function upd() {
            const labs = LAB.slice(0, n), Pt = lay.ps[sel];
            const sig = PR2.generate(Pt, n);
            rB.set(Pt.map(b => PR2.maskStr(b, labs)).join(' '));
            rS.set(U.tex('2^{' + Pt.length + '}=' + sig.length));
            rT.setLabel(n + ' 个结果上的 σ-代数'); rT.set(lay.ps.length + ' 个');
            const names = sig.map(m => (m === 0 ? '∅' : m === (1 << n) - 1 ? 'Ω' : PR2.maskStr(m, labs)));
            F.setCaption('它的 σ-代数：' + names.join('、') + '。每一个都是几块的并。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：从几个问题生成 ================= */
      {
        id: 'generated', kind: 'lesson', title: '从几个问题生成',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '你往往只知道几个"基本问题"的答案。由它们，还能推出哪些问题的答案？' });
          U.paras(text, [
            '掷一颗骰子。有人只告诉你两件事：点数**是不是偶数**、**是不是不超过 2**。你还能回答什么？"是奇数吗"——能，取补；"是偶数或不超过 2 吗"——能，取并；"是 2 吗"——也能：偶数且不超过 2。',
            '右图下方的 8×8 方格是 $\\{1,\\dots,6\\}$ 的全部 $2^6=64$ 个子集，一格一个，格里的数字是这个子集含的点数。亮起的格子是你目前能回答的问题。按"取一轮补与并"：把已有的每个问题取补、两两取并，看集合族一轮轮长大，直到再也长不出新的——它**封闭**了。',
          ]);
          W.keybox(text, {
            title: '生成的 σ-代数',
            tex: '\\sigma(\\cB{\\mathcal A})=\\text{包含 }\\cB{\\mathcal A}\\text{ 的最小 σ-代数}',
            note: '"最小"是说：它包含 $\\mathcal A$，又含于每一个包含 $\\mathcal A$ 的 σ-代数。这样的 σ-代数确实存在——本章的证明幕会说明，它就是所有这些 σ-代数的交。',
          });
          U.paras(text, [
            '"偶数"和"不超过 2"切出 4 个原子：{2}、{4, 6}、{1}、{3, 5}，于是生成 $2^4=16$ 个事件。换几个基本问题试试：原子越多，能回答的越多。',
            '有限的时候，反复取补、两两取并，几轮就停下来了。结果有无穷多个时，一轮一轮做下去不一定停得下来——所以定义里不说"怎么造"，只说"最小的那个"。',
          ]);

          const QS = [
            { label: '偶数', m: 0b101010 }, { label: '≤ 2', m: 0b000011 }, { label: '= 6', m: 0b100000 }, { label: '≥ 4', m: 0b111000 },
          ];
          const sel = new Set([0, 1]);
          let rounds = [], r = 0, hov = -1, awarded = false;
          function build() { rounds = closureRounds([...sel].map(k => QS[k].m), 6); r = 0; }
          build();
          const faces = m => U.range(6).filter(i => m & (1 << i)).map(i => i + 1).join('');
          const F = W.figure(fig, { title: '64 个子集里，能回答的问题', legend: [['green', '能回答'], ['gold', '这一轮新得到'], ['accent', '基本问题']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), pal = PAL();
              const fam = new Set(rounds[r]), prev = new Set(r ? rounds[r - 1] : []);
              const atoms = PR2.atoms(rounds[r], 6);
              const ds = Math.min(34, (p.W - 40) / 6 / 1.5), top = 10;
              const dx0 = (p.W - 6 * ds * 1.5) / 2 + ds * 0.75;
              for (let i = 0; i < 6; i++) {
                const ai = atoms.findIndex(a => a & (1 << i));
                const x = dx0 + i * ds * 1.5, y = top + ds / 2;
                p.px(g => { g.fillStyle = Theme.a(pal[ai % pal.length], 0.85); p._rr(x - ds * 0.62, y + ds * 0.58, ds * 1.24, 5, 2.5); g.fill(); });
                PR.die(p, p.ix(x), p.iy(y), i + 1, { size: ds });
              }
              const gy = top + ds + 22;
              const cs = Math.min((p.W - 24) / 8, (p.H - gy - 6) / 8), ox = (p.W - 8 * cs) / 2;
              const base = new Set([...sel].map(k => QS[k].m));
              p.px(g => {
                for (let m = 0; m < 64; m++) {
                  const x = ox + (m & 7) * cs, y = gy + (m >> 3) * cs;
                  const on = fam.has(m), fresh = on && r > 0 && !prev.has(m);
                  p._rr(x + 1.5, y + 1.5, cs - 3, cs - 3, 3);
                  g.fillStyle = fresh ? Theme.a('gold', 0.8) : on ? Theme.a('green', 0.6) : Theme.a('ink2', 0.07); g.fill();
                  if (base.has(m)) { g.strokeStyle = c.accent; g.lineWidth = 2; g.stroke(); }
                  else if (m === hov) { g.strokeStyle = c.ink; g.lineWidth = 1.5; g.stroke(); }
                }
              });
              if (cs >= 26) for (let m = 0; m < 64; m++) {
                const x = ox + (m & 7) * cs + cs / 2, y = gy + (m >> 3) * cs + cs / 2;
                p.labelPx(m === 0 ? '∅' : m === 63 ? 'Ω' : faces(m), x, y, { align: 'center', size: Math.min(10, cs * 0.3), mono: true, color: fam.has(m) ? '#14161b' : Theme.a('muted', 0.75) });
              }
              p._cellAt = (px, py) => { const i = Math.floor((px - ox) / cs), j = Math.floor((py - gy) / cs); return i >= 0 && i < 8 && j >= 0 && j < 8 ? j * 8 + i : -1; };
            },
          });
          p.pointer({ move(x, y) { const m = p._cellAt ? p._cellAt(p.X(x), p.Y(y)) : -1; if (m !== hov) { hov = m; cap(); p.request(); } }, down(x, y) { this.move(x, y); } });
          const ch = chips(QS, sel, () => { build(); upd(); });
          const bStep = W.btn('取一轮补与并', () => { if (r < rounds.length - 1) r++; upd(); }, { small: true, kind: 'primary' });
          const bBack = W.btn('回到开头', () => { r = 0; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(ch, bStep, bBack);
          const ro = W.readouts(fig);
          const rR = W.readout('第几轮', { parent: ro });
          const rN = W.readout('能回答的问题', { parent: ro, color: 'green' });
          const rA = W.readout('原子', { parent: ro, color: 'gold' });
          function cap() {
            const closed = r === rounds.length - 1;
            if (hov >= 0) F.setCaption('这一格：{' + (faces(hov).split('').join(', ') || '') + '}' + (hov === 0 ? '（∅）' : '') + '——' + (new Set(rounds[r]).has(hov) ? '目前能回答。' : '目前还回答不了。'));
            else F.setCaption(closed ? '封闭了：再取补、取并也得不到新的问题。一共 ' + rounds[r].length + ' 个 = $2^{' + PR2.atoms(rounds[r], 6).length + '}$。把鼠标移到格子上，看它是哪个子集。' : '还没封闭：按"取一轮补与并"。把鼠标移到格子上，看它是哪个子集。');
          }
          function upd() {
            const closed = r === rounds.length - 1;
            rR.set(r + (closed ? '（封闭）' : ''));
            rN.set(String(rounds[r].length));
            rA.set(String(PR2.atoms(rounds[r], 6).length));
            bStep.disabled = closed;
            if (closed && r > 0 && !awarded) { awarded = true; ctx.award('w2-generated'); }
            cap(); p.request();
          }
          upd();
        },
      },

      /* ================= 6 讲解：柱集 ================= */
      {
        id: 'cylinder', kind: 'lesson', title: '柱集',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '无穷长的输出有不可数条，一条一条地问行不通。能问的问题从哪里起步？从"只看前几个字"的问题起步。' });
          U.paras(text, [
            '第一章说过：一条无穷的 0/1 输出就是 [0, 1] 里的一个数，每一位把区间切成两半。"前四位是 0110"这个事件，在线段上就是一段区间 $[\\tfrac{6}{16},\\tfrac{7}{16}]$：它只约束前四位，后面随便。',
          ]);
          W.keybox(text, {
            title: '柱集',
            tex: '\\cB{C}(a_1a_2\\cdots a_n)=\\{\\cS{\\omega}:\\ \\omega_1=a_1,\\ \\dots,\\ \\omega_n=a_n\\}',
            note: '只约束前 $n$ 位、其余位置随便的事件叫**柱集**。用第一张图的按钮一位一位写下前缀：柱集一层层套小，长度每次减半。',
          });
          U.paras(text, [
            '只看前 $n$ 位的人能回答的事件，恰好是长 $n$ 的柱集的并（$2^n$ 段里选几段）。把所有 $n$ 的这些事件放在一起，再取它们**生成**的 σ-代数 $\\mathcal F$——谈论无穷输出时，"能问的事件"就是 $\\mathcal F$ 里的事件。',
            '**终极问题**来了。玩具模型的词表有 59 个字，每一步把区间切成 59 段。"三体"从第 $k$ 个字开始写出，是"前 $k-1$ 个字随便、第 $k$ 和 $k+1$ 个字是\'三\'\'体\'"：$59^{k-1}$ 个柱集，**有限个**的并。',
            '"《三体》出现在某处"是对所有 $k=1,2,3,\\dots$ 再取并：**可数个**柱集的并。所以它在 $\\mathcal F$ 里，可以问概率。$$\\cA{\\{\\text{目标出现在某处}\\}}=\\bigcup_{k=1}^{\\infty}\\cA{A_k},\\qquad \\cA{A_k}=\\bigcup_{a_1\\cdots a_{k-1}}\\cB{C}(a_1\\cdots a_{k-1}\\,t_1\\cdots t_L)$$',
            '第二张图用 0/1 的模型演示：目标是"11"或"101"，看 $A_1\\cup\\cdots\\cup A_K$ 怎样一点点铺满线段。至于铺满的"长度"怎么算、为什么趋向 1，那是概率测度的事——下一章和第四章再说。',
          ]);

          /* ---- 图一：前缀 → 区间 ---- */
          const NMAX = 10;
          let prefix = [0, 1, 1, 0];
          const TAIL = U.range(40).map((_, i, a) => 0); (function () { const r = PR.rng(55); for (let i = 0; i < TAIL.length; i++) TAIL[i] = r() < 0.5 ? 0 : 1; })();
          const F1 = W.figure(fig, { title: '前缀越长，柱集越短', legend: [['blue', '$\\Omega=[0,1]$'], ['green', '柱集'], ['gold', '一条输出']] });
          const p1 = new Plot(F1.body, {
            xmin: -0.2, xmax: 1.04, ymin: -5.9, ymax: 0.75, height: 250, grid: false, axes: false,
            draw(p) {
              const c = C(), n = prefix.length;
              const x = PR2.seqToReal(prefix.concat(TAIL), 2);
              for (let j = 0; j <= n; j++) {
                const y = -j;
                p.seg(0, y, 1, y, { color: Theme.a('ink2', 0.25), width: 1, glow: false });
                if (j > 0) { const N = Math.pow(2, j); if (N <= 64) for (let q = 1; q < N; q++) p.seg(q / N, y - 0.18, q / N, y + 0.18, { color: Theme.a('ink2', 0.22), width: 1, glow: false }); }
                const [a, b] = j === 0 ? [0, 1] : PR2.interval(prefix.slice(0, j), 2);
                const w = Math.max(b - a, (p.ix(3) - p.ix(0)));
                p.rect(a, y - 0.27, w, 0.54, { fill: Theme.a(j === 0 ? 'blue' : 'green', j === n ? 0.6 : 0.3), color: j === 0 ? c.blue : c.green, width: j === n ? 2 : 1, glow: false });
                p.label(j === 0 ? 'Ω' : prefix.slice(0, j).join(''), -0.02, y, { align: 'right', size: 11, mono: true, color: j === n ? c.green : c.muted });
              }
              p.seg(x, 0.4, x, -n - 0.4, { color: Theme.a('gold', 0.6), width: 1, dash: [3, 3], glow: false });
              p.dot(x, -n - 0.55, { r: 4.5, color: c.gold });
            },
          });
          const bits = el('div', { class: 'btn-row' });
          const b0 = W.btn('写 0', () => push(0), { small: true }), b1 = W.btn('写 1', () => push(1), { small: true }), bb = W.btn('退一位', () => { prefix.pop(); upd1(); }, { small: true, kind: 'quiet' });
          bits.append(b0, b1, bb);
          F1.controls.append(bits);
          function push(v) { if (prefix.length < NMAX) prefix.push(v); upd1(); }
          const ro1 = W.readouts(fig);
          const rP = W.readout('前缀', { parent: ro1, color: 'green' });
          const rI = W.readout('区间', { parent: ro1 });
          const rL = W.readout('长度', { parent: ro1, color: 'blue' });
          function upd1() {
            const n = prefix.length, N = Math.pow(2, n), k = n ? parseInt(prefix.join(''), 2) : 0;
            rP.set(n ? prefix.join('') : '（空）');
            rI.set(U.tex('\\left[\\tfrac{' + k + '}{' + N + '},\\tfrac{' + (k + 1) + '}{' + N + '}\\right]'));
            rL.set(U.tex('2^{-' + n + '}' + (n ? '=\\tfrac{1}{' + N + '}' : '=1')));
            b0.disabled = b1.disabled = n >= NMAX; bb.disabled = n === 0;
            p1.setView(-0.2, 1.04, -Math.max(n, 5) - 0.9, 0.75);
            F1.setCaption('{s|金点}是一条以 ' + (n ? prefix.join('') : '任意') + ' 开头的输出（后面随手抛的）。它在每一层的柱集里：前缀越长，知道得越多，区间越短。');
            p1.request();
          }
          upd1();

          /* ---- 图二：A_1 ∪ … ∪ A_K ---- */
          let tgt = '11', K = 3, awarded = false;
          const F2 = W.figure(fig, { title: '"迟早出现"：可数个柱集的并', legend: [['accent', '$A_K$：从第 $K$ 位开始'], ['violet', '$A_1\\cup\\cdots\\cup A_K$']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.02, xmax: 1.02, ymin: 0, ymax: 1, height: 170, grid: false, axes: false,
            draw(p) {
              const c = C(), R = targetRuns(tgt, K);
              p.label('$A_K$', 0, 0.9, { size: 12, color: c.accent });
              p.rect(0, 0.6, 1, 0.18, { fill: Theme.a('ink2', 0.06), color: Theme.a('ink2', 0.3), width: 1, glow: false });
              coverRow(p, R.runsA, 0.6, 0.78, 'accent', 0.85);
              p.label('前 ' + K + ' 个位置之内出现', 0, 0.42, { size: 12, color: c.violet });
              p.rect(0, 0.12, 1, 0.18, { fill: Theme.a('ink2', 0.06), color: Theme.a('ink2', 0.3), width: 1, glow: false });
              coverRow(p, R.runsU, 0.12, 0.3, 'violet', 0.9);
              p.label('0', 0, 0.04, { size: 10, num: true, color: c.muted, align: 'center' });
              p.label('1', 1, 0.04, { size: 10, num: true, color: c.muted, align: 'center' });
            },
          });
          const segT = W.seg([{ label: '目标 11', value: '11' }, { label: '目标 101', value: '101' }], { value: tgt, onChange: v => { tgt = v; upd2(); } });
          const slK = W.slider({ label: '$K$', min: 1, max: 10, step: 1, value: K, fmt: v => U.fmt(v, 0), onInput: v => { K = v; upd2(); } });
          F2.controls.append(segT, slK);
          const ro2 = W.readouts(fig);
          const rA = W.readout('$A_K$ 由几个柱集组成', { parent: ro2, color: 'accent' });
          const rU = W.readout('并的总长度', { parent: ro2, color: 'violet' });
          function upd2() {
            const R = targetRuns(tgt, K);
            rA.set(U.tex('2^{' + (K - 1) + '}=' + R.nA));
            rU.set(U.fmt(R.len, 4));
            F2.setCaption('$A_K$ 是"前 ' + (K - 1) + ' 位随便、接着写出 ' + tgt + '"：' + R.nA + ' 个柱集。所有 $A_k$ 的并就是"迟早出现"——$K$ 越大，紫色铺得越满，可任何有限的 $K$ 都铺不满。');
            if (K >= 3 && !awarded && (K !== 3 || tgt !== '11')) { awarded = true; ctx.award('w2-cylinder'); }
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 7 应用 · 信息论：二十个问题 ================= */
      {
        id: 'twenty', kind: 'world', tag: '信息论', title: '二十个问题',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一个流传很久的游戏：一个人心里想好一样东西，另一个人只许问"是 / 否"的问题，二十问之内猜出来。网页上那些"猜你心里想的人"的游戏，也是这个玩法。',
            '每个是 / 否问题把可能性分成两堆。问得好，每次切掉一半：$2^{10}=1024$，十问就能在 1 到 1000 里猜中；$2^{20}=1\\,048\\,576$，二十问分得清一百多万种。',
            '右图里电脑想好了 1 到 1000 中的一个数。拖动滑块选 $x$，问"大于 $x$ 吗"；或者让它"替我二分"。',
            '用这一章的话说：问过的问题生成一个 σ-代数，它的原子就是"到现在还分不开"的那几堆——图里交替的深浅绿色。秘密所在的那一块是亮绿。',
            '留意：问了 $k$ 个"大于 $x$ 吗"，原子只有 $k+1$ 块，远不到 $2^k$。但你不需要那么多块：每次只把**秘密所在的那一块**切成两半就够了。信息论里，一个是 / 否问题最多带来 1 比特的信息；从 1000 个里认出一个，需要 $\\log_2 1000\\approx9.97$ 比特。',
          ]);
          const N = 1000;
          let seed = 2020, secret, cuts, lo, hi, x = 500, asked, done;
          function reset() { const r = PR.rng(seed); secret = 1 + r.int(N); cuts = []; lo = 1; hi = N; asked = 0; done = false; }
          reset();
          const F = W.figure(fig, { title: '1 到 1000，秘密是哪一个？', legend: [['green', '秘密所在的一块'], ['ink', '其他原子'], ['gold', '秘密']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), COLS = 40, ROWS = 25;
              const cs = Math.min((p.W - 16) / COLS, (p.H - 16) / ROWS), ox = (p.W - COLS * cs) / 2, oy = (p.H - ROWS * cs) / 2;
              const sorted = cuts.slice().sort((a, b) => a - b);
              p.px(g => {
                let ai = 0;
                for (let v = 1; v <= N; v++) {
                  while (ai < sorted.length && sorted[ai] < v) ai++;
                  const i = v - 1, X = ox + (i % COLS) * cs, Y = oy + Math.floor(i / COLS) * cs;
                  const inBlk = v >= lo && v <= hi;
                  g.fillStyle = done && v === secret ? c.gold : inBlk ? Theme.a('green', 0.85) : Theme.a('ink2', ai % 2 ? 0.28 : 0.13);
                  g.fillRect(X + 0.6, Y + 0.6, cs - 1.2, cs - 1.2);
                }
                const xi = x - 1, X = ox + (xi % COLS + 1) * cs, Y = oy + Math.floor(xi / COLS) * cs;
                g.strokeStyle = c.accent; g.lineWidth = 2; g.beginPath(); g.moveTo(X, Y - 1); g.lineTo(X, Y + cs + 1); g.stroke();
              });
            },
          });
          const sl = W.slider({ label: '$x$', min: 1, max: N - 1, step: 1, value: x, fmt: v => U.fmt(v, 0), color: 'accent', onInput: v => { x = v; p.request(); } });
          const bAsk = W.btn('问：大于 $x$ 吗？', () => ask(x), { small: true, kind: 'primary' });
          const bBis = W.btn('替我二分', () => { if (done) { seed = PR.seed(); reset(); upd(); return; } const t = Math.floor((lo + hi - 1) / 2); x = t; sl.value = t; ask(t); }, { small: true });
          F.controls.append(sl, bAsk, bBis);
          const ro = W.readouts(fig);
          const rQ = W.readout('已经问了', { parent: ro });
          const rR = W.readout('还剩候选', { parent: ro, color: 'green' });
          const rM = W.readout('至少还要问', { parent: ro });
          const rT = W.readout('原子块数', { parent: ro });
          function ask(t) {
            if (done) return;
            asked++; cuts.push(t);
            if (secret > t) lo = Math.max(lo, t + 1); else hi = Math.min(hi, t);
            if (lo === hi) {
              done = true;
              more(ctx, text, [W.callout(null, { kind: asked <= 10 ? 'good' : 'note', title: '猜中了', text: '秘密是 **' + secret + '**，你问了 ' + asked + ' 个问题。' + (asked <= 10 ? '十问之内：每一问都差不多切掉了一半。' : '最省的做法每次切一半，十问一定够。') + '按"再来一局"换一个秘密数。' })]);
            }
            upd();
          }
          function upd() {
            const rem = hi - lo + 1;
            rQ.set(String(asked)); rR.set(String(rem));
            rM.set(rem <= 1 ? '0' : String(Math.ceil(Math.log2(rem))));
            rT.set(String(new Set(cuts).size + 1));
            bAsk.disabled = done; bBis.setLabel(done ? '再来一局' : '替我二分');
            F.setCaption(done ? '只剩一个数：它所在的原子缩成了一个点。' : '"大于 ' + x + ' 吗？"——朱线左边答"否"，右边答"是"。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 博弈：德州扑克 ================= */
      {
        id: 'poker', kind: 'world', tag: '博弈', title: '德州扑克：你看得见的牌',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '德州扑克：每人两张只有自己看得见的底牌；桌上分三次翻开五张公共牌——翻牌 3 张、转牌 1 张、河牌 1 张。',
            '同一张桌子，两个人掌握的信息不同。你知道自己的底牌和翻开的公共牌，不知道对手的；对手正好反过来。用这一章的话说：**你和对手的 σ-代数不同**，谁也不包含谁。每翻开一张公共牌，两个人的 σ-代数都细一点。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.sigma.pair', label: '翻牌前，你拿到一张 A 和一张 K。对手的两张底牌恰好是**一对**的概率是多少？',
            min: 0, max: 0.3, step: 0.005, value: 0.12, fmt: v => PR.pct(v, 1), truth: 72 / 1225,
          }, v => [
            W.callout(null, { kind: 'note', title: '揭晓', text: '约 5.9%（你猜的是 ' + PR.pct(v, 1) + '）。没见过的牌有 50 张；A、K 各剩 3 张，其余 11 种点数各 4 张：$$\\frac{11\\binom42+2\\binom32}{\\binom{50}2}=\\frac{72}{1225}\\approx5.9\\%.$$' }),
          ]);
          U.paras(text, [
            '右图按"对手的两张牌是没见过的牌里随便两张"来算（真实牌局里，对手怎么下注也是信息，这里先不管）。若没见过的牌有 $U$ 张、点数 $r$ 还剩 $c_r$ 张没见过，对手是一对的概率是 $\\sum_r\\binom{c_r}{2}\\big/\\binom{U}{2}$。',
            '切换阶段和视角。同一个事件"对方是一对"，在你的信息下和在对手的信息下，概率完全不同——对拿着牌的那个人，它就是 0 或 1。**概率总是相对于某一份信息说的**；第五章（卷一）的条件概率，说的正是这件事。',
          ]);
          const RK = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], SU = ['♠', '♥', '♦', '♣'];
          const rank = c => c >> 2, suit = c => c & 3, SHOW = [0, 3, 4, 5], STAGE = ['翻牌前', '翻牌', '转牌', '河牌'];
          let stage = 0, view = 0, D = null;
          function deal(seed, fixed) {
            const r = PR.rng(seed);
            let deck = U.range(52), you;
            if (fixed) { you = [12 * 4 + 0, 11 * 4 + 1]; deck = deck.filter(c => !you.includes(c)); r.shuffle(deck); }
            else { r.shuffle(deck); you = deck.splice(0, 2); }
            D = { you, opp: deck.splice(0, 2), board: deck.splice(0, 5) };
          }
          deal(1998, true);
          function probs() {
            const mine = view === 0 ? D.you : D.opp;
            const seen = mine.concat(D.board.slice(0, SHOW[stage]));
            const Un = 52 - seen.length, cnt = new Array(13).fill(4);
            seen.forEach(c => cnt[rank(c)]--);
            const tot = Un * (Un - 1) / 2;
            const pair = cnt.reduce((s, k) => s + k * (k - 1) / 2, 0) / tot;
            const a = cnt[12], ace = 1 - (Un - a) * (Un - a - 1) / 2 / tot;
            return { U: Un, pair, ace };
          }
          function card(p, x, y, w, h, c, ring) {
            const col = C();
            p.px(g => {
              p._rr(x, y, w, h, 5);
              g.fillStyle = c == null ? Theme.a('blue', 0.4) : '#f3efe6'; g.fill();
              g.lineWidth = ring ? 2.2 : 1; g.strokeStyle = ring || Theme.a('ink2', 0.4); g.stroke();
              if (c == null) { p._rr(x + 4, y + 4, w - 8, h - 8, 3); g.strokeStyle = Theme.a('blue', 0.9); g.lineWidth = 1; g.stroke(); }
            });
            if (c != null) {
              const red = suit(c) === 1 || suit(c) === 2, fc = red ? '#c0392b' : '#1b1d22';
              p.labelPx(RK[rank(c)], x + w / 2, y + h * 0.34, { align: 'center', size: Math.round(w * 0.36), weight: '700', color: fc });
              p.labelPx(SU[suit(c)], x + w / 2, y + h * 0.7, { align: 'center', size: Math.round(w * 0.38), color: fc });
            }
            return col;
          }
          const F = W.figure(fig, { title: '同一张桌子，两份信息', legend: [['gold', '自己的底牌'], ['green', '翻开的公共牌'], ['violet', '概率']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C();
              const cw = Math.min(46, (p.W - 40) / 7.2), chh = cw * 1.38, gap = cw * 0.18;
              const bx = (p.W - (5 * cw + 4 * gap)) / 2;
              p.labelPx('公共牌 · ' + STAGE[stage], bx, 14, { size: 11.5, color: c.muted });
              for (let i = 0; i < 5; i++) card(p, bx + i * (cw + gap), 24, cw, chh, i < SHOW[stage] ? D.board[i] : null, i < SHOW[stage] ? c.green : null);
              const y2 = 24 + chh + 30;
              const hx = [p.W * 0.25 - cw - gap / 2, p.W * 0.75 - cw - gap / 2];
              [['你', D.you, view === 0], ['对手', D.opp, view === 1]].forEach(([nm, cs, mine], k) => {
                p.labelPx(nm + (mine ? '（看得见）' : '（看不见）'), hx[k], y2 - 10, { size: 11.5, color: mine ? c.gold : c.muted });
                cs.forEach((cc, i) => card(p, hx[k] + i * (cw + gap), y2, cw, chh, mine ? cc : null, mine ? c.gold : null));
              });
              const pr = probs(), y3 = y2 + chh + 22, bw = p.W - 150, scale = 0.25;
              [['对方是一对', pr.pair], ['对方至少一张 A', pr.ace]].forEach(([lab, v], k) => {
                const yy = y3 + k * 24;
                if (yy > p.H - 8) return;
                p.labelPx(lab, 12, yy, { size: 11.5, color: c.ink2 });
                p.px(g => { g.fillStyle = Theme.a('ink2', 0.08); g.fillRect(118, yy - 7, bw - 20, 14); g.fillStyle = Theme.a('violet', 0.8); g.fillRect(118, yy - 7, (bw - 20) * Math.min(1, v / scale), 14); });
                p.labelPx(PR.pct(v, 1), 118 + (bw - 20) * Math.min(1, v / scale) + 6, yy, { size: 11.5, mono: true, color: c.violet });
              });
            },
          });
          const sStage = W.seg(STAGE.map((s, i) => ({ label: s, value: i })), { value: stage, onChange: v => { stage = v; upd(); } });
          const sView = W.seg([{ label: '你的视角', value: 0 }, { label: '对手的视角', value: 1 }], { value: view, onChange: v => { view = v; upd(); } });
          F.controls.append(sStage, sView, W.btn('重新发牌', () => { deal(PR.seed(), false); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rU = W.readout('没见过的牌', { parent: ro });
          const rP = W.readout('P(对方是一对)', { parent: ro, color: 'violet' });
          const rA = W.readout('P(对方至少一张 A)', { parent: ro, color: 'violet' });
          function upd() {
            const pr = probs();
            rU.set(String(pr.U)); rP.set(PR.pct(pr.pair, 1)); rA.set(PR.pct(pr.ace, 1));
            const mine = view === 0 ? D.you : D.opp, iam = rank(mine[0]) === rank(mine[1]);
            F.setCaption((view === 0 ? '你' : '对手') + '自己是不是一对？' + (iam ? '是' : '不是') + '——对自己，这是 0 或 1；对另一方，它是一个介于中间的概率。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用 · 医学：体检单 ================= */
      {
        id: 'checkup', kind: 'world', tag: '医学', title: '体检单上只写"偏高"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '空腹血糖。按世界卫生组织的标准（1999 年提出、2006 年重申；指空腹血浆葡萄糖）：低于 6.1 mmol/L 算正常，6.1 到 6.9 叫"空腹血糖受损"，7.0 及以上属于糖尿病范围（确诊还要复查）。',
            '有的报告只打一个箭头"↑"，有的写三档，有的给出精确到 0.1 的数值（写法因医院而异，右图是示意）。同一个人、同一管血，三份报告给出的信息不同：它们是同一条数轴的三种**划分**，粗细不同。',
            '拖动{a|朱色}竖线，问"血糖 ≥ $t$ 吗"。只有 $t$ 落在划分的分界上，这份报告才**对每个人**都能回答——这时事件 $\\{\\text{血糖}\\ge t\\}$ 属于这份报告的 σ-代数。否则，对有些人能答（他那一档整个在 $t$ 的一侧），对另一些人不能。拖动{s|金点}换一个人试试。',
            '"数值"的报告也只精确到 0.1：一个更细的划分，但仍是划分。真正"精确"的读数对应数轴上不可数多个点——第五章会讲，那时该用的 σ-代数叫**博雷尔 σ-代数**。',
          ]);
          const LO = 3, HI = 9;
          const REP = [
            { label: '只打箭头', cuts: [6.1], names: ['正常', '↑ 偏高'], short: ['正常', '↑'] },
            { label: '三档', cuts: [6.1, 7.0], names: ['正常', '空腹血糖受损', '糖尿病范围'], short: ['正常', '受损', '糖尿病'] },
            { label: '数值', step: 0.1 },
          ];
          let rep = 0, v = 6.4, t = 6.5;
          const near = (a, b) => Math.abs(a - b) < 1e-6;
          function blocks(R) {
            if (R.step) { const out = []; for (let k = 0; k < Math.round((HI - LO) / R.step); k++) out.push([LO + k * R.step, LO + (k + 1) * R.step]); return out; }
            const pts = [LO, ...R.cuts, HI]; return pts.slice(1).map((b, i) => [pts[i], b]);
          }
          const blockOf = (R, x) => { const B = blocks(R); let i = B.findIndex(([a, b]) => x >= a - 1e-9 && x < b - 1e-9); if (i < 0) i = B.length - 1; return i; };
          const isCut = (R, x) => (R.step ? near(x * 10, Math.round(x * 10)) : R.cuts.some(c => near(c, x)));
          const F = W.figure(fig, { title: '同一管血，三种报告', legend: [['green', '报告的一档'], ['gold', '这个人的真实值'], ['accent', '问题：≥ $t$ ？']] });
          const p = new Plot(F.body, {
            xmin: 2.6, xmax: 9.4, ymin: -1.3, ymax: 2.3, height: 260, grid: false, axes: false,
            draw(p) {
              const c = C(), R = REP[rep], B = blocks(R), bi = blockOf(R, v);
              B.forEach(([a, b], i) => {
                const me = i === bi;
                p.rect(a, 0.35, b - a, 0.75, { fill: Theme.a('green', me ? 0.55 : (i % 2 ? 0.16 : 0.26)), color: me ? c.green : Theme.a('green', 0.4), width: me ? 2 : 1, glow: false });
                if (!R.step) p.label(R.short[i], (a + b) / 2, 0.72, { align: 'center', size: 11.5, color: me ? c.ink : c.ink2 });
              });
              p.seg(LO, 0, HI, 0, { color: Theme.a('ink2', 0.6), width: 1.2, glow: false });
              for (let x = LO; x <= HI + 1e-9; x += 0.5) {
                p.seg(x, -0.08, x, 0.08, { color: Theme.a('ink2', 0.6), width: 1, glow: false });
                if (Math.abs(x - Math.round(x)) < 1e-9) p.label(String(Math.round(x)), x, -0.35, { align: 'center', size: 11, num: true, color: c.muted });
              }
              p.label('mmol/L', HI, -0.75, { align: 'right', size: 10.5, color: c.muted });
              p.seg(t, -0.5, t, 1.6, { color: c.accent, width: 2, glow: false });
              p.label('≥ ' + U.fmt(t, 2) + ' ?', t, 1.95, { align: 'center', size: 12, color: c.accent, bg: true });
            },
          });
          p.handle({ get: () => [v, 0], set: x => { v = U.clamp(Math.round(x * 100) / 100, LO, HI - 0.01); upd(); }, color: 'gold' });
          p.handle({ get: () => [t, 1.6], set: x => { t = U.clamp(Math.round(x * 20) / 20, LO + 0.05, HI - 0.05); upd(); }, color: 'accent' });
          F.controls.append(W.seg(REP.map((R, i) => ({ label: R.label, value: i })), { value: rep, onChange: k => { rep = k; upd(); } }));
          const ro = W.readouts(fig);
          const rW = W.readout('报告上写', { parent: ro, color: 'green' });
          const rQ = W.readout('"≥ $t$" 能回答吗', { parent: ro, color: 'accent' });
          const rB = W.readout('划分的块数', { parent: ro });
          function upd() {
            const R = REP[rep], B = blocks(R), bi = blockOf(R, v), [a, b] = B[bi];
            rW.set(R.step ? U.fmt(a, 1) : R.names[bi]);
            const status = isCut(R, t) ? '能：对每个人' : (b <= t + 1e-9 || a >= t - 1e-9) ? '对这位能，对有些人不能' : '不能';
            rQ.set(status);
            rB.set(String(B.length));
            F.setCaption('真实值 ' + U.fmt(v, 2) + '。' + (isCut(R, t) ? '$t$ 恰在分界上：$\\{\\text{血糖}\\ge t\\}$ 是几档的并，属于这份报告的 σ-代数。' : '$t$ 落在某一档中间：这一档里有人 ≥ $t$、有人 < $t$，报告分不开他们。'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 应用 · 金融：信息流 ================= */
      {
        id: 'market', kind: 'world', tag: '金融', title: '今天知道昨天的价格',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '信息不是一次给齐的：一天天地来，只增不减。"知道得越来越多"本身，也要能说清楚。' });
          U.paras(text, [
            '股价一天天地出来（右图是示意：每天等可能地涨 2% 或跌 2%）。站在第 $t$ 天，你知道到今天为止的全部价格；之后的价格还是一团可能——{p|蓝色}的扇面。',
            '到第 $t$ 天为止能回答的问题组成 $\\mathcal F_t$。日子往前走，知道的只会更多：',
          ]);
          W.keybox(text, { title: '信息流', tex: '\\cB{\\mathcal F_0}\\subseteq\\cB{\\mathcal F_1}\\subseteq\\cB{\\mathcal F_2}\\subseteq\\cdots', note: '这样一串越来越大的 σ-代数叫**信息流**（filtration）。第 $t$ 天的划分，是"到今天为止的价格走势"的所有可能。' });
          U.paras(text, [
            '一个交易策略在第 $t$ 天做的决定，只能依赖 $\\mathcal F_t$ 里的信息。比较两个：{b|A}"昨天涨了，今天就持有"——合法；{a|B}"明天会涨，今天就持有"——它的决定依赖明天的价格，不在 $\\mathcal F_t$ 里。拖动滑块：B 的收益好得不像话。',
            '回测交易策略时不小心用到了"当时还不知道的数据"，量化金融里叫**前视偏差**（look-ahead bias）。在数学上，它就是"决定不属于当时的 σ-代数"。卷五讲鞅的时候，"只依赖 $\\mathcal F_t$"会成为一条基本要求。',
          ]);
          const DAYS = 30, NF = 12;
          let seed = 2008, t = 12, path, up, wA, wB, wH, pr, wr, awarded = false;
          const fan = (tt, j) => { const r = PR.rng(seed * 1000 + tt * 37 + j); const out = [path[tt]]; for (let d = tt + 1; d <= DAYS; d++) out.push(out[out.length - 1] * (r() < 0.5 ? 1.02 : 0.98)); return out; };
          function mk() {
            const r = PR.rng(seed); path = [100]; up = [];
            for (let d = 1; d <= DAYS; d++) { const u = r() < 0.5; up.push(u); path.push(path[d - 1] * (u ? 1.02 : 0.98)); }
            wA = [1]; wB = [1]; wH = [1];
            for (let d = 1; d <= DAYS; d++) {
              const ratio = path[d] / path[d - 1];
              wA.push(wA[d - 1] * (d >= 2 && up[d - 2] ? ratio : 1));
              wB.push(wB[d - 1] * (up[d - 1] ? ratio : 1));
              wH.push(wH[d - 1] * ratio);
            }
            let lo = Infinity, hi = -Infinity;
            const scan = v => { lo = Math.min(lo, v); hi = Math.max(hi, v); };
            path.forEach(scan);
            for (let tt = 0; tt < DAYS; tt += 3) for (let j = 0; j < NF; j++) fan(tt, j).forEach(scan);
            pr = [lo, hi];
            lo = Infinity; hi = -Infinity; wA.concat(wB, wH).forEach(scan); wr = [lo, hi];
          }
          mk();
          const F = W.figure(fig, { title: '价格与账户（示意）', legend: [['gold', '已知的价格'], ['blue', '可能的未来'], ['green', 'A'], ['accent', 'B（偷看）']] });
          const p = new Plot(F.body, {
            xmin: -1.2, xmax: DAYS + 0.8, ymin: -0.08, ymax: 2.08, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C();
              const Yp = v => 1.12 + 0.88 * (v - pr[0]) / (pr[1] - pr[0] || 1);
              const Yw = v => 0.04 + 0.82 * (v - wr[0]) / (wr[1] - wr[0] || 1);
              p.label('价格', -1.1, 2.0, { size: 11, color: c.muted });
              p.label('账户（从 1 开始）', -1.1, 0.95, { size: 11, color: c.muted });
              p.seg(0, 1.04, DAYS, 1.04, { color: Theme.a('ink2', 0.2), width: 1, glow: false });
              if (t < DAYS) for (let j = 0; j < NF; j++) p.path(fan(t, j).map((v, i) => [t + i, Yp(v)]), { color: Theme.a('blue', 0.35), width: 1.2, glow: false });
              p.path(path.slice(0, t + 1).map((v, d) => [d, Yp(v)]), { color: c.gold, width: 2.2 });
              p.dot(t, Yp(path[t]), { r: 4, color: c.gold });
              [[wH, c.blue, 1.4], [wA, c.green, 2], [wB, c.accent, 2]].forEach(([w, col, lw]) => p.path(w.slice(0, t + 1).map((v, d) => [d, Yw(v)]), { color: col, width: lw }));
              p.seg(t, -0.05, t, 2.05, { color: Theme.a('ink2', 0.45), width: 1, dash: [4, 4], glow: false });
              p.label('今天', t, 2.04, { align: 'center', size: 10.5, color: c.ink2, bg: true });
            },
          });
          const sl = W.slider({ label: '今天是第 $t$ 天', min: 0, max: DAYS, step: 1, value: t, fmt: v => U.fmt(v, 0), onInput: v => { t = v; upd(); if (!awarded) { awarded = true; ctx.award('w2-info'); } } });
          F.controls.append(sl, W.btn('换一条路径', () => { seed = PR.seed() % 100000; mk(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rT = W.readout('已知的价格', { parent: ro, color: 'gold' });
          const rA = W.readout('A 的收益', { parent: ro, color: 'green' });
          const rB = W.readout('B 的收益', { parent: ro, color: 'accent' });
          const rH = W.readout('一直持有', { parent: ro, color: 'blue' });
          const ret = w => (w >= 1 ? '+' : '') + PR.pct(w - 1, 1);
          function upd() {
            rT.set((t + 1) + ' 个'); rA.set(ret(wA[t])); rB.set(ret(wB[t])); rH.set(ret(wH[t]));
            F.setCaption('B 只在"下一天会涨"的日子持有，所以从不亏钱——它在第 $t$ 天的决定用到了第 $t+1$ 天的价格。第 $t$ 天的你，看到的只是金色的那一段。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 人工智能：上下文窗口 ================= */
      {
        id: 'context', kind: 'world', tag: '人工智能', title: '上下文窗口',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '大模型每一步算"下一个词元"的分布时，只看得见最近的一段文字——**上下文窗口**。2024 年 2 月，谷歌发布 Gemini 1.5 Pro：标准窗口 12.8 万个词元，少数用户可以试用 100 万个。窗口再大，也是有限的。',
            '本书的玩具模型更极端：它的窗口只有 **1 个字**，下一个字的分布只取决于上一个字。右图里{b|绿框}是窗口，更早的前文压暗。',
            '按"换掉更早的前文"：前面的字全换了，下一个字的分布纹丝不动。按"换掉窗口里的字"：分布立刻变了。',
            '用这一章的话说：下一步的分布只依赖 $\\sigma(\\text{窗口})$，它比 $\\sigma(\\text{全部前文})$ 粗。窗口外的字并非毫无作用——它们曾影响窗口里写下了什么——但下一步**直接**看到的，只有窗口。',
          ]);
          const NT = 36;
          let txt = LM.generate(PR.rng(2024), NT, { T: 1 }), i = 20, salt = 1, lastDist = null, changed = null;
          const F = W.figure(fig, { title: '窗口只有 1 个字的模型（示意）', legend: [['green', '窗口'], ['blue', '下一个字的分布']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), COLS = 18, cs = Math.min((p.W - 20) / COLS, 26), ox = (p.W - COLS * cs) / 2, oy = 10;
              for (let k = 0; k < NT; k++) {
                const x = ox + (k % COLS + 0.5) * cs, y = oy + (Math.floor(k / COLS) + 0.5) * cs * 1.15;
                const win = k === i - 1, past = k < i - 1, fut = k >= i;
                if (win) p.px(g => { p._rr(x - cs / 2 + 1, y - cs / 2, cs - 2, cs, 4); g.strokeStyle = c.green; g.lineWidth = 2; g.stroke(); g.fillStyle = Theme.a('green', 0.2); g.fill(); });
                p.labelPx(fut ? '·' : LM.vocab[txt[k]], x, y, { align: 'center', serif: true, size: Math.round(cs * 0.62), color: win ? c.ink : past ? Theme.a('ink2', 0.45) : Theme.a('muted', 0.6) });
              }
              const pr = LM.probs(txt[i - 1], { T: 1 }), order = pr.map((v, j) => j).sort((a, b) => pr[b] - pr[a]).slice(0, 10);
              const y0 = oy + 2 * cs * 1.15 + 34, y1 = p.H - 26, bw = (p.W - 40) / 10, mx = pr[order[0]];
              p.labelPx('上一个字是"' + LM.vocab[txt[i - 1]] + '"时，下一个字的前 10 名', 20, y0 - 14, { size: 11.5, color: c.muted });
              order.forEach((j, k) => {
                const h = (y1 - y0) * pr[j] / Math.max(mx, 0.15), x = 20 + k * bw;
                p.px(g => { g.fillStyle = Theme.a('blue', 0.55); g.fillRect(x + bw * 0.15, y1 - h, bw * 0.7, h); g.strokeStyle = c.blue; g.lineWidth = 1.2; g.strokeRect(x + bw * 0.15, y1 - h, bw * 0.7, h); });
                p.labelPx(LM.vocab[j], x + bw / 2, y1 + 12, { align: 'center', serif: true, size: 13, color: c.ink });
                p.labelPx(PR.pct(pr[j], 0), x + bw / 2, y1 - h - 9, { align: 'center', size: 10, mono: true, color: c.blue });
              });
            },
          });
          const sl = W.slider({ label: '写到第几个字', min: 1, max: NT, step: 1, value: i, fmt: v => U.fmt(v, 0), onInput: v => { i = v; changed = null; lastDist = null; upd(); } });
          const bPast = W.btn('换掉更早的前文', () => { const r = PR.rng(9000 + salt++); for (let k = 0; k < i - 1; k++) txt[k] = r.int(LM.V); upd(true); }, { small: true });
          const bWin = W.btn('换掉窗口里的字', () => { const r = PR.rng(7000 + salt++); let j; do { j = r.int(LM.V); } while (j === txt[i - 1]); txt[i - 1] = j; upd(true); }, { small: true });
          F.controls.append(sl, bPast, bWin);
          const ro = W.readouts(fig);
          const rW = W.readout('窗口里的字', { parent: ro, color: 'green' });
          const rN = W.readout('更早的前文', { parent: ro });
          const rC = W.readout('分布变了吗', { parent: ro, color: 'blue' });
          function upd(cmp) {
            const d = LM.probs(txt[i - 1], { T: 1 });
            if (cmp && lastDist) changed = d.some((v, k) => Math.abs(v - lastDist[k]) > 1e-12);
            lastDist = d;
            rW.set('"' + LM.vocab[txt[i - 1]] + '"'); rN.set((i - 1) + ' 个字');
            rC.set(changed == null ? '—' : changed ? '变了' : '一点没变');
            F.setCaption('点子"·"是还没写出的字。下一个字的分布只由绿框里的字决定。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 案例 · 气象：降水概率，再看一次 ================= */
      {
        id: 'rainback', kind: 'case', tag: '气象', title: '降水概率，再看一次',
        render(body, ctx) {
          /* ---- 第一节：雨量站问不了"某处下雨" ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '卷一第一章讲过：美国国家气象局的"降水概率"，指预报时段内、预报区域里**任一指定地点**降水至少 0.01 英寸的概率。那一章问的是"30% 是什么事件"；这里往下再挖一层：这些事件住在哪个 σ-代数里？',
            '把明天的天气看成一张图：区域里每一点，下了（1）或没下（0）。$\\Omega$ 是所有这样的图。"你家下了雨"只看一个点——像柱集一样，是最基本的事件。降水概率问的就是它。',
            '可"区域里**某处**下了雨"呢？它是所有地点的事件取并，而区域里的点有不可数多个——**这不是可数并**。有一个定理：只由"各点下没下"生成的 σ-代数里，每个事件其实只取决于**可数个**点。所以"某处下雨"根本不在里面。',
            '现实里，这类问题靠有限个雨量站来回答。右图拖动滑块增减雨量站，按"换一场雨"：小块的对流雨常从站与站之间漏过去。$n$ 个站只有 $2^n$ 种读数，它们生成的 σ-代数回答不了"某处下雨"。',
          ]);
          const HOME = [0.98, 0.36], BOX = [0.02, 0.02, 1.58, 0.70];
          const GP = (function () { const r = PR.rng(77); return U.range(60).map(() => [0.05 + 1.5 * r(), 0.05 + 0.62 * r()]); })();
          let nG = 12, rainSeed = 5, homeGauge = false, cells = [];
          function storm() { const r = PR.rng(rainSeed); const m = r.int(4); cells = U.range(m).map(() => ({ x: 0.08 + 1.44 * r(), y: 0.08 + 0.56 * r(), r: 0.025 + 0.06 * r() })); }
          storm();
          const wet = (x, y) => cells.some(cc => Math.hypot(x - cc.x, y - cc.y) <= cc.r);
          const F1 = W.figure(s1.fig, { title: '一场雨，几个雨量站（示意）', legend: [['blue', '雨区'], ['accent', '站报下雨'], ['gold', '你家']] });
          const p1 = new Plot(F1.body, {
            xmin: 0, xmax: 1.6, ymin: 0, ymax: 0.72, equal: true, height: 270, grid: false, axes: false,
            draw(p) {
              const c = C();
              p.rect(BOX[0], BOX[1], BOX[2] - BOX[0], BOX[3] - BOX[1], { fill: Theme.a('ink2', 0.05), color: Theme.a('ink2', 0.4), width: 1, glow: false });
              cells.forEach(cc => p.circle(cc.x, cc.y, cc.r, { fill: Theme.a('blue', 0.45), color: c.blue, width: 1.4 }));
              GP.slice(0, nG).forEach(([x, y]) => { const w = wet(x, y); p.dot(x, y, { r: w ? 5 : 3.6, color: w ? c.accent : Theme.a('ink2', 0.75), glow: w }); });
              p.dot(HOME[0], HOME[1], { r: homeGauge ? 6 : 4.5, color: c.gold });
              p.label('你家', HOME[0], HOME[1], { size: 11, color: c.gold, dx: 9, dy: -9 });
            },
          });
          const sl = W.slider({ label: '雨量站个数', min: 0, max: 60, step: 1, value: nG, fmt: v => U.fmt(v, 0), onInput: v => { nG = v; upd1(); } });
          const bRain = W.btn('换一场雨', () => { rainSeed++; storm(); upd1(); }, { small: true });
          const bHome = W.btn('在你家装一个', () => { homeGauge = !homeGauge; bHome.setLabel(homeGauge ? '拆掉你家的' : '在你家装一个'); upd1(); }, { small: true, kind: 'quiet' });
          F1.controls.append(sl, bRain, bHome);
          const ro1 = W.readouts(s1.fig);
          const rW = W.readout('报下雨的站', { parent: ro1, color: 'accent' });
          const rH = W.readout('你家下雨了吗', { parent: ro1, color: 'gold' });
          const rT = W.readout('真相：某处下雨', { parent: ro1, color: 'blue' });
          const rK = W.readout('站点能断定吗', { parent: ro1 });
          function upd1() {
            const w = GP.slice(0, nG).filter(([x, y]) => wet(x, y)).length;
            rW.set(w + ' / ' + nG);
            rH.set(homeGauge ? (wet(HOME[0], HOME[1]) ? '下了' : '没下') : '没有站，不知道');
            rT.set(cells.length ? '是' : '否');
            rK.set(w > 0 ? '能：是' : '不能');
            F1.setCaption(w > 0 ? '有站报了雨："某处下雨"已经确定。' : cells.length ? '雨下了，可没落在任何一个站上：只看站点，分不清"哪里都没下"和"下在了站与站之间"。' : '这一次真的哪里都没下——可站点同样没法断定这一点。');
            p1.request();
          }
          upd1();

          /* ---- 第二节：有理格点与开集 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '数学上有一个漂亮的补救：假设雨区是**开集**——下雨的地方，周围一小圈也在下（雨区有面积，不是一条线或几个孤立的点）。',
            '任何非空开集里都有坐标全是有理数的点，于是 $$\\{\\text{某处下雨}\\}=\\bigcup_{q\\in\\mathbb Q^2\\cap\\text{区域}}\\{\\text{点 }q\\text{ 下雨}\\}$$ 变成了可数并，又回到了 σ-代数里。',
            '右图用越来越密的有理格点去"抓"一块雨区。格距 $1/N$ 小于半径的 $\\sqrt2$ 倍时，一定有格点落进去。所有有理点能排成一列——可数并恰好够用。',
            '这就是"能问的事件"在实际中的样子：一个问题能不能问概率，取决于你允许自己用哪些基本观测去拼它。降水概率问的是单点；"某处下雨"要么靠格点近似，要么靠"雨区是开集"这样的假设。',
          ]);
          const CX = Math.SQRT2 / 3, CY = Math.PI / 10 + 0.2;
          let N = 4, rad = 0.06;
          const F2 = W.figure(s2.fig, { title: '有理格点抓雨区', legend: [['blue', '雨区（开圆盘）'], ['green', '格点'], ['accent', '抓到的格点']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.03, xmax: 1.03, ymin: -0.03, ymax: 1.03, equal: true, height: 270, grid: false, axes: false,
            draw(p) {
              const c = C();
              p.rect(0, 0, 1, 1, { color: Theme.a('ink2', 0.4), width: 1, glow: false });
              p.circle(CX, CY, rad, { fill: Theme.a('blue', 0.4), color: c.blue, width: 1.4 });
              const r0 = Math.max(1.2, Math.min(3.5, 120 / N / 6));
              for (let a = 0; a <= N; a++) for (let b = 0; b <= N; b++) {
                const x = a / N, y = b / N, hit = Math.hypot(x - CX, y - CY) < rad;
                p.dot(x, y, { r: hit ? 4.5 : r0, color: hit ? c.accent : Theme.a('green', 0.7), glow: hit, ring: 0 });
              }
            },
          });
          F2.controls.append(
            W.slider({ label: '格子密度 $N$', min: 1, max: 60, step: 1, value: N, fmt: v => U.fmt(v, 0), onInput: v => { N = v; upd2(); } }),
            W.slider({ label: '雨区半径', min: 0.005, max: 0.15, step: 0.005, value: rad, fmt: v => U.fmt(v, 3), onInput: v => { rad = v; upd2(); } }),
          );
          const ro2 = W.readouts(s2.fig);
          const rG = W.readout('格点数', { parent: ro2, color: 'green' });
          const rI = W.readout('落进雨区的', { parent: ro2, color: 'accent' });
          const rC = W.readout('抓到了吗', { parent: ro2 });
          function upd2() {
            let hit = 0; for (let a = 0; a <= N; a++) for (let b = 0; b <= N; b++) if (Math.hypot(a / N - CX, b / N - CY) < rad) hit++;
            rG.set(String((N + 1) * (N + 1))); rI.set(String(hit)); rC.set(hit ? '抓到了' : '漏了');
            F2.setCaption('格距 $1/N$ = ' + U.fmt(1 / N, 3) + '，半径的 $\\sqrt2$ 倍 = ' + U.fmt(rad * Math.SQRT2, 3) + '。' + (1 / N < rad * Math.SQRT2 ? '格距更小：一定抓得到。' : '格距还太大：可能漏掉。'));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 13 悖论：为什么是"可数"并 ================= */
      {
        id: 'whycountable', kind: 'paradox', title: '为什么是"可数"并',
        render(body, ctx) {
          /* ---- 第一节：等待"11"没有上限 ---- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            'σ-代数的第三条要求对**可数**并封闭。为什么"有限并"不够？为什么又不能要"任意并"？先看有限并。',
          ]);
          guessThen(s1.text, ctx, {
            id: 'v2.sigma.union', label: '只用 0 和 1 写下去。"迟早出现 11"能不能写成**有限个**柱集的并？',
            choices: [{ label: '能', value: 1 }, { label: '不能', value: 0 }], truth: 0,
          }, v => [
            W.callout(null, { kind: v === 0 ? 'good' : 'note', title: '揭晓', text: '不能。假如能，取这些柱集里最长的长度 $N$，那么"迟早出现 11"就只取决于前 $N$ 位。可前 $N$ 位一模一样的两条序列，一条在后面写出 11，一条永远不写（下一节的图）。矛盾。' }),
          ]);
          U.paras(s1.text, [
            '右图做个实验：一条条地抛均匀的 0/1，记下第一次凑成"11"时写到了第几位。按模拟按钮，看{s|金色}的频率长进{p|蓝色}的理论轮廓。',
            '等待总是有限的，却**没有上限**：抛得越多，最长的那一次越长。理论上，恰好在第 $n$ 位第一次凑成 11 的概率是 $F_{n-1}/2^n$（$F$ 是斐波那契数），对每个 $n$ 都是正的——没有哪个固定的 $N$ 能把"迟早"一网打尽。',
          ]);
          const XS = U.range(19).map(i => i + 2);
          let seed = 11, rng = PR.rng(seed), cnt = new Array(64).fill(0), tot = 0, mx = 0, sum = 0;
          function sim(n) {
            for (let k = 0; k < n; k++) { let prev = 0, t = 0; for (;;) { t++; const b = rng() < 0.5 ? 1 : 0; if (b && prev) break; prev = b; } cnt[Math.min(t, 63)]++; tot++; sum += t; if (t > mx) mx = t; }
            upd1();
          }
          const F1 = W.figure(s1.fig, { title: '第一次凑成"11"在第几位', legend: [['blue', '理论 $F_{n-1}/2^n$'], ['gold', '频率']] });
          const p1 = new Plot(F1.body, {
            xmin: 0.8, xmax: 21, ymin: -0.012, ymax: 0.28, height: 250, grid: true, axes: true, xstep: 2, ystep: 0.05, xlabel: 'n', ylabel: '',
            xfmt: v => U.fmt(v, 0), yfmt: v => U.fmt(v, 2),
            draw(p) {
              PR.bars(p, { xs: XS, theory: XS.map(p11), sample: tot ? XS.map(n => cnt[n] / tot) : null, w: 0.72 });
            },
          });
          PR.simPanel(s1.fig, { steps: [1, 10, 100, 10000], verb: '跑', onStep: sim, onReset: () => { seed = PR.seed(); rng = PR.rng(seed); cnt.fill(0); tot = sum = mx = 0; upd1(); } });
          const ro1 = W.readouts(s1.fig);
          const rN = W.readout('序列条数', { parent: ro1, color: 'gold' });
          const rM = W.readout('最长的一次', { parent: ro1, color: 'accent' });
          const rE = W.readout('平均（理论 6）', { parent: ro1, color: 'gold' });
          function upd1() {
            rN.set(PR.big(tot)); rM.set(tot ? '第 ' + mx + ' 位' : '—'); rE.set(tot ? U.fmt(sum / tot, 2) : '—');
            F1.setCaption(tot ? '图只画到第 20 位；超过 20 位才凑成的有 ' + PR.big(cnt.slice(21).reduce((a, b) => a + b, 0)) + ' 条。' : '还没抛。');
            p1.request();
          }
          upd1();

          /* ---- 第二节：有限太少，任意太多 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '右图：不论你选多大的 $N$，总有两条序列前 $N$ 位一模一样（{b|绿框}），一条随后写出 11（{a|朱框}），另一条永远交替 0101…，一次也不写。所以**只许有限并太少**："迟早出现"是 $\\bigcup_k A_k$，非得用可数并不可。',
            '反过来，**允许任意并又太多**。每一条具体的输出 $x$ 本身是一个事件：$\\{x\\}=\\bigcap_n C(x_1\\cdots x_n)$，可数交。若允许任意并，任何子集都是一些单点的并，于是**所有子集**都得能问概率。第七章会看到维塔利（1905）造出的那种集合：它不可能有一个合理的"长度"。',
            '"可数"还有一层意思，下一章会碰到：每个单点的概率都是 0，[0, 1] 却是不可数个单点的并。若概率对任意并都可加，就会得到 $1=\\sum0=0$。',
          ]);
          W.callout(s2.text, { kind: 'key', title: '三种并', text: '**有限并**：问不了"迟早"。**可数并**：够用，也不出事。**任意并**：所有子集都得问，出事。' });
          let N = 8;
          const LEN = 30;
          const seqs = () => {
            const pre = U.range(N).map(i => (i % 3 === 1 ? 1 : 0));
            const x = pre.concat([0, 1, 1]), y = pre.slice();
            while (x.length < LEN) x.push((x.length - N - 3) % 2); while (y.length < LEN) y.push((y.length - N) % 2);
            return [x.slice(0, LEN), y.slice(0, LEN)];
          };
          const F2 = W.figure(s2.fig, { title: '前 $N$ 位一样，结局不同', legend: [['green', '前 $N$ 位'], ['accent', '11']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 190, grid: false, axes: false,
            draw(p) {
              const c = C(), [x, y] = seqs(), cs = Math.min((p.W - 60) / LEN, 20), ox = 44;
              [[x, 'x', 40], [y, 'y', 110]].forEach(([s, nm, yy]) => {
                p.labelPx(nm, 14, yy + cs / 2, { size: 15, math: true, color: c.ink2 });
                s.forEach((b, i) => {
                  p.px(g => { g.fillStyle = b ? Theme.a('gold', 0.8) : Theme.a('ink2', 0.12); g.fillRect(ox + i * cs + 1, yy + 1, cs - 2, cs - 2); });
                  p.labelPx(String(b), ox + i * cs + cs / 2, yy + cs / 2, { align: 'center', size: Math.min(11, cs * 0.6), mono: true, color: b ? '#14161b' : c.ink2 });
                });
                p.labelPx('…', ox + LEN * cs + 4, yy + cs / 2, { size: 13, color: c.muted });
                p.px(g => { g.strokeStyle = c.green; g.lineWidth = 2; g.strokeRect(ox - 1, yy - 2, N * cs + 2, cs + 4); });
              });
              p.px(g => { g.strokeStyle = c.accent; g.lineWidth = 2.2; g.strokeRect(ox + (N + 1) * cs - 2, 38, 2 * cs + 4, cs + 4); });
              p.labelPx('出现 11', ox + (N + 3) * cs + 6, 40 - 10, { size: 11, color: c.accent });
              p.labelPx('一直 0101…：永不出现 11', ox, 110 + cs + 16, { size: 11, color: c.muted });
            },
          });
          F2.controls.append(W.slider({ label: '$N$', min: 1, max: 24, step: 1, value: N, fmt: v => U.fmt(v, 0), onInput: v => { N = v; p2.request(); F2.setCaption('前 ' + v + ' 位相同。看前 ' + v + ' 位的人分不清 $x$ 与 $y$，也就判断不了"迟早出现 11"。'); } }));
          F2.setCaption('前 ' + N + ' 位相同。看前 ' + N + ' 位的人分不清 $x$ 与 $y$，也就判断不了"迟早出现 11"。');
        },
      },

      /* ================= 14 证明：两个小定理 ================= */
      {
        id: 'sigmaproof', kind: 'proof', title: '两个小定理',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '要证什么', text: '"生成的 σ-代数"真的存在吗？"出现在某处"真的能问概率吗？两件事都要对任意的 $\\Omega$、任意的目标成立。' });
          L.h(text, '定理一：σ-代数的交还是 σ-代数');
          W.steps(text, [
            '设 $\\{\\mathcal F_i\\}_{i\\in I}$ 是同一个 $\\Omega$ 上的一族 σ-代数（$I$ 可以有任意多个，甚至不可数），$\\mathcal G=\\bigcap_i\\mathcal F_i$ 是属于**每一个** $\\mathcal F_i$ 的集合。',
            '$\\Omega$ 在每个 $\\mathcal F_i$ 里，所以 $\\Omega\\in\\mathcal G$。',
            '若 $A\\in\\mathcal G$：对每个 $i$，$A\\in\\mathcal F_i$，于是 $\\bar A\\in\\mathcal F_i$。对所有 $i$ 都成立，所以 $\\bar A\\in\\mathcal G$。',
            '若 $A_1,A_2,\\ldots\\in\\mathcal G$：对每个 $i$，它们都在 $\\mathcal F_i$ 里，所以 $\\bigcup_kA_k\\in\\mathcal F_i$。于是 $\\bigcup_kA_k\\in\\mathcal G$。三条都满足：$\\mathcal G$ 是 σ-代数。',
            '**推论**：任给一族集合 $\\mathcal A$，包含它的 σ-代数至少有一个（全体子集）。把它们全部交起来，得到的 $\\sigma(\\mathcal A)$ 包含 $\\mathcal A$、是 σ-代数，并且含于每一个包含 $\\mathcal A$ 的 σ-代数——它就是"生成的 σ-代数"。',
          ], { onDone: () => ctx.award('w2-generated') });
          U.paras(text, [
            '注意：两个 σ-代数的**并**不一定是 σ-代数。右图在 4 个结果上各取一个，比较它们的交与并。',
          ]);
          L.h(text, '定理二："出现在某处"能问');
          W.steps(text, [
            '设目标 $t=t_1\\cdots t_L$，词表 $V$ 个字，$\\mathcal F$ 由柱集生成。"从第 $k$ 个字开始写出 $t$"是 $A_k=\\bigcup C(a_1\\cdots a_{k-1}t_1\\cdots t_L)$：前 $k-1$ 个字取遍所有可能，共 $V^{k-1}$ 个柱集，**有限并**，所以 $A_k\\in\\mathcal F$。',
            '"$t$ 出现在某处" $=\\bigcup_{k\\ge1}A_k$：可数并，所以属于 $\\mathcal F$。',
            '顺便："$t$ 出现无穷多次" $=\\bigcap_{m\\ge1}\\bigcup_{k\\ge m}A_k$。对每个 $m$，"第 $m$ 个字以后还出现"是可数并；再对所有 $m$ 取可数交。它也在 $\\mathcal F$ 里——第五章要算它的概率。',
          ]);
          W.qed(text);

          const LAB = ['a', 'b', 'c', 'd'];
          const PS = PR2.partitions(4).filter(Pt => Pt.length >= 2 && Pt.length <= 3);
          const key = Pt => Pt.slice().sort((x, y) => x - y).join(',');
          let i1 = PS.findIndex(Pt => key(Pt) === '1,14'), i2 = PS.findIndex(Pt => key(Pt) === '2,13');
          if (i1 < 0) i1 = 0; if (i2 < 0) i2 = 1;
          const name = m => (m === 0 ? '∅' : m === 15 ? 'Ω' : LAB.filter((_, k) => m & (1 << k)).join(''));
          let S1, S2, missing;
          function calc() {
            S1 = new Set(PR2.generate(PS[i1], 4)); S2 = new Set(PR2.generate(PS[i2], 4));
            const Un = [...new Set([...S1, ...S2])]; missing = null;
            for (const a of Un) { if (!Un.includes(15 & ~a)) { missing = 15 & ~a; break; } for (const b of Un) if (!Un.includes(a | b)) { missing = a | b; break; } if (missing != null) break; }
          }
          calc();
          const F = W.figure(fig, { title: '16 个子集：$\\mathcal F_1$、$\\mathcal F_2$、交与并', legend: [['green', '$\\mathcal F_1$'], ['blue', '$\\mathcal F_2$'], ['accent', '并缺了它']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), cs = Math.min((p.W - 20) / 4, (p.H - 20) / 4), ox = (p.W - 4 * cs) / 2, oy = (p.H - 4 * cs) / 2;
              for (let m = 0; m < 16; m++) {
                const x = ox + (m & 3) * cs, y = oy + (m >> 2) * cs, a = S1.has(m), b = S2.has(m);
                p.px(g => {
                  p._rr(x + 4, y + 4, cs - 8, cs - 8, 6);
                  g.fillStyle = a && b ? Theme.a('ink', 0.5) : Theme.a('ink2', 0.06); g.fill();
                  if (a) { g.strokeStyle = c.green; g.lineWidth = 3; g.stroke(); }
                  if (b) { p._rr(x + 9, y + 9, cs - 18, cs - 18, 4); g.strokeStyle = c.blue; g.lineWidth = 2.4; g.stroke(); }
                  if (m === missing) { p._rr(x + 2, y + 2, cs - 4, cs - 4, 7); g.setLineDash([5, 4]); g.strokeStyle = c.accent; g.lineWidth = 2.2; g.stroke(); g.setLineDash([]); }
                });
                p.labelPx(name(m), x + cs / 2, y + cs / 2, { align: 'center', size: Math.min(15, cs * 0.24), mono: true, color: a && b ? '#14161b' : a || b ? c.ink : Theme.a('muted', 0.8) });
              }
            },
          });
          F.controls.append(
            W.btn('换 $\\mathcal F_1$', () => { i1 = (i1 + 1) % PS.length; calc(); upd(); }, { small: true }),
            W.btn('换 $\\mathcal F_2$', () => { i2 = (i2 + 3) % PS.length; calc(); upd(); }, { small: true }),
          );
          const ro = W.readouts(fig);
          const r1 = W.readout('$\\mathcal F_1$ 的划分', { parent: ro, color: 'green' });
          const r2 = W.readout('$\\mathcal F_2$ 的划分', { parent: ro, color: 'blue' });
          const rI = W.readout('交', { parent: ro });
          const rU = W.readout('并', { parent: ro, color: 'accent' });
          function upd() {
            const both = [...S1].filter(m => S2.has(m));
            r1.set(PS[i1].map(b => PR2.maskStr(b, LAB)).join(' '));
            r2.set(PS[i2].map(b => PR2.maskStr(b, LAB)).join(' '));
            rI.set(both.length + ' 个，是 σ-代数');
            rU.set(missing == null ? '这次恰好封闭' : '缺 ' + name(missing));
            F.setCaption('实心格 = 两个都有（交）：它总是 σ-代数，对应两个划分"共同的粗化"。' + (missing == null ? '' : '并不封闭：' + name(missing) + ' 是并里两个集合的并或补，却不在并里。'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 15 高观点：信息的增长 ================= */
      {
        id: 'filtration', kind: 'deep', title: '信息的增长',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '把看到前 $n$ 位的信息记作 $\\mathcal F_n$，就有 $\\mathcal F_1\\subseteq\\mathcal F_2\\subseteq\\cdots$。它们的并 $\\bigcup_n\\mathcal F_n$ 还不是 σ-代数——"迟早出现 11"不在任何一个 $\\mathcal F_n$ 里。',
            '再生成一次，才得到 $$\\mathcal F_\\infty=\\sigma\\Big(\\bigcup_n\\mathcal F_n\\Big),$$ 它正是柱集生成的那个 $\\mathcal F$。',
            '右边第一张图看一个具体的事件 $E$ = "00 比 11 先出现"。第 $n$ 行把 [0, 1] 切成 $2^n$ 段（长 $n$ 的柱集）：{a|朱色}的段里 $E$ 已经发生，暗的段里已经不可能，只剩两段（交替的 0101… 与 1010…）悬而未决。',
            '看到的越多，悬而未决的越少：总长 $2/2^n$，趋向 0，却永远不是空的——交替的序列永远不给 $E$ 一个了断。',
            '第二张图换个角度：沿着一条具体的输出，每看一位，算一次"已知前 $n$ 位时 $E$ 的条件概率" $P(E\\mid\\mathcal F_n)$。还没分出胜负时，它只取决于最后一位：设 $p_0$、$p_1$ 是最后一位为 0、为 1 时的胜算，则 $p_0=\\tfrac12+\\tfrac12p_1$，$p_1=\\tfrac12p_0$，解得 $p_0=\\tfrac23$、$p_1=\\tfrac13$。',
            '于是这条路径在 $\\tfrac12$、$\\tfrac23$、$\\tfrac13$ 之间跳几下，最后锁定在 0 或 1。这种"随信息更新的预测"叫**鞅**；卷四讲条件期望，卷五讲鞅为什么一定会收敛。',
          ]);
          const status = bits => { for (let i = 1; i < bits.length; i++) if (bits[i] === bits[i - 1]) return bits[i] === 0 ? 1 : -1; return 0; };
          const condP = bits => { const s = status(bits); if (s) return s > 0 ? 1 : 0; if (!bits.length) return 0.5; return bits[bits.length - 1] === 0 ? 2 / 3 : 1 / 3; };
          let nmax = 6, awarded = false;
          const F1 = W.figure(fig, { title: '第 $n$ 行：$E$ 定了没有', legend: [['accent', '已发生'], ['ink', '已不可能'], ['gold', '悬而未决']] });
          const p1 = new Plot(F1.body, {
            xmin: -0.12, xmax: 1.01, ymin: -6.6, ymax: -0.3, height: 220, grid: false, axes: false,
            draw(p) {
              const c = C();
              for (let n = 1; n <= nmax; n++) {
                const N = 1 << n, y = -n;
                p.label(String(n), -0.03, y, { align: 'right', size: 11, num: true, color: c.muted });
                p.px(g => {
                  for (let s = 0; s < N; s++) {
                    const bits = U.range(n).map(j => (s >> (n - 1 - j)) & 1), st = status(bits);
                    g.fillStyle = st > 0 ? Theme.a('accent', 0.75) : st < 0 ? Theme.a('ink2', 0.16) : c.gold;
                    const x0 = p.X(s / N), x1 = p.X((s + 1) / N);
                    g.fillRect(x0, p.Y(y + 0.35), Math.max(1, x1 - x0 - (N <= 64 ? 1 : 0)), p.Y(y - 0.35) - p.Y(y + 0.35));
                  }
                });
              }
            },
          });
          F1.controls.append(W.slider({ label: '看到第几位', min: 1, max: 10, step: 1, value: nmax, fmt: v => U.fmt(v, 0), onInput: v => { nmax = v; upd1(); if (!awarded) { awarded = true; ctx.award('w2-info'); } } }));
          const ro1 = W.readouts(fig);
          const rY = W.readout('已发生', { parent: ro1, color: 'accent' });
          const rN = W.readout('已不可能', { parent: ro1 });
          const rU = W.readout('悬而未决', { parent: ro1, color: 'gold' });
          function upd1() {
            const N = 1 << nmax; let y = 0, no = 0, un = 0;
            for (let s = 0; s < N; s++) { const st = status(U.range(nmax).map(j => (s >> (nmax - 1 - j)) & 1)); if (st > 0) y++; else if (st < 0) no++; else un++; }
            rY.set(U.fmt(y / N, 4)); rN.set(U.fmt(no / N, 4)); rU.set(un + ' / ' + N);
            p1.setView(-0.12, 1.01, -Math.max(nmax, 6) - 0.6, -0.3);
            p1.request();
          }
          upd1();

          let seed = 3;
          const paths = () => U.range(8).map(k => { const r = PR.rng(seed * 100 + k), bits = [], ys = [0.5]; for (let n = 1; n <= 16; n++) { bits.push(r() < 0.5 ? 1 : 0); ys.push(condP(bits)); } return ys; });
          let PS = paths();
          const F2 = W.figure(fig, { title: '$P(E\\mid\\mathcal F_n)$ 沿 8 条输出', legend: [['gold', '一条输出上的预测']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.6, xmax: 16.6, ymin: -0.08, ymax: 1.1, height: 200, grid: false, axes: false,
            draw(p) {
              const c = C();
              [0, 1 / 3, 0.5, 2 / 3, 1].forEach(v => { p.hline(v, { color: Theme.a('ink2', 0.25), width: 1, dash: [3, 4] }); p.label(v === 0 ? '0' : v === 1 ? '1' : v === 0.5 ? '1/2' : v < 0.5 ? '1/3' : '2/3', -0.5, v, { size: 10, num: true, color: c.muted }); });
              PS.forEach((ys, k) => {
                const pts = []; ys.forEach((v, n) => { if (n) pts.push([n, ys[n - 1]]); pts.push([n, v]); });
                p.path(pts.map(([x, y]) => [x, y + (k - 3.5) * 0.006]), { color: Theme.a('gold', 0.75), width: 1.6 });
              });
              p.label('n', 16.4, -0.04, { size: 12, math: true, color: c.ink2, align: 'right' });
            },
          });
          F2.controls.append(W.btn('再来 8 条', () => { seed = PR.seed() % 100000; PS = paths(); p2.request(); }, { small: true, icon: 'refresh' }));
          F2.setCaption('每条输出：先在中间几档之间跳，一旦出现 00 或 11，就锁定在 1 或 0。');
        },
      },

      /* ================= 16 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '能问，还是不能问', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：σ-代数的三条、生成、柱集与可数并、信息的多少、交与并。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const dots = (p, labels, blocks) => {
            const c = C(), pal = PAL(), n = labels.length, ds = Math.min(60, (p.W - 40) / n), ox = (p.W - (n - 1) * ds) / 2, y = p.H / 2;
            blocks.forEach((b, bi) => {
              const mem = U.range(n).filter(e => b & (1 << e));
              p.px(g => { p._rr(ox + mem[0] * ds - 22, y - 26, (mem[mem.length - 1] - mem[0]) * ds + 44, 52, 22); g.fillStyle = Theme.a(pal[bi], 0.18); g.fill(); g.strokeStyle = pal[bi]; g.lineWidth = 1.6; g.stroke(); });
            });
            labels.forEach((l, i) => p.labelPx(l, ox + i * ds, y, { align: 'center', size: 18, mono: true, color: c.ink }));
          };
          const QS = [
            { kind: 'mc', q: '$\\Omega=\\{a,b,c\\}$。下面哪一个是 σ-代数？', opts: ['$\\{\\varnothing,\\{a\\},\\Omega\\}$', '$\\{\\varnothing,\\{a\\},\\{b,c\\},\\Omega\\}$', '$\\{\\varnothing,\\{a\\},\\{b\\},\\Omega\\}$', '$\\{\\{a\\},\\{b\\},\\{c\\}\\}$'], answer: 1, explain: '它对应划分 $\\{a\\}\\,|\\,\\{b,c\\}$。第一个缺 $\\{a\\}$ 的补；第三个缺 $\\{a,b\\}$ 等；第四个连 $\\Omega$ 都没有。', show: p => dots(p, ['a', 'b', 'c'], [1, 6]) },
            { kind: 'num', ans: 16, q: '掷一颗骰子。由"偶数"和"不超过 2"生成的 σ-代数有多少个事件？', hint: '先找原子：两个问题的答案组合切出几块？', sol: '原子是 $\\{2\\},\\{4,6\\},\\{1\\},\\{3,5\\}$ 四块，事件是它们的任意并：$2^4=16$ 个。', show: p => dots(p, ['1', '2', '3', '4', '5', '6'], [1, 2, 20, 40]) },
            { kind: 'mc', q: '只看了前 10 个字的人，能回答哪个问题？', opts: ['第 11 个字是"的"吗', '前 10 个字里"的"出现了偶数次吗', '"的"出现了无穷多次吗', '"三体"出现在某处吗'], answer: 1, explain: '只有它的答案由前 10 个字决定。后两个在任何有限的字数里都可能定不下来。' },
            { kind: 'mc', q: '"目标出现在某处"是柱集的——', opts: ['有限并', '可数并', '可数交', '不可数并'], answer: 1, explain: '$\\bigcup_k A_k$，每个 $A_k$ 是有限个柱集的并：合起来是可数个柱集的并。有限并做不到（悖论幕），也用不着不可数并。' },
            { kind: 'num', ans: 256, q: '0/1 的输出。只看前 3 位的人，能回答多少个不同的事件（含 $\\varnothing$ 与 $\\Omega$）？', hint: '前 3 位有几种？每个事件是其中几种的并。', sol: '前 3 位有 $2^3=8$ 种，划分成 8 块，事件有 $2^8=256$ 个。', show: p => { const c = C(); for (let k = 0; k < 8; k++) { const x0 = 20 + k * (p.W - 40) / 8, w = (p.W - 40) / 8; p.px(g => { g.fillStyle = Theme.a('green', k % 2 ? 0.3 : 0.5); g.fillRect(x0 + 1, p.H / 2 - 16, w - 2, 32); }); p.labelPx(U.range(3).map(j => (k >> (2 - j)) & 1).join(''), x0 + w / 2, p.H / 2, { align: 'center', size: 12, mono: true, color: c.ink }); } } },
            { kind: 'mc', q: '$\\mathcal F_1$、$\\mathcal F_2$ 是同一个 $\\Omega$ 上的 σ-代数。下面哪个**一定**是 σ-代数？', opts: ['$\\mathcal F_1\\cup\\mathcal F_2$', '$\\mathcal F_1\\cap\\mathcal F_2$', '两个都是', '两个都不一定'], answer: 1, explain: '交总是（证明幕的定理一）；并不一定：$\\{\\varnothing,\\{a\\},\\{b,c,d\\},\\Omega\\}$ 与 $\\{\\varnothing,\\{b\\},\\{a,c,d\\},\\Omega\\}$ 的并缺 $\\{a,b\\}$。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 220, grid: false, axes: false,
            draw(p) {
              const qq = QS[qi];
              if (shown && qq.show) qq.show(p);
              else p.labelPx('σ', p.W / 2, p.H / 2, { align: 'center', size: 90, serif: true, color: Theme.a('green', 0.25) });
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
            F.setCaption(QS[i].show ? '答完之后，图会画出这道题的划分。' : '这道题不需要图。');
            p.request();
          }
          function ask(i) {
            const qq = QS[i], box = el('div');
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '"能问的事件"，你已经说得清了。' : '记住三件事：σ-代数含 $\\Omega$、对补和可数并封闭；有限时它就是一个划分；"迟早出现"是柱集的可数并。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：能问，就能算',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到扉页的问题：只看到前十个字的人，能回答的是 $\\mathcal F_{10}$ 里的问题——答案由前十个字决定的那些；看完全文的人，能回答柱集生成的整个 $\\mathcal F$。两者之间，是一整串 $\\mathcal F_{10}\\subseteq\\mathcal F_{11}\\subseteq\\cdots$。',
              '**终极问题**的这块拼图："《三体》出现在某处"不在任何一个 $\\mathcal F_n$ 里——有限的字数永远说不出"否"；但它是可数个柱集的并，属于 $\\mathcal F$。所以它是一个**能问概率的事件**。',
              '能问，还没有算。下一章给这些事件配上概率：先在柱集上按"每一步的条件概率相乘"，再靠可数可加推到整个 $\\mathcal F$。',
            ],
            notes: [
              '**σ-代数**：含 $\\Omega$，对补和**可数**并封闭；于是也对可数交、差封闭。它里面的集合才叫事件，才能问概率。',
              '**σ-代数 = 信息**：一个人能回答的问题组成一个 σ-代数。有限时它就是一个划分（原子），$|\\mathcal F|=2^{\\text{块数}}$；3 个结果上 5 个，4 个结果上 15 个（贝尔数）。',
              '**生成**：$\\sigma(\\mathcal A)$ 是包含 $\\mathcal A$ 的最小 σ-代数，即所有包含 $\\mathcal A$ 的 σ-代数的交（交总是 σ-代数，并不一定）。',
              '**柱集**：只约束前 $n$ 个字，在 [0, 1] 上是长 $V^{-n}$ 的区间。"目标从第 $k$ 个字开始"是有限个柱集的并，"出现在某处"是可数并，"出现无穷多次"是可数并的可数交。',
              '**为什么可数**：有限并问不了"迟早"；任意并会逼着所有子集都能问概率（维塔利的麻烦），也会让 $1=\\sum0$。',
              '**信息流** $\\mathcal F_1\\subseteq\\mathcal F_2\\subseteq\\cdots$：交易、上下文窗口、体检单、扑克——决定只能依赖当时的 σ-代数；"偷看明天"就是前视偏差。',
              '**降水概率**问的是单点事件；"某处下雨"是不可数并，要靠格点（可数）或"雨区是开集"才能问。',
            ],
            next: '下一章：长度、面积与概率。柱集该配多大的概率？[0, 1] 上的"长度"为什么能当概率？柯尔莫哥洛夫的三条公理。',
            extra(t, f) { PR.guessPanel(f, 'v2'); },
          });
        },
      },
    ],
  });
})();
